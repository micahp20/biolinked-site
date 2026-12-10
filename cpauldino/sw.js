// BioLinked client protocol service worker — network-first so the protocol is
// never stale. Scoped to /cpauldino/, which is now the real page: the app layout
// was promoted here from the /cpauldino/app/ pilot.
const CACHE = 'cpauldino-master-locked-v7-context-v1-controls-v1-calcact1-bioage2-layout1-extras1-nostore1-nopriceBtns1-sheet1-sheet2-defs1128-cartcard1128-bac10first1129-shipaddr1129-shipaddrfix1129-quotesent1201-orderform1201-ds8-stripe1207-cashapp0';
const ASSETS = [
  '/portal-extras.css?v=1',
  '/protocol-layout.js?v=1',
  '/bio-age.js?v=2',
  '/calc-feedback.js?v=1',
  '/protocol-copy.js?v=3',
  '/protocol-context.js?v=1',
  '/protocol-context.css?v=1',
  '/compound-library.js?v=2',
  '/cpauldino/',
  '/cpauldino/index.html',
  '/cpauldino/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).catch(() => {})));
  self.skipWaiting();
});

// Prune only this page's own caches, including the retired pilot's, so an
// installed copy of /cpauldino/app/ does not keep serving from its old store.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => (k.startsWith('cpauldino-') || k.startsWith('cpauldino-app-')) && k !== CACHE)
        .map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (!url.pathname.startsWith('/cpauldino/') && !url.pathname.startsWith('/icon-') && url.pathname !== '/calc-feedback.js' && url.pathname !== '/bio-age.js') return;
  e.respondWith(
    fetch(e.request, (e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html')) ? { cache: 'no-store' } : undefined).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('/cpauldino/index.html')))
  );
});
