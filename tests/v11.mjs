// Les calculs de la version 11 : allergènes évités, remplacements, panier solidaire, budget, liste dans un lien. node tests/v11.mjs
import assert from 'assert';
const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } }; globalThis.location ??= { hash: '', origin: 'https://x.test', pathname: '/' };
globalThis.document ??= { documentElement: {}, querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }; globalThis.addEventListener ??= () => {}; globalThis.matchMedia ??= () => ({ matches: false });
const { REC, ING } = await import('../data.js'), { holdsAny, ALGS, allergens, cubes, MEAT, vegan, pork } = await import('../portion.js'), { swaps, oneRing, pans, twoHobs } = await import('../help.js'), C = await import('../cook.js'), X = await import('../list.js');
const set = (k, v) => localStorage.setItem('lc.' + k, JSON.stringify(v)), all = REC.map((_, i) => i);
// ---------- « J'évite… » ----------
const AVOID = Object.keys(ALGS); assert(AVOID.length >= 11, String(AVOID));
for (const k of AVOID) { const l = C.pool({ no: [k] }); assert(l.length > 8, k + ' ' + l.length); for (const i of l) assert(!holdsAny(i, [k]).length); }
for (const i of all) { const s = REC[i].s.map(z => z[0]).join(' '); if (/mustard|curry|colombo|mayo/i.test(s)) assert(holdsAny(i, ['mustard']).length, i + ' moutarde'); if (/stock|½ sachet/i.test(s)) for (const k of ['celery', 'gluten', 'milk', 'egg', 'soy', 'mustard']) assert(holdsAny(i, [k]).length, i + ' bouillon ' + k); if (REC[i].i.includes('pasta')) assert(holdsAny(i, ['gluten']).length); }
console.log('sans gluten', C.pool({ no: ['gluten'] }).length, '| sans lait', C.pool({ no: ['milk'] }).length, '| sans œuf', C.pool({ no: ['egg'] }).length, '| rien d’autre', C.pool({}).length);
// ---------- un seul feu, peu de vaisselle ----------
for (const i of all) if (twoHobs(REC[i])) assert(!oneRing(REC[i]), i + ' deux feux');
console.log('un seul feu', all.filter(i => oneRing(REC[i])).length, '| peu de vaisselle', all.filter(i => pans(REC[i]) < 2).length); assert(C.pool({ one: 1 }).length > 60 && C.pool({ few: 1 }).length > 40);
// ---------- remplacements ----------
let n = 0; const NAMES = Object.fromEntries(Object.keys(ING).map(k => [ING[k][0].toLowerCase(), k]));
for (const i of all) for (const k of REC[i].i) for (const f of [{}, { veg: 1 }, { vegan: 1 }, { pork: 1 }, { no: ['milk'] }, { no: ['gluten'] }, { no: ['fish', 'soy'] }]) for (const s of swaps(i, k, f)) {
  n++; const g = NAMES[s.replace(/ \(.*/, '')]; if (!g) continue;
  assert(!REC[i].i.includes(g), `${i} ${k} → ${g} déjà dedans`); if (f.veg || REC[i].veg) assert(!MEAT.has(g), `${i} ${k} → ${g}`); if (f.vegan || vegan(REC[i])) assert(vegan({ i: [g] }), `${i} vegan ${k} → ${g}`); if (f.pork) assert(!['ham', 'lardons', 'sausage'].includes(g));
  if (f.no) { const r = { i: [g] }; if (f.no[0] === 'milk') assert(!['milk', 'cream', 'yogurt', 'feta', 'goat', 'mozza', 'cheese', 'butter', 'ham', 'gnocchi'].includes(g), `${i} ${k} → ${g} lait`); if (f.no[0] === 'gluten') assert(!['pasta', 'bread', 'pita', 'tortilla', 'couscous', 'bulgur', 'noodles', 'gnocchi'].includes(g), `${i} ${k} → ${g} gluten`); } }
console.log('remplacements vérifiés', n); assert(n > 2000);
// ---------- panier solidaire ----------
for (const own of [['pasta', 'tomato', 'tuna', 'lentils'], ['rice', 'beans', 'corn', 'tomato', 'carrot', 'onion', 'milk', 'oats'], ['chickpeas'], ['flour', 'milk', 'egg', 'apple'], Object.keys(ING)]) { const u = X.useUp(new Set(own)); assert.equal(new Set(u.list).size, u.list.length); assert(u.list.length <= 7); const used = new Set(u.list.flatMap(i => REC[i].i)); for (const k of own) assert(used.has(k) !== u.rest.includes(k) || !ING[k] || !u.rest.includes(k), k); console.log('panier', own.length, '→', u.list.length, 'plats, reste', u.rest.length); }
assert.equal(X.useUp(new Set()).list.length, 0); assert(X.useUp(new Set(['pasta', 'milk', 'tuna']), { no: ['milk'] }).list.every(i => !holdsAny(i, ['milk']).length));
// ---------- budget ----------
const cost = l => ({ sum: l.reduce((a, z) => a + 1 + z.q[0] / 1000, 0), lost: [] });
for (const b of [5, 15, 40]) { const t = Date.now(), w = C.within(b, 5, 1, {}, {}, cost); assert.equal(w.w.length, 5); assert.equal(new Set(w.w).size, 5); console.log('budget', b, '→', w.sum.toFixed(2), Date.now() - t, 'ms'); if (b === 40) assert(w.sum <= 40); }
assert(C.within(30, 5, 2, { veg: 1, no: ['milk'] }, {}, cost).w.every(i => REC[i].veg && !holdsAny(i, ['milk']).length));
// ---------- une liste dans un lien ----------
const L0 = [{ k: 'rice', q: [500, 'g'] }, { k: 'milk', q: [.5, ''] }, { k: 'tomato', q: [2, 'can'] }, { t: 'Papier toilette ~ 100 % é' }, { k: 'egg' }, { k: 'onion', q: [1, ''], ok: 1 }];
assert.deepEqual(X.unpack(X.pack(L0)), L0.filter(z => !z.ok)); assert.equal(X.unpack(X.pack([{ k: 'milk', q: [1.15, ''] }]))[0].q[0], 1.15);
for (const bad of ['', '%', '%E0%A4%A', 'constructor', '__proto__.100.g', 'rice.-5.g', 'rice.1e9.g', 'rice.100.kg<script>', 'nope.100.g', '!', '!%3Cscript%3E']) for (const z of X.unpack(bad)) { assert(z.t ? !/[<>]/.test(z.t) : Object.hasOwn(ING, z.k), bad); assert.notEqual(z.k, 'constructor'); }
assert.equal(X.unpack(Array(500).fill('rice').join('~')).length, 60); assert(X.unpack('!' + 'a'.repeat(900))[0].t.length <= 40);
set('shop', []); assert.equal(X.addFree('  Papier   toilette '), 'Papier toilette'); X.addFree('papier toilettes'); assert.equal(JSON.parse(mem['lc.shop']).length, 1); assert.equal(X.addFree('   '), '');
// bouillon : ce qui dépend de la marque est dit à part, jamais deux fois
for (const i of all) for (const c of cubes(i)) assert(!allergens(i).includes(c));
console.log('V11 OK'); process.exit(0);
