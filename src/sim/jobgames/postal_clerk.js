// postal_clerk.js — the POSTAL CLERK (a NEW job: data in src/story/newjobs/_postal_clerk.js) as its own little game (docs/JOBS_OVERHAUL.md).
//
// DESIGN. The fantasy: the sorting room of the General Post Office. Postmaster Fairweather: "A letter is somebody waiting." Petra: "Streets, not names." The core
// loop is one piece of mail at a time done exactly: WEIGH a parcel and find its price on the rate card (the right band, the right zone), SORT letters into the
// pigeonhole wall by street, make up the exact POSTAGE from the stamp drawer, and POSTMARK cards as they run under the hammer. Over a shift: the morning sort,
// the counter, THE NOON VAN (a sackful of cards to cancel and sort before it leaves at noon: one ticket, start to finish), the afternoon redirects, closing the
// drawer. Tier 2 (Postal Clerk): the dead letters (a bad address is a puzzle: find the street the scrawl means, or where the ledger says they moved) and the pack
// table (the smallest box the thing fits in). Tier 3 (Senior Clerk) is RESPONSIBILITY: splitting the day's streets fairly between two postmen, and counting the
// stamp drawer against the sales slip at the end of the day. The thing people remember: the hammer coming down on a hundred Christmas cards in time.
//
// GAMES (id, tier): weigh 1 (tap the cell of the rate card), sort 1 (tap the pigeonhole of the street), stamps 1 (tap stamps up to the exact postage), cancel 1
// (tap as each stamp passes under the hammer), redirect 2 (tap the street the bad address means), box 2 (tap the smallest box that fits), walks 3 (tap streets
// across until both walks balance), drawer 3 (is the drawer right, over or short, and by how much).
// THE SET PIECE: `noonVan` (a `run` step, noted 'van'): cancel at the conveyor -> sort at the wall -> redirect (tier 2+) -> the sack is on the van.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { shell, say, frame, walkToStation, closing } from './_station_agent_kit.js';

const JOB = 'postal_clerk', STREETS = ['LANTERN ROW', 'BIRCH LANE', 'PIER ROAD', 'QUAY STREET', 'HILL TERRACE', 'SYCAMORE LANE', 'ORCHARD WAY', 'STATION ROAD', 'MAPLE AVENUE'];
const NAMES = ['MR. BIRCH', 'MRS. LANTERN', 'DR. HILL', 'MISS QUAY', 'T. ORCHARD', 'A. PIKE', 'THE OCCUPIER', 'MRS. THACKERAY', 'CAPT. DAHL', 'R. MAPLE'], ENV = ['#fff4dc', '#f4e9cf', '#e6d6f4', '#dfe9f2', '#f8d8d0'];
const envelope = (g, x, y, w, h, c) => { K.box(g, x, y, w, h, c || ENV[0]); K.line(g, x + 1, y + 1, x + w / 2, y + h / 2, '#b8ad92'); K.line(g, x + w - 2, y + 1, x + w / 2, y + h / 2, '#b8ad92'); };
const stamp = (g, x, y, c) => { K.box(g, x, y, 9, 11, '#ffffff'); K.R(g, x + 2, y + 2, 5, 7, c || '#d8342e'); };

/* ---------------------------------------------------------------- 1. weigh and price ---------------------------------------------------------------- */
function weighGame(E, ctx) {
  const ex = ctx.tier >= 3, BANDS = ex ? [250, 500, 1000, 2000] : [250, 500, 1000], ZONES = ex ? ['LOCAL', 'REGION', 'ABROAD', 'EXPRESS'] : ['LOCAL', 'REGION', 'ABROAD'], ZS = ex ? ['LOCAL', 'REGN', 'ABRD', 'EXPR'] : ZONES, RATE = [[1, 2, 4, 5], [2, 3, 6, 8], [3, 5, 9, 12], [4, 7, 13, 16]];
  const cw = ex ? 22 : 29, crect = (b, z) => [88 + z * cw, 44 + b * 15, cw - 1, 14]; let last = -1;
  E.cap('Read the scale and the label. Find the band and the zone on the rate card and tap that price.');
  return shell(E, { n: 3, secs: 11 - 3 * E.d,
    start() { let b; do { b = K.irnd(0, BANDS.length - 1); } while (b === last); last = b; const lo = b ? BANDS[b - 1] : 20, g0 = K.irnd(lo + 10, BANDS[b] - 5); return { b, z: K.irnd(0, ZONES.length - 1), g: Math.round(g0 / 5) * 5, pick: null, c: K.pick(['#c99a62', '#b9895a', '#d8b27a']) }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#d9d4c8'); K.box(g, 3, 70, 50, 10, '#5b6470'); K.box(g, 7, 80, 42, 22, '#3a3f4c'); K.R(g, 10, 84, 36, 12, '#1b2630'); K.text(g, r.g + ' G', 28, 87, '#8fe08a', { align: 'c' });
      K.box(g, 8, 40, 40, 30, r.c); K.R(g, 26, 41, 3, 28, '#e9dcc0'); K.box(g, 10, 46, 36, 12, '#ffffff'); K.text(g, ZONES[r.z], 28, 50, '#8f1f1b', { align: 'c' });
      K.card(g, 57, 6, 120, 100); K.text(g, 'RATE CARD', 117, 10, K.INK, { align: 'c' }); K.text(g, 'UP TO', 61, 34, '#8a8272'); ZS.forEach((z, k) => K.text(g, z, 88 + k * cw + cw / 2, 34, '#3b4a7a', { align: 'c' }));
      BANDS.forEach((bd, b) => { K.text(g, bd >= 1000 ? bd / 1000 + ' KG' : bd + ' G', 85, 48 + b * 15, K.INK, { align: 'r' }); ZONES.forEach((_, z) => { const q = crect(b, z), me = r.pick && r.pick[0] === b && r.pick[1] === z; K.box(g, q[0], q[1], q[2], q[3], me ? (S.ok ? K.GOOD : K.BAD) : (b + z) % 2 ? '#f4e9cf' : '#fff4dc'); K.text(g, '$' + RATE[b][z], q[0] + q[2] / 2, q[1] + 4, K.INK, { align: 'c' }); if (S.wait > 0 && b === r.b && z === r.z) frame(g, q, K.GOOD); }); });
    },
    down(x, y, S) { const r = S.r; for (let b = 0; b < BANDS.length; b++) for (let z = 0; z < ZONES.length; z++) if (K.hit(crect(b, z), x, y)) { r.pick = [b, z]; const ok = b === r.b && z === r.z; if (!ok) E.cap(b !== r.b ? 'Wrong band: ' + r.g + ' g goes in the "up to ' + BANDS[r.b] + '" row.' : 'Right weight, wrong zone. Read the label.'); return S.end(ok ? 1 : 0, x, y); } },
    want(S) { const q = crect(S.r.b, S.r.z); return { type: 'tap', x: q[0] + q[2] / 2, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- 2. the wall ---------------------------------------------------------------- */
function sortGame(E, ctx) {
  const d = ctx.data || {}, N = d.rush ? 9 : 7, hrect = k => [5 + (k % 3) * 58, 42 + Math.floor(k / 3) * 22, 55, 20], wall = K.shuffle(STREETS); let last = -1;
  E.cap('Petra: "Streets, not names. Names move house." Tap the pigeonhole of the street on the letter.');
  return shell(E, { n: N, secs: 5.4 - 1.6 * E.d, pause: .3,
    start(i) { let k; do { k = K.irnd(0, 8); } while (k === last); last = k; return { k, no: K.irnd(1, 60), nm: K.pick(NAMES), c: ENV[i % 5], pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#8a5a3a'); envelope(g, 34, 5, 112, 32, r.c); stamp(g, 132, 8, ['#d8342e', '#3b82d6', '#3fae5a'][S.i % 3]); K.text(g, r.nm, 42, 12, '#5b5566'); K.text(g, r.no + ' ' + wall[r.k], 42, 21, K.INK); K.text(g, 'MAPLE BAY', 42, 29, '#5b5566');
      wall.forEach((s, k) => { const q = hrect(k); K.box(g, q[0], q[1], q[2], q[3], '#3a2a1a'); K.R(g, q[0] + 2, q[1] + 2, q[2] - 4, 8, '#f2c230'); K.text(g, s.length > 13 ? s.slice(0, 13) : s, q[0] + q[2] / 2, q[1] + 4, K.INK, { align: 'c' }); for (let i = 0; i < 3 + (k * 5) % 4; i++) K.R(g, q[0] + 5 + i * 5, q[1] + 12, 3, 6, ENV[(i + k) % 5]); if (S.wait > 0 && k === r.k) frame(g, q, K.GOOD); else if (S.wait > 0 && k === r.pick) frame(g, q, K.BAD); });
      K.text(g, (S.i + 1) + '/' + N, 176, 6, '#fff4dc', { align: 'r' });
    },
    down(x, y, S) { const k = wall.findIndex((_, i) => K.hit(hrect(i), x, y)); if (k < 0) return; S.r.pick = k; S.end(k === S.r.k ? 1 : 0, x, y); },
    want(S) { const q = hrect(S.r.k); return { type: 'tap', x: q[0] + 27, y: q[1] + 10, ready: true }; } });
}

/* ---------------------------------------------------------------- 3. the stamp window ---------------------------------------------------------------- */
const DEN = [5, 10, 25, 50, 100], DENC = ['#3fae5a', '#3b82d6', '#a66bea', '#f28a30', '#d8342e'], WANT = ['A LETTER TO PORT ANSEL, PLEASE.', 'THIS CARD, TO MY SISTER.', 'ONE FOR LAKEHEAD. IT IS A BIRTHDAY.', 'A SMALL PACKET, ABROAD.', 'TWO SHEETS AND A PHOTOGRAPH.', 'TO THE LIGHTHOUSE. HE DOES ANSWER.', 'A BILL. I SUPPOSE IT MUST GO.', 'A LOVE LETTER. DO NOT WEIGH IT TWICE.'];
function stampsGame(E, ctx) {
  const drect = k => [6 + k * 34, 80, 32, 26], CLR = [140, 52, 34, 16], fewest = c => { let n = 0; for (let k = 4; k >= 0; k--) { n += Math.floor(c / DEN[k]); c %= DEN[k]; } return n; };
  E.cap('Make up the exact postage from the drawer. Too much is waste; the fewest stamps is tidiest.');
  return shell(E, { n: 3, secs: 14 - 4 * E.d,
    start() { const need = 5 * K.irnd(7, 37 + Math.round(20 * E.d)); return { need, on: [], sum: 0, seed: K.irnd(1, 9000), text: K.pick(WANT), err: 0 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#d9d4c8'); say(g, r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0, r.text, 4, 5, 172); envelope(g, 6, 28, 126, 44, '#fff4dc'); r.on.forEach((k, i) => stamp(g, 118 - (i % 6) * 11, 31 + Math.floor(i / 6) * 13, DENC[k]));
      K.text(g, 'POSTAGE', 157, 28, K.INK, { align: 'c' }); K.text(g, K.money(r.need / 100), 157, 38, '#8f1f1b', { align: 'c' }); K.text(g, 'ON IT ' + K.money(r.sum / 100), 12, 62, r.sum > r.need ? '#8f1f1b' : '#2f7a2a'); K.btn(g, CLR, 'PEEL OFF', { dim: !r.on.length });
      DEN.forEach((v, k) => { const q = drect(k); K.btn(g, q, null, { col: '#fff4dc' }); stamp(g, q[0] + 4, q[1] + 6, DENC[k]); K.text(g, v >= 100 ? '$1' : v + 'C', q[0] + 22, q[1] + 10, K.INK, { align: 'c' }); });
    },
    down(x, y, S) { const r = S.r; if (K.hit(CLR, x, y, 1)) { if (r.on.length) { r.on = []; r.sum = 0; r.err++; } return; } const k = DEN.findIndex((_, i) => K.hit(drect(i), x, y)); if (k < 0) return; if (r.sum + DEN[k] > r.need) { r.err++; S.buzz(); E.cap('That would be too much. Fairweather counts the drawer.'); return; }
      r.on.push(k); r.sum += DEN[k]; K.spark(S.parts, x, y, K.GOLD, 2); if (r.sum === r.need) S.end(Math.max(.3, 1 - .2 * r.err - .08 * Math.max(0, r.on.length - fewest(r.need))), 70, 50); },
    want(S) { const r = S.r, left = r.need - r.sum; let k = 4; while (k > 0 && DEN[k] > left) k--; const q = drect(k); return { type: 'tap', x: q[0] + 16, y: q[1] + 13, ready: true }; } });
}

/* ---------------------------------------------------------------- 4. the postmark hammer ---------------------------------------------------------------- */
function cancelGame(E, ctx) {
  const d = ctx.data || {}, N = Math.round((d.rush ? 12 : 9) + 3 * E.d), speed = 46 + 22 * E.d, HX = 124, BT = [50, 86, 80, 20];
  E.cap(d.rush ? 'Cards by the sackful and the van goes at noon. Bring the hammer down as each STAMP passes under it.' : 'Bring the hammer down as each stamp passes under it. A postmark on the address is a letter lost.');
  return shell(E, { n: 1, secs: 44, pause: 1,
    start() { let x = 0; const cs = []; for (let i = 0; i < N; i++) { x += 44 + K.irnd(0, 30); cs.push({ x0: -x, sx: K.pick([8, 30, 44]), q: -1, c: ENV[i % 5], k: i % 3 }); } return { cs, sum: 0, extra: 0, ham: 0 }; },
    tick(dt, S) { const r = S.r; r.ham = Math.max(0, r.ham - dt); for (const c of r.cs) if (c.q < 0 && c.x0 + S.e * speed + c.sx > HX + 12) c.q = 0; if (r.cs.every(c => c.q >= 0)) { S.t = S.secs; S.end(K.clamp(r.sum / N - .06 * r.extra) - .001, HX, 50); } },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#8a8f99'); K.R(g, 0, 44, 180, 30, '#3a3f4c'); for (let x = (S.e * speed) % 12; x < 180; x += 12) K.R(g, x, 72, 2, 2, '#565c6c');
      for (const c of r.cs) { const x = c.x0 + S.e * speed; if (x < -60 || x > 184) continue; envelope(g, x, 46, 56, 24, c.c); stamp(g, x + c.sx, 49, ['#d8342e', '#3b82d6', '#3fae5a'][c.k]); if (c.q > 0) K.ring(g, x + c.sx + 4, 54, 6, K.INK); else if (c.q === 0) K.text(g, 'X', x + 24, 55, '#8f1f1b'); }
      const hy = r.ham > 0 ? 34 : 18; K.R(g, HX + 2, 0, 4, hy, '#5b5566'); K.box(g, HX - 4, hy, 16, 10, '#2a2733'); K.R(g, HX - 6, 76, 20, 2, K.GOLD); K.btn(g, BT, 'STAMP IT', { on: r.ham > 0, col: '#f2d470' }); K.text(g, r.cs.filter(c => c.q > 0).length + '/' + N, 176, 6, K.INK, { align: 'r' });
    },
    down(x, y, S) { const r = S.r; r.ham = .12; const c = r.cs.filter(q => q.q < 0).map(q => [q, Math.abs(q.x0 + S.e * speed + q.sx + 4 - (HX + 4))]).sort((a, b) => a[1] - b[1])[0]; if (!c || c[1] > 11) { r.extra++; S.buzz(); return; } c[0].q = c[1] <= 6 ? 1 : .65; r.sum += c[0].q; K.spark(S.parts, HX + 4, 54, K.GOLD, 3); },
    want(S) { const r = S.r, c = r.cs.find(q => q.q < 0); if (!c) return { ready: false }; const dx = HX + 4 - (c.x0 + (S.e + .05) * speed + c.sx + 4); return Math.abs(dx) < 3.5 ? { type: 'tap', x: 90, y: 96, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 5. dead letters ---------------------------------------------------------------- */
const garble = s => { const a = s.replace(/[AEIOU]/g, (m, i) => (i % 3 === 1 ? '' : m)), i = K.irnd(1, a.length - 2); return (a.slice(0, i) + (a[i] === ' ' ? ' ' : K.pick(['R', 'N', 'L', 'M'])) + a.slice(i + 1)).replace('LANE', 'LN').replace('ROAD', 'RD').replace('STREET', 'ST'); };
function redirectGame(E, ctx) {
  const srect = j => [6 + (j % 2) * 86, 60 + Math.floor(j / 2) * 16, 82, 14], moved = ctx.tier >= 3; let last = '';
  E.cap(moved ? 'A bad address is a puzzle. If the ledger says they MOVED, send it to the new street instead.' : 'A bad address is a puzzle, not a refusal. Tap the street the scrawl must mean.');
  return shell(E, { n: 4, secs: 11 - 3 * E.d,
    start() { const six = K.sample(STREETS, 6); let s; do { s = K.pick(six); } while (s === last); last = s; const mv = moved && Math.random() < .5, to = K.pick(six.filter(x => x !== s)), nm = K.pick(NAMES); return { six, s, nm, bad: garble(s), mv, ans: six.indexOf(mv ? to : s), to, no: K.irnd(2, 80), pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#d9d4c8'); envelope(g, 6, 5, 104, 34, '#f4e9cf'); K.text(g, r.nm, 12, 11, '#5b5566'); K.text(g, r.no + ' ' + r.bad, 12, 20, '#3b4a7a'); K.text(g, 'NOT KNOWN HERE', 12, 30, '#d8342e');
      K.card(g, 114, 5, 62, 34, '#eaf6fb'); K.text(g, 'MOVED LEDGER', 145, 8, '#3b4a7a', { align: 'c' }); if (r.mv) { K.text(g, r.nm.slice(0, 14), 117, 17, K.INK); K.text(g, 'NOW AT:', 117, 24, '#8a8272'); K.text(g, r.to.slice(0, 14), 117, 31, '#8f1f1b'); } else K.text(g, 'NO ENTRY', 145, 22, '#8a8272', { align: 'c' });
      K.text(g, 'STREET DIRECTORY', 90, 48, K.INK, { align: 'c' }); r.six.forEach((s, j) => { const q = srect(j); K.btn(g, q, s, { on: r.pick === j }); if (S.wait > 0 && j === r.ans) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, j = r.six.findIndex((_, i) => K.hit(srect(i), x, y)); if (j < 0) return; r.pick = j; if (j !== r.ans) E.cap(r.mv ? 'The ledger says they moved. It should follow them.' : 'That scrawl was meant to be ' + r.s + '.'); S.end(j === r.ans ? 1 : 0, x, y); },
    want(S) { const q = srect(S.r.ans); return { type: 'tap', x: q[0] + 41, y: q[1] + 7, ready: true }; } });
}

/* ---------------------------------------------------------------- 6. the pack table ---------------------------------------------------------------- */
const THINGS = [['A TEAPOT', '#3b82d6'], ['A BOOK', '#8a5a3a'], ['A MODEL BOAT', '#d8342e'], ['A JAR OF JAM', '#a66bea'], ['A CLOCK', '#f2c230'], ['BOOTS', '#5b5566'], ['A CAKE TIN', '#3fae5a'], ['A LAMP', '#f28a30']];
function boxGame(E, ctx) {
  const brect = k => [6 + k * 43, 54, 40, 52]; let last = -1;
  E.cap('The smallest box it fits in: both ways must clear. Too big and it rattles all the way to Port Ansel.');
  return shell(E, { n: 4, secs: 9 - 2.5 * E.d,
    start() { let t; do { t = K.irnd(0, THINGS.length - 1); } while (t === last); last = t; const w = K.irnd(8, 30), h = K.irnd(8, 26), fit = { w: w + K.irnd(2, 4), h: h + K.irnd(2, 4) }, bx = K.shuffle([fit, { w: fit.w + K.irnd(5, 8), h: fit.h + K.irnd(3, 7) }, { w: w - K.irnd(2, 4), h: fit.h + 4 }, { w: fit.w + 3, h: h - K.irnd(2, 4) }]); return { t, w, h, bx, ans: bx.indexOf(fit), pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#c2a878'); K.text(g, THINGS[r.t][0], 6, 6, K.INK); K.text(g, r.w + ' BY ' + r.h + ' CM', 6, 14, '#5b5566'); K.box(g, 110 - r.w / 2, 26 - r.h / 2 + 2, r.w, r.h, THINGS[r.t][1]);
      r.bx.forEach((b, k) => { const q = brect(k); K.btn(g, q, null, { on: r.pick === k }); K.box(g, q[0] + 20 - b.w / 2, q[1] + 20 - b.h / 2, b.w, b.h, '#c99a62'); K.R(g, q[0] + 20 - b.w / 2 + 1, q[1] + 19, b.w - 2, 1, '#8a5a3a'); K.text(g, b.w + 'X' + b.h, q[0] + 20, q[1] + 42, K.INK, { align: 'c' }); if (S.wait > 0 && k === r.ans) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, k = r.bx.findIndex((_, i) => K.hit(brect(i), x, y)); if (k < 0) return; r.pick = k; const b = r.bx[k]; if (k !== r.ans) E.cap(b.w < r.w || b.h < r.h ? 'It does not go in. Petra watches you try.' : 'It fits, with room for a second one. Too big.'); S.end(k === r.ans ? 1 : b.w >= r.w && b.h >= r.h ? .4 : 0, x, y); },
    want(S) { const q = brect(S.r.ans); return { type: 'tap', x: q[0] + 20, y: q[1] + 26, ready: true }; } });
}

/* ---------------------------------------------------------------- 7. the walks ---------------------------------------------------------------- */
function walksGame(E, ctx) {
  const n = ctx.level >= 4 ? 7 : 6, srect = (j, side) => [side ? 96 : 6, 30 + j * 11, 78, 10], OK = [58, 94, 64, 14];
  E.cap('Two postmen, one town. Tap a street to hand it to the other walk. Fair means within 5 letters of each other.');
  return shell(E, { n: 1, secs: 44, pause: 1.1,
    start() { for (let t = 0; t < 60; t++) { const st = K.sample(STREETS, n).map(s => ({ s, c: K.irnd(4, 30), side: 0 })), tot = st.reduce((a, q) => a + q.c, 0); let best = null; for (let m = 1; m < (1 << n) - 1; m++) { const a = st.reduce((x, q, i) => x + ((m >> i) & 1 ? q.c : 0), 0); if (Math.abs(tot - 2 * a) <= 5) { best = m; break; } } if (best === null) continue; st.forEach((q, i) => { q.side = i < n / 2 ? 0 : 1; q.sol = (best >> i) & 1; }); if (Math.abs(st.reduce((a, q) => a + (q.side ? q.c : -q.c), 0)) <= 5) continue; return { st, moves: 0, par: st.filter(q => q.side !== q.sol).length, err: 0 }; } return { st: [{ s: 'PIER ROAD', c: 30, side: 0, sol: 0 }, { s: 'BIRCH LANE', c: 10, side: 0, sol: 1 }, { s: 'QUAY STREET', c: 18, side: 1, sol: 1 }], moves: 0, par: 1, err: 0 }; },
    timeout(S) { S.end(.15); },
    draw(g, S) {
      const r = S.r, sum = s => r.st.reduce((a, q) => a + (q.side === s ? q.c : 0), 0), a = sum(0), b = sum(1), fair = Math.abs(a - b) <= 5; K.R(g, 0, 0, 180, 110, '#d9d4c8'); K.face(g, 8, 4, 2201, 0); K.text(g, 'BENNO', 24, 6, K.INK); K.text(g, a + ' LETTERS', 24, 14, a > b + 5 ? '#8f1f1b' : '#2f7a2a'); K.face(g, 98, 4, 2202, 0); K.text(g, 'ROUTE TWO', 114, 6, K.INK); K.text(g, b + ' LETTERS', 114, 14, b > a + 5 ? '#8f1f1b' : '#2f7a2a');
      let ia = 0, ib = 0; r.st.forEach(q => { const rc = srect(q.side ? ib++ : ia++, q.side); q.rc = rc; K.btn(g, rc, q.s.slice(0, 13) + ' ' + q.c, { col: q.side ? '#dfe9f2' : '#f4e9cf' }); }); K.btn(g, OK, fair ? 'SEND THEM OUT' : 'NOT FAIR YET', { dim: !fair, col: '#bfe8a8' });
    },
    down(x, y, S) { const r = S.r, q = r.st.find(z => z.rc && K.hit(z.rc, x, y)); if (q) { q.side = 1 - q.side; r.moves++; return; } if (!K.hit(OK, x, y, 1)) return; const df = Math.abs(r.st.reduce((a, z) => a + (z.side ? z.c : -z.c), 0)); if (df > 5) { r.err++; S.buzz(); E.cap('One of them would be out till dark. ' + df + ' letters apart.'); return; } S.end(Math.max(.4, 1 - .08 * Math.max(0, r.moves - r.par - 1) - .2 * r.err), 90, 100); },
    want(S) { const r = S.r, df = Math.abs(r.st.reduce((a, z) => a + (z.side ? z.c : -z.c), 0)); if (df <= 5) return { type: 'tap', x: 90, y: 101, ready: true }; const q = r.st.find(z => z.side !== z.sol && z.rc) || r.st.find(z => z.rc); return q ? { type: 'tap', x: q.rc[0] + 39, y: q.rc[1] + 5, ready: true } : { ready: false }; } });
}

/* ---------------------------------------------------------------- 8. the stamp drawer ---------------------------------------------------------------- */
function drawerGame(E, ctx) {
  const orect = j => [6 + (j % 2) * 86, 72 + Math.floor(j / 2) * 18, 82, 16]; let lastK = -1;
  E.cap('Fairweather counts the drawer every evening. Sold stamps against the cash: right, over or short, and by how much?');
  return shell(E, { n: 3, secs: 15 - 4 * E.d,
    start() { const rows = K.sample([0, 1, 2, 3, 4], 3).map(k => ({ k, n: K.irnd(2, 9) })), due = rows.reduce((a, q) => a + q.n * DEN[q.k], 0); let kind; do { kind = K.irnd(0, 2); } while (kind === lastK); lastK = kind; const off = kind ? K.pick([25, 50, 100, 10]) : 0, cash = due + (kind === 1 ? off : kind === 2 ? -off : 0);
      const lab = v => (v === 0 ? 'EXACTLY RIGHT' : (v > 0 ? 'OVER BY ' : 'SHORT BY ') + K.money(Math.abs(v) / 100)), right = cash - due, opts = K.shuffle([...new Set([right, -right || 25, right + (right >= 0 ? 25 : -25), right === 0 ? -50 : 0])]).slice(0, 4); return { rows, due, cash, opts: opts.map(v => [v, lab(v)]), right, pick: -1 }; },
    draw(g, S) {
      const r = S.r; K.R(g, 0, 0, 180, 110, '#d9d4c8'); K.card(g, 6, 5, 96, 60); K.text(g, 'SOLD TODAY', 10, 9, '#3b4a7a'); r.rows.forEach((q, i) => { stamp(g, 10, 18 + i * 14, DENC[q.k]); K.text(g, q.n + ' AT ' + (DEN[q.k] >= 100 ? '$1.00' : DEN[q.k] + 'C'), 24, 21 + i * 14, K.INK); });
      K.card(g, 108, 5, 66, 60, '#eaf6fb'); K.text(g, 'IN THE', 141, 12, '#3b4a7a', { align: 'c' }); K.text(g, 'DRAWER', 141, 19, '#3b4a7a', { align: 'c' }); K.text(g, K.money(r.cash / 100), 141, 34, K.INK, { align: 'c' }); if (S.wait > 0) K.text(g, 'DUE ' + K.money(r.due / 100), 141, 50, '#2f7a2a', { align: 'c' });
      r.opts.forEach((o, j) => { const q = orect(j); K.btn(g, q, o[1], { on: r.pick === j }); if (S.wait > 0 && o[0] === r.right) frame(g, q, K.GOOD); });
    },
    down(x, y, S) { const r = S.r, j = r.opts.findIndex((_, i) => K.hit(orect(i), x, y)); if (j < 0) return; r.pick = j; S.end(r.opts[j][0] === r.right ? 1 : 0, x, y); },
    want(S) { const q = orect(S.r.opts.findIndex(o => o[0] === S.r.right)); return { type: 'tap', x: q[0] + 41, y: q[1] + 8, ready: true }; } });
}

/* ---------------------------------------------------------------- the set piece: the noon van ---------------------------------------------------------------- */
async function noonVan(ctx) {
  const qs = [], list = [['cancel', 'post_scale'], ['sort', 'post_pigeon'], ...(ctx.tier >= 2 ? [['redirect', 'post_dead']] : [])]; toast('Fairweather: "A sack of cards, and the van leaves at noon. It has never left at five past."', 'info', 3200);
  try { for (const [id, tag] of list) { await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data: { rush: 1 } }); if (q === null || q === undefined) { toast('The sack is still half full: the ticket stays open.', 'info', 3000); return null; } qs.push(q); } await walkToStation(G, JOB, 'post_dock'); } catch (e) { console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(q >= .85 ? 'The van pulls out at noon exactly. Benno salutes it. Nobody asked him to.' : 'The van goes with the sack. Petra will find the strays tomorrow.', q >= .85 ? 'good' : 'info', 3000); return q;
}

/* THE STAFF GATE (real-play QA). The sorting room is a visitors' gallery: a rail and a blocked strip keep the public off the sorting floor, where every station is.
   On shift the clerk is put through a staff gate onto the floor, and the gate stays in the rail as a thing to tap (both ways) until the shift ends. Nothing in the room file changes. */
const GX = 12, toFloor = () => { const p = G.player; p.path = null; p.x = GX; p.y = 8.6; p.dir = 3; }, toGallery = () => { const p = G.player; p.path = null; p.x = GX; p.y = 10.3; p.dir = 1; };
function staffGate(on) {
  try { const sc = G.scene, p = G.player; if (!sc || sc.id !== 'int:post_sort') return;
    if (!on) { const i = sc.interactables.indexOf(sc._staffGate); if (i >= 0) sc.interactables.splice(i, 1); sc._staffGate = null; if (p.y < 9.4) toGallery(); return; }
    if (!sc._staffGate) { sc._staffGate = { x: GX, y: 9.4, h: 1.2, hit: 16, range: 1.8, label: 'Staff gate', use: () => (G.player.y < 9.4 ? toGallery() : toFloor()) }; sc.interactables.push(sc._staffGate); }
    if (p.y > 9.2) { toFloor(); toast('Through the staff gate, onto the sorting floor.', 'info', 2600); } } catch (e) { /* the room is not as expected: the stations simply stay where they are */ }
}

/* ---------------------------------------------------------------- the job ---------------------------------------------------------------- */
const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Counter Assistant', does: 'Weigh and price parcels, sort the wall by street, make up postage, postmark the cards', tease: [
      { who: 'petra', text: 'See the cabinet marked DEAD? They are not dead. They are lost. Finding them is the next grade.' }, { who: 'fairweather', text: 'The pack table is not for assistants. A badly chosen box is a broken teapot in Port Ansel.' },
      { who: 'benno', text: 'Somebody decides which streets I get. I would like it to be somebody who has carried the bag.' }, { who: 'fairweather', text: 'One day you will count the drawer. It is always right. See that it stays so.' }] },
    { name: 'Postal Clerk', welcome: { by: "petra", text: "Postal Clerk. Dead letters and the pack table are yours. I show you the dead letters. Read them aloud. It helps." }, does: 'The dead letters (find the street, follow the ledger) and the pack table', tease: [
      { who: 'fairweather', text: 'A Senior Clerk divides the walks. Fairly. Benno will tell you what fairly means, at length.' }, { who: 'petra', text: 'The drawer and the slip must agree to the cent. I have seen grown clerks cry over a nickel.' },
      { who: 'benno', text: 'When you do the walks, remember Hill Terrace is all steps. ALL steps.' }] },
    { name: 'Senior Clerk', welcome: { by: "fairweather", text: "Senior Clerk. You divide the walks, and you count the drawer with me. Slowly. A drawer is counted slowly." }, does: 'Divide the day\'s streets between the postmen, and count the stamp drawer against the slip' }],
  tasks: [
    { id: 'van_rush', name: 'Make the Noon Van', station: 'post_scale', minutes: 12, anim: 'work', bonus: 2.5, tier: 1, countsAs: 3 },
    { id: 'postmark', name: 'Postmark the Cards', station: 'post_scale', minutes: 3, anim: 'work', bonus: .75, tier: 1 },
    { id: 'pack_table', name: 'Choose the Box', station: 'post_bins', minutes: 3, anim: 'work', bonus: .75, tier: 2 },
    { id: 'split_walks', name: 'Divide the Walks', station: 'post_dock', minutes: 5, anim: 'read', bonus: 1.5, tier: 3 },
    { id: 'count_drawer', name: 'Count the Drawer', station: 'post_counter', minutes: 4, anim: 'read', bonus: 1.5, tier: 3 }],
  sets: { van: 'The Noon Van' },
  firstDay: { by: "fairweather", hello: "First day. Petra shows you the wall, Benno the counter. I count the drawer. Every letter is somebody waiting.",
    phases: { open: "The morning sort. Streets, not names. Clear the wall.", build: "The counter opens. Weigh it, price it, stamp it.", rush: "The noon van. Everything postmarked and bagged before it goes.", lull: "The afternoon. Dead letters, and the pack table.", close: "Closing. I count the drawer. You watch how." }, bye: "Everything that came in went out. A good day. Thank you." },
  games: {
    weigh: { teach: { by: "petra", lines: ["The scale gives the weight. The label gives the place.", "Find the weight band and the zone on the rate card.", "Tap the price where the two meet."] }, title: 'Weigh and Price', hint: 'Read the scale and the label. Tap the right price on the rate card.', tier: 1, make: weighGame },
    sort: { teach: { by: "petra", lines: ["Read the STREET on the letter. Not the name.", "Tap the pigeonhole with that street.", "Names move house. Streets do not."] }, title: 'The Wall', hint: 'Tap the pigeonhole of the street on the letter. Streets, not names.', tier: 1, make: sortGame },
    stamps: { teach: { by: "benno", lines: ["The slip says the exact postage.", "Tap stamps until they add up to it. Not a cent over.", "Fewest stamps is tidiest. CLEAR starts again."] }, title: 'The Stamp Window', hint: 'Tap stamps until they add up to the exact postage.', tier: 1, make: stampsGame },
    cancel: { teach: { by: "benno", lines: ["Letters slide under the hammer.", "Tap STAMP IT as each stamp is right under it.", "Early or late and the stamp goes out clean."] }, title: 'The Postmark', hint: 'Tap STAMP IT as each stamp passes under the hammer.', tier: 1, make: cancelGame },
    redirect: { teach: { by: "fairweather", lines: ["The address is wrong, but nearly right.", "Read it aloud in your head. Which street is meant?", "Tap that street."] }, title: 'Dead Letters', hint: 'Tap the street the bad address must mean.', tier: 2, make: redirectGame },
    box: { teach: { by: "benno", lines: ["The thing has a width and a height.", "Tap the SMALLEST box that clears both.", "Too big and it rattles all the way to Port Ansel."] }, title: 'The Pack Table', hint: 'Tap the smallest box that the thing fits in.', tier: 2, make: boxGame },
    walks: { teach: { by: "fairweather", lines: ["Two walks, each with its streets and letter count.", "Tap a street to hand it to the other walk.", "Fair is within 5 letters of each other."] }, title: 'Divide the Walks', hint: 'Tap streets across until both walks are within 5 letters.', tier: 3, make: walksGame },
    drawer: { teach: { by: "fairweather", lines: ["Add up what was sold today.", "Compare it with the cash in the drawer.", "Right, over, or short: tap which, and by how much."] }, title: 'Count the Drawer', hint: 'Add up what was sold. Is the drawer right, over or short?', tier: 3, make: drawerGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier; staffGate(true);
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game, any: 1 }, so))] }) }, o);
    const fill = { id: 'fill', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1); return n % 3 === 0 ? { title: 'Tie and tag a sack', steps: [s('bag_mail', { any: 1 }), s('load_van')] } : n % 3 === 1 ? { title: 'A tray for the wall', steps: [s('sort_mail', { any: 1, game: 'sort' })] } : { title: 'A parcel on the scale', steps: [s('weigh_parcel', { game: 'weigh' })] }; } };
    return [
      { id: 'open', name: 'The morning sort', share: .14, say: 'Fairweather: "Good morning. A letter is somebody waiting. We do not keep people waiting."', must: [one('wall', 'sort_mail', 'sort', 'The first tray for the wall'), one('scale', 'weigh_parcel', 'weigh', 'Overnight parcels on the scale')] },
      { id: 'build', name: 'The counter', share: .24, say: 'Petra: "I can smell a birthday card. Do not laugh. It is the glitter."', stream: [
        one('window', 'stamp_window', 'stamps', () => K.pick(['Somebody at the stamp window', 'Mrs. Thackeray, with one for Port Ansel', 'A queue of three and one clerk']), { every: [50, 70], first: 3 }), one('pack', 'pack_table', 'box', 'Something awkward at the pack table', { tier: 2, every: [300, 300], first: 26, limit: 1 }), one('mark', 'postmark', 'cancel', 'A tray of cards to postmark', { every: [300, 300], first: 44, limit: 1 }), fill] },
      { id: 'rush', name: 'The noon van', share: .26, say: 'Benno: "Is the bag meant to be this heavy? That is a real question."', stream: [
        { id: 'van', every: [300, 300], first: 3, limit: 1, make: () => ({ title: 'The noon van leaves at noon', steps: [s('van_rush', { run: noonVan, as: 'van' })] }) }, one('window', 'stamp_window', 'stamps', 'The window, while the van loads', { every: [300, 300], first: 60, limit: 1 }), fill] },
      { id: 'lull', name: 'The afternoon redirects', share: .18, say: 'Petra: "Somebody has addressed this to the house with the blue door. That is three houses. I know which."', stream: [
        t >= 2 ? one('dead', 'dead_letters', 'redirect', 'The dead letter cabinet', { every: [300, 300], first: 3, limit: 1 }) : one('scale2', 'weigh_parcel', 'weigh', 'The afternoon parcels', { every: [300, 300], first: 3, limit: 1 }), one('walks', 'split_walks', 'walks', 'Tomorrow\'s walks', { tier: 3, every: [300, 300], first: 30, limit: 1 }), fill] },
      { id: 'close', name: 'Closing the drawer', share: .18, say: 'Fairweather: "The drawer, the date stamp, the lamp. In that order. Every evening since before the clock was electric."', must: [
        one('lastwall', 'sort_mail', 'sort', 'The last tray'), t >= 3 ? one('drawer', 'count_drawer', 'drawer', 'Count the stamp drawer') : one('lastwin', 'stamp_window', 'stamps', 'The last customer of the day')], stream: [fill] }];
  },
  goals: [
    { id: 'wall', text: 'Not one letter in the wrong hole', bonus: 5, test: q => q.count('sort') > 0 && q.min('sort') >= .9 },
    { id: 'van', text: 'The van leaves at noon: 2 stars or better', bonus: 5, test: q => q.count('van') > 0 && q.min('van') >= .55 },
    { id: 'rate', text: 'Every parcel priced right', bonus: 3, test: q => q.count('weigh') > 0 && q.avg('weigh') >= .85 },
    { id: 'exact', text: 'Exact postage every time', bonus: 3, test: q => q.count('stamps') > 0 && q.min('stamps') >= .8 },
    { id: 'lists', text: 'Morning sort and closing both done', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'dead', tier: 2, text: 'Every lost letter found its street', bonus: 4, test: q => q.count('redirect') > 0 && q.avg('redirect') >= .85 },
    { id: 'drawer', tier: 3, text: 'The drawer counted right to the cent', bonus: 4, test: q => q.count('drawer') > 0 && q.min('drawer') >= .95 }],
  pace: 3,
};
export const order = 126;
/* the closing line of each game (good / poor): shown with the stars for about 3 s */
const BYE = {
  weigh: ["Petra: \"Right price every time.\"", "Petra: \"Band first, then zone. Try again tomorrow.\""],
  sort: ["Petra: \"Streets, not names. You have it.\"", "Petra: \"Some of those will come back tomorrow.\""],
  stamps: ["Exact postage, fewest stamps. Petra approves.", "Petra: \"Too many stamps. The drawer is not endless.\""],
  cancel: ["Every stamp struck square.", "Petra: \"A few went through clean. Somebody will reuse them.\""],
  redirect: ["Fairweather: \"Found, every one. Nothing is dead here.\"", "Fairweather: \"Not that street. Read it aloud, it helps.\""],
  box: ["Snug fit, no waste.", "Benno: \"That box could hold three of them.\""],
  walks: ["Petra: \"Even walks. Nobody will grumble.\"", "Petra: \"One of them will be out till dark.\""],
  drawer: ["Petra: \"The drawer is right, and so are you.\"", "Petra: \"Count it once more, slowly.\""],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); GG.on('job:shift:end', () => staffGate(false)); }
