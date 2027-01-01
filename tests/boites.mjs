// Sécurité du meal prep : des milliers de semaines tirées au sort, aucune boîte mangée après sa limite. node tests/boites.mjs
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url'; import assert from 'assert';
const root = path.resolve(import.meta.dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lc-'));
for (const f of fs.readdirSync(root).filter(f => f.endsWith('.js'))) fs.copyFileSync(path.join(root, f), path.join(dir, f)); fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
const im = f => import(pathToFileURL(path.join(dir, f))), B = await im('boxes.js'), { REC } = await im('data.js'), P = await im('portion.js');
let n = 0, none = {}, used = new Set(), cost = {}; const FS = { tout: {}, vege: { veg: 1 }, vegan: { vegan: 1 }, sansporc: { pork: 1 }, micro: { k: 1 }, rien: { k: 0 }, 'vegan micro': { vegan: 1, k: 1 } };
for (const [name, f] of Object.entries(FS)) for (const m of [5, 10]) for (const fz of [0, 1]) for (const goal of ['even', 'cheap', 'prot']) for (let t = 0; t < 60; t++) {
  const l = B.choose({ n: m, fz, goal, f }); n++; const key = `${name} ${m} ${fz ? 'congélateur' : 'sans'}`; if (!l) { none[key] = (none[key] || 0) + 1; continue; }
  assert.equal(new Set(l).size, l.length); const { sessions, meals } = B.unfold(l, m, fz);
  const lunches = meals.filter(b => !b.eve && b.day > 0).map(b => b.day); assert.deepEqual(lunches, [1, 2, 3, 4, 5]);
  if (m === 10) assert.deepEqual(meals.filter(b => b.eve && b.day > 0).map(b => b.day), [1, 2, 3, 4, 5]);
  assert.equal(new Set(meals.map(b => b.slot)).size, meals.length); for (let d = 1; d < 6; d++) { const x = meals.filter(b => b.day === d); assert.equal(new Set(x.map(b => b.i)).size, x.length, 'deux fois le même plat le même jour'); }
  for (const b of meals) { const r = REC[b.i], h = (b.slot - b.cooked) * 12, starch = P.kindOf(b.i) === 'starch'; used.add(b.i); assert(r.box && !r.cooked); assert(b.where, 'boîte sans place');
    if (b.where === 'fridge') assert(h + 12 <= (starch ? 48 : 72), `${r.n[1]} ${h} h`);   // 12 h de marge : cuisiné dès midi
    if (b.where === 'freezer') assert(fz && r.ice); if (f.veg) assert(r.veg); if (f.vegan) assert(P.vegan(r)); if (f.pork) assert(!P.pork(r)); assert(r.k <= (f.k ?? 2)); }
  assert(l.filter(i => P.pork(REC[i])).length < 3); (cost[goal] ||= []).push(meals.reduce((a, b) => a + REC[b.i].c, 0) / meals.length);
}
// Aucune étiquette « féculent » oubliée.
REC.forEach((r, i) => { if (r.i.some(k => ['rice', 'pasta', 'couscous', 'noodles', 'bulgur', 'polenta', 'ricenood', 'gnocchi'].includes(k)) || /soup|broth|\bmash\b/i.test(r.n[0]) && r.a !== 'salad' && r.k !== 0) assert.equal(P.kindOf(i), 'starch', r.n[1]); });
console.log(n, 'semaines,', used.size, 'plats différents utilisés. Sans solution :', none); for (const g in cost) console.log(g, (cost[g].reduce((a, b) => a + b) / cost[g].length).toFixed(2), '€ le repas');
