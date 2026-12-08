/* Hierro: funciona sin conexión. La página se pide primero a la red (para recibir actualizaciones)
   y, si no hay conexión, se sirve la última copia guardada. Cambia VERSION al publicar cambios grandes. */
var VERSION = 'hierro-v5';
var FOTOS = 'hierro-fotos-ejercicios';
var FOTO_HOSTS = ['raw.githubusercontent.com', 'cdn.jsdelivr.net'];
var CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () { }); })); }));
  self.skipWaiting();
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSION && k !== FOTOS; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url);
  // Fotos de ejercicios: primero la copia guardada; si no, se descarga y se guarda (máx. ~600)
  if (FOTO_HOSTS.indexOf(url.hostname) >= 0 && /\.(jpe?g|png|webp)$/i.test(url.pathname)) {
    e.respondWith(caches.open(FOTOS).then(function (c) {
      return c.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) {
          if (res && res.ok) { c.put(req, res.clone()); c.keys().then(function (ks) { if (ks.length > 600) for (var i = 0; i < ks.length - 600; i++) c['delete'](ks[i]); }); }
          return res;
        });
      });
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put('./index.html', copy); }); }
      return res;
    }).catch(function () { return caches.match('./index.html').then(function (r) { return r || caches.match('./'); }); }));
    return;
  }
  e.respondWith(caches.match(req).then(function (r) {
    return r || fetch(req).then(function (res) { if (res && res.ok) { var copy = res.clone(); caches.open(VERSION).then(function (c) { c.put(req, copy); }); } return res; });
  }));
});
