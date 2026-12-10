// Meridian Twin Towers, the working floors behind the lobby's security gates (the lobby itself is `lobby:7`, scenes/rooms/lobbies*.js: unchanged but for its lift).
//   meridian_open  9th floor, THE OPEN FLOOR (22 x 13): five small firms share it. A row of cubicles under each firm's sign, YOUR cubicle front and centre (your name on the
//                  partition), the copier and the files, the kitchenette, a glass meeting room, the floor manager's corner.
//   meridian_top   21st floor, THE CORNER OFFICES (22 x 11): four glazed private offices with names on the doors (the third door on the left is YOURS from tier 3), the city in
//                  every window, the boardroom, a small copy nook.
// Gameplay (the lift, the name plates, the thing you choose for your office, the work room by level): sim/meridian.js. Art: art/venue/meridian_art.js.
import { G } from '../../core/game.js';
import { GT } from '../../engine/world.js';
import { room, V, WY, WX, S } from './venues_lib.js';

export const MR = { lobby: 'lobby:7', open: 'meridian_open', top: 'meridian_top' }, NAME = 'Meridian Twin Towers';
export const FIRMS = [['PENNY & CO.', '#5a2f3f'], ['QUOIN & LINTEL', '#3a4a6a'], ['OSPREY MUTUAL', '#2f6f6a'], ['LOUD & CLEAR', '#c0563a'], ['FAR & WIDE', '#7a55b0']];
const M = () => G.meridian, lift = () => M() && M().lift(), setup = sc => { try { M() && M().dress(sc); } catch (e) { console.error(e); } };
const CUB = [{}, { scr: '#2a8a6a', cc: '#c0563a', dual: true }, { pc: '#a8a090', plant: true }, { cc: '#3f6a5a' }, { plant: true }], staff = { n: 'seats', nk: 'staff' };

/* ---------------------------------------------------------------- 9th floor: the open floor */
room({ id: MR.open, name: NAME + ' — 9th floor, the open floor', w: 22, d: 13, music: 'office', floor: GT.f_carpet, venue: MR.lobby, noCrowd: true,
  floors: [{ x0: 0, y0: 6.8, x1: 2.6, y1: 9.6, floor: GT.f_tile }, { x0: 0, y0: 9.6, x1: 7, y1: 13, floor: GT.f_wood }, { x0: 15.5, y0: 4.5, x1: 22, y1: 9.5, floor: GT.f_wood }],
  wall: { color: '#e4e0d4', trim: '#5a6a7a', rail: 1, h: 2.8 },
  items: [WY('office.elevator', .4, { floor: 9 }), ...FIRMS.map((f, k) => WY('mer.sign', 2.8 + k * 3.8, { t: f[0], c: f[1], w: 3.6 })),
    WX('generic.window', 1.2, { w: 2.6 }), WX('generic.window', 4.2, { w: 2.2, seed: 3 }), WX('generic.clock', 11.2),
    ...FIRMS.flatMap((f, k) => [V('office.cubicle', 2.9 + k * 3.8, 1.1, Object.assign({ pc: f[1] }, CUB[k]), k % 2 ? staff : null), V('office.cubicle', 4.8 + k * 3.8, 1.1, Object.assign({ pc: f[1] }, CUB[(k + 2) % 5]), k % 2 ? null : staff)]),
    V('office.cubicle', 7.3, 4.8, { pc: '#8a9ab0' }, staff), V('mer.mydesk', 9.6, 4.6, { kind: 'cub' }, { me: 1 }), V('office.cubicle', 12.3, 4.8, { pc: '#8a9ab0', plant: true }),
    V('office.copier', .3, 3.2), V('office.filing', .3, 4.5), V('office.filing', .3, 5.4), V('office.coffee', .3, 7.2, null, { n: 'use' }), V('generic.cooler', .4, 8.7), V('office.printer', 14, 5),
    V('mer.glassY', 15.5, 4.38, { w: 6.4 }), V('mer.glassX', 15.38, 4.5, { d: 5 }), V('mer.glassY', 15.5, 9.4, { w: 1.6, h: .45 }), V('mer.glassY', 18.4, 9.4, { w: 3.5, h: .45, t: 'MEETING', tx: .2 }),
    V('office.meeting', 17.2, 5.6, null, { n: 'seats', ns: 2, nk: 'staff' }), V('generic.plant', 21.2, 4.9, { kind: 'palm', s: 1.4, pot: '#f1ede4' }),
    V('office.bossdesk', 2.2, 10.1, null, { n: 'staff' }), V('generic.floorlamp', 1.1, 10.2), V('office.filing', 5.6, 10), V('generic.plant', .5, 12.2), V('generic.plant', 21.3, 12.2),
    V('generic.sofa', 9.5, 11.4, { c: '#3a5a8a' }, { n: 'seats', ns: 1 }), V('clinic.magtable', 12, 11.5),
  ],
  npc: [S(1.4, 7.9, 2, 'stand', 'staff'), S(13.9, 6.3, 3, 'work', 'staff')],
  exits: [{ x: 1.4, y: 1, label: 'Lift', to: 'int:' + MR.lobby, use: lift }], spawn: { x: 1.6, y: 1.9, dir: 1 }, setup });

/* ---------------------------------------------------------------- 21st floor: the corner offices */
const DOORS = ['A. PENNY', 'I. QUOIN', null, 'C. LOUD'];
room({ id: MR.top, name: NAME + ' — 21st floor, the corner offices', w: 22, d: 11, music: 'quiet', floor: GT.f_carpet, venue: MR.lobby, noCrowd: true,
  floors: [{ x0: 0, y0: 0, x1: 16, y1: 3.7, floor: GT.f_wood }, { x0: 16, y0: 0, x1: 22, y1: 5.1, floor: GT.f_wood }],
  wall: { color: '#ece6d8', trim: '#6a4028', rail: 1, h: 2.8 },
  items: [...[0, 1, 2, 3].map(k => WY('generic.window', .5 + k * 4, { w: 3, seed: 2 + k * 3 })), WY('office.whiteboard', 17.6), WX('generic.window', .5, { w: 2.6, seed: 9 }), WX('office.elevator', 6.3, { floor: 21, c: '#5a4a3a' }),
    ...[1, 2, 3].map(k => V('mer.glassX', k * 4 - .06, 0, { d: 3.6, c: '#d8cfbc', h: 1.45 })), V('mer.glassX', 15.94, 0, { d: 5, c: '#d8cfbc', h: 1.45 }),
    ...DOORS.map((t, k) => V('mer.glassY', k * 4 + 1.5, 3.6, { w: 2.4, c: '#d8cfbc', h: .45, t: t || 'VACANT', tx: .1 }, t ? null : { door: 1 })), V('mer.glassY', 17.6, 5, { w: 4.3, c: '#d8cfbc', h: .45, t: 'BOARDROOM', tx: .2 }),
    V('office.bossdesk', .8, .7, null, { n: 'staff' }), V('office.bossdesk', 4.8, .7, null, { n: 'staff' }), V('office.bossdesk', 12.8, .7, null, { n: 'staff' }),
    V('mer.mydesk', 8.7, .7, { kind: 'office' }, { me: 1 }), V('mer.thing', 11.1, .25, { kind: '' }, { thing: 1 }), V('office.filing', 8.15, .2),
    V('office.meeting', 17.4, 1.4, null, { n: 'seats', ns: 2, nk: 'staff' }), V('generic.plant', 21.2, .5, { kind: 'palm', s: 1.5, pot: '#f1ede4' }),
    V('office.copier', .3, 8.6), V('office.filing', .3, 9.9), V('office.coffee', 6.4, 8.4, null, { n: 'use' }), V('generic.sofa', 11, 8.6, { c: '#5a2f3f' }, { n: 'seats', ns: 1 }), V('clinic.magtable', 13.4, 8.7),
    V('office.reception', 16.6, 7.6, null, { n: 'staff use' }), V('generic.plant', 21.3, 10.2), V('generic.floorlamp', 10.3, 8.5),
  ],
  exits: [{ x: 1.1, y: 7.3, label: 'Lift', to: 'int:' + MR.open, use: lift }], spawn: { x: 1.9, y: 7.3, dir: 0 }, setup });
