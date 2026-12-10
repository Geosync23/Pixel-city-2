// copywriter.js — the ADVERTISING COPYWRITER at Loud & Clear (Meridian Twin Towers; data: story/newjobs/_copywriter.js). Worker C, round 2.
//
// DESIGN. The fantasy: nine words that a whole town repeats without knowing who wrote them. Core loop at your cubicle: the fit (which headline both names the
// thing and fits the space), the proof (one wrong word in a line that is about to be printed ten thousand times) and the voice (the same sentence cannot sell a
// bank and a toy shop). Tier 2 (Copywriter) meets the client: "make the logo bigger" (to the size he asked for, by the percentage, without wrecking the page) and
// the thirty-second radio spot (which line goes so that it runs to time). Tier 3 (Senior copywriter) has an office and a pitch room: the rewrite with the door shut
// (shorter, and the fact still in it), and the pitch, where the whole room waits on how long you can hold the pause.
import { pick, dial, drag, hold, meter, paper, officeShift, officeGoals, K, R, box, INK, GOOD, BAD, GOLD, T } from './_office_kit.js';
import { withBye } from './_librarian_base.js';

const RED = '#c0563a', PROD = [['MUSTARD', ['DUNMORE MUSTARD BITES BACK', 'A SANDWICH DESERVES BETTER THAN THIS', 'HOT'], 28], ['FERRY', ['THE FERRY: TWENTY MINUTES OF SEA', 'WHY DRIVE ROUND WHEN YOU CAN SAIL ACROSS THE BAY', 'BOATS ARE NICE'], 34], ['BAKERY', ['BRUNO BAKES AT FOUR SO YOU NEED NOT', 'BREAD', 'OUR BAKERY HAS BEEN BAKING BREAD FOR YEARS AND YEARS'], 36],
  ['SOAP', ['HARBOR SOAP. HANDS LIKE NEW.', 'CLEANLINESS IS A VIRTUE ACCORDING TO MANY PEOPLE', 'IT IS SOAP'], 30], ['TEA', ['MAPLE TEA: PUT THE KETTLE ON', 'A HOT DRINK', 'THE FINEST LEAVES PICKED AND DRIED AND SOLD TO YOU'], 30]];
function fit(E, ctx) {
  return pick(E, { n: 3, time: 13, cap: 'Pick the headline that names the product AND fits the box.',
    make() { const p = K.pick(PROD), L = K.shuffle([0, 1, 2]); return { p, opts: L.map((q, i) => ({ r: [6, 44 + i * 21, 168, 18], q, ok: q === 0 })) }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#f4ecd8'); T(g, 'CLIENT: ' + r.p[0], 6, 13, RED); T(g, 'THE BOX HOLDS ' + r.p[2] + ' LETTERS', 6, 21, INK); R(g, 6, 30, r.p[2] * 4 + 4, 9, '#fff'); R(g, 6, 30, r.p[2] * 4 + 4, 1, INK); R(g, 6, 38, r.p[2] * 4 + 4, 1, INK); R(g, 6, 30, 1, 9, INK); R(g, 9 + r.p[2] * 4, 30, 1, 9, INK);
      r.opts.forEach(o2 => { const s = r.p[1][o2.q], [x, y] = o2.r; box(g, x, y, 168, 18, S.fb > 0 && o2.ok ? '#bfe8b0' : '#fbf7ea'); K.para(g, s, x + 3, y + 3, 40, INK); T(g, s.length, x + 164, y + 11, s.length > r.p[2] ? BAD : '#8a8272', { align: 'r' }); }); },
    good: () => 'IT FITS AND IT SELLS', bad: r => 'TOO LONG, OR IT NAMES NOTHING' });
}

const LINES = [['FRESH BREAD EVERY MORNING', 'MORNIG'], ['THE BEST COFFEE IN THE BAY', 'COFFE'], ['OPEN SEVEN DAYS A WEEK', 'SEVAN'], ['FREE DELIVERY ON TUESDAYS', 'DELIVRY'], ['YOUR FAMILY DESERVES A HOLIDAY', 'FAMLIY'], ['QUALITY YOU CAN TASTE', 'QUALTIY']];
function typo(E, ctx) {
  return pick(E, { n: 4, time: 9, cap: 'It prints tonight. Tap the word that is spelled wrong.',
    make() { const l = K.pick(LINES), words = l[0].split(' '), right = { MORNIG: 'MORNING', COFFE: 'COFFEE', SEVAN: 'SEVEN', DELIVRY: 'DELIVERY', FAMLIY: 'FAMILY', QUALTIY: 'QUALITY' }[l[1]], bad = words.indexOf(right); words[bad] = l[1];
      let x = 10, y = 40; const opts = words.map((w, k) => { const ww = w.length * 8 + 6; if (x + ww > 174) { x = 10; y += 18; } const o2 = { r: [x, y, ww, 15], ok: k === bad, w }; x += ww + 4; return o2; }); return { opts, right }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#2a2733'); T(g, 'PROOF', 90, 14, '#e8c06a', { align: 'c' }); paper(g, 4, 24, 172, 62); r.opts.forEach(o2 => { T(g, o2.w, o2.r[0] + 3, o2.r[1] + 3, S.fb > 0 && o2.ok ? BAD : INK, { s: 2 }); }); T(g, 'TO THE PRINTER AT SIX', 90, 96, '#cfc8b8', { align: 'c' }); },
    good: r => r.right + '. CAUGHT IN TIME.', bad: r => 'IT SHOULD SAY ' + r.right });
}

const VOICE = [['BANK', ['YOUR SAVINGS, SAFE SINCE 1902.', 'STEADY HANDS FOR YOUR MONEY.']], ['TOY SHOP', ['WHEEE! ROBOTS! DINOSAURS! GLITTER!', 'EVERY SHELF IS A BIRTHDAY.']], ['GARAGE', ['WE FIX IT ONCE. IT STAYS FIXED.', 'BRAKES, TYRES, STRAIGHT ANSWERS.']], ['FLORIST', ['SAY IT BEFORE THEY WILT.', 'SOMETHING SOFT FOR A HARD DAY.']]];
function tone(E, ctx) {
  return pick(E, { n: 4, time: 10, cap: 'Whose voice is this? Tap the client the line was written for.',
    make() { const k = K.irnd(0, 3), L = K.shuffle([0, 1, 2, 3]); return { k, line: K.pick(VOICE[k][1]), opts: L.map((q, i) => ({ r: [3 + i * 44, 91, 42, 15], label: VOICE[q][0], ok: q === k })) }; },
    draw(g, r) { R(g, 0, 9, 180, 101, RED); K.bubble(g, 14, 22, 152, K.wrap('"' + r.line + '"', 34), { tail: false }); T(g, 'WHO IS SPEAKING?', 90, 72, '#fff', { align: 'c' }); },
    good: r => 'THE ' + VOICE[r.k][0] + '. YOU CAN HEAR IT.', bad: r => 'THAT IS THE ' + VOICE[r.k][0] });
}

function setline(E, ctx) {
  return drag(E, { n: 3, time: 11, cap: 'Otis has left a gap in the layout. Drag the headline into it, square in the box.',
    make() { const to = [K.irnd(50, 130), K.pick([26, 44, 62, 80])], w = 64; return { to, w, p: [K.irnd(40, 140), to[1] > 50 ? 24 : 92], tol: ctx.level >= 3 ? 4 : 6, grab: 18 }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#3a3644'); paper(g, 10, 12, 160, 92); const [tx, ty] = r.to, w = r.w; box(g, 18, 18, 30, 30, '#e8c06a'); T(g, 'D', 33, 30, INK, { align: 'c' }); for (let y = 54; y < 98; y += 6) if (Math.abs(y - ty) > 9) R(g, 18, y, 140, 2, '#d8d0c0');
      R(g, tx - w / 2, ty - 6, w, 1, RED); R(g, tx - w / 2, ty + 6, w, 1, RED); R(g, tx - w / 2, ty - 6, 1, 13, RED); R(g, tx + w / 2, ty - 6, 1, 13, RED); box(g, r.p[0] - w / 2 + 2, r.p[1] - 4, w - 4, 9, r.held ? GOLD : '#2a2733'); T(g, 'IT BITES BACK', r.p[0], r.p[1] - 2, r.held ? INK : '#fff', { align: 'c' }); },
    good: () => 'SQUARE IN THE BOX', bad: () => 'CROOKED. OTIS WILL SIGH.' });
}

function logo(E, ctx) {
  return dial(E, { n: 3, time: 16, cap: '"Make the logo bigger." By exactly what he asked: not a point more.',
    make() { const base = K.pick(ctx.level >= 3 ? [20, 40] : [20, 30, 40]), pct = K.pick(ctx.level >= 3 ? [25, 50, 75] : [50, 100]), target = base * (1 + pct / 100); return { base, pct, target, v: base, step: 5, lo: 10, hi: 90, tol: 5, ok: 'SHOW' }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#f4ecd8'); paper(g, 6, 12, 92, 72); const s = Math.round(r.v * .55); box(g, 12, 18, s, s, '#e8c06a'); T(g, 'D', 12 + s / 2, 18 + s / 2 - 2, INK, { align: 'c' }); if (18 + s < 74) { R(g, 12, Math.max(22 + s, 58), 80, 2, '#b8b0a0'); R(g, 12, Math.max(27 + s, 63), 62, 2, '#b8b0a0'); R(g, 12, Math.max(32 + s, 68), 74, 2, '#b8b0a0'); } if (s > 46) T(g, 'NO ROOM FOR WORDS', 52, 76, BAD, { align: 'c' });
      K.face(g, 124, 14, 77, r.v >= r.target ? 1 : -1); T(g, 'DUNMORE', 140, 16, INK); K.para(g, '"' + r.pct + '% BIGGER."', 104, 30, 18, RED); T(g, 'WAS ' + r.base, 104, 46, '#8a8272'); T(g, 'NOW ' + r.v, 104, 56, INK, { s: 2 }); },
    good: r => r.target + '. HE IS HAPPY. SO IS THE PAGE.', bad: r => r.base + ' PLUS ' + r.pct + '% IS ' + r.target });
}

const SPOT = [['DUNMORE MUSTARD.', 1], ['MADE ON THE QUAY SINCE 1931.', 1], ['MY GRANDMOTHER SWORE BY IT.', 0], ['IN THREE STRENGTHS.', 0], ['AND ONE YOU WILL REGRET.', 0], ['AT EVERY GROCER IN THE BAY.', 1]];
function trim(E, ctx) {
  return pick(E, { n: 3, time: 15, cap: 'The radio spot must run exactly 30 seconds. Tap the one line to cut. Never the name or where to buy it.',
    make() { const over = K.pick([3, 4]), rows = SPOT.map(l => [l[0], 0, l[1]]), cutK = K.pick([2, 3, 4]); rows.forEach((q, k) => { if (k !== cutK && k !== 5) q[1] = K.irnd(5, 6); }); rows[5][1] = 30 - rows.reduce((a, q) => a + q[1], 0); rows[cutK][1] = over;
      return { rows, cutK, over, opts: rows.map((q, k) => ({ r: [6, 24 + k * 11, 168, 10], ok: k === cutK })) }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#2a2733'); T(g, 'RADIO, 30 SECONDS', 6, 13, '#e8c06a'); T(g, 'RUNS ' + (30 + r.over) + ' S', 174, 13, '#ff8a7a', { align: 'r' }); r.rows.forEach((q, k) => { const y = 24 + k * 11; R(g, 6, y, 168, 10, k % 2 ? '#3a3644' : '#34303e'); T(g, q[0], 9, y + 3, S.fb > 0 && k === r.cutK ? '#ff8a7a' : '#fff'); T(g, q[1] + ' S', 172, y + 3, '#cfc8b8', { align: 'r' }); }); T(g, 'CUT ' + r.over + ' SECONDS', 90, 96, '#cfc8b8', { align: 'c' }); },
    good: () => 'THIRTY SECONDS. ON THE NOSE.', bad: r => 'CUT THE ' + r.rows[r.cutK][1] + ' SECOND LINE' });
}

const NOTES = [['SALE ENDS FRIDAY', ['ENDS FRIDAY. RUN.', 'HURRY, IT IS A SALE!', 'OUR SALE, WHICH IS VERY GOOD, WILL END ON FRIDAY']], ['TWO FOR $5', ['TWO FOR $5. YES, TWO.', 'CHEAP! SO CHEAP!', 'YOU MAY BUY TWO OF THEM FOR ONLY FIVE DOLLARS']], ['OPEN TILL NINE', ['STILL OPEN. TILL NINE.', 'WE NEVER CLOSE EARLY!', 'WE ARE OPEN UNTIL NINE IN THE EVENING EVERY DAY']]];
function rewrite(E, ctx) {
  return pick(E, { n: 3, time: 13, cap: 'The client wants it punchier. Shorter, and the FACT must still be in it.',
    make() { const nt = K.pick(NOTES), L = K.shuffle([0, 1, 2]); return { nt, opts: L.map((q, i) => ({ r: [6, 44 + i * 21, 168, 18], q, ok: q === 0 })) }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#3b2a22'); T(g, 'THE FACT:', 6, 14, '#e8c06a'); T(g, r.nt[0], 6, 22, '#fff', { s: 2 }); T(g, '"MORE PUNCH."', 174, 36, '#ff8a7a', { align: 'r' }); r.opts.forEach(o2 => { const [x, y] = o2.r; box(g, x, y, 168, 18, S.fb > 0 && o2.ok ? '#bfe8b0' : '#fbf7ea'); K.para(g, r.nt[1][o2.q], x + 3, y + 3, 40, INK); }); },
    good: () => 'SHORT, AND THE FACT IS IN IT', bad: () => 'PUNCHY BUT IT SAYS NOTHING, OR TOO LONG' });
}

function pitch(E, ctx) {
  return hold(E, { n: 3, time: 9, cap: 'The pitch. Hold the pause before the line. Let go in the gold: then say it.',
    make() { const lo = K.rnd(.45, .7), w = ctx.level >= 4 ? .1 : .14; return { lo, hi: lo + w, rate: K.rnd(.32, .44), word: 'PAUSE', sd: [1, 2, 3, 4].map(() => K.irnd(1, 4000)), btn: [60, 90, 60, 17] }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#2a2733'); box(g, 20, 48, 140, 10, '#6a4028'); r.sd.forEach((s, k) => K.face(g, 30 + k * 34, 34, s, S.fb > 0 ? (S.ok ? 1 : -1) : r.v > r.lo && r.v < r.hi ? 1 : 0)); box(g, 60, 12, 60, 18, '#fbf7ea'); T(g, S.fb > 0 && S.ok ? 'IT BITES BACK' : r.held ? '. . .' : 'THE LINE', 90, 19, INK, { align: 'c' });
      T(g, 'TOO SOON', 12, 64, '#ff8a7a'); T(g, 'THEY COUGH', 168, 64, '#ff8a7a', { align: 'r' }); meter(g, 12, 73, 156, r, RED); },
    good: () => 'THE ROOM LEANED IN. SOLD.', bad: r => r.v < r.lo ? 'TOO SOON. NO DRUM ROLL.' : 'TOO LONG. SOMEBODY COUGHED.' });
}

const SPEC = {
  job: 'copywriter',
  tiers: [
    { name: 'Junior copywriter', does: 'Fit the headline to the space, proof the line, write in the client\'s voice',
      tease: [{ who: 'otis_clear', text: 'One day you will meet a client. He will say five words. You know the five.' }, { who: 'pim_account', text: 'Copywriters do the radio spots. Thirty seconds. Not thirty-one. I have nightmares.' },
        { who: 'cleo_loud', text: 'WHEN YOU CAN FIT A THOUGHT IN A BOX, I WILL LET YOU NEAR MR. DUNMORE.' }, { who: 'dunmore', text: 'Are you the one who will make my logo bigger? Somebody must.' }] },
    { name: 'Copywriter', does: 'The client\'s logo, bigger by exactly what he asked; the radio spot cut to thirty seconds', welcome: { by: 'pim_account', text: 'You meet clients now. Breathe. He will say "bigger". We give him exactly bigger. I will be beside you.' },
      tease: [{ who: 'cleo_loud', text: 'SENIORS PITCH. IN THE PITCH ROOM. THE PAUSE IS EVERYTHING.' }, { who: 'otis_clear', text: 'There is an empty corner office. Cleo measured you for the door with her eyes.' },
        { who: 'pim_account', text: 'A senior rewrites with the door shut. I can hear the typing through it. Soothing.' }, { who: 'cleo_loud', text: 'THE CORNER OFFICE IS EMPTY. I SAY NO MORE.' }] },
    { name: 'Senior copywriter', does: 'In your own office: the rewrite that keeps the fact; in the pitch room: the pitch', welcome: { by: 'cleo_loud', text: 'YOUR OWN OFFICE: THE CORNER OFFICE AT THE END OF THE STUDIO. SHUT IT TO WRITE. OPEN IT TO BRAG.' } },
  ],
  firstDay: { by: 'cleo_loud', hello: 'THIS IS YOUR CUBICLE. YOUR NAME IS ON IT IN A FONT I CHOSE. TODAY NOBODY RUSHES YOU.', phases: { open: 'A HEADLINE FIRST. IT MUST NAME THE THING AND FIT THE BOX.', morning: 'NOW PROOF IT. ONE WRONG WORD, TEN THOUSAND COPIES.', midday: 'VOICES AFTER LUNCH. A BANK DOES NOT GIGGLE.', rush: 'TWO TOGETHER: THE HEADLINE, THEN WHOSE VOICE IT IS.', close: 'PENS DOWN. GOOD. YOU DID NOT USE THE WORD "SOLUTIONS".' }, bye: 'A WHOLE DAY AND NOT ONE CLICHE. COME BACK TOMORROW.' },
  tasks: [],
  games: {
    fit: { title: 'The Headline', hint: 'Names the product and fits the box.', tier: 1, teach: { by: 'otis_clear', lines: ['The box holds so many letters. No more.', 'The number on each line is its length.', 'Pick the one that fits and names the product.'] }, make: fit },
    typo: { title: 'The Proof', hint: 'Tap the word that is spelled wrong.', tier: 1, teach: { by: 'pim_account', lines: ['It goes to the printer tonight.', 'Read every word, letter by letter.', 'Tap the one that is wrong. Please. I beg you.'] }, make: typo },
    tone: { title: 'Whose Voice?', hint: 'Tap the client the line was written for.', tier: 1, teach: { by: 'cleo_loud', lines: ['A BANK IS CALM. A TOY SHOP SHOUTS.', 'READ THE LINE OUT LOUD IN YOUR HEAD.', 'TAP THE CLIENT WHO WOULD SAY IT.'] }, make: tone },
    setline: { title: 'Set the Line', hint: 'Drag the headline into the red box.', tier: 1, teach: { by: 'otis_clear', lines: ['The red box is where the headline goes.', 'Drag the dark strip with the words into it.', 'Let go when it sits square inside.'] }, make: setline },
    logo: { title: 'Make the Logo Bigger', hint: 'Bigger by exactly the percentage.', tier: 2, teach: { by: 'otis_clear', lines: ['He names a percentage. Work it out.', 'Use - and + to that size. No further.', 'Too big and there is no room for your words.'] }, make: logo },
    trim: { title: 'Thirty Seconds', hint: 'Tap the one line to cut.', tier: 2, teach: { by: 'pim_account', lines: ['Top right: how long it runs now.', 'One line is exactly the overrun. Cut that one.', 'Never the name. Never where to buy it.'] }, make: trim },
    rewrite: { title: 'More Punch', hint: 'Shorter, with the fact still in it.', tier: 3, teach: { by: 'cleo_loud', lines: ['SHUT THE DOOR. READ THE FACT AT THE TOP.', 'ONE REWRITE IS SHORT AND KEEPS THE FACT.', 'ONE SHOUTS AND SAYS NOTHING. NOT THAT ONE.'] }, make: rewrite },
    pitch: { title: 'The Pitch', hint: 'Hold the pause. Let go in the gold.', tier: 3, teach: { by: 'cleo_loud', lines: ['HOLD PAUSE AND THE SILENCE GROWS.', 'LET GO IN THE GOLD AND THE LINE LANDS.', 'TOO SOON IS FLAT. TOO LATE, THEY COUGH.'] }, make: pitch },
  },
  shift: (level, h) => officeShift(h, { piece: 'Mr. Dunmore is in reception. Unannounced.',
    ph: [['open', 'Coffee and briefs', 'Cleo: "GOOD MORNING. WHO HAS AN IDEA. ANYBODY. ANYTHING."'], ['morning', 'First drafts', 'Otis: "I have drawn the box. Now somebody has to fill it."'], ['midday', 'Before lunch', 'Pim: "The client rang. Then he rang again to check I got the first call."'], ['rush', 'The afternoon deadline', 'Cleo: "IT GOES TO THE PRINTER AT SIX. AS IT IS."'], ['close', 'Pens down', 'Otis: "Good lines today. I only crossed out two of them."']],
    g: { a: { task: 'write_headline', game: 'fit', titles: ['A headline for the quarter page', 'Otis has drawn a small box', 'The poster needs a line'] }, g: { task: 'proof_line', game: 'typo', any: 1, titles: ['Proof it before it prints', 'Pim cannot look at it again', 'The proof from the printer'] }, b: { task: 'find_voice', game: 'tone', titles: ['Whose voice is this?', 'Sort the drafts by client', 'The lines got mixed up'] },
      h: { task: 'set_line', game: 'setline', titles: ['Set the line in Otis\'s layout', 'The headline needs placing', 'Paste-up for the quarter page'] },
      c: { task: 'bigger_logo', game: 'logo', any: 1, titles: ['Mr. Dunmore has a note', '"Make the logo bigger"', 'The mustard man, line one'] }, d: { task: 'radio_spot', game: 'trim', titles: ['The radio spot runs long', 'Thirty seconds, not thirty-four', 'Cut it to time'] },
      e: { task: 'rewrite_line', game: 'rewrite', titles: ['"More punch": shut your door'] }, f: { task: 'the_pitch', game: 'pitch', titles: ['The pitch: the pitch room is waiting'] } },
    fill: { task: 'file_proofs', titles: ['File the old proofs', 'Proofs to the plan chest', 'Tidy the reference shelf'] } }),
  goals: officeGoals({ a: 'fit', b: 'tone', c: 'logo', d: 'trim', e: 'rewrite', f: 'pitch' }, { day: 'A day without a cliche: 3 stars overall', a: 'Every headline fits and sells', b: 'Every line in the right voice', lists: 'Coffee and briefs to pens down: both lists done', c: 'The logo exactly as big as he asked', d: 'The spot on thirty seconds', e: 'Punchier, and the fact survived', f: 'The pause landed every time' }, 'open', 'close'),
  pace: 2.5,
};

const BYE = {
  setline: ['Otis: "Square in the box. I could not have placed it better."', 'Otis: "It is crooked. I will know. I always know."'],
  fit: ['Otis: "It fits my box. I did not have to redraw anything."', 'Otis: "Too long, or it sells nothing. The box does not stretch."'],
  typo: ['Pim: "Caught. I can breathe again. Thank you."', 'Pim: "It printed. Ten thousand copies. I need to sit down."'],
  tone: ['Cleo: "YES. YOU CAN HEAR WHO IS TALKING."', 'Cleo: "A BANK DOES NOT SAY WHEEE. LISTEN HARDER."'],
  logo: ['Otis: "Exactly as big as he asked. The page lives."', 'Otis: "Wrong size. He measures it with a ruler, you know."'],
  trim: ['Pim: "Thirty seconds. The station will not ring me."', 'Pim: "It still runs long. Or you cut his name. Oh no."'],
  rewrite: ['Cleo: "SHORT. TRUE. PUNCHY. THAT IS THE JOB."', 'Cleo: "LOUD IS NOT PUNCHY. WHERE DID THE FACT GO?"'],
  pitch: ['Cleo: "THE PAUSE! THEY LEANED IN! WE HAVE THE ACCOUNT!"', 'Cleo: "THE PAUSE WAS WRONG. THE LINE DIED IN THE ROOM."'],
};
export const order = 145;
export function init(G) { G.jobGames.register(withBye(SPEC, BYE)); }
