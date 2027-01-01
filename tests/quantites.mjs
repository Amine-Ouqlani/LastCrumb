// J7 : pour 4 personnes, la liste et les étapes disent la même chose, et aucune quantité écrite en lettres ne reste pour une. node quantites.mjs [dossier]
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const at = pathToFileURL(resolve(process.argv[2] || '.') + '/').href, el = () => null;
let LG = 'fr'; Object.assign(globalThis, { localStorage: { getItem: k => k === 'lc.lang' ? JSON.stringify(LG) : null, setItem() {}, removeItem() {} }, document: { querySelector: el, querySelectorAll: () => [], addEventListener() {}, documentElement: {}, body: { dataset: {} } }, addEventListener() {}, matchMedia: () => ({ matches: false }), location: { hash: '' } });
const C = await import(at + 'cook.js'), { REC } = await import(at + 'data.js'), U = await import(at + 'ui.js'); let ko = 0, n = 0;
const bad = (i, m) => { ko++; if (ko < 15) console.log('  n°', i, REC[i].n[1], '|', m); };
const IN = [/(?<!\p{L})(?<!with )(half an?|half the|an?|one) (stock cube|teaspoon|tablespoon|spoon|cup|can|egg|slice|sachet|fried egg)(?!\p{L})(?! (into each|in each))/giu, /(?<!\p{L})(une?|un demi|une demi|la moitié du|la moitié d’une?)[ -](cube|cuillère|tasse|boîte|œuf|tranche|sachet|oignon)(?!\p{L})(?! dans chaque)/giu];
for (const l of [0, 1]) { if (U.setLang) U.setLang(l ? 'fr' : 'en');
  REC.forEach((r, i) => { const one = r.s.map(s => s[l]), four = one.map(s => C.scale(s, 4)); n += one.length;
    one.forEach(s => { for (const m of s.matchAll(IN[l])) bad(i, m[0]); });
    // every cube, spoon and teaspoon with a digit is multiplied by four
    const v = z => z === '½' ? .5 : z.endsWith('½') ? +z.slice(0, -1) + .5 : +z, RX = /(½|\d+½?) (?:stock )?(cubes?|teaspoons?|cuillères?|spoons?|œufs?|eggs?|tasses?|cups?|sachets?|boîtes?|cans?)(?!\p{L})/gu;
    one.forEach((s, j) => { const a = [...s.matchAll(RX)].map(m => v(m[1])), b = [...four[j].matchAll(RX)].map(m => v(m[1])); if (a.length !== b.length || a.some((z, k) => b[k] !== z * 4)) bad(i, `${s} -> ${four[j]}`); });
    if (r.q.powder && l) { const a = C.amount(r.q.powder, 4).match(/^[\d½]+/)[0], b = four.join(' ').match(/([\d½]+) cuillères? à café de levure/)?.[1]; if (a !== b) bad(i, `levure : liste ${a}, étape ${b}`); } }); }
console.log(n, 'étapes'); if (ko) { console.log('QUANTITÉS KO', ko); process.exit(1); } console.log('QUANTITÉS OK');
