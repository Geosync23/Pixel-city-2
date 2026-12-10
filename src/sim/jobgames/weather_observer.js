// weather_observer.js — the WEATHER OBSERVER (a QUIET job of round 2: data in src/story/newjobs/_weather_observer.js) as its own little game (docs/JOBS_OVERHAUL.md 9).
//
// DESIGN. The fantasy: the highest instruments in Maple Bay, read by hand since 1911, and a log with no gap in it. Nothing is urgent except the hour. The core
// loop is READ IT EXACTLY: the thermometer at eye level, the wind by where it comes FROM, the sky by its shape. Over a shift: the six o'clock reading, the
// morning watch, the NOON OBSERVATION (the full set while Bay Radio waits on the line), the afternoon chart, the closing entry. Tier 2 (Observer): read the
// barograph (which way the line is going) and send the report in the order of the form. Tier 3 (Senior Observer): tomorrow's forecast from glass, wind and
// sky, and the monthly mean. What people remember: bending your knees so the whole town does not get a degree too much.
//
// GAMES (id, tier): thermo 1 (read the mercury to the degree), vane 1 (tap where the wind comes FROM), clouds 1 (name the sky), baro 2 (the way the line is
// going), synop 2 (the groups in the order of the form), forecast 3 (three signs, one verdict), mean 3 (the mean of the week's readings).
// THE SET PIECE: `noon` (a `run` step, noted 'noon'): the screen -> the vane -> the sky.
import { G } from '../../core/game.js';
import { K } from '../_jobkit.js';
import { toast } from '../../ui/kit.js';
import { walkToStation, closing } from './_station_agent_kit.js';
import { choice, picks, order as inOrder, ground } from './_quiet_kit.js';

const JOB = 'weather_observer', SKY = '#bfe0f2', SKYD = '#8fb8d8', WHITE = '#f4f8fa', RED = '#c8342e', NAVY = '#2f5f8f';

/* 1. read the screen: the mercury, to the degree */
function thermoGame(E) {
  const Y = v => 60 - Math.round((v + 10) * 1.2);
  return choice(E, { n: 4, secs: 11, cols: 2, cap: 'Bend your knees until the mercury is level with your eye. Read the top of the red column, to the degree.',
    round() { const v = K.irnd(-6, 32), opts = K.shuffle([v, v + 1, v - 1, v + K.pick([-5, 5])]); return { v, opts: opts.map(x => x + ' C'), k: opts.indexOf(v) }; },
    pic(g, r) { ground(g, WHITE); for (let i = 0; i < 6; i++) K.R(g, 0, 6 + i * 10, 180, 1, '#d8e0e6'); K.R(g, 78, 4, 24, 62, '#e8e0d0'); K.R(g, 87, 6, 6, 56, '#ffffff'); K.disc(g, 90, 62, 5, RED); K.R(g, 88, Y(r.v), 4, 62 - Y(r.v), RED);
      for (let t = -10; t <= 35; t++) { const y = Y(t), big = t % 10 === 0, mid = t % 5 === 0; K.R(g, 94, y, big ? 7 : mid ? 5 : 2, 1, K.INK); if (big) K.text(g, String(t), 104, y - 2, K.INK); } K.text(g, 'DRY BULB', 40, 30, NAVY, { align: 'c' }); K.text(g, 'EYE LEVEL!', 40, 40, '#8a98a8', { align: 'c' }); } });
}
/* 2. the wind: named for where it comes FROM */
const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
function vaneGame(E) {
  const CX = 90, CY = 54, spot = i => { const a = i / 8 * 6.2832; return [Math.round(CX + Math.sin(a) * 42) - 10, Math.round(CY - Math.cos(a) * 42) - 8, 20, 16]; };
  return picks(E, { n: 4, secs: 9, cap: 'The arrow of the vane points INTO the wind. A wind is named for where it comes FROM: tap that point of the rose.',
    round() { const from = K.irnd(0, 7); return { from, spots: DIRS.map((_, i) => ({ r: spot(i), hit: i === from })) }; },
    pic(g, r, S) { ground(g, SKY); K.disc(g, CX, CY, 30, WHITE); K.ring(g, CX, CY, 30, NAVY); DIRS.forEach((d, i) => { const q = spot(i); K.text(g, d, q[0] + 10, q[1] + 6, NAVY, { align: 'c' }); });
      const a = r.from / 8 * 6.2832 + Math.sin(S.e * 2.2) * .08, hx = CX + Math.sin(a) * 24, hy = CY - Math.cos(a) * 24, tx = CX - Math.sin(a) * 22, ty = CY + Math.cos(a) * 22; K.line(g, Math.round(tx), Math.round(ty), Math.round(hx), Math.round(hy), K.INK); K.disc(g, Math.round(hx), Math.round(hy), 3, RED); K.R(g, Math.round(tx) - 3, Math.round(ty) - 3, 7, 7, K.INK); K.disc(g, CX, CY, 2, K.INK);
      for (let i = 0; i < 5; i++) { const o = ((S.e * 30 + i * 37) % 80) - 40; K.R(g, Math.round(CX - Math.sin(a) * o + Math.cos(a) * (i * 9 - 18)), Math.round(CY + Math.cos(a) * o + Math.sin(a) * (i * 9 - 18)), 3, 1, '#ffffff'); } } });
}
/* 3. name the sky */
const SKIES = [['CUMULUS', 'HEAPS'], ['STRATUS', 'A FLAT GREY SHEET'], ['CIRRUS', 'THIN HIGH STREAKS'], ['CUMULONIMBUS', 'A TOWER WITH AN ANVIL']];
function drawSky(g, k, e) {
  K.R(g, 0, 0, 180, 68, k === 1 ? '#c8d0d8' : SKY); K.R(g, 0, 60, 180, 8, '#7fa86a');
  if (k === 0) for (const [x, y] of [[36, 30], [96, 22], [146, 36]]) { K.disc(g, x, y, 9, WHITE); K.disc(g, x + 10, y + 2, 7, WHITE); K.disc(g, x - 9, y + 3, 6, WHITE); K.R(g, x - 14, y + 4, 30, 5, WHITE); }
  else if (k === 1) { K.R(g, 0, 14, 180, 20, '#a8b0b8'); K.R(g, 0, 20, 180, 3, '#98a0a8'); K.R(g, 0, 30, 180, 4, '#b8c0c8'); }
  else if (k === 2) for (let i = 0; i < 6; i++) { K.line(g, 14 + i * 28, 10 + (i % 3) * 7, 34 + i * 28, 6 + (i % 3) * 7, WHITE); K.line(g, 20 + i * 28, 13 + (i % 3) * 7, 40 + i * 28, 8 + (i % 3) * 7, WHITE); }
  else { K.R(g, 70, 20, 40, 34, '#e0e4e8'); K.disc(g, 90, 52, 22, '#c8ccd4'); K.R(g, 48, 8, 84, 10, WHITE); K.disc(g, 50, 13, 5, WHITE); K.disc(g, 130, 13, 5, WHITE); K.R(g, 66, 52, 48, 6, '#8a909a'); for (let i = 0; i < 6; i++) K.R(g, 72 + i * 7, 58 + ((Math.floor(e * 8) + i) % 3), 1, 3, NAVY); }
}
function cloudsGame(E) {
  let last = -1;
  return choice(E, { n: 4, secs: 10, cols: 2, cap: 'Look up. Heaps, a flat sheet, thin high streaks, or a tower with an anvil? Tap its name for the log.',
    round() { let k; do { k = K.irnd(0, 3); } while (k === last); last = k; return { s: k, opts: SKIES.map(x => x[0]), k }; },
    pic(g, r, S) { drawSky(g, r.s, S.e); if (S.wait > 0) K.text(g, SKIES[r.s][1], 90, 2, NAVY, { align: 'c', bg: WHITE }); } });
}
/* 4. the barograph: the way the line is going */
const TREND = ['RISING', 'STEADY', 'FALLING', 'FALLING FAST'], SLOPE = [-.16, 0, .14, .42];
function baroGame(E) {
  return choice(E, { n: 4, secs: 11, cols: 2, cap: 'Do not read the number. Look at the last three hours of ink, at the right: which way is the line going?',
    round() { const k = K.irnd(0, 3), base = K.irnd(24, 40), pts = []; let y = base; for (let x = 0; x < 150; x++) { y += x < 100 ? Math.sin(x / 13 + k) * .12 : SLOPE[k] + Math.sin(x / 5) * .03; pts.push(K.clamp(y, 10, 58)); } return { opts: TREND, k, pts }; },
    pic(g, r) { ground(g, '#f4ecd8'); K.R(g, 12, 6, 156, 56, '#fffaf0'); for (let x = 12; x <= 168; x += 26) K.R(g, x, 6, 1, 56, '#e0d4bc'); for (let y = 6; y <= 62; y += 14) K.R(g, 12, y, 156, 1, '#e0d4bc'); K.R(g, 115, 6, 53, 56, 'rgba(242,194,48,.18)'); K.text(g, 'LAST 3 H', 142, 8, '#8a7a4a', { align: 'c' });
      for (let x = 1; x < r.pts.length; x++) K.line(g, 14 + x, Math.round(r.pts[x - 1]), 15 + x, Math.round(r.pts[x]), NAVY); K.R(g, 164, Math.round(r.pts[149]) - 2, 6, 3, K.INK); } });
}
/* 5. send the report: the groups in the order of the form */
function synopGame(E) {
  const FORM = ['TEMP', 'WIND', 'PRESSURE', 'CLOUD'];
  return inOrder(E, { n: 2, secs: 15, cap: 'Tamsin is on the line. Read her the groups in the order of the form: temperature, wind, pressure, cloud.',
    round() { const v = [K.irnd(2, 24) + ' C', K.pick(DIRS) + ' ' + K.irnd(3, 28) + ' KT', K.irnd(992, 1031) + ' HPA', K.irnd(0, 8) + '/8'], slots = K.shuffle([0, 1, 2, 3]); return { items: v.map((t, i) => ({ r: [6 + (slots[i] % 2) * 86, 30 + Math.floor(slots[i] / 2) * 34, 82, 30], label: t })), seq: [0, 1, 2, 3] }; },
    pic(g, r) { ground(g, '#dde6ea'); K.card(g, 4, 4, 172, 22); FORM.forEach((f, i) => { K.text(g, (i + 1) + '. ' + f, [8, 44, 82, 136][i], 8, i < r.at ? '#2f7a2a' : i === r.at ? RED : '#5b6470'); }); K.text(g, 'THE FORM: ALWAYS THIS ORDER', 90, 17, '#8a98a8', { align: 'c' }); } });
}
/* 6. tomorrow's forecast: glass, wind, sky */
const CASES = [[['GLASS FALLING FAST', 'WIND BACKING SOUTH-WEST', 'CLOUD THICKENING, LOWERING'], 'RAIN BY MORNING'], [['GLASS RISING', 'WIND VEERED NORTH-WEST', 'CLOUD BREAKING UP'], 'BRIGHTER, COOLER'], [['GLASS HIGH AND STEADY', 'LIGHT EAST WIND', 'CLEAR SKY AT DUSK'], 'FINE. COLD NIGHT'], [['GLASS FALLING SLOWLY', 'WIND SOUTH, FRESHENING', 'HIGH STREAKS, THEN A VEIL'], 'RAIN LATER TOMORROW'], [['GLASS STEADY', 'CALM', 'TOWERS BUILDING BY NOON'], 'HEAVY SHOWERS, THUNDER']];
function forecastGame(E) {
  let bag = [];
  return choice(E, { n: 3, secs: 16, cap: 'Three witnesses: the glass, the wind, the sky. One verdict for tomorrow. The whole town will know by lunch if you are wrong.',
    round() { if (!bag.length) bag = K.shuffle(CASES.map((_, i) => i)); const k = bag.pop(), opts = K.shuffle([CASES[k][1]].concat(K.sample(CASES.filter((_, i) => i !== k).map(c => c[1]), 2))); return { c: k, opts, k: opts.indexOf(CASES[k][1]) }; },
    pic(g, r) { ground(g, '#e8eef2'); K.card(g, 4, 4, 172, 60); K.text(g, 'TODAY, AT THE HILL STATION', 90, 8, NAVY, { align: 'c' }); CASES[r.c][0].forEach((t, i) => { K.R(g, 10, 22 + i * 13, 4, 4, RED); K.text(g, t, 18, 21 + i * 13, K.INK); }); } });
}
/* 7. the monthly mean */
function meanGame(E) {
  return choice(E, { n: 3, secs: 16, cols: 2, cap: 'The mean: add the readings, divide by how many there are. It goes in the month book, in ink.',
    round() { const n = K.pick([3, 4, 5]), m = K.irnd(6, 22), v = []; for (let i = 0; i < n - 1; i++) v.push(m + K.irnd(-4, 4)); v.push(m * n - v.reduce((a, b) => a + b, 0)); const opts = K.shuffle([m, m + 1, m - 2, m + 3]); return { v: K.shuffle(v), opts: opts.map(x => x + ' C'), k: opts.indexOf(m) }; },
    pic(g, r) { ground(g, '#f4ecd8'); K.card(g, 10, 6, 160, 56); K.text(g, 'NOON READINGS THIS WEEK', 90, 10, NAVY, { align: 'c' }); r.v.forEach((x, i) => { K.text(g, String(x), 90 - (r.v.length - 1) * 14 + i * 28, 26, K.INK, { align: 'c', s: 2 }); }); K.text(g, 'MEAN = SUM / ' + r.v.length, 90, 48, '#8a7a4a', { align: 'c' }); } });
}

/* the set piece: the noon observation, with Bay Radio on the line */
async function noon(ctx) {
  const qs = []; toast('Tamsin: "Bay Radio! Sixty seconds to air. What have you got for me?"', 'info', 3000);
  try { for (const [id, tag] of [['thermo', 'wx_screen'], ['vane', 'wx_mast'], ['clouds', 'wx_mast']]) { await walkToStation(G, JOB, tag); const q = await ctx.play(id, { data: { noon: 1 } }); if (q === null || q === undefined) { toast('The noon set is not finished: the ticket stays.', 'info', 3000); return null; } qs.push(q); } } catch (e) { console.error(e); }
  const q = qs.length ? qs.reduce((a, b) => a + b, 0) / qs.length : .6; toast(q >= .85 ? 'Tamsin, from a radio in the street: "...from the hill station, read by hand since 1911."' : 'Mr. Vane: "I have corrected one figure. Tamsin has it now. Eye level, next time."', q >= .85 ? 'good' : 'info', 3400); return q;
}

const SPEC = {
  job: JOB,
  tiers: [
    { name: 'Junior Observer', does: 'Read the thermometer screen, the wind vane and the sky, and write them in the log', welcome: { by: 'avane', text: 'I will show you each instrument once. The first readings are practice. After that they go in the log, in ink.' }, tease: [
      { who: 'avane', text: 'The barograph is not for you yet. It is not a number. It is a line with intentions.' }, { who: 'tamsinroe', text: 'Somebody reads me the figures in the order of the form. Soon it is you. Practise saying hectopascals.' }, { who: 'josiahk', text: 'One day they will let you FORECAST. Then you and my knee can have a proper argument.' }] },
    { name: 'Observer', does: 'Read the barograph and send the report in the order of the form', welcome: { by: 'avane', text: 'The barograph and the telephone. Not the number: the way the line is going. And always the order of the form.' }, tease: [
      { who: 'avane', text: 'A senior observer signs the forecast. Glass, wind, sky. Three witnesses. I will hear your verdicts soon.' }, { who: 'pipw', text: 'Mr. Vane works out the MEAN every month. I can do means. Can you do means?' }] },
    { name: 'Senior Observer', does: 'Write tomorrow\'s forecast and work out the monthly mean', welcome: { by: 'avane', text: 'The forecast is yours. When you are wrong, the town knows by lunch. Be wrong seldom, and in ink.' } }],
  tasks: [{ id: 'noon_obs', name: 'The Noon Observation', station: 'wx_screen', minutes: 9, anim: 'stand', bonus: 2.5, tier: 1, countsAs: 3 }, { id: 'month_mean', name: 'The Monthly Mean', station: 'wx_desk', minutes: 4, anim: 'read', bonus: 1.25, tier: 3 }],
  sets: { noon: 'The Noon Observation' },
  firstDay: { by: 'avane', hello: 'First day. Six sharp. I show you each instrument once. Eye level, in ink, no hurry but no lateness.',
    phases: { open: 'The six o\'clock reading. Screen first. Bend your knees.', build: 'The morning watch. The wind will change its mind. Note it each time.', rush: 'Noon. Tamsin is on the line. The full set, in four minutes.', lull: 'The afternoon. Write up the log. In ink.', close: 'The closing entry. Then the log is shut, by the ribbon.' }, bye: 'No gap. Good. Six o\'clock tomorrow.' },
  games: {
    thermo: { teach: { by: 'avane', lines: ['Look at the top of the red column.', 'Long ticks are tens. Short ones single degrees.', 'Tap the reading, to the degree.'] }, title: 'Read the Screen', hint: 'Read the top of the mercury, to the degree.', tier: 1, make: thermoGame },
    vane: { teach: { by: 'avane', lines: ['The red tip points INTO the wind.', 'A wind is named for where it comes FROM.', 'Tap that point of the compass rose.'] }, title: 'Read the Wind', hint: 'Tap the point the wind comes FROM: where the red tip points.', tier: 1, make: vaneGame },
    clouds: { teach: { by: 'avane', lines: ['Heaps are cumulus. A flat sheet is stratus.', 'Thin high streaks are cirrus.', 'A tower with an anvil: cumulonimbus.'] }, title: 'Name the Sky', hint: 'Heaps, sheet, streaks or tower? Tap its name.', tier: 1, make: cloudsGame },
    baro: { teach: { by: 'avane', lines: ['Look only at the gold part: the last 3 hours.', 'Is the ink climbing, level, or dropping?', 'Dropping steeply is FALLING FAST.'] }, title: 'The Barograph', hint: 'Which way is the line going in the last 3 hours?', tier: 2, make: baroGame },
    synop: { teach: { by: 'tamsinroe', lines: ['The form goes: temp, wind, pressure, cloud.', 'Tap the figures in that order.', 'C is temp. KT is wind. HPA is pressure.'] }, title: 'Send the Report', hint: 'Tap the groups in order: temp, wind, pressure, cloud.', tier: 2, make: synopGame },
    forecast: { teach: { by: 'avane', lines: ['Read all three signs before you choose.', 'Falling glass and thickening cloud: rain.', 'Rising glass and breaking cloud: brighter.'] }, title: 'Tomorrow\'s Forecast', hint: 'Glass, wind and sky: tap tomorrow\'s weather.', tier: 3, make: forecastGame },
    mean: { teach: { by: 'pipw', lines: ['Add all the readings together.', 'Divide by how many readings there are.', 'I am the secretary. I check these.'] }, title: 'The Monthly Mean', hint: 'Add the readings, divide by how many.', tier: 3, make: meanGame },
  },
  shift: (level, h) => {
    const s = h.s, t = h.tier;
    const one = (id, task, game, title, o, so) => Object.assign({ id, make: () => ({ title: typeof title === 'function' ? title() : title, steps: [s(task, Object.assign({ game, any: 1 }, so))] }) }, o);
    const fill = { id: 'fill', filler: 1, make: w => { const n = (w.cnt.fill = (w.cnt.fill || 0) + 1) % 4; return n === 1 ? { title: 'The wind has changed its mind', steps: [s('read_vane', { game: 'vane' })] } : n === 2 ? { title: 'The sky is different now', steps: [s('sky_obs', { game: 'clouds' })] } : n === 3 ? { title: 'The hourly temperature', steps: [s('read_screen', { game: 'thermo' })] } : { title: 'Write it up, in ink', steps: [s('log_entry')] }; } };
    return [
      { id: 'open', name: 'The six o\'clock reading', share: .15, say: 'Mr. Vane: "Six o\'clock. Screen first. Bend your knees."', must: [one('six', 'read_screen', 'thermo', 'The six o\'clock temperature'), one('sixw', 'read_vane', 'vane', 'The six o\'clock wind')] },
      { id: 'build', name: 'The morning watch', share: .23, say: 'Old Josiah: "Knee says rain by four. What does your glass say?"', stream: [one('sky', 'sky_obs', 'clouds', 'The sky at eight', { every: [300, 300], first: 4, limit: 1 }), one('temp', 'read_screen', 'thermo', 'The hourly temperature', { every: [55, 75], first: 20 }), one('baro', 'read_baro', 'baro', 'Mr. Vane: "Which way is the line going?"', { tier: 2, every: [300, 300], first: 44, limit: 1 }), fill] },
      { id: 'rush', name: 'The noon observation', share: .24, say: 'Tamsin: "Sixty seconds to air! What have you got for me?"', stream: [
        { id: 'noon', every: [300, 300], first: 3, limit: 1, make: () => ({ title: 'The noon set, with Bay Radio on the line', steps: [s('noon_obs', { run: noon, as: 'noon' })] }) }, one('synop', 'send_synop', 'synop', 'Read Tamsin the figures', { tier: 2, every: [300, 300], first: 56, limit: 1 }), fill] },
      { id: 'lull', name: 'The afternoon chart', share: .2, say: 'Pip: "Is a cloud heavy? How heavy? Has anybody weighed one?"', stream: [
        one('fore', 'forecast', 'forecast', 'Tomorrow, for the evening bulletin', { tier: 3, every: [300, 300], first: 4, limit: 1 }), one('mean', 'month_mean', 'mean', 'The week\'s mean, for the month book', { tier: 3, every: [300, 300], first: 30, limit: 1 }),
        one('baro2', 'read_baro', 'baro', 'The glass at eleven', { tier: 2, every: [300, 300], first: 14, limit: 1 }), one('sky2', 'sky_obs', 'clouds', 'The sky has changed', { every: [300, 300], first: 8, limit: 1 }), fill] },
      { id: 'close', name: 'The closing entry', share: .18, say: 'Mr. Vane: "The closing entry. Then the log is shut, by the ribbon."', must: [one('last', 'read_screen', 'thermo', 'The one o\'clock temperature'), t >= 2 ? one('lastb', 'read_baro', 'baro', 'The closing glass') : one('lastw', 'read_vane', 'vane', 'The closing wind')], stream: [fill] }];
  },
  goals: [
    { id: 'degree', text: 'Every temperature read to the degree', bonus: 5, test: q => q.count('thermo') > 0 && q.min('thermo') >= .6 },
    { id: 'noon', text: 'The noon set: 2 stars or better', bonus: 5, test: q => q.count('noon') > 0 && q.min('noon') >= .55 },
    { id: 'from', text: 'Every wind named for where it comes from', bonus: 3, test: q => q.count('vane') > 0 && q.min('vane') >= .6 },
    { id: 'sky', text: 'The sky named right all day', bonus: 3, test: q => q.count('clouds') > 0 && q.avg('clouds') >= .75 },
    { id: 'lists', text: 'No gap: first and last readings taken', bonus: 3, test: q => q.phase('open').must > 0 && q.phase('open').done >= q.phase('open').must && q.phase('close').must > 0 && q.phase('close').done >= q.phase('close').must },
    { id: 'line', tier: 2, text: 'The barograph read right', bonus: 4, test: q => q.count('baro') > 0 && q.min('baro') >= .75 },
    { id: 'fore', tier: 3, text: 'A forecast the knee cannot argue with', bonus: 4, test: q => q.count('forecast') > 0 && q.min('forecast') >= .6 }],
  pace: 3,
};
export const order = 134;
const BYE = {
  thermo: ['Mr. Vane checks behind you. Same figures. "Hm."', 'Mr. Vane: "A degree high. You looked down at it."'],
  vane: ['Named for where it comes from. Every one.', 'Mr. Vane: "That is where it is GOING. It is not a train."'],
  clouds: ['The sky is in the log, by its right name.', 'Old Josiah: "That? That is a tower. Even my knee knew that."'],
  baro: ['Mr. Vane: "Yes. You saw the way it was going."', 'Mr. Vane: "You read me the number. I asked for the direction."'],
  synop: ['Tamsin: "Got it, in order. You are a joy. Thirty seconds to air!"', 'Tamsin: "Wait, is 1012 the temperature? Start again, slowly."'],
  forecast: ['Signed and sent. The hill expects.', 'Old Josiah: "Knee one, station nil. Write that down."'],
  mean: ['Pip checks it on her fingers. "Correct. From the secretary."', 'Pip: "I get a different mean. I did it twice."'],
};
export function init(GG) { GG.jobGames.register(closing(SPEC, BYE)); }
