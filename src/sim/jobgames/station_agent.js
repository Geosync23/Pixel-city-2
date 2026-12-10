// station_agent.js — the STATION AGENT as its own little game (docs/JOBS_OVERHAUL.md; owner msg 287: the owner's own example).
//
// DESIGN. The fantasy: you are the steady pair of eyes on Platform 1 of Central Station; trains leave because you said so, and strangers find their way because you
// read the board for them. The core loop: READ (today's departures board, the line map, the fares card are always on screen: nothing is guessed) -> DECIDE -> ACT on
// the second. Over a shift the board fills up: first light is one traveler and the 6:42 (Mrs. Santos runs for it every morning, hold her door), the build-up mixes
// questions and departures, THE 8:15 is the rush and the set piece: the long commuter train pulls in, you BOARD Coach B (a real room: scenes/rooms/commuter_car.js),
// walk the aisle bay by bay and inspect every ticket against the rule card (punch it, sell a fare, or write a penalty), step off and give the right-away. The lull is
// lost property and the quiet gate; the handover is the last train and the shelf. Tier 2 (Station Agent) adds Gladys the microphone (build the announcement from the
// board), the excess fare window (zones, returns, halves, change) and lost property matching, and the rule card grows (used tickets, no ticket). Tier 3 (Senior Agent)
// adds RESPONSIBILITY: re-platforming the board after a delay so that nothing clashes, and Ada's rule on holding a train for a late connection; railcard faces and
// off-peak tickets join the rule card. The thing people remember: stepping off the platform INTO the 8:15 and working down the coach.
//
// GAMES (id, tier): desk 1 (look it up on the board and tap the train), dispatch 1 (shut each door when it is clear, flag on the green), inspect 1 (the ticket against
// the rule card: punch / sell / penalty), announce 2 (build the sentence from the board), window 2 (the right fare, then the right change), lost 2 (description to
// shelf), replat 3 (move late trains so nothing clashes), hold 3 (hold for the connection or right away).
// THE SET PIECE: `boardTrain` (a `run` step): G.go to `commuter_car`, the player WALKS to each bay (a scripted walk with a snap if the path is blocked or slow), one
// `inspect` game per bay with that bay's passengers one after another, then walks to the door and is put back on the platform where they stood.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast, bubble } from '../../ui/kit.js';
import { shell, say, rng, hhmm, frame, closing } from './_station_agent_kit.js';

const ROOM = 'commuter_car';
/* the regional lines out of Central: terminus, the two calls before it, their fare zones */
export const LINES = [
  { to: 'CEDAR FALLS', via: ['MILLBROOK', 'FOXTON'], z: [2, 3, 4] }, { to: 'GULL POINT', via: ['BAY VIEW', 'SALT MARSH'], z: [1, 2, 3] }, { to: 'NORTHGATE', via: ['PINE HALT', 'STONEBRIDGE'], z: [2, 3, 4] },
  { to: 'LAKE END', via: ['ELMWOOD', 'OTTER FORD'], z: [1, 2, 3] }, { to: 'AIRPORT', via: ['RAILYARD', 'MAPLEWOOD'], z: [1, 1, 2] }, { to: 'HILLCREST', via: ['ARTS', 'OLD TOWN'], z: [1, 1, 2] }];
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'], AMBER = '#ffd84a', FARE = [0, 2, 3, 5, 6];
const TT = {};
/** today's timetable, the same all shift (seeded by the shift): rows { t minutes, d line, p platform, st 0 on time | n minutes late | -1 canceled, np new platform | 0 } */
function timetable(seed) {
  if (TT[seed]) return TT[seed]; const r = rng(seed), rows = []; let t = 6 * 60 - 6;
  while (t < 14 * 60) { t += 4 + Math.floor(r() * 6); const x = r(), p = 1 + Math.floor(r() * 4), c = r(); rows.push({ t, d: Math.floor(r() * 6), p, st: x < .17 ? 5 * (1 + Math.floor(r() * 3)) : x < .26 ? -1 : 0, np: c < .16 ? (p % 4) + 1 : 0 }); }
  let best = rows[0]; for (const q of rows) if (Math.abs(q.t - 495) < Math.abs(best.t - 495)) best = q; Object.assign(best, { t: 495, d: 0, p: 1, st: 0, np: 0 }); rows.sort((a, b) => a.t - b.t);
  for (const k in TT) delete TT[k]; return TT[seed] = rows;
}
/** the board as it stands now: the next n departures (delays from tier 2, platform changes from tier 3) */
function boardNow(ctx, n = 6) {
  let now = 8 * 60, day = 'TUE 14', seed = 77;
  try { const N = G.now(); now = Math.max(6 * 60, Math.min(13 * 60, Math.floor(N.hf * 60))); day = DAYS[N.weekday % 7] + ' ' + N.dayOfMonth; seed = ctx.shift && ctx.shift.in ? Math.floor(ctx.shift.in) : 1000 + N.dayOfMonth * 7 + N.weekday; } catch (e) { /* defaults */ }
  const all = timetable(seed), i = Math.max(0, all.findIndex(r => r.t > now)), tier = ctx.tier || 1;
  const rows = all.slice(i, i + n).map(r => Object.assign({}, r, tier < 2 ? { st: 0, np: 0 } : tier < 3 ? { np: 0 } : null)); if (!rows.some(r => r.st >= 0)) rows[0].st = 0;
  return { now, day, rows, prev: DAYS[(DAYS.indexOf(day.slice(0, 3)) + 6) % 7] + ' ' + Math.max(1, (parseInt(day.slice(4), 10) || 2) - 1) };
}
const stops = d => LINES[d].via.concat(LINES[d].to), nice = t => t.split(' ').map(w => w[0] + w.slice(1).toLowerCase()).join(' ');
const statusOf = r => (r.st < 0 ? 'CANCELED' : r.st > 0 ? 'LATE ' + r.st : 'ON TIME');
function boardRow(g, r, x, y, w, dim) {
  const c = r.st < 0 || dim ? '#9a8f6a' : AMBER; K.R(g, x, y, w, 13, '#24212c'); K.text(g, hhmm(r.t), x + 3, y + 4, c); K.text(g, LINES[r.d].to, x + 27, y + 4, c);
  K.text(g, 'P' + r.p + (r.np ? '>' + r.np : ''), x + 76 + 16, y + 4, r.np ? '#ff8a5a' : c); K.text(g, statusOf(r), x + 118, y + 4, r.st > 0 ? '#ff8a5a' : r.st < 0 ? '#d8342e' : '#8fe08a');
}

/* ---------------------------------------------------------------- 1. the information desk: look it up ---------------------------------------------------------------- */
const Q_NEXT = ['NEXT TRAIN TO #, PLEASE?', 'WHICH ONE GOES TO #?', 'I NEED #. WHICH TRAIN IS MINE?', '#? QUICKLY, DEAR, I AM LATE.', 'IS THERE A TRAIN TO # SOON?'];
const Q_VIA = ['DOES ANYTHING STOP AT #?', 'HOW DO I GET TO #?', 'MY SISTER LIVES IN #. WHICH TRAIN?', 'I HAVE A JOB INTERVIEW IN #.', '#. IS THAT ON A LINE AT ALL?'];
const Q_PLAT = ['WHAT LEAVES PLATFORM # NEXT?', 'I AM ON PLATFORM #. WHERE DOES IT GO?', 'THE NEXT ONE OFF PLATFORM #?'];
function deskGame(E, ctx) {
  const B = boardNow(ctx, 6), rows = B.rows, tier = ctx.tier; let last = -1;
  const rect = k => [4, 34 + k * 14, 172, 13];
  function ask() {
    for (let tries = 0; tries < 40; tries++) {
      const kind = K.pick(tier >= 3 ? ['next', 'via', 'plat', 'via'] : ['next', 'via', 'next']); let ans = -1, text = '';
      if (kind === 'plat') { const k = K.pick(rows.filter(r => r.st >= 0)), p = k.np || k.p; ans = rows.findIndex(r => r.st >= 0 && (r.np || r.p) === p); text = K.pick(Q_PLAT).replace('#', p); }
      else { const d = K.pick(rows).d, L = LINES[d]; ans = rows.findIndex(r => r.st >= 0 && r.d === d); if (ans < 0) continue; text = kind === 'via' ? K.pick(Q_VIA).replace('#', K.pick(L.via)) : K.pick(Q_NEXT).replace('#', L.to); }
      if (ans >= 0 && (ans !== last || tries > 25)) { last = ans; return { ans, text, seed: K.irnd(1, 9000), pick: -1 }; }
    }
    return { ans: rows.findIndex(r => r.st >= 0), text: 'WHAT LEAVES FIRST?', seed: 5, pick: -1 };
  }
  E.cap(tier >= 2 ? 'Canceled trains do not run: send them to the next one that does.' : 'The line map at the bottom shows where each train calls.');
  return shell(E, { n: tier >= 2 ? 5 : 4, secs: 10.5 - 3 * E.d, start: ask,
    draw(g, S) {
      const r = S.r; say(g, r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0, r.text, 4, 5, 172);
      K.R(g, 3, 25, 174, 95, K.INK); K.text(g, 'DEPARTURES', 7, 27, '#ffffff'); K.text(g, 'NOW ' + hhmm(B.now), 173, 27, '#ffffff', { align: 'r' });
      rows.forEach((row, k) => { const q = rect(k); boardRow(g, row, q[0], q[1], q[2]); if (S.wait > 0 && k === r.ans) frame(g, q, K.GOOD); else if (S.wait > 0 && k === r.pick) frame(g, q, K.BAD); });
      LINES.forEach((L, k) => K.text(g, L.to + ': ' + L.via.join(', '), 5, 123 + k * 6, k % 2 ? '#5b5566' : K.INK));
    },
    down(x, y, S) { const k = rows.findIndex((_, i) => K.hit(rect(i), x, y)); if (k < 0) return; S.r.pick = k; S.end(k === S.r.ans ? 1 : 0, x, y); },
    want(S) { const q = rect(S.r.ans); return { type: 'tap', x: q[0] + 60, y: q[1] + 6, ready: true }; } });
}

/* ---------------------------------------------------------------- 2. dispatch: doors, then the flag on the green ---------------------------------------------------------------- */
const MAN = ['.hhh.', '.sss.', '.sss.', 'ccccc', 'ccccc', 'ccccc', '.b.b.', '.b.b.'], MANC = ['#e05a3a', '#4f7df0', '#3fae5a', '#f2c230', '#a66bea', '#2f9c95'];
const man = (g, x, y, k) => K.sprite(g, MAN, { h: ['#2a2733', '#5a3a22', '#c9962f'][k % 3], s: ['#f6d3b3', '#c98f62', '#7a4a2b'][k % 3], c: MANC[k % 6], b: '#2a2733' }, x, y);
function dispatchGame(E, ctx) {
  const d = ctx.data || {}, runner = d.runner !== undefined && d.runner !== null ? !!d.runner : ctx.tier >= 2 && Math.random() < .6, DX = [30, 70, 110, 150], FL = [52, 90, 76, 17];
  const dr = q => [q.x - 10, 24, 20, 42];
  E.cap(runner ? 'Somebody is running for it. Leave the marked door till she is on.' : 'Shut each door when nobody is in it. Then wait for the green.');
  return shell(E, { n: 1, secs: 34, pause: 1,
    start() { const doors = DX.map(x => ({ x, until: 2 + Math.random() * (4 + 6 * E.d), shut: false, strikes: 0, bump: 0 })); let rk = -1, rat = 0;
      if (runner) { rk = K.irnd(0, 3); rat = Math.max(...doors.map(q => q.until)) + 2.2; doors[rk].own = doors[rk].until; doors[rk].until = rat; }
      return { doors, rk, rat, green: 0, early: 0 }; },
    tick(dt, S) { const r = S.r; for (const q of r.doors) q.bump = Math.max(0, q.bump - dt); if (!r.green && r.doors.every(q => q.shut)) r.green = S.e + .8 + Math.random() * 1.6; },
    timeout(S) { const r = S.r; S.end(.3 * r.doors.filter(q => q.shut).length / 4 - .01); },
    draw(g, S) {
      const r = S.r, e = S.e, on = r.green && e >= r.green;
      K.R(g, 0, 0, 180, 70, '#cfe6f2'); K.R(g, 0, 66, 180, 44, '#b9b2a4'); K.R(g, 0, 68, 180, 2, K.GOLD); K.box(g, -2, 18, 184, 48, '#3f6a52'); K.R(g, 0, 29, 180, 12, '#f4e9cf'); K.R(g, 0, 62, 180, 3, '#2a2733');
      for (let x = 4; x < 180; x += 20) if (!DX.some(q => Math.abs(q - x - 6) < 16)) K.box(g, x, 30, 13, 10, '#a9d8ef');
      K.text(g, d.name || 'THE NEXT DEPARTURE', 4, 5, K.INK); K.text(g, 'SIGNAL', 138, 8, K.INK); K.disc(g, 170, 10, 5, K.INK); K.disc(g, 170, 10, 4, on ? '#5fe04f' : '#d8342e');
      r.doors.forEach((q, i) => { const bx = q.x - 8 + (q.bump > 0 ? Math.round(Math.sin(q.bump * 50) * 1.5) : 0);
        if (q.shut) { K.box(g, bx, 26, 16, 38, '#4f8468'); K.R(g, bx + 8, 27, 1, 36, '#2a4a38'); K.R(g, bx + 2, 30, 5, 9, '#a9d8ef'); K.R(g, bx + 9, 30, 5, 9, '#a9d8ef'); }
        else { K.box(g, bx, 26, 16, 38, '#f8e7b0'); K.R(g, bx + 1, 27, 2, 36, '#4f8468'); K.R(g, bx + 13, 27, 2, 36, '#4f8468');
          const own = q.own !== undefined ? q.own : q.until, nq = Math.max(0, Math.ceil((own - e) / 1.3)); for (let j = 0; j < Math.min(3, nq); j++) man(g, q.x - 2 + (j % 2 ? 4 : -4) * (j > 0), 56 + j * 10, i * 2 + j);
          if (i === r.rk && e < r.rat) { K.text(g, '!', q.x - 1, 19, K.GOLD, { bg: K.INK }); const f = K.clamp((e - (r.rat - 4)) / 3.7); if (f > 0) { const px = K.lerp(-8, q.x - 2, f); man(g, px, 72 + Math.round(Math.sin(e * 14)), 1); K.R(g, px + 5, 76, 4, 4, '#3b82d6'); } }
          else if (e >= q.until) frame(g, dr(q), K.GOOD); } });
      const all = r.doors.every(q => q.shut); K.btn(g, FL, on ? 'FLAG UP!' : all ? 'WAIT...' : 'FLAG', { dim: !all, col: on ? '#bfe8a8' : undefined });
    },
    down(x, y, S) { const r = S.r, q = r.doors.find(o => !o.shut && K.hit(dr(o), x, y, 1));
      if (q) { if (S.e >= q.until) { q.shut = true; K.spark(S.parts, q.x, 44, K.GOLD, 5); } else { q.strikes++; q.bump = .3; S.buzz(); E.cap('Not yet: somebody is still getting on at that door.'); } return; }
      if (!K.hit(FL, x, y, 2)) return; if (!r.doors.every(o => o.shut)) { S.buzz(); E.cap('Doors first. Every one of them.'); return; }
      if (!r.green || S.e < r.green) { r.early++; S.buzz(); E.cap('The signal is still red.'); return; }
      const dq = r.doors.reduce((a, o) => a + Math.max(0, 1 - .34 * o.strikes), 0) / 4, fq = Math.max(.4, K.clamp(1.15 - (S.e - r.green) / 2.4)) * (r.early ? .6 : 1); S.t = Math.max(S.t, S.secs * .31); S.end(.6 * dq + .4 * fq, 90, 98); },
    want(S) { const r = S.r, q = r.doors.find(o => !o.shut && S.e >= o.until + .12); if (q) return { type: 'tap', x: q.x, y: 44, ready: true };
      if (r.green && S.e >= r.green + .1 && r.doors.every(o => o.shut)) return { type: 'tap', x: 90, y: 98, ready: true }; return { ready: false }; } });
}

/* ---------------------------------------------------------------- 3. on the train: the ticket against the rule card ---------------------------------------------------------------- */
const SAYS = { ok: ['MORNING.', 'HERE YOU GO.', 'LOVELY DAY FOR IT.', 'ALL IN ORDER, I HOPE.', 'THERE. DO NOT BEND IT.', 'MM? OH. TICKET. YES.'], dest: ['THIS IS THE RIGHT TRAIN, YES?', 'I ALWAYS GET THIS ONE.'], date: ['IT WAS FINE YESTERDAY.', 'A TICKET IS A TICKET, SURELY.'],
  used: ['I ONLY USED IT A LITTLE.', 'THAT HOLE WAS THERE WHEN I GOT IT.'], none: ['I RAN FOR IT. NO TIME TO BUY ONE.', 'THE MACHINE ATE MY COINS.'], card: ['IT IS AN OLD PHOTO.', 'I HAD A BEARD THEN. OR NOT.'], peak: ['IT SAYS OFF-PEAK. IS THAT BAD?', 'IT WAS CHEAPER. I LIKE CHEAPER.'] };
const ACT = { ok: 0, dest: 1, none: 1, peak: 1, date: 2, used: 2, card: 2 }, BTN = [[4, 140, 54, 16], [63, 140, 54, 16], [122, 140, 54, 16]], BTN_T = ['PUNCH', 'SELL FARE', 'PENALTY'];
function inspectGame(E, ctx) {
  const d = ctx.data || {}, tier = ctx.tier, B = boardNow(ctx, 6), train = d.train || B.rows.find(r => r.st >= 0) || B.rows[0], L = LINES[train.d], seeds = (d.seeds && d.seeds.length ? d.seeds : [K.irnd(1, 9000), K.irnd(1, 9000), K.irnd(1, 9000)]);
  const pool = ['dest', 'date', 'used', 'none', 'card', 'peak'].slice(0, tier === 1 ? 2 : tier === 2 ? 4 : 6).filter(k => k !== 'peak' || train.t < 570);
  const plan = K.shuffle(seeds.map((_, i) => (i === 0 ? 'ok' : i === 1 ? K.pick(pool) : Math.random() < .45 ? 'ok' : K.pick(pool))));
  E.cap(`Coach B${d.bay ? ', bay ' + d.bay + ' of ' + d.of : ''}: check each ticket against the card.`);
  return shell(E, { n: seeds.length, secs: 12 - 3 * E.d,
    start(i) { const kind = plan[i], other = K.pick(LINES.filter(x => x !== L));
      return { kind, seed: seeds[i], to: kind === 'dest' ? K.pick(other.via.concat(other.to)) : K.pick(stops(train.d)), date: kind === 'date' ? B.prev : B.day, used: kind === 'used', none: kind === 'none', peak: kind === 'peak',
        card: tier >= 3 && (kind === 'card' || Math.random() < .4) ? (kind === 'card' ? seeds[i] + 729 : seeds[i]) : 0, text: K.pick(SAYS[kind].concat(kind === 'ok' ? [] : SAYS.ok.slice(0, 2))), act: ACT[kind], pick: -1, no: K.irnd(1000, 9999) }; },
    draw(g, S) {
      const r = S.r; say(g, r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0, r.text, 4, 5, 172);
      if (r.none) { K.R(g, 8, 27, 164, 56, '#e6dcc4'); frame(g, [9, 28, 162, 54], '#b8ad92'); K.text(g, 'NO TICKET SHOWN', 90, 50, '#8a8272', { align: 'c' }); }
      else { K.card(g, 8, 26, 164, 58); K.R(g, 9, 27, 162, 8, '#e8843a'); K.text(g, 'MAPLE BAY RAIL', 12, 29, '#ffffff'); K.text(g, 'SINGLE', 168, 29, '#ffffff', { align: 'r' });
        K.text(g, 'DATE ' + r.date, 12, 39, K.INK); K.text(g, 'CENTRAL TO', 12, 47, '#5b5566'); K.text(g, r.to, 12, 54, K.INK, { s: 2 });
        K.text(g, r.peak ? 'OFF-PEAK: NOT BEFORE 09:30' : 'STANDARD  ANYTIME', 12, 68, r.peak ? '#8f1f1b' : '#5b5566'); K.text(g, 'NO ' + r.no, 12, 76, '#9a917d');
        if (r.card) { K.box(g, 130, 37, 38, 30, '#dfe9f2'); K.text(g, 'RAILCARD', 133, 39, '#3b4a7a'); K.face(g, 143, 48, r.card, 0); }
        if (r.used || (S.wait > 0 && r.pick === 0)) { K.disc(g, 118, 74, 3, K.INK); K.disc(g, 118, 74, 2, r.used ? '#6a6272' : '#f3e8cf'); } }
      K.card(g, 4, 88, 172, 46, '#eaf6fb'); const yy = 91; K.text(g, 'TODAY ' + B.day, 8, yy, K.INK); K.text(g, 'TRAIN ' + hhmm(train.t), 172, yy, K.INK, { align: 'r' });
      K.text(g, 'CALLS AT ' + L.via.join(', ') + ',', 8, yy + 7, '#3b4a7a'); K.text(g, '  ' + L.to, 8, yy + 13, '#3b4a7a'); K.text(g, 'PUNCH: A GOOD TICKET', 8, yy + 21, '#2f7a2a');
      K.text(g, 'SELL: ' + (tier >= 3 ? 'NONE, WRONG STOP, OFF-PEAK' : tier >= 2 ? 'NO TICKET, WRONG STOP' : 'WRONG STOP'), 8, yy + 28, K.INK); K.text(g, 'PENALTY: ' + (tier >= 3 ? 'OLD DATE, USED, WRONG FACE' : tier >= 2 ? 'OLD DATE, USED' : 'OLD DATE'), 8, yy + 35, '#8f1f1b');
      BTN.forEach((q, k) => { K.btn(g, q, BTN_T[k], { on: S.wait > 0 && r.pick === k, col: k === 0 ? '#d8f0c8' : k === 2 ? '#f8d8d0' : undefined }); if (S.wait > 0 && k === r.act) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const k = BTN.findIndex(q => K.hit(q, x, y, 1)); if (k < 0) return; S.r.pick = k; S.end(k === S.r.act ? 1 : 0, x, y); },
    want(S) { const q = BTN[S.r.act]; return { type: 'tap', x: q[0] + 27, y: q[1] + 8, ready: true }; } });
}

/* ---------------------------------------------------------------- 4. Gladys: build the announcement from the board ---------------------------------------------------------------- */
function announceGame(E, ctx) {
  const B = boardNow(Object.assign({}, ctx, { tier: Math.max(2, ctx.tier) }), 6), rows = B.rows, crect = j => [4 + (j % 2) * 88, 48 + Math.floor(j / 2) * 15, 84, 14];
  const stat = x => (x.st < 0 ? 'CANCELED TODAY' : x.st > 0 ? 'DELAYED ' + x.st + ' MINUTES' : 'NOW BOARDING');
  E.cap('Gladys is live. Read the board row, then build the sentence in order.');
  return shell(E, { n: 2, secs: 20 - 4 * E.d,
    start() { const cand = rows.filter(r => r.st !== 0 || r.np), r = cand.length && Math.random() < .8 ? K.pick(cand) : K.pick(rows), o = K.pick(rows.filter(x => x !== r && x.d !== r.d)) || rows[0], ep = r.np || r.p;
      const right = [hhmm(r.t), LINES[r.d].to, 'PLATFORM ' + ep, stat(r)], wrong = [hhmm(o.t === r.t ? r.t + 7 : o.t), o.d === r.d ? LINES[(r.d + 1) % 6].to : LINES[o.d].to, 'PLATFORM ' + (r.np ? r.p : (ep % 4) + 1), stat({ st: r.st === 0 ? 10 : r.st > 0 ? (Math.random() < .5 ? 0 : r.st + 5) : 0 })];
      return { row: r, right, chips: K.shuffle([...right.map((t, s) => ({ t, s, ok: 1 })), ...wrong.map((t, s) => ({ t, s, ok: 0 }))]), k: 0, err: 0 }; },
    tick(dt, S) { for (const c of S.r.chips) if (c.bad > 0) c.bad -= dt; },
    draw(g, S) {
      const r = S.r; boardRow(g, r.row, 4, 5, 172); let x = 5; const lead = ['THE ', ' TO ', '', ', '], yy = [23, 23, 32, 32];
      for (let s = 0; s < 4; s++) { if (s === 2) x = 5; x += K.text(g, lead[s], x, yy[s], K.INK) + (lead[s] ? 1 : 0); const done = s < r.k, t = done ? r.right[s] : '_'.repeat(Math.min(8, r.right[s].length)); x += K.text(g, t, x, yy[s], done ? '#2f7a2a' : K.INK, s === r.k && S.wait <= 0 ? { bg: K.GOLD } : null) + 1; if (s === 1) K.text(g, ',', x, yy[s], K.INK); }
      K.sprite(g, ['.kkk.', 'kwwwk', 'kwwwk', 'kwwwk', '.kkk.', '..k..', '..k..', '.kkk.'], { k: K.INK, w: '#b8bcc0' }, 168, 22);
      r.chips.forEach((c, j) => { const q = crect(j); K.btn(g, q, c.t, { dim: !!c.done, col: c.bad > 0 ? '#f8b0a8' : undefined }); });
    },
    down(x, y, S) { const r = S.r, j = r.chips.findIndex((c, i) => !c.done && K.hit(crect(i), x, y)); if (j < 0) return; const c = r.chips[j];
      if (c.ok && c.s === r.k) { c.done = 1; r.k++; K.spark(S.parts, x, y, K.GOLD, 4); if (r.k >= 4) S.end(Math.max(.2, 1 - .25 * r.err), 90, 28); } else { r.err++; c.bad = .35; S.buzz(); } },
    want(S) { const r = S.r, j = r.chips.findIndex(c => c.ok && c.s === r.k && !c.done); if (j < 0) return { ready: false }; const q = crect(j); return { type: 'tap', x: q[0] + 42, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- 5. the excess fare window: the right fare, then the right change ---------------------------------------------------------------- */
const W_ASK = ['# TO @, PLEASE.', '# TO @. I AM IN A RUSH.', 'COULD I HAVE # TO @?', '# TO @, IF YOU WOULD.', '@. # PLEASE.'];
function windowGame(E, ctx) {
  const krect = j => [4 + (j % 2) * 88, 124 + Math.floor(j / 2) * 17, 84, 15];
  E.cap('Find the zone, work out the fare from the card, then give the change.');
  return shell(E, { n: 3, secs: 18 - 4 * E.d,
    start() { const L = K.pick(LINES), k = K.irnd(0, 2), stop = k < 2 ? L.via[k] : L.to, z = L.z[k], ret = Math.random() < .5, who = K.pick(ctx.tier >= 3 ? ['ADULT', 'CHILD', 'SENIOR', 'ADULT'] : ['ADULT', 'CHILD', 'ADULT']);
      const full = FARE[z] * (ret ? 2 : 1) - (ret ? 1 : 0), price = who === 'ADULT' ? full : full / 2;
      const alt = K.shuffle([...new Set([FARE[z], FARE[z] * 2 - 1, FARE[z] / 2, (FARE[z] * 2 - 1) / 2, FARE[Math.min(4, z + 1)], FARE[z] * 2, price + 1, price + .5])].filter(v => v !== price && v > 0)).slice(0, 3);
      const paid = K.pick([5, 10, 20].filter(v => v > price)), change = paid - price, calt = K.shuffle([...new Set([change + 1, change - 1, change + .5, paid - alt[0], change + 2])].filter(v => v !== change && v >= 0)).slice(0, 2);
      return { L, stop, ret, who, price, paid, change, opts: [K.shuffle([price, ...alt]), K.shuffle([change, ...calt])], step: 0, err: 0, bad: -1, seed: K.irnd(1, 9000), text: K.pick(W_ASK).replace('#', (who === 'ADULT' ? 'ONE ' : 'A ' + who + ' ') + (ret ? 'RETURN' : 'SINGLE')).replace('@', stop) }; },
    draw(g, S) {
      const r = S.r; say(g, r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0, r.text, 4, 5, 172);
      K.card(g, 4, 28, 84, 62); K.R(g, 5, 29, 82, 8, K.GOLD); K.text(g, 'FARES', 8, 31, K.INK); for (let z = 1; z <= 4; z++) { K.text(g, 'ZONE ' + z, 8, 33 + z * 7, K.INK); K.text(g, K.money(FARE[z]), 84, 33 + z * 7, K.INK, { align: 'r' }); }
      K.text(g, 'RETURN: 2X LESS $1', 8, 70, '#3b4a7a'); K.text(g, 'CHILD, SENIOR: HALF', 8, 78, '#3b4a7a');
      K.card(g, 92, 28, 84, 62, '#eaf6fb'); K.R(g, 93, 29, 82, 8, '#3b82d6'); K.text(g, r.L.to + ' LINE', 96, 31, '#ffffff'); stops(LINES.indexOf(r.L)).forEach((n, k) => { K.text(g, n, 96, 43 + k * 10, K.INK); K.text(g, 'Z' + r.L.z[k], 172, 43 + k * 10, '#3b4a7a', { align: 'r' }); });
      K.text(g, 'CENTRAL = ZONE 0', 96, 78, '#8a8272');
      if (r.step === 0) K.text(g, 'TAP THE RIGHT FARE', 90, 106, K.INK, { align: 'c' }); else { K.box(g, 8, 98, 34, 15, '#9fd08a'); K.text(g, '$' + r.paid, 25, 103, '#2f5a2a', { align: 'c' }); K.text(g, 'FARE ' + K.money(r.price) + ', PAID $' + r.paid, 48, 100, K.INK); K.text(g, 'TAP THE CHANGE', 48, 108, K.INK); }
      r.opts[r.step].forEach((v, j) => { const q = krect(j); K.btn(g, q, K.money(v), { col: r.bad === j && S.flash > 0 ? '#f8b0a8' : undefined }); if (S.wait > 0 && v === (r.step ? r.change : r.price)) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, O = r.opts[r.step], j = O.findIndex((_, i) => K.hit(krect(i), x, y)); if (j < 0) return;
      if (O[j] === (r.step ? r.change : r.price)) { K.spark(S.parts, x, y, K.GOLD, 4); if (r.step === 0) { r.step = 1; r.bad = -1; } else S.end(Math.max(.2, 1 - .3 * r.err), x, y); } else { r.err++; r.bad = j; S.buzz(); if (r.err >= 3) S.end(0); } },
    want(S) { const r = S.r, j = r.opts[r.step].indexOf(r.step ? r.change : r.price), q = krect(j); return { type: 'tap', x: q[0] + 42, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- 6. lost property: the description to the shelf ---------------------------------------------------------------- */
export const THINGS = {
  UMBRELLA: ['....aa....', '..aaaaaa..', '.aaaaaaaa.', 'aaaaaaaaaa', 'a.a.kk.a.a', '....kk....', '....kk....', '....kk....', '....kk.k..', '....kkkk..'],
  HAT: ['..........', '...aaaa...', '..aaaaaa..', '..aaaaaa..', '..bbbbbb..', '..aaaaaa..', 'aaaaaaaaaa', '.aaaaaaaa.', '..........', '..........'],
  BAG: ['...kkkk...', '..k....k..', '..k....k..', 'aaaaaaaaaa', 'aaaaaaaaaa', 'aabbbbbbaa', 'aaaawwaaaa', 'aaaaaaaaaa', 'aaaaaaaaaa', '.aaaaaaaa.'],
  SCARF: ['.aaaaaaaa.', 'aabaabaaba', 'aaaaaaaaaa', '.aaaaaaaa.', '..aaa.....', '..aba.....', '..aaa.....', '..aba.....', '..aaa.....', '..a.a.....'],
  TEDDY: ['.aa....aa.', '.aaaaaaaa.', '..akaaka..', '..aaaaaa..', '..aawwaa..', '.aaaaaaaa.', 'aaaabbaaaa', 'a.aabbaa.a', '..aaaaaa..', '..aa..aa..'],
  BOOK: ['..........', '.aaaaaaaa.', '.abaaaaaa.', '.abawwwaa.', '.abaaaaaa.', '.abaaaaaa.', '.abaaaaaa.', '.abaaaaaa.', '.awwwwwww.', '.aaaaaaaa.'],
  GLOVE: ['..a.a.a...', '..a.a.a.a.', '..a.a.a.a.', 'a.aaaaaaa.', 'a.aaaaaaa.', 'aaaaaaaaa.', '.aaaaaaaa.', '..aaaaaa..', '..bbbbbb..', '..aaaaaa..'],
  FLASK: ['...kkkk...', '...wwww...', '...aaaa...', '..aaaaaa..', '..aaaaaa..', '..abbbba..', '..aaaaaa..', '..aaaaaa..', '..aaaaaa..', '..aaaaaa..'] };
export const HUES = { RED: ['#d8342e', '#8f1f1b'], BLUE: ['#3b82d6', '#234f8a'], GREEN: ['#3fae5a', '#256b37'], YELLOW: ['#f2c230', '#a8811a'], PURPLE: ['#a66bea', '#6a3fa8'], BLACK: ['#5b5566', '#2a2733'] };
export const thing = (g, kind, hue, x, y, s = 2) => K.sprite(g, THINGS[kind], { a: HUES[hue][0], b: HUES[hue][1], k: K.INK, w: '#ffffff' }, x, y, s);
const L_ASK = ['I LEFT A # ON THE 8:15.', 'HAS ANYONE HANDED IN A #?', 'A #. MY MOTHER GAVE IT TO ME.', 'IT IS A #. PLATFORM 1, I THINK.', 'A #, ABOUT SO BIG.', 'MY # WENT TO GULL POINT WITHOUT ME.', 'ONE #, PLEASE. IT IS MINE, HONEST.', 'A #. IT HAS BEEN A LONG WEEK.'];
function lostGame(E, ctx) {
  const kinds = Object.keys(THINGS), hues = Object.keys(HUES), rect = j => [5 + (j % 4) * 43, 27 + Math.floor(j / 4) * 41, 41, 39]; let lastK = '';
  E.cap('Mr. Pike says: kind first, then color. The shelf is never tidy.');
  return shell(E, { n: 4, secs: 10 - 3 * E.d,
    start() { let k = K.pick(kinds); if (k === lastK) k = kinds[(kinds.indexOf(k) + 1) % kinds.length]; lastK = k; const c = K.pick(hues), has = {}, shelf = [];
      const add = (a, b) => { if (!has[a + b]) { has[a + b] = 1; shelf.push({ k: a, c: b }); } }; add(k, c); add(k, K.pick(hues.filter(x => x !== c))); add(K.pick(kinds.filter(x => x !== k)), c); if (ctx.tier >= 3) add(k, K.pick(hues.filter(x => x !== c)));
      while (shelf.length < 8) add(K.pick(kinds), K.pick(hues)); const S2 = K.shuffle(shelf);
      return { shelf: S2, ans: S2.findIndex(q => q.k === k && q.c === c), text: K.pick(L_ASK).replace('#', c + ' ' + k), seed: K.irnd(1, 9000), pick: -1 }; },
    draw(g, S) {
      const r = S.r; say(g, r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0, r.text, 4, 5, 172);
      r.shelf.forEach((q, j) => { const b = rect(j); K.R(g, b[0], b[1], b[2], b[3], '#e6d6b4'); K.R(g, b[0], b[1] + b[3] - 5, b[2], 5, '#8a5a3a'); K.R(g, b[0], b[1] + b[3] - 5, b[2], 1, '#b07444'); thing(g, q.k, q.c, b[0] + 10, b[1] + 9); K.text(g, String(11 + j * 3), b[0] + 2, b[1] + 2, '#9a8a6a');
        if (S.wait > 0 && j === r.ans) frame(g, b, K.GOOD); else if (S.wait > 0 && j === r.pick) frame(g, b, K.BAD); });
    },
    down(x, y, S) { const j = S.r.shelf.findIndex((_, i) => K.hit(rect(i), x, y)); if (j < 0) return; S.r.pick = j; S.end(j === S.r.ans ? 1 : 0, x, y); },
    want(S) { const b = rect(S.r.ans); return { type: 'tap', x: b[0] + 20, y: b[1] + 19, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. the disruption board: re-platform so nothing clashes ---------------------------------------------------------------- */
function replatGame(E, ctx) {
  const SL = 12, X0 = 26, SW = 12.5, need = ctx.level >= 4 ? 3 : 2;
  const over = (a, b) => a !== b && a.p === b.p && a.a < b.b && b.a < a.b;
  function gen() {
    for (let tries = 0; tries < 80; tries++) {
      const tr = []; for (let p = 0; p < 4; p++) { let t = K.irnd(0, 2); while (t < SL - 1) { const len = K.irnd(2, 3); if (t + len > SL) break; tr.push({ p, f: p, a: t, b: t + len, long: p < 2 && Math.random() < .35, d: K.irnd(0, 5), late: 0 }); t += len + K.irnd(1, 3); } }
      if (tr.length < 6) continue; let ok = 0;
      for (const m of K.shuffle(tr)) { if (ok >= need) break; const to = K.shuffle([0, 1, 2, 3].filter(p => p !== m.f && (!m.long || p < 2))).find(p => tr.some(o => o !== m && !o.late && o.p === p && o.a < m.b && m.a < o.b)); if (to !== undefined) { m.p = to; m.late = 1; ok++; } }
      if (ok >= need) return tr.sort((x, y) => x.late - y.late);   /* late trains last: drawn and hit on top */
    }
    return [{ p: 1, f: 0, a: 1, b: 4, long: true, d: 0, late: 1 }, { p: 1, f: 1, a: 2, b: 5, long: false, d: 1, late: 0 }, { p: 2, f: 2, a: 5, b: 8, long: false, d: 2, late: 0 }, { p: 2, f: 3, a: 6, b: 9, long: false, d: 3, late: 1 }, { p: 0, f: 0, a: 6, b: 9, long: false, d: 4, late: 0 }, { p: 3, f: 3, a: 1, b: 4, long: false, d: 5, late: 0 }];
  }
  const trect = t => [X0 + t.a * SW + 1, 19 + t.p * 22, (t.b - t.a) * SW - 2, 18];
  E.cap('Gold trains are running late and clash. Tap a train, then a free platform. A + train is long: platforms 1 and 2 only.');
  return shell(E, { n: 1, secs: 44, pause: 1.1,
    start() { const tr = gen(); return { tr, sel: null, moves: 0, c0: tr.filter(t => tr.some(o => over(t, o))).length }; },
    timeout(S) { const r = S.r, c = r.tr.filter(t => r.tr.some(o => over(t, o))).length; S.end(.3 * (1 - c / Math.max(1, r.c0)) - .01); },
    draw(g, S) {
      const r = S.r; K.text(g, 'PLATFORM PLAN', 4, 6, K.INK); K.text(g, 'MOVES ' + r.moves + '  PAR ' + need, 176, 6, K.INK, { align: 'r' });
      for (let p = 0; p < 4; p++) { const y = 19 + p * 22; K.R(g, X0, y, 150, 18, p % 2 ? '#e2d6b8' : '#d8ccae'); for (let k = 1; k < SL; k++) K.R(g, X0 + k * SW, y, 1, 18, '#c8bc9e'); K.btn(g, [2, y, 22, 18], 'P' + (p + 1), { on: !!r.sel && r.sel.p !== p && !(r.sel.long && p >= 2), dim: !!r.sel && r.sel.long && p >= 2 }); }
      for (const t of r.tr) { const q = trect(t), bad = r.tr.some(o => over(t, o)); K.box(g, q[0], q[1], q[2], q[3], bad ? '#e8776c' : t.late ? '#f2d470' : '#8fb4f0'); K.R(g, q[0] + 1, q[1] + q[3] - 4, q[2] - 2, 2, bad ? '#8f1f1b' : '#3b4a7a');
        K.text(g, LINES[t.d].to.slice(0, 3) + (t.long ? '+' : ''), q[0] + 3, q[1] + 5, K.INK);   /* three-letter codes on purpose (CED, GUL, NOR, LAK, AIR, HIL) */ if (r.sel === t) { frame(g, q, K.INK); frame(g, [q[0] - 1, q[1] - 1, q[2] + 2, q[3] + 2], K.GOLD); } }
    },
    down(x, y, S) { const r = S.r, t = r.tr.filter(o => K.hit(trect(o), x, y)).pop(); if (t) { r.sel = r.sel === t ? null : t; return; } if (!r.sel || y < 19 || y >= 107) return; const p = Math.floor((y - 19) / 22); if (p === r.sel.p) return;
      if (r.sel.long && p >= 2) { S.buzz(); E.cap('Too long for platform ' + (p + 1) + '. Long trains: 1 or 2.'); return; } r.sel.p = p; r.sel = null; r.moves++;
      if (!r.tr.some(a => r.tr.some(b => over(a, b)))) S.end(Math.max(.4, 1 - .15 * Math.max(0, r.moves - need)), 90, 60); },
    want(S) { const r = S.r; if (r.sel && r.sel.p !== r.sel.f) return { type: 'tap', x: 12, y: 28 + r.sel.f * 22, ready: true };
      for (const t of r.tr) { if (t.p === t.f) continue; const q = trect(t); for (let x = q[0] + 4; x < q[0] + q[2] - 2; x += 5) if (r.tr.filter(o => K.hit(trect(o), x, q[1] + 9)).pop() === t) return { type: 'tap', x, y: q[1] + 9, ready: true }; }
      const t = r.tr.find(o => o.p !== o.f); if (!t) return { ready: false }; const q = trect(t); return { type: 'tap', x: q[0] + q[2] / 2, y: q[1] + 9, ready: true }; } });
}

/* ---------------------------------------------------------------- 8. hold the connection, or right away ---------------------------------------------------------------- */
function holdGame(E, ctx) {
  const HB = [[8, 91, 78, 16], [94, 91, 78, 16]], B = boardNow(ctx, 6); let lastHold = null;
  E.cap('Ada: "A minute for twelve people is a kindness. Six minutes is a habit."');
  return shell(E, { n: 4, secs: 11.5 - 3 * E.d,
    start(i) { let c = null; for (let k = 0; k < 30; k++) { const late = K.irnd(1, 8), conn = K.irnd(2, 24), gap = K.pick([10, 15, 20, 30, 40, 60]), hold = late <= 3 || (late <= 5 && gap >= 30 && conn >= 10); c = { late, conn, gap, hold }; if (hold !== lastHold || k > 20 || (i > 1 && Math.random() < .3)) break; }
      lastHold = c.hold; const row = B.rows[i % B.rows.length]; return Object.assign(c, { from: K.pick(LINES.filter(L => L !== LINES[row.d])).to, to: LINES[row.d].to, pick: -1 }); },
    draw(g, S) {
      const r = S.r; K.box(g, 120, 4, 62, 13, '#3f6a52'); K.R(g, 121, 8, 60, 4, '#f4e9cf'); for (let x = 124; x < 178; x += 9) K.R(g, x, 8, 6, 4, '#a9d8ef');
      K.text(g, 'YOURS: ' + r.to, 4, 5, K.INK); K.text(g, 'READY TO GO', 4, 12, '#2f7a2a'); K.text(g, 'IN FROM ' + r.from + ': ' + r.late + ' MIN LATE', 4, 21, '#8f1f1b');
      for (let j = 0; j < Math.min(r.conn, 14); j++) man(g, 4 + j * 6, 28, j); K.text(g, r.conn + ' TO CONNECT', 176, 30, K.INK, { align: 'r' }); K.text(g, 'NEXT TRAIN TO ' + r.to + ': ' + r.gap + ' MIN', 4, 39, K.INK);
      K.card(g, 4, 47, 172, 40, '#eaf6fb'); ['HOLD: 3 MIN LATE OR LESS.', 'ALSO HOLD AT 4 OR 5 MIN LATE, IF 10+', 'CONNECT AND THE NEXT IS 30+ MIN AWAY.', 'OTHERWISE: RIGHT AWAY.'].forEach((l, k) => K.text(g, l, 8, 51 + k * 8, k === 3 ? '#8f1f1b' : K.INK));
      HB.forEach((q, k) => { K.btn(g, q, k ? 'RIGHT AWAY' : 'HOLD IT', { on: S.wait > 0 && r.pick === k }); if (S.wait > 0 && k === (r.hold ? 0 : 1)) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const k = HB.findIndex(q => K.hit(q, x, y, 1)); if (k < 0) return; S.r.pick = k; S.end(k === (S.r.hold ? 0 : 1) ? 1 : 0, x, y); },
    want(S) { const q = HB[S.r.hold ? 0 : 1]; return { type: 'tap', x: q[0] + 39, y: q[1] + 8, ready: true }; } });
}

/* ---------------------------------------------------------------- the set piece: board the 8:15 ---------------------------------------------------------------- */
const CALLS = ['Tickets, please.', 'Tickets and passes, please.', 'Good morning. Tickets, please.', 'All tickets, please.'];
function walk(x, y, ms = 3200) {
  const p = G.player, sc = G.scene; let ok = false; try { ok = !!p.goTo(G.world, x, y, { snap: 8 }); } catch (e) { ok = false; }
  return new Promise(res => { const t0 = performance.now(); const tick = () => { if (G.scene !== sc) return res(); const dd = Math.hypot(p.x - x, p.y - y), el = performance.now() - t0; if (dd < .55) return res();
    if (!ok || el > ms || (el > 700 && !p.path)) { p.path = null; p.x = x; p.y = y; return res(); } setTimeout(tick, 70); }; tick(); });
}
/** the `run` step: onto the train, down the aisle bay by bay (one inspection game per bay), off again where you stood. -> mean quality, or null when the player stopped a game */
async function boardTrain(ctx) {
  const p = G.player, from = G.scene.id, back = { x: p.x, y: p.y, dir: p.dir }; let sum = 0, n = 0, quit = false;
  const B = boardNow(ctx, 6), train = (ctx.data && ctx.data.train) || timetable(ctx.shift && ctx.shift.in ? Math.floor(ctx.shift.in) : 77).find(r => r.t === 495) || B.rows[0];
  try {
    await G.go('int:' + ROOM); const sc = G.scene, C = sc.commuter;
    if (C) { toast(`Coach B of the ${hhmm(train.t)} to ${nice(LINES[train.d].to)}. Work down the aisle.`, 'info', 3000);
      const bays = C.bays.slice(0, ctx.tier >= 3 ? 4 : 3);
      for (let i = 0; i < bays.length && !quit; i++) { const b = bays[i]; if (G.scene !== sc) break; await walk(b.x, b.y); try { p.dir = 1; p.faceTo(b.x, b.y - 2); bubble(p, K.pick(CALLS), 1300); } catch (e) { /* cosmetic */ }
        /* portrait: the game sheet covers the lower screen, so the camera looks a little past the bay and the passengers show above the sheet */
        try { if (innerWidth <= innerHeight * 1.15) G.camTarget = { x: b.x + 3.4, y: b.y + 2.4, z: 0 }; if (C.glow) C.glow(i); } catch (e) { /* cosmetic */ }
        const q = await ctx.play('inspect', { data: { seeds: b.seeds, train, bay: i + 1, of: bays.length } }); G.camTarget = null; if (q === null || q === undefined) quit = true; else { sum += q; n++; } }
      if (!quit && G.scene === sc) await walk(C.door.x, C.door.y); }
  } catch (e) { console.error(e); }
  G.camTarget = null; try { if (G.scene.id !== from) await G.go(from, back); } catch (e) { console.error(e); }
  if (quit) { toast('You stepped off before the end of the coach. The ticket is still open.', 'info', 3200); return null; }
  toast('Back on Platform 1. Now see it away.', 'good', 2600); return n ? sum / n : .6;
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: 'station_agent', rooms: [ROOM],
  tiers: [
    { name: 'Platform Assistant', does: 'Read the board for travelers, shut the doors and flag trains away, check tickets on the 8:15', tease: [
      { who: 'tick', text: 'One day Gladys is yours. She bites. Not today.' }, { who: 'ada', text: 'The gate till is not a toy. Next grade, you will count it.' },
      { who: 'ada', text: 'Read the labels on the lost property shelf. You will be matching them soon enough.' }, { who: 'tick', text: 'See the big board? Somebody moves those trains about. Not you. Yet.' }] },
    { name: 'Station Agent', welcome: { by: "ada", text: "Station Agent. Gladys the announcer and the fare window are yours now. Fenn shows you the fares, I show you Gladys." }, does: 'Announcements on Gladys, excess fares and change at the gate, lost property claims, used and missing tickets', tease: [
      { who: 'ada', text: 'When a train runs late, somebody decides who waits. Watch how I do it.' }, { who: 'tick', text: 'Platform changes! I only read them out. A Senior Agent makes them.' },
      { who: 'ada', text: 'A railcard has a face on it. Senior Agents check the face.' }] },
    { name: 'Senior Agent', welcome: { by: "tick", text: "Senior. The disruption board, and the holds. I will stand next to you the first time a train runs late." }, does: 'Re-platform the board when trains run late, hold or release connections, railcards and off-peak tickets' }],
  tasks: [
    { id: 'board_train', name: 'Board Coach B: Tickets, Please', station: 'platform_edge', minutes: 8, anim: 'talk', bonus: 2, tier: 1 },
    { id: 'sell_fare', name: 'Sell an Excess Fare', station: 'ticket_gate', minutes: 3, anim: 'talk', bonus: .75, tier: 2 },
    { id: 'match_lost', name: 'Find It on the Shelf', station: 'lost_property', minutes: 3, anim: 'work', bonus: .75, tier: 2 },
    { id: 'gladys', name: 'Make the Announcement', station: 'announcer_booth', minutes: 3, anim: 'talk', bonus: .75, tier: 2 },
    { id: 'replatform', name: 'Re-platform the Board', station: 'announcer_booth', minutes: 5, anim: 'read', bonus: 1.5, tier: 3 },
    { id: 'hold_call', name: 'Hold It, or Right Away?', station: 'platform_edge', minutes: 2, anim: 'talk', bonus: 1, tier: 3 }],
  firstDay: { by: "ada", hello: "First day. Tick shows you the doors, Fenn the desk. I watch the clock. Trains leave on the second, with or without us.",
    phases: { open: "First light. Doors and questions. Nobody is awake but the trains.", build: "The commuters are coming. Read the board before they ask.", rush: "The 8:15. You ride Coach B and check tickets. Step on.", lull: "Quiet now. Lost property and the fare window.", close: "Handover. Leave the platform as you found it." }, bye: "On time, all day. Same again tomorrow." },
  games: {
    desk: { teach: { by: "fenn", lines: ["Read what they ask. Then read the board.", "The line map shows which train calls where.", "Tap the train that gets them there."] }, title: 'The Information Desk', hint: 'Read the board and the line map. Tap the train that answers the question.', tier: 1, tall: true, make: deskGame },
    dispatch: { teach: { by: "tick", lines: ["Tap a door to shut it. Only when nobody is in it.", "Somebody still boarding? Wait a breath.", "All doors shut: raise the flag on the green."] }, title: 'See It Away', hint: 'Tap a door when nobody is in it. All shut: flag on the green.', tier: 1, make: dispatchGame },
    inspect: { teach: { by: "ada", lines: ["The card on the right is today: date, train, stops.", "Good ticket: PUNCH. None or wrong stop: SELL FARE.", "Old date or already used: PENALTY."] }, title: 'Tickets, Please', hint: 'Check the ticket against the card: punch it, sell a fare, or a penalty.', tier: 1, tall: true, make: inspectGame, verdicts: ['Read the card again', 'A few got by', 'A clean coach', 'Not one got past you'] },
    announce: { teach: { by: "ada", lines: ["The board row has the facts: time, place, platform.", "Tap the pieces in the order you would say them.", "Gladys repeats exactly what you build. Exactly."] }, title: 'Gladys Is Live', hint: 'Tap the pieces of the announcement in order. The board row has the facts.', tier: 2, make: announceGame },
    window: { teach: { by: "fenn", lines: ["Find their zone on the fare card.", "Tap that fare. Then the change from what they gave.", "Count it twice. The till remembers."] }, title: 'Excess Fares', hint: 'Tap the right fare from the card, then the right change.', tier: 2, tall: true, make: windowGame },
    lost: { teach: { by: "gordon", lines: ["Kind first, then color. Both must match.", "A blue umbrella is not a black one.", "Tap the thing they describe. Only that one."] }, title: 'Lost Property', hint: 'Tap the thing they describe: the right kind AND the right color.', tier: 2, make: lostGame },
    replat: { teach: { by: "tick", lines: ["Gold trains are late and sit on top of another.", "Tap a gold train, then a platform that is free.", "A + train is long: platforms 1 and 2 only."] }, title: 'The Disruption Board', hint: 'Tap a late train, then a platform where it clashes with nothing.', tier: 3, make: replatGame, verdicts: ['Still a clash', 'It runs, just', 'A tidy board', 'Ada could not do better'] },
    hold: { teach: { by: "ada", lines: ["Read how many are connecting, and how late.", "The rule on the card says when a hold is worth it.", "HOLD or RIGHT AWAY. Decide by the numbers."] }, title: 'Hold the Connection?', hint: 'Read the numbers against the rule: hold the train, or right away.', tier: 3, make: holdGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    /* clocked in down in the hall (job.deskRoom): the old desk step is gone, so point the way up to the platforms (the work engine spawns nothing until you are there) */
    try { if (G.scene && G.scene.id === 'int:central_station') { toast('Up through the gates: your shift is on Platform 1.', 'info', 4200); G.navGoals.set({ room: 'central_station:platforms', label: 'Up to the platforms: your shift is on Platform 1', short: 'the platforms', name: 'the platforms', done: () => G.scene.id === 'int:central_station:platforms' }); } } catch (e) { /* optional */ }
    const ask = title => ({ title, custAt: { tag: 'station_info' }, steps: [s('which_platform', { game: 'desk' })] });
    const train = (title, runner) => ({ title, steps: [t >= 2 && s('gladys', { game: 'announce' }), s('dispatch', { game: 'dispatch', data: { runner: !!runner, name: title.toUpperCase().slice(0, 30) } })] });
    const fare = { id: 'fare', tier: 2, every: [26, 38], first: 9, patience: 130, make: () => ({ title: 'No ticket at the gate', custAt: { tag: 'ticket_gate' }, steps: [s('sell_fare', { game: 'window' })] }) };
    const gate = { id: 'gate', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1); return n % 3 === 0 ? { title: 'A ticket is stuck in the validator', steps: [s('stuck_ticket')] } : n % 3 === 1 ? train(K.pick(['A local is ready on Platform 1', 'The stopping train wants away'])) : ask('Somebody by the board looks lost'); } };
    return [
      { id: 'open', name: 'First light', share: .12, say: 'Ada: "Good morning. You are four minutes early. Naturally."', must: [
        { id: 'first_ask', make: () => ask('The first traveler of the day') },
        { id: 'six42', make: () => train('The 6:42 (Mrs. Santos is running)', true) }] },
      { id: 'build', name: 'Morning build-up', share: .2, say: 'Tick: "The train now approaching... I do the pause for dramatic reasons."', stream: [
        { id: 'ask', every: [20, 30], first: 2, patience: 110, make: () => ask(K.pick(['Somebody is lost', 'A traveler at the help point', 'A tourist with a paper map'])) },
        { id: 'train', every: [18, 26], first: 8, make: () => train(K.pick(['A train is in on Platform 1', 'The stopping train is ready', 'Doors open on Platform 1'])) }, fare, gate] },
      { id: 'rush', name: 'The 8:15', share: .3, say: 'Ada: "The 8:15. Along the train, not at it. Then get on it."', stream: [
        /* the set piece, twice at most: the 8:15 itself, then (late in the rush) the next long train on the board */
        { id: 'board', every: [60, 75], first: 1, limit: 2, make(w) { const tt = timetable(w.sh && w.sh.in ? Math.floor(w.sh.in) : 77), second = (w.n['rush:board'] || 0) >= 1, tr = (second && tt.find(r => r.t > 515 && r.st >= 0 && r.d < 4)) || tt.find(r => r.t === 495) || tt[0], nm = hhmm(tr.t).replace(/^0/, '').replace(':', ':'), to = LINES[tr.d].to;
          return { title: 'The ' + nm + ' to ' + nice(to), steps: [t >= 3 && s('hold_call', { game: 'hold' }), s('board_train', { run: boardTrain, as: 'inspect', data: { train: tr } }), s('dispatch', { game: 'dispatch', name: 'Give the ' + nm + ' the Right-Away', data: { name: 'THE ' + hhmm(tr.t) + ' TO ' + to } })] }; } },
        { id: 'ask', every: [16, 24], first: 5, patience: 100, make: () => ask(K.pick(['A commuter in a hurry', 'Two questions at once', 'Somebody missed their train'])) },
        { id: 'train', every: [24, 32], first: 30, make: () => train('A local squeezes in behind it') }, Object.assign({}, fare, { every: [22, 30], first: 14 }), gate] },
      { id: 'lull', name: 'Mid-morning lull', share: .2, say: 'Tick: "Quiet. Gladys and I are in the booth if the board misbehaves."', stream: [
        { id: 'lost', tier: 2, every: [18, 28], first: 2, patience: 140, make: () => ({ title: 'Somebody wants something back', custAt: { tag: 'lost_property' }, steps: [s('match_lost', { game: 'lost' })] }) },
        { id: 'replat', tier: 3, every: [34, 48], first: 5, make: () => ({ title: 'A late train: the board will clash', steps: [s('replatform', { game: 'replat' }), s('gladys', { game: 'announce', name: 'Announce the Changes' })] }) },
        { id: 'ask', every: [28, 40], first: 6, patience: 120, make: () => ask('A day tripper with a map') },
        { id: 'train', every: [28, 36], first: 10, make: () => train('A quiet departure') }, gate,
        { id: 'log', filler: 1, make: () => ({ title: 'Handed in on Platform 1', steps: [s('log_lost')] }) }] },
      { id: 'close', name: 'Handover', share: .18, say: 'Ada: "Hand the platform over as you found it. Preferably better."', must: [
        t >= 2 ? { id: 'shelf', make: () => ({ title: 'Lost property: the last claim', steps: [s('match_lost', { game: 'lost' })] }) } : { id: 'last_ask', make: () => ask('One last question') },
        { id: 'plan', tier: 3, make: () => ({ title: 'The afternoon plan', steps: [s('replatform', { game: 'replat', name: 'Check the Afternoon Board' })] }) },
        { id: 'last', make: () => train('The 12:52: your last train') }], stream: [gate] }];
  },
  goals: [
    { id: 'ontime', text: 'Every train away clean: 2 stars or better', bonus: 4, test: q => q.count('dispatch') > 0 && q.min('dispatch') >= .55 },
    { id: 'coach', text: 'A clean Coach B on the 8:15', bonus: 5, test: q => q.count('inspect') > 0 && q.min('inspect') >= .8 },
    { id: 'desk', text: 'Every traveler sent the right way', bonus: 4, test: q => q.count('desk') >= 2 && q.avg('desk') >= .85 },
    { id: 'nocold', text: 'Nobody gives up waiting', bonus: 3, test: q => q.missed === 0 && q.tasks >= 4 },
    { id: 'lists', text: 'Both checklists finished', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'till', tier: 2, text: 'The gate till balances', bonus: 4, test: q => q.count('window') > 0 && q.avg('window') >= .85 },
    { id: 'board', tier: 3, text: 'No clash left on the board', bonus: 5, test: q => q.count('replat') > 0 && q.min('replat') >= .7 }],
  pace: 4,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  desk: ["Ada: \"Every one sent the right way. That is the whole job.\"", "Ada: \"A few went to the wrong platform. They will be back.\""],
  dispatch: ["Tick: \"Doors shut, flag up, away on the second. Lovely.\"", "Tick: \"She left late. Watch the doors, then the clock.\""],
  inspect: ["The coach is done. Nobody rode free and nobody paid twice.", "A few got past you. The next inspector will not be so kind."],
  announce: ["Gladys crackles, and for once the whole hall understood her.", "Half the hall is now on the wrong platform. Gladys blames you."],
  window: ["Ada: \"Right fare every time. The till will balance tonight.\"", "Ada: \"The till is out. Read the fare table once more.\""],
  lost: ["Everything went home with the right owner.", "Somebody left with the wrong umbrella. It happens."],
  replat: ["Tick: \"Nothing clashes. You could run this board.\"", "Tick: \"Two trains on one platform. We do not do that here.\""],
  hold: ["Ada: \"Good calls. A held train is a promise kept.\"", "Ada: \"Not the calls I would have made. Think of who is waiting.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
