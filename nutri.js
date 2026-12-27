// The LastCrumb – weekly balance. Pure functions: no page, no storage, testable with Node.
import { F, DAIRY, UP } from './food.js';

export const SIZE = { s: 0.7, n: 1, l: 1.4 };
export const SLOTS = ['b', 'l', 'd', 's'];
export const GLASS = 200;   // ml, our estimate: the official page gives no volume

// ---------- local dates (setDate, so clock changes are safe) ----------
export const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
export const monday = s => addDays(s, -((parse(s).getDay() + 6) % 7));
export const weekOf = s => { const m = monday(s); return Array.from({ length: 7 }, (_, i) => addDays(m, i)); };
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);

// ---------- one dish ----------
const ZERO = () => ({ kcal: 0, prot: 0, fv: 0, s: 0, w: 0, l: 0, m: 0, c: 0, a: 0, i: 0, o: 0, e: 0, t: 0, dy: 0, n: 0, j: 0 });
const add = (a, b, k = 1) => { for (const x in a) a[x] += b[x] * k; return a; };
export function count(parts, extra) {
  const r = ZERO();
  for (const [f, g] of parts) {
    const [, kcal, prot, grp] = F[f];
    r.kcal += kcal * g / 100; r.prot += prot * g / 100;
    if (grp === 'v' || grp === 'f') r.fv += g;
    else if (grp === 'd') r.dy += g / DAIRY[f];
    else if (grp in r) r[grp] += g;
  }
  for (const k in extra) r[k === 'v' ? 'fv' : k === 'd' ? 'dy' : k] += extra[k];
  return r;
}
export const isVeg = dish => { const r = count(dish.p, dish.g); return !(r.m || r.c || r.a || r.i || r.o || dish.p.some(([f]) => f === 'shrimp')); };
// Four sectors of the drawn plate, in grams: plants, starch, protein, dairy.
export const plate = r => [r.fv, r.s + r.w, r.l + r.m + r.c + r.a + r.i + r.o + r.e + r.t + r.n, r.dy * 60];

// ---------- days and week ----------
// log: { 'YYYY-MM-DD': { b: [{ d: dishId, q: 's'|'n'|'l' }], l, d, s, ok: 1 when everything is logged } }
export const meals = day => SLOTS.flatMap(s => (day?.[s] || []).map(m => ({ ...m, slot: s })));
export const daySum = (day, dishes) => meals(day).reduce((t, m) => dishes[m.d] ? add(t, count(dishes[m.d].p, dishes[m.d].g), SIZE[m.q] || 1) : t, ZERO());

// ---------- energy and protein from the profile ----------
export const PAL = { l: [1.4, 1.69], m: [1.7, 1.99], h: [2, 2.4] };   // FAO/WHO/UNU 2004, table 5.3
export function needs(me) {
  if (!me || !me.age) return { why: 'none' };
  if (me.age < 18) return { why: 'minor' };
  if (me.age > 59) return { why: 'senior' };
  if (!me.kg || !me.cm || !me.act) return { why: 'none' };
  const base = 10 * me.kg + 6.25 * me.cm - 5 * me.age;                 // Mifflin-St Jeor 1990
  const f = base - 161, m = base + 5, [p0, p1] = PAL[me.act];
  const lo = (me.sex === 'm' ? m : f) * p0, hi = (me.sex === 'f' ? f : m) * p1;
  return { lo: Math.round(lo / 50) * 50, hi: Math.round(hi / 50) * 50, prot: Math.round(0.83 * me.kg), low: me.kg / (me.cm / 100) ** 2 < 18.5 };
}

// ---------- weekly benchmarks ----------
// st: ok reached · low missing · over above the limit · wait not enough data yet
export function week(log, dishes, me, days, today) {
  const sums = days.map(k => daySum(log[k], dishes));
  const full = days.filter((k, i) => log[k]?.ok && sums[i].kcal > 0);
  const fullSum = days.reduce((t, k, i) => full.includes(k) ? add(t, sums[i]) : t, ZERO());
  const all = sums.reduce((t, s) => add(t, s), ZERO());
  const n = full.length, avg = k => n ? fullSum[k] / n : 0;
  const over = days[6] < today || n === 7;                              // the week is finished
  const logged = days.filter(k => meals(log[k]).length).length;
  const known = over && logged >= 5;                                    // enough days to judge the week
  let legs = 0, fish = 0, oily = 0;
  days.forEach(k => meals(log[k]).forEach(m => {
    const x = dishes[m.d]; if (!x) return;
    const r = count(x.p, x.g), q = SIZE[m.q] || 1;
    if (r.l * q >= 60) legs++;
    if (r.o * q >= 50) { fish++; oily++; } else if (r.i * q >= 50) fish++;
  }));
  const daily = (id, v, target, src) => ({ id, v, target, per: 'day', st: !n ? 'wait' : v >= target * 0.95 ? 'ok' : 'low', src });
  const weekly = (id, v, target, src) => ({ id, v, target, per: 'week', st: v >= target ? 'ok' : known ? 'low' : 'wait', src });
  const limit = (id, v, target, src, per = 'week') => ({ id, v, target, per, max: 1, st: v > target ? 'over' : (per === 'day' ? n : known) ? 'ok' : 'wait', src });
  const marks = [
    daily('fv', avg('fv') / 80, 5, 'mbfv'),
    weekly('leg', legs, 2, 'mbleg'),
    daily('whole', n ? days.filter((k, i) => full.includes(k) && sums[i].w >= 25).length / n : 0, 1, 'mbwhole'),
    ...(me?.veg ? [] : [{ ...weekly('fish', fish, 2, 'mbfish'), oily }]),
    daily('dairy', avg('dy'), 2, 'mbdairy'),
    daily('nuts', avg('n') / 30, 1, 'mbnuts'),
    ...(me?.veg ? [] : [limit('meat', all.m, 500, 'mbmeat'), limit('charc', all.c, 150, 'mbcharc')]),
    limit('drink', avg('j') / GLASS, 1, 'mbdrink', 'day'),
  ];
  const need = needs(me);
  const energy = need.why ? null : { v: avg('kcal'), ...need, st: !n ? 'wait' : avg('kcal') < need.lo ? 'low' : avg('kcal') <= need.hi ? (need.low ? 'care' : 'ok') : 'above' };
  const prot = need.why ? null : { v: avg('prot'), target: need.prot, st: !n ? 'wait' : avg('prot') >= need.prot ? (need.low ? 'care' : 'ok') : 'low' };
  return { marks: need.why === 'minor' ? [] : marks, energy, prot, why: need.why, full: n, logged, sums, all, over };
}

// ---------- ideas ----------
const has = (id, dish, h) => h.includes(id) || dish.p.some(([f]) => h.includes(f));
// Never advise what the dish already has in another form: tuna is fish, hummus is pulses, a tomato sauce is tomatoes.
const FORM = { fish: 'io', leg: 'l', nuts: 'n', whole: 'w' }, same = f => f.replace(/^(ctomato|tomato)$/, 'tomato').replace(/^c(chick|beans|lentils)$/, '$1').replace(/^(redlentil|lentils)$/, 'lentils').replace(/^(veg|peas|carrot|greenb)$/, 'veg').replace(/^(mozza|goat|feta|camembert|raclette)$/, 'cheese').replace(/^(fyogurt|fromblanc)$/, 'yogurt').replace(/^(apple|banana|orange|compote)$/, 'fruit').replace(/^(pbutter|nuts)$/, 'nuts');
export const already = (g, up, dish) => dish.p.some(([f]) => FORM[g]?.includes(F[f][3]) || g !== 'energy' && up.add.some(([a]) => same(a) === same(f)));
export function ideas(log, dishes, me, days, w) {
  const freq = {};
  days.forEach(k => meals(log[k]).forEach(m => { if (dishes[m.d]) freq[m.d] = (freq[m.d] || 0) + 1; }));
  const eaten = Object.keys(freq).sort((a, b) => freq[b] - freq[a]);
  const gaps = [];
  if (w.energy?.st === 'low') gaps.push('energy');
  if (w.prot?.st === 'low') gaps.push('prot');
  // Biggest shortfall first; limits only once exceeded; weekly minimums also while the week is running.
  w.marks.map(m => ({ id: m.id, gap: m.st === 'over' ? 1 : m.max || m.st === 'ok' || (m.st === 'wait' && m.per === 'day') ? 0 : 1 - m.v / m.target }))
    .filter(x => x.gap > 0).sort((a, b) => b.gap - a.gap).forEach(x => gaps.push(x.id));
  if (w.why === 'minor' || !gaps.length && w.full === 0) gaps.push(...['fv', 'leg', 'whole'].filter(g => !gaps.includes(g)));
  const out = [], used = new Set();
  for (const g of gaps) {
    if (out.length === 3) break;
    let hit = null;
    for (const fresh of [true, false]) {
      for (const id of eaten) {
        if (hit || fresh && used.has(id)) continue;
        if (dishes[id].c === 'mo' && id !== 'eggs' && /^(leg|fish)$/.test(g)) continue;   // no beans on jam toast
        const up = UP[g].find(x => has(id, dishes[id], x.h) && !(me?.veg && x.meat) && !already(g, x, dishes[id]));
        if (up) hit = { gap: g, id, up, gain: count(up.add) };
      }
      if (hit) break;
    }
    if (hit) { used.add(hit.id); out.push(hit); }
  }
  return { list: out, repeat: eaten.filter(id => freq[id] >= 3 && !/^(fruit|banana|yogurt|nuts|coffee|greens)$/.test(id)).map(id => ({ id, n: freq[id] })), eaten };
}
// A recipe sharing a main food with a dish, to vary a repeated meal.
export function similar(dish, recipes) {
  const main = dish.p.map(([f]) => f).filter(f => 'swlmcaioet'.includes(F[f][3]));
  const l = recipes.map((r, i) => i).filter(i => !recipes[i].sweet && recipes[i].p.some(([f]) => main.includes(f)));
  return l.length ? l[(dish.n[0].length * 5 + Math.floor(Date.now() / 6048e5)) % l.length] : -1;   // another one each week
}
