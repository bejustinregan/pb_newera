import "server-only";
import { sendNotification, WebPushError } from "web-push";
import { describeNotification, NOTIFICATION_COLUMNS } from "@/lib/notifications";
import { createAdminClient } from "@/lib/supabase/admin";

// Mengirim notifikasi yang belum terkirim ke HP semua penerimanya.
// Barisnya dibuat oleh trigger database. Dipanggil setelah action selesai.
export async function deliverNotifications() {
  const admin = createAdminClient();
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  // Kunci belum diisi: notifikasi tetap terlihat di web, hanya tidak masuk ke HP
  if (!admin || !publicKey || !privateKey) return;

  // Ditandai terkirim saat diambil, supaya dua proses bersamaan tidak mengirim dobel.
  // Yang sudah lebih dari 10 menit tidak dikirim lagi karena sudah basi.
  const now = Date.now();
  const { data: notifications, error } = await admin
    .from("notifications")
    .update({ pushed_at: new Date(now).toISOString() })
    .is("pushed_at", null)
    .gt("created_at", new Date(now - 10 * 60_000).toISOString())
    .select(NOTIFICATION_COLUMNS);
  if (error) return console.error("Gagal mengambil notifikasi:", error.message);
  if (!notifications.length) return;

  const { data: devices, error: devicesError } = await admin
    .from("push_subscriptions")
    .select("endpoint, user_id, p256dh, auth")
    .in("user_id", [...new Set(notifications.map((n) => n.user_id))]);
  if (devicesError) return console.error("Gagal mengambil perangkat:", devicesError.message);

  await Promise.all(
    notifications.flatMap((notification) => {
      const payload = JSON.stringify(describeNotification(notification));
      return devices
        .filter((device) => device.user_id === notification.user_id)
        .map(async ({ endpoint, p256dh, auth }) => {
          try {
            await sendNotification({ endpoint, keys: { p256dh, auth } }, payload, {
              vapidDetails: { subject: "https://pb-newera.vercel.app", publicKey, privateKey },
              TTL: 24 * 60 * 60, // HP yang sedang mati masih menerima sampai 1 hari
              urgency: "high",
              timeout: 10_000,
            });
          } catch (e) {
            if (e instanceof WebPushError && (e.statusCode === 404 || e.statusCode === 410)) {
              // Aplikasi sudah dihapus atau izinnya dicabut
              await admin.from("push_subscriptions").delete().eq("endpoint", endpoint);
            } else {
              console.error("Gagal mengirim notifikasi:", e);
            }
          }
        });
    }),
  );
}
