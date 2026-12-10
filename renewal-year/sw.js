// BioLinked client protocol service worker — network-first to serve fresh updates on every visit.
// Falls back to cache only when offline. Cache version bumped on each deploy to clear stale assets.
const CACHE = 'renewal-year-v31-tab-cpath1-navfix1-context-v1-nostore1-defs1128-cartcard1128-bac10first1129-quotesent1201-stripe1207-cashapp0';
const ASSETS = [
  '/protocol-copy.js?v=3',
  '/protocol-context.js?v=1',
  '/protocol-context.css?v=1',
  '/renewal-year/',
  '/renewal-year/index.html',
  '/renewal-year/manifest.json',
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
    }).catch(() => caches.match(e.request).then(r => r || caches.match('/renewal-year/index.html')))
  );
});
