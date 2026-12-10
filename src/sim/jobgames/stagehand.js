// stagehand.js — the STAGEHAND (a NEW job: data in src/story/newjobs/_stagehand.js) as its own little game (docs/JOBS_OVERHAUL.md).
//
// DESIGN. The fantasy: Symphony Hall from the wings, in black. Hester: "If they can see you, you are in the wrong place." The plot is never wrong; the job is
// making the stage agree with it, in the dark, on time. The core loop: SET the stage from the plot (every chair where the drawing has one, none where it has
// none), keep the soloist in the FOLLOW SPOT, and STRIKE in the interval (forty seconds: clear everything the next piece does not need, and nothing it does).
// Over a shift: the get-in, the half-hour call, THE CONCERT (one ticket, the cues in order as Hester calls them), the interval, the strike. Tier 2 (Stagehand)
// puts you on the rail with Kasper (hand over hand, alternate, and stop the batten on its mark) and in the dark wings for the quick change (find the bow by
// torch). Tier 3 (Flyman and up) is RESPONSIBILITY: you CALL the show from the book (standby, then go, on the bar) and you draw the plot when the Maestro
// changes his mind about where the brass sits. The thing people remember: "Standby... go", whispered, and two tons of velvet moving because you said so.
//
// GAMES (id, tier): set 1 (toggle chairs until the stage matches the plot), spot 1 (touch where the light should go, keep the soloist in it), strike 1 (tap away
// what the next piece does not need), fly 2 (alternate hands, lock on the mark), change 2 (find three things in the dark with the torch), call 3 (STANDBY in
// the amber, GO on the line), plot 3 (place four sections under the Maestro's notes).
// THE SET PIECE: `concert` (a `run` step, noted 'concert'): tier 1 spot -> strike; tier 2 fly -> spot -> strike; tier 3 call -> fly -> strike.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { shell, frame, walkToStation, man, closing } from './_station_agent_kit.js';

const JOB = 'stagehand', WOODF = '#c99a62', DARK = '#1b1a24', VELVET = '#8a2a36';
const chair = (g, x, y, c) => { K.R(g, x + 2, y, 8, 6, c || '#3a3f4c'); K.R(g, x + 1, y + 6, 10, 3, c || '#3a3f4c'); K.R(g, x + 2, y + 9, 1, 3, K.INK); K.R(g, x + 9, y + 9, 1, 3, K.INK); };

/* ---------------------------------------------------------------- 1. set the stage from the plot ---------------------------------------------------------------- */
function setGame(E, ctx) {
  const C = 5, R = 3, crect = (c, r) => [78 + c * 19, 30 + r * 19, 18, 18], OK = [96, 92, 64, 15], SEC = ['#8a5a3a', '#3b82d6', '#d8a848'];
  E.cap('Hester: "The plot is never wrong." Tap a place to put a chair there or take it away, until the stage is the plot.');
  return shell(E, { n: 2, secs: 16 - 4 * E.d, pause: .9,
    start() { const plot = []; for (let r = 0; r < R; r++) { plot.push([]); for (let c = 0; c < C; c++) plot[r].push(Math.random() < .55 ? 1 : 0); } const st = plot.map(row => row.slice()), cells = K.sample(Array.from({ length: C * R }, (_, i) => i), 3 + Math.round(2 * E.d)); for (const i of cells) st[Math.floor(i / C)][i % C] ^= 1; return { plot, st }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, DARK); K.card(g, 4, 20, 66, 66); K.text(g, 'THE PLOT', 37, 24, K.INK, { align: 'c' }); for (let rr = 0; rr < R; rr++) for (let c = 0; c < C; c++) { K.R(g, 10 + c * 11, 36 + rr * 14, 9, 11, '#f4e9cf'); if (r.plot[rr][c]) K.R(g, 12 + c * 11, 39 + rr * 14, 5, 5, SEC[rr]); } K.text(g, 'AUDIENCE', 37, 79, '#8a8272', { align: 'c' });
      K.R(g, 74, 26, 102, 62, WOODF); K.text(g, 'THE STAGE', 125, 18, '#f4e9cf', { align: 'c' }); for (let rr = 0; rr < R; rr++) for (let c = 0; c < C; c++) { const q = crect(c, rr), bad = S.wait > 0 && r.st[rr][c] !== r.plot[rr][c]; K.R(g, q[0], q[1], q[2], q[3], (c + rr) % 2 ? '#c2925a' : '#b9895a'); K.R(g, q[0] + 7, q[1] + 15, 4, 1, '#ffffff'); K.R(g, q[0] + 8, q[1] + 14, 1, 3, '#ffffff'); if (r.st[rr][c]) chair(g, q[0] + 3, q[1] + 3, SEC[rr]); if (bad) frame(g, q, K.BAD); }
      K.btn(g, OK, 'SET', { col: '#bfe8a8' });
    },
    down(x, y, S) { const r = S.r; for (let rr = 0; rr < R; rr++) for (let c = 0; c < C; c++) if (K.hit(crect(c, rr), x, y)) { r.st[rr][c] ^= 1; return; } if (!K.hit(OK, x, y, 1)) return; let bad = 0; for (let rr = 0; rr < R; rr++) for (let c = 0; c < C; c++) if (r.st[rr][c] !== r.plot[rr][c]) bad++; if (bad) E.cap(bad + ' place' + (bad > 1 ? 's do' : ' does') + ' not match. Hester has already seen.'); S.end(Math.max(0, 1 - .34 * bad), 125, 60); },
    want(S) { const r = S.r; for (let rr = 0; rr < R; rr++) for (let c = 0; c < C; c++) if (r.st[rr][c] !== r.plot[rr][c]) { const q = crect(c, rr); return { type: 'tap', x: q[0] + 9, y: q[1] + 9, ready: true }; } return { type: 'tap', x: OK[0] + 32, y: OK[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- 2. the follow spot ---------------------------------------------------------------- */
function spotGame(E, ctx) {
  const sp = 24 + 16 * E.d;
  E.cap('Keep the soloist in the light. Touch the stage where the spot should go: it follows your finger, a little behind.');
  return shell(E, { n: 1, secs: 14, pause: 1,
    start() { return { sx: 140, tx: 60, lx: 28, aim: 28, good: 0, hold: 0, k: K.irnd(0, 40) }; },
    tick(dt, S) { const r = S.r; r.hold -= dt; if (Math.abs(r.sx - r.tx) < 2) { if (r.hold <= 0) { r.tx = K.irnd(22, 158); r.hold = .5 + Math.random() * 1.2; } } else if (r.hold <= 0) r.sx += Math.sign(r.tx - r.sx) * sp * dt; r.lx += K.clamp(r.aim - r.lx, -130 * dt, 130 * dt); if (Math.abs(r.lx - r.sx) < 13) r.good += dt; },
    timeout(S) { const r = S.r; S.t = S.secs; S.end(K.clamp((r.good / S.secs - .2) / .7) - .001, r.sx, 60); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, DARK); K.R(g, 0, 78, 180, 32, '#3a2a1a'); K.R(g, 0, 0, 14, 80, VELVET); K.R(g, 166, 0, 14, 80, VELVET); for (let x = 2; x < 14; x += 4) { K.R(g, x, 0, 1, 80, '#6a1a26'); K.R(g, 166 + x, 0, 1, 80, '#6a1a26'); }
      g.globalAlpha = .28; for (let i = 0; i < 16; i++) K.R(g, r.lx - 4 - i, 4 + i * 5, 8 + i * 2, 5, '#fff8d0'); g.globalAlpha = 1; K.disc(g, r.lx, 82, 15, '#5a4a2a'); K.disc(g, r.lx, 82, 13, '#8a7a4a');
      const lit = Math.abs(r.lx - r.sx) < 13; man(g, r.sx - 7, 50, r.k, 3, lit ? '#f4f0e8' : '#3a3f4c'); K.R(g, r.sx + 6, 58, 2, 14, lit ? '#c98f62' : '#2a2733'); K.text(g, lit ? 'IN THE LIGHT' : 'IN THE DARK', 90, 98, lit ? '#ffd84a' : '#8a8f99', { align: 'c' }); K.text(g, Math.max(0, Math.ceil(S.t)) + ' S', 160, 6, '#f4e9cf', { align: 'r' });
    },
    down(x, y, S) { S.r.aim = K.clamp(x, 16, 164); }, move(x, y, S) { S.r.aim = K.clamp(x, 16, 164); },
    want(S) { const r = S.r, to = K.clamp(r.sx + (r.hold <= 0 ? Math.sign(r.tx - r.sx) * 6 : 0), 16, 164); return Math.abs(r.aim - to) > 5 ? { type: 'tap', x: to, y: 60, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 3. the strike ---------------------------------------------------------------- */
const KIT = { CHAIR: '#3a3f4c', STAND: '#8a8f99', PIANO: '#2a2733', HARP: '#d8a848', TIMPANI: '#c98f62', PODIUM: '#8a2a36' };
const PIECES = [['PIANO TRIO', { PIANO: 1, CHAIR: 3, STAND: 2 }], ['STRING QUARTET', { CHAIR: 4, STAND: 4 }], ['HARP SOLO', { HARP: 1, CHAIR: 1 }], ['CONCERTO', { PIANO: 1, PODIUM: 1, CHAIR: 4, STAND: 3 }], ['DRUM PIECE', { TIMPANI: 1, PODIUM: 1 }], ['DUET', { CHAIR: 2, STAND: 2 }], ['RECITAL', { PIANO: 1, CHAIR: 1 }], ['HARP AND FLUTE', { HARP: 1, CHAIR: 2, STAND: 1 }]];
function strikeGame(E, ctx) {
  const d0 = ctx.data || {}, irect = j => [5 + (j % 4) * 43, 32 + Math.floor(j / 4) * 26, 41, 24];
  E.cap('The interval. Forty seconds. Tap away everything the next piece does not need, and nothing that it does.');
  return shell(E, { n: 1, secs: 20 - 5 * E.d, pause: 1,
    start() { const P = K.pick(PIECES), items = []; const add = (t, n) => { for (let i = 0; i < n; i++) items.push({ t, off: 0, bad: 0 }); }; for (const t in P[1]) add(t, P[1][t]); const ex = K.shuffle(['CHAIR', 'CHAIR', 'STAND', 'STAND', 'CHAIR', 'STAND', ...['PIANO', 'HARP', 'TIMPANI', 'PODIUM'].filter(t => !P[1][t])]); while (items.length < 11 && ex.length) add(ex.pop(), 1); return { P, items: K.shuffle(items), err: 0 }; },
    tick(dt, S) { for (const it of S.r.items) if (it.bad > 0) it.bad -= dt; },
    timeout(S) { const r = S.r, left = r.items.filter(it => !it.off).length, need = Object.values(r.P[1]).reduce((a, b) => a + b, 0); S.end(.3 * K.clamp(1 - (left - need) / Math.max(1, r.items.length - need)) - .01); },
    draw(g, S) {
      const r = S.r, cnt = t => r.items.filter(it => !it.off && it.t === t).length; K.R(g, 0, 0, 180, 110, DARK); K.card(g, 4, 5, 172, 23); K.text(g, 'NEXT: ' + r.P[0], 8, 8, K.INK); K.text(g, 'KEEP ' + Object.keys(r.P[1]).map(t => r.P[1][t] + ' ' + t + (r.P[1][t] > 1 ? 'S' : '')).join(', ').slice(0, 38), 8, 17, '#234f8a');
      r.items.forEach((it, j) => { const q = irect(j); if (it.off) { K.R(g, q[0], q[1], q[2], q[3], '#2a2733'); return; } K.box(g, q[0], q[1], q[2], q[3], it.bad > 0 ? '#f8b0a8' : WOODF); K.R(g, q[0] + 3, q[1] + 3, 8, 8, KIT[it.t]); K.text(g, it.t.slice(0, 7), q[0] + 13, q[1] + 5, K.INK); const over = cnt(it.t) - (r.P[1][it.t] || 0); K.text(g, over > 0 ? 'TOO MANY' : 'STAYS', q[0] + 3, q[1] + 15, over > 0 ? '#8f1f1b' : '#2f7a2a'); });
    },
    down(x, y, S) { const r = S.r, j = r.items.findIndex((it, i) => !it.off && K.hit(irect(i), x, y)); if (j < 0) return; const it = r.items[j], cnt = r.items.filter(q => !q.off && q.t === it.t).length; if (cnt <= (r.P[1][it.t] || 0)) { r.err++; it.bad = .35; S.buzz(); E.cap('The ' + r.P[0].toLowerCase() + ' needs that ' + it.t.toLowerCase() + '. Hester breathes in, sharply.'); return; }
      it.off = 1; K.spark(S.parts, x, y, K.GOLD, 3); if (r.items.every(q => q.off || r.items.filter(z => !z.off && z.t === q.t).length <= (r.P[1][q.t] || 0))) S.end(Math.max(.2, 1 - .25 * r.err), 90, 60); },
    want(S) { const r = S.r, j = r.items.findIndex(it => !it.off && r.items.filter(z => !z.off && z.t === it.t).length > (r.P[1][it.t] || 0)); if (j < 0) return { ready: false }; const q = irect(j); return { type: 'tap', x: q[0] + 20, y: q[1] + 12, ready: true }; } });
}

/* ---------------------------------------------------------------- 4. the rail: hand over hand ---------------------------------------------------------------- */
function flyGame(E, ctx) {
  const LB = [6, 84, 50, 22], RB = [124, 84, 50, 22], LK = [62, 84, 56, 22], step = .055 + .02 * E.d;
  E.cap('Kasper: "Hand over hand. And when I say stop, you stop like the world ended." Left, right, left. LOCK on the gold mark.');
  return shell(E, { n: 2, secs: 15 - 3 * E.d, pause: .9,
    start() { return { h: .08, mark: .5 + Math.random() * .32, last: -1, err: 0, slip: 0 }; },
    tick(dt, S) { S.r.slip = Math.max(0, S.r.slip - dt); },
    draw(g, S) {
      const r = S.r, y = 8 + r.h * 66, my = 8 + r.mark * 66; K.R(g, 0, 0, 180, 110, DARK); K.R(g, 30, 4, 2, y, '#c2a878'); K.R(g, 148, 4, 2, y, '#c2a878'); K.R(g, 22, y, 136, 4, '#5b5566'); K.R(g, 26, y + 4, 128, 14, VELVET); for (let x = 30; x < 152; x += 8) K.R(g, x, y + 4, 1, 14, '#6a1a26');
      K.R(g, 14, my + 9, 152, 1, K.GOLD); K.text(g, 'TRIM', 4, my + 5, K.GOLD); K.R(g, 168, 4, 3, 76, '#c2a878'); K.R(g, 166, 14 + (r.h * 300) % 20, 7, 3, '#ffffff'); K.R(g, 166, 44 + (r.h * 300) % 20, 7, 3, '#ffffff');
      K.btn(g, LB, 'LEFT', { col: r.last === 0 ? '#d8ccae' : '#f2d470' }); K.btn(g, RB, 'RIGHT', { col: r.last === 1 ? '#d8ccae' : '#f2d470' }); K.btn(g, LK, 'LOCK', { col: Math.abs(r.h - r.mark) <= .035 ? '#bfe8a8' : undefined }); if (r.slip > 0) K.text(g, 'SLIP!', 90, 40, '#ff8a7a', { s: 2, align: 'c' });
    },
    down(x, y, S) { const r = S.r, k = K.hit(LB, x, y, 1) ? 0 : K.hit(RB, x, y, 1) ? 1 : -1; if (k >= 0) { if (k === r.last) { r.err++; r.slip = .4; r.h = Math.max(.05, r.h - .08); S.buzz(); E.cap('Same hand twice: the rope runs back through your glove.'); return; } r.last = k; r.h += step; if (r.h > r.mark + .08) { r.err++; r.h = r.mark - .12; S.buzz(); E.cap('Past the trim. Kasper takes it back up without a word.'); } return; }
      if (!K.hit(LK, x, y, 1)) return; const off = Math.abs(r.h - r.mark); if (off > .06) { r.err++; S.buzz(); E.cap('Not on the mark yet. The gold line.'); return; } S.end(Math.max(.3, (off <= .035 ? 1 : .7) - .2 * r.err), 90, 60); },
    want(S) { const r = S.r; if (Math.abs(r.h - r.mark) <= .03 || r.h + step > r.mark + .035) return { type: 'tap', x: 90, y: 95, ready: true }; const q = r.last === 0 ? RB : LB; return { type: 'tap', x: q[0] + 25, y: 95, ready: true }; } });
}

/* ---------------------------------------------------------------- 5. the quick change: by torch ---------------------------------------------------------------- */
const PROPS = ['BOW', 'TAILCOAT', 'MUSIC', 'BATON', 'MUTE', 'ROSIN', 'GLASSES', 'SHOES', 'BOW TIE', 'REEDS'], WHO = ['THE FIRST CELLIST', 'THE MAESTRO', 'THE SOLOIST', 'THE HARPIST'];
function changeGame(E, ctx) {
  E.cap('The wings are dark on purpose. Touch to point the torch. Find the three things on the list and tap them.');
  return shell(E, { n: 1, secs: 26 - 6 * E.d, pause: 1,
    start() { const it = []; for (const t of K.sample(PROPS, 8)) { let p, n = 0; do { p = { x: K.irnd(22, 158), y: K.irnd(34, 96) }; } while (n++ < 40 && it.some(q => Math.abs(q.x - p.x) < 34 && Math.abs(q.y - p.y) < 16)); it.push(Object.assign(p, { t, got: 0 })); } return { it, need: K.sample(it, 3).map(q => q.t), tx: 90, ty: 60, err: 0, who: K.pick(WHO) }; },
    timeout(S) { const r = S.r; S.end(.3 * r.it.filter(q => q.got).length / 3 - .01); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#0c0b12'); K.disc(g, r.tx, r.ty, 26, '#3a3420'); K.disc(g, r.tx, r.ty, 20, '#5a5030');
      for (const q of r.it) { if (q.got || Math.hypot(q.x - r.tx, q.y - r.ty) > 30) continue; const w = q.t.length * 4 + 5; K.box(g, q.x - w / 2, q.y - 6, w, 12, '#f4e9cf'); K.text(g, q.t, q.x, q.y - 2, K.INK, { align: 'c' }); }
      K.R(g, 0, 0, 180, 24, '#24212c'); K.text(g, r.who + ' NEEDS:', 4, 6, '#ffd84a'); r.need.forEach((t, i) => K.text(g, t, 6 + i * 58, 15, r.it.find(q => q.t === t).got ? '#8fe08a' : '#ffffff'));
    },
    down(x, y, S) { const r = S.r; if (y < 24) return; const q = r.it.find(z => !z.got && Math.abs(z.x - x) < z.t.length * 2 + 5 && Math.abs(z.y - y) < 8 && Math.hypot(z.x - r.tx, z.y - r.ty) <= 30); r.tx = x; r.ty = y; if (!q) return;
      if (!r.need.includes(q.t)) { r.err++; S.buzz(); E.cap('Not the ' + q.t.toLowerCase() + '. Put it back exactly where it was.'); return; } q.got = 1; K.spark(S.parts, x, y, K.GOLD, 4); if (r.need.every(t => r.it.find(z => z.t === t).got)) S.end(Math.max(.3, 1 - .25 * r.err), 90, 60); },
    want(S) { const r = S.r, q = r.it.find(z => !z.got && r.need.includes(z.t)); return q ? { type: 'tap', x: q.x, y: q.y, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 6. call the show ---------------------------------------------------------------- */
const CUES = ['LX 12', 'FLY 3', 'SPOT 1', 'LX 13', 'TABS', 'FLY 4', 'LX 14', 'SPOT 2'];
function callGame(E, ctx) {
  const SB = [6, 86, 80, 20], GO = [94, 86, 80, 20], LX = 44, sp = 22 + 8 * E.d, N = 5;
  E.cap('The book. STANDBY while the cue is in the amber. GO as it crosses the line. Whisper both.');
  return shell(E, { n: 1, secs: 44, pause: 1.1,
    start() { let t = 3; return { cs: K.sample(CUES, N).map(n0 => { const c = { n: n0, t, sb: 0, q: -1 }; t += 3.2 + Math.random() * 1.6 - .8 * E.d; return c; }), sum: 0, bad: 0 }; },
    tick(dt, S) { const r = S.r; for (const c of r.cs) if (c.q < 0 && S.e > c.t + .7) { c.q = 0; S.buzz(); E.cap(c.n + ' never went. The orchestra plays on in the wrong light.'); } if (r.cs.every(c => c.q >= 0)) { S.t = S.secs; S.end(K.clamp(r.sum / N - .08 * r.bad) - .001, LX, 40); } },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, DARK); K.R(g, 4, 22, 172, 44, '#f4e9cf'); for (let k = 0; k < 5; k++) K.R(g, 4, 30 + k * 6, 172, 1, '#8a8272'); for (let x = 172 - ((S.e * sp) % 30); x > 4; x -= 30) K.R(g, x, 30, 1, 25, '#8a8272');
      K.R(g, LX + sp * .7, 22, sp * 1.5, 44, '#f2c23044'); K.R(g, LX, 18, 2, 52, '#d8342e');
      for (const c of r.cs) { const x = LX + (c.t - S.e) * sp; if (x < 0 || x > 178) continue; K.R(g, x, 22, 1, 44, K.INK); K.box(g, x - 14, 8, 29, 11, c.q > 0 ? '#bfe8a8' : c.q === 0 ? '#f8b0a8' : c.sb ? '#f2d470' : '#ffffff'); K.text(g, c.n, x, 11, K.INK, { align: 'c' }); }
      K.btn(g, SB, 'STANDBY', { col: '#f2d470' }); K.btn(g, GO, 'GO', { col: '#bfe8a8' }); K.text(g, r.cs.filter(c => c.q > 0).length + ' OF ' + N, 176, 72, '#f4e9cf', { align: 'r' });
    },
    down(x, y, S) { const r = S.r, c = r.cs.find(q => q.q < 0); if (!c) return; const dt = c.t - S.e; if (K.hit(SB, x, y, 1)) { if (dt <= 2.2 && dt >= .5 && !c.sb) { c.sb = 1; K.spark(S.parts, 46, 96, K.GOLD, 2); } else { r.bad++; S.buzz(); } return; }
      if (!K.hit(GO, x, y, 1)) return; if (dt > .6 || dt < -.7) { r.bad++; S.buzz(); E.cap(dt > 0 ? 'Too early. Kasper did not move. He knows better.' : 'Late.'); return; } c.q = (c.sb ? .4 : 0) + (Math.abs(dt) <= .4 ? .6 : .35);   /* a thumb, not a metronome: four tenths either side of the line is clean */ r.sum += c.q; K.spark(S.parts, LX, 44, K.GOLD, 4); if (!c.sb) E.cap('No standby. It went, but nobody was ready for it.'); },
    want(S) { const r = S.r, c = r.cs.find(q => q.q < 0); if (!c) return { ready: false }; const dt = c.t - S.e; if (!c.sb && dt <= 2 && dt >= .7) return { type: 'tap', x: 46, y: 96, ready: true }; return dt < .25 && dt > -.6 ? { type: 'tap', x: 134, y: 96, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 7. draw the plot ---------------------------------------------------------------- */
const SECS = ['STRINGS', 'WINDS', 'BRASS', 'DRUMS'], SECC = ['#8a5a3a', '#3b82d6', '#d8a848', '#8a2a36'], ZN = ['BACK LEFT', 'BACK RIGHT', 'FRONT LEFT', 'FRONT RIGHT'];
function plotGame(E, ctx) {
  const zrect = z => [10 + (z % 2) * 82, 62 + Math.floor(z / 2) * 30, 78, 27], crect = k => [5 + k * 43, 40, 41, 15], OK = [58, 142, 64, 15];
  E.cap('The Maestro has changed his mind. Tap a section, then where it sits. Meet all three of his notes, then post the plot.');
  return shell(E, { n: 1, secs: 46, pause: 1.2,
    start() { const sol = K.shuffle([0, 1, 2, 3]), at = s => sol.indexOf(s), [a, b, c, d0] = K.shuffle([0, 1, 2, 3]), same = at(c) % 2 === at(d0) % 2;
      const clues = [[SECS[a] + ' AT THE ' + (at(a) < 2 ? 'BACK' : 'FRONT') + '.', p => (p.indexOf(a) < 2) === (at(a) < 2)], [SECS[b] + ' ON THE ' + (at(b) % 2 ? 'RIGHT' : 'LEFT') + '.', p => p.indexOf(b) % 2 === at(b) % 2], [SECS[c] + (same ? ' ON THE SAME SIDE AS ' : ' NOT ON THE SAME SIDE AS ') + SECS[d0] + '.', p => (p.indexOf(c) % 2 === p.indexOf(d0) % 2) === same]];
      return { sol, clues, z: [-1, -1, -1, -1], sel: -1, err: 0 }; },
    timeout(S) { S.end(.15); },
    draw(g, S) {
      const r = S.r, full = r.z.every(v => v >= 0); K.R(g, 0, 0, 180, 160, DARK); K.card(g, 4, 5, 172, 31, '#fff4dc'); r.clues.forEach((c, i) => K.text(g, c[0], 8, 9 + i * 9, full && !c[1](r.z) ? '#8f1f1b' : K.INK));
      SECS.forEach((s, k) => K.btn(g, crect(k), s, { on: r.sel === k, dim: r.z.includes(k), col: SECC[k], ink: '#ffffff' })); K.R(g, 6, 58, 168, 64, WOODF);
      ZN.forEach((n0, z) => { const q = zrect(z), s = r.z[z]; K.box(g, q[0], q[1], q[2], q[3], s >= 0 ? SECC[s] : '#b9895a'); K.text(g, s >= 0 ? SECS[s] : n0, q[0] + 39, q[1] + 11, s >= 0 ? '#ffffff' : '#6a4028', { align: 'c' }); }); K.text(g, 'AUDIENCE', 90, 127, '#8a8f99', { align: 'c' }); K.btn(g, OK, 'POST IT', { col: '#bfe8a8' });
    },
    down(x, y, S) { const r = S.r, k = SECS.findIndex((_, i) => K.hit(crect(i), x, y)); if (k >= 0) { const was = r.z.indexOf(k); if (was >= 0) r.z[was] = -1; r.sel = k; return; } const z = ZN.findIndex((_, i) => K.hit(zrect(i), x, y)); if (z >= 0) { if (r.sel >= 0) { r.z[z] = r.sel; r.sel = -1; } else if (r.z[z] >= 0) r.z[z] = -1; return; }
      if (!K.hit(OK, x, y, 1)) return; const full = r.z.every(v => v >= 0), bad = full ? r.clues.filter(c => !c[1](r.z)).length : 9; if (bad) { r.err++; S.buzz(); E.cap(full ? 'The Maestro reads it. "No, no, no." One of his notes is not met.' : 'Every section needs a place.'); if (r.err >= 3) S.end(.2); return; } S.end(Math.max(.4, 1 - .25 * r.err), 90, 90); },
    want(S) { const r = S.r, z = r.z.findIndex((v, i) => v !== r.sol[i]); if (z < 0) return { type: 'tap', x: 90, y: 149, ready: true }; if (r.sel !== r.sol[z]) { const q = crect(r.sol[z]); return { type: 'tap', x: q[0] + 20, y: q[1] + 7, ready: true }; } const q = zrect(z); return { type: 'tap', x: q[0] + 39, y: q[1] + 13, ready: true }; } });
}

/* ---------------------------------------------------------------- the set piece: the concert ---------------------------------------------------------------- */
async function concert(ctx) {
  const t = ctx.tier, qs = [], list = t >= 3 ? [['call', 'prompt_corner'], ['fly', 'fly_rail'], ['strike', 'stage_chairs']] : t >= 2 ? [['fly', 'fly_rail'], ['spot', 'prompt_corner'], ['strike', 'stage_chairs']] : [['spot', 'prompt_corner'], ['strike', 'stage_chairs']];
  toast('Hester, in the headset: "House lights going. Standby, everybody. And nobody breathes."', 'info', 3200);
  try { for (const [id, tag] of list) { await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data: { show: 1 } }); if (q === null || q === undefined) { toast('The concert goes on: the ticket stays open.', 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(q >= .85 ? 'Nobody in row F knows that you exist. Hester: "Thank you." (That is the ovation.)' : 'It went up, it came down. Hester has notes. Hester always has notes.', q >= .85 ? 'good' : 'info', 3200); return q;
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Runner', does: 'Set the stage from the plot, run the follow spot, strike in the interval', tease: [
      { who: 'kasper', text: 'That is the rail. Do not touch the rail. One day you will touch the rail. Not today.' }, { who: 'hester', text: 'The wings are dark on purpose. A Stagehand can find a bow in them by torch. You will learn where things live.' },
      { who: 'hester', text: 'Somebody says "go" and the whole building moves. Tonight that is me. Listen to how quietly.' }, { who: 'teodor', text: 'I may move the brass next season. Somebody will have to draw it. Not me! I cannot draw.' }] },
    { name: 'Stagehand', welcome: { by: "kasper", text: "Stagehand. You work the rail with me, and the quick change. Hand over hand. When I say stop, you stop." }, does: 'The fly rail (hand over hand, lock on the mark) and the quick change in the dark wings', tease: [
      { who: 'hester', text: 'The book. Four hundred cues. A Flyman can call it when I am ill. I am never ill. Read it anyway.' }, { who: 'teodor', text: 'I have had an idea about the drums. It affects everybody. Somebody clever must make a plot of it.' },
      { who: 'kasper', text: 'When you call it, say standby like you mean wait. Then go like you mean now.' }] },
    { name: 'Flyman', welcome: { by: "hester", text: "Flyman. You call the show from the book and you draw the plot. Standby in the amber. Go on the line." }, does: 'Call the show from the book, and draw the plot when the Maestro changes his mind' }],
  tasks: [
    { id: 'the_concert', name: 'Work the Concert', station: 'prompt_corner', minutes: 14, anim: 'work', bonus: 3, tier: 1, countsAs: 3 },
    { id: 'strike', name: 'Strike for the Next Piece', station: 'stage_chairs', minutes: 4, anim: 'carry', bonus: 1, tier: 1 },
    { id: 'quick_change', name: 'The Quick Change', station: 'prompt_corner', minutes: 3, anim: 'work', bonus: 1, tier: 2 },
    { id: 'draw_plot', name: 'Draw the Plot', station: 'podium', minutes: 5, anim: 'read', bonus: 1.5, tier: 3 }],
  sets: { concert: 'The Concert' },
  firstDay: { by: "hester", hello: "First day. Blacks on. Kasper shows you the wings. I show you the plot. Nobody in the house must ever know you exist.",
    phases: { open: "The get-in. Chairs and stands, to the plot.", build: "The half. Thirty-five minutes. Everything on its mark.", rush: "The concert. Follow spot. Do not breathe loudly.", lull: "The interval. Strike what the next piece does not need.", close: "The strike. Everything back where it lives." }, bye: "They clapped. Not for us. That is how you know it went well." },
  games: {
    set: { teach: { by: "hester", lines: ["The plot on the left shows where chairs go.", "Tap a place on the stage to add or take a chair.", "When stage and plot match, tap SET."] }, title: 'Set the Stage', hint: 'Tap places on the stage until the chairs match the plot. Then SET.', tier: 1, make: setGame },
    spot: { teach: { by: "kasper", lines: ["Touch the stage where the light should be.", "It follows your finger, a little behind.", "Keep the soloist inside it. Lead them a little."] }, title: 'The Follow Spot', hint: 'Touch where the light should go. Keep the soloist in it.', tier: 1, make: spotGame },
    strike: { teach: { by: "hester", lines: ["The card says what the next piece needs.", "Tap away everything that is not on it.", "Never the things it does need. Forty seconds."] }, title: 'The Strike', hint: 'Tap away what the next piece does not need. Keep what it does.', tier: 1, make: strikeGame },
    fly: { teach: { by: "kasper", lines: ["Tap LEFT, then RIGHT, in turn. Hand over hand.", "The piece comes down toward the gold mark.", "On the mark: LOCK. Stop like the world ended."] }, title: 'The Rail', hint: 'Tap LEFT and RIGHT in turn to lower it. LOCK on the gold mark.', tier: 2, make: flyGame },
    change: { teach: { by: "hester", lines: ["The wings are dark. Touch to point the torch.", "Find the three things on the list. Tap each.", "Only those three. The soloist is waiting."] }, title: 'The Quick Change', hint: 'Touch to point the torch. Tap the three things on the list.', tier: 2, make: changeGame },
    call: { teach: { by: "hester", lines: ["A cue travels toward the red line.", "While it is in the amber: STANDBY.", "As it crosses the line: GO. Whisper both."] }, title: 'Call the Show', hint: 'STANDBY while the cue is in the amber. GO as it crosses the red line.', tier: 3, make: callGame, verdicts: ['The wrong light', 'It went, roughly', 'A clean show', 'Standby... go. Perfect.'] },
    plot: { teach: { by: "hester", lines: ["The Maestro has three notes. Read them all.", "Tap a section, then where it sits.", "All three notes met: post the plot."] }, title: 'Draw the Plot', hint: 'Tap a section, then its place on the stage. Meet all three notes.', tier: 3, tall: true, make: plotGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game, any: 1 }, so))] }) }, o);
    const fill = { id: 'fill', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1); return n % 3 === 0 ? { title: 'The piano wants moving', steps: [s('tape_marks'), s('move_piano')] } : n % 3 === 1 ? { title: 'A rehearsal set', steps: [s('set_stage', { game: 'set' })] } : { title: 'Focus the follow spot', steps: [s('follow_spot', { game: 'spot' })] }; } };
    return [
      { id: 'open', name: 'The get-in', share: .14, say: 'Hester: "You are in black. Good. From now on you are furniture that moves itself."', must: [one('set', 'set_stage', 'set', 'Set the stage from the plot'), one('focus', 'follow_spot', 'spot', 'Focus the follow spot on the soloist')] },
      { id: 'build', name: 'The half', share: .22, say: 'Hester: "This is your half-hour call. Thirty minutes. Black socks. I checked."', stream: [
        t >= 2 ? one('bow', 'quick_change', 'change', 'Somebody cannot find their bow', { every: [300, 300], first: 3, limit: 1 }) : one('reset', 'set_stage', 'set', 'The Maestro wants two more chairs', { every: [300, 300], first: 3, limit: 1 }), one('plot', 'draw_plot', 'plot', 'The Maestro has had an idea', { tier: 3, every: [300, 300], first: 28, limit: 1 }), fill] },
      { id: 'rush', name: 'The concert', share: .28, say: 'Hester: "Standby. That means stop breathing and listen."', stream: [
        { id: 'concert', every: [300, 300], first: 3, limit: 1, make: () => ({ title: 'The concert', steps: [s('the_concert', { run: concert, as: 'concert' })] }) }, one('rail', 'fly_cue', 'fly', 'Kasper wants you on the rail', { tier: 2, every: [300, 300], first: 70, limit: 1 }), fill] },
      { id: 'lull', name: 'The interval', share: .16, say: 'Hester: "Forty seconds for the change. I have a stopwatch. I also have a memory."', stream: [
        one('change', 'strike', 'strike', 'The interval change', { every: [300, 300], first: 2, limit: 1 }), one('spot2', 'follow_spot', 'spot', 'The second half: the soloist again', { every: [300, 300], first: 30, limit: 1 }), fill] },
      { id: 'close', name: 'The strike', share: .2, say: 'Kasper: "Thirty years. Dropped nothing. Nearly dropped a swan once. Nearly."', must: [
        one('strike', 'strike', 'strike', 'Strike the stage'), t >= 3 ? one('book', 'call_show', 'call', 'Run the cues for tomorrow') : t >= 2 ? one('lastfly', 'fly_cue', 'fly', 'Fly the tabs in for the night') : one('morning', 'set_stage', 'set', 'Set for the morning rehearsal')], stream: [fill] }];
  },
  goals: [
    { id: 'concert', text: 'The concert: 2 stars or better', bonus: 6, test: q => q.count('concert') > 0 && q.min('concert') >= .55 },
    { id: 'plot', text: 'Every set exactly as the plot', bonus: 4, test: q => q.count('set') > 0 && q.min('set') >= .95 },
    { id: 'light', text: 'The soloist never left in the dark', bonus: 4, test: q => q.count('spot') > 0 && q.min('spot') >= .8 },
    { id: 'forty', text: 'A clean strike, nothing needed taken', bonus: 3, test: q => q.count('strike') > 0 && q.min('strike') >= .95 },
    { id: 'lists', text: 'Get-in and strike both done', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'rail', tier: 2, text: 'On the mark, no slips', bonus: 4, test: q => q.count('fly') > 0 && q.min('fly') >= .95 },
    { id: 'book', tier: 3, text: 'Every cue called: standby, then go', bonus: 5, test: q => q.count('call') > 0 && q.min('call') >= .85 }],
  pace: 3,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  set: ["Hester: \"On the marks. Good.\"", "Hester: \"The marks are there for a reason.\""],
  spot: ["The light never left her. Hester nods in the dark.", "Hester: \"You lost her at the turn.\""],
  strike: ["Stage clear, everything where it lives.", "Kasper: \"That goes in the other wing.\""],
  fly: ["Hester: \"In on the count, and silent.\"", "Hester: \"Late on the rail. The house saw it.\""],
  change: ["Out the other side dressed, with seconds to spare.", "Kasper: \"She went on with one glove.\""],
  call: ["Hester: \"Every cue on the word. That was a show.\"", "Hester: \"Late cues. The word is GO.\""],
  plot: ["Hester: \"A plot I can read. Pin it up.\"", "Hester: \"That is not where the piano goes.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
