// BioLinked Peptide Solutions — main site service worker.
// Network-first strategy: always serves fresh content when online, falls back to cache when offline.
// Each client folder also has its own service worker scoped to that path (which will take over within its scope).
const CACHE = 'biolinked-root-portal-controls-v138-defs1128-cartcard1128-health1129-shipaddr1129-shipaddrfix1129-analyzer20-pdfbrand-quotesent1201-orderform1201-reta3ml1202-tesa3ml1203-cart1223-paid1223-paidr1223';
const ASSETS = [
  '/',
  '/index.html',
  '/home-protocol.css?v=1',
  '/public-protocol.css?v=1',
  // the catalog homepage is rendered client-side — precache what it needs
  '/catalog.css',
  '/catalog.js',
  '/bl-theme.css',
  '/bl-pl-skin.css',
  '/bl-client-skin.css',
  '/bl-connected-path.css',
  '/public-nav.js',
  '/public-gold.css',
  '/bl-theme.js',
  '/nav.js',
  '/cheat-sheet-data.js',
  '/product-prices.js',
  '/manifest.json',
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
    keys.filter(k => k.startsWith('biolinked-root-') && k !== CACHE).map(k => caches.delete(k))
  )));
  self.clients.claim();
});

// Network-first: always try the network so visitors see the latest content.
// Falls back to cache only if the network is unavailable.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    // Pages skip the browser's 10-minute HTTP cache so a reopen always gets the latest publish.
    fetch(e.request, (e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html')) ? { cache: 'no-store' } : undefined).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('/index.html')))
  );
});
