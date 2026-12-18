// רדיו ישראלי: שומר את קבצי האפליקציה כדי שתיפתח מהר. השידורים עצמם לא נשמרים.
const CACHE = 'radio-v1';
const CORE = ['./', 'index.html', 'app.js?v=1', 'manifest.webmanifest?v=1', 'fonts/fonts.css',
  'icons/radio-192.png', 'icons/radio-512.png', 'lib/shaka-player.compiled.js'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, {cache:'no-cache'})))).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // שידורים ואתרים אחרים: לא נוגעים
  e.respondWith(fetch(e.request, {cache:'no-cache'}).then(r => {
    if (r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
