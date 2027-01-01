// Data checks of version 8, one block per problem of the jury (round 1). No browser: node tests/v8.mjs
import fs from 'fs'; import os from 'os'; import path from 'path'; import assert from 'assert'; import { pathToFileURL } from 'url';
const RD = Date, NOW = new RD().setHours(11, 0, 0, 0); globalThis.Date = class extends RD { constructor(...a) { a.length ? super(...a) : super(NOW); } static now() { return NOW; } };   // one fixed hour: since version 9, a limit falls at an hour
const root = path.join(import.meta.dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lc8-'));
process.on('exit', () => fs.rmSync(dir, { recursive: true, force: true }));
for (const f of fs.readdirSync(root).filter(f => f.endsWith('.js') && f !== 'app.js' && f !== 'sw.js')) fs.copyFileSync(path.join(root, f), path.join(dir, f)); fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
const M = new Map(); globalThis.localStorage = { getItem: k => M.get(k) ?? null, setItem: (k, v) => M.set(k, v), removeItem: k => M.delete(k) };
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }; globalThis.addEventListener = () => {}; globalThis.location = { hash: '' };
const load = f => import(pathToFileURL(path.join(dir, f)));
// Two private functions are read through a copy of the file: what the guide is quoted for, and what « I cooked it » gives.
fs.appendFileSync(path.join(dir, 'fridge.js'), '\nexport { says, like, dateOf };\n');
const { REC, I, ING, COND } = await load('data.js'), { kindOf } = await load('portion.js'), F = await load('fridge.js'), C = await load('cook.js'), { already } = await load('nutri.js'), { D: DISH, UP, F: FOOD } = await load('food.js');
const days = k => F.TYPES[k][0];

// 1. One source: « Still good? » (I). The fridge never gives a name more time than the guide does (jury, round 1 n. 1 and round 2 n. 1).
const is = (k, l) => { for (const n of l) assert.equal(F.kindName(n), k, n); };
is('starch', ['Riz', 'riz cuit', 'Pâtes', 'PATES bolo', 'Soupe', 'Purée', 'Rice', 'Pasta', 'Soup', 'Mash', 'Mashed potatoes', 'Fried rice', 'Velouté', 'Risotto', 'Nouilles', 'Noodles', 'Lasagnes', 'Mac and cheese', 'Reste de semoule', 'Riz au lait', 'Pâtes au jambon', 'Riz cantonais', 'Poulet yassa', 'Salade de pâtes', 'Leftover rice', 'Pommes de terre', 'Pomme de terre', 'Potatoes', 'Couscous', 'Couscous au poulet', 'Leftover couscous', 'Taboulé', 'Boulgour']);
is('egg', ['Mayo', 'Mayo maison', 'Homemade mayo', 'Mayonnaise', 'Mousse au chocolat', 'Chocolate mousse', 'Tiramisu', 'Salade de pâtes mayo', 'Œuf mayo', 'Pâte à crêpes']);
is('open', ['Jambon', 'Jambon blanc', 'Jambon cuit', 'Cooked ham', 'Steak haché', 'Steaks hachés', 'Minced beef', 'Crevettes', 'Crevettes cuites', 'Prawns', 'Houmous', 'Hummus', 'Lait', 'Lait demi-écrémé', 'Milk', 'Crème fraîche', 'Cream', 'Œufs', 'Eggs', 'Yaourt aux fruits', 'Yogurt', 'Fromage au lait cru', 'Feta', 'Ricotta', 'Poulet', 'Poulet cru', 'Raw chicken', 'Saumon fumé', 'Sushi', 'Pâtes sèches', 'Riz cru', 'Lentilles', 'Thon', 'Tomatoes', 'Avocat', 'Pizza surgelée', 'Bocal de sauce tomate', 'Pâté']);
is('left', ['Chili', 'Poulet au curry', 'Chicken curry', 'Quiche', 'Quiche aux lardons', 'Ratatouille', 'Poulet cuit', 'Poulet rôti', 'Steak haché cuit', 'Légumes cuits', 'Houmous maison', 'Sauce tomate', 'Plat fait maison', 'Homemade dish', 'Un autre plat cuit', 'Another cooked dish', 'Bœuf bourguignon', '', 'Gratin dauphinois', 'Curry vert', 'Chili con carne', 'Gratin', 'Curry', 'Ragoût', 'Tajine', 'Cassoulet', 'Omelette', 'Restes', 'Leftovers', 'Œufs durs', 'Œuf dur', 'Œufs cuits', 'Boiled eggs', 'Hard-boiled eggs']);
is('egg', ['Mayonaise', 'Mayonnaisse', 'Tiramissu']); is('open', ['Œufs crus', 'Jambon et œufs durs', 'Fromage dur', 'Hard cheese', 'Carrote', 'Thon rouge', 'Fresh tuna', 'Jambon cru', 'Raw mince']);
// Round 3, n. 2: a name the app does not know has no length of time at all; « I cooked it » is 48 h when the word is one letter away.
is('', ['Chipolatas', 'Surimi', 'Nuggets', 'Cordon bleu', 'Knacki', 'Skyr', 'Mozza', 'Janbon', 'Truc', 'Sauce barbecue', 'Phở', 'Ri', 'Wrap', 'Something', 'Chipolatas grillées', 'Moules', 'Pastis']);
for (const [n, k] of [['Spagetti', 'starch'], ['Rizotto', 'starch'], ['Janbon', 'left'], ['Chipolatas', 'left'], ['Moules', 'left']]) assert.equal(F.like(n), k, n);
// Round 3, n. 3: one food is never quoted for another.
for (const n of ['Thon', 'Thon rouge', 'Fresh tuna', 'Tuna', 'Jambon cru', 'Raw mince', 'Lait cru', 'Poulet', 'Crevettes surgelées', 'Petits suisses', 'Œufs crus', 'Yaourt aux fruits', 'Pesto', 'Sauce soja', 'Janbon', 'Viande']) assert.equal(F.says(n), null, n);
for (const [n, r] of [['Jambon', /Ham and/], ['Steak haché', /Minced/], ['Lait', /Milk/], ['Œufs', /Eggs/], ['Conserve de thon', /Flexible.*Canned/], ['Canned tuna', /Flexible.*Canned/], ['Lentilles', /Flexible/], ['Saumon', /^Strict date$/], ['Porc', /^Strict date$/], ['Tomates', /^$/]]) assert.match(F.says(n) ?? 'null', r, n);
for (const fish of ['thon', 'saumon', 'sardines', 'maquereau', 'truite', 'cabillaud', 'colin', 'tuna', 'salmon', 'mackerel', 'cod', 'trout']) for (const q of ['', ' rouge', ' frais', ' cru', ' fumé', ' fresh']) assert(F.dateOf(fish + q) !== 'ddm' && !/Flexible|souple/.test(F.says(fish + q) || ''), fish + q);
assert.equal(F.dateOf('Jambon cru'), 'dlc'); assert.equal(F.dateOf('Lait cru'), 'dlc');
{ // The sweep: every name and every keyword of the guide, French and English.
  const N = s => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, ''), LIM = { '48 h': 2, '3 days': 3, '24 h': 1, 'In the fridge within 2 h': 3 }, W = I.map(it => N(it.n.join(' ') + ' ' + it.k).replace(/[^a-z]+/g, ' ').split(' '));
  const said = n => { const k = F.kindName(n); return k && k !== 'open' ? days(k) : 0; };
  for (const it of I) for (const n of it.n) { const m = LIM[it.b[0]] ?? 0; assert(said(n) <= m, `${n} : ${said(n)} j, guide « ${it.b[1]} »`); assert(m || F.kindName(n) === 'open', n); }
  const SMALL = /^(de|et|en|au|a|and|la|ou|fait|maison|homemade|cuits?|cuites?|cooked|or|terre)$/;   // say nothing about the food (« terre » : half of « pomme de terre », tested below)
  const ASK = /^(sushi|chocolate?|chocolat|bocal|jar|pesto|entame)$/;   // raw fish: the same day; a bar of chocolate; an opened jar: its label
  let c = 0; const unk = []; for (const w of new Set(W.flat())) { if (!w || SMALL.test(w)) continue; c++; const its = I.filter((_, i) => W[i].includes(w)), lim = its.map(it => LIM[it.b[0]] ?? 0), num = lim.filter(Boolean), g = said(w); if (!F.kindName(w)) { unk.push(w); continue; } if (F.kindName(w) === 'open') { const sg = z => z.replace(/(?<=o)es$|s$/, ''); assert(I.some((it, i) => !LIM[it.b[0]] && W[i].some(z => sg(z) === sg(w))) || ASK.test(w), `${w} : le guide donne une durée, le frigo demande l’étiquette`); continue; } assert(num.length && g <= Math.min(...num), `${w} : ${g} j`); assert(g < 3 || lim.every(m => m === 3), `${w} : 3 jours, mais aussi « ${its.map(it => it.b[1])} »`); }
  console.log('   mots du guide non reconnus seuls :', unk.join()); console.log('   guide balayé :', I.length * 2, 'noms et', c, 'mots-clés');
}
REC.forEach((r, i) => r.n.forEach(n => assert.equal(F.kindName(n), kindOf(i), `${i} ${n}`)));
assert.equal(F.strict('left', 'Mayo maison'), 'egg'); assert.equal(F.strict('left', 'Riz'), 'starch'); assert.equal(F.strict('left', 'Steak haché'), 'left'); assert.equal(F.strict('egg', 'Riz'), 'egg');
// What the version online saved: no length of time of ours is kept for ham, 24 h for mayonnaise; a choice made by hand stays.
{ const D = new Date(), iso = k => { const d = new Date(D); d.setDate(d.getDate() + k); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }, d = iso(-1), old = (t, k = 'left', n = 3, m = {}) => ({ t, k, d, n, ...m });
  M.set('lc.track', JSON.stringify([old('Jambon'), old('Riz'), old('Chili'), old('Mayo'), old('Soupe de poisson', 'left', 3, { ok: 1 }), old('Riz', 'open', 9), old('Un autre plat cuit'), old('Chili', 'left', 1, { box: 1 }), old('Mayo', 'starch', 2), old('Jambon', 'left', 3, { d: iso(-5) }), old('Couscous')]));
  const T = F.tracked(), of = i => T.find(r => r.i === i); assert(of(0).ask); assert.equal(F.left(of(0))[1], 'k-soon'); assert(T.findIndex(r => r.i === 0) < T.findIndex(r => r.by > iso(0) && !r.ask)); assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8].map(i => of(i).by), [1, 2, 0, 2, 8, 2, 0, 0].map(iso)); assert.equal(of(10).by, iso(1)); assert(!of(9).ask && F.left(of(9))[3] < 0); assert(T.filter(r => r.ask).length === 1); M.delete('lc.track'); }

// Round 3, n. 1: one order of urgency. Every mix of eleven things, both ways round, and every order of three: nothing urgent is ever behind something that keeps.
{ const D = k => { const d = new Date(); d.setDate(d.getDate() + k); return d.toLocaleDateString('sv'); };
  const K = [[0, { t: 'Chili', k: 'left', d: D(-5), n: 3 }], [0, { t: 'Steak haché', k: 'open', d: D(-9), n: 7 }], [1, { t: 'Riz', k: 'starch', d: D(-2), n: 2 }], [2, { t: 'Lait', k: 'open', d: D(-9), n: 7, soft: 1 }], [2, { t: 'Lentilles', k: 'open', d: D(-9), n: 8, soft: 1 }], [3, { t: 'Jambon', k: 'left', d: D(0), n: 3 }], [3, { t: 'Lait', k: 'left', d: D(-1), n: 3 }], [4, { t: 'Curry', k: 'left', d: D(-2), n: 3 }], [5, { t: 'Gratin', k: 'left', d: D(0), n: 3 }], [5, { t: 'Lentilles', k: 'left', d: D(0), n: 3 }], [5, { t: 'Conserve de thon', k: 'open', d: D(0), n: 300, soft: 1 }]];
  let c = 0; const mix = l => { M.set('lc.track', JSON.stringify(l.map(z => z[1]))); const T = F.tracked(), lv = T.map(r => l[r.i][0]); assert.deepEqual(lv, [...lv].sort((a, b) => a - b), JSON.stringify(l)); T.forEach((r, i) => { assert.equal(F.level(r), lv[i], r.t); if (i && lv[i] === lv[i - 1]) assert(T[i - 1].by <= r.by); }); c++; };
  for (let m = 1; m < 1 << K.length; m++) { const l = K.filter((_, i) => m >> i & 1); mix(l); mix([...l].reverse()); } for (const a of K) for (const b of K) for (const d of K) mix([a, b, d]);
  M.delete('lc.track'); console.log('   ordre d’urgence :', c, 'frigos'); }

// 2. The old single object is still read; one dish is still saved as one object.
M.set('lc.pot', JSON.stringify({ t: 'Riz', k: 'starch', a: '', at: 5 })); assert.equal(F.pots().length, 1); F.setPots([{ at: 1 }]); assert(!Array.isArray(JSON.parse(M.get('lc.pot')))); F.setPots([{ at: 1 }, { at: 2 }]); assert.equal(F.pots().length, 2); F.setPots([]); assert.equal(M.get('lc.pot'), undefined); M.set('lc.pot', 'null'); assert.equal(F.pots().length, 0);

// 3. Any one, two or three common ingredients give an answer; the jury's three cases miss one thing at most.
for (const l of [['egg', 'rice', 'onion'], ['egg', 'pasta', 'onion', 'cheese'], ['pasta', 'tomato', 'onion']]) { const o = C.rank(new Set(l)); assert(o.length >= 3 && o[0].miss.length <= 1, l.join()); console.log('  ', l.join('+'), '→', REC[o[0].i].n[1], '| manque', o[0].miss.join() || 'rien', '| à vérifier', o[0].cond.join() || 'rien'); }
const keys = Object.keys(ING).filter(k => !COND.has(k)); let none = keys.filter(k => !C.rank(new Set([k])).length); assert.deepEqual(none, [], 'aucune recette : ' + none);
// Round 2, n. 3: the 28 pairs and 56 trios of the home page. The recipe that uses the most of them is in the first three, and one that needs nothing else too, when there is one.
{ const P = ['egg', 'pasta', 'rice', 'potato', 'onion', 'tomato', 'cheese', 'bread'], sets = P.flatMap((a, i) => P.slice(i + 1).flatMap((b, j) => [[a, b], ...P.slice(i + j + 2).map(c => [a, b, c])])); assert.equal(sets.length, 84); const n = { 2: 0, 3: 0 };
  for (const s of sets) { const o = C.rank(new Set(s)), t = o.slice(0, 3), l = s.join('+'); assert(t.some(z => z.have === Math.max(...o.map(z => z.have))), 'le plus utilisé : ' + l); if (o.some(z => !z.miss.length)) { assert(t.some(z => !z.miss.length), 'faisable : ' + l); n[s.length]++; } }
  assert(n[2] >= 10 && n[3] >= 43); console.log('   faisable tel quel :', n[2], 'paires sur 28,', n[3], 'trios sur 56');
  const first = (...s) => C.rank(new Set(s)).slice(0, 3).map(o => o.i); assert(['egg', 'pasta'].every(k => REC[first('egg', 'pasta')[0]].i.includes(k)));
  for (const [s, i] of [[['potato', 'onion', 'cheese'], 'Tartiflette'], [['egg', 'rice', 'tomato'], 'Curry d’œufs'], [['pasta', 'rice', 'onion'], 'Koshari'], [['pasta', 'rice', 'tomato'], 'Koshari']]) assert(first(...s).some(j => REC[j].n[1].startsWith(i)), s.join() + ' : ' + i);
  assert(/^Risotto/.test(REC[first('rice', 'cheese')[0]].n[1])); }

// 4. The list never drops a unit: grams and cans of the same food are two lines.
M.delete('lc.shop'); C.addShop([['lentils', [60, 'g']], ['lentils', [1, 'can']], ['egg', [2, '']]]); C.addShop([['lentils', [40, 'g']], ['egg', [1, '']]]);
assert.deepEqual(JSON.parse(M.get('lc.shop')).map(z => [z.k, ...z.q]), [['lentils', 100, 'g'], ['lentils', 1, 'can'], ['egg', 3, '']]);

// 11. The big answers need no vocabulary, and nothing new without a rule already sourced.
assert(I.every(it => it.b.every(b => !/DLC|DDM|Étiquette$|^Label/.test(b))));
for (const it of I.slice(31)) assert(it.r.length || it.w, it.n[0]); assert.equal(I.length, 39);

// 20. No advice adds what the dish already has in another form.
const tuna = Object.entries(DISH || {}).filter(([, d]) => d.p.some(([f]) => 'io'.includes(FOOD[f][3]))); assert(tuna.length); for (const [id, d] of tuna) for (const u of UP.fish) assert(already('fish', u, d), id);
for (const [id, d] of Object.entries(DISH)) if (d.p.some(([f]) => FOOD[f][3] === 'l')) for (const u of UP.leg) assert(already('leg', u, d), id);
const KIN = [['cheese', 'mozza', 'goat', 'feta', 'camembert', 'raclette'], ['yogurt', 'fyogurt', 'fromblanc'], ['fruit', 'apple', 'banana', 'orange', 'compote'], ['tomato', 'ctomato'], ['nuts', 'pbutter']], kin = f => KIN.find(l => l.includes(f)) || [f];
for (const [id, d] of Object.entries(DISH)) for (const [g, l] of Object.entries(UP)) if (g !== 'energy') for (const u of l) if (u.add.some(([a]) => d.p.some(([f]) => kin(a).includes(f)))) assert(already(g, u, d), `${g} ${id}`);

// 22. No name of ours is cut.
const long = REC.flatMap(r => r.n).sort((a, b) => b.length - a.length)[0]; assert(long.length <= F.NAME, long); console.log('   nom le plus long :', long.length, 'signes sur', F.NAME);
if (process.argv[2]) for (const l of [['egg','rice','onion'],['egg','pasta','onion','cheese'],['pasta','tomato','onion'],['rice'],['bread','cheese']]) console.log(l.join('+'), C.rank(new Set(l)).slice(0, 4).map(o => REC[o.i].n[1] + ' [' + o.miss + '|' + o.cond + ']').join(' ; '));
console.log('V8 OK'); process.exit(0);
