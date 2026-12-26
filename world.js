// The LastCrumb – around the world without leaving the kitchen: one stamp per country, earned by cooking one of its dishes.
import { REC } from './data.js';
import { store, lang, L, esc, field } from './ui.js';
import { dish, fam } from './dish.js';

const X = {
  title: ['Your kitchen passport', 'Ton passeport de cuisine'], lead: ['Cook a dish to the last step and its country is stamped.', 'Cuisine un plat jusqu’à la dernière étape et son pays est tamponné.'],
  card: ['Around the world', 'Le tour du monde'], cardL: ['{n} countries, no plane ticket.', '{n} pays, sans billet d’avion.'], got: ['{n} of {m} countries stamped', '{n} pays tamponnés sur {m}'], n1: ['1 recipe', '1 recette'], nn: ['{n} recipes', '{n} recettes'], ok: ['stamped', 'tamponné'],
  back: ['← My passport', '← Mon passeport'], all: ['← All recipes', '← Toutes les recettes'], way: ['Our quick versions, with what you find in a French supermarket. Not the grandmother’s recipe.', 'Nos versions rapides, avec ce qu’on trouve en supermarché. Pas la recette de la grand-mère.'],
};
const x = (k, n, m) => L(X[k]).replace('{n}', n).replace('{m}', m);
const lands = () => { const o = {}; REC.forEach((r, i) => { if (r.land) (o[r.land] ||= []).push(i); }); return o; };
export const landName = c => new Intl.DisplayNames([lang], { type: 'region' }).of(c.toUpperCase());
const done = () => new Set(store.get('done', []));
export const passed = i => { const d = done(); if (!d.has(i)) store.set('done', [...d, i]); };
const got = o => { const d = done(); return Object.keys(o).filter(c => o[c].some(i => d.has(i))); };
// The dish on the stamp: the one you cooked, or the first.
const face = l => l.find(i => done().has(i)) ?? l[0];
const stamp = (c, l, on) => `<span class="stamp${on ? ' on' : ''}" data-fam="${fam(face(l))}">${dish(face(l), false)}</span>`;
export function worldCard() {
  const o = lands(), g = got(o), show = [...g, ...['it', 'jp', 'mx', 'ma', 'in'].filter(c => o[c] && !g.includes(c))].slice(0, 5);
  return `<a class="plan-card world-card" href="#/cook/world"><span class="stamps">${show.map(c => stamp(c, o[c], g.includes(c))).join('')}</span><span><b>${x('card')}</b><span>${g.length ? x('got', g.length, Object.keys(o).length) : x('cardL', Object.keys(o).length)}</span></span></a>`;
}
export function world(view, c, card, back) {
  const o = lands(), g = got(o);
  if (o[c]) {
    document.body.dataset.fam = fam(face(o[c]));
    view.innerHTML = field(esc(landName(c)), x('way'), dish(face(o[c]), false)).replace('<h1>', back('#/cook/world', x('back'))) + `<div class="in"><h2>${o[c].length === 1 ? x('n1') : x('nn', o[c].length)}</h2><div class="recipes">${o[c].map(i => card(REC[i], i)).join('')}</div></div>`;
    return;
  }
  const names = Object.keys(o).map(c => [c, landName(c)]).sort((a, b) => g.includes(b[0]) - g.includes(a[0]) || a[1].localeCompare(b[1], lang));
  view.innerHTML = field(x('title'), x('lead'), dish(60, false), g.length ? `<p class="score"><b class="num">${x('got', g.length, names.length)}</b></p>` : '').replace('<h1>', back('#/cook', x('all'))) + `<div class="in"><div class="passport">${names.map(([c, n]) => { const on = g.includes(c); return `<a href="#/cook/world/${c}">${stamp(c, o[c], on)}<b>${esc(n)}</b><span class="meta">${on ? x('ok') : o[c].length === 1 ? x('n1') : x('nn', o[c].length)}</span></a>`; }).join('')}</div></div>`;
}
