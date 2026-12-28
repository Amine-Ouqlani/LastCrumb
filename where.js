// The LastCrumb – « Where to buy it? », under the shopping list: the shops of your town, and what the list costs there.
// Every price on screen says where and when it was read. What we do not know is said, never filled in.
import { ING, ingName } from './data.js';
import { $, store, lang, L, esc, norm, col, seg, euro, num, land } from './ui.js';
import { ymd } from './nutri.js';
import { CHAIN, level, basket, oldest } from './prices.js';

// The chains' own pages of this week's offers, opened on 28/12/2026. We only link to them: their offers may not be copied.
export const PROMO = { aldi: 'https://www.aldi.fr/offres-et-bons-plans.html', lidl: 'https://www.lidl.fr/c/catalogues-en-ligne/s10017753', auchan: 'https://www.auchan.fr/catalogue/' };
const X = {
  h: ['Where to buy it?', 'Où l’acheter ?'], l: ['Real prices, recorded by volunteers. Choose the town where you shop.', 'De vrais prix, relevés par des bénévoles. Choisis la ville où tu fais tes courses.'], town: ['Your town', 'Ta ville'], ph: ['Toulouse, Lyon, Lille…', 'Toulouse, Lyon, Lille…'],
  noT: ['This town is not in the list: it only has the towns with both a Crous place and a supermarket of a big chain.', 'Cette ville n’est pas dans la liste : elle contient seulement les villes qui ont un lieu Crous et un supermarché d’une grande enseigne.'], inT: ['In {n}', 'À {n}'], change: ['Change town', 'Changer de ville'], err: ['The prices did not load. Reopen the app with a connection once.', 'Les prix ne se sont pas chargés. Rouvre l’appli une fois avec du réseau.'],
  same: ['The same products, from the cheapest shop to the dearest', 'Les mêmes produits, du magasin le moins cher au plus cher'], sameL: ['Worked out for the whole of France, not in your shops. What costs {a} at {n} costs:', 'Calculé sur toute la France, pas dans tes magasins. Ce qui coûte {a} chez {n} coûte :'], close: ['Under 5% apart, count them as equal. A brand sold by one chain only is not in this comparison.', 'À moins de 5 % d’écart, considère que c’est pareil. Une marque vendue par une seule enseigne n’est pas dans cette comparaison.'],
  only: ['Only one chain with known prices in this town: nothing to compare it with.', 'Une seule enseigne avec des prix connus dans cette ville : rien à comparer.'], n0: ['No chain with known prices in this town.', 'Aucune enseigne avec des prix connus dans cette ville.'],
  s1: ['1 shop', '1 magasin'], sn: ['{n} shops', '{n} magasins'], on: ['Compared on {n} identical products (same bar code).', 'Comparé sur {n} produits identiques (même code-barres).'], map: ['Map', 'Plan'], noA: ['Address not given', 'Adresse non indiquée'], nearR: ['Closest to your Crous restaurant first.', 'Du plus proche au plus loin de ton resto U.'], all: ['See all {n}', 'Voir les {n}'],
  few: ['Too few prices read to rank it.', 'Trop peu de prix relevés pour les classer.'], promo: ['This week’s offers on its site', 'Les promos de la semaine sur son site'],
  list: ['Your list', 'Ta liste'], one: ['One shop', 'Un magasin'], best: ['Several shops', 'Plusieurs magasins'], shop: ['Shop', 'Magasin'], empty: ['Everything is ticked: nothing left to buy.', 'Tout est coché : plus rien à acheter.'],
  tot: ['{a} for the {n} products whose price we know, out of {m}', '{a} pour les {n} produits dont on connaît le prix, sur {m}'], tot1: ['{a} for the only product whose price we know, out of {m}', '{a} pour le seul produit dont on connaît le prix, sur {m}'], whole: ['Whole packs, as at the till.', 'Paquets entiers, comme en caisse.'],
  gap: ['Bought where each was seen cheapest, the same products come to {a}, in {n} shops: {d} apart, as a guide.', 'Achetés là où chacun a été vu le moins cher, les mêmes produits font {a}, dans {n} magasins : {d} d’écart, à titre indicatif.'], gap0: ['No lower price seen elsewhere in this town’s chains.', 'Pas de prix plus bas vu dans les autres enseignes de la ville.'], range: ['Not always the same range: organic, Label Rouge, budget brand. Compare the names.', 'Pas toujours la même gamme : bio, Label Rouge, premier prix. Compare les noms.'],
  little: ['We know too few prices here to judge the whole list.', 'On connaît trop peu de prix ici pour juger toute la liste.'],
  here: ['read in {n} on {d}', 'relevé à {n} le {d}'], there: ['seen in {n} on {d}', 'vu à {n} le {d}'], nowhere: ['seen on {d}', 'vu le {d}'], proof: ['See the reading', 'Voir le relevé'], none: ['No price at {n}', 'Pas de prix chez {n}'], noneB: ['No price known', 'Aucun prix connu'],
  vegT: ['Fruit and vegetables', 'Fruits et légumes'], vegL: ['Their price changes every week, so no shop is named. Half of the prices seen in France over 3 months are between these two:', 'Leur prix change chaque semaine, donc aucun magasin n’est cité. La moitié des prix vus en France en 3 mois se situe entre ces deux-là :'], btw: ['{a} to {b}', 'de {a} à {b}'], rd: ['{n} prices', '{n} prix'],
  warn: ['« Seen in » another town: a guide only, your shop may charge something else. Promotions are left out: they rarely come with an end date.', '« Vu à » une autre ville : à titre indicatif, ton magasin peut afficher un autre prix. Les promotions sont exclues : leur date de fin est rarement donnée.'],
  src: ['Prices: {p}, readings from {a} to {b}. Shops: {o}, list of {d}: one may have closed or changed its name since. Both under the ODbL licence.', 'Prix : {p}, relevés du {a} au {b}. Magasins : {o}, liste du {d} : l’un d’eux a pu fermer ou changer d’enseigne depuis. Les deux sous licence ODbL.'], old: ['These prices are more than a month old.', 'Ces prix ont plus d’un mois.'], gone: ['All these prices are more than six months old, so we no longer show them.', 'Tous ces prix ont plus de six mois : on ne les affiche plus.'],
};
// « à Le Mans » is « au Mans », « à Les Ulis » is « aux Ulis ».
const au = s => lang === 'fr' ? s.replace(/([Àà]) Le(s?) (?=\p{Lu})/gu, (_, a, s) => (a === 'À' ? 'Au' : 'au') + (s && 'x') + ' ') : s;
const x = (k, o = {}) => au(Object.entries(typeof o === 'object' ? o : { n: o }).reduce((s, [a, b]) => s.replace(`{${a}}`, () => b), L(X[k])));
const day = s => new Date(s + 'T12:00').toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB');
const ext = (u, txt, cls = '') => `<a ${cls && `class="${cls}"`} href="${esc(u)}" target="_blank" rel="noopener">${txt}</a>`;
const foodName = k => L(ingName(k === 'clentils' || k === 'redlentils' ? 'lentils' : k, k === 'clentils' ? 'can' : k === 'redlentils' ? 'g' : undefined));
const size = (n, u) => u === 'pc' ? '' : n >= 1000 ? `${num(n / 1000, 2)}\u00a0${u === 'ml' ? 'l' : 'kg'}` : `${num(n, 0)}\u00a0${u}`;
const per = z => z.unit === 'pc' ? `${euro(z.per)} ${L(['each', 'l’unité'])}` : `${euro(z.per * 1000)}/${z.unit === 'ml' ? 'l' : 'kg'}`;
const far = (a, b) => (a[0] - b[0]) ** 2 + ((a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180)) ** 2;

const street = s => (s[1][0] === '~' ? `${L(['near', 'près de'])} ${s[1].slice(1)}` : s[1]) + (s[4] ? `, ${s[4]}` : '');   // « ~ »: the nearest address, not the one of the shop

let D, mode = 'one', pick = '', open = new Set(), full = new Set();
const read = async f => { const r = await fetch(f); if (!r.ok) throw 0; return r.json(); };
const load = async () => D ||= await Promise.all([read('prix.json'), read('magasins.json')]);

export async function where(el) {
  let P, M;
  try { [P, M] = await load(); } catch { if (el.isConnected) el.innerHTML = `<h2>${x('h')}</h2><p class="empty">${x('err')}</p>`; return; }
  if (!el.isConnected) return;
  const code = store.get('city', ''), town = M.v[code], today = ymd(new Date());
  if (!town) return choose(el, M);
  const [name, shops] = town, T = esc(name), list = store.get('shop', []).filter(z => !z.ok && ING[z.k]);
  const old = P.date < oldest(today), lv = old ? [] : level(P, shops), C = lv.map(z => z.c), other = Object.keys(shops).filter(c => !C.includes(c) && CHAIN[c]);

  // ---------- 1. the chains of the town ----------
  const mine = store.get('ru', null), near = Array.isArray(mine) && Number.isFinite(mine[5]) && shopsNear(shops, [mine[5], mine[6]]);
  const places = c => {
    const l = near ? [...shops[c]].sort((a, b) => far([mine[5], mine[6]], [a[2], a[3]]) - far([mine[5], mine[6]], [b[2], b[3]])) : code === '75056' ? [...shops[c]].sort((a, b) => (a[4] || '~').localeCompare(b[4] || '~')) : shops[c], few = l.length > 12 && !full.has(c) ? l.slice(0, 10) : l;
    return `${near && l.length > 1 ? `<p class="fine">${x('nearR')}</p>` : ''}<ul class="places">${few.map(s => `<li><span lang="fr"><b>${esc(s[0])}</b>${s[1] ? `<span>${esc(street(s))}</span>` : `<span class="muted">${x('noA')}</span>`}</span>${ext(`https://www.openstreetmap.org/?mlat=${s[2]}&mlon=${s[3]}#map=18/${s[2]}/${s[3]}`, `${x('map')}<span class="vh">${col()} ${esc(s[0])}${s[1] ? ', ' + esc(street(s)) : ''}</span>`, 'link')}</li>`).join('')}</ul>${few.length < l.length ? `<button type="button" class="link" data-all="${c}">${x('all', l.length)}</button>` : ''}`;
  };
  const count = c => shops[c].length > 1 ? x('sn', shops[c].length) : x('s1'), promo = c => PROMO[c] ? `<p>${ext(PROMO[c], x('promo'))}</p>` : '';
  const row = (c, bar, txt) => `<li><details data-c="${c}" ${open.has(c) ? 'open' : ''}><summary><span class="ln"><b>${CHAIN[c]}</b><span class="muted">${count(c)}</span></span>${bar}</summary><div class="lvin">${txt}${promo(c)}${places(c)}</div></details></li>`;
  const max = lv.length ? lv.at(-1).x : 1, bars = lv.map(z => row(z.c, `<span class="lb" aria-hidden="true"><i style="width:${100 / max}%"></i>${z.x > 1 ? `<i class="up" style="width:${(z.x - 1) / max * 100}%"></i>` : ''}</span><span class="pr">${euro(Math.round(z.x * 100) / 10)}</span>`, `<p class="fine">${x('on', num(z.n, 0))}</p>`)).join('');
  const one = lv.length < 2;
  const chains = `<div class="lvls">${old ? `<p class="empty">${x('gone')}</p>` : `<h3>${x('same')}</h3>${one ? `<p>${x(lv.length ? 'only' : 'n0')}</p>` : `<p>${x('sameL', { a: euro(10, 0), n: CHAIN[C[0]] })}</p>`}<ol class="lv ${one ? 'flat' : ''}">${bars}</ol>${one ? '' : `<p class="fine">${x('close')}</p>`}`}${other.length ? `<ul class="lv flat">${other.map(c => row(c, '', old ? '' : `<p class="fine">${x('few')}</p>`)).join('')}</ul>` : ''}</div>`;

  // ---------- 2. your list, in one shop or in several ----------
  let mid = '';
  if (C.length && list.length) {
    // The shop shown first: the cheapest one where we know at least half of the list.
    const all = C.map(c => [c, basket(P, list, c, C, code, today)]), good = all.find(([, b]) => b.one.length * 2 >= b.of) || [...all].sort((a, b) => b[1].one.length - a[1].one.length)[0];
    if (!C.includes(pick)) pick = ''; const c = pick || good[0], b = all.find(z => z[0] === c)[1], n = CHAIN[c];
    const when = z => ext(`https://prices.openfoodfacts.org/prices/${z.id}`, `${z.local ? x('here', { n: T, d: day(z.date) }) : z.city ? x('there', { n: esc(z.city), d: day(z.date) }) : x('nowhere', { d: day(z.date) })}<span class="vh">. ${x('proof')}</span>`);
    const line = (z, who) => `<li><span class="pn"><b>${esc(foodName(z.k))}</b><span lang="fr">${z.n > 1 ? `${z.n} × ` : ''}${esc(z.name)}${z.unit === 'pc' ? '' : `, ${size(z.size, z.unit)}`}</span><small>${who ? `${CHAIN[z.chain]}, ` : ''}${when(z)}</small></span><span class="pc"><b>${euro(z.cost)}</b><small>${per(z)}</small></span></li>`;
    const veg = b.veg.map(k => [k, P.veg[k]]).filter(([, v]) => v[4] >= oldest(today)), lost = b.veg.filter(k => !veg.some(v => v[0] === k)).map(k => ({ k, other: null }));
    const best = [...b.best, ...b.none.filter(z => z.other).map(z => z.other)], gone = [...b.none, ...lost];
    const miss = mode === 'one' ? gone : gone.filter(z => !z.other), missL = miss.length ? `<li class="no"><span class="pn"><b>${mode === 'one' ? x('none', n) : x('noneB')}</b>${miss.map(z => `<span>${esc(foodName(z.k))}${z.other ? `<small>${CHAIN[z.other.chain]}, ${z.other.n > 1 ? `${z.other.n} × ` : ''}${euro(z.other.price)}, ${when(z.other)}</small>` : ''}</span>`).join('')}</span></li>` : '';
    const rows = mode === 'one' ? b.one : best, sum = rows.reduce((t, z) => t + z.cost, 0), of = b.of + lost.length, tot = rows.length ? x(rows.length > 1 ? 'tot' : 'tot1', { a: `<b>${euro(sum)}</b>`, n: rows.length, m: of }) : '';
    const d = Math.round((b.total - b.low) * 100) / 100;
    mid = `<div class="wlist"><h3>${x('list')}</h3>${seg('wmode', [['one', x('one')], ['best', x('best')]], mode, x('list'))}${mode === 'one' ? `<label class="lab">${x('shop')}<select id="wshop">${C.map(k => `<option value="${k}" ${k === c ? 'selected' : ''}>${CHAIN[k]}</option>`).join('')}</select></label>` : ''}
      ${of ? `${tot ? `<p class="wtot" aria-live="polite">${tot}</p>` : ''}${mode === 'one' && rows.length * 2 < of ? `<p class="hint">${x('little')}</p>` : ''}<ul class="wp">${rows.map(z => line(z, mode === 'best')).join('')}${missL}</ul>
      ${rows.length ? `<p class="fine">${x('whole')}${mode === 'one' ? ` ${d > .005 ? x('gap', { a: euro(b.low), n: b.shops, d: euro(d) }) : C.length > 1 ? x('gap0') : ''}` : ''} ${x('range')}</p>` : ''}` : ''}
      ${veg.length ? `<h3>${x('vegT')}</h3><p>${x('vegL')}</p><ul class="wp">${veg.map(([k, v]) => `<li><span class="pn"><b>${esc(foodName(k))}</b><small>${x('rd', v[3])}</small></span><span class="pc"><b>${v[1] === v[2] ? euro(v[1]) : x('btw', { a: euro(v[1]), b: euro(v[2]) })}</b><small>${v[0] === 'pc' ? L(['each', 'l’unité']) : L(['a kilo', 'le kilo'])}</small></span></li>`).join('')}</ul>` : ''}</div>`;
  } else if (C.length) mid = `<div class="wlist"><h3>${x('list')}</h3><p>${x('empty')}</p></div>`;

  const had = el.contains(document.activeElement) && document.activeElement, back = had && (had.id ? '#' + had.id : had.dataset.v ? `[data-seg=wmode] [data-v=${had.dataset.v}]` : had.matches('summary') ? `[data-c=${had.parentNode.dataset.c}] summary` : '');
  el.innerHTML = `<h2>${x('h')}</h2><p class="wtown"><b>${x('inT', T)}</b> <button type="button" class="link" id="wtown">${x('change')}</button></p>${!old && P.date < ymd(new Date(Date.now() - 30 * 864e5)) ? `<p class="note">${x('old')}</p>` : ''}<div class="wgrid">${chains}${mid}</div>
    <p class="fine read">${old ? '' : x('warn') + ' '}${x('src', { p: ext('https://prices.openfoodfacts.org/', 'Open Prices, Open Food Facts'), a: day(P.since), b: day(P.date), o: ext('https://www.openstreetmap.org/copyright', L(['OpenStreetMap contributors', 'contributeurs OpenStreetMap'])), d: day(M.date) })}</p>`;
  if (back) $(back, el)?.focus({ preventScroll: true });
  $('#wtown').onclick = () => choose(el, M, true);
  el.querySelectorAll('details').forEach(e => e.ontoggle = () => e.open ? open.add(e.dataset.c) : open.delete(e.dataset.c));
  el.querySelectorAll('[data-all]').forEach(e => e.onclick = () => { const c = e.dataset.all, at = e.previousElementSibling.children.length; full.add(c); e.closest('.lvin').innerHTML = `${promo(c)}${places(c)}`; $(`[data-c=${c}] .places`).children[at].querySelector('a').focus(); });
  if ($('[data-seg=wmode]', el)) $('[data-seg=wmode]', el).onclick = e => { const b = e.target.closest('button'); if (b) { mode = b.dataset.v; b.focus(); where(el); } };
  if ($('#wshop')) $('#wshop').onchange = e => { pick = e.target.value; where(el); };
}
// Is the Crous place you kept in this town, or next to it? (about 10 km)
const shopsNear = (shops, at) => Object.values(shops).flat().some(s => far(at, [s[2], s[3]]) < .008);

function choose(el, M, again) {
  el.innerHTML = `<h2>${x('h')}</h2><p>${x('l')}</p><form class="wpick"><label class="lab">${x('town')}<input type="search" id="wq" placeholder="${x('ph')}" autocomplete="off" spellcheck="false"></label><div id="wout" aria-live="polite"></div>${again ? `<button type="button" class="link" id="wback">${L(['Cancel', 'Annuler'])}</button>` : ''}</form>`;
  const all = Object.entries(M.v).map(([c, [n]]) => [c, n, norm(n).replace(/[^a-z]+/g, ' ')]), out = $('#wout');
  const find = () => { const w = norm($('#wq').value).replace(/[^a-z]+/g, ' ').trim().replace(/\bst\b/g, 'saint').replace(/\bste\b/g, 'sainte'); return w ? all.filter(z => (' ' + z[2]).includes(' ' + w)).sort((a, b) => a[2].indexOf(w) - b[2].indexOf(w) || a[2].length - b[2].length).slice(0, 6) : []; };
  const go = c => { store.set('city', c); pick = ''; open.clear(); full.clear(); where(el).then(() => land('#where h2')); };
  const draw = () => { const l = find(); out.innerHTML = l.length ? `<div class="row">${l.map(z => `<button type="button" class="chip" data-city="${z[0]}">${esc(z[1])}${all.some(o => o !== z && o[1] === z[1]) ? ` (${z[0].slice(0, 2)})` : ''}</button>`).join('')}</div>` : $('#wq').value.trim() ? `<p class="empty">${x('noT')}</p>` : ''; out.querySelectorAll('[data-city]').forEach(b => b.onclick = () => go(b.dataset.city)); };
  $('#wq').oninput = draw; $('.wpick', el).onsubmit = e => { e.preventDefault(); const l = find(); if (l.length) go(l[0][0]); };
  if (again) { $('#wq').focus(); $('#wback').onclick = () => where(el).then(() => land('#wtown')); }
}
