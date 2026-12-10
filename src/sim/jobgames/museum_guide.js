// museum_guide.js — the MUSEUM GUIDE as its own little game (docs/JOBS_OVERHAUL.md). Worker C, round 2.
//
// DESIGN. The fantasy: you are the person in the Museum of Maple Bay who notices: what is out of place, who is lost, when a group has stopped listening, and when to
// say nothing at all. Core loop: walk the long gallery and put right what has gone wrong before it gets worse (a patrol you pan through, Marge the tyrannosaur in
// the middle), send lost visitors the right way through the building (draw the route on the floor plan, around the doors that are shut), and mind the dig pit
// (brush the sand off a fossil and name it for a child). Over a shift the school party fills the morning, the eleven o'clock tour is the rush, and the quiet
// galleries after lunch are for the slow, exact jobs. Tier 2 (Docent) gives you the tour itself, walked backwards: keep your pace so nobody straggles, stop on
// each plaque, read the group and choose what to say (once, the right thing is nothing); and the frames to hang dead level. Tier 3 (Senior docent) is
// responsibility: the school rota (every class in every room, no two in one room at once) and the door on a full day (send each group where there is room,
// or hold them honestly). The set piece people remember: the tour. Walking backwards, talking, never turning your back on a school party.
import { K } from '../_jobkit.js';
import { rounds, R, box, INK, PAPER, GOOD, BAD, GOLD, T, withBye, withTeach } from './_librarian_base.js';

/* ---------- content ---------- */
const TROUBLE = ['ROPE DOWN', 'BAG LEFT', 'TOO CLOSE', 'CROOKED LABEL', 'SPILT JUICE', 'LIGHT OUT', 'LOST MITTEN', 'STICKY HANDS', 'FLASH PHOTO', 'RUNNING'];
const MARGE = ['..............bbbb..', '.............bb.bbb.', '.............bbbbbb.', '..............bb.b..', '....bbbbbbbbbbbb....', '..bbb.b.b.b.bbb.....', 'bbb...b.b.b.bb.b....', 'b......bbbbbb..b....', '.......b....b.......', '.......b....b.......', '......bb...bb.......'];
const ROOMS = [['MARGE', 'IS THE BIG SKELETON REAL?'], ['WHALE', 'WHERE IS THE WHALE?'], ['DIG PIT', 'WHERE DO THE CHILDREN DIG?'], ['MODEL', 'WHAT LIGHTS UP ON THE HOUR?'], ['PHOTOS', 'WHERE ARE THE OLD PHOTOGRAPHS?'],
  ['CAFE', 'IS THERE ANYWHERE FOR TEA?'], ['SHOP', 'WHERE DO I BUY A POSTCARD?'], ['FOSSILS', 'WHERE ARE THE AMMONITES?'], ['ART', 'WHERE IS THE HERRING PAINTING?']];
const FOSSILS = [['AMMONITE', ['.###..', '#...#.', '#.#.#.', '#..##.', '.###..']], ['FISH', ['..##..#', '.####.#', '######.', '.####.#', '..##..#']], ['BONE', ['##...##', '#######', '##...##']], ['LEAF', ['..#..', '.###.', '#####', '.###.', '..#..']],
  ['TOOTH', ['####', '####', '.##.', '.##.', '..#.']], ['SHELL', ['.###.', '#####', '#.#.#', '.###.']], ['TRILOBITE', ['.###.', '#####', '#.#.#', '#####', '.#.#.']], ['CLAW', ['###..', '..##.', '...##', '...##', '..##.']]];
const STOPS = [['MARGE', 'SHE ONLY BITES ON MONDAYS', 'REAL BONE FROM THE NECK BACK'], ['THE WHALE', 'REAL, AND ALSO PLASTER', 'CAST IN 1962. 21 METERS.'], ['HARBOR MODEL', 'IT LIGHTS UP ON THE HOUR', 'SCALE 1 TO 400, BUILT 1931'],
  ['CANNERY PHOTOS', 'FLO CALLED IT TUESDAY', 'THE NIGHT SHIFT, 1954'], ['HERRING CASE', 'TOO CLEAN, SAYS FLO', 'LINE TACKLE OF THE 1920S'], ['DIG FINDS', 'A SHARK LOSES 30,000 TEETH', 'AMMONITES, 90 MILLION YEARS'],
  ['THE WHISTLE', 'IT STILL WORKS. ASK FLO.', 'FOREWOMAN ISSUE, BRASS, 1948'], ['THE LIGHTHOUSE LENS', 'IT WEIGHS AS MUCH AS A COW', 'FRESNEL, THIRD ORDER, 1887']];
const GROUPS = { kids: 'SMALL AND WRIGGLY', exp: 'EXPERTS, ARMS FOLDED', tired: 'SORE FEET, SIGHING', hush: 'GONE QUIET, JUST LOOKING' };
const SAY = { tired: 'SHORT VERSION. BENCH AHEAD.', hush: 'SAY NOTHING. LET THEM LOOK.', trap: 'AS YOU CAN SEE, IT IS OLD.' };
const PAINT = [['THE NIGHT SHIFT, 1954', '#3b4a7a', '#c9962f', '#2a2733'], ['HARBOR IN FOG', '#b8c8d0', '#8a9aa8', '#5b6a7a'], ['MARGE, A STUDY', '#e8dcc0', '#b0703a', '#7a4a2b'], ['HERRING, STILL LIFE', '#2f9c95', '#cfe3e6', '#8a8f99'],
  ['THE NUMBER FOUR BUS', '#e05a3a', '#f2c230', '#5b5566'], ['LIGHTHOUSE AT NOON', '#7ab8e8', '#fff4dc', '#3fae5a'], ['THE FERRY CAPTAIN', '#3b4a7a', '#e9b98f', '#2a2733'], ['FLO, FOREWOMAN', '#a66bea', '#f6d3b3', '#5a3a22']];
const HALLS = [['HALL', 12], ['WHALE', 9], ['PHOTOS', 6], ['FOSSILS', 7], ['ART', 8]];
const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);

/* ---------- 1. walk the galleries: put it right before it gets worse ---------- */
function patrol(E, ctx) {
  const lv = ctx.level, WW = 480, N = lv >= 3 ? 5 : 4, life = K.lerp(7.5, 5, E.d), gap = K.lerp(3.4, 2.6, E.d);
  const EX = [[40, 'frame', 0], [95, 'case', 1], [150, 'bench'], [240, 'marge'], [330, 'frame', 3], [385, 'model'], [440, 'case', 5]], folk = [70, 180, 300, 410].map(x => [x + K.irnd(-12, 12), K.irnd(1, 4000)]), names = K.shuffle(TROUBLE);
  E.cap('Drag to walk along the gallery. Tap each problem before its ring runs out.');
  return rounds(E, { n: 1, time: 30, steady: true, by: 96, pause: 1.1,
    make() { return { cam: 150, inc: [], sp: 0, next: .7, res: [], drag: null, lastX: -99, note: '', nt: 0 }; },
    update(r, dt, S) {
      r.nt = Math.max(0, r.nt - dt);
      if (r.sp < N && S.age >= r.next) { let x, g = 0; do { x = K.irnd(30, WW - 30); } while ((Math.abs(x - r.lastX) < 90 || r.inc.some(i => Math.abs(i.x - x) < 40)) && g++ < 40); r.lastX = x; r.inc.push({ x, y: 58, name: names[r.sp % names.length], t: life }); r.sp++; r.next = S.age + gap; }
      for (let k = r.inc.length - 1; k >= 0; k--) { const i = r.inc[k]; i.t -= dt; if (i.t <= 0) { r.inc.splice(k, 1); r.res.push(0); r.note = 'TOO LATE: ' + i.name; r.nt = 1; } }
      if (r.sp >= N && !r.inc.length) { const q = mean(r.res); S.end(q, q >= .95 ? 'A QUIET, ORDERLY GALLERY' : q >= .6 ? 'MOST OF IT PUT RIGHT' : 'THE GALLERY GOT AWAY FROM YOU'); }
    },
    draw(g, r, S) {
      const c = Math.round(r.cam) - 90; R(g, 0, 8, 180, 60, '#d8cdb8'); R(g, 0, 56, 180, 3, '#a89878'); R(g, 0, 68, 180, 42, '#b89868'); for (let x = -(c % 30); x < 180; x += 30) R(g, x, 68, 1, 42, '#a88858');
      for (const e of EX) { const x = e[0] - c; if (x < -40 || x > 220) continue;
        if (e[1] === 'frame') { const p = PAINT[e[2]]; box(g, x - 15, 20, 30, 24, '#c9962f'); R(g, x - 12, 23, 24, 18, p[1]); R(g, x - 12, 33, 24, 8, p[2]); R(g, x - 4, 28, 8, 9, p[3]); R(g, x - 7, 48, 14, 4, '#fff'); }
        else if (e[1] === 'case') { box(g, x - 11, 36, 22, 22, '#cfe3e6'); R(g, x - 9, 38, 2, 18, '#ffffff88'); K.disc(g, x, 49, 4, e[2] === 1 ? '#c9962f' : '#8a8f99'); box(g, x - 13, 58, 26, 12, '#7a5a3c'); }
        else if (e[1] === 'bench') { box(g, x - 16, 60, 32, 6, '#7a5a3c'); R(g, x - 13, 66, 3, 5, INK); R(g, x + 10, 66, 3, 5, INK); }
        else if (e[1] === 'marge') { box(g, x - 34, 62, 68, 8, '#5b5566'); K.sprite(g, MARGE, { b: '#f1e4c8' }, x - 30, 28, 3); T(g, 'MARGE', x, 64, '#fff', { align: 'c' }); }
        else { box(g, x - 18, 52, 36, 16, '#7a5a3c'); R(g, x - 16, 46, 32, 7, '#4f7df0'); R(g, x - 12, 44, 5, 5, '#e05a3a'); R(g, x - 2, 42, 4, 7, '#fff4dc'); R(g, x + 6, 45, 7, 4, '#8a8f99'); } }
      for (let x = 20 - (c % 60); x < 200; x += 60) { R(g, x, 60, 2, 9, '#c9962f'); }
      folk.forEach(f => { const x = f[0] - c; if (x > -14 && x < 190) { R(g, x + 2, 74, 8, 9, '#5b5566'); K.face(g, x, 62, f[1], 0); } });
      for (const i of r.inc) { const x = i.x - c; if (x < -20 || x > 200) continue; K.ring(g, x, i.y, Math.max(3, Math.round(4 + 10 * i.t / life)), i.t < life * .35 ? BAD : GOLD, 2); box(g, x - 4, i.y - 6, 9, 12, BAD); T(g, '!', x - 1, i.y - 3, '#fff'); const w = K.textW(i.name); T(g, i.name, K.clamp(x - w / 2, 3, 177 - w), 80, BAD, { bg: PAPER }); }
      const L = r.inc.some(i => i.x - c < 0), Rt = r.inc.some(i => i.x - c > 180), bl = Math.floor(S.age * 4) % 2;
      if (L) { box(g, 3, 30, 14, 16, bl ? BAD : '#fff'); T(g, '<!', 6, 35, bl ? '#fff' : BAD); } if (Rt) { box(g, 163, 30, 14, 16, bl ? BAD : '#fff'); T(g, '!>', 166, 35, bl ? '#fff' : BAD); }
      R(g, 30, 102, 120, 3, '#8a7858'); R(g, 30 + (r.cam - 90) / (WW - 180) * 90, 101, 30, 5, INK); T(g, r.res.filter(q => q > 0).length + '/' + N, 174, 100, INK, { align: 'r' });
      if (r.nt > 0) T(g, r.note, 90, 12, BAD, { align: 'c', bg: PAPER });
    },
    down(r, x) { r.drag = { x0: x, cam0: r.cam, mv: 0 }; },
    move(r, x) { if (!r.drag) return; r.drag.mv = Math.max(r.drag.mv, Math.abs(x - r.drag.x0)); r.cam = K.clamp(r.drag.cam0 - (x - r.drag.x0), 90, WW - 90); },
    up(r, x, y, S) {
      const d = r.drag; r.drag = null; if (!d || d.mv >= 4) return; const c = r.cam - 90, k = r.inc.findIndex(i => Math.abs(i.x - c - x) < 16 && Math.abs(i.y - y) < 22);
      if (k >= 0) { const i = r.inc[k]; r.inc.splice(k, 1); r.res.push(i.t > life * .35 ? 1 : .7); S.spark(x, y, true); return; }
      if (x < 20) { const i = r.inc.find(q => q.x - c < 0); if (i) r.cam = K.clamp(i.x, 90, WW - 90); } else if (x > 160) { const i = r.inc.find(q => q.x - c > 180); if (i) r.cam = K.clamp(i.x, 90, WW - 90); }
    },
    want(r) { if (!r.inc.length || r.drag) return { ready: false }; const i = r.inc.reduce((a, b) => (b.t < a.t ? b : a)), sx = i.x - (r.cam - 90); if (sx > 22 && sx < 158) return { type: 'tap', x: sx, y: i.y, ready: true }; return { type: 'drag', x: 90, y: 92, tx: K.clamp(90 - (sx - 90), 6, 174), ty: 92, ready: true }; },
  });
}

/* ---------- 2. the way there: draw the route on the floor plan ---------- */
function directions(E, ctx) {
  const lv = ctx.level, X0 = 18, Y0 = 30, RW = 48, RH = 26, seed = K.irnd(1, 4000), lay = K.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8]), used = [];
  E.cap(lv >= 2 ? 'Drag from YOU through the open doors to the room they need.' : 'Drag from YOU through the open doors to the starred room.');
  const cx = c => X0 + (c % 3) * RW + 22, cy = c => Y0 + Math.floor(c / 3) * RH + 11, adj = (a, b) => (Math.abs(a - b) === 3) || (Math.abs(a - b) === 1 && Math.floor(a / 3) === Math.floor(b / 3)), key = (a, b) => Math.min(a, b) + '_' + Math.max(a, b);
  const bfs = (shut, a, b) => { const prev = { [a]: -1 }, q = [a]; while (q.length) { const c = q.shift(); if (c === b) { const p = []; for (let x = b; x >= 0; x = prev[x]) p.unshift(x); return p; } for (let n = 0; n < 9; n++) if (adj(c, n) && !shut[key(c, n)] && prev[n] === undefined) { prev[n] = c; q.push(n); } } return null; };
  return rounds(E, { n: 3, time: 13, by: 8,
    make(i) {
      const first = i === 0 && ctx.data && ctx.data.room >= 0 ? ctx.data.room : -1; let room; do { room = first >= 0 ? first : K.irnd(0, 8); } while (first < 0 && used.includes(room)); used.push(room);
      const to = lay.indexOf(room); let from, shut, path, g = 0; const edges = []; for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) if (adj(a, b)) edges.push(key(a, b));
      do { from = K.irnd(0, 8); shut = {}; K.sample(edges, K.irnd(3, lv >= 3 ? 6 : 4)).forEach(e => { shut[e] = 1; }); path = bfs(shut, from, to); } while ((!path || path.length < 3) && g++ < 200);
      if (!path || path.length < 3) { shut = {}; from = to === 0 ? 8 : 0; path = bfs(shut, from, to); }
      return { room, to, from, shut, best: path, path: [from], on: false, pt: null, lines: K.wrap(ROOMS[room][1], 28), bz: 0, face: seed + i * 37 };
    },
    update(r, dt) { r.bz = Math.max(0, r.bz - dt); },
    cellAt: (x, y) => { const c = Math.floor((x - X0) / RW), w = Math.floor((y - Y0) / RH); return c < 0 || c > 2 || w < 0 || w > 2 ? -1 : w * 3 + c; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#cdbf9f'); K.face(g, 4, 11, r.face, S.fb > 0 ? (S.ok ? 1 : -1) : 0); K.bubble(g, 20, 9, 156, r.lines, { tail: false });
      R(g, X0 - 3, Y0 - 3, RW * 3 + 3, RH * 3 + 3, INK);
      for (let c = 0; c < 9; c++) { const x = X0 + (c % 3) * RW, y = Y0 + Math.floor(c / 3) * RH, inP = r.path.includes(c); R(g, x, y, RW - 3, RH - 3, r.bz > 0 && inP ? '#ffb0a0' : inP ? '#ffe9a8' : c === r.to && (lv < 2 || S.fb > 0) ? '#dff0d8' : PAPER); T(g, ROOMS[lay[c]][0], x + 22, y + 3, c === r.to && S.fb > 0 ? '#3a7a34' : '#7a6a55', { align: 'c' }); if (c === r.to && lv < 2) T(g, '*', x + 4, y + 14, '#b8452f'); }
      for (let a = 0; a < 9; a++) for (let b = a + 1; b < 9; b++) if (adj(a, b) && !r.shut[key(a, b)]) { if (b - a === 1) R(g, X0 + (b % 3) * RW - 3, cy(a) - 6, 3, 13, '#fff4dc'); else R(g, cx(a) - 7, Y0 + Math.floor(b / 3) * RH - 3, 14, 3, '#fff4dc'); }
      for (let k = 1; k < r.path.length; k++) K.line(g, cx(r.path[k - 1]), cy(r.path[k - 1]) + 4, cx(r.path[k]), cy(r.path[k]) + 4, '#c9962f', 3);
      if (r.on && r.pt) K.line(g, cx(r.path[r.path.length - 1]), cy(r.path[r.path.length - 1]) + 4, r.pt[0], r.pt[1], '#c9962f', 1);
      K.disc(g, cx(r.from), cy(r.from) + 4, 5, INK); K.disc(g, cx(r.from), cy(r.from) + 4, 4, '#e05a3a'); T(g, 'YOU', X0 - 4, cy(r.from) + 2, '#b8452f', { align: 'r' });
    },
    down(r, x, y) { if (this.cellAt(x, y) === r.from || this.cellAt(x, y) === r.path[r.path.length - 1]) { r.on = true; if (this.cellAt(x, y) === r.from) r.path = [r.from]; r.pt = [x, y]; } },
    move(r, x, y) { if (!r.on) return; r.pt = [x, y]; const c = this.cellAt(x, y), last = r.path[r.path.length - 1]; if (c < 0 || c === last) return; if (r.path.length > 1 && c === r.path[r.path.length - 2]) { r.path.pop(); return; } if (adj(c, last) && !r.shut[key(c, last)] && !r.path.includes(c)) r.path.push(c); },
    up(r, x, y, S) {
      if (!r.on) return; r.on = false; r.pt = null; if (r.path[r.path.length - 1] !== r.to) { if (r.path.length > 1) r.bz = .4; r.path = [r.from]; return; }
      const extra = r.path.length - r.best.length; S.spark(cx(r.to), cy(r.to), true); S.end(extra <= 0 ? 1 : .7, extra <= 0 ? K.pick(['THE SHORT WAY. THANK YOU!', 'STRAIGHT THERE', '"OH, THERE IT IS."']) : 'THEY GOT THERE. THE LONG WAY.');
    },
    want(r) { return { type: 'drag', x: cx(r.from), y: cy(r.from), tx: cx(r.to), ty: cy(r.to), via: r.best.slice(1, -1).map(c => [cx(c), cy(c)]), ready: !r.on }; },
  });
}

/* ---------- 3. the dig pit: brush it out, then say what it is ---------- */
function dig(E, ctx) {
  const GX = 6, GY = 32, C = 6, GW = 20, GH = 12, deck = K.sample(FOSSILS, 2), seed = K.irnd(1, 4000);
  E.cap('Brush the sand away with your finger. Then tap what the fossil is.');
  return rounds(E, { n: 2, time: 18, by: 8,
    make(i) {
      const f = deck[i], bm = f[1], fw = bm[0].length, fh = bm.length, ox = K.irnd(1, GW - fw * 2 - 1), oy = K.irnd(1, GH - fh * 2 - 1), sand = [], fos = [];
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { sand.push(true); const bx = Math.floor((x - ox) / 2), by2 = Math.floor((y - oy) / 2); fos.push(bx >= 0 && by2 >= 0 && by2 < fh && bx < fw && bm[by2][bx] === '#'); }
      const cards = K.shuffle([f, ...K.sample(FOSSILS.filter(q => q !== f), 2)]); return { f, sand, fos, tot: fos.filter(Boolean).length, got: 0, ident: false, cards, last: null, on: false, box: [ox, oy, fw * 2, fh * 2], pick: -1, kid: seed + i * 91 };
    },
    clear(r, x, y) { for (let cy = 0; cy < GH; cy++) for (let cx = 0; cx < GW; cx++) { const k = cy * GW + cx; if (r.sand[k] && Math.hypot(GX + cx * C + 3 - x, GY + cy * C + 3 - y) < 9) { r.sand[k] = false; if (r.fos[k]) r.got++; } } if (!r.ident && r.got >= r.tot * .92) r.ident = true; },
    sweep(r, x, y) { const l = r.last || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - l[0], y - l[1]) / 3)); for (let k = 1; k <= n; k++) this.clear(r, K.lerp(l[0], x, k / n), K.lerp(l[1], y, k / n)); r.last = [x, y]; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#8a6242'); box(g, GX - 2, GY - 2, GW * C + 4, GH * C + 4, '#5a3a22'); T(g, 'THE DIG PIT', 8, 14, '#fff4dc'); K.face(g, 104, 12, r.kid, r.ident ? 1 : 0); T(g, r.ident ? 'WHAT IS IT?' : Math.round(r.got / r.tot * 100) + '%', 100, 22, '#fff4dc', { align: 'r' });
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const k = y * GW + x, px = GX + x * C, py = GY + y * C; if (r.sand[k]) { R(g, px, py, C, C, (x * 7 + y * 3) % 5 ? '#e8cf96' : '#dcc084'); if ((x * 5 + y * 11) % 7 === 0) R(g, px + 2, py + 3, 1, 1, '#c8a868'); } else { R(g, px, py, C, C, r.fos[k] ? '#f7f0e0' : '#9a7450'); if (r.fos[k]) R(g, px, py + C - 1, C, 1, '#c8b890'); } }
      if (r.on && r.last) { box(g, r.last[0] - 3, r.last[1] - 14, 7, 10, '#c9962f'); R(g, r.last[0] - 4, r.last[1] - 4, 9, 5, '#fff4dc'); }
      r.cards.forEach((c, k) => { const y = 30 + k * 26, hi = S.fb > 0 && c === r.f; box(g, 132, y, 45, 24, !r.ident ? '#b8a888' : k === r.pick ? '#ffb0a0' : PAPER, hi ? GOOD : INK); if (!r.ident) return; const bm = c[1], w = bm[0].length * 2; bm.forEach((row, j) => { for (let q = 0; q < row.length; q++) if (row[q] === '#') R(g, 154 - w / 2 + q * 2, y + 3 + j * 2, 2, 2, '#7a5a3c'); }); T(g, c[0], 154, y + 16, INK, { align: 'c' }); });
    },
    down(r, x, y, S) {
      if (x >= 130) { if (!r.ident) return; const k = Math.floor((y - 30) / 26); if (k < 0 || k > 2 || y < 30) return; r.pick = k; const ok = r.cards[k] === r.f; S.spark(x, y, ok); S.end(ok ? 1 : .4, ok ? K.pick(['"A REAL ONE!"', 'RIGHT. AND NINETY MILLION YEARS OLD.', '"CAN I KEEP IT?" NO.']) : 'IT WAS THE ' + r.f[0]); return; }
      r.on = true; r.last = null; this.sweep(r, x, y);
    },
    move(r, x, y) { if (r.on) this.sweep(r, x, y); },
    up(r) { r.on = false; },
    want(r) {
      if (r.ident) return { type: 'tap', x: 154, y: 30 + r.cards.indexOf(r.f) * 26 + 12, ready: true }; if (r.on) return { ready: false };
      const [ox, oy, w, h] = r.box, P = []; for (let j = 0; j * 1.6 < h; j++) { const y = GY + (oy + j * 1.6 + .8) * C, a = GX + ox * C + 2, b = GX + (ox + w) * C - 2; if (j % 2) P.push([b, y], [a, y]); else P.push([a, y], [b, y]); }
      return { type: 'drag', x: P[0][0], y: P[0][1], tx: P[P.length - 1][0], ty: P[P.length - 1][1], via: P.slice(1, -1), ready: true };
    },
  });
}

/* ---------- 4. the tour, walked backwards (tier 2, the set piece) ---------- */
function tour(E, ctx) {
  const BT = k => [4, 61 + k * 16, 172, 15], ex = K.sample(STOPS, 4), types = K.shuffle(['hush', ...K.sample(['kids', 'exp', 'tired', 'kids', 'exp'], 3)]), heads = [0, 1, 2, 3, 4].map(() => K.irnd(1, 4000)), sp = 44 + 10 * E.d;
  E.cap('Hold to walk backwards. Let go on each plaque, wait for the group, then choose what to say.');
  return rounds(E, { n: 1, time: 56, steady: true, by: 46, pause: 1.3,
    make() {
      const stops = ex.map((e, k) => { const ty = types[k], right = ty === 'kids' ? e[1] : ty === 'exp' ? e[2] : SAY[ty], wrong = K.sample([e[1], e[2], SAY.tired, SAY.hush, SAY.trap].filter(s => s !== right), 2), opts = K.shuffle([right, ...wrong]); return { x: 130 + k * 135, e, ty, opts, ans: opts.indexOf(right), q: null }; });
      return { stops, cur: 0, gx: 0, grp: -22, hold: false, att: 1, dlg: null, note: '', nt: 0, walk: 0 };
    },
    update(r, dt, S) {
      r.nt = Math.max(0, r.nt - dt); if (r.dlg) return; const st = r.stops[r.cur]; if (!st) return;
      if (r.hold) { r.gx += sp * dt; r.walk += dt; } r.grp += Math.min(30 * dt, Math.max(0, r.gx - 20 - r.grp)); const gap = r.gx - 20 - r.grp; if (gap > 40) r.att = Math.max(0, r.att - dt * .1 * (gap - 40) / 15);
      if (!r.hold && Math.abs(r.gx - st.x) <= 11 && gap < 30) r.dlg = st;
      else if (r.gx > st.x + 24) { st.q = 0; r.note = 'YOU WALKED RIGHT PAST ' + st.e[0]; r.nt = 1.4; this.next(r, S); }
    },
    next(r, S) { r.cur++; if (r.cur >= r.stops.length) { const q = mean(r.stops.map(s => s.q || 0)) * (.6 + .4 * r.att); S.end(q, q >= .85 ? 'NO STRAGGLERS. A FINE TOUR.' : r.att < .6 ? 'HALF THE GROUP WANDERED OFF' : 'THEY FOLLOWED. MOSTLY.'); } },
    draw(g, r, S) {
      R(g, 0, 8, 180, 38, '#d8cdb8'); R(g, 0, 46, 180, 13, '#b89868'); const X = wx => Math.round(wx - r.gx + 112);
      r.stops.forEach((s, k) => { const x = X(s.x); if (x < -50 || x > 230) return; T(g, s.e[0], x, 10, '#5a4a35', { align: 'c' }); box(g, x - 16, 17, 32, 20, '#c9962f'); R(g, x - 13, 20, 26, 14, ['#4f7df0', '#e8dcc0', '#2f9c95', '#a66bea'][k]); R(g, x - 11, 55, 22, 3, s.q !== null ? '#8a8f99' : GOLD); });
      for (let k = 0; k < 5; k++) { const x = X(r.grp - k * 11 - (k > 2 ? (1 - r.att) * 40 : 0)); if (x > -14) K.face(g, x, 40 + (k % 2) * 3 + (r.hold ? Math.round(Math.sin(S.age * 10 + k)) : 0), heads[k], r.att > .7 ? (r.dlg ? 1 : 0) : -1); }
      R(g, 114, 46, 8, 9, '#3b4a7a'); K.face(g, 112, 35 + (r.hold ? Math.round(Math.sin(S.age * 12)) : 0), 4242, 1); T(g, '>', 126, 42, r.hold ? '#b8452f' : '#b0a590');
      R(g, 0, 59, 180, 51, '#4a4458'); if (!r.dlg) { K.bar(g, 4, 62, 50, r.att); T(g, 'GROUP', 58, 61, '#fff'); }
      if (r.dlg) { T(g, 'THE GROUP: ' + GROUPS[r.dlg.ty], 90, 49, '#fff', { align: 'c', bg: INK }); r.dlg.opts.forEach((o, k) => K.btn(g, BT(k), o)); }
      else { K.btn(g, [30, 68, 120, 28], r.hold ? 'WALKING BACKWARDS...' : 'HOLD TO WALK', { on: r.hold, col: '#ffd84a' }); const st = r.stops[r.cur]; if (st && r.nt <= 0) T(g, 'NEXT STOP: ' + st.e[0] + '  ' + Math.max(0, Math.round((st.x - r.gx) / 10)) + ' M', 90, 101, '#fff', { align: 'c' }); }
      if (r.nt > 0 && !r.dlg) T(g, r.note, 90, 101, r.good ? '#bfe8b0' : '#ffb0a0', { align: 'c', bg: '#4a4458' });
    },
    down(r, x, y, S) {
      if (r.dlg) { const k = [0, 1, 2].find(i => K.hit(BT(i), x, y)); if (k === undefined) return; const st = r.dlg, o = st.opts[k]; st.q = k === st.ans ? 1 : o === SAY.trap ? 0 : .35; r.good = k === st.ans; r.note = r.good ? K.pick(['THEY LEAN IN', 'THAT LANDED', 'A GOOD STOP']) : o === SAY.trap ? 'A DOLLAR IN THE JAR.' : 'NOT FOR THIS GROUP'; r.nt = 1.3; S.spark(90, 30, r.good); r.dlg = null; this.next(r, S); return; }
      r.hold = true;
    },
    up(r) { r.hold = false; },
    want(r) {
      if (r.dlg) { const b = BT(r.dlg.ans); return { type: 'tap', x: 90, y: b[1] + 7, ready: true }; } const st = r.stops[r.cur]; if (!st) return { ready: false };
      const gap = r.gx - 20 - r.grp, d = st.x - r.gx, go = d > 3 && gap < 34; return r.hold ? { type: 'hold', x: 90, y: 82, ready: true, release: !go } : { type: 'hold', x: 90, y: 82, ready: d > 3 && gap < 20, release: false };
    },
  });
}

/* ---------- 5. hang it level (tier 2) ---------- */
function level(E, ctx) {
  const tol = K.lerp(1.7, 1.1, E.d), SEN = .25, deck = K.sample(PAINT, 3);
  E.cap('Drag a side of the frame up or down until the bubble sits between the marks.');
  return rounds(E, { n: 3, time: 11, by: 8,
    make(i) { return { p: deck[i], th: K.irnd(6, 13) * (Math.random() < .5 ? -1 : 1) + K.rnd(-.4, .4), on: null }; },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#d8cdb8'); R(g, 0, 78, 180, 3, '#a89878'); R(g, 89, 10, 2, 5, INK); const t = Math.tan(r.th * Math.PI / 180), W2 = 42;
      K.line(g, 90, 13, 90 - 20, 24 - 20 * t, '#7a6a55', 1); K.line(g, 90, 13, 110, 24 + 20 * t, '#7a6a55', 1);
      for (let i = -W2; i <= W2; i++) { const o = Math.round(i * t), x = 90 + i, edge = Math.abs(i) > W2 - 4; R(g, x, 22 + o, 1, 50, edge ? '#c9962f' : r.p[1]); if (!edge) { R(g, x, 48 + o, 1, 20, r.p[2]); if (Math.abs(i) < 9) R(g, x, 38 + o, 1, 20, r.p[3]); } R(g, x, 22 + o, 1, 4, '#c9962f'); R(g, x, 68 + o, 1, 4, '#c9962f'); R(g, x, 21 + o, 1, 1, INK); R(g, x, 72 + o, 1, 1, INK); }
      T(g, r.p[0], 90, 82, '#7a6a55', { align: 'c' });
      box(g, 40, 91, 100, 13, '#e8e060'); R(g, 90 - tol * 4 - 5, 92, 1, 11, INK); R(g, 90 + tol * 4 + 5, 92, 1, 11, INK); const bx = K.clamp(90 - r.th * 4, 46, 134); K.disc(g, bx, 97, 4, Math.abs(r.th) <= tol ? '#bfe8b0' : '#fffbe0'); K.ring(g, bx, 97, 4, INK, 1);
      if (!r.on && S.fb <= 0) { T(g, 'DRAG', 16, 40, '#7a6a55', { align: 'c' }); T(g, 'DRAG', 164, 40, '#7a6a55', { align: 'c' }); }
    },
    down(r, x, y) { if (y < 86) r.on = { s: x >= 90 ? 1 : -1, y }; },
    move(r, x, y) { if (!r.on) return; r.th = K.clamp(r.th + (y - r.on.y) * r.on.s * SEN, -20, 20); r.on.y = y; },
    up(r, x, y, S) { if (!r.on) return; r.on = null; const a = Math.abs(r.th); if (a <= tol) { S.spark(90, 97, true); S.end(a <= tol * .6 ? 1 : .8, a <= tol * .6 ? K.pick(['DEAD LEVEL', 'FLO WOULD APPROVE', 'STRAIGHT AS A LABEL']) : 'LEVEL ENOUGH'); } },
    want(r) { return { type: 'drag', x: 124, y: 50, tx: 124, ty: K.clamp(50 - r.th / SEN, 12, 84), ready: !r.on }; },
  });
}

/* ---------- 6. the school rota (tier 3, a responsibility game) ---------- */
function rota(E, ctx) {
  const n = ctx.level >= 4 ? 4 : 3, NAMES = ['DIG', 'HALL', 'MODEL', 'WHALE'], COL = ['#e8cf96', '#f1b0a0', '#a8c8e8', '#b8e0b0'], CW = n === 4 ? 32 : 42, CH = 24, X0 = 46, Y0 = 26, DONE = [60, 134, 60, 18], TIMES = ['10:15', '11:00', '11:45', '13:15'];
  E.cap('Tap a square to change the room. Every class sees every room once. Never two classes in one room at a time.');
  return rounds(E, { n: 1, time: 52, by: 122, pause: 1.3,
    make() {
      const rp = K.shuffle([...Array(n).keys()]), cp = K.shuffle([...Array(n).keys()]), sy = K.shuffle([...Array(n).keys()]), sol = []; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) sol.push(sy[(rp[a] + cp[b]) % n] + 1);
      const giv = K.sample([...Array(n * n).keys()], n === 4 ? 6 : 3), v = sol.map((s, k) => (giv.includes(k) ? s : 0)); return { sol, v, giv, bz: 0 };
    },
    clash(r, k) { const a = Math.floor(k / n), b = k % n, x = r.v[k]; if (!x) return false; for (let i = 0; i < n; i++) { if (i !== b && r.v[a * n + i] === x) return true; if (i !== a && r.v[i * n + b] === x) return true; } return false; },
    update(r, dt) { r.bz = Math.max(0, r.bz - dt); },
    draw(g, r, S) {
      R(g, 0, 8, 180, 152, '#cdbf9f'); T(g, 'SCHOOL DAY', 6, 13, '#7a4a2b'); for (let b = 0; b < n; b++) T(g, TIMES[b], X0 + b * CW + CW / 2, 17, INK, { align: 'c' });
      for (let a = 0; a < n; a++) { T(g, 'CLASS ' + 'ABCD'[a], 6, Y0 + a * CH + 9, INK); for (let b = 0; b < n; b++) { const k = a * n + b, x = X0 + b * CW, y = Y0 + a * CH, v = r.v[k], giv = r.giv.includes(k), bad = this.clash(r, k); box(g, x, y, CW - 1, CH - 1, v ? COL[v - 1] : '#fff', bad ? BAD : INK); if (bad) R(g, x + 1, y + 1, CW - 3, 2, BAD); if (v) T(g, NAMES[v - 1], x + CW / 2, y + 9, INK, { align: 'c' }); else T(g, '?', x + CW / 2, y + 9, '#b0a590', { align: 'c' }); if (giv) { R(g, x + 2, y + CH - 5, 3, 3, INK); } } }
      T(g, 'DOT = ALREADY BOOKED', 90, Y0 + n * CH + 3, '#7a6a55', { align: 'c' }); const full = r.v.every(Boolean); K.btn(g, DONE, 'DONE', { col: full ? '#ffd84a' : '#fff', dim: !full });
      if (r.bz > 0) T(g, 'FILL EVERY SQUARE FIRST', 90, 154, BAD, { align: 'c', bg: PAPER });
    },
    down(r, x, y, S) {
      if (K.hit(DONE, x, y, 2)) { if (!r.v.every(Boolean)) { r.bz = 1; return; } return this.finish(r, S); }
      const b = Math.floor((x - X0) / CW), a = Math.floor((y - Y0) / CH); if (a < 0 || b < 0 || a >= n || b >= n || x < X0 || y < Y0) return; const k = a * n + b; if (r.giv.includes(k)) return; r.v[k] = (r.v[k] + 1) % (n + 1); S.spark(x, y, !this.clash(r, k));
    },
    finish(r, S) { const bad = r.v.filter((v, k) => !v || this.clash(r, k)).length; S.end(bad ? Math.max(0, .7 - bad * .1) : 1, bad ? 'TWO CLASSES WILL MEET IN ONE ROOM' : K.pick(['A ROTA THAT WORKS', 'DR. OKAFOR SIGNS IT', 'NOBODY COLLIDES'])); },
    timeout(r, S) { this.finish(r, S); },
    want(r) { const k = r.v.findIndex((v, i) => v !== r.sol[i]); return k < 0 ? { type: 'tap', x: DONE[0] + 30, y: DONE[1] + 9, ready: true } : { type: 'tap', x: X0 + (k % n) * CW + CW / 2, y: Y0 + Math.floor(k / n) * CH + 12, ready: true }; },
  });
}

/* ---------- 7. the door on a full day (tier 3, a responsibility game) ---------- */
function crowd(E, ctx) {
  const hard = ctx.level >= 4, G3 = K.sample(HALLS, 3).map(h => ({ name: h[0], cap: h[1], n: K.irnd(2, h[1] - 3), dt: 0 })), HOLD = [50, 92, 80, 15], drain = K.lerp(2.4, 3.2, E.d), seed = K.irnd(1, 4000);
  E.cap('Tap the gallery with room for the whole group. If nowhere has room, hold them at the door.');
  const PX = k => 4 + k * 58;
  return rounds(E, { n: 10, time: 4.6, by: 8, pause: .45,
    make(i) { let size = K.irnd(2, 6); if (hard && i % 4 === 3) size = 8; if (i === 6) size = Math.max(...G3.map(q => q.cap - q.n)) + 1; return { size, face: seed + i * 13, pick: -1 }; },
    update(r, dt) { for (const q of G3) { q.dt += dt; if (q.dt > drain) { q.dt = 0; if (q.n > 0) q.n--; } } },
    draw(g, r, S) {
      R(g, 0, 8, 180, 102, '#cdbf9f'); box(g, 3, 9, 174, 19, PAPER); for (let k = 0; k < Math.min(r.size, 8); k++) K.face(g, 6 + k * 11, 12, r.face + k * 7, 0); T(g, 'GROUP OF ' + r.size, 172, 12, INK, { align: 'r' }); T(g, 'AT THE DOOR', 172, 19, '#7a6a55', { align: 'r' });
      G3.forEach((q, k) => { const x = PX(k), free = q.cap - q.n, fits = free >= r.size; box(g, x, 31, 56, 58, k === r.pick ? (S.ok ? '#bfe8b0' : '#ffb0a0') : '#fff'); R(g, x + 1, 32, 54, 10, '#7a4a2b'); T(g, q.name, x + 28, 35, '#fff', { align: 'c' });
        for (let i = 0; i < q.cap; i++) { const px = x + 5 + (i % 6) * 8, py = 46 + Math.floor(i / 6) * 9; if (i < q.n) { K.disc(g, px + 2, py + 2, 2, '#5b5566'); R(g, px, py + 4, 5, 3, '#5b5566'); } else box(g, px, py, 5, 7, '#eef4e8', '#b8c8b0'); }
        T(g, q.n + ' OF ' + q.cap, x + 28, 68, INK, { align: 'c' }); T(g, free + ' FREE', x + 28, 78, fits ? '#3a7a34' : '#b8452f', { align: 'c' }); });
      K.btn(g, HOLD, 'HOLD AT THE DOOR');
    },
    down(r, x, y, S) {
      const fit = G3.some(q => q.cap - q.n >= r.size);
      if (K.hit(HOLD, x, y, 1)) { r.pick = 9; S.spark(x, y, !fit); S.end(fit ? .3 : 1, fit ? 'THERE WAS ROOM INSIDE' : 'HELD. "FIVE MINUTES, I PROMISE."'); return; }
      const k = Math.floor((x - 4) / 58); if (y < 30 || y > 90 || k < 0 || k > 2) return; r.pick = k; const q = G3[k], ok = q.cap - q.n >= r.size; if (ok) q.n += r.size; S.spark(x, y, ok); S.end(ok ? 1 : 0, ok ? K.pick(['IN THEY GO', 'ROOM FOR ALL', 'THIS WAY, PLEASE']) : 'TOO FULL. NORM IS NOT PLEASED.');
    },
    want(r) { let b = -1; G3.forEach((q, k) => { if (q.cap - q.n >= r.size && (b < 0 || q.cap - q.n > G3[b].cap - G3[b].n)) b = k; }); return b < 0 ? { type: 'tap', x: HOLD[0] + 40, y: HOLD[1] + 7, ready: true } : { type: 'tap', x: PX(b) + 28, y: 60, ready: true }; },
  });
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'museum_guide',
  tiers: [
    { name: 'Gallery attendant', does: 'Walk the galleries, send visitors the right way, mind the dig pit',
      tease: [{ who: 'ines_docent', text: 'Docents lead the tour. Walking backwards. I will teach you when your shoes are ready.' }, { who: 'flo', text: 'That frame is a hair off. Docents carry a level. You will want one.' },
        { who: 'okafor', text: 'Watch Ines read a group. She knows when to stop talking. That is the whole art.' }, { who: 'norm', text: 'One day you will take them round yourself. Stop at Marge. Everybody stops at Marge.' }] },
    { name: 'Docent', does: 'Lead the tour backwards and read the group, hang the frames level',
      tease: [{ who: 'okafor', text: 'The school rota is a small puzzle I do every week. Soon it will be your small puzzle.' }, { who: 'ines_docent', text: 'On a free day somebody has to run the door. Somebody senior. Not yet you.' },
        { who: 'norm', text: 'Full is full. The senior at the door says so, kindly. I have seen it done badly.' }, { who: 'okafor', text: 'Three classes, three rooms, one morning. A senior docent makes sure they never meet.' }] },
    { name: 'Senior docent', does: 'Draw up the school rota and run the door on a full day' },
  ],
  tasks: [
    { id: 'point_way', name: 'Show the Way', station: 'mus_exhibit', minutes: 3, anim: 'talk', bonus: .75 },
    { id: 'hang_level', name: 'Level the Frames', station: 'mus_exhibit', minutes: 5, anim: 'work', bonus: 1, tier: 2 },
    { id: 'tour_walk', name: 'Lead the Tour', station: 'mus_info_desk', minutes: 20, anim: 'talk', bonus: 3, tier: 2 },
    { id: 'school_rota', name: 'Draw Up the School Rota', station: 'mus_info_desk', minutes: 8, anim: 'work', bonus: 2.5, tier: 3 },
    { id: 'door_duty', name: 'Run the Door', station: 'mus_info_desk', minutes: 8, anim: 'talk', bonus: 2.5, tier: 3 },
  ],
  games: {
    patrol: { title: 'Walk the Galleries', hint: 'Drag to walk. Tap what is wrong.', tier: 1, make: patrol },
    directions: { title: 'Show the Way', hint: 'Draw the route through the open doors.', tier: 1, make: directions },
    dig: { title: 'The Dig Pit', hint: 'Brush off the sand. Name the fossil.', tier: 1, make: dig },
    tour: { title: 'Walking Backwards', hint: 'Hold to walk. Stop on the plaque. Read them.', tier: 2, verdicts: ['They drifted away', 'They stayed with you', 'A good tour', 'Not one straggler'], make: tour },
    level: { title: 'Hang It Level', hint: 'Drag a side until the bubble is centered.', tier: 2, make: level },
    rota: { title: 'The School Rota', hint: 'Every class, every room, no clashes.', tier: 3, tall: true, make: rota },
    crowd: { title: 'The Door', hint: 'Send each group where there is room.', tier: 3, make: crowd },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const round = title => ({ title, steps: [s('gallery_round', { any: 1, game: 'patrol' })] });
    const ask = () => { const room = K.irnd(0, 8); return { title: 'A visitor is lost', custAt: { tag: 'mus_exhibit' }, steps: [s('point_way', { any: 1, game: 'directions', data: { room } })] }; };
    const pit = title => ({ title, steps: [s('dig_pit', { game: 'dig' })] });
    const frames = title => ({ title, steps: [s('hang_level', { any: 1, game: 'level' })] });
    const walk = title => ({ title, steps: [s('tour_walk', { game: 'tour' })] });
    return [
      { id: 'open', name: 'Before the doors', share: .12, say: 'Norm: "Morning, Marge."',
        must: [{ id: 'first', make: () => round('The first round, past Marge') }, { id: 'brushes', make: () => pit('Set out the dig brushes') }] },
      { id: 'rush', name: 'The eleven o\'clock tour', share: .3, say: 'Ines: "Walk backwards. Keep talking. Never turn your back on a school party."',
        must: [t >= 2 ? { id: 'tour', par: true, make: () => walk('The tour is gathering') } : { id: 'heads', par: true, make: () => round('Follow the tour and mind the stragglers') }],
        stream: [{ id: 'ask', every: [15, 21], first: 3, max: 2, patience: 110, make: ask }, { id: 'dig', every: [28, 38], first: 10, make: () => pit('The dig pit is full of children') }, { id: 'round', every: [34, 44], first: 20, make: () => round('Gallery round') }, { id: 'stand', filler: 1, make: () => ({ title: 'Stand where you can be asked', steps: [s('gallery_round', { any: 1, name: 'Stand Where You Can Be Asked' })] }) }] },
      { id: 'lull', name: 'Quiet galleries', share: .2, say: 'Dr. Okafor: "Notice what stops them. That is the exhibit working."',
        must: [t >= 2 ? { id: 'frames', par: true, make: () => frames('Flo says a frame is off') } : { id: 'bury', par: true, make: () => pit('Bury the fossils again') }, { id: 'rota', tier: 3, par: true, make: () => ({ title: 'Tomorrow\'s school rota', steps: [s('school_rota', { game: 'rota' })] }) }],
        stream: [{ id: 'ask', every: [26, 36], first: 12, max: 1, patience: 130, make: ask }, { id: 'stand', filler: 1, make: () => ({ title: 'A quiet gallery', steps: [s('gallery_round', { any: 1, name: 'Say Good Afternoon to Marge' })] }) }] },
      { id: 'after', name: 'The afternoon', share: .23, say: 'Ines: "Six stops, forty minutes. If they want forty-five, they can buy a membership."',
        must: [{ id: 'door', tier: 3, par: true, make: () => ({ title: 'Free hour: the door is yours', steps: [s('door_duty', { game: 'crowd' })] }) }, { id: 'tour2', tier: 2, par: true, make: () => walk('The two o\'clock tour') }],
        stream: [{ id: 'ask', every: [17, 23], first: 2, max: 2, patience: 110, make: ask }, { id: 'round', every: [30, 40], first: 8, make: () => round('The harbor model lights on the hour') }, { id: 'dig', every: [45, 60], first: 25, make: () => pit('One more family at the dig pit') }, { id: 'stand', filler: 1, make: () => ({ title: 'Stand where you can be asked', steps: [s('gallery_round', { any: 1, name: 'Stand Where You Can Be Asked' })] }) }] },
      { id: 'close', name: 'Closing', share: .15, say: 'Norm: "Half past, and her shadow is on the donation box. Time, everybody."',
        must: [{ id: 'last', make: () => round('The last round: everybody out') }, { id: 'bury', make: () => pit('Bury the fossils for tomorrow') }, { id: 'frames', tier: 2, make: () => frames('Straighten up before the lights go') }],
        stream: [{ id: 'endf', filler: 1, make: () => ({ title: 'Stand where you can be asked', steps: [s('gallery_round', { any: 1, name: 'Stand Where You Can Be Asked' })] }) }] },
    ];
  },
  goals: [
    { id: 'asked', text: 'Nobody waits long for the way', bonus: 3, test: s => s.missed === 0 && s.served > 0 },
    { id: 'rounds', text: 'Galleries in order (rounds 3 stars)', bonus: 4, test: s => s.count('patrol') > 1 && s.avg('patrol') >= .85 },
    { id: 'short', text: 'Always the short way', bonus: 3, test: s => s.count('directions') > 0 && s.min('directions') >= .85 },
    { id: 'lists', text: 'Finish the opening and the closing lists', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'pit', text: 'Every fossil named right', bonus: 3, test: s => s.count('dig') > 0 && s.min('dig') >= .8 },
    { id: 'tour', tier: 2, text: 'A tour with no stragglers (3 stars)', bonus: 5, test: s => s.best('tour') >= .85 },
    { id: 'level', tier: 2, text: 'Every frame dead level', bonus: 3, test: s => s.count('level') > 0 && s.min('level') >= .8 },
    { id: 'rota', tier: 3, text: 'A school rota with no clash', bonus: 5, test: s => s.best('rota') >= .85 },
  ],
  pace: 3,
};
export const order = 134;
/* the closing line of every game (good / poor), kept up under the stage in the result moment */
const BYE = {
  patrol: ["Norm: \"All quiet, all as it should be. Good round.\"", "Norm: \"You walked past one. Eyes up, feet slow.\""],
  directions: ["Ines: \"They found it first time. A clear route.\"", "Ines: \"That door is shut today. They will be back to ask.\""],
  dig: ["Dr. Okafor: \"Clean brushing, and the right name. Splendid.\"", "Dr. Okafor: \"Gently. And look at the shape before you name it.\""],
  tour: ["Ines: \"You stopped on every plaque. They heard all of it.\"", "Ines: \"You walked past a plaque. Backwards is hard.\""],
  level: ["Norm: \"Dead level. I would not touch it.\"", "Norm: \"A hair off. The bubble tells no lies.\""],
  rota: ["Dr. Okafor: \"Every class has a room. No clashes. Thank you.\"", "Dr. Okafor: \"Two classes in one room. That will be loud.\""],
  crowd: ["Norm: \"Nobody squeezed, nobody waiting. Nicely done.\"", "Norm: \"The dinosaur hall is packed. Spread them out next time.\""],
};
/* ROUND 2: the teach card of every game, the training day, the welcome to tiers 2 and 3 */
const TEACH = {
  patrol: ["norm", "Drag to walk along the gallery.", "A ring appears where something is wrong.", "Tap it before the ring runs out."],
  directions: ["ines_docent", "Find YOU on the floor plan.", "Drag a line from there through the OPEN doors.", "End it in the room the visitor asked for."],
  dig: ["okafor", "Rub your finger over the sand to brush it off.", "Keep brushing until the shape shows.", "Then tap the name of the fossil."],
  tour: ["ines_docent", "Hold to walk backwards with the group.", "Let go when you reach a plaque, and wait for them.", "Then choose the right thing to say about it."],
  level: ["norm", "The bubble shows which side hangs low.", "Drag a side of the frame up or down.", "Stop when the bubble sits between the marks."],
  rota: ["okafor", "Tap a square to change which room that class has.", "Every class must see every room once.", "Never two classes in one room at one time."],
  crowd: ["norm", "Each gallery shows how many more it can hold.", "Tap one with room for the whole group.", "If nowhere has room, hold them at the door."],
};
const FIRST = {"by": "okafor", "hello": "A training day. The museum has waited a hundred years; it can wait for you.", "phases": {"open": "Walk the galleries before the doors open.", "rush": "The eleven o'clock tour. Stay near Ines.", "lull": "Quiet galleries. Stand where you can be asked.", "after": "The afternoon. Show people the way.", "close": "Closing. One last round, room by room."}, "bye": "Nothing touched, nobody lost. A good first day."};
const WELCOME = [["ines_docent", "You lead tours now, walking backwards. I will walk behind you the first time."], ["okafor", "The school rota and the door are yours. A full museum is a happy problem."]];
export function init(G) { G.jobGames.register(withBye(withTeach(SPEC, TEACH, FIRST, WELCOME), BYE)); }
