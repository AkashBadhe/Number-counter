// Service worker: makes the app work offline and installable.
// Strategy: serve from cache right away, refresh the cache from the network in the
// background (stale-while-revalidate). A new version shows up on the next launch.
// Bump CACHE when the file list changes.
var CACHE = 'number-counter-v6';
var V = '?v=11'; // must match the ?v= numbers in index.html
var ASSETS = [
  './',
  './index.html',
  './style.css' + V,
  './js/app.js' + V,
  './js/games/count.js' + V,
  './js/games/things.js' + V,
  './js/games/find.js' + V,
  './js/games/howmany.js' + V,
  './js/games/balloons.js' + V,
  './js/games/rocket.js' + V,
  './js/games/tens.js' + V,
  './js/games/chart.js' + V,
  './js/games/next.js' + V,
  './js/games/bigger.js' + V,
  './js/games/blocks.js' + V,
  './js/games/order.js' + V,
  './js/games/popall.js' + V,
  './js/games/popit.js' + V,
  './js/paint-kit.js' + V,
  './js/games/tapcolor.js' + V,
  './js/games/bynumber.js' + V,
  './js/games/countcolor.js' + V,
  './js/games/findcolor.js' + V,
  './js/games/mixcolors.js' + V,
  './js/games/fingerpaint.js' + V,
  './js/games/scratch.js' + V,
  './js/games/trace.js' + V,
  './manifest.webmanifest',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(req).then(function (cached) {
        var fresh = fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(function () {
          if (cached) return cached;
          if (req.mode === 'navigate') return cache.match('./index.html');
          return Response.error();
        });
        return cached || fresh;
      });
    })
  );
});
