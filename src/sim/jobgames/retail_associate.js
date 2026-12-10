// jobgames/retail_associate.js — RETAIL ASSOCIATE at the Thread & Co. outlet, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, round 3.
//
// DESIGN. The fantasy: a clothes shop in a mall where the floor lead worries by tidying, the window dresser takes the mannequins' side, and the job is making people
// feel that nobody is watching them look. You start in stock. The core loop is the floor: fold each garment on Gwen's board in its own order, "sleeve, sleeve, half,
// half" (FOLD), put the rail back in size order with the hangers all one way and fetch the size that is missing (RAIL), and at the till handle a return properly:
// find the line on the receipt and count the refund out of the drawer (TILL). The day has the shape the outlet has: opening the floor, the noon mall walkers (wave on
// lap three), the afternoon sale rush when the table is a heap every ten minutes, a quiet hour when Saffron tries on the green dress and puts it back, and closing.
// Tier 2 (Sales associate) puts you at the fitting room: count the hangers in and out (FITTING) and find the one piece that suits from three things the customer says
// (SUIT). Tier 3 (Floor stylist) is the shop's face: reprice the sale tags without a calculator (TAGS) and dress the WINDOW to Paolo's theme inside Imani's budget,
// with a hat for Lord Byron. The set piece people remember: the sale afternoon, three tickets deep, and a window that makes somebody late for the bus.
import { K } from '../_jobkit.js';
import { base as base0, NO, tap, mid, bigFace } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Gwen finishes it for you, tidying as she goes.' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, GOOD, BAD, GOLD } = K, T = K.text;
const LITE = '#bfe8b0', PINK = '#f3b0a8', DIM = '#6b5a3a', WOOD = '#c9a070', CLOTH = ['#e05a3a', '#4f7df0', '#3fae5a', '#f2c230', '#a66bea', '#2f9c95', '#e0527a', '#8a8f99'], COLN = ['RED', 'BLUE', 'GREEN', 'YELLOW', 'PURPLE', 'TEAL', 'PINK', 'GRAY'];

/* ---------- 1. fold: every garment has its own order on the board ---------- */
const GARM = [['SHIRT', ['LS', 'RS', 'HEM', 'HEM'], 1, 'SLEEVE, SLEEVE, HALF, HALF'], ['SWEATER', ['LS', 'RS', 'HEM'], 1, 'SLEEVE, SLEEVE, HALF'], ['TROUSERS', ['SIDE', 'HEM', 'HEM'], 0, 'LEG ON LEG, HALF, HALF'], ['SCARF', ['SIDE', 'SIDE', 'HEM'], 0, 'LONG WAY TWICE, THEN HALF'],
  ['T-SHIRT', ['LS', 'RS', 'HEM'], 1, 'SLEEVE, SLEEVE, HALF'], ['TOWEL', ['HEM', 'SIDE', 'HEM'], 0, 'HALF, ACROSS, HALF'], ['CARDIGAN', ['RS', 'LS', 'HEM', 'HEM'], 1, 'RIGHT, LEFT, HALF, HALF'], ['JEANS', ['SIDE', 'HEM', 'HEM'], 0, 'LEG ON LEG, HALF, HALF']];
function gFold(E) {
  const n = 2 + (E.d > .5 ? 1 : 0), g = base(E, 12 + n * 9), list = K.sample(GARM, n), CX = 70; let gi = 0, st = null, drag = null, err = 0, done = 0, wait = 0, total = list.reduce((a, q) => a + q[1].length, 0);
  const mk = () => { const q = list[gi]; st = { q, k: 0, w: q[2] ? 44 : q[0] === 'SCARF' ? 64 : 40, h: 60, ls: q[2], rs: q[2], col: K.pick(CLOTH) }; }; mk();
  const body = () => [CX - st.w / 2, 60 - st.h / 2, st.w, st.h];
  const handles = () => { const b = body(), H = []; if (st.ls) H.push(['LS', b[0] - 12, b[1] + 8, CX, b[1] + 14]); if (st.rs) H.push(['RS', b[0] + b[2] + 12, b[1] + 8, CX, b[1] + 14]); H.push(['HEM', CX, b[1] + b[3], CX, b[1] + 3]); H.push(['SIDE', b[0], 60, b[0] + b[2] - 3, 60]); return H; };
  g.timeup = () => g.finish(done / total * .5);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { gi++; E.prog(gi, n); if (gi >= n) { gi = n - 1; E.cap(err ? 'Gwen refolds one. She is not cross. She is tidying.' : 'Gwen: "Sleeve, sleeve, half, half. Like a choir."'); g.finish(g.mark(K.clamp(1 - err * .15, 0, 1), 4 + total * 1.8), .5); } else mk(); } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; const hd = handles().find(q => Math.hypot(x - q[1], y - q[2]) <= 11); if (hd) drag = { hd, x, y }; };
  g.move = (x, y) => { if (drag) { drag.x = x; drag.y = y; } };
  g.up = (x, y) => { if (!drag) return; const hd = drag.hd; drag = null; if (g.busy() || Math.hypot(x - hd[3], y - hd[4]) > 14) return; const want = st.q[1][st.k];
    if (hd[0] !== want) { err++; g.bad(x, y); E.cap('Not yet. The board says: ' + st.q[3].toLowerCase() + '.'); return; } if (want === 'LS') st.ls = 0; else if (want === 'RS') st.rs = 0; else if (want === 'HEM') st.h = Math.max(14, st.h / 2); else st.w = Math.max(14, st.w / 2); st.k++; done++; g.good(x, y); if (st.k >= st.q[1].length) wait = .6; };
  g.draw = c => { box(c, 14, 18, 112, 84, WOOD); R(c, 16, 20, 108, 2, '#d9b888'); const b = body(), sh = '#00000022'; if (st.ls) { R(c, b[0] - 15, b[1] + 1, 16, 14, INK); R(c, b[0] - 14, b[1] + 2, 15, 12, st.col); } if (st.rs) { R(c, b[0] + b[2] - 1, b[1] + 1, 16, 14, INK); R(c, b[0] + b[2], b[1] + 2, 15, 12, st.col); }
    box(c, b[0], b[1], b[2], b[3], st.col); if (st.q[2]) { R(c, CX - 5, b[1] + 1, 10, 3, '#ffffff'); if (!st.ls) R(c, b[0] + 2, b[1] + 6, b[2] / 2 - 3, 10, sh); if (!st.rs) R(c, CX + 1, b[1] + 6, b[2] / 2 - 3, 10, sh); } else if (st.k === 0 && st.q[0] !== 'SCARF' && st.q[0] !== 'TOWEL') R(c, CX - 1, b[1] + 10, 2, b[3] - 11, INK); for (let k = 0; k < st.k; k++) R(c, b[0] + 2, b[1] + b[3] - 3 - k * 2, b[2] - 4, 1, sh);
    if (wait <= 0 && !g.busy()) for (const hd of handles()) { const on = drag && drag.hd[0] === hd[0]; ring(c, hd[1], hd[2], 5, on ? GOLD : '#ffffff'); disc(c, hd[1], hd[2], 2, on ? GOLD : INK); } if (drag) { line(c, drag.hd[1], drag.hd[2], drag.x, drag.y, GOLD); ring(c, drag.hd[3], drag.hd[4], 6 + Math.sin(g.t * 9), GOLD); }
    K.card(c, 130, 4, 47, 70); T(c, 'THE BOARD', 153, 7, DIM, { align: 'c' }); T(c, st.q[0], 153, 15, BAD, { align: 'c' }); if (E.d < .6 || st.k > 0 || g.t < 3) st.q[1].forEach((f, k) => T(c, (k + 1) + ' ' + (f === 'LS' ? 'L SLEEVE' : f === 'RS' ? 'R SLEEVE' : f === 'HEM' ? 'HALF UP' : 'ACROSS'), 133, 25 + k * 8, k < st.k ? GOOD : k === st.k ? INK : '#8a8272')); else K.wrap(st.q[3], 11).forEach((l, k) => T(c, l, 133, 25 + k * 7, INK));
    T(c, 'DRAG A DOT TO', 153, 80, DIM, { align: 'c' }); T(c, 'FOLD IT IN', 153, 87, DIM, { align: 'c' }); T(c, (gi + 1) + '/' + n, 153, 96, INK, { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy() || wait > 0) return NO; const hd = handles().find(q => q[0] === st.q[1][st.k]); return hd ? { type: 'drag', x: hd[1], y: hd[2], tx: hd[3], ty: hd[4], ready: true } : NO; };
  E.prog(0, n); return g;
}

/* ---------- 2. rail: hangers one way, sizes in order, fetch the missing one ---------- */
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
function gRail(E) {
  const all = E.d > .5 ? SIZES : SIZES.slice(0, 5), miss = K.irnd(1, all.length - 2), g = base(E, 36), col = K.pick(CLOTH), hx = i => 22 + i * (136 / (all.length - 1));
  let arr = K.shuffle(all.filter((_, i) => i !== miss)).map(sz => ({ sz, flip: 0 })); const nf = 1 + (E.d > .4 ? 1 : 0); K.sample(arr, nf).forEach(h => { h.flip = 1; }); if (arr.every((h, i) => i === 0 || SIZES.indexOf(h.sz) > SIZES.indexOf(arr[i - 1].sz))) arr.reverse();
  const boxes = K.shuffle([all[miss], ...K.sample(SIZES.filter(q => q !== all[miss]), 3)]), bx = i => [8 + i * 43, 80, 38, 20], sorted = () => arr.every((h, i) => i === 0 || SIZES.indexOf(h.sz) > SIZES.indexOf(arr[i - 1].sz)), want0 = () => arr.slice().sort((a, b) => SIZES.indexOf(a.sz) - SIZES.indexOf(b.sz)); let drag = null, err = 0, got = false, moves = 0;
  const phase = () => (arr.some(h => h.flip) ? 0 : !sorted() ? 1 : 2);
  g.timeup = () => g.finish(phase() / 3 * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; if (y >= 78) { if (phase() < 2) { E.cap('The rail first. Then the stockroom.'); return; } const i = [0, 1, 2, 3].find(k => K.hit(bx(k), x, y)); if (i === undefined) return; if (boxes[i] === all[miss]) { got = true; arr.splice(miss, 0, { sz: all[miss], flip: 0 }); g.good(x, y); E.cap(err ? 'Complete. Gwen turns one hanger a quarter inch.' : 'Gwen: "Size labels to the front. Nobody ought to have to ask."'); g.finish(g.mark(K.clamp(1 - err * .15 - Math.max(0, moves - arr.length) * .05, 0, 1), 14), .9); } else { err++; g.bad(x, y); } return; }
    const i = arr.findIndex((h, k) => Math.abs(x - hx(k)) <= 9 && y > 14 && y < 74); if (i < 0) return; if (arr[i].flip) { arr[i].flip = 0; g.good(x, y); return; } if (phase() === 0) { E.cap('Hangers all one way first.'); return; } drag = { i, x, y }; };
  g.move = (x, y) => { if (drag) { drag.x = x; drag.y = y; } };
  g.up = x => { if (!drag) return; const i = drag.i; drag = null; if (g.busy()) return; let j = 0, bd = 999; for (let k = 0; k < arr.length; k++) if (Math.abs(x - hx(k)) < bd) { bd = Math.abs(x - hx(k)); j = k; } if (j === i) return; const h = arr.splice(i, 1)[0]; arr.splice(j, 0, h); moves++; E.beat(.6); };
  const hanger = (c, x, h, lift) => { const y = 22 - (lift || 0); R(c, x, y - 6, 1, 5, INK); R(c, x + (h.flip ? -3 : 1), y - 7, 3, 1, INK); line(c, x - 8, y + 4, x, y, INK); line(c, x + 8, y + 4, x, y, INK); box(c, x - 9, y + 4, 18, 30, h.flip ? '#b9b2a2' : col); R(c, x - 3, y + 5, 6, 3, '#ffffff'); T(c, h.sz, x, y + 15, '#ffffff', { align: 'c', bg: INK }); if (h.flip) T(c, 'TURN', x, y + 38, BAD, { align: 'c' }); };
  g.draw = c => { R(c, 6, 14, 168, 2, INK); R(c, 6, 12, 2, 62, '#8a8f99'); R(c, 172, 12, 2, 62, '#8a8f99'); arr.forEach((h, i) => { if (!(drag && drag.i === i)) hanger(c, hx(i), h); }); if (drag) hanger(c, drag.x, arr[drag.i], 4);
    const ph = phase(); T(c, ['1 TAP THE HANGERS FACING WRONG', '2 DRAG INTO SIZE ORDER', '3 STOCKROOM: THE MISSING SIZE', ''][got ? 3 : ph], 6, 3, ph === 2 ? BAD : INK); R(c, 0, 76, E.W, 2, '#8a8f99'); boxes.forEach((s2, i) => { const r = bx(i); box(c, r[0], r[1], r[2], r[3], ph === 2 ? '#e8c078' : '#d8d0bd'); R(c, r[0] + 1, r[1] + 8, r[2] - 2, 1, '#8a5a2b'); T(c, s2, r[0] + r[2] / 2, r[1] + 11, ph === 2 ? INK : '#8a8272', { align: 'c', s: 1 }); }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const f = arr.findIndex(h => h.flip); if (f >= 0) return tap(hx(f), 40); if (!sorted()) { const w = want0(), i = arr.findIndex((h, k) => h !== w[k]), j = arr.indexOf(w[i]); return { type: 'drag', x: hx(j), y: 40, tx: hx(i) - (j > i ? 2 : -2), ty: 40, ready: true }; } return mid(bx(boxes.indexOf(all[miss]))); };
  return g;
}

/* ---------- 3. till: a return against the receipt. Find the line, count the refund out ---------- */
const ITEMS = ['BLUE SCARF', 'BLUE SOCKS', 'GRAY JEANS', 'GRAY JACKET', 'RED BELT', 'RED BERET', 'GREEN DRESS', 'GREEN SCARF', 'WHITE SHIRT', 'WHITE SOCKS', 'BLACK JEANS', 'BLACK BELT', 'TEAL JUMPER', 'PINK GLOVES'];
function gTill(E) {
  const rounds = E.d > .55 ? 2 : 1, g = base(E, 12 + rounds * 16), DEN = [20, 10, 5, 1], db = i => [96 + (i % 2) * 41, 46 + Math.floor(i / 2) * 22, 38, 19], NOT = [4, 86, 84, 14]; let r = 0, lines, back, pick, paid, wait = 0, sum = 0, err = 0, res = '';
  const mk = () => { const nm = K.sample(ITEMS, 5); lines = nm.slice(0, 4).map(q => ({ nm: q, p: K.pick([6, 8, 9, 12, 14, 17, 19, 23, 26, 31, 34, 38]) })); const absent = E.d > .3 && Math.random() < .25; back = absent ? { nm: nm[4], p: 0, no: 1 } : K.pick(lines); pick = -1; paid = 0; res = ''; }; mk();
  const lr = i => [4, 26 + i * 14, 84, 13], closeOut = q => { sum += q; if (q >= .9) g.good(60, 50); else g.bad(60, 50); wait = q >= .9 ? .7 : 1.4; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.cap(sum / rounds > .85 ? 'Gwen: "Bag by its handles. And you said thank you. Good."' : 'Gwen recounts the drawer. In private. She will deal with it in private.'); g.finish(g.mark(sum / rounds, rounds * 9), .5); } else mk(); } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; if (pick < 0) { if (K.hit(NOT, x, y, 1)) { if (back.no) { res = 'NOT OURS. KINDLY SAID.'; closeOut(1); } else { err++; res = 'IT IS ON THE RECEIPT'; closeOut(.2); } return; } const i = lines.findIndex((l, k) => K.hit(lr(k), x, y)); if (i < 0) return; if (lines[i] === back) { pick = i; g.good(x, y); } else { res = back.no ? 'THAT WAS NOT ON IT AT ALL' : 'WRONG LINE: ' + back.nm; closeOut(.2); } return; }
    const d = [0, 1, 2, 3].find(k => K.hit(db(k), x, y)); if (d === undefined) return; paid += DEN[d]; E.beat(.5); if (paid === back.p) { res = 'REFUND $' + back.p + '. EXACT.'; closeOut(1); } else if (paid > back.p) { res = 'TOO MUCH: IT WAS $' + back.p; closeOut(.35); } };
  g.draw = c => { K.card(c, 3, 3, 86, 80); T(c, 'RECEIPT', 46, 6, DIM, { align: 'c' }); T(c, 'THREAD & CO.', 46, 13, INK, { align: 'c' }); lines.forEach((l, i) => { const q = lr(i); if (pick === i) R(c, q[0], q[1], q[2], q[3], '#ffe680'); T(c, l.nm, q[0] + 2, q[1] + 4, INK); T(c, '$' + l.p, q[0] + q[2] - 2, q[1] + 4, INK, { align: 'r' }); R(c, q[0], q[1] + 12, q[2], 1, '#d8d0bd'); });
    K.btn(c, NOT, 'NOT ON THE RECEIPT', { dim: pick >= 0 }); T(c, 'THEY HAND BACK:', 136, 4, DIM, { align: 'c' }); box(c, 96, 11, 80, 14, '#ffffff'); T(c, back.nm, 136, 15, BAD, { align: 'c' }); T(c, pick < 0 ? 'TAP ITS LINE' : 'COUNT OUT $' + back.p, 136, 29, INK, { align: 'c' }); T(c, pick < 0 ? '' : 'PAID $' + paid, 136, 37, paid > back.p ? BAD : GOOD, { align: 'c' });
    DEN.forEach((d, i) => { const q = db(i); K.btn(c, q, '$' + d, { col: '#cfe8c8', dim: pick < 0 }); }); T(c, res, 136, 94, res[0] === 'R' || res[0] === 'N' && res[1] === 'O' ? GOOD : BAD, { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy() || wait > 0) return NO; if (pick < 0) return back.no ? mid(NOT) : mid(lr(lines.indexOf(back))); const left = back.p - paid, d = DEN.findIndex(q => q <= left); return d < 0 ? NO : mid(db(d)); };
  E.prog(0, rounds); return g;
}

/* ---------- 4. fitting (tier 2): count the hangers in, count them out ---------- */
function gFitting(E) {
  const g = base(E, 34), n = K.irnd(3, 5 + Math.round(E.d * 3)), back = K.irnd(1, n - 1), buy = K.irnd(0, n - back), left = n - back - buy, gap = .62 - .25 * E.d, T1 = .8 + n * gap + .8, cols = Array.from({ length: n }, () => K.pick(CLOTH)), nb = i => [6 + i * 19, 84, 17, 16];
  let stage = 0, a1 = -1, ok1 = false, who = K.irnd(1, 4000), t2 = 0;
  g.timeup = () => g.finish(ok1 ? .3 : 0);
  g.update = dt => { if (g.tick(dt)) return; if (stage === 0 && g.t > T1) stage = 1; if (stage === 2 && g.t - t2 > 2.2 + back * gap) stage = 3; };
  g.down = (x, y) => { if (g.busy()) return; const i = [0, 1, 2, 3, 4, 5, 6, 7, 8].find(k => K.hit(nb(k), x, y)); if (i === undefined) return;
    if (stage === 1) { a1 = i; ok1 = i === n; if (ok1) g.good(x, y); else { g.bad(x, y); E.cap('It was ' + n + '. The tag on the door now says ' + n + '.'); } stage = 2; t2 = g.t; }
    else if (stage === 3) { const ok2 = i === left; if (ok2) g.good(x, y); else g.bad(x, y); E.cap(ok1 && ok2 ? (left ? 'Gwen fetches the ' + left + ' left behind before the next one goes in.' : 'All out. "Look as long as you like." And she meant it.') : 'Gwen counts the hooks herself. She has a button for that.'); g.finish(g.mark((ok1 ? .5 : 0) + (ok2 ? .5 : 0), 16), 1); } };
  const hang = (c, x, y, col) => { R(c, x, y - 5, 1, 4, INK); line(c, x - 6, y + 3, x, y - 1, INK); line(c, x + 6, y + 3, x, y - 1, INK); box(c, x - 7, y + 3, 14, 18, col); };
  g.draw = c => { box(c, 112, 8, 60, 70, '#8a5a2b'); R(c, 116, 12, 52, 66, '#a8452a'); for (let k = 0; k < 6; k++) R(c, 118 + k * 9, 12, 2, 66, '#8a2f22'); T(c, 'FITTING ROOM', 142, 2, INK, { align: 'c' }); bigFace(c, 6, 16, who, 0, 2);
    if (stage === 0) { T(c, 'COUNT WHAT GOES IN', 60, 6, BAD, { align: 'c' }); for (let k = 0; k < n; k++) { const p = (g.t - .8 - k * gap) / .7; if (p > 0 && p < 1) hang(c, K.lerp(34, 120, p), 36 + (k % 2) * 6, cols[k]); } }
    if (stage === 1) T(c, 'HOW MANY WENT IN?', 74, 30, BAD, { align: 'c' });
    if (stage === 2) { const tt = g.t - t2; T(c, 'NOW COUNT WHAT COMES BACK', 60, 6, BAD, { align: 'c' }); for (let k = 0; k < back; k++) { const p = (tt - .8 - k * gap) / .7; if (p > 0 && p < 1) hang(c, K.lerp(120, 34, p), 36 + (k % 2) * 6, cols[k]); } }
    if (stage === 3) { T(c, 'IN: ' + n + '   BUYING: ' + buy, 74, 22, INK, { align: 'c' }); T(c, 'HOW MANY ARE STILL', 74, 34, BAD, { align: 'c' }); T(c, 'IN THE ROOM?', 74, 41, BAD, { align: 'c' }); }
    for (let i = 0; i < 9; i++) K.btn(c, nb(i), i + '', { dim: stage !== 1 && stage !== 3 }); g.fx(c); };
  g.want = () => (g.busy() ? NO : stage === 1 ? mid(nb(n)) : stage === 3 ? mid(nb(left)) : NO);
  return g;
}

/* ---------- 5. suit (tier 2): three things they say. One piece on the rail suits ---------- */
const OCC = [['AN INTERVIEW', 2], ['A FIRST DATE', 1], ['A WEDDING', 2], ['THE BEACH', 0], ['A HIKE', 0], ['MY SISTER\'S PARTY', 1], ['A FUNERAL', 2], ['THE OFFICE', 2], ['A CONCERT', 1], ['A PICNIC', 0]], FORM = ['CASUAL', 'SMART', 'FORMAL'], PIECE = ['DRESS', 'JACKET', 'SHIRT', 'JUMPER', 'COAT', 'TROUSERS'];
function gSuit(E) {
  const rounds = 2, g = base(E, 14 + rounds * 14), rr = i => [4 + (i % 3) * 58, 34 + Math.floor(i / 3) * 33, 56, 31]; let r = 0, rail, ans, says, wait = 0, sum = 0, who = K.irnd(1, 4000), res = '';
  const mk = () => { const oc = K.pick(OCC), ci = K.irnd(0, 7), bud = K.pick([30, 40, 50, 60]); let no = ci; while (no === ci) no = K.irnd(0, 7); const mkp = (f, col, p) => ({ f, col, p, nm: K.pick(PIECE) });
    const good = mkp(oc[1], ci, bud - K.irnd(2, 12)); let oc2 = (oc[1] + 1) % 3, c2 = K.irnd(0, 7); while (c2 === no) c2 = K.irnd(0, 7); rail = K.shuffle([good, mkp(oc2, ci, bud - 5), mkp(oc[1], no, bud - 8), mkp(oc[1], ci, bud + K.irnd(6, 20)), mkp(oc2, c2, bud + 9), mkp((oc[1] + 2) % 3, no, bud - 3)]); ans = rail.indexOf(good);
    says = ['IT IS FOR ' + oc[0] + '.', 'NO ' + COLN[no] + '. NOT ON ME.', 'UNDER $' + bud + ', IF YOU CAN.', oc[1]]; res = ''; }; mk();
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.cap(sum / rounds > .85 ? 'Imani, on a Thursday: "Somebody thanked you. I can see it in the collar."' : 'Saffron: "I am only looking." She was. At you, choosing wrong.'); g.finish(g.mark(sum / rounds, rounds * 8), .5); } else { who = K.irnd(1, 4000); mk(); } } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; const i = [0, 1, 2, 3, 4, 5].find(k => K.hit(rr(k), x, y)); if (i === undefined) return; const p = rail[i], ok = i === ans; sum += ok ? 1 : 0; if (ok) g.good(x, y); else g.bad(x, y); res = ok ? 'YES. THAT ONE.' : p.f !== says[3] ? 'TOO ' + FORM[p.f] + ' FOR THAT' : p.p > rail[ans].p + 13 ? 'OVER THE BUDGET' : 'THE WRONG COLOR'; wait = ok ? .7 : 1.4; };
  g.draw = c => { bigFace(c, 4, 4, who, res[0] === 'Y' ? 1 : res ? -1 : 0, 2); K.bubble(c, 32, 2, 144, [says[0], says[1], says[2]], { tail: false }); rail.forEach((p, i) => { const q = rr(i); K.btn(c, q, null, { col: wait > 0 && i === ans ? LITE : undefined }); box(c, q[0] + 4, q[1] + 5, 14, 19, CLOTH[p.col]); R(c, q[0] + 8, q[1] + 5, 6, 3, '#ffffff'); T(c, p.nm, q[0] + 21, q[1] + 3, INK); T(c, FORM[p.f], q[0] + 21, q[1] + 11, DIM); T(c, '$' + p.p, q[0] + 21, q[1] + 19, INK); });
    T(c, res, 90, 26, res[0] === 'Y' ? GOOD : BAD, { align: 'c', bg: '#f3e8cf' }); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 ? NO : mid(rr(ans)));
  E.prog(0, rounds); return g;
}

/* ---------- 6. tags (tier 3): the sale. Reprice without a calculator ---------- */
function gTags(E) {
  const rounds = 4 + (E.d > .7 ? 1 : 0), per = 10 - 3 * E.d, g = base(E, rounds * (per + 1.2) + 3), tr = i => [8 + i * 43, 66, 38, 26]; let r = -1, left = 0, wait = 0, sum = 0, q = null, res = '';
  const ask = () => { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.cap(sum / rounds > .85 ? 'Imani reads every tag on the rail. She changes nothing.' : 'Gwen has a red pen for that. She has a red pen for everything.'); g.finish(sum / rounds, .6); return; }
    const pc = K.pick(E.d > .5 ? [10, 20, 25, 30, 40, 50, 75] : [10, 20, 25, 50]), p = K.pick([20, 40, 60, 80, 100, 120]), a = p - p * pc / 100, wr = K.shuffle([...new Set([p * pc / 100, a + 5, a - 5, a + 10, p - pc, a + 2].filter(v => v > 0 && v !== a))]).slice(0, 3), opts = K.shuffle([a, ...wr]); q = { nm: K.pick(ITEMS), p, pc, a, opts, i: opts.indexOf(a) }; left = per; res = ''; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) ask(); return; } left -= dt; if (left <= 0) { g.bad(90, 40); res = 'IT WAS $' + q.a; wait = 1.1; } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; const i = [0, 1, 2, 3].find(k => K.hit(tr(k), x, y)); if (i === undefined) return; const ok = i === q.i; sum += ok ? (left > per * .3 ? 1 : .85) : 0; if (ok) g.good(x, y); else g.bad(x, y); res = ok ? 'TAGGED' : 'NO: $' + q.a; wait = ok ? .5 : 1.2; };
  g.draw = c => { box(c, 30, 6, 120, 44, '#fff4dc'); disc(c, 38, 14, 3, INK); disc(c, 38, 14, 2, '#f3e8cf'); T(c, q.nm, 94, 10, INK, { align: 'c' }); T(c, 'WAS $' + q.p, 94, 20, DIM, { align: 'c', s: 2 }); R(c, 62, 25, 64, 1, BAD); T(c, q.pc + '% OFF', 94, 36, BAD, { align: 'c', s: 2 });
    T(c, 'WHICH NEW TAG?', 90, 55, INK, { align: 'c' }); q.opts.forEach((v, i) => { const t = tr(i); box(c, t[0], t[1], t[2], t[3], wait > 0 && i === q.i ? LITE : '#ffe680'); disc(c, t[0] + 5, t[1] + 5, 2, INK); T(c, '$' + v, t[0] + t[2] / 2 + 2, t[1] + 10, INK, { align: 'c' }); }); T(c, res, 90, 96, res[0] === 'T' ? GOOD : BAD, { align: 'c' }); if (wait <= 0) K.bar(c, 30, 52, 120, left / per); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || !q ? NO : mid(tr(q.i)));
  ask(); return g;
}

/* ---------- 7. window (tier 3, the responsibility): Paolo's theme, Imani's budget ---------- */
const THEMES = { 'RAINY COMMUTE': ['RAINCOAT', 'UMBRELLA', 'BOOTS', 'WOOL HAT'], 'BEACH DAY': ['SUNHAT', 'SANDALS', 'LINEN SHIRT', 'SHORTS'], 'FIRST SNOW': ['WOOL HAT', 'SCARF', 'PARKA', 'MITTENS', 'BOOTS'], 'THE WEDDING': ['SUIT', 'SILK TIE', 'DRESS', 'TOP HAT'],
  'BACK TO SCHOOL': ['SATCHEL', 'JUMPER', 'CAP', 'SNEAKERS'], 'HARBOR FESTIVAL': ['STRIPED TOP', 'SUNHAT', 'SHORTS', 'SANDALS'], 'JOB INTERVIEW': ['SUIT', 'SILK TIE', 'WHITE SHIRT', 'LOAFERS'], 'A NIGHT AT THE HERON': ['DRESS', 'LEATHER JACKET', 'BOOTS', 'FEDORA'] };
const HATS = ['WOOL HAT', 'SUNHAT', 'TOP HAT', 'CAP', 'FEDORA'], EVERY = [...new Set([].concat(...Object.values(THEMES)))];
function gWindow(E) {
  const g = base(E, 55), th = K.pick(Object.keys(THEMES)), on = THEMES[th], pool = K.shuffle([...on, ...K.sample(EVERY.filter(q => !on.includes(q)), 9 - on.length)]).slice(0, 9).map(nm => ({ nm, p: K.pick([8, 10, 12, 15, 18, 20, 25]), in: 0 })), hat = on.find(q => HATS.includes(q));
  const onl = pool.filter(q => on.includes(q.nm)), need = Math.min(4, onl.length), bestSet = onl.slice().sort((a, b) => (a.nm === hat ? -1 : b.nm === hat ? 1 : a.p - b.p)).slice(0, need), budget = bestSet.reduce((a, q) => a + q.p, 0) + (E.d > .6 ? 2 : 8), OPEN = [118, 141, 58, 14], pr = i => [3 + (i % 3) * 59, 58 + Math.floor(i / 3) * 27, 57, 25];
  const tot = () => pool.reduce((a, q) => a + (q.in ? q.p : 0), 0), cnt = () => pool.filter(q => q.in).length; let res = null;
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = pool.findIndex((q, k) => K.hit(pr(k), x, y)); if (i >= 0) { pool[i].in = pool[i].in ? 0 : 1; E.beat(.5); return; }
    if (K.hit(OPEN, x, y, 2)) { const good = pool.filter(q => q.in && on.includes(q.nm)).length, off = pool.filter(q => q.in && !on.includes(q.nm)).length, over = tot() > budget, noHat = hat && !pool.some(q => q.in && q.nm === hat), a = K.clamp(Math.min(1, good / need) * .6 + (over ? 0 : .25) + (noHat ? 0 : .15) - off * .2, 0, 1); res = [good < need, over, noHat, off];
      if (a >= .95) g.good(90, 30); else g.bad(90, 30); E.cap(a >= .95 ? 'Paolo: "A window should make somebody late for the bus." A man misses his bus.' : noHat ? 'Paolo: "Lord Byron needs a HAT. Nobody listens to me about Lord Byron."' : over ? 'Imani looks at the total and then at you, over her glasses.' : off ? 'Paolo takes one thing off Steve. "Do not move his arm."' : 'It is on theme. It is also half empty.'); g.finish(g.mark(a, 22), 1.3); } };
  g.draw = c => { R(c, 0, 0, E.W, 54, '#bfe3f2'); R(c, 0, 50, E.W, 4, '#8a5a2b'); ['BEATRIX', 'STEVE', 'LORD BYRON'].forEach((nm, i) => { const x = 30 + i * 60; disc(c, x, 20, 6, '#e8dcc0'); R(c, x - 7, 27, 14, 20, cnt() > i ? CLOTH[(i * 3 + cnt()) % 8] : '#e8dcc0'); R(c, x - 1, 46, 2, 4, INK); if (i === 2 && pool.some(q => q.in && HATS.includes(q.nm))) { R(c, x - 7, 13, 14, 2, INK); R(c, x - 4, 8, 8, 5, INK); } T(c, nm, x, 2, DIM, { align: 'c' }); });
    T(c, th, 4, 44, BAD, { bg: '#fff4dc' }); T(c, '$' + tot() + ' OF $' + budget, 176, 44, tot() > budget ? BAD : GOOD, { align: 'r', bg: '#fff4dc' });
    pool.forEach((q, i) => { const r = pr(i); K.btn(c, r, null, { on: !!q.in, col: res && q.in && !on.includes(q.nm) ? PINK : undefined }); K.wrap(q.nm, 13).forEach((l, k) => T(c, l, r[0] + 3, r[1] + 3 + k * 6, INK)); T(c, '$' + q.p, r[0] + r[2] - 3, r[1] + 16, DIM, { align: 'r' }); });
    T(c, 'NEEDS ' + need + ' ON THEME + HAT', 4, 144, DIM); K.btn(c, OPEN, 'RAISE BLIND', { col: LITE }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const bad = pool.findIndex(q => (q.in ? 1 : 0) !== (bestSet.includes(q) ? 1 : 0)); return bad < 0 ? mid(OPEN) : mid(pr(bad)); };
  return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'retail_associate',
  tiers: [
    { name: 'Stock', does: 'Fold to the board, keep the rail in size order, returns at the till', tease: [
      { who: 'gwen', text: 'When you have the fitting room, count the hangers in. Out loud, in your head. I still do.' }, { who: 'imani', text: 'One day somebody will tell you three things and you will hand them the right jacket. I can see it coming.' },
      { who: 'saffron', text: 'I am only looking. If you worked the fitting room, would you make me try it on?' }, { who: 'gwen', text: '"Look as long as you like." You will say that soon, and you will have to mean it.' }] },
    { name: 'Sales', welcome: { by: "gwen", text: "Sales. The fitting room is yours: count hangers in and out. And you help people choose. Paolo will show you how he listens." }, does: 'The fitting room: count in and out, find the piece that suits', tease: [
      { who: 'paolo', text: 'The window is not for you. Yet. When it is, do NOT move Steve\'s arm.' }, { who: 'imani', text: 'Sale tags go on by hand. Whoever does it has to be able to take a quarter off in their head.' },
      { who: 'paolo', text: 'Lord Byron needs a hat. One day the budget will be yours, and you will remember I said so.' }, { who: 'price', text: 'Lap two! The window has not changed since Tuesday. I notice. I notice everything.' }] },
    { name: 'Floor stylist', welcome: { by: "paolo", text: "Floor stylist! You reprice the sale and you dress my window. MY window. With a hat for Lord Byron. Always." }, does: 'Reprice the sale, and dress the window to a theme and a budget' }],
  tasks: [
    { id: 'count_in', name: 'Mind the Fitting Room', station: 'fitting_room', minutes: 4, anim: 'stand', bonus: .75, tier: 2 }, { id: 'sale_tags', name: 'Reprice the Rail', station: 'clothes_rack', minutes: 5, anim: 'work', bonus: 1, tier: 3 },
    { id: 'wave', name: 'Wave on Lap Three', station: 'shop_window', minutes: 1, anim: 'wave', bonus: .25 }],
  firstDay: { by: "imani", hello: "First day. Gwen has the floor and the folding board. Paolo has the window and opinions. Make people feel nobody is watching them look.",
    phases: { open: "Opening the floor. Fold the table. Square the rails.", build: "The noon walkers. Wave on lap three. Keep the rail in order.", rush: "The sale afternoon. The table is a heap every ten minutes. Fold it again.", lull: "A quiet hour. Returns, and the stockroom.", close: "Closing. Every hanger one way. Count the drawer." }, bye: "The floor looks as it did at nine. That is the whole trick. Thank you." },
  games: {
    fold: { teach: { by: "gwen", lines: ["My board shows the order: sleeve, sleeve, half, half.", "Drag a dot to fold that part in.", "Out of order and it will not lie flat."] }, title: 'The Folding Board', hint: 'Drag a dot to fold that part in. Follow the order on the board.', tier: 1, make: gFold },
    rail: { teach: { by: "gwen", lines: ["Tap hangers that face the wrong way to turn them.", "Drag the sizes into order along the rail.", "One size is missing: pick it from the stockroom."] }, title: 'The Size Rail', hint: 'Turn the wrong hangers, drag the sizes into order, then pick the missing size.', tier: 1, make: gRail },
    till: { teach: { by: "gwen", lines: ["Find what came back on the receipt. Tap that line.", "Not on the receipt at all? NOT OURS, kindly said.", "Otherwise count the refund out of the drawer."] }, title: 'A Return', hint: 'Tap the line for what came back. Then count the refund out of the drawer.', tier: 1, make: gTill },
    fitting: { teach: { by: "gwen", lines: ["Count the hangers going in.", "Count what comes back, and what they are buying.", "Tap how many are still in the room."] }, title: 'The Fitting Room', hint: 'Count the hangers going in and coming back. Then say how many are still inside.', tier: 2, make: gFitting },
    suit: { teach: { by: "paolo", lines: ["They say three things about what they want.", "Only one piece fits all three.", "Tap that one. Two out of three is a no."] }, title: 'What Suits', hint: 'Three things they said. Only one piece fits all three: tap it.', tier: 2, make: gSuit },
    tags: { teach: { by: "imani", lines: ["The tag shows the price and the percent off.", "Work out the new price in your head.", "Tap the tag with that price."] }, title: 'Sale Tags', hint: 'Take the percentage off in your head. Tap the right new tag.', tier: 3, make: gTags },
    window: { teach: { by: "paolo", lines: ["My theme is on the card. The budget is beside it.", "Tap pieces in or out of the window.", "On theme, in budget, a hat on. Then RAISE BLIND."] }, title: 'The Window', hint: 'Tap pieces in or out: on theme, with a hat for Lord Byron, inside the budget.', tier: 3, tall: true, make: gWindow },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier, TILL = { tag: 'mallcounter' };
    const ret = { id: 'ret', every: [26, 36], first: 5, max: 1, patience: 110, make: () => ({ title: 'A return at the till', custAt: TILL, steps: [s('ring_up', { name: 'Handle the Return', game: 'till', custLeave: 1 })] }) };
    const heap = (a, b) => ({ id: 'heap', every: [a, b], first: 2, max: 1, make: () => (Math.random() < .5 ? { title: 'The table is a heap again', steps: [s('fold', { any: 1, game: 'fold' })] } : { title: 'Wrong hangers, wrong rail', steps: [s('rehang', { any: 1, game: 'rail' })] }) });
    const cust = { id: 'cust', tier: 2, every: [28, 38], first: 8, max: 1, patience: 130, make: () => ({ title: 'A customer needs an outfit', custAt: { tag: 'fitting_room' }, steps: [s('dress_customer', { game: 'suit' }), s('count_in', { game: 'fitting', custLeave: 1 })] }) };
    const tidy = { id: 'tidy', filler: 1, make: () => ({ title: 'Quiet floor', steps: [s('rehang', { any: 1, name: 'Straighten the Rail', game: 'rail' })] }) };
    return [
      { id: 'open', name: 'Opening the floor', share: .14, say: 'Gwen: "Hangers all facing the same way. Like a choir."', must: [
        { id: 'fold', make: () => ({ title: 'The table, before the doors', steps: [s('fold', { any: 1, game: 'fold' })] }) }, { id: 'rail', make: () => ({ title: 'The rail, before the doors', steps: [s('rehang', { any: 1, game: 'rail' })] }) }] },
      { id: 'build', name: 'The noon walkers', share: .2, say: 'Mrs. Price: "Lap one! Good posture on the till! Shoulders!"', must: [{ id: 'wave', par: true, make: () => ({ title: 'Lap three: wave back', steps: [s('wave'), s('fold', { any: 1, name: 'Fold While They Pass', game: 'fold' })] }) }], stream: [ret, cust, heap(30, 40)] },
      { id: 'rush', name: 'The sale afternoon', share: .28, say: 'Gwen: "Sale sign is out. The table will be a heap every ten minutes. Breathe."', must: [
        { id: 'tags', tier: 3, par: true, make: () => ({ title: 'The sale rail needs new tags', steps: [s('sale_tags', { any: 1, game: 'tags' })] }) }], stream: [heap(14, 20), ret, cust] },
      { id: 'lull', name: 'A quiet hour', share: .18, say: 'Saffron: "I am only looking." She is holding the green dress.', must: [
        { id: 'window', tier: 3, par: true, make: () => ({ title: 'Paolo: the window wants changing', steps: [s('window', { any: 1, game: 'window' })] }) }], stream: [cust, ret, tidy] },
      { id: 'close', name: 'Closing', share: .2, say: 'Gwen: "Last fold, last rail, then the drawer. I have a button for the rest."', must: [
        { id: 'fold2', make: () => ({ title: 'The last table', steps: [s('fold', { any: 1, name: 'The Last Fold', game: 'fold' })] }) }, { id: 'ret2', make: () => ({ title: 'One last return', steps: [s('ring_up', { name: 'The Last Return', game: 'till' })] }) }], stream: [tidy] }];
  },
  goals: [
    { id: 'nowait', text: 'Nobody gives up at the till', bonus: 3, test: s => s.missed === 0 && s.tasks > 0 },
    { id: 'board', text: 'Every fold in the board\'s order', bonus: 3, test: s => s.count('fold') > 0 && s.min('fold') >= .85 },
    { id: 'choir', text: 'The rail like a choir: 2 stars or better', bonus: 3, test: s => s.count('rail') > 0 && s.min('rail') >= .55 },
    { id: 'drawer', text: 'The drawer balances: every refund exact', bonus: 4, test: s => s.count('till') > 0 && s.min('till') >= .85 },
    { id: 'book', text: 'Open and close by the book', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'hooks', tier: 2, text: 'Every hanger accounted for', bonus: 4, test: s => s.count('fitting') > 0 && s.min('fitting') >= .95 },
    { id: 'suit', tier: 2, text: 'The right piece, first time', bonus: 4, test: s => s.count('suit') > 0 && s.min('suit') >= .85 },
    { id: 'tags', tier: 3, text: 'Not one wrong sale tag', bonus: 4, test: s => s.best('tags') >= .95 },
    { id: 'bus', tier: 3, text: 'A window that makes somebody late for the bus', bonus: 5, test: s => s.best('window') >= .95 }],
  pace: 4,
};
export const order = 143;
export function init(G) { G.jobGames.register(SPEC); }
