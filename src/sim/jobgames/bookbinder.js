// bookbinder.js — the BOOKBINDER'S HAND (a QUIET job of round 2: data in src/story/newjobs/_bookbinder.js) as its own little game (docs/JOBS_OVERHAUL.md 9).
//
// DESIGN. The fantasy: a kiosk that smells of paste, where loved-to-death books come to be given another fifty years. Ms. Finch speaks to them as to nervous
// animals. The core loop is PUT IT BACK TOGETHER, GENTLY: collate the signatures in order, sew them round the tapes (snug, never tight), bring the press down
// until it sighs. Over a shift: the morning collation, sewing, the NOON RUSH (Nan and her picture book: she will not leave it, she sits on the stool and
// watches every stitch), the quiet finishing, the closing shelf. Tier 2 (Sewer and Forwarder): mend the tears (and leave the foxing) and cut the cover by
// measure. Tier 3 (Finisher): tool the title in gold, one breath per letter, and price a job. What people remember: a child breathing in time with the needle.
//
// GAMES (id, tier): collate 1 (tap the signatures in order), sew 1 (stitch as the needle reaches the tape), press 1 (hold the wheel, let go in the band),
// mend 2 (tap the tears, not the foxing), leather 2 (the size of the cover), gold 3 (stamp as the tool sits over the letter), quote 3 (price the job).
// THE SET PIECE: `bear` (a `run` step, noted 'bear'): collate -> sew at the bench -> the press.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { walkToStation, closing } from './_station_agent_kit.js';
import { choice, picks, order as inOrder, swing, hold, ground } from './_quiet_kit.js';

const JOB = 'bookbinder', PAPER = '#f4f0e8', WOOD = '#b08a5a', WOODD = '#6a4028', IRON = '#3d4450', GOLD = '#f2c230', CLOTH = ['#7a3a4a', '#2f5f8f', '#3f7a55', '#6a4a8a'];

/* 1. collate: the signatures in order */
function collateGame(E) {
  return inOrder(E, { n: 2, secs: 15, cap: 'Every signature has its letter at the foot. Tap them in order, A first, so the book sews up right.',
    round() { const n = 5 + (E.d > .5 ? 1 : 0), slots = K.shuffle(Array.from({ length: n }, (_, i) => i)), w = Math.floor(172 / n) - 2; return { items: slots.map((sl, i) => ({ r: [4 + sl * (w + 2), 20, w, 46], ch: 'ABCDEF'[i] })), seq: Array.from({ length: n }, (_, i) => i) }; },
    pic(g) { ground(g, WOOD); K.text(g, 'A FIRST. THE LETTER IS AT THE FOOT.', 90, 6, '#3a2a22', { align: 'c' }); K.text(g, 'A BOOK SEWN OUT OF ORDER IS A PUZZLE.', 90, 84, '#3a2a22', { align: 'c' }); },
    item(g, it, st, r, pos) { const q = it.r; K.R(g, q[0] + 2, q[1] + 2, q[2], q[3], '#8a6a4a'); K.R(g, q[0], q[1], q[2], q[3], st > 0 ? '#cfe8c0' : st < 0 ? '#f0b8b0' : PAPER); for (let y = q[1] + 5; y < q[1] + 30; y += 4) K.R(g, q[0] + 3, y, q[2] - 6, 1, '#b8b0a8'); K.text(g, it.ch, q[0] + q[2] / 2, q[1] + 34, K.INK, { align: 'c', s: 2 }); if (st > 0) K.text(g, String(pos + 1), q[0] + 2, q[1] + 2, '#2f7a2a'); } });
}
/* 2. sew: stitch as the needle reaches the tape */
function sewGame(E) {
  const TX = [38, 90, 142];
  return swing(E, { n: 4, secs: 9, label: 'STITCH', cap: 'The needle runs along the spine. Stitch just as it reaches the white tape: round it, snug, never tight.',
    round(i) { const k = i % 3; return { k, speed: .55 + .35 * E.d + i * .05, zone: [(TX[k] - 12 - 15) / 150, (TX[k] + 12 - 15) / 150] }; },
    pic(g, r, S, p) { ground(g, WOOD); K.R(g, 10, 8, 160, 6, WOODD); K.R(g, 12, 14, 2, 46, WOODD); K.R(g, 166, 14, 2, 46, WOODD); K.R(g, 15, 34, 150, 22, PAPER); for (let y = 36; y < 56; y += 3) K.R(g, 15, y, 150, 1, '#cfc8bc');
      TX.forEach((x, k) => { K.R(g, x - 5, 14, 10, 44, k === r.k ? '#ffffff' : '#d8d0c0'); if (k === r.k) K.R(g, x - 5, 14, 10, 2, GOLD); }); const nx = 15 + Math.round(p * 150); K.line(g, 15, 44, nx, 44, '#b8342e'); K.R(g, nx - 1, 38, 2, 12, '#c9d2d8'); K.R(g, nx - 1, 36, 2, 2, K.INK); } });
}
/* 3. the nipping press */
function pressGame(E) {
  return hold(E, { n: 3, secs: 9, label: 'TURN THE WHEEL', cap: 'Hold to bring the press down. Let go when the gauge is in the gold: down until it sighs, not until it squeaks.',
    round() { const a = K.rnd(.5, .72); return { rate: .42 + .2 * E.d, band: [a, a + .15 - .04 * E.d], c: K.pick(CLOTH) }; },
    pic(g, r, S, v) { ground(g, '#e4d6b8', WOODD); const py = 22 + Math.round(v * 16); K.R(g, 40, 8, 4, 54, IRON); K.R(g, 116, 8, 4, 54, IRON); K.R(g, 36, 6, 88, 5, IRON); K.R(g, 78, 11, 4, py - 11, '#9aa3ad'); K.R(g, 60, 3, 40, 3, IRON); K.disc(g, 60, 4, 3, '#d8a848'); K.disc(g, 100, 4, 3, '#d8a848');
      K.R(g, 46, py, 68, 5, IRON); const bh = Math.max(6, 20 - Math.round(v * 12)); K.R(g, 50, 58 - bh, 60, bh, r.c); K.R(g, 52, 58 - bh + 1, 56, bh - 2, PAPER); K.R(g, 50, 58 - bh, 60, 2, r.c); K.R(g, 44, 58, 72, 5, IRON);
      K.R(g, 150, 8, 12, 54, '#2a2733'); K.R(g, 151, 61 - Math.round(r.band[1] * 52), 10, Math.round((r.band[1] - r.band[0]) * 52), GOLD); K.R(g, 149, 60 - Math.round(v * 52), 14, 2, '#ffffff'); K.text(g, v > r.band[1] ? 'SQUEAK!' : v >= r.band[0] ? 'A SIGH.' : '', 156, 64, '#3a2a22', { align: 'c' }); } });
}
/* 4. mend the tears, leave the foxing */
function mendGame(E) {
  return picks(E, { n: 3, secs: 12, cap: 'Tap every TEAR (a jagged line) so it gets tissue and paste. The brown spots are foxing: leave them be.',
    round() { const spots = [], n = 6 + (E.d > .5 ? 2 : 0); for (let i = 0; i < n; i++) { let p, t = 0; do { p = [K.irnd(16, 164), K.irnd(14, 92)]; } while (t++ < 60 && spots.some(s => Math.hypot(s.c[0] - p[0], s.c[1] - p[1]) < 24)); spots.push({ c: p, r: [p[0] - 9, p[1] - 9, 18, 18], hit: false, a: Math.random() * 3 }); } K.sample(spots, 2 + (E.d > .4 ? 1 : 0)).forEach(s => { s.hit = true; }); return { spots }; },
    pic(g, r) { ground(g, WOODD); K.R(g, 6, 4, 82, 100, PAPER); K.R(g, 92, 4, 82, 100, PAPER); K.R(g, 88, 4, 4, 100, '#cfc8bc'); for (let y = 12; y < 98; y += 6) { K.R(g, 12, y, 70, 1, '#b8b0a8'); K.R(g, 98, y, 70, 1, '#b8b0a8'); }
      for (const s of r.spots) { if (s.hit) { if (s.got) { K.R(g, s.c[0] - 7, s.c[1] - 4, 14, 8, '#ffffff'); } let x = s.c[0] - 7, y = s.c[1]; for (let i = 0; i < 7; i++) { const ny = s.c[1] + (i % 2 ? -3 : 3); K.line(g, x, y, x + 2, ny, s.got ? '#b8b0a8' : '#3a2a22'); x += 2; y = ny; } } else { K.disc(g, s.c[0], s.c[1], 3, '#c9a06a'); K.disc(g, s.c[0] + 4, s.c[1] + 2, 2, '#d8b888'); } } } });
}
/* 5. cut the cover: 2 x board + spine + turn-ins */
function leatherGame(E) {
  return choice(E, { n: 3, secs: 15, cols: 2, cap: 'The cover is cut in one piece: the board width twice, plus the spine, plus 4 for the turn-ins. How wide?',
    round() { const w = K.pick([10, 12, 14, 16]), s = K.pick([2, 3, 4]), a = 2 * w + s + 4, opts = K.shuffle([a, a - 4, a + s, a - w + 4].filter((v, i, arr) => arr.indexOf(v) === i)); while (opts.length < 4) opts.push(a + 2 + opts.length); return { w, s, opts: opts.map(v => v + ' CM'), k: opts.indexOf(a), c: K.pick(CLOTH) }; },
    pic(g, r) { ground(g, '#e4d6b8'); K.R(g, 18, 12, 56, 40, r.c); K.R(g, 74, 12, 12, 40, '#3a2a22'); K.R(g, 86, 12, 56, 40, r.c); K.text(g, r.w + ' CM', 46, 28, PAPER, { align: 'c' }); K.text(g, r.w + ' CM', 114, 28, PAPER, { align: 'c' }); K.text(g, String(r.s), 80, 28, PAPER, { align: 'c' }); K.text(g, 'BOARD + SPINE ' + r.s + ' + BOARD + 4 TURN-IN', 90, 58, '#3a2a22', { align: 'c' }); } });
}
/* 6. gold tooling: one letter at a time */
const TITLES = ['POEMS', 'TIDES', 'BEARS', 'MAPLE', 'ATLAS', 'HYMNS'];
function goldGame(E) {
  let word = K.pick(TITLES);
  return swing(E, { n: 5, secs: 8, saw: true, label: 'STAMP', cap: 'The hot tool travels along the spine. Stamp when it sits square over the next letter. One breath per letter.',
    round(i) { if (i === 0) word = K.pick(TITLES); const c = (26 + i * 26 + 10 - 15) / 150; return { i, word, speed: .5 + .3 * E.d, zone: [c - .055, c + .055] }; },
    pic(g, r, S, p) { ground(g, WOODD); K.R(g, 12, 22, 156, 30, '#7a3a4a'); K.R(g, 12, 22, 156, 2, GOLD); K.R(g, 12, 50, 156, 2, GOLD); for (let i = 0; i < 5; i++) { const x = 26 + i * 26; K.R(g, x, 28, 20, 18, i === r.i ? '#8f4a5a' : '#7a3a4a'); if (i < r.i || (i === r.i && S.wait > 0 && S.ok)) K.text(g, r.word[i], x + 10, 31, GOLD, { align: 'c', s: 2 }); else if (i === r.i) K.text(g, r.word[i], x + 10, 31, '#a8707c', { align: 'c', s: 2 }); }
      const x = 15 + Math.round(p * 150); K.R(g, x - 2, 6, 4, 14, '#6a4028'); K.R(g, x - 4, 18, 8, 4, '#d8a848'); K.R(g, x - 3, 22, 6, 1, '#ff9a3a'); } });
}
/* 7. price the job */
function quoteGame(E) {
  return choice(E, { n: 3, secs: 16, cols: 2, cap: 'Hours at the bench rate, plus what goes into it. Mr. Whitlow will check your sum. So will Ms. Finch.',
    round() { const h = K.irnd(2, 5), rate = K.pick([10, 12, 15]), mat = K.pick([6, 9, 14, 20]), a = h * rate + mat, opts = K.shuffle([a, a - mat, a + rate, h * (rate + mat)].filter((v, i, arr) => arr.indexOf(v) === i)); while (opts.length < 4) opts.push(a + 5 * opts.length); return { h, rate, mat, opts: opts.map(v => '$' + v), k: opts.indexOf(a), job: K.pick(['RESEW AND NEW CASE', 'REBACK IN CALF', 'NEW ENDPAPERS', 'FULL REBIND']) }; },
    pic(g, r) { ground(g, '#e4d6b8'); K.card(g, 14, 6, 152, 56); K.text(g, 'THE MENDED PAGE: ESTIMATE', 90, 10, '#5b4a3a', { align: 'c' }); K.text(g, r.job, 20, 22, K.INK); K.text(g, r.h + ' HOURS AT $' + r.rate, 20, 32, K.INK); K.text(g, 'MATERIALS $' + r.mat, 20, 42, K.INK); K.text(g, 'TOTAL  ?', 160, 52, '#b8342e', { align: 'r' }); } });
}

/* the set piece: Nan's picture book, while she watches */
async function bear(ctx) {
  const qs = []; toast('Nan: "It is called The Bear Who Stayed. The back came off. I can wait."', 'info', 3000);
  try { for (const [id, tag] of [['collate', 'bind_bench'], ['sew', 'bind_bench'], ['press', 'bind_press']]) { await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data: { bear: 1 } }); if (q === null || q === undefined) { toast('The bear book is still on the bench: the ticket stays.', 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(q >= .85 ? 'Nan opens it flat on the counter. She does not say anything. She does not need to.' : 'Ms. Finch: "It will hold. I shall ease the joint a little before she takes it."', q >= .85 ? 'good' : 'info', 3200); return q;
}

const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Bindery Hand', does: 'Collate the signatures, sew them on the frame and bring the press down', welcome: { by: 'tbrask', text: 'I am Teodor. I will show you the frame. She shows you the press. Nobody shows you how to keep clean. It cannot be done.' }, tease: [
      { who: 'odalys', text: 'Tears are mended with tissue and wheat paste. Foxing is left alone. Knowing which is which comes next.' }, { who: 'tbrask', text: 'She cuts a whole cover from one piece. Measures twice. I measure once and cry.' }, { who: 'ewhitlow', text: 'One day you may be allowed near the gold. I shall leave the building.' }] },
    { name: 'Sewer and Forwarder', does: 'Mend the tears and cut the cover by measure', welcome: { by: 'odalys', text: 'Forwarding. You mend now, and you cut. Tears get paste. Foxing gets respect. I will show you the difference.' }, tease: [
      { who: 'odalys', text: 'Gold. Hot brass, one breath per letter. A finisher does it. You are nearly a finisher.' }, { who: 'ewhitlow', text: 'I am told you will be quoting me prices soon. I shall dispute them, affectionately.' }] },
    { name: 'Finisher', does: 'Tool the title in gold and price the job', welcome: { by: 'odalys', text: 'Finisher. The gold and the estimates are yours. Breathe out before the letter, never during.' } }],
  tasks: [{ id: 'bear_book', name: 'Nan\'s Picture Book', station: 'bind_bench', minutes: 10, anim: 'work', bonus: 2.5, tier: 1, countsAs: 3 }, { id: 'price_job', name: 'Price a Job', station: 'bind_counter', minutes: 4, anim: 'stand', bonus: 1.25, tier: 3 }],
  sets: { bear: 'Nan\'s Picture Book' },
  firstDay: { by: 'odalys', hello: 'First day. Clean hands, short nails, no hurry. Teodor has the frame ready. I will be at the press.',
    phases: { open: 'Collation first. A to the end. Then the frame.', build: 'Sewing. Round each tape. Snug, never tight.', rush: 'A child with a picture book. She will not leave it. Work as if she were watching, because she is.', lull: 'The quiet part. Shelve what is finished, by the day it is promised.', close: 'Press the last one and leave it under weight overnight.' }, bye: 'Good. Wash the paste off before it sets. Tomorrow.' },
  games: {
    collate: { teach: { by: 'tbrask', lines: ['Each bundle of pages has a letter at the foot.', 'Tap them in order: A, B, C and on.', 'Out of order and the story is, too.'] }, title: 'Collate the Signatures', hint: 'Tap the signatures in order, A first.', tier: 1, make: collateGame },
    sew: { teach: { by: 'tbrask', lines: ['The needle runs along the spine.', 'Tap STITCH as it reaches the white tape.', 'Too early or late and the stitch sits slack.'] }, title: 'Sew on the Frame', hint: 'Stitch just as the needle reaches the white tape.', tier: 1, make: sewGame },
    press: { teach: { by: 'odalys', lines: ['Hold the wheel to bring the press down.', 'Let go when the mark is in the gold band.', 'A sigh is right. A squeak is too far.'] }, title: 'The Nipping Press', hint: 'Hold the wheel. Let go in the gold band.', tier: 1, make: pressGame },
    mend: { teach: { by: 'odalys', lines: ['A tear is a jagged line. Tap each one.', 'Brown spots are foxing. Leave them.', 'Paste where it is torn, nowhere else.'] }, title: 'Mend the Tears', hint: 'Tap the tears. Leave the brown foxing.', tier: 2, make: mendGame },
    leather: { teach: { by: 'odalys', lines: ['One piece: board, spine, board.', 'Add 4 for the turn-ins at the edges.', 'Twice the width, plus spine, plus 4.'] }, title: 'Cut the Cover', hint: 'Twice the board width + the spine + 4.', tier: 2, make: leatherGame },
    gold: { teach: { by: 'odalys', lines: ['The hot tool travels along the spine.', 'Tap STAMP when it is square over the letter.', 'Breathe out first. One letter at a time.'] }, title: 'Tool the Title', hint: 'Stamp when the tool sits over the next letter.', tier: 3, make: goldGame },
    quote: { teach: { by: 'odalys', lines: ['Hours times the bench rate.', 'Then add the materials once.', 'Mr. Whitlow adds it up himself. Be right.'] }, title: 'Price the Job', hint: 'Hours x rate, plus materials.', tier: 3, make: quoteGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game, any: 1 }, so))] }) }, o);
    const fill = { id: 'fill', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1) % 4; return n === 1 ? { title: 'A prayer book in loose leaves', steps: [s('collate', { game: 'collate' })] } : n === 2 ? { title: 'The next one for the frame', steps: [s('sew_book', { game: 'sew' })] } : n === 3 ? { title: 'Out of the frame, into the press', steps: [s('press_book', { game: 'press' })] } : { title: 'Finished books for the shelf', steps: [s('shelve_done')] }; } };
    return [
      { id: 'open', name: 'The morning collation', share: .16, say: 'Ms. Finch: "Hands. Again, with soap. Then the collation."', must: [one('coll', 'collate', 'collate', 'Collate the atlas that came in loose'), one('sew1', 'sew_book', 'sew', 'Sew it on the frame')] },
      { id: 'build', name: 'Sewing', share: .22, say: 'Teodor: "I will be marbling. If the cat comes in, the cat was never here."', stream: [one('sew', 'sew_book', 'sew', () => K.pick(['A cookbook that lived by a stove', 'A hymn book, much sung from', 'A diary. Do not read it.']), { every: [55, 75], first: 4 }), one('press', 'press_book', 'press', 'Yesterday\'s sewing wants pressing', { every: [300, 300], first: 26, limit: 1 }), one('mend', 'mend_page', 'mend', 'A map torn along the fold', { tier: 2, every: [300, 300], first: 50, limit: 1 }), fill] },
      { id: 'rush', name: 'A picture book', share: .24, say: 'Nan: "I can wait a long time. I waited for a tooth."', stream: [
        { id: 'bear', every: [300, 300], first: 3, limit: 1, make: () => ({ title: 'The Bear Who Stayed: Nan will wait', steps: [s('bear_book', { run: bear, as: 'bear' })] }) }, one('cut', 'cut_leather', 'leather', 'Cut the cover for the atlas', { tier: 2, every: [300, 300], first: 60, limit: 1 }), fill] },
      { id: 'lull', name: 'The quiet finishing', share: .2, say: 'Mr. Whitlow: "Do not let anybody breathe on it."', stream: [
        one('gold', 'gold_title', 'gold', 'Tool the title on the Whitlow order', { tier: 3, every: [300, 300], first: 4, limit: 1 }), one('quote', 'price_job', 'quote', 'Mr. Whitlow would like an estimate', { tier: 3, every: [300, 300], first: 34, limit: 1 }),
        one('mend2', 'mend_page', 'mend', 'A songbook with a torn corner', { tier: 2, every: [300, 300], first: 16, limit: 1 }), one('coll2', 'collate', 'collate', 'A box of loose sermons', { every: [300, 300], first: 8, limit: 1 }), fill] },
      { id: 'close', name: 'The closing shelf', share: .18, say: 'Ms. Finch: "Press the last one. Leave it under weight. Wash the paste off before it sets."', must: [one('last', 'press_book', 'press', 'The last one into the press'), t >= 3 ? one('est', 'price_job', 'quote', 'Tomorrow\'s estimates') : { id: 'shelf', make: () => ({ title: 'Shelve by the day promised', steps: [s('shelve_done')] }) }], stream: [fill] }];
  },
  goals: [
    { id: 'order', text: 'Every book collated in order', bonus: 4, test: q => q.count('collate') > 0 && q.min('collate') >= .75 },
    { id: 'bear', text: 'Nan\'s book: 2 stars or better', bonus: 5, test: q => q.count('bear') > 0 && q.min('bear') >= .55 },
    { id: 'sigh', text: 'The press sighed, never squeaked', bonus: 4, test: q => q.count('press') > 0 && q.min('press') >= .5 },
    { id: 'snug', text: 'Stitches snug on the tapes', bonus: 3, test: q => q.count('sew') > 0 && q.avg('sew') >= .8 },
    { id: 'lists', text: 'Opened and closed properly', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'fox', tier: 2, text: 'No foxing pasted over', bonus: 4, test: q => q.count('mend') > 0 && q.min('mend') >= .9 },
    { id: 'gold', tier: 3, text: 'A title in a straight line', bonus: 4, test: q => q.count('gold') > 0 && q.min('gold') >= .8 }],
  pace: 3,
};
export const order = 132;
const BYE = {
  collate: ['In order, A to the end. It will read as it was written.', 'Teodor: "Chapter three is now before chapter one. Bold."'],
  sew: ['Ms. Finch counts the tapes. Every one, snug.', 'Ms. Finch: "Slack. It will gape. Unpick it, kindly."'],
  press: ['A sigh. Exactly a sigh.', 'Ms. Finch: "That was a squeak. Books remember."'],
  mend: ['Every tear closed. The foxing left in peace.', 'Ms. Finch: "You pasted the foxing. It was not hurt, only old."'],
  leather: ['Ms. Finch: "Measured twice. Cut once. Good."', 'Teodor: "Short. That is now a very handsome bookmark."'],
  gold: ['The title sits straight, and shines.', 'Mr. Whitlow has to sit down. The E is on the slant.'],
  quote: ['Mr. Whitlow adds it himself, twice. "Correct. Hm."', 'Ms. Finch: "We would be paying HIM. Add it again."'],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
