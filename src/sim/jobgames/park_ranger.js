// park_ranger.js — the PARK RANGER (a QUIET job of round 2: data in src/story/newjobs/_park_ranger.js) as its own little game (docs/JOBS_OVERHAUL.md 9).
//
// DESIGN. The fantasy: a hut by the river with a map, a radio on channel four and a kettle. A park is looked after best when nobody sees it being done. The core
// loop is KNOW WHERE EVERYTHING IS: a call comes in and you put your finger on the place, somebody describes a bird and you write its name on the board, and the
// first-aid box is filled again the same day. Over a shift: the morning check, the first walkers, the NOON RUSH (a kite in the pond and a grazed knee, at
// once), the long afternoon, lock-up. Tier 2 (Park Ranger): plan the round (every flagged spot, nearest next) and match lost property to its owner. Tier 3
// (Senior Ranger): write the incident report in the order things happened, and add up the gate count. What people remember: "a sort of brown one".
//
// GAMES (id, tier): radio 1 (tap the place the call names on the map), sightings 1 (the bird from its description), kit 1 (tap the empty compartments of the
// first-aid box), route 2 (tap the flagged spots nearest-first from the hut), lost 2 (the item that matches the description), report 3 (the lines of the report
// in order), count 3 (add the gate counters). THE SET PIECE: `kite` (a `run` step, noted 'kite'): the radio at the map -> the kit at the rack.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { walkToStation, closing } from './_station_agent_kit.js';
import { choice, picks, order as inOrder, ground } from './_quiet_kit.js';

const JOB = 'park_ranger', GRASS = '#cfe2b4', WATER = '#7fb8dc', PATH = '#e8dcc0', GREEN = '#3f7a55';
const PLACES = [['BANDSTAND', 34, 14], ['POND', 92, 36], ['MEADOW', 44, 52], ['CHESS', 128, 12], ['GLASSHOUSE', 136, 52], ['NORTH GATE', 84, 6], ['HUT', 160, 30]];
function parkMap(g, mark) { K.R(g, 0, 0, 180, 68, GRASS); K.R(g, 168, 0, 12, 68, WATER); K.disc(g, 92, 36, 11, WATER); K.line(g, 84, 0, 60, 68, PATH); K.line(g, 0, 30, 168, 30, PATH); K.line(g, 34, 14, 128, 12, PATH);
  for (let i = 0; i < 12; i++) K.disc(g, 10 + (i * 53) % 150, 8 + (i * 29) % 54, 2, i % 2 ? '#3f7a55' : '#5a9a5a'); PLACES.forEach((p, i) => { K.R(g, p[1] - 2, p[2] - 2, 5, 5, i === 6 ? '#8a5a3a' : '#b8342e'); K.text(g, p[0], Math.min(178 - K.textW(p[0]), Math.max(2, p[1] - K.textW(p[0]) / 2)), p[2] + 5, '#2a3a2a'); }); }
const prect = i => [PLACES[i][1] - 12, PLACES[i][2] - 8, 25, 20];

/* 1. the radio: put your finger on the place */
const CALLS = [['A LOST DOG, BARKING AT THE DUCKS.', 1], ['SOMEBODY FAINT BY THE BAND.', 0], ['A BEE SWARM ON A PICNIC RUG.', 2], ['A SQUIRREL HAS TAKEN A BISHOP.', 3], ['A CHILD LOCKED IN WITH THE FERNS.', 4], ['A BICYCLE CHAINED ACROSS THE GATE.', 5], ['A KITE IN THE WATER.', 1], ['A TUBA, ABANDONED.', 0], ['A BLANKET LEFT ON THE GRASS.', 2]];
function radioGame(E) {
  let bag = [];
  return picks(E, { n: 4, secs: 9, cap: 'Channel four. Listen to where it is, then put your finger on that place on the map. Corvin goes where you point.',
    round() { if (!bag.length) bag = K.shuffle(CALLS.map((_, i) => i)); const c = CALLS[bag.pop()]; return { c, spots: [0, 1, 2, 3, 4, 5].map(i => ({ r: prect(i), hit: i === c[1] })) }; },
    pic(g, r) { parkMap(g); K.R(g, 0, 68, 180, 42, '#3a4a3a'); K.text(g, 'RADIO, CHANNEL 4:', 6, 74, '#f2c230'); K.para(g, r.c[0], 6, 84, 42, '#f4f0e8'); } });
}
/* 2. the sightings board */
const BIRDS = [['SMALL. RED BREAST. SINGS FROM A RAIL.', 'ROBIN'], ['BLACK. YELLOW BEAK. PULLS WORMS.', 'BLACKBIRD'], ['A BLUE FLASH ALONG THE POND EDGE.', 'KINGFISHER'], ['GREY. TALL. STANDS LIKE A POST.', 'HERON'], ['GREEN HEAD. WANTS YOUR SANDWICH.', 'MALLARD'], ['SPOTTED CHEST. SMASHES SNAILS.', 'SONG THRUSH'], ['TINY. TAIL UP. VERY LOUD.', 'WREN'], ['A SORT OF BROWN ONE, IN THE HEDGE.', 'DUNNOCK']];
function sightingsGame(E) {
  let bag = [];
  return choice(E, { n: 4, secs: 11, cap: 'A walker describes what they saw. Tap its name so it goes up on the sightings board.',
    round() { if (!bag.length) bag = K.shuffle(BIRDS.map((_, i) => i)); const k = bag.pop(), opts = K.shuffle([BIRDS[k][1]].concat(K.sample(BIRDS.filter((_, i) => i !== k).map(b => b[1]), 2))); return { b: k, opts, k: opts.indexOf(BIRDS[k][1]), seed: K.irnd(0, 99) }; },
    pic(g, r, S) { ground(g, '#dfe6cf', '#2f4a3a'); K.face(g, 8, 12, 500 + r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0); K.bubble(g, 26, 6, 146, K.wrap('"' + BIRDS[r.b][0] + '"', 34), { tail: false }); K.text(g, 'SEEN THIS WEEK:', 6, 44, GREEN); K.text(g, S.wait > 0 ? BIRDS[r.b][1] : '...', 6, 54, K.INK, { s: 2 }); } });
}
/* 3. the first-aid box */
const KIT = ['PLASTERS', 'GAUZE', 'WIPES', 'TAPE', 'GLOVES', 'ICE PACK', 'BLANKET', 'SLING'];
function kitGame(E) {
  const cell = i => [6 + (i % 4) * 43, 16 + Math.floor(i / 4) * 44, 39, 40];
  return picks(E, { n: 3, secs: 11, cap: 'Whatever was used gets replaced the same day. Tap every EMPTY compartment of the box to restock it.',
    round() { const empty = K.sample([0, 1, 2, 3, 4, 5, 6, 7], 2 + (E.d > .4 ? 1 : 0)); return { spots: KIT.map((_, i) => ({ r: cell(i), hit: empty.includes(i) })) }; },
    pic(g, r) { ground(g, '#b8342e'); K.R(g, 2, 2, 176, 10, '#f4f0e8'); K.text(g, 'FIRST AID: CHECKED DAILY', 90, 4, '#b8342e', { align: 'c' }); r.spots.forEach((s, i) => { const q = s.r, full = !s.hit || s.got; K.R(g, q[0], q[1], q[2], q[3], '#f4f0e8'); K.text(g, KIT[i], q[0] + q[2] / 2, q[1] + 3, '#5b5566', { align: 'c' });
      if (full) { K.R(g, q[0] + 8, q[1] + 14, 23, 16, ['#f6d3b3', '#ffffff', '#cfe8f4', '#e8dcc0', '#a8c8e8', '#7fb8dc', '#d8a848', '#e8e0d0'][i]); K.R(g, q[0] + 8, q[1] + 14, 23, 3, '#c9c0b0'); } else K.text(g, 'EMPTY', q[0] + q[2] / 2, q[1] + 20, '#c9c0b0', { align: 'c' }); }); } });
}
/* 4. plan the round: nearest next, from the hut */
function routeGame(E) {
  return inOrder(E, { n: 2, secs: 16, cap: 'Start from the hut and always walk to the NEAREST flagged spot next. Tap them in that order.',
    round() { const pick = K.sample([0, 1, 2, 3, 4, 5], 4), seq = []; let at = 6, left = pick.slice(); while (left.length) { left.sort((a, b) => Math.hypot(PLACES[a][1] - PLACES[at][1], PLACES[a][2] - PLACES[at][2]) - Math.hypot(PLACES[b][1] - PLACES[at][1], PLACES[b][2] - PLACES[at][2])); at = left.shift(); seq.push(pick.indexOf(at)); } return { items: pick.map(i => ({ r: prect(i), p: i })), seq }; },
    pic(g, r) { parkMap(g); K.R(g, 0, 68, 180, 42, '#3a4a3a'); K.text(g, 'THE ROUND: FROM THE HUT, NEAREST NEXT.', 90, 76, '#f4f0e8', { align: 'c' }); let a = PLACES[6]; for (let k = 0; k < r.at; k++) { const b = PLACES[r.items[r.seq[k]].p]; K.line(g, a[1], a[2], b[1], b[2], '#b8342e'); a = b; } },
    item(g, it, st, r, pos) { const p = PLACES[it.p]; K.R(g, p[1], p[2] - 12, 1, 10, K.INK); K.R(g, p[1] + 1, p[2] - 12, 7, 5, st > 0 ? '#3f7a55' : st < 0 ? '#2a2733' : '#f2c230'); if (st > 0) K.text(g, String(pos + 1), p[1] + 3, p[2] - 11, '#ffffff'); } });
}
/* 5. lost property */
const THINGS = ['MITTEN', 'SCARF', 'WELLINGTON', 'CAP', 'UMBRELLA'], COLS = ['RED', 'BLUE', 'GREEN', 'YELLOW'], MARK = ['LEFT HAND', 'WITH A HOLE', 'NAME INSIDE', 'ONE BUTTON'];
function lostGame(E) {
  return choice(E, { n: 3, secs: 13, cap: 'Three things on the shelf look alike. Only one matches what they lost in every detail. Tap that one.',
    round() { const t = K.pick(THINGS), c = K.sample(COLS, 2), m = K.sample(MARK, 2), right = c[0] + ' ' + t + ', ' + m[0], opts = K.shuffle([right, c[1] + ' ' + t + ', ' + m[0], c[0] + ' ' + t + ', ' + m[1]]); return { say: 'A ' + c[0] + ' ' + t + '. ' + m[0] + '.', opts, k: opts.indexOf(right), seed: K.irnd(0, 99) }; },
    pic(g, r, S) { ground(g, '#dfe6cf', '#8a5a3a'); K.face(g, 8, 14, 700 + r.seed, S.wait > 0 ? (S.ok ? 1 : -1) : 0); K.bubble(g, 26, 8, 146, K.wrap('"I LOST ' + r.say + '"', 34), { tail: false }); K.text(g, 'THE LOST PROPERTY SHELF:', 6, 58, '#3a4a3a'); } });
}
/* 6. the incident report: in the order it happened */
const INCIDENTS = [['THE CALL COMES IN ON CHANNEL 4', 'CORVIN IS SENT TO THE POND', 'THE KITE IS LIFTED OUT', 'THE CHILD SIGNS THE BOOK'], ['A WALKER REPORTS A FALL', 'THE KIT IS TAKEN TO THE BAND', 'THE KNEE IS WASHED', 'THE BOX IS RESTOCKED'], ['A DOG IS SEEN ALONE', 'THE COLLAR TAG IS READ', 'THE OWNER IS PHONED', 'DOG AND OWNER LEAVE BY NORTH GATE']];
function reportGame(E) {
  return inOrder(E, { n: 2, secs: 18, cap: 'The report tells it in the order it happened. Tap the lines from first to last.',
    round(i) { const L = INCIDENTS[(i + K.irnd(0, 2)) % 3], slots = K.shuffle([0, 1, 2, 3]); return { items: L.map((t, k) => ({ r: [6, 16 + slots[k] * 22, 168, 19], label: t })), seq: [0, 1, 2, 3] }; },
    pic(g) { ground(g, '#e9e4d4'); K.text(g, 'INCIDENT REPORT: WHAT HAPPENED, IN ORDER', 90, 5, '#3a4a3a', { align: 'c' }); },
    item(g, it, st, r, pos) { const q = it.r; K.R(g, q[0], q[1], q[2], q[3], st > 0 ? '#cfe8c0' : st < 0 ? '#f0b8b0' : '#ffffff'); K.R(g, q[0], q[1] + q[3] - 1, q[2], 1, '#b8b0a8'); K.text(g, (st > 0 ? (pos + 1) + '. ' : '') + it.label, q[0] + 4, q[1] + 7, K.INK); } });
}
/* 7. the gate count */
function countGame(E) {
  return choice(E, { n: 3, secs: 16, cols: 2, cap: 'Three gate counters. Add them for the day book. Billie adds it herself afterwards, so be right.',
    round() { const a = K.irnd(21, 68), b = K.irnd(14, 55), c = K.irnd(9, 40), t = a + b + c, opts = K.shuffle([t, t + 10, t - 10, t + K.pick([-1, 1, 2])]); return { v: [a, b, c], opts: opts.map(String), k: opts.indexOf(t) }; },
    pic(g, r) { ground(g, '#dfe6cf'); ['NORTH GATE', 'SOUTH GATE', 'RIVER GATE'].forEach((nm, i) => { K.card(g, 6 + i * 58, 8, 52, 44); K.text(g, nm, 32 + i * 58, 12, '#3a4a3a', { align: 'c' }); K.R(g, 14 + i * 58, 24, 36, 18, '#2a2733'); K.text(g, String(r.v[i]).padStart(3, '0'), 32 + i * 58, 28, '#f2c230', { align: 'c', s: 2 }); }); K.text(g, 'VISITORS TODAY, ALL GATES:', 90, 58, '#3a4a3a', { align: 'c' }); } });
}

/* the set piece: a kite in the pond and a grazed knee, at once */
async function kite(ctx) {
  const qs = []; toast('The radio: a kite in the pond, a child reaching for it. And a grazed knee at the bandstand.', 'info', 3200);
  try { for (const [id, tag] of [['radio', 'ranger_map'], ['kit', 'ranger_rack']]) { await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data: { kite: 1 } }); if (q === null || q === undefined) { toast('The calls are still open: the ticket stays.', 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(q >= .85 ? 'Billie: "Kite out, knee washed, box full. Nobody noticed. Good."' : 'Billie: "Everybody is dry and patched. We will be quicker to the map next time."', q >= .85 ? 'good' : 'info', 3200); return q;
}

const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Seasonal Ranger', does: 'Answer the radio at the map, log the sightings, keep the first-aid box full', welcome: { by: 'corvin', text: '(whispering) I will show you the board and the box. Billie shows you the radio. The first ones are practice.' }, tease: [
      { who: 'billie', text: 'I plan the rounds. Every flagged spot, nearest next. Watch how I do it. You will do it soon.' }, { who: 'junie', text: 'There is a shelf of lost things. I am not allowed to give them back. A real ranger is.' }, { who: 'osip', text: 'One day YOU will write the reports. I shall dictate. You will keep up.' }] },
    { name: 'Park Ranger', does: 'Plan the round and return lost property to the right owner', welcome: { by: 'billie', text: 'The hat, the round and the lost shelf. Nearest spot next, and never hand over a mitten on colour alone.' }, tease: [
      { who: 'billie', text: 'A senior writes the incident reports. What happened, in order. No adjectives.' }, { who: 'junie', text: 'Billie adds up the gates every night. I check her. She has been wrong once.' }] },
    { name: 'Senior Ranger', does: 'Write the incident report in order and add up the gate count', welcome: { by: 'billie', text: 'Reports and the day book. Tell it in the order it happened. Add the gates twice.' } }],
  tasks: [{ id: 'kite_call', name: 'A Kite in the Pond', station: 'ranger_map', minutes: 9, anim: 'stand', bonus: 2.5, tier: 1, countsAs: 2 }, { id: 'gate_count', name: 'The Gate Count', station: 'ranger_desk', minutes: 4, anim: 'read', bonus: 1.25, tier: 3 }],
  sets: { kite: 'A Kite in the Pond' },
  firstDay: { by: 'billie', hello: 'First day. Channel four, the map, the kettle. Corvin whispers. It is the birds, not you.',
    phases: { open: 'Box first. Then the board. The park is already awake.', build: 'First walkers. They will describe birds badly. Do your best.', rush: 'Two calls at once. Map first. Then your feet.', lull: 'The long afternoon. Oil something.', close: 'Box full, board up to date, then we lock the gates.' }, bye: 'Nobody noticed the park today. Good first day.' },
  games: {
    radio: { teach: { by: 'billie', lines: ['A call names a place. Find it on the map.', 'Tap that spot. Corvin goes where you point.', 'Look first, then tap. A wrong spot wastes his legs.'] }, title: 'Channel Four', hint: 'Tap the place on the map that the call names.', tier: 1, make: radioGame },
    sightings: { teach: { by: 'corvin', lines: ['People describe birds badly. Listen anyway.', 'Tap the name that fits what they saw.', 'A sort of brown one is always a dunnock.'] }, title: 'The Sightings Board', hint: 'Tap the bird that fits the description.', tier: 1, make: sightingsGame },
    kit: { teach: { by: 'corvin', lines: ['Eight compartments. Each has its thing.', 'Tap every EMPTY one to restock it.', 'Leave the full ones. Full is the goal.'] }, title: 'The First-Aid Box', hint: 'Tap every empty compartment.', tier: 1, make: kitGame },
    route: { teach: { by: 'billie', lines: ['Start at the hut, by the river.', 'Tap the nearest flag. Then the nearest to that.', 'Nearest next, until the flags run out.'] }, title: 'Plan the Round', hint: 'From the hut: tap the nearest flag next, every time.', tier: 2, make: routeGame },
    lost: { teach: { by: 'billie', lines: ['They tell you what they lost. Every detail.', 'Three things look alike. One matches fully.', 'Colour AND the mark. Never colour alone.'] }, title: 'Lost Property', hint: 'Tap the one item that matches every detail.', tier: 2, make: lostGame },
    report: { teach: { by: 'billie', lines: ['A report is what happened, in order.', 'Tap the first thing first. Then the next.', 'No adjectives. Mr. Petrenko supplies those.'] }, title: 'The Incident Report', hint: 'Tap the lines in the order things happened.', tier: 3, tall: false, make: reportGame },
    count: { teach: { by: 'billie', lines: ['Three gates, three counters.', 'Add them. Tap the total.', 'I add it again at night. Be right.'] }, title: 'The Gate Count', hint: 'Add the three gate counters.', tier: 3, make: countGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game, any: 1 }, so))] }) }, o);
    const fill = { id: 'fill', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1) % 4; return n === 1 ? { title: 'The radio crackles', steps: [s('radio_call', { game: 'radio' })] } : n === 2 ? { title: 'A walker at the hatch: "I saw a bird"', steps: [s('log_sighting', { game: 'sightings' })] } : n === 3 ? { title: 'Somebody borrowed a plaster', steps: [s('check_kit', { game: 'kit' })] } : { title: 'A quiet minute', steps: [s('oil_tools')] }; } };
    return [
      { id: 'open', name: 'The morning check', share: .15, say: 'Billie: "Box first. Then the board. Kettle is on. That is an order."', must: [one('box', 'check_kit', 'kit', 'Check the first-aid box'), one('board', 'log_sighting', 'sightings', 'Corvin\'s dawn list for the board')] },
      { id: 'build', name: 'First walkers', share: .23, say: 'Corvin: "(whispering) Somebody is going to say \'a sort of brown one\'. I can feel it."', stream: [one('radio', 'radio_call', 'radio', 'A call on channel four', { every: [50, 70], first: 4 }), one('sight', 'log_sighting', 'sightings', 'Mr. Petrenko wishes to report a bird', { every: [300, 300], first: 26, limit: 1 }), one('round', 'plan_round', 'route', 'Flags on the map: plan the round', { tier: 2, every: [300, 300], first: 46, limit: 1 }), fill] },
      { id: 'rush', name: 'Two calls at once', share: .24, say: 'Billie: "Two calls. One of you. Map first. Then your feet."', stream: [
        { id: 'kite', every: [300, 300], first: 3, limit: 1, make: () => ({ title: 'A kite in the pond, a knee at the bandstand', steps: [s('kite_call', { run: kite, as: 'kite' })] }) }, one('lost', 'lost_property', 'lost', 'Somebody at the hatch has lost a mitten', { tier: 2, every: [300, 300], first: 58, limit: 1 }), fill] },
      { id: 'lull', name: 'The long afternoon', share: .2, say: 'Mr. Petrenko: "I wish to report. A pigeon sat on my king. I did not resign."', stream: [
        one('report', 'write_report', 'report', 'Write up the kite', { tier: 3, every: [300, 300], first: 4, limit: 1 }), one('lost2', 'lost_property', 'lost', 'Junie has found a glove', { tier: 2, every: [300, 300], first: 26, limit: 1 }), one('radio2', 'radio_call', 'radio', 'A call on channel four', { every: [70, 90], first: 10 }), fill] },
      { id: 'close', name: 'Lock-up', share: .18, say: 'Billie: "Box full, board up to date. Look back once before you turn the key."', must: [one('lastbox', 'check_kit', 'kit', 'Restock before lock-up'), t >= 3 ? one('gates', 'gate_count', 'count', 'The gate count for the day book') : one('lastboard', 'log_sighting', 'sightings', 'Today\'s sightings, for the board')], stream: [fill] }];
  },
  goals: [
    { id: 'map', text: 'Corvin never sent to the wrong place', bonus: 5, test: q => q.count('radio') > 0 && q.min('radio') >= .6 },
    { id: 'kite', text: 'The kite and the knee: 2 stars or better', bonus: 5, test: q => q.count('kite') > 0 && q.min('kite') >= .55 },
    { id: 'box', text: 'The first-aid box full all day', bonus: 3, test: q => q.count('kit') > 0 && q.min('kit') >= .6 },
    { id: 'birds', text: 'Every bird named right', bonus: 3, test: q => q.count('sightings') > 0 && q.avg('sightings') >= .75 },
    { id: 'lists', text: 'Checked in the morning, locked at night', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'round', tier: 2, text: 'The shortest round, first try', bonus: 4, test: q => q.count('route') > 0 && q.min('route') >= .75 },
    { id: 'gates', tier: 3, text: 'The gate count right', bonus: 4, test: q => q.count('count') > 0 && q.min('count') >= .6 }],
  pace: 3,
};
export const order = 133;
const BYE = {
  radio: ['Billie: "Right place, every call. His legs thank you."', 'Corvin: "(whispering, out of breath) That was the wrong end of the park."'],
  sightings: ['Corvin reads the board and whispers: "Yes. All of them."', 'Corvin: "(whispering) A heron is not a kind of duck."'],
  kit: ['Full. Checked. Ready for the next knee.', 'Billie: "A compartment is still empty. Guess which one we will need."'],
  route: ['Billie: "Shortest way. Not the driest, but the shortest."', 'Billie: "You crossed the park three times. The oaks waved."'],
  lost: ['The right mitten goes home on the right hand.', 'Junie: "That was the BLUE one. I logged it. I will un-log it."'],
  report: ['Mr. Petrenko reads it and nods. "Accurate. Dry. Good."', 'Billie: "The child signed the book before the call? Again."'],
  count: ['Billie adds it herself. Same number. "Hm."', 'Junie: "I got a different total. I have a calculator."'],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
