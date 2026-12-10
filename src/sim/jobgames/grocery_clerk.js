// grocery_clerk.js — FreshWay Market as its own little game (JOB GAMES: docs/JOBS_OVERHAUL.md; this file is also the reference SPEC for the other jobs).
//
// DESIGN. You are the newest apron at FreshWay. The shop has a clock of its own: the truck before the doors, the slow morning of filling gaps, the lunch crush at the tills,
// the quiet hour when the paperwork gets done, and the carts coming home at closing. Tier 1 (Shelf Stocker) is the FLOOR: put the right thing in the right gap, keep the
// produce honest, bring the carts in. Tier 2 (Cashier) gives you LANE ONE: scan it, weigh it, bag it heavy to light, count the change back. Tier 3 (Department Lead) is the
// part Hollis and Priya keep hinting at: the truck order (your arithmetic fills or empties the shelves) and the service desk (your call on every refund).
// What gets harder: more gaps and look-alike tins, longer baskets with more loose produce, fuller bags, tighter change, more lines on the order sheet.
// The set piece: the lunch rush, two customers deep, where a clean scan + a well packed bag is the whole job.
import { K } from '../_jobkit.js';

const { R, box, INK, GOOD, BAD, GOLD } = K;
/* ---------- the goods: w = weight 1 light .. 3 heavy, frag = goes on top, cold = blue bag, plu = loose produce (weighed, no barcode) ---------- */
const ITEMS = {
  beans: { n: 'BEANS', p: 1.2, w: 3, k: 'can', c: '#c8452f' }, soup: { n: 'SOUP', p: 1.8, w: 3, k: 'can', c: '#e08a2f' }, corn: { n: 'CORN', p: 1.1, w: 3, k: 'can', c: '#e8c53a' },
  cereal: { n: 'CEREAL', p: 3.6, w: 2, k: 'box', c: '#4f7df0' }, pasta: { n: 'PASTA', p: 1.5, w: 2, k: 'box', c: '#e0a13a' }, tea: { n: 'TEA', p: 2.9, w: 1, k: 'box', c: '#3fae5a' },
  juice: { n: 'JUICE', p: 2.4, w: 3, k: 'bottle', c: '#f08a2f' }, soda: { n: 'SODA', p: 1.6, w: 3, k: 'bottle', c: '#7a4a2b' }, soap: { n: 'SOAP', p: 3.2, w: 3, k: 'bottle', c: '#a66bea' },
  jam: { n: 'JAM', p: 2.7, w: 2, k: 'jar', c: '#b8324f' }, honey: { n: 'HONEY', p: 4.1, w: 2, k: 'jar', c: '#e8a82a' },
  rice: { n: 'RICE', p: 2.2, w: 3, k: 'sack', c: '#efe6cf' }, flour: { n: 'FLOUR', p: 1.9, w: 3, k: 'sack', c: '#d9c9a5' },
  bread: { n: 'BREAD', p: 2.5, w: 1, frag: 1, k: 'bread', c: '#c98f52' }, eggs: { n: 'EGGS', p: 3.1, w: 1, frag: 1, k: 'eggs', c: '#f1e7d0' }, chips: { n: 'CHIPS', p: 1.7, w: 1, frag: 1, k: 'chips', c: '#e05a3a' },
  milk: { n: 'MILK', p: 1.9, w: 3, cold: 1, k: 'carton', c: '#ffffff' }, icecream: { n: 'ICE CREAM', p: 4.5, w: 2, cold: 1, k: 'tub', c: '#f3b6c9' }, peas: { n: 'PEAS', p: 1.6, w: 1, cold: 1, k: 'chips', c: '#5fb84f' }, butter: { n: 'BUTTER', p: 2.8, w: 1, cold: 1, k: 'tub', c: '#f2d86a' },
  apple: { n: 'APPLES', p: 1.4, w: 2, plu: 1, k: 'apple', c: '#d8342e' }, banana: { n: 'BANANAS', p: 1.1, w: 2, plu: 1, k: 'banana', c: '#f2c230' }, carrot: { n: 'CARROTS', p: .9, w: 2, plu: 1, k: 'carrot', c: '#f08a2f' }, lemon: { n: 'LEMONS', p: .6, w: 1, plu: 1, k: 'lemon', c: '#f5df4a' }, onion: { n: 'ONIONS', p: .8, w: 2, plu: 1, k: 'onion', c: '#c98fb0' }, lettuce: { n: 'LETTUCE', p: 1.3, w: 1, plu: 1, frag: 1, k: 'lettuce', c: '#6fc04a' },
};
const IDS = Object.keys(ITEMS), SHELF = IDS.filter(i => !ITEMS[i].plu && !ITEMS[i].cold), PRODUCE = IDS.filter(i => ITEMS[i].plu), PACKED = IDS.filter(i => !ITEMS[i].plu);
const dark = c => { const n = parseInt(c.slice(1), 16), f = v => Math.max(0, Math.round(v * .72)); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join(''); };
/** one product in a 12 x 12 cell */
function item(g, id, x, y, dim) {
  const it = ITEMS[id]; if (!it) return; const c = dim ? '#b9b2a2' : it.c, d = dark(c); x = Math.round(x); y = Math.round(y);
  switch (it.k) {
    case 'can': box(g, x + 2, y + 1, 8, 10, c); R(g, x + 3, y + 4, 6, 3, '#fff4dc'); R(g, x + 3, y + 1, 6, 1, '#d9d4cc'); break;
    case 'box': box(g, x + 1, y, 9, 12, c); R(g, x + 3, y + 3, 5, 4, '#fff4dc'); R(g, x + 3, y + 8, 5, 1, d); break;
    case 'bottle': R(g, x + 4, y, 4, 3, INK); R(g, x + 5, y + 1, 2, 2, '#d9d4cc'); box(g, x + 2, y + 3, 8, 9, c); R(g, x + 3, y + 6, 6, 3, '#fff4dc'); break;
    case 'jar': R(g, x + 3, y + 1, 6, 2, INK); R(g, x + 4, y + 1, 4, 1, GOLD); box(g, x + 2, y + 3, 8, 9, c); R(g, x + 4, y + 6, 4, 3, '#fff4dc'); break;
    case 'sack': box(g, x + 1, y + 2, 10, 10, c); R(g, x + 3, y, 6, 3, INK); R(g, x + 4, y + 1, 4, 2, c); R(g, x + 3, y + 6, 6, 2, d); break;
    case 'bread': box(g, x, y + 3, 12, 8, c); R(g, x + 1, y + 2, 10, 2, INK); R(g, x + 2, y + 3, 8, 1, '#e3b47a'); R(g, x + 3, y + 6, 1, 3, d); R(g, x + 6, y + 6, 1, 3, d); R(g, x + 9, y + 6, 1, 3, d); break;
    case 'eggs': box(g, x, y + 4, 12, 7, c); for (let i = 0; i < 3; i++) { R(g, x + 1 + i * 4, y + 2, 3, 3, INK); R(g, x + 2 + i * 4, y + 3, 1, 2, '#fffaf0'); } break;
    case 'chips': box(g, x + 1, y + 1, 10, 11, c); R(g, x + 1, y + 1, 10, 2, d); R(g, x + 3, y + 5, 6, 4, '#fff4dc'); break;
    case 'carton': box(g, x + 2, y + 3, 8, 9, c); R(g, x + 3, y, 6, 4, INK); R(g, x + 4, y + 1, 4, 2, '#4f7df0'); R(g, x + 3, y + 6, 6, 3, '#4f7df0'); break;
    case 'tub': box(g, x + 1, y + 4, 10, 8, c); R(g, x, y + 3, 12, 3, INK); R(g, x + 1, y + 4, 10, 1, '#fff4dc'); break;
    case 'apple': K.disc(g, x + 6, y + 7, 5, INK); K.disc(g, x + 6, y + 7, 4, c); R(g, x + 6, y, 1, 3, '#5a3a22'); R(g, x + 7, y + 1, 2, 1, '#3fae5a'); R(g, x + 4, y + 5, 1, 2, '#ffb0a0'); break;
    case 'banana': R(g, x + 1, y + 6, 10, 4, INK); R(g, x + 2, y + 7, 8, 2, c); R(g, x, y + 4, 3, 3, INK); R(g, x + 1, y + 5, 1, 2, c); R(g, x + 9, y + 4, 3, 3, INK); R(g, x + 10, y + 5, 1, 2, '#5a3a22'); break;
    case 'carrot': R(g, x + 1, y + 5, 9, 4, INK); R(g, x + 2, y + 6, 7, 2, c); R(g, x, y + 6, 2, 2, c); R(g, x + 9, y + 3, 3, 6, '#3fae5a'); break;
    case 'lemon': K.disc(g, x + 6, y + 7, 4, INK); K.disc(g, x + 6, y + 7, 3, c); R(g, x + 1, y + 6, 2, 2, c); R(g, x + 9, y + 6, 2, 2, c); break;
    case 'onion': K.disc(g, x + 6, y + 8, 4, INK); K.disc(g, x + 6, y + 8, 3, c); R(g, x + 5, y + 1, 2, 4, '#d9c9a5'); break;
    default: K.disc(g, x + 6, y + 7, 5, INK); K.disc(g, x + 6, y + 7, 4, c); R(g, x + 4, y + 5, 3, 1, '#b9e58a'); R(g, x + 6, y + 8, 3, 1, dark(c));
  }
}
const basket = (n, prod) => { const a = K.sample(PACKED, Math.max(1, n - prod)).concat(K.sample(PRODUCE, Math.min(prod, PRODUCE.length))); return K.shuffle(a).slice(0, n); };
const timerBar = (g, E, f) => K.bar(g, 4, 3, E.W - 8, f);

/* ================= tier 1: the floor ================= */
/** RESTOCK: drag each thing from the crate into ITS gap on the shelf; strays go back in the tote */
function restock(E, ctx) {
  const n = 3 + Math.round(E.d * 4), stray = E.d > .3 ? (E.d > .65 ? 2 : 1) : 0, kinds = K.sample(SHELF, 10), T = 22 + n * 2.2, parts = [];
  const slots = kinds.map((id, i) => ({ id, r: [3 + (i % 5) * 35, 12 + Math.floor(i / 5) * 40, 33, 37], gap: false })); K.sample(slots, n).forEach(s => { s.gap = true; });
  const others = SHELF.filter(i => !kinds.includes(i)), tote = [146, 104, 30, 50];
  const crate = K.shuffle(slots.filter(s => s.gap).map(s => s.id).concat(K.sample(others, stray))).map((id, i) => ({ id, hx: 10 + (i % 4) * 32, hy: 108 + Math.floor(i / 4) * 24, x: 0, y: 0, done: false })); crate.forEach(c => { c.x = c.hx; c.y = c.hy; });
  let t = 0, held = null, errs = 0, left = crate.length, flash = 0, msg = '';
  const target = c => { const s = slots.find(q => q.gap && q.id === c.id); return s ? s.r : tote; };
  const g = { done: false, score: 0,
    update(dt) { t += dt; flash = Math.max(0, flash - dt); K.stepParts(parts, dt); if (!g.done && (left <= 0 || t >= T)) { g.done = true; const placed = crate.length - left; g.score = K.clamp(placed / crate.length * (1 - .12 * errs) * (t < T * .75 ? 1 : .88)); } },
    draw(c) {
      timerBar(c, E, 1 - t / T); R(c, 0, 9, E.W, 86, '#c9b089');
      for (const s of slots) { const [x, y, w, h] = s.r; box(c, x, y, w, h, '#e9dcc0'); R(c, x + 1, y + h - 9, w - 2, 8, '#fff4dc'); K.text(c, ITEMS[s.id].n, x + w / 2, y + h - 7, INK, { align: 'c' });
        if (s.gap) { if (Math.floor(t * 3) % 2) R(c, x + 4, y + 3, w - 8, h - 14, '#f6ecd4'); K.text(c, '?', x + w / 2, y + 9, '#a39a86', { align: 'c', s: 2 }); } else { item(c, s.id, x + 3, y + 5); item(c, s.id, x + 17, y + 5); } }
      box(c, 4, 100, 136, 56, '#b98a52'); R(c, 6, 102, 132, 3, '#8a6238'); K.text(c, 'CRATE', 8, 150, '#5a3a22');
      box(c, tote[0], tote[1], tote[2], tote[3], '#7c8aa0'); K.text(c, 'NOT', tote[0] + 15, tote[1] + 6, '#fff4dc', { align: 'c' }); K.text(c, 'OURS', tote[0] + 15, tote[1] + 13, '#fff4dc', { align: 'c' });
      for (const it of crate) if (!it.done && it !== held) item(c, it.id, it.x, it.y);
      if (held) { item(c, held.id, held.x, held.y); }
      K.drawParts(c, parts); if (flash > 0) K.text(c, msg, 90, 92, BAD, { align: 'c', bg: '#fff4dc' });
    },
    down(x, y) { held = crate.find(c => !c.done && K.hit([c.x, c.y, 12, 12], x, y, 6)) || null; if (held) { held.x = x - 6; held.y = y - 6; } },
    move(x, y) { if (held) { held.x = x - 6; held.y = y - 6; } },
    up(x, y) { if (!held) return; const h = held; held = null; const s = slots.find(q => q.gap && K.hit(q.r, x, y, 2)), inTote = K.hit(tote, x, y, 3), want = slots.find(q => q.gap && q.id === h.id);
      if (s && s.id === h.id) { s.gap = false; h.done = true; left--; K.spark(parts, x, y, GOOD); E.beat(1); }
      else if (inTote && !want) { h.done = true; left--; K.spark(parts, x, y, GOLD); E.beat(1); }
      else { if (s || inTote) { errs++; flash = .9; msg = s ? 'THAT IS ' + ITEMS[s.id].n : 'IT HAS A GAP'; E.beat(0); } h.x = h.hx; h.y = h.hy; } },
    want() { const c = crate.find(q => !q.done); if (!c || held) return { ready: false }; const r = target(c); return { type: 'drag', x: c.x + 6, y: c.y + 6, tx: r[0] + r[2] / 2, ty: r[1] + r[3] / 2 - 4, ready: true }; },
    stats: () => ({ errs }) };
  return g;
}
/** PRODUCE: tap out what has wilted, then sweep the mister over everything that is left */
function produce(E, ctx) {
  const cols = 6, veg = K.sample(PRODUCE, PRODUCE.length), bad = 2 + Math.round(E.d * 3), T = 20, parts = [];
  const cells = []; for (let i = 0; i < 12; i++) cells.push({ id: veg[i % veg.length], x: 3 + (i % cols) * 29, y: 22 + Math.floor(i / cols) * 36, wilt: false, gone: false, wet: false }); K.sample(cells, bad).forEach(c => { c.wilt = true; });
  let t = 0, errs = 0, phase = 0, mx = -9, my = -9, sweeping = false;
  const alive = () => cells.filter(c => !c.gone);
  const g = { done: false, score: 0,
    update(dt) { t += dt; K.stepParts(parts, dt); if (phase === 0 && !cells.some(c => c.wilt && !c.gone)) { phase = 1; E.cap('Now hold and sweep the mister over every crate.'); }
      if (!g.done && (t >= T || (phase === 1 && alive().every(c => c.wet)))) { g.done = true; const culled = cells.filter(c => c.wilt && c.gone).length, wet = alive().filter(c => c.wet).length, live = cells.length - bad; g.score = K.clamp((culled / bad) * .5 + (wet / live) * .5 - errs * .15); } },
    draw(c) {
      timerBar(c, E, 1 - t / T); R(c, 0, 9, E.W, 101, '#3f7a4a'); K.text(c, phase ? 'MIST: HOLD AND SWEEP' : 'TAP WHAT HAS WILTED', 90, 12, '#fff4dc', { align: 'c' });
      for (const q of cells) { box(c, q.x, q.y, 27, 32, '#8a6238'); R(c, q.x + 1, q.y + 1, 25, 30, '#b98a52'); if (q.gone) { K.text(c, '-', q.x + 13, q.y + 13, '#5a3a22', { align: 'c' }); continue; }
        item(c, q.id, q.x + 1, q.y + 3, q.wilt); item(c, q.id, q.x + 13, q.y + 6, q.wilt); item(c, q.id, q.x + 7, q.y + 16, q.wilt);
        if (q.wilt) { R(c, q.x + 4, q.y + 27, 3, 1, '#5a3a22'); R(c, q.x + 18, q.y + 28, 4, 1, '#5a3a22'); R(c, q.x + 11, q.y + 12, 2, 2, '#5a3a22'); } if (q.wet && Math.floor(t * 6 + q.x) % 3 === 0) R(c, q.x + 5 + (Math.floor(t * 9 + q.y) % 16), q.y + 4 + (Math.floor(t * 7) % 20), 1, 1, '#ffffff'); }
      if (phase && sweeping) { box(c, mx - 4, my - 12, 9, 8, '#4f7df0'); for (let i = 0; i < 5; i++) R(c, mx - 6 + i * 3, my - 2 + (i % 2) * 2, 1, 2, '#cfe6ff'); }
      K.drawParts(c, parts);
    },
    hitCell(x, y) { return cells.find(q => !q.gone && K.hit([q.x, q.y, 27, 32], x, y)); },
    down(x, y) { mx = x; my = y; if (phase === 0) { const q = g.hitCell(x, y); if (!q) return; if (q.wilt) { q.gone = true; K.spark(parts, x, y, '#8a6238'); E.beat(1); } else { errs++; K.spark(parts, x, y, BAD); E.beat(0); E.cap('That one was fine! Only the brown, droopy ones.'); } } else { sweeping = true; g.move(x, y); } },
    move(x, y) { const x0 = mx, y0 = my; mx = x; my = y; if (phase === 1 && sweeping) { const n = Math.max(1, Math.ceil(Math.hypot(x - x0, y - y0) / 5)); for (let i = 1; i <= n; i++) { const px = x0 + (x - x0) * i / n, py = y0 + (y - y0) * i / n, q = g.hitCell(px, py); if (q && !q.wet) { q.wet = true; K.spark(parts, px, py, '#cfe6ff', 3); } } } },
    up() { sweeping = false; },
    want() { if (phase === 0) { const q = cells.find(c => c.wilt && !c.gone); return q ? { type: 'tap', x: q.x + 13, y: q.y + 16, ready: true } : { ready: false }; }
      const dry = alive().filter(c => !c.wet); if (!dry.length || sweeping) return { ready: false }; const y = dry[0].y + 16; return { type: 'drag', x: 4, y, tx: 176, ty: y, ready: true }; },
    stats: () => ({ errs }) };
  return g;
}
/** CARTS: push the cart train across the car park; tap a lane to steer into strays and around trouble */
function carts(E, ctx) {
  const LY = [34, 60, 86], T = 19, speed = 46 + E.d * 30, total = 5 + Math.round(E.d * 3), obs = [], parts = []; let x0 = 0;
  for (let i = 0; i < total; i++) obs.push({ k: 'cart', x: 150 + i * (T - 4) * speed / total + K.rnd(-10, 10), l: K.irnd(0, 2), hit: false });
  const nb = 3 + Math.round(E.d * 5); for (let i = 0; i < nb; i++) { const x = 190 + K.rnd(0, (T - 5) * speed), l = K.irnd(0, 2); if (!obs.some(o => Math.abs(o.x - x) < 30 && o.l === l)) obs.push({ k: K.pick(['cone', 'puddle', 'car']), x, l, hit: false }); }
  let t = 0, lane = 1, y = LY[1], got = 0, bumps = 0, shake = 0;
  const g = { done: false, score: 0,
    update(dt) { t += dt; x0 += speed * dt; y += (LY[lane] - y) * Math.min(1, dt * 12); shake = Math.max(0, shake - dt); K.stepParts(parts, dt);
      for (const o of obs) { const sx = o.x - x0; if (!o.hit && sx < 46 && sx > 26 && o.l === lane) { o.hit = true; if (o.k === 'cart') { got++; K.spark(parts, 44, y, GOOD); E.beat(1); } else { bumps++; shake = .35; K.spark(parts, 44, y, BAD); E.beat(0); } } }
      if (!g.done && t >= T) { g.done = true; g.score = K.clamp(got / total - bumps * .12); } },
    draw(c) {
      timerBar(c, E, 1 - t / T); R(c, 0, 9, E.W, 101, '#6f7480'); for (let i = 0; i < 3; i++) for (let k = 0; k < 8; k++) R(c, ((k * 30 - x0) % 240 + 240) % 240 - 20, LY[i] + 13, 14, 1, '#9aa0ab');
      K.text(c, 'CARTS ' + got + '/' + total, 4, 12, '#fff4dc');
      for (const o of obs) { const sx = o.x - x0; if (sx < -20 || sx > 190 || (o.hit && o.k === 'cart')) continue; const oy = LY[o.l];
        if (o.k === 'cart') cartPic(c, sx, oy); else if (o.k === 'cone') { R(c, sx + 2, oy + 9, 9, 2, INK); R(c, sx + 4, oy + 2, 5, 7, '#f08a2f'); R(c, sx + 4, oy + 5, 5, 1, '#fff4dc'); } else if (o.k === 'puddle') { R(c, sx, oy + 7, 16, 4, '#4f7df0'); R(c, sx + 3, oy + 6, 9, 1, '#9cc0ff'); } else { box(c, sx, oy, 22, 12, '#c8452f'); R(c, sx + 4, oy + 2, 8, 4, '#cfe6ff'); R(c, sx + 2, oy + 11, 4, 2, INK); R(c, sx + 15, oy + 11, 4, 2, INK); } }
      const sh = shake > 0 ? Math.round(Math.sin(t * 60) * 2) : 0; for (let i = Math.min(got, 5); i >= 0; i--) cartPic(c, 30 - i * 7 + sh, y, i === 0);
      K.face(c, 2, y - 2, 77, bumps ? -1 : 1); K.drawParts(c, parts);
    },
    down(x, yy) { lane = yy < 50 ? 0 : yy < 76 ? 1 : 2; },
    want() { const ahead = obs.filter(o => !o.hit && o.x - x0 > 30 && o.x - x0 < 100).sort((a, b) => a.x - b.x); let aim = lane; const c = ahead.find(o => o.k === 'cart'), blockers = ahead.filter(o => o.k !== 'cart' && o.x - x0 < 75);
      if (c && !blockers.some(b => b.l === c.l && b.x < c.x)) aim = c.l; if (blockers.some(b => b.l === aim)) aim = [0, 1, 2].find(l => !blockers.some(b => b.l === l)) ?? aim;
      return aim === lane ? { ready: false } : { type: 'tap', x: 120, y: LY[aim] + 4, ready: true }; },
    stats: () => ({ got, bumps }) };
  return g;
}
function cartPic(g, x, y, front) { x = Math.round(x); y = Math.round(y); R(g, x, y + 2, 14, 8, INK); R(g, x + 1, y + 3, 12, 6, front ? '#d9d4cc' : '#b9b2a2'); for (let i = 0; i < 3; i++) R(g, x + 3 + i * 4, y + 3, 1, 6, '#8a8f99'); R(g, x + 2, y + 11, 2, 2, INK); R(g, x + 10, y + 11, 2, 2, INK); R(g, x - 2, y + 1, 3, 1, '#3fae5a'); }

/* ================= tier 2: lane one ================= */
/** SCAN: drag each thing over the scanner glass and into the bagging bay; loose produce goes on the scale, then pick what it is */
function scan(E, ctx) {
  const n = 5 + Math.round(E.d * 5), ids = (ctx.data && ctx.data.items) || basket(n, 1 + Math.round(E.d * 2.4)), T = 12 + ids.length * 3.4, parts = [], seed = (ctx.data && ctx.data.seed) || K.irnd(1, 9999);
  const SC = [78, 88, 34, 24], SCALE = [30, 118, 40, 34], BAG = [124, 60, 52, 92];
  const q = ids.map((id, i) => ({ id, x: 6, y: 50, scanned: false, done: false }));
  let t = 0, cur = 0, held = false, errs = 0, total = 0, beep = 0, msg = '', msgT = 0, ask = null, askBtns = [];
  const top = () => q[cur], home = () => { const c = top(); if (c) { c.x = 40; c.y = 46; } };
  home();
  const say = (s, bad) => { msg = s; msgT = 1; if (bad) { errs++; E.beat(0); } };
  const finishItem = c => { c.done = true; total += ITEMS[c.id].p; cur++; home(); K.spark(parts, BAG[0] + 26, BAG[1] + 40, GOOD); E.beat(1); E.prog(cur, q.length); };
  const g = { done: false, score: 0,
    update(dt) { t += dt; beep = Math.max(0, beep - dt); msgT = Math.max(0, msgT - dt); K.stepParts(parts, dt); if (!g.done && (cur >= q.length || t >= T)) { g.done = true; g.score = K.clamp(cur / q.length * (1 - .1 * errs) * (t < T * .8 ? 1 : .9)); } },
    draw(c) {
      timerBar(c, E, 1 - t / T); K.face(c, 4, 10, seed, t > T * .75 ? -1 : t > T * .5 ? 0 : 1); box(c, 104, 9, 72, 13, '#1f2b22'); K.text(c, 'TOTAL ' + K.money(total), 172, 13, '#7dff9a', { align: 'r' });
      K.text(c, (q.length - cur) + ' LEFT', 20, 14, INK);
      box(c, 0, 40, 122, 26, '#3a3d46'); for (let i = 0; i < 9; i++) R(c, (i * 14 + Math.floor(t * 20)) % 120, 42, 2, 22, '#4a4e59');
      for (let i = Math.min(q.length - 1, cur + 3); i > cur; i--) item(c, q[i].id, 40 - (i - cur) * 13, 46);
      box(c, SC[0], SC[1], SC[2], SC[3], beep > 0 ? '#c9ffd6' : '#20242c'); R(c, SC[0] + 4, SC[1] + 11, SC[2] - 8, 1, beep > 0 ? GOOD : '#e0352e'); K.text(c, 'SCAN', SC[0] + SC[2] / 2, SC[1] + SC[3] + 3, INK, { align: 'c' });
      box(c, SCALE[0], SCALE[1], SCALE[2], SCALE[3], '#d9d4cc'); R(c, SCALE[0] + 4, SCALE[1] + 4, SCALE[2] - 8, SCALE[3] - 16, '#eef2f5'); K.text(c, 'SCALE', SCALE[0] + SCALE[2] / 2, SCALE[1] + SCALE[3] - 9, INK, { align: 'c' });
      box(c, BAG[0], BAG[1], BAG[2], BAG[3], '#c9a56a'); R(c, BAG[0] + 3, BAG[1] + 3, BAG[2] - 6, 6, '#a98248'); K.text(c, 'BAGS', BAG[0] + BAG[2] / 2, BAG[1] + BAG[3] - 9, '#5a3a22', { align: 'c' });
      q.slice(Math.max(0, cur - 6), cur).forEach((d, i) => item(c, d.id, BAG[0] + 5 + (i % 3) * 15, BAG[1] + 58 - Math.floor(i / 3) * 14));
      const c0 = top(); if (c0 && !ask) { item(c, c0.id, c0.x, c0.y); if (!ITEMS[c0.id].plu && !c0.scanned) { R(c, c0.x + 3, c0.y + 13, 6, 3, '#fff'); for (let i = 0; i < 3; i++) R(c, c0.x + 3 + i * 2, c0.y + 13, 1, 3, INK); } if (c0.scanned) K.text(c, 'OK', c0.x + 6, c0.y - 7, GOOD, { align: 'c' }); }
      if (ask) { item(c, ask.id, SCALE[0] + 14, SCALE[1] + 6); K.card(c, 76, 116, 46, 40); K.text(c, 'WHAT IS IT?', 99, 119, INK, { align: 'c' }); askBtns.forEach(b => K.btn(c, b.r, ITEMS[b.id].n)); }
      K.drawParts(c, parts); if (msgT > 0) K.text(c, msg, 62, 30, BAD, { align: 'c', bg: '#fff4dc' });
    },
    down(x, y) { if (ask) { const b = askBtns.find(q2 => K.hit(q2.r, x, y, 1)); if (!b) return; if (b.id === ask.id) { const c = ask; ask = null; finishItem(c); } else say('NOT ' + ITEMS[b.id].n, true); return; }
      const c = top(); if (c && K.hit([c.x, c.y, 12, 12], x, y, 8)) held = true; },
    move(x, y) { const c = top(); if (!held || !c) return; c.x = x - 6; c.y = y - 6; if (!c.scanned && !ITEMS[c.id].plu && K.hit(SC, x, y)) { c.scanned = true; beep = .25; E.beat(1); } },
    up(x, y) { const c = top(); if (!held || !c) return; held = false; const plu = ITEMS[c.id].plu;
      if (K.hit(BAG, x, y, 2)) { if (plu) { say('WEIGH IT FIRST', true); home(); } else if (!c.scanned) { say('NOT SCANNED!', true); home(); } else finishItem(c); }
      else if (K.hit(SCALE, x, y, 2)) { if (!plu) { say('IT HAS A BARCODE', false); home(); } else { ask = c; const opts = K.shuffle([c.id].concat(K.sample(PRODUCE.filter(p => p !== c.id), E.d > .5 ? 2 : 1))); askBtns = opts.map((id, i) => ({ id, r: [79, 127 + i * 10 - (opts.length > 2 ? 1 : 0), 40, 8] })); } }
      else if (!c.scanned) home(); },
    want() { const c = top(); if (!c) return { ready: false }; if (ask) { const b = askBtns.find(q2 => q2.id === ask.id); return { type: 'tap', x: b.r[0] + 20, y: b.r[1] + 4, ready: true }; } if (held) return { ready: false };
      return ITEMS[c.id].plu ? { type: 'drag', x: c.x + 6, y: c.y + 6, tx: SCALE[0] + 20, ty: SCALE[1] + 12, ready: true } : { type: 'drag', x: c.x + 6, y: c.y + 6, via: [[SC[0] + 17, SC[1] + 12]], tx: BAG[0] + 26, ty: BAG[1] + 40, ready: true }; },
    stats: () => ({ errs, total }) };
  E.prog(0, q.length); return g;
}
/** BAG: pack three bags. Heavy low, soft on top, cold in the blue bag */
function bag(E, ctx) {
  const n = 6 + Math.round(E.d * 4); let ids = (ctx.data && ctx.data.items && ctx.data.items.slice(0, 10)) || basket(n, 1);
  { let cold = 0; ids = ids.filter(id => !ITEMS[id].cold || ++cold <= 3); let rest = ids.filter(id => !ITEMS[id].cold); while (rest.length > 8) { ids.splice(ids.indexOf(rest.pop()), 1); } }
  const T = 14 + ids.length * 2.6, parts = [], BAGS = [{ k: 'a', r: [8, 70, 48, 86], cap: 4, cold: false, s: [] }, { k: 'b', r: [66, 70, 48, 86], cap: 4, cold: false, s: [] }, { k: 'c', r: [124, 70, 48, 86], cap: 3, cold: true, s: [] }];
  const tray = ids.map((id, i) => ({ id, hx: 8 + (i % 5) * 34, hy: 24 + Math.floor(i / 5) * 20, x: 0, y: 0, done: false })); tray.forEach(c => { c.x = c.hx; c.y = c.hy; });
  let t = 0, held = null, errs = 0, msg = '', msgT = 0, left = tray.length;
  const rank = id => (ITEMS[id].frag ? 0 : ITEMS[id].w);
  const say = s => { msg = s; msgT = 1.2; errs++; E.beat(0); };
  const g = { done: false, score: 0,
    update(dt) { t += dt; msgT = Math.max(0, msgT - dt); K.stepParts(parts, dt); if (!g.done && (left <= 0 || t >= T)) { g.done = true; g.score = K.clamp((tray.length - left - errs * 1.4) / tray.length * (t < T * .8 ? 1 : .9)); } },
    draw(c) {
      timerBar(c, E, 1 - t / T); K.text(c, 'HEAVY LOW  SOFT ON TOP  COLD IN BLUE', 90, 10, INK, { align: 'c' }); box(c, 4, 18, 172, 46, '#d9d4cc');
      for (const b of BAGS) { const [x, y, w, h] = b.r; box(c, x, y, w, h, b.cold ? '#7fb2e8' : '#c9a56a'); R(c, x + 3, y + 3, w - 6, 5, b.cold ? '#5a8fc9' : '#a98248'); K.text(c, b.cold ? 'COLD' : 'BAG', x + w / 2, y + h - 8, b.cold ? '#17365a' : '#5a3a22', { align: 'c' });
        b.s.forEach((d, i) => { const yy = y + h - 24 - i * 15; R(c, x + 6, yy + 12, w - 12, 1, '#00000022'); item(c, d.id, x + w / 2 - 6, yy); if (d.bad) K.text(c, '!', x + w - 8, yy + 3, BAD, { s: 2 }); });
        for (let i = b.s.length; i < b.cap; i++) R(c, x + w / 2 - 3, y + h - 18 - i * 15, 6, 1, '#00000022'); }
      for (const it of tray) if (!it.done && it !== held) { item(c, it.id, it.x, it.y); K.text(c, ITEMS[it.id].frag ? 'SOFT' : ITEMS[it.id].cold ? 'COLD' : ['', 'LIGHT', 'MID', 'HEAVY'][ITEMS[it.id].w], it.x + 6, it.y + 13, ITEMS[it.id].cold ? '#2a5fa8' : '#6b6456', { align: 'c' }); }
      if (held) item(c, held.id, held.x, held.y); K.drawParts(c, parts); if (msgT > 0) K.text(c, msg, 90, 66, BAD, { align: 'c', bg: '#fff4dc' });
    },
    down(x, y) { held = tray.find(c => !c.done && K.hit([c.x, c.y, 12, 14], x, y, 7)) || null; if (held) g.move(x, y); },
    move(x, y) { if (held) { held.x = x - 6; held.y = y - 6; } },
    up(x, y) { if (!held) return; const h = held; held = null; const b = BAGS.find(q => K.hit(q.r, x, y, 3)); if (!b || b.s.length >= b.cap) { if (b) { msg = 'THAT BAG IS FULL'; msgT = 1; } h.x = h.hx; h.y = h.hy; return; }
      const it = ITEMS[h.id], topIt = b.s[b.s.length - 1]; let bad = false;
      if (!!it.cold !== b.cold) { bad = true; say(it.cold ? 'IT WILL MELT IN THERE' : 'NOT IN THE COLD BAG'); } else if (topIt && !b.cold && rank(h.id) > rank(topIt.id)) { bad = true; say(ITEMS[topIt.id].n + ' GOT SQUASHED'); }
      b.s.push({ id: h.id, bad }); h.done = true; left--; if (!bad) { K.spark(parts, x, y, GOOD); E.beat(1); } },
    want() { if (held) return { ready: false }; const open = tray.filter(c => !c.done); if (!open.length) return { ready: false };
      const cold = open.find(c => ITEMS[c.id].cold); if (cold) { const b = BAGS[2]; return { type: 'drag', x: cold.x + 6, y: cold.y + 6, tx: b.r[0] + 24, ty: b.r[1] + 30, ready: true }; }
      const next = open.slice().sort((a, b) => rank(b.id) - rank(a.id))[0], b = BAGS[0].s.length < 4 ? BAGS[0] : BAGS[1]; return { type: 'drag', x: next.x + 6, y: next.y + 6, tx: b.r[0] + 24, ty: b.r[1] + 30, ready: true }; },
    stats: () => ({ errs }) };
  return g;
}
/** CHANGE: the customer pays cash; count the change back out of the drawer */
function change(E, ctx) {
  const rounds = E.d > .5 ? 3 : 2, DEN = [[500, '$5', '#7fbf8a'], [100, '$1', '#9fd3a8'], [25, '25C', '#d9d4cc'], [10, '10C', '#cfc9bd'], [5, '5C', '#c9a56a']], per = 13 - E.d * 3, parts = [];
  const btn = i => [6 + i * 34, 122, 32, 30]; let r = 0, t = 0, due = 0, paid = 0, given = 0, errs = 0, sum = 0, flash = 0, good = 0, seed = K.irnd(1, 9999);
  const next = () => { const cents = E.d > .4 ? 5 : 25, total = K.irnd(2, 17) * 100 + K.irnd(0, 100 / cents - 1) * cents; const note = [500, 1000, 2000].find(n => n > total) || 2000; due = note - total; paid = note; sum = total; given = 0; t = 0; seed = K.irnd(1, 9999); if (due === 0) next(); };
  next();
  const g = { done: false, score: 0,
    update(dt) { if (g.done) return; t += dt; flash = Math.max(0, flash - dt); K.stepParts(parts, dt);
      if (given === due || t >= per) { if (given === due) { good += Math.max(.5, 1 - errs * .2); E.beat(1); } errs = 0; r++; E.prog(r, rounds); if (r >= rounds) { g.done = true; g.score = K.clamp(good / rounds); } else next(); } },
    draw(c) {
      timerBar(c, E, 1 - t / per); K.face(c, 6, 12, seed, t > per * .7 ? -1 : 0); K.bubble(c, 22, 10, 96, ['TOTAL ' + K.money(sum / 100), 'HERE IS ' + K.money(paid / 100)]);
      box(c, 122, 10, 54, 30, '#1f2b22'); K.text(c, 'CHANGE DUE', 149, 14, '#7dff9a', { align: 'c' }); K.text(c, K.money(due / 100), 149, 24, '#7dff9a', { align: 'c', s: 2 });
      K.card(c, 6, 52, 168, 50); K.text(c, 'COUNTED BACK', 90, 56, INK, { align: 'c' }); K.text(c, K.money(given / 100), 90, 68, flash > 0 ? BAD : given === due ? GOOD : INK, { align: 'c', s: 3 }); K.text(c, flash > 0 ? 'TOO MUCH! START AGAIN' : 'STILL TO GIVE ' + K.money((due - given) / 100), 90, 90, flash > 0 ? BAD : '#6b6456', { align: 'c' });
      box(c, 2, 112, 176, 46, '#5a3a22'); DEN.forEach((d, i) => { const b = btn(i); R(c, b[0], b[1] + 1, b[2], b[3], INK); box(c, b[0], b[1], b[2], b[3], d[2]); K.text(c, d[1], b[0] + 16, b[1] + 12, INK, { align: 'c', s: d[0] >= 100 ? 2 : 1 }); });
      K.drawParts(c, parts);
    },
    down(x, y) { const i = DEN.findIndex((d, k) => K.hit(btn(k), x, y)); if (i < 0) return; if (given + DEN[i][0] > due) { errs++; given = 0; flash = .8; E.beat(0); } else { given += DEN[i][0]; K.spark(parts, x, y, GOLD, 3); } },
    want() { const i = DEN.findIndex(d => d[0] <= due - given); if (i < 0 || given === due) return { ready: false }; const b = btn(i); return { type: 'tap', x: b[0] + 16, y: b[1] + 15, ready: true }; },
    stats: () => ({ rounds }) };
  E.prog(0, rounds); return g;
}

/* ================= tier 3: department lead ================= */
/** ORDER: the truck order. need = sells per day x days until the truck, minus what is on the shelf */
function truckOrder(E, ctx) {
  const rowsN = E.d > .6 ? 5 : 4, days = K.pick([2, 3]), T = 30 + rowsN * 5, parts = [];
  const rows = K.sample([...new Set(SHELF.concat(['milk', 'bread', 'eggs']))], rowsN).map((id, i) => { const sells = K.irnd(2, 6), sale = E.d > .5 && i === 1, need0 = sells * days * (sale ? 2 : 1), stock = K.irnd(0, Math.max(1, Math.floor(need0 * .6))) & ~1; return { id, sells, sale, stock, need: Math.max(2, (need0 - stock + 1) & ~1), q: 0, y: 30 + i * 22 }; });
  const SEND = [116, 30 + rowsN * 22 + 2, 58, 16]; let t = 0, sent = false;
  const minus = r => [112, r.y + 2, 16, 16], plus = r => [158, r.y + 2, 16, 16];
  const fin = () => { g.done = true; g.score = K.clamp(rows.reduce((a, r) => a + Math.max(0, 1 - Math.abs(r.q - r.need) / Math.max(4, r.need)), 0) / rows.length * (sent && t < T * .85 ? 1 : .9)); };
  const g = { done: false, score: 0,
    update(dt) { t += dt; K.stepParts(parts, dt); if (!g.done && (sent || t >= T)) fin(); },
    draw(c) {
      timerBar(c, E, 1 - t / T); K.card(c, 2, 8, 176, E.H - 10); K.text(c, 'TRUCK ORDER', 6, 12, INK); K.text(c, 'NEXT TRUCK IN ' + days + ' DAYS', 174, 12, '#b8452f', { align: 'r' });
      K.text(c, 'ITEM     HAVE  SELLS/DAY     ORDER', 6, 22, '#6b6456');
      for (const r of rows) { R(c, 4, r.y + 20, 172, 1, '#d9cfb5'); item(c, r.id, 5, r.y + 4); K.text(c, ITEMS[r.id].n, 20, r.y + 4, INK); if (r.sale) K.text(c, 'ON SALE: SELLS DOUBLE', 20, r.y + 12, '#b8452f'); K.text(c, String(r.stock), 62, r.y + (r.sale ? 4 : 8), INK, { align: 'r' }); K.text(c, String(r.sells), 92, r.y + (r.sale ? 4 : 8), INK, { align: 'r' });
        K.btn(c, minus(r), '-'); K.btn(c, plus(r), '+'); K.text(c, String(r.q), 143, r.y + 6, INK, { align: 'c', s: 2 }); }
      K.btn(c, SEND, 'SEND ORDER', { col: '#bfe3a8' }); K.para(c, 'ORDER = SELLS X DAYS, MINUS WHAT WE HAVE', 6, SEND[1] + 2, 26, '#6b6456'); K.drawParts(c, parts);
    },
    down(x, y) { for (const r of rows) { if (K.hit(plus(r), x, y, 2)) { r.q = Math.min(40, r.q + 2); return; } if (K.hit(minus(r), x, y, 2)) { r.q = Math.max(0, r.q - 2); return; } } if (K.hit(SEND, x, y, 2)) { sent = true; E.beat(1); } },
    want() { for (const r of rows) { if (r.q < r.need) { const b = plus(r); return { type: 'tap', x: b[0] + 8, y: b[1] + 8, ready: true }; } if (r.q > r.need) { const b = minus(r); return { type: 'tap', x: b[0] + 8, y: b[1] + 8, ready: true }; } } return sent ? { ready: false } : { type: 'tap', x: SEND[0] + 29, y: SEND[1] + 8, ready: true }; },
    stats: () => ({ off: rows.reduce((a, r) => a + Math.abs(r.q - r.need), 0) }) };
  return g;
}
/** REFUND: the service desk. Read the receipt and the item, then make the call the policy asks for */
function refund(E, ctx) {
  const n = E.d > .5 ? 5 : 4, per = 11 - E.d * 3, WHY = { 0: ['I CHANGED MY MIND.', 'WE HAD TWO ALREADY.', 'WRONG ONE, SORRY.'], 1: ['IT WAS OFF WHEN I OPENED IT.', 'THE SEAL WAS BROKEN.', 'IT LEAKED IN THE BAG.'] };
  const mk = () => { const id = K.pick(PACKED), receipt = Math.random() < .7, days = K.pick([1, 2, 3, 5, 9, 12, 16, 21, 30]), faulty = Math.random() < .35, opened = faulty || Math.random() < .35;
    const ans = receipt && days <= 14 && (!opened || faulty) ? 0 : !receipt && !opened ? 1 : 2; return { id, receipt, days, faulty, opened, ans, seed: K.irnd(1, 9999), say: K.pick(WHY[faulty ? 1 : 0]) }; };
  const cases = []; while (cases.length < n) { const c = mk(); if (cases.filter(q => q.ans === c.ans).length < 2 || cases.length >= 3) cases.push(c); }
  let i = 0, t = 0, good = 0, wait = 0, last = null;
  const flash = E.bins(['Refund', 'Exchange', 'Sorry, no'], k => { if (g.done || wait > 0) return; const c = cases[i], ok = k === c.ans; flash(k, ok); if (ok) good++; E.beat(ok ? 1 : 0); last = ok; wait = .7; if (!ok) E.cap('Policy says: ' + ['refund', 'exchange only', 'sorry, no'][c.ans] + '.'); });
  const g = { done: false, score: 0,
    update(dt) { if (g.done) return; if (wait > 0) { wait -= dt; if (wait <= 0) { i++; t = 0; last = null; E.cap(''); E.prog(i, n); if (i >= n) { g.done = true; g.score = good / n; } } return; } t += dt; if (t >= per) { last = false; wait = .5; } },
    draw(c) {
      const q = cases[Math.min(i, n - 1)]; timerBar(c, E, 1 - t / per); K.face(c, 5, 12, q.seed, last === false ? -1 : last ? 1 : 0); K.bubble(c, 20, 10, 100, K.wrap(q.say, 23));
      K.card(c, 4, 38, 82, 68); item(c, q.id, 9, 43); K.text(c, ITEMS[q.id].n, 24, 46, INK); K.text(c, q.faulty ? 'FAULTY' : q.opened ? 'OPENED' : 'SEALED', 9, 60, q.faulty ? BAD : q.opened ? '#b8452f' : GOOD);
      if (q.receipt) { box(c, 9, 70, 72, 32, '#ffffff'); K.text(c, 'RECEIPT', 13, 74, INK); K.text(c, K.money(ITEMS[q.id].p), 77, 74, INK, { align: 'r' }); K.text(c, q.days + (q.days === 1 ? ' DAY AGO' : ' DAYS AGO'), 13, 84, q.days > 14 ? BAD : INK); K.text(c, 'FRESHWAY', 13, 94, '#a39a86'); } else K.text(c, 'NO RECEIPT', 13, 82, BAD);
      K.card(c, 90, 38, 86, 68, '#eaf6fb'); K.text(c, 'THE POLICY', 133, 42, INK, { align: 'c' }); K.para(c, 'REFUND: RECEIPT, 14 DAYS, SEALED OR FAULTY.', 93, 51, 20, INK); K.para(c, 'EXCHANGE: NO RECEIPT BUT SEALED.', 93, 71, 20, INK); K.para(c, 'ELSE: SORRY, NO.', 93, 85, 20, INK);
    },
    want() { return wait > 0 || g.done ? { ready: false } : { type: 'bin', i: cases[i].ans, ready: true }; },
    stats: () => ({ good, n }) };
  E.prog(0, n); return g;
}

/* ================= the job ================= */
const SPEC = {
  job: 'grocery_clerk',
  tiers: [
    { name: 'Shelf Stocker', does: 'Fill the gaps, keep the produce honest, bring the carts home',
      tease: [{ who: 'bex', text: 'Lane two is mine. Lane one is waiting for somebody. Could be you.' }, { who: 'hollis', text: 'Scanner is not hard. Bagging is hard. Heavy to light. You will see.' }, { who: 'priya', text: 'Learn the floor first. You cannot ring up what you cannot find.' }, { who: 'bex', text: 'And the crowd goes wild: a perfect bag. One day you will know the feeling.' }] },
    { name: 'Cashier', does: 'Lane one: scan, weigh, bag heavy to light, count the change back', welcome: { by: 'bex', text: 'Lane one is yours. I will talk you through the scanner, the bags and the change. First ones are practice.' },
      tease: [{ who: 'hollis', text: 'The truck order was in my head for thirty-one years. It wants a new head.' }, { who: 'priya', text: 'The service desk is all judgment. I am watching how you handle a queue.' }, { who: 'hollis', text: 'Order too much bread, you eat bread all week. Ask me how I know.' }, { who: 'priya', text: 'One day you write the order and I get a lunch break. Imagine.' }] },
    { name: 'Department Lead', does: 'The truck order and the service desk: your arithmetic, your call', welcome: { by: 'hollis', text: 'Thirty-one years the order sheet lived in my head. Today it moves into yours. I will show you once.' } } ],
  tasks: [
    { id: 'cull_produce', name: 'Check the Produce', station: 'produce_stand', minutes: 4, anim: 'work', bonus: .75 },
    { id: 'bag_up', name: 'Bag It', station: 'till', minutes: 2, anim: 'work', bonus: .75, tier: 2 },
    { id: 'take_cash', name: 'Count the Change', station: 'till', minutes: 1, anim: 'work', bonus: .5, tier: 2 },
    { id: 'count_float', name: 'Count the Float', station: 'till', minutes: 4, anim: 'work', bonus: .75, tier: 2 },
    { id: 'truck_order', name: 'Write the Truck Order', station: 'stockroom', minutes: 8, anim: 'work', bonus: 2, tier: 3 },
    { id: 'service_desk', name: 'Service Desk', station: 'till', minutes: 5, anim: 'talk', bonus: 1.5, tier: 3 },
  ],
  games: {
    restock: { teach: { by: 'hollis', lines: ['Every thing in the crate has one gap on the shelf.', 'Drag it into its own gap: match the picture.', 'Not ours? Blue tote. Somebody always leaves a stray.'] }, title: 'Fill the Gaps', hint: 'Drag each thing from the crate into its own gap. Strays go in the blue tote.', tier: 1, tall: true, icon: 'ui.star', make: restock },
    produce: { teach: { by: 'hollis', lines: ['Look for brown, limp or spotted. Tap those out.', 'Then hold and sweep the mister over what is left.', 'Never throw out a good one. Priya counts.'] }, title: 'Produce Check', hint: 'Tap out what has wilted. Then hold and sweep the mister over the rest.', tier: 1, make: produce },
    carts: { teach: { by: 'bex', lines: ['Tap a lane to steer your train of carts.', 'Run over stray carts to hook them on.', 'Miss everything that is not a cart.'] }, title: 'Cart Train', hint: 'Tap a lane to steer. Pick up the stray carts, miss everything else.', tier: 1, make: carts },
    scan: { teach: { by: 'bex', lines: ['Drag each thing over the scanner.', 'Loose fruit and veg has no code: put it on the scale.', 'Then it goes on into the bags.'] }, title: 'Lane One', hint: 'Drag each thing over the scanner into the bags. Loose produce goes on the scale.', tier: 2, tall: true, make: scan },
    bag: { teach: { by: 'hollis', lines: ['Heavy things at the bottom of the bag.', 'Soft things on top: bread, eggs, berries.', 'Anything cold goes in the blue bag.'] }, title: 'Heavy to Light', hint: 'Drag into the bags: heavy low, soft on top, cold in the blue bag.', tier: 2, tall: true, make: bag },
    change: { teach: { by: 'bex', lines: ['The till shows what they are owed.', 'Tap notes and coins until it matches to the cent.', 'Fewest pieces is kindest. Then hand it over.'] }, title: 'Count It Back', hint: 'Tap notes and coins until the change is exact.', tier: 2, tall: true, make: change },
    order: { teach: { by: 'hollis', lines: ['For each line: sells a day, times the days until the truck.', 'Take away what is on the shelf now. That is the order.', 'Too much bread goes stale. Too little and Priya hears about it.'] }, title: 'The Truck Order', hint: 'Order = sells per day x days to the truck, minus what we have. Then send.', tier: 3, tall: true, make: truckOrder },
    refund: { teach: { by: 'priya', lines: ['Read the receipt, then look at what they brought back.', 'The policy card says which call is right. Read it every time.', 'Make the call it asks for. Stay kind either way.'] }, title: 'Service Desk', hint: 'Read the receipt and the item. Make the call the policy asks for.', tier: 3, make: refund },
  },
  /* ROUND 2: the training day (first shift ever) and the words at the first clock-in of a new tier */
  firstDay: { by: 'priya', hello: 'First day. Hollis shows you the shelves, Bex shows you the lot. I only watch. Mostly.',
    phases: { open: 'Before the doors we face the shelves. Take the crate, find each gap. No hurry today.', morning: 'Doors are open. Same work, with people in the way. Smile, keep going.',
      rush: 'Lunch crowd. The lanes are Bex and Hollis today: you keep the floor full for them.', lull: 'The quiet hour. Check the produce properly now, while nobody is watching you do it.', close: 'Nearly done. Carts home, shelves faced, and that is a day. A good one.' },
    bye: 'That was a real first day.' },
  shift(level, h) {
    const t = h.tier, s = h.s, d = (level - 1) / 3;
    const gap = () => ({ title: 'Empty shelf', steps: [s('fetch_crate', { any: 1, carry: 'box' }), s('restock_shelf', { any: 1, game: 'restock' })] });
    const veg = name => ({ title: name || 'Sad lettuce', steps: [s('cull_produce', { any: 1, game: 'produce' })] });
    const lot = name => ({ title: name || 'Stray carts', steps: [s('collect_carts', { any: 1, game: 'carts' })] });
    const cust = () => { const n = 5 + Math.round(d * 4) + (Math.random() < .3 ? 2 : 0), items = basket(n, 1 + Math.round(d * 2)), seed = h.K.irnd(1, 9999), cash = Math.random() < .4;
      return { title: cash ? 'Customer (paying cash)' : 'Customer at lane one', custAt: { tag: 'till' }, steps: [s('checkout', { game: 'scan', data: { items, seed } }), s('bag_up', { game: 'bag', data: { items } }), cash && s('take_cash', { game: 'change' })] }; };
    const desk = () => ({ title: 'Somebody at the service desk', custAt: { tag: 'till' }, steps: [s('service_desk', { game: 'refund' })] });
    return [
      { id: 'open', name: 'Before the doors', share: .13, say: t >= 3 ? 'Priya: "Doors in ten. Your floor, your order sheet. I am only here for the coffee."' : t === 2 ? 'Priya: "Doors in ten. Float counted, lane one is yours."' : 'Priya: "Doors in ten. The truck left six crates. Hollis will show you once."',
        must: [{ id: 'truck', make: () => ({ title: 'The morning delivery', steps: [s('fetch_crate', { any: 1, carry: 'box' }), s('restock_shelf', { any: 1, game: 'restock' })] }) }, { id: 'veg', make: () => veg('Produce before the doors') }, { id: 'float', tier: 2, make: () => ({ title: 'Lane one: the float', steps: [s('count_float', { game: 'change' })] }) }] },
      { id: 'morning', name: 'Morning stock', share: .24, say: 'Hollis: "Mornings are for gaps. Find them before a customer does."',
        stream: [{ id: 'gap', every: [14, 20], first: 1, make: gap }, { id: 'cust', tier: 2, every: [20, 28], first: 6, max: 1, patience: 121, make: cust }, { id: 'carts', every: [999, 999], first: 30, limit: 1, make: () => lot() }, { id: 'veg', filler: 1, make: () => veg() }] },
      { id: 'rush', name: 'Lunch rush', share: .3, say: t >= 2 ? 'Bex: "And here they come. Lane one, you are up!"' : 'Bex: "Lunch crowd! Keep those shelves alive out there."',
        stream: [{ id: 'cust', tier: 2, every: [9, 13], first: 1, max: 2, patience: 110, make: cust }, { id: 'gap', every: t >= 2 ? [26, 34] : [9, 13], first: t >= 2 ? 12 : 1, max: 2, make: gap }, { id: 'carts', every: [999, 999], first: t >= 2 ? 999 : 25, limit: 1, make: () => lot('Carts all over the car park') }, { id: 'veg', filler: 1, make: () => veg('Produce took a beating') }] },
      { id: 'lull', name: 'The quiet hour', share: .19, say: t >= 3 ? 'Hollis: "Quiet now. Order sheet. Count twice, order once."' : 'Hollis: "Quiet hour. This is when the shop gets put right."',
        must: [{ id: 'order', tier: 3, par: true, make: () => ({ title: 'The truck order', steps: [s('truck_order', { any: 1, game: 'order' })] }) }],
        stream: [{ id: 'desk', tier: 3, every: [18, 26], first: 8, max: 1, patience: 132, make: desk }, { id: 'cust', tier: 2, every: [22, 30], first: 4, max: 1, patience: 121, make: cust }, { id: 'gap', every: [16, 22], first: 2, make: gap }, { id: 'veg', filler: 1, make: () => veg() }] },
      { id: 'close', name: 'Closing', share: .14, say: 'Priya: "Last customers. Carts in, shelves faced, then we all go home."',
        must: [{ id: 'carts', make: () => lot('Bring the carts home') }, { id: 'face', make: () => ({ title: 'Last gaps of the day', steps: [s('fetch_crate', { any: 1, carry: 'box' }), s('restock_shelf', { any: 1, game: 'restock', name: 'Face the Shelf' })] }) }, { id: 'cash', tier: 2, make: () => ({ title: 'Cash up lane one', steps: [s('count_float', { game: 'change', name: 'Cash Up' })] }) }] },
    ];
  },
  goals: [
    { id: 'gaps', text: 'Fill 5 shelves without one wrong tin', bonus: 3, test: s => s.count('restock') >= 5 && s.min('restock') >= .85 },
    { id: 'carts', text: 'Bring the carts in without a bump (2 stars+)', bonus: 2, test: s => s.count('carts') >= 1 && s.min('carts') >= .7 },
    { id: 'lists', text: 'Finish both checklists: opening and closing', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').done >= s.phase('close').must },
    { id: 'veg', text: 'Produce checked 3 times, never a good one thrown out', bonus: 2, test: s => s.count('produce') >= 3 && s.min('produce') >= .8 },
    { id: 'queue', tier: 2, text: 'Nobody gives up in your queue', bonus: 4, test: s => s.missed === 0 && s.count('scan') >= 3 },
    { id: 'bags', tier: 2, text: 'Nothing squashed, nothing melted, all shift', bonus: 3, test: s => s.count('bag') >= 2 && s.min('bag') >= .85 },
    { id: 'order', tier: 3, text: 'A truck order Hollis would sign (3 stars)', bonus: 5, test: s => s.best('order') >= .85 },
    { id: 'desk', tier: 3, text: 'Every service desk call by the policy', bonus: 4, test: s => s.count('refund') >= 1 && s.min('refund') >= .99 },
  ],
};
export const order = 126;
export function init(G) { G.jobGames.register(SPEC); }
