// Keeps the app screen available. Sheet data is never stored here.
const CACHE = 'load-tracker-v1';
const BOOTSTRAP = 'https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css';
const FILES = ['/', '/manifest.json', '/icon-192.png', '/icon-512.png', BOOTSTRAP];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // API calls (POST to Apps Script) go straight to the internet
  if (e.request.method !== 'GET') return;
  if (url.origin !== location.origin && url.href !== BOOTSTRAP) return;

  // network first, so a new upload shows up; saved copy only when offline
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
