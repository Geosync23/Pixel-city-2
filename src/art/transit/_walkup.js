// Walk-up station kit (owner msg 292, docs/TRAINS_REVAMP.md): the pieces of an ordinary street station that the player walks through.
// Entry stair on the plaza -> tiled mezzanine under the tracks with turnstiles and a ticket booth -> a stair to each platform.
// Everything is drawn in the STATION FRAME (u along the track, v across, world z) through frame(pl, r, z0): pl = the walk plan of src/world/_rail.js
// (T, rect), r = the world rect the object is placed at, z0 = the world z it is placed at. The pieces are placed by _rail.js buildStation (structure)
// and src/sim/stations.js (direction signs, which need the timetable). To restyle a station: THEMES below; to redraw a piece: its function here.
import { box, qy, qx, qz, lw, fq, lit, dk, lt, PAT, signY, signX, textW, U } from '../../engine/raster.js';
import { glassY, glassX, halo } from './_lib.js';

export const STEEL = '#56636b', STEELD = '#3d4a54', NAVY = '#26335e', CREAM = '#fbf6e6', STEP = '#cfc8b8', NOSE = '#f2c230';
/** per station: wall (stair mass, booth), tiles a/b (mezzanine floor), trim (booth roof, fascia) */
export const THEMES = {
  hillcrest: { wall: '#a8553f', a: '#ead9bd', b: '#d9a37c', trim: '#7a3324' }, arts: { wall: '#6d4c8f', a: '#f0e2ec', b: '#58b0ac', trim: '#43306a' },
  airport: { wall: '#5f7f9c', a: '#eef2f4', b: '#b9cddb', trim: '#34506b' }, maplewood: { wall: '#5d8a57', a: '#f1ecd6', b: '#b9d3a0', trim: '#35603a' },
  railyard: { wall: '#8a5a3c', a: '#ddd3c2', b: '#7d7f86', trim: '#4a4d57' }, harbor: { wall: '#2f6f86', a: '#eef4ee', b: '#8fd0c6', trim: '#1f4f66' },
  oldtown: { wall: '#b98a3e', a: '#f3e6c4', b: '#c9744a', trim: '#7a5222' }, def: { wall: '#7d8792', a: '#e4ded0', b: '#c9c2b2', trim: '#4a5560' },
};
export const theme = id => THEMES[id] || THEMES.def;

export function frame(pl, r, z0) {
  const ox = r.x0, oy = r.y0, P = (u, v, z) => { const q = pl.T(u, v); return [q[0] - ox, q[1] - oy, z - z0]; };
  const B = (u0, u1, v0, v1) => { const q = pl.rect(u0, u1, v0, v1); return [q.x0 - ox, q.y0 - oy, q.x1 - q.x0, q.y1 - q.y0]; };
  const seg = (a, b, fy, fx) => { const p = P(a[0], a[1], 0), q = P(b[0], b[1], 0); return Math.abs(p[1] - q[1]) < 1e-6 ? fy(Math.min(p[0], q[0]), Math.max(p[0], q[0]), p[1]) : fx(p[0], Math.min(p[1], q[1]), Math.max(p[1], q[1])); };
  return { P,
    box(u0, u1, v0, v1, z, h, c, o) { const b = B(u0, u1, v0, v1); box(b[0], b[1], z - z0, b[2], b[3], h, c, o); },
    top(u0, u1, v0, v1, z, c) { const b = B(u0, u1, v0, v1); qz(b[0], b[0] + b[2], b[1], b[1] + b[3], z - z0, c); },
    line(a, b, c) { lw(P(a[0], a[1], a[2]), P(b[0], b[1], b[2]), c); },
    quad(pts, c) { fq(pts.map(p => P(p[0], p[1], p[2])), c); },
    wall(a, b, z, zz, c) { seg(a, b, (x0, x1, y) => qy(x0, x1, y, z - z0, zz - z0, c), (x, y0, y1) => qx(x, y0, y1, z - z0, zz - z0, c)); },
    glass(a, b, z, zz, c, n) { seg(a, b, (x0, x1, y) => glassY(x0, x1, y, z - z0, zz - z0, c, n), (x, y0, y1) => glassX(x, y0, y1, z - z0, zz - z0, c, n)); },
    sign(str, a, b, z, zz, bg, fg, o) { seg(a, b, (x0, x1, y) => signY(str, x0, x1, y, z - z0, zz - z0, bg, fg, o), (x, y0, y1) => signX(str, x, y0, y1, z - z0, zz - z0, bg, fg, o)); },
    glow(u, v, z, r, c) { const p = P(u, v, z); halo(p[0], p[1], p[2], r, c); } };
}
export const tw = (s, pad = 6) => (textW(String(s)) + pad) / U;

/** one unit of a flight: two treads. zAt(u) = the walking height; solid: a mass down to zb (entry stair), else open slabs */
export function treads(F, th, u0, v0, v1, zAt, zb, solid, col) {
  const p0 = F.P(u0, v0, 0), p1 = F.P(u0 + .5, v0, 0), js = p0[0] + p0[1] <= p1[0] + p1[1] ? [0, 1] : [1, 0];   /* far tread first */
  for (const j of js) { const a = u0 + j * .5, zt = zAt(a + .25);
    if (solid) F.box(a, a + .5, v0, v1, zb, zt - zb, th.wall, { t: STEP, ol: false }); else F.box(a, a + .5, v0, v1, zt - .2, .2, dk(STEP, .25), { t: STEP, ol: false });
    const lo = zAt(a + .01) < zAt(a + .49) ? a : a + .42; F.top(lo, lo + .08, v0, v1, zt + .002, NOSE); }
  if (solid && col) { const zt = zAt(u0 + .5); F.wall([u0, v1], [u0 + 1, v1], zt - .62, zt - .5, col); F.wall([u0, v0], [u0 + 1, v0], zt - .62, zt - .5, col); }
}
/** the rail along one edge of a flight (u0..u1 at v): a stringer under the open part (up to us), posts, two rails; col = the handrail */
export function rail(F, u0, u1, v, zAt, col, us) {
  if (us) F.quad([[u0, v, zAt(u0) - .45], [us, v, zAt(us) - .45], [us, v, zAt(us) - .12], [u0, v, zAt(u0) - .12]], STEELD);
  for (let u = u0; u <= u1 + .01; u += 1.5) F.line([u, v, zAt(u)], [u, v, zAt(u) + .95], STEEL);
  F.line([u0, v, zAt(u0) + .5], [u1, v, zAt(u1) + .5], STEEL); F.line([u0, v, zAt(u0) + .95], [u1, v, zAt(u1) + .95], col); F.line([u0, v, zAt(u0) + .9], [u1, v, zAt(u1) + .9], col);
}
/** the mezzanine slab: checker tiles in the station's colours, a border, a fascia stripe in the trim colour */
export function band(F, th, u0, u1, v0, v1, z, first = true, last = true) {
  F.box(u0, u1, v0, v1, z - .3, .3, '#b9b4a8', { t: PAT.ftile(th.a, th.b, .5), ol: false });
  const E = [[u0, u0 + .12, v0, v1], [u1 - .12, u1, v0, v1]]; if (first) E.push([u0, u1, v0, v0 + .12]); if (last) E.push([u0, u1, v1 - .12, v1]); for (const [a, b, c, d] of E) F.top(a, b, c, d, z + .002, th.trim);
  F.wall([u1, v0], [u1, v1], z - .3, z, '#a39e92'); F.wall([u0, v0], [u0, v1], z - .3, z, '#a39e92'); F.wall([u1, v0], [u1, v1], z - .2, z - .08, th.wall); F.wall([u0, v0], [u0, v1], z - .2, z - .08, th.wall);
  if (first) { F.wall([u0, v0], [u1, v0], z - .3, z, '#8f8a7e'); F.wall([u0, v0], [u1, v0], z - .2, z - .08, th.wall); } if (last) { F.wall([u0, v1], [u1, v1], z - .3, z, '#8f8a7e'); F.wall([u0, v1], [u1, v1], z - .2, z - .08, th.wall); }
}
export function post(F, u, v, z, h) { F.box(u - .15, u + .15, v - .15, v + .15, z, h, STEEL); F.box(u - .22, u + .22, v - .22, v + .22, z + h - .14, .14, STEELD, { ol: false }); }
/** glass balustrade from a to b (station frame points [u, v]) */
export function balustrade(F, a, b, z, h = 1) {
  F.glass(a, b, z + .08, z + h - .06, '#d4f2f6', 3); const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2));
  for (let i = 0; i <= n; i++) { const u = a[0] + (b[0] - a[0]) * i / n, v = a[1] + (b[1] - a[1]) * i / n; F.line([u, v, z], [u, v, z + h], STEEL); }
  F.line([a[0], a[1], z + h], [b[0], b[1], z + h], '#8d939e'); F.line([a[0], a[1], z + .06], [b[0], b[1], z + .06], STEEL);
}
/** a turnstile cabinet (a box u0..u1, v0..v1) with a lit reader on top */
export function cabinet(F, u0, u1, v0, v1, z, col) {
  F.box(u0, u1, v0, v1, z, .95, '#8e98a2', { t: col }); F.box(u0, u1, v0, v1, z, .12, STEELD, { ol: false });
  lit(() => { F.top(u1 - .22, u1 - .06, v0 + .07, v1 - .07, z + .952, '#fbf6e6'); });
}
/** the two flaps of one lane (from a to b, [u, v]): shut = red across the lane, open = green stubs */
export function flaps(F, a, b, z, open) {
  const c = open ? '#48c774' : '#e0453a', f = open ? .12 : .47, m = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  lit(() => { F.wall(a, m(f), z + .38, z + .82, c); F.wall(m(1 - f), b, z + .38, z + .82, c); });
}
/** the ticket booth: a little kiosk with a clerk behind the glass */
export function booth(F, th, u0, u1, v0, v1, z) {
  F.box(u0, u1, v0, v1, z, 1, th.wall, { ol: false }); F.box(u0, u1, v0, v1, z + .42, .1, th.a, { ol: false });
  const mu = (u0 + u1) / 2, mv = (v0 + v1) / 2; F.box(mu - .16, mu + .16, mv - .14, mv + .14, z + 1, .34, '#3f6fb0', { ol: false }); F.box(mu - .13, mu + .13, mv - .12, mv + .12, z + 1.34, .26, '#e2b48c', { ol: false }); F.box(mu - .15, mu + .15, mv - .14, mv + .14, z + 1.58, .1, NAVY, { ol: false });
  lit(() => { F.box(u0 + .04, u1 - .04, v0 + .04, v1 - .04, z + 1, .9, '#fff2c4', { ol: false, t: '#fff2c4', l: (X, Y) => ((X + 2 * Y) % 3 === 0 ? '#e6f6f8' : null), r: (X, Y) => ((X + 2 * Y) % 3 === 0 ? '#d4eef2' : null) }); });
  for (const [u, v] of [[u0, v0], [u1, v0], [u0, v1], [u1, v1]]) F.line([u, v, z + 1], [u, v, z + 1.9], STEELD);
  F.box(u0 - .12, u1 + .12, v0 - .12, v1 + .12, z + 1.9, .42, th.trim);
  lit(() => { F.sign('TICKETS', [u0 - .12, v0 - .12], [u1 + .12, v0 - .12], z + 1.94, z + 2.28, th.trim, CREAM, { frame: false }); F.sign('TICKETS', [u0 - .12, v1 + .12], [u1 + .12, v1 + .12], z + 1.94, z + 2.28, th.trim, CREAM, { frame: false });
    F.sign('TICKETS', [u0 - .12, v0 - .12], [u0 - .12, v1 + .12], z + 1.94, z + 2.28, th.trim, CREAM, { frame: false }); F.sign('TICKETS', [u1 + .12, v0 - .12], [u1 + .12, v1 + .12], z + 1.94, z + 2.28, th.trim, CREAM, { frame: false }); });
}
/** the street pylon at the stair foot: a tall post, TRAIN in the line's red, the station's name, a lamp on top. Board from a to b ([u, v]) */
export function pylon(F, name, a, b, z, col) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; F.box(m[0] - .14, m[0] + .14, m[1] - .14, m[1] + .14, z, 4.9, NAVY); F.box(m[0] - .24, m[0] + .24, m[1] - .24, m[1] + .24, z, .2, STEELD, { ol: false });
  lit(() => { F.sign('TRAIN', a, b, z + 3.9, z + 4.7, col, '#ffffff'); F.wall(a, b, z + 3.72, z + 3.9, CREAM); });
  F.box(m[0] - .2, m[0] + .2, m[1] - .2, m[1] + .2, z + 4.9, .32, '#fff2c4', { ol: false }); F.glow(m[0], m[1], z + 5.05, 8, '#fff2c4');
}
/** the beam of the portal over the stair foot, with the station's name (its two posts are objects of their own); a..b = the board ([u, v]) */
export function portalBeam(F, name, a, b, p0, p1, z, th, col) {
  F.wall(p0, p1, z + 2.5, z + 3.3, STEELD); lit(() => { F.sign(name, a, b, z + 2.72, z + 3.3, NAVY, CREAM); F.wall(a, b, z + 2.5, z + 2.72, col); });
}
/** a direction board on two posts: big line (WESTBOUND) on navy, a strip in the line's colour (LOOP A to OLD TOWN). a..b = the board, zb = the floor */
export function dirBoard(F, big, small, a, b, zb, col, h = 2.4) {
  for (const p of [a, b]) F.line([p[0], p[1], zb], [p[0], p[1], zb + h], STEEL);
  lit(() => { F.sign(big, a, b, zb + h - .5, zb + h, NAVY, '#ffffff'); F.sign(small, a, b, zb + h - .95, zb + h - .5, col, '#ffffff'); });
}
/** the direction board hung over a stair foot, above the name beam: WESTBOUND in the line's colour */
export function dirTop(F, big, a, b, z, col) { lit(() => { F.sign(big, a, b, z, z + .55, col, '#ffffff'); }); }
