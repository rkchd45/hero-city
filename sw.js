/* Keeps both games on the phone, so they open without internet. A new version number fetches fresh files. The voice files have their own number, so they are fetched again only when they really change. */
const V = 'hero-city-b9b3aaae7b', VV = 'hero-voice-5ae32cea3e', FILES = ["./","app.js","art.js","core.js","data.js","extras.js","game.css","heroes.js","icon-180.png","icon-192.png","icon-512.png","icon-mask-512.png","index.html","manifest.webmanifest","maths.js","mithu.js","n-app.js","n-back.js","n-brain.js","n-core.js","n-data.js","n-extras.js","n-game.css","n-hindi.js","n-letters3.js","n-maths.js","n-names3.js","n-pics3.js","n-reading.js","n-speak.js","n-talk.js","n-themes.js","n-voice.js","pictures.js","reading.js","speak.js","talk.js"], SOUND = ["n-k1.mp3","n-k10.mp3","n-k11.mp3","n-k12.mp3","n-k13.mp3","n-k14.mp3","n-k2.mp3","n-k3.mp3","n-k4.mp3","n-k5.mp3","n-k6.mp3","n-k7.mp3","n-k8.mp3","n-k9.mp3"];
const voice = () => caches.open(VV).then(async c => { for (const f of SOUND) if (!await c.match(f)) await c.add(f).catch(() => { }); });
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => /^hero-(city|voice)-/.test(x) && x !== V && x !== VV).map(x => caches.delete(x)))).then(() => self.clients.claim())); voice(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\.mp3$/.test(u.pathname)) { e.respondWith(caches.open(VV).then(c => c.match(e.request).then(r => r || fetch(e.request).then(n => { if (n.status === 200) c.put(e.request, n.clone()); return n; })))); return; }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).catch(() => caches.match('./'))));
});
