const CACHE_NAME = 'subscription-manager-cache-v1';
const APP_SHELL_URLS = [
  '/',
  '/index.html'
];

// Install event: pre-cache the app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('Opened cache');
        return cache.addAll(APP_SHELL_URLS);
      })
  );
});

// Activate event: clean up old caches
self.addEventListener('activate', (event) => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch event: serve from cache, fallback to network, and cache new requests
self.addEventListener('fetch', (event) => {
  // We only want to cache GET requests
  if (event.request.method !== 'GET') {
    return;
  }
  
  event.respondWith(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.match(event.request)
        .then((response) => {
          // Return response from cache if found
          if (response) {
            return response;
          }

          // If not in cache, fetch from network
          return fetch(event.request).then((networkResponse) => {
            // Check if we received a valid response, and it's not a chrome-extension request
            if (networkResponse && networkResponse.status === 200 && !event.request.url.startsWith('chrome-extension://')) {
                 // Clone the response because it's a stream and can be consumed only once.
                const responseToCache = networkResponse.clone();
                cache.put(event.request, responseToCache);
            }
            return networkResponse;
          }).catch(err => {
            // Handle fetch errors, especially for offline scenarios
            console.log('Fetch failed; returning offline page instead.', err);
          });
        });
    })
  );
});
