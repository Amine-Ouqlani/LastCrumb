// The LastCrumb – home: the open fridge, what to finish first, and the pot that is cooling down.
import { REC } from './data.js';
import { $, store, L, esc, t, toast, art, sheet, head, euro, hhmm, calendar } from './ui.js';
import { TYPES, tracked, left, track, out } from './fridge.js';
import { ymd } from './nutri.js';
import { pool, card } from './cook.js';
import { myRu, seasonNow } from './deals.js';

const MIN = 6e4;
const X = {
  hNone: ['What are we eating?', 'On mange quoi ?'], hNoneL: ['Your fridge is empty here. Cook something, tap the button, and the app watches the leftovers for you.', 'Ton frigo est vide ici. Cuisine, appuie sur le bouton, et l’appli surveille les restes pour toi.'],
  hToday: ['Tonight, finish the {n}', 'Ce soir, on finit : {n}'], hTom: ['Finish before tomorrow night: {n}', 'À finir avant demain soir : {n}'], hToss: ['Past its time: {n}', 'Trop tard pour : {n}'], hOk: ['Nothing urgent tonight', 'Rien d’urgent ce soir'],
  tossL: ['The time is up. Throw it away, even if it smells fine.', 'Le délai est passé. On jette, même si ça sent bon.'],
  cooked: ['I’ve cooked', 'J’ai cuisiné'], pick: ['Pick for me', 'Choisis pour moi'],
  what: ['What did you make?', 'Tu as fait quoi ?'], whatL: ['One tap. It decides how long the leftovers keep. Made with leftovers? Eat it all: we only reheat once.', 'Un seul appui. Ça décide combien de temps les restes se gardent. Fait avec des restes ? Mange tout : on ne réchauffe qu’une fois.'],
  since: ['Off the heat', 'Sorti du feu'], s0: ['just now', 'à l’instant'], s30: ['30 min ago', 'il y a 30 min'], s60: ['1 h ago', 'il y a 1 h'], name: ['Name it (optional)', 'Donne-lui un nom (facultatif)'],
  k_starch: ['Rice, pasta, soup, purée', 'Riz, pâtes, soupe, purée'], k_left: ['Another cooked dish', 'Un autre plat cuit'], k_egg: ['Something with raw eggs', 'Une préparation aux œufs crus'],
  potT: ['Leftovers in the fridge before {n}', 'Les restes au frigo avant {n}'], potL: ['Let it cool in a flat, closed box. Never more than 2 hours out.', 'Laisse refroidir en petite portion plate, puis ferme la boîte. Jamais plus de 2 heures dehors.'],
  potLate: ['More than 2 hours out: {n}', 'Plus de 2 heures dehors : {n}'], potLateL: ['The 2-hour limit has passed. When in doubt, throw it out.', 'La limite de 2 heures est passée. Dans le doute, on jette.'],
  inF: ['It’s in the fridge', 'C’est au frigo'], inF2: ['It was in the fridge', 'Il était au frigo'], noL: ['No leftovers', 'Pas de reste'], ring: ['Add to my calendar', 'Me le rappeler'], min: ['min left', 'min restantes'], binned: ['I threw it away', 'Je l’ai jeté'],
  added: ['Got it. Eat it by {n}.', 'Noté. À manger avant {n}.'], ate: ['Well done, nothing wasted', 'Bravo, rien de perdu'],
  idea: ['Tonight’s idea', 'L’idée du soir'], other: ['Another one', 'Une autre'], finish: ['To finish it', 'Pour le finir'],
  still: ['Still good?', 'Encore bon ?'], stillPh: ['Rice, eggs, ham…', 'Riz, œufs, jambon…'], ruT: ['A full meal for €1', 'Un repas complet à 1 €'], ruL: ['For every student, in Crous restaurants. Find yours.', 'Pour tous les étudiants, dans les restos U. Trouve le tien.'],
  ruO: ['Check that it is open.', 'Vérifie qu’il est ouvert.'],
  season: ['In season now', 'De saison en ce moment'], planT: ['The whole week, planned', 'Ta semaine, déjà prévue'], planL: ['Dinners that share ingredients, so no half can is left behind.', 'Des dîners qui partagent les ingrédients, pour ne laisser aucune demi-boîte.'],
  shelf: ['What is in your fridge', 'Ce qu’il y a dans ton frigo'], more: ['+{n} more', '+{n} autres'], openIt: ['See my fridge', 'Voir mon frigo'], days: ['d', 'j'], tod: ['today', 'auj.'], tom: ['tomorrow', 'demain'],
};
const x = (k, n) => L(X[k]).replace('{n}', n);
const dayName = s => new Date(s + 'T12:00').toLocaleDateString(L(['en-GB', 'fr-FR']), { weekday: 'long' });

export function setPot(name, k, a, at = Date.now()) { store.set('pot', { t: name, k, a, at }); }
export function cookedSheet(done) {
  const KIND = [['starch', 'ricec'], ['left', 'stew'], ['egg', 'mug']], last = store.get('pot', null); let ago = 0;
  const d = sheet(`${head(x('what'))}<p>${x('whatL')}</p><label class="lab">${x('name')}<input id="pn" maxlength="40" autocomplete="off"></label>
    <h3 id="agoT">${x('since')}</h3><div class="plain"><div class="seg" role="group" aria-labelledby="agoT" id="ago">${[[0, 's0'], [30, 's30'], [60, 's60']].map(([v, k]) => `<button type="button" data-v="${v}" aria-pressed="${!v}">${x(k)}</button>`).join('')}</div></div>
    <div class="kinds">${KIND.map(([k, a], i) => `<button class="kind k${i}" data-k="${k}">${art(a)}<b>${x('k_' + k)}</b></button>`).join('')}</div>`);
  $('#ago').onclick = e => { const b = e.target.closest('button'); if (!b) return; ago = +b.dataset.v; $('#ago').querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z === b)); };
  d.querySelector('.kinds').onclick = e => {
    const b = e.target.closest('.kind'); if (!b) return;
    const [k, a] = KIND.find(z => z[0] === b.dataset.k), n = $('#pn').value.trim();
    setPot(n || x('k_' + k), k, n ? '' : a, Date.now() - ago * MIN); d.close(); done?.();
  };
  return last;
}

let tick;
export function stopTick() { clearInterval(tick); }
function potCard(p) {
  const end = p.at + 90 * MIN, late = Date.now() > p.at + 120 * MIN;
  if (late) return `<div class="potc late"><h2>${x('potLate', esc(p.t))}</h2><p>${x('potLateL')}</p><div class="acts"><button class="btn" data-pot="bin">${x('binned')}</button><button class="btn ghost" data-pot="in">${x('inF2')}</button></div></div>`;
  return `<div class="potc"><div class="potr"><h2>${x('potT', hhmm(end))}</h2><p class="num" id="left"></p></div><div class="potb"><i id="bar"></i></div>
    <p><b>${esc(p.t)}.</b> ${x('potL')}</p><div class="acts"><button class="btn" data-pot="in">${x('inF')}</button><button class="btn ghost" data-pot="no">${x('noL')}</button><button class="link" data-pot="cal">${x('ring')}</button></div></div>`;
}

// The lit fridge: up to six leftovers on two shelves, soonest first.
function openFridge(rows) {
  const it = rows.slice(0, 6), lab = r => { const [, k, , n] = left(r); return `<i class="day ${k}">${n < 0 ? '!' : n === 0 ? x('tod') : n === 1 ? x('tom') : n + ' ' + x('days')}</i>`; };
  const cell = r => `<button class="on-shelf" data-i="${r.i}">${art(r.a)}${lab(r)}<span>${esc(r.t)}</span></button>`;
  const prop = a => `<span class="prop">${art(a)}</span>`;
  const row = l => `<div class="shelf">${l.join('')}</div>`;
  const a = it.slice(0, 3).map(cell), b = it.slice(3).map(cell);
  return `<div class="lit" role="group" aria-label="${x('shelf')}"><div class="bulb"></div>${a.length ? row(a) : row([prop('egg'), prop('can'), prop('tomato')])}${b.length ? row(b) : row(a.length ? [prop('milk'), prop('carrot'), prop('cheese')] : [prop('milk'), prop('salad'), prop('cheese')])}
    <div class="drawer">${rows.length > 6 ? `<a href="#/fridge">${x('more', rows.length - 6)}</a>` : `<a href="#/fridge">${x('openIt')}</a>`}</div></div>`;
}

const FINISH = { rice: [0, 31, 10], ricec: [0, 31, 10], bread: [7, 2], potato: [11, 4], carrot: [3, 13, 23], egg: [4, 8, 21], ham: [14], milk: [36, 7], cheese: [24, 26], yogurt: [18, 13] };
let idea = -1;
export function today(view) {
  stopTick();
  const rows = tracked(), first = rows[0], pot = store.get('pot', null), n = first ? left(first)[3] : 9;
  const h = !rows.length ? 'hNone' : n < 0 ? 'hToss' : n === 0 ? 'hToday' : n === 1 ? 'hTom' : 'hOk';
  const list = pool(store.get('f', {}));
  const pick = () => { let i; do i = list[Math.floor(Math.random() * list.length)]; while (list.length > 1 && i === idea); return idea = i; };
  if (!list.includes(idea)) pick();
  const fin = first && n >= 0 && FINISH[first.a]?.find(i => list.includes(i)), sea = seasonNow(), ru = myRu();
  view.innerHTML = `<section class="field f-now"><div class="in hero"><div class="txt"><h1>${x(h, `<span>${esc(first?.t || '')}</span>`)}</h1>
      ${h === 'hNone' ? `<p class="lead">${x('hNoneL')}</p>` : h === 'hToss' ? `<p class="lead">${x('tossL')}</p>` : ''}
      <div class="acts"><button class="btn big" id="did">${x('cooked')}</button>${first && n <= 1 ? `<button class="btn line" data-out="${n < 0 ? 't' : 'e'}">${t(n < 0 ? 'threw' : 'ate')}</button>` : ''}</div></div>
      <div class="pic">${openFridge(rows)}</div></div></section>
    <div class="in home">${pot ? potCard(pot) : ''}
      <form class="ask-good" id="ask"><h2><label for="aq">${x('still')}</label></h2><div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="aq" placeholder="${x('stillPh')}" autocomplete="off"></div></form>
      ${fin !== undefined && fin !== false ? `<section class="h-a fin"><h2>${x('finish')}</h2>${card(REC[fin], fin, '', first.k === 'open' ? '' : '/r')}</section>` : ''}
      <section class="h-a" id="idea"></section>
      <a class="sticker-card" href="#/deals${ru ? '' : '/ru'}"><span class="sticker" aria-hidden="true">1 €</span><span><b>${ru ? esc(ru[0]) : x('ruT')}</b><span>${ru ? `${x('ruT')}. ${esc(ru[4])} ${x('ruO')}` : x('ruL')}</span></span></a>
      <a class="plan-card" href="#/cook/plan">${art('bag')}<span><b>${x('planT')}</b><span>${x('planL')}</span></span></a>
      <section class="h-w"><h2>${x('season')}</h2><p class="seas">${sea.slice(0, 9).map(s => `<a href="#/deals/season">${esc(L(s))}</a>`).join('')}</p></section></div>`;
  const drawIdea = () => { const r = REC[idea]; $('#idea').innerHTML = `<div class="h2r"><h2>${x('idea')}</h2><button class="link" id="next">${x('other')}</button></div><a class="idea-card" href="#/cook/${idea}">${art(r.a)}<span><b>${esc(L(r.n))}</b><span>${r.m} min, ≈ ${euro(r.c)}</span></span></a>`; $('#next').onclick = () => { pick(); drawIdea(); $('#next').focus(); }; };
  drawIdea();
  const redo = () => today(view);
  $('#did').onclick = () => cookedSheet(redo);
  $('#ask').onsubmit = e => { e.preventDefault(); store.set('q', $('#aq').value); location.hash = '#/check'; };
  $('[data-out]')?.addEventListener('click', e => { const k = e.target.dataset.out; out(first.i, k); redo(); toast(k === 'e' ? x('ate') : t('threw')); });
  view.querySelectorAll('.on-shelf').forEach(b => b.onclick = () => {
    const r = rows.find(z => z.i === +b.dataset.i), [s, k, , m] = left(r);
    const d = sheet(`${head(esc(r.t))}<div class="one">${art(r.a)}<p class="num ${k}">${s}</p></div><div class="acts">${m < 0 ? '' : `<button class="btn" data-o="e">${t('ate')}</button>`}<button class="btn ghost" data-o="t">${t('threw')}</button>${m > 0 ? `<button class="link" data-o="cal">${x('ring')}</button>` : ''}</div>`, 'low');
    d.querySelector('.acts').onclick = e => { const o = e.target.dataset.o; if (!o) return; if (o === 'cal') return calendar(`${t('ate')} ? ${r.t}`, new Date(r.by + 'T18:30').getTime()); out(r.i, o); d.close(); redo(); toast(o === 'e' ? x('ate') : t('threw')); };
  });
  if (!pot) return;
  view.querySelector('.potc').onclick = e => {
    const o = e.target.dataset.pot; if (!o) return;
    if (o === 'cal') return calendar(x('potT', hhmm(pot.at + 90 * MIN)), pot.at + 90 * MIN, x('potL'));
    if (o === 'in') { track(pot.t, pot.k, ymd(new Date(pot.at)), 0, pot.a); const r = tracked().find(z => z.t === pot.t.slice(0, 40)); toast(x('added', dayName(r.by))); }
    if (o === 'bin') { const s = store.get('saved', { e: 0, t: 0 }); s.t++; store.set('saved', s); }
    store.del('pot'); redo();
  };
  const run = () => {
    const l = $('#left'); if (!l) return stopTick();
    const ms = pot.at + 90 * MIN - Date.now(), hard = pot.at + 120 * MIN - Date.now();
    if (hard <= 0) return redo();
    l.innerHTML = `${Math.max(0, Math.ceil((ms > 0 ? ms : hard) / MIN))} <small>${x('min')}</small>`; l.classList.toggle('k-dlc', ms <= 0);
    $('#bar').style.width = Math.min(100, 100 * (Date.now() - pot.at) / (120 * MIN)) + '%';
  };
  if ($('#left')) { run(); tick = setInterval(run, 10e3); }
}
export { TYPES };
