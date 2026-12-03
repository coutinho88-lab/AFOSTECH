const CACHE_NAME = 'afostech-foodfeed-v7';

const CORE_ASSETS = [
  './',
  './index.html',
  './marketplace.html',
  './manifest.webmanifest',
  './css/app-mobile.css',
  './js/feed-data.js',
  './js/marketplace-data.js',
  './js/afostech-data.js',
  './js/foodfeed-app.js',
  './assets/logo.jpg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/feed_avocado.svg',
  './assets/feed_bioplastic.svg',
  './assets/feed_bsf_protein.svg',
  './assets/feed_microfluidizer.svg',
  './assets/biochitowrap.svg',
  './assets/spirocracker.svg',
  './assets/moringavita.svg',
  './assets/enzibrew.svg',
  './assets/pulsegel.svg',
  './assets/progrub.svg',
  './assets/aquacrisp.svg',
  './assets/mobiyog.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/uploads/')) return;

  const isDocument = req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/');
  if (isDocument) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
