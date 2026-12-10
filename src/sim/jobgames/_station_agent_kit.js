// _station_agent_kit.js — small shared pieces for worker B's station games (station_agent.js, courier.js, baggage_handler.js). Not a module (underscore).
//   shell(E, o) -> game object      a game of o.n ROUNDS with o.secs seconds each (a 3 px timer bar on top, pips, a green / red frame flash, sparks).
//       o = { n, secs, pause = .7, start(i, S) -> round data (S.r), draw(g, S), down?(x, y, S), move?, up?, tick?(dt, S), want?(S), timeout?(S) }
//       S = { i, r, t (seconds left), wait (> 0: the round is over, the answer is on show), ok, T (tally), parts, E, e (seconds into the round),
//             end(q 0..1, x?, y?)  finish the round (speed counts a little: a slow right answer still earns 75%),   buzz()  a wrong-input flash that does not end it }
//       Nobody touching it: every round times out as a miss, so the game ends by itself in n * (secs + pause) seconds with score 0.
//   say(g, seed, mood, text, x, y, w)   a customer's head with a speech box beside it (text is wrapped) -> height used
//   rng(seed) -> () => 0..1        a small seeded generator (the same shift shows the same timetable)
//   hhmm(minutes) -> '08:15'
import { K } from '../_jobkit.js';

export function shell(E, o) {
  const n = o.n, T = K.tally(n), parts = [];
  const S = { i: -1, r: null, t: o.secs, secs: o.secs, wait: 0, ok: 0, flash: 0, T, parts, E, e: 0 };
  const game = { done: false, score: 0,
    update(dt) {
      K.stepParts(parts, dt); S.flash = Math.max(0, S.flash - dt);
      if (S.wait > 0) { S.wait -= dt; if (S.wait <= 0) next(); return; }
      S.t -= dt; S.e += dt; if (o.tick) o.tick(dt, S); if (S.t <= 0 && S.wait <= 0) { if (o.timeout) o.timeout(S); if (S.wait <= 0) S.end(0); } },
    draw(g) { o.draw(g, S); K.bar(g, 3, 1, E.W - 6, S.t / S.secs); K.drawParts(g, parts);
      if (S.flash > 0) { const c = S.ok ? K.GOOD : K.BAD; K.R(g, 0, 0, E.W, 2, c); K.R(g, 0, E.H - 2, E.W, 2, c); K.R(g, 0, 0, 2, E.H, c); K.R(g, E.W - 2, 0, 2, E.H, c); } },
    down(x, y) { if (S.wait > 0 || game.done) return; if (o.down) o.down(x, y, S); },
    move(x, y) { if (S.wait > 0 || game.done) return; if (o.move) o.move(x, y, S); },
    up(x, y) { if (S.wait > 0 || game.done) return; if (o.up) o.up(x, y, S); },
    want() { if (S.wait > 0 || game.done) return { ready: false }; return (o.want && o.want(S)) || { ready: false }; } };
  function next() { S.i++; if (S.i >= n) { S.i = n; game.done = true; game.score = T.score(); E.prog(n, n); return; } S.secs = typeof o.secs === 'function' ? o.secs(S.i) : o.secs; S.t = S.secs; S.e = 0; S.r = o.start(S.i, S); E.prog(S.i, n); }
  S.end = (q, x, y) => { if (S.wait > 0) return; q = K.clamp(q); const sp = K.clamp(.75 + .25 * Math.min(1, Math.max(0, S.t) / S.secs / .3)), f = q * sp; if (q <= 0) T.miss(); else T.add(f);
    S.ok = q >= .6 ? 1 : 0; S.flash = .45; S.wait = o.pause || .7; try { E.beat(f); } catch (e) { /* cosmetic */ } if (S.ok) K.spark(parts, x === undefined ? E.W / 2 : x, y === undefined ? E.H / 2 : y, K.GOLD, 8); };
  S.buzz = () => { S.ok = 0; S.flash = .3; };
  game.S = S;   /* for games that are answered from outside the canvas (E.bins) */
  next(); return game;
}
export function say(g, seed, mood, text, x, y, w) { K.face(g, x, y + 1, seed, mood); const L = K.wrap(text, Math.floor((w - 20) / 4)); return K.bubble(g, x + 15, y, w - 15, L, { tail: false }); }
export function rng(seed) { let a = (Math.floor(seed) >>> 0) || 7; return () => { a = (Math.imul(a, 1664525) + 1013904223) >>> 0; return a / 4294967296; }; }
export const hhmm = m => { m = Math.round(m); const h = Math.floor(m / 60) % 24, mm = m % 60; return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm; };
/** frame a rect (selection, answer reveal) */
export function frame(g, r, c) { K.R(g, r[0] - 1, r[1] - 1, r[2] + 2, 1, c); K.R(g, r[0] - 1, r[1] + r[3], r[2] + 2, 1, c); K.R(g, r[0] - 1, r[1], 1, r[3], c); K.R(g, r[0] + r[2], r[1], 1, r[3], c); }
/** a scripted walk for set pieces (round 2): the player walks to (x, y) in the current scene; snaps there after `ms` or when there is no path. Resolves when there (or the scene changed). */
export function walkTo(G, x, y, ms = 3200) {
  const p = G.player, sc = G.scene; let ok = false; try { ok = !!p.goTo(G.world, x, y, { snap: 8 }); } catch (e) { ok = false; }
  return new Promise(res => { const t0 = performance.now(); const tick = () => { if (G.scene !== sc) return res(); const dd = Math.hypot(p.x - x, p.y - y), el = performance.now() - t0; if (dd < .6) return res();
    if (!ok || el > ms || (el > 700 && !p.path)) { p.path = null; if (ok || el > ms) { p.x = x; p.y = y; } return res(); } setTimeout(tick, 70); }; tick(); });
}
/** walk to the use spot of the first fixture carrying a station tag of a job ('js:<job>:<tag>' alias, 'jg:<job>:<tag>' spec station, or the plain tag) */
export async function walkToStation(G, job, tag) { try { const sc = G.scene; if (!sc || !sc.byTag) return; const fx = sc.byTag('js:' + job + ':' + tag)[0] || sc.byTag('jg:' + job + ':' + tag)[0] || sc.byTag(tag)[0]; if (fx && fx.use) await walkTo(G, fx.use.x, fx.use.y); } catch (e) { /* cosmetic */ } }
/** a tiny person, 5 x 8 px at scale 1 (k picks hair / skin / shirt) */
const MAN = ['.hhh.', '.sss.', '.sss.', 'ccccc', 'ccccc', 'ccccc', '.b.b.', '.b.b.'], MANC = ['#e05a3a', '#4f7df0', '#3fae5a', '#f2c230', '#a66bea', '#2f9c95', '#e0527a', '#8a8f99'];
export const man = (g, x, y, k = 0, s = 2, shirt) => K.sprite(g, MAN, { h: ['#2a2733', '#5a3a22', '#c9962f', '#b8452f'][k % 4], s: ['#f6d3b3', '#c98f62', '#7a4a2b'][k % 3], c: shirt || MANC[k % 8], b: '#2a2733' }, x, y, s);
/** an arrow glyph (the 3 x 5 font has none): dir 0 up, 1 right, 2 down, 3 left; 7 x 7 px at scale 1, centred on (x, y) */
const ARW = ['...a...', '..aaa..', '.aaaaa.', 'aaaaaaa', '..aaa..', '..aaa..', '..aaa..'];
export function arrow(g, x, y, dir = 0, col = '#2a2733', s = 1) { const n = 7; g.fillStyle = col; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { if (ARW[r][c] !== 'a') continue; const [u, v] = dir === 0 ? [c, r] : dir === 2 ? [c, n - 1 - r] : dir === 1 ? [n - 1 - r, c] : [r, c]; g.fillRect(Math.round(x - 3.5 * s) + u * s, Math.round(y - 3.5 * s) + v * s, s, s); } }

/* closing(SPEC, B): B = { gameId: [good, poor] }. When a game ends, its caption becomes a short closing line (the cast's reaction): the result now stays on screen for about 3 s. */
export function closing(SPEC, B) {
  Object.keys(B).forEach(id => { const gm = SPEC.games && SPEC.games[id]; if (!gm || !gm.make) return; const mk = gm.make;
    gm.make = (E, ctx) => { const game = mk(E, ctx), u = game.update; let said = 0;
      game.update = function (dt) { const r = u ? u.call(this, dt) : undefined; if (game.done && !said) { said = 1; try { E.cap(B[id][(game.score || 0) >= .6 ? 0 : 1]); } catch (e) { /* cosmetic */ } } return r; };
      return game; }; });
  return SPEC;
}

/* quicker(SPEC, GG, { taskId: minutes }): the same task rows with fewer shift-clock minutes for this SPEC only (a station game step already costs GAME_MIN_STREAM on top), so a shift of short
   games holds more of them. Read lazily: the job row is not there yet when the SPEC is made. */
export function quicker(SPEC, GG, m) {
  const prev = SPEC.tasks || []; let c = null;
  Object.defineProperty(SPEC, 'tasks', { configurable: true, enumerable: true, get() { if (c) return c; let job = null; try { job = GG.jobs && GG.jobs.job(SPEC.job); } catch (e) { job = null; } if (!job || !job.workLoop) return prev;
    c = prev.map(t => (m[t.id] !== undefined ? Object.assign({}, t, { minutes: m[t.id] }) : t)).concat(job.workLoop.tasks.filter(t => m[t.id] !== undefined && !prev.some(q => q.id === t.id)).map(t => Object.assign({}, t, { minutes: m[t.id] }))); return c; } });
  return SPEC;
}
