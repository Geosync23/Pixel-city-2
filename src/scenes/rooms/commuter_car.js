// The COMMUTER TRAIN, Coach B (room `commuter_car`, 12 x 4; art: src/art/jobs/commuter.js). Owner msg 287: "for the commuter train you're actually getting on and
// getting inside the train, a unique interior ... and you're actually taking tickets." The Station Agent's set piece (src/sim/jobgames/station_agent.js `board`)
// brings the player here from Platform 1, walks the aisle bay by bay and opens the ticket inspection game at each bay, then steps off again.
// Unlike the light-rail car (scenes/trainride.js: benches along the walls, poles and straps) this is a long-distance coach: a vestibule with the outside door, a glazed
// partition, four bays of high-back seats facing each other over tables, curtained picture windows, a brass luggage rack.
//   scene.commuter = { bays: [{ x, y (the aisle spot beside the bay, world coords), pax: [Char], seeds: [n] }], door: { x, y }, glow(i | -1) (mark the bay being checked) }
// The room has no door of its own in the city: the exit mat steps off onto Platform 1.
import { defineRoom } from '../interior.js';
import { GT } from '../../engine/world.js';
import { G } from '../../core/game.js';
import { Char, charArt } from '../../core/char.js';
import { rng } from '../../engine/raster.js';

export const COMMUTER_ROOM = 'commuter_car';
const O = 1, SEAT = 'furn.job.commuter.seat', SIT = [[0, 2, 3], [1, 2, 3], [0, 1, 3], [0, 2]], BX = [1.9, 4.3, 6.7, 9.1];
const bay = (x, i) => { const c = i % 2 ? '#7a3b4a' : undefined; return [{ id: SEAT, x, y: .27, p: { c }, bay: i }, { id: 'furn.job.commuter.table', x: x + .82, y: .32, p: { seed: i } }, { id: SEAT, x: x + 1.82, y: .27, p: { c, back: 1 }, bay: i }, { id: 'furn.job.commuter.rack', x: x + .12, y: .3, z: 2.02, solid: false, p: { seed: i } }]; };
defineRoom({
  id: COMMUTER_ROOM, name: 'The 8:15, Coach B', noCrowd: true, w: 12, d: 4, zoom: 0, music: 'quiet', floor: GT.f_carpet, floors: [{ x0: 0, y0: 0, x1: 1.8, y1: 4, floor: GT.f_lino }],
  wall: { color: '#e9dcc0', trim: '#6a4028', h: 2.5 },
  items: [
    { id: 'furn.job.commuter.door', wall: 'y', at: .25 }, { id: 'furn.job.commuter.wall', wall: 'y', at: 1.9, p: { len: 9.6 } }, { id: 'furn.job.commuter.gangway', wall: 'x', at: 1 },
    { id: 'furn.job.commuter.partition', x: 1.74, y: 0 }, { id: 'furn.job.commuter.bags', x: .15, y: 3.2 },
    ...[].concat(...BX.map(bay)),
  ],
  exits: [{ x: 1, y: 1.5, label: 'Step off onto Platform 1', use: () => G.go('int:central_station:platforms', { arrive: 0 }) }],
  spawn: { x: 1, y: 2.2, dir: 0 },
  setup(sc) {
    const A = charArt(), out = [];
    BX.forEach((bx, i) => {
      const fxs = sc.fixtures.filter(f => f.item && f.item.bay === i).sort((a, b) => a.x - b.x), spots = [].concat(...fxs.map(f => f.seats)), pax = [], seeds = [];
      for (const k of SIT[i % SIT.length]) { const q = spots[k]; if (!q) continue; const seed = 4100 + i * 37 + k * 11; let c = null;
        try { c = new Char(A.randomSpec(rng(seed), { season: G.now().season }), q.x, q.y); c.zoff = q.z || 0; c.z = (q.z || 0); c.dir = q.dir; c.pose = 'sit'; c.commuter = true; c.update = () => { c.t = (c.t || 0) + .016; }; sc.ents.push(c); } catch (e) { c = null; }
        if (c) pax.push(c); seeds.push(seed); }
      out.push({ x: O + bx + 1.2, y: O + 2.05, pax, seeds });
    });
    let mark = -1;
    sc.commuter = { bays: out, door: { x: O + 1, y: O + 2.2 }, glow(i) { mark = i; }, get mark() { return mark; } };
  },
});
