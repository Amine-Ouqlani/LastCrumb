// The LastCrumb – pocket web guide. No framework, no server, no tracking. FR / EN.
import { S, Z, W, C, I, EV } from './data.js';
import { $, store, lang, setLang, L, french, esc, norm, t, col, srcLine, rule, toast, snap, field, art, photo, dish, page, cart, land, loc, share, noUndo, both } from './ui.js';
import { fridge, stamp, TYPES, NAME, kindName, lookup, answerKind, cookedOn, track, until, bell } from './fridge.js';
import { cook } from './cook.js';
import { deals } from './deals.js';
import { today, stopTick } from './today.js';
import { ymd } from './nutri.js';
import { week, newDay } from './week.js';

const view = $('#view');
const kind = it => it.d === 'dlc' ? 'k-dlc' : /h$/.test(it.b[0]) ? 'k-soon' : /day/.test(it.b[0]) ? 'k-ok' : 'k-info';
// « Cooked when? »: the length of time becomes an answer, « eat it by Tuesday lunchtime » or « throw it away », and one more tap puts it in the fridge.
const when = (k, name, bought) => k === 'open' || !k ? '' : `<div class="when plain" data-k="${k}" data-n="${esc(name)}"><h3 id="wh">${x(bought ? 'whenB' : 'when')}</h3><div class="seg" role="group" aria-labelledby="wh">${[0, 1, 2, 3].map(v => `<button type="button" data-v="${v}" aria-pressed="false">${x('ago' + v)}</button>`).join('')}</div><p class="wres" aria-live="polite"></p></div>`;
const eatIt = r => x('eatIt').replace('{n}', r.by <= ymd(new Date()) ? until(r) : x(r.m ? 'byE' : 'byN').replace('{n}', new Date(r.by + 'T12:00').toLocaleDateString(loc(), { weekday: 'long' })));
view.addEventListener('click', e => {
  const b = e.target.closest('.when button'), w = b?.closest('.when'); if (!b) return;
  const name = w.dataset.n, ago = +w.querySelector('[aria-pressed=true]')?.dataset.v || 0;
  if (b.dataset.v) { w.querySelectorAll('[data-v]').forEach(z => z.setAttribute('aria-pressed', z === b)); const r = cookedOn(w.dataset.k, +b.dataset.v); w.dataset.d = r.d; w.querySelector('.wres').innerHTML = r.over ? `<b class="k-dlc">${t('toss')}.</b> ${x('doubt')}` : `<b>${eatIt(r)}.</b> <button class="btn sm">${x('watch')}</button>${r.at ? '' : `<small>${x('noon')}</small>`}`; return; }
  // Midnight has passed: « yesterday » is another day, the answer is given again first.
  const r = cookedOn(w.dataset.k, ago); if (r.over || r.d !== w.dataset.d) return w.querySelector(`[data-v="${ago}"]`).click();
  const undo = snap('track'); track(name.slice(0, NAME), r.k, r.d, 0, '', { ok: 1, ...(r.at && { at: r.at }) });
  w.querySelector('.wres').innerHTML = `<b>${eatIt(r)}.</b> <a href="#/fridge">${x('seeF')}</a>`; toast(x('watched'), undo, !e.detail, bell());
});

// ---------- Check ----------
let cat = 'all', query = '';
function check(arg, washing) {
  const from = store.get('q', ''); if (from) { query = from; cat = 'all'; store.del('q'); }
  if (arg && I[+arg]) return item(I[+arg]);
  // With a question already asked, the answer comes straight under the search box: no introduction, no filters.
  const asked = query.trim() ? 'asked' : '';
  view.innerHTML = field(t('checkT'), t('checkL'), art('egg'), `
      <div class="search"><svg viewBox="0 0 24 24" aria-hidden="true">${LENS}</svg>
      <input type="search" id="q" placeholder="${esc(t('search'))}" aria-label="${esc(t('checkT'))}" autocomplete="off" value="${esc(query)}"></div>`, asked) + `
    <div class="in">
    <div class="row" id="cats" role="group" aria-label="${x('cats')}">${[['all', t('all')], ...Object.entries(C).map(([k, n]) => [k, L(n)])].map(([k, n]) => `<button class="chip" data-c="${k}" aria-pressed="${cat === k}">${esc(n)}</button>`).join('')}</div>
    <div id="grid" aria-live="polite"></div>
    <h2>${t('decoder')}</h2>
    <div class="labels">
      <div class="label dlc"><b>DLC</b><div><q lang="fr">«\u00a0À consommer jusqu’au\u00a0»</q><p>${t('dlcBody')}</p></div></div>
      <div class="label ddm"><b>DDM</b><div><q lang="fr">«\u00a0À consommer de préférence avant\u00a0»</q><p>${t('ddmBody')}</p></div></div>
    </div>
    <h2>${t('gold')}</h2><div class="rules three">${rule('cool')}${rule('left')}${rule('starch')}</div>
    <details class="method" id="wash" ${washing ? 'open' : ''}><summary>${t('washT')}</summary>${wash()}</details></div>`;
  if (washing) requestAnimationFrame(() => $('#wash')?.scrollIntoView({ block: 'start' }));
  const grid = $('#grid'), q = $('#q');
  const draw = () => {
    const words = norm(query.trim()).split(/\s+/).filter(Boolean);
    const own = it => norm(both(it.n) + ' ' + it.k), say = it => `${own(it)} ${it.q || ''}`, all = I.map((it, i) => ({ it, i })).filter(({ it }) => cat === 'all' || it.c === cat);
    // Every word first; if nothing has them all, whatever has at least one real word (« riz au lait », « reste de quiche »).
    // « q » only helps to search (« œuf dur », « thon rouge »): it comes after a direct answer.
    // A short word is a whole beginning: « riz » is not in « chorizo ».
    const has = (s, w) => w.length > 3 ? s.includes(w) : s.split(/[^a-z]+/).some(z => z.startsWith(w)), direct = ({ it }) => words.every(w => has(own(it), w));
    let list = all.filter(({ it }) => words.every(w => has(say(it), w))).sort((a, b) => direct(b) - direct(a)), near = false;
    if (!list.length) { const l = lookup(query); list = l.map(i => all.find(o => o.i === i)).filter(Boolean); near = list.length > 0; }
    // Once opened, a can has no flexible date any more.
    if (/\b(ouvert|entame|opened)/.test(norm(query)) && list.some(({ it }) => it.d !== 'ddm')) list = list.filter(({ it }) => it.d !== 'ddm');
    const k = words.length ? kindName(query) : '', ask = k && k !== 'open' && list.length && answerKind(list[0].i) !== 'open' ? when(k, query.trim()[0].toUpperCase() + query.trim().slice(1), list[0].it.a === 'pizza') : '';
    const row = ({ it, i }) => `<a class="ans" href="#/check/${i}">${art(it.a)}<b>${esc(L(it.n))}</b><span class="big ${kind(it)}${L(it.b).length > 9 ? ' txt' : ''}">${esc(L(it.b))}</span></a>`;
    grid.innerHTML = list.length ? `${near ? `<p class="muted">${x('near')}</p>` : ''}<div class="answers">${words.length || cat !== 'all' ? `<section>${list.slice(0, 1).map(row).join('')}${ask}${list.slice(1).map(row).join('')}</section>` : Object.keys(C).map(k => `<section><h2>${esc(L(C[k]))}</h2>${list.filter(o => o.it.c === k).map(row).join('')}</section>`).join('')}</div>`
      : `<p class="empty">${t('none')}</p>`;
  };
  q.oninput = () => { query = q.value; view.querySelector('.field').classList.toggle('asked', !!query.trim()); draw(); };
  q.onkeydown = e => { if (e.key === 'Enter') { const a = grid.querySelector('a'); if (a) location.hash = a.getAttribute('href'); } };
  $('#cats').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; cat = b.dataset.c; $('#cats').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b)); draw(); };
  draw();
}

function item(it) {
  const wash = { yes: t('wYes'), no: t('wNo'), ready: t('wReady') }[it.w];
  const date = it.dt ? L(it.dt) : { dlc: t('dDLC'), ddm: t('dDDM'), check: t('dCheck') }[it.d];
  const w = it.w === 'yes' || it.w === 'ready' ? W.yes[it.w === 'ready' ? 1 : 0] : null;
  view.innerHTML = field(esc(L(it.n)), '', art(it.a), `<div class="verdict ${L(it.b).length > 9 || L(it.b).split(' ').some(w => w.length > 7) ? 'long' : ''}">${esc(L(it.b))}</div><p class="lead">${esc(L(it.f))}</p>`, 'f-' + kind(it)).replace('<h1>', `<a class="back" href="#/check">${t('back')}</a><h1>`) + `
    <div class="in two"><section>
      <dl class="facts"><dt>${t('where')}</dt><dd><a href="#/fridge/${it.z}">${esc(L(Z[it.z].n))}</a></dd>
        <dt>${t('freezer')}</dt><dd>${esc(L(it.fz))}</dd>
        ${wash ? `<dt>${t('washQ')}</dt><dd>${wash}</dd>` : ''}${date ? `<dt>${t('date')}</dt><dd>${date}</dd>` : ''}</dl>
      ${it.x ? `<p class="note">${esc(L(it.x))}</p>` : ''}${it.a === 'pizza' ? '' : when(answerKind(I.indexOf(it)), L(it.n))}<p class="muted">${t('doubt')}</p></section>
    <section><h2>${t('why')}</h2><div class="rules">${it.r.map(rule).join('')}${w ? `<div class="rule"><h3>${esc(L(w.n))}</h3><p>${esc(L(w.x))}</p>${srcLine(w.s)}</div>` : ''}</div></section></div>`;
}

// ---------- Wash: the end of the same page. « #/wash » still opens it. ----------
function wash() {
  const arts = { yes: ['apple', 'salad', '', ''], no: ['chicken', 'shell', 'salad'] };
  const list = k => `<section class="wash ${k}"><h2>${t(k === 'yes' ? 'washYes' : 'washNo')}</h2>${W[k].map((w, i) => `<div class="wi">${arts[k][i] ? art(arts[k][i]) : ''}<div><h3>${esc(L(w.n))}</h3><p>${esc(L(w.x))}</p>${srcLine(w.s)}</div></div>`).join('')}</section>`;
  return `<p>${t('washL')}</p><div class="two">${list('yes')}${list('no')}</div><p class="note">${esc(L(W.note))} ${srcLine(['wash'])}</p>`;
}

// ---------- More: community, sources, about ----------
const M = {
  when: ['Cooked when?', 'Cuit quand ?'], whenB: ['Bought when?', 'Acheté quand ?'], ago0: ['Today', 'Aujourd’hui'], noon: ['Without the hour, we count from noon.', 'Sans l’heure, on compte depuis midi.'], ago1: ['Yesterday', 'Hier'], ago2: ['The day before', 'Avant-hier'], ago3: ['Earlier', 'Avant'], eatIt: ['Eat it {n}', 'À manger {n}'], byN: ['by {n} lunchtime', '{n} midi au plus tard'], byE: ['by {n} evening', '{n} soir au plus tard'], doubt: ['When in doubt, throw it out.', 'Dans le doute, on jette.'], watch: ['Watch it for me', 'Surveille-le'], watched: ['In « My fridge »', 'Dans « Mon frigo »'], seeF: ['See my fridge', 'Voir mon frigo'],
  near: ['The closest answers', 'Les réponses les plus proches'],
  proj: ['The project', 'Le projet'], moto: 'Cook smart. Waste zero. Feed each other.',
  motoF: ['', 'Cuisiner malin, ne rien jeter, partager.'],
  proL: ['The LastCrumb is made by three students, for students. The app is free, with no ads and no account.', 'The LastCrumb est fait par trois étudiants, pour les étudiants. L’appli est gratuite, sans pub ni compte.'],
  shr: ['Share the app', 'Partager l’appli'], shrT: ['What to cook with what you have, how long leftovers keep, and the €1 meal near you. Free, no account:', 'Quoi cuisiner avec ce que tu as, combien de temps garder tes restes, et le repas à 1 € près de toi. Gratuit, sans compte :'],
  doT: ['What you can do now', 'Ce que tu peux faire maintenant'],
  do1: ['Give food', 'Donner un aliment'], do1L: ['HopHopFood app: « Particulier » tab for a neighbour, « Garde manger » tab to drop off dry food.', 'Appli HopHopFood : onglet « Particulier » pour un voisin, « Garde manger » pour déposer des produits secs.'],
  do2: ['Give two hours', 'Donner deux heures'], do2L: ['Cop1 gives food to students. Volunteers can start with 2 h a month.', 'Bénévole chez Cop1, qui distribue des paniers aux étudiants, dès 2 h dans le mois.'],
  do3: ['Ask for help', 'Demander de l’aide'], do3L: ['The Crous social service, food parcels, low-price shops.', 'Le service social du Crous, des colis, des épiceries à petit prix.'],
  evL: ['We want to organise a workshop and a food drive. Nothing is settled yet.', 'Nous voulons organiser un atelier et une collecte. Rien n’est encore fixé.'],
  kitL: ['Our sheets to print:', 'Nos fiches à imprimer :'], kit1: ['Workshop', 'Atelier'], kit2: ['Questionnaire', 'Questionnaire'], kit3: ['Food parcel recipes', 'Recettes du panier'], kit4: ['Poster', 'Affiche'], kit5: ['Fridge labels', 'Étiquettes de frigo'], kit6: ['Hygiene in pictures', 'L’hygiène en dessins'],
  what: ['What to give', 'Quoi donner'],
  cats: ['Categories', 'Catégories'], title: ['Everything else', 'Tout le reste'], w1: ['What you eat, and simple ways to improve it. Optional, no reminders.', 'Ce que tu manges, et comment l’améliorer simplement. Facultatif, sans rappel.'], w2: ['Search a food or a leftover, with the official source. And what to wash, or never to.', 'Cherche un aliment ou un reste, avec la source officielle. Et ce qui se lave, ou jamais.'],
  w4: ['Calories, protein, carbohydrates, fat and fibre.', 'Calories, protéines, glucides, lipides et fibres.'], w4t: ['What’s inside?', 'Il y a quoi dedans ?'],
  data: ['Your data', 'Tes données'], dataL: ['Everything is on this phone. Save a copy before changing phones.', 'Tout est sur ce téléphone. Garde une copie avant d’en changer.'], exp: ['Save a copy', 'Faire une copie'], imp: ['Restore', 'Restaurer'], impNo: ['This file is not a LastCrumb copy.', 'Ce fichier n’est pas une copie LastCrumb.'], impBad: ['This copy is damaged: nothing was changed on this phone.', 'Cette copie est abîmée : rien n’a été changé sur ce téléphone.'], impQ: ['Replace what is on this phone with this copy?', 'Remplacer ce qu’il y a sur ce téléphone par cette copie ?'],
};
// ---------- what the app knows about you ----------
const P = {
  t: ['What the app knows about you', 'Ce que l’appli sait de toi'], l: ['Everything stays on this phone. Here is the list, and what leaves it.', 'Tout reste sur ce téléphone. Voici la liste, et ce qui en sort.'], on: ['On this phone', 'Sur ce téléphone'], none: ['Nothing yet.', 'Rien pour l’instant.'], out: ['What leaves the phone', 'Ce qui sort du téléphone'],
  o1: ['To show the app, your phone asks GitHub for its files, like any website: GitHub sees your IP address and may keep it for security. We receive nothing.', 'Pour afficher l’appli, ton téléphone demande ses fichiers à GitHub, comme pour n’importe quel site : GitHub voit ton adresse IP et peut la garder par sécurité. Nous, on ne reçoit rien.'],
  o2: ['To show the shops, it also asks for the file of the town you chose.', 'Pour les magasins, il demande aussi le fichier de la ville que tu as choisie.'], o3: ['Your position, if you allow it, is used on the phone to sort the Crous places. It is not sent, and not kept.', 'Ta position, si tu l’autorises, sert sur le téléphone à trier les lieux Crous. Elle n’est ni envoyée ni gardée.'], o4: ['A link to another site follows the rules of that site. A list you share is in the link itself: whoever has the link can read it.', 'Un lien vers un autre site suit les règles de ce site. Une liste partagée est écrite dans le lien : qui a le lien peut la lire.'], o5: ['Reading aloud uses the voice of your phone. Some voices work on line, at their maker’s.', 'La lecture à voix haute utilise la voix de ton téléphone. Certaines voix marchent en ligne, chez leur fabricant.'],
  no: ['No account, no cookie, no advertising, no visitor counter.', 'Pas de compte, pas de cookie, pas de publicité, pas de compteur de visites.'], src: ['What GitHub says', 'Ce que dit GitHub'], del: ['Erase everything', 'Tout effacer'], delL: ['For good: there is no other copy.', 'Pour de bon : il n’y a pas d’autre copie.'], delQ: ['Erase everything the app keeps on this phone? This cannot be undone.', 'Effacer tout ce que l’appli garde sur ce téléphone ? On ne peut pas revenir en arrière.'],
  kFood: ['Your fridge, freezer, and what you ate or threw away', 'Ton frigo, ton congélateur, ce que tu as mangé ou jeté'], kCook: ['Your shopping list, your foods, your favourites, your notes, your plans', 'Ta liste de courses, tes aliments, tes favoris, tes notes, tes plans'], kLog: ['Your food diary', 'Ton journal des repas'], kMe: ['Your age, height, weight and activity', 'Ton âge, ta taille, ton poids et ton activité'], kAvoid: ['The allergens you avoid and your filters', 'Les allergènes que tu évites et tes filtres'], kTown: ['Your town, your shop, your Crous place', 'Ta ville, ton magasin, ton lieu Crous'], kSet: ['Your settings', 'Tes réglages'],
};
const KNOWS = { kFood: ['track', 'frz', 'pot', 'saved', 'hist'], kCook: ['shop', 'ing', 'fav', 'notes', 'plan', 'prep', 'done', 'parcel'], kLog: ['log', 'mine', 'recent'], kMe: ['me'], kAvoid: ['f'], kTown: ['city', 'chain', 'ru'], kSet: ['lang', 'cold', 'people', 'hidek', 'voice'] };
function privacy() {
  const p = k => L(P[k]), has = k => { const v = store.get(k, null); return v !== null && v !== false && !(typeof v === 'object' && !Object.keys(v).length); }, l = Object.keys(KNOWS).filter(k => KNOWS[k].some(has));
  view.innerHTML = field(p('t'), p('l'), art('fridge', 'whole'), '', 'f-low').replace('<h1>', `<a class="back" href="#/more">← ${t('more')}</a><h1>`) + `<div class="in read"><section><h2>${p('on')}</h2>${l.length ? `<ul>${l.map(k => `<li>${p(k)}</li>`).join('')}</ul>` : `<p>${p('none')}</p>`}<p><b>${p('no')}</b></p></section>
    <section><h2>${p('out')}</h2><ul>${['o1', 'o2', 'o3', 'o4', 'o5'].map(k => `<li>${p(k)}</li>`).join('')}</ul><p class="src"><a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection" target="_blank" rel="noopener">${p('src')}</a></p></section>
    <section><h2>${p('del')}</h2><p>${p('delL')}</p><button class="btn ghost" id="wipe">${p('del')}</button></section></div>`;
  $('#wipe').onclick = () => { if (!confirm(p('delQ'))) return; Object.keys(localStorage).filter(k => k.startsWith('lc.')).forEach(k => localStorage.removeItem(k)); location.hash = '#/now'; location.reload(); };
}
const x = k => L(M[k]), APP = 'https://amine-ouqlani.github.io/LastCrumb/';
const KEYS = ['lang', 'track', 'saved', 'log', 'mine', 'recent', 'me', 'shop', 'ing', 'f', 'fav', 'plan', 'ru', 'cold', 'people', 'pot', 'hidek', 'frz', 'prep', 'done', 'city', 'chain', 'notes', 'voice', 'hist', 'parcel'];
function more() {
  const big = (h, a, ti, tx, c) => `<a class="door ${c}" href="#/${h}">${art(a)}<span><b>${ti}</b><span>${tx}</span></span></a>`;
  view.innerHTML = field(x('title'), '', art('bag'), '', 'f-low') + `<div class="in">
    <div class="doors">${big('week', 'salad', t('week'), x('w1'), 'd1')}${big('cook/food', 'carrot', x('w4t'), x('w4'), 'd4')}${big('check', 'egg', t('stillgood'), x('w2'), 'd2')}</div>
    ${EV.some(e => e.l) ? `<h2>${t('moreT')}</h2><div class="two">${EV.filter(e => e.l).map(e => `<div class="event"><h3>${esc(L(e.t))}</h3><p>${esc(L(e.p))}</p><p class="muted">${esc(L(e.w))}</p><a class="btn" href="${esc(e.l)}" target="_blank" rel="noopener">${t('signup')}</a></div>`).join('')}</div>` : ''}
    <section class="proj"><div><h2>${x('proj')}</h2><p class="moto" lang="en">${x('moto')}</p>${x('motoF') ? `<p><b>${x('motoF')}</b></p>` : ''}<p>${x('proL')}</p><div class="acts"><button class="btn" id="shr">${x('shr')}</button></div><h3>${x('doT')}</h3><ul>${[['https://www.hophopfood.org/particuliers-2/beneficiaires/', 1], ['https://cop1.fr/devenir-benevole/', 2], ['#/deals/aid', 3]].map(([u, n]) => `<li><a href="${u}" ${n < 3 ? 'target="_blank" rel="noopener"' : ''}><b>${x('do' + n)}</b><span>${x(`do${n}L`)}</span></a></li>`).join('')}</ul>
      <p>${EV.some(e => !e.l) ? `${x('evL')} ` : ''}${x('kitL')}</p><div class="acts">${['atelier', 'questionnaire', 'panier', 'affiche', 'etiquettes', 'regles'].map((k, i) => `<a class="link" href="kit/${k}.html#${lang}" target="_blank">${x('kit' + (i + 1))}</a>`).join('')}</div></div>
      <div>${photo('atelier')}<p><b>${x('what')}${col()}</b> ${t('giveL')}</p>${photo('don')}</div></section>
    <section><h2>${x('data')}</h2><p>${x('dataL')}</p><div class="acts"><button class="btn ghost" id="exp">${x('exp')}</button><label class="btn ghost">${x('imp')}<input type="file" id="imp" accept="application/json,.json" class="vh"></label><a class="link" href="#/privacy">${L(P.t)}</a></div></section>
    <details class="method"><summary>${t('sources')}</summary><p class="muted">${t('sourcesL')}</p>
    <ul class="srcs">${Object.values(S).map(s => `<li><a href="${s.u}" target="_blank" rel="noopener">${esc(french(s.n))}</a> <span class="tag">${t(['consumer', 'official', 'study'][s.o])}</span>${s.v === 'cited' ? ` <span class="tag warn">${t('toCheck')}</span>` : ''}</li>`).join('')}</ul></details>
    <h2>${t('about')}</h2><p class="read">${t('aboutL')}</p></div>`;
  $('#shr').onclick = () => share('The LastCrumb', `${x('shrT')} ${APP}`);
  $('#exp').onclick = () => { const o = { app: 'lastcrumb', v: 4 }; KEYS.forEach(k => { const v = store.get(k, null); if (v !== null) o[k] = v; }); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(o)], { type: 'application/json' })); a.download = 'lastcrumb.json'; a.click(); };
  $('#imp').onchange = async e => { let o; try { o = JSON.parse(await e.target.files[0].text()); } catch { o = null; } e.target.value = ''; if (o?.app !== 'lastcrumb') return toast(x('impNo')); if (!KEYS.every(k => !(k in o) || SHAPE[k](o[k]))) return toast(x('impBad')); if (!confirm(x('impQ'))) return;
    const was = KEYS.map(k => [k, store.get(k, null)]); if (KEYS.every(k => k in o ? store.set(k, o[k]) : (store.del(k), true))) return location.reload(); was.forEach(([k, v]) => v === null ? store.del(k) : store.set(k, v)); };
}
// What each part of a copy must look like. One wrong part, and nothing on the phone is touched.
const isS = v => typeof v === 'string', isN = v => Number.isFinite(v), isO = v => !!v && typeof v === 'object' && !Array.isArray(v), isA = f => v => Array.isArray(v) && v.every(f), isD = v => isS(v) && /^\d{4}-\d\d-\d\d$/.test(v), may = (v, f) => v === undefined || f(v);
const isL = v => isA(z => isO(z) && isS(z.d))(v), dishOk = z => isO(z) && (isS(z.n) || isA(isS)(z.n)) && isA(q => Array.isArray(q) && isS(q[0]) && isN(q[1]))(z.p), potOk = z => isO(z) && isS(z.t) && isN(z.at) && may(z.boxes, isA(b => isO(b) && isS(b.t) && isN(b.i) && b.k in TYPES)) && z.k in TYPES;
const SHAPE = {
  lang: v => v === 'fr' || v === 'en', track: isA(z => isO(z) && isS(z.t) && !!z.t && z.k in TYPES && isD(z.d) && isN(z.n) && may(z.at, isN) && may(z.a, isS)), saved: v => isO(v) && isN(v.e) && isN(v.t),
  log: v => isO(v) && Object.entries(v).every(([d, z]) => isD(d) && isO(z) && ['b', 'l', 'd', 's'].every(s => may(z[s], isL))), mine: v => isO(v) && Object.values(v).every(dishOk), recent: isA(isS), me: isO,
  shop: isA(z => isO(z) && (isS(z.k) || isS(z.t)) && may(z.q, q => Array.isArray(q) && isN(q[0]) && isS(q[1]))), ing: isA(isS), f: isO, fav: isA(isN), plan: v => isO(v) && may(v.list, isA(isN)), ru: v => Array.isArray(v) && isS(v[0]), cold: isS, people: isN,
  pot: v => isA(potOk)([v].flat()), hidek: v => typeof v === 'boolean', frz: isA(z => isO(z) && isS(z.t) && isD(z.d)), prep: v => isO(v) && isA(isN)(v.list) && isD(v.d) && may(v.did, isA(isN)) && may(v.ck, isA(isN)) && may(v.sh, isO), done: isA(isN), city: isS, chain: isS, voice: v => typeof v === 'boolean', parcel: isA(isS), notes: v => isO(v) && Object.values(v).every(isS), hist: isA(z => isO(z) && isD(z.d) && isS(z.t) && (z.o === 'e' || z.o === 't')),
};

// ---------- router, tabs, language ----------
const ICON = {
  now: '<path d="M4 11.500L12 4l8 7.500V20H4z"/><path d="M9.500 20v-5.500h5V20"/>',
  cook: '<path d="M3 11h14v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M17 12h4M7 8c0-1.5 1.5-1.5 1.5-3.5M11 8c0-1.5 1.5-1.5 1.5-3.5"/>',
  fridge: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M5 9h14M8.5 5v2M8.5 12v4"/>',
  deals: '<path d="M3.500 12.500V4h8.500l8.500 8.500-8.500 8.500z"/><circle cx="8" cy="8.500" r="1.300"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
};
const LENS = '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>';
const routes = { now: () => today(view), check, cook: (a, b) => cook(view, a, b), week: a => week(view, a), fridge: a => fridge(view, a), deals: a => deals(view, a), more: a => { more(); if (a) requestAnimationFrame(() => $('.proj')?.scrollIntoView({ block: 'start' })); }, wash: () => check('', 1), privacy };
let last = '';
function route() {
  const [name, arg, sub] = location.hash.replace(/^#\/?/, '').split('/');
  const r = routes[name] ? name : 'now', look = r === 'wash' ? 'check' : r === 'privacy' ? 'more' : r, tab = ICON[look] ? look : 'more', same = r === 'deals' && last === 'deals'; last = r;
  $('#tabs').innerHTML = Object.keys(ICON).map(k => `<a href="#/${k}" ${k === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg><span>${t(k)}</span></a>`).join('');
  document.documentElement.lang = lang; document.body.dataset.v = look; delete document.body.dataset.fam; stopTick();
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  $('dialog[open]')?.close(); noUndo(); page.live = null;
  cart(); if (r === 'cook' && arg === 'list') $('#cart').setAttribute('aria-current', 'page'); else $('#cart').removeAttribute('aria-current');
  routes[r](arg, sub);
  // The tab says where you are: the page or the recipe, and on the first page the promise.
  document.title = r === 'now' ? L(['The LastCrumb: what’s left?', 'The LastCrumb : il te reste quoi ?']) : `${$('#view h1').textContent} – The LastCrumb`;
  // Undo: the same page, drawn again at the same height.
  page.redo = () => { const y = scrollY; stopTick(); page.live = null; routes[r](arg, sub); cart(); scrollTo(0, y); land('#view h1'); };
  view.focus({ preventScroll: true }); if (!same) window.scrollTo(0, 0);
  const th = getComputedStyle(document.body).getPropertyValue('--f').trim(); if (th) $('meta[name=theme-color]').content = th;
}
// The skip link moves the keyboard, not the address: « #view » is not a page.
$('.skip').onclick = e => { e.preventDefault(); view.focus(); view.scrollIntoView({ block: 'start' }); };
$('.lang').onclick = async e => { const b = e.target.closest('button'); if (b && b.dataset.lang !== lang) { 
  // Another language, the same page: same place, and what was being typed is still there.
  const y = scrollY, typed = [...view.querySelectorAll('input[id]:not([type=file],[type=checkbox]),select[id]')].map(i => [i.id, i.value]);
  await setLang(b.dataset.lang); route(); if (lang === 'es') toast('Traducción nueva: aún no la ha revisado una persona hispanohablante. Si dudas, mira el francés.'); typed.forEach(([id, v]) => { const i = document.getElementById(id); if (i && i.value !== v) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); } }); scrollTo(0, y); } };
// Going into a recipe, the picture you touched grows into the page, and shrinks back when you leave. Older browsers just change page.
let tap = null, here = location.hash; const at = {};
document.addEventListener('click', e => { tap = e.target.closest?.('a[href^="#/cook/"]')?.querySelector('.dish:only-of-type') || null; }, true);
addEventListener('hashchange', () => {
  const was = here, open = $('.dscene .dish'), from = tap || open; here = location.hash; tap = null; if (!open) at[was] = scrollY;
  const go = () => { route(); if (open && at[here]) scrollTo(0, at[here]); };
  if (!from || !document.startViewTransition || document.hidden || matchMedia('(prefers-reduced-motion:reduce)').matches) return go();
  from.style.viewTransitionName = 'dish'; let to;
  const vt = document.startViewTransition(async () => {
    from.style.viewTransitionName = ''; go(); to = $('.dscene .dish') || $(`a[href="${was}"] .dish`);
    if (to) { to.style.viewTransitionName = 'dish'; await to.decode().catch(() => {}); }
  });
  vt.ready.catch(() => {}); vt.finished.catch(() => {}).then(() => { if (to) to.style.viewTransitionName = ''; });
});
// The page tells the truth when the phone stays open: at midnight, when a time runs out, when you come back to it, or when another tab changes the list.
// Drawn again only if something is different, and never under an open sheet: it waits for it to close.
const fresh = () => { newDay(); if (!page.live || document.hidden || $('dialog[open]') || stamp() === page.stamp) return; const a = document.activeElement, y = scrollY; page.live(); cart(); scrollTo(0, y); if (a?.id && !a.isConnected) $('#' + CSS.escape(a.id))?.focus({ preventScroll: true }); };
document.addEventListener('visibilitychange', fresh); document.addEventListener('close', () => setTimeout(fresh), true); for (const e of ['pageshow', 'focus']) addEventListener(e, fresh); setInterval(fresh, 15e3);
// Another tab: undoing here would put back a list without what it has just added.
addEventListener('storage', e => { if (!e.key?.startsWith('lc.')) return; noUndo(); if (page.live && ['lc.saved', 'lc.log', 'lc.mine', 'lc.shop'].includes(e.key)) page.stamp = ''; fresh(); });
route();
if ('serviceWorker' in navigator && location.protocol !== 'file:') { navigator.serviceWorker.register('sw.js');
  // The shops of your town, kept for the days without network, even if you have not opened the list since an update.
  const c = store.get('city', ''); if (/^\w+$/.test(c)) navigator.serviceWorker.ready.then(() => fetch(`villes/${c}.json`)).catch(() => {}); }
