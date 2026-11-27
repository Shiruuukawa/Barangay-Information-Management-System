const CACHE = "barangay-mobile-v3";
const FILES = ["./login.html", "./index.html", "./assets/css/login.css", "./assets/css/style.css", "./assets/js/login.js", "./assets/js/app.js", "./assets/js/pwa.js", "./manifest.webmanifest", "./assets/img/pwa/icon-180.png", "./assets/img/pwa/icon-192.png", "./assets/img/pwa/icon-512.png"];
self.addEventListener("install", event => {
    event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});
self.addEventListener("activate", event => {
    event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith("barangay-mobile-") && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
    const request = event.request;
    if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
    const url = new URL(request.url);
    const scope = new URL(self.registration.scope);
    if (!url.pathname.startsWith(scope.pathname)) return;
    const relative = "./" + url.pathname.slice(scope.pathname.length);
    if (request.mode !== "navigate" && !FILES.includes(relative) && !relative.startsWith("./assets/img/")) return;
    event.respondWith(fetch(request).then(response => {
        if (response.ok && (FILES.includes(relative) || relative.startsWith("./assets/img/"))) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
        }
        return response;
    }).catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") return await caches.match("./login.html");
        return Response.error();
    }));
});
