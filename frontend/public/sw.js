
const CACHE_NAME = "DE_FRONTEND_PWA";

const ASSETS = [
  "/",
  "/styles/bundle.css",
  "js/bundle.js",
  "assets/icons/icons.svg",
  "/images/favicon.ico",
];

// Use "/local/templates/delement/frontend/assets" for BX.
const assetsFormatted = ASSETS.map((path) => "/build" + path);

// Open cache on install.
self.addEventListener("install", event => {
  event.waitUntil(async function () {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(assetsFormatted);
  }());
});

// Cache and update with stale-while-revalidate policy.
self.addEventListener("fetch", event => {
  const { request } = event;

  if (request.cache === "only-if-cached" && request.mode !== "same-origin") {
    return;
  }

  event.respondWith(async function () {
    const cache = await caches.open(CACHE_NAME);

    const cachedResponsePromise = await cache.match(request);
    const networkResponsePromise = fetch(request);

    if (request.url.startsWith(self.location.origin)) {
      event.waitUntil(async function () {
        const networkResponse = await networkResponsePromise;
        await cache.put(request, networkResponse.clone());
      }());
    }

    return cachedResponsePromise || networkResponsePromise;
  }());
});

self.addEventListener("activate", event => {
  event.waitUntil(async function () {
    const cacheNames = await caches.keys();
    await Promise.all(
      cacheNames.filter((name) => name !== CACHE_NAME).map(cacheName => caches.delete(cacheName))
    );
  }());
});
