// Walk-up stations (owner msgs 292 + 294; design: docs/TRAINS_REVAMP.md). The seven street stations of the light rail are places you walk through.
// Each side of a station has its OWN staircase from the street, in line with its platform: street -> stair -> a small landing with the TURNSTILES
// (tap your phone: the station panel, the fare, the gate opens) -> the PLATFORM of that side, where you wait for the real timetable train and step in.
// There is no way across upstairs: for the other direction you go back down and under the tracks. Getting off puts you on the platform of your direction.
// Geometry (decks, gate line, spots) is laid by src/world/_rail.js (station.walk = { sides: [near, far], side(k) }); trains, fares, the panel: src/sim/rail.js.
//
// G.stations
//   plan(stationId) -> the station's walk plan | null            inPaid(stationId, x, y) -> bool   (on a platform)
//   sideOf(stationId, dir) -> 1 near (plaza side) | -1 far        platform(stationId, dir) -> { x, y, side, bound, toward, line, color, text, foot, in, tap }
//   guide(stationId, dir?) -> { x, y, lv, stage: 'stairs' | 'gate' | 'platform', text }   where the arrow should lead right now, for the side of `dir`
//   tap(stationId, to?, side?) -> bool  (pay + open, as the panel does; tests)                 openGate(stationId, side?)
//   boarding() -> { station, dir, train } | null  (a train of your platform's direction stands at the platform you are on)      board() -> Promise<bool>
//   arrive(stationId, dir) -> { x, y }   (rail.js alight)         tapped() -> G.state.rail.tap | null
// State: G.state.rail.tap = { station, side, to, dir, t } | null. A side's gate is open when you tapped in there, or stand on its platform (you arrived by train).
// Events: 'station:tap'(stationId, tap), 'station:gate'(stationId, open, side).
import { G } from '../core/game.js';
import { getCity } from '../world/_city.js';
import { toast } from '../ui/kit.js';
import * as K from '../art/transit/_walkup.js';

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

const deckOf = (x, y) => { const d = W.deckAt(x, y); return d && d.st ? d : null; };
function inPaid(id, x, y) { const st = byId(id), d = st && deckOf(x, y); return !!d && d.st === st.id && d.kind === 'plat'; }
function sideOf(id, dir) { const st = byId(id), q = safe(() => G.rail.dirAt(st.id, dir), null); if (!st || !q) return 1; return (st.axis === 'x' ? q.oy : q.ox) * st.walk.sd > 0 ? 1 : -1; }
function dirOfSide(st, side) { return sideOf(st.id, 0) === side ? 0 : 1; }
function platform(id, dir) {
  const st = byId(id); if (!st) return null; const side = sideOf(id, dir), q = G.rail.dirAt(st.id, dir), sd = st.walk.side(side), sp = sd.spot;
  return { x: sp.x, y: sp.y, side, bound: q.bound, toward: q.toward, line: q.line, color: q.color, foot: sd.foot, in: sd.in, tap: sd.tap, g: sd.g, text: q.bound + ' platform (' + q.line + ', toward ' + q.toward + ')' };
}
/* the side of this station the player stands on upstairs (0 = not on it) */
function hereSide(st) { const p = G.player; if (!up()) return 0; const d = deckOf(p.x, p.y); return d && d.st === st.id ? d.side : 0; }
function guide(id, dir) {
  const st = byId(id); if (!st) return null; const t = S().tap, d = dir !== undefined && dir !== null ? dir : t && t.station === st.id && t.dir !== null && t.dir !== undefined ? t.dir : 0, pf = platform(st.id, d), sd = st.walk.side(pf.side), p = G.player;
  if (hereSide(st) !== pf.side) return { x: sd.in.x, y: sd.in.y, lv: 0, z: sd.g, stage: 'stairs', side: pf.side, text: 'Up the stairs: ' + pf.text + '.' };
  const open = inPaid(st.id, p.x, p.y) || (t && t.station === st.id && t.side === pf.side);
  if (!open) return { x: sd.tap.x, y: sd.tap.y, lv: 1, z: st.walk.P, stage: 'gate', side: pf.side, text: 'Tap your phone at the turnstiles.' };
  return { x: pf.x, y: pf.y, lv: 1, z: st.walk.P, stage: 'platform', side: pf.side, text: pf.text };
}

/* ---------- the gates (one per side) ---------- */
function setGate(st, side, open) { const sd = st.walk.side(side); if (sd._open === open) return; sd._open = open; W.upBlock(sd.gate, open ? 0 : 1); if (sd.flaps) { for (const o of sd.flaps.shut) o.hidden = open; for (const o of sd.flaps.open) o.hidden = !open; } G.emit('station:gate', st.id, open, side); }
function tapIn(st, side, to, plan) {
  const R = G.rail, s = S(); if (!R) return false; const dir = dirOfSide(st, side);
  if (!R.hasPass() && !R.useTicket()) { const ok = G.transit && G.transit.payFare ? G.transit.payFare('train') : !!(G.money && G.money.pay(R.fareNow(), 'Train fare') !== false); if (!ok) { toast('Not enough for the fare (' + (G.money && G.money.fmt ? G.money.fmt(R.fareNow()) : '$' + R.fareNow()) + ').'); return false; } }
  s.tap = { station: st.id, side, to: to || null, dir, t: G.state.t }; setGate(st, side, true);
  /* the little moment: phone out, a beep, the flaps swing open */
  const p = G.player, sd = st.walk.side(side); p.stop && p.stop(); const g = sd.gate; p.faceTo && p.faceTo((g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2); p.pose = 'phone'; sfx('pay'); setTimeout(() => { sfx('train_door'); }, 260); setTimeout(() => { if (p.pose === 'phone') p.pose = null; }, 900);
  const pf = platform(st.id, dir); toast('Beep! You are through: ' + pf.text + '.', 'good', 4200);
  G.emit('station:tap', st.id, s.tap); return true;
}
function openGatePanel(st, side) { const dir = dirOfSide(st, side), pf = platform(st.id, dir); return G.rail.openStation(st.id, { gate: { dir, tap: (sel, plan) => tapIn(st, side, sel, plan), where: () => 'This is the ' + pf.bound + ' platform.' } }); }

/* ---------- on the platform ---------- */
function findBoarding() {
  const p = G.player; if (!up() || G.busy || G.cutscene || (G.transit && G.transit.ride)) return null; const d = deckOf(p.x, p.y); if (!d || d.kind !== 'plat') return null; const st = byId(d.st); if (!st) return null;
  const dir = dirOfSide(st, d.side), R = G.rail; for (let j = 0; j < R.NSETS; j++) { const ts = R.trainState(dir, j); if (ts.dwell && ts.at === st.id && ts.toDepart > .3 && ts.sinceArr > .25) return { station: st.id, dir, train: j, st, side: d.side, left: ts.toDepart }; }
  return null;
}
function board() { const b = findBoarding(); if (!b) return Promise.resolve(false); const s = S(), to = s.tap && s.tap.station === b.station ? s.tap.to : null; s.tap = null; setGate(b.st, b.side, false); return G.rail.boardAt(b.station, b.dir, b.train, to); }
function arrive(id, dir) { const st = byId(id), s = S(); if (!st) return { x: 0, y: 0 }; const pf = platform(id, dir); s.tap = { station: st.id, side: pf.side, to: null, dir: null, t: G.state.t, arrived: true }; setGate(st, pf.side, true); G.player.lv = 1; s.up = 1; return { x: pf.x, y: pf.y }; }

const SIDES = () => { const a = []; for (const st of ST) for (const sd of st.walk.sides) a.push([st, sd]); return a; };
/* which level the player walks on: up at a stair's portal, down on its apron (or wherever there is no deck under an upper walker: a teleport) */
function levels(p, s) {
  if (!p.lv) { for (const st of ST) if (Math.abs(p.x - st.x) + Math.abs(p.y - st.y) < 44) for (const sd of st.walk.sides) if (inRect(sd.portal, p.x, p.y)) { p.lv = 1; break; } }
  else if (!W.deckAt(p.x, p.y)) p.lv = 0;
  s.up = p.lv ? 1 : 0;
  const q = p._xl; if (q) { if ((p.lv | 0) === q.lv0) { /* still on the way to the stair foot */ if (!p.path && !G.busy) p._xl = null; } else { p._xl = null; p.goTo(W, q.x, q.y, Object.assign({}, q.opts, { lv: q.lv })); if (q.then && !p._xl) q.then(); else if (q.then && p._xl) p._xl.then = q.then; } }
}
/* a walk that changes level (or goes from one side's platform to the other's) goes by a stair foot first (core/char.js goTo asks world.route) */
function route(ent, x, y, opts) {
  if (ent !== G.player || !inCity() || (opts && opts._raw)) return undefined; const lv = ent.lv | 0, td = W.deckAt(x, y), want = opts && opts.lv !== undefined ? opts.lv : lv && td && !W.upper.isBlocked(x, y) ? 1 : 0; ent._xl = null;
  const cd = lv ? W.deckAt(ent.x, ent.y) : null, same = cd && td && cd.st === td.st && cd.side === td.side;
  if (want === lv && (!lv || same)) return undefined;
  if (lv) { /* down this side's stair first */ const st = cd && byId(cd.st); if (!st) return undefined; const sd = st.walk.side(cd.side), ok = ent.goTo(W, sd.out.x, sd.out.y, { snap: 2, _raw: 1 }); if (ok) ent._xl = { x, y, lv: want, lv0: 1, opts }; return ok; }
  /* up: the stair of the side the target is on */
  let sd = null; if (td && td.st) { const st = byId(td.st); sd = st && st.walk.side(td.side); } if (!sd) { let bd = 1e9; for (const [, q] of SIDES()) { const d = Math.hypot(q.tap.x - x, q.tap.y - y); if (d < bd) { bd = d; sd = q; } } } if (!sd) return undefined;
  const ok = ent.goTo(W, sd.in.x, sd.in.y, { lv: 0, snap: 2 }); if (ok) ent._xl = { x, y, lv: 1, lv0: 0, opts }; return ok;
}
function tick() {
  if (!inCity()) { boardNow = null; return; } const p = G.player, s = S(), t = s.tap; levels(p, s);
  for (const st of ST) { const here = Math.abs(p.x - st.x) + Math.abs(p.y - st.y) < 44 ? hereSide(st) : 0; for (const sd of st.walk.sides) setGate(st, sd.side, !!(t && t.station === st.id && t.side === sd.side) || (here === sd.side && inPaid(st.id, p.x, p.y))); }
  if (t && !p.lv) { const st = byId(t.station), sd = st && st.walk.side(t.side || 1); if (!sd || Math.hypot(p.x - sd.foot.x, p.y - sd.foot.y) > 4) s.tap = null; }   /* back down in the street: the tap is spent */
  boardNow = findBoarding();
  if (bIt) { if (boardNow) { const st = boardNow.st, k = boardNow.side * st.walk.sd, q = G.rail.dirAt(st.id, boardNow.dir); /* the platform edge beside you; the door faces the track */
      if (st.axis === 'x') { bIt.x = p.x; bIt.y = st.y + k * 3.6; bIt.face = [0, -k]; } else { bIt.x = st.x + k * 3.6; bIt.y = p.y; bIt.face = [-k, 0]; } bIt.z = st.walk.P; bIt._pd = undefined; bIt.label = 'Board ' + q.line + ' to ' + q.toward; } }
}
/* the direction boards (they need the timetable, so they are hung here, once per city): over each stair foot and on each platform */
function dress() {
  if (W._stnDressed) return; W._stnDressed = true;
  for (const st of ST) for (const sd of st.walk.sides) { const q = safe(() => G.rail.dirAt(st.id, dirOfSide(st, sd.side)), null); if (!q) continue; const BIG = q.bound.toUpperCase(), SM = (q.line + ' to ' + q.toward).toUpperCase(), pe = sd.pe, P = st.walk.P;
    const piece = (key, uv, z0, h, fn) => { const r = sd.rect(uv[0], uv[1], uv[2], uv[3]), dx = r.x1 - r.x0, dy = r.y1 - r.y0; W.placeCustom({ key: 'stn_' + st.id + '_' + (sd.side > 0 ? 'n' : 'f') + key, size: [dx, dy, h], solid: false, draw() { fn(K.frame(sd, r, z0)); }, vb: [-.1, -.1, 0, dx + .1, dy + .1, h + .1] }, r.x0, r.y0, { z: z0 }); };
    { const L = Math.max(K.tw(BIG), sd.vo - 3.2), a = [pe + 14, sd.vc - L / 2], b = [pe + 14, sd.vc + L / 2]; piece('dirfoot', [pe + 13.94, pe + 14.06, a[1], b[1]], sd.g + 3.3, .6, F => K.dirTop(F, BIG, a, b, sd.g + 3.3, q.color)); }
    { const L = Math.max(K.tw(BIG), K.tw(SM)), uc = Math.min(pe - 2.6, 1), v = 5.86, a = [uc - L / 2, v], b = [uc + L / 2, v]; piece('dirplat', [a[0], b[0], v - .04, v + .04], P, 2.45, F => K.dirBoard(F, BIG, SM, a, b, P, q.color)); } }
}

export function init() {
  W = getCity(); if (!W || !W.rail || !G.rail) return;
  ST = W.rail.stations.filter(s => s.walk); for (const st of ST) for (const sd of st.walk.sides) { for (const d of sd.decks) d.st = st.id; sd._open = false; }
  safe(dress);
  for (const [st, sd] of SIDES()) G.addInteractable({ scene: 'city', x: sd.tap.x, y: sd.tap.y, z: st.walk.P, label: 'Tap in: ' + st.name, h: 1.2, range: 1.7, hit: 18, visible: () => !!G.player.lv && hereSide(st) === sd.side && !(S().tap && S().tap.station === st.id && S().tap.side === sd.side) && !inPaid(st.id, G.player.x, G.player.y), use: () => openGatePanel(st, sd.side) });
  bIt = { scene: 'city', x: 0, y: 0, label: 'Board the train', h: 1.6, range: 2.2, hit: 26, door: true, pushCone: .25, face: [0, -1], visible: () => !!boardNow, use: () => board() }; G.addInteractable(bIt);
  W.route = route; G.addSystem({ name: 'stations', update: tick });
  G.on('load', () => { for (const [st, sd] of SIDES()) { sd._open = undefined; setGate(st, sd.side, false); } G.player.lv = S().up ? 1 : 0; G.player._xl = null; });
  G.stations = { walkTo: (x, y, lv, then) => { const p = G.player, ok = p.goTo(W, x, y, { lv, snap: 2 }); if (ok && then) { if (p._xl) p._xl.then = then; } return ok; }, plan: id => (byId(id) || {}).walk || null, list: () => ST, inPaid, sideOf, platform, guide,
    tap: (id, to, side) => { const st = byId(id); if (!st) return false; const k = side || hereSide(st) || 1; return tapIn(st, k, to ? norm(to) : null, null); }, openGate: (id, side) => { const st = byId(id); return st && openGatePanel(st, side || hereSide(st) || 1); }, boarding: () => boardNow, board, arrive, tapped: () => S().tap || null };
}
