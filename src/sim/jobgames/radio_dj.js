// radio_dj.js — the RADIO HOST as its own little game (docs/JOBS_OVERHAUL.md; owner msg 287). The live show is the whole job.
//
// DESIGN. The fantasy: Bay Radio 98.6 after nine. The red light is on, bakers and nurses and Cab 22 and the lighthouse are listening, and Hattie is down the corridor
// with a soldering iron: "Three seconds is a pause. Four is a funeral." Every station game is a piece of the SAME running show and carries the same strip across its
// top: the ON AIR lamp, the studio clock, and the DEAD AIR this show has had so far (it adds up across the whole shift). The core loop is a SET: CUE the next record
// before the one on the air runs out (the right sleeve, the right track, START on the last beat), then HIT THE POST (start your link so that it ends just before
// the singing). Around it: pull the next hour off the shelf (the energy the card asks for, no artist twice) and read the weather Silas phoned in from the Gull Point
// Light (the real forecast of the game world). Over a shift: the handover from Sunny, the ten o'clock hour, THE REQUEST HOUR, after midnight (line three, and
// somebody who does not speak), sign-off. Tier 2 (Overnight Host): you take the callers and pick the dedication (tempo and mood, read from what they say), and you
// ride the fader through loud and quiet. Tier 3 (Evening Host) is RESPONSIBILITY: saving the air when something breaks (four seconds to choose) and programming
// the hour on the clock wheel. The thing people remember: the last three seconds of a record with the next one not cued.
//
// GAMES (id, tier): cue 1 (sleeve, track, START on the run-out), post 1 (one tap starts your line: make it end at the vocal), pull 1 (fill the hour card from the
// shelf), weather 1 (finish each line of the bulletin from the card), fader 2 (set the fader notch as the song gets loud and quiet), caller 2 (the record that fits
// the caller), save 3 (the right recovery, fast), wheel 3 (paint the clock wheel from Hattie's memo).
// THE SET PIECE: `onAir` (a `run` step, noted 'show'): a set = cue -> post -> fader (tier 2+); the request hour (tier 2+) = caller at the phone -> cue -> post.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { shell, say, frame, hhmm, walkToStation, closing } from './_station_agent_kit.js';

const JOB = 'radio_dj', AMBER = '#ffd84a';
const REC = ['HARBOR LIGHTS', 'CAB 22 SHUFFLE', 'LANTERN ROW WALTZ', 'GULL POINT BLUES', 'MAPLE MOON', 'THE LAST FERRY', 'BAKERS AT DAWN', 'FOG ON THE BAY', 'SYCAMORE SWING', 'PIER SEVEN STOMP', 'A CELLO, SOMEWHERE', 'NINE TO ONE', 'ORPHEUM NIGHTS', 'HILLCREST HOP'];
const SLV = ['#d8342e', '#3b82d6', '#3fae5a', '#a66bea', '#f28a30', '#2f9c95', '#e0527a', '#8a8f99'];
/* the dead air of this show so far: one number per shift, shown on every game */
const AIR = { key: null, dead: 0 };
const air = ctx => { const k = ctx.shift && ctx.shift.in ? ctx.shift.in : 'demo'; if (AIR.key !== k) { AIR.key = k; AIR.dead = 0; } return AIR; };
function airBar(g, ctx, live = 0) { const a = air(ctx); let m = 21 * 60; try { m = G.now().hf * 60; } catch (e) { /* default */ } K.R(g, 0, 4, 180, 10, '#24212c'); K.disc(g, 7, 9, 3, Math.floor(performance.now() / 500) % 2 ? '#ff5a4a' : '#a82a22'); K.text(g, 'ON AIR', 13, 7, '#ff8a7a'); K.text(g, hhmm(m), 90, 7, AMBER, { align: 'c' });
  const d = a.dead + live; K.text(g, 'DEAD AIR ' + d.toFixed(1) + ' S', 176, 7, d + .001 >= 4 ? '#ff5a4a' : live > 0 ? AMBER : '#8fe08a', { align: 'r' }); }
function disc(g, x, y, r, col, spin) { K.disc(g, x, y, r, K.INK); K.disc(g, x, y, r - 1, '#3a3644'); K.ring(g, x, y, r - 4, '#4a4856'); K.ring(g, x, y, r - 8, '#4a4856'); K.disc(g, x, y, 6, col); K.disc(g, x, y, 1, K.INK); K.R(g, x + Math.cos(spin) * 4, y + Math.sin(spin) * 4, 2, 2, '#ffffff'); }

/* ---------------------------------------------------------------- 1. cue the next record ---------------------------------------------------------------- */
function cueGame(E, ctx) {
  const SL = [[4, 84, 56, 22], [62, 84, 56, 22], [120, 84, 56, 22]], ST = [40, 84, 100, 22];
  E.cap('The record on the air is running out. Find the next sleeve, set the track, and press START on the last beat.');
  return shell(E, { n: 1, secs: 30, pause: 1.2,
    start() { const t = K.sample(REC, 4), track = K.irnd(1, 3); return { now: t[0], opts: K.shuffle([t[1], t[2], t[3]]), next: t[1], track, col: K.sample(SLV, 3), stage: 0, e1: 0, e2: 0, end: 11.5 - 3 * E.d + Math.random() * 2, dead: 0 }; },
    tick(dt, S) { const r = S.r; if (S.e > r.end) { r.dead += dt; if (r.dead >= 4) { air(ctx).dead += 4; E.cap('Four seconds. Hattie starts the deck herself, through the wall, somehow.'); S.end(.05); } } },
    draw(g, S) {
      const r = S.r, left = r.end - S.e; K.R(g, 0, 0, 180, 110, '#5a4a3a'); airBar(g, ctx, r.dead); disc(g, 30, 48, 22, '#f2c230', left > 0 ? S.e * 4 : 0); K.line(g, 54, 26, 30 + K.clamp(1 - left / r.end) * 14 + 6, 46, '#b8bcc0', 2);
      disc(g, 150, 48, 22, r.stage > 0 ? '#3b82d6' : '#4a4856', 0); if (r.stage < 1) K.text(g, 'EMPTY', 150, 46, '#b8bcc0', { align: 'c' }); else if (r.stage > 1) K.line(g, 174, 26, 162, 44, '#b8bcc0', 2);
      K.card(g, 58, 18, 64, 60); K.text(g, 'ON THE AIR', 90, 21, '#8a8272', { align: 'c' }); K.wrap(r.now, 15).slice(0, 2).forEach((l, i) => K.text(g, l, 90, 28 + i * 6, K.INK, { align: 'c' })); K.text(g, left > 0 ? 'ENDS IN ' + left.toFixed(1) : 'IT HAS ENDED', 90, 42, left < 3 ? '#8f1f1b' : K.INK, { align: 'c' });
      K.R(g, 60, 48, 60, 1, '#b8ad92'); K.text(g, 'NEXT UP', 90, 50, '#8a8272', { align: 'c' }); K.wrap(r.next, 15).slice(0, 2).forEach((l, i) => K.text(g, l, 90, 57 + i * 6, '#234f8a', { align: 'c' })); K.text(g, 'SIDE A, TRACK ' + r.track, 90, 70, '#234f8a', { align: 'c' });
      if (r.stage === 0) r.opts.forEach((t, j) => { const q = SL[j]; K.box(g, q[0], q[1], q[2], q[3], r.col[j]); K.R(g, q[0] + 2, q[1] + 2, q[2] - 4, q[3] - 4, '#fff4dc'); K.wrap(t, 13).slice(0, 2).forEach((l, i) => K.text(g, l, q[0] + 28, q[1] + 5 + i * 7, K.INK, { align: 'c' })); });
      else if (r.stage === 1) [1, 2, 3].forEach(k => K.btn(g, SL[k - 1], 'TRACK ' + k)); else K.btn(g, ST, left < 1.3 ? 'START!' : 'START', { col: left < 1.3 ? '#bfe8a8' : '#f2d470' });
    },
    down(x, y, S) { const r = S.r;
      if (r.stage < 2) { const j = SL.findIndex(q => K.hit(q, x, y, 1)); if (j < 0) return; const ok = r.stage === 0 ? r.opts[j] === r.next : j + 1 === r.track; if (ok) { r.stage++; K.spark(S.parts, x, y, K.GOLD, 3); } else { r['e' + (r.stage + 1)]++; S.buzz(); E.cap(r.stage ? 'Wrong track: that is the B-side joke song.' : 'Wrong sleeve. Read the card: NEXT UP.'); } return; }
      if (!K.hit(ST, x, y, 2)) return; const left = r.end - S.e, sq = left > 1.6 ? .35 : left >= 0 ? 1 : Math.max(.1, 1 - r.dead / 3); if (left > 1.6) E.cap('Too soon: you cut the last chorus off. Cab 22 was singing along.'); else if (left < 0) E.cap(r.dead.toFixed(1) + ' seconds of nothing. Hattie: "That was a pause. Just."'); else E.cap('Clean. Nobody at home knows how close that was.');
      air(ctx).dead += Math.max(0, r.dead); S.t = Math.max(S.t, S.secs * .31); S.end(.25 * (r.e1 ? .3 : 1) + .2 * (r.e2 ? .3 : 1) + .55 * sq, 90, 95); },
    want(S) { const r = S.r; if (r.stage === 0) { const q = SL[r.opts.indexOf(r.next)]; return { type: 'tap', x: q[0] + 28, y: 95, ready: true }; } if (r.stage === 1) return { type: 'tap', x: SL[r.track - 1][0] + 28, y: 95, ready: true }; return r.end - S.e < .75 ? { type: 'tap', x: 90, y: 95, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 2. hit the post ---------------------------------------------------------------- */
const LINKS = ['THAT WAS FOR THE BAKERS. THIS IS BAY RADIO.', 'NINETY-EIGHT POINT SIX, AND IT IS LATE.', 'GOOD EVENING, GULL POINT. THIS ONE IS YOURS.', 'CAB 22, WINDOW DOWN. HERE IT COMES.', 'FOR EVERYONE STILL UP: YOU ARE NOT ALONE.', 'HATTIE SAYS HELLO. SHE DID NOT. HERE IS A RECORD.', 'THE KETTLE IS ON AT BAY RADIO.', 'NIGHT SHIFT, THIS IS YOUR SONG.'];
function postGame(E, ctx) {
  const two = ctx.tier >= 2, X0 = 10, PX = 17, BT = [[8, 84, 78, 22], [94, 84, 78, 22]], d0 = ctx.data || {};
  E.cap(two ? 'One tap starts your line. Start after the horn stab, and end just before the VOCAL. Pick the line that fits.' : 'One tap starts your line. Time it so the line ends just before the VOCAL flag.');
  return shell(E, { n: 3, secs: 12, pause: .9,
    start(i) { const tv = 5.2 + Math.random() * 3, ls = 2.2 + Math.random() * .8, ll = ls + 1.3 + Math.random() * .8, fitLong = two && Math.random() < .5, stab = two ? [0, 0] : null; if (two) { const a = fitLong ? tv - ll - .5 - Math.random() * .6 : tv - ls - .5 - Math.random() * .5; stab[0] = Math.max(.3, a - .9); stab[1] = Math.max(1.2, a); }
      return { tv, L: [ls, ll], stab, t0: -1, k: -1, text: i === 0 && d0.text ? d0.text : K.pick(LINKS), fin: false }; },
    tick(dt, S) { const r = S.r; if (r.fin) return; if (r.t0 >= 0 && S.e >= r.t0 + r.L[r.k]) { r.fin = true; const gap = r.tv - (r.t0 + r.L[r.k]), hit = r.stab && r.t0 < r.stab[1] - .05; E.cap(hit ? 'You talked over the horns. Hattie winces through the wall.' : gap >= 0 && gap <= .6 ? 'Right on the post.' : gap < 0 ? 'You stepped on the singer.' : 'A gap before the vocal: ' + gap.toFixed(1) + ' seconds of you not talking.');
        S.t = Math.max(S.t, S.secs * .31); S.end((gap < -.6 ? .1 : gap < 0 ? .3 : gap <= .6 ? 1 : gap <= 1.3 ? .75 : gap <= 2.5 ? .5 : .3) * (hit ? .5 : 1), X0 + r.tv * PX, 40); } else if (r.t0 < 0 && S.e > r.tv + .4) { r.fin = true; E.cap('The singer started without you.'); S.end(0); } },
    draw(g, S) {
      const r = S.r, px = X0 + Math.min(S.e, 9.6) * PX; K.R(g, 0, 0, 180, 110, '#3a3644'); airBar(g, ctx); K.R(g, X0, 30, 164, 26, '#24212c');
      for (let x = 0; x < 164; x += 3) { const t = x / PX, h = t > r.tv ? 8 + Math.abs(Math.sin(x * .7)) * 10 : 3 + Math.abs(Math.sin(x * .4)) * 5 + (r.stab && t >= r.stab[0] && t <= r.stab[1] ? 9 : 0); K.R(g, X0 + x, 43 - h / 2, 2, h, t > r.tv ? '#e0527a' : r.stab && t >= r.stab[0] && t <= r.stab[1] ? '#f28a30' : '#5fb84f'); }
      const vx = X0 + r.tv * PX; K.R(g, vx, 28, 1, 30, AMBER); K.text(g, 'VOCAL', Math.min(vx + 2, 150), 31, AMBER, { bg: '#24212c' }); if (r.stab) K.text(g, 'HORNS', X0 + r.stab[0] * PX, 59, '#f28a30');
      K.R(g, px, 28, 1, 30, '#ffffff'); [0, 1].forEach(k => { if (k && !two) return; const y = 66 + k * 7, on = r.k === k, x0 = on ? X0 + r.t0 * PX : px; K.R(g, x0, y, r.L[k] * PX, 5, on ? '#8fb4f0' : r.t0 >= 0 ? '#4a4856' : k ? '#6a8ab8' : '#8fb4f0'); if (on) K.R(g, x0, y, Math.min(r.L[k], S.e - r.t0) * PX, 5, '#ffffff'); });
      K.wrap(r.text, 34).slice(0, 2).forEach((l, i) => K.text(g, l, 90, 16 + i * 7, '#dfe9f2', { align: 'c' })); K.btn(g, two ? BT[0] : [40, 84, 100, 22], two ? 'SHORT LINE' : 'TALK', { dim: r.t0 >= 0, col: '#bfe8a8' }); if (two) K.btn(g, BT[1], 'LONG LINE', { dim: r.t0 >= 0, col: '#8fb4f0' });
    },
    down(x, y, S) { const r = S.r; if (r.t0 >= 0) return; const k = two ? BT.findIndex(q => K.hit(q, x, y, 1)) : K.hit([40, 84, 100, 22], x, y, 2) ? 0 : -1; if (k < 0) return; r.k = k; r.t0 = S.e; },
    want(S) { const r = S.r; if (r.t0 >= 0) return { ready: false }; const k = two && r.stab && r.tv - r.stab[1] >= r.L[1] + .3 ? 1 : 0, lead = r.tv - r.L[k] - S.e; if (lead > .42 || lead < .12) return { ready: false }; return { type: 'tap', x: two ? BT[k][0] + 39 : 90, y: 95, ready: true }; } });
}

/* ---------------------------------------------------------------- 3. pull the next hour ---------------------------------------------------------------- */
const ART = ['GULLS', 'OPAL', 'DOCK 5', 'MARROW', 'KETTLES'], ARTC = ['#d8342e', '#3b82d6', '#3fae5a', '#a66bea', '#f28a30'];
function pullGame(E, ctx) {
  const N = ctx.tier >= 3 ? 5 : 4, rect = j => [4 + (j % 4) * 43, 56 + Math.floor(j / 4) * 27, 41, 25], srect = k => [4 + k * (172 / N), 26, 172 / N - 2, 24];
  E.cap('Fill the hour card left to right: each slot wants that many dots of energy, and no artist plays twice. Tap a filled slot to take it back.');
  return shell(E, { n: 1, secs: 34, pause: 1.1,
    start() { const need = Array.from({ length: N }, (_, i) => K.clamp(2 + Math.round(Math.sin(i / (N - 1) * Math.PI) * 2) + K.irnd(-1, 1), 1, 5)), arts = K.shuffle([0, 1, 2, 3, 4]), sol = need.map((e, i) => ({ e, a: arts[i % 5], t: '' , sol: i })), dec = [];
      while (sol.length + dec.length < 8) { const trap = dec.length < 2, i = K.irnd(0, N - 1); dec.push(trap ? { e: need[i], a: sol[(i + 1) % N].a } : { e: K.clamp(need[i] + K.pick([-2, 2, -1, 3]), 1, 5), a: K.irnd(0, 4) }); }
      const names = K.sample(REC, 8), recs = K.shuffle([...sol, ...dec]).map((r, i) => Object.assign(r, { t: names[i], at: -1 })); return { need, recs, k: 0, err: 0 }; },
    timeout(S) { const r = S.r; S.end(.3 * r.recs.filter(q => q.at >= 0).length / N - .01); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#6a4028'); airBar(g, ctx); K.text(g, 'THE HOUR CARD', 4, 18, '#f4e9cf');
      r.need.forEach((e, k) => { const q = srect(k), rec = r.recs.find(x => x.at === k); K.box(g, q[0], q[1], q[2], q[3], rec ? ARTC[rec.a] : k === r.k ? '#fff0b8' : '#f4e9cf'); for (let i = 0; i < e; i++) K.R(g, q[0] + 3 + i * 5, q[1] + 3, 3, 3, K.INK); if (rec) K.text(g, ART[rec.a].slice(0, Math.floor(q[2] / 4) - 1), q[0] + 3, q[1] + 14, '#ffffff'); else K.text(g, e + ' DOTS', q[0] + 3, q[1] + 14, '#8a8272'); });
      r.recs.forEach((rec, j) => { if (rec.at >= 0) return; const q = rect(j); K.box(g, q[0], q[1], q[2], q[3], rec.bad > 0 ? '#f8b0a8' : '#fff4dc'); K.R(g, q[0] + 1, q[1] + 1, 4, q[3] - 2, ARTC[rec.a]); for (let i = 0; i < rec.e; i++) K.R(g, q[0] + 8 + i * 5, q[1] + 3, 3, 3, K.INK); K.text(g, ART[rec.a], q[0] + 8, q[1] + 12, ARTC[rec.a]); });
    },
    tick(dt, S) { for (const q of S.r.recs) if (q.bad > 0) q.bad -= dt; },
    down(x, y, S) { const r = S.r, k = r.need.findIndex((_, i) => K.hit(srect(i), x, y)); if (k >= 0) { const rec = r.recs.find(q => q.at === k); if (rec && k === r.k - 1) { rec.at = -1; r.k--; } return; }
      const j = r.recs.findIndex((q, i) => q.at < 0 && K.hit(rect(i), x, y)); if (j < 0 || r.k >= N) return; const rec = r.recs[j];
      if (rec.e !== r.need[r.k]) { r.err++; rec.bad = .35; S.buzz(); E.cap('That slot wants ' + r.need[r.k] + ' dots of energy. Count the dots.'); return; } if (r.recs.some(q => q.at >= 0 && q.a === rec.a)) { r.err++; rec.bad = .35; S.buzz(); E.cap(ART[rec.a] + ' twice in one hour. Hattie would hear it from the corridor.'); return; }
      rec.at = r.k++; K.spark(S.parts, x, y, K.GOLD, 3); if (r.k >= N) return S.end(Math.max(.2, 1 - .2 * r.err), 90, 38); if (!r.recs.some(q => q.at < 0 && q.e === r.need[r.k] && !r.recs.some(z => z.at >= 0 && z.a === q.a))) E.cap('Nothing left fits the next slot. Tap the last slot to take that record back.'); },
    want(S) { const r = S.r, wrong = r.recs.find(q => q.at >= 0 && q.sol !== q.at); if (wrong) { if (wrong.at !== r.k - 1) return { ready: false }; const q = srect(wrong.at); return { type: 'tap', x: q[0] + 10, y: q[1] + 12, ready: true }; } const j = r.recs.findIndex(q => q.sol === r.k && q.at < 0); if (j < 0) return { ready: false }; const q = rect(j); return { type: 'tap', x: q[0] + 20, y: q[1] + 12, ready: true }; } });
}

/* ---------------------------------------------------------------- 4. the weather, from the Gull Point Light ---------------------------------------------------------------- */
const SKY = { clear: ['CLEAR', 'CLEAR AND STILL'], rain: ['RAIN', 'RAINING'], storm: ['STORM', 'BLOWING A STORM'], fog: ['FOG', 'THICK WITH FOG'], snow: ['SNOW', 'SNOWING'], cloudy: ['CLOUD', 'CLOUDED OVER'], overcast: ['CLOUD', 'CLOUDED OVER'] }, DIRS = [['N', 'THE NORTH'], ['NE', 'THE NORTHEAST'], ['E', 'THE EAST'], ['S', 'THE SOUTH'], ['SW', 'THE SOUTHWEST'], ['W', 'THE WEST']];
const FERRY = [['RUNNING', 'RUNNING ON TIME'], ['HELD IN PORT', 'NOT SAILING'], ['ONE BOAT ONLY', 'ON A SINGLE BOAT']], ROADS = [['BAY BRIDGE SLOW', 'SLOW ON THE BAY BRIDGE'], ['ALL CLEAR', 'CLEAR ALL OVER TOWN'], ['LANTERN ROW SHUT', 'CLOSED ON LANTERN ROW'], ['HILL ROAD ICY', 'ICY ON THE HILL ROAD']];
function weatherGame(E, ctx) {
  let wx = { kind: 'clear', tempF: 58 }; try { const c = G.weather.current(); wx = { kind: SKY[c.kind] ? c.kind : /rain|drizzle/.test(c.kind) ? 'rain' : /storm|thunder/.test(c.kind) ? 'storm' : /fog|mist/.test(c.kind) ? 'fog' : /snow/.test(c.kind) ? 'snow' : /cloud|overcast/.test(c.kind) ? 'cloudy' : 'clear', tempF: Math.round(c.tempF || 58) }; } catch (e) { /* default */ }
  const dir = K.pick(DIRS), wind = K.irnd(4, 24), ferry = /storm|fog/.test(wx.kind) ? FERRY[1] : K.pick(FERRY), road = wx.kind === 'snow' ? ROADS[3] : K.pick(ROADS.slice(0, 3)), skyK = Object.keys(SKY).filter(k => k !== 'overcast'), orect = j => [6, 60 + j * 16, 168, 14];
  const lines = [['IT IS ___ OVER THE BAY TONIGHT.', SKY[wx.kind][1], K.sample(skyK.filter(k => SKY[k][0] !== SKY[wx.kind][0]), 2).map(k => SKY[k][1])], ['___ DEGREES ON THE PIER.', String(wx.tempF), [String(wx.tempF + K.pick([-9, 7, 12])), String(wind)]], ['THE WIND IS OUT OF ___, AT ' + wind + '.', dir[1], K.sample(DIRS.filter(q => q !== dir), 2).map(q => q[1])],
    ['THE FERRY IS ___.', ferry[1], FERRY.filter(q => q !== ferry).map(q => q[1])], ...(ctx.tier >= 2 ? [['ROADS: ___.', road[1], K.sample(ROADS.filter(q => q !== road), 2).map(q => q[1])]] : [])];
  const use = ctx.tier >= 2 ? K.shuffle(lines).slice(0, 4) : lines;
  E.cap('Silas has phoned it in from the Gull Point Light. Finish each line from the card. Do not leave a silence.');
  return shell(E, { n: use.length, secs: 7.5 - 2 * E.d, pause: .6,
    start(i) { const L = use[i]; return { L, opts: K.shuffle([L[1], ...L[2]]), pick: -1 }; },
    timeout(S) { air(ctx).dead += 2; E.cap('Silence. Two seconds of it went out to the whole bay.'); S.end(0); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#3a3644'); airBar(g, ctx); K.card(g, 4, 17, 172, 26); K.text(g, 'SKY ' + SKY[wx.kind][0], 8, 20, K.INK); K.text(g, 'TEMP ' + wx.tempF + ' F', 92, 20, K.INK); K.text(g, 'WIND ' + dir[0] + ' ' + wind, 8, 28, K.INK); K.text(g, 'FERRY ' + ferry[0], 92, 28, K.INK); if (ctx.tier >= 2) K.text(g, 'ROADS ' + road[0], 8, 36, K.INK); else K.text(g, 'SILAS, 22:05', 8, 36, '#8a8272');
      K.text(g, r.L[0], 90, 49, '#ffffff', { align: 'c' }); r.opts.forEach((t, j) => { const q = orect(j); K.btn(g, q, t, { on: r.pick === j }); if (S.wait > 0 && t === r.L[1]) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, j = r.opts.findIndex((_, i) => K.hit(orect(i), x, y)); if (j < 0) return; r.pick = j; const ok = r.opts[j] === r.L[1]; if (!ok) E.cap('That is not what the card says. Somewhere a lighthouse keeper sighs.'); S.end(ok ? 1 : 0, x, y); },
    want(S) { const q = orect(S.r.opts.indexOf(S.r.L[1])); return { type: 'tap', x: 90, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- 5. ride the fader ---------------------------------------------------------------- */
function faderGame(E, ctx) {
  const SEC = 2.6 - .7 * E.d, NS = 6, nrect = k => [146, 84 - (k - 1) * 15, 28, 14], NAMES = ['', 'WHISPER', 'QUIET', 'EVEN', 'LOUD', 'BRASS!'];
  E.cap('The song gets loud and quiet. Tap the fader notch that keeps the needle in the green. The strip shows what is coming.');
  return shell(E, { n: 1, secs: SEC * NS + .4, pause: 1,
    start() { const L = []; let last = 3; for (let i = 0; i < NS; i++) { let v; do { v = K.irnd(1, 5); } while (v === last || (v === 3 && i !== 4)); L.push(v); last = v; } return { L, f: 3, good: 0, grace: 0 }; },
    tick(dt, S) { const r = S.r, i = Math.min(NS - 1, Math.floor(S.e / SEC)), since = S.e - i * SEC; if (r.L[i] + r.f === 6 || since < .45) r.good += dt; },
    timeout(S) { const r = S.r, q = K.clamp((r.good / (SEC * NS) - .25) / .7); S.t = S.secs; S.end(q - .001, 60, 50); },
    draw(g, S) {
      const r = S.r, i = Math.min(NS - 1, Math.floor(S.e / SEC)), out = r.L[i] + r.f; K.R(g, 0, 0, 180, 110, '#3a3644'); airBar(g, ctx);
      K.box(g, 6, 18, 132, 44, '#f4e9cf'); for (let v = 2; v <= 10; v++) { const a = Math.PI * (1 - (v - 2) / 8); K.R(g, 72 + Math.cos(a) * 34, 58 - Math.sin(a) * 34, 3, 3, v === 6 ? K.GOOD : v > 6 ? K.BAD : '#8a8272'); } const a = Math.PI * (1 - (out - 2 + Math.sin(S.e * 20) * .08) / 8); K.line(g, 72, 58, 72 + Math.cos(a) * 30, 58 - Math.sin(a) * 30, K.INK, 1); K.text(g, out === 6 ? 'SWEET' : out > 6 ? 'TOO HOT' : 'TOO QUIET', 72, 22, out === 6 ? '#2f7a2a' : '#8f1f1b', { align: 'c' });
      K.R(g, 6, 68, 132, 38, '#24212c'); r.L.forEach((v, k) => { const x = 8 + (k * SEC - S.e) * 26 + 30; if (x > 132 || x + SEC * 26 < 8) return; const x0 = Math.max(8, x), w = Math.min(136, x + SEC * 26 - 1) - x0; K.R(g, x0, 104 - v * 6, w, v * 6, k === i ? '#5fb84f' : '#3f6a52'); if (w > 30) K.text(g, NAMES[v], x0 + 2, 98 - v * 6, '#dfe9f2'); }); K.R(g, 38, 68, 1, 38, '#ffffff');
      K.R(g, 158, 22, 4, 78, K.INK); for (let k = 1; k <= 5; k++) { const q = nrect(k); K.R(g, q[0] + 2, q[1] + 6, 8, 1, '#b8bcc0'); K.text(g, String(k), q[0] + 22, q[1] + 4, '#b8bcc0'); if (k === r.f) K.box(g, q[0] + 6, q[1] + 1, 16, 12, '#f2c230'); }
    },
    down(x, y, S) { const k = [1, 2, 3, 4, 5].find(i => K.hit(nrect(i), x, y, 1)); if (k) S.r.f = k; }, move(x, y, S) { const k = [1, 2, 3, 4, 5].find(i => K.hit(nrect(i), x, y, 1)); if (k) S.r.f = k; },
    want(S) { const r = S.r, i = Math.min(NS - 1, Math.floor(S.e / SEC)), need = 6 - r.L[i]; if (need === r.f) return { ready: false }; const q = nrect(need); return { type: 'tap', x: q[0] + 14, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- 6. a line is lit ---------------------------------------------------------------- */
const ASK = [['SOMETHING FOR THE NIGHT SHIFT AT THE BAKERY. WAKE US UP, MAKE US GRIN.', 'QUICK', 'BRIGHT'], ['MY HUSBAND SAYS YOU NEVER PLAY THE GENTLE OLD ONES. THE COZY ONES.', 'SLOW', 'WARM'], ['CAB 22. I AM HALF ASLEEP. A BEAT, AND SOMETHING SUNNY.', 'QUICK', 'BRIGHT'],
  ['SHE LEFT ON THE LAST FERRY. PLAY ME SOMETHING SLOW AND SAD.', 'SLOW', 'BLUE'], ['NURSES\' STATION, WARD TWO. SOMETHING FAST BUT KIND. A HUG WITH LEGS.', 'QUICK', 'WARM'], ['THE LIGHT IS TURNING AND THE SEA IS FLAT. SOMETHING UNHURRIED AND KIND.', 'SLOW', 'WARM'],
  ['I AM PAINTING A KITCHEN AT MIDNIGHT. FAST, AND A BIT HEARTBROKEN.', 'QUICK', 'BLUE'], ['IT IS OUR ANNIVERSARY. A SLOW ONE, AND MAKE IT SPARKLE.', 'SLOW', 'BRIGHT'], ['MY CAT DIED TUESDAY. NOTHING FAST. LET ME BE SAD A MINUTE.', 'SLOW', 'BLUE'], ['DOCK SHIFT STARTS AT FOUR. GET MY FEET MOVING, AND CHEER ME UP.', 'QUICK', 'BRIGHT']];
function callerGame(E, ctx) {
  const d0 = ctx.data || {}, srect = j => [4 + (j % 2) * 88, 44 + Math.floor(j / 2) * 34, 84, 31], HUSH = [30, 116, 120, 18], MC = { WARM: '#f28a30', BRIGHT: '#f2c230', BLUE: '#3b82d6' }; let last = -1;
  E.cap('Listen to what they ask for: fast or slow, and how it should feel. Tap the record that fits both.');
  return shell(E, { n: 3, secs: 12 - 3 * E.d,
    start(i) { const noor = (d0.noor && i === 0) || (!d0.noor && i === 1 && Math.random() < .3); let a; do { a = K.irnd(0, ASK.length - 1); } while (a === last); last = a; const A = ASK[a], combos = K.shuffle([['SLOW', 'WARM'], ['SLOW', 'BRIGHT'], ['SLOW', 'BLUE'], ['QUICK', 'WARM'], ['QUICK', 'BRIGHT'], ['QUICK', 'BLUE']].filter(c => c[0] !== A[1] || c[1] !== A[2])), names = K.sample(REC, 4);
      const sl = K.shuffle([[A[1], A[2]], [A[1], combos.find(c => c[0] === A[1])[1]], [combos.find(c => c[1] === A[2])[0], A[2]], combos.find(c => c[0] !== A[1] && c[1] !== A[2])]).map((c, j) => ({ t: c[0], m: c[1], name: names[j] }));
      return { noor, text: noor ? '(LINE THREE. NOBODY SPEAKS. SOMEWHERE IN THE ROOM, A CELLO.)' : A[0], ans: noor ? 4 : sl.findIndex(s => s.t === A[1] && s.m === A[2]), sl, seed: noor ? 3333 : K.irnd(1, 9000), pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 160, '#3a3644'); airBar(g, ctx); say(g, r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0, r.text, 4, 17, 172);
      r.sl.forEach((s, j) => { const q = srect(j); K.box(g, q[0], q[1], q[2], q[3], '#fff4dc'); K.R(g, q[0] + 1, q[1] + 1, 6, q[3] - 2, MC[s.m]); K.text(g, s.name.slice(0, 18), q[0] + 10, q[1] + 4, K.INK); K.text(g, s.t, q[0] + 10, q[1] + 13, s.t === 'QUICK' ? '#8f1f1b' : '#234f8a'); K.text(g, s.m, q[0] + 10, q[1] + 21, MC[s.m] === '#f2c230' ? '#a8811a' : MC[s.m]); if (S.wait > 0 && j === r.ans) frame(g, q, K.GOOD); else if (S.wait > 0 && j === r.pick) frame(g, q, K.BAD); });
      K.btn(g, HUSH, 'SAY NOTHING. LET IT PLAY.', { on: r.pick === 4, col: '#dfe9f2' }); if (S.wait > 0 && r.ans === 4) frame(g, HUSH, K.GOOD); K.text(g, 'LINES LIT: ' + (3 - S.i), 90, 144, '#8fe08a', { align: 'c' });
    },
    down(x, y, S) { const r = S.r; let k = r.sl.findIndex((_, i) => K.hit(srect(i), x, y)); if (k < 0 && K.hit(HUSH, x, y, 1)) k = 4; if (k < 0) return; r.pick = k; if (k !== r.ans) E.cap(r.noor ? 'She hangs up. The cello stops. Hattie says nothing, loudly.' : k === 4 ? 'They were waiting for a record. Silence is for line three.' : 'Not quite what they asked for. They are polite about it.'); else if (r.noor) E.cap('Eleven bars of cello go out over the bay. The lighthouse hears them.'); S.end(k === r.ans ? 1 : 0, x, y); },
    want(S) { const r = S.r; if (r.ans === 4) return { type: 'tap', x: 90, y: 125, ready: true }; const q = srect(r.ans); return { type: 'tap', x: q[0] + 42, y: q[1] + 15, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. save the air ---------------------------------------------------------------- */
const FIX = ['OTHER DECK', 'JINGLE CART', 'DUMP BUTTON', 'EMERGENCY TAPE'], BROKE = [['THE RECORD IS SKIPPING. SKIPPING. SKIPPING.', 0], ['THE NEEDLE HAS JUMPED CLEAN OFF.', 0], ['YOUR MICROPHONE HAS GONE DEAD.', 1], ['YOU HAVE LOST YOUR PLACE IN THE SCRIPT.', 1], ['THE CALLER JUST SAID A WORD.', 2], ['THE CALLER IS SELLING CARPETS.', 2], ['BOTH DECKS HAVE STOPPED TURNING.', 3], ['THE LIGHTS DIP. THE POWER IS GOING.', 3]];
function saveGame(E, ctx) {
  const brect = k => [6 + (k % 2) * 86, 62 + Math.floor(k / 2) * 23, 82, 20]; let last = -1;
  E.cap('Hattie: "Three seconds is a pause. Four is a funeral." Record trouble: other deck. Your trouble: jingle. Caller trouble: dump. Everything: the tape.');
  return shell(E, { n: 4, secs: 4.6 - 1 * E.d, pause: .8,
    start() { let k; do { k = K.irnd(0, BROKE.length - 1); } while (k === last || (last >= 0 && BROKE[k][1] === BROKE[last][1])); last = k; return { t: BROKE[k][0], ans: BROKE[k][1], pick: -1 }; },
    timeout(S) { air(ctx).dead += 4; E.cap('Four seconds of nothing. A funeral. Hattie is already in the doorway.'); S.end(0); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#5a2a2a'); airBar(g, ctx, S.wait > 0 ? 0 : S.e); K.R(g, 6, 18, 168, 26, '#24212c'); K.wrap(r.t, 38).slice(0, 2).forEach((l, i) => K.text(g, l, 90, 23 + i * 8, '#ff8a7a', { align: 'c' })); K.text(g, (S.wait > 0 ? 0 : Math.max(0, S.t)).toFixed(1), 90, 48, AMBER, { s: 2, align: 'c' });
      FIX.forEach((t, k) => { const q = brect(k); K.btn(g, q, t, { on: r.pick === k, col: ['#f2d470', '#bfe8a8', '#f8b0a8', '#8fb4f0'][k] }); if (S.wait > 0 && k === r.ans) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, k = FIX.findIndex((_, i) => K.hit(brect(i), x, y, 1)); if (k < 0) return; r.pick = k; if (k !== r.ans) air(ctx).dead += 2; S.t = S.secs; S.end(k === r.ans ? 1 : 0, x, y); },
    want(S) { const q = brect(S.r.ans); return { type: 'tap', x: q[0] + 41, y: q[1] + 10, ready: true }; } });
}

/* ---------------------------------------------------------------- 8. the clock wheel ---------------------------------------------------------------- */
const SEG = ['MUSIC', 'NEWS', 'WEATHER', 'ADS', 'CALLS'], SEGC = ['#5b5566', '#d8342e', '#3b82d6', '#f2c230', '#3fae5a'];
function wheelGame(E, ctx) {
  const CX = 58, CY = 103, wrect = k => { const a = (k / 12) * 6.2832 - 1.5708; return [CX + Math.cos(a) * 46 - 8, CY + Math.sin(a) * 46 - 7, 16, 14]; }, crect = t => [118, 60 + t * 16, 58, 14], LOCK = [118, 142, 58, 15];
  E.cap('Hattie\'s memo says what goes where in the hour. Pick a kind, then tap its place on the clock. Twelve places: five minutes each.');
  return shell(E, { n: 1, secs: 46, pause: 1.2,
    start() { const n = ctx.level >= 4 ? 5 : 4, spots = [0, 2], pool = K.shuffle([4, 5, 6, 7, 8, 9, 10, 11]); while (spots.length < n) { const s = pool.pop(); if (s === undefined) break; spots.push(s); } const memo = spots.map((s, i) => ({ s, t: i === 0 ? 1 : i === 1 ? 2 : i % 2 ? 4 : 3 })); return { memo: K.shuffle(memo), w: Array(12).fill(0), sel: 1, err: 0 }; },
    timeout(S) { const r = S.r; S.end(.3 * r.memo.filter(m => r.w[m.s] === m.t).length / r.memo.length - .01); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 160, '#f4e9cf'); airBar(g, ctx); K.card(g, 4, 17, 172, 9 + Math.ceil(r.memo.length / 2) * 7, '#fff4dc'); K.text(g, 'HATTIE\'S MEMO: EVERYTHING ELSE IS MUSIC', 8, 20, '#8a8272'); r.memo.forEach((m, i) => K.text(g, SEG[m.t] + ' AT :' + (m.s * 5 < 10 ? '0' : '') + m.s * 5, 8 + (i % 2) * 86, 27 + Math.floor(i / 2) * 7, r.w[m.s] === m.t ? '#2f7a2a' : K.INK));
      K.disc(g, CX, CY, 34, '#e6d6b4'); K.text(g, ':00', CX, CY - 30, '#8a8272', { align: 'c' }); K.text(g, ':30', CX, CY + 26, '#8a8272', { align: 'c' }); K.text(g, ':15', CX + 26, CY - 2, '#8a8272', { align: 'c' }); K.text(g, ':45', CX - 26, CY - 2, '#8a8272', { align: 'c' });
      for (let k = 0; k < 12; k++) { const q = wrect(k); K.box(g, q[0], q[1], q[2], q[3], SEGC[r.w[k]]); if (r.w[k]) K.text(g, SEG[r.w[k]][0], q[0] + 8, q[1] + 4, r.w[k] === 3 ? K.INK : '#ffffff', { align: 'c' }); }
      for (let t = 1; t < 5; t++) K.btn(g, crect(t - 1), SEG[t], { on: r.sel === t, col: SEGC[t], ink: t === 3 ? K.INK : '#ffffff' }); K.btn(g, crect(4), 'MUSIC', { on: r.sel === 0 }); K.btn(g, LOCK, 'LOCK IT IN', { col: '#bfe8a8' });
    },
    down(x, y, S) { const r = S.r; for (let t = 0; t < 5; t++) if (K.hit(crect(t), x, y, 1)) { r.sel = t === 4 ? 0 : t + 1; return; } const k = [...Array(12).keys()].find(i => K.hit(wrect(i), x, y, 1)); if (k !== undefined) { r.w[k] = r.sel; return; }
      if (!K.hit(LOCK, x, y, 1)) return; const miss = r.memo.filter(m => r.w[m.s] !== m.t).length, extra = r.w.filter((v, i) => v && !r.memo.some(m => m.s === i)).length; if (miss + extra) { r.err++; S.buzz(); E.cap(miss ? 'Not yet: ' + miss + ' thing' + (miss > 1 ? 's are' : ' is') + ' not where the memo wants.' : 'Something is on the wheel that the memo never asked for.'); if (r.err >= 3) S.end(.2); return; } S.end(Math.max(.4, 1 - .25 * r.err), CX, CY); },
    want(S) { const r = S.r, extra = r.w.findIndex((v, i) => v && !r.memo.some(m => m.s === i)); if (extra >= 0) { if (r.sel !== 0) { const q = crect(4); return { type: 'tap', x: q[0] + 29, y: q[1] + 7, ready: true }; } const q = wrect(extra); return { type: 'tap', x: q[0] + 8, y: q[1] + 7, ready: true }; }
      const m = r.memo.find(q => r.w[q.s] !== q.t); if (!m) return { type: 'tap', x: LOCK[0] + 29, y: LOCK[1] + 7, ready: true }; if (r.sel !== m.t) { const q = crect(m.t - 1); return { type: 'tap', x: q[0] + 29, y: q[1] + 7, ready: true }; } const q = wrect(m.s); return { type: 'tap', x: q[0] + 8, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- the set piece: a stretch of the live show ---------------------------------------------------------------- */
async function onAir(ctx) {
  const d = ctx.data || {}, req = d.kind === 'request' && ctx.tier >= 2, qs = [];
  const list = req ? [['caller', 'radio_phone'], ['cue', 'radio_board'], ['post', 'radio_board']] : [['cue', 'radio_board'], ['post', 'radio_board'], ...(ctx.tier >= 2 ? [['fader', 'radio_board']] : [])];
  try { for (const [id, tag] of list) { await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data: d }); if (q === null || q === undefined) { toast('The show goes on without you for a record. The ticket stays open.', 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(AIR.dead >= 4 ? 'Hattie, from the corridor: "I counted ' + AIR.dead.toFixed(0) + ' seconds of nothing tonight."' : q >= .85 ? 'A clean set. A telephone light comes on. Then another.' : 'It went out. It mostly went out well.', q >= .85 ? 'good' : 'info', 3000); return q;
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Board Operator', does: 'Cue the next record, hit the post, pull the hour from the shelf, read the weather from the lighthouse', tease: [
      { who: 'hattie', text: 'The phone lines are not yours yet. You would play a march to a widow. Next grade.' }, { who: 'sunny', text: 'One day you ride the fader yourself. It sticks at four. Hattie says it builds character.' },
      { who: 'hattie', text: 'Somebody decides what goes where in the hour. Me. For now. Watch the wheel on the wall.' }, { who: 'sunny', text: 'When something breaks on the air, you have about three seconds. I usually use two of them panicking.' }] },
    { name: 'Overnight Host', welcome: { by: "manny", text: "Overnight Host. You ride the fader yourself now, and you take callers. I will sit in for your first loud one." }, does: 'Take the callers and pick the dedication; ride the fader through loud and quiet', tease: [
      { who: 'hattie', text: 'When a deck dies, an Evening Host does not look for me. They look for the other deck.' }, { who: 'hattie', text: 'The clock wheel. News on the hour, weather at ten past, and the rest is taste. You are getting some.' },
      { who: 'sunny', text: 'Hattie lets the evening hosts program their own hour. I got mine after four years. You are faster.' }] },
    { name: 'Evening Host', welcome: { by: "hattie", text: "Evening Host. When it breaks, you save it. And you build the clock wheel. Read my memo. Then read it again." }, does: 'Save the air when something breaks, and program the hour on the clock wheel' }],
  tasks: [
    { id: 'on_air', name: 'A Set on the Air', station: 'radio_board', minutes: 10, anim: 'talk', bonus: 2.5, tier: 1, countsAs: 3 },
    { id: 'cue_record', name: 'Cue the Next Record', station: 'radio_board', minutes: 3, anim: 'work', bonus: 1, tier: 1 },
    { id: 'save_air', name: 'Save the Air', station: 'radio_board', minutes: 2, anim: 'work', bonus: 1.5, tier: 3 },
    { id: 'clock_wheel', name: 'Program the Hour', station: 'record_shelf', minutes: 5, anim: 'read', bonus: 1.5, tier: 3 }],
  sets: { show: 'A Set on Air' },
  firstDay: { by: "hattie", hello: "First night, sugar. Manny hands you the board. I sit behind the glass. Dead air is the only sin. Everything else is style.",
    phases: { open: "Handover. Manny walks you round the board. Cue one up.", build: "The ten o'clock hour. Cue, post, breathe.", rush: "The request hour. Lines light up. Give them their song.", lull: "After midnight. Just you, the records and the truckers.", close: "Sign-off. Pull tomorrow's first hour before you go." }, bye: "You kept the town company. That is all radio is. Night, sugar." },
  games: {
    cue: { teach: { by: "hattie", lines: ["NEXT UP names a sleeve. Tap that sleeve.", "Then tap the track the card says.", "Press START on the last beat of the song on air."] }, title: 'Cue the Next Record', hint: 'Tap the NEXT UP sleeve, then its track. Press START on the last beat.', tier: 1, make: cueGame, verdicts: ['A funeral', 'A long pause', 'A clean change', 'Nobody heard the join'] },
    post: { teach: { by: "hattie", lines: ["One tap starts your talk. It runs a set length.", "It must END just before the VOCAL line.", "Never talk over the singer. Never."] }, title: 'Hit the Post', hint: 'One tap starts your line. Make it end just before the VOCAL.', tier: 1, make: postGame },
    pull: { teach: { by: "manny", lines: ["Each slot on the hour card shows dots: its energy.", "Tap a record with that many dots into the slot.", "No artist twice. Tap a filled slot to take it back."] }, title: 'Pull the Next Hour', hint: 'Tap records to fill the card: the right dots, no artist twice.', tier: 1, make: pullGame },
    weather: { teach: { by: "sunny", lines: ["Silas phones the weather in. It is on the card.", "Tap the words that finish each line as written.", "Keep going. Do not leave a silence."] }, title: 'The Weather, from the Light', hint: 'Tap the words that finish each line the way the card says.', tier: 1, make: weatherGame },
    fader: { teach: { by: "manny", lines: ["The strip shows the song: loud parts, quiet parts.", "Tap the notch that keeps the needle in the green.", "Loud coming: go down early. Quiet: come up."] }, title: 'Ride the Fader', hint: 'Tap the notch that keeps the needle in the green as the song changes.', tier: 2, make: faderGame },
    caller: { teach: { by: "hattie", lines: ["They ask for two things: fast or slow, and a feeling.", "Tap the record that fits BOTH.", "One out of two is the wrong record."] }, title: 'A Line Is Lit', hint: 'Tap the record that fits the caller: speed AND feeling.', tier: 2, tall: true, make: callerGame },
    save: { teach: { by: "hattie", lines: ["Record trouble: the other deck. You froze: a jingle.", "Caller trouble: dump. All of it: the tape.", "You have four seconds. Three is only a pause."] }, title: 'Save the Air', hint: 'Something broke. Tap the right fix before four seconds are up.', tier: 3, make: saveGame },
    wheel: { teach: { by: "hattie", lines: ["My memo says what goes where in the hour.", "Tap a kind, then its place on the clock.", "Twelve places, five minutes each. Then LOCK."] }, title: 'The Clock Wheel', hint: 'Tap a kind, then its place on the clock, as the memo says. Then lock it.', tier: 3, tall: true, make: wheelGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title, steps: [s(task, Object.assign({ game }, so))] }) }, o);
    const set = (id, kind, title, o) => Object.assign({ id, make: () => ({ title, steps: [s('on_air', { run: onAir, as: 'show', data: { kind }, name: kind === 'request' && t >= 2 ? 'Take the Request and Play It' : 'A Set on the Air' })] }) }, o);
    /* nothing else open: the show still goes on (a station game costs game time, so these pace themselves) */
    const tea = { id: 'tea', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1); return n === 3 ? { title: 'A long record: Hattie has not had a tea', steps: [s('tea')] } : n % 2 ? { title: 'The record is ending', steps: [s('cue_record', { game: 'cue' })] } : { title: 'Talk up the next one', steps: [s('link', { game: 'post' })] }; } };
    return [
      { id: 'open', name: 'Handover', share: .13, say: 'Sunny: "She is all yours. The fader sticks at four. Good night, good luck, do not tell Hattie I said luck."', must: [
        one('pull', 'pull_records', 'pull', 'Pull the first hour off the shelf'), one('hello', 'link', 'post', 'The first link: good evening', null, { name: 'Say Good Evening over the Intro', data: { text: 'GOOD EVENING. BAY RADIO. I AM NEW. BE KIND.' } })] },
      { id: 'build', name: 'The ten o\'clock hour', share: .25, say: 'Hattie: "Three seconds is a pause. Four is a funeral. I am down the corridor."', stream: [
        set('set', 'set', 'Three in a row, no gaps', { every: [300, 300], first: 2, limit: 1 }), one('wx', 'weather', 'weather', 'Ten past: Silas has phoned in the weather', { every: [300, 300], first: 22, limit: 1 }), tea] },
      { id: 'rush', name: 'The request hour', share: .27, say: 'Hattie: "Forty-one telephone lights last Friday. I counted. Do not make it forty."', stream: [
        set('req', 'request', t >= 2 ? 'Line one: a request' : 'The request hour: Sunny left a list', { every: [300, 300], first: 2, limit: 1 }), one('save', 'save_air', 'save', 'Something has gone wrong on the air', { tier: 3, every: [300, 300], first: 22, limit: 1 }),
        one('cue', 'cue_record', 'cue', 'The record is ending', { every: [300, 300], first: 34, limit: 1 }), tea] },
      { id: 'lull', name: 'After midnight', share: .17, say: 'Manny, on line two: "Cab 22. Nobody about but me and the gulls. Play something for the rank."', stream: [
        t >= 2 ? one('three', 'take_call', 'caller', 'Line three is lit', { every: [300, 300], first: 3, limit: 1 }, { data: { noor: 1 } }) : one('wx2', 'weather', 'weather', 'The midnight bulletin', { every: [300, 300], first: 3, limit: 1 }), tea] },
      { id: 'close', name: 'Sign-off', share: .18, say: 'Hattie: "Last record. Say good night to the lighthouse. He will not say it back."', must: [
        t >= 3 ? one('wheel', 'clock_wheel', 'wheel', 'Program tomorrow\'s hour') : one('pull2', 'pull_records', 'pull', 'Pull tomorrow\'s first hour', null, { name: 'Pull Tomorrow\'s First Hour' }),
        one('last', 'cue_record', 'cue', 'The last record of the night'), one('bye', 'link', 'post', 'Sign off', null, { name: 'Good Night, Gull Point', data: { text: 'GOOD NIGHT, GULL POINT. GOOD NIGHT, CAB 22.' } })], stream: [tea] }];
  },
  goals: [
    { id: 'nodead', text: 'No dead air: every change of record clean', bonus: 5, test: q => q.count('cue') > 0 && q.min('cue') >= .8 },
    { id: 'post', text: 'Hit the post all night', bonus: 4, test: q => q.count('post') > 0 && q.avg('post') >= .85 },
    { id: 'show', text: 'Two sets on the air, 2 stars or better', bonus: 4, test: q => q.count('show') >= 2 && q.min('show') >= .55 },
    { id: 'silas', text: 'The weather read exactly as Silas gave it', bonus: 3, test: q => q.count('weather') > 0 && q.min('weather') >= .95 },
    { id: 'lists', text: 'Handover and sign-off both done', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'calls', tier: 2, text: 'Every caller gets the right record', bonus: 4, test: q => q.count('caller') > 0 && q.avg('caller') >= .85 },
    { id: 'wheel', tier: 3, text: 'The hour programmed right, first try', bonus: 4, test: q => q.count('wheel') > 0 && q.min('wheel') >= .95 }],
  pace: 3,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  cue: ["Hattie: \"Tight. No gap, no clash.\"", "Hattie: \"I heard the needle land. So did the town.\""],
  post: ["Right on the post. Hattie points through the glass.", "Hattie: \"You talked over the singer. Never over the singer.\""],
  pull: ["Hattie: \"A good hour. It builds and nobody plays twice.\"", "Hattie: \"That hour sags in the middle.\""],
  weather: ["The weather, read straight off the light, and right.", "Sunny: \"It is not raining. I am looking out of the window.\""],
  fader: ["Level all the way. Nobody at home touched a dial.", "Hattie: \"The needle was in the red. Ride it gently.\""],
  caller: ["Hattie: \"Good ears. The right callers got the air.\"", "Hattie: \"That one should have stayed on hold.\""],
  save: ["Saved. The town heard a pause, no more.", "Hattie: \"Dead air. They will be phoning in.\""],
  wheel: ["Hattie: \"The hour lands on the news to the second.\"", "Hattie: \"The news is going to cut a song in half.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
