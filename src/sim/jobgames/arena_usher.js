// jobgames/arena_usher.js — ARENA USHER on event nights, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, new job.
//
// DESIGN. The fantasy: nine thousand people who are "not a crowd but a liquid", and you with a flashlight you should use less than you think. You start on the
// concourse. The core loop is one person at a time inside a very large number: click the turnstile once for every person and for nothing else (COUNT), read a ticket
// (sometimes handed over upside down) and take them to section, row, seat on the bowl map (SEAT), and reunite a lost child with the right grown-up from what the
// child can tell you (LOST). An event night has its own five acts: doors, the first half, the break, the second half, and the final buzzer. Tier 2 (Section usher)
// gives you an aisle: hold the rope while the ball is live and let them down on the whistle (AISLE), and do the SPILL round in one trip through the concourse before
// the break ends. Tier 3 (Aisle captain) is the house: post tonight's ushers so that each door has the person it needs (POST), and at the final buzzer steer four
// sections down three stairs so that none of them backs up (EXIT). The set piece people remember: the buzzer, the wall of noise, and the wall starting to walk.
import { K } from '../_jobkit.js';
import { quicker } from './_station_agent_kit.js';
import { base as base0, NO, tap, mid, bigFace } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Mr. Vance: "The crowd moved before you did."' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, GOOD, BAD, GOLD } = K, T = K.text;
const LITE = '#bfe8b0', DIM = '#6b5a3a', NAVY = '#1f2a44', TEAL = '#2f9c95', FLOOR = '#c9c2b2', COLS = ['#e05a3a', '#4f7df0', '#3fae5a', '#f2c230', '#a66bea'], COLN = ['RED', 'BLUE', 'GREEN', 'YELLOW', 'PURPLE'];
const person = (c, x, y, col, hat, s = 1) => { x = Math.round(x); y = Math.round(y); disc(c, x, y - 9 * s, 3 * s, '#e9b98f'); R(c, x - 3 * s, y - 6 * s, 6 * s, 7 * s, col); R(c, x - 2 * s, y + 1 * s, 2 * s, 3 * s, INK); R(c, x + 1 * s, y + 1 * s, 2 * s, 3 * s, INK); if (hat) R(c, x - 3 * s, y - 13 * s, 6 * s, 2 * s, hat); };

/* ---------- 1. count: one click per person, and for nothing else ---------- */
function gCount(E) {
  const N = 9 + Math.round(E.d * 7), g = base(E, 30), GX = 104, things = []; let t0 = 1, clicks = 0, crossed = 0, endT = 0;
  for (let i = 0; i < N; i++) { t0 += K.pick([.9, 1.1, .5, .3, 1.4]) * (1 - .3 * E.d); things.push({ t: t0, p: 1, col: K.pick(COLS), kid: Math.random() < .25, y: K.rnd(56, 78), done: 0 }); if (E.d > .35 && Math.random() < .22) things.push({ t: t0 + .2, p: 0, y: K.rnd(26, 40), col: K.pick(COLS), done: 0 }); } endT = t0 + 2.6;
  const xOf = (th, t) => -10 + (t - th.t + 1.6) * (GX + 10) / 1.6;
  const fin = () => { const d = Math.abs(clicks - N), q = d === 0 ? 1 : d === 1 ? .75 : d === 2 ? .5 : .2; if (q >= .75) g.good(GX, 60); else g.bad(GX, 60); E.cap(d === 0 ? 'Lupe: "' + N + '. Same as mine. Do not get used to it."' : 'Lupe had ' + N + '. You had ' + clicks + '. "A foam finger is not a person."'); g.finish(q, 1.3); };
  g.timeup = () => g.finish(0);
  g.update = dt => { if (g.tick(dt)) return; for (const th of things) if (!th.done && xOf(th, g.t) >= GX) { th.done = 1; if (th.p) crossed++; } if (g.t >= endT) { if (clicks === 0) { E.cap('Lupe: "Not one click. I counted for both of us."'); g.finish(0, .3); } else fin(); } };
  g.down = () => { if (g.busy()) return; clicks++; E.beat(.6); };
  g.draw = c => { R(c, 0, 0, E.W, 46, NAVY); R(c, 0, 46, E.W, 60, FLOOR); for (const th of things) { const x = xOf(th, g.t); if (x < -8 || x > 190) continue; if (th.p) person(c, x, th.y, th.col, null, th.kid ? 1 : 1.5); else { disc(c, x, th.y, 5, th.col); R(c, x, th.y + 5, 1, 12, '#ffffff'); } }
    R(c, GX - 2, 40, 4, 50, INK); R(c, GX - 10, 62, 20, 3, STEELY); R(c, GX - 1, 54, 2, 18, STEELY); T(c, 'GATE 2', GX, 32, '#ffffff', { align: 'c' });
    box(c, 126, 4, 50, 34, '#d8dde3'); disc(c, 151, 12, 5, STEELY); box(c, 132, 18, 38, 16, '#1c2a1c'); T(c, String(clicks).padStart(3, '0'), 151, 21, '#9fe08a', { align: 'c', s: 2 }); T(c, 'TAP ANYWHERE = ONE CLICK', 4, 4, '#9fb4c8'); T(c, 'PEOPLE ONLY', 4, 12, GOLD); g.fx(c); };
  g.want = () => (g.busy() ? NO : crossed > clicks ? tap(60, 90) : NO);
  return g;
}
const STEELY = '#8a94a3';

/* ---------- 2. seat: section, row, seat. In that order ---------- */
const SECR = [[4, 44, 22, 26], [28, 22, 24, 18], [54, 22, 24, 18], [80, 22, 24, 18], [106, 44, 22, 26], [80, 74, 24, 18], [54, 74, 24, 18], [28, 74, 24, 18]];
function gSeat(E, ctx) {
  const rounds = 2 + (E.d > .5 ? 1 : 0), g = base(E, 10 + rounds * 12), d = ctx.data || {}, sr = (r, q) => [24 + q * 15, 36 + (3 - r) * 15, 13, 13]; let rd = 0, tk, stage = 0, err = 0, wait = 0, flip = false, sum = 0;
  const mk = () => { tk = rd === 0 && d.sec ? { sec: d.sec, row: d.row, seat: d.seat } : { sec: K.irnd(0, 7), row: K.irnd(0, 3), seat: K.irnd(0, 6) }; stage = 0; flip = E.d > .55 && Math.random() < .5; }; mk();
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { rd++; E.prog(rd, rounds); if (rd >= rounds) { rd = rounds - 1; E.cap(err ? 'Seated. One of them is in row D with a tray of nachos, thinking.' : 'Mr. Vance: "A person who is walked to a seat sits in the right one."'); g.finish(g.mark(sum / rounds, rounds * 6), .5); } else mk(); } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; if (stage === 0) { const i = SECR.findIndex(r => K.hit(r, x, y)); if (i < 0) return; if (i === tk.sec) { stage = 1; g.good(x, y); } else { err++; sum -= .25; g.bad(x, y); } return; }
    for (let r = 0; r < 4; r++) for (let q = 0; q < 7; q++) if (K.hit(sr(r, q), x, y)) { if (r === tk.row && q === tk.seat) { sum += 1; g.good(x, y); wait = .7; stage = 2; } else { err++; sum -= .25; g.bad(x, y); E.cap(r !== tk.row ? 'Wrong row. A is nearest the court.' : 'Right row. Count the seats again.'); } return; } };
  g.draw = c => { R(c, 0, 0, E.W, E.H, NAVY); c.save(); c.translate(154, 50); if (flip) c.rotate(Math.PI); box(c, -22, -40, 44, 80, '#fff4dc'); T(c, 'ADMIT ONE', 0, -34, DIM, { align: 'c' }); T(c, 'SEC', 0, -22, DIM, { align: 'c' }); T(c, 101 + tk.sec, 0, -15, BAD, { align: 'c', s: 2 }); T(c, 'ROW', -10, 2, DIM, { align: 'c' }); T(c, 'ABCD'[tk.row], -10, 9, INK, { align: 'c', s: 2 }); T(c, 'SEAT', 11, 2, DIM, { align: 'c' }); T(c, tk.seat + 1, 11, 9, INK, { align: 'c', s: 2 }); for (let k = 0; k < 9; k++) R(c, -18 + k * 4, 28, 2, 8, INK); c.restore();
    if (stage === 0) { T(c, '1. TAP THE SECTION', 4, 4, GOLD); box(c, 30, 44, 72, 26, '#c98f4e'); ring(c, 66, 57, 8, '#ffffff'); R(c, 65, 45, 1, 24, '#ffffff'); SECR.forEach((r, i) => { box(c, r[0], r[1], r[2], r[3], TEAL); T(c, 101 + i, r[0] + r[2] / 2, r[1] + r[3] / 2 - 2, '#ffffff', { align: 'c' }); }); }
    else { T(c, '2. SECTION ' + (101 + tk.sec) + ': TAP THE SEAT', 4, 4, GOLD); for (let q = 0; q < 7; q++) T(c, q + 1, 30 + q * 15, 26, '#9fb4c8', { align: 'c' }); for (let r = 0; r < 4; r++) { T(c, 'ABCD'[r], 14, sr(r, 0)[1] + 4, '#ffffff'); for (let q = 0; q < 7; q++) { const s = sr(r, q), me = stage === 2 && r === tk.row && q === tk.seat; box(c, s[0], s[1], s[2], s[3], me ? GOLD : '#4f7df0'); R(c, s[0] + 2, s[1] + 2, s[2] - 4, 3, '#ffffff44'); } } R(c, 24, 97, 104, 3, '#c98f4e'); }
    g.fx(c); };
  g.want = () => (g.busy() || wait > 0 ? NO : stage === 0 ? mid(SECR[tk.sec]) : mid(sr(tk.row, tk.seat)));
  E.prog(0, rounds); return g;
}

/* ---------- 3. lost: find the grown-up from what the child can tell you ---------- */
const KIDS = ['MY DAD', 'MY MOM', 'MY GRANDMA', 'MY UNCLE', 'MY BIG SISTER', 'MY GRANDPA', 'MY AUNT', 'MY TEACHER'];
function gLost(E) {
  const rounds = 2, n = 10 + (E.d > .5 ? 2 : 0), g = base(E, 12 + rounds * 13), pr = i => [10 + (i % (n / 2)) * (160 / (n / 2)), 40 + Math.floor(i / (n / 2)) * 30, 160 / (n / 2) - 2, 28]; let rd = 0, ppl, ans, clue, wait = 0, sum = 0, tries = 0, kid = K.irnd(1, 4000);
  const mk = () => { const hat = K.irnd(0, 4), num = K.irnd(1, 9), shirt = K.irnd(0, 4), gl = Math.random() < .5; ppl = [{ hat, num, shirt, gl }]; let guard = 0; while (ppl.length < n && guard++ < 400) { const p = { hat: Math.random() < .5 ? hat : K.irnd(0, 4), num: Math.random() < .5 ? num : K.irnd(1, 9), shirt: K.irnd(0, 4), gl: Math.random() < .5 }; if ((p.hat !== hat || p.num !== num) && (E.d < .5 || true)) ppl.push(p); }
    ppl = K.shuffle(ppl); ans = ppl.findIndex(p => p.hat === hat && p.num === num); clue = [K.pick(KIDS) + ' HAS A ' + COLN[hat] + ' HAT', 'AND A ' + num + ' ON THE SHIRT.']; tries = 0; }; mk();
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { rd++; E.prog(rd, rounds); if (rd >= rounds) { rd = rounds - 1; E.cap(sum / rounds > .85 ? 'Dmitri: "A child asked where the otter lives. I said: in our hearts."' : 'Found, in the end. The child has had two free pretzels by then.'); g.finish(g.mark(sum / rounds, rounds * 7), .5); } else { kid = K.irnd(1, 4000); mk(); } } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; const i = ppl.findIndex((p, k) => K.hit(pr(k), x, y)); if (i < 0) return; if (i === ans) { sum += K.clamp(1 - tries * .34, 0, 1); g.good(x, y); wait = .8; } else { tries++; g.bad(x, y); E.cap(ppl[i].hat !== ppl[ans].hat ? '"No. The HAT is wrong."' : '"That is not the number!"'); } };
  g.draw = c => { R(c, 0, 0, E.W, E.H, FLOOR); R(c, 0, 0, E.W, 34, NAVY); bigFace(c, 4, 4, kid, wait > 0 ? 1 : -1, 2); K.bubble(c, 32, 4, 144, clue, { tail: false }); T(c, 'AT THE OTTER STATUE. TAP THE RIGHT GROWN-UP.', 4, 27, '#9fb4c8');
    ppl.forEach((p, i) => { const r = pr(i), x = r[0] + r[2] / 2, y = r[1] + 20; if (wait > 0 && i === ans) R(c, r[0], r[1], r[2], r[3], LITE); person(c, x, y, COLS[p.shirt], COLS[p.hat], 1.5); T(c, p.num, x, y - 7, '#ffffff', { align: 'c' }); if (p.gl) R(c, x - 3, y - 15, 7, 1, INK); }); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 ? NO : mid(pr(ans)));
  E.prog(0, rounds); return g;
}

/* ---------- 4. aisle (tier 2): nobody down during play. Wait for the whistle ---------- */
function gAisle(E) {
  const N = 7 + Math.round(E.d * 4), g = base(E, 30), live0 = 2.6 + E.d, dead0 = 2.9 - .7 * E.d, ROPE = [56, 44, 68, 20]; let live = true, ph = 1.6, open = false, passed = 0, err = 0, gate = 0, walkers = [];
  const fin = () => { const a = K.clamp(passed / N - err * .12, 0, 1); E.cap(err === 0 && passed >= N ? 'Mr. Vance: "Hand up, smile on, wait for the whistle." Nobody missed a second.' : err ? 'Mrs. Abernathy: "DOWN IN FRONT!" She means the people you let through.' : 'The buzzer went with a queue still at your rope.'); g.finish(g.mark(a, 18), 1); };
  g.timeup = fin;
  g.update = dt => { if (g.tick(dt)) return; ph -= dt; if (ph <= 0) { live = !live; ph = live ? live0 * K.rnd(.8, 1.2) : dead0 * K.rnd(.9, 1.15); } gate -= dt;
    if (open && gate <= 0 && passed + walkers.length < N) { walkers.push({ y: 62, col: K.pick(COLS), bad: 0 }); gate = .42; } for (const w of walkers) { w.y += 34 * dt; if (live && !w.bad && w.y > 66 && w.y < 96) { w.bad = 1; err++; g.bad(90, w.y); } } const out = walkers.filter(w => w.y >= 100).length; if (out) { passed += out; walkers = walkers.filter(w => w.y < 100); E.prog(passed, N); } if (passed >= N) fin(); };
  g.down = () => { if (g.busy()) return; open = !open; E.beat(.5); };
  g.draw = c => { R(c, 0, 0, E.W, 36, live ? '#c98f4e' : '#8a6a4a'); R(c, 0, 34, E.W, 2, INK); ring(c, 90, 18, 9, '#ffffff'); if (live) { const bx = 90 + Math.sin(g.t * 3) * 60; disc(c, bx, 18 - Math.abs(Math.sin(g.t * 9)) * 8, 3, '#e05a3a'); T(c, 'BALL IS LIVE', 4, 4, '#ffffff'); } else { T(c, 'WHISTLE!', 90, 6, GOLD, { align: 'c', s: 2 }); K.bar(c, 50, 24, 80, ph / dead0, GOLD); }
    R(c, 0, 36, E.W, 70, NAVY); R(c, 62, 36, 56, 70, '#3b4a6a'); for (let k = 0; k < 5; k++) R(c, 62, 66 + k * 8, 56, 1, '#2a3550'); for (let k = 0; k < Math.min(6, N - passed - walkers.length); k++) person(c, 76 + (k % 3) * 14, 44 - Math.floor(k / 3) * 3 + (k % 2), COLS[k % 5], null, 1.2);
    for (const w of walkers) person(c, 90, w.y, w.col, null, 1.4); R(c, 58, 52, 3, 10, GOLD); R(c, 119, 52, 3, 10, GOLD); if (!open) { R(c, 60, 55, 60, 2, BAD); T(c, 'ROPE UP', 150, 48, '#ffb0a8', { align: 'c' }); } else T(c, 'ROPE DOWN', 150, 48, '#9fe08a', { align: 'c' });
    T(c, 'TAP: ROPE', 4, 60, '#9fb4c8'); T(c, 'UP / DOWN', 4, 67, '#9fb4c8'); T(c, passed + '/' + N, 176, 60, '#ffffff', { align: 'r' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const should = !live && ph > .9 && passed + walkers.length < N; return should !== open ? tap(90, 54) : NO; };
  E.prog(0, N); return g;
}

/* ---------- 5. spill (tier 2): one trip, every spill ---------- */
function gSpill(E) {
  const CW = 6, CH = 4, g = base(E, 30), cx = q => 16 + q * 27, cy = r => 24 + r * 19, ns = 4 + (E.d > .6 ? 1 : 0), key = (q, r) => q + ',' + r, start = [0, K.irnd(0, 3)], spills = []; let guard = 0; while (spills.length < ns && guard++ < 200) { const s = [K.irnd(1, 5), K.irnd(0, 3)]; if (!spills.some(o => o[0] === s[0] && o[1] === s[1])) spills.push(s); }
  const route = [start.slice()], left = spills.slice(); let cur = start.slice(); while (left.length) { left.sort((a, b) => Math.abs(a[0] - cur[0]) + Math.abs(a[1] - cur[1]) - Math.abs(b[0] - cur[0]) - Math.abs(b[1] - cur[1])); const t = left.shift(); while (cur[0] !== t[0]) { cur = [cur[0] + Math.sign(t[0] - cur[0]), cur[1]]; route.push(cur); } while (cur[1] !== t[1]) { cur = [cur[0], cur[1] + Math.sign(t[1] - cur[1])]; route.push(cur); } }
  const best = route.length - 1, budget = best + 3, path = [start.slice()], done = {}; let held = false;
  const mopped = () => spills.filter(s => done[key(s[0], s[1])]).length, fin = ok => { const extra = Math.max(0, path.length - 1 - best), a = ok ? K.clamp(1 - extra * .08, .6, 1) : mopped() / ns * .5; E.cap(ok ? (extra ? 'All mopped. You walked past the bin twice.' : 'One trip. Mr. Vance writes "tidy" on the sheet, which is his poetry.') : 'The bucket is empty and somebody has found the last spill with a shoe.'); if (ok) g.good(90, 50); else g.bad(90, 50); g.finish(g.mark(a, 12), 1); };
  const step = (x, y) => { if (g.busy() || !held) return; const q = Math.round((x - 16) / 27), r = Math.round((y - 24) / 19), h = path[path.length - 1]; if (q < 0 || q >= CW || r < 0 || r >= CH || Math.abs(x - cx(q)) > 11 || Math.abs(y - cy(r)) > 8) return; if (Math.abs(q - h[0]) + Math.abs(r - h[1]) !== 1) return; path.push([q, r]); done[key(q, r)] = 1; E.beat(.5); if (mopped() >= ns) fin(true); else if (path.length - 1 >= budget) fin(false); };
  g.timeup = () => g.finish(mopped() / ns * .4);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { const h = path[path.length - 1]; if (Math.hypot(x - cx(h[0]), y - cy(h[1])) <= 14) held = true; }; g.move = step; g.up = () => { held = false; };
  g.draw = c => { R(c, 0, 0, E.W, E.H, FLOOR); for (let r = 0; r < CH; r++) for (let q = 0; q < CW; q++) box(c, cx(q) - 13, cy(r) - 9, 26, 18, (q + r) % 2 ? '#d8d2c2' : '#cfc8b6', '#b9b2a2');
    for (const s of spills) { if (done[key(s[0], s[1])]) { R(c, cx(s[0]) - 3, cy(s[1]) - 1, 7, 2, '#ffffff'); continue; } disc(c, cx(s[0]), cy(s[1]), 5, '#7a4a2b'); disc(c, cx(s[0]) + 4, cy(s[1]) + 2, 3, '#7a4a2b'); R(c, cx(s[0]) - 2, cy(s[1]) - 2, 2, 1, '#c9a070'); }
    for (let i = 1; i < path.length; i++) line(c, cx(path[i - 1][0]), cy(path[i - 1][1]), cx(path[i][0]), cy(path[i][1]), '#4f9fd8', 3); const h = path[path.length - 1]; box(c, cx(h[0]) - 5, cy(h[1]) - 6, 10, 10, GOLD); R(c, cx(h[0]) - 1, cy(h[1]) - 12, 2, 7, INK); ring(c, cx(h[0]), cy(h[1]), 9 + Math.sin(g.t * 7), held ? GOLD : '#ffffff');
    T(c, 'DRAG THE BUCKET THROUGH EVERY SPILL', 4, 3, INK); T(c, 'WATER FOR ' + (budget - path.length + 1) + ' MORE TILES', 4, 98, budget - path.length + 1 < 3 ? BAD : DIM); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const h = path[path.length - 1], rest = []; let c2 = h.slice(); const lf = spills.filter(s => !done[key(s[0], s[1])]); while (lf.length) { lf.sort((a, b) => Math.abs(a[0] - c2[0]) + Math.abs(a[1] - c2[1]) - Math.abs(b[0] - c2[0]) - Math.abs(b[1] - c2[1])); const t = lf.shift(); while (c2[0] !== t[0]) { c2 = [c2[0] + Math.sign(t[0] - c2[0]), c2[1]]; rest.push(c2); } while (c2[1] !== t[1]) { c2 = [c2[0], c2[1] + Math.sign(t[1] - c2[1])]; rest.push(c2); } }
    if (!rest.length) return NO; const z = rest.pop(); return { type: 'drag', x: cx(h[0]), y: cy(h[1]), tx: cx(z[0]), ty: cy(z[1]), via: rest.map(p => [cx(p[0]), cy(p[1])]), ready: true }; };
  return g;
}

/* ---------- 6. exit (tier 3): the final buzzer. Four sections, three stairs ---------- */
function gExit(E) {
  const g = base(E, 24), dur = 20, A = K.shuffle([3, 2, 2, 1]), B = K.shuffle([2, 3, 2, 1]), route = [0, 0, 0, 0].map(() => K.irnd(0, 0)), q = [0, 0, 0], cap = 3.15 - .1 * E.d, sx = i => 24 + i * 44, gx = k => 40 + k * 50; let over = 0, t = 0;
  const rate = i => (t < 1.6 ? 0 : t < dur * .45 ? A[i] : B[i]) * (t > dur - 3 ? .4 : 1), load = rt => [0, 1, 2].map(k => rt.reduce((a, r, i) => a + (r === k ? rate(i) : 0), 0));
  const bestRoute = () => { let best = null, bs = 99; for (let m = 0; m < 81; m++) { const rt = [m % 3, Math.floor(m / 3) % 3, Math.floor(m / 9) % 3, Math.floor(m / 27)], L = load(rt), sc = Math.max(...L.map((l, k) => q[k] + (l - cap) * .5)) + rt.filter((r, i) => r !== route[i]).length * .02; if (sc < bs) { bs = sc; best = rt; } } return best; };
  const fin = () => { const a = K.clamp(1 - over / 5, 0, 1); E.cap(a > .85 ? 'Mrs. Abernathy: "Out like water down a sink. You may walk me to the door."' : a > .5 ? 'Out, slowly. Stair two stood still for a minute and everybody remembers it.' : 'Mr. Vance takes the stairs himself. "A liquid. Give it somewhere to go."'); g.finish(a, 1.3); };
  g.timeup = fin;
  g.update = dt => { if (g.tick(dt)) return; t += dt; const L = load(route); for (let k = 0; k < 3; k++) { q[k] = K.clamp(q[k] + (L[k] - cap) * dt * .12, 0, 1.15); if (q[k] > 1) over += dt; } if (t >= dur) fin(); };
  g.down = (x, y) => { if (g.busy() || y > 60) return; const i = K.clamp(Math.round((x - 24) / 44), 0, 3); route[i] = (route[i] + 1) % 3; E.beat(.5); };
  g.draw = c => { R(c, 0, 0, E.W, E.H, NAVY); T(c, t < 1.6 ? 'THE BUZZER! SPREAD THEM OUT NOW' : 'TAP A SECTION TO CHANGE ITS STAIRS', 4, 2, t < 1.6 ? GOLD : '#9fb4c8'); const L = load(route);
    for (let i = 0; i < 4; i++) { const x = sx(i), r = rate(i); box(c, x - 18, 10, 36, 24, TEAL); T(c, 'SEC ' + (101 + i), x, 13, '#ffffff', { align: 'c' }); for (let k = 0; k < Math.round(r * 2); k++) R(c, x - 14 + (k % 5) * 6, 22 + Math.floor(k / 5) * 5, 4, 4, '#ffe680'); line(c, x, 34, gx(route[i]), 62, COLS[route[i]], 2); disc(c, K.lerp(x, gx(route[i]), (g.t * 1.5 + i * .3) % 1), K.lerp(34, 62, (g.t * 1.5 + i * .3) % 1), 2, '#ffffff'); }
    for (let k = 0; k < 3; k++) { const x = gx(k), f = K.clamp(q[k], 0, 1); box(c, x - 16, 62, 32, 34, '#2a3550', COLS[k]); R(c, x - 14, 94 - f * 30, 28, f * 30, q[k] > 1 ? BAD : f > .7 ? GOLD : GOOD); T(c, 'STAIR ' + 'ABC'[k], x, 66, '#ffffff', { align: 'c' }); T(c, L[k] > cap ? 'FILLING' : 'FLOWING', x, 86, '#ffffff', { align: 'c' }); }
    K.bar(c, 140, 100, 36, 1 - t / dur, '#9fb4c8'); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const b = bestRoute(), i = route.findIndex((r, k) => r !== b[k]); return i < 0 ? NO : tap(sx(i), 22); };
  return g;
}

/* ---------- 7. post (tier 3, the responsibility): the right person at the right door ---------- */
const NEEDS = [['TURNSTILE', 'COUNTS FAST'], ['LOST CHILD DESK', 'CALM WITH KIDS'], ['NORTH STAIRS', 'LOUD VOICE'], ['LOWER BOWL', 'KNOWS THE BOWL'], ['FIRST AID', 'FIRST AIDER'], ['LIFT', 'STRONG ARMS'], ['BOX OFFICE LINE', 'PATIENT'], ['TOP AISLE', 'GOOD KNEES']];
const CREW = ['LUPE', 'DMITRI', 'NADIA', 'OTTO', 'BEA', 'SAM', 'IVO', 'RUTH'], NIGHTS = ['OTTERS V GULLWINGS', 'MAPLE BAY ON ICE', 'MONSTER TRUCK MAYHEM', 'NEON TIDE, LIVE'];
function gPost(E) {
  const n = 4, g = base(E, 50), needs = K.sample(NEEDS, n), names = K.sample(CREW, n), night = K.pick(NIGHTS), ush = K.shuffle(names.map((nm, i) => ({ nm, tags: i === 0 ? [needs[0][1], K.pick(NEEDS.filter(q => !needs.includes(q)))[1]] : K.shuffle([needs[i][1], needs[i - 1][1]]), own: i, at: -1 })));
  const ur = i => [3 + i * 44, 20, 42, 56], pr = i => [3 + i * 44, 92, 42, 46]; let sel = -1, err = 0, moves = 0;
  g.timeup = () => g.finish(ush.filter(u => u.at >= 0).length / n * .4);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const ui = ush.findIndex((u, k) => u.at < 0 && K.hit(ur(k), x, y)); if (ui >= 0) { sel = ui; E.beat(.4); return; } const pi = [0, 1, 2, 3].find(k => K.hit(pr(k), x, y)); if (pi === undefined) return; const there = ush.find(u => u.at === pi); if (there) { there.at = -1; E.beat(.4); return; } if (sel < 0) return; const u = ush[sel];
    if (!u.tags.includes(needs[pi][1])) { err++; g.bad(x, y); E.cap(u.nm[0] + u.nm.slice(1).toLowerCase() + ' is not the one for the ' + needs[pi][0].toLowerCase() + '.'); return; } u.at = pi; sel = -1; moves++; g.good(x, y);
    if (ush.every(q => q.at >= 0)) { E.cap(err || moves > n ? 'Posted. Mr. Vance swaps nobody, which is his way of saying yes.' : 'Mr. Vance reads the board once. "That is how I would have done it. Annoying."'); g.finish(g.mark(K.clamp(1 - err * .15 - Math.max(0, moves - n) * .05, 0, 1), 20), 1.2); } };
  g.draw = c => { R(c, 0, 0, E.W, 18, NAVY); T(c, 'TONIGHT: ' + night, 4, 3, GOLD); T(c, 'TAP AN USHER, THEN A POST', 4, 10, '#9fb4c8');
    ush.forEach((u, i) => { if (u.at >= 0) return; const r = ur(i); K.btn(c, r, null, { on: sel === i }); bigFace(c, r[0] + 15, r[1] + 3, u.nm.charCodeAt(0) * 37 + u.nm.charCodeAt(1), 0, 1); T(c, u.nm, r[0] + 21, r[1] + 17, INK, { align: 'c' }); u.tags.forEach((t, k) => K.wrap(t, 10).forEach((l, j) => T(c, l, r[0] + 21, r[1] + 25 + k * 14 + j * 6, k ? DIM : INK, { align: 'c' }))); });
    T(c, 'POSTS (TAP A FILLED ONE TO CLEAR IT)', 4, 84, DIM); needs.forEach((nd, i) => { const r = pr(i), u = ush.find(q => q.at === i); K.card(c, r[0], r[1], r[2], r[3], u ? LITE : undefined); K.wrap(nd[0], 10).forEach((l, j) => T(c, l, r[0] + 21, r[1] + 3 + j * 6, BAD, { align: 'c' })); T(c, 'NEEDS:', r[0] + 21, r[1] + 17, DIM, { align: 'c' }); K.wrap(nd[1], 10).forEach((l, j) => T(c, l, r[0] + 21, r[1] + 23 + j * 6, INK, { align: 'c' })); if (u) T(c, u.nm, r[0] + 21, r[1] + 38, INK, { align: 'c', bg: '#ffffff' }); }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const wrong = ush.find(u => u.at >= 0 && u.at !== u.own); if (wrong) return mid(pr(wrong.at)); const i = ush.findIndex(u => u.at < 0); if (i < 0) return NO; return sel !== i ? mid(ur(i)) : mid(pr(ush[i].own)); };
  return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'arena_usher',
  tiers: [
    { name: 'Usher', does: 'Count the turnstile, walk tickets to the seat, reunite lost children', tease: [
      { who: 'corbin', text: 'Soon you get an aisle. When you raise a hand, a whole section waits. Do not enjoy it too much.' }, { who: 'lupe', text: 'Section ushers hold the rope during play. You hold it wrong once. Mrs. Abernathy sees to that.' },
      { who: 'dmitri', text: 'Mr. Vance does the spill round in one trip. ONE. I drew it on my arm to work out how.' }, { who: 'abernathy', text: 'The last usher on my aisle let people down during a free throw. I do not see him any more.' }] },
    { name: 'Section usher', welcome: { by: "corbin", text: "Section usher. You have an aisle and a rope, and the spill round. Down on the whistle only. I will stand with you once." }, does: 'Hold the aisle until the whistle, and the spill round in one trip', tease: [
      { who: 'corbin', text: 'At the final buzzer somebody decides which stairs each section takes. Tonight it is me. Watch my hands.' }, { who: 'lupe', text: 'Mr. Vance posts us before doors. Wrong person on the turnstile and the count is fiction all night.' },
      { who: 'corbin', text: 'A crowd is a liquid. An aisle captain is plumbing. You are nearly plumbing.' }, { who: 'dmitri', text: 'Stair two backs up every single night and Mr. Vance fixes it by pointing. I want to learn the pointing.' }] },
    { name: 'Aisle captain', welcome: { by: "corbin", text: "Aisle captain. You post tonight's ushers, and at the buzzer the north stairs are yours. Keep them flowing." }, does: 'Post the ushers before doors, and run the stairs at the final buzzer' }],
  tasks: [{ id: 'run_exit', name: 'Run the Stairs', station: 'us_portal', minutes: 6, anim: 'wave', bonus: 2, tier: 3 }],
  firstDay: { by: "corbin", hello: "First night. In forty minutes, nine thousand people. They are not a crowd. They are a liquid. Lupe shows you the gate.",
    phases: { open: "Doors. One click per person. Lupe is counting too.", build: "The first half. Tickets to seats. Section, row, seat.", rush: "The break. They ALL come out at once. A child will be lost. Find the grown-up.", lull: "The second half. Walk the concourse. Use the torch less than you think.", close: "The final buzzer. Count them out as you counted them in." }, bye: "Nine thousand in, nine thousand out. Nobody noticed us. Perfect." },
  games: {
    count: { teach: { by: "lupe", lines: ["One click for every PERSON through the gate.", "A baby is a person. A balloon is not.", "Nothing else gets a click. Nothing."] }, title: 'The Turnstile', hint: 'Tap once for every PERSON who passes the gate. Balloons do not count.', tier: 1, make: gCount },
    seat: { teach: { by: "corbin", lines: ["Read the ticket: section, row, seat.", "Tap its section on the map, then its seat.", "Row A is by the court. Some tickets come upside down."] }, title: 'Section, Row, Seat', hint: 'Read the ticket. Tap its section on the map, then its seat. Row A is by the court.', tier: 1, make: gSeat },
    lost: { teach: { by: "lupe", lines: ["The child tells you a hat color and a shirt number.", "Both must match. Tap that grown-up.", "Hat alone is not enough. Check the number."] }, title: 'Lost Child', hint: 'Tap the grown-up with the hat color AND the shirt number the child says.', tier: 1, make: gLost },
    aisle: { teach: { by: "corbin", lines: ["Tap to lift or drop the rope.", "Let them down only while the whistle bar shows.", "Ball live: rope up. No exceptions."] }, title: 'Hold the Aisle', hint: 'Tap to lift or drop the rope. Let them down only while the whistle bar is showing.', tier: 2, make: gAisle },
    spill: { teach: { by: "dmitri", lines: ["Drag the bucket tile by tile.", "Go through every spill on the concourse.", "One trip. The water runs out, so plan the path."] }, title: 'The Spill Round', hint: 'Drag the bucket tile by tile through every spill before the water runs out.', tier: 2, make: gSpill },
    exit: { teach: { by: "corbin", lines: ["The buzzer. Four sections, three stairs.", "Tap a section to change which stair it takes.", "Spread them out. No stair may fill up."] }, title: 'The Final Buzzer', hint: 'Tap a section to send it to the next stair. Keep every stair flowing, none full.', tier: 3, make: gExit },
    post: { teach: { by: "corbin", lines: ["Each post needs one skill.", "Tap an usher, then a post they are fit for.", "All four must fit before the doors open."] }, title: 'Post the Ushers', hint: 'Each post needs one skill. Tap an usher, then a post they are fit for. All four must fit.', tier: 3, tall: true, make: gPost },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier, AT = { tag: 'us_box' };
    const seat = fixed => () => ({ title: fixed ? 'Mrs. Abernathy: 104, C, 7' : 'A ticket to walk in', custAt: AT, steps: [s('show_seat', { game: 'seat', data: fixed ? { sec: 3, row: 2, seat: 6 } : null, custLeave: 1 })] });
    const tk = (a, b) => ({ id: 'seat', every: [a, b], first: 2, max: 1, patience: 90, make: seat(false) });
    const rope = { id: 'rope', tier: 2, every: [26, 34], first: 8, max: 1, make: () => ({ title: 'Your aisle, during play', steps: [s('hold_aisle', { game: 'aisle' })] }) };
    const walk = { id: 'walk', filler: 1, make: () => ({ title: 'Walk the concourse', steps: [s('click_gate', { name: 'Check the Gate' })] }) };
    const gate = { id: 'gate', every: [30, 40], first: 10, max: 1, make: () => ({ title: 'A crowd at gate two', steps: [s('click_gate', { name: 'Click Them Through', game: 'count' })] }) };
    const mop = { id: 'mop', tier: 2, every: [45, 60], first: 18, max: 1, make: () => ({ title: 'Somebody dropped a tray', steps: [s('spill_round', { any: 1, game: 'spill' })] }) };
    return [
      { id: 'open', name: 'Doors', share: .2, say: 'Mr. Vance: "In forty minutes, nine thousand people. They are not a crowd. They are a liquid."', must: [
        { id: 'post', tier: 3, make: () => ({ title: 'Tonight\'s roster', steps: [s('post_ushers', { game: 'post' })] }) }, { id: 'count', make: () => ({ title: 'Gate two is open', steps: [s('click_gate', { game: 'count' })] }) }] },
      { id: 'build', name: 'The first half', share: .2, say: 'Lupe: "One click per person. A baby is a person. A foam finger is not."', must: [{ id: 'abern', par: true, make: seat(true) }], stream: [tk(22, 30), gate, rope, mop, walk] },
      { id: 'rush', name: 'The break', share: .2, say: 'Dmitri: "They are ALL coming out. All of them. At once. Is that allowed?"', must: [
        { id: 'child', par: true, make: () => ({ title: 'A lost child at the otter statue', steps: [s('lost_child', { game: 'lost' })] }) }, { id: 'spill', tier: 2, par: true, make: () => ({ title: 'The spill round', steps: [s('spill_round', { any: 1, game: 'spill' })] }) }], stream: [tk(18, 24), gate] },
      { id: 'lull', name: 'The second half', share: .18, say: 'Mrs. Abernathy: "That referee needs your flashlight more than you do."', stream: [tk(24, 32), rope, gate, mop, walk] },
      { id: 'close', name: 'The final buzzer', share: .22, say: 'Mr. Vance: "It goes to the last second. Then they all stand up at once. Ready."', must: [
        { id: 'exit', tier: 3, make: () => ({ title: 'The north stairs are yours', steps: [s('run_exit', { game: 'exit' })] }) }, { id: 'out', make: () => ({ title: 'Count them out', steps: [s('click_gate', { name: 'Count Them Out', game: 'count' })] }) }], stream: [walk] }];
  },
  goals: [
    { id: 'count', text: 'The count matches Lupe\'s, to the person', bonus: 4, test: s => s.count('count') > 0 && s.min('count') >= .95 },
    { id: 'seat', text: 'Every ticket in the right seat', bonus: 3, test: s => s.count('seat') > 0 && s.min('seat') >= .85 },
    { id: 'child', text: 'The lost child found at the first try', bonus: 3, test: s => s.best('lost') >= .95 },
    { id: 'nowait', text: 'Nobody left standing with a ticket', bonus: 3, test: s => s.missed === 0 && s.tasks > 0 },
    { id: 'book', text: 'Doors and buzzer by the book', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'rope', tier: 2, text: 'Nobody down the aisle during play', bonus: 4, test: s => s.count('aisle') > 0 && s.min('aisle') >= .85 },
    { id: 'trip', tier: 2, text: 'The spill round in one trip', bonus: 4, test: s => s.best('spill') >= .9 },
    { id: 'post', tier: 3, text: 'A roster Mr. Vance does not change', bonus: 5, test: s => s.best('post') >= .95 },
    { id: 'exit', tier: 3, text: 'No stair backs up at the buzzer', bonus: 5, test: s => s.best('exit') >= .85 }],
  pace: 4,
};
export const order = 152;
export function init(G) { G.jobGames.register(quicker(SPEC, G, { click_gate: 1, show_seat: 1, hold_aisle: 1, lost_child: 1, spill_round: 1 })); }   /* real-play QA: more (and more varied) games in a shift */
