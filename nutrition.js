// The LastCrumb – what is inside: one portion of a recipe, and the table of every food. Numbers only, never a verdict.
import { REC, ING, ingName } from './data.js';
import { F, D } from './food.js';
import { $, store, lang, L, esc, norm, num, t, col, seg, field, art, srcLine, both } from './ui.js';
import { parts, uncounted, macro, nut, shares, allergens, cubes } from './portion.js';

const X = {
  title: ['In one portion', 'Dans une portion'], k: ['Energy', 'Énergie'], p: ['Protein', 'Protéines'], c: ['Carbohydrates', 'Glucides'], f: ['Fat', 'Lipides'], b: ['Fibre', 'Fibres'],
  from: ['Where the energy comes from', 'D’où vient l’énergie'], hide: ['Hide the calories', 'Masquer les calories'], show: ['Show the calories', 'Afficher les calories'],
  each: ['Ingredient by ingredient', 'Ingrédient par ingrédient'], sc: ['Carbs', 'Gluc.'], sp: ['Prot.', 'Prot.'], sf: ['Fat', 'Lip.'], sb: ['Fibre', 'Fibres'], sg: ['Food', 'Aliment'], oil: ['Oil', 'Huile'], tot: ['Total', 'Total'],
  alg: ['Contains, or may contain depending on the brand', 'Contient, ou peut contenir selon la marque'], egg: ['Young child, pregnant, older or with weak immunity: cook the egg until both white and yolk are firm.', 'Jeune enfant, enceinte, âgé ou immunodéprimé : cuis l’œuf jusqu’à ce que le blanc et le jaune soient fermes.'], algN: ['Always read the labels if you have an allergy.', 'Lis toujours les étiquettes si tu as une allergie.'], algO: ['We did not spot any of the main allergens in our list, but this is no guarantee: check every label, and whatever you add.', 'Nous n’avons pas repéré les principaux allergènes dans notre liste, mais ce n’est pas une garantie : vérifie chaque étiquette, et ce que tu ajoutes.'],
  cube: ['The stock cube or sachet may add, depending on the brand:', 'Le cube ou le sachet peut ajouter, selon la marque :'],
  est: ['Our estimate, from average foods and the amounts of the recipe. Your brand and your spoon of oil change it. Salt is not counted: it depends on your hand and on the stock cube.', 'Notre estimation, à partir d’aliments moyens et des quantités de la recette. Ta marque et ta cuillère d’huile la changent. Le sel n’est pas compté : il dépend de ta main et du cube de bouillon.'],
  unc: ['Not counted, no value in our table: {n}.', 'Non compté, sans valeur dans notre table : {n}.'],
  all: ['Look up any food', 'Chercher un autre aliment'],
  fT: ['What’s inside?', 'Il y a quoi dedans ?'], fL: ['Energy, protein, carbohydrates, fat and fibre in foods, everyday dishes and our recipes.', 'Énergie, protéines, glucides, lipides et fibres des aliments, des plats de tous les jours et de nos recettes.'], ph: ['Lentils, kebab, rice…', 'Lentilles, kebab, riz…'],
  food: ['Foods', 'Aliments'], dish: ['Dishes', 'Plats'], rec: ['Our recipes', 'Nos recettes'], per: ['Amount', 'Quantité'], p100: ['For 100 g', 'Pour 100 g'], por: ['For a usual portion', 'Pour une portion'], sort: ['Sort by', 'Trier par'], az: ['Name', 'Nom'],
  none: ['Nothing with that name.', 'Rien à ce nom.'], cooked: ['Rice, pasta, lentils and meat: weighed cooked.', 'Riz, pâtes, lentilles et viande : pesés cuits.'], dishL: ['For one usual portion. The make-up of each dish is our estimate.', 'Pour une portion habituelle. La composition de chaque plat est notre estimation.'],
};
const x = k => L(X[k]);
const KEYS = ['p', 'c', 'f', 'b'], noK = () => store.get('hidek', false);
const kc = v => num(Math.round(v / (v < 100 ? 1 : 10)) * (v < 100 ? 1 : 10), 0), gr = v => v > 0 && v < .5 ? '<\u00a01' : num(v, 0);
const line = (name, sub, m, href) => `<tr><th scope="row">${href ? `<a href="${href}">${esc(name)}</a>` : esc(name)}${sub ? `<small>${sub}</small>` : ''}</th>${noK() ? '' : `<td>${kc(m.k)}</td>`}${KEYS.map(k => `<td>${gr(m[k])}</td>`).join('')}</tr>`;
const table = (rows, foot = '') => `<table class="ntab"><thead><tr><th scope="col">${x('sg')}</th>${noK() ? '' : '<th scope="col">kcal</th>'}${KEYS.map(k => `<th scope="col"><abbr title="${x(k)} (g)">${x('s' + k)}</abbr></th>`).join('')}</tr></thead><tbody>${rows}</tbody>${foot && `<tfoot>${foot}</tfoot>`}</table>`;

export function nutrition(i) {
  const m = nut(i), s = shares(m), order = [['c', s[0]], ['f', s[1]], ['p', s[2]], ['b', s[3]]], alg = allergens(i), cb = cubes(i);
  const val = { p: m.p, c: m.c, f: m.f, b: m.b };
  return `<section class="nutri" id="nutri"><h2>${x('title')}</h2>
    <dl class="macros">${noK() ? '' : `<div class="m-k"><dt>${x('k')}</dt><dd>${kc(m.k)} <small>kcal</small></dd></div>`}${['p', 'c', 'f', 'b'].map(k => `<div><dt><i class="sw s-${k}"></i>${x(k)}</dt><dd>${gr(val[k])} <small>g</small></dd></div>`).join('')}</dl>
    <p class="fine">${x('from')}</p><div class="ebar" role="img" aria-label="${x('from')}${col()} ${order.map(([k, v]) => `${x(k).toLowerCase()} ${Math.round(v)} %`).join(', ')}">${order.map(([k, v]) => `<i class="s-${k}" style="flex:${v.toFixed(1)}">${v >= 9 ? `${Math.round(v)}\u00a0%` : ''}</i>`).join('')}</div>
    <details class="method"><summary>${x('each')}</summary>${table(parts(i).map(([f, g, k]) => line(k === 'oil' ? x('oil') : L(ingName(k, REC[i].q[k]?.[1])), `${Math.round(g)} g`, macro([[f, g]]))).join(''), line(x('tot'), '', m))}<p class="fine">${x('cooked')}${uncounted(i).length ? ` ${x('unc').replace('{n}', uncounted(i).map(k => L(ING[k]).toLowerCase()).join(', '))}` : ''}</p></details>
    <p class="alg">${alg.length ? `<b>${x('alg')}${col()}</b> ${alg.map(L).join(', ').toLowerCase()}.${cb.length ? ` ${x('cube')} ${cb.map(L).join(', ').toLowerCase()}.` : ''} ${x('algN')}` : x('algO')}</p>${REC[i].i.includes('egg') ? `<p class="alg">${x('egg')} ${srcLine(['salmo', 'conso'])}</p>` : ''}
    <p class="muted">${x('est')} <a href="#/cook/food">${x('all')}</a></p>${srcLine(['ciqual'])}<br><button class="link" data-hidek>${x(noK() ? 'show' : 'hide')}</button></section>`;
}
export const wireK = (view, redo) => { const b = view.querySelector('[data-hidek]'); if (b) b.onclick = () => { store.set('hidek', !noK()); redo(); $('[data-hidek]')?.focus({ preventScroll: true }); }; };

// ---------- every food ----------
let tab = 'food', q = '', per = '100', by = 'az';
export function foods(view, back) {
  const list = () => {
    if (tab === 'food') return Object.entries(F).filter(([, f]) => f[5]).map(([k, f]) => ({ n: L([f[5], f[6]]), s: norm(both([f[5], f[6]])), g: per === '100' ? 100 : f[4], m: macro([[k, per === '100' ? 100 : f[4]]]) }));
    if (tab === 'dish') return Object.values(D).filter(d => d.p.length).map(d => ({ n: L(d.n), s: norm(both(d.n) + ' ' + d.k), m: macro(d.p) }));
    return REC.map((r, i) => ({ n: L(r.n), s: norm(both(r.n)), m: nut(i), h: '#/cook/' + i }));
  };
  view.innerHTML = field(x('fT'), x('fL'), art('salad'), `<div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="nq" placeholder="${x('ph')}" aria-label="${x('fT')}" autocomplete="off" value="${esc(q)}"></div>`).replace('<h1>', back)
    + `<div class="in plain foods"><div id="ntabs"></div><div id="nl" aria-live="polite"></div><p class="muted" id="nn"></p><button class="link" data-hidek></button><br>${srcLine(['ciqual'])}</div>`;
  const draw = () => {
    const w = norm(q.trim()).split(/\s+/).filter(Boolean), l = list().filter(o => w.every(z => o.s.includes(z)));
    l.sort(by === 'az' ? (a, b) => a.n.localeCompare(b.n, lang) : (a, b) => b.m[by] - a.m[by]);
    $('#ntabs').innerHTML = `${seg('nt', [['food', x('food')], ['dish', x('dish')], ['rec', x('rec')]], tab, x('fT'))}<div class="opts"><div>${tab === 'food' ? `<h2 class="h3">${x('per')}</h2>${seg('np', [['100', x('p100')], ['1', x('por')]], per, x('per'))}` : ''}</div><div><h3>${x('sort')}</h3>${seg('ns', [['az', x('az')], ['p', x('p')], ['b', x('b')]], by, x('sort'))}</div></div>`;
    $('#nl').innerHTML = l.length ? table(l.map(o => line(o.n, tab === 'food' && per === '1' ? `${o.g} g` : '', o.m, o.h)).join('')) : `<p class="empty">${x('none')}</p>`;
    $('#nn').textContent = x(tab === 'food' ? 'cooked' : 'dishL'); $('[data-hidek]').textContent = x(noK() ? 'show' : 'hide');
    $('#ntabs').querySelectorAll('[data-seg]').forEach(s => { s.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = s.dataset.seg, v = b.dataset.v; if (k === 'nt') tab = v; else if (k === 'np') per = v; else by = v; draw(); $(`[data-seg=${k}] [data-v="${v}"]`).focus(); }; });
  };
  $('#nq').oninput = e => { q = e.target.value; draw(); };
  wireK(view, draw); draw();
}
