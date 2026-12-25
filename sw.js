/* Keeps both games on the phone, so they open without internet. A new version number fetches fresh files. The voice files have their own number, so they are fetched again only when they really change. */
const V = 'hero-city-70ec321af2', VV = 'hero-voice-da39a3ee5e', FILES = ["./","app.js","art.js","core.js","data.js","extras.js","game.css","heroes.js","icon-180.png","icon-192.png","icon-512.png","icon-mask-512.png","index.html","manifest.webmanifest","maths.js","mithu.js","n-app.js","n-back.js","n-brain.js","n-core.js","n-data.js","n-extras.js","n-game.css","n-hindi.js","n-letters3.js","n-maths.js","n-names3.js","n-pics3.js","n-reading.js","n-speak.js","n-talk.js","n-themes.js","n-voice.js","pictures.js","reading.js","speak.js","talk.js"], SOUND = [];
const voice = () => caches.open(VV).then(async c => { for (const f of SOUND) if (!await c.match(f)) await c.add(f).catch(() => { }); });
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^hero-(city|voice)-/.test(x) && x !== V && x !== VV).map(x => caches.delete(x)))).then(() => self.clients.claim())); voice(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.mp3$/.test(u.pathname)) { e.respondWith(caches.open(VV).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.status === 200) c.put(e.request, n.clone()); return n; })))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).catch(() => caches.match('./'))));
});
