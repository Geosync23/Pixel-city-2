// claims_adjuster.js — the CLAIMS ADJUSTER at Osprey Mutual (Meridian Twin Towers; data: story/newjobs/_claims_adjuster.js). Worker C, round 2.
//
// DESIGN. The fantasy: on somebody's worst week you are the one who reads the policy properly and pays what is fair, no less and no more. Core loop at your cubicle:
// the policy (is this cause covered or excluded, by the words on the page), the photograph (which picture is the thing they describe) and the excess (the repair
// bill less what the policyholder carries). Tier 2 (Claims handler) goes to the scene on paper: the site sketch (put the car where the statement puts it) and the
// story against the file (the one line where they disagree). Tier 3 (Adjuster) has a door: the call with the fair offer (hold your nerve between a lowball and an
// overpayment), and the review in the boardroom (lay the events of the day in the order they must have happened).
import { pick, dial, order as inOrder, drag, hold, meter, paper, officeShift, officeGoals, K, R, box, INK, GOOD, BAD, GOLD, T } from './_office_kit.js';
import { withBye } from './_librarian_base.js';

const TEAL = '#2f6f6a', CAUSES = ['FIRE', 'THEFT', 'STORM', 'FLOOD', 'FROST', 'WEAR', 'VERMIN', 'A FALLING TREE'];
function cover(E, ctx) {
  return pick(E, { n: 4, time: 11, cap: 'Read the policy. Is what happened covered, or excluded?',
    make() { const L = K.shuffle(CAUSES.slice()), yes = L.slice(0, 3), no = L.slice(3, 6), ok = Math.random() < .5, c = K.pick(ok ? yes : no); return { yes, no, c, ok, opts: [{ r: [14, 90, 70, 17], label: 'COVERED', ok }, { r: [96, 90, 70, 17], label: 'EXCLUDED', ok: !ok }] }; },
    draw(g, r) { R(g, 0, 9, 180, 101, TEAL); paper(g, 6, 12, 100, 72, 'THE POLICY', '#1f4f4a'); T(g, 'WE COVER:', 10, 25, '#1f6f3a'); r.yes.forEach((c, k) => T(g, c, 14, 32 + k * 7, INK)); T(g, 'WE DO NOT COVER:', 10, 56, BAD); r.no.forEach((c, k) => T(g, c, 14, 63 + k * 7, INK));
      box(g, 112, 20, 62, 40, '#fff6c8'); T(g, 'CLAIM', 143, 24, '#8a8272', { align: 'c' }); K.para(g, r.c, 116, 34, 13, INK); },
    good: r => r.ok ? 'COVERED. OPEN A FILE.' : 'EXCLUDED. SAY SO KINDLY.', bad: r => r.c + (r.ok ? ' IS COVERED' : ' IS EXCLUDED') });
}

const PIX = [['A TREE ON THE SHED', (g, x, y) => { R(g, x + 6, y + 18, 26, 14, '#a0703a'); R(g, x + 4, y + 14, 30, 4, '#6a4028'); K.line(g, x + 2, y + 6, x + 36, y + 20, '#3f8f4a', 3); R(g, x + 30, y + 18, 8, 6, '#3f8f4a'); }], ['A BROKEN WINDOW', (g, x, y) => { R(g, x + 8, y + 6, 26, 26, '#9fd4ee'); R(g, x + 8, y + 6, 26, 1, INK); R(g, x + 8, y + 31, 26, 1, INK); R(g, x + 8, y + 6, 1, 26, INK); R(g, x + 33, y + 6, 1, 26, INK); K.line(g, x + 12, y + 10, x + 22, y + 20, INK); K.line(g, x + 22, y + 20, x + 30, y + 12, INK); K.line(g, x + 22, y + 20, x + 20, y + 30, INK); }],
  ['A CAR AND A LAMP POST', (g, x, y) => { R(g, x + 28, y + 4, 2, 28, '#8a9098'); R(g, x + 24, y + 4, 8, 3, '#f6e08a'); R(g, x + 4, y + 20, 24, 8, '#c0563a'); R(g, x + 8, y + 15, 14, 6, '#c0563a'); R(g, x + 7, y + 27, 5, 5, INK); R(g, x + 20, y + 27, 5, 5, INK); }], ['WATER ON THE FLOOR', (g, x, y) => { R(g, x + 4, y + 22, 34, 10, '#3a8ac8'); R(g, x + 8, y + 20, 8, 2, '#9fd4ee'); R(g, x + 22, y + 24, 10, 2, '#9fd4ee'); R(g, x + 16, y + 6, 10, 12, '#e8dcc4'); R(g, x + 18, y + 18, 2, 4, '#e8dcc4'); R(g, x + 22, y + 18, 2, 4, '#e8dcc4'); }]];
function photos(E, ctx) {
  return pick(E, { n: 4, time: 9, cap: 'Which photograph shows what they describe?',
    make() { const k = K.irnd(0, 3), L = K.shuffle([0, 1, 2, 3]); return { k, L, opts: L.map((q, i) => ({ r: [5 + i * 43, 40, 41, 40], ok: q === k })) }; },
    draw(g, r) { R(g, 0, 9, 180, 101, TEAL); K.bubble(g, 20, 13, 140, ['"' + PIX[r.k][0] + '."'], { tail: false }); r.opts.forEach((q, i) => { box(g, q.r[0], q.r[1], 41, 40, '#f4ecd8'); R(g, q.r[0] + 2, q.r[1] + 2, 37, 32, '#cfe0e8'); PIX[r.L[i]][1](g, q.r[0], q.r[1]); }); T(g, 'TAP THE PHOTOGRAPH', 90, 90, '#cfe8e4', { align: 'c' }); },
    good: () => 'THAT IS THE ONE. ON FILE.', bad: r => 'THEY SAID ' + PIX[r.k][0] });
}

const POST = [['MY VAN ROLLED INTO THE GATE', 'MOTOR'], ['A BUS CLIPPED MY WING MIRROR', 'MOTOR'], ['THE CAR WOULD NOT STOP ON ICE', 'MOTOR'], ['A SLATE CAME OFF THE ROOF', 'PROPERTY'], ['THE CHIMNEY POT FELL IN THE YARD', 'PROPERTY'], ['A PIPE BURST UNDER THE SINK', 'PROPERTY'], ['MY BICYCLE WAS TAKEN FROM THE RAIL', 'THEFT'], ['SOMEBODY TOOK THE BAG FROM MY HALL', 'THEFT'], ['THE SHED WAS BROKEN INTO', 'THEFT']];
function intake(E, ctx) {
  const D = ['MOTOR', 'PROPERTY', 'THEFT'];
  return pick(E, { n: 4, time: 9, cap: 'The morning post. Read the first line and send the letter to the right desk.',
    make() { const l = K.pick(POST); return { l, opts: D.map((d, k) => ({ r: [6 + k * 58, 90, 54, 16], label: d, ok: d === l[1] })) }; },
    draw(g, r) { R(g, 0, 9, 180, 101, TEAL); box(g, 20, 16, 140, 64, '#fbf7ea'); R(g, 20, 16, 140, 1, '#b8b0a0'); T(g, 'DEAR OSPREY MUTUAL,', 26, 22, '#8a8272'); K.para(g, r.l[0] + '.', 26, 34, 32, INK); R(g, 26, 56, 100, 1, '#d8d0c0'); R(g, 26, 62, 120, 1, '#d8d0c0'); R(g, 26, 68, 80, 1, '#d8d0c0'); box(g, 132, 20, 22, 12, '#c0563a'); T(g, 'IN', 143, 24, '#fff', { align: 'c' }); },
    good: r => 'TO ' + r.l[1] + '. ON ITS WAY.', bad: r => 'THAT ONE IS ' + r.l[1] });
}

function excess(E, ctx) {
  return dial(E, { n: 3, time: 16, cap: 'We pay the repair bill less the excess. Set the payment.',
    make() { const bill = K.irnd(12, 90) * 10, ex = K.pick(ctx.level >= 2 ? [50, 100, 150, 250] : [50, 100]), target = Math.max(0, bill - ex); return { bill, ex, target, v: Math.max(0, bill + K.pick([-150, -20, 0, 30])), step: 10, lo: 0, tol: 20, ok: 'PAY' }; },
    draw(g, r) { R(g, 0, 9, 180, 101, TEAL); paper(g, 8, 13, 164, 70, 'PAYMENT', '#1f4f4a'); T(g, 'REPAIR BILL', 14, 28, '#8a8272'); T(g, '$' + r.bill, 166, 26, INK, { align: 'r', s: 2 }); T(g, 'LESS EXCESS', 14, 44, '#8a8272'); T(g, '$' + r.ex, 166, 42, BAD, { align: 'r', s: 2 }); R(g, 14, 56, 152, 1, INK); T(g, 'WE PAY', 14, 64, '#8a8272'); T(g, '$' + r.v, 166, 62, '#1f6f3a', { align: 'r', s: 2 }); T(g, '$10 A STEP', 8, 96, '#cfe8e4'); },
    good: r => '$' + r.target + '. FAIR AND SQUARE.', bad: r => 'IT SHOULD BE $' + r.target });
}

const SPOTS = { N: [90, 30], S: [90, 86], E: [136, 58], W: [44, 58] }, FULL = { N: 'NORTH', S: 'SOUTH', E: 'EAST', W: 'WEST' };
function sketch(E, ctx) {
  return drag(E, { n: 3, time: 11, cap: 'Read the statement. Drag the car to where it says it stopped.',
    make() { const k = K.pick(['N', 'S', 'E', 'W']); return { k, to: SPOTS[k], p: [20, 96], tol: 9, grab: 16 }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#e8e0cc'); R(g, 76, 9, 28, 101, '#b8b0a0'); R(g, 0, 46, 180, 24, '#b8b0a0'); for (let x = 4; x < 180; x += 12) if (x < 72 || x > 104) R(g, x, 57, 6, 1, '#fff'); for (let y = 12; y < 110; y += 12) if (y < 44 || y > 70) R(g, 89, y, 1, 6, '#fff');
      T(g, 'N', 90, 12, INK, { align: 'c' }); for (const k in SPOTS) K.ring(g, SPOTS[k][0], SPOTS[k][1], 6, '#8a8272'); box(g, 2, 74, 70, 18, '#fff6c8'); K.para(g, '"I STOPPED ON THE ' + FULL[r.k] + ' SIDE."', 5, 77, 16, INK);
      R(g, r.p[0] - 7, r.p[1] - 4, 14, 8, r.held ? GOLD : '#c0563a'); R(g, r.p[0] - 4, r.p[1] - 7, 8, 4, '#c0563a'); },
    good: r => FULL[r.k] + ' SIDE. AS STATED.', bad: r => 'THE STATEMENT SAYS ' + FULL[r.k] });
}

const FACTS = [['WEATHER', ['DRY', 'RAIN', 'FOG']], ['TIME', ['8 AM', 'NOON', '6 PM']], ['SPEED', ['SLOW', '30', '50']], ['LIGHTS', ['ON', 'OFF']], ['ROAD', ['MAIN ST', 'PARK ST', 'QUAY']]];
function story(E, ctx) {
  return pick(E, { n: 3, time: 15, cap: 'What they said against what the file shows. Tap the line that does not agree.',
    make() { const rows = K.sample(FACTS, 4).map(f => { const v = K.pick(f[1]); return [f[0], v, v, f[1]]; }), bad = K.irnd(0, 3); rows[bad][2] = K.pick(rows[bad][3].filter(v => v !== rows[bad][1])); return { rows, bad, opts: rows.map((q, k) => ({ r: [8, 32 + k * 14, 164, 13], ok: k === bad })) }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, TEAL); paper(g, 6, 12, 168, 80, 'STATEMENT / FILE', '#1f4f4a'); T(g, 'THEY SAID', 112, 24, '#8a8272', { align: 'r' }); T(g, 'THE FILE', 168, 24, '#8a8272', { align: 'r' });
      r.rows.forEach((q, k) => { const y = 32 + k * 14; if (k % 2) R(g, 8, y, 164, 13, '#f0ead8'); T(g, q[0], 12, y + 4, INK); T(g, q[1], 112, y + 4, INK, { align: 'r' }); T(g, q[2], 168, y + 4, S.fb > 0 && k === r.bad ? BAD : INK, { align: 'r' }); }); },
    good: r => 'THE ' + r.rows[r.bad][0] + ' DOES NOT AGREE', bad: r => 'IT WAS THE ' + r.rows[r.bad][0] });
}

function offer(E, ctx) {
  return hold(E, { n: 3, time: 9, cap: 'On the telephone, door shut. Hold to raise the offer. Let go inside the fair band.',
    make() { const lo = K.rnd(.42, .66), w = ctx.level >= 4 ? .1 : .14; return { lo, hi: lo + w, rate: K.rnd(.3, .42), word: 'OFFER', fair: K.irnd(8, 40) * 50, btn: [60, 90, 60, 17] }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#3b2a22'); box(g, 66, 16, 48, 26, '#2a2733'); R(g, 72, 12, 36, 6, '#2a2733'); T(g, 'THE CALL', 90, 26, '#e8c06a', { align: 'c' }); T(g, 'LOWBALL', 12, 50, '#ff8a7a'); T(g, 'OVERPAY', 168, 50, '#ff8a7a', { align: 'r' }); T(g, 'FAIR', 12 + Math.round(154 * (r.lo + r.hi) / 2), 50, GOLD, { align: 'c' }); meter(g, 12, 60, 156, r, TEAL);
      T(g, '$' + Math.round(r.fair * r.v / ((r.lo + r.hi) / 2) / 10) * 10, 90, 74, '#fff', { align: 'c', s: 2 }); },
    good: () => 'FAIR. THEY SAID THANK YOU.', bad: r => r.v < r.lo ? 'TOO LOW. THEY HUNG UP.' : 'TOO MUCH. THAT IS EVERYBODY\'S MONEY.' });
}

const EV = ['LEFT HOME', 'FILLED UP', 'THE CRASH', 'CALLED US', 'TOW TRUCK'];
function timeline(E, ctx) {
  return inOrder(E, { n: 2, time: 20, cap: 'The review. Tap the events in the order of their times, earliest first.',
    make() { const n = ctx.level >= 4 ? 5 : 4, ei = K.sample([0, 1, 2, 3, 4], n).sort((x, y) => x - y), ev = ei.map(k => EV[k]), t = K.sample([705, 730, 815, 840, 910, 955, 1020], n).sort((x, y) => x - y), pos = K.shuffle([[6, 26], [64, 26], [122, 26], [34, 62], [94, 62]]).slice(0, n), seq = t.map((v, k) => k).sort((a, b) => t[a] - t[b]);
      return { t, items: ev.map((e, k) => ({ r: [pos[k][0], pos[k][1], 52, 28], e })), seq }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#3b2a22'); T(g, 'WHAT HAPPENED FIRST?', 90, 14, '#e8c06a', { align: 'c' }); r.items.forEach((q, k) => { const inn = r.in.includes(k); box(g, q.r[0], q.r[1], 52, 28, inn ? '#bfe8b0' : '#fbf7ea'); T(g, q.e, q.r[0] + 26, q.r[1] + 5, INK, { align: 'c' }); const v = r.t[k]; T(g, Math.floor(v / 100) + ':' + String(v % 100).padStart(2, '0'), q.r[0] + 26, q.r[1] + 14, '#5a2f3f', { align: 'c', s: 2 }); }); K.bar(g, 40, 98, 100, r.done / r.seq.length, GOLD); },
    good: () => 'THE DAY, IN ORDER. IT HOLDS.', bad: () => 'READ THE TIMES. EARLIEST FIRST.' });
}

const SPEC = {
  job: 'claims_adjuster',
  tiers: [
    { name: 'Claims assistant', does: 'Read the policy, match the photograph, take off the excess',
      tease: [{ who: 'pilar_osprey', text: 'Handlers read the statement against the file. Stories wobble in one place.' }, { who: 'fenwick_file', text: 'One day... you will draw... the site sketch. I do them... slowly.' },
        { who: 'dov_marsh', text: 'A handler puts the car where the driver says it was. Then we see if it fits.' }, { who: 'gus_tremblay', text: 'When you are a handler I shall bring my claims to you directly. Monthly.' }] },
    { name: 'Claims handler', does: 'Draw the site sketch and test the story against the file', welcome: { by: 'pilar_osprey', text: 'Now you test stories. Most are true. The untrue ones wobble in exactly one place.' },
      tease: [{ who: 'dov_marsh', text: 'An adjuster makes the offer, on the telephone, with the door shut.' }, { who: 'pilar_osprey', text: 'There is a spare office on 21. Dov keeps not mentioning it near you.' },
        { who: 'fenwick_file', text: 'Upstairs... they review the big ones... round the long table.' }, { who: 'dov_marsh', text: 'Fair is a narrow band. You will learn to feel for it.' }] },
    { name: 'Adjuster', does: 'In your own office: make the fair offer by telephone; review the big claims', welcome: { by: 'dov_marsh', text: 'Your own office: 21st floor, third door on the left. Offers are made with the door shut. People cry. Let them.' } },
  ],
  firstDay: { by: 'dov_marsh', hello: 'Your cubicle. Your name. Somebody out there is having a bad week: today you learn to help.', phases: { open: 'Start with the policy. Covered or excluded. The words decide.', morning: 'Photographs next. Find the one they describe.', midday: 'The excess after lunch. Bill, less excess. Simple.', rush: 'Two together now: the policy, then the payment.', close: 'Close the files. Every one is a person. Goodnight.' }, bye: 'Nobody was paid a penny wrong. That is the job. Tomorrow.' },
  tasks: [],
  games: {
    cover: { title: 'The Policy', hint: 'Covered or excluded? The words decide.', tier: 1, teach: { by: 'dov_marsh', lines: ['Read what the claim is for, on the yellow note.', 'Find that word on the policy.', 'Under WE COVER: covered. Under the other: excluded.'] }, make: cover },
    photos: { title: 'The Photograph', hint: 'Tap the photo that matches what they said.', tier: 1, teach: { by: 'fenwick_file', lines: ['They tell you... what happened.', 'Four photographs came in the envelope.', 'Tap the one... that shows it.'] }, make: photos },
    excess: { title: 'The Payment', hint: 'Repair bill less the excess.', tier: 1, teach: { by: 'pilar_osprey', lines: ['Take the repair bill.', 'Take off the excess: that part is theirs.', 'Use - and + to what is left, then PAY.'] }, make: excess },
    intake: { title: 'The Morning Post', hint: 'Read the first line. Tap the desk it goes to.', tier: 1, teach: { by: 'fenwick_file', lines: ['Read the first line... of the letter.', 'Cars and vans: MOTOR. Roofs and pipes: PROPERTY.', 'Anything taken... is THEFT. Tap the desk.'] }, make: intake },
    sketch: { title: 'The Site Sketch', hint: 'Drag the car to where the statement puts it.', tier: 2, teach: { by: 'fenwick_file', lines: ['North is at the top... always.', 'Read which side they say they stopped.', 'Drag the car... onto that ring.'] }, make: sketch },
    story: { title: 'Statement Against File', hint: 'Tap the line that does not agree.', tier: 2, teach: { by: 'pilar_osprey', lines: ['Left: what they told us. Right: what we know.', 'A true story matches on every line.', 'Tap the one line that wobbles.'] }, make: story },
    offer: { title: 'The Fair Offer', hint: 'Hold. Let go inside the gold band.', tier: 3, teach: { by: 'dov_marsh', lines: ['Shut the door. Pick up the telephone.', 'Hold OFFER and the sum climbs.', 'Let go in the gold: not low, not lavish.'] }, make: offer },
    timeline: { title: 'The Review', hint: 'Tap the events in time order.', tier: 3, teach: { by: 'dov_marsh', lines: ['Every card has a time on it.', 'Tap the earliest first, then the next.', 'A day that cannot be put in order did not happen.'] }, make: timeline },
  },
  shift: (level, h) => officeShift(h, { piece: 'The storm claims have all come in at once',
    ph: [['open', 'The overnight box', 'Dov: "Somebody had a bad night. Let us see who."'], ['morning', 'The morning calls', 'Pilar: "Line two is Mr. Tremblay. It is always Mr. Tremblay."'], ['midday', 'Before lunch', 'Fenwick: "The files... do not... file themselves."'], ['rush', 'The afternoon rush', 'Dov: "Everybody wants paying before the weekend. So would I."'], ['close', 'Files away', 'Pilar: "Lock the cabinet. Other people\'s worst days are in there."']],
    g: { a: { task: 'read_policy', game: 'cover', titles: ['Is it covered?', 'A claim from Birch Lane', 'Mr. Tremblay: an umbrella'] }, g: { task: 'match_photo', game: 'photos', any: 1, titles: ['An envelope of photographs', 'Which picture is it?', 'Photographs from the scene'] }, b: { task: 'take_excess', game: 'excess', titles: ['Work out the payment', 'The garage has sent a bill', 'Bill in, payment out'] },
      h: { task: 'sort_post', game: 'intake', any: 1, titles: ['The morning post is in', 'Letters for the right desks', 'The second post'] },
      c: { task: 'site_sketch', game: 'sketch', titles: ['Sketch the crossing', 'Where did the car stop?', 'A sketch for the file'] }, d: { task: 'test_story', game: 'story', any: 1, titles: ['This story wobbles', 'Statement against the file', 'Pilar has a feeling'] },
      e: { task: 'make_offer', game: 'offer', titles: ['The offer: shut your door'] }, f: { task: 'big_review', game: 'timeline', titles: ['The review of the Quay Street claim'] } },
    fill: { task: 'file_claims', titles: ['File the closed claims', 'Stamp and file', 'The out-tray'] } }),
  goals: officeGoals({ a: 'cover', b: 'excess', c: 'sketch', d: 'story', e: 'offer', f: 'timeline' }, { day: 'A fair day: 3 stars overall', a: 'Every policy read right', b: 'Every payment right to the ten', lists: 'The overnight box and files away: both lists done', c: 'The sketch matches the statement', d: 'No wobbly story gets past you', e: 'Every offer inside the fair band', f: 'The day laid out in order' }, 'open', 'close'),
  pace: 2.5,
};

const BYE = {
  intake: ['Fenwick: "Every letter... on the right desk. Good."', 'Fenwick: "Motor... is not Property. It will sit there... a week."'],
  cover: ['Dov: "The words decided, and you read them right."', 'Dov: "Read the policy, not your feelings. Again."'],
  photos: ['Fenwick: "That is... the one. On file."', 'Fenwick: "No... that is somebody else\'s... window."'],
  excess: ['Pilar: "Right to the ten. Nobody can argue."', 'Pilar: "Bill, less excess. You paid their part too."'],
  sketch: ['Fenwick: "Exactly... where they said. Good."', 'Fenwick: "North is... at the top. Always."'],
  story: ['Pilar: "There. That is where it wobbles."', 'Pilar: "That line was true. The wobble got past you."'],
  offer: ['Dov: "Fair. They thanked you. That is rare. Keep it."', 'Dov: "Not fair. Too low hurts them, too high hurts everyone."'],
  timeline: ['Dov: "The day, in order. It holds. Pay them."', 'Dov: "Earliest first. A day has only one order."'],
};
export const order = 144;
export function init(G) { G.jobGames.register(withBye(SPEC, BYE)); }
