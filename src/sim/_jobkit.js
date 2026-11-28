// _jobkit.js — K: the small shared kit every JOB STATION GAME is drawn with (docs/JOBS_OVERHAUL.md; games live in src/sim/jobgames/<job>.js).
// A station game is a ui/minigame.js game object ({ update(dt), draw(g), down/move/up(x, y), done, score, want(), stats?() }) on a 180 x 110 canvas
// (180 x 160 with `tall: true`). The kit gives it text, buttons, sprites, faces and a score tally so that all 35 jobs look like one game.
//
//   K.R box disc ring line icon spark stepParts drawParts INK PAPER GOOD BAD GOLD      the pixel helpers of ui/minigame.js
//   K.text(g, str, x, y, col = INK, o?) -> width      3 x 5 pixel caps (A-Z 0-9 .,:!?$%-+/'()#&*=<>), 4 px advance, 6 px line. o = { align: 'l'|'c'|'r', s: scale 1|2, bg }
//   K.textW(str, s = 1) -> px        K.wrap(str, maxChars) -> [lines]        K.para(g, str, x, y, maxChars, col, o?) -> height
//   K.btn(g, r, label, o?)           a chunky button in rect r = [x, y, w, h]; o = { on, col, ink, dim }        K.hit(r, x, y, pad = 0) -> bool
//   K.bar(g, x, y, w, frac, col?)    a 3 px meter (timer, patience)
//   K.sprite(g, rows, pal, x, y, s = 1, flip?)   rows = ['..aa..', '.abba.'] one char per pixel, '.' or ' ' = clear, pal = { a: '#hex', b: '#hex' }
//   K.face(g, x, y, seed, mood = 0)  a 12 x 12 customer head; mood -1 cross, 0 neutral, 1 happy. Same seed = same person.
//   K.bubble(g, x, y, w, lines, o?)  a speech box with the tail pointing down-left (o.tail = false: none); lines = [str] (already wrapped)
//   K.card(g, x, y, w, h, col?)      paper card with a shadow        K.shade(g, a)  dim the whole stage
//   K.tally(n?) -> T                 T.add(q 0..1), T.miss(), T.n, T.score() (mean, misses count as 0; `n` = expected count so unfinished ones count as 0)
//   K.rnd(a, b)  K.irnd(a, b)  K.pick(arr)  K.shuffle(arr)  K.sample(arr, n)  K.clamp(v, a, b)  K.lerp(a, b, t)  K.ease(t)
//   K.money(n) -> '$4.50'
import { draw } from '../ui/minigame.js';

const { R, box, disc, INK, PAPER } = draw;
const F = { A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '25573', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
  0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757', 7: '71222', 8: '75757', 9: '75716',
  '.': '00002', ',': '00024', ':': '02020', '!': '22202', '?': '61202', $: '34216', '%': '51245', '-': '00700', '+': '02720', '/': '11244', "'": '22000', '(': '12221', ')': '42224', '#': '57575', '&': '25253', '*': '52500', '=': '07070', '>': '42124', '<': '12421', '"': '55000', _: '00007' };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
function textW(str, s = 1) { return Math.max(0, String(str).length * 4 - 1) * s; }
function text(g, str, x, y, col = INK, o) {
  str = String(str).toUpperCase(); const s = (o && o.s) || 1, w = textW(str, s), al = o && o.align; x = Math.round(al === 'c' ? x - w / 2 : al === 'r' ? x - w : x); y = Math.round(y);
  if (o && o.bg) R(g, x - 1, y - 1, w + 2, 5 * s + 2, o.bg);
  g.fillStyle = col;
  for (let i = 0; i < str.length; i++) { const f = F[str[i]]; if (!f) continue; if (str[i] === '$') { g.fillRect(x + (i * 4 + 1) * s, y - s, s, s); g.fillRect(x + (i * 4 + 1) * s, y + 5 * s, s, s); }   /* the dollar sign: an S with the stroke showing above and below */ for (let r = 0; r < 5; r++) { const b = +f[r]; if (b & 4) g.fillRect(x + i * 4 * s, y + r * s, s, s); if (b & 2) g.fillRect(x + (i * 4 + 1) * s, y + r * s, s, s); if (b & 1) g.fillRect(x + (i * 4 + 2) * s, y + r * s, s, s); } }
  return w;
}
function wrap(str, n) { const out = []; let cur = ''; for (const w of String(str).split(/\s+/)) { if (!cur) cur = w; else if ((cur + ' ' + w).length <= n) cur += ' ' + w; else { out.push(cur); cur = w; } } if (cur) out.push(cur); return out; }
function para(g, str, x, y, n, col, o) { const L = wrap(str, n); L.forEach((l, i) => text(g, l, x, y + i * 6 * ((o && o.s) || 1), col, o)); return L.length * 6 * ((o && o.s) || 1); }
const hit = (r, x, y, pad = 0) => !!r && x >= r[0] - pad && x <= r[0] + r[2] + pad && y >= r[1] - pad && y <= r[1] + r[3] + pad;
function btn(g, r, label, o = {}) {
  const [x, y, w, h] = r, col = o.dim ? '#d8d0bd' : o.col || '#fff4dc';
  R(g, x, y + 1, w, h, INK); box(g, x, y - (o.on ? 0 : 1), w, h, o.on ? '#ffd84a' : col); if (label !== undefined && label !== null) text(g, label, x + w / 2, y + Math.floor((h - 5) / 2) - (o.on ? 0 : 1), o.dim ? '#8a8272' : o.ink || INK, { align: 'c' });
}
function bar(g, x, y, w, f, col) { f = clamp(f); R(g, x, y, w, 3, INK); R(g, x + 1, y + 1, w - 2, 1, '#5b5566'); R(g, x + 1, y + 1, Math.round((w - 2) * f), 1, col || (f > .5 ? '#5fb84f' : f > .25 ? '#f2c230' : '#d8342e')); }
function sprite(g, rows, pal, x, y, s = 1, flip) {
  x = Math.round(x); y = Math.round(y);
  for (let r = 0; r < rows.length; r++) { const row = rows[r], n = row.length; for (let c = 0; c < n; c++) { const ch = row[flip ? n - 1 - c : c]; if (ch === '.' || ch === ' ') continue; const col = pal[ch]; if (!col) continue; g.fillStyle = col; g.fillRect(x + c * s, y + r * s, s, s); } }
}
const SKIN = ['#f6d3b3', '#e9b98f', '#c98f62', '#a06a43', '#7a4a2b', '#f1c7a5'], HAIR = ['#2a2733', '#5a3a22', '#8a5a2b', '#c9962f', '#b8452f', '#d9d4cc', '#3b4a7a', '#7a3b6a'], TOP = ['#e05a3a', '#4f7df0', '#3fae5a', '#f2c230', '#a66bea', '#2f9c95', '#e0527a', '#8a8f99'];
/** a 12 x 12 head and shoulders. mood: -1 cross, 0 neutral, 1 happy */
function face(g, x, y, seed = 0, mood = 0) {
  seed = Math.abs(Math.floor(seed)) || 0; const sk = SKIN[seed % SKIN.length], hr = HAIR[(seed >> 3) % HAIR.length], tp = TOP[(seed >> 6) % TOP.length], style = (seed >> 9) % 4; x = Math.round(x); y = Math.round(y);
  R(g, x + 1, y + 9, 10, 3, INK); R(g, x + 2, y + 10, 8, 2, tp);
  R(g, x + 2, y + 1, 8, 9, INK); R(g, x + 3, y + 2, 6, 7, sk);
  R(g, x + 2, y, 8, 3, hr); if (style === 1) { R(g, x + 1, y + 1, 2, 7, hr); R(g, x + 9, y + 1, 2, 7, hr); } else if (style === 2) R(g, x + 3, y - 1, 6, 1, hr); else if (style === 3) { R(g, x + 2, y + 3, 1, 3, hr); R(g, x + 9, y + 3, 1, 3, hr); }
  R(g, x + 4, y + 5, 1, mood < 0 ? 1 : 2, INK); R(g, x + 7, y + 5, 1, mood < 0 ? 1 : 2, INK); if (mood < 0) { R(g, x + 3, y + 4, 2, 1, INK); R(g, x + 7, y + 4, 2, 1, INK); }
  if (mood > 0) { R(g, x + 4, y + 8, 4, 1, INK); R(g, x + 4, y + 7, 1, 1, INK); R(g, x + 7, y + 7, 1, 1, INK); } else if (mood < 0) { R(g, x + 4, y + 7, 4, 1, INK); R(g, x + 4, y + 8, 1, 1, INK); R(g, x + 7, y + 8, 1, 1, INK); } else R(g, x + 5, y + 8, 2, 1, INK);
}
function bubble(g, x, y, w, lines, o = {}) {
  const h = lines.length * 6 + 5; box(g, x, y, w, h, o.col || '#ffffff'); if (o.tail !== false) { R(g, x + 4, y + h - 1, 5, 1, o.col || '#ffffff'); R(g, x + 3, y + h, 1, 2, INK); R(g, x + 4, y + h, 3, 1, o.col || '#ffffff'); R(g, x + 7, y + h, 1, 1, INK); R(g, x + 4, y + h + 1, 2, 1, INK); R(g, x + 6, y + h, 1, 1, INK); }
  lines.forEach((l, i) => text(g, l, x + 3, y + 3 + i * 6, o.ink || INK)); return h;
}
function card(g, x, y, w, h, col) { R(g, x + 1, y + 2, w, h, '#2a273355'); box(g, x, y, w, h, col || PAPER); }
function shade(g, a = .5) { g.globalAlpha = a; R(g, 0, 0, g.canvas.width, g.canvas.height, INK); g.globalAlpha = 1; }
function tally(expect) { const T = { n: 0, sum: 0, add(q) { T.n++; T.sum += clamp(q); return T; }, miss() { T.n++; return T; }, score() { const n = Math.max(T.n, expect || 0); return n ? clamp(T.sum / n) : 0; } }; return T; }
const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a)), irnd = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, n) => shuffle(a).slice(0, n), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), money = n => '$' + (Math.round(n * 100) / 100).toFixed(2);

export const K = Object.assign({}, draw, { text, textW, wrap, para, btn, hit, bar, sprite, face, bubble, card, shade, tally, rnd, irnd, pick, shuffle, sample, clamp, lerp, ease, money, disc });
