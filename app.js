// The LastCrumb – pocket web guide. No framework, no server, no tracking. FR / EN.
import { S, R, Z, W, C, I, ING, REC, EV } from './data.js';
{
const $ = (s, r = document) => r.querySelector(s);
const view = $('#view');
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem('lc.' + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem('lc.' + k, JSON.stringify(v)); } catch {} },
};
let lang = store.get('lang', (navigator.language || 'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en');
const L = x => Array.isArray(x) ? x[lang === 'fr' ? 1 : 0] : x;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// ---------- interface text ----------
const T = {
  check: ['Check', 'Vérifier'], cook: ['Cook', 'Cuisiner'], fridge: ['My fridge', 'Mon frigo'], wash: ['Wash', 'Laver'], more: ['More', 'Plus'],
  checkT: ['Is it still good?', 'Encore bon ?'],
  checkL: ['Search a food or a leftover. Every answer comes with its official source.', 'Cherche un aliment ou un reste. Chaque réponse a sa source officielle.'],
  search: ['Rice, eggs, ham, soup…', 'Riz, œufs, jambon, soupe…'], all: ['All', 'Tout'],
  none: ['Not in the guide yet. Check the pack: « jusqu’au » is strict, « de préférence » is flexible.', 'Pas encore dans le guide. Regarde l’emballage : « jusqu’au » est strict, « de préférence » est souple.'],
  decoder: ['Read the date like a pro', 'Lire la date comme un pro'],
  dlcHead: ['DLC · use-by', 'DLC · date limite'], ddmHead: ['DDM · best-before', 'DDM · date de qualité'],
  dlcBody: ['Strict. After this date, throw it away, even if it smells fine.', 'Stricte. Après cette date, on jette, même si ça sent bon.'],
  ddmBody: ['Flexible. Pack intact and well stored? Still fine to eat.', 'Souple. Emballage intact et bien conservé ? Encore bon.'],
  gold: ['The 3 rules that prevent most problems', 'Les 3 règles qui évitent l’essentiel des problèmes'],
  back: ['← All foods', '← Tous les aliments'], keep: ['Keep', 'Se garde'],
  where: ['Where', 'Où'], inFridge: ['Fridge', 'Frigo'], freezer: ['Freezer', 'Congélo'], washQ: ['Wash?', 'Laver ?'], date: ['Date', 'Date'],
  wYes: ['Yes, with drinking water', 'Oui, à l\u2019eau potable'], wNo: ['No, never', 'Non, jamais'], wReady: ['Only if not marked « prête à consommer »', 'Seulement si pas « prête à consommer »'],
  dDLC: ['Use-by (DLC): strict', 'DLC : stricte'], dDDM: ['Best-before (DDM): flexible', 'DDM : souple'], dCheck: ['DLC or DDM: read the pack', 'DLC ou DDM : lis l’emballage'],
  why: ['Why', 'Pourquoi'], doubt: ['In doubt, throw it out. This guide does not replace the label.', 'Dans le doute, on jette. Ce guide ne remplace pas l’étiquette.'],
  src: ['Source', 'Source'], official: ['official', 'officiel'], consumer: ['consumer group', 'association de consommateurs'], toCheck: ['to re-check', 'à revérifier'],
  cookT: ['What can I cook?', 'Qu’est-ce que je cuisine ?'],
  cookL: ['Pick 2 to 4 things you have. Meals take 10–15 minutes and cost about €2 or less.', 'Choisis 2 à 4 choses que tu as. Des repas de 10–15 minutes pour environ 2 € ou moins.'],
  pantry: ['Always assumed: oil, salt, pepper, spices, a stock cube.', 'Toujours supposés : huile, sel, poivre, épices, un cube de bouillon.'],
  veg: ['Vegetarian', 'Végétarien'], quick: ['10 min max', '10 min max'], reset: ['Clear', 'Effacer'],
  pick2: ['Choose at least 2 ingredients.', 'Choisis au moins 2 ingrédients.'], max4: ['4 ingredients max', '4 ingrédients max'],
  noRec: ['No recipe matches. Remove a filter or try eggs, pasta or rice.', 'Aucune recette. Enlève un filtre ou essaie œufs, pâtes ou riz.'],
  have: ['You have', 'Tu as'], missing: ['missing', 'manque'], perPortion: ['per portion', 'la portion'],
  groupsL: ['Dots: starch, protein, veg, dairy', 'Pastilles : féculents, protéines, légumes, laitier'],
  gs: ['Starch', 'Féculents'], gp: ['Protein', 'Protéines'], gv: ['Veg', 'Légumes'], gd: ['Dairy', 'Laitier'],
  priceNote: ['Prices are estimates per portion (French supermarket, Dec 2026).', 'Prix estimés par portion (supermarché français, déc. 2026).'],
  fridgeT: ['My fridge', 'Mon frigo'],
  trackT: ['What needs eating first', 'Ce qu’il faut manger en premier'],
  trackL: ['Add a leftover or an opened product: the app counts the days for you. It stays on this phone.', 'Ajoute un reste ou un produit ouvert : l’appli compte les jours pour toi. Ça reste sur ce téléphone.'],
  what: ['What', 'Quoi'], type: ['Type', 'Type'], made: ['Cooked or opened on', 'Cuit ou ouvert le'], days: ['Days on the label', 'Jours sur l’étiquette'], add: ['Add', 'Ajouter'],
  tLeft: ['Leftovers · 3 days', 'Restes · 3 jours'], tStarch: ['Rice, pasta, soup, purée · 48 h', 'Riz, pâtes, soupe, purée · 48 h'], tEgg: ['Raw-egg dish · 24 h', 'Préparation œufs crus · 24 h'], tOpen: ['Opened product · label', 'Produit ouvert · étiquette'],
  ex: ['e.g. chili, rice, ham', 'ex. chili, riz, jambon'],
  emptyTrack: ['Nothing yet. Add tonight’s leftovers to get a reminder of when to eat them.', 'Rien pour l’instant. Ajoute les restes de ce soir pour savoir quand les manger.'],
  today: ['Today', 'Aujourd’hui'], tomorrow: ['Tomorrow', 'Demain'], inDays: ['{n} days', '{n} jours'], toss: ['Throw away', 'À jeter'], eatBy: ['eat by', 'avant le'], eaten: ['Eaten or thrown away', 'Mangé ou jeté'],
  mapT: ['Where things go', 'Où ranger quoi'], mapL: ['Tap a zone. The coldest zone must stay at 0–4 °C.', 'Touche une zone. La zone la plus froide doit rester entre 0 et 4 °C.'],
  coldQ: ['Where is your coldest zone?', 'Où est ta zone la plus froide ?'],
  coldL: ['Top or bottom, depending on the model. Look for the marking inside or in the manual, or leave a thermometer on each shelf overnight.', 'En haut ou en bas, selon le modèle. Cherche le repère à l’intérieur ou dans la notice, ou laisse un thermomètre une nuit sur chaque étagère.'],
  top: ['Top', 'En haut'], bottom: ['Bottom', 'En bas'], dunno: ['I don’t know yet', 'Je ne sais pas encore'],
  coldNote: ['Until you know, keep meat, fish and dairy where the manual says, and check with a thermometer.', 'En attendant, range viande, poisson et laitages là où la notice l’indique, et vérifie au thermomètre.'],
  topShelf: ['Top shelf', 'Étagère du haut'], botShelf: ['Bottom shelf', 'Étagère du bas'],
  care: ['Keep it working', 'Bien l’entretenir'],
  care1: ['Don’t overload it: cold air must circulate.', 'Ne le surcharge pas : l’air froid doit circuler.'],
  care2: ['Never put a hot dish in, but refrigerate within 2 hours.', 'N’y mets pas de plat brûlant, mais range-le dans les 2 heures.'],
  care3: ['Clean it once a month: soapy water, then rinse with slightly bleached water.', 'Nettoie-le une fois par mois : eau savonneuse, puis rinçage à l’eau légèrement javellisée.'],
  care4: ['Closest use-by dates at the front.', 'Les DLC les plus proches devant.'],
  washT: ['Wash it or not?', 'Laver ou pas ?'], washL: ['Some foods must be washed. Others must never be: washing them spreads germs or removes a protection.', 'Certains aliments se lavent. D’autres jamais : les laver répand des microbes ou enlève une protection.'],
  washYes: ['Wash', 'À laver'], washNo: ['Don’t wash', 'Ne pas laver'],
  moreT: ['Community', 'Communauté'], moreL: ['By students, for students.', 'Par et pour les étudiants.'],
  soon: ['Sign-up soon', 'Inscriptions bientôt'], signup: ['Sign up', 'S’inscrire'],
  give: ['Give to the food drive', 'Donner à la collecte'],
  giveL: ['Sealed, non-perishable staples only: pasta, rice, lentils, canned vegetables and tomatoes, oil, spices. No bulging or rusty cans.', 'Uniquement des produits fermés et non périssables : pâtes, riz, lentilles, légumes et tomates en conserve, huile, épices. Pas de conserves bombées ou rouillées.'],
  need: ['Need food?', 'Besoin d’aide pour manger ?'],
  needL: ['Ask your university’s student life or social service, or the CROUS, about student food shops (épiceries solidaires). That’s what they are for.', 'Demande au service vie étudiante ou social de ton université, ou au CROUS, pour les épiceries solidaires. Elles sont là pour ça.'],
  sources: ['Sources', 'Sources'],
  sourcesL: ['Every rule in the app points to one of these. « To re-check »: page known through other sites quoting it.', 'Chaque règle de l’appli renvoie à l’une d’elles. « À revérifier » : page connue via d’autres sites qui la citent.'],
  about: ['About', 'À propos'],
  aboutL: ['Works offline. No account, no ads, no tracking. Your fridge list stays on this phone. Not medical advice.', 'Fonctionne hors ligne. Pas de compte, pas de pub, pas de pistage. Ta liste reste sur ce téléphone. Pas un avis médical.'],
  sample: ['Sample events: dates and places will be added.', 'Événements d’exemple : dates et lieux à venir.'],
};
const t = (k, n) => L(T[k]).replace('{n}', n);

// ---------- shared pieces ----------
const srcLine = keys => `<span class="src">${t('src')}${lang === 'fr' ? ' :' : ':'} ${keys.map(k => { const s = S[k]; return `<a href="${s.u}" target="_blank" rel="noopener">${esc(s.n)}</a>${s.v === 'cited' ? ` <span class="tag warn">${t('toCheck')}</span>` : ''}`; }).join(' · ')}</span>`;
const rule = id => { const r = R[id]; return `<div class="rule ${id}"><h3>${esc(L(r.t))}</h3>${r.l ? `<q>${esc(r.l)}</q>` : ''}<p class="small">${esc(L(r.x))}</p>${srcLine(r.s)}</div>`; };
const kind = it => it.d === 'dlc' ? 'k-dlc' : /h$/.test(it.b[0]) ? 'k-soon' : /day/.test(it.b[0]) ? 'k-ok' : 'k-info';
const ICON = {
  check: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  cook: '<path d="M3 11h14v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z"/><path d="M17 12h4M7 8c0-1.5 1.5-1.5 1.5-3.5M11 8c0-1.5 1.5-1.5 1.5-3.5"/>',
  fridge: '<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><path d="M5 9h14M8.5 5v2M8.5 12v4"/>',
  wash: '<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',
  more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
};
function toast(msg) { const d = document.createElement('div'); d.className = 'toast'; d.setAttribute('role', 'status'); d.textContent = msg; document.body.append(d); setTimeout(() => d.remove(), 1800); }

// ---------- Check ----------
let cat = 'all', query = '';
function check() {
  view.innerHTML = `
    <h1>${t('checkT')}</h1><p class="lead">${t('checkL')}</p>
    <div class="search"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.check}</svg>
      <input type="search" id="q" placeholder="${esc(t('search'))}" aria-label="${esc(t('checkT'))}" autocomplete="off" value="${esc(query)}"></div>
    <div class="row" role="group" aria-label="Categories">${[['all', T.all], ...Object.entries(C)].map(([k, n]) => `<button class="chip" data-c="${k}" aria-pressed="${cat === k}">${esc(L(n))}</button>`).join('')}</div>
    <div class="grid" id="grid" aria-live="polite"></div>
    <h2 class="section">${t('decoder')}</h2>
    <div class="labels">
      <div class="sticker dlc"><div class="head">${t('dlcHead')}</div><div class="body"><q>« À consommer jusqu'au »</q><p class="small">${t('dlcBody')}</p></div></div>
      <div class="sticker ddm"><div class="head">${t('ddmHead')}</div><div class="body"><q>« À consommer de préférence avant »</q><p class="small">${t('ddmBody')}</p></div></div>
    </div>
    <h2 class="section">${t('gold')}</h2>${rule('cool')}${rule('left')}${rule('starch')}`;
  const grid = $('#grid'), q = $('#q');
  const draw = () => {
    const words = norm(query.trim()).split(/\s+/).filter(Boolean);
    const list = I.map((it, i) => ({ it, i })).filter(({ it }) => (cat === 'all' || it.c === cat) && words.every(w => norm(it.n.join(' ') + ' ' + it.k).includes(w)));
    grid.innerHTML = list.length ? list.map(({ it, i }) => `<a class="tile" href="#/check/${i}"><b>${esc(L(it.n))}</b><span><span class="big ${kind(it)}">${esc(L(it.b))}</span><br><span class="small muted">${esc(L(Z[it.z].n))}</span></span></a>`).join('')
      : `<p class="empty">${t('none')}</p>`;
  };
  q.oninput = () => { query = q.value; draw(); };
  q.onkeydown = e => { if (e.key === 'Enter') { const a = grid.querySelector('a'); if (a) location.hash = a.getAttribute('href'); } };
  $('.row').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; cat = b.dataset.c; $('.row').querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c === b)); draw(); };
  draw();
}
function item(i) {
  const it = I[i];
  if (!it) return check();
  const wash = { yes: t('wYes'), no: t('wNo'), ready: t('wReady') }[it.w];
  const date = { dlc: t('dDLC'), ddm: t('dDDM'), check: t('dCheck') }[it.d];
  view.innerHTML = `<a class="back" href="#/check">${t('back')}</a>
    <div class="detail">
      <article class="sticker ${it.d === 'dlc' ? 'dlc' : ''}"><div class="head"><span>${esc(L(C[it.c]))}</span><span>${t('keep')}</span></div>
        <div class="body"><h1>${esc(L(it.n))}</h1><div class="verdict ${kind(it)}">${esc(L(it.b))}</div><p>${esc(L(it.f))}</p>
        <dl class="facts"><dt>${t('where')}</dt><dd><a href="#/fridge/${it.z}">${esc(L(Z[it.z].n))}</a></dd>
          <dt>${t('freezer')}</dt><dd>${esc(L(it.fz))}</dd>
          ${wash ? `<dt>${t('washQ')}</dt><dd>${wash}</dd>` : ''}${date ? `<dt>${t('date')}</dt><dd>${date}</dd>` : ''}</dl>
        ${it.x ? `<p class="note small" style="margin-top:12px">${esc(L(it.x))}</p>` : ''}</div></article>
      <section><h2>${t('why')}</h2>${it.r.length ? it.r.map(rule).join('') : ''}${it.w === 'yes' || it.w === 'ready' ? rule0(W.yes[it.w === 'ready' ? 1 : 0]) : ''}
        <p class="small muted">${t('doubt')}</p></section>
    </div>`;
}
const rule0 = w => `<div class="rule"><h3>${esc(L(w.n))}</h3><p class="small">${esc(L(w.x))}</p>${srcLine(w.s)}</div>`;

// ---------- Cook ----------
function cook() {
  const sel = new Set(store.get('ing', []));
  const f = store.get('f', { veg: false, quick: false });
  view.innerHTML = `<h1>${t('cookT')}</h1><p class="lead">${t('cookL')}</p>
    <div class="ings" id="ings">${['s', 'p', 'v', 'd'].map(g => `<div class="ing"><span class="glabel"><span class="dot g-${g}"></span>${t('g' + g)}</span><div class="row wrap" role="group" aria-label="${esc(t('g' + g))}">${Object.entries(ING).filter(([, v]) => v[2] === g).map(([k, v]) => `<button class="chip" data-k="${k}" aria-pressed="${sel.has(k)}">${esc(L(v))}</button>`).join('')}</div></div>`).join('')}</div>
    <div class="bar"><span class="small muted">${t('pantry')}</span>
      <span class="row" style="padding:0"><label class="toggle"><input type="checkbox" id="fv" ${f.veg ? 'checked' : ''}>${t('veg')}</label>
      <label class="toggle"><input type="checkbox" id="fq" ${f.quick ? 'checked' : ''}>${t('quick')}</label>
      <button class="btn ghost sm" id="clr">${t('reset')}</button></span></div>
    <div id="out" aria-live="polite"></div>`;
  const out = $('#out');
  const draw = () => {
    store.set('ing', [...sel]); store.set('f', f);
    if (sel.size < 2) { out.innerHTML = `<p class="empty">${t('pick2')}</p>`; return; }
    const list = REC.filter(r => (!f.veg || r.veg) && (!f.quick || r.m <= 10)).map(r => ({ r, have: r.i.filter(k => sel.has(k)) }))
      .filter(o => o.have.length >= 2).sort((a, b) => (b.have.length - a.have.length) || (a.r.i.length - b.r.i.length) || a.r.c - b.r.c);
    out.innerHTML = list.length ? `<div class="recipes">${list.slice(0, 8).map(({ r, have }, n) => {
      const miss = r.i.filter(k => !sel.has(k));
      const g = new Set(r.i.map(k => ING[k][2]));
      return `<details class="card recipe" ${n === 0 ? 'open' : ''}><summary><h2>${esc(L(r.n))}</h2>
        <div class="meta"><b>${r.m} min</b><b>≈ ${r.c.toFixed(2).replace('.', lang === 'fr' ? ',' : '.')} € ${t('perPortion')}</b>
        <span class="groups" title="${esc(t('groupsL'))}">${['s', 'p', 'v', 'd'].map(x => `<span class="dot g-${x}${g.has(x) ? ' on' : ''}"></span>`).join('')}</span></div>
        <div class="meta"><span>${t('have')} ${have.length}/${r.i.length}</span>${miss.length ? `<span class="miss">${t('missing')}${lang === 'fr' ? ' :' : ':'} ${miss.map(k => esc(L(ING[k]).toLowerCase())).join(', ')}</span>` : ''}</div></summary>
        <ol>${r.s.map(s => `<li>${esc(L(s))}</li>`).join('')}</ol></details>`;
    }).join('')}</div><p class="small muted" style="margin-top:12px">${t('priceNote')} ${t('groupsL')}.</p>` : `<p class="empty">${t('noRec')}</p>`;
  };
  $('#ings').onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const k = b.dataset.k;
    if (sel.has(k)) sel.delete(k); else if (sel.size < 4) sel.add(k); else return toast(t('max4'));
    b.setAttribute('aria-pressed', sel.has(k)); draw();
  };
  $('#fv').onchange = e => { f.veg = e.target.checked; draw(); };
  $('#fq').onchange = e => { f.quick = e.target.checked; draw(); };
  $('#clr').onclick = () => { sel.clear(); view.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', 'false')); draw(); };
  draw();
}

// ---------- My fridge: tracker + map ----------
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const TYPES = { left: [3, 'tLeft'], starch: [2, 'tStarch'], egg: [1, 'tEgg'], open: [0, 'tOpen'] };
function fridge(zoneArg) {
  let cold = store.get('cold', '?');
  let zone = Z[zoneArg] ? zoneArg : 'cold';
  const items = store.get('track', []);
  const render = () => {
    const today = parse(ymd(new Date()));
    const rows = items.map((x, i) => ({ ...x, i, by: new Date(parse(x.d).getTime() + x.n * 864e5) })).sort((a, b) => a.by - b.by);
    const fmt = d => d.toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
    const left = r => { const n = Math.round((r.by - today) / 864e5); return n < 0 ? [t('toss'), 'k-dlc'] : n === 0 ? [t('today'), 'k-dlc'] : n === 1 ? [t('tomorrow'), 'k-soon'] : [t('inDays', n), 'k-ok']; };
    const shelf = pos => cold === pos ? 'cold' : 'mid';
    const lab = pos => cold === pos ? L(Z.cold.n).split(' (')[0] : L(T[pos === 'top' ? 'topShelf' : 'botShelf']) + (cold === '?' ? ' ?' : '');
    const zones = [{ id: 'frz', y: 14, h: 46, l: L(Z.frz.n) + ' ★' }, { id: shelf('top'), y: 66, h: 70, l: lab('top') }, { id: 'mid', y: 142, h: 70, l: L(Z.mid.n) },
      { id: shelf('bottom'), y: 218, h: 70, l: lab('bottom') }, { id: 'crisp', y: 294, h: 56, l: L(Z.crisp.n) }];
    const fill = { frz: '#DCE6EE', cold: '#CFE0D3', mid: '#F1EBDD', crisp: '#E3ECD6', door: '#F4E3C4' };
    view.innerHTML = `<h1>${t('fridgeT')}</h1>
      <section class="card"><h2>${t('trackT')}</h2><p class="small muted">${t('trackL')}</p>
        <form class="form" id="add">
          <label>${t('what')}<input id="tn" required maxlength="40" placeholder="${esc(t('ex'))}"></label>
          <label>${t('type')}<select id="tt">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${t(v[1])}</option>`).join('')}</select></label>
          <label>${t('made')}<input type="date" id="td" value="${ymd(new Date())}" required></label>
          <label id="tdl" hidden>${t('days')}<input type="number" id="tx" min="1" max="60" value="3"></label>
          <button class="btn">${t('add')}</button></form>
        ${rows.length ? `<ul class="items">${rows.map(r => { const [s, k] = left(r); return `<li><span><b>${esc(r.t)}</b><br><span class="small muted">${t(TYPES[r.k][1]).split(' · ')[0]}</span></span>
          <span class="left ${k}">${s}<small>${t('eatBy')} ${fmt(r.by)}</small></span><button class="x" data-i="${r.i}" aria-label="${esc(t('eaten'))}: ${esc(r.t)}" title="${esc(t('eaten'))}">✓</button></li>`; }).join('')}</ul>`
          : `<p class="empty" style="margin-top:14px">${t('emptyTrack')}</p>`}
      </section>
      <h2 class="section">${t('mapT')}</h2><p class="lead">${t('mapL')}</p>
      <div class="fridge">
        <div class="fig"><svg viewBox="0 0 220 380" role="group" aria-label="${esc(t('mapT'))}">
          <rect x="4" y="4" width="212" height="372" rx="16" fill="#FFFDF8" stroke="#1E3A2F" stroke-width="3"/>
          ${zones.map(z => `<rect class="z${z.id === zone ? ' on' : ''}" data-z="${z.id}" tabindex="0" role="button" aria-label="${esc(z.l)}" x="14" y="${z.y}" width="140" height="${z.h}" rx="6" fill="${fill[z.id]}"/><text x="84" y="${z.y + z.h / 2 + 4}" text-anchor="middle">${esc(z.l)}</text>`).join('')}
          <rect class="z${zone === 'door' ? ' on' : ''}" data-z="door" tabindex="0" role="button" aria-label="${esc(L(Z.door.n))}" x="162" y="14" width="44" height="336" rx="6" fill="${fill.door}"/>
          <text x="184" y="186" text-anchor="middle" transform="rotate(-90 184 182)">${esc(L(Z.door.n))}</text></svg></div>
        <div>
          <div class="card" aria-live="polite"><h2>${esc(L(Z[zone].n))}</h2><p>${esc(L(Z[zone].d))}</p>
            ${zone === 'frz' ? rule('freeze') : zone === 'cold' && cold === '?' ? `<p class="note small">${t('coldNote')}</p>` : ''}${srcLine(zone === 'frz' ? ['stars'] : ['guide'])}</div>
          <div class="card"><h2>${t('coldQ')}</h2><p class="small">${t('coldL')}</p>
            <div class="seg" role="group" aria-label="${esc(t('coldQ'))}">${[['top', 'top'], ['bottom', 'bottom'], ['?', 'dunno']].map(([v, k]) => `<button data-c="${v}" aria-pressed="${cold === v}">${t(k)}</button>`).join('')}</div></div>
          <div class="card"><h2>${t('care')}</h2><ul class="small">${['care1', 'care2', 'care3', 'care4'].map(k => `<li>${t(k)}</li>`).join('')}</ul>${srcLine(['guide', 'fridge'])}</div>
        </div></div>`;
    $('#tt').onchange = e => { $('#tdl').hidden = e.target.value !== 'open'; };
    $('#add').onsubmit = e => {
      e.preventDefault();
      const k = $('#tt').value, n = k === 'open' ? Math.max(1, Math.min(60, +$('#tx').value || 1)) : TYPES[k][0];
      items.push({ t: $('#tn').value.trim(), k, d: $('#td').value, n }); store.set('track', items); render();
    };
    view.querySelectorAll('.x').forEach(b => b.onclick = () => { items.splice(+b.dataset.i, 1); store.set('track', items); render(); });
    $('.seg').onclick = e => { const b = e.target.closest('button'); if (b) { cold = b.dataset.c; store.set('cold', cold); render(); } };
    const svg = $('.fig svg');
    const pick = e => { const r = e.target.closest('.z'); if (r) { zone = r.dataset.z; render(); $(`.z[data-z="${zone}"]`)?.focus(); } };
    svg.onclick = pick; svg.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } };
  };
  render();
}

// ---------- Wash ----------
function wash() {
  const col = (k, list) => `<div><div class="colhead ${k}">${k === 'yes' ? '✓' : '✕'} ${t(k === 'yes' ? 'washYes' : 'washNo')}</div>
    <div class="card">${list.map(w => `<div class="wi"><h3>${esc(L(w.n))}</h3><p class="small">${esc(L(w.x))}</p>${srcLine(w.s)}</div>`).join('')}</div></div>`;
  view.innerHTML = `<h1>${t('washT')}</h1><p class="lead">${t('washL')}</p>
    <div class="cols">${col('yes', W.yes)}${col('no', W.no)}</div><p class="note">${esc(L(W.note))} ${srcLine(['wash'])}</p>`;
}

// ---------- More: community, sources, about ----------
function more() {
  view.innerHTML = `<h1>${t('moreT')}</h1><p class="lead">${t('moreL')}</p>
    ${EV.map(e => `<div class="card event"><div><h2>${esc(L(e.t))}</h2><p class="small muted">${esc(L(e.w))} · ${esc(L(e.p))}</p></div>
      ${e.l ? `<a class="btn" href="${esc(e.l)}" target="_blank" rel="noopener">${t('signup')}</a>` : `<span class="tag">${t('soon')}</span>`}</div>`).join('')}
    <p class="small muted">${t('sample')}</p>
    <div class="cols"><div class="card"><h2>${t('give')}</h2><p class="small">${t('giveL')}</p></div>
      <div class="card"><h2>${t('need')}</h2><p class="small">${t('needL')}</p></div></div>
    <h2 class="section" id="sources">${t('sources')}</h2><p class="small muted">${t('sourcesL')}</p>
    <div class="card"><ul class="srcs">${Object.values(S).map(s => `<li><a href="${s.u}" target="_blank" rel="noopener">${esc(s.n)}</a><br>
      <span class="tag ${s.o ? 'off' : ''}">${t(s.o ? 'official' : 'consumer')}</span>${s.v === 'cited' ? `<span class="tag warn">${t('toCheck')}</span>` : ''}</li>`).join('')}</ul></div>
    <h2 class="section">${t('about')}</h2><p class="small">${t('aboutL')}</p>`;
}

// ---------- router, tabs, language ----------
const routes = { check, cook, fridge, wash, more };
function route() {
  const [name, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const r = routes[name] ? name : 'check';
  $('#tabs').innerHTML = Object.keys(routes).map(k => `<a href="#/${k}" ${k === r ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>${t(k)}</a>`).join('');
  document.documentElement.lang = lang;
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === lang));
  if (r === 'check' && arg != null && arg !== '') item(+arg); else routes[r](arg);
  view.focus({ preventScroll: true }); window.scrollTo(0, 0);
}
document.querySelector('.lang').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.lang !== lang) { lang = b.dataset.lang; store.set('lang', lang); route(); } };
addEventListener('hashchange', route);
route();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
}
