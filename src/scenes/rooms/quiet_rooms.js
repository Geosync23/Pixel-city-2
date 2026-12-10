// The interiors of the FIVE QUIET WORKPLACES (jobs overhaul round 2; doors + venues: src/sim/quiet_places.js; art: src/art/jobs/quiet.js `furn.job.quiet.*`).
//   clock_kiosk (6 x 5)      a wall of clocks, two benches, the longcase clock, the hatch counter
//   bindery (7 x 5)          the book shelf, the sewing bench, the iron press, the paper rack
//   ranger_post (6 x 5)      the park map, the sightings board, the desk with the radio, the tool rack
//   weather_station (7 x 5.5: 7 x 6) the chart, the barograph, the log desk, and the instrument yard (screen, mast) on the concrete side
//   piano_workshop (8 x 6)   an open upright, a closed one, a grand, the tool bench, the wall of strings
// Small, warm, one or two people: the quiet is the point. Stations of the jobs are these fixtures (story/newjobs/_<job>.js `stations`).
import { GT } from '../../engine/world.js';
import { room, V, WY, S } from './venues_lib.js';

const Q = (a, x, y, p, o) => V('job.quiet.' + a, x, y, p, o), QW = (a, at, p) => WY('job.quiet.' + a, at, p);
const light = (...L) => sc => { for (const l of L) sc.world.lights.push({ x: 1 + l[0], y: 1 + l[1], z: 0, r: l[2] || 4.5, c: l[3] || '#ffe8c0' }); };
const exit = (x, d) => ({ exits: [{ x, y: d - .6, label: 'Exit', to: 'city' }], spawn: { x, y: d - 1.6, dir: 3 } });

room(Object.assign({ id: 'clock_kiosk', name: 'Halloran\'s Clock Repair', w: 6, d: 5, zoom: 1, music: 'quiet', noCrowd: true, floor: GT.f_darkwood, wall: { color: '#e4d6b8', trim: '#5e3c26', h: 2.5 },
  items: [QW('clock.wall', .2, { len: 5.6 }), Q('clock.case', .2, .45), Q('clock.bench', 1.1, .5, null, { bench: 'me' }), Q('clock.bench', 3.55, .5, null, { bench: 'boss' }), Q('clock.counter', 3.7, 2.7)],
  npc: [S(4.6, 1.75, 3, 'work', 'staff')], setup: light([2.2, 1.6], [4.6, 3.2, 3.5]) }, exit(1.6, 5)));

room(Object.assign({ id: 'bindery', name: 'The Mended Page', w: 7, d: 5, zoom: 1, music: 'quiet', noCrowd: true, floor: GT.f_wood, wall: { color: '#ead9c0', trim: '#6a4028', h: 2.5 },
  items: [Q('bind.shelf', .25, .3, { len: 2 }), Q('bind.bench', 2.5, .5), Q('bind.press', 5.1, .5), Q('bind.paper', 5.3, 2.7), Q('clock.counter', .4, 2.9)],
  npc: [S(1.3, 2.5, 1, 'work', 'staff')], setup: light([3.5, 1.6], [1.4, 3.4, 3.5]) }, exit(3.6, 5)));

room(Object.assign({ id: 'ranger_post', name: 'Central Park Ranger Post', w: 6, d: 5, zoom: 1, music: 'quiet', noCrowd: true, floor: GT.f_wood, wall: { color: '#dfe6cf', trim: '#3f5a3a', h: 2.5 },
  items: [QW('ranger.map', .3), QW('ranger.board', 3.9), Q('ranger.desk', 3.6, 1.7), Q('ranger.rack', .3, 2.4)],
  npc: [S(4.5, 1.25, 1, 'work', 'staff')], setup: light([2.4, 1.6], [4.4, 3.2, 3.5]) }, exit(2.8, 5)));

room(Object.assign({ id: 'weather_station', name: 'Hillcrest Weather Station', w: 7, d: 6, zoom: 1, music: 'quiet', noCrowd: true, floor: GT.f_wood, floors: [{ x0: 4.5, y0: 0, x1: 7, y1: 6, floor: GT.f_concrete }],
  wall: { color: '#dde6ea', trim: '#2f5f8f', h: 2.5 },
  items: [QW('weather.chart', .3), Q('weather.baro', 2.9, .4), Q('weather.desk', .4, 2.3), Q('weather.screen', 5.1, 1.0), Q('weather.mast', 5.6, 3.3)],
  npc: [S(1.3, 1.85, 1, 'work', 'staff')], setup: light([2.2, 1.8], [5.6, 2.6, 4, '#eaf4ff']) }, exit(3.2, 6)));

room(Object.assign({ id: 'piano_workshop', name: 'Okonkwo & Daughter, Pianos', w: 8, d: 6, zoom: 1, music: 'quiet', noCrowd: true, floor: GT.f_darkwood, wall: { color: '#e6dccb', trim: '#3a2a22', h: 2.5 },
  items: [QW('piano.parts', .4), Q('piano.upright', .5, .5, { open: 1 }, { pno: 'open' }), Q('piano.upright', 2.8, .5, { c: '#6a4028' }, { pno: 'shut' }), Q('piano.grand', 5.4, 1.9), Q('piano.tools', 1.2, 3.1)],
  npc: [S(6.3, 1.1, 1, 'work', 'staff')], setup: light([2.4, 1.8], [6.2, 2.6, 4.5]) }, exit(4.2, 6)));
