// jobgames/florist.js — FLORIST in the Conservatory flower room, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, round 2.
//
// DESIGN. The fantasy: cold water, early boxes, and Perpetua Lindo, who talks to hydrangeas sternly and to people only after nine. A bouquet is a sentence, not a list,
// and the job is learning to write one. You start as the bucket hand. The core loop is keeping flowers alive and getting them out of the door: strip every leaf that
// would sit under the water and snip each stem at its mark (CONDITION), rotate the cooler so the oldest bucket is at the front (COOLER), and fold, pick the ribbon and
// tie what Pet has made (WRAP). The shift has a shape the old job already had: the morning boxes with the shop shut, the shop opening, the ten o'clock van (Hank and
// Petunia do not wait), a quiet bench where Mr. Babbage turns up, and the second van and the close. Tier 2 (Florist's assistant) lets you make the orders: read the
// card and choose a focal flower, a filler and a green that say the right thing, in the right colors, inside the budget (ARRANGE), and load Petunia by Hank's rules:
// tall at the back, lilies never over a wheel (VAN). Tier 3 (Florist) is the order book: decide which order rides on which van run so everything arrives in time and
// nothing is left on the bench (ORDERS), and build the wedding centerpieces to match the sample from memory (CENTERPIECE). The set piece people remember: the wedding
// at City Hall, out of the white bucket that nobody touches.
import { K } from '../_jobkit.js';
import { quicker } from './_station_agent_kit.js';
import { base as base0, NO, tap, mid } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Pet: "The flowers will not wait. Nor will Hank."' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, GOOD, BAD, GOLD } = K, T = K.text;
const LITE = '#bfe8b0', DIM = '#6b5a3a', LEAF = '#3f8f3a', LEAF2 = '#5fb84f', WATER = '#9fd0ea', COLD = '#dff1f7';
/* id: [label, color, group (F focal, L filler, G green), says, price, shape 0 round 1 cup 2 star 3 cluster 4 daisy 5 leaf, color word] */
const FL = { rose: ['ROSE', '#d8342e', 'F', 'LOVE', 4, 0, 'RED'], tulip: ['TULIP', '#f2c230', 'F', 'SORRY', 3, 1, 'YELLOW'], peony: ['PEONY', '#f3a0c0', 'F', 'JOY', 5, 0, 'PINK'], lily: ['LILY', '#fff8ea', 'F', 'SYMPATHY', 4, 2, 'WHITE'],
  ranunc: ['RANUNC', '#f08a2e', 'F', 'CHARM', 3, 0, 'ORANGE'], hydra: ['HYDRANG', '#7fa8e8', 'F', 'THANKS', 4, 3, 'BLUE'], sunfl: ['SUNFLWR', '#f2c230', 'F', 'CHEER', 3, 4, 'YELLOW'], iris: ['IRIS', '#8a5ad8', 'F', 'WELCOME', 4, 2, 'PURPLE'],
  wax: ['WAXFLWR', '#fff8ea', 'L', '', 1, 3, 'WHITE'], stock: ['STOCK', '#b89ae8', 'L', '', 2, 3, 'PURPLE'], daisy: ['DAISY', '#ffffff', 'L', '', 1, 4, 'WHITE'], aster: ['ASTER', '#f3a0c0', 'L', '', 2, 4, 'PINK'], statice: ['STATICE', '#7fa8e8', 'L', '', 1, 3, 'BLUE'], solid: ['GOLDROD', '#f2c230', 'L', '', 1, 3, 'YELLOW'],
  euc: ['EUCALYP', '#7fae9a', 'G', '', 2, 5, ''], fern: ['FERN', LEAF, 'G', '', 1, 5, ''], ivy: ['IVY', '#2f7a4a', 'G', '', 1, 5, ''], ruscus: ['RUSCUS', LEAF2, 'G', '', 2, 5, ''] };
const group = gp => Object.keys(FL).filter(k => FL[k][2] === gp);
function flower(c, id, x, y) { const f = FL[id], col = f[1], sh = f[5]; x = Math.round(x); y = Math.round(y);
  if (sh === 0) { disc(c, x, y, 5, INK); disc(c, x, y, 4, col); ring(c, x, y, 2, '#00000033'); R(c, x, y, 1, 1, '#00000055'); }
  else if (sh === 1) { R(c, x - 4, y - 4, 9, 9, INK); R(c, x - 3, y - 3, 7, 7, col); R(c, x - 2, y - 4, 1, 2, '#f3e8cf'); R(c, x + 1, y - 4, 1, 2, '#f3e8cf'); }
  else if (sh === 2) { R(c, x - 6, y - 1, 13, 3, INK); R(c, x - 1, y - 6, 3, 13, INK); R(c, x - 5, y, 11, 1, col); R(c, x, y - 5, 1, 11, col); disc(c, x, y, 2, col); R(c, x, y, 1, 1, '#f2c230'); }
  else if (sh === 3) { for (const p of [[-3, -2], [3, -2], [0, 2], [-3, 3], [3, 3], [0, -4]]) { disc(c, x + p[0], y + p[1], 2, INK); } for (const p of [[-3, -2], [3, -2], [0, 2], [-3, 3], [3, 3], [0, -4]]) R(c, x + p[0] - 1, y + p[1] - 1, 3, 3, col); }
  else if (sh === 4) { disc(c, x, y, 5, INK); disc(c, x, y, 4, col); disc(c, x, y, 2, id === 'sunfl' ? '#5a321c' : '#f2c230'); }
  else { for (let k = -1; k <= 1; k++) { R(c, x + k * 4 - 1, y - 5 + Math.abs(k) * 2, 3, 9, INK); R(c, x + k * 4, y - 4 + Math.abs(k) * 2, 1, 7, col); } } }

/* ---------- 1. condition: strip what would sit under water, snip at the mark ---------- */
const TIPS = { tulip: 'CUT SHORTER THAN YOU THINK', hydra: 'IT IS SULKING. DRINK.', rose: 'ON THE SLANT. UNDER WATER.', lily: 'MIND THE POLLEN', peony: 'GENTLY. IT BRUISES.', iris: 'KEEP THE BLADE CLEAN', sunfl: 'A THIRSTY ONE', ranunc: 'HOLLOW STEM. SOFT HANDS.' };
function gCondition(E) {
  const n = 3 + (E.d > .4 ? 1 : 0) + (E.d > .75 ? 1 : 0), g = base(E, 10 + n * 6), ids = K.sample(group('F'), n), WL = 56, SX = 66; let i = 0, stem = null, sum = 0, wait = 0, sy = 70, grab = false;
  const mk = () => { const ys = K.shuffle([18, 27, 36, 45, 64, 72, 80, 88]).slice(0, 5 + (E.d > .5 ? 1 : 0)); if (!ys.some(y => y > WL)) ys[0] = 72; stem = { id: ids[i], leaves: ys.map((y, k) => ({ y, side: k % 2 ? 1 : -1, on: 1 })), cut: K.irnd(ids[i] === 'tulip' ? 82 : 88, 96), wrong: 0 }; sy = 70; };
  mk(); g.timeup = () => g.finish(sum / n * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { i++; E.prog(i, n); if (i >= n) { i = n - 1; E.cap(sum / n > .85 ? 'Pet: "Good. They will last the week. Do not tell them I said so."' : 'Pet: "A leaf in the water is a rot with a plan."'); g.finish(g.mark(sum / n, n * 4.2), .5); } else mk(); } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; if (x > 100 && Math.abs(y - sy) < 14) { grab = true; return; } const lf = stem.leaves.find(l => l.on && Math.abs(y - l.y) <= 5 && Math.abs(x - (SX + l.side * 9)) <= 11); if (!lf) return; lf.on = 0; if (lf.y > WL) g.good(x, y); else { stem.wrong++; g.bad(x, y); E.cap('That one was above the water. It needed that leaf.'); } };
  g.move = (x, y) => { if (grab) sy = K.clamp(y, 60, 100); };
  g.up = () => { if (!grab) return; grab = false; if (g.busy() || wait > 0) return; const under = stem.leaves.filter(l => l.y > WL), left = under.filter(l => l.on).length, e = Math.abs(sy - stem.cut), cq = e <= 2 ? 1 : e <= 4 ? .7 : e <= 7 ? .4 : .1, lq = K.clamp((under.length - left) / under.length - stem.wrong * .25, 0, 1), q = lq * .6 + cq * .4; sum += q; stem.done = sy; if (q >= .8) g.good(SX, sy); else g.bad(SX, sy); wait = .7; };
  g.draw = c => { const f = FL[stem.id], bot = stem.done || 100; R(c, 34, WL, 64, 46, WATER); R(c, 32, WL - 6, 2, 52, INK); R(c, 98, WL - 6, 2, 52, INK); R(c, 32, 102, 68, 2, INK); R(c, 34, WL, 64, 1, '#ffffff'); T(c, 'WATER LINE', 100, WL - 8, '#4f8fb8');
    R(c, SX - 1, 14, 3, bot - 14, LEAF); for (const l of stem.leaves) if (l.on) { const x = SX + l.side * 9; R(c, x - 6, l.y - 2, 12, 5, INK); R(c, x - 5, l.y - 1, 10, 3, l.y > WL ? '#2f7a4a' : LEAF2); R(c, SX + (l.side > 0 ? 1 : -3), l.y, 3, 1, LEAF); } flower(c, stem.id, SX, 11);
    if (!stem.done) { R(c, SX - 6, stem.cut, 5, 1, GOLD); R(c, SX + 2, stem.cut, 5, 1, GOLD); T(c, 'CUT', SX - 20, stem.cut - 2, '#8a6a00'); }
    R(c, SX + 3, sy, 40, 1, INK); R(c, SX + 3, sy - 1, 14, 1, '#b9c2cc'); box(c, 108, sy - 8, 34, 16, grab ? GOLD : '#e05a3a'); T(c, 'SNIP', 125, sy - 2, INK, { align: 'c' });
    T(c, f[0], 176, 6, INK, { align: 'r', s: 2 }); K.wrap(TIPS[stem.id] || 'ON THE SLANT', 12).forEach((l, k) => T(c, l, 176, 22 + k * 6, DIM, { align: 'r' })); T(c, '1 TAP LEAVES', 4, 6, DIM); T(c, 'UNDER WATER', 4, 12, DIM); T(c, '2 DRAG SNIP', 4, 22, DIM); T(c, 'TO THE MARK', 4, 28, DIM); g.fx(c); };
  g.want = () => { if (g.busy() || wait > 0) return NO; const lf = stem.leaves.find(l => l.on && l.y > WL); if (lf) return tap(SX + lf.side * 9, lf.y); return { type: 'drag', x: 125, y: sy, tx: 125, ty: stem.cut, ready: true }; };
  E.prog(0, n); return g;
}

/* ---------- 2. cooler: oldest to the front ---------- */
function gCooler(E) {
  const n = 5 + (E.d > .6 ? 1 : 0), g = base(E, 32), ages = K.sample([1, 2, 3, 4, 5, 6, 7, 8], n), ids = K.sample(Object.keys(FL).filter(k => FL[k][2] !== 'G'), n), arr = ages.map((a, i) => ({ a, id: ids[i] })), want0 = arr.slice().sort((x, y) => y.a - x.a), bw = 172 / n, bx = i => 4 + i * bw; let sel = -1, moves = 0;
  let best = 0; { const tmp = arr.slice(); for (let i = 0; i < n; i++) if (tmp[i] !== want0[i]) { const j = tmp.indexOf(want0[i]); [tmp[i], tmp[j]] = [tmp[j], tmp[i]]; best++; } } if (!best) { [arr[0], arr[1]] = [arr[1], arr[0]]; best = 1; }
  const sorted = () => arr.every((b, i) => b === want0[i]);
  g.timeup = () => g.finish(arr.filter((b, i) => b === want0[i]).length / n * .4);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy() || y < 30) return; const i = K.clamp(Math.floor((x - 4) / bw), 0, n - 1); if (sel < 0) { sel = i; E.beat(.5); return; } if (sel === i) { sel = -1; return; } [arr[sel], arr[i]] = [arr[i], arr[sel]]; sel = -1; moves++; E.beat(.6);
    if (sorted()) { g.good(90, 60); E.cap(moves <= best ? 'Pet: "Oldest to the front. You did not waste a step."' : 'Sorted. The cold got into your sleeves, though.'); g.finish(g.mark(K.clamp(1 - (moves - best) * .1, .5, 1), 6 + n * 1.6), .8); } };
  g.draw = c => { R(c, 0, 0, E.W, E.H, COLD); R(c, 0, 0, E.W, 24, '#9fb4c8'); T(c, 'FRONT: SELLS FIRST', 4, 4, INK); T(c, 'BACK', 176, 4, INK, { align: 'r' }); T(c, n > 5 ? 'D = DAYS OLD. OLDEST AT THE FRONT.' : 'OLDEST AT THE FRONT. TAP TWO TO SWAP.', 4, 13, '#3b4252'); R(c, 0, 92, E.W, 3, '#7d8794');
    for (let k = 0; k < 14; k++) R(c, (k * 29 + g.t * 3) % 180, 28 + (k * 13) % 60, 1, 1, '#ffffff');
    arr.forEach((b, i) => { const x = bx(i) + bw / 2, on = sel === i, ok = b === want0[i], y = on ? 48 : 52; flower(c, b.id, x - 5, y - 4); flower(c, b.id, x + 5, y - 2); flower(c, b.id, x, y - 9); R(c, x - 1, y, 2, 12, LEAF); box(c, x - bw / 2 + 3, y + 10, bw - 6, 30, on ? GOLD : '#d8dde3'); R(c, x - bw / 2 + 4, y + 11, bw - 8, 2, WATER); T(c, n > 5 ? b.a + ' D' : b.a + ' DAY' + (b.a > 1 ? 'S' : ''), x, y + 20, INK, { align: 'c' }); if (ok) R(c, x - 3, y + 31, 7, 2, GOOD); });
    g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const i = arr.findIndex((b, k) => b !== want0[k]); if (i < 0) return NO; const j = arr.indexOf(want0[i]); if (sel < 0) return tap(bx(i) + bw / 2, 70); if (sel === i) return tap(bx(j) + bw / 2, 70); if (sel === j) return tap(bx(i) + bw / 2, 70); return tap(bx(sel) + bw / 2, 70); };
  return g;
}

/* ---------- 3. wrap: paper, twist, ribbon ---------- */
const RIB = [['RED', '#d8342e'], ['GOLD', '#f2c230'], ['BLUE', '#4f7df0'], ['GREEN', '#3fae5a'], ['WHITE', '#ffffff'], ['PINK', '#f3a0c0'], ['PURPLE', '#8a5ad8'], ['ORANGE', '#f08a2e']];
function poly(c, pts, col) { c.fillStyle = col; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]); c.closePath(); c.fill(); }
function gWrap(E, ctx) {
  const g = base(E, 30), d = ctx.data || {}, CX = 66, CY = 52, corners = [[22, CY], [110, CY], [CX, 94]], spools = K.sample(RIB, 4), need = K.irnd(0, 3), KN = [CX, 66], heads = d.ids || K.sample(group('F'), 2).concat(K.sample(group('L'), 1));
  let step = 0, drag = null, err = 0, ang = 0, la = null, tying = false; const sp = i => [132, 12 + i * 21, 44, 18];
  const done = () => { g.good(CX, CY); E.cap(err ? 'Tied. Pet re-ties it while pretending to look at the roses.' : 'Paper, twist, ribbon. Pet: "Yes. That will travel."'); g.finish(g.mark(K.clamp(1 - err * .2, 0, 1), 11), .9); };
  g.timeup = () => g.finish(step / 5 * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; if (step < 3) { if (Math.hypot(x - corners[step][0], y - corners[step][1]) < 14) drag = { x, y }; else { const k = corners.findIndex((p, j) => j > step && Math.hypot(x - p[0], y - p[1]) < 12); if (k > 0) E.cap('Left, then right, then the tail up.'); } }
    else if (step === 3) { const i = [0, 1, 2, 3].find(k => K.hit(sp(k), x, y, 1)); if (i === undefined) return; if (i === need) { step = 4; g.good(x, y); } else { err++; g.bad(x, y); E.cap('The card says ' + spools[need][0].toLowerCase() + ' ribbon.'); } }
    else if (Math.hypot(x - KN[0], y - KN[1]) < 34) { tying = true; la = Math.atan2(y - KN[1], x - KN[0]); ang = 0; } };
  g.move = (x, y) => { if (drag) { drag.x = x; drag.y = y; } else if (tying && !g.busy()) { const a = Math.atan2(y - KN[1], x - KN[0]); let da = a - la; if (da > 3.14) da -= 6.283; if (da < -3.14) da += 6.283; ang += da; la = a; if (Math.abs(ang) >= 5.6) { tying = false; step = 5; done(); } } };
  g.up = (x, y) => { tying = false; if (!drag) return; drag = null; if (g.busy()) return; if (Math.hypot(x - CX, y - (step === 2 ? CY + 8 : CY)) <= 15) { step++; g.good(x, y); } else { err++; g.bad(x, y); E.cap('Fold it right to the middle.'); } };
  g.draw = c => { const pc = '#e8dcc0', pd = '#d3c4a0'; poly(c, [[22, CY], [CX, 10], [110, CY], [CX, 94]], INK); poly(c, [[24, CY], [CX, 12], [108, CY], [CX, 92]], pc);
    R(c, CX - 1, 30, 2, 50, LEAF); R(c, CX - 5, 34, 2, 44, LEAF); R(c, CX + 4, 34, 2, 44, LEAF); flower(c, heads[0], CX, 26); flower(c, heads[1], CX - 9, 31); flower(c, heads[2], CX + 9, 31);
    if (step > 0) { poly(c, [[36, CY - 14], [CX + 2, CY + 2], [50, CY + 26]], INK); poly(c, [[38, CY - 12], [CX, CY + 2], [51, CY + 24]], pd); } if (step > 1) { poly(c, [[96, CY - 14], [CX - 2, CY + 2], [82, CY + 26]], INK); poly(c, [[94, CY - 12], [CX, CY + 2], [81, CY + 24]], pd); } if (step > 2) { poly(c, [[CX - 12, 80], [CX, 62], [CX + 12, 80]], INK); poly(c, [[CX - 10, 79], [CX, 64], [CX + 10, 79]], pd); }
    if (step < 3 && !g.busy()) { const p = drag || corners[step]; ring(c, p[0], p[1], 6 + Math.sin(g.t * 8), GOLD); if (drag) line(c, corners[step][0], corners[step][1], drag.x, drag.y, GOLD); ring(c, CX, step === 2 ? CY + 8 : CY, 4, '#ffffff'); }
    if (step >= 4) { const col = spools[need][1]; R(c, CX - 9, 64, 18, 4, INK); R(c, CX - 8, 65, 16, 2, col); if (step === 5) { disc(c, CX - 7, 62, 4, col); disc(c, CX + 7, 62, 4, col); R(c, CX - 1, 64, 3, 12, col); } else { ring(c, KN[0], KN[1], 16, '#ffffff'); const a = la === null ? 0 : la; disc(c, KN[0] + Math.cos(a) * 16, KN[1] + Math.sin(a) * 16, 2, col); } }
    T(c, 'RIBBON:', 154, 2, DIM, { align: 'c' }); spools.forEach((s, i) => { const r = sp(i); box(c, r[0], r[1], r[2], r[3], i === need && step >= 4 ? LITE : '#fff4dc'); disc(c, r[0] + 8, r[1] + 9, 5, INK); disc(c, r[0] + 8, r[1] + 9, 4, s[1]); T(c, s[0].slice(0, 6), r[0] + 15, r[1] + 7, INK); });
    T(c, ['1 FOLD THE LEFT CORNER IN', '2 FOLD THE RIGHT CORNER IN', '3 FOLD THE TAIL UP', '4 ' + spools[need][0] + ' RIBBON', '5 DRAW A LOOP ROUND THE KNOT', 'DONE'][step], 4, 98, step === 3 ? BAD : INK, { bg: '#f3e8cf' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; if (step < 3) return { type: 'drag', x: corners[step][0], y: corners[step][1], tx: CX, ty: step === 2 ? CY + 8 : CY, ready: true }; if (step === 3) return mid(sp(need));
    const pts = []; for (let k = 1; k <= 9; k++) pts.push([KN[0] + Math.cos(k * .78) * 15, KN[1] + Math.sin(k * .78) * 15]); const z = pts.pop(); return { type: 'drag', x: KN[0] + 15, y: KN[1], tx: z[0], ty: z[1], via: pts, ready: true }; };
  return g;
}

/* ---------- 4. arrange (tier 2): three kinds and no more. Say the right thing, in color, in budget ---------- */
const BRIEFS = [['A FRIEND IN HOSPITAL', 'CHEER'], ['MR. BABBAGE\'S WIFE', 'SORRY'], ['A FIRST DATE', 'CHARM'], ['A NEW BABY', 'JOY'], ['A RETIREMENT', 'THANKS'], ['AN ANNIVERSARY', 'LOVE'], ['A FUNERAL', 'SYMPATHY'], ['THE HOTEL LOBBY', 'WELCOME'], ['A TEACHER', 'THANKS'], ['A BEST FRIEND', 'JOY'], ['A SISTER, AFTER A ROW', 'SORRY'], ['THE BRIDE', 'LOVE']];
function gArrange(E, ctx) {
  const d = ctx.data || {}, g = base(E, 45), br = d.brief ? BRIEFS.find(b => b[0] === d.brief) || BRIEFS[0] : K.pick(BRIEFS), foc = group('F').find(k => FL[k][3] === br[1]), F = K.shuffle([foc, ...K.sample(group('F').filter(k => FL[k][3] !== br[1] && FL[k][6] !== FL[foc][6]), 2)]);
  let L = []; for (const k of K.shuffle(group('L'))) if (L.length < 3 && FL[k][6] !== FL[foc][6] && !L.some(q => FL[q][6] === FL[k][6])) L.push(k); const Gs = K.sample(group('G'), 3), ban = FL[K.pick(L)][6], okL = L.filter(k => FL[k][6] !== ban);
  const budget = FL[foc][4] + Math.min(...okL.map(k => FL[k][4])) + Math.min(...Gs.map(k => FL[k][4])) + (E.d > .5 ? 0 : 1), cols = [F, L, Gs], pick = [-1, -1, -1], TIE = [112, 138, 64, 16], rect = (ci, r) => [3 + ci * 59, 52 + r * 28, 57, 26]; let res = null;
  const total = () => pick.reduce((a, p, ci) => a + (p < 0 ? 0 : FL[cols[ci][p]][4]), 0);
  const sol = (() => { for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (F[0] && FL[L[a]][6] !== ban && FL[foc][4] + FL[L[a]][4] + FL[Gs[b]][4] <= budget) return [F.indexOf(foc), a, b]; return [F.indexOf(foc), 0, 0]; })();
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; for (let ci = 0; ci < 3; ci++) for (let r = 0; r < 3; r++) if (K.hit(rect(ci, r), x, y)) { pick[ci] = r; E.beat(.5); return; }
    if (K.hit(TIE, x, y, 2)) { if (pick.some(p => p < 0)) { E.cap('Three kinds: a focal, a filler and a green.'); g.fl = .2; g.flc = BAD; return; } const says = FL[F[pick[0]]][3] === br[1], colr = FL[L[pick[1]]][6] !== ban && FL[F[pick[0]]][6] !== ban, mon = total() <= budget, a = (says ? .45 : 0) + (colr ? .25 : 0) + (mon ? .3 : 0); res = [says, colr, mon];
      if (a >= .95) g.good(90, 80); else g.bad(90, 80); E.cap(a >= .95 ? 'Pet: "A bouquet is a sentence. That one is spelled right."' : !says ? 'It says ' + FL[F[pick[0]]][3].toLowerCase() + '. The card asked for ' + br[1].toLowerCase() + '.' : !colr ? 'The card said no ' + ban.toLowerCase() + '.' : 'Over the budget. Pet takes a stem out.'); g.finish(g.mark(a, 16), 1.2); } };
  g.draw = c => { K.card(c, 3, 3, 174, 36); T(c, 'FOR: ' + br[0], 7, 7, INK); T(c, 'MUST SAY: ' + br[1], 7, 15, res && !res[0] ? BAD : '#8a1c2a'); T(c, 'NO ' + ban, 7, 23, res && !res[1] ? BAD : INK); T(c, 'UP TO $' + budget, 7, 31, res && !res[2] ? BAD : INK); T(c, 'TOTAL $' + total(), 172, 31, total() > budget ? BAD : GOOD, { align: 'r' });
    ['FOCAL', 'FILLER', 'GREEN'].forEach((h2, ci) => { T(c, h2, 3 + ci * 59 + 28, 44, DIM, { align: 'c' }); cols[ci].forEach((id, r) => { const q = rect(ci, r), f = FL[id]; K.btn(c, q, null, { on: pick[ci] === r }); flower(c, id, q[0] + 9, q[1] + 11); T(c, f[0], q[0] + 18, q[1] + 3, INK); T(c, '$' + f[4], q[0] + 18, q[1] + 10, DIM); if (f[3]) T(c, f[3], q[0] + 3, q[1] + 18, '#8a1c2a'); else if (f[6]) T(c, f[6], q[0] + 30, q[1] + 10, DIM); }); });
    K.btn(c, TIE, 'TIE IT', { col: LITE, dim: pick.some(p => p < 0) }); T(c, 'THREE KINDS AND NO MORE', 4, 143, DIM); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const ci = [0, 1, 2].find(k => pick[k] !== sol[k]); return ci === undefined ? mid(TIE) : mid(rect(ci, sol[ci])); };
  return g;
}

/* ---------- 5. van (tier 2): load Petunia. Tall at the back, lilies never over a wheel ---------- */
const DROPS = ['HOTEL', 'CITY HALL', 'THE GULL', 'LIBRARY', 'CLINIC', 'ST. ANNE', 'DINER', 'SCHOOL', 'BABBAGE', 'HERON'];
function gVan(E) {
  const n = 4 + (E.d > .4 ? 1 : 0) + (E.d > .75 ? 1 : 0), g = base(E, 14 + n * 5), WHEEL = [0, 5], slot = i => [34 + (i % 3) * 38, 8 + Math.floor(i / 3) * 27, 36, 25], dock = i => [3 + i * (174 / n), 73, 174 / n - 2, 27]; let items, solv;
  const fits = (it, s) => !(it.tall && s > 2) && !(it.lily && WHEEL.includes(s));
  for (let tries = 0; tries < 80; tries++) { const names = K.sample(DROPS, n); items = names.map(nm => ({ nm, tall: Math.random() < .4, lily: Math.random() < .4, at: -1 })); if (!items.some(q => q.tall) || !items.some(q => q.lily)) continue; const perm = K.shuffle([0, 1, 2, 3, 4, 5]); solv = null; const used = []; const rec = k => { if (k === n) return true; for (const s of perm) if (!used.includes(s) && fits(items[k], s)) { used.push(s); if (rec(k + 1)) return true; used.pop(); } return false; }; if (rec(0)) { solv = used.slice(); break; } }
  if (!solv) { items = items.map(q => Object.assign(q, { tall: false, lily: false })); solv = items.map((_, k) => k); }
  let drag = null, err = 0; const placed = () => items.filter(q => q.at >= 0).length;
  const pot = (c, it, x, y) => { const h = it.tall ? 11 : 6; box(c, x - 5, y, 10, 8, '#b8742a'); R(c, x - 1, y - h, 2, h, LEAF); if (it.tall) { R(c, x - 4, y - 7, 2, 6, LEAF); R(c, x + 3, y - 8, 2, 7, LEAF); } flower(c, it.lily ? 'lily' : 'rose', x, y - h - 3); };
  g.timeup = () => g.finish(placed() / n * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; let k = items.findIndex((q, j) => q.at < 0 && K.hit(dock(j), x, y)); if (k < 0) k = items.findIndex(q => q.at >= 0 && K.hit(slot(q.at), x, y)); if (k >= 0) { items[k].from = items[k].at; items[k].at = -1; drag = { k, x, y }; } };
  g.move = (x, y) => { if (drag) { drag.x = x; drag.y = y; } };
  g.up = (x, y) => { if (!drag) return; const it = items[drag.k]; drag = null; if (g.busy()) return; const s = [0, 1, 2, 3, 4, 5].find(q => K.hit(slot(q), x, y, 2)); if (s === undefined || items.some(q => q.at === s)) { return; }
    if (!fits(it, s)) { err++; g.bad(x, y); E.cap(it.tall && s > 2 ? 'Hank: "Tall things at the back, or they go over at the first corner."' : 'Hank: "Never lilies over a wheel. You will wear them."'); return; } it.at = s; g.good(x, y);
    if (placed() >= n) { E.cap(err ? 'Loaded. Hank moves one pot and says nothing about it.' : 'Hank: "Petunia, second gear. There you go."'); g.finish(g.mark(K.clamp(1 - err * .15, 0, 1), 4 + n * 2.4), 1); } };
  g.draw = c => { box(c, 4, 4, 26, 56, '#e0527a'); R(c, 8, 12, 18, 14, '#bfe3f2'); T(c, 'CAB', 17, 34, '#ffffff', { align: 'c' }); box(c, 30, 4, 122, 58, '#f3a0c0'); R(c, 32, 6, 118, 54, '#fff4dc'); T(c, 'BACK', 164, 16, DIM, { align: 'c' }); T(c, 'DOORS', 164, 44, DIM, { align: 'c' });
    for (let s = 0; s < 6; s++) { const r = slot(s), w = WHEEL.includes(s); box(c, r[0], r[1], r[2], r[3], w ? '#d8d0bd' : '#ffffff', '#b9b2a2'); if (w) { T(c, 'WHEEL', r[0] + 18, r[1] + 18, '#8a8272', { align: 'c' }); R(c, r[0] + 6, r[1] + 2, 24, 3, '#5b5566'); } if (s < 3) R(c, r[0] + 1, r[1] + 1, r[2] - 2, 1, GOLD); }
    items.forEach((it, j) => { if (drag && drag.k === j) return; if (it.at >= 0) { const r = slot(it.at); pot(c, it, r[0] + 18, r[1] + 17); return; } const r = dock(j); box(c, r[0], r[1], r[2], r[3], '#e8dcc0'); pot(c, it, r[0] + r[2] / 2 + 5, r[1] + 19); if (it.tall) T(c, n > 4 ? 'T' : 'TALL', r[0] + 2, r[1] + 3, BAD); if (it.lily) T(c, n > 4 ? 'L' : 'LILY', r[0] + 2, r[1] + 11, '#8a5ad8'); });
    T(c, n > 4 ? 'T TALL: GOLD ROW. L LILY: NO WHEEL.' : 'TALL: GOLD ROW. LILY: NO WHEEL.', 4, 65, INK); if (drag) pot(c, items[drag.k], drag.x, drag.y); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const k = items.findIndex(q => q.at < 0); if (k < 0) return NO; let s = solv[k]; if (items.some(q => q.at === s)) { s = [0, 1, 2, 3, 4, 5].find(q => !items.some(o => o.at === q) && fits(items[k], q)); if (s === undefined) return NO; } const a = dock(k), b = slot(s); return { type: 'drag', x: a[0] + a[2] / 2, y: a[1] + 13, tx: b[0] + 18, ty: b[1] + 12, ready: true }; };
  return g;
}

/* ---------- 6. centerpiece (tier 3): match the sample, from memory ---------- */
function gCenter(E) {
  const ns = E.d > .6 ? 7 : 5, g = base(E, 40), kinds = K.sample(Object.keys(FL).filter(k => FL[k][2] !== 'G'), 4), model = Array.from({ length: ns }, () => K.irnd(0, 3)), mine = model.map(() => -1), show = 5 - 2 * E.d, CX = 62, CY = 70, DONE = [126, 90, 50, 13], LOOK = [4, 90, 46, 13];
  const sp = i => { const a = (200 + i * (140 / (ns - 1))) * Math.PI / 180; return [CX + Math.cos(a) * 38, CY + Math.sin(a) * 40]; }, tb = i => [126, 6 + i * 20, 50, 18]; let sel = 0, peek = 0, peeks = 0;
  const vis = () => g.t < show || peek > 0;
  g.timeup = () => g.finish(mine.filter((m, i) => m === model[i]).length / ns * .5);
  g.update = dt => { if (g.tick(dt)) return; peek = Math.max(0, peek - dt); };
  g.down = (x, y) => { if (g.busy() || g.t < show) return; const t = [0, 1, 2, 3].find(k => K.hit(tb(k), x, y)); if (t !== undefined) { sel = t; E.beat(.4); return; } if (K.hit(LOOK, x, y, 1)) { peek = 1.5; peeks++; return; }
    if (K.hit(DONE, x, y, 1)) { const a = mine.filter((m, i) => m === model[i]).length / ns - peeks * .1; if (a >= .9) g.good(CX, 50); else g.bad(CX, 50); E.cap(a >= .9 ? 'Six tables, six the same. The bride will never know how hard that is.' : 'Pet puts it beside the sample and looks at you over her glasses.'); peek = 9; g.finish(g.mark(a, 8 + ns * 1.8), 1.3); return; }
    if (peek > 0) return; const i = mine.findIndex((m, k) => Math.hypot(x - sp(k)[0], y - sp(k)[1]) <= 8); if (i >= 0) { mine[i] = sel; E.beat(.6); K.spark(g.parts, x, y, FL[kinds[sel]][1], 4); } };
  g.draw = c => { const v = vis(); box(c, CX - 14, CY - 4, 28, 26, '#ffffff'); R(c, CX - 12, CY - 2, 24, 4, WATER); R(c, CX - 18, CY + 20, 36, 3, INK);
    for (let i = 0; i < ns; i++) { const p = sp(i), id = v ? kinds[model[i]] : mine[i] >= 0 ? kinds[mine[i]] : null; line(c, CX, CY - 2, p[0], p[1], LEAF); if (id) flower(c, id, p[0], p[1]); else { ring(c, p[0], p[1], 5, '#8a8272'); } if (g.busy() && mine[i] !== model[i]) ring(c, p[0], p[1], 8, BAD); }
    T(c, v ? (g.t < show ? 'THE SAMPLE: REMEMBER IT' : 'THE SAMPLE') : 'NOW BUILD THE SAME', 4, 4, v ? BAD : INK); if (g.t < show) K.bar(c, 4, 12, 80, 1 - g.t / show, GOLD);
    kinds.forEach((id, i) => { const r = tb(i); K.btn(c, r, null, { on: sel === i && !v, dim: g.t < show }); flower(c, id, r[0] + 9, r[1] + 8); T(c, FL[id][0], r[0] + 18, r[1] + 6, INK); }); if (g.t >= show) { K.btn(c, DONE, 'DONE', { col: LITE }); K.btn(c, LOOK, 'LOOK AGAIN'); } g.fx(c); };
  g.want = () => { if (g.busy() || g.t < show + .1 || peek > 0) return NO; const i = mine.findIndex((m, k) => m !== model[k]); if (i < 0) return mid(DONE); if (sel !== model[i]) return mid(tb(model[i])); const p = sp(i); return tap(p[0], p[1]); };
  return g;
}

/* ---------- 7. orders (tier 3, the responsibility): which order rides on which run ---------- */
function gOrders(E) {
  const n = 5 + (E.d > .7 ? 1 : 0), g = base(E, 55), CAP = 6, SEND = [50, 141, 80, 13]; let rows, sol;
  for (let tries = 0; tries < 200; tries++) { const nm = K.sample(DROPS, n); rows = nm.map((x, i) => { const early = i < 2 || Math.random() < .25; return { nm: x, size: K.irnd(1, 3), early, due: early ? K.pick(['10:30', '11:00', 'NOON']) : K.pick(['2:00', '3:00', '5:00']), run: 0 }; }); rows = K.shuffle(rows); sol = null;
    if (rows.reduce((a, r) => a + r.size, 0) <= CAP) continue; for (let m = 0; m < (1 << n) && !sol; m++) { let a = 0, b = 0, ok = true; rows.forEach((r, i) => { const two = (m >> i) & 1; if (two && r.early) ok = false; if (two) b += r.size; else a += r.size; }); if (ok && a <= CAP && b <= CAP) sol = rows.map((r, i) => (m >> i) & 1); } if (sol) break; }
  if (!sol) { rows.forEach(r => { r.size = 1; }); sol = rows.map(() => 0); }
  const load = k => rows.reduce((a, r) => a + (r.run === k ? r.size : 0), 0), tg = i => [130, 32 + i * 18, 46, 15]; let sent = false;
  const bad = r => (r.run === 1 && r.early);
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = rows.findIndex((r, k) => y >= 31 + k * 18 && y < 48 + k * 18); if (i >= 0 && y < 31 + n * 18) { rows[i].run = 1 - rows[i].run; E.beat(.5); return; }
    if (K.hit(SEND, x, y, 2)) { sent = true; const late = rows.filter(bad).length, over = (load(0) > CAP ? 1 : 0) + (load(1) > CAP ? 1 : 0), a = K.clamp(1 - late * .25 - over * .35, 0, 1); if (a >= .95) g.good(90, 140); else g.bad(90, 140);
      E.cap(a >= .95 ? 'Hank: "Two runs, nothing left on the bench. Petunia approves."' : late ? 'An order arrives after the party. Pet writes the apology card herself.' : 'Too much for one run. Hank ties the doors shut with string.'); g.finish(g.mark(a, 22), 1.2); } };
  g.draw = c => { const l0 = load(0), l1 = load(1); R(c, 0, 0, E.W, 28, '#e8dcc0'); T(c, 'RUN 1  THERE BY 11:00', 4, 3, INK); T(c, l0 + '/' + CAP + ' CRATES', 176, 3, l0 > CAP ? BAD : GOOD, { align: 'r' }); T(c, 'RUN 2  THERE BY 1:30', 4, 11, INK); T(c, l1 + '/' + CAP + ' CRATES', 176, 11, l1 > CAP ? BAD : GOOD, { align: 'r' }); T(c, 'TAP AN ORDER TO MOVE IT. THEN SEND.', 4, 20, DIM);
    rows.forEach((r, i) => { const y = 32 + i * 18; R(c, 2, y - 1, 176, 17, i % 2 ? '#efe2c4' : '#f8eed6'); T(c, r.nm, 5, y + 1, INK); T(c, 'BY ' + r.due, 5, y + 8, sent && bad(r) ? BAD : r.early ? '#8a1c2a' : DIM); for (let k = 0; k < r.size; k++) box(c, 62 + k * 11, y + 3, 9, 9, '#c9a070'); K.btn(c, tg(i), 'RUN ' + (r.run + 1), { col: r.run ? '#bfe3f2' : '#ffe680' }); });
    K.btn(c, SEND, 'SEND THE VAN', { col: LITE }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const i = rows.findIndex((r, k) => r.run !== sol[k]); return i < 0 ? mid(SEND) : mid(tg(i)); };
  return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'florist',
  tiers: [
    { name: 'Bucket hand', does: 'Condition the stems, rotate the cooler, wrap and tie what Pet has made', tease: [
      { who: 'pet', text: 'Three kinds and no more. One day I shall hand you a card and say nothing. Not today.' }, { who: 'hank', text: 'When you load Petunia yourself, remember: tall at the back. I will only tell you nine more times.' },
      { who: 'babbage', text: 'Will it be you who makes my bouquet one day? I shall try to deserve a different flower.' }, { who: 'pet', text: 'You wrap well. Wrapping is not arranging. Arranging is knowing what a tulip means.' }] },
    { name: 'Florist\'s assistant', welcome: { by: "pet", text: "Assistant. You arrange now: three kinds and no more. And you load Petunia. Hank is particular." }, does: 'Make the orders to the card, load Petunia by Hank\'s rules', tease: [
      { who: 'pet', text: 'Nobody touches the white bucket. One Saturday you will, and it will be a wedding.' }, { who: 'hank', text: 'Pet decides what rides on which run. Get it wrong and I am at City Hall with a retirement bouquet.' },
      { who: 'odile', text: 'Every table in my dining room has the same arrangement. The same. Somebody at your bench does that from memory.' }, { who: 'pet', text: 'The order book is the job. The flowers are only what it is written in.' }] },
    { name: 'Florist', welcome: { by: "pet", text: "Florist. The centerpieces and the order book are yours. A wedding does not get a second try." }, does: 'Run the order book across both van runs, build the wedding centerpieces' }],
  tasks: [
    { id: 'centerpieces', name: 'Build the Centerpieces', station: 'florist_bench', minutes: 8, anim: 'work', bonus: 1.5, tier: 3 }, { id: 'order_book', name: 'The Order Book', station: 'conservatory_shop_till', minutes: 5, anim: 'work', bonus: 1.5, tier: 3 }],
  firstDay: { by: "pet", hello: "First morning. Cold hands, cold water. I show you the stems. Hank shows you the van. On the slant, under water.",
    phases: { open: "The morning boxes. Strip the low leaves. Cut on the slant.", build: "The shop opens. Wrap what I make. Corners to the middle.", rush: "The ten o'clock van. Hank does not like to idle.", lull: "A quiet bench. Change the water.", close: "Second van, then close the cooler. Oldest to the front." }, bye: "Nothing wilted. Good. Take a stem home. Not the lilies." },
  games: {
    condition: { teach: { by: "pet", lines: ["Any leaf under the water line rots. Tap those off.", "Leave every leaf above the line.", "Then drag SNIP to the gold mark and let go."] }, title: 'Condition the Stems', hint: 'Tap off every leaf below the water line. Then drag SNIP to the gold mark and let go.', tier: 1, make: gCondition },
    cooler: { teach: { by: "pet", lines: ["Each bucket has its day on it.", "Tap two buckets to swap them.", "Oldest at the front, so they sell first."] }, title: 'Rotate the Cooler', hint: 'Tap two buckets to swap them. Oldest at the front.', tier: 1, make: gCooler },
    wrap: { teach: { by: "pet", lines: ["Fold the left corner in, then the right, then the tail.", "Pick the ribbon the card names.", "Then draw a loop round the knot."] }, title: 'Wrap and Tie', hint: 'Fold the corners to the middle, pick the ribbon on the card, loop the knot.', tier: 1, make: gWrap },
    arrange: { teach: { by: "pet", lines: ["Three kinds, no more: a focal, a filler, a green.", "The focal must say what the card asks.", "Filler in an allowed color. Stay in the budget."] }, title: 'Three Kinds and No More', hint: 'Pick a focal that says it, a filler in an allowed color, and a green. Stay in budget.', tier: 2, tall: true, make: gArrange },
    van: { teach: { by: "hank", lines: ["Drag each pot into Petunia.", "Tall ones in the gold back row.", "No lilies over a wheel. They bruise."] }, title: 'Load Petunia', hint: 'Drag each pot into the van. Tall ones in the gold back row. No lilies on a wheel.', tier: 2, make: gVan },
    centerpiece: { teach: { by: "pet", lines: ["Study the sample. It goes away.", "Pick a flower, tap its place.", "Until yours matches the sample."] }, title: 'The Centerpieces', hint: 'Study the sample. Then pick a flower and tap its place, until yours matches.', tier: 3, make: gCenter },
    orders: { teach: { by: "pet", lines: ["Run 1 is there by 11:00. Run 2 by 1:30.", "Tap an order to move it to the other run.", "Early orders on run 1. 6 crates a run. Then SEND."] }, title: 'The Order Book', hint: 'Early orders must ride on run 1. Neither run may carry more than 6 crates.', tier: 3, tall: true, make: gOrders },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier, TILL = { tag: 'conservatory_shop_till' };
    const order = brief => () => (T3 >= 2 ? { title: brief ? 'Mr. Babbage, first Friday or not' : 'An order at the till', custAt: TILL, steps: [s('arrange', { game: 'arrange', data: brief ? { brief } : null }), s('wrap', { game: 'wrap' })] }
      : { title: brief ? 'Mr. Babbage\'s apology bouquet' : 'Pet has made one up', custAt: TILL, steps: [s('wrap', { game: 'wrap' })] });
    const boxes = { id: 'boxes', every: [30, 42], first: 14, max: 1, make: () => ({ title: 'More boxes at the gate', steps: [s('condition', { any: 1, game: 'condition' })] }) };
    const van = id => ({ id, par: true, make: () => ({ title: 'Hank is at the gate', steps: T3 >= 2 ? [s('load_van', { game: 'van' })] : [s('cooler', { name: 'Fetch the Orders', game: 'cooler', carry: 'box' }), s('load_van')] }) });
    const water = { id: 'water', filler: 1, make: () => ({ title: 'A quiet bench', steps: [s('condition', { any: 1, name: 'Change the Water', game: 'condition' })] }) };
    const stock = { id: 'stock', every: [34, 46], first: 8, max: 1, make: () => ({ title: 'A gap in the cooler', steps: [s('cooler', { name: 'Face Up the Cooler', game: 'cooler' })] }) };
    const ord = (a, b) => ({ id: 'order', every: [a, b], first: 3, max: 2, patience: 155, make: order(null) });
    return [
      { id: 'open', name: 'The morning boxes', share: .18, say: 'Pet: "On the slant. Under water. I am cold till nine, and so is the water."', must: [
        { id: 'cond', make: () => ({ title: 'The morning boxes', steps: [s('condition', { any: 1, game: 'condition' })] }) },
        { id: 'cool', make: () => ({ title: 'Oldest to the front', steps: [s('cooler', { game: 'cooler' })] }) },
        { id: 'book', tier: 3, make: () => ({ title: 'Today\'s order book', steps: [s('order_book', { game: 'orders' })] }) }] },
      { id: 'build', name: 'The shop opens', share: .2, say: 'Wendell: "The doors are open. The tour stops at every house. That is not slow."', stream: [ord(18, 26), boxes, stock, water] },
      { id: 'rush', name: 'The ten o\'clock van', share: .24, say: 'Hank: "Petunia is running. She does not like to idle. Neither do I."', must: [van('van1'),
        { id: 'wed', tier: 3, par: true, make: () => ({ title: 'The wedding at City Hall', steps: [s('arrange', { name: 'The Bride\'s Bouquet', game: 'arrange', data: { brief: 'THE BRIDE' } }), s('centerpieces', { game: 'centerpiece' })] }) }], stream: [ord(14, 19), stock, boxes] },
      { id: 'lull', name: 'A quiet bench', share: .18, say: 'Mr. Babbage: "Is it the first Friday? It is not? I simply like it in here."', must: [{ id: 'bab', par: true, make: order('MR. BABBAGE\'S WIFE') }], stream: [ord(22, 30), stock, boxes, water] },
      { id: 'close', name: 'Second van and close', share: .2, say: 'Pet: "Half past twelve. Whatever is not on the van is ours to look at all weekend."', must: [van('van2'),
        { id: 'cool2', make: () => ({ title: 'Close the cooler', steps: [s('cooler', { name: 'Rotate for Tomorrow', game: 'cooler' })] }) }], stream: [water] }];
  },
  goals: [
    { id: 'nowait', text: 'Nobody leaves the till empty-handed', bonus: 3, test: s => s.missed === 0 && s.tasks > 0 },
    { id: 'rot', text: 'No leaf left under water', bonus: 3, test: s => s.count('condition') > 0 && s.min('condition') >= .8 },
    { id: 'tie', text: 'Every wrap 2 stars or better', bonus: 3, test: s => s.count('wrap') > 0 && s.min('wrap') >= .55 },
    { id: 'cold', text: 'The cooler rotated without a wasted swap', bonus: 3, test: s => s.best('cooler') >= .95 },
    { id: 'book', text: 'Open and close by the book', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'says', tier: 2, text: 'Every bouquet says the right thing', bonus: 4, test: s => s.count('arrange') > 0 && s.min('arrange') >= .85 },
    { id: 'hank', tier: 2, text: 'Petunia loaded without a telling-off', bonus: 3, test: s => s.count('van') > 0 && s.min('van') >= .85 },
    { id: 'wed', tier: 3, text: 'Centerpieces that match the sample', bonus: 5, test: s => s.best('centerpiece') >= .9 },
    { id: 'runs', tier: 3, text: 'Every order on the right run', bonus: 5, test: s => s.best('orders') >= .95 }],
  pace: 4,
};
export const order = 141;
export function init(G) { G.jobGames.register(quicker(SPEC, G, { arrange: 4, condition: 2, cooler: 1, wrap: 1, load_van: 1 })); }   /* real-play QA: more (and more varied) games in a shift */
