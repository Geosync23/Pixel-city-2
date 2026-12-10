// baggage_handler.js — the BAGGAGE HANDLER as its own little game (docs/JOBS_OVERHAUL.md; owner msg 287).
//
// DESIGN. The fantasy: the hall under Maple Bay International where four hundred bags a shift find their people, and Lena conducts it with two fingers. "Read the
// tag, not the bag." The core loop follows a bag: LIFT it off the cart with your legs (hold, and let go in the band for its weight), SORT it at the curtain while the
// belt keeps moving (the tag says which flight cart; the color of the bag says nothing), and see the last one to Mr. Gale, who matches a description to a bag.
// Over a shift the belt gets faster and fuller: gloves on and one cart, the afternoon arrivals, THE EVENING BANK (three flights down at once: carts back to back, and
// from tier 2 the outbound hold to pack), crossword time (lost and found, the odd items), and the last bag. Tier 2 (Baggage Handler) adds RUSH transfer tags that
// beat every other rule at the curtain, packing the outbound cart (heavy at the bottom, nothing on a fragile, three high) and walking the oversize through a busy
// hall without clipping anyone. Tier 3 (Belt Lead) adds RESPONSIBILITY: the ramp plan (one tug, several carts, every flight closes at its own minute: choose the
// order of the runs so nothing is late, the hot transfer included), a fourth flight at the curtain, trim on the hold, and tracing a misrouted bag back through the
// scan log to the step where it first went wrong. The thing people remember: the evening bank, when the belt will not wait.
//
// GAMES (id, tier): lift 1 (hold to lift, release in the weight band), belt 1 (the moving belt: tap the cart on the tag), lost 1 (description to bag: kind, color,
// mark), stack 2 (drop bags into the hold: heavy low, fragile on top), odd 2 (carry the awkward thing down a hall: change lane), ramp 3 (order the tug runs so every
// cart makes its flight), trace 3 (tap the first wrong line of the scan log).
import { K } from '../_jobkit.js';
import { shell, say, frame, hhmm, closing } from './_station_agent_kit.js';

const FLIGHTS = [['MB 417', 'CDF'], ['MB 220', 'GUL'], ['MB 512', 'NGT'], ['MB 108', 'LKE'], ['MB 733', 'HLC'], ['MB 390', 'APT'], ['MB 641', 'PIN'], ['MB 855', 'ELM'], ['MB 902', 'FOX'], ['MB 276', 'OTR']];
const HUES = { RED: ['#d8342e', '#8f1f1b'], BLUE: ['#3b82d6', '#234f8a'], GREEN: ['#3fae5a', '#256b37'], YELLOW: ['#f2c230', '#a8811a'], PURPLE: ['#a66bea', '#6a3fa8'], BLACK: ['#5b5566', '#2a2733'] }, HUEK = Object.keys(HUES);
const BAGS = {
  SUITCASE: ['....kkkkkk....', '....k....k....', '.aaaaaaaaaaaa.', '.aaaaaaaaaaaa.', '.abaaaaaaaaba.', '.abaaaaaaaaba.', '.abaaaaaaaaba.', '.aaaaaaaaaaaa.', '.aaaaaaaaaaaa.', '..kk......kk..'],
  DUFFEL: ['..............', '....kkkkkk....', '...k......k...', '..aaaaaaaaaa..', '.aaaaaaaaaaaa.', 'aabbbbbbbbbbaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', '.aaaaaaaaaaaa.', '..............'],
  BACKPACK: ['.....kkkk.....', '....k....k....', '...aaaaaaaa...', '..aaaaaaaaaa..', '..aaaaaaaaaa..', '..aabbbbbbaa..', '..aabbbbbbaa..', '..aaaaaaaaaa..', '..aaaaaaaaaa..', '...aaaaaaaa...'],
  TRUNK: ['..............', '.kkkkkkkkkkkk.', '.kaaaaaaaaaak.', '.kaaaaaaaaaak.', '.kbbbbbbbbbbk.', '.kaaawwaaaaak.', '.kaaaaaaaaaak.', '.kaaaaaaaaaak.', '.kkkkkkkkkkkk.', '..............'] }, KINDS = Object.keys(BAGS), MARKS = ['RIBBON', 'STICKER', 'STRAP', ''];
function bag(g, kind, hue, x, y, s = 2, mark) {
  K.sprite(g, BAGS[kind], { a: HUES[hue][0], b: HUES[hue][1], k: K.INK, w: '#ffffff' }, x, y, s);
  if (mark === 'RIBBON') { K.R(g, x + 6 * s, y, 2 * s, 3 * s, '#ff5a8a'); K.R(g, x + 5 * s, y + 2 * s, s, 2 * s, '#ff5a8a'); K.R(g, x + 8 * s, y + 2 * s, s, 2 * s, '#ff5a8a'); }
  else if (mark === 'STICKER') { K.R(g, x + 8 * s, y + 5 * s, 3 * s, 3 * s, '#ffffff'); K.R(g, x + 9 * s, y + 6 * s, s, s, '#e05a3a'); }
  else if (mark === 'STRAP') K.R(g, x + 4 * s, y + 2 * s, 2 * s, 7 * s, hue === 'YELLOW' ? '#ffffff' : '#ffd84a');
}
const MAN = ['.hhh.', '.sss.', '.sss.', 'ccccc', 'ccccc', 'ccccc', '.b.b.', '.b.b.'], MANC = ['#e05a3a', '#4f7df0', '#3fae5a', '#a66bea', '#2f9c95', '#e0527a'];
const man = (g, x, y, k, s = 2, vest) => K.sprite(g, MAN, { h: ['#2a2733', '#5a3a22', '#c9962f'][k % 3], s: ['#f6d3b3', '#c98f62', '#7a4a2b'][k % 3], c: vest ? '#f2c230' : MANC[k % 6], b: '#2a2733' }, x, y, s);

/* ---------------------------------------------------------------- 1. lift: with the legs ---------------------------------------------------------------- */
const LIFT_SAY = ['Lena: "Legs. I can hear your back from here."', 'Lena: "That was your spine talking. Use the knees."', 'Abdi: "Easy! That one is all books."', 'Lena: "Somebody has packed a rock. They always pack a rock."'];
function liftGame(E, ctx) {
  const CLS = ['LIGHT', 'MEDIUM', 'HEAVY: BEND THE KNEES']; let lastW = 0;
  E.cap('Hold to lift. Let go when the bar is inside the gold band for this weight.');
  return shell(E, { n: 4, secs: 7.5, pause: .6,
    start() { let w = K.pick([8, 11, 14, 17, 19, 23, 27, 31, 34]); if (w === lastW) w = w > 20 ? 11 : 31; lastW = w; const cls = w < 15 ? 0 : w < 25 ? 1 : 2, half = .14 - .05 * E.d, mid = [.36, .6, .84][cls];
      return { w, cls, lo: mid - half, hi: mid + half, p: 0, held: false, kind: K.pick(KINDS), hue: K.pick(HUEK), q: -1 }; },
    tick(dt, S) { const r = S.r; if (r.held) { r.p += dt * (.7 + .35 * E.d); if (r.p >= 1.04) { r.held = false; r.p = 1.04; E.cap(K.pick(LIFT_SAY)); S.end(.25); } } },
    draw(g, S) {
      const r = S.r, up = Math.round(Math.min(1, r.p) * 30); K.R(g, 0, 88, 180, 22, '#8a8f99'); K.box(g, 6, 62, 54, 22, '#5b6470'); K.disc(g, 16, 88, 5, K.INK); K.disc(g, 50, 88, 5, K.INK); bag(g, 'TRUNK', 'BLACK', 10, 44, 2); bag(g, 'DUFFEL', 'GREEN', 30, 46, 2);
      bag(g, r.kind, r.hue, 76, 62 - up, 3); man(g, 62, 56, 1, 4, true); K.box(g, 74, 88 - up, 8, 6, '#f2c230'); K.box(g, 112, 88 - up, 8, 6, '#f2c230');
      K.card(g, 4, 6, 100, 22); K.text(g, r.w + ' KG', 8, 10, K.INK, { s: 2 }); K.text(g, CLS[r.cls], 8, 21, r.cls === 2 ? '#8f1f1b' : '#5b5566');
      const X = 150, Y = 12, H = 86; K.box(g, X, Y, 18, H + 2, '#f1ede4'); K.R(g, X + 1, Y + 1 + Math.round(H * (1 - r.hi)), 16, Math.round(H * (r.hi - r.lo)), K.GOLD); const f = Math.round(H * Math.min(1, r.p)); K.R(g, X + 5, Y + 1 + H - f, 8, f, r.p > r.hi ? K.BAD : r.p >= r.lo ? K.GOOD : '#4f7df0'); K.text(g, 'LIFT', X + 9, 3, K.INK, { align: 'c' });
    },
    down(x, y, S) { S.r.held = true; },
    up(x, y, S) { const r = S.r; if (!r.held) return; r.held = false; if (r.p < .08) { r.p = 0; return; } const off = r.p < r.lo ? r.lo - r.p : r.p > r.hi ? r.p - r.hi : 0; if (off > 0) E.cap(r.p < r.lo ? 'It barely left the cart. More legs.' : K.pick(LIFT_SAY)); S.end(off <= 0 ? 1 : Math.max(.2, .8 - off / .3), 100, 60); },
    want(S) { const r = S.r; return { type: 'hold', x: 90, y: 60, ready: true, release: r.p >= (r.lo + r.hi) / 2 - .03 }; } });
}

/* ---------------------------------------------------------------- 2. the curtain: the belt will not wait ---------------------------------------------------------------- */
function beltGame(E, ctx) {
  const tier = ctx.tier, nf = tier >= 3 ? 4 : 3, fl = K.sample(FLIGHTS, nf), rush = tier >= 2, nb = nf + (rush ? 1 : 0), bw = Math.floor(176 / nb), N = Math.round(7 + 4 * E.d), gap = 1.45 - .45 * E.d, speed = 32 + 26 * E.d, CC = ['#e05a3a', '#4f7df0', '#3fae5a', '#a66bea', '#ff9a3a'];
  const brect = k => [2 + k * bw, 84, bw - 2, 24];
  E.cap(rush ? 'Read the tag, not the bag. An orange RUSH tag goes to the RUSH cart, whatever else it says.' : 'Read the tag, not the bag. Tap the cart for the bag in the gold frame.');
  const live = S => S.r.bags.filter(b => b.st === 0 && S.e >= b.t0 && b.px > 0).sort((a, b) => b.px - a.px)[0] || null;
  return shell(E, { n: 1, secs: 50, pause: 1,
    start() { const bags = []; for (let i = 0; i < N; i++) { const f = K.irnd(0, nf - 1), x = rush && Math.random() < .24; bags.push({ f, x, to: x ? nf : f, t0: .3 + i * gap, kind: K.pick(KINDS), hue: K.pick(HUEK), st: 0, ok: 0, px: -14, fy: 0, tx: 0 }); } return { bags, good: 0, done: 0 }; },
    tick(dt, S) { const r = S.r;
      for (const b of r.bags) { if (b.st === 0 && S.e >= b.t0) { b.px = -14 + (S.e - b.t0) * speed; if (b.px > 176) { b.st = 2; r.done++; S.buzz(); E.cap('One went round again. Lena heard it.'); } } else if (b.st === 1) { b.fy += dt * 170; b.px += (b.tx - 14 - b.px) * Math.min(1, dt * 8); if (b.fy > 44) b.st = 2; } }
      if (r.done >= N && r.bags.every(b => b.st === 2)) { S.t = S.secs; S.end(r.good / N - .001, 90, 60); } },
    draw(g, S) {
      const r = S.r, a = S.wait > 0 ? null : live(S); K.R(g, 0, 0, 180, 110, '#c8ccc8'); K.R(g, 0, 40, 180, 16, '#3a3f4c'); for (let x = -((S.e * speed) % 12); x < 180; x += 12) K.R(g, x, 41, 2, 14, '#565c6c');
      for (let x = 0; x < 16; x += 4) K.R(g, x, 8, 3, 40, x % 8 ? '#2a2733' : '#4a4856'); K.text(g, (r.done) + '/' + N, 176, 5, K.INK, { align: 'r' });
      for (const b of r.bags) { if (b.st === 2 || S.e < b.t0) continue; const y = 22 + b.fy; bag(g, b.kind, b.hue, b.px, y, 2); if (b.st === 0) { const code = b.x ? 'RUSH' : fl[b.f][1], w = code.length * 4 + 3; K.box(g, b.px + 14 - Math.floor(w / 2), y - 11, w + 1, 9, b.x ? '#ff9a3a' : '#ffffff'); K.text(g, code, b.px + 15, y - 9, K.INK, { align: 'c' }); if (b === a) frame(g, [b.px - 1, y - 12, 30, 33], K.GOLD); } }
      for (let k = 0; k < nb; k++) { const q = brect(k); K.btn(g, q, null, { col: '#f1ede4' }); K.R(g, q[0] + 1, q[1], q[2] - 2, 4, CC[k === nf ? 4 : k]); K.text(g, k === nf ? 'RUSH' : fl[k][1], q[0] + q[2] / 2, q[1] + 7, K.INK, { align: 'c' }); K.text(g, k === nf ? 'XFER' : fl[k][0].replace(' ', ''), q[0] + q[2] / 2, q[1] + 15, '#5b5566', { align: 'c' }); }
    },
    down(x, y, S) { const r = S.r, k = [...Array(nb).keys()].find(i => K.hit(brect(i), x, y)); if (k === undefined) return; const a = live(S); if (!a) return; a.st = 1; a.tx = brect(k)[0] + bw / 2; r.done++;
      if (k === a.to) { r.good++; K.spark(S.parts, a.px + 14, 30, K.GOLD, 4); } else { S.buzz(); E.cap(a.x ? 'That was a RUSH transfer. It has forty minutes to make its flight.' : 'Wrong cart. Read the tag, not the bag.'); } },
    want(S) { const a = live(S); if (!a || a.px < 6) return { ready: false }; const q = brect(a.to); return { type: 'tap', x: q[0] + q[2] / 2, y: q[1] + 12, ready: true }; } });
}

/* ---------------------------------------------------------------- 3. lost and found: Mr. Gale's counter ---------------------------------------------------------------- */
const CLAIM = ['IT IS A #. IT HAS MY WHOLE WEEK IN IT.', 'A #. IT WENT ROUND WITHOUT ME.', 'I AM LOOKING FOR A #.', 'A #, PLEASE. I HAVE THE STUB.', 'MINE IS A #. I THINK.', 'A #. MY WIFE PACKED IT. SHE WILL ASK.', 'HAVE YOU SEEN A #?', 'A #. IT IS ALWAYS THE LAST ONE OFF.'];
function lostGame(E, ctx) {
  const rect = j => [5 + (j % 4) * 43, 27 + Math.floor(j / 4) * 41, 41, 39], desc = b => (b.m ? b.c + ' ' + b.k + ' WITH A ' + b.m : 'PLAIN ' + b.c + ' ' + b.k); let lastK = '';
  E.cap('Mr. Gale: "Nothing is lost, only early." Kind, color, and the mark on it.');
  return shell(E, { n: 4, secs: 10.5 - 3 * E.d,
    start() { let k = K.pick(KINDS); if (k === lastK) k = KINDS[(KINDS.indexOf(k) + 1) % KINDS.length]; lastK = k; const c = K.pick(HUEK), m = K.pick(MARKS), has = {}, sh = [], oth = (arr, v) => K.pick(arr.filter(x => x !== v));
      const add = (a, b, d) => { if (!has[a + b + d]) { has[a + b + d] = 1; sh.push({ k: a, c: b, m: d }); } }; add(k, c, m); add(k, c, oth(MARKS, m)); add(k, oth(HUEK, c), m); add(oth(KINDS, k), c, m); while (sh.length < 8) add(K.pick(KINDS), K.pick(HUEK), K.pick(MARKS));
      const sh2 = K.shuffle(sh); return { sh: sh2, ans: sh2.findIndex(b => b.k === k && b.c === c && b.m === m), text: K.pick(CLAIM).replace('#', desc({ k, c, m })), seed: K.irnd(1, 9000), pick: -1 }; },
    draw(g, S) {
      const r = S.r; say(g, r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0, r.text, 4, 5, 172);
      r.sh.forEach((b, j) => { const q = rect(j); K.R(g, q[0], q[1], q[2], q[3], '#e6d6b4'); K.R(g, q[0], q[1] + q[3] - 5, q[2], 5, '#5b6470'); K.R(g, q[0], q[1] + q[3] - 5, q[2], 1, '#8a8f99'); bag(g, b.k, b.c, q[0] + 6, q[1] + 11, 2, b.m);
        if (S.wait > 0 && j === r.ans) frame(g, q, K.GOOD); else if (S.wait > 0 && j === r.pick) frame(g, q, K.BAD); });
    },
    down(x, y, S) { const j = S.r.sh.findIndex((_, i) => K.hit(rect(i), x, y)); if (j < 0) return; S.r.pick = j; S.end(j === S.r.ans ? 1 : 0, x, y); },
    want(S) { const q = rect(S.r.ans); return { type: 'tap', x: q[0] + 20, y: q[1] + 19, ready: true }; } });
}

/* ---------------------------------------------------------------- 4. the hold: heavy low, fragile on top ---------------------------------------------------------------- */
const WT = [{ n: 'FRAGILE', w: 0, c: '#f8b0c8' }, { n: 'LIGHT', w: 1, c: '#bfe8a8' }, { n: 'MEDIUM', w: 2, c: '#f2d470' }, { n: 'HEAVY', w: 3, c: '#b9895a' }];
function stackGame(E, ctx) {
  const trim = ctx.tier >= 3, NB = ctx.level >= 4 ? 9 : ctx.level >= 3 ? 8 : 7, crect = c => [34 + c * 46, 30, 42, 96];
  function gen() { for (let t = 0; t < 60; t++) { const cols = [[], [], []]; let left = NB; const hs = [0, 0, 0]; while (left > 0) { const c = K.irnd(0, 2); if (hs[c] < 3) { hs[c]++; left--; } }
      for (let c = 0; c < 3; c++) { const ws = []; for (let i = 0; i < hs[c]; i++) ws.push(K.irnd(0, 3)); ws.sort((a, b) => b - a); for (let i = 1; i < ws.length; i++) if (ws[i] === 0 && ws[i - 1] === 0) ws[i - 1] = 1; ws.sort((a, b) => b - a); cols[c] = ws; }
      const sum = c => cols[c].reduce((a, b) => a + b, 0); if (trim && Math.abs(sum(0) - sum(2)) > 2) continue; const at = [0, 0, 0], seq = []; while (seq.length < NB) { const c = K.pick([0, 1, 2].filter(k => at[k] < cols[k].length)); seq.push({ w: cols[c][at[c]++], col: c }); } return seq; }
    return [3, 3, 2, 2, 1, 1, 0].map((w, i) => ({ w, col: i % 3 })); }
  const fits = (col, b) => col.length < 3 && (!col.length || (col[col.length - 1].w >= b.w && col[col.length - 1].w !== 0));
  E.cap(trim ? 'Heavy at the bottom, nothing on a fragile, three high. Keep left and right within 2 of each other.' : 'Heavy at the bottom, nothing on top of a fragile, three high. Look at what comes next.');
  return shell(E, { n: 1, secs: 46, pause: 1.1,
    start() { return { seq: gen(), i: 0, cols: [[], [], []], err: 0 }; },
    timeout(S) { const r = S.r; S.end(.3 * r.i / r.seq.length - .01); },
    draw(g, S) {
      const r = S.r, sum = c => r.cols[c].reduce((a, b) => a + b.w, 0); K.text(g, 'NEXT', 4, 8, K.INK);
      for (let k = 0; k < 3; k++) { const b = r.seq[r.i + k]; if (!b) break; const W = WT[b.w]; K.box(g, 3, 16 + k * 24, 28, k ? 16 : 20, W.c); K.text(g, ['FRAGILE', 'LIGHT', 'MEDIUM', 'HEAVY'][b.w].slice(0, 6), 17, 21 + k * 24 - (k ? 2 : 0), K.INK, { align: 'c' }); if (!k) frame(g, [3, 16, 28, 20], K.GOLD); }
      for (let c = 0; c < 3; c++) { const q = crect(c); K.box(g, q[0], q[1], q[2], q[3], '#dfe3e6'); for (let s = 1; s < 3; s++) K.R(g, q[0] + 1, q[1] + s * 32, q[2] - 2, 1, '#c2c8cc'); r.cols[c].forEach((b, s) => { const W = WT[b.w], y = q[1] + q[3] - 1 - (s + 1) * 31; K.box(g, q[0] + 3, y, q[2] - 6, 30, b.bad ? '#e8776c' : W.c); K.text(g, W.n, q[0] + q[2] / 2, y + 8, K.INK, { align: 'c' }); K.text(g, b.w ? b.w * 10 + ' KG' : 'GLASS', q[0] + q[2] / 2, y + 17, '#5b5566', { align: 'c' }); });
        K.text(g, 'BAY ' + (c + 1), q[0] + q[2] / 2, 22, K.INK, { align: 'c' }); }
      K.R(g, 30, 128, 146, 4, '#5b6470'); K.disc(g, 50, 136, 5, K.INK); K.disc(g, 156, 136, 5, K.INK);
      if (trim) { const df = sum(0) - sum(2); K.text(g, 'TRIM ' + (df > 0 ? 'LEFT +' + df : df < 0 ? 'RIGHT +' + -df : 'LEVEL'), 90, 148, Math.abs(df) > 2 ? '#8f1f1b' : '#2f7a2a', { align: 'c' }); } else K.text(g, 'HEAVY LOW. NOTHING ON GLASS.', 90, 148, '#5b5566', { align: 'c' });
    },
    down(x, y, S) { const r = S.r, c = [0, 1, 2].find(k => K.hit(crect(k), x, y)), b = r.seq[r.i]; if (c === undefined || !b) return; const col = r.cols[c]; if (col.length >= 3) { S.buzz(); E.cap('That bay is full.'); return; }
      if (!fits(col, b)) { r.err++; b.bad = 1; S.buzz(); E.cap(col[col.length - 1].w === 0 ? 'Abdi winces. That was on top of a FRAGILE.' : 'Heavier on lighter: the one underneath will not thank you.'); } else K.spark(S.parts, x, y, K.GOLD, 3);
      col.push(b); r.i++; if (r.i >= r.seq.length) { const sum = k => r.cols[k].reduce((a, q) => a + q.w, 0), off = trim && Math.abs(sum(0) - sum(2)) > 2; S.end(Math.max(.2, 1 - .2 * r.err - (off ? .2 : 0)), 90, 70); } },
    want(S) { const r = S.r, b = r.seq[r.i]; if (!b) return { ready: false }; let c = fits(r.cols[b.col], b) ? b.col : [0, 1, 2].find(k => fits(r.cols[k], b)); if (c === undefined) c = [0, 1, 2].find(k => r.cols[k].length < 3); if (c === undefined) return { ready: false }; const q = crect(c); return { type: 'tap', x: q[0] + 21, y: q[1] + 40, ready: true }; } });
}

/* ---------------------------------------------------------------- 5. the odd ones: walk it through the hall ---------------------------------------------------------------- */
const ODD = ['SKIS', 'A CELLO', 'A STROLLER', 'A SURFBOARD', 'GOLF CLUBS', 'A DOG CRATE', 'A BIKE BOX', 'A TUBA'];
function oddItem(g, k, x, y) {
  if (k === 0) { K.R(g, x - 4, y, 34, 2, '#d8342e'); K.R(g, x - 4, y + 4, 34, 2, '#d8342e'); K.R(g, x + 8, y - 1, 3, 8, K.INK); }
  else if (k === 1) { K.disc(g, x + 8, y + 4, 7, '#5a3a22'); K.disc(g, x + 8, y + 4, 5, '#8a5a3a'); K.R(g, x + 12, y + 2, 16, 4, '#5a3a22'); }
  else if (k === 2) { K.box(g, x + 2, y - 4, 18, 11, '#3b82d6'); K.disc(g, x + 5, y + 9, 2, K.INK); K.disc(g, x + 17, y + 9, 2, K.INK); K.R(g, x + 19, y - 8, 2, 8, K.INK); }
  else if (k === 3) { K.R(g, x - 4, y, 36, 6, '#f2c230'); K.R(g, x - 6, y + 2, 40, 2, '#f2c230'); K.R(g, x - 2, y + 2, 32, 1, '#e05a3a'); }
  else if (k === 4) { K.box(g, x + 2, y - 2, 20, 9, '#3fae5a'); K.R(g, x + 22, y - 3, 8, 1, '#b8bcc0'); K.R(g, x + 22, y + 1, 9, 1, '#b8bcc0'); K.R(g, x + 22, y + 5, 7, 1, '#b8bcc0'); }
  else if (k === 5) { K.box(g, x, y - 6, 24, 15, '#b8bcc0'); for (let i = 4; i < 22; i += 4) K.R(g, x + i, y - 5, 1, 13, '#5b5566'); K.R(g, x + 9, y - 1, 6, 4, '#c98f62'); K.R(g, x + 10, y, 1, 1, K.INK); K.R(g, x + 13, y, 1, 1, K.INK); }
  else if (k === 6) { K.box(g, x - 2, y - 8, 30, 18, '#c99a62'); K.text(g, 'BIKE', x + 5, y - 2, '#6a4028'); }
  else { K.disc(g, x + 8, y, 8, '#d8a848'); K.disc(g, x + 8, y, 5, '#8a6a1a'); K.R(g, x + 14, y + 2, 14, 4, '#d8a848'); }
}
function oddGame(E, ctx) {
  const kind = ctx.data && ctx.data.kind !== undefined ? ctx.data.kind : K.irnd(0, 7), LY = [30, 56, 82], speed = 62 + 40 * E.d;
  E.cap('You are carrying ' + ODD[kind].toLowerCase() + ' to the oversize desk. Tap a lane to step into it.');
  return shell(E, { n: 1, secs: 14, pause: 1,
    start() { return { lane: 1, y: LY[1], obs: [], next: .8, hits: 0, hurt: 0, k: 0 }; },
    tick(dt, S) { const r = S.r; r.y += (LY[r.lane] - r.y) * Math.min(1, dt * 14); r.hurt = Math.max(0, r.hurt - dt); r.next -= dt;
      if (r.next <= 0 && S.t > 1.6) { r.next = .75 + Math.random() * .5 - .25 * E.d; r.obs.push({ x: 190, lane: Math.random() < .55 ? r.lane : K.irnd(0, 2), k: r.k++ }); }
      for (const o of r.obs) { o.x -= speed * dt; if (!o.hit && o.x < 52 && o.x > 22 && o.lane === r.lane && Math.abs(r.y - LY[r.lane]) < 12) { o.hit = 1; r.hits++; r.hurt = .4; S.buzz(); E.cap(K.pick(['"Mind the ' + ODD[kind].replace('A ', '').toLowerCase() + '!"', 'Lena: "Around people. Not through them."', '"Excuse me! EXCUSE me."'])); } } r.obs = r.obs.filter(o => o.x > -24); },
    timeout(S) { const r = S.r; S.t = S.secs; S.end(K.clamp(1 - .3 * r.hits) - .001, 40, r.y); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#d9d4c8'); for (let l = 0; l < 3; l++) { K.R(g, 0, LY[l] - 12, 180, 24, l % 2 ? '#cfc9bb' : '#d6d0c2'); for (let x = -((S.e * speed) % 24); x < 180; x += 24) K.R(g, x, LY[l] + 12, 12, 1, '#b8b2a4'); }
      K.text(g, 'OVERSIZE DESK ' + Math.max(0, Math.ceil(S.t)) + ' S', 4, 6, K.INK); K.text(g, r.hits ? 'BUMPS ' + r.hits : 'CLEAN SO FAR', 176, 6, r.hits ? '#8f1f1b' : '#2f7a2a', { align: 'r' });
      for (const o of r.obs) { const y = LY[o.lane]; if (o.k % 3 === 0) { K.box(g, o.x, y - 6, 18, 12, '#8a8f99'); K.disc(g, o.x + 4, y + 8, 2, K.INK); K.disc(g, o.x + 14, y + 8, 2, K.INK); bag(g, 'SUITCASE', HUEK[o.k % 6], o.x + 2, y - 14, 1); } else if (o.k % 3 === 1) man(g, o.x + 4, y - 9, o.k, 2); else { man(g, o.x, y - 9, o.k, 2); man(g, o.x + 12, y - 3, o.k + 1, 1); } }
      const px = 26, py = Math.round(r.y); if (r.hurt <= 0 || Math.floor(r.hurt * 20) % 2) { man(g, px, py - 10, 2, 2, true); oddItem(g, kind, px + 6, py - 4); }
    },
    down(x, y, S) { const l = y < 43 ? 0 : y < 69 ? 1 : 2; S.r.lane = l; },
    want(S) { const r = S.r, clear = l => Math.min(999, ...r.obs.filter(o => o.lane === l && o.x > 14).map(o => o.x - 40)); if (clear(r.lane) > 46) return { ready: false }; const best = [0, 1, 2].sort((a, b) => clear(b) - clear(a) || Math.abs(a - r.lane) - Math.abs(b - r.lane))[0]; if (best === r.lane) return { ready: false }; return { type: 'tap', x: 100, y: LY[best], ready: true }; } });
}

/* ---------------------------------------------------------------- 6. the ramp plan: one tug, every flight on time ---------------------------------------------------------------- */
function rampGame(E, ctx) {
  const n = ctx.level >= 4 ? 4 : 3, base = 19 * 60 + K.irnd(2, 9) * 5, OVER = [112, 141, 64, 16], rrect = i => [4, 18 + i * 30, 172, 27];
  const idx = [...Array(n).keys()], perms = []; (function pm(a, rest) { if (!rest.length) return perms.push(a); rest.forEach((k, i) => pm(a.concat(k), rest.slice(0, i).concat(rest.slice(i + 1)))); })([], idx);
  function arrive(carts, ord) { let t = 0; const out = {}; for (const k of ord) { out[k] = t + carts[k].run / 2; t += carts[k].run; } return out; }
  function gen() { for (let t = 0; t < 60; t++) { const fl = K.sample(FLIGHTS, n), carts = fl.map((f, i) => ({ f: f[0], stand: K.irnd(1, 9), run: 2 * K.irnd(2, 6), hot: false })), pi = K.shuffle(idx), a = arrive(carts, pi); carts.forEach((c, i) => { c.close = Math.ceil(a[i]) + K.irnd(0, 2); }); carts[pi[0]].hot = true;
      const good = perms.filter(p => { const q = arrive(carts, p); return p.every(k => q[k] <= carts[k].close); }); if (good.length <= perms.length / 3 || t > 50) return { carts, good: good.length ? good : [pi] }; } return null; }
  E.cap('One tug. Tap the carts in the order you will run them out. Every cart must reach its stand before its flight closes.');
  return shell(E, { n: 1, secs: 44, pause: 1.2,
    start() { return Object.assign(gen(), { ord: [], err: 0 }); },
    draw(g, S) {
      const r = S.r, a = arrive(r.carts, r.ord); K.text(g, 'NOW ' + hhmm(base) + '   A RUN = OUT AND BACK', 4, 7, K.INK);
      r.carts.forEach((c, i) => { const q = rrect(i), k = r.ord.indexOf(i), late = k >= 0 && a[i] > c.close; K.btn(g, q, null, { col: k < 0 ? '#fff4dc' : late ? '#f8b0a8' : '#d8f0c8' }); K.box(g, q[0] + 3, q[1] + 3, 26, 14, '#5b6470'); K.disc(g, q[0] + 9, q[1] + 18, 3, K.INK); K.disc(g, q[0] + 23, q[1] + 18, 3, K.INK); bag(g, KINDS[i % 4], HUEK[(i * 2) % 6], q[0] + 9, q[1] - 4, 1);
        K.text(g, c.f + '  STAND ' + c.stand + (c.hot ? '  HOT XFER' : ''), q[0] + 34, q[1] + 3, c.hot ? '#8f1f1b' : K.INK); K.text(g, 'RUN ' + c.run + ' MIN   CLOSES ' + hhmm(base + c.close), q[0] + 34, q[1] + 11, K.INK);
        K.text(g, k < 0 ? 'NOT SENT YET' : (k + 1) + ': THERE ' + hhmm(base + Math.ceil(a[i])) + (late ? '  LATE!' : '  OK'), q[0] + 34, q[1] + 19, k < 0 ? '#8a8272' : late ? '#8f1f1b' : '#2f7a2a'); });
      K.btn(g, OVER, 'START OVER', { dim: !r.ord.length }); K.text(g, r.err ? 'TRIES ' + (r.err + 1) : 'HALF A RUN TO GET THERE', 4, 146, '#5b5566');
    },
    down(x, y, S) { const r = S.r; if (K.hit(OVER, x, y, 1)) { if (r.ord.length) { r.ord = []; r.err++; } return; } const i = r.carts.findIndex((_, k) => K.hit(rrect(k), x, y)); if (i < 0 || r.ord.includes(i)) return; r.ord.push(i); const a = arrive(r.carts, r.ord);
      if (a[i] > r.carts[i].close) { S.buzz(); E.cap('That one misses its flight. Start over and send it sooner.'); return; } K.spark(S.parts, x, y, K.GOLD, 3); if (r.ord.length === n) S.end(Math.max(.4, 1 - .2 * r.err), 90, 70); },
    want(S) { const r = S.r, p = r.good.find(q => r.ord.every((k, i) => q[i] === k)); if (!p) return { type: 'tap', x: OVER[0] + 32, y: OVER[1] + 8, ready: true }; const q = rrect(p[r.ord.length]); return { type: 'tap', x: q[0] + 86, y: q[1] + 13, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. the misrouted bag: find where it went wrong ---------------------------------------------------------------- */
const TR_SAY = ['MY BAG IS NOT ON THE BELT. IT IS NOT ANYWHERE.', 'I WATCHED EVERY BAG COME OFF. NOT MINE.', 'IT HAS MY SUIT IN IT. THE WEDDING IS AT FOUR.', 'THE SCREEN SAYS DELIVERED. DELIVERED WHERE?', 'I FLEW HERE. MY BAG, IT SEEMS, DID NOT.', 'YOU PEOPLE LOST IT IN NINETEEN NINETY TOO.', 'IT IS A SMALL BAG. HOW FAR CAN IT GET?', 'PLEASE. IT HAS THE DOG\'S MEDICINE IN IT.'];
function traceGame(E, ctx) {
  const rrect = k => [4, 68 + k * 17, 172, 15]; let lastE = -1;
  E.cap('Lena: "Read the tag, then read the log." Tap the FIRST line that is wrong: everything after it only follows the mistake.');
  return shell(E, { n: 3, secs: 15 - 3.5 * E.d,
    start() { const [a, b] = K.sample(FLIGHTS, 2), sa = K.irnd(1, 4), sb = K.irnd(5, 9); let e = K.irnd(0, 3); if (e === lastE) e = (e + 1) % 4; lastE = e; const tagNo = K.irnd(1000, 9999);
      const rows = ['CHECK-IN: TAG ' + a[0] + ' ' + (e === 0 ? b[1] : a[1]), 'CURTAIN: TO CART ' + (e === 1 || e === 0 ? b[0] : a[0]), 'TUG: CART ' + (e <= 1 ? b[0] : a[0]) + ' TO STAND ' + (e <= 2 ? sb : sa), 'LOADED: HOLD OF ' + (e <= 3 ? b[0] : a[0])];
      return { a, b, sa, sb, rows, ans: e, tagNo, text: K.pick(TR_SAY), seed: K.irnd(1, 9000), pick: -1 }; },
    draw(g, S) {
      const r = S.r; say(g, r.seed, S.wait > 0 && S.ok ? 0 : -1, r.text, 4, 5, 172);
      K.card(g, 4, 28, 84, 36); K.R(g, 5, 29, 82, 8, '#f2c230'); K.text(g, 'THEIR STUB', 8, 31, K.INK); K.text(g, 'FLIGHT ' + r.a[0], 8, 42, K.INK); K.text(g, 'TO ' + r.a[1] + '  NO ' + r.tagNo, 8, 51, K.INK);
      K.card(g, 92, 28, 84, 36, '#eaf6fb'); K.R(g, 93, 29, 82, 8, '#3b82d6'); K.text(g, 'STANDS TODAY', 96, 31, '#ffffff'); K.text(g, r.a[0] + ' ' + r.a[1] + ': ' + r.sa, 96, 42, K.INK); K.text(g, r.b[0] + ' ' + r.b[1] + ': ' + r.sb, 96, 51, K.INK);
      r.rows.forEach((t, k) => { const q = rrect(k); K.R(g, q[0], q[1], q[2], q[3], '#24212c'); K.text(g, (k + 1) + ' ' + t, q[0] + 4, q[1] + 5, '#8fe08a'); if (S.wait > 0 && k === r.ans) frame(g, q, K.GOOD); else if (S.wait > 0 && k === r.pick) frame(g, q, K.BAD); });
      K.text(g, 'TAP THE FIRST LINE THAT IS WRONG', 90, 144, K.INK, { align: 'c' });
    },
    down(x, y, S) { const k = S.r.rows.findIndex((_, i) => K.hit(rrect(i), x, y)); if (k < 0) return; S.r.pick = k; S.end(k === S.r.ans ? 1 : 0, x, y); },
    want(S) { const q = rrect(S.r.ans); return { type: 'tap', x: q[0] + 86, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: 'baggage_handler',
  tiers: [
    { name: 'Ramp Hand', does: 'Lift bags off the cart with your legs, sort them at the curtain by the tag, match the last bag to its owner', tease: [
      { who: 'lena', text: 'Orange tags are transfers. I take those. You will, when you stop reading the bag.' }, { who: 'abdi', text: 'Packing the outbound hold is a puzzle. Heavy low, glass on top. They let me do it now.' },
      { who: 'lena', text: 'Somebody has to carry the cello. It is never the new one. Next grade.' }, { who: 'winston', text: 'One day a bag will go to the wrong city, and someone will have to find out why. Not you. Not yet.' }] },
    { name: 'Baggage Handler', welcome: { by: "lena", text: "Baggage Handler. You pack the hold now, and you walk the oversize. Heavy low. I will show you once." }, does: 'RUSH transfer tags at the curtain, packing the outbound hold, walking the oversize through the hall', tease: [
      { who: 'lena', text: 'One tug, four carts, four flights. I decide who goes first. Watch the clock when I do.' }, { who: 'winston', text: 'A misrouted bag leaves a trail. A Belt Lead reads it. I only keep the ledger.' },
      { who: 'abdi', text: 'Lena checks the trim on every hold. Left and right. I asked why. She said "physics".' }] },
    { name: 'Belt Lead', welcome: { by: "winston", text: "Belt Lead. The ramp plan and the misrouted bags are yours. Read the stub, then the log. I will sit with you." }, does: 'The ramp plan (which cart runs first), trim on the hold, a fourth flight at the curtain, tracing a misrouted bag' }],
  tasks: [
    { id: 'load_hold', name: 'Pack the Outbound Hold', station: 'bag_cart', minutes: 5, anim: 'lift', bonus: 1.25, tier: 2 },
    { id: 'ramp_plan', name: 'Plan the Tug Runs', station: 'bag_cart', minutes: 4, anim: 'read', bonus: 1.5, tier: 3 },
    { id: 'trace_bag', name: 'Trace a Misrouted Bag', station: 'lost_found', minutes: 4, anim: 'read', bonus: 1.5, tier: 3 }],
  firstDay: { by: "lena", hello: "First day. Gloves on. Abdi shows you the belt, Mr. Gale the shelf. I show you how to lift. Read the tag, not the bag.",
    phases: { open: "Gloves on. Lift a few before the first flight is in.", build: "Afternoon arrivals. Tags at the curtain. Read every one.", rush: "The evening bank. Three flights at once. Keep reading tags.", lull: "Crossword time. Lost and found, and the odd sizes.", close: "Last bag. Then the belt stops and so do we." }, bye: "Every bag flew with its owner. Good day." },
  games: {
    lift: { teach: { by: "lena", lines: ["Hold to lift. The bar climbs.", "Let go inside the gold band for this weight.", "Heavy bags want a higher band. Legs, not back."] }, title: 'Off the Cart', hint: 'Hold to lift. Let go when the bar is inside the gold band.', tier: 1, make: liftGame, verdicts: ['Your poor back', 'They came off', 'Good knees', 'Lena said nothing. High praise.'] },
    belt: { teach: { by: "abdi", lines: ["One bag on the belt has a frame. Read its tag.", "Tap the cart with that flight number.", "Miss it and it goes round again. Lena hears."] }, title: 'At the Curtain', hint: 'Read the tag on the framed bag. Tap its flight cart before it goes round.', tier: 1, make: beltGame },
    lost: { teach: { by: "winston", lines: ["They describe a bag: kind, color, and a mark.", "All three must match. Two is not enough.", "Tap that bag on the shelf."] }, title: 'Lost and Found', hint: 'Tap the bag they describe: kind, color and the mark on it.', tier: 1, make: lostGame },
    stack: { teach: { by: "lena", lines: ["Tap a bay to put the next bag there.", "Heavy ones low. Nothing ever on a FRAGILE.", "A full bay will not take another."] }, title: 'Pack the Hold', hint: 'Tap a bay for the next bag. Heavy low, nothing on a fragile.', tier: 2, tall: true, make: stackGame },
    odd: { teach: { by: "abdi", lines: ["You are carrying something long. People are walking.", "Tap a lane to step into it.", "Do not clip anybody. Slow is fine."] }, title: 'Walk the Oversize', hint: 'Tap a lane to step into it. Do not clip anybody.', tier: 2, make: oddGame },
    ramp: { teach: { by: "lena", lines: ["One tug, several carts, each with a closing time.", "Tap the carts in the order you will run them.", "Soonest closing first, or somebody is late."] }, title: 'The Ramp Plan', hint: 'Tap the carts in the order to run them. Nothing may be late.', tier: 3, tall: true, make: rampGame, verdicts: ['A flight left without bags', 'It worked, on the third try', 'Every cart on time', 'Lena would have done the same'] },
    trace: { teach: { by: "winston", lines: ["The stub says where the bag should have gone.", "Read the scan log from the top.", "Tap the FIRST line that is wrong. The rest only follow."] }, title: 'The Misrouted Bag', hint: 'Compare the stub with the scan log. Tap the first wrong line.', tier: 3, tall: true, make: traceGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const cart = title => ({ title, steps: [s('unload_cart', { game: 'lift', carry: 'box' }), s('sort_belt', { any: 1, game: 'belt' })] });
    const claim = (title, name) => ({ title, custAt: { tag: 'lost_found' }, steps: [s('last_bag', { game: 'lost', name: name || 'Find Their Bag' })] });
    const odd = { id: 'odd', tier: 2, every: [45, 65], first: 12, make: () => { const kind = K.irnd(0, 7); return { title: 'Oversize: ' + ODD[kind].toLowerCase(), steps: [s('oversize', { game: 'odd', data: { kind }, name: 'Walk ' + ODD[kind][0] + ODD[kind].slice(1).toLowerCase() + ' to the Desk' })] }; } };
    const walk = { id: 'walk', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1); return n % 3 === 0 ? { title: 'Between flights', steps: [s('sort_belt', { any: 1, name: 'Walk the Belt' })] } : n % 3 === 1 ? { title: 'Stragglers on the belt', steps: [s('sort_belt', { any: 1, game: 'belt', name: 'Sort the Stragglers' })] } : { title: 'A bag nobody has claimed', steps: [s('last_bag', { game: 'lost', name: 'Match It for Mr. Gale' })] }; } };
    return [
      { id: 'open', name: 'Gloves on', share: .12, say: 'Lena: "Read the tag, not the bag. Wheels down, handles in."', must: [{ id: 'first', make: () => cart('The first cart from the ramp') }] },
      { id: 'build', name: 'Afternoon arrivals', share: .22, say: 'Abdi: "Two more on approach. I can tell them by the sound now."', stream: [
        { id: 'cart', every: [26, 36], first: 2, make: () => cart(K.pick(['A cart from the ramp', 'The Northgate flight is down', 'Abdi brings a full cart'])) }, { id: 'claim', every: [40, 60], first: 15, patience: 170, make: () => claim('Somebody cannot find their bag') }, odd, walk] },
      { id: 'rush', name: 'The evening bank', share: .3, say: 'Lena: "Three flights down at once. Eat something now. The belt will not wait."', stream: [
        { id: 'cart', every: [14, 20], first: 0, max: 2, make: () => cart(K.pick(['Carts back to back', 'Two flights on one belt', 'The belt is filling up'])) },
        { id: 'hold', tier: 2, every: [40, 55], first: 10, make: () => ({ title: 'An outbound cart to pack', steps: [s('load_hold', { game: 'stack' })] }) },
        { id: 'ramp', tier: 3, every: [55, 75], first: 22, make: () => ({ title: 'Three carts, one tug', steps: [s('ramp_plan', { game: 'ramp' })] }) }, walk] },
      { id: 'lull', name: 'Crossword time', share: .18, say: 'Lena: "Fourteen across. Goes round and comes back. Eight letters."', stream: [
        { id: 'claim', every: [18, 28], first: 2, patience: 190, make: () => claim('One bag left going round', 'Take the Last Bag to Mr. Gale') }, Object.assign({}, odd, { every: [35, 50], first: 8 }),
        { id: 'trace', tier: 3, every: [45, 60], first: 5, patience: 220, make: () => ({ title: 'A bag went to the wrong city', custAt: { tag: 'lost_found' }, steps: [s('trace_bag', { game: 'trace' })] }) },
        { id: 'cart', every: [45, 60], first: 20, make: () => cart('A late cart') }, walk] },
      { id: 'close', name: 'Last bag', share: .18, say: 'Mr. Gale: "Nothing is lost, only early. Bring me whatever is still going round."', must: [
        { id: 'last_cart', make: () => cart('The last cart of the night') },
        { id: 'plan', tier: 3, make: () => ({ title: 'The first runs of the morning', steps: [s('ramp_plan', { game: 'ramp', name: 'Leave the Morning Plan' })] }) },
        { id: 'gale', make: () => claim('The last bag', 'The Last Bag, to Mr. Gale') }], stream: [walk] }];
  },
  goals: [
    { id: 'belt', text: 'None on the wrong belt: 2 stars every time', bonus: 5, test: q => q.count('belt') > 0 && q.min('belt') >= .55 },
    { id: 'legs', text: 'Lift with your legs all shift', bonus: 3, test: q => q.count('lift') > 0 && q.avg('lift') >= .8 },
    { id: 'gale', text: 'Every claim matched for Mr. Gale', bonus: 4, test: q => q.count('lost') > 0 && q.avg('lost') >= .85 },
    { id: 'nocold', text: 'Nobody gives up at the counter', bonus: 3, test: q => q.missed === 0 && q.tasks >= 4 },
    { id: 'lists', text: 'First cart and last bag both done', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'hold', tier: 2, text: 'A hold packed without one mistake', bonus: 4, test: q => q.count('stack') > 0 && q.best('stack') >= .95 },
    { id: 'ramp', tier: 3, text: 'Every cart makes its flight, first try', bonus: 5, test: q => q.count('ramp') > 0 && q.min('ramp') >= .85 }],
  pace: 4,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  lift: ["Lena: \"Knees, not back. You will last here.\"", "Lena: \"Slow down and lift it right. The cart can wait.\""],
  belt: ["Every bag on the right belt. The hall never knew you were here.", "Abdi: \"Some of those are going on holiday without their owners.\""],
  lost: ["The right bag to the right hands.", "Gale: \"That was not their bag. Check the tag first.\""],
  stack: ["Lena: \"Tight as a drum. Nothing moves in that hold.\"", "Lena: \"It will shift on take-off. Heavy low, soft on top.\""],
  odd: ["The awkward ones walked round without a scratch.", "Something long met something hard. Gale winces."],
  ramp: ["Lena: \"Right order. The first off went in last.\"", "Lena: \"They will be unloading that twice.\""],
  trace: ["Gale: \"That is where it went wrong. Good eyes.\"", "Gale: \"Not that line. Follow the flight number.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
