// jobgames/fishmonger.js — FISHMONGER at the Bay Fish Hall, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, new job.
//
// DESIGN. The fantasy: a stall that is a shop window made of ice, and a boss who sells fish the way other people conduct orchestras. You start as the ice hand. The core
// loop is the slab and the scale: lay the catch out in columns by species with the freshest forward, as Ione wants it (SLAB); build exactly the weight a customer
// asked for out of the pieces on the board, thumb off the scale (WEIGH); and call the catch back in the order Nell sang it, loud enough for the back (CALL). The
// morning has a tide: ice and slab before the doors, doors open, the queue (on a Friday it reaches the stamp board), the slack tide when Mr. Fry inspects forty
// kippers, and the wash down at noon. Tier 2 (Counter hand) gets a knife: FILLET in the right strokes, in order, and the QUEUE itself, three customers at the
// counter at once and the slab under your hands. Tier 3 (Fishmonger and buyer) goes to the dawn AUCTION, where the clock runs down and you stop it when the lot is
// worth its price by today's board, and buys the day's STOCK: how many crates of what, for the crowd the forecast promises. The set piece: the Friday queue.
import { K } from '../_jobkit.js';
import { base as base0, NO, tap, mid, bigFace } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Nell: "Fish does not wait and nor do I!"' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, GOOD, BAD, GOLD } = K, T = K.text;
const LITE = '#bfe8b0', DIM = '#6b5a3a', ICE = '#dff1f7', ICE2 = '#bcdcea', STEEL = '#b9c2cc', SLATE = '#3b4252';
const SP = [['COD', '#e8e0d0'], ['MACKEREL', '#5a8fb8'], ['SALMON', '#f08a6a'], ['CRAB', '#d8502e'], ['SQUID', '#e9c8e0'], ['TUNA', '#7a4a5a'], ['SHRIMP', '#f3a08a'], ['HADDOCK', '#c9c0b0'], ['KIPPER', '#c98f4e']];
function fish(c, s, x, y, w = 20) { const col = SP[s][1]; x = Math.round(x); y = Math.round(y);
  if (SP[s][0] === 'CRAB') { disc(c, x, y, 6, INK); disc(c, x, y, 5, col); R(c, x - 10, y - 4, 4, 3, col); R(c, x + 7, y - 4, 4, 3, col); R(c, x - 2, y - 2, 1, 1, INK); R(c, x + 2, y - 2, 1, 1, INK); return; }
  if (SP[s][0] === 'SQUID' || SP[s][0] === 'SHRIMP') { R(c, x - 6, y - 4, 10, 8, INK); R(c, x - 5, y - 3, 8, 6, col); for (let k = 0; k < 3; k++) R(c, x + 4, y - 3 + k * 3, 6, 1, col); R(c, x - 3, y - 1, 1, 1, INK); return; }
  const h = Math.max(6, Math.round(w / 3)); R(c, x - w / 2, y - h / 2, w - 4, h, INK); R(c, x - w / 2 + 1, y - h / 2 + 1, w - 6, h - 2, col); R(c, x - w / 2 + 1, y - h / 2 + 1, w - 6, 2, '#ffffff66'); R(c, x + w / 2 - 5, y - h / 2 - 1, 5, h + 2, INK); R(c, x + w / 2 - 4, y - h / 2, 3, h, col); R(c, x - w / 2 + 3, y - 1, 2, 2, INK); }

/* ---------- 1. slab: columns by species, freshest forward ---------- */
function gSlab(E) {
  const nc = E.d > .5 ? 4 : 3, g = base(E, 14 + nc * 6), sps = K.sample([0, 1, 2, 3, 4, 5, 6, 7], nc), cw = 172 / nc, cell = (ci, r) => [4 + ci * cw, r ? 20 : 46, cw - 2, 24], toks = K.shuffle([].concat(...sps.map((s, ci) => [{ s, ci, r: 0 }, { s, ci, r: 1 }]))).map(q => Object.assign(q, { at: 0 })), tw = 172 / toks.length, tr = i => [4 + i * tw, 78, tw - 1, 24];
  let drag = null, err = 0, placed = 0;
  g.timeup = () => g.finish(placed / toks.length * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = toks.findIndex((q, k) => !q.at && K.hit(tr(k), x, y)); if (i >= 0) drag = { q: toks[i], x, y }; };
  g.move = (x, y) => { if (drag) { drag.x = x; drag.y = y; } };
  g.up = (x, y) => { if (!drag) return; const q = drag.q; drag = null; if (g.busy() || y > 72) return; const ci = K.clamp(Math.floor((x - 4) / cw), 0, nc - 1), r = y < 45 ? 1 : 0;
    if (ci !== q.ci) { err++; g.bad(x, y); E.cap('Ione: "Species in columns. That is the ' + SP[sps[ci]][0].toLowerCase() + ' column."'); return; } if (r !== q.r) { err++; g.bad(x, y); E.cap('Ione: "Freshest forward. Today in front, yesterday behind."'); return; } q.at = 1; placed++; g.good(x, y);
    if (placed >= toks.length) { E.cap(err ? 'Laid. Nell moves one fish, out of habit.' : 'Ione: "Columns. Freshest forward. It is not difficult." She is pleased.'); g.finish(g.mark(K.clamp(1 - err * .15, 0, 1), 5 + toks.length * 2), .9); } };
  g.draw = c => { R(c, 0, 16, E.W, 58, ICE); for (let k = 0; k < 30; k++) R(c, (k * 37) % 176, 18 + (k * 23) % 54, 3, 2, ICE2); T(c, 'BACK: YESTERDAY', 4, 2, DIM); T(c, 'FRONT: TODAY', 176, 2, BAD, { align: 'r' }); R(c, 0, 72, E.W, 3, STEEL);
    sps.forEach((s, ci) => { const a = cell(ci, 1), b = cell(ci, 0); R(c, a[0], a[1], 1, 50, ICE2); T(c, SP[s][0], a[0] + cw / 2, 10, INK, { align: 'c' }); for (const r of [0, 1]) { const q = toks.find(t => t.at && t.ci === ci && t.r === r), ce = cell(ci, r); if (q) fish(c, s, ce[0] + cw / 2, ce[1] + 12, Math.min(26, cw - 8)); else ring(c, ce[0] + cw / 2, ce[1] + 12, 5, '#9fc4d8'); } });
    toks.forEach((q, i) => { if (q.at || (drag && drag.q === q)) return; const r = tr(i); box(c, r[0], r[1], r[2], r[3], q.r ? '#d8d0bd' : '#fff4dc'); fish(c, q.s, r[0] + r[2] / 2, r[1] + 8, Math.min(18, r[2] - 4)); T(c, q.r ? 'YEST' : 'TODAY', r[0] + r[2] / 2, r[1] + 16, q.r ? DIM : BAD, { align: 'c' }); });
    if (drag) fish(c, drag.q.s, drag.x, drag.y - 6, 20); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const i = toks.findIndex(q => !q.at); if (i < 0) return NO; const r = tr(i), ce = cell(toks[i].ci, toks[i].r); return { type: 'drag', x: r[0] + r[2] / 2, y: r[1] + 10, tx: ce[0] + cw / 2, ty: ce[1] + 12, ready: true }; };
  return g;
}

/* ---------- 2. weigh: build the weight they asked for. Thumb off the scale ---------- */
function gWeigh(E, ctx) {
  const rounds = E.d > .5 ? 2 : 1, g = base(E, 12 + rounds * 16), d = ctx.data || {}, WRAP = [124, 84, 52, 16], pr = i => [6 + (i % 3) * 38, 46 + Math.floor(i / 3) * 27, 36, 25]; let r = 0, sp, target, pcs, wait = 0, sum = 0, res = '', who = K.irnd(1, 4000), flips = 0;
  const mk = () => { sp = d.sp !== undefined && r === 0 ? d.sp : K.irnd(0, 7); const pool = [20, 40, 60, 80, 120, 160, 200, 240], a = K.sample(pool, 3), rest = K.sample(pool, 3); target = a.reduce((x, y) => x + y, 0); pcs = K.shuffle([...a, ...rest]).map(w => ({ w, on: 0 })); res = ''; flips = 0; }; mk();
  const tot = () => pcs.reduce((a, p) => a + (p.on ? p.w : 0), 0), solve = () => { for (let m = 0; m < 64; m++) { let t = 0; for (let i = 0; i < 6; i++) if ((m >> i) & 1) t += pcs[i].w; if (t === target) return m; } return 0; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.cap(sum / rounds > .85 ? 'Nell: "To the gram. And I did not see a thumb."' : 'Nell weighs it again herself. "Thumb. OFF. The scale."'); g.finish(g.mark(sum / rounds, rounds * 9), .5); } else { who = K.irnd(1, 4000); mk(); } } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; const i = pcs.findIndex((p, k) => K.hit(pr(k), x, y)); if (i >= 0) { pcs[i].on = pcs[i].on ? 0 : 1; flips++; E.beat(.5); return; }
    if (K.hit(WRAP, x, y, 2)) { const e = Math.abs(tot() - target), q = e === 0 ? K.clamp(1 - Math.max(0, flips - 5) * .04, .7, 1) : e <= 20 ? .55 : .2; sum += q; res = e === 0 ? 'TO THE GRAM' : tot() > target ? (tot() - target) + ' G OVER' : (target - tot()) + ' G SHORT'; if (e === 0) g.good(150, 40); else g.bad(150, 40); wait = e === 0 ? .7 : 1.3; } };
  g.draw = c => { bigFace(c, 4, 3, who, res[0] === 'T' ? 1 : 0, 2); K.bubble(c, 32, 3, 86, [target + ' G OF', SP[sp][0] + ', PLEASE.'], { tail: false }); T(c, 'TAP PIECES ON AND OFF', 4, 36, DIM);
    pcs.forEach((p, i) => { const q = pr(i), w = 10 + p.w / 12; K.btn(c, q, null, { on: !!p.on }); R(c, q[0] + 18 - w / 2 - 1, q[1] + 5, w + 2, 9, INK); R(c, q[0] + 18 - w / 2, q[1] + 6, w, 7, SP[sp][1]); if (E.d < .5 || p.on) T(c, p.w + 'G', q[0] + 18, q[1] + 17, DIM, { align: 'c' }); });
    disc(c, 150, 40, 25, INK); disc(c, 150, 40, 24, '#ffffff'); for (let k = 0; k <= 8; k++) { const a = (-210 + k * 30) * Math.PI / 180; R(c, 150 + Math.cos(a) * 20, 40 + Math.sin(a) * 20, 2, 2, DIM); } const t = tot(), a = (-210 + K.clamp(t / 800, 0, 1) * 240) * Math.PI / 180, at = (-210 + target / 800 * 240) * Math.PI / 180; disc(c, 150 + Math.cos(at) * 20, 40 + Math.sin(at) * 20, 2, GOLD);
    line(c, 150, 40, 150 + Math.cos(a) * 17, 40 + Math.sin(a) * 17, t === target ? GOOD : BAD, 2); T(c, t + ' G', 150, 48, INK, { align: 'c' }); R(c, 128, 66, 44, 4, STEEL); T(c, res, 150, 74, res[0] === 'T' ? GOOD : BAD, { align: 'c' }); K.btn(c, WRAP, 'WRAP IT', { col: LITE }); g.fx(c); };
  g.want = () => { if (g.busy() || wait > 0) return NO; const m = solve(), i = pcs.findIndex((p, k) => (p.on ? 1 : 0) !== ((m >> k) & 1)); return i < 0 ? mid(WRAP) : mid(pr(i)); };
  E.prog(0, rounds); return g;
}

/* ---------- 3. call: Nell sings the catch. Call it back in her order ---------- */
function gCall(E) {
  const rounds = 2, g = base(E, 40), sps = K.sample([0, 1, 2, 3, 4, 5, 6, 7], 4), len0 = 3 + Math.round(E.d * 2), br = i => [4 + (i % 2) * 88, 44 + Math.floor(i / 2) * 27, 84, 24], beat = .62 - .15 * E.d; let r = 0, seq = [], k = 0, t0 = 0, mode = 0, sum = 0, wait = 0, lit = -1, lt = 0;
  const mk = () => { seq = Array.from({ length: len0 + r }, () => K.irnd(0, 3)); for (let i = 1; i < seq.length; i++) if (seq[i] === seq[i - 1] && Math.random() < .7) seq[i] = (seq[i] + 1) % 4; k = 0; t0 = g.t + .5; mode = 0; }; mk();
  const next = q => { sum += q; if (q) g.good(90, 30); else g.bad(90, 30); wait = q ? .6 : 1.2; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; lt = Math.max(0, lt - dt); if (wait > 0) { wait -= dt; if (wait <= 0) { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.cap(sum / rounds > .85 ? 'Nell: "Voices up! They cannot buy what they cannot hear!" They heard.' : 'Oskar: "You called the cod twice. It is fine. Gerald is a family."'); g.finish(g.mark(sum / rounds, 18), .5); } else mk(); } return; }
    if (mode === 0 && g.t > t0 + seq.length * beat + .2) mode = 1; };
  g.down = (x, y) => { if (g.busy() || wait > 0 || mode !== 1) return; const i = [0, 1, 2, 3].find(q => K.hit(br(q), x, y)); if (i === undefined) return; lit = i; lt = .2; if (i === seq[k]) { k++; E.beat(1); if (k >= seq.length) next(1); } else next(k / seq.length * .4); };
  g.draw = c => { const si = mode === 0 ? Math.floor((g.t - t0) / beat) : -1, cur = si >= 0 && si < seq.length && (g.t - t0) % beat < beat * .75 ? seq[si] : -1; bigFace(c, 4, 4, 5150, mode === 0 ? 1 : 0, 2); T(c, 'NELL', 16, 30, DIM, { align: 'c' });
    K.bubble(c, 32, 4, 144, [mode === 0 ? (cur >= 0 ? SP[sps[cur]][0] + '!' : '...') : 'NOW YOU. SAME ORDER.'], { tail: false }); for (let i = 0; i < seq.length; i++) R(c, 34 + i * 12, 24, 9, 4, mode === 0 ? (i <= si ? GOLD : '#b9b2a2') : i < k ? GOOD : '#b9b2a2');
    sps.forEach((s, i) => { const q = br(i), on = cur === i || (lit === i && lt > 0); K.btn(c, q, null, { on, dim: mode === 0 && !on }); fish(c, s, q[0] + 16, q[1] + 11, 22); T(c, SP[s][0], q[0] + 32, q[1] + 8, INK); }); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || mode !== 1 ? NO : mid(br(seq[k])));
  E.prog(0, rounds); return g;
}

/* ---------- 4. fillet (tier 2): the right strokes, in order ---------- */
const CUTS = [['BEHIND THE GILL', 0, 1], ['ALONG THE BACK', 1, 0], ['UNDER THE FILLET', -1, 0], ['LIFT IT OFF', 0, -1]], EXTRA = [['TRIM THE BELLY', -1, 0], ['PIN BONES OUT', 0, -1], ['SKIN IT: PULL', 1, 0], ['TAIL END: DOWN', 0, 1], ['TURN IT OVER', 0, -1]];
function gFillet(E, ctx) {
  const d = ctx.data || {}, sp = d.sp !== undefined ? d.sp : K.pick([0, 1, 2, 5, 7]), steps = [...CUTS, ...K.sample(EXTRA, 1 + Math.round(E.d * 2))], g = base(E, 10 + steps.length * 4.5), hide = E.d > .6; let k = 0, err = 0, s0 = null, cur = null, t1 = 0;
  g.timeup = () => g.finish(k / steps.length * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { s0 = [x, y]; cur = [x, y]; }; g.move = (x, y) => { cur = [x, y]; };
  g.up = (x, y) => { if (!s0 || g.busy()) { s0 = null; return; } const dx = x - s0[0], dy = y - s0[1]; s0 = null; cur = null; if (Math.hypot(dx, dy) < 22) { E.cap('A real stroke. Longer.'); return; } const hx = Math.abs(dx) > Math.abs(dy) ? Math.sign(dx) : 0, hy = hx ? 0 : Math.sign(dy), st = steps[k];
    if (hx === st[1] && hy === st[2]) { k++; t1 = g.t; g.good(x, y); E.prog(k, steps.length); if (k >= steps.length) { E.cap(err ? 'Two fillets. One of them has opinions.' : 'Ione: "Behind the gill, along the bone, lift. Clean. Mother saws."'); g.finish(g.mark(K.clamp(1 - err * .15, 0, 1), 3 + steps.length * 2), .9); } } else { err++; g.bad(x, y); } };
  g.draw = c => { box(c, 6, 22, 168, 62, '#e8dcc0'); R(c, 8, 24, 164, 2, '#f8eed6'); const done = k >= 4; R(c, 40, 42, 96, 24, INK); R(c, 41, 43, 94, 22, done ? '#f6e0d0' : SP[sp][1]); R(c, 41, 43, 94, 4, '#ffffff55'); R(c, 132, 38, 14, 32, INK); R(c, 134, 40, 10, 28, SP[sp][1]); R(c, 48, 50, 3, 3, INK); R(c, 58, 43, 1, 22, k > 0 ? BAD : '#00000022'); if (k > 1) R(c, 58, 46, 74, 1, BAD); if (k > 2) R(c, 58, 62, 74, 1, BAD);
    if (k < steps.length) { const st = steps[k]; T(c, (k + 1) + '. ' + st[0], 90, 8, INK, { align: 'c', s: 1 }); if (!hide || g.t - t1 < .9 || k < 1) { const ax = 90, ay = 54; line(c, ax - st[1] * 16, ay - st[2] * 12, ax + st[1] * 16, ay + st[2] * 12, GOLD, 3); disc(c, ax + st[1] * 16, ay + st[2] * 12, 4, GOLD); } }
    if (s0 && cur) line(c, s0[0], s0[1], cur[0], cur[1], '#ffffff', 2); T(c, 'SWIPE THE WAY THE KNIFE GOES', 90, 90, DIM, { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy() || k >= steps.length) return NO; const st = steps[k]; return { type: 'drag', x: 90 - st[1] * 20, y: 54 - st[2] * 18, tx: 90 + st[1] * 20, ty: 54 + st[2] * 18, ready: true }; };
  E.prog(0, steps.length); return g;
}

/* ---------- 5. queue (tier 2): three at the counter, the slab under your hands ---------- */
function gQueue(E) {
  const N = 8 + Math.round(E.d * 4), g = base(E, 16 + N * 2.6), sps = K.sample([0, 1, 2, 3, 4, 5, 6, 7], 6), pat = 6.5 - 2.2 * E.d, gapT = 1.5 - .6 * E.d, slots = [null, null, null], br = i => [4 + (i % 3) * 58, 56 + Math.floor(i / 3) * 22, 56, 20]; let made = 0, served = 0, lost = 0, err = 0, next = .4;
  const fin = () => { const a = K.clamp(served / N - err * .04, 0, 1); E.cap(a > .85 ? 'Nell: "Queue is moving! Mackerel, cheaper than standing still!"' : 'Mr. Fry, from the back: "In the old hall one was served within the hour."'); g.finish(g.mark(a, N * 2.2), .8); };
  g.timeup = fin;
  g.update = dt => { if (g.tick(dt)) return; next -= dt; if (next <= 0 && made < N) { const i = slots.findIndex(s => !s); if (i >= 0) { slots[i] = { s: K.irnd(0, 5), p: 1, seed: K.irnd(1, 4000) }; made++; next = gapT; } }
    slots.forEach((s, i) => { if (s) { s.p -= dt / pat; if (s.p <= 0) { slots[i] = null; lost++; g.bad(30 + i * 60, 24); } } }); if (served + lost >= N) fin(); };
  g.down = (x, y) => { if (g.busy()) return; const b = [0, 1, 2, 3, 4, 5].find(q => K.hit(br(q), x, y)); if (b === undefined) return; let best = -1; slots.forEach((s, i) => { if (s && s.s === b && (best < 0 || s.p < slots[best].p)) best = i; }); if (best < 0) { err++; g.bad(x, y); return; } slots[best] = null; served++; g.good(30 + best * 60, 24); E.prog(served + lost, N); };
  g.draw = c => { R(c, 0, 0, E.W, 44, SLATE); R(c, 0, 44, E.W, 8, ICE); slots.forEach((s, i) => { const x = 30 + i * 60; if (!s) { ring(c, x, 20, 8, '#5b6477'); return; } bigFace(c, x - 26, 6, s.seed, s.p < .3 ? -1 : 0, 2); box(c, x, 6, 26, 20, '#ffffff'); fish(c, sps[s.s], x + 13, 13, 18); K.bar(c, x - 26, 34, 52, s.p); T(c, SP[sps[s.s]][0].slice(0, 6), x + 13, 20, INK, { align: 'c' }); });
    sps.forEach((s, i) => { const q = br(i); K.btn(c, q, null, {}); fish(c, s, q[0] + 12, q[1] + 9, 18); T(c, SP[s][0], q[0] + 23, q[1] + 6, INK); }); T(c, served + '/' + N, 176, 46, INK, { align: 'r' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; let best = null; for (const s of slots) if (s && (!best || s.p < best.p)) best = s; return best ? mid(br(best.s)) : NO; };
  E.prog(0, N); return g;
}

/* ---------- 6. auction (tier 3): the clock runs down. Stop it when the lot is worth it ---------- */
function gAuction(E) {
  const rounds = 3, g = base(E, rounds * 16 + 4), sps = K.sample([0, 1, 2, 3, 5, 7], 3), rate = sps.map(() => [K.irnd(5, 9), K.irnd(2, 4)]), BID = [112, 66, 62, 30]; let r = -1, lot = null, price = 0, wait = 0, sum = 0, res = '';
  const ask = () => { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.cap(sum / rounds > .85 ? 'Nell: "You bid like it was your own money. It is. It is all our money."' : 'Ione reads the slips. "We paid for the box as well as the fish, then."'); g.finish(sum / rounds, .7); return; } const i = K.irnd(0, 2), gr = K.irnd(0, 1), kg = K.pick([5, 10, 15, 20]), fair = kg * rate[i][gr]; lot = { i, gr, kg, fair, rival: fair * K.rnd(.74, .86), drop: fair * (.13 + .06 * E.d) }; price = fair * 1.7; res = ''; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) ask(); return; } price -= lot.drop * dt; if (price <= lot.rival) { sum += .3; res = 'RIVAL TOOK IT: $' + Math.round(lot.rival); E.cap(res); g.bad(60, 40); wait = 1.3; } };
  g.down = (x, y) => { if (g.busy() || wait > 0 || !K.hit(BID, x, y, 3)) return; const p = Math.round(price), over = p / lot.fair - 1, q = over <= 0.005 ? 1 : Math.max(.2, 1 - over * 3.2); sum += q; res = over <= .005 ? 'YOURS: $' + p + ' (WORTH $' + lot.fair + ')' : 'PAID $' + p + ' FOR $' + lot.fair; E.cap(res); if (q >= .9) g.good(140, 80); else g.bad(140, 80); wait = q >= .9 ? .9 : 1.5; };
  g.draw = c => { R(c, 0, 0, E.W, E.H, '#d8d0bd'); box(c, 3, 3, 104, 44, SLATE); T(c, 'TODAY, $ PER KG', 7, 6, '#9fb4c8'); T(c, 'A', 78, 6, '#ffffff'); T(c, 'B', 94, 6, '#ffffff'); sps.forEach((s, i) => { T(c, SP[s][0], 7, 15 + i * 9, '#ffffff'); T(c, rate[i][0], 78, 15 + i * 9, GOLD); T(c, rate[i][1], 94, 15 + i * 9, '#ffffff'); });
    K.card(c, 3, 52, 104, 44); T(c, 'LOT ' + (r + 1) + ' OF ' + rounds, 7, 55, DIM); fish(c, sps[lot.i], 90, 62, 24); T(c, SP[sps[lot.i]][0], 7, 63, BAD); T(c, lot.kg + ' KG', 7, 72, INK, { s: 2 }); T(c, 'GRADE ' + 'AB'[lot.gr], 7, 86, INK);
    disc(c, 143, 30, 27, INK); disc(c, 143, 30, 26, '#ffffff'); const f = K.clamp((price - lot.fair * .7) / lot.fair, 0, 1), a = -1.57 + (1 - f) * 6.28; line(c, 143 + Math.cos(a) * 19, 30 + Math.sin(a) * 19, 143 + Math.cos(a) * 25, 30 + Math.sin(a) * 25, BAD, 3); T(c, '$' + Math.round(price), 143, 34, INK, { align: 'c', s: 2 }); T(c, 'THE CLOCK', 143, 18, DIM, { align: 'c' });
    K.btn(c, BID, 'BID!', { col: GOLD, dim: wait > 0 }); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || !lot ? NO : price <= lot.fair * .995 ? mid(BID) : NO);
  ask(); return g;
}

/* ---------- 7. stock (tier 3, the responsibility): how many crates of what ---------- */
const DAYS = ['FRIDAY', 'MARKET DAY', 'A WET TUESDAY', 'FESTIVAL EVE', 'FERRY DAY', 'SCHOOL HOLIDAY', 'PAYDAY', 'THE DAY AFTER A STORM'];
function gStock(E) {
  const g = base(E, 55), sps = K.sample([0, 1, 2, 3, 4, 6, 7], 3), pat = K.pick([[['HALF', 6], ['A THIRD', 4], ['THE REST', 2]], [['A THIRD', 4], ['A THIRD', 4], ['A THIRD', 4]], [['HALF', 6], ['A QUARTER', 3], ['A QUARTER', 3]], [['HALF', 6], ['HALF', 6], ['NOBODY', 0]], [['TWO THIRDS', 8], ['A QUARTER', 3], ['THE REST', 1]]]), halve = E.d > .6 && pat.every(p => p[1] % 2 === 0), full = halve ? 120 : K.pick([60, 120]), mul = full === 120 && !halve ? 1 : .5;
  const need = pat.map(p => p[1] * mul), ok0 = need.every(v => v === Math.round(v)), nd = ok0 ? need : pat.map(p => p[1]), cust = ok0 ? full : 120, cur = [0, 0, 0], BUY = [116, 142, 60, 13], ar = i => [4 + i * 58, 86, 56, 20], cap = 12;
  const total = () => cur[0] + cur[1] + cur[2];
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = [0, 1, 2].find(k => K.hit(ar(k), x, y)); if (i !== undefined) { if (total() < cap) { cur[i]++; E.beat(.5); } return; } if (y > 116 && y < 140) { const k = Math.floor((x - 4) / 14.4), order = [].concat(...cur.map((n2, s) => Array(n2).fill(s))); if (k >= 0 && k < order.length) { cur[order[k]]--; E.beat(.4); } return; }
    if (K.hit(BUY, x, y, 2)) { const a = nd.reduce((s, v, i2) => s + (cur[i2] === v ? 1 : Math.abs(cur[i2] - v) === 1 ? .5 : 0), 0) / 3; if (a >= .95) g.good(90, 120); else g.bad(90, 120);
      E.cap(a >= .95 ? 'Sold through by noon, nothing wasted. Nell chalks your name up, small.' : cur.some((v, i2) => v < nd[i2]) ? 'Out of ' + SP[sps[cur.findIndex((v, i2) => v < nd[i2])]][0].toLowerCase() + ' by nine. Nell says sorry to forty people.' : 'Too much. Oskar takes fish home in both pockets.'); g.finish(g.mark(a, 24), 1.2); } };
  g.draw = c => { K.card(c, 3, 3, 174, 80); T(c, 'TOMORROW: ' + K.wrap(DAYS[sps[0] % 8], 20)[0], 7, 7, BAD); T(c, 'EXPECT ' + cust + ' CUSTOMERS.' + (halve ? ' BUT RAIN:' : ''), 7, 16, INK); if (halve) T(c, 'ONLY HALF OF THEM WILL COME.', 7, 23, BAD); pat.forEach((p, i) => T(c, p[0] + ' WANT ' + SP[sps[i]][0] + '.', 7, 33 + i * 8, INK)); T(c, 'ONE CRATE SERVES 10.', 7, 60, '#8a1c2a'); T(c, 'TAP A FISH TO ADD A CRATE.', 7, 70, DIM);
    sps.forEach((s, i) => { const q = ar(i); K.btn(c, q, null, {}); fish(c, s, q[0] + 13, q[1] + 10, 18); T(c, SP[s][0], q[0] + 25, q[1] + 3, INK); T(c, 'X ' + cur[i], q[0] + 25, q[1] + 10, BAD); });
    box(c, 3, 117, 174, 22, '#8a8f99'); const order = [].concat(...cur.map((n2, s) => Array(n2).fill(s))); order.forEach((s, k) => { box(c, 5 + k * 14.4, 119, 13, 18, '#c9a070'); R(c, 7 + k * 14.4, 123, 9, 6, SP[sps[s]][1]); }); T(c, 'THE VAN: TAP A CRATE TO TAKE IT OFF', 4, 110, DIM); K.btn(c, BUY, 'BUY IT', { col: LITE }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const over = cur.findIndex((v, i) => v > nd[i]); if (over >= 0) { let k = 0; for (let s = 0; s < over; s++) k += cur[s]; return tap(5 + k * 14.4 + 6, 128); } const i = cur.findIndex((v, k) => v < nd[k]); return i < 0 ? mid(BUY) : mid(ar(i)); };
  return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'fishmonger',
  tiers: [
    { name: 'Ice hand', does: 'Lay the slab by species, weigh to the gram, call the catch', tease: [
      { who: 'brannock', text: 'One day you get a knife. Ione chooses it. Until then you watch my hands, not the fish.' }, { who: 'ione', text: 'When the queue is yours, you serve the one who is about to leave, not the one who is loudest.' },
      { who: 'oskar', text: 'Ione can take a fillet off in four strokes. I counted. I get to nine and then it is soup.' }, { who: 'cuthbert', text: 'One day you will be the one who hands me my kipper. I shall be watching how you hold it.' }] },
    { name: 'Counter hand', welcome: { by: "ione", text: "Counter hand. You get a knife, and the queue. I show you the fillet: four strokes, in order, every fish." }, does: 'Fillet to order, and run the queue at the counter', tease: [
      { who: 'brannock', text: 'The auction is at half past five. The clock runs DOWN. One day you stop it for me. Not yet.' }, { who: 'ione', text: 'Somebody decides how many crates. Too few and we say sorry. Too many and Oskar eats crab for a week.' },
      { who: 'brannock', text: 'Read the board, read the lot, read the room. Then you may spend my name.' }, { who: 'oskar', text: 'Nell came back from the auction grinning. She paid six a kilo for nine-a-kilo cod. She will not say how.' }] },
    { name: 'Fishmonger', welcome: { by: "brannock", text: "Fishmonger! You come to the dawn auction and you buy tomorrow's stock. Watch my thumb. Do not sneeze." }, does: 'Bid at the dawn auction, and buy the day\'s stock for the crowd that is coming' }],
  tasks: [{ id: 'buy_stock', name: 'Buy Tomorrow\'s Stock', station: 'fm_board', minutes: 5, anim: 'read', bonus: 1.5, tier: 3 }, { id: 'serve_queue', name: 'Work the Queue', station: 'fm_slab', minutes: 6, anim: 'work', bonus: 1.5, tier: 2 }],
  firstDay: { by: "brannock", hello: "First morning! Two pairs of socks? Good. Ione has the slab, Oskar has the ice. I sell fish. You watch, then you do.",
    phases: { open: "Before the doors. Ice, then the slab. Species in columns.", build: "Doors open! Weigh it exact and wrap it tight.", rush: "The queue. It reaches the stamp board on a Friday. Keep them moving.", lull: "The slack tide. Mr. Fry inspects forty kippers. Let him.", close: "Wash down. Hose, brush, and the slab like a mirror." }, bye: "Sold out by noon and no thumbs on the scale. That is a morning!" },
  games: {
    slab: { teach: { by: "ione", lines: ["Each kind of fish has its own column.", "Drag each fish to its column.", "Today's in the front row. Yesterday's behind."] }, title: 'Lay the Slab', hint: 'Drag each fish to its own column. Today\'s in the front row, yesterday\'s behind.', tier: 1, make: gSlab },
    weigh: { teach: { by: "brannock", lines: ["They ask for an exact weight.", "Tap pieces on and off until the scale shows it.", "Exactly. Then wrap. Thumb off the scale!"] }, title: 'Weigh and Wrap', hint: 'Tap pieces on and off the scale until it shows exactly what they asked for. Then wrap.', tier: 1, make: gWeigh },
    call: { teach: { by: "brannock", lines: ["I sing out the catch. Watch the order.", "Then tap the same fish in the same order.", "Loud enough for the back!"] }, title: 'Call the Catch', hint: 'Watch the order Nell calls. Then tap the same fish in the same order.', tier: 1, make: gCall },
    fillet: { teach: { by: "ione", lines: ["Arrows show each cut, one at a time.", "Swipe the way it points: gill, back, under, lift.", "A real stroke. Long. Do not dab."] }, title: 'Fillet', hint: 'Swipe in the direction of each cut: gill down, back along, under, lift.', tier: 2, make: gFillet },
    queue: { teach: { by: "ione", lines: ["Three at the counter. Each wants a fish.", "Tap the fish a customer is asking for.", "Serve the one about to give up first."] }, title: 'The Queue', hint: 'Tap the fish a customer wants. Serve the one about to give up first.', tier: 2, make: gQueue },
    auction: { teach: { by: "brannock", lines: ["Worth is kilos times today's price for its grade.", "The clock price falls. Wait.", "Bid once it is at or under what it is worth."] }, title: 'The Dawn Auction', hint: 'Worth = kilos x today\'s price for its grade. Bid once the clock is at or under that.', tier: 3, make: gAuction },
    stock: { teach: { by: "brannock", lines: ["The note gives tomorrow's customers for each fish.", "Only half of them will come. One crate serves 10.", "Tap a fish to add a crate. Then buy."] }, title: 'Tomorrow\'s Stock', hint: 'Work out the crates of each fish from the note. Load the van and buy.', tier: 3, tall: true, make: gStock },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier, AT = { tag: 'fm_scale' };
    const cust = fry => () => { const sp = fry ? 8 : K.irnd(0, 7); return T3 >= 2 && !fry && Math.random() < .5 ? { title: 'A fillet to order', custAt: AT, steps: [s('fillet_fish', { game: 'fillet', data: { sp: K.pick([0, 1, 2, 5, 7]) } }), s('weigh_wrap', { game: 'weigh' })] }
      : { title: fry ? 'Mr. Fry: one kipper' : 'A customer at the scale', custAt: AT, steps: [s('weigh_wrap', { game: 'weigh', data: { sp } })] }; };
    const tk = (a, b) => ({ id: 'cust', every: [a, b], first: 2, max: 1, patience: 110, make: cust(false) });
    const shout = { id: 'shout', every: [40, 55], first: 20, max: 1, make: () => ({ title: 'Nell: "Voices up!"', steps: [s('call_catch', { game: 'call' })] }) };
    const ice = { id: 'ice', filler: 1, make: () => ({ title: 'The ice is going', steps: [s('fetch_ice', { carry: 'box' })] }) };
    return [
      { id: 'open', name: 'Before the doors', share: .2, say: 'Nell: "Ice first. Then the slab. Then your voice. Thumb OFF the scale."', must: [
        { id: 'bid', tier: 3, make: () => ({ title: 'The dawn auction', steps: [s('bid_lot', { game: 'auction' })] }) },
        { id: 'slab', make: () => ({ title: 'Lay out the slab', steps: [s('fetch_ice', { carry: 'box' }), s('lay_slab', { game: 'slab' })] }) },
        { id: 'call', make: () => ({ title: 'First call of the morning', steps: [s('call_catch', { game: 'call' })] }) }] },
      { id: 'build', name: 'Doors open', share: .2, say: 'Ione: "Doors. Ask what they are cooking. Then sell them the right fish, not the dear one."', stream: [tk(18, 26), shout, ice] },
      { id: 'rush', name: 'The queue', share: .22, say: 'Oskar: "It is out past the stamp board. I counted to forty and gave up."', must: [
        { id: 'queue', tier: 2, par: true, make: () => ({ title: 'The queue is at the counter', steps: [s('serve_queue', { game: 'queue' })] }) }], stream: [tk(12, 17), shout] },
      { id: 'lull', name: 'The slack tide', share: .18, say: 'Mr. Fry: "One kipper, please. Not that one. I shall know it when I see it."', must: [
        { id: 'fry', par: true, make: cust(true) }, { id: 'stock', tier: 3, par: true, make: () => ({ title: 'Nell wants tomorrow\'s order', steps: [s('buy_stock', { game: 'stock' })] }) }], stream: [tk(24, 32), ice] },
      { id: 'close', name: 'Wash down', share: .2, say: 'Nell: "Noon. What is left goes home with you. Wrapped. Tight."', must: [
        { id: 'last', make: () => ({ title: 'Last call: what is left', steps: [s('call_catch', { name: 'The Last Call', game: 'call' })] }) },
        { id: 'pack', make: () => ({ title: 'Pack the slab', steps: [s('lay_slab', { name: 'Sort What Is Left', game: 'slab' })] }) }], stream: [ice] }];
  },
  goals: [
    { id: 'nowait', text: 'Nobody leaves the scale unserved', bonus: 3, test: s => s.missed === 0 && s.tasks > 0 },
    { id: 'gram', text: 'To the gram: every weigh 2 stars or better', bonus: 3, test: s => s.count('weigh') > 0 && s.min('weigh') >= .55 },
    { id: 'slab', text: 'A slab Ione does not touch', bonus: 3, test: s => s.count('slab') > 0 && s.min('slab') >= .85 },
    { id: 'voice', text: 'Called right, every time', bonus: 3, test: s => s.count('call') > 0 && s.min('call') >= .85 },
    { id: 'book', text: 'Open and wash down by the book', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'knife', tier: 2, text: 'Clean fillets: no wrong stroke', bonus: 4, test: s => s.count('fillet') > 0 && s.min('fillet') >= .85 },
    { id: 'queue', tier: 2, text: 'The queue served, 3 stars', bonus: 4, test: s => s.best('queue') >= .85 },
    { id: 'bid', tier: 3, text: 'Never overpay at the auction', bonus: 5, test: s => s.best('auction') >= .9 },
    { id: 'stock', tier: 3, text: 'Sold through, nothing wasted', bonus: 5, test: s => s.best('stock') >= .95 }],
  pace: 3,
};
export const order = 150;
export function init(G) { G.jobGames.register(SPEC); }
