// STROM: офлайн-доступ. Покладіть цей файл у ту саму теку, що й strom-app.html.
// Спочатку бере свіжу версію з мережі, без інтернету віддає збережену копію.
const CACHE = 'strom-app-v1';
const PAGE = new URL('strom-app.html', self.location).href;

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.add(PAGE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('strom-app-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  // Обробляємо лише сторінку застосунку, інші сторінки сайту не чіпаємо.
  if (event.request.method !== 'GET' || event.request.url.split(/[?#]/)[0] !== PAGE) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE).then((c) => c.put(PAGE, copy)));
        }
        return response;
      })
      .catch(() => caches.match(PAGE).then((cached) => cached || Response.error()))
  );
});
