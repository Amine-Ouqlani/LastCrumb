// The LastCrumb – home: the open fridge, what to finish first, and the pot that is cooling down.
import { $, store, L, esc, t, col, toast, art, sheet, head, hhmm, calendar, euro } from './ui.js';
import { REC } from './data.js';
import { boxDish } from './dish.js';
import { TYPES, tracked, left, track, out, frozen, thaw } from './fridge.js';
import { ymd, addDays } from './nutri.js';
import { pool, bigCard } from './cook.js';
import { prepCard, coldBox } from './prep.js';
import { myRu, seasonNow } from './deals.js';

const MIN = 6e4;
const X = {
  hNone: ['What are we eating?', 'On mange quoi ?'], hNoneL: ['Your fridge is empty here. Cook something, tap the button, and the app watches the leftovers for you.', 'Ton frigo est vide ici. Cuisine, appuie sur le bouton, et l’appli surveille les restes pour toi.'],
  hToday: ['Tonight, finish: {n}', 'Ce soir, on finit : {n}'], hTom: ['Finish before tomorrow night: {n}', 'À finir avant demain soir : {n}'], hToss: ['Too late for: {n}', 'Trop tard pour : {n}'], hOk: ['Nothing urgent tonight', 'Rien d’urgent ce soir'],
  tossL: ['The time is up. Throw it away, even if it smells fine.', 'Le délai est passé. On jette, même si ça sent bon.'],
  cooked: ['I’ve cooked', 'J’ai cuisiné'], pick: ['Pick for me', 'Choisis pour moi'],
  what: ['What did you make?', 'Tu as fait quoi ?'], whatL: ['One tap. It decides how long the leftovers keep. Made with leftovers? Eat it all: we only reheat once.', 'Un seul appui. Ça décide combien de temps les restes se gardent. Fait avec des restes ? Mange tout : on ne réchauffe qu’une fois.'],
  since: ['Off the heat', 'Sorti du feu'], s0: ['just now', 'à l’instant'], s30: ['30 min ago', 'il y a 30 min'], s60: ['1 h ago', 'il y a 1 h'], name: ['Name it (optional)', 'Donne-lui un nom (facultatif)'],
  k_starch: ['Rice, pasta, soup, mash', 'Riz, pâtes, soupe, purée'], k_left: ['Another cooked dish', 'Un autre plat cuit'], k_egg: ['Something with raw eggs', 'Une préparation aux œufs crus'],
  potT: ['Leftovers in the fridge before {n}', 'Les restes au frigo avant {n}'], potNow: ['Into the fridge now', 'Au frigo, maintenant'], potL: ['Let it cool in small, flat portions, then close the box. Never more than 2 hours out.', 'Laisse refroidir en petites portions plates, puis ferme la boîte. Jamais plus de 2 heures dehors.'],
  potLate: ['More than 2 hours out: {n}', 'Plus de 2 heures dehors : {n}'], potLateL: ['The 2-hour limit has passed. When in doubt, throw it out.', 'La limite de 2 heures est passée. Dans le doute, on jette.'],
  inF: ['In the fridge', 'C’est au frigo'], inF2: ['It was in the fridge', 'Il était au frigo'], noL: ['No leftovers', 'Pas de reste'], ring: ['Add to my calendar', 'Me le rappeler'], min: ['min left', 'min restantes'], minL: ['min to the limit', 'min avant la limite'], calE: ['Eat: {n}', 'À manger : {n}'], binned: ['I threw it away', 'Je l’ai jeté'],
  added: ['Got it. Eat it by {n}.', 'Noté. À manger {n} au plus tard.'], ate: ['Well done, nothing wasted', 'Bravo, rien de perdu'],
  idea: ['Tonight’s idea', 'L’idée du soir'], other: ['Another one', 'Une autre'], finish: ['To finish it', 'Pour le finir'],
  inFr: ['fridge', 'au frigo'], inFz: ['freezer', 'au congélateur'], putB: ['The boxes are put away', 'Les boîtes sont rangées'], bxAdd: ['Got it. Your boxes are in « My fridge ».', 'Noté. Tes boîtes sont dans « Mon frigo ».'],
  bxNoon: ['Your box for lunch', 'Ta boîte de ce midi'], bxEve: ['Your box for tonight', 'Ta boîte de ce soir'], bxL: ['Reheat it once, until steaming hot.', 'Réchauffe-la une seule fois, jusqu’à ce que ce soit brûlant.'], bxC: ['Eat it cold, straight from the fridge.', 'Elle se mange froide, en sortant du frigo.'], bxOut: ['Tonight, take out of the freezer: {n}', 'Ce soir, sors du congélateur : {n}'], bxOutL: ['It thaws in the fridge overnight, for tomorrow.', 'Elle décongèle au frigo cette nuit, pour demain.'], bxDone: ['It’s in the fridge', 'Elle est au frigo'],
  still: ['Still good?', 'Encore bon ?'], stillPh: ['Rice, eggs, ham…', 'Riz, œufs, jambon…'], ruT: ['A full meal for €1', 'Un repas complet à 1 €'], ruL: ['For every student, in Crous restaurants. Find yours.', 'Pour tous les étudiants, dans les restos U. Trouve le tien.'],
  ruO: ['Check that it is open.', 'Vérifie qu’il est ouvert.'],
  season: ['In season now', 'De saison en ce moment'],
  shelf: ['What is in your fridge', 'Ce qu’il y a dans ton frigo'], more: ['+{n} more', '+{n} autres'], openIt: ['See my fridge', 'Voir mon frigo'], tod: ['Tonight', 'Ce soir'], tom: ['Tomorrow', 'Demain'],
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
    ${p.boxes ? `<p>${x('potL')}</p><ul class="boxl">${p.boxes.map(b => `<li>${boxDish(b.i)}<span><b>${esc(b.t)}</b> ${x(b.fz ? 'inFz' : 'inFr')}</span></li>`).join('')}</ul>` : `<p><b>${esc(p.t)}.</b> ${x('potL')}</p>`}<div class="acts"><button class="btn" data-pot="in">${x(p.boxes ? 'putB' : 'inF')}</button>${p.boxes ? '' : `<button class="btn ghost" data-pot="no">${x('noL')}</button>`}<button class="link" data-pot="cal">${x('ring')}</button></div></div>`;
}

// The lit fridge: up to six leftovers on two shelves, soonest first.
function openFridge(rows) {
  const it = rows.slice(0, 6), lab = r => { const [, k, , n] = left(r); return `<i class="day ${k}">${n < 0 ? t('toss') : n === 0 ? x('tod') : n === 1 ? x('tom') : t('inDays', n)}</i>`; };
  const cell = r => `<button class="on-shelf" data-i="${r.i}">${art(r.a)}${lab(r)}<span>${esc(r.t)}</span></button>`;
  const prop = a => `<span class="prop">${art(a)}</span>`;
  const row = l => `<div class="shelf">${l.join('')}</div>`;
  const a = it.slice(0, 3).map(cell), b = it.slice(3).map(cell);
  return `<div class="lit" role="group" aria-label="${x('shelf')}"><div class="bulb"></div>${a.length ? row(a) : row([prop('egg'), prop('can'), prop('tomato')])}${b.length ? row(b) : row(a.length ? [prop('milk'), prop('carrot'), prop('cheese')] : [prop('milk'), prop('salad'), prop('cheese')])}
    <div class="drawer">${rows.length > 6 ? `<a href="#/fridge">${x('more', rows.length - 6)}</a>` : `<a href="#/fridge">${x('openIt')}</a>`}</div></div>`;
}

// The box planned for today, and the one to take out of the freezer for tomorrow.
function boxToday(rows) {
  const d = ymd(new Date()), h = new Date().getHours(), mine = rows.filter(r => r.box && r.on === d && r.by >= d && REC[r.rec]).sort((a, b) => a.eve - b.eve), b = mine.find(r => h < 16 || r.eve) || mine[0], o = frozen().filter(r => r.on <= addDays(d, 1));
  const card = (r, ti, tx, act) => `<div class="boxday">${REC[r.rec] ? boxDish(r.rec) : ''}<div><h2>${ti}</h2><p>${tx}</p>${act}</div></div>`;
  return (b ? card(b, `${x(b.eve ? 'bxEve' : 'bxNoon')}${col()} ${esc(b.t)}`, x(coldBox(b.rec) ? 'bxC' : 'bxL'), `<button class="btn" data-out="e" data-n="${b.i}">${t('ate')}</button>`) : '') + o.slice(0, 2).map(r => card(r, x('bxOut', esc(r.t)), x('bxOutL'), `<button class="btn" data-thaw="${r.i}">${x('bxDone')}</button>`)).join('');
}
// To finish something: the first recipes were chosen by hand; for a raw product, every recipe that uses it, a different one each day.
const day = () => Math.floor(Date.now() / 864e5);
const RAW = { bread: 'bread', potato: 'potato', carrot: 'carrot', egg: 'egg', ham: 'ham', milk: 'milk', cheese: 'cheese', yogurt: 'yogurt', chicken: 'chicken', fish: 'fish', tomato: 'ftomato', salad: 'salad', shrimp: 'shrimp' };
const toFinish = (r, list) => {
  if (r.box) return;
  const l = /^ricec?$/.test(r.a) ? list.filter(i => REC[i].cooked && i !== 12) : r.k === 'open' && RAW[r.a] ? list.filter(i => REC[i].i.includes(RAW[r.a])) : (FINISH[r.a] || []).filter(i => list.includes(i));
  return l[day() % l.length];
};
const FINISH = { rice: [0, 31, 10], ricec: [0, 31, 10], bread: [7, 2], potato: [11, 4], carrot: [3, 13, 23], egg: [4, 8, 21], ham: [14], milk: [36, 7], cheese: [24, 26], yogurt: [18, 13] };
let idea = -1;
export function today(view) {
  stopTick();
  const rows = tracked(), first = rows[0], pot = store.get('pot', null), n = first ? left(first)[3] : 9;
  const h = !rows.length ? 'hNone' : n < 0 ? 'hToss' : n === 0 ? 'hToday' : n === 1 ? 'hTom' : 'hOk';
  const list = pool(store.get('f', {}));
  const pick = () => { let i; do i = list[Math.floor(Math.random() * list.length)]; while (list.length > 1 && i === idea); return idea = i; };
  if (!list.includes(idea)) pick();
  const fin = first && n >= 0 ? toFinish(first, list) : undefined, sea = seasonNow(), ru = myRu();
  view.innerHTML = `<section class="field f-now ${pot ? 'has-pot' : ''}">${pot ? `<div class="in">${potCard(pot)}</div>` : ''}<div class="in hero"><div class="txt"><h1>${x(h, `<span>${esc(first?.t || '')}</span>`)}</h1>
      ${h === 'hNone' ? `<p class="lead">${x('hNoneL')}</p>` : h === 'hToss' ? `<p class="lead">${x('tossL')}</p>` : ''}
      <div class="acts"><button class="btn big" id="did">${x('cooked')}</button>${first && n <= 1 ? `<button class="btn line" data-out="${n < 0 ? 't' : 'e'}">${t(n < 0 ? 'threw' : 'ate')}</button>` : ''}</div></div>
      <div class="pic">${openFridge(rows)}</div></div></section>
    <div class="in home">${boxToday(rows)}
      <form class="ask-good" id="ask"><h2><label for="aq">${x('still')}</label></h2><div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="aq" placeholder="${x('stillPh')}" autocomplete="off"></div></form>
      ${fin !== undefined ? `<section class="h-a fin"><div class="h2r"><h2>${x('finish')}</h2></div>${bigCard(fin, '', first.k === 'open' ? '' : '/r')}</section>` : ''}
      <section class="h-a" id="idea"></section>
      <a class="sticker-card ticket" href="#/deals${ru ? '' : '/ru'}"><span class="stub" aria-hidden="true">${euro(1, 0)}</span><span><b>${ru ? esc(ru[0]) : x('ruT')}</b><span>${ru ? `${x('ruT')}. ${esc(ru[4])} ${x('ruO')}` : x('ruL')}</span></span></a>
      ${prepCard()}
      <section class="h-w"><h2>${x('season')}</h2><p class="seas">${sea.slice(0, 9).map(s => `<a href="#/deals/season">${esc(L(s))}</a>`).join('')}</p></section></div>`;
  const drawIdea = () => { $('#idea').innerHTML = `<div class="h2r"><h2>${x('idea')}</h2><button class="link" id="next">${x('other')}</button></div>${bigCard(idea)}`; $('#next').onclick = () => { pick(); drawIdea(); $('#next').focus(); }; };
  drawIdea();
  const redo = () => today(view);
  $('#did').onclick = () => cookedSheet(redo);
  $('#ask').onsubmit = e => { e.preventDefault(); store.set('q', $('#aq').value); location.hash = '#/check'; };
  view.querySelectorAll('[data-thaw]').forEach(b => { b.onclick = () => { thaw(+b.dataset.thaw); redo(); }; });
  view.querySelectorAll('[data-out]').forEach(b => b.onclick = e => { const k = e.target.dataset.out; out(+(e.target.dataset.n ?? first.i), k); redo(); toast(k === 'e' ? x('ate') : t('threw')); });
  view.querySelectorAll('.on-shelf').forEach(b => b.onclick = () => {
    const r = rows.find(z => z.i === +b.dataset.i), [s, k, , m] = left(r);
    const d = sheet(`${head(esc(r.t))}<div class="one">${art(r.a)}<p class="num ${k}">${s}</p></div><div class="acts">${m < 0 ? '' : `<button class="btn" data-o="e">${t('ate')}</button>`}<button class="btn ghost" data-o="t">${t('threw')}</button>${m > 0 ? `<button class="link" data-o="cal">${x('ring')}</button>` : ''}</div>`, 'low');
    d.querySelector('.acts').onclick = e => { const o = e.target.dataset.o; if (!o) return; if (o === 'cal') return calendar(x('calE', r.t), new Date(r.by + 'T18:30').getTime()); out(r.i, o); d.close(); redo(); toast(o === 'e' ? x('ate') : t('threw')); };
  });
  if (!pot) return;
  view.querySelector('.potc').onclick = e => {
    const o = e.target.dataset.pot; if (!o) return;
    if (o === 'cal') return calendar(x('potT', hhmm(pot.at + 90 * MIN)), pot.at + 90 * MIN, x('potL'));
    if (o === 'in' && pot.boxes) { const d = ymd(new Date(pot.at)); pot.boxes.forEach(b => { const a = REC[b.i]?.a || 'pot'; if (b.fz) store.set('frz', [...store.get('frz', []), { t: b.t.slice(0, 40), a, rec: b.i, d, on: b.on, eve: b.eve }]); else track(b.t, b.k, d, 0, a, { rec: b.i, box: 1, ...(b.on <= addDays(d, TYPES[b.k][0]) && { on: b.on, eve: b.eve }) }); }); toast(x('bxAdd')); }
    else if (o === 'in') { track(pot.t, pot.k, ymd(new Date(pot.at)), 0, pot.a); const r = tracked().find(z => z.t === pot.t.slice(0, 40)); toast(x('added', dayName(r.by))); }
    if (o === 'bin') { const s = store.get('saved', { e: 0, t: 0 }); s.t += pot.boxes?.length || 1; store.set('saved', s); }
    store.del('pot'); redo();
  };
  const run = () => {
    const l = $('#left'); if (!l) return stopTick();
    const ms = pot.at + 90 * MIN - Date.now(), hard = pot.at + 120 * MIN - Date.now();
    if (hard <= 0) return redo();
    l.innerHTML = `${Math.max(0, Math.ceil((ms > 0 ? ms : hard) / MIN))} <small>${x(ms > 0 ? 'min' : 'minL')}</small>`; l.classList.toggle('k-dlc', ms <= 0); if (ms <= 0) $('.potr h2').textContent = x('potNow');
    $('#bar').style.transform = `scaleX(${Math.min(1, (Date.now() - pot.at) / (120 * MIN))})`;
  };
  if ($('#left')) { run(); tick = setInterval(run, 10e3); }
}
export { TYPES };
