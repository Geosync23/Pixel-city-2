// jobgames/conservatory_gardener.js — GLASSHOUSE GARDENER at the Botanical Conservatory, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, new job.
//
// DESIGN. The fantasy: four glasshouses that each believe they are the only one, and a keeper who has let them believe it for forty years. It is the slowest job in
// town, and the one where doing nothing, correctly, is a skill. You start as the water hand. The core loop is giving each house exactly what it wants: open and close
// the VALVES so water reaches the thirsty houses and never the desert, then open the main; PRUNE each stem just above the highest bud that faces out (dead wood
// goes at the base); and set the misting CLOCK by pinning the right hours on the dial (never the cacti). The afternoon has a shape: the round while it is quiet,
// visitors in, Wendell's tour coming through, the potting bench, and the gold hour when the glass empties. Tier 2 (Gardener) adds the potting bench (REPOT each
// plant into the pot one size up from its root, not the biggest) and PEST patrol with a hand lens, where ladybirds are staff. Tier 3 (Propagator) plans the seasonal
// BED (tall at the back, nothing beside its twin, the keeper's favorite in twice) and sits the vigil on the one evening the night-blooming cereus opens (BLOOM):
// every lit telephone that reaches the flower sets it back. The set piece people remember: twelve visitors whispering in the dark, and the smell of vanilla.
import { K } from '../_jobkit.js';
import { quicker } from './_station_agent_kit.js';
import { base as base0, NO, tap, mid } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Miss Marsh: "The plants set the pace. You were behind it."' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, GOOD, BAD, GOLD } = K, T = K.text;
const LITE = '#bfe8b0', DIM = '#6b5a3a', LEAF = '#3f8f3a', LEAF2 = '#5fb84f', WATER = '#4f9fd8', SOIL = '#6b4a2b', GLASS = '#dff1e8', POT = '#b8642a';

/* ---------- 1. valves: water to the thirsty houses, never the desert. Then open the main ---------- */
function gValves(E) {
  const g = base(E, 34), three = E.d > .5, houses = K.shuffle(['TROPICS', 'ORCHIDS', 'POOL', 'FERNS', 'PALMS'].slice(0, three ? 4 : 3)).concat(['DESERT']), n = houses.length, split = Math.ceil(n / 2), want = houses.map(h => (h === 'DESERT' ? 0 : Math.random() < .65 ? 1 : 0)); if (!want.some(Boolean)) want[0] = 1;
  const hx = i => 18 + i * (144 / (n - 1)), br = i => (i < split ? 0 : 1), bx = [(hx(0) + hx(split - 1)) / 2, (hx(split) + hx(n - 1)) / 2], tapV = houses.map(() => K.irnd(0, 1)), brV = [K.irnd(0, 1), K.irnd(0, 1)]; let main = 0, err = 0, flood = 0;
  const reach = i => main && brV[br(i)] && tapV[i], needBr = k => want.some((w, i) => w && br(i) === k) ? 1 : 0, right = () => houses.every((_, i) => (brV[br(i)] && tapV[i] ? 1 : 0) === want[i]);
  if (right()) tapV[n - 1] = 1 - tapV[n - 1];
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); flood = Math.max(0, flood - dt); };
  g.down = (x, y) => { if (g.busy() || flood > 0) return; if (Math.hypot(x - 90, y - 16) <= 11) { if (right()) { main = 1; g.good(90, 16); E.cap(err ? 'Water where it is wanted. One puddle to mop.' : 'Miss Marsh: "Each house had what it wanted and none had more."'); g.finish(g.mark(K.clamp(1 - err * .25, 0, 1), 12), 1.2); } else { err++; flood = .9; g.bad(90, 16); const i = houses.findIndex((_, k) => (brV[br(k)] && tapV[k] ? 1 : 0) !== want[k]); E.cap(want[i] ? houses[i] + ' is still dry.' : houses[i] === 'DESERT' ? 'Bram: "You watered Geoffrey!"' : houses[i] + ' did not want any.'); } return; }
    for (let k = 0; k < 2; k++) if (Math.hypot(x - bx[k], y - 40) <= 10) { brV[k] = 1 - brV[k]; E.beat(.5); return; } const i = houses.findIndex((_, k) => Math.hypot(x - hx(k), y - 64) <= 9); if (i >= 0) { tapV[i] = 1 - tapV[i]; E.beat(.5); } };
  const valve = (c, x, y, on, big) => { disc(c, x, y, big ? 8 : 6, INK); disc(c, x, y, big ? 7 : 5, on ? GOOD : BAD); if (on) R(c, x - 1, y - (big ? 6 : 4), 2, big ? 12 : 8, '#ffffff'); else R(c, x - (big ? 6 : 4), y - 1, big ? 12 : 8, 2, '#ffffff'); };
  g.draw = c => { R(c, 0, 0, E.W, E.H, GLASS); const m = main || flood > 0, pc = on => (on ? WATER : '#9aa7a0'); R(c, 89, 2, 3, 26, pc(1)); R(c, bx[0], 27, bx[1] - bx[0] + 2, 3, pc(m)); for (let k = 0; k < 2; k++) { R(c, bx[k], 27, 3, 24, pc(m)); const a = k ? split : 0, b = k ? n - 1 : split - 1; R(c, hx(a), 50, hx(b) - hx(a) + 2, 3, pc(m && brV[k])); }
    houses.forEach((h, i) => { const on = m && brV[br(i)], x = hx(i); R(c, x, 50, 3, 26, pc(on)); R(c, x, 70, 3, 8, pc(on && tapV[i])); box(c, x - 14, 78, 31, 22, want[i] ? '#cfe8c8' : '#f3e0c0'); T(c, h.slice(0, 7), x + 1, 81, INK, { align: 'c' }); T(c, want[i] ? 'THIRSTY' : 'NO!', x + 1, 90, want[i] ? WATER : BAD, { align: 'c' }); if (on && tapV[i]) for (let k = 0; k < 2; k++) R(c, x - 4 + k * 8, 74 + ((g.t * 30 + k * 3) % 5), 1, 2, WATER); valve(c, x + 1, 64, tapV[i]); });
    valve(c, bx[0] + 1, 40, brV[0]); valve(c, bx[1] + 1, 40, brV[1]); valve(c, 90, 16, main, 1); T(c, 'MAIN: OPEN IT LAST', 104, 12, DIM); T(c, 'GREEN = OPEN', 4, 12, DIM); g.fx(c); };
  g.want = () => { if (g.busy() || flood > 0) return NO; for (let k = 0; k < 2; k++) if (brV[k] !== needBr(k)) return tap(bx[k] + 1, 40); const i = houses.findIndex((_, k) => needBr(br(k)) && tapV[k] !== want[k]); return i >= 0 ? tap(hx(i) + 1, 64) : tap(90, 16); };
  return g;
}

/* ---------- 2. prune: just above the highest bud that faces out. Dead wood at the base ---------- */
function gPrune(E) {
  const n = 4 + (E.d > .6 ? 1 : 0), g = base(E, 12 + n * 6), CX = 90, stems = Array.from({ length: n }, (_, i) => { const x = 18 + i * (144 / (n - 1)), out = x < CX ? -1 : x > CX ? 1 : (Math.random() < .5 ? -1 : 1), dead = Math.random() < .2, buds = [22, 36, 50, 64].map(y => ({ y, side: Math.random() < .5 ? 1 : -1 })); if (!buds.some(b => b.side === out)) buds[K.irnd(1, 3)].side = out; if (buds[0].side === out && Math.random() < .6) buds[0].side = -out; if (!buds.some(b => b.side === out)) buds[K.irnd(1, 3)].side = out;
    return { x, out, dead, buds, ans: dead ? 4 : buds.findIndex(b => b.side === out), cut: -1 }; }), my = k => (k === 4 ? 80 : stems[0].buds[k].y - 5); let done = 0, sum = 0;
  g.timeup = () => g.finish(sum / n * .6);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const s = stems.find(q => q.cut < 0 && Math.abs(x - q.x) <= 12); if (!s) return; let k = -1, bd = 8; for (let j = 0; j < 5; j++) if (Math.abs(y - my(j)) < bd) { bd = Math.abs(y - my(j)); k = j; } if (k < 0) return; s.cut = k; done++; const ok = k === s.ans; sum += ok ? 1 : 0; if (ok) g.good(s.x, my(k)); else { g.bad(s.x, my(k)); E.cap(s.dead ? 'That stem was dead. Dead wood goes at the base.' : k === 4 ? 'That one was alive. Was.' : s.buds[k].side !== s.out ? 'That bud faces in. It will grow into the middle.' : 'There was a higher bud facing out.'); }
    E.prog(done, n); if (done >= n) { E.cap(sum === n ? 'Miss Marsh: "A plant should grow away from its own middle. Yes."' : sum >= n - 1 ? 'Miss Marsh: "One of those will sulk till spring. It will live."' : 'Bram: "I said sorry to the fern. It did not help the fern."'); g.finish(g.mark(sum / n, n * 3.5), 1); } };
  g.draw = c => { R(c, 0, 0, E.W, E.H, GLASS); R(c, 0, 84, E.W, 22, SOIL); T(c, 'OUT', 6, 4, DIM); T(c, 'OUT', 174, 4, DIM, { align: 'r' }); T(c, 'MIDDLE', 90, 4, DIM, { align: 'c' });
    for (const s of stems) { const col = s.dead ? '#8a6a4a' : LEAF, top = s.cut >= 0 ? my(s.cut) : 12; R(c, s.x - 1, top, 3, 86 - top, col); for (let j = 0; j < 4; j++) { const b = s.buds[j]; if (b.y < top) continue; R(c, s.x + (b.side > 0 ? 2 : -5), b.y - 1, 4, 3, s.dead ? '#6b4a2b' : LEAF2); R(c, s.x + (b.side > 0 ? 5 : -6), b.y - 2, 2, 2, s.dead ? '#6b4a2b' : '#d8f0a0'); }
      if (s.cut < 0) for (let j = 0; j < 5; j++) { R(c, s.x - 5, my(j), 11, 1, GOLD); R(c, s.x - 5, my(j) - 1, 2, 3, GOLD); R(c, s.x + 4, my(j) - 1, 2, 3, GOLD); } else { R(c, s.x - 4, my(s.cut), 9, 2, s.cut === s.ans ? GOOD : BAD); if (s.cut !== s.ans) ring(c, s.x, my(s.ans), 5, GOOD); } if (s.dead && s.cut < 0) T(c, 'DEAD', s.x, 92, '#f3e0c0', { align: 'c' }); }
    T(c, 'TAP ONE GOLD CUT ON EACH STEM', 90, 99, '#f3e0c0', { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const s = stems.find(q => q.cut < 0); return s ? tap(s.x, my(s.ans)) : NO; };
  E.prog(0, n); return g;
}

/* ---------- 3. clock: pin the misting hours on the dial ---------- */
const HOUSES = ['ORCHIDS', 'FERNS', 'TROPICS', 'PALMS', 'SEEDLINGS', 'THE MOSS WALL', 'BUTTERFLY HOUSE', 'LILY POOL'];
function gClock(E) {
  const rounds = 2 + (E.d > .6 ? 1 : 0), g = base(E, 10 + rounds * 13), CX = 62, CY = 56, SET = [124, 78, 52, 18], hp = h => { const a = (h % 12) * Math.PI / 6 - Math.PI / 2; return [CX + Math.cos(a) * 36, CY + Math.sin(a) * 36]; }; let r = 0, q = null, pins = [], wait = 0, sum = 0, res = '';
  const mk = () => { pins = []; res = ''; if (r === rounds - 1 && Math.random() < .6) { q = { nm: 'THE CACTI', txt: 'NEVER. NOT ONCE.', ans: [] }; return; } const ev = K.pick(E.d > .4 ? [2, 3, 4, 6] : [3, 4, 6]), from = K.irnd(1, ev), ans = []; for (let h = from; h <= 12; h += ev) ans.push(h); q = { nm: K.pick(HOUSES), txt: 'EVERY ' + ev + ' HOURS, FROM ' + from, ans }; }; mk();
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.cap(sum / rounds > .85 ? 'The misters hiss on the hour. The orchids do not sulk.' : 'Bram: "It misted Geoffrey at three. He is taking it personally."'); g.finish(g.mark(sum / rounds, rounds * 8), .5); } else mk(); } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; if (K.hit(SET, x, y, 2)) { const hit = q.ans.filter(h => pins.includes(h)).length, extra = pins.filter(h => !q.ans.includes(h)).length, a = q.ans.length ? K.clamp(hit / q.ans.length - extra * .34, 0, 1) : extra ? 0 : 1; sum += a; res = a === 1 ? 'SET' : q.ans.length ? 'WAS ' + q.ans.join(' ') : 'NEVER!'; if (a < 1) E.cap(q.ans.length ? 'It should mist at ' + q.ans.join(', ') + '.' : 'Never the cacti. Say it back to me.'); if (a === 1) g.good(CX, CY); else g.bad(CX, CY); wait = a === 1 ? .7 : 1.6; return; }
    for (let h = 1; h <= 12; h++) { const p = hp(h); if (Math.hypot(x - p[0], y - p[1]) <= 8) { if (pins.includes(h)) pins = pins.filter(v => v !== h); else pins.push(h); E.beat(.5); return; } } };
  g.draw = c => { disc(c, CX, CY, 46, INK); disc(c, CX, CY, 45, '#fff4dc'); disc(c, CX, CY, 3, INK); for (let h = 1; h <= 12; h++) { const p = hp(h), on = pins.includes(h), sh = wait > 0 && q.ans.includes(h); disc(c, p[0], p[1], 7, on ? WATER : sh ? LITE : '#e8dcc0'); T(c, h, p[0], p[1] - 2, on ? '#ffffff' : INK, { align: 'c' }); }
    K.card(c, 114, 6, 63, 60); K.wrap(q.nm, 14).forEach((l, i) => T(c, l, 117, 10 + i * 6, BAD)); K.wrap(q.txt, 14).forEach((l, i) => T(c, l, 117, 26 + i * 7, INK)); T(c, 'TAP THE HOURS', 117, 50, DIM); T(c, 'IT MISTS', 117, 57, DIM); K.btn(c, SET, 'SET IT', { col: LITE }); K.wrap(res, 15).forEach((l, i) => T(c, l, 150, 68 + i * 0 + (res === 'SET' ? 2 : 0), res === 'SET' ? GOOD : BAD, { align: 'c' })); g.fx(c); };
  g.want = () => { if (g.busy() || wait > 0) return NO; const bad = pins.find(h => !q.ans.includes(h)); if (bad) { const p = hp(bad); return tap(p[0], p[1]); } const h = q.ans.find(v => !pins.includes(v)); if (h) { const p = hp(h); return tap(p[0], p[1]); } return mid(SET); };
  E.prog(0, rounds); return g;
}

/* ---------- 4. repot (tier 2): one size up from the root. Not the biggest ---------- */
const PLANTS = ['FERN', 'ORCHID', 'JADE', 'PALM', 'ALOE', 'FIG', 'IVY', 'BASIL'];
function gRepot(E) {
  const n = 4, g = base(E, 36), roots = K.sample([1, 2, 3, 4, 5], n), names = K.sample(PLANTS, n), pots = K.shuffle([...roots.map(r => r + 1), K.pick([1, 2, 3, 4, 5, 6, 7].filter(v => !roots.includes(v - 1)))]).map(sz => ({ sz, full: 0 })), pl = roots.map((r, i) => ({ r, nm: names[i], at: -1 })), nums = E.d < .5;
  const px = i => 26 + i * 43, qx = i => 20 + i * 35, rw = r => 6 + r * 4; let drag = null, err = 0, placed = 0;
  g.timeup = () => g.finish(placed / n * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy() || y > 56) return; const i = pl.findIndex((p, k) => p.at < 0 && Math.abs(x - px(k)) <= 18); if (i >= 0) drag = { i, x, y }; };
  g.move = (x, y) => { if (drag) { drag.x = x; drag.y = y; } };
  g.up = (x, y) => { if (!drag) return; const p = pl[drag.i]; drag = null; if (g.busy() || y < 56) return; let j = 0; for (let k = 1; k < pots.length; k++) if (Math.abs(x - qx(k)) < Math.abs(x - qx(j))) j = k; const pot = pots[j]; if (pot.full) return;
    if (pot.sz === p.r + 1) { p.at = j; pot.full = 1; placed++; g.good(qx(j), 80); if (placed >= n) { E.cap(err ? 'Potted. One of them will sulk for a week.' : 'Bram: "ONE size. I measured. Twice." So did you.'); g.finish(g.mark(K.clamp(1 - err * .2, 0, 1), 6 + n * 2.6), .9); } } else { err++; g.bad(qx(j), 80); E.cap(pot.sz > p.r + 1 ? 'Too big. A root in too much soil sits in a cold bath.' : 'Too tight. It has nowhere to go.'); } };
  const plant = (c, p, x, y) => { const w = rw(p.r); R(c, x - 1, y - 22, 3, 14, LEAF); R(c, x - 7, y - 20, 6, 4, LEAF2); R(c, x + 2, y - 16, 6, 4, LEAF2); R(c, x - w / 2 - 1, y - 9, w + 2, 12, INK); R(c, x - w / 2, y - 8, w, 10, SOIL); for (let k = 0; k < w; k += 3) R(c, x - w / 2 + k, y + 2, 1, 3, '#c9a070'); };
  g.draw = c => { R(c, 0, 0, E.W, E.H, '#e8dcc0'); R(c, 0, 58, E.W, 3, '#8a5a2b'); for (let x = 2; x < 178; x += 4) R(c, x, 56, 1, x % 20 === 2 ? 3 : 1, DIM);
    pl.forEach((p, i) => { if (p.at >= 0 || (drag && drag.i === i)) return; plant(c, p, px(i), 40); T(c, p.nm, px(i), 4, INK, { align: 'c' }); if (nums) T(c, 'ROOT ' + p.r, px(i), 48, DIM, { align: 'c' }); });
    pots.forEach((q, j) => { const x = qx(j), w = rw(q.sz); R(c, x - w / 2 - 3, 70, w + 6, 3, INK); R(c, x - w / 2 - 2, 71, w + 4, 2, '#d98a4a'); R(c, x - w / 2 - 1, 73, w + 2, 18, INK); R(c, x - w / 2, 73, w, 17, POT); R(c, x - w / 2, 73, w, 3, SOIL); if (nums) T(c, 'POT ' + q.sz, x, 95, DIM, { align: 'c' }); const p = pl.find(o => o.at === j); if (p) plant(c, p, x, 74); });
    T(c, 'POT = ROOT + 1', 4, 12, BAD); if (drag) plant(c, pl[drag.i], drag.x, drag.y); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const i = pl.findIndex(p => p.at < 0); if (i < 0) return NO; const j = pots.findIndex(q => !q.full && q.sz === pl[i].r + 1); return { type: 'drag', x: px(i), y: 38, tx: qx(j), ty: 80, ready: true }; };
  return g;
}

/* ---------- 5. pest (tier 2): the hand lens. Ladybirds are staff ---------- */
function gPest(E) {
  const np = 4 + Math.round(E.d * 2), nl = 2, g = base(E, 14 + np * 5), bugs = []; let guard = 0; while (bugs.length < np + nl && guard++ < 300) { const b = { x: K.rnd(16, 164), y: K.rnd(16, 90), pest: bugs.length < np ? 1 : 0, kind: K.irnd(0, 2), on: 1 }; if (bugs.every(o => Math.hypot(o.x - b.x, o.y - b.y) > 24)) bugs.push(b); }
  const n = bugs.filter(b => b.pest).length; let lens = [90, 54], found = 0, err = 0, held = false;
  g.timeup = () => g.finish(found / n * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; held = true; lens = [x, y]; }; g.move = (x, y) => { if (held) lens = [x, y]; };
  g.up = (x, y) => { if (!held) return; held = false; if (g.busy()) return; lens = [x, y]; const b = bugs.find(o => o.on && Math.hypot(o.x - x, o.y - y) <= 9); if (!b) return; if (b.pest) { b.on = 0; found++; g.good(b.x, b.y); E.prog(found, n); if (found >= n) { E.cap(err ? 'Clean. One ladybird has filed a complaint.' : 'Miss Marsh: "Ladybirds are staff. You did not disturb the staff."'); g.finish(g.mark(K.clamp(1 - err * .2, 0, 1), 5 + n * 3), .9); } } else { err++; g.bad(b.x, b.y); E.cap('That was a ladybird. Ladybirds are staff.'); } };
  const bug = (c, b) => { if (!b.pest) { disc(c, b.x, b.y, 3, '#d8342e'); R(c, b.x, b.y - 3, 1, 6, INK); R(c, b.x - 2, b.y - 1, 1, 1, INK); R(c, b.x + 2, b.y + 1, 1, 1, INK); R(c, b.x - 1, b.y - 4, 3, 1, INK); } else if (b.kind === 0) { for (const p of [[-2, 0], [1, -2], [2, 2], [-1, 2]]) R(c, b.x + p[0], b.y + p[1], 2, 2, '#b8e06a'); } else if (b.kind === 1) { disc(c, b.x, b.y, 2, '#8a5a2b'); R(c, b.x - 3, b.y, 7, 1, '#5a321c'); } else { R(c, b.x - 1, b.y - 1, 3, 3, '#e05a3a'); R(c, b.x - 3, b.y - 2, 1, 1, INK); R(c, b.x + 3, b.y + 2, 1, 1, INK); } };
  g.draw = c => { R(c, 0, 0, E.W, E.H, '#2f6a3a'); for (let k = 0; k < 7; k++) { const x = 14 + k * 26, y = 20 + (k % 3) * 28; for (let j = -10; j <= 10; j++) R(c, x + j, y - (10 - Math.abs(j)) * 1.6, 1, (10 - Math.abs(j)) * 3.2, k % 2 ? LEAF : '#4a9a44'); R(c, x - 10, y, 21, 1, '#2f7a3a'); }
    for (const b of bugs) if (b.on && b.pest) { R(c, b.x + 7, b.y - 6, 3, 2, '#1f4a2a'); R(c, b.x - 9, b.y + 5, 2, 3, '#1f4a2a'); }
    c.save(); c.beginPath(); c.arc(lens[0], lens[1], 15, 0, 6.3); c.clip(); R(c, lens[0] - 16, lens[1] - 16, 32, 32, '#7fce6a'); for (const b of bugs) if (b.on) bug(c, b); c.restore(); ring(c, lens[0], lens[1], 15, INK, 2); ring(c, lens[0], lens[1], 16, BRASSY); line(c, lens[0] + 11, lens[1] + 11, lens[0] + 20, lens[1] + 20, INK, 3); R(c, lens[0] - 1, lens[1] - 1, 2, 2, '#ffffff');
    T(c, found + '/' + n + ' PESTS', 4, 98, '#fff4dc'); T(c, 'CENTER A PEST, THEN LIFT', 176, 98, '#fff4dc', { align: 'r' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const b = bugs.find(o => o.on && o.pest); return b ? { type: 'drag', x: lens[0], y: lens[1], tx: b.x, ty: b.y, ready: true } : NO; };
  E.prog(0, n); return g;
}
const BRASSY = '#c9962f';

/* ---------- 6. bloom (tier 3): one evening a year. Every lit telephone sets it back ---------- */
function gBloom(E) {
  const g = base(E, 26), FX = 90, FY = 30, dur = 18, vis = [], N = 9 + Math.round(E.d * 5); let made = 0, next = .6, bloom = 0, hits = 0, wrong = 0;
  const fin = () => { const a = K.clamp(1 - hits * .15 - wrong * .05, 0, 1); E.cap(a > .85 ? 'It lets go, white, wide as a plate. Mrs. Quince: "Hush. I am drawing."' : a > .5 ? 'It opens, a little crooked, facing away from the lights.' : 'It opens halfway, and closes. Next year, then.'); g.finish(a, 1.6); };
  g.timeup = fin;
  g.update = dt => { if (g.tick(dt)) return; bloom = Math.min(1, bloom + dt / dur); next -= dt; if (next <= 0 && made < N) { const left = Math.random() < .5; vis.push({ x: left ? -6 : 186, y: K.rnd(60, 98), lit: Math.random() < .72 ? 1 : 0, seed: K.irnd(1, 4000), sp: 13 + 9 * E.d + Math.random() * 5, stop: K.rnd(24, 40) }); made++; next = dur * .8 / N; }
    for (const v of vis) { const dx = FX - v.x, dy = FY + 14 - v.y, L = Math.hypot(dx, dy); if (L > v.stop) { v.x += dx / L * v.sp * dt; v.y += dy / L * v.sp * dt; } else if (v.lit) { v.lit = 0; hits++; bloom = Math.max(0, bloom - .12); g.bad(FX, FY); E.cap('A flash. The bud flinches.'); } } if (bloom >= 1) fin(); };
  g.down = (x, y) => { if (g.busy()) return; let best = null; for (const v of vis) { const d = Math.hypot(x - v.x, y - v.y); if (d <= 12 && (!best || d < best.d)) best = { v, d }; } if (!best) return; if (best.v.lit) { best.v.lit = 0; g.good(best.v.x, best.v.y); } else { wrong++; g.fl = .15; g.flc = BAD; E.cap('They were only standing there, in the dark, correctly.'); } };
  g.draw = c => { R(c, 0, 0, E.W, E.H, '#141a2e'); for (let k = 0; k < 16; k++) R(c, (k * 53) % 178, (k * 29) % 40, 1, 1, '#5b6a9a'); R(c, 0, 50, E.W, 60, '#1c2438'); R(c, FX - 1, FY + 4, 3, 30, '#4a6a4a'); R(c, FX - 12, FY + 20, 24, 3, '#4a6a4a'); R(c, FX - 9, FY + 34, 18, 10, '#5a3a22');
    const r = 3 + bloom * 11; for (let k = 0; k < 8; k++) { const a = k * .785 + bloom * .6; disc(c, FX + Math.cos(a) * r * bloom, FY + Math.sin(a) * r * bloom * .8, 2 + bloom * 3, '#f4f0e0'); } disc(c, FX, FY, 3 + bloom * 3, bloom > .5 ? '#ffe680' : '#c8d0a0');
    for (const v of vis.slice().sort((a, b) => a.y - b.y)) { disc(c, v.x, v.y - 6, 4, '#2a3048'); R(c, v.x - 4, v.y - 2, 8, 10, '#2a3048'); if (v.lit) { c.globalAlpha = .35; disc(c, v.x + 4, v.y, 9, '#ffe680'); c.globalAlpha = 1; R(c, v.x + 3, v.y - 2, 3, 5, '#fff8c0'); } }
    K.bar(c, 50, 4, 80, bloom, '#f4f0e0'); T(c, 'THE CEREUS', 90, 10, '#9fb4c8', { align: 'c' }); T(c, 'TAP EVERY LIT TELEPHONE', 90, 100, '#9fb4c8', { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; let best = null; for (const v of vis) if (v.lit && v.x > 4 && v.x < 176) { const d = Math.hypot(FX - v.x, FY + 14 - v.y); if (!best || d < best.d) best = { v, d }; } return best ? tap(best.v.x, best.v.y) : NO; };
  return g;
}

/* ---------- 7. bed (tier 3, the responsibility): the seasonal bed. Tall at the back, nothing beside its twin ---------- */
const BEDP = [[['FOXGLOVE', '#c98ad8'], ['HOLLYHOCK', '#e0527a'], ['SUNFLOWER', '#f2c230'], ['LARKSPUR', '#5a7fe0']], [['PEONY', '#f3a0c0'], ['IRIS', '#8a5ad8'], ['DAHLIA', '#e05a3a'], ['LUPIN', '#7fa8e8']], [['PANSY', '#a66bea'], ['THYME', '#9fd06a'], ['PRIMROSE', '#ffe94a'], ['ALYSSUM', '#ffffff']]];
function gBed(E) {
  const g = base(E, 60), pal = [].concat(...BEDP.map((row, h) => K.sample(row, 2).map(p => ({ nm: p[0], col: p[1], h })))), fav = K.irnd(0, 5), grid = Array.from({ length: 3 }, () => [-1, -1, -1, -1]), cell = (r, q) => [36 + q * 35, 24 + r * 22, 33, 20], pb = i => [3 + (i % 3) * 59, 96 + Math.floor(i / 3) * 20, 57, 18], DONE = [116, 142, 60, 13], ROW = ['BACK', 'MIDDLE', 'FRONT'], HT = ['TALL', 'MID', 'LOW'];
  const sol = [0, 1, 2].map(r => [0, 1, 2, 3].map(q => r * 2 + (q % 2))); let sel = 0, res = null;
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const p = [0, 1, 2, 3, 4, 5].find(i => K.hit(pb(i), x, y)); if (p !== undefined) { sel = p; E.beat(.4); return; } for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) if (K.hit(cell(r, q), x, y)) { grid[r][q] = sel; E.beat(.6); return; }
    if (K.hit(DONE, x, y, 2)) { let hOk = 0, twins = 0, favN = 0; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) { const v = grid[r][q]; if (v >= 0 && pal[v].h === r) hOk++; if (v === fav) favN++; if (q > 0 && v >= 0 && v === grid[r][q - 1]) twins++; } const a = K.clamp(hOk / 12 * .6 + (twins ? 0 : .25) + (favN >= 2 ? .15 : 0) - twins * .03, 0, 1); res = [hOk < 12, twins > 0, favN < 2]; if (a >= .95) g.good(90, 60); else g.bad(90, 60);
      E.cap(a >= .95 ? 'Miss Marsh walks its length twice. "I should have put the ' + pal[fav].nm.toLowerCase() + ' there myself."' : hOk < 12 ? 'Something tall is standing in front of something small.' : twins ? 'Two of a kind, side by side. A bed is not a hedge.' : 'It is sound. Her favorite is missing from it.'); g.finish(g.mark(a, 26), 1.3); } };
  g.draw = c => { T(c, 'TALL AT THE BACK. NO TWINS SIDE BY SIDE.', 4, 3, INK); T(c, 'AT LEAST TWO ' + pal[fav].nm + '.', 4, 11, BAD); R(c, 34, 22, 142, 68, SOIL);
    for (let r = 0; r < 3; r++) { T(c, ROW[r], 3, 27 + r * 22, DIM); T(c, HT[r], 3, 34 + r * 22, INK); for (let q = 0; q < 4; q++) { const ce = cell(r, q), v = grid[r][q]; box(c, ce[0], ce[1], ce[2], ce[3], '#8a6a4a', '#5a3a22'); if (v >= 0) { const p = pal[v], h = [14, 9, 5][p.h]; R(c, ce[0] + 16, ce[1] + 17 - h, 2, h, LEAF); disc(c, ce[0] + 17, ce[1] + 16 - h, 3, p.col); R(c, ce[0] + 8, ce[1] + 17 - h * .6, 2, h * .6, LEAF); disc(c, ce[0] + 9, ce[1] + 16 - h * .6, 2, p.col); R(c, ce[0] + 24, ce[1] + 17 - h * .8, 2, h * .8, LEAF); disc(c, ce[0] + 25, ce[1] + 16 - h * .8, 2, p.col); if (res && p.h !== r) ring(c, ce[0] + 16, ce[1] + 10, 9, BAD); } } }
    pal.forEach((p, i) => { const q = pb(i); K.btn(c, q, null, { on: sel === i }); disc(c, q[0] + 7, q[1] + 8, 3, p.col); T(c, p.nm, q[0] + 13, q[1] + 3, INK); T(c, HT[p.h], q[0] + 13, q[1] + 10, DIM); }); T(c, 'PICK A PLANT, TAP A PLOT', 4, 146, DIM); K.btn(c, DONE, 'PLANT IT', { col: LITE }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; for (let r = 0; r < 3; r++) for (let q = 0; q < 4; q++) if (grid[r][q] !== sol[r][q]) return sel !== sol[r][q] ? mid(pb(sol[r][q])) : mid(cell(r, q)); return mid(DONE); };
  return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'conservatory_gardener',
  tiers: [
    { name: 'Water hand', does: 'Set the valves for each house, prune to the bud, pin the misting clock', tease: [
      { who: 'ottoline', text: 'One size up. One day I shall give you the potting bench and you will remember that I said it.' }, { who: 'bram', text: 'Miss Marsh lets me use the hand lens now. I found greenfly. I named them. Then I had to deal with them.' },
      { who: 'ottoline', text: 'You water well. Watering is asking. Potting is deciding. That comes next.' }, { who: 'wendell', text: 'When you patrol with the lens, do it behind my tour, not in front. People will ask what you have found.' }] },
    { name: 'Gardener', welcome: { by: "bram", text: "Gardener! You repot now, and you do pest patrol. I show you the bench. One size up. Geoffrey is not to be repotted." }, does: 'Repot by the root, patrol for pests with the hand lens', tease: [
      { who: 'ottoline', text: 'The seasonal bed is drawn on paper before a trowel moves. I have drawn forty. You may draw the next.' }, { who: 'quince', text: 'The night bloomer opens one evening. Somebody sits with it in the dark and does nothing. It is the hardest shift here.' },
      { who: 'bram', text: 'Miss Marsh says the cereus needs someone to do nothing, correctly. I offered. She laughed for a full minute.' }, { who: 'ottoline', text: 'Tall at the back. Nothing beside its twin. When you can see a bed before it is planted, tell me.' }] },
    { name: 'Propagator', welcome: { by: "ottoline", text: "Propagator. You draw the seasonal bed, and you keep the vigil when the cereus opens. No lit telephones." }, does: 'Plan the seasonal bed, and keep the vigil on the night the cereus blooms' }],
  tasks: [{ id: 'vigil', name: 'Keep the Vigil', station: 'gl_desert', minutes: 8, anim: 'stand', bonus: 2, tier: 3 }],
  firstDay: { by: "ottoline", hello: "First afternoon. Four houses. Each believes it is the only one. Bram shows you the valves. Do not water the desert.",
    phases: { open: "The afternoon round. Water first, then the secateurs.", build: "Visitors in. Work quietly. The orchids want their hours.", rush: "The tour comes through. Mist before they arrive. Prune quietly.", lull: "The potting bench. One size up. Not the biggest.", close: "The gold hour. Evening water, and the night clock." }, bye: "Nothing died. In a glasshouse that is a triumph. Good afternoon." },
  games: {
    valves: { teach: { by: "bram", lines: ["Each house shows thirsty or not.", "Tap valves so water reaches only the thirsty ones.", "Never the desert. Then open the big main valve."] }, title: 'The Valves', hint: 'Tap valves so water reaches only the thirsty houses. Then open the big main valve.', tier: 1, make: gValves },
    prune: { teach: { by: "ottoline", lines: ["Each stem has buds. Some point out, some in.", "Tap the cut above the HIGHEST bud that points out.", "A dead stem: the bottom cut."] }, title: 'Prune to the Bud', hint: 'On each stem tap the cut above the HIGHEST bud that points outward. Dead stems: the bottom cut.', tier: 1, make: gPrune },
    clock: { teach: { by: "ottoline", lines: ["The card says how many hours, and from which hour.", "Count on from the first hour. Tap each one.", "The cacti: never. Then set the clock."] }, title: 'The Misting Clock', hint: 'Tap every hour it should mist, then set it. Count on from the first hour.', tier: 1, make: gClock },
    repot: { teach: { by: "bram", lines: ["Look at the root, not the leaves.", "Drag each plant to the pot ONE size bigger.", "Not the biggest. One size up."] }, title: 'The Potting Bench', hint: 'Drag each plant into the pot ONE size bigger than its root.', tier: 2, make: gRepot },
    pest: { teach: { by: "ottoline", lines: ["Drag the lens over the nibbled spots.", "Lift it when a pest is in the middle.", "Leave the ladybirds. Ladybirds are staff."] }, title: 'Pest Patrol', hint: 'Drag the lens over the nibbled spots. Lift it with a pest in the middle. Leave the ladybirds.', tier: 2, make: gPest },
    bloom: { teach: { by: "quince", lines: ["Visitors walk toward the flower in the dark.", "Tap each one holding a lit telephone.", "Before they reach it. Leave the others be."] }, title: 'The Vigil', hint: 'Tap every visitor holding a lit telephone before they reach the flower. Leave the others be.', tier: 3, make: gBloom },
    bed: { teach: { by: "ottoline", lines: ["Pick a plant, then tap a plot.", "Tall at the back, mid in the middle, low in front.", "No twins side by side. Two of my favorite."] }, title: 'The Seasonal Bed', hint: 'Pick a plant, tap a plot. Tall at the back, mid in the middle, low in front.', tier: 3, tall: true, make: gBed },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier;
    const one = (id, title, task, game, o) => Object.assign({ id, make: () => ({ title, steps: [s(task, Object.assign({ game }, o && o.step))] }) }, o && o.t);
    const snip = { id: 'snip', filler: 1, make: () => ({ title: 'Dead-head as you pass', steps: [s('prune', { name: 'Dead-Head', game: 'prune' })] }) };
    const drip = one('drip', 'Bram left a valve open', 'set_water', 'valves', { t: { every: [40, 55], first: 12, max: 1 } }), hours = one('hours', 'The orchids want their hours', 'mist_clock', 'clock', { t: { every: [36, 50], first: 6, max: 1 } });
    const pots = one('pots', 'Root-bound on the bench', 'repot', 'repot', { t: { tier: 2, every: [34, 46], first: 10, max: 1 } });
    const bugs = one('bugs', 'Something is eating the cactus', 'pest_patrol', 'pest', { t: { tier: 2, every: [40, 55], first: 14, max: 1 } });
    return [
      { id: 'open', name: 'The afternoon round', share: .2, say: 'Miss Marsh: "Four houses. Each believes it is the only one. Let them."', must: [one('water', 'The afternoon water', 'set_water', 'valves'), one('prune', 'The tropics need a haircut', 'prune', 'prune')] },
      { id: 'build', name: 'Visitors in', share: .2, say: 'Bram: "That one is Geoffrey. Please tell the visitors not to water Geoffrey."', stream: [hours, pots, drip, bugs, snip] },
      { id: 'rush', name: 'The tour comes through', share: .2, say: 'Wendell: "The tour stops at every house. If you prune while I am talking, prune quietly."', must: [
        one('lens', 'Greenfly in the desert house', 'pest_patrol', 'pest', { t: { tier: 2, par: true } }), one('mist', 'Mist before the tour arrives', 'mist_clock', 'clock', { t: { par: true } })], stream: [drip, pots, snip] },
      { id: 'lull', name: 'The potting bench', share: .18, say: 'Miss Marsh: "One size up. Not the biggest pot. One size up."', must: [
        one('bench', 'Four for the bench', 'repot', 'repot', { t: { tier: 2, par: true } }), one('bed', 'Draw the seasonal bed', 'plan_bed', 'bed', { t: { tier: 3, par: true } })], stream: [hours, bugs, drip, snip] },
      { id: 'close', name: 'The gold hour', share: .22, say: 'Mrs. Quince: "The light is going gold. Do not stand in it, dear. I have paid for the stool."', must: [
        one('eve', 'The evening water', 'set_water', 'valves', { step: { name: 'Set the Evening Water' } }), one('night', 'The night misting', 'mist_clock', 'clock', { step: { name: 'Set the Night Clock' } }),
        one('cereus', 'The cereus is opening', 'vigil', 'bloom', { t: { tier: 3 } })], stream: [snip] }];
  },
  goals: [
    { id: 'dry', text: 'The desert house stays dry', bonus: 3, test: s => s.count('valves') > 0 && s.min('valves') >= .85 },
    { id: 'bud', text: 'Every cut above the right bud', bonus: 4, test: s => s.count('prune') > 0 && s.min('prune') >= .75 },
    { id: 'hour', text: 'The misting clock set right every time', bonus: 3, test: s => s.count('clock') > 0 && s.min('clock') >= .85 },
    { id: 'steady', text: 'Every task this shift 2 stars or better', bonus: 3, test: s => s.games > 3 && s.mean >= .8 },
    { id: 'book', text: 'Open and close by the book', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'size', tier: 2, text: 'One size up, first try, every pot', bonus: 4, test: s => s.count('repot') > 0 && s.min('repot') >= .85 },
    { id: 'staff', tier: 2, text: 'No ladybird disturbed', bonus: 4, test: s => s.count('pest') > 0 && s.min('pest') >= .85 },
    { id: 'bed', tier: 3, text: 'A bed Miss Marsh would have drawn', bonus: 5, test: s => s.best('bed') >= .95 },
    { id: 'bloom', tier: 3, text: 'The cereus opens undisturbed', bonus: 5, test: s => s.best('bloom') >= .85 }],
  pace: 3,
};
export const order = 151;
export function init(G) { G.jobGames.register(quicker(SPEC, G, { set_water: 1, prune: 1, mist_clock: 1, repot: 1, pest_patrol: 1 })); }   /* real-play QA: more (and more varied) games in a shift */
