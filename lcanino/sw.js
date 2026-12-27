// BioLinked client protocol service worker — network-first so the protocol is
// never stale. Scoped to /lcanino/.
const CACHE = 'lcanino-master-sched1-v9-context-v1-controls-v1-calcact1-sgk1-bioage1-extras1-dedupe1-legacy1-nostore1-nopriceBtns1-sheet1-sheet2-edsave1-cart2-card3-defs1128-cartcard1128-bac10first1129-shipaddr1129-shipaddrfix1129-c3paid1201-quotesent1201-orderform1201-tesa3ml1203-ds7-ds8-stripe1207-cashapp0-hgh36-1209-venmo1211-venmopriv1211-labs1217-bioage5-bioage6-bioage7-quote1218-motsc1218-paid1218b-vmpriv1223-tesa1227';
const ASSETS = [
  '/portal-extras.css?v=1',
  '/portal-extras.js?v=9',
  '/bio-age.js?v=7',
  '/calc-feedback.js?v=2',
  '/protocol-copy.js?v=3',
  '/protocol-context.js?v=1',
  '/protocol-context.css?v=1',
  '/schedule-protocol-consistency.css?v=1',
  '/client-schedule-controls.css?v=1',
  '/schedule-engine-ds.js?v=7',
  '/bl-dose-slider.js?v=9',
  '/schedule-editor-ds.js?v=8',
  '/compound-library.js?v=2',
  '/lcanino/',
  '/lcanino/index.html',
  '/lcanino/manifest.json',
  '/lcanino/labs-dec2026.js?v=1',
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
    keys.filter(k => k.startsWith('lcanino-') && k !== CACHE)
        .map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (!url.pathname.startsWith('/lcanino/') && !url.pathname.startsWith('/icon-') && url.pathname !== '/calc-feedback.js' && url.pathname !== '/bio-age.js') return;
  e.respondWith(
    fetch(e.request, (e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html')) ? { cache: 'no-store' } : undefined).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('/lcanino/index.html')))
  );
});