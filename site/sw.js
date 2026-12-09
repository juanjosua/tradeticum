// Offline support: pages fall back to the cached app shell, static files are served from cache and refreshed in the background.
// The API is never cached (progress and AI answers must be live).
// The build (vite.config.js) fills in CACHE's version and PRECACHE: every built file plus the candle data, so the whole
// app works offline after the first visit, and each deploy gets a fresh cache.
const CACHE = "tt-1827bc3c6a";
const PRECACHE = ["/assets/Achievements-BLqOFhWE.js","/assets/Chart-ChSDYamj.js","/assets/ChartExercise-CoQ5cJcj.js","/assets/Cheatsheet-DdSVX2ZI.js","/assets/Daily-CmwdJYdj.js","/assets/Glossary-O2O3uscP.js","/assets/Gym-CTEUdoBA.js","/assets/index-BWaMDxrE.css","/assets/index-DRb0iq1b.js","/assets/Journal-DZBEQubt.js","/assets/lightweight-charts.production-Cqkqvo5w.js","/assets/Review-BuzmNmMO.js","/data/candles.json"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(["/", "/manifest.webmanifest", "/brand/logo.png", ...PRECACHE]))); self.skipWaiting(); });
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
