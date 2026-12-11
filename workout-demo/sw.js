// BioLinked client protocol service worker — network-first to serve fresh updates on every visit.
// Falls back to cache only when offline. Cache version bumped on each deploy to clear stale assets.
const CACHE = 'workout-demo-v6-labdefs1-tapfix1-rel1-sch1-days1-font1-tp1-shop1-g1-ord2-o3-o4-ipad1-ctl20-homefix1-v3-context-v1-controls-v1-calcact1-sgk1-dedupe1-legacy1-nostore1-nopriceBtns1-edsave1-defs1128-cartcard1128-bac10first1129-shipaddr1129-shipaddrfix1129-quotesent1201-orderform1201-tesa3ml1203-ds7-ds8-stripe1207-cashapp0-hgh36-1209-venmo1211-venmopriv1211';
const ASSETS = [
  '/calc-feedback.js?v=2',
  '/protocol-copy.js?v=3',
  '/protocol-context.js?v=1',
  '/protocol-context.css?v=1',
  '/schedule-protocol-consistency.css?v=1',
  '/client-schedule-controls.css?v=1',
  '/schedule-engine-ds.js?v=7',
  '/bl-dose-slider.js?v=9',
  '/schedule-editor-ds.js?v=8',
  '/workout-demo/',
  '/workout-demo/index.html',
  '/workout-demo/manifest.json',
  '/icon-180.png',
  '/icon-192.png',
  '/icon-512.png',
  '/favicon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).catch(()=>{})));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k !== CACHE).map(k => caches.delete(k))
  )));
  self.clients.claim();
});

// Network-first: always try fresh content first so clients see the latest protocol updates.
// Falls back to cache only if the network is unavailable (offline support preserved).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, (e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html')) ? { cache: 'no-store' } : undefined).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('/workout-demo/index.html')))
  );
});
