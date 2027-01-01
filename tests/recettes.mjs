// Contrôle de toutes les recettes : données complètes, nutrition plausible, sécurité. node tests/recettes.mjs [-v]
import fs from 'fs'; import os from 'os'; import path from 'path'; import { pathToFileURL } from 'url'; import assert from 'assert';
const root = path.resolve(import.meta.dirname, '..'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lc-'));
for (const f of fs.readdirSync(root).filter(f => f.endsWith('.js'))) fs.copyFileSync(path.join(root, f), path.join(dir, f));
fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
const im = f => import(pathToFileURL(path.join(dir, f)));
const { REC, ING, UNIT, GROUPS, COND, ingName } = await im('data.js'), { F, MAC } = await im('food.js'), P = await im('portion.js'), { ART } = await im('art.js'), D = await im('dish.js');
const err = [], E = (i, m) => err.push(`${i} ${REC[i]?.n?.[1] || ''} : ${m}`);
const rows = Object.fromEntries(fs.readFileSync(path.join(import.meta.dirname, 'ciqual.txt'), 'utf8').split('\n').map(l => l.split('|')).filter(f => f.length > 8).map(f => [f[0], f]));
const val = x => x === 'traces' ? 0 : x[0] === '<' ? +x.slice(1) / 2 : +x;
for (const k in F) { const r = rows[k]; if (!r) { err.push('Ciqual absent ' + k); continue; } if (+r[1] !== F[k][0] || Math.abs(+r[2] - F[k][1]) > .1 || Math.abs(+r[3] - F[k][2]) > .1) err.push(`F.${k} ≠ Ciqual`); [4, 6, 8].forEach((c, j) => { if (!(Math.abs(val(r[c]) - MAC[k][j]) <= .06)) err.push(`MAC.${k}[${j}] ${MAC[k][j]} ≠ ${r[c]}`); }); }
const names = new Set(), rx = /[–-]/;
REC.forEach((r, i) => {
  for (const l of [0, 1]) { if (!r.n[l] || names.has(l + r.n[l])) E(i, 'nom vide ou en double'); names.add(l + r.n[l]); }
  if (r.s.some(s => s.length !== 2 || !s[0] || !s[1])) E(i, 'étape incomplète');
  if (!ART[r.a]) E(i, 'art ' + r.a);
  for (const k of r.i) { if (!ING[k]) { E(i, 'ingrédient ' + k); continue; } const [, u] = r.q[k] || []; if (u === undefined) E(i, 'quantité ' + k); if (u && !['g', 'ml'].includes(u) && !UNIT[u]) E(i, 'unité ' + u); if (!GROUPS.includes(ING[k][2])) E(i, 'groupe ' + k); if (P.uncounted(i).includes(k)) { if (!COND.has(k)) E(i, 'aliment non compté qui n’est pas un condiment ' + k); continue; } const g = P.grams(k, r.q[k], r.cooked); if (!(g[1] > 0)) E(i, 'grammes ' + k); }
  if (Object.keys(r.q).join() !== r.i.join()) E(i, 'q ≠ i');
  const n = P.nut(i), calc = n.c * 4 + n.f * 9 + n.p * 4 + n.b * 2;
  if (Math.abs(calc - n.k) > n.k * .07 + 8) E(i, `énergie ${Math.round(n.k)} ≠ ${Math.round(calc)}`);
  if (n.k < 150 || n.k > 950) E(i, `kcal ${Math.round(n.k)}`);
  if (!(r.c >= .4 && r.c <= 2.8)) E(i, `prix ${r.c}`);
  const meat = r.i.some(k => ['chicken', 'mince', 'ham', 'lardons', 'sausage', 'fish', 'salmon', 'shrimp', 'tuna', 'sardine', 'mackerel'].includes(k)); if (!!r.veg === meat) E(i, 'veg');
  const en = r.s.map(s => s[0]).join(' '), fr = r.s.map(s => s[1]).join(' ');
  if (r.i.some(k => ['chicken', 'mince'].includes(k)) && !(/no pink/i.test(en) && /plus de rose/i.test(fr))) E(i, 'cuisson à cœur non dite');
  if (r.i.some(k => ['fish', 'salmon'].includes(k)) && !(/opaque/.test(en) && /opaque/.test(fr))) E(i, 'poisson');
  if (r.cooked && !/48 h/.test(en)) E(i, 'riz cuit');
  if (r.box && r.i.includes('avocado')) E(i, 'avocat en boîte');
  r.s.forEach(([a, b], j) => { const num = s => (s.match(/\d+/g) || []).join(); if (num(a.replace(/hours/, 'h')) !== num(b)) E(i, `étape ${j + 1} chiffres : ${num(a)} / ${num(b)}`); });
  try { if (!D.has(i)) E(i, 'dessin'); for (const [bg, bx] of [[true], [false], [false, '#123456']]) { const g = D.svg(i, bg, bx || null); if (/NaN|undefined|null/.test(g)) E(i, 'dessin : valeur vide'); if (g.length > 90000) E(i, 'dessin lourd ' + g.length); } } catch (e) { E(i, 'dessin : ' + e.message + ' ' + r.d); }
});
const used = new Set(REC.flatMap(r => r.i)); for (const k in ING) if (!used.has(k)) err.push('ingrédient inutilisé ' + k);
if (process.argv.includes('-v')) REC.forEach((r, i) => { const n = P.nut(i); console.log(String(i).padStart(3), r.n[1].slice(0, 40).padEnd(41), `${Math.round(n.k)} kcal P${Math.round(n.p)} G${Math.round(n.c)} L${Math.round(n.f)} F${Math.round(n.b)}  ${r.c} €  ${P.kindOf(i)}${r.box ? ' boîte' : ''}${r.ice ? ' congel' : ''}${r.land ? ' ' + r.land : ''}`); });
REC.forEach((r, i) => { for (const b of [null, '#6FB4D2']) if (/(fill|stroke)="[0-9A-F]{6}"/i.test(D.svg(i, true, b))) E(i, 'couleur sans #'); });
// Un allergène cité dans les étapes doit être annoncé (« peanut butter » et « coconut milk » ne sont pas du lait).
const WORD = { Gluten: /\b(bread|toast|tortillas?|pita|wrap|flour|couscous|bulgur|soy sauce)\b/i, Milk: /\b(cheese|cream|yogurt|chocolate|(?<!peanut )butter|(?<!coconut )milk)\b/i, Egg: /\b(eggs?|mayo\w*)\b/i, Fish: /\b(tuna|fish|anchov\w+|oyster)\b/i, Peanut: /\bpeanuts?\b/i, Nuts: /\b(nuts|walnuts?|almonds?|pesto)\b/i, Soya: /\b(soy|tofu|miso)\b/i, Sesame: /\b(sesame|tahini|houmous)\b/i, Mustard: /\bmustard\b/i, Celery: /\b(celery|stock)\b/i, Shellfish: /\bprawns?\b/i };
REC.forEach((r, i) => { const s = r.s.map(z => z[0]).join(' '), a = P.allergens(i).map(z => z[0]); for (const k in WORD) if (WORD[k].test(s) && !a.includes(k)) E(i, 'allergène non annoncé ' + k); if (P.vegan(r) && r.i.some(k => ['honey', 'choc', 'egg'].includes(k))) E(i, 'végan ?'); });
// Jury n° 7 : tout ingrédient d'une étape est listé, ou dans le placard annoncé (huile, vinaigre, sel, poivre, un peu de sucre, épices, herbes sèches, cube de bouillon), ou « si tu en as ».
const HAS = {   // mots anglais, mots français, ingrédients qui conviennent
  lemon: [/\blemon/i, /citron/i], mustard: [/mustard/i, /moutarde/i], soy: [/soy sauce/i, /sauce soja/i], garlic: [/garlic/i, /\bail\b/i], honey: [/\bhoney/i, /\bmiel/i], powder: [/baking powder/i, /levure/i],
  yogurt: [/yogurt/i, /yaourt/i], cheese: [/cheese|feta/i, /fromage|feta|chèvre/i, ['cheese', 'feta', 'goat', 'mozza']], bread: [/\bbread|toast(?!ed| the| this)/i, /\bpain\b/i, ['bread', 'pita']], carrot: [/carrot/i, /carotte/i], cucumber: [/cucumber/i, /concombre/i], salad: [/\bsalad\b/i, /\bsalade\b/i],
  nuts: [/\bnuts?\b/i, /\bnoix\b/i], choc: [/chocolate/i, /chocolat/i], milk: [/(?<!coconut )\bmilk/i, /\blait\b(?! de coco)/i], coco: [/coconut/i, /\bcoco\b/i], peas: [/(?<!chick)\bpeas/i, /petits pois/i], ham: [/\bham\b/i, /jambon/i], butter: [/(?<!peanut )butter\b/i, /\bbeurre\b(?! de cac)/i], peanut: [/peanut butter/i, /beurre de cac/i], flour: [/\bflour/i, /farine/i],
  onion: [/onion/i, /oignon/i], mayo: [/mayo/i, /mayo/i], jam: [/\bjam\b/i, /confiture/i], herb: [/parsley|\bmint\b|\bbasil|coriander/i, /persil|\bmenthe|basilic|coriandre/i], rice: [/\brice\b(?! noodles)/i, /\briz\b/i, ['rice', 'ricenood']], potato: [/potato/i, /pomme de terre|patate/i, ['potato', 'sweetpot']], wrap: [/\bwraps?\b|tortilla/i, /galettes?\b/i, ['tortilla', 'chickpeas', 'beans', 'mince', 'cabbage']],
  spinach: [/spinach/i, /épinard/i], fruit: [/\bfruit/i, /\bfruit/i], egg: [/\beggs?\b/i, /(?<!b)œuf/i], hot: [/chilli sauce/i, /sauce piquante/i], vanilla: [/vanilla|blossom/i, /vanille|oranger/i], tomato: [/tomato/i, /tomate/i, ['tomato', 'ftomato']], cream: [/\bcream\b/i, /\bcrème\b/i], olive: [/olive/i, /olive/i], raisin: [/raisin/i, /raisin/i], banana: [/banana/i, /banane/i], apple: [/apple/i, /\bpommes?\b(?! de terre)/i], pepper: [/\bpeppers?\b(?= in|, 6|, tom| 5|s,)/i, /poivron/i], broccoli: [/broccoli/i, /brocoli/i], houmous: [/hummus/i, /houmous/i], sugar: [/\d ?g sugar/i, /\d ?g de sucre/i] };
const MAYBE = [/if you (have|like|can)|with what you have|\(or /i, /si tu (en as|peux|l’aimes)|ce que tu as|\(ou /i], OR = [/lemon or vinegar/gi, /citron ou (de )?vinaigre/gi];
REC.forEach((r, i) => [0, 1].forEach(l => {
  r.s.forEach((s, j) => s[l].split(/(?<=[.!?…]) /).forEach(p => { if (MAYBE[l].test(p)) return; const z = p.replace(OR[l], ''); for (const k in HAS) if (HAS[k][l].test(z) && !(HAS[k][2] || [k]).some(q => r.i.includes(q))) { if (k === 'mustard' && r.i.includes('mackerel')) continue; E(i, `étape ${j + 1} (${l ? 'fr' : 'en'}) : ${k} ni listé ni facultatif`); } }));
  for (const k of ['lemon', 'mustard', 'soy', 'garlic', 'honey', 'yogurt', 'carrot', 'onion', 'tomato', 'cheese', 'olive', 'nuts', 'coco', 'peas', 'spinach', 'banana', 'broccoli']) if (HAS[k][l].test(r.n[l]) && !(HAS[k][2] || [k]).some(q => r.i.includes(q))) E(i, 'dans le titre, pas dans la liste : ' + k);
}));
if (!REC[155].i.includes('lemon') || !REC[149].i.includes('soy') || !['lemon', 'mustard'].every(k => REC[60].i.includes(k)) || !REC[19].i.includes('banana')) err.push('n° 155, 149, 60 ou 19 : ingrédient du titre');
// Jury n° 9 : ce qui cuit seul part avant (« Passe tout de suite à la suite »), et les étapes suivies dans l'ordre tiennent dans le temps annoncé, à 2 min près. Pâtes 10 min, riz 12 min.
const GO = /Go straight to the next step/, WAIT = /time on the pack|for its own time/;
export const clock = r => { let t = 0, bg = 0; r.s.forEach(([a, b]) => { if (GO.test(a) !== /Passe tout de suite à la suite/.test(b)) t = NaN; if (/^Meanwhile/.test(a)) t = NaN; const s = a.split(/(?<=[.!?]) /).filter(p => !/for the last|of rest|if not|if needed|the fridge/i.test(p)).join(' ').replace(/for the last \d+ min/g, ''); let v = [...s.matchAll(/(\d+)(?:–\d+)? min/g)].reduce((x, m) => x + +m[1], 0); if (/each side/.test(s)) v *= 2; if (WAIT.test(s) || /Put 100 g pasta|Start the rice/.test(s)) v = Math.max(v, /rice(?! noodles)/i.test(s) ? 12 : 10); if (/Soak the/.test(s) && !/\d min/.test(s)) v = 4; if (GO.test(a)) bg = Math.max(bg, t + v); else t += v; }); return Math.max(t, bg); };
REC.forEach((r, i) => { const c = clock(r); if (!(c <= r.m + 2)) E(i, `les étapes prennent ${c} min, ${r.m} annoncées`); });
if (process.argv.includes('-t')) REC.forEach((r, i) => { const c = clock(r); if (r.m - c > 9) console.log(i, r.n[1], r.m, c); });
// Jury 2, n° 2 : une attente au frigo est dite sur la carte (« rest »), avant de commencer. N° 6 : pas d'espace après l'apostrophe.
REC.forEach((r, i) => { const s = r.s.map(z => z[0]).join(' '), w = /(\d+) min\w* in the fridge/.exec(s), night = /fridge overnight/i.test(s); if (!!(w || night) !== !!r.rest || (w && !r.rest?.[0].startsWith(w[1])) || (night && !/night/.test(r.rest?.[0]))) E(i, 'attente au frigo non dite'); });
REC.forEach((r, i) => { if (/’ \p{L}/u.test([r.n[1], ...r.s.map(z => z[1])].join(' '))) E(i, 'espace après l’apostrophe'); });
// Jury n° 17 : la liste se lit seule.
if (/rassis|stale/i.test(ING.bread.join())) err.push('« Pain rassis » dans les courses');
REC.forEach((r, i) => { const red = /red lentils/.test(r.s.map(s => s[0]).join(' ')) && r.i.includes('lentils') && r.q.lentils[1] === 'g'; if (red && !/corail/.test(ingName('lentils', 'g')[1])) E(i, 'corail'); });
// Jury n° 19 : « Rien » : griller n'est jamais obligatoire.
REC.forEach((r, i) => { if (!r.k) r.s.forEach(s => s[1].split(/(?<=[.!?]) /).forEach(p => { if (/grille|poêle|micro-ondes|bouill|chauff|tiède/i.test(p) && !MAYBE[1].test(p)) E(i, 'sans matériel, mais : ' + p); })); });
console.log(`${REC.length} recettes, ${Object.keys(F).length} aliments. ${err.length ? err.length + ' erreur(s)\n' + err.join('\n') : 'Tout est bon.'}`); process.exitCode = err.length ? 1 : 0;
