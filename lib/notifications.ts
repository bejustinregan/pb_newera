import { formatDate, formatDateShort, formatRupiah, formatTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

// Kolom yang dibutuhkan untuk menyusun kalimat notifikasi
export const NOTIFICATION_COLUMNS = `id, user_id, type, amount, created_at,
  actor:profiles!notifications_actor_id_fkey ( name ),
  session:sessions ( play_date, start_time, location )` as const;

type NotificationRow = {
  type: string;
  amount: number | null;
  actor: { name: string } | null;
  session: { play_date: string; start_time: string; location: string } | null;
};

export type NotificationText = { title: string; body: string; url: string };

// Dipakai untuk daftar di web dan untuk notifikasi di HP
export function describeNotification({
  type,
  amount,
  actor,
  session,
}: NotificationRow): NotificationText {
  const name = actor?.name ?? "Seseorang";
  const date = session ? formatDateShort(session.play_date) : "-";
  const money = formatRupiah(amount ?? 0);

  switch (type) {
    case "session_new":
      return {
        title: "Jadwal baru",
        body: session
          ? `${formatDate(session.play_date)}, ${formatTime(session.start_time)} WIB di ${session.location}. Dibuat oleh ${name}.`
          : `Dibuat oleh ${name}.`,
        url: "/",
      };
    case "session_joined":
      return { title: `${name} ikut main`, body: `Jadwal ${date}.`, url: "/" };
    case "session_finished":
      return {
        title: "Permainan selesai",
        body: `Bayar ${money} ke ${name} untuk main ${date}.`,
        url: "/history",
      };
    case "payment_received":
      return {
        title: `${name} sudah bayar`,
        body: `${money} untuk main ${date}. Cek apakah uangnya sudah masuk.`,
        url: "/history",
      };
    case "payment_rejected":
      return {
        title: "Pembayaran belum diterima",
        body: `${name} belum menerima ${money} untuk main ${date}.`,
        url: "/history",
      };
    default: // payment_reminder
      return {
        title: "Kamu belum bayar",
        body: `${money} ke ${name} untuk main ${date}.`,
        url: "/history",
      };
  }
}

export type NotificationItem = NotificationText & { id: number; createdAt: string };

// 30 notifikasi terakhir milik user yang login
export async function getNotifications(): Promise<NotificationItem[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("notifications")
    .select(NOTIFICATION_COLUMNS)
    .order("id", { ascending: false })
    .limit(30);

  if (error) throw new Error(`Gagal memuat notifikasi: ${error.message}`);
  return data.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    ...describeNotification(row),
  }));
}

export async function countUnread() {
  const supabase = await createClient();

  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .is("read_at", null);

  if (error) throw new Error(`Gagal memuat notifikasi: ${error.message}`);
  return count ?? 0;
}
