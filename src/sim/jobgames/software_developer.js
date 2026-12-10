// software_developer.js — the SOFTWARE DEVELOPER as its own little game (docs/JOBS_OVERHAUL.md; data: story/newjobs/_software_developer.js). Worker C, new job.
//
// DESIGN. The fantasy: Slack Water Software, two desks and a humming server. You make Low Water, the app the town opens before its curtains: when the ferry goes,
// when the tide turns. Cozy, no jargon: every program here is a little machine of boxes that parcels roll through. Core loop: find the bug (send test numbers
// through the sorting machine, watch where they land, and name the one box that is lying), make the check pass (two goes in, nine must come out: swap the
// boxes until it does) and the stand-up (strike the waffle out of your own sentence before Ravi rings the bell). Over a shift the day starts at the board, the
// morning is bugs, the afternoon is slower reading, and the release is the rush. Tier 2 (Developer) adds review (the app before and after a change: something
// moved that was not meant to) and the hunt through history (it worked on Monday, it is broken on Friday: test as few versions as you can to find the change
// that did it). Tier 3 (Senior developer) is responsibility: the launch (the set piece: let it out to a tenth of the town, then half, then everyone, and
// know a blip from a fire: there is a rollback button and a right moment to press it) and the root cause (three reports, one diagram: which part explains
// exactly what broke).
import { K } from '../_jobkit.js';
import { rounds, tick, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const UPD = ['[SO, BASICALLY,] [I KIND OF] FIXED THE FERRY TIMES [AS IT WERE]', 'TODAY: [YOU KNOW,] THE TIDE TABLE [AND STUFF] [PROBABLY]', '[TO BE HONEST] BLOCKED BY [LIKE,] THE SERVER KEY [OR WHATEVER]', '[UM,] THE CHECK IS GREEN [AT THE END OF THE DAY]',
  '[LONG STORY SHORT,] HADDOCK IS RENAMED [FOR NOW] [I GUESS]', 'TODAY: REVIEW TOBY\'S CHANGE [IF I GET TO IT] [SORT OF]', '[HONESTLY] NEED INGRID FOR THE FERRY TEST [AT SOME POINT]', '[SO YEAH,] SNOW TIMETABLE GOES OUT THURSDAY [FINGERS CROSSED]',
  '[I MEAN,] FOUND WHY SUNDAY WAS BLANK [FUNNY STORY ACTUALLY]', '[RIGHT, SO,] THE MAP NOW SHOWS GULL POINT [MORE OR LESS]'];
const FISH = ['HADDOCK', 'COD', 'SPRAT', 'PLAICE', 'HAKE', 'SOLE', 'BREAM', 'TURBOT', 'LING', 'DAB', 'POLLOCK', 'WHITING'];
const OPS = [['+1', v => v + 1], ['+2', v => v + 2], ['+3', v => v + 3], ['X2', v => v * 2], ['X3', v => v * 3], ['-1', v => v - 1], ['-2', v => v - 2]];
const PARTS = ['THE CLOCK', 'FERRY FEED', 'TIDE BOOK', 'THE MAP DATA'], FEATS = ['FERRY TIMES', 'TIDES', 'TIMER', 'THE MAP', 'ALERTS'];
const WHY = ['IT WORKED ON MONDAY. NOT ON FRIDAY.', 'SUNDAY SHOWS NO FERRIES AT ALL.', 'THE TIDE IS FOUR MINUTES LATE.', 'THE MAP HAS LOST GULL POINT.', 'THE 6:42 SAYS 6:24.', 'IT SAYS "LOW" AT HIGH WATER.', 'THE SNOW TIMETABLE IS IN JULY.', 'THE COUNTDOWN COUNTS UP.'];
const perms = a => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.filter((y, j) => j !== i)).map(p => [x, ...p])));

/* ---------- 1. find the bug: one box is lying ---------- */
function bug(E, ctx) {
  const lv = ctx.level, BOX = { A: [90, 26], B: [50, 50], C: [130, 50] }, BIN = [30, 70, 110, 150], BL = [['EVEN', 'SMALL'], ['EVEN', 'BIG'], ['ODD', 'SMALL'], ['ODD', 'BIG']], NB = k => [8 + k * 18.4, 93, 17, 15];
  E.cap('Tap a number to send it through. Even goes left, odd right; then small (5 or less) left, big right. Tap the box that gets it wrong.');
  const want4 = v => (v % 2 ? 2 : 0) + (v > 5 ? 1 : 0);
  return rounds(E, { n: 2, time: 22, by: 8,
    make() { const f = K.pick(lv >= 3 ? ['A', 'B', 'C', 'B5', 'C5'] : ['A', 'B', 'C']); return { f, bad: f[0], show: f === 'A' ? 2 : f === 'B' ? 4 : f === 'C' ? 3 : f === 'B5' ? 6 : 5, ball: null, tests: 0, seen: false, last: null, pick: '' }; },
    route(r, v) { let right = v % 2 === 1; if (r.f === 'A') right = !right; const k = right ? 'C' : 'B'; let big = v > 5; if (r.f === k) big = !big; if (r.f === k + '5') big = k === 'B' ? v > 6 : v > 4; return [k, (right ? 2 : 0) + (big ? 1 : 0)]; },
    update(r, dt) { const b = r.ball; if (b) { b.t += dt; if (b.t >= 1.5) { r.last = { v: b.v, bin: b.bin, ok: b.bin === want4(b.v) }; if (!r.last.ok) r.seen = true; r.ball = null; } } },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#243a4a'); const b = r.ball, L = (p, q) => K.line(g, p[0], p[1], q[0], q[1], '#5a7a8a', 2);
      L(BOX.A, BOX.B); L(BOX.A, BOX.C); BIN.forEach((x, k) => L(BOX[k < 2 ? 'B' : 'C'], [x, 70]));
      Object.keys(BOX).forEach(k => { const p = BOX[k], lit = b && ((k === 'A' && b.t < .5) || (k === b.k && b.t >= .5 && b.t < 1)), res = S.fb > 0 && k === r.bad; box(g, p[0] - 17, p[1] - 9, 34, 18, lit ? '#ffe9a8' : r.pick === k ? '#ffb0a0' : '#cfe3e6', res ? GOOD : INK); T(g, k === 'A' ? 'EVEN?' : 'BIG?', p[0], p[1] - 6, INK, { align: 'c' }); T(g, 'BOX ' + k, p[0], p[1] + 1, '#5a7a8a', { align: 'c' }); });
      BIN.forEach((x, k) => { const hit = r.last && r.last.bin === k; box(g, x - 18, 70, 36, 19, hit ? (r.last.ok ? '#bfe8b0' : '#ffb0a0') : '#8a9aa8'); T(g, BL[k][0], x, 73, INK, { align: 'c' }); T(g, BL[k][1], x, 80, INK, { align: 'c' }); if (hit) { K.disc(g, x + 12, 73, 4, GOLD); T(g, r.last.v, x + 11, 71, INK); } });
      if (b) { const p0 = b.t < .5 ? [90, 10] : b.t < 1 ? BOX.A : BOX[b.k], p1 = b.t < .5 ? BOX.A : b.t < 1 ? BOX[b.k] : [BIN[b.bin], 76], f = (b.t % .5) / .5, x = K.lerp(p0[0], p1[0], f), y = K.lerp(p0[1], p1[1], f); K.disc(g, x, y, 5, INK); K.disc(g, x, y, 4, GOLD); T(g, b.v, x - 1, y - 2, INK); }
      for (let k = 0; k < 9; k++) K.btn(g, NB(k), k + 1, { dim: !!b }); T(g, 'TESTS ' + r.tests, 174, 11, '#cfe3e6', { align: 'r' });
    },
    down(r, x, y, S) {
      if (r.ball) return; const k = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(i => K.hit(NB(i), x, y)); if (k !== undefined) { const v = k + 1, rt = this.route(r, v); r.ball = { v, k: rt[0], bin: rt[1], t: 0 }; r.tests++; r.last = null; return; }
      const bx = Object.keys(BOX).find(q => Math.abs(x - BOX[q][0]) < 19 && Math.abs(y - BOX[q][1]) < 11); if (!bx) return; r.pick = bx; const ok = bx === r.bad; S.spark(x, y, ok); S.end(ok ? Math.max(.6, 1 - .12 * Math.max(0, r.tests - 2)) : .15, ok ? K.pick(['THAT IS THE ONE. THE DUCK KNEW.', 'FOUND IT BEFORE LUNCH', 'RAVI: "INTERESTING."']) : 'IT WAS BOX ' + r.bad);
    },
    want(r) { if (r.ball) return { ready: false }; if (!r.seen) { const b = NB(r.show - 1); return { type: 'tap', x: b[0] + 8, y: b[1] + 7, ready: true }; } const p = BOX[r.bad]; return { type: 'tap', x: p[0], y: p[1], ready: true }; },
  });
}

/* ---------- 2. make the check pass: swap the boxes ---------- */
function pipe(E, ctx) {
  const two = ctx.level >= 3, SX = k => 38 + k * 44;
  E.cap(two ? 'Tap two boxes to swap them. BOTH checks must come out right.' : 'Tap two boxes to swap them, until the number that comes out is the one the check expects.');
  return rounds(E, { n: 2, time: 20, by: 8,
    make() {
      let ops, ins, cur, g = 0; const run = (o, v) => o.reduce((a, f) => f[1](a), v), okAll = (o, i, t) => i.every((v, k) => run(o, v) === t[k]);
      do { ops = K.sample(OPS, 3); ins = two ? K.sample([1, 2, 3, 4, 5], 2) : [K.irnd(1, 5)]; const tg = ins.map(v => run(ops, v)); cur = K.shuffle(ops); if (!okAll(cur, ins, tg) && tg.every(v => v > 0 && v < 40) && (!two || perms(ops).filter(p => okAll(p, ins, tg)).length === 1)) return { sol: ops, cur, ins, tg, sel: -1, swaps: 0, run, pass: 0 }; } while (g++ < 300);
      ops = [OPS[2], OPS[3], OPS[5]]; return { sol: ops, cur: [ops[1], ops[0], ops[2]], ins: [2], tg: [9], sel: -1, swaps: 0, run, pass: 0 };
    },
    update(r, dt, S) { if (r.pass > 0) { r.pass -= dt; if (r.pass <= 0) S.end(Math.max(.6, 1 - .1 * Math.max(0, r.swaps - 2)), K.pick(['GREEN. GO HOME HAPPY.', 'THE CHECK PASSES', 'TOBY: "HOW DID YOU SEE THAT?"'])); } },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#243a4a'); r.ins.forEach((v, q) => { const y = two ? 16 + q * 46 : 22, out = r.run(r.cur, v), ok = out === r.tg[q]; T(g, 'IN', 12, y, '#cfe3e6', { align: 'c' }); K.disc(g, 12, y + 14, 7, GOLD); T(g, v, 11, y + 12, INK); let a = v;
        r.cur.forEach((o, k) => { a = o[1](a); if (q === 0) { const x = SX(k), yy = two ? 40 : 34; R(g, x - 26, yy + 5, 10, 2, '#5a7a8a'); box(g, x - 16, yy - 8, 32, 28, r.sel === k ? '#ffe9a8' : '#cfe3e6'); T(g, o[0], x, yy, INK, { align: 'c', s: 2 }); } T(g, '=' + a, SX(k), y + (two ? (q ? 26 : 2) : 42), '#9ab8c8', { align: 'c' }); });
        box(g, 146, y + 4, 30, 20, ok ? '#bfe8b0' : '#ffb0a0'); T(g, out, 161, y + 8, INK, { align: 'c', s: 2 }); T(g, 'WANT ' + r.tg[q], 161, y + 28, ok ? '#7ae08a' : '#ff8a7a', { align: 'c' }); });
      T(g, 'SWAPS ' + r.swaps, 90, two ? 100 : 92, '#cfe3e6', { align: 'c' });
    },
    down(r, x, y, S) { if (r.pass > 0) return; const yy = two ? 40 : 34, k = [0, 1, 2].find(i => Math.abs(x - SX(i)) < 20 && y > yy - 14 && y < yy + 26); if (k === undefined) return; if (r.sel < 0) { r.sel = k; return; } if (r.sel !== k) { [r.cur[r.sel], r.cur[k]] = [r.cur[k], r.cur[r.sel]]; r.swaps++; S.spark(x, y, true); if (r.ins.every((v, q) => r.run(r.cur, v) === r.tg[q])) r.pass = .5; } r.sel = -1; },
    want(r) { if (r.pass > 0) return { ready: false }; const yy = (two ? 40 : 34) + 6, i = r.cur.findIndex((o, k) => o !== r.sol[k]); if (i < 0) return { ready: false }; const j = r.cur.indexOf(r.sol[i]); return { type: 'tap', x: SX(r.sel === i ? j : i), y: yy, ready: r.sel < 0 || r.sel === i }; },
  });
}

/* ---------- 3. the stand-up: one line ---------- */
function standup(E, ctx) {
  const deck = K.sample(UPD, 3), SAY = [118, 90, 58, 17], seed = K.irnd(1, 4000);
  E.cap('Tap the waffle to strike it out. Keep what matters. Say it before Ravi rings the bell.');
  return rounds(E, { n: 3, time: 11, by: 8,
    make(i) { const W = []; deck[i].split(/(\[[^\]]+\])/).forEach(p => { p = p.trim(); if (!p) return; if (p[0] === '[') W.push({ w: p.slice(1, -1), f: true, x: false }); else p.split(' ').forEach(w => W.push({ w, f: false, x: false })); }); let x = 8, y = 36; W.forEach(w => { const wd = K.textW(w.w) + 6; if (x + wd > 172) { x = 8; y += 17; } w.r = [x, y, wd, 14]; x += wd + 3; }); return { W }; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#e8e4d8'); box(g, 4, 10, 172, 20, '#fff'); [0, 1, 2].forEach(k => K.face(g, 8 + k * 16, 13, seed + k * 91, S.t < S.T * .3 ? -1 : 0)); T(g, 'STAND-UP: YOUR TURN', 60, 13, '#3a6a7a'); T(g, 'ONE LINE.', 60, 21, '#b8452f'); K.disc(g, 164, 20, 6, S.t < S.T * .3 ? BAD : GOLD); R(g, 163, 12, 2, 3, INK);
      r.W.forEach(w => { const b = w.r, res = S.fb > 0; box(g, b[0], b[1], b[2], b[3], w.x ? '#e0d8d0' : '#fff', res ? (w.x === w.f ? GOOD : BAD) : w.x ? '#b0a590' : INK); T(g, w.w, b[0] + 3, b[1] + 4, w.x ? '#b0a590' : INK); if (w.x) R(g, b[0] + 2, b[1] + 6, b[2] - 4, 1, BAD); });
      K.btn(g, SAY, 'SAY IT', { col: '#ffd84a' }); T(g, r.W.filter(w => !w.x).reduce((a, w) => a + w.w.split(' ').length, 0) + ' WORDS', 8, 95, INK);
    },
    down(r, x, y, S) {
      if (K.hit(SAY, x, y, 2)) { const left = r.W.filter(w => w.f && !w.x).length, cut = r.W.filter(w => !w.f && w.x).length, q = K.clamp(1 - .2 * left - .35 * cut); S.spark(x, y, q >= .8); S.end(q, cut ? 'YOU STRUCK OUT THE ACTUAL NEWS' : left ? 'RAVI REACHES FOR THE BELL' : K.pick(['ONE LINE. NO BELL.', 'CLEAR. NEXT.', 'INGRID NODS ONCE'])); return; }
      const w = r.W.find(q => K.hit(q.r, x, y, 1)); if (w) { w.x = !w.x; S.spark(x, y, w.f); }
    },
    timeout(r, S) { this.down(r, SAY[0] + 5, SAY[1] + 5, S); },
    want(r) { const w = r.W.find(q => q.x !== q.f); return w ? { type: 'tap', x: w.r[0] + w.r[2] / 2, y: w.r[1] + 6, ready: true } : { type: 'tap', x: SAY[0] + 29, y: SAY[1] + 8, ready: true }; },
  });
}

/* ---------- 4. review: before and after (tier 2) ---------- */
function review(E, ctx) {
  const hard = ctx.level >= 3, NOTE = ['THE TITLE BAR COLOR', 'THE BUTTON COLOR', 'THE WORD ON THE BUTTON'];
  E.cap('The note says what was MEANT to change. Something else changed too. Tap it on the AFTER screen.');
  const phone = (g, x, s, hi, S) => {
    box(g, x, 22, 80, 84, '#2a2733'); R(g, x + 2, 24, 76, 80, '#eef6fa'); R(g, x + 2, 24, 76, 12, s.bar); T(g, 'LOW WATER', x + 40, 28, '#fff', { align: 'c' });
    T(g, 'FERRY', x + 5, 41, '#3a6a7a'); T(g, s.ferry, x + 75, 41, INK, { align: 'r' }); T(g, 'TIDE ' + s.tide, x + 5, 54, '#3a6a7a'); T(g, s.tt, x + 75, 54, INK, { align: 'r' }); T(g, 'NEXT IN', x + 5, 67, '#3a6a7a'); T(g, s.mins + ' MIN', x + 75, 67, INK, { align: 'r' });
    if (s.btn) { box(g, x + 14, 76, 52, 11, s.bc); T(g, s.word, x + 40, 79, '#fff', { align: 'c' }); } if (s.boat) { R(g, x + 30, 95, 20, 4, '#3b4a7a'); R(g, x + 36, 91, 8, 4, '#fff'); }
    if (hi >= 0 && S.fb > 0) { R(g, x + 2, 24 + hi * 13, 76, 1, GOOD); R(g, x + 2, 36 + hi * 13, 76, 1, GOOD); }
  };
  return rounds(E, { n: 2, time: 15, by: 97,
    make(i) {
      const a = { bar: '#3b4a9a', ferry: K.pick(['6:42', '7:15', '8:05']), tide: 'HIGH', tt: K.pick(['3:10', '4:25', '2:50']), mins: K.pick([12, 14, 23, 35]), btn: true, bc: '#3fae5a', word: 'REFRESH', boat: true }, b = Object.assign({}, a), meant = K.irnd(0, 2);
      if (meant === 0) b.bar = '#2f9c95'; else if (meant === 1) b.bc = '#e05a3a'; else b.word = 'RELOAD'; const sw = s => { const p = String(s).split(''); const q = p.length - 1; [p[q], p[q - 1]] = [p[q - 1], p[q]]; return p.join(''); };
      const opts = [[1, () => { b.ferry = sw(a.ferry); }], [2, () => { b.tide = 'LOW'; }], [3, () => { b.mins = +sw(a.mins); }], [5, () => { b.boat = false; }]].concat(hard ? [[2, () => { b.tt = sw(a.tt); }]] : [[4, () => { b.btn = false; }]]).filter(o => !(o[0] === 4 && meant > 0)), o = K.pick(opts); o[1]();
      return { a, b, meant, el: o[0], me: meant === 0 ? 0 : 4, pick: -1 };
    },
    draw(g, r, S) { R(g, 0, 8, 180, 102, '#c8d0d8'); T(g, 'MEANT TO CHANGE: ' + NOTE[r.meant], 90, 10, '#b8452f', { align: 'c' }); T(g, 'BEFORE', 44, 17, INK, { align: 'c' }); T(g, 'AFTER', 136, 17, INK, { align: 'c' }); phone(g, 4, r.a, -1, S); phone(g, 96, r.b, r.el, S); },
    down(r, x, y, S) { if (x < 94 || y < 24) return; const k = K.clamp(Math.floor((y - 24) / 13), 0, 5); r.pick = k; const ok = k === r.el; S.spark(x, y, ok); S.end(ok ? 1 : k === r.me ? .3 : 0, ok ? K.pick(['GOOD CATCH. KINDLY PUT.', 'THAT WOULD HAVE SHIPPED', 'INGRID: "HM. YES."']) : k === r.me ? 'THAT WAS THE POINT OF THE CHANGE' : 'LOOK AGAIN. SEE THE GREEN.'); },
    want(r) { return { type: 'tap', x: 136, y: 24 + r.el * 13 + 6, ready: true }; },
  });
}

/* ---------- 5. it worked on Monday: find the change that broke it (tier 2) ---------- */
function bisect(E, ctx) {
  const N = 12, VX = k => 7 + k * 14, names = K.shuffle(FISH), why = K.sample(WHY, 2);
  E.cap('Version 1 worked. Version 12 is broken. Tap a version to test it. Find the first broken one in as few tests as you can.');
  return rounds(E, { n: 2, time: 22, by: 8,
    make(i) { const st = new Array(N).fill(0); st[0] = 1; st[N - 1] = 2; return { b: K.irnd(1, N - 1), st, tests: 0, run: -1, rt: 0, why: why[i] }; },
    update(r, dt, S) {
      if (r.run >= 0) { r.rt -= dt; if (r.rt <= 0) { r.st[r.run] = r.run >= r.b ? 2 : 1; r.run = -1; } }
      else if (r.st[r.b] === 2 && r.st[r.b - 1] === 1) S.end(r.tests <= 4 ? 1 : r.tests === 5 ? .8 : r.tests === 6 ? .6 : .45, 'IT WAS "' + names[r.b] + '". ' + r.tests + ' TESTS.');
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#243a4a'); T(g, r.why, 90, 14, '#fff', { align: 'c' }); T(g, 'WHICH CHANGE BROKE IT?', 90, 23, '#9ab8c8', { align: 'c' });
      for (let k = 0; k < N; k++) { const x = VX(k), s = r.st[k], run = r.run === k; box(g, x, 40, 13, 30, run ? (Math.floor(S.age * 10) % 2 ? '#fff' : GOLD) : s === 1 ? '#7ad08a' : s === 2 ? '#e87a6a' : '#8a9aa8', S.fb > 0 && k === r.b ? '#fff' : INK); T(g, k + 1, x + 7, 44, INK, { align: 'c' }); if (s === 1) tick(g, x + 3, 56, true); if (s === 2) tick(g, x + 3, 57, false); }
      T(g, 'MON', VX(0) + 6, 74, '#7ad08a', { align: 'c' }); T(g, 'FRI', VX(N - 1) + 6, 74, '#e87a6a', { align: 'c' }); T(g, 'TESTS: ' + r.tests, 90, 88, '#fff', { align: 'c', s: 2 }); T(g, 'FOUR IS ENOUGH', 90, 102, '#9ab8c8', { align: 'c' });
    },
    down(r, x, y, S) { if (r.run >= 0 || y < 34 || y > 78) return; const k = K.clamp(Math.floor((x - 7) / 14), 0, N - 1); if (r.st[k]) return; r.run = k; r.rt = .55; r.tests++; S.spark(x, y, true); },
    want(r) { if (r.run >= 0) return { ready: false }; let lo = 0, hi = N - 1; r.st.forEach((s, k) => { if (s === 1 && k > lo) lo = k; }); for (let k = N - 1; k > lo; k--) if (r.st[k] === 2) hi = k; if (hi - lo <= 1) return { ready: false }; const m = Math.floor((lo + hi) / 2); return { type: 'tap', x: VX(m) + 6, y: 55, ready: true }; },
  });
}

/* ---------- 6. the launch (tier 3, the set piece) ---------- */
function launch(E, ctx) {
  const NEXT = [6, 88, 80, 18], BACK = [94, 88, 80, 18], LINE = .62, STG = ['A TENTH OF THE TOWN', 'HALF THE TOWN', 'EVERYBODY'], hard = ctx.level >= 4;
  E.cap('Let it out in three steps. A blip is nothing. If the errors climb over the red line: roll back, quickly.');
  return rounds(E, { n: 1, time: 34, steady: true, by: 30, pause: 1.5,
    make() { const badAt = Math.random() < .7 ? K.irnd(1, 2) : -1, st = [0, 1, 2].map(k => ({ bad: k === badAt, blip: k !== badAt && (hard || Math.random() < .5) ? K.rnd(1, 2.2) : -9, ph: K.rnd(0, 6) })); return { st, s: 0, t0: 0, H: [], cross: -1, note: '' }; },
    val(r, a) { const s = r.st[r.s], t = a - r.t0, nz = .14 + .05 * Math.sin(t * 7 + s.ph) + .03 * Math.sin(t * 13); if (s.bad) return nz + Math.max(0, t - 1.2) * .34; const d = t - s.blip; return nz + (d > 0 && d < .7 ? .36 * Math.sin(d / .7 * Math.PI) : 0); },
    update(r, dt, S) { const v = this.val(r, S.age); r.H.push(v); if (r.H.length > 150) r.H.shift(); if (v > LINE && r.cross < 0) r.cross = S.age; if (r.cross >= 0 && S.age - r.cross > 4) S.end(0, 'THE WHOLE TOWN SAW IT BREAK'); else if (S.age - r.t0 > 8 && !r.st[r.s].bad) S.end(S.touched ? .5 : 0, 'YOU WAITED. THE TOWN WAITED TOO.'); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#16222c'); T(g, 'LAUNCH: ' + STG[r.s], 6, 11, '#fff'); [0, 1, 2].forEach(k => K.disc(g, 150 + k * 10, 13, 3, k < r.s ? '#7ad08a' : k === r.s ? GOLD : '#4a5a68'));
      box(g, 4, 22, 172, 60, '#0c141c'); const ly = 80 - LINE * 56; R(g, 5, ly, 170, 1, BAD); T(g, 'TOO MANY ERRORS', 172, ly - 7, '#ff8a7a', { align: 'r' }); r.H.forEach((v, k) => { const x = 174 - (r.H.length - k) * 1.1; if (x > 5) R(g, x, 80 - K.clamp(v, 0, 1) * 56, 2, 2, v > LINE ? BAD : '#7ad08a'); });
      const t = S.age - r.t0; K.btn(g, NEXT, r.s < 2 ? 'NEXT STEP' : 'CALL IT LIVE', { col: '#bfe8b0', dim: t < 2.5 }); K.btn(g, BACK, 'ROLL BACK', { col: '#ffb0a0' });
    },
    down(r, x, y, S) {
      const t = S.age - r.t0, s = r.st[r.s];
      if (K.hit(BACK, x, y, 2)) { if (s.bad && r.cross >= 0) { const d = S.age - r.cross; S.spark(x, y, true); S.end(Math.max(.5, 1 - .2 * Math.max(0, d - .8)), d < 1.2 ? 'ROLLED BACK. NOBODY NOTICED.' : 'ROLLED BACK. A FEW NOTICED.'); } else { S.spark(x, y, false); S.end(s.bad ? .7 : .3, s.bad ? 'EARLY, BUT RIGHT TO ROLL BACK' : 'THAT WAS ONLY A BLIP'); } return; }
      if (K.hit(NEXT, x, y, 2) && t >= 2.5) { if (s.bad) { S.spark(x, y, false); S.end(.1, 'YOU SENT A FIRE TO EVERYBODY'); return; } S.spark(x, y, true); if (r.s >= 2) S.end(1, K.pick(['IT IS LIVE. THE TOWN HAS IT.', 'LAUNCHED. THE CHECK IS GREEN.', 'RAVI: "INTERESTING." THE GOOD KIND.'])); else { r.s++; r.t0 = S.age; r.cross = -1; } }
    },
    want(r, S) { const t = S.age - r.t0, s = r.st[r.s]; if (s.bad) return { type: 'tap', x: BACK[0] + 40, y: BACK[1] + 9, ready: r.cross >= 0 }; return { type: 'tap', x: NEXT[0] + 40, y: NEXT[1] + 9, ready: t > 3.1 }; },
  });
}

/* ---------- 7. the root cause (tier 3, a responsibility game) ---------- */
function rootcause(E, ctx) {
  const np = ctx.level >= 4 ? 4 : 3, nf = np + 1, PX = k => 90 + (k - (np - 1) / 2) * (np === 4 ? 44 : 56), FX = k => 90 + (k - (nf - 1) / 2) * (nf === 5 ? 35 : 44);
  E.cap('The lines show what each part feeds. Red features are broken. Tap the one part that explains exactly those, and nothing else.');
  return rounds(E, { n: 3, time: 14, by: 8,
    make() { let D, g = 0; do { D = Array.from({ length: np }, () => Array.from({ length: nf }, () => Math.random() < .45)); } while ((D.some(d => !d.some(Boolean)) || new Set(D.map(d => d.join())).size < np || !D[0].map((v, f) => D.some(d => d[f])).every(Boolean)) && g++ < 300); return { D, bad: K.irnd(0, np - 1), pick: -1 }; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#243a4a'); T(g, 'WHAT THE TOWN REPORTS', 90, 10, '#9ab8c8', { align: 'c' });
      r.D.forEach((d, p) => d.forEach((v, f) => { if (v) K.line(g, PX(p), 82, FX(f), 38, S.fb > 0 && p === r.bad ? '#ff8a7a' : '#5a7a8a', 1); }));
      for (let f = 0; f < nf; f++) { const br = r.D[r.bad][f], x = FX(f), w = nf === 5 ? 33 : 42; box(g, x - w / 2, 18, w, 20, br ? '#ffb0a0' : '#bfe8b0'); K.wrap(FEATS[f], nf === 5 ? 7 : 9).slice(0, 2).forEach((l, k) => T(g, l, x, 21 + k * 6, INK, { align: 'c' })); tick(g, x - 4, 31, !br); }
      for (let p = 0; p < np; p++) { const x = PX(p), w = np === 4 ? 42 : 52; box(g, x - w / 2, 82, w, 20, r.pick === p ? '#ffb0a0' : '#cfe3e6', S.fb > 0 && p === r.bad ? GOOD : INK); K.wrap(PARTS[p], np === 4 ? 9 : 11).slice(0, 2).forEach((l, k, a) => T(g, l, x, 86 + k * 7 + (a.length < 2 ? 3 : 0), INK, { align: 'c' })); }
    },
    down(r, x, y, S) { if (y < 78) return; const w = np === 4 ? 44 : 56, p = [...Array(np).keys()].find(k => Math.abs(x - PX(k)) < w / 2); if (p === undefined) return; r.pick = p; const ok = p === r.bad; S.spark(x, y, ok); S.end(ok ? 1 : .15, ok ? K.pick(['ONE CAUSE. ONE FIX.', 'THAT EXPLAINS ALL OF IT', 'INGRID CLOSES THREE REPORTS']) : 'THAT WOULD ALSO HAVE BROKEN SOMETHING ELSE'); },
    want(r) { return { type: 'tap', x: PX(r.bad), y: 92, ready: true }; },
  });
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'software_developer',
  tiers: [
    { name: 'Junior developer', does: 'Find the box that is lying, make the check pass, say it in one line',
      tease: [{ who: 'ingrid', text: 'Developers review each other. Before and after. I shall be watching how kindly you do it.' }, { who: 'ravi', text: 'It worked on Monday and not on Friday. Finding which change did it is a craft. You will learn it.' },
        { who: 'tobias', text: 'When you move up you get to say "this changed, was that on purpose?" I hear it a LOT.' }, { who: 'ingrid', text: 'Twelve versions. Four tests. That is all a good developer needs. Think about why.' }] },
    { name: 'Developer', does: 'Review changes, hunt a bug back through the versions',
      tease: [{ who: 'ravi', text: 'Seniors press the launch button. And they know when to press the other one.' }, { who: 'ingrid', text: 'Three reports is usually one cause. A senior finds the one. Juniors fix all three.' },
        { who: 'tobias', text: 'Ravi let it out to a tenth of the town first. Then he WAITED. I could not do the waiting.' }, { who: 'ravi', text: 'A blip is not a fire. Learning the difference costs every team one bad afternoon.' }] },
    { name: 'Senior developer', does: 'Run the launch, find the root cause' },
  ],
  tasks: [
    { id: 'bisect', name: 'Hunt Through the Versions', station: 'dev_desk', minutes: 8, anim: 'type', bonus: 1.5, tier: 2 },
    { id: 'launch', name: 'Run the Launch', station: 'dev_server', minutes: 10, anim: 'work', bonus: 3, tier: 3 },
    { id: 'root_cause', name: 'Find the Root Cause', station: 'dev_board', minutes: 8, anim: 'work', bonus: 2.5, tier: 3 },
  ],
  games: {
    bug: { title: 'Find the Bug', hint: 'Send numbers through. Tap the lying box.', tier: 1, make: bug },
    pipe: { title: 'Make the Check Pass', hint: 'Swap boxes until the right number comes out.', tier: 1, make: pipe },
    standup: { title: 'The Stand-up', hint: 'Strike the waffle. Keep the news.', tier: 1, make: standup },
    review: { title: 'Review', hint: 'Tap what changed that was not meant to.', tier: 2, make: review },
    bisect: { title: 'It Worked on Monday', hint: 'Test versions. Find the first broken one.', tier: 2, make: bisect },
    launch: { title: 'The Launch', hint: 'Step it out. Roll back if errors climb.', tier: 3, verdicts: ['The town saw it break', 'Shaky', 'Launched', 'Live, and nobody noticed'], make: launch },
    rootcause: { title: 'The Root Cause', hint: 'Tap the part that explains the red ones.', tier: 3, make: rootcause },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier; let coffee = false;
    const bugT = title => ({ title, steps: [s('fix_bug', { game: 'bug' })] }), chk = title => ({ title, steps: [s('pass_check', { game: 'pipe' })] }), up = title => ({ title, steps: [s('standup', { game: 'standup' })] });
    /* REAL-PLAY (lane B): `bug` was 11 of 23 games: every second bug ticket is now a check to make pass (tier 1) or a review (from tier 2) */
    let bn = K.irnd(0, 1); const bugT0 = bugT, bugOr = title => (++bn % 2 ? bugT0(title) : t >= 2 ? { title: K.pick(['Toby asks for a review', 'A review before lunch', 'Ingrid wants a second pair of eyes']), steps: [s('review', { game: 'review' })] } : chk(K.pick(['A check went red', 'The timetable check fails'])));
    const cof = { id: 'coffee', filler: 1, when: () => !coffee, make: () => { coffee = true; return { title: 'The good coffee', steps: [s('coffee')] }; } }, srv = { id: 'srv', filler: 1, make: () => ({ title: 'The server hums', steps: [s('server', { name: 'Listen to the Server' })] }) };
    return [
      { id: 'open', name: 'Stand-up', share: .1, say: 'Ravi: "Stand-up is one line each. I have a bell. I am not afraid to use the bell."',
        must: [{ id: 'up', make: () => up('Stand-up at the board') }, { id: 'red', make: () => chk('The check is red from last night') }] },
      { id: 'bugs', name: 'Morning bugs', share: .28, say: 'Toby: "I have named it haddock. It haddocks the timetable. You will see."',
        must: [{ id: 'hunt', tier: 2, par: true, make: () => ({ title: 'It worked on Monday', steps: [s('bisect', { game: 'bisect' })] }) }],
        stream: [{ id: 'bug', every: [34, 44], first: 2, make: () => bugOr(K.pick(['A bug in haddock', 'Sunday shows no ferries', 'The tide is in the wrong bin'])) }, { id: 'chk', every: [48, 60], first: 24, make: () => chk('A check for the new timetable') }, cof, srv] },
      { id: 'lull', name: 'After lunch', share: .2, say: 'Ingrid: "I turned the phone sideways and it fell over. The app, not the phone."',
        must: [t >= 2 ? { id: 'rev', par: true, make: () => ({ title: 'Review Toby\'s change', steps: [s('review', { game: 'review' })] }) } : { id: 'snow', par: true, make: () => chk('A check for the snow timetable') },
          { id: 'root', tier: 3, par: true, make: () => ({ title: 'Three reports, one cause', steps: [s('root_cause', { game: 'rootcause' })] }) }],
        stream: [{ id: 'bug', every: [44, 56], first: 25, make: () => bugOr('A small bug, found by Ingrid') }, cof, srv] },
      { id: 'rush', name: 'The release', share: .27, say: 'Ravi: "Make it work, then make it right. And nobody ships on a Friday."',
        must: [t >= 3 ? { id: 'launch', par: true, make: () => ({ title: 'The launch', steps: [s('launch', { game: 'launch' })] }) } : { id: 'last', par: true, make: () => bugOr('One bug stands between us and the release') }],
        stream: [{ id: 'bug', every: [24, 32], first: 12, make: () => bugOr('A bug from the support box') }, { id: 'chk', every: [34, 44], first: 20, make: () => chk('The release check is red') }, srv] },
      { id: 'close', name: 'Green before home', share: .15, say: 'Ravi: "If you make it red, you make it green again before you go home."',
        must: [{ id: 'green', make: () => chk('Make it green before home') }, { id: 'line', make: () => up('One line for tomorrow') }],
        stream: [{ id: 'endf', filler: 1, make: () => ({ title: 'The server hums', steps: [s('server', { name: 'Listen to the Server' })] }) }] },
    ];
  },
  goals: [
    { id: 'green', text: 'The check is green when you go home', bonus: 4, test: s => s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'bugs', text: 'Every bug found in two or three tests', bonus: 4, test: s => s.count('bug') > 0 && s.min('bug') >= .85 },
    { id: 'line', text: 'Stand-up without the bell', bonus: 3, test: s => s.count('standup') > 0 && s.min('standup') >= .8 },
    { id: 'pipe', text: 'Checks passed in few swaps (3 stars)', bonus: 3, test: s => s.count('pipe') > 0 && s.avg('pipe') >= .85 },
    { id: 'lists', text: 'Finish the stand-up list in the morning', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must },
    { id: 'hunt', tier: 2, text: 'The broken version found in four tests', bonus: 4, test: s => s.best('bisect') >= .95 },
    { id: 'kind', tier: 2, text: 'A review that catches the real change', bonus: 4, test: s => s.count('review') > 0 && s.min('review') >= .95 },
    { id: 'launch', tier: 3, text: 'A launch nobody noticed', bonus: 5, test: s => s.best('launch') >= .85 },
  ],
  pace: 2.5,
};
export const order = 140;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  bug: ["Ingrid: \"That is the lying box. Good hunting.\"", "Ingrid: \"Not that one. Send another number through.\""],
  pipe: ["Ravi: \"Green. The check passes.\"", "Ravi: \"Still red. Swap one thing at a time.\""],
  standup: ["Ravi: \"Short and all news. Best stand-up this week.\"", "Ravi: \"You kept the waffle and struck the news.\""],
  review: ["Ingrid: \"You saw what was not meant to change. Approved.\"", "Ingrid: \"Something slipped past you. Read the diff again.\""],
  bisect: ["Toby: \"That is the first broken one. Found in four tests!\"", "Toby: \"Not that version. Halve it again.\""],
  launch: ["Ravi: \"Out to everybody, and no errors. Go home.\"", "Ravi: \"Errors climbed. Roll back sooner next time.\""],
  rootcause: ["Ingrid: \"That part explains every red one. Write it up.\"", "Ingrid: \"That explains two of them. Find the one behind all.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  bug: ["ingrid", "Tap a number to send it through the boxes.", "Watch where it comes out and what each box did.", "One box lies. Tap that box."],
  pipe: ["ravi", "The check expects one number at the end.", "Tap two boxes to swap their places.", "Swap until the right number comes out."],
  standup: ["ravi", "Your update is on the card, with waffle in it.", "Tap the waffle to strike it out. Keep the news.", "Then press Say it, before I ring the bell."],
  review: ["ingrid", "The note says what was MEANT to change.", "Compare BEFORE and AFTER.", "Tap the thing on AFTER that changed by accident."],
  bisect: ["tobias", "Version 1 worked. Version 12 is broken.", "Tap a version in the middle to test it.", "Keep halving until you find the first broken one."],
  launch: ["ravi", "Press Next step to let the release out a little more.", "A small blip in the errors is nothing: wait.", "Errors over the red line: press Roll back at once."],
  rootcause: ["ingrid", "Lines show which features each part feeds.", "The red features are the broken ones.", "Tap the one part that feeds exactly those."],
};
const FIRST = {"by": "ravi", "hello": "Training day. You cannot break anything today. I have hidden the big button.", "phases": {"open": "Stand-up. Short. Only the news.", "bugs": "Morning bugs. Send numbers through.", "lull": "After lunch. A small one, slowly.", "rush": "The release. Checks first.", "close": "Green before home. Always."}, "bye": "You left it green. Go home."};
const WELCOME = [["ingrid", "You review other people's changes now, and you bisect. Read slowly. Halve patiently."], ["ravi", "The launch and the root cause are yours. If it is red at night, they ring you."]];
export function init(G) { G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
