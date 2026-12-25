const CACHE_NAME = 'academy-pwa-v260-1f9fc1d09c';
const ASSETS_TO_CACHE = [
  'academy.html',
  'manifest.json',
  'icon.svg',
  'icon-dark.svg',
  'icon-light.svg',
  'apple-touch-icon.png',
  'data/content/tasks/manifest.json',
  // @TRACKS_ASSETS_START
  'data/content/tracks/manifest.json',
  'data/content/tracks/app.bundle.js'
  // @TRACKS_ASSETS_END
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  const url = new URL(event.request.url);

  // Не перехватываем сторонние домены
  if (url.origin !== self.location.origin) {
    return;
  }

  // Не кэшируем страницу входа, динамические API запросы, healthz и readyz
  if (
    url.pathname === '/login' ||
    url.pathname.startsWith('/api/v1/auth/') ||
    url.pathname.startsWith('/api/v1/private/') ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/healthz') ||
    url.pathname.startsWith('/readyz')
  ) {
    return;
  }

  // Cache-First для immutable хэшированных JS-чанков (chunk-*.js)
  if (url.pathname.includes('/data/content/tracks/chunk-') && url.pathname.endsWith('.js')) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic' && !networkResponse.redirected) {
            const responseToCache = networkResponse.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache))
            );
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Network-First для HTML, app.bundle.js и JSON-чанков задач/треков (runtime cache)
  if (
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname === '/' ||
    url.pathname.endsWith('/') ||
    url.pathname.includes('/data/content/tasks/') ||
    url.pathname.includes('/data/content/tracks/') ||
    url.pathname.includes('/data/content/chunks/')
  ) {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic' && !networkResponse.redirected) {
            const responseToCache = networkResponse.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache))
            );
          }
          return networkResponse;
        })
        .catch(() => {
          return caches.match(event.request).then((cachedResponse) => {
            if (cachedResponse) return cachedResponse;
            return caches.match(event.request, { ignoreSearch: true }).then((fallbackCached) => {
              if (fallbackCached) return fallbackCached;
              if (event.request.mode === 'navigate') return caches.match('academy.html');
              return new Response('Offline', { status: 503, statusText: 'Offline' });
            });
          });
        })
    );
    return;
  }

  // Stale-While-Revalidate для статичных ресурсов (иконки, манифест)
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      const networkFetch = fetch(event.request)
        .then((networkResponse) => {
          if (
            networkResponse &&
            networkResponse.status === 200 &&
            networkResponse.type === 'basic'
          ) {
            const responseToCache = networkResponse.clone();
            return caches.open(CACHE_NAME).then((cache) => {
              return cache.put(event.request, responseToCache).then(() => networkResponse);
            });
          }
          return networkResponse;
        })
        .catch(() => {});

      if (cachedResponse) {
        event.waitUntil(networkFetch);
        return cachedResponse;
      }

      return networkFetch.then((networkResponse) => {
        if (networkResponse) return networkResponse;
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
