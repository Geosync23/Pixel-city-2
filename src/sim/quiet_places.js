// quiet_places.js — FIVE buildings that could not be entered become the workplaces of the five QUIET JOBS (jobs overhaul round 2, owner msg 289).
// Nothing is moved or redrawn: each building gets a door poi `door:<room>` (+ its interactable), a venue record and a hand-made interior (scenes/rooms/quiet_rooms.js).
//   room / venue id     building (asset @ x,y)                          job (story/newjobs/_<job>.js, sim/jobgames/<job>.js)
//   clock_kiosk         bld.arts.kiosk @ 240,212 (Downtown, by City Hall)   clockmaker
//   bindery             bld.arts.kiosk @ 212,274 (Downtown, by Lantern Row) bookbinder
//   ranger_post         bld.arts.kiosk @ 168,148 (the park's river side)    park_ranger
//   weather_station     bld.civic.watertower @ 36,12 (Hillcrest)            weather_observer
//   piano_workshop      bld.res.lhouse @ 117,64 (Hillcrest)                 piano_tuner
// G.quietPlaces = { list() -> [{ id, name, job, door (poi | null) }], enter(id) }
import { G } from '../core/game.js';
import { enterRoom } from '../scenes/interior.js';
import { VENUE_BY_ID } from '../data/venues.js';
import { getCity } from '../world/_city.js';

export const order = 56;   /* before sim/places.js (58): the doors must exist when the place registry is built */
const DAILY = (o, c) => [0, 1, 2, 3, 4, 5, 6].map(() => [o, c]);
export const QUIET = [
  { id: 'clock_kiosk', job: 'clockmaker', name: 'Halloran\'s Clock Repair', asset: 'bld.arts.kiosk', at: [240, 212], district: 'downtown', where: 'Downtown, the little kiosk east of City Hall Plaza', hours: [8, 19], blurb: 'A kiosk the size of a wardrobe, full of ticking. Watches while you wait, clocks by the week.',
    props: [['prop.street.clock', { c: '#7a2a2a', hour: 4 }], ['prop.job.quiet.tradesign', { kind: 'clock' }], ['prop.street.aframe', { text: 'TICK', c: '#5e3c26' }]] },
  { id: 'bindery', job: 'bookbinder', name: 'The Mended Page', asset: 'bld.arts.kiosk', at: [212, 274], district: 'downtown', where: 'Downtown, the kiosk at the top of Lantern Row', hours: [8, 19], blurb: 'Book repairs and hand binding. Smells of paste and old paper. Nobody hurries here.',
    props: [['prop.job.quiet.bookcart', {}], ['prop.job.quiet.tradesign', { kind: 'bind' }], ['prop.street.aframe', { text: 'BOOK', c: '#7a3a4a' }]] },
  { id: 'ranger_post', job: 'park_ranger', name: 'Central Park Ranger Post', asset: 'bld.arts.kiosk', at: [168, 148], district: 'park', where: 'The River Walk, on the park side', hours: [6, 21], blurb: 'Maps, a kettle, a first-aid box and a board of what was seen in the park this week.',
    props: [['prop.park.infoboard', { name: 'RANGERS', c: '#3f7a55' }], ['prop.job.quiet.tradesign', { kind: 'ranger' }], ['prop.job.quiet.boots', {}]] },
  { id: 'weather_station', job: 'weather_observer', name: 'Hillcrest Weather Station', asset: 'bld.civic.watertower', at: [36, 12], district: 'hillcrest', where: 'Hillcrest, at the foot of the water tower', hours: [5, 22], blurb: 'The highest instruments in Maple Bay: a mast, a rain gauge, a barograph and a log kept since 1911.' },
  { id: 'piano_workshop', job: 'piano_tuner', name: 'Okonkwo & Daughter, Pianos', asset: 'bld.res.lhouse', at: [117, 64], district: 'hillcrest', where: 'Hillcrest, the house with the piano in the front room', hours: [8, 19], blurb: 'Tuning, regulating and voicing. Four pianos in a front room and one note sounding, over and over.' },
];
for (const q of QUIET) if (!VENUE_BY_ID[q.id]) VENUE_BY_ID[q.id] = { id: q.id, name: q.name, type: 'service', district: q.district, where: q.where, station: null, interior: true, hours: DAILY(q.hours[0], q.hours[1]), offers: { functions: [] }, priceMult: 1, jobId: q.job, delivers: false, blurb: q.blurb };

const safe = (f, d) => { try { return f(); } catch (e) { return d; } };
let built = null; const DOORS = {};
function spot(w, ob) {
  const B = ob.B, free = (x, y) => x > 1 && y > 1 && x < w.w - 1 && y < w.h - 1 && !w.isBlocked(x, y), mx = (B[0] + B[3]) / 2, my = (B[1] + B[4]) / 2, dr = ob.a.door && typeof ob.a.door !== 'function' ? ob.a.door : null, at = dr && dr.at !== undefined ? dr.at : null;
  const front = ob.flip ? [o => ({ x: B[3] + o, y: at !== null ? B[1] + at : my, dir: 0 }), o => ({ x: mx, y: B[4] + o, dir: 1 })] : [o => ({ x: at !== null ? B[0] + at : mx, y: B[4] + o, dir: 1 }), o => ({ x: B[3] + o, y: my, dir: 0 })];
  const sides = front.concat([o => ({ x: B[0] - o, y: my, dir: 2 }), o => ({ x: mx, y: B[1] - o, dir: 3 })]);
  for (const side of sides) for (const out of [.75, 1.25, 1.75, 2.25]) for (const off of [0, .5, -.5, 1, -1, 1.5, -1.5]) { const p = side(out); if (p.dir === 0 || p.dir === 2) p.y += off; else p.x += off; if (free(p.x, p.y)) return p; }
  return null;
}
function ensure(w) {
  if (built === w || !w || !Array.isArray(w.objs)) return; built = w;
  for (const q of QUIET) {
    let door = w.pois.find(p => p.id === 'door:' + q.id);
    if (!door) {
      let ob = null, bd = 9; for (const o of w.objs) { if (o.id !== q.asset || !o.B) continue; const d = Math.hypot(o.x - q.at[0], o.y - q.at[1]); if (d < bd) { bd = d; ob = o; } }
      const sp = ob && spot(w, ob); if (!sp) { console.warn('quietPlaces: no door spot for', q.id); continue; }
      door = w.poi({ type: 'door', id: 'door:' + q.id, room: q.id, name: q.name, x: Math.round(sp.x * 2) / 2, y: Math.round(sp.y * 4) / 4, dir: sp.dir, district: (w.districtAt && w.districtAt(sp.x, sp.y)) || q.district });
    }
    DOORS[q.id] = door;
    /* props beside the door that say what the place is now (the building itself is never redrawn) */
    if (q.props && !w.objs.some(o => o._quiet === q.id)) {
      const free = (x, y) => !w.isBlocked(x, y) && Math.hypot(x - door.x, y - door.y) > .9, side = door.dir === 0 || door.dir === 2, used = [];
      const cand = []; for (const along of [1.4, -1.4, 2.4, -2.4, 3.3, -3.3]) for (const out of [-.5, 0, .5]) cand.push(side ? { x: door.x + out, y: door.y + along } : { x: door.x + along, y: door.y + out });
      for (const [id, pp] of q.props) { const sp = cand.find(c => free(c.x, c.y) && !used.some(u => Math.hypot(u.x - c.x, u.y - c.y) < 1.1)); if (!sp) continue; used.push(sp);
        safe(() => { const ob = w.place(id, Math.round(sp.x * 4) / 4 - .3, Math.round(sp.y * 4) / 4 - .3, { p: pp, solid: false }); if (ob) ob._quiet = q.id; }, null); }
      w.version = (w.version || 0) + 1;
    }
  }
}
function wire(s) {
  ensure(s.world);
  for (const q of QUIET) { const door = DOORS[q.id]; if (!door || s.interactables.some(it => it.poi === door)) continue; s.interactables.push({ x: door.x, y: door.y, label: q.name, h: 1.2, range: 1.3, poi: door, use: () => enter(q.id) }); }
}
function enter(id) { const q = QUIET.find(x => x.id === id); if (!q) return false; enterRoom(id, 'door:' + id); return true; }

export function init() {
  G.quietPlaces = { list: () => QUIET.map(q => ({ id: q.id, name: q.name, job: q.job, door: DOORS[q.id] || null })), enter };
  G.on('room:build', sc => { if (sc && sc.def && QUIET.some(q => q.id === sc.def.id) && !built) safe(() => ensure(getCity())); });
  G.on('scene', s => { if (!s || s.id !== 'city' || s._quiet || !s.world) return; s._quiet = true; safe(() => wire(s)); });
}
