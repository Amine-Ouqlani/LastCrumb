// The LastCrumb – shared helpers and interface text ([en, fr]).
import { S, R } from './data.js';
export { art, stand, plateSvg, PLATE } from './art.js';
export { dish, fam, FAMS } from './dish.js';
export const $ = (s, r = document) => r.querySelector(s);
let refused = false;
export const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('lc.' + k)) ?? d; } catch { return d; } },
  // A phone that refuses to save (full, or a private window) must not look as if it had: false here, and the message says it.
  set: (k, v) => { try { localStorage.setItem('lc.' + k, JSON.stringify(v)); return true; } catch { refused = true; setTimeout(() => refused && toast('')); return false; } },
  del: k => { try { localStorage.removeItem('lc.' + k); } catch {} },
};
export let lang = store.get('lang', (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en');
// Spanish is a file of its own, by the English text, read only by those who choose it.
const spanish = async () => (await import('./es.js').catch(() => ({}))).default || {}; let ES = lang === 'es' ? await spanish() : null;
export const setLang = async v => { if (v === 'es') ES ||= await spanish(); lang = v; store.set('lang', v); };
// French puts a non-breaking space inside « » and before : ; ? ! %. English uses “ ”. Done here once for every text.
export const french = s => s.replace(/«[ \u00a0]?/g, '«\u00a0').replace(/ ([»:;?!%€])/g, '\u00a0$1');
// A number never leaves its unit at the end of a line: « 12 min », « 4 °C ».
export const tie = s => s.replace(/(\d|½) (min|h|s|g|kg|ml|cl|l|cm|W|kcal|°C|€|%)(?![\p{L}’'])/gu, '$1\u00a0$2').replace(/½ (?=\p{L})|(\d) (?=c\. )/gu, (m, n) => (n || '½') + '\u00a0');
export const L = x => !Array.isArray(x) ? x : tie(lang === 'fr' ? french(x[1]) : (lang === 'es' && ES[x[0]] || x[0]).replace(/«[ \u00a0]?/g, '“').replace(/[ \u00a0]?»/g, '”'));
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const norm = s => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export const num = (v, d = 1) => (+v.toFixed(d)).toLocaleString(loc());

const T = {
  now: ['Today', 'Ce soir'], deals: ['Deals', 'Bons plans'], check: ['Still good?', 'Encore bon ?'], cook: ['Cook', 'Cuisiner'], fridge: ['Fridge', 'Frigo'], more: ['More', 'Plus'],
  checkT: ['Is it still good?', 'Encore bon ?'],
  checkL: ['Search a food or a leftover. Every answer comes with its official source.', 'Cherche un aliment ou un reste. Chaque réponse a sa source officielle.'],
  search: ['Rice, eggs, ham, soup…', 'Riz, œufs, jambon, soupe…'], all: ['All', 'Tout'],
  none: ['Not in the guide yet. Check the pack: « jusqu’au » (use by) is strict, « de préférence » (best before) is flexible.', 'Pas encore dans le guide. Regarde l’emballage : « jusqu’au » est strict, « de préférence » est souple.'],
  decoder: ['Read the date like a pro', 'Lire la date comme un pro'],
  dlcBody: ['Use by: strict. After this date, throw it away, even if it smells fine.', 'Stricte. Après cette date, on jette, même si ça sent bon.'],
  ddmBody: ['Best before: flexible. Pack intact and well stored? Still fine to eat.', 'Souple. Emballage intact et bien conservé ? Encore bon.'],
  gold: ['The 3 rules that prevent most problems', 'Les 3 règles qui évitent l’essentiel des problèmes'],
  back: ['← All foods', '← Tous les aliments'], keep: ['Keep', 'Se garde'],
  where: ['Where', 'Où'], freezer: ['Freezer', 'Congélo'], washQ: ['Wash?', 'Laver ?'], date: ['Date', 'Date'],
  wYes: ['Yes, with drinking water', 'Oui, à l\u2019eau potable'], wNo: ['No, never', 'Non, jamais'], wReady: ['Only if the pack does not say « prête à consommer » (ready to eat)', 'Seulement sans la mention « prête à consommer »'],
  dDLC: ['Strict: « use by » (DLC on French packs)', 'Stricte : « à consommer jusqu’au » (DLC)'], dDDM: ['Flexible: « best before » (DDM on French packs)', 'Souple : « de préférence avant » (DDM)'], dCheck: ['The pack says if it is strict (« use by ») or flexible (« best before »)', 'L’emballage dit si elle est stricte (« jusqu’au ») ou souple (« de préférence avant »)'],
  why: ['Why', 'Pourquoi'], doubt: ['When in doubt, throw it out. This guide does not replace the label.', 'Dans le doute, on jette. Ce guide ne remplace pas l’étiquette.'],
  src: ['Source', 'Source'], official: ['official', 'officiel'], consumer: ['consumer group', 'association de consommateurs'], toCheck: ['to re-check', 'à revérifier'],
  cookT: ['What’s cooking?', 'On cuisine quoi ?'],
  pantry: ['We assume you have oil, vinegar, salt, pepper, a little sugar, spices (paprika, cumin, curry, chilli), dried herbs and a vegetable stock cube.', 'On suppose que tu as de l’huile, du vinaigre, du sel, du poivre, un peu de sucre, des épices (paprika, cumin, curry, piment), des herbes sèches et un cube de bouillon de légumes.'],
  veg: ['Vegetarian', 'Végétarien'], quick: ['10 min max', '10 min max'], reset: ['Clear', 'Effacer'],
  have: ['You have', 'Tu as'], missing: ['missing', 'manque'], perPortion: ['per portion', 'la portion'],
  gs: ['Starch', 'Féculents'], gp: ['Protein', 'Protéines'], gv: ['Veg and fruit', 'Légumes et fruits'], gd: ['Dairy', 'Produits laitiers'], gx: ['Cupboard', 'Placard'],
  priceNote: ['Prices are estimates per portion (French supermarket, Dec 2026).', 'Prix estimés par portion (supermarché français, déc. 2026).'],
  fridgeT: ['My fridge', 'Mon frigo'],
  trackT: ['What needs eating first', 'Ce qu’il faut manger en premier'],
  trackL: ['Add a leftover or a bought product: the app counts the days for you. It stays on this phone.', 'Ajoute un reste ou un produit acheté : l’appli compte les jours pour toi. Ça reste sur ce téléphone.'],
  what: ['What', 'Quoi'], type: ['Type', 'Type'], made: ['Cooked or opened on', 'Cuit ou ouvert le'], add: ['Add', 'Ajouter'],
  tLeft: ['3 days: other leftovers', '3 jours : autres restes'], tStarch: ['48 h: rice, pasta, soup, mash', '48 h : riz, pâtes, soupe, purée'], tEgg: ['24 h: with raw eggs', '24 h : aux œufs crus'], tOpen: ['Bought: see the label', 'Acheté : voir l’étiquette'],
  ex: ['e.g. chili, rice, ham', 'ex. chili, riz, jambon'],
  emptyTrack: ['Nothing yet. Add tonight’s leftovers to get a reminder of when to eat them.', 'Rien pour l’instant. Ajoute les restes de ce soir pour savoir quand les manger.'],
  tomorrow: ['Tomorrow', 'Demain'], inDays: ['{n} days', '{n} jours'], toss: ['Throw away', 'À jeter'], eatBy: ['eat by', 'jusqu’au'],
  mapT: ['Where things go', 'Où ranger quoi'], mapL: ['Tap a zone. The coldest zone must stay at 0–4 °C.', 'Touche une zone. La zone la plus froide doit rester entre 0 et 4 °C.'],
  coldQ: ['Where is your coldest zone?', 'Où est ta zone la plus froide ?'],
  coldL: ['Top or bottom, depending on the model. Look for the marking inside or in the manual, or leave a thermometer on each shelf overnight.', 'En haut ou en bas, selon le modèle. Cherche le repère à l’intérieur ou dans la notice, ou laisse un thermomètre une nuit sur chaque étagère.'],
  top: ['Top', 'En haut'], bottom: ['Bottom', 'En bas'], dunno: ['Not sure', 'Je ne sais pas'],
  coldNote: ['Until you know, keep meat, fish and dairy where the manual says, and check with a thermometer.', 'En attendant, range viande, poisson et laitages là où la notice l’indique, et vérifie au thermomètre.'],
  care: ['Keep it working', 'Bien l’entretenir'],
  care1: ['Don’t overload it: cold air must circulate.', 'Ne le surcharge pas : l’air froid doit circuler.'],
  care2: ['Never put a hot dish in, but refrigerate within 2 hours, 1 hour in very hot weather.', 'N’y mets pas de plat brûlant, mais range-le dans les 2 heures, 1 heure s’il fait très chaud.'],
  care3: ['Clean it once a month: soapy water, then rinse with slightly bleached water.', 'Nettoie-le une fois par mois : eau savonneuse, puis rinçage à l’eau légèrement javellisée.'],
  care4: ['Closest use-by dates at the front.', 'Les DLC les plus proches devant.'],
  washT: ['Wash it or not?', 'Laver ou pas ?'], washL: ['Some foods must be washed. Others must never be: washing them spreads germs or removes a protection.', 'Certains aliments se lavent. D’autres jamais : les laver répand des microbes ou enlève une protection.'],
  washYes: ['Wash', 'À laver'], washNo: ['Don’t wash', 'Ne pas laver'],
  moreT: ['Community', 'Communauté'], signup: ['Sign up', 'S’inscrire'],
  giveL: ['Sealed, non-perishable staples only: pasta, rice, lentils, canned vegetables and tomatoes, oil, spices. No bulging or rusty cans.', 'Uniquement des produits fermés et non périssables : pâtes, riz, lentilles, légumes et tomates en conserve, huile, épices. Pas de conserves bombées ou rouillées.'],
  sources: ['Sources', 'Sources'],
  sourcesL: ['Every rule in the app points to one of these. Each page was read in December 2026.', 'Chaque règle de l’appli renvoie à l’une d’elles. Chaque page a été lue en décembre 2026.'],
  about: ['About', 'À propos'],
  aboutL: ['Works offline. No account, no ads, no tracking. Your fridge, your meals, your height and your weight stay on this phone. Not medical advice.', 'Fonctionne hors ligne. Pas de compte, pas de pub, pas de pistage. Ton frigo, tes repas, ta taille et ton poids restent sur ce téléphone. Pas un avis médical.'],
  week: ['Food diary', 'Journal des repas'], stillgood: ['Still good?', 'Encore bon ?'],
  menu: ['Menu', 'Menu'], close: ['Close', 'Fermer'], del: ['Remove', 'Retirer'],
  weekL: ['Note what you eat. The plate fills up, and the app finds simple ways to make it better.', 'Note ce que tu manges. L’assiette se remplit, et l’appli trouve des améliorations simples.'],
  journal: ['Meals', 'Repas'], result: ['Results', 'Bilan'], me: ['Me', 'Moi'],
  prevW: ['Previous week', 'Semaine précédente'], nextW: ['Next week', 'Semaine suivante'], thisW: ['This week', 'Cette semaine'],
  sb: ['Breakfast', 'Matin'], sl: ['Lunch', 'Midi'], sd: ['Dinner', 'Soir'], ss: ['Snacks and drinks', 'En-cas et boissons'],
  addDish: ['Add a dish', 'Ajouter un plat'], copyY: ['Copy the day before', 'Copier la veille'],
  sizes: ['Portion', 'Portion'], zs: ['Small', 'Petite'], zn: ['Normal', 'Normale'], zl: ['Large', 'Grande'],
  okDay: ['I’ve logged everything for this day', 'J’ai tout noté pour ce jour'], okDayL: ['Daily results only use the days you tick here, so a forgotten meal does not distort them.', 'Le bilan par jour n’utilise que les jours cochés ici : un repas oublié ne le fausse pas.'],
  p0: ['Veg and fruit', 'Légumes et fruits'], p1: ['Starch', 'Féculents'], p2: ['Protein', 'Protéines'], p3: ['Dairy', 'Laitages'],
  findDish: ['Pasta, kebab, porridge…', 'Pâtes, kebab, porridge…'], recent: ['Recent', 'Récents'], mine: ['My dishes', 'Mes plats'], recipes: ['Recipes', 'Recettes'],
  noDish: ['Not in the list. Make it from its ingredients.', 'Pas dans la liste. Compose-le avec ses ingrédients.'], compose: ['Make my own dish', 'Composer mon plat'],
  composeL: ['Tick what is in it. We use normal portions, you can change the size afterwards.', 'Coche ce qu’il y a dedans. On prend des portions normales, tu changes la taille ensuite.'],
  dishName: ['Name of the dish', 'Nom du plat'], save: ['Save and add', 'Enregistrer et ajouter'], needParts: ['Give it a name and tick at least one ingredient', 'Donne un nom et coche au moins un ingrédient'],
  gst: ['Starch', 'Féculents'], gpr: ['Protein', 'Protéines'], gvg: ['Veg and fruit', 'Légumes et fruits'], gda: ['Dairy', 'Laitages'], got: ['Fats and extras', 'Gras et extras'],
  added: ['Added', 'Ajouté'], addedTo: ['Logged as eaten today', 'Noté comme mangé aujourd’hui'],
  resNone: ['Nothing to show yet', 'Rien à montrer pour l’instant'], resNoneL: ['Log a few meals, then come back here.', 'Note quelques repas, puis reviens ici.'], goLog: ['Log a meal', 'Noter un repas'],
  resOne: ['1 benchmark reached', '1 repère atteint'], resN: ['{n} benchmarks reached', '{n} repères atteints'], resIdeas: ['Ideas for your dishes', 'Des idées pour tes plats'],
  resDay: ['Based on 1 complete day.', 'Calculé sur 1 jour complet.'], resDays: ['Based on {n} complete days.', 'Calculé sur {n} jours complets.'], resTick: ['No complete day yet: tick « I’ve logged everything » on a day to get the daily results.', 'Aucun jour complet : coche « J’ai tout noté » sur un jour pour avoir le bilan par jour.'],
  ideasT: ['Improve what you already eat', 'Améliore ce que tu manges déjà'], recipeFor: ['To try', 'À essayer'],
  noIdeas: ['Nothing to fix this week. Keep going, and vary the dishes.', 'Rien à corriger cette semaine. Continue, et varie les plats.'],
  marksT: ['Did you reach the benchmarks?', 'As-tu atteint les repères ?'], marksL: ['French public health benchmarks for adults.', 'Repères de Santé publique France pour les adultes.'],
  mfv: ['Fruit and vegetables', 'Fruits et légumes'], mleg: ['Pulses', 'Légumes secs'], mwhole: ['Wholegrain starch', 'Féculents complets'], mfish: ['Fish', 'Poisson'], mdairy: ['Dairy', 'Produits laitiers'], mnuts: ['Unsalted nuts', 'Noix et amandes non salées'], mmeat: ['Meat other than poultry', 'Viande hors volaille'], mcharc: ['Cured and processed meat', 'Charcuterie'], mdrink: ['Sweet drinks and juice', 'Boissons sucrées et jus'],
  ufv: ['portion a day|portions a day', 'portion par jour|portions par jour'], uleg: ['time this week|times this week', 'fois cette semaine'], uwhole: ['time a day|times a day', 'fois par jour'], ufish: ['time this week|times this week', 'fois cette semaine'], udairy: ['portion a day|portions a day', 'portion par jour|portions par jour'], unuts: ['handful a day|handfuls a day', 'poignée par jour|poignées par jour'], umeat: ['g this week', 'g cette semaine'], ucharc: ['g this week', 'g cette semaine'], udrink: ['glass a day|glasses a day', 'verre par jour|verres par jour'],
  goal: ['benchmark', 'repère'], maxi: ['maximum', 'maximum'], oily: ['Make one of them oily: sardines, mackerel, salmon.', 'Dont un gras : sardine, maquereau, saumon.'],
  ok: ['Reached', 'Atteint'], okmax: ['Within the limit', 'Respecté'], low: ['Not enough yet', 'Il en manque'], over: ['Above the limit', 'Au-dessus'], wait: ['In progress', 'En cours'],
  needT: ['Do you eat enough?', 'Manges-tu assez ?'], energyT: ['Energy', 'Énergie'], protT: ['Protein', 'Protéines'],
  e_wait: ['Tick at least one complete day to compare.', 'Coche au moins un jour complet pour comparer.'],
  e_low: ['Probably not enough on the days you logged. Add a snack or larger portions.', 'Probablement pas assez sur les jours notés. Ajoute un en-cas ou de plus grandes portions.'],
  e_ok: ['Within your estimated range.', 'Dans ta fourchette estimée.'], e_care: ['Within the range calculated from your current weight.', 'Dans la fourchette calculée avec ton poids actuel.'],
  e_above: ['Above the estimate. That alone means little: portions are approximate and needs vary a lot.', 'Au-dessus de l’estimation. Seul, ce chiffre dit peu : les portions sont approximatives et les besoins varient beaucoup.'],
  p_ok: ['You reach the reference for your weight.', 'Tu atteins la référence pour ton poids.'], p_care: ['Compared with a reference that uses your current weight.', 'Comparé à une référence calculée avec ton poids actuel.'], p_low: ['Below the reference for your weight on the days you logged.', 'Sous la référence pour ton poids sur les jours notés.'], p_wait: ['Tick at least one complete day to compare.', 'Coche au moins un jour complet pour comparer.'],
  pRef: ['Reference for your weight', 'Référence pour ton poids'],
  yourRange: ['Your estimated range', 'Ta fourchette estimée'], youAte: ['Average logged', 'Moyenne notée'], perDay: ['a day', 'par jour'], hideK: ['Hide calories', 'Masquer les calories'], showK: ['Show calories', 'Afficher les calories'],
  careLow: ['For your height, your weight is low, so this estimate may be too low for you. The student health service can help, free of judgement.', 'Pour ta taille, ton poids est bas : cette estimation est peut-être trop faible pour toi. Le service de santé étudiante peut t’aider, sans jugement.'],
  whyNone: ['Add your age, height, weight and activity to see whether you eat enough.', 'Ajoute ton âge, ta taille, ton poids et ton activité pour savoir si tu manges assez.'], fillMe: ['Fill in my profile', 'Remplir mon profil'],
  whyMinor: ['These benchmarks and calculations are for adults, so they are hidden under 18. The ideas for your dishes still work.', 'Ces repères et calculs sont faits pour les adultes : ils sont masqués avant 18 ans. Les idées pour tes plats restent là.'],
  whySenior: ['The calculation covers ages 18 to 59 only.', 'Le calcul ne couvre que 18 à 59 ans.'],
  tasteT: ['Make your dishes more interesting', 'Rends tes plats plus intéressants'], repeatN: ['{n} times this week', '{n} fois cette semaine'], tryThis: ['Same base, another dish:', 'Même base, autre plat :'],
  method: ['How it is calculated', 'Comment c’est calculé'],
  method1: ['Energy and protein of foods: ANSES Ciqual 2025 table. Portion sizes and the content of each dish are our estimates.', 'Énergie et protéines des aliments : table Ciqual 2025 de l’ANSES. Les portions et la composition des plats sont nos estimations.'],
  method2: ['Energy range: Mifflin-St Jeor equation (weight, height, age, sex) times the FAO activity range. Protein: 0.83 g per kg a day.', 'Fourchette d’énergie : formule de Mifflin-St Jeor (poids, taille, âge, sexe) multipliée par la fourchette d’activité de la FAO. Protéines : 0,83 g par kg et par jour.'],
  method3: ['One fruit or veg portion = 80 g. One glass = 200 ml, our estimate. Juice does not count as fruit, potatoes do not count as vegetables.', 'Une portion de fruits ou légumes = 80 g. Un verre = 200 ml, notre estimation. Un jus ne compte pas comme fruit, ni les pommes de terre comme légume.'],
  method4: ['Not medical advice. It does not apply during pregnancy, breastfeeding or illness. If food worries you, talk to the student health service.', 'Pas un avis médical. Ne s’applique pas en cas de grossesse, d’allaitement ou de maladie. Si manger t’inquiète, parles-en au service de santé étudiante.'],
  meT: ['About me', 'Moi'], meL: ['Used only to estimate your needs. It stays on this phone and you can erase it.', 'Sert seulement à estimer tes besoins. Ça reste sur ce téléphone et tu peux l’effacer.'],
  age: ['Age', 'Âge'], cm: ['Height (cm)', 'Taille (cm)'], kg: ['Weight (kg)', 'Poids (kg)'], sex: ['Calculate for', 'Calculer pour'], sexf: ['Woman', 'Femme'], sexm: ['Man', 'Homme'], sexx: ['Both', 'Les deux'], sexL: ['« Both » gives a wider range.', '« Les deux » donne une fourchette plus large.'],
  act: ['Activity', 'Activité'], actl: ['Sitting', 'Assis'], actm: ['Active', 'Actif'], acth: ['Very intense', 'Très intense'], actL: ['Sitting: most of the day. Active: sport most days. Very intense: physical job or daily training.', 'Assis : presque toute la journée. Actif : du sport presque tous les jours. Très intense : travail physique ou entraînement quotidien.'],
  vegMe: ['I’m vegetarian', 'Je suis végétarien ou végétarienne'], saveMe: ['Save', 'Enregistrer'], saved: ['Saved', 'Enregistré'], badMe: ['Check the age, height and weight', 'Vérifie l’âge, la taille et le poids'],
  erase: ['Erase my meals and profile', 'Effacer mes repas et mon profil'], eraseQ: ['Erase all your meals, your dishes and your profile from this phone?', 'Effacer tous tes repas, tes plats et ton profil de ce téléphone ?'], erased: ['Erased', 'Effacé'],
  toWeek: ['Log it as eaten', 'Noter comme mangé'], backCook: ['← All recipes', '← Toutes les recettes'], steps: ['Steps', 'Étapes'], ingr2: ['Ingredients', 'Ingrédients'],
  shopT: ['Shopping list', 'Liste de courses'], shopAdd: ['Add what I’m missing to my list', 'Ajouter ce qui me manque à ma liste'], shopAll: ['Add to my list', 'Ajouter à ma liste'], shopDone: ['Shopping done', 'Courses faites'],
  full: ['Not saved: this phone refuses to keep it (full, or private browsing). It will be lost when you close the page.', 'Pas enregistré : ce téléphone refuse de le garder (plein, ou navigation privée). Ce sera perdu en fermant la page.'],
  undo: ['Undo', 'Annuler'], undone: ['Undone', 'C’est annulé'],
  ate: ['Eaten', 'Mangé'], threw: ['Thrown away', 'Jeté'], savedN: ['{n} saved from the bin', '{n} sauvé de la poubelle|{n} sauvés de la poubelle'], tossN: ['{n} thrown away', '{n} jeté|{n} jetés'], study: ['scientific paper', 'étude scientifique'],
};
// « one|many »: French counts 0 and 1,5 as singular, English only 1.
export const pick = (s, n) => { const [one, many = one] = s.split('|'); return (lang === 'fr' ? n < 2 : n === 1) ? one : many; };
export const t = (k, n) => pick(L(T[k]), n).replace('{n}', n);
export const col = () => lang === 'fr' ? '\u00a0:' : ':';

export const srcLine = keys => `<span class="src">${t('src')}${col()} ${keys.map(k => { const s = S[k]; return `<a href="${s.u}" target="_blank" rel="noopener">${esc(french(s.n))}</a>${s.v === 'cited' ? ` <span class="tag warn">${t('toCheck')}</span>` : ''}`; }).join(', ')}</span>`;
export const rule = id => { const r = R[id]; return `<div class="rule"><h3>${esc(L(r.t))}</h3>${r.l ? `<q lang="fr">${esc(french(r.l))}</q>` : ''}<p>${esc(L(r.x))}</p>${srcLine(r.s)}</div>`; };
// app.js puts the function that draws the current page here.
export const page = { redo: () => {} };
// Remember some keys, to put them back exactly as they were, then draw the page again.
export const snap = (...keys) => { const o = keys.map(k => [k, store.get(k, null)]); return () => { o.forEach(([k, v]) => v === null ? store.del(k) : store.set(k, v)); page.redo(); }; };
// With `undo`, the message stays 8 seconds and has a button. It never leaves while the pointer or the keyboard is on it. `key`: the action came from the keyboard, so the focus goes to the button.
let bye;
// A new dish, another page: undoing the older action would put back a store without it.
export const noUndo = () => $('.toast button')?.parentNode.remove();
// `also`: a second button, [label, what it does].
export function toast(msg, undo, key, also) {
  if (refused) { refused = false; msg = t('full'); undo = 0; }
  $('.toast')?.remove(); clearTimeout(bye);
  const d = document.createElement('div'); d.className = also ? 'toast two-a' : 'toast'; d.setAttribute('role', 'status'); d.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button>${t('undo')}</button>` : ''}${also ? `<button data-also>${also[0]}</button>` : ''}`; ($('dialog[open]') || document.body).append(d);
  if (undo) { const b = d.querySelector('button'); b.onclick = () => { undo(); toast(t('undone')); }; if (key) b.focus(); }
  if (also) d.querySelector('[data-also]').onclick = also[1];
  const end = () => { if (undo && d.matches(':hover,:focus-within')) bye = setTimeout(end, 1500); else d.remove(); };
  bye = setTimeout(end, undo ? 8000 : 1900 + Math.max(0, msg.length - 24) * 45);
}
// After a page is drawn again, the focus goes to something useful, not back to the top of the document.
export const land = s => { const e = $(s); if (!e) return; if (!e.matches('a,button,input,select')) e.tabIndex = -1; e.focus({ preventScroll: true }); };
// The shopping list button of the header: there only when something is left to buy.
export const cart = () => { const a = $('#cart'), n = store.get('shop', []).filter(z => !z.ok).length; if (!a) return; a.hidden = false; a.querySelector('b').textContent = n || (store.get('shop', []).length ? '✓' : ''); a.setAttribute('aria-label', `${t('shopT')}${n ? `, ${n}` : ''}`); };
export const seg = (name, opts, cur, label) => `<div class="seg" role="group" aria-label="${esc(label)}" data-seg="${name}">${opts.map(([v, txt]) => `<button type="button" data-v="${v}" aria-pressed="${v === cur}">${esc(txt)}</button>`).join('')}</div>`;
// Every page opens on a full-width colour field with one large drawing.
export const field = (h1, lead, pic, more = '', cls = '') => `<section class="field ${cls}"><div class="in hero"><div class="txt"><h1>${h1}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}${more}</div><div class="pic">${pic}</div></div></section>`;
export const euro = (c, d = 2) => lang !== 'en' ? `${c.toFixed(d).replace('.', ',')}\u00a0€` : `€${c.toFixed(d)}`;
// The only photographs: people and real things, never a dish. Each one says it is an illustration, and who took it.
const PHOTO = {
  atelier: [840, 560, 'Maarten van den Heuvel', 'Unsplash', 'https://unsplash.com/photos/EzH46XCDQRY', ['Two people chopping vegetables on a large board, seen from above.', 'Deux personnes coupent des légumes sur une grande planche, vues du dessus.'], ['Illustration photo, not our workshop: ', 'Photo d’illustration, pas notre atelier : ']],
  don: [960, 640, 'Julia M Cameron', 'Pexels', 'https://www.pexels.com/photo/a-close-up-shot-of-canned-goods-6994944/', ['Tins stacked on a table.', 'Des boîtes de conserve empilées sur une table.']],
  aides: [960, 640, 'Julia M Cameron', 'Pexels', 'https://www.pexels.com/photo/a-person-handing-over-a-box-with-food-6995221/', ['Hands passing a box of tinned food.', 'Des mains se passent une caisse de conserves.']],
};
export const photo = k => { const [w, h, by, site, u, alt, cap = ['Illustration photo: ', 'Photo d’illustration : ']] = PHOTO[k]; return `<figure class="shot"><img src="img/${k}.webp" width="${w}" height="${h}" alt="${esc(L(alt))}" loading="lazy" decoding="async"><figcaption>${L(cap)}<a href="${u}" target="_blank" rel="noopener">${by}, ${site}</a></figcaption></figure>`; };
export const loc = () => ({ fr: 'fr-FR', en: 'en-GB', es: 'es-ES' })[lang];
// The names to search in: both, and the Spanish one for those who read Spanish.
export const both = n => n.slice(0, 2).join(' ') + (lang === 'es' ? ' ' + L(n) : '');
export const hhmm = ms => new Date(ms).toLocaleTimeString(loc(), { hour: '2-digit', minute: '2-digit' });
export function sheet(html, cls = '') {
  $('dialog')?.remove();
  const d = document.createElement('dialog'); d.className = 'sheet ' + cls; d.innerHTML = html; document.body.append(d); d.showModal();
  d.addEventListener('close', () => d.remove()); d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  return d;
}
export const head = title => `<header class="shead"><h2 tabindex="-1" autofocus>${title}</h2><button class="x" data-close aria-label="${t('close')}">×</button></header>`;
export async function share(title, text) {
  try { if (navigator.share) return await navigator.share({ title, text }); await navigator.clipboard.writeText(text); toast(L(['Copied', 'Copié'])); } catch { /* cancelled */ }
}
// A reminder without any server: a calendar event the phone rings by itself.
export function calendar(title, at, note = '') {
  const z = ms => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, ''), e = s => s.replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LastCrumb//FR', 'BEGIN:VEVENT', `UID:${at}-${Math.random().toString(36).slice(2)}@lastcrumb`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(at)}`, `DTEND:${z(at + 6e5)}`, `SUMMARY:${e(title)}`, `DESCRIPTION:${e(note)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0S', `DESCRIPTION:${e(title)}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'rappel-lastcrumb.ics'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
}
