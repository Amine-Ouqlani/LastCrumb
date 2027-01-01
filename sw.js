// Offline cache. Increase VERSION when a file changes.
const VERSION = 'lastcrumb-v11';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'today.js', 'cook.js', 'fridge.js', 'deals.js', 'week.js', 'ui.js', 'art.js', 'dish.js', 'nutri.js', 'food.js', 'data.js', 'recipes.js', 'portion.js', 'nutrition.js', 'boxes.js', 'prep.js', 'world.js', 'prices.js', 'where.js', 'list.js', 'help.js', 'es.js', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'ru.json', 'villes.json', 'prix.json', 'fonts/bagel.woff2', 'fonts/figtree.woff2', 'img/atelier.webp', 'img/don.webp', 'img/aides.webp', 'kit/kit.css', 'kit/atelier.html', 'kit/questionnaire.html', 'kit/panier.html', 'kit/affiche.html', 'kit/etiquettes.html', 'kit/regles.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(x => x !== VERSION);
  await Promise.all(old.map(x => caches.delete(x)));
  await self.clients.claim();
  // Coming from an older design, the open page is still the old app: load the new one straight away.
  if (old.some(x => /^lastcrumb-v([1-9]|10)(\.\d)?$/.test(x))) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url.split('#')[0]).catch(() => {});
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // Prices change every week: the network first, for 3 seconds at most, then the copy kept on the phone.
  if (new URL(e.request.url).pathname.endsWith('/prix.json')) return e.respondWith(fresh(e.request));
  // The shops of a town: only those of the town you chose, kept the first time they are read.
  if (/\/villes\/\w+\.json$/.test(new URL(e.request.url).pathname)) return e.respondWith(keep(e.request));
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
async function keep(q) { const c = await caches.open(VERSION), old = await c.match(q); if (old) return old; const r = await fetch(q); if (r.ok) await c.put(q, r.clone()); return r; }
async function fresh(q) {
  const c = await caches.open(VERSION), net = fetch(q, { cache: 'no-cache' }).then(async r => { if (!r.ok) throw 0; await c.put(q, r.clone()); return r; });
  const old = await c.match(q, { ignoreSearch: true }); if (!old) return net;
  return Promise.race([net.catch(() => old), new Promise(r => setTimeout(r, 3000, old))]);
}
