// BioLinked client protocol service worker — network-first so the protocol is
// never stale. Scoped to /eprice/.
const CACHE = 'eprice-no-phases-20261128-v1-card3-defs1128-cartcard1128-sched1129-paid1129-labels1129-start1129-onrev1129-bac10first1129-shipaddr1129-shipaddrfix1129-quotesent1201-orderform1201-ds7-ds8-stripe1207-cashapp0-hgh36-1209-venmo1211-venmopriv1211-bioage5-bioage6-bioage7-kiss1221-vmpriv1223';
const ASSETS = [
  '/portal-extras.css?v=1',
  '/portal-extras.js?v=9',
  '/bio-age.js?v=7',
  '/calc-feedback.js?v=2',
  '/eprice/protocol-copy.js?v=3',
  '/protocol-context.js?v=1',
  '/protocol-context.css?v=1',
  '/schedule-protocol-consistency.css?v=1',
  '/client-schedule-controls.css?v=1',
  '/schedule-engine-ds.js?v=7',
  '/bl-dose-slider.js?v=9',
  '/schedule-editor-ds.js?v=8',
  '/eprice/compound-library.js?v=2',
  '/eprice/',
  '/eprice/index.html',
  '/eprice/manifest.json',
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
    keys.filter(k => k.startsWith('eprice-') && k !== CACHE)
        .map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (!url.pathname.startsWith('/eprice/') && !url.pathname.startsWith('/icon-') && url.pathname !== '/calc-feedback.js' && url.pathname !== '/bio-age.js') return;
  e.respondWith(
    fetch(e.request, (e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html')) ? { cache: 'no-store' } : undefined).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('/eprice/index.html')))
  );
});