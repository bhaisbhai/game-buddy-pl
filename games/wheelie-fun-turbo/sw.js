// Wheelie Fun offline helper (Android app and home-screen installs). Network first, so players always get
// the latest game when online; the last copy that loaded is kept and used when there's no connection.
const CACHE = 'wf-v1';
const SCOPE = '/games/wheelie-fun-turbo/';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([SCOPE, SCOPE + 'manifest.webmanifest', SCOPE + 'icons/icon-192.png', SCOPE + 'icons/icon-512.png']).catch(() => {})));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin || !u.pathname.startsWith(SCOPE)) return;
  // every visit to the game (with or without ?src=app) is stored under the one game page
  const key = r.mode === 'navigate' && (u.pathname === SCOPE || u.pathname === SCOPE + 'index.html') ? SCOPE : r;
  e.respondWith(fetch(r).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)).catch(() => {}); }
    return res;
  }).catch(() => caches.match(key).then((m) => m || Response.error())));
});
