// The LastCrumb – cook: recipes from what you have, portions, step-by-step mode, week plan, shopping list.
import { ING, REC, UNIT, GROUPS, COND, R, ingName } from './data.js';
import { kindOf, vegan, pork, nut, holdsAny, ALGS } from './portion.js';
import { nutrition, foods, wireK } from './nutrition.js';
import { prep, prepCard, potOf } from './prep.js';
import { world, worldCard, passed, landName } from './world.js';
import { $, store, lang, L, tie, esc, norm, t, col, toast, snap, land, cart, loc, srcLine, seg, field, art, euro, share, head, sheet, dish, fam, FAMS, both } from './ui.js';
import { logRecipe } from './week.js';
import { setPot, RAW } from './today.js';
import { tracked, left, until } from './fridge.js';
import { offSeason, seasonVeg } from './deals.js';
import { where, till } from './where.js';
import { real, addForm, wireAdd, link, openIt, receive, cupboard, parcel } from './list.js';
import { swaps, twoHobs, oneRing, pans, basics } from './help.js';

const X = {
  q: ['Pancakes, dahl, leek…', 'Pancakes, dahl, poireau…'], haveT: ['What do you have?', 'Tu as quoi ?'], haveL: ['Tap everything you have, the closest recipes come first.', 'Touche tout ce que tu as, les recettes les plus proches passent en premier.'], other: ['Something else', 'Autre chose'], filt: ['Filters', 'Filtres'], near: ['The closest first', 'Les plus proches d’abord'], need: ['Missing: {n}', 'Il te manque : {n}'], ess: ['You have what matters', 'Tu as l’essentiel'], chk: ['Check: {n}', 'À vérifier : {n}'], riceC: ['Made with rice you already cooked', 'Se fait avec du riz déjà cuit'], seeRes: ['See the recipes', 'Voir les recettes'],
  gear: ['What do you cook with?', 'Tu cuisines avec quoi ?'], g2: ['Hob', 'Plaque'], g1: ['Microwave', 'Micro-ondes'], g0: ['Nothing', 'Rien'],
  fav: ['My favourites', 'Mes favoris'], vegan: ['Vegan', 'Végan'], n1: ['1 recipe', '1 recette'], nn: ['{n} recipes', '{n} recettes'],
  noFav: ['No favourite yet. Tap the heart on a recipe.', 'Pas encore de favori. Touche le cœur sur une recette.'], noQ: ['No recipe matches. Remove a filter.', 'Aucune recette ne correspond. Enlève un filtre.'],
  start: ['Start cooking', 'Commencer'], resume: ['Resume at step {n}', 'Reprendre à l’étape {n}'], qty: ['Amounts', 'Quantités'], runs: ['The timer keeps running', 'Le minuteur continue'], forN: ['For {n}', 'Pour {n}'], people: ['People', 'Personnes'], double: ['Cook for 2 and tomorrow’s meal is done.', 'Fais-en pour 2 : le repas de demain est prêt.'],
  step: ['Step {n}', 'Étape {n}'], next: ['Next', 'Suivant'], prev: ['Back', 'Retour'], done: ['It’s ready', 'C’est prêt'], run: ['Start {n} min', 'Lancer {n} min'], stop: ['Stop', 'Arrêter'], ding: ['Time’s up', 'C’est l’heure'],
  endT: ['Enjoy!', 'Bon appétit !'], endQ: ['Will there be leftovers?', 'Il va rester quelque chose ?'], yes: ['Yes, watch them for me', 'Oui, surveille-les'], no: ['No, all eaten', 'Non, tout mangé'], logIt: ['Add it to my week', 'L’ajouter à ma semaine'],
  planT: ['Plan my dinners', 'Prévoir mes dîners'], planL: ['Dinners chosen to share ingredients: an opened can gets finished, not forgotten.', 'Des dîners choisis pour partager les ingrédients : une boîte ouverte est finie, pas oubliée.'], dinners: ['Dinners', 'Dîners'], again: ['Suggest other dinners', 'Proposer d’autres dîners'], swap: ['Swap', 'Changer'],
  total: ['cost of the portions, not the total at the till', 'coût des portions, pas total en caisse'], full: ['You have everything', 'Tu as tout'], totalL: ['Estimate. At the till you pay for whole packs: the list says what to buy this week, and what lasts for weeks.', 'Estimation. En caisse, tu paies des paquets entiers : la liste dit quoi acheter cette semaine, et ce qui dure des semaines.'],
  half0: ['No opened can left at the end of the week.', 'Aucune boîte entamée à la fin de la semaine.'], half: ['Left open at the end: {n}. Put it in a closed box in the fridge.', 'Il restera entamé : {n}. À mettre au frigo dans une boîte fermée.'],
  left: ['Added. Left out, you have some: {n}. Enough?', 'Ajouté, sauf ce que tu as : {n}. Tu en as assez ?'], left0: ['Not added, you have some: {n}. Enough?', 'Pas ajouté, tu en as : {n}. Tu en as assez ?'], also: ['Add those too', 'Les ajouter aussi'], onTop: ['Added to what was already on your list', 'Ajouté en plus de ce qui était déjà sur ta liste'], put: ['Added to your list', 'Ajouté à ta liste'],
  toShop: ['Put it all on my list', 'Tout mettre sur ma liste'], seeL: ['See my list ({n})', 'Voir ma liste ({n})'], listL: ['Tick as you shop. It works without network.', 'Coche au fur et à mesure. Ça marche sans réseau.'], list0: ['Your list is empty. Open a recipe and add what you’re missing.', 'Ta liste est vide. Ouvre une recette et ajoute ce qui te manque.'], find: ['Find a recipe', 'Trouver une recette'], cleared: ['Ticked in « What do you have? »', 'Coché dans « Tu as quoi ? »'], week: ['To buy this week', 'À acheter cette semaine'], cup: ['Cupboard, lasts for weeks', 'Placard, dure des semaines'], used: ['Finished a pack? Tap it:', 'Un paquet est fini ? Touche-le :'], hob1: ['Only one ring? Boil {n} first, drain, cover, then do the rest.', 'Un seul feu ? Cuis d’abord {n}, égoutte, couvre, puis fais le reste.'], first: ['Finish first: {n}.', 'À finir d’abord : {n}.'], my1: ['Here, only what a microwave can do.', 'Ici, seulement ce qui se fait au micro-ondes.'], my0: ['Here, only what needs no cooking.', 'Ici, seulement ce qui se fait sans cuisson.'], shareB: ['Share', 'Partager'], planCard: ['Plan my dinners', 'Prévoir mes dîners'], planCardL: ['3, 5 or 7 evenings and one shopping list.', '3, 5 ou 7 soirs et une seule liste de courses.'], days: ['Day {n}', 'Jour {n}'],
  hasA: ['Has or may have: {n}', 'Contient ou peut contenir : {n}'], oneR: ['One ring only', 'Un seul feu'], fewW: ['Little washing-up', 'Peu de vaisselle'], avoid: ['I avoid…', 'J’évite…'], avoidL: ['We hide the recipes that have it, or may have it depending on the brand. This is no guarantee: with an allergy, read every label.', 'On cache les recettes qui en contiennent, ou peuvent en contenir selon la marque. Ce n’est pas une garantie : en cas d’allergie, lis chaque étiquette.'],
  alsoT: ['And also', 'Et aussi'], basB: ['First steps', 'Premiers pas'], basBL: ['Rice, eggs, onions: ten gestures to know.', 'Riz, œufs, oignons : dix gestes à connaître.'], cupB: ['My first cupboard', 'Mon premier placard'], cupBL: ['The basics for a first studio, with their price.', 'Les bases d’un premier studio, avec leur prix.'], parB: ['I got a food parcel', 'J’ai reçu un panier'], parBL: ['Dishes that use everything in it.', 'Des plats qui utilisent tout.'],
  swapT: ['Something missing?', 'Il te manque quelque chose ?'], swapL: ['Our ideas, not tested one by one: the taste changes, and the allergens too.', 'Nos idées, pas testées une par une : le goût change, et les allergènes aussi.'], noteT: ['My note', 'Ma note'], noteP: ['Less salt, twice the garlic…', 'Moins de sel, deux fois plus d’ail…'], noteB: ['Your note: {n}', 'Ta note : {n}'], say: ['Read aloud', 'Lire à voix haute'], sayOff: ['Stop reading', 'Arrêter la lecture'],
  bud: ['Budget at the till (optional)', 'Budget en caisse (facultatif)'], budP: ['15', '15'], budOk: ['About {a} at the till, at {c}', 'Environ {a} en caisse, chez {c}'], budNo: ['The cheapest we found: about {a} at the till, at {c}. Keep what is left of each pack for next week.', 'Le moins cher qu’on a trouvé : environ {a} en caisse, chez {c}. Ce qui reste des paquets servira la semaine d’après.'], budL: ['Whole packs, at prices really seen, often in other towns. Fruit and vegetables are counted at the high end. What you ticked in « What do you have? » is not counted.', 'Paquets entiers, à des prix vraiment vus, souvent dans d’autres villes. Fruits et légumes comptés au prix haut. Ce que tu as coché dans « Tu as quoi ? » n’est pas compté.'], budM: ['No known price, to add: {n}.', 'Sans prix connu, à ajouter : {n}.'], budE: ['The prices did not load: no total at the till.', 'Les prix ne se sont pas chargés : pas de total en caisse.'], budH: ['Too tight?', 'Trop juste ?'], budR: ['€1 meal', 'Repas à 1 €'], budA: ['Food aid', 'Les aides'],
  heart: ['Add to favourites', 'Ajouter aux favoris'], unheart: ['Remove from favourites', 'Retirer des favoris'], cookedW: ['cooked', 'cuit'], one: ['Microwave: one portion at a time. The times are for one.', 'Au micro-ondes : une portion à la fois. Les temps sont pour une seule.'],
  oldT: ['Made with leftovers: eat it all now. We only reheat once.', 'Fait avec des restes : mange tout maintenant. On ne réchauffe qu’une fois.'], oldQ: ['Made with leftovers? Then eat it all now: we only reheat once.', 'Fait avec des restes ? Alors mange tout maintenant : on ne réchauffe qu’une fois.'], close: ['Finish', 'Terminer'],
  pork: ['No pork', 'Sans porc'], halal: ['« No pork » does not mean halal or kosher: check the label of the meat.', '« Sans porc » ne veut pas dire halal ni casher : regarde l’étiquette de la viande.'], seeN: ['See all {n}', 'Voir les {n}'], more: ['Show more', 'En voir plus'], themes: ['What do you need?', 'Tu cherches quoi ?'], from: ['Inspired by: {n}', 'Inspiration : {n}'],
  openT: ['Finish what you opened', 'Finis ce que tu as ouvert'], openL: ['There will be some left: {n}.', 'Il va t’en rester : {n}.'], shareR: ['Send this recipe', 'Envoyer la recette'], boxQ: ['Fill your boxes now: small, flat portions cool faster.', 'Remplis tes boîtes maintenant : de petites portions plates refroidissent plus vite.'], boxB: ['The boxes are filled', 'Les boîtes sont remplies'], backP: ['← Cook ahead', '← Cuisiner en avance'], thawB: ['Thaw the fish before you start: think of it the day before.', 'Décongèle le poisson avant de commencer : penses-y la veille.'], th: ['{n} recipes', '{n} recettes'],
  all: ['All {n} recipes', 'Les {n} recettes'], inS: ['In season: {n}', 'De saison : {n}'],
  few: ['Not enough recipes with these filters.', 'Pas assez de recettes avec ces filtres.'],
};
const x = (k, n) => L(X[k]).replace('{n}', n);
// Recipes that start from cooked rice: the leftovers of leftovers are never tracked again (rule « reheat »: only once).
const old = i => !!REC[i].cooked;
export const buyQ = (i, k) => { const q = REC[i].q[k]; return k === 'rice' && REC[i].cooked ? [Math.round(q[0] * .035) * 10, q[1]] : q; };   // cooked rice weighs about three times dry rice
const micro = r => r.s.some(s => /microwave/i.test(s[0]));
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.4A4.9 4.9 0 0 1 12 6.6a4.9 4.9 0 0 1 9.500 1.800C21.500 12 19 15.500 12 20.500z"/></svg>';
const favs = () => store.get('fav', []);
const ok = (r, f) => !(f.no?.length && holdsAny(REC.indexOf(r), f.no).length) && (!f.one || oneRing(r)) && (!f.few || pans(r) < 2) && (!f.veg || r.veg) && (!f.vegan || vegan(r)) && (!f.pork || !pork(r)) && (!f.quick || r.m <= 10 && !r.rest) && r.k <= (f.k ?? 2);
export const pool = f => REC.map((_, i) => i).filter(i => ok(REC[i], f) && !REC[i].sweet);
const meta = (r, i) => `${r.m}\u00a0min${r.rest ? ` + ${L(r.rest)}` : ''}, ≈\u00a0${euro(r.c)}${i === undefined || store.get('hidek', false) ? '' : `, ${Math.round(nut(i).k / 10) * 10}\u00a0kcal`}`;
// « I avoid… » is chosen once, and every picture of a dish says when it has, or may have, one of these. Filters can be forgotten, a label cannot.
const warn = i => { const l = holdsAny(i, store.get('f', {}).no); return l.length ? `<span class="warn-a">${x('hasA', l.map(k => L(ALGS[k]).toLowerCase()).join(', '))}</span>` : ''; };
// Three sizes of the same thing: a row in a list, a tile in a rail, and the one big picture of a page.
export const card = (r, i, extra = '', sub = '') => `<a class="rcard" href="#/cook/${i}${sub}">${dish(i)}<span><b>${esc(L(r.n))}</b><span class="meta">${meta(r, i)}</span>${extra}${warn(i)}</span></a>`;
export const tile = i => `<a class="rtile" href="#/cook/${i}">${dish(i)}<b>${esc(L(REC[i].n))}</b><span class="meta">${meta(REC[i])}</span>${warn(i)}</a>`;
export const bigCard = (i, note = '', sub = '') => `<a class="big-dish" data-fam="${fam(i)}" href="#/cook/${i}${sub}">${dish(i)}<span class="bt"><b>${esc(L(REC[i].n))}</b><span>${meta(REC[i])}</span>${note ? `<span>${note}</span>` : ''}${warn(i)}</span></a>`;
// « What do you have? »: one ranking for home and for Cook, and never an empty answer. What uses the most of what you tapped comes first: each food used
// (up to three, so a full cupboard does not bury what is ready) makes up for one missing, and « nothing missing » wins at equal value.
// Seasonings (garlic, lemon, mustard…) never push a recipe down: they are named, to be checked.
// One that gives the dish its name (« Spaghettis ail et piment ») is a real ingredient.
const TITLE = { garlic: /\bail\b/, lemon: /citron/, mustard: /moutarde/, soy: /soja/ }, side = (k, r) => (COND.has(k) || k === 'sugar') && !TITLE[k]?.test(norm(r.n[1]));
export { side };
const fit = (r, i, sel) => ({ r, i, have: r.i.filter(k => sel.has(k) && !COND.has(k)).length, miss: r.i.filter(k => !sel.has(k) && !side(k, r)), cond: r.i.filter(k => !sel.has(k) && side(k, r)) });
export const have = (i, sel) => fit(REC[i], i, sel);
const near = o => o.miss.length - Math.min(o.have, 3) - (o.miss.length ? 0 : .5), closer = (a, b) => near(a) - near(b) || b.have - a.have || a.miss.length - b.miss.length || a.cond.length - b.cond.length || b.r.k - a.r.k || a.r.c - b.r.c;
export function rank(sel, f = {}) { const l = REC.map((r, i) => fit(r, i, sel)).filter(o => o.have && ok(o.r, f)).sort(closer), few = l.filter(o => o.miss.length < 3), out = few.length > 2 ? few : l;
  // The first three are what most people see: the one that uses the most of what you tapped is always among them.
  const top = Math.max(...out.map(o => o.have)), j = out.findIndex(o => o.have === top); if (j > 2) out.splice(2, 0, ...out.splice(j, 1)); return out; }
const names = l => l.map(k => esc(L(ING[k]).toLowerCase())).join(', ');
export const rankCard = ({ r, i, have, miss, cond }) => card(r, i, !have ? '' : `<span class="meta ${miss.length ? 'miss' : 'full'}">${miss.length ? x('need', names(miss)) : x(cond.length ? 'ess' : 'full')}</span>${!miss.length && cond.length || r.cooked ? `<span class="meta">${[...(r.cooked ? [x('riceC')] : []), ...(!miss.length && cond.length ? [x('chk', names(cond))] : [])].join('. ')}</span>` : ''}`);
export function planCard() {
  const l = (store.get('plan', {}).list || []).filter(i => REC[i]);
  return `<a class="plan-card" href="#/cook/plan"><span class="plates">${(l.length > 2 ? l : [5, 12, 8, 22, 32]).slice(0, 5).map(i => dish(i, false)).join('')}</span><span><b>${x('planCard')}</b><span>${x('planCardL')}</span></span></a>`;
}

// ---------- amounts ----------
const nb = v => { const w = Math.floor(v), h = v - w >= .5; return (w || !h ? w : '') + (h ? '½' : ''); };
export const amount = ([n, u], p = 1, k = '') => { n *= p; return tie(u === 'g' && n >= 1000 ? `${String(n / 1000).replace('.', lang === 'en' ? '.' : ',')} kg` : u === 'g' || u === 'ml' ? `${n} ${u}` : UNIT[u] ? `${nb(n)} ${lang === 'es' ? (u === 'slice' && k !== 'ham' ? ['rebanada', 'rebanadas'] : UNIT_ES[u])[n > 1 ? 1 : 0] : UNIT[u][(lang === 'fr' ? 1 : 0) + (n >= 2 || (lang === 'en' && n > 1) ? 2 : 0)]}` : nb(n)); };
// Words that can follow an amount in the steps, singular then plural.
const UNIT_ES = { can: ['lata', 'latas'], slice: ['loncha', 'lonchas'], spoon: ['cucharada', 'cucharadas'], pack: ['paquete', 'paquetes'], portion: ['porción congelada', 'porciones congeladas'], clove: ['diente', 'dientes'], tsp: ['cucharadita', 'cucharaditas'] };
const WORDS = [['patata', 'patatas'], ['porción', 'porciones'], ['huevo frito', 'huevos fritos'], ['huevo', 'huevos'], ['cebolla', 'cebollas'], ['lata', 'latas'], ['zanahoria', 'zanahorias'], ['rebanada', 'rebanadas'], ['cucharada', 'cucharadas'], ['cucharadita', 'cucharaditas'], ['taza', 'tazas'], ['sobre', 'sobres'], ['plátano', 'plátanos'], ['cubito', 'cubitos'], ['hueco', 'huecos'], ['pomme de terre', 'pommes de terre'], ['potato', 'potatoes'], ['frozen spinach portion', 'frozen spinach portions'], ['œuf', 'œufs'], ['egg', 'eggs'], ['oignon', 'oignons'], ['onion', 'onions'], ['boîte', 'boîtes'], ['can', 'cans'], ['carotte', 'carottes'], ['carrot', 'carrots'], ['tranche', 'tranches'], ['slice', 'slices'], ['cuillère', 'cuillères'], ['spoon', 'spoons'], ['teaspoon', 'teaspoons'], ['tasse', 'tasses'], ['cup', 'cups'], ['sachet', 'sachets'], ['fried egg', 'fried eggs'], ['galet', 'galets'], ['banane', 'bananes'], ['banana', 'bananas'], ['cube', 'cubes'], ['stock cube', 'stock cubes'], ['vegetable stock cube', 'vegetable stock cubes'], ['beaten egg', 'beaten eggs'], ['grated carrot', 'grated carrots'], ['puits', 'puits'], ['hollow', 'hollows'], ['tbsp', 'tbsp'], ['c. à s.', 'c. à s.'], ['g', 'g'], ['ml', 'ml']];
const RX = new RegExp(`(½|\\d+)[ \u00a0](${WORDS.flat().sort((a, b) => b.length - a.length).map(w => w.replace(/\./g, '\\.')).join('|')})(?![\\p{L}])`, 'gu');
export const scale = (s, p) => p === 1 ? s : tie(s.replace(RX, (_, n, w) => { const v = (n === '½' ? .5 : +n) * p, f = WORDS.find(z => z.includes(w)); if (w === 'ml' && v >= 1000) return `${String(v / 1000).replace('.', lang === 'en' ? '.' : ',')} l`; return `${v >= 10 ? v : nb(v)} ${f[v >= 2 || (lang !== 'fr' && v > 1) ? 1 : 0]}`; }));

// The message sits on top of the link to the list: it carries that link itself.
const seeList = () => [x('seeL', store.get('shop', []).filter(z => real(z) && !z.ok).length), () => { location.hash = '#/cook/list'; }];
// « Put it all on my list », for the dinners and for the boxes. What you already have is left out: the message names it, and the button then adds it.
export function addAll(need) {
  const own = new Set(store.get('ing', [])), rest = need.filter(([k]) => own.has(k)), b = $('#all'), had = store.get('shop', []).some(z => !z.ok && need.some(([k]) => k === z.k)), undo = snap('shop'), n = rest.map(([k, q]) => `${L(ingName(k, q[1])).toLowerCase()} (${amount(buy(q), 1, k)})`).slice(0, 3).join(', ') + (rest.length > 3 ? ` ${L(['and', 'et'])} ${rest.length - 3} ${L(rest.length > 4 ? ['more', 'autres'] : ['more', 'autre'])}` : '');
  addShop(need.filter(([k]) => !own.has(k))); toast(n ? x(rest.length < need.length ? 'left' : 'left0', n) : x(had ? 'onTop' : 'put'), undo, 0, seeList());
  if (!n) return; b.textContent = x('also'); b.onclick = () => { const undo = snap('shop'); addShop(rest); toast(t('added'), undo); b.disabled = true; };
}
// « What do you have? » is the only stock: the shopping fills it, and cooking empties it. Seasonings are never in it: they are only ever « to check ».
const stock = (keys, on) => { const s = new Set(store.get('ing', [])); keys.filter(k => ING[k] && !COND.has(k)).forEach(k => on ? s.add(k) : s.delete(k)); store.set('ing', [...s]); };
// ---------- shopping list: one page, #/cook/list, and a button in the header while it is not empty ----------
// Same thing, same unit: the amounts add up. Red lentils in grams and canned lentils are two lines.
export const addShop = list => { const l = store.get('shop', []); list.forEach(([k, q]) => { const o = l.find(z => z.k === k && !z.ok && (!q || !z.q || z.q[1] === q[1])); if (!o) l.push(q ? { k, q } : { k }); else if (q) o.q = o.q ? [o.q[0] + q[0], q[1]] : q; }); store.set('shop', l); cart(); document.querySelectorAll('.golist').forEach(e => { e.outerHTML = goList(); }); };
export const goList = () => { const n = store.get('shop', []).filter(z => real(z) && !z.ok).length; return `<a class="link golist" href="#/cook/list" ${n ? '' : 'hidden'}>${x('seeL', n)}</a>`; };
const buy = q => ['can', 'pack', 'clove', ''].includes(q[1]) ? [Math.ceil(q[0]), q[1]] : q, nameOf = z => z.t || L(ingName(z.k, z.q?.[1]));
// What lasts for weeks once bought. Everything else is for this week.
const DRY = new Set(['rice', 'pasta', 'oats', 'couscous', 'bulgur', 'polenta', 'noodles', 'ricenood', 'flour', 'peanut', 'nuts', 'raisin', 'honey', 'sugar', 'choc', 'cocoa', 'mustard', 'soy', 'powder']), lasts = z => DRY.has(z.k) || z.k === 'lentils' && z.q?.[1] === 'g';
function shopping(view, sub) {
  const render = () => {
    const all = store.get('shop', []).map((z, i) => ({ ...z, i })).filter(real), list = all.filter(z => ING[z.k]), free = all.filter(z => z.t);
    const ul = (l, g) => l.length ? `${g ? `<h3><i class="dot g-${g}"></i> ${g === 'x' ? L(['Other', 'Autre']) : t('g' + g)}</h3>` : ''}<ul class="ticks">${l.map(z => `<li><label><input type="checkbox" data-i="${z.i}" ${z.ok ? 'checked' : ''}><span>${esc(nameOf(z))}${z.q ? ` <small>${amount(buy(z.q), 1, z.k)}</small>` : ''}</span></label></li>`).join('')}</ul>` : '';
    view.innerHTML = field(t('shopT'), all.length ? x('listL') : '', art('bag', 'gold')).replace('<h1>', back('#/cook', t('backCook'))) + `<div class="in">${addForm()}<section class="${all.length ? 'shop' : ''}" id="shop">${!all.length ? `<p class="empty">${x('list0')}</p><div class="acts"><a class="btn" href="#/cook">${x('find')}</a><a class="link" href="#/cook/plan">${x('planCard')}</a><a class="link" href="#/cook/cup">${x('cupB')}</a></div>`
      : [['week', z => !lasts(z)], ['cup', lasts]].map(([h, f]) => { const l = list.filter(f), own = h === 'week' ? free : []; return l.length + own.length ? `<h2>${x(h)}</h2>${(h === 'cup' ? ul(GROUPS.flatMap(g => l.filter(z => ING[z.k][2] === g))) : GROUPS.map(g => ul(l.filter(z => ING[z.k][2] === g), g)).join('') + ul(own, l.length ? 'x' : ''))}` : ''; }).join('') + `<div class="acts"><button class="btn" id="shopsh">${x('shareB')}</button>${all.some(z => z.ok) ? `<button class="btn ghost" id="shopclr">${t('shopDone')}</button>` : ''}</div>`}</section>${list.length ? '<section id="where" class="where"></section>' : ''}</div>`;
    cart(); wireAdd(render); if (!all.length) return;
    const w = $('#where'); if (w) where(w).then(() => { w.style.minHeight = ''; });   // the list first, the prices when they come: it must open without network
    $('#shop').onchange = e => { const l = store.get('shop', []), i = e.target.dataset.i; l[+i].ok = e.target.checked; store.set('shop', l); const y = scrollY, h = $('#where')?.offsetHeight; render(); if (h) $('#where').style.minHeight = h + 'px'; scrollTo(0, y); land(`[data-i="${i}"]`); };
    $('#shopsh').onclick = () => share(t('shopT'), `${store.get('shop', []).filter(z => !z.ok && real(z)).map(z => `- ${nameOf(z)}${z.q ? ` (${amount(buy(z.q), 1, z.k)})` : ''}`).join('\n')}\n\n${openIt()}\n${link(store.get('shop', []))}`);
    if ($('#shopclr')) $('#shopclr').onclick = e => { const undo = snap('shop', 'ing'), l = store.get('shop', []); stock(l.filter(z => z.ok).map(z => z.k), 1); store.set('shop', l.filter(z => !z.ok)); render(); land('h1'); toast(x('cleared'), undo, !e.detail); };
  };
  render(); if (sub) receive(sub, render);
}

// ---------- list ----------
let q = '';
// Collections: each one answers a student's question. « High protein » and « high fibre » use the thresholds of regulation (EC) 1924/2006 on top of ours.
const THEME = {
  cheap: { n: ['End of the month', 'Fin de mois'], l: ['Less than €1 a portion, cheapest first.', 'Moins de 1 € la portion, les moins chères d’abord.'], ok: r => r.c < 1 && !r.sweet, by: i => REC[i].c, p: 24 },
  exam: { n: ['Night before an exam', 'Veille d’examen'], l: ['On the table in 10 minutes or less.', 'À table en 10 minutes ou moins.'], ok: r => r.m <= 10 && !r.rest && !r.sweet, by: i => REC[i].m, p: 25 },
  prot: { n: ['Plenty of protein', 'Plein de protéines'], l: ['At least 25 g of protein a portion, and a fifth of the energy.', 'Au moins 25 g de protéines par portion, et un cinquième de l’énergie.'], ok: (r, m) => m.p >= 25 && m.p * 4 / m.k >= .2, by: i => -nut(i).p, u: 'p', p: 149 },
  fibre: { n: ['Plenty of fibre', 'Plein de fibres'], l: ['At least 10 g of fibre a portion.', 'Au moins 10 g de fibres par portion.'], ok: (r, m) => m.b >= 10 && m.b / m.k >= .03, by: i => -nut(i).b, u: 'b', p: 90 },
  box: { n: ['To take away', 'À emporter'], l: ['Dishes that sit well in a box. Keep it in the fridge until you leave.', 'Des plats qui se tiennent bien en boîte. Au frigo jusqu’au départ.'], ok: r => r.box, by: i => REC[i].c, p: 106 },
  ice: { n: ['Good to freeze', 'Se congèle bien'], l: ['For a ★★★★ freezer only: the others cannot freeze a fresh dish.', 'Seulement pour un congélateur ★★★★ : les autres ne peuvent pas congeler un plat frais.'], ok: r => r.ice, by: i => REC[i].m, p: 37 },
  nohob: { n: ['Without a hob', 'Sans plaque'], l: ['Microwave, kettle or nothing at all.', 'Micro-ondes, bouilloire, ou rien du tout.'], ok: r => r.k < 2 && !r.sweet, by: i => REC[i].k * 100 + REC[i].m, p: 23 },
  sweet: { n: ['Breakfast and sweet', 'Petit-déj et sucré'], l: ['Porridge, pancakes, and a mug cake for the bad days.', 'Porridge, pancakes, et un mug cake pour les mauvais jours.'], ok: r => r.sweet, by: i => REC[i].m, p: 174 },
};
const gear = () => store.get('f', {}).k ?? 2;
const inTheme = k => REC.map((r, i) => i).filter(i => REC[i].k <= gear() && !holdsAny(i, store.get('f', {}).no).length && THEME[k].ok(REC[i], nut(i))).sort((a, b) => THEME[k].by(a) - THEME[k].by(b));
const plus = (k, i) => ({ p: () => `<span class="meta full">${Math.round(nut(i).p)}\u00a0g ${L(['of protein', 'de protéines'])}</span>`, b: () => `<span class="meta full">${Math.round(nut(i).b)}\u00a0g ${L(['of fibre', 'de fibres'])}</span>` })[k]?.() || '';
// A long list comes in pages: 24 dishes, then a button.
const PAGE = 24;
function pages(el, rows) {
  let n = 0; const list = document.createElement('div'), b = document.createElement('button'); list.className = 'recipes'; b.className = 'btn ghost more'; b.textContent = x('more');
  const add = () => { const at = list.children.length; list.insertAdjacentHTML('beforeend', rows.slice(n, n += PAGE).join('')); if (n >= rows.length) b.remove(); return list.children[at]; };
  el.append(list, b); add(); b.onclick = () => add()?.focus();
}
// With no filter, the page is a menu: one dish in season, the collections, the week in boxes, then six dishes of each family.
function browse(out) {
  const veg = seasonVeg(), key = r => veg.find(v => r.i[0] === v.k || r.i[1] === v.k), all = REC.map((r, i) => i);
  const S = all.filter(i => key(REC[i]) && !REC[i].sweet), day = Math.floor(Date.now() / 864e5), top = S[day * 7 % S.length];
  // Four of each, not always the same four.
  const four = l => l.length < 6 ? l : Array.from({ length: 4 }, (_, j) => l[(day + Math.floor(j * l.length / 4)) % l.length]);
  out.innerHTML = (S.length ? bigCard(top, x('inS', L(key(REC[top]).n).toLowerCase())) : '') + `<h2>${x('themes')}</h2><div class="themes">${Object.entries(THEME).map(([k, v]) => `<a class="theme" data-fam="${fam(v.p)}" href="#/cook/${k}">${dish(v.p, false)}<b>${L(v.n)}</b><span>${x('th', inTheme(k).length)}</span></a>`).join('')}</div>`
    + `<div class="duo">${prepCard()}${planCard()}${worldCard()}</div><h2 class="allh">${x('all', REC.length)}</h2>${Object.keys(FAMS).map(k => { const l = all.filter(i => fam(i) === k); return `<section class="fam" data-fam="${k}"><h3>${L(FAMS[k])}</h3><div><div class="recipes">${four(l).map(i => card(REC[i], i)).join('')}</div>${l.length > 5 ? `<button class="link" data-all="${k}">${x('seeN', l.length)}</button>` : ''}</div></section>`; }).join('')}<nav class="also" aria-label="${x('alsoT')}"><h2>${x('alsoT')}</h2>${[['basics', 'basB'], ['cup', 'cupB'], ['parcel', 'parB']].map(([h, k]) => `<a href="#/cook/${h}"><b>${x(k)}</b><span>${x(k + 'L')}</span></a>`).join('')}</nav><p class="muted">${t('priceNote')}</p>`;
  out.querySelectorAll('[data-all]').forEach(b => b.onclick = () => { const l = all.filter(i => fam(i) === b.dataset.all), el = b.previousElementSibling; el.innerHTML = l.map(i => card(REC[i], i)).join(''); b.remove(); el.firstElementChild.focus(); });
}
const COMMON = ['egg', 'pasta', 'rice', 'potato', 'onion', 'tomato', 'cheese', 'carrot', 'bread', 'tuna'], ORDER = [...new Set([...COMMON, ...Object.keys(ING)])];
const LENS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>';
const back = (href, txt) => `<a class="back" href="${href}">${txt}</a><h1>`;
function theme(view, k) {
  const T = THEME[k], l = inTheme(k);
  document.body.dataset.fam = fam(T.p);
  view.innerHTML = field(L(T.n), L(T.l) + (gear() < 2 ? ` ${x('my' + gear())}` : ''), dish(T.p, false)).replace('<h1>', back('#/cook', t('backCook'))) + `<div class="in"><h2>${x('nn', l.length)}</h2><div id="out"></div><p class="muted">${l.length ? t('priceNote') : x('noQ')}</p></div>`;
  pages($('#out'), l.map(i => card(REC[i], i, plus(T.u, i))));
}
export function cook(view, arg, sub) {
  if (arg === 'plan') return plan(view);
  if (arg === 'list') return shopping(view, sub);
  if (arg === 'cup') return cupboard(view);
  if (arg === 'parcel') return parcel(view);
  if (arg === 'basics') return basics(view, back('#/cook', t('backCook')), tile);
  if (arg === 'prep') return prep(view);
  if (arg === 'food') return foods(view, back('#/cook', t('backCook')));
  if (arg === 'world') return world(view, sub, card, back);
  if (Object.hasOwn(THEME, arg)) return theme(view, arg);
  if (arg && REC[+arg]) return recipe(view, +arg, sub);
  const sel = new Set(store.get('ing', []).filter(k => ING[k])), f = { veg: false, vegan: false, pork: false, quick: false, k: 2, fav: false, ...store.get('f', {}) };
  delete f.mine;   // the strict filter of version 7, which found nothing
  const TOG = [['quick', t('quick')], ['veg', t('veg')], ['vegan', x('vegan')], ['pork', x('pork')], ['one', x('oneR')], ['few', x('fewW')], ['fav', x('fav')]];
  const chip = k => `<button class="chip" data-k="${k}" aria-pressed="${sel.has(k)}">${esc(L(ING[k]))}</button>`;
  view.innerHTML = field(t('cookT'), '', dish(5, false), `<div class="search">${LENS}<input type="search" id="cq" placeholder="${x('q')}" aria-label="${t('recipes')}" autocomplete="off" value="${esc(q)}"></div>`) + `<div class="in cook-list">
    <section class="have" id="have"><h2>${x('haveT')}</h2><div class="row wrap" id="ings" role="group" aria-label="${x('haveT')}"></div></section>
    <details class="filt"><summary><b>${x('filt')}</b><span class="count" id="fn"></span></summary><h3>${x('gear')}</h3>${seg('gear', [['2', x('g2')], ['1', x('g1')], ['0', x('g0')]], String(f.k), x('gear'))}<div class="row togs">${TOG.map(([k, n]) => `<label class="chip tg"><input type="checkbox" data-f="${k}" ${f[k] ? 'checked' : ''}>${n}</label>`).join('')}</div><p class="fine" id="halal" ${f.pork ? '' : 'hidden'}>${x('halal')}</p><h3 id="avT">${x('avoid')}</h3><div class="row wrap" id="av" role="group" aria-labelledby="avT">${Object.entries(ALGS).map(([k, n]) => `<button type="button" class="chip" data-a="${k}" aria-pressed="${!!f.no?.includes(k)}">${esc(L(n))}</button>`).join('')}</div><p class="fine" id="avL" ${f.no?.length ? '' : 'hidden'}>${x('avoidL')}</p></details>
    <div id="out" aria-live="polite"></div></div>`;
  const found = REC.map(r => norm(both(r.n))), words = REC.map((r, i) => found[i] + ' ' + norm(r.i.map(k => both(ING[k])).join(' ')));
  // Ten common things and whatever is already picked; everything else is one tap away, in a sheet.
  const chips = () => { $('#ings').innerHTML = [...new Set([...sel, ...COMMON])].slice(0, Math.max(COMMON.length, sel.size)).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).map(chip).join('') + `<button class="chip plus" id="ingm">+ ${x('other')}</button>${sel.size ? `<button class="link" id="clr">${t('reset')}</button>` : ''}`; };
  const toggle = b => { const k = b.dataset.k; sel.has(k) ? sel.delete(k) : sel.add(k); b.setAttribute('aria-pressed', sel.has(k)); draw(); };
  const draw = () => {
    store.set('ing', [...sel]); store.set('f', f); const nf = TOG.filter(([k]) => f[k]).length + (f.k < 2) + (f.no?.length ? 1 : 0); $('#fn').textContent = nf || '';
    const w = norm(q.trim()).split(/\s+/).filter(Boolean), fv = new Set(favs()), out = $('#out');
    if (!w.length && !sel.size && !nf) return browse(out);
    const inName = o => w.every(z => found[o.i].includes(z)) ? 0 : 1;
    const l = (sel.size && !w.length ? rank(sel, f) : REC.map((r, i) => fit(r, i, sel)).filter(o => ok(o.r, f) && w.every(z => words[o.i].includes(z))).sort((a, b) => inName(a) - inName(b) || (sel.size ? closer(a, b) : 0))).filter(o => !f.fav || fv.has(o.i));
    if (!l.length) { out.innerHTML = `<p class="empty">${f.fav && !fv.size ? x('noFav') : x('noQ')}</p>${planCard()}`; return; }
    out.innerHTML = `<h2>${sel.size && !w.length ? x('near') : l.length === 1 ? x('n1') : x('nn', l.length)}</h2><div id="list"></div><p class="muted">${sel.size ? `${t('pantry')} ` : ''}${t('priceNote')}</p>${planCard()}`;
    pages($('#list'), l.map(rankCard));
  };
  // The sheet: every ingredient, by group.
  const all = () => {
    const d = sheet(`${head(x('haveT'))}<p>${x('haveL')} ${t('pantry')}</p><div class="ings">${GROUPS.map(g => `<div class="ing"><span class="glabel"><i class="dot g-${g}"></i>${t('g' + g)}</span><div class="row wrap" role="group" aria-label="${esc(t('g' + g))}">${Object.keys(ING).filter(k => ING[k][2] === g && !COND.has(k)).map(chip).join('')}</div></div>`).join('')}</div><footer class="sfoot"><button class="btn" data-close>${x('seeRes')}</button></footer>`);
    d.querySelector('.ings').onclick = e => { const b = e.target.closest('.chip'); if (b) toggle(b); };
    d.addEventListener('close', () => { if (!$('#ings')) return; chips(); $('#have').scrollIntoView({ block: 'start' }); land('#ingm'); });
  };
  $('#ings').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'ingm') return all(); if (b.id === 'clr') { sel.clear(); chips(); draw(); return land('#ings button'); } toggle(b); if (!$('#clr') === !!sel.size) { const k = b.dataset.k; chips(); land(`#ings [data-k="${k}"]`); } };
  $('#cq').oninput = e => { q = e.target.value; draw(); };
  $('.togs').onchange = e => { f[e.target.dataset.f] = e.target.checked; $('#halal').hidden = !f.pork; draw(); };
  $('#av').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const s = new Set(f.no || []), k = b.dataset.a; s.has(k) ? s.delete(k) : s.add(k); f.no = [...s]; b.setAttribute('aria-pressed', s.has(k)); $('#avL').hidden = !s.size; draw(); };
  $('[data-seg=gear]').onclick = e => { const b = e.target.closest('button'); if (!b) return; f.k = +b.dataset.v; $('[data-seg=gear]').querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z === b)); draw(); };
  chips(); draw(); if (arg === 'have') requestAnimationFrame(() => $('#have')?.scrollIntoView({ block: 'start' }));
}

// ---------- one recipe ----------
// What stays open once the dish is made: a half can, a carton of cream… with the recipes that use the same thing.
const OPEN = ['cream', 'coco', 'feta', 'mozza', 'pesto', 'houmous', 'tofu', 'goat'];
const opened = (i, p) => Object.entries(REC[i].q).filter(([k, [n, u]]) => u === 'can' ? n * p % 1 : OPEN.includes(k) && (k !== 'mozza' || n * p % 1)).map(([k]) => k);
function finishOpen(i, p) {
  const keys = opened(i, p); if (!keys.length) return '';
  const l = pool(store.get('f', {})).filter(j => j !== i).map(j => ({ j, n: keys.filter(k => k in REC[j].q).length + (opened(j, 1).some(k => keys.includes(k)) ? .5 : 0) })).filter(o => o.n).sort((a, b) => b.n - a.n || (a.j * 7 + i) % 11 - (b.j * 7 + i) % 11).slice(0, 4);
  return l.length ? `<section><h2>${x('openT')}</h2><p>${x('openL', keys.map(k => esc(L(ingName(k, 'can')).toLowerCase())).join(', '))}</p><div class="rail">${l.map(o => tile(o.j)).join('')}</div></section>` : '';
}
function recipe(view, i, sub = '') {
  // « r »: made to finish leftovers. « x3 »: part of the week in boxes, for three portions.
  const r = REC[i], sel = new Set(store.get('ing', [])), reuse = sub === 'r', boxes = /^x[1-4]$/.test(sub) ? +sub[1] : 0; let p = boxes || store.get('people', 1);
  const kind = kindOf(i), f = store.get('f', {}), owns = r.i.some(k => sel.has(k) && !COND.has(k)), alt = r.i.filter(k => !owns || !sel.has(k)).map(k => [k, swaps(i, k, f)]).filter(z => z[1].length), bad = holdsAny(i, f.no);
  const render = () => {
    const on = favs().includes(i), note = store.get('notes', {})[i] || '';
    view.innerHTML = `<section class="field f-dish"><div class="dscene">${dish(i)}</div><div class="dtxt"><a class="back" href="#/cook${boxes ? '/prep' : ''}">${boxes ? x('backP') : t('backCook')}</a><h1>${esc(L(r.n))}</h1><p class="lead">${meta(r)} ${t('perPortion')}${r.land ? `<br><a href="#/cook/world/${r.land}">${x('from', esc(landName(r.land)))}</a>` : ''}</p>${r.thaw ? `<p class="lead"><b>${x('thawB')}</b></p>` : ''}${bad.length ? `<p class="lead"><b>${x('hasA', bad.map(k => L(ALGS[k]).toLowerCase()).join(', '))}</b></p>` : ''}
      <div class="acts"><button class="btn light" id="go">${goText(i, boxes, reuse || old(i))}</button><button class="heart" id="fav" aria-pressed="${on}" aria-label="${x(on ? 'unheart' : 'heart')}">${HEART}</button></div></div></section>
      <div class="in recipe"><section class="plain parts-box"><div class="h2r"><h2>${t('ingr2')}</h2>${seg('ppl', [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']], String(p), x('people'))}</div>
        <ul class="parts">${r.i.map(k => `<li>${esc(L(ingName(k, r.q[k][1])))}<b>${amount(r.q[k], p, k)}${k === 'rice' && r.cooked ? ' ' + x('cookedW') : ''}</b></li>`).join('')}</ul>${r.thaw ? `<div class="tip"><p>${esc(L(R.thaw.x))}</p>${srcLine(R.thaw.s)}</div>` : ''}${reuse || old(i) ? `<p class="tip">${x('oldT')}</p>` : p === 1 ? `<p class="tip">${x('double')}</p>` : ''}${p > 1 && micro(r) ? `<p class="tip">${x('one')}</p>` : ''}
        <div class="acts"><button class="btn ghost" id="rs">${t(r.i.some(k => sel.has(k)) ? 'shopAdd' : 'shopAll')}</button>${goList()}</div><p class="muted">${t('pantry')}</p>${alt.length ? `<details class="method swap"><summary>${x('swapT')}</summary><ul>${alt.map(([k, l]) => `<li><b>${esc(L(ingName(k, r.q[k][1])))}${col()}</b> ${l.map(esc).join(`, ${L(['or', 'ou'])} `)}</li>`).join('')}</ul><p class="fine">${x('swapL')}</p></details>` : ''}</section>
      <section><h2>${t('steps')}</h2><ol class="steps">${r.s.map(s => `<li>${esc(scale(L(s), p))}</li>`).join('')}</ol>${twoHobs(r) ? `<p class="tip">${x('hob1', L(twoHobs(r)))}</p>` : ''}<div class="acts"><button class="link" id="rw">${t('toWeek')}</button><button class="link" id="rsh">${x('shareR')}</button></div><label class="lab note-l">${x('noteT')}<textarea id="rn" rows="2" maxlength="300" placeholder="${esc(x('noteP'))}">${esc(note)}</textarea></label></section></div>
      <div class="in after">${nutrition(i)}${boxes ? '' : finishOpen(i, p)}</div>`;
    wireK(view, () => { const y = scrollY; render(); scrollTo(0, y); });
    $('#rsh').onclick = () => share(L(r.n), `${L(r.n)} (${meta(r)})\n\n${r.i.map(k => `- ${L(ingName(k, r.q[k][1]))}${col()} ${amount(r.q[k], p, k)}`).join('\n')}\n\n${r.s.map((s, j) => `${j + 1}. ${scale(L(s), p)}`).join('\n')}\n\n${location.origin}${location.pathname}#/cook/${i}`);
    $('#go').onclick = () => go(i, p, kind, reuse || old(i), boxes, () => { const b = $('#go'); if (b) { b.textContent = goText(i, boxes, reuse || old(i)); b.focus({ preventScroll: true }); } });
    $('#fav').onclick = () => { store.set('fav', on ? favs().filter(z => z !== i) : [...favs(), i]); render(); $('#fav').focus(); };
    $('#rw').onclick = () => logRecipe(i);
    $('#rn').oninput = e => { const o = store.get('notes', {}), v = e.target.value; if (v.trim()) o[i] = v; else delete o[i]; store.set('notes', o); };
    $('[data-seg=ppl]').onclick = e => { const b = e.target.closest('button'); if (b) { p = +b.dataset.v; if (!boxes) store.set('people', p); render(); $(`[data-seg=ppl] [data-v="${p}"]`).focus(); } };
    $('#rs').onclick = () => { const miss = r.i.filter(k => !sel.has(k)), undo = snap('shop'); addShop((miss.length ? miss : r.i).map(k => { const b = buyQ(i, k); return [k, [b[0] * p, b[1]]]; })); toast(t('added'), undo, 0, seeList()); };
  };
  document.body.dataset.fam = fam(i);
  render();
}

// ---------- step by step ----------
let ac;
const beep = () => { try { ac ||= new AudioContext(); [0, .35, .7].forEach(d => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.25, ac.currentTime + d); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d + .28); o.start(ac.currentTime + d); o.stop(ac.currentTime + d + .3); }); navigator.vibrate?.([300, 120, 300, 120, 300]); } catch { /* no sound */ } };
// What is on the hob: the step and the timers live here, not in the sheet. Close it, change page or reload: they are still there. Forgotten after 6 hours.
const live = () => { const o = store.get('go', {}); for (const k in o) if (Date.now() - o[k].at > 216e5) delete o[k]; return o; };
const keep = (key, v) => { const o = live(); if (v) o[key] = { ...v, at: Date.now() }; else delete o[key]; store.set('go', o); };
// A dish made with leftovers (« /r ») has its own state: it must never come back as a fresh dish that could be kept again.
const keyOf = (i, boxes, old) => i + (boxes ? '/x' : old ? '/r' : ''), goText = (i, boxes, old) => { const z = live()[keyOf(i, boxes, old)]; return z && (z.s || Object.keys(z.t).length) ? x('resume', Math.min(z.s + 1, REC[i].s.length)) : x('start'); };
let iv, paintGo;
function ring() {
  const o = live(); let on = 0, hit = 0;
  for (const k in o) for (const T of Object.values(o[k].t)) if (!T.over && T.end <= Date.now()) { T.over = hit = 1; beep(); toast(`${x('ding')}${col()} ${L(REC[parseInt(k)].n)}`); } else if (!T.over) on++;
  if (hit) store.set('go', o);
  paintGo?.(); if (!on && !paintGo) iv = clearInterval(iv);
}
const clock = () => { iv ||= setInterval(ring, 500); };
if (Object.values(live()).some(z => Object.values(z.t).some(T => !T.over))) clock();
// The phone reads the step: hands stay in the dough. A voice installed on the phone first: some others send the text to their maker.
const VOICE = 'speechSynthesis' in globalThis, hush = () => { if (VOICE) speechSynthesis.cancel(); };
// What the voice is given: « ½ » and « 5–6 » in words.
export const aloud = s => (lang === 'es' ? s.replace(/½[ \u00a0](\p{L}+)/gu, (_, w) => `${/as?$/.test(w) ? 'media' : 'medio'} ${w}`).replace(/(\d)½/g, '$1 y medio').replace(/½/g, 'medio') : lang === 'fr' ? s.replace(/½[ \u00a0](?=\p{L})/gu, '½ ').replace(/½ (?=boîte|carotte|tasse|tranche|banane|cuill|c\. à|pomme)/g, 'une demi-').replace(/½ (?=\p{L})/gu, 'un demi-').replace(/½/g, 'et demi') : s.replace(/(\d)½/g, '$1 and a half').replace(/½/g, 'half')).replace(/(\d)–(\d)/g, `$1 ${{ fr: 'à', en: 'to', es: 'a' }[lang]} $2`);
function speak(s) {
  hush(); const u = new SpeechSynthesisUtterance(aloud(s).replace(/c\. à s\./g, 'cuillère à soupe').replace(/\btbsp\b/g, 'tablespoon')), v = speechSynthesis.getVoices().filter(z => z.lang.slice(0, 2) === lang);
  u.lang = loc(); u.voice = v.find(z => z.localService) || v[0] || null; u.rate = .95; speechSynthesis.speak(u);
}
function go(i, p, kind, old, boxes, closed) {
  const r = REC[i], N = r.s.length, used = r.i.filter(k => store.get('ing', []).includes(k)), key = keyOf(i, boxes, old), was = live()[key]; let s = Math.min(was?.s || 0, N), lock, qty = false;
  const timers = () => live()[key]?.t || {}, save = (t = timers()) => { const end = live()[key]?.end || (s >= N ? Date.now() : 0); keep(key, { s, t, ...(end && { end }) }); }, off = () => live()[key]?.end || Date.now();   // `end`: when the dish came off the heat. Answering later does not give more time.
  const awake = async () => { try { lock = await navigator.wakeLock?.request('screen'); } catch { /* the screen may sleep */ } };
  const d = sheet('<div id="gob"></div>', 'go');
  const mm = ms => { const z = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(z / 60)}:${String(z % 60).padStart(2, '0')}`; };
  const paint = paintGo = () => { const all = timers(); d.querySelectorAll('[data-t]').forEach(b => { const T = all[b.dataset.t], on = T && !T.over; b.classList.toggle('on', !!on); b.classList.toggle('over', !!T?.over); b.textContent = T?.over ? x('ding') : on ? `${mm(T.end - Date.now())}  ${x('stop')}` : x('run', b.dataset.m); });
    const other = Object.entries(all).find(([k, T]) => !T.over && +k.split('-')[0] !== s), o = $('#other'); if (o) o.textContent = other ? mm(other[1].end - Date.now()) : ''; };
  const draw = () => {
    const txt = s < N ? scale(L(r.s[s]), p) : '', mins = [...new Set([...txt.matchAll(/(\d+)(?:–\d+)?\smin/g)].map(m => +m[1]))];
    save();
    $('#gob').innerHTML = `<header class="ghead"><span>${esc(L(r.n))}</span><span class="num" id="other" aria-live="off"></span><button class="x" data-close aria-label="${t('close')}">×</button></header>
      <div class="gprog" aria-hidden="true">${r.s.map((_, k) => `<i class="${k < s ? 'past' : k === s ? 'cur' : ''}"></i>`).join('')}</div>
      ${s < N ? `<div class="gbody" tabindex="-1"><h2>${x('step', `${s + 1}/${N}`)}</h2><p class="gtxt">${esc(txt)}</p>${p > 1 && /micro/i.test(txt) ? `<p>${x('one')}</p>` : ''}${!s && store.get('notes', {})[i] ? `<p class="gnote">${esc(x('noteB', store.get('notes', {})[i]))}</p>` : ''}<div class="acts">${mins.map(m => `<button class="btn timer" data-t="${s}-${m}" data-m="${m}"></button>`).join('')}${VOICE ? `<button class="btn line" id="gs" aria-pressed="${store.get('voice', false)}">${x(store.get('voice', false) ? 'sayOff' : 'say')}</button>` : ''}</div>
        <details class="gq" ${qty ? 'open' : ''}><summary>${x('qty')}, ${x('forN', p).toLowerCase()}</summary><ul>${r.i.map(k => `<li>${esc(L(ingName(k, r.q[k][1])))}<b>${amount(r.q[k], p, k)}${k === 'rice' && r.cooked ? ' ' + x('cookedW') : ''}</b></li>`).join('')}</ul></details></div>
      <footer class="gfoot"><button class="btn line" id="gp" ${s ? '' : 'disabled'}>${x('prev')}</button><button class="btn light" id="gn">${x(s === N - 1 ? 'done' : 'next')}</button></footer>`
      : `<div class="gbody end" tabindex="-1">${dish(i, false)}<h2>${x('endT')}</h2><p class="gtxt">${x(boxes ? 'boxQ' : old ? 'oldT' : 'endQ')}</p><div class="acts col">${boxes ? `<button class="btn light" id="gx">${x('boxB')}</button>` : `${old ? '' : `<button class="btn light" id="gy">${x('yes')}</button>`}<button class="btn ${old ? 'light' : 'line'}" id="gz">${x(old ? 'close' : 'no')}</button>${old ? '' : `<p>${x('oldQ')}</p>`}<button class="link" id="gw">${x('logIt')}</button>`}</div>${used.length ? `<div class="used" role="group" aria-labelledby="usedT"><p id="usedT">${x('used')}</p><div class="row">${used.map(k => `<button class="chip" data-u="${k}" aria-pressed="${!store.get('ing', []).includes(k)}">${esc(L(ING[k]))}</button>`).join('')}</div></div>` : ''}</div>`}`;
    if (VOICE) { hush(); if (s < N) { if (store.get('voice', false)) speak(txt); $('#gs').onclick = () => { const v = !store.get('voice', false); store.set('voice', v); $('#gs').textContent = x(v ? 'sayOff' : 'say'); $('#gs').setAttribute('aria-pressed', v); v ? speak(txt) : hush(); }; } }
    // Only an answer ends the recipe: closing the last screen by mistake loses nothing.
    const end = f => () => { keep(key, null); f?.(); d.close(); };
    if (s < N) { $('#gp').onclick = () => { s--; draw(); }; $('#gn').onclick = () => { s++; draw(); }; d.querySelector('.gq').ontoggle = e => { qty = e.target.open; }; } else {
      passed(i);
      if (boxes) $('#gx').onclick = () => { const at = off(); end()(); potOf(i, at); };
      else if (!old) $('#gy').onclick = () => { const at = off(); end()(); setPot(L(r.n), kind, r.a, at); location.hash = '#/now'; };
      if (!boxes) $('#gz').onclick = end();
      d.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const gone = b.getAttribute('aria-pressed') === 'false'; stock([b.dataset.u], !gone); b.setAttribute('aria-pressed', gone); });
      if (!boxes) $('#gw').onclick = e => { logRecipe(i); e.target.disabled = true; };
    }
    d.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const k = b.dataset.t, T = timers(); try { ac ||= new AudioContext(); ac.resume(); } catch { /* no sound */ } if (T[k]) delete T[k]; else T[k] = { end: Date.now() + b.dataset.m * 6e4 }; save(T); clock(); paint(); });
    paint(); d.querySelector('.gbody').focus();
  };
  const vis = () => { if (!document.hidden) awake(); };
  document.addEventListener('visibilitychange', vis);
  d.addEventListener('close', () => { if (paintGo === paint) paintGo = null; hush(); lock?.release(); document.removeEventListener('visibilitychange', vis); if (Object.values(timers()).some(T => !T.over)) toast(x('runs')); closed?.(); });
  awake(); draw(); clock();
}

// ---------- the dinners ----------
const sum = list => { const m = {}; list.forEach(([k, [n, u]]) => { (m[k + '|' + u] ||= [k, [0, u]])[1][0] += n; }); return m; };   // { 'tomato|can': ['tomato', [1.5, 'can']] }
// What the dinners start with: raw products of the fridge, with the days they have left, then what is ticked in « What do you have? » (99: no hurry).
export const mine = () => { const m = {}; store.get('ing', []).forEach(k => { if (ING[k] && !COND.has(k)) m[k] = 99; }); tracked().forEach(r => { if (r.k === 'open' && !r.over && !r.ask && RAW[r.a]) m[RAW[r.a]] = Math.min(m[RAW[r.a]] ?? 99, left(r)[3]); }); return m; };
export function build(n, f, rnd = Math.random, own = {}, P = pool(f), loose) {
  const out = [], off = offSeason(), some = Object.keys(own).length;
  while (out.length < n && out.length < P.length) {
    const have = sum(out.flatMap(i => Object.entries(REC[i].q)));
    const best = P.filter(i => !out.includes(i)).map(i => { const r = REC[i]; let v = rnd() * 2.5 - r.i.filter(k => off.has(k)).length * 3;
      for (const k of r.i) { if (COND.has(k)) continue; const [n, u] = r.q[k], h = have[k + '|' + u]; if (h) v += u === 'can' && h[1][0] % 1 && n % 1 ? 3 : .6; else if (u === 'can' && n % 1) v -= 1; }
      // Each food you have pulls two dinners towards it, then leaves room for something else; a dish with nothing to buy comes first.
      if (some) { for (const k of r.i) if (k in own) v += out.filter(j => REC[j].i.includes(k)).length > 1 ? -3 : own[k] < 99 ? 5 : 2; if (!r.i.some(k => !(k in own) && !side(k, r))) v += 4; }
      out.slice(-2).forEach(j => { if (REC[j].i[0] === r.i[0]) v -= 3; if (REC[j].a === r.a) v -= 1.5; }); return [v, i]; }).sort((a, b) => b[0] - a[0])[0];
    out.push(best[1]);
  }
  return loose ? out : arrange(out, own);
}
// Days between two uses of the same opened can. The order of the week keeps them as close as possible.
export const gaps = l => { const at = {}, g = []; l.forEach((i, d) => Object.entries(REC[i].q).forEach(([k, [n, u]]) => { if (u === 'can' && n % 1) { if (at[k] === undefined) at[k] = d; else { g.push(d - at[k]); delete at[k]; } } })); return g; };
// What you have is cooked in the first evenings, and before its date.
function arrange(l, own = {}) {
  const has = i => REC[i].i.filter(k => k in own), early = o => o.reduce((a, i, d) => a + d * (has(i).filter(k => own[k] < 99).length * 3 + (has(i).length === REC[i].i.length ? 2 : has(i).length * .5)) + (has(i).some(k => own[k] < d && !o.slice(0, d).some(j => REC[j].i.includes(k))) ? 50 : 0), 0);
  const cost = o => early(o) + gaps(o).reduce((a, g) => a + (g - 1) * 4, 0) + o.slice(1).reduce((a, i, d) => a + (REC[i].i[0] === REC[o[d]].i[0] ? 2 : 0) + (REC[i].a === REC[o[d]].a ? 1 : 0), 0);
  let best = l, c = cost(l);
  const walk = (o, rest) => { if (!rest.length) { const z = cost(o); if (z < c) { c = z; best = o; } return; } rest.forEach((v, j) => walk([...o, v], rest.filter((_, m) => m !== j))); };
  if (c) walk([], l);
  return best;
}
// Dinners within a budget: many weeks are drawn, half of them among the cheaper dishes, and each one is priced as at the till. The one kept is under the budget and does not repeat itself; with none, the cheapest.
const needOf = (list, people, own) => Object.values(sum(list.flatMap(i => Object.keys(REC[i].q).filter(k => !(k in own)).map(k => { const [a, u] = buyQ(i, k); return [k, [a * people, u]]; })))).map(([k, q]) => ({ k, q: buy(q) }));
export function within(b, n, people, f, own, cost, tries = 60) {
  const all = pool(f), low = [...all].sort((a, b) => REC[a].c - REC[b].c).slice(0, Math.max(n * 3, all.length >> 2)), l = [];
  for (let j = 0; j < tries; j++) { const w = build(n, f, Math.random, own, j % 2 ? low : all, true); l.push({ w, ...cost(needOf(w, people, own)), v: new Set(w.map(i => REC[i].i[0])).size + new Set(w.map(i => REC[i].a)).size }); }
  const good = l.filter(z => z.sum <= b).sort((a, b) => b.v - a.v || b.sum - a.sum)[0]; return good || l.sort((a, b) => a.sum - b.sum)[0];
}
function plan(view) {
  const f = { k: 2, ...store.get('f', {}), quick: false }, p = { n: 5, p: 1, list: [], ...store.get('plan', {}) };
  p.list = p.list.filter(i => REC[i]);
  let T, E; const make = () => { const own = mine(); p.list = p.b && T && pool(f).length >= p.n ? arrange(within(p.b, p.n, p.p, f, own, T.cost).w, own) : build(p.n, f, Math.random, own); }, set = () => store.set('plan', p);
  if (!p.list.length) make();
  const render = () => {
    set();
    const need = sum(p.list.flatMap(i => Object.keys(REC[i].q).map(k => { const [a, u] = buyQ(i, k); return [k, [a * p.p, u]]; }))), half = Object.values(need).filter(([, q]) => q[1] === 'can' && q[0] % 1).map(([k, q]) => L(ingName(k, q[1])).toLowerCase());
    const eat = tracked().filter(r => !r.over && !r.ask && !r.box && r.k !== 'open').slice(0, 3);
    const cost = p.list.reduce((a, i) => a + REC[i].c * p.p, 0), bill = p.b && T && T.cost(needOf(p.list, p.p, mine())), sub = (k, a) => x(k).replace('{a}', euro(a)).replace('{c}', T.chain);
    view.innerHTML = field(x('planT'), x('planL'), `<div class="plates big" aria-hidden="true">${p.list.slice(0, 5).map(i => dish(i, false)).join('')}</div>`, `<div class="opts"><div><h2 class="h3">${x('dinners')}</h2>${seg('pn', [['3', '3'], ['5', '5'], ['7', '7']], String(p.n), x('dinners'))}</div><div><h2 class="h3">${x('people')}</h2>${seg('pp', [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']], String(p.p), x('people'))}</div><form id="budf"><div class="lab"><label for="bud">${x('bud')}</label><span class="addr"><input id="bud" type="number" inputmode="decimal" min="3" max="300" step="1" placeholder="${x('budP')}" value="${p.b || ''}"><span aria-hidden="true">€</span><button class="btn light">OK</button></span></div></form></div>`)
        .replace('<h1>', `<a class="back" href="#/cook">${t('backCook')}</a><h1>`) + `<div class="in">
      <div class="h2r sum"><p><span class="num">${euro(cost)}</span> ${x('total')}</p><button class="btn ghost" id="again">${x('again')}</button></div><p class="muted">${x('totalL')}</p>
      ${p.b ? `<div class="tip" id="bill">${bill ? `<p><b>${sub(bill.sum <= p.b ? 'budOk' : 'budNo', bill.sum)}</b></p>${bill.lost.length ? `<p>${x('budM', bill.lost.map(s => esc(s.toLowerCase())).join(', '))}</p>` : ''}<p>${x('budL')}</p>${bill.sum > p.b ? `<p>${x('budH')} <a href="#/deals/ru">${x('budR')}</a> <a href="#/deals/aid">${x('budA')}</a></p>` : ''}` : E ? `<p>${x('budE')}</p>` : ''}</div>` : ''}
      ${eat.length ? `<p class="tip">${x('first', eat.map(r => `${esc(r.t)} (${until(r)})`).join(', '))}</p>` : ''}${p.list.length < p.n ? `<p class="note">${x('few')}</p>` : ''}
      <ol class="plan n${p.list.length}">${p.list.map((i, d) => `<li><a href="#/cook/${i}">${dish(i)}<span><small>${x('days', d + 1)}</small><b>${esc(L(REC[i].n))}</b><small>${meta(REC[i])}</small></span></a><button class="link" data-swap="${d}" aria-label="${x('swap')}${col()} ${esc(L(REC[i].n))}">${x('swap')}</button></li>`).join('')}</ol>
      <p class="tip">${half.length ? x('half', half.map(esc).join(', ')) : x('half0')}</p>
      <div class="acts"><button class="btn" id="all">${x('toShop')}</button>${goList()}</div></div>`;
    view.querySelectorAll('[data-seg]').forEach(g => { g.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (g.dataset.seg === 'pn') { p.n = +b.dataset.v; make(); } else p.p = +b.dataset.v; const s = g.dataset.seg; render(); $(`[data-seg=${s}] [aria-pressed=true]`).focus(); }; });
    $('#again').onclick = () => { make(); render(); };
    $('#budf').onsubmit = e => { e.preventDefault(); const v = +$('#bud').value; p.b = v >= 3 && v <= 300 ? v : 0; prices(p.b).then(() => { if (p.b) make(); render(); land('#bud'); }); };
    view.querySelectorAll('[data-swap]').forEach(b => b.onclick = () => { const d = +b.dataset.swap, rest = pool(f).filter(i => !p.list.includes(i)); if (!rest.length) return toast(x('few')); const wide = i => gaps(p.list.map((v, j) => j === d ? i : v)).reduce((a, g) => a + g - 1, 0); p.list[d] = rest.map(i => [wide(i) + Math.random() * .9, i]).sort((a, b) => a[0] - b[0])[0][1]; render(); $(`[data-swap="${d}"]`).focus(); });
    $('#all').onclick = () => addAll(Object.values(need));
  };
  const prices = async on => { if (on && !T) try { T = await till(); E = !T; } catch { E = true; } };
  render(); if (p.b) prices(1).then(() => { if ($('#bill')) render(); });
}
export { head };
