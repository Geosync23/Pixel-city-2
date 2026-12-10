// observatory_guide.js — the OBSERVATORY GUIDE as its own little game (docs/JOBS_OVERHAUL.md). Worker C, round 2.
//
// DESIGN. The fantasy: a hill above the bay at night, a red flashlight, and strangers who came to see one thing. You never promise the sky; you find it for them.
// Core loop: lead people across the dark terrace by red light (they follow the spot of your torch, around the tripods, to a deckchair), star-hop to what they
// asked for (pan a real star field by Dr. Halvorsen's clues: from the bright star, to the triangle, to the faint smudge), and bring it to focus by eye (turn the
// wheel until the blur becomes Saturn). Over a shift dusk is the set-up, first dark fills the terrace, the eight o'clock show is the rush, and the small hours
// belong to the Great Telescope. Clear nights send people to the roof; cloudy ones send them into the dome. Tier 2 (Sky guide) gives you the show itself
// (the cue board: fire the stars, the moon, the meteors exactly as Stella's narration reaches them, and never the sunrise early) and the Great Telescope
// (hold the dome slit on a star that keeps drifting). Tier 3 (Presenter) is responsibility: tonight's programme (put a target in every slot while it is
// above the horizon, the faint ones only after moonset, and the one Mr. Achebe asked for) and the estimate in the log (the variable star against two
// comparison stars, to a tenth, looking slightly to one side). The set piece people remember: the show. A dark dome, Stella's voice, and your hand on sunrise.
import { K } from '../_jobkit.js';
import { rounds, tick, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const BRIGHT = ['VEGA', 'DENEB', 'ALTAIR', 'CAPELLA', 'ARCTURUS', 'SIRIUS', 'POLARIS', 'RIGEL'];
const SHAPES = { TRIANGLE: [[0, -8], [-8, 6], [8, 6]], 'LETTER W': [[-12, -5], [-6, 5], [0, -3], [6, 5], [12, -5]], SQUARE: [[-7, -7], [7, -7], [7, 7], [-7, 7]], 'ROW OF THREE': [[-11, 4], [0, 0], [11, -4]],
  CROSS: [[0, -10], [0, 0], [0, 10], [-8, 0], [8, 0]], KITE: [[0, -11], [-6, -2], [6, -2], [0, 9]], ARC: [[-12, 5], [-7, -2], [0, -5], [7, -2], [12, 5]], 'CLOSE PAIR': [[-3, 0], [3, 1]] };
const TARGETS = [['SATURN', 'saturn'], ['JUPITER', 'jupiter'], ['THE MOON', 'moon'], ['THE PLEIADES', 'cluster'], ['THE RING NEBULA', 'ring'], ['ALBIREO', 'double'], ['ANDROMEDA', 'smudge'], ['EZRA\'S COMET', 'comet']];
const DIRS = { '0,-1': 'UP', '0,1': 'DOWN', '-1,0': 'LEFT', '1,0': 'RIGHT', '-1,-1': 'UP AND LEFT', '1,-1': 'UP AND RIGHT', '-1,1': 'DOWN AND LEFT', '1,1': 'DOWN AND RIGHT' };
const CUES = { STARS: ['LIE BACK. HERE COME THE', 'ONE BY ONE THEY ARRIVE: THE'], MOON: ['AND OVER THE BAY RISES THE', 'LOOK EAST. HERE IS THE'], PLANETS: ['THE WANDERERS. WE CALL THEM', 'NOT STARS AT ALL. THESE ARE'],
  METEORS: ['MAKE A WISH. HERE COME THE', 'QUICK, LOOK UP FOR THE'], 'MILKY WAY': ['THAT RIVER OF LIGHT IS THE', 'OUR OWN GALAXY, THE'], SUNRISE: ['AND AT LAST, GENTLY, THE'] };
const CUEK = Object.keys(CUES);
const NIGHT = [['SATURN', 0], ['JUPITER', 0], ['MARS', 0], ['ALBIREO', 0], ['VEGA', 0], ['RING NEBULA', 1], ['ANDROMEDA', 1], ['ORION NEBULA', 1], ['HERCULES CL.', 1], ['EZRA\'S SMUDGE', 1]];
const SPIRAL = (() => { const a = []; for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) a.push([x, y, x * x + y * y + (Math.atan2(y, x) + 4) * .01]); return a.sort((p, q) => p[2] - q[2]); })();
const wx = G => { try { return String(G.weather.current().kind); } catch (e) { return 'clear'; } };

function obj(g, kind, x, y) {
  if (kind === 'saturn') { K.disc(g, x, y, 6, '#e8cf96'); K.line(g, x - 12, y + 3, x + 12, y - 3, '#c8a868', 2); R(g, x - 5, y - 1, 10, 1, '#c8a868'); }
  else if (kind === 'jupiter') { K.disc(g, x, y, 8, '#e8cfa8'); R(g, x - 7, y - 3, 14, 2, '#b0703a'); R(g, x - 7, y + 2, 14, 2, '#b0703a'); R(g, x - 16, y, 2, 2, '#fff'); R(g, x + 13, y - 1, 2, 2, '#fff'); R(g, x + 19, y, 2, 2, '#fff'); }
  else if (kind === 'moon') { K.disc(g, x, y, 15, '#e8e4d8'); K.disc(g, x - 5, y - 4, 3, '#b8b4a8'); K.disc(g, x + 6, y + 3, 4, '#b8b4a8'); K.disc(g, x - 2, y + 8, 2, '#b8b4a8'); }
  else if (kind === 'cluster') { [[0, 0], [-6, -3], [5, -5], [8, 2], [-3, 6], [2, 8], [-9, 4]].forEach(p => R(g, x + p[0] - 1, y + p[1] - 1, 3, 3, '#cfe0ff')); }
  else if (kind === 'ring') { K.ring(g, x, y, 6, '#a8e0d8', 2); K.ring(g, x, y, 4, '#e0a0b8', 1); }
  else if (kind === 'double') { K.disc(g, x - 3, y, 3, '#f2c230'); K.disc(g, x + 5, y - 2, 2, '#7ab8e8'); }
  else if (kind === 'smudge') { for (let k = -3; k <= 3; k++) R(g, x + k * 3 - 2, y - k - 1 - (3 - Math.abs(k)), 5, 3 + (3 - Math.abs(k)) * 2, '#c8c8e0'); }
  else { K.disc(g, x, y, 3, '#fff'); K.line(g, x, y, x - 14, y - 7, '#a8dcf0', 2); K.line(g, x, y, x - 12, y - 2, '#a8dcf0', 1); }
}
const starry = (g, seed, x0, y0, w, h, n, ox = 0, oy = 0) => { for (let k = 0; k < n; k++) { const x = ((seed + k * 97) * 131 % 997) / 997 * w, y = ((seed + k * 61) * 173 % 991) / 991 * h; R(g, x0 + (x - ox + w * 8) % w, y0 + (y - oy + h * 8) % h, 1, 1, k % 5 ? '#8a94c0' : '#fff'); } };

/* ---------- 1. by red light: lead them to a deckchair ---------- */
function torch(E, ctx) {
  const lv = ctx.level, COLS = [56, 98, 138], chairs = K.shuffle([20, 44, 68, 92]), seated = [], seed = K.irnd(1, 4000);
  E.cap('Drag the red light. They follow it if it stays close. Walk them round the tripods to the lit chair.');
  return rounds(E, { n: 3, time: 13, by: 8,
    make(i) {
      const T3 = COLS.map(x => [x, K.irnd(22, 96)]); if (lv >= 3) T3.push([K.pick(COLS), K.irnd(22, 96)]); const v = { x: 12, y: K.irnd(30, 90) }, ch = [166, chairs[i]];
      const P = []; let y = v.y; COLS.forEach(cx => { const tr = T3.filter(t => t[0] === cx), safe = q => tr.every(t => Math.abs(t[1] - q) > 17); if (!safe(y)) { const c = []; for (let q = 16; q <= 102; q += 2) if (safe(q)) c.push(q); y = c.sort((a, b) => Math.abs(a - y) + Math.abs(a - ch[1]) * .3 - Math.abs(b - y) - Math.abs(b - ch[1]) * .3)[0]; } P.push([cx, y]); }); P.push(ch);
      return { T3, v, ch, P, spot: [v.x + 10, v.y], on: false, stum: 0, cool: 0, lost: false, face: seed + i * 71 };
    },
    update(r, dt, S) {
      r.cool = Math.max(0, r.cool - dt); const v = r.v, d = Math.hypot(r.spot[0] - v.x, r.spot[1] - v.y); r.lost = d > 36; if (!r.lost && d > 1.5) { const s = Math.min(d, 44 * dt); v.x += (r.spot[0] - v.x) / d * s; v.y += (r.spot[1] - v.y) / d * s; }
      for (const t of r.T3) { const q = Math.hypot(t[0] - v.x, t[1] - v.y); if (q < 9) { v.x += (v.x - t[0]) / (q || 1) * 5; v.y += (v.y - t[1]) / (q || 1) * 5; if (r.cool <= 0) { r.stum++; r.cool = 1; S.spark(v.x, v.y, false); } } }
      if (Math.hypot(r.ch[0] - v.x, r.ch[1] - v.y) < 8) { seated.push([r.ch[1], r.face]); S.spark(r.ch[0], r.ch[1], true); S.end(Math.max(.3, 1 - .3 * r.stum), r.stum ? 'SEATED. ONE BARKED SHIN.' : K.pick(['SEATED. EYES ARRIVING.', 'NOT ONE WHITE LIGHT', '"OH. THERE ARE SO MANY."'])); }
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#14142c'); starry(g, seed, 0, 8, 180, 102, 26); for (let y = 30; y < 110; y += 26) R(g, 0, y, 180, 1, '#1e1e3c'); R(g, 0, 8, 5, 102, '#2a2a48'); T(g, 'DOOR', 8, 12, '#5a5a80');
      [20, 44, 68, 92].forEach(y => { const mine = y === r.ch[1], st = seated.find(q => q[0] === y); R(g, 158, y - 5, 16, 11, mine ? '#7a2a2a' : '#2e2e50'); R(g, 160, y - 3, 12, 7, mine ? '#c04a3a' : '#3a3a60'); if (st) K.face(g, 160, y - 7, st[1], 1); if (mine && Math.floor(S.age * 3) % 2) K.ring(g, 166, y, 10, '#c04a3a', 1); });
      for (const t of r.T3) { K.line(g, t[0], t[1], t[0] - 6, t[1] + 6, '#5a5a80', 1); K.line(g, t[0], t[1], t[0] + 6, t[1] + 6, '#5a5a80', 1); K.line(g, t[0], t[1], t[0], t[1] - 7, '#5a5a80', 1); K.disc(g, t[0], t[1], 3, '#8a8ab0'); R(g, t[0] - 1, t[1] - 5, 6, 3, '#8a8ab0'); }
      g.globalAlpha = .28; K.disc(g, r.spot[0], r.spot[1], 12, '#e0402a'); g.globalAlpha = .5; K.disc(g, r.spot[0], r.spot[1], 6, '#ff5a3a'); g.globalAlpha = 1; K.disc(g, r.spot[0], r.spot[1], 2, '#ffb0a0');
      K.face(g, r.v.x - 6, r.v.y - 8, r.face, r.cool > .5 ? -1 : 0); if (r.lost) T(g, '?', r.v.x + 6, r.v.y - 14, '#ffb0a0'); if (r.cool > .4) T(g, 'OW', r.v.x - 4, r.v.y - 16, BAD);
    },
    down(r, x, y) { r.on = true; r.spot = [K.clamp(x, 6, 174), K.clamp(y, 12, 104)]; },
    move(r, x, y) { if (r.on) r.spot = [K.clamp(x, 6, 174), K.clamp(y, 12, 104)]; },
    up(r) { r.on = false; },
    want(r) {
      if (r.on) return { ready: false }; const v = r.v, P = r.P.filter(p => p[0] > v.x + 3 || p === r.ch), nx = P[0] || r.ch, d = Math.hypot(nx[0] - v.x, nx[1] - v.y), f = Math.min(1, 24 / (d || 1)), tx = v.x + (nx[0] - v.x) * f, ty = v.y + (nx[1] - v.y) * f;
      return { type: 'drag', x: r.spot[0], y: r.spot[1], tx, ty, ready: Math.hypot(r.spot[0] - v.x, r.spot[1] - v.y) < 7 || r.lost };
    },
  });
}

/* ---------- 2. star-hop: from the bright star, by the clues, to the target ---------- */
function hop(E, ctx) {
  const lv = ctx.level, WW = 360, WH = 198, VH = 100, tg = (ctx.data && TARGETS.find(t => t[0] === ctx.data.target)) || K.pick(TARGETS), seed = K.irnd(1, 4000), len = lv >= 2 ? 3 : 2;
  const cc = c => [(c % 4) * 90 + 45, Math.floor(c / 4) * 66 + 33];
  return rounds(E, { n: 1, time: 36, by: 96, pause: 1.3,
    make() {
      let chain; do { chain = [K.irnd(0, 11)]; for (let k = 0; k < len && chain.length <= k + 1; k++) { const c = chain[k], nb = []; for (let q = 0; q < 12; q++) if (!chain.includes(q) && Math.abs((q % 4) - (c % 4)) <= 1 && Math.abs(Math.floor(q / 4) - Math.floor(c / 4)) <= 1) nb.push(q); if (nb.length) chain.push(K.pick(nb)); } } while (chain.length < len + 1);
      const names = K.shuffle(Object.keys(SHAPES)), N = [], jit = c => { const p = cc(c); return [p[0] + K.irnd(-14, 14), p[1] + K.irnd(-8, 8)]; };
      chain.forEach((c, k) => { const p = jit(c); N.push(k === 0 ? { kind: 'star', name: K.pick(BRIGHT), x: p[0], y: p[1] } : k === len ? { kind: 'target', x: p[0], y: p[1] } : { kind: 'shape', name: names.pop(), x: p[0], y: p[1] }); });
      const decoy = []; for (let c = 0; c < 12; c++) if (!chain.includes(c) && names.length && Math.random() < .8) { const p = jit(c); decoy.push({ kind: 'shape', name: names.pop(), x: p[0], y: p[1] }); }
      if (lv >= 3 && len > 1) { const far = [...Array(12).keys()].filter(c => !chain.includes(c) && (Math.abs((c % 4) - (chain[0] % 4)) > 1 || Math.abs(Math.floor(c / 4) - Math.floor(chain[0] / 4)) > 1) && !decoy.some(d => Math.hypot(d.x - cc(c)[0], d.y - cc(c)[1]) < 30)); if (far.length) { const p = jit(K.pick(far)); decoy.push({ kind: 'shape', name: N[1].name, x: p[0], y: p[1] }); } }
      const dir = k => DIRS[Math.sign((chain[k] % 4) - (chain[k - 1] % 4)) + ',' + Math.sign(Math.floor(chain[k] / 4) - Math.floor(chain[k - 1] / 4))];
      const clues = N.slice(1).map((n, k) => (n.kind === 'target' ? 'NOW ' + dir(k + 1) + ': A FAINT SMUDGE. TAP IT.' : (k === 0 ? 'FROM ' + N[0].name + ' GO ' : 'THEN ') + dir(k + 1) + ' TO THE ' + n.name));
      const r = { N, decoy, clues, at: 0, cam: [K.clamp(N[0].x - 90, 0, WW - 180), K.clamp(N[0].y - 50, -18, WH - VH)], drag: null, err: 0, bz: 0, met: { t0: K.rnd(4, 9), x: K.irnd(40, 320), y: K.irnd(20, 120) }, saw: false }; E.cap('Finding ' + tg[0] + '. ' + clues[0]); return r;
    },
    update(r, dt) { r.bz = Math.max(0, r.bz - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#0c1028'); const cx = r.cam[0], cy = r.cam[1] - 9; starry(g, seed, 0, 9, 180, 100, 60, cx * .9, cy * .9);
      const node = (n, hi) => { const x = n.x - cx, y = n.y - cy; if (x < -30 || x > 210) return;
        if (n.kind === 'star') { K.disc(g, x, y, 3, '#fff'); R(g, x - 6, y, 13, 1, '#cfe0ff'); R(g, x, y - 6, 1, 13, '#cfe0ff'); T(g, n.name, x, y + 9, '#ffd84a', { align: 'c' }); }
        else if (n.kind === 'target') { if (S.fb > 0 && S.ok) obj(g, tg[1], x, y); else { g.globalAlpha = .55; K.disc(g, x, y, 2, '#c8c8e0'); R(g, x - 3, y - 1, 7, 2, '#8a94c0'); g.globalAlpha = 1; } }
        else { const P = SHAPES[n.name]; for (let k = 1; k < P.length; k++) K.line(g, x + P[k - 1][0], y + P[k - 1][1], x + P[k][0], y + P[k][1], hi ? '#c9962f' : '#2c3868', 1); P.forEach(p => R(g, x + p[0] - 1, y + p[1] - 1, 3, 3, hi ? '#ffd84a' : '#e0e8ff')); } };
      r.decoy.forEach(n => node(n, false)); for (let k = 1; k <= r.at; k++) K.line(g, r.N[k - 1].x - cx, r.N[k - 1].y - cy, r.N[k].x - cx, r.N[k].y - cy, '#c9962f', 1); r.N.forEach((n, k) => node(n, k <= r.at && k > 0));
      const m = r.met, mt = S.age - m.t0; if (mt > 0 && mt < 1.1 && !r.saw) { const x = m.x - cx + mt * 70, y = m.y - cy + mt * 30; K.line(g, x, y, x - 14, y - 6, '#fff', 1); R(g, x, y, 2, 2, '#fff'); }
      const cl = K.wrap(r.clues[Math.min(r.at, r.clues.length - 1)], 30); R(g, 0, 8, 180, cl.length * 7 + 3, '#000000aa'); cl.forEach((l, k) => T(g, l, 90, 11 + k * 7, r.bz > 0 ? '#ff8a7a' : '#fff', { align: 'c' }));
      T(g, 'DRAG TO PAN', 174, 102, '#5a6498', { align: 'r' });
    },
    down(r, x, y) { r.drag = { x, y, c: r.cam.slice(), mv: 0 }; },
    move(r, x, y) { const d = r.drag; if (!d) return; d.mv = Math.max(d.mv, Math.hypot(x - d.x, y - d.y)); r.cam = [K.clamp(d.c[0] - (x - d.x), 0, WW - 180), K.clamp(d.c[1] - (y - d.y), -18, WH - VH)]; },
    up(r, x, y, S) {
      const d = r.drag; r.drag = null; if (!d || d.mv >= 4) return; const X = x + r.cam[0], Y = y + r.cam[1] - 9, m = r.met, mt = S.age - m.t0;
      if (!r.saw && mt > 0 && mt < 1.2 && Math.hypot(m.x + mt * 70 - X, m.y + mt * 30 - Y) < 18) { r.saw = true; S.spark(x, y, true); E.cap('A shooting star! Everybody saw it. ' + r.clues[r.at]); return; }
      const nx = r.N[r.at + 1], hit = n => Math.hypot(n.x - X, n.y - Y) < 17;
      if (hit(nx)) { r.at++; S.spark(x, y, true); if (nx.kind === 'target') S.end(Math.min(1, Math.max(.3, 1 - .25 * r.err) + (r.saw ? .05 : 0)), r.err ? tg[0] + '. FOUND, IN THE END.' : K.pick([tg[0] + '. THERE.', 'THEY SAY NOTHING FOR A WHILE', '"IS THAT REALLY IT?" IT IS.'])); else E.cap('Finding ' + tg[0] + '. ' + r.clues[r.at]); return; }
      if (r.decoy.some(hit) || r.N.some((n, k) => k > r.at + 1 && hit(n))) { r.err++; r.bz = .5; S.spark(x, y, false); }
    },
    want(r) { if (r.drag) return { ready: false }; const n = r.N[r.at + 1], sx = n.x - r.cam[0], sy = n.y - r.cam[1] + 9; if (sx > 22 && sx < 158 && sy > 32 && sy < 98) return { type: 'tap', x: sx, y: sy, ready: true }; return { type: 'drag', x: 90, y: 64, tx: K.clamp(90 - (sx - 90), 8, 172), ty: K.clamp(64 - (sy - 64), 14, 104), ready: true }; },
  });
}

/* ---------- 3. focus: turn the wheel until it is sharp ---------- */
function focus(E, ctx) {
  const lv = ctx.level, first = ctx.data && TARGETS.find(t => t[0] === ctx.data.target), deck = K.sample(TARGETS.filter(t => t !== first), 2), GO = [112, 88, 62, 18], WY = 14, WHT = 68;
  if (first) deck[0] = first;
  E.cap('Drag the focus wheel up or down until the picture is sharp. Then tap There.');
  return rounds(E, { n: 2, time: 13, by: 8,
    make(i) { const f0 = K.rnd(.2, .8); let f; do { f = K.rnd(.05, .95); } while (Math.abs(f - f0) < .3); return { t: deck[i], f0, f, drag: null }; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#1a1a2e'); K.disc(g, 58, 59, 46, '#3a3a50'); K.disc(g, 58, 59, 42, '#05060f'); const b = Math.abs(r.f - r.f0) * 46, sh = lv >= 3 ? Math.sin(S.age * 9) * .8 : 0, x = 58 + sh, y = 59 + (lv >= 3 ? Math.cos(S.age * 7) * .6 : 0);
      if (b < 1.2) obj(g, r.t[1], x, y); else { g.globalAlpha = K.clamp(.42 - b * .012, .1, .4); for (let k = 0; k < 8; k++) obj(g, r.t[1], x + Math.cos(k * .785) * b, y + Math.sin(k * .785) * b); g.globalAlpha = 1; }
      T(g, r.t[0], 58, 12, '#8a94c0', { align: 'c' });
      box(g, 128, WY, 30, WHT, '#5b5566'); for (let k = 0; k < 9; k++) { const yy = WY + 2 + ((k * 8 + r.f * 200) % (WHT - 4)); R(g, 130, yy, 26, 2, '#8a8f99'); } R(g, 128, WY, 30, 3, INK); R(g, 128, WY + WHT - 3, 30, 3, INK);
      T(g, '^', 166, 36, '#8a94c0'); T(g, 'V', 166, 56, '#8a94c0'); K.btn(g, GO, 'THERE', { col: '#ffd84a' });
    },
    down(r, x, y, S) {
      if (K.hit(GO, x, y, 2)) { const d = Math.abs(r.f - r.f0), q = d < .03 ? 1 : d < .07 ? .7 : d < .14 ? .35 : 0; S.spark(58, 59, q >= .7); S.end(q, q >= 1 ? K.pick(['SHARP. THEY GASP.', 'THERE. LOOK.', '"NEVER PROMISE THE SKY." BUT: THERE.']) : q >= .7 ? 'NEARLY SHARP' : 'STILL A BLUR'); return; }
      if (x > 100 && y < 86) r.drag = y;
    },
    move(r, x, y) { if (r.drag === null) return; r.f = K.clamp(r.f - (y - r.drag) / 90, 0, 1); r.drag = y; },
    up(r) { r.drag = null; },
    want(r) { return Math.abs(r.f - r.f0) > .012 ? { type: 'drag', x: 143, y: 48, tx: 143, ty: K.clamp(48 + (r.f - r.f0) * 90, 16, 80), ready: r.drag === null } : { type: 'tap', x: GO[0] + 31, y: GO[1] + 9, ready: true }; },
  });
}

/* ---------- 4. the show: the cue board (tier 2, the set piece) ---------- */
function cues(E, ctx) {
  const N = ctx.level >= 4 ? 8 : 7, lead = K.lerp(2.3, 1.5, E.d), win = K.lerp(1.15, .8, E.d), seq = [], seed = K.irnd(1, 4000);
  for (let k = 0; k < N - 1; k++) { let c; do { c = K.pick(CUEK.slice(0, 5)); } while (c === seq[k - 1]); seq.push(c); } seq.push('SUNRISE');
  const SG = seq.map((c, k) => ({ c, say: K.pick(CUES[c]), t0: 1 + k * (lead + win), q: null })), BT = k => [4 + (k % 3) * 58, 70 + Math.floor(k / 3) * 19, 56, 17];
  E.cap('Stella talks. When the gold word comes, press that cue. Not before. Never the wrong one.');
  return rounds(E, { n: 1, time: 1 + N * (lead + win) + 1.2, steady: true, by: 30, pause: 1.4,
    make() { return { on: {}, note: '', nt: 0, fl: -1, ft: 0 }; },
    cur: S => SG.find(s => S.age < s.t0 + lead + win) || null,
    update(r, dt, S) {
      r.nt = Math.max(0, r.nt - dt); r.ft = Math.max(0, r.ft - dt); for (const s of SG) if (s.q === null && S.age >= s.t0 + lead + win) { s.q = 0; r.note = 'MISSED: ' + s.c; r.nt = 1; }
      if (S.age >= SG[N - 1].t0 + lead + win + .3 || SG.every(s => s.q !== null) && r.nt <= .2) { const q = SG.reduce((a, s) => a + (s.q || 0), 0) / N; S.end(q, q >= .95 ? 'A PERFECT SHOW. STELLA BOWS.' : q >= .6 ? 'THE SHOW WENT ON' : 'STELLA IMPROVISED A GREAT DEAL'); }
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#16162a'); K.disc(g, 90, 62, 60, '#0a0a1c'); R(g, 0, 44, 180, 66, '#16162a'); if (r.on.SUNRISE) { g.globalAlpha = .5; R(g, 30, 36, 120, 8, '#f08a50'); R(g, 44, 30, 92, 6, '#f2c230'); g.globalAlpha = 1; }
      if (r.on.STARS) starry(g, seed, 34, 10, 112, 32, 30); if (r.on['MILKY WAY']) { g.globalAlpha = .35; for (let k = 0; k < 12; k++) R(g, 40 + k * 8, 36 - k * 2, 14, 5, '#c8c8e0'); g.globalAlpha = 1; } if (r.on.MOON) K.disc(g, 124, 24, 7, '#e8e4d8');
      if (r.on.PLANETS) { K.disc(g, 66, 30, 2, '#f2c230'); K.disc(g, 84, 20, 2, '#e05a3a'); K.disc(g, 104, 34, 1, '#fff'); } if (r.on.METEORS) for (let k = 0; k < 3; k++) { const f = (S.age * .9 + k * .37) % 1; K.line(g, 50 + k * 28 + f * 20, 12 + f * 16, 44 + k * 28 + f * 20, 9 + f * 16, '#fff', 1); }
      const s = this.cur(S); K.face(g, 4, 46, 5151, 1); if (s) { const inW = S.age >= s.t0 + lead, done = s.q !== null; T(g, s.say, 20, 47, '#cfd6ff'); if (S.age >= s.t0) T(g, inW || done ? s.c : '. . .', 96, 55, done ? (s.q > 0 ? '#7ae08a' : '#ff8a7a') : inW ? (Math.floor(S.age * 8) % 2 ? '#ffd84a' : '#fff4c8') : '#5a6498', { align: 'c', s: 2 }); if (inW && !done) K.bar(g, 60, 66, 72, 1 - (S.age - s.t0 - lead) / win, GOLD); }
      CUEK.forEach((c, k) => { const b = BT(k); K.btn(g, b, c, { col: r.fl === k && r.ft > 0 ? (r.good ? '#bfe8b0' : '#ffb0a0') : r.on[c] ? '#3b4a7a' : '#fff4dc', ink: r.on[c] && !(r.fl === k && r.ft > 0) ? '#cfd6ff' : INK }); });
      if (r.nt > 0) T(g, r.note, 90, 34, r.good ? '#7ae08a' : '#ff8a7a', { align: 'c', bg: '#000' });
    },
    down(r, x, y, S) {
      const k = CUEK.findIndex((c, i) => K.hit(BT(i), x, y)); if (k < 0) return; const s = this.cur(S); if (!s || s.q !== null) return; const c = CUEK[k], inW = S.age >= s.t0 + lead; r.fl = k; r.ft = .3;
      if (c === s.c && inW) { s.q = S.age - s.t0 - lead < win * .65 ? 1 : .75; r.on[c] = true; r.good = true; r.note = K.pick(['ON THE WORD', 'CUE', 'LOVELY']); r.nt = .6; S.spark(x, y, true); }
      else { s.q = 0; r.good = false; r.on[c] = true; r.note = c === 'SUNRISE' ? 'SUNRISE AT MIDNIGHT. STELLA IMPROVISES A COMET.' : c === s.c ? 'TOO EARLY. STELLA TALKS ROUND IT.' : 'WRONG CUE. STELLA IMPROVISES.'; r.nt = 1.3; S.spark(x, y, false); if (c !== s.c) r.on[c] = false; }
    },
    want(r, S) { const s = this.cur(S); if (!s || s.q !== null || S.age < s.t0 + lead + .04) return { ready: false }; const b = BT(CUEK.indexOf(s.c)); return { type: 'tap', x: b[0] + 28, y: b[1] + 8, ready: true }; },
  });
}

/* ---------- 5. the Great Telescope: keep the slit on the star (tier 2) ---------- */
function slew(E, ctx) {
  const lv = ctx.level, dsp = 44, drift = K.lerp(8, 15, E.d), seed = K.irnd(1, 4000), LEN = 20;
  E.cap(lv >= 3 ? 'Hold left or right to turn the dome. The star hides behind the wall: read the dial.' : 'Hold the left or right side to turn the dome. Keep the star in the open slit.');
  return rounds(E, { n: 1, time: LEN + 1.5, steady: true, by: 8, pause: 1.3,
    make() { return { star: K.pick([30, 150]), dir: 0, slit: 90, side: 0, inT: 0, tot: 0, ph: K.rnd(0, 6) }; },
    update(r, dt, S) {
      if (!r.dir) r.dir = r.star < 90 ? 1 : -1; r.star += r.dir * drift * (1 + .7 * Math.sin(S.age * .9 + r.ph)) * dt; if (r.star > 164) r.dir = -1; if (r.star < 16) r.dir = 1; if (lv >= 2 && Math.random() < dt * .12) r.dir *= -1;
      r.slit = K.clamp(r.slit + r.side * dsp * dt, 16, 164); if (S.age > 2.5) { r.tot += dt; if (Math.abs(r.star - r.slit) < 13) r.inT += dt; }
      if (S.age >= LEN) { const q = S.touched ? K.clamp(r.inT / Math.max(1, r.tot) * 1.08) : 0; S.end(q, q >= .85 ? K.pick(['HELD. DR. HALVORSEN WRITES.', 'ON THE STAR ALL THE WAY', '"GOOD. DO NOT TALK."']) : q >= .55 ? 'IT SLIPPED OUT NOW AND THEN' : 'MOSTLY DOME WALL'); }
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 76, '#0a0e24'); starry(g, seed, 0, 8, 180, 76, 40); const ins = Math.abs(r.star - r.slit) < 13; K.disc(g, r.star, 40, 3, '#fff'); R(g, r.star - 7, 40, 15, 1, '#cfe0ff'); R(g, r.star, 33, 1, 15, '#cfe0ff');
      const a = lv >= 3 ? 1 : .86; g.globalAlpha = a; R(g, 0, 8, r.slit - 15, 76, '#4a4038'); R(g, r.slit + 15, 8, 180 - r.slit - 15, 76, '#4a4038'); g.globalAlpha = 1; for (let x = (r.slit % 22) - 22; x < 180; x += 22) if (x < r.slit - 16 || x > r.slit + 15) R(g, x, 8, 1, 76, '#3a3028'); R(g, r.slit - 16, 8, 2, 76, '#8a7a68'); R(g, r.slit + 14, 8, 2, 76, '#8a7a68');
      K.line(g, 90, 84, r.slit, 56, '#8a8f99', 4); K.disc(g, 90, 84, 6, '#5b5566');
      R(g, 0, 84, 180, 26, '#2a2733'); box(g, 10, 90, 160, 9, '#12122a'); R(g, 10 + r.slit / 180 * 160 - 12, 90, 2, 9, '#fff'); R(g, 10 + r.slit / 180 * 160 + 10, 90, 2, 9, '#fff'); R(g, 10 + r.star / 180 * 160 - 1, 91, 3, 7, GOLD);
      T(g, '<', 3, 92, r.side < 0 ? GOLD : '#8a8f99'); T(g, '>', 174, 92, r.side > 0 ? GOLD : '#8a8f99'); T(g, ins ? 'ON THE STAR' : 'TURN THE DOME', 90, 102, ins ? '#7ae08a' : '#ff8a7a', { align: 'c' }); K.bar(g, 60, 10, 60, r.tot ? r.inT / r.tot : 0, GOLD);
    },
    down(r, x) { r.side = x < 90 ? -1 : 1; },
    up(r) { r.side = 0; },
    want(r) { const e = r.star - r.slit, need = Math.abs(e) > 5 ? Math.sign(e) : 0; if (r.side) return { type: 'hold', x: r.side < 0 ? 30 : 150, y: 60, ready: true, release: need !== r.side || Math.abs(e) < 3 }; return need ? { type: 'hold', x: need < 0 ? 30 : 150, y: 60, ready: true, release: false } : { ready: false }; },
  });
}

/* ---------- 6. tonight's programme (tier 3, a responsibility game) ---------- */
function plan(E, ctx) {
  const hard = ctx.level >= 4, S_ = hard ? 4 : 3, NT = hard ? 5 : 4, HRS = ['20:00', '21:00', '22:00', '23:00'], CX = k => 72 + k * 26, RY = k => 40 + k * 18, DONE = [60, 136, 60, 18];
  E.cap(hard ? 'One target for each hour, while it is up (blue). Faint ones only after the Moon has set. The starred one must be shown.' : 'One target for each hour, while it is up (blue). The starred one must be shown.');
  return rounds(E, { n: 1, time: 50, by: 124, pause: 1.3,
    make() {
      const moon = hard ? K.irnd(1, 2) : 0; let tg, sol, g = 0;
      do { tg = K.sample(NIGHT, NT); sol = K.shuffle([...Array(NT).keys()]).slice(0, S_); } while (sol.some((t, k) => tg[t][1] && k < moon) && g++ < 200);
      const up = tg.map((t, i) => { const k = sol.indexOf(i), a = [0, 0, 0, 0]; if (k >= 0) { a[k] = 1; if (Math.random() < .5 && k + 1 < S_) a[k + 1] = 1; else if (k > 0 && Math.random() < .5) a[k - 1] = 1; } else { const s = K.irnd(0, S_ - 1); a[s] = 1; if (s + 1 < S_) a[s + 1] = 1; } return a; });
      return { tg, sol, up, moon, must: K.pick(sol), sel: new Array(S_).fill(-1), bz: 0 };
    },
    ok(r, t, k) { return t >= 0 && r.up[t][k] && !(r.tg[t][1] && k < r.moon); },
    update(r, dt) { r.bz = Math.max(0, r.bz - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#14142c'); T(g, 'TONIGHT', 6, 13, '#8a94c0'); for (let k = 0; k < S_; k++) T(g, HRS[k], CX(k) + 12, 13, '#fff', { align: 'c' });
      if (hard) { T(g, 'MOON UP', 6, 26, '#e8e4d8'); for (let k = 0; k < S_; k++) if (k < r.moon) K.disc(g, CX(k) + 12, 28, 4, '#e8e4d8'); else T(g, 'SET', CX(k) + 12, 26, '#5a6498', { align: 'c' }); }
      r.tg.forEach((t, i) => { const y = RY(i); T(g, (i === r.must ? '*' : '') + t[0], 6, y + 3, i === r.must ? '#ffd84a' : '#fff'); T(g, t[1] ? 'FAINT' : 'BRIGHT', 6, y + 10, t[1] ? '#8a94c0' : '#c8a868');
        for (let k = 0; k < S_; k++) { const on = r.sel[k] === i, up = r.up[i][k], res = S.fb > 0 && on; box(g, CX(k), y, 25, 17, on ? '#ffd84a' : up ? '#3b4a9a' : '#1c1c38', res ? (this.ok(r, i, k) ? GOOD : BAD) : up ? '#8a94c0' : '#2a2a48'); if (on) tick(g, CX(k) + 8, y + 6, true); else if (up) R(g, CX(k) + 11, y + 7, 3, 3, '#cfe0ff'); } });
      const full = r.sel.every(v => v >= 0); K.btn(g, DONE, 'DONE', { col: full ? '#ffd84a' : '#fff', dim: !full }); if (r.bz > 0) T(g, 'FILL EVERY HOUR FIRST', 90, 128, '#ff8a7a', { align: 'c' });
    },
    down(r, x, y, S) {
      if (K.hit(DONE, x, y, 2)) { if (r.sel.some(v => v < 0)) { r.bz = 1; return; } return this.finish(r, S); }
      const k = Math.floor((x - 72) / 26), i = Math.floor((y - 40) / 18); if (x < 72 || y < 40 || k < 0 || k >= S_ || i < 0 || i >= NT) return;
      if (r.sel[k] === i) { r.sel[k] = -1; return; } for (let q = 0; q < S_; q++) if (r.sel[q] === i) r.sel[q] = -1; r.sel[k] = i; S.spark(x, y, this.ok(r, i, k));
    },
    finish(r, S) { const good = r.sel.filter((t, k) => this.ok(r, t, k)).length, must = r.sel.includes(r.must), q = good / S_ * (must ? 1 : .6); S.end(q >= 1 ? 1 : q * .85, q >= 1 ? K.pick(['A NIGHT THAT WORKS', 'NEVER PROMISED. BUT PLANNED.', 'STELLA PINS IT UP']) : !must ? 'THE STARRED ONE IS NOT ON THE LIST' : 'ONE HOUR HAS NOTHING TO SEE'); },
    timeout(r, S) { this.finish(r, S); },
    want(r) { const k = r.sel.findIndex((t, i) => t !== r.sol[i]); return k < 0 ? { type: 'tap', x: DONE[0] + 30, y: DONE[1] + 9, ready: true } : { type: 'tap', x: CX(k) + 12, y: RY(r.sol[k]) + 8, ready: true }; },
  });
}

/* ---------- 7. the estimate: to a tenth, looking slightly to one side (tier 3) ---------- */
function estimate(E, ctx) {
  const hard = ctx.level >= 4, MN = [118, 62, 26, 20], PL = [148, 62, 26, 20], GO = [118, 86, 56, 19], seed = K.irnd(1, 4000);
  E.cap('Tap beside the star, not on it: the edge of the eye sees it true. Compare it with A and B. Set the number.');
  const star = (g, x, y, n) => { for (let k = 0; k < n; k++) R(g, x + SPIRAL[k][0], y + SPIRAL[k][1], 1, 1, '#fff'); };
  return rounds(E, { n: 3, time: 15, by: 8,
    make() {
      const a = hard ? K.irnd(48, 54) / 10 : 5, b = a + 1, v = Math.round((a + K.irnd(2, 8) / 10) * 10) / 10, ang = K.rnd(0, 6.283), V = [56 + Math.cos(ang) * 8, 58 + Math.sin(ang) * 6], A = [56 + Math.cos(ang + 2.2) * 28, 58 + Math.sin(ang + 2.2) * 26], B = [56 + Math.cos(ang - 2.2) * 28, 58 + Math.sin(ang - 2.2) * 26];
      let est; do { est = Math.round((a + K.irnd(0, 10) / 10) * 10) / 10; } while (Math.abs(est - v) < .25); return { a, b, v, V, A, B, est, gaze: V.slice() };
    },
    px: (r, m) => Math.round(72 - (m - r.a) * 50),
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#1a1a2e'); K.disc(g, 56, 58, 48, '#3a3a50'); K.disc(g, 56, 58, 45, '#05060f'); for (let k = 0; k < 9; k++) { const q = (seed + k * 53) % 360 * .01745, d = 12 + (seed * (k + 3)) % 30; R(g, 56 + Math.cos(q) * d, 58 + Math.sin(q) * d, 1, 1, '#6a74a0'); }
      const dim = p => (Math.hypot(p[0] - r.gaze[0], p[1] - r.gaze[1]) < 13 ? .4 : 1); star(g, r.A[0], r.A[1], Math.round(this.px(r, r.a) * dim(r.A))); star(g, r.B[0], r.B[1], Math.round(this.px(r, r.b) * dim(r.B))); star(g, r.V[0], r.V[1], Math.round(this.px(r, r.v) * dim(r.V)));
      T(g, 'A ' + r.a.toFixed(1), r.A[0], r.A[1] + 8, '#ffd84a', { align: 'c' }); T(g, 'B ' + r.b.toFixed(1), r.B[0], r.B[1] + 7, '#ffd84a', { align: 'c' }); T(g, 'V', r.V[0] + 8, r.V[1] - 8, '#ff8a7a');
      K.ring(g, r.gaze[0], r.gaze[1], 5, '#7a3a3a', 1); if (dim(r.V) < 1) T(g, 'LOOK TO ONE SIDE', 56, 100, '#ff8a7a', { align: 'c' });
      T(g, 'THE LOG', 146, 14, '#8a94c0', { align: 'c' }); T(g, 'BIG = BRIGHT', 146, 22, '#6a74a0', { align: 'c' }); T(g, 'BRIGHT = LOW', 146, 29, '#6a74a0', { align: 'c' }); T(g, 'V =', 124, 46, '#fff'); T(g, r.est.toFixed(1), 140, 42, '#ffd84a', { s: 2 });
      if (S.fb > 0) T(g, 'IT WAS ' + r.v.toFixed(1), 146, 56, '#7ae08a', { align: 'c' }); K.btn(g, MN, '-'); K.btn(g, PL, '+'); K.btn(g, GO, 'WRITE IT', { col: '#ffd84a' });
    },
    down(r, x, y, S) {
      if (K.hit(MN, x, y, 1)) { r.est = Math.max(r.a, Math.round((r.est - .1) * 10) / 10); return; } if (K.hit(PL, x, y, 1)) { r.est = Math.min(r.b, Math.round((r.est + .1) * 10) / 10); return; }
      if (K.hit(GO, x, y, 2)) { const d = Math.round(Math.abs(r.est - r.v) * 10); S.spark(146, 48, d <= 1); S.end(d <= 1 ? 1 : d === 2 ? .7 : d === 3 ? .4 : 0, d === 0 ? 'TO A TENTH. EZRA WOULD APPROVE.' : d <= 1 ? 'WITHIN A TENTH. IT IS AN ENTRY.' : 'A FEW TENTHS OUT'); return; }
      if (Math.hypot(x - 56, y - 58) < 46) { r.gaze = [x, y]; S.spark(x, y, true); }
    },
    want(r) {
      if (Math.hypot(r.V[0] - r.gaze[0], r.V[1] - r.gaze[1]) < 14) { const ax = r.V[0] - 56, ay = r.V[1] - 58, l = Math.hypot(ax, ay) || 1; return { type: 'tap', x: r.V[0] + ax / l * 18, y: r.V[1] + ay / l * 18, ready: true }; }
      const d = Math.round((r.v - r.est) * 10); return d ? { type: 'tap', x: (d > 0 ? PL : MN)[0] + 13, y: 72, ready: true } : { type: 'tap', x: GO[0] + 28, y: GO[1] + 9, ready: true };
    },
  });
}

/* ---------- the job ---------- */
let GG = null;
const SPEC = {
  job: 'observatory_guide',
  tiers: [
    { name: 'Night usher', does: 'Lead visitors by red light, star-hop to their target, bring it to focus',
      tease: [{ who: 'stella', text: 'One day the cue board is yours. Do NOT press sunrise early. I once did.' }, { who: 'halvorsen', text: 'Sky guides assist at the Great Telescope. It turns slowly. So should you.' },
        { who: 'ezra', text: 'When you are a sky guide, can you keep the dome on my smudge? It drifts.' }, { who: 'stella', text: 'I do the narration. Somebody has to do the sky. Soon: you.' }] },
    { name: 'Sky guide', does: 'Run the planetarium cues, hold the Great Telescope\'s dome on the star',
      tease: [{ who: 'halvorsen', text: 'I have estimated one star on every clear night since 1979. One night I shall hand you the pen.' }, { who: 'stella', text: 'Presenters choose the night\'s programme. Never promise the sky. Promise the plan.' },
        { who: 'ezra', text: 'To a tenth of a magnitude. That is the standard. I am just saying.' }, { who: 'achebe', text: 'Next year, will it be you who decides what we look at? Ours is the bright one.' }] },
    { name: 'Presenter', does: 'Plan the night\'s programme, write the estimate in the log' },
  ],
  tasks: [
    { id: 'focus_scope', name: 'Focus the Small Telescope', station: 'obs_small_scope', minutes: 4, anim: 'work', bonus: 1 },
    { id: 'night_plan', name: 'Plan the Night', station: 'obs_ticket_desk', minutes: 8, anim: 'work', bonus: 2.5, tier: 3 },
    { id: 'star_estimate', name: 'Make the Estimate', station: 'obs_great_scope', minutes: 6, anim: 'work', bonus: 2.5, tier: 3 },
  ],
  games: {
    torch: { title: 'By Red Light', hint: 'Drag the red light. Lead them to the chair.', tier: 1, make: torch },
    hop: { title: 'Star-Hop', hint: 'Drag to pan. Tap what the clue names.', tier: 1, make: hop },
    focus: { title: 'Focus', hint: 'Turn the wheel until it is sharp.', tier: 1, make: focus },
    cues: { title: 'The Show', hint: 'Press each cue on Stella\'s gold word.', tier: 2, verdicts: ['Stella saved the show', 'The show went on', 'A good show', 'Perfect. Stella bows.'], make: cues },
    slew: { title: 'The Great Telescope', hint: 'Hold left or right. Keep the slit on the star.', tier: 2, make: slew },
    plan: { title: 'Tonight\'s Programme', hint: 'One target an hour, while it is up.', tier: 3, tall: true, make: plan },
    estimate: { title: 'The Estimate', hint: 'Compare with A and B. To a tenth.', tier: 3, make: estimate },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier, clear = /clear|fog|sun/.test(wx(GG));
    const lead = title => ({ title, steps: [s('eyes_arrive', { game: 'torch' })] });
    const visitor = () => {
      const tg = K.pick(TARGETS), d = { target: tg[0] };
      if (!clear) return { title: 'A visitor for the dome', custAt: { tag: 'obs_ticket_desk' }, steps: [s('tickets'), s('eyes_arrive', { game: 'torch', name: 'Seat Them by Red Light' })] };
      return Math.random() < .5 ? { title: 'A visitor wants ' + tg[0].toLowerCase(), custAt: { tag: 'obs_ticket_desk' }, steps: [s('tickets'), s('find_target', { game: 'hop', data: d })] }
        : { title: tg[0] + ' is a blur', custAt: { tag: 'obs_ticket_desk' }, steps: [s('tickets'), s('focus_scope', { game: 'focus', data: d })] };
    };
    const show = title => ({ title, steps: [s('run_cues', { game: 'cues' })] });
    return [
      { id: 'open', name: 'Dusk', share: .15, say: 'Dr. Halvorsen: "Let your eyes arrive. Twenty minutes. No telephone."',
        must: [{ id: 'lamps', make: () => lead('The first group, by red light') }, { id: 'scope', make: () => ({ title: 'Set up the small telescope', steps: [s('focus_scope', { game: 'focus' })] }) }] },
      { id: 'dark', name: 'First dark', share: .22, say: clear ? 'Dr. Halvorsen: "It is clear. Do not talk to me for six minutes. Then you may talk to me."' : 'Dr. Halvorsen: "Cloud. I have written cloud. It is still an entry."',
        must: [{ id: 'plan', tier: 3, par: true, make: () => ({ title: 'Tonight\'s programme', steps: [s('night_plan', { game: 'plan' })] }) }],
        stream: [{ id: 'vis', every: [15, 21], first: 2, max: 2, patience: 120, make: visitor }, { id: 'late', every: [40, 52], first: 20, make: () => lead(K.pick(['Late arrivals in the dark', 'A family lost on the stairs', 'Somebody cannot find the chairs'])) }, { id: 'lamp', filler: 1, make: () => ({ title: 'A quiet terrace', steps: [s('eyes_arrive', { name: 'Check the Red Lamps' })] }) }] },
      { id: 'rush', name: 'The eight o\'clock show', share: .25, say: 'Stella: "Doors in five minutes! Lie back, look up, and let go of your shoulders."',
        must: [t >= 2 ? { id: 'show', par: true, make: () => show('The planetarium show') } : { id: 'seat', par: true, make: () => lead('Seat the dome by red light') }],
        stream: [{ id: 'vis', every: [12, 16], first: 3, max: 2, patience: 110, make: visitor }, { id: 'late', every: [36, 48], first: 16, make: () => lead(K.pick(['Late arrivals in the dark', 'Two more for the next group'])) }, { id: 'show2', tier: 2, every: [999, 999], first: 60, limit: 1, when: () => !clear, make: () => show('A second show for the rain') }, { id: 'lamp', filler: 1, make: () => ({ title: 'Between groups', steps: [s('eyes_arrive', { name: 'Check the Red Lamps' })] }) }] },
      { id: 'lull', name: 'The Great Telescope', share: .2, say: 'Dr. Halvorsen: "The light you are looking at left before the lighthouse was built. It is in no hurry."',
        must: [t >= 2 ? { id: 'great', par: true, make: () => ({ title: 'Dr. Halvorsen wants the dome turned', steps: [s('great_scope', { game: 'slew' })] }) } : { id: 'sharp', par: true, make: () => ({ title: 'Ezra says the small scope is soft', steps: [s('focus_scope', { game: 'focus' })] }) },
          { id: 'est', tier: 3, par: true, make: () => ({ title: 'The entry in the log', steps: [s('star_estimate', { game: 'estimate' })] }) }],
        stream: [{ id: 'vis', every: [30, 40], first: 15, max: 1, patience: 130, make: visitor }, { id: 'late', every: [45, 60], first: 28, make: () => lead(K.pick(['Late arrivals in the dark', 'A family lost on the stairs', 'Somebody cannot find the chairs'])) }, { id: 'lamp', filler: 1, make: () => ({ title: 'A quiet gallery', steps: [s('eyes_arrive', { name: 'Check the Red Lamps' })] }) }] },
      { id: 'close', name: 'Last light', share: .18, say: 'Mr. Achebe: "Ours is the bright one. It always has been."',
        must: [{ id: 'ours', make: () => ({ title: 'Mr. Achebe\'s star, one more time', steps: [s('find_target', { game: 'hop', data: { target: K.pick(['SATURN', 'JUPITER', 'ALBIREO']) } })] }) }, { id: 'down', make: () => lead('Everybody down, by red light') }],
        stream: [{ id: 'endf', filler: 1, make: () => ({ title: 'A quiet gallery', steps: [s('eyes_arrive', { name: 'Check the Red Lamps' })] }) }] },
    ];
  },
  goals: [
    { id: 'nowait', text: 'Nobody gives up at the ticket desk', bonus: 3, test: s => s.missed === 0 && s.served > 0 },
    { id: 'shins', text: 'Nobody stumbles in the dark', bonus: 4, test: s => s.count('torch') > 0 && s.min('torch') >= .85 },
    { id: 'found', text: 'Every target found without a wrong turn', bonus: 4, test: s => s.count('hop') > 0 && s.min('hop') >= .85 },
    { id: 'sharp', text: 'Every focus sharp (3 stars)', bonus: 3, test: s => s.count('focus') > 0 && s.avg('focus') >= .85 },
    { id: 'lists', text: 'Finish the dusk and the last light lists', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'show', tier: 2, text: 'A show without a wrong cue', bonus: 5, test: s => s.best('cues') >= .9 },
    { id: 'held', tier: 2, text: 'The dome held on the star', bonus: 4, test: s => s.best('slew') >= .85 },
    { id: 'tenth', tier: 3, text: 'The estimate, within a tenth', bonus: 5, test: s => s.best('estimate') >= .85 },
    { id: 'plan', tier: 3, text: 'A programme with something in every hour', bonus: 4, test: s => s.best('plan') >= .85 },
  ],
  pace: 2.5,
};
export const order = 136;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  torch: ["Stella: \"Nobody tripped. Red light and patience.\"", "Stella: \"Slower. Their eyes need longer than yours.\""],
  hop: ["Ezra: \"There it is. You hopped straight to it.\"", "Ezra: \"Wrong star. Go back to the bright one and hop again.\""],
  focus: ["Dr. Halvorsen: \"Sharp. Now they can see the rings.\"", "Dr. Halvorsen: \"Still soft. Small turns, and wait for the air.\""],
  cues: ["Stella: \"Every cue on the word. They gasped where they should.\"", "Stella: \"A beat late. The sky waits for nobody.\""],
  slew: ["Dr. Halvorsen: \"She is on the star. Smoothly done.\"", "Dr. Halvorsen: \"You lost it. Slow hands on the great telescope.\""],
  plan: ["Dr. Halvorsen: \"Every hour has a target that is up. Good.\"", "Dr. Halvorsen: \"That one has set by then. Check the hours.\""],
  estimate: ["Mr. Achebe: \"To the tenth. That goes in the book.\"", "Mr. Achebe: \"A little off. Compare with both stars again.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  torch: ["stella", "Drag the red light across the dark floor.", "The visitors follow it if it stays close to them.", "Lead them round the tripods to the lit chair."],
  hop: ["ezra", "Read the clue: it names a star or a shape.", "Drag to move across the sky.", "Tap the thing the clue names. Then the next clue."],
  focus: ["halvorsen", "The picture in the eyepiece is soft.", "Drag the focus wheel up or down, slowly.", "When it is sharp, tap There."],
  cues: ["stella", "I talk. The words go by on the desk.", "When a GOLD word comes, press the cue it names.", "Never early. Never the wrong one."],
  slew: ["halvorsen", "Hold the left or right side to turn the dome.", "Keep the star inside the open slit.", "Let go to stop. Small moves."],
  plan: ["halvorsen", "Each target is up only in its blue hours.", "Tap a square to give that hour that target.", "One target every hour. The starred one must be in.", "Then press Done."],
  estimate: ["achebe", "Tap beside the star, not on it, to see it true.", "Compare it with stars A and B.", "Set the number with + and -, to a tenth. Then Write it."],
};
const FIRST = {"by": "halvorsen", "hello": "A training night. Let your eyes get used to the dark. Then your hands.", "phases": {"open": "Dusk. Lead the first ones in by red light.", "dark": "First dark. Help them find things.", "rush": "The eight o'clock show. Stella has the desk.", "lull": "The Great Telescope. Quietly.", "close": "Last light. Covers on."}, "bye": "Nobody tripped and everybody saw something. A good night."};
const WELCOME = [["stella", "You run my cues now, and you turn the dome. I only talk. You make the sky move."], ["halvorsen", "You plan the night and you estimate for the record. Mr. Achebe will check your tenths."]];
export function init(G) { GG = G; G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
