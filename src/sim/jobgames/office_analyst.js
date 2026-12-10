// office_analyst.js — the OFFICE ANALYST as its own little game (docs/JOBS_OVERHAUL.md). Worker C.
//
// DESIGN. The fantasy: the fourteenth floor of Hartwell & Finch, where a number is either right or it is lying, and you are the one who can tell. Core loop: a report
// is a chain of real desk work: check the sheet (the sums are real: find the total, or the cell, that does not add up), build the chart from the table (drag every bar
// to its value), collate the print-out in page order (and leave the misprints in the tray), carry it in. Between reports the inbox fills and has to be triaged by
// urgency and owner. Over a shift the reports come faster and the board pack makes the afternoon a deadline; the slump after it is slower desk work and one coffee run.
// Tier 2 (Analyst) adds looking forward and speaking up: the forecast (read the pattern in the numbers and set the next dot) and the meeting (Ms. Hartwell asks a
// question: pick the slide that answers it, then point at the answer). Tier 3 (Senior analyst) is responsibility: expense claims judged against the policy on the
// wall (approve, reject, send back) and the staffing plan (give every project somebody with enough free hours). The set piece people remember: the meeting.
// One question, three slides, and Ms. Hartwell waiting.
import { K } from '../_jobkit.js';
import { rounds, tick, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const REPORTS = [['OFFICE SUPPLIES', ['PENS', 'PAPER', 'TONER', 'CLIPS', 'MUGS']], ['FERRY TICKETS', ['ADULT', 'CHILD', 'BIKE', 'DOG', 'SEASON']], ['HARBOR FEES', ['TUGS', 'YACHTS', 'FERRY', 'CRANES', 'PILOTS']], ['CAFE SALES', ['LATTE', 'TEA', 'MOCHA', 'BUNS', 'PIE']],
  ['PARK EVENTS', ['CHESS', 'YOGA', 'BANDS', 'FAIRS', 'RUNS']], ['LIBRARY LOANS', ['KIDS', 'CRIME', 'COOKS', 'MAPS', 'FILMS']], ['TRAM RIDERS', ['LINE 1', 'LINE 2', 'LINE 3', 'LINE 4', 'NIGHT']], ['MARKET STALLS', ['FISH', 'FRUIT', 'BREAD', 'CHEESE', 'PLANTS']]];
const MAIL = [
  ['MS. HARTWELL', 'FIGURES BY NOON TODAY', 0], ['CLIENT: BAY FERRY', 'URGENT: INVOICE IS WRONG', 0], ['MS. HARTWELL', 'BOARD PACK DUE AT 5 TODAY', 0], ['TAV', 'NEED YOUR SLIDE IN 10 MIN', 0], ['MS. FINCH', 'SHOW ME ROW NINE. TODAY.', 0], ['LUCIA', 'MEETING MOVED TO RIGHT NOW', 0],
  ['TAV', 'FUN RUN SIGN-UP NEXT MONTH', 1], ['LUCIA', 'FYI: NEW COLOR CODES', 1], ['STAFF OFFICE', 'HOLIDAY FORM, DUE IN MARCH', 1], ['MS. HARTWELL', 'THOUGHTS FOR NEXT QUARTER', 1], ['NEWSLETTER', 'THE 14TH FLOOR WEEKLY', 1], ['TAV', 'LUNCH SOMETIME NEXT WEEK?', 1],
  ['PRIZE DESK', 'YOU HAVE WON A YACHT!!!', 2], ['HOT DEALS', '90% OFF SPREADSHEETS', 2], ['A PRINCE', 'A BUSINESS PROPOSAL', 2], ['CLICK HERE', 'FREE MONEY INSIDE $$$', 2], ['LUCKY SPIN', 'CLAIM YOUR FREE FERN NOW', 2], ['DR. MIRACLE', 'ONE WEIRD TRICK FOR SUMS', 2],
  ['FACILITIES', 'PRINTER TONER IS LOW', 3], ['RECEPTION', 'WHO HAS THE KEY TO 14B?', 3], ['LUCIA', 'WE ARE OUT OF HIGHLIGHTERS', 3], ['BUILDING', 'LIGHT OUT IN THE KITCHEN', 3], ['TAV', 'THE GOOD STAPLER IS GONE', 3], ['COURIER', 'PARCEL AT THE FRONT DESK', 3]];
const FAKES = [['MS. HARTWEL1', 'BUY GIFT CARDS. URGENT.', 2], ['1T SUPPORT', 'SEND YOUR PASSWORD NOW', 2]];
const SLIDES = { month: ['BY MONTH', ['JAN', 'FEB', 'MAR', 'APR']], product: ['BY PRODUCT', null], office: ['BY OFFICE', ['BAY', 'HILL', 'DOCK', 'PARK']], team: ['BY TEAM', ['SALES', 'AUDIT', 'TAX', 'IT']] };
const ASKS = [['WHICH MONTH WAS OUR BEST?', 'month', 1], ['WHICH MONTH WAS THE WORST?', 'month', -1], ['WHAT SELLS THE MOST?', 'product', 1], ['WHAT SELLS THE LEAST?', 'product', -1], ['WHICH OFFICE COSTS THE MOST?', 'office', 1], ['WHICH OFFICE IS CHEAPEST?', 'office', -1], ['WHICH TEAM IS THE BIGGEST?', 'team', 1], ['WHICH TEAM IS THE SMALLEST?', 'team', -1]];
const CLAIMS = { meal: ['LUNCH WITH A CLIENT', 'DINNER AT THE GULL', 'WORKING BREAKFAST', 'SOUP ON THE FERRY'], taxi: ['TAXI TO THE DOCKS', 'TAXI FROM THE AIRPORT', 'TAXI IN THE RAIN', 'LATE TAXI HOME'], hotel: ['HOTEL, AUDIT TRIP', 'HOTEL, HARBOR MEETING', 'HOTEL, CLIENT VISIT'], gift: ['A FERN FOR A CLIENT', 'GIFT: BOX OF MINTS', 'GIFT: A GOLD PEN', 'A SCARF FOR THE BOSS'] };
const LIMIT = { meal: 40, taxi: 30, hotel: 150 };
const STAFF = ['TAV', 'LUCIA', 'GIDEON', 'YOU', 'PRIYA', 'OMAR'];
const PROJECTS = ['FERRY AUDIT', 'BOARD PACK', 'TAX RETURN', 'HARBOR BID', 'PAYROLL RUN', 'YEAR-END', 'GRANT REPORT', 'TRAM STUDY', 'BUDGET DRAFT', 'FISH HALL BOOKS'];
const rep = ctx => REPORTS[ctx.data && ctx.data.rep >= 0 ? ctx.data.rep % REPORTS.length : K.irnd(0, REPORTS.length - 1)];

/* ---------- 1. the sheet: find what does not add up ---------- */
function sheet(E, ctx) {
  const lv = ctx.level, mode = lv >= 3 ? 2 : lv >= 2 ? 1 : 0, rp = rep(ctx), CX = [46, 75, 104], TX = 134;
  E.cap(mode === 2 ? 'One number was typed wrong. Its row AND its column are off. Tap it.' : mode === 1 ? 'One total is wrong, across or down. Tap it.' : 'Add each row. Tap the total that is wrong.');
  return rounds(E, { n: 3, time: mode ? 17 : 15, by: 96,
    make() {
      const hi = mode ? 20 : 9, rows = K.sample(rp[1], 3), V = rows.map(() => [0, 1, 2].map(() => K.irnd(mode ? 3 : 1, hi))), rt = V.map(r => r[0] + r[1] + r[2]), ct = [0, 1, 2].map(c => V[0][c] + V[1][c] + V[2][c]), D = V.map(r => r.slice());
      let ans; const off = K.pick([-2, -1, 1, 2, 10, -10].filter(o => mode || Math.abs(o) < 10));
      if (mode === 2) { const r = K.irnd(0, 2), c = K.irnd(0, 2); D[r][c] = Math.max(1, D[r][c] + (D[r][c] + off < 1 ? Math.abs(off) : off)); ans = ['d', r, c]; }
      else if (mode === 1 && Math.random() < .5) { const c = K.irnd(0, 2); ct[c] += off; ans = ['c', 3, c]; } else { const r = K.irnd(0, 2); rt[r] = Math.max(1, rt[r] + (rt[r] + off < 1 ? 2 : off)); ans = ['r', r, 3]; }
      return { rows, D, rt, ct, ans, pick: null, true: [V.map(r => r[0] + r[1] + r[2]), [0, 1, 2].map(c => V[0][c] + V[1][c] + V[2][c])] };
    },
    cellAt(x, y) { const r = y >= 24 && y < 78 ? Math.floor((y - 24) / 18) : y >= 78 && y < 97 && mode ? 3 : -1, c = x >= TX - 2 ? 3 : x >= 46 && x < 133 ? Math.floor((x - 46) / 29) : -1; return r < 0 || c < 0 ? null : [r, c]; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#dfe6ea'); box(g, 3, 9, 174, mode ? 89 : 71, '#fff'); R(g, 4, 10, 172, 13, '#3a6a7a'); T(g, rp[0].split(' ')[0], 7, 14, '#fff'); ['JAN', 'FEB', 'MAR'].forEach((m, c) => T(g, m, CX[c] + 24, 14, '#cfe3e6', { align: 'r' })); T(g, 'TOTAL', 172, 14, '#ffd84a', { align: 'r' });
      const cell = (rr, cc, v, tot) => { const x = cc === 3 ? TX : CX[cc], y = 24 + rr * 18, w = cc === 3 ? 42 : 28, isA = S.fb > 0 && r.ans[1] === rr && r.ans[2] === cc, isP = r.pick && r.pick[0] === rr && r.pick[1] === cc; R(g, x, y, w, 17, isA ? '#bfe8b0' : isP ? '#ffb0a0' : tot ? '#fff4c8' : (rr % 2 ? '#f2f5f7' : '#fff')); T(g, v, x + w - 4, y + 6, tot ? '#7a4a2b' : INK, { align: 'r' }); };
      r.rows.forEach((n, k) => { R(g, 4, 24 + k * 18, 41, 17, '#e4ecf0'); T(g, n, 7, 30 + k * 18, '#3a6a7a'); r.D[k].forEach((v, c) => cell(k, c, v)); cell(k, 3, r.rt[k], true); });
      if (mode) { R(g, 4, 78, 41, 17, '#e4ecf0'); T(g, 'TOTAL', 7, 84, '#7a4a2b'); r.ct.forEach((v, c) => cell(3, c, v, true)); R(g, TX, 78, 42, 17, '#e4ecf0'); }
      for (let k = 0; k <= (mode ? 4 : 3); k++) R(g, 4, 23 + k * 18, 172, 1, '#b8c8d0'); [45, 74, 103, 132].forEach(x => R(g, x, 23, 1, mode ? 73 : 55, '#b8c8d0'));
    },
    down(r, x, y, S) {
      const c = this.cellAt(x, y); if (!c) return; if (mode < 2 && c[1] < 3 && c[0] < 3) return; if (mode === 0 && c[0] === 3) return; if (c[0] === 3 && c[1] === 3) return; if (mode === 2 && (c[0] === 3 || c[1] === 3)) return;
      r.pick = c; const ok = c[0] === r.ans[1] && c[1] === r.ans[2]; S.spark(x, y, ok); S.end(ok ? 1 : 0, ok ? K.pick(['GOOD CATCH', 'IT WAS LYING', 'FOUND IT']) : r.ans[0] === 'd' ? 'THE GREEN ONE WAS TYPED WRONG' : (r.ans[0] === 'r' ? 'THAT ROW' : 'THAT COLUMN') + ' ADDS TO ' + (r.ans[0] === 'r' ? r.true[0][r.ans[1]] : r.true[1][r.ans[2]]));
    },
    want(r) { const cc = r.ans[2], rr = r.ans[1]; return { type: 'tap', x: cc === 3 ? TX + 21 : CX[cc] + 14, y: 24 + rr * 18 + 8, ready: true }; },
  });
}

/* ---------- 2. the inbox: urgency and owner ---------- */
function inbox(E, ctx) {
  const four = ctx.tier >= 2, labels = four ? ['Do now', 'Later', 'Junk', 'To Gideon'] : ['Do now', 'Later', 'Junk'], pool = MAIL.filter(m => four || m[2] < 3).concat(ctx.level >= 3 ? FAKES : []);
  let deck = []; const per = four ? [0, 1, 2, 3] : [0, 1, 2]; per.forEach(b => deck.push(...K.sample(pool.filter(m => m[2] === b), 2))); if (ctx.level >= 3) deck[deck.findIndex(m => m[2] === 2)] = K.pick(FAKES); deck = K.shuffle(deck).slice(0, 7); const N = deck.length;
  E.cap('Today or urgent: Do now. No rush: Later.' + (four ? ' Keys, supplies, repairs: Gideon.' : '') + (ctx.level >= 3 ? ' Check who it is really from.' : ''));
  let S; const fl = E.bins(labels, i => { if (!S || S.fb > 0 || S.done) return; const ok = i === S.r.m[2]; fl(i, ok); S.touched = true; S.spark(90, 60, ok); S.end(ok ? 1 : 0, ok ? K.pick(['FILED', 'RIGHT TRAY', 'GOOD CALL']) : 'THAT ONE: ' + labels[S.r.m[2]].toUpperCase()); });
  S = rounds(E, { n: N, time: 48 / N, by: 96,
    make(i) { return { m: deck[i], lines: K.wrap(deck[i][1], 14).slice(0, 3), left: N - i }; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#5b6a7a'); box(g, 3, 9, 174, 99, '#dfe6ea'); R(g, 4, 10, 172, 11, '#3a6a7a'); T(g, 'INBOX', 8, 13, '#fff'); T(g, r.left + ' UNREAD', 172, 13, '#ffd84a', { align: 'r' });
      for (let k = 0; k < Math.min(3, r.left - 1); k++) box(g, 14 + k * 3, 30 + k * 3 - 6, 150, 60, '#f2f5f7', '#9ab0b8');
      const sx = Math.round(Math.max(0, .2 - S.age) * 500); K.card(g, 10 + sx, 28, 160, 64, '#fff');
      K.sprite(g, ['aaaaaaaaaaaa', 'abbbbbbbbbba', 'ababbbbbbaba', 'abbabbbbabba', 'abbbaaaabbba', 'abbbbbbbbbba', 'abbbbbbbbbba', 'aaaaaaaaaaaa'], { a: INK, b: '#fff4c8' }, 15 + sx, 33, 1);
      T(g, 'FROM:', 32 + sx, 33, '#7a8a90'); T(g, r.m[0], 54 + sx, 33, '#3a6a7a'); R(g, 14 + sx, 44, 152, 1, '#c8d0d8'); r.lines.forEach((l, k) => T(g, l, 90 + sx, (r.lines.length > 2 ? 48 : 53) + k * 13, INK, { align: 'c', s: 2 }));
    },
    want(r) { return { type: 'bin', i: r.m[2], ready: true }; },
  });
  return S;
}

/* ---------- 3. build the chart: every bar to its value ---------- */
function chart(E, ctx) {
  const lv = ctx.level, n = lv >= 3 ? 5 : 4, step = lv >= 2 ? 5 : 10, rp = rep(ctx), X0 = 84, BW = n === 5 ? 15 : 19, PIT = n === 5 ? 18 : 23, Y0 = 93, DONE = [4, 88, 62, 18];
  E.cap('Drag each bar up to the number in the table. Then Done.');
  const yOf = v => Y0 - v * .8, col = ['#4f7df0', '#e05a3a', '#3fae5a', '#f2c230', '#a66bea'];
  return rounds(E, { n: 1, time: 36, by: 60, pause: 1.2,
    make() { const names = K.sample(rp[1], n), vals = []; while (vals.length < n) { const v = K.irnd(2, 100 / step - 1) * step; if (vals[vals.length - 1] !== v) vals.push(v); } return { names, vals, cur: vals.map(() => 0), drag: -1 }; },
    barAt(x) { const k = Math.floor((x - X0 + 2) / PIT); return x >= X0 - 2 && k >= 0 && k < n ? k : -1; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#dfe6ea'); K.card(g, 4, 10, 62, 16 + n * 11, PAPER); T(g, rp[0].split(' ')[0], 35, 13, '#b8452f', { align: 'c' }); r.names.forEach((nm, k) => { R(g, 7, 22 + k * 11, 4, 5, col[k]); T(g, nm, 13, 22 + k * 11, INK); T(g, r.vals[k], 63, 22 + k * 11, INK, { align: 'r' }); });
      box(g, 70, 9, 107, 97, '#fff'); for (let v = 0; v <= 100; v += 20) { R(g, X0 - 3, yOf(v), 94, 1, v ? '#d8e0e4' : INK); T(g, v, X0 - 5, yOf(v) - 2, '#7a8a90', { align: 'r' }); }
      r.cur.forEach((v, k) => { const x = X0 + k * PIT, h = Math.round(v * .8), res = S.fb > 0; R(g, x, Y0 - 80, BW, 80, k === r.drag ? '#fff4c8' : '#f5f7f8'); if (h) box(g, x, Y0 - h, BW, h + 1, col[k]); else R(g, x, Y0 - 2, BW, 2, col[k]); R(g, x + 2, Y0 - h - 3, BW - 4, 3, INK);
        if (v) T(g, v, x + BW / 2, Y0 - h - 10, INK, { align: 'c' }); T(g, r.names[k].slice(0, n === 5 ? 3 : 4), x + BW / 2, Y0 + 3, '#3a6a7a', { align: 'c' }); if (res) { R(g, x - 1, yOf(r.vals[k]), BW + 2, 1, v === r.vals[k] ? GOOD : BAD); } });
      K.btn(g, DONE, 'DONE', { col: '#ffd84a' });
    },
    set(r, y) { r.cur[r.drag] = K.clamp(Math.round((Y0 - y) / .8 / step) * step, 0, 100); },
    down(r, x, y, S) { if (K.hit(DONE, x, y, 2)) return this.finish(r, S); const k = this.barAt(x); if (k < 0 || y < 9 || y > 100) return; r.drag = k; this.set(r, y); },
    move(r, x, y) { if (r.drag >= 0) this.set(r, y); },
    up(r) { r.drag = -1; },
    finish(r, S) { const q = r.cur.reduce((a, v, k) => a + (v === r.vals[k] ? 1 : Math.abs(v - r.vals[k]) <= step ? .5 : 0), 0) / n; S.end(q, q >= 1 ? K.pick(['A CLEAN CHART', 'EVERY BAR EXACT', 'MS. HARTWELL: "GOOD."']) : 'SOME BARS ARE OFF: SEE THE LINES'); },
    timeout(r, S) { this.finish(r, S); },
    want(r) { const k = r.cur.findIndex((v, i) => v !== r.vals[i]); if (k < 0) return { type: 'tap', x: DONE[0] + 31, y: DONE[1] + 9, ready: true }; const x = X0 + k * PIT + BW / 2; return { type: 'drag', x, y: yOf(r.cur[k]) - 1, tx: x, ty: yOf(r.vals[k]), ready: r.drag < 0 }; },
  });
}

/* ---------- 4. collate the print-out ---------- */
function collate(E, ctx) {
  const lv = ctx.level, n = lv >= 3 ? 6 : lv >= 2 ? 6 : 5, junk = lv >= 3 ? 2 : lv >= 2 ? 1 : 0, first = K.irnd(1, 20);
  E.cap(junk ? 'Tap the pages in order. Leave the smudged misprints in the tray.' : 'Tap the pages in number order, lowest first.');
  const pos = k => [6 + (k % 4) * 33, 13 + Math.floor(k / 4) * 44];
  return rounds(E, { n: 2, time: 15, by: 96,
    make(i) { const base = i ? K.irnd(21, 60) : first, P = []; for (let k = 0; k < n; k++) P.push({ no: base + k, junk: false, got: false }); for (let k = 0; k < junk; k++) P.push({ no: base + K.irnd(0, n - 1), junk: true, got: false }); const sh = K.shuffle(P); sh.forEach(p => { p.j = [K.irnd(-2, 2), K.irnd(-2, 2)]; }); return { P: sh, next: base, base, err: 0, bz: -1, bt: 0 }; },
    update(r, dt) { r.bt = Math.max(0, r.bt - dt); },
    draw(g, r) {
      R(g, 0, 8, 180, 102, '#b8c0c8'); box(g, 2, 9, 138, 99, '#8a8f99'); R(g, 4, 11, 134, 95, '#a8b0b8'); box(g, 143, 9, 35, 99, '#5b5566'); T(g, 'DONE', 160, 13, '#fff', { align: 'c' });
      const got = r.next - r.base; for (let k = 0; k < got; k++) box(g, 147, 86 - k * 4, 27, 16, '#fff'); if (got) T(g, r.next - 1, 160, 91 - (got - 1) * 4, INK, { align: 'c' }); T(g, 'NEXT', 160, 24, '#cfd6dc', { align: 'c' }); T(g, got >= n ? '-' : r.next, 160, 31, '#ffd84a', { align: 'c', s: 2 });
      r.P.forEach((p, k) => { if (p.got) return; const [px, py] = pos(k), x = px + p.j[0], y = py + p.j[1], bz = r.bz === k && r.bt > 0; R(g, x + 1, y + 2, 28, 38, '#00000033'); box(g, x, y, 28, 38, bz ? '#ffb0a0' : '#fff'); T(g, p.no, x + 14, y + 5, INK, { align: 'c', s: 2 }); for (let q = 0; q < 4; q++) R(g, x + 4, y + 20 + q * 4, 20 - (q % 2) * 6, 1, '#c8d0d8');
        if (p.junk) { R(g, x + 3, y + 3, 22, 4, '#5b556688'); R(g, x + 8, y + 14, 16, 5, '#5b556688'); R(g, x + 2, y + 26, 20, 6, '#5b556699'); } });
    },
    down(r, x, y, S) {
      const k = r.P.findIndex((p, i) => { const [px, py] = pos(i); return !p.got && x >= px - 2 && x <= px + 31 && y >= py - 2 && y <= py + 41; }); if (k < 0) return; const p = r.P[k];
      if (p.junk || p.no !== r.next) { r.err++; r.bz = k; r.bt = .4; S.spark(x, y, false); return; }
      p.got = true; r.next++; S.spark(x, y, true); if (r.next - r.base >= n) S.end(Math.max(0, 1 - .25 * r.err), r.err ? 'COLLATED, AFTER A SHUFFLE' : K.pick(['IN ORDER', 'CRISP STACK', 'STILL WARM']));
    },
    want(r) { const k = r.P.findIndex(p => !p.junk && !p.got && p.no === r.next); if (k < 0) return { ready: false }; const [x, y] = pos(k); return { type: 'tap', x: x + 14, y: y + 20, ready: r.bt <= 0 }; },
  });
}

/* ---------- 5. the forecast: where does the line go next? (tier 2) ---------- */
function forecast(E, ctx) {
  const lv = ctx.level, SET = [150, 80, 27, 22], PX = k => 15 + k * 24, yOf = v => 96 - v * .8, kinds = K.shuffle(lv >= 3 ? ['lin', 'acc', 'saw'] : ['lin', 'lin', 'lin']);
  E.cap(lv >= 3 ? 'Find the pattern in the steps. Drag the last dot, then Set.' : 'Same step every month. Drag the last dot to the next number, then Set.');
  return rounds(E, { n: 3, time: 15, by: 8,
    make(i) {
      let V, g = 0; do { V = []; const kind = kinds[i], up = Math.random() < .6 ? 1 : -1;
        if (kind === 'lin') { const s = K.pick([5, 10, 15]) * up; let v = K.irnd(2, 18) * 5; for (let k = 0; k < 6; k++) { V.push(v); v += s; } }
        else if (kind === 'acc') { let v = up > 0 ? K.irnd(1, 4) * 5 : K.irnd(16, 19) * 5, s = 5; for (let k = 0; k < 6; k++) { V.push(v); v += s * up; s += 5; } }
        else { const a = K.pick([15, 20, 25]), b = K.pick([5, 10]); let v = K.irnd(3, 8) * 5; for (let k = 0; k < 6; k++) { V.push(v); v += k % 2 ? -b : a; } }
      } while ((Math.min(...V) < 5 || Math.max(...V) > 95) && g++ < 300);
      if (Math.min(...V) < 5 || Math.max(...V) > 95) V = [20, 30, 40, 50, 60, 70];
      const start = K.clamp(V[4] + K.pick([-15, 10, -10, 15]), 5, 95); return { V, cur: start === V[5] ? V[4] : start, drag: false };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#dfe6ea'); box(g, 3, 9, 145, 99, '#fff'); for (let v = 0; v <= 100; v += 25) R(g, 5, yOf(v), 141, 1, '#e4ecf0'); R(g, PX(5) - 11, 10, 22, 97, '#fff4c8');
      for (let k = 1; k < 5; k++) K.line(g, PX(k - 1), yOf(r.V[k - 1]), PX(k), yOf(r.V[k]), '#4f7df0', 2);
      for (let x = PX(4); x < PX(5); x += 4) { const f = (x - PX(4)) / 24; R(g, x, K.lerp(yOf(r.V[4]), yOf(r.cur), f), 2, 2, '#9ab0b8'); }
      for (let k = 0; k < 5; k++) { K.disc(g, PX(k), yOf(r.V[k]), 3, '#4f7df0'); T(g, r.V[k], PX(k), yOf(r.V[k]) + (r.V[k] > 80 ? 6 : -10), INK, { align: 'c' }); T(g, 'JFMAMJ'[k], PX(k), 100, '#7a8a90', { align: 'c' }); }
      T(g, '?', PX(5), 100, '#b8452f', { align: 'c' }); if (S.fb > 0) { K.ring(g, PX(5), yOf(r.V[5]), 5, GOOD, 2); }
      K.disc(g, PX(5), yOf(r.cur), 5, INK); K.disc(g, PX(5), yOf(r.cur), 4, '#e05a3a'); T(g, r.cur, PX(5), yOf(r.cur) + (r.cur > 80 ? 8 : -12), '#b8452f', { align: 'c' });
      K.face(g, 158, 14, 777, S.fb > 0 ? (S.ok ? 1 : -1) : 0); T(g, 'NEXT', 164, 32, '#3a6a7a', { align: 'c' }); T(g, r.cur, 164, 42, '#b8452f', { align: 'c', s: 2 }); K.btn(g, SET, 'SET', { col: '#ffd84a' });
    },
    set(r, y) { r.cur = K.clamp(Math.round((96 - y) / .8 / 5) * 5, 0, 100); },
    down(r, x, y, S) { if (K.hit(SET, x, y, 2)) { const d = Math.abs(r.cur - r.V[5]); S.spark(PX(5), yOf(r.cur), d === 0); S.end(d === 0 ? 1 : d <= 5 ? .6 : 0, d === 0 ? K.pick(['ON THE LINE', 'TAV: "CALLED IT."', 'THAT IS THE TREND']) : 'THE PATTERN SAYS ' + r.V[5]); return; } if (x >= PX(5) - 16 && x <= PX(5) + 12) { r.drag = true; this.set(r, y); } },
    move(r, x, y) { if (r.drag) this.set(r, y); },
    up(r) { r.drag = false; },
    want(r) { return r.cur !== r.V[5] ? { type: 'drag', x: PX(5), y: yOf(r.cur), tx: PX(5), ty: yOf(r.V[5]), ready: !r.drag } : { type: 'tap', x: SET[0] + 13, y: SET[1] + 11, ready: true }; },
  });
}

/* ---------- 6. the meeting: the slide that answers the question (tier 2) ---------- */
function meeting(E, ctx) {
  const rp = rep(ctx), asks = K.sample(ASKS, 3), kindsAll = Object.keys(SLIDES), col = ['#4f7df0', '#e05a3a', '#3fae5a', '#f2c230'];
  E.cap('Pick the slide that can answer her. Then tap the answer on it.');
  const bars = (g, d, x, y, w, h, big, hi) => { const bw = Math.floor(w / 4) - (big ? 16 : 3); d.v.forEach((v, k) => { const bx = x + k * Math.floor(w / 4) + (big ? 8 : 1), bh = Math.round(v / 100 * h); box(g, bx, y + h - bh, bw, bh + 1, hi === k ? GOOD : col[k]); if (big) { T(g, v, bx + bw / 2, y + h - bh - 7, INK, { align: 'c' }); T(g, d.l[k], bx + bw / 2, y + h + 4, '#3a6a7a', { align: 'c' }); } }); };
  return rounds(E, { n: 3, time: 15, by: 8,
    make(i) {
      const a = asks[i], kinds = K.shuffle([a[1], ...K.sample(kindsAll.filter(k => k !== a[1]), 2)]), D = {};
      kinds.forEach(k => { const v = []; while (v.length < 4) { const q = K.irnd(3, 19) * 5; if (!v.includes(q)) v.push(q); } D[k] = { t: SLIDES[k][0], l: SLIDES[k][1] || K.sample(rp[1], 4).map(s => s.slice(0, 6)), v }; });
      const d = D[a[1]], best = d.v.indexOf(a[2] > 0 ? Math.max(...d.v) : Math.min(...d.v)); return { a, kinds, D, ans: kinds.indexOf(a[1]), best, step: 0, pick: -1, lines: K.wrap(a[0], 26) };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#4a4458'); K.face(g, 5, 12, 2931, S.fb > 0 ? (S.ok ? 1 : -1) : 0); K.bubble(g, 22, 10, 154, r.lines, { tail: false });
      if (r.step === 0) { r.kinds.forEach((k, i) => { const x = 5 + i * 58, d = r.D[k], hi = S.fb > 0 && i === r.ans; box(g, x, 34, 54, 62, i === r.pick ? '#ffb0a0' : '#fff', hi ? GOOD : INK); if (hi) R(g, x, 96, 54, 2, GOOD); R(g, x + 1, 35, 52, 10, '#3a6a7a'); T(g, d.t, x + 27, 38, '#fff', { align: 'c' }); bars(g, d, x + 4, 50, 46, 40, false); R(g, x + 3, 91, 48, 1, INK); }); T(g, 'WHICH SLIDE?', 90, 101, '#fff', { align: 'c' }); return; }
      const d = r.D[r.a[1]]; box(g, 4, 30, 172, 78, '#fff'); R(g, 5, 31, 170, 10, '#3a6a7a'); T(g, d.t, 90, 34, '#fff', { align: 'c' }); bars(g, d, 8, 52, 164, 42, true, S.fb > 0 ? r.best : -1); R(g, 8, 95, 164, 1, INK);
    },
    down(r, x, y, S) {
      if (r.step === 0) { const k = Math.floor((x - 5) / 58); if (y < 32 || y > 100 || k < 0 || k > 2) return; r.pick = k; if (k === r.ans) { r.step = 1; r.pick = -1; S.spark(x, y, true); } else { S.spark(x, y, false); S.end(0, 'THAT ONE IS ' + r.D[r.kinds[k]].t + '. WRONG SLIDE.'); } return; }
      const k = Math.floor((x - 8) / 41); if (y < 42 || k < 0 || k > 3) return; S.spark(x, y, k === r.best); S.end(k === r.best ? 1 : .4, k === r.best ? K.pick(['"GOOD. NOT FINISHED. BUT GOOD."', 'MS. HARTWELL NODS', '"THANK YOU. NEXT."']) : 'RIGHT SLIDE, WRONG BAR');
    },
    want(r) { return r.step === 0 ? { type: 'tap', x: 5 + r.ans * 58 + 27, y: 66, ready: true } : { type: 'tap', x: 8 + r.best * 41 + 20, y: 80, ready: true }; },
  });
}

/* ---------- 7. expense claims against the policy (tier 3, a responsibility game) ---------- */
function claims(E, ctx) {
  const hard = ctx.level >= 4, labels = ['Approve', 'Reject', 'Send back'], deck = K.shuffle([0, 0, 1, 1, 2, K.pick([0, 1, 2])]), who = K.shuffle(['TAV', 'LUCIA', 'GIDEON', 'MS. FINCH', 'OMAR', 'PRIYA']), used = [];
  E.cap('Over the limit or a gift: Reject. Inside the limit but no receipt: Send back.');
  let S; const fl = E.bins(labels, i => { if (!S || S.fb > 0 || S.done) return; const ok = i === S.r.ans; fl(i, ok); S.touched = true; S.spark(120, 60, ok); S.end(ok ? 1 : 0, ok ? K.pick(['RIGHT CALL', 'BY THE BOOK', 'SIGNED']) : S.r.why); });
  S = rounds(E, { n: 6, time: 8.3, by: 96,
    make(i) {
      const ans = deck[i], gift = ans === 1 && Math.random() < .35, kind = gift ? 'gift' : K.pick(hard || i > 2 ? ['meal', 'taxi', 'hotel'] : ['meal', 'taxi']), mult = kind === 'hotel' ? (hard ? K.irnd(1, 3) : 1) : kind === 'meal' && hard && Math.random() < .5 ? K.irnd(2, 3) : 1;
      const lim = gift ? 0 : LIMIT[kind] * mult, over = ans === 1 && !gift, amt = gift ? K.irnd(8, 30) : over ? lim + K.irnd(1, 6) * (kind === 'hotel' ? 10 : 3) : lim - K.irnd(0, 5) * (kind === 'hotel' ? 10 : 3);
      let d; do { d = K.pick(CLAIMS[kind]); } while (used.includes(d) && used.length < 12); used.push(d);
      return { ans, kind, d, amt, mult, rec: ans !== 2 && !(ans === 1 && Math.random() < .3), name: who[i], seed: 100 + i * 211, why: gift ? 'NO GIFTS. REJECT.' : over ? 'OVER THE LIMIT OF $' + lim + '. REJECT.' : ans === 2 ? 'FINE, BUT NO RECEIPT: SEND BACK' : 'INSIDE THE POLICY: APPROVE' };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#c9b08a'); K.card(g, 3, 10, 70, 82, '#fff'); R(g, 4, 11, 68, 10, '#b8452f'); T(g, 'THE POLICY', 38, 14, '#fff', { align: 'c' });
      [['MEAL', '$40', 'PERSON'], ['TAXI', '$30', 'RIDE'], ['HOTEL', '$150', 'NIGHT']].forEach((p, k) => { const on = p[0].toLowerCase() === r.kind; if (on) R(g, 5, 23 + k * 15, 66, 14, '#fff4c8'); T(g, p[0], 7, 25 + k * 15, INK); T(g, p[1], 70, 25 + k * 15, '#b8452f', { align: 'r' }); T(g, 'MAX PER ' + p[2], 7, 31 + k * 15, '#9a8f80'); });
      T(g, 'NO GIFTS.', 7, 70, r.kind === 'gift' ? '#b8452f' : INK); T(g, 'RECEIPT NEEDED.', 7, 78, INK); T(g, 'ALWAYS.', 7, 84, '#9a8f80');
      const sx = Math.round(Math.max(0, .2 - S.age) * 500); K.card(g, 78 + sx, 12, 98, 78, PAPER); K.face(g, 82 + sx, 15, r.seed, 0); T(g, 'CLAIM FROM', 97 + sx, 15, '#9a8f80'); T(g, r.name, 97 + sx, 22, '#3a6a7a'); R(g, 81 + sx, 30, 92, 1, '#c8b890');
      K.wrap(r.d, 22).forEach((l, k) => T(g, l, 82 + sx, 34 + k * 7, INK)); if (r.mult > 1) T(g, r.kind === 'hotel' ? r.mult + ' NIGHTS' : 'FOR ' + r.mult + ' PEOPLE', 82 + sx, 48, '#b8452f');
      T(g, '$' + r.amt, 127 + sx, 57, INK, { align: 'c', s: 2 }); R(g, 81 + sx, 71, 92, 1, '#c8b890'); T(g, 'RECEIPT:', 82 + sx, 77, '#9a8f80'); T(g, r.rec ? 'ATTACHED' : 'MISSING', 118 + sx, 77, r.rec ? '#3a7a34' : '#b8452f'); if (r.rec) { box(g, 158 + sx, 72, 12, 15, '#fff'); R(g, 160 + sx, 75, 8, 1, INK); R(g, 160 + sx, 78, 6, 1, INK); R(g, 160 + sx, 81, 8, 1, INK); }
    },
    want(r) { return { type: 'bin', i: r.ans, ready: true }; },
  });
  return S;
}

/* ---------- 8. the staffing plan (tier 3, a responsibility game) ---------- */
function staffing(E, ctx) {
  const n = ctx.level >= 4 ? 4 : 3, senior = ctx.level >= 4, DONE = [116, 8, 60, 15];
  E.cap(senior ? 'Tap a person, then a project. Enough free hours each. The starred job needs a starred senior.' : 'Tap a person, then a project. Everybody needs enough free hours.');
  return rounds(E, { n: 1, time: 46, by: 146, pause: 1.3,
    make() {
      const needs = []; while (needs.length < n) { const v = K.irnd(3, 10) * 2; if (!needs.includes(v)) needs.push(v); }
      const names = ['YOU', 'TAV', ...K.sample(STAFF.filter(s => s !== 'YOU' && s !== 'TAV'), n - 2)], P = names.map((nm, k) => ({ nm, star: k < 2, h: needs[k] + K.pick([0, 0, 2]), job: -1, seed: 300 + k * 157 })), J = K.sample(PROJECTS, n).map((t, k) => ({ t, need: needs[k], star: false, sol: k }));
      if (senior) J[K.irnd(0, 1)].star = true; const jo = K.shuffle(J); P.forEach((p, k) => { p.sol = jo.indexOf(J[k]); }); return { P: K.shuffle(P), J: jo, sel: -1, bz: 0 };
    },
    ok(r, j) { const p = r.P.find(q => q.job === j); return !!p && p.h >= r.J[j].need && (!r.J[j].star || p.star); },
    update(r, dt) { r.bz = Math.max(0, r.bz - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#dfe6ea'); T(g, 'THIS WEEK', 6, 13, '#3a6a7a'); const all = r.P.every(p => p.job >= 0); K.btn(g, DONE, 'SIGN OFF', { col: all ? '#ffd84a' : '#fff', dim: !all });
      r.P.forEach((p, k) => { const y = 28 + k * 30; box(g, 4, y, 74, 26, r.sel === k ? '#ffe9a8' : p.job >= 0 ? '#e4ecd8' : PAPER); K.face(g, 7, y + 7, p.seed, 0); T(g, p.nm + (p.star && senior ? ' *' : ''), 22, y + 5, '#3a6a7a'); T(g, p.h + ' H FREE', 22, y + 14, INK); });
      r.J.forEach((j, k) => { const y = 28 + k * 30, p = r.P.find(q => q.job === k), good = p && this.ok(r, k); box(g, 84, y, 92, 26, p ? (good ? '#e8f4e0' : '#ffe0d8') : '#fff', S.fb > 0 ? (good ? GOOD : BAD) : INK); T(g, (j.star ? '* ' : '') + j.t, 87, y + 4, j.star ? '#b8452f' : INK); T(g, 'NEEDS ' + j.need + ' H', 87, y + 12, '#7a4a2b');
        if (p) { K.face(g, 161, y + 11, p.seed, good ? 1 : -1); T(g, good ? p.nm : p.h < j.need ? 'SHORT ' + (j.need - p.h) + ' H' : 'NOT A SENIOR', 87, y + 19, good ? '#3a7a34' : '#b8452f'); } });
      if (r.bz > 0) T(g, 'STAFF EVERY PROJECT FIRST', 90, 150, BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y, S) {
      if (K.hit(DONE, x, y, 2)) { if (r.P.some(p => p.job < 0)) { r.bz = 1; return; } return this.finish(r, S); }
      const k = Math.floor((y - 28) / 30); if (y < 28 || k < 0 || k >= n) return;
      if (x < 81) { r.sel = r.sel === k ? -1 : k; r.P[k].job = -1; return; }
      if (r.sel < 0) return; const o = r.P.find(p => p.job === k); if (o) o.job = -1; r.P[r.sel].job = k; r.sel = -1; S.spark(130, 28 + k * 30 + 13, true);
    },
    finish(r, S) { const c = r.J.filter((j, k) => this.ok(r, k)).length, f = c / n; S.end(f >= 1 ? 1 : f * .75, f >= 1 ? K.pick(['EVERY PROJECT COVERED', 'A PLAN THAT HOLDS']) : (n - c) + (n - c > 1 ? ' PROJECTS ARE' : ' PROJECT IS') + ' NOT COVERED'); },
    timeout(r, S) { this.finish(r, S); },
    want(r) {
      const bad = r.P.findIndex(p => p.job >= 0 && p.job !== p.sol); if (bad >= 0 && r.sel < 0) return { type: 'tap', x: 40, y: 28 + bad * 30 + 13, ready: true };
      const k = r.sel >= 0 ? r.sel : r.P.findIndex(p => p.job < 0); if (k < 0) return { type: 'tap', x: DONE[0] + 30, y: DONE[1] + 7, ready: true };
      return r.sel < 0 ? { type: 'tap', x: 40, y: 28 + k * 30 + 13, ready: true } : { type: 'tap', x: 130, y: 28 + r.P[k].sol * 30 + 13, ready: true };
    },
  });
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'office_analyst',
  tiers: [
    { name: 'Junior analyst', does: 'Check the sheets, build the charts, collate the print-outs, keep the inbox sorted',
      tease: [{ who: 'margaret', text: 'Analysts forecast. Juniors add. Add well and we shall see.' }, { who: 'lucia', text: 'When you make Analyst they let you present. Ms. Hartwell asks questions. Out loud.' },
        { who: 'tav', text: 'Forecasting is just the next dot on the line. Mostly. I will show you one day.' }, { who: 'gideon', text: 'The meeting room keeps a chair for whoever can answer the question asked. It is waiting.' }] },
    { name: 'Analyst', does: 'Forecast the trend, answer for the numbers in the meeting',
      tease: [{ who: 'margaret', text: 'Senior analysts sign the expense claims. You will learn what a taxi ought to cost.' }, { who: 'gideon', text: 'The staffing plan lives in a drawer that I unlock for seniors. It is a heavy drawer.' },
        { who: 'tav', text: 'One day you decide who works on what. Give me the audit. Never give me the audit.' }, { who: 'finch', text: 'Show me your working. Soon you will be asking the others for theirs.' }] },
    { name: 'Senior analyst', does: 'Judge the expense claims against the policy and staff the week\'s projects' },
  ],
  tasks: [
    { id: 'clear_inbox', name: 'Sort the Inbox', station: 'own_desk', minutes: 5, anim: 'type', bonus: .75 },
    { id: 'build_chart', name: 'Build the Chart', station: 'own_desk', minutes: 8, anim: 'type', bonus: 1.5 },
    { id: 'forecast', name: 'Forecast the Trend', station: 'own_desk', minutes: 8, anim: 'type', bonus: 2, tier: 2 },
    { id: 'present', name: 'Present the Numbers', station: 'meeting_room', minutes: 12, anim: 'talk', bonus: 2.5, tier: 2 },
    { id: 'review_claims', name: 'Review Expense Claims', station: 'own_desk', minutes: 8, anim: 'type', bonus: 2.5, tier: 3 },
    { id: 'staff_plan', name: 'Draw Up the Staffing Plan', station: 'meeting_room', minutes: 8, anim: 'work', bonus: 2.5, tier: 3 },
  ],
  games: {
    sheet: { title: 'Check the Sheet', hint: 'Find the number that does not add up.', tier: 1, make: sheet },
    inbox: { title: 'The Inbox', hint: 'Read it. Pick the right tray.', tier: 1, make: inbox },
    chart: { title: 'Build the Chart', hint: 'Drag each bar to its number.', tier: 1, make: chart },
    collate: { title: 'Collate the Print-out', hint: 'Tap the pages in number order.', tier: 1, make: collate },
    forecast: { title: 'The Forecast', hint: 'Drag the last dot where the pattern goes.', tier: 2, make: forecast },
    meeting: { title: 'The Meeting', hint: 'Pick the slide, then the answer.', tier: 2, make: meeting },
    claims: { title: 'Expense Claims', hint: 'Judge each claim against the policy.', tier: 3, make: claims },
    staffing: { title: 'The Staffing Plan', hint: 'Tap a person, then a project.', tier: 3, tall: true, make: staffing },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier; let coffee = false;
    const mail = title => ({ title, steps: [s('clear_inbox', { game: 'inbox' })] });
    const report = () => { const i = K.irnd(0, REPORTS.length - 1), d = { rep: i }, name = REPORTS[i][0].toLowerCase();
      return Math.random() < .5 ? { title: 'Report: ' + name, steps: [s('crunch_numbers', { game: 'sheet', data: d, name: 'Check the Sheet' }), s('print_report', { any: 1, game: 'collate', carry: 'box' }), s('deliver_report')] }
        : { title: 'Chart: ' + name, steps: [s('build_chart', { game: 'chart', data: d }), s('print_report', { any: 1, game: 'collate', carry: 'box' }), s('deliver_report')] }; };
    const file = { id: 'file', filler: 1, make: () => ({ title: 'Loose paperwork', steps: [s('file_documents', { any: 1 })] }) };
    return [
      { id: 'open', name: 'Morning inbox', share: .12, say: 'Gideon: "Good morning. The inbox has been busy without you."',
        must: [{ id: 'mail', make: () => mail('Overnight mail') }, { id: 'sums', make: () => ({ title: 'Yesterday\'s figures', steps: [s('crunch_numbers', { game: 'sheet', data: { rep: K.irnd(0, 7) }, name: 'Check the Figures' })] }) }] },
      { id: 'desk', name: 'Desk work', share: .24, say: 'Ms. Hartwell: "If the total is right first time, check it again. That is when it is lying."',
        stream: [{ id: 'rep', every: [30, 40], first: 1, max: 2, make: report }, { id: 'mail', every: [50, 65], first: 25, make: () => mail('The inbox is filling') }, file] },
      { id: 'rush', name: 'The board pack', share: .3, say: 'Lucia: "Board pack at three. I have color-coded the panic."',
        must: [t >= 2 ? { id: 'meet', par: true, make: () => ({ title: 'Ms. Hartwell has questions', steps: [s('present', { game: 'meeting', data: { rep: K.irnd(0, 7) } })] }) }
          : { id: 'pack', par: true, make: () => ({ title: 'The chart for the pack', steps: [s('build_chart', { game: 'chart', data: { rep: K.irnd(0, 7) } }), s('deliver_report')] }) }],
        stream: [{ id: 'rep', every: [18, 24], first: 2, max: 2, make: report }, { id: 'mail', every: [36, 46], first: 14, make: () => mail('Mail about the board pack') }, file] },
      { id: 'lull', name: 'Afternoon slump', share: .19, say: 'Tav: "Coffee run? I will time you. Kidding. Mostly."',
        must: [{ id: 'mail', make: () => mail('The afternoon mail') }, { id: 'fore', tier: 2, par: true, make: () => ({ title: 'Next quarter\'s forecast', steps: [s('forecast', { game: 'forecast' }), s('deliver_report')] }) },
          { id: 'plan', tier: 3, par: true, make: () => ({ title: 'Next week\'s staffing plan', steps: [s('staff_plan', { game: 'staffing' })] }) }],
        stream: [{ id: 'rep', every: [40, 50], first: 30, max: 1, make: report },
          { id: 'coffee', filler: 1, when: () => !coffee, make: () => { coffee = true; return { title: 'Coffee for the team', steps: [s('coffee_run', { onDone: () => { try { G_needs(); } catch (e) { /* no needs */ } } })] }; } }, file] },
      { id: 'close', name: 'Close of business', share: .15, say: 'Ms. Hartwell: "Good. Not finished. But good."',
        must: [{ id: 'zero', make: () => mail('Inbox zero before home') }, { id: 'claims', tier: 3, make: () => ({ title: 'Sign off the expense claims', steps: [s('review_claims', { game: 'claims' })] }) },
          { id: 'day', make: () => ({ title: 'Print the day sheet', steps: [s('print_report', { any: 1, game: 'collate', name: 'Collate the Day Sheet' })] }) }],
        stream: [{ id: 'endf', filler: 1, make: () => ({ title: 'Clear the desk', steps: [s('file_documents', { any: 1 })] }) }] },
    ];
  },
  goals: [
    { id: 'sums', text: 'No wrong number gets past you', bonus: 4, test: s => s.count('sheet') > 0 && s.min('sheet') >= .6 },
    { id: 'inbox', text: 'The inbox: 3 stars on average', bonus: 3, test: s => s.count('inbox') > 0 && s.avg('inbox') >= .85 },
    { id: 'lists', text: 'Finish the morning and the closing lists', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'chart', text: 'Every chart exact (3 stars)', bonus: 4, test: s => s.count('chart') > 0 && s.min('chart') >= .85 },
    { id: 'pages', text: 'Never a page out of order', bonus: 3, test: s => s.count('collate') > 0 && s.min('collate') >= .8 },
    { id: 'busy', text: 'A full day: 9 pieces of desk work', bonus: 3, test: s => s.games >= 9 },
    { id: 'trend', tier: 2, text: 'Call the forecast right (3 stars)', bonus: 4, test: s => s.best('forecast') >= .85 },
    { id: 'meet', tier: 2, text: 'Answer every question in the meeting', bonus: 5, test: s => s.count('meeting') > 0 && s.min('meeting') >= .8 },
    { id: 'claims', tier: 3, text: 'Every expense claim judged right', bonus: 5, test: s => s.count('claims') > 0 && s.min('claims') >= .8 },
  ],
  pace: 2.5,
};
let GG = null;
function G_needs() { if (GG && GG.needs) { GG.needs.add('energy', 10); GG.needs.add('social', 5); } }
export const order = 133;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  sheet: ["Ms. Hartwell: \"That was the wrong number. Well caught.\"", "Ms. Hartwell: \"The error is still in there. Add it up again.\""],
  inbox: ["Tav: \"Inbox zero. I did not know that was allowed.\"", "Tav: \"A few went to the wrong tray. They always come back.\""],
  chart: ["Lucia: \"Bars match the numbers. The client will believe it.\"", "Lucia: \"The bars lie a little. Read the numbers again.\""],
  collate: ["Tav: \"In order, and stapled. You are my favorite today.\"", "Tav: \"Page six is after page eight. I will fix it.\""],
  forecast: ["Gideon: \"That is where the line goes. Good eye.\"", "Gideon: \"The pattern goes somewhere else. Look at the last three.\""],
  meeting: ["Ms. Hartwell: \"Right slide, right answer. They nodded.\"", "Ms. Hartwell: \"Wrong slide. Next time, breathe, then click.\""],
  claims: ["Ms. Hartwell: \"By the policy, every one. Thank you.\"", "Ms. Hartwell: \"Read the policy line again. Lunch is not travel.\""],
  staffing: ["Gideon: \"Everybody placed, nobody doubled. That is a plan.\"", "Gideon: \"Somebody is on two projects at once. Try again.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  sheet: ["margaret", "Add each row and each column of the sheet.", "One total does not match its numbers.", "Tap the number that is wrong."],
  inbox: ["tav", "Read who it is from and what they want.", "Today or urgent goes to Do now. No rush: Later.", "Keys, supplies and repairs belong to Gideon."],
  chart: ["lucia", "The table gives a number for each bar.", "Drag each bar up until it shows that number.", "When every bar is right, press Done."],
  collate: ["tav", "The pages came out of the printer mixed up.", "Tap them in number order, lowest first.", "Leave any smudged misprint in the tray."],
  forecast: ["gideon", "Look at how much each month steps up.", "Drag the last dot to where the pattern goes next.", "Then press Set."],
  meeting: ["margaret", "Somebody at the table asks a question.", "Tap the slide that can answer it.", "Then tap the answer on that slide."],
  claims: ["margaret", "Read the claim against the policy card.", "Over the limit, or a gift: Reject.", "Inside the limit but no receipt: Send back."],
  staffing: ["gideon", "Tap a person, then the project to put them on.", "Everybody needs enough free hours for it.", "The starred job needs a starred senior.", "When all are placed, press Sign off."],
};
const FIRST = {"by": "margaret", "hello": "A training day. I would rather you were slow and right.", "phases": {"open": "Inbox first. Read it, then choose a tray.", "desk": "Desk work. Check the sheet: add it up.", "rush": "The board pack. Collate it in order.", "lull": "The slump. Coffee, then the loose paper.", "close": "Close of business. Inbox to zero."}, "bye": "Nothing went out wrong. Thank you. Tomorrow at nine."};
const WELCOME = [["lucia", "Charts and forecasts are yours. I will sit with you for the first of each."], ["margaret", "You speak in the meeting now, and you judge the claims. I shall be listening."]];
export function init(G) { GG = G; G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
