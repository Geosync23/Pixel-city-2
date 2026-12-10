// _quiet_kit.js — the six ways of touching a thing that the QUIET JOBS' station games are built from (clockmaker, bookbinder, park_ranger, weather_observer, piano_tuner).
// Each is a round game on worker B's `shell` (_station_agent_kit.js); the job file supplies the picture and the rule, so every game is that job's own work. Not a module (underscore).
//   choice(E, o)  look, then tap ONE of 2-4 answers          o = { n, secs, cap, round(i) -> { k (right index), opts: [labels], ... }, pic(g, r, S), cols? }
//   picks(E, o)   tap every right spot in the picture         o = { n, secs, cap, round(i) -> { spots: [{ r: [x, y, w, h], hit: bool }] ... }, pic(g, r, S) }  (a wrong spot costs a third)
//   order(E, o)   tap things in the right order               o = { n, secs, cap, round(i) -> { items: [{ r, label? }], seq: [item indices] ... }, pic(g, r, S), item?(g, it, state, r) }
//   dial(E, o)    nudge a value down / up onto the mark       o = { n, secs, cap, round(i) -> { v, target, tol, step }, pic(g, r, S), minus, plus }  (every nudge past the shortest way costs)
//   swing(E, o)   tap as a moving mark crosses the zone       o = { n, secs, cap, round(i) -> { speed, zone: [a, b] }, pic(g, r, S, p 0..1), label }
//   hold(E, o)    hold to fill, let go inside the band        o = { n, secs, cap, round(i) -> { rate, band: [a, b] }, pic(g, r, S, v 0..1), label }
// In every picture the top 68 px (0..67) belong to the job; the answers / buttons sit below.
import { K } from '../_jobkit.js';
import { shell, frame } from './_station_agent_kit.js';

const BTN = (opts, cols) => { const n = opts.length, long = Math.max(...opts.map(t => String(t).length)); cols = cols || (n <= 3 ? (long > 13 ? 1 : n) : 2); const rows = Math.ceil(n / cols), w = Math.floor((172 - (cols - 1) * 4) / cols), h = rows > 2 ? 12 : rows > 1 ? 17 : 22, y0 = rows > 2 ? 70 : rows > 1 ? 71 : 78; return k => [4 + (k % cols) * (w + 4), y0 + Math.floor(k / cols) * (h + (rows > 2 ? 1 : 3)), w, h]; };
const secs = (E, o) => (typeof o.secs === 'function' ? o.secs : (o.secs || 10) * (1 - .22 * E.d));

export function choice(E, o) {
  if (o.cap) E.cap(o.cap);
  return shell(E, { n: o.n || 4, secs: secs(E, o), pause: o.pause || .9, start: i => Object.assign({ pick: -1 }, o.round(i)),
    draw(g, S) { const r = S.r, B = BTN(r.opts, o.cols); o.pic(g, r, S); r.opts.forEach((t, k) => { const q = B(k); K.btn(g, q, t, { on: S.wait > 0 && k === r.k }); if (S.wait > 0 && k === r.pick && k !== r.k) frame(g, q, K.BAD); }); },
    down(x, y, S) { const r = S.r, B = BTN(r.opts, o.cols), k = r.opts.findIndex((_, i) => K.hit(B(i), x, y)); if (k < 0) return; r.pick = k; S.end(k === r.k ? 1 : 0, x, y); },
    want(S) { const q = BTN(S.r.opts, o.cols)(S.r.k); return { type: 'tap', x: q[0] + q[2] / 2, y: q[1] + q[3] / 2, ready: true }; } });
}
export function picks(E, o) {
  if (o.cap) E.cap(o.cap);
  return shell(E, { n: o.n || 3, secs: secs(E, o), pause: o.pause || .9, start: i => { const r = o.round(i); r.spots.forEach(s => { s.got = 0; s.bad = 0; }); r.err = 0; return r; },
    draw(g, S) { const r = S.r; o.pic(g, r, S); for (const s of r.spots) { if (s.got || (S.wait > 0 && s.hit)) frame(g, s.r, K.GOOD); else if (s.bad) frame(g, s.r, K.BAD); } },
    down(x, y, S) { const r = S.r, s = r.spots.find(q => !q.got && K.hit(q.r, x, y, 2)); if (!s) return; if (s.hit) { s.got = 1; if (r.spots.every(q => !q.hit || q.got)) S.end(K.clamp(1 - .34 * r.err), x, y); } else { s.bad = 1; r.err++; S.buzz(); if (r.err >= 3) S.end(0); } },
    timeout(S) { const r = S.r, n = r.spots.filter(q => q.hit).length, got = r.spots.filter(q => q.got).length; if (got) S.end(K.clamp(got / n * .6 - .2 * r.err)); },
    want(S) { const s = S.r.spots.find(q => q.hit && !q.got); return s ? { type: 'tap', x: s.r[0] + s.r[2] / 2, y: s.r[1] + s.r[3] / 2, ready: true } : { ready: false }; } });
}
export function order(E, o) {
  if (o.cap) E.cap(o.cap);
  return shell(E, { n: o.n || 3, secs: secs(E, o), pause: o.pause || .9, start: i => Object.assign({ at: 0, err: 0, bad: -1 }, o.round(i)),
    draw(g, S) { const r = S.r; o.pic(g, r, S); r.items.forEach((it, k) => { const pos = r.seq.indexOf(k), done = pos >= 0 && pos < r.at;
      if (o.item) o.item(g, it, done ? 1 : r.bad === k && S.flash > 0 ? -1 : 0, r, pos); else K.btn(g, it.r, it.label, { on: done, dim: done }); if (done && !o.item) K.text(g, String(pos + 1), it.r[0] + 2, it.r[1] + 2, '#2f7a2a'); }); },
    down(x, y, S) { const r = S.r, k = r.items.findIndex((it, i) => K.hit(it.r, x, y, 1) && !(r.seq.indexOf(i) >= 0 && r.seq.indexOf(i) < r.at)); if (k < 0) return;
      if (k === r.seq[r.at]) { r.at++; if (r.at >= r.seq.length) S.end(K.clamp(1 - .25 * r.err), x, y); } else { r.err++; r.bad = k; S.buzz(); if (r.err >= 4) S.end(0); } },
    timeout(S) { const r = S.r; if (r.at) S.end(K.clamp(r.at / r.seq.length * .6 - .15 * r.err)); },
    want(S) { const it = S.r.items[S.r.seq[S.r.at]]; return it ? { type: 'tap', x: it.r[0] + it.r[2] / 2, y: it.r[1] + it.r[3] / 2, ready: true } : { ready: false }; } });
}
const MINUS = [4, 80, 54, 24], PLUS = [122, 80, 54, 24];
export function dial(E, o) {
  if (o.cap) E.cap(o.cap);
  return shell(E, { n: o.n || 3, secs: secs(E, o), pause: o.pause || 1, start: i => { const r = o.round(i); r.n = 0; r.best = Math.ceil((Math.abs(r.target - r.v) - r.tol) / r.step - 1e-6); r.still = 0; return r; },
    tick(dt, S) { const r = S.r; if (Math.abs(r.v - r.target) <= r.tol + 1e-6) { r.still += dt; if (r.still > .55) S.end(K.clamp(1 - .14 * Math.max(0, r.n - r.best)), 90, 40); } else r.still = 0; },
    draw(g, S) { const r = S.r; o.pic(g, r, S); K.btn(g, MINUS, o.minus || 'LESS'); K.btn(g, PLUS, o.plus || 'MORE'); K.text(g, Math.abs(r.v - r.target) <= r.tol + 1e-6 ? (o.there || 'HOLD IT THERE') : (o.mid || ''), 90, 90, '#2f7a2a', { align: 'c' }); },
    down(x, y, S) { const r = S.r, d = K.hit(MINUS, x, y) ? -1 : K.hit(PLUS, x, y) ? 1 : 0; if (!d) return; r.v = Math.round((r.v + d * r.step) * 1000) / 1000; r.n++; },
    want(S) { const r = S.r, d = r.target - r.v; if (Math.abs(d) <= r.tol + 1e-6) return { ready: false }; const q = d < 0 ? MINUS : PLUS; return { type: 'tap', x: q[0] + 27, y: q[1] + 12, ready: true }; } });
}
const TAP = [50, 82, 80, 24];
export function swing(E, o) {
  if (o.cap) E.cap(o.cap); const pos = (r, e) => (o.saw ? (e * r.speed) % 1 : .5 - .5 * Math.cos(e * r.speed * 3.1416));
  return shell(E, { n: o.n || 4, secs: secs(E, o), pause: o.pause || .9, start: i => Object.assign({ at: -1 }, o.round(i)),
    draw(g, S) { const r = S.r; o.pic(g, r, S, r.at >= 0 ? r.at : pos(r, S.e)); K.btn(g, TAP, o.label || 'NOW'); },
    down(x, y, S) { if (!K.hit(TAP, x, y, 3)) return; const r = S.r, p = pos(r, S.e), c = (r.zone[0] + r.zone[1]) / 2, half = (r.zone[1] - r.zone[0]) / 2, d = Math.abs(p - c); r.at = p; S.end(d <= half ? 1 : d <= half * 2 ? .55 : d <= half * 3.2 ? .25 : 0, 90, 40); },
    want(S) { const r = S.r, p = pos(r, S.e), c = (r.zone[0] + r.zone[1]) / 2, half = (r.zone[1] - r.zone[0]) / 2; return { type: 'tap', x: TAP[0] + 40, y: TAP[1] + 12, ready: Math.abs(p - c) <= half * .7 }; } });
}
export function hold(E, o) {
  if (o.cap) E.cap(o.cap);
  return shell(E, { n: o.n || 3, secs: secs(E, o), pause: o.pause || .9, start: i => Object.assign({ v: 0, on: 0, used: 0 }, o.round(i)),
    tick(dt, S) { const r = S.r; if (r.on) { r.v = Math.min(1.08, r.v + r.rate * dt); if (r.v >= 1.08) { r.on = 0; S.end(0); } } },
    draw(g, S) { const r = S.r; o.pic(g, r, S, Math.min(1, r.v)); K.btn(g, TAP, o.label || 'HOLD', { on: !!r.on }); },
    down(x, y, S) { if (K.hit(TAP, x, y, 3)) { S.r.on = 1; S.r.used = 1; } },
    up(x, y, S) { const r = S.r; if (!r.on) return; r.on = 0; const c = (r.band[0] + r.band[1]) / 2, half = (r.band[1] - r.band[0]) / 2, d = Math.abs(r.v - c); if (r.v < r.band[0] - half * 2.5 && o.again !== false) return; S.end(d <= half ? 1 : d <= half * 2 ? .55 : d <= half * 3 ? .25 : 0, 90, 40); },
    want(S) { const r = S.r, c = (r.band[0] + r.band[1]) / 2; return { type: 'hold', x: TAP[0] + 40, y: TAP[1] + 12, ready: true, release: r.v >= c - (r.band[1] - r.band[0]) * .2 }; } });
}
/* a wooden bench top / paper ground for the picture area, and small shared drawings */
export const ground = (g, c, c2) => { K.R(g, 0, 0, 180, 110, c || '#e9dcc0'); if (c2) K.R(g, 0, 68, 180, 42, c2); };
export const gearAt = (g, x, y, r, c, teeth, rot) => { K.disc(g, x, y, r, c); for (let i = 0; i < teeth; i++) { const a = (rot || 0) + i / teeth * 6.2832; K.R(g, Math.round(x + Math.cos(a) * (r + 1)) - 1, Math.round(y + Math.sin(a) * (r + 1)) - 1, 2, 2, c); } K.disc(g, x, y, Math.max(1, Math.round(r * .3)), '#3a2a22'); };
export const hand = (g, x, y, len, a, c) => K.line(g, x, y, Math.round(x + Math.sin(a) * len), Math.round(y - Math.cos(a) * len), c || K.INK);
