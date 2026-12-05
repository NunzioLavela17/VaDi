
const C = 'vadi-24';

self.addEventListener('install', e =>
    e.waitUntil(
        caches.open(C)
            .then(c => c.addAll([
                './',
                './index.html',
                './manifest.json',
                './icon.png'
            ]))
            .then(() => self.skipWaiting())
    )
);

self.addEventListener('activate', e =>
    e.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys.filter(k => k.startsWith('vadi-') && k !== C)
                    .map(k => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    )
);

self.addEventListener('fetch', e => {
    if (
        e.request.method === 'GET' &&
        new URL(e.request.url).origin === self.location.origin
    ) {
        e.respondWith(
            fetch(e.request)
                .catch(() => caches.match(e.request))
        );
    }
});

self.addEventListener('push', e =>
    e.waitUntil(
        self.registration.showNotification(
            "È il momento della tua seduta",
            {
                body: "Apri l'app per iniziare la sessione di oggi.",
                icon: "./icon.png",
                tag: "vadi-" + Date.now()
            }
        )
    )
);

self.addEventListener('notificationclick', e => {
    e.notification.close();
    e.waitUntil(
        self.clients.openWindow(
            new URL("./", self.location.href).href
        )
    );
});
