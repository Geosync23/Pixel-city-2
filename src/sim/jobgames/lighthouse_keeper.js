// lighthouse_keeper.js — the KEEPER'S ASSISTANT at Gull Point (a NEW job: data in src/story/newjobs/_lighthouse_keeper.js) as its own little game (docs/JOBS_OVERHAUL.md).
//
// DESIGN. The fantasy: the watch room of the Gull Point Light at dusk, with Silas Marrow, who says little and means all of it. "The light has not missed a
// night since 1889." The work is small, exact and by hand. The core loop: WIND the clockwork (forty turns, counted, and not one more), climb to the lantern and
// TRIM AND LIGHT the lamp (a square wick, a steady flame), and LOG every ship that passes from the lights she shows. Over a shift: dusk and the lighting, the
// evening traffic, A BOAT IN THE DARK (the pilot boat Kittiwake needs talking in past the point: one ticket, her lights, then the channel), the long watch, and
// midnight. Tier 2 (Assistant Keeper): the fog signal (the night's pattern, on the minute) and answering a ship with flags from the code book. Tier 3 (Watch
// Keeper) is RESPONSIBILITY: reading the glass, the wind and the visibility and deciding which warning to hoist, and working out the oil order before Mose's
// boat comes. The thing people remember: the radio crackling, "Gull Point, are you lit?", and being the one who answers.
//
// GAMES (id, tier): wind 1 (hold to wind, count the turns yourself, stop on forty), lamp 1 (snip the wick square, then hold the flame in the band), ships 1
// (name the ship from her lights), guide 1 (call port and starboard to keep the boat on the leading line), fog 2 (the pattern, as the hand reaches the top),
// flags 2 (find her flag in the code book, hoist the answer), storm 3 (the instruments against the warning card), oil 3 (how many cans to order).
// SET PIECES (`run` steps): `lightUp` (noted 'lighting'): up the ladder into `lighthouse_lantern`, the lamp game at the lens, down again where you stood.
// `bringIn` (noted 'pilot'): ships at the telescope -> fog at the clockwork (tier 2+) -> guide at the radio.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { shell, frame, walkTo, walkToStation, arrow, closing } from './_station_agent_kit.js';

const JOB = 'lighthouse_keeper', NIGHT = '#0f1830', SEA = '#16264a', BRASS = '#d8a848', LAMP = '#fff0a8';
const stars = g => { for (let i = 0; i < 16; i++) K.R(g, (i * 47) % 178, (i * 31) % 40 + 2, 1, 1, '#ffffff'); };

/* ---------------------------------------------------------------- 1. forty turns ---------------------------------------------------------------- */
function windGame(E, ctx) {
  const BT = [50, 84, 80, 22], SHOW = Math.round(14 - 8 * E.d);
  E.cap('Silas: "Forty turns. Not thirty-nine. The clockwork knows." Hold to wind. The counter stops helping after ' + SHOW + ': count them yourself.');
  return shell(E, { n: 1, secs: 26, pause: 1.2,
    start() { return { n: 0, held: false, rate: 4.2 + 1.2 * E.d, ph: Math.random() * 6 }; },
    tick(dt, S) { const r = S.r; if (r.held) { r.n += dt * r.rate * (1 + .25 * Math.sin(S.e * 1.7 + r.ph)); if (r.n >= 46) { r.held = false; fin(S); } } },
    draw(g, S) {
      const r = S.r, n = Math.floor(r.n), a = r.n * 6.283; K.R(g, 0, 0, 180, 110, '#3a2a1a'); K.box(g, 14, 10, 70, 66, '#5a4a3a'); K.disc(g, 49, 43, 26, K.INK); K.disc(g, 49, 43, 24, BRASS); for (let i = 0; i < 12; i++) K.R(g, 49 + Math.cos(a / 4 + i * .5236) * 22 - 1, 43 + Math.sin(a / 4 + i * .5236) * 22 - 1, 3, 3, '#8a6a1a'); K.disc(g, 49, 43, 6, '#8a6a1a');
      K.line(g, 49, 43, 49 + Math.cos(a) * 20, 43 + Math.sin(a) * 20, K.INK, 2); K.disc(g, 49 + Math.cos(a) * 20, 43 + Math.sin(a) * 20, 3, '#8a2a36'); K.R(g, 96, 10, 4, 62, '#b8ad92'); K.box(g, 90, 14 + Math.min(40, r.n), 16, 14, '#5b5566');
      K.box(g, 114, 14, 58, 30, '#24212c'); K.text(g, S.wait > 0 || n < SHOW ? String(n) : (Math.floor(r.n * 2) % 2 ? 'TICK' : '....'), 143, 22, '#8fe08a', { s: 2, align: 'c' }); K.text(g, 'TURNS', 143, 48, '#f4e9cf', { align: 'c' }); if (n === 31 && S.wait <= 0) K.text(g, 'AHOY THE LIGHT!', 143, 60, '#ffd84a', { align: 'c' });
      K.btn(g, BT, r.held ? 'WINDING' : n ? 'LET GO = DONE' : 'HOLD TO WIND', { on: r.held, col: '#f2d470' });
    },
    down(x, y, S) { if (K.hit(BT, x, y, 4)) S.r.held = true; }, up(x, y, S) { const r = S.r; if (!r.held) return; r.held = false; if (r.n < 4) { r.n = 0; return; } fin(S); },
    want(S) { const r = S.r; return { type: 'hold', x: 90, y: 95, ready: true, release: r.n >= 40 }; } });
  function fin(S) { const n = Math.floor(S.r.n), off = Math.abs(n - 40); E.cap(off === 0 ? 'Forty. Silas nods, once.' : n > 40 ? n + '. The spring groans. Silas: "Not one more, I said."' : n + '. Silas: "People skip thirty-one."'); S.t = Math.max(S.t, S.secs * .31); S.end([1, .9, .65, .45][off] || .2, 49, 43); }   /* one turn either way still runs the night (3 stars); the goal 'exactly forty' wants the full mark */
}

/* ---------------------------------------------------------------- 2. trim and light the lamp ---------------------------------------------------------------- */
function lampGame(E, ctx) {
  const SN = [50, 86, 80, 20], UP = [30, 84, 34, 22], DN = [116, 84, 34, 22], LO = .45, HI = .7;
  E.cap('First the wick: SNIP as the blades cross the white line, so it is cut square. Then the flame: keep it in the gold band.');
  return shell(E, { n: 1, secs: 24, pause: 1.2,
    start() { return { stage: 0, snip: 0, h: .2, v: 0, good: 0, need: 3.2, e0: 0 }; },
    tick(dt, S) { const r = S.r; if (r.stage !== 1) return; r.v += (Math.random() - .5) * 1.6 * dt * (1 + E.d); r.v *= 1 - 1.5 * dt; r.h = K.clamp(r.h + r.v * dt + Math.sin(S.e * 2.1) * .05 * dt, 0, 1); if (r.h >= LO && r.h <= HI) r.good += dt; if (r.good >= r.need) { E.cap('A steady flame. The lens takes it and throws it eighteen miles.'); S.end(.5 * r.snip + .5, 90, 40); } },
    timeout(S) { const r = S.r; S.end(r.stage ? .5 * r.snip + .3 * r.good / r.need : 0); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, NIGHT); stars(g); K.box(g, 60, 60, 60, 20, BRASS); K.R(g, 84, 44, 12, 18, '#f4f0e8');
      if (r.stage === 0) { for (let x = 84; x < 96; x += 2) K.R(g, x, 38 + ((x * 7) % 5), 2, 8, '#f4f0e8'); K.R(g, 70, 44, 40, 1, '#ffffff'); const by = 44 + Math.sin(S.e * (2.6 + 1.4 * E.d)) * 12; K.R(g, 62, by, 56, 2, '#b8bcc0'); K.disc(g, 122, by + 1, 4, '#8a2a36'); K.btn(g, SN, 'SNIP', { col: '#f2d470' }); }
      else { const fh = 6 + r.h * 30; K.R(g, 126, 20, 8, 50, '#24212c'); K.R(g, 127, 20 + 50 * (1 - HI), 6, 50 * (HI - LO), K.GOLD); K.R(g, 125, 20 + 50 * (1 - r.h), 10, 2, '#ffffff'); g.globalAlpha = .25; K.disc(g, 90, 40, 12 + fh / 2, LAMP); g.globalAlpha = 1;
        K.R(g, 87, 44 - fh, 6, fh, '#f28a30'); K.R(g, 88, 46 - fh * .8, 4, fh * .7, '#ffd84a'); if (r.h > HI) for (let i = 0; i < 3; i++) K.disc(g, 90 + Math.sin(S.e * 3 + i) * 4, 30 - fh - i * 7, 3, '#5b5566'); K.btn(g, UP, null, { col: '#f2d470' }); arrow(g, 47, 95, 0, K.INK, 2); K.btn(g, DN, null, { col: '#f2d470' }); arrow(g, 133, 95, 2, K.INK, 2); K.text(g, r.h > HI ? 'SMOKING' : r.h < LO ? 'TOO LOW' : 'STEADY ' + (r.need - r.good).toFixed(1), 90, 92, r.h > HI || r.h < LO ? '#ff8a7a' : '#8fe08a', { align: 'c' }); }
    },
    down(x, y, S) { const r = S.r; if (r.stage === 0) { if (!K.hit(SN, x, y, 3)) return; const off = Math.abs(Math.sin(S.e * (2.6 + 1.4 * E.d)) * 12); r.snip = off <= 2.5 ? 1 : off <= 5 ? .6 : .2; E.cap(r.snip === 1 ? 'Square. Now light it.' : 'A little ragged. "A ragged flame is a rumor." Light it anyway.'); r.stage = 1; return; }
      if (K.hit(UP, x, y, 2)) r.v += .22; else if (K.hit(DN, x, y, 2)) r.v -= .22; },
    want(S) { const r = S.r; if (r.stage === 0) { const off = Math.abs(Math.sin((S.e + .04) * (2.6 + 1.4 * E.d)) * 12); return off < 1.6 ? { type: 'tap', x: 90, y: 96, ready: true } : { ready: false }; } const p = r.h + r.v * .5, mid = (LO + HI) / 2; return p < mid - .07 ? { type: 'tap', x: 47, y: 95, ready: true } : p > mid + .07 ? { type: 'tap', x: 133, y: 95, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 3. log the ship from her lights ---------------------------------------------------------------- */
const SHIP = [['FISHING BOAT', ['#ff4a3a', '#ffffff']], ['PILOT BOAT', ['#ffffff', '#ff4a3a']], ['STEAMER', ['#ffffff', '#ffffff']], ['TRAWLER', ['#4ae06a', '#ffffff']], ['TUG AND TOW', ['#ffffff', '#ffffff', '#ffffff']], ['NOT UNDER COMMAND', ['#ff4a3a', '#ff4a3a']]];
function shipsGame(E, ctx) {
  const kinds = ctx.tier >= 2 ? SHIP : SHIP.slice(0, 4), orect = j => [4 + (j % 2) * 88, 60 + Math.floor(j / 2) * 16, 84, 14]; let last = -1;
  E.cap('Silas: "Log it as you saw it, not as you expected it." Read her masthead lights, top to bottom, against the card.');
  return shell(E, { n: 3, secs: 10.5 - 3 * E.d,
    start() { let k; do { k = K.irnd(0, kinds.length - 1); } while (k === last); last = k; return { k, dir: K.pick([-1, 1]), x0: K.irnd(30, 50), pick: -1 }; },
    draw(g, S) {
      const r = S.r, x = 46 + r.dir * (S.e * 3 - 12); K.R(g, 0, 0, 180, 110, '#24212c'); K.disc(g, 46, 30, 27, K.INK); K.disc(g, 46, 30, 25, NIGHT); K.R(g, 22, 38, 48, 14, SEA); K.R(g, x - 8, 36, 16, 3, '#0a1020'); SHIP[kinds === SHIP ? r.k : r.k][1].forEach((c, i) => { K.R(g, x - 1, 16 + i * 6, 3, 3, c); K.R(g, x, 15 + i * 6, 1, 5, c); }); K.R(g, x + r.dir * 6, 34, 2, 2, r.dir < 0 ? '#ff4a3a' : '#4ae06a');
      K.card(g, 78, 4, 98, 52, '#fff4dc'); kinds.forEach((s, i) => { s[1].forEach((c, j) => { K.R(g, 82 + j * 5, 8 + i * 8, 4, 4, K.INK); K.R(g, 83 + j * 5, 9 + i * 8, 2, 2, c); }); K.text(g, s[0], 100, 8 + i * 8, K.INK); });
      kinds.forEach((s, j) => { const q = orect(j); K.btn(g, q, s[0], { on: r.pick === j }); if (S.wait > 0 && j === r.k) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, j = kinds.findIndex((_, i) => K.hit(orect(i), x, y)); if (j < 0) return; r.pick = j; if (j === r.k) E.cap('In the book: one ' + kinds[j][0].toLowerCase() + ', ' + (r.dir < 0 ? 'outbound' : 'inbound') + ', all well.'); S.end(j === r.k ? 1 : 0, x, y); },
    want(S) { const q = orect(S.r.k); return { type: 'tap', x: q[0] + 42, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- 4. talk her in ---------------------------------------------------------------- */
function guideGame(E, ctx) {
  const PB = [6, 86, 78, 20], SB = [96, 86, 78, 20], amp = 34 + 12 * E.d, BY = 66, T = 13, ph = Math.random() * 6;
  const cx = (t, dy) => 90 + amp * Math.sin(.55 * (t + dy / 22) + ph) + 12 * Math.sin(1.3 * (t + dy / 22));
  E.cap('Kittiwake: "Gull Point, I cannot see my own bow." Call PORT or STARBOARD to keep her on the white leading line, between the rocks.');
  return shell(E, { n: 1, secs: T, pause: 1.2,
    start() { return { x: cx(0, 0), vx: 0, good: 0, hit: 0, said: '' }; },
    tick(dt, S) { const r = S.r; r.vx *= 1 - 1.6 * dt; r.x = K.clamp(r.x + (r.vx + 5 * Math.sin(S.e * .9)) * dt, 6, 174); const off = Math.abs(r.x - cx(S.e, 0)); if (off < 15) r.good += dt; else if (off > 24) r.hit += dt; },
    timeout(S) { const r = S.r, q = K.clamp((r.good / T - .35) / .55); S.t = S.secs; E.cap(q >= .85 ? 'Kittiwake: "Clear of the point. Thank you, Gull Point. Whoever you are."' : 'Kittiwake: "Clear of the point. A little close to the Sisters. But clear."'); S.end(q - .001, r.x, BY); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 84, SEA); for (let y = 0; y < 84; y += 4) { const c = cx(S.e, BY - y); K.R(g, 0, y, Math.max(0, c - 24), 4, '#2a2733'); K.R(g, c + 24, y, 180, 4, '#2a2733'); if ((y / 4) % 2) K.R(g, c, y, 1, 3, '#f4f0e8'); }
      g.globalAlpha = .18; K.R(g, 0, 0, 180, 84, '#c8d0d8'); g.globalAlpha = 1; const on = Math.abs(r.x - cx(S.e, 0)) < 15; K.R(g, r.x - 3, BY - 6, 7, 12, '#f4f0e8'); K.R(g, r.x - 1, BY - 9, 3, 3, '#f4f0e8'); K.R(g, r.x - 4, BY, 2, 2, '#ff4a3a'); K.R(g, r.x + 3, BY, 2, 2, '#4ae06a'); K.R(g, r.x, BY - 12, 1, 3, '#ffffff');
      K.text(g, on ? 'ON THE LINE' : 'OFF THE LINE', 4, 5, on ? '#8fe08a' : '#ff8a7a'); K.text(g, Math.max(0, Math.ceil(S.t)) + ' S', 176, 5, '#ffffff', { align: 'r' }); K.btn(g, PB, 'PORT', { col: '#f8b0a8' }); arrow(g, 18, 96, 3, K.INK, 1); K.btn(g, SB, 'STARBOARD', { col: '#bfe8a8' }); arrow(g, 164, 96, 1, K.INK, 1);
    },
    down(x, y, S) { const r = S.r; if (K.hit(PB, x, y, 2)) r.vx = -30; else if (K.hit(SB, x, y, 2)) r.vx = 30; },
    want(S) { const r = S.r, d = r.x + r.vx * .25 - cx(S.e + .35, 0); return d > 5 ? { type: 'tap', x: 45, y: 96, ready: true } : d < -5 ? { type: 'tap', x: 135, y: 96, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 5. the fog signal ---------------------------------------------------------------- */
const PATS = ['LLS', 'LSL', 'SLL', 'LSS', 'SSL', 'SLS'];
function fogGame(E, ctx) {
  const LB = [8, 84, 78, 22], SB = [94, 84, 78, 22], per = 5 - 1.2 * E.d, pat = K.pick(PATS), REP = 3;
  E.cap('Fog. Tonight\'s signal is on the card. Sound it every time the hand reaches the top: LONG and SHORT, in that order.');
  return shell(E, { n: 1, secs: per * REP + 4, pause: 1.2,
    start() { return { rep: 0, k: 0, t0: -1, sum: 0, late: 0, horn: 0 }; },
    tick(dt, S) { const r = S.r, due = (r.rep + 1) * per; r.horn = Math.max(0, r.horn - dt); if (r.rep >= REP) return; if ((r.k === 0 && S.e > due + 1) || (r.k > 0 && S.e > r.t0 + 3)) { S.buzz(); E.cap('A minute of silence in the fog. Somewhere a pilot is listening for you.'); next(S, 0); } },
    draw(g, S) {
      const r = S.r, a = (S.e / per) * 6.283 - 1.5708; K.R(g, 0, 0, 180, 110, '#5b6470'); g.globalAlpha = .5; for (let i = 0; i < 6; i++) K.R(g, (i * 53 + S.e * 6) % 200 - 20, 6 + i * 13, 70, 7, '#c8d0d8'); g.globalAlpha = 1;
      K.disc(g, 44, 44, 27, K.INK); K.disc(g, 44, 44, 25, '#f4f0e8'); K.R(g, 38, 18, 13, 5, K.GOLD); K.line(g, 44, 44, 44 + Math.cos(a) * 21, 44 + Math.sin(a) * 21, '#8f1f1b', 2); K.disc(g, 44, 44, 2, K.INK);
      K.card(g, 82, 8, 92, 40, '#fff4dc'); K.text(g, 'TONIGHT\'S SIGNAL', 128, 12, '#8a8272', { align: 'c' }); pat.split('').forEach((c, i) => { const x = 92 + i * 26, done = i < r.k; K.R(g, x, 26, c === 'L' ? 20 : 8, 6, done ? K.GOOD : K.INK); K.text(g, c === 'L' ? 'LONG' : 'SHORT', x, 36, '#5b5566'); });
      K.text(g, 'MINUTE ' + Math.min(REP, r.rep + 1) + ' OF ' + REP, 128, 56, '#ffffff', { align: 'c' }); if (r.horn > 0) K.text(g, 'BOOOOM', 128, 66, '#ffd84a', { align: 'c' }); K.btn(g, LB, 'LONG', { col: '#f2d470' }); K.btn(g, SB, 'SHORT', { col: '#f2d470' });
    },
    down(x, y, S) { const r = S.r, c = K.hit(LB, x, y, 1) ? 'L' : K.hit(SB, x, y, 1) ? 'S' : ''; if (!c || r.rep >= REP) return; const due = (r.rep + 1) * per; r.horn = .3;
      if (r.k === 0) { if (S.e < due - .9) { S.buzz(); E.cap('Not yet. On the minute: when the hand is at the top.'); return; } r.t0 = S.e; r.late = Math.abs(S.e - due) <= .45 ? 0 : 1; }
      if (c !== pat[r.k]) { S.buzz(); E.cap('That was not tonight\'s signal. A ship counts the blasts.'); return next(S, .15); } r.k++; if (r.k >= 3) next(S, r.late ? .7 : 1); },
    want(S) { const r = S.r; if (r.rep >= REP) return { ready: false }; const due = (r.rep + 1) * per; if (r.k === 0 && (S.e < due - .12 || S.e > due + .3)) return { ready: false }; return { type: 'tap', x: pat[r.k] === 'L' ? 47 : 133, y: 95, ready: true }; } });
  function next(S, q) { const r = S.r; r.sum += q; r.rep++; r.k = 0; r.t0 = -1; if (r.rep >= REP) { S.t = S.secs; S.end(r.sum / REP - .001, 44, 44); } }
}

/* ---------------------------------------------------------------- 6. answer with flags ---------------------------------------------------------------- */
const FL = { A: ['#ffffff', '#3b82d6', 'v'], B: ['#d8342e', '#d8342e', 'v'], C: ['#3b82d6', '#ffffff', 'h3'], D: ['#f2c230', '#3b82d6', 'h3'], K: ['#f2c230', '#3b82d6', 'v'], N: ['#3b82d6', '#ffffff', 'ch'], U: ['#d8342e', '#ffffff', 'ch'], Y: ['#f2c230', '#d8342e', 'h3'] }, FK = Object.keys(FL);
const ASKS = ['IS THE HARBOR OPEN?', 'I NEED A PILOT.', 'WHAT IS YOUR WEATHER?', 'IS THE FERRY RUNNING?', 'I AM COMING IN.', 'HAVE YOU ANY MAIL FOR ME?', 'KEEP CLEAR OF ME.', 'GOOD EVENING, GULL POINT.'];
function flag(g, L, x, y, w = 18, h = 12) { const f = FL[L]; K.R(g, x - 1, y - 1, w + 2, h + 2, K.INK); K.R(g, x, y, w, h, f[0]); if (f[2] === 'v') K.R(g, x + w / 2, y, w / 2, h, f[1]); else if (f[2] === 'h3') K.R(g, x, y + h / 3, w, h / 3, f[1]); else { K.R(g, x, y, w / 2, h / 2, f[1]); K.R(g, x + w / 2, y + h / 2, w / 2, h / 2, f[1]); } }
function flagsGame(E, ctx) {
  const lrect = k => [8 + (k % 4) * 42, 116 + Math.floor(k / 4) * 21, 38, 19];
  E.cap('A ship has hoisted a flag. Find it in the code book, read what she asks, and hoist the answer the book gives.');
  return shell(E, { n: 3, secs: 12 - 3 * E.d,
    start() { const ask = K.sample(FK, 4), ans = K.sample(FK, 4), q = K.sample(ASKS, 4), k = K.irnd(0, 3); return { book: ask.map((a, i) => ({ a, r: ans[i], q: q[i] })), k, pick: '' }; },
    draw(g, S) {
      const r = S.r, b = r.book[r.k]; K.R(g, 0, 0, 180, 160, NIGHT); stars(g); K.R(g, 0, 40, 180, 8, SEA); K.R(g, 20, 34, 30, 6, '#0a1020'); K.R(g, 34, 8, 1, 28, '#f4f0e8'); flag(g, b.a, 36, 10, 20, 13); K.text(g, 'SHE SHOWS:', 62, 14, '#ffffff'); if (S.wait > 0) { K.R(g, 150, 4, 1, 34, '#f4f0e8'); flag(g, r.pick || b.r, 128, 6, 20, 13); }
      K.card(g, 4, 52, 172, 58, '#fff4dc'); K.text(g, 'CODE BOOK', 8, 55, '#8a8272'); K.text(g, 'ANSWER', 172, 55, '#8a8272', { align: 'r' }); r.book.forEach((e, i) => { const y = 63 + i * 11; flag(g, e.a, 8, y, 14, 8); K.text(g, e.q.slice(0, 27), 26, y + 2, K.INK); flag(g, e.r, 156, y, 14, 8); });
      FK.forEach((L, k) => { const q = lrect(k); K.btn(g, q, null, { on: r.pick === L }); flag(g, L, q[0] + 10, q[1] + 3, 18, 12); if (S.wait > 0 && L === b.r) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, k = FK.findIndex((_, i) => K.hit(lrect(i), x, y)); if (k < 0) return; r.pick = FK[k]; const b = r.book[r.k]; E.cap(FK[k] === b.r ? 'She asked: "' + b.q.toLowerCase() + '" Up goes the answer. She dips her flag.' : 'That is not the answer in the book. She hoists her question again.'); S.end(FK[k] === b.r ? 1 : 0, x, y); },
    want(S) { const q = lrect(FK.indexOf(S.r.book[S.r.k].r)); return { type: 'tap', x: q[0] + 19, y: q[1] + 9, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. which warning to hoist ---------------------------------------------------------------- */
const WARN = ['GALE CONE', 'FOG SIGNAL', 'SMALL CRAFT', 'ALL CLEAR'];
function stormGame(E, ctx) {
  const brect = k => [6 + (k % 2) * 86, 72 + Math.floor(k / 2) * 18, 82, 16]; let last = -1, sky = ''; try { sky = String(G.weather.current().name || '').toUpperCase(); } catch (e) { sky = ''; }
  E.cap('The glass, the wind, the visibility. Read down the warning card from the top: the first line that is true is the one to hoist.');
  return shell(E, { n: 4, secs: 10 - 3 * E.d,
    start() { let a; do { a = K.irnd(0, 3); } while (a === last); last = a; const fall = a === 0 && Math.random() < .5, wind = a === 0 && !fall ? K.irnd(34, 48) : a === 2 ? K.irnd(22, 33) : K.irnd(4, 21), vis = a === 1 ? +(K.irnd(1, 9) / 10).toFixed(1) : K.irnd(2, 12); return { a, fall, wind, vis, hpa: K.irnd(985, 1022), trend: K.pick(['STEADY', 'STEADY', 'RISING']), pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#3a2a1a'); K.card(g, 4, 5, 78, 62, '#f4e9cf'); K.text(g, 'GLASS ' + r.hpa, 8, 9, K.INK); K.text(g, r.fall ? 'FALLING FAST' : r.trend, 8, 17, r.fall ? '#8f1f1b' : '#2f7a2a'); K.text(g, 'WIND ' + r.wind + ' KNOTS', 8, 29, K.INK); K.text(g, 'SEES ' + r.vis + ' MILES', 8, 41, K.INK); K.text(g, sky ? 'SKY: ' + sky.slice(0, 12) : 'SKY: DARK', 8, 53, '#8a8272');
      K.card(g, 86, 5, 90, 62, '#eaf6fb'); ['GALE: WIND 34+, OR', ' GLASS FALLING FAST', 'FOG: SEES UNDER 1', 'SMALL CRAFT:', ' WIND 22 TO 33', 'ELSE: ALL CLEAR'].forEach((l, i) => K.text(g, l, 89, 9 + i * 9, K.INK));
      WARN.forEach((w, k) => { const q = brect(k); K.btn(g, q, w, { on: r.pick === k }); if (S.wait > 0 && k === r.a) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const k = WARN.findIndex((_, i) => K.hit(brect(i), x, y)); if (k < 0) return; S.r.pick = k; S.end(k === S.r.a ? 1 : 0, x, y); },
    want(S) { const q = brect(S.r.a); return { type: 'tap', x: q[0] + 41, y: q[1] + 8, ready: true }; } });
}

/* ---------------------------------------------------------------- 8. the oil order ---------------------------------------------------------------- */
function oilGame(E, ctx) {
  const orect = j => [6 + j * 43, 84, 40, 20];
  E.cap('Mose brings what you order and nothing else. Enough oil for every night until his next boat, and the spare cans on top.');
  return shell(E, { n: 3, secs: 15 - 4 * E.d,
    start() { const burn = K.irnd(2, 4), nights = K.irnd(4, 9), spare = K.irnd(1, 3), have = K.irnd(3, burn * nights - 2), need = burn * nights + spare - have, opts = K.shuffle([...new Set([need, need - spare, need + have > 30 ? need - 2 : burn * nights, need + burn, need + 1])].filter(v => v > 0)).slice(0, 4); if (!opts.includes(need)) opts[0] = need; return { burn, nights, spare, have, need, opts: K.shuffle(opts), pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#3a2a1a'); K.card(g, 4, 5, 172, 46, '#f4e9cf'); ['THE LAMP BURNS ' + r.burn + ' CANS A NIGHT.', 'MOSE COMES IN ' + r.nights + ' NIGHTS.', 'KEEP ' + r.spare + ' SPARE ON TOP.', 'IN THE STORE NOW: ' + r.have + ' CANS.'].forEach((l, i) => K.text(g, l, 8, 10 + i * 10, i === 3 ? '#234f8a' : K.INK));
      for (let i = 0; i < Math.min(r.have, 24); i++) { K.box(g, 8 + (i % 24) * 7, 56, 6, 10, '#d8342e'); K.R(g, 10 + (i % 24) * 7, 54, 2, 2, K.INK); } K.text(g, 'HOW MANY CANS TO ORDER?', 90, 73, '#f4e9cf', { align: 'c' });
      r.opts.forEach((v, j) => { const q = orect(j); K.btn(g, q, String(v), { on: r.pick === j }); if (S.wait > 0 && v === r.need) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, j = r.opts.findIndex((_, i) => K.hit(orect(i), x, y)); if (j < 0) return; r.pick = j; if (r.opts[j] !== r.need) E.cap(r.burn + ' times ' + r.nights + ', plus ' + r.spare + ', less the ' + r.have + ' in the store: ' + r.need + '.'); S.end(r.opts[j] === r.need ? 1 : 0, x, y); },
    want(S) { const q = orect(S.r.opts.indexOf(S.r.need)); return { type: 'tap', x: q[0] + 20, y: q[1] + 10, ready: true }; } });
}

/* ---------------------------------------------------------------- the set pieces ---------------------------------------------------------------- */
async function lightUp(ctx) {
  const p = G.player, from = G.scene.id, back = { x: p.x, y: p.y, dir: p.dir }; let q = .6; toast('Silas: "The sun sets at its own convenience and we are there before it." Up the ladder.', 'info', 3000);
  try { await G.go('int:lighthouse_lantern'); try { const fx = G.scene.byTag && G.scene.byTag('lh_lens')[0]; if (fx && fx.use) await walkTo(G, fx.use.x, fx.use.y); } catch (e) { /* cosmetic */ } q = await ctx.play('lamp', { data: {} }); } catch (e) { console.error(e); }
  try { if (G.scene.id !== from) await G.go(from, back); } catch (e) { console.error(e); }
  if (q === null || q === undefined) { toast('The lamp is not lit yet: the ticket stays open.', 'info', 3000); return null; } toast(q >= .85 ? 'Lit on the minute. From the gallery you can see it reach the harbor.' : 'Lit. Silas trims it again when he thinks you are not looking.', q >= .85 ? 'good' : 'info', 3000); return q;
}
async function bringIn(ctx) {
  const qs = [], list = [['ships', 'lh_scope'], ...(ctx.tier >= 2 ? [['fog', 'lh_clockwork']] : []), ['guide', 'lh_radio']]; toast('The radio: "Gull Point, this is pilot boat Kittiwake. I have a freighter behind me. Are you lit?"', 'info', 3400);
  try { for (const [id, tag] of list) { await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data: { pilot: 1 } }); if (q === null || q === undefined) { toast('Kittiwake is still out there: the ticket stays open.', 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  return qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6;
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: JOB, rooms: ['lighthouse_lantern'],
  tiers: [
    { name: 'Lamp Trimmer', does: 'Wind the clockwork (forty turns), trim and light the lamp, log the ships, talk the pilot boat in', tease: [
      { who: 'silas', text: 'The fog signal is not for a first-year. A ship counts the blasts. Next grade, you may count them too.' }, { who: 'sunniva', text: 'Gull Point, I hoisted a question last night and nobody answered. Teach the new one the flags.' },
      { who: 'silas', text: 'I read the glass every hour and decide what to hoist. One day you will decide. Watch the needle.' }, { who: 'mose', text: 'He orders the oil himself. To the can! One day he will let you. Order plenty. I like the trip.' }] },
    { name: 'Assistant Keeper', welcome: { by: "silas", text: "Assistant Keeper. The fog signal and the flags are yours. Mose will show you the code book. Read it twice." }, does: 'Sound the fog signal on the minute, and answer ships with flags from the code book', tease: [
      { who: 'silas', text: 'A Watch Keeper reads glass, wind and sight, and hoists the warning. Start reading over my shoulder.' }, { who: 'mose', text: 'Somebody will have to do the oil sum when he goes ashore. He has been ashore four times.' },
      { who: 'sunniva', text: 'Gull Point, your gale cone went up ten minutes before the harbor\'s. That was Silas. Soon it is you.' }] },
    { name: 'Watch Keeper', welcome: { by: "silas", text: "Watch Keeper. You read the glass and hoist the warning, and you write the oil order. Mose brings only what you order." }, does: 'Decide which warning to hoist from the instruments, and work out the oil order' }],
  tasks: [
    { id: 'light_up', name: 'Climb and Light the Lamp', station: 'lh_lamp', minutes: 8, anim: 'work', bonus: 2, tier: 1, countsAs: 2 },
    { id: 'guide_in', name: 'Talk the Pilot Boat In', station: 'lh_radio', minutes: 12, anim: 'talk', bonus: 3, tier: 1, countsAs: 3 },
    { id: 'storm_watch', name: 'Read the Glass', station: 'lh_radio', minutes: 3, anim: 'read', bonus: 1.5, tier: 3 },
    { id: 'oil_order', name: 'Work Out the Oil Order', station: 'lh_board', minutes: 4, anim: 'read', bonus: 1.5, tier: 3 }],
  sets: { lighting: 'Light the Lamp', pilot: 'Bring Her In' },
  firstDay: { by: "silas", hello: "First evening. Forty turns, then the lamp, then we watch. That is the whole of it, and it is enough.",
    phases: { open: "Dusk. Wind the clockwork. Then up the ladder to light her.", build: "Evening traffic. Log every ship as you see her.", rush: "A boat in the dark. Kittiwake needs talking in.", lull: "The long watch. Cocoa at ten. It is a procedure.", close: "Midnight. Wind her for the small hours. Log the last ship." }, bye: "The light did not miss a night. Go home. I have her." },
  games: {
    wind: { teach: { by: "silas", lines: ["Hold to wind. Each turn clicks and is counted.", "Let go on forty exactly.", "The counter stops helping late on. Count yourself."] }, title: 'Forty Turns', hint: 'Hold to wind. Count the turns. Let go on forty exactly.', tier: 1, make: windGame, verdicts: ['The clockwork knows', 'Near enough to run', 'One out', 'Forty. Silas nods.'] },
    lamp: { teach: { by: "silas", lines: ["First the wick: blades swing across a white line.", "SNIP as they cross it, so the cut is square.", "Then keep the flame inside the gold band."] }, title: 'Trim and Light', hint: 'SNIP as the blades cross the white line. Then keep the flame in the gold.', tier: 1, make: lampGame },
    ships: { teach: { by: "silas", lines: ["She shows lights at the masthead, top to bottom.", "Find that pattern on the card.", "Tap what she is. As you saw it, not as you expect."] }, title: 'Log a Ship', hint: 'Read her lights against the card. Tap what she is.', tier: 1, make: shipsGame },
    guide: { teach: { by: "sunniva", lines: ["My boat drifts off the white leading line.", "Call PORT or STARBOARD to bring her back.", "Small corrections. Rocks on both sides."] }, title: 'Talk Her In', hint: 'Tap PORT or STARBOARD to keep the boat on the white line.', tier: 1, make: guideGame },
    fog: { teach: { by: "silas", lines: ["Tonight's signal is on the card: LONG and SHORT.", "When the hand reaches the top, sound it in order.", "Every time it comes round. Not before."] }, title: 'The Fog Signal', hint: 'When the hand reaches the top, tap tonight\'s LONG and SHORT in order.', tier: 2, make: fogGame },
    flags: { teach: { by: "mose", lines: ["A ship has run up a flag. Find it in the book.", "The book says what she asks, and the answer flag.", "Tap that answer flag in the locker."] }, title: 'Answer With Flags', hint: 'Find her flag in the book. Tap the answer flag in the locker.', tier: 2, tall: true, make: flagsGame },
    storm: { teach: { by: "silas", lines: ["Read the glass, the wind and the visibility.", "Go down the warning card from the top.", "The FIRST line that is true is the one to hoist."] }, title: 'Read the Glass', hint: 'Read the instruments against the card. Tap the warning to hoist.', tier: 3, make: stormGame },
    oil: { teach: { by: "mose", lines: ["Nights until my next boat, times cans a night.", "Add the spare cans. Take off what is in the store.", "Tap that number. I bring what you order. No more."] }, title: 'The Oil Order', hint: 'Nights times cans, plus the spare, less the store. Tap the number.', tier: 3, make: oilGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game, any: 1 }, so))] }) }, o);
    const fill = { id: 'fill', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1) % 6;   /* six in turn, so no game crowds the watch */
      return n === 1 ? { title: 'Lights off the point', steps: [s('log_ships', { game: 'ships' })] } : n === 2 ? { title: 'Chalk up the ship board', steps: [s('chalk_board')] }
        : n === 3 ? (t >= 2 ? { title: 'A bank of fog off the point', steps: [s('fog_signal', { game: 'fog', any: 1 })] } : { title: 'The weight is nearly down', steps: [s('wind_clockwork', { game: 'wind' })] })
        : n === 4 ? { title: 'The radio wants the weather', steps: [s('chalk_board'), s('weather_report')] } : n === 5 ? (t >= 2 ? { title: 'A hoist from a passing ship', steps: [s('answer_flags', { game: 'flags', any: 1 })] } : { title: 'Something inbound, slowly', steps: [s('log_ships', { game: 'ships' })] })
        : { title: 'The weight is nearly down', steps: [s('wind_clockwork', { game: 'wind' })] }; } };
    return [
      { id: 'open', name: 'Dusk', share: .15, say: 'Silas: "You are punctual. Good. Forty turns. Then the lamp. Then we watch."', must: [one('wind', 'wind_clockwork', 'wind', 'Wind the clockwork'), { id: 'light', make: () => ({ title: 'Light the lamp before the sun goes', steps: [s('light_up', { run: lightUp, as: 'lighting' })] }) }] },
      { id: 'build', name: 'Evening traffic', share: .22, say: 'Silas: "Red over white: fishing. White over red: pilot. You will dream of them."', stream: [
        one('ship', 'log_ships', 'ships', () => K.pick(['Lights off the point', 'Something inbound, slowly', 'The mail boat, perhaps']), { every: [300, 300], first: 3, limit: 1 }), one('flags', 'answer_flags', 'flags', 'A ship is asking something', { tier: 2, every: [300, 300], first: 28, limit: 1 }), one('glass', 'storm_watch', 'storm', 'The glass is doing something', { tier: 3, every: [300, 300], first: 52, limit: 1 }), fill] },
      { id: 'rush', name: 'A boat in the dark', share: .25, say: 'Captain Dahl: "Gull Point, Kittiwake. I have a tanker at the fairway buoy. Keep the light honest."', stream: [
        { id: 'pilot', every: [300, 300], first: 3, limit: 1, make: () => ({ title: 'Kittiwake needs talking in', steps: [s('guide_in', { run: bringIn, as: 'pilot' })] }) }, one('fog', 'fog_signal', 'fog', 'The fog is not lifting', { tier: 2, every: [300, 300], first: 62, limit: 1 }), fill] },
      { id: 'lull', name: 'The long watch', share: .14, say: 'Silas: "Cocoa at ten. It is not a reward. It is a procedure."', stream: [
        t >= 3 ? one('oil', 'oil_order', 'oil', 'The oil order for Mose', { every: [300, 300], first: 3, limit: 1 }) : one('ship2', 'log_ships', 'ships', 'A late trawler', { every: [300, 300], first: 3, limit: 1 }), fill] },
      { id: 'close', name: 'Midnight', share: .24, say: 'Silas: "Log it as you saw it, not as you expected it. Then go home. I have the light."', must: [
        one('rewind', 'wind_clockwork', 'wind', 'Wind her for the small hours'), t >= 3 ? one('report', 'storm_watch', 'storm', 'The midnight reading') : one('last', 'log_ships', 'ships', 'The last ship in the book')], stream: [fill] }];
  },
  goals: [
    { id: 'forty', text: 'Forty turns, exactly, every time', bonus: 4, test: q => q.count('wind') > 0 && q.min('wind') >= .95 },
    { id: 'lit', text: 'Lit on the minute: a square wick, a steady flame', bonus: 5, test: q => q.count('lamp') > 0 && q.min('lamp') >= .85 },
    { id: 'pilot', text: 'Kittiwake brought in: 2 stars or better', bonus: 6, test: q => q.count('pilot') > 0 && q.min('pilot') >= .55 },
    { id: 'log', text: 'A true log: every ship named right', bonus: 3, test: q => q.count('ships') > 0 && q.avg('ships') >= .85 },
    { id: 'lists', text: 'Dusk and midnight both done', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'fog', tier: 2, text: 'The signal on the minute, three times', bonus: 4, test: q => q.count('fog') > 0 && q.min('fog') >= .9 },
    { id: 'glass', tier: 3, text: 'The right warning hoisted every time', bonus: 4, test: q => q.count('storm') > 0 && q.avg('storm') >= .85 }],
  pace: 2,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  wind: ["Silas: \"Forty, and even. She will run till dawn.\"", "Silas: \"Uneven. The clock feels every turn.\""],
  lamp: ["A square wick and a steady flame. Silas grunts, pleased.", "Silas: \"She smokes. Trim it square next time.\""],
  ships: ["Silas: \"Logged true. The book is the memory.\"", "Silas: \"That is not what passed. Look twice, write once.\""],
  guide: ["She is in and tied up. The radio says thank you.", "Dahl: \"We found the channel ourselves, in the end.\""],
  fog: ["The signal went out even and on time.", "Silas: \"Ragged. Count it out loud.\""],
  flags: ["Silas: \"Right answer, right hoist.\"", "Silas: \"You told them something rude.\""],
  storm: ["Silas: \"You read the glass right. Shutters, then tea.\"", "Silas: \"The glass was falling. It always says so.\""],
  oil: ["Silas: \"Enough to see the month out, no more.\"", "Silas: \"We will be short by the 20th.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
