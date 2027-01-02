self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  event.waitUntil(
    self.registration.showNotification(data.title || "365 Days in His Word", {
      body: data.body,
      icon: "/icon-192.png",
      data: { url: data.url || "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(self.clients.openWindow(event.notification.data.url));
});

// Offline reading. Signed-in pages are never cached, only public files.
const CACHE = "offline-v2";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      await cache.addAll(["/offline.html", "/bible/books.json"]);
      const books = await (await cache.match("/bible/books.json")).json();
      // One missing book shouldn't stop the rest.
      await Promise.allSettled(books.map((book) => cache.add(`/bible/KJV/${book.id}.json`)));
    })
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match("/offline.html")));
  } else if (url.pathname.startsWith("/bible/")) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(CACHE).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
  }
});

// The page saves the reading plan itself; serve that copy when asked.
self.addEventListener("fetch", (event) => {
  if (new URL(event.request.url).pathname === "/offline-plan.json") {
    event.respondWith(caches.match("/offline-plan.json").then((hit) => hit || new Response("", { status: 404 })));
  }
});
