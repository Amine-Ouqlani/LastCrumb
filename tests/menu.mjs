// « Prévoir mes dîners » commence par ce qu'on a (E5). node menu.mjs [dossier]
import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import assert from 'node:assert/strict';
const at = pathToFileURL(resolve(process.argv[2] || '.') + '/').href, el = () => null;
Object.assign(globalThis, { localStorage: { getItem: el, setItem() {}, removeItem() {} }, document: { querySelector: el, querySelectorAll: () => [], addEventListener() {}, documentElement: {}, body: { dataset: {} } }, addEventListener() {}, matchMedia: () => ({ matches: false }), location: { hash: '' } });
const C = await import(at + 'cook.js'), { REC, COND } = await import(at + 'data.js');
const run = (own, N = 200) => { let d = 0, f = 0, ham = 0, div = 0; for (let j = 0; j < N; j++) { const l = C.build(5, { k: 2 }, Math.random, own), ok = i => REC[i].i.every(k => k in own || COND.has(k) || k === 'sugar'); d += l.filter(ok).length / N; f += ok(l[0]) / N; ham += l.slice(0, 3).some(i => REC[i].i.includes('ham')) / N; div += new Set(l.map(i => REC[i].i[0])).size / N; } return { d, f, ham, div }; };
const a = run({ egg: 99, pasta: 99, rice: 99, onion: 99 }), b = run({ ham: 2, egg: 99 }), c = run({});
console.log('œufs, pâtes, riz, oignon : dîners faisables sur 5 =', a.d.toFixed(2), '; premier faisable', a.f, '; jambon à finir dans 2 jours cuisiné à temps', b.ham, '; variété', a.div.toFixed(1), 'contre', c.div.toFixed(1));
assert(a.d >= 1.5 && a.f > .999 && b.ham > .999 && a.div >= 2); console.log('MENU OK');
