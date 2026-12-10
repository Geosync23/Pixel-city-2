// gate_agent.js — the GATE AGENT as its own little game (docs/JOBS_OVERHAUL.md; owner msg 287).
//
// DESIGN. The fantasy: gates B1 to B6 before sunrise, a calm voice, and a door that closes on time. Connie: "Check the name, the flight, the gate. In that order."
// The morning is built around THREE DEPARTURES (the 6:10 with Captain Demir, the 7:55, the 10:30) and each one is a set piece played at the real gate: BOARD THE FLIGHT
// is one ticket that runs the whole thing in order (the call, the passes at the desk, the door, the count) and ends when the door closes. Between flights the hall
// has questions, and the answer is always a PLACE: you point at it on the concourse map. Over a shift: a first lost passenger, the 6:10, THE 7:55 BANK (the full
// flight, seat changes, a queue at the board), fog on the field (delays, rebooking) and the 10:30 that closes the morning. Tier 1 (Gate Assistant): swipe the passes
// (board / back to the desk: wrong gate, yesterday's date), hold back the rows that have not been called, point the way. Tier 2 (Gate Agent): you make the boarding
// call (families and Juno first, back rows before front, never "unfortunately") and you solve seat changes on the seat map (Mr. Beaumont is 4A, every Monday).
// Tier 3 (Lead Agent) is RESPONSIBILITY: the head count that has to match the list before the door may close, and rebooking a fogged-out flight so that everybody
// still lands when they must. The thing people remember: a jet bridge full of people and a clicker in your hand.
//
// GAMES (id, tier): scan 1 (drag each pass to BOARD or back to the DESK), door 1 (a moving queue: tap whoever is not in the rows called), tag 1 (the sizer: cabin or gate check; ROUND 2, replaced the map questions), call 2 (order the boarding groups, then choose the kind wording), seat 2 (find the seat on the seat map), count 3 (click once per passenger, then
// close or page), rebook 3 (five stranded passengers onto three flights with too few seats).
// THE SET PIECE: `boardFlight` (a `run` step, noted as 'boarding'): call (tier 2+) -> scan at the gate desk -> walk to the boarding door -> door -> count (tier 3).
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { shell, say, frame, walkToStation, man, closing } from './_station_agent_kit.js';

const JOB = 'gate_agent', DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const NAMES = ['OKAFOR', 'LIM', 'REYES', 'TRAN', 'SARKIS', 'DEMIR', 'AGUILAR', 'WOZNIAK', 'WARSAME', 'GALE', 'PINTO', 'DIAZ', 'NWOSU', 'SANTOS', 'KAMINSKI', 'DOYLE', 'ABARA', 'DUARTE'];
const FLIGHTS = [{ no: 'MB 417', city: 'PORT ANSEL', t: '06:10' }, { no: 'MB 220', city: 'LAKEHEAD', t: '07:55' }, { no: 'MB 512', city: 'SAINT-REMY', t: '10:30' }, { no: 'MB 108', city: 'CARROW', t: '08:40' }, { no: 'MB 733', city: 'PINEHOLLOW', t: '09:15' }, { no: 'MB 390', city: 'NINE MILE KEY', t: '11:05' }];
const today = () => { try { const N = G.now(); return [DAYS[N.weekday % 7] + ' ' + N.dayOfMonth, DAYS[(N.weekday + 6) % 7] + ' ' + Math.max(1, N.dayOfMonth - 1)]; } catch (e) { return ['THU 12', 'WED 11']; } };
const flightOf = d => (d && d.flight) || K.pick(FLIGHTS);

/* ---------------------------------------------------------------- 1. the passes: board, or back to the desk ---------------------------------------------------------------- */
const WHY = { gate: 'That pass is for another gate.', day: 'Right flight, wrong DAY. A relieved traveler goes to the desk.', flight: 'Another flight number. Look again.', standby: 'Standby, and not cleared yet. The desk has to clear it.' };
function scanGame(E, ctx) {
  const tier = ctx.tier, f = flightOf(ctx.data), gate = 'B' + K.irnd(1, 6), [day, yday] = today(), pool = ['gate', 'day', 'flight', 'standby'].slice(0, tier === 1 ? 2 : tier === 2 ? 3 : 4), N = 6;
  const plan = K.shuffle(['ok', 'ok', 'ok', K.pick(pool), K.pick(pool), Math.random() < .5 ? 'ok' : K.pick(pool)]), mon = day.slice(0, 3) === 'MON';
  E.cap('Name, flight, gate, date. Drag a good pass right to BOARD, anything else left to the DESK.');
  return shell(E, { n: N, secs: 7.6 - 2 * E.d, pause: .55,
    start(i) { const kind = plan[i], other = K.pick(FLIGHTS.filter(x => x !== f)), nm = i === 2 && mon && kind === 'ok' ? 'BEAUMONT' : K.pick(NAMES);
      return { kind, ok: kind === 'ok', name: nm, no: kind === 'flight' ? f.no.slice(0, 3) + other.no.slice(3) : f.no, gate: kind === 'gate' ? 'B' + ((+gate[1] % 6) + 1) : gate, date: kind === 'day' ? yday : day, seat: nm === 'BEAUMONT' ? '4A' : K.irnd(1, 30) + K.pick('ABCDEF'.split('')),
        sb: kind === 'standby' ? 1 : tier >= 3 && Math.random() < .25 ? 2 : 0, x: 90, drag: false, dx: 0, out: 0 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 3, 4, 174, 15, '#24212c'); K.text(g, 'GATE ' + gate + '  ' + f.no + '  ' + f.city, 7, 6, '#ffd84a'); K.text(g, 'TODAY ' + day + '   DEPARTS ' + f.t, 7, 12, '#8fe08a');
      K.box(g, 2, 26, 30, 62, '#f8d8d0'); K.text(g, 'DESK', 17, 30, '#8f1f1b', { align: 'c' }); K.text(g, '<', 15, 52, '#8f1f1b', { s: 2 });
      K.box(g, 148, 26, 30, 62, '#d8f0c8'); K.text(g, 'BOARD', 163, 30, '#2f7a2a', { align: 'c' }); K.text(g, '>', 158, 52, '#2f7a2a', { s: 2 });
      const x = Math.round(r.x - 50), y = 30; K.card(g, x, y, 100, 54); K.R(g, x + 1, y + 1, 98, 8, '#3b82d6'); K.text(g, 'MAPLE AIR', x + 4, y + 3, '#ffffff'); if (r.sb) K.text(g, r.sb === 1 ? 'STANDBY' : 'SB CLEARED', x + 96, y + 3, r.sb === 1 ? '#ffd84a' : '#bfe8a8', { align: 'r' });
      K.text(g, r.name, x + 4, y + 13, K.INK, { s: 2 }); K.text(g, 'FLIGHT ' + r.no, x + 4, y + 27, K.INK); K.text(g, 'GATE ' + r.gate, x + 60, y + 27, K.INK); K.text(g, 'DATE ' + r.date, x + 4, y + 35, K.INK); K.text(g, 'SEAT ' + r.seat, x + 60, y + 35, K.INK);
      for (let i = 0; i < 30; i++) K.R(g, x + 5 + i * 3, y + 44, 1 + (i * 7 % 3 ? 1 : 0), 7, K.INK);
      K.text(g, S.wait > 0 ? (S.ok ? (r.ok ? 'WELCOME ABOARD' : 'TO THE DESK. WELL SPOTTED.') : 'LOOK AGAIN') : 'DRAG THE PASS', 90, 96, S.wait > 0 && !S.ok ? '#8f1f1b' : K.INK, { align: 'c' });
    },
    down(x, y, S) { const r = S.r; if (Math.abs(x - r.x) < 54 && y > 26 && y < 90) { r.drag = true; r.dx = x - r.x; } },
    move(x, y, S) { const r = S.r; if (r.drag) r.x = K.clamp(x - r.dx, 40, 140); },
    up(x, y, S) { const r = S.r; if (!r.drag) return; r.drag = false; if (r.x > 118 || r.x < 62) { const right = r.x > 118; r.x = right ? 140 : 40; if (right !== r.ok && !r.ok) E.cap(WHY[r.kind]); else if (right !== r.ok) E.cap('That pass was fine. They are a little hurt.'); S.end(right === r.ok ? 1 : 0, r.x, 56); } else r.x = 90; },
    want(S) { const r = S.r; return { type: 'drag', x: r.x, y: 60, tx: r.ok ? 150 : 28, ty: 60, ready: !r.drag }; } });
}

/* ---------------------------------------------------------------- 2. the door: only the rows that were called ---------------------------------------------------------------- */
function doorGame(E, ctx) {
  const N = Math.round(9 + 4 * E.d), speed = 26 + 18 * E.d, gap = 1.2 - .35 * E.d, f = flightOf(ctx.data), STAGE = [[20, 30], [10, 30], [1, 30]], total = .6 + N * gap + 150 / speed, called = e => STAGE[Math.min(2, Math.floor(e / (total / 3)))];
  E.cap('Tap anyone whose row has not been called: they wait by the rope. Let the others through.');
  return shell(E, { n: 1, secs: 55, pause: 1,
    start() { const ps = []; for (let i = 0; i < N; i++) { const t0 = .6 + i * gap, c = called(t0 + 164 / speed), bad = i % 3 !== 2 && c[0] > 1; ps.push({ t0, row: bad ? K.irnd(1, c[0] - 1) : K.irnd(c[0], 30), k: K.irnd(0, 40), st: 0, x: 190, y: 0 }); }
      if (!ps.some(p => p.row < 10)) ps[1].row = K.irnd(1, 9); return { ps, good: 0, bad: 0, done: 0 }; },
    tick(dt, S) { const r = S.r, c = called(S.e);
      for (const p of r.ps) { if (S.e < p.t0 || p.st >= 2) continue; if (p.st === 1) { p.y = Math.min(22, p.y + dt * 70); if (p.y >= 22) { p.st = 3; r.done++; } continue; } p.x = 190 - (S.e - p.t0) * speed;
        if (p.x < 26) { p.st = 2; r.done++; if (p.row >= c[0]) r.good++; else { r.bad++; S.buzz(); E.cap('Row ' + p.row + ' went down the jet bridge before the call. Connie noticed.'); } } }
      if (r.done >= N) { S.t = S.secs; S.end(K.clamp((r.good - 1.5 * r.bad) / N) - .001, 30, 60); } },
    draw(g, S) {
      const r = S.r, c = called(S.e); K.R(g, 0, 0, 180, 110, '#d9d4c8'); K.R(g, 0, 78, 180, 32, '#b8b2a4'); K.box(g, 2, 26, 22, 54, '#3b4a7a'); K.R(g, 6, 30, 14, 48, '#9fb8c4'); K.text(g, 'B3', 13, 20, K.INK, { align: 'c' });
      K.R(g, 30, 4, 146, 15, '#24212c'); K.text(g, f.no + ' ' + f.city, 34, 6, '#ffd84a'); K.text(g, 'NOW BOARDING ROWS ' + c[0] + ' TO 30', 34, 12, '#8fe08a');
      K.R(g, 30, 92, 146, 2, '#8f1f1b'); for (let x = 30; x < 176; x += 24) K.R(g, x, 86, 2, 10, '#d8a848');
      for (const p of r.ps) { if (S.e < p.t0 || p.st === 2) continue; const y = 56 + p.y, ok = p.row >= c[0]; man(g, p.x - 5, y, p.k, 2); K.box(g, p.x - 8, y - 12, 17, 10, p.st ? '#f8d8d0' : '#ffffff'); K.text(g, String(p.row), p.x, y - 10, K.INK, { align: 'c' }); if (p.st === 0 && !ok && p.x < 70) K.R(g, p.x - 8, y + 17, 17, 1, K.BAD); }
      K.text(g, r.done + '/' + N, 176, 100, K.INK, { align: 'r' });
    },
    down(x, y, S) { const r = S.r, c = called(S.e), p = r.ps.filter(q => q.st === 0 && S.e >= q.t0 && Math.abs(q.x - x) < 11 && y > 38 && y < 78).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0]; if (!p) return; p.st = 1;
      if (p.row < c[0]) { r.good++; K.spark(S.parts, p.x, 60, K.GOLD, 4); } else { r.bad++; S.buzz(); E.cap('Row ' + p.row + ' HAS been called. They wait, puzzled.'); } },
    want(S) { const r = S.r, p = r.ps.filter(q => q.st === 0 && S.e >= q.t0 && q.x < 150 && q.x > 34).sort((a, b) => a.x - b.x).find(q => q.row < called(S.e + (q.x - 26) / speed)[0] && q.row < called(S.e)[0]); if (!p) return { ready: false }; return { type: 'tap', x: p.x, y: 62, ready: true }; } });
}

/* ---------------------------------------------------------------- 3. the sizer: cabin, or checked at the gate (ROUND 2, owner msg 289: gate work only; this replaced the map questions) ---------------------------------------------------------------- */
function tagGame(E, ctx) {
  const tier = ctx.tier, f = flightOf(ctx.data), others = K.sample(FLIGHTS.filter(x => x !== f), 2), FW = 30, FH = 38, fx = 24, fy = 34, near = E.d > .55;
  const B1 = [70, 44, 48, 18], B2 = [122, 44, 54, 18], tagR = k => [4 + k * 58, 84, 56, 16];
  E.cap('Stand each carry-on in the sizer. Inside the frame: CABIN. Sticking out: GATE CHECK.');
  return shell(E, { n: 5, secs: 9 - 2.5 * E.d,
    start(i) { const big = i === 1 || (i !== 3 && Math.random() < .5), wide = Math.random() < .5, lo = near ? 2 : 4;
      const w = big && wide ? K.irnd(FW + 3, FW + 9) : K.irnd(16, FW - lo), h = big && !wide ? K.irnd(FH + 3, FH + 9) : K.irnd(20, FH - lo);
      return { w, h, fits: w <= FW && h <= FH, col: K.pick(['#7a4a2b', '#3b4a7a', '#8a8f99', '#a66bea', '#2f9c95', '#b8452f']), tags: K.shuffle([f, ...others]), step: 0, pick: -1, tag: -1, seed: K.irnd(1, 9000) }; },
    draw(g, S) {
      const r = S.r, show = S.wait > 0; K.R(g, 3, 4, 174, 15, '#24212c'); K.text(g, 'GATE B3  ' + f.no + '  ' + f.city, 7, 6, '#ffd84a'); K.text(g, 'CABIN BAGS: MUST FIT THE SIZER', 7, 12, '#8fe08a');
      /* the sizer: a steel frame, open at the top */
      K.R(g, fx - 3, fy - 2, 2, FH + 6, '#5b5566'); K.R(g, fx + FW + 1, fy - 2, 2, FH + 6, '#5b5566'); K.R(g, fx - 3, fy + FH + 2, FW + 6, 2, '#5b5566'); K.R(g, fx - 1, fy - 2, FW + 2, 1, '#d8342e'); K.text(g, 'SIZER', fx + FW / 2, fy + FH + 6, K.INK, { align: 'c' });
      /* the bag stands in it, bottom left */
      const bx = fx, by = fy + FH - r.h; K.box(g, bx, by, r.w, r.h, r.col); K.R(g, bx + Math.floor(r.w / 2) - 4, by - 3, 8, 3, K.INK); K.R(g, bx + 3, by + 4, r.w - 6, 1, '#ffffff55');
      if (show && !r.fits) { if (r.w > FW) K.R(g, fx + FW + 1, by, r.w - FW - 1, r.h, '#d8342e88'); if (r.h > FH) K.R(g, bx, by, r.w, FH - r.h < 0 ? r.h - FH : 0, '#d8342e88'); }
      K.face(g, 4, 22, r.seed, show ? (S.ok ? 1 : -1) : 0);
      if (r.step === 0) { K.btn(g, B1, 'CABIN', { on: show && r.pick === 0 }); K.btn(g, B2, 'GATE CHECK', { on: show && r.pick === 1 }); K.text(g, 'INSIDE THE FRAME?', 124, 68, K.INK, { align: 'c' }); }
      else { K.text(g, 'GATE CHECKED. TIE THE TAG FOR THIS FLIGHT:', 90, 74, K.INK, { align: 'c' }); r.tags.forEach((t, k) => { const q = tagR(k); K.btn(g, q, t.city, { on: show && r.tag === k, col: ['#f8d8d0', '#dfe9f2', '#d8f0c8'][k] }); }); K.text(g, 'THIS FLIGHT: ' + f.no, 124, 52, K.INK, { align: 'c' }); }
    },
    down(x, y, S) { const r = S.r;
      if (r.step === 0) { const k = K.hit(B1, x, y, 2) ? 0 : K.hit(B2, x, y, 2) ? 1 : -1; if (k < 0) return; r.pick = k; const right = (k === 0) === r.fits;
        if (!right) { E.cap(r.fits ? 'It fits with room to spare. They keep it, a little offended.' : 'It sticks out of the frame. It will not go in the bin.'); S.end(0, x, y); }
        else if (r.fits || tier < 2) S.end(1, x, y); else { r.step = 1; E.cap('A gate-checked bag gets a tag for where THIS flight is going.'); } return; }
      const k = r.tags.findIndex((_, i) => K.hit(tagR(i), x, y, 1)); if (k < 0) return; r.tag = k; const ok = r.tags[k] === f; if (!ok) E.cap('That tag sends the bag to ' + r.tags[k].city + '. This flight goes to ' + f.city + '.'); S.end(ok ? 1 : .4, x, y); },
    want(S) { const r = S.r; if (r.step === 0) { const q = r.fits ? B1 : B2; return { type: 'tap', x: q[0] + q[2] / 2, y: q[1] + 9, ready: true }; } const q = tagR(r.tags.indexOf(f)); return { type: 'tap', x: q[0] + q[2] / 2, y: q[1] + 8, ready: true }; } });
}

/* ---------------------------------------------------------------- 4. the boarding call: the order, then the wording ---------------------------------------------------------------- */
const GROUPS = ['FAMILIES AND JUNO FIRST', 'ROWS 20 TO 30', 'ROWS 10 TO 19', 'ROWS 1 TO 9'], WORD = [
  ['THE FLIGHT IS 20 MINUTES LATE', 'HERE IS WHAT WE CAN DO: COFFEE IS ON US.', ['UNFORTUNATELY WE ARE DELAYED.', 'IT IS LATE. PLEASE STOP ASKING.']], ['THE OVERHEAD BINS ARE FULL', 'WE WILL CHECK YOUR BAG FOR FREE, RIGHT HERE.', ['UNFORTUNATELY YOUR BAG CANNOT COME.', 'NO MORE BAGS. NEXT.']],
  ['A PASSENGER IS AT THE WRONG GATE', 'YOUR GATE IS B5. YOU HAVE TIME. THIS WAY.', ['UNFORTUNATELY THIS IS NOT YOUR GATE.', 'WRONG GATE. READ THE SCREEN.']], ['THE CREW IS STILL ON THE WAY', 'CAPTAIN DEMIR IS TEN MINUTES OUT, WITH PASTRIES.', ['UNFORTUNATELY THERE IS NO CREW.', 'I DO NOT KNOW. NOBODY KNOWS.']],
  ['FOG ON THE FIELD', 'WE WAIT FOR THE FOG TOGETHER. THE KETTLE IS ON.', ['UNFORTUNATELY NOTHING CAN BE DONE.', 'BLAME THE WEATHER, NOT ME.']], ['A SEAT IS DOUBLE BOOKED', 'I HAVE A WINDOW FOR YOU IN ROW NINE.', ['UNFORTUNATELY YOUR SEAT IS TAKEN.', 'SOMEBODY HAS TO STAND. JOKE.']]];
function callGame(E, ctx) {
  const crect = j => [10, 26 + j * 17, 160, 15];
  E.cap('Smile before you press the button. First the order of boarding, then the kind wording.');
  return shell(E, { n: 1, secs: 30, pause: 1,
    start() { const w = K.pick(WORD); return { chips: K.shuffle([...GROUPS.map((t, i) => ({ t, i })), { t: 'EVERYBODY AT ONCE', i: -1 }]), k: 0, err: 0, stage: 0, w, opts: K.shuffle([w[1], ...w[2]]), pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.sprite(g, ['.kkk.', 'kwwwk', 'kwwwk', 'kwwwk', '.kkk.', '..k..', '..k..', '.kkk.'], { k: K.INK, w: '#b8bcc0' }, 6, 6, 2); K.text(g, r.stage ? r.w[0] + ':' : 'WHO BOARDS FIRST? TAP IN ORDER', 22, 8, K.INK); K.text(g, r.stage ? 'WHAT DOES CONNIE SAY?' : 'A FULL AISLE IS A SLOW AISLE', 22, 15, '#5b5566');
      if (!r.stage) r.chips.forEach((c, j) => { const q = crect(j); K.btn(g, q, (c.n ? c.n + '. ' : '') + c.t, { dim: !!c.n, col: c.bad > 0 ? '#f8b0a8' : undefined }); });
      else r.opts.forEach((t, j) => { const q = [6, 28 + j * 26, 168, 22]; K.btn(g, q, null, { on: r.pick === j }); K.wrap(t, 40).forEach((l, i) => K.text(g, l, 90, q[1] + 4 + i * 7, K.INK, { align: 'c' })); if (S.wait > 0 && t === r.w[1]) frame(g, q, K.GOOD); });
    },
    tick(dt, S) { for (const c of S.r.chips) if (c.bad > 0) c.bad -= dt; },
    down(x, y, S) { const r = S.r;
      if (!r.stage) { const j = r.chips.findIndex((c, i) => !c.n && K.hit(crect(i), x, y)); if (j < 0) return; const c = r.chips[j]; if (c.i === r.k) { c.n = ++r.k; K.spark(S.parts, x, y, K.GOLD, 3); if (r.k >= 4) r.stage = 1; } else { r.err++; c.bad = .35; S.buzz(); E.cap(c.i < 0 ? 'Connie closes her eyes for one second.' : 'Back rows before front rows. Families before anybody.'); } return; }
      const j = [0, 1, 2].find(i => K.hit([6, 28 + i * 26, 168, 22], x, y)); if (j === undefined) return; r.pick = j; const ok = r.opts[j] === r.w[1]; if (!ok) E.cap('Connie: "Never unfortunately. Try: here is what we can do."'); S.end(K.clamp((Math.max(0, 1 - .25 * r.err) + (ok ? 1 : 0)) / 2), x, y); },
    want(S) { const r = S.r; if (!r.stage) { const q = crect(r.chips.findIndex(c => c.i === r.k)); return { type: 'tap', x: 90, y: q[1] + 7, ready: true }; } return { type: 'tap', x: 90, y: 39 + r.opts.indexOf(r.w[1]) * 26, ready: true }; } });
}

/* ---------------------------------------------------------------- 5. the seat map ---------------------------------------------------------------- */
const COLS = 'ABCDEF', SX = c => 44 + c * 15 + (c > 2 ? 12 : 0), SY = r => 34 + r * 15;
const NEED = [['A WINDOW, IF THERE IS ONE.', 'win'], ['AN AISLE SEAT. MY KNEE.', 'aisle'], ['WE ARE TWO. TOGETHER, PLEASE?', 'pair'], ['FRONT ROW, NEAR THE CREW. I AM JUNO.', 'front'], ['MR. BEAUMONT. 4A, AS EVERY MONDAY.', '4a'], ['ANYWHERE AT THE BACK. I SNORE.', 'back'], ['WE ARE THREE, WITH A BABY.', 'tri'], ['A WINDOW ON THE LEFT. FOR THE BAY.', 'winl']];
function seatGame(E, ctx) {
  const R0 = 1, ROWS = 7;
  const okFor = (m, r, c, need) => { const free = (rr, cc) => cc >= 0 && cc < 6 && !m[rr][cc], side = c < 3 ? [0, 1, 2] : [3, 4, 5]; if (m[r][c]) return false;
    return need === 'win' ? c === 0 || c === 5 : need === 'winl' ? c === 0 : need === 'aisle' ? c === 2 || c === 3 : need === 'front' ? r === 0 : need === 'back' ? r >= ROWS - 2 : need === '4a' ? r === 3 && c === 0
      : need === 'pair' ? side.some(cc => Math.abs(cc - c) === 1 && free(r, cc)) : side.every(cc => free(r, cc)); };
  let lastN = '';
  E.cap('Read what they need, then tap a free seat that fits. Gray seats are taken.');
  return shell(E, { n: 3, secs: 13 - 3 * E.d,
    start() { let nd = K.pick(ctx.tier >= 3 ? NEED : NEED.filter(n => n[1] !== 'tri')); if (nd[1] === lastN) nd = NEED[(NEED.indexOf(nd) + 1) % 6]; lastN = nd[1]; const m = []; for (let r = 0; r < ROWS; r++) { m.push([]); for (let c = 0; c < 6; c++) m[r].push(Math.random() < .62 + .12 * E.d ? 1 + K.irnd(0, 30) : 0); }
      const all = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < 6; c++) all.push([r, c]); let fit = all.filter(q => okFor(m, q[0], q[1], nd[1]));
      if (!fit.length) { const r = nd[1] === 'front' ? 0 : nd[1] === 'back' ? ROWS - 1 : nd[1] === '4a' ? 3 : K.irnd(1, ROWS - 3), cs = nd[1] === 'aisle' ? [2] : nd[1] === 'tri' ? [0, 1, 2] : nd[1] === 'pair' ? [4, 5] : [0]; for (const c of cs) m[r][c] = 0; fit = all.filter(q => okFor(m, q[0], q[1], nd[1])); }
      return { m, nd, fit, text: nd[0], seed: K.irnd(1, 9000), pick: null }; },
    draw(g, S) {
      const r = S.r; say(g, r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0, r.text, 4, 5, 172); K.box(g, 36, 28, 122, 112, '#eef2f4'); K.R(g, 37, 29, 4, 110, '#a9d8ef'); K.R(g, 153, 29, 4, 110, '#a9d8ef');
      for (let c = 0; c < 6; c++) K.text(g, COLS[c], SX(c) + 6, 144, K.INK, { align: 'c' });
      for (let rr = 0; rr < ROWS; rr++) { K.text(g, String(rr + R0), 30, SY(rr) + 4, K.INK, { align: 'r' }); for (let c = 0; c < 6; c++) { const x = SX(c), y = SY(rr), t = r.m[rr][c], mine = r.pick && r.pick[0] === rr && r.pick[1] === c; K.box(g, x, y, 13, 13, mine ? (S.ok ? K.GOOD : K.BAD) : t ? '#9aa0aa' : '#8fb4f0'); if (t) { K.R(g, x + 4, y + 2, 5, 4, ['#f6d3b3', '#c98f62', '#7a4a2b'][t % 3]); K.R(g, x + 3, y + 7, 7, 4, ['#e05a3a', '#3fae5a', '#f2c230', '#a66bea'][t % 4]); }
        if (S.wait > 0 && !S.ok && r.fit.some(q => q[0] === rr && q[1] === c)) frame(g, [x, y, 13, 13], K.GOOD); } }
      K.text(g, 'FRONT', 168, 34, '#8a8272', { align: 'c' }); K.text(g, 'AISLE', 97, 150, '#8a8272', { align: 'c' });
    },
    down(x, y, S) { const r = S.r; for (let rr = 0; rr < ROWS; rr++) for (let c = 0; c < 6; c++) if (K.hit([SX(c), SY(rr), 14, 14], x, y)) { if (r.m[rr][c]) { S.buzz(); E.cap('Somebody is already sitting there.'); return; } r.pick = [rr, c]; S.end(okFor(r.m, rr, c, r.nd[1]) ? 1 : 0, x, y); return; } },
    want(S) { const q = S.r.fit[0]; if (!q) return { ready: false }; return { type: 'tap', x: SX(q[1]) + 6, y: SY(q[0]) + 6, ready: true }; } });
}

/* ---------------------------------------------------------------- 6. the head count: the list and the clicker ---------------------------------------------------------------- */
function countGame(E, ctx) {
  const N = Math.round(11 + 6 * E.d), CL = [58, 84, 64, 22], BT = [[6, 84, 80, 22], [94, 84, 80, 22]], f = flightOf(ctx.data), speed = 46 + 24 * E.d;
  E.cap('Click once for every passenger who crosses the yellow line. Two together means two clicks.');
  return shell(E, { n: 1, secs: 40, pause: 1.1,
    start() { const ps = []; let t = .7; for (let i = 0; i < N; i++) { const pair = i > 0 && Math.random() < .3; t += pair ? .12 : .55 + Math.random() * .6 - .25 * E.d; ps.push({ t0: t, k: K.irnd(0, 40), kid: Math.random() < .15, y: pair ? 6 : 0 }); } const miss = Math.random() < .5 ? 1 : 0; return { ps, list: N + miss, miss, clicks: 0, crossed: 0, stage: 0, end: t + 150 / speed + .4, pick: -1, pop: 0 }; },
    tick(dt, S) { const r = S.r; r.pop = Math.max(0, r.pop - dt); r.crossed = r.ps.filter(p => 190 - (S.e - p.t0) * speed < 60).length; if (!r.stage && S.e >= r.end) { r.stage = 1; E.cap(r.clicks === N ? 'Your count and the bridge agree. Now: does it match the list?' : 'You clicked ' + r.clicks + '. Rafi counted ' + N + '. Now: does that match the list?'); } },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#cfd6da'); K.box(g, -2, 30, 184, 44, '#e9eef0'); K.R(g, 0, 70, 180, 3, '#8a8f99'); K.R(g, 59, 31, 2, 42, K.GOLD); K.box(g, 0, 26, 20, 50, '#3b4a7a'); K.text(g, f.no, 4, 5, K.INK); K.text(g, 'LIST: ' + r.list + ' PASSENGERS', 4, 13, K.INK);
      for (const p of r.ps) { const x = 190 - (S.e - p.t0) * speed; if (S.e < p.t0 || x < 14) continue; man(g, x - 5, (p.kid ? 56 : 48) + p.y, p.k, p.kid ? 1 : 2); }
      K.box(g, 128, 3, 48, 18, '#24212c'); K.text(g, String(r.clicks), 152, 7, '#8fe08a', { s: 2, align: 'c' });
      if (!r.stage) K.btn(g, CL, 'CLICK', { on: r.pop > 0, col: '#f2d470' }); else BT.forEach((q, k) => { K.btn(g, q, k ? 'PAGE: LAST CALL' : 'CLOSE THE DOOR', { on: r.pick === k }); if (S.wait > 0 && k === r.miss) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r; if (!r.stage) { if (K.hit(CL, x, y, 6)) { r.clicks++; r.pop = .12; } return; } const k = BT.findIndex(q => K.hit(q, x, y, 1)); if (k < 0) return; r.pick = k; const off = Math.abs(r.clicks - N), cq = off === 0 ? 1 : off === 1 ? .6 : .2;
      if (k !== r.miss) E.cap(r.miss ? 'The list says ' + r.list + '. One is still in the hall: page them first.' : 'Everyone is aboard. The door closes when the door closes.'); S.t = Math.max(S.t, S.secs * .31); S.end(k === r.miss ? cq : cq * .4, x, y); },
    want(S) { const r = S.r; if (!r.stage) return r.crossed > r.clicks ? { type: 'tap', x: 90, y: 95, ready: true } : { ready: false }; const q = BT[r.miss]; return { type: 'tap', x: q[0] + 40, y: 95, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. fog: five passengers, three flights, too few seats ---------------------------------------------------------------- */
const WHO = ['A WEDDING AT', 'A JOB INTERVIEW AT', 'HER MOTHER BY', 'THE LAST FERRY AT', 'A FUNERAL AT', 'SURGERY PREP BY', 'A RECITAL AT', 'COURT AT'];
function rebookGame(E, ctx) {
  const P = ctx.level >= 4 ? 6 : 5, OVER = [118, 142, 58, 15], frect = k => [4 + k * 59, 96, 55, 40], AR = [13, 15, 18];
  function gen() { for (let t = 0; t < 80; t++) { const sol = K.shuffle(Array.from({ length: P }, (_, i) => i % 3)), ps = sol.map((fl, i) => { const sz = Math.random() < .3 ? 2 : 1, by = Math.random() < .55 ? AR[K.irnd(fl, 2)] + 1 : 0; return { fl, sz, by, name: NAMES[(i * 5 + t) % NAMES.length], why: K.pick(WHO) }; });
      const cap = [0, 1, 2].map(k => ps.filter(p => p.fl === k).reduce((a, p) => a + p.sz, 0)); if (cap.some(c => c > 3 || c < 1)) continue; if (ps.filter(p => p.by && p.by <= 16).length < 2) continue; return { ps, cap }; }
    return { ps: [{ fl: 0, sz: 1, by: 14, name: 'LIM', why: WHO[0] }, { fl: 1, sz: 2, by: 0, name: 'REYES', why: '' }, { fl: 0, sz: 1, by: 14, name: 'TRAN', why: WHO[1] }, { fl: 2, sz: 1, by: 0, name: 'GALE', why: '' }, { fl: 1, sz: 1, by: 16, name: 'DIAZ', why: WHO[3] }], cap: [2, 3, 1] }; }
  const fits = (r, p, k) => r.left[k] >= p.sz && (!p.by || AR[k] <= p.by - 1 + 0);
  E.cap('The 9:40 is fogged out. Give each passenger a flight that lands in time. Seats are short: save the early ones for those who need them.');
  return shell(E, { n: 1, secs: 46, pause: 1.2,
    start() { const q = gen(); return { ps: q.ps, cap: q.cap, left: q.cap.slice(), i: 0, got: [], err: 0 }; },
    timeout(S) { const r = S.r; S.end(.3 * r.i / P - .01); },
    draw(g, S) {
      const r = S.r; K.text(g, 'REBOOK: ' + (P - r.i) + ' WAITING', 4, 6, K.INK);
      r.ps.forEach((p, j) => { const y = 15 + j * 13, cur = j === r.i, done = j < r.i; K.R(g, 3, y, 174, 12, cur ? '#fff0b8' : done ? '#d8f0c8' : '#f1ede4'); if (cur) frame(g, [3, y, 174, 12], K.GOLD); K.text(g, p.name + (p.sz > 1 ? ' X2' : ''), 6, y + 4, K.INK); K.text(g, done ? 'ON THE ' + AR[r.got[j]] + ':00 ARRIVAL' : p.by ? p.why + ' ' + p.by + ':00' : 'NO HURRY TODAY', 174, y + 4, done ? '#2f7a2a' : p.by ? '#8f1f1b' : '#5b5566', { align: 'r' }); });
      [0, 1, 2].forEach(k => { const q = frect(k), p = r.ps[r.i], ok = p && fits(r, p, k); K.btn(g, q, null, { col: ok ? '#dfe9f2' : '#e6e0d0', dim: !r.left[k] }); K.text(g, 'FLIGHT ' + (k + 1), q[0] + 27, q[1] + 4, K.INK, { align: 'c' }); K.text(g, 'LANDS ' + AR[k] + ':00', q[0] + 27, q[1] + 13, K.INK, { align: 'c' }); for (let s = 0; s < r.cap[k]; s++) K.box(g, q[0] + 8 + s * 14, q[1] + 23, 11, 11, s < r.left[k] ? '#8fb4f0' : '#9aa0aa'); });
      K.btn(g, OVER, 'START OVER', { dim: !r.i }); K.text(g, r.err ? 'TRIES ' + (r.err + 1) : 'LANDS BEFORE = IN TIME', 4, 147, '#5b5566');
    },
    down(x, y, S) { const r = S.r; if (K.hit(OVER, x, y, 1)) { if (r.i) { r.i = 0; r.got = []; r.left = r.cap.slice(); r.err++; } return; } const k = [0, 1, 2].find(i => K.hit(frect(i), x, y)), p = r.ps[r.i]; if (k === undefined || !p) return;
      if (!fits(r, p, k)) { S.buzz(); E.cap(r.left[k] < p.sz ? 'Not enough seats left on that flight.' : p.name + ' has to be there by ' + p.by + ':00. That one lands too late.'); return; } r.left[k] -= p.sz; r.got.push(k); r.i++; K.spark(S.parts, x, y, K.GOLD, 3);
      if (r.i >= P) return S.end(Math.max(.4, 1 - .2 * r.err), 90, 60); if (![0, 1, 2].some(i => fits(r, r.ps[r.i], i))) E.cap('Nothing left that suits ' + r.ps[r.i].name + '. Start over and save the early seats.'); },
    want(S) { const r = S.r, p = r.ps[r.i]; if (!p) return { ready: false }; const onSol = r.got.every((k, j) => k === r.ps[j].fl); if (!onSol || !fits(r, p, p.fl)) return { type: 'tap', x: OVER[0] + 29, y: OVER[1] + 7, ready: true }; const q = frect(p.fl); return { type: 'tap', x: q[0] + 27, y: q[1] + 12, ready: true }; } });
}

/* ---------------------------------------------------------------- the set piece: board a flight, door closed on time ---------------------------------------------------------------- */
async function boardFlight(ctx) {
  const d = ctx.data || {}, f = d.flight || FLIGHTS[0], qs = [], data = { flight: f };
  const play = async (id, tag) => { if (tag) await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data }); if (q === null || q === undefined) throw new Error('quit'); qs.push(q); };
  try { toast(`Gate B3: the ${f.t.replace(/^0/, '')} to ${f.city[0] + f.city.slice(1).toLowerCase()} is boarding.`, 'info', 2800);
    if (ctx.tier >= 2) await play('call', 'gate_desk'); await play('scan', 'gate_desk'); await play('door', 'boarding_door'); if (ctx.tier >= 3) await play('count', 'boarding_door');
  } catch (e) { if (e && e.message === 'quit') { toast('The flight is still boarding: the ticket stays open.', 'info', 3000); return null; } console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(q >= .85 ? `The door closes when the door closes. The ${f.t.replace(/^0/, '')} is away on time.` : `The ${f.t.replace(/^0/, '')} is away. Connie: "A few minutes. We will find them."`, q >= .85 ? 'good' : 'info', 3200); return q;
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Gate Assistant', does: 'Swipe the boarding passes, hold back rows that have not been called, size the carry-ons', tease: [
      { who: 'connie', text: 'One day you will make the call yourself. Smile before you press the button. They can hear it.' }, { who: 'rafi', text: 'Seat changes look easy. They are a jigsaw with feelings. Next grade.' },
      { who: 'connie', text: 'Never "unfortunately". Listen to how I say it. You will be saying it soon.' }, { who: 'rafi', text: 'See the clicker on the door? The count has to match the list. Connie only trusts two people with it.' }] },
    { name: 'Gate Agent', does: 'The boarding call (the order and the wording) and seat changes on the seat map', welcome: { by: 'connie', text: 'The microphone is yours today. Smile before you press the button. And the seat map: Rafi will show you.' }, tease: [
      { who: 'connie', text: 'When fog closes a flight, somebody decides who gets the last seats. Watch who I ask first.' }, { who: 'rafi', text: 'The head count is the whole job in one number. Lead agents carry the clicker.' },
      { who: 'connie', text: 'The door closes when the door closes. One morning you will be the one who closes it.' }] },
    { name: 'Lead Agent', does: 'The head count against the list before the door closes, and rebooking a fogged-out flight', welcome: { by: 'connie', text: 'Here is the clicker. The count has to match the list before the door closes. I trust two people with it. You are the second.' } }],
  tasks: [
    { id: 'board_flight', name: 'Board the Flight', station: 'gate_desk', minutes: 12, anim: 'talk', bonus: 2.5, tier: 1, countsAs: 3 },
    { id: 'gate_check', name: 'Size a Carry-on', station: 'gate_desk', minutes: 3, anim: 'work', bonus: .75, tier: 1 },
    { id: 'tidy_gate', name: 'Square Up the Stanchions', station: 'gate_desk', minutes: 2, anim: 'work', bonus: .25, tier: 1 },
    { id: 'seat_change', name: 'Solve a Seat Change', station: 'gate_desk', minutes: 3, anim: 'work', bonus: .75, tier: 2 },
    { id: 'rebook', name: 'Rebook the Fogged Flight', station: 'gate_desk', minutes: 5, anim: 'work', bonus: 1.5, tier: 3 }],
  sets: { boarding: 'Board the Flight' },
  firstDay: { by: 'connie', hello: 'First morning at B3. Rafi shows you the passes and the sizer. I take the microphone today. You take the door.',
    phases: { open: 'Before anyone boards, the bags. If it does not fit the sizer, it does not fit the bin.', build: 'The 6:10. I call the rows, you swipe the passes and hold the door. Read the date first.', rush: 'The 7:55 is full. Same as before, only more of it. You are doing fine.',
      lull: 'Fog on the field. Nothing to board, so we size bags and stay polite.', close: 'Last one of the morning. The door closes when the door closes.' }, bye: 'Three flights away. That is a first day.' },
  games: {
    scan: { teach: { by: 'rafi', lines: ['Read the pass: flight, gate and date against the screen.', 'All three right: drag it right, to BOARD.', 'Anything wrong: drag it left, to the DESK.'] }, title: 'The Passes', hint: 'Drag a good pass right to BOARD. Wrong gate or date: left to the DESK.', tier: 1, make: scanGame },
    door: { teach: { by: 'connie', lines: ['The screen says which rows are boarding now.', 'Tap anyone whose row has NOT been called. They wait.', 'Let everybody else walk through.'] }, title: 'Work the Door', hint: 'Tap anyone whose row has not been called. Let the others pass.', tier: 1, make: doorGame },
    tag: { teach: { by: 'rafi', lines: ['Every carry-on stands in the sizer.', 'Inside the frame: tap CABIN.', 'Sticking out anywhere: tap GATE CHECK.'] }, title: 'The Sizer', hint: 'Fits inside the frame: CABIN. Sticks out: GATE CHECK.', tier: 1, make: tagGame },
    call: { teach: { by: 'connie', lines: ['Tap the groups in boarding order: back rows first.', 'Then pick the wording. Kind, and useful.', 'Never "unfortunately".'] }, title: 'The Boarding Call', hint: 'Tap the groups in boarding order. Then tap the kind wording.', tier: 2, make: callGame },
    seat: { teach: { by: 'rafi', lines: ['Read what they are asking for.', 'Blue seats are free. Gray are taken.', 'Tap a free seat that fits the whole request.'] }, title: 'A Seat Change', hint: 'Tap a free (blue) seat that fits what they ask for.', tier: 2, tall: true, make: seatGame },
    count: { teach: { by: 'connie', lines: ['One click for every passenger over the line.', 'Two together means two clicks.', 'Count matches the list: close. If not: page them.'] }, title: 'The Head Count', hint: 'One click per passenger over the line. Then: close, or page?', tier: 3, make: countGame, verdicts: ['Count again', 'One out', 'It matches', 'The door closes on time'] },
    rebook: { teach: { by: 'connie', lines: ['The passenger in gold needs a new flight.', 'Tap a flight that lands before they must be there.', 'Seats are short: keep early ones for who needs them.'] }, title: 'Fog on the Field', hint: 'Tap a flight for the passenger in gold. It must land in time.', tier: 3, tall: true, make: rebookGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    /* ROUND 2 (owner msg 289): gate work only. The desk tickets between flights take turns: a carry-on at the sizer, a late group at the door, passes checked ahead of the call. (They were map questions.) */
    let turn = 0; const ask = title => { const n = turn++ % 3; return n === 0 ? { title, custAt: { tag: 'gate_desk' }, steps: [s('gate_check', { game: 'tag' })] }
      : n === 1 ? { title: K.pick(['A late group for the last flight', 'Stragglers at the door', 'A school party, all at once']), steps: [s('work_the_door', { game: 'door' })] } : { title: K.pick(['Passes to check before the call', 'An early queue with passes out', 'A tour group, passes in a bundle']), custAt: { tag: 'gate_desk' }, steps: [s('check_passes', { game: 'scan' })] }; };
    const board = (f, title) => ({ title, steps: [s('board_flight', { run: boardFlight, as: 'boarding', data: { flight: f }, name: 'Board the ' + f.t.replace(/^0/, '') + ' to ' + f.city[0] + f.city.slice(1).toLowerCase() })] });
    const seat = (every, first) => ({ id: 'seat', tier: 2, every, first, patience: 140, make: () => ({ title: K.pick(['A family split over three rows', 'Mr. Beaumont at the desk', 'Juno has a question about seats', 'Somebody wants the window']), custAt: { tag: 'gate_desk' }, steps: [s('seat_change', { game: 'seat' })] }) });
    const quiet = { id: 'quiet', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1) % 4;   /* four in turn: the desk questions already come as tickets */
      return n === 1 ? { title: 'Passes for the next flight', steps: [s('check_passes', { game: 'scan', name: 'Pre-check a Few Passes' })] } : n === 2 ? { title: 'A gate change to call', steps: [s('boarding_call', { game: 'call', name: 'Make the Announcement' })] }
        : n === 3 ? { title: 'A bag by the sizer', steps: [s('gate_check', { game: 'tag' })] } : { title: 'Quiet gate', steps: [s('tidy_gate')] }; } };
    return [
      { id: 'open', name: 'Gates open', share: .1, say: 'Connie: "Good morning. Smile before you press the button. They can hear it."', must: [{ id: 'first', make: () => ask('The first carry-on of the day') }] },
      { id: 'build', name: 'The 6:10', share: .22, say: 'Rafi: "Captain Demir is in. There is a box of pastries from wherever he woke up."', stream: [
        { id: 'f1', every: [200, 200], first: 4, limit: 1, make: () => board(FLIGHTS[0], 'The 6:10 to Port Ansel (Captain Demir)') }, { id: 'ask', every: [65, 85], first: 16, patience: 120, make: () => ask(K.pick(['A carry-on that looks too big', 'A duffel and a hopeful face', 'Two bags and a guitar'])) }, seat([70, 90], 34), quiet] },
      { id: 'rush', name: 'The 7:55 bank', share: .3, say: 'Connie: "The 7:55 is full. Rows twenty and up first. A full aisle is a slow aisle."', stream: [
        { id: 'f2', every: [200, 200], first: 22, limit: 1, make: () => board(FLIGHTS[1], 'The 7:55 to Lakehead: every seat sold') }, { id: 'ask', every: [60, 75], first: 3, patience: 100, make: () => ask(K.pick(['The bins are filling: size the big ones', 'A roller bag at the sizer', 'A hat box, somehow'])) }, seat([50, 65], 10), quiet] },
      { id: 'lull', name: 'Fog on the field', share: .2, say: 'Connie: "Fog on the field. Put the kettle on in the back. It is going to be a long, polite morning."', stream: [
        { id: 'fog', tier: 3, every: [300, 300], first: 4, limit: 1, patience: 220, make: () => ({ title: 'The 9:40 is fogged out', custAt: { tag: 'gate_desk' }, steps: [s('rebook', { game: 'rebook' })] }) },
        { id: 'ask', every: [60, 80], first: 10, patience: 140, make: () => ask(K.pick(['Juno has a suitcase bigger than Juno', 'A bag for the fogged flight', 'Skis. In a cabin bag.'])) }, seat([60, 80], 22), quiet] },
      { id: 'close', name: 'The 10:30', share: .18, say: 'Connie: "Last one of the morning. The door closes when the door closes."', must: [
        { id: 'f3', make: () => board(FLIGHTS[2], 'The 10:30 to Saint-Remy') }, { id: 'last', make: () => ask('One last bag before the door') }], stream: [quiet] }];
  },
  goals: [
    { id: 'ontime', text: 'Every flight away clean: 2 stars or better', bonus: 5, test: q => q.count('boarding') >= 2 && q.min('boarding') >= .55 },
    { id: 'three', text: 'All three departures boarded', bonus: 4, test: q => q.count('boarding') >= 3 },
    { id: 'sizer', text: 'Every carry-on judged right at the sizer', bonus: 4, test: q => q.count('tag') >= 2 && q.avg('tag') >= .85 },
    { id: 'nocold', text: 'Nobody gives up waiting', bonus: 3, test: q => q.missed === 0 && q.tasks >= 4 },
    { id: 'calm', text: 'A perfect boarding: 3 stars on one flight', bonus: 3, test: q => q.best('boarding') >= .85 },
    { id: 'seats', tier: 2, text: 'Every seat change solved', bonus: 4, test: q => q.count('seat') > 0 && q.avg('seat') >= .85 },
    { id: 'fog', tier: 3, text: 'Everybody rebooked in time, first try', bonus: 5, test: q => q.count('rebook') > 0 && q.min('rebook') >= .85 }],
  pace: 3,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  scan: ["Connie: \"Right flight, right day, every pass.\"", "Connie: \"A few slipped by. Read the date first.\""],
  door: ["The door ran like a turnstile. Connie nods.", "Connie: \"Rows first, then the rest. Try to keep the line.\""],
  tag: ["Connie: \"Every bag where it belongs. The bins will shut.\"", "Rafi: \"That one is going to jam bin fourteen. I can feel it.\""],
  call: ["Connie: \"Clear as a bell. Even row 30 heard that.\"", "Connie: \"They boarded in a heap. Call the groups in order.\""],
  seat: ["Connie: \"Everyone is happy, and nobody is on a lap.\"", "Connie: \"That seat was taken. Check the map first.\""],
  count: ["The count matches the list. Close the door.", "Connie: \"Count again. The list and the cabin disagree.\""],
  rebook: ["Connie: \"Tight connections first. That is the way.\"", "Rafi: \"A few will sleep at the gate tonight.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
