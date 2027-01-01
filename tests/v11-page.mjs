// Les pages de la version 11, cliquées dans un vrai navigateur. node tests/v11-page.mjs [nom…] ; LC_SHOT=dossier/ pour garder des images
import assert from 'assert'; import { browser, page, B, wait } from './lib.mjs';
const p = await browser(), only = process.argv.slice(2), SHOT = process.env.LC_SHOT; let ko = 0; setTimeout(() => { console.log('LONG'); process.exit(1); }, (75e3)*(process.env.CI?4:1));
const D = k => { const x = new Date(); x.setDate(x.getDate() + k); return x.toLocaleDateString('sv'); };
async function run(name, seed, fn, o = {}) {
  if (only.length && !only.includes(name)) return;
  const g = await page(p, { w: 375, h: 760, seed: { lang: 'fr', ...seed }, url: B, ...o }), js = g.js;
  const h = { g, js, get: k => js(`return JSON.parse(localStorage.getItem('lc.${k}'))`), go: async r => { await js(`document.querySelector('dialog')?.close();location.hash='#/${r}'`); await wait(500); }, click: async s => { await js(`const e=document.querySelector(${JSON.stringify(s)});if(!e)throw new Error('absent '+${JSON.stringify(s)});e.click()`); await wait(300); },
    type: async (s, v) => { await js(`const e=document.querySelector(${JSON.stringify(s)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))`); await wait(150); }, text: s => js(`return (document.querySelector(${JSON.stringify(s)})?.innerText||'').replace(/\\s+/g,' ')`), n: s => js(`return document.querySelectorAll(${JSON.stringify(s)}).length`), shot: n => SHOT ? g.shot(SHOT + n + '.jpg') : 0 };
  try { await fn(h); const e = g.errs(); assert.equal(e.length, 0, e.join().slice(0, 300)); console.log('ok ', name); } catch (e) { ko++; console.log('KO ', name, String(e.message).replace(/\s+/g, ' ').slice(0, 300)); if (SHOT) await g.shot(SHOT + 'KO-' + name + '.jpg').catch(() => {}); }
  await g.close();
}
await Promise.all([
  run('liste', { shop: [{ k: 'rice', q: [500, 'g'] }] }, async h => {
    await h.go('cook/list'); await h.type('#li', 'lai'); assert(await h.n('#lo [data-food=milk]')); assert.equal((await h.get('shop')).length, 1); await h.click('#lo [data-food=milk]'); assert((await h.get('shop')).some(z => z.k === 'milk'));
    await h.type('#li', 'Papier toilette'); await h.js(`document.querySelector('#addl').requestSubmit()`); await wait(300); assert((await h.get('shop')).some(z => z.t === 'Papier toilette')); assert.match(await h.text('#shop'), /Papier toilette/);
    await h.type('#li', '<img src=x onerror=alert(1)>'); await h.js(`document.querySelector('#addl').requestSubmit()`); await wait(300); assert.equal(await h.n('#shop img'), 0); await h.type('#li', 'riz'); await h.js(`document.querySelector('#addl').requestSubmit()`); await wait(300); assert.equal((await h.get('shop')).filter(z => z.k === 'rice').length, 1); await h.shot('liste');
    await h.js(`[...document.querySelectorAll('#shop li')].find(l=>/Papier/.test(l.innerText)).querySelector('input').click()`); await wait(300); assert((await h.get('shop')).find(z => z.t === 'Papier toilette').ok);
  }),
  run('lien', { shop: [{ k: 'rice', q: [200, 'g'] }] }, async h => {
    await h.g.go(B + '?a#/cook/list/rice.30000.g~milk~!Papier%20toilette~constructor~!%3Cb%3Ex'); assert.match(await h.text('dialog'), /4 articles/); assert.equal((await h.get('shop')).length, 1, 'rien sans accord'); assert(!/list\/rice/.test(await h.js('return location.hash'))); await h.shot('lien'); await h.click('#take'); const l = await h.get('shop'); assert.equal(l.length, 4); assert.equal(l.find(z => z.k === 'rice').q[0], 500);
  }),
  run('allergenes', { f: { no: ['milk'] } }, async h => {
    await h.go('cook'); assert.equal(await h.js(`return document.querySelector('[data-a=milk]').getAttribute('aria-pressed')`), 'true'); await h.click('[data-a=gluten]'); assert.deepEqual((await h.get('f')).no, ['milk', 'gluten']); await h.js(`document.querySelectorAll('details').forEach(d=>d.open=true)`); await h.shot('cuisiner');
    await h.go('cook/5'); assert.match(await h.text('#view'), /Contient ou peut contenir : .*gluten/); await h.js(`document.querySelectorAll('details').forEach(d=>d.open=true)`); await h.shot('recette'); assert.match(await h.text('.swap'), /Thon/i); await h.type('#rn', 'Moins de sel'); assert.equal((await h.get('notes'))[5], 'Moins de sel'); await h.click('#go'); assert.match(await h.text('.gnote'), /Moins de sel/); assert(await h.n('#gs')); await h.click('#gs'); assert.equal(await h.get('voice'), true); await h.shot('etape');
  }),
  run('budget', { ing: ['rice'], city: '31555' }, async h => {
    await h.go('cook/plan'); const n = await h.n('[data-day],.pdays li,.plan li'); await h.type('#bud', '15'); await h.js(`document.querySelector('#budf').requestSubmit()`); await wait(1800); const t = await h.text('#bill'); console.log('   ', t.slice(0, 200)); assert.match(t, /en caisse, chez/); const v = +t.match(/environ ([\d,]+)/i)[1].replace(',', '.'); assert(v > 3 && (v <= 15 || /moins cher/.test(t)), t); await h.shot('budget'); assert.equal((await h.get('plan')).b, 15);
    await h.type('#bud', ''); await h.js(`document.querySelector('#budf').requestSubmit()`); await wait(300); assert.equal(await h.n('#bill'), 0);
  }),
  run('placard', { city: '31555' }, async h => {
    await h.go('cook/cup'); await wait(900); assert.match(await h.text('#ct'), /Environ [\d,]+/); await h.shot('placard'); await h.click('.cup input'); await h.click('#cb'); const l = await h.get('shop'); assert(l.length > 12 && !l.some(z => z.k === 'pasta') && l.some(z => z.t)); await h.go('cook/list'); assert.match(await h.text('#shop'), /Huile/);
  }),
  run('panier', {}, async h => {
    await h.go('cook/parcel'); for (const k of ['pasta', 'tomato', 'tuna', 'lentils', 'rice']) await h.click(`[data-k=${k}]`); assert(await h.n('#po .recipes a')); await h.shot('panier'); await h.click('#pp'); assert((await h.get('plan')).list.length); assert((await h.get('ing')).includes('tuna')); assert(await h.n('#all,#again'));
  }),
  run('bases', {}, async h => { await h.go('cook/basics'); assert.equal(await h.n('.steps10 section'), 10); await h.shot('bases'); }),
  run('frigo', { track: [{ t: 'Riz', k: 'starch', d: D(0), n: 2, ok: 1 }], hist: [{ d: D(-1), t: 'Riz', o: 't' }, { d: D(-2), t: 'riz', o: 't' }, { d: D(-3), t: 'Chili', o: 'e' }] }, async h => {
    await h.go('fridge'); assert.match(await h.text('#mon'), /Ce que tu jettes le plus : Riz/); const b = await h.n('[data-tap]'); assert(b >= 3); await h.click('[data-tap="1"]'); const l = await h.get('track'); assert.equal(l.length, 2); assert.equal(l[1].d, D(0)); assert([2, 3].includes(l[1].n)); await h.click('#rows [data-e]'); assert.equal((await h.get('hist')).length, 4); await h.shot('frigo');
    await h.js(`document.querySelector('.toast button')?.click()`); await wait(300); assert.equal((await h.get('hist')).length, 3, 'annuler rend le bilan');
  }),
  run('prive', { me: { age: 20 }, shop: [{ k: 'rice' }], track: [{ t: 'Riz', k: 'starch', d: D(0), n: 2 }] }, async h => {
    await h.go('privacy'); assert.match(await h.text('#view'), /Ton âge/); assert.match(await h.text('#view'), /adresse IP/); await h.shot('prive'); await h.js(`window.confirm=()=>true;document.querySelector('#wipe').click()`); await wait(1200); assert.equal(await h.js(`return Object.keys(localStorage).filter(k=>k.startsWith('lc.')&&k!=='lc.lang').length`), 0);
  }),
]);
console.log(ko ? ko + ' KO' : 'Tout est bon.'); process.exit(ko ? 1 : 0);
