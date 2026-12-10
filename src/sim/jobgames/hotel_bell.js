// jobgames/hotel_bell.js — HOTEL CONCIERGE at the Grand Maple Hotel, as its own little game (docs/JOBS_OVERHAUL.md). Worker A, round 3.
//
// DESIGN. The fantasy: a grand lobby where the answer is never "no", only "let me see what can be done", and where a suitcase tells you everything before its owner
// speaks. You start as the bellhop. The core loop is the arrival: stack the luggage cart so that heavy cases sit underneath and the two sides balance (CART), take the
// right key from a rack full of numbers that look alike (KEYS), and answer the brass bell of room 710, where Mrs. Voss wants three unrelated things: fetch two and
// talk her kindly out of the third (BELL). The shift is a hotel evening: the quiet before check-in, check-in time, the evening rush when the house fills, the hour of
// the brass bell, and the night handover. Tier 2 (Front desk) makes you the first face: notice the one thing an arriving guest did not say and choose the welcome
// (CHECKIN), send a guest to the right door in the real city (WHERE), and rescue a reservation that is "not in the book" by finding it under another name (LOST).
// Tier 3 (Concierge) is Odile's desk: build a whole EVENING for a guest out of real places, with times that actually join up, and post the room BOARD on a full
// night: who gets the suite, and who, gently, is walked to the sister hotel. The set piece people remember: the lost reservation at the height of the rush.
import { K } from '../_jobkit.js';
import { quicker } from './_station_agent_kit.js';
import { base as base0, NO, tap, mid, bigFace } from './_barista_base.js';
const base = (E, secs) => Object.assign(base0(E, secs), { late: 'Odile: "A guest should never see us run out of time."' });   /* the closing line when a game runs out of time */

const { R, box, disc, ring, line, INK, GOOD, BAD, GOLD } = K, T = K.text;
const LITE = '#bfe8b0', PINK = '#f3b0a8', DIM = '#6b5a3a', BRASS = '#c9962f', CARPET = '#8a2f3a', CREAM = '#fff4dc', LEATHER = ['#8a5a2b', '#5a321c', '#3b4a7a', '#2f7a4a', '#a8452a', '#6b5a6a', '#b8742a'];
const GUESTS = ['MR. ADEYEMI', 'MS. PARK', 'DR. LINDQVIST', 'THE OKAFORS', 'MR. BRANDT', 'MME. DUFOUR', 'MS. ISHIKAWA', 'THE DELGADOS', 'MR. QUILL', 'MS. HALLORAN', 'CAPT. REYES', 'MRS. ABARA'];

/* ---------- 1. cart: heavy underneath, and the two sides must balance ---------- */
function gCart(E) {
  const n = 5 + (E.d > .4 ? 1 : 0) + (E.d > .75 ? 1 : 0), g = base(E, 16 + n * 4.5); let bags, sol;
  for (let tries = 0; tries < 200; tries++) { bags = Array.from({ length: n }, (_, i) => ({ w: K.irnd(1, 6), col: LEATHER[i % 7], at: -1 })).sort((a, b) => b.w - a.w); sol = null; for (let m = 1; m < (1 << n) - 1 && !sol; m++) { let a = 0, b = 0; bags.forEach((q, i) => { if ((m >> i) & 1) a += q.w; else b += q.w; }); if (Math.abs(a - b) <= 1) sol = bags.map((q, i) => (m >> i) & 1); } if (sol) break; }
  if (!sol) sol = bags.map((q, i) => i % 2); const stacks = [[], []], CX = [58, 122], lob = i => [4 + i * (172 / n), 86, 172 / n - 2, 16]; let drag = null, err = 0, msg = '';
  const sum = k => stacks[k].reduce((a, q) => a + q.w, 0), bw = q => 18 + q.w * 4;
  g.timeup = () => g.finish((stacks[0].length + stacks[1].length) / n * .4);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = bags.findIndex((q, k) => q.at < 0 && K.hit(lob(k), x, y, 1)); if (i >= 0) { drag = { q: bags[i], x, y }; return; } if (y < 80) { const k = x < 90 ? 0 : 1, q = stacks[k].pop(); if (q) { q.at = -1; E.beat(.4); } } };
  g.move = (x, y) => { if (drag) { drag.x = x; drag.y = y; } };
  g.up = (x, y) => { if (!drag) return; const q = drag.q; drag = null; if (g.busy() || y > 82) return; const k = x < 90 ? 0 : 1, top = stacks[k][stacks[k].length - 1];
    if (top && top.w < q.w) { err++; g.bad(x, y); msg = 'HEAVY GOES UNDERNEATH'; E.cap('Odile: "Read the suitcase before you lift it."'); return; } stacks[k].push(q); q.at = k; g.good(CX[k], 70 - stacks[k].length * 9); msg = '';
    if (bags.every(b => b.at >= 0)) { if (Math.abs(sum(0) - sum(1)) <= 1) { E.cap(err ? 'It rolls. One wheel complains all the way to the lift.' : 'Gus holds the door. "Four hundred and two." He counts the carts.'); g.finish(g.mark(K.clamp(1 - err * .15, 0, 1), 5 + n * 2.6), .9); } else { err++; g.bad(90, 50); msg = 'IT TIPS! TAP A SIDE TO UNLOAD'; } } };
  const bag = (c, q, x, y) => { const w = bw(q); box(c, x - w / 2, y, w, 9, q.col); R(c, x - 3, y - 2, 6, 2, INK); R(c, x - w / 2 + 2, y + 2, 2, 5, BRASS); R(c, x + w / 2 - 4, y + 2, 2, 5, BRASS); T(c, q.w, x, y + 2, '#ffffff', { align: 'c' }); };
  g.draw = c => { R(c, 0, 80, E.W, 30, CARPET); const tilt = K.clamp(sum(0) - sum(1), -3, 3); R(c, 28, 74, 124, 4, BRASS); R(c, 28, 73, 124, 1, '#ffe680'); disc(c, 40, 80, 4, INK); disc(c, 140, 80, 4, INK); R(c, 28, 10, 3, 64, BRASS); R(c, 149, 10, 3, 64, BRASS); for (let x = 28; x < 152; x += 2) R(c, x, 10 - Math.round(Math.sin((x - 28) / 124 * 3.14) * 6), 2, 2, BRASS); R(c, 89, 14, 2, 60, '#e8c87a');
    for (let k = 0; k < 2; k++) { stacks[k].forEach((q, i) => bag(c, q, CX[k], 65 - i * 9)); T(c, (k ? 'RIGHT ' : 'LEFT ') + sum(k), CX[k], 2, Math.abs(tilt) > 1 ? BAD : INK, { align: 'c' }); }
    bags.forEach((q, i) => { if (q.at < 0 && !(drag && drag.q === q)) { const r = lob(i); bag(c, q, r[0] + r[2] / 2, r[1] + 3); } }); if (drag) bag(c, drag.q, drag.x, drag.y - 6); T(c, msg, 90, 24, BAD, { align: 'c', bg: CREAM }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; if (bags.every(b => b.at >= 0)) return tap(CX[0], 50); const i = bags.findIndex(q => q.at < 0); let k = sol[i] ? 0 : 1; const top = stacks[k][stacks[k].length - 1]; if (top && top.w < bags[i].w) return tap(CX[k], 50); const r = lob(i); return { type: 'drag', x: r[0] + r[2] / 2, y: r[1] + 7, tx: CX[k], ty: 40, ready: true }; };
  return g;
}

/* ---------- 2. keys: the right room from a rack of numbers that look alike ---------- */
function gKeys(E) {
  const rounds = 4 + (E.d > .6 ? 1 : 0), per = 8 - 3 * E.d, g = base(E, rounds * (per + 1) + 3), ds = K.sample([1, 2, 3, 5, 6, 7, 8, 9], 3).concat([0]), nums = new Set(); let guard = 0; while (nums.size < 20 && guard++ < 900) { const a = K.pick(ds.slice(0, 3)), b = K.pick(ds), c2 = K.pick(ds); if (a >= 3 || ds.length) nums.add('' + (a || 3) + b + c2); }
  const rack = K.shuffle([...nums]).slice(0, 20), asks = K.sample(rack, rounds), names = K.sample(GUESTS, rounds), kr = i => [4 + (i % 5) * 35, 28 + Math.floor(i / 5) * 18, 33, 16], gone = []; let r = -1, left = 0, wait = 0, sum = 0, res = '';
  const ask = () => { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.cap(sum / rounds > .85 ? 'Odile: "Name, room, key. In that order, and without looking down."' : 'A guest comes back down. "This is not my room. There is a dog in it."'); g.finish(sum / rounds, .6); return; } left = per; res = ''; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) ask(); return; } left -= dt; if (left <= 0) { g.bad(90, 12); res = 'TOO SLOW'; wait = .9; } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; const i = rack.findIndex((q, k) => !gone.includes(k) && K.hit(kr(k), x, y)); if (i < 0) return; const ok = rack[i] === asks[r]; sum += ok ? (left > per * .3 ? 1 : .85) : 0; if (ok) { gone.push(i); g.good(x, y); } else g.bad(x, y); res = ok ? 'THANK YOU' : 'THAT IS ' + rack[i]; wait = ok ? .45 : 1.1; };
  g.draw = c => { box(c, 0, 0, E.W, 25, '#5a321c'); K.card(c, 4, 3, 112, 19); T(c, names[r], 8, 6, INK); T(c, 'ROOM ' + asks[r], 8, 13, BAD); T(c, res, 146, 6, res === 'THANK YOU' ? GOOD : BAD, { align: 'c', bg: CREAM }); if (wait <= 0) K.bar(c, 120, 16, 54, left / per);
    rack.forEach((q, i) => { const k = kr(i); box(c, k[0], k[1], k[2], k[3], '#e8dcc0'); R(c, k[0] + 3, k[1] + 2, 2, 2, INK); if (!gone.includes(i)) { disc(c, k[0] + 7, k[1] + 9, 3, BRASS); R(c, k[0] + 6, k[1] + 4, 2, 4, BRASS); } T(c, q, k[0] + 21, k[1] + 6, gone.includes(i) ? '#b9b2a2' : INK, { align: 'c' }); }); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || r < 0 ? NO : mid(kr(rack.indexOf(asks[r]))));
  ask(); return g;
}

/* ---------- 3. bell: room 710. Fetch two, and talk her kindly out of the third ---------- */
const FETCH = ['A LEMON', 'THE EVENING PAPER', 'A SECOND PILLOW', 'EARL GREY, HOT', 'A TULIP', 'BISCUITS FOR COLONEL', 'A DECK OF CARDS', 'SIX STAMPS', 'A HOT WATER BOTTLE', 'THE CROSSWORD', 'A NEW LIGHT BULB', 'HER READING GLASSES'];
const NEVER = [['THE LIFT MUSIC CHANGED', 'Colonel may choose the next tune. I shall ask.', 'No. It is the lift.', 'At once. I shall rewire it tonight.'], ['THE RAIN TO STOP', 'I cannot. But the window seat and tea, I can.', 'That is not possible.', 'Certainly. Give me an hour.'],
  ['ROOM 709 EVICTED', 'Let me see what can be done about the noise.', 'No. They have paid.', 'Consider them gone, madam.'], ['THE SEA MOVED CLOSER', 'Shall I move your chair to the bay window?', 'The sea stays where it is.', 'I shall telephone the harbor.'],
  ['IT TO BE 1987 AGAIN', 'I could find the record you danced to.', 'Nobody can do that.', 'Of course. By Thursday.'], ['THE MOON TURNED DOWN', 'I shall draw the heavy curtain myself.', 'No.', 'I shall speak to the observatory.'],
  ['A HORSE, FOR COLONEL', 'The park has a pony on Sundays. Shall I book it?', 'No horses in the hotel.', 'One horse, coming up.'], ['EVERYONE TO WHISPER', 'A quiet floor card on your door, madam?', 'We cannot ask that.', 'I shall tell every guest tonight.']];
function gBell(E) {
  const g = base(E, 34), two = K.sample(FETCH, 2), nv = K.pick(NEVER), cards = K.shuffle([{ t: two[0], ok: 1 }, { t: two[1], ok: 1 }, { t: nv[0], ok: 0 }]), replies = K.shuffle([1, 2, 3]), cr = i => [4, 34 + i * 20, 172, 17]; let stage = 0, got = 0, err = 0, flash = null, mood = 0, said = 'I RANG. I WANT THREE THINGS.';
  const pick = i => { if (g.busy() || stage !== 1) return; const ok = replies[i] === 1; if (flash) flash(i, ok); mood = ok ? 1 : -1; said = ok ? 'HM. YOU ARE GOOD AT THIS.' : replies[i] === 2 ? 'ODILE NEVER SAYS NO.' : 'DO NOT PROMISE WHAT YOU CANNOT.'; if (ok) g.good(90, 20); else g.bad(90, 20);
    E.cap(ok ? 'Mrs. Voss: "Tell me what is happening outside. The ordinary things."' : 'Odile, later: "Let me see what can be done. Never no. Never yes to the moon."'); E.bins([], () => {}); g.finish(g.mark(K.clamp((ok ? .5 : 0) + .5 - err * .25, 0, 1), 14), 1.2); };
  g.timeup = () => g.finish(got / 2 * .3);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy() || stage !== 0) return; const i = cards.findIndex((q, k) => !q.done && K.hit(cr(k), x, y)); if (i < 0) return; const q = cards[i]; if (q.ok) { q.done = 1; got++; g.good(x, y); if (got >= 2) { stage = 1; said = 'AND ' + nv[0] + '?'; flash = E.bins(replies.map(k => nv[k]), pick); } } else { err++; g.bad(x, y); mood = -1; said = 'YOU CANNOT FETCH THAT, DEAR.'; } };
  g.draw = c => { R(c, 0, 0, E.W, E.H, '#e8d5c0'); bigFace(c, 5, 4, 7100, mood, 2); T(c, '710', 17, 29, BRASS, { align: 'c' }); K.bubble(c, 34, 4, 142, K.wrap(said, 34), { tail: false }); disc(c, 164, 26, 5, BRASS); R(c, 159, 30, 11, 2, INK);
    cards.forEach((q, i) => { const r = cr(i); K.btn(c, r, null, { col: q.done ? LITE : stage === 1 && !q.ok ? '#ffe680' : undefined }); T(c, (q.done ? 'FETCHED: ' : stage === 1 && !q.ok ? 'TALK HER OUT OF: ' : '') + q.t, r[0] + 5, r[1] + 5, INK); });
    T(c, stage === 0 ? 'TAP THE TWO YOU CAN FETCH' : 'NOW ANSWER HER, BELOW', 90, 96, DIM, { align: 'c' }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; if (stage === 0) { const i = cards.findIndex(q => q.ok && !q.done); return mid(cr(i)); } return { type: 'bin', i: replies.indexOf(1), ready: true }; };
  return g;
}

/* ---------- 4. checkin (tier 2): notice the one thing they did not say ---------- */
const WELCOME = ['A QUIET FLOOR', 'LATE CHECKOUT', 'A CRIB SENT UP', 'TOWELS, NOW', 'CHAMPAGNE ON ICE', 'A DESK + ADAPTER', 'THE DOCTOR\'S NUMBER', 'A TABLE AT THE GULL', 'A TAXI AT SIX A.M.', 'A GROUND FLOOR ROOM'];
const TELLS = [['YAWNING. A RED-EYE TAG ON THE BAG.', 0], ['HEARING AIDS OUT. RUBBING HER EARS.', 0], ['FLIGHT TAG: LEAVES 9 PM TOMORROW.', 1], ['A SLEEPING BABY IN A SLING.', 2], ['SOAKED THROUGH. NO UMBRELLA.', 3], ['RICE IN HER HAIR. NEW RINGS.', 4], ['A SASH THAT SAYS "40 TODAY".', 4], ['LAPTOP OPEN BEFORE THE KEY.', 5],
  ['HOLDING HIS JAW. VERY PALE.', 6], ['"IS ANYTHING STILL OPEN?" STOMACH GROWLS.', 7], ['BOARDING PASS OUT: 7:10 A.M.', 8], ['A CANE. LOOKS AT THE STAIRS.', 9]];
const SHRUG = ['ANY ROOM IS FINE.', 'JUST THE KEY, THANK YOU.', 'NOTHING. I NEED NOTHING.', 'WHATEVER IS EASIEST.', 'DO NOT FUSS ON MY ACCOUNT.', 'I AM NO TROUBLE AT ALL.', 'THE USUAL. WHATEVER THAT IS.', 'SURPRISE ME. NO. DO NOT.'];
function gCheckin(E) {
  const rounds = 3, per = 10 - 3.5 * E.d, g = base(E, rounds * (per + 1.3) + 3), qs = K.sample(TELLS, rounds), seeds = qs.map(() => K.irnd(1, 4000)), says = K.sample(SHRUG, rounds), br = i => [4 + (i % 2) * 87, 60 + Math.floor(i / 2) * 20, 85, 17]; let r = -1, left = 0, wait = 0, sum = 0, opts = [], right = 0, res = '';
  const ask = () => { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.cap(sum / rounds > .85 ? 'Odile: "A concierge does not gossip. A concierge has context. You have context."' : 'Odile sends something up to the room, after. She does not say what you missed.'); g.finish(sum / rounds, .6); return; }
    const a = qs[r][1]; opts = K.shuffle([a, ...K.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter(k => k !== a), 3)]); right = opts.indexOf(a); left = per; res = ''; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) ask(); return; } left -= dt; if (left <= 0) { g.bad(90, 30); res = 'THEY NEEDED: ' + WELCOME[qs[r][1]]; wait = 1.2; } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; const i = [0, 1, 2, 3].find(k => K.hit(br(k), x, y)); if (i === undefined) return; const ok = i === right; sum += ok ? (left > per * .3 ? 1 : .85) : 0; if (ok) g.good(x, y); else g.bad(x, y); res = ok ? 'THEY NOTICED THAT YOU NOTICED' : 'THEY NEEDED: ' + WELCOME[qs[r][1]]; wait = ok ? .7 : 1.4; };
  g.draw = c => { bigFace(c, 4, 3, seeds[r], res[6] === 'O' ? 1 : 0, 2); K.bubble(c, 32, 2, 144, [says[r]], { tail: false }); R(c, 32, 18, 144, 20, '#ffe680'); T(c, 'YOU NOTICE:', 35, 20, DIM); K.wrap(qs[r][0], 34).forEach((l, i) => T(c, l, 35, 26 + i * 6, INK));
    T(c, res || 'THE WELCOME:', 90, 46, res ? (res[6] === 'O' ? GOOD : BAD) : DIM, { align: 'c' }); if (wait <= 0) K.bar(c, 4, 54, 172, left / per); opts.forEach((o, i) => K.btn(c, br(i), WELCOME[o], { col: wait > 0 && i === right ? LITE : undefined })); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || r < 0 ? NO : mid(br(right)));
  ask(); return g;
}

/* ---------- 5. where (tier 2): "Where can I...?" The real city ---------- */
const WHERE = [['BREAKFAST BEFORE SIX?', 'DOT\'S DINER'], ['A PRESENT FOR A NINE-YEAR-OLD?', 'TOY GALAXY'], ['SOMEWHERE QUIET TO READ?', 'PUBLIC LIBRARY'], ['LIVE MUSIC, AND LATE?', 'THE BLUE HERON'], ['THE BEST DINNER IN TOWN?', 'THE GILDED GULL'], ['FLOWERS, TODAY?', 'THE CONSERVATORY'], ['A HAIRCUT. A PROPER ONE.', 'OTIS & SONS'],
  ['WHERE CAN WE SEE STARS?', 'THE OBSERVATORY'], ['NOODLES AT MIDNIGHT?', 'NOODLE LANTERN'], ['A WALK BY THE WATER?', 'FISHING PIER'], ['A DOCTOR. QUIETLY.', 'BAYSIDE CLINIC'], ['COFFEE THAT IS NOT YOURS?', 'BEAN & GONE'], ['LIVE FISH, FOR A CHILD?', 'THE AQUARIUM'], ['A VIEW WITH A DRINK?', 'THE WEATHERVANE'], ['OLD THINGS. LOCAL ONES.', 'THE MUSEUM'], ['A NEW COAT BY TONIGHT?', 'THE GALLERIA']];
function gWhere(E) {
  const rounds = 4, per = 9 - 3 * E.d, g = base(E, rounds * (per + 1.2) + 3), qs = K.sample(WHERE, rounds), seeds = qs.map(() => K.irnd(1, 4000)), br = i => [4 + (i % 2) * 87, 56 + Math.floor(i / 2) * 22, 85, 19]; let r = -1, left = 0, wait = 0, sum = 0, opts = [], right = 0, res = '';
  const ask = () => { r++; E.prog(r, rounds); if (r >= rounds) { r = rounds - 1; E.cap(sum / rounds > .85 ? 'Odile: "You have been walking about. I can tell."' : 'Odile: "Every door in Maple Bay, and who is behind it. Walk more."'); g.finish(sum / rounds, .6); return; } opts = K.shuffle([qs[r][1], ...K.sample(WHERE.filter(q => q !== qs[r]), 3).map(q => q[1])]); right = opts.indexOf(qs[r][1]); left = per; res = ''; };
  g.timeup = () => g.finish(sum / rounds * .6);
  g.update = dt => { if (g.tick(dt)) return; if (wait > 0) { wait -= dt; if (wait <= 0) ask(); return; } left -= dt; if (left <= 0) { g.bad(90, 30); res = 'IT WAS ' + qs[r][1]; wait = 1.1; } };
  g.down = (x, y) => { if (g.busy() || wait > 0) return; const i = [0, 1, 2, 3].find(k => K.hit(br(k), x, y)); if (i === undefined) return; const ok = i === right; sum += ok ? (left > per * .3 ? 1 : .85) : 0; if (ok) g.good(x, y); else g.bad(x, y); res = ok ? 'LET ME DRAW YOU A MAP.' : 'NO: ' + qs[r][1]; wait = ok ? .6 : 1.3; };
  g.draw = c => { box(c, 0, 0, E.W, 50, '#5a321c'); R(c, 0, 46, E.W, 4, BRASS); bigFace(c, 6, 6, seeds[r], res[0] === 'L' ? 1 : 0, 2); K.bubble(c, 34, 6, 142, K.wrap(qs[r][0], 34), { tail: false }); T(c, res, 104, 30, res[0] === 'L' ? '#9fe08a' : '#ffb0a8', { align: 'c' }); if (wait <= 0) K.bar(c, 34, 40, 142, left / per);
    opts.forEach((o, i) => { const q = br(i); K.btn(c, q, null, { col: wait > 0 && i === right ? LITE : undefined }); disc(c, q[0] + 8, q[1] + 7, 4, BAD); R(c, q[0] + 7, q[1] + 10, 2, 4, BAD); R(c, q[0] + 7, q[1] + 6, 2, 2, '#ffffff'); T(c, o, q[0] + 15, q[1] + 6, INK); }); g.fx(c); };
  g.want = () => (g.busy() || wait > 0 || r < 0 ? NO : mid(br(right)));
  ask(); return g;
}

/* ---------- 6. lost (tier 2): "it is not in the book". It is. Under another name ---------- */
const ALIAS = ['HARBOR FREIGHT CO.', 'GAZETTE, TRAVEL DESK', 'SYMPHONY HALL, GUEST', 'WEDDING PARTY, B.', 'CITY HALL, VISITOR', 'DR. L., CONFERENCE', 'MUSEUM, LENDER', 'AQUARIUM, VET'];
function gLost(E) {
  const g = base(E, 40), who = K.pick(GUESTS), day = K.irnd(10, 24), nights = K.irnd(1, 4), beds = K.irnd(1, 2), al = K.sample(ALIAS, 3), rr = i => [3, 38 + i * 11, 174, 11];
  const mk = (nm, d, n, b) => ({ nm, d, n, b }), rows = K.shuffle([mk(al[0], day, nights, beds)].concat([mk(al[1], day, nights, 3 - beds), mk(al[2], day + 1, nights, beds), mk(K.pick(GUESTS.filter(q => q !== who)), day, nights % 4 + 1, beds), mk(K.pick(GUESTS.filter(q => q !== who)), day - 1, nights, beds), mk(who.split(' ')[0] + ' ' + who.split(' ').slice(1).join(' ').slice(0, 3) + '...', day - 7, nights, beds)].slice(0, E.d > .4 ? 5 : 4)));
  const right = rows.findIndex(q => q.nm === al[0]); let res = '', tries = 0;
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = rows.findIndex((q, k) => K.hit(rr(k), x, y)); if (i < 0) return; if (i === right) { g.good(x, y); res = 'THERE YOU ARE.'; E.cap(tries ? 'Found. Odile: "Let me see what can be done." You saw. Eventually.' : 'Odile: "Never say it is not in the book. Say: under which name, I wonder."'); g.finish(g.mark(K.clamp(1 - tries * .3, .2, 1), 14), 1.1); }
    else { tries++; g.bad(x, y); const q = rows[i]; res = q.d !== day ? 'WRONG DATE' : q.n !== nights ? 'WRONG NIGHTS' : 'WRONG BEDS'; rows[i].x = 1; } };
  g.draw = c => { K.card(c, 3, 2, 174, 26); T(c, who + ': "I HAVE A BOOKING."', 6, 5, INK); T(c, 'ARRIVING THE ' + day + 'TH. ' + nights + ' NIGHT' + (nights > 1 ? 'S' : '') + '. ' + beds + ' BED' + (beds > 1 ? 'S' : '') + '.', 6, 12, BAD); T(c, res || '"MY OFFICE MADE IT. NOT ME."', 6, 19, res ? (res[0] === 'T' ? GOOD : BAD) : DIM);
    T(c, 'BOOKED AS', 5, 31, DIM); T(c, 'DAY', 108, 31, DIM); T(c, 'NTS', 130, 31, DIM); T(c, 'BEDS', 152, 31, DIM); rows.forEach((q, i) => { const r = rr(i); R(c, r[0], r[1], r[2], r[3] - 1, q.x ? '#f3b0a8' : g.busy() && i === right ? LITE : i % 2 ? '#efe2c4' : '#fff4dc'); T(c, q.nm, 5, r[1] + 2, INK); T(c, q.d, 112, r[1] + 2, INK); T(c, q.n, 134, r[1] + 2, INK); T(c, q.b, 158, r[1] + 2, INK); });
    g.fx(c); };
  g.want = () => (g.busy() ? NO : mid(rr(right)));
  return g;
}

/* ---------- 7. evening (tier 3): dinner, a show, the ride. The times must join up ---------- */
const DIN = [['DOT\'S DINER', 45, 'EASY'], ['THE GILDED GULL', 120, 'GRAND'], ['NOODLE LANTERN', 60, 'EASY'], ['THE WEATHERVANE', 90, 'GRAND']], SHOWS = [['SYMPHONY HALL', 1200, 1320, 'GRAND'], ['THE OBSERVATORY', 1260, 1320, 'EASY'], ['THE BLUE HERON', 1260, 1410, 'GRAND'], ['AQUARIUM AT NIGHT', 1170, 1260, 'EASY'], ['MUSEUM LATE', 1230, 1320, 'EASY']];
const WISH = { GRAND: ['OUR ANNIVERSARY. SOMETHING GRAND.', 'I AM PROPOSING. DO NOT LET ME DOWN.', 'MY MOTHER IS SEVENTY TODAY.'], EASY: ['WITH MY SON. HE IS NINE.', 'NOTHING STIFF. WE ARE TIRED.', 'TWO OLD FRIENDS. NO FUSS.'] };
const clock = m => { const h = Math.floor(m / 60) % 12 || 12, mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; };
function gEvening(E) {
  const g = base(E, 60), GO = [112, 141, 64, 14]; let wish, dins, shows, start, curfew, valid;
  const judge = (d, s2, rd) => { const tr = rd ? 10 : 25, arrive = start + d[1] + tr, back = s2[2] + tr; return [arrive <= s2[1], d[2] === wish && s2[3] === wish, back <= curfew, arrive, back]; };
  for (let tries = 0; tries < 300; tries++) { wish = K.pick(['GRAND', 'EASY']); dins = K.sample(DIN, 3); shows = K.sample(SHOWS, 3); start = K.pick([1080, 1110, 1140]); curfew = K.pick([1350, 1380, 1440]); valid = []; dins.forEach((d, i) => shows.forEach((s2, j) => [0, 1].forEach(rd => { const q = judge(d, s2, rd); if (q[0] && q[1] && q[2]) valid.push([i, j, rd]); }))); if (valid.length >= 1 && valid.length <= 3) break; }
  if (!valid.length) valid = [[0, 0, 1]]; const ask = K.pick(WISH[wish]), who = K.irnd(1, 4000), pick = [-1, -1, -1], dr = i => [3, 44 + i * 19, 86, 17], sr = i => [91, 44 + i * 19, 86, 17], rr = i => [3 + i * 53, 113, 51, 14]; let res = null;
  const cur = () => (pick.every(p => p >= 0) ? judge(dins[pick[0]], shows[pick[1]], pick[2]) : null);
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; for (let i = 0; i < 3; i++) { if (K.hit(dr(i), x, y)) { pick[0] = i; E.beat(.5); return; } if (K.hit(sr(i), x, y)) { pick[1] = i; E.beat(.5); return; } } for (let i = 0; i < 2; i++) if (K.hit(rr(i), x, y)) { pick[2] = i; E.beat(.5); return; }
    if (K.hit(GO, x, y, 2)) { const q = cur(); if (!q) { E.cap('Dinner, a show, and how they get there.'); return; } res = q; const a = (q[0] ? .4 : 0) + (q[1] ? .4 : 0) + (q[2] ? .2 : 0); if (a >= .95) g.good(90, 80); else g.bad(90, 80);
      E.cap(a >= .95 ? 'Odile reads the card over your shoulder. "I would have sent them there myself."' : !q[0] ? 'They arrive after the doors close. The usher is polite about it.' : !q[1] ? 'It all joins up. It is the wrong evening for them.' : 'A lovely night, and home after the time they gave you.'); g.finish(g.mark(a, 26), 1.3); } };
  g.draw = c => { bigFace(c, 4, 3, who, res ? (res[0] && res[1] && res[2] ? 1 : -1) : 0, 2); K.bubble(c, 32, 2, 144, K.wrap(ask, 34), { tail: false }); T(c, 'DINNER AT ' + clock(start) + '. BACK BY ' + clock(curfew) + '.', 32, 22, BAD); T(c, 'DINNER', 46, 36, DIM, { align: 'c' }); T(c, 'THEN', 134, 36, DIM, { align: 'c' });
    dins.forEach((d, i) => { const r = dr(i); K.btn(c, r, null, { on: pick[0] === i }); T(c, d[0], r[0] + 3, r[1] + 2, INK); T(c, d[1] + ' MIN  ' + d[2], r[0] + 3, r[1] + 9, DIM); }); shows.forEach((s2, i) => { const r = sr(i); K.btn(c, r, null, { on: pick[1] === i }); T(c, s2[0], r[0] + 3, r[1] + 2, INK); T(c, clock(s2[1]) + '-' + clock(s2[2]) + ' ' + s2[3], r[0] + 3, r[1] + 9, DIM); });
    T(c, 'GETTING ABOUT', 4, 104, DIM); K.btn(c, rr(0), 'WALK 25', { on: pick[2] === 0 }); K.btn(c, rr(1), 'TAXI 10', { on: pick[2] === 1 }); const q = cur(); if (q) { T(c, 'AT THE DOOR ' + clock(q[3]), 4, 131, q[0] ? GOOD : BAD); T(c, 'HOME ' + clock(q[4]), 4, 138, q[2] ? GOOD : BAD); T(c, q[1] ? 'RIGHT MOOD' : 'WRONG MOOD', 4, 145, q[1] ? GOOD : BAD); } else T(c, 'PICK ONE OF EACH', 4, 135, DIM);
    K.btn(c, GO, 'WRITE THE CARD', { col: LITE, dim: !q }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const v = valid[0]; if (pick[0] !== v[0]) return mid(dr(v[0])); if (pick[1] !== v[1]) return mid(sr(v[1])); if (pick[2] !== v[2]) return mid(rr(v[2])); return mid(GO); };
  return g;
}

/* ---------- 8. board (tier 3, the responsibility): a full night. One suite, one too many ---------- */
const OCCN = ['HONEYMOON', 'ANNIVERSARY', 'BIRTHDAY', '50 YEARS WED'];
function gBoard(E) {
  const g = base(E, 50), nm = K.sample(GUESTS, 4), u = K.irnd(3, 9), two = E.d > .5 || Math.random() < .5, POST = [50, 141, 80, 14];
  const cards = K.shuffle([{ occ: K.pick(OCCN), st: u, n: K.irnd(2, 4), at: '4 PM', role: 1 }, two ? { occ: K.pick(OCCN), st: K.irnd(0, u - 1), n: K.irnd(1, 3), at: '6 PM', role: 0 } : { occ: '', st: K.irnd(0, 2), n: K.irnd(2, 4), at: '5 PM', role: 0 }, { occ: '', st: K.irnd(6, 14), n: 1, at: '11 PM', role: 0 }, { occ: '', st: K.irnd(0, 2), n: 1, at: '10 PM', role: 2 }]).map((q, i) => Object.assign(q, { nm: nm[i], ch: 0 })), cr = i => [3 + (i % 2) * 88, 34 + Math.floor(i / 2) * 53, 86, 51], LAB = ['A ROOM', 'THE SUITE', 'WALKED'];
  let sent = false;
  g.timeup = () => g.finish(0);
  g.update = dt => { g.tick(dt); };
  g.down = (x, y) => { if (g.busy()) return; const i = cards.findIndex((q, k) => K.hit(cr(k), x, y)); if (i >= 0) { cards[i].ch = (cards[i].ch + 1) % 3; E.beat(.5); return; }
    if (K.hit(POST, x, y, 2)) { const s1 = cards.filter(q => q.ch === 1), w1 = cards.filter(q => q.ch === 2), a = (s1.length === 1 && s1[0].role === 1 ? .5 : 0) + (w1.length === 1 && w1[0].role === 2 ? .5 : 0); sent = true; if (a >= .95) g.good(90, 140); else g.bad(90, 140);
      E.cap(a >= .95 ? 'Odile initials the board. Gus walks the gentleman over, with an umbrella.' : s1.length !== 1 || s1[0].role !== 1 ? 'The honeymoon gets a view of the car park. Marisol sends up a bottle to mend it.' : 'You walked the wrong guest. Odile telephones them. It takes her forty minutes.'); g.finish(g.mark(a, 22), 1.3); } };
  g.draw = c => { R(c, 0, 0, E.W, 31, '#5a321c'); T(c, 'FULL HOUSE. ONE SUITE FREE. ONE ROOM SHORT.', 4, 3, CREAM); T(c, 'SUITE: AN OCCASION. IF TWO, MOST STAYS.', 4, 11, '#ffe680'); T(c, 'WALK: 1 NIGHT, NO OCCASION, NOT A REGULAR.', 4, 19, '#ffb0a8');
    cards.forEach((q, i) => { const r = cr(i), ok = sent && q.ch === q.role; K.card(c, r[0], r[1], r[2], r[3], q.ch === 1 ? '#ffe680' : q.ch === 2 ? '#f3b0a8' : undefined); T(c, q.nm, r[0] + 3, r[1] + 3, INK); T(c, 'STAYS BEFORE: ' + q.st, r[0] + 3, r[1] + 11, DIM); T(c, q.n + ' NIGHT' + (q.n > 1 ? 'S' : '') + ', FROM ' + q.at, r[0] + 3, r[1] + 18, DIM); T(c, q.occ || 'NO OCCASION', r[0] + 3, r[1] + 25, q.occ ? '#8a1c2a' : DIM); K.btn(c, [r[0] + 14, r[1] + 34, 58, 13], LAB[q.ch], { col: sent ? (ok ? LITE : PINK) : undefined }); });
    K.btn(c, POST, 'POST THE BOARD', { col: LITE }); g.fx(c); };
  g.want = () => { if (g.busy()) return NO; const i = cards.findIndex(q => q.ch !== q.role); return i < 0 ? mid(POST) : mid(cr(i)); };
  return g;
}

/* ---------- the job ---------- */
const SPEC = {
  job: 'hotel_bell',
  tiers: [
    { name: 'Bellhop', does: 'Stack and balance the luggage cart, fetch the right key, answer the bell of 710', tease: [
      { who: 'odile', text: 'A suitcase tells you everything. One day you will stand at my desk and read the guest the same way.' }, { who: 'gus_door', text: 'The door is the first sentence of the hotel. The desk is the second. You will get to the second.' },
      { who: 'odile', text: 'Somebody will tell you their booking is not in the book. It always is. You will learn where to look.' }, { who: 'marisol', text: 'Front desk hears everything second. I hear it first. You will hear it second soon.' }] },
    { name: 'Front desk', welcome: { by: "odile", text: "Front desk. You welcome arrivals now, and you find lost bookings. Marisol shows you the book. I show you how to look." }, does: 'Check guests in by what they did not say, send them to the right door, rescue lost bookings', tease: [
      { who: 'odile', text: 'Anybody can name a restaurant. An evening has times that join up. That is my desk. For now.' }, { who: 'odile', text: 'On a full night somebody gets the suite and somebody is walked. I decide. One day I shall hand you the board.' },
      { who: 'gus_door', text: 'When the house is full, the board is the whole hotel on one card. I would not want it. You might.' }, { who: 'voss', text: 'Odile planned my evenings for nine years. I never went. One day, plan me one that I will.' }] },
    { name: 'Concierge', welcome: { by: "odile", text: "Concierge. My desk. You plan evenings and you post the room board. The times must join up. People trust us with their night." }, does: 'Build whole evenings in the real city, and post the room board on a full night' }],
  tasks: [
    { id: 'fetch_key', name: 'Fetch the Key', station: 'hotel_reception', minutes: 2, anim: 'work', bonus: .5 }, { id: 'lost_booking', name: 'Find the Booking', station: 'hotel_reception', minutes: 5, anim: 'talk', bonus: 1.5, tier: 2 },
    { id: 'plan_evening', name: 'Plan an Evening', station: 'hotel_concierge', minutes: 6, anim: 'talk', bonus: 1.5, tier: 3 }, { id: 'room_board', name: 'Post the Room Board', station: 'hotel_reception', minutes: 5, anim: 'work', bonus: 1.5, tier: 3 }],
  firstDay: { by: "odile", hello: "First evening. Gus shows you the cart, Marisol the keys. The answer is never no. It is \"let me see what can be done\".",
    phases: { open: "Before check-in. Bags to storage, keys pulled.", build: "Check-in time. Read the suitcase before you lift it.", rush: "The evening rush. The house is full. Nobody is told they look wet.", lull: "The brass bell. Room 710. Mrs. Voss.", close: "Night handover. The last key, the last cart." }, bye: "Every guest is where they should be. That is the job. Good night." },
  games: {
    cart: { teach: { by: "gus_door", lines: ["Drag each case to the left or the right side.", "Heavier ones go underneath.", "Keep the sides within 1. If it tips, tap a side."] }, title: 'The Luggage Cart', hint: 'Drag each case to a side. Heavier ones underneath. Both sides within 1.', tier: 1, make: gCart },
    keys: { teach: { by: "marisol", lines: ["Read the room number on the slip.", "Many keys look alike. Tap exactly that number.", "And only that key."] }, title: 'The Key Rack', hint: 'Read the room number. Tap that key, and only that key.', tier: 1, make: gKeys },
    bell: { teach: { by: "odile", lines: ["Mrs. Voss wants three things.", "Tap the two you can fetch.", "Answer the third kindly: never no, never a lie."] }, title: 'The Brass Bell', hint: 'Tap the two things you can fetch. Then answer the third kindly: never no, never a lie.', tier: 1, make: gBell },
    checkin: { teach: { by: "odile", lines: ["Ignore what they say. Look at what you notice.", "The suitcase, the shoes, the hour.", "Tap the welcome that fits what you saw."] }, title: 'Check In', hint: 'Ignore what they say. Read what you notice, and tap the right welcome.', tier: 2, make: gCheckin },
    where: { teach: { by: "odile", lines: ["A guest asks where they can do something.", "Tap the place in Maple Bay that answers it.", "A real place. They will walk there."] }, title: 'Where Can I...?', hint: 'Tap the place in Maple Bay that answers the question.', tier: 2, make: gWhere },
    lost: { teach: { by: "marisol", lines: ["It is in the book under another name.", "Day, nights and beds must all match.", "Tap the booking where all three do."] }, title: 'Not in the Book', hint: 'It is under another name. Tap the booking whose day, nights and beds all match.', tier: 2, make: gLost },
    evening: { teach: { by: "odile", lines: ["Pick dinner, a show, and the ride.", "The times must join up: they make the door.", "The mood they asked for, and a way home."] }, title: 'Plan an Evening', hint: 'Pick dinner, a show and the ride so they make the door in time, in the right mood, and get home.', tier: 3, tall: true, make: gEvening },
    board: { teach: { by: "odile", lines: ["Tap a card to change it: a room, the suite, walked.", "Suite: an occasion. If two, the most stays before.", "Walk: 1 night, no occasion, not a regular. Then POST."] }, title: 'The Room Board', hint: 'Tap a card to change it: one guest gets the suite, one is walked. Follow the rules.', tier: 3, tall: true, make: gBoard },
  },
  shift: (level, h) => {
    const s = h.s, T3 = h.tier, DESK = { tag: 'hotel_reception' };
    const arrive = () => (T3 >= 2 ? { title: 'An arrival at the desk', custAt: DESK, steps: [s('check_in', { game: 'checkin' }), s('bags_up', { game: 'cart', carry: 'box' }), s('call_lift', { any: 1 })] }
      : { title: 'An arrival', custAt: DESK, steps: [s('fetch_key', { game: 'keys' }), s('bags_up', { game: 'cart', carry: 'box' }), s('call_lift', { any: 1 })] });
    const tk = (a, b) => ({ id: 'arr', every: [a, b], first: 2, max: 1, patience: 130, make: arrive });
    const ask = { id: 'ask', tier: 2, every: [34, 46], first: 12, max: 1, patience: 100, make: () => ({ title: 'A guest at the desk: "Where can I...?"', custAt: { tag: 'hotel_concierge' }, steps: [s('where_can_i', { game: 'where' })] }) };
    const eve = { id: 'eve', tier: 3, every: [40, 55], first: 15, max: 1, patience: 110, make: () => ({ title: 'A guest wants an evening planned', custAt: { tag: 'hotel_concierge' }, steps: [s('plan_evening', { game: 'evening' })] }) };
    const key = { id: 'key', every: [30, 40], first: 8, max: 1, patience: 120, make: () => ({ title: 'A guest is locked out of 204', custAt: DESK, steps: [s('fetch_key', { name: 'Find the Spare Key', game: 'keys', custLeave: 1 })] }) };
    const lift = { id: 'lift', filler: 1, make: () => ({ title: 'A quiet lobby', steps: [s('call_lift', { any: 1 })] }) };
    return [
      { id: 'open', name: 'Before check-in', share: .12, say: 'Gus: "Good afternoon. Welcome to the Grand Maple. Four hundred and one."', must: [
        { id: 'cart', make: () => ({ title: 'The morning\'s bags, to storage', steps: [s('bags_up', { name: 'Load the Cart', game: 'cart' })] }) }, { id: 'keys', make: () => ({ title: 'Keys for the early arrivals', steps: [s('fetch_key', { name: 'Pull the Keys', game: 'keys' })] }) }] },
      { id: 'build', name: 'Check-in time', share: .26, say: 'Odile: "Three o\'clock. A suitcase tells you everything. Read it before you lift it."', stream: [tk(20, 28), ask, key, lift] },
      { id: 'rush', name: 'The evening rush', share: .24, say: 'Odile: "The house is full tonight. Nobody is told that they look wet."', must: [
        { id: 'lost', tier: 2, par: true, make: () => ({ title: '"My booking is not in your book"', custAt: DESK, steps: [s('lost_booking', { game: 'lost' }), s('fetch_key', { game: 'keys' })] }) },
        { id: 'board', tier: 3, par: true, make: () => ({ title: 'A full house: post the board', steps: [s('room_board', { game: 'board' })] }) }], stream: [tk(16, 22), ask, key, eve] },
      { id: 'lull', name: 'The brass bell', share: .18, say: 'Mrs. Voss, by telephone: "I rang for a lemon. Forty minutes ago. I have had to drink it plain."', must: [
        { id: 'bell', par: true, make: () => ({ title: 'The brass bell: 710', steps: [s('bell_710', { game: 'bell' })] }) }], stream: [eve, tk(26, 34), ask, key, lift] },
      { id: 'close', name: 'Night handover', share: .2, say: 'Marisol: "Golden hour is over. Everybody is their real age again. Good night."', must: [
        { id: 'late', make: () => ({ title: 'The last arrival', steps: [s('fetch_key', { name: 'The Last Key', game: 'keys' }), s('bags_up', { name: 'The Last Cart', game: 'cart' })] }) },
        { id: 'tomorrow', tier: 3, make: () => ({ title: 'Mrs. Voss wants tomorrow planned', steps: [s('plan_evening', { name: 'An Evening for 710', game: 'evening' })] }) }], stream: [lift] }];
  },
  goals: [
    { id: 'nowait', text: 'Nobody waits at the desk past patience', bonus: 3, test: s => s.missed === 0 && s.tasks > 0 },
    { id: 'cart', text: 'Every cart rolls: 2 stars or better', bonus: 3, test: s => s.count('cart') > 0 && s.min('cart') >= .55 },
    { id: 'keys', text: 'Nobody is sent to the wrong room', bonus: 4, test: s => s.count('keys') > 0 && s.min('keys') >= .85 },
    { id: 'voss', text: 'Mrs. Voss is told neither no nor a lie', bonus: 4, test: s => s.best('bell') >= .85 },
    { id: 'book', text: 'Open and hand over by the book', bonus: 3, test: s => s.phase('open').done >= s.phase('open').must && s.phase('close').must > 0 && s.phase('close').done >= s.phase('close').must },
    { id: 'notice', tier: 2, text: 'Notice every guest', bonus: 4, test: s => s.count('checkin') > 0 && s.min('checkin') >= .85 },
    { id: 'found', tier: 2, text: 'The lost booking found at the first look', bonus: 4, test: s => s.best('lost') >= .95 },
    { id: 'eve', tier: 3, text: 'An evening where every time joins up', bonus: 5, test: s => s.count('evening') > 0 && s.min('evening') >= .95 },
    { id: 'board', tier: 3, text: 'The right suite, the right walk', bonus: 5, test: s => s.best('board') >= .95 }],
  pace: 4,
};
export const order = 144;
export function init(G) { G.jobGames.register(quicker(SPEC, G, { bags_up: 2, check_in: 2, where_can_i: 2, bell_710: 3, call_lift: 1 })); }   /* real-play QA: more (and more varied) games in a shift */
