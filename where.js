// The LastCrumb – « Where to buy it? », under the shopping list: the shops of your town, and what the list costs there.
// Every price on screen says where and when it was read. What we do not know is said, never filled in.
import { ING, ingName } from './data.js';
import { $, store, lang, L, esc, norm, col, seg, euro, num, land, loc } from './ui.js';
import { ymd } from './nutri.js';
import { CHAIN, level, basket, needs, oldest } from './prices.js';

// The chains' own pages of this week's offers, opened on 28/12/2026. We only link to them: their offers may not be copied.
export const PROMO = { aldi: 'https://www.aldi.fr/offres-et-bons-plans.html', lidl: 'https://www.lidl.fr/c/catalogues-en-ligne/s10017753', auchan: 'https://www.auchan.fr/catalogue/' };
const X = {
  h: ['Where to buy it?', 'Où l’acheter ?'], l: ['Your town is used to find the shops. The prices are real, recorded by volunteers all over France, rarely in your own town.', 'Ta ville sert à trouver les magasins. Les prix sont réels, relevés par des bénévoles dans toute la France, rarement dans ta ville.'], town: ['Your town', 'Ta ville'], ph: ['Toulouse, Lyon, Lille…', 'Toulouse, Lyon, Lille…'],
  noT: ['Check the spelling. If it is right, this town is not in the list: it only has the towns with both a Crous place and a supermarket of a big chain.', 'Vérifie l’orthographe. Si elle est bonne, cette ville n’est pas dans la liste : elle contient seulement les villes qui ont un lieu Crous et un supermarché d’une grande enseigne.'], inT: ['In {n}', 'À {n}'], near: ['Only the shops of this town, not those next to it.', 'Seulement les magasins de cette commune, pas des voisines.'], moreT: ['Keep typing: {n} more towns match.', 'Continue d’écrire : {n} autres villes correspondent.'], moreT1: ['Keep typing: 1 more town matches.', 'Continue d’écrire : 1 autre ville correspond.'], change: ['Change town', 'Changer de ville'], err: ['The prices did not load. Reopen the app with a connection once.', 'Les prix ne se sont pas chargés. Rouvre l’appli une fois avec du réseau.'],
  least: ['cheapest', 'le moins cher'], noVeg: ['Fruit and vegetables come on top: {n}.', 'Fruits et légumes en plus : {n}.'], away: ['Seen in other towns: in {n} they may differ.', 'Prix vus dans d’autres villes : à {n}, ils peuvent changer.'], away1: ['Some were seen in other towns: in {n} they may differ.', 'Certains prix viennent d’autres villes : à {n}, ils peuvent changer.'], same: ['The same products, from the cheapest shop to the dearest', 'Les mêmes produits, du magasin le moins cher au plus cher'], sameL: ['Worked out for the whole of France, not in your shops. Extra cost, compared with {n}:', 'Calculé sur toute la France, pas dans tes magasins. En plus, par rapport à {n} :'], close: ['Under 5% apart, count them as equal. A brand sold by one chain only is not in this comparison.', 'À moins de 5 % d’écart, considère que c’est pareil. Une marque vendue par une seule enseigne n’est pas dans cette comparaison.'],
  shops: ['The shops', 'Les magasins'], n0: ['No chain with known prices in this town.', 'Aucune enseigne avec des prix connus dans cette ville.'], allC: ['See all {n} chains', 'Voir les {n} enseignes'],
  s1: ['1 shop', '1 magasin'], sn: ['{n} shops', '{n} magasins'], mix: ['Large and medium shops together: a small one may cost more.', 'Grands et moyens magasins ensemble : un petit peut coûter plus cher.'], on: ['Compared on {n} identical products (same bar code).', 'Comparé sur {n} produits identiques (même code-barres).'], map: ['Map', 'Plan'], noA: ['Address not given', 'Adresse non indiquée'], nearR: ['Closest to your Crous restaurant first.', 'Du plus proche au plus loin de ton resto U.'], all: ['See {n} more', 'En voir {n} de plus'],
  few: ['Not ranked: too few prices read', 'Pas classés : trop peu de prix relevés'], few1: ['Too few prices read', 'Trop peu de prix relevés'], promo: ['This week’s offers on its site', 'Les promos de la semaine sur son site'],
  listAt: ['Your list at {n}', 'Ta liste chez {n}'], list: ['Your list', 'Ta liste'], one: ['One shop', 'Un magasin'], best: ['Two shops', 'Deux magasins'], shop: ['Shop', 'Magasin'], empty: ['Everything is ticked: nothing left to buy.', 'Tout est coché : plus rien à acheter.'],
  kn: ['{n} of {m} prices', '{n} prix sur {m}'], kn1: ['1 of {m} prices', '1 prix sur {m}'], range: ['Whole packs, as at the till. Not always the same range (organic, budget brand): compare the names.', 'Paquets entiers, comme en caisse. Pas toujours la même gamme (bio, premier prix) : compare les noms.'],
  less: ['{d} less than buying it all at {c}: go to {l}.', '{d} de moins que tout chez {c} : va chez {l}.'], eq: ['Only {d} less than buying it all at {c}: not worth the detour.', 'Seulement {d} de moins que tout chez {c} : le détour n’en vaut pas la peine.'], eq0: ['No lower price seen elsewhere: buy it all at {c}.', 'Pas de prix plus bas vu ailleurs : prends tout chez {c}.'],
  up: ['France: +{n}% in a year, on {m} identical products.', 'En France : +{n} % en un an, sur {m} produits identiques.'], down: ['France: −{n}% in a year, on {m} identical products.', 'En France : −{n} % en un an, sur {m} produits identiques.'],
  rest: ['{n} more, seen in other chains: {a}', '{n} de plus, vus dans d’autres enseignes : {a}'], rest1: ['1 more, seen in another chain: {a}', '1 de plus, vu dans une autre enseigne : {a}'], and: [' and ', ' et '],
  big: ['you need {n}', 'il t’en faut {n}'],
  help: ['Too dear?', 'Trop cher ?'], ru: ['€1 meal', 'Repas à 1 €'], aid: ['Food aid', 'Les aides'],
  little: ['We know too few prices here to judge the whole list.', 'On connaît trop peu de prix ici pour juger toute la liste.'],
  here: ['read in {n} on {d}', 'relevé à {n} le {d}'], there: ['seen in {n} on {d}', 'vu à {n} le {d}'], nowhere: ['seen on {d}', 'vu le {d}'], proof: ['See the reading', 'Voir le relevé'], noneB: ['No price known', 'Aucun prix connu'],
  vegT: ['Fruit and vegetables, not counted: {n}', 'Fruits et légumes, non comptés : {n}'], vegL: ['Their price changes every week, so no shop is named. Half of the prices seen in France in 3 months:', 'Leur prix change chaque semaine, donc aucun magasin n’est cité. La moitié des prix vus en France en 3 mois :'], btw: ['{a} to {b}', 'de {a} à {b}'], rd: ['{n} prices', '{n} prix'],
  src: ['Your shop may charge something else. Promotions are left out: they rarely come with an end date. Prices: {p}, readings from {a} to {b}. Shops: {o}, list of {d}: one may have closed since. Both under the {l} licence.', 'Ton magasin peut afficher un autre prix. Les promotions sont exclues : leur date de fin est rarement donnée. Prix : {p}, relevés du {a} au {b}. Magasins : {o}, liste du {d} : l’un d’eux a pu fermer depuis. Les deux sous licence {l}.'], old: ['These prices are more than a month old.', 'Ces prix ont plus d’un mois.'], gone: ['All these prices are more than six months old, so we no longer show them.', 'Tous ces prix ont plus de six mois : on ne les affiche plus.'],
};
// « à Le Mans » is « au Mans », « à Les Ulis » is « aux Ulis ».
const au = s => lang === 'fr' ? s.replace(/([Àà]) Le(s?) (?=\p{Lu})/gu, (_, a, s) => (a === 'À' ? 'Au' : 'au') + (s && 'x') + ' ') : s;
const x = (k, o = {}) => au(Object.entries(typeof o === 'object' ? o : { n: o }).reduce((s, [a, b]) => s.replace(`{${a}}`, () => b), L(X[k])));
const day = s => new Date(s + 'T12:00').toLocaleDateString(loc());
const ext = (u, txt, cls = '') => `<a ${cls && `class="${cls}"`} href="${esc(u)}" target="_blank" rel="noopener">${txt}</a>`;
const foodName = k => L(ingName(k === 'clentils' || k === 'redlentils' ? 'lentils' : k, k === 'clentils' ? 'can' : k === 'redlentils' ? 'g' : undefined));
const size = (n, u) => u === 'pc' ? '' : n >= 1000 ? `${num(n / 1000, 2)}\u00a0${u === 'ml' ? 'l' : 'kg'}` : `${num(n, 0)}\u00a0${u}`;
const per = z => z.unit === 'pc' ? `${euro(z.per)} ${L(['each', 'l’unité'])}` : `${euro(z.per * 1000)}/${z.unit === 'ml' ? 'l' : 'kg'}`;
const far = (a, b) => (a[0] - b[0]) ** 2 + ((a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180)) ** 2;

const street = s => (s[1][0] === '~' ? `${L(['near', 'près de'])} ${s[1].slice(1)}` : s[1]) + (s[4] ? `, ${s[4]}` : '');   // « ~ »: the nearest address, not the one of the shop

let D, mode = 'one', allC = false, open = new Set(), full = new Map();
const read = async f => { const r = await fetch(f); if (!r.ok) throw 0; return r.json(); };
// The prices, the names of the towns, and only the shops of yours (one small file, kept by the service worker for the days without network).
export const load = async () => D ||= await Promise.all([read('prix.json'), read('villes.json')]);
const T1 = new Map(), shopsOf = async code => { if (!T1.has(code)) T1.set(code, await read(`villes/${code}.json`)); return T1.get(code); };
// What a list costs at the till, all of it: whole packs in one shop, the packs only seen elsewhere, and fruit and vegetables at the high end of what was read. Foods without any price are named.
export async function till(list) {
  const [P] = await load(), today = ymd(new Date()), city = store.get('city', ''), old = P.date < oldest(today); if (old) return null;
  let C = Object.keys(P.chains); if (city) try { const s = await shopsOf(city), l = C.filter(c => s[c]); if (l.length) C = l; } catch { /* no network: all the chains */ }
  const pick = store.get('chain', ''), chain = C.includes(pick) ? pick : C.sort((a, b) => P.chains[a][0] - P.chains[b][0])[0];
  return { chain: CHAIN[chain], cost: l => {
    const b = basket(P, l, chain, C, city, today), N = new Map(needs(l).map(o => [o.k, o])), lost = b.none.filter(z => !z.other).map(z => z.k); let sum = b.total + b.none.reduce((t, z) => t + (z.other?.cost || 0), 0);
    for (const k of b.veg) { const v = P.veg[k], o = N.get(k); if (v[4] < oldest(today)) lost.push(k); else sum += v[2] * (v[0] === 'pc' ? o.by === 'pc' ? Math.max(1, o.n) : 1 : o.by === 'pc' ? .2 * o.n : Math.max(.1, o.n / 1000)); }
    return { sum, lost: lost.map(k => foodName(k)) }; } };
}

export async function where(el) {
  let P, M, shops; const code = store.get('city', '');
  try { [P, M] = await load(); if (M.v[code]) shops = await shopsOf(code); } catch { if (el.isConnected) el.innerHTML = `<h2>${x('h')}</h2><p class="empty">${x('err')}</p>`; return; }
  if (!el.isConnected) return;
  const name = M.v[code], today = ymd(new Date());
  if (!name) return choose(el, M);
  const T = esc(name), own = store.get('shop', []).filter(z => !z.ok && z.t).map(z => z.t), list = store.get('shop', []).filter(z => !z.ok && ING[z.k]);
  const old = P.date < oldest(today), lv = old ? [] : level(P, shops), C = lv.map(z => z.c), other = Object.keys(shops).filter(c => !C.includes(c) && CHAIN[c]);

  // ---------- 1. the chains of the town ----------
  const mine = store.get('ru', null), near = Array.isArray(mine) && Number.isFinite(mine[5]) && shopsNear(shops, [mine[5], mine[6]]);
  const places = c => {
    const l = near ? [...shops[c]].sort((a, b) => far([mine[5], mine[6]], [a[2], a[3]]) - far([mine[5], mine[6]], [b[2], b[3]])) : code === '75056' ? [...shops[c]].sort((a, b) => (a[4] || '~').localeCompare(b[4] || '~')) : shops[c], few = l.length > 12 ? l.slice(0, full.get(c) || 10) : l;
    return `${near && l.length > 1 ? `<p class="fine">${x('nearR')}</p>` : ''}<ul class="places">${few.map(s => `<li><span lang="fr"><b>${esc(s[0])}</b>${s[1] ? `<span>${esc(street(s))}</span>` : `<span class="muted">${x('noA')}</span>`}</span>${ext(`https://www.openstreetmap.org/?mlat=${s[2]}&mlon=${s[3]}#map=18/${s[2]}/${s[3]}`, `${x('map')}<span class="vh">${col()} ${esc(s[0])}${s[1] ? ', ' + esc(street(s)) : ''}</span>`, 'link')}</li>`).join('')}</ul>${few.length < l.length ? `<button type="button" class="link" data-all="${c}">${x('all', Math.min(40, l.length - few.length))}</button>` : ''}`;
  };
  const count = c => shops[c].length > 1 ? x('sn', shops[c].length) : x('s1'), promo = c => PROMO[c.replace('sup', '')] ? `<p>${ext(PROMO[c.replace('sup', '')], x('promo'), 'plk')}</p>` : '';
  const row = (c, bar, txt) => `<li><details data-c="${c}" ${open.has(c) ? 'open' : ''}><summary><span class="ln"><b>${CHAIN[c]}</b><span class="muted">${count(c)}</span></span>${bar}</summary><div class="lvin">${txt}${promo(c)}${places(c)}</div></details></li>`;
  const one = lv.length < 2, max = lv.length ? lv.at(-1).x : 1, bars = lv.map(z => row(z.c, one ? '' : `<span class="lb" aria-hidden="true"><i style="width:${100 / max}%"></i>${z.x > 1 ? `<i class="up" style="width:${(z.x - 1) / max * 100}%"></i>` : ''}</span><span class="pr">${Math.round((z.x - 1) * 100) ? `+${Math.round((z.x - 1) * 100)}${lang === 'fr' ? '\u00a0' : ''}%` : x('least')}</span>`, one ? '' : `<p class="fine">${x('on', num(z.n, 0))}${['u', 'carrefour'].includes(z.c) ? ` ${x('mix')}` : ''}</p>`));
  const cut = !allC && lv.length > 4, top = cut ? 3 : lv.length;
  const chains = `<div class="lvls">${old ? `<p class="empty">${x('gone')}</p>` : one ? `<h3>${x('shops')}</h3><p>${x('near')}</p>${lv.length ? '' : `<p>${x('n0')}</p>`}<ul class="lv flat">${bars}</ul>` : `<h3>${x('same')}</h3><p>${x('sameL', { n: CHAIN[C[0]] })}</p><ol class="lv">${bars.slice(0, top).join('')}</ol>${cut ? `<button type="button" class="link" id="wall">${x('allC', lv.length)}</button>` : ''}<p class="fine">${x('near')} ${x('close')}</p>`}${other.length ? `${old ? '' : `<h4>${x(one ? 'few1' : 'few')}</h4>`}<ul class="lv flat">${other.map(c => row(c, '', '')).join('')}</ul>` : ''}</div>`;

  // ---------- 2. your list, in one shop or in several ----------
  const help = `<p class="wh">${x('help')} <a href="#/deals/ru">${x('ru')}</a> <a href="#/deals/aid">${x('aid')}</a></p>`;
  let mid = '';
  if (C.length && list.length) {
    // The shop shown first: the cheapest one among those where we know nearly as many prices as anywhere. The one you chose is kept on the phone.
    const all = C.map(c => [c, basket(P, list, c, C, code, today)]), most = Math.max(...all.map(([, b]) => b.one.length)), good = all.find(([, b]) => b.one.length >= .8 * most);
    const pick = store.get('chain', ''), c = C.includes(pick) ? pick : good[0], b = all.find(z => z[0] === c)[1], n = CHAIN[c];
    const when = z => ext(`https://prices.openfoodfacts.org/prices/${z.id}`, `${z.local ? x('here', { n: T, d: day(z.date) }) : z.city ? x('there', { n: esc(z.city), d: day(z.date) }) : x('nowhere', { d: day(z.date) })}<span class="vh">. ${x('proof')}</span>`);
    const fold = (k, h, body) => `<details class="fold" data-c="${k}" ${open.has(k) ? 'open' : ''}><summary>${h}</summary>${body}</details>`;
    const move = k => { const v = P.trend?.[k]; return v && Math.abs(v[0]) > 2 ? `<br>${x(v[0] > 0 ? 'up' : 'down', { n: Math.abs(v[0]), m: v[1] })}` : ''; };
    const N = new Map(needs(list).map(o => [o.k, o])), big = z => { const o = N.get(z.k); return o?.by === 'g' && o.n && z.n * z.size >= 2 * o.n ? ` (${x('big', size(Math.round(o.n), z.unit))})` : ''; };
    const line = (z, who) => `<li><span class="pn"><b>${esc(foodName(z.k))}</b><span><span lang="fr">${z.n > 1 ? `${z.n} × ` : ''}${esc(z.name)}</span>${z.unit === 'pc' ? '' : `, ${size(z.size, z.unit)}`}${big(z)}</span><small>${who ? `${CHAIN[z.chain]}, ` : ''}${when(z)}${move(z.k)}</small></span><span class="pc"><b>${euro(z.cost)}</b><small>${per(z)}</small></span></li>`;
    const veg = b.veg.map(k => [k, P.veg[k]]).filter(([, v]) => v[4] >= oldest(today)), lost = b.veg.filter(k => !veg.some(v => v[0] === k));
    // Both ways of shopping are about the SAME foods: those with a price in the shop chosen. The rest is counted apart, in both.
    const sev = mode === 'best' && C.length > 1, rows = sev ? b.best : b.one, rest = b.none.filter(z => z.other).map(z => z.other), gone = [...b.none.filter(z => !z.other).map(z => z.k), ...lost], of = b.of + lost.length;
    const sum = l => l.reduce((t, z) => t + z.cost, 0), d = Math.round((b.total - b.low) * 100) / 100, names = l => l.length > 1 ? l.slice(0, -1).join(', ') + L(X.and) + l.at(-1) : l[0], known = o => x(o.one.length === 1 ? 'kn1' : 'kn', { n: o.one.length, m: o.of + lost.length });
    mid = `<div class="wlist"><h3>${C.length > 1 ? x('list') : x('listAt', n)}</h3>${C.length > 1 ? seg('wmode', [['one', x('one')], ['best', x('best')]], mode, x('list')) + `<label class="lab">${x('shop')}<select id="wshop">${all.map(([k, o]) => `<option value="${k}" ${k === c ? 'selected' : ''}>${CHAIN[k]}${col()} ${known(o)}</option>`).join('')}</select></label>` : ''}
      ${rows.length ? `<p class="wtot" aria-live="polite"><b>${euro(sum(rows))}</b> <b>${known(b)}</b></p>` : ''}${sev && rows.length ? `<p>${d < .005 ? x('eq0', { c: n }) : x(d <= b.total * .05 ? 'eq' : 'less', { d: `<b>${euro(d)}</b>`, c: n, l: names([...new Set(b.best.map(z => z.chain))].map(k => CHAIN[k])) })}</p>` : ''}
      ${rows.length && rows.some(z => !z.local) ? `<p>${x(rows.some(z => z.local) ? 'away1' : 'away', T)}</p>` : ''}${rows.length && b.veg.length ? `<p>${x('noVeg', b.veg.map(k => esc(foodName(k).toLowerCase())).join(', '))}</p>` : ''}
      ${rows.length * 2 < of ? `<p>${x('little')}</p>` : ''}
      ${rows.length ? `<ul class="wp">${rows.map(z => line(z, sev)).join('')}</ul>` : ''}${rest.length ? fold('rest', x(rest.length > 1 ? 'rest' : 'rest1', { n: rest.length, a: euro(sum(rest)) }), `<ul class="wp">${rest.map(z => line(z, true)).join('')}</ul>`) : ''}${gone.length + own.length ? `<p class="gone"><b>${x('noneB')}${col()}</b> ${[...gone.map(k => esc(foodName(k))), ...own.map(esc)].join(', ')}</p>` : ''}
      ${veg.length ? fold('veg', x('vegT', veg.length), `<p>${x('vegL')}</p><ul class="wp">${veg.map(([k, v]) => `<li><span class="pn"><b>${esc(foodName(k))}</b><small>${x('rd', v[3])}</small></span><span class="pc"><b>${v[1] === v[2] ? euro(v[1]) : x('btw', { a: euro(v[1]), b: euro(v[2]) })}</b><small>${v[0] === 'pc' ? L(['each', 'l’unité']) : L(['a kilo', 'le kilo'])}</small></span></li>`).join('')}</ul>`) : ''}${rows.length || rest.length ? `<p class="fine">${x('range')}</p>` : ''}${help}</div>`;
  } else if (C.length) mid = `<div class="wlist"><h3>${x('list')}</h3><p>${x('empty')}</p></div>`;

  const had = el.contains(document.activeElement) && document.activeElement, back = had && (had.id ? '#' + had.id : had.dataset.v ? `[data-seg=wmode] [data-v=${had.dataset.v}]` : had.matches('summary') ? `[data-c=${had.parentNode.dataset.c}] summary` : '');
  el.innerHTML = `<h2>${x('h')}</h2><p class="wtown"><b>${x('inT', T)}</b> <button type="button" class="link" id="wtown">${x('change')}</button></p>${!old && P.date < ymd(new Date(Date.now() - 30 * 864e5)) ? `<p class="note">${x('old')}</p>` : ''}<div class="wgrid">${mid || (list.length ? help : '')}${chains}</div>
    <p class="fine read">${x('src', { l: ext('https://opendatacommons.org/licenses/odbl/1-0/', 'ODbL'), p: ext('https://prices.openfoodfacts.org/', 'Open Prices, Open Food Facts'), a: day(P.since), b: day(P.date), o: ext('https://www.openstreetmap.org/copyright', L(['OpenStreetMap contributors', 'contributeurs OpenStreetMap'])), d: day(M.date) })}</p>`;
  if (back) $(back, el)?.focus({ preventScroll: true });
  $('#wtown').onclick = () => choose(el, M, true);
  el.querySelectorAll('details').forEach(e => e.ontoggle = () => e.open ? open.add(e.dataset.c) : open.delete(e.dataset.c));
  el.querySelectorAll('[data-all]').forEach(e => e.onclick = () => { const c = e.dataset.all, at = e.previousElementSibling.children.length; full.set(c, (full.get(c) || 10) + 40); e.closest('.lvin').innerHTML = `${promo(c)}${places(c)}`; $(`[data-c=${c}] .places`).children[at].querySelector('a').focus(); });
  if ($('[data-seg=wmode]', el)) $('[data-seg=wmode]', el).onclick = e => { const b = e.target.closest('button'); if (b) { mode = b.dataset.v; if (mode === 'best') open.add('rest'); b.focus(); where(el); } };
  if ($('#wall')) $('#wall').onclick = () => { allC = true; where(el).then(() => $(`[data-c=${C[3]}] summary`)?.focus()); };
  if ($('#wshop')) $('#wshop').onchange = e => { store.set('chain', e.target.value); where(el); };
}
// Is the Crous place you kept in this town, or next to it? (about 10 km)
const shopsNear = (shops, at) => Object.values(shops).flat().some(s => far(at, [s[2], s[3]]) < .008);

function choose(el, M, again) {
  el.innerHTML = `<h2>${x('h')}</h2><p>${x('l')}</p><form class="wpick"><label class="lab">${x('town')}<input type="search" id="wq" placeholder="${x('ph')}" autocomplete="off" spellcheck="false"></label><div id="wout" aria-live="polite"></div>${again ? `<button type="button" class="link" id="wback">${L(['Cancel', 'Annuler'])}</button>` : ''}</form>`;
  const all = Object.entries(M.v).map(([c, n]) => [c, n, norm(n).replace(/[^a-z]+/g, ' ')]), out = $('#wout');
  const find = () => { const w = norm($('#wq').value).replace(/[^a-z]+/g, ' ').trim().replace(/\bst\b/g, 'saint').replace(/\bste\b/g, 'sainte'); return w ? all.filter(z => (' ' + z[2]).includes(' ' + w)).sort((a, b) => a[2].indexOf(w) - b[2].indexOf(w) || a[2].length - b[2].length) : []; };
  const go = c => { store.set('city', c); allC = false; open.clear(); full.clear(); where(el).then(() => land('#where h2')); };
  const draw = () => { const f = find(), l = f.slice(0, 6), m = f.length - l.length; out.innerHTML = l.length ? `<div class="row">${l.map(z => `<button type="button" class="chip" data-city="${z[0]}">${esc(z[1])}${all.some(o => o !== z && o[1] === z[1]) ? ` (${z[0].slice(0, 2)})` : ''}</button>`).join('')}</div>${m ? `<p class="fine">${x(m > 1 ? 'moreT' : 'moreT1', m)}</p>` : ''}` : $('#wq').value.trim() ? `<p class="empty">${x('noT')}</p>` : ''; out.querySelectorAll('[data-city]').forEach(b => b.onclick = () => go(b.dataset.city)); };
  $('#wq').oninput = draw; $('.wpick', el).onsubmit = e => { e.preventDefault(); const l = find(); if (l.length) go(l[0][0]); };
  if (again) { $('#wq').focus(); $('#wback').onclick = () => where(el).then(() => land('#wtown')); }
}
