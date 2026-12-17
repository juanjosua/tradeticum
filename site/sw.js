// Offline support: pages fall back to the cached app shell, static files are served from cache and refreshed in the background.
// The API is never cached (progress and AI answers must be live).
// The build (vite.config.js) fills in CACHE's version and PRECACHE: every built file plus the candle data, so the whole
// app works offline after the first visit, and each deploy gets a fresh cache.
const CACHE = "tt-6a00be0caa";
const PRECACHE = ["/assets/Achievements-BSCSaHvC.js","/assets/Chart-DBZe330_.js","/assets/ChartExercise-AaIyeoaH.js","/assets/Cheatsheet-CkH8ZtLZ.js","/assets/Daily-mBmsDBxE.js","/assets/Glossary-W1SJ_9Le.js","/assets/Gym-Bi-GtkvU.js","/assets/index-JmPISJmi.js","/assets/index-wHgloJIG.css","/assets/inter-latin-wght-normal-B-_oQOMI.woff2","/assets/Journal-Be9931uB.js","/assets/lightweight-charts.production-Cqkqvo5w.js","/assets/Review-GPfk__ip.js","/assets/space-grotesk-latin-wght-normal-BhU9QXUp.woff2","/data/candles.json"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(["/", "/manifest.webmanifest", "/brand/logo-ink.png", ...PRECACHE]))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  if (e.request.mode === "navigate") {
    // network first so new deploys show up at once; offline gets the last app shell
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put("/", copy)); } return r; }).catch(() => caches.match("/")));
    return;
  }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  }));
});
