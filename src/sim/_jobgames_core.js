// _jobgames_core.js — the JOB GAMES director (owner msg 287; design + contract: docs/JOBS_OVERHAUL.md). Helper of sim/_jobs_work.js and sim/jobs.js; public face: sim/jobgames.js (G.jobGames).
//
// Every job is "its own little game": a SPEC per job (src/sim/jobgames/<jobId>.js, registered with G.jobGames.register) gives the shift a beginning, a middle and an end (PHASES),
// real mechanics at the stations (STATION GAMES: canvas games built on ui/minigame.js + sim/_jobkit.js) and three TIERS of responsibility that unlock games, stations and tickets.
// The old work loop (SCRIPTS in _jobs_work.js / _jobstory_stations.js) is untouched and stays in the build: a job without a SPEC, or a job switched to "classic"
// (G.jobGames.setClassic(jobId, true) / setClassic('*', true); saved in G.state.jobs.classic), plays exactly as before.
//
// SPEC = {
//   job,                                  job id (data/jobs.js or story/jobs_new.js)
//   tiers: [T1, T2, T3]                   { name, does, tease?: [{ who?, text }] }   tier = min(3, job level); level 4 = senior (tier 3, harder, best pay)
//   tasks?: [{ id, name, station, minutes, anim, bonus, tier? }]      extra task rows (same shape as workLoop.tasks); existing task ids are found without listing
//   stations?: { tag: selector }          station tags that no fixture of the room carries (selectors as in _jobstory_stations.js STATIONS)
//   rooms?: [roomId]                      extra rooms that count as "at work" (a set piece that leaves the room, e.g. the commuter train)
//   games: { id: { title, hint, tier?, tall?, icon?, verdicts?, make(E, ctx) -> game object } }
//   shift(level, h) -> [phase]            phase = { id, name, share, say?, must?: [template], stream?: [template] }   (templates: the SCRIPTS shape of _jobs_work.js)
//   goals?: [{ id, text, tier?, bonus, test(s) }]                       two are drawn per shift; s = stats (see settle)
//   pace?: tasks per hour for a full task score (default: the job row's targetTasksPerHour)
// }
// A template step: h.s(taskId, { game: 'scan', data?: any, ... })  -> the step opens that station game;  h.s(taskId, { run: async ctx => q }) -> a scripted set piece.
import { SPEAKERS } from '../story/jobs_arcs.js';
import { G } from '../core/game.js';
import { K } from './_jobkit.js';
import { toast } from '../ui/kit.js';

export const REG = {};
const LEVEL10 = [2, 4, 6, 8];
const MUST_ROOM = 22, OVERRUN = 25;   // game minutes a phase keeps for each checklist ticket; how far a phase may run over while its checklist is unfinished
export const GAME_MIN = 6, GAME_MIN_STREAM = 11;   // must (checklist) tickets keep the short value so that a phase's list always fits; stream tickets use the long one, which is what sets how many games a shift has
const st = () => (G.state.jobs || (G.state.jobs = {}));
export const tierOf = level => Math.max(1, Math.min(3, level || 1));
/* RELEASE GATE: a job file may sit in the tree while it is still being written or checked. Only the jobs listed here play in a build; the rest stay on their old (classic) job.
   `?jobwip=1` in the URL (the test tools use it) lets every registered job through. The lead adds a job here after checking it (docs/JOBS_OVERHAUL.md). */
export const READY = new Set(['grocery_clerk', 'barista', 'line_cook', 'bartender', 'station_agent', 'courier', 'baggage_handler', 'librarian', 'nurse', 'office_analyst',
  'gate_agent', 'dock_worker', 'firefighter', 'fitness_trainer', 'radio_dj', 'museum_guide', 'aquarist', 'observatory_guide', 'gull_cook', 'florist', 'hair_stylist', 'retail_associate', 'hotel_bell', 'teacher', 'reporter',
  'postal_clerk', 'lifeguard', 'stagehand', 'lighthouse_keeper', 'fishmonger', 'conservatory_gardener', 'arena_usher', 'city_clerk', 'software_developer', 'cinema_projectionist',
  /* round 2 (owner msg 289): five quiet jobs with hiring requirements, five office jobs in five offices */
  'clockmaker', 'bookbinder', 'park_ranger', 'weather_observer', 'piano_tuner', 'accountant', 'drafter', 'claims_adjuster', 'copywriter', 'trip_planner']);
const WIP = (() => { try { return /[?&]jobwip=1/.test(location.search); } catch (e) { return false; } })();
/** a NEW job (story/jobs_more.js) is offered on the boards only once it is released */
export const released = jobId => READY.has(jobId) || WIP;
export function register(spec) {
  if (!spec || !spec.job) throw new Error('jobGames.register: spec.job missing'); const bad = [];
  if (!READY.has(spec.job) && !WIP) return false;
  if (!Array.isArray(spec.tiers) || spec.tiers.length !== 3) bad.push('tiers must be 3');
  if (typeof spec.shift !== 'function') bad.push('shift(level, h) missing'); if (!spec.games || !Object.keys(spec.games).length) bad.push('games missing');
  for (const k in spec.games || {}) { const gm = spec.games[k]; if (!gm.title || !gm.hint || typeof gm.make !== 'function') bad.push('game ' + k + ': title / hint / make'); }
  if (bad.length) { console.error('jobGames.register(' + spec.job + '): ' + bad.join('; ')); return false; }
  REG[spec.job] = spec; return true;
}
export const isClassic = jobId => { const c = st().classic || {}; return !!(c['*'] || c[jobId]); };
export function setClassic(jobId, on) { const s = st(); s.classic = s.classic || {}; if (on) s.classic[jobId] = 1; else delete s.classic[jobId]; G.emit('jobs:hud'); return isClassic(jobId); }
/** the SPEC that drives this job's shifts right now (null = the classic loop) */
export const live = jobId => (REG[jobId] && !isClassic(jobId) ? REG[jobId] : null);
export const rooms = job => { const s = live(job.id); return (s && s.rooms) || []; };
export const pace = job => { const s = live(job.id); return s ? Math.min(s.pace || 2.2, 2.2) : job.workLoop.targetTasksPerHour; };   /* a played job-games shift is about 3 steps an hour at the very best (a station game step costs 10-18 minutes), so full marks for pace come at 2.2 */
export function tiers(jobId, level) { const s = REG[jobId]; if (!s) return null; const t = tierOf(level); return s.tiers.map((x, i) => ({ n: i + 1, name: x.name, does: x.does, open: i < t, cur: i === t - 1 })); }
export const taskOf = (spec, id) => (spec && spec.tasks ? spec.tasks.find(t => t.id === id) : null) || null;

/* ---------- the shift plan (phases) ---------- */
/** called by the work engine at shift start: builds W.plan and enters the first phase */
export function begin(W, h) {
  const spec = W.spec, tier = tierOf(W.level); let P = [];
  try { P = (spec.shift(W.level, Object.assign({}, h, { tier, level: W.level, K })) || []).filter(Boolean); } catch (e) { console.error(e); P = []; }
  if (!P.length) { W.spec = null; return false; }
  const tot = P.reduce((a, p) => a + (p.share || 1), 0) || 1; let acc = 0;
  const ok = t => t && !(t.tier > tier) && !(t.lvl > W.level);
  /* a phase is never shorter than its checklist needs (about MUST_ROOM game minutes a ticket); the room comes out of the phases that have slack */
  const total = Math.max(60, W.sh.end - W.sh.in), M = P.map(p => (p.must || []).filter(ok).length), len = P.map(p => (p.share || 1) / tot * total), need = P.map((p, i) => M[i] * MUST_ROOM + (M[i] && (p.stream || []).length ? 10 : 0));
  let lack = 0, slack = 0; len.forEach((l, i) => { if (l < need[i]) lack += need[i] - l; else slack += l - need[i]; });
  if (lack > 0 && slack > 0) { const k = Math.min(1, lack / slack); len.forEach((l, i) => { len[i] = l < need[i] ? l + (need[i] - l) * Math.min(1, slack / lack) : l - (l - need[i]) * k; }); }
  const sum = len.reduce((a, b) => a + b, 0) || 1;
  W.plan = P.map((p, i) => { const from = acc; acc += len[i] / sum; return { id: p.id || 'p' + i, name: p.name || 'Shift', say: p.say || '', from, to: acc, must: (p.must || []).filter(ok), stream: (p.stream || []).filter(ok) }; });
  W.pi = -1; W.tier = tier; W.gs = W.sh.g = W.sh.g || { games: {}, phases: {}, must: 0, mustDone: 0 };
  if (!W.sh.goals) W.sh.goals = K.sample((spec.goals || []).filter(q => !(q.tier > tier)), 2).map(q => q.id);
  W.training = isTraining(W.job, W.level); W.gs.training = W.training;
  enter(W, 0, true);
  const fd = spec.firstDay, wl = st().welcomed || (st().welcomed = {});
  if (W.training && fd && fd.hello) say(fd.by, fd.hello, 6000);
  else if (tier > 1 && (wl[spec.job] || 1) < tier) { const w = spec.tiers[tier - 1].welcome; if (w) say(w.by, w.text, 6500); }
  wl[spec.job] = Math.max(wl[spec.job] || 1, tier);
  return true;
}
function enter(W, i, first) {
  const p = W.plan[i]; if (!p) return; const now = G.state.t; W.pi = i; W.mustDone = 0; W.mustOpen = 0;
  /* tickets of the phase that is over: plain checklist tickets are dropped; a customer who is being served stays */
  if (!first) for (const o of W.orders.slice()) if (o.must && W.active !== o) { const k = W.orders.indexOf(o); if (k >= 0) W.orders.splice(k, 1); }
  const pre = p.id + ':';
  const must = p.must.map((t, k) => Object.assign({}, t, { id: pre + (t.id || 'm' + k), must: true, limit: 1, every: null, at: null, filler: 0, when: w => (t.par ? true : w.mustDone >= k && !w.mustOpen) && (!t.when || t.when(w)) }));
  /* TRAINING DAY: nobody gives up waiting, and the stream comes slower */
  const slow = ev => (typeof ev === 'function' ? () => { const r = ev(); return Array.isArray(r) ? r.map(x => x * 1.4) : r; } : Array.isArray(ev) ? ev.map(x => x * 1.4) : ev);
  const stream = p.stream.map((t, k) => Object.assign({}, t, { id: pre + (t.id || 's' + k) }, W.training ? { patience: 0, every: slow(t.every) } : null));
  W.tpl = [...must, ...stream]; W.gs.must += must.length; W.gs.phases[p.id] = { must: must.length, done: 0 };
  for (const t of W.tpl) if (t.every) W.next[t.id] = now + (t.first || 0);
  const fdl = W.training && W.spec.firstDay && W.spec.firstDay.phases && W.spec.firstDay.phases[p.id];
  if (fdl) { if (!first) toast(p.name, 'info', 2600); say(W.spec.firstDay.by, fdl, 6500); }
  else if (!first || p.say) toast(first ? p.say : `${p.name}${p.say ? ': ' + p.say : ''}`, 'info', 4200);
  G.emit('job:phase', W.job.id, p.id, i);
}
/** called every frame by the work engine (before it spawns tickets) */
export function update(W) {
  if (!W.plan) return; const sh = W.sh, f = Math.max(0, Math.min(1, (G.state.t - sh.in) / Math.max(1, sh.end - sh.in))), p = W.plan[W.pi]; if (!p) return;
  const last = W.pi >= W.plan.length - 1, onlyMust = p.must.length && !p.stream.length, mustAll = W.mustDone >= p.must.length;
  const over = OVERRUN / Math.max(1, sh.end - sh.in), busy = !mustAll || W.orders.some(o => o.must);   /* the checklist is not finished: the phase runs over a little rather than dropping it */
  if (!last && ((f >= p.to && (!busy || f >= Math.min(p.to + over, (W.plan[W.pi + 1].from + W.plan[W.pi + 1].to) / 2))) || (onlyMust && !busy))) { enter(W, W.pi + 1); return true; }
  return false;
}
export function onSpawn(W, o, t) { if (t.must) { o.must = true; W.mustOpen++; } }
export function onFinish(W, o) { if (o.must) { W.mustDone++; W.mustOpen = Math.max(0, W.mustOpen - 1); W.gs.mustDone++; const ph = W.gs.phases[W.plan[W.pi].id]; if (ph) ph.done++; } }
export function hud(W) { if (!W.plan) return null; const p = W.plan[W.pi]; return { name: p.name, i: W.pi, n: W.plan.length, names: W.plan.map(x => x.name), tier: W.tier, tierName: W.spec.tiers[W.tier - 1].name, training: !!W.training, coach: W.training && W.spec.firstDay ? nameOf(W.spec.firstDay.by) : '', left: p.must.length ? p.must.length - W.mustDone : null }; }

/* ---------- station games ---------- */
const autoOn = () => { try { return !!(G.skillplay && G.skillplay.auto && G.skillplay.auto()); } catch (e) { return false; } };
const AUTO_Q = .6;
/* ---------- ROUND 2: tutorials (owner msg 289; docs/JOBS_OVERHAUL.md 9.1) ---------- */
export const nameOf = id => { const x = id && SPEAKERS[id]; return (x && (x.short || x.name)) || (id ? String(id).replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()) : ''); };
/* test browsers skip the teach card (and the practice floor) unless window.__jobTeach is true, so the bots stay fast and their scores stay real */
const teachOn = () => { try { return !!G.jobTeach && (!navigator.webdriver || window.__jobTeach === true); } catch (e) { return false; } };
const TAUGHT = () => { const s = st(); return s.taught || (s.taught = {}); };
/** the first shift ever worked in a job at level 1 is the TRAINING DAY */
export const isTraining = (job, level) => { try { const j = st().job; return teachOn() && level === 1 && !!j && j.id === job.id && !(j.shifts > 0); } catch (e) { return false; } };
const say = (by, text, ms) => { if (text) toast((by ? nameOf(by) + ': "' : '') + text + (by ? '"' : ''), 'info', ms || 5200); };

/** run one station game; -> quality 0..1, or null when the player closed it (the ticket stays) */
export async function playGame(spec, id, o = {}) {
  const gm = spec.games[id]; if (!gm) return AUTO_Q; const level = Math.max(1, Math.min(4, o.level || 1)), tier = tierOf(level);
  if (autoOn() || !G.minigame || !G.minigame.play) return AUTO_Q;
  const lvl = Math.max(1, Math.min(10, LEVEL10[level - 1] + (o.rush ? 1 : 0) + (o.plus || 0)));
  const ctx = { job: spec.job, game: id, level, tier, data: o.data === undefined ? null : o.data, phase: o.phase || '', rush: !!o.rush, K, shift: o.shift || null };
  G.clockHold = (G.clockHold || 0) + 1; let res, practice = false; const tk = spec.job + ':' + id, T = TAUGHT(), tch = gm.teach && teachOn() && !o.noTeach ? gm.teach : null;
  /* the TEACH CARD: the first time this game is met in this job (then the play is practice), and once more after a poor result */
  if (tch && (!T[tk] || T[tk] === 'again')) { practice = !T[tk]; try { await G.jobTeach.show({ kick: practice ? 'New: how it works' : 'Once more, slowly', title: gm.title, by: nameOf(tch.by), lines: tch.lines || [], note: practice ? 'This first one is practice: it cannot go badly.' : null, button: practice ? 'Show me' : 'Got it' }); } catch (e) { console.error(e); } }
  try { res = await G.minigame.play({ kind: 'custom', title: gm.title, sub: o.sub || spec.tiers[tier - 1].name, hint: o.hint || gm.hint, icon: gm.icon || 'ui.star', level: lvl, size: gm.tall ? [180, 160] : null, verdicts: gm.verdicts, resultMs: 600, jobGame: spec.job + ':' + id, custom: E => gm.make(E, ctx) }); }
  catch (e) { console.error(e); res = { auto: true, score: -1 }; } finally { G.clockHold = Math.max(0, (G.clockHold || 1) - 1); }
  if (!res || res.quit) return null; let q = res.auto || res.score < 0 ? AUTO_Q : Math.max(0, Math.min(1, res.score));
  if (tch) { if (practice) { T[tk] = 1; q = Math.max(q, .62); } else if (T[tk] === 'again') T[tk] = 2; else if (T[tk] === 1 && !res.auto && q < .34) T[tk] = 'again'; }
  try { const s = st(); s.games = s.games || {}; const r = s.games[spec.job + ':' + id] || (s.games[spec.job + ':' + id] = { n: 0, best: 0 }); r.n++; if (!res.auto) r.best = Math.max(r.best, Math.round(q * 100) / 100); } catch (e) { /* stats only */ }
  G.emit('job:game', spec.job, id, q, !!res.auto); return q;
}
/** the work engine asks for the mini of a step that names a game or a set piece */
export function miniFor(W, sp) {
  const ph = () => (W.plan && W.plan[W.pi]) || {};
  const note = (id, q) => { if (q === null || q === undefined) return q; const a = W.gs.games[id] || (W.gs.games[id] = []); a.push(Math.round(q * 100) / 100); return q; };
  if (sp.game) return () => playGame(W.spec, sp.game, { level: W.level, data: typeof sp.data === 'function' ? sp.data(W) : sp.data, phase: ph().id, rush: !!sp.rush || /rush/.test(ph().id || ''), sub: ph().name, hint: sp.hint, shift: W.sh }).then(q => note(sp.game, q));
  if (sp.run) return async () => { G.clockHold = (G.clockHold || 0) + 1; const played = {}; try { const q = await sp.run({ job: W.job.id, level: W.level, tier: W.tier, K, shift: W.sh, data: sp.data, play: (id, o) => playGame(W.spec, id, Object.assign({ level: W.level, sub: ph().name, shift: W.sh }, o)).then(r => { played[id] = 1; return note(id, r); }),   /* games played inside a set piece count in the shift's per-game stats */ go: room => G.go(room.startsWith('int:') || room === 'city' ? room : 'int:' + room) }); const as = sp.as || 'run'; return played[as] ? q : note(as, q); } catch (e) { console.error(e); return AUTO_Q; } finally { G.clockHold = Math.max(0, (G.clockHold || 1) - 1); } };
  return null;
}

/* ---------- end of shift: goals + the report card ---------- */
/** called by sim/jobs.js endShift before the pay is worked out: adds goal bonuses to sh.bonus; -> { goals: [{ text, ok, bonus }], games: [{ id, title, n, avg }], phases, tier } | null */
export function settle(job, sh, level) {
  const spec = REG[job.id], g = sh && sh.g; if (!spec || !g) return null;
  const avg = id => { const a = g.games[id] || []; return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0; };
  const all = [].concat(...Object.values(g.games));
  const s = { tasks: sh.count, missed: sh.missed, perfect: sh.perfect || 0, served: sh.tipN - sh.missed, auto: sh.autoMin > 0, must: g.must, mustDone: g.mustDone, count: id => (g.games[id] || []).length, avg, min: id => Math.min(1, ...(g.games[id] || [1])), best: id => Math.max(0, ...(g.games[id] || [0])), games: all.length, mean: all.length ? all.reduce((x, y) => x + y, 0) / all.length : 0, phase: id => g.phases[id] || { must: 0, done: 0 }, level, tier: tierOf(level) };
  const goals = (sh.goals || []).map(id => (spec.goals || []).find(q => q.id === id)).filter(Boolean).map(q => { let ok = false; try { ok = !sh.autoMin && !!q.test(s); } catch (e) { ok = false; } if (ok) sh.bonus += q.bonus || 0; return { text: q.text, ok, bonus: q.bonus || 0 }; });
  return { goals, games: Object.keys(g.games).map(id => ({ id, title: (spec.games[id] || {}).title || (spec.sets && spec.sets[id]) || id.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()),   /* a set piece (`as` id) has no game row: SPEC.sets = { id: 'Title' } or the id made readable */ n: g.games[id].length, avg: avg(id) })), mustDone: g.mustDone, must: g.must, tier: tierOf(level), tierName: spec.tiers[tierOf(level) - 1].name };
}
/** goals of the running shift, for the HUD / clock-in card */
export function goalsOf(job, sh) { const spec = REG[job.id]; if (!spec || !sh || !sh.goals) return []; return sh.goals.map(id => (spec.goals || []).find(q => q.id === id)).filter(Boolean).map(q => ({ text: q.text, bonus: q.bonus || 0 })); }
/** one "there is more to this job" line for a shift below tier 3 (said once a shift by the work engine) */
export function tease(job, level) { const spec = live(job.id), t = tierOf(level); if (!spec || t >= 3) return null; const L = spec.tiers[t - 1].tease || []; return L.length ? K.pick(L) : null; }
