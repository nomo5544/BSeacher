const CACHE_NAME = 'bible-searcher-v1.0179'; // версія

const ASSETS = [
  './',
  'index.html',
  'reader.html',
  'reader.js',
  'script.js',
  'app.webmanifest.json',
  'bibleTextUA.json',
  'bibleTextRU.json',
  'bibleTextEN.json',
  'bibleTextES.json',
  'bibleTextPL.json',
  'icon192.png',
  'icon512.png',
  'bg.jpg'
];

// 1. Встановлення
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// 2. Активація (очищення старих версій)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. Стратегія кешування
self.addEventListener('fetch', (event) => {
  if (!event.request.url.startsWith('http') || event.request.method !== 'GET') {
    return;
  }

  const url = new URL(event.request.url);
  // Ніколи не перехоплюємо сам sw.js, щоб версія завжди перевірялась напряму
  if (url.pathname.endsWith('/sw.js')) {
    return;
  }

  const isCodeOrPage =
    event.request.mode === 'navigate' ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('.js');

  if (isCodeOrPage) {
    // Network-First для HTML/JS, щоб оновлення застосовувались одразу після перезавантаження
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResponse;
        })
        .catch(() => caches.open(CACHE_NAME).then((cache) => cache.match(event.request, { ignoreSearch: true })))
    );
    return;
  }

  // Stale-While-Revalidate для статичних ресурсів і JSON-текстів
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
        const fetchPromise = fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        }).catch(() => {});

        return cachedResponse || fetchPromise;
      });
    })
  );
});

// 4. Подія для отримання версії
self.addEventListener('message', (event) => {
  if (event.data && event.data.action === 'getVersion' && event.source) {
    event.source.postMessage({
      version: CACHE_NAME
    });
  }
});
