// _librarian_base.js — a small ROUNDS frame shared by worker C's job station games (librarian, nurse, office_analyst). Not a module (underscore).
// rounds(E, o) -> a ui/minigame.js game object that plays o.n timed rounds and scores them with a tally:
//   o = { n, time: seconds | i => seconds, make(i, S) -> round state r, draw(g, r, S), down?(r, x, y, S), move?, up?, update?(r, dt, S), want(r, S) -> want object,
//         timeout?(r, S) (called when the clock runs out on a round the player touched: may call S.end with a part score), by?: (ignored since the frames audit: the result banner always sits in the timer strip at the top), steady?: true = no speed factor (rounds of a fixed length), pause?: seconds of feedback }
//   S = the game object: S.i (round), S.r, S.t (seconds left), S.T, S.age (seconds into the round), S.fb (> 0 while the result of the round shows), S.ok, S.touched,
//       S.end(q 0..1, msg?) ends the round (speed: full marks inside 60% of the clock, down to x .72 at the bell), S.spark(x, y, ok)
// Rules it keeps for every game: a visible timer bar, always ends by itself (untouched rounds count 0), feedback banner after every round, want() silent during feedback.
import { K } from '../_jobkit.js';

export const { R, box, INK, PAPER, GOOD, BAD, GOLD } = K;
export const T = K.text;
export function rounds(E, o) {
  const n = o.n, tl = K.tally(n), parts = [];
  const S = { done: false, score: 0, i: -1, r: null, t: 1, T: 1, fb: 0, ok: false, msg: '', age: 0, touched: false, parts, E,
    spark(x, y, ok = true) { K.spark(parts, x, y, ok ? GOLD : BAD, ok ? 7 : 4); },
    end(q, msg) { if (S.fb > 0 || S.done) return; q = K.clamp(q); const u = 1 - S.t / S.T, f = o.steady || u < .6 ? 1 : K.lerp(1, .72, (u - .6) / .4); tl.add(q * f); S.ok = q >= .6; S.msg = msg || (q >= .85 ? 'RIGHT' : q >= .6 ? 'CLOSE' : 'NOT QUITE'); S.fb = o.pause || .8; try { E.beat(q); } catch (e) { /* cosmetic */ } },
  };
  const next = () => { S.i++; if (S.i >= n) { S.done = true; S.score = tl.score(); E.prog(n, n); return; } S.T = S.t = typeof o.time === 'function' ? o.time(S.i) : o.time; S.age = 0; S.touched = false; S.msg = ''; S.r = o.make(S.i, S); E.prog(S.i, n); };
  S.update = dt => {
    K.stepParts(parts, dt); if (S.done) return; if (S.fb > 0) { S.fb -= dt; if (S.fb <= 0) next(); return; }
    S.age += dt; S.t -= dt; if (o.update) o.update(S.r, dt, S);
    if (S.t <= 0 && S.fb <= 0) { S.t = 0; if (o.timeout && S.touched) o.timeout(S.r, S); if (S.fb <= 0) { tl.miss(); S.ok = false; S.msg = 'TOO SLOW'; S.fb = .7; } }
  };
  S.draw = g => {
    o.draw(g, S.r, S); K.bar(g, 4, 3, E.W - 8, S.t / S.T); K.drawParts(g, parts);
    if (S.fb > 0 && S.msg) { R(g, 0, 0, E.W, 9, INK); R(g, 0, 0, E.W, 8, S.ok ? '#2f8a3a' : BAD); T(g, S.msg, E.W / 2, 2, '#ffffff', { align: 'c' }); }   /* the result sits in the timer strip (y 0..8), which every game keeps free: it never covers the picture (lane A frames audit) */
  };
  S.down = (x, y) => { if (S.fb > 0 || S.done) return; S.touched = true; if (o.down) o.down(S.r, x, y, S); };
  S.move = (x, y) => { if (S.fb > 0 || S.done) return; if (o.move) o.move(S.r, x, y, S); };
  S.up = (x, y) => { if (S.fb > 0 || S.done) return; if (o.up) o.up(S.r, x, y, S); };
  S.want = () => { if (S.fb > 0 || S.done || S.age < .2) return { ready: false }; return o.want(S.r, S) || { ready: false }; };
  next(); return S;
}
/** point at distance d along a polyline P = [[x, y]...] */
export function along(P, d) { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= l || i === P.length - 1) { const f = l ? K.clamp(d / l) : 0; return [K.lerp(P[i - 1][0], P[i][0], f), K.lerp(P[i - 1][1], P[i][1], f)]; } d -= l; } return P[0]; }
export const pathLen = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return s; };
/** a little 3 x 3 tick / cross */
export function tick(g, x, y, ok) { if (ok) { R(g, x, y + 3, 2, 2, GOOD); R(g, x + 2, y + 4, 2, 2, GOOD); R(g, x + 4, y + 2, 2, 2, GOOD); R(g, x + 6, y, 2, 2, GOOD); } else { for (let k = 0; k < 4; k++) { R(g, x + k * 2, y + k * 2 - 1, 2, 2, BAD); R(g, x + 6 - k * 2, y + k * 2 - 1, 2, 2, BAD); } } }

/** the closing line: every game of a SPEC ends on a short line from the cast (BYE[gameId] = [good, poor]) instead of on its instruction.
 *  It is written to the caption the moment the game is done, so the result moment (ui/minigame.js jobResult) holds it up for reading. */
export function withBye(SPEC, BYE) {
  for (const k in SPEC.games) { const g = SPEC.games[k], b = BYE && BYE[k], mk = g.make; if (!b || !mk) continue;
    g.make = (E, ctx) => { const game = mk(E, ctx); if (!game) return game; let said = false; const say = () => { if (!said && game.done) { said = true; try { E.cap((game.score || 0) >= .6 ? b[0] : b[1]); } catch (e) { /* no caption line */ } } };
      for (const fn of ['update', 'down', 'move', 'up']) { const f0 = game[fn]; if (f0 || fn === 'update') game[fn] = function () { const r = f0 ? f0.apply(this, arguments) : undefined; say(); return r; }; }
      return game; }; }
  return SPEC;
}

/** ROUND 2 tutorial content in one place per job: TEACH[gameId] = [by, line, line, ...] (the teach card), FIRST = SPEC.firstDay, WELCOME = [tier 2, tier 3] as [by, text]. */
export function withTeach(SPEC, TEACH, FIRST, WELCOME) {
  for (const k in SPEC.games) { const t = TEACH && TEACH[k]; if (t && !SPEC.games[k].teach) SPEC.games[k].teach = { by: t[0], lines: t.slice(1) }; }
  if (FIRST && !SPEC.firstDay) SPEC.firstDay = FIRST;
  (WELCOME || []).forEach((w, i) => { const tr = SPEC.tiers[i + 1]; if (w && tr && !tr.welcome) tr.welcome = { by: w[0], text: w[1] }; });
  return SPEC;
}
