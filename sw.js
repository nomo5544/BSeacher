const CACHE_NAME = 'bible-searcher-v1.0204'; // версія

const CORE_ASSETS = [
  './',
  'index.html',
  'reader.html',
  'reader.js',
  'script.js',
  'app.webmanifest.json',
  'icon192.png',
  'icon512.png',
  'bg.jpg'
];

const DATA_ASSETS = [
  'bibleTextUA.json',
  'bibleTextRU.json',
  'bibleTextEN.json',
  'bibleTextES.json',
  'bibleTextPL.json'
];

function isDataAsset(pathname) {
  return DATA_ASSETS.some((asset) => pathname.endsWith('/' + asset) || pathname === asset);
}

// 1. Встановлення — кешуємо легку оболонку, щоб SW завжди ставився миттєво
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// 2. Активація (очищення старих версій і послідовне фонове докешування текстів)
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames.map((cache) => {
            if (cache !== CACHE_NAME) {
              return caches.delete(cache);
            }
          })
        )
      )
      .then(() => self.clients.claim())
      .then(() => {
        // Неблокуюче послідовне фонове кешування файлів перекладів, щоб не перевантажувати мережу на старті
        setTimeout(async () => {
          try {
            const cache = await caches.open(CACHE_NAME);
            for (const asset of DATA_ASSETS) {
              const found = await cache.match(asset);
              if (!found) {
                try {
                  await cache.add(asset);
                } catch (e) {}
              }
            }
          } catch (e) {}
        }, 1500);
      })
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
    // Network-First із таймаутом fallback на кеш для HTML/JS, щоб повільна мережа не підвішувала інтерфейс
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(event.request, { ignoreSearch: true });
      const fallback = cached || (event.request.mode === 'navigate' ? await cache.match('index.html') : null);

      const networkPromise = fetch(event.request, { cache: 'no-cache' })
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        });

      if (!fallback) {
        return networkPromise;
      }

      let timerId;
      const timeoutPromise = new Promise((resolve) => {
        timerId = setTimeout(() => resolve(fallback), 3000);
      });

      try {
        const res = await Promise.race([networkPromise, timeoutPromise]);
        clearTimeout(timerId);
        return res || fallback;
      } catch (e) {
        clearTimeout(timerId);
        return fallback;
      }
    })());
    return;
  }

  // Cache-First для великих JSON-файлів перекладів (оновлюються при зміні CACHE_NAME)
  if (isDataAsset(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          return fetch(event.request).then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
              cache.put(event.request, networkResponse.clone());
            }
            return networkResponse;
          });
        })
      )
    );
    return;
  }

  // Stale-While-Revalidate для легких статичних ресурсів (іконки, фон, маніфест)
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
