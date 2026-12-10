// The OFFICES of the five office jobs (owner msg 290: each office job has its own office). Gameplay (the work room by level, the name plates, the lift, the thing
// you choose): sim/meridian.js. Art: art/venue/meridian_art.js. Every firm has a SHARED room (tiers 1-2: your desk / cubicle, your name on its partition) and a
// ROOM OF YOUR OWN (tier 3: your name on the door, your desk, one thing you chose). All of them carry the same six station kinds (story/newjobs/_accountant.js MER_STATIONS).
//   OSPREY MUTUAL (claims adjuster)   Meridian Twin Towers, 218 5th Ave (lobby:7): `meridian_open` 9th floor, rows of cubicles; `meridian_top` 21st floor, the corner offices
//   LOUD & CLEAR (copywriter)         Meridian Twin Towers, 14th floor: `meridian_ad` the studio (storyboards, the client sofa, the pitch room); `loud_own` the corner office
//   PENNY & CO. (accountant)          The Gablewright building, 421 Park St (lobby:27), up the stairs: `penny_office` ledgers and filing cabinets; `penny_own` the back office
//   QUOIN & LINTEL (drafter)          The Net Loft, 512 Dock St (lobby:32), top of the stairs: `quoin_studio` drawing boards and the model; `quoin_own` the mezzanine room
//   FAR & WIDE TRAVEL (trip planner)  Copper Kettle Court, 423 Market St (lobby:29), the shop: `farwide_shop` brochures and the wall map; `farwide_own` the room upstairs
import { G } from '../../core/game.js';
import { GT } from '../../engine/world.js';
import { room, V, WY, WX, S } from './venues_lib.js';

export const MR = { lobby: 'lobby:7', open: 'meridian_open', top: 'meridian_top', ad: 'meridian_ad' }, NAME = 'Meridian Twin Towers';
/** jobId -> its firm: rooms, the street lobby, the colour of the firm */
export const FIRMS = {
  claims_adjuster: { firm: 'Osprey Mutual', open: MR.open, own: MR.top, lobby: 'lobby:7', c: '#2f6f6a', where: 'Your own office: 21st floor, third door on the left.' },
  copywriter: { firm: 'Loud & Clear', open: MR.ad, own: 'loud_own', lobby: 'lobby:7', c: '#c0563a', where: 'Your own office: the corner office at the end of the studio.' },
  accountant: { firm: 'Penny & Co.', open: 'penny_office', own: 'penny_own', lobby: 'lobby:27', c: '#2f5a4a', where: 'Your own office: the back office, the door with the brass plate.' },
  drafter: { firm: 'Quoin & Lintel', open: 'quoin_studio', own: 'quoin_own', lobby: 'lobby:32', c: '#24467a', where: 'Your own office: the mezzanine room, up the little stair.' },
  trip_planner: { firm: 'Far & Wide Travel', open: 'farwide_shop', own: 'farwide_own', lobby: 'lobby:29', c: '#7a55b0', where: 'Your own office: the room upstairs, over the shop.' },
};
const M = () => G.meridian, lift = () => M() && M().lift(), setup = sc => { try { M() && M().dress(sc); } catch (e) { console.error(e); } };
const CUB = [{}, { scr: '#2a8a6a', cc: '#c0563a', dual: true }, { pc: '#a8a090', plant: true }, { cc: '#3f6a5a' }, { plant: true }], staff = { n: 'seats', nk: 'staff' }, go = (label, to, x, y) => ({ x, y, label, to: 'int:' + to });
/** the plate of the room of your own, beside its door in the shared room (dress() writes the name) */
const plate = (x, y, c) => V('mer.glassY', x, y, { w: 2.4, c: c || '#d8cfbc', h: .45, t: 'VACANT', tx: .1 }, { door: 1 });

/* ---------------------------------------------------------------- OSPREY MUTUAL: Meridian, 9th floor (rows of cubicles) */
const DEPT = [['CLAIMS', '#2f6f6a'], ['MOTOR', '#3a4a6a'], ['OSPREY MUTUAL', '#1f4f4a'], ['PROPERTY', '#5a6a4a'], ['RECORDS', '#6a5a3a']];
room({ id: MR.open, name: 'Osprey Mutual — Meridian Towers, 9th floor', w: 22, d: 13, music: 'office', floor: GT.f_carpet, venue: MR.lobby, noCrowd: true,
  floors: [{ x0: 0, y0: 6.8, x1: 2.6, y1: 9.6, floor: GT.f_tile }, { x0: 0, y0: 9.6, x1: 7, y1: 13, floor: GT.f_wood }, { x0: 15.5, y0: 4.5, x1: 22, y1: 9.5, floor: GT.f_wood }],
  wall: { color: '#e4e8e4', trim: '#2f6f6a', rail: 1, h: 2.8 },
  items: [WY('office.elevator', .4, { floor: 9 }), ...DEPT.map((f, k) => WY('mer.sign', 2.8 + k * 3.8, { t: f[0], c: f[1], w: 3.6 })),
    WX('generic.window', 1.2, { w: 2.6 }), WX('generic.window', 4.2, { w: 2.2, seed: 3 }), WX('generic.clock', 11.2),
    ...DEPT.flatMap((f, k) => [V('office.cubicle', 2.9 + k * 3.8, 1.1, Object.assign({ pc: '#5a8a84' }, CUB[k]), k % 2 ? staff : null), V('office.cubicle', 4.8 + k * 3.8, 1.1, Object.assign({ pc: '#5a8a84' }, CUB[(k + 2) % 5]), k % 2 ? null : staff)]),
    V('office.cubicle', 7.3, 4.8, { pc: '#8a9ab0' }, staff), V('mer.mydesk', 9.6, 4.6, { kind: 'cub', pc: '#2f6f6a' }, { me: 1 }), V('office.cubicle', 12.3, 4.8, { pc: '#8a9ab0', plant: true }),
    V('office.copier', .3, 3.2), V('office.filing', .3, 4.5), V('office.filing', .3, 5.4), V('office.coffee', .3, 7.2, null, { n: 'use' }), V('generic.cooler', .4, 8.7), V('office.printer', 14, 5),
    V('mer.glassY', 15.5, 4.38, { w: 6.4 }), V('mer.glassX', 15.38, 4.5, { d: 5 }), V('mer.glassY', 15.5, 9.4, { w: 1.6, h: .45 }), V('mer.glassY', 18.4, 9.4, { w: 3.5, h: .45, t: 'MEETING', tx: .2 }),
    V('office.meeting', 17.2, 5.6, null, { n: 'seats', ns: 2, nk: 'staff' }), V('generic.plant', 21.2, 4.9, { kind: 'palm', s: 1.4, pot: '#f1ede4' }),
    V('office.bossdesk', 2.2, 10.1, null, { n: 'staff' }), V('generic.floorlamp', 1.1, 10.2), V('office.filing', 5.6, 10), V('generic.plant', .5, 12.2), V('generic.plant', 21.3, 12.2),
    V('generic.sofa', 9.5, 11.4, { c: '#2f6f6a' }, { n: 'seats', ns: 1 }), V('clinic.magtable', 12, 11.5),
  ],
  npc: [S(1.4, 7.9, 2, 'stand', 'staff'), S(13.9, 6.3, 3, 'work', 'staff')],
  exits: [{ x: 1.4, y: 1, label: 'Lift', to: 'int:' + MR.lobby, use: lift }], spawn: { x: 1.6, y: 1.9, dir: 1 }, setup });

/* ---------------------------------------------------------------- OSPREY MUTUAL: Meridian, 21st floor (the corner offices) */
const DOORS = ['D. MARSH', 'P.OSPINA', null, 'F. LOWE'];
room({ id: MR.top, name: 'Osprey Mutual — Meridian Towers, 21st floor, the corner offices', w: 22, d: 11, music: 'quiet', floor: GT.f_carpet, venue: MR.lobby, noCrowd: true,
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

/* ---------------------------------------------------------------- the room of your own, for the four smaller firms */
function ownRoom(id, title, o) {
  room({ id, name: title, w: 9, d: 7, music: 'quiet', floor: o.floor || GT.f_wood, venue: o.lobby, noCrowd: true, wall: { color: o.wall, trim: o.trim, rail: 1, h: 2.8 },
    items: [WY('generic.window', .6, { w: 3, seed: o.seed || 4 }), WY('generic.picture', 4.3), ...(o.wy || []), Object.assign(WX('mer.sign', 3.6, { t: 'VACANT', c: o.trim, w: 2.6 }, 2.05), { door: 1 }),
      V('mer.mydesk', 3.2, .9, { kind: 'office' }, { me: 1 }), V('mer.thing', 6.1, .3, { kind: '' }, { thing: 1 }), V('office.filing', .3, .3), V('office.printer', 7.6, .4), V('generic.cooler', 8.1, 2.2),
      V('generic.sofa', 5.6, 4.6, { c: o.trim }, { n: 'seats', ns: 1 }), V('generic.rug', 2.4, 3.6, { w: 3, d: 2, c: o.rug || o.trim }), ...(o.items || [])],
    exits: [go(o.back, o.from, 1.3, 6.5)], spawn: { x: 1.3, y: 5.9, dir: 3 }, setup });
}

/* ---------------------------------------------------------------- LOUD & CLEAR: Meridian, 14th floor (the studio) */
room({ id: MR.ad, name: 'Loud & Clear — Meridian Towers, 14th floor', w: 18, d: 11, music: 'office', floor: GT.f_wood, venue: MR.lobby, noCrowd: true,
  floors: [{ x0: 11.5, y0: 0, x1: 18, y1: 4.6, floor: GT.f_carpet }, { x0: 4, y0: 6.6, x1: 10, y1: 10.4, floor: GT.f_carpet }], wall: { color: '#f4ecd8', trim: '#c0563a', color2: '#c0563a', h: 2.8 },
  items: [WY('office.elevator', .4, { floor: 14, c: '#5a2f2a' }), WY('mer.sign', 2.8, { t: 'LOUD & CLEAR', c: '#c0563a', w: 3.4 }), WY('mer.story', 6.6, { w: 2.4 }), WY('mer.story', 9.2, { w: 2.2, seed: 2 }), WY('office.whiteboard', 13.2),
    WX('generic.window', 1.2, { w: 3 }), WX('mer.story', 5, { w: 2.4, seed: 1 }),
    V('office.cubicle', 2.8, 1.2, { open: true, scr: '#c0563a', dc: '#f1ede4' }, staff), V('office.cubicle', 5, 1.2, { open: true, dual: true, dc: '#f1ede4' }, staff), V('mer.mydesk', 7.4, 1.1, { kind: 'cub', pc: '#c0563a' }, { me: 1 }),
    V('mer.glassX', 11.4, 0, { d: 4.6, c: '#e8c06a' }), V('mer.glassY', 13.2, 4.6, { w: 4.8, h: .45, c: '#e8c06a', t: 'PITCH ROOM', tx: .2 }), V('office.meeting', 13.6, 1.5, null, { n: 'seats', ns: 2, nk: 'staff' }),
    V('generic.sofa', 5.2, 7.4, { c: '#c0563a' }, { n: 'seats', ns: 1 }), V('generic.sofa', 5.2, 9.2, { c: '#e8c06a' }), V('clinic.magtable', 7.8, 8.3), V('generic.plant', 4.3, 6.8, { kind: 'palm', s: 1.4 }),
    V('office.bossdesk', 12.2, 6.4, { c: '#2a2733' }, { n: 'staff' }), V('generic.floorlamp', 15, 6.4), V('office.copier', .3, 5.4), V('office.filing', .3, 6.7), V('office.coffee', .3, 8.2, null, { n: 'use' }),
    plate(14.6, 9.9, '#e8c06a'), V('generic.plant', 17.2, 5.2),
  ],
  exits: [{ x: 1.4, y: 1, label: 'Lift', to: 'int:' + MR.lobby, use: lift }, go('The corner office', 'loud_own', 13.6, 10.4)], spawn: { x: 1.6, y: 1.9, dir: 1 }, setup });
ownRoom('loud_own', 'Loud & Clear — the corner office', { lobby: MR.lobby, from: MR.ad, back: 'Back to the studio', wall: '#f4ecd8', trim: '#c0563a', floor: GT.f_carpet, wy: [WY('mer.story', 6, { w: 2.4, seed: 3 })] });

/* ---------------------------------------------------------------- PENNY & CO.: the Gablewright building, first floor (ledgers and filing cabinets) */
room({ id: 'penny_office', name: 'Penny & Co., Accountants — 421 Park St, first floor', w: 12, d: 9, music: 'quiet', floor: GT.f_wood, venue: 'lobby:27', noCrowd: true, wall: { color: '#cfdccc', trim: '#2f5a4a', rail: 1, h: 2.8 },
  floors: [{ x0: 7.6, y0: 5, x1: 12, y1: 9, floor: GT.f_carpet }],
  items: [WY('mer.sign', .4, { t: 'PENNY & CO.', c: '#2f5a4a', w: 3 }), WY('generic.clock', 3.8), WY('generic.window', 9, { w: 2.4, seed: 5 }), WX('generic.window', 4.2, { w: 2.4, seed: 7 }), WX('generic.picture', 1.6),
    V('mer.ledger', 4.6, .1), V('mer.ledger', 6.7, .1, { c: '#5a4028' }), V('office.filing', .3, .4), V('office.filing', 1.2, .4), V('office.filing', 2.1, .4), V('office.filing', 3, .4),
    V('office.cubicle', 1, 3, { open: true, dc: '#c8a878', scr: '#2a8a6a' }, staff), V('office.cubicle', 3.3, 3, { open: true, dc: '#c8a878', plant: true }, staff), V('mer.mydesk', 5.8, 2.9, { kind: 'cub', pc: '#2f5a4a' }, { me: 1 }),
    V('office.bossdesk', 8.6, 5.6, { c: '#5a2f3f' }, { n: 'staff' }), V('generic.floorlamp', 11.2, 5.4), V('office.copier', .3, 5.6), V('office.coffee', .3, 7, null, { n: 'use' }),
    V('office.meeting', 2.4, 5.9, null, { n: 'seats', ns: 1 }), V('generic.coatrack', 11.2, 2.4), V('generic.plant', 11.2, 8.2), plate(9.2, .9, '#5a4028'),
  ],
  exits: [go('Stairs down to the street door', 'lobby:27', 6.8, 8.5), go('The back office', 'penny_own', 10.2, 1.9)], spawn: { x: 6.8, y: 7.8, dir: 3 }, setup });
ownRoom('penny_own', 'Penny & Co. — the back office', { lobby: 'lobby:27', from: 'penny_office', back: 'Back to the front office', wall: '#cfdccc', trim: '#2f5a4a', rug: '#5a2f3f', items: [V('mer.ledger', 6.9, 4.9, { c: '#5a4028' })] });

/* ---------------------------------------------------------------- QUOIN & LINTEL: the Net Loft, top floor (drawing boards and the model) */
room({ id: 'quoin_studio', name: 'Quoin & Lintel, Architects — the Net Loft, 512 Dock St', w: 16, d: 10, music: 'quiet', floor: GT.f_darkwood || GT.f_wood, venue: 'lobby:32', noCrowd: true, wall: { color: '#a8584a', pattern: 'brick', trim: '#24467a', h: 3.1 },
  items: [WY('generic.window', .6, { w: 3.4, z1: 2.5 }), WY('generic.window', 4.6, { w: 3.4, z1: 2.5, seed: 4 }), WY('mer.sign', 8.6, { t: 'QUOIN & LINTEL', c: '#24467a', w: 3.6 }), WY('office.whiteboard', 12.6), WX('generic.window', 1.2, { w: 3, z1: 2.5, seed: 6 }), WX('office.chart', 5.4, { kind: 'cork' }),
    V('mer.board', 1.2, 1.4, null, { n: 'staff' }), V('mer.board', 3.6, 1.4, { c: '#b8a880' }), V('mer.board', 1.2, 4, { c: '#b8a880' }, { n: 'staff' }), V('mer.mydesk', 6.2, 1.3, { kind: 'cub', pc: '#24467a' }, { me: 1 }),
    V('mer.model', 7.4, 5.2), V('generic.rug', 6.4, 4.4, { w: 3, d: 2.6, c: '#24467a' }), V('office.filing', 9.4, .3), V('office.filing', 10.3, .3), V('office.copier', 11.3, .3),
    V('office.meeting', 11.6, 3.4, null, { n: 'seats', ns: 2, nk: 'staff' }), V('office.bossdesk', 3.4, 6.8, { c: '#3a3028' }, { n: 'staff' }), V('generic.floorlamp', 6.4, 7), V('office.coffee', .3, 7.4, null, { n: 'use' }),
    V('generic.plant', 15.2, .5, { kind: 'palm', s: 1.5 }), V('generic.sofa', 11.6, 7.4, { c: '#24467a' }, { n: 'seats', ns: 1 }), plate(12.6, 9, '#3a3028'),
  ],
  exits: [go('Stairs down to the street door', 'lobby:32', 8.6, 9.5), go('The little stair to the mezzanine', 'quoin_own', 14.6, 6.8)], spawn: { x: 8.6, y: 8.8, dir: 3 }, setup });
ownRoom('quoin_own', 'Quoin & Lintel — the mezzanine room', { lobby: 'lobby:32', from: 'quoin_studio', back: 'Down to the studio', wall: '#a8584a', trim: '#24467a', floor: GT.f_darkwood || GT.f_wood, items: [V('mer.model', 7.6, 4.8), V('mer.board', .4, 3.6)] });

/* ---------------------------------------------------------------- FAR & WIDE TRAVEL: Copper Kettle Court, the shop (brochures and the wall map) */
room({ id: 'farwide_shop', name: 'Far & Wide Travel — 423 Market St', w: 13, d: 9, music: 'shop', floor: GT.f_tile, venue: 'lobby:29', noCrowd: true, wall: { color: '#ece4f4', trim: '#7a55b0', rail: 1, h: 2.8 },
  floors: [{ x0: 0, y0: 0, x1: 13, y1: 3.4, floor: GT.f_wood }],
  items: [WY('mer.map', .5, { w: 3 }), WY('mer.sign', 4, { t: 'FAR & WIDE', c: '#7a55b0', w: 3 }), WY('mer.map', 7.6, { w: 2.6 }), WY('generic.clock', 10.8), WX('generic.window', 4.8, { w: 3, seed: 8 }), WX('generic.picture', 1.6),
    V('bank.brochures', .4, 3.6), V('bank.brochures', .4, 7), V('bank.brochures', 11.6, 3.8), V('office.reception', 4.2, 5.4, null, { n: 'staff use' }),
    V('office.cubicle', 1, 1.2, { open: true, dc: '#d8c8e8' }, staff), V('office.cubicle', 3.3, 1.2, { open: true, dc: '#d8c8e8', scr: '#7a55b0', plant: true }, staff), V('mer.mydesk', 5.8, 1.1, { kind: 'cub', pc: '#7a55b0' }, { me: 1 }),
    V('office.bossdesk', 9, 1, { c: '#5a3a7a' }, { n: 'staff' }), V('office.filing', 8.4, .3), V('office.copier', 12, .4), V('office.coffee', 11.4, 6, null, { n: 'use' }),
    V('generic.sofa', 8, 6.6, { c: '#7a55b0' }, { n: 'seats', ns: 2 }), V('office.meeting', 8.2, 4, null, { n: 'seats', ns: 1 }), V('generic.plant', .5, 8.2, { kind: 'palm', s: 1.3 }), plate(.2, 5.6, '#b8a0d8'),
  ],
  exits: [go('Out to the hall and the street', 'lobby:29', 6.5, 8.5), go('Upstairs', 'farwide_own', 2.2, 6.5)], spawn: { x: 6.5, y: 7.8, dir: 3 }, setup });
ownRoom('farwide_own', 'Far & Wide Travel — the room upstairs', { lobby: 'lobby:29', from: 'farwide_shop', back: 'Down to the shop', wall: '#ece4f4', trim: '#7a55b0', wy: [WY('mer.map', 6, { w: 2.6 })], items: [V('bank.brochures', 7.8, 4.6)] });
