// jobgames/barista.js — BARISTA at Bean & Gone, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, round 1.
//
// DESIGN. The fantasy: you are the hands of a small good cafe, and the Duchess (a lever machine older than Tobi) only makes good coffee for people who pay attention.
// The core loop is one cup: HEAR the order and mark the cup (size, milk, shots), PULL the shot by holding the lever so the needle rides the gold band ("watch the needle,
// not the clock"), STEAM the milk by keeping the wand tip kissing a surface that rises as the foam grows and stopping in the temperature window, hand it over. Over a shift
// it gets harder the way a morning does: the opening teaches each station once with nobody waiting, the first regulars come one at a time, then "The 8:15" stacks three
// tickets with short patience and a twitchy needle, and the mid-morning lull plays differently (for-here cups, pastry boxes, Mr. Lindgren's usual from memory).
// Tier 2 (Bar) adds latte art (pour along the pattern before the milk runs out) and the hand-off (a counter of cups with slightly wrong names: serve the least patient
// first). Tier 3 (Shift lead) adds dialing in the grinder (test shots, read the seconds, find the notch) and the order sheet (stock, use per day, delivery days and the
// forecast note: decide what Bean & Gone buys). The set piece people remember: The 8:15, three cups deep, and a swan that looks like a boot.
import { K } from '../_jobkit.js';
import { quicker } from './_station_agent_kit.js';
import { base as base0, NO, tap, mid, sweep, bigFace } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Marlow: "The queue saw that. Quicker next time."' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, PAPER, GOOD, BAD, GOLD } = K, T = K.text;
const COFFEE = '#5a321c', CREMA = '#c58a4a', MILK = '#fff8ea', STEEL = '#b9c2cc', STEEL2 = '#7d8794', LITE = '#bfe8b0', PINK = '#f3b0a8';
const DRINKS = [
  { name: 'Espresso', shots: 1, milk: 0 }, { name: 'Doppio', shots: 2, milk: 0 }, { name: 'Americano', shots: 2, milk: 0 }, { name: 'Latte', shots: 1, milk: 1, foam: .3 },
  { name: 'Cappuccino', shots: 1, milk: 1, foam: .7 }, { name: 'Flat White', shots: 2, milk: 1, foam: .15 }, { name: 'Cortado', shots: 2, milk: 1, foam: .2 }, { name: 'Macchiato', shots: 1, milk: 1, foam: .55 },
  { name: 'Mocha', shots: 1, milk: 1, foam: .3, extra: 'Choc' }, { name: 'Caramel Latte', shots: 1, milk: 1, foam: .3, extra: 'Caramel' }, { name: 'Dirty Chai', shots: 1, milk: 1, foam: .4, extra: 'Spice' }];
/** the ticket: a drink plus what this customer wants done to it */
function mkOrder(d) {
  const size = K.pick(['Small', 'Medium', 'Large']), milkKind = d.milk ? K.pick(['Whole', 'Whole', 'Oat']) : 'None', shotN = Math.min(3, d.shots + (Math.random() < .25 ? 1 : 0));
  return Object.assign({}, d, { size, milkKind, shotN, who: K.irnd(1, 4000) });
}
const anyOrder = tier => mkOrder(K.pick(tier >= 2 ? DRINKS : DRINKS.slice(0, 8)));

/* ---------- 1. order: hear it, mark the cup ---------- */
function gOrder(E, ctx) {
  const g = base(E, 26), o = ctx.data && ctx.data.size ? ctx.data : anyOrder(ctx.tier), usual = !!o.usual;
  const rows = [['SIZE', ['SMALL', 'MEDIUM', 'LARGE'], ['Small', 'Medium', 'Large'].indexOf(o.size)], ['MILK', ['WHOLE', 'OAT', 'NONE'], ['Whole', 'Oat', 'None'].indexOf(o.milkKind)], ['SHOTS', ['1', '2', '3'], o.shotN - 1]];
  if (ctx.tier >= 2) rows.push(['SYRUP', ['NONE', 'CHOC', 'CARAMEL', 'SPICE'], Math.max(0, ['', 'Choc', 'Caramel', 'Spice'].indexOf(o.extra || ''))]);
  const sz = o.size.toUpperCase(), nm = o.name.toUpperCase(), oat = o.milkKind === 'Oat', f = sz + ' ' + (oat ? 'OAT ' : '') + nm;
  const said = usual ? 'THE USUAL, IF YOU PLEASE.' : K.pick([f + ', PLEASE.', 'CAN I GET A ' + f + '?', f + '. TO GO.', 'HI! ONE ' + f + '.', nm + '. ' + sz + '. ' + (oat ? 'OAT MILK. ' : '') + 'THANKS.', 'A ' + f + ' FOR ME.', f + ', WHEN YOU CAN.', 'MORNING. ' + f + '?']) + (o.shotN > o.shots ? ' EXTRA SHOT.' : '');
  const card = usual ? o.usual : nm + ' = ' + o.shots + (o.shots > 1 ? ' SHOTS' : ' SHOT') + (o.milk ? ' + MILK' : ', NO MILK') + (o.extra ? ' + ' + o.extra.toUpperCase() : '');
  const hideAt = usual ? 3.5 : E.d > .5 ? 5 : 99, ans = rows.map(() => -1), pitch = rows.length > 3 ? 23 : 28; let nOk = 0, mood = 0;
  const br = (r, i) => { const four = rows[r][1].length === 4, w = four ? 34 : 46; return [30 + i * (w + 3), 54 + r * pitch, w, 18]; };
  g.timeup = () => g.finish(nOk / rows.length * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return;
    for (let r = 0; r < rows.length; r++) if (ans[r] < 0) for (let i = 0; i < rows[r][1].length; i++) if (K.hit(br(r, i), x, y, 1)) {
      ans[r] = i; const ok = i === rows[r][2]; if (ok) { nOk++; g.good(x, y); } else { g.bad(x, y); mood = -1; }
      if (ans.every(a => a >= 0)) { const a = nOk / rows.length; if (a === 1) mood = 1; E.cap(a === 1 ? 'Cup marked. Exactly right.' : 'Marlow re-marks the cup without a word.'); g.finish(g.mark(a, 5 + rows.length * 2.2), .9); } return; } };
  g.draw = c => {
    bigFace(c, 5, 5, o.who, mood, 2); K.bubble(c, 34, 4, 142, g.t < hideAt || g.busy() ? K.wrap(said, 34) : ['...'], { tail: false });
    if (g.t < hideAt || !usual) { R(c, 4, 38, 172, 11, '#e8dcc0'); T(c, card, 90, 41, '#6b5a3a', { align: 'c' }); } else T(c, 'WHAT DOES HE ALWAYS HAVE?', 90, 41, '#6b5a3a', { align: 'c' });
    rows.forEach((rw, r) => { T(c, rw[0], 4, 54 + r * pitch + 6, INK); rw[1].forEach((lab, i) => { const a = ans[r]; K.btn(c, br(r, i), lab, { on: a === i && i === rw[2], col: a >= 0 && i === rw[2] ? LITE : a === i ? PINK : undefined, dim: a >= 0 && a !== i && i !== rw[2] }); }); });
    g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const r = ans.findIndex(a => a < 0); return r < 0 ? NO : mid(br(r, rows[r][2])); };
  return g;
}

/* ---------- 2. pull: the Duchess. Hold the lever, ride the gold band ---------- */
function gPull(E, ctx) {
  const g = base(E, 24), d = ctx.data || {}, dbl = (d.shotN || d.shots || 1) >= 2, dur = dbl ? 6 : 4.2, w = .32 - .12 * E.d, rise = .42 + .18 * E.d, fall = .36 + .14 * E.d, drift = ctx.tier >= 2 ? .09 : 0, liq = d.flush ? '#9fd0ea' : COFFEE;
  let p = 0, held = false, fill = 0, tin = 0, tout = 0, entered = false, c0 = .6;
  const acc = () => K.clamp(tin / Math.max(.01, tin + tout) / .9, 0, 1), ang = q => (150 + q * 240) * Math.PI / 180;
  g.timeup = () => g.finish(fill * acc() * .5);
  g.update = dt => { if (g.tick(dt)) return; c0 = .6 + drift * Math.sin(g.t * 1.1); p = K.clamp(p + (held ? rise : -fall) * dt, 0, 1); const inb = Math.abs(p - c0) <= w / 2;
    if (inb) { entered = true; tin += dt; fill += dt / dur; } else if (entered) { tout += dt; if (p > .15) fill += dt / dur * .3; }
    if (p >= .99 && held) { g.fl = .15; g.flc = BAD; }
    if (fill >= 1) { fill = 1; const a = acc(); if (a > .8) g.good(88, 84); else g.bad(88, 84); E.cap(d.flush ? 'She runs clear. Good night, Duchess.' : a > .8 ? 'Marlow: "Nice pour. Do not let it go to your wrist."' : a > .5 ? 'A little sharp. It will do.' : 'Marlow: "You pushed her. You suggest."'); g.finish(g.mark(a, dur + 5), .9); } };
  g.down = () => { held = true; }; g.up = () => { held = false; };
  g.draw = c => {
    box(c, 12, 10, 100, 54, STEEL); R(c, 14, 12, 96, 3, '#e3e8ee'); T(c, 'THE DUCHESS', 78, 15, STEEL2, { align: 'c' });
    const cx = 40, cy = 38, r = 18; disc(c, cx, cy, r + 1, INK); disc(c, cx, cy, r, '#ffffff');
    for (let q = 0; q <= 1.001; q += .025) { const a = ang(q), inb = Math.abs(q - c0) <= w / 2; R(c, cx + Math.cos(a) * (r - 3) - (inb ? 1 : 0), cy + Math.sin(a) * (r - 3) - (inb ? 1 : 0), inb ? 3 : 1, inb ? 3 : 1, inb ? GOLD : '#b9b2a2'); }
    line(c, cx, cy, cx + Math.cos(ang(p)) * (r - 5), cy + Math.sin(ang(p)) * (r - 5), Math.abs(p - c0) <= w / 2 ? GOOD : BAD, 2); disc(c, cx, cy, 2, INK);
    const th = (-70 + p * 85) * Math.PI / 180, px = 100, py = 34; line(c, px, py, px + Math.cos(th) * 34, py + Math.sin(th) * 34, INK, 4); line(c, px, py, px + Math.cos(th) * 34, py + Math.sin(th) * 34, '#8a5a2b', 2); disc(c, px + Math.cos(th) * 34, py + Math.sin(th) * 34, 4, held ? GOLD : INK); disc(c, px, py, 3, INK);
    R(c, 76, 64, 24, 5, STEEL2); R(c, 86, 69, 4, 3, INK);
    if (p > .15 && fill < 1) R(c, 87, 72, 2, 22, liq);
    box(c, 78, 80, 20, 16, '#ffffff'); R(c, 98, 84, 4, 8, INK); R(c, 98, 86, 2, 4, '#f3e8cf'); const fh = Math.round(13 * fill); R(c, 79, 95 - fh, 18, fh, liq); if (fill > .05 && !d.flush) R(c, 79, 95 - fh, 18, 2, CREMA);
    T(c, d.flush ? 'BACKFLUSH' : d.test ? 'TEST SHOT' : dbl ? 'DOUBLE' : 'SINGLE', 146, 14, INK, { align: 'c' }); K.btn(c, [124, 28, 48, 44], held ? 'PULLING' : 'HOLD', { on: held });
    T(c, 'KEEP THE NEEDLE', 146, 80, '#6b5a3a', { align: 'c' }); T(c, 'IN THE GOLD', 146, 87, '#6b5a3a', { align: 'c' }); g.fx(c); };
  g.want = () => (g.busy() ? NO : { type: 'hold', x: 148, y: 50, ready: held || p < c0 - .015, release: p > c0 + .015 });
  return g;
}

/* ---------- 3. steam: tip at the surface to stretch, deep to roll, stop in the window ---------- */
function gSteam(E, ctx) {
  const g = base(E, 30), d = ctx.data || {}, target = d.foam || K.pick([.2, .3, .55, .7]), k = 1 + .5 * E.d, KNOB = [130, 52, 44, 30];
  let h = .2, on = false, foam = 0, temp = 20, spl = 0, zone = -1, sp = 0;
  const depth = () => h * 34 + foam * 12 - 26, setH = y => { h = K.clamp((92 - y) / 34, 0, 1); };
  const stop = mul => { const fq = 1 - K.clamp((Math.abs(foam - target) - .1) / .25, 0, 1), tq = temp >= 60 && temp <= 68 ? 1 : 1 - K.clamp((temp < 60 ? 60 - temp : temp - 68) / 10, 0, 1), a = K.clamp(.5 * fq + .5 * tq - Math.min(.3, Math.max(0, spl - .6) * .15), 0, 1);
    if (a > .8) g.good(70, 60); else g.bad(70, 60); E.cap(temp > 72 ? 'Tobi: "I burned the milk on my first day. And my fourth."' : fq < .6 ? (foam < target ? 'Too flat. More stretch at the start.' : 'Too much foam for this one.') : tq < .8 ? 'Not hot enough yet.' : 'Glossy. Like wet paint.'); g.finish(g.mark(a, 17) * mul, .9); };
  g.timeup = () => { if (on) stop(.55); };
  g.update = dt => { if (g.tick(dt) || !on) return; const dp = depth(); zone = dp < 0 ? 0 : dp <= 4 ? 1 : 2;
    if (zone === 0) { spl += dt; temp += 1.5 * k * dt; sp -= dt; if (sp <= 0) { sp = .12; K.spark(g.parts, 70, 46, '#ffffff', 2); } } else if (zone === 1) { foam = Math.min(1, foam + .2 * k * dt); temp += 3.5 * k * dt; } else temp += 6 * k * dt;
    if (temp >= 76) stop(1); };
  g.down = (x, y) => { if (g.busy()) return; if (K.hit(KNOB, x, y, 2)) { if (on) stop(1); return; } if (x < 126) { setH(y); on = true; } };
  g.move = (x, y) => { if (!g.busy() && x < 126 && on) setH(y); };
  g.draw = c => {
    const by = 100 - h * 34, sy = by - 28 - foam * 12, top = by - 42;
    T(c, 'FOAM', 14, 8, INK, { align: 'c' }); box(c, 8, 16, 12, 76, '#ffffff'); R(c, 9, 91 - (target + .1) * 74, 10, .2 * 74, GOLD); R(c, 11, 91 - foam * 74, 6, foam * 74, '#8a7a5a');
    T(c, Math.round(temp * 1.8 + 32) + 'F', 113, 8, INK, { align: 'c' }); box(c, 108, 16, 10, 76, '#ffffff'); R(c, 109, 91 - 48 / 60 * 74, 8, 8 / 60 * 74, GOOD); R(c, 111, 91 - K.clamp((temp - 20) / 60, 0, 1) * 74, 4, K.clamp((temp - 20) / 60, 0, 1) * 74, BAD);
    box(c, 48, top, 46, by - top, STEEL); R(c, 50, top + 1, 42, by - top - 2, '#dfe5ea'); R(c, 50, sy, 42, by - sy - 1, MILK); if (foam > 0) { R(c, 50, sy, 42, foam * 12 + 1, '#ffffff'); for (let i = 0; i < 6; i++) R(c, 53 + i * 7, sy + 1 + (i % 2), 2, 1, '#d9cfb8'); }
    box(c, 94, top + 8, 7, 18, STEEL); R(c, 94, top + 10, 4, 14, '#f3e8cf');
    R(c, 68, 2, 5, 44, INK); R(c, 69, 2, 3, 43, STEEL); R(c, 69, 44, 3, 3, STEEL2);
    if (on && zone === 1) for (let i = 0; i < 4; i++) R(c, 62 + Math.random() * 18, sy - 2 + Math.random() * 4, 2, 1, '#ffffff');
    if (on && zone === 2) ring(c, 70, Math.min(by - 6, sy + 12), 5 + Math.sin(g.t * 9) * 1.5, '#e8dcc0');
    T(c, !on ? 'DRAG THE PITCHER UP' : zone === 0 ? 'TOO LOW: SPLATTER!' : zone === 1 ? 'STRETCHING: FOAM' : 'ROLLING: HEAT', 90, 100, zone === 0 && on ? BAD : '#6b5a3a', { align: 'c' });
    K.btn(c, KNOB, 'STOP', { col: temp >= 60 && temp <= 68 ? LITE : undefined }); T(c, 'STEAM', 152, 44, INK, { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const hd = foam < target - .03 ? (28 - foam * 12) / 34 : Math.min(1, (35 - foam * 12) / 34);
    if (!on || Math.abs(hd - h) > .04) return tap(70, 92 - hd * 34); return temp >= 61.5 ? mid(KNOB) : NO; };
  return g;
}

/* ---------- 4. pastry: tongs. Box what the ticket says, or fill the case from the tray ---------- */
const PAS = ['CROIS', 'MUFFIN', 'COOKIE', 'DANISH', 'SCONE', 'ROLL', 'TART', 'BAGEL'];
function pastryPic(c, k, x, y) {
  const B = '#d9a05b', D = '#8a5a2b';
  if (k === 0) { disc(c, x - 4, y + 1, 3, B); disc(c, x + 4, y + 1, 3, B); disc(c, x, y - 1, 4, B); R(c, x - 2, y - 3, 1, 5, D); R(c, x + 2, y - 3, 1, 5, D); }
  else if (k === 1) { disc(c, x, y - 2, 5, D); R(c, x - 4, y, 9, 5, '#b8452f'); R(c, x - 2, y - 4, 1, 1, '#2a2733'); R(c, x + 2, y - 3, 1, 1, '#2a2733'); }
  else if (k === 2) { disc(c, x, y, 5, '#c98f4e'); R(c, x - 2, y - 2, 2, 2, D); R(c, x + 1, y + 1, 2, 2, D); R(c, x + 2, y - 3, 1, 1, D); }
  else if (k === 3) { box(c, x - 6, y - 5, 12, 10, B, D); disc(c, x, y, 2, '#d8342e'); }
  else if (k === 4) { for (let i = 0; i < 8; i++) R(c, x - 1 - i * .7, y - 4 + i, 2 + i * 1.4, 1, '#e8c078'); R(c, x - 1, y, 1, 1, D); R(c, x + 2, y + 2, 1, 1, D); }
  else if (k === 5) { disc(c, x, y, 5, B); ring(c, x, y, 3, D); R(c, x, y, 1, 1, D); R(c, x - 3, y - 4, 6, 1, '#ffffff'); }
  else if (k === 6) { disc(c, x, y, 5, B); disc(c, x, y, 3, '#d8342e'); R(c, x - 1, y - 1, 1, 1, '#ffffff'); }
  else { disc(c, x, y, 5, '#c98f4e'); disc(c, x, y, 2, MILK); }
}
function gPastry(E, ctx) {
  const d = ctx.data || {}, fill = !!d.fill, n = K.clamp(Math.round(2 + E.d * 3 + (fill ? 2 : 0)), 2, 7), g = base(E, 16 + n * 4), order = K.shuffle([0, 1, 2, 3, 4, 5, 6, 7]);
  const need = Array.from({ length: n }, () => K.irnd(0, 7)), left = need.slice(), BOX = [122, 60, 54, 38], TRAY = [148, 76], stocked = [0, 0, 0, 0, 0, 0, 0, 0], boxed = [];
  const slot = i => [5 + (i % 4) * 28, 9 + (i >> 2) * 44, 27, 41]; let placed = 0, err = 0, drag = null;
  const judge = ok => { if (ok) { placed++; g.good(drag.x, drag.y); } else { err++; g.bad(drag.x, drag.y); }
    if (placed >= n) { E.cap(fill ? 'Tobi: "The croissant has a face now. Is that okay?"' : err ? 'Boxed. One went back in the case.' : 'Boxed and tied.'); g.finish(g.mark(K.clamp(1 - err * .25, 0, 1), 3 + n * 2.4), .8); } };
  g.timeup = () => g.finish(placed / n * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; if (fill) { if (Math.hypot(x - TRAY[0], y - TRAY[1]) < 16) drag = { k: need[placed], x, y }; } else for (let i = 0; i < 8; i++) if (K.hit(slot(i), x, y)) drag = { k: order[i], x, y }; };
  g.move = (x, y) => { if (drag) { drag.x = x; drag.y = y; } };
  g.up = (x, y) => { if (!drag || g.busy()) { drag = null; return; } drag.x = x; drag.y = y;
    if (fill) { for (let i = 0; i < 8; i++) if (K.hit(slot(i), x, y, 1)) { const ok = order[i] === drag.k; if (ok) stocked[i]++; judge(ok); break; } }
    else if (K.hit(BOX, x, y, 8)) { const j = left.indexOf(drag.k); if (j >= 0) { left.splice(j, 1); boxed.push(drag.k); } judge(j >= 0); } drag = null; };
  g.draw = c => {
    box(c, 2, 5, 118, 96, '#cfe3ef');
    for (let i = 0; i < 8; i++) { const s = slot(i), k = order[i]; box(c, s[0], s[1], s[2], s[3], MILK, '#8fa9b8'); if (fill && !stocked[i]) c.globalAlpha = .28; pastryPic(c, k, s[0] + 13, s[1] + 14); if (fill && stocked[i] > 1) pastryPic(c, k, s[0] + 16, s[1] + 20); c.globalAlpha = 1; T(c, PAS[k], s[0] + 14, s[1] + 32, INK, { align: 'c' }); }
    if (fill) { K.card(c, 122, 6, 54, 46); T(c, 'FILL THE', 149, 11, INK, { align: 'c' }); T(c, 'CASE', 149, 18, INK, { align: 'c' }); T(c, (n - placed) + ' LEFT', 149, 30, '#6b5a3a', { align: 'c' }); if (placed < n) T(c, PAS[need[placed]], 149, 40, BAD, { align: 'c' });
      box(c, 126, 62, 46, 30, '#d8d0bd'); if (placed < n && !drag) pastryPic(c, need[placed], TRAY[0], TRAY[1]); }
    else { K.card(c, 122, 6, 54, 50); T(c, 'ORDER', 149, 10, INK, { align: 'c' }); [...new Set(need)].forEach((k, i) => { const cnt = need.filter(x => x === k).length, open = left.includes(k); T(c, cnt + ' ' + PAS[k], 126, 19 + i * 7, open ? INK : GOOD); });
      box(c, BOX[0], BOX[1], BOX[2], BOX[3], '#e8c078'); R(c, BOX[0] + 2, BOX[1] + 2, BOX[2] - 4, 3, '#fff4dc'); T(c, 'BOX', 149, BOX[1] + 28, '#8a5a2b', { align: 'c' }); for (let i = 0; i < boxed.length; i++) pastryPic(c, boxed[i], BOX[0] + 9 + (i % 4) * 12, BOX[1] + 13 + (i >> 2) * 6); }
    if (drag) pastryPic(c, drag.k, drag.x, drag.y - 4); g.fx(c); };
  g.want = () => { if (g.busy() || placed >= n) return NO; const cen = r => [r[0] + r[2] / 2, r[1] + r[3] / 2];
    if (fill) { const s = cen(slot(order.indexOf(need[placed]))); return { type: 'drag', x: TRAY[0], y: TRAY[1], tx: s[0], ty: s[1], ready: true }; }
    const s = cen(slot(order.indexOf(left[0]))), b = cen(BOX); return { type: 'drag', x: s[0], y: s[1], tx: b[0], ty: b[1], ready: true }; };
  return g;
}

/* ---------- 5. art (tier 2): pour along the pattern before the milk runs out ---------- */
const ART = [['HEART', [[0, -.3], [-.5, -.8], [-.9, -.3], [-.6, .3], [0, .9], [.6, .3], [.9, -.3], [.5, -.8], [0, -.3]]], ['TULIP', [[0, .9], [0, .2], [-.6, -.1], [-.5, -.7], [0, -.4], [.5, -.7], [.6, -.1], [0, .2]]],
  ['ROSETTA', [[0, .9], [-.5, .6], [.5, .4], [-.5, .1], [.5, -.1], [-.4, -.4], [.3, -.6], [0, -.9]]], ['SWAN', [[-.7, .5], [.2, .7], [.7, .2], [.3, -.2], [.5, -.7], [.1, -.8], [0, -.3], [-.5, 0]]],
  ['LEAF', [[0, .9], [-.6, .2], [-.3, -.6], [0, -.9], [.3, -.6], [.6, .2], [0, .9]]], ['SPIRAL', [[0, 0], [.3, -.1], [.2, .4], [-.4, .3], [-.5, -.4], [.3, -.7], [.8, 0], [.4, .8]]],
  ['STAR', [[0, -.9], [.5, .8], [-.8, -.2], [.8, -.2], [-.5, .8], [0, -.9]]], ['BOOT', [[-.3, -.9], [-.3, .3], [-.8, .5], [-.8, .9], [.5, .9], [.5, .3], [.2, -.9]]], ['WAVE', [[-.9, .2], [-.5, -.5], [-.1, .2], [.3, -.5], [.7, .2], [.9, -.3]]]];
function gArt(E, ctx) {
  const g = base(E, 22), P = K.pick(ART), cx = 90, cy = 50, S = 33, pts = P[1].map(p => [cx + p[0] * S, cy + p[1] * S]), trail = [], n = pts.length, hitR = 9;
  let next = 0, len = 0, last = null, ideal = 0; for (let i = 1; i < n; i++) ideal += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const end = () => { const a = next / n * (1 - .4 * K.clamp((len / ideal - 1.5) / 1.5, 0, 1)); E.cap(a > .85 ? 'A ' + P[0].toLowerCase() + '. Marlow almost smiles.' : P[0] === 'BOOT' || a < .6 ? 'Tobi: "My swan looked like a boot. She liked the boot."' : 'Close enough to name.'); g.finish(g.mark(a, 9), 1); };
  const chk = (x, y) => { if (next < n && Math.hypot(x - pts[next][0], y - pts[next][1]) <= hitR) { next++; g.good(x, y); } };
  const feed = (x, y) => { if (g.busy()) return; if (last) sweep(last[0], last[1], x, y, (sx, sy, l) => { len += l; chk(sx, sy); }); else chk(x, y); last = [x, y]; trail.push([x, y]); if (next >= n || len > ideal * 2.4) end(); };
  g.timeup = () => g.finish(next / n * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { last = null; trail.push(null); feed(x, y); }; g.move = feed; g.up = () => { last = null; };
  g.draw = c => {
    disc(c, cx, cy, 47, INK); disc(c, cx, cy, 46, '#ffffff'); disc(c, cx, cy, 42, '#d8d0bd'); disc(c, cx, cy, 40, CREMA); disc(c, cx - 4, cy - 4, 30, '#cf9656');
    c.globalAlpha = E.d > .6 ? .45 : .8; for (let i = 1; i < n; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < L; s += 4) R(c, a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, 1, 1, '#fff4dc'); } c.globalAlpha = 1;
    for (let i = 1; i < trail.length; i++) if (trail[i] && trail[i - 1]) line(c, trail[i - 1][0], trail[i - 1][1], trail[i][0], trail[i][1], '#ffffff', 4);
    pts.forEach((p, i) => { if (i >= next) R(c, p[0] - 1, p[1] - 1, 3, 3, i === next ? GOLD : '#fff4dc'); }); if (next < n && !g.busy()) ring(c, pts[next][0], pts[next][1], 5 + Math.sin(g.t * 8), GOLD);
    T(c, 'POUR:', 4, 6, INK); T(c, P[0], 4, 13, BAD); T(c, 'MILK', 160, 6, INK); box(c, 162, 14, 10, 70, '#ffffff'); const m = K.clamp(1 - len / (ideal * 2.4), 0, 1); R(c, 164, 83 - m * 68, 6, m * 68, MILK); R(c, 164, 83 - m * 68, 6, 1, INK); T(c, next + '/' + n, 4, 92, '#6b5a3a'); g.fx(c); };
  g.want = () => { if (g.busy() || next >= n) return NO; const a = next === 0 ? pts[0] : pts[next - 1], b = pts[n - 1]; return { type: 'drag', x: a[0], y: a[1], tx: b[0], ty: b[1], via: pts.slice(next, n - 1), ready: true }; };
  return g;
}

/* ---------- 6. handoff (tier 2): cups with slightly wrong names; the least patient first ---------- */
const NAMES = [['SUKI', 'SOOKY'], ['NILS', 'NEILS'], ['TOBI', 'TOBEY'], ['MARLOW', 'MARLO'], ['GRETA', 'GRETTA'], ['PHIL', 'FILL'], ['ANA', 'ONNA'], ['JORGE', 'GEORGE'], ['HUGH', 'HEW'], ['ZOE', 'ZOWIE'], ['IAN', 'EON'], ['SIOBHAN', 'SHIVON'], ['RHYS', 'REESE'], ['MAEVE', 'MAVE']];
function gHandoff(E, ctx) {
  const n = E.d > .5 ? 4 : 3, g = base(E, 30), pairs = K.sample(NAMES, n), cw = E.W / n, cupAt = K.shuffle(pairs.map((_, i) => i));
  const C = pairs.map((p, i) => ({ name: p[0], cup: p[1], pat: 1, rate: (.03 + Math.random() * .03) * (1 + E.d), st: 0, q: 0, seed: K.irnd(1, 4000), cx: (i + .5) * cw, ux: (cupAt.indexOf(i) + .5) * cw })); let drag = null;
  const fin = () => { if (C.every(o => o.st)) { const sc = C.reduce((a, o) => a + o.q, 0) / n; E.cap(sc > .85 ? 'Every cup to the right hands.' : 'Somebody is drinking somebody else\'s oat latte.'); g.finish(sc, .9); } };
  g.timeup = () => g.finish(C.reduce((a, o) => a + o.q, 0) / n * .6);
  g.update = dt => { if (g.tick(dt)) return; for (const o of C) if (!o.st) { o.pat -= o.rate * dt; if (o.pat <= 0) { o.st = 2; g.bad(o.cx, 30); } } fin(); };
  g.down = (x, y) => { if (g.busy() || y < 58) return; const o = C.find(q => !q.st && Math.abs(x - q.ux) < cw / 2); if (o) drag = { o, x, y }; };
  g.move = (x, y) => { if (drag) { drag.x = x; drag.y = y; } };
  g.up = (x, y) => { if (!drag) return; const o = drag.o; drag = null; if (g.busy() || y > 58) return; const t = C[K.clamp(Math.floor(x / cw), 0, n - 1)]; if (t.st) return;
    if (t === o) { o.st = 1; o.q = .7 + .3 * o.pat; g.good(o.cx, 30); } else { t.pat = Math.max(.02, t.pat - .2); g.bad(t.cx, 30); E.cap('"' + t.name[0] + t.name.slice(1).toLowerCase() + '? That is not me."'); } fin(); };
  const cup = (c, x, y, lab) => { box(c, x - 8, y, 16, 20, '#ffffff'); R(c, x - 7, y + 7, 14, 7, '#c98f4e'); R(c, x - 9, y - 2, 18, 3, INK); R(c, x - 8, y - 1, 16, 1, '#8a5a2b'); T(c, lab, x, y + 23, INK, { align: 'c' }); };
  g.draw = c => { R(c, 0, 52, E.W, 6, '#8a5a2b'); R(c, 0, 58, E.W, 46, '#c9a070'); R(c, 0, 58, E.W, 1, INK);
    for (const o of C) { if (o.st !== 2) { bigFace(c, o.cx - 12, 6, o.seed, o.st === 1 ? 1 : o.pat < .3 ? -1 : 0, 2); T(c, o.name, o.cx, 33, INK, { align: 'c' }); if (!o.st) K.bar(c, o.cx - 15, 41, 30, o.pat); else T(c, 'THANKS!', o.cx, 41, GOOD, { align: 'c' }); } else T(c, 'LEFT', o.cx, 20, BAD, { align: 'c' });
      if (!o.st && !(drag && drag.o === o)) cup(c, o.ux, 66, o.cup); }
    if (drag) cup(c, drag.x, drag.y - 12, drag.o.cup); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const o = C.filter(q => !q.st).sort((a, b) => a.pat - b.pat)[0]; return o ? { type: 'drag', x: o.ux, y: 76, tx: o.cx, ty: 28, ready: true } : NO; };
  return g;
}

/* ---------- 7. dial (tier 3): test shots, read the seconds, find the notch ---------- */
function gDial(E) {
  const g = base(E, 45), step = E.d > .6 ? 3 : 4, target = K.irnd(2, 8), noise = E.d > .6 ? .4 : 0, FIN = [6, 80, 40, 18], COA = [50, 80, 48, 18], TEST = [104, 80, 70, 18], log = [];
  let cur = target; while (Math.abs(cur - target) < 2) cur = K.irnd(1, 9); let tests = 0, run = 0, sec = 0, verdict = '';
  const shot = () => { tests++; run = 1.5; sec = Math.round(27 - (cur - target) * step + (Math.random() * 2 - 1) * noise); };
  g.timeup = () => g.finish(0);
  g.update = dt => { if (g.tick(dt)) return; if (run > 0) { run -= dt; if (run <= 0) { const ok = cur === target; verdict = ok ? 'SWEET. THAT IS THE ONE.' : sec < 26 ? 'SOUR. TOO FAST.' : 'BITTER. TOO SLOW.'; log.push(cur + ': ' + sec + 'S');
      if (ok) { g.good(140, 40); E.cap('Marlow: "There she is. Leave it there till the weather turns."'); g.finish(g.mark([1, 1, 1, .85, .7][tests - 1] || .6, 18), 1); } else { g.bad(140, 40); if (tests >= 5) { E.cap('Out of test beans. Marlow dials it in.'); g.finish(.3, 1); } else E.cap(sec < 26 ? 'Too fast: go finer.' : 'Too slow: go coarser.'); } } } };
  g.down = (x, y) => { if (g.busy() || run > 0) return; if (K.hit(FIN, x, y, 1) && cur > 1) { cur--; E.beat(.5); } else if (K.hit(COA, x, y, 1) && cur < 9) { cur++; E.beat(.5); } else if (K.hit(TEST, x, y, 1)) shot(); };
  g.draw = c => {
    for (let i = 0; i < 7; i++) R(c, 22 - i * 2, 6 + i * 2, 28 + i * 4, 2, i % 2 ? '#6b3f22' : '#5a321c'); box(c, 8, 4, 56, 4, STEEL); box(c, 22, 20, 28, 34, '#3b3a44'); R(c, 24, 22, 24, 2, '#5b5566');
    disc(c, 36, 38, 11, INK); disc(c, 36, 38, 10, '#ffffff'); T(c, cur, 36, 34, INK, { align: 'c', s: 2 }); T(c, 'GRIND', 36, 58, INK, { align: 'c' }); T(c, '1 FINE', 4, 66, '#6b5a3a'); T(c, '9 COARSE', 36, 66, '#6b5a3a');
    box(c, 84, 28, 16, 22, '#ffffff'); const f = run > 0 ? 1 - run / 1.5 : tests ? 1 : 0; R(c, 85, 49 - f * 20, 14, f * 20, COFFEE); if (run > 0) R(c, 91, 14, 2, 14, COFFEE); R(c, 82, 10, 20, 4, STEEL2);
    disc(c, 140, 30, 17, INK); disc(c, 140, 30, 16, '#ffffff'); R(c, 138, 10, 5, 4, INK); T(c, run > 0 ? Math.round(sec * (1 - run / 1.5)) : tests ? sec : '--', 140, 24, INK, { align: 'c', s: 2 }); T(c, 'SEC', 140, 37, '#6b5a3a', { align: 'c' });
    T(c, 'AIM: 26-28 SEC', 140, 52, INK, { align: 'c' }); T(c, verdict, 124, 60, verdict[1] === 'W' ? GOOD : BAD, { align: 'c' }); T(c, 'TESTS ' + tests + '/5', 140, 68, '#6b5a3a', { align: 'c' });
    if (log.length) T(c, 'LAST ' + log[log.length - 1], 4, 73, '#6b5a3a'); K.btn(c, FIN, 'FINER', { dim: run > 0 }); K.btn(c, COA, 'COARSER', { dim: run > 0 }); K.btn(c, TEST, 'TEST SHOT', { col: LITE, dim: run > 0 }); g.fx(c); };
  g.want = () => (g.busy() || run > 0 ? NO : mid(cur > target ? FIN : cur < target ? COA : TEST));
  return g;
}

/* ---------- 8. sheet (tier 3, the responsibility): what does Bean & Gone buy? ---------- */
const NOTES = [['RAIN ALL DAY', { MILK: 2 }], ['MARKET DAY', { PASTRY: 3 }], ['BOOK CLUB', { OAT: 2 }], ['HEAT WAVE', { MILK: -1 }], ['SCHOOL TRIP', { PASTRY: 2 }], ['FOG, FERRY LATE', { BEANS: 1 }], ['HARBOR FESTIVAL', { BEANS: 2 }], ['QUIET MONDAY', { PASTRY: -2 }], ['SUKI: DEADLINE', { OAT: 1 }], ['FIRST SNOW', { MILK: 3 }]];
function gSheet(E) {
  const g = base(E, 55), days = K.irnd(2, 3), notes = K.sample(NOTES, E.d > .6 ? 2 : 1), SEND = [50, 138, 80, 15];
  const rows = ['BEANS', 'MILK', 'OAT', 'PASTRY'].map(nm => { const use = K.irnd(1, 3), have = K.irnd(0, 3); let mod = 0; for (const nt of notes) mod += nt[1][nm] || 0; const need = Math.max(0, use * days + mod - have); let q = need; while (q === need) q = Math.max(0, need + K.irnd(-2, 2)); return { nm, use, have, need, q }; });
  const minus = i => [112, 44 + i * 23, 18, 17], plus = i => [156, 44 + i * 23, 18, 17]; let sent = false;
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; for (let i = 0; i < 4; i++) { if (K.hit(minus(i), x, y, 1)) { rows[i].q = Math.max(0, rows[i].q - 1); E.beat(.5); return; } if (K.hit(plus(i), x, y, 1)) { rows[i].q = Math.min(19, rows[i].q + 1); E.beat(.5); return; } }
    if (K.hit(SEND, x, y, 2)) { sent = true; const a = rows.reduce((s, r) => s + (r.q === r.need ? 1 : Math.abs(r.q - r.need) === 1 ? .5 : 0), 0) / 4; if (a >= .85) g.good(90, 140); else g.bad(90, 140);
      E.cap(a === 1 ? 'Marlow reads it twice. Changes nothing.' : a >= .5 ? 'Marlow fixes one line in pencil.' : 'Marlow: "We would have run out of milk by ten."'); g.finish(g.mark(a, 24), 1.2); } };
  g.draw = c => {
    K.card(c, 3, 3, 104, 36); T(c, 'ORDER SHEET', 7, 7, INK); T(c, 'NEXT DELIVERY: ' + days + ' DAYS', 7, 15, BAD); T(c, 'ORDER = USE X DAYS', 7, 23, '#6b5a3a'); T(c, '+ NOTE - HAVE', 7, 30, '#6b5a3a');
    box(c, 111, 3, 66, 36, '#ffe680'); T(c, 'NOTE:', 114, 6, '#8a5a2b'); let ny = 13; for (const nt of notes) { T(c, nt[0], 114, ny, INK); ny += 6; T(c, Object.keys(nt[1]).map(k2 => k2 + ' ' + (nt[1][k2] > 0 ? '+' : '') + nt[1][k2]).join(' '), 114, ny, BAD); ny += 6; }
    rows.forEach((r, i) => { const y = 44 + i * 23; R(c, 3, y - 2, 174, 21, i % 2 ? '#efe2c4' : '#f8eed6'); T(c, r.nm, 6, y + 1, INK); T(c, 'HAVE ' + r.have + '  USE ' + r.use + '/DAY', 6, y + 10, '#6b5a3a'); K.btn(c, minus(i), '-'); K.btn(c, plus(i), '+');
      T(c, r.q, 143, y + 3, sent ? (r.q === r.need ? GOOD : BAD) : INK, { align: 'c', s: 2 }); if (sent && r.q !== r.need) T(c, '(' + r.need + ')', 92, y + 5, GOOD); });
    K.btn(c, SEND, 'SEND ORDER', { col: LITE }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const i = rows.findIndex(r => r.q !== r.need); return i < 0 ? mid(SEND) : mid(rows[i].q < rows[i].need ? plus(i) : minus(i)); };
  return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'barista',
  tiers: [
    { name: 'Counter', does: 'Mark the cup, pull the shot, steam the milk, box the pastries', tease: [
      { who: 'marlow', text: 'When the queue is out the door, the hand-off is the whole job. You will see.' }, { who: 'tobi', text: 'Marlow lets me pour hearts now. Mine are more of a kidney.' },
      { who: 'lindgren', text: 'The one who draws the leaf in my cortado is on Thursdays. You will learn it.' }, { who: 'marlow', text: 'Get the milk right for a month. Then we talk about art.' }] },
    { name: 'Bar', welcome: { by: "marlow", text: "Bar. You pour latte art now, and you run the hand-off. Start at the gold dot. Tobi will show you the names." }, does: 'Latte art, the hand-off queue at the pickup counter, syrups', tease: [
      { who: 'marlow', text: 'One day you dial her in yourself. Not today. Today I can hear the grind from here.' }, { who: 'marlow', text: 'The order sheet goes in on Thursday. Watch what I cross out.' },
      { who: 'tobi', text: 'Marlow tasted three test shots before opening. Three! Then nodded once.' }, { who: 'suki', text: 'Who decides how many almond croissants? I have notes for them.' }] },
    { name: 'Shift lead', welcome: { by: "marlow", text: "Shift lead. You dial in the grinder each morning and you write the order sheet. Do the sums twice." }, does: 'Dial in the grinder, send the order sheet, run the morning' }],
  tasks: [
    { id: 'steam_milk', name: 'Steam the Milk', station: 'espresso_machine', minutes: 2, anim: 'work', bonus: .75 }, { id: 'stock_case', name: 'Fill the Pastry Case', station: 'pastry_case', minutes: 4, anim: 'carry', bonus: .75 },
    { id: 'latte_art', name: 'Pour the Art', station: 'espresso_machine', minutes: 2, anim: 'work', bonus: 1, tier: 2 }, { id: 'hand_off', name: 'Hand Off the Cups', station: 'pickup_counter', minutes: 2, anim: 'wave', bonus: .75, tier: 2 },
    { id: 'dial_in', name: 'Dial In the Grinder', station: 'espresso_machine', minutes: 5, anim: 'work', bonus: 1.25, tier: 3 }, { id: 'order_sheet', name: 'Send the Order Sheet', station: 'till', minutes: 6, anim: 'work', bonus: 1.5, tier: 3 }],
  firstDay: { by: "marlow", hello: "First day. Grinder, then the Duchess, then the case. In that order. Tobi shows you the cups. I show you the Duchess.",
    phases: { open: "Opening. Wake the Duchess with a test shot. Fill the case.", build: "First regulars. Take the order, pull the shot, hand it over.", rush: "The 8:15. They are all looking at their watches. Do not look at yours.", lull: "The lull. Pastries, and the tables.", close: "Closing. Box the leftovers. The Duchess gets her bath." }, bye: "Good shots today. Go home. You smell of coffee. It suits you." },
  games: {
    order: { teach: { by: "tobi", lines: ["Listen to the whole order first.", "Then mark the cup: one button in each row.", "Size, milk, shots. Miss a row and it is wrong."] }, title: 'Take the Order', hint: 'Listen, then mark the cup: one button in each row.', tier: 1, tall: true, make: gOrder },
    pull: { teach: { by: "marlow", lines: ["Hold to pull the lever. Watch the needle.", "Keep it inside the gold band while you hold.", "Watch the needle, not the clock."] }, title: 'Pull the Shot', hint: 'Hold to pull the lever. Keep the needle in the gold band.', tier: 1, make: gPull },
    steam: { teach: { by: "marlow", lines: ["Drag the pitcher up to the wand. Too low: splatter.", "Tip at the surface stretches foam. Deeper rolls heat.", "Stop when the heat is in the green window."] }, title: 'Steam the Milk', hint: 'Drag the pitcher: tip at the surface for foam, deep for heat. Stop in the green.', tier: 1, make: gSteam },
    pastry: { teach: { by: "tobi", lines: ["The ticket names the pastries. Read it first.", "Drag each one it names into the box.", "Filling the case: each pastry to its own tray."] }, title: 'Pastry Tongs', hint: 'Drag each pastry where it belongs.', tier: 1, make: gPastry },
    art: { teach: { by: "marlow", lines: ["Start at the gold dot.", "Pour along the dots in one steady line.", "Finish before the milk runs out."] }, title: 'Latte Art', hint: 'Pour along the dots, from the gold one, before the milk runs out.', tier: 2, make: gArt },
    handoff: { teach: { by: "tobi", lines: ["Drag each cup to the person it is for.", "The names on the cups are a little wrong.", "Serve the impatient ones first."] }, title: 'Hand Off', hint: 'Drag each cup to its owner. The names are a little wrong. Impatient ones first.', tier: 2, make: gHandoff },
    dial: { teach: { by: "marlow", lines: ["Pull a test shot and read the seconds.", "Too fast: go finer. Too slow: go coarser.", "Aim for 26 to 28 seconds. Then leave it."] }, title: 'Dial In the Grinder', hint: 'Test a shot. Too fast: finer. Too slow: coarser. Aim for 26 to 28 seconds.', tier: 3, make: gDial },
    sheet: { teach: { by: "marlow", lines: ["Each line: what we use a day, times the days.", "Add my note, take off what we have.", "Fix every line, then send it."] }, title: 'The Order Sheet', hint: 'Order = use x days + note - have. Fix each line, then send.', tier: 3, tall: true, make: gSheet },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier, PICK = { tag: 'pickup_counter' };
    const drink = quick => () => { const o = anyOrder(T3), st = [s('take_order', { game: 'order', data: o }), o.milk ? s('steam_milk', { name: 'Shot and Milk', game: 'steam', data: o }) : s('make_drink', { name: 'Pull the Shot', game: 'pull', data: o }), s('serve', { cust: PICK })];
      return { title: o.size + ' ' + o.name, custAt: { tag: 'till' }, steps: st }; };
    const cups = { id: 'cups', tier: 2, every: [22, 30], first: 10, max: 1, patience: 120, make: () => ({ title: 'Cups piling up at pickup', steps: [s('hand_off', { game: 'handoff' })] }) };
    const pastry = () => ({ title: 'Pastries to go', custAt: { tag: 'till' }, steps: [s('take_order'), s('plate_pastry', { game: 'pastry', item: 'box' }), s('serve', { cust: PICK })] });
    const forHere = () => { const o = mkOrder(h.pick(DRINKS.slice(3, 8))); return { title: 'For here: ' + o.name, custAt: { tag: 'till' }, steps: [s('take_order'), s('steam_milk', { game: 'steam', data: o }), s('latte_art', { game: 'art', data: o }), s('serve', { cust: PICK })] }; };
    const usual = () => { const o = Object.assign(mkOrder(DRINKS[6]), { size: 'Small', milkKind: 'Whole', shotN: 2, usual: 'MR. LINDGREN: SMALL CORTADO, WHOLE' }); return { title: 'Mr. Lindgren, table two', custAt: { tag: 'till' }, steps: [s('take_order', { name: 'The Usual', game: 'order', data: o }), s('make_drink', { name: 'Pull the Shot', game: 'pull', data: o }), s('serve', { cust: PICK })] }; };
    const wipe = { id: 'wipe', filler: 1, make: () => ({ title: 'Quiet moment', steps: [s('wipe_tables', { any: 1 })] }) };
    return [
      { id: 'open', name: 'Opening', share: .1, say: 'Marlow: "Grinder, then the Duchess, then the case. In that order."', must: [
        { id: 'dial', tier: 3, make: () => ({ title: 'Dial in the grinder', steps: [s('dial_in', { game: 'dial' })] }) },
        { id: 'test', make: () => ({ title: 'Wake the Duchess', steps: [s('make_drink', { name: 'Pull a Test Shot', game: 'pull', data: { shotN: 1, test: 1 } })] }) },
        { id: 'case', make: () => ({ title: 'Fill the pastry case', steps: [s('stock_case', { game: 'pastry', data: { fill: 1 } })] }) }] },
      { id: 'build', name: 'First regulars', share: .2, say: 'Marlow: "Doors. Warm the cup. If the cup is cold the coffee has already lost."', stream: [
        { id: 'order', every: [9, 13], first: 1, max: 2, patience: 120, make: drink(false) }, { id: 'usual', every: [14, 20], first: 10, limit: 1, patience: 130, make: usual },
        { id: 'pastry', every: [16, 22], first: 6, max: 1, patience: 120, make: pastry }, { id: 'here', tier: 2, every: [22, 30], first: 14, max: 1, patience: 130, make: forHere }, wipe] },
      { id: 'rush', name: 'The 8:15', share: .28, say: 'Tobi: "The 8:15 is in. They are ALL looking at their watches."', stream: [
        { id: 'order', every: [4, 7], first: 0, max: 3, patience: 110, make: drink(true) }, cups, { id: 'pastry', every: [14, 20], first: 6, max: 1, patience: 110, make: pastry }] },
      { id: 'lull', name: 'Mid-morning lull', share: .22, say: 'Suki: "It has gone quiet. Do not look at my screen."', stream: [
        { id: 'here', tier: 2, every: [12, 18], first: 2, max: 1, patience: 130, make: forHere }, { id: 'order', every: [11, 16], first: 5, max: 2, patience: 125, make: drink(false) },
        { id: 'pastry', every: [16, 24], first: 9, max: 1, patience: 120, make: pastry }, wipe] },
      { id: 'close', name: 'Closing', share: .2, say: 'Marlow: "Last orders, then she gets her bath."', must: [
        { id: 'left', make: () => ({ title: 'Box the leftovers', steps: [s('plate_pastry', { name: 'Box the Leftovers', game: 'pastry' })] }) },
        { id: 'flush', make: () => ({ title: 'Clean the Duchess', steps: [s('make_drink', { name: 'Backflush the Duchess', game: 'pull', data: { shotN: 2, flush: 1 } })] }) },
        { id: 'sheet', tier: 3, make: () => ({ title: 'The order sheet', steps: [s('order_sheet', { game: 'sheet' })] }) }], stream: [wipe] }];
  },
  goals: [
    { id: 'nocold', text: 'No order goes cold', bonus: 3, test: s => s.missed === 0 && s.tasks > 0 },
    { id: 'shots', text: 'Every shot 2 stars or better', bonus: 3, test: s => s.count('pull') > 1 && s.min('pull') >= .55 },
    { id: 'milk', text: 'Silky milk: steaming averages 3 stars', bonus: 4, test: s => s.count('steam') > 0 && s.avg('steam') >= .85 },
    { id: 'cups', text: 'Every cup marked right', bonus: 3, test: s => s.count('order') > 1 && s.min('order') >= .85 },
    { id: 'book', text: 'Open and close by the book', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'art', tier: 2, text: 'Latte art: 2 stars or better every time', bonus: 4, test: s => s.count('art') > 0 && s.min('art') >= .55 },
    { id: 'names', tier: 2, text: 'Nobody walks off with the wrong cup', bonus: 3, test: s => s.count('handoff') > 0 && s.min('handoff') >= .8 },
    { id: 'dial', tier: 3, text: 'Dialed in within three test shots', bonus: 4, test: s => s.best('dial') >= .85 },
    { id: 'sheet', tier: 3, text: 'An order sheet Marlow does not correct', bonus: 5, test: s => s.best('sheet') >= .85 }],
};
export const order = 126;
export function init(G) { G.jobGames.register(quicker(SPEC, G, { take_order: 1, make_drink: 2, plate_pastry: 1, serve: 1, wipe_tables: 2 })); }   /* real-play QA: more (and more varied) games in a shift */
