const CACHE_NAME = 'academy-pwa-v260-5be3287fe4';
const ASSETS_TO_CACHE = [
  './',
  'index.html',
  'academy.html',
  'manifest.json',
  'icon.svg',
  'icon-dark.svg',
  'icon-light.svg',
  'data/content/tasks/manifest.json',
  'data/content/tasks/py.json',
  'data/content/tasks/web.json',
  'data/content/tasks/backend.json',
  'data/content/tasks/algo.json',
  'data/content/tasks/db.json',
  'data/content/tasks/arch.json',
  'data/content/tasks/infra.json',
  // @TRACKS_ASSETS_START
  'data/content/tracks/manifest.json',
  'data/content/tracks/app.bundle.js',
  'data/content/tracks/chunk-chunk-2DQTRPOO.js',
  'data/content/tracks/chunk-chunk-2KDYLPFI.js',
  'data/content/tracks/chunk-chunk-BFICARVI.js',
  'data/content/tracks/chunk-chunk-FOJ55F5M.js',
  'data/content/tracks/chunk-chunk-GBCI2VGL.js',
  'data/content/tracks/chunk-chunk-HUOIJWAV.js',
  'data/content/tracks/chunk-chunk-KFCNOAKD.js',
  'data/content/tracks/chunk-chunk-LJ23FFGQ.js',
  'data/content/tracks/chunk-chunk-MMP6F37U.js',
  'data/content/tracks/chunk-chunk-SP64XCZG.js',
  'data/content/tracks/chunk-chunk-WM2FMPGB.js',
  'data/content/tracks/chunk-lazy_interview_events-RBDFEMIM.js',
  'data/content/tracks/chunk-lazy_interview_suite-JKVXYI6F.js',
  'data/content/tracks/chunk-lazy_learning_views-VSCBNEI5.js',
  'data/content/tracks/chunk-lazy_modals_suite-ZZLE5F2V.js',
  'data/content/tracks/chunk-lazy_secondary_views-3HACAAIM.js',
  'data/content/tracks/hr.json',
  'data/content/tracks/python.json',
  'data/content/tracks/web.json',
  'data/content/tracks/backend.json',
  'data/content/tracks/algorithms.json',
  'data/content/tracks/databases.json',
  'data/content/tracks/architecture.json',
  'data/content/tracks/infra.json',
  'data/content/tracks/extra.json',
  'data/content/chunks/tech_interview.json',
  'data/content/chunks/hr_screening.json',
  'data/content/chunks/boss_tasks.json',
  'data/content/chunks/curriculum.json',
  'data/content/chunks/py_runtime.json'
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

  // Не кэшируем страницу входа, динамические API запросы и healthz
  if (
    url.pathname === '/login' ||
    url.pathname.startsWith('/api/v1/auth/') ||
    url.pathname.startsWith('/api/v1/private/') ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/healthz')
  ) {
    return;
  }

  // Network-First для HTML, app.bundle.js и JSON-чанков задач/треков, чтобы правки контента применялись сразу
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
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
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
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
            });
          }
          return networkResponse;
        })
        .catch(() => {});

      if (cachedResponse) {
        return cachedResponse;
      }

      return networkFetch.then((networkResponse) => {
        if (networkResponse) return networkResponse;
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      });
    })
  );
});
