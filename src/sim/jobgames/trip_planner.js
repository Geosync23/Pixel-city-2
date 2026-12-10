// trip_planner.js — the TRIP PLANNER at Far & Wide Travel (Copper Kettle Court, Market St; data: story/newjobs/_trip_planner.js). Worker C, round 2.
//
// DESIGN. The fantasy: you have never been to half these places, and because of you two hundred people have. Core loop at your desk: the connection (the
// earliest onward train that still leaves time to change), the papers (what this traveller needs for where they are going, by the rule card on the wall) and the
// seat (put the family where they asked to sit). Tier 2 (Travel agent) builds whole trips: the budget (how many nights the money really buys) and the route (the
// coast towns in an order that never doubles back). Tier 3 (Trip planner) has an office: the family with five opinions round the boardroom table (the one plan
// that gives the most of them what they want), and the rescue with the door shut: a cancelled flight, an airline on hold, and the nerve to stay on the line.
import { pick, dial, order as inOrder, drag, hold, meter, paper, officeShift, officeGoals, K, R, box, INK, GOOD, BAD, GOLD, T } from './_office_kit.js';
import { withBye } from './_librarian_base.js';

const PUR = '#7a55b0', hm = v => Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0');
function connect(E, ctx) {
  return pick(E, { n: 4, time: 11, cap: 'They need time to change trains. Tap the EARLIEST departure they can make.',
    make() { const arr = K.irnd(9, 18) * 60 + K.pick([0, 10, 20, 35, 50]), need = K.pick(ctx.level >= 2 ? [10, 15, 20] : [15]), a = arr + need - K.pick([5, 10]), b = arr + need + K.pick([0, 5]), c = b + K.pick([20, 30, 45]), L = K.shuffle([a, b, c]);
      return { arr, need, b, opts: L.map((v, i) => ({ r: [100, 30 + i * 21, 70, 17], label: 'DEP ' + hm(v), ok: v === b })) }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#2a2733'); box(g, 6, 16, 84, 44, '#1b1a24'); T(g, 'ARRIVES', 12, 21, '#e8c06a'); T(g, hm(r.arr), 12, 30, '#ffb050', { s: 2 }); T(g, 'PLATFORM 2', 12, 46, '#8a8478'); box(g, 6, 66, 84, 24, '#fff6c8'); K.para(g, 'NEEDS ' + r.need + ' MIN TO CHANGE', 10, 71, 18, INK); T(g, 'ONWARD', 135, 18, '#e8c06a', { align: 'c' }); },
    good: r => hm(r.b) + '. THEY WILL MAKE IT.', bad: r => 'THE ' + hm(r.b) + ' WAS THE ONE' });
}

const ZONES = [['THE ISLANDS', 'ID CARD'], ['ABROAD', 'PASSPORT'], ['FAR ABROAD', 'VISA'], ['HOME COAST', 'NOTHING']], DEST = [['GULL ISLE', 0], ['PORT SOLACE', 0], ['VERMILLION', 1], ['SAINT ODA', 1], ['KESH', 2], ['THE HIGH DESERT', 2], ['MARLOW SANDS', 3], ['EAST QUAY', 3]];
function papers(E, ctx) {
  return pick(E, { n: 4, time: 10, cap: 'Find the zone on the rule card. Tap what this traveller must carry.',
    make() { const d = K.pick(DEST), L = K.shuffle([0, 1, 2, 3]); return { d, opts: L.map((q, i) => ({ r: [3 + i * 44, 91, 42, 15], label: ZONES[q][1], ok: q === d[1] })) }; },
    draw(g, r) { R(g, 0, 9, 180, 101, PUR); paper(g, 6, 13, 92, 70, 'RULE CARD', '#3a2a5a'); ZONES.forEach((z, k) => { T(g, z[0], 10, 27 + k * 14, '#8a8272'); T(g, z[1], 10, 33 + k * 14, INK); }); box(g, 104, 18, 70, 50, '#fff6c8'); T(g, 'GOING TO', 139, 23, '#8a8272', { align: 'c' }); K.para(g, r.d[0], 108, 33, 15, INK); T(g, ZONES[r.d[1]][0], 139, 56, PUR, { align: 'c' }); },
    good: r => ZONES[r.d[1]][1] + '. THEY ARE READY.', bad: r => r.d[0] + ' NEEDS: ' + ZONES[r.d[1]][1] });
}

const SEATS = []; for (let rw = 0; rw < 3; rw++) for (let c = 0; c < 4; c++) SEATS.push([52 + c * 26 + (c > 1 ? 12 : 0), 26 + rw * 20, rw, c]);
function seat(E, ctx) {
  const ROW = ['FRONT', 'MIDDLE', 'BACK'];
  return drag(E, { n: 3, time: 11, cap: 'Drag their tag to the seat they asked for.',
    make() { const k = K.irnd(0, 11), s = SEATS[k], side = s[3] === 0 || s[3] === 3 ? 'WINDOW' : 'AISLE', lr = s[3] < 2 ? 'LEFT' : 'RIGHT'; return { k, to: [s[0] + 9, s[1] + 7], p: [20, 94], tol: 8, grab: 16, ask: ROW[s[2]] + ' ROW, ' + lr + ' ' + side }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#cfe0e8'); box(g, 40, 16, 134, 72, '#f4f8fa'); T(g, 'FRONT', 46, 19, '#8a8478'); R(g, 114, 20, 8, 66, '#d8e4ea'); SEATS.forEach((s, i) => { box(g, s[0], s[1], 18, 14, '#7aa0d0'); R(g, s[0] + 2, s[1] + 2, 14, 4, '#9fc0e8'); }); T(g, 'W', 44, 46, '#8a8478'); T(g, 'W', 168, 46, '#8a8478');
      box(g, 2, 44, 36, 34, '#fff6c8'); K.para(g, r.ask, 4, 48, 8, INK); box(g, r.p[0] - 9, r.p[1] - 6, 18, 12, r.held ? GOLD : PUR); T(g, 'TAG', r.p[0], r.p[1] - 2, '#fff', { align: 'c' }); },
    good: () => 'EXACTLY THE SEAT THEY WANTED', bad: r => 'THEY ASKED FOR ' + r.ask });
}

function fare(E, ctx) {
  return dial(E, { n: 3, time: 16, cap: 'Add up the fare. Adults pay full, children pay half. Set the total.',
    make() { const full = K.pick([20, 30, 40, 60]), ad = K.irnd(1, 3), ch = K.irnd(ctx.level >= 2 ? 1 : 0, 3), target = ad * full + ch * full / 2; return { full, ad, ch, target, v: Math.max(0, target + K.pick([-30, -20, 10, 20])), step: 10, lo: 0, tol: 10, ok: 'TICKET' }; },
    draw(g, r) { R(g, 0, 9, 180, 101, PUR); paper(g, 8, 13, 164, 70, 'FARE TABLE', '#3a2a5a'); T(g, 'ADULT', 14, 28, '#8a8272'); T(g, '$' + r.full, 166, 28, INK, { align: 'r' }); T(g, 'CHILD', 14, 37, '#8a8272'); T(g, 'HALF', 166, 37, INK, { align: 'r' }); R(g, 14, 45, 152, 1, INK);
      for (let k = 0; k < r.ad; k++) K.face(g, 14 + k * 16, 49, 300 + k * 7, 0); for (let k = 0; k < r.ch; k++) { box(g, 70 + k * 14, 53, 9, 9, '#f2c230'); T(g, 'C', 74 + k * 14, 55, INK, { align: 'c' }); } T(g, r.ad + ' ADULT' + (r.ad > 1 ? 'S' : '') + (r.ch ? ', ' + r.ch + ' CHILD' + (r.ch > 1 ? 'REN' : '') : ''), 14, 68, INK); T(g, 'TOTAL', 8, 88, '#e8dcf4'); T(g, '$' + r.v, 40, 86, '#fff', { s: 2 }); },
    good: r => '$' + r.target + '. TICKETS PRINTED.', bad: r => 'THE FARE IS $' + r.target });
}

function budget(E, ctx) {
  return dial(E, { n: 3, time: 18, cap: 'Take the fares off the budget. How many whole nights does the rest buy?',
    make() { const hotel = K.pick([60, 80, 90, 120]), fares = K.irnd(2, 6) * 50, nights = K.irnd(2, 7), budget2 = fares + hotel * nights + K.pick([0, 10, 30, hotel - 10]), target = Math.floor((budget2 - fares) / hotel); return { hotel, fares, budget: budget2, target, v: Math.max(1, target + K.pick([-2, -1, 1, 2])), step: 1, lo: 1, hi: 12, tol: 1, ok: 'BOOK' }; },
    draw(g, r) { R(g, 0, 9, 180, 101, PUR); paper(g, 8, 13, 164, 70, 'THE BUDGET', '#3a2a5a'); T(g, 'THEY HAVE', 14, 27, '#8a8272'); T(g, '$' + r.budget, 166, 25, INK, { align: 'r', s: 2 }); T(g, 'FARES', 14, 41, '#8a8272'); T(g, '$' + r.fares, 166, 41, INK, { align: 'r' }); T(g, 'HOTEL, A NIGHT', 14, 50, '#8a8272'); T(g, '$' + r.hotel, 166, 50, INK, { align: 'r' }); R(g, 14, 58, 152, 1, INK);
      const cost = r.fares + r.hotel * r.v; T(g, r.v + ' NIGHTS', 14, 66, INK, { s: 2 }); T(g, '$' + cost, 166, 68, cost > r.budget ? BAD : '#1f6f3a', { align: 'r' }); },
    good: r => r.target + ' NIGHTS. NOT A PENNY OVER.', bad: r => 'THE MONEY BUYS ' + r.target + ' NIGHTS' });
}

const TOWNS = ['ASH', 'BRINE', 'CROW', 'DUNE', 'EEL'];
function route(E, ctx) {
  return inOrder(E, { n: 2, time: 18, cap: 'Start at the flag. Tap the towns along the coast in order, never doubling back.',
    make() { const n = ctx.level >= 3 ? 5 : 4, xs = K.sample([24, 50, 76, 102, 128, 152], n), from = Math.random() < .5 ? 'W' : 'E', nm = K.sample(TOWNS, n), items = xs.map((x, k) => ({ r: [x - 12, 40 + K.irnd(0, 3) * 10, 24, 14], x, nm: nm[k] })), seq = items.map((q, k) => k).sort((a, b) => from === 'W' ? items[a].x - items[b].x : items[b].x - items[a].x); return { items, seq, from }; },
    draw(g, r) { R(g, 0, 9, 180, 55, '#9fd4ee'); R(g, 0, 58, 180, 52, '#e8dcb0'); for (let x = 0; x < 180; x += 6) R(g, x, 56 + ((x / 6) % 2), 6, 3, '#f4f8fa'); r.items.forEach((q, k) => { const inn = r.in.includes(k); box(g, q.r[0], q.r[1], 24, 14, inn ? '#bfe8b0' : '#fbf7ea'); T(g, q.nm.slice(0, 5), q.r[0] + 12, q.r[1] + 4, INK, { align: 'c' }); });
      const fx = r.from === 'W' ? 4 : 174; R(g, fx, 78, 1, 16, INK); R(g, fx + (r.from === 'W' ? 1 : -7), 78, 7, 5, BAD); T(g, 'START', r.from === 'W' ? 14 : 166, 98, INK, { align: r.from === 'W' ? 'l' : 'r' }); T(g, 'STOP ' + Math.min(r.seq.length, r.done + 1) + ' OF ' + r.seq.length, 90, 14, INK, { align: 'c' }); },
    good: () => 'ALONG THE COAST, NO MILE TWICE', bad: () => 'THAT DOUBLES BACK' });
}

const WISH = ['BEACH', 'MUSEUM', 'FOOD', 'HIKE', 'SHOPS', 'BOAT'];
function family(E, ctx) {
  return pick(E, { n: 3, time: 16, cap: 'Five people, five wishes. Tap the day plan that gives the MOST of them what they want.',
    make() { const w = K.sample(WISH, 5), other = WISH.find(x => !w.includes(x)), best = K.sample(w, 3), mid = K.sample(w, 2).concat([other]), low = [K.pick(w), other, other === 'BOAT' ? 'NAP' : 'NAP'], L = K.shuffle([best, mid, low]); return { w, sd: w.map(() => K.irnd(1, 4000)), opts: L.map((p, i) => ({ r: [6 + i * 58, 62, 54, 40], p, ok: p === best, half: p === mid })) }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#6a4028'); r.w.forEach((x, k) => { K.face(g, 10 + k * 35, 13, r.sd[k], 0); T(g, x.slice(0, 6), 16 + k * 35, 28, '#fff6c8', { align: 'c' }); }); r.opts.forEach((q, i) => { box(g, q.r[0], q.r[1], 54, 40, S.fb > 0 && q.ok ? '#bfe8b0' : '#fbf7ea'); T(g, 'PLAN ' + 'ABC'[i], q.r[0] + 27, q.r[1] + 3, PUR, { align: 'c' }); q.p.forEach((x, k) => { T(g, x, q.r[0] + 5, q.r[1] + 12 + k * 8, r.w.includes(x) ? INK : '#a8a090'); }); }); T(g, 'THEY WANT:', 6, 38, '#e8c06a'); T(g, 'COUNT THE WISHES EACH PLAN GRANTS', 90, 50, '#fff6c8', { align: 'c' }); },
    good: () => 'THREE WISHES OUT OF FIVE. PEACE.', bad: () => 'ANOTHER PLAN GRANTED MORE WISHES' });
}

function rescue(E, ctx) {
  return hold(E, { n: 3, time: 9, cap: 'The flight is cancelled. Hold the line. Let go the moment the airline answers: the gold.',
    make() { const lo = K.rnd(.45, .7), w = ctx.level >= 4 ? .1 : .14; return { lo, hi: lo + w, rate: K.rnd(.3, .42), word: 'HOLD ON', btn: [60, 90, 60, 17] }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#2a2733'); box(g, 8, 14, 164, 20, '#1b1a24'); T(g, 'FLIGHT FW 204', 14, 18, '#ffb050'); T(g, 'CANCELLED', 166, 18, '#ff5a4a', { align: 'r' }); T(g, 'SIX PEOPLE AT GATE 3', 14, 26, '#8a8478'); const ring = r.held && Math.floor(S.age * 4) % 2; T(g, r.v > r.lo && r.v < r.hi ? '"AIRLINE DESK, HELLO?"' : r.held ? (ring ? 'RING RING' : '. . .') : 'PICK UP THE TELEPHONE', 90, 44, r.v > r.lo && r.v < r.hi ? '#7ae08a' : '#fff', { align: 'c' });
      T(g, 'HUNG UP', 12, 58, '#ff8a7a'); T(g, 'CUT OFF', 168, 58, '#ff8a7a', { align: 'r' }); meter(g, 12, 68, 156, r, PUR); },
    good: () => 'SIX SEATS ON THE 19:40. THEY GO.', bad: r => r.v < r.lo ? 'YOU HUNG UP TOO SOON' : 'YOU MISSED THEM. BACK OF THE QUEUE.' });
}

const SPEC = {
  job: 'trip_planner',
  tiers: [
    { name: 'Junior agent', does: 'Find the connection, check the papers, seat the travellers',
      tease: [{ who: 'ansel_rail', text: 'Agents plan whole routes. Never the same mile twice. It is a kind of music.' }, { who: 'dotty_visa', text: 'Wait till you do a budget, pet. Everybody wants seven nights on four nights\' money.' },
        { who: 'wren_faraway', text: 'When you can read a timetable like a menu, I will give you a whole coast to plan.' }, { who: 'pemberton', text: 'One day you shall plan my trip. I have been about to go for eleven years.' }] },
    { name: 'Travel agent', does: 'Make the budget buy its nights, route the coast without doubling back', welcome: { by: 'ansel_rail', text: 'Whole trips now. A good route never crosses its own track. Watch one. Then yours.' },
      tease: [{ who: 'wren_faraway', text: 'Planners sit a family round a table. Five opinions. One holiday.' }, { who: 'dotty_visa', text: 'There\'s a spare room upstairs, pet. Wren keeps dusting it.' },
        { who: 'ansel_rail', text: 'When a flight is cancelled, a planner shuts a door and stays on the line.' }, { who: 'wren_faraway', text: 'The room upstairs. I have put a globe in it. No reason.' }] },
    { name: 'Trip planner', does: 'At the big table: one plan for a family of five opinions; in your own office: the rescue call', welcome: { by: 'wren_faraway', text: 'Your own office: the room upstairs, over the shop. When a flight dies, shut the door and do not hang up.' } },
  ],
  firstDay: { by: 'wren_faraway', hello: 'Your desk, your name, a map of everywhere. Today we go slowly: nobody misses a train.', phases: { open: 'A connection first. Earliest train they can really make.', morning: 'Now papers. The rule card tells you everything.', midday: 'Seats after lunch. Put them where they asked.', rush: 'Two together: the connection, then the seat.', close: 'Brochures straight, timetable shut. Lovely.' }, bye: 'Nobody stranded on your first day. I was stranded on mine. Tomorrow!' },
  tasks: [],
  games: {
    connect: { title: 'The Connection', hint: 'Earliest departure they can make.', tier: 1, teach: { by: 'ansel_rail', lines: ['Add the changing time to the arrival.', 'A train before that leaves without them.', 'Tap the earliest one after it.'] }, make: connect },
    papers: { title: 'The Papers', hint: 'Zone on the rule card, then what to carry.', tier: 1, teach: { by: 'dotty_visa', lines: ['The yellow card says which zone, pet.', 'Find that zone on the rule card.', 'Tap what it says under it. That is all.'] }, make: papers },
    seat: { title: 'The Seat', hint: 'Drag the tag to the seat they asked for.', tier: 1, teach: { by: 'dotty_visa', lines: ['Front of the coach is at the top.', 'Windows are the outside seats: W.', 'Drag their tag onto the seat they asked for.'] }, make: seat },
    fare: { title: 'The Fare', hint: 'Adults full, children half. Set the total.', tier: 1, teach: { by: 'ansel_rail', lines: ['The table gives the adult fare. A child pays half.', 'Count the adults and the children in the party.', 'Use - and + to the total. Then TICKET.'] }, make: fare },
    budget: { title: 'The Budget', hint: 'Budget less fares, divided by the nightly rate.', tier: 2, teach: { by: 'wren_faraway', lines: ['Take the fares off the budget first.', 'Use - and + until the cost turns green.', 'The MOST nights that stay green. Then BOOK.'] }, make: budget },
    route: { title: 'The Coast Route', hint: 'From the flag, along the coast, in order.', tier: 2, teach: { by: 'ansel_rail', lines: ['Find the flag: the trip starts there.', 'Tap the nearest town, then the next along.', 'Never go back past a town you have done.'] }, make: route },
    family: { title: 'Five Opinions', hint: 'Tap the plan that grants the most wishes.', tier: 3, teach: { by: 'wren_faraway', lines: ['Along the top: what each of them wants.', 'Each plan lists three things for the day.', 'Tap the plan with the most of their wishes.'] }, make: family },
    rescue: { title: 'The Rescue', hint: 'Hold the line. Let go in the gold.', tier: 3, teach: { by: 'wren_faraway', lines: ['Shut the door. Hold HOLD ON.', 'The gold is when the airline picks up.', 'Let go then. Not before. Not after.'] }, make: rescue },
  },
  shift: (level, h) => officeShift(h, { piece: 'A school party of forty, all at once',
    ph: [['open', 'Brochures out', 'Wren: "Good morning! Somebody is going somewhere today because of us."'], ['morning', 'The morning walk-ins', 'Dotty: "Kettle\'s on, pet. Mr. Pemberton is here about his trip again."'], ['midday', 'Before lunch', 'Ansel: "The 12:10 is the 12:14 this week. Engineering works. I have a list."'], ['rush', 'The afternoon rush', 'Wren: "Everybody books their summer at four o\'clock on a wet Tuesday."'], ['close', 'Timetables shut', 'Dotty: "Brochures straight, pet. Then home."']],
    g: { a: { task: 'find_connection', game: 'connect', titles: ['Will they make the connection?', 'A change at Marlow Junction', 'The onward train'] }, g: { task: 'check_papers', game: 'papers', any: 1, titles: ['What must they carry?', 'Papers for the Okonkwos', 'Check it on the rule card'] }, b: { task: 'book_seat', game: 'seat', titles: ['A seat by the window, please', 'Seat the honeymooners', 'They asked for the front'] },
      h: { task: 'work_fare', game: 'fare', titles: ['Tickets for a family', 'What is the fare?', 'A party for the coast line'] },
      c: { task: 'do_budget', game: 'budget', titles: ['How many nights will it buy?', 'A week on a weekend\'s money', 'The budget for the Hills'] }, d: { task: 'plan_route', game: 'route', any: 1, titles: ['Route the coast tour', 'Never the same mile twice', 'Ansel wants to check your route'] },
      e: { task: 'rescue_call', game: 'rescue', titles: ['A cancelled flight: shut your door'] }, f: { task: 'family_plan', game: 'family', titles: ['A family of five, at the big table'] } },
    fill: { task: 'stock_brochures', titles: ['Straighten the brochures', 'Brochures for the rack', 'The timetable shelf'] } }),
  goals: officeGoals({ a: 'connect', b: 'seat', c: 'budget', d: 'route', e: 'rescue', f: 'family' }, { day: 'Nobody stranded: 3 stars overall', a: 'Every connection made', b: 'Everybody in the seat they asked for', lists: 'Brochures out to timetables shut: both lists done', c: 'Every budget buys its nights exactly', d: 'A route that never doubles back', e: 'The airline answered every time', f: 'The plan that pleased the most of them' }, 'open', 'close'),
  pace: 2.5,
};

const BYE = {
  fare: ['Ansel: "Right to the dollar. I checked it against the table."', 'Ansel: "Children are half. You charged the baby full fare."'],
  connect: ['Ansel: "They will make it with four minutes to spare."', 'Ansel: "They are on a platform, watching it leave."'],
  papers: ['Dotty: "Right papers, pet. Nobody turned back at the border."', 'Dotty: "Oh, pet. They will be stopped at the quay."'],
  seat: ['Dotty: "Exactly where they asked. They will remember that."', 'Dotty: "She wanted the window, pet. She said twice."'],
  budget: ['Wren: "Every night paid for and a little left for ice cream."', 'Wren: "The money runs out on the Thursday. Count again."'],
  route: ['Ansel: "Not one mile twice. It is a kind of music."', 'Ansel: "You went back on yourself. The coast only goes one way."'],
  family: ['Wren: "Three happy out of five. In a family, that is a miracle."', 'Wren: "Another plan pleased more of them. Count the wishes."'],
  rescue: ['Wren: "Six seats on the 19:40. You did not hang up. Bravo."', 'Wren: "We lost the line. They sleep at gate 3. Next time, hold."'],
};
export const order = 146;
export function init(G) { G.jobGames.register(withBye(SPEC, BYE)); }
