// The LastCrumb – home: the open fridge, what to finish first, and the pot that is cooling down.
import { $, store, L, esc, t, col, toast, snap, land, noUndo, art, dish, sheet, head, hhmm, calendar, euro } from './ui.js';
import { REC, ING } from './data.js';
import { boxDish } from './dish.js';
import { TYPES, NAME, tracked, left, level, track, out, frozen, thaw, pots, setPots, strict } from './fridge.js';
import { ymd, addDays } from './nutri.js';
import { pool, bigCard, rank, rankCard } from './cook.js';
import { prepCard, coldBox, toCook } from './prep.js';
import { myRu, seasonNow } from './deals.js';

const MIN = 6e4;
const X = {
  hNone: ['What are we eating?', 'On mange quoi ?'], hNoneL: ['The students’ anti-waste app: it finds what to cook with what you have, then watches your leftovers.', 'L’appli anti-gaspi des étudiants : elle trouve quoi cuisiner avec ce que tu as, puis surveille tes restes.'],
  pickT: ['Tap 2 or 3 things you have', 'Touche 2 ou 3 choses que tu as'], pickMore: ['Something else?', 'Autre chose ?'], resAll: ['See all {n} recipes', 'Voir les {n} recettes'], res1: ['See the recipe', 'Voir la recette'],
  hToday: ['Tonight, finish: {n}', 'Ce soir, on finit : {n}'], hTom: ['Finish before tomorrow night: {n}', 'À finir avant demain soir : {n}'], hToss: ['Too late for: {n}', 'Trop tard pour : {n}'], hAsk: ['Check the date: {n}', 'Date à vérifier : {n}'], hOk: ['Nothing urgent tonight', 'Rien d’urgent ce soir'],
  tossL: ['The time is up. Throw it away, even if it smells fine.', 'Le délai est passé. On jette, même si ça sent bon.'],
  cooked: ['I’ve cooked', 'J’ai cuisiné'], pick: ['Pick for me', 'Choisis pour moi'],
  what: ['What did you make?', 'Tu as fait quoi ?'], whatL: ['One tap is enough: it decides how long the leftovers keep.', 'Un appui suffit : ça décide combien de temps les restes se gardent.'], whatR: ['Made with leftovers? Eat it all: we only reheat once.', 'Fait avec des restes ? Mange tout : on ne réchauffe qu’une fois.'], opt: ['To set first, if you need to', 'À régler avant, si besoin'],
  since: ['Off the heat', 'Sorti du feu'], s0: ['just now', 'à l’instant'], s30: ['30 min ago', 'il y a 30 min'], s60: ['1 h ago', 'il y a 1 h'], name: ['Name it (optional)', 'Donne-lui un nom (facultatif)'],
  k_starch: ['Rice, pasta, soup, mash', 'Riz, pâtes, soupe, purée'], k_left: ['Another cooked dish', 'Un autre plat cuit'], k_egg: ['Something with raw eggs', 'Une préparation aux œufs crus'],
  potT: ['Leftovers in the fridge before {n}', 'Les restes au frigo avant {n}'], potNow: ['Into the fridge now', 'Au frigo, maintenant'], potL: ['Let it cool in small, flat portions, then close the box. Never more than 2 hours out.', 'Laisse refroidir en petites portions plates, puis ferme la boîte. Jamais plus de 2 heures dehors.'],
  potLate: ['More than 2 hours out: {n}', 'Plus de 2 heures dehors : {n}'], potLateL: ['The 2-hour limit has passed. When in doubt, throw it out.', 'La limite de 2 heures est passée. Dans le doute, on jette.'],
  inF: ['In the fridge', 'C’est au frigo'], inF2: ['It was in the fridge', 'Il était au frigo'], noL: ['No leftovers', 'Pas de reste'], ring: ['Add to my calendar', 'Me le rappeler'], min: ['min left', 'min restantes'], minL: ['min to the limit', 'min avant la limite'], calE: ['Eat: {n}', 'À manger : {n}'], binned: ['I threw it away', 'Je l’ai jeté'],
  todo: ['Not cooked yet: do it now', 'Pas encore cuisiné : à faire'], todoT: ['Your session is not finished', 'Ta session n’est pas finie'],
  added: ['Got it. Eat it by {n}.', 'Noté. À manger {n} au plus tard.'], ate: ['Well done, nothing wasted', 'Bravo, rien de perdu'],
  idea: ['Tonight’s idea', 'L’idée du soir'], other: ['Another one', 'Une autre'], finish: ['To finish it', 'Pour le finir'], finN: ['To finish: {n}', 'Pour finir : {n}'],
  inFr: ['fridge', 'au frigo'], inFz: ['freezer', 'au congélateur'], putB: ['The boxes are put away', 'Les boîtes sont rangées'], bxAdd: ['Got it. Your boxes are in « My fridge ».', 'Noté. Tes boîtes sont dans « Mon frigo ».'],
  bxNoon: ['Your box for lunch', 'Ta boîte de ce midi'], bxEve: ['Your box for tonight', 'Ta boîte de ce soir'], bxL: ['Reheat it once, until steaming hot.', 'Réchauffe-la une seule fois, jusqu’à ce que ce soit brûlant.'], bxC: ['Eat it cold, straight from the fridge.', 'Elle se mange froide, en sortant du frigo.'], bxOut: ['Tonight, take out of the freezer: {n}', 'Ce soir, sors du congélateur : {n}'], bxOutL: ['It thaws in the fridge overnight, for tomorrow.', 'Elle décongèle au frigo cette nuit, pour demain.'], bxDone: ['It’s in the fridge', 'Elle est au frigo'],
  still: ['Still good?', 'Encore bon ?'], stillPh: ['Rice, eggs, ham…', 'Riz, œufs, jambon…'], ruT: ['A full meal for €1', 'Un repas complet à 1 €'], ruL: ['For every student, in Crous restaurants. Find yours.', 'Pour tous les étudiants, dans les restos U. Trouve le tien.'],
  ruO: ['Check that it is open.', 'Vérifie qu’il est ouvert.'],
  season: ['In season now', 'De saison en ce moment'], seasonL: ['Recipes in season', 'Voir les recettes de saison'],
  shelf: ['What is in your fridge', 'Ce qu’il y a dans ton frigo'], more: ['+{n} more', '+{n} autres'], more1: ['+1 more', '+1 autre'], openIt: ['See my fridge', 'Voir mon frigo'], have: ['What do you have? Find a recipe', 'Tu as quoi ? Trouver une recette'], tod: ['Tonight', 'Ce soir'], tom: ['Tomorrow', 'Demain'],
};
const x = (k, n) => L(X[k]).replace('{n}', n);
const dayName = s => new Date(s + 'T12:00').toLocaleDateString(L(['en-GB', 'fr-FR']), { weekday: 'long' });

// A new dish never replaces the one already cooling down: each has its own countdown. The name can only shorten the time (« Riz » is 48 hours, « Mayo » 24). « Steak haché » is three days here: you just said it is cooked.
export function setPot(name, k, a, at = Date.now()) {
  noUndo(); const l = pots(); while (l.some(p => p.at === at)) at++;
  l.push({ t: name, k: strict(k, name), a, at }); setPots(l); return at;
}
export function cookedSheet(done) {
  const KIND = [['starch', 'ricec'], ['left', 'stew'], ['egg', 'mug']]; let ago = 0;
  const d = sheet(`${head(x('what'))}<p>${x('whatL')}</p>
    <div class="kinds">${KIND.map(([k, a], i) => `<button class="kind k${i}" data-k="${k}">${art(a)}<b>${x('k_' + k)}</b></button>`).join('')}</div>
    <h3>${x('opt')}</h3><div class="plain optl"><div><h4 id="agoT">${x('since')}</h4><div class="seg" role="group" aria-labelledby="agoT" id="ago">${[[0, 's0'], [30, 's30'], [60, 's60']].map(([v, k]) => `<button type="button" data-v="${v}" aria-pressed="${!v}">${x(k)}</button>`).join('')}</div></div>
    <label class="lab">${x('name')}<input id="pn" maxlength="${NAME}" autocomplete="off"></label></div><p class="muted">${x('whatR')}</p>`);
  $('#ago').onclick = e => { const b = e.target.closest('button'); if (!b) return; ago = +b.dataset.v; $('#ago').querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z === b)); };
  d.querySelector('.kinds').onclick = e => {
    const b = e.target.closest('.kind'); if (!b) return;
    const [k, a] = KIND.find(z => z[0] === b.dataset.k), n = $('#pn').value.trim();
    const at = setPot(n || x('k_' + k), k, n ? '' : a, Date.now() - ago * MIN); d.close(); done?.(at);
  };
}

let tick;
export function stopTick() { clearInterval(tick); }
const isLate = p => Date.now() >= p.at + 120 * MIN;
// In a session of several dishes, a box filled later than the others keeps its own two hours.
const split = l => l.flatMap(p => { const k = p.boxes && isLate(p) ? p.boxes.filter(b => b.at && !isLate(b)) : []; return !k.length ? p : k.length === p.boxes.length ? { ...p, at: Math.min(...k.map(b => b.at)) } : [{ ...p, boxes: p.boxes.filter(b => !k.includes(b)) }, { ...p, at: Math.min(...k.map(b => b.at)), boxes: k }]; });
// The dishes of tonight's session that nobody has cooked yet, one tap away.
const todo = l => l.map(z => `<a class="todo" href="#/cook/${z.i}/x${z.n}">${dish(z.i)}<span><small>${x('todo')}</small><b>${esc(L(REC[z.i].n))}</b></span></a>`).join('');
// How to cool it down is written once, on the first card, however many dishes there are.
function potCard(p, next = [], how) {
  const end = p.at + 90 * MIN, late = isLate(p);
  if (late) return `<div class="potc late" data-at="${p.at}"><h2>${x('potLate', esc(p.t))}</h2><p>${p.boxes ? `<b>${[...new Set(p.boxes.map(b => esc(b.t)))].join(', ')}.</b> ` : ''}${x('potLateL')}</p><div class="acts"><button class="btn" data-pot="bin">${x('binned')}</button><button class="btn ghost" data-pot="in">${x('inF2')}</button></div></div>`;
  return `<div class="potc${how ? '' : ' more'}" data-at="${p.at}"><div class="potr"><h2>${x('potT', hhmm(end))}</h2><p class="num left"></p></div><div class="potb"><i></i></div>
    ${p.boxes ? `${how ? `<p>${x('potL')}</p>` : ''}<ul class="boxl">${p.boxes.map(b => `<li>${boxDish(b.i)}<span><b>${esc(b.t)}</b> ${x(b.fz ? 'inFz' : 'inFr')}</span></li>`).join('')}</ul>${todo(next)}` : `<p><b>${esc(p.t)}.</b> ${how ? x('potL') : ''}</p>`}<div class="acts"><button class="btn" data-pot="in">${x(p.boxes ? 'putB' : 'inF')}</button>${p.boxes ? '' : `<button class="btn ghost" data-pot="no">${x('noL')}</button>`}<button class="link" data-pot="cal">${x('ring')}</button></div></div>`;
}

// The lit fridge: up to six leftovers on two shelves, the most urgent first; more shelves when more than six cannot wait (level 0 to 3): those are never hidden. With nothing in it, it asks what you have.
const PICK = [['egg', 'shell'], ['pasta', 'pack'], ['rice', 'rice'], ['potato', 'potato'], ['onion', 'onion'], ['tomato', 'can'], ['cheese', 'cheese'], ['bread', 'bread']];
const lit = (label, rows, foot) => `<div class="lit" role="group" aria-label="${label}"><div class="bulb"></div>${rows}<div class="drawer">${foot}</div></div>`;
const row = l => `<div class="shelf">${l.join('')}</div>`;
function openFridge(rows) {
  if (!rows.length) { const sel = new Set(store.get('ing', [])), c = PICK.map(([k, a]) => `<button class="on-shelf pick" data-k="${k}" aria-pressed="${sel.has(k)}">${art(a)}<span>${esc(L(ING[k]))}</span></button>`); return lit(x('pickT'), `<p class="pickt">${x('pickT')}</p>${row(c.slice(0, 4))}${row(c.slice(4))}`, `<a href="#/cook/have">${x('pickMore')}</a>`); }
  const lab = r => { const [, k, , n] = left(r); return `<i class="day ${k}">${r.ask ? left(r)[2] : n < 0 ? t('toss') : n === 0 ? x('tod') : n === 1 ? x('tom') : left(r)[2]}</i>`; };
  const m = Math.max(6, Math.ceil(rows.filter(r => level(r) < 4).length / 3) * 3), c = rows.slice(0, m).map(r => `<button class="on-shelf" data-i="${r.i}">${art(r.a)}${lab(r)}<span>${esc(r.t)}</span></button>`);
  return lit(x('shelf'), row(c.slice(0, 3)) + (c.length > 6 ? Array.from({ length: Math.ceil(c.length / 3) - 1 }, (_, i) => row(c.slice(3 + i * 3, 6 + i * 3))).join('') : row(c.slice(3))), `<a href="#/fridge">${rows.length > m ? x(rows.length - m > 1 ? 'more' : 'more1', rows.length - m) : x('openIt')}</a>`);
}

// The box planned for today, and the one to take out of the freezer for tomorrow.
function boxToday(rows) {
  const d = ymd(new Date()), h = new Date().getHours(), mine = rows.filter(r => r.box && r.on === d && r.by >= d && REC[r.rec]).sort((a, b) => a.eve - b.eve), b = mine.find(r => h < 16 || r.eve) || mine[0], o = frozen().filter(r => r.on <= addDays(d, 1)).sort((a, b) => a.on < b.on ? -1 : a.on > b.on ? 1 : 0);   // rows are already in order of urgency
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
  const rows = tracked(), first = rows[0], pot = split(pots()).sort((a, b) => a.at - b.at), n = first ? left(first)[3] : 9;
  if (JSON.stringify(pot) !== JSON.stringify(pots())) setPots(pot);
  const h = !rows.length ? 'hNone' : first.ask ? 'hAsk' : ['hToss', 'hToday', '', '', 'hTom', 'hOk'][level(first)];
  const list = pool(store.get('f', {})), next = toCook(), cur = pot.findLast(p => p.boxes && !isLate(p));
  const pick = () => { let i; do i = list[Math.floor(Math.random() * list.length)]; while (list.length > 1 && i === idea); return idea = i; };
  if (!list.includes(idea)) pick();
  // The recipe finishes the first thing that can be eaten for sure: never one whose date has passed, or is not known.
  const eat = rows.find(r => !r.ask && level(r)), fin = eat && toFinish(eat, list), sea = seasonNow(), ru = myRu();
  const did = `<button class="btn big" id="did">${x('cooked')}</button>`;   // kept away from « Eaten »
  view.innerHTML = `<section class="field f-now ${pot.length || next.length ? 'has-pot' : ''}">${pot.length ? `<div class="in">${pot.map(p => potCard(p, p === cur ? next : [], p === pot.find(q => !isLate(q)))).join('')}</div>` : ''}${next.length && !cur ? `<div class="in"><div class="potc next"><h2>${x('todoT')}</h2>${todo(next)}</div></div>` : ''}
      <div class="in hero ${rows.length ? '' : 'start'}"><div class="txt"><h1>${x(h, `<span>${esc(first?.t || '')}</span>`)}</h1>
      ${h === 'hNone' ? `<p class="lead">${x('hNoneL')}</p>` : h === 'hToss' ? `<p class="lead">${x('tossL')}</p>` : ''}
      ${rows.length ? `<div class="acts far">${n > 1 ? '' : `<button class="btn line" data-out="${n < 0 ? 't' : 'e'}" aria-label="${t(n < 0 ? 'threw' : 'ate')}${col()} ${esc(first.t)}">${t(n < 0 ? 'threw' : 'ate')}</button>`}${did}</div><a class="link havel" href="#/cook/have">${x('have')}</a>` : ''}</div>
      <div class="pic">${openFridge(rows)}</div>${rows.length ? '' : `<div id="res" aria-live="polite"></div><div class="acts did">${did}</div>`}</div></section>
    <div class="in home">${boxToday(rows)}
      ${fin !== undefined ? `<section class="h-a fin"><div class="h2r"><h2>${eat === first ? x('finish') : x('finN', esc(eat.t))}</h2></div>${bigCard(fin, '', eat.k === 'open' ? '' : '/r')}</section>` : ''}
      <form class="ask-good" id="ask"><h2><label for="aq">${x('still')}</label></h2><div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="aq" placeholder="${x('stillPh')}" autocomplete="off"></div></form>
      ${fin === undefined ? '<section class="h-a" id="idea"></section>' : ''}
      <a class="sticker-card ticket" href="#/deals${ru ? '' : '/ru'}"><span class="stub" aria-hidden="true">${euro(1, 0)}</span><span><b>${ru ? esc(ru[0]) : x('ruT')}</b><span>${ru ? `${x('ruT')}. ${esc(ru[4])} ${x('ruO')}` : x('ruL')}</span></span></a>
      ${prepCard()}
      <section class="h-w"><h2>${x('season')}</h2><p class="seal">${sea.slice(0, 9).map(s => esc(L(s))).join(', ')}.</p><a class="link" href="#/deals/season">${x('seasonL')}</a></section></div>`;
  const drawIdea = () => { $('#idea').innerHTML = `<div class="h2r"><h2>${x('idea')}</h2><button class="link" id="next">${x('other')}</button></div>${bigCard(idea)}`; $('#next').onclick = () => { pick(); drawIdea(); $('#next').focus(); }; };
  if (fin === undefined) drawIdea();
  const redo = () => { const y = scrollY; today(view); scrollTo(0, y); };
  $('#did').onclick = () => cookedSheet(at => { today(view); scrollTo(0, 0); land(`[data-at="${at}"] [data-pot=in]`); });
  $('#ask').onsubmit = e => { e.preventDefault(); store.set('q', $('#aq').value); location.hash = '#/check'; };
  // « What do you have? », on the shelves: the three closest recipes appear just below. Same ranking as in Cook.
  const res = $('#res'), draw = () => {
    const sel = new Set(store.get('ing', []).filter(k => ING[k])), l = sel.size ? rank(sel, store.get('f', {})) : [];
    res.innerHTML = l.length ? `<div class="recipes">${l.slice(0, 3).map(rankCard).join('')}</div>${l.length > 3 ? `<a class="btn ghost" href="#/cook/have">${x('resAll', l.length)}</a>` : ''}` : '';
  };
  if (res) { draw(); view.querySelectorAll('.pick').forEach(b => { b.onclick = () => { const s = new Set(store.get('ing', [])), k = b.dataset.k; s.has(k) ? s.delete(k) : s.add(k); store.set('ing', [...s]); b.setAttribute('aria-pressed', s.has(k)); draw(); }; }); }
  // Every tap that removes something can be undone for a few seconds.
  const gone = (e, f, msg, stay) => { const undo = snap('track', 'saved', 'pot', 'frz'); f(); redo(); land('h1'); toast(msg, undo, !stay && !e.detail); };
  view.querySelectorAll('[data-thaw]').forEach(b => { b.onclick = e => gone(e, () => thaw(+b.dataset.thaw), x('bxDone')); });
  view.querySelectorAll('[data-out]').forEach(b => { b.onclick = e => { const k = b.dataset.out; gone(e, () => out(+(b.dataset.n ?? first.i), k), k === 'e' ? x('ate') : t('threw')); }; });
  view.querySelectorAll('.on-shelf[data-i]').forEach(b => b.onclick = () => {
    const r = rows.find(z => z.i === +b.dataset.i), [s, k, , m] = left(r);
    const d = sheet(`${head(esc(r.t))}<div class="one">${art(r.a)}<p class="num ${k}">${s}</p></div><div class="acts">${m < 0 ? '' : `<button class="btn" data-o="e">${t('ate')}</button>`}<button class="btn ghost" data-o="t">${t('threw')}</button>${r.ask ? `<a class="link" href="#/fridge">${x('openIt')}</a>` : m > 0 ? `<button class="link" data-o="cal">${x('ring')}</button>` : ''}</div>`, 'low');
    d.querySelector('.acts').onclick = e => { const o = e.target.dataset.o; if (!o) return; if (o === 'cal') return calendar(x('calE', r.t), new Date(r.by + 'T18:30').getTime()); d.close(); d.remove(); gone(e, () => out(r.i, o), o === 'e' ? x('ate') : t('threw')); };
  });
  view.querySelectorAll('.potc[data-at]').forEach(c => { c.onclick = e => {
    const o = e.target.dataset.pot, l = pots(), pot = l.find(p => p.at === +c.dataset.at); if (!o || !pot) return;
    if (o === 'cal') return calendar(x('potT', hhmm(pot.at + 90 * MIN)), pot.at + 90 * MIN, x('potL'));
    const d = ymd(new Date(pot.at)), K = pot.boxes ? '' : strict(pot.k, pot.t); let msg = o === 'bin' ? t('threw') : x('noL');
    gone(e, () => {
      if (o === 'in' && pot.boxes) pot.boxes.forEach(b => { const a = REC[b.i]?.a || 'pot'; if (b.fz) store.set('frz', [...store.get('frz', []), { t: b.t.slice(0, NAME), a, rec: b.i, d, on: b.on, eve: b.eve }]); else track(b.t, b.k, d, 0, a, { rec: b.i, box: 1, ...(b.on <= addDays(d, TYPES[b.k][0]) && { on: b.on, eve: b.eve }) }); });
      else if (o === 'in') track(pot.t, K, d, 0, pot.a, { ok: 1 });
      if (o === 'bin') { const s = store.get('saved', { e: 0, t: 0 }); s.t += pot.boxes?.length || 1; store.set('saved', s); }
      setPots(l.filter(p => p !== pot));
    }, o === 'in' ? pot.boxes ? x('bxAdd') : x('added', dayName(addDays(d, TYPES[K][0]))) : msg, o === 'in');
  }; });
  const run = () => pot.forEach(p => {
    const c = view.querySelector(`.potc[data-at="${p.at}"]`), l = c?.querySelector('.left'); if (!l) return;
    if (isLate(p)) return redo();
    const ms = p.at + 90 * MIN - Date.now(), hard = p.at + 120 * MIN - Date.now();
    l.innerHTML = `${Math.max(0, Math.ceil((ms > 0 ? ms : hard) / MIN))} <small>${x(ms > 0 ? 'min' : 'minL')}</small>`; l.classList.toggle('k-dlc', ms <= 0); if (ms <= 0) c.querySelector('h2').textContent = x('potNow');
    c.querySelector('.potb i').style.transform = `scaleX(${Math.min(1, (Date.now() - p.at) / (120 * MIN))})`;
  });
  if (pot.some(p => !isLate(p))) { run(); tick = setInterval(run, 10e3); }
}
export { TYPES };
