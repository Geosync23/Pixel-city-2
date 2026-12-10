// city_clerk.js — the CITY CLERK as its own little game (docs/JOBS_OVERHAUL.md; data: story/newjobs/_city_clerk.js). Worker C, new job.
//
// DESIGN. The fantasy: window three of Permits & Records. People arrive with a need in their own words and leave with the right form, complete, stamped and filed
// where the next clerk can find it. Core loop: the counter (hear what they want, pull the form it really is, take the fee and count out the change), the check
// (every box: circle what is missing or impossible, then stamp it or hand it back, kindly) and the drawer (riffle through the hanging folders and drop the paper
// into its place by reference number). Over a shift the doors open at nine on the overnight tray, the morning queue builds, the filing hour after lunch is quiet
// drawer work, and the day ends on the set piece: five to five, a queue to the door, and the right tool across the counter for each of them before the clock
// strikes. Tier 2 (Permits clerk) adds the records room (find the one deed that fits a half-remembered address) and the council minutes (hands go up, hands
// come down: record the vote that stood at the gavel). Tier 3 (Records officer) is responsibility: the permit clash (two applications, one street, one
// Saturday: who was first, and where does the other go) and the public notice board (everything the law requires, pinned up with no overlap).
import { K } from '../_jobkit.js';
import { rounds, tick, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const FORMS = [['D-1', 'DOG LICENCE', 12, 'MY DOG NEEDS TO BE LEGAL.', 'THE PUPPY IS SIX MONTHS OLD NOW.'], ['M-4', 'MARKET STALL', 25, 'I MAKE JAM. I WANT TO SELL IT.', 'A TABLE AT THE SATURDAY MARKET?'], ['S-2', 'STREET PARTY', 8, 'WE WANT TO CLOSE OUR ROAD FOR CAKE.', 'A PARTY. OUTDOORS. ON OUR ROAD.'],
  ['B-3', 'BUSKING', 6, 'I PLAY THE ACCORDION. OUTSIDE.', 'MAY I SING BY THE FOUNTAIN?'], ['T-7', 'TREE PLANTING', 4, 'A MAPLE ON THE VERGE, FOR MY WIFE.', 'I WANT TO PLANT SOMETHING THAT LASTS.'], ['P-9', 'PARKING', 18, 'THEY KEEP TICKETING MY VAN.', 'I LIVE ON BIRCH LANE. WITH A CAR.'],
  ['W-5', 'WEDDING', 30, 'WE ARE GETTING MARRIED!', 'TWO OF US. IN JUNE. HERE.'], ['F-6', 'FENCE HEIGHT', 10, 'HOW TALL MAY A FENCE BE?', 'HIS HEDGE. MY NEW FENCE.']];
const NAMES = ['HALLORAN', 'OKORO', 'DIAZ', 'SETHI', 'THORNE', 'VASILE', 'TRAN', 'MARSH', 'BRASK', 'PENN'], STREETS = ['LARCH', 'BIRCH', 'QUAY', 'LANTERN', 'DOCK', 'MAPLE', 'HILL', 'MARKET'], KINDS = ['LANE', 'STREET', 'ROW', 'COURT'];
const FEAT = ['BLUE DOOR', 'RED DOOR', 'BAY WINDOW', 'BY THE BAKERY', 'CORNER HOUSE', 'GREEN GATE'];
const MOTIONS = ['TO FIX THE PLAZA FOUNTAIN', 'MORE BENCHES ON THE BOARDWALK', 'A MURAL OF THIS VERY DEBATE', 'THE 14 BUS TO RUN ON TIME', 'BUNTING IN MAPLE RED', 'A BRONZE PIGEON ON THE PLINTH', 'LIBRARY HOURS ON SATURDAYS', 'A SIGNAL AT MAIN AND THIRD'];
const NOTICES = ['STREET PARTY', 'ROAD WORKS', 'COUNCIL TUES', 'LOST CAT', 'MARKET SAT', 'TREE NOTICE', 'DOG TAGS DUE'], NCOL = ['#fff4c8', '#ffd0c8', '#cfe8f0', '#dff0d8', '#f0e0f8'];
const PACK = [[[0, 0, 4, 3], [4, 0, 4, 3], [0, 3, 3, 2], [3, 3, 3, 2], [6, 3, 2, 2]], [[0, 0, 5, 2], [5, 0, 3, 2], [0, 2, 3, 3], [3, 2, 3, 3], [6, 2, 2, 3]], [[0, 0, 2, 5], [2, 0, 3, 3], [5, 0, 3, 3], [2, 3, 3, 2], [5, 3, 3, 2]]];
const TOOLS = ['STAMP', 'TAG', 'RECEIPT', 'KEY'], NEED = { STAMP: 'JUST THE STAMP, PLEASE', TAG: 'THE DOG TAG. HE IS OUTSIDE.', RECEIPT: 'A RECEIPT FOR MY FEE?', KEY: 'THE KEY TO THE HALL, FOR SATURDAY' };
function tool(g, id, x, y) {
  if (id === 'STAMP') { box(g, x + 4, y, 8, 8, '#7a4a2b'); box(g, x + 1, y + 8, 14, 5, '#b8452f'); } else if (id === 'TAG') { K.disc(g, x + 8, y + 7, 6, INK); K.disc(g, x + 8, y + 7, 5, GOLD); K.disc(g, x + 8, y + 4, 1, INK); }
  else if (id === 'RECEIPT') { box(g, x + 2, y, 12, 14, '#fff'); for (let k = 0; k < 3; k++) R(g, x + 4, y + 3 + k * 3, 8, 1, '#8a8f99'); } else { K.ring(g, x + 5, y + 5, 3, '#8a6a10', 2); R(g, x + 8, y + 5, 8, 2, '#8a6a10'); R(g, x + 13, y + 7, 2, 3, '#8a6a10'); }
}

/* ---------- 1. the counter: the form it really is, and the change ---------- */
function counter(E, ctx) {
  const lv = ctx.level, first = ctx.data && FORMS.find(f => f[0] === ctx.data.form), seed = K.irnd(1, 4000), rack = K.shuffle(FORMS).slice(0, 6), COINS = [[10, 92], [5, 122], [1, 152]], FR = k => [4 + (k % 3) * 58, 34 + Math.floor(k / 3) * 17, 56, 15];
  if (first && !rack.includes(first)) rack[0] = first; let last = null;
  E.cap('Tap the form they really need. Then count the change out of the tray.');
  return rounds(E, { n: 2, time: 17, by: 8,
    make(i) { const f = i === 0 && first ? first : K.pick(rack.filter(q => q !== last)); last = f; const note = [10, 20, 50].find(nt => nt > f[2] && (lv >= 2 || nt - f[2] <= 14)) || 50; return { f, ask: K.wrap(f[K.irnd(3, 4)], 26), note, due: note - f[2], given: 0, step: 0, err: 0, bz: 0, face: seed + i * 61 }; },
    update(r, dt) { r.bz = Math.max(0, r.bz - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#d8cdb8'); K.face(g, 5, 11, r.face, S.fb > 0 ? (S.ok ? 1 : -1) : 0); K.bubble(g, 22, 9, 154, r.ask, { tail: false });
      rack.forEach((f, k) => { const b = FR(k), on = r.step === 1 && f === r.f; box(g, b[0], b[1], b[2], b[3], on ? '#ffe9a8' : PAPER); T(g, f[0], b[0] + 3, b[1] + 5, '#b8452f'); T(g, f[1].split(' ')[0], b[0] + 19, b[1] + 5, INK); });
      R(g, 0, 70, 180, 40, '#8a6242'); R(g, 0, 70, 180, 2, INK);
      if (r.step === 1) { T(g, 'FEE $' + r.f[2] + '   PAID WITH $' + r.note, 6, 75, '#fff4dc'); T(g, 'CHANGE GIVEN', 6, 86, '#fff4dc'); T(g, '$' + r.given, 6, 94, r.bz > 0 ? '#ff8a7a' : GOLD, { s: 2 }); COINS.forEach(c => { K.disc(g, c[1], 93, 12, INK); K.disc(g, c[1], 93, 11, c[0] === 1 ? '#c8c8d0' : c[0] === 5 ? '#e0a040' : '#9ad08a'); T(g, '$' + c[0], c[1], 91, INK, { align: 'c' }); }); }
      else T(g, 'WHICH FORM IS IT?', 90, 86, '#fff4dc', { align: 'c' });
    },
    down(r, x, y, S) {
      if (r.step === 0) { const k = rack.findIndex((f, i) => K.hit(FR(i), x, y)); if (k < 0) return; if (rack[k] === r.f) { r.step = 1; S.spark(x, y, true); } else { r.err++; S.spark(x, y, false); } return; }
      const c = COINS.find(q => Math.hypot(q[1] - x, 93 - y) < 14); if (!c) return; r.given += c[0];
      if (r.given > r.due) { r.given = 0; r.err++; r.bz = .6; S.spark(x, y, false); } else if (r.given === r.due) { S.spark(x, y, true); S.end(Math.max(.3, 1 - .25 * r.err), r.err ? 'SERVED, AFTER A RECOUNT' : K.pick(['"THANK YOU. THAT WAS QUICK."', 'RIGHT FORM. RIGHT CHANGE.', 'NEXT, PLEASE'])); }
    },
    want(r) { if (r.step === 0) { const b = FR(rack.indexOf(r.f)); return { type: 'tap', x: b[0] + 28, y: b[1] + 7, ready: true }; } const left = r.due - r.given, c = COINS.find(q => q[0] <= left); return { type: 'tap', x: c[1], y: 93, ready: r.bz <= 0 }; },
  });
}

/* ---------- 2. check the form: every box ---------- */
function checkform(E, ctx) {
  const lv = ctx.level, RET = [8, 90, 76, 17], STP = [96, 90, 76, 17], BX = k => [8 + (k % 2) * 84, 30 + Math.floor(k / 2) * 19, 80, 17];
  E.cap('Tap any box that is empty or cannot be right. Then stamp the form, or hand it back.');
  return rounds(E, { n: 3, time: 12, by: 8,
    make(i) {
      const f = K.pick(FORMS), nm = K.pick(NAMES), B = [['NAME', nm], ['ADDRESS', K.irnd(2, 60) + ' ' + K.pick(STREETS)], ['DATE', K.pick(['MAR', 'APR', 'MAY', 'JUN']) + ' ' + K.irnd(2, 28)], ['SIGNED', nm[0] + '. ' + nm.slice(0, 5)], ['FEE PAID', '$' + f[2]], ['FORM', f[0]]];
      const nf = i === 1 ? 0 : lv >= 3 && Math.random() < .5 ? 2 : 1, bad = K.sample([0, 1, 2, 3, 4], nf); bad.forEach(k => { B[k][1] = k === 2 && Math.random() < .5 ? 'FEB 30' : k === 4 && Math.random() < .5 ? 'NOT YET' : ''; });
      return { f, B, bad, mark: {} };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#8a6242'); K.card(g, 4, 10, 172, 76, '#fff'); T(g, 'FORM ' + r.f[0] + ': ' + r.f[1], 8, 14, '#b8452f'); R(g, 6, 22, 168, 1, INK);
      r.B.forEach((b, k) => { const q = BX(k), res = S.fb > 0 && r.bad.includes(k); box(g, q[0], q[1], q[2], q[3], res ? '#ffd0c8' : '#f7f4ea', r.mark[k] ? BAD : '#9a8f80'); T(g, b[0], q[0] + 3, q[1] + 2, '#9a8f80'); T(g, b[1], q[0] + 3, q[1] + 9, '#3b4a9a'); if (r.mark[k]) K.ring(g, q[0] + 70, q[1] + 8, 6, BAD, 2); });
      K.btn(g, RET, 'HAND IT BACK'); K.btn(g, STP, 'STAMP IT', { col: '#ffd84a' });
    },
    down(r, x, y, S) {
      const dec = K.hit(RET, x, y, 1) ? 'ret' : K.hit(STP, x, y, 1) ? 'stp' : null;
      if (dec) { const right = (dec === 'ret') === (r.bad.length > 0), exact = r.bad.every(k => r.mark[k]) && Object.keys(r.mark).filter(k => r.mark[k]).length === r.bad.length, q = !right ? 0 : exact ? 1 : .6; S.spark(x, y, q >= 1); S.end(q, !right ? (r.bad.length ? 'A BOX WAS EMPTY. IT GOT STAMPED.' : 'IT WAS COMPLETE. THEY SIGH.') : exact ? K.pick(['EVERY BOX READ', 'KINDLY, AND CORRECTLY', 'MS. OYELARAN NODS']) : 'RIGHT CALL, WRONG BOX CIRCLED'); return; }
      const k = [0, 1, 2, 3, 4, 5].find(i => K.hit(BX(i), x, y)); if (k !== undefined) { r.mark[k] = !r.mark[k]; S.spark(x, y, r.bad.includes(k)); }
    },
    want(r) { const k = [0, 1, 2, 3, 4, 5].find(i => !!r.mark[i] !== r.bad.includes(i)); if (k !== undefined) { const q = BX(k); return { type: 'tap', x: q[0] + 40, y: q[1] + 8, ready: true }; } const b = r.bad.length ? RET : STP; return { type: 'tap', x: b[0] + 38, y: b[1] + 8, ready: true }; },
  });
}

/* ---------- 3. the drawer: riffle to its place ---------- */
function file(E, ctx) {
  const SP = 22, N = 26, DROP = [118, 88, 58, 18];
  E.cap('Drag the folders left or right. Stop with the gap for this number under the arrow. Then drop it in.');
  return rounds(E, { n: 2, time: 15, by: 8,
    make() { const refs = []; let v = K.irnd(100, 130); for (let k = 0; k < N; k++) { refs.push(v); v += K.irnd(3, 17); } const g = K.irnd(4, N - 4), ref = K.irnd(refs[g - 1] + 1, refs[g] - 1); let off; do { off = K.irnd(2, N - 3) * SP; } while (Math.abs(off - g * SP) < 110); return { refs, g, ref, off, drag: null }; },
    gapAt: r => Math.round(r.off / SP),
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#6b4a33'); box(g, 60, 11, 60, 26, '#fff'); T(g, 'REF', 90, 14, '#9a8f80', { align: 'c' }); T(g, '24-' + r.ref, 90, 22, INK, { align: 'c', s: 2 }); R(g, 89, 38, 3, 8, GOLD); R(g, 86, 44, 9, 3, GOLD);
      R(g, 0, 50, 180, 34, '#3d2b20'); for (let k = 0; k < N; k++) { const x = 90 + k * SP - r.off + SP / 2; if (x < -24 || x > 190) continue; box(g, x - 9, 52 + (k % 3) * 2, 19, 30, ['#e8cf96', '#dcc084', '#f0dca8'][k % 3]); box(g, x - 8, 48 + (k % 3) * 2, 15, 8, '#fff4dc'); T(g, r.refs[k], x, 50 + (k % 3) * 2, INK, { align: 'c' }); }
      if (S.fb > 0) R(g, 89 + r.g * SP - r.off, 48, 2, 36, GOOD); R(g, 0, 84, 180, 3, '#8a6242'); T(g, '< DRAG >', 50, 94, '#e8cf96', { align: 'c' }); K.btn(g, DROP, 'DROP IT IN', { col: '#ffd84a' });
    },
    down(r, x, y, S) { if (K.hit(DROP, x, y, 2)) { const d = Math.abs(this.gapAt(r) - r.g); S.spark(90, 60, d === 0); S.end(d === 0 ? 1 : d === 1 ? .4 : 0, d === 0 ? K.pick(['FILED WHERE IT CAN BE FOUND', 'DESMOND APPROVES', 'IN ITS PLACE']) : 'ONE FOLDER OUT. SEE THE GREEN.'); return; } if (y > 40 && y < 88) r.drag = [x, r.off]; },
    move(r, x) { if (r.drag) r.off = K.clamp(r.drag[1] - (x - r.drag[0]), 0, N * SP); },
    up(r) { if (r.drag) { r.drag = null; r.off = this.gapAt(r) * SP; } },
    want(r) { const d = r.g * SP - r.off; if (Math.abs(d) > 2) return { type: 'drag', x: 90, y: 66, tx: K.clamp(90 - d, 8, 172), ty: 66, ready: !r.drag }; return { type: 'tap', x: DROP[0] + 29, y: DROP[1] + 9, ready: true }; },
  });
}

/* ---------- 4. five to five (the set piece) ---------- */
function rush(E, ctx) {
  const N = ctx.level >= 3 ? 7 : 6, LEN = 30, seed = K.irnd(1, 4000), TX = k => 14 + k * 42, deck = Array.from({ length: N }, () => K.pick(TOOLS));
  E.cap('Five to five. Drag what each person needs up to the window before the clock strikes.');
  return rounds(E, { n: 1, time: LEN + .5, steady: true, by: 30, pause: 1.4,
    make() { return { i: 0, wait: .6, drag: null, bz: 0, served: 0 }; },
    update(r, dt, S) { r.bz = Math.max(0, r.bz - dt); r.wait = Math.max(0, r.wait - dt); if (r.i >= N || S.age >= LEN) { const q = r.served / N; S.end(q, q >= 1 ? 'FIVE O\'CLOCK. EVERYBODY SERVED.' : (N - r.served) + ' WILL COME BACK ON MONDAY'); } },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#d8cdb8'); box(g, 60, 12, 60, 50, '#cfe3e6'); R(g, 60, 58, 60, 4, '#8a6242'); const m = Math.min(5, Math.floor(S.age / LEN * 5)), sec = Math.floor((S.age / LEN * 300) % 60); box(g, 132, 11, 44, 18, INK); T(g, '16:5' + (5 + m > 9 ? 9 : 5 + m), 154, 14, m >= 4 ? '#ff8a7a' : '#9df0b0', { align: 'c', s: 1 }); K.bar(g, 136, 23, 36, 1 - S.age / LEN);
      for (let k = r.i + 1; k < Math.min(N, r.i + 4); k++) K.face(g, 8 + (k - r.i - 1) * 16, 44, seed + k * 37, 0); T(g, (N - r.i) + ' WAITING', 8, 34, '#7a6a55');
      if (r.i < N && r.wait <= 0) { K.face(g, 84, 30, seed + r.i * 37, r.bz > 0 ? -1 : 0); R(g, 80, 42, 20, 16, '#5b5566'); const l = K.wrap(NEED[deck[r.i]], 22); l.forEach((s, k) => T(g, s, 90, 14 + k * 7, r.bz > 0 ? BAD : INK, { align: 'c', bg: '#fff' })); }
      R(g, 0, 70, 180, 40, '#8a6242'); R(g, 0, 70, 180, 2, INK); TOOLS.forEach((t, k) => { if (r.drag && r.drag.k === k) return; box(g, TX(k) - 9, 76, 36, 28, '#b08050'); tool(g, t, TX(k) + 1, 79); T(g, t, TX(k) + 9, 97, '#fff4dc', { align: 'c' }); });
      if (r.drag) tool(g, TOOLS[r.drag.k], r.drag.x - 8, r.drag.y - 8);
    },
    down(r, x, y) { if (y < 72) return; const k = TOOLS.findIndex((t, i) => Math.abs(x - TX(i) - 9) < 20); if (k >= 0) r.drag = { k, x, y }; },
    move(r, x, y) { if (r.drag) { r.drag.x = x; r.drag.y = y; } },
    up(r, x, y, S) { const d = r.drag; r.drag = null; if (!d || r.i >= N || r.wait > 0 || y > 68 || x < 52 || x > 128) return; if (TOOLS[d.k] === deck[r.i]) { r.served++; r.i++; r.wait = .45; S.spark(x, y, true); } else { r.bz = .9; r.wait = .9; S.spark(x, y, false); } },
    want(r) { if (r.i >= N || r.wait > 0 || r.drag) return { ready: false }; const k = TOOLS.indexOf(deck[r.i]); return { type: 'drag', x: TX(k) + 9, y: 88, tx: 90, ty: 46, ready: true }; },
  });
}

/* ---------- 5. the records room: the deed that fits (tier 2) ---------- */
function records(E, ctx) {
  const CR = k => [4 + (k % 2) * 88, 38 + Math.floor(k / 2) * 17, 84, 15], seed = K.irnd(1, 4000);
  E.cap('They half remember the address. Tap the one deed that fits everything they said.');
  return rounds(E, { n: 2, time: 18, by: 8,
    make(i) {
      const mk = () => ({ no: K.irnd(11, 68), st: K.pick(STREETS), kd: K.pick(KINDS), ft: K.pick(FEAT) }), a = mk(), dec = Math.floor(a.no / 10), key = c => c.no + c.st + c.kd, C = [a]; let g = 0;
      const push = c => { if (!C.some(q => key(q) === key(c)) && !(c.kd === a.kd && Math.floor(c.no / 10) === dec && c.ft === a.ft)) C.push(c); };
      push(Object.assign(mk(), { kd: a.kd, no: dec * 10 + K.irnd(0, 9) })); push(Object.assign(mk(), { kd: a.kd, ft: a.ft })); push(Object.assign(mk(), { no: dec * 10 + K.irnd(0, 9), ft: a.ft })); while (C.length < 8 && g++ < 200) push(mk());
      const clues = ['IT WAS A ' + a.kd + ', I THINK.', 'THE NUMBER WAS IN THE ' + ['', 'TEENS', 'TWENTIES', 'THIRTIES', 'FORTIES', 'FIFTIES', 'SIXTIES'][dec] + '.', a.ft === 'BY THE BAKERY' || a.ft === 'CORNER HOUSE' ? 'IT WAS ' + (a.ft === 'CORNER HOUSE' ? 'THE ' : '') + a.ft + '.' : 'IT HAD A ' + a.ft + '.'];
      return { C: K.shuffle(C), a, clues, err: 0, bz: -1, bt: 0, face: seed + i * 71 };
    },
    update(r, dt) { r.bt = Math.max(0, r.bt - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#6b4a33'); K.face(g, 5, 11, r.face, 0); K.bubble(g, 22, 9, 154, r.clues.map(c => c.slice(0, 36)), { tail: false });
      r.C.forEach((c, k) => { const b = CR(k), hi = S.fb > 0 && c === r.a; box(g, b[0], b[1], b[2], b[3], r.bz === k && r.bt > 0 ? '#ffb0a0' : PAPER, hi ? GOOD : INK); T(g, c.no + ' ' + c.st + ' ' + c.kd, b[0] + 3, b[1] + 2, INK); T(g, c.ft, b[0] + 3, b[1] + 8, '#7a4a2b'); });
    },
    down(r, x, y, S) { const k = r.C.findIndex((c, i) => K.hit(CR(i), x, y)); if (k < 0) return; if (r.C[k] === r.a) { S.spark(x, y, true); S.end(Math.max(.2, 1 - .4 * r.err), r.err ? 'FOUND, ON THE SECOND DRAWER' : K.pick(['"THAT IS THE HOUSE!"', 'DRAWER F, AS EVER', 'A DEED IS A HOUSE, LYING FLAT'])); } else { r.err++; r.bz = k; r.bt = .5; S.spark(x, y, false); } },
    want(r) { const b = CR(r.C.indexOf(r.a)); return { type: 'tap', x: b[0] + 42, y: b[1] + 7, ready: r.bt <= 0 }; },
  });
}

/* ---------- 6. the minutes: the vote that stood at the gavel (tier 2) ---------- */
function minutes(E, ctx) {
  const lv = ctx.level, MN = [96, 86, 22, 19], PL = [122, 86, 22, 19], REC = [148, 86, 28, 19], sd = [0, 1, 2, 3, 4, 5, 6].map(() => K.irnd(1, 4000)), mot = K.sample(MOTIONS, 3), GAV = 5, hold = lv >= 3 ? 1.1 : 2.2;
  E.cap('Watch the hands. Some change their minds. Record how many were up when the gavel fell.');
  const P = k => [16 + k * 24, 46 - Math.round(Math.sin(k / 6 * Math.PI) * 10)];
  return rounds(E, { n: 3, time: 12, steady: true, by: 8,
    make(i) { const H = sd.map(() => { const up = K.rnd(.6, 3.2), a = Math.random(); return a < .3 ? [9, 9] : a < .6 || lv < 2 ? [up, 99] : [up, K.rnd(up + .8, GAV - .3)]; }); return { H, ayes: H.filter(h => h[0] < GAV && h[1] > GAV).length, n: 0, mot: mot[i] }; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#3b2a22'); T(g, 'MOTION:', 6, 11, '#c8a868'); T(g, r.mot, 6, 18, '#fff'); const a = S.age, frozen = a >= GAV, gone = a >= GAV + hold;
      sd.forEach((s, k) => { const [x, y] = P(k), up = !gone && (frozen ? r.H[k][0] < GAV && r.H[k][1] > GAV : a >= r.H[k][0] && a < r.H[k][1]); box(g, x - 4, y + 12, 20, 8, '#8a6242'); K.face(g, x, y, s, 0); if (up || (S.fb > 0 && r.H[k][0] < GAV && r.H[k][1] > GAV)) { R(g, x + 11, y - 9, 3, 11, '#f1c7a5'); R(g, x + 10, y - 11, 5, 3, '#f1c7a5'); } });
      if (frozen) T(g, gone ? 'THE HANDS ARE DOWN' : 'GAVEL!', 90, 72, GOLD, { align: 'c' }); else K.bar(g, 60, 73, 60, 1 - a / GAV, GOLD);
      T(g, 'AYES', 6, 86, '#c8a868'); T(g, r.n, 40, 88, '#fff', { s: 2 }); T(g, r.n >= 4 ? 'CARRIED' : 'LOST', 6, 98, r.n >= 4 ? '#7ae08a' : '#ff8a7a'); K.btn(g, MN, '-'); K.btn(g, PL, '+'); K.btn(g, REC, 'WRITE', { col: '#ffd84a', dim: !frozen });
    },
    down(r, x, y, S) {
      if (K.hit(MN, x, y, 1)) r.n = Math.max(0, r.n - 1); else if (K.hit(PL, x, y, 1)) r.n = Math.min(7, r.n + 1);
      else if (K.hit(REC, x, y, 1) && S.age >= GAV) { const d = Math.abs(r.n - r.ayes); S.spark(x, y, d === 0); S.end(d === 0 ? 1 : d === 1 ? ((r.n >= 4) === (r.ayes >= 4) ? .5 : .25) : 0, d === 0 ? r.ayes + ' TO ' + (7 - r.ayes) + '. ' + (r.ayes >= 4 ? 'CARRIED.' : 'LOST.') : 'IT WAS ' + r.ayes + ' TO ' + (7 - r.ayes)); }
    },
    want(r, S) { if (S.age < GAV + .1) return { ready: false }; const d = r.ayes - r.n; return d ? { type: 'tap', x: (d > 0 ? PL : MN)[0] + 11, y: 95, ready: true } : { type: 'tap', x: REC[0] + 14, y: 95, ready: true }; },
  });
}

/* ---------- 7. the permit clash (tier 3, a responsibility game) ---------- */
function clash(E, ctx) {
  const hard = ctx.level >= 4, AP = k => [6 + k * 86, 30, 82, 34], DT = k => [8 + k * 43, 84, 39, 20], STAMP = [70, 66, 40, 16];
  E.cap('Two permits, one street, one Saturday. Drag the stamp to the one received first. Drag the other to the next free Saturday.');
  return rounds(E, { n: 2, time: 20, by: 8,
    make() {
      const st = K.pick(STREETS) + ' ' + K.pick(KINDS), ev = K.sample(['STREET PARTY', 'MARKET DAY', 'FUN RUN', 'BAND PARADE', 'JUMBLE SALE'], 2), mon = K.pick(['MAY', 'JUN', 'JUL']), d1 = K.irnd(2, 14); let d2; do { d2 = K.irnd(2, 14); } while (d2 === d1);
      const sat0 = K.irnd(1, 6), sats = [0, 1, 2, 3].map(k => sat0 + k * 7), ci = K.irnd(0, hard ? 1 : 2), busy = sats.map((s, k) => k === ci || (k > ci && Math.random() < (hard ? .6 : .3))); if (busy.slice(ci + 1).every(Boolean)) busy[3] = false;
      return { st, mon, ap: [{ ev: ev[0], rec: d1 }, { ev: ev[1], rec: d2 }], win: d1 < d2 ? 0 : 1, sats, ci, busy, free: busy.findIndex((b, k) => k > ci && !b), ok: -1, moved: -1, to: -1, drag: null };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#d8cdb8'); T(g, r.st + ', SATURDAY ' + r.mon + ' ' + r.sats[r.ci], 90, 12, '#b8452f', { align: 'c' }); T(g, 'FIRST RECEIVED, FIRST SERVED', 90, 20, '#7a6a55', { align: 'c' });
      r.ap.forEach((a, k) => { if (r.drag && r.drag.k === k) return; const b = AP(k), res = S.fb > 0; box(g, b[0], b[1], b[2], b[3], r.moved === k ? '#e8e0d0' : '#fff', res ? (k === r.win ? GOOD : INK) : INK); T(g, a.ev, b[0] + 4, b[1] + 4, INK); T(g, 'RECEIVED', b[0] + 4, b[1] + 14, '#9a8f80'); T(g, 'MAR ' + a.rec, b[0] + 4, b[1] + 22, '#3b4a9a'); if (r.ok === k) { box(g, b[0] + 40, b[1] + 13, 38, 12, '#fff', GOOD); T(g, 'APPROVED', b[0] + 43, b[1] + 17, '#3a7a34'); } if (r.moved === k) T(g, '> ' + r.mon + ' ' + r.sats[r.to], b[0] + 44, b[1] + 22, '#b8452f'); });
      r.sats.forEach((s, k) => { const b = DT(k), bz = r.busy[k]; box(g, b[0], b[1], b[2], b[3], k === r.ci ? '#ffd0c8' : bz ? '#c8c0b0' : '#dff0d8', S.fb > 0 && k === r.free ? GOOD : INK); T(g, r.mon + ' ' + s, b[0] + 19, b[1] + 3, INK, { align: 'c' }); T(g, k === r.ci ? 'THIS ONE' : bz ? 'TAKEN' : 'FREE', b[0] + 19, b[1] + 11, bz || k === r.ci ? '#7a6a55' : '#3a7a34', { align: 'c' }); });
      if (!(r.drag && r.drag.k === 9)) { box(g, STAMP[0], STAMP[1], STAMP[2], STAMP[3], '#b8452f'); T(g, 'APPROVED', STAMP[0] + 20, STAMP[1] + 5, '#fff', { align: 'c' }); }
      if (r.drag) { if (r.drag.k === 9) { box(g, r.drag.x - 20, r.drag.y - 8, 40, 16, '#b8452f'); T(g, 'APPROVED', r.drag.x, r.drag.y - 3, '#fff', { align: 'c' }); } else { box(g, r.drag.x - 30, r.drag.y - 10, 60, 20, '#fff'); T(g, r.ap[r.drag.k].ev, r.drag.x, r.drag.y - 3, INK, { align: 'c' }); } }
    },
    down(r, x, y) { if (K.hit(STAMP, x, y, 3)) r.drag = { k: 9, x, y }; else { const k = [0, 1].find(i => K.hit(AP(i), x, y)); if (k !== undefined) r.drag = { k, x, y }; } },
    move(r, x, y) { if (r.drag) { r.drag.x = x; r.drag.y = y; } },
    up(r, x, y, S) {
      const d = r.drag; r.drag = null; if (!d) return;
      if (d.k === 9) { const k = [0, 1].find(i => K.hit(AP(i), x, y, 2)); if (k !== undefined) { r.ok = k; if (r.moved === k) { r.moved = -1; r.to = -1; } S.spark(x, y, k === r.win); } }
      else { const t = [0, 1, 2, 3].find(i => K.hit(DT(i), x, y, 3)); if (t !== undefined && !r.busy[t] && t !== r.ci && r.ok !== d.k) { r.moved = d.k; r.to = t; S.spark(x, y, t === r.free); } }
      if (r.ok >= 0 && r.moved >= 0) { const a = r.ok === r.win, b = r.to === r.free, q = a && b ? 1 : a ? .5 : b ? .4 : 0; S.end(q, q >= 1 ? K.pick(['BOTH PARTIES WILL HAPPEN', 'FAIR, AND IN WRITING', 'DECIDED AS FOR A NEIGHBOR']) : !a ? 'THE OTHER ONE WAS RECEIVED FIRST' : 'THERE WAS AN EARLIER FREE SATURDAY'); }
    },
    want(r) { if (r.drag) return { ready: false }; if (r.ok !== r.win) { const b = AP(r.win); return { type: 'drag', x: STAMP[0] + 20, y: STAMP[1] + 8, tx: b[0] + 41, ty: b[1] + 17, ready: true }; } const a = AP(1 - r.win), t = DT(r.free); return { type: 'drag', x: a[0] + 41, y: a[1] + 17, tx: t[0] + 19, ty: t[1] + 10, ready: true }; },
  });
}

/* ---------- 8. the public notice board (tier 3) ---------- */
function notice(E, ctx) {
  const C = 16, BX = 26, BY = 24, GW = 8, GH = 5, tpl = K.pick(PACK), names = K.sample(NOTICES, 5);
  E.cap('Everything on the tray has to go up. Drag each notice onto the board. No overlaps, nothing over the edge.');
  const TR = k => [6 + k * 35, 112];
  return rounds(E, { n: 1, time: 42, by: 6, pause: 1.3,
    make() { const P = K.shuffle(tpl.map((t, k) => ({ w: t[2], h: t[3], sx: t[0], sy: t[1], nm: names[k], c: NCOL[k], at: null }))); return { P, drag: null }; },
    fits(r, p, cx, cy) { if (cx < 0 || cy < 0 || cx + p.w > GW || cy + p.h > GH) return false; return !r.P.some(q => q !== p && q.at && cx < q.at[0] + q.w && cx + p.w > q.at[0] && cy < q.at[1] + q.h && cy + p.h > q.at[1]); },
    piece(g, p, x, y, c, hi) { box(g, x, y, p.w * c, p.h * c, p.c, hi || INK); if (c > 8) { K.wrap(p.nm, Math.max(4, Math.floor(p.w * c / 4) - 1)).slice(0, 3).forEach((l, k) => T(g, l, x + 3, y + 4 + k * 7, INK)); K.disc(g, x + p.w * c / 2, y + 2, 1, BAD); } },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#d8cdb8'); box(g, BX - 3, BY - 3, GW * C + 6, GH * C + 6, '#7a5a3c'); R(g, BX, BY, GW * C, GH * C, '#c9a877'); for (let k = 1; k < GW; k++) R(g, BX + k * C, BY, 1, GH * C, '#b8966a'); for (let k = 1; k < GH; k++) R(g, BX, BY + k * C, GW * C, 1, '#b8966a'); T(g, 'PUBLIC NOTICES', 8, 12, '#7a4a2b');
      r.P.forEach((p, k) => { if (r.drag && r.drag.p === p) return; if (p.at) this.piece(g, p, BX + p.at[0] * C, BY + p.at[1] * C, C); else { const t = TR(k); this.piece(g, p, t[0], t[1], 6); T(g, p.nm.split(' ')[0].slice(0, 7), t[0], t[1] + 34, '#7a6a55'); } });
      if (r.drag) { const p = r.drag.p, cx = Math.round((r.drag.x - r.drag.ox - BX) / C), cy = Math.round((r.drag.y - r.drag.oy - BY) / C), ok = this.fits(r, p, cx, cy); if (ok) R(g, BX + cx * C, BY + cy * C, p.w * C, p.h * C, '#ffffff66'); this.piece(g, p, r.drag.x - r.drag.ox, r.drag.y - r.drag.oy, C, ok ? GOOD : BAD); }
      T(g, r.P.filter(p => p.at).length + ' OF 5 UP', 174, 12, INK, { align: 'r' });
    },
    down(r, x, y) {
      const on = r.P.find(p => p.at && x >= BX + p.at[0] * C && x < BX + (p.at[0] + p.w) * C && y >= BY + p.at[1] * C && y < BY + (p.at[1] + p.h) * C); if (on) { r.drag = { p: on, x, y, ox: x - BX - on.at[0] * C, oy: y - BY - on.at[1] * C }; on.at = null; return; }
      const k = r.P.findIndex((p, i) => !p.at && x >= TR(i)[0] - 3 && x < TR(i)[0] + 33 && y >= 108); if (k >= 0) r.drag = { p: r.P[k], x, y, ox: 4, oy: 4 };
    },
    move(r, x, y) { if (r.drag) { r.drag.x = x; r.drag.y = y; } },
    up(r, x, y, S) { const d = r.drag; r.drag = null; if (!d) return; const cx = Math.round((x - d.ox - BX) / C), cy = Math.round((y - d.oy - BY) / C); if (this.fits(r, d.p, cx, cy)) { d.p.at = [cx, cy]; S.spark(x, y, true); if (r.P.every(p => p.at)) S.end(1, K.pick(['ALL UP. ALL LEGAL.', 'NOT A PIN TO SPARE', 'THE BOARD IS A WORK OF ART'])); } },
    timeout(r, S) { S.end(r.P.filter(p => p.at).reduce((a, p) => a + p.w * p.h, 0) / 40 * .7, 'SOME NOTICES ARE STILL ON THE TRAY'); },
    want(r) { if (r.drag) return { ready: false }; const bad = r.P.find(p => p.at && (p.at[0] !== p.sx || p.at[1] !== p.sy)), k = r.P.findIndex(p => !p.at); if (k < 0 && !bad) return { ready: false }; const p = bad && k < 0 ? bad : r.P[k]; if (bad) { return { type: 'drag', x: BX + bad.at[0] * C + 4, y: BY + bad.at[1] * C + 4, tx: 12, ty: 150, ready: true }; } const t = TR(k); return { type: 'drag', x: t[0] + 1, y: t[1] + 1, tx: BX + p.sx * C + 4, ty: BY + p.sy * C + 4, ready: true }; },
  });
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'city_clerk',
  tiers: [
    { name: 'Counter assistant', does: 'Serve the window, check every box, file by number, and survive five to five',
      tease: [{ who: 'desmond', text: 'The records drawers are not for assistants. Yet. I have seen you looking at drawer F.' }, { who: 'prudence', text: 'Permits clerks take the minutes at council. Write what they said, not what they meant.' },
        { who: 'tilly', text: 'When you move up you get to FIND things. Deeds! From half an address! It is the best bit.' }, { who: 'desmond', text: 'One day somebody will ask you for "the house with the blue door". Be ready.' }] },
    { name: 'Permits clerk', does: 'Find deeds in the records room, take the minutes of the council vote',
      tease: [{ who: 'prudence', text: 'When two permits want the same street, a records officer decides. Soon that is you.' }, { who: 'desmond', text: 'The public notice board is the law, with pins in it. Officers keep it. It is harder than it looks.' },
        { who: 'tilly', text: 'Two street parties, one street. Ms. Oyelaran sorted it in a minute. I watched. It was like chess.' }, { who: 'prudence', text: 'First received, first served. And the other one gets the next free Saturday, in writing.' }] },
    { name: 'Records officer', does: 'Settle permit clashes, keep the public notice board' },
  ],
  tasks: [
    { id: 'five_to_five', name: 'Five to Five', station: 'clerk_window', minutes: 5, anim: 'talk', bonus: 2.5 },
    { id: 'take_minutes', name: 'Write Up the Vote', station: 'clerk_forms', minutes: 6, anim: 'work', bonus: 1.5, tier: 2 },
    { id: 'permit_clash', name: 'Settle a Permit Clash', station: 'clerk_window', minutes: 8, anim: 'talk', bonus: 2.5, tier: 3 },
  ],
  games: {
    counter: { title: 'The Counter', hint: 'The right form. Then the change.', tier: 1, make: counter },
    checkform: { title: 'Every Box', hint: 'Circle what is wrong. Stamp or hand back.', tier: 1, make: checkform },
    file: { title: 'The Drawer', hint: 'Riffle to its number. Drop it in.', tier: 1, make: file },
    rush: { title: 'Five to Five', hint: 'Drag what each one needs to the window.', tier: 1, verdicts: ['Come back Monday', 'Most got served', 'Nearly all', 'Doors shut at five. All served.'], make: rush },
    records: { title: 'The Records Room', hint: 'Tap the deed that fits every clue.', tier: 2, make: records },
    minutes: { title: 'The Minutes', hint: 'Count the hands at the gavel.', tier: 2, make: minutes },
    clash: { title: 'The Permit Clash', hint: 'Approve the first. Move the other.', tier: 3, make: clash },
    notice: { title: 'The Notice Board', hint: 'Fit every notice on the board.', tier: 3, tall: true, make: notice },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const win = () => { const f = K.pick(FORMS); return { title: 'At the window: ' + f[1].toLowerCase(), custAt: { tag: 'clerk_window' }, steps: [s('serve_window', { any: 1, game: 'counter', data: { form: f[0] } })] }; };
    const chk = title => ({ title, steps: [s('check_form', { game: 'checkform' })] }), fil = title => ({ title, steps: [s('file_away', { any: 1, game: 'file' })] });
    /* REAL-PLAY (lane B): `counter` was 12 of 26 games: every third person at the window asks for a folder from the drawer instead */
    let wn = K.irnd(0, 2); const win0 = win, winOr = () => (++wn % 3 === 0 ? { title: 'At the window: a copy from the drawer, please', custAt: { tag: 'clerk_window' }, steps: [s('serve_window', { any: 1, game: 'file', name: 'Find the Folder' })] } : win0());
    const num = { id: 'num', filler: 1, make: () => ({ title: 'Now serving', steps: [s('call_number')] }) };
    return [
      { id: 'open', name: 'Doors at nine', share: .12, say: 'Ms. Oyelaran: "A form is a kindness that somebody wrote down."',
        must: [{ id: 'tray', make: () => chk('The overnight tray') }, { id: 'file', make: () => fil('Yesterday\'s permits') }] },
      { id: 'queue', name: 'The morning queue', share: .26, say: 'Tilly: "Number forty-one! Forty-one? Going once."',
        must: [{ id: 'deed', tier: 2, par: true, make: () => ({ title: 'A deed, from half an address', steps: [s('find_record', { any: 1, game: 'records' })] }) }],
        stream: [{ id: 'win', every: [16, 22], first: 2, max: 2, patience: 110, make: winOr }, { id: 'chk', every: [34, 44], first: 18, make: () => chk('A form left on the table') }, num] },
      { id: 'lull', name: 'The filing hour', share: .2, say: 'Desmond: "Somebody filed 1987 under 1978. I found it in four minutes. I timed myself."',
        must: [{ id: 'file', par: true, make: () => fil('The morning\'s folders') }, { id: 'vote', tier: 2, par: true, make: () => ({ title: 'Tuesday\'s council votes', steps: [s('take_minutes', { game: 'minutes' })] }) }, { id: 'board', tier: 3, par: true, make: () => ({ title: 'The notice board is full', steps: [s('post_notice', { game: 'notice' })] }) }],
        stream: [{ id: 'win', every: [34, 44], first: 20, max: 1, patience: 130, make: winOr }, t < 3 && { id: 'pin', filler: 1, make: () => ({ title: 'A notice to pin up', steps: [s('post_notice', { name: 'Pin Up a Notice' })] }) }, num].filter(Boolean) },
      { id: 'after', name: 'The afternoon', share: .22, say: 'Ms. Oyelaran: "Read the box they left empty first. That is where the story is."',
        must: [{ id: 'clash', tier: 3, par: true, make: () => ({ title: 'Two permits, one street', steps: [s('permit_clash', { any: 1, game: 'clash' })] }) }],
        stream: [{ id: 'win', every: [14, 19], first: 2, max: 2, patience: 100, make: winOr }, { id: 'chk', every: [30, 40], first: 12, make: () => chk('Check it before they queue again') }, num] },
      { id: 'rush', name: 'Five to five', share: .2, say: 'Ms. Oyelaran: "We shut at five. Not five past. Five past is how it starts."',
        must: [{ id: 'five', make: () => ({ title: 'Five to five: the queue is at the door', steps: [s('five_to_five', { any: 1, game: 'rush' })] }) }, { id: 'last', make: () => fil('The last folder of the day') }],
        stream: [{ id: 'endf', filler: 1, make: () => ({ title: 'Blinds down, stamps away', steps: [s('call_number', { name: 'Tidy the Counter' })] }) }] },
    ];
  },
  goals: [
    { id: 'queue', text: 'Nobody gives up in the queue', bonus: 3, test: s => s.missed === 0 && s.served > 0 },
    { id: 'boxes', text: 'Not one empty box gets stamped', bonus: 4, test: s => s.count('checkform') > 0 && s.min('checkform') >= .6 && s.avg('checkform') >= .85 },
    { id: 'filed', text: 'Everything filed in its place', bonus: 3, test: s => s.count('file') > 1 && s.min('file') >= .85 },
    { id: 'five', text: 'Everybody served before five', bonus: 5, test: s => s.best('rush') >= .95 },
    { id: 'lists', text: 'Finish the nine o\'clock list and shut on time', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('rush').must > 0 && s.phase('rush').done >= s.phase('rush').must },
    { id: 'deed', tier: 2, text: 'The right deed, first drawer', bonus: 4, test: s => s.count('records') > 0 && s.min('records') >= .85 },
    { id: 'votes', tier: 2, text: 'Every vote recorded as it stood', bonus: 4, test: s => s.count('minutes') > 0 && s.min('minutes') >= .95 },
    { id: 'clash', tier: 3, text: 'Both permits settled fairly', bonus: 5, test: s => s.best('clash') >= .95 },
  ],
  pace: 2.5,
};
export const order = 139;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  counter: ["Ms. Oyelaran: \"Right form, right change. Next, please.\"", "Ms. Oyelaran: \"Wrong form. They will be back on Thursday.\""],
  checkform: ["Ms. Oyelaran: \"Every box checked. That stamp means something.\"", "Ms. Oyelaran: \"You stamped an empty box. Look again.\""],
  file: ["Desmond: \"In its number. I could find that in the dark.\"", "Desmond: \"Wrong drawer. A misfiled folder is gone for years.\""],
  rush: ["Tilly: \"Everybody served and it is five sharp. Lock the door!\"", "Tilly: \"Some left with nothing. Five to five is cruel.\""],
  records: ["Desmond: \"That is the deed. Every clue fits.\"", "Desmond: \"Not that one. Read the clues once more.\""],
  minutes: ["Ms. Oyelaran: \"The count is right. It goes in the minutes.\"", "Ms. Oyelaran: \"Count the hands again. Minutes are forever.\""],
  clash: ["Ms. Oyelaran: \"First come, first approved. The other one moved.\"", "Ms. Oyelaran: \"Two parades in one street. That will not do.\""],
  notice: ["Tilly: \"They all fit! And you can read every one.\"", "Tilly: \"One is left over. The board is a puzzle, I know.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  counter: ["prudence", "Listen to what they need, in their own words.", "Tap the form that it really is.", "Then tap coins in the tray to count out their change."],
  checkform: ["prudence", "Read every box on the form.", "Tap any that is empty or cannot be right.", "All good: stamp it. Otherwise hand it back."],
  file: ["desmond", "Drag the folders left or right.", "Stop when the gap for this number is under the arrow.", "Then press Drop it in."],
  rush: ["tilly", "Each person at the window needs one thing.", "Drag that thing up to them.", "Everybody served before the clock strikes five."],
  records: ["desmond", "They half remember the address.", "Read each clue against the deeds.", "Tap the one deed that fits everything they said."],
  minutes: ["prudence", "Watch the hands. Some change their minds.", "Count the hands that are up when the gavel falls.", "Set that number with - and +. Then Write."],
  clash: ["prudence", "Two permits want one street on one Saturday.", "Drag the stamp to the one that was received first.", "Drag the other to the next free Saturday."],
  notice: ["tilly", "Everything on the tray has to go up.", "Drag each notice onto the board.", "No overlaps. Nothing over the edge."],
};
const FIRST = {"by": "prudence", "hello": "A training day. The queue will wait. It always has.", "phases": {"open": "Doors at nine. The overnight tray first.", "queue": "The morning queue. One person at a time.", "lull": "The filing hour. Drawer work.", "after": "The afternoon. Check every box.", "rush": "Five to five. Calmly."}, "bye": "Everything stamped is right. That is all I ask. Good."};
const WELCOME = [["desmond", "The records room and the minutes are yours now. Deeds do not lie. People misremember."], ["prudence", "Permit clashes and the notice board. Your decisions carry the seal now."]];
export function init(G) { G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
