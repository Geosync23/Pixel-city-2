// Elevated light-rail loop: corridor, viaduct (deck + piers), 8 stations. world.rail contract is documented in city.js.
import { GT, W, H, RIV, level } from './_ctx.js';
import { pad } from './_terrain.js';
import * as R from '../engine/raster.js';
import * as K from '../art/transit/_walkup.js';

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
  /* owner msg 294: ONE plain staircase per side, in line with its platform and under the station's own footprint: street -> stair -> a small tiled landing with the
     turnstiles -> the platform of that side. No way across upstairs: to change direction you go back down and under the tracks. Each side has its own frame:
     u along the track (the stair end at +u; e = which world end that is), v = distance out from the track's centre line (3..6 = the platform strip). */
  const w = c.world, X = s.axis === 'x', sd = s.sd || s.side, z = deckZ(s.x, s.y), P = z + .6, RUN = 12, ax = X ? 'x' : 'y', cl = t => Math.max(0, Math.min(1, t));
  const mk = (k, e, pe) => { const T = (u, v) => X ? [s.x + e * u, s.y + sd * k * v] : [s.x + sd * k * v, s.y + e * u], rect = (u0, u1, v0, v1) => { const a = T(u0, v0), q = T(u1, v1); return { x0: Math.min(a[0], q[0]), y0: Math.min(a[1], q[1]), x1: Math.max(a[0], q[0]), y1: Math.max(a[1], q[1]) }; }; return { e, pe, T, rect }; };
  const bad = r => { for (let y = r.y0 + .5; y < r.y1; y++) for (let x = r.x0 + .5; x < r.x1; x++) if (NOGO.has(w.tileType(x, y)) || c.occAt(x, y) === 1) return true; for (const q of w.pois) if (q.type !== 'station' && q.x > r.x0 - .6 && q.x < r.x1 + .6 && q.y > r.y0 - .6 && q.y < r.y1 + .6) return true; return false; };
  /* vo = the outer edge of the stair: 3 wide where the ground allows (a plaza), 2 wide where the platform overhangs a road and only the sidewalk is free */
  const sides = [1, -1].map(k => { let F = null; for (const vo of [6, 5]) { for (const pe of [2, 1, 0, -1, -2, -3, -4, -6]) { for (const e of [1, -1]) { const f = mk(k, e, pe); if (!bad(f.rect(pe + 7, pe + 15.5, 3, vo))) { F = f; F.vo = vo; break; } } if (F) break; } if (F) break; } const forced = !F; if (!F) { F = mk(k, 1, 2); F.vo = 5; }
    const { e, pe, T, rect, vo } = F, vc = (3 + vo) / 2, foot = T(pe + 14.7, vc), g = w.heightAt(foot[0], foot[1]), a = T(pe + 2, 0), q = T(pe + 14, 0), pt = (u, v) => { const o = T(u, v); return { x: o[0], y: o[1] }; };
    return { side: k, e, pe, vo, vc, g, P, T, rect, forced, bad, zAt: u => P - (P - g) * cl((u - pe - 2) / RUN),
      decks: [Object.assign(rect(-13, pe, 3, 6), { z: P, kind: 'plat', side: k }), Object.assign(rect(pe, pe + 2, 3, vo), { z: P, kind: 'land', side: k }), Object.assign(rect(pe + 2, pe + 14, 3, vo), { kind: 'stair', side: k, ramp: { axis: ax, a: X ? a[0] : a[1], b: X ? q[0] : q[1], za: P, zb: g } })],
      foot: { x: foot[0], y: foot[1] }, portal: rect(pe + 13.5, pe + 14, 3, vo), apron: rect(pe + 14, pe + 15.5, 3, vo), mass: rect(pe + 8, pe + 13.5, 3, vo), in: pt(pe + 13.75, vc), out: pt(pe + 14.6, vc),
      gate: rect(pe, pe + .5, 3, vo), tap: pt(pe + 1.2, vc), spot: pt(Math.min(pe - 3.5, 0), 4.4) }; });
  return { sd, P, axis: s.axis, sides, side: k => sides[k > 0 ? 0 : 1], foot: sides[0].foot };
}
function buildStation(c, s, pl, P_, u) {
  const w = c.world, { sd, P } = pl, th = K.theme(s.id), RED = '#d2412f', NM = s.name.toUpperCase();
  for (const S of pl.sides) { const { e, pe, T, rect, g, side: k, zAt, vo, vc } = S, ws = sd * k, tag = k > 0 ? 'n' : 'f';
    const span = (id, u0, u1, ac, o) => P_(id, e > 0 ? u0 : -u1, ac, o);   /* a prop that runs along the track from u0 to u1, at world `across` ac */
    /* platform, canopy, name sign, bench (the old dressing, as long as this side's platform) */
    { const ac = ws < 0 ? -6 : 3, len = pe + 12, edge = ws < 0 ? 'y1' : 'y0', cl = Math.min(16, len - 1);
      span('prop.rail.platform', -12, pe, ac, { p: { len, edge }, z: u, solid: false }); span('prop.rail.canopy', pe - 1 - cl, pe - 1, ac, { p: { len: cl }, z: u + 1.2, solid: false });
      const n0 = pe >= -2 ? -6 : -11; span('prop.rail.namesign', n0, n0 + 3, ws < 0 ? -5.8 : 5.6, { p: { name: NM }, z: u + 1.2, solid: false }); if (pe >= -2) span('prop.rail.bench', -11, -9.4, ws < 0 ? -5.6 : 5, { p: {}, z: u + 1.2, solid: false }); }
    const piece = (key, uv, z0, h, fn, pd = 0) => { const r = rect(uv[0], uv[1], uv[2], uv[3]), dx = r.x1 - r.x0, dy = r.y1 - r.y0; return w.placeCustom({ key: 'stn_' + s.id + '_' + tag + key, size: [dx, dy, h], solid: false, draw() { fn(K.frame(S, r, z0)); }, vb: [-pd, -pd, 0, dx + pd, dy + pd, h + pd] }, r.x0, r.y0, { z: z0 }); };
    /* the lower half of the stair stands on the street: clear the street furniture from its footprint and apron */
    for (const ob of w.objs.slice()) { const B = ob.B; if (!B || /^prop\.rail\.|^custom:(deck|pier|stn_)/.test(ob.id) || (ob.a && (ob.a.kind === 'vehicle' || ob.a.kind === 'building'))) continue; const cx = (B[0] + B[3]) / 2, cy = (B[1] + B[4]) / 2, r = rect(pe + 7.5, pe + 15.5, 3, vo); if (cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1) w.remove(ob); }
    /* the flight (art: src/art/transit/_walkup.js): one object per unit so people sort right on it; the top half is open underneath, the bottom half a tiled mass. Rails and signs are thin objects of their own */
    for (let i = 0; i < 12; i++) { const u0 = pe + 2 + i, solid = i >= 6, zb = g - .5, z0 = solid ? zb : zAt(u0 + .75) - .2; piece('st' + i, [u0, u0 + 1, 3, vo], z0, zAt(u0 + .25) - z0, F => K.treads(F, th, u0, 3, vo, zAt, zb, solid, RED)); }
    for (const [key, v] of [['r0', 3.15], ['r1', vo - .05]]) piece(key, [pe + 2, pe + 14, v - .03, v + .03], g - .5, P + 1.5 - g, F => K.rail(F, pe + 2, pe + 14, v, zAt, RED, pe + 8), .1);
    piece('land', [pe, pe + 2, 3, vo], P - .3, .3, F => K.band(F, th, pe, pe + 2, 3, vo, P), .05);
    for (const pv of [3.3, vo - .3]) { const q = T(pe + 1.75, pv), gz = w.heightAt(q[0], q[1]), o = c.occAt(q[0], q[1]); if (P - .3 - gz > .3 && !NOGO.has(w.tileType(q[0], q[1])) && o !== 1) piece('post' + pv, [pe + 1.53, pe + 1.97, pv - .22, pv + .22], gz, P - .3 - gz, F => K.post(F, pe + 1.75, pv, gz, P - .3 - gz)); }
    for (const [key, v] of [['b0', 3.15], ['b1', vo - .03]]) piece(key, [pe, pe + 2, v - .03, v + .03], P, 1.05, F => K.balustrade(F, [pe, v], [pe + 2, v], P), .05);
    /* the turnstiles across the landing: three cabinets, two lanes; the flaps are swapped by sim/stations.js when the gate opens */
    const cv = vo > 5 ? [3.2, 4.5, 5.8] : [3.2, 4.8]; S.flaps = { shut: [], open: [] };
    for (const [i, v] of cv.entries()) { piece('cab' + i, [pe, pe + .6, v - .15, v + .15], P, .96, F => K.cabinet(F, pe, pe + .6, v - .15, v + .15, P, RED));
      if (i < cv.length - 1) { const a = [pe + .3, v + .15], q = [pe + .3, cv[i + 1] - .15]; S.flaps.shut.push(piece('flap' + i, [pe + .27, pe + .33, a[1], q[1]], P + .3, .55, F => K.flaps(F, a, q, P, false))); const o = piece('flapo' + i, [pe + .27, pe + .33, a[1], q[1]], P + .3, .55, F => K.flaps(F, a, q, P, true)); o.hidden = true; S.flaps.open.push(o); } }
    /* the street side: a portal over the stair foot with the station's name (the direction board above it is hung by sim/stations.js, which knows the timetable) */
    { const PL = Math.max(vo - 3.2, K.tw(NM)), pa = [pe + 14, vc - PL / 2], pb = [pe + 14, vc + PL / 2], p0 = [pe + 14, 3.1], p1 = [pe + 14, vo - .1];
      for (const [i, p] of [p0, p1].entries()) piece('pp' + i, [p[0] - .1, p[0] + .1, p[1] - .1, p[1] + .1], g, 2.5, F => F.box(p[0] - .1, p[0] + .1, p[1] - .1, p[1] + .1, g, 2.5, K.STEEL));
      piece('portal', [pe + 13.94, pe + 14.06, pa[1], pb[1]], g + 2.5, .85, F => K.portalBeam(F, NM, pa, pb, p0, p1, g, th, RED), .1); }
    if (k > 0) {   /* the plaza side: a tall TRAIN pylon and a little ticket booth beside the stair */
      { const pu = pe + 15.9, pv = 6.5, r = rect(pu - .8, pu + .8, pv - .3, pv + .3); if (!S.bad(r)) { const f = T(pu, pv), gz = w.heightAt(f[0], f[1]); piece('pylon', [pu - .8, pu + .8, pv - .25, pv + .25], gz, 5.3, F => K.pylon(F, NM, [pu - .8, pv], [pu + .8, pv], gz, RED), .6); } }
      { const uv = [pe + 11.4, pe + 12.7, 6.3, 7.6], r = rect(uv[0], uv[1], uv[2], uv[3]); if (!S.bad(r)) { for (const ob of w.objs.slice()) { const B = ob.B; if (!B || /^prop\.rail\.|^custom:/.test(ob.id) || (ob.a && (ob.a.kind === 'vehicle' || ob.a.kind === 'building'))) continue; const cx = (B[0] + B[3]) / 2, cy = (B[1] + B[4]) / 2; if (cx > r.x0 - .3 && cx < r.x1 + .3 && cy > r.y0 - .3 && cy < r.y1 + .3) w.remove(ob); }
          const f = T(pe + 12, 7), gz = w.heightAt(f[0], f[1]); piece('booth', uv, gz, 2.35, F => K.booth(F, th, uv[0], uv[1], uv[2], uv[3], gz), .2); w.block(r.x0, r.y0, r.x1, r.y1); S.booth = r; } } }
    w.block(S.mass.x0, S.mass.y0, S.mass.x1, S.mass.y1); w.free(S.portal.x0, S.portal.y0, S.portal.x1, S.portal.y1); w.free(S.apron.x0, S.apron.y0, S.apron.x1, S.apron.y1);   /* on the ground the low half of the flight is a solid mass; its last half step and the street in front of it are free */
  }
  return pl.foot;
}
/** LAST build step: take the old station pieces away, build the walk-up stations, lay their decks on the upper level, seal the edges, shut the gates */
export function decks(c) {
  const w = c.world; if (!w.rail) return;
  for (const st of w.rail.stations) { if (!st._old) continue; const s = st._src, X = s.axis === 'x', u = st.deckZ - .6;
    for (const ob of st._old) w.remove(ob); delete st._old; delete st._src;
    const P = (id, along, across, o = {}) => { const a = c.has(id) ? id : null; if (!a) return null; return X ? c.put(a, s.x + along, s.y + across, { p: o.p, z: o.z, solid: o.solid }) : c.put(a, s.x + across, s.y + along, { p: o.p, z: o.z, flip: true, solid: o.solid }); };
    const pl = st.walk = planStation(c, s), ent = buildStation(c, s, pl, P, u); st.entrance = ent; const poi = w.pois.find(q => q.id === 'station:' + s.id); if (poi) { poi.x = ent.x; poi.y = ent.y; }
    for (const S of pl.sides) for (const d of S.decks) w.addDeck(d); }
  w.sealDecks();
  for (const st of w.rail.stations) { const pl = st.walk; if (!pl) continue; for (const S of pl.sides) { w.addApron(S.apron); w.upBlock(S.gate); } }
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
