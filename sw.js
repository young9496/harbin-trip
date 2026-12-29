const CACHE = 'harbin-trip-4';
const FILES = ['./', 'index.html', 'app.js', 'data.js', 'config.js', 'sync.js', 'tickets.js', 'manifest.json', 'icon-180.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('harbin-trip-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// network first so updates arrive; cache when offline
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok) {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => caches.match(e.request, {ignoreSearch:true})));
});
