// The LastCrumb – cook: recipes from what you have, portions, step-by-step mode, week plan, shopping list.
import { ING, REC, UNIT } from './data.js';
import { $, store, lang, L, esc, norm, t, col, toast, seg, field, art, euro, share, head, sheet, dish, fam, FAMS } from './ui.js';
import { logRecipe } from './week.js';
import { setPot } from './today.js';
import { offSeason, seasonVeg } from './deals.js';

const X = {
  q: ['Pancakes, dahl, leek…', 'Pancakes, dahl, poireau…'], haveT: ['What do you have?', 'Tu as quoi ?'], haveL: ['Tap everything you have. The closest recipes come first.', 'Touche tout ce que tu as. Les recettes les plus proches passent en premier.'],
  gear: ['What do you cook with?', 'Tu cuisines avec quoi ?'], g2: ['A hob', 'Une plaque'], g1: ['Microwave or kettle', 'Micro-ondes ou bouilloire'], g0: ['Nothing at all', 'Rien du tout'],
  mine: ['Only what I have', 'Seulement ce que j’ai'], fav: ['My favourites', 'Mes favoris'], vegan: ['Vegan', 'Végan'], n1: ['1 recipe', '1 recette'], nn: ['{n} recipes', '{n} recettes'],
  noMine: ['No recipe with only that. Add an ingredient, or untick « Only what I have ».', 'Aucune recette avec seulement ça. Ajoute un ingrédient, ou décoche « Seulement ce que j’ai ».'], noFav: ['No favourite yet. Tap the heart on a recipe.', 'Pas encore de favori. Touche le cœur sur une recette.'], noQ: ['No recipe matches. Remove a filter.', 'Aucune recette ne correspond. Enlève un filtre.'],
  start: ['Start cooking', 'Commencer'], forN: ['For {n}', 'Pour {n}'], people: ['People', 'Personnes'], double: ['Cook for 2 and tomorrow’s meal is done.', 'Fais-en pour 2 : le repas de demain est prêt.'],
  step: ['Step {n}', 'Étape {n}'], next: ['Next', 'Suivant'], prev: ['Back', 'Retour'], done: ['It’s ready', 'C’est prêt'], run: ['Start {n} min', 'Lancer {n} min'], stop: ['Stop', 'Arrêter'], ding: ['Time’s up', 'C’est l’heure'],
  endT: ['Enjoy!', 'Bon appétit !'], endQ: ['Will there be leftovers?', 'Il va rester quelque chose ?'], yes: ['Yes, watch them for me', 'Oui, surveille-les'], no: ['No, all eaten', 'Non, tout mangé'], logIt: ['Add to my week', 'Ajouter à ma semaine'],
  planT: ['Your week', 'Ta semaine'], planL: ['Dinners chosen to share ingredients: an opened can gets finished, not forgotten.', 'Des dîners choisis pour partager les ingrédients : une boîte ouverte est finie, pas oubliée.'], dinners: ['Dinners', 'Dîners'], again: ['Suggest another week', 'Proposer une autre semaine'], swap: ['Swap', 'Changer'],
  total: ['about {n} for the portions eaten', 'environ {n} pour les portions mangées'], totalL: ['Estimate. The first shop costs more: oil, rice or pasta last for several weeks.', 'Estimation. Les premières courses coûtent plus : huile, riz ou pâtes durent plusieurs semaines.'],
  half0: ['No opened can left at the end of the week.', 'Aucune boîte entamée à la fin de la semaine.'], half: ['Left open at the end: {n}. Put it in a closed box in the fridge.', 'Il restera entamé : {n}. À mettre au frigo dans une boîte fermée.'],
  toShop: ['Put it all on my list', 'Tout mettre sur ma liste'], shopGo: ['Shopping list', 'Liste de courses'], shareB: ['Share', 'Partager'], planCard: ['Plan my week', 'Prévoir ma semaine'], planCardL: ['3, 5 or 7 dinners and one shopping list.', '3, 5 ou 7 dîners et une seule liste de courses.'], days: ['Day {n}', 'Jour {n}'],
  heart: ['Add to favourites', 'Ajouter aux favoris'], unheart: ['Remove from favourites', 'Retirer des favoris'], cookedW: ['cooked', 'cuit'], one: ['Microwave: one portion at a time. The times are for one.', 'Au micro-ondes : une portion à la fois. Les temps sont pour une seule.'],
  oldT: ['Made with leftovers: eat it all now. We only reheat once.', 'Fait avec des restes : mange tout maintenant. On ne réchauffe qu’une fois.'], oldQ: ['Made with leftovers? Then eat it all now: we only reheat once.', 'Fait avec des restes ? Alors mange tout maintenant : on ne réchauffe qu’une fois.'], close: ['Finish', 'Terminer'],
  r10: ['Ready in 10 minutes', 'Prêt en 10 minutes'], r0: ['No hob needed', 'Sans plaque de cuisson'], all: ['All {n} recipes', 'Les {n} recettes'], inS: ['In season: {n}', 'De saison : {n}'],
  few: ['Not enough recipes with these filters.', 'Pas assez de recettes avec ces filtres.'],
};
const x = (k, n) => L(X[k]).replace('{n}', n);
// These recipes start from cooked rice: the leftovers of leftovers are never tracked again (rule « reheat »: only once).
const OLD = new Set([0, 10, 31]), COOKED = new Set([0, 10, 12, 31]);
const buyQ = (i, k) => { const q = REC[i].q[k]; return k === 'rice' && COOKED.has(i) ? [Math.round(q[0] * .035) * 10, q[1]] : q; };   // cooked rice weighs about three times dry rice
const micro = r => r.s.some(s => /microwave/i.test(s[0]));
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.4A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 9.500 1.800C21.500 12 19 15.500 12 20.500z"/></svg>';
const BREAKFAST = new Set([17, 19, 36]);
const ANIMAL = new Set(['egg', 'cheese', 'milk', 'yogurt', 'tuna', 'ham', 'sardine']);
const vegan = r => !r.i.some(k => ANIMAL.has(k));
const favs = () => store.get('fav', []);
export const pool = f => REC.map((_, i) => i).filter(i => (!f.veg || REC[i].veg) && (!f.quick || REC[i].m <= 10) && REC[i].k <= (f.k ?? 2) && !BREAKFAST.has(i));
const meta = r => `${r.m} min, ≈ ${euro(r.c)}`;
// Three sizes of the same thing: a row in a list, a tile in a rail, and the one big picture of a page.
export const card = (r, i, extra = '', sub = '') => `<a class="rcard" href="#/cook/${i}${sub}">${dish(i)}<span><b>${esc(L(r.n))}</b><span class="meta">${meta(r)}</span>${extra}</span></a>`;
const tile = i => `<a class="rtile" href="#/cook/${i}">${dish(i)}<b>${esc(L(REC[i].n))}</b><span class="meta">${meta(REC[i])}</span></a>`;
export const bigCard = (i, note = '', sub = '') => `<a class="big-dish" data-fam="${fam(i)}" href="#/cook/${i}${sub}">${dish(i)}<span class="bt"><b>${esc(L(REC[i].n))}</b><span>${meta(REC[i])}</span>${note ? `<span>${note}</span>` : ''}</span></a>`;
export function planCard() {
  const l = (store.get('plan', {}).list || []).filter(i => REC[i]);
  return `<a class="plan-card" href="#/cook/plan"><span class="plates">${(l.length > 2 ? l : [5, 12, 8, 22, 32]).slice(0, 5).map(i => dish(i, false)).join('')}</span><span><b>${x('planCard')}</b><span>${x('planCardL')}</span></span></a>`;
}

// ---------- amounts ----------
const nb = v => { const w = Math.floor(v), h = v - w >= .5; return (w || !h ? w : '') + (h ? '½' : ''); };
export const amount = ([n, u], p = 1) => { n *= p; return u === 'g' && n >= 1000 ? `${String(n / 1000).replace('.', lang === 'fr' ? ',' : '.')} kg` : u === 'g' || u === 'ml' ? `${n} ${u}` : u ? `${nb(n)} ${UNIT[u][(lang === 'fr' ? 1 : 0) + (n >= 2 || (lang === 'en' && n > 1) ? 2 : 0)]}` : nb(n); };
// Words that can follow an amount in the steps, singular then plural.
const WORDS = [['pomme de terre', 'pommes de terre'], ['potato', 'potatoes'], ['frozen spinach portion', 'frozen spinach portions'], ['œuf', 'œufs'], ['egg', 'eggs'], ['boîte', 'boîtes'], ['can', 'cans'], ['carotte', 'carottes'], ['carrot', 'carrots'], ['tranche', 'tranches'], ['slice', 'slices'], ['cuillère', 'cuillères'], ['spoon', 'spoons'], ['galet', 'galets'], ['banane', 'bananes'], ['banana', 'bananas'], ['cube', 'cubes'], ['stock cube', 'stock cubes'], ['puits', 'puits'], ['hollow', 'hollows'], ['tbsp', 'tbsp'], ['c. à s.', 'c. à s.'], ['g', 'g'], ['ml', 'ml']];
const RX = new RegExp(`(½|\\d+) (${WORDS.flat().sort((a, b) => b.length - a.length).map(w => w.replace(/\./g, '\\.')).join('|')})(?![\\p{L}])`, 'gu');
export const scale = (s, p) => p === 1 ? s : s.replace(RX, (_, n, w) => { const v = (n === '½' ? .5 : +n) * p, f = WORDS.find(z => z.includes(w)); if (w === 'ml' && v >= 1000) return `${String(v / 1000).replace('.', lang === 'fr' ? ',' : '.')} l`; return `${v >= 10 ? v : nb(v)} ${f[v >= 2 || (lang === 'en' && v > 1) ? 1 : 0]}`; });

// ---------- shopping list ----------
export const addShop = list => { const l = store.get('shop', []); list.forEach(([k, q]) => { const o = l.find(z => z.k === k && !z.ok); if (!o) l.push(q ? { k, q } : { k }); else if (q && o.q && o.q[1] === q[1]) o.q = [o.q[0] + q[0], q[1]]; }); store.set('shop', l); };
const buy = q => ['can', 'pack', ''].includes(q[1]) ? [Math.ceil(q[0]), q[1]] : q;
function shopCard() {
  const list = store.get('shop', []).map((z, i) => ({ ...z, i })).filter(z => ING[z.k]);
  return `<section class="shop" id="shop" ${list.length ? '' : 'hidden'}><div class="h2r"><h2>${t('shopT')}</h2>${list.length ? `<button class="link" id="shopsh">${x('shareB')}</button>` : ''}</div>${list.length ? ['v', 'p', 's', 'd'].map(g => { const l = list.filter(z => ING[z.k][2] === g); return l.length ? `<h3><i class="dot g-${g}"></i> ${t('g' + g)}</h3><ul class="ticks">${l.map(z => `<li><label><input type="checkbox" data-i="${z.i}" ${z.ok ? 'checked' : ''}><span>${esc(L(ING[z.k]))}${z.q ? ` <small>${amount(buy(z.q))}</small>` : ''}</span></label></li>`).join('')}</ul>` : ''; }).join('') + (list.some(z => z.ok) ? `<button class="btn ghost" id="shopclr">${t('shopDone')}</button>` : '') : ''}</section>`;
}
function wireShop() {
  const el = $('#shop'); if (!el) return;
  const redo = () => { el.outerHTML = shopCard(); wireShop(); };
  el.onchange = e => { const l = store.get('shop', []); l[+e.target.dataset.i].ok = e.target.checked; store.set('shop', l); redo(); };
  el.onclick = e => {
    if (e.target.id === 'shopclr') { store.set('shop', store.get('shop', []).filter(z => !z.ok)); redo(); }
    if (e.target.id === 'shopsh') share(t('shopT'), store.get('shop', []).filter(z => !z.ok && ING[z.k]).map(z => `- ${L(ING[z.k])}${z.q ? ` (${amount(buy(z.q))})` : ''}`).join('\n'));
  };
}

// ---------- list ----------
let q = '';
// With no filter, the page is a menu: one dish in season, two short rails, then everything by family.
function browse() {
  const veg = seasonVeg(), key = r => veg.find(v => r.i[0] === v.k || r.i[1] === v.k), all = REC.map((r, i) => i);
  const S = all.filter(i => key(REC[i]) && !BREAKFAST.has(i)), top = S[Math.floor(Date.now() / 864e5) % S.length];
  const rail = (k, l) => `<section class="rl"><h2>${x(k)}</h2><div class="rail">${l.filter(i => i !== top).slice(0, 8).map(tile).join('')}</div></section>`;
  return (S.length ? bigCard(top, x('inS', L(key(REC[top]).n).toLowerCase())) : '') + rail('r10', all.filter(i => REC[i].m <= 10 && REC[i].k === 2 && !BREAKFAST.has(i))) + planCard() + rail('r0', all.filter(i => REC[i].k < 2 && !BREAKFAST.has(i)))
    + `<h2 class="allh">${x('all', REC.length)}</h2>${Object.keys(FAMS).map(k => `<section class="fam" data-fam="${k}"><h3>${L(FAMS[k])}</h3><div class="recipes">${all.filter(i => fam(i) === k).map(i => card(REC[i], i)).join('')}</div></section>`).join('')}<p class="muted">${t('priceNote')}</p>`;
}
export function cook(view, arg, sub) {
  if (arg === 'plan') return plan(view);
  if (arg && REC[+arg]) return recipe(view, +arg, sub === 'r');
  const sel = new Set(store.get('ing', []).filter(k => ING[k])), f = { veg: false, quick: false, k: 2, mine: false, fav: false, ...store.get('f', {}) };
  const tog = (id, k, txt) => `<label class="chip tg"><input type="checkbox" id="${id}" ${f[k] ? 'checked' : ''}>${txt}</label>`;
  view.innerHTML = field(t('cookT'), '', dish(5, false), `<div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" id="cq" placeholder="${x('q')}" aria-label="${t('recipes')}" autocomplete="off" value="${esc(q)}"></div>
      <h3 id="gearT">${x('gear')}</h3>${seg('gear', [['2', x('g2')], ['1', x('g1')], ['0', x('g0')]], String(f.k), x('gear'))}`) + `<div class="in cook-list">
    <details class="have" ${sel.size ? 'open' : ''}><summary><b>${x('haveT')}</b><span class="muted" id="hn"></span></summary><p class="muted">${x('haveL')} ${t('pantry')}</p>
    <div class="ings" id="ings">${['v', 'p', 's', 'd'].map(g => `<div class="ing"><span class="glabel"><i class="dot g-${g}"></i>${t('g' + g)}</span><div class="row wrap" role="group" aria-label="${esc(t('g' + g))}">${Object.entries(ING).filter(([, v]) => v[2] === g).map(([k, v]) => `<button class="chip" data-k="${k}" aria-pressed="${sel.has(k)}">${esc(L(v))}</button>`).join('')}</div></div>`).join('')}</div><button class="link" id="clr">${t('reset')}</button></details>
    <div class="row togs">${tog('fm', 'mine', x('mine'))}${tog('fq', 'quick', t('quick'))}${tog('fv', 'veg', t('veg'))}${tog('fg', 'vegan', x('vegan'))}${tog('ff', 'fav', x('fav'))}</div>
    <div id="out" aria-live="polite"></div>
    ${shopCard()}</div>`;
  const draw = () => {
    store.set('ing', [...sel]); store.set('f', f); $('#hn').textContent = sel.size || '';
    const w = norm(q.trim()).split(/\s+/).filter(Boolean), fv = new Set(favs());
    let l = REC.map((r, i) => ({ r, i, have: r.i.filter(k => sel.has(k)).length })).filter(({ r, i }) => (!f.veg || r.veg) && (!f.vegan || vegan(r)) && (!f.quick || r.m <= 10) && r.k <= f.k && (!f.fav || fv.has(i)) && w.every(z => norm(r.n.join(' ') + ' ' + r.i.map(k => ING[k].slice(0, 2).join(' ')).join(' ')).includes(z)));
    if (f.mine) l = l.filter(o => o.have === o.r.i.length);
    if (!w.length && !sel.size && !f.veg && !f.vegan && !f.quick && !f.mine && !f.fav && f.k === 2) { $('#out').innerHTML = browse(); return; }
    if (sel.size) l.sort((a, b) => (a.r.i.length - a.have) - (b.r.i.length - b.have) || b.have - a.have || a.r.c - b.r.c);
    $('#out').innerHTML = l.length ? `<h2>${l.length === 1 ? x('n1') : x('nn', l.length)}</h2><div class="recipes">${l.map(({ r, i, have }) => { const miss = r.i.filter(k => !sel.has(k)); return card(r, i, !have ? '' : `<span class="meta ${miss.length ? 'miss' : 'full'}">${miss.length ? `${t('missing')}${col()} ${miss.map(k => esc(L(ING[k]).toLowerCase())).join(', ')}` : `${t('have')} ${have}/${r.i.length}`}</span>`); }).join('')}</div><p class="muted">${t('priceNote')}</p>${planCard()}` : `<p class="empty">${f.fav && !fv.size ? x('noFav') : f.mine ? x('noMine') : x('noQ')}</p>${planCard()}`;
  };
  $('#ings').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const k = b.dataset.k; sel.has(k) ? sel.delete(k) : sel.add(k); b.setAttribute('aria-pressed', sel.has(k)); draw(); };
  $('#clr').onclick = () => { sel.clear(); $('#ings').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', 'false')); draw(); };
  $('#cq').oninput = e => { q = e.target.value; draw(); };
  [['fm', 'mine'], ['fq', 'quick'], ['fv', 'veg'], ['fg', 'vegan'], ['ff', 'fav']].forEach(([id, k]) => { $('#' + id).onchange = e => { f[k] = e.target.checked; draw(); }; });
  $('[data-seg=gear]').onclick = e => { const b = e.target.closest('button'); if (!b) return; f.k = +b.dataset.v; $('[data-seg=gear]').querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z === b)); draw(); };
  draw(); wireShop();
}

// ---------- one recipe ----------
function recipe(view, i, reuse) {
  const r = REC[i], sel = new Set(store.get('ing', [])); let p = store.get('people', 1);
  const kind = r.i.some(k => ['rice', 'pasta', 'couscous', 'noodles'].includes(k)) || ['soup', 'mash'].includes(r.a) ? 'starch' : 'left';
  const render = () => {
    const on = favs().includes(i);
    view.innerHTML = `<section class="field f-dish"><div class="dscene">${dish(i)}</div><div class="dtxt"><a class="back" href="#/cook">${t('backCook')}</a><h1>${esc(L(r.n))}</h1><p class="lead">${meta(r)} ${t('perPortion')}</p>
      <div class="acts"><button class="btn light" id="go">${x('start')}</button><button class="heart" id="fav" aria-pressed="${on}" aria-label="${x(on ? 'unheart' : 'heart')}">${HEART}</button></div></div></section>
      <div class="in recipe"><section class="plain parts-box"><div class="h2r"><h2>${t('ingr2')}</h2>${seg('ppl', [['1', '1'], ['2', '2'], ['4', '4']], String(p), x('people'))}</div>
        <ul class="parts">${r.i.map(k => `<li><i class="dot g-${ING[k][2]}"></i>${esc(L(ING[k]))}<b>${amount(r.q[k], p)}${k === 'rice' && COOKED.has(i) ? ' ' + x('cookedW') : ''}</b></li>`).join('')}</ul>${reuse || OLD.has(i) ? `<p class="tip">${x('oldT')}</p>` : p === 1 ? `<p class="tip">${x('double')}</p>` : ''}${p > 1 && micro(r) ? `<p class="tip">${x('one')}</p>` : ''}
        <button class="btn ghost" id="rs">${t(r.i.some(k => sel.has(k)) ? 'shopAdd' : 'shopAll')}</button><p class="muted">${t('pantry')}</p></section>
      <section><h2>${t('steps')}</h2><ol class="steps">${r.s.map(s => `<li>${esc(scale(L(s), p))}</li>`).join('')}</ol><button class="link" id="rw">${t('toWeek')}</button></section></div><div class="in">${shopCard()}</div>`;
    $('#go').onclick = () => go(i, p, kind, reuse || OLD.has(i));
    $('#fav').onclick = () => { store.set('fav', on ? favs().filter(z => z !== i) : [...favs(), i]); render(); $('#fav').focus(); };
    $('#rw').onclick = () => logRecipe(i);
    $('[data-seg=ppl]').onclick = e => { const b = e.target.closest('button'); if (b) { p = +b.dataset.v; store.set('people', p); render(); $(`[data-seg=ppl] [data-v="${p}"]`).focus(); } };
    $('#rs').onclick = () => { const miss = r.i.filter(k => !sel.has(k)); addShop((miss.length ? miss : r.i).map(k => { const b = buyQ(i, k); return [k, [b[0] * p, b[1]]]; })); $('#shop').outerHTML = shopCard(); wireShop(); toast(t('added')); };
    wireShop();
  };
  document.body.dataset.fam = fam(i);
  render();
}

// ---------- step by step ----------
let ac;
const beep = () => { try { ac ||= new AudioContext(); [0, .35, .7].forEach(d => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.25, ac.currentTime + d); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d + .28); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + .3); }); navigator.vibrate?.([300, 120, 300, 120, 300]); } catch { /* no sound */ } };
function go(i, p, kind, old) {
  const r = REC[i], N = r.s.length, timers = {}; let s = 0, lock, iv;
  const awake = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* the screen may sleep */ } };
  const d = sheet('<div id="gob"></div>', 'go');
  const mm = ms => { const z = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(z / 60)}:${String(z % 60).padStart(2, '0')}`; };
  const paint = () => { d.querySelectorAll('[data-t]').forEach(b => { const T = timers[b.dataset.t], on = T && !T.over; b.classList.toggle('on', !!on); b.classList.toggle('over', !!T?.over); b.textContent = T?.over ? x('ding') : on ? `${mm(T.end - Date.now())}  ${x('stop')}` : x('run', b.dataset.m); });
    const other = Object.entries(timers).find(([k, T]) => !T.over && +k.split('-')[0] !== s), o = $('#other'); if (o) o.textContent = other ? mm(other[1].end - Date.now()) : ''; };
  const draw = () => {
    const txt = s < N ? scale(L(r.s[s]), p) : '', mins = [...new Set([...txt.matchAll(/(\d+)(?:–\d+)? min/g)].map(m => +m[1]))];
    $('#gob').innerHTML = `<header class="ghead"><span>${esc(L(r.n))}</span><span class="num" id="other" aria-live="off"></span><button class="x" data-close aria-label="${t('close')}">×</button></header>
      <div class="gprog" aria-hidden="true">${r.s.map((_, k) => `<i class="${k < s ? 'past' : k === s ? 'cur' : ''}"></i>`).join('')}</div>
      ${s < N ? `<div class="gbody" tabindex="-1"><h2>${x('step', `${s + 1}/${N}`)}</h2><p class="gtxt">${esc(txt)}</p>${p > 1 && /micro/i.test(txt) ? `<p>${x('one')}</p>` : ''}<div class="acts">${mins.map(m => `<button class="btn timer" data-t="${s}-${m}" data-m="${m}"></button>`).join('')}</div></div>
      <footer class="gfoot"><button class="btn line" id="gp" ${s ? '' : 'disabled'}>${x('prev')}</button><button class="btn light" id="gn">${x(s === N - 1 ? 'done' : 'next')}</button></footer>`
      : `<div class="gbody end" tabindex="-1">${dish(i, false)}<h2>${x('endT')}</h2><p class="gtxt">${x(old ? 'oldT' : 'endQ')}</p><div class="acts col">${old ? '' : `<button class="btn light" id="gy">${x('yes')}</button>`}<button class="btn ${old ? 'light' : 'line'}" id="gz">${x(old ? 'close' : 'no')}</button>${old ? '' : `<p>${x('oldQ')}</p>`}<button class="link" id="gw">${x('logIt')}</button></div></div>`}`;
    if (s < N) { $('#gp').onclick = () => { s--; draw(); }; $('#gn').onclick = () => { s++; draw(); }; } else {
      if (!old) $('#gy').onclick = () => { setPot(L(r.n), kind, r.a); d.close(); location.hash = '#/now'; };
      $('#gz').onclick = () => d.close();
      $('#gw').onclick = e => { logRecipe(i); e.target.disabled = true; };
    }
    d.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t; try { ac ||= new AudioContext(); ac.resume(); } catch { /* no sound */ } if (timers[k]) delete timers[k]; else timers[k] = { end: Date.now() + b.dataset.m * 6e4 }; paint(); });
    paint(); d.querySelector('.gbody').focus();
  };
  const vis = () => { if (!document.hidden) awake(); };
  iv = setInterval(() => { for (const k in timers) if (!timers[k].over && timers[k].end <= Date.now()) { timers[k].over = 1; beep(); toast(x('ding')); } paint(); }, 500);
  document.addEventListener('visibilitychange', vis);
  d.addEventListener('close', () => { clearInterval(iv); lock?.release(); document.removeEventListener('visibilitychange', vis); });
  awake(); draw();
}

// ---------- the week ----------
const sum = list => { const m = {}; list.forEach(([k, [n, u]]) => { (m[k] ||= [0, u])[0] += n; }); return m; };
export function build(n, f, rnd = Math.random) {
  const P = pool(f), out = [], off = offSeason();
  while (out.length < n && out.length < P.length) {
    const have = sum(out.flatMap(i => Object.entries(REC[i].q)));
    const best = P.filter(i => !out.includes(i)).map(i => { const r = REC[i]; let v = rnd() * 2.5 - r.i.filter(k => off.has(k)).length * 3;
      for (const k of r.i) if (have[k]) v += have[k][1] === 'can' && have[k][0] % 1 && r.q[k][0] % 1 ? 3 : .6; else if (r.q[k][1] === 'can' && r.q[k][0] % 1) v -= 1;
      out.slice(-2).forEach(j => { if (REC[j].i[0] === r.i[0]) v -= 3; if (REC[j].a === r.a) v -= 1.5; }); return [v, i]; }).sort((a, b) => b[0] - a[0])[0];
    out.push(best[1]);
  }
  return arrange(out);
}
// Days between two uses of the same opened can. The order of the week keeps them as close as possible.
export const gaps = l => { const at = {}, g = []; l.forEach((i, d) => Object.entries(REC[i].q).forEach(([k, [n, u]]) => { if (u === 'can' && n % 1) { if (at[k] === undefined) at[k] = d; else { g.push(d - at[k]); delete at[k]; } } })); return g; };
function arrange(l) {
  const cost = o => gaps(o).reduce((a, g) => a + (g - 1) * 4, 0) + o.slice(1).reduce((a, i, d) => a + (REC[i].i[0] === REC[o[d]].i[0] ? 2 : 0) + (REC[i].a === REC[o[d]].a ? 1 : 0), 0);
  let best = l, c = cost(l);
  const walk = (o, rest) => { if (!rest.length) { const z = cost(o); if (z < c) { c = z; best = o; } return; } rest.forEach((v, j) => walk([...o, v], rest.filter((_, m) => m !== j))); };
  if (c) walk([], l);
  return best;
}
function plan(view) {
  const f = { k: 2, ...store.get('f', {}), quick: false }, p = { n: 5, p: 1, list: [], ...store.get('plan', {}) };
  p.list = p.list.filter(i => REC[i]);
  const make = () => { p.list = build(p.n, f); }, set = () => store.set('plan', p);
  if (!p.list.length) make();
  const render = () => {
    set();
    const need = sum(p.list.flatMap(i => Object.keys(REC[i].q).map(k => { const [a, u] = buyQ(i, k); return [k, [a * p.p, u]]; }))), half = Object.entries(need).filter(([, q]) => q[1] === 'can' && q[0] % 1).map(([k]) => L(ING[k]).toLowerCase());
    const cost = p.list.reduce((a, i) => a + REC[i].c * p.p, 0);
    view.innerHTML = field(x('planT'), x('planL'), `<div class="plates big" aria-hidden="true">${p.list.slice(0, 5).map(i => dish(i, false)).join('')}</div>`, `<div class="opts"><div><h3>${x('dinners')}</h3>${seg('pn', [['3', '3'], ['5', '5'], ['7', '7']], String(p.n), x('dinners'))}</div><div><h3>${x('people')}</h3>${seg('pp', [['1', '1'], ['2', '2'], ['4', '4']], String(p.p), x('people'))}</div></div>`)
        .replace('<h1>', `<a class="back" href="#/cook">${t('backCook')}</a><h1>`) + `<div class="in">
      <div class="h2r sum"><p><span class="num">${euro(cost)}</span> ${x('total', '').trim()}</p><button class="btn ghost" id="again">${x('again')}</button></div><p class="muted">${x('totalL')}</p>
      ${p.list.length < p.n ? `<p class="note">${x('few')}</p>` : ''}
      <ol class="plan n${p.list.length}">${p.list.map((i, d) => `<li><a href="#/cook/${i}">${dish(i)}<span><small>${x('days', d + 1)}</small><b>${esc(L(REC[i].n))}</b><small>${REC[i].m} min</small></span></a><button class="link" data-swap="${d}" aria-label="${x('swap')}${col()} ${esc(L(REC[i].n))}">${x('swap')}</button></li>`).join('')}</ol>
      <p class="tip">${half.length ? x('half', half.map(esc).join(', ')) : x('half0')}</p>
      <button class="btn" id="all">${x('toShop')}</button>${shopCard()}</div>`;
    view.querySelectorAll('[data-seg]').forEach(g => { g.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (g.dataset.seg === 'pn') { p.n = +b.dataset.v; make(); } else p.p = +b.dataset.v; const s = g.dataset.seg; render(); $(`[data-seg=${s}] [aria-pressed=true]`).focus(); }; });
    $('#again').onclick = () => { make(); render(); };
    view.querySelectorAll('[data-swap]').forEach(b => b.onclick = () => { const d = +b.dataset.swap, rest = pool(f).filter(i => !p.list.includes(i)); if (!rest.length) return toast(x('few')); const wide = i => gaps(p.list.map((v, j) => j === d ? i : v)).reduce((a, g) => a + g - 1, 0); p.list[d] = rest.map(i => [wide(i) + Math.random() * .9, i]).sort((a, b) => a[0] - b[0])[0][1]; render(); $(`[data-swap="${d}"]`).focus(); });
    $('#all').onclick = () => { const own = new Set(store.get('ing', [])); addShop(Object.entries(need).filter(([k]) => !own.has(k))); $('#shop').outerHTML = shopCard(); wireShop(); toast(t('added')); $('#shop').scrollIntoView({ block: 'start' }); };
    wireShop();
  };
  render();
}
export { head };
