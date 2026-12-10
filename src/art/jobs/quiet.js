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
  /* ---------------- more of the trade, for all five rooms: p.kind = 'clock' | 'bind' | 'ranger' | 'weather' | 'piano' ---------------- */
  J('quiet.tools', T, [1.6, .2, 2.2], p => {
    const k = p.kind || 'clock', C = { clock: '#4a3a4a', bind: '#6a4028', ranger: '#3f5a3a', weather: '#2f5f8f', piano: '#3a2a22' }[k]; qy(.05, 1.55, .06, 1.0, 2.0, lt(WOOD, .25)); qy(.05, 1.55, .07, 1.93, 2.0, C);
    for (let i = 0; i < 7; i++) { const x = .18 + i * .2, z = 1.82 - (i % 2) * .08, L = .28 + hash2(i, k.length, 1) * .32; discY(x, .08, z, .02, INK); lw([x, .09, z], [x, .09, z - L], i % 3 === 0 ? BRASS : i % 3 === 1 ? '#9aa3ad' : WOODD); if (i % 2) qy(x - .04, x + .04, .09, z - L - .08, z - L, i % 4 === 1 ? FELT : '#c9d2d8'); else ringY(x, .09, z - L - .04, .04, '#9aa3ad', 8); }
    if (k === 'ranger') { ringY(1.2, .09, 1.25, .14, '#c9a15a', 12); ringY(1.2, .09, 1.25, .1, '#c9a15a', 10); } else if (k === 'weather') { qy(.2, .5, .09, 1.05, 1.3, '#f2c230'); qy(.5, .8, .09, 1.1, 1.25, FELT); } else if (k === 'bind') { for (let i = 0; i < 4; i++) discY(.3 + i * .3, .09, 1.15, .07, ['#b8342e', '#3c64ad', '#3f8a55', '#d8b040'][i]); } else if (k === 'piano') { for (let i = 0; i < 9; i++) qy(.2 + i * .14, .28 + i * .14, .09, 1.08, 1.2, i % 2 ? FELT : '#f1ede4'); } else { for (let i = 0; i < 4; i++) clockY(.3 + i * .32, .09, 1.18, .08, { m: i, h: i * 2, rim: BRASS }); }
  }, Object.assign({ use: { x: .8, y: .7 }, variants: [{ kind: 'clock' }, { kind: 'bind' }, { kind: 'ranger' }, { kind: 'weather' }, { kind: 'piano' }] }, W)),
  J('quiet.wip', T, [1.3, .8, 1.3], p => {
    const k = p.kind || 'clock'; table(0, 0, 1.3, .75, .8, k === 'piano' ? WOODD : lt(WOOD, .08), { thick: 1 });
    if (k === 'clock') { bx(.15, .2, .8, .34, .26, .4, WOODD); clockY(.32, .47, 1.02, .11, { m: 2, h: 5, rim: BRASS }); for (let i = 0; i < 5; i++) cyl(.7 + (i % 3) * .18, .25 + Math.floor(i / 3) * .25, .8, .05 + (i % 2) * .02, .02, BRASS, { ol: false }); qz(.62, 1.2, .14, .62, .805, '#2f5d4a'); }
    else if (k === 'bind') { for (let i = 0; i < 4; i++) bx(.12 + i * .03, .18, .8 + i * .07, .5, .36, .06, ['#7a3a4a', '#2f5f8f', '#3f7a55', '#d8b040'][i]); bx(.08, .3, 1.08, .58, .08, .05, WOODD); cyl(.95, .4, .8, .1, .16, '#e8dcc0', { ol: false, t: '#f4f0e8' }); lw([.95, .4, .96], [1.1, .3, 1.2], WOODD); }
    else if (k === 'ranger') { bx(.1, .15, .8, .6, .45, .3, '#c9a15a', { t: '#8a6a3a' }); bx(.2, .25, 1.08, .2, .14, .08, FELT); bx(.42, .3, 1.08, .2, .12, .1, '#3c64ad'); cyl(1.0, .4, .8, .1, .2, '#2f5a3a', { ol: false }); cyl(1.0, .4, 1.0, .06, .06, '#f2c230', { ol: false }); }
    else if (k === 'weather') { bx(.1, .2, .8, .5, .4, .26, '#8a6a3a', { t: '#5e3c26' }); for (let i = 0; i < 5; i++) cyl(.2 + (i % 3) * .15, .3 + Math.floor(i / 3) * .18, 1.02, .05, .12 + (i % 2) * .08, PAPER, { ol: false, t: '#e8dcc0' }); cyl(1.0, .4, .8, .12, .12, BRASS, { ol: false, t: '#a8dcea' }); lw([1.0, .4, .93], [1.08, .34, .93], INK); }
    else { bx(.08, .15, .8, 1.14, .1, .05, WOODD); for (let i = 0; i < 12; i++) { lw([.14 + i * .09, .2, .86], [.14 + i * .09, .55, 1.0], WOODD); bx(.11 + i * .09, .52, .98, .06, .08, .08, i % 5 === 2 ? FELT : '#f1ede4'); } }
  }, { use: { x: .65, y: 1.25 }, variants: [{ kind: 'clock' }, { kind: 'bind' }, { kind: 'ranger' }, { kind: 'weather' }, { kind: 'piano' }] }),
  /* ---------------- street props that say what the three kiosks are now (placed by src/sim/quiet_places.js; nothing existing is redrawn) ---------------- */
  { id: 'prop.job.quiet.bookcart', kind: 'prop', tags: ['quiet', 'street', 'books'], solid: true, size: [1.2, .6, 1.2], vb: [-.3, -.3, 0, 1.5, .9, 1.4], variants: [{}], draw() {
    cyl(.2, .5, 0, .12, .08, INK, { ol: false }); cyl(1.0, .5, 0, .12, .08, INK, { ol: false }); bx(.05, .05, .2, 1.1, .5, .08, WOODD); bx(.05, .05, .62, 1.1, .5, .06, WOODD); post(.08, .1, .2, 1.1, WOODD); post(1.12, .1, .2, 1.1, WOODD);
    spines(.1, 1.1, .5, .28, .58, ['#a83a3a', '#2f5f8f', '#3f7a55', '#d8b040', '#6a4a8a', '#e8dcc0'], 3); spines(.1, 1.1, .5, .68, .98, ['#a83a3a', '#2f5f8f', '#3f7a55', '#d8b040', '#6a4a8a', '#e8dcc0'], 8); qy(.15, 1.05, .56, 1.0, 1.16, PAPER); lw([.25, .57, 1.08], [.95, .57, 1.08], INK); } },
  { id: 'prop.job.quiet.tradesign', kind: 'prop', tags: ['quiet', 'street', 'sign'], solid: true, size: [.9, .3, 2.3], vb: [-.3, -.3, 0, 1.2, .6, 2.5], variants: [{ kind: 'clock' }, { kind: 'bind' }, { kind: 'ranger' }], draw(p) {
    const k = p.kind || 'clock'; post(.1, .15, 0, 2.2, '#2f3942'); lw([.1, .15, 2.1], [.8, .15, 2.1], '#2f3942'); lw([.3, .15, 2.1], [.3, .15, 1.95], BRASS); lw([.7, .15, 2.1], [.7, .15, 1.95], BRASS);
    if (k === 'clock') { clockY(.5, .15, 1.65, .28, { m: 1.0, h: 2.4, rim: BRASS }); } else if (k === 'bind') { qy(.22, .5, .15, 1.4, 1.95, '#7a3a4a'); qy(.5, .78, .15, 1.4, 1.95, '#7a3a4a'); qy(.26, .48, .16, 1.45, 1.9, PAPER); qy(.52, .74, .16, 1.45, 1.9, PAPER); lw([.5, .16, 1.4], [.5, .16, 1.95], WOODD); }
    else { qy(.2, .8, .15, 1.4, 1.95, '#3f5a3a'); discY(.5, .16, 1.68, .16, '#f2c230'); discY(.5, .17, 1.68, .1, '#3f5a3a'); } } },
  { id: 'prop.job.quiet.boots', kind: 'prop', tags: ['quiet', 'street', 'ranger'], solid: false, size: [.7, .4, .5], vb: [-.2, -.2, 0, .9, .6, .7], variants: [{}], draw() {
    bx(.05, .08, 0, .22, .3, .12, '#3a4a3a'); bx(.05, .08, .12, .18, .18, .3, '#3a4a3a'); bx(.38, .08, 0, .22, .3, .12, '#3a4a3a'); bx(.38, .08, .12, .18, .18, .3, '#3a4a3a'); qz(0, .7, 0, .4, .01, '#8a6a45'); } },
];
