/* vegan.place service worker.
   Strategy:
   - HTML pages: network-first (fresh guides from daily deploys always win),
     cache fallback so viewed guides work offline.
   - Static assets (CSS/JS/fonts/art/icons): cache-first, they are
     content-hashed or effectively immutable.
   - cities.json: stale-while-revalidate (small, changes daily).
   Bump VERSION when this file's logic changes; old caches are dropped. */
const VERSION = 'vp-v1';
const SHELL = VERSION + '-shell';
const PAGES = VERSION + '-pages';
const ASSETS = VERSION + '-assets';

const PRECACHE = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/maskable-512.png',
  '/icons/apple-touch-icon.png',
  '/fonts/fraunces-latin-full-normal.woff2',
  '/fonts/fraunces-latin-full-italic.woff2',
  '/fonts/dm-sans-latin-wght-normal.woff2',
  '/cities.json',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL)
      .then((cache) => Promise.allSettled(PRECACHE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

function isAsset(url) {
  return url.pathname.startsWith('/_astro/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname.startsWith('/art/') ||
    url.pathname.startsWith('/icons/') ||
    url.pathname.startsWith('/leaflet/') ||
    /\.(css|js|woff2|png|svg|webp|jpg|jpeg|gif|ico)$/.test(url.pathname);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // map tiles etc: network only

  // Navigations / HTML: network-first, cache fallback, homepage last resort.
  if (request.mode === 'navigate' || (request.headers.get('accept') || '').includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(PAGES).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request, { ignoreSearch: true });
          return cached || caches.match('/');
        })
    );
    return;
  }

  // cities.json: stale-while-revalidate.
  if (url.pathname === '/cities.json') {
    event.respondWith(
      caches.open(SHELL).then(async (cache) => {
        const cached = await cache.match(request);
        const network = fetch(request)
          .then((response) => { cache.put(request, response.clone()); return response; })
          .catch(() => cached);
        return cached || network;
      })
    );
    return;
  }

  // Static assets: cache-first.
  if (isAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) =>
        cached || fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(ASSETS).then((cache) => cache.put(request, copy));
          }
          return response;
        })
      )
    );
  }
});
