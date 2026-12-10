// nurse.js — the NURSE as its own little game (docs/JOBS_OVERHAUL.md). Worker C.
//
// DESIGN. The fantasy: a small, kind clinic where nothing is scary and everything depends on you noticing. Core loop: read the room (triage: who goes first, from what
// they say and one number each), measure (count a pulse against the clock, catch the first and the last thump on the cuff), treat (follow the care plan from the tray,
// then set the dressing down exactly on the sore spot) and write it down (the chart: find the entry that does not match your notes). Over a shift the waiting room
// fills, two patients run at once and the eleven o'clock pile-up makes you triage a full room; after lunch the clinic goes quiet and the work turns into rounds
// and paperwork. Tier 2 (Staff nurse) adds medicine: the dose is real arithmetic (weight times dose) on a syringe you draw up to the line, and the medication
// round is right patient, right medicine, right time off the sheet. Tier 3 (Charge nurse) is the responsibility tier: the bed board (place every patient in the
// bed their need calls for) and the hand-over (flag what the night shift must know, and nothing else). All of it warm and non-graphic: scraped knees, fevers,
// lollipops. The set piece people remember: the cuff. A falling needle, a heartbeat that starts, and the moment it stops.
import { K } from '../_jobkit.js';
import { rounds, tick, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const NAMES = ['OKORO', 'DIAZ', 'SETHI', 'BELL', 'MARSH', 'TRAN', 'VOSS', 'LEOTA', 'HADDAD', 'BECK', 'FINCH', 'ROSSI'];
// triage: [text, level 1 (now) .. 4 (can wait), kind of number]
const WAIT = [['WHEEZY, SHORT OF BREATH', 1], ['BEE STING, LIP SWELLING', 1], ['CHEST FEELS TIGHT', 1], ['CUT HAND, STILL BLEEDING', 2], ['NOSEBLEED, STILL GOING', 2],
  ['TWISTED ANKLE', 3], ['SORE WRIST', 3], ['EARACHE', 3], ['BUMPED ELBOW', 3], ['STIFF NECK', 3], ['FORM TO SIGN', 4], ['REPEAT PRESCRIPTION', 4], ['ROUTINE CHECK-UP', 4], ['JUST WANTS A LOLLIPOP', 4]];
const ITEMS = ['GLOVES', 'WIPE', 'PLASTER', 'GAUZE', 'WRAP', 'ICE', 'TAPE', 'TWEEZERS', 'LOLLIPOP'];
const CARE = [['a scraped knee', ['GLOVES', 'WIPE', 'PLASTER', 'LOLLIPOP'], 'PLASTER'], ['a paper cut', ['GLOVES', 'WIPE', 'PLASTER'], 'PLASTER'], ['a twisted ankle', ['ICE', 'WRAP', 'TAPE'], 'WRAP'], ['a bumped elbow', ['ICE', 'LOLLIPOP'], 'ICE'],
  ['a splinter', ['GLOVES', 'TWEEZERS', 'WIPE', 'PLASTER'], 'PLASTER'], ['a grazed elbow', ['GLOVES', 'WIPE', 'GAUZE', 'TAPE'], 'GAUZE'], ['a bee sting', ['TWEEZERS', 'WIPE', 'ICE'], 'ICE'], ['a blister', ['WIPE', 'PLASTER', 'LOLLIPOP'], 'PLASTER'],
  ['a nosebleed', ['GLOVES', 'GAUZE', 'ICE'], 'ICE'], ['a sore wrist', ['ICE', 'WRAP', 'TAPE', 'LOLLIPOP'], 'WRAP']];
const DRUGS = [['IBUPRO', '#e05a3a'], ['PARA', '#4f7df0'], ['AMOXI', '#e0527a'], ['VIT D', '#f2c230'], ['IRON', '#8a5a2b'], ['ZINC', '#8a8f99'], ['ANTAC', '#3fae5a'], ['COUGH', '#a66bea']];
const SYRUP = ['CHERRY SYRUP', 'PINK MEDICINE', 'COUGH SYRUP', 'FEVER SYRUP', 'TUMMY SYRUP', 'ORANGE DROPS', 'EAR MEDICINE', 'THE STICKY ONE'];
const ROOMS = { iso: 'ISOLATION ROOM', desk: 'BY THE DESK', quiet: 'QUIET ROOM', kids: 'KIDS BAY', any: 'OPEN BAY' };
const NEEDS = { iso: ['FLU, CATCHING', 'BAD COUGH, CATCHING', 'TUMMY BUG, CATCHING'], desk: ['DIZZY, NEEDS WATCHING', 'JUST FAINTED, WATCH', 'UNSTEADY, NEEDS AN EYE'], quiet: ['MIGRAINE, NEEDS QUIET', 'WORN OUT, NEEDS QUIET', 'LIGHT HURTS, NEEDS DARK'],
  kids: ['AGE 6, HERE WITH MUM', 'AGE 4, HERE WITH DAD', 'AGE 9, VERY BRAVE'], any: ['SPRAINED WRIST', 'CUT FINGER', 'SORE BACK', 'TWISTED KNEE'] };
const FLAG = ['NEXT DOSE AT 18:00', 'ALLERGIC TO PENICILLIN', 'NOT SEEN BY A DOCTOR YET', 'DRESSING CHANGE AT 20:00', 'ALLERGIC TO LATEX', 'STILL WAITING ON X-RAY', 'EYE DROPS DUE AT 19:00', 'NUT ALLERGY', 'BLOOD TEST NOT BACK YET', 'CHECK TEMP AGAIN AT 17:00'];
const NOFLAG = ['LIKES THE WINDOW OPEN', 'FINISHED THE CROSSWORD', 'SON VISITED AT TWO', 'ATE ALL OF HIS LUNCH', 'WENT HOME AT THREE', 'DRESSING DONE AT NOON', 'DOSE GIVEN AT 12:00', 'TOLD THE FISH JOKE AGAIN', 'KNITTING A LONG SCARF', 'SEEN BY DR FAYE, ALL FINE', 'X-RAY DONE, ALL CLEAR', 'HAD A LOLLIPOP. TWO.'];

/* ---------- 1. triage: who goes first? ---------- */
function triage(E, ctx) {
  const n = ctx.level >= 3 ? 6 : ctx.level >= 2 ? 5 : 4, CW = 57, CH = 39;
  E.cap('Tap who is seen next, most urgent first.');
  const pos = k => [4 + (k % 3) * 58, 28 + Math.floor(k / 3) * 41];
  return rounds(E, { n: 2, time: n >= 6 ? 24 : 19, by: 60,
    make() {
      const P = [], lv = l => K.pick(WAIT.filter(w => w[1] === l && !P.some(p => p.txt === w[0]))), add = (w, sev, num) => P.push({ txt: w[0], key: w[1] * 100 - sev, num, lines: K.wrap(w[0], 12).slice(0, 3), seed: K.irnd(1, 4000), rank: 0 });
      add(lv(1), 0, ''); const fever = () => { const t = K.irnd(390, 402) / 10; return [['HIGH FEVER', 2], t - 39, 'T ' + t.toFixed(1)]; };
      if (n >= 6) { let a = fever(), b = fever(); while (b[2] === a[2]) b = fever(); add(...a); add(...b); } else if (Math.random() < .5) add(...fever()); else add(lv(2), 0, '');
      const p1 = K.irnd(5, 8); add(lv(3), p1, 'PAIN ' + p1); if (n >= 5) { let p2; do { p2 = K.irnd(2, 8); } while (p2 === p1); add(lv(3), p2, 'PAIN ' + p2); }
      add(lv(4), 0, 'T ' + (K.irnd(364, 372) / 10).toFixed(1));
      const order = P.slice().sort((a, b) => a.key - b.key); return { P: K.shuffle(P), order, next: 0, err: 0, bz: -1, bt: 0 };
    },
    update(r, dt) { r.bt = Math.max(0, r.bt - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#cfe3e6'); box(g, 4, 8, 172, 18, '#fff'); T(g, '1 BREATHING   2 BLEEDING, FEVER 39+', 8, 11, '#b8452f'); T(g, '3 PAIN (WORST FIRST)   4 PAPERWORK', 8, 18, '#3a6a7a');
      r.P.forEach((p, k) => { const [x, y] = pos(k), bz = r.bz === k && r.bt > 0; box(g, x, y, CW, CH, bz ? '#ffb0a0' : p.rank ? '#dfe8d8' : PAPER); K.face(g, x + 3, y + 3, p.seed, bz ? -1 : 0); if (p.num) T(g, p.num, x + 18, y + 6, '#b8452f');
        p.lines.forEach((l, i) => T(g, l, x + 3, y + 18 + i * 7, INK)); if (p.rank) { box(g, x + CW - 14, y + 2, 12, 12, GOOD); T(g, p.rank, x + CW - 8, y + 5, '#fff', { align: 'c' }); } });
    },
    down(r, x, y, S) {
      const k = r.P.findIndex((p, i) => { const [px, py] = pos(i); return x >= px && x < px + CW + 1 && y >= py && y < py + CH + 2; }); if (k < 0 || r.P[k].rank) return; const p = r.P[k];
      if (p !== r.order[r.next]) { r.err++; r.bz = k; r.bt = .45; S.spark(x, y, false); return; }
      p.rank = ++r.next; S.spark(x, y, true); if (r.next >= r.order.length - 1) { r.order[r.next].rank = r.next + 1; S.end(Math.max(0, 1 - .34 * r.err), r.err ? 'SORTED, WITH A WOBBLE' : K.pick(['GOOD CALL', 'RIGHT ORDER', 'SAMIRA NODS'])); }
    },
    want(r) { const k = r.P.indexOf(r.order[r.next]), [x, y] = pos(k); return { type: 'tap', x: x + 28, y: y + 20, ready: r.bt <= 0 }; },
  });
}

/* ---------- 2. vitals: the pulse against the clock, then the cuff ---------- */
function vitals(E, ctx) {
  const lv = ctx.level, seed = K.irnd(1, 4000), W0 = 1, WIN = 7.5, rate = 14 + 5 * E.d;
  E.cap('Tap once for every beat you feel.');
  const val = (r, t) => 185 - rate * Math.max(0, t - .8);
  return rounds(E, { n: 2, time: i => (i ? 13 : 10), steady: true, by: 96,
    make(i) {
      if (i === 0) { const iv = K.rnd(.54, .76), B = []; let t = W0 + K.rnd(.1, .4); while (t < W0 + WIN - .1) { B.push(t); t += iv * (lv >= 3 && Math.random() < .14 ? 1.7 : K.rnd(.94, 1.06)); } return { pulse: true, B, taps: 0, pop: 0, tp: 0 }; }
      E.cap('Tap at the first thump. Tap again when the thumps stop.');
      const sys = K.irnd(22, 30) * 5, dia = K.irnd(12, 17) * 5, iv = K.rnd(.5, .62), r = { sys, dia, iv, th: [], m: [], pop: 0 }; let t = .8 + (185 - sys) / rate; while (val(r, t) >= dia - .01) { r.th.push(t); t += iv; } r.last = r.th[r.th.length - 1]; r.t2 = val(r, r.last + iv); return r;
    },
    update(r, dt, S) {
      r.pop = Math.max(0, r.pop - dt); r.tp = Math.max(0, (r.tp || 0) - dt);
      if (r.pulse) { for (const b of r.B) if (S.age >= b && S.age - dt < b) r.pop = .16; if (S.age >= W0 + WIN + .25) { const n = r.B.length, d = Math.abs(r.taps - n); S.end(1 - d * .25, d ? 'IT WAS ' + n + ' X 6 = ' + n * 6 + '. YOU: ' + r.taps * 6 : 'PULSE ' + n * 6 + '. SPOT ON.'); } return; }
      for (const b of r.th) if (S.age >= b && S.age - dt < b) r.pop = .18; if (val(r, S.age) < 36) this.finish(r, S);
    },
    finish(r, S) { const q = k => (r.m[k] === undefined ? 0 : K.clamp(1.25 - Math.abs(r.m[k] - (k ? r.t2 : r.sys)) / 16)), s = (q(0) + q(1)) / 2; S.end(s, 'IT WAS ' + r.sys + ' OVER ' + r.dia + (s >= .85 ? '. GOOD EAR.' : '')); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#cfe3e6'); K.face(g, 162, 11, seed, S.fb > 0 && S.ok ? 1 : 0);
      if (r.pulse) {
        const on = S.age >= W0 && S.age < W0 + WIN; R(g, 4, 44, 100, 22, INK); R(g, 5, 45, 98, 20, '#e9b98f'); R(g, 80, 45, 23, 20, '#f6d3b3'); box(g, 60, 36, 14, 14, '#f6d3b3'); box(g, 68, 34, 14, 14, '#f6d3b3');
        K.disc(g, 70, 55, r.pop > 0 ? 6 : 3, r.pop > 0 ? '#e0527a' : '#c98f62'); T(g, 'TWO FINGERS ON THE WRIST', 6, 70, '#3a6a7a');
        K.disc(g, 138, 40, 22, INK); K.disc(g, 138, 40, 20, '#fff'); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; R(g, 138 + Math.sin(a) * 17, 40 - Math.cos(a) * 17, 1, 1, INK); } const a = K.clamp((S.age - W0) / WIN) * 6.283; K.line(g, 138, 40, 138 + Math.sin(a) * 16, 40 - Math.cos(a) * 16, BAD, 1); T(g, '10 SEC', 138, 66, INK, { align: 'c' });
        T(g, on ? 'COUNT' : S.age < W0 ? 'READY' : 'STOP', 30, 14, on ? '#b8452f' : INK, { align: 'c' }); T(g, r.taps, 30, 22, INK, { align: 'c', s: 2 }); if (r.tp > 0) K.ring(g, 30, 26, 11, GOLD, 1);
        R(g, 4, 80, 172, 22, '#1f3a2e'); for (let x = 0; x < 170; x++) { const tt = S.age - (169 - x) / 40; let y = 0; for (const b of r.B) { const d = tt - b; if (d >= 0 && d < .12) y = d < .04 ? 7 : d < .08 ? -3 : 2; } if (tt < S.age) R(g, 5 + x, 91 - y, 1, 1 + Math.abs(y), '#9df0b0'); }
        return;
      }
      K.disc(g, 56, 60, 40, INK); K.disc(g, 56, 60, 38, '#fff'); const ang = v => (-225 + (v - 20) / 180 * 270) * Math.PI / 180;
      for (let v = 20; v <= 200; v += 10) { const a = ang(v), big = v % 40 === 0; K.line(g, 56 + Math.cos(a) * (big ? 31 : 34), 60 + Math.sin(a) * (big ? 31 : 34), 56 + Math.cos(a) * 37, 60 + Math.sin(a) * 37, INK, 1); if (big) T(g, v, 56 + Math.cos(a) * 24, 58 + Math.sin(a) * 24, INK, { align: 'c' }); }
      const a = ang(val(r, S.age)); K.line(g, 56, 60, 56 + Math.cos(a) * 33, 60 + Math.sin(a) * 33, BAD, 2); K.disc(g, 56, 60, 3, INK);
      r.m.forEach(m => { const q = ang(m); K.disc(g, 56 + Math.cos(q) * 37, 60 + Math.sin(q) * 37, 2, GOLD); });
      const hs = r.pop > 0 ? 2 : 1; K.sprite(g, ['.aa.aa.', 'aaaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'], { a: r.pop > 0 ? '#e0527a' : '#c9a0a8' }, 130 - hs * 3, 16, hs); if (r.pop > 0) T(g, 'THUMP', 124, 34, '#e0527a', { align: 'c' });
      T(g, 'FIRST', 104, 46, '#3a6a7a'); T(g, r.m[0] === undefined ? '---' : Math.round(r.m[0]), 132, 44, INK, { s: 2 }); T(g, 'LAST', 104, 62, '#3a6a7a'); T(g, r.m[1] === undefined ? '---' : Math.round(r.m[1]), 132, 60, INK, { s: 2 });
      K.btn(g, [104, 76, 70, 20], r.m.length ? 'THEY STOPPED' : 'FIRST THUMP', { col: '#ffd84a', on: r.tp > 0 });
    },
    down(r, x, y, S) {
      r.tp = .12; if (r.pulse) { if (S.age >= W0 - .2 && S.age < W0 + WIN + .2) r.taps++; return; }
      if (r.m.length < 2) { r.m.push(val(r, S.age)); S.spark(140, 86, true); if (r.m.length === 2) this.finish(r, S); }
    },
    want(r, S) {
      if (r.pulse) return { type: 'tap', x: 90, y: 55, ready: r.taps < r.B.filter(b => b <= S.age).length };
      return { type: 'tap', x: 139, y: 86, ready: r.m.length === 0 ? S.age >= r.th[0] : S.age >= r.last + r.iv * .9 };
    },
  });
}

/* ---------- 3. wound care: the care plan from the tray, then set the dressing down ---------- */
function item(g, id, x, y) {
  if (id === 'GLOVES') { box(g, x + 3, y + 5, 10, 10, '#7ab8e8'); for (let k = 0; k < 4; k++) box(g, x + 2 + k * 3, y + 1, 3, 6, '#7ab8e8'); box(g, x + 12, y + 7, 4, 4, '#7ab8e8'); }
  else if (id === 'WIPE') { box(g, x + 2, y + 2, 12, 12, '#fff'); R(g, x + 7, y + 4, 2, 8, GOOD); R(g, x + 4, y + 7, 8, 2, GOOD); }
  else if (id === 'PLASTER') { box(g, x, y + 5, 16, 7, '#e9b98f'); R(g, x + 5, y + 6, 6, 5, '#fff4dc'); R(g, x + 2, y + 8, 1, 1, '#c98f62'); R(g, x + 13, y + 8, 1, 1, '#c98f62'); }
  else if (id === 'GAUZE') { box(g, x + 2, y + 2, 12, 12, '#fff'); for (let k = 0; k < 3; k++) { R(g, x + 5 + k * 3, y + 3, 1, 10, '#c8d0d8'); R(g, x + 3, y + 5 + k * 3, 10, 1, '#c8d0d8'); } }
  else if (id === 'WRAP') { K.disc(g, x + 7, y + 8, 6, INK); K.disc(g, x + 7, y + 8, 5, '#f1e4c8'); K.disc(g, x + 7, y + 8, 2, '#c8b890'); box(g, x + 10, y + 11, 6, 4, '#f1e4c8'); }
  else if (id === 'ICE') { box(g, x + 1, y + 3, 14, 11, '#a8dcf0'); R(g, x + 4, y + 6, 2, 2, '#fff'); R(g, x + 9, y + 9, 2, 2, '#fff'); R(g, x + 10, y + 5, 1, 1, '#fff'); R(g, x + 5, y + 10, 1, 1, '#fff'); }
  else if (id === 'TAPE') { K.disc(g, x + 8, y + 8, 7, INK); K.disc(g, x + 8, y + 8, 6, '#fff'); K.disc(g, x + 8, y + 8, 3, INK); K.disc(g, x + 8, y + 8, 2, '#cfe3e6'); }
  else if (id === 'TWEEZERS') { K.line(g, x + 2, y + 2, x + 13, y + 13, '#8a8f99', 2); K.line(g, x + 5, y + 1, x + 14, y + 12, '#5b5566', 2); }
  else if (id === 'LOLLIPOP') { R(g, x + 7, y + 8, 2, 8, '#fff'); R(g, x + 7, y + 8, 1, 8, '#c8b890'); K.disc(g, x + 8, y + 5, 5, INK); K.disc(g, x + 8, y + 5, 4, '#e0527a'); R(g, x + 6, y + 3, 2, 2, '#ffb0c8'); }
}
function dress(E, ctx) {
  const first = ctx.data && CARE.find(c => c[0] === ctx.data.ail), lv = ctx.level, sp = 34 + 34 * E.d; let last = null;
  E.cap(lv >= 2 ? 'Follow the care plan in order. Then set the dressing on the sore spot.' : 'Tap the things on the plan, in order. Then place the dressing.');
  const cell = k => [5 + k * 34.4, 66];
  return rounds(E, { n: 2, time: 20, by: 96,
    make(i) { const c = i === 0 && first ? first : K.pick(CARE.filter(q => q !== last && q !== first)); last = c; return { c, tray: K.shuffle([...new Set(c[1]), ...K.sample(ITEMS.filter(q => !c[1].includes(q)), 5 - new Set(c[1]).size)]), step: 0, err: 0, bz: -1, bt: 0, place: false, px: 90, dir: 1, wx: K.irnd(104, 156), seed: K.irnd(1, 4000) }; },
    update(r, dt) { r.bt = Math.max(0, r.bt - dt); if (r.place) { r.px += r.dir * sp * dt; if (r.px > 166) { r.px = 166; r.dir = -1; } if (r.px < 92) { r.px = 92; r.dir = 1; } } },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#cfe3e6'); K.card(g, 4, 10, 78, 52, PAPER); T(g, 'CARE PLAN:', 7, 13, '#b8452f'); T(g, r.c[0], 7, 20, INK);
      r.c[1].forEach((s, k) => { T(g, (k + 1) + ' ' + s, 9, 29 + k * 8, k < r.step ? '#9a8f80' : k === r.step && !r.place ? '#b8452f' : INK); if (k < r.step) tick(g, 70, 28 + k * 8, true); });
      box(g, 86, 10, 90, 52, '#fff'); K.face(g, 160, 13, r.seed, S.fb > 0 ? (S.ok ? 1 : -1) : r.place ? 0 : 0); R(g, 90, 40, 82, 14, INK); R(g, 90, 41, 82, 12, '#e9b98f'); R(g, 90, 41, 82, 3, '#f6d3b3');
      R(g, r.wx - 3, 44, 7, 5, '#e88a7a'); R(g, r.wx - 1, 45, 3, 3, '#d8604e');
      if (r.place || r.done !== undefined) { const x = r.done !== undefined ? r.done : r.px, id = r.c[2]; if (id === 'WRAP') { box(g, x - 7, 39, 15, 16, '#f1e4c8'); R(g, x - 3, 40, 1, 14, '#c8b890'); R(g, x + 2, 40, 1, 14, '#c8b890'); } else item(g, id, x - 8, r.done !== undefined ? 39 : 24); if (r.done === undefined) { R(g, x, 37, 1, 3, INK); T(g, 'TAP TO PLACE', 131, 14, '#b8452f', { align: 'c' }); } }
      R(g, 0, 64, 180, 34, '#9ab0b8'); R(g, 0, 64, 180, 1, INK); r.tray.forEach((id, k) => { const [x, y] = cell(k), bz = r.bz === k && r.bt > 0; box(g, x, y, 33, 30, bz ? '#ffb0a0' : '#eef4f6'); item(g, id, x + 8, y + 3); T(g, id, x + 16, y + 22, '#3a6a7a', { align: 'c' }); });
    },
    down(r, x, y, S) {
      if (r.place) { const d = Math.abs(r.px - r.wx); r.done = r.px; r.place = false; const q2 = K.clamp(1.25 - d / 9), q1 = Math.max(0, 1 - .3 * r.err); S.spark(r.px, 46, q2 > .6); S.end(.55 * q1 + .45 * q2, q2 >= .85 && !r.err ? K.pick(['ALL BETTER', 'NEAT WORK', 'BRAVE PATIENT']) : q2 < .6 ? 'DRESSING IS OFF THE SPOT' : 'DONE, A LITTLE UNTIDY'); return; }
      const k = r.tray.findIndex((id, i) => { const [cx, cy] = cell(i); return x >= cx - .5 && x < cx + 34 && y >= cy - 2 && y <= cy + 32; }); if (k < 0) return;
      if (r.tray[k] === r.c[1][r.step]) { r.step++; S.spark(x, y, true); if (r.step >= r.c[1].length) r.place = true; } else { r.err++; r.bz = k; r.bt = .4; S.spark(x, y, false); }
    },
    want(r) { if (r.place) return { type: 'tap', x: 131, y: 46, ready: Math.abs(r.px - r.wx) < 2.5 }; const k = r.tray.indexOf(r.c[1][r.step]), [x, y] = cell(k); return { type: 'tap', x: x + 16, y: y + 15, ready: r.bt <= 0 }; },
  });
}

/* ---------- 4. the chart: which entry does not match your notes? ---------- */
function chart(E, ctx) {
  const lv = ctx.level, rows = lv >= 3 ? 6 : 5, OK = [106, 88, 70, 18], canOk = lv >= 3; let okLeft = canOk ? 1 : 0;
  E.cap(canOk ? 'Tap the chart line that does not match the notes. Or: all correct.' : 'Tap the chart line that does not match your notes.');
  const swap = s => { const a = s.split(''), d = a.map((c, i) => i).filter(i => /\d/.test(a[i]) && /\d/.test(a[i + 1] || '') && a[i] !== a[i + 1]); if (!d.length) return null; const i = K.pick(d); [a[i], a[i + 1]] = [a[i + 1], a[i]]; return a.join(''); };
  return rounds(E, { n: 3, time: 14, by: 8,
    make(i) {
      const name = K.pick(NAMES), F = [['NAME', name], ['AGE', String(K.irnd(13, 89))], ['TEMP', (K.irnd(364, 389) / 10).toFixed(1)], ['PULSE', String(K.irnd(58, 109))], ['BP', K.irnd(21, 29) * 5 + '/' + K.irnd(13, 18) * 5]];
      if (rows === 6) F.push(['ALLERGY', K.pick(['NONE', 'PENICILLIN', 'NUTS', 'LATEX', 'PLASTERS'])]);
      const allOk = okLeft > 0 && i > 0 && Math.random() < .5; if (allOk) okLeft--; let bad = allOk ? -1 : K.irnd(0, rows - 1); const C = F.map(f => f[1]);
      if (bad >= 0) { const v = C[bad]; let w = null; if (bad === 0) { w = v.replace(/[AEIOU]/, c => (c === 'A' ? 'E' : c === 'E' ? 'A' : c === 'O' ? 'A' : c === 'I' ? 'E' : 'O')); if (w === v) w = v + 'S'; } else if (bad === 5) w = K.pick(['NONE', 'PENICILLIN', 'NUTS', 'LATEX'].filter(a => a !== v)); else w = swap(v) || (bad === 2 ? (+v + 1).toFixed(1) : String(+v.split('/')[0] + 10) + (v.includes('/') ? '/' + v.split('/')[1] : '')); C[bad] = w; }
      const notes = lv >= 3 ? K.shuffle(F) : F; return { F, C, bad, notes, pick: -1 };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#cfe3e6'); K.card(g, 4, 9, 96, 98, PAPER); T(g, 'THE CHART', 52, 13, '#b8452f', { align: 'c' });
      const ph = rows === 6 ? 14 : 16, y0 = rows === 6 ? 21 : 23;
      r.F.forEach((f, k) => { const y = y0 + k * ph, show = S.fb > 0 && k === r.bad; R(g, 6, y, 92, ph - 2, show ? '#ffd0c8' : k === r.pick ? '#ffe9a8' : k % 2 ? '#f7efd9' : '#fff'); T(g, f[0], 9, y + (ph - 7) / 2, '#3a6a7a'); T(g, r.C[k], 96, y + (ph - 7) / 2, INK, { align: 'r' }); });
      box(g, 104, 9, 73, canOk ? 75 : 98, '#ffef9a'); T(g, 'YOUR NOTES', 140, 13, '#7a6a10', { align: 'c' }); r.notes.forEach((f, k) => { const y = 23 + k * (canOk ? 10 : 13); T(g, f[0] === 'ALLERGY' ? 'ALLGY' : f[0], 107, y, '#7a6a10'); T(g, f[1], 174, y, INK, { align: 'r' }); });
      if (canOk) K.btn(g, OK, 'ALL CORRECT', { col: S.fb > 0 && r.bad < 0 ? '#bfe8b0' : '#fff' });
    },
    down(r, x, y, S) {
      const ph = rows === 6 ? 14 : 16, y0 = rows === 6 ? 21 : 23; let k = -2; if (canOk && K.hit(OK, x, y, 2)) k = -1; else if (x >= 4 && x <= 101 && y >= y0 && y < y0 + rows * ph) k = Math.floor((y - y0) / ph); if (k === -2) return;
      r.pick = k; const ok = k === r.bad; S.spark(x, y, ok); S.end(ok ? 1 : 0, ok ? K.pick(['GOOD CATCH', 'SHARP EYES', 'CHARTED RIGHT']) : r.bad < 0 ? 'IT WAS ALL CORRECT' : 'IT WAS THE ' + r.F[r.bad][0]);
    },
    want(r) { const ph = rows === 6 ? 14 : 16, y0 = rows === 6 ? 21 : 23; return r.bad < 0 ? { type: 'tap', x: OK[0] + 35, y: OK[1] + 9, ready: true } : { type: 'tap', x: 52, y: y0 + r.bad * ph + ph / 2 - 1, ready: true }; },
  });
}

/* ---------- 5. the right dose: weight times dose, drawn up to the line (tier 2) ---------- */
function dose(E, ctx) {
  const lv = ctx.level, X0 = 14, PX = 13, GIVE = [126, 86, 50, 19], seed = K.irnd(1, 4000), names = K.sample(SYRUP, 3);
  E.cap(lv >= 3 ? 'Milligrams needed, divided by the strength of the bottle.' : 'Weight times the dose. Drag the plunger to the line, then Give.');
  return rounds(E, { n: 3, time: 16, by: 8,
    make(i) {
      let lines, target;
      if (lv >= 3) { let d, c, w, g = 0; do { target = K.irnd(2, 18) / 2; c = K.pick([10, 20, 25, 50]); d = K.pick([2, 5, 10]); w = target * c / d; } while ((w % 1 || w < 6 || w > 40) && g++ < 400); if (w % 1 || w < 6 || w > 40) { d = 5; c = 10; w = 12; target = 6; } lines = ['DOSE: ' + d + ' MG PER KG', 'WEIGHT: ' + w + ' KG', 'BOTTLE: ' + c + ' MG IN EACH ML']; }
      else { const half = Math.random() < .5, w = half ? K.irnd(3, 10) * 2 : K.irnd(2, 9) * 4; target = w * (half ? .5 : .25); if (target > 10) target = 10; lines = ['DOSE: ' + (half ? '0.5' : '0.25') + ' ML PER KG', 'WEIGHT: ' + (target / (half ? .5 : .25)) + ' KG']; }
      return { lines, target, v: 0, drag: false, name: names[i], face: seed + i * 53 };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#cfe3e6'); K.card(g, 4, 12, 138, 30, PAPER); T(g, r.name, 8, 15, '#b8452f'); r.lines.forEach((l, k) => T(g, l, 8, 22 + k * 6.5, INK)); K.face(g, 154, 16, r.face, S.fb > 0 ? (S.ok ? 1 : -1) : 0);
      for (let k = 0; k <= 20; k++) { const x = X0 + k * PX / 2; R(g, x, k % 2 ? 53 : 51, 1, k % 2 ? 3 : 5, INK); if (k % 4 === 0) T(g, k / 2, x + 1, 45, INK, { align: 'c' }); } T(g, 'ML', 160, 45, '#3a6a7a');
      R(g, 4, 62, 10, 4, '#8a8f99'); box(g, X0 - 1, 56, PX * 10 + 3, 16, '#eef6fa'); const hx = X0 + r.v * PX; R(g, X0, 57, hx - X0, 14, '#f08ab0'); R(g, X0, 57, hx - X0, 3, '#f8b8d0'); R(g, hx, 56, 3, 16, INK); R(g, hx + 3, 62, 20, 4, '#8a8f99'); box(g, hx + 22, 55, 5, 18, '#5b5566');
      if (S.fb > 0) { const tx = X0 + r.target * PX; R(g, tx, 50, 1, 24, GOOD); R(g, tx - 2, 74, 5, 2, GOOD); }
      T(g, r.v.toFixed(1) + ' ML', 8, 90, INK, { s: 2 }); K.btn(g, GIVE, 'GIVE', { col: '#ffd84a' });
    },
    set(r, x) { r.v = K.clamp(Math.round((x - X0) / PX * 2) / 2, 0, 10); },
    down(r, x, y, S) { if (K.hit(GIVE, x, y, 2)) { const d = Math.abs(r.v - r.target); S.spark(150, 90, d === 0); S.end(d === 0 ? 1 : d <= .5 ? .5 : 0, d === 0 ? K.pick(['RIGHT TO THE LINE', 'EXACTLY RIGHT', 'DOWN THE HATCH']) : 'SHOULD BE ' + r.target.toFixed(1) + ' ML'); return; } if (y >= 40 && y <= 82) { r.drag = true; this.set(r, x); } },
    move(r, x) { if (r.drag) this.set(r, x); },
    up(r) { r.drag = false; },
    want(r) { return r.v !== r.target ? { type: 'drag', x: X0 + r.v * PX + 1, y: 64, tx: X0 + r.target * PX, ty: 64, ready: !r.drag } : { type: 'tap', x: GIVE[0] + 25, y: GIVE[1] + 9, ready: true }; },
  });
}

/* ---------- 6. the medication round: right patient, right medicine, right time (tier 2) ---------- */
function meds(E, ctx) {
  const n = ctx.level >= 3 ? 5 : 4, due = ctx.level >= 3 ? 3 : 2, BW = n === 5 ? 34 : 42;
  E.cap('Only what is due NOW. Drag the right cup to the right bed.');
  return rounds(E, { n: 1, time: 42, by: 146, pause: 1.2,
    make() {
      const hr = K.irnd(8, 15), now = hr + ':00', names = K.sample(NAMES.filter(x => x.length <= 6), n), dr = K.sample(DRUGS, n + 1);
      const rows = names.map((nm, k) => ({ nm, d: dr[k < due ? k : K.irnd(0, n - 1)], t: k < due ? now : K.pick([(hr + 2) + ':00', (hr + 4) + ':00', 'GIVEN']), due: k < due, given: false }));
      if (due === 3) rows[2].d = rows[0].d;
      return { now, rows: K.shuffle(rows), beds: K.shuffle(names.map((nm, k) => ({ nm, seed: K.irnd(1, 4000) }))), cups: K.shuffle([...new Set(rows.map(q => q.d)), dr[n]].filter((v, i, a) => a.indexOf(v) === i)), drag: null, err: 0, why: '', wt: 0 };
    },
    update(r, dt) { r.wt = Math.max(0, r.wt - dt); },
    cupX: (r, k) => 90 - r.cups.length * 15 + k * 30,
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#cfe3e6'); K.card(g, 4, 9, 172, 14 + n * 8, PAPER); T(g, 'MEDICATION SHEET', 8, 12, '#b8452f'); T(g, 'NOW ' + r.now, 172, 12, INK, { align: 'r' }); R(g, 6, 19, 168, 1, '#c8b890');
      r.rows.forEach((q, k) => { const y = 22 + k * 8; if (q.given) R(g, 6, y - 1, 168, 7, '#dff0d8'); T(g, q.nm, 8, y, INK); T(g, q.d[0], 60, y, q.d[1] === '#f2c230' ? '#a07a10' : q.d[1]); T(g, q.t, 150, y, q.t === r.now ? '#b8452f' : '#9a8f80', { align: 'r' }); if (q.given) tick(g, 160, y, true); });
      const by = 72; r.beds.forEach((b, k) => { const x = 90 - n * BW / 2 + k * BW; box(g, x + 2, by + 12, BW - 4, 22, '#fff'); R(g, x + 3, by + 22, BW - 6, 11, '#a8c8e8'); box(g, x + 2, by + 8, 4, 28, '#8a8f99'); K.face(g, x + BW / 2 - 6, by + 6, b.seed, 0); box(g, x + 1, by + 36, BW - 2, 9, '#fff'); T(g, b.nm, x + BW / 2, by + 38, INK, { align: 'c' }); });
      R(g, 0, 124, 180, 36, '#9ab0b8'); R(g, 0, 124, 180, 1, INK);
      r.cups.forEach((d, k) => { if (r.drag && r.drag.k === k) return; const x = this.cupX(r, k); this.cup(g, d, x + 15, 132); });
      if (r.drag) this.cup(g, r.cups[r.drag.k], r.drag.x, r.drag.y - 8);
      if (r.wt > 0) T(g, r.why, 90, 64, BAD, { align: 'c', bg: PAPER });
    },
    cup(g, d, cx, y) { box(g, cx - 7, y, 14, 12, '#fff'); R(g, cx - 6, y + 5, 12, 6, d[1]); R(g, cx - 8, y, 16, 2, INK); T(g, d[0], cx, y + 15, INK, { align: 'c' }); },
    down(r, x, y) { const k = r.cups.findIndex((d, i) => Math.abs(x - (this.cupX(r, i) + 15)) <= 15 && y >= 122); if (k >= 0) r.drag = { k, x, y }; },
    move(r, x, y) { if (r.drag) { r.drag.x = x; r.drag.y = y; } },
    up(r, x, y, S) {
      if (!r.drag) return; const d = r.cups[r.drag.k]; r.drag = null; if (y < 62 || y > 122) return; const b = K.clamp(Math.floor((x - (90 - n * BW / 2)) / BW), 0, n - 1), bed = r.beds[b], row = r.rows.find(q => q.nm === bed.nm);
      if (row.due && !row.given && row.d === d) { row.given = true; S.spark(x, y, true); if (r.rows.every(q => !q.due || q.given)) S.end(Math.max(0, 1 - .34 * r.err), r.err ? 'ROUND DONE, WITH A SLIP' : 'A CLEAN ROUND'); return; }
      r.err++; r.wt = 1.1; S.spark(x, y, false); r.why = row.given ? 'ALREADY GIVEN' : !row.due ? (row.t === 'GIVEN' ? 'ALREADY GIVEN TODAY' : 'NOT DUE UNTIL ' + row.t) : 'WRONG MEDICINE FOR ' + bed.nm;
    },
    want(r) { const row = r.rows.find(q => q.due && !q.given); if (!row) return { ready: false }; const k = r.cups.indexOf(row.d), b = r.beds.findIndex(q => q.nm === row.nm); return { type: 'drag', x: this.cupX(r, k) + 15, y: 138, tx: 90 - n * BW / 2 + b * BW + BW / 2, ty: 92, ready: !r.drag }; },
  });
}

/* ---------- 7. the bed board: who goes where (tier 3, a responsibility game) ---------- */
function beds(E, ctx) {
  const hard = ctx.level >= 4, DONE = [122, 8, 54, 15];
  E.cap(hard ? 'Tap a patient, then a bed. Catching always means isolation.' : 'Tap a patient, then the bed their need calls for.');
  return rounds(E, { n: 1, time: 45, by: 146, pause: 1.2,
    make() {
      const kinds = hard ? ['iso', 'desk', 'quiet', 'kids', 'any', 'any'] : K.sample(['iso', 'desk', 'quiet', 'kids'], 3).concat(['any']);
      const P = kinds.map(k => ({ k, txt: K.pick(NEEDS[k].filter(t => true)), seed: K.irnd(1, 4000), bed: -1 })); if (hard) { const kid = P.find(p => p.k === 'kids'); kid.txt = 'AGE 5, FLU, CATCHING'; kid.k = 'iso'; P.find(p => p.txt !== kid.txt && p.k === 'iso').k = 'iso2'; }
      const used = []; P.forEach(p => { if (p.k === 'any') { let t; do { t = K.pick(NEEDS.any); } while (used.includes(t)); used.push(t); p.txt = t; } p.lines = K.wrap(p.txt, 16).slice(0, 2); });
      const B = (hard ? ['iso', 'iso2', 'desk', 'quiet', 'kids', 'any'] : [...new Set(kinds)].concat(K.sample(['iso', 'desk', 'quiet', 'kids'].filter(k => !kinds.includes(k)), 1))).map(k => ({ k, name: k === 'iso2' ? 'ISOLATION ROOM 2' : ROOMS[k] }));
      return { P: K.shuffle(P), B: K.shuffle(B), sel: -1, bz: 0 };
    },
    ok(r, p) { if (p.bed < 0) return false; const b = r.B[p.bed].k; if (p.k === 'any') return b === 'any' || (hard && b === 'kids'); return b.replace('2', '') === p.k.replace('2', ''); },
    update(r, dt) { r.bz = Math.max(0, r.bz - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#cfe3e6'); T(g, 'WAITING', 6, 13, '#3a6a7a'); T(g, 'BEDS', 94, 13, '#3a6a7a'); K.btn(g, DONE, 'DONE', { col: r.P.every(p => p.bed >= 0) ? '#ffd84a' : '#fff', dim: r.P.some(p => p.bed < 0) });
      r.P.forEach((p, k) => { const y = 26 + k * 20, res = S.fb > 0; box(g, 4, y, 86, 18, r.sel === k ? '#ffe9a8' : p.bed >= 0 ? '#e4ecd8' : PAPER, res ? (this.ok(r, p) ? GOOD : BAD) : INK); K.face(g, 6, y + 3, p.seed, res ? (this.ok(r, p) ? 1 : -1) : 0); p.lines.forEach((l, i) => T(g, l, 20, y + (p.lines.length > 1 ? 3 : 6) + i * 7, INK)); });
      r.B.forEach((b, k) => { const y = 26 + k * 20, who = r.P.find(p => p.bed === k); box(g, 94, y, 82, 18, who ? '#fff' : '#eef4f6'); T(g, b.name.replace(' ROOM', ''), 97, y + 3, b.k.startsWith('iso') ? '#b8452f' : INK); T(g, b.k === 'any' ? 'ANYONE' : b.k === 'kids' ? 'CHILDREN' : b.k === 'desk' ? 'IN SIGHT' : b.k === 'quiet' ? 'DARK, CALM' : 'DOOR SHUT', 97, y + 10, '#7a8a90'); if (who) K.face(g, 161, y + 3, who.seed, 0); else { R(g, 160, y + 9, 13, 5, '#a8c8e8'); R(g, 159, y + 5, 2, 10, '#8a8f99'); } });
      if (r.bz > 0) T(g, 'PLACE EVERYONE FIRST', 90, 150, BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y, S) {
      if (K.hit(DONE, x, y, 2)) { if (r.P.some(p => p.bed < 0)) { r.bz = 1; return; } return this.finish(r, S); }
      const k = Math.floor((y - 26) / 20); if (y < 26 || k < 0) return;
      if (x < 92) { if (k < r.P.length) { r.sel = r.sel === k ? -1 : k; if (r.P[k].bed >= 0) r.P[k].bed = -1; } return; }
      if (k >= r.B.length || r.sel < 0) return; const o = r.P.find(p => p.bed === k); if (o) o.bed = -1; r.P[r.sel].bed = k; r.sel = -1; S.spark(134, 26 + k * 20 + 9, true);
    },
    finish(r, S) { const c = r.P.filter(p => this.ok(r, p)).length, f = c / r.P.length; S.end(f >= 1 ? 1 : f * .8, f >= 1 ? 'EVERYONE WHERE THEY SHOULD BE' : (r.P.length - c) + ' IN THE WRONG BED'); },
    timeout(r, S) { this.finish(r, S); },
    want(r) {
      const bad = r.P.findIndex(p => p.bed >= 0 && !this.ok(r, p)); if (bad >= 0) return { type: 'tap', x: 40, y: 26 + bad * 20 + 9, ready: true };
      const k = r.sel >= 0 ? r.sel : r.P.findIndex(p => p.bed < 0); if (k < 0) return { type: 'tap', x: DONE[0] + 27, y: DONE[1] + 7, ready: true };
      if (r.sel < 0) return { type: 'tap', x: 40, y: 26 + k * 20 + 9, ready: true };
      const p = r.P[k], free = i => !r.P.some(q => q.bed === i); let b = r.B.findIndex((q, i) => free(i) && q.k.replace('2', '') === p.k.replace('2', '')); if (b < 0) b = r.B.findIndex((q, i) => free(i) && q.k === 'kids'); if (b < 0) b = r.B.findIndex((q, i) => free(i));
      return { type: 'tap', x: 134, y: 26 + b * 20 + 9, ready: true };
    },
  });
}

/* ---------- 8. the hand-over: what must the night shift know? (tier 3, a responsibility game) ---------- */
function handover(E, ctx) {
  const n = 7, nf = ctx.level >= 4 ? K.irnd(3, 4) : 3, GO = [112, 8, 64, 15];
  E.cap('Flag what is still to do, and every allergy. Leave the rest.');
  return rounds(E, { n: 1, time: 42, by: 146, pause: 1.3,
    make() { const L = K.shuffle([...K.sample(FLAG, nf).map(t => ({ t, f: true })), ...K.sample(NOFLAG, n - nf).map(t => ({ t, f: false }))]); L.forEach((l, k) => { l.on = false; l.bed = k + 1; }); return { L }; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#cfe3e6'); T(g, 'NOTES FOR NIGHTS', 6, 13, '#3a6a7a'); K.btn(g, GO, 'HAND OVER', { col: '#ffd84a' });
      r.L.forEach((l, k) => { const y = 27 + k * 18, res = S.fb > 0; box(g, 4, y, 172, 16, l.on ? '#ffe0d8' : PAPER, res ? (l.on === l.f ? GOOD : BAD) : INK); T(g, 'B' + l.bed, 8, y + 6, '#3a6a7a'); T(g, l.t, 22, y + 6, INK); if (l.on) { R(g, 164, y + 3, 1, 11, INK); R(g, 165, y + 3, 8, 5, BAD); } else { R(g, 164, y + 3, 1, 11, '#c8b890'); } });
    },
    down(r, x, y, S) {
      if (K.hit(GO, x, y, 2)) return this.finish(r, S); const k = Math.floor((y - 27) / 18); if (y < 27 || k < 0 || k >= n) return; r.L[k].on = !r.L[k].on; S.spark(168, 27 + k * 18 + 6, r.L[k].on);
    },
    finish(r, S) { const w = r.L.filter(l => l.on !== l.f).length; S.end(1 - w * .25, w ? w + (w > 1 ? ' LINES' : ' LINE') + ' WRONG. SEE THE RED.' : 'NIGHTS KNOW EVERYTHING'); },
    timeout(r, S) { if (r.L.some(l => l.on)) this.finish(r, S); },
    want(r) { const k = r.L.findIndex(l => l.on !== l.f); return k >= 0 ? { type: 'tap', x: 90, y: 27 + k * 18 + 8, ready: true } : { type: 'tap', x: GO[0] + 32, y: GO[1] + 7, ready: true }; },
  });
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'nurse',
  tiers: [
    { name: 'Nursing assistant', does: 'Triage the waiting room, take vitals, dress scrapes and sprains, check the charts',
      tease: [{ who: 'samira', text: 'Staff nurses draw up the doses. Weight times dose. Start practicing your sevens.' }, { who: 'hal', text: 'The medication trolley has a squeaky wheel. One day it will be YOUR squeaky wheel.' },
        { who: 'faye', text: 'I am told that you will soon check my arithmetic. I welcome it. Mostly.' }, { who: 'samira', text: 'Right patient, right medicine, right time. Say it until it is boring. Then it is yours.' }] },
    { name: 'Staff nurse', does: 'Work out and draw up doses, run the medication round',
      tease: [{ who: 'samira', text: 'The bed board is mine for now. Watch where I put people. One day you hold the marker.' }, { who: 'hal', text: 'Samira does the hand-over from memory. She has forgotten nothing since 2009.' },
        { who: 'faye', text: 'A charge nurse decides who goes where. I only decide what is wrong with them.' }, { who: 'samira', text: 'Listen for the "one more thing" at hand-over. It is always the thing.' }] },
    { name: 'Charge nurse', does: 'Run the bed board and give the hand-over to the night shift' },
  ],
  tasks: [
    { id: 'triage_room', name: 'Triage the Waiting Room', station: 'reception', minutes: 3, anim: 'talk', bonus: 1 },
    { id: 'check_chart', name: 'Check the Charts', station: 'chart_desk', minutes: 4, anim: 'type', bonus: 1 },
    { id: 'draw_dose', name: 'Draw Up the Dose', station: 'supply_cabinet', minutes: 3, anim: 'work', bonus: 1.5, tier: 2 },
    { id: 'meds_round', name: 'Medication Round', station: 'exam_room', minutes: 8, anim: 'work', bonus: 2.5, tier: 2 },
    { id: 'bed_board', name: 'Set the Bed Board', station: 'chart_desk', minutes: 6, anim: 'work', bonus: 2.5, tier: 3 },
    { id: 'hand_over', name: 'Give the Hand-over', station: 'reception', minutes: 6, anim: 'talk', bonus: 2.5, tier: 3 },
  ],
  games: {
    triage: { title: 'Triage', hint: 'Tap who is seen next, most urgent first.', tier: 1, make: triage },
    vitals: { title: 'Take Vitals', hint: 'Count the pulse. Then catch the thumps.', tier: 1, make: vitals },
    dress: { title: 'Patch Up', hint: 'Follow the plan, then place the dressing.', tier: 1, make: dress },
    chart: { title: 'Check the Chart', hint: 'Tap the line that does not match.', tier: 1, make: chart },
    dose: { title: 'The Right Dose', hint: 'Work it out. Drag the plunger. Give.', tier: 2, make: dose },
    meds: { title: 'Medication Round', hint: 'Right patient, right medicine, right time.', tier: 2, tall: true, make: meds },
    beds: { title: 'The Bed Board', hint: 'Tap a patient, then the right bed.', tier: 3, tall: true, make: beds },
    handover: { title: 'The Hand-over', hint: 'Flag what the night shift must know.', tier: 3, tall: true, make: handover },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier, seat = { tag: 'waiting_room', mode: 'seat', anim: 'sit' }, bed = { tag: 'exam_room', mode: 'bed' };
    const tri = title => ({ title, steps: [s('triage_room', { game: 'triage' })] });
    const chk = title => ({ title, steps: [s('check_chart', { game: 'chart' })] });
    const patient = () => {
      if (t >= 2 && Math.random() < .4) return { title: 'Child with a fever', custAt: { tag: 'reception' }, steps: [s('call_patient', { cust: seat }), s('take_vitals', { cust: bed, game: 'vitals' }), s('draw_dose', { game: 'dose' }), s('treat', { name: 'Give the Medicine', custLeave: 1 })] };
      const c = K.pick(CARE); return { title: 'Patient with ' + c[0], custAt: { tag: 'reception' }, steps: [s('call_patient', { cust: seat }), s('take_vitals', { cust: bed, game: 'vitals' }), s('fetch_supplies', { carry: 'box' }), s('treat', { game: 'dress', data: { ail: c[0] }, custLeave: 1 })] };
    };
    const quick = () => { const c = K.pick(CARE); return { title: 'Walk-in: ' + c[0], custAt: { tag: 'reception' }, steps: [s('call_patient', { cust: bed }), s('treat', { game: 'dress', data: { ail: c[0] }, custLeave: 1 })] }; };
    return [
      { id: 'open', name: 'Morning set-up', share: .13, say: 'Samira: "Did you eat? Don\'t lie to a nurse. We can tell by the eyes."',
        must: [{ id: 'night', make: () => chk('The night charts') }, { id: 'room', make: () => tri('First look at the waiting room') }] },
      { id: 'clinic', name: 'Morning clinic', share: .22, say: 'Hal: "Number one, please! Take your time, the chair is not going anywhere."',
        stream: [{ id: 'pt', every: [24, 32], first: 1, max: t >= 2 ? 2 : 1, patience: 180, make: patient }, { id: 'chart', every: [45, 60], first: 25, make: () => chk('Charts are piling up') }, { id: 'tidy', filler: 1, make: () => chk('Tidy the charts') }] },
      { id: 'rush', name: 'The eleven o\'clock pile-up', share: .28, say: 'Hal: "Full house. I have put the kettle on for the waiting room. It is manners."',
        must: [{ id: 'full', par: true, make: () => tri('The waiting room is full') }],
        stream: [{ id: 'pt', every: [16, 22], first: 2, max: 2, patience: 165, make: patient }, { id: 'walk', every: [26, 34], first: 10, max: 1, patience: 135, make: quick }, { id: 'tidy', filler: 1, make: () => chk('A minute for the charts') }] },
      { id: 'lull', name: 'After lunch', share: .22, say: 'Samira: "Sit for a minute. Doctor says so. I\'m the doctor now."',
        must: [t < 3 && { id: 'catch', par: true, make: () => chk('Catch up the morning charts') }, { id: 'round', tier: 2, par: true, make: () => ({ title: 'The medication round', steps: [s('meds_round', { game: 'meds' })] }) }, { id: 'board', tier: 3, par: true, make: () => ({ title: 'The bed board for tonight', steps: [s('bed_board', { game: 'beds' })] }) }].filter(Boolean),
        stream: [{ id: 'pt', every: [40, 50], first: 30, max: 1, patience: 180, make: quick }, { id: 'stock', filler: 1, make: () => ({ title: 'Restock the cabinet', steps: [s('fetch_supplies', { name: 'Restock the Cabinet' })] }) }] },
      { id: 'close', name: 'Hand-over', share: .15, say: 'Samira: "Chart it now. In an hour you will remember a different day."',
        must: [{ id: 'last', make: () => tri('Last look at the waiting room') }, { id: 'charts', make: () => chk('The last charts') }, { id: 'nights', tier: 3, make: () => ({ title: 'Hand over to nights', steps: [s('hand_over', { game: 'handover' })] }) }],
        stream: [{ id: 'endf', filler: 1, make: () => ({ title: 'Restock the cabinet', steps: [s('fetch_supplies', { name: 'Restock the Cabinet' })] }) }] },
    ];
  },
  goals: [
    { id: 'nowait', text: 'Nobody gives up waiting', bonus: 4, test: s => s.missed === 0 && s.served > 0 },
    { id: 'vitals', text: 'Vitals: 3 stars on average', bonus: 4, test: s => s.count('vitals') > 0 && s.avg('vitals') >= .85 },
    { id: 'chart', text: 'No wrong chart entry gets past you', bonus: 4, test: s => s.count('chart') > 1 && s.min('chart') >= .6 },
    { id: 'gentle', text: 'Every dressing 2 stars or better', bonus: 3, test: s => s.count('dress') > 0 && s.min('dress') >= .55 },
    { id: 'lists', text: 'Finish the set-up and the hand-over lists', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'dose', tier: 2, text: 'Every dose right to the line', bonus: 5, test: s => s.count('dose') > 0 && s.min('dose') >= .8 },
    { id: 'round', tier: 2, text: 'A clean medication round', bonus: 4, test: s => s.best('meds') >= .85 },
    { id: 'board', tier: 3, text: 'The bed board: everyone in the right bed', bonus: 5, test: s => s.best('beds') >= .85 },
  ],
  pace: 2.5,
};
export const order = 132;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  triage: ["Samira: \"The right one first. That is the whole job.\"", "Samira: \"Look at the faces, not the queue. Again tomorrow.\""],
  vitals: ["Samira: \"Your count matches the monitor. Write it down.\"", "Samira: \"Count again. A pulse is not a guess.\""],
  dress: ["Hal: \"Neat. That will stay on through a football match.\"", "Hal: \"It will hold. Follow the plan next time, step by step.\""],
  chart: ["Samira: \"You caught it. The chart and the patient agree now.\"", "Samira: \"That line was fine. The wrong one is still there.\""],
  dose: ["Samira: \"To the line. Right dose, right patient.\"", "Samira: \"Stop. Work it out again before anything is given.\""],
  meds: ["Samira: \"Every cup to the right bed, on time. Good round.\"", "Samira: \"Check the wristband every time. Every single time.\""],
  beds: ["Hal: \"Everybody has the right bed. Nights will bless you.\"", "Hal: \"Two of those need swapping. I will ring the porter.\""],
  handover: ["Samira: \"Nights know what matters. You can go home.\"", "Samira: \"You left something out. Nights will find it at 3 a.m.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  triage: ["samira", "Look at each person waiting, and what is wrong.", "Tap who must be seen first: the most urgent.", "Then the next most urgent, until all are placed."],
  vitals: ["samira", "Feel the pulse: tap once for every beat.", "Then listen: tap at the first thump you hear.", "Tap again the moment the thumps stop."],
  dress: ["hal", "The care plan lists what to do, in order.", "Tap those things on the tray in that order.", "Then the dressing slides: tap when it is over the sore."],
  chart: ["samira", "Your notes are on the right, the chart on the left.", "Read them line against line.", "Tap the chart line that does not match the notes.", "If every line matches, press All correct."],
  dose: ["samira", "Work out the dose from the card.", "Drag the plunger until the syringe is at that line.", "Check it once more. Then press Give."],
  meds: ["hal", "Each cup has a name, a medicine and a time.", "Only what is due NOW goes out.", "Drag the right cup to the right bed."],
  beds: ["faye", "Tap a patient to read what they need.", "Then tap the bed that suits that need.", "Anything catching goes to isolation. Always.", "When everybody has a bed, press Done."],
  handover: ["samira", "Nights need to know what is still to do.", "Tap those lines to flag them, and every allergy.", "Leave the rest unflagged. Then press Hand over."],
};
const FIRST = {"by": "samira", "hello": "Training day. Nobody waits less safely because you are new. Go slowly.", "phases": {"open": "Set-up first: check the night charts.", "clinic": "The clinic is open. Most urgent first.", "rush": "Eleven o'clock. It piles up. One at a time.", "lull": "After lunch. Catch up the charts.", "close": "Hand-over. Chart it now, not from memory."}, "bye": "Nobody was missed. That is a good first day."};
const WELCOME = [["samira", "Doses and the medication round are yours now. I will check your first ones with you."], ["samira", "The bed board and the hand-over. You run the floor now. I am only down the corridor."]];
export function init(G) { G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
