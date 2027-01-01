// The LastCrumb – My week: meal journal, results, profile. Everything stays in localStorage.
import { REC } from './data.js';
import { F, D, DC } from './food.js';
import { parts, macro } from './portion.js';
import { live } from './fridge.js';
import { SIZE, SLOTS, ymd, addDays, weekOf, parse, meals, daySum, count, plate, isVeg, week as results, ideas, similar } from './nutri.js';
import { $, store, lang, L, esc, norm, num, t, col, srcLine, toast, seg, field, art, dish, plateSvg, PLATE, sheet, head, loc, both } from './ui.js';

// Recipes can be logged like any dish: one portion, with the real amounts of the recipe.
const RP = REC.map((r, i) => ({ ...r, p: parts(i), k: '' }));
const REC_D = Object.fromEntries(RP.map((r, i) => ['r' + i, { ...r, c: 'rec' }]));
const pic = (id, x) => /^r\d+$/.test(id) ? dish(+id.slice(1)) : art(x.a);   // our recipes have their own picture
const dishes = () => ({ ...D, ...REC_D, ...store.get('mine', {}) });
const getLog = () => store.get('log', {});
const today = () => ymd(new Date());
let cur = today(), now0 = cur;
// A new day while the page was open: the journal goes to it, unless another day had been chosen.
export const newDay = () => { const d = today(); if (d === now0) return; if (cur === now0) cur = d; now0 = d; };

function put(day, fn) { const log = getLog(); const d = log[day] ||= {}; fn(d); if (!SLOTS.some(s => d[s]?.length)) delete log[day]; store.set('log', log); }
const remember = id => store.set('recent', [id, ...store.get('recent', []).filter(x => x !== id)].slice(0, 12));
const addMeal = (day, slot, id) => { put(day, d => { (d[slot] ||= []).push({ d: id, q: 'n' }); }); remember(id); };
export function logRecipe(i) {
  const h = new Date().getHours(), slot = h < 11 ? 'b' : h < 17 ? 'l' : 'd';
  addMeal(today(), slot, 'r' + i); cur = today(); toast(`${t('addedTo')} (${t('s' + slot).toLowerCase()})`);
}

const views = { '': journal, result, me };
export function week(view, arg = '') { (views[arg] || journal)(view); }
const tabs = k => `<div class="seg links">${[['', 'journal'], ['result', 'result'], ['me', 'me']].map(([a, n]) => `<a href="#/week${a && '/' + a}" ${a === k ? 'aria-current="page"' : ''}>${t(n)}</a>`).join('')}</div>`;
const wname = days => { const o = { day: 'numeric', month: 'short' }; return days.includes(today()) ? t('thisW') : `${parse(days[0]).toLocaleDateString(loc(), o)} – ${parse(days[6]).toLocaleDateString(loc(), o)}`; };
const nav = days => `<div class="wnav"><button class="rnd" data-w="-7" aria-label="${t('prevW')}">‹</button><b>${wname(days)}</b><button class="rnd" data-w="7" aria-label="${t('nextW')}" ${days[6] >= today() ? 'disabled' : ''}>›</button></div>`;
const wireNav = go => { $('.wnav').onclick = e => { const b = e.target.closest('[data-w]'); if (b) { cur = addDays(cur, +b.dataset.w); if (cur > today()) cur = today(); go(); } }; };
const legend = w => { const s = w.reduce((a, b) => a + b, 0); return s ? `<ul class="legend">${w.map((v, i) => `<li${v ? '' : ' class="nil"'}><i style="background:${PLATE[i]}"></i>${t('p' + i)}</li>`).join('')}</ul>` : ''; };
const FORK = '<svg class="cut" viewBox="0 0 20 100" aria-hidden="true"><path d="M4 6v22c0 5 3 7 4 8l-1 54a3 3 0 0 0 6 0l-1-54c1-1 4-3 4-8V6h-3v20h-2V6H9v20H7V6z" fill="currentColor"/></svg>';
const KNIFE = '<svg class="cut" viewBox="0 0 20 100" aria-hidden="true"><path d="M8 6c6 6 7 22 6 44h-2l1 40a3 3 0 0 1-6 0z" fill="currentColor"/></svg>';
const big = w => `<div class="table">${FORK}${plateSvg(w)}${KNIFE}</div>`;

// ---------- journal ----------
function journal(view) {
  newDay(); live(() => again());
  const all = dishes(), log = getLog(), days = weekOf(cur), now = today(), day = log[cur];
  const w = plate(daySum(day, all)), prev = log[addDays(cur, -1)];
  const strip = `<div class="strip" role="group" aria-label="${esc(t('week'))}">${days.map(k => { const d = parse(k); return `<button data-d="${k}" aria-pressed="${k === cur}" ${k > now ? 'disabled' : ''} aria-label="${d.toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' })}">${plateSvg(plate(daySum(log[k], all)))}<span>${d.toLocaleDateString(loc(), { weekday: 'short' }).replace('.', '')}</span>${log[k]?.ok ? '<i class="tick">✓</i>' : ''}</button>`; }).join('')}</div>`;
  const row = (s, m, i) => { const x = all[m.d]; if (!x) return ''; return `<li>${pic(m.d, x)}<span class="nm"><b>${esc(L(x.n))}</b>
    <span class="seg mini" role="group" aria-label="${t('sizes')}" data-s="${s}" data-i="${i}">${['s', 'n', 'l'].map(q => `<button type="button" data-q="${q}" aria-pressed="${m.q === q}">${t('z' + q)}</button>`).join('')}</span></span>
    <button class="x" data-del="${s}" data-i="${i}" aria-label="${t('del')}${col()} ${esc(L(x.n))}">×</button></li>`; };
  view.innerHTML = field(t('week'), Object.keys(log).length ? '' : t('weekL'), big(w) + legend(w), `${tabs('')}${nav(days)}${strip}`, 'f-week') + `
    <div class="in"><h2 class="dayname">${parse(cur).toLocaleDateString(loc(), { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
    <div class="slots">${SLOTS.map(s => `<section class="slot"><header><h3>${t('s' + s)}</h3><button class="btn sm" data-add="${s}">+ ${t('add')}</button></header>${day?.[s]?.length ? `<ul class="meals">${day[s].map((m, i) => row(s, m, i)).join('')}</ul>` : ''}</section>`).join('')}</div>
    ${!day && prev ? `<button class="btn ghost" id="copy">${t('copyY')}</button>` : ''}
    ${day ? `<label class="okday"><input type="checkbox" id="ok" ${day.ok ? 'checked' : ''}><span><b>${t('okDay')}</b><br>${t('okDayL')}</span></label>` : ''}</div>`;
  const again = () => { const y = scrollY; journal(view); scrollTo(0, y); };
  wireNav(() => journal(view));
  $('.strip').onclick = e => { const b = e.target.closest('button'); if (b) { cur = b.dataset.d; again(); $('.strip [aria-pressed=true]').focus({ preventScroll: true }); } };
  $('.slots').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.add) return picker(b.dataset.add, again);
    if (b.dataset.del) put(cur, d => d[b.dataset.del].splice(+b.dataset.i, 1));
    else if (b.dataset.q) { const p = b.parentNode.dataset; put(cur, d => { d[p.s][+p.i].q = b.dataset.q; }); }
    again();
  };
  if ($('#copy')) $('#copy').onclick = () => { put(cur, d => { SLOTS.forEach(s => { if (prev[s]) d[s] = prev[s].map(m => ({ ...m })); }); }); again(); };
  if ($('#ok')) $('#ok').onchange = e => { put(cur, d => { d.ok = e.target.checked ? 1 : 0; }); again(); };
}

// ---------- dish picker and composer ----------
function picker(slot, done) {
  const all = dishes(), mine = store.get('mine', {}), rec = store.get('recent', []).filter(x => all[x]), me = store.get('me', {});
  let c = slot === 'b' ? 'mo' : slot === 's' ? 'en' : 'pl';
  const cats = [...(rec.length ? [['recent', t('recent')]] : []), ...Object.entries(DC).map(([k, n]) => [k, L(n)]), ['rec', t('recipes')], ...(Object.keys(mine).length ? [['mine', t('mine')]] : [])];
  const d = sheet(`${head(`${t('addDish')}, ${t('s' + slot).toLowerCase()}`)}
    <div class="search"><input type="search" id="dq" placeholder="${esc(t('findDish'))}" aria-label="${esc(t('addDish'))}" autocomplete="off"></div>
    <div class="row" id="dc" role="group" aria-label="${t('menu')}">${cats.map(([k, n]) => `<button class="chip" data-c="${k}" aria-pressed="${k === c}">${esc(n)}</button>`).join('')}</div>
    <div class="grid" id="dg" aria-live="polite"></div><button class="btn ghost" id="dn">${t('compose')}</button>`);
  const draw = () => {
    const q = norm($('#dq').value.trim()).split(/\s+/).filter(Boolean);
    const ids = q.length ? Object.keys(all).filter(k => { const s = norm((Array.isArray(all[k].n) ? both(all[k].n) : all[k].n) + ' ' + (all[k].k || '')); return q.every(w => s.includes(w)); }) : c === 'recent' ? rec : c === 'mine' ? Object.keys(mine) : Object.keys(all).filter(k => all[k].c === c);
    const list = me.veg ? [...ids.filter(k => isVeg(all[k])), ...ids.filter(k => !isVeg(all[k]))] : ids;
    $('#dg').innerHTML = list.length ? list.map(k => `<button class="tile c-${all[k].c}" data-id="${k}">${pic(k, all[k])}<b>${esc(L(all[k].n))}</b></button>`).join('') : `<p class="empty">${t('noDish')}</p>`;
    $('#dc').querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', !q.length && b.dataset.c === c));
  };
  $('#dq').oninput = draw;
  $('#dc').onclick = e => { const b = e.target.closest('.chip'); if (b) { c = b.dataset.c; $('#dq').value = ''; draw(); } };
  $('#dg').onclick = e => { const b = e.target.closest('[data-id]'); if (b) { addMeal(cur, slot, b.dataset.id); d.close(); done(); toast(t('added')); } };
  $('#dn').onclick = () => composer(slot, $('#dq').value.trim(), done);
  draw();
}
const GR = [['gst', 'sw'], ['gpr', 'lmcaioet'], ['gvg', 'vf'], ['gda', 'd'], ['got', 'nx']];
const LOOK = { pasta: 'pasta', wpasta: 'pasta', gnocchi: 'pasta', noodles: 'noodles', rice: 'rice', wrice: 'rice', semolina: 'couscous', bread: 'sandwich', wbread: 'sandwich', softbread: 'sandwich', pita: 'wrap', wrapb: 'wrap', mash: 'mash', potato: 'mash', fries: 'fries', cereal: 'cereal', oats: 'cereal', muesli: 'cereal', soup: 'soup', lentils: 'lentils', redlentil: 'lentils', egg: 'egg', salad: 'salad', chicken: 'chicken', salmon: 'fish', whitefish: 'fish', yogurt: 'yogurt' };
function composer(slot, name, done) {
  const sel = new Set();
  const d = sheet(`${head(t('compose'))}<p class="muted">${t('composeL')}</p>
    <form id="cf"><label class="lab">${t('dishName')}<input id="cn" maxlength="40" value="${esc(name)}" autocomplete="off"></label>
    ${GR.map(([k, g]) => `<h3>${t(k)}</h3><div class="row wrap">${Object.entries(F).filter(([id, f]) => f[5] && (id === 'shrimp' ? k === 'gpr' : g.includes(f[3]))).map(([id, f]) => `<button type="button" class="chip" data-f="${id}" aria-pressed="false">${esc(L([f[5], f[6]]))}</button>`).join('')}</div>`).join('')}
    <button class="btn stick">${t('save')}</button></form>`);
  $('#cf').onclick = e => { const b = e.target.closest('[data-f]'); if (!b) return; const f = b.dataset.f; sel.has(f) ? sel.delete(f) : sel.add(f); b.setAttribute('aria-pressed', sel.has(f)); };
  $('#cf').onsubmit = e => {
    e.preventDefault(); const n = $('#cn').value.trim();
    if (!n || !sel.size) return toast(t('needParts'));
    const p = [...sel].map(f => [f, F[f][4]]), id = 'u' + Date.now(), mine = store.get('mine', {});
    mine[id] = { n: [n, n], k: '', c: 'mine', a: LOOK[p.map(([f]) => f).find(f => LOOK[f])] || 'pot', p, ...(sel.has('soup') && { g: { v: 150 } }) };
    store.set('mine', mine); addMeal(cur, slot, id); d.close(); done(); toast(t('added'));
  };
}

// ---------- results ----------
const GAIN = {
  fv: [g => g.fv / 80, ['portions of veg or fruit', 'portions de légumes ou fruits']], leg: [g => g.l >= 60 && 1, ['meal with pulses', 'repas avec des légumes secs']],
  fish: [g => g.i + g.o && 1, ['meal with fish', 'repas avec du poisson']], nuts: [g => g.n / 30, ['handful of nuts', 'poignée de noix']],
  dairy: [g => g.dy, ['dairy portion', 'portion laitière']], prot: [g => Math.round(g.prot), ['g of protein', 'g de protéines']],
};
const gain = x => { const r = GAIN[x.gap], v = r && r[0](x.gain); return v ? `<span class="gain">+${num(v)} ${L(r[1])}</span>` : ''; };
const FIT = { leg: r => r.l >= 60, fish: r => r.i + r.o >= 50, fv: r => r.fv >= 200, prot: r => r.prot >= 25 };
function recipeFor(gap, me, skip) {
  if (!FIT[gap]) return -1;
  const l = RP.map((r, i) => i).filter(i => !skip.has(i) && !RP[i].sweet && (!me.veg || RP[i].veg) && FIT[gap](count(RP[i].p)));
  return l.length ? l[Math.floor(Date.now() / 6048e5) % l.length] : -1;   // another one each week
}
function meter(m) {
  if (m.max) {
    const top = Math.max(m.target * 1.4, m.v * 1.05), lim = 100 * m.target / top;
    return `<span class="lim" aria-hidden="true"><i class="${m.st}" style="width:${100 * m.v / top}%"></i><u style="left:${lim}%"></u></span>`;
  }
  return `<span class="pips" aria-hidden="true">${Array.from({ length: m.target }, (_, i) => `<i><b style="width:${100 * Math.max(0, Math.min(1, m.v - i))}%"></b></i>`).join('')}</span>`;
}
function result(view) {
  const all = dishes(), log = getLog(), days = weekOf(cur), me = store.get('me', {}), r = results(log, all, me, days, today());
  const idea = ideas(log, all, me, days, r), hideK = store.get('hidek', false);
  const reached = r.marks.filter(m => m.st === 'ok').length;
  if (!r.logged) {
    view.innerHTML = field(t('resNone'), t('resNoneL'), big([0, 0, 0, 0]), `${tabs('result')}${nav(days)}<a class="btn light" href="#/week">${t('goLog')}</a>`, 'f-week');
    return wireNav(() => result(view));
  }
  const w = plate(r.all), title = reached > 1 ? t('resN', reached) : reached ? t('resOne') : t('resIdeas');
  const used = new Set(), sym = { ok: '✓', low: '–', over: '!', wait: '…' };
  const card = x => { const dish = all[x.id], ri = recipeFor(x.gap, me, used); if (ri >= 0) used.add(ri);
    return `<article class="idea">${pic(x.id, dish)}<div><h3>${esc(L(dish.n))}</h3><p>${esc(L(x.up.t))}</p>${gain(x)}${ri >= 0 ? `<a href="#/cook/${ri}">${t('recipeFor')}${col()} ${esc(L(REC[ri].n))}</a>` : ''}</div></article>`; };
  const unit = (m, v) => t('u' + m.id, v), goal = m => t(m.max ? 'maxi' : 'goal');
  const amount = m => { const v = +m.v.toFixed(m.target > 20 ? 0 : 1); return m.st === 'wait' && m.per === 'day' ? `${goal(m)[0].toUpperCase()}${goal(m).slice(1)}${col()} ${m.target} ${unit(m, m.target)}` : `${num(v)} ${unit(m, v)}, ${goal(m)}${col()} ${m.target}${m.target > 20 ? '\u00a0g' : ''}`; };
  const mark = m => `<li class="mark"><div class="mh"><b>${t('m' + m.id)}</b><span class="st ${m.st}"><i>${sym[m.st]}</i>${t(m.st === 'ok' && m.max ? 'okmax' : m.st)}</span></div>
    <div class="mv">${meter(m)}<span>${amount(m)}</span></div>${m.id === 'fish' && !m.oily ? `<p class="fine">${t('oily')}</p>` : ''}${srcLine([m.src])}</li>`;
  view.innerHTML = field(title, r.full ? t(r.full === 1 ? 'resDay' : 'resDays', r.full) : t('resTick'), big(w) + legend(w), `${tabs('result')}${nav(days)}`, 'f-week') + `<div class="in">
    <h2>${t('ideasT')}</h2>${idea.list.length ? `<div class="ideas">${idea.list.map(card).join('')}</div>` : `<p class="empty">${t('noIdeas')}</p>`}
    ${r.marks.length ? `<h2>${t('marksT')}</h2><p class="muted">${t('marksL')}</p><ul class="marks">${r.marks.map(mark).join('')}</ul>` : ''}
    <h2>${t('needT')}</h2>${needBlock(r, hideK)}${macros(log, all, days)}
    ${taste(idea, all, me)}
    <details class="method"><summary>${t('method')}</summary>${[1, 2, 3, 4].map(i => `<p>${t('method' + i)}</p>`).join('')}${srcLine(['ciqual', 'mifflin', 'fao', 'prot'])}</details></div>`;
  wireNav(() => result(view));
  if ($('#hk')) $('#hk').onclick = () => { store.set('hidek', !hideK); const y = scrollY; result(view); scrollTo(0, y); };
}
// Carbohydrates, fat and fibre on the days fully logged: plain numbers, no target and no verdict.
function macros(log, all, days) {
  const full = days.filter(d => log[d]?.ok && meals(log[d]).length), s = { c: 0, f: 0, b: 0 };
  full.forEach(d => meals(log[d]).forEach(m => { if (all[m.d]) { const z = macro(all[m.d].p); for (const k in s) s[k] += z[k] * (SIZE[m.q] || 1); } }));
  return full.length ? `<p class="macl"><b>${L(['Also, on average', 'Et aussi, en moyenne'])}${col()}</b> ${[['c', ['carbohydrates', 'de glucides']], ['f', ['fat', 'de lipides']], ['b', ['fibre', 'de fibres']]].map(([k, n]) => `${num(s[k] / full.length, 0)}\u00a0g ${L(n)}`).join(', ')} ${t('perDay')}. <a href="#/cook/food">${L(['What’s inside?', 'Il y a quoi dedans ?'])}</a></p>` : '';
}
function needBlock(r, hideK) {
  if (r.why) return `<div class="ask"><p>${t({ none: 'whyNone', minor: 'whyMinor', senior: 'whySenior' }[r.why])}</p>${r.why === 'none' ? `<a class="btn" href="#/week/me">${t('fillMe')}</a>` : ''}</div>`;
  const e = r.energy, p = r.prot, top = Math.max(e.hi * 1.25, e.v * 1.08), pc = v => (100 * v / top).toFixed(1) + '%';
  return `<div class="needs"><section><h3>${t('energyT')}</h3><p class="say">${t('e_' + e.st)}</p>
      <div class="range" aria-hidden="true"><u style="left:${pc(e.lo)};width:${pc(e.hi - e.lo)}"></u>${e.st === 'wait' ? '' : `<i style="left:${pc(e.v)}"></i>`}</div>
      ${hideK ? '' : `<p class="fine"><b>${t('yourRange')}${col()}</b> ${num(e.lo, 0)}–${num(e.hi, 0)} kcal ${t('perDay')}${e.st === 'wait' ? '' : `<br><b>${t('youAte')}${col()}</b> ≈ ${num(Math.round(e.v / 50) * 50, 0)} kcal ${t('perDay')}`}</p>`}
      <button class="link" id="hk">${t(hideK ? 'showK' : 'hideK')}</button></section>
    <section><h3>${t('protT')}</h3><p class="say">${t('p_' + p.st)}</p>${p.st === 'care' ? '' : `<div class="lim big" aria-hidden="true"><i class="ok" style="width:${p.st === 'wait' ? 0 : Math.min(100, 72 * p.v / p.target)}%"></i><u style="left:72%"></u></div>`}
      <p class="fine"><b>${t('pRef')}${col()}</b> ${p.target} g ${t('perDay')}${p.st === 'wait' ? '' : `<br><b>${t('youAte')}${col()}</b> ≈ ${num(p.v, 0)} g ${t('perDay')}`}</p></section>${e.low ? `<p class="note">${t('careLow')}</p>` : ''}</div>`;
}
function taste(idea, all, me) {
  const rep = Object.fromEntries(idea.repeat.map(x => [x.id, x.n]));
  const list = [...new Set([...Object.keys(rep), ...idea.eaten])].filter(id => all[id].w || rep[id]).slice(0, 4);
  if (!list.length) return '';
  return `<h2>${t('tasteT')}</h2><ul class="taste">${list.map(id => { const x = all[id], i = rep[id] ? similar(x, RP.map(r => !me.veg || r.veg ? r : { p: [] })) : -1;
    return `<li>${pic(id, x)}<div><h3>${esc(L(x.n))}${rep[id] ? ` <span class="tag">${t('repeatN', rep[id])}</span>` : ''}</h3>${x.w ? `<p>${esc(L(x.w))}</p>` : ''}${i >= 0 && 'r' + i !== id ? `<p>${t('tryThis')} <a href="#/cook/${i}">${esc(L(REC[i].n))}</a></p>` : ''}</div></li>`; }).join('')}</ul>`;
}

// ---------- profile ----------
function me(view) {
  const m = store.get('me', {});
  view.innerHTML = field(t('meT'), t('meL'), art('apple'), tabs('me'), 'f-week') + `<div class="in"><form class="prof" id="pf" novalidate>
    <div class="form"><label>${t('age')}<input id="pa" type="number" inputmode="numeric" min="12" max="99" value="${m.age ?? ''}"></label>
    <label>${t('cm')}<input id="pc" type="number" inputmode="numeric" min="120" max="220" value="${m.cm ?? ''}"></label>
    <label>${t('kg')}<input id="pk" type="number" inputmode="decimal" step="0.5" min="30" max="250" value="${m.kg ?? ''}"></label></div>
    <h2 class="h3">${t('sex')}</h2>${seg('sex', [['f', t('sexf')], ['m', t('sexm')], ['x', t('sexx')]], m.sex || 'x', t('sex'))}<p class="fine">${t('sexL')}</p>
    <h2 class="h3">${t('act')}</h2>${seg('act', [['l', t('actl')], ['m', t('actm')], ['h', t('acth')]], m.act || 'l', t('act'))}<p class="fine">${t('actL')}</p>
    <label class="toggle"><input type="checkbox" id="pv" ${m.veg ? 'checked' : ''}>${t('vegMe')}</label>
    <button class="btn">${t('saveMe')}</button></form>
    <p class="muted read">${t('method4')}</p><button class="btn ghost" id="er">${t('erase')}</button></div>`;
  view.querySelectorAll('.prof .seg').forEach(s => { s.onclick = e => { const b = e.target.closest('button'); if (b) s.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
  const pick = k => $(`[data-seg=${k}] [aria-pressed=true]`).dataset.v, val = id => +$(id).value.replace(',', '.') || 0;
  $('#pf').onsubmit = e => {
    e.preventDefault(); const age = val('#pa'), cm = val('#pc'), kg = val('#pk'), veg = $('#pv').checked ? 1 : 0;
    const blank = !age && !cm && !kg, bad = (age && (age < 12 || age > 99)) || (cm && (cm < 120 || cm > 220)) || (kg && (kg < 30 || kg > 250));
    if (bad || !blank && !(age && (age < 18 || cm && kg))) return toast(t('badMe'));
    store.set('me', { ...(age && { age }), ...(cm && { cm }), ...(kg && { kg }), sex: pick('sex'), act: pick('act'), veg }); toast(t('saved')); location.hash = '#/week/result';
  };
  $('#er').onclick = () => { if (confirm(t('eraseQ'))) { ['log', 'me', 'mine', 'recent', 'hidek'].forEach(store.del); me(view); toast(t('erased')); } };
}
