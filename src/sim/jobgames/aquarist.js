// aquarist.js — the AQUARIST as its own little game (docs/JOBS_OVERHAUL.md). Worker C, round 2.
//
// DESIGN. The fantasy: before the doors open the building belongs to the animals and to you: count them, feed them, test the water, write it down. Core loop:
// the count (six penguins that will not hold still: tap each once and only once; when the count is one short, follow the wet footprints), the fish kitchen
// (the right food from the shelf, poured onto the scale to the gram), the water lab (slide the test strip along the color chart until it matches, then the
// drops that bring the tank back into range) and the touch pool (two fingers, gently: stop the grabbing hands, leave the gentle ones alone). Over a shift the
// quiet rounds before opening turn into the public morning, the 11:30 feed is the rush, and after it the building goes back to slow water work. Tier 2
// (Aquarist) gives you the feed itself, in front of an audience (throw so that Waddles cannot steal it, and wait until shy Olive stands alone), and Inky's
// puzzle box (linked latches: you have to open it before he is allowed to). Tier 3 (Senior aquarist) is the dive (steer the diver along the tunnel glass,
// scrub the algae, mind the hammerhead's nose, on one tank of air) and the responsibility game: read a week of readings, find the tank that is drifting
// before it leaves the band, and choose what to do about it. The set piece people remember: the feed. One bucket, five penguins, and Waddles.
import { K } from '../_jobkit.js';
import { rounds, tick, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const PEN = ['..kkk..', '.kkkkk.', '.kwkwk.', '.kkokk.', 'kkwwwkk', 'kkwwwkk', 'kkwwwkk', '.kwwwk.', '.kwwwk.', '.oo.oo.'], PP = { k: '#2a2733', w: '#fff', o: '#f2a030' };
const FOOD = { HERRING: [50, '#a8b8c8'], SPRATS: [10, '#c8d0d8'], SQUID: [50, '#f0a0b8'], SHRIMP: [10, '#f08a50'], MUSSELS: [25, '#4a4458'], LETTUCE: [25, '#6cc050'], KELP: [25, '#7a8a30'], VITAMINS: [5, '#fff'] };
const DIETS = [['THE PENGUINS', [['HERRING', 300], ['SPRATS', 80], ['VITAMINS', 20]]], ['OLD TOM', [['LETTUCE', 200], ['SQUID', 150], ['SHRIMP', 40]]], ['TOUCH POOL', [['MUSSELS', 100], ['KELP', 75], ['SHRIMP', 30]]], ['THE OTTERS', [['SHRIMP', 60], ['MUSSELS', 150], ['HERRING', 200]]],
  ['HAMMERHEAD', [['SQUID', 300], ['HERRING', 350], ['VITAMINS', 25]]], ['INKY', [['SHRIMP', 50], ['MUSSELS', 75], ['SQUID', 100]]], ['SEAHORSES', [['SHRIMP', 20], ['VITAMINS', 10], ['KELP', 50]]], ['THE JELLIES', [['SHRIMP', 30], ['VITAMINS', 15], ['KELP', 25]]]];
const TANKS = ['TANK NINE', 'THE BIG BLUE', 'PENGUIN COVE', 'TOUCH POOL', 'JELLY ROOM', 'OTTER DECK', 'SEAHORSES', 'INKY\'S DEN'];
const SW = ['#f2e05a', '#c8d848', '#8cc850', '#48b878', '#30a0a8', '#3878c8', '#6050b8'];
const WATER = { PH: { v: k => (7.6 + k * .2).toFixed(1), lo: 2, hi: 4, safe: '8.0 TO 8.4' }, SALT: { v: k => String(30 + k), lo: 3, hi: 5, safe: '33 TO 35' } };
const HIDE = ['THE BUCKET', 'STAFF DOOR', 'THE KITCHEN'];
const ACT = { SALT: ['ADD SALT MIX', 'TOP UP WITH FRESH WATER'], TEMP: ['CHECK THE HEATER', 'TURN UP THE CHILLER'], PH: ['DO A PART WATER CHANGE', 'CHECK THE AIR STONE'] };
const mixHex = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(K.lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), f)).toString(16).padStart(2, '0')).join('');

/* ---------- 1. the count: each one once, and the wet footprints ---------- */
function count(E, ctx) {
  const lv = ctx.level, N = K.irnd(5, 7), short = ctx.data && ctx.data.short !== undefined ? !!ctx.data.short : lv >= 2 && Math.random() < .35, vis = short ? N - 1 : N, sp = K.lerp(9, 20, E.d), DONE = [112, 9, 64, 15], hide = K.irnd(0, 2);
  E.cap(lv >= 2 ? 'Tap each penguin once. The marks fade, so keep track. Then press the button.' : 'Tap each penguin once, and only once. Then press the button.');
  return rounds(E, { n: 1, time: 34, by: 60, pause: 1.3,
    make() { const P = []; for (let k = 0; k < vis; k++) P.push({ x: K.rnd(16, 150), y: K.rnd(32, 66), vx: K.rnd(-1, 1), vy: K.rnd(-1, 1), tap: false, m: 0, nt: K.rnd(.5, 2) }); return { P, cnt: 0, err: 0, ph: 0, pt: 0, note: '', nt: 0, start: [K.irnd(40, 140), 70] }; },
    update(r, dt) {
      r.nt = Math.max(0, r.nt - dt); if (r.ph) { r.pt += dt; return; }
      for (const p of r.P) { p.nt -= dt; if (p.nt <= 0) { p.nt = K.rnd(.8, 2.4); const a = K.rnd(0, 6.283); p.vx = Math.cos(a); p.vy = Math.sin(a) * .6; } p.x += p.vx * sp * dt; p.y += p.vy * sp * dt; if (p.x < 10 || p.x > 156) { p.vx *= -1; p.x = K.clamp(p.x, 10, 156); } if (p.y < 30 || p.y > 68) { p.vy *= -1; p.y = K.clamp(p.y, 30, 68); } p.m = Math.max(0, p.m - dt); }
    },
    trail(r) { const hx = 30 + hide * 60, P = []; for (let k = 0; k <= 7; k++) { const f = k / 7; P.push([K.lerp(r.start[0], hx, f) + Math.sin(f * 6) * 8 * (1 - f), K.lerp(r.start[1], 90, f)]); } return P; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#bfe0ee'); R(g, 0, 26, 180, 64, '#eef6fa'); R(g, 0, 78, 180, 12, '#8cc8e0'); for (let x = 6; x < 180; x += 22) R(g, x, 82, 9, 1, '#fff');
      box(g, 4, 9, 54, 15, PAPER); T(g, 'LOG SAYS ' + N, 31, 14, '#b8452f', { align: 'c' }); T(g, 'COUNT', 84, 10, '#3a6a7a', { align: 'c' }); T(g, r.cnt, 84, 17, INK, { align: 'c' });
      K.btn(g, DONE, r.ph ? 'ONE SHORT!' : 'THAT IS ' + r.cnt, { col: '#ffd84a', dim: !!r.ph });
      r.P.slice().sort((a, b) => a.y - b.y).forEach(p => { K.sprite(g, PEN, PP, p.x, p.y, 2, p.vx < 0); if (p.m > 0 || (lv < 2 && p.tap)) tick(g, p.x + 3, p.y - 7, true); });
      HIDE.forEach((h, k) => { const x = 4 + k * 60, hi = S.fb > 0 && short && k === hide; box(g, x, 92, 54, 15, hi ? '#bfe8b0' : r.ph ? PAPER : '#c8d8e0'); T(g, h, x + 27, 97, r.ph ? INK : '#8a9aa8', { align: 'c' }); });
      if (r.ph) { const P = this.trail(r), n = Math.min(P.length, Math.floor(r.pt / .2)); for (let k = 0; k < n; k++) { const q = P[k]; R(g, q[0] - 2 + (k % 2) * 3, q[1], 2, 3, '#5a9ab8'); R(g, q[0] - 3 + (k % 2) * 3, q[1] - 1, 1, 1, '#5a9ab8'); R(g, q[0] + (k % 2) * 3, q[1] - 1, 1, 1, '#5a9ab8'); } }
      if (r.nt > 0) T(g, r.note, 90, 28, BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y, S) {
      if (r.ph) { if (y < 90) return; const k = K.clamp(Math.floor((x - 4) / 60), 0, 2), ok = k === hide; S.spark(x, y, ok); S.end(ok ? Math.max(.5, 1 - .25 * r.err) : .5, ok ? 'WADDLES. IN ' + HIDE[hide] + '.' : 'THE PRINTS WENT TO ' + HIDE[hide]); return; }
      if (K.hit(DONE, x, y, 2)) { if (r.cnt !== vis) { S.end(.25, 'THERE WERE ' + vis + ' ON THE ICE'); return; } if (short) { r.ph = 1; r.pt = 0; E.cap('One short! Follow the wet footprints. Tap where they end.'); return; } S.end(Math.max(.4, 1 - .25 * r.err), r.err ? N + '. WITH A RECOUNT.' : N + '. WRITE IT DOWN.'); return; }
      let b = null, bd = 13; for (const p of r.P) { const d = Math.hypot(p.x + 7 - x, p.y + 10 - y) + (p.tap ? 6 : 0); if (d < bd) { bd = d; b = p; } } if (!b) return;
      if (b.tap) { r.err++; r.note = 'THAT ONE WAS COUNTED'; r.nt = .9; S.spark(x, y, false); return; } b.tap = true; b.m = 1.5; r.cnt++; S.spark(x, y, true);
    },
    want(r) {
      if (r.ph) return { type: 'tap', x: 31 + hide * 60, y: 99, ready: r.pt > 1.8 }; const p = r.P.find(q => !q.tap);
      return p ? { type: 'tap', x: p.x + 7, y: p.y + 10, ready: true } : { type: 'tap', x: DONE[0] + 32, y: DONE[1] + 7, ready: true };
    },
  });
}

/* ---------- 2. the fish kitchen: the right food, to the gram ---------- */
function food(g, id, x, y) {
  const c = FOOD[id][1];
  if (id === 'HERRING' || id === 'SPRATS') { const w = id === 'HERRING' ? 12 : 8; box(g, x, y + 3, w, 6, c); R(g, x + w, y + 2, 2, 8, INK); R(g, x + 2, y + 5, 1, 1, INK); if (id === 'SPRATS') box(g, x + 2, y + 8, 8, 4, c); }
  else if (id === 'SQUID') { box(g, x + 2, y, 8, 8, c); for (let k = 0; k < 3; k++) R(g, x + 3 + k * 3, y + 8, 1, 4, c); }
  else if (id === 'SHRIMP') { K.ring(g, x + 6, y + 6, 4, c, 2); R(g, x + 9, y + 8, 3, 2, c); }
  else if (id === 'MUSSELS') { K.disc(g, x + 4, y + 6, 4, c); K.disc(g, x + 10, y + 7, 3, c); R(g, x + 3, y + 4, 2, 1, '#8a84a0'); }
  else if (id === 'LETTUCE') { K.disc(g, x + 7, y + 6, 6, '#3a8a30'); K.disc(g, x + 7, y + 6, 4, c); R(g, x + 6, y + 3, 1, 6, '#3a8a30'); }
  else if (id === 'KELP') { for (let k = 0; k < 3; k++) K.line(g, x + 2 + k * 4, y + 12, x + 4 + k * 4 + (k % 2 ? -2 : 2), y, c, 2); }
  else { box(g, x + 2, y + 4, 10, 5, c); R(g, x + 7, y + 5, 4, 3, '#e05a3a'); }
}
function diet(E, ctx) {
  const lv = ctx.level, d = (ctx.data && DIETS.find(q => q[0] === ctx.data.animal)) || K.pick(DIETS), items = d[1].slice(0, lv >= 2 ? 3 : 2).map(it => { const u = FOOD[it[0]][0]; return [it[0], Math.max(u * 3, it[1] + K.irnd(-2, 2) * u)]; });
  const bins = K.shuffle([...items.map(i => i[0]), ...K.sample(Object.keys(FOOD).filter(f => !items.some(i => i[0] === f)), 4 - items.length)]), done = [], cad = 3.2 + 2.4 * E.d;
  E.cap('Tap the food on the card. Then hold on the scale to pour, and let go on the weight.');
  const BX = k => [72 + (k % 2) * 53, 10 + Math.floor(k / 2) * 19, 51, 17];
  return rounds(E, { n: items.length, time: 11, by: 96,
    make(i) { return { it: items[i], unit: FOOD[items[i][0]][0], step: 0, gm: 0, hold: false, bz: -1, bt: 0, err: 0 }; },
    update(r, dt, S) { r.bt = Math.max(0, r.bt - dt); if (r.hold && r.step === 1) { r.gm += r.unit * cad * dt; if (r.gm > r.it[1] + r.unit * 3.5) { r.hold = false; this.weigh(r, S); } } },
    shown: r => Math.floor(r.gm / r.unit + .001) * r.unit,
    weigh(r, S) { const df = this.shown(r) - r.it[1]; if (df < 0) return; const q = df === 0 ? 1 : df <= r.unit ? .75 : .3; done.push(r.it[0]); S.spark(120, 76, q >= .75); S.end(q * Math.max(.5, 1 - .3 * r.err), df === 0 ? K.pick(['TO THE GRAM', 'EXACT', 'DR. REYES WOULD NOD']) : df <= r.unit ? 'A TOUCH OVER' : 'FAR TOO MUCH'); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#c8d8dc'); K.card(g, 4, 10, 64, 50, PAPER); T(g, 'DIET CARD', 36, 13, '#b8452f', { align: 'c' }); T(g, d[0], 36, 20, INK, { align: 'c' });
      items.forEach((it, k) => { const cur = it === r.it, y = 30 + k * 10; if (cur) R(g, 6, y - 2, 60, 9, '#fff4c8'); T(g, it[0], 8, y, done.includes(it[0]) ? '#9a8f80' : INK); T(g, it[1], 65, y, done.includes(it[0]) ? '#9a8f80' : '#b8452f', { align: 'r' }); });
      bins.forEach((b, k) => { const q = BX(k), bz = r.bz === k && r.bt > 0, on = r.step === 1 && b === r.it[0]; box(g, q[0], q[1], q[2], q[3], bz ? '#ffb0a0' : on ? '#ffe9a8' : '#eef4f6'); food(g, b, q[0] + 2, q[1] + 2); T(g, b.slice(0, 8), q[0] + 18, q[1] + 6, INK); });
      R(g, 72, 98, 104, 6, '#5b5566'); box(g, 76, 88, 96, 11, '#8a8f99'); box(g, 82, 80, 84, 9, '#eef4f6'); const pile = Math.min(11, Math.floor(r.gm / r.unit)); for (let k = 0; k < pile; k++) food(g, r.it[0], 86 + (k % 6) * 12 + (k > 5 ? 6 : 0), 68 - (k > 5 ? 7 : 0));
      box(g, 4, 66, 64, 26, INK); T(g, this.shown(r), 52, 71, r.step ? '#9df0b0' : '#4a7a5a', { align: 'r', s: 2 }); T(g, 'G', 56, 76, '#9df0b0'); T(g, 'TARGET ' + r.it[1], 36, 84, '#9df0b0', { align: 'c' });
      T(g, r.step ? (r.hold ? 'POURING...' : 'HOLD ON THE SCALE') : 'PICK: ' + r.it[0], 124, 51, '#3a6a7a', { align: 'c' });
    },
    down(r, x, y, S) {
      if (r.step === 0) { const k = bins.findIndex((b, i) => K.hit(BX(i), x, y)); if (k < 0) return; if (bins[k] === r.it[0]) { r.step = 1; S.spark(x, y, true); } else { r.err++; r.bz = k; r.bt = .45; S.spark(x, y, false); } return; }
      if (y > 56) r.hold = true;
    },
    up(r, x, y, S) { if (!r.hold) return; r.hold = false; this.weigh(r, S); },
    want(r) { if (r.step === 0) { const q = BX(bins.indexOf(r.it[0])); return { type: 'tap', x: q[0] + 25, y: q[1] + 8, ready: r.bt <= 0 }; } return { type: 'hold', x: 124, y: 84, ready: true, release: r.hold && this.shown(r) >= r.it[1] }; },
  });
}

/* ---------- 3. the water lab: match the strip, then the drops ---------- */
function water(E, ctx) {
  const lv = ctx.level, LOG = [130, 86, 46, 19], DROP = [78, 86, 48, 19], kinds = K.shuffle(['PH', 'SALT', K.pick(['PH', 'SALT'])]), names = K.sample(TANKS, 3), SX = k => 30 + k * 20;
  E.cap(lv >= 3 ? 'Wait for the strip to turn. Slide it to the matching color. Log it.' : 'Slide the strip along the chart to the matching color. Then Log.');
  return rounds(E, { n: 3, time: lv >= 2 ? 15 : 13, by: 8,
    make(i) {
      const kind = kinds[i], W = WATER[kind], out = lv >= 2 && Math.random() < .65, val = out ? K.pick([0, 1, 5, 6].filter(k => k < W.lo || k > W.hi)) : K.irnd(W.lo, W.hi), need = val < W.lo ? W.lo - val : val > W.hi ? val - W.hi : 0;
      let at; do { at = K.irnd(0, 6); } while (Math.abs(at - val) < 2); return { kind, W, val, need, at, x: SX(at), drag: false, st: 0, drops: 0, name: names[i] };
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#dfe8ea'); T(g, r.name, 6, 12, '#3a6a7a'); T(g, r.kind === 'PH' ? 'PH TEST' : 'SALT TEST', 174, 12, '#b8452f', { align: 'r' }); T(g, 'SAFE: ' + r.W.safe, 174, 19, '#3a7a34', { align: 'r' });
      const dev = lv >= 3 ? K.clamp(S.age / 2.2) : 1, col = mixHex('#ffffff', SW[r.val], dev); box(g, r.x - 6, 22, 12, 30, '#fff'); R(g, r.x - 5, 37, 10, 14, col); R(g, r.x - 2, 24, 4, 8, '#d8e0e4');
      SW.forEach((c, k) => { const x = SX(k), hi = S.fb > 0 && k === r.val; box(g, x - 9, 54, 19, 16, c, hi ? '#fff' : INK); T(g, r.W.v(k), x, 73, k >= r.W.lo && k <= r.W.hi ? '#3a7a34' : INK, { align: 'c' }); });
      R(g, SX(r.W.lo) - 9, 80, (r.W.hi - r.W.lo) * 20 + 19, 2, GOOD);
      if (r.st === 1) { T(g, 'READS ' + r.W.v(r.val) + '.', 6, 86, INK); T(g, 'ONE DROP MOVES', 6, 93, '#3a6a7a'); T(g, 'IT ONE STEP.', 6, 100, '#3a6a7a'); K.btn(g, DROP, 'DROP ' + r.drops, { col: '#a8dcf0' }); }
      else if (dev < 1) T(g, 'THE STRIP IS TURNING...', 6, 92, '#b8452f'); else T(g, 'READING: ' + r.W.v(K.clamp(Math.round((r.x - 30) / 20), 0, 6)), 6, 92, INK);
      K.btn(g, LOG, 'LOG IT', { col: '#ffd84a' });
    },
    down(r, x, y, S) {
      if (K.hit(LOG, x, y, 2)) {
        if (r.st === 1) { const ok = r.drops === r.need; S.spark(x, y, ok); S.end(ok ? 1 : .5, ok ? 'BACK IN RANGE. WRITTEN DOWN.' : 'IT NEEDED ' + r.need + (r.need > 1 ? ' DROPS' : ' DROP')); return; }
        if (lv >= 3 && S.age < 2.2) { S.end(.3, 'TOO SOON. THE STRIP WAS STILL TURNING.'); return; }
        const at = K.clamp(Math.round((r.x - 30) / 20), 0, 6), df = Math.abs(at - r.val); if (df) { S.spark(x, y, false); S.end(df === 1 ? .4 : 0, 'IT READ ' + r.W.v(r.val)); return; }
        if (r.need) { r.st = 1; S.spark(r.x, 44, true); E.cap('Out of range. Add the drops that bring it back to the nearest safe number. Then Log.'); return; } S.spark(x, y, true); S.end(1, K.pick(['IN RANGE. WRITTEN DOWN.', 'THE RECORD DOES NOT SPECULATE', 'GOOD WATER'])); return;
      }
      if (r.st === 1) { if (K.hit(DROP, x, y, 2)) { r.drops = Math.min(9, r.drops + 1); S.spark(x, y, true); } return; }
      if (y > 14 && y < 80) { r.drag = true; r.x = K.clamp(x, 24, 156); }
    },
    move(r, x) { if (r.drag) r.x = K.clamp(x, 24, 156); },
    up(r) { if (r.drag) { r.drag = false; r.x = SX(K.clamp(Math.round((r.x - 30) / 20), 0, 6)); } },
    want(r, S) {
      if (r.st === 1) return r.drops < r.need ? { type: 'tap', x: DROP[0] + 24, y: DROP[1] + 9, ready: true } : { type: 'tap', x: LOG[0] + 23, y: LOG[1] + 9, ready: true };
      if (r.x !== SX(r.val)) return { type: 'drag', x: r.x, y: 40, tx: SX(r.val), ty: 40, ready: !r.drag }; return { type: 'tap', x: LOG[0] + 23, y: LOG[1] + 9, ready: lv < 3 || S.age > 2.3 };
    },
  });
}

/* ---------- 4. the touch pool: two fingers, gently ---------- */
function pool(E, ctx) {
  const lv = ctx.level, N = lv >= 3 ? 10 : 8, LX = [26, 68, 112, 154], gap = K.lerp(1.9, 1.3, E.d), sp = K.lerp(13, 21, E.d), deck = K.shuffle(Array.from({ length: N }, (v, k) => k % 2 === 0));
  E.cap('Tap the grabbing hands before they reach the water. Two gentle fingers may touch.');
  return rounds(E, { n: 1, time: 30, steady: true, by: 8, pause: 1.1,
    make() { return { H: [], sp: 0, next: .5, res: [], saved: 0, wrong: 0, note: '', nt: 0, good: false, heart: [] }; },
    update(r, dt, S) {
      r.nt = Math.max(0, r.nt - dt); r.heart = r.heart.filter(h => (h[2] -= dt) > 0);
      if (r.sp < N && S.age >= r.next) { const free = [0, 1, 2, 3].filter(l => !r.H.some(h => h.l === l)); if (free.length) { r.H.push({ l: K.pick(free), y: 2, grab: deck[r.sp], back: false }); r.sp++; r.next = S.age + gap; } }
      for (let k = r.H.length - 1; k >= 0; k--) { const h = r.H[k]; h.y += (h.back ? -60 : sp) * dt; if (h.back) { if (h.y < -20) r.H.splice(k, 1); continue; } if (h.y >= 52) { r.H.splice(k, 1); r.res.push(h.grab ? 0 : 1); if (h.grab) { r.note = 'GRABBED! POOR STARFISH.'; r.good = false; r.nt = 1; } else r.heart.push([LX[h.l], 70, .8]); } }
      if (r.sp >= N && !r.H.length) { const q = K.clamp((r.saved - r.wrong) / (N / 2)); S.end(q, q >= .95 ? 'TWO FINGERS, GENTLY. ALL DAY.' : q >= .7 ? 'MOSTLY GENTLE' : 'A ROUGH MORNING FOR THE STARFISH'); }
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#e8dcc0'); box(g, 2, 62, 176, 46, '#5ab0d0'); R(g, 3, 63, 174, 3, '#a8dcf0'); for (let x = 10; x < 170; x += 26) R(g, x + Math.round(Math.sin(S.age * 2 + x) * 3), 72, 8, 1, '#a8dcf0');
      K.sprite(g, ['..a..', '..a..', 'aaaaa', '.aaa.', '.a.a.', 'a...a'], { a: '#f08a50' }, LX[0] - 7, 82, 3); K.disc(g, LX[1], 92, 7, '#6050b8'); for (let k = 0; k < 8; k++) K.line(g, LX[1], 92, LX[1] + Math.cos(k * .785) * 10, 92 + Math.sin(k * .785) * 10, '#6050b8', 1);
      box(g, LX[2] - 8, 86, 16, 10, '#e05a3a'); R(g, LX[2] - 12, 84, 4, 4, '#e05a3a'); R(g, LX[2] + 8, 84, 4, 4, '#e05a3a'); R(g, LX[2] - 4, 88, 2, 2, INK); R(g, LX[2] + 2, 88, 2, 2, INK); K.disc(g, LX[3], 96, 6, '#e0527a'); for (let k = -2; k <= 2; k++) R(g, LX[3] + k * 3, 84 + Math.abs(k), 2, 8, '#f0a0b8');
      for (const h of r.H) { const x = LX[h.l] + (h.grab && !h.back ? Math.round(Math.sin(S.age * 14) * 1.5) : 0), y = 8 + h.y; R(g, x - 7, y - 30, 14, 22, ['#e05a3a', '#4f7df0', '#3fae5a', '#a66bea'][h.l]); box(g, x - 7, y - 10, 14, 10, '#f1c7a5');
        if (h.grab) { for (let k = 0; k < 5; k++) box(g, x - 11 + k * 5, y - 1 + Math.abs(k - 2), 4, 9 - Math.abs(k - 2), '#f1c7a5'); } else { box(g, x - 4, y - 1, 4, 11, '#f1c7a5'); box(g, x + 1, y - 1, 4, 11, '#f1c7a5'); } }
      r.heart.forEach(h => K.sprite(g, ['.a.a.', 'aaaaa', '.aaa.', '..a..'], { a: '#e0527a' }, h[0] - 2, h[1] - (1 - h[2]) * 10, 1));
      T(g, r.saved + '/' + N / 2, 174, 100, '#fff', { align: 'r' }); if (r.nt > 0) T(g, r.note, 90, 54, r.good ? '#3a7a34' : BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y, S) {
      let b = null; for (const h of r.H) if (!h.back && Math.abs(LX[h.l] - x) < 20 && y < 8 + h.y + 14 && y > 8 + h.y - 34 && (!b || h.y > b.y)) b = h; if (!b) return; b.back = true;
      if (b.grab) { r.res.push(1); r.saved++; r.note = K.pick(['"TWO FINGERS, GENTLY."', 'CAUGHT IN TIME', '"LIKE THIS. SEE?"']); r.good = true; r.nt = .8; S.spark(x, y, true); } else { r.res.push(0); r.wrong++; r.note = 'THEY WERE BEING GENTLE'; r.good = false; r.nt = 1; S.spark(x, y, false); }
    },
    want(r) { let b = null; for (const h of r.H) if (h.grab && !h.back && h.y > 12 && (!b || h.y > b.y)) b = h; return b ? { type: 'tap', x: LX[b.l], y: 8 + b.y - 6, ready: true } : { ready: false }; },
  });
}

/* ---------- 5. the 11:30 feed: Waddles steals, Olive is shy (tier 2, the set piece) ---------- */
function feed(E, ctx) {
  const NAMES = ['WADDLES', 'OLIVE', 'ADMIRAL', 'SKIPPER', 'PIP'], Y = 56, wsp = 58 + 14 * E.d, crowd = [0, 1, 2, 3, 4, 5, 6].map(() => K.irnd(1, 4000));
  E.cap('Tap a penguin to throw a fish. Red scarf paces up and down and steals if he is near. Blue bow only eats alone.');
  return rounds(E, { n: 1, time: 42, by: 30, pause: 1.3,
    make() { const xs = K.shuffle([24, 56, 90, 124, 156]); return { P: NAMES.map((nm, k) => ({ nm, x: xs[k], tx: xs[k], nt: K.rnd(.5, 2), fed: 0, hop: 0 })), fish: ctx.level >= 4 ? 7 : 8, fly: null, note: '', nt: 0, good: false, waste: 0 }; },
    update(r, dt, S) {
      r.nt = Math.max(0, r.nt - dt); const W = r.P[0], O = r.P[1];
      for (const p of r.P) { p.hop = Math.max(0, p.hop - dt); p.nt -= dt; if (p.nt <= 0) { p.nt = K.rnd(1.8, 3.4); p.tx = p === O ? (r.P.filter(q => q !== O).reduce((a, q) => a + q.x, 0) / 4 > 90 ? K.rnd(12, 22) : K.rnd(158, 168)) : p === W ? (W.x > 90 ? 34 : 146) : K.rnd(44, 136); } const v = p === W && r.fly ? wsp : p === W ? 24 : 9, t = p === W && r.fly ? r.fly.x1 : p.tx; p.x += K.clamp(t - p.x, -v * dt, v * dt); }
      if (r.fly) { r.fly.t += dt; if (r.fly.t >= .5) { const x = r.fly.x1; r.fly = null; let c = null, bd = 11; if (Math.abs(W.x - x) < 11) c = W; else for (const p of r.P) { const d = Math.abs(p.x - x); if (d < bd) { bd = d; c = p; } }
        if (c === O && r.P.some(q => q !== O && Math.abs(q.x - O.x) < 20)) { r.note = 'OLIVE WILL NOT EAT IN A CROWD'; r.good = false; r.nt = 1.2; r.waste++; }
        else if (c) { c.hop = .4; if (c.fed) { r.waste++; r.note = c === W ? 'WADDLES. AGAIN.' : c.nm + ' HAD ONE ALREADY'; r.good = false; } else { r.note = c === O ? 'THE SHY ONE ATE!' : c.nm + ' GULPS IT DOWN'; r.good = true; S.spark(c.x, Y, true); } c.fed++; r.nt = 1.1; } else { r.waste++; r.note = 'SPLASH. NOBODY GOT IT.'; r.good = false; r.nt = 1; } } }
      const fed = r.P.filter(p => p.fed).length; if (!r.fly && (fed === 5 || r.fish <= 0)) S.end(fed / 5 * (fed === 5 && r.waste > 2 ? .9 : 1), fed === 5 ? 'EVERYBODY ATE. EVEN OLIVE.' : (5 - fed) + ' WENT WITHOUT. THE BUCKET IS EMPTY.');
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 22, '#3b4a7a'); crowd.forEach((c, k) => K.face(g, 6 + k * 25, 14 + (k % 2) * 3, c, r.good && r.nt > 0 ? 1 : 0)); R(g, 0, 30, 180, 3, '#8a8f99'); R(g, 0, 33, 180, 48, '#eef6fa'); R(g, 0, 78, 180, 32, '#5ab0d0'); R(g, 0, 78, 180, 2, '#a8dcf0');
      r.P.slice().sort((a, b) => a.x - b.x).forEach(p => { const y = Y - (p.hop > 0 ? 4 : 0), big = p.nm === 'WADDLES'; K.sprite(g, PEN, PP, p.x - 7, y - (big ? 2 : 0), 2); if (big) { R(g, p.x - 7, y + 6, 14, 3, '#e05a3a'); R(g, p.x + 4, y + 8, 3, 6, '#e05a3a'); } if (p.nm === 'OLIVE') { R(g, p.x - 5, y - 2, 4, 3, '#4f7df0'); R(g, p.x + 1, y - 2, 4, 3, '#4f7df0'); } if (p.fed) tick(g, p.x - 4, y - 10, true); if (big) T(g, p.nm, K.clamp(p.x, 16, 164), 34, '#b8452f', { align: 'c' }); else if (p.nm === 'OLIVE') T(g, p.nm, K.clamp(p.x, 12, 168), 41, '#3a5ac0', { align: 'c' }); });
      if (r.fly) { const f = r.fly.t / .5, x = K.lerp(150, r.fly.x1, f), y = K.lerp(98, Y, f) - Math.sin(f * 3.14) * 26; box(g, x - 5, y - 2, 10, 5, '#a8b8c8'); R(g, x + 5, y - 3, 2, 7, INK); }
      box(g, 138, 90, 26, 17, '#8a8f99'); R(g, 136, 90, 30, 2, INK); for (let k = 0; k < r.fish; k++) R(g, 141 + (k % 4) * 6, 93 + Math.floor(k / 4) * 6, 5, 3, '#a8b8c8'); T(g, r.fish + ' FISH', 132, 97, '#fff', { align: 'r' });
      if (r.nt > 0) T(g, r.note, 66, 98, r.good ? '#1a5a24' : BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y) { if (r.fly || r.fish <= 0 || y < 34 || y > 86) return; let b = null, bd = 16; for (const p of r.P) { const d = Math.abs(p.x - x); if (d < bd) { bd = d; b = p; } } if (!b) return; r.fish--; r.fly = { x1: b.x, t: 0 }; },
    want(r) {
      if (r.fly || r.fish <= 0) return { ready: false }; const W = r.P[0], O = r.P[1]; if (!W.fed) return { type: 'tap', x: W.x, y: Y + 8, ready: true };
      const c = r.P.find(p => !p.fed && Math.abs(p.x - W.x) > wsp * .5 + 18 && (p !== O || !r.P.some(q => q !== O && Math.abs(q.x - O.x) < 26))); return c ? { type: 'tap', x: c.x, y: Y + 8, ready: true } : { ready: false };
    },
  });
}

/* ---------- 6. Inky's puzzle box: the linked latches (tier 2) ---------- */
function jar(E, ctx) {
  const n = ctx.level >= 4 ? 4 : 3, DX = k => (n === 4 ? 30 : 46) + k * (n === 4 ? 40 : 44), DY = 50, size = Math.pow(4, n);
  E.cap('Tap a latch to turn it. It turns the next one too. Point every arrow up.');
  const move = (s, i) => { const a = s.slice(); a[i] = (a[i] + 1) % 4; a[(i + 1) % n] = (a[(i + 1) % n] + 1) % 4; return a; }, id = s => s.reduce((a, v) => a * 4 + v, 0);
  const solve = s0 => { const prev = new Array(size).fill(null), q = [s0]; prev[id(s0)] = [null, -1]; while (q.length) { const s = q.shift(); if (!id(s)) { let c = s, first = -1, steps = 0; while (prev[id(c)][0]) { first = prev[id(c)][1]; c = prev[id(c)][0]; steps++; } return [first, steps]; } for (let i = 0; i < n; i++) { const t = move(s, i); if (!prev[id(t)]) { prev[id(t)] = [s, i]; q.push(t); } } } return [-1, 0]; };
  return rounds(E, { n: 2, time: 20, by: 96,
    make() { let s, opt; do { s = new Array(n).fill(0); for (let k = 0; k < 12; k++) s = move(s, K.irnd(0, n - 1)); opt = solve(s)[1]; } while (opt < 3); return { s, opt, moves: 0, spin: -1, st: 0 }; },
    update(r, dt) { r.st = Math.max(0, r.st - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#2a4a6a'); R(g, 0, 88, 180, 22, '#c8a868'); box(g, 14, 26, 152, 62, '#cfe8f0'); R(g, 16, 28, 4, 58, '#ffffff88'); box(g, 10, 18, 160, 12, '#8a8f99'); K.ring(g, 90, 74, 5, '#f08a50', 2); R(g, 94, 76, 5, 2, '#f08a50'); T(g, 'SHRIMP INSIDE', 90, 81, '#3a6a7a', { align: 'c' });
      for (let k = 0; k < n; k++) { const x = DX(k), nx = DX((k + 1) % n); if (k < n - 1) { R(g, x + 13, DY - 1, nx - x - 26, 2, '#5b5566'); T(g, '>', (x + nx) / 2 - 1, DY - 8, '#5b5566'); } else { R(g, DX(0), DY + 15, x - DX(0), 2, '#5b5566'); R(g, x, DY + 12, 2, 4, '#5b5566'); R(g, DX(0), DY + 12, 2, 4, '#5b5566'); T(g, '<', (x + DX(0)) / 2, DY + 18, '#5b5566'); } }
      for (let k = 0; k < n; k++) { const x = DX(k), up = r.s[k] === 0, a = r.s[k] * Math.PI / 2 - Math.PI / 2; K.disc(g, x, DY, 12, INK); K.disc(g, x, DY, 11, up ? '#bfe8b0' : r.spin === k && r.st > 0 ? '#ffe9a8' : '#fff4dc'); K.line(g, x, DY, x + Math.cos(a) * 9, DY + Math.sin(a) * 9, up ? '#3a7a34' : '#b8452f', 3); K.disc(g, x, DY, 2, INK); }
      K.disc(g, 12, 98, 9, '#b84a6a'); K.disc(g, 9, 95, 2, '#fff'); R(g, 9, 95, 1, 2, INK); K.line(g, 18, 100, 30 + Math.sin(S.age * 3) * 3, 92, '#b84a6a', 3); T(g, 'MOVES ' + r.moves, 174, 12, '#fff', { align: 'r' }); T(g, 'INKY IS WATCHING', 40, 100, '#7a4a2b');
    },
    down(r, x, y, S) {
      for (let k = 0; k < n; k++) if (Math.hypot(x - DX(k), y - DY) < 15) { r.s = move(r.s, k); r.moves++; r.spin = k; r.st = .2; S.spark(x, y, true); if (!id(r.s)) { const ex = r.moves - r.opt; S.end(ex <= 1 ? 1 : ex <= 4 ? .8 : .6, ex <= 1 ? K.pick(['OPEN. HE WILL DO IT FASTER.', 'CLICK. CLICK. CLICK.', 'INKY TAKES NOTES']) : 'OPEN, THE LONG WAY ROUND'); } return; }
    },
    want(r) { const m = solve(r.s)[0]; return m < 0 ? { ready: false } : { type: 'tap', x: DX(m), y: DY, ready: r.st <= 0 }; },
  });
}

/* ---------- 7. the dive: tunnel glass, one tank of air (tier 3) ---------- */
function dive(E, ctx) {
  const SH = ['.....ggggggggggg....g', 'gg..ggggggggggggg..gg', 'gggggggggwggggggggggg', 'gg..ggggggggggggg..gg', '.....gggggggg.......g'], ssp = 30 + 12 * E.d, kids = [K.irnd(1, 4000), K.irnd(1, 4000), K.irnd(1, 4000)];
  E.cap('Touch where the diver should swim. Stay on each green patch to scrub it. Mind her nose.');
  return rounds(E, { n: 1, time: 42, by: 8, pause: 1.3,
    make() { const A = []; let g = 0; while (A.length < 6 && g++ < 400) { const hi = A.length < 2, p = { x: K.irnd(16, 164), y: hi ? K.irnd(32, 46) : K.irnd(64, 90), p: 0 }; if (!A.some(a => Math.hypot(a.x - p.x, a.y - p.y) < 28)) A.push(p); } return { A, dx: 90, dy: 76, tx: 90, ty: 76, sx: 20, sd: 1, bumps: 0, cool: 0, note: '', nt: 0, face: 1 }; },
    sy: (r, S) => 40 + Math.sin(S.age * 1.3) * 7,
    update(r, dt, S) {
      r.nt = Math.max(0, r.nt - dt); r.cool = Math.max(0, r.cool - dt); r.sx += r.sd * ssp * dt; if (r.sx > 170) r.sd = -1; if (r.sx < 10) r.sd = 1;
      const d = Math.hypot(r.tx - r.dx, r.ty - r.dy); if (d > 1) { const v = Math.min(d, 62 * dt); r.dx += (r.tx - r.dx) / d * v; r.dy += (r.ty - r.dy) / d * v; if (Math.abs(r.tx - r.dx) > 2) r.face = r.tx > r.dx ? 1 : -1; }
      for (const a of r.A) if (a.p < 1 && Math.hypot(a.x - r.dx, a.y - r.dy) < 8) { a.p += dt / .7; if (a.p >= 1) S.spark(a.x, a.y, true); }
      if (r.cool <= 0 && Math.hypot(r.sx - r.dx, this.sy(r, S) - r.dy) < 13) { r.bumps++; r.cool = 1.8; S.t = Math.max(.1, S.t - 3); r.note = 'BUMPED HER NOSE. SHE IS EMBARRASSED.'; r.nt = 1.3; S.spark(r.dx, r.dy, false); }
      if (r.A.every(a => a.p >= 1)) S.end(Math.max(.5, 1 - .08 * r.bumps), r.bumps ? 'CLEAN GLASS. ONE SORE NOSE.' : K.pick(['CLEAN GLASS. TAMSIN WAVES.', 'LIKE TIDYING, UNDERWATER', 'THE FIRST PANEL IS DIRTY AGAIN']));
    },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#1a5a8a'); R(g, 0, 8, 180, 20, '#2a7ab0'); R(g, 0, 60, 180, 50, '#144a72'); for (let k = 0; k < 6; k++) R(g, (k * 37 + Math.round(S.age * 6)) % 180, 20 + k * 13, 2, 2, '#7ab8e8');
      R(g, 0, 100, 180, 10, '#3a4a5a'); kids.forEach((c, k) => { box(g, 20 + k * 60, 96, 20, 14, '#0e3a5a'); K.face(g, 24 + k * 60, 97, c, 1); });
      for (const a of r.A) { if (a.p >= 1) { K.ring(g, a.x, a.y, 5, '#7ab8e8', 1); continue; } K.disc(g, a.x, a.y, 6, '#3a8a30'); K.disc(g, a.x - 2, a.y + 1, 3, '#6cc050'); R(g, a.x + 2, a.y - 3, 2, 2, '#6cc050'); if (a.p > 0) K.bar(g, a.x - 8, a.y + 8, 16, a.p, GOLD); }
      K.sprite(g, SH, { g: '#8a9aa8', w: INK }, r.sx - 21, this.sy(r, S) - 5, 2, r.sd < 0);
      const x = Math.round(r.dx), y = Math.round(r.dy), f = r.face; box(g, x - 6, y - 3, 12, 6, r.cool > 1.2 ? '#e05a3a' : '#2a2733'); R(g, x - 4, y - 5, 7, 2, '#f2c230'); K.disc(g, x + f * 7, y, 3, '#f1c7a5'); R(g, x + f * 7, y - 1, 2, 2, '#7ab8e8'); R(g, x - f * 10, y - 2, 4, 2, '#f2c230'); R(g, x - f * 10, y + 1, 4, 2, '#f2c230'); R(g, x + f * 9, y - 6 - Math.round(S.age * 4) % 4, 1, 1, '#fff');
      T(g, r.A.filter(a => a.p >= 1).length + '/6', 174, 12, '#fff', { align: 'r' }); T(g, 'AIR', 6, 12, '#fff'); if (r.nt > 0) T(g, r.note, 90, 22, BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y) { r.tx = K.clamp(x, 8, 172); r.ty = K.clamp(y, 14, 94); r.on = true; },
    move(r, x, y) { if (r.on) { r.tx = K.clamp(x, 8, 172); r.ty = K.clamp(y, 14, 94); } },
    up(r) { r.on = false; },
    timeout(r, S) { S.end(r.A.filter(a => a.p >= 1).length / 6 * .7, 'OUT OF AIR. UP YOU COME.'); },
    want(r, S) {
      const left = r.A.filter(a => a.p < 1); if (!left.length) return { ready: false }; const safe = a => a.y > 58 || Math.abs(r.sx + r.sd * 40 - a.x) > 62 && Math.abs(r.sx - a.x) > 50;
      const cur = left.find(a => Math.abs(a.x - r.tx) < 2 && Math.abs(a.y - r.ty) < 2); if (cur) { if (!safe(cur) && Math.hypot(cur.x - r.dx, cur.y - r.dy) > 10) return { type: 'tap', x: r.dx, y: Math.max(66, r.dy), ready: true }; return { ready: false }; }
      const c = left.filter(safe).sort((a, b) => Math.hypot(a.x - r.dx, a.y - r.dy) - Math.hypot(b.x - r.dx, b.y - r.dy))[0]; return c ? { type: 'tap', x: c.x, y: c.y, ready: true } : { ready: false };
    },
  });
}

/* ---------- 8. the week's readings: which tank is drifting, and what now? (tier 3, the responsibility game) ---------- */
function health(E, ctx) {
  const hard = ctx.level >= 4, kinds = K.shuffle(['SALT', 'TEMP', 'PH']), BT = k => [66, 30 + k * 19, 110, 17];
  E.cap('Tap the tank whose line is heading out of the green band. Then choose what to do.');
  return rounds(E, { n: 3, time: 15, by: 8,
    make(i) {
      const kind = kinds[i], up = kind === 'PH' ? false : Math.random() < .5, names = K.sample(TANKS, 3), bad = K.irnd(0, 2), noisy = hard ? (bad + 1 + K.irnd(0, 1)) % 3 : -1;
      const V = names.map((nm, k) => { const a = []; if (k === bad) { let v = .5; for (let d = 0; d < 5; d++) { a.push(v); v += (up ? 1 : -1) * K.rnd(.035, .05); } } else for (let d = 0; d < 5; d++) a.push(.5 + (k === noisy ? (d % 2 ? .13 : -.12) : K.rnd(-.05, .05))); return a; });
      const right = ACT[kind][up ? 1 : 0], other = K.pick(Object.keys(ACT).filter(q => q !== kind)), opts = K.shuffle([right, kind === 'PH' ? ACT[other][0] : ACT[kind][up ? 0 : 1], K.pick(['WRITE: "PROBABLY FINE"', 'WAIT AND SEE'])]); return { kind, up, names, bad, V, opts, ans: opts.indexOf(right), st: 0, pick: -1 };
    },
    chart(g, r, k, x, y, S) { const hi = S.fb > 0 && k === r.bad; box(g, x, y, 56, 50, '#fff', hi ? GOOD : k === r.pick ? BAD : INK); R(g, x + 1, y + 1, 54, 9, '#3a6a7a'); T(g, r.names[k].slice(0, 13), x + 28, y + 3, '#fff', { align: 'c' }); R(g, x + 1, y + 20, 54, 16, '#d8f0d0'); const py = v => y + 46 - (v - .1) * 44; for (let d = 1; d < 5; d++) K.line(g, x + 6 + (d - 1) * 11, py(r.V[k][d - 1]), x + 6 + d * 11, py(r.V[k][d]), '#3878c8', 2); for (let d = 0; d < 5; d++) K.disc(g, x + 6 + d * 11, py(r.V[k][d]), 2, INK); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#dfe8ea'); T(g, (r.kind === 'SALT' ? 'SALT' : r.kind === 'TEMP' ? 'WARMTH' : 'PH') + ', LAST FIVE DAYS', 6, 13, '#b8452f'); T(g, 'GREEN = SAFE', 174, 13, '#3a7a34', { align: 'r' });
      if (r.st === 0) { for (let k = 0; k < 3; k++) this.chart(g, r, k, 4 + k * 58, 26, S); T(g, 'WHICH TANK IS DRIFTING?', 90, 84, INK, { align: 'c' }); T(g, r.kind === 'PH' ? 'UP = LESS ACID' : r.kind === 'TEMP' ? 'UP = WARMER' : 'UP = SALTIER', 90, 93, '#3a6a7a', { align: 'c' }); return; }
      this.chart(g, r, r.bad, 4, 28, S); T(g, r.up ? 'RISING' : 'FALLING', 32, 82, '#b8452f', { align: 'c' }); r.opts.forEach((o, k) => K.btn(g, BT(k), o, { col: S.fb > 0 && k === r.ans ? '#bfe8b0' : '#fff4dc' })); T(g, 'WHAT DO YOU DO?', 121, 92, INK, { align: 'c' });
    },
    down(r, x, y, S) {
      if (r.st === 0) { const k = Math.floor((x - 4) / 58); if (y < 24 || y > 78 || k < 0 || k > 2) return; r.pick = k; if (k === r.bad) { r.st = 1; r.pick = -1; S.spark(x, y, true); } else { S.spark(x, y, false); S.end(0, r.names[r.bad] + ' IS THE ONE DRIFTING'); } return; }
      const k = [0, 1, 2].find(i => K.hit(BT(i), x, y)); if (k === undefined) return; const ok = k === r.ans; S.spark(x, y, ok); S.end(ok ? 1 : /FINE|WAIT/.test(r.opts[k]) ? .2 : .45, ok ? K.pick(['CAUGHT AT A TENTH OF A POINT', 'DR. REYES INITIALS IT', 'BEFORE IT WAS TWO TENTHS']) : /FINE|WAIT/.test(r.opts[k]) ? 'THE RECORD DOES NOT SPECULATE' : 'RIGHT TANK, WRONG REMEDY');
    },
    want(r) { if (r.st === 0) return { type: 'tap', x: 4 + r.bad * 58 + 28, y: 52, ready: true }; const b = BT(r.ans); return { type: 'tap', x: b[0] + 55, y: b[1] + 8, ready: true }; },
  });
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'aquarist',
  tiers: [
    { name: 'Volunteer keeper', does: 'Count the animals, weigh out the diets, test the water, mind the touch pool',
      tease: [{ who: 'bart', text: 'Aquarists do the 11:30 feed. With an audience. Waddles performs. You referee.' }, { who: 'tamsin', text: 'Inky gets a new puzzle every day. Aquarists set it. He is faster than most of us.' },
        { who: 'reyes', text: 'An aquarist feeds by hand. The shy one must eat. That is the whole of the job.' }, { who: 'bart', text: 'Olive only eats when nobody crowds her. One day that is your problem. A nice problem.' }] },
    { name: 'Aquarist', does: 'Run the penguin feed, set Inky\'s puzzle box',
      tease: [{ who: 'tamsin', text: 'Seniors dive. Tunnel glass, one tank of air, and the hammerhead comes to look.' }, { who: 'reyes', text: 'A senior reads the week, not the day. A tenth of a point, before it is two tenths.' },
        { who: 'tamsin', text: 'I need a second diver I can trust near her nose. Keep learning.' }, { who: 'reyes', text: 'The record does not speculate. One day you will be the one who signs it.' }] },
    { name: 'Senior aquarist', does: 'Dive to clean the tunnel glass, read the week\'s water and decide what to do' },
  ],
  tasks: [
    { id: 'feed_show', name: 'The Penguin Feed', station: 'aq_penguin_cove', minutes: 10, anim: 'work', bonus: 2.5, tier: 2 },
    { id: 'dive_clean', name: 'Dive the Tunnel', station: 'aq_water_lab', minutes: 15, anim: 'work', bonus: 3, tier: 3 },
    { id: 'tank_health', name: 'Read the Week\'s Water', station: 'aq_water_lab', minutes: 6, anim: 'work', bonus: 2.5, tier: 3 },
  ],
  games: {
    count: { title: 'The Count', hint: 'Tap each penguin once. Only once.', tier: 1, make: count },
    diet: { title: 'The Fish Kitchen', hint: 'Pick the food. Hold to pour. Stop on the weight.', tier: 1, make: diet },
    water: { title: 'The Water Lab', hint: 'Slide the strip to its color. Log it.', tier: 1, make: water },
    pool: { title: 'The Touch Pool', hint: 'Stop the grabbing hands. Leave the gentle.', tier: 1, make: pool },
    feed: { title: 'The 11:30 Feed', hint: 'Throw so that the right penguin gets it.', tier: 2, verdicts: ['Waddles ate everything', 'Most of them ate', 'A good feed', 'Even Olive ate'], make: feed },
    jar: { title: 'Inky\'s Puzzle Box', hint: 'Turn the linked latches until all point up.', tier: 2, make: jar },
    dive: { title: 'The Dive', hint: 'Steer the diver. Scrub the green patches.', tier: 3, make: dive },
    health: { title: 'The Week\'s Water', hint: 'Find the drifting tank. Choose the remedy.', tier: 3, make: health },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const cnt = (title, short) => ({ title, steps: [s('count', { game: 'count', data: short === undefined ? null : { short } })] });
    const diets = (title, show) => { const d = K.pick(DIETS), who = show ? DIETS[0] : d; return { title: title || 'Diets for ' + who[0].toLowerCase(), steps: [s('prep_diets', { game: 'diet', data: { animal: who[0] }, carry: 'box' }), show && t >= 2 ? s('feed_show', { game: 'feed' }) : s('feed')] }; };
    const wat = title => ({ title, steps: [s('water_test', { game: 'water' })] });
    const hands = () => ({ title: 'Small hands at the touch pool', custAt: { tag: 'aq_touch_pool' }, steps: [s('touch_pool', { game: 'pool' })] });
    return [
      { id: 'open', name: 'Before opening', share: .2, say: 'Dr. Reyes: "Count them in the morning. Count them at night."',
        must: [{ id: 'count', make: () => cnt('The morning count', false) }, { id: 'diet', make: () => diets() }, { id: 'water', make: () => wat('Water tests before the doors') }] },
      { id: 'doors', name: 'Doors open', share: .2, say: 'Dr. Reyes: "The touch pool is two fingers, gently. I shall say it four hundred times today."',
        must: [{ id: 'jar', tier: 2, par: true, make: () => ({ title: 'Inky wants his puzzle', steps: [s('octopus_jar', { game: 'jar' })] }) }],
        stream: [{ id: 'pool', every: [18, 26], first: 2, max: 1, patience: 120, make: hands }, { id: 'diet', every: [34, 44], first: 12, make: () => diets() }, { id: 'water', every: [40, 52], first: 22, make: () => wat('Water tests') }, { id: 'look', filler: 1, make: () => ({ title: 'Quiet water', steps: [s('touch_pool', { name: 'Check the Pool' })] }) }] },
      { id: 'rush', name: 'The 11:30 feed', share: .25, say: 'Bart: "Herring day. I\'ll be popular with the penguins, and with nobody else on the bus."',
        must: [{ id: 'show', par: true, make: () => diets(t >= 2 ? 'The 11:30 feed, with an audience' : 'Diets for the 11:30 feed', true) }],
        stream: [{ id: 'pool', every: [12, 17], first: 3, max: 2, patience: 110, make: hands }, { id: 'water', every: [38, 48], first: 18, make: () => wat('Tank nine again') }, { id: 'look', filler: 1, make: () => ({ title: 'Between school parties', steps: [s('touch_pool', { name: 'Check the Pool' })] }) }] },
      { id: 'lull', name: 'After the show', share: .2, say: 'Tamsin: "Cleaning the tunnel is like painting a bridge. By the end the first panel is dirty."',
        must: [t < 3 && { id: 'nine', par: true, make: () => wat('Salinity is drifting in tank nine') }, { id: 'dive', tier: 3, par: true, make: () => ({ title: 'Tamsin needs a second diver', steps: [s('dive_clean', { game: 'dive' })] }) },
          { id: 'week', tier: 3, par: true, make: () => ({ title: 'The week\'s readings', steps: [s('tank_health', { game: 'health' })] }) }].filter(Boolean),
        stream: [{ id: 'pool', every: [30, 40], first: 20, max: 1, patience: 120, make: hands }, { id: 'diet', filler: 1, make: () => diets() }] },
      { id: 'close', name: 'The closing count', share: .15, say: 'Dr. Reyes: "The record does not speculate. Count them."',
        must: [{ id: 'count', make: () => cnt('The closing count', Math.random() < .6) }, { id: 'water', make: () => wat('The last readings of the day') }],
        stream: [{ id: 'endf', filler: 1, make: () => diets() }] },
    ];
  },
  goals: [
    { id: 'count', text: 'Both counts right, first time', bonus: 4, test: s => s.count('count') >= 2 && s.min('count') >= .85 },
    { id: 'gentle', text: 'Two fingers, gently: nobody grabs', bonus: 4, test: s => s.count('pool') > 0 && s.avg('pool') >= .85 },
    { id: 'gram', text: 'Diets to the gram (3 stars)', bonus: 3, test: s => s.count('diet') > 0 && s.avg('diet') >= .85 },
    { id: 'water', text: 'Every water reading right', bonus: 3, test: s => s.count('water') > 1 && s.min('water') >= .8 },
    { id: 'lists', text: 'Finish the opening rounds and the closing count', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'feed', tier: 2, text: 'Everybody ate. Even the shy one.', bonus: 5, test: s => s.best('feed') >= .85 },
    { id: 'inky', tier: 2, text: 'Inky\'s box opened in few moves', bonus: 3, test: s => s.best('jar') >= .85 },
    { id: 'dive', tier: 3, text: 'A clean tunnel and no bumped nose', bonus: 5, test: s => s.best('dive') >= .95 },
    { id: 'week', tier: 3, text: 'The drifting tank caught and put right', bonus: 5, test: s => s.best('health') >= .85 },
  ],
  pace: 2.5,
};
export const order = 135;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  count: ["Dr. Reyes: \"The count is right. All present, all loud.\"", "Dr. Reyes: \"The count is off. Somebody was counted twice.\""],
  diet: ["Tamsin: \"To the gram. The otters will not complain.\"", "Tamsin: \"A bit much, or a bit little. Watch the scale.\""],
  water: ["Dr. Reyes: \"Read right and logged. Good water.\"", "Dr. Reyes: \"Hold the strip to the card again. Colors fool you.\""],
  pool: ["Bart: \"Gentle hands only. The starfish thank you.\"", "Bart: \"A grabber got through. Two fingers, we say. Two fingers.\""],
  feed: ["Tamsin: \"Everybody fed, even the shy one.\"", "Tamsin: \"Waddles got three and Olive got none. As usual.\""],
  jar: ["Tamsin: \"All latches up. Inky will have it open by lunch.\"", "Tamsin: \"Still locked. Inky is better at this than both of us.\""],
  dive: ["Bart: \"Glass like air. Nice, slow diving.\"", "Bart: \"You missed some green. It will be there on Thursday.\""],
  health: ["Dr. Reyes: \"The right tank and the right remedy. Good call.\"", "Dr. Reyes: \"Not that tank. Read the week, not the day.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  count: ["reyes", "Tap each penguin once. Only once.", "Then press the button with your number.", "If one is missing, follow the wet footprints."],
  diet: ["bart", "The card says which food and how much.", "Tap that food. Then hold on the scale to pour.", "Let go when the scale shows the weight."],
  water: ["reyes", "Slide the test strip along the chart.", "Stop where the two colors match.", "Then press Log. Out of range: add drops first."],
  pool: ["bart", "Hands reach in over the touch pool.", "Tap a grabbing hand before it gets to the water.", "Two gentle fingers may touch. Leave those be."],
  feed: ["tamsin", "Tap a penguin to throw it a fish.", "Red scarf steals if he is near: wait till he walks off.", "Blue bow only eats when she is alone."],
  jar: ["tamsin", "Tap a latch to turn it.", "Each latch turns its neighbor too.", "Keep going until every arrow points up."],
  dive: ["tamsin", "Touch where the diver should swim.", "Hold her on a green patch until it is scrubbed.", "Mind the big fish: she has a nose."],
  health: ["reyes", "Each tank has a line for the week.", "Tap the tank whose line is leaving the green band.", "Then choose the remedy for it."],
};
const FIRST = {"by": "reyes", "hello": "A training day. The animals do not know you are new. Do not tell them.", "phases": {"open": "Before opening. Count them.", "doors": "Doors open. Feed kitchen, then the lab.", "rush": "The 11:30 feed. Bart will be beside you.", "lull": "After the show. Water tests.", "close": "The closing count. The numbers must match."}, "bye": "The morning count and the evening count agree. Good."};
const WELCOME = [["tamsin", "Inky's puzzle box and the 11:30 feed are yours. He is cleverer than both of us."], ["reyes", "You dive the Big Blue and read the week's water now. I trust your eyes."]];
export function init(G) { G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
