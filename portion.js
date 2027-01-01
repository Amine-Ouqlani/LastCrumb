// The LastCrumb – what one portion of a recipe contains: grams, energy, protein, carbohydrates, fat, fibre, allergens, days it keeps.
// Pure functions. Values per 100 g: ANSES, Ciqual 2025 (food.js). Weights of a piece, a can or a spoon, and the change in weight when
// food cooks, are OUR estimates: dry food is turned into cooked grams with the ratio of the two Ciqual energy values.
import { REC } from './data.js';
import { F, MAC } from './food.js';

// ingredient: [food, grams per unit]. A number applies to g and ml; an object lists other units ('' = one piece).
const GR = {
  egg: ['egg', { '': 55 }], rice: ['rice', 2.26], pasta: ['pasta', 2.18], potato: ['potato', { '': 170 }], bread: ['bread', { slice: 35 }], oats: ['oats', 1], couscous: ['semolina', 2.13], bulgur: ['bulgur', 2.65], polenta: ['polenta', 4.6],
  noodles: ['noodles', { pack: 235 }], ricenood: ['ricenood', 4.2], gnocchi: ['gnocchi', 1], tortilla: ['wrapb', { '': 65 }], pita: ['pita', { '': 80 }], flour: ['flour', 1], sweetpot: ['sweetpot', { '': 220 }],
  lentils: ['redlentil', 2.67, 'clentils', { can: 265 }], chickpeas: ['cchick', { can: 260 }], beans: ['cbeans', { can: 250 }], wbeans: ['wbeans', { can: 250 }], houmous: ['houmous', 1], tofu: ['tofu', 1], peanut: ['pbutter', { spoon: 20 }],
  tuna: ['tuna', { can: 140 }], sardine: ['sardine', { can: 95 }], mackerel: ['mackerel', { can: 120 }], fish: ['whitefish', .75], salmon: ['salmon', .97], shrimp: ['shrimp', 1],
  ham: ['ham', { slice: 40 }], chicken: ['chicken', .78], mince: ['mince', .9], lardons: ['lardons', .97], sausage: ['sausage', { '': 35 }],
  tomato: ['ctomato', { can: 400 }], ftomato: ['tomato', { '': 120 }], onion: ['onion', { '': 100 }], garlic: ['garlic', { clove: 5 }], carrot: ['carrot', { '': 100 }], courgette: ['courgette', { '': 200 }], spinach: ['spinach', { portion: 50 }], leek: ['leek', { '': 150 }], cabbage: ['cabbage', .95],
  mushroom: ['mushroom', .75], pepper: ['pepper', { '': 150 }], aubergine: ['aubergine', { '': 220 }], cucumber: ['cucumber', { '': 300 }], salad: ['salad', 1], broccoli: ['broccoli', 1], cauli: ['cauli', .95], greenb: ['greenb', 1], peas: ['peas', 1], corn: ['corn', { can: 285 }], mixveg: ['veg', 1], pumpkin: ['pumpkin', .95], beet: ['beet', 1], avocado: ['avocado', { '': 140 }],
  fruit: ['fruit', { '': 120 }], apple: ['apple', { '': 150 }], banana: ['banana', { '': 120 }], raisin: ['raisin', 1],
  cheese: ['cheese', 1], milk: ['milk', 1], yogurt: ['yogurt', { spoon: 25 }], cream: ['cream', 1], feta: ['feta', 1], mozza: ['mozza', { '': 125 }], goat: ['goat', 1], butter: ['butter', 1],
  coco: ['coco', 1], pesto: ['pesto', { spoon: 20 }], olive: ['olive', 1], nuts: ['nuts', 1], honey: ['honey', { spoon: 15 }], sugar: ['sugar', 1], choc: ['dchoc', 1], cocoa: ['cocoa', 1],
};
// [food, cooked or ready-to-eat grams]
export function grams(k, [n, u], cooked) {
  const [f, a, f2, b] = GR[k];
  if (k === 'rice' && cooked) return [f, n];
  if (b && b[u]) return [f2, n * b[u]];
  const w = typeof a === 'number' ? (u === 'g' || u === 'ml' ? a : NaN) : a[u];
  return [f, n * w];
}
export const foodOf = k => GR[k][0];
// Oil of the first 37 recipes, in grams for one (10 when nothing is written here). The new ones carry their own amount.
const OIL = { 7: 5, 9: 0, 10: 0, 13: 0, 14: 0, 17: 0, 18: 0, 19: 5, 21: 0, 23: 0, 24: 0, 25: 0, 26: 0, 30: 0, 36: 0 };
export const oilOf = i => REC[i].o ?? OIL[i] ?? 10;
// Not in the Ciqual values we copied (lemon, mustard, soy sauce, baking powder): listed, but not counted. The page says so.
export const uncounted = i => REC[i].i.filter(k => !GR[k]);
// One portion of recipe i: a list of [food, grams, ingredient].
export const parts = i => { const r = REC[i], l = r.i.filter(k => GR[k]).map(k => [...grams(k, r.q[k], r.cooked), k]), o = oilOf(i); return o ? [...l, ['oil', o, 'oil']] : l; };
const ZERO = () => ({ g: 0, k: 0, p: 0, c: 0, f: 0, b: 0 });
// g grams, k kcal, p protein, c carbohydrates, f fat, b fibre
export const macro = list => list.reduce((t, [f, g]) => { const a = F[f], m = MAC[f], z = g / 100; t.g += g; t.k += a[1] * z; t.p += a[2] * z; t.c += m[0] * z; t.f += m[1] * z; t.b += m[2] * z; return t; }, ZERO());
const memo = {};
export const nut = i => memo[i] ||= macro(parts(i));
// Share of the energy: carbohydrates 4 kcal/g, fat 9, protein 4, fibre 2 (regulation (EU) 1169/2011, annex XIV).
export const shares = m => { const e = [m.c * 4, m.f * 9, m.p * 4, m.b * 2], s = e.reduce((a, b) => a + b, 0) || 1; return e.map(v => 100 * v / s); };

// ---------- how long it keeps ----------
const STARCH = ['rice', 'pasta', 'couscous', 'noodles', 'bulgur', 'polenta', 'ricenood', 'gnocchi'];
// A salad made from opened cans, nothing cooked: 48 hours too, like the opened can itself. The strictest rule wins.
const CANNED = r => !r.k && r.i.some(k => r.q[k]?.[1] === 'can');
export const kindOf = i => { const r = REC[i]; return CANNED(r) || r.wet || r.sweet || ['soup', 'mash'].includes(r.a) || r.i.some(k => STARCH.includes(k)) ? 'starch' : 'left'; };

// ---------- who can eat it ----------
const ALG = {
  gluten: [['Gluten', 'Gluten'], ['pasta', 'bread', 'couscous', 'bulgur', 'noodles', 'tortilla', 'pita', 'flour', 'gnocchi', 'oats', 'sausage', 'soy', 'powder'], /stock|½ sachet|soy sauce|baking powder|\b(bread|toast|tortillas?|pita|wrap|flour|breadcrumbs)\b/i], milk: [['Milk', 'Lait'], ['cheese', 'milk', 'yogurt', 'cream', 'feta', 'mozza', 'goat', 'butter', 'pesto', 'choc', 'sausage', 'ham', 'gnocchi'], /\b(yogurt|cheese|chocolate|cream)\b/i], egg: [['Egg', 'Œuf'], ['egg', 'gnocchi'], /\bmayo/i],
  fish: [['Fish', 'Poisson'], ['tuna', 'sardine', 'mackerel', 'fish', 'salmon']], shrimp: [['Shellfish', 'Crustacés'], ['shrimp']], peanut: [['Peanut', 'Arachide'], ['peanut']], nuts: [['Nuts', 'Fruits à coque'], ['nuts', 'pesto'], /\bnuts\b/i],
  soy: [['Soya', 'Soja'], ['tofu', 'noodles', 'choc', 'sausage', 'soy'], /soy sauce|chocolate/i], sesame: [['Sesame', 'Sésame'], ['houmous']], mustard: [['Mustard', 'Moutarde'], ['mackerel', 'sausage', 'mustard'], /mustard|mayo|curry|colombo/i], celery: [['Celery', 'Céleri'], ['sausage'], /stock|½ sachet/i],
  sulph: [['Sulphites', 'Sulfites'], ['shrimp', 'raisin', 'mustard'], /mustard/i],
};
// Read on real labels (Open Food Facts, 100 stock cubes sold in France, 1 January 2027): besides celery and gluten, some brands contain or may contain these.
const CUBE = ['milk', 'egg', 'soy', 'mustard'], cube = r => r.s.some(z => /stock|½ sachet/i.test(z[0]));
export const ALGS = Object.fromEntries(Object.entries(ALG).map(([k, a]) => [k, a[0]]));
const keysOf = i => { const r = REC[i], s = r.s.map(z => z[0]).join(' '); return Object.keys(ALG).filter(k => { const [, l, rx] = ALG[k]; return r.i.some(z => l.includes(z)) || rx?.test(s); }); };
export const allergens = i => keysOf(i).map(k => ALG[k][0]);
// What the stock cube alone may add, depending on the brand.
export const cubes = i => cube(REC[i]) ? CUBE.filter(k => !keysOf(i).includes(k)).map(k => ALG[k][0]) : [];
// « I avoid… »: the allergens of that list this recipe has, or may have. In doubt it counts as having them. Never the same thing as « safe ».
export const holdsAny = (i, no) => no?.length ? [...keysOf(i), ...(cube(REC[i]) ? CUBE : [])].filter((k, j, l) => no.includes(k) && l.indexOf(k) === j) : [];
export const foodHas = (k, no) => !!no?.some(a => ALG[a]?.[1].includes(k));
export const MEAT = new Set(['tuna', 'sardine', 'mackerel', 'fish', 'salmon', 'shrimp', 'ham', 'lardons', 'sausage', 'chicken', 'mince']);
const ANIMAL = new Set(['egg', 'cheese', 'milk', 'yogurt', 'cream', 'feta', 'mozza', 'goat', 'butter', 'pesto', 'honey', 'choc', 'tuna', 'sardine', 'mackerel', 'fish', 'salmon', 'shrimp', 'ham', 'lardons', 'sausage', 'chicken', 'mince']);
export const vegan = r => !r.i.some(k => ANIMAL.has(k));
export const pork = r => r.i.some(k => ['ham', 'lardons', 'sausage'].includes(k));
