/* Web Push only. Offline caching remains generated in sw.js by Workbox. */
self.addEventListener("push", (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch { payload = {}; }
  const data = payload && typeof payload === "object" ? payload : {};
  const title = typeof data.title === "string" ? data.title : "NanoLingo";
  const body = typeof data.body === "string" ? data.body : "A tua próxima aula está à tua espera.";
  const path = typeof data.url === "string" && data.url.startsWith("/") && !data.url.startsWith("//") ? data.url : "/";
  event.waitUntil(self.registration.showNotification(title, {
    body,
    icon: "/icon-192.png",
    badge: "/favicon.png",
    tag: typeof data.logId === "string" ? `nanolingo-${data.logId}` : "nanolingo",
    data: { url: path, logId: data.logId, signature: data.signature, kind: data.kind, category: data.category },
  }));
});

self.addEventListener("notificationclick", (event) => {
  const data = event.notification.data || {};
  event.notification.close();
  const target = new URL(typeof data.url === "string" ? data.url : "/", self.location.origin).href;
  event.waitUntil((async () => {
    if (typeof data.logId === "string" && typeof data.signature === "string") {
      try {
        await fetch("/api/public/push/clicked", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ logId: data.logId, signature: data.signature }) });
      } catch { /* Opening the lesson still works if the click statistic cannot be saved. */ }
    }
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const existing = windows.find((client) => new URL(client.url).origin === self.location.origin);
    if (existing) {
      await existing.navigate(target);
      await existing.focus();
    } else if (self.clients.openWindow) {
      await self.clients.openWindow(target);
    }
  })());
});
