// Offline support: pages fall back to the cached app shell, static files are served from cache and refreshed in the background.
// The API is never cached (progress and AI answers must be live).
// The build (vite.config.js) fills in CACHE's version and PRECACHE: every built file plus the candle data, so the whole
// app works offline after the first visit, and each deploy gets a fresh cache.
const CACHE = "tt-a7e0737b4d";
const PRECACHE = ["/assets/Achievements-eTsD9xGR.js","/assets/Chart-Bo0qRgGS.js","/assets/ChartExercise-DpXQ-pKv.js","/assets/Cheatsheet-Cr1TBMIp.js","/assets/Daily-G2ZE7XkB.js","/assets/Glossary-BZFwdJYc.js","/assets/Gym-BOiFMh_E.js","/assets/index-BCBKIofj.js","/assets/index-CQFLppr_.css","/assets/inter-latin-wght-normal-B-_oQOMI.woff2","/assets/Journal-C1HIY1qv.js","/assets/lightweight-charts.production-Cqkqvo5w.js","/assets/Review-BFAuP_hI.js","/assets/space-grotesk-latin-wght-normal-BhU9QXUp.woff2","/data/candles.json"];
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
