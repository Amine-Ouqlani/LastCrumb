// The LastCrumb – deals: the €1 meal and Crous places nearby, unsold food, food aid, shops, seasonal produce.
// An offer is shown only with its conditions, its source and the day we checked it. After `end` it disappears by itself.
import { REC } from './data.js';
import { $, store, lang, L, esc, norm, col, field, art, photo, seg, toast, euro } from './ui.js';
import { ymd } from './nutri.js';
import { card } from './cook.js';
import { PROMO } from './where.js';
import { CHAIN } from './prices.js';

const CHECKED = '2026-12-26';
// g: group; p: sticker; n name; o offer; w who / conditions; h how; u link; s source [name, url]; sure 0 = « à vérifier »; end last day.
export const OFFERS = [
  { g: 'waste', p: ['Unsold', 'Invendus'], n: 'Too Good To Go', o: ['Surprise bags of unsold food from shops, bakeries and restaurants, at a low price.', 'Des paniers surprise d’invendus : commerces, boulangeries, restaurants, à petit prix.'], w: ['Open to everyone. Free app, you pay for the bag.', 'Pour tout le monde. Appli gratuite, tu paies le panier.'], u: 'https://www.toogoodtogo.com/fr', s: ['App Store', 'https://apps.apple.com/FR/app/id1060683933'], sure: 1 },
  { g: 'waste', p: ['−50% on average', '−50 % en moyenne'], n: 'Phenix', o: ['Unsold food from local shops. You can filter bags, for example vegetarian ones.', 'Les invendus des commerces du quartier. Tu peux filtrer les paniers, par exemple végétariens.'], w: ['Open to everyone. Free app, you pay for the bag. The discount is the one the app announces.', 'Pour tout le monde. Appli gratuite, tu paies le panier. La réduction est celle annoncée par l’appli.'], u: 'https://www.wearephenix.com/', s: ['App Store', 'https://apps.apple.com/FR/app/id1437997699'], sure: 1 },
  { g: 'waste', p: ['Free or low price', 'Gratuit ou petit prix'], n: 'HopHopFood', o: ['Food given by neighbours, baskets from shops, and a map of shared pantries.', 'Des dons entre voisins, des paniers de commerçants et la carte des garde-manger solidaires.'], w: ['Free sign-up. Shop baskets ask for a code from an association, or a signed statement in the app.', 'Inscription gratuite. Pour les paniers des commerces : un code donné par une structure, ou une attestation signée dans l’appli.'], u: 'https://www.hophopfood.org/particuliersv2/beneficiaires/', s: ['HopHopFood', 'https://www.hophopfood.org/particuliersv2/beneficiaires/'], sure: 1 },
  { g: 'aid', p: ['Free', 'Gratuit'], n: 'Cop1', o: ['Food baskets for students, in many cities.', 'Des paniers alimentaires pour les étudiants, dans de nombreuses villes.'], w: ['Students, or anyone under 26. Bring your student card or proof of enrolment.', 'Être étudiant ou avoir moins de 26 ans. Apporte ta carte étudiante ou ton certificat de scolarité.'], h: ['Sign up for each distribution on your city’s page.', 'Inscris-toi à chaque distribution, sur la page de ta ville.'], u: 'https://cop1.fr/beneficier/', s: ['Cop1', 'https://cop1.fr/foire-aux-questions/'], sure: 1 },
  { g: 'aid', p: ['Food parcel', 'Colis'], n: 'Linkee', o: ['One parcel per student at each distribution. Paris area, Bordeaux, Lille, Lyon, Marseille, Montpellier, Nantes, Toulouse.', 'Un colis par étudiant à chaque distribution. Île-de-France, Bordeaux, Lille, Lyon, Marseille, Montpellier, Nantes, Toulouse.'], w: ['Open to all students. Bring proof of enrolment.', 'Ouvert à tous les étudiants. Apporte un justificatif de scolarité.'], h: ['Create a beneficiary account, then book a distribution.', 'Crée un compte bénéficiaire, puis réserve une distribution.'], u: 'https://linkee.co/beneficiaires/', s: ['Linkee', 'https://linkee.co/beneficiaires/'], sure: 1 },
  { g: 'aid', p: ['−90% in Paris', '−90 % à Paris'], n: 'AGORAé', o: ['Student-run solidarity shops. In Paris, food costs about 10% of its usual price.', 'Des épiceries solidaires tenues par des étudiants. À Paris, les produits coûtent environ 10 % du prix habituel.'], w: ['On social criteria. Send your file to the nearest one: a committee studies it, without your name.', 'Sur critères sociaux. Dépose ton dossier à la plus proche : une commission l’étudie, sans ton nom.'], u: 'https://fage.org/projet/agorae/', s: ['CIDJ, 21/10/2026', 'https://www.cidj.com/bien-vivre/sa-consommation/precarite-etudiante-a-l-agorae-les-etudiants-font-leurs-courses-a-prix-reduits'], sure: 1 },
  { g: 'shop', p: ['10%', '10 %'], n: 'Intermarché', o: ['10% credited to your loyalty card on the shop’s own brands, up to €20 a month.', '10 % crédités sur la carte de fidélité, sur les marques de l’enseigne, jusqu’à 20 € par mois.'], w: ['Students aged 18 to 28, loyalty card and proof of enrolment. The 20% rate ended on 31 October 2026.', 'Étudiants de 18 à 28 ans, carte de fidélité et justificatif. Le taux de 20 % s’est arrêté le 31 octobre 2026.'], u: 'https://www.intermarche.com/', s: ['supermarche.com, 02/09/2026', 'https://supermarche.com/actualites/intermarche-etudiants-20-pourcent-avantage-carte-2026'], sure: 0 },
  { g: 'shop', p: ['10%', '10 %'], n: 'Supermarchés Match', o: ['A voucher worth 10% of your shopping, up to €300 of shopping a month.', 'Un bon d’achat de 10 % de tes courses, dans la limite de 300 € d’achats par mois.'], w: ['Student club card. Announced until 30 September 2027.', 'Carte du club étudiant. Annoncé jusqu’au 30 septembre 2027.'], u: 'https://www.supermarchesmatch.fr/fr/page/10323/club-etudiant', s: ['Supermarchés Match', 'https://www.supermarchesmatch.fr/fr/page/10323/club-etudiant'], sure: 0, end: '2027-09-30' },
];
// ADEME, Impact CO2: months in season in France. Copied on 26/12/2026. k: ingredient of our recipes.
const m = s => s.split(',').map(Number);
export const SEASON = [
  { n: ['Leek', 'Poireau'], v: 1, m: m('1,2,3,4,9,10,11,12'), k: 'leek' }, { n: ['Carrot', 'Carotte'], v: 1, m: m('1,2,3,9,10,11,12'), k: 'carrot' }, { n: ['Cabbage', 'Chou'], v: 1, m: m('1,2,3,10,11,12'), k: 'cabbage' }, { n: ['Onion', 'Oignon'], v: 1, m: m('1,2,3,4,9,10,11,12'), k: 'onion' }, { n: ['Spinach', 'Épinard'], v: 1, m: m('1,2,3,4,5,9,10,11,12'), k: 'spinach' },
  { n: ['Apple', 'Pomme'], m: m('1,2,3,4,8,9,10,11,12'), k: 'apple' }, { n: ['Pear', 'Poire'], m: m('1,2,3,8,9,10,11,12') }, { n: ['Clementine', 'Clémentine'], m: m('1,2,11,12') }, { n: ['Kiwi', 'Kiwi'], m: m('1,2,3,11,12') }, { n: ['Orange', 'Orange'], m: m('1,2,3') },
  { n: ['Squash', 'Courge'], v: 1, m: m('1,9,10,11,12'), k: 'pumpkin' }, { n: ['Cauliflower', 'Chou-fleur'], v: 1, m: m('1,2,3,9,10,11,12'), k: 'cauli' }, { n: ['Turnip', 'Navet'], v: 1, m: m('1,2,3,4,5,10,11,12') }, { n: ['Beetroot', 'Betterave'], v: 1, m: m('1,2,3,10,11,12'), k: 'beet' }, { n: ['Parsnip', 'Panais'], v: 1, m: m('1,2,3,10,11,12') }, { n: ['Lamb’s lettuce', 'Mâche'], v: 1, m: m('1,2,10,11,12') },
  { n: ['Radish', 'Radis'], v: 1, m: m('3,4,5,6') }, { n: ['Asparagus', 'Asperge'], v: 1, m: m('4,5,6') }, { n: ['Strawberry', 'Fraise'], m: m('5,6,7') }, { n: ['Courgette', 'Courgette'], v: 1, m: m('5,6,7,8,9,10'), k: 'courgette' }, { n: ['Cucumber', 'Concombre'], v: 1, m: m('5,6,7,8,9,10'), k: 'cucumber' }, { n: ['Lettuce', 'Laitue'], v: 1, m: m('5,6,7,8,9') }, { n: ['Peas', 'Petit pois'], v: 1, m: m('5,6,7') },
  { n: ['Tomato', 'Tomate'], v: 1, m: m('6,7,8,9'), k: 'ftomato' }, { n: ['Aubergine', 'Aubergine'], v: 1, m: m('6,7,8,9'), k: 'aubergine' }, { n: ['Pepper', 'Poivron'], v: 1, m: m('6,7,8,9'), k: 'pepper' }, { n: ['Green beans', 'Haricot vert'], v: 1, m: m('6,7,8,9,10') }, { n: ['Melon', 'Melon'], m: m('6,7,8,9') }, { n: ['Peach', 'Pêche'], m: m('6,7,8,9') }, { n: ['Apricot', 'Abricot'], m: m('6,7,8') }, { n: ['Cherry', 'Cerise'], m: m('6,7') }, { n: ['Plum', 'Prune'], m: m('7,8,9') }, { n: ['Grapes', 'Raisin'], m: m('9,10') }, { n: ['Broccoli', 'Brocoli'], v: 1, m: m('9,10,11') },
];
const month = () => new Date().getMonth() + 1;
export const seasonVeg = () => SEASON.filter(s => s.k && s.v && s.k !== 'spinach' && s.m.includes(month()));
export const offSeason = () => new Set(SEASON.filter(s => s.k && s.v && s.k !== 'spinach' && !s.m.includes(month())).map(s => s.k));   // our spinach is frozen
export const myRu = () => store.get('ru', null);

const X = {
  title: ['Eat for less', 'Manger moins cher'], euroT: ['A full meal for €1', 'Un repas complet à 1 €'], euroL: ['Since 4 May 2026, for every student, scholarship or not.', 'Depuis le 4 mai 2026, pour tous les étudiants, boursiers ou non.'],
  c1: ['A main course and up to two extras: starter, cheese, dessert or fruit.', 'Un plat et jusqu’à deux à-côtés : entrée, fromage, dessert ou fruit.'], c2: ['Once at lunch, and once at dinner where the restaurant opens in the evening.', 'Une fois le midi, et une fois le soir si le restaurant est ouvert.'], c3: ['Your Izly account must be active: it proves you are a student.', 'Ton compte Izly doit être actif : c’est lui qui prouve ton statut.'], c4: ['Also for apprentices, PhD students and civic service volunteers.', 'Aussi pour les apprentis, les doctorants et les volontaires en service civique.'],
  find: ['Find a Crous restaurant', 'Trouver un resto U'], ph: ['City, campus, name…', 'Ville, campus, nom…'], near: ['Near me', 'Autour de moi'], nearL: ['Your position stays on this phone: the list is already in the app.', 'Ta position reste sur ce téléphone : la liste est déjà dans l’appli.'], onlyR: ['Restaurants', 'Restos U'], allR: ['All places', 'Tous les lieux'],
  noGeo: ['Position refused or not found. Type your city instead.', 'Position refusée ou introuvable. Écris plutôt ta ville.'], none: ['No Crous place found with these words.', 'Aucun lieu Crous trouvé avec ces mots.'], err: ['The list did not load. Reopen the app with a connection once.', 'La liste ne s’est pas chargée. Rouvre l’appli une fois avec du réseau.'],
  hours: ['Hours as published by the Crous on 26 December 2026. Many places close during university holidays: check before you go.', 'Horaires publiés par les Crous, liste du 26 décembre 2026. Beaucoup de lieux ferment pendant les vacances : vérifie avant d’y aller.'], menu: ['Today’s menus on CROUStillant', 'Menus du jour sur CROUStillant'], map: ['Map', 'Plan'], keep: ['This is mine', 'C’est le mien'], kept: ['Yours', 'Le tien'],
  waste: ['Unsold food', 'Les invendus'], aid: ['Food aid, without shame', 'Les aides, sans honte'], aidL: ['In 2024, about 3 students in 10 lacked money to eat properly at some point. These places are for you too.', 'En 2024, environ 3 étudiants sur 10 ont manqué d’argent pour bien manger. Ces lieux sont aussi pour toi.'], crT: ['Talk to your Crous social service', 'Parle au service social de ton Crous'], crL: ['This is who to ask for the one-off grant (« aide ponctuelle »): €3,071 at most, even on top of a scholarship. Under 35, or any age with a recognised disability. Your request is studied without your name.', 'C’est là qu’on demande l’aide ponctuelle : 3 071 € au maximum, même avec une bourse. Moins de 35 ans, ou handicap reconnu. Ta demande est étudiée sans ton nom.'], crB: ['How to apply', 'Faire la demande'], crS: ['Find my Crous’s own site', 'Trouver le site de mon Crous'], crH: ['National information line, not your own Crous (Monday to Friday, 9 am to 5 pm):', 'Renseignements nationaux, pas ton Crous (du lundi au vendredi, de 9 h à 17 h) :'], shop: ['Student discounts', 'Remises étudiantes'], shopL: ['We could not open the shops’ own pages: ask at the till before you count on it.', 'Nous n’avons pas pu ouvrir les pages des enseignes : demande en caisse avant de compter dessus.'],
  promo: ['This week’s offers are on the chains’ own sites, with their dates:', 'Les promos de la semaine sont sur les sites des enseignes, avec leurs dates :'], cmp: ['Compare the prices of my list', 'Comparer les prix de ma liste'],
  go: ['Open the site', 'Ouvrir le site'], seen: ['read on {n}, to confirm', 'lu le {n}, à confirmer'], chk: ['checked on {n}', 'vérifié le {n}'], toChk: ['To confirm', 'À vérifier'], srcW: ['Source', 'Source'],
  season: ['In season this month', 'De saison ce mois-ci'], fr: ['Fruit', 'Fruits'], ve: ['Vegetables', 'Légumes'], seasonR: ['Cook them', 'Pour les cuisiner'], other: ['Month', 'Mois'],
  j_ru: ['€1 meal', 'Repas à 1 €'], j_waste: ['Unsold food', 'Invendus'], j_aid: ['Food aid', 'Aides'], j_shop: ['Discounts', 'Remises'], j_season: ['In season', 'De saison'],
};
const x = (k, n) => L(X[k]).replace('{n}', n);
const date = s => new Date(s + 'T12:00').toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB');
const ext = (u, txt, cls = '') => `<a ${cls && `class="${cls}"`} href="${esc(u)}" target="_blank" rel="noopener">${esc(txt)}</a>`;
export const live = (list, today = ymd(new Date())) => list.filter(o => !o.end || o.end >= today);
const offer = o => `<article class="offer ticket"><span class="stub">${esc(L(o.p))}</span><div><h3>${esc(o.n)}${o.sure ? '' : ` <span class="tag warn">${x('toChk')}</span>`}</h3><p>${esc(L(o.o))}</p><p class="muted">${esc(L(o.w))}${o.h ? ' ' + esc(L(o.h)) : ''}</p>${ext(o.u, x('go'), 'btn sm ghost')}<span class="src">${x('srcW')}${col()} ${ext(o.s[1], o.s[0])}, ${x(o.sure ? 'chk' : 'seen', date(CHECKED))}</span></div></article>`;

let RU, geo = null, rq = '', scope = 'r';
const load = async () => RU ||= (await (await fetch('ru.json')).json()).r;
const km = (a, b, c, d) => { const r = Math.PI / 180, h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
export function findRu(list, q, pos, kind) {
  const w = norm(q.trim()).split(/\s+/).filter(Boolean);
  let l = list.filter(r => (kind !== 'r' || /^restaurant/i.test(r[1])) && w.every(z => norm(r[0] + ' ' + r[2] + ' ' + r[3]).includes(z))).map(r => ({ r, d: pos ? km(pos[0], pos[1], r[5], r[6]) : null }));
  if (pos) l.sort((a, b) => a.d - b.d);
  return l.slice(0, pos && !w.length ? 6 : 12);
}
function ruBox() {
  const el = $('#ruout'), mine = myRu();
  const draw = async () => {
    try { await load(); } catch { el.innerHTML = `<p class="empty">${x('err')}</p>`; return; }
    if (!rq.trim() && !geo) { el.innerHTML = mine ? li([{ r: mine, d: null }]) : ''; wire([{ r: mine }]); return; }
    const l = findRu(RU, rq, geo, scope); el.innerHTML = l.length ? li(l) : `<p class="empty">${x('none')}</p>`; wire(l);
  };
  const same = r => { const z = myRu(); return z && z[0] === r[0] && z[2] === r[2]; };
  const li = l => `<ul class="rus">${l.map(({ r, d }, i) => `<li><div><b lang="fr">${esc(r[0])}</b><span class="muted" lang="fr">${esc(r[1])}${d === null ? '' : `, ${d < 1 ? Math.round(d * 100) * 10 + ' m' : d.toFixed(1).replace('.', lang === 'fr' ? ',' : '.') + ' km'}`}</span><span lang="fr">${esc(r[3] || r[2])}</span>${r[4] ? `<span class="muted" lang="fr">${esc(r[4])}</span>` : ''}</div><div class="rub"><button class="btn sm ${same(r) ? '' : 'ghost'}" data-k="${i}" aria-pressed="${!!same(r)}">${x(same(r) ? 'kept' : 'keep')}</button>${ext(`https://www.openstreetmap.org/?mlat=${r[5]}&mlon=${r[6]}#map=17/${r[5]}/${r[6]}`, x('map'), 'link')}</div></li>`).join('')}</ul><p class="fine">${x('hours')} ${ext('https://croustillant.menu/', x('menu'))}</p>`;
  const wire = l => el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const r = l[+b.dataset.k].r; same(r) ? store.del('ru') : store.set('ru', r); draw(); });
  $('#rq').oninput = e => { rq = e.target.value; draw(); };
  $('#ruf').onsubmit = e => e.preventDefault();
  $('#geo').onclick = () => { const no = () => toast(x('noGeo')); if (!navigator.geolocation) return no(); navigator.geolocation.getCurrentPosition(p => { geo = [p.coords.latitude, p.coords.longitude]; rq = ''; $('#rq').value = ''; draw(); }, no, { timeout: 1e4, maximumAge: 6e5 }); };
  $('[data-seg=scope]').onclick = e => { const b = e.target.closest('button'); if (!b) return; scope = b.dataset.v; $('[data-seg=scope]').querySelectorAll('button').forEach(z => z.setAttribute('aria-pressed', z === b)); draw(); };
  draw();
}

let mo = 0;
function seasonBox() {
  const el = $('#seasonb'), cur = mo || month(), l = SEASON.filter(s => s.m.includes(cur));
  const name = i => new Date(2026, i - 1, 1).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { month: 'long' });
  const keys = l.map(s => s.k).filter(Boolean), rec = REC.map((r, i) => ({ r, i, n: r.i.filter(k => keys.includes(k)).length })).filter(o => o.n).sort((a, b) => b.n - a.n || (a.i * 7 + cur * 5) % 13 - (b.i * 7 + cur * 5) % 13).slice(0, 6);
  const box = (k, v) => `<div><h3>${x(k)}</h3><p class="seas">${l.filter(s => !!s.v === v).map(s => `<span>${esc(L(s.n))}</span>`).join('')}</p></div>`;
  el.innerHTML = `<label class="lab mon">${x('other')}<select id="mo">${Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}" ${i + 1 === cur ? 'selected' : ''}>${name(i + 1)}</option>`).join('')}</select></label>
    <div class="two">${box('ve', true)}${box('fr', false)}</div>${rec.length ? `<h3>${x('seasonR')}</h3><div class="recipes">${rec.map(o => card(o.r, o.i)).join('')}</div>` : ''}<span class="src">${x('srcW')}${col()} ${ext('https://impactco2.fr/outils/fruitsetlegumes', 'ADEME, Impact CO₂')}, ${x('chk', date(CHECKED))}</span>`;
  $('#mo').onchange = e => { mo = +e.target.value; seasonBox(); $('#mo').focus(); };
}

export function deals(view, arg) {
  const G = g => { const l = live(OFFERS).filter(o => o.g === g); return l.length ? `<div class="offers">${l.map(offer).join('')}</div>` : ''; };
  view.innerHTML = field(x('title'), '', `<div class="euro" aria-hidden="true"><b>${euro(1, 0)}</b></div>`, `<nav class="jump" aria-label="${x('title')}">${['ru', 'waste', 'aid', 'shop', 'season'].map(k => `<a href="#/deals/${k}">${x('j_' + k)}</a>`).join('')}</nav>`, 'f-deals') + `<div class="in">
    <section id="d-ru"><div><h2>${x('euroT')}</h2><p class="hint">${x('euroL')}</p><ul class="care">${['c1', 'c2', 'c3', 'c4'].map(k => `<li>${x(k)}</li>`).join('')}</ul><span class="src">${x('srcW')}${col()} ${ext('https://www.service-public.gouv.fr/particuliers/actualites/A18811', 'Service-public.gouv.fr')}, ${x('chk', date(CHECKED))}</span></div>
      <div class="rubox plain"><h3><label for="rq">${x('find')}</label></h3><form id="ruf" class="ruf"><input type="search" id="rq" placeholder="${x('ph')}" autocomplete="off" value="${esc(rq)}"><button type="button" class="btn" id="geo">${x('near')}</button></form><p class="fine">${x('nearL')}</p>${seg('scope', [['r', x('onlyR')], ['a', x('allR')]], scope, x('find'))}<div id="ruout" aria-live="polite"></div><span class="src">${x('srcW')}${col()} ${ext('https://data.enseignementsup-recherche.gouv.fr/explore/dataset/fr_crous_restauration_france_entiere/', L(['CNOUS open data, Licence Ouverte 2.0', 'Données ouvertes du CNOUS, Licence Ouverte 2.0']))}</span></div></section>
    <section id="d-waste"><h2>${x('waste')}</h2>${G('waste')}</section>
    <section id="d-aid"><div class="aidh"><div><h2>${x('aid')}</h2><p>${x('aidL')} <span class="src">${x('srcW')}${col()} ${ext('https://www.enseignementsup-recherche.gouv.fr/sites/default/files/2026-09/OVE%20-%20Cahiers%20de%20l%27OVE%20-%20juillet%202026%20-%20Bien-e%CC%82tre%20et%20sante%CC%81%20des%20e%CC%81tudiants_0.pdf', L(['OVE, July 2026, p. 71', 'OVE, juillet 2026, p. 71']))}</span></p></div>
      <div class="crous"><h3>${x('crT')}</h3><p>${x('crL')}</p><div class="acts"><a class="btn" href="https://www.service-public.gouv.fr/particuliers/actualites/A15920" target="_blank" rel="noopener">${x('crB')}</a>${ext('https://www.lescrous.fr/', x('crS'), 'link')}</div><p class="fine">${x('crH')} <a href="tel:+33972596565" class="tel">09 72 59 65 65</a></p><span class="src">${x('srcW')}${col()} ${ext('https://www.service-public.gouv.fr/particuliers/actualites/A15920', 'Service-public.gouv.fr')}, ${x('chk', date('2026-12-27'))}</span></div>${photo('aides')}</div>${G('aid')}</section>
    <section id="d-shop"><h2>${x('shop')}</h2><p>${x('shopL')}</p>${G('shop')}<p>${x('promo')} ${Object.entries(PROMO).map(([c, u]) => ext(u, CHAIN[c])).join(', ')}.</p><p><a class="link" href="#/cook/list">${x('cmp')}</a></p></section>
    <section id="d-season"><h2>${x('season')}</h2><div id="seasonb"></div></section></div>`;
  ruBox(); seasonBox();
  if (arg) requestAnimationFrame(() => $('#d-' + arg)?.scrollIntoView({ block: 'start' }));
}
export { art };
