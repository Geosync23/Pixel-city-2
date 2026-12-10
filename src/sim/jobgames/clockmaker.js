// clockmaker.js — the CLOCKMAKER'S APPRENTICE (a QUIET job of round 2: data in src/story/newjobs/_clockmaker.js) as its own little game (docs/JOBS_OVERHAUL.md 9).
//
// DESIGN. The fantasy: a kiosk the size of a wardrobe by City Hall, forty-one clocks ticking, and Mr. Halloran who can hear the one that limps. Nothing here is
// fast. The core loop is LISTEN, THEN TOUCH: book a repair in by what it does wrong, find the wheels that carry old oil, bend the crutch until tick and tock are
// the same length, set the hands by the regulator. Over a shift: winding the shop, the morning repairs, the NOON COLLECTION (Mrs. Adeyemi's mantel clock,
// cleaned and set while she waits), the quiet bench, closing by the regulator. Tier 2 (Improver): lay out the going train in order and find the bent tooth under
// the loupe. Tier 3 (Journeyman): regulate a clock by arithmetic: so many seconds a day, so many turns of the nut. What people remember: tick... tock.
//
// GAMES (id, tier): strike 3 (count the strokes against the hands), tag 1 (the right ticket for what the clock does wrong), clean 1 (tap the wheels that carry old oil), beat 1 (bend the crutch until tick and
// tock are even; ALSO THE INTERVIEW TEST), sethands 1 (set the hands to the regulator), train 2 (tap the wheels from barrel to escape), loupe 2 (find the bent
// tooth), rate 3 (how many turns of the rating nut). THE SET PIECE: `mantel` (a `run` step, noted 'mantel'): clean at the bench -> beat -> hands.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { walkToStation, closing } from './_station_agent_kit.js';
import { choice, picks, order as inOrder, dial, ground, gearAt, hand } from './_quiet_kit.js';

const JOB = 'clockmaker', BRASS = '#d8a848', BRASSD = '#a87a2a', FELT = '#2f5d4a', WOOD = '#8a5a3a';
const face = (g, x, y, r, mins) => { K.disc(g, x, y, r + 2, BRASSD); K.disc(g, x, y, r, '#f4f0e8'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.2832; K.R(g, Math.round(x + Math.sin(a) * (r - 2)), Math.round(y - Math.cos(a) * (r - 2)), 1, 1, K.INK); } hand(g, x, y, r * .55, (mins / 720) * 6.2832, K.INK); hand(g, x, y, r * .85, ((mins % 60) / 60) * 6.2832, '#b8342e'); };
const hhmm = m => { m = ((m % 720) + 720) % 720; const h = Math.floor(m / 60) || 12; return h + ':' + String(m % 60).padStart(2, '0'); };

/* 1. book in a repair: what it does wrong -> the ticket */
const FAULT = [['IT TICKS LIKE A LIMP. TICK... TOCK.', 'OUT OF BEAT'], ['IT STOPS AT TEN PAST, EVERY DAY.', 'HANDS CATCHING'], ['IT WILL NOT RUN THE FULL WEEK.', 'NEEDS CLEANING'], ['IT GAINS TEN MINUTES A DAY.', 'NEEDS REGULATING'], ['IT STRIKES FOUR AT SIX O\'CLOCK.', 'STRIKE OUT OF STEP'], ['THE KEY TURNS AND TURNS. NOTHING.', 'BROKEN MAINSPRING']];
function tagGame(E) {
  let bag = [];
  return choice(E, { n: 3, secs: 12, cap: 'Listen to what the clock does wrong. Then tap the ticket Mr. Halloran would write.',
    round() { if (!bag.length) bag = K.shuffle(FAULT.map((_, i) => i)); const k = bag.pop(), opts = K.shuffle([FAULT[k][1]].concat(K.sample(FAULT.filter((_, i) => i !== k).map(f => f[1]), 2))); return { f: k, opts, k: opts.indexOf(FAULT[k][1]), seed: K.irnd(0, 99) }; },
    pic(g, r, S) { ground(g, '#e4d6b8', WOOD); K.face(g, 8, 10, 300 + r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0); K.bubble(g, 26, 6, 146, K.wrap(FAULT[r.f][0], 34), { tail: false }); face(g, 90, 46, 14, 130 + r.seed * 7); K.text(g, 'REPAIR TICKET:', 4, 62, '#5b4a3a'); } });
}
/* 2. clean a movement: the wheels that carry old oil */
function cleanGame(E) {
  return picks(E, { n: 3, secs: 12, cap: 'Old oil turns to glue. Tap every wheel that carries it: the dark, specked ones.',
    round() { const n = 7 + (E.d > .5 ? 1 : 0), spots = []; for (let i = 0; i < n; i++) { let p, t = 0; do { p = [K.irnd(14, 166), K.irnd(14, 92)]; } while (t++ < 60 && spots.some(s => Math.hypot(s.c[0] - p[0], s.c[1] - p[1]) < 27)); const rr = K.irnd(7, 11); spots.push({ c: p, rr, r: [p[0] - rr - 2, p[1] - rr - 2, rr * 2 + 4, rr * 2 + 4], hit: false, rot: Math.random() * 6 }); } K.sample(spots, 2 + (E.d > .4 ? 1 : 0)).forEach(s => { s.hit = true; }); return { spots }; },
    pic(g, r, S) { ground(g, FELT); for (const s of r.spots) { const clean = s.got && S.wait <= 0 ? true : s.got; gearAt(g, s.c[0], s.c[1], s.rr, s.hit && !clean ? BRASSD : BRASS, 10, s.rot + (s.hit ? 0 : S.e * .4)); if (s.hit && !clean) for (let i = 0; i < 5; i++) K.R(g, s.c[0] + Math.round(Math.cos(i * 2.2 + s.rot) * s.rr * .6), s.c[1] + Math.round(Math.sin(i * 2.2 + s.rot) * s.rr * .6), 2, 2, '#3a2a22'); } } });
}
/* 3. set it in beat (also the interview test) */
function beatGame(E) {
  return dial(E, { n: 3, secs: 13, minus: 'BEND LEFT', plus: 'BEND RIGHT', there: 'EVEN. LEAVE IT.', cap: 'Tick and tock must be the same length. Bend the crutch a hair at a time until the two bars match.',
    round() { return { v: K.pick([-1, 1]) * K.irnd(2, 3 + Math.round(E.d * 2)), target: 0, tol: 0, step: 1 }; },
    pic(g, r, S) { ground(g, '#3a2a22'); K.R(g, 62, 2, 56, 64, '#5e3c26'); K.R(g, 66, 6, 48, 56, '#2a2733'); const ph = Math.sin(S.e * 4) * (1 + r.v * .12), bx = 90 + Math.round(ph * 16); K.line(g, 90 + r.v, 8, bx, 50, BRASS); K.disc(g, bx, 52, 5, BRASS);
      const a = 24 + r.v * 4, b = 24 - r.v * 4; K.text(g, 'TICK', 4, 20, '#f4e9cf'); K.R(g, 4, 28, a, 6, Math.sin(S.e * 4) > 0 ? '#f2c230' : '#8a7a4a'); K.text(g, 'TOCK', 124, 20, '#f4e9cf'); K.R(g, 124, 28, b, 6, Math.sin(S.e * 4) <= 0 ? '#f2c230' : '#8a7a4a'); K.text(g, r.v === 0 ? 'IN BEAT' : 'IT LIMPS', 90, 70, r.v === 0 ? '#8fd07a' : '#f4e9cf', { align: 'c' }); } });
}
/* 4. set the hands by the regulator */
function handsGame(E) {
  return dial(E, { n: 3, secs: 13, minus: 'BACK 5', plus: 'ON 5', there: 'RIGHT. LET GO.', cap: 'Set this clock to the regulator, five minutes at a time. Never by your own watch.',
    round() { const target = K.irnd(1, 142) * 5, off = K.pick([-1, 1]) * 5 * K.irnd(2, 4 + Math.round(E.d * 3)); return { v: target + off, target, tol: 0, step: 5 }; },
    pic(g, r) { ground(g, '#4a3a4a'); K.card(g, 4, 6, 70, 56); K.text(g, 'THE REGULATOR', 39, 10, '#5b4a3a', { align: 'c' }); K.text(g, hhmm(r.target), 39, 28, K.INK, { align: 'c', s: 2 }); K.text(g, 'SAYS', 39, 46, '#5b4a3a', { align: 'c' }); face(g, 128, 36, 26, r.v); K.text(g, hhmm(r.v), 128, 68, '#f4e9cf', { align: 'c' }); } });
}
/* 5. the going train, barrel to escape */
const TRAIN = [['BARREL', 13, 96], ['CENTRE', 11, 64], ['THIRD', 9, 60], ['FOURTH', 8, 56], ['ESCAPE', 6, 30]];
function trainGame(E) {
  return inOrder(E, { n: 2, secs: 16, cap: 'Lay the train out before it goes back: from the barrel down to the escape wheel, biggest count to smallest.',
    round() { const slots = K.shuffle([0, 1, 2, 3, 4]); return { items: TRAIN.map((t, i) => ({ r: [4 + slots[i] * 35, 14, 33, 62], t })), seq: [0, 1, 2, 3, 4] }; },
    pic(g) { ground(g, FELT); K.text(g, 'TAP: BARREL FIRST, ESCAPE LAST', 90, 4, '#f4e9cf', { align: 'c' }); K.text(g, 'POWER RUNS DOWN THE TRAIN: BIG TO SMALL', 90, 84, '#f4e9cf', { align: 'c' }); },
    item(g, it, st, r, pos) { const q = it.r, cx = q[0] + 16, cy = q[1] + 22; K.R(g, q[0], q[1], q[2], q[3], st > 0 ? '#3f7a55' : st < 0 ? '#8a3a3a' : '#3a6a56'); gearAt(g, cx, cy, it.t[1], BRASS, 8 + it.t[1], 0); K.text(g, String(it.t[2]), cx, q[1] + 42, '#f4e9cf', { align: 'c' }); K.text(g, 'TEETH', cx, q[1] + 50, '#cfe0c8', { align: 'c' }); if (st > 0) K.text(g, String(pos + 1), q[0] + 2, q[1] + 2, '#f2c230', { s: 2 }); } });
}
/* 6. under the loupe: the bent tooth */
function loupeGame(E) {
  const N = 12, CX = 90, CY = 54, R0 = 34;
  return picks(E, { n: 3, secs: 12, cap: 'Under the loupe every tooth should lean the same way. Tap the one that is bent.',
    round() { const bad = K.irnd(0, N - 1), spots = []; for (let i = 0; i < N; i++) { const a = i / N * 6.2832; spots.push({ a, r: [Math.round(CX + Math.cos(a) * (R0 + 6)) - 7, Math.round(CY + Math.sin(a) * (R0 + 6)) - 7, 14, 14], hit: i === bad }); } return { spots, rot: Math.random() }; },
    pic(g, r) { ground(g, '#1b2630'); K.disc(g, CX, CY, 52, '#2a3a46'); K.ring(g, CX, CY, 52, BRASS); K.disc(g, CX, CY, R0, BRASS); K.disc(g, CX, CY, 8, '#3a2a22'); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832; K.line(g, CX, CY, Math.round(CX + Math.cos(a) * R0), Math.round(CY + Math.sin(a) * R0), BRASSD); }
      for (const s of r.spots) { const x = CX + Math.cos(s.a) * (R0 + 4), y = CY + Math.sin(s.a) * (R0 + 4), b = s.hit ? .55 : 0; K.line(g, Math.round(CX + Math.cos(s.a) * R0), Math.round(CY + Math.sin(s.a) * R0), Math.round(CX + Math.cos(s.a + b * .28) * (R0 + (s.hit ? 6 : 8))), Math.round(CY + Math.sin(s.a + b * .28) * (R0 + (s.hit ? 6 : 8))), BRASS); K.R(g, Math.round(x) - 1, Math.round(y) - 1, 3, 3, BRASS); } } });
}
/* 7. regulate: seconds a day -> turns of the nut */
function rateGame(E) {
  return choice(E, { n: 3, secs: 15, cols: 2, cap: 'One full turn of the rating nut is thirty seconds a day. Lower the bob to slow her, raise it to speed her up.',
    round() { const t = K.irnd(1, 4), gain = Math.random() < .5, f = (n, up) => n + (n === 1 ? ' TURN ' : ' TURNS ') + (up ? 'UP' : 'DOWN'), right = f(t, !gain), opts = K.shuffle([right, f(t, gain), f(t === 4 ? 2 : t + 1, !gain), f(t === 1 ? 3 : t - 1, gain)]); return { t, gain, opts, k: opts.indexOf(right) }; },
    pic(g, r, S) { ground(g, '#3a2a22'); K.card(g, 4, 4, 172, 30); K.text(g, 'SHE ' + (r.gain ? 'GAINS ' : 'LOSES ') + r.t * 30 + ' SECONDS A DAY.', 90, 9, K.INK, { align: 'c' }); K.text(g, '1 TURN = 30 S. DOWN SLOWS HER. UP SPEEDS.', 90, 21, '#5b4a3a', { align: 'c' }); K.line(g, 90, 36, 90 + Math.round(Math.sin(S.e * 3) * 10), 56, BRASS); K.disc(g, 90 + Math.round(Math.sin(S.e * 3) * 10), 58, 6, BRASS); K.R(g, 87 + Math.round(Math.sin(S.e * 3) * 10), 64, 6, 3, BRASSD); } });
}

/* 8. the strike: does she strike the hour the hands show? */
function strikeGame(E) {
  return choice(E, { n: 3, secs: 14, cap: 'Let her strike right through and count. Does she strike the hour that the hands show?',
    round() { const h = K.irnd(2, 9), ok = Math.random() < .45, n = ok ? h : h + K.pick([-1, 1]); return { h, n, opts: ['IN STEP', 'OUT OF STEP'], k: ok ? 0 : 1 }; },
    pic(g, r, S) { ground(g, '#3a2a22'); face(g, 40, 36, 24, r.h * 60); const rung = Math.min(r.n, Math.floor(S.e / .55)); K.text(g, 'THE BELL', 124, 6, '#f4e9cf', { align: 'c' }); K.disc(g, 124, 30, 12, S.e / .55 < r.n && (S.e / .55) % 1 < .35 ? '#f2c230' : BRASS); K.R(g, 122, 42, 4, 4, BRASSD);
      for (let i = 0; i < rung; i++) K.R(g, 84 + (i % 6) * 14, 50 + Math.floor(i / 6) * 8, 10, 5, '#f2c230'); K.text(g, rung >= r.n ? 'SHE HAS FINISHED.' : 'COUNT...', 124, 68 - 8, '#cfc0a0', { align: 'c' }); } });
}

/* the set piece: Mrs. Adeyemi's mantel clock, while she waits */
async function mantel(ctx) {
  const qs = []; toast('Mrs. Adeyemi: "Here she is. No hurry, my dear. I shall sit."', 'info', 3000);
  try { for (const [id, tag] of [['clean', 'clock_bench'], ['beat', 'clock_case'], ['sethands', 'clock_wall']]) { await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data: { mantel: 1 } }); if (q === null || q === undefined) { toast('The mantel clock is still open on the bench: the ticket stays.', 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(q >= .85 ? 'Mrs. Adeyemi: "Listen to her. Even as a heartbeat. Thank you, my dear."' : 'Mr. Halloran: "She runs. I shall go over the beat once more after tea."', q >= .85 ? 'good' : 'info', 3200); return q;
}

const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Bench Apprentice', does: 'Book repairs in, clean movements, set them in beat and set the hands by the regulator', welcome: { by: 'pim', text: 'I will show you the oil, the tickets and the regulator. He will show you the beat. First ones are practice.' }, tease: [
      { who: 'pim', text: 'He lays the whole train out in order before a clock goes back together. Barrel to escape. You will get to.' }, { who: 'thalloran', text: 'There is a loupe in the left drawer. Not yet.' }, { who: 'pim', text: 'One bent tooth and a clock stops once a day, at the same second. Finding it is the fun part.' }] },
    { name: 'Improver', does: 'Lay out the going train and find the bent tooth under the loupe', welcome: { by: 'thalloran', text: 'Improver. You may open a movement now. Lay the train out in order, every time. I will show you once.' }, tease: [
      { who: 'thalloran', text: 'A journeyman regulates. So many seconds a day, so many turns of the nut. It is only arithmetic. It is never only arithmetic.' }, { who: 'brandt', text: 'One day I may ask YOU for the time. Do not let it go to your head.' }] },
    { name: 'Journeyman', does: 'Regulate a clock by arithmetic and test the strike against the hands', welcome: { by: 'thalloran', text: 'Journeyman. The regulating is yours. Thirty seconds a turn. Down is slower. Write it in the book.' } }],
  tasks: [{ id: 'mantel_clock', name: 'Mrs. Adeyemi\'s Mantel Clock', station: 'clock_bench', minutes: 10, anim: 'work', bonus: 2.5, tier: 1, countsAs: 3 }, { id: 'loupe_check', name: 'Under the Loupe', station: 'clock_bench', minutes: 4, anim: 'work', bonus: 1.25, tier: 2 }, { id: 'strike_test', name: 'Test the Strike', station: 'clock_case', minutes: 4, anim: 'stand', bonus: 1.25, tier: 3 }],
  sets: { mantel: 'Mrs. Adeyemi\'s Mantel Clock' },
  firstDay: { by: 'thalloran', hello: 'First day. Pim shows you where things live. I show you the beat. Nobody hurries. The clocks will wait.',
    phases: { open: 'Wind them clockwise round the shop. Then set them by the regulator.', build: 'Somebody at the hatch. Listen to what the clock does wrong before you write.', rush: 'Mrs. Adeyemi. Thirty-one springs. Clean, beat, hands. She will wait.', lull: 'The quiet bench. This is the job, really.', close: 'By the regulator, every one. Then the shutter.' }, bye: 'Hm. Tomorrow, then.' },
  games: {
    tag: { teach: { by: 'pim', lines: ['Listen to what they say the clock does.', 'Each fault has one ticket. Tap that one.', 'A limp is beat. Stops daily: the hands catch.'] }, title: 'Book In a Repair', hint: 'Tap the ticket that fits what the clock does wrong.', tier: 1, make: tagGame },
    clean: { teach: { by: 'pim', lines: ['Old oil goes dark and gritty.', 'Tap every wheel that looks specked.', 'Leave the bright ones. They are fine.'] }, title: 'Clean the Movement', hint: 'Tap every wheel that carries old oil.', tier: 1, make: cleanGame },
    beat: { teach: { by: 'thalloran', lines: ['Tick and tock: the same length.', 'Bend the crutch left or right, a hair at a time.', 'When the bars match, take your hands away.'] }, title: 'Set It in Beat', hint: 'Bend left or right until tick and tock match.', tier: 1, make: beatGame },
    sethands: { teach: { by: 'thalloran', lines: ['The regulator on the wall is the time.', 'Move the hands five minutes at a time.', 'Forward is kinder to the works than back.'] }, title: 'Set the Hands', hint: 'Five minutes at a time, to the regulator.', tier: 1, make: handsGame },
    train: { teach: { by: 'thalloran', lines: ['The barrel drives the centre wheel, and so on down.', 'Tap them in order: most teeth first.', 'The escape wheel is always last.'] }, title: 'The Going Train', hint: 'Tap the wheels from barrel to escape: most teeth first.', tier: 2, make: trainGame },
    loupe: { teach: { by: 'thalloran', lines: ['Look round the rim, tooth by tooth.', 'One leans the wrong way. Tap it.', 'Do not guess. A wrong tooth costs a wheel.'] }, title: 'Under the Loupe', hint: 'Tap the one bent tooth.', tier: 2, make: loupeGame },
    strike: { teach: { by: 'thalloran', lines: ['Let her strike right through. Count.', 'The hands say the hour she ought to strike.', 'Same number: in step. Otherwise: out.'] }, title: 'Test the Strike', hint: 'Count the strokes. In step with the hands, or out?', tier: 3, make: strikeGame },
    rate: { teach: { by: 'thalloran', lines: ['One turn of the nut is thirty seconds a day.', 'She gains: lower the bob. Turns DOWN.', 'She loses: raise it. Turns UP.'] }, title: 'Regulate', hint: 'Seconds a day into turns: down slows her, up speeds her.', tier: 3, make: rateGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game, any: 1 }, so))] }) }, o);
    const hatch = (a, b) => ({ id: 'hatch', every: [a, b], first: 4, max: 1, patience: 160, make: () => ({ title: K.pick(['Somebody at the hatch with a clock', 'A carriage clock in a shoebox', 'A watch that "just stopped"']), custAt: { tag: 'clock_counter' }, steps: [s('book_in', { game: 'tag', custLeave: 1 })] }) });
    const fill = { id: 'fill', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1) % 4; return n === 1 ? { title: 'A movement in pieces on the felt', steps: [s('clean_movement', { game: 'clean' })] } : n === 2 ? { title: 'The one by the door limps again', steps: [s('set_beat', { game: 'beat' })] } : n === 3 ? { title: 'A shop clock has drifted', steps: [s('set_hands', { game: 'sethands' })] } : { title: 'Wind the eight-day clocks', steps: [s('wind_shop')] }; } };
    return [
      { id: 'open', name: 'Winding the shop', share: .14, say: 'Mr. Halloran: "Clockwise round the shop. Then by the regulator. Then tea, which nobody will mention."', must: [{ id: 'wind', make: () => ({ title: 'Wind the shop', steps: [s('wind_shop')] }) }, one('setall', 'set_hands', 'sethands', 'Set the shop by the regulator')] },
      { id: 'build', name: 'Morning repairs', share: .24, say: 'Pim: "Hatch is open. People hold out clocks like sick cats."', stream: [hatch(50, 70), one('clean', 'clean_movement', 'clean', 'The carriage clock wants cleaning', { every: [300, 300], first: 22, limit: 1 }), one('beat', 'set_beat', 'beat', 'A wall clock that limps', { every: [300, 300], first: 48, limit: 1 }), fill] },
      { id: 'rush', name: 'The noon collection', share: .24, say: 'Mrs. Adeyemi: "Good morning, Tobias. It is spring. Here she is."', stream: [
        { id: 'mantel', every: [300, 300], first: 3, limit: 1, make: () => ({ title: 'Mrs. Adeyemi\'s mantel clock, while she waits', steps: [s('mantel_clock', { run: mantel, as: 'mantel' })] }) }, hatch(60, 80), fill] },
      { id: 'lull', name: 'The quiet bench', share: .2, say: 'Mr. Halloran: "Hm." (The good one.)', stream: [
        one('train', 'going_train', 'train', 'Lay out the train of the bracket clock', { tier: 2, every: [300, 300], first: 4, limit: 1 }), one('loupe', 'loupe_check', 'loupe', 'It stops once a day, at the same second', { tier: 2, every: [300, 300], first: 30, limit: 1 }),
        one('rate', 'rate_clock', 'rate', 'The longcase has been on test a week', { tier: 3, every: [300, 300], first: 52, limit: 1 }), one('strike', 'strike_test', 'strike', 'The bracket clock: test the strike', { tier: 3, every: [300, 300], first: 70, limit: 1 }), t < 2 ? one('clean2', 'clean_movement', 'clean', 'A drawer of alarm clocks', { every: [300, 300], first: 6, limit: 1 }) : hatch(70, 90), fill] },
      { id: 'close', name: 'Closing', share: .18, say: 'Mr. Halloran: "By the regulator, every one. Then the shutter."', must: [one('check', 'set_hands', 'sethands', 'Check them against the regulator'), t >= 3 ? one('book', 'rate_clock', 'rate', 'Write up the rate book') : one('last', 'set_beat', 'beat', 'The longcase, before the shutter')], stream: [fill] }];
  },
  goals: [
    { id: 'beat', text: 'Every clock left in beat', bonus: 5, test: q => q.count('beat') > 0 && q.min('beat') >= .85 },
    { id: 'mantel', text: 'Mrs. Adeyemi\'s clock: 2 stars or better', bonus: 5, test: q => q.count('mantel') > 0 && q.min('mantel') >= .55 },
    { id: 'tickets', text: 'Every repair booked in on the right ticket', bonus: 3, test: q => q.count('tag') > 0 && q.min('tag') >= .6 },
    { id: 'clean', text: 'No bright wheel scrubbed by mistake', bonus: 3, test: q => q.count('clean') > 0 && q.avg('clean') >= .85 },
    { id: 'lists', text: 'Wound and closed by the regulator', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'tooth', tier: 2, text: 'The bent tooth found first time', bonus: 4, test: q => q.count('loupe') > 0 && q.min('loupe') >= .9 },
    { id: 'rate', tier: 3, text: 'Regulated right, by arithmetic', bonus: 4, test: q => q.count('rate') > 0 && q.min('rate') >= .6 }],
  pace: 3,
};
export const order = 131;
const BYE = {
  tag: ['Pim: "Right tickets. He will read them and say nothing. That is praise."', 'Pim: "Wrong ticket. He will find out with the back off."'],
  clean: ['Bright as the day they were cut.', 'Mr. Halloran: "You scrubbed a clean wheel. It did not need you."'],
  beat: ['Tick, tock. Even as walking.', 'Mr. Halloran: "It still limps. Listen longer next time."'],
  sethands: ['Right by the regulator, to the minute.', 'Pim: "That one is in a different time zone now."'],
  train: ['Mr. Halloran: "In order. It will go back together by itself."', 'Mr. Halloran: "The third wheel does not drive the barrel."'],
  loupe: ['Found it. One tooth, a hair out.', 'Pim: "That tooth was innocent."'],
  strike: ['She strikes what she shows. Sign the ticket.', 'Pim: "Seven at six o\'clock. Somebody will be early for everything."'],
  rate: ['Mr. Halloran: "Hm." (He writes it in the book.)', 'Mr. Halloran: "Down is slower. Say it ten times."'],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
