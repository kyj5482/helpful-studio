// Overlap offline shell. Tiny on purpose: while online it never touches requests (the network answers as usual);
// offline it serves the cached /meet/, clock and daylight saving pages + scripts so they still open. The API is never cached.
const CACHE = 'overlap-shell-v8';
const SHELL = ['./', 'config.js', 'tz.js', 'geo.js', 'land.js', 'cities.js', 'zones.js', 'copy.js', 'many.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'clock/', 'clock/app.js', 'clock/manifest.webmanifest', 'dst/', 'dst/app.js'];
const refresh = () => caches.open(CACHE).then(c => c.addAll(SHELL));
self.addEventListener('install', e => { e.waitUntil(refresh().catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'refresh') e.waitUntil(refresh().catch(() => {})); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || navigator.onLine) return;
  const root = new URL(self.registration.scope).pathname, nav = r.mode === 'navigate';
  const key = nav && u.pathname === root ? './' : nav && u.pathname === root + 'clock/' ? 'clock/' : nav && u.pathname === root + 'dst/' ? 'dst/' : r;
  e.respondWith(fetch(r).catch(() => caches.match(key, { ignoreSearch: true }).then(m => m || Response.error())));
});
