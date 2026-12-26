// The LastCrumb – my fridge: what is in it, until when, where to put it, and what to finish before leaving.
import { Z, I } from './data.js';
import { $, store, lang, L, esc, norm, t, srcLine, rule, toast, seg, field, art, loc } from './ui.js';
import { ART } from './art.js';
import { D } from './food.js';
import { ymd, addDays, daysBetween, parse } from './nutri.js';

const X = {
  addT: ['Add something', 'Ajouter quelque chose'],
  tripT: ['Going away?', 'Tu pars ?'], tripL: ['Give the day you come back: the app lists what will not wait for you.', 'Donne ton jour de retour : l’appli liste ce qui ne t’attendra pas.'],
  back: ['I’m back on', 'Je reviens le'], eat: ['Finish before you leave', 'À finir avant de partir'],
  rest: ['Not past its time before you’re back. Look again when you return:', 'Délai pas dépassé avant ton retour. À regarder de nouveau en rentrant :'], none: ['Nothing in your list runs out before then. Open the fridge for ten seconds to check what isn’t listed.', 'Rien dans ta liste n’expire d’ici là. Ouvre le frigo dix secondes pour ce qui n’y est pas noté.'],
  bad: ['Too late: throw away now', 'Délai dépassé : à jeter maintenant'],
  frzT: ['In the freezer', 'Au congélateur'], frzL: ['Take a box out the evening before, thaw it in the fridge and eat it the next day. Never refreeze it.', 'Sors la boîte la veille au soir, laisse-la décongeler au frigo et mange-la le lendemain. Ne la recongèle jamais.'], thaw: ['Move to the fridge', 'Passer au frigo'], gone: ['Remove', 'Retirer'], since: ['frozen on', 'congelé le'],
  empty: ['Your list is empty. Add what is in your fridge first.', 'Ta liste est vide. Ajoute d’abord ce qu’il y a dans ton frigo.'],
};
const x = k => L(X[k]);
let back = '';
function trip(rows) {
  const el = $('#trip'), today = ymd(new Date());
  const li = r => `<li>${art(r.a)}<span class="nm"><b>${esc(r.t)}</b><span class="muted">${t('eatBy')} ${fmt(r.by)}</span></span></li>`;
  const bad = rows.filter(r => r.by < today), go = rows.filter(r => r.by >= today && r.by < back), stay = rows.filter(r => r.by >= back);
  el.innerHTML = `<h2>${x('tripT')}</h2><p>${x('tripL')}</p><label class="lab">${x('back')}<input type="date" id="tb" min="${addDays(today, 1)}" value="${back}"></label>
    ${!back ? '' : !rows.length ? `<p class="hint">${x('empty')}</p>` : `${bad.length ? `<h3>${x('bad')}</h3><ul class="items">${bad.map(li).join('')}</ul>` : ''}${go.length ? `<h3>${x('eat')}</h3><ul class="items">${go.map(li).join('')}</ul>` : `<p class="hint">${x('none')}</p>`}${stay.length ? `<p class="muted">${x('rest')} ${stay.map(r => esc(r.t)).join(', ')}.</p>` : ''}`}`;
  $('#tb').onchange = e => { back = e.target.value; trip(rows); };
}

// ---------- My fridge: map + tracker ----------
export const TYPES = { left: [3, 'tLeft'], starch: [2, 'tStarch'], egg: [1, 'tEgg'], open: [0, 'tOpen'] };
export const guess = name => {
  const ws = norm(name).split(/[^a-z]+/).filter(w => w.length > 2);
  const hit = list => list.find(x => ws.some(w => norm(x.n.join(' ') + ' ' + x.k).split(/[^a-z]+/).includes(w)));
  return (hit(I) || hit(Object.values(D)) || { a: 'pot' }).a;
};
export const tracked = () => store.get('track', []).map((x, i) => ({ ...x, i, by: addDays(x.d, x.n), a: x.a || guess(x.t) })).sort((a, b) => a.by < b.by ? -1 : 1);
export const left = r => { const n = daysBetween(ymd(new Date()), r.by); return n < 0 ? [t('toss'), 'k-dlc', L(['Bin it', 'À jeter']), n] : n === 0 ? [L(['Tonight', 'Ce soir']), 'k-dlc', L(['Tonight', 'Ce soir']), n] : n === 1 ? [t('tomorrow'), 'k-soon', t('tomorrow'), n] : [t('inDays', n), 'k-ok', t('inDays', n), n]; };
export const track = (name, k, d, n, a, more) => { const l = store.get('track', []); l.push({ t: name.slice(0, 40), k, d, n: n || TYPES[k][0], ...(a && { a }), ...more }); store.set('track', l); };
// Boxes in the freezer wait there without a limit of ours. Out, they thaw in the fridge and are eaten the next day.
export const frozen = () => store.get('frz', []).map((r, i) => ({ ...r, i }));
export const thaw = i => { const l = store.get('frz', []), [r] = l.splice(i, 1); if (!r) return; store.set('frz', l); const d = ymd(new Date()); track(r.t, 'left', d, 1, r.a, { rec: r.rec, box: 1, on: addDays(d, 1), eve: r.eve }); };
const unfreeze = i => { const l = store.get('frz', []); l.splice(i, 1); store.set('frz', l); };
export const out = (i, key) => { const l = store.get('track', []); l.splice(i, 1); store.set('track', l); const s = store.get('saved', { e: 0, t: 0 }); s[key]++; store.set('saved', s); };
const fmt = s => parse(s).toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short' });
const at = (k, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64">${ART[k]}</svg>`;
export function fridge(view, zoneArg) {
  let cold = store.get('cold', '?'), zone = Z[zoneArg] ? zoneArg : 'cold';
  const render = () => {
    const today = ymd(new Date());
    const rows = tracked(), fz = frozen();
    const shelf = pos => cold === pos ? 'cold' : 'mid';
    const lab = pos => cold === pos ? L(Z.cold.n).split(' (')[0] : L([pos === 'top' ? 'Top shelf' : 'Bottom shelf', pos === 'top' ? 'Étagère du haut' : 'Étagère du bas']) + (cold === '?' ? (lang === 'fr' ? '\u00a0?' : '?') : '');
    const shelves = [['frz', 16, 66, L(Z.frz.n) + ' ★', ['frost', 'bread']], [shelf('top'), 90, 82, lab('top'), cold === 'top' ? ['chicken', 'fish', 'ham'] : ['yogurt', 'cheese']],
      ['mid', 180, 82, L(Z.mid.n), ['pot', 'cheese', 'yogurt']], [shelf('bottom'), 270, 82, lab('bottom'), cold === 'bottom' ? ['chicken', 'fish', 'ham'] : ['stew', 'butter']], ['crisp', 360, 64, L(Z.crisp.n), ['carrot', 'veg', 'salad']]];
    // Opened fresh products belong in the coldest zone: off the map while we don't know where it is.
    const open = rows.filter(r => r.k === 'open').slice(0, 3), home = rows.filter(r => r.k !== 'open').slice(0, 3);
    const onShelf = (id, s) => id === 'cold' ? open : s === 2 ? home : [];
    const svg = `<svg class="fr" viewBox="0 0 330 446" role="group" aria-label="${esc(t('mapT'))}"><rect x="30" y="430" width="40" height="16" rx="4" fill="#2B1238"/><rect x="258" y="430" width="40" height="16" rx="4" fill="#2B1238"/><rect width="330" height="438" rx="28" fill="#fff"/>
      ${shelves.map(([id, y, h, n, a], s) => `<g class="z${id === zone ? ' on' : ''}" data-z="${id}" tabindex="0" role="button" aria-label="${esc(n)}"><rect class="zb" x="16" y="${y}" width="212" height="${h}" rx="10"/><text x="26" y="${y + 18}">${esc(n)}</text>
        ${onShelf(id, s).length ? onShelf(id, s).map((r, i) => { const [, k, b] = left(r); return at(r.a, 35 + i * 69, y + 22, 40) + `<g class="bdg ${k}"><rect x="${22 + i * 69}" y="${y + 61}" width="66" height="18" rx="9"/><text x="${55 + i * 69}" y="${y + 74}" text-anchor="middle">${b}</text></g>`; }).join('') : a.map((k, i) => at(k, 28 + i * 64, y + (h > 70 ? 28 : 21), h > 70 ? 50 : 42)).join('')}</g>`).join('')}
      <g class="z${zone === 'door' ? ' on' : ''}" data-z="door" tabindex="0" role="button" aria-label="${esc(L(Z.door.n))}"><rect class="zb" x="238" y="16" width="76" height="408" rx="10"/><text x="276" y="36" text-anchor="middle">${esc(L(Z.door.n).split(' (')[0])}</text>${['shell', 'butter', 'milk', 'juice'].map((k, i) => at(k, 250, 58 + i * 92, 54)).join('')}</g></svg>`;
    const sv = store.get('saved', { e: 0, t: 0 });
    const map = field(t('mapT'), t('mapL'), svg, `<div class="zone" aria-live="polite"><h3>${esc(L(Z[zone].n))}</h3><p>${esc(L(Z[zone].d))}</p>${zone === 'cold' && cold === '?' ? `<p>${t('coldNote')}</p>` : ''}</div>
        <div class="coldq"><h3>${t('coldQ')}</h3>${seg('cold', [['top', t('top')], ['bottom', t('bottom')], ['?', t('dunno')]], cold, t('coldQ'))}<p class="fine">${t('coldL')}</p></div>`, 'f-fridge').replace('<h1>', '<h2>').replace('</h1>', '</h2>');
    view.innerHTML = field(t('fridgeT'), t('trackL'), art('milk'), sv.e + sv.t ? `<p class="score"><b class="num">${t('savedN', sv.e)}</b><br>${t('tossN', sv.t)}</p>` : '') + `
      <div class="in"><h2>${t('trackT')}</h2>
        ${rows.length ? `<ul class="items">${rows.map(r => { const [s, k] = left(r); return `<li>${art(r.a)}<span class="nm"><b>${esc(r.t)}</b><span class="muted">${t('eatBy')} ${fmt(r.by)}</span></span>
          <span class="left ${k}">${s}</span><span class="two-b">${r.by < today ? '' : `<button class="btn sm" data-e="${r.i}">${t('ate')}</button>`}<button class="btn sm ghost" data-t="${r.i}">${t('threw')}</button></span></li>`; }).join('')}</ul>` : `<p class="empty">${t('emptyTrack')}</p>`}
        ${fz.length ? `<h2>${x('frzT')}</h2><p>${x('frzL')}</p><ul class="items">${fz.map(r => `<li>${art(r.a || 'pot')}<span class="nm"><b>${esc(r.t)}</b><span class="muted">${x('since')} ${fmt(r.d)}</span></span><span class="two-b"><button class="btn sm" data-thaw="${r.i}">${x('thaw')}</button><button class="btn sm ghost" data-gone="${r.i}">${x('gone')}</button></span></li>`).join('')}</ul>${srcLine(['guide'])}` : ''}
        <form class="form addf" id="add"><h3>${x('addT')}</h3>
          <label>${t('what')}<input id="tn" required maxlength="40" placeholder="${esc(t('ex'))}"></label>
          <label>${t('type')}<select id="tt">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${t(v[1])}</option>`).join('')}</select></label>
          <label>${t('made')}<input type="date" id="td" value="${today}" max="${today}" required></label>
          <label id="tdl" hidden>${t('days')}<input type="number" id="tx" min="1" max="60" value="3"></label>
          <button class="btn">${t('add')}</button></form>
        <section class="trip plain" id="trip"></section></div>
      ${map}<div class="in">${zone === 'frz' ? `<div class="rules">${rule('freeze')}</div>` : ''}
        <h2>${t('care')}</h2><ul class="care">${['care1', 'care2', 'care3', 'care4'].map(k => `<li>${t(k)}</li>`).join('')}</ul>${srcLine(['guide', 'fridge'])}</div>`;
    trip(rows);
    $('#tt').onchange = e => { $('#tdl').hidden = e.target.value !== 'open'; };
    $('#add').onsubmit = e => {
      e.preventDefault();
      const name = $('#tn').value.trim(); if (!name) return;
      const k = $('#tt').value, n = k === 'open' ? Math.max(1, Math.min(60, +$('#tx').value || 1)) : TYPES[k][0];
      track(name, k, $('#td').value, n); render(); toast(t('added'));
    };
    view.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { out(+b.dataset.e, 'e'); render(); });
    view.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { out(+b.dataset.t, 't'); render(); });
    view.querySelectorAll('[data-thaw]').forEach(b => b.onclick = () => { thaw(+b.dataset.thaw); render(); });
    view.querySelectorAll('[data-gone]').forEach(b => b.onclick = () => { unfreeze(+b.dataset.gone); render(); });
    $('[data-seg=cold]').onclick = e => { const b = e.target.closest('button'); if (b) { cold = b.dataset.v; store.set('cold', cold); render(); } };
    const fr = $('.fr'), pick = e => { const g = e.target.closest('.z'); if (g) { const i = [...fr.querySelectorAll('.z')].indexOf(g); zone = g.dataset.z; render(); view.querySelectorAll('.fr .z')[i].focus({ preventScroll: true }); } };
    fr.onclick = pick; fr.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } };
  };
  render();
}
