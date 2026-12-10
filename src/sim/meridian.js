// meridian.js — THE OFFICES of the five office jobs (rooms + the table of firms: scenes/rooms/meridian.js). Each firm has a shared room and a room of your own. G.meridian:
//   firms             { jobId: { firm, open, own, lobby, c, where } }      jobs: the five job ids
//   mine() -> { id, level, tier, firm } | null      the player's job, when it is an office job
//   workRoom(jobId, level)   the shared room for tiers 1-2, the room of your own from tier 3 (levels 3 and 4): each job's `room` is a getter on this,
//                            so clock-in, the stations, the story and the guide pin all follow THE PROMOTION YOU CAN SEE (desk / cubicle -> your own office)
//   dress(scene)      writes the player's name on the desk partition / the door plate / the office desk, and puts the chosen thing in the office
//   thing() / setThing(kind)   the one thing you chose for your office ('plant' | 'lamp' | 'picture'), kept in the save: G.state.meridian = { thing }
//   lift()            Meridian Twin Towers: the floor menu (lobby / 9 Osprey Mutual / 14 Loud & Clear / 21 the corner offices)
// Fixture tags (only in the firms' rooms): mer_mydesk, mer_thing.
import { G } from '../core/game.js';
import { JOB_BY_ID } from '../data/jobs.js';
import { registerFixture } from '../scenes/interior.js';
import { setP } from '../scenes/rooms/fishmarket.js';
import { choose, toast } from '../ui/kit.js';
import { MR, FIRMS } from '../scenes/rooms/meridian.js';

export const MER_JOBS = Object.keys(FIRMS);
const st = () => G.state.meridian || (G.state.meridian = { thing: '' });
const pname = () => (G.state.player && G.state.player.name) || 'You';
const mine = () => { const j = G.state.jobs && G.state.jobs.job; return j && FIRMS[j.id] ? { id: j.id, level: j.level, tier: Math.min(3, j.level), firm: FIRMS[j.id] } : null; };
const workRoom = (jobId, level) => { const f = FIRMS[jobId]; return f ? ((level || 1) >= 3 ? f.own : f.open) : null; };
const here = () => (G.scene && G.scene.roomId) || '';
/** which firm's room is this, and is it the shared one or the room of your own */
const roomOf = id => { for (const k in FIRMS) { if (FIRMS[k].open === id) return { job: k, f: FIRMS[k], own: false }; if (FIRMS[k].own === id) return { job: k, f: FIRMS[k], own: true }; } return null; };
const only = fn => (fx, sc) => { const r = roomOf(sc.roomId); return r ? fn(fx, sc, r) : null; };
const THINGS = [['plant', 'A tall plant', 'Something alive that is not a deadline.'], ['picture', 'A picture on an easel', 'The harbour at low tide. Yours, from home.'], ['lamp', 'A warm lamp', 'For the hour after everybody else has gone.']];

async function lift() {
  if (G.busy) return false; const m = mine(), at = here(), wr = m ? workRoom(m.id, m.level) : null;
  const F = [{ id: MR.lobby, n: 'G', name: 'Lobby', sub: 'Reception, Meridian Espresso, the street' }, { id: MR.open, n: '9', name: 'Osprey Mutual', sub: 'Claims: the open floor' }, { id: MR.ad, n: '14', name: 'Loud & Clear', sub: 'Advertising: the studio' }, { id: MR.top, n: '21', name: 'Osprey Mutual, the corner offices', sub: 'Private offices, the boardroom' }];
  const onShift = !!(G.jobs && G.jobs.onShift && G.jobs.onShift());
  const dest = await choose('Lift', F.map(f => ({ label: `${f.n} · ${f.name}`, sub: f.id === at ? 'You are here' : f.id === wr ? (m.tier >= 3 ? 'Your office' : 'Your desk') : onShift && wr && roomOf(wr).f.lobby === MR.lobby ? f.sub + ' (leaving your floor ends the shift)' : f.sub, value: f.id, disabled: f.id === at })).concat([{ label: 'Step back out', value: null }]), { text: 'A steel panel. Somebody has polished the 21.' });
  if (!dest || dest === at) return false; G.emit('meridian:lift', dest); return G.go('int:' + dest, dest === MR.lobby ? { poi: 'door:' + MR.lobby } : {});
}
function dress(sc) {
  const r = roomOf(sc.roomId); if (!r) return; const m = mine(), ours = !!m && m.id === r.job, senior = ours && m.tier >= 3;
  for (const o of sc.world.objs.filter(q => q.data)) {
    if (o.data.me) setP(o, { name: ours && (r.own ? senior : !senior) ? pname() : '' });
    if (o.data.door) setP(o, { t: senior ? pname() : 'VACANT', gold: senior });
    if (o.data.thing) setP(o, { kind: senior ? st().thing : '' });
  }
  sc.world.version++;
}
const redress = () => { if (G.scene && roomOf(G.scene.roomId)) dress(G.scene); };
function setThing(kind) { st().thing = kind; redress(); G.emit('meridian:thing', kind); }

export const order = 127;   /* after sim/jobs.js (120) and sim/jobstory.js (126): the five rows must exist */
export function init() {
  G.meridian = { lift, jobs: MER_JOBS, firms: FIRMS, mine, workRoom, dress, thing: () => st().thing, setThing, rooms: MR };
  for (const id of MER_JOBS) { const job = JOB_BY_ID[id]; if (job) Object.defineProperty(job, 'room', { configurable: true, enumerable: true, get() { const j = G.state && G.state.jobs && G.state.jobs.job; return workRoom(id, j && j.id === id ? j.level : 1); } }); }
  registerFixture('mer_mydesk', only((fx, sc, r) => { const m = mine(), ours = !!m && m.id === r.job, ok = ours && workRoom(m.id, m.level) === sc.roomId; return { label: ok ? (r.own ? 'Your office' : 'Your desk') : r.own ? 'An empty office' : 'An empty desk',
    use: () => toast(ok ? (r.own ? 'Your desk. Your door. Your name on both.' : 'Your desk at ' + r.f.firm + '. Your name on the partition, a plant that was here before you.') : ours ? (r.own ? 'One day. ' + r.f.where.replace('Your own office: ', 'It is ') : 'Your old desk. Somebody new will have it by Monday.') : 'Nobody sits here yet. The chair is still in its wrapping.', 'info', 3400) }; }));
  registerFixture('mer_thing', only((fx, sc, r) => { const m = mine(); if (!m || m.id !== r.job || m.tier < 3) return null; return { label: st().thing ? 'Your corner' : 'An empty corner: choose something for it', use: async () => {
    const k = await choose('One thing for your office', THINGS.map(t => ({ label: t[1], sub: t[2], value: t[0] })).concat([{ label: 'Leave it as it is', value: null }]), { text: 'They will bring up one thing. Choose well: it is the first thing you will see every morning.' });
    if (k) { setThing(k); toast('It is there within the hour. It looks right.', 'good', 3200); } } }; }));
  G.on('job:promoted', (id, level) => { if (FIRMS[id] && level === 3) toast(FIRMS[id].where + ' Your name is on the door.', 'good', 6000); redress(); });
  G.on('job:hired', redress);
}
