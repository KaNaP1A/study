const CACHE = "osy-study-unified-v8.0.0";
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(["./","./index.html","./lectures-4-6.js?v=8.0.0","./lab1.html","./lab2.html","./lab3.html","./lab4.html","./lab1-course-data.js?v=1","./lab2-course-data.js?v=1","./lab3-data.js?v=2.1","./lab4-data.js?v=1.0","./lab-course.css?v=3","./lab-course.js?v=3","./lab-course-definitions.js?v=2"]))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => key.startsWith("osy-study-") && key !== CACHE).map(key => caches.delete(key)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  if (new URL(req.url).pathname.endsWith("/version.json")) return;
  event.respondWith(fetch(req).then(resp => {
    if (resp.ok && req.mode === "navigate") {
      const copy = resp.clone();
      caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
    }
    return resp;
  }).catch(async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(req, {ignoreSearch:true})) ||
           (req.mode === "navigate" ? await cache.match("./index.html") : Response.error()) ||
           Response.error();
  }));
});
