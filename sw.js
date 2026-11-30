// Offline: when the network is gone, a missing page still gets the eyes.
const CACHE = "lidless-v1";
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, "");
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll([BASE + "/404.html", BASE + "/", BASE + "/sitemap.xml"])).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request).catch(async () => (await caches.match(e.request)) || caches.match(BASE + "/404.html")));
});
