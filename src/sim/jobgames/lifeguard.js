// lifeguard.js — the LIFEGUARD (a NEW job: data in src/story/newjobs/_lifeguard.js) as its own little game (docs/JOBS_OVERHAUL.md). Calm, never frightening.
//
// DESIGN. The fantasy: the high chair over the competition pool of the Natatorium. Renata: "Bottom first. Then the surface. Then the people who are waving at
// you." A good day is one where nothing happens, and the job is making sure of it. The core loop is WATCHING: scan the pool and find the one swimmer who has gone
// quiet among all the splashing (you reach them a pole: nobody is ever hurt), whistle the runner and the bomber BEFORE they do it and leave everybody else alone,
// and test the water against the color chart. Over a shift: opening the pool, lane swim, FAMILY HOUR (the noisy one: one ticket, scan and act), the quiet
// afternoon, closing. Tier 2 (Lifeguard): the lane ropes (set them to the plan for the session) and the ring (throw it where the swimmer is, in the rescue
// drill). Tier 3 (Senior Lifeguard) is RESPONSIBILITY: writing the rota (who rests when, with everybody's constraints) and judging the swim test (did they
// really do the width?). The thing people remember: forty heads, and the one that is not splashing.
//
// GAMES (id, tier): scan 1 (tap the quiet swimmer), whistle 1 (tap the runner and the bomber, nobody else), test 1 (match the vial to the chart), ropes 2
// (toggle the lane ropes to the plan), ring 2 (throw as the aim crosses the swimmer), rota 3 (who rests in each hour, under the clues), swimtest 3 (watch a
// width: pass, or not yet).
// THE SET PIECE: `familyHour` (a `run` step, noted 'family'): scan from the chair -> whistle at the pool edge (tier 1) or the ring drill (tier 2+).
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { shell, frame, walkToStation, man, closing } from './_station_agent_kit.js';

const JOB = 'lifeguard', WATER = '#5fb8d8', WATER2 = '#7fcce6', CAPS = ['#e05a3a', '#f2c230', '#3fae5a', '#a66bea', '#ffffff', '#e0527a', '#2a2733'], SKIN = ['#f6d3b3', '#c98f62', '#7a4a2b'];
function pool(g, x, y, w, h, lanes) { K.box(g, x - 2, y - 2, w + 4, h + 4, '#e6eef0'); K.R(g, x, y, w, h, WATER); for (let i = 0; i < 14; i++) K.R(g, x + (i * 37) % (w - 8), y + (i * 23) % (h - 2), 6, 1, WATER2); if (lanes) for (let k = 1; k < lanes; k++) for (let xx = x; xx < x + w; xx += 6) K.R(g, xx, y + Math.round(k * h / lanes), 3, 1, (xx / 6) % 2 ? '#ffffff' : '#e05a3a'); }
function head(g, x, y, k, low) { K.disc(g, x, y, low ? 2 : 3, SKIN[k % 3]); K.R(g, x - (low ? 2 : 3), y - (low ? 2 : 3), low ? 5 : 7, 2, CAPS[k % 7]); }

/* ---------------------------------------------------------------- 1. scan the pool ---------------------------------------------------------------- */
function scanGame(E, ctx) {
  const N = Math.round(9 + 5 * E.d), PX = 6, PY = 20, PW = 168, PH = 84;
  E.cap('Renata: "The quiet ones. Watch the quiet ones." Somebody has stopped splashing. Tap them.');
  return shell(E, { n: 3, secs: 10.5 - 3 * E.d, pause: .9,
    start() { const sw = []; for (let i = 0; i < N; i++) { let p, t = 0; do { p = { x: PX + K.irnd(12, PW - 12), y: PY + K.irnd(8, PH - 8) }; } while (t++ < 40 && sw.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 20)); sw.push(Object.assign(p, { k: K.irnd(0, 40), kind: i === 0 ? 2 : i % 2, ph: Math.random() * 6, dir: K.pick([-1, 1]) })); } return { sw: K.shuffle(sw), err: 0, pick: null }; },
    tick(dt, S) { for (const q of S.r.sw) { if (q.kind === 1) { q.x += q.dir * 14 * dt; if (q.x < PX + 8 || q.x > PX + PW - 8) q.dir *= -1; } else if (q.kind === 2) q.x += Math.sin(S.e * .7 + q.ph) * 1.5 * dt; } },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#d9e4e6'); K.text(g, 'COUNT HEADS: ' + N, 6, 7, K.INK); pool(g, PX, PY, PW, PH, 4);
      for (const q of r.sw) { const t = S.e * 6 + q.ph; if (q.kind === 2) { K.ring(g, q.x, q.y, 5 + ((S.e * 3 + q.ph) % 4), WATER2); head(g, q.x, q.y + 1, q.k, true); K.R(g, q.x - 1, q.y - 6, 2, 3, SKIN[q.k % 3]); }
        else { const b = Math.round(Math.sin(t) * 1.5); for (let i = 0; i < 4; i++) K.R(g, q.x + Math.cos(t + i * 1.7) * 7, q.y + Math.sin(t * 1.3 + i * 2) * 5 + b, 2, 2, '#ffffff'); head(g, q.x, q.y + b, q.k); K.R(g, q.x + (Math.floor(t) % 2 ? 4 : -6), q.y - 2 + b, 3, 2, SKIN[q.k % 3]); }
        if (S.wait > 0 && q.kind === 2) frame(g, [q.x - 9, q.y - 9, 18, 18], K.GOOD); }
      if (S.wait > 0 && S.ok) K.line(g, 90, 108, r.sw.find(q => q.kind === 2).x, r.sw.find(q => q.kind === 2).y, '#f2c230', 2);
    },
    down(x, y, S) { const r = S.r, q = r.sw.map(z => [z, Math.hypot(z.x - x, z.y - y)]).filter(z => z[1] < 11).sort((a, b) => a[1] - b[1])[0]; if (!q) return; if (q[0].kind === 2) { E.cap('A pole, a hand, the steps. "I got tired," they say. Nobody else even noticed.'); return S.end(Math.max(.3, 1 - .4 * r.err), x, y); }
      r.err++; S.buzz(); E.cap('That one is having a wonderful time. Look for the one who is NOT.'); if (r.err >= 2) S.end(0); },
    want(S) { const q = S.r.sw.find(z => z.kind === 2); return { type: 'tap', x: q.x, y: q.y, ready: true }; } });
}

/* ---------------------------------------------------------------- 2. the whistle ---------------------------------------------------------------- */
function whistleGame(E, ctx) {
  const NB = 4 + (E.d > .5 ? 1 : 0), NW = 4, DY = [14, 96];
  E.cap('Whistle the RUNNER and the one curling up to BOMB, before they do it. Leave the walkers alone: use it less than you want to.');
  return shell(E, { n: 1, secs: 40, pause: 1,
    start() { const kinds = K.shuffle([...Array(NB).fill(0).map((_, i) => (i % 2 ? 'bomb' : 'run')), ...Array(NW).fill('walk')]); return { as: kinds.map((kind, i) => ({ kind, t0: .6 + i * (1.3 - .3 * E.d), row: i % 2, x: -10, st: 0, k: K.irnd(0, 40), stop: K.irnd(50, 130), c: 0 })), good: 0, bad: 0, done: 0 }; },
    tick(dt, S) { const r = S.r; for (const a of r.as) { if (S.e < a.t0 || a.st >= 2) continue; if (a.kind === 'bomb' && a.x >= a.stop && a.st === 0) { a.c += dt; if (a.c > 1.9 - .5 * E.d) { a.st = 3; r.done++; S.buzz(); E.cap('SPLASH. Three rows of spectators are now wet. Renata says nothing, loudly.'); } continue; }
        a.x += (a.kind === 'run' ? 50 + 16 * E.d : 24) * dt * (a.st === 1 ? (a.kind === 'run' ? .35 : 2.4) : 1); if (a.x > 190) { if (a.st === 0 && a.kind === 'run') { S.buzz(); E.cap('The runner made it the whole length. Lucky. This time.'); } a.st = 2; r.done++; } }
      if (r.done >= r.as.length) { S.t = S.secs; S.end(K.clamp((r.good - .6 * r.bad) / NB) - .001, 90, 55); } },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#e6eef0'); pool(g, 4, 30, 172, 54, 3); K.text(g, 'NO RUNNING   NO BOMBING', 90, 55, '#ffffff', { align: 'c' });
      for (const a of r.as) { if (S.e < a.t0 || a.st === 2) continue; const y = DY[a.row]; if (a.st === 3) { for (let i = 0; i < 8; i++) K.R(g, a.x - 8 + i * 2, (a.row ? 78 : 34) - (i % 3) * 3, 2, 3, '#ffffff'); continue; }
        if (a.kind === 'bomb' && a.x >= a.stop && a.st === 0) { K.disc(g, a.x, y + (a.row ? -4 : 12), 5, SKIN[a.k % 3]); K.R(g, a.x - 4, y + (a.row ? -2 : 14), 8, 3, CAPS[a.k % 7]); } else { man(g, a.x - 5, y - 2, a.k, 2, CAPS[a.k % 6]); if (a.kind === 'run' && a.st === 0) { K.R(g, a.x - 12, y + 4, 5, 1, '#9aa0aa'); K.R(g, a.x - 14, y + 9, 7, 1, '#9aa0aa'); } }
        if (a.st === 1) K.text(g, 'SORRY', a.x - 8, y - 9, '#2f7a2a'); }
      K.text(g, r.good + ' OF ' + NB, 176, 100, K.INK, { align: 'r' });
    },
    down(x, y, S) { const r = S.r, a = r.as.filter(q => S.e >= q.t0 && q.st === 0 && Math.abs(q.x - x) < 13 && Math.abs(DY[q.row] + 6 - y) < 18).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0]; if (!a) return;
      const guilty = a.kind === 'run' || (a.kind === 'bomb' && a.x >= a.stop); a.st = 1; if (guilty) { r.good++; K.spark(S.parts, a.x, DY[a.row], K.GOLD, 4); if (a.kind === 'bomb') { a.kind = 'walk'; } } else { r.bad++; S.buzz(); E.cap('They were only walking. They look at their feet, confused.'); } },
    want(S) { const r = S.r, a = r.as.find(q => S.e >= q.t0 && q.st === 0 && q.x > 8 && q.x < 172 && (q.kind === 'run' || (q.kind === 'bomb' && q.x >= q.stop))); if (!a) return { ready: false }; return { type: 'tap', x: a.x + (a.kind === 'run' ? 4 : 0), y: DY[a.row] + 6, ready: true }; } });
}

/* ---------------------------------------------------------------- 3. the water test ---------------------------------------------------------------- */
const CHART = [['CHLORINE', ['#fff8d0', '#f8e890', '#f0d050', '#e0a830', '#c07818'], ['NONE: DOSE IT', 'LOW: A LITTLE MORE', 'JUST RIGHT', 'HIGH: WAIT AN HOUR', 'FAR TOO HIGH']], ['PH', ['#f2d030', '#f0a030', '#e86838', '#d83868', '#9038a8'], ['ACID: ADD SODA', 'A BIT LOW', 'JUST RIGHT', 'A BIT HIGH', 'ALKALINE: ADD ACID']]];
function testGame(E, ctx) {
  const srect = k => [8 + k * 34, 70, 30, 26]; let last = -1;
  E.cap('Five drops in the vial. Hold it against the chart and tap the square of the same color.');
  return shell(E, { n: 4, secs: 8.5 - 2.5 * E.d,
    start(i) { let k; do { k = K.irnd(0, 4); } while (k === last); last = k; return { c: i % 2, k, pick: -1 }; },
    draw(g, S) {
      const r = S.r, C = CHART[r.c]; K.R(g, 0, 0, 180, 110, '#e6eef0'); K.text(g, C[0] + ' TEST', 8, 8, K.INK, { s: 2 }); K.box(g, 132, 8, 22, 52, '#f4f8fa'); K.R(g, 134, 22, 18, 36, C[1][r.k]); K.R(g, 134, 22, 18, 2, '#ffffff'); K.R(g, 130, 6, 26, 4, '#5b6470'); K.text(g, 'THE VIAL', 143, 62, '#5b5566', { align: 'c' });
      K.text(g, S.wait > 0 ? C[2][r.k] : 'WHICH SQUARE IS IT?', 8, 28, S.wait > 0 ? '#234f8a' : '#5b5566'); if (S.wait > 0 && S.ok) K.text(g, r.k === 2 ? 'LOG IT. NOTHING TO DO.' : 'LOG IT, AND TELL RENATA.', 8, 38, '#2f7a2a');
      C[1].forEach((col, k) => { const q = srect(k); K.box(g, q[0], q[1], q[2], q[3], col); K.text(g, String(k + 1), q[0] + 15, q[1] + 30, K.INK, { align: 'c' }); if (S.wait > 0 && k === r.k) frame(g, q, K.GOOD); else if (S.wait > 0 && k === r.pick) frame(g, q, K.BAD); });
    },
    down(x, y, S) { const k = [0, 1, 2, 3, 4].find(i => K.hit(srect(i), x, y)); if (k === undefined) return; S.r.pick = k; S.end(k === S.r.k ? 1 : Math.abs(k - S.r.k) === 1 ? .3 : 0, x, y); },
    want(S) { const q = srect(S.r.k); return { type: 'tap', x: q[0] + 15, y: q[1] + 13, ready: true }; } });
}

/* ---------------------------------------------------------------- 4. the lane ropes ---------------------------------------------------------------- */
const SESS = [['LANE SWIM', ['SLOW', 'SLOW', 'MED', 'MED', 'FAST', 'FAST']], ['FAMILY HOUR', ['OPEN', 'OPEN', 'OPEN', 'OPEN', 'SLOW', 'FAST']], ['SWIM CLUB', ['FAST', 'FAST', 'FAST', 'FAST', 'OPEN', 'OPEN']], ['AQUA CLASS', ['OPEN', 'OPEN', 'OPEN', 'SLOW', 'SLOW', 'MED']], ['LESSONS', ['OPEN', 'OPEN', 'SLOW', 'OPEN', 'OPEN', 'FAST']], ['GALA DAY', ['FAST', 'FAST', 'FAST', 'FAST', 'FAST', 'FAST']], ['QUIET HOUR', ['OPEN', 'OPEN', 'OPEN', 'OPEN', 'OPEN', 'SLOW']], ['TRAINING', ['MED', 'MED', 'OPEN', 'OPEN', 'FAST', 'FAST']]];
function ropesGame(E, ctx) {
  const LX = 12, LW = 26, rrect = k => [LX + (k + 1) * LW - 8, 34, 16, 56], OK = [58, 93, 64, 15], need = (L, k) => !(L[k] === 'OPEN' && L[k + 1] === 'OPEN'); let last = -1;
  E.cap('A rope between every two lanes, except where both are OPEN water. Tap a line to put a rope in or take it out.');
  return shell(E, { n: 2, secs: 16 - 4 * E.d, pause: .9,
    start() { let k; do { k = K.irnd(0, SESS.length - 1); } while (k === last); last = k; const L = SESS[k][1], on = L.slice(0, 5).map((_, i) => (Math.random() < .5 ? need(L, i) : !need(L, i))); if (on.every((v, i) => v === need(L, i))) on[0] = !on[0]; return { name: SESS[k][0], L, on, err: 0 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#e6eef0'); K.text(g, 'NEXT: ' + r.name, 6, 7, K.INK); K.box(g, LX - 2, 30, 6 * LW + 4, 62, '#e6eef0'); K.R(g, LX, 32, 6 * LW, 58, WATER);
      r.L.forEach((t, k) => { K.text(g, t, LX + k * LW + LW / 2, 20, t === 'OPEN' ? '#234f8a' : K.INK, { align: 'c' }); if (t === 'OPEN') K.R(g, LX + k * LW + 2, 34, LW - 4, 54, WATER2); else K.text(g, String(k + 1), LX + k * LW + LW / 2, 80, '#ffffff', { align: 'c' }); });
      r.on.forEach((v, k) => { const x = LX + (k + 1) * LW, bad = S.wait > 0 && v !== need(r.L, k); if (v) for (let y = 32; y < 90; y += 5) K.R(g, x - 1, y, 3, 3, (y / 5) % 2 ? '#ffffff' : '#e05a3a'); else for (let y = 34; y < 90; y += 8) K.R(g, x, y, 1, 3, '#a9dcec'); if (bad) frame(g, rrect(k), K.BAD); });
      K.btn(g, OK, 'READY', { col: '#bfe8a8' });
    },
    down(x, y, S) { const r = S.r, k = [0, 1, 2, 3, 4].find(i => K.hit(rrect(i), x, y)); if (k !== undefined) { r.on[k] = !r.on[k]; return; } if (!K.hit(OK, x, y, 1)) return; const bad = r.on.filter((v, i) => v !== need(r.L, i)).length; if (bad) E.cap(bad + ' rope' + (bad > 1 ? 's are' : ' is') + ' wrong. Zeke fixes it and tells everybody.'); S.end(Math.max(0, 1 - .4 * bad), 90, 60); },
    want(S) { const r = S.r, k = r.on.findIndex((v, i) => v !== need(r.L, i)); if (k < 0) return { type: 'tap', x: 90, y: 100, ready: true }; const q = rrect(k); return { type: 'tap', x: q[0] + 8, y: 60, ready: true }; } });
}

/* ---------------------------------------------------------------- 5. the ring ---------------------------------------------------------------- */
function ringGame(E, ctx) {
  const BT = [50, 88, 80, 20], sp = 34 + 16 * E.d;
  E.cap('Drill. The aim slides along the edge: THROW when it is level with the swimmer. Zeke did it in four seconds. Once.');
  return shell(E, { n: 3, secs: 10 - 2 * E.d, pause: .9,
    start() { return { sx: K.irnd(40, 140), sy: K.irnd(34, 58), dr: K.pick([-5, 5]), ph: Math.random() * 6, fly: -1, tx: 0, miss: 0, k: K.irnd(0, 40) }; },
    tick(dt, S) { const r = S.r; r.sx = K.clamp(r.sx + r.dr * dt, 24, 156); if (r.fly >= 0) { r.fly += dt / .6; if (r.fly >= 1) { const off = Math.abs(r.tx - r.sx); if (off <= 9) { E.cap('They have it. Hand over hand, in to the steps.'); S.end(Math.max(.4, 1 - .3 * r.miss), r.sx, r.sy); } else if (off <= 16) S.end(Math.max(.3, .65 - .3 * r.miss), r.sx, r.sy); else { r.miss++; r.fly = -1; S.buzz(); E.cap('Wide. Haul it in and throw again.'); if (r.miss >= 3) S.end(.1); } } } },
    draw(g, S) {
      const r = S.r, ax = 90 + Math.sin(S.e * sp / 60 + r.ph) * 74; K.R(g, 0, 0, 180, 110, '#e6eef0'); pool(g, 4, 18, 172, 56); head(g, r.sx, r.sy + Math.round(Math.sin(S.e * 3)), r.k); K.R(g, r.sx - 6, r.sy - 4, 3, 3, SKIN[r.k % 3]); K.text(g, 'DRILL', 6, 6, '#8f1f1b');
      K.R(g, 4, 78, 172, 3, '#b8bcc0'); K.R(g, ax - 1, 74, 3, 10, '#d8342e'); for (let y = 22; y < 74; y += 6) K.R(g, ax, y, 1, 2, '#ffffff');
      if (r.fly >= 0) { const f = Math.min(1, r.fly), y = K.lerp(80, r.sy, f) - Math.sin(f * Math.PI) * 16; K.ring(g, r.tx, y, 5, '#f28a30', 2); K.line(g, 90, 84, r.tx, y, '#f4f0e8', 1); } else { K.ring(g, 90, 82, 5, '#f28a30', 2); }
      K.btn(g, BT, 'THROW', { dim: r.fly >= 0, col: '#f2d470' });
    },
    down(x, y, S) { const r = S.r; if (r.fly >= 0 || !K.hit(BT, x, y, 3)) return; r.tx = 90 + Math.sin(S.e * sp / 60 + r.ph) * 74; r.fly = 0; },
    want(S) { const r = S.r; if (r.fly >= 0) return { ready: false }; const ax = 90 + Math.sin((S.e + .05) * sp / 60 + r.ph) * 74; return Math.abs(ax - (r.sx + r.dr * .6)) < 4 ? { type: 'tap', x: 90, y: 98, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 6. the rota ---------------------------------------------------------------- */
const GUARDS = ['ZEKE', 'MARTA', 'OSKAR', 'YOU'], HOURS = ['10:00', '12:00', '2:00', '4:00'];
function rotaGame(E, ctx) {
  const crect = (s, gI) => [44 + gI * 33, 56 + s * 17, 31, 15], OK = [58, 142, 64, 15];
  E.cap('Three chairs, four guards: one rests each hour, and everybody rests once. Tap who rests when, then post it.');
  return shell(E, { n: 1, secs: 46, pause: 1.2,
    start() { const sol = K.shuffle([0, 1, 2, 3]), a = K.irnd(0, 3), b = (a + 1 + K.irnd(0, 2)) % 4, [c, d0] = K.shuffle([0, 1, 2, 3].filter(x => x !== a)), early = sol.indexOf(c) < sol.indexOf(d0) ? [c, d0] : [d0, c];
      const clues = [[GUARDS[a] + ' RESTS AT ' + HOURS[sol.indexOf(a)] + ' (LUNCH).', p => p.indexOf(a) === sol.indexOf(a)], [GUARDS[b] + ' CANNOT REST AT ' + HOURS[(sol.indexOf(b) + 1) % 4] + '.', p => p.indexOf(b) !== (sol.indexOf(b) + 1) % 4], [GUARDS[early[0]] + ' RESTS BEFORE ' + GUARDS[early[1]] + '.', p => p.indexOf(early[0]) < p.indexOf(early[1])]];
      return { sol, clues, rest: [-1, -1, -1, -1], err: 0 }; },
    timeout(S) { S.end(.15); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 160, '#e6eef0'); K.card(g, 4, 5, 172, 32, '#fff4dc'); r.clues.forEach((c, i) => K.text(g, c[0], 8, 9 + i * 9, r.rest.every(v => v >= 0) && !c[1](r.rest) ? '#8f1f1b' : K.INK));
      K.text(g, 'WHO RESTS?', 6, 45, '#5b5566'); GUARDS.forEach((n, gI) => K.text(g, n, 59 + gI * 33, 45, K.INK, { align: 'c' }));
      HOURS.forEach((hh, s) => { K.text(g, hh, 40, 61 + s * 17, K.INK, { align: 'r' }); GUARDS.forEach((_, gI) => { const twice = r.rest[s] === gI && r.rest.filter(v => v === gI).length > 1; K.btn(g, crect(s, gI), r.rest[s] === gI ? 'REST' : '', { on: r.rest[s] === gI && !twice, col: twice ? '#f8b0a8' : undefined }); }); });
      K.text(g, 'THE OTHER THREE TAKE THE CHAIRS', 90, 130, '#5b5566', { align: 'c' }); K.btn(g, OK, 'POST IT', { col: '#bfe8a8' });
    },
    down(x, y, S) { const r = S.r; for (let s = 0; s < 4; s++) for (let gI = 0; gI < 4; gI++) if (K.hit(crect(s, gI), x, y)) { r.rest[s] = gI; return; } if (!K.hit(OK, x, y, 1)) return;
      const once = new Set(r.rest).size === 4 && r.rest.every(v => v >= 0), bad = once ? r.clues.filter(c => !c[1](r.rest)).length : 9; if (bad) { r.err++; S.buzz(); E.cap(once ? 'Zeke reads it and puts his hand up. One of the notes is not met.' : 'Everybody rests once: no more, no less.'); if (r.err >= 3) S.end(.2); return; } S.end(Math.max(.4, 1 - .25 * r.err), 90, 90); },
    want(S) { const r = S.r, s = r.rest.findIndex((v, i) => v !== r.sol[i]); if (s < 0) return { type: 'tap', x: 90, y: 149, ready: true }; const q = crect(s, r.sol[s]); return { type: 'tap', x: q[0] + 15, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. the swim test ---------------------------------------------------------------- */
const FLT = { none: ['PASS', 'A clean width. A certificate, and a very wet hug.'], rope: ['NOT YET', 'They held the rope in the middle.'], feet: ['NOT YET', 'Feet down: you saw them stand.'], short: ['NOT YET', 'They stopped before the wall.'], back: ['PASS', 'Resting on the back is allowed. A clean width.'] };
function swimtestGame(E, ctx) {
  const BT = [[8, 88, 78, 20], [94, 88, 78, 20]]; let last = '';
  E.cap('One width. PASS: all the way, no rope, no feet on the bottom. A rest on the back is allowed.');
  return shell(E, { n: 3, secs: 12, pause: 1,
    start() { let f; do { f = K.pick(['none', 'rope', 'feet', 'short', 'back', 'none']); } while (f === last); last = f; return { f, at: .3 + Math.random() * .4, k: K.irnd(0, 40), pick: -1, T: 4.6 - 1.2 * E.d }; },
    draw(g, S) {
      const r = S.r, p0 = Math.min(1, S.e / r.T), inF = r.f !== 'none' && Math.abs(p0 - r.at) < .09, p = r.f === 'short' ? Math.min(p0, .8) : p0, x = 16 + p * 148, y = 46 + (r.f === 'rope' && inF ? -10 : 0);
      K.R(g, 0, 0, 180, 110, '#e6eef0'); pool(g, 4, 22, 172, 48, 2); K.R(g, 4, 22, 3, 48, '#f2c230'); K.R(g, 173, 22, 3, 48, '#f2c230'); K.text(g, 'SWIM TEST ' + (S.i + 1) + ' OF 3', 6, 7, K.INK);
      if (r.f === 'feet' && inF) { K.R(g, x - 2, y - 2, 5, 8, CAPS[r.k % 6]); head(g, x, y - 6, r.k); } else if (r.f === 'back' && inF) { K.R(g, x - 6, y, 12, 3, SKIN[r.k % 3]); head(g, x + 7, y + 1, r.k); } else { head(g, x, y + Math.round(Math.sin(S.e * 9)), r.k); if (p0 < 1 && !(r.f === 'short' && p0 > .8)) K.R(g, x - 8 + (Math.floor(S.e * 6) % 2) * 3, y + 3, 4, 2, '#ffffff'); if (r.f === 'rope' && inF) K.R(g, x - 1, y - 3, 3, 3, SKIN[r.k % 3]); }
      BT.forEach((q, k) => { K.btn(g, q, k ? 'NOT YET' : 'PASS', { on: r.pick === k, dim: p0 < 1, col: k ? '#f8d8d0' : '#d8f0c8' }); if (S.wait > 0 && (FLT[r.f][0] === 'PASS') === !k) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, k = BT.findIndex(q => K.hit(q, x, y, 1)); if (k < 0 || S.e < r.T) return; r.pick = k; const ok = (FLT[r.f][0] === 'PASS') === !k; E.cap(FLT[r.f][1]); S.t = Math.max(S.t, S.secs * .31); S.end(ok ? 1 : 0, x, y); },
    want(S) { const r = S.r; if (S.e < r.T + .1) return { ready: false }; const q = BT[FLT[r.f][0] === 'PASS' ? 0 : 1]; return { type: 'tap', x: q[0] + 39, y: 98, ready: true }; } });
}

/* ---------------------------------------------------------------- the set piece: family hour ---------------------------------------------------------------- */
async function familyHour(ctx) {
  const qs = [], list = [['scan', 'guard_chair'], ctx.tier >= 2 ? ['ring', 'pool_edge'] : ['whistle', 'pool_edge']]; toast('Family hour. Noise like a train station. Renata: "Count heads. Every ten seconds."', 'info', 3000);
  try { for (const [id, tag] of list) { await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data: { family: 1 } }); if (q === null || q === undefined) { toast('Family hour is still going: the ticket stays open.', 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(q >= .85 ? 'Renata: "Nothing happened. That is the job done perfectly."' : 'Renata: "Everybody went home dry-eyed. We will tidy up the rest."', q >= .85 ? 'good' : 'info', 3000); return q;
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Pool Attendant', does: 'Scan the pool for the quiet swimmer, whistle the runner and the bomber, test the water', tease: [
      { who: 'zeke', text: 'I throw the ring in the drill. Four seconds. You get the ring at the next grade. It is heavier than it looks.' }, { who: 'renata', text: 'The lane ropes change every session. Zeke sets them. Watch which lanes stay open, and why.' },
      { who: 'renata', text: 'Somebody writes the rota so that nobody sits up there too long. Me, for now.' }, { who: 'una', text: 'One day you will judge the little ones their width, dear. Be kind. Be honest. It is the same thing.' }] },
    { name: 'Lifeguard', welcome: { by: "zeke", text: "Lifeguard! You set the lane ropes and you throw the ring in the drill. I will show you the ring. Four seconds, my best." }, does: 'Set the lane ropes to the plan and throw the ring in the rescue drill', tease: [
      { who: 'renata', text: 'A Senior writes the rota. Four guards, three chairs, and everybody has a reason. Start noticing the reasons.' }, { who: 'zeke', text: 'Renata does the swim tests. She fails people SO gently. I could never.' },
      { who: 'renata', text: 'A width is a width. No rope, no feet. Soon you will be the one who says pass.' }] },
    { name: 'Senior Lifeguard', welcome: { by: "renata", text: "Senior Lifeguard. You write the rota and you judge the swim tests. Kind and honest. It is the same thing." }, does: 'Write the rota under everybody\'s constraints, and judge the swim test' }],
  tasks: [
    { id: 'family_hour', name: 'Guard Family Hour', station: 'guard_chair', minutes: 12, anim: 'stand', bonus: 2.5, tier: 1, countsAs: 3 },
    { id: 'ring_drill', name: 'The Ring Drill', station: 'pool_edge', minutes: 3, anim: 'work', bonus: 1, tier: 2 },
    { id: 'swim_test', name: 'Judge a Swim Test', station: 'pool_edge', minutes: 4, anim: 'stand', bonus: 1.5, tier: 3 }],
  sets: { family: 'Family Hour' },
  firstDay: { by: "renata", hello: "First day. Zeke shows you the chair. I show you the water. A good day is one where nothing happens. Count heads.",
    phases: { open: "Opening. Test the water before anybody is in it.", build: "Lane swim. Up in the chair. Watch the quiet ones.", rush: "Family hour. Forty heads. Count them every ten seconds.", lull: "The quiet afternoon. Water test, wet deck.", close: "Closing. Last swimmers out. One more look at the bottom." }, bye: "Nothing happened today. Perfect. Do it again tomorrow." },
  games: {
    scan: { teach: { by: "renata", lines: ["Everybody splashes. One has gone still.", "Find the quiet one. Tap them.", "Bottom first, then the surface. Do not stare."] }, title: 'Scan the Pool', hint: 'Somebody has gone quiet among the splashing. Tap them.', tier: 1, make: scanGame, verdicts: ['Look at the quiet ones', 'Found, slowly', 'Found', 'Nothing happened. Perfect.'] },
    whistle: { teach: { by: "zeke", lines: ["Tap the one RUNNING and the one curling up to bomb.", "Before they do it. Leave the walkers.", "Whistle less than you want to."] }, title: 'The Whistle', hint: 'Tap the runner and the one about to bomb. Leave the walkers.', tier: 1, make: whistleGame },
    test: { teach: { by: "renata", lines: ["The vial has turned a color.", "Hold it against the chart of five squares.", "Tap the square of the same color."] }, title: 'Test the Water', hint: 'Tap the chart square that matches the color in the vial.', tier: 1, make: testGame },
    ropes: { teach: { by: "zeke", lines: ["The plan shows lanes and open water.", "A rope between every two lanes. Tap a line.", "No rope where both sides are OPEN water."] }, title: 'The Lane Ropes', hint: 'Tap a line to add or remove a rope. Open water has none.', tier: 2, make: ropesGame },
    ring: { teach: { by: "zeke", lines: ["The red aim slides along the pool edge.", "Tap THROW when it is level with the swimmer.", "Early or late and the ring lands in empty water."] }, title: 'The Ring', hint: 'Tap THROW when the red aim is level with the swimmer.', tier: 2, make: ringGame },
    rota: { teach: { by: "renata", lines: ["Four guards, three chairs: one rests each hour.", "Tap who rests when. Everybody rests once.", "Read the notes. Each guard has a reason."] }, title: 'The Rota', hint: 'Tap who rests in each hour. Everybody once, and meet the notes.', tier: 3, tall: true, make: rotaGame },
    swimtest: { teach: { by: "una", lines: ["Watch the whole width before you decide.", "PASS: all the way, no rope, no feet down.", "A rest on the back is allowed, dear."] }, title: 'The Swim Test', hint: 'Watch the whole width. Then: pass, or not yet?', tier: 3, make: swimtestGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game, any: 1 }, so))] }) }, o);
    const fill = { id: 'fill', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1); return n % 3 === 0 ? { title: 'A wet deck', steps: [s('mop_deck')] } : n % 3 === 1 ? { title: 'Back in the chair', steps: [s('scan_pool', { any: 1, game: 'scan' })] } : { title: 'Somebody is about to run', steps: [s('whistle', { any: 1, game: 'whistle' })] }; } };
    return [
      { id: 'open', name: 'Opening the pool', share: .13, say: 'Renata: "Bottom first. Then the surface. Then the people who are waving at you."', must: [one('test', 'water_test', 'test', 'The morning water test'), t >= 2 ? one('ropes', 'lane_ropes', 'ropes', 'Ropes in for lane swim') : one('first', 'scan_pool', 'scan', 'First swimmers in: Mrs. Pettibone, lane one')] },
      { id: 'build', name: 'Lane swim', share: .24, say: 'Una: "Twenty lengths, dear. I do not hurry. The water is not going anywhere."', stream: [
        one('scan', 'scan_pool', 'scan', 'Your turn in the high chair', { every: [55, 75], first: 3 }), one('whistle', 'whistle', 'whistle', 'Feet slapping on the deck', { every: [300, 300], first: 30, limit: 1 }), fill] },
      { id: 'rush', name: 'Family hour', share: .27, say: 'Zeke: "Forty heads. Forty. I count them in my sleep now. In my SLEEP."', stream: [
        { id: 'family', every: [300, 300], first: 3, limit: 1, make: () => ({ title: 'Family hour: every lane full', steps: [s('family_hour', { run: familyHour, as: 'family' })] }) },
        t >= 2 ? one('ropes', 'lane_ropes', 'ropes', 'Ropes out for open water', { every: [300, 300], first: 55, limit: 1 }) : one('whistle', 'whistle', 'whistle', 'A queue for the diving board', { every: [300, 300], first: 55, limit: 1 }), fill] },
      { id: 'lull', name: 'The quiet afternoon', share: .18, say: 'Renata: "Chlorine is a little low. I can smell it. Test it and tell me I am right."', stream: [
        one('test', 'water_test', 'test', 'The afternoon water test', { every: [300, 300], first: 3, limit: 1 }), one('width', 'swim_test', 'swimtest', 'Three children for their width', { tier: 3, every: [300, 300], first: 28, limit: 1 }), one('drill', 'ring_drill', 'ring', 'The ring drill, with an audience', { tier: 2, every: [300, 300], first: 50, limit: 1 }), fill] },
      { id: 'close', name: 'Closing', share: .18, say: 'Renata: "Nothing happened today. Good. Do it again tomorrow."', must: [
        one('last', 'scan_pool', 'scan', 'The last swimmers'), t >= 3 ? one('rota', 'rota', 'rota', 'Tomorrow\'s rota') : one('closetest', 'water_test', 'test', 'The closing water test')], stream: [fill] }];
  },
  goals: [
    { id: 'quiet', text: 'Every quiet swimmer found', bonus: 5, test: q => q.count('scan') > 0 && q.min('scan') >= .85 },
    { id: 'family', text: 'Family hour: 2 stars or better', bonus: 5, test: q => q.count('family') > 0 && q.min('family') >= .55 },
    { id: 'less', text: 'No walker whistled at', bonus: 3, test: q => q.count('whistle') > 0 && q.min('whistle') >= .9 },
    { id: 'water', text: 'Every water test read right', bonus: 3, test: q => q.count('test') > 0 && q.avg('test') >= .85 },
    { id: 'lists', text: 'Opened and closed properly', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'ring', tier: 2, text: 'The ring lands first time, every time', bonus: 4, test: q => q.count('ring') > 0 && q.min('ring') >= .9 },
    { id: 'rota', tier: 3, text: 'A rota nobody argues with', bonus: 4, test: q => q.count('rota') > 0 && q.min('rota') >= .95 }],
  pace: 3,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  scan: ["Renata: \"Nothing got past you.\"", "Renata: \"Keep the eyes moving. Never stare.\""],
  whistle: ["One blast, right place. They listened.", "Renata: \"Whistle for the rule, not for the noise.\""],
  test: ["Renata: \"The water is right. Log it.\"", "Renata: \"Read the strip against the card again.\""],
  ropes: ["The lanes are straight and tight.", "Zeke: \"That rope sags. Swimmers will cross.\""],
  ring: ["Right on them. Renata lets out a breath.", "Renata: \"Short. Throw past them and draw it back.\""],
  rota: ["Renata: \"Everyone gets a break and the chair is never empty.\"", "Renata: \"You left the chair empty at four.\""],
  swimtest: ["Una: \"Fair marks. They earned the deep end.\"", "Una: \"Too kind. The deep end is not kind.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
