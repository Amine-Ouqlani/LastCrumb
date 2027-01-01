// Clicked journeys, one per problem of the jury (rounds 1 and 2). Real Edge, real keys. It serves the site itself (port 8798), browser on 8885.
// node tests/parcours.mjs [number…]     pictures go to the temporary folder, or where LC_SHOT says
import assert from 'assert';
import { browser, page, seed, B, wait } from './lib.mjs'; import os from 'os'; import path from 'path';
const SHOT = process.env.LC_SHOT || path.join(os.tmpdir(), 'lc-');
const p = await browser(), only = process.argv.slice(2); let ko = 0;
const busy = new Set(); setTimeout(() => { console.log('LONG, KO en cours :', [...busy].join(' | ')); process.exit(1); }, (90e3)*(process.env.CI?4:1));
const D = k => { const x = new Date(); x.setDate(x.getDate() + k); return x.toLocaleDateString('sv'); }, MIN = 6e4;
const KEY = { Tab: 9, Enter: 13 };
let free = process.env.LC_PART ? 3 : 6; const line = [];   // six pages at a time: more of them starve each other
const [part, of] = (process.env.LC_PART || '1/1').split('/').map(Number); let seen = 0;   // LC_PART=1/2: one journey out of two
async function run(n, name, seedo, fn, opt = {}) {
  if (seen++ % of !== part - 1) return;
  if (only.length && !only.includes(String(n))) return;
  if (free) free--; else await new Promise(r => line.push(r));
  busy.add(name); const g = await page(p, { w: 375, h: 760, seed: { lang: 'fr', ...seedo }, url: B, ...opt });
  const h = {
    g, js: g.js, get: k => g.js(`return JSON.parse(localStorage.getItem('lc.${k}'))`), pots: async () => [await h.get('pot')].flat().filter(Boolean),
    go: async r => { await g.js(`document.querySelector('dialog')?.close();location.hash='#/${r}'`); await wait(450); },
    click: async s => { await g.js(`const e=document.querySelector(${JSON.stringify(s)});if(!e)throw new Error('absent ${s.replace(/'/g, '')}');e.click()`); await wait(300); },
    type: async (s, v) => { await g.js(`const e=document.querySelector(${JSON.stringify(s)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))`); await wait(120); },
    key: async k => { for (const type of ['keyDown', 'keyUp']) await g.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: KEY[k], ...(k === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}) }); await wait(300); },
    text: s => g.js(`return document.querySelector(${JSON.stringify(s)})?.innerText.replace(/\u00a0(?![:;!?»])/g,' ')||''`), n: s => g.js(`return document.querySelectorAll(${JSON.stringify(s)}).length`),
    box: s => g.js(`const e=document.querySelector(${JSON.stringify(s)});if(!e)return null;const r=e.getBoundingClientRect();return{top:r.top,bottom:r.bottom,left:r.left,right:r.right}`),
    focus: () => g.js(`const e=document.activeElement;return e===document.body?'BODY':e.tagName+' '+(e.dataset.pot||e.id||e.className||'')+' '+e.innerText.slice(0,30)`),
  };
  try { await fn(h); const e = g.errs(); assert.equal(e.length, 0, e.join()); console.log('ok ', n, name); } catch (e) { ko++; console.log('KO ', n, name, String(e.message).slice(0, 300)); }
  busy.delete(name); await g.close(); if (line.length) line.shift()(); else free++;
}
const add = async (h, name) => { await h.type('#tn', name); const hint = await h.text('#th'); await h.js(`document.querySelector('#add').requestSubmit()`); await wait(250); return hint; };

await Promise.all([
  run(1, 'riz, pâtes, soupe, purée : 48 h, durée annoncée', {}, async h => {
    await h.go('fridge');
    for (const w of ['Riz', 'Pâtes', 'Soupe', 'Purée', 'Rice', 'Pasta', 'Soup', 'Mash', 'Mashed potatoes', 'Risotto', 'Reste de riz', 'Couscous']) { const hint = await add(h, w); assert(hint.length > 12, 'pas de durée : ' + w); const r = (await h.get('track')).at(-1); assert.equal(r.t, w); assert.equal(r.n, 2, w + ' ' + r.n); assert.match(await h.text('.toast'), /jusqu’au/); }
    await add(h, 'Chili'); assert.equal((await h.get('track')).at(-1).n, 3);
    await h.type('#tn', 'Soupe'); await h.js(`const e=document.querySelector('#tt');e.value='left';e.dispatchEvent(new Event('input',{bubbles:true}))`); await add(h, 'Soupe'); assert.equal((await h.get('track')).at(-1).ok, 1);   // an explicit choice stays
  }),
  run(1, 'ancien riz enregistré à 3 jours : ramené à 48 h', { track: [{ t: 'Riz', k: 'left', d: D(-2), n: 3 }] }, async h => { assert.match(await h.text('h1'), /Ce midi/); }),
  run(2, 'deux plats, deux comptes à rebours, un par un', { pot: { t: 'Pâtes bolo', k: 'starch', a: 'bolo', at: Date.now() - 35 * MIN } }, async h => {
    await h.click('#did'); await h.type('#pn', 'Curry'); await h.click('.kind.k1');
    let l = await h.pots(); assert.deepEqual(l.map(x => x.t), ['Pâtes bolo', 'Curry']); assert.equal(await h.n('.potc'), 2);
    const left = await h.js(`return [...document.querySelectorAll('.potc .left')].map(e=>parseInt(e.innerText))`); assert(left[0] < 56 && left[1] > 88, left.join());
    await h.go('cook/37'); await h.click('#go'); for (let i = 0; i < 12 && await h.n('#gn'); i++) await h.click('#gn'); await h.click('#gy');
    assert.equal((await h.pots()).length, 3);
    await h.click('.potc [data-pot=in]'); l = await h.pots(); assert.equal(l.length, 2); assert.equal((await h.get('track')).length, 1);
    await h.click('.potc [data-pot=in]'); assert(!Array.isArray(await h.get('pot'))); await h.click('.potc [data-pot=no]'); assert.equal(await h.get('pot'), null);
  }),
  run(2, 'boîtes en attente, puis « J’ai cuisiné »', { pot: { t: 'Tes boîtes', k: 'left', a: '', at: Date.now() - 5 * MIN, s: 0, boxes: [{ i: 75, t: 'Chili', k: 'left', on: D(1), eve: 0 }, { i: 67, t: 'Dahl', k: 'starch', on: D(1), eve: 0 }, { i: 67, t: 'Dahl', k: 'starch', on: D(2), eve: 0 }] } }, async h => {
    await h.click('#did'); await h.click('.kind.k0'); const l = await h.pots(); assert.equal(l.length, 2); assert.equal(l[0].boxes.length, 3);
    await h.click('.potc [data-pot=in]'); assert.equal((await h.get('track')).length, 3); assert.equal((await h.pots()).length, 1);
  }),
  run(2, 'un plat en retard ne cache pas l’autre', { pot: [{ t: 'Vieux', k: 'left', a: '', at: Date.now() - 130 * MIN }, { t: 'Neuf', k: 'left', a: '', at: Date.now() - 10 * MIN }] }, async h => {
    assert.equal(await h.n('.potc.late'), 1); assert.equal(await h.n('.potc:not(.late)'), 1); await h.click('.potc.late [data-pot=bin]'); assert.deepEqual((await h.pots()).map(x => x.t), ['Neuf']);
  }),
  run(2, 'un vieil « Annuler » n’efface pas un nouveau plat', { ...seed }, async h => {
    await h.click('[data-pot=in]'); assert.equal(await h.n('.toast button'), 2); await h.click('#did'); await h.click('.kind.k1');
    assert.equal(await h.n('.toast button'), 0); assert.equal((await h.pots()).length, 1); assert.equal((await h.get('track')).length, 5);
  }),
  run(2, 'répondre plus tard ne redonne pas 90 minutes', {}, async h => {
    const late = `if(!window.zz){window.zz=1;const n=Date.now;Date.now=()=>n()+${130 * MIN}}`;
    await h.go('cook/37'); await h.click('#go'); for (let i = 0; i < 12 && await h.n('#gn'); i++) await h.click('#gn'); assert.equal(await h.n('#gy'), 1); await h.click('.x[data-close]');
    await h.js(late); await h.click('#go'); await h.click('#gy'); assert.equal(await h.n('.potc.late'), 1, 'recette');
    await h.g.go(B + '?z#/cook/prep'); await h.js(`localStorage.removeItem('lc.pot')`); const i = await h.js(`return document.querySelector('.session li a').getAttribute('href').slice(2)`);
    await h.go(i); await h.click('#go'); for (let k = 0; k < 12 && await h.n('#gn'); k++) await h.click('#gn'); await h.click('.x[data-close]'); await h.js(late); await h.click('#go'); await h.click('#gx'); assert.equal(await h.n('.potc.late'), 1, 'boîtes');
  }),
  run(2, 'reste de restes : fermer et rouvrir ne le rend pas suivable', {}, async h => {
    await h.go('cook/16/r'); await h.click('#go'); await h.click('#gn'); await h.click('.x[data-close]');
    await h.go('cook/16'); assert(!/Reprendre/.test(await h.text('#go')), 'la recette normale ne reprend pas l’autre');
    await h.go('cook/16/r'); assert.match(await h.text('#go'), /Reprendre/); await h.click('#go'); for (let i = 0; i < 12 && await h.n('#gn'); i++) await h.click('#gn'); assert.equal(await h.n('#gy'), 0); await h.click('.x[data-close]');
    await h.click('#go'); assert.equal(await h.n('#gy'), 0);
  }),
  run(22, 'noms longs entiers sur l’étagère, 320 px', { track: ['Lentilles corail épicées, façon misir wat', 'Bol de riz poulet et œuf, façon oyakodon', 'Nouilles instantanées améliorées aux légumes'].map(t => ({ t, k: 'left', d: D(0), n: 3 })) }, async h => {
    const bad = await h.js(`return [...document.querySelectorAll('.on-shelf span')].filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1).map(e=>e.innerText)`); assert.deepEqual(bad, []); assert.equal(await h.js('return document.documentElement.scrollWidth'), 320); await h.g.shot(SHOT + 'long.jpg');
  }, { w: 320 }),
  run(3, '« Tu as quoi ? » : les trois cas du jury, effet visible', {}, async h => {
    for (const l of [['egg', 'rice', 'onion'], ['egg', 'pasta', 'onion', 'cheese'], ['pasta', 'tomato', 'onion']]) {
      await h.js(`localStorage.removeItem('lc.ing')`); await h.go('now'); await h.go('cook');
      for (const k of l) await h.click(`#ings [data-k="${k}"]`);
      const t = await h.text('.rcard'); assert.match(t, /Tu as|manque/, l + ' ' + t); assert(!/manque.*,.*,/.test(t), t);
      assert.equal(await h.js('return scrollY'), 0); const b = await h.box('.rcard'); assert(b.bottom < 1520, 'à ' + b.bottom);
    }
    await h.js(`localStorage.setItem('lc.f','{"mine":true}')`); await h.go('now'); await h.go('cook'); assert(await h.n('.rcard') > 2, 'ancien filtre strict');
  }),
  run(4, 'liste : son adresse, son bouton partout, ses unités', {}, async h => {
    assert(await h.box('#cart').then(b => b.right > b.left)); assert.equal(await h.text('#cart b'), '');
    await h.go('cook/155'); await h.click('#rs'); assert((await h.get('shop')).some(z => z.k === 'lemon'), 'citron');
    for (const r of ['now', 'cook', 'fridge', 'deals', 'more']) { await h.go(r); const b = await h.box('#cart'); assert(b.right > b.left && b.bottom < 80, r); }
    await h.click('#cart'); assert.equal(await h.js('return location.hash'), '#/cook/list'); const b = await h.box('.ticks li'); assert(b.bottom < 700, b.bottom);
    const n = +(await h.text('#cart b')); await h.click('.ticks input'); assert.equal(+(await h.text('#cart b')), n - 1);
    await h.go('cook'); assert.equal(await h.n('#shop'), 0); await h.go('cook/155'); assert.equal(await h.n('#shop'), 0);
  }),
  run(5, 'première visite : une phrase, une action, tout sur l’écran', {}, async h => {
    assert.match(await h.text('.lead'), /On te dit quand finir les restes/); const tabs = (await h.box('#tabs')).top; for (const s of ['.lead', '.pick:last-child', '#did']) assert((await h.box(s)).bottom <= tabs, s + ' ' + (await h.box(s)).bottom + ' ' + tabs);
    assert(!/vide/.test(await h.text('.hero'))); await h.click('.pick[data-k=egg]'); await h.click('.pick[data-k=pasta]'); assert.equal(await h.n('#res .rcard'), 3); assert.equal(await h.js(`return document.querySelector('.pick[data-k=egg]').getAttribute('aria-pressed')`), 'true');
    await h.go('cook'); assert.equal(await h.n('#ings [aria-pressed=true]'), 2);
  }),
  run(6, 'meal prep : un plat cuit ne fait pas cuire l’autre', {}, async h => {
    await h.go('cook/prep'); await h.click('[data-seg=n] [data-v="10"]'); const pr = await h.get('prep'), n = await h.n('.session:first-child li'); assert(n > 1);
    const first = +await h.js(`return document.querySelector('.session:first-child [data-start]').dataset.start`); await h.click('.session:first-child [data-start]');
    const q = (await h.pots())[0], at = q.at; assert(q.boxes.length && q.boxes.every(b => b.i === pr.list[first])); assert.equal((await h.get('prep')).did.length, 0);
    const a = await h.js(`return document.querySelector('.todo').getAttribute('href')`); assert.match(a, /^#\/cook\/\d+\/x\d$/); assert.notEqual(a.split('/')[2], String(pr.list[first]));
    await h.click('.todo'); await h.click('#go'); for (let i = 0; i < 12 && await h.n('#gn'); i++) await h.click('#gn'); await h.click('#gx');
    const z = (await h.pots())[0]; assert.equal(z.at, at, 'le compte à rebours part du premier plat'); assert(z.boxes.length > q.boxes.length);
    await h.click('[data-pot=in]'); assert.equal((await h.get('track')).length, z.boxes.length); assert.equal(await h.n('.todo'), n - 2);
  }),
  run(8, 'pas à pas : quantités, étape et minuteur retrouvés', {}, async h => {
    await h.go('cook/75'); await h.click('#go'); for (let i = 0; i < 6 && !await h.n('.timer'); i++) await h.click('#gn');
    await h.click('.gq summary'); assert.match(await h.text('.gq'), /\d/); await h.click('.timer'); const step = await h.text('.gbody h2');
    await h.click('.x[data-close]'); assert.match(await h.text('#go'), /Reprendre/); await wait(1100);
    await h.g.go(B + '?r#/cook/75'); await h.click('#go'); assert.equal(await h.text('.gbody h2'), step); assert.match(await h.text('.timer'), /\d:\d\d/);
    await h.click('.x[data-close]'); await h.go('now'); await h.js(`const n=Date.now;Date.now=()=>n()+36e5;await new Promise(r=>setTimeout(r,1200))`); assert.match(await h.text('.toast'), /C’est l’heure/, 'la sonnerie marche hors de la recette');
  }),
  run(10, 'noms distincts', {}, async h => {
    const T = {}; for (const r of ['cook/prep', 'cook/plan', 'week']) { await h.go(r); T[r] = await h.text('h1'); } assert.equal(new Set(Object.values(T)).size, 3); assert(!/semaine/i.test(Object.values(T).join()), JSON.stringify(T));
    await h.go('cook/75'); assert.match(await h.text('#rw'), /mangé/); await h.click('#rw'); assert.match(await h.text('.toast'), /mangé/);
  }),
  run(11, 'recherche de l’accueil : réponse visible sans défiler', {}, async h => {
    for (const w of ['riz', 'avocat', 'tofu', 'houmous', 'quiche', 'crevettes', 'couscous', 'sauce tomate', 'lait entamé', 'œufs', 'reste de riz']) {
      await h.go('now'); await h.js(`document.querySelector('#aq').value=${JSON.stringify(w)};document.querySelector('#ask').requestSubmit()`); await wait(400);
      const b = await h.box('.ans'); assert(b, 'rien : ' + w); assert(b.bottom <= (await h.box('#tabs')).top && b.top > 0, w + ' ' + b.bottom); const t = await h.text('.ans'); assert(!/DLC|DDM/.test(t), t);
      const head = { 'sauce tomate': 'Sauce tomate', 'lait entamé': 'Lait', houmous: 'Houmous', tofu: 'Tofu', avocat: 'Avocat', quiche: 'Quiche', crevettes: 'Crevettes', couscous: 'Couscous' }[w]; if (head) assert(t.startsWith(head), w + ' → ' + t);
    }
  }),
  run(12, 'clavier : lien d’évitement et focus', {}, async h => {
    await h.g.go(B + '?k#/cook/75'); await h.js(`document.activeElement.blur();window.getSelection().removeAllRanges()`); await h.g.go(B + '?k2#/cook/75');
    await h.js(`document.querySelector('.skip').focus()`); await h.key('Enter'); assert.equal(await h.js('return location.hash'), '#/cook/75'); assert.match(await h.focus(), /^MAIN/);
    await h.key('Tab'); assert(await h.js(`return document.querySelector('main').contains(document.activeElement)`), 'Tab reste dans le contenu');
    await h.go('now'); await h.click('#did'); await h.js(`document.querySelector('.kind.k0').focus()`); await h.key('Enter'); assert.match(await h.focus(), /BUTTON in/);
    await h.key('Enter'); await wait(200); const f = await h.focus(); assert(!/BODY/.test(f), f);
  }),
  run(13, 'le projet, donner, partager', {}, async h => {
    await h.go('more'); const t = await h.text('.proj'); for (const w of [/trois étudiants, pour les étudiants/, /Rien n’est encore fixé/, /Donner un aliment/, /Donner deux heures/, /Demander de l’aide/, /HopHopFood/]) assert.match(t, w);
    await h.js(`navigator.share=undefined;Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.z=t}}})`); await h.js(`Object.defineProperty(navigator,'share',{value:undefined,configurable:true})`); await h.click('#shr'); assert.match(await h.js('return window.z||""'), /amine-ouqlani\.github\.io\/LastCrumb/);
    await h.js(`document.querySelector('.proj a[href="#/deals/aid"]').click()`); await wait(400); assert.match(await h.text('#d-aid'), /service social de ton Crous/); assert.match(await h.text('#d-waste'), /HopHopFood/);
  }),
  run(14, 'annuler « Mangé » et « Jeté »', { ...seed, saved: { e: 4, t: 2 } }, async h => {
    const was = JSON.stringify(await h.get('track'));
    await h.click('[data-out=e]'); assert.equal((await h.get('track')).length, 3); assert.equal((await h.get('saved')).e, 5); await h.click('.toast button'); assert.equal(JSON.stringify(await h.get('track')), was); assert.equal((await h.get('saved')).e, 4);
    await h.go('fridge'); await h.click('[data-t="1"]'); assert.match(await h.text('.toast'), /Jeté/); assert.equal((await h.get('saved')).t, 3); await h.click('.toast button'); assert.equal(JSON.stringify(await h.get('track')), was); assert.equal((await h.get('saved')).t, 2);
    await h.js(`document.querySelector('[data-e="0"]').focus()`); await h.key('Enter'); assert.match(await h.focus(), /Annuler/); await h.key('Enter'); assert.equal(JSON.stringify(await h.get('track')), was); assert(!/BODY/.test(await h.focus()));
    await h.go('now'); const a = await h.box('[data-out]'), b = await h.box('#did'); assert(b.left - a.right >= 36 || b.top - a.bottom > 60, 'séparés'); assert(b.bottom < 760, 'visible');
  }),
  run(16, '320 px, anglais', { lang: 'en' }, async h => {
    for (const r of ['cook', 'cook/list', 'check/9', 'check/28', 'cook/155']) { await h.go(r); assert.equal(await h.js('return document.documentElement.scrollWidth'), 320, r); }
    await h.go('cook'); const l = await h.js(`const r=document.createRange(),t=document.querySelector('h1').firstChild;const y=i=>{r.setStart(t,i);r.setEnd(t,i+1);return Math.round(r.getBoundingClientRect().top)};return [y(t.length-2),y(t.length-1)]`); assert.equal(l[0], l[1]); await h.js(`localStorage.setItem('lc.shop','[{"k":"egg"}]')`); await h.go('now'); const b = await h.box('.brand span'); assert(b.bottom - b.top < 34, 'nom sur une ligne');
  }, { w: 320 }),
  run(18, 'poisson à décongeler, dit avant', {}, async h => { await h.go('cook/148'); const t = await h.text('.f-dish'); assert.match(t, /Décongèle/); assert.match(await h.text('.tip'), /recongèle/); }),
  // Round 2
  run(24, 'le nom suit « Encore bon ? » : aucune date inventée', {}, async h => {
    await h.go('fridge'); const type = () => h.js(`return document.querySelector('#tt').value`), choose = async v => { await h.js(`const e=document.querySelector('#tt');e.value='${v}';e.dispatchEvent(new Event('input',{bubbles:true}))`); await wait(120); };
    for (const w of ['Mayo', 'Mayo maison', 'Homemade mayo', 'Mousse au chocolat', 'Chocolate mousse']) { await add(h, w); const r = (await h.get('track')).at(-1); assert.deepEqual([r.t, r.n], [w, 1]); }
    const n = (await h.get('track')).length;
    for (const w of ['Jambon', 'Steak haché', 'Crevettes', 'Houmous', 'Lait', 'Crème fraîche', 'Œufs', 'Avocat']) { const hint = await add(h, w); assert.equal(await type(), 'open', w); assert(!/au plus tard/.test(hint) && hint.length > 20, w + ' : ' + hint); assert.equal((await h.get('track')).length, n, w + ' ajouté sans étiquette'); assert.equal(await h.js(`return document.querySelector('#tx').value`), ''); }
    await h.type('#tn', 'Jambon'); assert.match(await h.text('#th'), /Date stricte/); await h.type('#tx', '4'); assert.match(await h.text('#th'), /au plus tard/); await h.js(`document.querySelector('#add').requestSubmit()`); await wait(250); let r = (await h.get('track')).at(-1); assert.deepEqual([r.t, r.k, r.n], ['Jambon', 'open', 4]);
    await h.type('#tn', 'Mayo maison'); await choose('left'); assert.match(await h.text('#th'), /24 h maximum/); await h.js(`document.querySelector('#add').requestSubmit()`); await wait(250); r = (await h.get('track')).at(-1); assert.deepEqual([r.k, r.n, r.ok], ['left', 3, 1]);
    await h.type('#tn', 'Steak haché'); await choose('starch'); assert.match(await h.text('#th'), /Date stricte.*seulement si tu l’as cuit/); await h.go('now'); await h.go('fridge'); await h.type('#tn', 'Sushi'); assert.match(await h.text('#th'), /le jour même/); assert(!/cuit toi-même|\.\./.test(await h.text('#th')));
    for (const w of ['Chili', 'Poulet au curry', 'Quiche']) { await add(h, w); r = (await h.get('track')).at(-1); assert.deepEqual([r.t, r.n], [w, 3]); }
    for (const [name, tile, k, days] of [['Mousse au chocolat', 'k1', 'egg', 1], ['Mayo maison', 'k0', 'egg', 1], ['Riz cantonais', 'k1', 'starch', 2], ['Steak haché', 'k1', 'left', 3]]) { await h.go('now'); await h.click('#did'); await h.type('#pn', name); await h.click('.kind.' + tile); if (k === 'egg') { assert.equal(await h.n('.potc'), 0, 'œufs crus : pas de compte à rebours'); assert.match(await h.text('.toast'), /Au frigo tout de suite/); } else await h.click('.potc [data-pot=in]'); r = (await h.get('track')).at(-1); assert.deepEqual([r.t, r.k, r.n], [name, k, days]); }
    await h.go('fridge'); assert.equal(await h.n('[data-ask]'), 0);
  }),
  run(25, 'ancien jambon à 3 jours : plus de date, l’étiquette', { track: [{ t: 'Jambon', k: 'left', d: D(-1), n: 3 }, { t: 'Mayo maison', k: 'left', d: D(-1), n: 3 }] }, async h => {
    assert.match(await h.text('h1'), /Ce midi, on finit\s:\sMayo/); assert.match(await h.text('.lit'), /Étiquette/); await h.go('fridge'); const t = await h.text('.items li:last-child'); assert(/Jambon/.test(t) && !/jusqu’au/.test(t), t);
    await h.js(`document.querySelector('#tb').value='${D(30)}';document.querySelector('#tb').dispatchEvent(new Event('change'))`); assert.match(await h.text('#trip'), /Regarde la date/);
    await h.g.shot(SHOT + 'ask.jpg'); await h.click('[data-ask]'); await h.g.shot(SHOT + 'ask2.jpg', false); await h.type('#ax', '5'); assert.match(await h.text('#ah'), /au plus tard/); await h.js(`document.querySelector('dialog form').requestSubmit()`); await wait(250); let r = (await h.get('track'))[0]; assert.deepEqual([r.k, r.n], ['open', 5]); assert.equal(await h.n('[data-ask]'), 0);
    await h.click('.toast button'); assert.equal((await h.get('track'))[0].n, 3); await h.click('[data-ask]'); await h.click('#a3'); r = (await h.get('track'))[0]; assert.deepEqual([r.k, r.ok], ['left', 1]);
  }),
  run(26, 'trois plats : la consigne une seule fois, 320 px', { pot: [35, 20, 5].map((m, i) => ({ t: ['Pâtes bolo', 'Curry', 'Soupe'][i], k: 'starch', a: '', at: Date.now() - m * MIN })), track: [{ t: 'Chili', k: 'left', d: D(0), n: 3 }] }, async h => {
    const n = async () => (await h.text('.f-now')).match(/petites portions plates/g)?.length; assert.equal(await h.n('.potc'), 3); assert.equal(await n(), 1); const b = await h.box('h1'); console.log('    trois plats, 320 px : titre à', Math.round(b.top), 'px'); await h.g.shot(SHOT + 'pots.jpg');
    await h.click('.potc [data-pot=in]'); assert.equal(await h.n('.potc'), 2); assert.equal(await n(), 1);
  }, { w: 320 }),
  run(27, 'avec des restes : « Tu as quoi ? » en une touche', { ...seed }, async h => { const b = await h.box('.havel'); assert(b.bottom - b.top < 56); assert.match(await h.text('.havel'), /Tu as quoi/); await h.click('.havel'); assert.equal(await h.js('return location.hash'), '#/cook/have'); assert((await h.box('#have')).top < 200); }, { w: 320 }),
  run(28, 'boules d’énergie : l’attente dite avant', {}, async h => { await h.go('cook/160'); assert.match(await h.text('.f-dish'), /10\s*min \+ 30 min au frigo/); await h.go('cook/sweet'); assert.match(await h.text('a[href="#/cook/160"]'), /30 min au frigo/); await h.js(`localStorage.setItem('lc.f','{"quick":true}')`); }),
  run(29, 'produit acheté : date de l’emballage ou jours après ouverture', { track: [{ t: 'Jambon', k: 'left', d: D(-1), n: 3 }, { t: 'Yaourt', k: 'open', d: D(-9), n: 7, soft: 1 }, { t: 'Lentilles', k: 'open', d: D(-9), n: 7, soft: 1 }] }, async h => {
    await h.go('fridge'); const vis = async () => (await h.js(`return ['tp','tx','td'].filter(i=>document.getElementById(i).offsetParent).join()`)), th = () => h.text('#th'), send = async () => { await h.js(`document.querySelector('#add').requestSubmit()`); await wait(250); }, last = async () => (await h.get('track')).at(-1);
    assert.equal(await vis(), 'td'); await h.type('#tn', 'Chili'); assert.equal(await vis(), 'td', 'un reste cuit garde un formulaire court');
    await h.type('#tn', 'Steak haché'); assert.equal(await vis(), 'tp,tx'); let n = (await h.get('track')).length; await send(); assert.equal((await h.get('track')).length, n, 'il faut une date ou des jours'); assert.equal(await h.js(`return document.activeElement.id`), 'tp');
    await h.type('#tp', D(4)); assert.match(await th(), /au plus tard/); await h.g.shot(SHOT + 'pack.jpg', false); await send(); let r = await last(); assert.deepEqual([r.t, r.k, r.d, r.n, r.soft], ['Steak haché', 'open', D(0), 4, undefined]);
    await h.type('#tn', 'Jambon'); await h.type('#tp', D(6)); await h.type('#tx', '3'); assert.equal(await vis(), 'tp,tx,td'); assert.equal(await h.text('#tdn'), 'Ouvert le'); await h.type('#td', D(-1)); await send(); r = await last(); assert.deepEqual([r.t, r.d, r.n], ['Jambon', D(-1), 3], 'la plus proche : ouverture');
    await h.type('#tn', 'Jambon'); await h.type('#tp', D(1)); await h.type('#tx', '9'); await send(); r = await last(); assert.deepEqual([r.d, r.n], [D(0), 1], 'la plus proche : emballage');
    n = (await h.get('track')).length;   // a date already past never makes a normal entry; each one says what the guide says
    for (const [w, rx, no] of [['Steak haché', /À jeter/], ['Lentilles', /reste consommable si l’emballage est intact/, 1], ['Lait', /C’est celle de ton emballage/, 1], ['Œufs', /À jeter\s: les œufs/], ['Thon', /C’est celle de ton emballage/, 1], ['Petits suisses', /C’est celle de ton emballage/, 1], ['Crevettes surgelées', /C’est celle de ton emballage/, 1]]) { await h.type('#tn', w); await h.type('#tp', D(-1)); const t = await th(); assert.match(t, rx, w); if (no) assert(!/À jeter/.test(t), w); await send(); assert.equal((await h.get('track')).length, n, w); assert.match(await h.text('.toast'), no ? /pas ajouté/ : /À jeter/); }
    await h.type('#tn', 'Œufs'); await h.type('#tp', D(25)); assert.match(await th(), /Deux semaines au plus/); await send(); r = await last(); assert.deepEqual([r.t, r.n, r.soft], ['Œufs', 14, undefined], 'œufs : 14 jours au plus'); await h.type('#tn', 'Œufs'); await h.type('#tp', D(5)); assert(!/Deux semaines/.test(await th())); await send(); assert.equal((await last()).n, 5); n += 2;
    await h.type('#tp', ''); await h.type('#tn', 'Lait'); await h.type('#tx', '2'); await h.type('#td', D(-5)); assert.match(await th(), /À jeter/); await send(); assert.equal((await h.get('track')).length, n);
    await h.type('#tx', ''); await h.type('#tp', D(0)); await send(); r = await last(); assert.deepEqual([r.t, r.d, r.n, r.soft], ['Lait', D(0), 0, 1]);
    const eat = w => h.js(`return !![...document.querySelectorAll('.items li')].find(l=>l.innerText.includes('${w}')).querySelector('[data-e]')`); assert.deepEqual([await eat('Yaourt'), await eat('Lentilles')], [false, true], '« Mangé » après la date : seulement si elle est souple');
    await h.js(`[...document.querySelectorAll('[data-ask]')].find(b=>/passée/.test(b.innerText)).click()`); await wait(200); assert.match(await h.text('dialog'), /C’est celle de ton emballage|reste consommable/); await h.click('.x[data-close]');
    await h.js(`[...document.querySelectorAll('[data-ask]')].find(b=>/Mettre/.test(b.innerText)).click()`); await wait(200); await h.type('#ap', D(-1)); assert.match(await h.text('#ah'), /À jeter/); await h.g.shot(SHOT + 'pack2.jpg', false); await h.js(`document.querySelector('dialog form').requestSubmit()`); await wait(250); assert.deepEqual([(await h.get('track'))[0].k, (await h.get('track'))[0].n], ['open', 0]); assert.match(await h.text('.items li:first-child'), /À jeter/);
    await h.js(`document.querySelector('#tn').focus()`); await h.type('#tn', 'Ham'); for (const id of ['tt', 'tp']) { await h.key('Tab'); assert.equal(await h.js(`return document.activeElement.id`), id); }
  }),
  run(30, 'ordre d’urgence : accueil, étagère, frigo et « Tu pars ? », frigos pleins et mélangés', {}, async h => {
    const ALL = [['Vieux chili', 'left', -5, 3], ['Steak haché', 'open', -9, 7], ['Riz', 'starch', -2, 2], ['Lait', 'open', -9, 7, 1], ['Lentilles', 'open', -9, 8, 1], ['Jambon', 'left', 0, 3], ['Yaourt', 'left', -1, 3], ['Curry', 'left', -2, 3], ['Gratin', 'left', 0, 3], ['Ragoût', 'left', -1, 3], ['Quiche', 'left', 0, 3], ['Tajine', 'left', 0, 3], ['Cassoulet', 'left', -1, 3], ['Conserve de thon', 'open', 0, 300, 1], ['Pois chiches', 'open', 0, 40, 1]], LV = [0, 0, 1, 2, 2, 3, 3, 4, 5, 5, 5, 5, 5, 5, 5];
    const see = async ids => { await h.js(`localStorage.setItem('lc.track',${JSON.stringify(JSON.stringify(ids.map(i => { const [t, k, d, n, soft] = ALL[i]; return { t, k, d: D(d), n, ...(soft && { soft }) }; })))});location.hash='#/more'`); await wait(60); await h.js(`location.hash='#/'`); await wait(90);
      const lv = n => LV[ALL.findIndex(z => z[0] === n)], names = await h.js(`return [...document.querySelectorAll('.on-shelf span')].map(e=>e.textContent)`), h1 = await h.text('h1'), urg = ids.filter(i => LV[i] < 4).map(i => ALL[i][0]), msg = JSON.stringify([ids, names, h1]);
      assert(urg.every(n => names.includes(n)), 'caché : ' + msg); assert.deepEqual(names.map(lv), names.map(lv).sort((a, b) => a - b), msg); assert.equal(/Rien d’urgent/.test(h1), ids.every(i => LV[i] === 5), msg); if (urg.length) assert(h1.includes(names[0]), msg);
      assert.match(h1, [/Trop tard/, /Ce midi, on finit/, /Date à vérifier/, /Date à vérifier/, /avant demain soir|demain midi au plus tard/, /Rien d’urgent/][lv(names[0])], msg); const fin = await h.js(`return document.querySelector('.fin h2')?.textContent||''`); for (const n of ['Vieux chili', 'Steak haché', 'Lait', 'Lentilles', 'Jambon', 'Yaourt']) assert(!fin.includes(n), fin); return names; };
    await see([8, 9, 10, 11, 12, 7, 3]); assert.match(await h.text('h1'), /Date à vérifier\s: Lait/); assert.match(await h.text('.drawer'), /\+1 autre$/); await see([13, 14, 5]); assert.match(await h.text('h1'), /Date à vérifier\s: Jambon/);
    let x = 7, c = 0; const rnd = n => (x = x * 48271 % 2147483647) % n; for (; c < 60; c++) { const l = ALL.map((_, i) => i).sort(() => rnd(3) - 1).slice(0, 1 + rnd(ALL.length)); await see(l); }
    const names = await see([13, 9, 5, 10, 2, 11, 3, 12, 0, 6, 7, 4, 1, 8, 14]); assert.equal(names.length, 9); await h.g.shot(SHOT + 'full.jpg');
    await h.go('fridge'); const list = await h.js(`return [...document.querySelectorAll('#rows .items .nm b')].map(e=>e.textContent)`); assert.deepEqual(list.slice(0, 9), names); await h.js(`const e=document.querySelector('#tb');e.value='${D(3)}';e.dispatchEvent(new Event('change',{bubbles:true}))`); const trip = await h.js(`return [...document.querySelectorAll('#trip .items .nm b')].map(e=>e.textContent)`); assert.deepEqual(trip, list.slice(0, trip.length)); assert(trip.length >= 8); console.log('    frigos vus :', c + 3);
  }),
  run(31, 'nom inconnu : cuit ou acheté, aucun ajout sans ce choix', {}, async h => {
    await h.go('fridge'); const on = id => h.js(`return !!document.querySelector('${id}').offsetParent`), send = async () => { await h.js(`document.querySelector('#add').requestSubmit()`); await wait(250); }, T = async () => (await h.get('track')) || [], name = async n => { await h.type('#tn', n); await wait(560); }, H = () => h.js(`return document.querySelector('#add').offsetHeight`);
    await name('Chili'); assert(await on('#tt') && !(await on('#who'))); await h.type('#tn', 'Chipolatas'); await send(); assert.equal((await T()).length, 0); assert(await on('#who')); assert.equal(await h.js(`return document.activeElement.dataset.who`), 'left');
    for (const n of ['Surimi', 'Nuggets', 'Cordon bleu', 'Janbon', 'Skyr', 'Ri']) { await name(n); assert(await on('#who') && !(await on('#tt')), n); assert.doesNotMatch(await h.text('#th'), /au plus tard|guide/, n); await send(); assert.equal((await T()).length, 0, n); }
    await name('Surimi'); await h.g.shot(SHOT + 'who.jpg', false); await h.click('[data-who=open]'); assert(await on('#tp') && !(await on('#who'))); assert.equal(await h.js(`return document.activeElement.id`), 'tp'); assert.match(await h.text('#th'), /date de l’emballage/); await send(); assert.equal((await T()).length, 0);
    await name('Knacki'); assert(await on('#who'), 'le choix ne passe pas à un autre nom'); await name('Riz'); assert.equal(await h.js(`return document.querySelector('#tt').value`), 'starch'); await name('Surimi'); await h.click('[data-who=open]'); await h.type('#tp', D(4)); await send(); let r = (await T()).at(-1); assert.deepEqual([r.t, r.k, r.n], ['Surimi', 'open', 4]);
    await name('Chipolatas'); await h.click('[data-who=left]'); assert.match(await h.text('#th'), /au plus tard/); assert.match(await h.text('#th'), /48\sh/); assert.equal(await h.js(`return document.activeElement.id`), 'tt'); await send(); r = (await T()).at(-1); assert.deepEqual([r.t, r.k, r.n, r.ok], ['Chipolatas', 'left', 3, 1]);
    await name('Rizotto'); await h.click('[data-who=left]'); await send(); r = (await T()).at(-1); assert.deepEqual([r.k, r.n], ['starch', 2]); await h.type('#tn', 'Mayonaise'); await send(); r = (await T()).at(-1); assert.deepEqual([r.k, r.n], ['egg', 1]); await h.type('#tn', 'Œufs durs'); assert.doesNotMatch(await h.text('#th'), /guide/); await send(); r = (await T()).at(-1); assert.deepEqual([r.k, r.n], ['left', 3]);
    await name('Wrap'); await h.js(`document.querySelector('#tn').focus()`); await h.key('Tab'); assert.equal(await h.js(`return document.activeElement.dataset.who`), 'left'); await h.key('Enter'); assert.equal(await h.js(`return document.activeElement.id`), 'tt'); const w = await H(); await name('Gratin'); assert(Math.abs(await H() - w) < 80);
  }),
  run(11, '« Encore bon ? » : œuf dur, thon rouge', {}, async h => { await h.go('check'); for (const [q, r] of [['thon rouge', 'Poisson cru'], ['œuf dur', 'Plat fait maison'], ['œufs', 'Œufs'], ['thon', 'Conserves']]) { await h.type('#q', q); assert.equal(await h.js(`return document.querySelector('#grid .ans b').innerText`), r, q); } }),
  run(23, 'trois choix d’abord', {}, async h => { await h.click('#did'); assert((await h.box('.kinds')).top < (await h.box('#ago')).top); assert((await h.box('.kind.k2')).bottom < 700); }),
]);
console.log(ko ? ko + ' KO' : 'Tout est bon.'); process.exit(ko ? 1 : 0);
