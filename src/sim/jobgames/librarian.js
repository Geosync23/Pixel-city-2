// librarian.js — the LIBRARIAN as its own little game (docs/JOBS_OVERHAUL.md). Worker C.
//
// DESIGN. The fantasy: you are the keeper of a quiet, exact place, and the order of the whole building lives in your hands and your eyebrow.
// Core loop: things come back (sort the returns by reading the date slip and the damage), things go home (shelve by call number on a real shelf: number first,
// then decimals, then author), people go out happy (work out the due date and dial the stamp) and the room stays quiet (shush by eyebrow: hold, and let go at
// exactly the right sternness). Over a shift the carts fill faster and the after-school rush brings patrons two at a time while the reading room gets loud;
// the quiet hour after it is a different game: shelf reading (find the one book out of place) and bench work. Tier 2 (Assistant) hands you the catalogue
// terminal (a reference question is a real lookup: subject, call number, then the right stack on the floor) and the mending tape (trace the tear).
// Tier 3 (Librarian) gives you the carpet and the budget: Saturday style story time is a read-aloud rhythm game with page turns, and the book order is the
// responsibility game: a fixed budget, a list of requests, serve the most readers and never go one cent over. The set piece people remember: story time,
// a carpet of small faces that light up or wilt with your reading.
import { K } from '../_jobkit.js';
import { rounds, along, pathLen, tick, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const CLS = ['#8a8f99', '#a66bea', '#b0703a', '#2f9c95', '#e0527a', '#4f7df0', '#e0a020', '#e05a3a', '#3fae5a', '#8a5a2b'];
const AUTH = ['ABE', 'BAK', 'CRU', 'DOW', 'EVA', 'FOX', 'GIL', 'HAY', 'IVE', 'JON', 'KIM', 'LEE', 'MOR', 'NAS', 'ORR', 'PIK', 'ROY', 'SOL', 'TAN', 'VOS'];
const TITLES = ['Dinosaurs A to Z', 'Moby Duck', 'Stars and Planets', 'A History of Maple Bay', 'The Secret Garden Gnome', 'Bake It Easy', 'Robots for Kids', 'The Deep Sea', 'Lantern Row Recipes', 'Old Harbor Days', 'Knots for Sailors', 'The Tide Table Mystery', 'Birds of the Bay', 'Chess in Ten Moves'];
const MONTHS = [['NOV', 'DEC'], ['SEP', 'OCT'], ['APR', 'MAY'], ['JUN', 'JUL']];
const LOANS = [['BOOK', 14, 'A book, please.'], ['NEW BOOK', 7, 'It is brand new!'], ['DVD', 3, 'Film night.'], ['MAP', 21, 'For the long hike.']];
const NOISE = [['GIGGLES', .16], ['PHONE CALL', .6], ['SNORING', .45], ['CRISPS', .34], ['HUMMING', .24], ['LOUD STORY', .55], ['GAME BEEPS', .5], ['WHISTLING', .3], ['PEN CLICKING', .2], ['SPEAKER PHONE', .64]];
const REF = [['Who built the lighthouse?', 'LOCAL HISTORY', 971], ['My sourdough keeps dying.', 'BAKING', 641], ['I want to learn the constellations.', 'ASTRONOMY', 523], ['Anything with dragons in it?', 'FANTASY TALES', 813],
  ['My kid loves trucks. LOVES them.', 'TRUCKS', 629], ['How do I prune a rose?', 'GARDENING', 635], ['What bird is on my roof?', 'BIRDS', 598], ['Is there a book on knitting?', 'KNITTING', 746], ['I keep losing at chess.', 'CHESS', 794],
  ['How do the tides work?', 'OCEANS', 551], ['I want to learn Portuguese.', 'LANGUAGES', 469], ['Why is the sky blue?', 'WEATHER AND SKY', 551], ['My dog will not sit.', 'PET CARE', 636], ['Who makes the laws here?', 'GOVERNMENT', 320], ['What do dreams mean?', 'THE MIND', 154]];
const STACKS = [[0, 299], [300, 499], [500, 599], [600, 699], [700, 799], [800, 999]];
const STORIES = [['The Little Tug', 'THE LITTLE TUG WENT OUT', 'PAST THE OLD GREY LIGHT', 'AND HOME AGAIN BY TEA'], ['Moby Duck', 'A DUCK AS BIG AS SHIPS', 'SWAM ROUND THE BAY TWICE', 'AND ATE THE MAYORS HAT'],
  ['The Garden Gnome', 'THE GNOME HID IN THE FERN', 'HE COUNTED EVERY SNAIL', 'THEN SLEPT TILL SPRING'], ['The Tin Robot', 'BEEP SAID THE TIN ROBOT', 'I HAVE LOST MY LEFT SHOE', 'WE FOUND IT ON THE CAT'],
  ['Dina the Dino', 'DINA THE DINO WAS SHY', 'SHE HID BEHIND A TREE', 'THE TREE WAS FAR TOO THIN'], ['The Lamp Cat', 'THE CAT KEPT THE LAMP LIT', 'ALL NIGHT IN WIND AND RAIN', 'FOR FISH AND A WARM LAP'],
  ['The Ferry Horn', 'THE FERRY BLEW ITS HORN', 'THE GULLS ALL BLEW BACK', 'NOBODY WON THAT ONE'], ['The Moon in the Bay', 'THE MOON FELL IN THE BAY', 'WE FISHED IT OUT BY NET', 'AND HUNG IT UP TO DRY']];
const WANTED = ['TIDE TABLES 2027', 'MOBY DUCK II', 'BAKE IT EASIER', 'KNOTS, VOL. 2', 'BAY BIRDS ATLAS', 'ROBOT POEMS', 'THE LAMP CAT', 'CHESS FOR CATS', 'FERRY TALES', 'GNOME GARDENS', 'SOUP SCIENCE', 'OLD MAPS', 'TEEN SLEUTHS 9', 'STAR CHARTS'];

/* ---------- 1. shelve by call number / shelf read ---------- */
const lab = k => (k.n % 10 ? (k.n / 10).toFixed(1) : String(k.n / 10));
function callKeys(level) {
  const M = new Map(); let guard = 0;
  while (M.size < 8 && guard++ < 300) {
    const b = (K.irnd(10, 99) * 10 + K.irnd(0, 9)) * 10, add = (n, a) => M.set(n + a, { n, a });
    const a = () => (level >= 3 ? K.pick(AUTH) : '');
    if (level >= 3 && Math.random() < .7) { const [p, q] = K.sample(AUTH, 2); add(b, p); add(b, q); } else add(b, a()); if (level >= 2 && Math.random() < .75) add(b + K.irnd(1, 9), a());
  }
  return [...M.values()].slice(0, 8).sort((x, y) => x.n - y.n || (x.a < y.a ? -1 : x.a > y.a ? 1 : 0));
}
function spine(g, k, x, hi) {
  const h = 38 + (k.n % 7), y = 64 - h, c = CLS[Math.floor(k.n / 1000) % 10]; box(g, x, y, 22, h, c); R(g, x + 1, y + 1, 2, h - 2, '#ffffff44'); R(g, x + 1, y + 4, 20, k.a ? 15 : 9, PAPER); T(g, lab(k), x + 11, y + 6, INK, { align: 'c' }); if (k.a) T(g, k.a, x + 11, y + 12, '#7a4a2b', { align: 'c' });
  R(g, x + 3, y + h - 8, 16, 1, '#ffffff66'); R(g, x + 3, y + h - 5, 16, 1, '#ffffff66'); if (hi) { R(g, x, y - 3, 22, 2, hi); }
}
function shelve(E, ctx) {
  const read = !!(ctx.data && ctx.data.mode === 'read'), lv = ctx.level; let lastGap = -1;
  E.cap(read ? 'Shelf read: one book is out of place. Tap it.' : lv >= 3 ? 'Number first, then the letters under it.' : lv >= 2 ? 'Mind the decimals: 641.5 comes after 641.' : 'Numbers run left to right, small to big.');
  const gx = k => 5 + k * 24, gapAt = x => K.clamp(Math.round((x - 5) / 24), 0, 7);
  return rounds(E, { n: read ? 3 : 4, time: read ? 14 : 11, by: 96,
    make() {
      const all = callKeys(lv);
      if (read) { const a = all.slice(0, 7); let j, k; do { j = K.irnd(0, 6); k = K.irnd(0, 6); } while (Math.abs(j - k) < 2); const it = a.splice(j, 1)[0]; a.splice(k, 0, it); return { shelf: a, ans: k, pick: -1 }; }
      let c = all.map((v, i) => i).filter(i => (all[i - 1] && Math.floor(all[i - 1].n / 10) === Math.floor(all[i].n / 10)) || (all[i + 1] && Math.floor(all[i + 1].n / 10) === Math.floor(all[i].n / 10))); if (!c.length || Math.random() < .25) c = all.map((v, i) => i);
      let i = K.pick(c); if (i === lastGap) i = K.pick(all.map((v, q) => q).filter(q => q !== lastGap)); lastGap = i; const book = all.splice(i, 1)[0]; return { shelf: all, book, ans: i, drag: null, put: -1 };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 60, '#6b4a33'); R(g, 2, 10, 176, 54, '#3d2b20'); R(g, 0, 64, 180, 5, '#8a6242'); R(g, 0, 69, 180, 1, INK);
      const done = S.fb > 0;
      if (read) { r.shelf.forEach((k, i) => spine(g, k, 6 + i * 24 + 3, done && i === r.ans ? GOOD : i === r.pick ? BAD : null)); T(g, 'WHICH ONE IS IN THE WRONG PLACE?', 90, 78, INK, { align: 'c' }); return; }
      const hov = r.drag ? gapAt(r.drag[0]) : -1;
      r.shelf.forEach((k, i) => spine(g, k, 6 + i * 24 + (hov >= 0 && r.drag[1] < 70 ? (i >= hov ? 2 : -2) : 0)));
      if (hov >= 0 && r.drag[1] < 70) { R(g, gx(hov), 14, 1, 50, GOLD); R(g, gx(hov) - 2, 11, 5, 2, GOLD); }
      if (done) { R(g, gx(r.ans), 12, 1, 52, GOOD); R(g, gx(r.ans) - 3, 9, 7, 3, GOOD); if (r.put >= 0 && r.put !== r.ans) R(g, gx(r.put) - 2, 9, 5, 3, BAD); }
      const c = CLS[Math.floor(r.book.n / 1000) % 10];
      if (r.drag) { const [x, y] = r.drag; box(g, x - 11, y - 20, 22, 40, c); R(g, x - 10, y - 16, 20, r.book.a ? 15 : 9, PAPER); T(g, lab(r.book), x, y - 14, INK, { align: 'c' }); if (r.book.a) T(g, r.book.a, x, y - 8, '#7a4a2b', { align: 'c' }); }
      else if (!done) { K.card(g, 56, 73, 68, 31, c); R(g, 60, 76, 60, r.book.a ? 25 : 17, PAPER); T(g, lab(r.book), 90, 79, INK, { align: 'c', s: 2 }); if (r.book.a) T(g, r.book.a, 90, 93, '#7a4a2b', { align: 'c' }); T(g, 'DRAG', 30, 86, '#7a6a55', { align: 'c' }); T(g, 'UP', 30, 92, '#7a6a55', { align: 'c' }); }
    },
    down(r, x, y, S) { if (read) { if (y > 70 || y < 10) return; const k = K.clamp(Math.floor((x - 6) / 24), 0, 6); r.pick = k; S.spark(x, y, k === r.ans); S.end(k === r.ans ? 1 : 0, k === r.ans ? 'WELL SPOTTED' : 'IT WAS ' + lab(r.shelf[r.ans])); } else r.drag = [x, y]; },
    move(r, x, y) { if (!read && r.drag) r.drag = [x, y]; },
    up(r, x, y, S) { if (read || !r.drag) return; r.drag = null; if (y >= 70) return; const k = gapAt(x); r.put = k; S.spark(gx(k), 40, k === r.ans); S.end(k === r.ans ? 1 : 0, k === r.ans ? 'SHELVED' : 'ONE GAP OFF. SEE THE GREEN'); },
    want(r) { return read ? { type: 'tap', x: 6 + r.ans * 24 + 14, y: 40, ready: true } : { type: 'drag', x: 90, y: 88, tx: gx(r.ans), ty: 40, ready: true }; },
  });
}

/* ---------- 2. the returns desk: read the slip, look at the book ---------- */
function returns(E, ctx) {
  const hold = ctx.tier >= 2, lv = ctx.level, labels = hold ? ['Cart', 'Overdue', 'Mend', 'Hold shelf'] : ['Back to cart', 'Overdue', 'Mend'], mon = K.pick(MONTHS)[0], today = K.irnd(13, 24);
  const deck = K.shuffle(hold ? ['cart', 'over', 'over', 'mend', 'hold', K.pick(['cart', 'hold'])] : ['cart', 'cart', 'over', 'over', 'mend', 'mend']), titles = K.sample(TITLES, 6), NAMES = ['OKORO', 'DIAZ', 'SETHI', 'THORNE', 'VASILE', 'TRAN', 'BELL', 'MARSH'];
  E.cap('Torn or stained: Mend. Past the due date: Overdue.' + (hold ? ' Yellow slip: Hold shelf.' : ''));
  let S; const fl = E.bins(labels, i => { if (!S || S.fb > 0 || S.done) return; const r = S.r, ok = i === r.ans; fl(i, ok); S.touched = true; S.spark(110, 50, ok); S.end(ok ? 1 : 0, ok ? K.pick(['RIGHT PILE', 'GOOD EYE', 'SORTED']) : 'THAT ONE: ' + labels[r.ans].toUpperCase()); });
  S = rounds(E, { n: 6, time: 7.5, by: 96,
    make(i) {
      const kind = deck[i], due = kind === 'over' ? today - K.irnd(1, 9) : today + K.irnd(lv >= 2 ? 0 : 1, 6), old = lv >= 3 ? K.irnd(1, 2) : 0, stamps = [];
      for (let k = old; k > 0; k--) stamps.push(Math.max(1, due - k * K.irnd(3, 5) - 1)); stamps.sort((a, b) => a - b); stamps.push(due);
      return { kind, ans: ['cart', 'over', 'mend', 'hold'].indexOf(kind), title: K.wrap(titles[i].toUpperCase(), 12).slice(0, 3), stamps, dmg: kind === 'mend' ? K.irnd(0, 2) : -1, who: K.pick(NAMES), col: K.pick(CLS) };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#c9a877'); R(g, 0, 8, 180, 2, '#a88a5a');
      box(g, 5, 12, 36, 34, PAPER); R(g, 6, 13, 34, 9, BAD); T(g, 'TODAY', 23, 15, '#ffffff', { align: 'c' }); T(g, today, 23, 25, INK, { align: 'c', s: 2 }); T(g, mon, 23, 38, INK, { align: 'c' });
      const sx = Math.round(Math.max(0, .25 - S.age) * 400), x = 48 + sx;
      box(g, x - 2, 14, 130, 80, r.col); box(g, x, 16, 62, 76, PAPER); box(g, x + 63, 16, 62, 76, PAPER); R(g, x + 61, 17, 3, 74, '#d8c8a8');
      r.title.forEach((l, k) => T(g, l, x + 31, 22 + k * 7, INK, { align: 'c' })); for (let k = 0; k < 5; k++) R(g, x + 8, 48 + k * 7, 46 - (k % 2) * 10, 1, '#c8b890');
      box(g, x + 70, 21, 48, 62, '#f7efd9'); T(g, 'DATE DUE', x + 94, 25, '#7a6a55', { align: 'c' }); R(g, x + 73, 32, 42, 1, '#7a6a55');
      r.stamps.forEach((d, k) => { const y = 37 + k * 12, last = k === r.stamps.length - 1; T(g, mon + ' ' + (d < 10 ? '0' : '') + d, x + 94, y, last ? '#b8452f' : '#9a8f80', { align: 'c' }); if (!last) R(g, x + 76, y + 2, 36, 1, '#7a6a55'); else { R(g, x + 74, y - 3, 40, 1, '#b8452f'); R(g, x + 74, y + 7, 40, 1, '#b8452f'); R(g, x + 74, y - 3, 1, 11, '#b8452f'); R(g, x + 113, y - 3, 1, 11, '#b8452f'); } });
      if (r.dmg === 0) { const P = [[x + 30, 44], [x + 36, 52], [x + 27, 60], [x + 35, 70], [x + 28, 80], [x + 33, 91]]; for (let k = 1; k < P.length; k++) { K.line(g, P[k - 1][0], P[k - 1][1], P[k][0], P[k][1], '#c9a877', 3); K.line(g, P[k - 1][0], P[k - 1][1], P[k][0], P[k][1], INK, 1); } }
      else if (r.dmg === 1) { K.ring(g, x + 30, 68, 11, '#8a5a2b', 2); K.ring(g, x + 30, 68, 9, '#b08050', 1); K.disc(g, x + 43, 80, 2, '#8a5a2b'); }
      else if (r.dmg === 2) { for (let k = 0; k < 5; k++) K.line(g, x + 10 + k * 8, 50 + (k % 2) * 30, x + 18 + k * 8, 80 - (k % 2) * 30, ['#e0527a', '#4f7df0', '#3fae5a'][k % 3], 2); }
      if (r.kind === 'hold') { box(g, x + 18, 8, 40, 14, '#ffd84a'); T(g, 'HOLD:', x + 38, 10, INK, { align: 'c' }); T(g, r.who, x + 38, 16, INK, { align: 'c' }); }
    },
    want(r) { return { type: 'bin', i: r.ans, ready: true }; },
  });
  return S;
}

/* ---------- 3. stamp a loan: work out the due date, dial the stamp ---------- */
function stamp(E, ctx) {
  const lv = ctx.level, mm = K.pick(MONTHS), fmt = d => (d > 30 ? mm[1] + ' ' + (d - 30) : mm[0] + ' ' + d), first = ctx.data && LOANS.find(l => l[0] === ctx.data.item), seed = K.irnd(1, 4000);
  const B = [[4, 72, 27, 17, -7], [34, 72, 27, 17, -1], [64, 72, 27, 17, 1], [94, 72, 27, 17, 7]], GO = [127, 70, 49, 21];
  E.cap(lv >= 2 ? 'Today plus the loan. ' + mm[0] + ' has 30 days.' : 'Today plus the loan days. Then stamp.');
  let last = null;
  return rounds(E, { n: 3, time: 14, by: 94,
    make(i) {
      let it = i === 0 && first ? first : K.pick(LOANS.filter(l => l !== last)); last = it; const td = lv >= 2 ? K.irnd(14, 27) : K.irnd(2, 9), target = td + it[1];
      let cur; do { cur = target + K.pick([-9, -8, -6, -5, -2, 2, 3, 5, 6, 8, 9]); } while (cur < 1 || cur > 58 || cur === td); return { it, td, target, cur, face: seed + i * 77, press: 0, flash: 0 };
    },
    update(r, dt) { r.press = Math.max(0, r.press - dt); r.flash = Math.max(0, r.flash - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#d9c4a0');
      K.card(g, 4, 10, 62, 38, PAPER); T(g, 'LOAN DAYS', 35, 12, '#b8452f', { align: 'c' }); LOANS.forEach((l, k) => { const on = l === r.it; if (on) R(g, 6, 18 + k * 7, 58, 7, '#ffe9a8'); T(g, l[0], 8, 19 + k * 7, INK); T(g, l[1], 62, 19 + k * 7, INK, { align: 'r' }); });
      K.card(g, 70, 10, 42, 38, PAPER); R(g, 71, 11, 40, 8, BAD); T(g, 'TODAY', 91, 13, '#ffffff', { align: 'c' }); T(g, r.td, 91, 22, INK, { align: 'c', s: 2 }); T(g, mm[0], 91, 35, INK, { align: 'c' });
      K.face(g, 118, 12, r.face, S.fb > 0 ? (S.ok ? 1 : -1) : 0); K.bubble(g, 132, 10, 46, K.wrap(r.it[0], 10).slice(0, 2), { tail: false }); T(g, 'WANTS', 118, 28, '#7a6a55'); T(g, 'A ' + r.it[0], 118, 35, INK);
      T(g, 'STAMP SET TO', 4, 57, '#7a6a55'); const dy = r.press > 0 ? 2 : 0; box(g, 58, 51 + dy, 64, 18, r.flash > 0 ? '#ffe9a8' : '#fff'); T(g, fmt(r.cur), 90, 55 + dy, '#b8452f', { align: 'c', s: 2 });
      B.forEach(b => K.btn(g, b, (b[4] > 0 ? '+' : '') + b[4])); K.btn(g, GO, 'STAMP', { col: '#ffd84a', on: r.press > 0 });
    },
    down(r, x, y, S) {
      const b = B.find(q => K.hit(q, x, y, 1)); if (b) { r.cur = K.clamp(r.cur + b[4], 1, 60); r.flash = .12; return; }
      if (K.hit(GO, x, y, 1)) { r.press = .3; const ok = r.cur === r.target; S.spark(90, 56, ok); S.end(ok ? 1 : 0, ok ? 'KA-CHUNK. DUE ' + fmt(r.target) : 'SHOULD BE ' + fmt(r.target)); }
    },
    want(r) { const d = r.target - r.cur, b = d >= 7 ? B[3] : d > 0 ? B[2] : d <= -7 ? B[0] : d < 0 ? B[1] : GO; return { type: 'tap', x: b[0] + b[2] / 2, y: b[1] + b[3] / 2, ready: true }; },
  });
}

/* ---------- 4. shush by eyebrow ---------- */
function shush(E, ctx) {
  const seats = [0, 1, 2, 3, 4, 5].map(i => ({ x: 74 + (i % 3) * 36, y: 22 + Math.floor(i / 3) * 42, seed: K.irnd(1, 4000) })), bw = K.lerp(.32, .22, E.d), sp = .5 + .25 * E.d, deck = K.sample(NOISE, 4); let lastSeat = -1;
  E.cap('Hold on the noisy one. Let go while the eyebrow is in the gold.');
  return rounds(E, { n: 4, time: 10, by: 96,
    make(i) { let k; do { k = K.irnd(0, 5); } while (k === lastSeat); lastSeat = k; return { k, noise: deck[i], lo: deck[i][1], lvl: 0, dir: 1, held: false, tries: 0, wrong: -1, wt: 0, soft: 0 }; },
    update(r, dt) { r.wt = Math.max(0, r.wt - dt); r.soft = Math.max(0, r.soft - dt); if (r.held) { r.lvl += r.dir * sp * dt; if (r.lvl >= 1) { r.lvl = 1; r.dir = -1; } if (r.lvl <= 0) { r.lvl = 0; r.dir = 1; } } },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#e8dcc0'); R(g, 62, 8, 118, 102, '#b9c9a8'); R(g, 62, 8, 1, 102, INK);
      T(g, 'EYEBROW', 32, 11, INK, { align: 'c' }); box(g, 8, 20, 12, 78, '#5b5566'); const y0 = 97 - (r.lo + bw) * 76, bh = bw * 76; R(g, 9, y0, 10, bh, GOLD); T(g, 'STERN', 24, 21, '#7a6a55'); T(g, 'SOFT', 24, 92, '#7a6a55');
      const ly = 97 - r.lvl * 76; R(g, 6, ly - 1, 16, 2, INK); R(g, 22, ly - 2, 3, 4, INK);
      box(g, 30, 46, 26, 16, '#fff'); K.disc(g, 43, 54, 4, '#4f7df0'); K.disc(g, 43, 54, 2, INK); const by = 42 - Math.round(r.lvl * 9); K.line(g, 29, by + 2, 43, by - (r.lvl > .5 ? 2 : 0), INK, 3); K.line(g, 43, by - (r.lvl > .5 ? 2 : 0), 57, by + 1 + Math.round(r.lvl * 3), INK, 3);
      const quiet = S.fb > 0 && S.ok;
      seats.forEach((s, i) => { R(g, s.x - 8, s.y + 14, 28, 4, '#8a6242'); R(g, s.x - 8, s.y + 18, 28, 1, INK); box(g, s.x + 12, s.y + 9, 9, 6, K.pick ? CLS[(s.seed + i) % 10] : '#fff'); const noisy = i === r.k; K.face(g, s.x, s.y, s.seed, noisy ? (quiet ? 1 : S.fb > 0 ? -1 : 0) : i === r.wrong && r.wt > 0 ? -1 : 0);
        if (i === r.wrong && r.wt > 0) T(g, 'ME?', s.x + 6, s.y - 7, BAD, { align: 'c' }); });
      const s = seats[r.k]; if (!quiet) { const a = Math.floor(S.age * 8) % 2; for (let k = 0; k < 3; k++) K.line(g, s.x + 13 + k * 3, s.y - 2 - k * 2 + a, s.x + 16 + k * 3, s.y - 5 - k * 2 - a, BAD, 1); const w = K.textW(r.noise[0]), tx = K.clamp(s.x + 6 - w / 2, 64, 177 - w); T(g, r.noise[0], tx, s.y - 9 < 12 ? s.y + 21 : s.y - 9, BAD, { bg: '#fff4dc' }); }
      if (r.soft > 0) T(g, 'TOO SOFT. AGAIN.', 121, 100, BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y) { const k = seats.findIndex(s => x >= s.x - 12 && x <= s.x + 24 && y >= s.y - 10 && y <= s.y + 22); if (k < 0) return; if (k !== r.k) { r.wrong = k; r.wt = .6; r.tries++; return; } r.held = true; r.lvl = 0; r.dir = 1; },
    up(r, x, y, S) {
      if (!r.held) return; r.held = false; const s = seats[r.k];
      if (r.lvl < r.lo) { r.tries++; r.soft = .9; r.lvl = 0; return; }
      if (r.lvl > r.lo + bw) { S.spark(s.x + 6, s.y + 4, false); S.end(.35, 'TOO STERN. THEY JUMPED.'); return; }
      S.spark(s.x + 6, s.y + 4, true); S.end(Math.max(.5, 1 - .2 * r.tries), K.pick(['SHHH. SILENCE.', 'ONE EYEBROW. DONE.', 'QUIET AGAIN.']));
    },
    want(r) { const s = seats[r.k]; return { type: 'hold', x: s.x + 6, y: s.y + 6, ready: true, release: r.held && r.lvl >= r.lo + bw * .3 && r.lvl <= r.lo + bw * .75 }; },
  });
}

/* ---------- 5. the reference question: catalogue, then the floor (tier 2) ---------- */
function lookup(E, ctx) {
  const lv = ctx.level, rows = lv >= 3 ? 5 : 4, first = ctx.data && REF[ctx.data.ask], seed = K.irnd(1, 4000); const used = [];
  E.cap('Find the subject in the catalogue, then the stack with that number.');
  return rounds(E, { n: 3, time: 15, by: 97,
    make(i) {
      let q = i === 0 && first ? first : K.pick(REF.filter(a => !used.includes(a))); used.push(q); const others = K.sample(REF.filter(a => a[1] !== q[1] && a[2] !== q[2]), rows - 1), list = K.shuffle([q, ...others]);
      return { q, list, ans: list.indexOf(q), stack: STACKS.findIndex(s => q[2] >= s[0] && q[2] <= s[1]), step: 0, lines: K.wrap(q[0], 28).slice(0, 2), face: seed + i * 31, pick: -1 };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#d9c4a0'); K.face(g, 5, 12, r.face, S.fb > 0 ? (S.ok ? 1 : -1) : 0); K.bubble(g, 22, 9, 154, r.lines, { tail: false });
      if (r.step === 0) {
        box(g, 3, 30, 174, 78, '#1f3a2e'); r.list.forEach((a, k) => { const y = 32 + k * (rows === 5 ? 15 : 18), h = rows === 5 ? 14 : 16; const c = S.fb > 0 && k === r.ans ? '#ffd84a' : k === r.pick ? '#ff8a7a' : '#9df0b0'; R(g, 5, y, 170, h, '#2a4d3d'); T(g, a[1], 9, y + (h - 5) / 2, c); T(g, a[2], 171, y + (h - 5) / 2, c, { align: 'r' }); for (let x = 12 + K.textW(a[1]); x < 154; x += 4) R(g, x, y + (h - 5) / 2 + 4, 1, 1, '#5a8a70'); });
      } else {
        T(g, 'FIND', 60, 31, INK, { align: 'r' }); T(g, r.q[2], 64, 28, '#b8452f', { s: 2 }); T(g, 'ON THE FLOOR', 92, 31, INK);
        STACKS.forEach((s, k) => { const x = 4 + k * 29, hi = S.fb > 0 && k === r.stack; box(g, x, 44, 27, 54, hi ? GOLD : k === r.pick ? '#ff8a7a' : '#8a6242'); for (let q = 0; q < 3; q++) { R(g, x + 2, 62 + q * 12, 23, 9, '#3d2b20'); for (let b = 0; b < 5; b++) R(g, x + 3 + b * 4, 63 + q * 12, 3, 8, CLS[(k * 3 + b + q) % 10]); } R(g, x + 2, 46, 23, 14, PAPER); T(g, String(s[0]).padStart(3, '0'), x + 13, 47, INK, { align: 'c' }); T(g, '-' + s[1], x + 13, 54, INK, { align: 'c' }); });
      }
    },
    down(r, x, y, S) {
      if (r.step === 0) { const ph = rows === 5 ? 15 : 18, k = Math.floor((y - 32) / ph); if (y < 31 || k < 0 || k >= rows) return; r.pick = k; if (k === r.ans) { S.spark(x, y, true); r.step = 1; r.pick = -1; } else { S.spark(x, y, false); S.end(0, 'CATALOGUE SAYS ' + r.q[1]); } return; }
      const k = Math.floor((x - 4) / 29); if (y < 42 || y > 100 || k < 0 || k > 5) return; r.pick = k; S.spark(x, y, k === r.stack); S.end(k === r.stack ? 1 : .45, k === r.stack ? K.pick(['FOUND IT', 'RIGHT STACK', 'THERE IT IS']) : 'WRONG STACK');
    },
    want(r) { return r.step === 0 ? { type: 'tap', x: 90, y: 32 + r.ans * (rows === 5 ? 15 : 18) + 7, ready: true } : { type: 'tap', x: 4 + r.stack * 29 + 13, y: 76, ready: true }; },
  });
}

/* ---------- 6. mend a book: run the tape along the tear (tier 2) ---------- */
function mend(E, ctx) {
  const shapes = K.shuffle([0, 1, 2]);
  E.cap('Start at the blue dot. Follow the tear with the tape.');
  return rounds(E, { n: 3, time: 12, by: 97,
    make(i) {
      const sh = shapes[i], P = [], j = () => K.rnd(5, 13) * (Math.random() < .5 ? -1 : 1);
      if (sh === 0) for (let k = 0; k < 6; k++) P.push([90 + (k % 2 ? 1 : -1) * K.rnd(5, 14) + (k - 2.5) * 4, 16 + k * 16]);
      else if (sh === 1) for (let k = 0; k < 6; k++) P.push([36 + k * 21.6, 56 + j()]);
      else for (let k = 0; k < 6; k++) P.push([44 + k * 18 + j() * .5, 20 + k * 14.5 + j() * .4]);
      return { P, len: pathLen(P), p: 0, err: 0, n: 0, on: false, pt: null, off: 0 };
    },
    update(r, dt) { r.off = Math.max(0, r.off - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#7a5a3c'); K.card(g, 30, 11, 120, 92, PAPER); for (let k = 0; k < 11; k++) R(g, 38, 19 + k * 7, 104 - (k % 3) * 14, 1, '#c8b890');
      for (let k = 1; k < r.P.length; k++) { K.line(g, r.P[k - 1][0], r.P[k - 1][1], r.P[k][0], r.P[k][1], '#7a5a3c', 3); K.line(g, r.P[k - 1][0], r.P[k - 1][1], r.P[k][0], r.P[k][1], INK, 1); }
      g.globalAlpha = .7; for (let d = 0; d < r.p; d += 2) { const q = along(r.P, d); R(g, q[0] - 4, q[1] - 4, 8, 8, '#fff7c2'); } g.globalAlpha = 1;
      const a = along(r.P, r.p); if (!r.on && S.fb <= 0) { K.disc(g, a[0], a[1], 4 + (Math.floor(S.age * 4) % 2), '#4f7df0'); K.disc(g, a[0], a[1], 2, '#fff'); }
      const e = r.P[r.P.length - 1]; K.ring(g, e[0], e[1], 4, GOOD, 1);
      if (r.pt) { box(g, r.pt[0] - 6, r.pt[1] - 16, 13, 13, r.off > 0 ? BAD : '#ffd84a'); K.disc(g, r.pt[0], r.pt[1] - 10, 2, PAPER); }
      box(g, 4, 86, 22, 18, '#ffd84a'); K.disc(g, 15, 95, 4, PAPER); T(g, 'TAPE', 15, 79, PAPER, { align: 'c' });
    },
    down(r, x, y) { r.on = true; r.pt = [x, y]; this.move(r, x, y); },
    move(r, x, y, S) {
      if (!r.on) return; r.pt = [x, y]; let best = -1, bd = 11; for (let d = r.p; d <= Math.min(r.len, r.p + 42); d += 1.5) { const q = along(r.P, d), e = Math.hypot(q[0] - x, q[1] - y); if (e < bd - (d - r.p) * .04) { bd = e; best = d; } }
      if (best < 0) { r.off = .2; return; } if (best > r.p) { r.p = best; r.err += bd; r.n++; }
      if (S && r.p >= r.len - 2.5) { const q = K.clamp(1.25 - (r.n ? r.err / r.n : 0) / 8); r.on = false; r.pt = null; S.spark(x, y, q > .6); S.end(q, q >= .85 ? K.pick(['GOOD AS NEW', 'A CLEAN MEND', 'INVISIBLE']) : 'A BIT WOBBLY'); }
    },
    up(r) { r.on = false; r.pt = null; },
    timeout(r, S) { S.end(r.p / r.len * .6, 'ONLY HALF MENDED'); },
    want(r) { const a = along(r.P, r.p), rest = []; let acc = 0; for (let k = 1; k < r.P.length; k++) { acc += Math.hypot(r.P[k][0] - r.P[k - 1][0], r.P[k][1] - r.P[k - 1][1]); if (acc > r.p + 1 && k < r.P.length - 1) rest.push(r.P[k]); } const e = r.P[r.P.length - 1]; return { type: 'drag', x: a[0], y: a[1], tx: e[0], ty: e[1], via: rest, ready: !r.on }; },
  });
}

/* ---------- 7. story time: read aloud in rhythm (tier 3) ---------- */
function story(E, ctx) {
  const st = (ctx.data && STORIES[ctx.data.story]) || K.pick(STORIES), iv = K.lerp(.98, .72, E.d), beats = [], kids = [0, 1, 2, 3, 4].map(() => K.irnd(1, 4000)), parts = [], TURN = [134, 70, 42, 34];
  let tt = 1.8; st.slice(1).forEach((ln, li) => { ln.split(' ').forEach((w, wi) => { beats.push({ t: tt, w, li, wi, turn: false, hit: null }); tt += iv; }); if (li < 2) { beats.push({ t: tt, w: 'TURN', li, wi: -1, turn: true, hit: null }); tt += iv * 1.5; } });
  E.cap('Reading: ' + st[0] + '. Tap each word on the ring. Turn the page on the gold one.');
  let t = 0, strays = 0, flash = 0, flashQ = 0;
  const X = b => 34 + (b.t - t) * 58, live = () => beats.find(b => b.hit === null);
  const G = { done: false, score: 0,
    update(dt) { t += dt; flash = Math.max(0, flash - dt); K.stepParts(parts, dt); for (const b of beats) if (b.hit === null && t > b.t + .3) { b.hit = 0; flash = .3; flashQ = 0; }
      E.prog(beats.filter(b => b.hit !== null).length, beats.length);
      if (t > beats[beats.length - 1].t + .9) { G.done = true; G.score = K.clamp(beats.reduce((a, b) => a + (b.hit || 0), 0) / beats.length - strays * .03); } },
    draw(g) {
      R(g, 0, 0, 180, 110, '#e8d8b8'); const cur = live() || beats[beats.length - 1], li = cur.li;
      K.card(g, 4, 5, 172, 30, PAPER); T(g, 'PAGE ' + (li + 1) + ' OF 3', 172, 8, '#9a8f80', { align: 'r' });
      const words = st[li + 1].split(' '); let x = 90 - K.textW(st[li + 1]) / 2; words.forEach((w, k) => { const b = beats.find(q => q.li === li && q.wi === k), c = b.hit === null ? (b === cur ? '#b8452f' : INK) : b.hit >= .7 ? GOOD : b.hit > 0 ? '#c9962f' : '#b0a590'; T(g, w, x, 20, c); if (b === cur) R(g, x, 27, K.textW(w), 1, '#b8452f'); x += K.textW(w) + 4; });
      R(g, 0, 42, 180, 22, '#3d2b4a'); R(g, 0, 42, 180, 1, INK); R(g, 0, 63, 180, 1, INK); K.ring(g, 34, 53, 8, flash > 0 ? (flashQ >= .7 ? GOOD : flashQ > 0 ? GOLD : BAD) : '#fff', 2);
      for (const b of beats) { if (b.hit !== null) continue; const bx = X(b); if (bx > 190 || bx < 10) continue; if (b.turn) { box(g, bx - 5, 47, 11, 12, GOLD); R(g, bx + 2, 48, 3, 3, '#fff'); } else { K.disc(g, bx, 53, 5, '#ffb0a0'); K.disc(g, bx, 53, 3, '#fff'); } if (bx > 48 && bx < 164) T(g, b.w, bx, 66, b.turn ? '#a07a10' : '#5b5566', { align: 'c' }); }
      const ok = beats.filter(b => b.hit !== null), mood = ok.length ? ok.slice(-4).reduce((a, b) => a + b.hit, 0) / Math.min(4, ok.length) : .5;
      R(g, 4, 84, 124, 22, '#b8452f'); R(g, 6, 86, 120, 18, '#d86a4a'); kids.forEach((s, k) => K.face(g, 12 + k * 23, 78 + (k % 2) * 3 - (mood > .8 ? Math.round(Math.abs(Math.sin(t * 6 + k)) * 2) : 0), s, mood > .7 ? 1 : mood < .35 ? -1 : 0));
      const nt = cur.turn && cur.hit === null && Math.abs(cur.t - t) < .5; K.btn(g, TURN, null, { col: nt ? '#ffd84a' : PAPER }); T(g, 'TURN', TURN[0] + 21, 80, INK, { align: 'c' }); T(g, 'PAGE', TURN[0] + 21, 88, INK, { align: 'c' }); K.drawParts(g, parts);
    },
    down(x, y) {
      if (G.done) return; const inT = K.hit(TURN, x, y, 2), b = beats.find(q => q.hit === null && Math.abs(q.t - t) < .3); if (!b) { strays++; flash = .2; flashQ = 0; return; }
      const d = Math.abs(b.t - t); b.hit = b.turn !== inT ? 0 : d < .13 ? 1 : d < .21 ? .75 : .45; flash = .25; flashQ = b.hit; if (b.hit >= .7) K.spark(parts, 34, 53, GOLD, 5); try { E.beat(b.hit); } catch (e) { /* cosmetic */ }
    },
    want() { const b = live(); if (!b || G.done) return { ready: false }; const r = t >= b.t - .03 && t <= b.t + .12; return b.turn ? { type: 'tap', x: TURN[0] + 21, y: TURN[1] + 17, ready: r } : { type: 'tap', x: 34, y: 53, ready: r }; },
  };
  return G;
}

/* ---------- 8. the book order: most readers served, not one cent over (tier 3, the responsibility game) ---------- */
function bookOrder(E, ctx) {
  const n = ctx.level >= 4 ? 7 : 6, names = K.sample(WANTED, n), BTN = [116, 9, 60, 16];
  E.cap(ctx.level >= 4 ? 'Serve the most readers inside the budget. The red star is a lost copy: it must be replaced.' : 'Tick the books to buy. Serve the most readers inside the budget.');
  const solve = it => { let best = 0, set = 0; const B = it.budget; for (let m = 0; m < (1 << n); m++) { let c = 0, a = 0, ok = true; for (let k = 0; k < n; k++) { if (m >> k & 1) { c += it.items[k].p; a += it.items[k].a; } else if (it.items[k].must) ok = false; } if (ok && c <= B && a > best) { best = a; set = m; } } return [best, set]; };
  return rounds(E, { n: 1, time: 45, by: E.H - 14, pause: 1.3,
    make() {
      const r = { items: names.map(t => ({ t, p: K.irnd(4, 15) * 2, a: K.irnd(1, 9), on: false, must: false })), buzz: -1, bt: 0 }; if (n === 7) K.pick(r.items).must = true;
      r.budget = Math.round(r.items.reduce((a, b) => a + b.p, 0) * .55 / 2) * 2; const mu = r.items.find(i => i.must); if (mu && mu.p > r.budget) mu.p = 10; [r.best, r.set] = solve(r); return r;
    },
    update(r, dt) { r.bt = Math.max(0, r.bt - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#d9c4a0'); const cost = r.items.reduce((a, b) => a + (b.on ? b.p : 0), 0), asks = r.items.reduce((a, b) => a + (b.on ? b.a : 0), 0);
      T(g, 'BUDGET $' + r.budget, 5, 10, INK); T(g, 'SPENT $' + cost, 5, 17, cost > r.budget ? BAD : '#3a7a34'); T(g, asks + ' READERS', 60, 17, '#7a4a2b'); K.btn(g, BTN, 'PLACE ORDER', { col: '#ffd84a' });
      r.items.forEach((it, k) => { const y = 28 + k * 17, bz = r.buzz === k && r.bt > 0, win = S.fb > 0 && (r.set >> k & 1); box(g, 4, y, 172, 16, bz ? '#ffb0a0' : it.on ? '#ffe9a8' : PAPER, win ? GOOD : it.must ? BAD : INK); box(g, 7, y + 3, 10, 10, '#fff'); if (it.on) tick(g, 8, y + 5, true);
        T(g, (it.must ? '*' : '') + it.t, 21, y + 6, it.must ? '#b8452f' : INK); T(g, '$' + it.p, 126, y + 6, INK, { align: 'r' }); K.face(g, 132, y + 2, 40 + k * 97 + it.a, 0); T(g, 'X' + it.a, 147, y + 6, '#7a4a2b'); });
      if (r.buzz === 99 && r.bt > 0) T(g, r.why, 90, 150, BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y, S) {
      if (K.hit(BTN, x, y, 2)) { if (r.items.some(i => i.must && !i.on)) { r.buzz = 99; r.bt = 1.2; r.why = 'REPLACE THE LOST COPY FIRST'; return; } return this.submit(r, S); }
      const k = Math.floor((y - 28) / 17); if (y < 28 || k < 0 || k >= n || x < 4 || x > 176) return; const it = r.items[k], cost = r.items.reduce((a, b) => a + (b.on ? b.p : 0), 0);
      if (!it.on && cost + it.p > r.budget) { r.buzz = k; r.bt = .4; r.why = 'OVER BUDGET'; return; } it.on = !it.on; S.spark(12, 28 + k * 17 + 8, true);
    },
    submit(r, S) { const asks = r.items.reduce((a, b) => a + (b.on ? b.a : 0), 0), f = r.best ? asks / r.best : 0; S.end(f >= 1 ? 1 : f >= .85 ? .8 : f * .7, f >= 1 ? 'THE BEST ORDER. INES NODS.' : (r.best - asks) + ' MORE READERS WERE POSSIBLE'); },
    timeout(r, S) { if (!r.items.some(i => i.must && !i.on)) this.submit(r, S); },
    want(r) { let k = r.items.findIndex((it, i) => it.on && !(r.set >> i & 1)); if (k < 0) k = r.items.findIndex((it, i) => !it.on && (r.set >> i & 1)); return k >= 0 ? { type: 'tap', x: 60, y: 28 + k * 17 + 8, ready: true } : { type: 'tap', x: BTN[0] + 30, y: BTN[1] + 8, ready: true }; },
  });
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'librarian',
  tiers: [
    { name: 'Page', does: 'Sort the returns, shelve by call number, stamp loans, keep the reading room quiet',
      tease: [{ who: 'ines', text: 'The catalogue terminal is not for pages. Yet. I have seen you looking at it.' }, { who: 'wendy', text: 'Assistants get the mending tape. The SPECIAL tape. I am not allowed near it.' },
        { who: 'ines', text: 'One day a patron will ask you a real question. Have a real answer ready.' }, { who: 'vasile', text: 'The lady at the desk finds any book by its number alone. You will learn it too.' }] },
    { name: 'Assistant', does: 'Answer reference questions at the catalogue, mend torn books, run the hold shelf',
      tease: [{ who: 'ines', text: 'Story time needs a reader with rhythm. The carpet is a tough crowd.' }, { who: 'wendy', text: 'Ms. Castillo does the book order with a ruler and a budget. It is basically a heist.' },
        { who: 'ines', text: 'Soon you will decide what this library buys. Choose as if the town were watching. It is.' }, { who: 'captain', text: 'Whoever reads on the carpet next: do the voices. A story without voices is a manifest.' }] },
    { name: 'Librarian', does: 'Read story time on the carpet and place the book order inside the budget' },
  ],
  tasks: [
    { id: 'sort_returns', name: 'Sort the Returns', station: 'return_cart', minutes: 3, anim: 'work', bonus: .75 },
    { id: 'shelf_read', name: 'Read the Shelf', station: 'bookshelf_section', minutes: 3, anim: 'work', bonus: .5 },
    { id: 'mend_book', name: 'Mend a Book', station: 'front_desk', minutes: 5, anim: 'work', bonus: 1, tier: 2 },
    { id: 'book_order', name: 'Place the Book Order', station: 'front_desk', minutes: 8, anim: 'type', bonus: 2.5, tier: 3 },
    { id: 'story_carpet', name: 'Read Story Time', station: 'story_corner', minutes: 20, anim: 'read', bonus: 5, tier: 3 },
  ],
  games: {
    shelve: { title: 'Shelve by Number', hint: 'Drag the book up into its gap on the shelf.', tier: 1, make: shelve },
    returns: { title: 'The Returns Desk', hint: 'Read the slip, look at the book, pick its pile.', tier: 1, make: returns },
    stamp: { title: 'Stamp a Loan', hint: 'Set the stamp to the due date, then stamp.', tier: 1, make: stamp },
    shush: { title: 'Shush by Eyebrow', hint: 'Hold on the noisy one. Let go in the gold.', tier: 1, make: shush },
    lookup: { title: 'Reference Question', hint: 'Tap the subject, then the right stack.', tier: 2, make: lookup },
    mend: { title: 'Mend the Page', hint: 'Drag the tape along the tear.', tier: 2, make: mend },
    story: { title: 'Story Time', hint: 'Tap as each word reaches the ring.', tier: 3, verdicts: ['The carpet wandered off', 'They sat still', 'They loved it', 'Again! Again!'], make: story },
    order: { title: 'The Book Order', hint: 'Tick books. Most readers, inside budget.', tier: 3, tall: true, make: bookOrder },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const cart = title => ({ title, steps: [s('collect_returns', { any: 1, carry: 'box' }), s('shelve_books', { any: 1, game: 'shelve', name: 'Shelve by Number' })] });
    const sort = title => ({ title, steps: [s('sort_returns', { any: 1, game: 'returns' })] });
    const read = title => ({ title, steps: [s('shelf_read', { any: 1, game: 'shelve', data: { mode: 'read' }, hint: 'Tap the book that is out of place.' })] });
    const noise = title => ({ title, steps: [s('shush', { any: 1, game: 'shush' })] });
    const patron = () => {
      if (t >= 2 && Math.random() < .5) return { title: 'Patron with a question', custAt: { tag: 'front_desk' }, steps: [s('recommend', { game: 'lookup', name: 'Answer the Question', data: { ask: K.irnd(0, REF.length - 1) } })] };
      const it = K.pick(LOANS); return { title: 'Loan: a ' + it[0].toLowerCase(), custAt: { tag: 'front_desk' }, steps: [s('check_out', { game: 'stamp', data: { item: it[0] } })] };
    };
    return [
      { id: 'open', name: 'Opening', share: .14, say: 'Ms. Castillo: "Shelve by number. The alphabet is a rumor."',
        must: [{ id: 'drop', make: () => sort('The overnight drop box') }, { id: 'cart', make: () => cart('First cart of the day') }] },
      { id: 'morning', name: 'Morning', share: .22, say: 'Mr. Vasile has the newspaper table. The doors are open.',
        stream: [{ id: 'desk', every: [22, 30], first: 2, max: 2, patience: 110, make: patron }, { id: 'cart', every: [34, 46], first: 8, make: () => cart('Returns cart') }, { id: 'noise', every: [40, 55], first: 18, make: () => noise('Noise in the reading room') }, { id: 'read', filler: 1, make: () => read('A quiet moment') }] },
      { id: 'rush', name: 'After-school rush', share: .3, say: 'Wendy: "They are coming up the steps. ALL of them. This IS me whispering."',
        must: [{ id: 'story', tier: 3, par: true, make: () => ({ title: 'Story time on the carpet', steps: [s('story_carpet', { game: 'story', data: { story: K.irnd(0, STORIES.length - 1) } })] }) }],
        stream: [{ id: 'desk', every: [11, 16], first: 1, max: 2, patience: 90, make: patron }, { id: 'noise', every: [24, 32], first: 6, make: () => noise(K.pick(['Giggling at table four', 'A phone in the reading room', 'Somebody is humming'])) },
          { id: 'sort', every: [30, 40], first: 14, make: () => sort('The returns slot is full') }, { id: 'slot', filler: 1, make: () => sort('Between patrons: the slot') }] },
      { id: 'lull', name: 'Quiet hour', share: .2, say: 'Ms. Castillo: "A book left on a table is thinking about where it would like to go."',
        must: [{ id: 'read', make: () => read('Shelf reading: row by row') }, { id: 'mend', tier: 2, make: () => ({ title: 'The mending pile', steps: [s('mend_book', { game: 'mend' })] }) },
          { id: 'order', tier: 3, make: () => ({ title: 'The book order is due', steps: [s('book_order', { game: 'order' })] }) }],
        stream: [{ id: 'desk', every: [30, 40], first: 10, max: 1, patience: 120, make: patron }, { id: 'cart', filler: 1, make: () => cart('Straggler returns') }] },
      { id: 'close', name: 'Closing', share: .14, say: 'Ms. Castillo: "Ten minutes. The books stay. You do not."',
        must: [{ id: 'last', make: () => sort('Last returns of the day') }, { id: 'cart', make: () => cart('The last cart') }, { id: 'hush', make: () => noise('Closing time: one last eyebrow') }],
        stream: [{ id: 'endf', filler: 1, make: () => cart('Straggler returns') }] },
    ];
  },
  goals: [
    { id: 'nomiss', text: 'No patron leaves the desk unhelped', bonus: 3, test: s => s.missed === 0 && s.served > 0 },
    { id: 'shelf', text: 'Every book in its right place (shelving 3 stars)', bonus: 4, test: s => s.count('shelve') > 1 && s.avg('shelve') >= .85 },
    { id: 'quiet', text: 'Shush by eyebrow: 2 stars or better every time', bonus: 3, test: s => s.count('shush') > 0 && s.min('shush') >= .55 },
    { id: 'lists', text: 'Finish the opening and the closing lists', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'slips', text: 'Returns sorted without a slip (3 stars)', bonus: 3, test: s => s.count('returns') > 0 && s.avg('returns') >= .85 },
    { id: 'ref', tier: 2, text: 'Every reference question answered right', bonus: 4, test: s => s.count('lookup') > 0 && s.min('lookup') >= .8 },
    { id: 'budget', tier: 3, text: 'The book order: the best possible', bonus: 5, test: s => s.best('order') >= .85 },
    { id: 'carpet', tier: 3, text: 'Story time: the carpet loves it (3 stars)', bonus: 5, test: s => s.best('story') >= .85 },
  ],
  pace: 3,
};
export const order = 131;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  shelve: ["Ms. Castillo: \"In its place. A book out of place is a lost book.\"", "Ms. Castillo: \"Close. Somebody will hunt for that one tomorrow.\""],
  returns: ["Wendy: \"Every pile right. The cart thanks you.\"", "Wendy: \"A few in the wrong pile. I will fish them out.\""],
  stamp: ["Ms. Castillo: \"The right date, a clean stamp. Good.\"", "Ms. Castillo: \"That date will earn somebody a fine. Count again.\""],
  shush: ["Mr. Vasile: \"I did not hear a thing. That is the art.\"", "Mr. Vasile: \"A little loud for a shush, my friend.\""],
  lookup: ["Ms. Castillo: \"Found by the number alone. You have it now.\"", "Ms. Castillo: \"Wrong stack. The catalogue never lies. Read it twice.\""],
  mend: ["Wendy: \"You cannot see the tear. That book has ten more years.\"", "Wendy: \"The tape wandered. It will hold, though. Mostly.\""],
  story: ["Ms. Castillo: \"The carpet did not move once. That is rhythm.\"", "Ms. Castillo: \"You lost them at the page turn. It happens.\""],
  order: ["Ms. Castillo: \"Inside the budget, and the readers served. Send it.\"", "Ms. Castillo: \"The budget says no. We will trim it together.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  shelve: ["ines", "The numbers on the spines run small to big.", "Find the gap where this book's number belongs.", "Drag the book up into that gap.", "On a shelf read: tap the one book out of place."],
  returns: ["wendy", "Read the slip, then look at the book itself.", "Torn or stained goes to Mend. Late goes to Overdue.", "A yellow slip means Hold shelf. The rest: back to the cart."],
  stamp: ["ines", "Today's date plus the loan days is the due date.", "Step the stamp there with the day and week buttons.", "Then press Stamp. Once. Squarely."],
  shush: ["vasile", "Find the noisy one. Press and hold on them.", "Your eyebrow rises while you hold.", "Let go while it is in the gold. Too high is rude."],
  lookup: ["ines", "Read what the patron is asking for.", "Tap that subject in the catalogue: it gives a number.", "Then tap the stack that carries that number."],
  mend: ["wendy", "Start the tape at the blue dot.", "Drag slowly along the tear, right on the line.", "Stray from it and the mend will show."],
  story: ["ines", "The words drift toward the ring.", "Tap each word as it reaches the ring.", "On the gold word, tap the page-turn button instead."],
  order: ["ines", "Each book shows its price and who wants it.", "Tick books: the most readers the budget allows.", "Never over the budget. Then press Place order."],
};
const FIRST = {"by": "ines", "hello": "Welcome. Today is a training day: nobody hurries a new page.", "phases": {"open": "The drop box first. Slip, book, pile.", "morning": "Now the shelves. Numbers small to big.", "rush": "School is out. Stamp loans, and breathe.", "lull": "Quiet hour. Read a shelf row by row.", "close": "Last returns, last cart. Then lights."}, "bye": "A book in its place is a book found. Well done today."};
const WELCOME = [["wendy", "The catalogue and the mending table are yours now. I will show you each once."], ["ines", "Story time and the book order. The carpet and the budget: both are honest critics."]];
export function init(G) { G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
