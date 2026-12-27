// The LastCrumb – pocket web guide. No framework, no server, no tracking. FR / EN.
import { S, Z, W, C, I, EV } from './data.js';
import { $, store, lang, setLang, L, french, esc, norm, t, col, srcLine, rule, toast, field, art, dish, page, cart, land, share, noUndo } from './ui.js';
import { fridge } from './fridge.js';
import { cook } from './cook.js';
import { deals } from './deals.js';
import { today, stopTick } from './today.js';
import { week } from './week.js';

const view = $('#view');
const kind = it => it.d === 'dlc' ? 'k-dlc' : /h$/.test(it.b[0]) ? 'k-soon' : /day/.test(it.b[0]) ? 'k-ok' : 'k-info';
const checkTabs = cur => `<div class="seg links"><a href="#/check" ${cur === 'check' ? 'aria-current="page"' : ''}>${t('stillgood')}</a><a href="#/wash" ${cur === 'wash' ? 'aria-current="page"' : ''}>${t('washit')}</a></div>`;

// ---------- Check ----------
let cat = 'all', query = '';
function check(arg) {
  const from = store.get('q', ''); if (from) { query = from; cat = 'all'; store.del('q'); }
  if (arg && I[+arg]) return item(I[+arg]);
  // With a question already asked, the answer comes straight under the search box: no introduction, no filters.
  const asked = query.trim() ? 'asked' : '';
  view.innerHTML = field(t('checkT'), t('checkL'), art('egg'), `
      <div class="search"><svg viewBox="0 0 24 24" aria-hidden="true">${LENS}</svg>
      <input type="search" id="q" placeholder="${esc(t('search'))}" aria-label="${esc(t('checkT'))}" autocomplete="off" value="${esc(query)}"></div>${checkTabs('check')}`, asked) + `
    <div class="in">
    <div class="row" id="cats" role="group" aria-label="${x('cats')}">${[['all', t('all')], ...Object.entries(C).map(([k, n]) => [k, L(n)])].map(([k, n]) => `<button class="chip" data-c="${k}" aria-pressed="${cat === k}">${esc(n)}</button>`).join('')}</div>
    <div id="grid" aria-live="polite"></div>
    <h2>${t('decoder')}</h2>
    <div class="labels">
      <div class="label dlc"><b>DLC</b><div><q lang="fr">«\u00a0À consommer jusqu’au\u00a0»</q><p>${t('dlcBody')}</p></div></div>
      <div class="label ddm"><b>DDM</b><div><q lang="fr">«\u00a0À consommer de préférence avant\u00a0»</q><p>${t('ddmBody')}</p></div></div>
    </div>
    <h2>${t('gold')}</h2><div class="rules three">${rule('cool')}${rule('left')}${rule('starch')}</div></div>`;
  const grid = $('#grid'), q = $('#q');
  const draw = () => {
    const words = norm(query.trim()).split(/\s+/).filter(Boolean);
    const own = it => norm(it.n.join(' ') + ' ' + it.k), say = it => `${own(it)} ${it.q || ''}`, all = I.map((it, i) => ({ it, i })).filter(({ it }) => cat === 'all' || it.c === cat);
    // Every word first; if nothing has them all, whatever has at least one real word (« riz au lait », « reste de quiche »).
    // « q » only helps to search (« œuf dur », « thon rouge »): it comes after a direct answer.
    const direct = ({ it }) => words.every(w => own(it).includes(w));
    let list = all.filter(({ it }) => words.every(w => say(it).includes(w))).sort((a, b) => direct(b) - direct(a)), near = false;
    if (!list.length) { const big = words.filter(w => w.length > 3 || w === 'riz').map(w => w.replace(/s$/, '')); list = all.filter(({ it }) => big.some(w => say(it).includes(w))); near = list.length > 0; }
    const row = ({ it, i }) => `<a class="ans" href="#/check/${i}">${art(it.a)}<b>${esc(L(it.n))}</b><span class="big ${kind(it)}">${esc(L(it.b))}</span></a>`;
    grid.innerHTML = list.length ? `${near ? `<p class="muted">${x('near')}</p>` : ''}<div class="answers">${words.length || cat !== 'all' ? `<section>${list.map(row).join('')}</section>` : Object.keys(C).map(k => `<section><h2>${esc(L(C[k]))}</h2>${list.filter(o => o.it.c === k).map(row).join('')}</section>`).join('')}</div>`
      : `<p class="empty">${t('none')}</p>`;
  };
  q.oninput = () => { query = q.value; if (!query) view.querySelector('.field').classList.remove('asked'); draw(); };
  q.onkeydown = e => { if (e.key === 'Enter') { const a = grid.querySelector('a'); if (a) location.hash = a.getAttribute('href'); } };
  $('#cats').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; cat = b.dataset.c; $('#cats').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b)); draw(); };
  draw();
}

function item(it) {
  const wash = { yes: t('wYes'), no: t('wNo'), ready: t('wReady') }[it.w];
  const date = { dlc: t('dDLC'), ddm: t('dDDM'), check: t('dCheck') }[it.d];
  const w = it.w === 'yes' || it.w === 'ready' ? W.yes[it.w === 'ready' ? 1 : 0] : null;
  view.innerHTML = field(esc(L(it.n)), '', art(it.a), `<div class="verdict ${L(it.b).length > 9 ? 'long' : ''}">${esc(L(it.b))}</div><p class="lead">${esc(L(it.f))}</p>`, 'f-' + kind(it)).replace('<h1>', `<a class="back" href="#/check">${t('back')}</a><h1>`) + `
    <div class="in two"><section>
      <dl class="facts"><dt>${t('where')}</dt><dd><a href="#/fridge/${it.z}">${esc(L(Z[it.z].n))}</a></dd>
        <dt>${t('freezer')}</dt><dd>${esc(L(it.fz))}</dd>
        ${wash ? `<dt>${t('washQ')}</dt><dd>${wash}</dd>` : ''}${date ? `<dt>${t('date')}</dt><dd>${date}</dd>` : ''}</dl>
      ${it.x ? `<p class="note">${esc(L(it.x))}</p>` : ''}<p class="muted">${t('doubt')}</p></section>
    <section><h2>${t('why')}</h2><div class="rules">${it.r.map(rule).join('')}${w ? `<div class="rule"><h3>${esc(L(w.n))}</h3><p>${esc(L(w.x))}</p>${srcLine(w.s)}</div>` : ''}</div></section></div>`;
}

// ---------- Wash ----------
function wash() {
  const arts = { yes: ['apple', 'salad', '', ''], no: ['chicken', 'shell', 'salad'] };
  const list = k => `<section class="wash ${k}"><h2>${t(k === 'yes' ? 'washYes' : 'washNo')}</h2>${W[k].map((w, i) => `<div class="wi">${arts[k][i] ? art(arts[k][i]) : ''}<div><h3>${esc(L(w.n))}</h3><p>${esc(L(w.x))}</p>${srcLine(w.s)}</div></div>`).join('')}</section>`;
  view.innerHTML = field(t('washT'), t('washL'), art('tomato'), checkTabs('wash')) + `<div class="in"><div class="two">${list('yes')}${list('no')}</div><p class="note">${esc(L(W.note))} ${srcLine(['wash'])}</p></div>`;
}

// ---------- More: community, sources, about ----------
const M = {
  near: ['The closest answers', 'Les réponses les plus proches'],
  proj: ['The project', 'Le projet'], moto: 'Cook smart. Waste zero. Feed each other.',
  motoF: ['', 'Cuisiner malin, ne rien jeter, partager.'],
  proL: ['The LastCrumb is made by students, for students: eat well on a small budget, throw nothing away, and share. The app is free, with no ads and no account.', 'The LastCrumb est fait par des étudiants, pour des étudiants : bien manger avec un petit budget, ne rien jeter, et partager. L’appli est gratuite, sans pub ni compte.'],
  shr: ['Share the app', 'Partager l’appli'], shrT: ['What to cook with what you have, how long leftovers keep, and the €1 meal near you. Free, no account:', 'Quoi cuisiner avec ce que tu as, combien de temps garder tes restes, et le repas à 1 € près de toi. Gratuit, sans compte :'],
  evT: ['Workshops and food drive', 'Ateliers et collecte'], evL: ['Both are being prepared. No date and no place yet: they will appear here.', 'Les deux sont en préparation. Pas encore de date ni de lieu : ils s’afficheront ici.'],
  giveT: ['Give food now', 'Donner dès maintenant'], giveN: ['Our food drive is not open yet. Meanwhile, HopHopFood lets you give food to a neighbour and shows the shared pantries around you.', 'Notre collecte n’est pas encore ouverte. En attendant, HopHopFood permet de donner à un voisin et montre les garde-manger solidaires autour de toi.'], giveB: ['See HopHopFood', 'Voir HopHopFood'], askB: ['I need food', 'J’ai besoin d’aide pour manger'], what: ['What to give', 'Quoi donner'],
  cats: ['Categories', 'Catégories'], title: ['Everything else', 'Tout le reste'], w1: ['What you eat, and simple ways to improve it. Optional, no reminders.', 'Ce que tu manges, et comment l’améliorer simplement. Facultatif, sans rappel.'], w2: ['Search a food or a leftover, with the official source.', 'Cherche un aliment ou un reste, avec la source officielle.'], w3: ['What to rinse, and what never to rinse.', 'Ce qu’on rince, et ce qu’on ne rince jamais.'],
  w4: ['Calories, protein, carbohydrates, fat and fibre.', 'Calories, protéines, glucides, lipides et fibres.'], w4t: ['What’s inside?', 'Il y a quoi dedans ?'],
  data: ['Your data', 'Tes données'], dataL: ['Everything is on this phone. Save a copy before changing phones.', 'Tout est sur ce téléphone. Garde une copie avant d’en changer.'], exp: ['Save a copy', 'Faire une copie'], imp: ['Restore', 'Restaurer'], impOk: ['Restored', 'Restauré'], impNo: ['This file is not a LastCrumb copy.', 'Ce fichier n’est pas une copie LastCrumb.'], impQ: ['Replace what is on this phone with this copy?', 'Remplacer ce qu’il y a sur ce téléphone par cette copie ?'],
};
const x = k => L(M[k]), APP = 'https://amine-ouqlani.github.io/LastCrumb/';
const KEYS = ['lang', 'track', 'saved', 'log', 'mine', 'recent', 'me', 'shop', 'ing', 'f', 'fav', 'plan', 'ru', 'cold', 'people', 'pot', 'hidek', 'frz', 'prep', 'done'];
function more() {
  const big = (h, a, ti, tx, c) => `<a class="door ${c}" href="#/${h}">${art(a)}<span><b>${ti}</b><span>${tx}</span></span></a>`;
  view.innerHTML = field(x('title'), '', art('bag')) + `<div class="in">
    <div class="doors">${big('week', 'salad', t('week'), x('w1'), 'd1')}${big('cook/food', 'carrot', x('w4t'), x('w4'), 'd4')}${big('check', 'egg', t('stillgood'), x('w2'), 'd2')}${big('wash', 'tomato', t('washit'), x('w3'), 'd3')}</div>
    ${EV.some(e => e.l) ? `<h2>${t('moreT')}</h2><div class="two">${EV.filter(e => e.l).map(e => `<div class="event"><h3>${esc(L(e.t))}</h3><p>${esc(L(e.p))}</p><p class="muted">${esc(L(e.w))}</p><a class="btn" href="${esc(e.l)}" target="_blank" rel="noopener">${t('signup')}</a></div>`).join('')}</div>` : ''}
    <section class="proj"><div><h2>${x('proj')}</h2><p class="moto" lang="en">${x('moto')}</p>${x('motoF') ? `<p><b>${x('motoF')}</b></p>` : ''}<p>${x('proL')}</p><div class="acts"><button class="btn" id="shr">${x('shr')}</button></div></div>
      <div><h3>${x('evT')}</h3>${EV.some(e => !e.l) ? `<p>${x('evL')}</p><ul>${EV.filter(e => !e.l).map(e => `<li><b>${esc(L(e.t))}</b><span>${esc(L(e.p))}</span></li>`).join('')}</ul>` : ''}
      <h3>${x('giveT')}</h3><p>${x('giveN')}</p><p>${x('what')}${col()} ${t('giveL')}</p><div class="acts"><a class="btn ghost" href="#/deals/waste">${x('giveB')}</a><a class="link" href="#/deals/aid">${x('askB')}</a></div></div></section>
    <section><h2>${x('data')}</h2><p>${x('dataL')}</p><div class="acts"><button class="btn ghost" id="exp">${x('exp')}</button><label class="btn ghost">${x('imp')}<input type="file" id="imp" accept="application/json,.json" class="vh"></label></div></section>
    <details class="method"><summary>${t('sources')}</summary><p class="muted">${t('sourcesL')}</p>
    <ul class="srcs">${Object.values(S).map(s => `<li><a href="${s.u}" target="_blank" rel="noopener">${esc(french(s.n))}</a> <span class="tag">${t(['consumer', 'official', 'study'][s.o])}</span>${s.v === 'cited' ? ` <span class="tag warn">${t('toCheck')}</span>` : ''}</li>`).join('')}</ul></details>
    <h2>${t('about')}</h2><p class="read">${t('aboutL')}</p></div>`;
  $('#shr').onclick = () => share('The LastCrumb', `${x('shrT')} ${APP}`);
  $('#exp').onclick = () => { const o = { app: 'lastcrumb', v: 4 }; KEYS.forEach(k => { const v = store.get(k, null); if (v !== null) o[k] = v; }); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })); a.download = 'lastcrumb.json'; a.click(); };
  $('#imp').onchange = async e => { let o; try { o = JSON.parse(await e.target.files[0].text()); } catch { o = null; } e.target.value = ''; if (o?.app !== 'lastcrumb') return toast(x('impNo')); if (!confirm(x('impQ'))) return; KEYS.forEach(k => k in o ? store.set(k, o[k]) : store.del(k)); location.reload(); };
}

// ---------- router, tabs, language ----------
const ICON = {
  now: '<path d="M4 11.500L12 4l8 7.500V20H4z"/><path d="M9.500 20v-5.500h5V20"/>',
  cook: '<path d="M3 11h14v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M17 12h4M7 8c0-1.5 1.5-1.5 1.5-3.5M11 8c0-1.5 1.5-1.5 1.5-3.5"/>',
  fridge: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M5 9h14M8.5 5v2M8.5 12v4"/>',
  deals: '<path d="M3.500 12.500V4h8.500l8.500 8.500-8.500 8.500z"/><circle cx="8" cy="8.500" r="1.300"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
};
const LENS = '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>';
const routes = { now: () => today(view), check, cook: (a, b) => cook(view, a, b), week: a => week(view, a), fridge: a => fridge(view, a), deals: a => deals(view, a), more, wash };
let last = '';
function route() {
  const [name, arg, sub] = location.hash.replace(/^#\/?/, '').split('/');
  const r = routes[name] ? name : 'now', look = r === 'wash' ? 'check' : r, tab = ICON[look] ? look : 'more', same = r === 'deals' && last === 'deals'; last = r;
  $('#tabs').innerHTML = Object.keys(ICON).map(k => `<a href="#/${k}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><span>${t(k)}</span></a>`).join('');
  document.documentElement.lang = lang; document.title = L(['The LastCrumb: what’s for dinner tonight?', 'The LastCrumb : on mange quoi ce soir ?']); document.body.dataset.v = look; delete document.body.dataset.fam; stopTick();
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('dialog[open]')?.close(); noUndo();
  cart(); if (r === 'cook' && arg === 'list') $('#cart').setAttribute('aria-current', 'page'); else $('#cart').removeAttribute('aria-current');
  routes[r](arg, sub);
  // Undo: the same page, drawn again at the same height.
  page.redo = () => { const y = scrollY; stopTick(); routes[r](arg, sub); cart(); scrollTo(0, y); land('#view h1'); };
  view.focus({ preventScroll: true }); if (!same) window.scrollTo(0, 0);
  const th = getComputedStyle(document.body).getPropertyValue('--f').trim(); if (th) $('meta[name=theme-color]').content = th;
}
// The skip link moves the keyboard, not the address: « #view » is not a page.
$('.skip').onclick = e => { e.preventDefault(); view.focus(); view.scrollIntoView({ block: 'start' }); };
$('.lang').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.lang !== lang) { setLang(b.dataset.lang); route(); } };
// Going into a recipe, the picture you touched grows into the page, and shrinks back when you leave. Older browsers just change page.
let tap = null, here = location.hash; const at = {};
document.addEventListener('click', e => { tap = e.target.closest?.('a[href^="#/cook/"]')?.querySelector('.dish:only-of-type') || null; }, true);
addEventListener('hashchange', () => {
  const was = here, open = $('.dscene .dish'), from = tap || open; here = location.hash; tap = null; if (!open) at[was] = scrollY;
  const go = () => { route(); if (open && at[here]) scrollTo(0, at[here]); };
  if (!from || !document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return go();
  from.style.viewTransitionName = 'dish'; let to;
  const vt = document.startViewTransition(async () => {
    from.style.viewTransitionName = ''; go(); to = $('.dscene .dish') || $(`a[href="${was}"] .dish`);
    if (to) { to.style.viewTransitionName = 'dish'; await to.decode().catch(() => {}); }
  });
  vt.ready.catch(() => {}); vt.finished.catch(() => {}).then(() => { if (to) to.style.viewTransitionName = ''; });
});
route();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
