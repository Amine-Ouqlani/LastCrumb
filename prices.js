// The LastCrumb – where to buy: the shops of a town, and real prices read there or elsewhere. Pure functions, no page.
// prix.json (Open Prices) and magasins.json (OpenStreetMap) are made by outils/prix.py and outils/magasins.py.
// RULES a price is always one real reading, with its day and its town. No reading, no price: we never fill a gap with an estimate.
//       A reading older than six months is dropped here too, in case the file has not been updated.
export const CHAIN = {
  leclerc: 'E.Leclerc', inter: 'Intermarché', carrefour: 'Carrefour', auchan: 'Auchan', auchansup: 'Auchan Supermarché', u: 'Super U / Hyper U', interexp: 'Intermarché Express', uexpress: 'U Express / Utile',
  monoprix: 'Monoprix', carcity: 'Carrefour City / Express / Contact', franprix: 'Franprix', lidl: 'Lidl', aldi: 'Aldi',
};
const DAYS = 183, CANS = new Set(['tomato', 'chickpeas', 'beans', 'wbeans', 'clentils', 'corn', 'tuna', 'sardine', 'mackerel']);
export const oldest = today => { const d = new Date(today + 'T12:00'); d.setDate(d.getDate() - DAYS); return d.toISOString().slice(0, 10); };
// Weight of one unit as you buy it (raw), our estimates. '' = one piece.
const RAW = {
  bread: { slice: 35 }, ham: { slice: 40 }, spinach: { portion: 50 }, yogurt: { spoon: 25 }, peanut: { spoon: 20 }, pesto: { spoon: 20 }, honey: { spoon: 15 }, mustard: { spoon: 15 }, soy: { spoon: 15 }, powder: { tsp: 4 },
  tortilla: { '': 62 }, sausage: { '': 35 }, mozza: { '': 125 }, noodles: { pack: 85 },
  potato: { '': 170 }, onion: { '': 100 }, carrot: { '': 100 }, courgette: { '': 200 }, ftomato: { '': 120 }, leek: { '': 200 }, garlic: { clove: 5 }, pepper: { '': 170 }, aubergine: { '': 250 }, apple: { '': 150 }, banana: { '': 180 }, sweetpot: { '': 220 }, lemon: { '': 120 },
};
// One line of the shopping list → the food of the price file, and how much of it: { k, n, by } with by = 'can', 'pc' or 'g' (also ml).
export function need({ k, q }) {
  if (k === 'lentils') k = q?.[1] === 'g' ? 'redlentils' : 'clentils';
  if (!q) return { k, n: 0, by: 'g' };                                               // no amount written: one pack
  const [n, u] = q;
  if (u === 'can') return CANS.has(k) ? { k, n: Math.ceil(n), by: 'can' } : null;
  if (u === 'g' || u === 'ml') return { k, n, by: 'g' };
  if (u === '' && ['egg', 'cucumber', 'avocado', 'salad'].includes(k)) return { k, n: Math.ceil(n), by: 'pc' };
  const w = RAW[k]?.[u]; return w ? { k, n: n * w, by: 'g' } : null;
}
// The same food written in two units (eggs, onions…) is bought once.
export function needs(list) {
  const out = new Map();
  for (const z of list) { const o = need(z); if (!o) { out.set('?' + z.k, { k: z.k, n: 0, by: '?' }); continue; } const was = out.get(o.k); if (was && was.by === o.by) was.n += o.n; else if (!was) out.set(o.k, o); }
  return [...out.values()];
}
const packs = (o, size) => o.by === 'can' ? Math.ceil((o.n || 1) / (size >= 500 ? 2 : 1)) :   // a big can holds two
  Math.max(1, Math.ceil(o.n / size - .02));   // 2 % short is the same pack
// What this food costs in one chain: the cheapest way to buy enough of it, in whole packs. A reading made in your town comes before one made elsewhere.
export function offer(P, o, chain, town, today) {
  const min = oldest(today), l = (P.foods[o.k]?.[1][chain] || []).map(([name, size, price, city, date, id, here]) => {
    const h = town && here?.[town], [p, d, i] = h && h[1] >= min ? h : [price, date, id];
    return { k: o.k, chain, name, size, unit: P.foods[o.k][0], price: p, city, date: d, id: i, local: !!(h && h[1] >= min), n: packs(o, size) };
  }).filter(z => z.date >= min && z.date <= today).map(z => ({ ...z, cost: Math.round(z.n * z.price * 100) / 100, per: z.price / z.size }));
  return l.sort((a, b) => a.cost - b.cost || a.per - b.per)[0] || null;
}
// The chains of the town that can be compared, cheapest first: « what costs €10 at the first one costs … here », on products with the same bar code.
export function level(P, shops) {
  const l = Object.keys(shops).filter(c => P.chains[c]).map(c => ({ c, g: P.chains[c][0], n: P.chains[c][1], shops: shops[c] })).sort((a, b) => a.g - b.g), low = l.length ? 1 + l[0].g / 100 : 1;
  return l.map(z => ({ ...z, x: (1 + z.g / 100) / low }));
}
// The list in one shop, and the same foods in that shop plus ONE other, the one that saves the most: nobody visits six shops for four euros.
// The two totals are always about the SAME foods, or the comparison would lie.
export function basket(P, list, chain, chains, town, today) {
  const all = needs(list), veg = all.filter(o => P.veg[o.k] && !P.foods[o.k]), food = all.filter(o => !veg.includes(o));
  const one = [], none = [];
  for (const o of food) {
    const l = chains.map(c => offer(P, o, c, town, today)).filter(Boolean).sort((a, b) => a.cost - b.cost || a.per - b.per), here = l.find(z => z.chain === chain);
    if (here) one.push(here); else none.push({ k: o.k, other: l[0] || null });
  }
  const sum = l => Math.round(l.reduce((t, z) => t + z.cost, 0) * 100) / 100, need = new Map(food.map(o => [o.k, o]));
  const best = chains.filter(c => c !== chain).map(c => one.map(h => { const z = offer(P, need.get(h.k), c, town, today); return z && z.cost < h.cost ? z : h; })).reduce((a, b) => sum(b) < sum(a) ? b : a, one);
  return { one, best, none, veg: veg.map(o => o.k), total: sum(one), low: sum(best), shops: new Set(best.map(z => z.chain)).size, of: food.length };
}
