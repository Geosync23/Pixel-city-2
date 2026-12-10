# JOBS OVERHAUL — "every job is its own little game" (owner msg 287, 2026-11-28)

The owner's words (full text: docs/OWNER_MESSAGES.md 287): *"if you actually break down the mechanics, what are we doing here? We're walking around the store, we're clicking on something. ... I want each job to be its own little game. ... If it were its own game, how would we be designing it? ... I want it to have a beginning and a middle and an end to each shift. ... there should be maybe, let's call it 3 tiers for each job. You start at the lower tier and there's room to grow, and each tier unlocks new mechanics. ... increased responsibilities that are alluded to early in the job. ... hold the previous jobs in storage ... use the job structure as it is now as an underlying foundation ... get up to 35 [jobs]."*

## 1. What a job is from now on
- **A shift has a shape.** 4-5 named PHASES: an opening checklist, a build-up, a rush (named for the job: "The 8:15", "Lunch rush"), a lull that plays differently, a closing checklist. Somebody from the job's cast says a line when a phase starts.
- **Stations are games, not buttons.** Walking to a fixture now opens a STATION GAME: a real mechanic on a pixel canvas, 15-40 seconds, tied to what the ticket says (the customer's order is the order in the game). 6-8 games per job, no two with the same verb.
- **Three TIERS of responsibility** on the existing four pay levels: tier = min(3, level). Tier 1 has at least 3 games; tier 2 adds at least 2; tier 3 adds at least 2, and one of them is a RESPONSIBILITY game (deciding, planning, checking other people's work, the difficult case), not faster hands. Level 4 = senior: tier 3, everything a notch harder, best pay. Tier 1 and 2 shifts carry `tease` lines from the cast that point at the next tier.
- **Shift goals.** Two are drawn each shift from the job's pool ("No ticket goes cold", "Every drink 2 stars or better"); each pays a bonus on the pay card.
- **The old jobs are in storage.** Nothing of the old loop is deleted (`SCRIPTS` in `src/sim/_jobs_work.js`, `NEW_SCRIPTS` in `_jobstory_stations.js`, the plays). `G.jobGames.setClassic(jobId, true)` (or `'*'`) puts one job / all jobs back on the old shift at once; saved in the save. Git: the last pre-overhaul commit is `a9ac157` (head of branch `ccr-43e14e98-hxd35t`, Stage 135).
- Still true: "Skip to the end" / Auto-work on every shift, every game has Auto / Pause / Stop, "mini-games off" in Settings makes every station a plain task (0.6), job stories (beats), the pink play ticket, ambient lines, boss texts, promotion rules and pay are unchanged.

## 2. Where things are
| file | owner | what |
|---|---|---|
| `src/sim/_jobgames_core.js` | lead | the director: SPEC registry, phases, tiers, station games, goals, classic switch |
| `src/sim/jobgames.js` | lead | `G.jobGames` (register, live, tiers, setClassic, demo, K) |
| `src/sim/_jobkit.js` | lead | `K`: drawing kit for station games (text, buttons, sprites, faces, bubbles, tally) — read its header |
| `src/sim/_jobs_work.js`, `src/sim/jobs.js`, `src/ui/jobs.js`, `src/ui/minigame.js` | lead | the work engine, employment, HUD, the canvas kit (do not edit; ask in your report) |
| `src/sim/jobgames/<jobId>.js` | ONE worker each | the job's SPEC + its games. Big jobs may add `src/sim/jobgames/_<jobId>_*.js` helpers (underscore = not a module) |
| `tools/jobgames_check.mjs` | lead | the test bot (section 6) |

## 3. The SPEC (one per job)
```js
// src/sim/jobgames/barista.js
import { K } from '../_jobkit.js';
const SPEC = {
  job: 'barista',
  tiers: [                                   // exactly 3; names follow the job's ladder titles
    { name: 'Counter', does: 'Take orders, pull shots, steam milk, keep the case full', tease: [{ who: 'priya', text: 'One day the order sheet is yours. Not today.' }] },
    { name: 'Bar', does: 'Latte art, the rush queue, the till count', tease: [...] },
    { name: 'Shift lead', does: 'The bean order, the rota, the regulars\' complaints' } ],
  tasks: [{ id: 'dial_in', name: 'Dial In the Grinder', station: 'espresso_machine', minutes: 4, anim: 'work', bonus: 1, tier: 1 }],   // rows the job data lacks
  stations: { grinder: [/cafe\.grinder/] },  // ONLY for station tags no fixture carries; selectors as in src/sim/_jobstory_stations.js STATIONS ('tag' | /assetId/ | '@' x y)
  games: {
    pull: { title: 'Pull the Shot', hint: 'Hold to pour. Let go in the gold band.', tier: 1, tall: false, make: (E, ctx) => gameObject },
  },
  shift: (level, h) => [                     // h = { s, pick, shuffle, rnd, now(), tier, level, K, pickMini, choiceMini, mash, meter }
    { id: 'open', name: 'Opening', share: .14, say: 'Priya: "Grinder first. Always the grinder."',
      must: [ { id: 'dial', make: () => ({ title: 'Before the doors', steps: [h.s('dial_in', { game: 'dial' })] }) }, ... ] },      // a checklist: one after the other (par: true = at once)
    { id: 'rush', name: 'Morning rush', share: .36,
      stream: [ { id: 'order', every: [5, 9], first: 1, max: 3, patience: 45, make() { const d = h.pick(DRINKS);
        return { title: d.name, custAt: { tag: 'till' }, steps: [h.s('take_order', { game: 'order', data: d }), h.s('make_drink', { game: 'pull', data: d }), h.s('serve', { cust: { tag: 'pickup_counter' } })] }; } },
        { id: 'wipe', filler: 1, make: () => ({ title: 'Quiet moment', steps: [h.s('wipe_tables', { any: 1, game: 'wipe' })] }) } ] },
    { id: 'lull', ... }, { id: 'close', name: 'Closing', share: .14, must: [...] } ],
  goals: [{ id: 'nocold', text: 'No order goes cold', bonus: 3, test: s => s.missed === 0 }, { id: 'art', tier: 2, text: 'Latte art: 2 stars or better every time', bonus: 4, test: s => s.count('art') > 0 && s.min('art') >= .55 }],
  pace: 4,                                   // optional: tasks per hour that count as a full task score
};
export const order = 126;
export function init(G) { G.jobGames.register(SPEC); }
```
- **Templates** (`must` / `stream` entries) and **steps** are exactly the shapes of `SCRIPTS` in `src/sim/_jobs_work.js` (read its header and two or three existing scripts): `every` [min, max] game minutes or a function, `first`, `max`, `limit`, `patience`, `filler`, `when(w)`, `at: [hours]`, `tier` (min tier), `make(w)` -> `{ title, custAt?, steps }`. Step = `h.s(taskId, opts)`: the task row gives name / station / minutes / anim / bonus; opts: `any`, `carry`, `keep`, `item`, `cust`, `custLeave`, `name`, `color` + `hint`, `onDone(w)`, and NEW:
  - `game: 'id'` + `data` (any value or `w => value`): the step opens that station game; its result 0..1 is the step's quality (bonus, tips, score).
  - `run: async ctx => q` + `as: 'id'`: a scripted set piece instead of one game (`ctx.play(gameId, { data })` any number of times, `ctx.go(roomId)` to change room; add the room to `SPEC.rooms` so leaving does not end the shift; you must bring the player back). The clock waits during games and set pieces.
- A ticket should hinge on a game. A plain step (fetch, carry, hand over) is fine as a link, never two plain steps in a row, never a ticket of only plain steps except a filler.
- **Goal stats** `s`: `tasks, missed, perfect, served, games, mean, must, mustDone, level, tier, count(gameId), avg(gameId), min(gameId), best(gameId), phase(phaseId) -> { must, done }`. A goal never pays on a shift that was partly auto-worked.
- Task `tier` / template `tier`: hidden below that tier. A game may also read `ctx.tier` / `ctx.level` to grow (more item kinds, a second gauge) inside one game.

## 4. A station game (`make(E, ctx)` returns the game object of ui/minigame.js)
- `E`: `{ W: 180, H: 110 (160 when the game says tall: true), d: 0..1 difficulty (level 1 = .11, 2 = .33, 3 = .56, 4 = .78; a rush adds .11), beat(q), cap(text) (one DOM caption line under the canvas), bins(labels, onPick) (big DOM buttons under the canvas), prog(i, n) (pips) }`.
- `ctx`: `{ job, game, level 1..4, tier 1..3, data (the step's data), phase, rush, K, shift }`.
- The object: `{ done: false, score: 0, update(dt), draw(g), down(x, y), move(x, y), up(x, y), want(), stats?() }`. Set `done = true` and `score` 0..1 when it ends; the kit shows the stars (2 at .55, 3 at .85) and closes.
- **Rules every game keeps**
  1. It ALWAYS ends by itself: a visible timer or a fixed number of rounds; no input at all must end it (with a low score) inside 60 s.
  2. Phone first: 390 px wide portrait, one thumb. Anything tappable is at least 14 x 14 canvas px with gaps; drags have generous drop zones; nothing essential in the outer 3 px.
  3. Readable: `K.text` is 3 x 5 caps (30 characters fit across a card). Say what to do in `hint` (one line, plain words) and show the state in the picture: the ticket, the order, the gauge. Use `E.cap()` for a longer changing line.
  4. Feedback on every input (a flash, a spark, a wrong-buzz colour, a line from the customer) and a fair score: full marks need accuracy AND reasonable speed; a slow careful player still gets 2 stars.
  5. Variety: content tables with at least 8 variants; nothing identical two rounds running.
  6. `want()` tells the test bot (and the keyboard / gamepad) the next correct input, every time it is asked:
     `{ ready: false }` (nothing to do right now) | `{ type: 'tap', x, y, ready: true }` | `{ type: 'drag', x, y, tx, ty, via?: [[x, y]...], ready: true }` |
     `{ type: 'hold', x, y, ready: true, release: false }` (the bot keeps the finger down until `release: true`) | `{ type: 'bin', i, ready: true }` (a DOM bin button).
  7. Draw with `K` (palette: `K.INK`, `K.PAPER`, `K.GOOD`, `K.BAD`, `K.GOLD`), `K.sprite` for your own pixel pictures (every game shows the THING: the cup, the parcel, the ticket; no abstract bars only), `K.face` for people. No DOM besides `E.cap` / `E.bins`. No `G.modal`. No timers outside `update(dt)`.
  9. `make()` must also work when `ctx.data` is null (the test tool and the dev menu open a game without a ticket): make up a default order from your content tables.
  8. No regex lookbehind, no dash characters (the long ones) in any text, American spelling, lines <= 30 characters per canvas row.

## 5. Design bar ("if this job were its own game")
Write the job's one-paragraph design at the top of its file: the fantasy, the core loop, what gets harder over a shift, what tier 2 and tier 3 add, the one set piece people will remember. Use the existing cast and voice (`src/story/jobs_a.js` .. `jobs_e.js`: `CASTS[job].people`, `SHIFT_LINES`; job bible `docs/story/JOBS.md`) for phase lines, tease lines and customers. Use the room's real fixtures (`G.jobStory.debug.stations(jobId)` in the room, or read the room file) so every game happens where it belongs. Existing task ids, stations and the feel of the old script are the foundation: expand, do not replace the job with a different job.

## 6. Testing (`tools/jobgames_check.mjs`, runs the built dist at 390 x 844)
`node tools/build.mjs && node tools/jobgames_check.mjs <jobId> [--game id] [--level n] [--shots]`
For every game at levels 1-4 (from its tier up): (a) the bot plays by `want()` through real pointer events: must end, score >= .8; (b) nobody touches it: must end by itself inside 60 game-seconds, score <= .5; (c) Auto. Then a whole shift per level with the bot (every phase reached, every must ticket done, pay card), zero page errors. `--shots` saves `out/shots/jg_<job>_<game>_L<n>.png` mid-game: LOOK at every one (Read the PNG) and fix what does not read at phone size.
Also by hand: `node tools/shot.mjs --dist --w 390 --h 844 --url "?scene=city" --eval "G.firstTime.setEnabled(false); G.jobGames.demo('barista','pull',2)" --wait 2500 --out x`.

## 7. Lanes
- **Lead (this session):** the director, kit, HUD / pay card / Jobs app (tiers, phases, goals, classic switch), the test bot, `grocery_clerk` as the reference job, integration, publishing, docs.
- **Round 1 (3 Fable workers, 3 jobs each):** A food & drink = barista, line_cook, bartender · B transport = station_agent (with the commuter train interior the owner asked for), courier, baggage_handler · C public service = librarian, nurse, office_analyst.
- **Round 2:** A = gull_cook, florist, hair_stylist · B = gate_agent, dock_worker, firefighter · C = museum_guide, aquarist, observatory_guide.
- **Round 3:** A = retail_associate, hotel_bell · B = fitness_trainer, radio_dj · C = teacher, reporter. Then the TEN NEW JOBS (to 35), full standard (row, room stations, cast + lines, SPEC): candidates = hotel front desk, lifeguard (Natatorium), arena usher, stagehand (Symphony Hall), cinema projectionist, city clerk (City Hall), postal clerk (General Post Office), fishmonger (Bay Fish Hall), vet assistant, software developer, conservatory gardener, lighthouse keeper's assistant.

## 8. Status (the lead keeps this current)
- 2026-11-28: director + kit built and smoke-tested (phases, tiers, a station game with the clock held). Round 1 running.
- 2026-11-28 STAGE 136 published (version 1795901474-32c5): TEN jobs play the new way = grocery_clerk (lead) + round 1 (barista, line_cook, bartender, station_agent + room commuter_car, courier, baggage_handler, librarian, nurse, office_analyst). 78 station games.
  - RELEASE GATE: `READY` in src/sim/_jobgames_core.js lists the jobs that play in a build; a job file not in it stays on its old job (the test tools pass `?jobwip=1`). Add a job to READY only after the lead's check.
  - PACING (lead): the bot shift used to advance a fixed 7 min a step and so showed 55-65 steps; it now advances by each step's real clock cost. A stream game step costs t.minutes + 14 (GAME_MIN_STREAM), a must step + 6 (GAME_MIN); a phase is stretched to keep MUST_ROOM = 22 min per checklist ticket and may overrun by 25 min while the list is open; full marks for pace at 2.2 steps an hour. Result: about 25 steps / 20 games in an 8 h shift (grocery, librarian, line cook, nurse L3 all pass with every must).
  - Lead's check of round 1: own bot run of all games of lane B (22 games, all pass), librarian shifts L1-L4 and nurse L1-L3 (old pacing), four L3 shifts with the new pacing, a barista L2 shift on the built file; contact sheets looked at: all of lanes A and B, nurse of lane C; clock-in at phone size for station agent, nurse, bartender. NOT done: no hand-played shift; courier / baggage / office / bartender shifts not re-run under the new pacing (workers re-run L3 of their round-1 jobs with their next report); the barista L2 shift showed 10 orders taken but only 3 shots pulled (ticket chains may time out under the slower pacing: lane A to retune).
  - Round 2 back from lane B (gate_agent, dock_worker, firefighter: worker reports all pass; NOT yet lead-checked, not in READY). Lane B is on round 3 (fitness_trainer, radio_dj); lanes A and C on round 2.
  - Open lead items (from worker requests): guide arrow / camera while a set piece (`run` step) is in another room; a general 'camera looks above the tall sheet'; clock-in from the station hall (worker's nav-goal workaround is in station_agent.js); dev-menu entry for station games; arrow glyphs in K.text; BUILD SIZE: dist is 15.82 MB with 19 job files in the tree, limit 16 MB, 16 more jobs to come at about 25 KB each: watch it, the ambience recordings (5.5 MB) are the place to save if needed.
- 2026-11-28 (late) STAGE 137 published (version 1795906300-2a99): 21 jobs play the new way = Stage 136's ten + gate_agent, dock_worker, firefighter, fitness_trainer, radio_dj (lane B rounds 2-3), museum_guide, aquarist, observatory_guide (lane C round 2), gull_cook, florist, hair_stylist (lane A round 2). Lead's check of these eleven: own L3 bot shift of each (all pass, every must, 14-27 steps), own bot run of every game at L3, every contact sheet looked at; florist L2 shift on the built file; jobs_check + validate pass. NOT hand-played.
  - All 25 old jobs are now WRITTEN: retail_associate, hotel_bell (A round 3), teacher, reporter (C round 3) are worker-tested, lead check pending, not in READY.
  - NEW JOBS (26-35): the way in is built by lane B: docs/wip/new_jobs_howto.md (src/story/newjobs/_<id>.js + src/sim/jobgames/<id>.js + one line in src/story/jobs_more.js). A new job is listed on the boards only when it is in READY (`JG.released`, sim/jobs.js listings). Lanes: B = postal_clerk, lifeguard, stagehand, lighthouse_keeper; A = fishmonger, conservatory_gardener, vet_assistant (or arena_usher if no vet room); C = city_clerk, software_developer, cinema_projectionist (or another free room).
  - BUILD SIZE: 16.07 MB published fine, so the limit is not 16,000,000 bytes (probably 16 MiB = 16.78 MB). Still watch it.
  - Test tool: clocks in at the job's own start hour when that is later the same day, and keeps the test player's needs topped up (a woozy dialog froze bot shifts before).
- 2026-11-29 STAGE 138 published (version 1795910888-1649): ALL 35 JOBS are on the job-games system and released (READY holds all 35): the 25 old ones + ten NEW: postal_clerk, lifeguard, stagehand, lighthouse_keeper (lane B), fishmonger, conservatory_gardener, arena_usher (lane A; there is no vet room), city_clerk, software_developer, cinema_projectionist (lane C). Lead's check of the 14 added since Stage 137 (retail_associate, hotel_bell, teacher, reporter + the ten new): own L3 bot shift each (all pass, every must), every game by bot at L3, every contact sheet looked at; on the built file: grocery L2 + lighthouse L2 shifts; jobs_check (35 jobs) passes. Build 16.23 MB.
  - In the build but still being worked on (lane B, REAL-PLAY QA, tools/jobplay_real.mjs): first fixes are in: a nav goal from the station hall to the platforms, the opening checklist no longer lost when the clock-in card pauses the stream, the work loop's guide off during a set piece in another room, the camera lifts the player above the game sheet in portrait.
  - QA lanes running: B = real-play shifts of ten jobs (real taps, walking, human timing; measures real minutes) + its frames-audit fixes; A = uniforms for the ten new jobs (src/sim/_jobstory_wear.js), level-4 frames of its jobs, the result moment; C = progression + surfaces (listings with 35 jobs, clock-in card, PROMOTION through the tiers, pay card sums, classic switch, save / load mid-shift, Auto-work, the new jobs' story beats) + its frames-audit fixes (the result banner of _librarian_base.js covers text in many games). Audit files: docs/wip/frames_audit.md, docs/wip/surfaces_audit.md. Tools: tools/jobgames_frames.mjs (mid / late / wrong-input frames + sheets).
- 2026-11-29 STAGE 139 published (version 1795915908-ea80) = Stage 138 + the first QA round:
  - REAL PLAY (lane B, tools/jobplay_real.mjs: player inputs only, normal walking, about 380 ms per input, the real result moment): 17 jobs at tier 1-2: a shift is 3.5 to 6.2 real minutes at bot pace, 13-32 station games, 0 unreachable steps, 0 page errors; out/realplay/<job>_L<n>.json + out/shots/rp_*. Fixes in src/sim/_jobs_work.js: the opening checklist was LOST when the clock-in card paused the stream (grocery did 1 of 6); set pieces in another room no longer show the 'back to work' guide; steps that became current while the player was away are tappable; checklist tickets sit at the top of the HUD; a nav pin from the station hall. ui/minigame.js: the camera lifts the player above the game sheet in portrait. Lane B's 12 jobs: patience x2.4 (customers gave up under the slower pacing), unreachable stations fixed (lifeguard ropes, stagehand stage, the postal sorting floor behind its rail), frames-audit fixes, closing lines.
  - THE RESULT MOMENT (lane A, ui/minigame.js end() / jobResult()): for job games the stars + verdict sit in the hint strip above the stage, the final state and the cast's closing line stay lit, held 1.6-3.6 s, tap / Space closes it after 250 ms. Automated browsers take the old short path unless window.__mgRealResult is true. Other mini-games unchanged.
  - UNIFORMS for the ten new jobs (src/sim/_jobstory_wear.js), looked at on the player. Frames audit (tools/jobgames_frames.mjs, docs/wip/frames_audit.md): all 35 jobs framed mid / late; lane A's and B's findings fixed, lane C's in progress.
  - Lead: the old starred PLAY ticket is off for jobs with a live SPEC; pay card shows set-piece ids readably (SPEC.sets = { id: 'Title' }); GAME_MIN_STREAM 14 -> 11 (a reading human should land at 6-9 minutes; to be re-measured); grocery patience x2.2. Lead looked at the real-play result + pay card shots of station agent; bot shifts on the built file: station_agent L2, postal_clerk L2; grocery L3 + nurse L3 on source.
  - STILL RUNNING: lane B = real play of the other 18 jobs + six at tier 3 + re-measure with 11 (docs/wip/realplay_findings.md for lane C's jobs); lane C = progression + surfaces QA (docs/wip/surfaces_audit.md) + its frames-audit fixes. Lane A is finished.
  - Known and open: customers still give up in barista / nurse / librarian (patience tuned before the pacing change); empty HUD at the very end of nurse / librarian / line_cook shifts; no tier-3 real play yet; promotion needs about 14 good shifts a level (old rule, 1100 points): to judge after lane C's promotion test.
- 2026-12-10 STAGE 140 published (version 1796897882-ac19) = the QA round finished. (Lanes B and C were stopped by the Fable usage limit on 2026-11-29 mid-round; the owner said 'Continue' on 2026-12-10, msg 288; both were resumed with SendMessage and finished. All three lanes are now DONE.)
  - REAL PLAY of ALL 35 jobs at tier 2 + six at tier 3 (lane B): every shift reached the pay card with every must, 0 page errors; 3.5-7.8 real minutes at bot pace (table in docs/wip/jobs_B_progress.md; a reading human estimated about 1.5x). Short shifts lifted to 4.3-4.9 min with `quicker(SPEC, GG, { taskId: minutes })` (_station_agent_kit.js) + new stream tickets of under-used games; fillers rotate. Conservatory gates stay open for a gardener on shift (src/scenes/rooms/conservatory.js).
  - SURFACES (lane C, tools/jobs_surfaces.mjs, docs/wip/surfaces_audit.md): boards with 35 jobs, apply, clock-in card, full promotion ladders of 4 jobs, pay card sums, classic switch, save / load mid-shift, Auto-work, beat 1 of the ten new arcs: all pass; H1-H10 fixed (pay card rows read as a sum, board card, banner over 'Promoted!', senior mark, a station game waits for a running story beat, the pay card waits for the game sheet).
  - PROMOTION PACE (lead, from lane C's measurement): src/data/jobs.js pointsToReachLevel [0, 450, 1100, 2000] -> [0, 400, 850, 1600] = tier 2 after about 5 good shifts, tier 3 after about 9-10 more, senior after about 17-19 more. Jobs that asked for a skill they never trained now train it: librarian + charisma, software_developer + charisma, stagehand + fitness, line_cook + charisma, courier + logic, firefighter + charisma; observatory_guide level 3 logic 6 -> 5.
  - Lead check for this stage: L1 + L3 bot shifts of the nine retuned jobs (18 of 18 pass), reporter L2 + hotel_bell L2 on the built file, jobs_check + validate, looked at a pay card shot.
  - OPEN (known, not blocking): no human has played; one game is still over a quarter of a shift in barista (order 37 %), gate_agent (info 34 %), arena_usher (seat 33 %), florist, lighthouse, software_developer (pipe), observatory (torch, hop); dock_worker is the longest shift (7.8 min); tier-1 fallback fillers and tier-3 real play of most jobs not run; H9 has no targeted test; landscape / desktop not looked at for the camera lift; dev-menu entry for station games not built.

## 9. ROUND 2 (owner msg 289, 2026-12-10): team = the lead + TWO Fable workers
The owner's words are in docs/OWNER_MESSAGES.md 289. Three goals:
**(A) Every career feels like its own game.** Explained (a tutorial), well paced, ONLY work that belongs to the job, immersion first, its own characters with a good amount of dialogue.
**(B) Ten more jobs (35 -> 45), each in a NEW enterable building.** Repurpose buildings that cannot be entered today; never change an existing building; expand the city if a career needs a place we do not have. Five QUIET jobs with interesting requirements to get hired; five OFFICE jobs in an office building: a cubicle first, your own office when promoted.
**(C) Fix: FreshWay's sidewalk did not reach its parking lot** (done by the lead: src/world/_blocks.js, a walk along the shop front).

### 9.1 The tutorial contract (lead builds the engine; every job supplies the content)
- **`teach` on every game**: `teach: { by: 'priya', lines: ['Read the tag on the bag, not the bag.', 'Tap the cart with that flight number.', 'An orange RUSH tag beats everything.'] }`: 2-4 lines, each under 64 characters, in the voice of the coworker who shows you (`by` = a cast id of the job). The first time a game is played in that job the engine shows a TEACH CARD (who, the lines, 'Show me') and the first play is PRACTICE: it cannot score below 2 stars and customers do not give up while it is open. The card comes back once after a poor result. Saved in G.state.jobs.taught.
- **The first shift is a TRAINING DAY** (level 1, no shift worked yet): nobody gives up waiting, the stream is slower, the clock-in card says so, and `SPEC.firstDay = { by, hello, phases: { <phaseId>: 'line the boss says as this phase starts' }, bye }` gives the boss's walk-through lines (shown as the phase toast / bubble). When a promotion unlocks a tier, that tier's games get their teach cards the same way and `SPEC.tiers[n].welcome = { by, text }` is said at the first clock-in of the tier.
- **Relevance rule**: a station game must be something that job really does, at the place it is done. No generic 'answer a question' game unless answering IS the job (information desk, concierge, reference librarian) and then it must use that job's real material. The owner's example: the gate agent announces boarding and takes tickets; no map questions.
- **Characters**: every job has at least 4 named people with distinct voices (boss, two coworkers, a regular), 30+ shift lines, a closing line per game (done in round 1), and a story of at least 5 beats for the ten jobs of round 1 that have 3.
- `tools/jobgames_check.mjs` fails a job whose games lack `teach` or whose SPEC lacks `firstDay` (from the moment the lead switches that on).

### 9.2 Lanes
- **Lead**: the sidewalk; the tutorial engine (teach card, practice play, training day, tier welcome); grocery_clerk as the reference for the content; gate_agent reworked to the relevance rule as the reference; the relevance audit of all 35 (which games go); integration, checks, publishing, docs.
- **Worker B (new buildings + quiet jobs)**: the new kinds of hiring requirement in the engine (a test at the interview, an item you bring, a reference from somebody, places you have been, a certificate) and FIVE quiet jobs, each in a new enterable building, each with a different kind of requirement.
- **Worker C (office)**: the office building (a repurposed tower that cannot be entered today): lobby, the open floor with cubicles, the corridor of private offices; station by level so that tier 3 moves you from your cubicle into your own office (name on the door); FIVE office jobs in it.
- Then (phase 2): B and C split the 35 existing jobs for teach / firstDay content, relevance replacements from the lead's audit, and the longer stories of the ten round-1 new jobs.
- Economy: the Fable allowance ran out once (2026-11-29). Workers verify what they change, not everything, and report short.

### 9.3 Status
- 2026-12-10: plan written; sidewalk fixed; workers started.
- 2026-12-10 (lead): TUTORIAL ENGINE built and looked at on grocery at phone size (teach card, practice first play, training day on the first shift, tier welcome; docs/reports/jobgames.md 'Round 2: tutorials'). Reference content: grocery_clerk and gate_agent (teach on every game, firstDay, tier welcomes).
  - GATE AGENT reworked to the relevance rule (the owner's example): the map-question game `info` is gone; new game `tag` 'The Sizer' (a carry-on in the sizer: CABIN or GATE CHECK, from tier 2 tie the tag for this flight's city); the desk tickets between flights take turns: sizer / a late group at the door / passes checked ahead; goal 'Every carry-on judged right'. Bot: tag passes; shifts L1 (tag 8, scan 7, boardings 3, door 2) and L3 pass with every must.
  - RELEVANCE AUDIT of the other 34 (lead, from the game tables of round 1): no other job has a generic question game. Games where answering IS the job and uses the job's real material stay: station_agent `desk` (the departures board), hotel_bell `where` / `checkin` (the concierge), librarian `lookup` (reference desk), museum_guide `directions`, arena_usher `lost`. To watch in phase 2: radio_dj `weather` (fine: it is read on air), bartender `ear`.
  - PHASE 2 for the 33 jobs without tutorial content = `teach` + `firstDay` + tier `welcome` (tools/jobgames_check.mjs lists what a job lacks; --strict fails on it), 30+ lines / 4 voices, and 5-beat stories for the ten round-1 new jobs.
