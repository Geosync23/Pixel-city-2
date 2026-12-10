# Job games (the jobs overhaul, owner msg 287) — API notes

Plan, lanes and rules: `docs/JOBS_OVERHAUL.md`. This file is the short "how it is wired" note.

## Files
- `src/sim/_jobkit.js` — `K`, the draw/text/button/face/tally kit every station game uses (header comment lists everything).
- `src/sim/_jobgames_core.js` — registry and shift runner: `register(spec)`, `live(jobId)`, `tiers`, `begin/update/hud`, `playGame`, `miniFor`, `settle` (goal bonuses + pay-card data), `GAME_MIN = 6` (extra game minutes a station game step takes).
- `src/sim/jobgames.js` (order 90) — `G.jobGames = { register, list, spec, live, tiers, tierOf, setClassic, isClassic, K, demo(jobId, gameId, level, data) }`.
- `src/sim/jobgames/<jobId>.js` — one SPEC per job (order 126+), `init(G) { G.jobGames.register(SPEC); }`. Files starting with `_` are shared helpers of a lane.
- Hooks in old files (search `JOB GAMES`): `src/sim/_jobs_work.js` (uses the spec's shift instead of the old script when `JG.live(job.id)`), `src/sim/jobs.js` (rooms, pace, settle, `G.jobs.debugPlay`), `src/core/game.js` (`G.clockHold` stops the clock during a game), `src/ui/minigame.js` (`def.size`, `MG.cur.fast`), `src/ui/jobs.js` (phase strip, station grades and goals on the pay card), `src/ui/phone_jobs.js` (tier card + classic switch), `src/sim/jobstory.js` (clock-in card: tier, phases, goals).

## SPEC in one look
`{ job, tiers: [3 x { name, blurb }], tasks, stations, rooms, games: { id: { title, hint, tier, tall, make(E, ctx) } }, shift(level, h) -> [phases { id, name, share, say, must[], stream[] }], goals[], tease[], pace }`
- Tier = min(3, level); level 4 = senior (harder numbers, same mechanics).
- A step: `h.s(task, { game, data, hint })` (station game) or `{ run: async ctx => quality, as }` (set piece). `hint` in the step replaces the game's header line.
- Game object: `{ update(dt), draw(g), down/move/up(x, y), done, score, want() }` on 180 x 110 (180 x 160 with `tall`). `want()` is the test bot's protocol: `{ready:false}` | tap `{x,y}` | drag `{x,y,tx,ty,via}` | hold `{release}` | bin `{i}`.
- The old job is kept: `G.jobGames.setClassic(jobId | '*', true)` (saved in `G.state.jobs.classic`; a switch on the phone's job page) plays the old ticket script again.

## Testing
- `node tools/jobgames_check.mjs <jobId> [--game id] [--level n] [--all] [--shots] [--noshift] [--nogames] [--dist]` — every game by bot / idle / Auto, then a whole bot shift per level. Shots: `out/shots/jg_<job>_<game>_L<n>.png`.
- `node tools/jobgames_sheet.mjs <job> [--level n]` — contact sheet of a job's games.
- In the game: `G.jobGames.demo('grocery_clerk', 'scan', 2)` plays one station game.

## Size watch
Each job file is 35-45 KB of source. Since 2026-12-10 the build is packed (docs/LEAD_PLAYBOOK.md 'PACKED BUILD'): about 11 MB with 35 jobs, limit 16 MB; still check `ls -l dist/index.html` at every stage.

## Release gate and pacing (2026-11-28)
- `READY` (a Set in `_jobgames_core.js`): only these jobs play the new way in a build; `?jobwip=1` lets all registered jobs through (the tools use it).
- Clock cost of a station game step: must ticket `t.minutes + GAME_MIN (6)`, stream ticket `t.minutes + GAME_MIN_STREAM (14)`. `MUST_ROOM = 22` game minutes are kept per checklist ticket when the phase lengths are worked out; a phase may run over by `OVERRUN = 25` minutes while its list is open. Full marks for pace at 2.2 steps an hour.
- `ctx.play(id)` inside a `run` step records under the game id (goals can count it); a step may pass `hint`.
- Rooms (worker B's lesson): a room's w / d must be integers; furniture must not overlap a wall item's box (y < .2) or it sorts behind the wall; a seated Char sorts correctly only on a small seat asset.

## Round 2: tutorials (2026-12-10, owner msg 289; contract in docs/JOBS_OVERHAUL.md 9.1)
- `teach: { by: castId, lines: [2-4 lines, each at most 64 characters] }` on every game. `playGame` shows the TEACH CARD (`src/ui/jobteach.js`, `G.jobTeach.show`) the first time a game is met in a job; that play is PRACTICE (quality floor .62). After a later poor result (< .34) the card comes back once ('Once more, slowly'). State: `G.state.jobs.taught['<job>:<game>']` = 1 | 'again' | 2.
- TRAINING DAY = the first shift ever at level 1 (`isTraining`): stream tickets have no patience and come 1.4x slower; `SPEC.firstDay = { by, hello, phases: { phaseId: line }, bye }` replaces the phase toasts with the boss's walk-through; the clock-in card says so (`hud().plan.training / coach`).
- `SPEC.tiers[1|2].welcome = { by, text }` is said at the first clock-in of a new tier (`G.state.jobs.welcomed[job]`).
- Test browsers skip all of this unless `window.__jobTeach = true` (set it with addInitScript), so bot scores and shift pacing stay comparable. `tools/jobgames_check.mjs` prints what tutorial content a job lacks; `--strict` makes it a failure.
- Reference content: `src/sim/jobgames/grocery_clerk.js`.
