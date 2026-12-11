// The light-rail ride: scene 'train' - a cutaway car interior (near wall + roof removed) with the city scrolling past.
//
// Enter with G.go('train', { ride: { dir, train, from, to } }) (done by G.rail.ride / G.transit.rideTrain). The scene follows the REAL timetable
// train (G.rail.trainState(dir, train) at G.state.t), so stops, dwell and arrival times match the city. The player walks around freely,
// can sit (tap a seat; small energy/fun perk), read the route map, talk to passengers (G.social.talkToCitizen), and gets off through an open door
// ("Get off here" in the HUD or tap a door). The player gets off THEMSELVES (owner msg 72): ui/navarrow.js shows the red arrow on the door and the
// "This is your stop" banner; while the train is moving the HUD button arms "Get off at next stop". Miss the stop and the ride simply goes on
// (get off anywhere; the navigator re-routes). "Skip to my stop" (G.trainRide.skip) fast-forwards time to the destination and you get off there.
// Leaving calls G.rail.alight(stationId) -> city entrance poi (or Central's hall) and G.transit.endRide -> 'ride:end'('train', stationId).
// G.trainRide = { state(), getOff(), skip(), sit(i), stand(), passengers(), view(), setView(v), orient(), worldView } for tests/other systems.
// Tuning: car LEN x DEP, DOORS; passengers 6-14 by hour (paxCount).
//
// WHAT IS OUTSIDE THE WINDOWS (owner msg 292) - two backdrops, one switch:
//   'world'    (default) the REAL city, seen from the trainset's true place on the viaduct (_trainworld.js): time of day, weather, lights, traffic, people,
//              other trains. The car always lies along the real track: on the legs of the loop that run along y the whole car is the TRANSPOSED copy
//              (x <-> y; the second world WW[1]), and it swaps at the corners (setTr). The logic below is written in the first car's coordinates.
//   'parallax' the old painted scenery by district (_trainbg.js), kept exactly as it was (the car never transposes in this mode).
//   The switch: G.state.settings.trainView = 'parallax' | 'world' (saved with the game; read when a ride starts), or the URL ?trainbg=parallax | world
//   (wins over the setting), or G.trainRide.setView('parallax' | 'world') during a ride (also writes the setting).
import { G } from '../core/game.js';
import { World } from '../engine/world.js';
import { asset } from '../art/registry.js';
import { assetSprite, prebakeObj } from '../engine/sprites.js';
import { Char, charArt } from '../core/char.js';
import { el, toast, root, bubble, modal } from '../ui/kit.js';
import { rng, mix } from '../engine/raster.js';
import { ambient } from '../core/clock.js';
import { createBackdrop, THEME_OF } from './_trainbg.js';
import { createWorldView } from './_trainworld.js';

export const order = 66;
const OX = 3, OY = 3, LEN = 16, DEP = 5, DOORS = [3.5, 11], DW = 1.6, SEATX = [.5, 5.5, 8.5, 13], WORLD_ZOOM = true, TURN_MS = 170, TURN_DIM = '.75';
const CSS = `.rail-hud{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(350px,94vw);background:var(--panel,#fffbe8);border:2px solid var(--edge,#2a2733);box-shadow:0 3px 0 var(--edge,#2a2733);padding:8px 10px;display:flex;flex-direction:column;gap:5px;pointer-events:auto;z-index:6;font-size:14px}
.rail-hud .rh-top{display:flex;gap:8px;align-items:center;font-weight:700}.rail-hud .rh-top b{color:#fff;padding:1px 6px;border:2px solid var(--edge,#2a2733)}
.rail-hud .rh-top i{font-style:normal;margin-left:auto;font-weight:400;font-size:12px;opacity:.8;white-space:nowrap}
.rail-hud .rh-cap{font-size:13px;min-height:17px;opacity:.9}.rail-hud .rh-bar{height:8px;border:2px solid var(--edge,#2a2733);background:var(--shade,#d8d2c2)}.rail-hud .rh-bar i{display:block;height:100%;background:#f2c230;width:0}
.rail-hud .rh-btns{display:flex;gap:6px}.rail-hud .rh-btns button{flex:1;min-height:34px;padding:2px 4px;font-size:13px}.rail-hud .rh-btns button.go{background:#f2c230}`;
const STAND = [[1.6, 2.6, 1], [4.9, 3.1, 3], [7.5, 2.2, 0], [8.5, 3.3, 3], [12.5, 3.0, 1], [14.8, 2.4, 2], [10.4, 2.6, 1], [5.6, 2.4, 0]];
const pick = (r, a) => a[Math.floor(r() * a.length)];
/** which backdrop a ride starts with: the URL (?trainbg=) wins, then the saved setting, else the real city */
const viewMode = () => { const q = G.query && G.query.get ? G.query.get('trainbg') : null, s = G.state.settings && G.state.settings.trainView; return q === 'parallax' || q === 'world' ? q : s === 'parallax' ? 'parallax' : 'world'; };

function makeScene() {
  const A = charArt(), bg = createBackdrop(), wv = createWorldView();
  const st = { ride: null, lastAt: undefined, door: 0, want: 0, scroll: 0, lastD: 0, A: 'suburb', B: null, k: 0, pax: [], plat: null, people: [], peopleFor: '', seat: null, leaving: null, done: false, swap: false, sit: 0, ts: null, hudT: 0, eta0: 1, stay: false, view: 'world', wok: false };
  /* TWO copies of the car: WW[0] lies along x (as always), WW[1] is the same car transposed (x <-> y) for the legs of the loop that run along y, so that in the
     world view the car lies along the real track. tr = which one is in use. Everything below is written in the first car's coordinates: setXY / cx / cy / D / walk / at map them. */
  const seats = [], sa = asset('furn.train.seats'), endObs = [];
  const build = t => {
    const W = new World(t ? DEP + 8 : LEN + 8, t ? LEN + 8 : DEP + 8, { name: 'train' }); W.skirt = 0; W.zmax = 3; W.bakeTerrainNav(); if (t) W.free(OY, OX, OY + DEP, OX + LEN); else W.free(OX, OY, OX + LEN, OY + DEP);
    const put = (id, x, y, o = {}) => (t ? W.place(id, y, x, Object.assign({}, o, { flip: !o.flip })) : W.place(id, x, y, o));
    put('furn.train.floor', OX, OY, { p: { len: LEN, d: DEP, doors: DOORS } });
    endObs.push(put('furn.train.wall', OX, OY, { p: { len: LEN, doors: DOORS, text: 'MAPLE BAY' } }));
    put('furn.train.end', OX, OY, { p: { d: DEP, text: 'LOOP' } });
    put('furn.train.sill', OX, OY + DEP, { p: { len: LEN } }); put('furn.train.sill', OX + LEN, OY, { p: { len: DEP }, flip: true });
    for (const near of [0, 1]) SEATX.forEach((x, i) => {
      const p = { n: 4, side: near ? 'near' : 'far', c: (i === 0) !== !!near ? '#e08a2c' : '#2f8f96' }, ox = OX + x, oy = near ? OY + DEP - 1 : OY + .5; put(sa, ox, oy, { p });
      if (!t) for (const s of sa.seats(p)) { const fx = { x: ox + s.x, y: near ? oy - .25 : oy + 1.25 }; seats.push({ x: ox + s.x, y: oy + s.y, z: s.z, dir: s.dir, fx, fxT: { x: fx.y, y: fx.x }, by: null }); }
    });
    for (const x of [4.5, 8, 12]) put('furn.train.pole', OX + x, OY + 2.5, {});
    for (const y of [1.5, 3.5]) put('furn.train.straps', OX, OY + y, { p: { len: LEN }, z: 1.8, solid: false });
    for (const x of [2, 6, 10, 14]) W.lights.push(t ? { x: OY + 2.5, y: OX + x, z: 0, r: 3.2, c: '#fff1d0' } : { x: OX + x, y: OY + 2.5, z: 0, r: 3.2, c: '#fff1d0' });
    return W;
  };
  const WW = [build(0), build(1)]; let W = WW[0], tr = 0;
  const sc = { world: W, ents: [], interactables: [], indoor: true, isTrain: true };
  const setXY = (c, x, y) => { if (tr) { c.x = y; c.y = x; } else { c.x = x; c.y = y; } }, cx = c => (tr ? c.y : c.x), cy = c => (tr ? c.x : c.y), D = d => (tr ? d ^ 1 : d);   /* (directions: 0 = +x, 1 = +y, 2 = -x, 3 = -y) */
  const walk = (c, x, y) => (tr ? c.goTo(W, y, x, { snap: 4 }) : c.goTo(W, x, y, { snap: 4 }));
  const at = (x, y, o) => Object.defineProperties(o, { x: { get: () => (tr ? y : x), enumerable: true }, y: { get: () => (tr ? x : y), enumerable: true } });   /* an interactable at a point of the car */
  const da = asset('furn.train.door'), BB0 = [0, 0, DW, .1, 1.9], BB1 = [0, 0, .1, DW, 1.9];
  const doors = DOORS.map(x => ({ get x() { return tr ? OY + .25 : OX + x; }, get y() { return tr ? OX + x : OY + .25; }, z: 0, get bb() { return tr ? BB1 : BB0; }, cx: OX + x + DW / 2, sprite() { return assetSprite(da, { open: Math.round(st.door * 4) / 4 }, !!tr); } }));
  const camT = { x: 0, y: 0, z: 0 };
  let hud = null;
  /* swap the car for its transposed copy (or back): the people and the player keep their places in the car */
  const flipC = c => { const t = c.x; c.x = c.y; c.y = t; c.dir ^= 1; if (c.path) for (const q of c.path) { const u = q[0]; q[0] = q[1]; q[1] = u; } };
  const setTr = v => {
    v = v ? 1 : 0; if (v === tr) return; tr = v; W = WW[tr]; sc.world = W; for (const px of st.pax) flipC(px.ch);
    if (G.scene === sc) { const p = G.player; G.world = W; flipC(p); camT.x = p.x; camT.y = p.y; if (G.camTarget === camT) G.snapCam && G.snapCam(); }
  };
  const axisOf = ts => { const g = ts && ts.g; return g && g.len >= 20 ? (Math.abs(g.dy) > .5 ? 1 : 0) : tr; };   /* a leg along y -> the transposed car. The short jog north of the Airport (6 units) is ridden through without swapping */
  /* a corner of the loop: the car swaps for its transposed copy under a short dim of the screen (TURN_MS, to TURN_DIM), so the swap reads as the train swinging round, not as a glitch.
     During a skip (the screen is black anyway) and without the fade element the swap is immediate. */
  const turn = () => {
    const f = G.fadeEl; if (st.turning) return; if (!f || st.skipping || st.lastAt === undefined || f.classList.contains('on')) return setTr(axisOf(st.ts));
    st.turning = true; f.style.opacity = TURN_DIM;
    setTimeout(() => { st.turning = false; if (G.scene === sc && st.view === 'world' && st.ts) setTr(axisOf(st.ts)); f.style.opacity = ''; }, TURN_MS);
  };
  /* world view: the ride is shown one zoom step further out (the closest the game allows: G.zmin), so that the city has room round the car on a phone; the player's own zoom comes back
     on leaving (or with the parallax view), unless they changed it during the ride. WORLD_ZOOM = false switches this off (for a test: URL ?trainzoom=0). */
  const zoomFor = v => {
    if (v === 'world' && WORLD_ZOOM && !(G.query && G.query.get && G.query.get('trainzoom') === '0') && G.setZoom && G.zmin && !st.zoom && G.zoom > G.zmin) { st.zoom = { back: G.zoom, mine: G.zmin }; G.setZoom(G.zmin); }
    else if (v !== 'world' && st.zoom) { const z = st.zoom; st.zoom = null; if (G.zoom === z.mine) G.setZoom(z.back); }
  };
  /* a ride begins (before the player is placed): which backdrop, and which way the car lies */
  const begin = opts => {
    const R = G.rail, r = (opts && opts.ride) || (G.state.rail && G.state.rail.cur) || { dir: 0, train: 0, from: 'central', to: 'oldtown' }; st.view = viewMode(); st.wok = false;
    let a = 0; if (st.view === 'world' && R) { try { a = axisOf(R.trainState(r.dir, r.train)); } catch (e) { a = 0; } } setTr(a);
  };

  /* ---- seats ---- */
  const stand = () => { const s = st.seat, p = G.player; if (!s) return; st.seat = null; s.by = null; p.pose = null; p.zoff = 0; if (!p.path) setXY(p, s.fx.x, s.fx.y); p.z = 0; };
  const sit = s => { const p = G.player; if (typeof s === 'number') s = seats[s]; if (!s || st.leaving) return false; if (s.by) { toast('That seat is taken.'); return false; } if (st.seat) stand(); st.seat = s; s.by = 'player'; p.stop(); p.moving = false;   /* (walked here by a tap: still 'moving' in the frame of arrival, and the update below stood the player straight up again) */ setXY(p, s.x, s.y); p.zoff = s.z; p.z = s.z; p.dir = D(s.dir); p.pose = 'sit'; return true; };
  for (const s of seats) sc.interactables.push(at(s.x, s.y, { z: s.z, label: 'Sit', h: .6, hit: 8, range: 1, get spot() { return tr ? s.fxT : s.fx; }, visible: () => !s.by && !st.leaving, use: () => sit(s) }));
  sc.interactables.push(at(OX + 8.2, OY + .3, { z: 1.6, label: 'Route map', h: .8, hit: 12, range: 2.6, use: () => openMap() }));
  const getOff = () => {
    const ts = st.ts, p = G.player; if (!ts || st.leaving || st.done) return false; if (!ts.dwell || st.door < .5) { toast('Wait until the train stops and the doors open.'); return false; }
    st.armed = false; stand(); const pc = cx(p), d = doors.reduce((a, b) => Math.abs(b.cx - pc) < Math.abs(a.cx - pc) ? b : a); st.leaving = { t: 0, at: ts.at, x: d.cx, y: OY + .75 }; walk(p, d.cx, OY + .75); return true;
  };
  for (const d of doors) sc.interactables.push(at(d.cx, OY + .3, { z: .6, label: 'Get off here', h: 1.2, hit: 14, range: 1.5, visible: () => st.door > .9 && !st.leaving, use: getOff }));

  /* ---- passengers ---- */
  const R0 = () => rng(Math.floor(G.state.t * 13 + G.time * 997) + 1);
  const paxCount = () => { const h = G.now().hf; return (h >= 7 && h < 9.5) || (h >= 16.5 && h < 19) ? 14 : h >= 9.5 && h < 16.5 ? 10 : h >= 19 && h < 22 ? 8 : 6; };
  const district = () => { const N = G.rail, ts = st.ts, w = G.sceneCache.get('city'); return (ts && w && w.world.districtAt(ts.x, ts.y)) || 'downtown'; };
  const settle = px => { const c = px.ch, s = px.seat; c.path = null; c.moving = false; if (s) { setXY(c, s.x, s.y); c.z = s.z; c.dir = D(s.dir); c.poseOpts = { seated: true }; c.pose = pick(px.r, ['sit', 'sit', 'phone', 'read', 'phone']); } else { c.dir = D(px.sd); c.pose = px.r() < .5 ? 'phone' : null; c.z = 0; } px.mode = 'stay'; px.pt = 6 + px.r() * 14; };
  const addPax = (r, door) => {
    const free = seats.filter(s => !s.by), spots = STAND.filter(q => !st.pax.some(o => o.spot === q)), seated = free.length && (r() < .72 || !spots.length); if (!seated && !spots.length) return null;
    const kid = r() < .14, spec = A.randomSpec(r, { district: district(), season: G.now().season, age: kid ? 'kid' : r() < .16 ? 'elder' : undefined }), ch = new Char(spec, 0, 0), px = { ch, r, seat: null, spot: null, mode: 'stay', pt: 8, sd: 1 };
    if (seated) { px.seat = pick(r, free); px.seat.by = px; } else { px.spot = pick(r, spots); px.sd = px.spot[2]; }
    const tx = px.seat ? px.seat.fx.x : OX + px.spot[0], ty = px.seat ? px.seat.fx.y : OY + px.spot[1];
    if (door) { setXY(ch, door.cx + (r() - .5) * .6, OY + .75); ch.alpha = 0; ch.speed = 2.6; px.mode = 'enter'; if (!walk(ch, tx, ty)) setXY(ch, tx, ty); }
    else { setXY(ch, tx, ty); settle(px); }
    px.it = { ent: ch, x: ch.x, y: ch.y, label: 'Passenger', h: 1.3, range: 1.6, visible: () => px.mode === 'stay', use: () => talk(px) };
    st.pax.push(px); sc.ents.push(ch); sc.interactables.push(px.it); return px;
  };
  const dropPax = px => { let i = st.pax.indexOf(px); if (i >= 0) st.pax.splice(i, 1); i = sc.ents.indexOf(px.ch); if (i >= 0) sc.ents.splice(i, 1); i = sc.interactables.indexOf(px.it); if (i >= 0) sc.interactables.splice(i, 1); if (px.seat && px.seat.by === px) px.seat.by = null; };
  const talk = px => { const c = px.ch; c.faceTo(G.player.x, G.player.y); if (G.social && G.social.talkToCitizen) { try { const q = G.social.talkToCitizen({ char: c, spec: c.spec, district: district(), mood: 'ok', kind: 'passenger' }); if (q && q.then) q.then(() => { if (px.seat) c.dir = D(px.seat.dir); }); return; } catch (e) { } } bubble(c, pick(px.r, ['Nice view from up here.', 'Is this Loop A or B?', 'I love the window seats.', 'Running late again...'])); };
  const swapPax = () => {
    const r = R0(), stay = st.pax.filter(p => p.mode === 'stay'), nOut = Math.min(stay.length, 1 + Math.floor(r() * 3));
    for (let i = 0; i < nOut; i++) { const px = stay.splice(Math.floor(r() * stay.length), 1)[0], c = px.ch, d = doors[Math.abs(doors[0].cx - cx(c)) < Math.abs(doors[1].cx - cx(c)) ? 0 : 1]; if (px.seat) { setXY(c, px.seat.fx.x, px.seat.fx.y); px.seat.by = null; px.seat = null; } px.spot = null; c.z = 0; c.pose = null; c.poseOpts = null; c.speed = 2.6; px.mode = 'leave'; if (!walk(c, d.cx, OY + .75)) px.mode = 'gone'; }
    const want = paxCount(), nIn = Math.max(0, Math.min(3, want - st.pax.length + nOut + (r() < .5 ? 1 : 0)));
    for (let i = 0; i < nIn; i++) addPax(rng(Math.floor(r() * 1e6) + 1), doors[Math.floor(r() * 2)]);
    for (let i = 0; i < Math.min(nIn, st.people.length - 1); i++) st.people.splice(Math.floor(r() * st.people.length), 1);
  };
  const genPeople = id => { const r = rng(id.length * 131 + Math.floor(G.state.t / 5)), n = 3 + Math.floor(r() * 4); st.people = []; st.peopleFor = id; for (let i = 0; i < n; i++) { const ch = new Char(A.randomSpec(r, { district: district(), season: G.now().season }), 0, 0); ch.dir = 1; ch.pose = r() < .4 ? 'phone' : null; st.people.push({ ch, x: 2 + r() * 22, y: .3 + r() * 1.9 }); } st.people.sort((a, b) => a.x + a.y - b.x - b.y); };

  /* ---- HUD ---- */
  const say = t => { st.cap = t; if (hud) hud.cap.textContent = t; };
  const openMap = () => { const R = G.rail, r = st.ride; if (!R || !r) return; { const m = modal({ title: 'Maple Bay Light Rail', cls: 'rail-win' }); m.body.append(R.diagram(st.ts && st.ts.dwell ? st.ts.at : st.ts ? st.ts.next.id : r.from, r.to), el('div.rail-note', { text: 'You are on ' + R.lines[r.dir].name + '. Getting off at ' + R.station(r.to).name + '.' })); } };
  const skip = () => {
    const R = G.rail, r = st.ride; if (!R || !r || st.skipping || st.done || st.leaving) return; const ts = R.trainState(r.dir, r.train); if (ts.dwell && ts.at === r.to) return;
    st.skipping = true; st.armed = true; st.hudT = 0; const f = G.fadeEl; G.modal++; if (f) f.classList.add('on');   /* QA13: skipping ahead takes you TO your stop: you get off when the doors open there (as if you had armed 'Get off at next stop') */
    setTimeout(() => { try { G.advance(R.timeTo(r.dir, r.train, r.to) + .9); st.scroll += 300; st.lastD = R.trainState(r.dir, r.train).d; } finally { G.modal--; st.skipping = false; setTimeout(() => f && f.classList.remove('on'), 80); } }, 280);
  };
  const mkHud = () => {
    if (hud) hud.root.remove(); const R = G.rail, r = st.ride, L = R.lines[r.dir];
    const t = el('span'), eta = el('i'), cap = el('div.rh-cap'), fill = el('i'), off = el('button.go', { text: 'Get off here', onclick: () => { const q = st.ts; if (q && q.dwell && st.door >= .5) getOff(); else if (!st.leaving && !st.done) { st.armed = !st.armed; st.hudT = 0; } } }), mp = el('button', { text: 'Route map', onclick: openMap }), sk = el('button', { text: 'Skip to my stop', onclick: skip });
    hud = { root: el('div.rail-hud', null, el('div.rh-top', null, el('b', { text: r.dir ? 'B' : 'A', style: { background: L.color } }), t, eta), cap, el('div.rh-bar', null, fill), el('div.rh-btns', null, off, mp, sk)), t, eta, cap, fill, off, sk }; root().append(hud.root);
  };
  // a save made on the train continues at the station the train last stopped at (title.js 'Continue' puts you at G.state.flags.lastDoor); the navigator then re-routes
  const saveDoor = id => { try { const f = G.state.flags || (G.state.flags = {}); f.lastDoor = id === 'central' ? 'door:central_station' : 'station:' + id; } catch (e) { } };
  const setText = t => { for (const ob of endObs) { ob.p = Object.assign({}, ob.p, { text: t }); ob._key = null; } };

  /* ---- frame ---- */
  sc.update = (dt, gm) => {
    const R = G.rail, r = st.ride, p = G.player; if (!R || !r) return;
    const ts = st.ts = R.trainState(r.dir, r.train), tot = R.LOOP_MIN; if (st.view === 'world') { if (axisOf(ts) !== tr) turn(); wv.step(dt, gm); } let dd = ts.d - st.lastD; if (dd < -50) dd = 0; if (dd > 60) dd = 60; st.scroll += Math.max(0, dd); st.lastD = ts.d;
    const key = ts.dwell ? ts.at : null;
    if (key !== st.lastAt) {
      const first = st.lastAt === undefined;
      if (key) { saveDoor(key); const nm = R.station(key).name; setText(nm.toUpperCase()); if (!first) { G.audio && G.audio.sfx && G.audio.sfx('train_chime'); say('This is ' + nm + (key === r.to ? '. This is your stop!' : '.')); st.swap = true; } else say('Boarding at ' + nm + ' - ' + R.lines[r.dir].name + '.'); if (st.peopleFor !== key) genPeople(key); }
      else { const nx = ts.next; setText(nx.st.name.toUpperCase()); say('Next stop: ' + nx.st.name + (nx.id === r.to ? '. Your stop is next - get ready.' : '.')); if (nx.id === r.to && !G.navArrow) toast('Next stop is yours: ' + nx.st.name); genPeople(nx.id); st.stay = false; }
      st.lastAt = key;
    }
    // doors
    const want = ts.dwell && ts.toDepart > .8 && (ts.sinceArr > .5 || st.door > .5) ? 1 : 0;
    if (want !== st.want) { st.want = want; G.audio && G.audio.sfx && G.audio.sfx('train_door'); }
    st.door = Math.max(0, Math.min(1, st.door + Math.sign(want - st.door) * dt * 1.8));
    if (st.swap && st.door > .9) { st.swap = false; swapPax(); }
    // platform + scenery theme
    const rem = ts.dwell ? 0 : ts.leg.L * (1 - ts.frac), gone = ts.dwell ? 0 : ts.leg.L * ts.frac, x0 = OX + LEN / 2 - 13;
    st.plat = ts.dwell ? { x0, name: ts.stop.st.name, people: st.people } : rem < 46 ? { x0: x0 - rem, name: ts.next.st.name, people: st.people } : gone < 46 ? { x0: x0 + gone, name: ts.leg.st.name, people: [] } : null;
    const th = THEME_OF[district()] || 'suburb'; if (!st.B && th !== st.A) { st.B = th; st.k = 0; } if (st.B) { st.k += dt / 1.6; if (st.k >= 1) { st.A = st.B; st.B = null; st.k = 0; } }
    // player: seat / leaving / auto-alight
    if (st.seat) { if (p.path || p.moving) stand(); else { st.sit += gm; if (st.sit >= 4) { st.sit -= 4; G.needs && G.needs.add && (G.needs.add('energy', 1), G.needs.add('fun', .6)); } } }
    // nav hook: no automatic alighting. At your stop the banner + red arrow (ui/navarrow.js) say so; the player taps "Get off here" / a door, or armed it beforehand.
    if (ts.dwell && st.door > .9 && !st.leaving && !st.done && !G.modal) { if (st.armed) getOff(); else if (ts.at === r.to && !st.stay) { st.stay = true; if (!G.navArrow) toast('This is your stop: ' + ts.stop.st.name); } }
    if (st.leaving) { const l = st.leaving; l.t += dt; if (Math.hypot(cx(p) - l.x, cy(p) - l.y) < .6 || l.t > 2.4 || !ts.dwell) { st.leaving = null; if (ts.dwell) { st.done = true; R.alight(l.at); } } }
    // passengers
    for (let i = st.pax.length - 1; i >= 0; i--) {
      const px = st.pax[i], c = px.ch;
      if (px.mode === 'stay') { c.t += dt; if ((px.pt -= dt) <= 0) { px.pt = 7 + px.r() * 15; if (px.seat) c.pose = pick(px.r, ['sit', 'phone', 'read', 'sit']); else c.pose = px.r() < .5 ? 'phone' : null; } }
      else if (px.mode === 'enter') { c.alpha = Math.min(1, (c.alpha || 0) + dt * 3); if (c.alpha >= 1) c.alpha = undefined; c.move(W, dt); if (!c.path) { c.alpha = undefined; settle(px); } }
      else if (px.mode === 'leave') { c.move(W, dt); if (!c.path || st.door < .2) px.mode = 'gone'; }
      else { c.alpha = (c.alpha === undefined ? 1 : c.alpha) - dt * 4; if (c.alpha <= 0) dropPax(px); }
    }
    for (const q of st.people) q.ch.t += dt;
    // camera sway + hud
    const k = ts.v / R.V; camT.x = p.x; camT.y = p.y; camT.z = p.z + (Math.sin(G.time * 2.3) * .025 + Math.sin(G.time * 7.1) * .012) * k; st.jit = Math.round(Math.sin(G.time * 11) * .7 * k + Math.sin(G.time * 3.7) * .6 * k);
    if (hud && (st.hudT -= dt) <= 0) {
      st.hudT = .2; const left = R.timeTo(r.dir, r.train, r.to), at = ts.dwell && ts.at === r.to;
      hud.t.textContent = ts.dwell ? 'At ' + ts.stop.st.name : 'Next: ' + ts.next.st.name; hud.eta.textContent = at ? 'your stop' : R.station(r.to).name + ' in ' + Math.max(1, Math.round(left)) + ' min';
      hud.fill.style.width = Math.round(100 * (at ? 1 : Math.max(0, Math.min(1, 1 - left / st.eta0)))) + '%'; hud.off.disabled = !!st.leaving || !!st.done; hud.off.textContent = ts.dwell && st.door > .5 ? 'Get off here' : st.armed ? 'Getting off next stop ✓' : 'Get off at next stop'; hud.sk.disabled = at || !!st.leaving;
    }
  };
  const aim = () => { const ts = st.ts, r = st.ride; return ts && r ? { x: ts.x, y: ts.y, ax: tr ? OY + DEP / 2 : OX + LEN / 2, ay: tr ? OX + LEN / 2 : OY + DEP / 2, dir: r.dir, train: r.train } : null; };   /* the middle of the car stands on the train's place in the city */
  /* the world view paints the city onto the canvas (under the car); false = it could not (then the parallax scenery is drawn instead, this frame) */
  const worldFrame = () => { try { const o = aim(); return (st.wok = !!o && wv.frame(o)); } catch (e) { if (!st.werr) { st.werr = true; console.warn('train view: ' + e.message); } return (st.wok = false); } };
  sc.env = t => { const o = ambient(t, G.state.weather); return { amb: mix('#ffffff', '#d6cde8', o.dark * .55), dark: .2 + o.dark * .7, bg: o.bg, night: o.night }; };
  sc.spawn = opts => { begin(opts); return tr ? { x: OY + .8, y: doors[0].cx, dir: 0 } : { x: doors[0].cx, y: OY + .8, dir: 1 }; };
  sc.onEnter = opts => {
    if (opts && opts.x !== undefined) begin(opts);   /* (placed by the caller: spawn was not asked) */
    const R = G.rail; st.ride = (opts && opts.ride) || (G.state.rail && G.state.rail.cur) || { dir: 0, train: 0, from: 'central', to: 'oldtown' }; const r = st.ride;
    for (const px of st.pax.slice()) dropPax(px); for (const s of seats) s.by = null;
    Object.assign(st, { lastAt: undefined, door: 0, want: 0, seat: null, leaving: null, done: false, swap: false, B: null, k: 0, stay: false, armed: false, skipping: false, people: [], peopleFor: '', hudT: 0, turning: false });
    if (!R) return; const ts = st.ts = R.trainState(r.dir, r.train); st.lastD = ts.d; if (ts.dwell) { st.door = 1; st.want = 1; } st.eta0 = Math.max(1, R.timeTo(r.dir, r.train, r.to)); st.A = THEME_OF[district()] || 'suburb';
    const rr = R0(), n = paxCount(); for (let i = 0; i < n; i++) addPax(rng(Math.floor(rr() * 1e6) + 1), null);
    if (!ts.dwell) genPeople(ts.next.id);
    if (G.state.rail) G.state.rail.cur = { dir: r.dir, train: r.train, from: r.from, to: r.to }; saveDoor(r.from);
    if (G.transit && !G.transit.ride && G.transit.beginRide) G.transit.beginRide({ kind: 'train', destination: r.to, from: r.from });
    for (const w of WW) for (const ob of w.objs) prebakeObj(ob, w === W ? 0 : 40);   /* both copies of the car are painted ahead: no hitch at the first corner */
    mkHud(); camT.x = G.player.x; camT.y = G.player.y; camT.z = 0; G.camTarget = camT; zoomFor(st.view); G.snapCam && G.snapCam(); if (st.view === 'world') { try { const o = aim(); if (o) wv.warm(o); } catch (e) { } }
  };
  sc.onExit = () => { if (hud) { hud.root.remove(); hud = null; } if (G.camTarget === camT) G.camTarget = null; const p = G.player; p.pose = null; p.zoff = 0; st.seat = null; wv.release(); zoomFor(null); };
  sc.ents.push(...doors);
  const info = () => ({ d: st.scroll, A: st.A, B: st.B, k: st.k, t: G.state.t, weather: G.state.weather, platform: st.plat });
  sc.drawBack = (ctx, cam) => { if (st.view === 'world' && G.scene === sc) { if (worldFrame()) return; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; } bg.draw(ctx, { x: cam.x, y: cam.y + (st.jit || 0) }, G.W, G.H, info()); };
  sc.drawFront = (ctx, cam) => { if (!(st.view === 'world' && st.wok)) bg.drawFront(ctx, { x: cam.x, y: cam.y + (st.jit || 0) }, G.W, G.H, info()); };
  /* ui/navarrow.js points at the nearest door through doors(): d.cx against the player's x, the arrow at (d.cx, d.y + .45). In the transposed car that door is handed over ready-made in those terms. */
  const navDoors = () => { if (!tr) return doors; const pc = cx(G.player), d = doors.reduce((a, b) => Math.abs(b.cx - pc) < Math.abs(a.cx - pc) ? b : a); return [{ cx: OY + .7, y: d.cx - .45, x: OY + .25, z: 0, along: d.cx }]; };
  /** switch the backdrop during a ride (and for the rides to come): 'world' | 'parallax' */
  const setView = v => { v = v === 'parallax' ? 'parallax' : 'world'; (G.state.settings || (G.state.settings = {})).trainView = v; st.view = v; if (v === 'parallax') setTr(0); else if (st.ts) setTr(axisOf(st.ts)); if (G.scene === sc) zoomFor(v); return v; };
  G.trainRide = { state: () => st, getOff, skip, sit, stand, passengers: () => st.pax, seats: () => seats, doors: navDoors, scene: sc, view: () => st.view, setView, orient: () => tr, worldView: wv };
  return sc;
}

export function init() {
  if (typeof document !== 'undefined') document.head.append(el('style', { text: CSS }));
  G.registerScene('train', () => makeScene());
  G.underlays.push((ctx, cam) => { const s = G.scene; if (s && s.drawBack) s.drawBack(ctx, cam); });
  G.overlays.push((ctx, cam) => { const s = G.scene; if (s && s.drawFront) s.drawFront(ctx, cam); });
}
