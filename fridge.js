// The LastCrumb – my fridge: what is in it, until when, where to put it, and what to finish before leaving.
import { Z, I, R, REC } from './data.js';
import { kindOf } from './portion.js';
import { $, store, lang, L, esc, norm, t, col, srcLine, rule, toast, snap, land, seg, field, art, loc, sheet, head, hhmm, page, calendar, both } from './ui.js';
import { ART } from './art.js';
import { D } from './food.js';
import { ymd, addDays, daysBetween, parse } from './nutri.js';

const X = {
  tapT: ['Cooked today? One tap is enough:', 'Cuit aujourd’hui ? Un appui suffit :'], monT: ['Your leftovers, month by month', 'Tes restes, mois par mois'], monM: ['Month', 'Mois'], monTop: ['What you throw away most: {n}. Cook a little less of it, or freeze it the same evening in a ★★★★ freezer.', 'Ce que tu jettes le plus : {n}. Cuisines-en un peu moins, ou congèle-le le soir même dans un congélateur ★★★★.'], monL: ['Counted on this phone only, from what you tap in the list.', 'Compté seulement sur ce téléphone, à partir de ce que tu touches dans la liste.'],
  addT: ['Add something', 'Ajouter quelque chose'], until: ['To eat by', 'À manger au plus tard'], thawed: ['In the fridge now', 'Passé au frigo'], goneD: ['Removed', 'Retiré'],
  tripT: ['Going away?', 'Tu pars ?'], tripL: ['Give the day you come back: the app lists what will not wait for you.', 'Donne ton jour de retour : l’appli liste ce qui ne t’attendra pas.'],
  back: ['I’m back on', 'Je reviens le'], eat: ['Finish before you leave', 'À finir avant de partir'],
  rest: ['Not past its time before you’re back. Look again when you return:', 'Délai pas dépassé avant ton retour. À regarder de nouveau en rentrant :'], none: ['Nothing in your list runs out before then. Open the fridge for ten seconds to check what isn’t listed.', 'Rien dans ta liste n’expire d’ici là. Ouvre le frigo dix secondes pour ce qui n’y est pas noté.'],
  bad: ['Too late: throw away now', 'Délai dépassé : à jeter maintenant'],
  frzT: ['In the freezer', 'Au congélateur'], frzL: ['Take a box out the evening before, thaw it in the fridge and eat it the next day. Never refreeze it.', 'Sors la boîte la veille au soir, laisse-la décongeler au frigo et mange-la le lendemain. Ne la recongèle jamais.'], thaw: ['Move to the fridge', 'Passer au frigo'], gone: ['Remove', 'Retirer'], since: ['frozen on', 'congelé le'],
  guide: ['Our guide: {n}', 'Notre guide : {n}'], label: ['Give the date on the pack, or the days after opening.', 'Donne la date de l’emballage, ou les jours après ouverture.'], can2: ['Opened can with nothing written: 2.', 'Conserve ouverte sans indication : 2.'],
  loose: ['Bought loose, with no date? {n} Put that day as the date.', 'Acheté à la coupe, sans date ? {n} Mets ce jour-là comme date.'], noPack: ['With no date on the pack, our guide says {n} at most.', 'Sans date sur l’emballage, notre guide dit {n} au plus.'], sameD: ['the same day', 'le jour même'], noDay: ['Our guide gives no number of days for it: put yours.', 'Notre guide ne donne pas de nombre de jours : mets le tien.'], made3: ['Did you cook it? Choose « 3 days: other leftovers ».', 'Tu l’as cuit toi-même ? Choisis « 3 jours : autres restes ».'],
  longer: ['Careful, our guide says {n} at most for this name.', 'Attention, notre guide dit {n} maximum pour ce nom.'], only3: ['This length only if you cooked it yourself.', 'Cette durée seulement si tu l’as cuit toi-même.'],
  askL: ['Look at the date on the label', 'Regarde la date de l’étiquette'], askB: ['Check the label', 'Voir l’étiquette'], askS: ['Label', 'Étiquette'], askG: ['Set the date', 'Mettre la date'], askT: ['{n}: how long?', '{n} : combien de temps ?'], askP: ['An older version gave it 3 days by itself. For a bought product, only the label knows.', 'Une ancienne version lui a donné 3 jours d’office. Pour un produit acheté, seule l’étiquette le sait.'], askOk: ['Save', 'Enregistrer'], still: ['Still good?', 'Encore bon ?'], ask3: ['I cooked it: 3 days', 'Je l’ai cuit : 3 jours'],
  pack: ['Date on the pack', 'Date sur l’emballage'], after: ['Days after opening, if written', 'Jours après ouverture, si c’est écrit'], opened: ['Opened on', 'Ouvert le'], from: ['Days counted from {n}.', 'Jours comptés à partir du {n}.'],
  eggs: ['Two weeks at most, counted from today: count from the day you bought them if it was earlier.', 'Deux semaines au plus, comptées d’aujourd’hui : compte depuis le jour d’achat si c’était avant.'], binE: ['Throw them away: eggs are never eaten after this date.', 'À jeter : les œufs ne se mangent jamais après cette date.'],
  over: ['This date has passed.', 'Cette date est passée.'], bin: ['Throw it away: the strict date has passed, even if it looks and smells fine.', 'À jeter : la date stricte est passée, même si l’aspect et l’odeur sont normaux.'], binO: ['Throw it away: the time after opening is over.', 'À jeter : le délai après ouverture est passé.'], notIn: ['not added', 'pas ajouté'], overB: ['Date passed', 'Date passée'],
  whoT: ['Cooked or bought?', 'Cuit ou acheté ?'], whoC: ['I cooked it', 'Je l’ai cuit'], whoB: ['Bought', 'Acheté'], who: ['The app does not know this name. Did you cook it, or buy it?', 'L’appli ne connaît pas ce nom. Tu l’as cuit, ou acheté ?'],
  kinds: ['Rice, pasta, soup or mash in it? Choose « 48\u00a0h ». Raw eggs? « 24\u00a0h ».', 'Avec du riz, des pâtes, de la soupe ou de la purée ? Choisis « 48\u00a0h ». Des œufs crus ? « 24\u00a0h ».'],
  noon: ['lunchtime', 'midi'], eve: ['evening', 'soir'], before: ['before {n}', 'avant {n}'], now: ['Now', 'Maintenant'], noHour: ['Without the hour it was cooked, we count from noon.', 'Sans l’heure de cuisson, on compte depuis midi.'], stale: ['Your list has changed', 'Ta liste a changé'],
  calE: ['Eat: {n}', 'À manger : {n}'], ring: ['Remind me', 'Me le rappeler'],
};
const x = (k, n) => L(X[k]).replace('{n}', n);
let back = '';
function trip(rows) {
  const el = $('#trip'), today = ymd(new Date());
  const li = r => `<li>${art(r.a)}<span class="nm"><b>${esc(r.t)}</b><span class="muted">${r.ask ? x('askL') : until(r)}</span></span></li>`, waits = r => r.by > back || r.by === back && r.m !== 0;   // a limit at noon does not wait for somebody who comes back that day
  el.hidden = !rows.length; if (el.hidden) return;
  if (back <= today) back = '';
  const bad = rows.filter(r => !r.ask && r.over), go = rows.filter(r => r.ask || !r.over && !waits(r)), stay = rows.filter(r => !r.ask && !r.over && waits(r));
  if (!$('#tb') || $('#tb').value !== back) el.innerHTML = `<h2>${x('tripT')}</h2><p>${x('tripL')}</p><label class="lab">${x('back')}<input type="date" id="tb" min="${addDays(today, 1)}" value="${back}"></label><div id="trO"></div>`;
  $('#trO').innerHTML = `${!back ? '' : `${bad.length ? `<h3>${x('bad')}</h3><ul class="items">${bad.map(li).join('')}</ul>` : ''}${go.length ? `<h3>${x('eat')}</h3><ul class="items">${go.map(li).join('')}</ul>` : `<p class="hint">${x('none')}</p>`}${stay.length ? `<p class="muted">${x('rest')} ${stay.map(r => esc(r.t)).join(', ')}.</p>` : ''}`}`;
  $('#tb').onchange = e => { back = e.target.value; trip(rows); };
}

// ---------- My fridge: map + tracker ----------
export const TYPES = { left: [3, 'tLeft'], starch: [2, 'tStarch'], egg: [1, 'tEgg'], open: [0, 'tOpen'] };
export const guess = name => {
  const ws = norm(name).split(/[^a-z]+/).filter(w => w.length > 2);
  const hit = list => list.find(x => ws.some(w => norm(both(x.n) + ' ' + x.k).split(/[^a-z]+/).includes(w)));
  return (hit(I) || hit(Object.values(D)) || { a: 'pot' }).a;
};
// What a name says about the time it keeps. One source: the answers of « Still good? » (I). 48 h, 24 h or 3 days there is the same here;
// a date on the pack, or no number of days at all, is « see the label »: no date is made up. When a name fits several answers, the strictest wins.
const SAYS = { '48 h': 'starch', '24 h': 'egg', '3 days': 'left', 'In the fridge within 2 h': 'left' };
const LINK = /^(les|des|aux|une|sur|avec|pour|dans|and|the|with|from|for|reste|restant|leftover|part|portion|maison|homemade|fait|faite|sobra|resto|casero|casera|con|del|los|las|para|una|made|half|demi|moitie|cuit|cuite|cooked)$/;
const one = w => /^(pates?|couscous)$/.test(w) ? w : w.replace(/oes$/, 'o').replace(/(?<=..)[sx]$/, '');   // « pate » is not « pates »
const raw = s => norm(s).replace(/pommes? de terre/g, 'potato').split(/[^a-z]+/).filter(w => w.length > 2).map(one);
const GUIDE = I.map(it => ({ it, w: new Set(raw(it.n.join(' ') + ' ' + it.k).filter(w => !LINK.test(w))), kind: SAYS[it.b[0]] || 'open' }));
const EGGY = /^(mayonesa|mayo|mayonnaise|aioli|mousse|tiramisu)$/, RAW = /^(crudo|cruda|seco|seca|cru|crue|raw|sec|seche|dry|uncooked|sushi|sashimi|maki|ceviche|carpaccio|tartare)$/;
const STARCHY = /^(arroz|fideo|tallarine|macarrone|espagueti|noqui|cuscu|sopa|caldo|pure|patata|riz|rice|risotto|paella|pilaf|biryani|pates|pasta|spaghetti|macaroni|mac|penne|tagliatelle|coquillette|farfalle|fusilli|nouille|noodle|ramen|vermicelle|lasagne|lasagna|ravioli|gnocchi|cannelloni|carbo|carbonara|bolo|bolognaise|bolognese|soupe|soup|veloute|potage|bouillon|broth|minestrone|gaspacho|gazpacho|puree|mash|mashed|potato|parmentier|polenta|semoule|couscous|boulgour|bulgur|taboule|tabbouleh|quinoa)$/;
// Bought as it is, or cooked by you: these words settle it. « Poulet au curry » is a dish, « saumon fumé » and « yaourt aux fruits » are not.
const PACK = /^(congelado|congelada|abierto|abierta|envasado|envasada|lata|surgelee?|congelee?|frozen|conserve|bocal|jar|pesto|brique|bouteille|sachet|bagged|entamee?|ouverte?|opened|preparee?|traiteur|ready|pate)$/, HEAT = /^(cocido|cocida|asado|asada|frito|frita|cuit|cuite|cooked|roti|rotie|roast|roasted|grille|grillee|grilled|saute|sautee|poele|poelee|fried|braise|braisee|bouilli|boiled)$/;
const DISH = /^(guiso|estofado|albondiga|curry|chili|chilli|ragout|stew|gratin|quiche|tarte|pie|pizza|kebab|taco|takeaway|ratatouille|bourguignon|blanquette|cassoulet|tajine|tagine|yassa|mafe|colombo|rougail|dahl|dal|moussaka|tartiflette|hachi|aligot|omelette|frittata|crepe|pancake|croque|wok|casserole|cocotte|fajita|burrito|quesadilla|enchilada|goulash|keema|tikka|masala|teriyaki|satay|basquaise|piperade|shakshuka|chakchouka|menemen|kefta|keftas|boulette|meatball|gateau|cake|crumble|clafouti|farci|farcie|stuffed|frite|frie|brouille|scrambled|loubia|harira|feijoada|jollof)$/, BATTER = /pate a (crepe|pancake|gaufre)|batter/, TILE = /plat cuit|cooked dish/;
// A double letter left out or added is the same word: « mayonaise », « carrote ». No other spelling is guessed.
const list = rx => rx.source.slice(2, -2).split('|').flatMap(w => w.includes('?') ? [w.replace(/.\?/, ''), w.replace('?', '')] : w), flat = w => w.replace(/(.)\1/g, '$1');
const KNOWN = new Set([...[EGGY, RAW, STARCHY, PACK, HEAT, DISH, LINK].flatMap(list), ...GUIDE.flatMap(g => [...g.w])]), FLAT = new Map([...KNOWN].filter(w => w.length > 3).map(w => [flat(w), w]));
const words = s => raw(s).map(w => KNOWN.has(w) ? w : w.length > 3 && FLAT.get(flat(w)) || w);
// A question of several words, or one no answer has in full (« pâtes d’hier », « sauce tomate ouverte »): the answers with the most of its words, then only those of the right kind. No other food.
export const lookup = q => {
  const ws = [...new Set(norm(q).split(/[^a-z]+/).filter(w => w.length > 3 || w === 'riz').map(w => w.replace(/s$/, '')))], kd = kindName(q);
  const l = GUIDE.map((g, i) => ({ i, kind: g.kind, s: ws.filter(w => norm(`${both(g.it.n)} ${g.it.k} ${g.it.q || ''}`).split(/[^a-z]+/).some(z => z.startsWith(w))).length })).filter(o => o.s), near = l.some(o => o.kind === kd) ? l.filter(o => o.kind === kd) : l, top = Math.max(...near.map(o => o.s));
  return near.filter(o => o.s === top).map(o => o.i);
};
export const answerKind = i => GUIDE[i].kind;
// « Cooked when? »: today, yesterday, the day before, earlier. Same rule as the form: no hour is ever made up, the day is counted from noon. Earlier than that: three days have gone.
export const cookedOn = (k, ago) => { const now = Date.now(), d = addDays(ymd(new Date()), -ago), at = !ago && new Date(now).getHours() < 12 ? now : 0, r = { k, d, n: TYPES[k][0], ok: 1, ...(at && { at }) }; return { ...r, ...timing(r), over: ago > 2 || timing(r).over }; };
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
  if ((has(HEAT) || has(HARD)) && open.every(({ it, kind }) => it === EGG || kind === 'egg' ? has(/^(oeuf|egg)$/) : !has(HARD) && ( it.c === 'veg' || ['pack', 'tofu'].includes(it.a) || ['chicken', 'steak', 'fish'].includes(it.a)))) return 'left';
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
// Bought loose, with no date: the days our guide gives (rule « loose »). Null for what is sold in a can, a jar or frozen, and for a name that fits no such answer.
const looseDays = name => {
  const ws = words(name), h = hits(ws.filter(w => !LINK.test(w))).filter(g => g.kind === 'open'), g = h.filter(g => g.s === h[0].s).find(g => g.it.r.includes('loose'));
  if (!g || ws.some(w => LONG.test(w) || /^(bocal|jar)$/.test(w))) return null;
  return { shrimp: 0, fish: 1, steak: ws.some(w => /^(hache|hachee|mince|minced|burger)$/.test(w)) ? 1 : 3 }[g.it.a] ?? 3;
};
const isCan = name => { const ws = words(name).filter(w => !LINK.test(w)), h = hits(ws); return ws.some(w => /^(conserve|canned|can|bocal|jar)$/.test(w)) || h.some(g => g.s === h[0].s && g.it.a === 'can'); };
const tip = name => [x('label'), looseDays(name) !== null ? x('loose', L(R.loose.x)) : isCan(name) ? x('can2') : ''].filter(Boolean).join(' ');
// Days typed by hand, no date on the pack: beyond the time of our guide, the page says so, as it does for rice.
const tooLong = (name, pack, l) => { const m = looseDays(name); return l && !l.past && !pack && m !== null && l.n > m ? x('noPack', m ? `${m * 24} h` : x('sameD')) : ''; };
// A bought product: the date on the pack, the days after opening, or both. The nearest wins. « d » and « n » are saved as before.
// past: '' still good, 'bin' strict date or time after opening over, 'read' the guide explains (flexible date, or one the wording decides).
function limit(name, pack, days, opened) {
  const today = ymd(new Date()), k = dateOf(name), egg = k === 'ddm' && hits(words(name)).find(g => g.kind === 'open').it === EGG;
  const p = pack >= '2000' ? pack : '', o = days >= 1 && days <= 60 && opened ? addDays(opened, days) : '', near = [p, o].filter(Boolean).sort()[0];
  if (!near) return null;
  const top = addDays(today, 14), cut = egg && near > top, by = cut ? top : near;   // eggs: two weeks at most, whatever the box says
  const from = o ? opened : today, past = by >= today ? '' : egg || o && o < today || k === 'dlc' ? 'bin' : 'read';
  return { by, d: from, n: daysBetween(from, by), past, cut, soft: !o && k !== 'dlc' && !egg, say: !past ? '' : past === 'bin' ? x(egg ? 'binE' : o && o < today ? 'binO' : 'bin') : `${x('over')} ${L(R[k].x)}` };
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
// When it ends. The hour it left the heat is known (« at »): 48 hours is 48 hours, even through a clock change, not « in two days ». Only the day is known:
// we count from noon, the earliest meal, and the page says so. A date on a pack, or a box thawed last night for today, lasts the whole day.
const whole = r => r.k === 'open' || asks(r) || r.box && r.k === 'left' && r.n < 2;
export const endOf = (r, n = nights(r)) => whole(r) ? parse(addDays(r.d, n + 1)).getTime() : r.at && ymd(new Date(r.at)) === r.d ? r.at + n * 864e5 : parse(addDays(r.d, n)).setHours(13);
// The last meal that fits before the end, half an hour to eat it included: [day, 0 noon | 1 evening].
export const lastMeal = end => { const z = new Date(end), h = z.getHours() + z.getMinutes() / 60, d = ymd(z); return h >= 19.5 ? [d, 1] : h >= 12.5 ? [d, 0] : [addDays(d, -1), 1]; };
const timing = r => { const end = endOf(r), [by, m] = whole(r) ? [addDays(r.d, nights(r))] : lastMeal(end); return { end, by, m, over: Date.now() >= end }; };
// « soft »: a flexible date, or one the wording decides. Once it has passed the app does not say « throw away », it shows the guide (ask 2).
// When only the wording decides, « eaten » is not offered either (no): the date may be the strict one.
export const tracked = () => store.get('track', []).map((x, i) => { const w = timing(x); return { ...x, i, id: JSON.stringify(x), ...w, a: x.a || guess(x.t), ...(asks(x) && !w.over ? { ask: 1 } : x.soft && w.over ? { ask: 2, no: dateOf(x.t) !== 'ddm' } : {}) }; }).sort(urgent);
// The only order of urgency, for every list, shelf and title: throw away, tonight, date passed to check, no date yet (unless the guide says flexible), tomorrow, then by date.
export const level = r => { const n = daysBetween(ymd(new Date()), r.by); return r.ask > 1 ? 2 : r.ask && dateOf(r.t) !== 'ddm' ? 3 : r.ask ? 5 : r.over ? 0 : n < 1 ? 1 : n < 2 ? 4 : 5; };
export const urgent = (a, b) => level(a) - level(b) || a.end - b.end;
export const left = (r, tiny) => { const n = daysBetween(ymd(new Date()), r.by); return r.ask ? [x('askB'), 'k-soon', x('askS'), r.no ? -1 : 9] : r.over ? [t('toss'), 'k-dlc', L(['Bin it', 'À jeter']), Math.min(n, -1)] : n < 1 ? [moment(r), 'k-dlc', tiny && nowOr(r) === 'now' ? L(['Now', 'Vite']) : moment(r), 0] : n === 1 ? [t('tomorrow'), 'k-soon', t('tomorrow'), n] : n > 60 ? [far(n), 'k-ok', far(n), n] : [t('inDays', n), 'k-ok', t('inDays', n), n]; };
// On the last day: which meal is left. After lunch, or when it ends before dinner, it is now.
export const nowOr = r => r.m === undefined || r.m && r.by === ymd(new Date()) ? 'tod' : !r.m && r.by === ymd(new Date()) && new Date().getHours() < 14 ? 'noon' : 'now';
const moment = r => ({ tod: L(['Tonight', 'Ce soir']), noon: L(['This lunch', 'Ce midi']), now: x('now') })[nowOr(r)];
// « jusqu’au mar. 29 déc., midi », and on the last day the hour itself.
export const until = r => r.m !== undefined && !r.over && r.by <= ymd(new Date()) ? x('before', hhmm(r.end)) : `${t('eatBy')} ${fmt(r.by)}${r.m === undefined ? '' : `, ${x(r.m ? 'eve' : 'noon')}`}`;
// What is on screen follows the clock. This changes when a day begins, when a time runs out, or when the list is not the same any more.
export const stamp = () => JSON.stringify([ymd(new Date()), tracked().map(r => [r.id, left(r)[0], until(r)]), store.get('pot', 0), store.get('frz', 0)]);
export const live = fn => { page.live = fn; page.stamp = stamp(); };
const far = n => L([`${Math.round(n / 30)} months`, `${Math.round(n / 30)} mois`]);
export const track = (name, k, d, n, a, more) => { const l = store.get('track', []); l.push({ t: name.slice(0, NAME), k, d, n: n || TYPES[k][0], ...(a && { a }), ...more }); store.set('track', l); if (store.get('tip', null) === null) store.set('tip', ymd(new Date())); };
// An event in the phone’s own calendar, before the last meal that fits.
export const remind = r => { const w = Math.min(new Date(`${r.by}T${r.m === 0 ? '11:30' : '18:30'}`), r.end - 30 * 6e4), soon = Date.now() + 10 * 6e4; if (soon < r.end) calendar(x('calE', r.t), Math.max(w, soon)); };   // never in the past: in ten minutes at the earliest
// The button of the message, for what was just written down.
export const bell = () => { const r = tracked().reduce((a, b) => b.i > a?.i ? b : a || b, 0); return r && Date.now() + 10 * 6e4 < r.end && [x('ring'), () => remind(r)]; };
// Boxes in the freezer wait there without a limit of ours. Out, they thaw in the fridge and are eaten the next day.
// An action names the leftover it was shown for, not its place in the list: another tab may have moved everything. Not there any more: false, and the page is drawn again.
const find = (l, r) => { const same = z => JSON.stringify(z) === r.id; return l[r.i] && same(l[r.i]) ? r.i : l.findIndex(same); };
export const frozen = () => store.get('frz', []).map((r, i) => ({ ...r, i, id: JSON.stringify(r) }));
export const thaw = z => { const l = store.get('frz', []), i = find(l, z); if (i < 0) return false; const [r] = l.splice(i, 1); store.set('frz', l); const d = ymd(new Date()); track(r.t, 'left', d, 1, r.a, { rec: r.rec, box: 1, on: addDays(d, 1), eve: r.eve }); return true; };
const unfreeze = z => { const l = store.get('frz', []), i = find(l, z); if (i < 0) return false; l.splice(i, 1); store.set('frz', l); return true; };
// What became of each leftover, with its day: for « your month » and for the names offered in one tap. It starts on the day of version 11: nothing is made up for before.
export const told = (o, name, n = 1) => { const l = store.get('hist', []), d = ymd(new Date()); for (let i = 0; i < n; i++) l.push({ d, o, t: name }); store.set('hist', l.slice(-600)); };
// The names you write most often, then ordinary ones. Only what is cooked at home and known for sure: the time it keeps must not be a guess.
const OFTEN = [['Rice', 'Riz'], ['Pasta', 'Pâtes'], ['Soup', 'Soupe'], ['Curry', 'Curry']];
const usual = () => {
  const c = new Map(); [...store.get('hist', []), ...store.get('track', [])].forEach(z => { const k = norm(z.t).trim(), o = c.get(k) || [0, z.t]; o[0]++; c.set(k, o); });
  const names = [...[...c.values()].filter(z => z[0] > 1).sort((a, b) => b[0] - a[0]).map(z => z[1]), ...OFTEN.map(L)];
  return names.filter((n, i) => ['left', 'starch', 'egg'].includes(kindName(n)) && names.findIndex(z => norm(z).trim() === norm(n).trim()) === i).slice(0, 4);
};
// One month of leftovers, in two numbers and one useful line. Never a reproach.
const month = () => {
  const l = store.get('hist', []); if (!l.length) return ''; const m = ymd(new Date()).slice(0, 7), name = k => parse(k + '-01').toLocaleDateString(loc(), { month: 'long', year: 'numeric' });
  const rows = [...new Set([m, ...l.map(z => z.d.slice(0, 7))])].sort().reverse().slice(0, 3).map(k => { const z = l.filter(h => h.d.startsWith(k)), e = z.filter(h => h.o === 'e').length; return [k, e, z.length - e]; }).filter(r => r[1] + r[2]);
  const bin = new Map(); l.filter(z => z.o === 't' && z.d >= addDays(ymd(new Date()), -62)).forEach(z => { const k = norm(z.t).trim(), o = bin.get(k) || [0, z.t]; o[0]++; bin.set(k, o); }); const top = [...bin.values()].sort((a, b) => b[0] - a[0])[0];
  return `<h2>${x('monT')}</h2><table class="ntab mon"><thead><tr><th scope="col">${x('monM')}</th><th scope="col">${t('ate')}</th><th scope="col">${t('threw')}</th></tr></thead><tbody>${rows.map(r => `<tr><th scope="row">${name(r[0])}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table>${top?.[0] > 1 ? `<p class="tip">${x('monTop', esc(top[1]))}</p>` : ''}<p class="fine">${x('monL')}</p>`;
};
// « Eaten » is checked again at the very moment of the tap: the page may have been open since yesterday.
export const out = (r, key) => { const l = store.get('track', []), i = find(l, r); if (i < 0 || key === 'e' && left(tracked().find(z => z.i === i))[3] < 0) return false; l.splice(i, 1); store.set('track', l); told(key, r.t); const s = store.get('saved', { e: 0, t: 0 }); s[key]++; store.set('saved', s); return true; };
// A dish with meat, fish or egg goes in the coldest zone. In doubt, there too.
const chill = r => { const i = r.rec ?? NAMES.get(norm(r.t).trim()); if (i !== undefined) return !REC[i].veg || REC[i].i.includes('egg'); const h = hits(words(r.t)); return !h.length || h.some(g => g.it.z === 'cold'); };
const fmt = s => parse(s).toLocaleDateString(loc(), daysBetween(ymd(new Date()), s) > 180 ? { day: 'numeric', month: 'short', year: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short' });
const day = s => fmt(s).replace(/\.$/, '');   // before a full stop
const pill = s => Math.min(68, 16 + s.length * 7);
const at = (k, x, y, s) => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 64 64">${ART[k]}</svg>`;
export function fridge(view, zoneArg) {
  let cold = store.get('cold', '?'), zone = Z[zoneArg] ? zoneArg : 'cold';
  const top = `<h2 id="listT">${t('trackT')}</h2><div id="rows"></div><section class="trip plain" id="trip"></section><div class="tap1" role="group" aria-labelledby="tapT"><h3 id="tapT">${x('tapT')}</h3><div class="row" id="tap"></div></div>`;
  // `again`: only the list, the map and « Going away? » are drawn again. What is being typed in the form stays there.
  const render = again => {
    const today = ymd(new Date());
    const rows = tracked(), fz = frozen();
    const shelf = pos => cold === pos ? 'cold' : 'mid';
    const lab = pos => cold === pos ? L(Z.cold.n).split(' (')[0] : L([pos === 'top' ? 'Top shelf' : 'Bottom shelf', pos === 'top' ? 'Étagère du haut' : 'Étagère du bas']) + (cold === '?' ? (lang === 'fr' ? '\u00a0?' : '?') : '');
    const shelves = [['frz', 16, 66, L(Z.frz.n) + ' ★', ['frost', 'bread']], [shelf('top'), 90, 82, lab('top'), cold === 'top' ? ['chicken', 'fish', 'ham'] : ['yogurt', 'cheese']],
      ['mid', 180, 82, L(Z.mid.n), ['pot', 'cheese', 'yogurt']], [shelf('bottom'), 270, 82, lab('bottom'), cold === 'bottom' ? ['chicken', 'fish', 'ham'] : ['stew', 'butter']], ['crisp', 360, 64, L(Z.crisp.n), ['carrot', 'veg', 'salad']]];
    // Opened fresh products, and dishes with meat, fish or egg, belong in the coldest zone: off the map while we don't know where it is.
    const open = rows.filter(r => r.k === 'open' || chill(r)).slice(0, 3), home = rows.filter(r => r.k !== 'open' && !chill(r)).slice(0, 3);
    const onShelf = (id, s) => id === 'cold' ? open : s === 2 ? home : [];
    const svg = `<svg class="fr" viewBox="0 0 330 446" role="group" aria-label="${esc(t('mapT'))}"><rect x="30" y="430" width="40" height="16" rx="4" fill="#2B1238"/><rect x="258" y="430" width="40" height="16" rx="4" fill="#2B1238"/><rect width="330" height="438" rx="28" fill="#fff"/>
      ${shelves.map(([id, y, h, n, a], s) => `<g class="z${id === zone ? ' on' : ''}" data-z="${id}" tabindex="0" role="button" aria-label="${esc(n)}"><rect class="zb" x="16" y="${y}" width="212" height="${h}" rx="10"/><text x="26" y="${y + 18}">${esc(n)}</text>
        ${onShelf(id, s).length ? onShelf(id, s).map((r, i) => { const [, k, b] = left(r, 1); return at(r.a, 35 + i * 69, y + 22, 40) + `<g class="bdg ${k}"><rect x="${55 + i * 69 - pill(b) / 2}" y="${y + 60}" width="${pill(b)}" height="19" rx="9.500"/><text x="${55 + i * 69}" y="${y + 74}" text-anchor="middle">${b}</text></g>`; }).join('') : a.map((k, i) => at(k, 28 + i * 64, y + (h > 70 ? 28 : 21), h > 70 ? 50 : 42)).join('')}</g>`).join('')}
      <g class="z${zone === 'door' ? ' on' : ''}" data-z="door" tabindex="0" role="button" aria-label="${esc(L(Z.door.n))}"><rect class="zb" x="238" y="16" width="76" height="408" rx="10"/><text x="276" y="36" text-anchor="middle">${esc(L(Z.door.n).split(' (')[0])}</text>${['shell', 'butter', 'milk', 'juice'].map((k, i) => at(k, 250, 58 + i * 92, 54)).join('')}</g></svg>`;
    const map = field(t('mapT'), t('mapL'), svg, `<div class="zone" aria-live="polite"><h3>${esc(L(Z[zone].n))}</h3><p>${esc(L(Z[zone].d))}</p>${zone === 'cold' && cold === '?' ? `<p>${t('coldNote')}</p>` : ''}</div>
        <div class="coldq"><h3>${t('coldQ')}</h3>${seg('cold', [['top', t('top')], ['bottom', t('bottom')], ['?', t('dunno')]], cold, t('coldQ'))}<p class="fine">${t('coldL')}</p></div>`, 'f-fridge').replace('<h1>', '<h2>').replace('</h1>', '</h2>');
    if (!again) view.innerHTML = field(t('fridgeT'), t('trackL'), art('fridge', 'whole'), '', 'f-low') + `
      <div class="in">${top}
        <form class="form addf" id="add"><h3>${x('addT')}</h3>
          <label>${t('what')}<input id="tn" required maxlength="${NAME}" placeholder="${esc(t('ex'))}"></label>
          <div class="lab" id="who" role="group" aria-labelledby="whoT" hidden><span id="whoT">${x('whoT')}</span><div class="who"><button type="button" class="btn ghost" data-who="left">${x('whoC')}</button><button type="button" class="btn ghost" data-who="open">${x('whoB')}</button></div></div>
          <label>${t('type')}<select id="tt">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}">${t(v[1])}</option>`).join('')}</select></label>
          ${packFields('t')}<label><span id="tdn">${t('made')}</span><input type="date" id="td" value="${today}" max="${today}" required></label>
          <button class="btn">${t('add')}</button><p class="keepd" id="th" aria-live="polite"></p></form></div>
      <div id="map"></div><div class="in" id="mon"></div><div class="in"><h2>${t('care')}</h2><ul class="care">${['care1', 'care2', 'care3', 'care4'].map(k => `<li>${t(k)}</li>`).join('')}</ul>${srcLine(['guide', 'fridge'])}</div>`;
    $('#rows').innerHTML = `${rows.length ? `<ul class="items">${rows.map(r => { const [s, k] = left(r); return `<li>${art(r.a)}<span class="nm"><b>${esc(r.t)}</b>${r.ask ? `<button class="link askb" data-ask="${r.i}">${x(r.ask > 1 ? 'overB' : 'askG')}</button>` : `<span class="muted">${until(r)}</span>`}</span>
          <span class="left ${k}">${r.ask ? left(r)[2] : s}</span><span class="two-b">${left(r)[3] < 0 ? '' : `<button class="btn sm" data-e="${r.i}">${t('ate')}</button>`}<button class="btn sm ghost" data-t="${r.i}">${t('threw')}</button></span></li>`; }).join('')}</ul>` : `<p class="empty bare">${t('emptyTrack')}</p>`}
        ${fz.length ? `<h2>${x('frzT')}</h2><p>${x('frzL')}</p><ul class="items">${fz.map(r => `<li>${art(r.a || 'pot')}<span class="nm"><b>${esc(r.t)}</b><span class="muted">${x('since')} ${fmt(r.d)}</span></span><span class="two-b"><button class="btn sm" data-thaw="${r.i}">${x('thaw')}</button><button class="btn sm ghost" data-gone="${r.i}">${x('gone')}</button></span></li>`).join('')}</ul>${srcLine(['guide'])}` : ''}`;
    $('#map').innerHTML = map + (zone === 'frz' ? `<div class="in"><div class="rules">${rule('freeze')}</div></div>` : '');
    trip(rows); live(() => render(true));
    const names = usual(); $('#tap').innerHTML = names.map((n, i) => `<button type="button" class="chip" data-tap="${i}">${esc(n)}</button>`).join(''); $('#mon').innerHTML = month(); $('#mon').hidden = !$('#mon').innerHTML;
    // « Cooked today », and nothing else: for yesterday's dish there is the form. Without the hour, the day is counted from noon, the strict side.
    $('#tap').onclick = e => { const b = e.target.closest('[data-tap]'); if (!b) return; const n = names[b.dataset.tap], k = kindName(n), c = cookedOn(k, 0), undo = snap('track'); track(n, k, c.d, 0, '', { ok: 1, ...(c.at && { at: c.at }) }); render(true); land('#listT'); toast(`${n}${col()} ${until(c)}`, undo, !e.detail, bell()); };
    if (again) { if ($('#td').value === $('#td').max) $('#td').value = today; $('#td').max = today; } else form();
    list(rows, fz);
  };
  const form = () => {
    // The type follows the name until the student picks one. The date to eat it by is written before adding. A choice is kept while its name is being typed, not for another name.
    // A name the app does not know has no type: two buttons take the place of the list, and nothing can be added before one is tapped.
    let mine = '', whose = '', wait; const f = $('#add'), akin = (a, b) => a.startsWith(b) || b.startsWith(a);
    // A bought product: the date on the pack first. « Opened on » only shows once there is a number of days to count from it.
    const lim = () => { const k = $('#tt').value, d = $('#td').value; return !k ? null : k === 'open' ? limit($('#tn').value, $('#tp').value, Math.round(+$('#tx').value), d) : d && cooked(d, k); };
    // « Cooked today », added in the morning: it cannot have been cooked at noon yet.
    const cooked = (d, k) => { const w = Date.now(), at = d === ymd(new Date(w)) && new Date(w).getHours() < 12 ? { at: w } : {}, [by, m] = lastMeal(endOf({ k, d, n: TYPES[k][0], ok: 1, ...at })); return { by, m, d, n: TYPES[k][0], past: '', at }; };
    const hint = typing => {
      clearTimeout(wait); const n = $('#tn').value.trim(), low = norm(n), rule = kindName(n), g = says(n);
      if (!akin(low, whose)) mine = whose = ''; else if (mine && low.length > whose.length) whose = low;
      if (mine !== 'sel') $('#tt').value = rule || (mine === 'left' ? like(n) : mine);
      const ask = !$('#tt').value; if (ask && typing) { wait = setTimeout(() => f.isConnected && hint(), 500); $('#th').textContent = ''; return; }   // not at every letter
      $('#who').hidden = !ask; $('#tt').parentNode.hidden = ask;
      const open = $('#tt').value === 'open', raw = words(n).some(w => RAW.test(w) || /^(avocat|avocado)$/.test(w)), max = TYPES[rule]?.[0] || 0, show = !open || !!$('#tx').value;
      for (const s of ['#tp', '#tx']) { $(s).disabled = !open; $(s).parentNode.hidden = !open; }
      $('#td').disabled = $('#td').parentNode.hidden = !show; $('#tdn').textContent = open ? x('opened') : t('made');
      const l = lim(); $('#tp').setCustomValidity(open && !l && !$('#tx').value ? tip(n) : '');
      $('#th').innerHTML = !n ? '' : ask ? `<b>${x('who')}</b>` : [l?.past ? `<b class="${l.past === 'bin' ? 'k-dlc' : ''}">${l.say}</b>` : l ? `${x('until')} <b>${day(l.by)}${l.m === undefined ? '' : `, ${x(l.m ? 'eve' : 'noon')}`}</b>.${l.at && !l.at.at ? ` ${x('noHour')}` : ''}${l.cut ? ` ${x('eggs')}` : ''}` : '',
        rule === 'open' && !(open && l) ? g ? `<b>${x('guide', esc(g.replace(/\.$/, '')))}.</b>` : g === '' ? `<b>${x('noDay')}</b>` : '' : '', mine === 'left' && $('#tt').value === 'left' && !rule ? x('kinds') : '', open && !l ? `${g === '' && !isCan(n) ? '' : tip(n)} ${rule === 'open' && !raw ? x('made3') : ''}` : '',
        !open && rule === 'open' ? x('only3') : '', l && !l.past && max && max < 3 && l.n > max ? `<b class="k-dlc">${x('longer', max === 1 ? '24 h' : '48 h')}</b>` : '', open && tooLong(n, $('#tp').value, l) ? `<b class="k-dlc">${tooLong(n, $('#tp').value, l)}</b>` : ''].filter(Boolean).join(' ');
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
      const undo = snap('track'); track(name, k, l.d, l.n, '', k !== 'open' ? { ...(mine && { ok: 1 }), ...l.at } : l.soft ? { soft: 1 } : {}); render(); land('#tn'); toast(`${name}${col()} ${until(l)}`, undo, 0, bell());
    };
  };
  const list = (rows, fz) => {
    const today = ymd(new Date());
    // Saved by an older version with a date of its own: the pack decides, or you cooked it. A flexible date that has passed: what the guide says.
    view.querySelectorAll('[data-ask]').forEach(b => b.onclick = () => {
      const i = +b.dataset.ask, r = rows.find(r => r.i === i);
      if (r.ask > 1) { store.set('q', r.t); return sheet(`${head(esc(r.t))}<p>${limit(r.t, r.by).say}</p><div class="acts"><a class="btn ghost" data-close href="#/check">${x('still')}</a></div>`, 'low'); }
      const d = sheet(`${head(x('askT', esc(r.t)))}<p>${x('askP')}</p><form class="form">${packFields('a')}<button class="btn">${x('askOk')}</button></form><p class="keepd" id="ah" aria-live="polite">${x('from', day(r.d))}</p><div class="acts a3"><button class="btn ghost" id="a3">${x('ask3')}</button></div>`, 'low');
      const set = (o, by) => { const l = store.get('track', []), undo = snap('track'), at = find(l, r); if (at >= 0) { Object.assign(l[at], o); store.set('track', l); } d.close(); d.remove(); render(true); land('#listT'); if (at < 0) return toast(x('stale')); toast(by < today ? `${r.t}${col()} ${t('toss')}` : `${r.t}${col()} ${t('eatBy')} ${fmt(by)}`, undo); };
      const see = () => { const l = limit(r.t, $('#ap').value, Math.round(+$('#ax').value), r.d); $('#ap').setCustomValidity(l || $('#ax').value ? '' : tip(r.t)); $('#ah').innerHTML = !l ? x('from', day(r.d)) : l.past ? `<b class="${l.past === 'bin' ? 'k-dlc' : ''}">${l.say}</b>` : `${x('until')} <b>${day(l.by)}</b>.${tooLong(r.t, $('#ap').value, l) ? ` <b class="k-dlc">${tooLong(r.t, $('#ap').value, l)}</b>` : ''}`; return l; };
      see(); d.querySelector('form').oninput = see;
      d.querySelector('form').onsubmit = e => { e.preventDefault(); const l = see(); if (!l || l.past === 'read') return $('#ap').focus(); set({ k: 'open', d: r.d, n: daysBetween(r.d, l.by), ok: 1, ...(l.soft && { soft: 1 }) }, l.by); };
      $('#a3').onclick = () => set({ k: 'left', n: 3, ok: 1 }, addDays(r.d, 3));
    });
    // Every tap that removes something can be undone for a few seconds.
    const act = (key, f, msg) => view.querySelectorAll(`[data-${key}]`).forEach(b => b.onclick = e => { const r = (key === 'thaw' || key === 'gone' ? fz : rows).find(r => r.i === +b.dataset[key]), undo = snap('track', 'saved', 'frz', 'hist'), done = f(r); render(true); land('#listT'); done ? toast(`${msg}${col()} ${r.t}`, undo, !e.detail) : toast(x('stale')); });
    act('e', r => out(r, 'e'), t('ate')); act('t', r => out(r, 't'), t('threw')); act('thaw', thaw, x('thawed')); act('gone', unfreeze, x('goneD'));
    $('[data-seg=cold]').onclick = e => { const b = e.target.closest('button'); if (b) { cold = b.dataset.v; store.set('cold', cold); render(true); land(`[data-seg=cold] [data-v="${cold}"]`); } };
    const fr = $('.fr'), pick = e => { const g = e.target.closest('.z'); if (g) { const i = [...fr.querySelectorAll('.z')].indexOf(g); zone = g.dataset.z; render(true); view.querySelectorAll('.fr .z')[i].focus({ preventScroll: true }); } };
    fr.onclick = pick; fr.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } };
  };
  render();
}
