// Walk-up stations (owner msg 292; design: docs/TRAINS_REVAMP.md). The seven street stations of the light rail are places you walk through:
// street -> entry stair -> mezzanine with the TURNSTILES (tap your phone: the station panel, the fare, the gate opens) -> the stair of your side ->
// the PLATFORM, where you wait for the real timetable train and step into it. Getting off puts you on the platform of your direction.
// Geometry (decks, gate line, spots) is laid by src/world/_rail.js (station.walk = the plan); trains, fares and the panel are src/sim/rail.js.
//
// G.stations
//   plan(stationId) -> the station's walk plan | null            inPaid(stationId, x, y) -> bool   (past the gate line: band, stairs, platforms)
//   sideOf(stationId, dir) -> 1 near (entrance side) | -1 far     platform(stationId, dir) -> { x, y, side, bound, toward, line, color, text }
//   guide(stationId, dir?) -> { x, y, stage: 'gate' | 'platform', text }   where the arrow should lead right now (the gate until you tapped in, then the platform
//        of `dir`, or of the tap's direction)                     tap(stationId, to?) -> bool  (pay + open, as the panel does; tests)
//   boarding() -> { station, dir, train } | null  (a train of your platform's direction stands at the platform you are on)      board() -> Promise<bool>
//   arrive(stationId, dir) -> { x, y }   (rail.js alight)         tapped() -> G.state.rail.tap | null
// State: G.state.rail.tap = { station, to, dir, t } | null. Gates are open when you have tapped in here, or stand past them already (you arrived by train).
// Events: 'station:tap'(stationId, tap), 'station:gate'(stationId, open).
import { G } from '../core/game.js';
import { getCity } from '../world/_city.js';
import { toast } from '../ui/kit.js';

export const order = 65;
const sfx = n => { try { G.audio && G.audio.sfx && G.audio.sfx(n); } catch (e) { } };
const safe = (f, d) => { try { return f(); } catch (e) { return d; } };
let W = null, ST = [], boardNow = null, bIt = null;
const norm = id => String(id && id.id ? id.id : id || '').replace(/^station:|^st_/, '');
const byId = id => ST.find(s => s.id === norm(id)) || null;
const S = () => G.state.rail || {};
const inCity = () => !!G.scene && G.scene.id === 'city';
const up = () => inCity() && !!G.player.lv;   /* the player is on the upper level (engine/world.js decks, core/char.js lv) */
const inRect = (r, x, y) => x >= r.x0 && x < r.x1 && y >= r.y0 && y < r.y1;

/* across coordinate of a world point in the station's frame (+ = entrance side) */
const vOf = (st, x, y) => (st.axis === 'x' ? y - st.y : x - st.x) * st.walk.sd;
function inPaid(id, x, y) { const st = byId(id); if (!st) return false; const d = W.deckAt(x, y); if (!d || d.st !== st.id) return false; return d.kind === 'plat' || d.kind === 'stair' || (d.kind === 'band' && vOf(st, x, y) < 5.5); }
function sideOf(id, dir) { const st = byId(id), q = safe(() => G.rail.dirAt(st.id, dir), null); if (!st || !q) return 1; return (st.axis === 'x' ? q.oy : q.ox) * st.walk.sd > 0 ? 1 : -1; }
function dirOfSide(st, side) { return sideOf(st.id, 0) === side ? 0 : 1; }
function platform(id, dir) {
  const st = byId(id); if (!st) return null; const side = sideOf(id, dir), q = G.rail.dirAt(st.id, dir), sp = st.walk.spot(side);
  return { x: sp.x, y: sp.y, side, bound: q.bound, toward: q.toward, line: q.line, color: q.color, text: q.bound + ' platform (' + q.line + ', toward ' + q.toward + '): ' + (side > 0 ? 'the stairs on this side.' : 'the far side, across under the tracks.') };
}
function guide(id, dir) {
  const st = byId(id); if (!st) return null; const t = S().tap, p = G.player, inside = up() && inPaid(st.id, p.x, p.y), open = inside || (t && t.station === st.id);
  if (!open) return { x: st.walk.tap.x, y: st.walk.tap.y, lv: 1, stage: 'gate', text: 'Up the stairs: tap your phone at the gates.' };
  const d = dir !== undefined && dir !== null ? dir : t && t.dir !== null && t.dir !== undefined ? t.dir : 0, pf = platform(st.id, d); return { x: pf.x, y: pf.y, lv: 1, stage: 'platform', text: pf.text };
}

/* ---------- the gate ---------- */
function setGate(st, open) { if (st._open === open) return; st._open = open; W.upBlock(st.walk.gate, open ? 0 : 1); G.emit('station:gate', st.id, open); }
function tapIn(st, to, plan) {
  const R = G.rail, s = S(); if (!R) return false;
  if (!R.hasPass() && !R.useTicket()) { const ok = G.transit && G.transit.payFare ? G.transit.payFare('train') : !!(G.money && G.money.pay(R.fareNow(), 'Train fare') !== false); if (!ok) { toast('Not enough for the fare (' + (G.money && G.money.fmt ? G.money.fmt(R.fareNow()) : '$' + R.fareNow()) + ').'); return false; } }
  if (!plan && to) plan = safe(() => R.plan(st.id, to), null);
  s.tap = { station: st.id, to: to || null, dir: plan ? plan.dir : null, t: G.state.t }; setGate(st, true);
  /* the little moment: phone out, a beep, the arm swings (ui: the gate props read station._beep) */
  const p = G.player; p.stop && p.stop(); const g = st.walk.gate; p.faceTo && p.faceTo((g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2); p.pose = 'phone'; st._beep = G.time; sfx('pay'); setTimeout(() => { sfx('train_door'); }, 260); setTimeout(() => { if (p.pose === 'phone') p.pose = null; }, 900);
  const pf = plan ? platform(st.id, plan.dir) : null; toast(pf ? 'Beep! You are through. ' + pf.text : 'Beep! You are through. Check the signs for your direction.', 'good', 4200);
  G.emit('station:tap', st.id, s.tap); return true;
}
function openGatePanel(st) { return G.rail.openStation(st.id, { gate: { tap: (sel, plan) => tapIn(st, sel, plan), where: dir => { const pf = platform(st.id, dir); return pf.bound + ' platform, ' + (pf.side > 0 ? 'this side.' : 'the far side.'); } } }); }

/* ---------- on the platform ---------- */
function findBoarding() {
  const p = G.player; if (!up() || G.busy || G.cutscene || (G.transit && G.transit.ride)) return null; const d = W.deckAt(p.x, p.y); if (!d || d.kind !== 'plat') return null; const st = byId(d.st); if (!st) return null;
  const dir = dirOfSide(st, d.side), R = G.rail; for (let j = 0; j < R.NSETS; j++) { const ts = R.trainState(dir, j); if (ts.dwell && ts.at === st.id && ts.toDepart > .3 && ts.sinceArr > .25) return { station: st.id, dir, train: j, st, side: d.side, left: ts.toDepart }; }
  return null;
}
function board() { const b = findBoarding(); if (!b) return Promise.resolve(false); const s = S(), to = s.tap && s.tap.station === b.station ? s.tap.to : null; s.tap = null; setGate(b.st, false); return G.rail.boardAt(b.station, b.dir, b.train, to); }
function arrive(id, dir) { const st = byId(id), s = S(); if (!st) return { x: 0, y: 0 }; const pf = platform(id, dir); s.tap = { station: st.id, to: null, dir: null, t: G.state.t, arrived: true }; setGate(st, true); G.player.lv = 1; s.up = 1; return { x: pf.x, y: pf.y }; }

/* which level the player walks on: up at a stair's portal, down on its apron (or wherever there is no deck under an upper walker: a teleport) */
function levels(p, s) {
  if (!p.lv) { for (const st of ST) if (Math.abs(p.x - st.x) + Math.abs(p.y - st.y) < 40 && inRect(st.walk.portal, p.x, p.y)) { p.lv = 1; break; } }
  else if (!W.deckAt(p.x, p.y)) p.lv = 0;
  s.up = p.lv ? 1 : 0;
  const q = p._xl; if (q) { if ((p.lv | 0) === q.lv) { p._xl = null; p.goTo(W, q.x, q.y, Object.assign({}, q.opts, { lv: q.lv })); if (q.then) q.then(); } else if (!p.path && !G.busy) p._xl = null; }
}
/* a walk that changes level goes by the station's stair foot first (core/char.js goTo asks world.route) */
function route(ent, x, y, opts) {
  if (ent !== G.player || !inCity()) return undefined; const lv = ent.lv | 0, want = opts && opts.lv !== undefined ? opts.lv : lv && !W.upper.isBlocked(x, y) ? 1 : 0; ent._xl = null;
  if (want === lv) return undefined;
  let st = null, bd = 1e9; const rx = lv ? ent.x : x, ry = lv ? ent.y : y; for (const q of ST) { const d = Math.hypot(q.x - rx, q.y - ry); if (d < bd) { bd = d; st = q; } } if (!st) return undefined;
  const via = want ? st.walk.in : st.walk.out, ok = ent.goTo(W, via.x, via.y, { lv, snap: 2 }); if (ok) ent._xl = { x, y, lv: want, opts }; return ok;
}
function tick() {
  if (!inCity()) { boardNow = null; return; } const p = G.player, s = S(), t = s.tap; levels(p, s);
  for (const st of ST) { const near = Math.abs(p.x - st.x) + Math.abs(p.y - st.y) < 40; setGate(st, !!(t && t.station === st.id) || (near && !!p.lv && inPaid(st.id, p.x, p.y))); }
  if (t && !p.lv) { const st = byId(t.station); if (!st || Math.hypot(p.x - st.walk.foot.x, p.y - st.walk.foot.y) > 4) s.tap = null; }   /* back down in the street: the tap is spent */
  boardNow = findBoarding();
  if (bIt) { if (boardNow) { const st = boardNow.st, k = boardNow.side * st.walk.sd, q = G.rail.dirAt(st.id, boardNow.dir); /* the platform edge beside you; the door faces the track */
      if (st.axis === 'x') { bIt.x = p.x; bIt.y = st.y + k * 3.6; bIt.face = [0, -k]; } else { bIt.x = st.x + k * 3.6; bIt.y = p.y; bIt.face = [-k, 0]; } bIt.z = st.walk.P; bIt._pd = undefined; bIt.label = 'Board ' + q.line + ' to ' + q.toward; } }
}

export function init() {
  W = getCity(); if (!W || !W.rail || !G.rail) return;
  ST = W.rail.stations.filter(s => s.walk); for (const st of ST) { for (const d of st.walk.decks) d.st = st.id; st._open = false; }
  for (const st of ST) G.addInteractable({ scene: 'city', x: st.walk.tap.x, y: st.walk.tap.y, z: st.walk.M, label: 'Tap in: ' + st.name, h: 1.2, range: 1.7, hit: 18, visible: () => !!G.player.lv && !(S().tap && S().tap.station === st.id) && !inPaid(st.id, G.player.x, G.player.y), use: () => openGatePanel(st) });
  bIt = { scene: 'city', x: 0, y: 0, label: 'Board the train', h: 1.6, range: 2.2, hit: 26, door: true, pushCone: .25, face: [0, -1], visible: () => !!boardNow, use: () => board() }; G.addInteractable(bIt);
  W.route = route; G.addSystem({ name: 'stations', update: tick });
  G.on('load', () => { for (const st of ST) { st._open = undefined; setGate(st, false); } G.player.lv = S().up ? 1 : 0; G.player._xl = null; });
  G.stations = { walkTo: (x, y, lv, then) => { const p = G.player, ok = p.goTo(W, x, y, { lv, snap: 2 }); if (ok && then) { if (p._xl) p._xl.then = then; } return ok; }, plan: id => (byId(id) || {}).walk || null, list: () => ST, inPaid, sideOf, platform, guide, tap: (id, to) => { const st = byId(id); return !!st && tapIn(st, to ? norm(to) : null, null); }, openGate: id => { const st = byId(id); return st && openGatePanel(st); }, boarding: () => boardNow, board, arrive, tapped: () => S().tap || null };
}
