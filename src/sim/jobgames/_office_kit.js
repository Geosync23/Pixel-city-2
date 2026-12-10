// _office_kit.js — five hand mechanics shared by the Meridian office jobs (accountant, drafter, claims_adjuster, copywriter, trip_planner). Not a module (underscore).
// Each sits on the ROUNDS frame of _librarian_base.js (timer strip at y 0..8, a result after every round, ends by itself) and leaves the PICTURE to the job:
// every game passes its own make() and draw(), so no two games look or read alike; only what the thumb does is shared.
//   pick(E, o)   tap the right one.      make(i) -> { opts: [{ r: [x, y, w, h], ok, label? }] , ... }   labelled opts are drawn as buttons, the others by o.draw
//   dial(E, o)   - / + to a value, then a confirm button.   make(i) -> { v, target, step?, lo?, hi?, tol? (part marks inside tol), ok: 'FILE IT' }
//   order(E, o)  tap things in the right order.   make(i) -> { items: [{ r, label? }], seq: [item indexes in order] }   r.done = how many are in
//   drag(E, o)   drag one thing to where it belongs.   make(i) -> { p: [x, y], to: [x, y], tol, grab? }
//   hold(E, o)   hold, and let go inside the band.   make(i) -> { rate, lo, hi, v: 0, btn: [x, y, w, h] }   r.v 0..1 rises while held
// o = { n, time, cap, make, draw(g, r, S), good?(r) -> text, bad?(r) -> text }
import { K } from '../_jobkit.js';
import { rounds, R, box, INK, GOOD, BAD, GOLD, T } from './_librarian_base.js';

const mid = r => [r[0] + r[2] / 2, r[1] + r[3] / 2];
const say = (o, r, ok) => (ok ? (o.good ? o.good(r) : undefined) : (o.bad ? o.bad(r) : undefined));

export function pick(E, o) {
  if (o.cap) E.cap(o.cap);
  return rounds(E, { n: o.n || 4, time: o.time || 12, make: o.make,
    draw(g, r, S) { o.draw(g, r, S); for (const q of r.opts) if (q.label !== undefined) K.btn(g, q.r, q.label, { col: S.fb > 0 && q.ok ? '#bfe8b0' : q.col }); if (S.fb > 0) for (const q of r.opts) if (q.ok && q.label === undefined) { const a = q.r; R(g, a[0] - 1, a[1] - 1, a[2] + 2, 1, GOOD); R(g, a[0] - 1, a[1] + a[3], a[2] + 2, 1, GOOD); R(g, a[0] - 1, a[1], 1, a[3], GOOD); R(g, a[0] + a[2], a[1], 1, a[3], GOOD); } },
    down(r, x, y, S) { const q = r.opts.find(k => K.hit(k.r, x, y, 1)); if (!q) return; S.spark(x, y, !!q.ok); S.end(q.ok ? 1 : q.half ? .5 : 0, say(o, r, !!q.ok)); },
    want(r) { const q = r.opts.find(k => k.ok), c = mid(q.r); return { type: 'tap', x: c[0], y: c[1], ready: true }; } });
}

export function dial(E, o) {
  if (o.cap) E.cap(o.cap); const MN = o.minus || [96, 90, 22, 17], PL = o.plus || [121, 90, 22, 17], OK = o.okr || [146, 90, 30, 17];
  return rounds(E, { n: o.n || 3, time: o.time || 16, make: o.make,
    draw(g, r, S) { o.draw(g, r, S); K.btn(g, MN, '-'); K.btn(g, PL, '+'); K.btn(g, OK, r.ok || 'OK', { col: '#ffd84a' }); },
    down(r, x, y, S) { const st = r.step || 1;
      if (K.hit(MN, x, y, 1)) r.v = Math.max(r.lo === undefined ? -1e9 : r.lo, Math.round((r.v - st) * 100) / 100); else if (K.hit(PL, x, y, 1)) r.v = Math.min(r.hi === undefined ? 1e9 : r.hi, Math.round((r.v + st) * 100) / 100);
      else if (K.hit(OK, x, y, 1)) { const d = Math.abs(r.v - r.target), ok = d < st / 2; S.spark(x, y, ok); S.end(ok ? 1 : d <= (r.tol || 0) + st / 2 ? .5 : 0, say(o, r, ok)); } },
    want(r) { const st = r.step || 1, d = r.target - r.v, c = Math.abs(d) < st / 2 ? mid(OK) : d > 0 ? mid(PL) : mid(MN); return { type: 'tap', x: c[0], y: c[1], ready: true }; } });
}

export function order(E, o) {
  if (o.cap) E.cap(o.cap);
  return rounds(E, { n: o.n || 3, time: o.time || 16, make(i, S) { const r = o.make(i, S); r.done = 0; r.err = 0; r.in = []; return r; },
    draw(g, r, S) { o.draw(g, r, S); r.items.forEach((q, k) => { const n = r.in.indexOf(k); if (q.label !== undefined) K.btn(g, q.r, q.label, { on: n >= 0 }); if (n >= 0) { box(g, q.r[0] - 2, q.r[1] - 3, 8, 8, GOLD); T(g, n + 1, q.r[0] + 2, q.r[1] - 1, INK, { align: 'c' }); } }); },
    down(r, x, y, S) { const k = r.items.findIndex(q => K.hit(q.r, x, y, 1)); if (k < 0 || r.in.includes(k)) return;
      if (k === r.seq[r.done]) { r.in.push(k); r.done++; S.spark(x, y, true); if (r.done >= r.seq.length) S.end(K.clamp(1 - r.err * .34), say(o, r, r.err === 0)); } else { r.err++; S.spark(x, y, false); if (r.err >= 3) S.end(0, say(o, r, false)); } },
    want(r) { const c = mid(r.items[r.seq[r.done]].r); return { type: 'tap', x: c[0], y: c[1], ready: true }; } });
}

export function drag(E, o) {
  if (o.cap) E.cap(o.cap);
  return rounds(E, { n: o.n || 3, time: o.time || 12, make(i, S) { const r = o.make(i, S); r.held = false; r.p0 = r.p.slice(); return r; },
    draw: o.draw,
    down(r, x, y) { if (Math.hypot(x - r.p[0], y - r.p[1]) <= (r.grab || 14)) r.held = true; },
    move(r, x, y) { if (r.held) r.p = [Math.max(4, Math.min(176, x)), Math.max(12, Math.min(104, y))]; },
    up(r, x, y, S) { if (!r.held) return; r.held = false; const d = Math.hypot(r.p[0] - r.to[0], r.p[1] - r.to[1]), ok = d <= r.tol; if (ok) r.p = r.to.slice(); if (d > r.tol * 3 && Math.hypot(r.p[0] - r.p0[0], r.p[1] - r.p0[1]) < 6) return; S.spark(r.p[0], r.p[1], ok); S.end(ok ? 1 : d <= r.tol * 2 ? .5 : 0, say(o, r, ok)); },
    want(r) { return { type: 'drag', x: r.p[0], y: r.p[1], tx: r.to[0], ty: r.to[1], ready: true }; } });
}

export function hold(E, o) {
  if (o.cap) E.cap(o.cap);
  return rounds(E, { n: o.n || 3, time: o.time || 10, steady: true, make(i, S) { const r = o.make(i, S); r.v = 0; r.held = false; r.btn = r.btn || [60, 88, 60, 18]; return r; },
    draw(g, r, S) { o.draw(g, r, S); K.btn(g, r.btn, r.word || 'HOLD', { on: r.held, col: '#ffd84a' }); },
    down(r, x, y) { if (K.hit(r.btn, x, y, 2)) r.held = true; },
    up(r, x, y, S) { if (!r.held) return; r.held = false; const ok = r.v >= r.lo && r.v <= r.hi, near = r.v >= r.lo - .08 && r.v <= r.hi + .08; S.spark(x, y, ok); S.end(ok ? 1 : near ? .5 : 0, say(o, r, ok)); },
    update(r, dt, S) { if (r.held) { r.v = Math.min(1, r.v + dt * r.rate); if (r.v >= 1) { r.held = false; S.end(0, say(o, r, false)); } } },
    want(r) { const c = mid(r.btn); return { type: 'hold', x: c[0], y: c[1], ready: true, release: r.held && r.v >= (r.lo + r.hi) / 2 - .02 }; } });
}

/** a meter for hold(): a bar with the gold band, the needle at r.v */
export function meter(g, x, y, w, r, col) { R(g, x, y, w, 7, INK); R(g, x + 1, y + 1, w - 2, 5, '#f4ecd8'); R(g, x + 1 + Math.round((w - 2) * r.lo), y + 1, Math.round((w - 2) * (r.hi - r.lo)), 5, GOLD); R(g, x + 1, y + 1, Math.round((w - 2) * r.v), 5, col || '#3f8f8a'); R(g, x + Math.round((w - 2) * r.v), y - 2, 2, 11, INK); }
/** a sheet of paper with a title strip */
export function paper(g, x, y, w, h, title, col) { R(g, x + 1, y + 1, w, h, '#0003'); box(g, x, y, w, h, '#fbf7ea'); if (title) { R(g, x + 1, y + 1, w - 2, 8, col || '#3a4a6a'); T(g, title, x + 4, y + 3, '#fff'); } }

/** THE OFFICE DAY: the five-phase shift shared by the Meridian jobs. Seven games: a, g, b (tier 1), c, d (tier 2), e, f (tier 3), every one a ticket at its own station.
 *  c = { ph: [[id, name, say] x 5], g: { a..f: { task, game, any?, titles: [...] } }, fill: { task, name?, titles }, piece: title of the tier 1-2 set piece ticket }
 *  Tier 3 does its two games (e, f) at the desk of your own office and in the boardroom; the stream takes turns so that no game crowds the day. */
export function officeShift(h, c) {
  const s = h.s, t = h.tier, G2 = c.g;   /* a, g, b, h: tier 1 (four different things in the first week); c, d: tier 2; e, f: tier 3 */
  const tk = (k, title) => ({ title: title || K.pick(G2[k].titles), steps: [s(G2[k].task, Object.assign({ game: G2[k].game }, G2[k].any ? { any: 1 } : null))] });
  const pool = K.shuffle(['a', 'g', 'b', 'h'].concat(t >= 2 ? ['c', 'd'] : [])); let n = 0; const turn = () => tk(pool[n++ % pool.length]);
  /* REAL-PLAY (lane B): a quiet moment is mostly one more piece of real work (the games take turns); only every fourth is plain tidying */
  let fq = K.irnd(0, 3); const fill = id => ({ id, filler: 1, make: () => (++fq % 4 ? turn() : { title: K.pick(c.fill.titles), steps: [s(c.fill.task, Object.assign({ any: 1 }, c.fill.name ? { name: c.fill.name } : null))] }) });
  const P = (k, must, stream) => ({ id: c.ph[k][0], name: c.ph[k][1], share: [.15, .23, .2, .27, .15][k], say: c.ph[k][2], must: must.filter(Boolean), stream: stream.filter(Boolean) });
  return [
    P(0, [{ id: 'a', make: () => tk('a') }, { id: 'g', make: () => tk('g') }], [fill('f0')]),
    P(1, [{ id: 'm', par: true, make: () => tk(t >= 2 ? 'c' : 'b') }], [{ id: 'st', every: [44, 56], first: 12, make: turn }, fill('f1')]),
    P(2, [t >= 3 ? { id: 'e', par: true, make: () => tk('e') } : { id: 'd', par: true, make: () => tk(t >= 2 ? 'd' : 'h') }, t >= 3 && { id: 'd', par: true, make: () => tk('d') }], [{ id: 'st', every: [56, 70], first: 30, make: turn }, fill('f2')]),
    P(3, [t >= 3 ? { id: 'f', par: true, make: () => tk('f') } : { id: 'piece', par: true, make: () => ({ title: c.piece, steps: [s(G2.a.task, { game: G2.a.game, plus: 1 }), s(G2.b.task, Object.assign({ game: G2.b.game, plus: 1 }, G2.b.any ? { any: 1 } : null))] }) }], [{ id: 'st', every: [36, 46], first: 12, make: turn }, fill('f3')]),
    P(4, [{ id: 'b', make: () => tk('b') }, { id: 'g', make: () => tk('h') }], [fill('f4')]),
  ];
}
/** the common goals: g = { a..f: game id }, names = { a..f: goal text }, plus the two lists */
export function officeGoals(ids, tx, open, close, early) {
  const one = (k, tier, bonus, min) => ({ id: ids[k], tier, text: tx[k], bonus, test: s => s.count(ids[k]) > 0 && s.min(ids[k]) >= min });
  return [{ id: 'day', text: tx.day, bonus: 5, test: s => s.games >= 6 && s.mean >= .85 }, one('a', undefined, 3, .85), one('b', undefined, 3, .85),
    { id: 'lists', text: tx.lists, bonus: 3, test: s => s.phase(open).done >= s.phase(open).must && s.phase(close).must > 0 && s.phase(close).done >= s.phase(close).must },
    one('c', 2, 4, .8), one('d', 2, 4, .8), one('e', 3, 5, .8), one('f', 3, 5, .8)].map(q => (q.tier ? q : (delete q.tier, q)));
}
export { K, R, box, INK, GOOD, BAD, GOLD, T, mid };
