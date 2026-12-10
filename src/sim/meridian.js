// meridian.js — Meridian Twin Towers: the working floors of the office building (rooms: scenes/rooms/meridian.js). G.meridian:
//   lift()            the floor menu (lobby / 9 the open floor / 21 the corner offices) and the ride
//   jobs              ids of the office jobs that work here;  mine() -> { id, level, tier } | null (the player's job, when it is one of them)
//   workRoom(level)   'meridian_open' for tiers 1-2, 'meridian_top' from tier 3: the five jobs' `room` is a getter on this (THE PROMOTION YOU CAN SEE: cubicle -> an office of your own)
//   dress(scene)      writes the player's name on the cubicle partition / the office door and desk, puts the chosen thing in the office
//   thing() / setThing(kind)   the one thing you chose for your office ('plant' | 'lamp' | 'picture'), kept in the save: G.state.meridian = { thing }
// Fixture tags (only in the two rooms): mer_mydesk, mer_thing.
import { G } from '../core/game.js';
import { JOB_BY_ID } from '../data/jobs.js';
import { registerFixture } from '../scenes/interior.js';
import { setP } from '../scenes/rooms/fishmarket.js';
import { choose, toast } from '../ui/kit.js';
import { MR, NAME } from '../scenes/rooms/meridian.js';

export const MER_JOBS = ['accountant', 'drafter', 'claims_adjuster', 'copywriter', 'trip_planner'];
const st = () => G.state.meridian || (G.state.meridian = { thing: '' });
const pname = () => (G.state.player && G.state.player.name) || 'You';
const mine = () => { const j = G.state.jobs && G.state.jobs.job; return j && MER_JOBS.includes(j.id) ? { id: j.id, level: j.level, tier: Math.min(3, j.level) } : null; };
const workRoom = level => ((level || 1) >= 3 ? MR.top : MR.open);
const here = () => (G.scene && G.scene.roomId) || '';
const only = fn => (fx, sc) => (sc.roomId === MR.open || sc.roomId === MR.top ? fn(fx, sc) : null);
const THINGS = [['plant', 'A tall plant', 'Something alive that is not a deadline.'], ['picture', 'A picture on an easel', 'The harbour at low tide. Yours, from home.'], ['lamp', 'A warm lamp', 'For the hour after everybody else has gone.']];

async function lift() {
  if (G.busy) return false; const m = mine(), at = here();
  const F = [{ id: MR.lobby, n: 'G', name: 'Lobby', sub: 'Reception, Meridian Espresso, the street' }, { id: MR.open, n: '9', name: 'The open floor', sub: m && m.tier < 3 ? 'Your cubicle' : 'Five firms, one floor' }, { id: MR.top, n: '21', name: 'The corner offices', sub: m && m.tier >= 3 ? 'Your office: third door on the left' : 'Private offices, the boardroom' }];
  const onShift = !!(G.jobs && G.jobs.onShift && G.jobs.onShift()), wr = m ? workRoom(m.level) : null;
  const dest = await choose('Lift', F.map(f => ({ label: `${f.n} · ${f.name}`, sub: f.id === at ? 'You are here' : onShift && m && f.id !== wr ? f.sub + ' (leaving your floor ends the shift)' : f.sub, value: f.id, disabled: f.id === at })).concat([{ label: 'Step back out', value: null }]), { text: 'A steel panel. Somebody has polished the 21.' });
  if (!dest || dest === at) return false; G.emit('meridian:lift', dest); return G.go('int:' + dest, dest === MR.lobby ? { poi: 'door:' + MR.lobby } : {});
}
function dress(sc) {
  const m = mine(), obs = sc.world.objs.filter(o => o.data); for (const o of obs) {
    if (o.data.me) { const mineHere = !!m && workRoom(m.level) === sc.roomId; setP(o, { name: mineHere ? pname() : '' }); }
    if (o.data.door) setP(o, { t: m && m.tier >= 3 ? pname() : 'VACANT', gold: !!(m && m.tier >= 3) });
    if (o.data.thing) setP(o, { kind: m && m.tier >= 3 ? st().thing : '' });
  }
  sc.world.version++;
}
function setThing(kind) { st().thing = kind; if (G.scene && G.scene.roomId === MR.top) dress(G.scene); G.emit('meridian:thing', kind); }

export const order = 127;   /* after sim/jobs.js (120) and sim/jobstory.js (126): the five rows must exist */
export function init() {
  G.meridian = { lift, jobs: MER_JOBS, mine, workRoom, dress, thing: () => st().thing, setThing, rooms: MR };
  /* the work room follows the level: tiers 1-2 the open floor, tier 3 (levels 3 and 4) the corner offices */
  for (const id of MER_JOBS) { const job = JOB_BY_ID[id]; if (job) Object.defineProperty(job, 'room', { configurable: true, enumerable: true, get() { const j = G.state && G.state.jobs && G.state.jobs.job; return workRoom(j && j.id === id ? j.level : 1); } }); }
  registerFixture('mer_mydesk', only((fx, sc) => { const m = mine(), ok = m && workRoom(m.level) === sc.roomId; return { label: ok ? (sc.roomId === MR.top ? 'Your office' : 'Your cubicle') : sc.roomId === MR.top ? 'An empty office' : 'An empty cubicle', use: () => toast(ok ? (sc.roomId === MR.top ? 'Your desk. Your door. Your name on both.' : 'Your cubicle. Your name on the partition, a plant that was here before you.') : m ? (sc.roomId === MR.top ? 'One day. The third door on the left.' : 'Your old cubicle. Somebody new will have it by Monday.') : 'Nobody sits here yet. The chair is still in its wrapping.', 'info', 3200) }; }));
  registerFixture('mer_thing', only((fx, sc) => { const m = mine(); if (!m || m.tier < 3) return null; return { label: st().thing ? 'Your corner' : 'An empty corner: choose something for it', use: async () => {
    const k = await choose('One thing for your office', THINGS.map(t => ({ label: t[1], sub: t[2], value: t[0] })).concat([{ label: 'Leave it as it is', value: null }]), { text: 'Facilities will bring up one thing. Choose well: it is the first thing you will see every morning.' });
    if (k) { setThing(k); toast('Facilities bring it up within the hour. It looks right there.', 'good', 3200); } } }; }));
  G.on('job:promoted', (id, level) => { if (MER_JOBS.includes(id) && level === 3) { toast('Your own office: 21st floor, third door on the left. Your name is on the door.', 'good', 6000); } if (G.scene && (G.scene.roomId === MR.open || G.scene.roomId === MR.top)) dress(G.scene); });
  G.on('job:hired', () => { if (G.scene && (G.scene.roomId === MR.open || G.scene.roomId === MR.top)) dress(G.scene); });
}
export { NAME };
