// The LastCrumb – the week in boxes: which dish, for which meal, in the fridge or in the freezer. Pure functions, testable with Node.
// The rule comes first: starch 48 hours, other cooked dishes 3 days (Santé.fr, ANSES); past that, only a frozen box is accepted.
import { REC, COND } from './data.js';
import { nut, parts, kindOf, vegan, pork, holdsAny } from './portion.js';
import { count } from './nutri.js';

export const DAYS = { starch: 2, left: 3 };
// A meal is a half-day: day × 2 for lunch, day × 2 + 1 for dinner. Day 0 is the evening you cook. Strictly less than the limit:
// a dish with rice cooked on Sunday afternoon is not for Tuesday evening.
export const inFridge = (kind, cooked, slot) => slot - cooked < 2 * DAYS[kind];
// Each session: [the slot when you cook, the meals of each dish].
const PLANS = {
  no5: [[1, [1, 4], [2, 6]], [7, [8, 10]]],
  no10: [[1, [1, 4], [2, 5], [3, 6]], [7, [7, 9, 10], [8, 11]]],
  fz5: [[1, [1, 6], [2, 8], [4, 10]]],
  fz10: [[1, [1, 5, 8], [2, 6, 9], [3, 7, 10], [4, 11]]],
  // Without a hob nearly every box is a salad made from opened cans: 48 hours, so three short sessions.
  mi5: [[1, [2, 4]], [5, [6, 8]], [9, [10]]],
  mi10: [[1, [1, 3], [2, 4]], [5, [5, 7], [6, 8]], [9, [9, 11], [10]]],
};
// `fz`: true with a freezer, false without, 'mi' for three sessions.
export const layout = (n, fz) => PLANS[(fz === 'mi' ? 'mi' : fz ? 'fz' : 'no') + n];
export const place = (i, cooked, slot, fz) => slot === cooked ? 'now' : inFridge(kindOf(i), cooked, slot) ? 'fridge' : fz && fz !== 'mi' && REC[i].ice ? 'freezer' : null;
const fits = (i, cooked, slots, fz) => slots.every(s => place(i, cooked, s, fz));
export const candidates = (cooked, slots, fz, f = {}) => REC.map((_, i) => i).filter(i => { const r = REC[i]; return r.box && !r.cooked && r.k <= (f.k ?? 2) && (!f.veg || r.veg) && (!f.vegan || vegan(r)) && (!f.pork || !pork(r)) && !holdsAny(i, f.no).length && fits(i, cooked, slots, fz); });

const LEAD = ['chicken', 'mince', 'sausage', 'lardons', 'ham', 'fish', 'tuna', 'sardine', 'mackerel', 'tofu', 'egg', 'lentils', 'chickpeas', 'beans', 'wbeans'];
const lead = i => REC[i].i.find(k => LEAD.includes(k)) || REC[i].i[0];
const memo = {};
const plants = i => memo[i] ??= count(parts(i).map(([f, g]) => [f, g])).fv;
const GOAL = {
  even: i => { const n = nut(i); return Math.min(n.b, 12) / 5 + Math.min(n.p, 30) / 12 + Math.min(plants(i), 250) / 110 - Math.abs(n.k - 520) / 260; },
  cheap: i => (1.6 - REC[i].c) * 5 + nut(i).p / 30,
  prot: i => nut(i).p / 5,
};
// opt: { n: 5|10, fz, goal, f: filters, off: Set of ingredients out of season, ban: a dish to avoid }. Returns the list of dishes, one per line of the layout, or null.
export function choose(opt, rnd = Math.random, keep = []) {
  const lines = layout(opt.n, opt.fz).flatMap(([cooked, ...d]) => d.map(slots => ({ cooked, slots }))), out = lines.map((_, j) => keep[j] ?? null);
  // The most demanding lines choose first.
  const order = lines.map((l, j) => ({ j, c: candidates(l.cooked, l.slots, opt.fz, opt.f) })).sort((a, b) => a.c.length - b.c.length);
  for (const { j, c } of order) {
    if (out[j] !== null) continue;
    const got = out.filter(v => v !== null), have = {}; got.forEach(i => REC[i].i.forEach(k => { have[k] = (have[k] || 0) + (REC[i].q[k][1] === 'can' ? REC[i].q[k][0] : 0); }));
    const best = c.filter(i => !got.includes(i) && i !== opt.ban).map(i => {
      const r = REC[i]; let v = GOAL[opt.goal || 'even'](i) + rnd() * 3.2 - r.i.filter(k => opt.off?.has(k)).length * 2.5;
      for (const k of r.i) if (k in have && !COND.has(k)) v += have[k] % 1 && r.q[k][0] % 1 ? 1.2 : .5;
      got.forEach(g => { if (lead(g) === lead(i)) v -= 4; if (REC[g].a === r.a) v -= 1.4; if (pork(REC[g]) && pork(r)) v -= 6; });
      return [v, i];
    }).sort((a, b) => b[0] - a[0])[0];
    if (!best) return null;
    out[j] = best[1];
  }
  return out;
}
// The same thing, unfolded: sessions with their dishes and boxes, and every meal in order.
export function unfold(list, n, fz) {
  let j = 0; const meals = [];
  const sessions = layout(n, fz).map(([cooked, ...d]) => ({ cooked, day: cooked >> 1, dishes: d.map(slots => { const i = list[j], line = j++, boxes = slots.map(slot => ({ i, line, slot, day: slot >> 1, eve: slot & 1, cooked, where: place(i, cooked, slot, fz) })); meals.push(...boxes); return { i, line, slots, boxes }; }) }));
  meals.sort((a, b) => a.slot - b.slot);
  return { sessions, meals };
}
// Longest first, on one hob: while it simmers, the next one is prepared. Our estimate of the time: every dish, minus a quarter for what overlaps; a microwave does one portion at a time.
export const minutes = s => Math.round(s.dishes.reduce((t, d) => t + REC[d.i].m * (REC[d.i].k === 1 ? d.slots.length : 1) + 4, 0) * (s.dishes.length > 1 ? .75 : 1) / 5) * 5;
