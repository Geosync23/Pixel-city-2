// dock_worker.js — the DOCK WORKER as its own little game (docs/JOBS_OVERHAUL.md; owner msg 287).
//
// DESIGN. The fantasy: Pier 7 Freight at sunrise. Gus says nine words a day ("Yellow line." "Legs. Not back."), Annie sings from the cab of Bertha the crane, Kip
// apologizes to pallets, and Skipper Wren's Osprey will not wait for the tide. The core loop follows freight across the shed: a TRUCK backs in and its crates come
// down the ramp (catch them on the hand truck), they are built into a pallet (heavy low, labels out), the manifest is counted and put right, and the pallet goes out
// to the boat. A truck is ONE ticket that runs the whole chain. Over a shift: the first truck, morning freight, THE OSPREY ON THE TIDE (the boat must be loaded
// before the water goes: the pallet, then the lift), tea break (and the crate marked LIVE CRABS), the last boat out. Tier 2 (Freight Handler) adds signaling Bertha:
// walk the trolley over the right stack and call the drop while the load swings, and the crabs. Tier 3 (Forklift Operator) puts you on the forklift (drive the yard
// without touching a cat, a crate or Kip) and makes you the one who CHECKS other people's pallets before they sail: find the one crate that is wrong, or pass it.
// The thing people remember: Annie on the radio, a container swinging, and your thumb on DROP.
//
// GAMES (id, tier): unload 1 (drag the hand truck under the falling crates), stack 1 (turn each crate label-out and set heavy ones low), manifest 1 (count the
// crates and correct the sheet with + and -), crane 2 (step the trolley, drop on the swing), crabs 2 (tap the runaways), forklift 3 (steer a grid with four
// arrows), check 3 (tap the crate that is wrong, or pass the pallet).
// SET PIECES (`run` steps): `truckRun` (noted 'truck'): unload at the truck bay -> stack at the pallet -> manifest at the board. `ospreyRun` (noted 'osprey'):
// tier 1 stack -> manifest; tier 2 stack -> crane; tier 3 forklift -> crane. The player walks between the real stations.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { shell, frame, walkToStation, man, arrow, closing } from './_station_agent_kit.js';

const JOB = 'dock_worker', COL = { RED: '#d8342e', BLUE: '#3b82d6', GREEN: '#3fae5a', YELLOW: '#f2c230' }, COLK = Object.keys(COL), WOOD = '#c99a62', WOODD = '#8a5a3a';
function crate(g, x, y, w, h, stripe, o = {}) { K.box(g, x, y, w, h, o.heavy ? '#a8784a' : WOOD); K.R(g, x + 1, y + Math.floor(h / 2) - 1, w - 2, 3, stripe || WOODD); K.R(g, x + 3, y + 1, 1, h - 2, WOODD); K.R(g, x + w - 4, y + 1, 1, h - 2, WOODD); if (o.heavy) K.text(g, 'H', x + w / 2, y + h - 7, '#3a2a1a', { align: 'c' }); }

/* ---------------------------------------------------------------- 1. the truck: catch them on the hand truck ---------------------------------------------------------------- */
function unloadGame(E, ctx) {
  const N = Math.round(6 + 3 * E.d), fall = 2.3 - .7 * E.d, gap = 1.25 - .3 * E.d;
  E.cap('Gus: "Legs. Not back." Drag the hand truck under each crate before it lands.');
  return shell(E, { n: 1, secs: 40, pause: 1,
    start() { const cs = []; let lx = 90; for (let i = 0; i < N; i++) { let x; do { x = K.pick([K.irnd(18, 66), K.irnd(114, 162)]); } while (Math.abs(x - lx) < 26 || Math.abs(x - lx) > 100); lx = x; cs.push({ x, t0: .5 + i * gap, c: K.pick(COLK), st: 0, heavy: Math.random() < .3 }); } return { cs, cart: 90, drag: false, got: 0, done: 0 }; },
    tick(dt, S) { const r = S.r; for (const c of r.cs) { if (c.st || S.e < c.t0) continue; const f = (S.e - c.t0) / (fall * (c.heavy ? .85 : 1)); if (f >= 1) { c.st = Math.abs(c.x - r.cart) < 16 ? 1 : 2; r.done++; if (c.st === 1) { r.got++; K.spark(S.parts, c.x, 86, K.GOLD, 4); } else { S.buzz(); E.cap(K.pick(['Kip: "Sorry! That one was... no, that one was full."', 'Gus: "Mm."', 'It lands on the concrete. A cat leaves quickly.'])); } } }
      if (r.done >= N) { S.t = S.secs; S.end(r.got / N - .001, r.cart, 80); } },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#b9b2a4'); K.box(g, -2, -2, 184, 22, '#4a6a8a'); K.R(g, 0, 16, 180, 4, '#2a2733'); K.text(g, 'PIER 7 FREIGHT', 90, 5, '#ffffff', { align: 'c' }); K.R(g, 0, 100, 180, 2, K.GOLD);
      for (const c of r.cs) { if (S.e < c.t0 || c.st === 1) continue; const f = Math.min(1, (S.e - c.t0) / (fall * (c.heavy ? .85 : 1))), y = c.st === 2 ? 90 : 18 + f * f * 62; crate(g, c.x - 9, y, 18, 14, COL[c.c], { heavy: c.heavy }); if (!c.st) K.R(g, c.x - 6, 101, 12, 1, '#5b5566'); }
      const x = Math.round(r.cart); K.R(g, x - 14, 96, 28, 3, '#d63a3a'); K.R(g, x + 12, 70, 2, 28, '#d63a3a'); K.disc(g, x - 9, 102, 3, K.INK); K.disc(g, x + 9, 102, 3, K.INK); for (let i = 0; i < Math.min(3, r.got); i++) crate(g, x - 9, 82 - i * 13, 18, 14, WOODD);
      K.text(g, r.got + '/' + N, 176, 24, K.INK, { align: 'r' });
    },
    down(x, y, S) { S.r.drag = true; S.r.cart = K.clamp(x, 14, 166); }, move(x, y, S) { if (S.r.drag) S.r.cart = K.clamp(x, 14, 166); }, up(x, y, S) { S.r.drag = false; },
    want(S) { const r = S.r, c = r.cs.filter(q => !q.st && S.e >= q.t0 - .3).sort((a, b) => a.t0 - b.t0)[0]; if (!c || Math.abs(c.x - r.cart) < 5) return { ready: false }; return { type: 'drag', x: r.cart, y: 98, tx: c.x, ty: 98, ready: true }; } });
}

/* ---------------------------------------------------------------- 2. the pallet: heavy low, labels out ---------------------------------------------------------------- */
function stackGame(E, ctx) {
  const d = ctx.data || {}, color = d.color || K.pick(COLK), extra = ctx.tier >= 2, trect = j => [6 + j * 34, 8, 30, 30], srect = k => [104 + (k % 2) * 34, k < 2 ? 76 : 44, 32, 30];
  E.cap('Kip: "Heavy low, labels out." Tap a crate to pick it, tap it again to turn it, then tap a place on the pallet.' + (extra ? ' Only ' + color.toLowerCase() + ' stripes.' : ''));
  return shell(E, { n: 1, secs: 34, pause: 1,
    start() { const cs = K.shuffle([{ h: 1 }, { h: 1 }, { h: 0 }, { h: 0 }, ...(extra ? [{ h: K.irnd(0, 1), wrong: 1 }] : [])]).map(c => Object.assign(c, { rot: K.irnd(1, 3), c: c.wrong ? K.pick(COLK.filter(x => x !== color)) : color, at: -1 })); return { cs, sel: -1, err: 0 }; },
    timeout(S) { const r = S.r; S.end(.3 * r.cs.filter(c => c.at >= 0).length / 4 - .01); },
    draw(g, S) {
      const r = S.r, one = (c, q, sel) => { crate(g, q[0], q[1], q[2], q[3], COL[c.c], { heavy: c.h }); const L = [[q[0] + 8, q[1] + q[3] - 5, q[2] - 16, 4], [q[0] + 1, q[1] + 8, 4, q[3] - 16], [q[0] + 8, q[1] + 1, q[2] - 16, 4], [q[0] + q[2] - 5, q[1] + 8, 4, q[3] - 16]][c.rot]; K.R(g, L[0], L[1], L[2], L[3], '#ffffff'); if (sel) { frame(g, q, K.INK); frame(g, [q[0] - 1, q[1] - 1, q[2] + 2, q[3] + 2], K.GOLD); } };
      K.R(g, 0, 40, 100, 70, '#b9b2a4'); K.text(g, 'LABEL = WHITE EDGE', 4, 46, K.INK); K.text(g, 'IT MUST FACE DOWN,', 4, 54, K.INK); K.text(g, 'TOWARD YOU.', 4, 62, K.INK); K.text(g, 'H = HEAVY: BOTTOM ROW', 4, 74, '#6a4028'); K.text(g, 'PALLET: ' + color, 4, 86, K.INK); K.R(g, 4, 94, 30, 6, COL[color]);
      r.cs.forEach((c, j) => { if (c.at < 0) one(c, trect(j), r.sel === j); });
      K.R(g, 100, 40, 80, 70, '#a8a294'); K.R(g, 102, 106, 70, 4, WOODD); for (let k = 0; k < 4; k++) { const q = srect(k), c = r.cs.find(x => x.at === k); if (c) one(c, q, false); else { K.R(g, q[0], q[1], q[2], q[3], '#b9b2a4'); frame(g, [q[0] + 1, q[1] + 1, q[2] - 2, q[3] - 2], r.sel >= 0 ? K.GOLD : '#8a8272'); } }
    },
    down(x, y, S) { const r = S.r, j = r.cs.findIndex((c, i) => c.at < 0 && K.hit(trect(i), x, y)); if (j >= 0) { if (r.sel === j) r.cs[j].rot = (r.cs[j].rot + 1) % 4; else r.sel = j; return; }
      const k = [0, 1, 2, 3].find(i => K.hit(srect(i), x, y)); if (k === undefined || r.sel < 0 || r.cs.some(c => c.at === k)) return; const c = r.cs[r.sel];
      if (c.wrong) { r.err++; S.buzz(); E.cap('Wrong stripe. That crate belongs on another pallet.'); r.sel = -1; return; } if (k >= 2 && !r.cs.some(q => q.at === k - 2)) { S.buzz(); E.cap('Nothing under it yet. Bottom row first.'); return; }
      let bad = ''; if (c.rot !== 0) bad = 'The label faces the wrong way. Nobody can read it now.'; else if (c.h && k >= 2) bad = 'Heavy on top. Gus looks at it for a long time.'; else if (!c.h && k < 2 && r.cs.filter(q => q.h && !q.wrong && q.at < 0).length > 1 - r.cs.filter(q => q.at >= 0 && q.at < 2).length) bad = 'A light one at the bottom leaves no room for the heavy ones.';
      if (bad) { r.err++; S.buzz(); E.cap(bad); if (c.rot !== 0) return; } c.at = k; r.sel = -1; K.spark(S.parts, x, y, K.GOLD, 3); if (r.cs.filter(q => q.at >= 0).length >= 4) S.end(Math.max(.2, 1 - .2 * r.err), 138, 70); },
    want(S) { const r = S.r, free = k => !r.cs.some(c => c.at === k), bot = [0, 1].find(free), c = r.cs.map((q, i) => [q, i]).filter(q => q[0].at < 0 && !q[0].wrong && (bot !== undefined ? q[0].h || !r.cs.some(z => z.h && z.at < 0) : true))[0]; if (!c) return { ready: false };
      if (r.sel !== c[1] || c[0].rot !== 0) { const q = trect(c[1]); return { type: 'tap', x: q[0] + 15, y: q[1] + 15, ready: true }; } const k = bot !== undefined ? bot : [2, 3].find(free), q = srect(k); return { type: 'tap', x: q[0] + 16, y: q[1] + 15, ready: true }; } });
}

/* ---------------------------------------------------------------- 3. the manifest: count, and put the sheet right ---------------------------------------------------------------- */
function manifestGame(E, ctx) {
  const cols = K.sample(COLK, 3), TICK = [112, 90, 62, 17], brect = (i, plus) => [plus ? 160 : 114, 28 + i * 19, 16, 16];
  E.cap('Count the crates of each stripe. Fix the sheet with + and -, then tick it.');
  return shell(E, { n: 1, secs: 30, pause: 1,
    start() { const real = cols.map(() => K.irnd(2, 4 + Math.round(3 * E.d))), sheet = real.slice(); const w = K.irnd(0, 2); sheet[w] += K.pick([-1, 1, 2]); if (E.d > .4) { const w2 = (w + 1) % 3; sheet[w2] += K.pick([-1, 1]); }
      const spots = K.shuffle(Array.from({ length: 24 }, (_, i) => i)), cr = []; let n = 0; real.forEach((q, ci) => { for (let k = 0; k < q; k++) cr.push({ ci, s: spots[n++] }); }); return { real, sheet: sheet.map(v => Math.max(0, v)), cr, pick: 0 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 108, 110, '#b9b2a4'); K.R(g, 0, 98, 108, 2, K.GOLD); for (const c of r.cr) crate(g, 4 + (c.s % 6) * 17, 8 + Math.floor(c.s / 6) * 22 + (c.s % 2) * 3, 15, 13, COL[cols[c.ci]]);
      K.card(g, 110, 4, 68, 82); K.text(g, 'MANIFEST', 144, 8, K.INK, { align: 'c' }); K.R(g, 112, 16, 64, 1, K.INK); K.text(g, 'OSPREY, PIER 7', 144, 19, '#8a8272', { align: 'c' });
      cols.forEach((c, i) => { const y = 28 + i * 19; K.btn(g, brect(i, 0), '-'); K.btn(g, brect(i, 1), '+'); K.R(g, 133, y + 2, 24, 12, COL[c]); K.text(g, String(r.sheet[i]), 145, y + 4, c === 'YELLOW' ? K.INK : '#ffffff', { s: 2, align: 'c' }); if (S.wait > 0 && r.sheet[i] !== r.real[i]) K.text(g, 'IS ' + r.real[i], 145, y - 5, '#8f1f1b', { align: 'c', bg: '#ffffff' }); });
      K.btn(g, TICK, 'TICK IT', { col: '#d8f0c8' });
    },
    down(x, y, S) { const r = S.r; for (let i = 0; i < 3; i++) for (const p of [0, 1]) if (K.hit(brect(i, p), x, y, 1)) { r.sheet[i] = K.clamp(r.sheet[i] + (p ? 1 : -1), 0, 12); return; } if (K.hit(TICK, x, y, 1)) { const bad = r.sheet.filter((v, i) => v !== r.real[i]).length; if (bad) E.cap('Gus reads the sheet, then the pallet, then you.'); S.end(Math.max(0, 1 - .4 * bad), 144, 98); } },
    want(S) { const r = S.r, i = r.sheet.findIndex((v, k) => v !== r.real[k]); if (i < 0) return { type: 'tap', x: 143, y: 98, ready: true }; const q = brect(i, r.sheet[i] < r.real[i] ? 1 : 0); return { type: 'tap', x: q[0] + 8, y: q[1] + 8, ready: true }; } });
}

/* ---------------------------------------------------------------- 4. Bertha: step the trolley, drop on the swing ---------------------------------------------------------------- */
const ANNIE = ['Annie: "BERTHA TO THE FLOOR! Load coming over!"', 'Annie: "Set it down as if it were eggs!"', 'Annie: "Look up and love it!"', 'Annie: "I am not angry. I am singing ABOUT it."'];
function craneGame(E, ctx) {
  const SX = [40, 90, 140], LB = [4, 88, 36, 20], RB = [140, 88, 36, 20], DB = [56, 88, 68, 20], per = 2.3 - .5 * E.d, amp = 11 + 5 * E.d, cols = K.sample(COLK, 3); let last = -1;
  E.cap('Annie cannot see the floor. Step the trolley over the stack of the same color, then call DROP as the load swings over it.');
  return shell(E, { n: 3, secs: 14 - 2 * E.d, pause: .9,
    start() { let k = K.irnd(0, 2); if (k === last) k = (k + 1) % 3; last = k; return { k, tx: SX[(k + 1 + K.irnd(0, 1)) % 3] + K.pick([-10, 10, 0]), ph: Math.random() * 6, fall: -1, land: 0, hs: SX.map(() => K.irnd(1, 2)) }; },
    tick(dt, S) { const r = S.r; if (r.fall >= 0) { r.fall += dt * 2.6; if (r.fall >= 1) { const off = Math.abs(r.land - SX[r.k]), other = SX.some((x, i) => i !== r.k && Math.abs(r.land - x) < 12); E.cap(off <= 7 ? K.pick(ANNIE) : other ? 'Wrong stack. Annie is singing about it.' : 'It lands crooked. Gus: "Mm."'); S.end(off <= 7 ? 1 : off <= 12 ? .6 : .15, r.land, 70); } } },
    draw(g, S) {
      const r = S.r, off = Math.sin(S.e * 6.283 / per + r.ph) * amp, cx = r.fall >= 0 ? r.land : r.tx + off, top = 78 - r.hs[r.k] * 12, cy = r.fall >= 0 ? K.lerp(30, top - 12, Math.min(1, r.fall)) : 30;
      K.R(g, 0, 0, 180, 86, '#bfe4f4'); K.R(g, 0, 78, 180, 8, '#8a8f99'); K.R(g, 0, 8, 180, 4, '#f2c230'); K.R(g, 0, 12, 180, 1, K.INK); K.box(g, r.tx - 9, 4, 18, 10, '#d63a3a'); K.line(g, r.tx, 14, cx, cy, K.INK, 1);
      SX.forEach((x, i) => { for (let h = 0; h < r.hs[i]; h++) { K.box(g, x - 14, 66 - h * 12, 28, 12, COL[cols[i]]); for (let v = x - 10; v < x + 12; v += 5) K.R(g, v, 67 - h * 12, 1, 10, '#00000033'); } K.R(g, x - 15, 79, 30, 2, COL[cols[i]]); });
      K.box(g, cx - 14, cy, 28, 12, COL[cols[r.k]]); for (let v = cx - 10; v < cx + 12; v += 5) K.R(g, v, cy + 1, 1, 10, '#00000033'); K.R(g, cx - 1, cy - 3, 3, 3, K.INK);
      K.btn(g, LB, '<<'); K.btn(g, RB, '>>'); K.btn(g, DB, 'DROP', { col: '#f2d470', dim: r.fall >= 0 });
    },
    down(x, y, S) { const r = S.r; if (r.fall >= 0) return; if (K.hit(LB, x, y, 2)) r.tx = Math.max(20, r.tx - 10); else if (K.hit(RB, x, y, 2)) r.tx = Math.min(160, r.tx + 10); else if (K.hit(DB, x, y, 2)) { r.land = r.tx + Math.sin(S.e * 6.283 / per + r.ph) * amp; r.fall = 0; } },
    want(S) { const r = S.r; if (r.fall >= 0) return { ready: false }; const dx = SX[r.k] - r.tx; if (Math.abs(dx) >= 10) return { type: 'tap', x: dx < 0 ? 22 : 158, y: 98, ready: true }; const off = r.tx + Math.sin((S.e + .06) * 6.283 / per + r.ph) * amp - SX[r.k]; return Math.abs(off) < 3.5 ? { type: 'tap', x: 90, y: 98, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 5. LIVE CRABS ---------------------------------------------------------------- */
const CRAB = ['r..rr..r', 'r.rrrr.r', '.rrrrrr.', 'rrkrrkrr', '.rrrrrr.', 'r.r..r.r'];
function crabsGame(E, ctx) {
  const N = Math.round(6 + 4 * E.d), sp = 20 + 14 * E.d;
  E.cap('The crate marked LIVE CRABS has opinions. Tap each crab before it reaches the edge of the dock.');
  return shell(E, { n: 1, secs: 30, pause: 1,
    start() { const cs = []; for (let i = 0; i < N; i++) { const a = Math.random() * 6.283; cs.push({ t0: .4 + i * (1.1 - .3 * E.d), a, x: 90, y: 56, st: 0, z: Math.random() * 6 }); } return { cs, got: 0, done: 0 }; },
    tick(dt, S) { const r = S.r; for (const c of r.cs) { if (c.st || S.e < c.t0) continue; const zig = Math.sin(S.e * 5 + c.z) * .9; c.x += Math.cos(c.a + zig) * sp * dt; c.y += Math.sin(c.a + zig) * sp * dt * .7; if (c.x < 4 || c.x > 176 || c.y < 6 || c.y > 104) { c.st = 2; r.done++; S.buzz(); E.cap('One is over the side. Skipper Wren will hear about it.'); } }
      if (r.done >= N) { S.t = S.secs; S.end(r.got / N - .001, 90, 56); } },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#b9b2a4'); K.R(g, 0, 0, 180, 4, '#3b82d6'); K.R(g, 0, 106, 180, 4, '#3b82d6'); K.R(g, 0, 0, 3, 110, '#3b82d6'); K.R(g, 177, 0, 3, 110, '#3b82d6'); for (let x = 20; x < 180; x += 40) K.R(g, x, 4, 1, 102, '#a8a294');
      crate(g, 76, 44, 28, 24, '#d8342e'); K.R(g, 79, 48, 22, 7, '#ffffff'); K.text(g, 'CRABS', 90, 49, '#8f1f1b', { align: 'c' }); K.R(g, 96, 44, 8, 5, K.INK);
      for (const c of r.cs) { if (S.e < c.t0 || c.st) continue; K.sprite(g, CRAB, { r: '#e05a3a', k: K.INK }, c.x - 8, c.y - 6 + (Math.floor(S.e * 8 + c.z) % 2), 2); }
      K.text(g, r.got + '/' + N, 174, 8, K.INK, { align: 'r' });
    },
    down(x, y, S) { const r = S.r, c = r.cs.filter(q => !q.st && S.e >= q.t0 && Math.hypot(q.x - x, q.y - y) < 13).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (!c) return; c.st = 1; r.got++; r.done++; K.spark(S.parts, c.x, c.y, K.GOLD, 5); },
    want(S) { const r = S.r, edge = c => Math.min(c.x, 180 - c.x, c.y * 1.4, (110 - c.y) * 1.4), c = r.cs.filter(q => !q.st && S.e >= q.t0 + .5).sort((a, b) => edge(a) - edge(b))[0]; if (!c) return { ready: false }; return { type: 'tap', x: c.x, y: c.y, ready: true }; } });
}

/* ---------------------------------------------------------------- 6. the forklift: four arrows and a yard ---------------------------------------------------------------- */
function forkGame(E, ctx) {
  const W = 8, H = 5, CS = 20, OX = 10, OY = 6, DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]], AB = [[76, 112, 28, 20], [108, 136, 28, 20], [76, 136, 28, 20], [44, 136, 28, 20]], AT = ['UP', '>', 'DOWN', '<'];
  function bfs(grid, sx, sy) { const dist = {}, q = [[sx, sy]]; dist[sx + ',' + sy] = 0; while (q.length) { const [x, y] = q.shift(); for (const [dx, dy] of DIRS) { const nx = x + dx, ny = y + dy, k = nx + ',' + ny; if (nx < 0 || ny < 0 || nx >= W || ny >= H || grid[ny][nx] || dist[k] !== undefined) continue; dist[k] = dist[x + ',' + y] + 1; q.push([nx, ny]); } } return dist; }
  function gen() { for (let t = 0; t < 80; t++) { const grid = []; for (let y = 0; y < H; y++) { grid.push([]); for (let x = 0; x < W; x++) grid[y].push((x === 0 && y === H - 1) || (x === W - 1 && y === 0) ? 0 : Math.random() < .26 + .08 * E.d ? K.irnd(1, 4) : 0); } const d = bfs(grid, W - 1, 0)[0 + ',' + (H - 1)]; if (d !== undefined && d >= 12) return { grid, par: d }; }
    const grid = Array.from({ length: H }, () => Array(W).fill(0)); grid[3][1] = 1; grid[1][6] = 2; return { grid, par: 11 }; }
  E.cap('Beep, beep, beep. Drive the pallet to the ramp (gold). Not into crates, not into Kip, never into a cat.');
  return shell(E, { n: 1, secs: 40, pause: 1.1,
    start() { const q = gen(); return { grid: q.grid, par: q.par, x: 0, y: H - 1, moves: 0, err: 0, dir: 1, bump: 0 }; },
    tick(dt, S) { S.r.bump = Math.max(0, S.r.bump - dt); },
    timeout(S) { S.end(.15); },
    draw(g, S) {
      const r = S.r; K.R(g, OX - 2, OY - 2, W * CS + 4, H * CS + 4, K.INK); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const px = OX + x * CS, py = OY + y * CS, t = r.grid[y][x]; K.R(g, px, py, CS - 1, CS - 1, (x + y) % 2 ? '#b9b2a4' : '#c2bbad');
        if (x === W - 1 && y === 0) { K.R(g, px, py, CS - 1, CS - 1, K.GOLD); K.text(g, 'RAMP', px + 10, py + 7, K.INK, { align: 'c' }); } if (t === 1 || t === 2) crate(g, px + 2, py + 3, 15, 13, COL[COLK[t]]); else if (t === 3) man(g, px + 5, py + 2, 5, 2, '#f2c230'); else if (t === 4) K.sprite(g, ['k...k...', 'kk.kk..o', 'ooooo..o', 'ooooooo.', '.oooooo.', '.o.o.o..'], { o: '#e8843a', k: '#e8843a' }, px + 2, py + 5, 2); }
      const px = OX + r.x * CS + (r.bump > 0 ? Math.round(Math.sin(r.bump * 60) * 2) : 0), py = OY + r.y * CS; K.box(g, px + 3, py + 5, 13, 11, '#f2c230'); K.R(g, px + 5, py + 2, 8, 4, K.INK); K.disc(g, px + 5, py + 16, 2, K.INK); K.disc(g, px + 13, py + 16, 2, K.INK); crate(g, px + 6 + DIRS[r.dir][0] * 5, py + 1 + DIRS[r.dir][1] * 3, 9, 7, WOODD);
      AB.forEach((q, k) => { K.btn(g, q, null, { col: '#f2d470' }); arrow(g, q[0] + 14, q[1] + 9, k, K.INK, 2); }); K.text(g, 'MOVES ' + r.moves, 4, 118, K.INK); K.text(g, 'BEST ' + r.par, 4, 126, '#5b5566'); if (r.err) K.text(g, 'BUMPS ' + r.err, 176, 118, '#8f1f1b', { align: 'r' });
    },
    down(x, y, S) { const r = S.r, k = AB.findIndex(q => K.hit(q, x, y, 1)); if (k < 0) return; const nx = r.x + DIRS[k][0], ny = r.y + DIRS[k][1]; r.dir = k; if (nx < 0 || ny < 0 || nx >= W || ny >= H) return; const t = r.grid[ny][nx];
      if (t) { r.err++; r.bump = .3; S.buzz(); E.cap(t === 3 ? 'Kip: "Sorry! That was me. I was standing."' : t === 4 ? 'The orange cat does not move. You do.' : 'Gus: "Yellow line."'); return; } r.x = nx; r.y = ny; r.moves++;
      if (nx === W - 1 && ny === 0) S.end(Math.max(.4, 1 - .06 * Math.max(0, r.moves - r.par) - .2 * r.err), OX + nx * CS + 10, 14); },
    want(S) { const r = S.r, d = bfs(r.grid, W - 1, 0), here = d[r.x + ',' + r.y]; if (here === undefined) return { ready: false }; const k = DIRS.findIndex(([dx, dy]) => d[(r.x + dx) + ',' + (r.y + dy)] === here - 1); if (k < 0) return { ready: false }; const q = AB[k]; return { type: 'tap', x: q[0] + 14, y: q[1] + 10, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. Kip's pallets: find the one crate that is wrong ---------------------------------------------------------------- */
const FAULT = { heavy: 'A heavy crate on top of a light one.', label: 'A label turned in: nobody can read where it goes.', color: 'One stripe is not this pallet\'s color.', hang: 'A crate hanging over the edge. It will go in the harbor.', none: 'Nothing wrong with it. Kip did that.' };
function checkGame(E, ctx) {
  const PASS = [116, 86, 60, 18]; let lastF = '';
  const pos = (c, r0, cr) => [14 + c * 30 + (cr.hang ? (c === 0 ? -6 : c === 2 ? 6 : 0) : 0), 72 - r0 * 23, 28, 22];
  E.cap('Kip built these. Tap the one crate that is wrong, or pass the pallet. Kip is watching from behind the forklift.');
  return shell(E, { n: 4, secs: 10 - 3 * E.d,
    start() { let f = K.pick(['heavy', 'label', 'color', 'hang', 'none']); if (f === lastF) f = f === 'none' ? 'label' : 'none'; lastF = f; const color = K.pick(COLK), cs = []; for (let c = 0; c < 3; c++) { const ws = [K.irnd(1, 2), K.irnd(0, 2), K.irnd(0, 1)].sort((a, b) => b - a); for (let r0 = 0; r0 < 3; r0++) cs.push({ c, r: r0, w: ws[r0], col: color, label: 1 }); }
      let bad = -1; if (f === 'heavy') { const c = K.irnd(0, 2), lo = cs.find(q => q.c === c && q.r === 1), hi = cs.find(q => q.c === c && q.r === 2); lo.w = 0; hi.w = 2; cs.find(q => q.c === c && q.r === 0).w = 2; bad = cs.indexOf(hi); } else if (f !== 'none') { bad = f === 'hang' ? cs.findIndex(q => q.r === 2 && q.c !== 1 && (q.c === 0) === (Math.random() < .5)) : K.irnd(0, 8); if (bad < 0) bad = 2; if (f === 'label') cs[bad].label = 0; if (f === 'color') cs[bad].col = K.pick(COLK.filter(x => x !== color)); if (f === 'hang') cs[bad].hang = 1; }
      return { cs, bad, f, color, pick: -2 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#b9b2a4'); K.R(g, 8, 95, 96, 5, WOODD); K.R(g, 0, 100, 180, 2, K.GOLD);
      r.cs.forEach((c, i) => { const q = pos(c.c, c.r, c); crate(g, q[0], q[1], q[2], q[3], COL[c.col], { heavy: false }); K.text(g, ['L', 'M', 'H'][c.w], q[0] + 4, q[1] + 3, '#3a2a1a'); if (c.label) { K.R(g, q[0] + 14, q[1] + 13, 11, 7, '#ffffff'); K.R(g, q[0] + 16, q[1] + 15, 7, 1, K.INK); K.R(g, q[0] + 16, q[1] + 17, 5, 1, K.INK); } if (S.wait > 0 && i === r.bad) frame(g, q, K.GOOD); else if (S.wait > 0 && i === r.pick) frame(g, q, K.BAD); });
      K.card(g, 110, 6, 66, 74, '#eaf6fb'); ['PALLET: ' + r.color, '', 'H UNDER M', 'UNDER L.', 'EVERY LABEL', 'SHOWS.', 'ONE COLOR.', 'NOTHING', 'OVER THE EDGE.'].forEach((l, k) => K.text(g, l, 113, 10 + k * 7, k ? K.INK : '#3b4a7a')); K.R(g, 113, 17, 24, 5, COL[r.color]);
      K.btn(g, PASS, 'GOOD PALLET', { on: r.pick === -1, col: '#d8f0c8' }); if (S.wait > 0 && r.bad < 0) frame(g, PASS, K.GOOD);
    },
    down(x, y, S) { const r = S.r; let k = -2; if (K.hit(PASS, x, y, 1)) k = -1; else { const i = r.cs.findIndex(c => K.hit(pos(c.c, c.r, c), x, y)); if (i >= 0) k = i; } if (k === -2) return; r.pick = k; E.cap(k === r.bad ? (r.bad < 0 ? 'Kip: "Really? REALLY?" Annie claps from the sky.' : FAULT[r.f]) : FAULT[r.f]); S.end(k === r.bad ? 1 : 0, x, y); },
    want(S) { const r = S.r; if (r.bad < 0) return { type: 'tap', x: 146, y: 95, ready: true }; const c = r.cs[r.bad], q = pos(c.c, c.r, c); return { type: 'tap', x: q[0] + 14, y: q[1] + 11, ready: true }; } });
}

/* ---------------------------------------------------------------- the set pieces ---------------------------------------------------------------- */
async function chain(ctx, list, quitMsg) {
  const qs = [], data = ctx.data || {};
  try { for (const [id, tag] of list) { await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data }); if (q === null || q === undefined) { toast(quitMsg, 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  return qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6;
}
async function truckRun(ctx) { toast('A truck is backing into bay 1. Beep, beep, beep.', 'info', 2600); const q = await chain(ctx, [['unload', 'truck_bay'], ['stack', 'colour_pallet'], ['manifest', 'manifest_board']], 'The truck is still half full: the ticket stays open.'); if (q !== null) toast(q >= .85 ? 'Gus: "Good."' : 'Gus: "Mm."', q >= .85 ? 'good' : 'info', 2400); return q; }
async function ospreyRun(ctx) {
  toast('Skipper Wren: "Osprey alongside. Do not ask what time I was due."', 'info', 3200); const t = ctx.tier;
  const q = await chain(ctx, t >= 3 ? [['forklift', 'forklift'], ['crane', 'ship_ramp']] : t >= 2 ? [['stack', 'colour_pallet'], ['crane', 'ship_ramp']] : [['stack', 'colour_pallet'], ['manifest', 'manifest_board']], 'The Osprey is still waiting: the ticket stays open.');
  if (q !== null) toast(q >= .85 ? 'The Osprey sails on the tide. Wren touches his cap.' : 'The Osprey sails. Nobody says the word.', q >= .85 ? 'good' : 'info', 3000); return q;
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Dock Hand', does: 'Catch the crates off the truck, build the pallet heavy low and labels out, count and correct the manifest', tease: [
      { who: 'annie', text: 'BERTHA TO THE FLOOR! One day you will be my eyes down there. Not yet! Look up and love it!' }, { who: 'kip', text: 'There is a crate marked LIVE CRABS. They let the next grade chase them. I have seen it. It is a lot.' },
      { who: 'gus', text: 'Crane signals. Later.' }, { who: 'kip', text: 'I walked all the way round the forklift today. You will drive it before I do.' }] },
    { name: 'Freight Handler', welcome: { by: "annie", text: "Freight Handler! You signal Bertha now. That is me, up top. I cannot see the floor, so you call the drop!" }, does: 'Signal Bertha the crane (step the trolley, call the drop) and round up the live crabs', tease: [
      { who: 'gus', text: 'Forklift. Next. Yellow line.' }, { who: 'annie', text: 'Somebody has to check the pallets before they sail. Gus does it with one eyebrow. You are next!' },
      { who: 'kip', text: 'When you are an operator, would you check mine first? I would rather it was you.' }] },
    { name: 'Forklift Operator', welcome: { by: "gus", text: "Forklift. Keys are on the hook. Kip shows you the horn. You check his pallets now. He knows." }, does: 'Drive the forklift through the yard and check everybody\'s pallets before they sail' }],
  tasks: [
    { id: 'truck_run', name: 'Work the Truck', station: 'truck_bay', minutes: 12, anim: 'lift', bonus: 2.5, tier: 1, countsAs: 3 },
    { id: 'osprey_run', name: 'Load the Osprey', station: 'ship_ramp', minutes: 10, anim: 'carry', bonus: 3, tier: 1, countsAs: 3 },
    { id: 'signal_crane', name: 'Signal Bertha', station: 'ship_ramp', minutes: 4, anim: 'wave', bonus: 1.25, tier: 2 },
    { id: 'catch_crabs', name: 'Catch the Crabs', station: 'colour_pallet', minutes: 3, anim: 'work', bonus: 2, tier: 2 },
    { id: 'fork_run', name: 'Forklift Run', station: 'forklift', minutes: 5, anim: 'sit', bonus: 1.5, tier: 3 },
    { id: 'check_pallets', name: 'Check the Pallets', station: 'colour_pallet', minutes: 4, anim: 'read', bonus: 1.5, tier: 3 }],
  sets: { osprey: 'The Osprey Comes In', truck: 'Work a Truck' },
  firstDay: { by: "gus", hello: "First day. Coffee is there. Kip shows you a pallet. Annie talks. Legs, not back.",
    phases: { open: "First truck. Hand truck under every crate.", build: "Morning freight. Stack it. Count it.", rush: "The Osprey sails on the tide. Unload, stack, tick. No stopping.", lull: "Tea break. Pallets and paper.", close: "Last boat. Last truck. Then done." }, bye: "Good." },
  games: {
    unload: { teach: { by: "gus", lines: ["Crates come off the truck. Drag the hand truck under.", "Be under each one before it lands.", "Legs. Not back."] }, title: 'Off the Truck', hint: 'Drag the hand truck under each falling crate.', tier: 1, make: unloadGame },
    stack: { teach: { by: "kip", lines: ["Tap a crate to pick it. Tap again to turn it.", "Then tap a place on the pallet.", "Heavy low, labels out. Always."] }, title: 'Build the Pallet', hint: 'Tap a crate, tap again to turn it, then tap a place. Heavy low, labels out.', tier: 1, make: stackGame },
    manifest: { teach: { by: "annie", lines: ["Count the crates of each stripe color.", "Fix the numbers on the sheet with + and -.", "When every line matches, tick it."] }, title: 'Tick the Manifest', hint: 'Count each stripe. Fix the numbers with + and -, then tick.', tier: 1, make: manifestGame },
    crane: { teach: { by: "annie", lines: ["Step the trolley over the stack of the same color.", "The load swings. Call DROP as it passes over.", "I cannot see the floor. You are my eyes!"] }, title: 'Signal Bertha', hint: 'Step the trolley over the matching stack. DROP as the load swings over it.', tier: 2, make: craneGame, verdicts: ['Annie is singing about it', 'It is down', 'Set down like eggs', 'Bertha purrs'] },
    crabs: { teach: { by: "kip", lines: ["They are out. Tap every crab you see.", "Get each one before it reaches the edge.", "Do not name them. I named them. It made it worse."] }, title: 'LIVE CRABS', hint: 'Tap every crab before it reaches the edge.', tier: 2, make: crabsGame },
    forklift: { teach: { by: "gus", lines: ["Tap the arrows. One square at a time.", "Drive the pallet to the gold ramp.", "Touch nothing. Not a crate. Never a cat."] }, title: 'The Forklift', hint: 'Tap the arrows to drive to the gold ramp. Touch nothing.', tier: 3, tall: true, make: forkGame },
    check: { teach: { by: "kip", lines: ["I built these. One crate may be wrong.", "Heavy on top, or a label facing in: tap it.", "All fine? Then GOOD PALLET."] }, title: 'Kip\'s Pallets', hint: 'Tap the one crate that is wrong, or GOOD PALLET if none is.', tier: 3, make: checkGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const truck = title => ({ title, steps: [s('truck_run', { run: truckRun, as: 'truck', data: { color: K.pick(COLK) } })] });
    const one = (id, task, game, title, o) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, { game, any: 1 })] }) }, o);
    const sweep = { id: 'sweep', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1) % 4;   /* four in turn: the trucks already bring plenty of stacking and manifests */
      return n === 1 ? { title: 'A stray crate on the apron', steps: [s('unload_crate', { any: 1, game: 'unload', name: 'Shift a Stray Crate' })] } : n === 2 ? { title: 'A pallet wants squaring up', steps: [s('stack_crate', { any: 1, game: 'stack', name: 'Square Up a Pallet' })] }
        : n === 3 ? (t >= 2 ? { title: 'Bertha has an empty hook', steps: [s('signal_crane', { any: 1, game: 'crane', name: 'Bring the Hook Round' })] } : { title: 'Waiting on a truck', steps: [s('check_manifest', { any: 1, name: 'Read the Manifest' })] })
        : { title: 'A sheet that does not add up', steps: [s('check_manifest', { any: 1, game: 'manifest' })] }; } };
    return [
      { id: 'open', name: 'First truck', share: .12, say: 'Gus: "Coffee is there." (He points. That was four of today\'s nine words.)', must: [{ id: 'first', make: () => truck('The first truck of the morning') }] },
      { id: 'build', name: 'Morning freight', share: .22, say: 'Annie: "Requests are open! I do sea shanties, show tunes, and one hymn!"', stream: [
        { id: 'truck', every: [300, 300], first: 40, limit: 1, make: () => truck(K.pick(['A truck from the cannery', 'The Hillcrest dairy truck', 'A truck nobody ordered'])) },
        one('sheet', 'check_manifest', 'manifest', 'A manifest that does not add up', { every: [300, 300], first: 16, limit: 1 }), one('lift', 'signal_crane', 'crane', 'Bertha has a load in the air', { tier: 2, every: [300, 300], first: 70, limit: 1 }), sweep] },
      { id: 'rush', name: 'The Osprey on the tide', share: .28, say: 'Skipper Wren: "Osprey alongside. The water is going. We do not say the other word."', stream: [
        { id: 'osprey', every: [300, 300], first: 4, limit: 1, make: () => ({ title: 'The Osprey must sail on the tide', steps: [s('osprey_run', { run: ospreyRun, as: 'osprey', data: { color: K.pick(COLK) } })] }) },
        { id: 'truck', every: [300, 300], first: 70, limit: 1, make: () => truck('A truck, in the middle of everything') }, one('stackone', 'stack_crate', 'stack', 'One more pallet for the Osprey', { every: [300, 300], first: 40, limit: 1 }), sweep] },
      { id: 'lull', name: 'Tea break', share: .18, say: 'Kip: "Do the cats have names? I have been calling the orange one sir."', stream: [
        one('crabs', 'catch_crabs', 'crabs', 'The crate marked LIVE CRABS', { tier: 2, every: [200, 200], first: 6, limit: 1 }), one('check', 'check_pallets', 'check', 'Kip would like his pallets checked', { tier: 3, every: [300, 300], first: 30, limit: 1 }),
        one('sheet', 'check_manifest', 'manifest', 'The afternoon manifest', { every: [300, 300], first: 14, limit: 1 }), one('fork', 'fork_run', 'forklift', 'A pallet for the far ramp', { tier: 3, every: [300, 300], first: 50, limit: 1 }), sweep] },
      { id: 'close', name: 'Last boat out', share: .2, say: 'Gus: "Good." (Annie, on the radio: "That is ten! He has gone over!")', must: [
        { id: 'last', make: () => truck('The last truck') }, t >= 3 ? one('sign', 'check_pallets', 'check', 'Sign off the last pallets') : t >= 2 ? one('lastlift', 'signal_crane', 'crane', 'The last lift of the day') : one('lastsheet', 'check_manifest', 'manifest', 'Close the manifest')], stream: [sweep] }];
  },
  goals: [
    { id: 'trucks', text: 'Every truck worked clean: 2 stars or better', bonus: 5, test: q => q.count('truck') >= 2 && q.min('truck') >= .55 },
    { id: 'tide', text: 'The Osprey sails on the tide (3 stars)', bonus: 5, test: q => q.count('osprey') > 0 && q.min('osprey') >= .85 },
    { id: 'sheet', text: 'Every manifest ticked right', bonus: 3, test: q => q.count('manifest') > 0 && q.min('manifest') >= .8 },
    { id: 'three', text: 'Three trucks in one shift', bonus: 4, test: q => q.count('truck') >= 3 },
    { id: 'lists', text: 'First truck and last truck both done', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'crabs', tier: 2, text: 'Not one crab over the side', bonus: 4, test: q => q.count('crabs') > 0 && q.min('crabs') >= .95 },
    { id: 'kip', tier: 3, text: 'Every pallet judged right', bonus: 4, test: q => q.count('check') > 0 && q.avg('check') >= .85 }],
  pace: 3,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  unload: ["Gus: \"Clean off the truck. Driver is already gone.\"", "Gus: \"Slow. The driver is tapping his watch.\""],
  stack: ["Gus: \"Square and tight. That will ride.\"", "Gus: \"It leans. Heavy at the bottom, kid.\""],
  manifest: ["Annie: \"Every line ticked right.\"", "Annie: \"The paper and the pallet do not agree.\""],
  crane: ["Bertha set it down like an egg. Kip gives a thumb.", "Kip: \"Watch my hands, not the box.\""],
  crabs: ["The crabs arrive alive and furious, as ordered.", "Wren: \"Some of those went the wrong way up.\""],
  forklift: ["Gus: \"Parked it clean. You may keep the keys.\"", "Gus: \"You clipped the rack. Slow at the corners.\""],
  check: ["Kip: \"Count is right. Sign it.\"", "Kip: \"Count it again. Slowly.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
