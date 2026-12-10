// fitness_trainer.js — the FITNESS TRAINER as its own little game (docs/JOBS_OVERHAUL.md; owner msg 287).
//
// DESIGN. The fantasy: Iron Maple Gym, where Coach Tasha yells FOR people. "Form first. The weight will wait." The job is WATCHING: the floor, the bar, the
// people. The core loop on the floor: SPOT a lift (count the reps out loud at the top, and step in the moment the bar stalls: not before, never steal a rep), put
// the dumbbells back on the peg with their number, wipe down what was sweated on. Over a shift: open the floor, the morning regulars (Winnie and her pull-up, Calder
// on the far treadmill, Tav who never enters the Half), THE NOON CLASS, the quiet after it, close the floor. Tier 2 (Trainer) gives you the class, and the class
// is the set piece: you stand at the front of the studio and CALL THE MOVES in time from the routine card, then walk the rows and pick out the one person whose
// form needs a word. Tier 3 (Senior Trainer) is RESPONSIBILITY: you write a member's plan (a warm-up, then two things that serve THEIR goal and respect their
// limits) and you have the difficult conversation, where the right sentence is the one that is specific and on their side. The thing people remember: a whole room
// dropping into a squat because you said so.
//
// GAMES (id, tier): spot 1 (COUNT at the top of each rep, HELP when the bar stalls), rerack 1 (each dumbbell to the peg with its number), wipe 1 (scrub every
// sweat patch: each needs two passes), calls 2 (tap the next move of the routine on every beat; from level 3 the card shows only the pose), form 2 (tap the member
// whose form is off), plan 3 (a warm-up and two exercises for this member's goal and limit), coach 3 (pick the reply that is FOR them).
// THE SET PIECE: `leadClass` (a `run` step on the old `lead_class` task, noted 'class'): walk to the studio -> calls -> form.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { shell, say, frame, walkToStation, man, closing } from './_station_agent_kit.js';

const JOB = 'fitness_trainer', MAT = '#7a55b0';
/* ---------- stick figures: joints relative to the feet (y up = negative) ---------- */
const POSE = {
  STAND: { hd: [0, -23], sh: [0, -18], hp: [0, -10], k1: [-2, -5], f1: [-3, 0], k2: [2, -5], f2: [3, 0], a1: [-4, -11], a2: [4, -11] },
  SQUAT: { hd: [1, -18], sh: [0, -13], hp: [-4, -6], k1: [3, -6], f1: [2, 0], k2: [4, -5], f2: [4, 0], a1: [7, -13], a2: [7, -12] },
  LUNGE: { hd: [0, -20], sh: [0, -15], hp: [0, -8], k1: [5, -6], f1: [6, 0], k2: [-4, -3], f2: [-8, 0], a1: [-3, -9], a2: [3, -9] },
  PLANK: { hd: [11, -9], sh: [7, -7], hp: [-2, -5], k1: [-6, -3], f1: [-11, -1], k2: [-6, -3], f2: [-11, -1], a1: [7, 0], a2: [8, 0] },
  JUMP: { hd: [0, -27], sh: [0, -22], hp: [0, -13], k1: [-4, -8], f1: [-7, -3], k2: [4, -8], f2: [7, -3], a1: [-6, -28], a2: [6, -28] },
  STRETCH: { hd: [3, -22], sh: [2, -17], hp: [0, -10], k1: [-2, -5], f1: [-3, 0], k2: [2, -5], f2: [3, 0], a1: [6, -26], a2: [9, -23] } };
const BAD = { SQUAT: { hd: [5, -12], sh: [3, -10], a1: [5, -4], a2: [6, -4] }, LUNGE: { hd: [6, -17], sh: [5, -13], k1: [9, -4], a1: [3, -7], a2: [8, -8] }, PLANK: { hp: [-2, 0], k1: [-6, -1], k2: [-6, -1] }, JUMP: { a1: [-5, -14], a2: [5, -14], f1: [-3, -3], f2: [3, -3] }, STRETCH: { hd: [1, -20], sh: [1, -16], a1: [-6, -17], a2: [7, -17] }, STAND: { hd: [3, -20], sh: [2, -16] } };
const WHY = { SQUAT: 'Chest up. You are folding like a deck chair.', LUNGE: 'Knee behind the toe. Step longer.', PLANK: 'Hips up. That is a hammock, not a plank.', JUMP: 'Arms all the way up. Reach for it!', STRETCH: 'Up and over, not out to the sides.', STAND: 'Shoulders back. Proud.' };
function fig(g, x, y, pose, bad, col = '#4f7df0', skin = '#e9b98f') {
  const P = Object.assign({}, POSE[pose] || POSE.STAND, bad ? BAD[pose] : null), L = (a, b, c, th = 2) => K.line(g, x + a[0], y + a[1], x + b[0], y + b[1], c, th);
  L(P.hp, P.k1, K.INK); L(P.k1, P.f1, K.INK); L(P.hp, P.k2, K.INK); L(P.k2, P.f2, K.INK); L(P.sh, P.hp, col, 3); L(P.sh, P.a1, skin); L(P.sh, P.a2, skin); K.disc(g, x + P.hd[0], y + P.hd[1], 3, skin); K.R(g, x + P.hd[0] - 3, y + P.hd[1] - 4, 6, 2, K.INK);
}
const SHIRT = ['#4f7df0', '#e05a3a', '#3fae5a', '#f2c230', '#a66bea', '#2f9c95', '#e0527a'];

/* ---------------------------------------------------------------- 1. spot a lift ---------------------------------------------------------------- */
const LIFTER = [['WINNIE', 'These weigh what a good iron weighs. A good iron, I understand.'], ['CALDER', 'Sorry. Is this too heavy? Sorry.'], ['TAV', 'Year four of training for the Half. This is for the Half.'], ['A NEW MEMBER', 'Is my form okay?']];
function spotGame(E, ctx) {
  const R = Math.round(6 + 2 * E.d), CB = [8, 84, 78, 22], HB = [94, 84, 78, 22], who = (ctx.data && ctx.data.who) || K.pick(LIFTER);
  E.cap(who[0][0] + who[0].slice(1).toLowerCase() + ': "' + who[1] + '" COUNT each rep at the top. HELP only when the bar stops.');
  return shell(E, { n: 1, secs: 55, pause: 1.1,
    start() { const st = K.sample(Array.from({ length: R - 2 }, (_, i) => i + 2), 2 + (E.d > .5 ? 1 : 0)); return { rep: 0, ph: 'down', t: 0, stalls: st, counted: 0, saved: 0, lost: 0, steal: 0, did: false, helped: false, stall: false }; },
    tick(dt, S) { const r = S.r; r.t += dt; const up = 1 + .07 * r.rep, isSt = r.stalls.includes(r.rep);
      if (r.ph === 'down' && r.t >= .75) { r.ph = 'up'; r.t = 0; r.helped = false; } else if (r.ph === 'up') { if (isSt && !r.helped && r.t >= up * .5) { r.stall = true; if (r.t >= up * .5 + 1.8) { r.stall = false; r.lost++; r.ph = 'down'; r.t = 0; r.rep++; S.buzz(); E.cap('The bar comes down on the safeties. They are fine. They look at you.'); } } else if (r.t >= up) { r.ph = 'top'; r.t = 0; r.did = false; } }
      else if (r.ph === 'top' && r.t >= .7) { r.ph = 'down'; r.t = 0; r.rep++; }
      if (r.rep >= R) { const ns = r.stalls.length; S.t = S.secs; S.end(K.clamp(.5 * r.counted / (R - r.lost || 1) + .5 * r.saved / ns - .12 * r.steal) - .001, 90, 40); } },
    draw(g, S) {
      const r = S.r, up = 1 + .07 * r.rep, f = r.ph === 'down' ? 1 - r.t / .75 : r.ph === 'up' ? Math.min(1, (r.stall ? .5 : r.t / up)) : 1, by = 62 - f * 22 + (r.stall ? Math.round(Math.sin(S.e * 50)) : 0);
      K.R(g, 0, 0, 180, 110, '#d9d4c8'); K.R(g, 0, 76, 180, 34, '#8a8f99'); K.box(g, 50, 66, 80, 6, '#3a3f4c'); K.R(g, 56, 72, 4, 8, K.INK); K.R(g, 120, 72, 4, 8, K.INK); K.R(g, 60, 60, 60, 6, '#4f7df0'); K.disc(g, 126, 62, 4, r.stall ? '#e8776c' : '#e9b98f'); K.line(g, 76, 62, 76, by + 2, '#e9b98f', 2); K.line(g, 104, 62, 104, by + 2, '#e9b98f', 2);
      K.R(g, 40, by, 100, 2, '#b8bcc0'); K.box(g, 36, by - 8, 6, 18, K.INK); K.box(g, 138, by - 8, 6, 18, K.INK); K.box(g, 30, by - 5, 5, 12, '#3a3f4c'); K.box(g, 145, by - 5, 5, 12, '#3a3f4c'); man(g, 150, 34, 2, 3, '#f2c230');
      K.text(g, 'REP ' + Math.min(R, r.rep + 1) + ' OF ' + R, 4, 6, K.INK); K.text(g, 'COUNTED ' + r.counted, 176, 6, K.INK, { align: 'r' }); if (r.stall) K.text(g, 'STUCK!', 90, 20, '#8f1f1b', { s: 2, align: 'c' }); else if (r.ph === 'top') K.text(g, String(r.rep + 1) + '!', 90, 20, r.did ? '#2f7a2a' : '#8a8272', { s: 2, align: 'c' });
      K.btn(g, CB, 'COUNT', { col: r.ph === 'top' && !r.did ? '#bfe8a8' : undefined }); K.btn(g, HB, 'HELP', { col: r.stall ? '#f8b0a8' : undefined });
    },
    down(x, y, S) { const r = S.r; if (K.hit(CB, x, y, 2)) { if (r.ph === 'top' && !r.did) { r.did = true; r.counted++; K.spark(S.parts, 90, 24, K.GOLD, 4); } else if (r.ph !== 'top') S.buzz(); return; }
      if (!K.hit(HB, x, y, 2)) return; if (r.stall) { r.stall = false; r.helped = true; r.saved++; r.t = (1 + .07 * r.rep) * .55; K.spark(S.parts, 90, 50, K.GOLD, 6); E.cap('Two fingers under the bar. That is all it needed.'); } else { r.steal++; S.buzz(); E.cap('Tasha: "That was THEIR rep. Hands off until it stops."'); } },
    want(S) { const r = S.r; if (r.stall) return { type: 'tap', x: 133, y: 95, ready: true }; if (r.ph === 'top' && !r.did) return { type: 'tap', x: 47, y: 95, ready: true }; return { ready: false }; } });
}

/* ---------------------------------------------------------------- 2. re-rack by number ---------------------------------------------------------------- */
function rerackGame(E, ctx) {
  const pegs = K.sample([4, 6, 8, 10, 12, 14, 16, 18, 20, 22], 5).sort((a, b) => a - b), prect = k => [4 + k * 35, 62, 32, 44]; let last = -1;
  E.cap('Somebody never puts them back. Read the number on the dumbbell (not its size) and tap its peg.');
  return shell(E, { n: 7, secs: 4.8 - 1.4 * E.d, pause: .3,
    start() { let k; do { k = K.irnd(0, 4); } while (k === last); last = k; return { k, size: K.irnd(0, 2), pick: -1 }; },
    draw(g, S) {
      const r = S.r, w = 10 + r.size * 4; K.R(g, 0, 0, 180, 110, '#d9d4c8'); K.R(g, 0, 56, 180, 54, '#5b6470'); K.box(g, 70 - w, 20, w, 26, K.INK); K.box(g, 110, 20, w, 26, K.INK); K.R(g, 70, 30, 40, 6, '#b8bcc0'); K.box(g, 76, 24, 28, 18, '#ffffff'); K.text(g, pegs[r.k] + '', 90, 28, K.INK, { s: 2, align: 'c' }); K.text(g, 'KG', 90, 12, '#8a8272', { align: 'c' });
      pegs.forEach((p, k) => { const q = prect(k); K.box(g, q[0], q[1], q[2], q[3], '#3a3f4c'); K.R(g, q[0] + 4, q[1] + 26, q[2] - 8, 3, '#b8bcc0'); K.box(g, q[0] + 6, q[1] + 4, q[2] - 12, 13, '#f2c230'); K.text(g, String(p), q[0] + q[2] / 2, q[1] + 8, K.INK, { align: 'c' }); if (S.wait > 0 && k === r.k) frame(g, q, K.GOOD); else if (S.wait > 0 && k === r.pick) frame(g, q, K.BAD); });
      K.text(g, (S.i + 1) + ' OF 7', 176, 6, K.INK, { align: 'r' });
    },
    down(x, y, S) { const k = [0, 1, 2, 3, 4].find(i => K.hit(prect(i), x, y)); if (k === undefined) return; S.r.pick = k; S.end(k === S.r.k ? 1 : 0, x, y); },
    want(S) { const q = prect(S.r.k); return { type: 'tap', x: q[0] + 16, y: q[1] + 22, ready: true }; } });
}

/* ---------------------------------------------------------------- 3. wipe down ---------------------------------------------------------------- */
function wipeGame(E, ctx) {
  const N = Math.round(6 + 3 * E.d);
  E.cap('Tasha: "Your sweat is a gift, but not to the next person." Scrub every patch: each one takes two passes.');
  return shell(E, { n: 1, secs: 22 - 4 * E.d, pause: 1,
    start() { const sp = []; for (let i = 0; i < N; i++) { let p, t = 0; do { p = i % 2 ? { x: K.irnd(24, 78), y: K.irnd(46, 60) } : { x: K.irnd(104, 162), y: K.irnd(34, 86) }; } while (t++ < 30 && sp.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 20)); sp.push(Object.assign(p, { hp: 2, in: false })); } return { sp, cx: -20, cy: -20, held: false }; },
    timeout(S) { const r = S.r; S.end(.3 * r.sp.filter(q => q.hp <= 0).length / N - .01); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#d9d4c8'); K.R(g, 0, 92, 180, 18, '#8a8f99'); K.box(g, 14, 40, 76, 26, '#3a3f4c'); K.R(g, 16, 42, 72, 20, '#5b6470'); K.R(g, 22, 66, 4, 26, K.INK); K.R(g, 78, 66, 4, 26, K.INK); K.box(g, 98, 26, 72, 66, MAT); K.R(g, 100, 28, 68, 62, '#8a65c0');
      for (const q of r.sp) { if (q.hp <= 0) continue; K.disc(g, q.x, q.y, q.hp > 1 ? 8 : 5, q.hp > 1 ? '#7fb4d8' : '#a9d0e6'); K.R(g, q.x - 3, q.y - 3, 2, 2, '#dff3fb'); }
      if (r.held) { K.box(g, r.cx - 8, r.cy - 5, 16, 10, '#f2c230'); K.R(g, r.cx - 6, r.cy - 3, 12, 1, '#ffffff'); } K.text(g, r.sp.filter(q => q.hp <= 0).length + ' OF ' + N + ' CLEAN', 4, 6, K.INK);
    },
    down(x, y, S) { const r = S.r; r.held = true; pass(S, x, y); }, move(x, y, S) { pass(S, x, y); }, up(x, y, S) { S.r.held = false; for (const q of S.r.sp) q.in = false; },
    want(S) { const q = S.r.sp.find(s => s.hp > 0); return q ? { type: 'tap', x: q.x, y: q.y, ready: true } : { ready: false }; } });
  function pass(S, x, y) { const r = S.r; r.cx = x; r.cy = y; for (const q of r.sp) { const inn = q.hp > 0 && Math.hypot(q.x - x, q.y - y) < 10; if (inn && !q.in) { q.hp--; K.spark(S.parts, q.x, q.y, '#dff3fb', 3); } q.in = inn; } if (r.sp.every(q => q.hp <= 0)) S.end(1, x, y); }
}

/* ---------------------------------------------------------------- 4. the class: call the moves in time ---------------------------------------------------------------- */
const MOVES = ['SQUAT', 'LUNGE', 'PLANK', 'JUMP', 'STRETCH'];
function callsGame(E, ctx) {
  const nm = ctx.tier >= 3 ? 5 : 4, mv = MOVES.slice(0, nm), N = Math.round(7 + 3 * E.d), per = 2 - .6 * E.d, blind = ctx.level >= 3, bw = Math.floor(176 / nm), brect = k => [2 + k * bw, 86, bw - 2, 22];
  E.cap(blind ? 'The card only shows the pose now. Name it for the room, once on every beat.' : 'Tasha: "We yell FOR people!" Tap the next move on the card, once on every beat.');
  return shell(E, { n: 1, secs: N * per + 1.5, pause: 1.1,
    start() { const seq = []; for (let i = 0; i < N; i++) { let m; do { m = K.pick(mv); } while (m === seq[i - 1]); seq.push(m); } return { seq, i: 0, called: false, ok: 0, cur: 'STAND', bad: 0 }; },
    tick(dt, S) { const r = S.r, k = Math.floor((S.e - .8) / per); if (S.e < .8) return; if (k > r.i) { if (!r.called) { S.buzz(); E.cap('Silence. Eleven people look at you, holding a ' + r.cur.toLowerCase() + '.'); } r.i = k; r.called = false; }
      if (r.i >= N) { S.t = S.secs; S.end(K.clamp(r.ok / N - .1 * r.bad) - .001, 90, 50); } },
    draw(g, S) {
      const r = S.r, f = S.e < .8 ? 0 : ((S.e - .8) % per) / per; K.R(g, 0, 0, 180, 110, '#e6dcc4'); K.R(g, 0, 60, 180, 24, MAT);
      K.card(g, 4, 5, 172, 33); for (let j = 0; j < 5; j++) { const m = r.seq[r.i + j]; if (!m) break; const x = 10 + j * 34; if (j === 0) K.R(g, x - 4, 7, 32, 29, r.called ? '#bfe8a8' : '#fff0b8'); if (blind) fig(g, x + 12, 35, m, false, j ? '#8a8f99' : '#4f7df0'); else K.text(g, m, x - 2, 18, j ? '#8a8272' : K.INK); }
      K.R(g, 4, 41, 172, 4, K.INK); K.R(g, 5, 42, Math.round(170 * f), 2, f > .8 ? K.BAD : K.GOLD); for (let k = 0; k < 6; k++) fig(g, 18 + k * 29, 80 + (r.cur === 'JUMP' ? -3 : 0), r.cur, false, SHIRT[k]);
      mv.forEach((m, k) => K.btn(g, brect(k), m, { col: r.called && r.cur === m ? '#bfe8a8' : undefined })); K.text(g, r.ok + '/' + N, 176, 49, K.INK, { align: 'r' });
    },
    down(x, y, S) { const r = S.r, k = mv.findIndex((_, i) => K.hit(brect(i), x, y, 1)); if (k < 0 || S.e < .8 || r.i >= N) return; if (r.called) { r.bad++; S.buzz(); E.cap('One call per beat. They only have two legs each.'); return; }
      r.called = true; if (mv[k] === r.seq[r.i]) { r.ok++; r.cur = mv[k]; K.spark(S.parts, x, y, K.GOLD, 3); } else { r.cur = mv[k]; S.buzz(); E.cap('The card said ' + r.seq[r.i].toLowerCase() + '. The room does a ' + mv[k].toLowerCase() + ' anyway, politely.'); } },
    want(S) { const r = S.r; if (S.e < .8 || r.called || r.i >= N) return { ready: false }; const f = ((S.e - .8) % per) / per; if (f < .2 || f > .8) return { ready: false }; const q = brect(mv.indexOf(r.seq[r.i])); return { type: 'tap', x: q[0] + q[2] / 2, y: 97, ready: true }; } });
}

/* ---------------------------------------------------------------- 5. the class: who needs a word ---------------------------------------------------------------- */
function formGame(E, ctx) {
  const NP = 5, rect = k => [4 + k * 35, 34, 32, 60]; let last = '';
  E.cap('Walk the row. One of them is doing it wrong. Tap the one who needs a word (a kind one).');
  return shell(E, { n: 4, secs: 8 - 2.5 * E.d,
    start() { let m; do { m = K.pick(MOVES); } while (m === last); last = m; return { m, bad: K.irnd(0, NP - 1), pick: -1, sh: K.shuffle(SHIRT) }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#e6dcc4'); K.R(g, 0, 78, 180, 32, MAT); K.text(g, 'EVERYBODY: ' + r.m, 90, 8, K.INK, { s: 2, align: 'c' }); K.text(g, 'LIKE THIS', 172, 24, '#8a8272', { align: 'r' });
      for (let k = 0; k < NP; k++) { const q = rect(k), bob = r.m === 'JUMP' ? -Math.abs(Math.round(Math.sin(S.e * 6 + k) * 3)) : Math.round(Math.sin(S.e * 3 + k) * 1); fig(g, q[0] + 16, 88 + bob, r.m, k === r.bad, r.sh[k]); if (S.wait > 0 && k === r.bad) frame(g, q, K.GOOD); else if (S.wait > 0 && k === r.pick) frame(g, q, K.BAD); }
    },
    down(x, y, S) { const r = S.r, k = [0, 1, 2, 3, 4].find(i => K.hit(rect(i), x, y)); if (k === undefined) return; r.pick = k; E.cap(k === r.bad ? '"' + WHY[r.m] + '" They fix it. They grin.' : 'That one was fine, and now wonders what they did.'); S.end(k === r.bad ? 1 : 0, x, y); },
    want(S) { const q = rect(S.r.bad); return { type: 'tap', x: q[0] + 16, y: 70, ready: true }; } });
}

/* ---------------------------------------------------------------- 6. a plan for one member ---------------------------------------------------------------- */
const EX = [['ARM CIRCLES', 'WARM-UP', 0], ['EASY WALK', 'WARM-UP', 0], ['JUMPING JACKS', 'WARM-UP', 1], ['DEAD HANG', 'PULL', 0], ['BAND ROWS', 'PULL', 0], ['SLOW NEGATIVES', 'PULL', 0], ['KIPPING SWINGS', 'PULL', 1], ['TREADMILL JOG', 'CARDIO', 0], ['ROWING MACHINE', 'CARDIO', 0], ['SPRINT REPEATS', 'CARDIO', 1],
  ['SPLIT SQUATS', 'LEGS', 0], ['STEP-UPS', 'LEGS', 0], ['BOX JUMPS', 'LEGS', 1], ['PLANK HOLD', 'CORE', 0], ['DEAD BUGS', 'CORE', 0], ['BURPEES', 'CORE', 1]];
const GOALS = [['WINNIE', 'ONE PULL-UP BEFORE SHE IS 72', 'PULL', 1, 4401], ['CALDER', 'ELEVEN MINUTES, THEN TWELVE', 'CARDIO', 0, 4402], ['TAV', 'THE MAPLE BAY HALF. THIS YEAR.', 'LEGS', 0, 4403], ['COACH OKAFOR\'S SWIMMER', 'A CORE THAT HOLDS ON LAND', 'CORE', 1, 4404], ['A NERVOUS FIRST-TIMER', 'CARRY THE SHOPPING UPSTAIRS', 'LEGS', 1, 4405], ['TAV', 'HILLS WITHOUT STOPPING', 'CARDIO', 0, 4403], ['WINNIE', 'OPEN EVERY JAR IN THE HOUSE', 'PULL', 1, 4401], ['CALDER', 'TOUCH HIS TOES. EVENTUALLY.', 'CORE', 0, 4402]];
function planGame(E, ctx) {
  const crect = j => [4 + (j % 2) * 88, 72 + Math.floor(j / 2) * 27, 84, 24], srect = k => [4 + k * 58, 44, 56, 22]; let lastG = -1;
  E.cap('Tasha: "Form first." A warm-up in slot one, then two things for THEIR goal. Gentle knees mean nothing with a jump in it.');
  return shell(E, { n: 2, secs: 22 - 4 * E.d, pause: 1,
    start() { let gi; do { gi = K.irnd(0, GOALS.length - 1); } while (gi === lastG); lastG = gi; const G0 = GOALS[gi], low = !!G0[3], ok = e => !low || !e[2], warm = K.shuffle(EX.filter(e => e[1] === 'WARM-UP' && ok(e)))[0], foc = K.shuffle(EX.filter(e => e[1] === G0[2] && ok(e))).slice(0, 2);
      const dec = K.shuffle(EX.filter(e => e !== warm && !foc.includes(e) && (e[1] !== G0[2] || !ok(e)) && (e[1] !== 'WARM-UP' || !ok(e)))).slice(0, 3); return { G0, low, cards: K.shuffle([warm, ...foc, ...dec]).map(e => ({ e, at: -1, bad: 0 })), k: 0, err: 0, warm, foc }; },
    tick(dt, S) { for (const c of S.r.cards) if (c.bad > 0) c.bad -= dt; },
    timeout(S) { const r = S.r; S.end(.3 * r.k / 3 - .01); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 160, '#e6dcc4'); K.card(g, 4, 5, 172, 34); K.face(g, 8, 9, r.G0[4], 0); K.text(g, r.G0[0], 24, 9, K.INK); K.text(g, 'GOAL: ' + r.G0[1], 24, 17, '#234f8a'); K.text(g, 'NEEDS: ' + r.G0[2] + (r.low ? '   GENTLE KNEES: NO JUMPS' : '   NO LIMITS'), 8, 28, r.low ? '#8f1f1b' : '#5b5566');
      ['1 WARM-UP', '2 ' + r.G0[2], '3 ' + r.G0[2]].forEach((t, k) => { const q = srect(k), c = r.cards.find(x => x.at === k); K.box(g, q[0], q[1], q[2], q[3], c ? '#bfe8a8' : k === r.k ? '#fff0b8' : '#f4f0e8'); K.text(g, t, q[0] + 3, q[1] + 3, '#8a8272'); if (c) K.text(g, c.e[0].slice(0, 13), q[0] + 3, q[1] + 13, K.INK); });
      r.cards.forEach((c, j) => { if (c.at >= 0) return; const q = crect(j); K.btn(g, q, null, { col: c.bad > 0 ? '#f8b0a8' : undefined }); K.text(g, c.e[0], q[0] + 4, q[1] + 3, K.INK); K.text(g, c.e[1], q[0] + 4, q[1] + 12, '#234f8a'); K.text(g, c.e[2] ? 'JUMPS' : 'GENTLE', q[0] + 80, q[1] + 12, c.e[2] ? '#8f1f1b' : '#2f7a2a', { align: 'r' }); });
    },
    down(x, y, S) { const r = S.r, j = r.cards.findIndex((c, i) => c.at < 0 && K.hit(crect(i), x, y)); if (j < 0) return; const c = r.cards[j], want = r.k === 0 ? 'WARM-UP' : r.G0[2];
      if (c.e[1] !== want) { r.err++; c.bad = .35; S.buzz(); E.cap(r.k === 0 ? 'Slot one is the warm-up. Nobody lifts cold.' : 'That is ' + c.e[1].toLowerCase() + ' work. Their goal needs ' + r.G0[2].toLowerCase() + '.'); return; } if (r.low && c.e[2]) { r.err++; c.bad = .35; S.buzz(); E.cap('Gentle knees. That one has a jump in it.'); return; }
      c.at = r.k++; K.spark(S.parts, x, y, K.GOLD, 3); if (r.k >= 3) S.end(Math.max(.2, 1 - .25 * r.err), 90, 55); },
    want(S) { const r = S.r, e = r.k === 0 ? r.warm : r.foc.find(f => r.cards.find(c => c.e === f).at < 0), j = r.cards.findIndex(c => c.e === e); if (j < 0) return { ready: false }; const q = crect(j); return { type: 'tap', x: q[0] + 42, y: q[1] + 12, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. the difficult conversation ---------------------------------------------------------------- */
const TALK = [[4402, 'SORRY. I THINK I WILL STOP COMING. SORRY.', 'ELEVEN MINUTES IN A ROW LAST WEEK. I SAW IT.', 'FINE. THE DOOR IS OVER THERE.', 'HAVE YOU TRIED NOT BEING TIRED?'], [4401, 'SEVEN SECONDS. A CHILD HANGS LONGER.', 'SEVEN IS TWO MORE THAN IN MAY. WRITE IT IN PEN.', 'PULL-UPS ARE HARD AT YOUR AGE.', 'SHALL WE TRY THE SAUNA INSTEAD?'],
  [4403, 'I MIGHT ENTER THE HALF NEXT YEAR. MAYBE.', 'THE FORM IS AT THE DESK. I WILL STAND NEXT TO YOU.', 'YOU SAY THAT EVERY YEAR.', 'RUNNING IS BAD FOR KNEES ANYWAY.'], [4405, 'EVERYONE IS LOOKING AT ME.', 'THEY ARE LOOKING AT THE CLOCK. START HERE, WITH ME.', 'YES. SO LIFT SOMETHING.', 'YOU GET USED TO THE SHAME.'],
  [4406, 'ONE MORE PLATE. I CAN DO IT. PROBABLY.', 'FORM FIRST. THE WEIGHT WILL WAIT FOR YOU.', 'GO ON. I AM NOT WATCHING.', 'THAT IS TOO HEAVY FOR YOU. FOREVER.'], [4407, 'MY PLAYLIST RAN OUT AT MINUTE NINE.', 'THEN RUN TO MY COUNTING. ONE, TWO. ONE, TWO.', 'TRAGIC.', 'I ONLY LISTEN TO PODCASTS.'],
  [4408, 'I MISSED TWO WEEKS. I HAVE RUINED IT.', 'YOU CAME BACK. THAT WAS THE HARD PART. DONE.', 'TWO WEEKS! WE GAVE AWAY YOUR LOCKER.', 'START AGAIN FROM ZERO, THEN.'], [4404, 'LAND IS STUPID. MY LEGS HATE IT.', 'TEN STEP-UPS. THEN YOU MAY INSULT LAND AGAIN.', 'GO BACK TO YOUR POOL.', 'LEGS ARE OPTIONAL.']];
function coachGame(E, ctx) {
  const orect = j => [6, 40 + j * 23, 168, 20]; let last = -1;
  E.cap('Tasha: "We yell FOR people." Pick the reply that is specific, true, and on their side.');
  return shell(E, { n: 3, secs: 11 - 3 * E.d,
    start() { let k; do { k = K.irnd(0, TALK.length - 1); } while (k === last); last = k; const T = TALK[k]; return { T, opts: K.shuffle([T[2], T[3], T[4]]), pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#e6dcc4'); say(g, r.T[0], S.wait > 0 ? (S.ok ? 1 : -1) : -1, r.T[1], 4, 6, 172);
      r.opts.forEach((t, j) => { const q = orect(j); K.btn(g, q, null, { on: r.pick === j }); K.wrap(t, 40).slice(0, 2).forEach((l, i, a) => K.text(g, l, 90, q[1] + (a.length > 1 ? 3 : 7) + i * 7, K.INK, { align: 'c' })); if (S.wait > 0 && t === r.T[2]) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, j = r.opts.findIndex((_, i) => K.hit(orect(i), x, y)); if (j < 0) return; r.pick = j; const ok = r.opts[j] === r.T[2]; if (!ok) E.cap('That was AT them, not FOR them.'); S.end(ok ? 1 : 0, x, y); },
    want(S) { const q = orect(S.r.opts.indexOf(S.r.T[2])); return { type: 'tap', x: 90, y: q[1] + 10, ready: true }; } });
}

/* ---------------------------------------------------------------- the set piece: lead the class ---------------------------------------------------------------- */
async function leadClass(ctx) {
  const qs = []; toast('Tasha: "Studio, noon! Mats down! This one is YOURS!"', 'info', 3000);
  try { for (const id of ['calls', 'form']) { await walkToStation(G, JOB, 'yoga_studio'); const q = await ctx.play(id, { data: ctx.data || {} }); if (q === null || q === undefined) { toast('The class is still on its mats: the ticket stays open.', 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(q >= .85 ? 'Tasha: "Somebody give me a FOR! That was a CLASS!"' : 'Tasha: "They moved, they sweated, nobody cried. Good. Louder next time."', q >= .85 ? 'good' : 'info', 3200); return q;
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Floor Assistant', does: 'Spot lifts (count the reps, step in when the bar stops), re-rack by number, wipe down', tease: [
      { who: 'tasha', text: 'The noon class is mine. One day it is YOURS. Start learning the routine card NOW.' }, { who: 'winnie', text: 'You count very clearly. One day you should count for the whole room.' },
      { who: 'tasha', text: 'Watch their form when I teach. Somebody always needs a word. Soon you will say it.' }, { who: 'calder', text: 'Sorry. Tasha says a Senior Trainer writes the plans. I would like you to write mine. Sorry.' }] },
    { name: 'Trainer', welcome: { by: "tasha", text: "Trainer! You call the class and you watch form now. I stand at the back the first time. Loud and kind." }, does: 'Lead the noon class: call the moves in time and correct the one whose form is off', tease: [
      { who: 'tasha', text: 'Plans! A plan is a promise with sets and reps. Senior Trainers write them. You are close.' }, { who: 'winnie', text: 'I should like my pull-up plan in your handwriting, when they let you.' },
      { who: 'tasha', text: 'Some days a member wants to quit. What you say next is the whole job. I will hand you one soon.' }] },
    { name: 'Senior Trainer', welcome: { by: "calder", text: "Senior. You write the plans, and you have the hard talks. Specific, true, on their side. I will show you one." }, does: 'Write a member\'s plan for their goal and limits, and have the difficult conversation' }],
  tasks: [
    { id: 'wipe_down', name: 'Wipe Down', station: 'weights', minutes: 3, anim: 'work', bonus: .5, tier: 1 },
    { id: 'build_plan', name: 'Write a Member\'s Plan', station: 'front_desk', minutes: 5, anim: 'read', bonus: 1.5, tier: 3 },
    { id: 'tough_talk', name: 'A Word With a Member', station: 'treadmill', minutes: 3, anim: 'talk', bonus: 1.5, tier: 3 }],
  sets: { class: 'The Noon Class' },
  firstDay: { by: "tasha", hello: "First day! I show you the floor. Winnie shows you the rack. Form first, always. And we yell FOR people, never at them.",
    phases: { open: "Open the floor. Weights home, benches wiped.", build: "Morning regulars. Spot them. Count for them.", rush: "The noon class. Eleven people. You lead it.", lull: "After the class. Wipe down. Breathe.", close: "Close the floor. Every weight on its peg." }, bye: "Good work today. Stretch before you go. I mean it." },
  games: {
    spot: { teach: { by: "tasha", lines: ["Stand over the bar. Tap COUNT at the top of each rep.", "If the bar stops moving: HELP. Only then.", "Help too early and they learn nothing."] }, title: 'Spot a Lift', hint: 'COUNT at the top of every rep. HELP only when the bar stops moving.', tier: 1, make: spotGame },
    rerack: { teach: { by: "winnie", lines: ["Read the number on the dumbbell. Not its size.", "Tap the peg with the same number.", "The pegs are numbered for a reason, hon."] }, title: 'Re-rack', hint: 'Read the number on the dumbbell. Tap the peg with the same number.', tier: 1, make: rerackGame },
    wipe: { teach: { by: "winnie", lines: ["Every sweat patch needs two passes.", "Drag across them, or tap each one twice.", "Miss one and the next person finds it."] }, title: 'Wipe Down', hint: 'Rub each sweat patch twice. Drag across them or tap them.', tier: 1, make: wipeGame },
    calls: { teach: { by: "tasha", lines: ["The card shows the routine. Follow it.", "Tap the next move once on every beat.", "Lose the beat and eleven people stand still."] }, title: 'Call the Moves', hint: 'Tap the next move of the routine, once on every beat.', tier: 2, make: callsGame, verdicts: ['The room is confused', 'They followed, mostly', 'A good class', 'Tasha is yelling FOR you'] },
    form: { teach: { by: "tasha", lines: ["Walk the row. Everybody does the same move.", "One of them is doing it wrong. Tap that one.", "Hips and back first. That is where it hurts later."] }, title: 'Watch Their Form', hint: 'Tap the one member who is doing it wrong.', tier: 2, make: formGame },
    plan: { teach: { by: "tasha", lines: ["Slot one is always a warm-up.", "Then two exercises for THEIR goal on the card.", "Gentle knees: nothing with a jump in it."] }, title: 'Write the Plan', hint: 'Tap a warm-up, then two exercises that fit the goal and the knees.', tier: 3, tall: true, make: planGame },
    coach: { teach: { by: "calder", lines: ["They tell you something that is hard for them.", "Tap the reply that is specific and true.", "And on their side. We yell FOR people."] }, title: 'A Word With a Member', hint: 'Tap the reply that is specific, true, and on their side.', tier: 3, make: coachGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game, any: 1 }, so))] }) }, o);
    const spot = (id, o) => Object.assign({ id, patience: 170, make: () => { const who = K.pick(LIFTER); return { title: who[0][0] + who[0].slice(1).toLowerCase() + ' needs a spotter', custAt: { tag: 'weights', mode: 'pose', anim: 'lift' }, steps: [s('spot_lifter', { game: 'spot', data: { who } })] }; } }, o);
    /* nothing else open: the floor always needs something (a station game costs game time, so these pace themselves) */
    const towels = { id: 'towels', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1); return n % 3 === 1 ? { title: 'Somebody never puts them back', steps: [s('rerack_weights', { game: 'rerack', any: 1 })] } : n % 3 === 2 ? { title: 'A bench wants wiping', steps: [s('wipe_down', { game: 'wipe', any: 1 })] } : { title: 'Quiet floor', steps: [s('greet_member'), s('restock_towels')] }; } };
    return [
      { id: 'open', name: 'Open the floor', share: .12, say: 'Tasha: "Rest day or leg day, I am glad to see you. But leg day."', must: [
        one('wipe', 'wipe_down', 'wipe', 'Wipe down the benches'), one('rack', 'rerack_weights', 'rerack', 'Rack what the night left')] },
      { id: 'build', name: 'Morning regulars', share: .33, say: 'Winnie: "I pressed this tracksuit. One should dress properly for suffering."', stream: [
        spot('spot', { every: [60, 80], first: 3 }), one('rack', 'rerack_weights', 'rerack', 'Loose dumbbells by the mirror', { every: [300, 300], first: 34, limit: 1 }), one('plan', 'build_plan', 'plan', 'Winnie would like a plan', { tier: 3, every: [300, 300], first: 56, limit: 1 }), towels] },
      { id: 'rush', name: 'The noon class', share: .25, say: 'Tasha: "We yell FOR people! Somebody give me a FOR!"', stream: [
        { id: 'class', tier: 2, every: [300, 300], first: 3, limit: 1, make: () => ({ title: 'The noon class is yours', steps: [s('lead_class', { run: leadClass, as: 'class' })] }) },
        t >= 2 ? spot('spot', { every: [300, 300], first: 70, limit: 1 }) : spot('spot', { every: [36, 46], first: 3 }), one('mats', 'wipe_down', 'wipe', t >= 2 ? 'The studio after the class' : 'Tasha\'s class left a lake', { every: [300, 300], first: t >= 2 ? 78 : 24, limit: 1 }), towels] },
      { id: 'lull', name: 'After the class', share: .14, say: 'Calder: "I did eleven minutes. In a row! On purpose!"', stream: [
        t >= 3 ? one('talk', 'tough_talk', 'coach', 'Somebody on the far treadmill wants to quit', { every: [300, 300], first: 3, limit: 1 }) : one('rack2', 'rerack_weights', 'rerack', 'The rack is a mess again', { every: [300, 300], first: 3, limit: 1 }), towels] },
      { id: 'close', name: 'Close the floor', share: .16, say: 'Tasha: "Wipe the bench. Your sweat is a gift, but not to the next person."', must: [
        one('home', 'rerack_weights', 'rerack', 'Every dumbbell home'), t >= 3 ? one('nextweek', 'build_plan', 'plan', 'Plans for next week') : one('last', 'wipe_down', 'wipe', 'The last wipe of the day')], stream: [towels] }];
  },
  goals: [
    { id: 'spot', text: 'Nobody left under a bar, no rep stolen', bonus: 5, test: q => q.count('spot') > 0 && q.min('spot') >= .85 },
    { id: 'rack', text: 'Every dumbbell on its own number', bonus: 3, test: q => q.count('rerack') > 0 && q.avg('rerack') >= .85 },
    { id: 'clean', text: 'A floor Tasha would lie down on', bonus: 3, test: q => q.count('wipe') > 0 && q.min('wipe') >= .8 },
    { id: 'nocold', text: 'Nobody waits for a spotter', bonus: 3, test: q => q.missed === 0 && q.tasks >= 4 },
    { id: 'lists', text: 'Floor opened and closed properly', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'class', tier: 2, text: 'A class with every move called in time', bonus: 5, test: q => q.count('calls') > 0 && q.min('calls') >= .85 },
    { id: 'plan', tier: 3, text: 'Every plan right first time', bonus: 4, test: q => q.count('plan') > 0 && q.min('plan') >= .95 }],
  pace: 3,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  spot: ["Tasha: \"Counted every rep and caught the last one.\"", "Tasha: \"Eyes on the bar, always.\""],
  rerack: ["Every weight on its own peg. Tasha notices.", "Tasha: \"The numbers are on the pegs for a reason.\""],
  wipe: ["The floor shines. Nobody will slip on that.", "Tasha: \"Twice over each patch. Once only moves it about.\""],
  calls: ["The class moved as one. Winnie whoops.", "Half the class went left. Winnie laughs anyway."],
  form: ["Tasha: \"You saw it before it hurt. That is the job.\"", "Tasha: \"You missed a bad back. Watch the hips.\""],
  plan: ["Tasha: \"A plan they can keep. Good.\"", "Tasha: \"Not with those knees. Read the card again.\""],
  coach: ["They leave a little taller than they came in.", "Calder: \"That was about you. Make it about them.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
