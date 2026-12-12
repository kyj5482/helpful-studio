// Overlap offline shell. Tiny on purpose: while online it never touches requests (the network answers as usual);
// offline it serves the cached /meet/ page + scripts so the app still opens. The API is never cached.
const CACHE = 'overlap-shell-v1';
const SHELL = ['./', 'config.js', 'tz.js', 'geo.js', 'app.js', 'manifest.webmanifest', 'icon-192.png'];
const refresh = () => caches.open(CACHE).then(c => c.addAll(SHELL));
self.addEventListener('install', e => { e.waitUntil(refresh().catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'refresh') e.waitUntil(refresh().catch(() => {})); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || navigator.onLine) return;
  const page = r.mode === 'navigate' && new URL(self.registration.scope).pathname === u.pathname;
  e.respondWith(fetch(r).catch(() => caches.match(page ? './' : r, { ignoreSearch: true }).then(m => m || Response.error())));
});
