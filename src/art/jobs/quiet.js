// Furniture of the FIVE QUIET WORKPLACES (jobs overhaul round 2; rooms: src/scenes/rooms/quiet_rooms.js; places: src/sim/quiet_places.js). Ids `furn.job.quiet.*`:
//   clock.bench (the watchmaker's bench, lamp and loupe)  clock.wall {len} (a wall of ticking clocks)  clock.case (a longcase clock)  clock.counter (the hatch counter, bell, tray of watches)
//   bind.press (an iron nipping press)  bind.bench (the sewing frame and a book in boards)  bind.shelf (finished and waiting books)  bind.paper (marbled papers and leather on a rack)
//   ranger.map (the park map, wall)  ranger.desk (radio, log book, kettle)  ranger.rack (rake, net, litter stick, boots)  ranger.board (the sightings board, wall)
//   weather.baro (the barograph under glass)  weather.desk (the log desk and the key)  weather.screen (the white louvred thermometer screen)  weather.mast (rain gauge and anemometer mast)  weather.chart (the synoptic chart, wall)
//   piano.upright {c, open} (open: the panel is off, strings and hammers show)  piano.grand (lid up)  piano.tools (the tool roll: lever, forks, felt)  piano.parts (strings and a spare action, wall)
import { J, K, bx, table, stool, counter, lamp, post, cyl, box, qy, qx, qz, lw, dk, lt, hash2, BRASS, PAPER, CREAM, INK, clockY, spines, board, sheet, discY, ringY } from './_lib.js';

const T = ['quiet'], WOOD = '#8a5a3a', WOODD = '#5e3c26', IRON = '#3d4450', FELT = '#b8342e', IVORY = '#f3ecd8', GREEN = '#3f7a55';
const W = { wall: true, mount: 0, solid: false };
export default [
  /* ---------------- the clock kiosk ---------------- */
  J('quiet.clock.bench', T, [2.2, .85, 1.5], p => {
    table(0, 0, 2.2, .8, .9, WOOD, { thick: 1 }); bx(.05, .05, .9, 2.1, .12, .28, WOODD); for (let i = 0; i < 6; i++) { qy(.1 + i * .34, .4 + i * .34, .18, .94, 1.14, lt(WOOD, .1)); lw([.2 + i * .34, .19, 1.04], [.3 + i * .34, .19, 1.04], BRASS); }
    qz(.7, 1.5, .3, .7, .905, '#2f5d4a'); discY(1.0, .5, .96, .1, BRASS); discY(1.0, .51, .96, .07, PAPER); cyl(1.32, .5, .9, .05, .03, BRASS, { ol: false }); cyl(.82, .62, .9, .03, .02, '#c9d2d8', { ol: false }); cyl(1.18, .34, .9, .03, .02, '#c9d2d8', { ol: false });
    lamp(1.95, .3, .9, .55, '#3f7a55', { r: .11 }); bx(.15, .4, .9, .3, .22, .1, '#d5dbe0'); lw([.2, .62, .95], [.42, .62, .95], INK);
  }, { use: { x: 1.1, y: 1.35 }, variants: [{}] }),
  J('quiet.clock.wall', T, p => [p.len || 3, .2, 2.5], p => {
    const L = p.len || 3; qy(0, L, .06, .9, 2.3, '#4a3a4a'); lw([0, .07, .9], [L, .07, .9], BRASS);
    for (let x = .35, i = 0; x < L - .2; x += .56, i++) { const z = 1.45 + (i % 2 ? .38 : 0) + hash2(i, 3, 1) * .12, r = .14 + hash2(i, 3, 2) * .08; clockY(x, .08, z, r, { m: i * 1.3, h: i * .7 + 1, rim: i % 3 === 0 ? BRASS : i % 3 === 1 ? WOODD : INK, face: i % 4 === 3 ? '#e8dcc0' : PAPER }); if (i % 3 === 1) { qy(x - .05, x + .05, .08, z - r - .32, z - r, WOODD); discY(x, .09, z - r - .3, .04, BRASS); } }
  }, Object.assign({ use: { x: .75, y: 1.85 }, variants: [{}] }, W)),   /* the benches stand under the clocks: you wind them from in front of the benches */
  J('quiet.clock.case', T, [.7, .5, 2.15], p => {
    bx(.05, .05, 0, .6, .4, .5, WOODD); bx(.12, .1, .5, .46, .3, 1.05, WOOD); qy(.2, .5, .41, .6, 1.45, '#2a2733'); lw([.35, .42, 1.4], [.35, .42, .85], BRASS); discY(.35, .42, .8, .07, BRASS);
    bx(.05, .05, 1.55, .6, .4, .55, WOODD); clockY(.35, .46, 1.83, .2, { m: 2.2, h: .4, rim: BRASS }); qz(.02, .68, .02, .48, 2.1, dk(WOODD, .2));
  }, { use: { x: .35, y: 1.0 }, variants: [{}] }),
  J('quiet.clock.counter', T, [1.8, .6, 1.2], p => {
    counter(0, 0, 1.8, .55, .95, WOODD, lt(WOOD, .15)); qz(.2, .9, .12, .42, .955, '#2f5d4a'); for (let i = 0; i < 4; i++) discY(.32 + i * .16, .28, .99, .045, i % 2 ? BRASS : '#c9d2d8'); cyl(1.45, .28, .95, .07, .05, BRASS, { ol: false }); cyl(1.45, .28, 1.0, .02, .03, INK, { ol: false });
  }, { use: { x: .9, y: 1.05 }, staff: { x: .9, y: -.45 }, variants: [{}] }),
  /* ---------------- the bindery ---------------- */
  J('quiet.bind.press', T, [.9, .8, 1.75], p => {
    table(0, 0, .9, .8, .8, WOODD, { thick: 1 }); bx(.12, .15, .8, .66, .5, .08, IRON); post(.2, .4, .88, 1.45, IRON); post(.7, .4, .88, 1.45, IRON); bx(.15, .3, 1.4, .6, .2, .08, IRON); bx(.2, .22, 1.0, .5, .36, .06, IRON);
    bx(.24, .25, .88, .42, .3, .12, '#7a3a4a'); post(.45, .4, 1.06, 1.62, '#9aa3ad'); lw([.22, .4, 1.64], [.68, .4, 1.64], IRON); cyl(.22, .4, 1.6, .04, .06, BRASS, { ol: false }); cyl(.68, .4, 1.6, .04, .06, BRASS, { ol: false });
  }, { use: { x: .45, y: 1.3 }, variants: [{}] }),
  J('quiet.bind.bench', T, [2.2, .85, 1.5], p => {
    table(0, 0, 2.2, .8, .9, lt(WOOD, .1), { thick: 1 }); bx(.15, .2, .9, .8, .4, .04, WOODD); post(.2, .4, .94, 1.4, WOODD); post(.9, .4, .94, 1.4, WOODD); lw([.2, .4, 1.38], [.9, .4, 1.38], WOODD); for (let i = 0; i < 5; i++) lw([.3 + i * .13, .4, .96], [.3 + i * .13, .4, 1.38], '#e8dcc0');
    bx(.32, .3, .94, .5, .2, .1, PAPER); bx(1.2, .25, .9, .4, .3, .05, '#2f5f8f'); bx(1.22, .27, .95, .4, .3, .05, '#a83a3a'); bx(1.24, .26, 1.0, .36, .28, .04, '#d8b040'); cyl(1.85, .5, .9, .07, .12, '#e8dcc0', { ol: false, t: '#f4f0e8' }); lw([1.85, .5, 1.02], [1.98, .4, 1.2], WOODD); lamp(2.02, .22, .9, .5, BRASS, { r: .1 });
  }, { use: { x: 1.1, y: 1.35 }, variants: [{}] }),
  J('quiet.bind.shelf', T, p => [p.len || 2, .4, 2.1], p => {
    const L = p.len || 2; box(0, 0, 0, L, .35, 2.05, WOODD, {}); for (let r = 0; r < 4; r++) { const z = .12 + r * .48; qy(.06, L - .06, .36, z, z + .42, dk(WOODD, .3)); spines(.08, L - .08, .37, z, z + .38, K.book || ['#a83a3a', '#2f5f8f', '#3f7a55', '#d8b040', '#6a4a8a', '#e8dcc0'], 7 + r + (p.seed || 0)); }
  }, { use: { x: 1, y: .9 }, variants: [{}] }),
  J('quiet.bind.paper', T, [1.3, .45, 1.7], p => {
    post(.06, .2, 0, 1.6, WOODD); post(1.24, .2, 0, 1.6, WOODD); const C = ['#3c64ad', '#c86a3a', '#3f8a55', '#7a3a4a', '#d8b040'];
    for (let i = 0; i < 5; i++) { const z = 1.5 - i * .26; lw([.06, .2, z], [1.24, .2, z], BRASS); qy(.12, 1.18, .22 + i * .01, z - .5, z, (u, v) => ((u + Math.floor(Math.sin(v / 3 + i) * 3)) % 5 < 2 ? lt(C[i], .25) : C[i])); }
    cyl(.3, .36, 0, .09, .5, '#6a4028', { ol: false, t: '#8a5a3a' }); cyl(.52, .36, 0, .09, .42, '#3a3f4c', { ol: false, t: '#555b6a' });
  }, { use: { x: .65, y: .95 }, variants: [{}] }),
  /* ---------------- the ranger post ---------------- */
  J('quiet.ranger.map', T, [2.2, .2, 2.4], p => {
    board(.1, 2.1, .06, 1.0, 2.15, '#cfe2b4'); qy(.9, 1.3, .07, 1.35, 1.75, '#7fb8dc'); qy(1.7, 1.85, .07, 1.0, 2.15, '#7fb8dc'); lw([.1, .07, 1.5], [1.7, .07, 1.62], '#e8dcc0'); lw([.6, .07, 1.0], [.75, .07, 2.15], '#e8dcc0');
    for (let i = 0; i < 9; i++) discY(.25 + hash2(i, 5, 1) * 1.35, .08, 1.1 + hash2(i, 5, 2) * .95, .05, i % 3 ? '#3f7a55' : '#2f6a45'); for (let i = 0; i < 4; i++) discY(.4 + i * .42, .09, 1.25 + (i % 2) * .6, .03, FELT); qy(.1, 2.1, .07, 2.2, 2.32, GREEN);
  }, Object.assign({ use: { x: 1.1, y: .7 }, variants: [{}] }, W)),
  J('quiet.ranger.desk', T, [1.9, .85, 1.4], p => {
    table(0, 0, 1.9, .8, .82, WOOD, { thick: 1 }); bx(.12, .2, .82, .5, .3, .3, '#3a4a3a'); qy(.16, .4, .51, .9, 1.06, '#1b2630'); discY(.5, .51, .98, .05, BRASS); post(.58, .25, 1.12, 1.4, '#9aa3ad'); bx(.85, .3, .82, .42, .3, .04, GREEN); bx(.87, .32, .86, .38, .26, .01, PAPER);
    cyl(1.6, .35, .82, .09, .16, '#c9d2d8', { ol: false, t: '#e6ecf0' }); cyl(1.42, .5, .82, .05, .08, '#e8dcc0', { ol: false });
  }, { use: { x: .95, y: 1.35 }, variants: [{}] }),
  J('quiet.ranger.rack', T, [1.4, .4, 2.0], p => {
    bx(0, .05, 0, 1.4, .3, .1, WOODD); qy(0, 1.4, .08, .1, 1.9, lt(WOOD, .05)); lw([0, .1, 1.7], [1.4, .1, 1.7], WOODD);
    post(.2, .2, .1, 1.8, '#c9a15a'); for (let i = -2; i <= 2; i++) lw([.2, .2, .28], [.2 + i * .05, .2, .12], '#8a9098'); post(.5, .2, .1, 1.75, '#c9a15a'); ringY(.5, .21, 1.6, .14, '#8a9098'); post(.8, .2, .1, 1.6, '#c9a15a'); lw([.8, .2, .12], [.86, .2, .2], '#8a9098');
    bx(1.02, .12, .1, .14, .22, .3, '#3a4a3a'); bx(1.2, .12, .1, .14, .22, .3, '#3a4a3a'); bx(1.0, .1, 1.2, .34, .12, .36, '#e8843a');
  }, { use: { x: .7, y: .9 }, variants: [{}] }),
  J('quiet.ranger.board', T, [1.6, .2, 2.2], p => {
    board(.1, 1.5, .06, 1.05, 2.0, '#2f4a3a'); for (let i = 0; i < 5; i++) lw([.2, .07, 1.85 - i * .16], [.2 + .5 + hash2(i, 9, 1) * .6, .07, 1.85 - i * .16], i ? '#e6ecf0' : '#f2c230'); sheet(1.08, .07, 1.15, .34, .4, { seed: 4, pin: FELT });
  }, Object.assign({ use: { x: .8, y: .7 }, variants: [{}] }, W)),
  /* ---------------- the weather station ---------------- */
  J('quiet.weather.baro', T, [1.1, .6, 1.5], p => {
    bx(0, 0, 0, 1.1, .55, .9, WOODD, { t: lt(WOOD, .1) }); qy(.1, .5, .56, .2, .75, dk(WOODD, .2)); qy(.6, 1.0, .56, .2, .75, dk(WOODD, .2)); bx(.15, .1, .9, .8, .36, .04, BRASS);
    cyl(.42, .28, .94, .14, .28, PAPER, { ol: false, t: '#e8dcc0' }); for (let i = 0; i < 6; i++) lw([.3 + i * .04, .43, 1.0 + hash2(i, 2, 1) * .16], [.34 + i * .04, .43, 1.0 + hash2(i + 1, 2, 1) * .16], '#3c64ad'); lw([.56, .3, 1.1], [.86, .3, 1.12], INK); bx(.8, .2, .94, .1, .16, .2, BRASS);
    lw([.15, .1, 1.3], [.95, .1, 1.3], '#a8dcea'); lw([.15, .46, 1.3], [.95, .46, 1.3], '#a8dcea'); lw([.15, .46, .94], [.15, .46, 1.3], '#a8dcea'); lw([.95, .46, .94], [.95, .46, 1.3], '#a8dcea');
  }, { use: { x: .55, y: 1.1 }, variants: [{}] }),
  J('quiet.weather.desk', T, [1.9, .85, 1.4], p => {
    table(0, 0, 1.9, .8, .82, lt(WOOD, .05), { thick: 1 }); bx(.2, .25, .82, .6, .4, .05, '#2f5f8f'); bx(.23, .28, .87, .54, .34, .01, PAPER); for (let i = 0; i < 4; i++) lw([.27, .32 + i * .07, .885], [.72, .32 + i * .07, .885], '#8a8698');
    bx(1.15, .3, .82, .36, .22, .05, WOODD); bx(1.2, .36, .87, .2, .05, .04, BRASS); cyl(1.42, .4, .9, .03, .03, INK, { ol: false }); lamp(1.72, .25, .82, .5, '#3f7a55', { r: .1 }); cyl(.98, .55, .82, .05, .08, '#e8dcc0', { ol: false });
  }, { use: { x: .6, y: 1.35 }, variants: [{}] }),
  J('quiet.weather.screen', T, [.9, .8, 1.9], p => {
    for (const [x, y] of [[.08, .08], [.82, .08], [.08, .72], [.82, .72]]) post(x, y, 0, 1.1, '#f1ede4'); box(.02, .02, 1.1, .86, .76, .6, '#f1ede4', {}); for (let i = 0; i < 6; i++) { lw([.04, .79, 1.16 + i * .09], [.86, .79, 1.16 + i * .09], '#c9d2d8'); lw([.89, .04, 1.16 + i * .09], [.89, .76, 1.16 + i * .09], '#b0bac2'); }
    qz(-.02, .92, -.02, .82, 1.72, '#e6ecf0'); qz(.1, .8, .1, .7, 1.8, '#f1ede4');
  }, { use: { x: .45, y: 1.3 }, variants: [{}] }),
  J('quiet.weather.mast', T, [.9, .7, 2.5], p => {
    cyl(.22, .35, 0, .13, .55, '#c9d2d8', { t: '#7d858e' }); cyl(.22, .35, .55, .16, .04, BRASS, { ol: false }); post(.66, .35, 0, 2.3, '#9aa3ad'); lw([.46, .35, 2.2], [.86, .35, 2.2], '#7d858e'); lw([.66, .2, 2.26], [.66, .5, 2.26], '#7d858e');
    cyl(.46, .35, 2.16, .05, .07, FELT, { ol: false }); cyl(.86, .35, 2.16, .05, .07, FELT, { ol: false }); cyl(.66, .2, 2.22, .05, .07, FELT, { ol: false }); lw([.66, .35, 1.9], [.9, .35, 1.98], INK); qy(.8, .92, .35, 1.92, 2.04, '#f2c230');
  }, { use: { x: .45, y: 1.2 }, variants: [{}] }),
  J('quiet.weather.chart', T, [2.2, .2, 2.4], p => {
    board(.1, 2.1, .06, 1.0, 2.15, '#e8eef2'); for (let k = 0; k < 4; k++) ringY(.8 + k * .08, .07, 1.55, .18 + k * .14, k % 2 ? '#3c64ad' : '#7fa8d0', 18); ringY(1.7, .07, 1.85, .16, FELT, 12); lw([.2, .07, 1.2], [.9, .07, 1.1], '#3c64ad'); lw([.9, .07, 1.1], [2.0, .07, 1.32], '#3c64ad');
    for (let i = 0; i < 5; i++) lw([.3 + i * .38, .08, 1.14], [.36 + i * .38, .08, 1.06], '#3c64ad'); qy(.1, 2.1, .07, 2.2, 2.32, '#2f5f8f');
  }, Object.assign({ use: { x: 1.1, y: .7 }, variants: [{}] }, W)),
  /* ---------------- the piano workshop ---------------- */
  J('quiet.piano.upright', T, [1.6, .75, 1.35], p => {
    const c = p.c || '#3a2a22'; bx(0, 0, 0, 1.6, .45, 1.3, c, { t: lt(c, .12) }); bx(0, .45, .62, 1.6, .26, .1, c, { t: lt(c, .08) }); qz(.06, 1.54, .47, .69, .725, IVORY); for (let i = 0; i < 22; i++) if (i % 7 !== 2 && i % 7 !== 6) qz(.1 + i * .066, .135 + i * .066, .47, .6, .73, INK);
    post(.06, .66, 0, .62, c); post(1.54, .66, 0, .62, c);
    if (p.open) { qy(.1, 1.5, .46, .78, 1.24, '#c9a15a'); for (let i = 0; i < 26; i++) lw([.14 + i * .052, .47, .8], [.14 + i * .052, .47, 1.22], i % 5 === 0 ? BRASS : '#c9d2d8'); qy(.1, 1.5, .48, .86, .92, FELT); for (let i = 0; i < 13; i++) qy(.14 + i * .104, .2 + i * .104, .49, .94, 1.0, '#f1ede4'); }
    else { qy(.1, 1.5, .46, .8, 1.22, dk(c, .12)); qy(.55, 1.05, .47, .86, 1.0, PAPER); }
  }, { use: { x: .8, y: 1.3 }, variants: [{}, { open: 1 }] }),
  J('quiet.piano.grand', T, [1.9, 1.7, 1.75], p => {
    const c = '#2a2733'; for (const [x, y] of [[.15, .2], [1.7, .2], [.9, 1.45]]) post(x, y, 0, .62, c); box(.05, .05, .62, 1.8, .9, .32, c, { t: '#c9a15a' }); box(.45, .95, .62, 1.0, .6, .32, c, { t: '#c9a15a' });
    for (let i = 0; i < 14; i++) lw([.2 + i * .11, .2, .945], [.5 + i * .05, 1.4, .945], i % 4 === 0 ? BRASS : '#c9d2d8'); qz(.12, 1.78, -.2, .05, .7, IVORY); for (let i = 0; i < 24; i++) if (i % 7 !== 2 && i % 7 !== 6) qz(.16 + i * .068, .2 + i * .068, -.2, -.06, .705, INK); bx(.05, -.22, .56, 1.8, .26, .08, c);
    lw([1.5, .5, .94], [1.6, .3, 1.7], c); qx(1.86, .05, 1.0, .95, 1.7, dk(c, -.1));
  }, { vb: [-.3, -.5, 0, 2.2, 2.0, 1.9], use: { x: .95, y: -.75 }, variants: [{}] }),
  J('quiet.piano.tools', T, [1.6, .7, 1.3], p => {
    table(0, 0, 1.6, .65, .85, WOOD, { thick: 1 }); qz(.1, 1.1, .12, .5, .855, '#6a4028'); lw([.2, .3, .87], [.6, .3, .87], '#9aa3ad'); bx(.56, .26, .86, .1, .08, .05, WOODD); for (let i = 0; i < 3; i++) { lw([.75 + i * .1, .2, .87], [.75 + i * .1, .42, .87], '#c9d2d8'); }
    qz(1.18, 1.5, .15, .45, .86, FELT); cyl(1.34, .3, .86, .06, .1, '#f1ede4', { ol: false }); lamp(.12, .5, .85, .4, BRASS, { r: .09 });
  }, { use: { x: .8, y: 1.2 }, variants: [{}] }),
  J('quiet.piano.parts', T, [2.0, .2, 2.3], p => {
    qy(.05, 1.95, .06, .95, 2.1, lt(WOOD, .2)); for (let i = 0; i < 5; i++) { ringY(.28 + i * .34, .08, 1.8, .1 + (i % 2) * .03, i % 2 ? BRASS : '#c9d2d8', 12); discY(.28 + i * .34, .07, 1.93, .02, INK); }
    qy(.2, 1.8, .08, 1.15, 1.22, WOODD); for (let i = 0; i < 16; i++) { lw([.25 + i * .1, .09, 1.22], [.25 + i * .1, .09, 1.5], WOODD); qy(.22 + i * .1, .28 + i * .1, .09, 1.48, 1.56, '#f1ede4'); }
  }, Object.assign({ use: { x: 1.9, y: 1.7 }, variants: [{}] }, W)),
];
