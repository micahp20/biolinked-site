// BioLinked client protocol service worker — network-first so the protocol is
// never stale. Scoped to /mpauldino/, which is now the real page: the app layout
// was promoted here from the /mpauldino/app/ pilot.
const CACHE = 'mpauldino-master-locked-v7-context-v1-controls-v1-consistency-v2-editor-v1-controls-repair-v1-calcact1-labs-nov2026-rescore4-bioage2-extras1-explain1-sync1-key1-plainlink2-nopriceBtns1-sheet1-sheet2-reverts1-edsave1-defs1128-cartcard1128-bac10first1129-shipaddr1129-shipaddrfix1129-quotesent1201-orderform1201-doseslider6-hcghgh1-ds7-ds8-stripe1207-cashapp0-hgh36-1209-venmo1211-venmopriv1211-bioage5-bioage6-bioage7-stack1222-meds1223-am1-bpc-hgh-pm-1227-hgh40iu-1227-phenylpiracetam-0101';
const ASSETS = [
  '/portal-extras.css?v=1',
  '/calc-feedback.js?v=2',
  '/client-schedule-controls.css?v=1',
  '/mpauldino/protocol-layout.js?v=1',
  '/bl-dose-slider.js?v=9',
  '/mpauldino/schedule-editor.js?v=11',
  '/mpauldino/protocol-consistency.css?v=2',
  '/protocol-copy.js?v=3',
  '/protocol-context.js?v=1',
  '/protocol-context.css?v=1',
  '/compound-library.js?v=2',
  '/bio-age.js?v=7',
  '/mpauldino/labs-nov2026.js?v=2',
  '/mpauldino/',
  '/mpauldino/index.html',
  '/mpauldino/manifest.json',
  '/icon-192.png',
  '/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS).catch(() => {})));
  self.skipWaiting();
});

// Prune only this page's own caches, including the retired pilot's, so an
// installed copy of /mpauldino/app/ does not keep serving from its old store.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => (k.startsWith('mpauldino-') || k.startsWith('mpauldino-app-')) && k !== CACHE)
        .map(k => caches.delete(k))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (!url.pathname.startsWith('/mpauldino/') && !url.pathname.startsWith('/icon-') && url.pathname !== '/calc-feedback.js' && url.pathname !== '/bio-age.js') return;
  e.respondWith(
    fetch(e.request, (e.request.mode === 'navigate' || (e.request.headers.get('accept') || '').includes('text/html')) ? { cache: 'no-store' } : undefined).then(res => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('/mpauldino/index.html')))
  );
});



