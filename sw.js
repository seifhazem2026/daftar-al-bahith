var CACHE = 'daftar-web-1';
var FILES = ['./', './index.html', './style.css', './slides.css', './web.css', './manifest.webmanifest',
  './logo.png', './icons/icon-192.png', './icons/icon-512.png',
  './i18n.js', './i18n2.js', './i18n3.js', './zip.js', './docx.js', './cite.js',
  './app.js', './refs.js', './tools.js', './ui.js', './lec.js', './tasks.js', './ti.js',
  './web-native.js', './boot.js', './fonts/Tajawal-Regular.ttf', './fonts/Tajawal-Medium.ttf', './fonts/Tajawal-Bold.ttf'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(e.request, copy); }).catch(function () {});
      return res;
    }).catch(function () { return caches.match('./index.html'); });
  }));
});
