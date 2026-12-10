// jobgames/gull_cook.js — RESTAURANT COOK at The Gilded Gull, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, round 2.
//
// DESIGN. The fantasy: a quiet, exact kitchen above the water where nobody shouts, because Chef Laurent whispers and the whisper is worse. This is not a diner line: it is
// precision, memory and judgment. The core loop of a commis is "do it clean": dice the shallot in long straight strokes (BRUNOISE), fetch what Chef whispered from the
// walk-in from memory, oldest tub first (WALKIN), and place every element on the plate where Chef's sketch has it, then wipe the rim (PLATE). At four exactly one sardine
// goes to Monsieur G. at the back door, and not to the other gulls (SARDINE). The shift is mise en place in an empty kitchen, first tables, a full book where tables
// stack and every plate still has one front, the last tables, and the close down. Tier 2 (Chef de partie) gives you a station: FIRE a table by working out when each dish
// must start so they land on the pass together, and SEASON a sauce to Mo's "tell me what is missing" with ingredients that each move more than one thing. Tier 3 (Sous
// chef) is the pass itself: CHECK a commis's plate against the sketch and find what is wrong, and call the BOARD: which ticket fires first, by Chef's rules and
// Celeste's notes. The set piece people remember: the table with the small gold gull on the ticket in the middle of a full book.
import { K } from '../_jobkit.js';
import { base as base0, NO, tap, mid, bigFace } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Chef, very quietly: "Too slow. Again tomorrow."' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, GOOD, BAD, GOLD } = K, T = K.text;
const STEEL = '#b9c2cc', STEEL2 = '#7d8794', LITE = '#bfe8b0', DIM = '#6b5a3a', SLATE = '#3b4252', CHEF = 3301, MO = 1207;
const DISHES = [['SEA BASS', 6, '#f4efe6'], ['LAMB', 12, '#8a3b2a'], ['RISOTTO', 9, '#f1e3b0'], ['SCALLOPS', 3, '#f6dcc0'], ['DUCK', 10, '#a8452a'], ['GREENS', 2, '#5fb84f'], ['MUSSELS', 5, '#3b3a44'], ['FENNEL', 8, '#dfe8c0'], ['TURBOT', 7, '#fff8ea'], ['TART', 4, '#d9a05b']];
const TABLES = ['Table two', 'Table four', 'Table seven', 'Table nine', 'The window table', 'Table eleven', 'The corner booth', 'Table five'];
/* plate elements: 0 the main piece, 1 puree, 2 greens, 3 sauce dot, 4 herb, 5 lemon */
function drawEl(c, k, x, y, col) {
  if (k === 0) { R(c, x - 9, y - 5, 18, 10, INK); R(c, x - 8, y - 4, 16, 8, col || '#f4efe6'); R(c, x - 8, y - 4, 16, 2, '#c98f4e'); }
  else if (k === 1) { disc(c, x, y, 6, '#f08a2e'); disc(c, x - 1, y - 1, 3, '#f7b05a'); }
  else if (k === 2) { disc(c, x - 3, y + 1, 3, '#3f8f3a'); disc(c, x + 3, y, 3, '#5fb84f'); disc(c, x, y - 3, 3, '#4fa544'); }
  else if (k === 3) { disc(c, x, y, 3, '#8a1c2a'); R(c, x - 1, y - 2, 1, 1, '#d8667a'); }
  else if (k === 4) { R(c, x - 3, y, 7, 1, '#3f8f3a'); R(c, x, y - 3, 1, 7, '#3f8f3a'); R(c, x - 2, y - 2, 1, 1, '#5fb84f'); R(c, x + 2, y + 2, 1, 1, '#5fb84f'); }
  else { disc(c, x, y, 4, '#ffe94a'); R(c, x - 1, y - 1, 2, 2, '#fff8c0'); }
}
function plateDisc(c, x, y, r, paper) { disc(c, x, y, r + 1, INK); disc(c, x, y, r, paper ? '#fff4dc' : '#ffffff'); ring(c, x, y, r - 5, paper ? '#d8c9a0' : '#e3e3e3'); }
function spots(n) { const P = []; let guard = 0; while (P.length < n && guard++ < 400) { const a = Math.random() * 6.28, r = .15 + Math.random() * .47, p = [Math.cos(a) * r, Math.sin(a) * r]; if (P.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > .48)) P.push(p); } while (P.length < n) P.push([0, 0]); return P; }

/* ---------- 1. brunoise: long straight strokes along the lines ---------- */
function gBrunoise(E) {
  const rounds = E.d > .6 ? 2 : 1, nh = 3, nv = E.d > .4 ? 5 : 4, g = base(E, 14 + rounds * (nh + nv) * 2.6); let lines = [], rd = 0, cur = null, sum = 0, cnt = 0, wait = 0;
  const mk = () => { lines = []; for (let i = 0; i < nh; i++) lines.push({ hz: 1, p: 38 + i * 12, a: 50, b: 130, q: -1 }); for (let i = 0; i < nv; i++) lines.push({ hz: 0, p: 58 + i * (64 / (nv - 1)), a: 28, b: 76, q: -1 }); };
  const phase = () => (lines.some(l => l.hz && l.q < 0) ? 1 : 0), total = rounds * (nh + nv); mk();
  g.timeup = () => g.finish(sum / total * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { rd++; if (rd >= rounds) { E.cap(sum / total > .85 ? 'Chef, very quietly: "Like wet sand. Yes."' : 'Chef: "Do not be sorry. Be clean."'); g.finish(g.mark(sum / total, total * 1.7 + 3), .5); } else mk(); } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; const ph = phase(); let best = null; for (const l of lines) if (l.q < 0 && l.hz === ph) { const dv = Math.abs((l.hz ? y : x) - l.p); if (dv <= 8 && (!best || dv < best.dv)) best = { l, dv }; } cur = best ? { l: best.l, s: best.l.hz ? x : y, e: best.l.hz ? x : y, dev: best.dv, n: 1, pts: [[x, y]] } : { pts: [[x, y]] }; };
  g.move = (x, y) => { if (!cur) return; cur.pts.push([x, y]); if (cur.l) { cur.e = cur.l.hz ? x : y; cur.dev += Math.abs((cur.l.hz ? y : x) - cur.l.p); cur.n++; } };
  g.up = () => { if (!cur) return; const c0 = cur; cur = null; if (!c0.l || g.busy()) return; const l = c0.l, cov = Math.abs(c0.e - c0.s) / (l.b - l.a), dv = c0.dev / c0.n;
    if (cov < .7) { E.cap('One long stroke, end to end.'); g.fl = .2; g.flc = BAD; return; } l.q = dv <= 2.5 ? 1 : dv <= 5 ? .7 : .4; sum += l.q; cnt++; E.prog(cnt, total); if (l.q >= .7) g.good(l.hz ? 90 : l.p, l.hz ? l.p : 52); else g.bad(l.hz ? 90 : l.p, l.hz ? l.p : 52); if (lines.every(q => q.q >= 0)) wait = .7; };
  g.draw = c => { box(c, 20, 14, 140, 76, '#c9a070'); R(c, 22, 16, 136, 2, '#d9b888'); const ph = phase(), diced = lines.every(l => l.q >= 0);
    for (let y = -24; y <= 24; y++) { const w = Math.round(40 * Math.sqrt(1 - y * y / 600)); R(c, 90 - w, 52 + y, w * 2, 1, y < -20 ? '#b98aa8' : '#e9d5ef'); }
    R(c, 126, 30, 6, 44, '#c9a8d4'); for (const l of lines) { if (l.q >= 0) { if (l.hz) R(c, l.a, l.p, l.b - l.a, 1, l.q >= .7 ? INK : BAD); else R(c, l.p, l.a, 1, l.b - l.a, l.q >= .7 ? INK : BAD); } else if (l.hz === ph && !diced) for (let s = l.a; s < l.b; s += 4) { if (l.hz) R(c, s, l.p, 2, 1, GOLD); else R(c, l.p, s, 1, 2, GOLD); } }
    if (cur) for (let i = 1; i < cur.pts.length; i++) line(c, cur.pts[i - 1][0], cur.pts[i - 1][1], cur.pts[i][0], cur.pts[i][1], '#ffffff', 2);
    T(c, diced ? 'BRUNOISE' : ph ? 'FIRST: ACROSS' : 'NOW: DOWN', 24, 6, INK); T(c, 'SHALLOT ' + Math.min(rounds, rd + 1) + '/' + rounds, 156, 6, DIM, { align: 'r' }); g.fx(c); };
  g.want = () => { if (g.busy() || wait > 0) return NO; const ph = phase(), l = lines.find(q => q.q < 0 && q.hz === ph); if (!l) return NO; return l.hz ? { type: 'drag', x: l.a + 2, y: l.p, tx: l.b - 2, ty: l.p, ready: true } : { type: 'drag', x: l.p, y: l.a + 2, tx: l.p, ty: l.b - 2, ready: true }; };
  E.prog(0, total); return g;
}

/* ---------- 2. walkin: Chef whispers a list. Fetch it from memory, oldest tub first ---------- */
const TUBS = ['SHALLOT', 'BUTTER', 'CREAM', 'FENNEL', 'LEMON', 'THYME', 'STOCK', 'MUSSELS', 'DUCK', 'TURBOT', 'SCALLOP', 'CHIVES', 'LAMB', 'EGGS', 'SAFFRON', 'CAPERS'], DAYS = ['MON', 'TUE', 'WED', 'THU'];
function gWalkin(E) {
  const n = K.clamp(3 + Math.round(E.d * 2.4), 3, 5), g = base(E, 34), names = K.sample(TUBS, 10), list = names.slice(0, n), dup = E.d > .3 ? list.slice(0, E.d > .6 ? 2 : 1) : [], show = 2.2 + n * .7, PEEK = [132, 3, 44, 18];
  const tubs = K.shuffle([...names.map(nm => ({ nm, day: K.irnd(1, 3) })), ...dup.map(nm => ({ nm, day: 0 }))]).slice(0, 12); for (const nm of dup) { const pair = tubs.filter(t => t.nm === nm); if (pair.length === 2 && pair[0].day === pair[1].day) pair[0].day = pair[1].day ? 0 : 1; }
  const rect = i => [6 + (i % 4) * 43, 28 + Math.floor(i / 4) * 24, 40, 21], got = []; let err = 0, peek = 0, peeks = 0;
  const oldest = nm => tubs.filter(t => t.nm === nm).sort((a, b) => a.day - b.day)[0], hidden = () => g.t > show && peek <= 0 && !g.busy();
  g.timeup = () => g.finish(got.length / n * .5);
  g.update = dt => { if (g.tick(dt)) return; peek = Math.max(0, peek - dt); };
  g.down = (x, y) => { if (g.busy() || g.t < show) return; if (K.hit(PEEK, x, y, 1)) { peek = 1.6; peeks++; return; } const i = tubs.findIndex((t, k) => !t.out && K.hit(rect(k), x, y)); if (i < 0) return; const t = tubs[i];
    if (list.includes(t.nm) && !got.includes(t.nm) && oldest(t.nm) === t) { t.out = 1; got.push(t.nm); g.good(x, y); } else { err++; g.bad(x, y); E.cap(list.includes(t.nm) && !got.includes(t.nm) ? 'First in, first out. Take the older tub.' : 'Chef did not ask for that.'); }
    if (got.length >= n) { E.cap(err || peeks ? 'Mo: "Behind. Hot. Sharp. And next time, listen once."' : 'Chef nods. For Chef, that is a parade.'); g.finish(g.mark(K.clamp(1 - err * .2 - peeks * .1, 0, 1), 4 + n * 1.8), .8); } };
  g.draw = c => { R(c, 0, 0, E.W, E.H, '#cfe3ef'); R(c, 0, 0, E.W, 25, SLATE);
    if (!hidden()) { T(c, 'CHEF WHISPERS:', 4, 3, '#9fb4c8'); K.wrap(list.join(', ') + '.', 30).forEach((l, i) => T(c, l, 4, 10 + i * 6, '#ffffff')); } else { T(c, 'FROM MEMORY. OLDEST TUB FIRST.', 4, 5, '#9fb4c8'); T(c, got.length + ' OF ' + n + ' FETCHED', 4, 13, '#ffffff'); K.btn(c, PEEK, 'ASK AGAIN'); }
    for (let r = 0; r < 3; r++) R(c, 2, 50 + r * 24, 176, 2, STEEL2);
    tubs.forEach((t, i) => { if (t.out) return; const r = rect(i); box(c, r[0], r[1], r[2], r[3], '#f4f8fa', STEEL2); R(c, r[0] + 1, r[1] + 1, r[2] - 2, 3, '#9fd0ea'); T(c, t.nm, r[0] + 20, r[1] + 6, INK, { align: 'c' }); T(c, DAYS[t.day], r[0] + 20, r[1] + 13, DIM, { align: 'c' }); });
    if (g.t < show) { K.bar(c, 132, 18, 44, 1 - g.t / show, '#9fd0ea'); } g.fx(c); };
  g.want = () => { if (g.busy() || g.t < show + .1) return NO; const nm = list.find(q => !got.includes(q)); return nm ? mid(rect(tubs.indexOf(oldest(nm)))) : NO; };
  return g;
}

/* ---------- 3. plate: every element where Chef's sketch has it. Then wipe the rim ---------- */
function gPlate(E, ctx) {
  const d = ctx.data || {}, dish = d.dish || K.pick(DISHES), gold = !!d.gold, g = base(E, 30), kinds = [0, 1, 2, K.pick([3, 4, 5])], sp = spots(4), tol = (6 - 2 * E.d) * (gold ? .8 : 1), SX = 34, SY = 38, SR = 26, PX = 124, PY = 50, PR = 40;
  const tray = i => [12 + i * 16, 88], placed = [null, null, null, null], qs = [0, 0, 0, 0], smudge = [K.rnd(0, 6.28), K.rnd(0, 6.28)].map(a => ({ x: PX + Math.cos(a) * 36, y: PY + Math.sin(a) * 36, on: 1 })); let drag = null, wipe = false;
  const fin = () => { const a = qs.reduce((x, y) => x + y, 0) / 4; E.cap(a > .85 ? (gold ? 'Celeste carries it out herself.' : 'Chef: "A plate has one front. You found it."') : a > .5 ? 'Chef turns it two degrees and says nothing.' : 'Chef: "Again. As though you had not made it."'); g.finish(g.mark(a, 13), .9); };
  g.timeup = () => g.finish(qs.reduce((x, y) => x + y, 0) / 4 * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; if (wipe) { const s = smudge.find(q => q.on && Math.hypot(x - q.x, y - q.y) < 10); if (s) { s.on = 0; g.good(s.x, s.y); if (smudge.every(q => !q.on)) fin(); } return; } const i = [0, 1, 2, 3].find(k => !placed[k] && Math.hypot(x - tray(k)[0], y - tray(k)[1]) < 9); if (i !== undefined) drag = { i, x, y }; };
  g.move = (x, y) => { if (drag) { drag.x = x; drag.y = y; } };
  g.up = (x, y) => { if (!drag) return; const i = drag.i; drag = null; if (g.busy() || Math.hypot(x - PX, y - PY) > PR) return; placed[i] = [x, y]; const e = Math.hypot(x - (PX + sp[i][0] * PR), y - (PY + sp[i][1] * PR)); qs[i] = e <= tol ? 1 : e <= tol * 1.8 ? .7 : e <= tol * 2.8 ? .4 : .15; if (qs[i] >= .7) g.good(x, y); else g.bad(x, y); if (placed.every(Boolean)) wipe = true; };
  g.draw = c => { K.card(c, 3, 3, 62, 72); T(c, 'CHEF\'S SKETCH', 34, 6, DIM, { align: 'c' }); plateDisc(c, SX, SY + 4, SR, 1); R(c, SX - 1, SY + 4 + SR - 3, 3, 3, BAD); c.save(); c.translate(SX, SY + 4); c.scale(SR / PR, SR / PR); kinds.forEach((k, i) => drawEl(c, k, sp[i][0] * PR, sp[i][1] * PR, dish[2])); c.restore();
    T(c, dish[0], 34, 78, BAD, { align: 'c' }); kinds.forEach((k, i) => { if (!placed[i] && !(drag && drag.i === i)) drawEl(c, k, tray(i)[0], tray(i)[1], dish[2]); });
    plateDisc(c, PX, PY, PR); R(c, PX - 1, PY + PR - 3, 3, 3, BAD); if (gold) { T(c, 'GOLD GULL TABLE', PX, 2, '#8a6a00', { align: 'c', bg: GOLD }); }
    kinds.forEach((k, i) => { if (placed[i]) drawEl(c, k, placed[i][0], placed[i][1], dish[2]); }); if (wipe) for (const s of smudge) if (s.on) { disc(c, s.x, s.y, 3, '#c98f4e'); ring(c, s.x, s.y, 6 + Math.sin(g.t * 8), GOLD); }
    if (drag) drawEl(c, kinds[drag.i], drag.x, drag.y - 6, dish[2]); T(c, wipe ? 'WIPE THE RIM' : 'DRAG TO MATCH', 124, 96, DIM, { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; if (wipe) { const s = smudge.find(q => q.on); return s ? tap(s.x, s.y) : NO; } const i = placed.findIndex(p => !p); return { type: 'drag', x: tray(i)[0], y: tray(i)[1], tx: PX + sp[i][0] * PR, ty: PY + sp[i][1] * PR, ready: true }; };
  return g;
}

/* ---------- 4. sardine: four o'clock. One for Monsieur G., and not for the others ---------- */
function gSardine(E) {
  const g = base(E, 22), FLY = .7, v0 = 22 + 24 * E.d, gulls = [{ x: 60, v: v0, me: 1 }, { x: 120, v: -v0 * 1.3 }, { x: 30, v: v0 * .7 }]; if (E.d > .5) gulls.push({ x: 150, v: -v0 * .9 }); let tins = 3, fly = null, fed = false, msg = 'TAP WHERE HE WILL BE';
  const step = (o, dt) => { o.x += o.v * dt; if (o.x > 164) { o.x = 164; o.v = -o.v; } if (o.x < 16) { o.x = 16; o.v = -o.v; } }, ahead = (o, t) => { const q = { x: o.x, v: o.v }; for (let k = 0; k < Math.round(t / .02); k++) step(q, .02); return q.x; };
  g.timeup = () => g.finish(0);
  g.update = dt => { if (g.tick(dt)) return; for (const o of gulls) step(o, dt); if (fly) { fly.t += dt; if (fly.t >= FLY) { const hit = gulls.filter(o => Math.abs(o.x - fly.x) <= 9).sort((a, b) => Math.abs(a.x - fly.x) - Math.abs(b.x - fly.x))[0], used = 3 - tins; fly = null;
      if (hit && hit.me) { fed = true; g.good(hit.x, 40); E.cap('Celeste: "Monsieur G. has had his sardine. The dining room is safe."'); g.finish([1, .75, .5][used - 1] || .5, 1.2); } else { g.bad(hit ? hit.x : 90, 44); msg = hit ? 'THE WRONG GULL. HE SAW THAT.' : 'ON THE DECK. HE IS WAITING.'; if (tins <= 0) { E.cap('The tin is empty. Monsieur G. will remember this.'); g.finish(.15, 1.2); } } } } };
  g.down = x => { if (g.busy() || fly || tins <= 0) return; tins--; fly = { x: K.clamp(x, 10, 170), t: 0 }; };
  const gull = (c, o) => { const x = Math.round(o.x), f = o.v > 0 ? 1 : -1, big = o.me ? 1 : 0; disc(c, x, 38 - big, 6 + big, INK); disc(c, x, 38 - big, 5 + big, '#f4f4f4'); disc(c, x + f * 5, 31 - big, 4, INK); disc(c, x + f * 5, 31 - big, 3, '#ffffff'); R(c, x + f * 8 - (f < 0 ? 3 : 0), 31 - big, 4, 2, '#f2c230'); R(c, x + f * 6, 30 - big, 1, 1, INK); R(c, x - f * 7 - 2, 37, 5, 3, '#8a8f99'); R(c, x - 1, 44, 1, 4, '#f08a2e'); R(c, x + 2, 44, 1, 4, '#f08a2e'); if (o.me) { R(c, x - 2, 46, 3, 2, GOLD); if (fed) T(c, '!', x, 18, GOLD, { align: 'c' }); } };
  g.draw = c => { R(c, 0, 0, E.W, 48, '#bfe3f2'); R(c, 0, 20, E.W, 28, '#7fb6d6'); for (let k = 0; k < 6; k++) R(c, (k * 37 + g.t * 6) % 180, 26 + (k % 3) * 6, 8, 1, '#bfe3f2'); R(c, 0, 48, E.W, 3, '#5a321c'); for (let k = 0; k < 9; k++) R(c, 6 + k * 21, 51, 3, 16, '#8a5a2b'); R(c, 0, 66, E.W, 40, '#a8743f'); for (let k = 0; k < 5; k++) R(c, 0, 72 + k * 8, E.W, 1, '#8a5a2b');
    for (const o of gulls) gull(c, o); if (fly) { const p = fly.t / FLY, x = K.lerp(90, fly.x, p), y = K.lerp(96, 42, p) - Math.sin(p * 3.14) * 26; R(c, x - 4, y - 1, 8, 3, INK); R(c, x - 3, y, 6, 1, '#b9c2cc'); R(c, fly.x - 3, 49, 7, 1, '#ffffff'); }
    box(c, 78, 86, 24, 12, STEEL); for (let k = 0; k < tins; k++) R(c, 81 + k * 7, 89, 5, 6, '#7d8794'); T(c, 'HE WEARS THE GOLD RING', 4, 4, INK); T(c, msg, 90, 76, '#fff4dc', { align: 'c' }); T(c, '4:00', 174, 4, BAD, { align: 'r' }); g.fx(c); };
  g.want = () => { if (g.busy() || fly || tins <= 0) return NO; const me = gulls[0], px = ahead(me, FLY + .06); if (gulls.some(o => !o.me && Math.abs(ahead(o, FLY + .06) - px) < 13)) return NO; return tap(px, 40); };
  return g;
}

/* ---------- 5. fire (tier 2): work out when each dish starts, so the table lands together ---------- */
function gFire(E, ctx) {
  const d = ctx.data || {}, n = 3 + (E.d > .6 ? 1 : 0), g = base(E, 50), dishes = K.sample(DISHES, n), P = Math.max(dishes.reduce((a, q) => Math.max(a, q[1]), 0) + K.irnd(1, 4), 12), FIRE = [50, 90, 80, 14];
  const rows = dishes.map(q => { const need = P - q[1]; let v = need; while (v === need || v < 0) v = need + K.irnd(-3, 3); return { nm: q[0], dur: q[1], need, v, col: q[2] }; }), pitch = n === 4 ? 17 : 22, minus = i => [96, 16 + i * pitch, 16, 15], plus = i => [136, 16 + i * pitch, 16, 15]; let fired = 0, sc = 0;
  g.timeup = () => g.finish(0);
  g.update = dt => { if (g.tick(dt)) return; if (fired > 0) { fired += dt; if (fired > 2.4) { E.cap(sc >= .95 ? 'Chef, to the room: "Service."' : sc > .5 ? 'Mo: "The greens waited. Greens do not like to wait."' : 'Chef whispers: "Count back from the pass."'); g.finish(g.mark(sc, 16), .5); } } };
  g.down = (x, y) => { if (g.busy() || fired > 0) return; for (let i = 0; i < n; i++) { if (K.hit(minus(i), x, y, 1)) { rows[i].v = Math.max(0, rows[i].v - 1); E.beat(.5); return; } if (K.hit(plus(i), x, y, 1)) { rows[i].v = Math.min(P, rows[i].v + 1); E.beat(.5); return; } }
    if (K.hit(FIRE, x, y, 2)) { fired = .01; sc = rows.reduce((a, r) => { const e = Math.abs(r.v - r.need); return a + (e === 0 ? 1 : e === 1 ? .6 : e === 2 ? .3 : 0); }, 0) / n; if (sc >= .8) g.good(90, 50); else g.bad(90, 50); } };
  g.draw = c => { T(c, (d.table || 'THE TABLE').toUpperCase() + ': ON THE PASS AT :' + P, 4, 3, BAD); T(c, 'START = ' + P + ' - COOK', 4, 9, DIM);
    rows.forEach((r, i) => { const y = 16 + i * pitch; R(c, 2, y - 1, 176, pitch - 1, i % 2 ? '#efe2c4' : '#f8eed6');
      if (fired > 0) { const X = m => 4 + m / (P + 3) * 170, now = Math.min(1, fired / 2) * (P + 3), e = Math.min(now, r.v + r.dur); if (now > r.v) R(c, X(r.v), y + 2, X(e) - X(r.v), pitch - 7, r.v === r.need ? GOOD : '#f08a2e'); R(c, X(P), y - 1, 2, pitch - 1, GOLD); T(c, r.nm, 6, y + 4, INK); }
      else { T(c, r.nm, 5, y + 1, INK); T(c, 'COOK ' + r.dur + ' MIN', 5, y + 8, DIM); T(c, 'START', 72, y + 5, DIM); K.btn(c, minus(i), '-'); K.btn(c, plus(i), '+'); T(c, ':' + String(r.v).padStart(2, '0'), 124, y + 3, INK, { align: 'c', s: 1 }); T(c, '=:' + (r.v + r.dur), 176, y + 5, r.v + r.dur === P ? GOOD : DIM, { align: 'r' }); } });
    if (!fired) K.btn(c, FIRE, 'FIRE THE TABLE', { col: LITE }); g.fx(c); };
  g.want = () => { if (g.busy() || fired > 0) return NO; const i = rows.findIndex(r => r.v !== r.need); return i < 0 ? mid(FIRE) : mid(rows[i].v < rows[i].need ? plus(i) : minus(i)); };
  return g;
}

/* ---------- 6. season (tier 2): "tell me what is missing". Every spoon moves more than one thing ---------- */
const SPOON = [['SALT', [1, 0, 0], '#eeeeee'], ['LEMON', [0, 2, -1], '#ffe94a'], ['BUTTER', [0, -1, 2], '#ffe680'], ['STOCK', [-1, -1, -1], '#c98f4e']], SAUCES = ['BEURRE BLANC', 'THE JUS', 'BISQUE', 'SAUCE VIERGE', 'THE VELOUTE', 'FENNEL BROTH', 'MUSSEL LIQUOR', 'BROWN BUTTER'];
function gSeason(E) {
  const g = base(E, 50), ok = s => s.every(v => v >= 0 && v <= 6), add = (s, m) => s.map((v, i) => v + m[i]), key = s => s.join(''), s0 = [K.irnd(1, 3), K.irnd(1, 3), K.irnd(1, 3)]; let tg = s0.slice();
  const solve = from => { const seen = { [key(from)]: 1 }; let q = [[from, -1]]; if (key(from) === key(tg)) return { n: 0, first: -1 }; for (let depth = 1; depth < 14 && q.length; depth++) { const nq = []; for (const [s, f] of q) for (let m = 0; m < 4; m++) { const nx = add(s, SPOON[m][1]); if (!ok(nx) || seen[key(nx)]) continue; seen[key(nx)] = 1; const ff = f < 0 ? m : f; if (key(nx) === key(tg)) return { n: depth, first: ff }; nq.push([nx, ff]); } q = nq; } return { n: 99, first: 0 }; };
  for (let tries = 0, minN = 2 + Math.round(E.d * 2); tries < 60; tries++) { tg = s0.slice(); for (let k = 0; k < 4 + Math.round(E.d * 4); k++) { const nx = add(tg, K.pick(SPOON)[1]); if (ok(nx)) tg = nx; } if (solve(s0).n >= minN) break; } if (key(tg) === key(s0)) tg = add(s0, [1, 0, 0]);
  const best = solve(s0).n, budget = best + 2, nm = K.pick(SAUCES), cur = s0.slice(), AX = ['SALT', 'ACID', 'RICH'], br = i => [4 + i * 44, 126, 42, 20]; let used = 0;
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = [0, 1, 2, 3].find(k => K.hit(br(k), x, y)); if (i === undefined) return; const nx = add(cur, SPOON[i][1]); if (!ok(nx)) { g.fl = .2; g.flc = BAD; E.cap('That would take it off the scale.'); return; } used++; nx.forEach((v, k) => { cur[k] = v; }); E.beat(.5);
    if (key(cur) === key(tg)) { g.good(90, 60); E.cap('Mo tastes it. "Nothing is missing." He does not say that often.'); g.finish(g.mark(K.clamp(1 - (used - best) * .12, 0, 1), 20), 1); } else if (used >= budget) { const off = cur.reduce((a, v, k) => a + Math.abs(v - tg[k]), 0); g.bad(90, 60); E.cap('Mo: "It is a soup now. Start a new pan."'); g.finish(K.clamp(.45 - off * .08, 0, 1), 1); } };
  g.draw = c => { T(c, nm, 4, 4, BAD); T(c, 'SPOONS LEFT: ' + (budget - used), 176, 4, INK, { align: 'r' }); bigFace(c, 4, 14, MO, 0, 2); K.bubble(c, 32, 14, 110, ['TELL ME WHAT', 'IS MISSING.'], { tail: false });
    box(c, 146, 22, 30, 16, STEEL); R(c, 148, 24, 26, 6, '#f1d9a8'); R(c, 138, 26, 8, 3, INK);
    AX.forEach((a, i) => { const y = 48 + i * 17; T(c, a, 4, y + 4, INK); for (let k = 0; k < 7; k++) { box(c, 34 + k * 18, y, 16, 12, k <= cur[i] ? ['#eeeeee', '#ffe94a', '#f0b040'][i] : '#fff4dc', k === tg[i] ? BAD : STEEL2); if (k === tg[i]) { R(c, 34 + k * 18 + 6, y - 3, 4, 3, BAD); } } T(c, cur[i] === tg[i] ? 'OK' : cur[i] < tg[i] ? '+' + (tg[i] - cur[i]) : '-' + (cur[i] - tg[i]), 176, y + 4, cur[i] === tg[i] ? GOOD : BAD, { align: 'r' }); });
    T(c, 'RED BOX = WHERE IT SHOULD BE', 4, 100, DIM); SPOON.forEach((s, i) => { const r = br(i), nx = add(cur, s[1]); K.btn(c, r, s[0], { dim: !ok(nx) }); T(c, i === 3 ? 'ALL -1' : s[1].map((v, k) => (v ? AX[k][0] + (v > 0 ? '+' : '') + v : '')).filter(Boolean).join(' '), r[0] + 21, 117, DIM, { align: 'c' }); });
    T(c, 'S = SALT  A = ACID  R = RICH', 4, 108, DIM); g.fx(c); };
  g.want = () => (g.busy() ? NO : mid(br(solve(cur).first)));
  return g;
}

/* ---------- 7. check (tier 3): the commis's plate against the sketch. Find what is wrong ---------- */
function gCheck(E) {
  const nd = 3 + (E.d > .7 ? 1 : 0), g = base(E, 30), dish = K.pick(DISHES), kinds = [0, 1, 2, 3, 4, 5], sp = spots(6), LX = 46, RX = 134, CY = 52, PR = 34, els = kinds.map((k, i) => ({ k, x: sp[i][0] * PR, y: sp[i][1] * PR, col: dish[2] }));
  let mine, diffs, wrong = 0, found = 0;
  for (let tries = 0; tries < 40; tries++) { mine = els.map(e => Object.assign({}, e)); diffs = []; const idx = K.shuffle([0, 1, 2, 3, 4, 5]);
  for (let j = 0; j < nd; j++) { const e = mine[idx[j]], kind = j === nd - 1 ? 'smudge' : K.pick(['missing', 'moved', 'swap']);
    if (kind === 'smudge') { const a = K.rnd(0, 6.28); diffs.push({ x: Math.cos(a) * 30, y: Math.sin(a) * 30, smudge: 1, why: 'RIM' }); } else if (kind === 'missing') { e.gone = 1; diffs.push({ x: e.x, y: e.y, why: 'MISSING' }); }
    else if (kind === 'moved') { const a = Math.atan2(-e.y, -e.x) + K.rnd(-.6, .6); e.x += Math.cos(a) * 11; e.y += Math.sin(a) * 11; diffs.push({ x: e.x, y: e.y, why: 'MOVED' }); } else { e.k = e.k === 3 ? 5 : e.k === 5 ? 3 : e.k === 1 ? 2 : e.k === 2 ? 1 : e.k === 0 ? 0 : 3; if (e.k === 0) e.col = '#5a321c'; diffs.push({ x: e.x, y: e.y, why: 'WRONG' }); } }
    if (diffs.every((d, i) => diffs.every((o, k) => k <= i || Math.hypot(d.x - o.x, d.y - o.y) >= 19))) break; }   /* faults far enough apart that their rings and taps never overlap */
  g.timeup = () => g.finish(found / nd * .5);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy() || Math.hypot(x - RX, y - CY) > PR + 6) return; const d = diffs.find(q => !q.hit && Math.hypot(x - RX - q.x, y - CY - q.y) <= 10); if (d) { d.hit = 1; found++; g.good(x, y); E.prog(found, nd); E.cap('Fault ' + found + ' of ' + nd + ': ' + ({ RIM: 'a smudge on the rim', MISSING: 'something is missing', MOVED: 'that has moved', WRONG: 'that is the wrong thing' })[d.why] + '.'); } else { wrong++; g.bad(x, y); }
    if (found >= nd) { E.cap(wrong ? 'Sent back, with one apology you did not owe.' : 'Chef: "You see it now. You cannot stop seeing it. I am sorry."'); g.finish(g.mark(K.clamp(1 - wrong * .15, 0, 1), 12), .9); } };
  g.draw = c => { T(c, 'SKETCH', LX, 6, DIM, { align: 'c' }); T(c, 'TAP ' + nd + ' FAULTS', RX, 6, BAD, { align: 'c' }); plateDisc(c, LX, CY, PR, 1); plateDisc(c, RX, CY, PR); for (const e of els) drawEl(c, e.k, LX + e.x, CY + e.y, e.col); for (const e of mine) if (!e.gone) drawEl(c, e.k, RX + e.x, CY + e.y, e.col);
    for (const d of diffs) { if (d.smudge && !d.hit) disc(c, RX + d.x, CY + d.y, 2, '#c98f4e'); if (d.hit) { ring(c, RX + d.x, CY + d.y, 8, BAD); ring(c, RX + d.x, CY + d.y, 9, BAD); } } T(c, dish[0], 90, 94, INK, { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const d = diffs.find(q => !q.hit); return d ? tap(RX + d.x, CY + d.y) : NO; };
  E.prog(0, nd); return g;
}

/* ---------- 8. board (tier 3, the responsibility): which ticket fires first ---------- */
const FLAGS = [['ALLERGY', 0], ['THEATER', 1], ['GOLD', 2], ['CRITIC', 2], ['', 2], ['', 2], ['REGULAR', 2], ['BIRTHDAY', 2]];
function gBoard(E) {
  const n = 4 + (E.d > .7 ? 1 : 0), g = base(E, 40), waits = K.sample([4, 7, 9, 12, 15, 18, 22, 26], n), fl = K.shuffle([FLAGS[0], FLAGS[1], ...K.sample(FLAGS.slice(2), n - 2)]), cw = 176 / n;
  const tk = waits.map((w, i) => ({ t: K.irnd(2, 12), w, f: fl[i][0], pr: fl[i][1], n: 0 })), order = tk.slice().sort((a, b) => a.pr - b.pr || b.w - a.w), rect = i => [2 + i * cw, 36, cw - 2, 56]; let k = 0, err = 0, shake = -1, st = 0;
  g.timeup = () => g.finish(k / n * .5);
  g.update = dt => { g.tick(dt); st = Math.max(0, st - dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = tk.findIndex((t, j) => !t.n && K.hit(rect(j), x, y)); if (i < 0) return; if (tk[i] === order[k]) { k++; tk[i].n = k; g.good(x, y); E.prog(k, n); } else { err++; shake = i; st = .3; g.bad(x, y); E.cap(order[k].pr === 0 ? 'Allergy first: clean pans, clean board.' : order[k].pr === 1 ? 'The theater table has a curtain to make.' : 'After that: whoever has waited longest.'); }
    if (k >= n) { E.cap(err ? 'Celeste smooths over table nine. She will mention it later.' : 'Celeste: "Two are celebrating. Nine are apologizing. You cooked accordingly."'); g.finish(g.mark(K.clamp(1 - err * .2, 0, 1), 12), .9); } };
  g.draw = c => { R(c, 0, 0, E.W, 32, SLATE); T(c, 'CHEF\'S RULES:', 4, 3, '#9fb4c8'); T(c, '1 ALLERGY  2 THEATER  3 LONGEST WAIT', 4, 10, '#ffffff'); T(c, 'GOLD, CRITIC, BIRTHDAY: NO JUMPING', 4, 17, '#9fb4c8'); T(c, 'TAP THE TICKETS IN FIRING ORDER', 4, 24, GOLD); R(c, 0, 33, E.W, 2, STEEL2);
    tk.forEach((t, i) => { const r = rect(i), dx = shake === i && st > 0 ? Math.sin(st * 60) * 2 : 0; box(c, r[0] + dx, r[1], r[2], r[3], t.n ? '#d8d0bd' : '#ffffff'); T(c, t.n ? 'FIRE ' + t.n : 'TABLE', r[0] + dx + r[2] / 2, r[1] + 4, t.n ? GOOD : DIM, { align: 'c' }); T(c, t.t, r[0] + dx + r[2] / 2, r[1] + 11, INK, { align: 'c', s: 2 }); T(c, 'WAIT', r[0] + dx + r[2] / 2, r[1] + 25, DIM, { align: 'c' }); T(c, t.w + ' MIN', r[0] + dx + r[2] / 2, r[1] + 32, INK, { align: 'c' });
      if (t.f) T(c, t.f, r[0] + dx + r[2] / 2, r[1] + 42, t.pr < 2 ? BAD : '#8a6a00', { align: 'c', bg: t.pr < 2 ? '#ffd0c8' : '#ffe680' }); }); g.fx(c); };
  g.want = () => { if (g.busy() || k >= n) return NO; return mid(rect(tk.indexOf(order[k]))); };
  E.prog(0, n); return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'gull_cook',
  tiers: [
    { name: 'Commis', does: 'Dice clean, fetch from the walk-in by memory, plate to the sketch, the four o\'clock sardine', tease: [
      { who: 'bastien', text: 'One day you will fire a table. You will count backwards from the pass. Not yet.' }, { who: 'mo', text: 'Taste this. No. Do not tell me what is in it. One day, tell me what is missing.' },
      { who: 'sol', text: 'Pastry is decided in the first ten minutes. A station of your own is the same. You will see.' }, { who: 'celeste', text: 'When you have a station, I shall tell you who is celebrating. It changes the salt.' }] },
    { name: 'Chef de partie', welcome: { by: "sol", text: "Chef de partie. You fire tables and you season now. I will show you the spoons. They each do two things." }, does: 'Fire a table so it lands together, season the sauces', tease: [
      { who: 'bastien', text: 'At the pass you do not cook. You look. It is harder. You will stand there one day.' }, { who: 'celeste', text: 'Somebody decides which ticket goes first. Tonight it is Chef. He is watching how you count.' },
      { who: 'mo', text: 'The one at the pass sends plates back. Nobody thanks them. I thank them.' }, { who: 'bastien', text: 'A plate has one front. Soon you will be the one who says where it is.' }] },
    { name: 'Sous chef', welcome: { by: "bastien", text: "Sous chef. You check every plate against my sketch, and you call the board. My rules. Read them." }, does: 'Check every plate against the sketch, call the order of the board' }],
  tasks: [
    { id: 'season', name: 'Season the Sauce', station: 'gull_stove', minutes: 5, anim: 'work', bonus: 1.25, tier: 2 }, { id: 'check_plate', name: 'Check the Plate', station: 'gull_pass', minutes: 3, anim: 'stand', bonus: 1.25, tier: 3 },
    { id: 'call_board', name: 'Call the Board', station: 'gull_pass', minutes: 4, anim: 'talk', bonus: 1.5, tier: 3 }],
  firstDay: { by: "bastien", hello: "First service. Sol gives you a board. Mo shows you the walk-in. You say \"Oui, Chef.\" That is all you say.",
    phases: { open: "Mise en place. Brunoise. Small, square, the same.", build: "First tables. Plate to my sketch. Clean the rim.", rush: "A full book. No talking. Plates.", lull: "Last tables. Do not relax. They can taste it.", close: "Close down. The walk-in, labelled, oldest in front." }, bye: "...Acceptable. Tomorrow, the same, but better." },
  games: {
    brunoise: { teach: { by: "sol", lines: ["Dotted lines on the board: across, then down.", "Drag one long straight stroke along each.", "End to end. Chef counts the wobbles."] }, title: 'Brunoise', hint: 'Drag one long straight stroke along each dotted line: across first, then down.', tier: 1, make: gBrunoise },
    walkin: { teach: { by: "mo", lines: ["The list flashes up. Remember it.", "Then tap each tub on the list.", "Two of the same: take the OLDER date."] }, title: 'The Walk-In', hint: 'Remember the list. Then tap each tub: where there are two, take the older day.', tier: 1, make: gWalkin },
    plate: { teach: { by: "bastien", lines: ["The sketch shows where each element sits.", "Drag each one onto the plate, just there.", "Then tap the rim clean. Always the rim."] }, title: 'At the Pass', hint: 'Drag each element onto the plate where the sketch has it. Then tap the rim clean.', tier: 1, make: gPlate },
    sardine: { teach: { by: "celeste", lines: ["The gull with the gold ring circles the rail.", "Tap the rail where HE will land.", "He gets his sardine. Then he leaves the guests be."] }, title: 'Four O\'Clock', hint: 'Tap the rail where the gull with the gold ring will be when it lands.', tier: 1, make: gSardine },
    fire: { teach: { by: "bastien", lines: ["Each dish has a cooking time. The pass has a time.", "Set each start so start plus cook is the pass.", "Then FIRE. A table eats together."] }, title: 'Fire the Table', hint: 'Set each start so start + cook = the pass time. Then fire.', tier: 2, make: gFire },
    season: { teach: { by: "sol", lines: ["Three bars. Three red boxes to reach.", "Each spoon moves more than one bar.", "Think before you add. You cannot take it out."] }, title: 'What Is Missing', hint: 'Move all three bars to the red boxes. Each spoon moves more than one.', tier: 2, tall: true, make: gSeason },
    check: { teach: { by: "bastien", lines: ["Left: my sketch. Right: the plate.", "Tap every fault on the right-hand plate.", "A smear, a gap, a wrong side. All of them."] }, title: 'Check the Plate', hint: 'Compare with the sketch. Tap every fault on the right-hand plate.', tier: 3, make: gCheck },
    board: { teach: { by: "bastien", lines: ["My rules are at the top. An allergy fires first.", "Then the theater table. Then the longest wait.", "Gold, critic, birthday: they do NOT jump the line."] }, title: 'Call the Board', hint: 'Tap the tickets in the order they fire, by Chef\'s rules.', tier: 3, make: gBoard },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier;
    const table = gold => () => { const nm = h.pick(TABLES), dish = h.pick(DISHES), st = []; if (T3 >= 2) st.push(s('fire_table', { game: 'fire', data: { table: nm } })); else if (Math.random() < .4) st.push(s('walk_in', { game: 'walkin' }));
      st.push(s('plate', { game: 'plate', data: { dish, gold }, item: 'box' })); return { title: nm + (gold ? ' (the gold gull)' : ': ' + dish[0].toLowerCase()), steps: st }; };
    const tk = (a, b, max) => ({ id: 'table', every: [a, b], first: 2, max, patience: 110, make: table(false) });
    const sauce = { id: 'sauce', tier: 2, every: [70, 90], first: 30, max: 1, make: () => ({ title: 'Mo has a spoon for you', steps: [s('season', { game: 'season' })] }) };
    const chk = { id: 'chk', tier: 3, every: [26, 34], first: 8, max: 1, patience: 80, make: () => ({ title: 'The commis has a plate up', steps: [s('check_plate', { game: 'check' })] }) };
    const again = { id: 'again', filler: 1, make: () => ({ title: 'Shallots. Again.', steps: [s('mise', { name: 'Dice It Twice', game: 'brunoise' })] }) };
    return [
      { id: 'open', name: 'Mise en place', share: .2, say: 'Chef, quietly: "Shallots. Like wet sand."', must: [
        { id: 'cold', make: () => ({ title: 'Chef has a list', steps: [s('walk_in', { game: 'walkin', carry: 'box' })] }) },
        { id: 'dice', make: () => ({ title: 'Mise en place', steps: [s('mise', { game: 'brunoise' })] }) },
        { id: 'base', tier: 2, make: () => ({ title: 'The mother sauces', steps: [s('season', { name: 'Season the Base', game: 'season' })] }) },
        { id: 'gull', make: () => ({ title: 'Four o\'clock. Somebody is at the door.', steps: [s('sardine', { game: 'sardine' })] }) }] },
      { id: 'build', name: 'First tables', share: .2, say: 'Celeste: "Doors. Table two are celebrating. Cook accordingly."', stream: [tk(22, 30, 1), sauce, again] },
      { id: 'rush', name: 'A full book', share: .28, say: 'Chef whispers: "Full book. Nobody runs. Nobody is sorry."', must: [
        { id: 'board', tier: 3, par: true, make: () => ({ title: 'Five tickets at once', steps: [s('call_board', { game: 'board' })] }) },
        { id: 'gold', par: true, make: () => { const t = table(true)(); return t; } }], stream: [tk(16, 22, 1), chk] },
      { id: 'lull', name: 'Last tables', share: .16, say: 'Sol: "It is Tuesday somewhere. There is tart. Chef has had two slices."', stream: [tk(20, 28, 1), chk, again] },
      { id: 'close', name: 'Close down', share: .16, say: 'Mo: "A clean plate coming back is the only review that I read."', must: [
        { id: 'away', make: () => ({ title: 'Label, date, put away', steps: [s('walk_in', { name: 'Pull for Tomorrow', game: 'walkin' })] }) },
        { id: 'stock', tier: 2, make: () => ({ title: 'Tomorrow\'s stock', steps: [s('season', { name: 'Taste the Stock', game: 'season' })] }) },
        { id: 'last', tier: 3, make: () => ({ title: 'The last plate of the night', steps: [s('check_plate', { game: 'check' })] }) }], stream: [again] }];
  },
  goals: [
    { id: 'nowait', text: 'No table waits past its patience', bonus: 3, test: s => s.missed === 0 && s.tasks > 0 },
    { id: 'front', text: 'Every plate 2 stars or better', bonus: 4, test: s => s.count('plate') > 1 && s.min('plate') >= .55 },
    { id: 'clean', text: 'Clean knife: brunoise averages 3 stars', bonus: 3, test: s => s.count('brunoise') > 0 && s.avg('brunoise') >= .85 },
    { id: 'once', text: 'Chef never repeats a list', bonus: 3, test: s => s.count('walkin') > 0 && s.min('walkin') >= .85 },
    { id: 'gull', text: 'Monsieur G. fed with the first sardine', bonus: 3, test: s => s.best('sardine') >= .95 },
    { id: 'land', tier: 2, text: 'Every table lands together', bonus: 4, test: s => s.count('fire') > 0 && s.min('fire') >= .85 },
    { id: 'mo', tier: 2, text: 'Nothing missing: sauces 2 stars or better', bonus: 3, test: s => s.count('season') > 0 && s.min('season') >= .55 },
    { id: 'eye', tier: 3, text: 'No fault leaves the pass', bonus: 5, test: s => s.count('check') > 0 && s.min('check') >= .8 },
    { id: 'board', tier: 3, text: 'The board called without a mistake', bonus: 5, test: s => s.best('board') >= .95 }],
  pace: 4,
};
export const order = 140;
export function init(G) { G.jobGames.register(SPEC); }
