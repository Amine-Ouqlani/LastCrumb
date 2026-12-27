// The LastCrumb – my fridge: what is in it, until when, where to put it, and what to finish before leaving.
import { Z, I, R, REC } from './data.js';
import { kindOf } from './portion.js';
import { $, store, lang, L, esc, norm, t, col, srcLine, rule, toast, snap, land, seg, field, art, loc, sheet, head } from './ui.js';
import { ART } from './art.js';
import { D } from './food.js';
import { ymd, addDays, daysBetween, parse } from './nutri.js';

const X = {
  addT: ['Add something', 'Ajouter quelque chose'], until: ['To eat by', 'À manger au plus tard'], thawed: ['In the fridge now', 'Passé au frigo'], goneD: ['Removed', 'Retiré'],
  tripT: ['Going away?', 'Tu pars ?'], tripL: ['Give the day you come back: the app lists what will not wait for you.', 'Donne ton jour de retour : l’appli liste ce qui ne t’attendra pas.'],
  back: ['I’m back on', 'Je reviens le'], eat: ['Finish before you leave', 'À finir avant de partir'],
  rest: ['Not past its time before you’re back. Look again when you return:', 'Délai pas dépassé avant ton retour. À regarder de nouveau en rentrant :'], none: ['Nothing in your list runs out before then. Open the fridge for ten seconds to check what isn’t listed.', 'Rien dans ta liste n’expire d’ici là. Ouvre le frigo dix secondes pour ce qui n’y est pas noté.'],
  bad: ['Too late: throw away now', 'Délai dépassé : à jeter maintenant'],
  frzT: ['In the freezer', 'Au congélateur'], frzL: ['Take a box out the evening before, thaw it in the fridge and eat it the next day. Never refreeze it.', 'Sors la boîte la veille au soir, laisse-la décongeler au frigo et mange-la le lendemain. Ne la recongèle jamais.'], thaw: ['Move to the fridge', 'Passer au frigo'], gone: ['Remove', 'Retirer'], since: ['frozen on', 'congelé le'],
  guide: ['Our guide: {n}', 'Notre guide : {n}'], label: ['Give the date on the pack, or the days after opening.', 'Donne la date de l’emballage, ou les jours après ouverture.'], noDay: ['Our guide gives no number of days for it: put yours.', 'Notre guide ne donne pas de nombre de jours : mets le tien.'], made3: ['Did you cook it? Choose « 3 days: other leftovers ».', 'Tu l’as cuit toi-même ? Choisis « 3 jours : autres restes ».'],
  longer: ['Careful, our guide says {n} at most for this name.', 'Attention, notre guide dit {n} maximum pour ce nom.'], only3: ['This length only if you cooked it yourself.', 'Cette durée seulement si tu l’as cuit toi-même.'],
  askL: ['Look at the date on the label', 'Regarde la date de l’étiquette'], askB: ['Check the label', 'Voir l’étiquette'], askS: ['Label', 'Étiquette'], askG: ['Set the date', 'Mettre la date'], askT: ['{n}: how long?', '{n} : combien de temps ?'], askP: ['An older version gave it 3 days by itself. For a bought product, only the label knows.', 'Une ancienne version lui a donné 3 jours d’office. Pour un produit acheté, seule l’étiquette le sait.'], askOk: ['Save', 'Enregistrer'], still: ['Still good?', 'Encore bon ?'], ask3: ['I cooked it: 3 days', 'Je l’ai cuit : 3 jours'],
  pack: ['Date on the pack', 'Date sur l’emballage'], after: ['Days after opening, if written', 'Jours après ouverture, si c’est écrit'], opened: ['Opened on', 'Ouvert le'], from: ['Days counted from {n}.', 'Jours comptés à partir du {n}.'],
  over: ['This date has passed.', 'Cette date est passée.'], bin: ['Throw it away: the strict date has passed, even if it looks and smells fine.', 'À jeter : la date stricte est passée, même si l’aspect et l’odeur sont normaux.'], binO: ['Throw it away: the time after opening is over.', 'À jeter : le délai après ouverture est passé.'], notIn: ['not added', 'pas ajouté'], overB: ['Date passed', 'Date passée'],
  whoT: ['Cooked or bought?', 'Cuit ou acheté ?'], whoC: ['I cooked it', 'Je l’ai cuit'], whoB: ['Bought', 'Acheté'], who: ['The app does not know this name. Did you cook it, or buy it?', 'L’appli ne connaît pas ce nom. Tu l’as cuit, ou acheté ?'],
  kinds: ['Rice, pasta, soup or mash in it? Choose « 48\u00a0h ». Raw eggs? « 24\u00a0h ».', 'Avec du riz, des pâtes, de la soupe ou de la purée ? Choisis « 48\u00a0h ». Des œufs crus ? « 24\u00a0h ».'],
  empty: ['Your list is empty. Add what is in your fridge first.', 'Ta liste est vide. Ajoute d’abord ce qu’il y a dans ton frigo.'],
};
const x = (k, n) => L(X[k]).replace('{n}', n);
let back = '';
function trip(rows) {
  const el = $('#trip'), today = ymd(new Date());
  const li = r => `<li>${art(r.a)}<span class="nm"><b>${esc(r.t)}</b><span class="muted">${r.ask ? x('askL') : `${t('eatBy')} ${fmt(r.by)}`}</span></span></li>`;
  const bad = rows.filter(r => !r.ask && r.by < today), go = rows.filter(r => r.ask || r.by >= today && r.by < back), stay = rows.filter(r => !r.ask && r.by >= back);
  el.innerHTML = `<h2>${x('tripT')}</h2><p>${x('tripL')}</p><label class="lab">${x('back')}<input type="date" id="tb" min="${addDays(today, 1)}" value="${back}"></label>
    ${!back ? '' : !rows.length ? `<p class="hint">${x('empty')}</p>` : `${bad.length ? `<h3>${x('bad')}</h3><ul class="items">${bad.map(li).join('')}</ul>` : ''}${go.length ? `<h3>${x('eat')}</h3><ul class="items">${go.map(li).join('')}</ul>` : `<p class="hint">${x('none')}</p>`}${stay.length ? `<p class="muted">${x('rest')} ${stay.map(r => esc(r.t)).join(', ')}.</p>` : ''}`}`;
  $('#tb').onchange = e => { back = e.target.value; trip(rows); };
}

// ---------- My fridge: map + tracker ----------
export const TYPES = { left: [3, 'tLeft'], starch: [2, 'tStarch'], egg: [1, 'tEgg'], open: [0, 'tOpen'] };
export const guess = name => {
  const ws = norm(name).split(/[^a-z]+/).filter(w => w.length > 2);
  const hit = list => list.find(x => ws.some(w => norm(x.n.join(' ') + ' ' + x.k).split(/[^a-z]+/).includes(w)));
  return (hit(I) || hit(Object.values(D)) || { a: 'pot' }).a;
};
// What a name says about the time it keeps. One source: the answers of « Still good? » (I). 48 h, 24 h or 3 days there is the same here;
// a date on the pack, or no number of days at all, is « see the label »: no date is made up. When a name fits several answers, the strictest wins.
const SAYS = { '48 h': 'starch', '24 h': 'egg', '3 days': 'left', '2 h': 'left' };
const LINK = /^(les|des|aux|une|sur|avec|pour|dans|and|the|with|from|for|reste|restant|leftover|part|portion|maison|homemade|fait|faite|made|half|demi|moitie|cuit|cuite|cooked)$/;
const one = w => /^(pates?|couscous)$/.test(w) ? w : w.replace(/oes$/, 'o').replace(/(?<=..)[sx]$/, '');   // « pate » is not « pates »
const raw = s => norm(s).replace(/pommes? de terre/g, 'potato').split(/[^a-z]+/).filter(w => w.length > 2).map(one);
const GUIDE = I.map(it => ({ it, w: new Set(raw(it.n.join(' ') + ' ' + it.k).filter(w => !LINK.test(w))), kind: SAYS[it.b[0]] || 'open' }));
const EGGY = /^(mayo|mayonnaise|aioli|mousse|tiramisu)$/, RAW = /^(cru|crue|raw|sec|seche|dry|uncooked|sushi|sashimi|maki|ceviche|carpaccio|tartare)$/;
const STARCHY = /^(riz|rice|risotto|paella|pilaf|biryani|pates|pasta|spaghetti|macaroni|mac|penne|tagliatelle|coquillette|farfalle|fusilli|nouille|noodle|ramen|vermicelle|lasagne|lasagna|ravioli|gnocchi|cannelloni|carbo|carbonara|bolo|bolognaise|bolognese|soupe|soup|veloute|potage|bouillon|broth|minestrone|gaspacho|gazpacho|puree|mash|mashed|potato|parmentier|polenta|semoule|couscous|boulgour|bulgur|taboule|tabbouleh|quinoa)$/;
// Bought as it is, or cooked by you: these words settle it. « Poulet au curry » is a dish, « saumon fumé » and « yaourt aux fruits » are not.
const PACK = /^(surgelee?|congelee?|frozen|conserve|bocal|jar|pesto|brique|bouteille|sachet|bagged|entamee?|ouverte?|opened|preparee?|traiteur|ready|pate)$/, HEAT = /^(cuit|cuite|cooked|roti|rotie|roast|roasted|grille|grillee|grilled|saute|sautee|poele|poelee|fried|braise|braisee|bouilli|boiled)$/;
const DISH = /^(curry|chili|chilli|ragout|stew|gratin|quiche|tarte|pie|pizza|kebab|taco|takeaway|ratatouille|bourguignon|blanquette|cassoulet|tajine|tagine|yassa|mafe|colombo|rougail|dahl|dal|moussaka|tartiflette|hachi|aligot|omelette|frittata|crepe|pancake|croque|wok|casserole|cocotte|fajita|burrito|quesadilla|enchilada|goulash|keema|tikka|masala|teriyaki|satay|basquaise|piperade|shakshuka|chakchouka|menemen|kefta|keftas|boulette|meatball|gateau|cake|crumble|clafouti|farci|farcie|stuffed|frite|frie|brouille|scrambled|loubia|harira|feijoada|jollof)$/, BATTER = /pate a (crepe|pancake|gaufre)|batter/, TILE = /plat cuit|cooked dish/;
// A double letter left out or added is the same word: « mayonaise », « carrote ». No other spelling is guessed.
const list = rx => rx.source.slice(2, -2).split('|').flatMap(w => w.includes('?') ? [w.replace(/.\?/, ''), w.replace('?', '')] : w), flat = w => w.replace(/(.)\1/g, '$1');
const KNOWN = new Set([...[EGGY, RAW, STARCHY, PACK, HEAT, DISH, LINK].flatMap(list), ...GUIDE.flatMap(g => [...g.w])]), FLAT = new Map([...KNOWN].filter(w => w.length > 3).map(w => [flat(w), w]));
const words = s => raw(s).map(w => KNOWN.has(w) ? w : w.length > 3 && FLAT.get(flat(w)) || w);
const EGG = I.find(it => it.a === 'shell'), HARD = /^(dur|dure|hard)$/;
const NAMES = new Map(REC.flatMap((r, i) => r.n.map(n => [norm(n), i])));
const hits = ws => GUIDE.map(g => ({ ...g, s: ws.filter(w => g.w.has(w)).length })).filter(g => g.s).sort((a, b) => b.s - a.s);
// '' when the name is not known for sure: then nothing is chosen, the student says « cooked » or « bought ».
export const kindName = name => {
  if (!name.trim()) return 'left';
  const all = words(name), ws = all.filter(w => !LINK.test(w)), has = rx => all.some(w => rx.test(w)), own = NAMES.get(norm(name).trim());
  if (own !== undefined) return kindOf(own);
  if (has(EGGY) || BATTER.test(norm(name))) return 'egg';
  if (has(RAW)) return 'open';
  if (has(STARCHY)) return 'starch';
  if (has(PACK)) return 'open';
  if (has(DISH) || TILE.test(norm(name))) return 'left';
  if (!ws.length && has(/^(reste|leftover)$/)) return 'left';
  const h = hits(ws.filter(w => !HARD.test(w))), open = h.filter(g => g.kind !== 'left'), left = h.filter(g => g.kind === 'left');
  const sure = ws.every(w => HEAT.test(w) || left.some(g => g.w.has(w)));   // « sauce tomate », not « sauce barbecue »
  if (!open.length) return left.length && sure ? 'left' : '';
  // Cooked at home: meat, fish, vegetables and dry lentils become a dish, and so do hard-boiled eggs. Ham, prawns and dairy products are sold « cooked ».
  if ((has(HEAT) || has(HARD)) && open.every(({ it, kind }) => it === EGG || kind === 'egg' ? has(/^(oeuf|egg)$/) : !has(HARD) && ( it.c === 'veg' || ['pack', 'tofu'].includes(it.a) || (it.c === 'meat' && it.w === 'no')))) return 'left';
  if (/\b(maison|homemade)\b/.test(norm(name)) && h.some(({ it }) => it.r.includes('left'))) return 'left';
  return (left[0]?.s || 0) <= open[0].s ? 'open' : sure ? 'left' : '';
};
// Which date is printed on it: strict (dlc), flexible (ddm), or « the wording on the pack decides » (check) when the guide does not say, or says both.
// « Flexible » is the only answer that lets you eat after the date: it takes a clear word, and nothing else in the name. Fresh pasta, fresh tuna and « petits suisses » are not that.
const LONG = /^(conserve|canned|surgele|congele|frozen)/, FLEX = /^(oeuf|egg|lentille|lentil|chiche|chickpea|mais|pates|riz|semoule|farine|flour|conserve|canned|surgele|congele|frozen)$/;
const dateOf = name => {
  const all = words(name), ws = all.filter(w => !LINK.test(w)), bare = ws.filter(w => !RAW.test(w)), d = printed(all, ws);
  return d !== 'dlc' && bare.length && printed(all, bare) === 'dlc' ? 'dlc' : d;   // « jambon cru » is ham first
};
const printed = (all, ws) => {
  const h = hits(ws).filter(g => g.kind === 'open'), l = h.filter(g => g.s === h[0].s), d = l[0]?.it.d;
  if (!d || l.some(g => g.it.d !== d) || d === 'dlc' && all.some(w => LONG.test(w))) return 'check';
  return d !== 'ddm' || ws.some(w => FLEX.test(w)) && ws.every(w => l[0].w.has(w)) && !all.some(w => /^(cuit|cuite|cooked)$/.test(w)) ? d : 'check';
};
// What the guide says of a name, to show next to the form: only when one answer fits every word of it. In doubt, null: another food is never quoted.
// « Lait cru » is not the raw-milk cheese, « jambon cru » is not raw chicken, « thon » may be fresh.
const says = name => {
  if (/sushi/i.test(name)) return L(I.find(it => it.k.includes('sushi')).f);
  const ws = words(name).filter(w => !LINK.test(w)), title = (g, all) => g.it.n.some(n => { const l = words(n).filter(w => !LINK.test(w)); return l.every(w => ws.includes(w)) && (!all || l.length === ws.length); });
  const fit = ws.some(w => !RAW.test(w) && !/^(frais|fraiche|fresh)$/.test(w)) ? GUIDE.filter(g => ws.every(w => g.w.has(w))) : [], g = fit.length < 2 ? fit[0] : fit.find(g => title(g, 1)), h = hits(ws).filter(g => g.kind === 'open');
  if (!g || g.kind !== 'open' || h.some(o => o.it !== g.it && title(o))) return h.length && h.every(o => !o.it.d) ? '' : null;
  return !g.it.d ? '' : g.it.d === 'ddm' && dateOf(name) !== 'ddm' ? null : `${L(g.it.b)}${g.it.n.some(n => words(n).some(w => !LINK.test(w) && ws.includes(w))) ? ` (${L(g.it.n)})` : ''}`;   // salmon: « strict date », without the name of another food
};
// A bought product: the date on the pack, the days after opening, or both. The nearest wins. « d » and « n » are saved as before.
// past: '' still good, 'bin' strict date or time after opening over, 'read' the guide explains (flexible date, or one the wording decides).
function limit(name, pack, days, opened) {
  const today = ymd(new Date()), p = pack >= '2000' ? pack : '', o = days >= 1 && days <= 60 && opened ? addDays(opened, days) : '', by = [p, o].filter(Boolean).sort()[0];
  if (!by) return null;
  const from = o ? opened : today, k = dateOf(name), egg = k === 'ddm' && hits(words(name)).find(g => g.kind === 'open').it === EGG, past = by >= today ? '' : o && o < today || k === 'dlc' ? 'bin' : 'read';
  return { by, d: from, n: daysBetween(from, by), past, soft: !o && k !== 'dlc' && !egg, say: !past ? '' : past === 'bin' ? x(o && o < today ? 'binO' : 'bin') : `${x('over')} ${egg ? `${x('guide', L(EGG.f))}.` : L(R[k].x)}` };
}
const packFields = id => `<label>${x('pack')}<input type="date" id="${id}p"></label><label>${x('after')}<input type="number" id="${id}x" min="1" max="60" inputmode="numeric"></label>`;
// « I cooked it », for a name the app does not know: three days, or less when a long word is one letter away from a 48 h or 24 h one (« spagetti », « rizotto »).
const near = (a, b) => { if (a[0] !== b[0] || Math.abs(a.length - b.length) > 1) return false; let i = 0, j = 0; while (i < a.length && a[i] === b[i]) i++; while (j < Math.min(a.length, b.length) - i && a.at(-1 - j) === b.at(-1 - j)) j++; return Math.max(a.length, b.length) - i - j <= 1; };
const like = name => ['egg', 'starch'].find((k, i) => words(name).some(w => w.length > 5 && list([EGGY, STARCHY][i]).some(z => z.length > 5 && near(flat(w), flat(z))))) || 'left';
// The strictest of two kinds. « See the label » has no number: it never shortens a dish that was cooked.
export const strict = (k, name) => { const n = kindName(name) || like(name); return k === 'open' || n === 'open' || TYPES[n][0] >= TYPES[k][0] ? k : n; };
export const NAME = 80;   // the longest name of a dish: none of our recipes is cut (tested)
// Dishes cooling down. One object when there is one (as before version 8), a list when there are several: each keeps its own countdown.
export const pots = () => [store.get('pot', null)].flat().filter(p => p?.at);
export const setPots = l => l.length ? store.set('pot', l.length > 1 ? l : l[0]) : store.del('pot');
// « ok »: the student chose the time, or cooked it. Without that, what an older version saved follows the name: rice goes back to 48 hours, mayonnaise to 24,
// and ham, which got three days by itself, has no date any more: it asks for the label (« ask »). Its old date only stays as the day it is thrown away.
const nights = r => r.ok || r.box || r.k === 'open' ? r.n : Math.min(r.n, TYPES[strict(r.k, r.t)][0]);
const asks = r => r.k === 'left' && !r.ok && !r.box && kindName(r.t) === 'open';
// « soft »: a flexible date, or one the wording decides. Once it has passed the app does not say « throw away », it shows the guide (ask 2).
// When only the wording decides, « eaten » is not offered either (no): the date may be the strict one.
export const tracked = () => store.get('track', []).map((x, i) => { const by = addDays(x.d, nights(x)); return { ...x, i, by, a: x.a || guess(x.t), ...(asks(x) && by >= ymd(new Date()) ? { ask: 1 } : x.soft && by < ymd(new Date()) ? { ask: 2, no: dateOf(x.t) !== 'ddm' } : {}) }; }).sort(urgent);
// The only order of urgency, for every list, shelf and title: throw away, tonight, date passed to check, no date yet (unless the guide says flexible), tomorrow, then by date.
export const level = r => { const n = daysBetween(ymd(new Date()), r.by); return r.ask > 1 ? 2 : r.ask && dateOf(r.t) !== 'ddm' ? 3 : r.ask ? 5 : n < 0 ? 0 : n < 2 ? [1, 4][n] : 5; };
export const urgent = (a, b) => level(a) - level(b) || (a.by < b.by ? -1 : a.by > b.by ? 1 : 0);
export const left = r => { const n = daysBetween(ymd(new Date()), r.by); return r.ask ? [x('askB'), 'k-soon', x('askS'), r.no ? -1 : 9] : n < 0 ? [t('toss'), 'k-dlc', L(['Bin it', 'À jeter']), n] : n === 0 ? [L(['Tonight', 'Ce soir']), 'k-dlc', L(['Tonight', 'Ce soir']), n] : n === 1 ? [t('tomorrow'), 'k-soon', t('tomorrow'), n] : n > 60 ? [far(n), 'k-ok', far(n), n] : [t('inDays', n), 'k-ok', t('inDays', n), n]; };
const far = n => L([`${Math.round(n / 30)} months`, `${Math.round(n / 30)} mois`]);
export const track = (name, k, d, n, a, more) => { const l = store.get('track', []); l.push({ t: name.slice(0, NAME), k, d, n: n || TYPES[k][0], ...(a && { a }), ...more }); store.set('track', l); };
// Boxes in the freezer wait there without a limit of ours. Out, they thaw in the fridge and are eaten the next day.
export const frozen = () => store.get('frz', []).map((r, i) => ({ ...r, i }));
export const thaw = i => { const l = store.get('frz', []), [r] = l.splice(i, 1); if (!r) return; store.set('frz', l); const d = ymd(new Date()); track(r.t, 'left', d, 1, r.a, { rec: r.rec, box: 1, on: addDays(d, 1), eve: r.eve }); };
const unfreeze = i => { const l = store.get('frz', []); l.splice(i, 1); store.set('frz', l); };
export const out = (i, key) => { const l = store.get('track', []); l.splice(i, 1); store.set('track', l); const s = store.get('saved', { e: 0, t: 0 }); s[key]++; store.set('saved', s); };
const fmt = s => parse(s).toLocaleDateString(loc(), daysBetween(ymd(new Date()), s) > 180 ? { day: 'numeric', month: 'short', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' });
const day = s => fmt(s).replace(/\.$/, '');   // before a full stop
const at = (k, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64">${ART[k]}</svg>`;
export function fridge(view, zoneArg) {
  let cold = store.get('cold', '?'), zone = Z[zoneArg] ? zoneArg : 'cold';
  const render = () => {
    const today = ymd(new Date());
    const rows = tracked(), fz = frozen();
    const shelf = pos => cold === pos ? 'cold' : 'mid';
    const lab = pos => cold === pos ? L(Z.cold.n).split(' (')[0] : L([pos === 'top' ? 'Top shelf' : 'Bottom shelf', pos === 'top' ? 'Étagère du haut' : 'Étagère du bas']) + (cold === '?' ? (lang === 'fr' ? '\u00a0?' : '?') : '');
    const shelves = [['frz', 16, 66, L(Z.frz.n) + ' ★', ['frost', 'bread']], [shelf('top'), 90, 82, lab('top'), cold === 'top' ? ['chicken', 'fish', 'ham'] : ['yogurt', 'cheese']],
      ['mid', 180, 82, L(Z.mid.n), ['pot', 'cheese', 'yogurt']], [shelf('bottom'), 270, 82, lab('bottom'), cold === 'bottom' ? ['chicken', 'fish', 'ham'] : ['stew', 'butter']], ['crisp', 360, 64, L(Z.crisp.n), ['carrot', 'veg', 'salad']]];
    // Opened fresh products belong in the coldest zone: off the map while we don't know where it is.
    const open = rows.filter(r => r.k === 'open').slice(0, 3), home = rows.filter(r => r.k !== 'open').slice(0, 3);
    const onShelf = (id, s) => id === 'cold' ? open : s === 2 ? home : [];
    const svg = `<svg class="fr" viewBox="0 0 330 446" role="group" aria-label="${esc(t('mapT'))}"><rect x="30" y="430" width="40" height="16" rx="4" fill="#2B1238"/><rect x="258" y="430" width="40" height="16" rx="4" fill="#2B1238"/><rect width="330" height="438" rx="28" fill="#fff"/>
      ${shelves.map(([id, y, h, n, a], s) => `<g class="z${id === zone ? ' on' : ''}" data-z="${id}" tabindex="0" role="button" aria-label="${esc(n)}"><rect class="zb" x="16" y="${y}" width="212" height="${h}" rx="10"/><text x="26" y="${y + 18}">${esc(n)}</text>
        ${onShelf(id, s).length ? onShelf(id, s).map((r, i) => { const [, k, b] = left(r); return at(r.a, 35 + i * 69, y + 22, 40) + `<g class="bdg ${k}"><rect x="${22 + i * 69}" y="${y + 61}" width="66" height="18" rx="9"/><text x="${55 + i * 69}" y="${y + 74}" text-anchor="middle">${b}</text></g>`; }).join('') : a.map((k, i) => at(k, 28 + i * 64, y + (h > 70 ? 28 : 21), h > 70 ? 50 : 42)).join('')}</g>`).join('')}
      <g class="z${zone === 'door' ? ' on' : ''}" data-z="door" tabindex="0" role="button" aria-label="${esc(L(Z.door.n))}"><rect class="zb" x="238" y="16" width="76" height="408" rx="10"/><text x="276" y="36" text-anchor="middle">${esc(L(Z.door.n).split(' (')[0])}</text>${['shell', 'butter', 'milk', 'juice'].map((k, i) => at(k, 250, 58 + i * 92, 54)).join('')}</g></svg>`;
    const sv = store.get('saved', { e: 0, t: 0 });
    const map = field(t('mapT'), t('mapL'), svg, `<div class="zone" aria-live="polite"><h3>${esc(L(Z[zone].n))}</h3><p>${esc(L(Z[zone].d))}</p>${zone === 'cold' && cold === '?' ? `<p>${t('coldNote')}</p>` : ''}</div>
        <div class="coldq"><h3>${t('coldQ')}</h3>${seg('cold', [['top', t('top')], ['bottom', t('bottom')], ['?', t('dunno')]], cold, t('coldQ'))}<p class="fine">${t('coldL')}</p></div>`, 'f-fridge').replace('<h1>', '<h2>').replace('</h1>', '</h2>');
    view.innerHTML = field(t('fridgeT'), t('trackL'), art('milk'), sv.e + sv.t ? `<p class="score"><b class="num">${t('savedN', sv.e)}</b><br>${t('tossN', sv.t)}</p>` : '') + `
      <div class="in"><h2 id="listT">${t('trackT')}</h2>
        ${rows.length ? `<ul class="items">${rows.map(r => { const [s, k] = left(r); return `<li>${art(r.a)}<span class="nm"><b>${esc(r.t)}</b>${r.ask ? `<button class="link askb" data-ask="${r.i}">${x(r.ask > 1 ? 'overB' : 'askG')}</button>` : `<span class="muted">${t('eatBy')} ${fmt(r.by)}</span>`}</span>
          <span class="left ${k}">${r.ask ? left(r)[2] : s}</span><span class="two-b">${left(r)[3] < 0 ? '' : `<button class="btn sm" data-e="${r.i}">${t('ate')}</button>`}<button class="btn sm ghost" data-t="${r.i}">${t('threw')}</button></span></li>`; }).join('')}</ul>` : `<p class="empty">${t('emptyTrack')}</p>`}
        ${fz.length ? `<h2>${x('frzT')}</h2><p>${x('frzL')}</p><ul class="items">${fz.map(r => `<li>${art(r.a || 'pot')}<span class="nm"><b>${esc(r.t)}</b><span class="muted">${x('since')} ${fmt(r.d)}</span></span><span class="two-b"><button class="btn sm" data-thaw="${r.i}">${x('thaw')}</button><button class="btn sm ghost" data-gone="${r.i}">${x('gone')}</button></span></li>`).join('')}</ul>${srcLine(['guide'])}` : ''}
        <form class="form addf" id="add"><h3>${x('addT')}</h3>
          <label>${t('what')}<input id="tn" required maxlength="${NAME}" placeholder="${esc(t('ex'))}"></label>
          <div class="lab" id="who" role="group" aria-labelledby="whoT" hidden><span id="whoT">${x('whoT')}</span><div class="who"><button type="button" class="btn ghost" data-who="left">${x('whoC')}</button><button type="button" class="btn ghost" data-who="open">${x('whoB')}</button></div></div>
          <label>${t('type')}<select id="tt">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${t(v[1])}</option>`).join('')}</select></label>
          ${packFields('t')}<label><span id="tdn">${t('made')}</span><input type="date" id="td" value="${today}" max="${today}" required></label>
          <button class="btn">${t('add')}</button><p class="keepd" id="th" aria-live="polite"></p></form>
        <section class="trip plain" id="trip"></section></div>
      ${map}<div class="in">${zone === 'frz' ? `<div class="rules">${rule('freeze')}</div>` : ''}
        <h2>${t('care')}</h2><ul class="care">${['care1', 'care2', 'care3', 'care4'].map(k => `<li>${t(k)}</li>`).join('')}</ul>${srcLine(['guide', 'fridge'])}</div>`;
    trip(rows);
    // The type follows the name until the student picks one. The date to eat it by is written before adding. A choice is kept while its name is being typed, not for another name.
    // A name the app does not know has no type: two buttons take the place of the list, and nothing can be added before one is tapped.
    let mine = '', whose = '', wait; const form = $('#add'), akin = (a, b) => a.startsWith(b) || b.startsWith(a);
    // A bought product: the date on the pack first. « Opened on » only shows once there is a number of days to count from it.
    const lim = () => { const k = $('#tt').value, d = $('#td').value; return !k ? null : k === 'open' ? limit($('#tn').value, $('#tp').value, Math.round(+$('#tx').value), d) : d && { by: addDays(d, TYPES[k][0]), d, n: TYPES[k][0], past: '' }; };
    const hint = typing => {
      clearTimeout(wait); const n = $('#tn').value.trim(), low = norm(n), rule = kindName(n), g = says(n);
      if (!akin(low, whose)) mine = whose = ''; else if (mine && low.length > whose.length) whose = low;
      if (mine !== 'sel') $('#tt').value = rule || (mine === 'left' ? like(n) : mine);
      const ask = !$('#tt').value; if (ask && typing) { wait = setTimeout(() => form.isConnected && hint(), 500); $('#th').textContent = ''; return; }   // not at every letter
      $('#who').hidden = !ask; $('#tt').parentNode.hidden = ask;
      const open = $('#tt').value === 'open', raw = words(n).some(w => RAW.test(w) || /^(avocat|avocado)$/.test(w)), max = TYPES[rule]?.[0] || 0, show = !open || !!$('#tx').value;
      for (const s of ['#tp', '#tx']) { $(s).disabled = !open; $(s).parentNode.hidden = !open; }
      $('#td').disabled = $('#td').parentNode.hidden = !show; $('#tdn').textContent = open ? x('opened') : t('made');
      const l = lim(); $('#tp').setCustomValidity(open && !l && !$('#tx').value ? x('label') : '');
      $('#th').innerHTML = !n ? '' : ask ? `<b>${x('who')}</b>` : [l?.past ? `<b class="${l.past === 'bin' ? 'k-dlc' : ''}">${l.say}</b>` : l ? `${x('until')} <b>${day(l.by)}</b>.` : '',
        rule === 'open' && !(open && l) ? g ? `<b>${x('guide', esc(g.replace(/\.$/, '')))}.</b>` : g === '' ? `<b>${x('noDay')}</b>` : '' : '', mine === 'left' && $('#tt').value === 'left' && !rule ? x('kinds') : '', open && !l ? `${g === '' ? '' : x('label')} ${rule === 'open' && !raw ? x('made3') : ''}` : '',
        !open && rule === 'open' ? x('only3') : '', l && !l.past && max && max < 3 && l.n > max ? `<b class="k-dlc">${x('longer', max === 1 ? '24 h' : '48 h')}</b>` : ''].filter(Boolean).join(' ');
      return l;
    };
    hint();
    const own = k => { mine = k; whose = norm($('#tn').value.trim()); };
    $('#add').oninput = e => { if (e.target.id === 'tt') own('sel'); hint(e.target.id === 'tn'); }; $('#tn').onchange = () => hint();
    view.querySelectorAll('[data-who]').forEach(b => b.onclick = () => { own(b.dataset.who); hint(); $(mine === 'open' ? '#tp' : '#tt').focus(); });
    $('#add').onsubmit = e => {
      e.preventDefault();
      const name = $('#tn').value.trim(); if (!name) return;
      const l = hint(), k = $('#tt').value; if (!k) return $('[data-who]').focus(); if (!l) return $('#tp').focus();
      if (l.past) { $('#tp').focus(); return toast(`${name}${col()} ${l.past === 'bin' ? t('toss') : x('notIn')}`); }
      const undo = snap('track'); track(name, k, l.d, l.n, '', k !== 'open' ? mine ? { ok: 1 } : {} : l.soft ? { soft: 1 } : {}); render(); land('#tn'); toast(`${name}${col()} ${t('eatBy')} ${fmt(l.by)}`, undo);
    };
    // Saved by an older version with a date of its own: the pack decides, or you cooked it. A flexible date that has passed: what the guide says.
    view.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => {
      const i = +b.dataset.ask, r = rows.find(r => r.i === i);
      if (r.ask > 1) { store.set('q', r.t); return sheet(`${head(esc(r.t))}<p>${limit(r.t, r.by).say}</p><div class="acts"><a class="btn ghost" data-close href="#/check">${x('still')}</a></div>`, 'low'); }
      const d = sheet(`${head(x('askT', esc(r.t)))}<p>${x('askP')}</p><form class="form">${packFields('a')}<button class="btn">${x('askOk')}</button></form><p class="keepd" id="ah" aria-live="polite">${x('from', day(r.d))}</p><div class="acts a3"><button class="btn ghost" id="a3">${x('ask3')}</button></div>`, 'low');
      const set = (o, by) => { const l = store.get('track', []), undo = snap('track'); Object.assign(l[i], o); store.set('track', l); d.close(); d.remove(); render(); land('#listT'); toast(by < today ? `${r.t}${col()} ${t('toss')}` : `${r.t}${col()} ${t('eatBy')} ${fmt(by)}`, undo); };
      const see = () => { const l = limit(r.t, $('#ap').value, Math.round(+$('#ax').value), r.d); $('#ap').setCustomValidity(l || $('#ax').value ? '' : x('label')); $('#ah').innerHTML = !l ? x('from', day(r.d)) : l.past ? `<b class="${l.past === 'bin' ? 'k-dlc' : ''}">${l.say}</b>` : `${x('until')} <b>${day(l.by)}</b>.`; return l; };
      see(); d.querySelector('form').oninput = see;
      d.querySelector('form').onsubmit = e => { e.preventDefault(); const l = see(); if (!l || l.past === 'read') return $('#ap').focus(); set({ k: 'open', d: r.d, n: daysBetween(r.d, l.by), ok: 1, ...(l.soft && { soft: 1 }) }, l.by); };
      $('#a3').onclick = () => set({ k: 'left', n: 3, ok: 1 }, addDays(r.d, 3));
    });
    // Every tap that removes something can be undone for a few seconds.
    const act = (key, f, msg) => view.querySelectorAll(`[data-${key}]`).forEach(b => b.onclick = e => { const i = +b.dataset[key], n = (key === 'thaw' || key === 'gone' ? fz : rows).find(r => r.i === i)?.t, undo = snap('track', 'saved', 'frz'); f(i); render(); land('#listT'); toast(`${msg}${col()} ${n}`, undo, !e.detail); });
    act('e', i => out(i, 'e'), t('ate')); act('t', i => out(i, 't'), t('threw')); act('thaw', thaw, x('thawed')); act('gone', unfreeze, x('goneD'));
    $('[data-seg=cold]').onclick = e => { const b = e.target.closest('button'); if (b) { cold = b.dataset.v; store.set('cold', cold); render(); } };
    const fr = $('.fr'), pick = e => { const g = e.target.closest('.z'); if (g) { const i = [...fr.querySelectorAll('.z')].indexOf(g); zone = g.dataset.z; render(); view.querySelectorAll('.fr .z')[i].focus({ preventScroll: true }); } };
    fr.onclick = pick; fr.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } };
  };
  render();
}
