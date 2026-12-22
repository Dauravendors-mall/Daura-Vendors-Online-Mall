const CACHE_NAME = "daura-vendors-mall-v2";

const APP_URL = "/Daura-Vendors-Online-Mall/";

const FILES_TO_CACHE = [
  APP_URL,
  APP_URL + "index.html",
  APP_URL + "manifest.json"
];

// INSTALL
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(FILES_TO_CACHE))
  );

  self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// FETCH
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (
          response &&
          response.status === 200 &&
          response.type === "basic"
        ) {
          const copy = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, copy);
          });
        }

        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

// RECEIVE PUSH NOTIFICATION
self.addEventListener("push", event => {
  let data = {};

  if (event.data) {
    try {
      data = event.data.json();
    } catch (error) {
      data = {
        title: "Daura Vendors Mall",
        body: event.data.text()
      };
    }
  }

  const title = data.title || "Sabon Kaya Ya Shigo!";

  const options = {
    body: data.body || "An saka sabon kaya a Daura Vendors Mall.",
    icon: APP_URL + "icon.png",
    badge: APP_URL + "icon.png",
    vibrate: [200, 100, 200],
    tag: data.tag || "dv-mall-new-product",
    renotify: true,
    data: {
      url: data.url || APP_URL
    }
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// OPEN APP WHEN NOTIFICATION IS CLICKED
self.addEventListener("notificationclick", event => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data.url || APP_URL,
    self.location.origin
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(windowClients => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin)) {
          return client.navigate(targetUrl).then(() => client.focus());
        }
      }

      return clients.openWindow(targetUrl);
    })
  );
});
