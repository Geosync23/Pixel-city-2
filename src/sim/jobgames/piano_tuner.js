// piano_tuner.js — the PIANO TUNER'S APPRENTICE (a QUIET job of round 2: data in src/story/newjobs/_piano_tuner.js) as its own little game (docs/JOBS_OVERHAUL.md 9).
//
// DESIGN. The fantasy: a front room on the hill with four pianos and one note sounding until it stops wobbling. Mr. Okonkwo tunes with his eyes closed. The
// core loop is MAKE IT STILL: mute two of a note's three strings, turn the pin until the wobble slows and stops, run a straight edge along the keys. Over a
// shift: the tool roll, the morning unisons, the NOON RUSH (Madame Fontaine and her grand, the day before a recital), the quiet regulating, closing the lids.
// Tier 2 (Assistant Tuner): voice the hammers (needle, iron or hands off) and set the let-off a hair below the string. Tier 3 (Piano Tuner): lay the
// temperament round the fifths, and check the pitch against the fork. What people remember: a note that breathes, and the moment it stops.
//
// GAMES (id, tier): mutes 1 (tap the two strings to silence), beats 1 (turn the pin until the wobble is still), keys 1 (tap the keys that are not level),
// voice 2 (too bright, too dull, or right), letoff 2 (stop the hammer a hair below the string), temper 3 (the fifths in the order of the card, from A), pitch 3 (how far
// from the fork). THE SET PIECE: `recital` (a `run` step, noted 'recital'): mutes -> beats -> keys at the grand.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { walkToStation, closing } from './_station_agent_kit.js';
import { choice, picks, order as inOrder, dial, swing, ground } from './_quiet_kit.js';

const JOB = 'piano_tuner', WOOD = '#3a2a22', GOLD = '#c9a15a', STEEL = '#c9d2d8', FELT = '#b8342e', IVORY = '#f3ecd8';

/* 1. set the mutes: leave ONE string sounding */
function mutesGame(E) {
  const SX = [70, 90, 110], NAME = ['LEFT', 'MIDDLE', 'RIGHT'];
  return picks(E, { n: 4, secs: 9, cap: 'Three strings to a note. Tap the TWO to silence with felt, so that only the one on the card still sounds.',
    round() { const keep = K.irnd(0, 2); return { keep, spots: [0, 1, 2].map(i => ({ r: [SX[i] - 9, 22, 18, 78], hit: i !== keep })) }; },
    pic(g, r, S) { ground(g, GOLD); K.R(g, 0, 0, 180, 14, WOOD); K.R(g, 0, 96, 180, 14, WOOD); for (let x = 16; x < 180; x += 20) if (Math.abs(x - 90) > 34) K.R(g, x, 14, 1, 82, '#a8884a');
      K.card(g, 4, 18, 46, 30); K.text(g, 'LEAVE', 27, 22, '#5b4a3a', { align: 'c' }); K.text(g, NAME[r.keep], 27, 32, FELT, { align: 'c' }); r.spots.forEach((s, i) => { const live = !s.hit, w = live ? Math.round(Math.sin(S.e * 30 + i) * 1.2) : 0; K.R(g, SX[i] + w, 14, 2, 82, live ? '#ffffff' : STEEL); K.disc(g, SX[i] + 1, 16, 3, WOOD); if (s.got) K.R(g, SX[i] - 6, 50, 14, 8, FELT); }); } });
}
/* 2. tune out the beats */
function beatsGame(E) {
  return dial(E, { n: 3, secs: 14, minus: 'LOOSEN', plus: 'TIGHTEN', there: 'STILL. HANDS OFF.', cap: 'Two strings a hair apart make the note wobble. Turn the pin until the wobble slows down and stops.',
    round() { return { v: K.pick([-1, 1]) * K.irnd(2, 3 + Math.round(E.d * 2)), target: 0, tol: 0, step: 1 }; },
    pic(g, r, S) { ground(g, '#1b2630'); const beat = Math.abs(r.v) * 1.1, amp = r.v === 0 ? 1 : .55 + .45 * Math.cos(S.e * beat * 3.1416); let py = 34; for (let x = 0; x < 168; x++) { const y = 34 + Math.round(Math.sin(x * .2 + S.e * 7) * 18 * amp); if (x) K.line(g, 5 + x, py, 6 + x, y, r.v === 0 ? '#8fd07a' : '#7fb8dc'); py = y; }
      K.text(g, r.v === 0 ? 'STILL' : 'WOBBLING ' + Math.abs(r.v) + ' A SECOND', 90, 4, '#f4f0e8', { align: 'c' }); K.text(g, r.v < 0 ? 'THIS STRING IS FLAT' : r.v > 0 ? 'THIS STRING IS SHARP' : 'THE TWO AGREE', 90, 62, '#cfc0a0', { align: 'c' }); } });
}
/* 3. level the keys */
function keysGame(E) {
  const N = 14, kx = i => 6 + i * 12;
  return picks(E, { n: 3, secs: 11, cap: 'Run the straight edge along the keys. Tap each one that sits proud of the line, or sulks below it.',
    round() { const bad = K.sample(Array.from({ length: N }, (_, i) => i), 2 + (E.d > .5 ? 1 : 0)), off = {}; bad.forEach(i => { off[i] = K.pick([-3, 3]); }); return { off, spots: Array.from({ length: N }, (_, i) => ({ r: [kx(i), 22, 12, 76], hit: bad.includes(i) })) }; },
    pic(g, r) { ground(g, WOOD); K.R(g, 0, 16, 180, 3, '#d8a848'); K.text(g, 'THE STRAIGHT EDGE', 90, 6, '#d8a848', { align: 'c' }); r.spots.forEach((s, i) => { const o = s.got ? 0 : (r.off[i] || 0); K.R(g, kx(i), 24 + o, 11, 70, IVORY); K.R(g, kx(i), 24 + o, 11, 2, o ? '#f2c230' : '#ffffff'); K.R(g, kx(i) + 11, 24 + o, 1, 70, '#b8b0a0'); if (i % 7 !== 2 && i % 7 !== 6) K.R(g, kx(i) + 8, 24, 7, 42, K.INK); }); } });
}
/* 4. voice the hammers */
const TONE = [['TOO BRIGHT: LIKE GLASS', 'NEEDLE THE FELT'], ['TOO DULL: LIKE SOUP', 'IRON THE FELT'], ['ROUND AND CLEAR', 'HANDS OFF']];
function voiceGame(E) {
  let last = -1;
  return choice(E, { n: 4, secs: 11, cap: 'Strike the note and look at its shape. Spiky is too bright, flat is too dull, round is right. What does the hammer need?',
    round() { let k; do { k = K.irnd(0, 2); } while (k === last); last = k; return { t: k, opts: TONE.map(x => x[1]), k }; },
    pic(g, r, S) { ground(g, '#1b2630'); let py = 34; for (let x = 0; x < 168; x++) { const ph = x * .14 + S.e * 5; let y = Math.sin(ph); if (r.t === 0) y = Math.asin(Math.sin(ph)) * .64 + Math.sin(ph * 5) * .3; else if (r.t === 1) y = Math.sin(ph) * .3; const yy = 34 + Math.round(y * 18); if (x) K.line(g, 5 + x, py, 6 + x, yy, '#f2c230'); py = yy; } K.text(g, S.wait > 0 ? TONE[r.t][0] : 'LISTEN TO THE SHAPE', 90, 4, '#f4f0e8', { align: 'c' }); K.disc(g, 90, 62, 5, '#f1ede4'); K.R(g, 88, 62, 4, 6, '#8a5a3a'); } });
}
/* 5. the let-off: a hair below the string */
function letoffGame(E) {
  return swing(E, { n: 4, secs: 9, label: 'SET IT', cap: 'The hammer rises toward the string and falls back. Tap when it is just a hair below: inside the gold band.',
    round() { return { speed: .7 + .4 * E.d, zone: [.8, .9 - .02 * E.d] }; },
    pic(g, r, S, p) { ground(g, GOLD); K.R(g, 0, 8, 180, 2, STEEL); K.text(g, 'THE STRING', 174, 12, WOOD, { align: 'r' }); const y0 = 62, y1 = 12, zy = v => Math.round(y0 + (y1 - y0) * v); K.R(g, 60, zy(r.zone[1]), 60, zy(r.zone[0]) - zy(r.zone[1]), '#f2c230'); const hy = zy(p); K.R(g, 88, hy + 6, 4, 66 - hy, '#8a5a3a'); K.disc(g, 90, hy + 4, 6, '#f1ede4'); K.R(g, 84, hy + 2, 12, 2, FELT); K.text(g, 'A HAIR', 30, zy(r.zone[1]), WOOD, { align: 'c' }); } });
}
/* 6. the temperament: round the fifths from A */
const FIFTHS = ['A', 'E', 'B', 'D', 'G', 'C'];   /* up two fifths from A, then down three: all white keys (the pixel font has no clear sharp sign) */
function temperGame(E) {
  return inOrder(E, { n: 2, secs: 17, cap: 'From the fork, A. Then fifth by fifth as the card says: tap the notes in that order. Each is tuned from the one before.',
    round() { const n = 5 + (E.d > .5 ? 1 : 0), slots = K.shuffle(Array.from({ length: n }, (_, i) => i)), w = Math.floor(172 / n) - 2; return { n, items: Array.from({ length: n }, (_, i) => ({ r: [4 + slots[i] * (w + 2), 34, w, 34], label: FIFTHS[i] })), seq: Array.from({ length: n }, (_, i) => i) }; },
    pic(g, r) { ground(g, WOOD); K.card(g, 4, 4, 172, 24); K.text(g, 'THE CARD:', 10, 8, '#5b4a3a'); FIFTHS.slice(0, r.n).forEach((f, i) => { K.text(g, f, 20 + i * 26, 17, i < r.at ? '#2f7a2a' : i === r.at ? FELT : K.INK, { align: 'c' }); if (i < r.n - 1) K.text(g, '>', 33 + i * 26, 17, '#8a7a6a', { align: 'c' }); }); },
    item(g, it, st, r, pos) { const q = it.r; K.R(g, q[0], q[1], q[2], q[3], st > 0 ? '#cfe8c0' : st < 0 ? '#f0b8b0' : IVORY); K.R(g, q[0], q[1] + q[3] - 3, q[2], 3, '#b8b0a0'); K.text(g, it.label, q[0] + q[2] / 2, q[1] + 10, K.INK, { align: 'c', s: 2 }); } });
}
/* 7. pitch: how far from the fork */
function pitchGame(E) {
  return choice(E, { n: 3, secs: 14, cols: 2, cap: 'The fork says A is 440. The meter says where this string is. How far must it move, and which way?',
    round() { const d = K.pick([-6, -4, -3, -2, 2, 3, 5]), f = (n, up) => (up ? 'RAISE ' : 'LOWER ') + n, right = f(Math.abs(d), d < 0), opts = K.shuffle([right, f(Math.abs(d), d > 0), f(Math.abs(d) + 2, d < 0), f(Math.max(1, Math.abs(d) - 1), d > 0)]); return { hz: 440 + d, opts, k: opts.indexOf(right) }; },
    pic(g, r, S) { ground(g, '#1b2630'); K.card(g, 8, 6, 70, 50); K.text(g, 'THE FORK', 43, 10, '#5b4a3a', { align: 'c' }); K.text(g, '440', 43, 24, K.INK, { align: 'c', s: 2 }); K.text(g, 'HZ', 43, 42, '#5b4a3a', { align: 'c' }); K.card(g, 102, 6, 70, 50); K.text(g, 'THIS STRING', 137, 10, '#5b4a3a', { align: 'c' }); K.text(g, String(r.hz), 137, 24, FELT, { align: 'c', s: 2 }); K.text(g, 'HZ', 137, 42, '#5b4a3a', { align: 'c' }); K.R(g, 88, 14 + Math.round(Math.sin(S.e * 40) * 1), 2, 30, STEEL); K.R(g, 92, 14 - Math.round(Math.sin(S.e * 40) * 1), 2, 30, STEEL); K.R(g, 88, 44, 6, 10, STEEL); } });
}

/* the set piece: Madame Fontaine's grand, the day before the recital */
async function recital(ctx) {
  const qs = []; toast('Madame Fontaine: "The top is glass. The bass is soup. I play on Saturday. I shall die."', 'info', 3200);
  try { for (const id of ['mutes', 'beats', 'keys']) { await walkToStation(G, JOB, 'pno_grand'); const q = await ctx.play(id, { data: { recital: 1 } }); if (q === null || q === undefined) { toast('The grand is still open: the ticket stays.', 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(q >= .85 ? 'She plays eight bars. Stops. "...She sings. Do not tell me what you did. I prefer magic."' : 'Mr. Okonkwo: "I shall go over the top octave myself before Saturday. She will not die."', q >= .85 ? 'good' : 'info', 3400); return q;
}

const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Tuner\'s Apprentice', does: 'Set the mutes, tune the unisons until they are still, level the keys', welcome: { by: 'adaeze', text: 'I show you the mutes and the straight edge. He shows you the wobble. Do not hum. The first ones are practice.' }, tease: [
      { who: 'adaeze', text: 'Voicing. A hammer too bright gets the needle, too dull gets the iron. Three times, never four. Soon.' }, { who: 'adaeze', text: 'Let-off is mine: the hammer lets go a hair below the string. I will lend you the feeler gauge. Lend.' }, { who: 'okonkwo', text: 'The temperament is the note every other note hangs on. Not yet. But listen when I lay it.' }] },
    { name: 'Assistant Tuner', does: 'Voice the hammers and set the let-off', welcome: { by: 'adaeze', text: 'Voicing and let-off. Look at the shape of the note before you touch a hammer. And a hair is not a whisker.' }, tease: [
      { who: 'okonkwo', text: 'From A, round the fifths. A tuner lays the temperament. You are nearly a tuner.' }, { who: 'fontaine', text: 'One day you will check my pitch against the fork. I am always right. The fork is occasionally flat.' }] },
    { name: 'Piano Tuner', does: 'Lay the temperament round the fifths and check the pitch against the fork', welcome: { by: 'okonkwo', text: 'The temperament and the fork. From A. As if it were the first time. I shall be in the kitchen.' } }],
  tasks: [{ id: 'recital_grand', name: 'Madame Fontaine\'s Grand', station: 'pno_grand', minutes: 10, anim: 'work', bonus: 2.5, tier: 1, countsAs: 3 }, { id: 'check_pitch', name: 'Check the Pitch', station: 'pno_tools', minutes: 3, anim: 'stand', bonus: 1.25, tier: 3 }],
  sets: { recital: 'Madame Fontaine\'s Grand' },
  firstDay: { by: 'okonkwo', hello: 'First day. You will hear a wobble. That is the trade. Adaeze has the mutes. Nobody hurries a string.',
    phases: { open: 'The tool roll first. Every tool in its pocket. Then the first unison.', build: 'The upright. One note at a time. Mute two, listen to one.', rush: 'Madame Fontaine. She will say she is dying. She is not. Mutes, unisons, keys.', lull: 'The quiet part. A straight edge along the keys.', close: 'One last unison. Then the lids, gently.' }, bye: 'Two pianos agree with themselves tonight. Good. Tomorrow.' },
  games: {
    mutes: { teach: { by: 'adaeze', lines: ['Each note has three strings.', 'The card says which ONE to leave sounding.', 'Tap the other two. Felt goes on those.'] }, title: 'Set the Mutes', hint: 'Tap the two strings to silence. Leave the one on the card.', tier: 1, make: mutesGame },
    beats: { teach: { by: 'okonkwo', lines: ['A wobble: two strings a hair apart.', 'Flat: tighten. Sharp: loosen. A little.', 'When the wave is steady, take your hand away.'] }, title: 'Tune Out the Beats', hint: 'Tighten or loosen until the wobble stops.', tier: 1, make: beatsGame },
    keys: { teach: { by: 'adaeze', lines: ['The gold line is the straight edge.', 'A key above or below it is out.', 'Tap each one that is out. Leave the rest.'] }, title: 'Level the Keys', hint: 'Tap every key that is not level with the edge.', tier: 1, make: keysGame },
    voice: { teach: { by: 'adaeze', lines: ['Spiky wave: too bright. Needle the felt.', 'Flat wave: too dull. Iron the felt.', 'Round wave: it is right. Hands off.'] }, title: 'Voice the Hammers', hint: 'Spiky: needle. Flat: iron. Round: hands off.', tier: 2, make: voiceGame },
    letoff: { teach: { by: 'adaeze', lines: ['The hammer rises and falls back.', 'Tap SET IT when it is inside the gold band.', 'A hair below the string. Not touching.'] }, title: 'Set the Let-off', hint: 'Tap when the hammer is in the gold band.', tier: 2, make: letoffGame },
    temper: { teach: { by: 'okonkwo', lines: ['Begin on A, from the fork.', 'Then the next note on the card, and the next.', 'Each one is tuned from the one before.'] }, title: 'Lay the Temperament', hint: 'Tap the notes in the order on the card, from A.', tier: 3, make: temperGame },
    pitch: { teach: { by: 'okonkwo', lines: ['The fork is 440. Read the string.', 'Below 440: raise it by the difference.', 'Above 440: lower it by the difference.'] }, title: 'Check the Pitch', hint: 'How far from 440, and which way?', tier: 3, make: pitchGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game, any: 1 }, so))] }) }, o);
    const fill = { id: 'fill', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1) % 4; return n === 1 ? { title: 'The next note: three strings', steps: [s('set_mutes', { game: 'mutes' })] } : n === 2 ? { title: 'A unison that will not sit still', steps: [s('tune_unison', { game: 'beats' })] } : n === 3 ? { title: 'A key that sulks', steps: [s('level_keys', { game: 'keys' })] } : { title: 'Tools back in the roll', steps: [s('tool_roll')] }; } };
    return [
      { id: 'open', name: 'The tool roll', share: .14, say: 'Mr. Okonkwo: "Every tool in its pocket. Then one note. Tell me if it is still."', must: [{ id: 'roll', make: () => ({ title: 'Lay out the tool roll', steps: [s('tool_roll')] }) }, one('first', 'tune_unison', 'beats', 'The first unison of the day')] },
      { id: 'build', name: 'The morning unisons', share: .24, say: 'Adaeze: "Mute two, listen to one. Eighty-eight times. Tea is at twelve."', stream: [one('mute', 'set_mutes', 'mutes', 'Mrs. Dunmore\'s upright: the middle octave', { every: [55, 75], first: 4 }), one('uni', 'tune_unison', 'beats', 'Tune it out', { every: [300, 300], first: 24, limit: 1 }), one('voice', 'voice_hammers', 'voice', 'The top octave is like glass', { tier: 2, every: [300, 300], first: 48, limit: 1 }), fill] },
      { id: 'rush', name: 'Madame Fontaine', share: .24, say: 'Madame Fontaine: "An APPRENTICE. On MY piano. Chidi, I have fired tuners in Vienna."', stream: [
        { id: 'recital', every: [300, 300], first: 3, limit: 1, make: () => ({ title: 'Madame Fontaine\'s grand, before Saturday', steps: [s('recital_grand', { run: recital, as: 'recital' })] }) }, one('letoff', 'set_letoff', 'letoff', 'Adaeze: "Let-off, top octave"', { tier: 2, every: [300, 300], first: 58, limit: 1 }), fill] },
      { id: 'lull', name: 'The quiet regulating', share: .2, say: 'Lucan: "Sorry about the landing, sweetheart. That corner comes up on you."', stream: [
        one('temper', 'temperament', 'temper', 'Lay the temperament on the grand', { tier: 3, every: [300, 300], first: 4, limit: 1 }), one('pitch', 'check_pitch', 'pitch', 'Check her against the fork', { tier: 3, every: [300, 300], first: 32, limit: 1 }),
        one('voice2', 'voice_hammers', 'voice', 'The bass is like soup', { tier: 2, every: [300, 300], first: 16, limit: 1 }), one('keys', 'level_keys', 'keys', 'The straight edge along the upright', { every: [300, 300], first: 8, limit: 1 }), fill] },
      { id: 'close', name: 'Closing the lids', share: .18, say: 'Mr. Okonkwo: "One last unison. Then the lids. Gently."', must: [one('last', 'tune_unison', 'beats', 'One last unison'), t >= 3 ? one('fork', 'check_pitch', 'pitch', 'The fork, before the lid') : one('lastkeys', 'level_keys', 'keys', 'The straight edge, once more')], stream: [fill] }];
  },
  goals: [
    { id: 'still', text: 'Every unison left still', bonus: 5, test: q => q.count('beats') > 0 && q.min('beats') >= .7 },
    { id: 'recital', text: 'Madame Fontaine\'s grand: 2 stars or better', bonus: 5, test: q => q.count('recital') > 0 && q.min('recital') >= .55 },
    { id: 'mutes', text: 'Never the wrong string muted', bonus: 3, test: q => q.count('mutes') > 0 && q.min('mutes') >= .6 },
    { id: 'level', text: 'A keyboard as level as water', bonus: 3, test: q => q.count('keys') > 0 && q.avg('keys') >= .8 },
    { id: 'lists', text: 'Tools out in the morning, lids down at night', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'hair', tier: 2, text: 'Let-off: a hair, every time', bonus: 4, test: q => q.count('letoff') > 0 && q.min('letoff') >= .5 },
    { id: 'fifths', tier: 3, text: 'The temperament laid without a slip', bonus: 4, test: q => q.count('temper') > 0 && q.min('temper') >= .75 }],
  pace: 3,
};
export const order = 135;
const BYE = {
  mutes: ['One string sounding, clear and alone.', 'Adaeze: "You muted the one we wanted. Now it is very quiet."'],
  beats: ['It stops breathing and simply sounds. Still.', 'Mr. Okonkwo: "It is still arguing with itself. Listen longer."'],
  keys: ['Level as water. Adaeze checks. Level as water.', 'Adaeze: "That one still sulks. It is the bushing."'],
  voice: ['Round and clear, top to bottom.', 'Adaeze: "You needled a good hammer. Three times, never four."'],
  letoff: ['A hair. Exactly a hair.', 'Adaeze: "That is a whisker. They are different."'],
  temper: ['Mr. Okonkwo, from the kitchen: "...Yes."', 'The kettle boils twice. He comes back in. "Again, from A."'],
  pitch: ['Four-forty, on the nose.', 'Madame Fontaine: "The fork is right. For once I am not."'],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
