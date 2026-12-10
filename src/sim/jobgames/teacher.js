// teacher.js — the TEACHER as its own little game (docs/JOBS_OVERHAUL.md). Worker C, round 3.
//
// DESIGN. The fantasy: Room 4, Maplewood Elementary. Twenty-two people who all need you at once, and a day that runs on a bell. Core loop: the register (you
// are shown who is who for a few seconds, then you have to know every name), the lesson (the set piece: explain at the board, then "who can show me?": call on
// a spread of children, not Juniper again, bring the daydreamer back with a question, and deal with the wasp), marking (real sums and spellings: a star or a
// try-again on every line) and Twiglet (find the twig that is breathing). Over a shift the morning bell leads into lessons, the lesson before lunch is the rush
// (shorter fuses, more hands), the afternoon is quieter and the day closes with the home-time line. Tier 2 (Teaching assistant) adds hearing a reader (keep
// your finger under the word the child is on, at the child's pace) and circle time (one thing each: say "thank you, next" after the full stop, never before).
// Tier 3 (Teacher) is responsibility: the seating plan (who must not share a desk, who needs the front) and parents' evening (say the true good thing, then the
// true hard thing, then what to do about it). The set piece people remember: the lesson, with Juniper's hand up for all of it.
import { K } from '../_jobkit.js';
import { rounds, tick, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const CLASS = ['JUNIPER', 'AYO', 'COSMO', 'MABEL', 'OTTO', 'PRIYA', 'THEO', 'WREN', 'NELL', 'FINN', 'IDA', 'HUGO'];
const LESSONS = [['SUMS TO TEN', ['3 + 4 = ?', '6 + 2 = ?', '5 + 5 = ?', '1 + 8 = ?', '7 + 3 = ?', '2 + 6 = ?']], ['THE MONTHS', ['AFTER MAY COMES?', 'BEFORE MARCH?', 'THE LAST MONTH?', 'AFTER JULY?', 'THE FIRST MONTH?', 'BEFORE OCTOBER?']],
  ['FLOAT OR SINK', ['A CORK?', 'A KEY?', 'AN APPLE?', 'A COIN?', 'A PENCIL?', 'A PEBBLE?']], ['OUR TOWN', ['WHERE IS THE LIGHTHOUSE?', 'WHO DRIVES THE FERRY?', 'WHAT IS IN THE MUSEUM?', 'WHERE DO BOOKS LIVE?', 'WHAT RINGS AT NOON?', 'WHERE DO PENGUINS LIVE?']],
  ['SHAPES', ['THREE SIDES?', 'FOUR EQUAL SIDES?', 'NO CORNERS AT ALL?', 'SIX SIDES?', 'SHAPED LIKE A BALL?', 'SHAPED LIKE A BOX?']], ['TELLING TIME', ['HANDS AT THREE O\'CLOCK?', 'WHEN IS LUNCH?', 'HALF PAST TWO?', 'MINUTES IN AN HOUR?', 'WHEN IS HOME TIME?', 'WHAT DOES NOON MEAN?']],
  ['SPELLING', ['SPELL: FERRY', 'SPELL: GULL', 'SPELL: TIDE', 'SPELL: LAMP', 'SPELL: BOAT', 'SPELL: FISH']], ['ANIMALS', ['WHO HAS EIGHT ARMS?', 'WHO WADDLES?', 'WHO HIDES AS A TWIG?', 'WHO BUILDS A NEST?', 'WHO SLEEPS ALL WINTER?', 'WHO CARRIES A SHELL?']]];
const SPELL = [['FERRY', 'FERY'], ['LIGHTHOUSE', 'LITEHOUSE'], ['PENGUIN', 'PENGWIN'], ['HARBOR', 'HARBER'], ['SCHOOL', 'SKOOL'], ['FRIEND', 'FREIND'], ['BECAUSE', 'BECUZ'], ['OCEAN', 'OSHUN'], ['LIBRARY', 'LIBARY'], ['TUESDAY', 'TOOSDAY']];
const READ = [['THE LITTLE BOAT', 'WENT OUT TO SEA'], ['A GULL TOOK MY', 'CHEESE SANDWICH'], ['THE LIGHTHOUSE', 'WINKS AT NIGHT'], ['SIX PENGUINS', 'WADDLE IN A ROW'], ['MY TOOTH FELL', 'OUT AT LUNCH'], ['THE FERRY HORN', 'IS VERY LOUD'], ['TWIGLET HIDES', 'IN THE LEAVES'], ['WE PLANTED A', 'SUNFLOWER SEED']];
const NEWS = [['MY TOOTH CAME OUT.'], ['WE HAVE A NEW BABY.', 'HE SLEEPS A LOT.'], ['I SAW A GULL EAT A CHIP.'], ['MY DAD FIXED THE BOAT.'], ['I HAVE NEW SHOES.', 'THEY LIGHT UP.'], ['MY CAT HAD KITTENS.', 'FIVE OF THEM.'], ['I WENT ON THE FERRY.'], ['GRANDMA MADE PLUM CAKE.'],
  ['IT IS NOT FAIR.', 'I DO NOT KNOW WHAT YET.'], ['WHY IS THE SEA SALTY?', 'WHY THOUGH?'], ['I FOUND A BLUE STONE.'], ['WE GOT A DOG.', 'HE ATE A SOCK.']];
const SUBJ = { READING: ['READING HAS REALLY COME ON', 'READING IS STILL SLOW GOING', 'TEN MINUTES READING AT BED'], SUMS: ['QUICK AND SURE WITH SUMS', 'SUMS ARE STILL WOBBLY', 'COUNT THE STAIRS TOGETHER'], SPELLING: ['SPELLING IS A STRENGTH', 'SPELLING NEEDS PRACTICE', 'THREE WORDS ON THE FRIDGE'],
  LISTENING: ['LISTENS BEAUTIFULLY', 'DRIFTS OFF ON THE CARPET', 'ONE JOB AT A TIME AT HOME'], SHARING: ['KIND, AND SHARES EVERYTHING', 'FINDS IT HARD TO SHARE', 'A GAME WITH TURNS AT TEA'] };
const ASKP = ['HOW IS SHE GETTING ON?', 'IS HE BEHIND? BE HONEST.', 'DOES SHE HAVE FRIENDS?', 'HE SAYS SCHOOL IS "FINE".', 'SHE LOVES YOUR CLASS.', 'WHAT SHOULD WE DO AT HOME?', 'IS IT THE SUMS AGAIN?', 'WE WORRY. IS THAT SILLY?'];
const seeds = n => { const hair = K.shuffle([0, 1, 2, 3, 4, 5, 6, 7]), top = K.shuffle([0, 1, 2, 3, 4, 5, 6, 7]); return Array.from({ length: n }, (v, k) => K.irnd(0, 5) + hair[k % 8] * 8 + top[k % 8] * 64 + K.irnd(0, 3) * 512); };
const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

/* ---------- 1. the register: know every name ---------- */
function register(E, ctx) {
  const lv = ctx.level, n = Math.min(7, 3 + lv), names = K.sample(CLASS, n + 1), sd = seeds(n), absent = lv >= 2, show = K.lerp(4.6, 3.2, E.d), AB = [118, 88, 58, 17];
  E.cap('Look at the names while they show. Then tap each child as the register calls them.');
  const pos = k => [16 + (k % 4) * 40 + (k >= 4 ? 20 : 0), 24 + Math.floor(k / 4) * 30];
  return rounds(E, { n: 1, time: show + n * 4 + 6, by: 96, pause: 1.2,
    make() { const call = K.shuffle([...Array(n).keys()].concat(absent ? [n] : [])); return { call, i: 0, res: [], said: -1, st: 0, wrong: -1 }; },
    update(r, dt) { r.st = Math.max(0, r.st - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#e8dcc0'); R(g, 4, 20, 172, 62, '#c04a3a'); R(g, 6, 22, 168, 58, '#d86a4a'); const showing = S.age < show;
      for (let k = 0; k < n; k++) { const [x, y] = pos(k), hi = r.said === k && r.st > 0, no = r.wrong === k && r.st > 0; R(g, x - 3, y + 11, 18, 8, '#5b5566'); K.face(g, x, y, sd[k], hi ? 1 : no ? -1 : 0); if (showing || S.fb > 0) T(g, names[k].slice(0, 7), x + 6, y + 21, '#fff', { align: 'c', bg: INK }); if (hi) T(g, 'HERE!', x + 6, y - 7, '#1a5a24', { align: 'c', bg: PAPER }); if (no) T(g, 'NOT ME', x + 6, y - 7, BAD, { align: 'c', bg: PAPER }); if (r.res[k] !== undefined && !showing) tick(g, x + 10, y - 2, r.res[k] > 0); }
      box(g, 4, 86, 108, 21, PAPER); if (showing) { T(g, 'LEARN THE NAMES', 58, 90, '#b8452f', { align: 'c' }); K.bar(g, 10, 99, 96, 1 - S.age / show, GOLD); } else if (r.i < r.call.length) { T(g, 'REGISTER:', 8, 89, '#7a6a55'); T(g, names[r.call[r.i]], 58, 96, INK, { align: 'c', s: K.textW(names[r.call[r.i]], 2) < 100 ? 2 : 1 }); }
      if (absent) K.btn(g, AB, 'ABSENT', { dim: showing });
    },
    answer(r, k, S, x, y) {
      const want = r.call[r.i], ok = k === want; if (ok) { r.said = k; r.wrong = -1; } else { r.wrong = k; r.said = -1; } r.st = .7; r.res[want] = ok ? 1 : 0; S.spark(x, y, ok); r.i++;
      if (r.i >= r.call.length) { const q = mean(r.call.map(c => r.res[c] || 0)); S.end(q, q >= 1 ? K.pick(['EVERY NAME. FIRST TIME.', 'ALL HERE. ALL KNOWN.', 'MS. WHITLOW WOULD NOD']) : 'A FEW NAMES GOT AWAY'); }
    },
    down(r, x, y, S) {
      if (S.age < show || r.i >= r.call.length) return; if (absent && K.hit(AB, x, y, 2)) return this.answer(r, n, S, x, y);
      for (let k = 0; k < n; k++) { const [px, py] = pos(k); if (x >= px - 8 && x <= px + 20 && y >= py - 4 && y <= py + 24) return this.answer(r, k, S, x, y); }
    },
    want(r, S) { if (S.age < show + .2 || r.i >= r.call.length || r.st > .2) return { ready: false }; const k = r.call[r.i]; if (k === n) return { type: 'tap', x: AB[0] + 29, y: AB[1] + 8, ready: true }; const [x, y] = pos(k); return { type: 'tap', x: x + 6, y: y + 8, ready: true }; },
  });
}

/* ---------- 2. the lesson (the set piece) ---------- */
function lesson(E, ctx) {
  const lv = ctx.level, L = (ctx.data && LESSONS.find(l => l[0] === ctx.data.topic)) || K.pick(LESSONS), NQ = lv >= 2 ? 6 : 5, sd = seeds(8), TALK = [50, 93, 80, 15], WIN = [150, 12, 26, 24], DOOR = [4, 12, 22, 28], jun = K.irnd(0, 7), fuse = K.lerp(4.4, 3, E.d);
  E.cap('Hold Explain. Then call on somebody with a hand up who has not answered yet. Tap a daydreamer to bring them back.');
  const pos = k => [26 + (k % 4) * 36, 47 + Math.floor(k / 4) * 23];
  return rounds(E, { n: 1, time: 56, steady: true, by: 30, pause: 1.4,
    make() { return { q: 0, stage: 'talk', bar: 0, hold: false, att: 1, attSum: 0, attN: 0, ans: {}, hands: [], know: -1, dream: -1, dreamAt: K.rnd(.5, 1.6), askT: 0, qs: [], note: '', nt: 0, good: true, evt: null, evtDone: lv < 2, evtQ: lv >= 2 ? K.irnd(2, 3) : 99, wx: 90, wy: 30 }; },
    update(r, dt, S) {
      r.nt = Math.max(0, r.nt - dt); r.att = K.clamp(r.att - dt * (.012 + (r.dream >= 0 ? .07 : 0) + (r.evt ? .14 : 0))); r.attSum += r.att * dt; r.attN += dt;
      if (r.evt) { r.wx = 90 + Math.sin(S.age * 5) * 50; r.wy = 34 + Math.cos(S.age * 7) * 14; if (r.evt.out > 0) { r.evt.out -= dt; if (r.evt.out <= 0) { r.evt = null; r.evtDone = true; } } return; }
      if (r.stage === 'talk') {
        if (!r.evtDone && r.q === r.evtQ && r.bar > .3) { r.evt = { kind: lv >= 4 && Math.random() < .5 ? 'drill' : 'wasp', out: 0 }; r.hold = false; E.cap(r.evt.kind === 'wasp' ? 'A wasp! Tap the window to let it out.' : 'The fire drill bell! Tap the door: line up and count shoes.'); return; }
        if (r.dream < 0 && r.bar > 0) { r.dreamAt -= dt; if (r.dreamAt <= 0 && Math.random() < .6) { let k; do { k = K.irnd(0, 7); } while (k === jun); r.dream = k; } else if (r.dreamAt <= 0) r.dreamAt = 9; }
        if (r.hold) r.bar += dt / 2.1; if (r.bar >= 1) { r.stage = 'ask'; r.hold = false; r.askT = fuse; const others = K.shuffle([0, 1, 2, 3, 4, 5, 6, 7].filter(k => k !== jun && k !== r.dream)); r.hands = [jun, ...others.slice(0, lv >= 3 ? 3 : 2)]; r.know = lv >= 3 && Math.random() < .6 ? others[4] : -1; }
      } else { r.askT -= dt; if (r.askT <= 0) this.pick(r, -1, S); }
    },
    pick(r, k, S) {
      let q, msg; const up = r.hands.includes(k);
      if (k < 0) { q = 0; msg = 'NOBODY WAS ASKED'; } else if (k === r.know) { q = 1; msg = 'THE QUIET ONE KNEW'; r.att += .1; } else if (up && !r.ans[k]) { q = 1; msg = K.pick(['A NEW VOICE', '"WHO CAN SHOW ME?"', 'WELL SHOWN']); r.att += .05; } else if (up) { q = .45; msg = k === jun ? 'JUNIPER. AGAIN.' : 'THEY ANSWERED BEFORE'; r.att -= .07; } else { q = .15; msg = 'PUT ON THE SPOT'; r.att -= .1; }
      if (k >= 0) r.ans[k] = 1; r.qs.push(q); r.good = q >= .9; r.note = msg; r.nt = 1; r.q++; r.stage = 'talk'; r.bar = 0; r.dreamAt = K.rnd(.4, 1.5); r.hands = []; r.know = -1;
      if (r.q >= NQ) { const s = mean(r.qs) * (.55 + .45 * (r.attSum / Math.max(.1, r.attN))); S.end(s, s >= .85 ? K.pick(['EVERYBODY WAS ASKED ONCE', 'THE QUIET TABLE ANSWERED', 'A LESSON THAT LANDED']) : s >= .55 ? 'A FAIR LESSON, MORE OR LESS' : 'AYO HAS STARTED ON "WHY"'); }
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#e8dcc0'); box(g, 30, 10, 116, 28, '#2f5a48'); T(g, L[0], 88, 13, '#cfe8d8', { align: 'c' }); T(g, r.stage === 'ask' ? L[1][r.q % 6] : 'QUESTION ' + Math.min(NQ, r.q + 1) + ' OF ' + NQ, 88, 23, '#fff', { align: 'c' }); if (r.stage === 'talk') K.bar(g, 44, 31, 88, r.bar, GOLD); else K.bar(g, 44, 31, 88, r.askT / fuse);
      box(g, WIN[0], WIN[1], WIN[2], WIN[3], '#a8dcf0'); R(g, WIN[0] + 12, WIN[1], 1, WIN[3], INK); box(g, DOOR[0], DOOR[1], DOOR[2], DOOR[3], '#8a6242'); R(g, DOOR[0] + 16, DOOR[1] + 14, 2, 2, GOLD);
      for (let k = 0; k < 8; k++) { const [x, y] = pos(k), dr = r.dream === k; box(g, x - 4, y + 12, 22, 7, '#b08050'); K.face(g, x, y, sd[k], dr ? -1 : r.ans[k] ? 1 : 0); if (k === jun) R(g, x + 3, y - 2, 6, 2, '#ffd84a'); if (r.hands.includes(k)) { R(g, x + 12, y - 8, 3, 10, '#f1c7a5'); R(g, x + 11, y - 10, 5, 3, '#f1c7a5'); } if (k === r.know) K.disc(g, x + 6, y - 5, 2, '#ffd84a'); if (dr) T(g, 'ZZ', x + 12, y - 4, '#5b6a7a'); if (r.ans[k]) R(g, x, y + 20, 12, 1, GOOD); }
      if (r.evt) { if (r.evt.kind === 'wasp') { const x = r.evt.out > 0 ? K.lerp(WIN[0] + 12, r.wx, r.evt.out) : r.wx, y = r.evt.out > 0 ? K.lerp(WIN[1] + 10, r.wy, r.evt.out) : r.wy; R(g, x - 2, y - 1, 5, 3, '#f2c230'); R(g, x, y - 1, 1, 3, INK); R(g, x - 1, y - 3, 3, 2, '#fff'); if (Math.floor(S.age * 4) % 2) K.ring(g, WIN[0] + 13, WIN[1] + 12, 18, GOLD, 2); }
        else { if (Math.floor(S.age * 5) % 2) R(g, 0, 8, 180, 3, BAD); T(g, 'DRILL!', 90, 40, BAD, { align: 'c', bg: PAPER }); } T(g, r.evt.kind === 'wasp' ? 'OPEN THE WINDOW >' : '< LINE UP AT THE DOOR', 90, 97, BAD, { align: 'c', bg: PAPER }); }
      else K.btn(g, TALK, r.stage === 'ask' ? 'WHO CAN SHOW ME?' : r.hold ? 'EXPLAINING...' : 'HOLD: EXPLAIN', { on: r.hold, col: r.stage === 'ask' ? '#fff' : '#ffd84a', dim: r.stage === 'ask' });
      K.bar(g, 132, 96, 44, r.att); T(g, 'ATTENTION', 176, 102, INK, { align: 'r' }); if (r.nt > 0) T(g, r.note, 88, 40, r.good ? '#1a5a24' : BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y, S) {
      if (r.evt) { if (r.evt.out > 0) return; const b = r.evt.kind === 'wasp' ? WIN : DOOR; if (K.hit(b, x, y, 6)) { r.evt.out = 1; r.note = r.evt.kind === 'wasp' ? '"HE WAS ONLY VISITING."' : 'TWENTY TWO PAIRS OF SHOES'; r.good = true; r.nt = 1.2; r.att += .12; S.spark(x, y, true); E.cap('Back to the lesson. Hold Explain.'); } return; }
      const k = [0, 1, 2, 3, 4, 5, 6, 7].find(i => { const [px, py] = pos(i); return x >= px - 6 && x <= px + 20 && y >= py - 10 && y <= py + 20; });
      if (k !== undefined) { if (r.stage === 'ask') return this.pick(r, k, S); if (r.dream === k) { r.dream = -1; r.dreamAt = 9; r.att += .06; r.note = '"WHAT DO YOU THINK?"'; r.good = true; r.nt = .9; S.spark(x, y, true); } return; }
      if (r.stage === 'talk' && K.hit(TALK, x, y, 4)) r.hold = true;
    },
    up(r) { r.hold = false; },
    want(r) {
      if (r.evt) { if (r.evt.out > 0) return { ready: false }; const b = r.evt.kind === 'wasp' ? WIN : DOOR; return { type: 'tap', x: b[0] + b[2] / 2, y: b[1] + b[3] / 2, ready: !r.hold }; }
      if (r.stage === 'ask') { const k = r.know >= 0 ? r.know : (r.hands.find(h => !r.ans[h]) !== undefined ? r.hands.find(h => !r.ans[h]) : r.hands[0]), [x, y] = pos(k); return { type: 'tap', x: x + 6, y: y + 6, ready: r.askT < fuse - .3 }; }
      if (r.dream >= 0) { const [x, y] = pos(r.dream); return r.hold ? { type: 'hold', x: 90, y: 100, ready: true, release: true } : { type: 'tap', x: x + 6, y: y + 6, ready: true }; }
      return { type: 'hold', x: 90, y: 100, ready: true, release: false };
    },
  });
}

/* ---------- 3. marking: a star or a try-again on every line ---------- */
function mark(E, ctx) {
  const lv = ctx.level, rub = lv >= 3, names = K.sample(CLASS, 2), GR = k => [6 + k * 57, 126, 54, 20], GL = ['5: GOLD STAR', '3-4: GOOD TRY', '0-2: SEE ME'];
  E.cap(rub ? 'Tap the star for a right answer, the cross for a wrong one. Then the stamp the score earns.' : 'Tap the star for a right answer, the cross for a wrong one.');
  const BX = (i, w) => [w ? 150 : 126, 30 + i * 17, 20, 15];
  return rounds(E, { n: 2, time: rub ? 20 : 16, by: 8,
    make(i) {
      const rows = [], nw = K.irnd(1, 3), wrong = K.sample([0, 1, 2, 3, 4], nw);
      for (let k = 0; k < 5; k++) { const bad = wrong.includes(k);
        if (lv >= 2 && k % 2 === i % 2) { const w = K.pick(SPELL.filter(s => !rows.some(q => q.t.startsWith(s[0])))); rows.push({ t: w[0] + ':', a: bad ? w[1] : w[0], ok: !bad }); }
        else { const minus = lv >= 2 && Math.random() < .4, a = K.irnd(lv >= 3 ? 6 : 2, lv >= 3 ? 19 : 9), b = K.irnd(2, minus ? a - 1 || 1 : 9), v = minus ? a - b : a + b; rows.push({ t: a + (minus ? ' - ' : ' + ') + b + ' =', a: String(bad ? v + K.pick([-2, -1, 1, 2, 10].filter(d => v + d >= 0)) : v), ok: !bad }); } }
      return { rows, m: rows.map(() => 0), who: names[i], grade: -1, right: 5 - nw };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#b08050'); K.card(g, 4, 10, 172, 110, '#fff'); T(g, 'NAME: ' + r.who, 8, 14, '#4f7df0'); T(g, 'STAR', 136, 22, '#a07a10', { align: 'c' }); T(g, 'TRY', 160, 22, BAD, { align: 'c' }); R(g, 6, 27, 168, 1, '#c8d0d8');
      r.rows.forEach((q, i) => { const y = 30 + i * 17; T(g, q.t, 8, y + 5, INK); T(g, q.a, 118, y + 5, '#4f7df0', { align: 'r' }); const a = BX(i, 0), b = BX(i, 1), res = S.fb > 0; box(g, a[0], a[1], a[2], a[3], r.m[i] === 1 ? '#ffe9a8' : '#f5f7f8', res && q.ok ? GOOD : INK); box(g, b[0], b[1], b[2], b[3], r.m[i] === 2 ? '#ffd0c8' : '#f5f7f8', res && !q.ok ? GOOD : INK);
        if (r.m[i] === 1) K.sprite(g, ['..a..', '..a..', 'aaaaa', '.aaa.', '.a.a.', 'a...a'], { a: '#e0a020' }, a[0] + 5, a[1] + 3, 2); if (r.m[i] === 2) tick(g, b[0] + 6, b[1] + 5, false); });
      if (rub) { const all = r.m.every(Boolean); GL.forEach((l, k) => K.btn(g, GR(k), l.split(': ')[1], { dim: !all, col: r.grade === k ? '#ffe9a8' : '#fff4dc' })); GL.forEach((l, k) => T(g, l.split(':')[0], GR(k)[0] + 27, 149, '#fff4dc', { align: 'c' })); }
    },
    done(r, S) { const ok = r.rows.filter((q, i) => (r.m[i] === 1) === q.ok).length, g = r.right === 5 ? 0 : r.right >= 3 ? 1 : 2, q = ok / 5 * (rub && r.grade !== g ? .8 : 1); S.end(q, q >= 1 ? K.pick(['MARKED. FAIRLY.', 'A STAR WHERE IT IS DUE', 'DONE, IN GREEN INK']) : ok < 5 ? (5 - ok) + ' MARKED WRONG. SEE THE GREEN.' : 'RIGHT MARKS, WRONG STAMP'); },
    down(r, x, y, S) {
      if (rub && r.m.every(Boolean)) { const k = [0, 1, 2].find(i => K.hit(GR(i), x, y, 1)); if (k !== undefined) { r.grade = k; S.spark(x, y, true); return this.done(r, S); } }
      for (let i = 0; i < 5; i++) for (let w = 0; w < 2; w++) if (K.hit(BX(i, w), x, y, 1)) { r.m[i] = w + 1; S.spark(x, y, (w === 0) === r.rows[i].ok); if (!rub && r.m.every(Boolean)) this.done(r, S); return; }
    },
    timeout(r, S) { if (r.m.some(Boolean)) this.done(r, S); },
    want(r) { const i = r.rows.findIndex((q, k) => (r.m[k] === 1) !== q.ok || !r.m[k]); if (i >= 0) { const b = BX(i, r.rows[i].ok ? 0 : 1); return { type: 'tap', x: b[0] + 10, y: b[1] + 7, ready: true }; } const b = GR(r.right === 5 ? 0 : r.right >= 3 ? 1 : 2); return { type: 'tap', x: b[0] + 27, y: b[1] + 10, ready: true }; },
  });
}

/* ---------- 4. Twiglet: the twig that is breathing ---------- */
function twig(E, ctx) {
  const lv = ctx.level;
  E.cap('Twiglet is a stick insect. Find the twig that is breathing and tap it.');
  return rounds(E, { n: 3, time: 9, by: 96,
    make(i) { const n = 6 + i * 3 + (lv >= 3 ? 2 : 0), tw = []; let g = 0; while (tw.length < n && g++ < 300) { const t = { x: K.irnd(22, 158), y: K.irnd(24, 84), a: K.rnd(-1.1, 1.1), l: K.irnd(8, 13) }; if (!tw.some(q => Math.hypot(q.x - t.x, q.y - t.y) < 17)) tw.push(t); } return { tw, me: K.irnd(0, tw.length - 1), err: 0, bz: -1, bt: 0, ph: K.rnd(0, 3) }; },
    update(r, dt) { r.bt = Math.max(0, r.bt - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#5b5566'); box(g, 6, 12, 168, 92, '#dfeedd'); R(g, 8, 14, 3, 88, '#ffffff88'); R(g, 7, 94, 166, 9, '#8a6242'); K.line(g, 14, 96, 70, 30, '#7a5a3c', 3); K.line(g, 70, 30, 160, 44, '#7a5a3c', 2); K.line(g, 96, 96, 130, 40, '#7a5a3c', 2);
      for (let k = 0; k < 7; k++) { const x = 20 + k * 22, y = 20 + (k * 37) % 60; K.disc(g, x, y, 4, '#6cc050'); K.disc(g, x + 5, y + 3, 3, '#3a8a30'); }
      r.tw.forEach((t, k) => { const me = k === r.me, per = lv >= 3 ? 1.6 : 1.1, br = me && S.fb <= 0 && ((S.age + r.ph) % per) < .28 ? 1 : 0, dx = Math.cos(t.a) * t.l, dy = Math.sin(t.a) * t.l, c = r.bz === k && r.bt > 0 ? BAD : (S.fb > 0 && me ? GOOD : '#8a6a3a'); K.line(g, t.x - dx, t.y - dy + br, t.x + dx, t.y + dy + br, c, 2);
        if (me) { R(g, t.x - dx * .4, t.y - dy * .4 + 1 + br, 1, 2 + br, c); R(g, t.x + dx * .4, t.y + dy * .4 + 1 + br, 1, 2 + br, c); if (S.fb > 0) { R(g, t.x + dx - 1, t.y + dy - 2, 1, 1, INK); } } });
    },
    down(r, x, y, S) {
      let b = -1, bd = 12; r.tw.forEach((t, k) => { const d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; b = k; } }); if (b < 0) return;
      if (b === r.me) { S.spark(x, y, true); S.end(Math.max(.3, 1 - .4 * r.err), r.err ? 'THERE HE IS. AT LAST.' : K.pick(['THERE: THE TWIG THAT BREATHES', 'HE IS IN. CHECK AGAIN. YES.', 'TWIGLET, PRESENT'])); } else { r.err++; r.bz = b; r.bt = .5; S.spark(x, y, false); }
    },
    want(r) { const t = r.tw[r.me]; return { type: 'tap', x: t.x, y: t.y, ready: r.bt <= 0 }; },
  });
}

/* ---------- 5. hear a reader: one finger under the words (tier 2) ---------- */
function reading(E, ctx) {
  const lv = ctx.level, deck = K.sample(READ, 2), seed = K.irnd(1, 4000), base = K.lerp(1.05, .8, E.d);
  E.cap('Keep your finger under the word the child is reading. Go at the child\'s pace, not yours.');
  return rounds(E, { n: 2, time: 17, steady: true, by: 8,
    make(i) {
      const W = []; deck[i].forEach((ln, li) => { let x = 90 - K.textW(ln, 2) / 2; ln.split(' ').forEach(w => { W.push({ w, x, y: 44 + li * 22, wd: K.textW(w, 2), d: base * (w.length > 6 ? 1.7 : w.length > 4 ? 1.2 : 1) }); x += K.textW(w, 2) + 8; }); });
      const st = K.irnd(1, W.length - 1); W[st].d *= lv >= 3 ? 2.6 : 2; W[st].stuck = true; let t = 1.2; W.forEach(w => { w.t0 = t; t += w.d; }); return { W, end: t, on: 0, pt: null, face: seed + i * 41 };
    },
    cur: (r, S) => r.W.findIndex(w => S.age >= w.t0 && S.age < w.t0 + w.d),
    update(r, dt, S) { const c = this.cur(r, S); if (c >= 0 && r.pt) { const w = r.W[c]; if (r.pt[0] >= w.x - 5 && r.pt[0] <= w.x + w.wd + 5 && r.pt[1] >= w.y - 6 && r.pt[1] <= w.y + 24) r.on += dt; } if (S.age >= r.end) { const q = K.clamp(r.on / (r.end - 1.2) * 1.12); S.end(q, q >= .85 ? K.pick(['"I READ IT ALL!"', 'ONE FINGER, EVERY WORD', 'A WHOLE PAGE. A STAR.']) : q >= .5 ? 'YOU LOST THE PLACE NOW AND THEN' : 'THE FINGER RAN AHEAD'); } },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#b08050'); K.card(g, 6, 30, 168, 62, '#fff'); R(g, 89, 31, 2, 60, '#e8e0d0'); const c = this.cur(r, S);
      r.W.forEach((w, k) => { T(g, w.w, w.x, w.y, k < c || (c < 0 && S.age >= r.end) ? '#9a8f80' : INK, { s: 2 }); if (k === c) R(g, w.x, w.y + 12, w.wd, 2, '#4f7df0'); });
      K.face(g, 8, 11, r.face, c >= 0 && r.W[c].stuck ? -1 : 1); if (c >= 0) { const w = r.W[c], stuck = w.stuck && (S.age - w.t0) < w.d * .6; K.bubble(g, 24, 9, 110, [stuck ? w.w[0] + '... ' + w.w[0] + '...' : w.w], { tail: false }); } else if (S.age < 1.2) T(g, 'READY...', 26, 14, '#fff4dc');
      if (r.pt) { box(g, r.pt[0] - 3, r.pt[1] + 4, 7, 14, '#f1c7a5'); R(g, r.pt[0] - 2, r.pt[1] + 5, 5, 3, '#ffe0d0'); } K.bar(g, 140, 12, 36, r.on / Math.max(.1, Math.min(S.age, r.end) - 1.2), GOLD);
    },
    down(r, x, y) { r.pt = [x, y]; },
    move(r, x, y) { if (r.pt) r.pt = [x, y]; },
    up(r) { r.pt = null; },
    want(r, S) { const c = this.cur(r, S); if (c < 0) return r.pt ? { type: 'hold', x: 90, y: 60, ready: true, release: true } : { ready: false }; const w = r.W[c], x = w.x + w.wd / 2, y = w.y + 14, here = r.pt && Math.abs(r.pt[0] - x) < 4 && Math.abs(r.pt[1] - y) < 6; return { type: 'hold', x, y, ready: true, release: !!r.pt && !here }; },
  });
}

/* ---------- 6. circle time: thank you, next (tier 2) ---------- */
function carpet(E, ctx) {
  const lv = ctx.level, deck = K.sample(NEWS, 4), sd = seeds(4), NEXT = [44, 90, 92, 16], names = K.sample(CLASS, 4), wps = K.lerp(.34, .26, E.d);
  E.cap('One thing each. Say "Thank you, next" after the full stop. Never in the middle. Not too late either.');
  return rounds(E, { n: 4, time: 11, steady: true, by: 8, pause: .7,
    make(i) {
      const shy = lv >= 2 && i === 2, parts = shy ? ['...', '(HOLDS UP A DRAWING.)'] : deck[i], segs = []; let t = .7;
      parts.forEach((p, k) => { const w = p.split(' '), d = shy && k === 0 ? 2.4 : w.length * wps; segs.push({ w, t0: t, t1: t + d, shy: shy && k === 0 }); t += d + (k < parts.length - 1 ? (lv >= 3 ? .9 : 1.5) : 0); });
      return { segs, who: names[i], face: sd[i], end: t };
    },
    state(r, S) { const a = S.age; for (let k = 0; k < r.segs.length; k++) { const s = r.segs[k]; if (a < s.t0) return ['gap', k]; if (a < s.t1) return ['talk', k]; } return ['done', r.segs.length - 1]; },
    update(r, dt, S) { if (S.age > r.end + 2.2) S.end(.2, 'THE CIRCLE STARTED TO FIDGET'); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#e8dcc0'); K.disc(g, 90, 70, 58, '#c04a3a'); K.disc(g, 90, 70, 54, '#d86a4a'); R(g, 0, 86, 180, 24, '#e8dcc0');
      [0, 1, 2, 3].forEach(k => { const x = 20 + k * 44, cur = k === S.i; K.face(g, x, cur ? 58 : 64, sd[k], k < S.i ? 1 : 0); if (cur) { K.disc(g, x + 16, 70, 3, '#f6d3b3'); K.ring(g, x + 16, 70, 4, '#c9962f', 1); T(g, r.who, x + 6, 78, '#fff', { align: 'c', bg: INK }); } });
      const [st, k] = this.state(r, S), lines = []; for (let q = 0; q <= k; q++) { const s = r.segs[q]; if (S.age < s.t0) break; const n = s.shy ? 1 : Math.min(s.w.length, Math.floor((S.age - s.t0) / wps) + 1); lines.push(s.w.slice(0, n).join(' ')); }
      if (lines.length) K.bubble(g, 14, 12, 152, lines.slice(-3).map(l => l.slice(0, 36)), { tail: false }); else T(g, r.who + ' HAS THE SHELL', 90, 12, INK, { align: 'c', bg: PAPER });
      K.btn(g, NEXT, 'THANK YOU, NEXT', { col: st === 'talk' ? '#fff' : '#ffd84a' });
    },
    down(r, x, y, S) {
      if (!K.hit(NEXT, x, y, 3)) return; const [st, k] = this.state(r, S), a = S.age;
      if (st === 'talk' || (st === 'gap' && k === 0) || (st === 'gap' && r.segs[k - 1].shy)) { S.spark(x, y, false); S.end(.2, st === 'talk' && !r.segs[k].shy ? 'CUT OFF IN THE MIDDLE' : 'GIVE THEM A MOMENT'); return; }
      const late = st === 'done' ? a - r.end : 0; S.spark(x, y, true); S.end(late > 1.4 ? .7 : 1, late > 1.4 ? 'A LONG SILENCE, THEN ON' : K.pick(['"THANK YOU. NEXT."', 'ONE THING EACH', 'THE SHELL MOVES ON']));
    },
    want(r, S) { const [st, k] = this.state(r, S); return { type: 'tap', x: NEXT[0] + 46, y: NEXT[1] + 8, ready: st === 'done' || (st === 'gap' && k > 0 && !r.segs[k - 1].shy && S.age > r.segs[k - 1].t1 + .25) }; },
  });
}

/* ---------- 7. the seating plan (tier 3, a responsibility game) ---------- */
function seating(E, ctx) {
  const lv = ctx.level, names = K.sample(CLASS, 6).map(n => n.slice(0, 6)), sd = seeds(6), SEAT = [[58, 32], [100, 32], [20, 64], [62, 64], [100, 64], [142, 64]], DONE = [122, 9, 54, 15], desk = s => (s < 2 ? 0 : s < 4 ? 1 : 2);
  E.cap('Drag a child onto another seat to swap them. Make every rule on the list true.');
  return rounds(E, { n: 1, time: 48, by: 146, pause: 1.3,
    make() {
      const sol = K.shuffle([0, 1, 2, 3, 4, 5]), at = k => sol.indexOf(k), rules = [], kids = K.shuffle([0, 1, 2, 3, 4, 5]);
      const mate = k => sol[at(k) ^ 1]; rules.push({ t: 'T', a: kids[0], b: mate(kids[0]) }); const fr = sol[K.irnd(0, 1)]; rules.push({ t: 'F', a: fr });
      const ap = kids.filter(k => k !== kids[0] && k !== mate(kids[0])); let a = ap[0], b = ap.find(k => desk(at(k)) !== desk(at(a))); rules.push({ t: 'A', a, b }); if (lv >= 4) { const c = ap.find(k => k !== a && k !== b && desk(at(k)) !== desk(at(b))); if (c !== undefined) rules.push({ t: 'A', a: b, b: c }); const bk = sol[K.irnd(2, 5)]; if (bk !== fr) rules.push({ t: 'B', a: bk }); }
      let arr, g = 0; const r = { sol, rules, arr: null, drag: null }; do { arr = K.shuffle([0, 1, 2, 3, 4, 5]); r.arr = arr; } while (rules.filter(q => this.ok(r, q)).length > rules.length - 2 && g++ < 100); return r;
    },
    ok(r, q) { const p = k => r.arr.indexOf(k); return q.t === 'T' ? desk(p(q.a)) === desk(p(q.b)) : q.t === 'A' ? desk(p(q.a)) !== desk(p(q.b)) : q.t === 'F' ? p(q.a) < 2 : p(q.a) >= 2; },
    txt: q => (q.t === 'T' ? names[q.a] + ' + ' + names[q.b] + ': SHARE A DESK' : q.t === 'A' ? names[q.a] + ' + ' + names[q.b] + ': NOT ONE DESK' : q.t === 'F' ? names[q.a] + ': AT THE FRONT' : names[q.a] + ': NOT AT THE FRONT'),
    seatAt: (x, y) => SEAT.findIndex(s => x >= s[0] - 12 && x <= s[0] + 26 && y >= s[1] - 8 && y <= s[1] + 26),
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#e8dcc0'); box(g, 44, 10, 70, 10, '#2f5a48'); T(g, 'THE BOARD', 79, 13, '#cfe8d8', { align: 'c' }); const all = r.rules.every(q => this.ok(r, q)); K.btn(g, DONE, 'DONE', { col: all ? '#ffd84a' : '#fff' });
      [[52, 44, 68], [14, 76, 68], [94, 76, 68]].forEach(d => box(g, d[0], d[1], d[2], 9, '#b08050'));
      SEAT.forEach((s, i) => { const k = r.arr[i]; if (r.drag && r.drag.from === i) { box(g, s[0] - 2, s[1] - 2, 16, 16, '#d8cdb8', '#b0a590'); return; } K.face(g, s[0], s[1], sd[k], 0); T(g, names[k], s[0] + 6, s[1] + 22, INK, { align: 'c' }); });
      if (r.drag) { const k = r.arr[r.drag.from]; K.face(g, r.drag.x - 6, r.drag.y - 8, sd[k], 1); const to = this.seatAt(r.drag.x, r.drag.y); if (to >= 0 && to !== r.drag.from) K.ring(g, SEAT[to][0] + 6, SEAT[to][1] + 6, 11, GOLD, 2); }
      K.card(g, 4, 98, 172, 10 + r.rules.length * 9, PAPER); T(g, 'MR. CALLOWAY\'S NOTES', 8, 101, '#b8452f'); r.rules.forEach((q, k) => { const ok = this.ok(r, q); tick(g, 8, 111 + k * 9, ok); T(g, this.txt(q), 20, 110 + k * 9, ok ? '#3a7a34' : INK); });
    },
    down(r, x, y, S) { if (K.hit(DONE, x, y, 2)) return this.finish(r, S); const s = this.seatAt(x, y); if (s >= 0) r.drag = { from: s, x, y }; },
    move(r, x, y) { if (r.drag) { r.drag.x = x; r.drag.y = y; } },
    up(r, x, y, S) { const d = r.drag; r.drag = null; if (!d) return; const to = this.seatAt(x, y); if (to < 0 || to === d.from) return; [r.arr[d.from], r.arr[to]] = [r.arr[to], r.arr[d.from]]; S.spark(SEAT[to][0] + 6, SEAT[to][1] + 6, true); },
    finish(r, S) { const n = r.rules.filter(q => this.ok(r, q)).length, f = n / r.rules.length; S.end(f >= 1 ? 1 : f * .75, f >= 1 ? K.pick(['A PLAN THAT KEEPS THE PEACE', 'DIPLOMACY, IN SMALL CHAIRS', 'MR. CALLOWAY PINS IT UP']) : (r.rules.length - n) + ' OF THE NOTES STILL BROKEN'); },
    timeout(r, S) { this.finish(r, S); },
    want(r) { if (r.drag) return { ready: false }; const i = r.arr.findIndex((k, s) => k !== r.sol[s]); if (i < 0 || r.rules.every(q => this.ok(r, q))) return { type: 'tap', x: DONE[0] + 27, y: DONE[1] + 7, ready: true }; const j = r.arr.indexOf(r.sol[i]); return { type: 'drag', x: SEAT[j][0] + 6, y: SEAT[j][1] + 8, tx: SEAT[i][0] + 6, ty: SEAT[i][1] + 8, ready: true }; },
  });
}

/* ---------- 8. parents' evening: good, hard, what to do (tier 3, a responsibility game) ---------- */
function parents(E, ctx) {
  const SUBS = Object.keys(SUBJ), SAY = [118, 46, 58, 16], seed = K.irnd(1, 4000), kids = K.sample(CLASS, 2), asks = K.sample(ASKP, 2), CY = k => 66 + k * 15, SX = k => [4 + k * 38, 46, 36, 16];
  E.cap('Read the record. Say a TRUE good thing first, then the TRUE hard thing, then a step that helps with it.');
  return rounds(E, { n: 2, time: 22, by: 8,
    make(i) {
      const [strong, weak, mid] = K.sample(SUBS, 3), other = K.pick(SUBS.filter(s => s !== weak && s !== strong));
      const cards = K.shuffle([{ t: SUBJ[strong][0], k: 0 }, { t: SUBJ[weak][0], k: -1 }, { t: SUBJ[weak][1], k: 1 }, { t: K.pick(['BEHIND IN EVERYTHING, FRANKLY', 'ALL FINE. NOTHING TO REPORT.']), k: -1 }, { t: SUBJ[weak][2], k: 2 }, { t: SUBJ[other][2], k: -1 }]);
      return { rec: [[strong, 'STRONG'], [weak, 'WOBBLY'], [mid, 'FINE']], cards, slots: [-1, -1, -1], kid: kids[i], ask: asks[i], face: seed + i * 67 };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#3b4a7a'); K.card(g, 4, 10, 84, 32, PAPER); T(g, 'RECORD: ' + r.kid, 8, 13, '#b8452f'); r.rec.forEach((q, k) => { T(g, q[0], 8, 21 + k * 7, INK); T(g, q[1], 85, 21 + k * 7, q[1] === 'STRONG' ? '#3a7a34' : q[1] === 'WOBBLY' ? '#b8452f' : '#7a6a55', { align: 'r' }); });
      const ok = S.fb > 0 && S.ok; K.face(g, 94, 12, r.face, S.fb > 0 ? (ok ? 1 : -1) : 0); K.face(g, 108, 13, r.face + 913, S.fb > 0 ? (ok ? 1 : -1) : 0); K.bubble(g, 92, 27, 86, K.wrap(r.ask, 20).slice(0, 2), { tail: false });
      ['FIRST', 'THEN', 'LAST'].forEach((l, k) => { const b = SX(k), c = r.slots[k]; box(g, b[0], b[1], b[2], b[3], c >= 0 ? '#ffe9a8' : '#5a6aa0', S.fb > 0 ? (c >= 0 && r.cards[c].k === k ? GOOD : BAD) : INK); T(g, l, b[0] + 18, b[1] + 6, c >= 0 ? INK : '#cfd6ff', { align: 'c' }); if (c >= 0) tick(g, b[0] + 27, b[1] + 1, true); });
      K.btn(g, SAY, 'SAY IT', { col: r.slots.every(v => v >= 0) ? '#ffd84a' : '#fff', dim: r.slots.some(v => v < 0) });
      r.cards.forEach((c, k) => { const y = CY(k), at = r.slots.indexOf(k); box(g, 4, y, 172, 14, at >= 0 ? '#ffe9a8' : PAPER, S.fb > 0 && c.k >= 0 ? GOOD : INK); T(g, c.t, 22, y + 5, INK); if (at >= 0) { K.disc(g, 12, y + 7, 5, '#b8452f'); T(g, at + 1, 11, y + 5, '#fff'); } });
    },
    down(r, x, y, S) {
      if (K.hit(SAY, x, y, 2)) { if (r.slots.some(v => v < 0)) return; const n = r.slots.filter((c, k) => r.cards[c].k === k).length; S.spark(x, y, n === 3); S.end(n / 3, n === 3 ? K.pick(['THEY LEAVE WITH A PLAN', '"THANK YOU. THAT HELPS."', 'TRUE, KIND AND USEFUL']) : r.slots.some(c => r.cards[c].k < 0) ? 'ONE OF THOSE WAS NOT TRUE, OR NOT KIND' : 'TRUE THINGS, IN THE WRONG ORDER'); return; }
      for (let k = 0; k < 3; k++) if (K.hit(SX(k), x, y, 1) && r.slots[k] >= 0) { r.slots[k] = -1; return; }
      const k = Math.floor((y - 66) / 15); if (y < 66 || k < 0 || k >= r.cards.length) return; const at = r.slots.indexOf(k); if (at >= 0) { r.slots[at] = -1; return; } const f = r.slots.indexOf(-1); if (f >= 0) { r.slots[f] = k; S.spark(12, CY(k) + 7, true); }
    },
    want(r) {
      for (let k = 0; k < 3; k++) { const c = r.slots[k]; if (c >= 0 && r.cards[c].k !== k) return { type: 'tap', x: SX(k)[0] + 18, y: 54, ready: true }; }
      const f = r.slots.indexOf(-1); if (f < 0) return { type: 'tap', x: SAY[0] + 29, y: SAY[1] + 8, ready: true }; return { type: 'tap', x: 90, y: CY(r.cards.findIndex(c => c.k === f)) + 7, ready: true };
    },
  });
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'teacher',
  tiers: [
    { name: 'Classroom aide', does: 'Take the register, help take the lesson, mark the worksheets, look after Twiglet',
      tease: [{ who: 'calloway', text: 'Assistants hear the readers. One child, one book, one finger under the words.' }, { who: 'jules', text: 'Circle time is yours when you move up. One thing each. Juniper has nine things.' },
        { who: 'whitlow', text: 'Soon you will sit on the small chair and hear a child read. It is the best seat in the school.' }, { who: 'calloway', text: 'Somebody will have to lead the carpet when I am away. Practice your "thank you, next".' }] },
    { name: 'Teaching assistant', does: 'Hear a reader, lead circle time',
      tease: [{ who: 'whitlow', text: 'A teacher draws the seating plan. It is diplomacy, with smaller chairs.' }, { who: 'calloway', text: 'Parents\' evening: the true good thing first. Then the true hard thing. Then what to do.' },
        { who: 'jules', text: 'Who sits by whom is the whole of teaching. You will see.' }, { who: 'nguyen', text: 'On parents\' evening I put out the big chairs. You will be in one of them soon.' }] },
    { name: 'Teacher', does: 'Draw up the seating plan, take parents\' evening' },
  ],
  tasks: [
    { id: 'register', name: 'Take the Register', station: 'class_carpet', minutes: 4, anim: 'talk', bonus: .75 },
    { id: 'circle', name: 'Lead Circle Time', station: 'class_carpet', minutes: 6, anim: 'sit', bonus: 1.25, tier: 2 },
    { id: 'seating_plan', name: 'Draw the Seating Plan', station: 'class_desks', minutes: 8, anim: 'work', bonus: 2.5, tier: 3 },
    { id: 'parents_eve', name: 'Parents\' Evening', station: 'class_board', minutes: 10, anim: 'talk', bonus: 3, tier: 3 },
  ],
  games: {
    register: { title: 'The Register', hint: 'Learn the names. Then tap who is called.', tier: 1, make: register },
    lesson: { title: 'The Lesson', hint: 'Explain. Then ask somebody new.', tier: 1, verdicts: ['Ayo asked "why" 40 times', 'They mostly listened', 'A good lesson', 'Everybody was asked'], make: lesson },
    mark: { title: 'Marking', hint: 'A star for right, a cross for wrong.', tier: 1, tall: true, make: mark },
    twig: { title: 'Twiglet', hint: 'Tap the twig that is breathing.', tier: 1, make: twig },
    reading: { title: 'Hear a Reader', hint: 'Keep a finger under the word being read.', tier: 2, make: reading },
    carpet: { title: 'Circle Time', hint: '"Thank you, next" after the full stop.', tier: 2, make: carpet },
    seating: { title: 'The Seating Plan', hint: 'Drag children to swap seats.', tier: 3, tall: true, make: seating },
    parents: { title: 'Parents\' Evening', hint: 'Good thing, hard thing, what to do.', tier: 3, tall: true, make: parents },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier; let tooth = false;
    const reg = title => ({ title, steps: [s('register', { game: 'register' })] });
    const tw = title => ({ title, steps: [s('nature', { game: 'twig' })] });
    const les = title => { const L = K.pick(LESSONS); return { title: title || 'A lesson: ' + L[0].toLowerCase(), steps: [s('lesson', { game: 'lesson', data: { topic: L[0] } })] }; };
    const mk = title => ({ title, steps: [s('mark', { any: 1, game: 'mark' })] });
    const reader = () => ({ title: 'A reader is waiting', steps: [s('reading', { game: 'reading' })] });
    const toothT = { id: 'tooth', filler: 1, when: () => !tooth, make: () => { tooth = true; return { title: 'Somebody has lost a tooth', steps: [s('mark', { any: 1, name: 'An Envelope, a Name, and Ceremony' })] }; } };
    const tidy = { id: 'tidy', filler: 1, make: () => ({ title: 'A quiet minute', steps: [s('mark', { any: 1, name: 'Sharpen the Pencils' })] }) };
    return [
      { id: 'open', name: 'The morning bell', share: .13, say: 'Principal Whitlow: "Good morning, Maplewood. It is a new day. Nobody has done anything wrong in it yet."',
        must: [{ id: 'reg', make: () => reg('The register') }, { id: 'twig', make: () => tw('Is Twiglet in the tank?') }] },
      { id: 'morning', name: 'Morning lessons', share: .25, say: 'Mr. Calloway: "Never \'who wants to?\'. Always \'who can show me?\'."',
        must: [{ id: 'lesson', par: true, make: () => les() }],
        stream: [{ id: 'mark', every: [30, 40], first: 20, make: () => mk('Worksheets from table two') }, { id: 'read', tier: 2, every: [40, 55], first: 30, make: reader }, toothT, tidy] },
      { id: 'rush', name: 'The lesson before lunch', share: .22, say: 'Juniper: "I have got my hand up. It has been up for a while. I can keep it up."',
        must: [{ id: 'lesson', par: true, make: () => les() }],
        stream: [{ id: 'mark', every: [24, 32], first: 14, make: () => mk('The spelling test') }, { id: 'read', tier: 2, every: [36, 48], first: 22, make: reader }, tidy] },
      { id: 'lull', name: 'After lunch', share: .2, say: 'Nora: "Your lot were so quiet that I checked through the window. You were all reading. I felt robbed."',
        must: [t >= 2 ? { id: 'circle', par: true, make: () => ({ title: 'Circle time: one thing each', steps: [s('circle', { game: 'carpet' })] }) } : { id: 'pile', par: true, make: () => mk('The lunch pile of worksheets') },
          { id: 'seats', tier: 3, par: true, make: () => ({ title: 'Mr. Calloway wants a new seating plan', steps: [s('seating_plan', { any: 1, game: 'seating' })] }) }],
        stream: [{ id: 'read', tier: 2, every: [40, 50], first: 25, make: reader }, toothT, tidy] },
      { id: 'close', name: 'Home time', share: .2, say: 'Mr. Calloway: "If you\'re counting heads, count shoes instead. They hold still."',
        must: [{ id: 'leaves', make: () => tw('Fresh leaves for Twiglet') }, { id: 'line', make: () => reg('The home-time line') }, { id: 'parents', tier: 3, make: () => ({ title: 'Parents\' evening: two families', steps: [s('parents_eve', { game: 'parents' })] }) }],
        stream: [{ id: 'endf', filler: 1, make: () => ({ title: 'A quiet minute', steps: [s('mark', { any: 1, name: 'Sharpen the Pencils' })] }) }] },
    ];
  },
  goals: [
    { id: 'names', text: 'Know every name at the register', bonus: 4, test: s => s.count('register') > 0 && s.min('register') >= .95 },
    { id: 'fair', text: 'A fair lesson: somebody new every time', bonus: 5, test: s => s.count('lesson') > 0 && s.avg('lesson') >= .85 },
    { id: 'marks', text: 'Not one sheet marked wrong', bonus: 3, test: s => s.count('mark') > 0 && s.min('mark') >= .95 },
    { id: 'twig', text: 'Twiglet found at the first look', bonus: 3, test: s => s.count('twig') > 0 && s.min('twig') >= .85 },
    { id: 'lists', text: 'Finish the morning bell and the home-time lists', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'reader', tier: 2, text: 'A reader who never lost the place', bonus: 4, test: s => s.best('reading') >= .85 },
    { id: 'circle', tier: 2, text: 'Circle time: nobody cut off', bonus: 4, test: s => s.count('carpet') > 0 && s.min('carpet') >= .8 },
    { id: 'plan', tier: 3, text: 'A seating plan that keeps every note', bonus: 5, test: s => s.best('seating') >= .85 },
    { id: 'eve', tier: 3, text: 'Both families leave with a plan', bonus: 5, test: s => s.count('parents') > 0 && s.min('parents') >= .95 },
  ],
  pace: 2.5,
};
export const order = 137;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  register: ["Mr. Calloway: \"Every name right. They noticed.\"", "Mr. Calloway: \"Wrong child. They will forgive you by lunch.\""],
  lesson: ["Mr. Calloway: \"Everybody got a turn. That is a lesson.\"", "Mr. Calloway: \"Same three hands again. Ask somebody new.\""],
  mark: ["Jules: \"Marked fair. The stars are earned.\"", "Jules: \"You starred a wrong one. Juniper will frame it.\""],
  twig: ["Jules: \"That is Twiglet. You found her.\"", "Jules: \"That was a twig. Twiglet is the one that breathes.\""],
  reading: ["Mr. Calloway: \"Your finger never left the word. Well heard.\"", "Mr. Calloway: \"You ran ahead. Stay with the reader.\""],
  carpet: ["Mr. Calloway: \"Everybody finished their thing. Even Juniper.\"", "Mr. Calloway: \"Wait for the full stop. Then thank them.\""],
  seating: ["Principal Whitlow: \"Peace at every table. Diplomacy.\"", "Principal Whitlow: \"Those two together? Brave. Try again.\""],
  parents: ["Principal Whitlow: \"Good, hard, and what to do. They left calm.\"", "Principal Whitlow: \"The good thing first. Always the good thing.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  register: ["calloway", "The names show over the children for a moment.", "Learn them while you can see them.", "Then tap each child as the register calls the name."],
  lesson: ["calloway", "Hold Explain until the idea has landed.", "Then call on a raised hand that has not answered yet.", "Tap a daydreamer to bring them back."],
  mark: ["jules", "Each answer is right or wrong.", "Tap the star for right, the cross for wrong.", "With a stamp row: then the stamp the score earns."],
  twig: ["jules", "Twiglet is a stick insect in a tank of twigs.", "Watch. One twig is breathing.", "Tap that one."],
  reading: ["calloway", "The child reads one word at a time.", "Keep your finger under the word being read.", "Go at the child's pace, never ahead."],
  carpet: ["calloway", "One child speaks. Wait for the full stop.", "Then press \"Thank you, next\".", "Not in the middle. Not too long after."],
  seating: ["whitlow", "The list says who must sit where.", "Drag a child onto another seat to swap them.", "Keep swapping until every rule is true."],
  parents: ["whitlow", "Read the child's record first.", "Say a TRUE good thing, then the TRUE hard thing.", "Finish with a step that helps with it."],
};
const FIRST = {"by": "whitlow", "hello": "A training day. The children will be gentle. Mostly.", "phases": {"open": "The morning bell. Learn their names.", "morning": "Morning lessons. Explain, then ask.", "rush": "The lesson before lunch. They are hungry.", "lull": "After lunch. Marking, quietly.", "close": "Home time. Count the coats."}, "bye": "Every child went home with the right coat. Well done."};
const WELCOME = [["calloway", "You hear readers and lead the carpet now. One finger, one full stop. I will sit in."], ["whitlow", "The seating plan and parents' evening are yours. Sit in the big chair."]];
export function init(G) { G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
