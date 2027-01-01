// Tryb offline. Strony, style i dane: najpierw sieć (zawsze świeże), zdjęcia i kroje: najpierw pamięć.
const CACHE = 'bella-cucina-v3';
const CORE = ['./', 'index.html', 'recipes.html', 'flashcards.html', 'game.html', 'progress.html', 'manifest.json', 'css/style.css',
  'js/core.js', 'js/quiz.js', 'js/map.js', 'js/home.js', 'js/recipes.js', 'js/learn.js', 'js/games.js', 'js/progress.js', 'js/instructions.js', 'js/data/learn.js', 'js/data/regions.js', 'data/recipes.json',
  'images/icon-192.png', ...['alegreya-sans-latin-400-normal', 'alegreya-sans-latin-ext-400-normal', 'alegreya-sans-latin-700-normal', 'alegreya-sans-latin-ext-700-normal', 'alegreya-sans-latin-800-normal', 'alegreya-sans-latin-ext-800-normal', 'shrikhand-latin-400-normal', 'shrikhand-latin-ext-400-normal'].map((f) => `fonts/${f}.woff2`)];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('bella-cucina') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const keep = (res) => { if (res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); } return res; };
  const cached = () => caches.match(e.request, { ignoreSearch: true });
  if (/\.(jpe?g|png|webp|woff2)$/.test(url.pathname)) e.respondWith(cached().then((r) => r || fetch(e.request).then(keep)));
  else e.respondWith(fetch(e.request).then(keep).catch(() => cached().then((r) => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
