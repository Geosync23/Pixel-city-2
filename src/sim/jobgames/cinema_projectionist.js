// cinema_projectionist.js — the CINEMA PROJECTIONIST as its own little game (docs/JOBS_OVERHAUL.md; data: story/newjobs/_cinema_projectionist.js). Worker C, new job.
//
// DESIGN. The fantasy: the booth of the Orpheum, up the little stairs. Real film through a machine older than you are, and a house full of people who must never
// once think about you. In focus, in frame, on time. Core loop: thread the projector (pull the film from the feed reel over and under each roller on the side
// the threading card shows, through the gate, to the take-up), frame the picture (drag the frame line off the screen, then bring the masking in to the edge of
// the picture) and the start of the show (the countdown leader runs: lights down and curtain open, each following its mark, on the count). Over a shift the
// afternoon is making up the print, the matinee is the build-up, the gap between shows is bench work and the evening show is the rush. Tier 2
// (Projectionist) adds the changeover (two cue dots in the corner of the picture: motor on the first, over on the second, and Mr. Penn is listening) and the
// splice (cut on the frame line, butt the ends, tape it). Tier 3 (Senior projectionist) is responsibility: the week's programme (which can goes in which
// slot, and why the new one cannot play before it arrives) and the sound, set by eye from the back row; and the set piece: premiere night, the whole
// start of a show in one go, threaded, dimmed and changed over without a seam.
import { K } from '../_jobkit.js';
import { rounds, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const LAY = [[[40, 34], [64, 62], [88, 34], [112, 62], [136, 34]], [[38, 60], [62, 34], [90, 58], [116, 32], [140, 58]], [[40, 30], [66, 46], [90, 68], [114, 46], [138, 30]]];
const FILMS = ['HARBOR LIGHTS', 'MOBY DUCK', 'THE LONG TIDE', 'TWO FOR A FERRY', 'GULL POINT', 'THE LAMP CAT', 'FOG ON DOCK ST.', 'THE GLOVE', 'THE NIGHT TRAM', 'MAPLE AND SALT'];
const SCENE = [['#7ab8e8', '#2a7ab0', '#f2c230'], ['#f2a070', '#7a4a6a', '#fff4dc'], ['#3b4a7a', '#14142c', '#e8e4d8'], ['#a8dcf0', '#3fae5a', '#e05a3a']];
const SLOTS = [['FRI NIGHT', 'THE NEW ONE EVERYBODY WANTS'], ['SAT MATINEE', 'FOR CHILDREN: RATED G'], ['SUN CLASSIC', 'THE OLDEST PRINT WE HAVE'], ['TUE 2-FOR-1', 'MUST BE IN THE BUILDING NOW']];
function picture(g, x, y, w, h, sc, t) { R(g, x, y, w, h, sc[0]); R(g, x, y + h * .6, w, h * .4, sc[1]); K.disc(g, x + w * .75, y + h * .28, Math.max(2, h / 8), sc[2]); const bx = x + ((t * 9) % (w - 14)); R(g, bx, y + h * .58, 14, 3, INK); R(g, bx + 5, y + h * .58 - 5, 4, 5, '#fff'); }

/* ---------- 1. thread the projector ---------- */
function thread(E, ctx) {
  const lv = ctx.level, FEED = [14, 30], TAKE = [166, 80], RR = 7;
  E.cap(lv >= 3 ? 'The gold marks fade. Remember which side of each roller the film goes, then drag it through to the take-up reel.' : 'Drag the film from the feed reel past each roller on its gold side, and on to the take-up reel.');
  return rounds(E, { n: 2, time: 16, by: 96,
    make(i) { const rs = K.pick(LAY).map(p => ({ x: p[0], y: p[1], s: Math.random() < .5 ? -1 : 1 })); if (i) { rs.forEach(q => { q.x = 180 - q.x; }); rs.sort((a, b) => a.x - b.x); } return { rs, at: 0, pt: null, err: 0, bz: 0 }; },
    gate: (q, s) => [q.x, q.y + s * (RR + 4)],
    update(r, dt) { r.bz = Math.max(0, r.bz - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#2a2733'); box(g, 4, 10, 172, 96, '#3a3a50'); K.disc(g, FEED[0], FEED[1], 11, '#16162a'); K.disc(g, FEED[0], FEED[1], 3, '#8a8f99'); T(g, 'FEED', FEED[0], FEED[1] + 14, '#8a8f99', { align: 'c' }); K.disc(g, TAKE[0], TAKE[1], 11, '#16162a'); K.disc(g, TAKE[0], TAKE[1], 3, '#8a8f99'); T(g, 'TAKE-UP', TAKE[0] - 4, TAKE[1] - 20, '#8a8f99', { align: 'c' });
      box(g, 84, 76, 14, 22, '#5b5566'); T(g, 'GATE', 91, 100, '#8a8f99', { align: 'c' }); const hint = lv < 3 || S.age < 2.6 || S.fb > 0;
      r.rs.forEach((q, k) => { K.disc(g, q.x, q.y, RR, k < r.at ? '#7ad08a' : '#8a8f99'); K.disc(g, q.x, q.y, 2, INK); if (hint && k >= r.at) { const p = this.gate(q, q.s); K.disc(g, p[0], p[1], 2, GOLD); } T(g, k + 1, q.x - 1, q.y - q.s * 16 - 2, '#6a6a80'); });
      const P = [FEED].concat(r.rs.slice(0, r.at).map(q => this.gate(q, q.s))); if (r.pt) P.push(r.pt); for (let k = 1; k < P.length; k++) K.line(g, P[k - 1][0], P[k - 1][1], P[k][0], P[k][1], r.bz > 0 ? BAD : '#c8a868', 2);
      if (r.bz > 0) T(g, 'WRONG SIDE', 90, 14, BAD, { align: 'c', bg: PAPER });
    },
    track(r, x, y, S) {
      r.pt = [x, y]; if (r.at >= r.rs.length) { if (Math.hypot(x - TAKE[0], y - TAKE[1]) < 13) { r.pt = null; S.spark(x, y, true); S.end(Math.max(.3, 1 - .25 * r.err), r.err ? 'THREADED, SECOND TRY' : K.pick(['THREADED. LEAVE A LOOP.', 'OVER, UNDER, THROUGH', 'MOE: "HM." THE GOOD ONE.'])); } return; }
      const q = r.rs[r.at], a = this.gate(q, q.s), b = this.gate(q, -q.s); if (Math.hypot(x - a[0], y - a[1]) < 7) { r.at++; S.spark(a[0], a[1], true); } else if (r.bz <= 0 && Math.hypot(x - b[0], y - b[1]) < 5) { r.err++; r.bz = .7; S.spark(x, y, false); }
    },
    down(r, x, y, S) { r.on = true; this.track(r, x, y, S); },
    move(r, x, y, S) { if (r.on) this.track(r, x, y, S); },
    up(r) { r.on = false; r.pt = null; },
    want(r) { if (r.on) return { ready: false }; const from = r.at ? this.gate(r.rs[r.at - 1], r.rs[r.at - 1].s) : FEED, via = r.rs.slice(r.at).map(q => this.gate(q, q.s)); return { type: 'drag', x: from[0], y: from[1], tx: TAKE[0], ty: TAKE[1], via, ready: true }; },
  });
}

/* ---------- 2. frame the picture, set the masking ---------- */
function frame(E, ctx) {
  const SX = 90, SY = 44, PH = 48, GO = [116, 88, 60, 18], tol = K.lerp(2.5, 1.5, E.d);
  E.cap('Drag up or down until the black frame line is off the screen. Drag sideways to bring the curtains to the edge of the picture.');
  return rounds(E, { n: 2, time: 14, by: 8,
    make(i) { const pw = K.pick([44, 62]); let mask; do { mask = K.irnd(36, 70); } while (Math.abs(mask - pw) < 8); return { pw, mask, oy: K.irnd(10, 20) * (Math.random() < .5 ? -1 : 1), d: null, sc: SCENE[(i + K.irnd(0, 3)) % 4] }; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#1a1420'); R(g, 14, SY - PH / 2, 152, PH, '#0a0a12'); g.save(); g.beginPath(); g.rect(SX - r.pw, SY - PH / 2, r.pw * 2, PH); g.clip(); for (let k = -1; k <= 1; k++) { const y = SY - PH / 2 + r.oy + k * (PH + 4); picture(g, SX - r.pw, y, r.pw * 2, PH, r.sc, S.age); R(g, SX - r.pw, y + PH, r.pw * 2, 4, '#000'); } g.restore();
      R(g, 14, SY - PH / 2, SX - r.mask - 14, PH, '#8a2a3a'); R(g, SX + r.mask, SY - PH / 2, 166 - SX - r.mask, PH, '#8a2a3a'); for (let x = 16; x < SX - r.mask; x += 6) R(g, x, SY - PH / 2, 1, PH, '#6a1a2a'); for (let x = SX + r.mask + 2; x < 166; x += 6) R(g, x, SY - PH / 2, 1, PH, '#6a1a2a');
      if (r.mask < r.pw) { g.globalAlpha = .3; R(g, SX - r.pw, SY - PH / 2, r.pw - r.mask, PH, r.sc[0]); R(g, SX + r.mask, SY - PH / 2, r.pw - r.mask, PH, r.sc[0]); g.globalAlpha = 1; }
      T(g, Math.abs(r.oy) <= tol ? 'IN FRAME' : 'FRAME LINE ON SCREEN', 8, 76, Math.abs(r.oy) <= tol ? '#7ae08a' : '#ff8a7a'); T(g, Math.abs(r.mask - r.pw) <= tol ? 'MASKING SET' : r.mask > r.pw ? 'BARE SCREEN AT THE SIDES' : 'PICTURE ON THE CURTAINS', 8, 84, Math.abs(r.mask - r.pw) <= tol ? '#7ae08a' : '#ff8a7a'); K.btn(g, GO, 'THERE', { col: '#ffd84a' });
    },
    down(r, x, y, S) { if (K.hit(GO, x, y, 2)) { const a = Math.abs(r.oy) <= tol, b = Math.abs(r.mask - r.pw) <= tol, q = a && b ? 1 : a || b ? .5 : .1; S.spark(90, 44, q >= 1); S.end(q, q >= 1 ? K.pick(['IN FRAME. NOBODY TURNED ROUND.', 'ROW F APPROVES', 'CLEAN EDGES']) : !a ? 'ROW F CAN SEE THE FRAME LINE' : 'THE MASKING IS OFF'); return; } if (y < 72) r.d = { x, y, oy: r.oy, m: null }; },
    move(r, x, y) { const d = r.d; if (!d) return; if (!d.m && Math.hypot(x - d.x, y - d.y) > 3) d.m = Math.abs(x - d.x) > Math.abs(y - d.y) ? 'mask' : 'frame'; if (d.m === 'mask') r.mask = K.clamp(Math.abs(x - SX), 30, 74); else if (d.m === 'frame') { let o = d.oy + (y - d.y); const P = PH + 4; o = ((o + P / 2) % P + P) % P - P / 2; r.oy = o; } },
    up(r) { r.d = null; },
    want(r) { if (r.d) return { ready: false }; if (Math.abs(r.oy) > .8) return { type: 'drag', x: 60, y: 44, tx: 60, ty: K.clamp(44 - r.oy, 12, 70), ready: true }; if (Math.abs(r.mask - r.pw) > .8) return { type: 'drag', x: SX + r.mask, y: 44, tx: SX + r.pw, ty: 44, ready: true }; return { type: 'tap', x: GO[0] + 30, y: GO[1] + 9, ready: true }; },
  });
}

/* ---------- 3. lights and curtain, on the count ---------- */
function house(E, ctx) {
  const step = K.lerp(1.5, 1.05, E.d), LEN = 9 * step, LX = 150, CX = 168, Y0 = 22, Y1 = 92, up = !!(ctx.data && ctx.data.up);
  E.cap(up ? 'The film is over. Follow the marks: curtain closed first, then the house lights up.' : 'The leader counts down. Keep each slider on its gold mark: lights down from 6 to 3, curtain open from 3 to 1.');
  const ideal = a => { const c = 8 - a / step, li = K.clamp((6 - c) / 3), cu = K.clamp((3 - c) / 2); return up ? [cu, 1 - li] : [1 - li, cu]; };
  return rounds(E, { n: 1, time: LEN + 1.5, steady: true, by: 30, pause: 1.3,
    make() { const s = ideal(0); return { v: [s[0], s[1]], d: -1, err: 0, n: 0 }; },
    update(r, dt, S) { const id = ideal(S.age); if (S.age > step * 1.5 && S.age < LEN) { r.err += (Math.abs(r.v[0] - id[0]) + Math.abs(r.v[1] - id[1])) * dt; r.n += dt; } if (S.age >= LEN) { const q = S.touched ? K.clamp(1.15 - r.err / Math.max(.1, r.n) * 2.2) : 0; S.end(q, q >= .85 ? K.pick(['ON THE COUNT. THE HOUSE SETTLES.', 'SMOOTH AS A CURTAIN SHOULD BE', 'NOBODY NOTICED. PERFECT.']) : q >= .5 ? 'A LITTLE BEHIND THE COUNT' : 'THE FILM STARTED ON A CLOSED CURTAIN'); } },
    draw(g, r, S) {
      const c = Math.max(0, Math.ceil(8 - S.age / step)), id = ideal(S.age), li = r.v[0], cu = r.v[1]; R(g, 0, 8, 180, 102, '#1a1420'); R(g, 6, 14, 132, 66, '#e8e4d8'); K.ring(g, 72, 47, 22, INK, 2); R(g, 72, 16, 1, 62, '#8a8f99'); R(g, 8, 47, 128, 1, '#8a8f99'); T(g, c, 66, 39, INK, { s: 3 });
      const w = Math.round(66 * (1 - cu)); R(g, 6, 14, w, 66, '#8a2a3a'); R(g, 138 - w, 14, w, 66, '#8a2a3a'); for (let x = 8; x < w; x += 6) { R(g, x, 14, 1, 66, '#6a1a2a'); R(g, 138 - x, 14, 1, 66, '#6a1a2a'); } R(g, 4, 80, 136, 6, '#5a3a22');
      g.globalAlpha = (1 - li) * .6; R(g, 0, 8, 142, 102, '#000'); g.globalAlpha = 1; for (let k = 0; k < 5; k++) { K.disc(g, 16 + k * 26, 98, 5, '#2a2030'); if (li > .3) R(g, 14 + k * 26, 90, 4, 3, '#f2c230'); }
      [[LX, 'LIGHTS', 0], [CX, 'CURTAIN', 1]].forEach(s => { R(g, s[0] - 2, Y0, 4, Y1 - Y0, '#5b5566'); const iy = K.lerp(Y1, Y0, id[s[2]]), vy = K.lerp(Y1, Y0, r.v[s[2]]); R(g, s[0] - 8, iy - 1, 16, 2, GOLD); box(g, s[0] - 7, vy - 5, 14, 10, Math.abs(r.v[s[2]] - id[s[2]]) < .12 ? '#bfe8b0' : '#fff'); T(g, s[1], s[0] + 9, s[2] ? 100 : 12, '#cfd6ff', { align: 'r' }); });
    },
    set(r, x, y) { if (r.d < 0) return; r.v[r.d] = K.clamp((Y1 - y) / (Y1 - Y0)); },
    down(r, x, y) { r.d = x > 159 ? 1 : x > 140 ? 0 : -1; this.set(r, x, y); },
    move(r, x, y) { this.set(r, x, y); },
    up(r) { r.d = -1; },
    want(r, S) { if (r.d >= 0 || S.age >= LEN) return { ready: false }; const id = ideal(S.age + .12), k = Math.abs(r.v[0] - id[0]) > Math.abs(r.v[1] - id[1]) ? 0 : 1; if (Math.abs(r.v[k] - id[k]) < .05) return { ready: false }; const x = k ? CX : LX; return { type: 'drag', x, y: K.lerp(Y1, Y0, r.v[k]), tx: x, ty: K.lerp(Y1, Y0, id[k]), ready: true }; },
  });
}

/* ---------- 4. the changeover: two dots (tier 2) ---------- */
function changeover(E, ctx) {
  const lv = ctx.level, MOT = [8, 88, 78, 18], OVR = [94, 88, 78, 18], gap = K.lerp(2.8, 2, E.d);
  E.cap('Watch the top right corner of the picture. First white dot: Motor. Second dot: Over. Not before.');
  return rounds(E, { n: 2, time: 13, steady: true, by: 8,
    make(i) { const t1 = K.rnd(2.2, 5), fl = []; if (lv >= 3) for (let k = 0; k < 4; k++) fl.push([K.rnd(.8, t1 + gap), K.irnd(30, 110), K.irnd(22, 64)]); return { t1, t2: t1 + gap, mot: -1, ovr: -1, fl, sc: SCENE[(i + 1) % 4], sc2: SCENE[(i + 2) % 4] }; },
    q: d => (d < 0 ? 0 : d <= .5 ? 1 : d <= 1 ? .6 : .2),
    finish(r, S) { const a = this.q(r.mot - r.t1), b = this.q(r.ovr - r.t2), q = (a + b) / 2; S.end(q, q >= .9 ? K.pick(['A CLEAN CHANGEOVER. A MINT.', 'NOT A FRAME LOST', 'MR. PENN HEARD NOTHING']) : b <= .2 ? 'A FLASH OF WHITE SCREEN' : 'A TOUCH LATE. ROW F NOTICED.'); },
    update(r, dt, S) { if (r.ovr < 0 && S.age > r.t2 + 2) { r.ovr = 99; this.finish(r, S); } },
    draw(g, r, S) {
      const a = S.age, over = r.ovr >= 0 && r.ovr < 90; R(g, 0, 8, 180, 102, '#1a1420'); if (!over && a > r.t2 + 1.2) R(g, 20, 14, 140, 66, '#fff'); else picture(g, 20, 14, 140, 66, over ? r.sc2 : r.sc, a);
      r.fl.forEach(f => { if (a > f[0] && a < f[0] + .12) R(g, f[1], f[2], 2, 5, '#fff'); }); [r.t1, r.t2].forEach(t => { if (a >= t && a < t + .3) { K.disc(g, 150, 22, 4, '#fff'); K.ring(g, 150, 22, 4, INK, 1); } });
      T(g, over ? 'PROJECTOR 2' : 'PROJECTOR 1', 22, 16, '#fff', { bg: '#000' }); K.btn(g, MOT, r.mot >= 0 ? 'MOTOR RUNNING' : 'MOTOR', { on: r.mot >= 0, col: '#fff4dc' }); K.btn(g, OVR, 'OVER', { col: '#ffd84a', dim: r.mot < 0 });
    },
    down(r, x, y, S) {
      if (K.hit(MOT, x, y, 2) && r.mot < 0) { r.mot = S.age; S.spark(x, y, S.age >= r.t1); if (S.age < r.t1) { r.mot = -1; r.early = true; } return; }
      if (K.hit(OVR, x, y, 2) && r.mot >= 0 && r.ovr < 0) { r.ovr = S.age; S.spark(x, y, S.age >= r.t2); this.finish(r, S); }
    },
    want(r, S) { if (r.mot < 0) return { type: 'tap', x: MOT[0] + 39, y: MOT[1] + 9, ready: S.age >= r.t1 }; return { type: 'tap', x: OVR[0] + 39, y: OVR[1] + 9, ready: S.age >= r.t2 }; },
  });
}

/* ---------- 5. the splice: cut on the frame line (tier 2) ---------- */
function splice(E, ctx) {
  const FW = 20, Y = 40, TAPE = [118, 86, 58, 18], tol = K.lerp(2.2, 1.4, E.d);
  E.cap('Tap the frame line just before the tear to cut there. Drag the other end up to it. Then tape it.');
  return rounds(E, { n: 2, time: 16, by: 8,
    make() { const k = K.irnd(2, 3), tear = 12 + k * FW + K.irnd(6, 14); return { cutAt: 12 + k * FW, tear, cut: -1, rx: K.irnd(118, 132), d: null, lost: 0 }; },
    strip(g, x0, x1, ph) { R(g, x0, Y, x1 - x0, 30, '#2a2030'); for (let x = x0; x < x1; x++) { const m = ((x - ph) % FW + FW) % FW; if (m === 0) R(g, x, Y + 5, 1, 20, '#000'); else if (m > 1 && m < FW - 1) R(g, x, Y + 5, 1, 20, m % 7 < 4 ? '#7ab8e8' : '#5a98c8'); if (m % 5 === 2) { R(g, x, Y + 1, 2, 2, '#e8e4d8'); R(g, x, Y + 27, 2, 2, '#e8e4d8'); } } },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#8a6242'); box(g, 4, 26, 172, 56, '#c8d0d8'); T(g, 'THE BENCH', 8, 14, '#fff4dc'); const end = r.cut >= 0 ? r.cut : r.tear; this.strip(g, 6, end, 12);
      if (r.cut < 0) { for (let y = Y; y < Y + 30; y += 3) R(g, end + (y % 2 ? 2 : -1), y, 3, 3, '#c8d0d8'); for (let x = 12; x < r.tear; x += FW) { R(g, x - 1, Y - 5, 3, 4, GOLD); } } else R(g, r.cut, Y - 3, 1, 36, '#fff');
      this.strip(g, r.rx, 174, r.rx); if (r.d) { R(g, r.rx, Y - 3, 1, 36, GOLD); } if (S.fb > 0 && S.ok) { g.globalAlpha = .6; R(g, r.cut - 8, Y - 1, 16, 32, '#fffbe0'); g.globalAlpha = 1; }
      T(g, r.cut < 0 ? '1. CUT ON A FRAME LINE' : Math.abs(r.rx - r.cut) > tol ? '2. BUTT THE ENDS TOGETHER' : '3. TAPE IT', 8, 92, '#fff4dc'); K.btn(g, TAPE, 'TAPE', { col: '#ffd84a', dim: r.cut < 0 });
    },
    down(r, x, y, S) {
      if (K.hit(TAPE, x, y, 2)) { if (r.cut < 0) return; const d = Math.abs(r.rx - r.cut), q = (d <= tol ? 1 : d <= tol * 2.2 ? .65 : .2) * (r.lost ? .8 : 1); S.spark(r.cut, 54, q >= .8); S.end(q, d > tol * 2.2 ? 'THE ENDS DO NOT MEET' : r.lost ? 'GOOD SPLICE. YOU CUT A FRAME TOO MANY.' : q >= 1 ? K.pick(['IT WILL RUN THROUGH THE GATE', 'ON THE LINE. MOE NODS.', 'YOU WILL NEVER SEE IT']) : 'IT WILL JUMP A LITTLE'); return; }
      if (r.cut < 0) { if (y < 30 || y > 78) return; const k = Math.round((x - 12) / FW), lx = 12 + k * FW; if (Math.abs(x - lx) > 7 || lx >= r.tear || lx < 12) return; r.cut = lx; r.lost = lx < r.cutAt ? 1 : 0; S.spark(lx, 54, !r.lost); return; }
      if (x > r.rx - 6 && y > 30 && y < 78) r.d = [x - r.rx];
    },
    move(r, x) { if (r.d) r.rx = K.clamp(x - r.d[0], r.cut - 6, 150); },
    up(r) { r.d = null; },
    want(r) { if (r.cut < 0) return { type: 'tap', x: r.cutAt, y: 54, ready: true }; if (r.d) return { ready: false }; if (Math.abs(r.rx - r.cut) > .7) return { type: 'drag', x: r.rx + 20, y: 54, tx: r.cut + 20, ty: 54, ready: true }; return { type: 'tap', x: TAPE[0] + 29, y: TAPE[1] + 9, ready: true }; },
  });
}

/* ---------- 6. the sound, from the back row (tier 3) ---------- */
function sync(E, ctx) {
  const ER = [8, 88, 50, 18], LA = [62, 88, 50, 18], LOCK = [122, 88, 54, 18], per = 1.6;
  E.cap('The clapper shuts, then the pop arrives. Nudge the sound earlier or later until both marks land together. Then lock it.');
  return rounds(E, { n: 2, time: 16, by: 8,
    make() { let off; do { off = K.irnd(-4, 4); } while (!off); return { off, n: 0 }; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#1a1420'); const ph = (S.age % per) / per, shut = ph < .12; box(g, 14, 14, 70, 50, '#e8e4d8'); R(g, 24, 34, 50, 24, INK); for (let k = 0; k < 5; k++) R(g, 26 + k * 10, 36, 5, 4, '#fff'); g.save(); g.translate(24, 34); g.rotate(shut ? 0 : -.5); R(g, 0, -7, 50, 6, INK); g.restore(); if (shut) T(g, 'CLAP', 49, 18, BAD, { align: 'c' });
      const pp = (((S.age - r.off * .09) % per) + per) % per / per, pop = pp < .12; box(g, 110, 22, 40, 34, '#5b5566'); K.disc(g, 130, 39, pop ? 13 : 10, INK); K.disc(g, 130, 39, pop ? 9 : 6, pop ? GOLD : '#8a8f99'); if (pop) T(g, 'POP', 130, 14, GOLD, { align: 'c' });
      box(g, 8, 68, 164, 14, '#0a0a12'); R(g, 90, 68, 1, 14, '#5a6498'); for (let k = -1; k <= 1; k++) { const x = 90 - (ph + k) * 100; if (x > 10 && x < 170) R(g, x, 69, 2, 6, '#fff'); const x2 = 90 - (pp + k) * 100; if (x2 > 10 && x2 < 170) R(g, x2, 75, 2, 6, GOLD); }
      K.btn(g, ER, 'EARLIER'); K.btn(g, LA, 'LATER'); K.btn(g, LOCK, 'LOCK IT', { col: '#ffd84a' });
    },
    down(r, x, y, S) {
      if (K.hit(ER, x, y, 1)) { r.off = Math.max(-6, r.off - 1); r.n++; } else if (K.hit(LA, x, y, 1)) { r.off = Math.min(6, r.off + 1); r.n++; }
      else if (K.hit(LOCK, x, y, 1)) { const d = Math.abs(r.off); S.spark(x, y, d === 0); S.end(d === 0 ? 1 : d === 1 ? .6 : .1, d === 0 ? K.pick(['LIPS AND WORDS TOGETHER', 'IN SYNC FROM ROW F', 'LOCKED']) : 'STILL ' + d + (d > 1 ? ' FRAMES' : ' FRAME') + ' OUT'); }
    },
    want(r) { const b = r.off > 0 ? ER : r.off < 0 ? LA : LOCK; return { type: 'tap', x: b[0] + 25, y: b[1] + 9, ready: true }; },
  });
}

/* ---------- 7. the week's programme (tier 3, a responsibility game) ---------- */
function week(E, ctx) {
  const hard = ctx.level >= 4, DONE = [116, 8, 60, 15], SL = k => [4, 26 + k * 31, 84, 29], CY = k => 26 + k * (hard ? 25 : 31), CH = hard ? 23 : 29, nm = K.sample(FILMS, 5);
  E.cap('Drag each film can onto the night it suits. Read the cans: rating, age of the print, and when it arrives.');
  return rounds(E, { n: 1, time: 46, by: 146, pause: 1.4,
    make() {
      const C = [{ a: 'NEW. RATED 15.', b: 'ARRIVES THU.', s: 0 }, { a: 'NEW. RATED G.', b: 'IN THE BUILDING', s: 1 }, { a: '1931 PRINT. PG.', b: 'IN THE BUILDING', s: 2 }, { a: 'LAST YEAR. PG.', b: 'IN THE BUILDING', s: 3 }]; if (hard) C.push({ a: 'NEW. RATED G.', b: 'ARRIVES SUN.', s: -1 });
      const sh = K.shuffle(C); sh.forEach((c, k) => { c.n = nm[k]; }); return { C: sh, slot: [-1, -1, -1, -1], sol: [0, 1, 2, 3].map(s => sh.findIndex(c => c.s === s)), drag: null };
    },
    can(g, c, x, y, dim) { box(g, x, y, 82, CH, dim ? '#d0d0d0' : '#e8e4d8'); K.disc(g, x + 9, y + CH / 2, 6, '#8a8f99'); K.disc(g, x + 9, y + CH / 2, 2, INK); T(g, c.n.slice(0, 15), x + 18, y + 2, dim ? '#8a8a8a' : INK); T(g, c.a, x + 18, y + (hard ? 9 : 10), '#7a4a2b'); T(g, c.b, x + 18, y + (hard ? 16 : 18), /ARRIVES/.test(c.b) ? '#b8452f' : '#3a7a34'); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#2a2030'); T(g, 'THIS WEEK', 6, 13, '#f2c230'); K.btn(g, DONE, 'POST IT', { col: r.slot.every(v => v >= 0) ? '#ffd84a' : '#fff' });
      SLOTS.forEach((s, k) => { const b = SL(k), c = r.slot[k]; box(g, b[0], b[1], b[2], b[3], c >= 0 ? '#fff4c8' : '#3a3048', S.fb > 0 ? (c === r.sol[k] ? GOOD : BAD) : '#8a2a3a'); T(g, s[0], b[0] + 3, b[1] + 3, c >= 0 ? '#b8452f' : '#f2c230'); if (c >= 0) T(g, r.C[c].n.slice(0, 19), b[0] + 3, b[1] + 13, INK); else K.wrap(s[1], 19).slice(0, 2).forEach((l, q) => T(g, l, b[0] + 3, b[1] + 11 + q * 7, '#b8a8c8')); });
      r.C.forEach((c, k) => { if (r.drag && r.drag.k === k) return; this.can(g, c, 94, CY(k), r.slot.includes(k)); }); if (r.drag) this.can(g, r.C[r.drag.k], r.drag.x - 41, r.drag.y - 12, false);
    },
    down(r, x, y, S) {
      if (K.hit(DONE, x, y, 2)) { if (r.slot.some(v => v < 0)) return; const n = r.slot.filter((c, k) => c === r.sol[k]).length; S.spark(46, 60, n === 4); S.end(n / 4, n === 4 ? K.pick(['A WEEK THE TOWN WILL COME TO', 'MOE CHALKS IT ON THE BOARD', 'EVERY CAN ON ITS NIGHT']) : (4 - n) + ' ON THE WRONG NIGHT. SEE THE RED.'); return; }
      if (x >= 92) { const k = r.C.findIndex((c, i) => y >= CY(i) && y < CY(i) + CH); if (k >= 0) r.drag = { k, x, y }; return; } const s = [0, 1, 2, 3].find(i => K.hit(SL(i), x, y)); if (s !== undefined && r.slot[s] >= 0) { r.drag = { k: r.slot[s], x, y }; r.slot[s] = -1; }
    },
    move(r, x, y) { if (r.drag) { r.drag.x = x; r.drag.y = y; } },
    up(r, x, y, S) { const d = r.drag; r.drag = null; if (!d) return; const s = [0, 1, 2, 3].find(i => K.hit(SL(i), x, y, 2)); if (s === undefined) return; const o = r.slot.indexOf(d.k); if (o >= 0) r.slot[o] = -1; r.slot[s] = d.k; S.spark(x, y, d.k === r.sol[s]); },
    want(r) { if (r.drag) return { ready: false }; const s = [0, 1, 2, 3].find(q => r.slot[q] !== r.sol[q]); if (s === undefined) return { type: 'tap', x: DONE[0] + 30, y: DONE[1] + 7, ready: true }; const b = SL(s); return { type: 'drag', x: 135, y: CY(r.sol[s]) + CH / 2, tx: b[0] + 42, ty: b[1] + 14, ready: true }; },
  });
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'cinema_projectionist',
  tiers: [
    { name: 'Booth trainee', does: 'Thread the projector, frame the picture, bring the lights down and the curtain open',
      tease: [{ who: 'moe', text: 'The changeover is not for trainees. Two dots. One day I shall let you take one.' }, { who: 'penn', text: 'I listen for the changeovers. When it is you up there, I shall know. I always know.' },
        { who: 'lottie', text: 'When a print breaks, a projectionist mends it. On the frame line. Moe does it with his eyes shut.' }, { who: 'moe', text: 'Watch the top right corner of the picture tonight. You will see two dots. Tell nobody.' }] },
    { name: 'Projectionist', does: 'Make the changeover on the cue dots, splice a broken print',
      tease: [{ who: 'moe', text: 'A senior chooses what plays. Choose something the town does not know it wants yet.' }, { who: 'lottie', text: 'Premiere night is one person in the booth doing everything. Guess who Moe has in mind.' },
        { who: 'penn', text: 'The sound meets itself in row F. A senior projectionist sets it from there, by eye.' }, { who: 'moe', text: 'The week\'s programme is five cans and four nights. It is harder than it sounds.' }] },
    { name: 'Senior projectionist', does: 'Programme the week, set the sound, run premiere night alone' },
  ],
  tasks: [
    { id: 'splice_film', name: 'Splice the Print', station: 'proj_booth', minutes: 6, anim: 'work', bonus: 1.5, tier: 2 },
    { id: 'set_sound', name: 'Set the Sound', station: 'proj_sound', minutes: 5, anim: 'work', bonus: 1.5, tier: 3 },
    { id: 'week_programme', name: 'Programme the Week', station: 'proj_doors', minutes: 8, anim: 'work', bonus: 2.5, tier: 3 },
    { id: 'premiere', name: 'Premiere Night', station: 'proj_booth', minutes: 15, anim: 'work', bonus: 4, tier: 3 },
  ],
  games: {
    thread: { title: 'Thread the Projector', hint: 'Drag the film past each roller, gold side.', tier: 1, make: thread },
    frame: { title: 'Frame the Picture', hint: 'Frame line off. Curtains to the edge.', tier: 1, make: frame },
    house: { title: 'Lights and Curtain', hint: 'Keep both sliders on their gold marks.', tier: 1, make: house },
    changeover: { title: 'The Changeover', hint: 'First dot: Motor. Second dot: Over.', tier: 2, make: changeover },
    splice: { title: 'The Splice', hint: 'Cut on the line. Butt the ends. Tape.', tier: 2, make: splice },
    sync: { title: 'The Sound', hint: 'Nudge until clap and pop land together.', tier: 3, make: sync },
    week: { title: 'The Week\'s Programme', hint: 'Drag each can to its night.', tier: 3, tall: true, make: week },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const thr = title => ({ title, steps: [s('thread_film', { game: 'thread' })] }), frm = title => ({ title, steps: [s('frame_picture', { game: 'frame' })] }), hou = (title, up) => ({ title, steps: [s('house_lights', up ? { game: 'house', data: { up: 1 }, name: 'Curtain In, Lights Up', hint: 'Follow the marks: curtain, then lights.' } : { game: 'house' })] });
    const sweep = { id: 'sweep', filler: 1, make: () => ({ title: 'Walk the house', steps: [s('sweep_house', { any: 1 })] }) }, doors = { id: 'doors', filler: 1, make: () => ({ title: 'Half past: the doors', steps: [s('open_doors')] }) };
    const prem = async ctx => { const q = []; for (const id of ['thread', 'house', 'changeover']) { const v = await ctx.play(id, { plus: 1 }); if (v === null || v === undefined) return q.length ? q.reduce((a, b) => a + b, 0) / q.length : null; q.push(v); } return q.reduce((a, b) => a + b, 0) / q.length; };
    return [
      { id: 'open', name: 'Making up the print', share: .15, say: 'Moe: "Mind your head. Everybody hits it once."',
        must: [{ id: 'thread', make: () => thr('Thread her for the matinee') }, { id: 'frame', make: () => frm('A test reel on the screen') }] },
      { id: 'matinee', name: 'The matinee', share: .22, say: 'Lottie: "Half past. I am opening the doors. Are we threaded? Say yes."',
        must: [{ id: 'start', par: true, make: () => hou('The matinee: lights and curtain') }],
        stream: [{ id: 'torch', every: [36, 46], first: 20, make: () => frm('Lottie flashes her torch twice') }, { id: 'over', tier: 2, every: [34, 44], first: 14, make: () => ({ title: 'The reel is running out', steps: [s('changeover', { game: 'changeover' })] }) }, doors, sweep] },
      { id: 'lull', name: 'Between shows', share: .2, say: 'Moe: "Gloves. Always gloves. A thumbprint is forever at that size."',
        must: [t >= 2 ? { id: 'splice', par: true, make: () => ({ title: 'A break in reel two', steps: [s('splice_film', { game: 'splice' })] }) } : { id: 'thread', par: true, make: () => thr('Thread the evening feature') },
          { id: 'week', tier: 3, par: true, make: () => ({ title: 'Next week\'s programme', steps: [s('week_programme', { game: 'week' })] }) }, { id: 'sound', tier: 3, par: true, make: () => ({ title: 'The sound, from row F', steps: [s('set_sound', { any: 1, game: 'sync' })] }) }],
        stream: [sweep, t < 3 && { id: 'snd', filler: 1, make: () => ({ title: 'Listen from the back row', steps: [s('sound_check', { any: 1 })] }) }].filter(Boolean) },
      { id: 'rush', name: 'The evening show', share: .28, say: 'Moe: "In focus. In frame. On time."',
        must: [t >= 3 ? { id: 'premiere', par: true, make: () => ({ title: 'Premiere night: you are alone in the booth', steps: [s('premiere', { run: prem, as: 'premiere' })] }) } : { id: 'start', par: true, make: () => hou('The evening show: lights and curtain') }],
        stream: [{ id: 'torch', every: [28, 36], first: 16, make: () => frm('The picture has slipped') }, { id: 'over', tier: 2, every: [22, 30], first: 8, max: 1, make: () => ({ title: 'Changeover: Mr. Penn is listening', steps: [s('changeover', { game: 'changeover' })] }) }, sweep] },
      { id: 'close', name: 'Cans away', share: .15, say: 'Mr. Penn: "In focus, in frame, and on time. I have brought the mint."',
        must: [{ id: 'up', make: () => hou('The end: curtain in, lights up', true) }, { id: 'tomorrow', make: () => thr('Thread her for tomorrow') }],
        stream: [{ id: 'endf', filler: 1, make: () => ({ title: 'Lights off in the booth', steps: [s('sound_check', { any: 1, name: 'Sweep the Booth' })] }) }] },
    ];
  },
  goals: [
    { id: 'unseen', text: 'Nobody in the house turned round (3 stars overall)', bonus: 5, test: s => s.games >= 5 && s.mean >= .85 },
    { id: 'thread', text: 'Threaded right, first time, every time', bonus: 3, test: s => s.count('thread') > 0 && s.min('thread') >= .85 },
    { id: 'frame', text: 'Never a frame line on the screen', bonus: 4, test: s => s.count('frame') > 0 && s.min('frame') >= .95 },
    { id: 'count', text: 'Lights and curtain on the count', bonus: 4, test: s => s.count('house') > 0 && s.avg('house') >= .85 },
    { id: 'lists', text: 'Make up the print and put the cans away', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'mint', tier: 2, text: 'Changeovers so clean that Mr. Penn brings a mint', bonus: 5, test: s => s.count('changeover') > 0 && s.min('changeover') >= .8 },
    { id: 'splice', tier: 2, text: 'A splice that runs through the gate', bonus: 3, test: s => s.best('splice') >= .85 },
    { id: 'week', tier: 3, text: 'Every can on its night', bonus: 5, test: s => s.best('week') >= .95 },
  ],
  pace: 2.5,
};
export const order = 141;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  thread: ["Moe: \"Gold side out, every roller. She will run.\"", "Moe: \"You missed a roller. She will chew the film.\""],
  frame: ["Moe: \"In frame and to the edge. Nobody will notice. Good.\"", "Moe: \"The line shows. Somebody always shouts about it.\""],
  house: ["Lottie: \"Lights down like a sunset. Lovely.\"", "Lottie: \"A bit sudden. Row F jumped.\""],
  changeover: ["Moe: \"Nobody saw the join. That is a changeover.\"", "Moe: \"They saw white. Second dot, then over.\""],
  splice: ["Moe: \"A clean splice. It will go through the gate.\"", "Moe: \"It will jump at that join. Cut on the line.\""],
  sync: ["Mr. Penn: \"Clap and pop together. In sync.\"", "Mr. Penn: \"The lips are late. Nudge it again.\""],
  week: ["Mr. Penn: \"Every night has its can. A good week.\"", "Mr. Penn: \"Wrong night for that one. Read the notes again.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  thread: ["moe", "Drag the film from the feed reel.", "Pass each roller on its gold side.", "Take it all the way to the take-up reel."],
  frame: ["moe", "Drag up or down until the black line is off the screen.", "Drag sideways to bring the curtains in.", "Stop them at the edge of the picture. Then press There."],
  house: ["lottie", "Two sliders: the lights and the curtain.", "Each has a gold mark that moves on the count.", "Keep both sliders on their marks."],
  changeover: ["moe", "Watch the top right corner of the picture.", "First white dot: press Motor.", "Second dot: press Over. Never before."],
  splice: ["moe", "Tap the frame line just before the tear to cut.", "Drag the other end up to meet it.", "Then press Tape."],
  sync: ["penn", "The clapper shuts. Then the pop arrives.", "Nudge the sound with Earlier and Later.", "When both marks land together, press Lock it."],
  week: ["moe", "Each can shows its rating, its age and its arrival day.", "Drag each can onto a night that suits it.", "A film cannot play before it arrives. Then Post it."],
};
const FIRST = {"by": "moe", "hello": "A training day. Mind your head. Touch everything but the lamp house.", "phases": {"open": "Make up the print. Thread her.", "matinee": "The matinee. Lights, then curtain.", "lull": "Between shows. Gloves on.", "rush": "The evening show. In focus, in frame.", "close": "Cans away. Thread her for tomorrow."}, "bye": "Nobody in the house turned round. A perfect first night."};
const WELCOME = [["moe", "The changeover and the splice are yours. Two dots. Cut on the line. I will stand behind you."], ["moe", "You programme the week and set the sound. Premiere night, you are alone up here."]];
export function init(G) { G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
