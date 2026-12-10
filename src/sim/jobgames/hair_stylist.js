// jobgames/hair_stylist.js — HAIR STYLIST at Otis & Sons Barbershop, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, round 2.
//
// DESIGN. The fantasy: a barbershop that has been one room since 1978, where "a barber listens; the cutting is so that they will sit still". You start with the broom.
// The core loop of the shop assistant is looking after the people Pops and Renee cut: get the water warm, not hot, and lather every part of the head (SHAMPOO), hold the
// hand mirror just where the customer can see the back (MIRROR), ring it up on the 1978 till by adding the board prices yourself (TILL), and SWEEP in long strokes,
// toward the door, because hair wants to leave. The day has a shape: opening the shop, the morning regulars, the lunch hour with the bench full, Mr. Sethi's hour
// (a trim he does not need, and a chess argument), and closing. Tier 2 (Junior stylist) gives you a chair: the CONSULT, where what they say, what their fingers show and
// the photo in their wallet are three different haircuts and you must pick the true one, and the CUT, one steady pass of the clippers along the guide with the right
// guard, flicking out, not in. Tier 3 (Stylist) adds COLOR (mix parts from three tubes until the bowl matches the swatch) and the BENCH: you decide who sits in whose
// chair, Pops's, Renee's or your own. The set piece people remember: a full consult, cut and reveal in the mirror on your oldest friend, who said "don't go mad".
import { K } from '../_jobkit.js';
import { quicker } from './_station_agent_kit.js';
import { base as base0, NO, tap, mid, sweep, bigFace } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Pops: "Take your time. But not all of his."' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, GOOD, BAD, GOLD } = K, T = K.text;
const LITE = '#bfe8b0', PINK = '#f3b0a8', DIM = '#6b5a3a', STEEL = '#b9c2cc', TILE = '#e8dcc0', TILE2 = '#d8c9a8', HAIRS = ['#2a2733', '#5a3a22', '#8a5a2b', '#c9962f', '#b8452f', '#8a8f99'];
const mixc = (cols, w) => { const tot = w.reduce((a, b) => a + b, 0) || 1, out = [0, 0, 0]; cols.forEach((h, i) => [1, 3, 5].forEach((p, k) => { out[k] += parseInt(h.substr(p, 2), 16) * w[i] / tot; })); return out; };
const hex = rgb => '#' + rgb.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');

/* ---------- 1. sweep: long strokes, toward the door ---------- */
function gSweep(E) {
  const n = 5 + Math.round(E.d * 3), g = base(E, 14 + n * 3.5), cl = Array.from({ length: n }, () => ({ x: K.rnd(18, 126), y: K.rnd(22, 92), col: K.pick(HAIRS), on: 1 })), DOOR = 156; let last = null, strokes = 0, gone = 0, pos = null;
  const push = (x, y) => { if (g.busy()) return; pos = [x, y]; if (last) { const dx = x - last[0], dy = y - last[1], L = Math.hypot(dx, dy) || 1; sweep(last[0], last[1], x, y, (sx, sy, l) => { for (const c of cl) if (c.on && Math.hypot(sx - c.x, sy - c.y) <= 10) { c.x += dx / L * l; c.y = K.clamp(c.y + dy / L * l, 14, 98); if (c.x >= DOOR) { c.on = 0; gone++; g.good(DOOR + 8, c.y); E.prog(gone, n); } if (c.x < 6) c.x = 6; } }); } last = [x, y];
    if (gone >= n) { E.cap(strokes <= n ? 'Pops: "Long strokes. Hair wants to leave. You let it."' : 'Swept. The broom has waited forty years for worse.'); g.finish(g.mark(K.clamp(1 - Math.max(0, strokes - n - 1) * .05, .6, 1), 5 + n * 2), .7); } };
  g.timeup = () => g.finish(gone / n * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { last = null; strokes++; push(x, y); }; g.move = push; g.up = () => { last = null; pos = null; };
  g.draw = c => { for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) R(c, x * 16, y * 16, 16, 16, (x + y) % 2 ? TILE : TILE2); R(c, DOOR, 0, 24, E.H, '#8a5a2b'); R(c, DOOR, 0, 2, E.H, INK); T(c, 'D', DOOR + 12, 30, '#fff4dc', { align: 'c', s: 2 }); T(c, 'O', DOOR + 12, 46, '#fff4dc', { align: 'c', s: 2 }); T(c, 'O', DOOR + 12, 62, '#fff4dc', { align: 'c', s: 2 }); T(c, 'R', DOOR + 12, 78, '#fff4dc', { align: 'c', s: 2 });
    for (const q of cl) if (q.on) { disc(c, q.x, q.y, 4, q.col); R(c, q.x - 6, q.y - 1, 3, 1, q.col); R(c, q.x + 3, q.y + 2, 4, 1, q.col); R(c, q.x - 1, q.y - 6, 1, 3, q.col); }
    if (pos) { line(c, pos[0] - 14, pos[1] - 18, pos[0], pos[1] - 4, '#c9962f', 2); box(c, pos[0] - 3, pos[1] - 9, 7, 18, '#b8742a'); for (let k = 0; k < 5; k++) R(c, pos[0] + 4, pos[1] - 8 + k * 4, 3, 2, '#e8c078'); } T(c, 'SWEEP TOWARD THE DOOR', 4, 4, INK, { bg: '#fff4dc' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const q = cl.find(o => o.on); return q ? { type: 'drag', x: Math.max(3, q.x - 7), y: q.y, tx: 172, ty: q.y, ready: true } : NO; };
  E.prog(0, n); return g;
}

/* ---------- 2. shampoo: warm, not hot. Then lather every part ---------- */
function gShampoo(E) {
  const g = base(E, 32), lo = .5, hi = .68 - .04 * E.d, zones = [], v = K.pick([[1, 3], [4, 1], [0, 2], [3, 0], [1, 4], [4, 2], [2, 0], [0, 3]]).slice(), hair = K.pick(HAIRS), BT = [[112, 58, 15, 16], [128, 58, 15, 16], [146, 58, 15, 16], [162, 58, 15, 16]];
  for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) zones.push({ x: 40 + q * 18, y: 44 + r * 20, need: 18 + 14 * E.d, got: 0 }); let temp = .5, last = null, ouch = 0, pos = null, said = '';
  const mix = () => (v[0] + v[1] ? v[0] / (v[0] + v[1]) : -1), inb = () => temp >= lo && temp <= hi && mix() >= 0;
  g.timeup = () => g.finish(zones.filter(z => z.got >= z.need).length / 6 * .5);
  g.update = dt => { if (g.tick(dt)) return; const m = mix(); if (m >= 0) temp += (m - temp) * Math.min(1, 1.6 * dt); };
  const rub = (x, y) => { if (g.busy() || x > 106) return; pos = [x, y]; if (last) sweep(last[0], last[1], x, y, (sx, sy, l) => { for (const z of zones) if (z.got < z.need && Math.hypot(sx - z.x, sy - z.y) <= 10) { if (!inb()) { ouch += l / 60; said = mix() < 0 ? 'NO WATER!' : temp > hi ? 'TOO HOT!' : 'COLD!'; g.fl = .15; g.flc = BAD; } else { z.got += l; said = ''; if (z.got >= z.need) g.good(z.x, z.y); } } }); last = [x, y];
    if (zones.every(z => z.got >= z.need)) { const a = K.clamp(1 - Math.min(.6, ouch * .25), 0, 1); E.cap(a > .85 ? 'Deacon Mills: "A man ought to be warm before he is improved."' : 'Clean. He flinched twice. He will mention it to Pops.'); g.finish(g.mark(a, 15), .8); } };
  g.down = (x, y) => { if (g.busy()) return; const i = BT.findIndex(r => K.hit(r, x, y, 1)); if (i >= 0) { const k = i < 2 ? 0 : 1; v[k] = K.clamp(v[k] + (i % 2 ? 1 : -1), 0, 4); E.beat(.5); return; } last = null; rub(x, y); };
  g.move = rub; g.up = () => { last = null; pos = null; };
  g.draw = c => { box(c, 6, 14, 98, 84, STEEL); R(c, 10, 18, 90, 76, '#dff1f7'); disc(c, 58, 54, 31, INK); disc(c, 58, 54, 30, hair); R(c, 44, 82, 28, 14, '#e9b98f'); R(c, 56, 6, 5, 14, STEEL); if (mix() >= 0) for (let k = 0; k < 3; k++) R(c, 57 + k, 20 + ((g.t * 40 + k * 5) % 14), 1, 3, temp > hi ? '#f3b0a8' : '#9fd0ea');
    for (const z of zones) { const f = K.clamp(z.got / z.need, 0, 1); if (f >= 1) { disc(c, z.x, z.y, 8, '#ffffff'); disc(c, z.x - 3, z.y - 3, 3, '#eef6fa'); } else { ring(c, z.x, z.y, 7, '#ffffff88'); if (f > 0) disc(c, z.x, z.y, Math.round(f * 6), '#ffffffaa'); } }
    if (pos) { disc(c, pos[0], pos[1], 4, '#e9b98f'); } T(c, said, 58, 6, BAD, { align: 'c', bg: '#ffffff' });
    T(c, 'WATER', 144, 4, INK, { align: 'c' }); box(c, 112, 12, 64, 12, '#ffffff'); R(c, 113 + lo * 62, 13, (hi - lo) * 62, 10, GOOD); R(c, 113 + K.clamp(temp, 0, 1) * 60, 12, 3, 12, INK); T(c, 'COLD', 112, 27, '#4f7df0'); T(c, 'HOT', 176, 27, BAD, { align: 'r' }); T(c, inb() ? 'WARM. LATHER NOW.' : 'SET THE TAPS', 144, 36, inb() ? GOOD : DIM, { align: 'c' });
    T(c, 'HOT ' + v[0], 127, 50, BAD, { align: 'c' }); T(c, 'COLD ' + v[1], 161, 50, '#4f7df0', { align: 'c' }); BT.forEach((r, i) => K.btn(c, r, i % 2 ? '+' : '-', { col: i < 2 ? '#ffd0c8' : '#cfe0ff' })); T(c, 'RUB EACH RING', 144, 84, DIM, { align: 'c' }); T(c, 'TILL IT FOAMS', 144, 91, DIM, { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; if (v[0] !== 3) return mid(BT[v[0] < 3 ? 1 : 0]); if (v[1] !== 2) return mid(BT[v[1] < 2 ? 3 : 2]); if (temp < lo + .03 || temp > hi - .03) return NO; const z = zones.find(q => q.got < q.need); if (!z) return NO; const a = [z.x - 8, z.y], b = [z.x + 8, z.y]; return { type: 'drag', x: a[0], y: a[1], tx: b[0], ty: b[1], via: [b, a, b, a, b, a], ready: true }; };
  return g;
}

/* ---------- 3. mirror: hold it where they can see the back ---------- */
const VIEWS = ['THE BACK', 'THE LEFT SIDE', 'THE RIGHT SIDE', 'THE NECKLINE', 'BEHIND THE EAR', 'THE CROWN', 'THE SIDEBURN', 'THE WHOLE THING'];
function gMirror(E, ctx) {
  const n = 2 + (E.d > .4 ? 1 : 0), g = base(E, 10 + n * 7), tol = 6 - 2 * E.d, need = .7, views = K.sample(VIEWS, n), who = (ctx.data && ctx.data.who) || K.irnd(1, 4000), hair = K.pick(HAIRS); let i = 0, tg = null, pos = [140, 80], hold = 0, wait = 0, grab = false;
  const mk = () => { do { tg = [K.rnd(104, 160), K.rnd(26, 84)]; } while (Math.hypot(tg[0] - pos[0], tg[1] - pos[1]) < 26); hold = 0; }; mk();
  g.timeup = () => g.finish(i / n * .5);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { i++; E.prog(i, n); if (i >= n) { i = n - 1; E.cap('He turns his head left, then right. "That will do very nicely."'); g.finish(g.mark(1, n * 4.5), .6); } else mk(); } return; }
    if (Math.hypot(pos[0] - tg[0], pos[1] - tg[1]) <= tol) { hold += dt; if (hold >= need) { g.good(pos[0], pos[1]); wait = .7; } } else hold = 0; };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; grab = true; pos = [K.clamp(x, 96, 168), K.clamp(y, 18, 92)]; }; g.move = (x, y) => { if (grab && wait <= 0) pos = [K.clamp(x, 96, 168), K.clamp(y, 18, 92)]; }; g.up = () => { grab = false; };
  g.draw = c => { R(c, 0, 0, E.W, E.H, '#d8c9a8'); box(c, 8, 8, 78, 60, '#bfe3f2'); R(c, 10, 10, 74, 3, '#ffffff'); bigFace(c, 29, 16, who, wait > 0 ? 1 : 0, 3); box(c, 20, 72, 56, 30, '#8a2f22'); disc(c, 48, 66, 17, INK); disc(c, 48, 66, 16, hair); R(c, 40, 80, 16, 8, '#e9b98f');
    const d = Math.hypot(pos[0] - tg[0], pos[1] - tg[1]), near = K.clamp(1 - d / 50, 0, 1); R(c, pos[0] - 2, pos[1] + 14, 5, 14, '#8a5a2b'); disc(c, pos[0], pos[1], 17, INK); disc(c, pos[0], pos[1], 15, '#cfe3ef');
    c.save(); c.beginPath(); c.arc(pos[0], pos[1], 15, 0, 6.3); c.clip(); const ox = pos[0] + (tg[0] - pos[0]) * 1.4, oy = pos[1] + (tg[1] - pos[1]) * 1.4; disc(c, ox, oy - 4, 22, hair); R(c, ox - 9, oy + 6, 18, 20, '#e9b98f'); R(c, ox - 9, oy + 6, 18, 1, INK); R(c, ox - 1, oy + 4, 3, 3, GOLD); c.restore();
    ring(c, pos[0], pos[1], 15, d <= tol ? GOOD : near > .6 ? GOLD : STEEL); R(c, pos[0] - 3, pos[1], 7, 1, '#ffffff88'); R(c, pos[0], pos[1] - 3, 1, 7, '#ffffff88'); if (hold > 0) K.bar(c, pos[0] - 14, pos[1] - 22, 28, hold / need, GOOD);
    T(c, 'SHOW ME ' + views[i], 4, 2, INK, { bg: '#fff4dc' }); T(c, d <= tol ? 'HOLD IT THERE' : near > .6 ? 'NEARLY...' : 'MOVE THE MIRROR', 132, 100, d <= tol ? GOOD : DIM, { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy() || wait > 0) return NO; if (Math.hypot(pos[0] - tg[0], pos[1] - tg[1]) <= tol * .6) return NO; return { type: 'drag', x: pos[0], y: pos[1], tx: tg[0], ty: tg[1], ready: true }; };
  E.prog(0, n); return g;
}

/* ---------- 4. till: the board has the prices. The till is from 1978 and does not add ---------- */
const BOARD = [['CUT', 18], ['TRIM', 12], ['HOT TOWEL', 6], ['SHAVE', 14], ['SHAMPOO', 8], ['BEARD', 10], ['KID\'S CUT', 11], ['LINE UP', 9], ['COLOR', 23], ['TONIC', 4]];
function gTill(E) {
  const n = E.d > .5 ? 2 : 1, g = base(E, 14 + n * 14), tk = i => [3 + i * 29, 40, 27, 15], ok = i => [3 + (i % 5) * 29, 58 + Math.floor(i / 5) * 17, 27, 15], RING = [150, 58, 27, 32]; let r = 0, bill, sum, tens = -1, ones = -1, wait = 0, tot = 0, res = '';
  const mk = () => { bill = K.sample(BOARD, 2 + (E.d > .3 ? 1 : 0)); sum = bill.reduce((a, b) => a + b[1], 0); tens = -1; ones = -1; res = ''; }; mk();
  g.timeup = () => g.finish(tot / n * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { r++; E.prog(r, n); if (r >= n) { r = n - 1; E.cap(tot / n > .85 ? 'The till rings. It has rung like that since 1978.' : 'Pops counts it again on his fingers. He is not unkind about it.'); g.finish(g.mark(tot / n, n * 9), .5); } else mk(); } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; for (let i = 0; i < 6; i++) if (K.hit(tk(i), x, y)) { tens = i; E.beat(.5); return; } for (let i = 0; i < 10; i++) if (K.hit(ok(i), x, y)) { ones = i; E.beat(.5); return; }
    if (K.hit(RING, x, y, 1)) { if (tens < 0 || ones < 0) { E.cap('Press a tens key and a ones key first.'); return; } const good = tens * 10 + ones === sum; tot += good ? 1 : .15; res = good ? 'DING!' : 'IT WAS $' + sum; if (good) g.good(160, 20); else g.bad(160, 20); wait = good ? .7 : 1.4; } };
  g.draw = c => { K.card(c, 3, 3, 96, 33); T(c, 'THE BOARD', 6, 6, DIM); bill.forEach((b, i) => { T(c, b[0], 6, 13 + i * 7, INK); T(c, '$' + b[1], 94, 13 + i * 7, INK, { align: 'r' }); });
    box(c, 104, 3, 73, 33, '#3b3a44'); box(c, 108, 8, 65, 16, '#1c2a1c'); T(c, '$' + (tens < 0 ? '-' : tens) + (ones < 0 ? '-' : ones), 140, 11, '#9fe08a', { align: 'c', s: 2 }); T(c, res, 140, 27, res[0] === 'D' ? GOLD : '#ffb0a8', { align: 'c' });
    for (let i = 0; i < 6; i++) K.btn(c, tk(i), i * 10 + '', { on: tens === i, col: '#ffe680' }); for (let i = 0; i < 10; i++) K.btn(c, ok(i), i + '', { on: ones === i }); K.btn(c, RING, 'RING', { col: LITE }); T(c, 'ADD IT UP. KEY IT IN. RING.', 4, 94, DIM); g.fx(c); };
  g.want = () => { if (g.busy() || wait > 0) return NO; const t = Math.floor(sum / 10), o = sum % 10; return tens !== t ? mid(tk(t)) : ones !== o ? mid(ok(o)) : mid(RING); };
  E.prog(0, n); return g;
}

/* ---------- 5. consult (tier 2): what they say, what their fingers show, what the photo says ---------- */
const SAYS = ['JUST A LITTLE OFF.', 'TAKE IT ALL OFF. WELL. NOT ALL.', 'SAME AS ALWAYS.', 'DO WHAT YOU WANT.', 'SOMETHING NEW. BUT NOT DIFFERENT.', 'SHORT. LONGER THAN SHORT.', 'DON\'T GO MAD.', 'A SIXTEENTH OF AN INCH.', 'LIKE THE FOOTBALLER. YOU KNOW.', 'WHATEVER IS QUICK.'];
const TALKS = ['ASKS ABOUT THE CHESS', 'LEANS IN, GRINNING', 'SAYS: "SO. DID YOU HEAR?"', 'PUTS THE PHONE AWAY'], QUIETS = ['OPENS A NEWSPAPER', 'CLOSES HIS EYES', 'PUTS HEADPHONES IN', 'A LONG, TIRED SIGH'], STY = ['FLAT TOP', 'SIDE PART', 'CURLS'];
function hairSil(c, st, x, y, col) { disc(c, x, y + 4, 8, '#e9b98f'); if (st === 0) { R(c, x - 9, y - 8, 18, 8, col); R(c, x - 9, y - 2, 3, 6, col); R(c, x + 6, y - 2, 3, 6, col); } else if (st === 1) { disc(c, x - 1, y - 2, 9, col); R(c, x + 2, y - 10, 1, 8, '#e9b98f'); R(c, x - 6, y + 2, 14, 8, '#e9b98f'); } else { for (const p of [[-7, -3], [-3, -7], [3, -7], [7, -3], [0, -4], [-8, 2], [8, 2]]) disc(c, x + p[0], y + p[1], 4, col); } }
function gConsult(E, ctx) {
  const g = base(E, 30), who = (ctx.data && ctx.data.who) || K.irnd(1, 4000), ans = [K.irnd(0, 2), K.irnd(0, 2), K.irnd(0, 1)], said = (ctx.data && ctx.data.say) || K.pick(SAYS), cue = ans[2] ? K.pick(QUIETS) : K.pick(TALKS), hair = K.pick(HAIRS), year = K.irnd(1979, 2004);
  const rows = [['LENGTH', ['A TRIM', 'SHORT', 'VERY SHORT']], ['STYLE', STY], ['CHAIR', ['TALK', 'QUIET']]], pick = [-1, -1, -1], br = (r, i) => { const w = rows[r][1].length === 2 ? 70 : 46; return [34 + i * (w + 2), 84 + r * 22, w, 18]; }; let nOk = 0, mood = 0;
  g.timeup = () => g.finish(nOk / 3 * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; for (let r = 0; r < 3; r++) if (pick[r] < 0) for (let i = 0; i < rows[r][1].length; i++) if (K.hit(br(r, i), x, y, 1)) { pick[r] = i; const ok = i === ans[r]; if (ok) { nOk++; g.good(x, y); } else { g.bad(x, y); mood = -1; }
      if (pick.every(p => p >= 0)) { if (nOk === 3) mood = 1; E.cap(nOk === 3 ? 'Pops: "You cut the second one. The one from when he was happiest."' : pick[0] !== ans[0] ? 'Renee: "Nobody knows what a little off means. Watch the fingers."' : pick[1] !== ans[1] ? 'Pops: "Ask how they wore it when they were happiest."' : 'Renee: "He wanted quiet. You gave him the weather."'); g.finish(g.mark(nOk / 3, 12), 1.1); } return; } };
  g.draw = c => { bigFace(c, 5, 5, who, mood, 2); K.bubble(c, 34, 4, 142, K.wrap(said, 34), { tail: false });
    K.card(c, 3, 34, 56, 44); T(c, 'FINGERS', 31, 37, DIM, { align: 'c' }); const gap = [3, 8, 14][ans[0]]; R(c, 12, 58 - gap / 2 - 5, 34, 5, INK); R(c, 13, 58 - gap / 2 - 4, 32, 3, '#e9b98f'); R(c, 12, 58 + gap / 2, 34, 5, INK); R(c, 13, 58 + gap / 2 + 1, 32, 3, '#e9b98f'); R(c, 50, 58 - gap / 2, 1, gap, BAD); T(c, 'THIS MUCH OFF', 31, 71, DIM, { align: 'c' });
    K.card(c, 62, 34, 56, 44); T(c, 'IN HIS WALLET', 90, 37, DIM, { align: 'c' }); box(c, 76, 44, 28, 26, '#f4efe6'); hairSil(c, ans[1], 90, 56, hair); T(c, year, 90, 71, DIM, { align: 'c' });
    K.card(c, 121, 34, 56, 44); T(c, 'AND THEN HE', 149, 37, DIM, { align: 'c' }); K.wrap(cue, 13).forEach((l, i) => T(c, l, 149, 48 + i * 7, INK, { align: 'c' }));
    rows.forEach((rw, r) => { T(c, rw[0], 4, 84 + r * 22 + 6, INK); rw[1].forEach((lab, i) => { const a = pick[r]; K.btn(c, br(r, i), lab, { on: a === i && i === ans[r], col: a >= 0 && i === ans[r] ? LITE : a === i ? PINK : undefined, dim: a >= 0 && a !== i && i !== ans[r] }); }); }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const r = pick.findIndex(p => p < 0); return r < 0 ? NO : mid(br(r, ans[r])); };
  return g;
}

/* ---------- 6. cut (tier 2): the right guard, then one steady pass along the guide ---------- */
const LINES = [['THE NECKLINE', [[50, 80], [62, 86], [76, 88], [90, 86], [102, 80], [110, 72]]], ['ROUND THE EAR', [[96, 42], [106, 48], [110, 60], [106, 72], [96, 78], [88, 86]]], ['THE FADE', [[44, 62], [56, 70], [70, 74], [84, 74], [98, 70], [110, 60], [118, 52]]], ['THE FRINGE', [[48, 44], [58, 36], [70, 32], [84, 32], [96, 36], [106, 44], [112, 36]]],
  ['THE SIDEBURN', [[98, 40], [100, 52], [100, 64], [98, 76], [104, 82]]], ['THE TAPER', [[46, 54], [54, 66], [66, 76], [80, 80], [94, 78], [104, 70], [112, 74]]], ['THE PART', [[52, 30], [64, 34], [76, 40], [88, 48], [98, 58], [104, 66]]], ['THE CROWN', [[60, 30], [74, 26], [88, 28], [100, 36], [106, 48], [114, 44]]]];
function gCut(E, ctx) {
  const g = base(E, 26), L = K.pick(LINES), pts = L[1], n = pts.length, want = ['A TRIM', 'SHORT', 'VERY SHORT'], len = K.irnd(0, 2), guard = 3 - len, hair = (ctx.data && ctx.data.hair) || K.pick(HAIRS), gb = i => [136, 28 + i * 20, 40, 17], trail = [], hitR = 9;
  let gp = -1, gOk = false, next = 0, dist = 0, last = null, ideal = 0, gErr = 0; for (let i = 1; i < n; i++) ideal += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const end = () => { const tr = next / n * (1 - .4 * K.clamp((dist / ideal - 1.4) / 1.2, 0, 1)), a = K.clamp(tr * .8 + (gOk ? .2 : 0) - gErr * .1, 0, 1); E.cap(a > .85 ? 'Renee: "Good line. Whose is that? Yours. Hm."' : !gOk ? 'Renee: "Wrong guard. It will grow. Say NOW, not oops."' : 'Renee: "Flick out. Not in. Listen for the sound."'); g.finish(g.mark(a, 10), 1); };
  const chk = (x, y) => { if (next < n && Math.hypot(x - pts[next][0], y - pts[next][1]) <= hitR) { next++; K.spark(g.parts, x, y, hair, 5); E.beat(1); } };
  const feed = (x, y) => { if (g.busy() || gp < 0 || x > 132) return; if (last) sweep(last[0], last[1], x, y, (sx, sy, l) => { dist += l; chk(sx, sy); }); else chk(x, y); last = [x, y]; trail.push([x, y]); if (next >= n || dist > ideal * 2.6) end(); };
  g.timeup = () => g.finish(next / n * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = [0, 1, 2].find(k => K.hit(gb(k), x, y, 1)); if (i !== undefined) { if (next > 0) return; gp = i; gOk = i + 1 === guard; if (!gOk) { gErr++; g.bad(x, y); } else g.good(x, y); return; } if (gp < 0) { E.cap('Pick the guard first.'); return; } last = null; trail.push(null); feed(x, y); };
  g.move = feed; g.up = () => { last = null; };
  g.draw = c => { R(c, 0, 0, 132, E.H, '#cfe3ef'); disc(c, 78, 56, 41, INK); disc(c, 78, 56, 40, hair); R(c, 96, 78, 30, 26, '#e9b98f'); disc(c, 104, 60, 8, '#e9b98f'); R(c, 60, 92, 44, 14, '#ffffff');
    c.globalAlpha = .9; for (let i = 1; i < n; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < l; s += 4) R(c, a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l, 2, 2, i < next ? '#ffffff' : GOLD); } c.globalAlpha = 1;
    for (let i = 1; i < trail.length; i++) if (trail[i] && trail[i - 1]) line(c, trail[i - 1][0], trail[i - 1][1], trail[i][0], trail[i][1], '#e9b98f', 3); if (next < n && gp >= 0 && !g.busy()) ring(c, pts[next][0], pts[next][1], 5 + Math.sin(g.t * 8), '#ffffff');
    if (last) { box(c, last[0] - 4, last[1] - 14, 9, 14, '#3b3a44'); R(c, last[0] - 4, last[1] - 1, 9, 2, STEEL); } T(c, L[0], 4, 4, INK, { bg: '#fff4dc' }); T(c, 'WANTS: ' + want[len], 4, 98, INK, { bg: '#fff4dc' });
    T(c, 'GUARD', 156, 4, INK, { align: 'c' }); T(c, 'TRIM 3', 156, 11, DIM, { align: 'c' }); T(c, 'V.SHORT 1', 156, 18, DIM, { align: 'c' }); [0, 1, 2].forEach(i => K.btn(c, gb(i), 'NO. ' + (i + 1), { on: gp === i && gOk, col: gp === i && !gOk ? PINK : undefined, dim: next > 0 && gp !== i })); T(c, gp < 0 ? 'PICK ONE' : 'ONE PASS', 156, 92, gp < 0 ? BAD : DIM, { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; if (gp !== guard - 1 && next === 0) return mid(gb(guard - 1)); if (next >= n) return NO; const a = next === 0 ? pts[0] : pts[next - 1], b = pts[n - 1]; return { type: 'drag', x: a[0], y: a[1], tx: b[0], ty: b[1], via: pts.slice(next, n - 1), ready: true }; };
  return g;
}

/* ---------- 7. color (tier 3): parts from three tubes until the bowl matches the swatch ---------- */
const TUBES = [['BROWN', '#6b3f22'], ['RED', '#b8342a'], ['GOLD', '#e8b93a'], ['BLACK', '#1c1a22'], ['ASH', '#b9b2a2'], ['COPPER', '#d9702e'], ['PLUM', '#7a3b6a'], ['HONEY', '#d9a05b']], WANTS = ['"LIKE MY SISTER\'S. BUT MINE."', '"WHAT I HAD AT TWENTY."', '"COVER THE GRAY. NOT ALL OF IT."', '"WARMER. NOT ORANGE."', '"THE ONE ON THE LOOKBOOK COVER."', '"SOMETHING KIT WOULD NOTICE."', '"AUTUMN. BUT EXPENSIVE."', '"DARKER. I HAVE A FUNERAL."'];
function gColor(E) {
  const g = base(E, 40), tubes = K.sample(TUBES, 3), MAXP = 8, APPLY = [118, 86, 58, 14], DUMP = [118, 68, 58, 14], tb = i => [6 + i * 36, 62, 32, 38], cols = tubes.map(t => t[1]); let tg; do { tg = [K.irnd(0, 3), K.irnd(0, 2), K.irnd(0, 2)]; } while (tg.filter(v => v > 0).length < 2 || tg.reduce((a, b) => a + b, 0) > 3 + Math.round(E.d * 2));
  const cur = [0, 0, 0], tc = mixc(cols, tg), ask = K.pick(WANTS), sumc = () => cur.reduce((a, b) => a + b, 0), dist = () => { if (!sumc()) return 999; const m = mixc(cols, cur); return Math.hypot(m[0] - tc[0], m[1] - tc[1], m[2] - tc[2]); }; let dumps = 0;
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = [0, 1, 2].find(k => K.hit(tb(k), x, y)); if (i !== undefined) { if (sumc() >= MAXP) { E.cap('The bowl is full. Tip it out and start again.'); return; } cur[i]++; E.beat(.5); K.spark(g.parts, 146, 40, cols[i], 4); return; }
    if (K.hit(DUMP, x, y, 1)) { cur.fill(0); dumps++; return; } if (K.hit(APPLY, x, y, 1) && sumc()) { const d = dist(), a = K.clamp((d <= 9 ? 1 : d <= 22 ? .7 : d <= 45 ? .4 : .15) - dumps * .05, 0, 1); if (a >= .9) g.good(146, 40); else g.bad(146, 40);
      E.cap(a >= .9 ? 'She looks in the mirror for a long time. Then she tips in cash.' : d <= 22 ? 'Close. In daylight she will know. She is kind about it.' : 'Renee: "That is a different person\'s hair. Mix it again tomorrow."'); g.finish(g.mark(a, 16), 1.2); } };
  g.draw = c => { T(c, ask, 4, 3, INK); T(c, 'WANTED', 28, 13, DIM, { align: 'c' }); box(c, 8, 20, 40, 34, hex(tc)); for (let k = 0; k < 5; k++) R(c, 12 + k * 7, 22, 2, 30, '#ffffff22');
    T(c, 'BOWL ' + sumc() + '/' + MAXP, 146, 13, DIM, { align: 'c' }); disc(c, 146, 40, 22, INK); disc(c, 146, 40, 21, '#ffffff'); disc(c, 146, 40, 17, sumc() ? hex(mixc(cols, cur)) : '#f3e8cf');
    T(c, 'STRAND', 84, 13, DIM, { align: 'c' }); box(c, 66, 20, 36, 34, '#fff4dc'); R(c, 70, 24, 12, 26, hex(tc)); R(c, 86, 24, 12, 26, sumc() ? hex(mixc(cols, cur)) : '#f3e8cf');
    tubes.forEach((t, i) => { const r = tb(i); R(c, r[0] + 11, r[1], 10, 5, INK); box(c, r[0] + 4, r[1] + 4, 24, 24, t[1]); R(c, r[0] + 6, r[1] + 6, 3, 20, '#ffffff44'); T(c, t[0], r[0] + 16, r[1] + 30, INK, { align: 'c' }); if (cur[i]) T(c, 'X' + cur[i], r[0] + 16, r[1] + 13, '#ffffff', { align: 'c', bg: INK }); });
    K.btn(c, DUMP, 'TIP IT OUT'); K.btn(c, APPLY, 'APPLY', { col: LITE, dim: !sumc() }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; if (cur.some((v, i) => v > tg[i])) return mid(DUMP); const i = cur.findIndex((v, k) => v < tg[k]); return i < 0 ? mid(APPLY) : mid(tb(i)); };
  return g;
}

/* ---------- 8. bench (tier 3, the responsibility): who sits in whose chair ---------- */
const WAITING = [['SAME AS ALWAYS. SINCE 1987.', 0], ['I DO NOT NEED A HAIRCUT. I NEED A WITNESS.', 0], ['HOT TOWEL AND THE STRAIGHT RAZOR.', 0], ['IS CLARENCE IN? WE GO BACK.', 0], ['TELL ME THE NEWS OF THE STREET.', 0],
  ['SKIN FADE. I HAVE A TRAIN AT FOUR.', 1], ['A SHARP LINE. THE WEDDING IS TOMORROW.', 1], ['FIX WHAT THE MALL DID TO ME.', 1], ['TEN MINUTES. CAN ANYBODY?', 1], ['THE BEST CUTTER YOU HAVE.', 1],
  ['JUST A TRIM. DON\'T GO MAD.', 2], ['FIRST HAIRCUT. THE BEAR GOES FIRST.', 2], ['TIDY THE NECK. THAT IS ALL.', 2], ['WHOEVER IS FREE. I AM EASY.', 2], ['MY MOM SAYS A LITTLE OFF.', 2]];
function gBench(E) {
  const rounds = 5 + (E.d > .7 ? 1 : 0), per = 9 - 3 * E.d, g = base(E, rounds * (per + 1.2) + 3), qs = K.sample(WAITING, rounds), seeds = qs.map(() => K.irnd(1, 4000)), CH = [['POPS', 'OLD REGULARS', 'THE RAZOR', 'TALKERS'], ['RENEE', 'FADES', 'SHARP LINES', 'IN A HURRY'], ['YOUR CHAIR', 'SIMPLE TRIMS', 'KIDS', 'EASY ONES']];
  let r = -1, left = 0, wait = 0, sum = 0, res = '', flash = null; const seated = [0, 0, 0];
  const ask = () => { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.bins([], () => {}); E.cap(sum / rounds > .85 ? 'Renee, without looking up: "You read the bench right. That is most of it."' : 'Pops trades two customers with a wink. Nobody minds. He minds a little.'); g.finish(sum / rounds, .7); return; } left = per; res = ''; if (!flash) flash = E.bins(['Pops', 'Renee', 'My chair'], pick); };
  const pick = i => { if (g.busy() || wait > 0) return; const ok = i === qs[r][1]; sum += ok ? (left > per * .3 ? 1 : .85) : 0; if (flash) flash(i, ok); if (ok) { seated[i]++; g.good(30 + i * 60, 80); } else g.bad(90, 30); res = ok ? 'YES.' : 'NO: ' + CH[qs[r][1]][0]; wait = ok ? .5 : 1.2; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) ask(); return; } left -= dt; if (left <= 0) { g.bad(90, 30); res = 'HE WALKED: ' + CH[qs[r][1]][0]; wait = 1.1; } };
  g.draw = c => { bigFace(c, 5, 4, seeds[r], res[0] === 'Y' ? 1 : res ? -1 : 0, 2); K.bubble(c, 34, 3, 142, K.wrap(qs[r][0], 34), { tail: false }); T(c, res, 104, 30, res[0] === 'Y' ? GOOD : BAD, { align: 'c' }); if (wait <= 0) K.bar(c, 34, 38, 142, left / per);
    CH.forEach((ch, i) => { const x = 3 + i * 59; K.card(c, x, 46, 56, 52, i === 2 ? '#e3f0d8' : undefined); T(c, ch[0], x + 28, 49, BAD, { align: 'c' }); ch.slice(1).forEach((l, k) => T(c, l, x + 28, 58 + k * 7, INK, { align: 'c' })); for (let k = 0; k < seated[i]; k++) disc(c, x + 8 + k * 9, 88, 3, GOOD); }); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || r < 0 ? NO : { type: 'bin', i: qs[r][1], ready: true });
  ask(); return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'hair_stylist',
  tiers: [
    { name: 'Shop assistant', does: 'Sweep toward the door, shampoo warm, hold the mirror, ring the 1978 till', tease: [
      { who: 'pops', text: 'Ask how they want it. Then ask how they wore it when they were happiest. One day you will cut the second one.' }, { who: 'renee', text: 'Watch my wrist, not the clippers. Flick out. You will need it when you have a chair.' },
      { who: 'vik', text: 'When you have a chair of your own I shall bring you a trim that I do not need. It is an honor. Ask Clarence.' }, { who: 'pops', text: 'A barber listens. You are listening already. The clippers are the easy half.' }] },
    { name: 'Junior stylist', welcome: { by: "renee", text: "Junior stylist. Your own chair. You consult and you cut. Watch his fingers, not his words." }, does: 'The consultation and the cut: a chair of your own', tease: [
      { who: 'renee', text: 'Color is next. You do not learn color. You get it wrong in a bowl until you stop.' }, { who: 'pops', text: 'Somebody decides who sits where. A regular in the wrong chair is a regular you lose. That will be you, deciding.' },
      { who: 'deacon', text: 'I have sat in chair one since 1987. When you run the bench, young one, remember that.' }, { who: 'renee', text: 'She wants what her sister has. Three tubes and a bowl. Above your pay. For now.' }] },
    { name: 'Stylist', welcome: { by: "pops", text: "Stylist. You mix color and you run the bench. Read the swatch in daylight. I will show you the window." }, does: 'Mix color to the swatch, and run the bench: who sits in whose chair' }],
  tasks: [
    { id: 'mirror', name: 'Hold the Mirror', station: 'barber_chair', minutes: 2, anim: 'stand', bonus: .5 }, { id: 'consult', name: 'The Consultation', station: 'barber_chair', minutes: 3, anim: 'talk', bonus: 1, tier: 2 },
    { id: 'color', name: 'Mix the Color', station: 'barber_station', minutes: 8, anim: 'work', bonus: 1.5, tier: 3 }, { id: 'bench', name: 'Run the Bench', station: 'barber_till', minutes: 3, anim: 'talk', bonus: 1.5, tier: 3 }],
  firstDay: { by: "pops", hello: "First day. The broom is behind the door. It has been waiting. Renee shows you the basin. I show you the mirror.",
    phases: { open: "Opening. Sweep before the pole turns.", build: "Morning regulars. Shampoo, and hold the mirror for me.", rush: "The lunch hour. Every man in Old Town has remembered he has hair.", lull: "Mr. Sethi's hour. He wants a sixteenth of an inch. And a witness.", close: "Closing. Sweep toward the door. Then ring off the till." }, bye: "You swept toward the door. I did not have to say it twice. Good." },
  games: {
    sweep: { teach: { by: "pops", lines: ["Drag long strokes through the hair on the floor.", "All the way to the door, on the right.", "Short strokes leave a line. I see lines."] }, title: 'Sweep', hint: 'Drag long strokes through the hair, all the way to the door on the right.', tier: 1, make: gSweep },
    shampoo: { teach: { by: "renee", lines: ["Set HOT and COLD so the needle sits in the green.", "Then rub each ring until it foams.", "Too hot and he will tell the whole street."] }, title: 'Shampoo', hint: 'Set HOT and COLD so the needle sits in the green. Then rub each ring till it foams.', tier: 1, make: gShampoo },
    mirror: { teach: { by: "pops", lines: ["Drag the hand mirror behind his head.", "Get the gold mark in the middle of it.", "Hold it still there. Let him look."] }, title: 'Hold the Mirror', hint: 'Drag the hand mirror until the gold mark is in its middle. Hold it there.', tier: 1, make: gMirror },
    till: { teach: { by: "pops", lines: ["Add up what is on the board.", "Press a tens key, then a ones key.", "Then ring it. She is from 1978. Be firm."] }, title: 'The 1978 Till', hint: 'Add up the board. Press a tens key and a ones key. Then ring.', tier: 1, make: gTill },
    consult: { teach: { by: "renee", lines: ["Do not trust the words.", "His fingers show the length. The photo, the style.", "His manner tells you which chair. Tap all three."] }, title: 'The Consultation', hint: 'Do not trust the words. Fingers give the length, the photo the style, his manner the chair.', tier: 2, tall: true, make: gConsult },
    cut: { teach: { by: "renee", lines: ["Pick the guard for the length first.", "Then drag the clippers along the gold line.", "One pass. Do not stop halfway."] }, title: 'The Cut', hint: 'Pick the guard for the length. Then drag the clippers along the gold line in one pass.', tier: 2, make: gCut },
    color: { teach: { by: "renee", lines: ["The swatch is the color they want.", "Tap tubes to add parts until the bowl matches.", "Too much: tip it out and start again."] }, title: 'Mix the Color', hint: 'Tap tubes to add parts until the bowl matches the swatch. Then apply.', tier: 3, make: gColor },
    bench: { teach: { by: "pops", lines: ["Read what each man on the bench wants.", "Old regulars: my chair. Sharp lines: Renee.", "Simple trims are yours. Wait too long and he walks."] }, title: 'Run the Bench', hint: 'Read what each one wants. Send them to the right chair.', tier: 3, make: gBench },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier, CHAIR = { tag: 'barber_chair', mode: 'seat', anim: 'sit' };
    const cust = () => (T3 >= 2 ? { title: 'A customer for your chair', custAt: CHAIR, steps: [s('consult', { game: 'consult' }), s('the_cut', { game: 'cut' }), s('ring_up', { game: 'till', custLeave: 1 })] }
      : { title: 'A customer for Pops', custAt: CHAIR, steps: [s('shampoo', { game: 'shampoo' }), s('mirror', { name: 'Hold the Mirror for Pops', game: 'mirror' }), s('ring_up', { game: 'till', custLeave: 1 })] });
    const tk = (a, b, max) => ({ id: 'cust', every: [a, b], first: 2, max, patience: 150, make: cust });
    const floor = { id: 'floor', every: [34, 46], first: 16, max: 1, make: () => ({ title: 'Hair on the floor', steps: [s('sweep', { game: 'sweep' })] }) };
    const wash = { id: 'wash', tier: 2, every: [22, 30], first: 6, max: 1, patience: 150, make: () => ({ title: 'Renee\'s customer needs a wash', custAt: CHAIR, steps: [s('shampoo', { game: 'shampoo' }), s('mirror', { name: 'Hold the Mirror for Renee', game: 'mirror', custLeave: 1 })] }) };
    const dye = { id: 'dye', tier: 3, every: [40, 55], first: 12, max: 1, patience: 145, make: () => ({ title: 'A color, by appointment', custAt: CHAIR, steps: [s('color', { game: 'color' }), s('ring_up', { game: 'till', custLeave: 1 })] }) };
    const towels = { id: 'towels', filler: 1, make: () => ({ title: 'An empty chair', steps: [s('hot_towel', { any: 1, name: 'Fold the Towels' })] }) };
    return [
      { id: 'open', name: 'Opening the shop', share: .12, say: 'Pops: "The broom is behind the door. It has been waiting."', must: [
        { id: 'sweep', make: () => ({ title: 'Before the pole turns', steps: [s('sweep', { game: 'sweep' })] }) },
        { id: 'base', tier: 3, make: () => ({ title: 'The first color of the day', steps: [s('color', { game: 'color' })] }) }] },
      { id: 'build', name: 'Morning regulars', share: .22, say: 'Deacon Mills: "Hot towel first. A man ought to be warm before he is improved."', stream: [tk(20, 28, 1), floor, wash, towels] },
      { id: 'rush', name: 'The lunch hour', share: .26, say: 'Renee: "Bench is full. Every man in Old Town has remembered he has hair."', must: [
        { id: 'bench', tier: 3, par: true, make: () => ({ title: 'The bench is full', steps: [s('bench', { game: 'bench' })] }) },
        { id: 'kit', tier: 2, par: true, make: () => ({ title: 'Kit wants a trim. "Don\'t go mad."', custAt: CHAIR, steps: [s('consult', { game: 'consult', data: { say: 'JUST A TRIM. DON\'T GO MAD.', who: 618 } }), s('the_cut', { game: 'cut' }), s('mirror', { name: 'The Reveal', game: 'mirror', data: { who: 618 }, custLeave: 1 })] }) }], stream: [tk(13, 18, 2), floor, wash, dye] },
      { id: 'lull', name: 'Mr. Sethi\'s hour', share: .2, say: 'Mr. Sethi: "I do not need a haircut. I need a witness. And your queen is hanging, Clarence."', must: [
        { id: 'sethi', par: true, make: () => ({ title: 'Mr. Sethi: a sixteenth of an inch', custAt: CHAIR, steps: [s('mirror', { name: 'Show Him the Sixteenth', game: 'mirror' }), s('ring_up', { game: 'till', custLeave: 1 })] }) }], stream: [tk(24, 32, 1), floor, wash, dye, towels] },
      { id: 'close', name: 'Closing', share: .2, say: 'Pops: "Sweep toward the door. Then we count what the day thought of us."', must: [
        { id: 'sweep', make: () => ({ title: 'The last sweep', steps: [s('sweep', { name: 'Sweep Toward the Door', game: 'sweep' })] }) },
        { id: 'till', make: () => ({ title: 'Ring off the till', steps: [s('ring_up', { name: 'The Last Ticket', game: 'till' })] }) }], stream: [towels] }];
  },
  goals: [
    { id: 'nowait', text: 'Nobody walks off the bench', bonus: 3, test: s => s.missed === 0 && s.tasks > 0 },
    { id: 'warm', text: 'Warm, not hot: every shampoo 2 stars or better', bonus: 3, test: s => s.count('shampoo') > 0 && s.min('shampoo') >= .55 },
    { id: 'till', text: 'The till never rings wrong', bonus: 3, test: s => s.count('till') > 0 && s.min('till') >= .85 },
    { id: 'door', text: 'Long strokes: sweeping averages 3 stars', bonus: 3, test: s => s.count('sweep') > 0 && s.avg('sweep') >= .85 },
    { id: 'glass', text: 'A steady mirror every time', bonus: 3, test: s => s.count('mirror') > 0 && s.min('mirror') >= .85 },
    { id: 'listen', tier: 2, text: 'Cut the haircut they meant', bonus: 4, test: s => s.count('consult') > 0 && s.min('consult') >= .95 },
    { id: 'line', tier: 2, text: 'Every line 2 stars or better', bonus: 4, test: s => s.count('cut') > 0 && s.min('cut') >= .55 },
    { id: 'bowl', tier: 3, text: 'Color that matches the swatch', bonus: 5, test: s => s.best('color') >= .9 },
    { id: 'bench', tier: 3, text: 'Everyone in the right chair', bonus: 5, test: s => s.best('bench') >= .95 }],
  pace: 4,
};
export const order = 142;
export function init(G) { G.jobGames.register(quicker(SPEC, G, { the_cut: 5, shampoo: 2, sweep: 1, ring_up: 1, hot_towel: 1 })); }   /* real-play QA: more (and more varied) games in a shift */
