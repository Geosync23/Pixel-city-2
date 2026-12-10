// drafter.js — the ARCHITECT'S DRAFTER at Quoin & Lintel (the Net Loft, Dock St; data: story/newjobs/_drafter.js). Worker C, round 2.
//
// DESIGN. The fantasy: a line you draw today is a wall somebody leans on in two years. Core loop at your cubicle's drawing board: the wall (drag its end to the
// point the brief gives), the scale (how long is 4 m on a 1:50 sheet) and the symbols (read a plan as a builder reads it). Tier 2 (Drafter) is where drawings meet
// bodies: the stair that must fit (enough steps that no riser is too high) and the door that swings into something. Tier 3 (Project architect) has an office of
// its own: the review against the brief with the door shut (approve it or send it back), and the client walk-through at the big table, room by room in their order.
import { pick, dial, order as inOrder, drag, paper, officeShift, officeGoals, K, R, box, INK, GOOD, BAD, GOLD, T } from './_office_kit.js';
import { withBye } from './_librarian_base.js';

const BLUE = '#24467a', LINE = '#cfe0f4', grid = g => { R(g, 0, 9, 180, 101, BLUE); for (let x = 10; x < 180; x += 10) R(g, x, 9, 1, 101, '#2c5290'); for (let y = 10; y < 110; y += 10) R(g, 0, y, 180, 1, '#2c5290'); };
const seg = (g, a, b, col) => K.line(g, a[0], a[1], b[0], b[1], col || LINE);
const arc = (g, cx, cy, r) => { for (let k = 0; k <= r * 2; k++) { const t = k / (r * 2) * Math.PI / 2; R(g, Math.round(cx + Math.cos(t) * r), Math.round(cy - Math.sin(t) * r), 1, 1, LINE); } };   /* a door's quarter circle: up and to the right of its hinge */

function trace(E, ctx) {
  return drag(E, { n: 3, time: 11, cap: 'Drag the open end of the wall onto the point the brief marks.',
    make() { const a = [K.irnd(2, 5) * 10, K.irnd(3, 8) * 10], to = [K.irnd(9, 16) * 10, K.irnd(2, 9) * 10]; return { a, to, p: [K.irnd(7, 15) * 10 + 4, K.irnd(3, 8) * 10 + 6], tol: ctx.level >= 3 ? 4 : 6, len: (Math.hypot(to[0] - a[0], to[1] - a[1]) / 20).toFixed(1) }; },
    draw(g, r, S) { grid(g); K.ring(g, r.to[0], r.to[1], 4, GOLD); R(g, r.to[0] - 1, r.to[1] - 1, 2, 2, GOLD); T(g, r.len + ' M', r.to[0] + 6, r.to[1] - 8, GOLD); seg(g, r.a, r.p); seg(g, [r.a[0], r.a[1] + 1], [r.p[0], r.p[1] + 1]); box(g, r.a[0] - 2, r.a[1] - 2, 5, 5, LINE); box(g, r.p[0] - 3, r.p[1] - 3, 7, 7, r.held ? GOLD : '#fff'); },
    good: r => r.len + ' M. ON THE POINT.', bad: () => 'OFF THE POINT' });
}

function scale(E, ctx) {
  return dial(E, { n: 3, time: 16, cap: 'How long is the wall on paper? Metres times 1000, divided by the scale.',
    make() { const sc = K.pick(ctx.level >= 2 ? [50, 100, 20] : [50, 100]), m = K.pick(sc === 20 ? [1, 2, 3] : [2, 3, 4, 5, 6]), target = m * 1000 / sc; return { sc, m, target, v: Math.max(10, target + K.pick([-30, -20, 20, 30])), step: 10, lo: 0, tol: 10, ok: 'DRAW' }; },
    draw(g, r) { grid(g); paper(g, 6, 13, 110, 34, 'THE BRIEF', '#6a4028'); T(g, 'WALL: ' + r.m + ' METRES', 10, 26, INK); T(g, 'SHEET SCALE 1:' + r.sc, 10, 34, INK); const w = Math.min(160, r.v * .8); R(g, 10, 62, w, 2, LINE); R(g, 10, 58, 1, 10, LINE); R(g, 10 + w, 58, 1, 10, LINE); T(g, r.v + ' MM', 10 + w / 2, 70, '#fff', { align: 'c', s: 2 }); T(g, '10 MM A STEP', 6, 96, LINE); },
    good: r => r.target + ' MM. TRUE TO SCALE.', bad: r => 'IT IS ' + r.target + ' MM' });
}

const SYM = [['DOOR', (g, x, y) => { R(g, x, y + 30, 30, 2, LINE); arc(g, x, y + 30, 30); R(g, x, y, 2, 30, '#fff'); }], ['WINDOW', (g, x, y) => { R(g, x - 4, y + 12, 40, 2, LINE); R(g, x - 4, y + 18, 40, 2, LINE); R(g, x - 4, y + 12, 2, 8, LINE); R(g, x + 34, y + 12, 2, 8, LINE); R(g, x - 4, y + 15, 40, 1, '#fff'); }],
  ['STAIR', (g, x, y) => { for (let k = 0; k < 6; k++) R(g, x + k * 6, y, 1, 30, LINE); R(g, x, y, 31, 1, LINE); R(g, x, y + 30, 31, 1, LINE); K.line(g, x + 2, y + 15, x + 28, y + 15, '#fff'); K.line(g, x + 28, y + 15, x + 23, y + 11, '#fff'); K.line(g, x + 28, y + 15, x + 23, y + 19, '#fff'); }],
  ['SINK', (g, x, y) => { box(g, x, y + 4, 32, 22, BLUE); R(g, x, y + 4, 32, 1, LINE); R(g, x, y + 25, 32, 1, LINE); R(g, x, y + 4, 1, 22, LINE); R(g, x + 31, y + 4, 1, 22, LINE); K.ring(g, x + 16, y + 15, 7, LINE); R(g, x + 15, y + 6, 2, 5, '#fff'); }]];
function symbols(E, ctx) {
  return pick(E, { n: 4, time: 8, cap: 'What does the symbol mean on a plan?',
    make() { const k = K.irnd(0, 3), L = K.shuffle([0, 1, 2, 3]); return { k, opts: L.map((q, i) => ({ r: [3 + i * 44, 91, 42, 15], label: SYM[q][0], ok: q === k })) }; },
    draw(g, r) { grid(g); R(g, 60, 20, 60, 60, BLUE); SYM[r.k][1](g, 74, 34); },
    good: r => 'A ' + SYM[r.k][0] + '. YES.', bad: r => 'THAT IS A ' + SYM[r.k][0] });
}

function dims(E, ctx) {
  return dial(E, { n: 3, time: 16, cap: 'One dimension is missing. The parts must add up to the whole wall. Set it.',
    make() { const a = K.irnd(8, 30) * 10, b = K.irnd(8, 30) * 10, c = K.irnd(8, 30) * 10, miss = K.irnd(0, 2), P = [a, b, c]; return { P, miss, tot: a + b + c, target: P[miss], v: Math.max(10, P[miss] + K.pick([-40, -20, 20, 30])), step: 10, lo: 10, tol: 10, ok: 'WRITE' }; },
    draw(g, r) { grid(g); const x0 = 14, W = 152, sc = W / r.tot; let x = x0; R(g, x0, 40, W, 3, LINE); R(g, x0, 34, 1, 14, LINE); r.P.forEach((v, k) => { const w = v * sc; R(g, Math.round(x + w), 34, 1, 14, LINE); T(g, k === r.miss ? '?' : v, x + w / 2, 26, k === r.miss ? GOLD : LINE, { align: 'c' }); x += w; });
      R(g, x0, 56, W, 1, LINE); R(g, x0, 53, 1, 7, LINE); R(g, x0 + W, 53, 1, 7, LINE); T(g, 'WHOLE WALL ' + r.tot + ' CM', 90, 62, '#fff', { align: 'c' }); T(g, 'MISSING', 8, 78, LINE); T(g, r.v + ' CM', 8, 86, '#fff', { s: 2 }); },
    good: r => r.target + ' CM. THE CHAIN CLOSES.', bad: r => 'THE MISSING PART IS ' + r.target + ' CM' });
}

function stairs(E, ctx) {
  return dial(E, { n: 3, time: 18, cap: 'Add steps until no riser is higher than the limit. As few steps as will do.',
    make() { const H = K.pick([252, 270, 280, 300, 315]), max = ctx.level >= 3 ? K.pick([17, 18]) : 18, target = Math.ceil(H / max); return { H, max, target, v: target + K.pick([-4, -3, 2, 3]), step: 1, lo: 8, hi: 22, tol: 1, ok: 'BUILD' }; },
    draw(g, r) { grid(g); const n = r.v, w = 120 / n, h = 66 / n, rise = r.H / n, bad = rise > r.max; for (let k = 0; k < n; k++) R(g, 8 + Math.round(k * w), 82 - Math.round((k + 1) * h), Math.ceil(w) + 1, Math.round((k + 1) * h), bad ? '#a05050' : '#7aa0d0'); R(g, 8, 82, 126, 1, LINE); R(g, 132, 16, 1, 66, LINE);
      T(g, 'FLOOR TO FLOOR ' + r.H + ' CM', 60, 13, LINE); T(g, n + ' STEPS', 140, 30, '#fff'); T(g, 'RISER', 140, 44, LINE); T(g, rise.toFixed(1), 140, 52, bad ? '#ff8a7a' : '#7ae08a', { s: 2 }); T(g, 'MAX ' + r.max, 140, 68, GOLD); },
    good: r => r.target + ' STEPS. AN EASY CLIMB.', bad: r => 'IT WANTS ' + r.target + ' STEPS' });
}

function clash(E, ctx) {
  const OB = ['WC', 'BED', 'RAD', 'SINK'];
  return pick(E, { n: 3, time: 12, cap: 'One door swings into something. Tap that door.',
    make() { const bad = K.irnd(0, 3); return { bad, ob: K.shuffle(OB.slice()), opts: [0, 1, 2, 3].map(k => ({ r: [8 + (k % 2) * 86, 14 + Math.floor(k / 2) * 46, 78, 42], ok: k === bad })) }; },
    draw(g, r) { grid(g); r.opts.forEach((q, k) => { const [x, y, w, h] = q.r; R(g, x, y, w, h, '#1c3a68'); R(g, x, y, w, 1, LINE); R(g, x, y + h - 1, w, 1, LINE); R(g, x, y, 1, h, LINE); R(g, x + w - 1, y, 1, h, LINE); arc(g, x + 6, y + h - 2, 26); R(g, x + 6, y + h - 28, 2, 26, '#fff');
      const hit = k === r.bad, ox = hit ? x + 16 : x + 46, oy = hit ? y + h - 18 : y + 6; box(g, ox, oy, 22, 12, '#e8dcc4'); T(g, r.ob[k], ox + 11, oy + 4, INK, { align: 'c' }); }); },
    good: r => 'THE DOOR HITS THE ' + r.ob[r.bad], bad: r => 'IT WAS THE ONE BY THE ' + r.ob[r.bad] });
}

function review(E, ctx) {
  const WANT = [['BEDROOMS', 2, 4], ['BATHS', 1, 2], ['STOREYS', 1, 3], ['PARKING', 0, 2]];
  return pick(E, { n: 3, time: 14, cap: 'The brief against the drawing. If every line matches, approve. If not, send it back.',
    make() { const rows = WANT.map(w => { const v = K.irnd(w[1], w[2]); return [w[0], v, v]; }), wrong = Math.random() < .55, k = K.irnd(0, 3); if (wrong) rows[k][2] += rows[k][2] > WANT[k][1] ? -1 : 1; return { rows, wrong, k, opts: [{ r: [20, 90, 64, 17], label: 'APPROVE', ok: !wrong }, { r: [96, 90, 64, 17], label: 'SEND BACK', ok: wrong }] }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#6a4028'); paper(g, 6, 12, 80, 72, 'THE BRIEF', '#3a4a6a'); paper(g, 94, 12, 80, 72, 'THE DRAWING', BLUE); r.rows.forEach((q, k) => { T(g, q[0], 10, 27 + k * 14, '#8a8272'); T(g, q[1], 78, 27 + k * 14, INK, { align: 'r' }); T(g, q[0], 98, 27 + k * 14, '#8a8272'); T(g, q[2], 166, 27 + k * 14, S.fb > 0 && r.wrong && k === r.k ? BAD : INK, { align: 'r' }); }); },
    good: r => r.wrong ? 'BACK IT GOES: ' + r.rows[r.k][0] : 'MATCHES. SIGNED OFF.', bad: r => r.wrong ? 'THE ' + r.rows[r.k][0] + ' WERE WRONG' : 'IT WAS RIGHT. A DAY LOST.' });
}

const ROOMS = [['HALL', 10, 60, 40, 30], ['KITCHEN', 54, 60, 52, 30], ['LIVING', 10, 24, 60, 32], ['STUDY', 74, 24, 32, 32], ['GARDEN', 112, 24, 58, 66]];
function walk(E, ctx) {
  return inOrder(E, { n: 2, time: 18, cap: 'Walk the client through the plan in the order they ask.',
    make() { const seq = K.sample([0, 1, 2, 3, 4], ctx.level >= 4 ? 4 : 3); return { items: ROOMS.map(q => ({ r: [q[1], q[2], q[3], q[4]] })), seq }; },
    draw(g, r) { grid(g); ROOMS.forEach((q, k) => { const inn = r.in.includes(k); R(g, q[1], q[2], q[3], q[4], inn ? '#3f6aa8' : k === 4 ? '#2f6a4a' : '#1c3a68'); R(g, q[1], q[2], q[3], 1, LINE); R(g, q[1], q[2] + q[4] - 1, q[3], 1, LINE); R(g, q[1], q[2], 1, q[4], LINE); R(g, q[1] + q[3] - 1, q[2], 1, q[4], LINE); T(g, q[0], q[1] + q[3] / 2, q[2] + q[4] / 2 - 2, '#fff', { align: 'c' }); });
      T(g, '"' + r.seq.map(k => ROOMS[k][0]).join(', THEN ') + '"', 90, 13, GOLD, { align: 'c' }); T(g, 'STOP ' + Math.min(r.seq.length, r.done + 1) + ' OF ' + r.seq.length, 90, 98, LINE, { align: 'c' }); },
    good: () => 'THEY SAW IT AS A HOUSE', bad: () => 'NOT THE WAY THEY ASKED' });
}

const SPEC = {
  job: 'drafter',
  tiers: [
    { name: 'Junior drafter', does: 'Draw walls to the brief, work to scale, read the symbols',
      tease: [{ who: 'magda_plan', text: 'A stair is arithmetic you climb. You will draw them when I trust your sums.' }, { who: 'teo_lintel', text: 'Wait till you draw a door that opens into a toilet. Everybody does one.' },
        { who: 'iris_quoin', text: 'Drafters check where doors swing. Juniors draw the walls the doors hang in.' }, { who: 'winnie_abernathy', text: 'Will you be the one who draws my staircase, dear? I want it grand.' }] },
    { name: 'Drafter', does: 'Stairs that fit and doors that do not clash', welcome: { by: 'magda_plan', text: 'Stairs and doors: where a drawing meets knees and elbows. Watch me do one, then you.' },
      tease: [{ who: 'iris_quoin', text: 'A project architect signs drawings off. Behind a door. I have one spare.' }, { who: 'teo_lintel', text: 'The mezzanine has a room with nobody in it. Just saying.' },
        { who: 'magda_plan', text: 'Walking a client through a plan is theatre. You will learn it upstairs.' }, { who: 'iris_quoin', text: 'Soon you say yes or no to other people\'s lines. It is harder than drawing.' }] },
    { name: 'Project architect', does: 'In your own office: review drawings against the brief, walk the client through', welcome: { by: 'iris_quoin', text: 'Your own office: the mezzanine room, up the little stair. Reviews happen with the door shut.' } },
  ],
  firstDay: { by: 'iris_quoin', hello: 'This board is yours: the board tilts, the lamp bends. Today we go slowly.', phases: { open: 'A wall first. Drag its end onto the gold point.', morning: 'Now scale. Metres become millimetres. Take your time.', midday: 'Symbols after lunch. Read the plan like a builder.', rush: 'Two in a row now: a wall, then its symbols.', close: 'Pencils down. A clean board tonight is a clear head tomorrow.' }, bye: 'Straight lines and no smudges. You may come back.' },
  tasks: [],
  games: {
    trace: { title: 'The Wall', hint: 'Drag the wall\'s end to the gold point.', tier: 1, teach: { by: 'magda_plan', lines: ['The gold ring is where the brief wants the wall.', 'Drag the white end of the line onto it.', 'Let go when it sits on the point.'] }, make: trace },
    scale: { title: 'To Scale', hint: 'Metres x 1000, divided by the scale.', tier: 1, teach: { by: 'magda_plan', lines: ['At 1:50, one metre is 20 mm on paper.', 'At 1:100, one metre is 10 mm.', 'Use - and + to the right length, then DRAW.'] }, make: scale },
    symbols: { title: 'Read the Plan', hint: 'Name the symbol.', tier: 1, teach: { by: 'teo_lintel', lines: ['A quarter circle is a door and its swing.', 'Three thin lines in a wall: a window.', 'A row of bars with an arrow: stairs, going up.'] }, make: symbols },
    dims: { title: 'The Missing Dimension', hint: 'The parts must add up to the whole. Set the missing one.', tier: 1, teach: { by: 'magda_plan', lines: ['A wall is drawn in three parts. One has no number.', 'The whole wall less the two you know is the third.', 'Use - and + to that number. Then WRITE.'] }, make: dims },
    stairs: { title: 'The Stair', hint: 'Fewest steps with no riser over the limit.', tier: 2, teach: { by: 'magda_plan', lines: ['Height divided by steps is the riser.', 'Add steps until the riser turns green.', 'Then stop: every extra step costs floor.'] }, make: stairs },
    clash: { title: 'Door Swings', hint: 'Tap the door that hits something.', tier: 2, teach: { by: 'teo_lintel', lines: ['The curve is where the door travels.', 'Nothing may stand inside that curve.', 'Tap the room where something does.'] }, make: clash },
    review: { title: 'The Review', hint: 'Brief and drawing: approve or send back.', tier: 3, teach: { by: 'iris_quoin', lines: ['Shut the door. Read the brief line by line.', 'Every number on the drawing must match.', 'One wrong: SEND BACK. All right: APPROVE.'] }, make: review },
    walk: { title: 'The Walk-Through', hint: 'Tap the rooms in the order the client asks.', tier: 3, teach: { by: 'iris_quoin', lines: ['The client says where they want to go.', 'Tap those rooms in their order, not yours.', 'They are buying a walk, not a drawing.'] }, make: walk },
  },
  shift: (level, h) => officeShift(h, { piece: 'Mrs. Abernathy has had another idea',
    ph: [['open', 'Sharpen up', 'Magda: "Sharp pencil, clean hands. Then we draw."'], ['morning', 'On the board', 'Teo: "The model shop needs the walls by eleven. No pressure. Some pressure."'], ['midday', 'Before lunch', 'Iris: "Measure twice. Lunch once."'], ['rush', 'The afternoon issue', 'Iris: "The drawings go out at four. As they are."'], ['close', 'Pencils down', 'Magda: "Cover the board. Dust is the enemy of a line."']],
    g: { a: { task: 'draw_wall', game: 'trace', titles: ['A wall for the Abernathy house', 'Move the kitchen wall', 'The boundary line'] }, g: { task: 'to_scale', game: 'scale', titles: ['Scale the garden wall', 'How long on paper?', 'Teo needs it to scale'] }, b: { task: 'read_plan', game: 'symbols', any: 1, titles: ['Check the builder\'s copy', 'Label the survey', 'An old plan, no key'] },
      h: { task: 'check_dims', game: 'dims', titles: ['A dimension is missing', 'Magda wants the chain closed', 'The survey has a gap'] },
      c: { task: 'fit_stair', game: 'stairs', titles: ['The stair will not fit', 'A grand staircase, she says', 'Stairs to the loft'] }, d: { task: 'door_swings', game: 'clash', any: 1, titles: ['Check the door swings', 'Something is in the way', 'The bathroom doors'] },
      e: { task: 'review_set', game: 'review', titles: ['Review: shut your door'] }, f: { task: 'client_walk', game: 'walk', titles: ['The client walk-through'] } },
    fill: { task: 'roll_plans', titles: ['Roll the old plans', 'Plans back in the tubes', 'Tidy the plan chest'] } }),
  goals: officeGoals({ a: 'trace', b: 'symbols', c: 'stairs', d: 'clash', e: 'review', f: 'walk' }, { day: 'A clean day at the board: 3 stars overall', a: 'Every wall on its point', b: 'Every symbol read right', lists: 'Sharpen up to pencils down: both lists done', c: 'A stair with an easy riser, no step wasted', d: 'No door swings into anything', e: 'The review got it right', f: 'The client walked it in their order' }, 'open', 'close'),
  pace: 2.5,
};

const BYE = {
  dims: ['Magda: "The chain closes. A builder can trust that."', 'Magda: "It does not add up. A wall cannot be two lengths."'],
  trace: ['Magda: "On the point. A wall I can lean on."', 'Magda: "Off the point. Somebody\'s sofa will not fit."'],
  scale: ['Magda: "True to scale. The builder will thank you."', 'Magda: "Metres, a thousand, the scale. Again."'],
  symbols: ['Teo: "You read plans like a builder now."', 'Teo: "That was not a sink. Somebody will plumb a staircase."'],
  stairs: ['Magda: "An easy climb and not a step wasted."', 'Magda: "My knees object. Count the risers again."'],
  clash: ['Teo: "Caught it. Everybody draws one door into a toilet."', 'Teo: "The clash got through. The plumber will ring us."'],
  review: ['Iris: "Right call. That is what the door is for."', 'Iris: "Wrong call. Read the brief with a ruler under it."'],
  walk: ['Iris: "They saw a house, not a drawing. Well walked."', 'Iris: "Their order, not ours. They got lost in the hall."'],
};
export const order = 143;
export function init(G) { G.jobGames.register(withBye(SPEC, BYE)); }
