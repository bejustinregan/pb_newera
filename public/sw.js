// Service worker: menerima notifikasi walau web sedang ditutup.
// Isi pesannya dikirim oleh lib/push.ts.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  const data = event.data?.json() ?? {};
  event.waitUntil(
    self.registration.showNotification(data.title ?? "PB New Era", {
      body: data.body,
      icon: "/icon-192.png",
      badge: "/badge-96.png",
      data: { url: data.url ?? "/" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(openPage(event.notification.data.url));
});

// Pakai jendela yang sudah terbuka kalau ada
async function openPage(url) {
  const [client] = await self.clients.matchAll({ type: "window" });
  if (!client) return self.clients.openWindow(url);
  await client.focus();
  return client.navigate(url);
}
