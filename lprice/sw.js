// BioLinked client protocol service worker — network-first so the protocol is
// never stale. Scoped to /lprice/.
const CACHE = 'lprice-paid-invoice-20261123-v1-sheet1-sheet2-edsave1-cart2-card3-defs1128-cartcard1128-sched1129-htonly1129-inv1129-bac10first1129-shipaddr1129-shipaddrfix1129-quotesent1201-orderform1201-ds7-ds8-stripe1207-cashapp0-hgh36-1209-venmo1211-venmopriv1211-bioage5-bioage6-bioage7-vmpriv1223';
const ASSETS = [
  '/portal-extras.css?v=1',
  '/portal-extras.js?v=9',
  '/bio-age.js?v=7',
  '/calc-feedback.js?v=2',
  '/lprice/protocol-copy.js?v=3',
  '/protocol-context.js?v=1',
  '/protocol-context.css?v=1',
  '/schedule-protocol-consistency.css?v=1',
  '/client-schedule-controls.css?v=1',
  '/schedule-engine-ds.js?v=7',
  '/bl-dose-slider.js?v=9',
  '/schedule-editor-ds.js?v=8',
  '/lprice/compound-library.js?v=1',
  '/lprice/',
  '/lprice/index.html',
  '/lprice/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).catch(() => {})));
  self.skipWaiting();
});

// Prune only this page's own caches.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('lprice-') && k !== CACHE)
        .map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (!url.pathname.startsWith('/lprice/') && !url.pathname.startsWith('/icon-') && url.pathname !== '/calc-feedback.js' && url.pathname !== '/bio-age.js') return;
  e.respondWith(
    fetch(e.request, (e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html')) ? { cache: 'no-store' } : undefined).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('/lprice/index.html')))
  );
});