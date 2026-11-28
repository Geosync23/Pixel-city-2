// The COMMUTER COACH (room `commuter_car`, src/scenes/rooms/commuter_car.js): the long-distance train the Station Agent boards to inspect tickets
// (docs/JOBS_OVERHAUL.md, owner msg 287). Deliberately unlike the light-rail car (src/art/rail_interior/train.js): wood panelling, big picture windows with
// curtains, a brass luggage rack, bays of high-back seats facing each other over a table. Ids `furn.job.commuter.*`:
//   wall {len}      the far wall: panelling, one curtained window per 2.4-tile bay          rack {seed}   the brass luggage rack over one bay (z 2.02)
//   seat {c, back}  one high-back double seat (2 seats; back: 1 = it faces -x and is drawn cut low), table {seed}: a bay = seat + table + seat {back}
//   door            the vestibule's outside door (far wall)          gangway   the end wall door to the next coach
//   partition       the glazed screen between vestibule and saloon   bags      cases stacked in the vestibule
import { textY } from '../../engine/raster.js';
import { J, bx, table, cup, BRASS, CREAM, box, qy, qx, qz, lw, dk, lt, hash2 } from './_lib.js';

const WOOD = '#8a5a3a', WOODD = '#6a4028', CURT = '#a8342e', SEAT = '#2f5d8a', GLASS = '#bfe4f4';
const T = ['commuter'];
const scene = (u, v, w, h) => { const hill = h * .34 + Math.sin(u / 9) * 3 + Math.sin(u / 23 + 1) * 4; if (v < hill - 3) return (u + v) % 7 === 0 ? '#7fb56a' : '#8fc27a'; if (v < hill) return '#6da35c'; if (v > h * .72 && (Math.floor(u / 13) + Math.floor(v / 5)) % 4 === 0) return '#f4fbff'; return v > h * .6 ? '#a9d8ef' : GLASS; };

export default [
  J('commuter.wall', T, p => [p.len || 9.6, .2, 2.5], p => {
    const L = p.len || 9.6, Y = .12;
    qy(0, L, Y, 0, .8, (u, v) => (u % 9 === 0 ? WOODD : v % 13 === 0 ? dk(WOOD, .12) : WOOD)); qy(0, L, Y, .8, .87, BRASS); qy(0, L, Y, .87, 1.82, CREAM); qy(0, L, Y, 1.82, 2.5, lt(CREAM, .1));
    for (let x0 = 0, k = 0; x0 + 2.3 < L + .01; x0 += 2.4, k++) {
      qy(x0 + .34, x0 + 2.06, Y + .01, .92, 1.76, scene); lw([x0 + .34, Y + .01, .92], [x0 + 2.06, Y + .01, .92], WOODD); lw([x0 + .34, Y + .01, 1.76], [x0 + 2.06, Y + .01, 1.76], WOODD); lw([x0 + .34, Y + .01, .92], [x0 + .34, Y + .01, 1.76], WOODD); lw([x0 + 2.06, Y + .01, .92], [x0 + 2.06, Y + .01, 1.76], WOODD);
      for (const [a, b] of [[x0 + .34, x0 + .62], [x0 + 1.78, x0 + 2.06]]) { qy(a, b, Y + .02, .94, 1.78, (u, v) => (u % 3 === 0 ? dk(CURT, .22) : CURT)); lw([a, Y + .02, 1.22], [b, Y + .02, 1.22], '#f2c230'); }
      qy(x0 + .28, x0 + 2.12, Y + .02, 1.74, 1.84, dk(CURT, .15));
      textY(String(11 + k * 4), x0 + 1.1, Y + .01, 1.98, WOODD);
    }
  }, { wall: true, mount: 0, solid: false, variants: [{ len: 4.8 }] }),
  /* the brass luggage rack over one bay, with cases (placed at z 2.02) */
  J('commuter.rack', T, [2.2, .45, .36], p => { const k = p.seed || 0, cs = ['#3c64ad', '#8a5a3a', '#3f8a55', '#d63a3a', '#7a55b0'];
    bx(0, 0, 0, 2.16, .42, .04, BRASS); lw([0, .42, 0], [2.16, .42, 0], dk(BRASS, .3)); lw([0, .42, .04], [2.16, .42, .04], lt(BRASS, .3));
    if (hash2(k, 3, 1) > .2) { box(.18, .06, .04, .62, .3, .24, cs[k % 5]); lw([.38, .36, .28], [.6, .36, .28], '#2a2733'); }
    if (hash2(k, 5, 2) > .35) box(1.13, .06, .04, .5, .28, .18, cs[(k + 2) % 5]);
    if (hash2(k, 7, 4) > .6) box(1.7, .08, .04, .3, .24, .3, cs[(k + 3) % 5]);
  }, { solid: false, variants: [{}, { seed: 2 }] }),

  /* one high-back double seat: p.back = it faces -x (seen from behind: drawn cut low so that the sitters show); else it faces +x */
  J('commuter.seat', T.concat('seat', 'seating', 'commuter_seat'), p => [.58, 1.15, p.back ? .95 : 1.4], p => {
    const c = p.c || SEAT, c2 = lt(c, .14), fab = col => (u, v) => ((u * 3 + v * 5) % 11 === 0 ? lt(col, .25) : (u * 5 + v * 3) % 13 === 0 ? dk(col, .2) : col);
    if (p.back) { bx(0, 0, 0, .44, 1.15, .4, WOODD); bx(0, .02, .4, .44, 1.11, .1, c2, { t: fab(c2) }); bx(0, 1.09, .5, .44, .07, .2, WOOD); bx(.44, 0, 0, .14, 1.15, .95, c, { t: WOODD, r: fab(c) }); lw([.58, .57, 0], [.58, .57, .95], dk(c, .35)); return; }
    bx(0, 0, 0, .14, 1.15, 1.4, c, { r: fab(c), t: WOODD }); bx(.14, 0, 0, .44, 1.15, .4, WOODD); bx(.14, .02, .4, .44, 1.11, .1, c2, { t: fab(c2) });
    qx(.145, .09, .45, 1.08, 1.34, '#f4f0e8'); qx(.145, .63, .99, 1.08, 1.34, '#f4f0e8'); lw([.145, .55, .5], [.145, .55, 1.4], dk(c, .35)); bx(.14, 1.09, .5, .44, .07, .2, WOOD);
  }, { seats: p => (p.back ? [{ x: .2, y: .3, z: .5, dir: 2 }, { x: .2, y: .85, z: .5, dir: 2 }] : [{ x: .4, y: .3, z: .5, dir: 0 }, { x: .4, y: .85, z: .5, dir: 0 }]), variants: [{}, { back: 1, c: '#7a3b4a' }] }),
  J('commuter.table', T.concat('commuter_table'), [.76, .9, .78], p => {
    table(0, 0, .76, .9, .72, '#b07444', { leg: WOODD }); if ((p.seed || 0) % 3 !== 1) { qz(.08, .38, .42, .77, .73, '#f4f0e8'); lw([.12, .52, .73], [.34, .52, .73], '#8a8698'); lw([.12, .62, .73], [.3, .62, .73], '#8a8698'); } if ((p.seed || 0) % 2 === 0) cup(.54, .22, .72, '#f1ede4');
  }, { use: { x: .38, y: 1.6 }, variants: [{}, { seed: 1 }] }),

  J('commuter.door', T, [1.3, .2, 2.4], () => {
    const Y = .12; qy(0, 1.3, Y, 0, 2.4, '#3f6a52'); qy(.12, 1.18, Y + .01, .05, 2.1, '#4f8468'); lw([.65, Y + .02, .05], [.65, Y + .02, 2.1], '#2a4a38');
    qy(.2, .58, Y + .02, 1.1, 1.8, GLASS); qy(.72, 1.1, Y + .02, 1.1, 1.8, GLASS); lw([.26, Y + .03, 1.7], [.4, Y + .03, 1.45], '#ffffff'); lw([.78, Y + .03, 1.7], [.92, Y + .03, 1.45], '#ffffff');
    qy(.56, .6, Y + .03, .8, 1.05, '#f2c230'); qy(.7, .74, Y + .03, .8, 1.05, '#f2c230'); qy(.3, 1, Y + .02, 2.15, 2.33, '#2a2733'); textY('EXIT', .44, Y + .03, 2.3, '#7be07b');
    qy(.12, 1.18, Y + .02, .05, .12, '#f2c230');
  }, { wall: true, mount: 0, solid: false, use: { x: .65, y: .8 }, variants: [{}] }),

  J('commuter.gangway', T, [1.2, .2, 2.4], () => {
    const Y = .1; qy(0, 1.2, Y, 0, 2.4, WOOD); qy(.14, 1.06, Y + .01, .04, 2, lt(WOOD, .12)); qy(.36, .84, Y + .02, 1.15, 1.8, '#9fb8c4'); lw([.42, Y + .03, 1.7], [.56, Y + .03, 1.4], '#ffffff');
    qy(.94, .99, Y + .02, .85, 1.1, BRASS); qy(.2, 1, Y + .02, 2.08, 2.3, '#f4e9cf'); textY('COACH B', .26, Y + .03, 2.27, WOODD);
  }, { wall: true, mount: 0, solid: false, variants: [{}] }),

  J('commuter.partition', T, [.12, 1.3, 1.95], () => {
    bx(0, 0, 0, .12, 1.3, .95, WOOD, { r: (u, v) => (u % 9 === 0 ? WOODD : WOOD) }); bx(0, 0, .95, .12, 1.3, .06, BRASS); bx(.03, .04, 1.01, .06, 1.22, .8, '#cfe9f2'); lw([.1, .2, 1.7], [.1, .5, 1.3], '#ffffff'); lw([.1, .7, 1.7], [.1, .85, 1.5], '#ffffff'); bx(0, 0, 1.81, .12, 1.3, .1, WOOD);
  }, { variants: [{}] }),

  J('commuter.bags', T, [1, .7, .95], () => {
    box(0, .05, 0, .7, .45, .5, '#8a5a3a'); lw([.7, .12, .25], [.7, .42, .25], BRASS); box(.1, .1, .5, .5, .35, .3, '#3c64ad'); box(.72, .2, 0, .26, .4, .62, '#3f8a55'); lw([.8, .6, .62], [.8, .6, .78], '#2a2733'); lw([.92, .6, .62], [.92, .6, .78], '#2a2733'); lw([.8, .6, .78], [.92, .6, .78], '#2a2733');
  }, { variants: [{}] }),
];
