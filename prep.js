// The LastCrumb – the week in boxes: one or two evenings of cooking, five or ten meals. The time limits come from boxes.js.
import { REC } from './data.js';
import { nut, kindOf } from './portion.js';
import { choose, unfold, minutes, layout, DAYS } from './boxes.js';
import { $, store, L, esc, t, num, col, toast, snap, seg, field, euro, rule, srcLine, loc, calendar } from './ui.js';
import { dish, boxDish } from './dish.js';
import { ymd, addDays, daysBetween, parse } from './nutri.js';
import { offSeason } from './deals.js';
import { addAll, buyQ, goList } from './cook.js';
import { pots, setPots, lastMeal } from './fridge.js';

const X = {
  title: ['Cook ahead', 'Cuisiner en avance'], lead: ['Meal prep: cook one to three times, and your lunch boxes are waiting in the fridge.', 'Le meal prep : tu cuisines une à trois fois, et tes boîtes du midi t’attendent au frigo.'], cardL: ['Meal prep: a few evenings of cooking, five lunches ready in boxes.', 'Meal prep : quelques soirs de cuisine, cinq midis prêts en boîtes.'],
  meals: ['Which meals?', 'Quels repas ?'], m5: ['5 lunches', '5 midis'], m10: ['Lunches and dinners', 'Midis et soirs'], goal: ['What matters most?', 'Le plus important ?'], even: ['Balance', 'Équilibre'], cheap: ['Price', 'Prix'], prot: ['Protein', 'Protéines'],
  day: ['I cook on', 'Je cuisine'], fz: ['★★★★ freezer', 'Congélateur ★★★★'], veg: ['Vegetarian', 'Végétarien'], vegan: ['Vegan', 'Végan'], pork: ['No pork', 'Sans porc'], micro: ['No hob', 'Sans plaque'],
  sum: ['for {n} meals, {m} each', 'pour {n} repas, {m} chacun'], till: ['Cost of the portions: at the till it is more, you pay for whole packs.', 'Coût des portions : en caisse c’est plus, tu paies des paquets entiers.'], cookOn: ['You cook: {n}.', 'Tu cuisines : {n}.'], avg: ['On average per meal', 'En moyenne par repas'], again: ['Other dishes', 'D’autres plats'], anew: ['Start a new plan', 'Refaire un plan'], anewD: ['New plan', 'Nouveau plan'],
  week: ['What you eat, and when', 'Ce que tu manges, et quand'], noon: ['Lunch', 'Midi'], eve: ['Dinner', 'Soir'], now: ['fresh from the pan', 'tout juste cuit'], fridge: ['fridge', 'frigo'], freezer: ['freezer: take it out the evening before', 'congélateur : à sortir la veille au soir'], early: ['eat it sooner: {n}', 'à manger avant : {n}'], noonOf: ['{n} lunch', '{n} midi'], eveOf: ['{n} evening', '{n} soir'], cold: ['eat cold', 'se mange froid'], hot: ['reheat', 'à réchauffer'],
  ses1: ['Your cooking session', 'Ta session de cuisine'], ses2: ['Your two cooking sessions', 'Tes deux sessions de cuisine'], ses3: ['Your three cooking sessions', 'Tes trois sessions de cuisine'], about: ['about {n} min', 'environ {n} min'], order: ['Start with the first one: it takes the longest.', 'Commence par le premier : c’est le plus long.'], x: ['{n} portions', '{n} portions'], x1: ['1 portion', '1 portion'], swap: ['Swap', 'Changer'],
  start: ['It’s cooked', 'C’est cuit'], startL: ['The countdown starts with the first dish that is cooked. Its boxes go in the fridge without waiting for the others.', 'Le compte à rebours part au premier plat cuit. Ses boîtes vont au frigo sans attendre les autres.'], did: ['Cooked', 'Cuisiné'], cal: ['Remind me', 'Me le rappeler'], calT: ['Cooking session: {n}', 'Session de cuisine : {n}'],
  boxes: ['You need {n} boxes that close. Write the dish and the date on each.', 'Il te faut {n} boîtes qui ferment. Écris le plat et la date sur chacune.'],
  go: ['On the day: leave the box in the fridge until you go, put it back in one when you arrive. Never more than 2 hours at room temperature, 1 hour in very hot weather.', 'Le jour même : laisse la boîte au frigo jusqu’au départ, remets-la au frais en arrivant. Jamais plus de 2 heures à température ambiante, 1 heure s’il fait très chaud.'],
  why2: ['Why two sessions? Without a freezer, a dish with rice or pasta keeps 48 hours, the others 3 days. So the last boxes are cooked later.', 'Pourquoi deux sessions ? Sans congélateur, un plat avec du riz ou des pâtes se garde 48 heures, les autres 3 jours. Les dernières boîtes se cuisinent donc plus tard.'],
  whyF: ['What cannot wait in the fridge goes in the freezer the same evening.', 'Ce qui ne peut pas attendre au frigo part au congélateur le soir même.'], noFz: ['With these choices, too few dishes freeze well: here are two short sessions instead.', 'Avec ces choix, trop peu de plats se congèlent bien : voici plutôt deux petites sessions.'],
  three: ['With these choices the dishes keep 48 hours at most: here are three short sessions instead.', 'Avec ces choix, les plats se gardent 48 heures au plus : voici donc trois petites sessions.'], why3: ['Every box is eaten within 48 hours of cooking.', 'Chaque boîte est mangée dans les 48 heures après la cuisine.'],
  rules: ['The rules behind this plan', 'Les règles derrière ce plan'], shop: ['Put it all on my list', 'Tout mettre sur ma liste'], few: ['Not enough recipes with these choices. Remove one.', 'Pas assez de recettes avec ces choix. Enlèves-en un.'],
  potN: ['Your boxes', 'Tes boîtes'], dinners: ['Only dinners?', 'Seulement les dîners ?'], dinnersL: ['Plan 3, 5 or 7 evenings', 'Prévoir 3, 5 ou 7 soirs'], moved: ['Plan moved to today', 'Plan décalé à aujourd’hui'],
};
const x = (k, n, m) => L(X[k]).replace('{n}', n).replace('{m}', m);
export const coldBox = i => REC[i].k === 0 || REC[i].a === 'salad';
const now = () => ymd(new Date()), night = () => ymd(new Date(Date.now() - 4 * 36e5)),   // before 4 am it is still the same evening
  GOALS = ['even', 'cheap', 'prot'], CHIPS = ['fz', 'veg', 'vegan', 'pork', 'micro'];
const dayName = (s, o = { weekday: 'long' }) => parse(s).toLocaleDateString(loc(), o);
const Cap = s => s[0].toUpperCase() + s.slice(1);
const sunday = () => { const d = now(); return addDays(d, (7 - parse(d).getDay()) % 7); };
const kind = p => p.three ? 'mi' : p.fz && !p.two;   // which layout of boxes.js
// A plan made before a rule became stricter, and not begun, is made again.
const holds = p => p.did?.length || p.ck?.length || unfold(p.list, p.n, kind(p)).meals.every(b => b.where);
export const saved = () => { const p = store.get('prep', null); return p?.list?.length && p.list.length === layout(p.n, kind(p)).flatMap(s => s.slice(1)).length && p.list.every(i => REC[i]) && holds(p) ? p : null; };
// Each dish of a session is cooked or not (`ck`: the lines of the plan). A session is done (`did`) once all of them are; before version 8 only `did` existed.
const isDone = (p, j, line) => p.did.includes(j) || !!p.ck?.includes(line);
const COLORS = ['#6FB4D2', '#8DD3AF', '#FFB0C4', '#F6A821', '#C9A6E0'];
export function prepCard() {
  const p = saved(), l = p ? p.list : [67, 75, 63, 71, 80];
  return `<a class="plan-card prep-card" href="#/cook/prep"><span class="boxrow">${l.slice(0, 3).map((i, j) => boxDish(i, COLORS[j])).join('')}</span><span><b>${x('title')}</b><span>${x('cardL')}</span></span></a>`;
}

const opts = p => ({ n: p.n, fz: kind(p), goal: p.goal, off: offSeason(), f: { veg: p.veg, vegan: p.vegan, pork: p.pork, k: p.micro ? 1 : 2 } });
// Without enough dishes that freeze, fall back on two sessions, then on three, rather than on an empty page.
function make(p) { p.two = p.three = false; p.did = []; p.ck = []; p.sh = {}; p.at = {}; let l = choose(opts(p)); if (!l && p.fz) { p.two = true; l = choose(opts(p)); } if (!l) { p.two = false; p.three = true; l = choose(opts(p)); } p.list = l || []; }

// A session cooked on another day than planned takes its boxes with it: the time between cooking and eating never grows.
function build(p) {
  const u = unfold(p.list, p.n, kind(p));
  u.sessions.forEach((s, j) => { const d = p.sh?.[j] || 0; s.day += d; s.dishes.forEach(z => z.boxes.forEach(b => { b.day += d; b.at = b.day * 2 + b.eve; })); });
  u.meals.sort((a, b) => a.at - b.at); return u;
}
export function prep(view) {
  const f = store.get('f', {}), old = saved();
  const p = { n: 5, fz: false, goal: 'even', d: sunday(), veg: !!f.veg, vegan: !!f.vegan, pork: !!f.pork, micro: f.k < 2, did: [], ck: [], ...(old || {}) };
  // A plan whose last box is behind us makes room for the next one.
  if (!old || addDays(p.d, 5 + Math.max(0, ...Object.values(p.sh || {}))) < night()) { p.d = sunday(); make(p); }
  // Once a dish is cooked, the settings leave: each of them would have thrown the plan away.
  const set = () => store.set('prep', p), begun = () => p.did.length || p.ck?.length;
  const render = () => {
    set();
    const { sessions, meals } = p.list.length ? build(p) : { sessions: [], meals: [] }, cost = meals.reduce((a, b) => a + REC[b.i].c, 0), avg = k => meals.reduce((a, b) => a + nut(b.i)[k], 0) / (meals.length || 1), noK = store.get('hidek', false);
    const line = [...new Set(meals.map(b => b.line))], color = b => COLORS[line.indexOf(b.line) % 5], boxes = meals.filter(b => b.where !== 'now').length;
    const days = [...new Set(meals.map(b => b.day))];
    // Cooked earlier in the day than planned: 48 hours end before the meal it was for. The page says it, it does not offer that meal.
    const soon = b => { const at = p.at?.[b.line] || !b.where && new Date(addDays(p.d, b.day - (b.slot >> 1) + (b.cooked >> 1)) + 'T19:00').getTime(), [by, m] = at && (!b.where || b.where === 'fridge') ? lastMeal(at + DAYS[kindOf(b.i)] * 864e5) : [], d = addDays(p.d, b.day); return by && (d > by || d === by && b.eve > m) ? x('early', x(m ? 'eveOf' : 'noonOf', dayName(by))) : ''; };
    const meal = b => { const r = REC[b.i]; return `<a class="meal" href="#/cook/${b.i}">${b.where === 'now' ? dish(b.i, false) : boxDish(b.i, color(b))}<span><small>${x(b.eve ? 'eve' : 'noon')}</small><b>${esc(L(r.n))}</b><small>${b.where === 'now' ? x('now') : soon(b) ? `<b class="k-dlc">${soon(b)}</b>` : `${x(b.where || 'fridge')}, ${x(coldBox(b.i) ? 'cold' : 'hot')}`}</small></span></a>`; };
    const session = (s, j) => { const date = addDays(p.d, s.day), did = s.dishes.every(d => isDone(p, j, d.line)); return `<section class="session${did ? ' did' : ''}"><h3>${Cap(dayName(date))}, ${x('about', minutes(s))}</h3>${s.dishes.length > 1 ? `<p>${x('order')}</p>` : ''}<ol>${[...s.dishes].sort((a, b) => REC[b.i].m - REC[a.i].m).map(d => `<li><a href="#/cook/${d.i}/x${d.slots.length}">${dish(d.i)}<span><b>${esc(L(REC[d.i].n))}</b><span class="meta">${d.slots.length === 1 ? x('x1') : x('x', d.slots.length)}, ${REC[d.i].m} min</span></span></a>${isDone(p, j, d.line) ? `<p class="hint">✓ ${x('did')}</p>` : `<div class="acts"><button class="btn sm" data-start="${d.line}" aria-label="${x('start')}${col()} ${esc(L(REC[d.i].n))}">${x('start')}</button><button class="link" data-swap="${d.line}" aria-label="${x('swap')}${col()} ${esc(L(REC[d.i].n))}">${x('swap')}</button></div>`}</li>`).join('')}</ol>
      ${did ? '' : `${s.dishes.length > 1 ? `<p class="muted">${x('startL')}</p>` : ''}<button class="link" data-cal="${j}">${x('cal')}</button>`}</section>`; };
    view.innerHTML = field(x('title'), x('lead'), boxDish(p.list[0] ?? 75, COLORS[0]), begun() ? '' : `<div class="opts"><div><h2 class="h3">${x('meals')}</h2>${seg('n', [['5', x('m5')], ['10', x('m10')]], String(p.n), x('meals'))}</div><div><h2 class="h3">${x('goal')}</h2>${seg('goal', GOALS.map(g => [g, x(g)]), p.goal, x('goal'))}</div></div>`)
        .replace('<h1>', `<a class="back" href="#/cook">${t('backCook')}</a><h1>`) + `<div class="in prep">
      ${begun() ? '' : `<div class="togs row"><label class="lab pday">${x('day')}<select id="pday">${Array.from({ length: 8 }, (_, j) => addDays(now(), j)).concat(p.d < now() ? [p.d] : []).sort().map(d => `<option value="${d}" ${d === p.d ? 'selected' : ''}>${dayName(d, { weekday: 'long', day: 'numeric', month: 'short' })}</option>`).join('')}</select></label>${CHIPS.map(k => `<label class="chip tg"><input type="checkbox" data-o="${k}" ${p[k] ? 'checked' : ''}>${x(k)}</label>`).join('')}</div>`}
      ${!p.list.length ? `<p class="empty">${x('few')}</p>` : `
      <div class="h2r sum"><p><span class="num">${euro(cost)}</span> ${x('sum', meals.length, euro(cost / meals.length))}</p><button class="btn ghost" id="again">${x(begun() ? 'anew' : 'again')}</button></div>
      <p><b>${x('cookOn', sessions.map(s => `${dayName(addDays(p.d, s.day))} (${minutes(s)} min)`).join(', '))}</b></p><p class="muted">${x('till')}</p>
      <p class="muted">${x('avg')}${col()} ${noK ? '' : `${num(Math.round(avg('k') / 10) * 10, 0)}\u00a0kcal, `}${num(avg('p'), 0)}\u00a0g ${L(['protein', 'de protéines'])}, ${num(avg('c'), 0)}\u00a0g ${L(['carbohydrates', 'de glucides'])}, ${num(avg('f'), 0)}\u00a0g ${L(['fat', 'de lipides'])}, ${num(avg('b'), 0)}\u00a0g ${L(['fibre', 'de fibres'])}.</p>
      ${p.two || p.three ? `<p class="note">${x(p.three ? 'three' : 'noFz')}</p>` : ''}
      <h2>${x('week')}</h2><ol class="days n${p.n}">${days.map(d => `<li><h3>${Cap(dayName(addDays(p.d, d)))}</h3>${meals.filter(b => b.day === d).map(meal).join('')}</li>`).join('')}</ol>
      <h2>${x('ses' + sessions.length)}</h2><div class="sessions">${sessions.map(session).join('')}</div>
      <div class="tip"><p>${x('boxes', boxes)}</p><p>${x('go')}</p>${srcLine(['guide', 'fridge'])}</div>
      <p class="read">${x(['whyF', 'why2', 'why3'][sessions.length - 1])} ${srcLine(['guide', 'conso', 'cereus'])}</p><details class="method"><summary>${x('rules')}</summary><div class="rules">${['cool', 'starch', 'left', 'reheat', ...(p.fz && !p.three ? ['freeze', 'thaw'] : [])].map(rule).join('')}</div></details>
      <div class="acts"><button class="btn" id="all">${x('shop')}</button>${goList()}</div>`}
      <p><b>${x('dinners')}</b> <a href="#/cook/plan">${x('dinnersL')}</a></p></div>`;
    view.querySelectorAll('[data-seg]').forEach(g => { g.onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = g.dataset.seg; if (k === 'n') p.n = +b.dataset.v; else p.goal = b.dataset.v; make(p); render(); $(`[data-seg=${k}] [aria-pressed=true]`).focus({ preventScroll: true }); }; });
    view.querySelectorAll('[data-o]').forEach(c => { c.onchange = () => { p[c.dataset.o] = c.checked; make(p); const y = scrollY; render(); scrollTo(0, y); $(`[data-o=${c.dataset.o}]`).focus({ preventScroll: true }); }; });
    if ($('#pday')) $('#pday').onchange = e => { p.d = e.target.value; const y = scrollY; render(); scrollTo(0, y); $('#pday').focus({ preventScroll: true }); };
    if (!p.list.length) return;
    $('#again').onclick = e => { const undo = begun() && snap('prep'); if (undo) p.d = sunday(); make(p); render(); if (undo) { scrollTo(0, 0); toast(x('anewD'), undo, !e.detail); } };
    view.querySelectorAll('[data-swap]').forEach(b => { b.onclick = () => { const j = +b.dataset.swap, l = choose({ ...opts(p), ban: p.list[j] }, Math.random, p.list.map((v, n) => n === j ? null : v)); if (!l) return toast(x('few')); p.list = l; const y = scrollY; render(); scrollTo(0, y); $(`[data-swap="${j}"]`).focus({ preventScroll: true }); }; });
    view.querySelectorAll('[data-start]').forEach(b => { b.onclick = () => start(+b.dataset.start); });
    view.querySelectorAll('[data-cal]').forEach(b => { b.onclick = () => { const s = sessions[+b.dataset.cal]; calendar(x('calT', s.dishes.map(d => L(REC[d.i].n)).join(', ')), new Date(addDays(p.d, s.day) + 'T18:00').getTime()); }; });
    $('#all').onclick = () => { const need = {}; meals.forEach(({ i }) => Object.keys(REC[i].q).forEach(k => { const [a, u] = buyQ(i, k), key = k + '|' + u; (need[key] ||= [k, [0, u]])[1][0] += a; })); addAll(Object.values(need)); };
  };
  render();
}
// One countdown for the session, from its first dish off the heat. The next dishes add their boxes to it; once it has rung or been put away, they start their own.
// today.js shows it, then puts each box where it belongs. A dish that is not cooked has no box.
function start(line, at = Date.now()) {
  const p = saved(); if (!p) return;
  p.did ||= []; p.ck ||= [];
  const j = build(p).sessions.findIndex(s => s.dishes.some(d => d.line === line));
  if (!build(p).sessions[j].dishes.some(d => isDone(p, j, d.line))) {
    const today = night(), late = daysBetween(addDays(p.d, layout(p.n, kind(p))[j][0] >> 1), today);
    if (late) { if (j || p.did.length || p.ck.length) p.sh = { ...p.sh, [j]: late }; else p.d = today; toast(x('moved')); }
  }
  const s = build(p).sessions[j], d = s.dishes.find(z => z.line === line);
  p.ck = [...new Set([...p.ck, line])]; p.at = { ...p.at, [line]: at }; if (s.dishes.every(z => isDone(p, j, z.line))) p.did = [...new Set([...p.did, j])];
  store.set('prep', p);
  const boxes = d.boxes.filter(b => b.where !== 'now').map(b => ({ i: b.i, t: L(REC[b.i].n), k: kindOf(b.i), at, on: addDays(p.d, b.day), eve: b.eve, ...(b.where === 'freezer' && { fz: 1 }) }));
  const l = pots(), same = l.find(z => z.boxes && z.s === j && Date.now() < Math.min(at, z.at) + 90 * 6e4);
  if (same) { same.boxes.push(...boxes); same.at = Math.min(at, same.at); } else l.push({ t: x('potN'), k: 'left', a: '', at, s: j, boxes });
  setPots(l); location.hash = '#/now';
}
// What is left to cook in tonight's session, once it has begun: [{ i, n portions }].
export function toCook() {
  const p = saved(); if (!p) return [];
  return build({ did: [], ...p }).sessions.flatMap((s, j) => { const l = s.dishes.filter(d => !isDone({ did: [], ...p }, j, d.line)); return l.length && l.length < s.dishes.length && addDays(p.d, s.day) === night() ? l.map(d => ({ i: d.i, n: d.slots.length })) : []; });
}
// From the last step of a recipe: its boxes join the countdown of its session.
export function potOf(i, at) {
  const p = saved(), d = p && build(p).sessions.flatMap((s, j) => s.dishes.map(z => ({ ...z, j }))).find(z => z.i === i && !isDone(p, z.j, z.line));
  if (d) start(d.line, at); else location.hash = '#/cook/prep';
}
