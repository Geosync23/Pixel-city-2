// jobgames/bartender.js — BARTENDER at The Blue Heron, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, round 1.
//
// DESIGN. The fantasy: a small room with a stage in it, where the person behind the bar is the one who keeps the night together. "Pour slow. Listen fast." You start as
// the barback. The core loop is a round: pick the right tap and fill to the line with a proper head (POUR), send the glass down the bar so it stops in front of the one who
// ordered it (SLIDE), and hold every glass up to the light before it goes back on the shelf (GLASSES). Over a shift the room fills: setting up teaches the taps and the
// glassware in an empty bar, early doors is a few regulars, "The nine o'clock set" is three tickets deep with the band playing, between sets is the quiet where people
// talk, and last call closes it. Tier 2 (Bartender) puts you on the cocktail station: build a recipe by counted pours from the right bottles (MIX), shake until the tin
// frosts and no longer (SHAKE), and lend an ear: a regular tells you something and then checks you were listening (EAR). Tier 3 (Mixologist) is judgment: at last call
// you read the whole bar and decide who gets one more, who gets water and who gets a cab (JUDGE), and when table six asks for "something that tastes like the color
// teal" you invent it in as few sips as you can (SPECIAL). The set piece people remember: last call, six faces, and one of them is saying "I can drive."
import { K } from '../_jobkit.js';
import { base as base0, NO, tap, mid, bigFace } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Lou: "Slow is fine. Stopped is not."' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, GOOD, BAD, GOLD } = K, T = K.text;
const WOOD = '#8a5a2b', WOOD2 = '#a8743f', STEEL = '#b9c2cc', LITE = '#bfe8b0', DIM = '#6b5a3a', NIGHT = '#2f3550';
const REG = [['MISS ETTA', 3011], ['JONAH', 1422], ['TOMAS', 2750], ['KIT', 618], ['LOU', 97], ['A SAILOR', 3320], ['THE DRUMMER', 1999], ['TABLE SIX', 2444]];

/* ---------- 1. pour: the right tap, to the line ---------- */
const BEERS = [['AMBER', '#c9762b', 1], ['LAGER', '#f2c230', 1.25], ['STOUT', '#2a1c14', .75], ['IPA', '#e8a93a', 1.1], ['PILS', '#f6dc6a', 1.3], ['WHEAT', '#f0cf7a', 1], ['RED', '#a8452a', .9], ['GINGER', '#e8d9a8', 1.2]];
function gPour(E, ctx) {
  const d = ctx.data || {}, n = d.test ? 2 : Math.min(4, 2 + (E.d > .45 ? 1 : 0) + (ctx.rush ? 1 : 0)), g = base(E, 9 + n * 7), taps = K.sample(BEERS, 4), need = Array.from({ length: n }, () => K.irnd(0, 3)), lo = .8 + .03 * E.d, hi = .95 - .04 * E.d, tx = i => 30 + i * 40;
  let i = 0, sel = -1, lvl = 0, held = false, wait = 0, sum = 0, verdict = '';
  const judge = q => { sum += q; if (q >= .8) g.good(tx(sel), 70); else g.bad(tx(sel), 70); held = false; wait = .8; };
  g.timeup = () => g.finish(sum / n * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) { i++; sel = -1; lvl = 0; verdict = ''; E.prog(i, n); if (i >= n) { i = n - 1; E.cap(sum / n > .85 ? 'Lou: "Pour slow. Listen fast. You have half of it."' : 'Lou: "Tilt, pour, perfect head. Two out of three tonight."'); g.finish(g.mark(sum / n, n * 5), .6); } } return; }
    if (held) { lvl += .3 * (1 + .6 * E.d) * taps[sel][2] * dt; if (lvl >= 1.03) { verdict = 'ALL OVER THE BAR'; judge(.15); } } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; if (y < 48) { const k = [0, 1, 2, 3].find(q => Math.abs(x - tx(q)) <= 19); if (k !== undefined && lvl < .05) { sel = k; E.beat(.5); } } else if (sel >= 0) held = true; };
  g.up = () => { if (!held) return; held = false; if (lvl < .15) return; if (sel !== need[i]) { verdict = 'THAT IS THE ' + taps[sel][0]; judge(.1); } else if (lvl >= lo && lvl <= hi) { verdict = 'PERFECT HEAD'; judge(1); } else if (lvl < lo) { verdict = 'SHORT POUR'; judge(.55 * lvl / lo); } else { verdict = 'NO ROOM FOR A HEAD'; judge(.6); } };
  g.draw = c => { T(c, 'NOW: ' + taps[need[i]][0], 4, 3, BAD); if (i + 1 < n) T(c, 'THEN: ' + need.slice(i + 1).map(k => taps[k][0]).join(', '), 60, 3, DIM); R(c, 0, 11, E.W, 4, STEEL); R(c, 0, 96, E.W, 8, WOOD);
    taps.forEach((b, k) => { const x = tx(k), on = sel === k; R(c, x - 2, 15, 4, 6, INK); box(c, x - 8, on && held ? 24 : 20, 16, 18, b[1]); R(c, x - 6, (on && held ? 24 : 20) + 2, 12, 2, '#ffffff66'); T(c, b[0], x, 42, on ? INK : DIM, { align: 'c', bg: on ? GOLD : null }); });
    if (sel >= 0) { const x = tx(sel), col = taps[sel][1], h = Math.round(Math.min(1, lvl) * 40); if (held) R(c, x - 1, 48, 2, 46 - h, col); box(c, x - 10, 52, 20, 44, '#e9f4f8'); R(c, x - 9, 95 - h, 18, h, col); const head = Math.min(h, 3 + Math.round(h * .14)); if (h > 2) R(c, x - 9, 95 - h, 18, head, '#fffdf2');
      R(c, x - 14, 95 - hi * 40, 4, 1, INK); R(c, x - 14, 95 - lo * 40, 4, 1, INK); R(c, x - 13, 95 - hi * 40, 2, (hi - lo) * 40, GOLD); if (!held && lvl < .05) T(c, 'HOLD TO POUR', 90, 100, '#fff4dc', { align: 'c' }); } else T(c, 'TAP A HANDLE', 90, 70, DIM, { align: 'c' });
    T(c, verdict, 90, 88, verdict[0] === 'P' ? GOOD : BAD, { align: 'c', bg: '#f3e8cf' }); g.fx(c); };
  g.want = () => { if (g.busy() || wait > 0) return NO; if (sel !== need[i] && lvl < .05) return tap(tx(need[i]), 28); return { type: 'hold', x: tx(sel), y: 74, ready: true, release: lvl >= lo + .04 }; };
  E.prog(0, n); return g;
}

/* ---------- 2. slide: pull back, let go, stop it in front of the right stool ---------- */
function gSlide(E) {
  const n = 3 + (E.d > .6 ? 1 : 0), g = base(E, 9 + n * 6), x0 = 50, kx = 2.7, seats = [84, 112, 140, 166], who = K.sample(REG, 4), ghost = E.d < .45, cols = ['#c9762b', '#f2c230', '#3b82d6', '#e0527a', '#7fce4a'];
  let r = 0, tgt = K.irnd(0, 3), pull = 0, pulling = false, fly = -1, land = 0, wait = 0, sum = 0, verdict = '', col = K.pick(cols);
  const glass = (c, x, y) => { box(c, x - 5, y - 7, 10, 14, '#e9f4f8'); R(c, x - 4, y - 3, 8, 9, col); R(c, x - 4, y - 5, 8, 2, '#fffdf2'); };
  g.timeup = () => g.finish(sum / n * .6);
  g.update = dt => { if (g.tick(dt)) return;
    if (fly >= 0) { fly += dt * 2; if (fly >= 1) { fly = -1; const e = Math.abs(land - seats[tgt]), off = land > 172, q = off ? 0 : e <= 6 ? 1 : e <= 11 ? .6 : .15; sum += q; verdict = off ? 'OFF THE END. SMASH.' : q === 1 ? 'RIGHT TO THE HAND' : q > .5 ? 'A REACH, BUT OK' : 'WRONG STOOL'; if (q >= .6) g.good(Math.min(172, land), 66); else g.bad(Math.min(172, land), 66); wait = .8; } return; }
    if (wait > 0) { wait -= dt; if (wait <= 0) { r++; E.prog(r, n); verdict = ''; pull = 0; if (r >= n) { r = n - 1; E.cap(sum / n > .85 ? 'Tip jar clinks. Kit: "You are fast now. It is annoying."' : 'Lou: "The bar is nine feet long. Use nine feet."'); g.finish(g.mark(sum / n, n * 4), .6); } else { let t2 = tgt; while (t2 === tgt) t2 = K.irnd(0, 3); tgt = t2; col = K.pick(cols); } } } };
  g.down = (x, y) => { if (g.busy() || wait > 0 || fly >= 0) return; if (Math.abs(x - x0) < 22 && Math.abs(y - 66) < 22) { pulling = true; pull = K.clamp(x0 - x, 0, 44); } };
  g.move = x => { if (pulling) pull = K.clamp(x0 - x, 0, 44); };
  g.up = () => { if (!pulling) return; pulling = false; if (pull < 4) { pull = 0; return; } land = x0 + pull * kx; fly = 0; };
  g.draw = c => { R(c, 0, 0, E.W, 50, NIGHT); R(c, 0, 50, E.W, 34, WOOD2); R(c, 0, 50, E.W, 2, '#c9a070'); R(c, 0, 84, E.W, 4, WOOD); R(c, 173, 50, 7, 34, '#5a321c');
    seats.forEach((sx, k) => { const on = k === tgt; bigFace(c, sx - 12, 18, who[k][1], on ? (verdict[0] === 'R' ? 1 : 0) : 0, 2); if (on) { T(c, 'HERE!', sx, 8, INK, { align: 'c', bg: GOLD }); R(c, sx - 1, 44, 3, 5, GOLD); } R(c, sx - 6, 86, 12, 2, on ? GOLD : '#5a321c'); T(c, k + 1, sx, 91, on ? INK : DIM, { align: 'c' }); });
    for (let k = 0; k < 4; k++) { const px = x0 - (seats[k] - x0) / kx; R(c, px, 80, 1, 4, k === tgt ? GOLD : '#5a321c'); T(c, k + 1, px, 91, k === tgt ? BAD : DIM, { align: 'c' }); } T(c, '< PULL', 44, 91, DIM);
    const gx = fly >= 0 ? K.lerp(x0, Math.min(land, 176), K.ease(Math.min(1, fly))) : wait > 0 ? Math.min(land, 176) : x0 - pull; if (pulling && ghost) { const lx = x0 + pull * kx; c.globalAlpha = .5; glass(c, Math.min(lx, 176), 66); c.globalAlpha = 1; }
    if (pulling) line(c, x0, 66, x0 - pull, 66, '#ffffff'); if (!(wait > 0 && land > 172)) glass(c, gx, 66); T(c, verdict, 90, 54, verdict[0] === 'R' || verdict[0] === 'A' ? '#ffffff' : '#ffd0c8', { align: 'c' }); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || fly >= 0 ? NO : { type: 'drag', x: x0, y: 66, tx: x0 - (seats[tgt] - x0) / kx, ty: 66, ready: true });
  E.prog(0, n); return g;
}

/* ---------- 3. glasses: hold it up to the light. Shelf, rewash or toss ---------- */
const GLASS = [['PINT', 22, 32, 0], ['ROCKS', 24, 20, 0], ['COUPE', 30, 12, 18], ['HIGHBALL', 16, 36, 0], ['WINE', 20, 20, 16], ['SHOT', 12, 16, 0], ['MUG', 22, 28, 0], ['TULIP', 22, 24, 10]];
const FAULT = [['clean', 0, 'CLEAN'], ['spots', 1, 'WATER SPOTS'], ['lipstick', 1, 'LIPSTICK'], ['smear', 1, 'FINGER MARKS'], ['chip', 2, 'CHIPPED RIM'], ['crack', 2, 'CRACKED']];
function gGlasses(E) {
  const n = 6 + Math.round(E.d * 2), per = 5.5 - 1.8 * E.d, g = base(E, n * (per + 1) + 3), small = E.d > .5; let r = -1, left = 0, wait = 0, sum = 0, cur = null, res = '', flash = null, last = '';
  const ask = () => { r++; E.prog(r, n); if (r >= n) { r = n - 1; E.bins([], () => {}); E.cap(sum / n > .85 ? 'Lou: "A clean glass is a promise."' : 'Lou: "Hold it up to the light. Every one."'); g.finish(sum / n, .6); return; }
    let f = Math.random() < .35 ? FAULT[0] : K.pick(FAULT.slice(1)); if (f[0] === last && f[0] !== 'clean') f = FAULT[0]; last = f[0]; cur = { gl: K.pick(GLASS), f, sx: K.rnd(-5, 5), sy: K.rnd(0, 1) }; left = per; res = ''; if (!flash) flash = E.bins(['Shelf', 'Rewash', 'Toss'], pick); };
  const pick = i => { if (g.busy() || wait > 0) return; const ok = i === cur.f[1]; sum += ok ? (left > per * .3 ? 1 : .85) : 0; if (flash) flash(i, ok); if (ok) g.good(90, 50); else g.bad(90, 50); res = (ok ? 'YES: ' : 'NO: ') + cur.f[2]; wait = ok ? .45 : 1.1; };
  g.timeup = () => g.finish(sum / n * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) ask(); return; } left -= dt; if (left <= 0) { g.bad(90, 50); res = 'IT WAS: ' + cur.f[2]; wait = 1; } };
  g.draw = c => { R(c, 0, 0, E.W, E.H, NIGHT); for (let k = 0; k < 40; k++) R(c, 90 - k * 1.1, 6 + k * 2, k * 2.2, 2, '#fff6c8'); disc(c, 90, 4, 5, '#ffe680');
    const [nm, w, h, stem] = cur.gl, x = 90 - w / 2, y = 50 - h / 2 - stem / 2, f = cur.f[0], bx = 90 + cur.sx, by = y + 3 + cur.sy * (h - 8);
    c.save(); c.translate(90, 50); c.scale(2, 2); c.translate(-90, -50); box(c, x, y, w, h, '#dff1f7'); R(c, x + 2, y + 1, 2, h - 2, '#ffffff'); if (stem) { R(c, 89, y + h, 3, stem, INK); R(c, 82, y + h + stem, 17, 2, INK); } if (nm === 'MUG') { box(c, x + w - 1, y + 6, 7, 14, '#dff1f7'); }
    if (f === 'spots') for (let k = 0; k < (small ? 3 : 5); k++) R(c, x + 4 + (k * 7) % (w - 6), y + 3 + (k * 11) % (h - 5), small ? 1 : 2, small ? 1 : 2, '#8fa9b8');
    if (f === 'lipstick') { R(c, bx - 3, y, small ? 4 : 6, 2, '#d8342e'); R(c, bx - 2, y + 2, small ? 2 : 4, 1, '#d8342e'); }
    if (f === 'smear') for (let k = 0; k < 3; k++) line(c, bx - 4 + k * 3, by + 4, bx - 1 + k * 3, by - 2, '#8fa9b8');
    if (f === 'chip') { R(c, bx - 2, y, small ? 3 : 4, small ? 2 : 3, '#fff6c8'); R(c, bx - 2, y + (small ? 2 : 3), small ? 3 : 4, 1, INK); }
    if (f === 'crack') { line(c, bx, y + 1, bx + 3, y + h * .3, INK); line(c, bx + 3, y + h * .3, bx - 1, y + h * .55, INK); if (!small) line(c, bx - 1, y + h * .55, bx + 2, y + h * .8, INK); }
    c.restore(); T(c, nm, 6, 6, '#d8d0bd'); T(c, (r + 1) + '/' + n, 174, 6, '#d8d0bd', { align: 'r' }); T(c, res, 90, 92, res[0] === 'Y' ? '#9fe08a' : '#ffb0a8', { align: 'c' }); if (wait <= 0) K.bar(c, 40, 98, 100, left / per); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || !cur ? NO : { type: 'bin', i: cur.f[1], ready: true });
  ask(); return g;
}

/* ---------- 4. mix (tier 2): counted pours from the right bottles, in ticket order ---------- */
const BOT = { gin: ['GIN', '#cfe8ea'], vodka: ['VODKA', '#eef2f5'], whiskey: ['WHISK', '#b8742a'], rum: ['RUM', '#8a4a1c'], curac: ['CURAC', '#3b82d6'], maple: ['MAPLE', '#c9762b'], lemon: ['LEMON', '#ffe94a'], lime: ['LIME', '#7fce4a'], orange: ['ORANG', '#f08a2e'], ginger: ['GINGR', '#e8d9a8'], soda: ['SODA', '#bfe3f2'], mint: ['MINT', '#3f9f5a'], cherry: ['CHERY', '#d8342e'] };
const COCKTAILS = [{ name: 'Blue Heron', r: [['gin', 2], ['curac', 1], ['lemon', 1]] }, { name: 'Maple Sour', r: [['whiskey', 2], ['maple', 1], ['lemon', 1]] }, { name: 'Harbor Mule', r: [['vodka', 2], ['lime', 1], ['ginger', 3]] }, { name: 'Nojito', r: [['mint', 2], ['lime', 1], ['soda', 3]] },
  { name: 'Sunset Fizz', r: [['gin', 2], ['orange', 2], ['soda', 1]] }, { name: 'Lighthouse', r: [['rum', 2], ['lime', 1], ['maple', 1]] }, { name: 'Foghorn', r: [['whiskey', 1], ['ginger', 3], ['lime', 1]] }, { name: 'Old Pier', r: [['rum', 2], ['orange', 1], ['soda', 2]] },
  { name: 'Teal', r: [['vodka', 1], ['curac', 2], ['lime', 1]] }, { name: 'Three Cherries', r: [['ginger', 3], ['cherry', 3]] }, { name: 'Low Key', r: [['gin', 1], ['mint', 2], ['lemon', 1], ['soda', 2]] }, { name: 'Soft Pedal', r: [['rum', 1], ['maple', 1], ['orange', 2], ['cherry', 1]] }];
function gMix(E, ctx) {
  const ck = ctx.data && ctx.data.r ? ctx.data : K.pick(ctx.tier >= 3 ? COCKTAILS : COCKTAILS.slice(0, 10)), rec = ck.r, g = base(E, 30), ids = rec.map(q => q[0]); for (const k of K.shuffle(Object.keys(BOT))) if (ids.length < 6 && !ids.includes(k)) ids.push(k);
  const shelf = K.shuffle(ids), CAP = [116, 84, 60, 16], bx = i => 6 + i * 29, taps = rec.reduce((a, q) => a + q[1], 0), hideAt = E.d > .6 ? 5 : 99; let step = 0, cnt = 0, err = 0, peek = 0, pour = 0, pk = -1;
  const built = () => step >= rec.length || (step === rec.length - 1 && cnt >= rec[step][1]);
  g.timeup = () => g.finish((step + (cnt > 0 ? .5 : 0)) / rec.length * .5);
  g.update = dt => { g.tick(dt); pour = Math.max(0, pour - dt); peek = Math.max(0, peek - dt); };
  g.down = (x, y) => { if (g.busy()) return; if (y < 26) { if (g.t > hideAt) { peek = 2; err += .25; } return; }
    if (K.hit(CAP, x, y, 2)) { if (built()) { g.good(146, 90); E.cap(err ? 'Capped. Kit raises an eyebrow at the tin.' : 'Kit: "To the letter. I taught you that. I taught you nothing. Still."'); g.finish(g.mark(K.clamp(1 - err * .15, 0, 1), 4 + taps * .9), .8); } else { err++; g.bad(146, 90); E.cap('Not built yet.'); } return; }
    if (y < 30 || y > 82) return; const i = K.clamp(Math.floor((x - 6) / 29), 0, 5), b = shelf[i]; pk = i; pour = .25;
    if (step < rec.length && b === rec[step][0] && cnt < rec[step][1]) { cnt++; g.good(bx(i) + 13, 40); }
    else if (step + 1 < rec.length && cnt >= rec[step][1] && b === rec[step + 1][0]) { step++; cnt = 1; g.good(bx(i) + 13, 40); }
    else { err++; g.bad(bx(i) + 13, 40); E.cap(step < rec.length && b === rec[step][0] ? 'Too much ' + BOT[b][0].toLowerCase() + '. Count the pours.' : 'Wrong bottle.'); } };
  g.draw = c => { K.card(c, 3, 2, 174, 22); T(c, ck.name.toUpperCase(), 6, 5, BAD);
    if (g.t < hideAt || peek > 0 || g.busy()) { let x = 6; rec.forEach((q, i) => { const s2 = q[1] + ' ' + BOT[q[0]][0], dn = i < step || (i === step && cnt >= q[1]); x += T(c, s2, x, 14, dn ? GOOD : i === step ? INK : '#8a8272', i === step && !dn ? { bg: '#ffe680' } : null) + 7; }); } else T(c, 'FROM MEMORY. TAP HERE TO PEEK.', 6, 14, DIM);
    R(c, 0, 78, E.W, 3, WOOD); shelf.forEach((b, i) => { const x = bx(i), up = pk === i && pour > 0 ? -3 : 0; R(c, x + 10, 30 + up, 6, 9, INK); R(c, x + 11, 31 + up, 4, 8, '#d8d0bd'); box(c, x + 5, 38 + up, 16, 32, BOT[b][1]); R(c, x + 7, 50 + up, 12, 9, '#fff4dc'); R(c, x + 7, 40 + up, 2, 8, '#ffffff88'); T(c, BOT[b][0], x + 13, 72, INK, { align: 'c' }); });
    T(c, 'IN THE TIN:', 4, 84, DIM); let s3 = ''; for (let i = 0; i <= Math.min(step, rec.length - 1); i++) { const k = i < step ? rec[i][1] : cnt; if (k) s3 += k + ' ' + BOT[rec[i][0]][0] + ' '; } T(c, s3.slice(0, 27), 4, 92, INK); K.btn(c, CAP, 'CAP IT', { col: built() ? LITE : undefined, dim: !built() }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; if (built()) return mid(CAP); const b = cnt < rec[step][1] ? rec[step][0] : rec[step + 1][0]; return tap(bx(shelf.indexOf(b)) + 13, 54); };
  return g;
}

/* ---------- 5. shake (tier 2): up and down until the tin frosts, and no longer ---------- */
function gShake(E, ctx) {
  const g = base(E, 18), S = 260 + 140 * E.d, lo = .72, hi = .92 - .06 * E.d, nm = ctx.data && ctx.data.name ? ctx.data.name.toUpperCase() : 'COCKTAIL'; let frost = 0, ly = null, off = 0, held = false;
  const judge = () => { const q = frost >= lo && frost <= hi ? 1 : frost < lo ? frost / lo * .75 : Math.max(.3, 1 - (frost - hi) * 5); if (q >= .9) g.good(90, 50); else g.bad(90, 50); E.cap(q >= .9 ? 'Frosted. Strain it. Kit nods at the sound.' : frost < lo ? 'Barely cold. The ice is still talking.' : 'Watered down. You shook the song out of it.'); g.finish(g.mark(q, 9), .9); };
  g.timeup = () => g.finish(frost > .2 ? Math.min(.5, frost * .5) : 0);
  g.update = dt => { if (g.tick(dt)) return; frost = Math.max(0, frost - .04 * dt); off *= Math.pow(.001, dt); if (frost >= 1) judge(); };
  g.down = (x, y) => { held = true; ly = y; }; g.move = (x, y) => { if (g.busy() || ly === null) return; frost += Math.abs(y - ly) / S; off = K.clamp(y - 55, -22, 22); ly = y; };
  g.up = () => { held = false; ly = null; if (!g.busy() && frost > .2) judge(); };
  g.draw = c => { R(c, 0, 0, E.W, E.H, NIGHT); T(c, nm, 6, 6, '#d8d0bd'); T(c, held ? 'LET GO IN THE GOLD' : 'SHAKE: DRAG UP AND DOWN', 6, 96, '#d8d0bd');
    const y = 50 + off, fx = 76; R(c, fx - 1, y - 30, 30, 62, INK); R(c, fx, y - 29, 28, 20, '#d8dde3'); R(c, fx, y - 9, 28, 40, STEEL); R(c, fx, y - 10, 28, 2, INK); R(c, fx + 3, y - 26, 3, 52, '#ffffff'); c.globalAlpha = K.clamp(frost, 0, 1) * .85; R(c, fx, y - 29, 28, 60, '#f4fbff'); c.globalAlpha = 1;
    if (held) for (let k = 0; k < 3; k++) R(c, fx - 8 - k * 4, y - 10 + k * 8, 4, 1, '#ffffff'), R(c, fx + 32 + k * 4, y - 10 + k * 8, 4, 1, '#ffffff');
    T(c, 'FROST', 150, 6, '#d8d0bd', { align: 'c' }); box(c, 144, 14, 12, 76, '#ffffff'); R(c, 145, 89 - hi * 74, 10, (hi - lo) * 74, GOLD); R(c, 147, 89 - Math.min(1, frost) * 74, 6, Math.min(1, frost) * 74, '#7fc4e8'); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; let need = ((lo + hi) / 2 + .02 - frost) * S; const pts = []; let y = 30, dir = 1; while (need > 0) { const leg = Math.min(50, need); y += dir * leg; pts.push([90, y]); need -= leg; dir = -dir; } if (!pts.length) pts.push([90, 31]);
    const z = pts.pop(); return { type: 'drag', x: 90, y: 30, tx: z[0], ty: z[1], via: pts, ready: true }; };
  return g;
}

/* ---------- 6. ear (tier 2): they tell you something. Then they check you were listening ---------- */
const WHO = ['SISTER', 'BROTHER', 'BOSS', 'EX', 'LANDLORD', 'BANDMATE', 'MOTHER', 'NEIGHBOR'], WHERE = ['LISBON', 'THE FERRY', 'PINE STREET', 'THE LAUNDROMAT', 'CHICAGO', 'THE DOCKS', 'OLD TOWN', 'THE LIGHTHOUSE'],
  WHAT = ['A TRUMPET', 'A DRYER', 'A POSTCARD', 'A RING', 'A BOAT', 'A PIANO', 'A RECIPE', 'A CAT'], WHEN = ['IN 1998', 'LAST WINTER', 'SIX DAYS AGO', 'ON A TUESDAY', 'IN MARCH', 'AT MIDNIGHT', 'IN THE RAIN', 'LAST FRIDAY'];
const FRAMES = [['MY {0} MOVED TO {1}.', 'LEFT ME {2}.', 'THAT WAS {3}.'], ['I MET MY {0} AT {1}.', 'THEY HANDED ME {2}.', '{3}, IT WAS.'], ['MY {0} CALLED FROM {1}.', 'ASKED ABOUT {2}.', 'FIRST TIME SINCE... {3}.'], ['I SAW MY {0} NEAR {1}.', 'CARRYING {2}. I SWEAR.', '{3}. I HAVE A CHART.']];
function gEar(E) {
  const sp = K.pick(REG.slice(0, 4)), pools = [WHO, WHERE, WHAT, WHEN], vals = pools.map(p => K.pick(p)), fr = K.pick(FRAMES), lines = fr.map(l => l.replace(/\{(\d)\}/g, (m, k) => vals[+k])), show = 2.8 - .9 * E.d, nq = E.d > .5 ? 3 : 2, per = 7.5 - 2 * E.d;
  const QS = ['WHO WAS IT ABOUT?', 'WHERE WAS THAT?', 'WHAT WAS THE THING?', 'WHEN WAS IT?'], order = K.sample([0, 1, 2, 3], nq), g = base(E, lines.length * show + nq * (per + 1.2) + 4);
  let li = 0, lt = show, q = -1, left = 0, wait = 0, sum = 0, right = 0, flash = null, res = '';
  const ask = () => { q++; if (q >= nq) { q = nq - 1; E.bins([], () => {}); E.cap(sum / nq > .85 ? sp[0][0] + sp[0].slice(1).toLowerCase() + ' leaves a big tip and a lighter coat.' : 'Lou: "If someone orders whatever, ask how their day went. That is the order."'); g.finish(sum / nq, .8); return; }
    const k = order[q], opts = K.shuffle([vals[k], ...K.sample(pools[k].filter(v => v !== vals[k]), 2)]); right = opts.indexOf(vals[k]); left = per; res = ''; flash = E.bins(opts.map(o => o[0] + o.slice(1).toLowerCase()), pick); };
  const pick = i => { if (g.busy() || wait > 0 || q < 0) return; const ok = i === right; sum += ok ? 1 : 0; if (flash) flash(i, ok); if (ok) g.good(90, 40); else g.bad(90, 40); res = ok ? 'YOU WERE LISTENING.' : 'NO. ' + vals[order[q]] + '.'; wait = ok ? .7 : 1.3; };
  g.timeup = () => g.finish(sum / nq * .6);
  g.update = dt => { if (g.tick(dt)) return; if (q < 0) { lt -= dt; if (lt <= 0) { li++; lt = show; if (li >= lines.length) ask(); } return; } if (wait > 0) { wait -= dt; if (wait <= 0) ask(); return; } left -= dt; if (left <= 0) { g.bad(90, 40); res = 'IT WAS ' + vals[order[q]] + '.'; wait = 1.1; } };
  g.draw = c => { R(c, 0, 0, E.W, 66, NIGHT); R(c, 0, 66, E.W, 40, WOOD2); R(c, 0, 66, E.W, 2, '#c9a070'); bigFace(c, 8, 28, sp[1], res[0] === 'Y' ? 1 : res ? -1 : 0, 3); T(c, sp[0], 26, 70, '#fff4dc', { align: 'c' });
    box(c, 150, 60, 10, 14, '#e9f4f8'); R(c, 151, 65, 8, 8, '#e8d9a8');
    if (q < 0) { K.bubble(c, 50, 22, 126, K.wrap(lines[Math.min(li, lines.length - 1)], 30), { tail: false }); T(c, 'LISTEN...', 113, 8, GOLD, { align: 'c' }); for (let k = 0; k < lines.length; k++) R(c, 96 + k * 10, 50, 7, 3, k < li ? GOLD : k === li ? '#ffffff' : '#5b5566'); }
    else { K.bubble(c, 50, 22, 126, K.wrap('...SO. ' + QS[order[q]], 30), { tail: false }); T(c, res, 113, 50, res[0] === 'Y' ? '#9fe08a' : '#ffb0a8', { align: 'c' }); if (wait <= 0) K.bar(c, 50, 58, 126, left / per); } g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || q < 0 ? NO : { type: 'bin', i: right, ready: true });
  return g;
}

/* ---------- 7. judge (tier 3, the responsibility): last call. One more, water, or a cab ---------- */
const SAY = [['LONG DAY.', 'JUST THE ONE, THANKS.', 'NICE BAND TONIGHT.', 'HOW ARE YOU HOLDING UP?', 'TO THE HERON.'], ['I LOVE THIS SONG!', 'YOU ARE THE BEST ONE.', 'ONE MORE! OK, TWO.', 'SHHH. LISTEN. LISTEN.', 'I SHOULD SING.'], ['HIC!', 'I CAN DRIVE.', 'WHERE IS MY SHOE?', 'ANOTHER! HIC.', 'I AM TEXTING HER.']];
function gJudge(E) {
  const n = 5 + (E.d > .7 ? 1 : 0), g = base(E, 36), cw = E.W / n, lv = K.shuffle([0, 1, 2, ...Array.from({ length: n - 3 }, () => K.irnd(0, 2))]), BELL = [44, 88, 92, 14], LAB = ['SERVE', 'WATER', 'CAB'], COL = [LITE, '#bfe3f2', '#ffe680'];
  const P = lv.map((l, i) => ({ l, ch: 0, cx: (i + .5) * cw, seed: K.irnd(1, 4000), gl: [K.irnd(1, 2), K.irnd(3, 4), K.irnd(5, 6)][E.d > .6 && Math.random() < .3 ? K.clamp(l + K.pick([-1, 1]), 0, 2) : l], ph: Math.random() * 6 })); let spk = 0, st = 0, line0 = K.pick(SAY[P[0].l]), sent = false;
  g.timeup = () => g.finish(0);
  g.update = dt => { if (g.tick(dt)) return; st += dt; if (st > 1.7) { st = 0; spk = (spk + 1) % n; line0 = K.pick(SAY[P[spk].l]); } };
  g.down = (x, y) => { if (g.busy()) return; if (K.hit(BELL, x, y, 2)) { sent = true; const a = P.filter(p => p.ch === p.l).length / n; if (a >= .85) g.good(90, 94); else g.bad(90, 94);
      E.cap(a === 1 ? 'Lou: "You talked a man out of his car keys. That is senior work."' : a >= .6 ? 'Lou quietly swaps one glass for a water.' : 'Lou: "Read the room before you ring the bell."'); g.finish(g.mark(a, 16), 1.2); return; }
    if (y > 14 && y < 86) { const p = P[K.clamp(Math.floor(x / cw), 0, n - 1)]; p.ch = (p.ch + 1) % 3; E.beat(.5); } };
  g.draw = c => { R(c, 0, 0, E.W, 56, NIGHT); R(c, 0, 56, E.W, 12, WOOD2); R(c, 0, 56, E.W, 1, '#c9a070'); R(c, 0, 68, E.W, 40, '#3b2a22');
    K.bubble(c, 2, 1, 176, [line0], { tail: false }); R(c, P[spk].cx - 1, 13, 3, 3, '#ffffff');
    P.forEach(p => { const sw = Math.sin(g.t * (2 + p.l) + p.ph) * [0, 1.5, 4][p.l]; bigFace(c, p.cx - 12 + sw, 20 + Math.abs(sw) * .3, p.seed, sent ? (p.ch === p.l ? 1 : -1) : p.l === 2 ? -1 : 0, 2); if (p.l === 2 && (g.t * 2 + p.ph) % 3 < .5) T(c, 'HIC', p.cx + 8, 18, '#ffffff');
      for (let k = 0; k < p.gl; k++) { R(c, p.cx - 12 + k * 4, 50, 3, 6, '#e9f4f8'); R(c, p.cx - 12 + k * 4, 55, 3, 1, INK); } const r = [p.cx - cw / 2 + 2, 70, cw - 4, 14]; K.btn(c, r, LAB[p.ch], { col: sent ? (p.ch === p.l ? LITE : '#f3b0a8') : COL[p.ch] }); if (sent && p.ch !== p.l) T(c, LAB[p.l], p.cx, 46, '#9fe08a', { align: 'c', bg: NIGHT }); });
    K.btn(c, BELL, 'RING LAST CALL', { col: GOLD }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const p = P.find(q => q.ch !== q.l); return p ? tap(p.cx, 76) : mid(BELL); };
  return g;
}

/* ---------- 8. special (tier 3): "something that tastes like the color teal" ---------- */
const ASKS = ['SOMETHING THAT TASTES LIKE THE COLOR TEAL.', 'SURPRISE ME.', 'MAKE ME WHAT KIT WOULD NOT.', 'A DRINK LIKE A FOGHORN.', 'SOMETHING FOR A THURSDAY.', 'A DRINK THAT SOUNDS LIKE A TRUMPET.', 'WHAT WOULD ETTA HAVE? NOT THAT.', 'THE COLOR OF THE HARBOR AT SIX.', 'SOMETHING MY EX WOULD HATE.'];
const WORDS = [['DRY', 'DRY', 'BALANCED', 'SWEET', 'CANDY SWEET'], ['SMOOTH', 'SMOOTH', 'A LITTLE TART', 'BRIGHT', 'PUCKERING'], ['LIGHT', 'LIGHT', 'PROPER', 'STRONG', 'A KNOCKOUT']];
const NAMED = ['THE FOG LIGHT', 'THE LOW KEY', 'THURSDAY AT FOUR', 'THE END STOOL', 'TEAL, APPARENTLY', 'THE DENTED TRUMPET', 'THREE CHERRIES', 'THE SOFT PEDAL', 'NO REQUESTS'];
function gSpecial(E) {
  const g = base(E, 55), tg = [K.irnd(0, 4), K.irnd(0, 4), K.irnd(0, 4)], v = [2, 2, 2], AX = ['SWEET', 'SOUR', 'STRONG'], MORE = ['SWEETER', 'MORE SOUR', 'STRONGER'], LESS = ['LESS SWEET', 'LESS SOUR', 'LIGHTER'], who = K.irnd(1, 4000), TASTE = [50, 134, 80, 17];
  if (tg.every(t => t === 2)) tg[K.irnd(0, 2)] = K.pick([0, 4]); let sips = 0, mood = 0, said = K.pick(ASKS) + ' ' + WORDS.map((w, i) => w[tg[i]]).join(', ') + '.', sip = 0;
  const minus = i => [34, 58 + i * 24, 18, 18], plus = i => [132, 58 + i * 24, 18, 18];
  g.timeup = () => g.finish(0);
  g.update = dt => { if (g.tick(dt)) return; if (sip > 0) { sip -= dt; if (sip <= 0) { const fb = []; v.forEach((x, i) => { if (x !== tg[i]) fb.push(x < tg[i] ? MORE[i] : LESS[i]); });
      if (!fb.length) { mood = 1; const nm = K.pick(NAMED); said = 'THAT IS IT. WHAT IS IT CALLED?'; g.good(90, 60); E.cap('On the board tomorrow: "' + nm[0] + nm.slice(1).toLowerCase() + '".'); g.finish(g.mark([1, 1, .85, .7][sips - 1] || .6, 22), 1.2); }
      else { mood = -1; g.bad(90, 60); said = 'HM. ' + fb.join('. ') + '.'; if (sips >= 4) { E.cap('Kit: "I will take it from here. It was teal-adjacent."'); g.finish(.3, 1.1); } } } } };
  g.down = (x, y) => { if (g.busy() || sip > 0) return; for (let i = 0; i < 3; i++) { if (K.hit(minus(i), x, y, 1)) { v[i] = Math.max(0, v[i] - 1); E.beat(.5); return; } if (K.hit(plus(i), x, y, 1)) { v[i] = Math.min(4, v[i] + 1); E.beat(.5); return; } } if (K.hit(TASTE, x, y, 2)) { sips++; sip = 1; said = '...'; mood = 0; } };
  g.draw = c => { bigFace(c, 5, 5, who, mood, 2); K.bubble(c, 34, 4, 142, K.wrap(said, 34), { tail: false });
    AX.forEach((a, i) => { const y = 58 + i * 24; T(c, a, 4, y + 6, INK); K.btn(c, minus(i), '-', { dim: sip > 0 }); K.btn(c, plus(i), '+', { dim: sip > 0 }); for (let k = 0; k < 5; k++) box(c, 58 + k * 14, y + 3, 12, 12, k <= v[i] ? ['#f3b0a8', '#ffe94a', '#c9762b'][i] : '#ffffff'); T(c, '= ' + WORDS[i][v[i]], 58, y + 17, DIM); });
    K.btn(c, TASTE, sip > 0 ? 'SIPPING...' : 'LET THEM TASTE', { col: LITE, dim: sip > 0 }); T(c, 'SIPS ' + sips + '/4', 174, 139, DIM, { align: 'r' }); g.fx(c); };
  g.want = () => { if (g.busy() || sip > 0) return NO; const i = v.findIndex((x, k) => x !== tg[k]); return i < 0 ? mid(TASTE) : mid(v[i] < tg[i] ? plus(i) : minus(i)); };
  return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'bartender',
  tiers: [
    { name: 'Barback', does: 'Pour drafts to the line, slide them down the bar, check every glass', tease: [
      { who: 'kit', text: 'When Lou lets you on the cocktail station, count your pours out loud. I did. For a year.' }, { who: 'lou', text: 'The tin frosts when it is ready. You will hear it before you see it. Soon.' },
      { who: 'etta', text: 'The good ones listen. You are still looking at the taps. That is all right.' }, { who: 'jonah', text: 'Can I tell you something? Not yet. When you are allowed to stand still.' }] },
    { name: 'Bartender', welcome: { by: "kit", text: "Bartender. You build drinks and shake them now. And people will tell you things. I will show you the shaker." }, does: 'Build cocktails by counted pours, shake to the frost, lend an ear', tease: [
      { who: 'lou', text: 'Last call is not a bell. It is a decision about every person in the room. You will make it one day.' }, { who: 'kit', text: 'Table six wants a drink that tastes like the color teal. Lou says that one is above your pay.' },
      { who: 'lou', text: 'Anybody can pour one more. The job is knowing when it is water.' }, { who: 'etta', text: 'Louis invented a drink for me in 1987. One day somebody will ask you to do that.' }] },
    { name: 'Mixologist', welcome: { by: "lou", text: "Mixologist. Last call is your judgment now. And you make the house special. Look at every face first." }, does: 'Read the room at last call, invent the house special' }],
  tasks: [
    { id: 'shake', name: 'Shake It', station: 'cocktail_station', minutes: 1, anim: 'work', bonus: .75, tier: 2 }, { id: 'last_call', name: 'Ring Last Call', station: 'bar_counter', minutes: 2, anim: 'wave', bonus: 1 },
    { id: 'house_special', name: 'Invent a Special', station: 'cocktail_station', minutes: 6, anim: 'work', bonus: 1.5, tier: 3 }],
  firstDay: { by: "lou", hello: "First night. Kit shows you the taps. I show you the room. Pour straight, listen more than you talk.",
    phases: { open: "Setting up. Every glass up to the light.", build: "Early doors. Drafts, and slide them down the bar.", rush: "The nine o'clock set. Three deep at the bar. Keep pouring.", lull: "Between sets. Glasses. And somebody will want to talk.", close: "Last call. Look at every face before you ring the bell." }, bye: "Good night's work. Nobody went home worse than they came in." },
  games: {
    pour: { teach: { by: "lou", lines: ["Read the ticket. Tap the right handle.", "Hold to pour. The glass fills.", "Let go in the gold: a full glass, a small head."] }, title: 'Pour a Draft', hint: 'Tap the right handle. Then hold to pour and let go in the gold.', tier: 1, make: gPour },
    slide: { teach: { by: "kit", lines: ["The ticket names a stool down the bar.", "Drag the glass back: further back, further it goes.", "Let go. Stop it at that stool. Off the end: smash."] }, title: 'Slide It Over', hint: 'Drag the glass back to the stool number, then let go.', tier: 1, make: gSlide },
    glasses: { teach: { by: "lou", lines: ["Hold each glass up to the light.", "Clean: shelf. Spots or marks: rewash.", "Chipped or cracked: toss it. Never the shelf."] }, title: 'Up to the Light', hint: 'Clean: shelf. Spots or marks: rewash. Chipped or cracked: toss.', tier: 1, make: gGlasses },
    mix: { teach: { by: "kit", lines: ["The ticket lists the parts in order.", "Tap each bottle once for every part it asks.", "Then cap it. Recipe hidden? Tap the card to peek."] }, title: 'Build the Drink', hint: 'Tap each bottle once per part, in ticket order. Then cap it.', tier: 2, make: gMix },
    shake: { teach: { by: "kit", lines: ["Drag up and down to shake the tin.", "Frost climbs the side as it chills.", "Let go when the frost is in the gold band."] }, title: 'Shake', hint: 'Drag up and down to frost the tin. Let go in the gold band.', tier: 2, make: gShake },
    ear: { teach: { by: "etta", lines: ["They tell you a story. Listen to all of it.", "Then they ask you something about it.", "Tap the answer that shows you were listening."] }, title: 'Lend an Ear', hint: 'Listen to the story. Then answer what they ask.', tier: 2, make: gEar },
    judge: { teach: { by: "lou", lines: ["Look at each guest before the bell.", "Steady: serve. Loud: water. Swaying: a cab.", "Tap each one, then ring last call."] }, title: 'Last Call', hint: 'Tap each guest: steady = serve, loud = water, swaying = cab. Then ring.', tier: 3, make: gJudge },
    special: { teach: { by: "lou", lines: ["They ask for sweet, sour and strong. Set all three.", "Each sip tells you: more, or less.", "Fewer sips is better. Then it goes on the board."] }, title: 'The House Special', hint: 'Set sweet, sour and strong to what they ask. Fewer sips is better.', tier: 3, tall: true, make: gSpecial },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier, BAR = { tag: 'bar_counter' };
    const beer = () => ({ title: 'A round of drafts', custAt: BAR, steps: [s('take_order'), s('pour_beer', { game: 'pour' }), s('serve_drink', { game: 'slide' })] });
    const cock = () => { const c = h.pick(T3 >= 3 ? COCKTAILS : COCKTAILS.slice(0, 10)); return { title: c.name, custAt: BAR, steps: [s('take_order'), s('mix_cocktail', { name: 'Build: ' + c.name, game: 'mix', data: c }), s('shake', { game: 'shake', data: c }), s('serve_drink')] }; };
    const ear = { id: 'ear', tier: 2, every: [14, 20], first: 8, limit: 1, patience: 130, make: () => ({ title: 'A regular wants to talk', custAt: { tag: 'bar_stool', mode: 'seat', anim: 'sit' }, steps: [s('lend_an_ear', { game: 'ear' })] }) };
    const rack = (a, b) => ({ id: 'rack', every: [a, b], first: a * .6, max: 1, make: () => ({ title: 'Out of clean glasses', steps: [s('wash_glasses', { name: 'Check the Rack', game: 'glasses' })] }) });
    const polish = { id: 'polish', filler: 1, make: () => ({ title: 'Quiet bar', steps: [s('wash_glasses', { name: 'Polish Glasses' })] }) };
    return [
      { id: 'open', name: 'Setting up', share: .1, say: 'Lou: "Ice, glasses, lemons, kegs. In that order."', must: [
        { id: 'glass', make: () => ({ title: 'Check the glassware', steps: [s('wash_glasses', { name: 'Check the Glassware', game: 'glasses' })] }) },
        { id: 'lines', make: () => ({ title: 'Pull the lines', steps: [s('pour_beer', { name: 'Pull the Lines', game: 'pour', data: { test: 1 } })] }) }] },
      { id: 'build', name: 'Early doors', share: .34, say: 'Lou: "No requests before nine. I make the rules."', stream: [
        { id: 'beer', every: T3 >= 2 ? [12, 17] : [8, 12], first: 1, max: 2, patience: 105, make: beer }, { id: 'cock', tier: 2, every: [10, 14], first: 4, max: 1, patience: 110, make: cock }, ear, rack(50, 65), polish] },
      { id: 'rush', name: 'The nine o\'clock set', share: .26, say: 'Lou: "Music starts when it feels like it. Tonight, it feels like it."', stream: [
        { id: 'beer', every: T3 >= 2 ? [7, 10] : [4, 6], first: 0, max: 3, patience: 95, make: beer }, { id: 'cock', tier: 2, every: [6, 9], first: 2, max: 2, patience: 100, make: cock }, rack(34, 44)] },
      { id: 'lull', name: 'Between sets', share: .12, say: 'Kit: "Band is on a break. This is when they talk to you."', stream: [
        ear, { id: 'teal', tier: 3, every: [12, 16], first: 4, limit: 1, patience: 130, make: () => ({ title: 'Table six: "the color teal"', custAt: BAR, steps: [s('house_special', { game: 'special' }), s('serve_drink')] }) },
        { id: 'beer', every: [9, 13], first: 2, max: 2, patience: 105, make: beer }, polish] },
      { id: 'close', name: 'Last call', share: .18, say: 'Lou: "Last call. Nobody leaves a dry bar for a wet street, but they have to."', must: [
        { id: 'call', make: () => ({ title: 'Last call!', steps: [s('last_call', T3 >= 3 ? { game: 'judge' } : {}), s('serve_drink', { name: 'One Last Round', game: 'slide' })] }) },
        { id: 'rack', make: () => ({ title: 'The last rack', steps: [s('wash_glasses', { name: 'The Last Rack', game: 'glasses' })] }) }], stream: [polish] }];
  },
  goals: [
    { id: 'nowait', text: 'Nobody gives up waiting', bonus: 3, test: s => s.missed === 0 && s.tasks > 0 },
    { id: 'heads', text: 'Every round poured 2 stars or better', bonus: 3, test: s => s.count('pour') > 1 && s.min('pour') >= .55 },
    { id: 'bar', text: 'No glass off the end of the bar', bonus: 3, test: s => s.count('slide') > 1 && s.min('slide') >= .6 },
    { id: 'light', text: 'Spotless: glass checks average 3 stars', bonus: 4, test: s => s.count('glasses') > 0 && s.avg('glasses') >= .85 },
    { id: 'book', text: 'Set up and close by the book', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'letter', tier: 2, text: 'Recipes to the letter', bonus: 4, test: s => s.count('mix') > 0 && s.min('mix') >= .8 },
    { id: 'frost', tier: 2, text: 'Every shake lands in the frost', bonus: 3, test: s => s.count('shake') > 0 && s.min('shake') >= .8 },
    { id: 'ear', tier: 2, text: 'Listen fast: remember every word', bonus: 4, test: s => s.count('ear') > 0 && s.min('ear') >= .95 },
    { id: 'room', tier: 3, text: 'Nobody over-served at last call', bonus: 5, test: s => s.best('judge') >= .85 },
    { id: 'teal', tier: 3, text: 'A house special in two sips', bonus: 5, test: s => s.best('special') >= .95 }],
};
export const order = 128;
export function init(G) { G.jobGames.register(SPEC); }
