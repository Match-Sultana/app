const CACHE = "sultana-v14";
const ASSETS = ["./", "index.html", "manifest.webmanifest", "logo-white.png", "wordmark-white.png", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.hostname.includes("script.google") || u.hostname.includes("googleapis.com")) return; // البيانات دايمًا من الشبكة
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});

/* ---------- الإشعارات ---------- */
self.addEventListener("push", e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch (_) { j = { data: { body: e.data && e.data.text() } }; }
  const d = j.data || j || {}, n = j.notification || {};
  const title = d.title || n.title || "سلطانة";
  const opts = { body: d.body || n.body || "", icon: "icon-192.png", badge: "icon-192.png", dir: "rtl", lang: "ar", tag: d.tag || undefined, data: { url: d.url || "./" } };
  e.waitUntil(self.registration.showNotification(title, opts));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.startsWith(self.registration.scope)) { c.focus(); c.postMessage({ type: "open", url }); return; } }
    return self.clients.openWindow(url);
  }));
});
