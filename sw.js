/* Momentitos Service Worker: hält die App offline verfügbar.
   Bei jeder neuen Version VERSION hochzählen, damit Geräte die neue Seite laden. */
var VERSION = 'momentitos-v43';
var FILES = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Seite: erst Netz (neueste Version), sonst aus dem Speicher
    e.respondWith(fetch(req).then(function (r) {
      // Nur eine fehlerfreie Antwort merken, sonst startet die App offline mit einer Fehlerseite
      if (r.ok && r.type === 'basic') { var copy = r.clone(); caches.open(VERSION).then(function (c) { c.put('./index.html', copy); }); }
      return r;
    }).catch(function () { return caches.match('./index.html'); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (hit) { return hit || fetch(req); }));
});
