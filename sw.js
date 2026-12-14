/* sw.js — Service Worker hanya untuk aset statis; permintaan API GAS tidak pernah di-cache. */
const CACHE_NAME = 'knmp-mandangin-v1.2.0';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './js/config.js',
  './js/ikon.js',
  './js/engine.js',
  './js/demo.js',
  './js/pages/public.js',
  './js/pages/auth.js',
  './js/pages/dashboard.js',
  './js/pages/operasional.js',
  './js/pages/publikasi.js',
  './js/pages/laporan.js',
  './js/pages/sistem.js',
  './js/app.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = e.request.url;
  // Jangan pernah cache panggilan GAS API atau Google OAuth
  if (e.request.method !== 'GET' || url.includes('script.google.com') || url.includes('accounts.google.com') || url.includes('googleapis.com')) {
    return;
  }
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).catch(() => caches.match('./index.html'))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then((cached) => {
      const netFetch = fetch(e.request).then((res) => {
        if (res && res.ok && url.startsWith(self.location.origin)) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(e.request, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || netFetch;
    })
  );
});
