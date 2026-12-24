const CACHE_NAME = "archi-pure-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      ),
    ])
  );
});

// Keep requests network-based.
// This avoids caching private dashboards, authentication pages,
// API responses, and client project information.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
});