// courier.js — the COURIER as its own little game (docs/JOBS_OVERHAUL.md; owner msg 287). The only job played out in the open city: the real doors stay.
//
// DESIGN. The fantasy: ZipParcel's legs. Rhonda's rule: it gets there dry, on time and right side up. The core loop is a RUN, and a run is now a small plan you make
// and then live with: PLAN the route on a map of the real stops (choose the order, watch the distance), LOAD the bag in drop order (last drop in first, so the first
// drop is on top), then walk the city and at every real door do the PROOF OF DELIVERY (the right buzzer among the name plates, hold the scanner still for the
// signature), and SCAN back in. The order you planned is the order the doors come up, so a lazy plan costs real walking. Over a shift: the opening is the first plan
// and bag, the morning run is gentle, THE NOON DROP is a bigger bag on tighter clocks, the quiet streets are single parcels with no clock (and the difficult ones),
// the close is the cage. Tier 2 (Courier) adds what happens when nobody answers (safe place, neighbor or a "sorry we missed you" card: the label decides), strays in
// the cage that are not yours, the fragile cake that must not slide, and sorting the undelivered returns at scan-in. Tier 3 (Express Courier) adds RESPONSIBILITY at
// Rhonda's desk: handing out tomorrow's runs to Dez, Sal and yourself (who can carry what, how many), and settling a wrong-address claim from the proof on file;
// cash-on-delivery and fragile labels join the door rules, and the red-flag express parcel crosses town. The thing people remember: watching the bad route you drew.
//
// GAMES (id, tier): route 1 (tap the stops in the order you will walk them), sort 1 (load the bag last drop first), door 1 (buzzer + signature; from tier 2 the
// no-answer decision), cake 2 (hold / let go to keep the cake centered), scanin 2 (returns into Redeliver / Return / Hold), assign 3 (jobs to couriers under their
// limits), claim 3 (label against proof: show proof, our mistake, or ask who signed).
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { cityWorld, doorsNear } from '../_jobs_work.js';
import { shell, say, frame, closing } from './_station_agent_kit.js';

const NAMES = ['OKAFOR', 'LIM', 'BEAUMONT', 'REYES', 'TRAN', 'PINTO', 'DIAZ', 'WARSAME', 'HOLLAND', 'GREER', 'LINDQVIST', 'NWOSU', 'SANTOS', 'GALE', 'KAMINSKI', 'DOYLE'];
const FAKE = ['HARBOR BAKERY', 'PIER 7 OFFICE', 'MERIDIAN TOWER', 'OLD TOWN BOOKS', 'LANTERN ROW 12', 'HILLCREST FLATS', 'BAY TRUST', 'FISH HALL', 'ORPHEUM STAGE DOOR', 'MAPLE DAIRY'];
const BOXC = ['#c99a62', '#b9895a', '#d8b27a', '#a8784a', '#c2a878', '#b08a5a', '#d2a26a'];
const up = s => String(s || '').toUpperCase().replace(/[^A-Z0-9 &'.,:-]/g, '').replace(/\s+/g, ' ').trim(), cut = (s, n) => { if (s.length <= n) return s; let out = ''; for (const w of s.split(' ')) { if ((out ? out + ' ' + w : w).length > n) break; out = out ? out + ' ' + w : w; } return out || s.slice(0, n).trim(); };   /* shorten at a word, never in the middle of one */
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function nearest(dep, stops) { const left = stops.map((_, i) => i), out = []; let at = dep; while (left.length) { left.sort((a, b) => dist(stops[a], at) - dist(stops[b], at)); const k = left.shift(); out.push(k); at = stops[k]; } return out; }
/** a run: n real doors near the depot (far = across town). fake = a made-up run when there is no city (a game opened without a ticket) */
function makeRun(level, n, far, fake) {
  let dep = { x: 0, y: 0 }, stops = [];
  try { const w = fake ? null : cityWorld(); if (w) { const d0 = w.pois.find(p => p.id === 'door:courier'); dep = d0 ? { x: d0.x, y: d0.y } : { x: G.player.x, y: G.player.y }; const seen = {};
    const doors = doorsNear(dep.x, dep.y, p => p.id !== 'door:courier' && !!p.name).filter(p => { const k = up(p.name); if (!k || seen[k]) return false; seen[k] = 1; return true; });
    const pool = far ? doors.slice(-14) : doors.slice(0, [8, 14, 22, 40][level - 1] || 8); stops = K.sample(pool, n).map(p => ({ x: p.x, y: p.y, name: up(p.name), label: p.name, id: p.id })); } } catch (e) { stops = []; }
  if (stops.length < n) { if (!fake) return null; dep = { x: 0, y: 0 }; stops = K.sample(FAKE, n).map(nm => ({ x: K.rnd(-40, 40), y: K.rnd(-40, 40), name: nm, label: nm })); }
  const who = K.sample(NAMES, n); stops.forEach((s, i) => { s.who = who[i]; s.flat = K.irnd(1, 6) + K.pick(['A', 'B', 'C']); s.k = i; });
  return { dep, stops, order: nearest(dep, stops), out: {} };
}
const orderOf = run => (run.out && run.out.order && run.out.order.length === run.stops.length ? run.out.order : run.order);
/** the route game is over: the delivery steps of this run's ticket come up in the order the player drew */
function applyRoute(w, run) {
  try { const ord = orderOf(run); run.order = ord; const o = w.orders.find(q => q.steps.some(st => st.rn === run && st.rk !== undefined)); if (!o) return; const idx = [], cs = [];
    o.steps.forEach((st, i) => { if (st.rn === run && st.rk !== undefined) { idx.push(i); cs.push(st); } }); cs.sort((a, b) => ord.indexOf(a.rk) - ord.indexOf(b.rk)); let at = run.dep;
    cs.forEach((st, j) => { const p = run.stops[st.rk], d = dist(p, at); at = p; st.budget = ((j ? 20 : 45) + d * .7) * (st.tight ? .85 : 1); st.keep = j < cs.length - 1; o.steps[idx[j]] = st; }); } catch (e) { console.error(e); }
}
const PARCEL = (g, x, y, w, h, c, tape) => { K.box(g, x, y, w, h, c); K.R(g, x + Math.floor(w / 2) - 1, y + 1, 3, h - 2, tape || '#e9dcc0'); };

/* ---------------------------------------------------------------- 1. plan the route ---------------------------------------------------------------- */
function routeGame(E, ctx) {
  const run = ctx.data && ctx.data.stops ? ctx.data : makeRun(ctx.level, Math.min(5, ctx.tier + 2), false, true), st = run.stops, n = st.length, MX = 12, MY = 12, MW = 156, MH = 100, UNDO = [124, 142, 52, 15];
  const all = [run.dep, ...st], x0 = Math.min(...all.map(p => p.x)), x1 = Math.max(...all.map(p => p.x)), y0 = Math.min(...all.map(p => p.y)), y1 = Math.max(...all.map(p => p.y)), sc = Math.min(MW / Math.max(1, x1 - x0), MH / Math.max(1, y1 - y0));
  const P = all.map(p => ({ x: MX + (MW - (x1 - x0) * sc) / 2 + (p.x - x0) * sc, y: MY + (MH - (y1 - y0) * sc) / 2 + (p.y - y0) * sc }));
  for (let it = 0; it < 30; it++) for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) { let dx = P[b].x - P[a].x, dy = P[b].y - P[a].y, d = Math.hypot(dx, dy); if (d >= 24) continue; if (d < .01) { dx = 1; dy = a - b; d = Math.hypot(dx, dy); } const m = (24 - d) / 2 / d;
    P[a].x = K.clamp(P[a].x - dx * m, MX, MX + MW); P[a].y = K.clamp(P[a].y - dy * m, MY, MY + MH); P[b].x = K.clamp(P[b].x + dx * m, MX, MX + MW); P[b].y = K.clamp(P[b].y + dy * m, MY, MY + MH); }
  const len = ord => { let d = 0, at = P[0]; for (const k of ord) { d += dist(P[k + 1], at); at = P[k + 1]; } return d + dist(at, P[0]); };
  let best = null, bestL = 1e9; (function perm(a, rest) { if (!rest.length) { const l = len(a); if (l < bestL - .001) { bestL = l; best = a.slice(); } return; } rest.forEach((k, i) => perm(a.concat(k), rest.slice(0, i).concat(rest.slice(i + 1)))); })([], st.map((_, i) => i));
  const part = ord => { let d = 0, at = P[0]; for (const k of ord) { d += dist(P[k + 1], at); at = P[k + 1]; } return d; }, m = l => Math.round(l / Math.max(.05, sc) * 2);
  E.cap('Tap the stops in the order you will walk them. The doors will come up in this order.');
  return shell(E, { n: 1, secs: 32, pause: 1.3,
    start() { return { ch: [], fin: 0 }; },
    draw(g, S) {
      const r = S.r; K.box(g, 4, 4, 172, 116, '#dfe9d4'); for (let x = 20; x < 172; x += 26) K.R(g, x, 5, 3, 114, '#f1ede4'); for (let y = 18; y < 116; y += 22) K.R(g, 5, y, 170, 3, '#f1ede4');
      let at = P[0]; for (const k of r.ch) { K.line(g, at.x, at.y, P[k + 1].x, P[k + 1].y, '#d8342e', 2); at = P[k + 1]; } if (r.ch.length === n) K.line(g, at.x, at.y, P[0].x, P[0].y, '#d8342e', 2);
      K.box(g, P[0].x - 7, P[0].y - 6, 15, 12, K.GOLD); K.text(g, 'ZP', P[0].x, P[0].y - 2, K.INK, { align: 'c' });
      st.forEach((s, i) => { const p = P[i + 1], j = r.ch.indexOf(i); K.disc(g, p.x, p.y, 7, K.INK); K.disc(g, p.x, p.y, 6, j >= 0 ? '#bfe8a8' : '#ffffff'); K.text(g, 'ABCDE'[i], p.x - 1, p.y - 2, K.INK); if (j >= 0) K.text(g, String(j + 1), p.x + 7, p.y - 9, '#d8342e', { bg: '#ffffff' }); });
      st.forEach((s, i) => K.text(g, 'ABCDE'[i] + ' ' + cut(s.name, 19), 5 + (i % 2) * 88, 123 + Math.floor(i / 2) * 6, K.INK));
      K.text(g, 'ROUTE ' + m(r.ch.length === n ? len(r.ch) : part(r.ch)) + ' M' + (S.wait > 0 ? '   BEST ' + m(bestL) + ' M' : ''), 5, 147, S.wait > 0 ? '#2f7a2a' : K.INK); K.btn(g, UNDO, 'START OVER', { dim: !r.ch.length });
    },
    down(x, y, S) { const r = S.r; if (K.hit(UNDO, x, y, 1)) { r.ch = []; return; } const i = st.findIndex((_, k) => r.ch.indexOf(k) < 0 && Math.hypot(P[k + 1].x - x, P[k + 1].y - y) < 10); if (i < 0) return; r.ch.push(i); K.spark(S.parts, x, y, K.GOLD, 3);
      if (r.ch.length === n) { const ratio = bestL / Math.max(1, len(r.ch)); if (run.out) run.out.order = r.ch.slice(); S.end(ratio >= .98 ? 1 : K.clamp(.35 + .65 * (ratio - .65) / .33), 90, 60); } },
    want(S) { const k = best.find(q => S.r.ch.indexOf(q) < 0); if (k === undefined) return { ready: false }; return { type: 'tap', x: P[k + 1].x, y: P[k + 1].y, ready: true }; } });
}

/* ---------------------------------------------------------------- 2. load the bag in drop order ---------------------------------------------------------------- */
function sortGame(E, ctx) {
  const run = ctx.data && ctx.data.stops ? ctx.data : makeRun(ctx.level, Math.min(5, ctx.tier + 2), false, true), drops = orderOf(run).map(k => run.stops[k]), n = drops.length;
  const strays = ctx.tier >= 2 ? K.sample(NAMES.filter(f => !drops.some(d => d.who === f)), ctx.tier >= 3 && n < 5 ? 2 : 1).map(who => ({ who, stray: 1 })) : [];
  const rect = j => [58 + (j % 3) * 31, 15 + Math.floor(j / 3) * 31, 29, 28];
  E.cap(strays.length ? 'Last drop goes in first. A name that is not on the list stays on the bench.' : 'Last drop goes in first, so that the first drop ends up on top.');
  return shell(E, { n: 1, secs: 24, pause: 1,
    start() { return { ps: K.shuffle([...drops.map((d, i) => ({ who: d.who, i })), ...strays]).map((p, j) => Object.assign(p, { c: BOXC[j % BOXC.length], h: 16 + (j * 7) % 9 })), next: n - 1, err: 0, bad: -1, stack: [] }; },
    timeout(S) { const r = S.r; S.end(.3 * r.stack.length / n - .01); },
    draw(g, S) {
      const r = S.r; K.text(g, 'DROPS', 3, 6, K.INK); drops.forEach((d, i) => { const done = r.stack.some(p => p.i === i); K.text(g, (i + 1) + ' ' + cut(d.who, 9), 3, 16 + i * 17, done ? '#2f7a2a' : K.INK); K.text(g, cut(d.name, 12), 3, 23 + i * 17, '#8a8272'); });
      K.R(g, 56, 13, 95, 94, '#d8ccae'); r.ps.forEach((p, j) => { if (p.in) return; const q = rect(j); PARCEL(g, q[0] + 1, q[1] + q[3] - p.h - 1, q[2] - 2, p.h, r.bad === j && S.flash > 0 ? '#e8776c' : p.c); K.R(g, q[0] + 3, q[1] + q[3] - p.h + 2, q[2] - 6, 8, '#ffffff'); K.text(g, cut(p.who, 6), q[0] + 4, q[1] + q[3] - p.h + 4, K.INK); });
      K.box(g, 153, 13, 25, 94, '#3b6fd0'); K.R(g, 155, 15, 21, 90, '#234f8a'); K.text(g, 'BAG', 165, 6, K.INK, { align: 'c' }); r.stack.forEach((p, k) => { PARCEL(g, 156, 92 - k * 15, 19, 13, p.c); K.text(g, String(p.i + 1), 158, 96 - k * 15, K.INK, { bg: '#ffffff' }); });
    },
    down(x, y, S) { const r = S.r, j = r.ps.findIndex((p, i) => !p.in && K.hit(rect(i), x, y)); if (j < 0) return; const p = r.ps[j];
      if (p.stray) { r.err++; r.bad = j; S.buzz(); E.cap(p.who + ' is not on this run. Leave it for Dez.'); return; } if (p.i !== r.next) { r.err++; r.bad = j; S.buzz(); E.cap('Not yet. The LAST drop on the list goes in first.'); return; }
      p.in = 1; r.stack.push(p); r.next--; K.spark(S.parts, 165, 92 - r.stack.length * 15, K.GOLD, 4); if (r.next < 0) S.end(Math.max(.2, 1 - .25 * r.err), 165, 40); },
    want(S) { const r = S.r, j = r.ps.findIndex(p => !p.in && p.i === r.next); if (j < 0) return { ready: false }; const q = rect(j); return { type: 'tap', x: q[0] + 14, y: q[1] + 18, ready: true }; } });
}

/* ---------------------------------------------------------------- 3. at the door: the buzzer, then the signature or the decision ---------------------------------------------------------------- */
const FLAGS = { sig: 'SIGNATURE REQUIRED', safe: 'SAFE PLACE OK: PORCH', neigh: 'NEIGHBOR OK', cod: 'CASH ON DELIVERY: $12', frag: 'FRAGILE' }, DB = [[4, 139, 56, 16], [62, 139, 56, 16], [120, 139, 56, 16]], DB_T = ['SAFE PLACE', 'NEIGHBOR', 'LEAVE A CARD'];
const OPEN_SAY = ['COMING! OH, LOVELY.', 'IS THAT FOR ME? AT LAST.', 'YOU FOUND IT. NOBODY FINDS IT.', 'ONE MOMENT. MIND THE CAT.', 'OH GOOD, IT IS DRY.', 'YOU ARE NOT DEZ. DEZ RUNS.', 'WHERE DO I SIGN, DEAR?', 'THAT WAS QUICK!'];
function doorGame(E, ctx) {
  const tier = ctx.tier, d = ctx.data || {}, stop = d.stop || makeRun(1, 1, false, true).stops[0], PAD = [8, 118, 164, 36];
  const prect = j => [8 + (j % 2) * 84, 50 + Math.floor(j / 2) * 20, 80, 17];
  const sets = tier >= 3 ? [['sig'], ['safe'], ['neigh'], [], ['cod', 'safe'], ['frag', 'safe'], ['frag', 'neigh'], ['safe', 'neigh']] : [['sig'], ['safe'], ['neigh'], [], ['safe', 'neigh']];
  const decide = f => (f.includes('sig') || f.includes('cod') ? 2 : f.includes('safe') && !f.includes('frag') ? 0 : f.includes('neigh') ? 1 : 2);
  E.cap('Find the name on the label among the buzzers.');
  return shell(E, { n: 1, secs: 26, pause: 1,
    start() { const others = K.shuffle(NAMES.filter(x => x !== stop.who)), fl = stop.flat, of = (parseInt(fl, 10) % 6 + 1) + fl.slice(-1), twin = stop.who.slice(0, -2) + stop.who.slice(-1) + stop.who.slice(-2, -1);
      const plates = K.shuffle([{ f: fl, w: stop.who, ok: 1 }, { f: of, w: twin === stop.who ? others[3] : twin }, { f: fl.slice(0, -1) + (fl.slice(-1) === 'A' ? 'B' : 'A'), w: others[0] }, { f: K.irnd(1, 6) + 'C', w: others[1] }, { f: K.irnd(1, 6) + 'B', w: others[2] }, { f: K.irnd(1, 6) + 'A', w: others[4] }]);
      const home = tier < 2 || Math.random() < .45, flags = tier < 2 ? ['sig'] : K.pick(sets);
      return { plates, home, flags, stage: 0, err: 0, ring: 0, prog: 0, held: false, pick: -1, seed: K.irnd(1, 9000), q2: 0, line: K.pick(OPEN_SAY) }; },
    tick(dt, S) { const r = S.r; if (r.ring > 0) { r.ring -= dt; if (r.ring <= 0) { r.stage = 2; E.cap(r.home ? 'Hold on the pad while they sign. Let go when the line reaches the gold.' : 'Nobody home. The label decides: signature or cash due means a card.'); } }
      if (r.stage === 2 && r.home && r.held) { r.prog += dt / 1.8; if (r.prog >= 1.15) { r.held = false; fin(S, .6); } } },
    draw(g, S) {
      const r = S.r; K.card(g, 4, 4, 172, 38); K.R(g, 5, 5, 170, 8, '#f2c230'); K.text(g, 'ZIPPARCEL', 8, 7, K.INK); K.text(g, 'TO: ' + stop.who, 8, 17, K.INK); K.text(g, 'FLAT ' + stop.flat + ', ' + cut(stop.name, 26), 8, 25, K.INK);
      K.text(g, r.flags.map(f => FLAGS[f]).join(' + ') || 'NO NOTES', 8, 33, r.flags.includes('sig') || r.flags.includes('cod') ? '#8f1f1b' : '#3b4a7a');
      K.box(g, 4, 46, 172, 66, '#8a8f99'); r.plates.forEach((p, j) => { const q = prect(j); K.box(g, q[0], q[1], q[2], q[3], r.pick === j ? (p.ok ? '#bfe8a8' : '#f8b0a8') : '#f1ede4'); K.disc(g, q[0] + 8, q[1] + 8, 4, K.INK); K.disc(g, q[0] + 8, q[1] + 8, 3, p.ok && r.stage > 0 ? K.GOLD : '#d8a848'); K.text(g, p.f + ' ' + cut(p.w, 12), q[0] + 16, q[1] + 6, K.INK); });
      if (r.stage === 1) K.text(g, 'RINGING...', 90, 126, K.INK, { align: 'c' });
      if (r.stage === 2 && r.home) { say(g, r.seed, 1, r.line, 4, 114, 172); K.card(g, PAD[0], PAD[1] + 14, PAD[2], PAD[3] - 12, '#eaf6fb'); K.text(g, 'X', 14, 146, K.INK); K.R(g, 22, 151, 140, 1, '#8a8698'); K.R(g, 22 + Math.round(140 * .85 / 1.15), 147, Math.round(140 * .3 / 1.15), 4, K.GOLD);
        const L = Math.round(140 * Math.min(1.15, r.prog) / 1.15); for (let x = 0; x < L; x++) K.R(g, 22 + x, 147 + Math.round(Math.sin(x * .55) * 2 + Math.sin(x * .21) * 2), 1, 1, '#234f8a'); }
      if (r.stage === 2 && !r.home) { K.text(g, 'NO ANSWER. FOLLOW THE LABEL:', 6, 116, K.INK); K.text(g, 'SIGNATURE OR CASH DUE: CARD ONLY.', 6, 123, '#8f1f1b'); K.text(g, tier >= 3 ? 'FRAGILE: NEVER A SAFE PLACE.' : 'NO NOTES AT ALL: A CARD.', 6, 130, '#3b4a7a');
        DB.forEach((q, k) => { K.btn(g, q, DB_T[k], { on: S.wait > 0 && r.pick2 === k }); if (S.wait > 0 && k === decide(r.flags)) frame(g, q, K.GOOD); }); }
    },
    down(x, y, S) { const r = S.r;
      if (r.stage === 0) { const j = r.plates.findIndex((_, i) => K.hit(prect(i), x, y)); if (j < 0) return; r.pick = j; if (r.plates[j].ok) { r.stage = 1; r.ring = .7; K.spark(S.parts, x, y, K.GOLD, 4); } else { r.err++; S.buzz(); E.cap('Wrong buzzer. Somewhere a dog barks. Read the label again.'); } return; }
      if (r.stage !== 2) return; if (r.home) { if (K.hit(PAD, x, y, 4)) r.held = true; return; }
      const k = DB.findIndex(q => K.hit(q, x, y, 1)); if (k < 0) return; r.pick2 = k; fin(S, k === decide(r.flags) ? 1 : 0); },
    up(x, y, S) { const r = S.r; if (r.stage === 2 && r.home && r.held) { r.held = false; if (r.prog < .25) { r.prog = 0; return; } fin(S, r.prog >= .85 ? 1 : .7 * r.prog / .85); } },
    want(S) { const r = S.r; if (r.stage === 0) { const q = prect(r.plates.findIndex(p => p.ok)); return { type: 'tap', x: q[0] + 40, y: q[1] + 8, ready: true }; } if (r.stage !== 2) return { ready: false };
      if (r.home) return { type: 'hold', x: 90, y: 140, ready: true, release: r.prog >= .93 }; const q = DB[decide(r.flags)]; return { type: 'tap', x: q[0] + 28, y: q[1] + 8, ready: true }; } });
  function fin(S, q2) { const r = S.r; S.end(K.clamp((Math.max(0, 1 - .34 * r.err) + q2) / 2 + (q2 >= 1 && !r.err ? 0 : -.001)), 90, 130); }
}

/* ---------------------------------------------------------------- 4. the cake: keep it in the middle of the box ---------------------------------------------------------------- */
const CAKE = ['......rr......', '.....rrrr.....', '..pppppppppp..', '.pppwpppwpppp.', '.pppppppppppp.', '.cccccccccccc.', '.cwcwcwcwcwcc.', '.cccccccccccc.', '.pppppppppppp.', '.cccccccccccc.', '..cccccccccc..'], CAKEP = { r: '#d8342e', p: '#f4a6c0', w: '#ffffff', c: '#c98f62' };
function cakeGame(E, ctx) {
  E.cap('Hold to tip the box to the right, let go to tip it left. Keep the cake in the middle.');
  return shell(E, { n: 1, secs: 15, pause: 1,
    start() { return { x: 0, v: 0, tilt: 0, held: false, good: 0, drops: 0, jolt: 2, scroll: 0, bump: 0 }; },
    tick(dt, S) { const r = S.r; r.tilt = K.clamp(r.tilt + (r.held ? 3.2 : -3.2) * dt, -1, 1); r.v += r.tilt * (1.15 + .5 * E.d) * dt; r.v *= Math.max(0, 1 - 1.1 * dt); r.x += r.v * dt; r.scroll += dt * 26; r.bump = Math.max(0, r.bump - dt);
      r.jolt -= dt; if (r.jolt <= 0) { r.jolt = 2.4 + Math.random() * 1.6 - E.d; r.v += (Math.random() < .5 ? -1 : 1) * (.35 + .35 * E.d); r.bump = .25; }
      if (Math.abs(r.x) >= 1) { r.drops++; r.x = 0; r.v = 0; S.buzz(); E.cap('It slid into the side of the box. Gently!'); } else if (Math.abs(r.x) < .5) r.good += dt; },
    timeout(S) { const r = S.r, q = K.clamp(r.good / S.secs * 1.2 - .22 * r.drops); S.t = S.secs; S.end(q, 90, 50); },
    draw(g, S) {
      const r = S.r, by = r.bump > 0 ? -2 : 0; K.R(g, 0, 0, 180, 110, '#cfe6f2'); K.R(g, 0, 78, 180, 32, '#b9b2a4'); for (let x = -(r.scroll % 30); x < 180; x += 30) K.R(g, x, 78, 1, 32, '#9a9488'); K.box(g, 150, 30, 26, 48, '#8a5a3a'); K.disc(g, 171, 56, 1, K.GOLD);
      const a = r.tilt * 7; K.line(g, 28, 62 - a + by, 152, 62 + a + by, K.INK, 3); K.line(g, 28, 62 - a + by, 28, 40 - a + by, K.INK, 2); K.line(g, 152, 62 + a + by, 152, 40 + a + by, K.INK, 2);
      K.R(g, 60, 64 + by, 60, 2, K.GOLD); const cx = 90 + r.x * 52; K.sprite(g, CAKE, CAKEP, cx - 14, 39 + by + Math.round(a * r.x), 2);
      K.box(g, 18, 60 - a + by, 12, 9, '#f6d3b3'); K.box(g, 150, 60 + a + by, 12, 9, '#f6d3b3'); K.text(g, 'FRAGILE: CAKE', 4, 5, '#8f1f1b'); K.text(g, r.drops ? 'BUMPS ' + r.drops : 'DO NOT RUN', 176, 5, K.INK, { align: 'r' });
      K.btn(g, [60, 88, 60, 16], r.held ? 'TIP RIGHT >' : '< TIP LEFT', { on: r.held });
    },
    down(x, y, S) { S.r.held = true; }, up(x, y, S) { S.r.held = false; },
    want(S) { const r = S.r, push = r.x + .55 * r.v + .12 * r.tilt < 0; return { type: 'hold', x: 90, y: 96, ready: push || r.held, release: !push }; } });
}

/* ---------------------------------------------------------------- 5. scan-in: the returns ---------------------------------------------------------------- */
const RET = [['CARDED: TRY 1 OF 3', 0], ['CARDED: TRY 2 OF 3', 0], ['NOBODY HOME: CARDED', 0], ['CARDED: TRY 3 OF 3', 1], ['REFUSED AT THE DOOR', 1], ['NO SUCH ADDRESS', 1], ['CUSTOMER WILL COLLECT', 2], ['HOLD: AWAY TILL FRIDAY', 2], ['WET LABEL: CANNOT READ', 2]];
function scaninGame(E, ctx) {
  let game = null, last = -1; const mark = E.bins(['Redeliver', 'Return', 'Hold'], i => { if (game && game._pick) game._pick(i); });
  E.cap('Read the sticker. The card on the right says which cage.');
  game = shell(E, { n: 5, secs: 9 - 2.5 * E.d,
    start(i) { let k = K.irnd(0, RET.length - 1); if (k === last) k = (k + 1) % RET.length; last = k; return { txt: RET[k][0], bin: RET[k][1], who: K.pick(NAMES), c: BOXC[i % BOXC.length], pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 84, 180, 26, '#8a8f99'); K.R(g, 0, 84, 180, 2, '#5b5566'); PARCEL(g, 8, 34, 78, 50, r.c); K.box(g, 14, 40, 66, 20, '#ffffff'); K.text(g, 'TO: ' + cut(r.who, 9), 17, 43, K.INK); K.text(g, 'ZIPPARCEL', 17, 51, '#8a8272');
      K.box(g, 4, 66, 88, 13, '#ffd84a'); K.text(g, cut(r.txt, 21), 7, 70, K.INK); K.R(g, 30, 6, 4, 26, '#d8342e'); K.box(g, 22, 4, 20, 8, '#3a3f4c'); K.text(g, 'SCAN', 24, 16, S.wait > 0 ? K.GOOD : '#8a8272');
      K.card(g, 98, 6, 78, 76, '#eaf6fb'); K.text(g, 'THE CAGES', 102, 10, K.INK); [['REDELIVER:', 'CARDED, TRY 1', 'OR TRY 2'], ['RETURN:', 'TRY 3, REFUSED,', 'NO SUCH ADDRESS'], ['HOLD:', 'COLLECT, AWAY,', 'CANNOT READ']].reduce((y, L, k) => { L.forEach((l, j) => K.text(g, l, 102, y + j * 6, j ? K.INK : ['#234f8a', '#8f1f1b', '#2f7a2a'][k])); return y + L.length * 6 + 3; }, 19);
      K.text(g, S.wait > 0 ? (S.ok ? 'RIGHT CAGE' : 'THAT ONE GOES TO ' + ['REDELIVER', 'RETURN', 'HOLD'][r.bin]) : 'WHICH CAGE?', 90, 94, '#ffffff', { align: 'c' });
    },
    want(S) { return { type: 'bin', i: S.r.bin, ready: true }; } });
  game._pick = i => { const S = game.S; if (S.wait > 0 || game.done) return; const ok = i === S.r.bin; try { mark(i, ok); } catch (e) { /* cosmetic */ } S.end(ok ? 1 : 0, 46, 60); };
  return game;
}

/* ---------------------------------------------------------------- 6. tomorrow's runs: jobs to couriers ---------------------------------------------------------------- */
const CREW = [{ n: 'DEZ', sub: 'BIKE', no: ['HEAVY'], seed: 1234 }, { n: 'SAL', sub: 'ON FOOT', no: ['EXPRESS', 'HILL'], seed: 4321 }, { n: 'YOU', sub: 'BAG', no: [], seed: 777 }], TAGC = { HEAVY: '#d8b27a', EXPRESS: '#f8b0a8', HILL: '#bfe8a8', PLAIN: '#fff4dc' };
function assignGame(E, ctx) {
  const six = ctx.level >= 4, sol = K.shuffle(six ? [0, 0, 1, 1, 2, 2] : [0, 0, 1, 1, 2]), names = K.sample(FAKE, sol.length);
  const jrect = j => [4 + (j % 2) * 88, 31 + Math.floor(j / 2) * 17, 84, 15], crect = c => [4 + c * 58, 86, 56, 70];
  E.cap('Tap a job, then the courier who can take it. Two jobs each. Tap a placed job to take it back.');
  return shell(E, { n: 1, secs: 42, pause: 1.1,
    start() { return { jobs: sol.map((c, j) => ({ name: names[j], tag: K.pick(c === 0 ? ['EXPRESS', 'HILL', 'EXPRESS', 'PLAIN'] : c === 1 ? ['HEAVY', 'HEAVY', 'PLAIN'] : ['PLAIN', 'HEAVY', 'EXPRESS', 'HILL']), to: -1 })), sel: -1, err: 0 }; },
    timeout(S) { const r = S.r; S.end(.3 * r.jobs.filter(j => j.to >= 0).length / r.jobs.length - .01); },
    draw(g, S) {
      const r = S.r; K.card(g, 4, 4, 172, 24, '#eaf6fb'); K.text(g, 'DEZ, BIKE: NOTHING HEAVY.', 8, 7, K.INK); K.text(g, 'SAL, ON FOOT: NO EXPRESS, NO HILLS.', 8, 14, K.INK); K.text(g, 'YOU: ANYTHING. TWO JOBS EACH.', 8, 21, K.INK);
      r.jobs.forEach((j, i) => { const q = jrect(i); K.btn(g, q, (j.tag === 'PLAIN' ? '' : { HEAVY: 'HVY ', EXPRESS: 'EXP ', HILL: 'HILL ' }[j.tag]) + cut(j.name, j.tag === 'PLAIN' ? 19 : 15), { on: r.sel === i, dim: j.to >= 0, col: TAGC[j.tag] }); });
      CREW.forEach((c, k) => { const q = crect(k), mine = r.jobs.filter(j => j.to === k); K.box(g, q[0], q[1], q[2], q[3], r.sel >= 0 && mine.length < 2 && !c.no.includes(r.jobs[r.sel].tag) ? '#fff0b8' : '#f1ede4'); K.face(g, q[0] + 3, q[1] + 3, c.seed, 0); K.text(g, c.n, q[0] + 18, q[1] + 4, K.INK); K.text(g, c.sub, q[0] + 18, q[1] + 11, '#8a8272');
        K.text(g, mine.length + '/2', q[0] + q[2] - 3, q[1] + 4, mine.length >= 2 ? '#8f1f1b' : K.INK, { align: 'r' }); mine.forEach((j, m) => { K.box(g, q[0] + 3, q[1] + 20 + m * 23, q[2] - 6, 20, TAGC[j.tag]); K.text(g, cut(j.name, 11), q[0] + 6, q[1] + 23 + m * 23, K.INK); K.text(g, j.tag === 'PLAIN' ? '' : j.tag, q[0] + 6, q[1] + 31 + m * 23, '#5b5566'); }); });
    },
    down(x, y, S) { const r = S.r, i = r.jobs.findIndex((_, k) => K.hit(jrect(k), x, y)); if (i >= 0) { if (r.jobs[i].to >= 0) r.jobs[i].to = -1; r.sel = r.sel === i ? -1 : i; return; }
      const c = CREW.findIndex((_, k) => K.hit(crect(k), x, y)); if (c < 0 || r.sel < 0) return; const j = r.jobs[r.sel];
      if (r.jobs.filter(q => q.to === c).length >= 2) { S.buzz(); E.cap(CREW[c].n + ' already has two.'); return; } if (CREW[c].no.includes(j.tag)) { r.err++; S.buzz(); E.cap(c === 0 ? 'Dez: "On a BIKE? No."' : 'Sal: "Not with this knee, and never in a hurry."'); return; }
      j.to = c; r.sel = -1; K.spark(S.parts, x, y, K.GOLD, 4); if (r.jobs.every(q => q.to >= 0)) S.end(Math.max(.3, 1 - .2 * r.err), 90, 100); },
    want(S) { const r = S.r; if (r.sel >= 0 && r.jobs[r.sel].to < 0) { const c = sol[r.sel], q = crect(r.jobs.filter(j => j.to === c).length < 2 ? c : 2); return { type: 'tap', x: q[0] + 28, y: q[1] + 60, ready: true }; }
      const i = r.jobs.findIndex(j => j.to < 0); if (i < 0) return { ready: false }; const q = jrect(i); return { type: 'tap', x: q[0] + 42, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. the wrong-address claim ---------------------------------------------------------------- */
const STREETS = ['LANTERN ROW', 'PIER ROAD', 'HILL STREET', 'MAPLE AVENUE', 'FISH LANE', 'STATION ROAD', 'ORCHARD WAY', 'QUAY STREET'], CB = [[4, 139, 56, 16], [62, 139, 56, 16], [120, 139, 56, 16]], CB_T = ['SHOW PROOF', 'OUR MISTAKE', 'WHO SIGNED?'];
const MOAN = ['IT NEVER CAME. I WAITED IN ALL DAY.', 'YOUR APP SAYS DELIVERED. TO WHOM?', 'I HAVE NO PARCEL AND NO PATIENCE.', 'IT WAS A BIRTHDAY PRESENT, YOU KNOW.', 'WHERE IS IT? I PAID FOR EXPRESS.', 'MY NEIGHBOR SAYS SHE SAW YOUR VAN.', 'THIS IS THE SECOND TIME THIS MONTH.', 'SOMEBODY SIGNED. IT WAS NOT ME.'];
function claimGame(E, ctx) {
  let lastK = '';
  E.cap('Rhonda: "Read both cards before you say sorry, hon."');
  return shell(E, { n: 3, secs: 15.5 - 3.5 * E.d,
    start() { let kind = K.pick(['right', 'safe_ok', 'wrong', 'wrong', 'nosig', 'other']); if (kind === lastK) kind = kind === 'wrong' ? 'other' : 'wrong'; lastK = kind;
      const who = K.pick(NAMES), no = K.irnd(12, 89), street = K.pick(STREETS), addr = no + ' ' + street; let pod = addr, signed = who, left = '', sig = kind !== 'safe_ok';
      if (kind === 'wrong') pod = Math.random() < .5 ? (String(no).split('').reverse().join('') === String(no) ? no + 2 : String(no).split('').reverse().join('')) + ' ' + street : no + ' ' + K.pick(STREETS.filter(x => x !== street));
      if (kind === 'safe_ok' || kind === 'nosig') { signed = ''; left = K.pick(['PORCH', 'SHED', 'BIN STORE']); } if (kind === 'other') signed = K.pick(NAMES.filter(x => x !== who));
      return { who, addr, pod, signed, left, sig, ans: kind === 'right' || kind === 'safe_ok' ? 0 : kind === 'other' ? 2 : 1, text: K.pick(MOAN), seed: K.irnd(1, 9000), pick: -1, time: K.irnd(9, 13) + ':' + K.irnd(10, 59) }; },
    draw(g, S) {
      const r = S.r; say(g, r.seed, S.wait > 0 && S.ok ? 0 : -1, r.text, 4, 5, 172);
      K.card(g, 4, 28, 84, 58); K.R(g, 5, 29, 82, 8, '#f2c230'); K.text(g, 'THE LABEL', 8, 31, K.INK); K.text(g, 'TO: ' + r.who, 8, 42, K.INK); K.text(g, cut(r.addr, 19), 8, 51, K.INK); K.text(g, r.sig ? 'SIGNATURE NEEDED' : 'SAFE PLACE OK', 8, 62, r.sig ? '#8f1f1b' : '#2f7a2a'); K.text(g, 'ZIPPARCEL', 8, 76, '#b8ad92');
      K.card(g, 92, 28, 84, 58, '#eaf6fb'); K.R(g, 93, 29, 82, 8, '#3b82d6'); K.text(g, 'PROOF ON FILE', 96, 31, '#ffffff'); K.text(g, 'AT ' + r.time, 96, 42, K.INK); K.text(g, cut(r.pod, 19), 96, 51, K.INK); K.text(g, r.signed ? 'SIGNED: ' + cut(r.signed, 10) : 'LEFT IN: ' + r.left, 96, 62, K.INK);
      if (r.signed) for (let x = 0; x < 50; x++) K.R(g, 100 + x, 76 + Math.round(Math.sin(x * .6 + r.seed) * 2 + Math.sin(x * .23) * 2), 1, 1, '#234f8a');
      ['ADDRESS DIFFERENT: OUR MISTAKE.', 'LEFT OUT BUT SIGNATURE NEEDED: OURS.', 'ANOTHER NAME SIGNED: ASK WHO SIGNED.', 'EVERYTHING MATCHES: SHOW THE PROOF.'].forEach((l, k) => K.text(g, l, 6, 93 + k * 8, k === 3 ? '#2f7a2a' : K.INK));
      CB.forEach((q, k) => { K.btn(g, q, CB_T[k], { on: S.wait > 0 && r.pick === k }); if (S.wait > 0 && k === r.ans) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const k = CB.findIndex(q => K.hit(q, x, y, 1)); if (k < 0) return; S.r.pick = k; S.end(k === S.r.ans ? 1 : 0, x, y); },
    want(S) { const q = CB[S.r.ans]; return { type: 'tap', x: q[0] + 28, y: q[1] + 8, ready: true }; } });
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: 'courier',
  tiers: [
    { name: 'Runner', does: 'Plan the route, load the bag in drop order, find the right buzzer and get the signature', tease: [
      { who: 'rhonda', text: 'See the returns cage? Couriers sort that. Runners carry. For now, hon.' }, { who: 'dez', text: 'They gave me the cake run. A CAKE. You get those at the next grade. Do not run.' },
      { who: 'sal', text: 'When nobody answers, a courier decides. Safe place, neighbor, or a card. You will learn it.' }, { who: 'rhonda', text: 'Some parcels in that cage are not yours. One day you will have to spot them.' }] },
    { name: 'Courier', welcome: { by: "sal", text: "Courier. Fragile runs and the returns cage are yours. I will show you the cake box. It is all in the wrists." }, does: 'Nobody home: safe place, neighbor or a card. Strays in the cage, the fragile cake, sorting the returns', tease: [
      { who: 'rhonda', text: 'Wrong-address claims land on my desk. One day they land on yours.' }, { who: 'rhonda', text: 'Somebody has to hand out tomorrow\'s runs. I am just saying, I take vacations.' },
      { who: 'dez', text: 'Express parcels. Red flag, one parcel, across town. Next grade. I hold the record.' }] },
    { name: 'Express Courier', welcome: { by: "rhonda", text: "Express, hon. You plan tomorrow's runs with me, and you answer the claims. Read both cards first." }, does: 'Hand out tomorrow\'s runs, settle wrong-address claims, cash on delivery and express parcels across town' }],
  tasks: [
    { id: 'plan_route', name: 'Plan the Route', station: 'route_board', minutes: 3, anim: 'read', bonus: .5, tier: 1 },
    { id: 'fragile_drop', name: 'Carry the Cake', station: 'marked_door', minutes: 3, anim: 'carry', bonus: 3, tier: 2 },
    { id: 'returns_cage', name: 'Sort the Returns Cage', station: 'sorting_bench', minutes: 4, anim: 'work', bonus: 1, tier: 2 },
    { id: 'assign_runs', name: 'Hand Out Tomorrow\'s Runs', station: 'dispatch_desk', minutes: 4, anim: 'type', bonus: 1.5, tier: 3 },
    { id: 'wrong_address', name: 'Settle a Claim', station: 'dispatch_desk', minutes: 4, anim: 'talk', bonus: 1.5, tier: 3 }],
  stations: { route_board: ['manifest_board', 12.2, 1], dispatch_desk: ['dispatch'] },
  firstDay: { by: "rhonda", hello: "First day, hon. Dez shows you the bag, Sal shows you the doors. I show you the scanner. Nobody runs. Running drops things.",
    phases: { open: "Bag, vest, scanner. Plan the route before your feet move.", build: "Morning run. Read the label, find the buzzer.", rush: "The noon drop. Everything is due at once. Keep your order.", lull: "Quiet streets. Good legs, slow breath.", close: "Scan-in. Every return in its cage, then you are done." }, bye: "All delivered. Feet up, hon." },
  games: {
    route: { teach: { by: "dez", lines: ["Every dot is a drop. Tap them in walking order.", "Shortest loop wins: do not cross your own path.", "The doors come up in the order you choose."] }, title: 'Plan the Route', hint: 'Tap the stops in the order you will walk them. Shortest loop wins.', tier: 1, tall: true, make: routeGame, verdicts: ['A long walk', 'It gets there', 'A good loop', 'Sal would walk it so'] },
    sort: { teach: { by: "sal", lines: ["The list is top to bottom: first drop first.", "So the LAST drop goes into the bag first.", "Tap parcels last drop first. First drop ends on top."] }, title: 'Load the Bag', hint: 'Tap the parcels LAST drop first, so the first drop ends up on top.', tier: 1, make: sortGame },
    door: { teach: { by: "dez", lines: ["Read the name on the label.", "Tap the buzzer with exactly that name.", "Then do what the door asks: wait, leave it, or neighbor."] }, title: 'At the Door', hint: 'Tap the buzzer that matches the label. Then follow what happens.', tier: 1, tall: true, make: doorGame },
    cake: { teach: { by: "sal", lines: ["Hold: the box tips right. Let go: it tips left.", "Keep the cake on the middle mark.", "Small touches. Do not fight it."] }, title: 'Fragile: Cake', hint: 'Hold to tip right, let go to tip left. Keep the cake in the middle.', tier: 2, make: cakeGame, verdicts: ['It is a trifle now', 'A little leaned', 'It arrived a cake', 'Not a crumb moved'] },
    scanin: { teach: { by: "rhonda", lines: ["Read the sticker on the parcel.", "The card on the right says which cage it goes in.", "Press that cage. Returns get counted at night."] }, title: 'Scan In the Returns', hint: 'Read the sticker, then press the cage it belongs in.', tier: 2, make: scaninGame },
    assign: { teach: { by: "rhonda", lines: ["Tap a job, then a courier who can take it.", "Dez rides: nothing heavy. Sal walks: no express, no hills.", "Two jobs each. Tap a placed job to take it back."] }, title: 'Tomorrow\'s Runs', hint: 'Tap a job, then a courier who can take it. Two jobs each.', tier: 3, tall: true, make: assignGame },
    claim: { teach: { by: "rhonda", lines: ["Two cards: the label, and our proof on file.", "Same address on both: we delivered right.", "Different: it is ours to fix. Then choose the reply."] }, title: 'A Wrong-Address Claim', hint: 'Compare the label with the proof on file, then decide.', tier: 3, tall: true, make: claimGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier, n0 = level >= 3 ? 4 : 3, nice = p => p.label || p.name;
    const leg = (run, k, j, d, tight) => { const p = run.stops[k]; return s('deliver_door', { name: 'Deliver to ' + nice(p), city: { x: p.x, y: p.y, name: nice(p), id: p.id }, budget: ((j ? 20 : 45) + d * .7) * (tight ? .85 : 1), keep: j < run.stops.length - 1, game: 'door', data: { stop: p }, rn: run, rk: k, tight: !!tight }); };
    const legs = (run, tight) => { let at = run.dep; return orderOf(run).map((k, j) => { const p = run.stops[k], d = dist(p, at); at = p; return leg(run, k, j, d, tight); }); };
    const head = run => [s('plan_route', { game: 'route', data: run, onDone: w => applyRoute(w, run) }), s('load_parcels', { game: 'sort', data: run, carry: 'box', any: 1 })];
    const tail = () => s('scan_in', t >= 2 ? { game: 'scanin', name: 'Scan In and Sort the Returns' } : {});
    const runT = (id, n, tight, title) => ({ id, every: [1, 3], first: 0, max: 1, make(w) { let run = w.cnt.run || null; w.cnt.run = null; const pre = !!run; if (!run) run = makeRun(level, n); if (!run) return null;
      return { title: title + ': ' + run.stops.length + ' parcels', steps: [...(pre ? [] : head(run)), ...legs(run, tight), tail()] }; } });
    const filler = { id: 'depot', filler: 1, make: () => ({ title: 'Back at the depot', steps: [s('scan_in', { name: 'Check the Scanner' })] }) };
    return [
      { id: 'open', name: 'Bag, vest, scanner', share: .1, say: 'Rhonda: "Bag, vest, scanner. Dry, on time, right side up. Over and out!"', must: [
        { id: 'first', make() { const run = makeRun(level, n0); if (!run) return null; const hd = head(run); hd[1].onDone = w => { w.cnt.run = run; }; return { title: 'Plan and load the first run', steps: hd }; } }] },
      { id: 'build', name: 'Morning run', share: .25, say: 'Dez: "Shortcut through the fish hall. It isn\'t technically a road."', stream: [runT('run', n0, false, 'Morning run'), filler] },
      { id: 'rush', name: 'The noon drop', share: .3, say: 'Rhonda: "Noon drop! Everybody wants lunch AND a parcel. Legs, hon!"', stream: [runT('noon', Math.min(5, n0 + (level >= 2 ? 1 : 0)), true, 'Noon drop'),
        { id: 'express', tier: 3, every: [50, 80], first: 15, limit: 1, make() { const run = makeRun(level, 1, true); if (!run) return null; const p = run.stops[0];
          return { title: 'EXPRESS: red flag', steps: [s('express_parcel', { name: 'Express to ' + nice(p), city: { x: p.x, y: p.y, name: nice(p), id: p.id }, budget: Math.max(40, dist(p, run.dep) * .6), game: 'door', data: { stop: p } })] }; } }, filler] },
      { id: 'lull', name: 'Quiet streets', share: .17, say: 'Sal: "Never ring twice in a hurry. Ring once, like someone who means to wait."', stream: [
        { id: 'single', every: [8, 14], first: 1, max: 1, make() { const run = makeRun(level, 1); if (!run) return null; const p = run.stops[0]; return { title: 'One for ' + nice(p), steps: [s('deliver_door', { name: 'Deliver to ' + nice(p), city: { x: p.x, y: p.y, name: nice(p), id: p.id }, game: 'door', data: { stop: p } })] }; } },
        { id: 'cake', tier: 2, every: [40, 60], first: 6, limit: 1, make() { const run = makeRun(level, 1); if (!run) return null; const p = run.stops[0]; return { title: 'FRAGILE: a cake for ' + nice(p), steps: [s('fragile_drop', { name: 'Carry the Cake to ' + nice(p), city: { x: p.x, y: p.y, name: nice(p), id: p.id }, game: 'cake' })] }; } },
        { id: 'claim', tier: 3, every: [40, 60], first: 3, limit: 1, make: () => ({ title: 'A wrong-address claim', steps: [s('wrong_address', { game: 'claim' })] }) }, filler] },
      { id: 'close', name: 'Scan-in', share: .18, say: 'Rhonda: "Bring it home, hon. Everything scanned, nothing in the bag. Over and out!"', must: [
        t >= 2 ? { id: 'returns', make: () => ({ title: 'The returns cage', steps: [s('returns_cage', { game: 'scanin' })] }) }
          : { id: 'stage', make() { return { title: 'Stage tomorrow\'s first bag', steps: [s('load_parcels', { game: 'sort', data: makeRun(level, n0), name: 'Stage Tomorrow\'s Bag', any: 1 }), s('scan_in')] }; } },
        { id: 'assign', tier: 3, make: () => ({ title: 'Tomorrow\'s runs', steps: [s('assign_runs', { game: 'assign' })] }) }], stream: [filler] }];
  },
  goals: [
    { id: 'route', text: 'Every route a good loop: 2 stars or better', bonus: 4, test: q => q.count('route') > 0 && q.min('route') >= .55 },
    { id: 'bag', text: 'Every bag loaded in drop order', bonus: 3, test: q => q.count('sort') > 0 && q.min('sort') >= .85 },
    { id: 'doors', text: 'The right buzzer, first time, at every door', bonus: 5, test: q => q.count('door') >= 2 && q.min('door') >= .8 },
    { id: 'drops', text: 'Six doors or more in one shift', bonus: 4, test: q => q.count('door') >= 6 },
    { id: 'nocold', text: 'Nothing left undelivered', bonus: 3, test: q => q.missed === 0 && q.tasks >= 4 },
    { id: 'cake', tier: 2, text: 'The cake arrives a cake', bonus: 4, test: q => q.count('cake') > 0 && q.min('cake') >= .7 },
    { id: 'claims', tier: 3, text: 'Every claim settled right', bonus: 5, test: q => q.count('claim') > 0 && q.avg('claim') >= .85 }],
  pace: 3,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  route: ["Rhonda: \"Shortest way round. Your legs will thank you.\"", "Rhonda: \"That is the scenic route. We are not paid for scenery.\""],
  sort: ["First drop on top, the whole way down. Tidy bag.", "You will be digging in that bag at every door."],
  door: ["Right bell, right hands, every time.", "A parcel or two went to the wrong door. Rhonda will hear."],
  cake: ["Dez: \"The cake arrived as a cake. Rare.\"", "Dez: \"That is more of a trifle now.\""],
  scanin: ["Every return scanned in. The cage is square.", "Rhonda: \"The count is off. Scan them again tomorrow.\""],
  assign: ["Rhonda: \"Fair loads, right people. Tomorrow runs itself.\"", "Sal: \"You gave me the hill again.\""],
  claim: ["Rhonda: \"Fair answer. They will order again.\"", "Rhonda: \"That one will write to head office.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
