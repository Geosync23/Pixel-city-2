// Elevated light-rail loop: corridor, viaduct (deck + piers), 8 stations. world.rail contract is documented in city.js.
import { GT, W, H, RIV, level } from './_ctx.js';
import { pad } from './_terrain.js';
import * as R from '../engine/raster.js';

export const RAIL_PATH = [[43, 123], [276, 123], [276, 129], [376, 129], [376, 305], [43, 305]];
export const LEGS = [ // deck rectangles: axis, centre coordinate, from, to
  { axis: 'x', c: 123, a: 40, b: 279 }, { axis: 'x', c: 129, a: 273, b: 379 }, { axis: 'y', c: 376, a: 132, b: 302 }, { axis: 'x', c: 305, a: 40, b: 379 }, { axis: 'y', c: 43, a: 126, b: 302 },
];
const lerp = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 0; i < pts.length - 1; i++) { const p = pts[i], q = pts[i + 1]; if (t <= q[0]) return p[1] + (q[1] - p[1]) * (t - p[0]) / (q[0] - p[0]); } return pts[pts.length - 1][1]; };
/** absolute height of the track bed at a point of the loop */
export function deckZ(x, y) { if (y < 131) return 8; if (y > 301) return 6; if (x > 200) return lerp(y, [[132, 8], [172, 7], [260, 7], [300, 6]]); return lerp(y, [[126, 8], [150, 6]]); }
export const STATIONS = [
  { id: 'hillcrest', name: 'Hillcrest', x: 84, y: 123, axis: 'x', side: 1, down: true }, { id: 'arts', name: 'Arts Quarter', x: 220, y: 123, axis: 'x', side: 1, down: true },
  { id: 'airport', name: 'Airport', x: 326, y: 129, axis: 'x', side: -1 }, { id: 'maplewood', name: 'Maplewood', x: 376, y: 216, axis: 'y', side: -1, lift: true, sd: 1, ew: 2 },   /* sd: the side the walk-up entrance stands on when it is not `side` (Maplewood: the grass strip; its old plaza lies under the viaduct), ew: entry stair width */
  { id: 'railyard', name: 'Railyard', x: 334, y: 305, axis: 'x', side: 1 }, { id: 'central', name: 'Central', x: 213, y: 305, axis: 'x', side: 1, central: true },
  { id: 'harbor', name: 'Harborside', x: 100, y: 305, axis: 'x', side: 1 }, { id: 'oldtown', name: 'Old Town', x: 43, y: 248, axis: 'y', side: -1 },
];
export function terrain(c) {
  const w = c.world;
  for (const L of LEGS) { const f = (x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (!c.occ[y * W + x]) { c.occ[y * W + x] = 5; w.gt[y * W + x] = GT.gravel; } }; if (L.axis === 'x') f(L.a, L.c - 3, L.b, L.c + 3); else f(L.c - 3, L.a, L.c + 3, L.b); }
  for (const s of STATIONS) {
    if (s.axis === 'x') { const y0 = s.side > 0 ? s.y + 3 : s.y - 10, y1 = s.side > 0 ? s.y + 10 : s.y - 3; if (s.down) { const z = level(s.x, s.y - 4); pad(c, s.x - 13, s.y - 3, s.x + 13, s.y + 7, z); for (let k = 0; k <= 4; k++) pad(c, s.x + 5, s.y + 7 + k, s.x + 8, s.y + 7 + k, z - k * (z - 1) / 4); w.ground(s.x + 5, s.y + 7, s.x + 8, s.y + 11, GT.stairs); c.occSet(s.x + 5, s.y + 7, s.x + 8, s.y + 12, 6); w.ground(s.x - 13, s.y + 3, s.x + 13, s.y + 7, GT.plaza); c.occSet(s.x - 13, s.y + 3, s.x + 13, s.y + 7, 6); }
      else { for (let y = y0; y < y1; y++) for (let x = s.x - 13; x < s.x + 13; x++) if (!c.occ[y * W + x] || c.occ[y * W + x] === 5) { c.occ[y * W + x] = 6; w.gt[y * W + x] = GT.plaza; } } }
    else { const x0 = s.lift ? s.x - 3 : s.x - 11, x1 = s.lift ? s.x + 3 : s.x - 3; for (let y = s.y - 13; y < s.y + 13; y++) for (let x = x0; x < x1; x++) if (!c.occ[y * W + x] || c.occ[y * W + x] === 5) { c.occ[y * W + x] = 6; w.gt[y * W + x] = GT.plaza; } }
  }
}
const boxDeck = len => ({ key: 'deck' + len, size: [len, 6, .6], solid: false, vb: [0, 0, 0, len, 6, 1.2], draw() { R.box(0, 0, 0, len, 6, .6, '#b9b4a8'); R.qz(0, len, 1.2, 2.2, .62, '#6b5a4a'); R.qz(0, len, 3.8, 4.8, .62, '#6b5a4a'); R.box(0, 5.8, .6, len, .2, .5, '#a39e93', { ol: false }); } });
const boxPier = h => ({ key: 'pier' + h, size: [1.4, 1.6, h], draw() { R.box(.2, .2, 0, 1, 1.2, h - .4, '#b9b4a8'); R.box(0, 0, h - .4, 1.4, 1.6, .4, '#a39e93'); } });
/* ---------- walk-up stations (owner msg 292; design: docs/TRAINS_REVAMP.md 3) ----------
   The station is an UPPER LEVEL over the street (engine/world.js decks): the ground under it is untouched. Local frame: u along the track (the station
   house end is at +u), v across (the entrance / plaza side is +v). World = T(u, v).
     platforms        u -13..b-6, v 3..6 (near) and v -6..-3 (far), height P            platform stairs  u b-6..b on the same rows, P down to M
     band (mezzanine) u b..b+4 across everything (v -6..6+ew), height M, under the tracks; the gate line is v 5.5..6, the landing with the booth v >= 6
     entry stair      u b-6..b, v 6..6+ew, the street up to M; a solid flight on the plaza. Its first half unit is the PORTAL (ground walkers step onto the upper
                      level there), the 1.5 units of plaza in front of it the APRON (upper walkers step back onto the ground).
   e (which end) and b (9, or less where a road or a building is in the way of the entry stair) are found per station. */
const NOGO = new Set([GT.asphalt, GT.tarmac, GT.water, GT.deepwater, GT.void]);
export function planStation(c, s) {
  const w = c.world, X = s.axis === 'x', sd = s.sd || s.side, ew = s.ew || 3, z = deckZ(s.x, s.y), P = z + .6, M = P - 3;
  const mk = (e, b) => { const T = (u, v) => X ? [s.x + e * u, s.y + sd * v] : [s.x + sd * v, s.y + e * u], rect = (u0, u1, v0, v1) => { const a = T(u0, v0), q = T(u1, v1); return { x0: Math.min(a[0], q[0]), y0: Math.min(a[1], q[1]), x1: Math.max(a[0], q[0]), y1: Math.max(a[1], q[1]) }; };
    const bad = r => { for (let y = r.y0 + .5; y < r.y1; y++) for (let x = r.x0 + .5; x < r.x1; x++) if (NOGO.has(w.tileType(x, y)) || c.occAt(x, y) === 1) return true; return false; };
    return { e, b, T, rect, bad }; };
  let F = null; for (const b of [9, 8, 7, 6]) { for (const e of [1, -1]) { const f = mk(e, b); if (!f.bad(f.rect(b - 8, b + 4, 6, 6 + ew))) { F = f; break; } } if (F) break; }
  if (!F) F = mk(1, 9);
  const { e, b, T, rect } = F, foot = T(b - 6.7, 6 + ew / 2), g = w.heightAt(foot[0], foot[1]), ax = X ? 'x' : 'y', rampU = (r, za, zb) => { const a = T(b - 6, 0), q = T(b, 0); return Object.assign(r, { ramp: { axis: ax, a: X ? a[0] : a[1], b: X ? q[0] : q[1], za, zb } }); }, pt = (u, v) => { const q = T(u, v); return { x: q[0], y: q[1] }; };
  return { e, sd, b, ew, P, M, g, axis: s.axis, T, rect,
    decks: [Object.assign(rect(-13, b - 6, 3, 6), { z: P, kind: 'plat', side: 1 }), Object.assign(rect(-13, b - 6, -6, -3), { z: P, kind: 'plat', side: -1 }),
      rampU(Object.assign(rect(b - 6, b, 3, 6), { kind: 'stair', side: 1 }), P, M), rampU(Object.assign(rect(b - 6, b, -6, -3), { kind: 'stair', side: -1 }), P, M),
      Object.assign(rect(b, b + 4, -6, 6 + ew), { z: M, kind: 'band' }), rampU(Object.assign(rect(b - 6, b, 6, 6 + ew), { kind: 'entry' }), g, M)],
    foot: { x: foot[0], y: foot[1] }, portal: rect(b - 6, b - 5.5, 6, 6 + ew), apron: rect(b - 7.5, b - 6, 6, 6 + ew), mass: rect(b - 5.5, b, 6, 6 + ew), in: pt(b - 5.75, 6 + ew / 2), out: pt(b - 6.6, 6 + ew / 2),
    gate: rect(b, b + 4, 5.5, 6), wall: rect(b - 1.5, b, 5.5, 6), tap: pt(b + 2, 6.6), spot: side => pt(b - 9, side > 0 ? 4.4 : -4.4) };
}
const SLAB = '#b9b4a8', TILE = '#d9d2c0', STEP = '#c9c2b2', STEEL = '#56636b';
function buildStation(c, s, pl, P_, u) {
  const w = c.world, { e, b, ew, P, M, g, T, rect } = pl;
  const span = (id, u0, u1, ac, o) => P_(id, e > 0 ? u0 : -u1, ac, o);   /* a prop that runs along the track from u0 to u1, at world `across` ac */
  /* platforms, canopies, name signs, benches (the old dressing, cut back to make room for the stairs) */
  for (const side of [-1, 1]) { const ac = side < 0 ? -6 : 3, len = b + 6, edge = side < 0 ? 'y1' : 'y0';
    span('prop.rail.platform', -12, -12 + Math.min(16, len), ac, { p: { len: Math.min(16, len), edge }, z: u, solid: false }); if (len > 16) span('prop.rail.platform', 4, -12 + len, ac, { p: { len: len - 16, edge }, z: u, solid: false });
    const cl = Math.min(16, len - 1); span('prop.rail.canopy', b - 7 - cl, b - 7, ac, { p: { len: cl }, z: u + 1.2, solid: false });
    span('prop.rail.namesign', -6, -3, side < 0 ? -5.8 : 5.6, { p: { name: s.name.toUpperCase() }, z: u + 1.2, solid: false }); span('prop.rail.bench', -11, -9.4, side < 0 ? -5.6 : 5, { p: {}, z: u + 1.2, solid: false }); }
  const mine = new Set(), put = (key, r, z0, h, draw, o = {}) => { const ob = w.placeCustom({ key: 'stn_' + key, size: [r.x1 - r.x0, r.y1 - r.y0, h], solid: false, draw, vb: o.vb }, r.x0, r.y0, { z: z0 }); mine.add(ob); return ob; };
  /* the entry stair stands on the plaza: clear the street furniture from its footprint and apron (the rest of the station is overhead; the street stays as it is) */
  for (const ob of w.objs.slice()) { const B = ob.B; if (!B || /^prop\.rail\.|^custom:(deck|pier|stn_)/.test(ob.id) || (ob.a && (ob.a.kind === 'vehicle' || ob.a.kind === 'building'))) continue; const cx = (B[0] + B[3]) / 2, cy = (B[1] + B[4]) / 2, r = rect(b - 7.5, b + 4, 6, 6 + ew); if (cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1) w.remove(ob); }
  /* structure, first pass: flights as one-unit steps, the band as a slab on posts, gate posts, a booth (art pass follows) */
  const flight = (key, v0, v1, za, zb, solidBelow) => { for (let k = 0; k < 6; k++) { const r = rect(b - 6 + k, b - 5 + k, v0, v1), zt = za + (zb - za) * (k + .5) / 6, z0 = solidBelow ? Math.min(g, zt - .2) : zt - .35; put(key + k, r, z0, zt - z0, function () { R.box(0, 0, 0, r.x1 - r.x0, r.y1 - r.y0, zt - z0, STEP); }); } };
  flight('entry', 6, 6 + ew, g, M, true); flight('near', 3, 6, P, M, false); flight('far', -6, -3, P, M, false);
  { const r = rect(b, b + 4, -6, 6 + ew), dx = r.x1 - r.x0, dy = r.y1 - r.y0; put('band', r, M - .3, .3, function () { R.box(0, 0, 0, dx, dy, .3, SLAB); R.qz(.1, dx - .1, .1, dy - .1, .31, TILE); });
    for (const [pu, pv] of [[b + .2, 6 + ew - .2], [b + 3.8, 6 + ew - .2], [b + .2, 3.2], [b + 3.8, 3.2], [b + .2, -3.2], [b + 3.8, -3.2]]) { const q = T(pu, pv), gz = w.heightAt(q[0], q[1]), t = w.tileType(q[0], q[1]); if (M - .3 - gz > .3 && !NOGO.has(t)) { put('post', { x0: q[0] - .15, y0: q[1] - .15, x1: q[0] + .15, y1: q[1] + .15 }, gz, M - .3 - gz, function () { R.box(0, 0, 0, .3, .3, M - .3 - gz, STEEL); }); w.block(q[0] - .2, q[1] - .2, q[0] + .2, q[1] + .2); } } }
  for (const k of [.9, 1.9, 2.9]) { const q = T(b + k, 5.75); put('gate', { x0: q[0] - .15, y0: q[1] - .15, x1: q[0] + .15, y1: q[1] + .15 }, M, .95, function () { R.box(0, 0, 0, .3, .3, .95, STEEL); R.box(0, 0, .8, .3, .3, .15, '#e0453a', { ol: false }); }); }
  { const r = rect(b + 2.6, b + 3.9, 6 + ew - 1.3, 6 + ew - .1), dx = r.x1 - r.x0, dy = r.y1 - r.y0; put('booth', r, M, 2.1, function () { R.box(0, 0, 0, dx, dy, 1, '#2f6f76'); R.box(0, 0, 1, dx, dy, .8, '#bfe0e6'); R.box(-.1, -.1, 1.8, dx + .2, dy + .2, .3, '#2f6f76'); }); }
  w.block(pl.mass.x0, pl.mass.y0, pl.mass.x1, pl.mass.y1); w.free(pl.portal.x0, pl.portal.y0, pl.portal.x1, pl.portal.y1); w.free(pl.apron.x0, pl.apron.y0, pl.apron.x1, pl.apron.y1);   /* on the ground the flight is a solid mass; its first half step and the plaza in front of it are free */
  return pl.foot;
}
/** LAST build step: take the old station pieces away, build the walk-up stations, lay their decks on the upper level, seal the edges, shut the gates */
export function decks(c) {
  const w = c.world; if (!w.rail) return;
  for (const st of w.rail.stations) { if (!st._old) continue; const s = st._src, X = s.axis === 'x', u = st.deckZ - .6;
    for (const ob of st._old) w.remove(ob); delete st._old; delete st._src;
    const P = (id, along, across, o = {}) => { const a = c.has(id) ? id : null; if (!a) return null; return X ? c.put(a, s.x + along, s.y + across, { p: o.p, z: o.z, solid: o.solid }) : c.put(a, s.x + across, s.y + along, { p: o.p, z: o.z, flip: true, solid: o.solid }); };
    const pl = st.walk = planStation(c, s), ent = buildStation(c, s, pl, P, u); st.entrance = ent; const poi = w.pois.find(q => q.id === 'station:' + s.id); if (poi) { poi.x = ent.x; poi.y = ent.y; }
    for (const d of pl.decks) w.addDeck(d); }
  w.sealDecks();
  for (const st of w.rail.stations) { const pl = st.walk; if (!pl) continue; w.addApron(pl.apron); w.upBlock(pl.wall); w.upBlock(pl.gate); }
}
export function build(c) {
  const w = c.world, has = id => c.has(id), r = c.sub(11);
  const deck = (x, y, len, flip, z) => { if (has('prop.rail.viaduct')) c.put('prop.rail.viaduct', x, y, { p: { len }, flip, z: z - .6, solid: false }); else w.placeCustom(boxDeck(len), x, y, { flip, z: z - .6 }); };
  const pier = (x, y, flip, zTop) => { const o = c.occAt(x, y); if (o === 1 || o === 4 || o === 3) return; const g = w.heightAt(x, y), h = Math.round((zTop - .6 - g) * 4) / 4; if (h < 2) return; const X = x - (flip ? .8 : .7), Y = y - (flip ? .7 : .8); if (has('prop.rail.pier')) c.put('prop.rail.pier', X, Y, { p: { h, seed: 1 + (r() * 99 | 0), poster: r() < .3 }, flip, z: g }); else w.placeCustom(boxPier(h), X, Y, { flip, z: g }); };
  for (const L of LEGS) for (let t = L.a; t < L.b; t += 8) {
    const len = Math.min(8, L.b - t), mid = t + len / 2, x = L.axis === 'x' ? mid : L.c, y = L.axis === 'x' ? L.c : mid, z = Math.round(deckZ(x, y) * 8) / 8;
    if (L.axis === 'x') { deck(t, L.c - 3, len, false, z); pier(t + 4, L.c, false, z); } else { deck(L.c - 3, t, len, true, z); pier(L.c, t + 4, true, z); }
  }
  const stations = [];
  for (const s of STATIONS) {
    const z = deckZ(s.x, s.y), u = z - .6, X = s.axis === 'x';
    /* owner msg 292: the street stations become WALK-UP stations in the LAST build step (decks(), below). Until then they are built exactly as before, so that every later
       step (furnishing, dressing) sees the same city and draws the same random numbers; decks() then takes these old pieces (`old`) away and puts the new station in. */
    const n0 = w.objs.length;
    const P = (id, along, across, o = {}) => { const a = c.has(id) ? id : null; if (!a) return null; const sz = c.size(a, o.p); return X ? c.put(a, s.x + along, s.y + across, { p: o.p, z: o.z, solid: o.solid }) : c.put(a, s.x + across, s.y + along, { p: o.p, z: o.z, flip: true, solid: o.solid }); };
    for (const sd of [-1, 1]) { const ac = sd < 0 ? -6 : 3; P('prop.rail.platform', -12, ac, { p: { len: 16, edge: sd < 0 ? 'y1' : 'y0' }, z: u, solid: false }); P('prop.rail.platform', 4, ac, { p: { len: 8, edge: sd < 0 ? 'y1' : 'y0' }, z: u, solid: false }); P('prop.rail.canopy', -8, ac, { p: { len: 16 }, z: u + 1.2, solid: false }); P('prop.rail.namesign', 5, sd < 0 ? -5.8 : 5.6, { p: { name: s.name.toUpperCase(), }, z: u + 1.2, solid: false }); P('prop.rail.bench', -11, sd < 0 ? -5.6 : 5, { p: {}, z: u + 1.2, solid: false }); }
    let ent;
    if (s.central && c.centralDoor) ent = { x: c.centralDoor.x, y: c.centralDoor.y }; else if (s.lift) { c.put('bld.rail.elevator', s.x - 3.4, s.y - 1.1, { p: { h: u + 1.2 - w.heightAt(s.x - 2, s.y) } }); ent = { x: s.x - 4.5, y: s.y + 2 }; }
    else if (X) { const y = s.side > 0 ? s.y + 6.2 : s.y - 8.6, g = w.heightAt(s.x, y + 1.2); c.put('bld.rail.stairs', s.x - 5, y, { p: { h: u + 1.2 - g, esc: true, seed: 3 } }); c.put('bld.rail.elevator', s.x + 3.6, s.side > 0 ? s.y + 6.2 : s.y - 8.4, { p: { h: u + 1.2 - g } }); ent = { x: s.x - 1, y: s.side > 0 ? s.y + 9.2 : s.y - 9.2 }; }
    else { const g = w.heightAt(s.x - 8, s.y); c.put('bld.rail.stairs', s.x - 8.6, s.y - 5, { p: { h: u + 1.2 - g, esc: true, seed: 3 }, flip: true }); ent = { x: s.x - 9.4, y: s.y - 1 }; }
    if (!c.has('bld.rail.stairs')) w.placeCustom({ key: 'stn' + s.id, size: [1, 1, 3], draw() { R.box(.3, .3, 0, .4, .4, 3, '#56636b'); R.signY(s.name.toUpperCase(), -1, 2, .8, 2.2, 2.9, '#e0453a', '#ffffff'); }, vb: [-1.2, 0, 0, 2.2, 1, 3.2] }, ent.x + 1, ent.y - 1.5, {});
    c.put(c.first('prop.rail.ticket'), ent.x + 2, ent.y - .2, { p: {}, free: true });
    w.poi({ type: 'station', id: 'station:' + s.id, name: s.name + ' Station', x: ent.x, y: ent.y, station: s.id });
    w.poi({ type: 'landmark', id: 'lm:station:' + s.id, name: s.name + ' Station', x: s.x, y: s.y });
    stations.push({ id: s.id, venueId: 'st_' + s.id, name: s.name, x: s.x, y: s.y, axis: s.axis, platformZ: z + .6, deckZ: z, entrance: ent, _old: s.central ? null : w.objs.slice(n0), _src: s });
  }
  // sample the loop every 4 units for train animation
  const profile = []; for (let i = 0; i < RAIL_PATH.length; i++) { const a = RAIL_PATH[i], b = RAIL_PATH[(i + 1) % RAIL_PATH.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let k = 0; k < n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; profile.push({ x, y, z: deckZ(x, y) }); } }
  w.rail = { z: 5, path: RAIL_PATH.map(p => p.slice()), stations, profile, deckZ, trackOffsets: [-1.3, 1.3], deckWidth: 6 };
}
