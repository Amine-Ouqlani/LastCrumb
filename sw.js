// Offline cache. Increase VERSION when a file changes.
const VERSION = 'lastcrumb-v9';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'today.js', 'cook.js', 'fridge.js', 'deals.js', 'week.js', 'ui.js', 'art.js', 'dish.js', 'nutri.js', 'food.js', 'data.js', 'recipes.js', 'portion.js', 'nutrition.js', 'boxes.js', 'prep.js', 'world.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'ru.json', 'fonts/bagel.woff2', 'fonts/figtree.woff2', 'img/atelier.webp', 'img/don.webp', 'img/aides.webp', 'kit/kit.css', 'kit/atelier.html', 'kit/questionnaire.html', 'kit/panier.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(x => x !== VERSION);
  await Promise.all(old.map(x => caches.delete(x)));
  await self.clients.claim();
  // Coming from an older design, the open page is still the old app: load the new one straight away.
  if (old.some(x => /^lastcrumb-v[1-8](\.\d)?$/.test(x))) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url.split('#')[0]).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
