// reporter.js — the REPORTER as its own little game (docs/JOBS_OVERHAUL.md). Worker C, round 3.
//
// DESIGN. The fantasy: the Maple Bay Gazette. One story a day, a red pencil behind Max's ear, and five o'clock coming whether you are ready or not. The story is
// the unit and the whole shift is its deadline: take the slip in the morning, go and stand in the place, write in the afternoon, file by five. Core loop: the
// interview (ask the open question, not the "any comment?"; then hold your pencil down only while they say the sentence worth quoting, and ask them to spell
// their name), the photograph (drag the crop so that the person sits on a third and the thumb stays out) and the headline (word tiles into a column that is
// only so many characters wide: a person and a verb, no "very", and it has to fit). Tier 2 (Staff reporter) adds the morgue (two sources against your draft:
// the card and the cutting can be trusted, the neighbor is the trap) and the writing itself (drag the paragraphs into order: what happened, the quote, the
// detail, the old background last). Tier 3 (Senior reporter) is responsibility: cut the story to the hole without cutting the lede or the quote (start with the
// sentence you love) and lay out the front page: decide what leads. The set piece people remember: going out on the story, notebook in hand.
import { K } from '../_jobkit.js';
import { rounds, tick, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const V = (role, q, quote, name) => ({ role, q, quote, name });
const STORIES = [
  { slug: 'the pigeon count', place: 'THE CITY HALL STEPS', v: [V('THE PIGEON LADY', 'WHAT HAVE THE PIGEONS SEEN?', 'FORTY ONE TODAY. THE MAYOR IS LATE.', 'BIRDIE MAE'), V('A CLERK ON HER BREAK', 'HOW LONG HAS SHE COUNTED?', 'EVERY NOON SINCE THE FLOOD YEAR.', 'GEOFFREY')], lede: 'BIRDIE COUNTS 41 PIGEONS AT NOON', detail: 'SHE HAS A NAME FOR EVERY BIRD', back: 'THE STEPS WERE LAID IN 1911', head: ['BIRDIE', 'COUNTS', 'PIGEONS', 'AT NOON'] },
  { slug: 'a crosswalk', place: 'MAIN AND THIRD', v: [V('A MOTHER WITH A STROLLER', 'WHAT HAPPENS HERE AT TEN TO THREE?', 'SIXTY CHILDREN CROSS. NO CAR STOPS.', 'KATHARINE'), V('THE CROSSING GUARD', 'HOW DO THEY GET ACROSS?', 'WE HOLD HANDS AND WE RUN.', 'ALISTAIR')], lede: 'SIXTY CHILDREN CROSS WITH NO SIGNAL', detail: 'THE BELL RINGS AT TEN TO THREE', back: 'A SIGNAL WAS PROMISED IN 2019', head: ['MOTHERS', 'WANT', 'A SIGNAL', 'ON THIRD'] },
  { slug: 'the last ice machine', place: 'THE BAY FISH HALL', v: [V('THE ENGINEER', 'WHAT IS WRONG WITH THE MACHINE?', 'ONE GEAR. NOBODY MAKES IT NOW.', 'STEPHEN'), V('A FISH PORTER', 'HOW MUCH ICE DO YOU USE A DAY?', 'TWO TONS, BEFORE THE BOATS COME IN.', 'ISOBEL')], lede: 'THE LAST ICE MACHINE NEEDS ONE GEAR', detail: 'HE HAS DRAWN THE PART TWICE', back: 'IT CAME BY BARGE IN 1958', head: ['ENGINEER', 'DRAWS', 'MISSING', 'ICE GEAR'] },
  { slug: 'the library on Saturdays', place: 'THE PUBLIC LIBRARY', v: [V('A MAN WITH A NOTEBOOK', 'WHAT ARE YOU READING NOW?', 'THE TIDE TABLES. THEN A WESTERN.', 'TEODOR'), V('THE LIBRARIAN', 'HOW DID IT START?', 'HE ASKED FOR THE BIG PRINT SHELF.', 'INES')], lede: 'AT 79, AN ENGINEER LEARNS TO READ', detail: 'HE COMES EVERY MORNING AT TEN', back: 'SATURDAY HOURS ARE ON THE AGENDA', head: ['ENGINEER, 79,', 'LEARNS', 'TO READ', 'AT LAST'] },
  { slug: 'the Arena', place: 'THE ARENA', v: [V('THE KID WHO SWEEPS THE ICE', 'WHAT WAS THE BEST GAME YOU SAW?', 'NINETEEN SAVES. I SWEPT UP AFTER.', 'MARGARET'), V('THE ICE TRUCK DRIVER', 'HOW LONG HAS SHE WORKED HERE?', 'THREE WINTERS. SHE KNOWS THE ICE.', 'GEOFFREY')], lede: 'THE ICE SWEEPER KNOWS EVERY SCORE', detail: 'SHE KEEPS THEM IN A SCHOOL JOTTER', back: 'THE ARENA OPENED IN 1974', head: ['SWEEPER', 'KNOWS', 'EVERY', 'SCORE'] },
  { slug: 'the Lighthouse Fund', place: 'GULL POINT LIGHT', v: [V('THE KEEPER', 'WHAT DOES THE LIGHT COST A NIGHT?', 'FOUR DOLLARS AND MY SLEEP.', 'SILAS'), V('A NIGHT FERRY HAND', 'WHO WOULD MISS IT?', 'THE NIGHT FERRY STEERS BY IT.', 'ISOBEL')], lede: 'THE LIGHT COSTS FOUR DOLLARS A NIGHT', detail: 'THE FUND IS SHORT BY HALF', back: 'THE LENS WAS FIRST LIT IN 1887', head: ['KEEPER', 'COUNTS', 'COST OF', 'THE LIGHT'] },
  { slug: 'the ferry captain', place: 'THE FERRY DOCK', v: [V('THE CAPTAIN', 'WHAT WILL YOU MISS?', 'THE SIX FORTY TWO. AND THE GULLS.', 'ELIAS'), V('A DECKHAND', 'HOW MANY CROSSINGS WAS IT?', 'FORTY YEARS. HE STOPPED COUNTING.', 'STEPHEN')], lede: 'FERRY CAPTAIN RETIRES AFTER 40 YEARS', detail: 'HIS LAST CROSSING IS ON FRIDAY', back: 'HE JOINED AS A DECKHAND IN 1986', head: ['CAPTAIN', 'RETIRES', 'AFTER', '40 YEARS'] },
  { slug: 'the mitten string', place: 'MAPLEWOOD SCHOOL', v: [V('THE CARETAKER', 'WHERE DO THE MITTENS GO?', 'ON A STRING. FOURTEEN THIS YEAR.', 'BAO'), V('A SECOND GRADER', 'WHO COMES TO CLAIM THEM?', 'NOBODY. THEY JUST BUY NEW ONES.', 'JUNIPER')], lede: '14 LOST MITTENS HANG ON A STRING', detail: 'THE STRING CROSSES HIS OFFICE', back: 'LAST YEAR THE COUNT WAS NINE', head: ['CARETAKER', 'STRINGS UP', '14 LOST', 'MITTENS'] }];
const DUDQ = ['ANY COMMENT?', 'IS IT TRUE?', 'CAN I QUOTE YOU ON ANYTHING?', 'LOVELY DAY, IS IT NOT?', 'THOUGHTS?', 'SO IT IS BAD, THEN?', 'YOU MUST BE UPSET?', 'YES OR NO?'];
const DUDA = ['NO COMMENT.', 'YES.', 'I SUPPOSE SO.', 'IT IS, RATHER.', 'NOT REALLY.', 'IF YOU SAY SO.'];
const PRE = ['WELL NOW', 'LET ME THINK', 'OH, YOU KNOW', 'AS I ALWAYS SAY', 'HM. WELL', 'FUNNY YOU ASK'], POST = ['BUT THERE IT IS', 'ANYWAY', 'SO THERE YOU ARE', 'IF YOU SEE WHAT I MEAN', 'AND THAT IS THAT', 'MIND HOW YOU GO'];
const JUNK = ['VERY', 'REALLY', 'SHOCK', 'AMAZING', 'OFFICIALS SAY', 'A LOOK AT', 'LOCAL', 'INCREDIBLE'];
const NAMEP = [['KATHARINE', 'KATHERINE'], ['STEPHEN', 'STEVEN'], ['ISOBEL', 'ISABEL'], ['GEOFFREY', 'JEFFREY'], ['ALISTAIR', 'ALASTAIR'], ['MARGARET', 'MARGRET'], ['TEODOR', 'THEODORE'], ['ELIAS', 'ELIAH']];
const HEAR = ['A NEIGHBOR SAID', 'THE PRESS RELEASE', 'A MAN IN THE CAFE', 'SOMEBODY ONLINE'], SURE = ['EDWINA\'S CARD', 'THE MORGUE CUTTING', 'THE PARISH REGISTER', 'HER OWN LETTER'];
const PAGE = ['CROSSWALK VOTE', 'FERRY CAPTAIN', 'ICE MACHINE', 'PIGEON COUNT', 'LIGHT FUND', 'MITTEN STRING', 'ARENA SWEEPER', 'LIBRARY HOURS', 'FOG ON DOCK ST', 'PLUM CAKE PRIZE'];
const story = ctx => STORIES[ctx.data && ctx.data.story >= 0 ? ctx.data.story % STORIES.length : K.irnd(0, STORIES.length - 1)];
const flow = (words, x0, y0, maxW, lh) => { let x = x0, y = y0; return words.map(w => { const wd = K.textW(w); if (x + wd > x0 + maxW) { x = x0; y += lh; } const p = { w, x, y, wd }; x += wd + 4; return p; }); };

/* ---------- 1. the interview: the open question, the quote, the name ---------- */
function interview(E, ctx) {
  const st = story(ctx), seed = K.irnd(1, 4000), wi = K.lerp(.44, .31, E.d), QB = k => [4, 30 + k * 19, 172, 17], PEN = [44, 92, 92, 15];
  E.cap('Ask the question that cannot be answered with yes or no.');
  return rounds(E, { n: 2, time: 24, steady: true, by: 8, pause: 1.1,
    make(i) { const v = st.v[i], opts = K.shuffle([v.q, ...K.sample(DUDQ, 2)]); return { v, opts, ans: opts.indexOf(v.q), step: 0, W: null, hold: false, held: [], wrote: [], t0: 0, spell: false, dud: '', face: seed + i * 59 }; },
    start(r, S) { const pre = K.pick(PRE).split(' '), q = r.v.quote.split(' '), post = K.pick(POST).split(' '); r.q0 = pre.length; r.q1 = pre.length + q.length; r.W = flow([...pre, ...q, ...post], 8, 30, 164, 8); r.t0 = S.age + .9; r.held = r.W.map(() => 0); r.step = 1; E.cap('Hold the pencil down only while they say the part worth quoting. Lift it for the waffle.'); },
    cur: (r, S) => (r.step === 1 ? Math.floor((S.age - r.t0) / wi) : -1),
    update(r, dt, S) {
      if (r.step === 9 && S.age > r.t0) S.end(.15, 'MAX: "THAT IS NOT A QUOTE."');
      if (r.step === 1) { const c = this.cur(r, S); if (c >= 0 && c < r.W.length && r.hold) r.held[c] += dt; r.wrote = r.W.map((w, k) => k < c && r.held[k] > wi * .5); if (c >= r.W.length) { r.step = 2; r.t0 = S.age; r.hold = false; E.cap('One more thing before they go...'); } }
      else if (r.step === 2 && S.age - r.t0 > 3) this.finish(r, S);
    },
    finish(r, S) { const n = r.q1 - r.q0; let got = 0, waste = 0; r.wrote.forEach((w, k) => { if (w) { if (k >= r.q0 && k < r.q1) got++; else waste++; } }); const q = K.clamp(got / n - .5 * waste / n) * (r.spell ? 1 : .8); S.end(q, q >= .85 ? K.pick(['A QUOTE, AND THE NAME SPELLED', 'THAT WILL RUN', 'WORD FOR WORD']) : !r.spell && got >= n - 1 ? 'MAX: "AND HOW IS THAT SPELLED?"' : got < n - 1 ? 'HALF A QUOTE IS NO QUOTE' : 'TOO MUCH WAFFLE IN THE NOTEBOOK'); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#cfd8dc'); K.face(g, 5, 11, r.face, r.step === 9 ? -1 : r.spell ? 1 : 0); T(g, r.v.role, 21, 12, '#3a6a7a'); T(g, 'AT ' + st.place, 21, 19, '#7a8a90');
      if (r.step === 0) { r.opts.forEach((o, k) => K.btn(g, QB(k), o)); T(g, 'WHAT DO YOU ASK?', 90, 92, INK, { align: 'c' }); return; }
      if (r.step === 9) { K.bubble(g, 8, 32, 100, [r.dud], { tail: false }); T(g, '...AND THEY WALK ON.', 90, 60, '#7a8a90', { align: 'c' }); return; }
      const c = this.cur(r, S); box(g, 4, 27, 172, 28, '#fff'); r.W.forEach((w, k) => { if (k === c) R(g, w.x - 1, w.y - 1, w.wd + 2, 7, '#ffe9a8'); T(g, w.w, w.x, w.y, k < c ? '#9a8f80' : k === c ? INK : '#5b6a7a'); });
      K.card(g, 4, 58, 172, 31, '#fff8d8'); for (let y = 66; y < 88; y += 7) R(g, 6, y, 168, 1, '#d8d0a8'); const wr = flow(r.W.filter((w, k) => r.wrote[k] || (k === c && r.hold)).map(w => w.w), 8, 61, 164, 7); wr.slice(-18).forEach(w => T(g, w.w, w.x, w.y, '#3b4a9a'));
      if (r.spell) T(g, 'NAME: ' + r.v.name, 172, 82, '#b8452f', { align: 'r' });
      if (r.step === 1) K.btn(g, PEN, r.hold ? 'WRITING...' : 'HOLD TO WRITE', { on: r.hold, col: '#ffd84a' }); else K.btn(g, PEN, r.spell ? 'THANK YOU' : 'SPELL YOUR NAME?', { col: r.spell ? '#bfe8b0' : '#ffd84a' });
    },
    down(r, x, y, S) {
      if (r.step === 0) { const k = [0, 1, 2].find(i => K.hit(QB(i), x, y)); if (k === undefined) return; if (k === r.ans) { S.spark(x, y, true); this.start(r, S); } else { S.spark(x, y, false); r.step = 9; r.dud = K.pick(DUDA); r.t0 = S.age + 1.3; } return; }
      if (r.step === 1) { r.hold = true; return; } if (r.step === 2 && K.hit(PEN, x, y, 4) && !r.spell) { r.spell = true; S.spark(x, y, true); r.t0 = S.age - 2.2; }
    },
    up(r) { r.hold = false; },
    want(r, S) {
      if (r.step === 0) return { type: 'tap', x: 90, y: QB(r.ans)[1] + 8, ready: true }; if (r.step === 2) return { type: 'tap', x: 90, y: PEN[1] + 7, ready: !r.spell && !r.hold };
      if (r.step !== 1) return { ready: false }; const t = (S.age - r.t0) / wi, c = Math.floor(t + .12), inQ = c >= r.q0 && c < r.q1 && t > -.3; return r.hold ? { type: 'hold', x: 90, y: 99, ready: true, release: !inQ } : { type: 'hold', x: 90, y: 99, ready: inQ, release: false };
    },
  });
}

/* ---------- 2. the photograph: crop it ---------- */
function crop(E, ctx) {
  const FW = 64, FH = 48, PX = 6, PY = 12, PW = 168, PH = 72, GO = [128, 88, 48, 18], seed = K.irnd(1, 4000), kinds = K.shuffle(['THUMB', 'LAMP POST', 'PHOTOBOMB', 'A VAN']);
  E.cap('Drag the frame. The person belongs on one of the thin lines. Keep the clutter out. Then Crop.');
  return rounds(E, { n: 2, time: 14, by: 96,
    make(i) { const sx = K.irnd(48, 132), kind = kinds[i], left = sx > 90, dx = kind === 'THUMB' ? (left ? PX + 10 : PX + PW - 10) : left ? K.irnd(16, sx - 40) : K.irnd(sx + 40, 164); return { sx, sy: 44, kind, dx, fx: K.clamp(sx > 90 ? 20 : 96, PX, PX + PW - FW), fy: 22, drag: null, face: seed + i * 83, sky: i }; },
    judge(r) { const subIn = r.sx - 7 >= r.fx && r.sx + 7 <= r.fx + FW && r.sy - 10 >= r.fy && r.sy + 22 <= r.fy + FH, w = r.kind === 'THUMB' ? 14 : r.kind === 'A VAN' ? 16 : 7, out = r.dx + w < r.fx || r.dx - w > r.fx + FW, d = Math.min(Math.abs(r.sx - (r.fx + FW / 3)), Math.abs(r.sx - (r.fx + FW * 2 / 3))); return [subIn, out, d]; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#2a2733'); R(g, PX, PY, PW, PH, ['#a8dcf0', '#f2c8a0'][r.sky]); for (let k = 0; k < 7; k++) R(g, PX + k * 25, PY + 22 + (k * 7) % 12, 22, 40, k % 2 ? '#8a9aa8' : '#7a8a98'); R(g, PX, PY + 56, PW, 16, '#8a8f99');
      R(g, r.sx - 6, r.sy + 6, 12, 18, '#3b4a7a'); K.face(g, r.sx - 6, r.sy - 6, r.face, 1);
      if (r.kind === 'THUMB') { K.disc(g, r.dx, PY + 4, 14, '#f1c7a5'); K.disc(g, r.dx, PY + 2, 9, '#ffe0d0'); } else if (r.kind === 'LAMP POST') { R(g, r.dx - 2, PY + 6, 4, 62, '#3a3a50'); R(g, r.dx - 6, PY + 4, 12, 5, '#3a3a50'); } else if (r.kind === 'PHOTOBOMB') { R(g, r.dx - 6, r.sy + 8, 12, 16, '#e05a3a'); K.face(g, r.dx - 6, r.sy - 4, r.face + 311, 1); R(g, r.dx - 9, r.sy - 10, 3, 8, '#f1c7a5'); R(g, r.dx + 7, r.sy - 10, 3, 8, '#f1c7a5'); } else { box(g, r.dx - 16, PY + 40, 32, 18, '#f2c230'); R(g, r.dx - 12, PY + 43, 10, 6, '#a8dcf0'); K.disc(g, r.dx - 9, PY + 59, 3, INK); K.disc(g, r.dx + 9, PY + 59, 3, INK); }
      g.globalAlpha = .62; R(g, PX, PY, r.fx - PX, PH, INK); R(g, r.fx + FW, PY, PX + PW - r.fx - FW, PH, INK); R(g, r.fx, PY, FW, r.fy - PY, INK); R(g, r.fx, r.fy + FH, FW, PY + PH - r.fy - FH, INK); g.globalAlpha = 1;
      const [a, b, d] = this.judge(r), c = S.fb > 0 ? (S.ok ? GOOD : BAD) : '#fff'; R(g, r.fx, r.fy, FW, 1, c); R(g, r.fx, r.fy + FH - 1, FW, 1, c); R(g, r.fx, r.fy, 1, FH, c); R(g, r.fx + FW - 1, r.fy, 1, FH, c); for (let y = r.fy + 2; y < r.fy + FH; y += 4) { R(g, r.fx + Math.round(FW / 3), y, 1, 2, '#ffffffaa'); R(g, r.fx + Math.round(FW * 2 / 3), y, 1, 2, '#ffffffaa'); }
      T(g, 'LEV: "' + r.kind + ' IN THE SHOT."', 6, 93, '#fff'); if (ctx.level <= 2) T(g, a && b && d <= 4 ? 'THAT IS THE PICTURE' : !a ? 'THE PERSON IS CUT OFF' : !b ? 'CLUTTER IN THE FRAME' : 'NEARLY', 6, 100, a && b && d <= 4 ? '#7ae08a' : '#ffb0a0'); K.btn(g, GO, 'CROP', { col: '#ffd84a' });
    },
    down(r, x, y, S) { if (K.hit(GO, x, y, 2)) { const [a, b, d] = this.judge(r), q = !a ? .1 : !b ? .45 : d <= 4 ? 1 : d <= 9 ? .8 : .65; S.spark(r.sx, r.sy, q >= .8); S.end(q, q >= 1 ? K.pick(['LEV: "FRONT PAGE."', 'ON THE THIRD. CLEAN.', 'MAX WILL GIVE IT A TITLE']) : !a ? 'THE PERSON IS CUT OFF' : !b ? 'THE ' + r.kind + ' IS STILL IN IT' : 'A LITTLE OFF THE LINE'); return; } if (y < PY + PH + 4) r.drag = [x - r.fx, y - r.fy]; },
    move(r, x, y) { if (!r.drag) return; r.fx = Math.round(K.clamp(x - r.drag[0], PX, PX + PW - FW)); r.fy = Math.round(K.clamp(y - r.drag[1], PY, PY + PH - FH)); },
    up(r) { r.drag = null; },
    target(r) { const w = r.kind === 'THUMB' ? 14 : r.kind === 'A VAN' ? 16 : 7, c = [r.sx - FW / 3, r.sx - FW * 2 / 3].map(v => Math.round(K.clamp(v, PX, PX + PW - FW))), ok = fx => (r.dx + w < fx || r.dx - w > fx + FW) && r.sx - 7 >= fx && r.sx + 7 <= fx + FW; return [c.find(ok) !== undefined ? c.find(ok) : c[0], K.clamp(r.sy - 18, PY, PY + PH - FH)]; },
    want(r) { const [tx, ty] = this.target(r); if (Math.abs(r.fx - tx) > 1 || Math.abs(r.fy - ty) > 3) return { type: 'drag', x: r.fx + FW / 2, y: r.fy + FH / 2, tx: tx + FW / 2, ty: ty + FH / 2, ready: !r.drag }; return { type: 'tap', x: GO[0] + 24, y: GO[1] + 9, ready: true }; },
  });
}

/* ---------- 3. the headline: it has to fit the column ---------- */
function headline(E, ctx) {
  const lv = ctx.level, st = story(ctx), good = st.head, full = good.join(' ').length, W = lv >= 3 ? full - K.irnd(2, 4) : full + K.irnd(0, 2), SET = [130, 9, 46, 15];
  const tiles = K.shuffle([...good.map((w, k) => ({ w, k })), ...K.sample(JUNK, 3).map(w => ({ w, k: -1 }))]); let x = 4, y = 56; tiles.forEach(t => { const wd = K.textW(t.w) + 10; if (x + wd > 176) { x = 4; y += 18; } t.r = [x, y, wd, 15]; x += wd + 4; });
  let best = [0, 1], bl = (good[0] + ' ' + good[1]).length; for (let m = 0; m < 4; m++) { const s = [0, 1].concat(m & 1 ? [2] : [], m & 2 ? [3] : []), l = s.map(k => good[k]).join(' ').length; if (l <= W && l > bl) { best = s; bl = l; } }
  E.cap('Tap words to build the headline. It needs a person and what they do. No padding. It has to fit ' + W + ' letters.');
  return rounds(E, { n: 1, time: 32, by: 96, pause: 1.3,
    make() { return { sel: [], bz: 0, why: '' }; },
    update(r, dt) { r.bz = Math.max(0, r.bz - dt); },
    text: r => r.sel.map(t => t.w).join(' '),
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#cfd8dc'); const s = this.text(r), over = s.length > W; T(g, 'COLUMN: ' + s.length + ' OF ' + W + ' LETTERS', 6, 12, over ? BAD : '#3a6a7a'); K.btn(g, SET, 'SET IT', { col: '#ffd84a' });
      const cw = Math.min(5, Math.floor(168 / Math.max(W, s.length))); box(g, 5, 26, W * cw + 4, 22, '#fff'); for (let k = 0; k <= W; k++) R(g, 7 + k * cw, 44, 1, k % 5 ? 2 : 4, '#9ab0b8'); if (over) R(g, 7 + W * cw, 24, 1, 26, BAD);
      for (let k = 0; k < s.length; k++) { g.fillStyle = k >= W ? BAD : INK; K.text(g, s[k], 7 + k * cw + (cw > 4 ? 1 : 0), 32, k >= W ? BAD : INK); }
      tiles.forEach(t => { const on = r.sel.includes(t); K.btn(g, t.r, t.w, { on, col: '#fff' }); }); if (r.bz > 0) T(g, r.why, 90, 50, BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y, S) {
      if (K.hit(SET, x, y, 2)) {
        const s = this.text(r); if (s.length > W) { r.bz = 1.2; r.why = 'IT DOES NOT FIT THE COLUMN'; return; } if (!r.sel.length) return;
        const ks = r.sel.map(t => t.k), junk = ks.includes(-1), who = ks.includes(0) && ks.includes(1), ord = ks.every((k, i) => i === 0 || k > ks[i - 1]);
        const q = junk ? .3 : !who ? .3 : !ord ? .5 : s.length >= bl ? 1 : s.length >= bl - 4 ? .8 : .6; S.spark(60, 36, q >= .8); S.end(q, junk ? 'MAX: "CUT THE PADDING."' : !who ? '"WHO CARES?" NOBODY IS IN IT.' : !ord ? 'IT READS BACKWARDS' : q >= 1 ? K.pick(['IT FITS. IT RUNS.', 'MAX GRUNTS. THAT IS PRAISE.', 'A PERSON, A VERB, NO WASTE']) : 'IT FITS, WITH ROOM TO SPARE'); return;
      }
      const t = tiles.find(q => K.hit(q.r, x, y, 1)); if (!t) return; const i = r.sel.indexOf(t); if (i >= 0) r.sel.splice(i, 1); else r.sel.push(t); S.spark(x, y, t.k >= 0);
    },
    timeout(r, S) { if (r.sel.length && this.text(r).length <= W) this.down(r, SET[0] + 5, SET[1] + 5, S); },
    want(r) { const bad = r.sel.findIndex((t, i) => t.k !== best[i]); const tap = t => ({ type: 'tap', x: t.r[0] + t.r[2] / 2, y: t.r[1] + 7, ready: true }); if (bad >= 0) return tap(r.sel[bad]); if (r.sel.length < best.length) return tap(tiles.find(t => t.k === best[r.sel.length])); return { type: 'tap', x: SET[0] + 23, y: SET[1] + 7, ready: true }; },
  });
}

/* ---------- 4. two sources: the card, the cutting and the neighbor (tier 2) ---------- */
function facts(E, ctx) {
  const lv = ctx.level, GO = [56, 136, 68, 18], CH = k => [70, 22 + k * 17, 76, 15];
  E.cap('Tap a fact in your draft to change it. Trust the card and the cutting. A neighbor is not a source.');
  return rounds(E, { n: 2, time: 18, by: 8,
    make() {
      const np = K.pick(NAMEP), age = K.irnd(31, 89), yr = K.irnd(1921, 1988), cnt = K.irnd(12, 98), sw = n => { const s = String(n), a = s.split(''); [a[a.length - 1], a[a.length - 2]] = [a[a.length - 2], a[a.length - 1]]; const v = a.join(''); return v === s || v[0] === '0' ? String(n + 10) : v; };
      const F = K.shuffle([['WHO', np[0], np[1]], ['AGE', String(age), sw(age)], ['SINCE', String(yr), sw(yr)], ['HOW MANY', String(cnt), sw(cnt)]]).slice(0, 3).map(f => ({ l: f[0], t: f[1], a: f[2], v: f[1] }));
      const trap = K.irnd(0, 2); let g = 0; do { F.forEach(f => { f.v = Math.random() < .5 ? f.t : f.a; }); } while ((F.every(f => f.v === f.t) || F.every(f => f.v !== f.t)) && g++ < 50);
      return { F, trap, sure: K.pick(SURE), hear: K.pick(HEAR), hearN: lv >= 3 ? 3 : 2 };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#cfd8dc'); K.card(g, 4, 10, 172, 64, '#fff'); T(g, 'YOUR DRAFT', 8, 13, '#b8452f'); T(g, 'TAP TO CHANGE', 172, 13, '#9a8f80', { align: 'r' });
      r.F.forEach((f, k) => { const b = CH(k), res = S.fb > 0; T(g, f.l, 8, b[1] + 5, '#3a6a7a'); box(g, b[0], b[1], b[2], b[3], res ? (f.v === f.t ? '#bfe8b0' : '#ffb0a0') : '#fff4c8'); T(g, f.v, b[0] + 38, b[1] + 5, INK, { align: 'c' }); });
      K.card(g, 4, 80, 84, 50, PAPER); T(g, r.sure, 8, 83, '#3a7a34'); R(g, 6, 90, 80, 1, '#c8b890'); r.F.forEach((f, k) => { T(g, f.l, 8, 94 + k * 9, '#7a6a55'); T(g, f.t, 85, 94 + k * 9, INK, { align: 'r' }); }); box(g, 53, 119, 33, 9, PAPER, '#3a7a34'); T(g, 'ON FILE', 56, 121, '#3a7a34');
      K.card(g, 92, 80, 84, 50, '#f0e8f8'); T(g, r.hear, 96, 83, '#7a3b6a'); R(g, 94, 90, 80, 1, '#c8b8d0'); let n = 0; r.F.forEach((f, k) => { if (k !== r.trap && n >= r.hearN - 1) return; if (k !== r.trap) n++; T(g, f.l, 96, 94 + k * 9, '#7a6a55'); T(g, k === r.trap ? f.a : f.t, 173, 94 + k * 9, INK, { align: 'r' }); }); T(g, '"I THINK"', 134, 121, '#7a3b6a', { align: 'c' });
      K.btn(g, GO, 'CHECKED', { col: '#ffd84a' });
    },
    down(r, x, y, S) {
      if (K.hit(GO, x, y, 2)) { const ok = r.F.filter(f => f.v === f.t).length; S.spark(x, y, ok === 3); S.end(ok === 3 ? 1 : ok === 2 ? .5 : .15, ok === 3 ? K.pick(['EVERY FACT STANDS UP', 'EDWINA NODS. ONCE.', 'CHECKED. THEN SPELLED RIGHT.']) : (3 - ok) + ' WRONG IN PRINT. SEE THE RED.'); return; }
      const k = [0, 1, 2].find(i => K.hit(CH(i), x, y, 1)); if (k === undefined) return; const f = r.F[k]; f.v = f.v === f.t ? f.a : f.t; S.spark(x, y, f.v === f.t);
    },
    timeout(r, S) { this.down(r, GO[0] + 5, GO[1] + 5, S); },
    want(r) { const k = r.F.findIndex(f => f.v !== f.t); if (k >= 0) { const b = CH(k); return { type: 'tap', x: b[0] + 38, y: b[1] + 7, ready: true }; } return { type: 'tap', x: GO[0] + 34, y: GO[1] + 9, ready: true }; },
  });
}

/* ---------- 5. write it: the paragraphs in order (tier 2) ---------- */
function pyramid(E, ctx) {
  const st = story(ctx), hard = ctx.level >= 4, FILE = [116, 8, 60, 15], Y = i => 28 + i * 22;
  const base = [st.lede, '"' + st.v[0].quote + '"', st.detail, st.back]; if (hard) base.push('IT WAS A FINE, BRIGHT MORNING');
  E.cap('Drag the paragraphs into order: what happened, the best quote, the detail, old background last.' + (hard ? ' The weather goes at the very end.' : ''));
  return rounds(E, { n: 1, time: 40, by: 146, pause: 1.3,
    make() { let ord; do { ord = K.shuffle(base.map((t, k) => k)); } while (ord.filter((k, i) => k === i).length > 1); return { ord, drag: null }; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#cfd8dc'); T(g, 'YOUR STORY', 6, 13, '#3a6a7a'); K.btn(g, FILE, 'FILE IT', { col: '#ffd84a' });
      r.ord.forEach((k, i) => { if (r.drag && r.drag.i === i) { box(g, 4, Y(i), 172, 20, '#b8c8d0', '#9ab0b8'); return; } const res = S.fb > 0; box(g, 4, Y(i), 172, 20, '#fff', res ? (k === i ? GOOD : BAD) : INK); T(g, i + 1, 9, Y(i) + 7, '#b8452f'); K.wrap(base[k], 36).slice(0, 2).forEach((l, q, a) => T(g, l, 20, Y(i) + (a.length > 1 ? 4 : 7) + q * 7, INK)); R(g, 168, Y(i) + 6, 5, 1, '#9ab0b8'); R(g, 168, Y(i) + 9, 5, 1, '#9ab0b8'); R(g, 168, Y(i) + 12, 5, 1, '#9ab0b8'); });
      if (r.drag) { const to = this.slot(r.drag.y); R(g, 4, Y(to) - 2, 172, 2, GOLD); box(g, 6, r.drag.y - 10, 172, 20, '#ffe9a8'); T(g, base[r.ord[r.drag.i]].slice(0, 36), 22, r.drag.y - 3, INK); }
    },
    slot: y => K.clamp(Math.round((y - 38) / 22), 0, base.length - 1),
    down(r, x, y, S) { if (K.hit(FILE, x, y, 2)) return this.finish(r, S); const i = Math.floor((y - 28) / 22); if (y >= 28 && i >= 0 && i < base.length) r.drag = { i, y }; },
    move(r, x, y) { if (r.drag) r.drag.y = y; },
    up(r, x, y, S) { const d = r.drag; r.drag = null; if (!d) return; const to = this.slot(y); if (to === d.i) return; const k = r.ord.splice(d.i, 1)[0]; r.ord.splice(to, 0, k); S.spark(90, Y(to) + 10, k === to); },
    finish(r, S) { const n = r.ord.filter((k, i) => k === i).length, f = n / base.length, q = r.ord[0] !== 0 ? Math.min(.45, f) : f >= 1 ? 1 : f * .85; S.end(q, r.ord[0] !== 0 ? 'MAX: "YOUR FIRST LINE IS YOUR LAST CHANCE."' : f >= 1 ? K.pick(['THAT WILL RUN', '"THANK THE SECOND PARAGRAPH."', 'TOP DOWN. CLEAN.']) : 'THE TOP IS RIGHT. THE REST WANDERS.'); },
    timeout(r, S) { this.finish(r, S); },
    want(r) { if (r.drag) return { ready: false }; const i = r.ord.findIndex((k, q) => k !== q); if (i < 0) return { type: 'tap', x: FILE[0] + 30, y: FILE[1] + 7, ready: true }; const j = r.ord.indexOf(i); return { type: 'drag', x: 90, y: Y(j) + 10, tx: 90, ty: Y(i) + 8, ready: true }; },
  });
}

/* ---------- 6. cut it to the hole (tier 3) ---------- */
function cut(E, ctx) {
  const FILE = [116, 8, 60, 15], Y = k => 30 + k * 19, TAG = ['THE LEDE', 'THE KEY QUOTE', 'A DETAIL', 'SOME COLOR', 'OLD BACKGROUND', 'A SENTENCE YOU LOVE'];
  E.cap('The story is too long for the hole. Tap paragraphs to cut them. Never the lede or the quote. Fill the hole exactly.');
  return rounds(E, { n: 1, time: 40, by: 146, pause: 1.3,
    make() { let L, sol, tot, g = 0; do { L = [3, 3, K.irnd(2, 5), K.irnd(2, 5), K.irnd(2, 5), K.irnd(2, 3)]; sol = [5, ...K.sample([2, 3, 4], ctx.level >= 4 ? 2 : 1)]; tot = L.reduce((a, b) => a + b, 0); } while (g++ < 50 && [2, 3, 4].some(k => !sol.includes(k) && sol.filter(q => q !== 5).some(q => L[q] === L[k])));
      const order = K.shuffle([2, 3, 4, 5]); return { L, sol, hole: tot - sol.reduce((a, k) => a + L[k], 0), tot, rows: [0, 1, ...order], cut: {}, bz: 0 }; },
    left: r => r.rows.reduce((a, k) => a + (r.cut[k] ? 0 : r.L[k]), 0),
    update(r, dt) { r.bz = Math.max(0, r.bz - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#cfd8dc'); const n = this.left(r); T(g, 'THE HOLE: ' + r.hole + ' LINES', 6, 10, '#3a6a7a'); T(g, 'STORY: ' + n + ' LINES', 6, 18, n > r.hole ? BAD : n === r.hole ? '#3a7a34' : '#a07a10'); K.btn(g, FILE, 'FILE IT', { col: '#ffd84a' });
      r.rows.forEach((k, i) => { const y = Y(i), c = r.cut[k], hi = S.fb > 0 && r.sol.includes(k); box(g, 4, y, 172, 17, c ? '#e8d8d8' : '#fff', hi ? GOOD : INK); T(g, TAG[k], 8, y + 6, c ? '#b0a0a0' : k < 2 ? '#b8452f' : INK); for (let q = 0; q < r.L[k]; q++) R(g, 100, y + 3 + q * 3, 44 - (q === r.L[k] - 1 ? 14 : 0), 1, c ? '#d0c0c0' : '#9ab0b8'); T(g, r.L[k] + ' LINES', 172, y + 6, c ? '#b0a0a0' : INK, { align: 'r' }); if (c) K.line(g, 6, y + 12, 96, y + 4, BAD, 2); });
      if (r.bz > 0) T(g, r.why, 90, 148, BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y, S) {
      if (K.hit(FILE, x, y, 2)) { const n = this.left(r); if (n > r.hole) { r.bz = 1.2; r.why = 'STILL ' + (n - r.hole) + ' LINES OVER'; return; } const ess = r.cut[0] || r.cut[1], q = ess ? .3 : n === r.hole ? (r.cut[5] ? 1 : .9) : Math.max(.5, 1 - .12 * (r.hole - n)); S.spark(x, y, q >= .9); S.end(q, ess ? 'YOU CUT THE STORY OUT OF THE STORY' : n === r.hole ? (r.cut[5] ? K.pick(['IT FITS TO THE LINE', '"THERE. THAT IS THE STORY."', 'CUT, AND BETTER FOR IT']) : 'IT FITS. MAX CUTS YOUR FAVORITE ANYWAY.') : (r.hole - n) + ' LINES OF WHITE SPACE'); return; }
      const i = Math.floor((y - 30) / 19); if (y < 30 || i < 0 || i >= 6) return; const k = r.rows[i]; r.cut[k] = !r.cut[k]; S.spark(50, Y(i) + 8, k >= 2);
    },
    timeout(r, S) { if (this.left(r) <= r.hole) this.down(r, FILE[0] + 5, FILE[1] + 5, S); },
    want(r) { const i = r.rows.findIndex(k => !!r.cut[k] !== r.sol.includes(k)); return i >= 0 ? { type: 'tap', x: 60, y: Y(i) + 8, ready: true } : { type: 'tap', x: FILE[0] + 30, y: FILE[1] + 7, ready: true }; },
  });
}

/* ---------- 7. the front page: what leads? (tier 3, the responsibility game) ---------- */
function layout(E, ctx) {
  const hard = ctx.level >= 4, BED = [116, 8, 60, 15], SL = [[8, 38, 76, 44], [8, 86, 76, 28], [8, 118, 76, 22]], SN = ['LEAD', 'SECOND', 'BRIEF'], CY = k => 26 + k * 31, names = K.sample(PAGE, 4);
  E.cap('Drag stories onto the page. Lead: the biggest NEW story with a photo. Second: the next biggest new one. Brief: a short one. Old news stays off.');
  return rounds(E, { n: 1, time: 46, by: 146, pause: 1.4,
    make() {
      const def = hard ? [[5, 1, 0, 0], [4, 1, 1, 0], [2, 1, 0, 1], [5, 0, 1, 0]] : [[5, 1, 1, 0], [3, 1, 0, 0], [2, 1, 0, 1], [4, 0, 1, 0]], role = hard ? [1, 0, 2, -1] : [0, 1, 2, -1];
      const C = K.shuffle(def.map((d, k) => ({ care: d[0], fresh: d[1], photo: d[2], short: d[3], role: role[k] }))); C.forEach((c, k) => { c.name = names[k]; }); return { C, slot: [-1, -1, -1], drag: null, sol: [0, 1, 2].map(s => C.findIndex(c => c.role === s)) };
    },
    card(g, c, x, y, dim) { box(g, x, y, 82, 29, dim ? '#d8d8d8' : '#fff'); T(g, c.name, x + 3, y + 3, dim ? '#8a8a8a' : INK); for (let k = 0; k < 5; k++) { K.disc(g, x + 6 + k * 7, y + 14, 2, k < c.care ? '#b8452f' : '#d8d0c8'); } T(g, c.fresh ? 'NEW' : 'OLD', x + 79, y + 12, c.fresh ? '#3a7a34' : '#9a8f80', { align: 'r' }); if (c.photo) { box(g, x + 3, y + 20, 10, 7, '#5b5566'); K.disc(g, x + 8, y + 23, 2, '#a8dcf0'); } T(g, c.photo ? 'PHOTO' : 'NO PHOTO', x + 16, y + 21, c.photo ? INK : '#9a8f80'); T(g, c.short ? 'SHORT' : 'LONG', x + 79, y + 21, '#3a6a7a', { align: 'r' }); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#cfd8dc'); box(g, 4, 10, 84, 134, '#fff'); T(g, 'THE GAZETTE', 46, 14, INK, { align: 'c', s: 1 }); R(g, 8, 22, 76, 1, INK); R(g, 8, 24, 76, 1, INK); T(g, 'DOTS = WHO CARES', 46, 29, '#9a8f80', { align: 'c' }); K.btn(g, BED, 'TO BED', { col: r.slot.every(v => v >= 0) ? '#ffd84a' : '#fff' });
      SL.forEach((b, s) => { const c = r.slot[s], res = S.fb > 0; box(g, b[0], b[1], b[2], b[3], c >= 0 ? '#fff4c8' : '#eef2f4', res ? (c === r.sol[s] ? GOOD : BAD) : '#9ab0b8'); T(g, SN[s], b[0] + 3, b[1] + 3, '#9a8f80'); if (s === 0) { box(g, b[0] + 42, b[1] + 12, 30, 28, c >= 0 && r.C[c].photo ? '#a8dcf0' : '#e0e4e8', '#9ab0b8'); } if (c >= 0) T(g, K.wrap(r.C[c].name, s === 0 ? 9 : 18)[0], b[0] + 3, b[1] + 12, INK), s === 0 && K.wrap(r.C[c].name, 9)[1] && T(g, K.wrap(r.C[c].name, 9)[1], b[0] + 3, b[1] + 19, INK); for (let q = 0; q < (s === 0 ? 2 : 1); q++) R(g, b[0] + 3, b[1] + b[3] - 5 - q * 3, s === 0 ? 36 : 68, 1, '#c8d0d8'); });
      r.C.forEach((c, k) => { if (r.drag && r.drag.k === k) return; this.card(g, c, 94, CY(k), r.slot.includes(k)); }); if (r.drag) this.card(g, r.C[r.drag.k], r.drag.x - 41, r.drag.y - 14, false);
    },
    down(r, x, y, S) {
      if (K.hit(BED, x, y, 2)) { if (r.slot.some(v => v < 0)) return; const q = (r.slot[0] === r.sol[0] ? .5 : 0) + (r.slot[1] === r.sol[1] ? .25 : 0) + (r.slot[2] === r.sol[2] ? .25 : 0); S.spark(46, 60, q >= 1); S.end(q, q >= 1 ? K.pick(['THE PAGE GOES. ON TIME.', 'MAX INITIALS THE PROOF', 'THAT IS A FRONT PAGE']) : r.slot[0] !== r.sol[0] ? 'THE WRONG STORY LEADS' : 'THE LEAD IS RIGHT. THE REST IS NOT.'); return; }
      if (x >= 92) { const k = Math.floor((y - 26) / 31); if (y >= 26 && k >= 0 && k < 4) r.drag = { k, x, y }; return; } const s = SL.findIndex(b => K.hit(b, x, y)); if (s >= 0 && r.slot[s] >= 0) { r.drag = { k: r.slot[s], x, y }; r.slot[s] = -1; }
    },
    move(r, x, y) { if (r.drag) { r.drag.x = x; r.drag.y = y; } },
    up(r, x, y, S) { const d = r.drag; r.drag = null; if (!d) return; const s = SL.findIndex(b => K.hit(b, x, y, 3)); if (s < 0) return; const o = r.slot.indexOf(d.k); if (o >= 0) r.slot[o] = -1; r.slot[s] = d.k; S.spark(x, y, d.k === r.sol[s]); },
    want(r) { if (r.drag) return { ready: false }; const s = [0, 1, 2].find(q => r.slot[q] !== r.sol[q]); if (s === undefined) return { type: 'tap', x: BED[0] + 30, y: BED[1] + 7, ready: true }; const b = SL[s]; return { type: 'drag', x: 135, y: CY(r.sol[s]) + 14, tx: b[0] + b[2] / 2, ty: b[1] + b[3] / 2, ready: true }; },
  });
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'reporter',
  tiers: [
    { name: 'Stringer', does: 'Go and ask, get the quote and the name, crop the picture, write a headline that fits',
      tease: [{ who: 'max', text: 'Staff reporters check the morgue. Two sources. The wrong one is always the loud one.' }, { who: 'edwina', text: 'Katharine with an A, or with an E? Staff ring to check. You will ring. I always ring.' },
        { who: 'max', text: 'When you can put a story in order I will let you write all of it. Lede first. Always.' }, { who: 'barnaby', text: 'One day they will let you write more than a headline. Guard your adjectives.' }] },
    { name: 'Staff reporter', does: 'Check the facts against two sources, write the story in the right order',
      tease: [{ who: 'max', text: 'Seniors cut. Twelve lines over is twelve lines out. Start with the sentence you love.' }, { who: 'lev', text: '"Front page, above the fold." Somebody senior decides that. I only take the picture.' },
        { who: 'max', text: 'One day you decide what leads. Who cares most? That one. If it has a picture.' }, { who: 'edwina', text: 'The front page is only the smallest column, made large. You will see.' }] },
    { name: 'Senior reporter', does: 'Cut the story to the hole, lay out the front page and decide what leads' },
  ],
  tasks: [
    { id: 'brief', name: 'Take a Brief', station: 'news_own_desk', minutes: 6, anim: 'type', bonus: 1 },
    { id: 'crop_photo', name: 'Crop the Picture', station: 'news_own_desk', minutes: 5, anim: 'work', bonus: 1 },
    { id: 'cut_copy', name: 'Cut It to the Hole', station: 'news_editor_desk', minutes: 8, anim: 'work', bonus: 2.5, tier: 3 },
    { id: 'front_page', name: 'Lay Out the Front Page', station: 'news_editor_desk', minutes: 10, anim: 'work', bonus: 3, tier: 3 },
  ],
  games: {
    interview: { title: 'The Interview', hint: 'Ask well. Write only the quote. Get the name.', tier: 1, verdicts: ['No comment', 'Something to go on', 'A real quote', 'Word for word'], make: interview },
    crop: { title: 'Crop the Picture', hint: 'Person on a line. Clutter out.', tier: 1, make: crop },
    headline: { title: 'The Headline', hint: 'A person, a verb, and it has to fit.', tier: 1, make: headline },
    facts: { title: 'Two Sources', hint: 'Fix the draft from the source you can trust.', tier: 2, tall: true, make: facts },
    pyramid: { title: 'Write It', hint: 'Drag the paragraphs into order.', tier: 2, tall: true, make: pyramid },
    cut: { title: 'Cut It', hint: 'Tap paragraphs out until it fits.', tier: 3, tall: true, make: cut },
    layout: { title: 'The Front Page', hint: 'Drag stories on. Decide what leads.', tier: 3, tall: true, make: layout },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier, si = K.irnd(0, STORIES.length - 1), st = STORIES[si], d = { story: si }, other = () => ({ story: (si + K.irnd(1, STORIES.length - 1)) % STORIES.length });
    const brief = (title, file) => ({ title, steps: [s('brief', { game: 'headline', data: other() }), file && s('file', { name: 'Hand It to Max' })] });
    const pic = title => ({ title, steps: [s('crop_photo', { game: 'crop', data: other() }), s('file', { name: 'Show It to Max' })] });
    /* REAL-PLAY (lane B): the headline was 10 of 15 games. The telephone tickets now take turns: a picture, a brief, and from tier 2 a fact to check in the morgue */
    let pn = K.irnd(0, 3); const phone = () => { pn++; const k = t >= 2 ? [0, 2, 1, 2][pn % 4] : [0, 1, 0][pn % 3];
      return k === 0 ? pic(K.pick(['Lev has a picture for page five', 'A picture for the late page', 'A reader sent a photograph']))
        : k === 1 ? brief(K.pick(['150 words from the telephone', 'Edwina has a line for you', 'A late brief']), true)
          : { title: K.pick(['Mr. Quill doubts a date', 'A name to check before print', 'Is that street spelled right?']), steps: [s('morgue', { game: 'facts', data: other(), name: 'Check It in the Morgue' })] }; };
    const field = async ctx => { const a = await ctx.play('interview', { data: d }); if (a === null || a === undefined) return null; const b = await ctx.play('crop', { data: d }); return b === null || b === undefined ? a : (a + b) / 2; };
    return [
      { id: 'open', name: 'Morning conference', share: .12, say: 'Max: "Who cares? I\'m asking. It\'s the question."',
        must: [{ id: 'brief', make: () => brief('An overnight brief from the telephone') }, { id: 'pic', make: () => ({ title: 'Lev left a picture on your desk', steps: [s('crop_photo', { game: 'crop', data: other() })] }) }] },
      { id: 'out', name: 'Out on the story', share: .28, say: 'Max: "Go and stand in the place. You can\'t telephone a street."',
        must: [{ id: 'story', make: () => ({ title: 'Assignment: ' + st.slug, steps: [s('take_assignment'), s('go_and_look', { name: 'Go to ' + st.place.toLowerCase().replace(/\b\w/g, c => c.toUpperCase()), run: field, as: 'field', data: d }), t >= 2 && s('morgue', { game: 'facts', name: 'Check It in the Morgue' })] }) }],
        stream: [{ id: 'phone', every: [40, 55], first: 35, make: phone }, { id: 'tidy', filler: 1, make: () => ({ title: 'Between stories', steps: [s('write_it', { name: 'Check Every Name' })] }) }] },
      { id: 'lull', name: 'At the desk', share: .2, say: 'Mr. Quill: "I am writing nine hundred words about a soup. Do not speak to me. It is a serious soup."',
        must: [t >= 2 ? { id: 'write', make: () => ({ title: 'Write it: ' + st.slug, steps: [s('write_it', { game: 'pyramid', data: d })] }) } : { id: 'write', make: () => ({ title: 'A headline for ' + st.slug, steps: [s('write_it', { game: 'headline', data: d, name: 'Write the Headline' })] }) }],
        stream: [{ id: 'phone', every: [38, 50], first: 20, make: phone }, { id: 'tidy', filler: 1, make: () => ({ title: 'A quiet newsroom', steps: [s('write_it', { name: 'Check Every Name' })] }) }] },
      { id: 'rush', name: 'The five o\'clock deadline', share: .25, say: 'Max: "Your first line is your last chance. Nobody reads a second line out of politeness."',
        must: [t >= 2 ? { id: 'head', par: true, make: () => ({ title: 'The headline has to fit', steps: [s('brief', { game: 'headline', data: d, name: 'Fit the Headline' }), s('file')] }) } : { id: 'pic', par: true, make: () => ({ title: 'Lev\'s picture for your story', steps: [s('crop_photo', { game: 'crop', data: d }), s('file')] }) },
          { id: 'cut', tier: 3, par: true, make: () => ({ title: 'Twelve lines over', steps: [s('cut_copy', { game: 'cut' })] }) }],
        stream: [{ id: 'phone', every: [32, 42], first: 20, make: phone }, { id: 'tidy', filler: 1, make: () => ({ title: 'Waiting on the proof', steps: [s('write_it', { name: 'Read It Once More' })] }) }] },
      { id: 'close', name: 'The page goes', share: .15, say: 'Lev: "Front page, above the fold."',
        must: [{ id: 'front', tier: 3, make: () => ({ title: 'Tomorrow\'s front page', steps: [s('front_page', { game: 'layout' })] }) }, { id: 'last', make: () => pic('One last picture before the page goes') }],
        stream: [{ id: 'endf', filler: 1, make: () => ({ title: 'Waiting on the proof', steps: [s('write_it', { name: 'Read It Once More' })] }) }] },
    ];
  },
  goals: [
    { id: 'five', text: 'File before five', bonus: 4, test: s => s.phase('rush').must > 0 && s.phase('rush').done >= s.phase('rush').must },
    { id: 'quote', text: 'A real quote, and every name spelled', bonus: 5, test: s => s.count('interview') > 0 && s.min('interview') >= .8 },
    { id: 'fit', text: 'Headlines that fill the column (3 stars)', bonus: 3, test: s => s.count('headline') > 0 && s.avg('headline') >= .85 },
    { id: 'pics', text: 'Every picture cropped clean', bonus: 3, test: s => s.count('crop') > 0 && s.min('crop') >= .8 },
    { id: 'lists', text: 'Finish the conference list and the last brief', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'facts', tier: 2, text: 'Not one wrong fact in print', bonus: 5, test: s => s.count('facts') > 0 && s.min('facts') >= .95 },
    { id: 'lede', tier: 2, text: 'The story in the right order', bonus: 4, test: s => s.best('pyramid') >= .85 },
    { id: 'front', tier: 3, text: 'The right story leads the front page', bonus: 5, test: s => s.best('layout') >= .85 },
  ],
  pace: 2,
};
export const order = 138;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  interview: ["Max: \"A quote and a name spelled right. That is a story.\"", "Max: \"No name, no quote. Go back and ask again.\""],
  crop: ["Lev: \"Face on the line, clutter gone. I will run it big.\"", "Lev: \"You cut off the person. The bin is not the story.\""],
  headline: ["Max: \"A person, a verb, and it fits. Print it.\"", "Max: \"Too long, or nobody in it. Count the letters.\""],
  facts: ["Mr. Quill: \"Checked against the source. Thank you.\"", "Mr. Quill: \"That is still wrong in print. Two sources, always.\""],
  pyramid: ["Max: \"The news is on top. I can cut from the bottom.\"", "Max: \"You buried the lead. Top it with what happened.\""],
  cut: ["Max: \"It fits and it still says it. Good cut.\"", "Max: \"You cut the news and kept the weather. Again.\""],
  layout: ["Mr. Quill: \"The right story leads. That is a front page.\"", "Mr. Quill: \"The fair should not lead over the fire.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  interview: ["max", "Pick the question that cannot be answered yes or no.", "Hold the pencil down only for the part worth quoting.", "Lift it for the waffle.", "Then ask them to spell their name."],
  crop: ["lev", "Drag the frame over the photograph.", "Put the person on one of the thin lines.", "Keep the clutter outside. Then press Crop."],
  headline: ["max", "Tap words to build the headline.", "It needs a person and what they did.", "No padding, and it must fit. Then press Set it."],
  facts: ["barnaby", "The card and the cutting can be trusted.", "A neighbor is not a source.", "Tap a wrong fact in your draft to fix it. Then Checked."],
  pyramid: ["max", "Drag the paragraphs into order.", "What happened first, then the best quote.", "Detail next, old background last. Then File it."],
  cut: ["max", "The story is too long for its hole.", "Tap paragraphs to cut them until it fits exactly.", "Never the first paragraph or the quote. Then File it."],
  layout: ["barnaby", "Drag stories onto the page.", "Lead: the biggest NEW story with a photograph.", "A short one for the brief. Old news stays off.", "Then press To bed."],
};
const FIRST = {"by": "max", "hello": "Training day. Nothing you write prints until I have read it. Relax.", "phases": {"open": "Conference. Then a brief from the telephone.", "out": "Out on the story. Ask, listen, get the name.", "lull": "At the desk. Write it.", "rush": "Five o'clock. It goes as it is.", "close": "The page goes. Last look."}, "bye": "Every name spelled right. That is the job. Tomorrow."};
const WELCOME = [["barnaby", "You check your own facts now and write the full story. Two sources. Always."], ["max", "You cut to fit and you lay out the front page. Decide what the town reads first."]];
export function init(G) { G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
