// The LastCrumb – the 37 recipes, seen from above. Every picture is drawn from code: a cloth, a plate, a pan, a mug or a board,
// then the real ingredients of the recipe. No picture file, so it works offline and costs a few kilobytes.
// Many small things of one kind (rice, corn, peas…) share one path: a very short line with a round cap is a dot.
const INK = '#2B1238', W = '#FFFDF7', CR = '#FFF1D2', RED = '#D23411', RD = '#A3230A', OR = '#F28A22', YE = '#FFCB3D', GR = '#2F8F4E', DG = '#17693F', LG = '#BFE08E', BR = '#8A4B22', TAN = '#E8B565', PK = '#FF9FB0';
let R = Math.random, bare = false;   // bare: no cloth, and no pan handle that would be cut off
const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const f = n => +n.toFixed(1), rr = (a, b) => a + R() * (b - a);
const P = (d, fill, x = '') => `<path d="${d}" fill="${fill}"${x}/>`;
const L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`;
const C = (x, y, r, c, e = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${c}"${e}/>`;
const G = (x, y, a, s, inner) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)}) scale(${s})">${inner}</g>`;
const SH = ' opacity=".2"';
// shadows that overlap fade together, so the overlap is not darker
const shade = s => `<g${SH}>${s}</g>`;
// n places at least `gap` apart, inside a ring around (x, y)
const spots = (n, r1, gap, r0 = 0, x = 100, y = 100) => { const o = []; for (let t = 0; t < 900 && o.length < n; t++) { const a = R() * 6.283, d = Math.sqrt(rr((r0 / r1) ** 2, 1)) * r1, p = [x + Math.cos(a) * d, y + Math.sin(a) * d, R() * 360]; if (o.every(q => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 > gap * gap)) o.push(p); } return o; };
const dotsD = (l, dx = 0, dy = 0) => l.map(p => `M${f(p[0] + dx)} ${f(p[1] + dy)}h.01`).join('');
const segD = (l, len, dx = 0, dy = 0) => l.map(p => { const a = p[2] * .01745, c = Math.cos(a) * len / 2, s = Math.sin(a) * len / 2; return `M${f(p[0] + dx - c)} ${f(p[1] + dy - s)}l${f(2 * c)} ${f(2 * s)}`; }).join('');
const blob = (x, y, r, k = .1, n = 11) => { const q = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, d = r * (1 + rr(-k, k)); return [x + Math.cos(a) * d, y + Math.sin(a) * d]; }), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = m(q[n - 1], q[0]), d = `M${f(s[0])} ${f(s[1])}`; q.forEach((p, i) => { const e = m(p, q[(i + 1) % n]); d += `Q${f(p[0])} ${f(p[1])} ${f(e[0])} ${f(e[1])}`; }); return d + 'z'; };

// ---------- things to eat ----------
const coins = (l, r, rings) => L(dotsD(l, 1.5, 3), INK, r * 2, SH) + rings.map(([k, c]) => L(dotsD(l), c, f(r * 2 * k))).join('');
const bits = (l, len, w, c, hi) => L(segD(l, len, .8, 1.8), INK, w, SH) + L(segD(l, len), c, w) + (hi ? L(segD(l, len * .6, -.8, -1), hi, f(w * .3)) : '');
const cubes = (l, w, c, top) => `<g stroke-linecap="butt">${L(segD(l, w, 1.5, 3), INK, w, SH).replace(/round"/g, 'butt"')}${L(segD(l, w), c, w).replace(/round"/g, 'butt"')}${L(segD(l, w * .8, -1, -1.4), top, f(w * .8)).replace(/round"/g, 'butt"')}</g>`;
const E = {
  carrot: (l, r = 9) => coins(l, r, [[1, '#E56A10'], [.84, '#FA9A38'], [.3, '#E56A10']]),
  courgette: (l, r = 12) => coins(l, r, [[1, DG], [.84, '#E3F2B4'], [.46, '#CBE58F']]),
  leek: (l, r = 9) => coins(l, r, [[1, '#3F9B58'], [.8, '#D3EDB0'], [.54, '#7FC66E'], [.32, '#F2FADB']]),
  chick: (l, r = 6.5) => coins(l, r, [[1, '#DC9E45'], [.8, '#F4C878']]) + L(dotsD(l, -1.6, -2), '#FFE6B4', 2.6),
  corn: l => coins(l, 3.6, [[1, '#F3A712'], [.7, '#FFD34E']]), peas: l => coins(l, 4.4, [[1, '#3E9B49'], [.68, '#79C763']]),
  lentil: (l, c = '#7A4420', c2 = '#A8662F') => coins(l, 3.6, [[1, c], [.55, c2]]), coral: l => E.lentil(l, '#E8641B', '#FF9A4D'),
  banana: (l, r = 12) => coins(l, r, [[1, '#F2C230'], [.86, '#FFF3C4'], [.5, '#FBE08C']]) + L(l.map(p => `M${f(p[0] - 2)} ${f(p[1])}h.01M${f(p[0] + 2)} ${f(p[1] - 1.4)}h.01M${f(p[0] + .6)} ${f(p[1] + 2.4)}h.01`).join(''), BR, 1.6),
  bean: l => bits(l, 6.5, 9, '#8E1F1A', '#D9695C'), penne: l => bits(l, 17, 9.5, '#F4B63C', '#FFE29A') + L(l.map(p => { const a = p[2] * .01745, c = Math.cos(a) * 11, s = Math.sin(a) * 11; return `M${f(p[0] + c)} ${f(p[1] + s)}h.01`; }).join(''), '#B9741A', 5),
  tuna: l => bits(l, 9, 8, '#D8A183', '#F6D9C6'), sticks: l => bits(l, 13, 3.4, '#F58A1F'), cheeseS: l => bits(l, 13, 3, '#FFD75E'), cab: l => bits(l, 17, 4, '#A9D77B', '#E9F7CF'),
  potato: (l, w = 14) => cubes(l, w, '#D99A33', '#FBD671'), tofu: (l, w = 15) => cubes(l, w, '#E0A24A', '#FFF3DA'), fetaish: (l, w = 9) => cubes(l, w, '#E9B72F', '#FFE27A'),
  ring: (l, r = 7) => L(l.map(p => `M${f(p[0] - r)} ${f(p[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join(''), '#B2479A', 4) + L(l.map(p => `M${f(p[0] - r)} ${f(p[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`).join(''), '#F6D3EC', 1.8),
  leaf: (l, n = 17, c = GR, v = '#8FD08A') => { const d = (dx, dy) => l.map(([x, y, a]) => { a *= .01745; const px = Math.cos(a) * n, py = Math.sin(a) * n, w = .42; x += dx - px / 2; y += dy - py / 2; return `M${f(x)} ${f(y)}Q${f(x + px * .4 - py * w)} ${f(y + py * .4 + px * w)} ${f(x + px)} ${f(y + py)}Q${f(x + px * .4 + py * w)} ${f(y + py * .4 - px * w)} ${f(x)} ${f(y)}z`; }).join(''); return P(d(1, 2.4), INK, SH) + P(d(0, 0), c) + L(segD(l, n * .6), v, 1.3); },
  egg: (x, y, r = 25) => P(blob(x + 2, y + 4, r, .13, 9), INK, SH) + P(blob(x, y, r, .13, 9), W) + C(x + 1, y + 1, r * .44, '#F59A1B') + C(x, y, r * .4, '#FFB92E') + L(`M${f(x - r * .2)} ${f(y - r * .16)}q${f(r * .08)} ${f(-r * .12)} ${f(r * .2)} ${f(-r * .1)}`, '#FFE9A8', 3),
  scram: l => l.map(p => P(blob(p[0], p[1], 9.5, .24, 7), '#F9B52B') + P(blob(p[0] - 1, p[1] - 1.6, 6.6, .24, 7), '#FFDD6B')).join(''),
  dollop: (x, y, r = 16) => P(blob(x + 1.5, y + 3, r, .08), INK, SH) + P(blob(x, y, r, .08), W) + L(`M${f(x - r * .5)} ${f(y + r * .1)}c${f(r * .1)} ${f(-r * .8)} ${f(r)} ${f(-r * .7)} ${f(r * .95)} 0c0 ${f(r * .6)} ${f(-r * .75)} ${f(r * .5)} ${f(-r * .62)} 0`, '#DCD3E4', 2.4),
  ham: l => shade(l.map(([x, y, a]) => G(x, y, a, 1, L('M-13 3q6-13 13-2t13-3', INK, 12))).join('')) + l.map(([x, y, a]) => G(x, y, a, 1, L('M-13 0q6-13 13-2t13-3', '#F27F93', 11) + L('M-12-1q6-11 12-2t12-3', '#FFC3CC', 4))).join(''),
  sardine: (x, y, a, s = 1) => G(x, y, a, s, P('M-31 2Q-8-15 20-3L32-12Q29 0 32 12L20 4Q-8 17-31 2z', INK, ` opacity=".2" transform="translate(1.500 3)"`) + P('M-31 0Q-8-17 20-4L32-13Q29 0 32 11L20 3Q-8 15-31 0z', '#7FA6B8') + P('M-31 0Q-8 15 20 3L20-1Q-6 5-31 0z', '#E3EEF0') + L('M-14-6q4 5 0 11M-5-7q4 6 0 13M4-6q4 5 0 11', '#4F7B90', 1.6) + C(-23, -1.5, 1.9, INK)),
  toast: (x, y, a, s = 1, top = '#F5CF85') => G(x, y, a, s, P('M-24-14C-30-30 30-30 24-14C22-9 22-9 22-4V24Q22 28 18 28H-18Q-22 28-22 24V-4C-22-9-22-9-24-14z', INK, ' opacity=".2" transform="translate(2 4)"') + P('M-24-14C-30-30 30-30 24-14C22-9 22-9 22-4V24Q22 28 18 28H-18Q-22 28-22 24V-4C-22-9-22-9-24-14z', '#B8692A') + P('M-20-13C-25-25 25-25 20-13C18-9 18-8 18-4V22Q18 24 16 24H-16Q-18 24-18 22V-4C-18-8-18-9-20-13z', top)),
  lemon: (x, y, a, s = 1) => G(x, y, a, s, P('M-17 0A17 17 0 0 0 17 0z', INK, ' opacity=".2" transform="translate(1 3)"') + P('M-17 0A17 17 0 0 0 17 0z', '#F6B912') + P('M-14 0A14 14 0 0 0 14 0z', '#FFF0A8') + L('M0 0V11M0 0L-8 8M0 0L8 8', '#F6C93A', 1.8)),
  dice: (l, w = 8) => cubes(l, w, '#E0660F', '#FFA24A'), greens: (l, w = 9) => cubes(l, w, '#2F8F4E', '#A9D77B'), onionS: l => bits(l, 13, 3, '#C98A3A', '#F2C983'),
  spin: l => shade(l.map(p => P(blob(p[0] + 1, p[1] + 2, 11, .3, 7), INK)).join('')) + l.map(p => P(blob(p[0], p[1], 11, .3, 7), DG) + P(blob(p[0] - 2, p[1] - 2, 6, .3, 6), '#3E9B59')).join(''),
  apple: l => shade(l.map(([x, y, a]) => G(x, y, a, 1, P('M-13 0A13 13 0 0 0 13 0Q0 5-13 0z', INK, ' transform="translate(1 3)"'))).join('')) + l.map(([x, y, a]) => G(x, y, a, 1, P('M-13 0A13 13 0 0 0 13 0z', '#D9341C') + P('M-11 0A11 10 0 0 0 11 0Q0-4-11 0z', '#FFF3CF') + L('M-2 2h.01M3 2h.01', BR, 2.4))).join(''),
  nut: l => bits(l, 5, 7, '#8A4B22', '#C98645'), oat: l => bits(l, 3.5, 5.5, '#E9D3A4', '#FFF6DF'), veg4: l => { const n = l.length >> 2; return E.peas(l.slice(0, n)) + E.corn(l.slice(n, 2 * n)) + E.dice(l.slice(2 * n, 3 * n), 7) + E.greens(l.slice(3 * n), 7); },
  roll: (x, y, a, s = 1) => G(x, y, a, s, `<rect x="-52" y="-19" width="100" height="42" rx="18" fill="${INK}" opacity=".2" transform="translate(2 4)"/><rect x="-52" y="-21" width="100" height="42" rx="18" fill="#F0C67C"/>` + L('M-36-9q6 5 14 1M-14 9q8-6 16 0M4-11q6 5 14 0M-38 10q5-4 10-1', '#CF9242', 4) + `<ellipse cx="46" cy="0" rx="13" ry="21" fill="#F9E0AE"/><ellipse cx="46" cy="0" rx="9.500" ry="16.500" fill="#D9B06A"/><ellipse cx="46" cy="0" rx="8" ry="14.500" fill="#F3DDA5"/>` + L('M42-7h.01M48-9h.01M46-2h.01M42 4h.01M49 3h.01M46 9h.01', '#F07A14', 5.4)),
  folded: (x, y, a, s = 1) => G(x, y, a, s, P('M-46 0A46 46 0 0 1 46 0z', INK, ' opacity=".2" transform="translate(2 6)"') + P('M-46 0Q-24 9 0 4T46 0L44 5Q20 12 0 9T-44 5z', '#FFD34E') + P('M-46 0A46 46 0 0 1 46 0Q24 5 0 2T-46 0z', '#EDBE6E') + L('M-28-9q6-7 13-3M-8-24q7-6 14 0M12-11q8-6 15 0M-6-7q5-3 9 0', '#B9742B', 5) + L('M-30 4h.01M-10 6h.01M12 6h.01M32 4h.01', '#8E1F1A', 6)),
  pancake: (x, y, r) => C(x + 2, y + 5, r, INK, SH) + P(blob(x, y, r, .04), '#F6D391') + P(blob(x, y, r * .86, .05), '#C9803A') + P(blob(x - r * .1, y - r * .1, r * .58, .12), '#DE9A50'),
  speck: (l, c = INK, w = 1.8) => L(dotsD(l), c, w),
};
// ---------- what is under them ----------
const rice = r => P(blob(100, 100, r, .03, 16), '#F3E2BC') + L(segD(spots(150, r - 5, 5.5), 4.6), '#fff', 3.4) + L(segD(spots(40, r - 6, 10), 4.2), '#FFF8E8', 3.2);
const couscous = r => P(blob(100, 100, r, .03, 16), '#E9A92F') + L(dotsD(spots(170, r - 4, 5.6)), '#FFD567', 4.6) + L(dotsD(spots(60, r - 5, 9)), '#FFEBA8', 3);
const nest = (r, c = '#F9C74A', d = '#D08A1C', hi = '#FFE596', w = 4.4) => { let o = C(100, 100, r, d), n = Math.round(r / 3.1); for (let i = 0; i < n; i++) { const q = rr(.28, .72) * r, a = R() * 6.283, k = rr(0, r - q - 2), x = 100 + Math.cos(a) * k, y = 100 + Math.sin(a) * k, e = f(q * rr(.72, 1)); const s = `M${f(x - q)} ${f(y)}a${f(q)} ${e} ${f(rr(0, 90))} 1 0 ${f(2 * q)} 0a${f(q)} ${e} ${f(rr(0, 90))} 1 0 ${f(-2 * q)} 0`; o += L(s, d, w + 2.4) + L(s, c, w) + (i % 3 ? '' : L(s, hi, 1.4)); } return o; };
const sauce = (r, c, hi, k = .08) => P(blob(101, 103, r, k), INK, SH) + P(blob(100, 100, r, k), c) + (hi ? L(spots(7, r * .8, 14).map(p => `M${f(p[0])} ${f(p[1])}q5-5 11-1`).join(''), hi, 2.6) : '');
const V = {
  plate: (food, c = W, rim = '#E4D8EA') => C(103, 107, 80, INK, SH) + C(100, 100, 80, c) + C(100, 100, 79, 'none', ` stroke="${rim}" stroke-width="2"`) + C(100, 100, 60, 'none', ` stroke="${rim}" stroke-width="3"`) + food,
  bowl: (food, c = DG, inn = '#0E4A2B') => C(103, 108, 78, INK, SH) + C(100, 100, 78, c) + C(100, 100, 70, inn) + food,
  pan: (food, c = '#3A2348') => shade((bare ? '' : `<g transform="rotate(38 100 100)"><rect x="168" y="89" width="80" height="22" rx="11" fill="${INK}" transform="translate(-3 7)"/></g>`) + C(103, 107, 80, INK)) + (bare ? '' : `<g transform="rotate(38 100 100)"><rect x="166" y="89" width="80" height="22" rx="11" fill="${BR}"/></g>`) + C(100, 100, 80, INK) + C(100, 100, 73, c) + food,
  board: food => `<g transform="rotate(-8 100 100)"><rect x="21" y="35" width="164" height="142" rx="16" fill="${INK}" opacity=".2"/><rect x="18" y="29" width="164" height="142" rx="16" fill="#C98645"/><path d="M34 52h120M52 78h116M32 104h86M60 128h108M34 150h96" stroke="#B4702F" stroke-width="2.500" stroke-linecap="round"/><circle cx="165" cy="46" r="7" fill="#8F5220"/></g>` + food,
  pot: (food, c = '#EE4B2B') => shade(`<g transform="rotate(-24 100 100)"><rect x="6" y="84" width="188" height="32" rx="14" fill="${INK}" transform="translate(4 8)"/></g>` + C(103, 108, 78, INK)) + `<g transform="rotate(-24 100 100)"><rect x="6" y="84" width="188" height="32" rx="14" fill="${c}"/></g>` + C(100, 100, 78, c) + C(100, 100, 70, '#7A1B0C') + food,
  jar: (food, c = '#CFEAF3') => C(103, 108, 70, INK, SH) + C(100, 100, 70, c) + C(100, 100, 69, 'none', ' stroke="#fff" stroke-width="4"') + C(100, 100, 57, W) + food,
  mug: (food, c = '#EE4B2B') => shade(`<rect x="150" y="82" width="44" height="40" rx="18" fill="none" stroke="${INK}" stroke-width="14" transform="translate(2 6)"/>` + C(98, 107, 68, INK)) + `<rect x="146" y="80" width="44" height="40" rx="18" fill="none" stroke="${c}" stroke-width="14"/>` + C(95, 100, 68, c) + C(95, 100, 57, W) + `<g transform="translate(-5 0)">${food}</g>`,
};
// ---------- the cloth: one colour per family of dish ----------
export const FAMS = { pasta: ['Pasta and noodles', 'Pâtes et nouilles'], rice: ['Rice and couscous', 'Riz et semoule'], pulse: ['Beans and lentils', 'Haricots, pois et lentilles'], egg: ['Eggs', 'Œufs'], bread: ['Bread and wraps', 'Pain et galettes'], spud: ['Potatoes and soups', 'Patates et soupes'], sweet: ['Breakfast', 'Petit-déjeuner'] };
const CLOTH = { pasta: ['#D23411', '#E85736'], rice: ['#17693F', '#2A8254'], egg: ['#A5D8EC', '#C6E9F5'], bread: ['#FFB0C4', '#FFCBD8'], pulse: ['#5A2B78', '#6F3D8F'], spud: ['#F6A821', '#FFC155'], sweet: ['#FFCB3D', '#FFDD7E'] };
const cloth = (fam, i, w = 200) => { const [a, b] = CLOTH[fam], k = i % 3, z = 25; let o = `<rect width="200" height="200" fill="${a}"/>`; const v = [], h = []; for (let q = z / 2; q < 200; q += z * 2) { v.push(`M${q} 0V200`); h.push(`M0 ${q}H200`); } if (k < 2) o += `<path d="${v.join('')}" stroke="${b}" stroke-width="${z}" opacity=".7"/>`; if (!k) o += `<path d="${h.join('')}" stroke="${b}" stroke-width="${z}" opacity=".6"/>`; if (k === 2) o += L(Array.from({ length: 36 }, (_, n) => `M${(n % 6) * 40 + (Math.floor(n / 6) % 2 ? 20 : 0)} ${Math.floor(n / 6) * 40}h.01`).join(''), b, 9); return o; };

// n places shared out between several ingredients, so that nothing sits on top of its neighbour
const share = (r, gap, parts, r0 = 0) => { let l = spots(parts.reduce((a, p) => a + p[1], 0), r, gap, r0), o = ''; const tot = l.length, sum = parts.reduce((a, p) => a + p[1], 0); for (const [f, n, ...x] of parts) { const k = Math.round(n * tot / sum); o += f(l.slice(0, k), ...x); l = l.slice(k); } return o; };
const half = (r, inner) => { const id = 'h' + Math.floor(R() * 1e9); return `<clipPath id="${id}"><path d="M${100 - r} 100A${r} ${r} 0 0 0 ${100 + r} 100C${100 + r * .5} ${100 - r * .3} ${100 - r * .3} ${100 + r * .4} ${100 - r} 100z"/></clipPath><g transform="rotate(-28 100 100)"><g clip-path="url(#${id})">${inner}</g></g>`; };
const TOM = '#D8391A', TOH = '#F47A55', PAN = '#3A2348';
const T = {
  0: ['rice', () => V.bowl(rice(66) + share(56, 15, [[E.scram, 9], [E.sticks, 16], [E.onionS, 8]]))],
  1: ['pasta', () => V.plate(nest(58) + sauce(38, TOM, TOH, .14) + E.lentil(spots(34, 34, 7)) + E.leaf([[92, 92, 200], [108, 90, 320]], 18))],
  2: ['egg', () => V.pan(sauce(68, RED, '#F47A55', .03) + E.ring(spots(8, 58, 22, 28), 7) + E.egg(76, 84, 27) + E.egg(124, 112, 28) + E.speck(spots(16, 56, 10)))],
  3: ['spud', () => V.bowl(C(100, 100, 66, '#F28A22') + L('M56 104c6-40 70-46 84-8M66 124c16 22 56 18 66-6', '#FFB45E', 7) + E.coral(spots(26, 34, 8)) + E.carrot(spots(6, 52, 26, 34), 9) + E.speck(spots(14, 58, 12)), W, '#E4D8EA')],
  4: ['egg', () => V.pan(C(100, 102, 62, '#C97F1E') + C(100, 100, 61, '#FFC63E') + E.speck(spots(9, 52, 20), '#D9902A', 11) + coins(spots(12, 48, 22), 9, [[1, '#EFA92E'], [.8, '#FFE08A']]) + E.onionS(spots(9, 52, 18)) + L('M100 100L160 78M100 100L128 156', '#A4631A', 3))],
  5: ['pasta', () => V.plate(nest(58) + sauce(36, RED, '#F47A55', .16) + E.tuna(spots(11, 32, 13)) + E.leaf([[92, 88, 200], [106, 84, 320]], 18))],
  6: ['pulse', () => V.plate(rice(60) + half(60, sauce(64, '#E8821A', '#FFB45E', .02) + E.chick(spots(24, 58, 14))))],
  7: ['bread', () => V.pan([[72, 74, -12], [128, 78, 9], [78, 130, 8], [132, 132, -10]].map(([x, y, a]) => E.toast(x, y, a, .92, '#F2B24A') + `<g transform="translate(${x - 100} ${y - 99})">${E.cheeseS(spots(7, 15, 8))}${E.speck(spots(4, 14, 7))}</g>`).join(''))],
  8: ['egg', () => V.pan(C(100, 100, 66, '#4A3158') + half(62, P(blob(100, 100, 64, .02), '#FFC63E') + E.courgette(spots(9, 54, 22), 9) + E.cheeseS(spots(16, 54, 11))) + `<g transform="rotate(-28 100 100)">${P('M38 97C62 60 126 52 162 97C131 70 80 118 38 97z', '#F6B22C')}${L('M56 88c22-22 62-26 86-6', '#FFDD7A', 5)}</g>`)],
  9: ['pasta', () => V.plate(E.penne(spots(30, 52, 13)) + share(52, 20, [[E.spin, 10]]) + E.cheeseS(spots(14, 50, 13)), '#CDEFD6', '#A9DDB6')],
  10: ['rice', () => V.bowl(rice(66) + share(56, 15, [[E.tuna, 12], [E.sticks, 18]]) + E.dollop(104, 98, 15) + E.speck(spots(12, 54, 12)), '#F6A821', '#B9741A')],
  11: ['spud', () => V.pan(share(64, 13, [[E.potato, 30, 12], [E.dice, 18, 9], [E.onionS, 10]]) + E.egg(102, 98, 32) + E.speck(spots(10, 26, 9)))],
  12: ['pulse', () => V.plate(rice(58) + E.lentil(spots(72, 56, 7.5)) + E.onionS(spots(26, 30, 7)))],
  13: ['pulse', () => V.bowl(C(100, 100, 66, '#F9E2B4') + E.sticks(spots(60, 62, 8)) + E.chick(spots(24, 58, 17)) + E.dollop(94, 104, 17) + E.speck(spots(12, 20, 7), '#A65A1E', 2.2), '#FFCB3D', '#C98F12')],
  14: ['pasta', () => V.plate(C(100, 100, 58, CR) + E.penne(spots(30, 52, 13)) + E.ham(spots(8, 46, 28)) + E.speck(spots(16, 52, 10)), '#FFD0C6', '#F0AFA2')],
  15: ['pasta', () => V.plate(nest(58) + sauce(37, RED, '#F47A55', .16) + E.sardine(96, 90, -18, .8) + E.sardine(106, 114, 162, .74) + E.lemon(146, 76, 40, .9))],
  16: ['pulse', () => V.plate(rice(60) + half(60, sauce(64, '#A8290F', '#DE5A38', .02) + E.bean(spots(24, 58, 14)) + E.onionS(spots(8, 54, 18))), '#CDEFD6', '#A9DDB6')],
  17: ['sweet', () => V.jar(P(blob(100, 100, 53, .03), '#F7E6C2') + E.oat(spots(44, 48, 9)) + E.dollop(96, 104, 21) + E.apple(spots(5, 38, 30, 28)) + E.nut(spots(7, 44, 17)))],
  18: ['bread', () => V.board(E.toast(64, 84, -14, 1.2) + E.toast(136, 114, 9, 1.2) + E.dollop(64, 86, 20) + E.dollop(136, 116, 20) + E.sardine(63, 84, -24, .72) + E.sardine(137, 114, 14, .72) + E.lemon(142, 52, 30) + E.lemon(60, 150, -20) + E.speck(spots(18, 60, 12)))],
  19: ['sweet', () => V.plate(E.pancake(80, 82, 33) + E.pancake(124, 96, 33) + E.pancake(90, 124, 34) + E.banana([[84, 114, 0], [102, 124, 0], [86, 134, 0], [128, 90, 0], [78, 76, 0]], 11))],
  20: ['spud', () => V.bowl(C(100, 100, 66, '#3E7A45') + E.potato(spots(24, 58, 18), 15) + E.ring(spots(9, 56, 22), 8) + E.sardine(92, 84, -22, .84) + E.sardine(112, 118, 12, .84) + E.speck(spots(12, 56, 12)), W, '#E4D8EA')],
  21: ['egg', () => V.mug(P(blob(100, 100, 53, .03), '#FFC63E') + E.scram(spots(14, 44, 18)) + E.spin(spots(6, 40, 28)) + E.cheeseS(spots(14, 42, 11)))],
  22: ['rice', () => V.bowl(couscous(66) + share(57, 14, [[E.chick, 16], [E.sticks, 20]]) + E.speck(spots(10, 56, 12), '#8A4B22'), '#EE4B2B', '#8E1F0A')],
  23: ['bread', () => V.board(E.roll(92, 78, -14, 1.14) + E.roll(104, 128, 6, 1.14) + E.sticks([[172, 96, 30], [166, 104, 80], [40, 146, 10], [34, 138, 60]]))],
  24: ['spud', () => V.plate([[74, 92, -24], [126, 110, -16]].map(([x, y, a]) => G(x, y, a, 1, `<ellipse cx="2" cy="6" rx="31" ry="42" fill="${INK}" opacity=".2"/><ellipse rx="31" ry="42" fill="#A9682F"/><ellipse rx="22" ry="34" fill="#FFE59B"/>` + L('M-10-18l18 6M-13-2l24 4M-10 14l20 4', '#F3C64E', 4)) + `<g transform="translate(${x - 100} ${y - 100})">${E.cheeseS(spots(14, 22, 7))}${E.dollop(100, 100, 11)}${E.speck(spots(6, 20, 6))}</g>`).join(''), '#C9E8F4', '#A5D3E4')],
  25: ['pasta', () => V.bowl(C(100, 100, 66, '#E9A23B') + nest(60, '#FFDD7E', '#D9952C', '#FFF0BE', 3.4) + E.veg4(spots(28, 60, 13, 30)) + E.egg(104, 100, 24), '#EE4B2B', '#8E1F0A')],
  26: ['bread', () => V.pan(E.folded(92, 90, -14, 1.24) + E.folded(108, 140, 8, 1.16) + E.corn(spots(5, 60, 30, 50)))],
  27: ['pulse', () => V.bowl(C(100, 100, 66, '#7A2B1C') + share(62, 9.5, [[E.bean, 44], [E.corn, 60]]) + E.ring(spots(8, 54, 26), 8) + E.speck(spots(10, 56, 12)), '#8DD3AF', '#4C9E6A')],
  28: ['pulse', () => V.bowl(rice(66) + half(66, sauce(70, '#F0902A', '#FFC06A', .02) + E.coral(spots(60, 62, 8)) + E.onionS(spots(6, 54, 20))), '#D23411', '#7A1B0C')],
  29: ['pasta', () => V.pot(C(100, 100, 66, TOM) + E.penne(spots(32, 58, 14)) + E.spin(spots(7, 52, 26)) + E.onionS(spots(8, 54, 18)), '#F6A821')],
  30: ['pasta', () => V.bowl(nest(66, '#E8B260', '#A8692A', '#FFDFA6', 3.6) + E.sticks(spots(26, 40, 8)) + E.nut(spots(12, 48, 15)), '#17693F')],
  31: ['rice', () => V.pan(rice(66) + E.cab(spots(26, 58, 13)) + E.scram(spots(9, 52, 26)))],
  32: ['spud', () => V.bowl(C(100, 100, 66, '#CFE39A') + L('M58 96c10-34 74-34 78-2 2 26-46 30-50 6-2-14 24-18 28-4', '#F6FBDD', 6) + E.leek(spots(8, 54, 24), 8) + E.potato(spots(6, 50, 26), 11) + E.speck(spots(16, 58, 12)), W, '#E4D8EA')],
  33: ['pasta', () => V.plate(C(100, 100, 58, '#F4F7D6') + E.penne(spots(28, 52, 14)) + E.leek(spots(14, 52, 18), 8) + E.cheeseS(spots(12, 48, 13)))],
  34: ['rice', () => V.plate(couscous(58) + share(52, 11, [[E.tuna, 18], [E.corn, 34]]) + E.lemon(140, 68, 35, .95) + E.speck(spots(10, 50, 12)), '#C9E8F4', '#A5D3E4')],
  35: ['rice', () => V.plate(rice(60) + share(54, 14, [[E.tofu, 11, 15], [E.veg4, 28]]))],
  36: ['sweet', () => V.bowl(P(blob(100, 100, 65, .02), '#F7E6C2') + E.oat(spots(70, 60, 9)) + E.banana([[78, 74, 0], [100, 68, 0], [122, 76, 0], [88, 92, 0], [111, 90, 0]], 12) + E.speck(spots(40, 40, 6, 0, 100, 122), '#A65A1E', 2), '#EE4B2B', '#8E1F0A')],
};
export const fam = i => T[i]?.[0] || 'pasta';
export const svg = (i, bg = true) => { const [f, draw] = T[i]; R = seeded(i * 97 + 11); bare = !bg; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400">${bg ? cloth(f, i) : ''}${draw()}</svg>`; };
// Drawn once per visit, then reused everywhere as an ordinary picture.
const seen = {};
export const dish = (i, bg = true, cls = '') => T[i] ? `<img class="dish ${cls}" src="${seen[i + '' + bg] ||= URL.createObjectURL(new Blob([svg(i, bg)], { type: 'image/svg+xml' }))}" alt="" width="200" height="200" decoding="async">` : '';
