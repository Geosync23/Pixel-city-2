// jobgames/line_cook.js — LINE COOK at Dot's Diner, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, round 1.
//
// DESIGN. The fantasy: a hot narrow kitchen where tickets come in faster than they go out and Dot has not sat down since 1994. The core loop is one ticket from rail to
// pass: cut the vegetables in even slices as the knife travels (CHOP), hold the basket down and lift it on the right gold (FRY), build the plate in the order the ticket
// says and ring the bell (PLATE), and scrub the rack clean between tickets (DISHES). You start as a prep cook: Dot works the flat top and you feed her. Over a shift the
// mise en place teaches the knife and the fryer with nobody waiting, the lunch rush stacks tickets, the afternoon lull is dishes, dinner prep and a traveler in a hat who
// is definitely not the food critic, and the dinner rush is lunch again with tired hands. Tier 2 (Line cook) gives you the flat top (GRILL: several things cooking at once,
// flip in the window, never press the burger) and Lorraine's shorthand (TICKET: "Adam and Eve on a raft"). Tier 3 (Sous chef) is the pass: EXPEDITE other people's plates
// against the ticket (send it, fix it or refire it) and FIRE a whole table so that fish, burger and fries land together at the bell. The set piece people remember:
// the yard crew's table of six in the dinner rush, fired by you, checked by you, walked by Lorraine.
import { K } from '../_jobkit.js';
import { base as base0, NO, tap, mid, sweep, bigFace } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Dot: "That ticket died on the rail, hon. Move."' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, GOOD, BAD, GOLD } = K, T = K.text;
const STEEL = '#b9c2cc', STEEL2 = '#7d8794', WOOD = '#c9a070', LITE = '#bfe8b0', DIM = '#6b5a3a', LORRAINE = 1733, TEE = 2214, DOT = 905;
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)), A = p(a), B = p(b); t = K.clamp(t, 0, 1); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
/* a plate is a stack of parts: [label, color, height, width] */
const PART = { bun: ['BUN', '#d9a05b', 4, 30], patty: ['PATTY', '#5a321c', 4, 28], cheese: ['CHEESE', '#f2c230', 2, 32], lettuce: ['LETTUCE', '#5fb84f', 2, 34], tomato: ['TOMATO', '#d8342e', 2, 26], top: ['TOP BUN', '#d9a05b', 6, 30],
  cake: ['PANCAKE', '#e8c078', 3, 34], butter: ['BUTTER', '#ffe680', 2, 8], syrup: ['SYRUP', '#8a4a1c', 2, 30], toast: ['TOAST', '#c98f4e', 3, 32], egg: ['EGG', '#ffffff', 3, 20], parsley: ['PARSLEY', '#3f8f3a', 2, 6],
  bread: ['BREAD', '#f1d9a8', 3, 32], pickle: ['PICKLE', '#7fae3a', 2, 10], paper: ['PAPER', '#ffffff', 1, 40], fries: ['FRIES', '#f2c230', 6, 28], salt: ['SALT', '#eeeeee', 1, 20], fish: ['FISH', '#d9a05b', 4, 30], lemon: ['LEMON', '#ffe94a', 3, 8],
  rings: ['RINGS', '#d9a05b', 5, 28], dip: ['DIP', '#f3b0a8', 4, 10], bacon: ['BACON', '#b8452f', 2, 30], hash: ['HASH', '#c98f4e', 4, 30], onion: ['ONION', '#e9d5ef', 2, 24], pie: ['PIE', '#c98f4e', 7, 30], cream: ['CREAM', '#ffffff', 4, 14], cherry: ['CHERRY', '#d8342e', 3, 5] };
function drawStack(c, parts, cx, by, s = 2, burnt) { let y = by; for (const id of parts) { const p = PART[id], h = p[2] * s, w = p[3] * s; y -= h; R(c, cx - w / 2 - 1, y - 1, w + 2, h + 2, INK); R(c, cx - w / 2, y, w, h, burnt === id ? '#1c1a22' : p[1]);
  if (id === 'egg') disc(c, cx, y + h / 2, Math.max(1, s), '#f2c230'); if (id === 'top') { R(c, cx - 8, y + 2, 2, 1, '#fff4dc'); R(c, cx + 4, y + 3, 2, 1, '#fff4dc'); R(c, cx - 1, y + 1, 2, 1, '#fff4dc'); } if (id === 'fries' || id === 'rings') for (let i = 0; i < 5; i++) R(c, cx - w / 2 + 3 + i * (w - 6) / 5, y, 1, h, '#b8862a'); } return y; }
const DISHES = [
  { name: 'Burger', cook: 'grill', it: 'patty', prep: ['onion', 'tomato'], stack: ['bun', 'patty', 'cheese', 'lettuce', 'tomato', 'top'], opt: ['cheese', 'lettuce', 'tomato'], call: 0 },
  { name: 'Pancakes', cook: 'grill', it: 'cake', prep: ['lemon'], stack: ['cake', 'cake', 'cake', 'butter', 'syrup'], opt: ['butter'], call: 2 },
  { name: 'Eggs & Toast', cook: 'grill', it: 'egg', prep: ['pepper', 'mushroom'], stack: ['toast', 'egg', 'egg', 'parsley'], opt: ['parsley'], call: 1 },
  { name: 'Grilled Cheese', cook: 'grill', it: 'melt', prep: ['pickle'], stack: ['bread', 'cheese', 'bread', 'pickle'], opt: ['pickle'], call: 4 },
  { name: 'Fries', cook: 'fry', it: 'FRIES', prep: ['potato'], stack: ['paper', 'fries', 'salt'], opt: ['salt'], call: 3 },
  { name: 'Fish & Chips', cook: 'fry', it: 'FISH', prep: ['potato', 'lemon'], stack: ['paper', 'fries', 'fish', 'lemon'], opt: ['lemon'], call: 3 },
  { name: 'Onion Rings', cook: 'fry', it: 'RINGS', prep: ['onion'], stack: ['paper', 'rings', 'dip'], opt: ['dip'], call: 6 },
  { name: 'Club', cook: 'grill', it: 'bacon', prep: ['tomato', 'lettuce'], stack: ['bread', 'bacon', 'lettuce', 'tomato', 'bread'], opt: ['tomato', 'lettuce'], call: 7 },
  { name: 'Hash & Eggs', cook: 'grill', it: 'hash', prep: ['potato', 'onion'], stack: ['hash', 'egg', 'parsley'], opt: ['parsley'], call: 12 },
  { name: 'Patty Melt', cook: 'grill', it: 'patty', prep: ['onion'], stack: ['bread', 'patty', 'onion', 'cheese', 'bread'], opt: ['onion'], call: 16 }];
const PIE = { name: 'Pie, for a traveler', cook: 'none', stack: ['pie', 'cream', 'cherry'], prep: [] };

/* ---------- 1. chop: the knife travels, you cut on the marks ---------- */
const VEG = { onion: ['ONION', '#e9d5ef', 70, 5], tomato: ['TOMATO', '#d8342e', 60, 4], potato: ['POTATO', '#d9b36b', 90, 6], carrot: ['CARROT', '#f08a2e', 100, 7], pickle: ['PICKLE', '#7fae3a', 70, 5], lettuce: ['LETTUCE', '#5fb84f', 80, 3], pepper: ['PEPPER', '#e0527a', 70, 4], mushroom: ['MUSHROOM', '#cdbfa8', 50, 3], celery: ['CELERY', '#9fd06a', 100, 6], lemon: ['LEMON', '#ffe94a', 50, 4] };
function gChop(E, ctx) {
  const d = ctx.data || {}, n = 2 + (E.d > .5 ? 1 : 0), ids = (d.prep || []).slice(0, n), v = 22 + 16 * E.d; for (const k of K.shuffle(Object.keys(VEG))) if (ids.length < n && !ids.includes(k)) ids.push(k);
  const items = ids.map(id => { const V = VEG[id], x0 = 90 - V[2] / 2; return { nm: V[0], col: V[1], x0, len: V[2], marks: Array.from({ length: V[3] }, (_, i) => ({ x: x0 + V[2] * (i + 1) / (V[3] + 1), q: -1 })) }; });
  const total = items.reduce((a, it) => a + it.marks.length, 0), g = base(E, items.reduce((a, it) => a + (it.len + 26) / v, 0) + 6); let idx = 0, kx = items[0].x0 - 12, sum = 0, err = 0, chop = 0;
  const fin = mul => g.finish(K.clamp((sum - err * .25) / total, 0, 1) * mul, .8);
  g.timeup = () => fin(.6);
  g.update = dt => { if (g.tick(dt)) return; chop = Math.max(0, chop - dt); const it = items[idx]; kx += v * dt; for (const m of it.marks) if (m.q < 0 && kx > m.x + 7) m.q = 0;
    if (kx > it.x0 + it.len + 10) { idx++; E.prog(idx, n); if (idx >= n) { const a = (sum - err * .25) / total; E.cap(a > .85 ? 'Dot: "Even. Good. Even cooks even."' : a > .5 ? 'Dot: "Some of those are doorstops, hon."' : 'Dot: "The knife moves. You cut. That is the deal."'); idx = n - 1; fin(1); } else kx = items[idx].x0 - 12; } };
  g.down = () => { if (g.busy()) return; chop = .12; const it = items[idx]; let best = null; for (const m of it.marks) if (m.q < 0 && (!best || Math.abs(m.x - kx) < Math.abs(best.x - kx))) best = m; const dx = best ? Math.abs(best.x - kx) : 99;
    if (dx <= 3.5) { best.q = 1; sum += 1; g.good(kx, 58); } else if (dx <= 7) { best.q = .7; sum += .7; g.good(kx, 58, .7); } else { err++; g.bad(kx, 58); } };
  g.draw = c => { const it = items[idx]; box(c, 8, 38, 164, 46, WOOD); R(c, 10, 40, 160, 2, '#d9b888'); T(c, it.nm, 8, 8, INK, { s: 2 }); T(c, 'CUT ON THE MARKS', 172, 8, DIM, { align: 'r' }); T(c, (idx + 1) + ' OF ' + n, 172, 16, DIM, { align: 'r' });
    R(c, it.x0 - 1, 51, it.len + 2, 18, INK); R(c, it.x0, 52, it.len, 16, it.col); R(c, it.x0, 52, it.len, 3, mix(it.col, '#ffffff', .4));
    for (const m of it.marks) { if (m.q > 0) { R(c, m.x, 51, 1, 18, INK); R(c, m.x + 1, 52, 1, 16, mix(it.col, '#ffffff', .6)); } else if (m.q === 0) R(c, m.x - 1, 49, 3, 2, BAD); else for (let y = 46; y < 74; y += 3) R(c, m.x, y, 1, 2, GOLD); }
    const ky = chop > 0 ? 50 : 34; R(c, kx - 1, ky - 14, 3, 10, '#5a321c'); R(c, kx - 2, ky - 4, 5, 22, INK); R(c, kx - 1, ky - 3, 3, 20, STEEL); R(c, kx, ky + 16, 1, 3, '#ffffff'); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const m = items[idx].marks.find(q => q.q < 0); return m && Math.abs(kx - m.x) <= 2.5 ? tap(kx, 60) : NO; };
  E.prog(0, n); return g;
}

/* ---------- 2. fry: hold the basket down, lift on the gold ---------- */
const FRY = [['FRIES', 1], ['RINGS', 1.35], ['FISH', .8], ['HASH BITES', 1.1], ['PICKLES', 1.5], ['SHRIMP', 1.25], ['DONUTS', .9], ['CLAMS', 1.45]];
function gFry(E, ctx) {
  const d = ctx.data || {}, n = 2 + (E.d > .4 ? 1 : 0) + (E.d > .75 ? 1 : 0), g = base(E, 10 + n * 8), first = FRY.find(f => f[0] === d.it), list = K.sample(FRY.filter(f => f !== first), first ? n - 1 : n); if (first) list.unshift(first);
  const lo = .62, hi = lo + .2 - .06 * E.d, gauge = E.d < .5; let i = 0, c0 = 0, held = false, dunks = 0, sum = 0, wait = 0, y = 0, verdict = '';
  const next = q => { sum += q; verdict = q >= .8 ? 'GOLDEN!' : q > 0 ? 'OK' : 'BURNT'; if (q >= .8) g.good(90, 50); else g.bad(90, 50); wait = .8; held = false; };
  g.timeup = () => g.finish(sum / n * .6);
  g.update = dt => { if (g.tick(dt)) return; y = K.clamp(y + (held ? 5 : -5) * dt, 0, 1);
    if (wait > 0) { wait -= dt; if (wait <= 0) { i++; c0 = 0; dunks = 0; verdict = ''; E.prog(i, n); if (i >= n) { i = n - 1; E.cap(sum / n > .85 ? 'Tee: "The fryer hums a note higher when it is ready. You heard it."' : 'Dot: "Basket down, basket up. Watch the color."'); g.finish(g.mark(sum / n, n * 6), .6); } } return; }
    if (held) { c0 += list[i][1] * .2 * (1 + .5 * E.d) * dt; if (c0 >= 1) next(0); } };
  g.down = () => { if (!g.busy() && wait <= 0) held = true; };
  g.up = () => { if (!held) return; held = false; if (c0 < .12) return; if (c0 >= lo && c0 <= hi) next(Math.max(.4, 1 - dunks * .15)); else if (c0 > hi) next(0); else { dunks++; verdict = 'PALE. BACK IN.'; g.fl = .2; g.flc = BAD; } };
  const col = q => (q < lo ? mix('#f6e7b0', '#e8a93a', q / lo) : mix('#e8a93a', '#3a2416', (q - lo) / (1 - lo) * 1.3));
  g.draw = c => { box(c, 30, 46, 110, 50, STEEL); R(c, 34, 52, 102, 38, '#d99a1c'); R(c, 34, 52, 102, 2, '#f2c230'); const by = 28 + y * 24;
    if (y > .5) for (let k = 0; k < 7 * (1 - c0) + 2; k++) R(c, 50 + Math.random() * 70, 52 + Math.random() * 6, 2, 2, '#ffe680');
    R(c, 89, by - 12, 3, 14, INK); box(c, 60, by, 60, 30, '#8a8f99'); R(c, 63, by + 3, 54, 24, col(c0)); for (let k = 0; k < 6; k++) R(c, 64 + k * 9, by + 1, 1, 28, '#5b5566'); R(c, 61, by + 14, 58, 1, '#5b5566');
    T(c, list[i][0], 6, 8, INK, { s: 2 }); T(c, i + 1 < n ? 'NEXT: ' + list[i + 1][0] : 'LAST BATCH', 6, 22, DIM); T(c, verdict, 90, 36, verdict === 'GOLDEN!' ? GOOD : BAD, { align: 'c' });
    T(c, 'LIFT ON', 160, 8, DIM, { align: 'c' }); box(c, 150, 16, 20, 12, col((lo + hi) / 2)); T(c, 'THIS', 160, 31, DIM, { align: 'c' });
    if (gauge) { box(c, 146, 46, 8, 50, '#ffffff'); R(c, 147, 95 - hi * 48, 6, (hi - lo) * 48, GOLD); R(c, 148, 95 - c0 * 48, 4, 2, INK); }
    T(c, held ? 'FRYING' : 'HOLD', 14, 70, held ? BAD : INK, { align: 'c' }); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 ? NO : { type: 'hold', x: 90, y: 60, ready: true, release: c0 >= lo + .04 });
  E.prog(0, n); return g;
}

/* ---------- 3. plate: build it in ticket order, ring the bell ---------- */
function gPlate(E, ctx) {
  const dish = ctx.data && ctx.data.stack ? ctx.data : K.pick(DISHES), cut = E.d >= .3 && dish.opt && Math.random() < .65 ? K.pick(dish.opt) : null, stack = dish.stack.filter(p => p !== cut), n = stack.length, g = base(E, 16 + n * 4);
  const ids = [...new Set(stack)]; if (cut) ids.push(cut); for (const k of K.shuffle(Object.keys(PART))) if (ids.length < 8 && !ids.includes(k)) ids.push(k); const tray = K.shuffle(ids), BELL = [146, 6, 28, 26];
  const br = i => [4 + (i % 4) * 44, 104 + (i >> 2) * 23, 42, 20]; let placed = 0, err = 0, rung = 0;
  g.timeup = () => g.finish(placed / n * .5);
  g.update = dt => { g.tick(dt); rung = Math.max(0, rung - dt); };
  g.down = (x, y) => { if (g.busy()) return;
    if (K.hit(BELL, x, y, 2)) { if (placed >= n) { rung = .5; g.good(160, 20); E.cap('Lorraine: "Hot plate! Walking!"'); g.finish(g.mark(K.clamp(1 - err * .2, 0, 1), 4 + n * 1.7), .9); } else { err++; g.bad(160, 20); E.cap('Not yet. The plate is not built.'); } return; }
    for (let i = 0; i < 8; i++) if (K.hit(br(i), x, y)) { if (placed < n && tray[i] === stack[placed]) { placed++; g.good(x, y); } else { err++; g.bad(x, y); if (tray[i] === cut) E.cap('The ticket says NO ' + PART[cut][0] + '.'); } return; } };
  g.draw = c => { K.card(c, 3, 3, 66, 96); K.wrap(dish.name.toUpperCase(), 15).forEach((l, i) => T(c, l, 6, 7 + i * 6, BAD)); const y0 = dish.name.length > 15 ? 22 : 16; T(c, 'BOTTOM UP:', 6, y0, DIM);
    stack.forEach((p, i) => T(c, (i + 1) + ' ' + PART[p][0], 6, y0 + 8 + i * 7, i < placed ? GOOD : i === placed ? INK : '#8a8272', i === placed ? { bg: '#ffe680' } : null)); if (cut) T(c, 'NO ' + PART[cut][0] + '!', 6, y0 + 10 + n * 7, BAD);
    R(c, 78, 86, 62, 4, INK); R(c, 80, 85, 58, 3, '#ffffff'); R(c, 72, 83, 74, 3, INK); R(c, 73, 82, 72, 3, '#ffffff'); drawStack(c, stack.slice(0, placed), 109, 82, 2);
    const by = rung > 0 ? 2 : 0; disc(c, 160, 22 + by, 9, INK); disc(c, 160, 22 + by, 8, placed >= n ? GOLD : '#b9b2a2'); R(c, 150, 28 + by, 21, 3, INK); R(c, 159, 10 + by, 3, 3, INK); T(c, 'BELL', 160, 36, placed >= n ? INK : '#8a8272', { align: 'c' });
    tray.forEach((p, i) => { const r = br(i); K.btn(c, r, null, {}); R(c, r[0] + 3, r[1] + 4, 5, 10, PART[p][1]); R(c, r[0] + 3, r[1] + 4, 5, 1, INK); R(c, r[0] + 3, r[1] + 13, 5, 1, INK); T(c, PART[p][0], r[0] + 11, r[1] + 6, INK); }); g.fx(c); };
  g.want = () => (g.busy() ? NO : placed < n ? mid(br(tray.indexOf(stack[placed]))) : mid(BELL));
  return g;
}

/* ---------- 4. dishes: scrub. (data.grill: the flat top at open and close) ---------- */
function gDishes(E, ctx) {
  const top = !!(ctx.data && ctx.data.grill), n = top ? 1 : 2 + (E.d > .5 ? 1 : 0), per = (top ? 5 : 3) + Math.round(E.d * 2), g = base(E, 12 + n * per * 2.2), hp0 = 30 + 20 * E.d;
  const mk = () => Array.from({ length: per }, (_, i) => { const a = i / per * 6.28 + Math.random(), r = top ? 0 : 8 + Math.random() * 16; return top ? { x: 30 + i * (120 / (per - 1)), y: 36 + (i % 2) * 28 + Math.random() * 6, hp: hp0 } : { x: 90 + Math.cos(a) * r, y: 50 + Math.sin(a) * r, hp: hp0 }; });
  let blobs = mk(), pi = 0, cleared = 0, last = null, wait = 0, pos = null; const total = n * per;
  g.timeup = () => g.finish(cleared / total * .5);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { pi++; E.prog(pi, n); if (pi >= n) { E.cap(top ? 'Dot: "You can see your face in it. Do not look too long."' : 'Tee: "Plates are warm. You do not have to ask anymore."'); g.finish(g.mark(1, 5 + total * 1.6), .6); } else blobs = mk(); } } };
  const scrub = (x, y) => { if (g.busy() || wait > 0) return; pos = [x, y]; if (last) sweep(last[0], last[1], x, y, (sx, sy, l) => { for (const b of blobs) if (b.hp > 0 && Math.hypot(sx - b.x, sy - b.y) <= 9) { b.hp -= l; if (b.hp <= 0) { cleared++; g.good(b.x, b.y); } } }); last = [x, y]; if (blobs.every(b => b.hp <= 0)) wait = .45; };
  g.down = (x, y) => { last = null; scrub(x, y); }; g.move = scrub; g.up = () => { last = null; pos = null; };
  g.draw = c => { if (top) { box(c, 8, 16, 164, 70, '#4a4a55'); R(c, 10, 18, 160, 3, '#6b6b78'); T(c, 'SCRAPE THE FLAT TOP', 90, 6, INK, { align: 'c' }); } else { box(c, 14, 6, 152, 92, STEEL); R(c, 18, 10, 144, 84, '#9fd0ea'); const sl = wait > 0 ? (1 - wait / .45) * 80 : 0; disc(c, 90 + sl, 50, 36, INK); disc(c, 90 + sl, 50, 35, '#ffffff'); ring(c, 90 + sl, 50, 27, '#d8d0bd'); T(c, 'PLATE ' + Math.min(n, pi + 1) + '/' + n, 20, 12, INK); }
    for (const b of blobs) if (b.hp > 0) { disc(c, b.x, b.y, 3 + b.hp / 12, top ? '#1c1a22' : '#8a5a2b'); R(c, b.x - 1, b.y - 1, 2, 2, top ? '#5a321c' : '#5a321c'); }
    if (pos) { box(c, pos[0] - 7, pos[1] - 5, 14, 10, '#ffe94a'); R(c, pos[0] - 6, pos[1] - 4, 12, 3, '#5fb84f'); for (let k = 0; k < 3; k++) disc(c, pos[0] - 8 + Math.random() * 16, pos[1] - 8 + Math.random() * 16, 1, '#ffffff'); } g.fx(c); };
  g.want = () => { if (g.busy() || wait > 0) return NO; const b = blobs.find(q => q.hp > 0); if (!b) return NO; const a = [b.x - 10, b.y], z = [b.x + 10, b.y]; return { type: 'drag', x: a[0], y: a[1], tx: z[0], ty: z[1], via: [z, a, z, a, z, a], ready: true }; };
  E.prog(0, n); return g;
}

/* ---------- 5. grill (tier 2): the flat top. Several at once, flip in the window, never press ---------- */
const GR = { patty: ['BURGER', 4, 1, '#d98a8a', '#5a321c'], cake: ['PANCAKE', 3, 1, '#f6e7b0', '#d9a05b'], egg: ['EGG', 3.2, 0, '#f4f4f4', '#ffffff'], melt: ['MELT', 3.4, 1, '#f1d9a8', '#c98f4e'], bacon: ['BACON', 2.6, 1, '#e59a9a', '#8a2f22'], hash: ['HASH', 3.8, 1, '#e8d9a8', '#b8862a'] };
function gGrill(E, ctx) {
  const d = ctx.data || {}, ns = ctx.level >= 4 ? 4 : 3, m = 3 + Math.round(E.d * 2), g = base(E, 16 + m * 5), win = 2.2 - .8 * E.d, keys = Object.keys(GR), queue = Array.from({ length: m }, (_, i) => (i === 0 && GR[d.it] ? d.it : K.pick(keys)));
  const slots = Array.from({ length: ns }, (_, i) => ({ x: ns === 4 ? 30 + i * 40 : 40 + i * 50, y: 54, it: null })); let sum = 0, doneN = 0;
  const out = (s, q) => { sum += q; doneN++; if (q > .5) g.good(s.x, s.y); else g.bad(s.x, s.y); s.it = null; E.prog(doneN, m); if (doneN >= m) { E.cap(sum / m > .85 ? 'Dot: "That is my grill and you did not embarrass it."' : 'Dot: "Do not press the burger. You are cooking it, not arguing with it."'); g.finish(g.mark(sum / m, m * 4.5), .8); } };
  g.timeup = () => g.finish(sum / m * .6);
  g.update = dt => { if (g.tick(dt)) return; for (const s of slots) if (s.it) { const o = s.it, Tm = GR[o.k][1] / (1 + .3 * E.d); o.p += dt / Tm; if (o.p > 1 + (win + 1) / Tm) out(s, 0); } };
  g.down = (x, y) => { if (g.busy()) return; const s = slots.find(q => Math.abs(x - q.x) <= 19 && y > 22 && y < 92); if (!s) return;
    if (!s.it) { if (queue.length) { s.it = { k: queue.shift(), p: 0, side: 0, pen: 0 }; E.beat(.5); } return; } const o = s.it, Tm = GR[o.k][1] / (1 + .3 * E.d);
    if (o.p < 1) { o.pen += .25; g.bad(s.x, s.y); E.cap(o.k === 'cake' ? 'Dot: "Pancake tells you when. Bubbles, then quiet. Then."' : 'Too soon. Leave it alone.'); }
    else if (o.p <= 1 + win / Tm) { if (o.side === 0 && GR[o.k][2]) { o.side = 1; o.p = 0; g.good(s.x, s.y); } else out(s, Math.max(.3, 1 - o.pen)); } else out(s, Math.max(0, .5 - o.pen)); };
  g.draw = c => { box(c, 4, 22, 172, 66, '#4a4a55'); R(c, 6, 24, 168, 3, '#6b6b78'); T(c, queue.length ? 'NEXT: ' + GR[queue[0]][0] + (queue.length > 1 ? '  +' + (queue.length - 1) : '') : 'RAIL IS CLEAR', 6, 8, INK); T(c, doneN + '/' + m + ' OFF', 174, 8, DIM, { align: 'r' });
    for (const s of slots) { const o = s.it; if (!o) { ring(c, s.x, s.y, 14, '#6b6b78'); if (queue.length) T(c, 'TAP', s.x, s.y - 2, '#8a8f99', { align: 'c' }); continue; } const G0 = GR[o.k], Tm = G0[1] / (1 + .3 * E.d), rdy = o.p >= 1 && o.p <= 1 + win / Tm, late = o.p > 1 + win / Tm, col = late ? '#1c1a22' : mix(o.side ? G0[4] : G0[3], G0[4], o.side ? .2 + o.p * .5 : o.p * .6);
      if (o.k === 'bacon') { for (let k = -1; k <= 1; k++) { R(c, s.x - 12, s.y + k * 7 - 3, 24, 5, INK); R(c, s.x - 11, s.y + k * 7 - 2, 22, 3, col); } } else if (o.k === 'melt') box(c, s.x - 12, s.y - 12, 24, 24, col); else { disc(c, s.x, s.y, 13, INK); disc(c, s.x, s.y, 12, col); }
      if (o.k === 'egg') disc(c, s.x + 1, s.y, 4, o.p >= 1 ? '#f2c230' : '#ffd84a'); if (o.k === 'cake' && !o.side) { const nb = o.p < 1 ? Math.floor(o.p * 9) : 9; for (let k = 0; k < nb; k++) R(c, s.x - 8 + (k * 7) % 17, s.y - 7 + (k * 5) % 15, o.p < 1 && (g.t * 6 + k) % 2 < 1 ? 2 : 1, o.p < 1 && (g.t * 6 + k) % 2 < 1 ? 2 : 1, '#8a5a2b'); }
      if (o.k === 'patty') { R(c, s.x - 6, s.y - 3, 12, 1, mix(col, '#000000', .3)); R(c, s.x - 6, s.y + 2, 12, 1, mix(col, '#000000', .3)); }
      K.bar(c, s.x - 13, s.y + 17, 26, K.clamp(o.p, 0, 1), rdy ? GOLD : late ? BAD : '#f08a2e'); if (rdy) { ring(c, s.x, s.y, 15 + Math.sin(g.t * 10), GOLD); T(c, o.side || !G0[2] ? 'OFF!' : 'FLIP!', s.x, s.y + 23, INK, { align: 'c', bg: GOLD }); } else T(c, late ? 'BURNING' : o.side ? 'SIDE 2' : G0[0], s.x, s.y + 23, late ? BAD : '#d8d0bd', { align: 'c' }); }
    g.fx(c); };
  g.want = () => { if (g.busy()) return NO; for (const s of slots) if (s.it) { const Tm = GR[s.it.k][1] / (1 + .3 * E.d); if (s.it.p >= 1.02 && s.it.p <= 1 + win / Tm) return tap(s.x, s.y); } const e = slots.find(s => !s.it); return e && queue.length ? tap(e.x, e.y) : NO; };
  E.prog(0, m); return g;
}

/* ---------- 6. ticket (tier 2): Lorraine calls it like a telegram from a boat ---------- */
const CALLS = [['BURN ONE', 'Burger'], ['ADAM AND EVE ON A RAFT', 'Two eggs on toast'], ['STACK OF THREE, DROWN THEM', 'Pancakes, extra syrup'], ['FROG STICKS', 'Fries'], ['JACK', 'Grilled cheese'], ['WRECK EM', 'Scrambled eggs'], ['PIN A ROSE ON IT', 'Add onion'],
  ['TAKE IT THROUGH THE GARDEN', 'Add lettuce and tomato'], ['HOCKEY PUCK', 'Burger, well done'], ['PAINT IT RED', 'With ketchup'], ['CLUCK AND GRUNT', 'Eggs and bacon'], ['HOLD THE GRASS', 'No lettuce'], ['SWEEP THE KITCHEN', 'Hash'], ['ON THE HOOF', 'Cooked rare'],
  ['IN THE ALLEY', 'On the side'], ['SHINGLE WITH A SHIMMY', 'Toast with jam'], ['DRAG IT THROUGH WISCONSIN', 'Add cheese'], ['EIGHTY-SIX IT', 'We are out of it']];
function gTicket(E, ctx) {
  const d = ctx.data || {}, rounds = 4, per = 8 - 2.5 * E.d, g = base(E, rounds * (per + 1.2) + 3), first = CALLS[d.call] || null, qs = K.sample(CALLS.filter(q => q !== first), first ? rounds - 1 : rounds); if (first) qs.unshift(first);
  let r = -1, left = 0, wait = 0, right = 0, sum = 0, opts = [], flash = null, said = '', res = '';
  const ask = () => { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.bins([], () => {}); E.cap(sum / rounds > .85 ? 'Lorraine: "You speak diner now, honey."' : 'Lorraine: "You will pick it up. I did, in 1989."'); g.finish(sum / rounds, .7); return; }
    const q = qs[r]; opts = K.shuffle([q[1], ...K.sample(CALLS.filter(o => o !== q), 2).map(o => o[1])]); right = opts.indexOf(q[1]); left = per; said = q[0] + '!'; res = ''; flash = E.bins(opts, pick); };
  const pick = i => { if (g.busy() || wait > 0) return; const ok = i === right; sum += ok ? (left > per * .35 ? 1 : .85) : 0; if (flash) flash(i, ok); if (ok) g.good(90, 40); else g.bad(90, 40); res = (ok ? 'YES: ' : 'NO: ') + qs[r][1].toUpperCase(); wait = ok ? .6 : 1.3; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) ask(); return; } left -= dt; if (left <= 0) { g.bad(90, 40); res = 'IT WAS: ' + qs[r][1].toUpperCase(); wait = 1.1; } };
  g.draw = c => { R(c, 0, 4, E.W, 3, STEEL2); for (let i = 0; i < rounds; i++) { box(c, 96 + i * 20, 5, 16, 22, i < r ? '#d8d0bd' : '#ffffff'); R(c, 99 + i * 20, 10, 10, 1, DIM); R(c, 99 + i * 20, 14, 8, 1, DIM); if (i === r) R(c, 96 + i * 20, 27, 16, 2, GOLD); }
    bigFace(c, 6, 30, LORRAINE, res[0] === 'Y' ? 1 : res ? -1 : 0, 2); T(c, 'LORRAINE', 18, 58, DIM, { align: 'c' }); K.bubble(c, 36, 32, 138, K.wrap(said, 33), { tail: false });
    if (E.d < .4 && r >= 0 && !res) { R(c, 36, 60, 138, 16, '#ffe680'); T(c, 'DOT\'S NOTE: ' + qs[r][0].split(' ')[0] + '...', 39, 62, DIM); T(c, '= ' + qs[r][1].toUpperCase(), 39, 69, INK); }
    T(c, res, 90, 82, res[0] === 'Y' ? GOOD : BAD, { align: 'c' }); if (wait <= 0) K.bar(c, 36, 92, 138, left / per); T(c, 'WHAT DID SHE ORDER?', 90, 98, DIM, { align: 'c' }); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || r < 0 ? NO : { type: 'bin', i: right, ready: true });
  ask(); return g;
}

/* ---------- 7. pass (tier 3, the responsibility): send it, fix it or refire it ---------- */
function gPass(E) {
  const rounds = 5, per = 9 - 3 * E.d, g = base(E, rounds * (per + 1.3) + 3); let r = -1, left = 0, wait = 0, sum = 0, cur = null, res = '', flash = null;
  const mkRound = () => { const dish = K.pick(DISHES), cut = dish.opt && Math.random() < .5 ? K.pick(dish.opt) : null, want = dish.stack.filter(p => p !== cut), side = dish.cook === 'fry' ? null : K.pick(['FRIES', 'RINGS', null]);
    const f = Math.random() < .42 ? 'ok' : K.pick(['cold', 'burnt', 'missing', cut ? 'extra' : 'missing', side ? 'side' : 'cold', side ? 'noside' : 'burnt']); let got = want.slice(), gotSide = side, hot = true, burnt = null;
    if (f === 'cold') hot = false; if (f === 'burnt') burnt = want.find(p => ['patty', 'cake', 'toast', 'fish', 'bacon', 'hash', 'fries', 'rings', 'bread', 'pie'].includes(p)) || want[0];
    if (f === 'missing') got.splice(K.irnd(1, got.length - 1), 1); if (f === 'extra') got = dish.stack.slice(); if (f === 'side') gotSide = side === 'FRIES' ? 'RINGS' : 'FRIES'; if (f === 'noside') gotSide = null;
    return { dish, cut, want, side, got, gotSide, hot, burnt, ans: f === 'ok' ? 0 : f === 'cold' || f === 'burnt' ? 2 : 1, why: { ok: 'IT WAS RIGHT', cold: 'COLD: NO STEAM', burnt: 'BURNT', missing: 'A PART IS MISSING', extra: 'SAID NO ' + (cut ? PART[cut][0] : ''), side: 'WRONG SIDE', noside: 'NO SIDE ON IT' }[f], table: K.irnd(1, 9) }; };
  const ask = () => { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.bins([], () => {}); E.cap(sum / rounds > .85 ? 'Lorraine: "Nothing came back. Nothing. Mark the calendar."' : 'Tee: "I forgot the pickle. I saw you see it."'); g.finish(sum / rounds, .7); return; } cur = mkRound(); left = per; res = ''; flash = E.bins(['Send it', 'Fix it', 'Refire'], pick); };
  const pick = i => { if (g.busy() || wait > 0) return; const ok = i === cur.ans; sum += ok ? (left > per * .3 ? 1 : .85) : 0; if (flash) flash(i, ok); if (ok) g.good(124, 50); else g.bad(124, 50); res = (ok ? 'RIGHT: ' : 'NO: ') + cur.why; wait = ok ? .7 : 1.5; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) ask(); return; } left -= dt; if (left <= 0) { g.bad(124, 50); res = 'SLOW: ' + cur.why; wait = 1.2; } };
  g.draw = c => { const o = cur; K.card(c, 3, 3, 70, 88); T(c, 'TABLE ' + o.table, 6, 6, DIM); K.wrap(o.dish.name.toUpperCase(), 16).forEach((l, i) => T(c, l, 6, 13 + i * 6, BAD)); const y0 = o.dish.name.length > 16 ? 27 : 21;
    o.want.forEach((p, i) => T(c, (i + 1) + ' ' + PART[p][0], 6, y0 + i * 6, INK)); let y = y0 + o.want.length * 6 + 1; if (o.cut) { T(c, 'NO ' + PART[o.cut][0], 6, y, BAD); y += 6; } T(c, 'SIDE: ' + (o.side || 'NONE'), 6, y, INK); T(c, 'MUST BE HOT', 6, y + 6, INK);
    R(c, 78, 20, 98, 62, '#e8dcc0'); R(c, 78, 76, 98, 6, STEEL2); T(c, 'THE PASS', 127, 10, INK, { align: 'c' }); R(c, 88, 72, 64, 4, INK); R(c, 89, 71, 62, 3, '#ffffff'); const topY = drawStack(c, o.got, 114, 71, 1.6, o.burnt);
    if (o.gotSide) { if (o.gotSide === 'FRIES') { for (let k = 0; k < 6; k++) { R(c, 152 + k * 3, 58 - (k % 3) * 2, 3, 14, INK); R(c, 153 + k * 3, 59 - (k % 3) * 2, 1, 12, '#f2c230'); } } else { ring(c, 158, 62, 5, INK, 2); ring(c, 164, 66, 5, INK, 2); ring(c, 158, 62, 4, '#d9a05b'); ring(c, 164, 66, 4, '#d9a05b'); } T(c, o.gotSide, 162, 26, DIM, { align: 'c' }); }
    if (o.hot) for (let k = 0; k < 3; k++) for (let s = 0; s < 8; s++) R(c, 104 + k * 10 + Math.sin(g.t * 4 + s * .9 + k) * 2, topY - 4 - s * 2, 1, 1, '#ffffff'); if (o.burnt) for (let k = 0; k < 3; k++) R(c, 108 + k * 6, topY - 6 - ((g.t * 12 + k * 5) % 10), 2, 2, '#5b5566');
    T(c, res, 127, 86, res[0] === 'R' ? GOOD : BAD, { align: 'c' }); if (wait <= 0) K.bar(c, 3, 96, 174, left / per); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || !cur ? NO : { type: 'bin', i: cur.ans, ready: true });
  ask(); return g;
}

/* ---------- 8. fire (tier 3): fire each dish so the whole table lands at the bell ---------- */
const FIRE = [['FISH', 8], ['BURGER', 6], ['PANCAKES', 5], ['EGGS', 3], ['FRIES', 4], ['RINGS', 3], ['MELT', 5], ['HASH', 4], ['BACON', 2], ['CLUB', 4], ['STEAK', 9], ['SOUP', 2]];
function gFire(E) {
  const n = 3 + (E.d > .7 ? 1 : 0), sc = .8, rows = K.sample(FIRE, n).sort((a, b) => b[1] - a[1]).map(f => ({ nm: f[0], dur: f[1] * sc, at: null, q: -1 })), D = rows[0].dur + 2.4, tot = D + 1.3, g = base(E, tot + 3), ghost = E.d < .7, pitch = n === 4 ? 21 : 26;
  const X = t => 62 + t / tot * 112, ry = i => 10 + i * pitch; let now = 0;
  const fin = () => { const s = rows.reduce((a, r) => a + Math.max(0, r.q), 0) / n; E.cap(s > .85 ? 'Lorraine: "Table four, all together. That is the job, honey."' : s > .4 ? 'Lorraine: "The fries waited on the fish. They know."' : 'Dot: "Longest first. Count back from the bell."'); g.finish(s, .9); };
  g.timeup = fin;
  g.update = dt => { if (g.tick(dt)) return; now += dt; for (const r of rows) if (r.at !== null && r.q < 0 && now >= r.at + r.dur) { const e = Math.abs(r.at + r.dur - D); r.q = e <= .45 ? 1 : e <= .9 ? .7 : e <= 1.6 ? .4 : .1; if (r.q >= .7) g.good(X(D), ry(rows.indexOf(r)) + 8); else g.bad(X(D), ry(rows.indexOf(r)) + 8); }
    if (now >= tot || rows.every(r => r.q >= 0)) fin(); };
  g.down = (x, y) => { if (g.busy()) return; const i = rows.findIndex((r, k) => y >= ry(k) - 1 && y < ry(k) + pitch - 2); if (i >= 0 && rows[i].at === null) { rows[i].at = now; E.beat(.6); K.spark(g.parts, X(now), ry(i) + 8, '#f08a2e', 5); } };
  g.draw = c => { T(c, 'FIRE!', 4, 2, BAD); T(c, 'BELL', X(D), 2, INK, { align: 'c' });
    rows.forEach((r, i) => { const y = ry(i), h = pitch - 5; box(c, 3, y, 174, h, r.at === null ? '#fff4dc' : '#e8dcc0'); T(c, r.nm, 6, y + 3, INK); T(c, Math.round(r.dur / sc) + ' MIN', 6, y + 10, DIM);
      if (ghost && r.at === null) { c.globalAlpha = .45; box(c, X(D - r.dur), y + 4, X(D) - X(D - r.dur), h - 8, '#ffe680', DIM); c.globalAlpha = 1; }
      if (r.at !== null) { const e = Math.min(now, r.at + r.dur); R(c, X(r.at), y + 4, X(e) - X(r.at), h - 8, r.q < 0 ? '#f08a2e' : r.q >= .7 ? GOOD : BAD); if (r.q >= 0) T(c, r.q >= 1 ? 'HOT' : r.q >= .7 ? 'OK' : r.at + r.dur < D ? 'EARLY' : 'LATE', X(r.at) + 2, y + 6, '#ffffff'); } else if (now < D - r.dur + .3) T(c, 'TAP', 54, y + 6, '#8a8272', { align: 'r' }); });
    for (let s = 0; s <= tot / sc; s++) R(c, X(s * sc), 8, 1, 2, DIM); R(c, X(D), 8, 2, n * pitch, GOLD); R(c, X(now), 8, 1, n * pitch, INK); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const i = rows.findIndex(r => r.at === null && now >= D - r.dur - .08); return i < 0 ? NO : tap(100, ry(i) + 8); };
  return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'line_cook',
  tiers: [
    { name: 'Prep cook', does: 'Knife work, the fryer, plating to the ticket, the dish rack', tease: [
      { who: 'dot', text: 'One day the flat top is yours, hon. Not today. Today you feed it.' }, { who: 'lorraine', text: 'When I call an order it sounds like a telegram from a boat. You will pick it up.' },
      { who: 'tee', text: 'Dot flips four things at once and never looks. I counted. Four.' }, { who: 'dot', text: 'Pancake tells you when to flip. You will learn to hear it.' }] },
    { name: 'Line cook', welcome: { by: "dot", text: "Line cook. The flat top is yours, and you take Lorraine's calls. She talks diner. I will translate, once." }, does: 'The flat top, and reading Lorraine\'s calls off the rail', tease: [
      { who: 'dot', text: 'Somebody has to stand at the pass and say no to a plate. It is harder than cooking it.' }, { who: 'lorraine', text: 'A table of six wants six plates at once, honey. Somebody counts that backwards.' },
      { who: 'tee', text: 'When you run the pass, will you tell me if my plates are wrong? Quietly?' }, { who: 'dot', text: 'I fire the tables. One day I sit down and you fire the tables.' }] },
    { name: 'Sous chef', welcome: { by: "dot", text: "Sous chef. You run the pass and you fire the tables. Nothing leaves cold, and a table eats together." }, does: 'Run the pass: check every plate, fire whole tables to land together' }],
  tasks: [
    { id: 'scrape_grill', name: 'Scrape the Flat Top', station: 'grill', minutes: 4, anim: 'work', bonus: .75, tier: 2 }, { id: 'expedite', name: 'Run the Pass', station: 'pass_window', minutes: 3, anim: 'stand', bonus: 1.25, tier: 3 },
    { id: 'fire_table', name: 'Fire the Table', station: 'ticket_rail', minutes: 4, anim: 'talk', bonus: 1.5, tier: 3 }],
  firstDay: { by: "dot", hello: "First day, hon. Tee shows you the knife and the fryer. Lorraine calls, you cook. I taste everything. Everything.",
    phases: { open: "Mise en place. Chop it now or chase it all day.", rush: "Lunch rush. Lorraine calls it, you plate it, ring the bell.", lull: "Afternoon lull. Dishes. Then more dishes.", rush2: "Dinner rush. Same as lunch, but they stay longer.", close: "Closing. Scrub down. The flat top first." }, bye: "You kept up. Most do not, first day. Pie is on the counter. Take a slice." },
  games: {
    chop: { teach: { by: "tee", lines: ["The knife slides along the board.", "Tap to cut each time it sits on a dotted mark.", "Even pieces cook evenly. Off the mark is waste."] }, title: 'Knife Work', hint: 'Tap to cut each time the knife is on a dotted mark.', tier: 1, make: gChop },
    fry: { teach: { by: "tee", lines: ["Hold to lower the basket into the oil.", "Watch the color. The swatch shows done.", "Let go when the color matches the swatch."] }, title: 'The Fryer', hint: 'Hold to lower the basket. Let go when the color matches the swatch.', tier: 1, make: gFry },
    plate: { teach: { by: "dot", lines: ["The ticket lists the parts, bottom to top.", "Tap them in that order to build the plate.", "Then ring the bell. Lorraine is waiting."] }, title: 'Plate It', hint: 'Tap the parts in ticket order, bottom up. Then ring the bell.', tier: 1, tall: true, make: gPlate },
    dishes: { teach: { by: "tee", lines: ["Rub back and forth over every spot.", "A spot is gone when it stops showing.", "All of them. Dot checks with her thumb."] }, title: 'Scrub', hint: 'Rub back and forth over every spot.', tier: 1, make: gDishes },
    grill: { teach: { by: "dot", lines: ["Tap a ring to lay one down on the flat top.", "Tap again when it says FLIP. Again on OFF.", "Never early. Early is raw."] }, title: 'The Flat Top', hint: 'Tap a ring to lay one down. Tap on FLIP, tap again on OFF. Never early.', tier: 2, make: gGrill },
    ticket: { teach: { by: "lorraine", lines: ["I call it in diner talk. You pick what I mean.", "Tap the dish before the bar runs out.", "Adam and Eve on a raft: two eggs on toast."] }, title: 'Lorraine Calls It', hint: 'Pick what the call means before the bar runs out.', tier: 2, make: gTicket },
    pass: { teach: { by: "dot", lines: ["Check the plate against the ticket.", "A wrong part: FIX. Cold or burnt: REFIRE.", "If it is right, it goes. Do not hold good food."] }, title: 'The Pass', hint: 'Check the plate against the ticket. Wrong part: fix. Cold or burnt: refire.', tier: 3, make: gPass },
    fire: { teach: { by: "dot", lines: ["Each dish has a box on the line.", "Tap a dish when the line reaches its box.", "So everything for the table finishes at the bell."] }, title: 'Fire the Table', hint: 'Tap each dish when the line reaches its box, so all finish at the bell.', tier: 3, make: gFire },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier;
    const ticket = () => { const d = h.pick(DISHES), st = [];
      if (T3 >= 2) { st.push(s('read_ticket', { game: 'ticket', data: d })); st.push(d.cook === 'fry' ? s('fry', { game: 'fry', data: d }) : s('grill', { game: 'grill', data: d })); st.push(s('plate_up', { item: 'box' })); }
      else { st.push(s('read_ticket')); st.push(d.cook === 'fry' ? s('fry', { game: 'fry', data: d }) : s('prep', { game: 'chop', data: d })); st.push(s('plate_up', { game: 'plate', data: d, item: 'box' })); }
      return { title: 'Ticket: ' + d.name + (T3 < 2 && d.cook === 'grill' ? ' (Dot grills)' : ''), steps: st }; };
    const plates = { id: 'plates', tier: 2, every: [30, 40], first: 14, max: 1, patience: 120, make: () => ({ title: 'Dot has plates waiting', steps: [s('plate_up', { name: 'Plate for Dot', game: 'plate', item: 'box' })] }) };
    const prep = { id: 'prep', tier: 2, every: [20, 28], first: 9, max: 1, make: () => ({ title: 'Lorraine: "We are out of onions!"', steps: [s('prep', { game: 'chop', data: { prep: ['onion'] } })] }) };
    const exped = { id: 'exped', tier: 3, every: [24, 32], first: 6, max: 1, patience: 125, make: () => ({ title: 'Tee has plates up', steps: [s('expedite', { game: 'pass' })] }) };
    const dishes = { id: 'dishes', filler: 1, make: () => ({ title: 'Between tickets', steps: [s('wash_dishes', { game: 'dishes' })] }) };
    const tk = (a, b) => ({ id: 'ticket', every: [a, b], first: 1, max: T3 >= 2 ? 2 : 1, patience: 130, make: ticket });
    return [
      { id: 'open', name: 'Mise en place', share: .1, say: 'Dot: "Apron. Hat. Rule one: hot plate, you say hot plate."', must: [
        { id: 'top', tier: 2, make: () => ({ title: 'Season the flat top', steps: [s('scrape_grill', { game: 'dishes', data: { grill: 1 } })] }) },
        { id: 'mise', make: () => ({ title: 'Mise en place', steps: [s('prep', { name: 'Cut for Lunch', game: 'chop' })] }) },
        { id: 'oil', make: () => ({ title: 'Test the fryer', steps: [s('fry', { name: 'Test Batch', game: 'fry' })] }) }] },
      { id: 'rush', name: 'Lunch rush', share: .28, say: 'Lorraine: "Doors! Burn one, take it through the garden, and pin a rose on it!"', stream: [tk(10, 14), prep, exped, plates] },
      { id: 'lull', name: 'Afternoon lull', share: .2, say: 'Dot: "If you are standing still, wipe something."', stream: [tk(22, 30),
        { id: 'quill', every: [16, 24], first: 10, limit: 1, patience: 145, make: () => ({ title: 'A traveler in a hat', steps: [s('read_ticket'), s('plate_up', { name: 'Plate the Pie', game: 'plate', data: PIE, item: 'box' })] }) },
        { id: 'dinner', every: [26, 34], first: 20, max: 1, make: () => ({ title: 'Prep for dinner', steps: [s('prep', { name: 'Cut for Dinner', game: 'chop' })] }) }, dishes] },
      { id: 'rush2', name: 'Dinner rush', share: .26, say: 'Lorraine: "Yard crew is in. They want everything and they want it together."', stream: [tk(10, 14), exped, plates], must: [
        { id: 'six', tier: 3, make: () => ({ title: 'Yard crew: table of six', steps: [s('fire_table', { as: 'fire', run: async ctx => { const a = await ctx.play('fire'); if (a === null) return null; const b = await ctx.play('pass'); return b === null ? null : (a + b) / 2; } })] }) }] },
      { id: 'close', name: 'Closing', share: .16, say: 'Dot: "Last ticket is in. I am not tired. This is my face."', must: [
        { id: 'top', tier: 2, make: () => ({ title: 'Scrape the flat top', steps: [s('scrape_grill', { game: 'dishes', data: { grill: 1 } })] }) },
        { id: 'last', tier: 3, make: () => ({ title: 'The last table of the night', steps: [s('fire_table', { name: 'Fire the Last Table', game: 'fire' })] }) },
        { id: 'rack', make: () => ({ title: 'The last rack', steps: [s('wash_dishes', { name: 'The Last Rack', game: 'dishes' })] }) },
        { id: 'meal', make: () => ({ title: 'Staff meal', steps: [s('plate_up', { name: 'Plate Your Own', game: 'plate' })] }) }] }];
  },
  goals: [
    { id: 'nocold', text: 'No ticket dies on the rail', bonus: 3, test: s => s.missed === 0 && s.tasks > 0 },
    { id: 'plates', text: 'Every plate built to the ticket', bonus: 4, test: s => s.count('plate') > 1 && s.min('plate') >= .78 },
    { id: 'fryer', text: 'Nothing burnt in the fryer', bonus: 3, test: s => s.count('fry') > 0 && s.min('fry') >= .55 },
    { id: 'knife', text: 'Knife work averages 3 stars', bonus: 3, test: s => s.count('chop') > 0 && s.avg('chop') >= .85 },
    { id: 'book', text: 'Open and close by the book', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'pucks', tier: 2, text: 'No hockey pucks: the flat top 2 stars or better', bonus: 4, test: s => s.count('grill') > 0 && s.min('grill') >= .55 },
    { id: 'diner', tier: 2, text: 'Speak diner: Lorraine never repeats herself', bonus: 3, test: s => s.count('ticket') > 0 && s.avg('ticket') >= .9 },
    { id: 'pass', tier: 3, text: 'Nothing wrong leaves the pass', bonus: 5, test: s => s.count('pass') > 0 && s.min('pass') >= .8 },
    { id: 'six', tier: 3, text: 'The table of six lands together', bonus: 5, test: s => s.best('fire') >= .85 }],
  pace: 4,
};
export const order = 127;
export function init(G) { G.jobGames.register(SPEC); }
