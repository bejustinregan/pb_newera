import { createClient } from "@/lib/supabase/client";

// Mengatur notifikasi di perangkat ini. Hanya untuk Client Component.

const PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

export type PushStatus =
  | "on"
  | "off"
  | "denied" // ditolak di pengaturan browser
  | "install" // iPhone: harus dipasang ke layar utama dulu
  | "unsupported";

const isSupported = () =>
  Boolean(PUBLIC_KEY) &&
  "serviceWorker" in navigator &&
  "PushManager" in window &&
  "Notification" in window;

export async function getPushStatus(): Promise<PushStatus> {
  if (!isSupported()) {
    // iPad mengaku sebagai Mac, bedanya punya layar sentuh
    const isIos =
      /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
    const isInstalled = window.matchMedia("(display-mode: standalone)").matches;
    return PUBLIC_KEY && isIos && !isInstalled ? "install" : "unsupported";
  }
  if (Notification.permission === "denied") return "denied";
  return (await getSubscription()) ? "on" : "off";
}

async function getSubscription() {
  const registration = await navigator.serviceWorker.getRegistration("/");
  return registration?.pushManager.getSubscription();
}

async function save(subscription: PushSubscription) {
  const { endpoint, keys } = subscription.toJSON();
  const { error } = await createClient().rpc("save_push_subscription", {
    p_endpoint: endpoint ?? "",
    p_p256dh: keys?.p256dh ?? "",
    p_auth: keys?.auth ?? "",
  });
  if (error) throw error;
}

// Harus dipanggil langsung dari tombol, karena browser akan meminta izin
export async function enablePush(): Promise<PushStatus> {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return permission === "denied" ? "denied" : "off";

  await navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: decodeKey(PUBLIC_KEY!),
  });
  await save(subscription);
  return "on";
}

export async function disablePush() {
  if (!isSupported()) return;
  const subscription = await getSubscription();
  if (!subscription) return;
  await createClient().rpc("delete_push_subscription", { p_endpoint: subscription.endpoint });
  await subscription.unsubscribe();
}

// Dipanggil setiap web dibuka: perangkat ini milik akun yang sedang login
export async function syncPush() {
  if (!isSupported()) return;
  const subscription = await getSubscription();
  if (subscription) await save(subscription);
}

// Kunci base64url → byte, format yang diterima semua browser
function decodeKey(key: string) {
  const base64 = key.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}
