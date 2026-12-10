// firefighter.js — the FIREFIGHTER as its own little game (docs/JOBS_OVERHAUL.md; owner msg 287). Cozy on purpose: nobody is ever hurt, nine calls in ten are toast.
//
// DESIGN. The fantasy: the night watch at Maple Bay Fire Station No. 2. Captain Abara: "Bored is good. Bored means the town is fine. Be bored usefully." So most of
// the watch is the house: the air bottles (one gauge is always a hair low), a hose rolled to a steady beat (Tully has the times on the board), the turnout drill
// (boots, pants, coat, helmet, against the clock) and the chili. And then THE BELL: one ticket that runs the whole call-out in order: (the dispatch card and the
// kit, from tier 3), the turnout for real, Engine 2 rolling out of the bay (the engine and you are gone from the room), the one careful thing the call needs on
// scene, and back for cold tea. Over a shift: evening chores, supper and drills, THE BELL, the small hours (the bunk, and from tier 2 maybe a second, quieter
// call), end of watch. Tier 1 (Probationary): chores, drills, and small fires put out at the base. Tier 2 (Firefighter): the animal calls (foot the ladder and let
// the cat come to you: only move while it is calm) and kitchen duty (three pots, none may catch). Tier 3 (Engineer) is RESPONSIBILITY: you read the dispatch card
// and choose the kit before anybody moves, and you write the log, in the order it happened ("That is rarer than courage."). The thing people remember: the bell.
//
// GAMES (id, tier): gauges 1 (six gauges, tap the one that is off), hose 1 (tap on the beat), turnout 1 (gear in order, against Tully's time), spray 1 (aim the
// water at the base of each small flame), cat 2 (raise the ladder only while the animal is calm), chili 2 (stir each pot before it catches, not before it needs
// it), kit 3 (three clues on the dispatch card, three tools), log 3 (tap the events of the call in the order they happened).
// THE SET PIECE: `theBell` (a `run` step, noted 'call'): kit (tier 3) -> turnout at the gear hooks -> walk to Engine 2, engine and player hidden -> spray or cat ->
// back in the bay -> log (tier 3). Call deck: CALLS below (the old deck's toast, the cat up the big maple, the trash can behind the diner, and friends).
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { shell, frame, walkToStation, man, closing } from './_station_agent_kit.js';

const JOB = 'firefighter', TAN = '#c9a25a', RED = '#d8342e';
/* the call deck: [title, place, kind of game, the thing, what the log says was done] */
const CALLS = [
  ['Smoke alarm, Sycamore Lane', 'SYCAMORE LANE', 'spray', 'TOASTER', ['FOUND IT: A TOASTER', 'OUT WITH ONE SHORT BURST', 'WINDOWS OPENED']], ['A trash can behind the diner', 'DOT\'S BACK DOOR', 'spray', 'TRASH CAN', ['MOVED THE CRATES AWAY', 'SHORT BURST AT THE BASE', 'SOAKED IT THROUGH']],
  ['A barbecue with ambitions, Birch Lane', 'BIRCH LANE', 'spray', 'GRILL', ['ASKED THEM TO STEP BACK', 'COOLED THE GRILL', 'SAVED ONE SAUSAGE']], ['A candle and a curtain, Lantern Row', 'LANTERN ROW', 'spray', 'CANDLE', ['CURTAIN DOWN AND OUT', 'CANDLE SNUFFED', 'TEA ACCEPTED']],
  ['A pan left on a stove, Old Town', 'OLD TOWN', 'spray', 'PAN', ['LID ON THE PAN', 'STOVE OFF AT THE WALL', 'FAN IN THE WINDOW']],
  ['A cat up the big maple', 'BIRCH LANE', 'cat', 'CAT', ['FOOTED THE LADDER', 'WAITED FOR THE CAT', 'CAT WALKED DOWN ITSELF']], ['A parakeet on a lamp post', 'LANTERN ROW', 'cat', 'PARAKEET', ['LADDER TO THE LAMP', 'HELD OUT A FINGER', 'PARAKEET SIGNED FOR']], ['A kitten on the bakery roof', 'ROZ\'S BAKERY', 'cat', 'KITTEN', ['LADDER TO THE GUTTER', 'LET IT SNIFF THE GLOVE', 'KITTEN IN THE HELMET']]];
const callFor = tier => K.pick(CALLS.filter(c => tier >= 2 || c[2] === 'spray'));

/* ---------------------------------------------------------------- 1. the air bottles ---------------------------------------------------------------- */
function gaugesGame(E, ctx) {
  const rect = k => [10 + (k % 3) * 56, 8 + Math.floor(k / 3) * 50, 48, 46], over = ctx.tier >= 2;
  E.cap('Six gauges. One is always a hair off the green. Tap it.');
  return shell(E, { n: 3, secs: 8.5 - 3 * E.d,
    start() { const bad = K.irnd(0, 5), hi = over && Math.random() < .35, off = .1 + .1 * (1 - E.d); return { bad, hi, vs: [0, 1, 2, 3, 4, 5].map(k => (k === bad ? (hi ? .86 + off * .5 : .52 - off) : .6 + Math.random() * .2)), ph: [0, 1, 2, 3, 4, 5].map(() => Math.random() * 6), pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#5b6470');
      r.vs.forEach((v, k) => { const q = rect(k), cx = q[0] + 24, cy = q[1] + 30, a = Math.PI * (1 - (v + Math.sin(S.e * 5 + r.ph[k]) * .012)); K.box(g, q[0], q[1], q[2], q[3], '#f2c230'); K.disc(g, cx, cy, 20, K.INK); K.disc(g, cx, cy, 18, '#f1ede4'); K.R(g, cx - 19, cy + 1, 39, 19, '#f2c230');
        for (let i = 0; i <= 20; i++) { const t = i / 20, b = Math.PI * (1 - t); K.R(g, cx + Math.cos(b) * 16, cy - Math.sin(b) * 16, 2, 2, t >= .55 && t <= .85 ? K.GOOD : t > .85 ? K.BAD : '#9a917d'); }
        K.line(g, cx, cy, cx + Math.cos(a) * 14, cy - Math.sin(a) * 14, K.INK, 1); K.disc(g, cx, cy, 2, K.INK); K.text(g, 'NO ' + (k + 1), cx, cy + 7, K.INK, { align: 'c' }); if (S.wait > 0 && k === r.bad) frame(g, q, K.GOOD); else if (S.wait > 0 && k === r.pick) frame(g, q, K.BAD); });
    },
    down(x, y, S) { const k = [0, 1, 2, 3, 4, 5].find(i => K.hit(rect(i), x, y)); if (k === undefined) return; S.r.pick = k; if (k !== S.r.bad) E.cap('Jo: "Look again. One of them is lying to you."'); S.end(k === S.r.bad ? 1 : 0, x, y); },
    want(S) { const q = rect(S.r.bad); return { type: 'tap', x: q[0] + 24, y: q[1] + 23, ready: true }; } });
}

/* ---------------------------------------------------------------- 2. roll a hose: on the beat ---------------------------------------------------------------- */
function hoseGame(E, ctx) {
  const N = Math.round(9 + 4 * E.d), per = .78 - .22 * E.d, HX = 40, BT = [50, 84, 80, 22];
  E.cap('Roll on the beat: tap as each mark reaches the ring. Tully is timing you.');
  return shell(E, { n: 1, secs: 30, pause: 1,
    start() { return { beats: Array.from({ length: N }, (_, i) => ({ t: 1.4 + i * per + (E.d > .3 ? Math.floor(i / 4) * per * .5 : 0), q: -1 })), sum: 0, extra: 0, pop: 0, roll: 0 }; },
    tick(dt, S) { const r = S.r; r.pop = Math.max(0, r.pop - dt); for (const b of r.beats) if (b.q < 0 && S.e > b.t + .28) b.q = 0; if (r.beats.every(b => b.q >= 0)) { S.t = S.secs; S.end(K.clamp(r.sum / N - .05 * r.extra) - .001, HX, 40); } },
    draw(g, S) {
      const r = S.r, rad = 6 + r.roll * 1.6; K.R(g, 0, 0, 180, 110, '#8a8f99'); K.R(g, 0, 70, 180, 6, '#5b6470'); K.R(g, 120 - 0, 62, 60, 8, RED); K.R(g, 60, 64, 62, 5, '#f1ede4');
      K.disc(g, 130, 58 - rad + 8, rad + 1, K.INK); K.disc(g, 130, 58 - rad + 8, rad, '#f1ede4'); for (let q = 2; q < rad; q += 3) K.ring(g, 130, 58 - rad + 8, q, '#b8ad92'); man(g, 146, 34, 2, 3, TAN);
      K.R(g, 4, 20, 110, 16, '#24212c'); K.ring(g, HX, 28, 7, K.GOLD, 2); for (const b of r.beats) { const x = HX + (b.t - S.e) * 60; if (x > 108 || x < 6) continue; K.disc(g, x, 28, 4, b.q > 0 ? K.GOOD : b.q === 0 ? K.BAD : '#f1ede4'); }
      K.btn(g, BT, 'ROLL', { on: r.pop > 0, col: '#f2d470' }); K.text(g, 'TULLY: 41 S', 176, 6, K.INK, { align: 'r' }); K.text(g, 'YOU: ' + Math.round(41 + (N - r.sum) * 2.2 - r.roll * .2) + ' S', 176, 13, K.INK, { align: 'r' });
    },
    down(x, y, S) { const r = S.r; r.pop = .1; const b = r.beats.filter(q => q.q < 0).sort((a, c) => Math.abs(a.t - S.e) - Math.abs(c.t - S.e))[0], d = b ? Math.abs(b.t - S.e) : 9; if (d > .28) { r.extra++; S.buzz(); return; } b.q = d <= .15 ? 1 : .65; r.sum += b.q; r.roll++; K.spark(S.parts, HX, 28, b.q === 1 ? K.GOLD : '#ffffff', 4); },
    want(S) { const r = S.r, b = r.beats.find(q => q.q < 0); if (!b) return { ready: false }; const d = b.t - S.e; return d < .05 && d > -.12 ? { type: 'tap', x: 90, y: 95, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 3. turn out: gear in order ---------------------------------------------------------------- */
const GEAR = {
  BOOTS: ['..........', '.kk...kk..', '.kk...kk..', '.kk...kk..', '.kk...kk..', '.kk...kk..', '.kkk..kkk.', '.kkkk.kkkk', '.yyyy.yyyy', '..........'], PANTS: ['.tttttttt.', '.tttttttt.', '.ttt..ttt.', '.ttt..ttt.', '.yyy..yyy.', '.ttt..ttt.', '.ttt..ttt.', '.yyy..yyy.', '.ttt..ttt.', '..........'],
  COAT: ['..tt..tt..', '.tttttttt.', 'tttttttttt', 'tt.tttt.tt', 'tt.yyyy.tt', 'tt.tttt.tt', '...tttt...', '...yyyy...', '...tttt...', '..........'], HELMET: ['..........', '...rrrr...', '..rrrrrr..', '.rrrwwrrr.', '.rrrwwrrr.', 'rrrrrrrrrr', 'rrrrrrrrrr', '..........', '..........', '..........'],
  GLOVES: ['..........', '.t.t.t....', '.t.t.t.t..', '.ttttt.t..', '.tttttt...', '.tttttt...', '..tttt....', '..yyyy....', '..tttt....', '..........'], 'AIR PACK': ['...kkkk...', '..kyyyyk..', '..kyyyyk..', '.kkyyyykk.', '.k.yyyy.k.', '.k.yyyy.k.', '.k.yyyy.k.', '.kkyyyykk.', '...kkkk...', '..........'],
  SLIPPERS: ['..........', '..........', '..........', '.ppp..ppp.', 'pppp.pppp.', 'pwwp.pwwp.', 'pppp.pppp.', '.ppp..ppp.', '..........', '..........'], 'CHEF HAT': ['..wwwwww..', '.wwwwwwww.', 'wwwwwwwwww', 'wwwwwwwwww', '.wwwwwwww.', '..wwwwww..', '..wwwwww..', '..kkkkkk..', '..........', '..........'],
  'OVEN MITT': ['..........', '....ggg...', '...ggggg..', '.g.ggggg..', '.ggggggg..', '.ggggggg..', '..ggggg...', '..ggggg...', '..wwwww...', '..........'] }, GP = { k: '#2a2733', y: '#f2c230', t: TAN, r: RED, w: '#ffffff', p: '#f4a6c0', g: '#3fae5a' };
function turnoutGame(E, ctx) {
  const order = ['BOOTS', 'PANTS', 'COAT', 'HELMET', ...(ctx.tier >= 2 ? ['GLOVES'] : []), ...(ctx.tier >= 3 ? ['AIR PACK'] : [])], n = order.length, rect = j => [6 + (j % 4) * 43, 40 + Math.floor(j / 4) * 34, 40, 31], drill = ctx.data && ctx.data.drill;
  E.cap(drill ? 'Drill. Tully has a stopwatch and no mercy. Boots first, helmet last.' : 'THE BELL. Boots in the pants, pants by the bunk. In order!');
  return shell(E, { n: 1, secs: 15 - 3 * E.d, pause: 1,
    start() { return { items: K.shuffle([...order, ...K.sample(['SLIPPERS', 'CHEF HAT', 'OVEN MITT'], 8 - n)]).map(t => ({ t, on: 0, bad: 0 })), k: 0, err: 0 }; },
    tick(dt, S) { for (const it of S.r.items) if (it.bad > 0) it.bad -= dt; },
    timeout(S) { const r = S.r; S.end(.3 * r.k / n - .01); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#8a5a3a'); K.R(g, 0, 36, 180, 2, '#5a3a22'); K.text(g, 'TULLY 51 S', 176, 6, '#ffffff', { align: 'r' }); K.text(g, 'YOU ' + Math.round(S.e * 4.4 + 8) + ' S', 176, 13, '#ffd84a', { align: 'r' });
      order.forEach((t, i) => { K.box(g, 4 + i * 20, 4, 18, 26, i < r.k ? '#bfe8a8' : i === r.k ? '#fff0b8' : '#d8ccae'); K.text(g, String(i + 1), 6 + i * 20, 6, K.INK); if (i < r.k) K.sprite(g, GEAR[t], GP, 8 + i * 20, 14); });
      r.items.forEach((it, j) => { if (it.on) return; const q = rect(j); K.box(g, q[0], q[1], q[2], q[3], it.bad > 0 ? '#f8b0a8' : '#e6d6b4'); K.R(g, q[0] + 18, q[1] - 2, 4, 5, '#b8bcc0'); K.sprite(g, GEAR[it.t], GP, q[0] + 10, q[1] + 3, 2); K.text(g, it.t, q[0] + 20, q[1] + 24, K.INK, { align: 'c' }); });
    },
    down(x, y, S) { const r = S.r, j = r.items.findIndex((it, i) => !it.on && K.hit(rect(i), x, y)); if (j < 0) return; const it = r.items[j]; if (it.t === order[r.k]) { it.on = 1; r.k++; K.spark(S.parts, x, y, K.GOLD, 4); if (r.k >= n) S.end(Math.max(.2, 1 - .2 * r.err), 90, 20); }
      else { r.err++; it.bad = .35; S.buzz(); E.cap(order.includes(it.t) ? 'Not yet: ' + order[r.k].toLowerCase() + ' first.' : 'Dutch: "Not the ' + it.t.toLowerCase() + '. Although I admire the thought."'); } },
    want(S) { const r = S.r, j = r.items.findIndex(it => !it.on && it.t === order[r.k]); if (j < 0) return { ready: false }; const q = rect(j); return { type: 'tap', x: q[0] + 20, y: q[1] + 14, ready: true }; } });
}

/* ---------------------------------------------------------------- 4. on scene: a short burst at the base ---------------------------------------------------------------- */
function thing(g, t, x, y) {
  if (t === 'TOASTER') { K.box(g, x - 16, y - 16, 32, 16, '#b8bcc0'); K.R(g, x - 10, y - 18, 8, 3, '#8a5a3a'); K.R(g, x + 2, y - 18, 8, 3, '#8a5a3a'); K.R(g, x + 12, y - 10, 3, 5, K.INK); }
  else if (t === 'GRILL') { K.box(g, x - 22, y - 14, 44, 8, '#3a3f4c'); K.R(g, x - 16, y - 6, 2, 8, K.INK); K.R(g, x + 14, y - 6, 2, 8, K.INK); K.R(g, x - 4, y - 17, 10, 3, '#c98f62'); }
  else if (t === 'CANDLE') { K.box(g, x - 3, y - 14, 7, 14, '#f4e9cf'); K.R(g, x + 12, y - 40, 18, 40, '#e0527a'); K.R(g, x + 14, y - 40, 2, 40, '#b8355a'); K.R(g, x + 22, y - 40, 2, 40, '#b8355a'); }
  else if (t === 'PAN') { K.box(g, x - 22, y - 4, 44, 6, '#f1ede4'); K.box(g, x - 14, y - 10, 28, 7, '#3a3f4c'); K.R(g, x + 14, y - 9, 14, 3, K.INK); }
  else { K.box(g, x - 13, y - 26, 26, 26, '#6a8a6a'); K.R(g, x - 15, y - 28, 30, 4, '#4a6a4a'); for (let i = -9; i < 10; i += 6) K.R(g, x + i, y - 22, 1, 20, '#4a6a4a'); }
}
const FLAME = ['..o..', '.oo..', '.oyo.', 'oyyo.', 'oywyo', '.oyo.'];
function sprayGame(E, ctx) {
  const d = ctx.data || {}, call = d.call || K.pick(CALLS.filter(c => c[2] === 'spray')), BY = 78, n = 3 + (E.d > .5 ? 1 : 0);
  E.cap('Dutch: "Probably toast." Touch where the water should land: at the BASE of each flame, not the top.');
  return shell(E, { n: 1, secs: 22, pause: 1.1,
    start() { const top = call[3] === 'CANDLE' ? 30 : 0; return { fl: Array.from({ length: n }, (_, i) => ({ x: 96 + (i - (n - 1) / 2) * 20 + K.irnd(-3, 3), y: BY - (call[3] === 'CANDLE' && i > 0 ? 12 + i * 8 : call[3] === 'TRASH CAN' ? 26 : 14), hp: 1 })), ax: 30, ay: 96, on: false, puff: [] }; },
    tick(dt, S) { const r = S.r; let all = true; for (const f of r.fl) { if (f.hp <= 0) continue; const hit = r.on && Math.abs(r.ax - f.x) < 9 && Math.abs(r.ay - f.y) < 7; if (hit) { f.hp -= dt * (1.5 - .5 * E.d); if (f.hp <= 0) { K.spark(S.parts, f.x, f.y - 6, '#ffffff', 6); r.puff.push({ x: f.x, y: f.y - 6, t: 1.2 }); } } else f.hp = Math.min(1, f.hp + dt * .1); if (f.hp > 0) all = false; }
      for (const p of r.puff) { p.t -= dt; p.y -= dt * 10; } r.puff = r.puff.filter(p => p.t > 0); if (all) { E.cap('Out. Dutch: "Nine in ten. I have kept count."'); S.end(1, 96, 60); } },
    timeout(S) { const r = S.r; S.end(.3 * r.fl.filter(f => f.hp <= 0).length / n - .01); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#3a4460'); K.R(g, 0, BY, 180, 32, '#5b6470'); for (let i = 0; i < 9; i++) K.R(g, (i * 53) % 180, (i * 29) % 50 + 4, 1, 1, '#ffffff'); K.text(g, call[1], 4, 5, '#ffd84a'); thing(g, call[3], 96, BY);
      for (const f of r.fl) { if (f.hp <= 0) continue; const s = f.hp > .5 ? 3 : 2, w = Math.round(Math.sin(S.e * 11 + f.x)); K.sprite(g, FLAME, { o: '#f28a30', y: '#ffd84a', w: '#ffffff' }, f.x - 2.5 * s + w, f.y - 6 * s, s); K.R(g, f.x - 7, f.y, 14, 1, '#ffd84a'); }
      for (const p of r.puff) K.disc(g, p.x, p.y, 4, '#d8d4cc'); man(g, 8, 62, 1, 3, TAN); K.R(g, 22, 76, 8, 3, '#b8bcc0');
      if (r.on) { for (let i = 0; i <= 12; i++) { const t = i / 12; K.R(g, K.lerp(30, r.ax, t), K.lerp(77, r.ay, t) - Math.sin(t * Math.PI) * 14, 2, 2, '#a9d8ef'); } K.disc(g, r.ax, r.ay, 3, '#dff3fb'); }
    },
    down(x, y, S) { const r = S.r; r.on = true; r.ax = K.clamp(x, 34, 176); r.ay = K.clamp(y, 20, 104); const f = r.fl.find(q => q.hp > 0 && Math.abs(q.x - x) < 9 && y < q.y - 8 && y > q.y - 26); if (f) E.cap('That is the top of the flame. Lower: at the base.'); }, move(x, y, S) { const r = S.r; r.ax = K.clamp(x, 34, 176); r.ay = K.clamp(y, 20, 104); },
    want(S) { const r = S.r, f = r.fl.find(q => q.hp > 0); if (!f) return { ready: false }; if (r.on && Math.abs(r.ax - f.x) < 4 && Math.abs(r.ay - f.y) < 4) return { ready: false }; return { type: 'tap', x: f.x, y: f.y, ready: true }; } });
}

/* ---------------------------------------------------------------- 5. the cat: only while it is calm ---------------------------------------------------------------- */
const CATS = { CAT: [['.o...o..', '.oo.oo..', '.ooooo..', '.okoko.o', '.ooooooo', '..ooooo.'], { o: '#e8843a', k: '#2a2733' }], KITTEN: [['........', '.g..g...', '.gggg...', '.gkgk..g', '.gggggg.', '..gggg..'], { g: '#8a8f99', k: '#2a2733' }], PARAKEET: [['...bb...', '..bbbb..', '..bkby..', '.bbbbb..', '.bbbb...', '..b.....'], { b: '#3fae5a', k: '#2a2733', y: '#f2c230' }] };
function catGame(E, ctx) {
  const d = ctx.data || {}, call = d.call || K.pick(CALLS.filter(c => c[2] === 'cat')), R = 8, BT = [100, 84, 74, 22], cs = CATS[call[3]] || CATS.CAT;
  E.cap('Tully: "Foot the ladder. Let it come to you." Raise a rung only while it is calm. When the ladder is up: hands off.');
  return shell(E, { n: 1, secs: 34, pause: 1.2,
    start() { return { rung: 0, calm: true, next: 1.6, err: 0, wait: 0, down: 0, pop: 0 }; },
    tick(dt, S) { const r = S.r; r.pop = Math.max(0, r.pop - dt); if (r.rung >= R) { r.wait += dt; if (r.wait > 2.2) { r.down += dt; if (r.down > 1.2) { E.cap('It walks down the ladder as though this had been its idea.'); S.t = Math.max(S.t, S.secs * .31); S.end(Math.max(.2, 1 - .2 * r.err), 60, 60); } } return; }
      r.next -= dt; if (r.next <= 0) { r.calm = !r.calm; r.next = r.calm ? 1.5 + Math.random() * 1.4 - .5 * E.d : .7 + Math.random() * .6 + .3 * E.d; } },
    draw(g, S) {
      const r = S.r, cy = 26 - (r.err % 3), cx = 58, shy = !r.calm && r.rung < R; K.R(g, 0, 0, 180, 110, '#3a4460'); K.R(g, 0, 96, 180, 14, '#3f6a52'); K.disc(g, 160, 16, 7, '#f4f0e8'); K.R(g, 40, 30, 8, 68, '#6a4028'); K.disc(g, 44, 22, 22, '#2f7a4a'); K.disc(g, 66, 28, 16, '#3f8a55'); K.disc(g, 26, 30, 14, '#3f8a55'); K.R(g, 46, 38, 30, 3, '#6a4028');
      const top = 92 - r.rung * 7; K.R(g, 76, top, 2, 96 - top, '#b8bcc0'); K.R(g, 86, top, 2, 96 - top, '#b8bcc0'); for (let y = 92; y >= top; y -= 7) K.R(g, 76, y, 12, 1, '#b8bcc0'); man(g, 90, 72, 1, 3, TAN);
      const ky = r.down > 0 ? K.lerp(cy, 70, Math.min(1, r.down / 1.2)) : cy, kx = r.down > 0 ? 78 : cx; K.sprite(g, cs[0], cs[1], kx - 8 + (shy ? Math.round(Math.sin(S.e * 40)) : 0), ky, 2); if (shy) K.text(g, '!', kx + 12, ky - 4, '#ffd84a', { s: 2 }); else if (r.rung < R) K.text(g, 'Z', kx + 12, ky - 2, '#a9d8ef');
      K.text(g, call[1], 4, 5, '#ffd84a'); if (r.rung >= R) K.text(g, 'HANDS OFF. WAIT...', 138, 70, '#ffffff', { align: 'c' }); K.btn(g, BT, r.rung >= R ? 'WAIT' : 'RAISE A RUNG', { on: r.pop > 0, dim: r.rung >= R, col: shy ? '#f8b0a8' : '#bfe8a8' });
    },
    down(x, y, S) { const r = S.r; if (!K.hit(BT, x, y, 3)) return; r.pop = .1; if (r.rung >= R) { if (r.down <= 0) { r.wait = 0; r.err++; S.buzz(); E.cap('It was nearly coming. Now it has to think about it again.'); } return; }
      if (r.calm) { r.rung++; K.spark(S.parts, 82, 92 - r.rung * 7, K.GOLD, 3); } else { r.err++; r.rung = Math.max(0, r.rung - 2); S.buzz(); E.cap('Too fast. It goes one branch higher and looks at you.'); } },
    want(S) { const r = S.r; return r.rung < R && r.calm && r.next > .18 ? { type: 'tap', x: 137, y: 95, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 6. kitchen duty: three pots ---------------------------------------------------------------- */
function chiliGame(E, ctx) {
  const PX = [34, 90, 146], prect = k => [PX[k] - 24, 30, 48, 62], NAME = ['RICE', 'CHILI', 'BEANS'];
  E.cap('Dutch: "Stir before it catches. Not before it needs it." Tap a pot when its bar is in the gold.');
  return shell(E, { n: 1, secs: 17, pause: 1,
    start() { return { v: [.2, .45, 0], rate: [.11, .15, .09].map(q => q * (1 + .7 * E.d)), burns: 0, early: 0, stirs: 0, sw: [0, 0, 0], burnt: [0, 0, 0] }; },
    tick(dt, S) { const r = S.r; for (let k = 0; k < 3; k++) { r.sw[k] = Math.max(0, r.sw[k] - dt); r.burnt[k] = Math.max(0, r.burnt[k] - dt); r.v[k] += r.rate[k] * dt * (1 + S.e / 30); if (r.v[k] >= 1) { r.v[k] = .15; r.burns++; r.burnt[k] = 1; S.buzz(); E.cap('The ' + NAME[k].toLowerCase() + ' has caught. Sprinkler the tortoise looks away.'); } } },
    timeout(S) { const r = S.r; S.t = S.secs; S.end(r.stirs < 2 ? 0 : K.clamp(1 - .3 * r.burns - .1 * r.early) - .001, 90, 50); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#e6dcc4'); K.box(g, 2, 74, 176, 34, '#b8bcc0');
      for (let k = 0; k < 3; k++) { const x = PX[k], v = r.v[k]; K.disc(g, x, 82, 10, K.INK); K.ring(g, x, 82, 7, v > .6 ? '#f28a30' : '#d8342e'); K.box(g, x - 18, 46, 36, 26, r.burnt[k] > 0 ? '#5a4a3a' : '#5b6470'); K.R(g, x - 22, 50, 4, 4, K.INK); K.R(g, x + 18, 50, 4, 4, K.INK); K.R(g, x - 16, 48, 32, 5, ['#f1ede4', '#b8452f', '#8a5a3a'][k]);
        if (v > .5) for (let i = 0; i < 3; i++) K.R(g, x - 10 + i * 9, 42 - ((S.e * 20 + i * 5 + k * 3) % 10), 2, 2, '#ffffff'); if (r.sw[k] > 0) K.line(g, x - 8 + r.sw[k] * 40, 36, x + r.sw[k] * 20, 50, '#c98f62', 2);
        K.R(g, x - 20, 30, 40, 6, K.INK); K.R(g, x - 19, 31, 38, 4, '#5b5566'); K.R(g, x - 19 + 38 * .62, 31, 38 * .3, 4, K.GOLD); K.R(g, x - 19 + 38 * .92, 31, 3, 4, K.BAD); K.R(g, x - 19 + Math.round(36 * Math.min(1, v)), 29, 2, 8, '#ffffff'); K.text(g, NAME[k], x, 22, K.INK, { align: 'c' }); }
      K.text(g, r.burns ? 'CAUGHT ' + r.burns : 'NOTHING CAUGHT', 4, 6, r.burns ? '#8f1f1b' : '#2f7a2a'); K.text(g, Math.max(0, Math.ceil(S.t)) + ' S', 176, 6, K.INK, { align: 'r' });
    },
    down(x, y, S) { const r = S.r, k = [0, 1, 2].find(i => K.hit(prect(i), x, y)); if (k === undefined) return; r.sw[k] = .3; if (r.v[k] < .5) { r.early++; S.buzz(); E.cap('It did not need it yet. Stir when the bar is in the gold.'); return; } r.v[k] = .08; r.stirs++; K.spark(S.parts, PX[k], 44, K.GOLD, 3); },
    want(S) { const r = S.r, k = [0, 1, 2].filter(i => r.v[i] >= .64).sort((a, b) => r.v[b] - r.v[a])[0]; if (k === undefined) return { ready: false }; return { type: 'tap', x: PX[k], y: 58, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. the dispatch card: three clues, three tools ---------------------------------------------------------------- */
const TOOLS = ['LADDER', 'HOSE', 'EXTINGUISHER', 'FAN', 'LIFT KEY', 'CARRIER', 'FLASHLIGHT', 'FIRST AID'];
const CLUE = { LADDER: ['IT IS UP ON THE ROOF.', 'THIRD BRANCH FROM THE TOP.', 'TOO HIGH TO REACH.'], HOSE: ['A SMALL FIRE, OUT OF DOORS.', 'IT IS STILL SMOLDERING.', 'A BIN, WELL ALIGHT.'], EXTINGUISHER: ['A PAN ON THE STOVE.', 'SOMETHING ELECTRICAL.', 'A TOASTER, STILL PLUGGED IN.'], FAN: ['THE HOUSE IS FULL OF SMOKE.', 'IT SMELLS OF BURNT TOAST.', 'THE HALL IS HAZY.'],
  'LIFT KEY': ['STUCK BETWEEN FLOORS.', 'THE LIFT DOORS WILL NOT OPEN.', 'FOUR PEOPLE AND A FERN.'], CARRIER: ['A CAT IS INVOLVED.', 'THERE IS A PARAKEET.', 'SOMETHING SMALL AND FURIOUS.'], FLASHLIGHT: ['THE POWER IS OUT.', 'IT IS DOWN IN THE CELLAR.', 'NO LIGHTS IN THE STAIRWELL.'], 'FIRST AID': ['SOMEBODY BUMPED A HEAD.', 'A SCRAPED KNEE, AND TEARS.', 'A BURNT THUMB.'] };
const PLACES = ['SYCAMORE LANE', 'HARTWELL TOWER', 'BIRCH LANE', 'LANTERN ROW', 'DOT\'S DINER', 'OLD TOWN MARKET', 'ROZ\'S BAKERY', 'THE ORPHEUM'];
function tool(g, t, x, y) {
  if (t === 'LADDER') { K.R(g, x + 6, y, 2, 22, '#b8bcc0'); K.R(g, x + 16, y, 2, 22, '#b8bcc0'); for (let i = 3; i < 22; i += 5) K.R(g, x + 6, y + i, 12, 1, '#b8bcc0'); }
  else if (t === 'HOSE') { K.disc(g, x + 12, y + 11, 10, K.INK); K.disc(g, x + 12, y + 11, 9, '#f1ede4'); K.ring(g, x + 12, y + 11, 5, '#b8ad92'); K.R(g, x + 18, y + 18, 6, 3, '#d8a848'); }
  else if (t === 'EXTINGUISHER') { K.box(g, x + 7, y + 6, 10, 16, RED); K.R(g, x + 9, y + 2, 6, 4, K.INK); K.R(g, x + 15, y + 3, 6, 2, K.INK); K.R(g, x + 9, y + 11, 6, 4, '#ffffff'); }
  else if (t === 'FAN') { K.box(g, x + 3, y + 2, 18, 18, '#f2c230'); K.disc(g, x + 12, y + 11, 6, K.INK); K.R(g, x + 6, y + 10, 12, 2, '#b8bcc0'); K.R(g, x + 11, y + 5, 2, 12, '#b8bcc0'); }
  else if (t === 'LIFT KEY') { K.ring(g, x + 8, y + 8, 5, '#d8a848', 2); K.R(g, x + 12, y + 8, 10, 2, '#d8a848'); K.R(g, x + 18, y + 10, 2, 4, '#d8a848'); K.R(g, x + 21, y + 10, 2, 3, '#d8a848'); }
  else if (t === 'CARRIER') { K.box(g, x + 2, y + 6, 20, 15, '#8fb4f0'); K.R(g, x + 8, y + 2, 8, 2, K.INK); K.R(g, x + 8, y + 2, 2, 5, K.INK); K.R(g, x + 14, y + 2, 2, 5, K.INK); for (let i = 5; i < 20; i += 3) K.R(g, x + i, y + 9, 1, 9, K.INK); }
  else if (t === 'FLASHLIGHT') { K.box(g, x + 2, y + 8, 12, 7, '#3a3f4c'); K.box(g, x + 13, y + 5, 6, 13, '#5b6470'); K.R(g, x + 19, y + 7, 4, 9, '#ffd84a'); }
  else { K.box(g, x + 2, y + 5, 20, 15, '#ffffff'); K.R(g, x + 10, y + 8, 4, 9, RED); K.R(g, x + 7, y + 11, 10, 3, RED); K.R(g, x + 8, y + 2, 8, 3, K.INK); }
}
function kitGame(E, ctx) {
  const d = ctx.data || {}, rect = k => [5 + (k % 4) * 43, 72 + Math.floor(k / 4) * 43, 41, 40];
  E.cap('Jo: "Read all of it before anybody moves." Three lines on the card, three tools off the wall.');
  return shell(E, { n: 2, secs: 15 - 3 * E.d, pause: .9,
    start(i) { const need = K.sample(TOOLS, 3); return { need, lines: need.map(t => K.pick(CLUE[t])), place: i === 0 && d.call ? d.call[1] : K.pick(PLACES), got: [], err: 0, bad: -1 }; },
    draw(g, S) {
      const r = S.r; K.card(g, 4, 5, 172, 62); K.R(g, 5, 6, 170, 9, RED); K.text(g, 'DISPATCH: ' + r.place, 8, 8, '#ffffff'); r.lines.forEach((l, i) => K.text(g, (i + 1) + '. ' + l, 9, 21 + i * 9, K.INK)); K.text(g, 'TAKE: ' + (r.got.map(t => t === 'EXTINGUISHER' ? 'FIRE EXT.' : t === 'FLASHLIGHT' ? 'TORCH' : t).join(', ') || '...'), 9, 52, '#3b4a7a');
      TOOLS.forEach((t, k) => { const q = rect(k), has = r.got.includes(t); K.box(g, q[0], q[1], q[2], q[3], has ? '#bfe8a8' : r.bad === k && S.flash > 0 ? '#f8b0a8' : '#e6d6b4'); tool(g, t, q[0] + 8, q[1] + 3); K.text(g, t === 'EXTINGUISHER' ? 'FIRE EXT.' : t === 'FLASHLIGHT' ? 'TORCH' : t, q[0] + 20, q[1] + 31, K.INK, { align: 'c' }); if (S.wait > 0 && r.need.includes(t)) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, k = TOOLS.findIndex((_, i) => K.hit(rect(i), x, y)); if (k < 0 || r.got.includes(TOOLS[k])) return; if (r.need.includes(TOOLS[k])) { r.got.push(TOOLS[k]); K.spark(S.parts, x, y, K.GOLD, 3); if (r.got.length >= 3) S.end(Math.max(.2, 1 - .34 * r.err), 90, 40); } else { r.err++; r.bad = k; S.buzz(); if (r.err >= 3) S.end(0); } },
    want(S) { const r = S.r, t = r.need.find(q => !r.got.includes(q)); if (!t) return { ready: false }; const q = rect(TOOLS.indexOf(t)); return { type: 'tap', x: q[0] + 20, y: q[1] + 18, ready: true }; } });
}

/* ---------------------------------------------------------------- 8. the log: in the order it happened ---------------------------------------------------------------- */
function logGame(E, ctx) {
  const d = ctx.data || {}, call = d.call || K.pick(CALLS), ev = ['THE BELL: A ' + call[3], 'TURNED OUT, ENGINE 2 ROLLING', 'ON SCENE AT ' + call[1], ...call[4], 'BACK IN QUARTERS. TEA COLD.'], n = ev.length, rect = j => [6, 22 + j * 19, 168, 17];
  E.cap('Jo: "I want to know what happened, and in what order." Tap the lines from first to last.');
  return shell(E, { n: 1, secs: 38, pause: 1.2,
    start() { return { cards: K.shuffle(ev.map((t, i) => ({ t, i }))), k: 0, err: 0 }; },
    tick(dt, S) { for (const c of S.r.cards) if (c.bad > 0) c.bad -= dt; },
    timeout(S) { const r = S.r; S.end(.3 * r.k / n - .01); },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 160, '#f4f0e8'); K.R(g, 0, 0, 180, 17, '#3b4a7a'); K.text(g, 'STATION 2 LOG', 6, 6, '#ffffff'); K.text(g, 'ENTRY ' + Math.min(n, r.k + 1) + ' OF ' + n, 174, 6, '#ffd84a', { align: 'r' });
      r.cards.forEach((c, j) => { const q = rect(j); K.btn(g, q, null, { dim: !!c.n, col: c.bad > 0 ? '#f8b0a8' : c.n ? '#d8f0c8' : '#fff4dc' }); K.text(g, (c.n ? c.n + '. ' : '') + c.t, q[0] + 5, q[1] + 5, c.n ? '#5b5566' : K.INK); });
    },
    down(x, y, S) { const r = S.r, j = r.cards.findIndex((c, i) => !c.n && K.hit(rect(i), x, y)); if (j < 0) return; const c = r.cards[j]; if (c.i === r.k) { c.n = ++r.k; K.spark(S.parts, x, y, K.GOLD, 3); if (r.k >= n) { E.cap('Jo: "Clear. That is rarer than courage."'); S.end(Math.max(.2, 1 - .2 * r.err), 90, 80); } } else { r.err++; c.bad = .35; S.buzz(); E.cap('That came later. What happened before it?'); } },
    want(S) { const r = S.r, j = r.cards.findIndex(c => c.i === r.k); if (j < 0) return { ready: false }; const q = rect(j); return { type: 'tap', x: 90, y: q[1] + 8, ready: true }; } });
}

/* ---------------------------------------------------------------- the set piece: the bell ---------------------------------------------------------------- */
async function theBell(ctx) {
  const d = ctx.data || {}, call = d.call || callFor(ctx.tier), data = { call }, qs = [], p = G.player; let eng = null, quit = false;
  const play = async (id, tag) => { if (tag) await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data }); if (q === null || q === undefined) throw new Error('quit'); qs.push(q); };
  try { toast('THE BELL: ' + call[0] + '.', 'bad', 3200); try { G.audio && G.audio.sfx && G.audio.sfx('bell'); } catch (e) { /* optional */ }
    if (ctx.tier >= 3) await play('kit', 'fire_gear_hooks'); await play('turnout', 'fire_gear_hooks'); await walkToStation(G, JOB, 'fire_engine');
    try { eng = G.scene.world.objs.find(o => o.id === 'furn.job.fire.engine') || null; p.hidden = true; if (eng) eng.hidden = true; } catch (e) { /* cosmetic */ }
    toast('Engine 2 rolls. Dutch: "Probably toast."', 'info', 2600); await play(call[2] === 'cat' ? 'cat' : 'spray');
    try { p.hidden = false; if (eng) eng.hidden = false; } catch (e) { /* cosmetic */ } toast('Back in quarters. The tea has gone cold.', 'info', 2400); if (ctx.tier >= 3) await play('log', 'watch_desk');
  } catch (e) { if (e && e.message === 'quit') quit = true; else console.error(e); }
  try { p.hidden = false; if (eng) eng.hidden = false; } catch (e) { /* cosmetic */ }
  if (quit) { toast('The call is still open: the ticket stays.', 'info', 3000); return null; } return qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6;
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Probationary Firefighter', does: 'Check the air bottles, roll hose on the beat, turn out in order, put small fires out at the base', tease: [
      { who: 'tully', text: 'Animal calls are mine. You have to be slow. Slower than that. You will see, next grade.' }, { who: 'dutch', text: 'Chili is on at six. One day you stir. Three pots. It is harder than the fires.' },
      { who: 'jo', text: 'Somebody reads the dispatch card and picks the kit before anybody moves. Not the probie. Watch.' }, { who: 'jo', text: 'Your log entry will matter one day. What happened, and in what order.' }] },
    { name: 'Firefighter', welcome: { by: "tully", text: "Firefighter. Ladder work and kitchen duty. I show you the ladder. Dutch shows you the chili, God help you." }, does: 'Animal calls (the ladder, slowly) and kitchen duty: three pots, none may catch', tease: [
      { who: 'jo', text: 'An Engineer reads the card and chooses the kit. Three lines, three tools. Start reading over my shoulder.' }, { who: 'dutch', text: 'She pulls to the right when the tank is full. You will drive her soon. Agree with her, and steer.' },
      { who: 'jo', text: 'I write the log. Soon you will. I want to know what happened, and in what order.' }] },
    { name: 'Engineer', welcome: { by: "jo", text: "Engineer. You read the dispatch card and you keep the log. Read all of it before anybody moves." }, does: 'Read the dispatch card and choose the kit, and write the log of every call in order' }],
  tasks: [
    { id: 'bell_call', name: 'Answer the Bell', station: 'fire_gear_hooks', minutes: 20, anim: 'work', bonus: 4, tier: 1, countsAs: 4 },
    { id: 'drill', name: 'Turnout Drill', station: 'fire_gear_hooks', minutes: 3, anim: 'work', bonus: 1, tier: 1 },
    { id: 'write_log', name: 'Write the Log', station: 'watch_desk', minutes: 4, anim: 'read', bonus: 1.5, tier: 3 },
    { id: 'kit_check', name: 'Dispatch Card Drill', station: 'watch_desk', minutes: 3, anim: 'read', bonus: 1, tier: 3 }],
  stations: { watch_desk: { first: [[/fire\.watch/], ['fire_kitchen']] } },
  sets: { call: 'The Bell' },
  firstDay: { by: "jo", hello: "First watch. Dutch shows you the bay, Tully the hose. I show you the bell. Most nights nothing happens. We are ready anyway.",
    phases: { open: "Evening chores. Bottles and hose. Check everything twice.", build: "Supper and drills. Turn out until it is boring.", rush: "THE BELL. Gear, truck, scene. Do what you drilled.", lull: "The small hours. Kitchen, bunk, quiet.", close: "End of watch. Hand the bay over clean." }, bye: "Everybody went home. That is the job. Good watch." },
  games: {
    gauges: { teach: { by: "jo", lines: ["Six air bottles, six gauges.", "One needle is a hair off the green. Tap that one.", "Look at each needle. Not the labels."] }, title: 'The Air Bottles', hint: 'Tap the one gauge whose needle is off the green.', tier: 1, make: gaugesGame },
    hose: { teach: { by: "tully", lines: ["Marks run along the hose toward the ring.", "Tap ROLL as each mark reaches the ring.", "On the beat. A flat roll runs out clean."] }, title: 'Roll a Hose', hint: 'Tap ROLL as each mark reaches the ring.', tier: 1, make: hoseGame, verdicts: ['It is a heap', 'It is a roll', 'A tight roll', 'Tully has stopped talking'] },
    turnout: { teach: { by: "dutch", lines: ["The bell. Tap your gear in order.", "Boots, pants, coat, helmet. That order.", "Leave everything else on the hook."] }, title: 'Turn Out', hint: 'Tap the gear in order: boots, pants, coat, helmet. Leave the rest.', tier: 1, make: turnoutGame },
    spray: { teach: { by: "dutch", lines: ["Touch where the water should land.", "The BASE of each flame. Not the top.", "Smoke is not fire. Do not water the smoke."] }, title: 'On Scene', hint: 'Touch where the water should land: the base of each flame.', tier: 1, make: sprayGame, verdicts: ['Still smoking', 'Out, eventually', 'Out', 'Probably toast. Definitely out.'] },
    cat: { teach: { by: "tully", lines: ["Raise a rung only while it shows Z: calm.", "Never on the (!). Wait it out.", "Ladder up? Hands off. Let it come to you."] }, title: 'Let It Come to You', hint: 'Raise a rung only while it is calm (Z). Never on the (!).', tier: 2, make: catGame },
    chili: { teach: { by: "dutch", lines: ["Each pot has a bar that climbs.", "Tap a pot to stir when its bar is in the gold.", "Not sooner. Stirring early does nothing."] }, title: 'Kitchen Duty', hint: 'Tap a pot to stir when its bar is in the gold. Not sooner.', tier: 2, make: chiliGame },
    kit: { teach: { by: "jo", lines: ["Read all three lines of the card first.", "Each line calls for one tool off the wall.", "Tap those three. Wrong kit costs minutes."] }, title: 'The Dispatch Card', hint: 'Read the three lines. Tap the three tools they call for.', tier: 3, tall: true, make: kitGame },
    log: { teach: { by: "jo", lines: ["The lines of the call are out of order.", "Tap them in the order it happened.", "First thing first. The log has to be true."] }, title: 'The Log', hint: 'Tap the lines in the order things happened.', tier: 3, tall: true, make: logGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game }, so))] }) }, o);
    const bell = (id, o) => Object.assign({ id, make() { const call = callFor(t); return { title: 'THE BELL: ' + call[0], steps: [s('bell_call', { run: theBell, as: 'call', data: { call }, name: 'Answer the Bell: ' + call[0] })] }; } }, o);
    const bay = { id: 'bay', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1); return n % 2 ? { title: 'Walk the bay', steps: [s('check_gear', { game: 'gauges', name: 'Walk the Bay: the Bottles' })] } : { title: 'Engine 2 shows every fingerprint', steps: [s('wash_engine'), s('roll_hose', { game: 'hose', name: 'Roll the Spare Hose' })] }; } };
    const bunk = { id: 'bunk', filler: 1, make: () => ({ title: 'Get your head down', steps: [s('bunk', { pose: 1, onDone: () => { try { G.needs.add('energy', 12); } catch (e) { /* optional */ } } })] }) };
    return [
      { id: 'open', name: 'Evening chores', share: .14, say: 'Jo: "Bored is good. Bored means the town is fine. Be bored usefully. Check the air bottles."', must: [
        one('bottles', 'check_gear', 'gauges', 'The air bottles'), one('hose', 'roll_hose', 'hose', 'A hose wants rolling')] },
      { id: 'build', name: 'Supper and drills', share: .2, say: 'Dutch: "Chili is on at six. If the bell goes, it is the cats. The cats know."', stream: [
        one('drill', 'drill', 'turnout', 'Turnout drill: Tully has a stopwatch', { every: [55, 75], first: 6 }, { data: { drill: 1 } }), one('chili', 'cook', 'chili', 'Kitchen duty: you stir', { tier: 2, every: [300, 300], first: 16, limit: 1 }),
        one('card', 'kit_check', 'kit', 'Jo deals you a dispatch card', { tier: 3, every: [60, 80], first: 30 }), { id: 'wash', every: [70, 90], first: 40, make: () => ({ title: 'Engine 2 shows every fingerprint', steps: [s('wash_engine'), s('check_gear', { game: 'gauges', name: 'Bottles Back on the Engine' })] }) }, bay] },
      { id: 'rush', name: 'THE BELL', share: .22, say: 'Jo: "You go in as though it were the big one. Every time. Then you are allowed to be relieved."', stream: [
        bell('bell', { every: [300, 300], first: 8, limit: 1 }), one('repack', 'roll_hose', 'hose', 'Repack the hose from the call', { every: [300, 300], first: 50, limit: 1 }), bay] },
      { id: 'lull', name: 'The small hours', share: .26, say: 'Jo: "I have had this tea since nine. It has been hot twice. Get your head down."', stream: [
        bell('bell2', { tier: 2, every: [300, 300], first: 55, limit: 1 }), one('night', 'check_gear', 'gauges', 'One o\'clock: walk the bay', { every: [80, 100], first: 25 }), bunk] },
      { id: 'close', name: 'End of watch', share: .18, say: 'Tully: "Fifty-one on the turnout. It is on the board. I am just saying where the board is."', must: [
        one('gear', 'drill', 'turnout', 'Lay your gear out for the next watch', null, { name: 'One Last Turnout, for the Board', data: { drill: 1 } }), t >= 3 ? one('log', 'write_log', 'log', 'Write up the watch') : one('last', 'roll_hose', 'hose', 'The last roll of the night')], stream: [bay] }];
  },
  goals: [
    { id: 'bell', text: 'The bell answered properly: 2 stars or better', bonus: 6, test: q => q.count('call') > 0 && q.min('call') >= .55 },
    { id: 'bottles', text: 'Every low bottle found', bonus: 3, test: q => q.count('gauges') > 0 && q.avg('gauges') >= .85 },
    { id: 'tully', text: 'A turnout Tully cannot beat (3 stars)', bonus: 4, test: q => q.best('turnout') >= .85 },
    { id: 'roll', text: 'Every hose rolled tight', bonus: 3, test: q => q.count('hose') > 0 && q.min('hose') >= .7 },
    { id: 'lists', text: 'Evening chores and end of watch both done', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'chili', tier: 2, text: 'Nothing catches on kitchen duty', bonus: 4, test: q => q.count('chili') > 0 && q.min('chili') >= .95 },
    { id: 'log', tier: 3, text: 'A log Jo can read: first try, in order', bonus: 4, test: q => q.count('log') > 0 && q.min('log') >= .95 }],
  pace: 2,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  gauges: ["Jo: \"Every bottle checked right. That is what keeps us breathing.\"", "Jo: \"Read the needle, not the label. Again tomorrow.\""],
  hose: ["Dutch: \"Flat and tight. That will run out clean.\"", "Dutch: \"That roll will kink. Slower, flatter.\""],
  turnout: ["Dutch: \"Dressed and on the truck. Good time.\"", "Dutch: \"The truck does not wait for boots.\""],
  spray: ["Out, at the base, with water to spare.", "Jo: \"Aim at the base. You watered the smoke.\""],
  cat: ["The cat came down on its own terms, into your arms.", "The cat has gone higher. Tully fetches the long ladder."],
  chili: ["Tully: \"That is a pot the watch will remember.\"", "Tully: \"We will eat it. We have eaten worse.\""],
  kit: ["Jo: \"Right kit, first time. Roll.\"", "Jo: \"Wrong kit costs minutes. Read the card.\""],
  log: ["Dutch: \"In order, and legible. A rare log.\"", "Dutch: \"That is not how it happened. The log has to be true.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
