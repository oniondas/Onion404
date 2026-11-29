// Offline: when the network is gone, a missing page still gets the Bureau.
const CACHE = "bureau-v1";
const BASE = new URL(self.registration.scope).pathname.replace(/\/$/, "");
const FILES = ["/404.html", "/", "/assets/bureau.css", "/assets/form404.js", "/assets/core.js", "/assets/eye.svg", "/sitemap.xml"].map((f) => BASE + f);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.mode === "navigate") {
    // network first, so the real 404 status reaches the browser when online
    e.respondWith(fetch(req).catch(async () => (await caches.match(req)) || caches.match(BASE + "/404.html")));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
