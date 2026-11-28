// jobgames.js — G.jobGames: the public face of the JOB GAMES director (sim/_jobgames_core.js; design + contract: docs/JOBS_OVERHAUL.md).
// One SPEC per job lives in src/sim/jobgames/<jobId>.js and registers itself:   export const order = 126;  export function init(G) { G.jobGames.register(SPEC); }
//   register(spec) -> bool          list() -> [jobId]          spec(jobId)          live(jobId) -> spec | null (null = the classic loop runs)
//   tiers(jobId, level) -> [{ n, name, does, open, cur }] | null          tierOf(level) -> 1..3
//   setClassic(jobId | '*', on) / isClassic(jobId)       the old simple shift for one job / for all (saved)
//   demo(jobId, gameId, level = 1, data?) -> Promise<q | null>     play one station game right now, anywhere (tests, dev menu)
//   K                               the drawing kit (sim/_jobkit.js)
// Events: 'job:phase'(jobId, phaseId, index)   'job:game'(jobId, gameId, q, auto)
import { G } from '../core/game.js';
import { K } from './_jobkit.js';
import { REG, register, live, tiers, tierOf, setClassic, isClassic, playGame } from './_jobgames_core.js';

export const order = 90;
export function init() {
  G.jobGames = { register, list: () => Object.keys(REG), spec: id => REG[id] || null, live, tiers, tierOf, setClassic, isClassic, K,
    demo: (jobId, gameId, level = 1, data) => (REG[jobId] ? playGame(REG[jobId], gameId, { level, data, sub: 'Demo' }) : Promise.resolve(null)) };
  G.on('load', () => { G.clockHold = 0; });
}
