// _barista_base.js — the small base the food and drink station games share (barista.js, line_cook.js, bartender.js). Not a module (underscore).
//   base(E, secs) -> g      a game object with a count-down: g.tick(dt) -> true when the game must not update (over / time up), g.finish(score, wait?),
//                           g.good(x, y) / g.bad(x, y) feedback, g.mark(acc, par) = accuracy with a small speed share, g.fx(c) = particles + flash + the timer bar, g.busy()
//   NO, tap(x, y), sweep(px, py, x, y, fn(sx, sy, stepLen)) (walk a pointer segment in 2 px steps), bigFace(g, x, y, seed, mood, s)
import { K } from '../_jobkit.js';

export function base(E, secs) {
  const cap0 = E.cap; let capN = 0; E.cap = t => { capN++; cap0(t); };   /* so that a game that runs out of time without a line of its own still closes on one (g.late) */
  const g = { done: false, score: 0, t: 0, left: secs, secs, parts: [], fl: 0, flc: K.GOOD, over: 0,
    tick(dt) { g.t += dt; g.fl = Math.max(0, g.fl - dt); K.stepParts(g.parts, dt);
      if (g.over > 0) { g.over -= dt; if (g.over <= 0) g.done = true; return true; }
      g.left -= dt; if (g.left <= 0) { g.left = 0; const n0 = capN; if (g.timeup) g.timeup(); if (!g.over) g.finish(0); if (capN === n0) E.cap(g.late || 'Out of time.'); return true; } return false; },
    finish(sc, wait = .7) { if (g.over > 0 || g.done) return; g.score = K.clamp(sc || 0, 0, 1); g.over = wait; },
    good(x, y, q = 1) { K.spark(g.parts, x, y, K.GOLD, 6); g.fl = .2; g.flc = K.GOOD; E.beat(q); },
    bad(x, y) { K.spark(g.parts, x, y, K.BAD, 4); g.fl = .3; g.flc = K.BAD; E.beat(0); },
    speed(par) { return g.t <= par ? 1 : K.clamp(1 - (g.t - par) / Math.max(1, g.secs - par), 0, 1); },
    mark(acc, par) { return K.clamp(acc, 0, 1) * (.87 + .13 * g.speed(par)); },
    fx(c) { K.drawParts(c, g.parts); if (g.fl > 0) { c.globalAlpha = Math.min(1, g.fl * 4); const col = g.flc; K.R(c, 0, 0, E.W, 2, col); K.R(c, 0, E.H - 2, E.W, 2, col); K.R(c, 0, 0, 2, E.H, col); K.R(c, E.W - 2, 0, 2, E.H, col); c.globalAlpha = 1; } K.bar(c, 4, E.H - 5, E.W - 8, g.left / g.secs); },
    busy() { return g.over > 0 || g.done; } };
  return g;
}
export const NO = { ready: false };
export const tap = (x, y) => ({ type: 'tap', x, y, ready: true });
export const mid = r => tap(r[0] + r[2] / 2, r[1] + r[3] / 2);
export function sweep(px, py, x, y, fn) { const L = Math.hypot(x - px, y - py), n = Math.max(1, Math.ceil(L / 2)); for (let i = 1; i <= n; i++) fn(px + (x - px) * i / n, py + (y - py) * i / n, L / n); }
export function bigFace(g, x, y, seed, mood = 0, s = 2) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(s, s); K.face(g, 0, 0, seed, mood); g.restore(); }
