// The LastCrumb – pocket web guide. No framework, no server, no tracking. FR / EN.
import { S, Z, W, C, I, ING, REC, EV } from './data.js';
import { $, store, lang, setLang, L, esc, norm, t, col, srcLine, rule, toast, seg, field, art } from './ui.js';
import { ART } from './art.js';
import { D } from './food.js';
import { ymd, addDays, daysBetween, parse } from './nutri.js';
import { week, logRecipe } from './week.js';

const view = $('#view');
const kind = it => it.d === 'dlc' ? 'k-dlc' : /h$/.test(it.b[0]) ? 'k-soon' : /day/.test(it.b[0]) ? 'k-ok' : 'k-info';
const euro = c => `${c.toFixed(2).replace('.', lang === 'fr' ? ',' : '.')} €`;
const checkTabs = cur => `<div class="seg links"><a href="#/check" ${cur === 'check' ? 'aria-current="page"' : ''}>${t('stillgood')}</a><a href="#/wash" ${cur === 'wash' ? 'aria-current="page"' : ''}>${t('washit')}</a></div>`;

// ---------- Check ----------
let cat = 'all', query = '';
function check(arg) {
  if (arg && I[+arg]) return item(I[+arg]);
  view.innerHTML = field(t('checkT'), t('checkL'), art('egg'), `
      <div class="search"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.check}</svg>
      <input type="search" id="q" placeholder="${esc(t('search'))}" aria-label="${esc(t('checkT'))}" autocomplete="off" value="${esc(query)}"></div>${checkTabs('check')}`) + `
    <div class="in">
    <div class="row" id="cats" role="group" aria-label="${esc(t('menu'))}">${[['all', t('all')], ...Object.entries(C).map(([k, n]) => [k, L(n)])].map(([k, n]) => `<button class="chip" data-c="${k}" aria-pressed="${cat === k}">${esc(n)}</button>`).join('')}</div>
    <div class="grid" id="grid" aria-live="polite"></div>
    <h2>${t('decoder')}</h2>
    <div class="labels">
      <div class="label dlc"><b>DLC</b><div><q>« À consommer jusqu’au »</q><p>${t('dlcBody')}</p></div></div>
      <div class="label ddm"><b>DDM</b><div><q>« À consommer de préférence avant »</q><p>${t('ddmBody')}</p></div></div>
    </div>
    <h2>${t('gold')}</h2><div class="rules three">${rule('cool')}${rule('left')}${rule('starch')}</div></div>`;
  const grid = $('#grid'), q = $('#q');
  const draw = () => {
    const words = norm(query.trim()).split(/\s+/).filter(Boolean);
    const list = I.map((it, i) => ({ it, i })).filter(({ it }) => (cat === 'all' || it.c === cat) && words.every(w => norm(it.n.join(' ') + ' ' + it.k).includes(w)));
    grid.innerHTML = list.length ? list.map(({ it, i }) => `<a class="tile c-${it.c}" href="#/check/${i}">${art(it.a)}<b>${esc(L(it.n))}</b><span class="big ${kind(it)}">${esc(L(it.b))}</span></a>`).join('')
      : `<p class="empty">${t('none')}</p>`;
  };
  q.oninput = () => { query = q.value; draw(); };
  q.onkeydown = e => { if (e.key === 'Enter') { const a = grid.querySelector('a'); if (a) location.hash = a.getAttribute('href'); } };
  $('#cats').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; cat = b.dataset.c; $('#cats').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b)); draw(); };
  draw();
}

function item(it) {
  const wash = { yes: t('wYes'), no: t('wNo'), ready: t('wReady') }[it.w];
  const date = { dlc: t('dDLC'), ddm: t('dDDM'), check: t('dCheck') }[it.d];
  const w = it.w === 'yes' || it.w === 'ready' ? W.yes[it.w === 'ready' ? 1 : 0] : null;
  view.innerHTML = field(esc(L(it.n)), '', art(it.a), `<div class="verdict">${esc(L(it.b))}</div><p class="lead">${esc(L(it.f))}</p>`, 'f-' + kind(it)).replace('<h1>', `<a class="back" href="#/check">${t('back')}</a><h1>`) + `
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

// ---------- Cook ----------
const card = (r, i, extra = '') => `<a class="rcard" href="#/cook/${i}">${art(r.a)}<span><b>${esc(L(r.n))}</b><span class="meta">${r.m} min, ≈ ${euro(r.c)}</span>${extra}</span></a>`;
function shopCard() {
  const list = store.get('shop', []);
  return `<section class="shop" id="shop"><h2>${t('shopT')}</h2>${list.length ? `<ul class="ticks">${list.map((x, i) => `<li><label><input type="checkbox" data-i="${i}" ${x.ok ? 'checked' : ''}><span>${esc(L(ING[x.k]))}</span></label></li>`).join('')}</ul>${list.some(x => x.ok) ? `<button class="btn ghost" id="shopclr">${t('shopDone')}</button>` : ''}` : `<p class="muted">${t('shopL')}</p>`}</section>`;
}
function wireShop() {
  const el = $('#shop'); if (!el) return;
  el.onchange = e => { const l = store.get('shop', []); l[+e.target.dataset.i].ok = e.target.checked; store.set('shop', l); el.outerHTML = shopCard(); wireShop(); };
  el.onclick = e => { if (e.target.id === 'shopclr') { store.set('shop', store.get('shop', []).filter(x => !x.ok)); el.outerHTML = shopCard(); wireShop(); } };
}
function cook(arg) {
  if (arg && REC[+arg]) return recipe(+arg);
  const sel = new Set(store.get('ing', []).filter(k => ING[k]));
  const f = store.get('f', { veg: false, quick: false });
  view.innerHTML = field(t('cookT'), t('cookL'), art('pasta')) + `<div class="in">
    <div class="ings" id="ings">${['s', 'p', 'v', 'd'].map(g => `<div class="ing"><span class="glabel"><i class="dot g-${g}"></i>${t('g' + g)}</span><div class="row wrap" role="group" aria-label="${esc(t('g' + g))}">${Object.entries(ING).filter(([, v]) => v[2] === g).map(([k, v]) => `<button class="chip" data-k="${k}" aria-pressed="${sel.has(k)}">${esc(L(v))}</button>`).join('')}</div></div>`).join('')}</div>
    <div class="bar"><label class="toggle"><input type="checkbox" id="fv" ${f.veg ? 'checked' : ''}>${t('veg')}</label>
      <label class="toggle"><input type="checkbox" id="fq" ${f.quick ? 'checked' : ''}>${t('quick')}</label>
      <button class="btn ghost" id="clr">${t('reset')}</button><span class="muted">${t('pantry')}</span></div>
    <div id="out" aria-live="polite"></div>${shopCard()}</div>`;
  const out = $('#out');
  const draw = () => {
    store.set('ing', [...sel]); store.set('f', f);
    const all = REC.map((r, i) => ({ r, i, have: r.i.filter(k => sel.has(k)) })).filter(o => (!f.veg || o.r.veg) && (!f.quick || o.r.m <= 10));
    const list = sel.size < 2 ? all : all.filter(o => o.have.length >= 2).sort((a, b) => (b.have.length - a.have.length) || (a.r.i.length - b.r.i.length) || a.r.c - b.r.c);
    out.innerHTML = `${sel.size < 2 ? `<p class="hint">${t('pick2')}</p>` : ''}${list.length ? `<div class="recipes">${list.map(({ r, i, have }) => {
      const miss = r.i.filter(k => !sel.has(k));
      return card(r, i, sel.size < 2 ? '' : `<span class="meta ${miss.length ? 'miss' : 'full'}">${t('have')} ${have.length}/${r.i.length}${miss.length ? `, ${t('missing')}${col()} ${miss.map(k => esc(L(ING[k]).toLowerCase())).join(', ')}` : ''}</span>`);
    }).join('')}</div><p class="muted">${t('priceNote')}</p>` : `<p class="empty">${t('noRec')}</p>`}`;
  };
  $('#ings').onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const k = b.dataset.k;
    if (sel.has(k)) sel.delete(k); else if (sel.size < 4) sel.add(k); else return toast(t('max4'));
    b.setAttribute('aria-pressed', sel.has(k)); draw();
  };
  $('#fv').onchange = e => { f.veg = e.target.checked; draw(); };
  $('#fq').onchange = e => { f.quick = e.target.checked; draw(); };
  $('#clr').onclick = () => { sel.clear(); $('#ings').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', 'false')); draw(); };
  draw(); wireShop();
}
function recipe(i) {
  const r = REC[i], sel = new Set(store.get('ing', [])), miss = r.i.filter(k => !sel.has(k)), some = miss.length < r.i.length;
  view.innerHTML = field(esc(L(r.n)), `${r.m} min, ≈ ${euro(r.c)} ${t('perPortion')}`, art(r.a), `<div class="acts"><button class="btn light" id="rw">${t('toWeek')}</button><button class="btn line" id="rl">${t('keepLeft')}</button></div>`)
    .replace('<h1>', `<a class="back" href="#/cook">${t('backCook')}</a><h1>`) + `
    <div class="in two"><section><h2>${t('ingr')}</h2><ul class="parts">${r.i.map(k => `<li><i class="dot g-${ING[k][2]}"></i>${esc(L(ING[k]))}</li>`).join('')}</ul>
      <button class="btn" id="rs">${t(some && miss.length ? 'shopAdd' : 'shopAll')}</button><p class="muted">${t('pantry')}</p></section>
    <section><h2>${t('steps')}</h2><ol class="steps">${r.s.map(s => `<li>${esc(L(s))}</li>`).join('')}</ol></section></div><div class="in">${shopCard()}</div>`;
  $('#rw').onclick = () => logRecipe(i);
  $('#rl').onclick = () => {
    const k = r.i.some(x => x === 'rice' || x === 'pasta') || r.a === 'soup' ? 'starch' : 'left', tr = store.get('track', []);
    tr.push({ t: L(r.n).slice(0, 40), k, d: ymd(new Date()), n: TYPES[k][0], a: r.a }); store.set('track', tr); toast(t('leftOk'));
  };
  $('#rs').onclick = () => {
    const l = store.get('shop', []); (some && miss.length ? miss : r.i).forEach(k => { if (!l.some(x => x.k === k && !x.ok)) l.push({ k }); });
    store.set('shop', l); $('#shop').outerHTML = shopCard(); wireShop(); toast(t('added'));
  };
  wireShop();
}

// ---------- My fridge: map + tracker ----------
const TYPES = { left: [3, 'tLeft'], starch: [2, 'tStarch'], egg: [1, 'tEgg'], open: [0, 'tOpen'] };
const guess = name => {
  const ws = norm(name).split(/[^a-z]+/).filter(w => w.length > 2);
  const hit = list => list.find(x => ws.some(w => norm(x.n.join(' ') + ' ' + x.k).split(/[^a-z]+/).includes(w)));
  return (hit(I) || hit(Object.values(D)) || { a: 'pot' }).a;
};
const at = (k, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64">${ART[k]}</svg>`;
function fridge(zoneArg) {
  let cold = store.get('cold', '?'), zone = Z[zoneArg] ? zoneArg : 'cold';
  const items = store.get('track', []);
  const render = () => {
    const today = ymd(new Date());
    const rows = items.map((x, i) => ({ ...x, i, by: addDays(x.d, x.n), a: x.a || guess(x.t) })).sort((a, b) => a.by < b.by ? -1 : 1);
    const fmt = s => parse(s).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    const left = r => { const n = daysBetween(today, r.by); return n < 0 ? [t('toss'), 'k-dlc', '!'] : n === 0 ? [t('today'), 'k-dlc', '0'] : n === 1 ? [t('tomorrow'), 'k-soon', '1'] : [t('inDays', n), 'k-ok', n]; };
    const shelf = pos => cold === pos ? 'cold' : 'mid';
    const lab = pos => cold === pos ? L(Z.cold.n).split(' (')[0] : L([pos === 'top' ? 'Top shelf' : 'Bottom shelf', pos === 'top' ? 'Étagère du haut' : 'Étagère du bas']) + (cold === '?' ? ' ?' : '');
    const shelves = [['frz', 16, 66, L(Z.frz.n) + ' ★', ['frost', 'bread']], [shelf('top'), 90, 82, lab('top'), cold === 'top' ? ['chicken', 'fish', 'ham'] : ['yogurt', 'cheese']],
      ['mid', 180, 82, L(Z.mid.n), ['pot', 'cheese', 'yogurt']], [shelf('bottom'), 270, 82, lab('bottom'), cold === 'bottom' ? ['chicken', 'fish', 'ham'] : ['stew', 'butter']], ['crisp', 360, 64, L(Z.crisp.n), ['carrot', 'veg', 'salad']]];
    // Opened fresh products belong in the coldest zone: off the map while we don't know where it is.
    const open = rows.filter(r => r.k === 'open').slice(0, 3), home = rows.filter(r => r.k !== 'open').slice(0, 3);
    const onShelf = (id, s) => id === 'cold' ? open : s === 2 ? home : [];
    const svg = `<svg class="fr" viewBox="0 0 330 446" role="group" aria-label="${esc(t('mapT'))}"><rect x="30" y="430" width="40" height="16" rx="4" fill="#1E3A2F"/><rect x="258" y="430" width="40" height="16" rx="4" fill="#1E3A2F"/><rect width="330" height="438" rx="28" fill="#FFFDF8"/>
      ${shelves.map(([id, y, h, n, a], s) => `<g class="z${id === zone ? ' on' : ''}" data-z="${id}" tabindex="0" role="button" aria-label="${esc(n)}"><rect class="zb" x="16" y="${y}" width="212" height="${h}" rx="10"/><text x="26" y="${y + 18}">${esc(n)}</text>
        ${onShelf(id, s).length ? onShelf(id, s).map((r, i) => { const [, k, b] = left(r); return at(r.a, 24 + i * 66, y + 26, 52) + `<g class="bdg ${k}"><circle cx="${74 + i * 66}" cy="${y + 34}" r="11"/><text x="${74 + i * 66}" y="${y + 39}" text-anchor="middle">${b}</text></g>`; }).join('') : a.map((k, i) => at(k, 28 + i * 64, y + (h > 70 ? 28 : 21), h > 70 ? 50 : 42)).join('')}</g>`).join('')}
      <g class="z${zone === 'door' ? ' on' : ''}" data-z="door" tabindex="0" role="button" aria-label="${esc(L(Z.door.n))}"><rect class="zb" x="238" y="16" width="76" height="408" rx="10"/><text x="276" y="36" text-anchor="middle">${esc(L(Z.door.n).split(' (')[0])}</text>${['shell', 'butter', 'milk', 'juice'].map((k, i) => at(k, 250, 58 + i * 92, 54)).join('')}</g></svg>`;
    const sv = store.get('saved', { e: 0, t: 0 });
    view.innerHTML = field(t('fridgeT'), t('mapL'), svg, `<div class="zone" aria-live="polite"><h2>${esc(L(Z[zone].n))}</h2><p>${esc(L(Z[zone].d))}</p>${zone === 'cold' && cold === '?' ? `<p>${t('coldNote')}</p>` : ''}</div>
        <div class="coldq"><h3>${t('coldQ')}</h3>${seg('cold', [['top', t('top')], ['bottom', t('bottom')], ['?', t('dunno')]], cold, t('coldQ'))}<p class="fine">${t('coldL')}</p></div>`, 'f-fridge') + `
      <div class="in"><h2>${t('trackT')}</h2><p class="muted">${t('trackL')}</p>
        ${rows.length ? `<ul class="items">${rows.map(r => { const [s, k] = left(r); return `<li>${art(r.a)}<span class="nm"><b>${esc(r.t)}</b><span class="muted">${t('eatBy')} ${fmt(r.by)}</span></span>
          <span class="left ${k}">${s}</span><span class="two-b"><button class="btn sm" data-e="${r.i}">${t('ate')}</button><button class="btn sm ghost" data-t="${r.i}">${t('threw')}</button></span></li>`; }).join('')}</ul>` : `<p class="empty">${t('emptyTrack')}</p>`}
        ${sv.e + sv.t ? `<p class="score"><b>${t('savedN', sv.e)}</b>, ${t('tossN', sv.t)}</p>` : ''}
        <form class="form" id="add">
          <label>${t('what')}<input id="tn" required maxlength="40" placeholder="${esc(t('ex'))}"></label>
          <label>${t('type')}<select id="tt">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${t(v[1])}</option>`).join('')}</select></label>
          <label>${t('made')}<input type="date" id="td" value="${today}" max="${today}" required></label>
          <label id="tdl" hidden>${t('days')}<input type="number" id="tx" min="1" max="60" value="3"></label>
          <button class="btn">${t('add')}</button></form>
        ${zone === 'frz' ? `<div class="rules">${rule('freeze')}</div>` : ''}
        <h2>${t('care')}</h2><ul class="care">${['care1', 'care2', 'care3', 'care4'].map(k => `<li>${t(k)}</li>`).join('')}</ul>${srcLine(['guide', 'fridge'])}</div>`;
    $('#tt').onchange = e => { $('#tdl').hidden = e.target.value !== 'open'; };
    $('#add').onsubmit = e => {
      e.preventDefault();
      const name = $('#tn').value.trim(); if (!name) return;
      const k = $('#tt').value, n = k === 'open' ? Math.max(1, Math.min(60, +$('#tx').value || 1)) : TYPES[k][0];
      items.push({ t: name, k, d: $('#td').value, n }); store.set('track', items); render(); toast(t('added'));
    };
    const out = (i, key) => { items.splice(i, 1); store.set('track', items); sv[key]++; store.set('saved', sv); render(); };
    view.querySelectorAll('[data-e]').forEach(b => b.onclick = () => out(+b.dataset.e, 'e'));
    view.querySelectorAll('[data-t]').forEach(b => b.onclick = () => out(+b.dataset.t, 't'));
    $('[data-seg=cold]').onclick = e => { const b = e.target.closest('button'); if (b) { cold = b.dataset.v; store.set('cold', cold); render(); } };
    const map = $('.fr'), pick = e => { const g = e.target.closest('.z'); if (g) { const i = [...map.querySelectorAll('.z')].indexOf(g); zone = g.dataset.z; render(); view.querySelectorAll('.fr .z')[i].focus({ preventScroll: true }); } };
    map.onclick = pick; map.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } };
  };
  render();
}

// ---------- More: community, sources, about ----------
function more() {
  view.innerHTML = field(t('moreT'), t('moreL'), art('bag')) + `<div class="in">
    <div class="two">${EV.map(e => `<div class="event"><h2>${esc(L(e.t))}</h2><p>${esc(L(e.p))}</p><p class="muted">${esc(L(e.w))}</p>${e.l ? `<a class="btn" href="${esc(e.l)}" target="_blank" rel="noopener">${t('signup')}</a>` : ''}</div>`).join('')}</div>
    <p class="muted">${t('sample')}</p>
    <div class="two"><section><h2>${t('give')}</h2><p>${t('giveL')}</p></section><section><h2>${t('need')}</h2><p>${t('needL')}</p></section></div>
    <h2 id="sources">${t('sources')}</h2><p class="muted">${t('sourcesL')}</p>
    <ul class="srcs">${Object.values(S).map(s => `<li><a href="${s.u}" target="_blank" rel="noopener">${esc(s.n)}</a> <span class="tag">${t(['consumer', 'official', 'study'][s.o])}</span>${s.v === 'cited' ? ` <span class="tag warn">${t('toCheck')}</span>` : ''}</li>`).join('')}</ul>
    <h2>${t('about')}</h2><p class="read">${t('aboutL')}</p></div>`;
}

// ---------- router, tabs, language ----------
const ICON = {
  check: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  cook: '<path d="M3 11h14v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M17 12h4M7 8c0-1.5 1.5-1.5 1.5-3.5M11 8c0-1.5 1.5-1.5 1.5-3.5"/>',
  week: '<circle cx="12" cy="12" r="9"/><path d="M12 12V6M12 12l5 3M12 12l-5 3"/>',
  fridge: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M5 9h14M8.5 5v2M8.5 12v4"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
};
const routes = { check, cook, week: a => week(view, a), fridge, more, wash };
function route() {
  const [name, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const r = routes[name] ? name : 'check', tab = r === 'wash' ? 'check' : r;
  $('#tabs').innerHTML = Object.keys(ICON).map(k => `<a href="#/${k}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><span>${t(k)}</span></a>`).join('');
  document.documentElement.lang = lang; document.body.dataset.v = tab;
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('dialog[open]')?.close();
  routes[r](arg);
  view.focus({ preventScroll: true }); window.scrollTo(0, 0);
}
$('.lang').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.lang !== lang) { setLang(b.dataset.lang); route(); } };
addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
