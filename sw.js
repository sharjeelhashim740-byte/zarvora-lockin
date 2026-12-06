/* Development worker. Production precache is generated from dist by scripts/generate-sw.mjs. */
const CACHE_NAME = 'morrow-shell-v2-dev-2';
const ASSETS = [
  './',
  './offline.html',
  './manifest.webmanifest',
  './icon.svg',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './legacy.css',
  './morrow.css',
  './design-system.css',
  './style-utilities.css',
  './js/morrow-app.js',
  './fonts/dm-sans-latin.woff2',
  './fonts/manrope-latin.woff2',
  './src/main.js',
  './src/core/brand.js',
  './src/core/security.js',
  './src/core/storage.js',
  './src/core/store.js',
  './src/features/focus/timer.js',
  './src/features/planner/logic.js',
  './src/ui/actions.js',
  './src/ui/icons.js',
  './src/ui/render.js',
];
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('morrow-shell-v2-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('message', (event) => {
  if (event.data?.type === 'MORROW_ACTIVATE_UPDATE') self.skipWaiting();
});
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
          return response;
        })
        .catch(
          async () =>
            (await caches.match(event.request, { ignoreVary: true })) ||
            (await caches.match(new URL('./', self.registration.scope), { ignoreVary: true })) ||
            (await caches.match(new URL('offline.html', self.registration.scope), { ignoreVary: true })),
        ),
    );
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreVary: true }).then(
      (cached) =>
        cached ||
        fetch(event.request).then((response) => {
          if (response.ok) caches.open(CACHE_NAME).then((cache) => cache.put(event.request, response.clone()));
          return response;
        }),
    ),
  );
});
