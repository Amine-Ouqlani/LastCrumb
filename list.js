// The LastCrumb – around the shopping list: write anything on it, receive a friend's list by link, fill a first cupboard, use up a food parcel.
import { ING, REC, GROUPS, COND, UNIT, ingName } from './data.js';
import { $, store, L, esc, norm, t, col, toast, snap, land, field, euro, sheet, head, dish, art } from './ui.js';
import { addShop, goList, pool, side, rankCard, buyQ, amount, have } from './cook.js';
import { till } from './where.js';

const X = {
  add: ['Add something', 'Ajouter un article'], ph: ['Milk, toilet paper…', 'Lait, papier toilette…'], addB: ['Add', 'Ajouter'], added: ['On the list: {n}', 'Sur la liste : {n}'], sug: ['Food we know the price of:', 'Aliments dont on connaît le prix :'],
  inT: ['A list for you', 'Une liste pour toi'], inL: ['Somebody sent you {n} items. Nothing is added until you say so.', 'On t’envoie {n} articles. Rien n’est ajouté sans ton accord.'], inL1: ['Somebody sent you 1 item. Nothing is added until you say so.', 'On t’envoie 1 article. Rien n’est ajouté sans ton accord.'], take: ['Add to my list', 'Ajouter à ma liste'], no: ['No, thanks', 'Non merci'], bad: ['This link is not a shopping list.', 'Ce lien n’est pas une liste de courses.'], open: ['Open it in the app:', 'Ouvrir dans l’appli :'],
  cupT: ['My first cupboard', 'Mon premier placard'], cupL: ['The basics for a first studio. They last for weeks: untick what you already have.', 'Les bases pour un premier studio. Elles durent des semaines : décoche ce que tu as déjà.'], sum: ['About {a} at {c}', 'Environ {a} chez {c}'], sumL: ['Real prices, whole packs. No known price: {n}.', 'Prix réels, paquets entiers. Aucun prix connu : {n}.'], put: ['Put it all on my list', 'Tout mettre sur ma liste'], slow: ['Buy them over two or three weeks: start with pasta, rice, oil and tins.', 'Achète-les en deux ou trois semaines : commence par les pâtes, le riz, l’huile et les boîtes.'],
  basT: ['I got a food parcel', 'J’ai reçu un panier'], basL: ['Tap what is in it: the app suggests dishes that use everything.', 'Touche ce qu’il y a dedans : l’appli propose des plats qui utilisent tout.'], in: ['What is in it?', 'Il y a quoi dedans ?'], more: ['See all foods', 'Voir tous les aliments'], plan: ['{n} dishes to use it up', '{n} plats pour tout utiliser'], plan1: ['1 dish to use it up', '1 plat pour tout utiliser'], rest: ['No dish found for: {n}.', 'Pas de plat trouvé pour : {n}.'], buy: ['Buy what is missing', 'Acheter ce qui manque'], all0: ['Nothing to buy.', 'Rien à acheter.'], keep: ['Cook these this week', 'Les prévoir cette semaine'], kept: ['In « Plan my dinners »', 'Dans « Prévoir mes dîners »'], less: ['See fewer foods', 'Voir moins d’aliments'], order: ['Start with what has the closest date.', 'Commence par ce qui a la date la plus proche.'],
};
const x = (k, n) => L(X[k]).replace('{n}', () => n);
const back = h => h.replace('<h1>', `<a class="back" href="#/cook">${t('backCook')}</a><h1>`);

// ---------- a line of your own ----------
// { t: 'papier toilette' }: no food key, so no amount and no price. Everything that reads the list goes through `real`.
export const MAX = 40, real = z => !!(ING[z.k] || z.t);
const clean = s => String(s).replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, MAX), stem = s => norm(s).replace(/[^a-z0-9]+/g, ' ').trim().replace(/(?<=..)[sx]\b/g, '');
export const addFree = name => { const n = clean(name); if (!n) return ''; const l = store.get('shop', []), same = l.find(z => z.t && stem(z.t) === stem(n)); if (same) delete same.ok; else l.push({ t: n }); store.set('shop', l); return n; };
// Nothing is guessed: « lait » offers milk and coconut milk, and only a tap, or the whole name, chooses.
const match = s => { const w = stem(s); return w.length < 2 ? [] : Object.keys(ING).filter(k => [...ING[k].slice(0, 2), L(ING[k])].some(n => stem(n).split(' ').some(z => z.startsWith(w)) || stem(n).startsWith(w))).sort((a, b) => stem(L(ING[a])).indexOf(w) - stem(L(ING[b])).indexOf(w)).slice(0, 5); };
const exact = s => Object.keys(ING).find(k => stem(L(ING[k])) === stem(s));
export const addForm = () => `<form class="addl" id="addl"><label class="lab" for="li">${x('add')}</label><div class="addr"><input id="li" maxlength="${MAX}" autocomplete="off" enterkeyhint="done" placeholder="${esc(x('ph'))}"><button class="btn">${x('addB')}</button></div><div id="lo" aria-live="polite"></div></form>`;
export function wireAdd(redo) {
  const i = $('#li'), out = $('#lo'), put = (f, n) => { const undo = snap('shop'); f(); redo(); $('#li').focus(); toast(x('added', n), undo); };
  const food = k => put(() => addShop([[k]]), L(ING[k]));
  i.oninput = () => { const l = match(i.value); out.innerHTML = l.length ? `<p class="fine">${x('sug')}</p><div class="row">${l.map(k => `<button type="button" class="chip" data-food="${k}">${esc(L(ING[k]))}</button>`).join('')}</div>` : ''; out.querySelectorAll('[data-food]').forEach(b => b.onclick = () => food(b.dataset.food)); };
  $('#addl').onsubmit = e => { e.preventDefault(); const n = clean(i.value), k = n && exact(n); if (k) food(k); else if (n) put(() => addFree(n), n); };
}

// ---------- a list in a link ----------
// Everything is after the « # »: no server ever sees it. What comes in is checked line by line, and added only after a tap.
const UNITS = new Set(['g', 'ml', '', ...Object.keys(UNIT)]);
export const pack = l => l.filter(z => !z.ok && real(z)).slice(0, 60).map(z => encodeURIComponent(z.t ? '!' + z.t : z.q ? `${z.k}.${Math.round(z.q[0] * 100)}.${z.q[1]}` : z.k).replace(/~/g, '%7E')).join('~');
export const unpack = s => String(s).slice(0, 6000).split('~').slice(0, 60).map(p => {
  let v; try { v = decodeURIComponent(p); } catch { return null; }
  if (v[0] === '!') { const n = clean(v.slice(1)); return n ? { t: n } : null; }
  const [k, n, u] = v.split('.'); if (!Object.hasOwn(ING, k)) return null;
  return n === undefined ? { k } : /^\d{1,7}$/.test(n) && +n > 0 && UNITS.has(u) ? { k, q: [n / 100, u] } : null;
}).filter(Boolean);
export const link = l => `${location.origin}${location.pathname}#/cook/list/${pack(l)}`;
export const openIt = () => x('open');
export function receive(sub, redo) {
  history.replaceState(null, '', '#/cook/list'); const l = unpack(sub); if (!l.length) return toast(x('bad'));
  const d = sheet(`${head(x('inT'))}<p>${x(l.length === 1 ? 'inL1' : 'inL', l.length)}</p><ul class="got">${l.map(z => `<li>${esc(z.t || L(ingName(z.k, z.q?.[1])))}${z.q ? ` <small>${amount(z.q, 1, z.k)}</small>` : ''}</li>`).join('')}</ul><div class="acts"><button class="btn" id="take">${x('take')}</button><button class="btn ghost" data-close>${x('no')}</button></div>`, 'low');
  $('#take').onclick = () => { const undo = snap('shop'); addShop(l.filter(z => z.k).map(z => z.q ? [z.k, z.q] : [z.k])); l.filter(z => z.t).forEach(z => addFree(z.t)); d.close(); redo(); land('h1'); toast(t('added'), undo); };
}

// ---------- the first cupboard ----------
const CUP = [['pasta', [500, 'g']], ['rice', [500, 'g']], ['!', ['Oil', 'Huile']], ['tomato', [2, 'can']], ['lentils', [500, 'g']], ['chickpeas', [1, 'can']], ['tuna', [1, 'can']], ['couscous', [500, 'g']], ['oats', [500, 'g']], ['flour', [500, 'g']], ['sugar', [250, 'g']], ['mustard', [3, 'spoon']], ['soy', [3, 'spoon']], ['!', ['Salt and pepper', 'Sel et poivre']], ['!', ['Vinegar', 'Vinaigre']], ['!', ['Vegetable stock cubes', 'Cubes de bouillon de légumes']], ['!', ['Paprika, cumin, curry powder', 'Paprika, cumin, curry']], ['!', ['Dried herbs', 'Herbes séchées']]];
const PACKS = { mustard: 1, soy: 1, flour: 1, sugar: 1 };   // bought by the pack: no amount is shown
export function cupboard(view) {
  const own = new Set(store.get('ing', [])), on = new Set(CUP.map((_, i) => i).filter(i => !own.has(CUP[i][0])));
  const name = ([k, v]) => k === '!' ? L(v) : L(ingName(k, v[1]));
  view.innerHTML = back(field(x('cupT'), x('cupL'), art('bag', 'gold'))) + `<div class="in"><p class="read">${x('slow')}</p><p class="wtot" id="ct" aria-live="polite"></p><section class="shop"><ul class="ticks cup">${CUP.map((z, i) => `<li><label><input type="checkbox" data-i="${i}" ${on.has(i) ? 'checked' : ''}><span>${esc(name(z))}${z[0] === '!' || PACKS[z[0]] ? '' : ` <small>${amount(z[1], 1, z[0])}</small>`}</span></label></li>`).join('')}</ul></section><p class="fine" id="cl"></p><div class="acts"><button class="btn" id="cb">${x('put')}</button>${goList()}</div></div>`;
  let T; const list = () => [...on].sort((a, b) => a - b).map(i => CUP[i]);
  const draw = () => { $('#cb').disabled = !on.size; if (!T) return; const l = list(), r = T.cost(l.filter(z => z[0] !== '!').map(([k, q]) => ({ k, q }))), lost = [...r.lost, ...l.filter(z => z[0] === '!').map(name)]; $('#ct').innerHTML = r.sum ? `<b>${L(X.sum).replace('{a}', euro(r.sum)).replace('{c}', T.chain)}</b>` : ''; $('#cl').textContent = lost.length ? x('sumL', lost.map(s => s.toLowerCase()).join(', ')) : ''; };
  view.querySelector('.cup').onchange = e => { const i = +e.target.dataset.i; e.target.checked ? on.add(i) : on.delete(i); draw(); };
  $('#cb').onclick = () => { const undo = snap('shop'), l = list(); addShop(l.filter(z => z[0] !== '!').map(([k, q]) => PACKS[k] ? [k] : [k, q])); l.filter(z => z[0] === '!').forEach(z => addFree(name(z))); addShop([]); toast(t('added'), undo, 0, [L(['See my list', 'Voir ma liste']), () => { location.hash = '#/cook/list'; }]); };
  draw(); till().then(r => { if ($('#ct')) { T = r; draw(); } }).catch(() => {});
}

// ---------- a food parcel ----------
const OFTEN = ['pasta', 'rice', 'lentils', 'chickpeas', 'beans', 'wbeans', 'tomato', 'tuna', 'sardine', 'corn', 'couscous', 'flour', 'oats', 'milk', 'egg', 'potato', 'carrot', 'onion', 'apple', 'yogurt'];
// Dish after dish, the one that uses the most of what is left and asks for the least to buy. It stops when nothing more can be used.
export function useUp(own, f = {}, max = 7) {
  const rest = new Set([...own].filter(k => ING[k] && !COND.has(k))), got = new Set(rest), out = [];
  while (rest.size && out.length < max) {
    const best = pool(f).filter(i => !out.includes(i)).map(i => { const r = REC[i], use = r.i.filter(k => rest.has(k)).length, miss = r.i.filter(k => !got.has(k) && !side(k, r)).length; return [use * 3 - miss * 2 + (r.cooked ? -3 : 0) - r.c / 10, i, use]; }).filter(z => z[2]).sort((a, b) => b[0] - a[0])[0];
    if (!best) break; out.push(best[1]); REC[best[1]].i.forEach(k => rest.delete(k));
  }
  return { list: out, rest: [...rest] };
}
export function parcel(view) {
  const sel = new Set(store.get('parcel', []).filter(k => ING[k])); let all = false;
  const chip = k => `<button type="button" class="chip" data-k="${k}" aria-pressed="${sel.has(k)}">${esc(L(ING[k]))}</button>`;
  view.innerHTML = back(field(x('basT'), x('basL'), art('bag'))) + `<div class="in"><h2>${x('in')}</h2><div id="pk"></div><div id="po" aria-live="polite"></div></div>`;
  const keys = () => { $('#pk').innerHTML = `${all ? GROUPS.map(g => `<div class="ing"><span class="glabel"><i class="dot g-${g}"></i>${t('g' + g)}</span><div class="row wrap" role="group" aria-label="${esc(t('g' + g))}">${Object.keys(ING).filter(k => ING[k][2] === g && !COND.has(k)).map(chip).join('')}</div></div>`).join('') : `<div class="row wrap" role="group" aria-label="${esc(x('in'))}">${[...new Set([...OFTEN, ...sel])].map(chip).join('')}</div>`}<button type="button" class="link" id="pa">${x(all ? 'less' : 'more')}</button>`; $('#pa').onclick = () => { all = !all; keys(); land('#pa'); }; };
  const draw = () => {
    store.set('parcel', [...sel]); if (!sel.size) { $('#po').innerHTML = ''; return; }
    const { list, rest } = useUp(sel, store.get('f', {})), need = {}, got = new Set([...sel, ...store.get('ing', [])]);
    list.forEach(i => REC[i].i.forEach(k => { if (got.has(k) || side(k, REC[i])) return; const [a, u] = buyQ(i, k); (need[k + '|' + u] ||= [k, [0, u]])[1][0] += a; }));
    const buy = Object.values(need);
    $('#po').innerHTML = `${list.length ? `<h2>${x(list.length === 1 ? 'plan1' : 'plan', list.length)}</h2><p>${x('order')}</p><div class="recipes">${list.map(i => rankCard(have(i, got))).join('')}</div>` : ''}${rest.length ? `<p class="tip">${x('rest', rest.map(k => esc(L(ING[k]).toLowerCase())).join(', '))}</p>` : ''}${list.length ? `<div class="acts"><button class="btn" id="pp">${x('keep')}</button>${buy.length ? `<button class="btn ghost" id="pb">${x('buy')}</button>` : `<span class="hint">${x('all0')}</span>`}${goList()}</div>` : ''}`;
    if ($('#pp')) $('#pp').onclick = () => { store.set('ing', [...new Set([...store.get('ing', []), ...sel])].filter(k => !COND.has(k))); const p = store.get('plan', {}); store.set('plan', { p: 1, ...p, n: list.length, list, b: 0 }); location.hash = '#/cook/plan'; };
    if ($('#pb')) $('#pb').onclick = () => { const undo = snap('shop'); addShop(buy); toast(t('added'), undo); };
  };
  $('#pk').onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return; const k = b.dataset.k; sel.has(k) ? sel.delete(k) : sel.add(k); b.setAttribute('aria-pressed', sel.has(k)); draw(); };
  keys(); draw();
}
