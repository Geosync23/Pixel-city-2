# Jobs overhaul, worker B (transport): progress

Files: `src/sim/jobgames/station_agent.js`, `courier.js`, `baggage_handler.js`, shared helper `src/sim/jobgames/_station_agent_kit.js` (the round shell `shell()`, `say`, `rng`, `hhmm`, `frame`),
the commuter coach `src/scenes/rooms/commuter_car.js` + art `src/art/jobs/commuter.js`.

## station_agent (written, games pass the bot; shift results below when run)
- Games: desk T1 (look up the train on today's board + line map), dispatch T1 (shut each door when clear, flag on the green; the 6:42 runner), inspect T1 (ticket against the rule card:
  punch / sell fare / penalty; the card grows per tier), announce T2 (build the sentence from the board row), window T2 (fare from the fares card, then change), lost T2 (description to shelf),
  replat T3 (move late trains so nothing clashes; + = long train, platforms 1-2), hold T3 (hold the connection or right away, by Ada's rule).
- Board data: `timetable(seed)` one timetable per shift (seeded by shift.in; an 8:15 to Cedar Falls is always in it), `boardNow(ctx)` = the next 6 departures from the game clock.
  Delays / cancellations from tier 2, platform changes from tier 3.
- Set piece: `boardTrain` (a `run` step, `as: 'inspect'`): G.go('int:commuter_car'), scripted WALK to each bay (snap after 3.2 s or when no path), one inspect game per bay
  (3 bays, 4 at tier 3; each bay's seated passengers one after another), walk to the door, G.go back to where the player stood. Quitting a game = stepping off, the ticket stays open.
- Phases: First light (must: first traveler, the 6:42) > Morning build-up > The 8:15 (board Coach B, then the right-away) > Mid-morning lull (lost property, re-platforming) > Handover (must).
- Room `commuter_car` (12 x 4): vestibule + door, glazed partition, 4 bays of high-back seats facing each other with tables, curtained windows, brass luggage racks, 11 seated passengers.
  Lesson: a room's w / d must be integers, and furniture must not overlap a wall item's box (y < .2) or it sorts behind the wall.
- Tested: `jobgames_check station_agent --shots --noshift` ALL PASS (8 games, bot 1.00, idle 0, auto .6); shift L1 PASS (5 phases, must 4/4). Real (non-auto) boarding driven by eval:
  player in `commuter_car` with the inspect game open, back on the platform at the same spot, shift still running, clockHold 0. Shots looked at: every game at L4, the room, the boarding.
- Clocking in down in the hall: shift() sets a nav goal up to the platforms (the old desk step does not run with a SPEC).

## courier (written; games ALL PASS; shift driven by eval at L3: all 5 phases, must 3/3)
- Games: route T1 (tap the real stops in walking order on a map; shortest loop = 3 stars; the chosen order re-orders the ticket's delivery steps via `applyRoute`), sort T1 (load the bag
  last drop first; strays from tier 2), door T1 (right buzzer among 6 plates, then hold for the signature; from tier 2 nobody home: safe place / neighbor / card by the label; tier 3 COD + fragile),
  cake T2 (hold = tip right, release = tip left), scanin T2 (DOM bins Redeliver / Return / Hold), assign T3 (jobs to Dez / Sal / you under limits), claim T3 (label vs proof on file).
- Phases: Bag, vest, scanner (must: plan + load the first run; that run is then delivered in the next phase through `w.cnt.run`) > Morning run > The noon drop (bigger bag, tighter clocks,
  tier 3 express) > Quiet streets (single parcels without a clock, the cake, a claim) > Scan-in (must: stage tomorrow's bag T1 / returns cage T2+ / tomorrow's runs T3).
- Stations added in the SPEC: route_board = the manifest board on the depot wall, dispatch_desk = Rhonda's desk.

## baggage_handler (written; games ALL PASS; shift driven by eval at L3: all 5 phases, must 4/4)
- Games: lift T1 (hold, release in the band for the weight), belt T1 (moving belt, tap the flight cart on the tag; RUSH tags from tier 2, a 4th flight at tier 3), lost T1 (kind + color + mark),
  stack T2 (3 bays x 3 high: heavy low, nothing on fragile; trim at tier 3), odd T2 (3 lanes, carry the awkward item past people), ramp T3 (order the tug runs so every cart makes its
  flight), trace T3 (tap the first wrong line of the scan log).
- Phases: Gloves on (must) > Afternoon arrivals > The evening bank > Crossword time > Last bag (must: last cart, morning plan T3, the last bag to Mr. Gale).

## Final test state (2026-11-28)
- `jobgames_check <job> --shots --noshift`: station_agent 8 games, courier 7, baggage_handler 7: ALL PASS (bot 1.00, idle 0.00, auto 0.60).
- `jobgames_check <job> --nogames --level n`: station_agent L1-4, courier L1-4, baggage_handler L1-4: ALL PASS, all 5 phases, every must ticket, zero page errors.
  Baggage shifts take 370-510 s of the tool's 600 s per shift on a loaded machine (8 h shift = 68 steps).
- Open: desk has no "connections" question yet; the HUD guide arrow points at the exit mat while the player is inside the coach (lead-owned HUD); station_agent L1 / L3 shift runs
  were made before the last cadence edits (L2 / L4 after).

# ROUND 2 (gate_agent, dock_worker, firefighter)
Files: `src/sim/jobgames/gate_agent.js`, `dock_worker.js`, `firefighter.js`; `_station_agent_kit.js` gained `walkTo`, `walkToStation`, `man`. No new rooms: the set pieces are `run` steps
that chain several games at the real stations of the existing rooms (the player walks between them).

## gate_agent (7 games, ALL PASS)
- scan T1 (drag each pass right to BOARD / left to the DESK: wrong gate, yesterday's date; T2 wrong flight; T3 standby), door T1 (moving queue: tap whoever is not in the rows called),
  info T1 (tap the place on the concourse map), call T2 (order the boarding groups, then pick Connie's wording), seat T2 (find the seat on the seat map), count T3 (one click per passenger,
  then close or page), rebook T3 (stranded passengers onto three flights with too few seats).
- Set piece `boardFlight` (noted 'boarding'): call (T2+) -> scan at the gate desk -> walk -> door at the boarding door -> count (T3). Three per shift: the 6:10 (Captain Demir), the 7:55, the 10:30.
- Phases: Gates open (must) > The 6:10 > The 7:55 bank > Fog on the field > The 10:30 (must).

## dock_worker (7 games, ALL PASS)
- unload T1 (drag the hand truck under falling crates), stack T1 (tap to pick, tap again to turn the label out, place heavy low), manifest T1 (count, fix the sheet with + / -),
  crane T2 (step the trolley, DROP on the swing), crabs T2 (tap the runaway LIVE CRABS), forklift T3 (four arrows on a grid, BFS par), check T3 (tap the wrong crate on Kip's pallet or pass it).
- Set pieces: `truckRun` ('truck': unload -> stack -> manifest), `ospreyRun` ('osprey': T1 stack -> manifest, T2 stack -> crane, T3 forklift -> crane).
- Phases: First truck (must) > Morning freight > The Osprey on the tide > Tea break (no filler: it is a break) > Last boat out (must).

## firefighter (8 games, ALL PASS)
- gauges T1 (six gauges, tap the odd one), hose T1 (tap on the beat), turnout T1 (gear in order among decoys; gloves T2, air pack T3), spray T1 (touch where the water lands: the base
  of each flame), cat T2 (raise a rung only while the animal is calm, then hands off), chili T2 (three pots: stir in the gold band), kit T3 (three clues, three tools), log T3 (events in order).
- Set piece `theBell` ('call'): kit (T3) -> turnout at the hooks -> walk to Engine 2, engine + player hidden -> spray or cat (call deck of 8) -> back -> log (T3). Verified by eval in a
  real run: engine gone from the bay with "On Scene" open, both back afterwards.
- Phases: Evening chores (must) > Supper and drills > THE BELL > The small hours (bunk; a second call from tier 2) > End of watch (must).

## Round 2 final test state (2026-11-28, after the last edit)
- Games (`--noshift`): gate_agent 7, dock_worker 7, firefighter 8: ALL PASS (bot 1.00; idle <= .17; auto .60).
- Shifts, one level at a time, L1-4 each: ALL PASS, 5 phases, every must ticket. Steps / real seconds: gate 46-49 / 130-205 s, dock 45-48 / 118-158 s, firefighter 32-34 / 80-134 s.
- Not done: no human-played shift; the `hint` step option is not used; round 1 baggage_handler cadence (68 steps) was not retuned.

# ROUND 3 (fitness_trainer, radio_dj) + re-tune of the six earlier jobs for the new pacing
Files: `src/sim/jobgames/radio_dj.js`, `fitness_trainer.js`; kit gained `arrow()` (a drawn arrow glyph).
Testing note: jobs not yet on the lead's READY list only run with `?jobwip=1` in the URL (the check tool sets it; my own shot.mjs evals need it too).

## radio_dj (8 games, ALL PASS)
- Every game carries the same strip: ON AIR lamp, the studio clock, DEAD AIR so far this show (one total per shift, module state `AIR`).
- cue T1 (NEXT UP sleeve, track, START on the run-out; late = dead air, 4 s = Hattie starts it), post T1 (one tap starts your line: it must end at the VOCAL; tier 2 adds a horn stab and a
  short / long line), pull T1 (fill the hour card: energy dots, no artist twice, undo), weather T1 (finish each line from Silas's card: the real G.weather sky and temperature),
  fader T2 (tap the notch that keeps the needle in the green as the song changes; the strip shows what is coming), caller T2 (tempo + mood from what they say; line three = say nothing),
  save T3 (the right recovery in about 4 seconds), wheel T3 (paint the clock wheel from Hattie's memo, lock it).
- Set piece `onAir` ('show'): a set = cue -> post -> fader (T2+); the request hour (T2+) = caller at the phone -> cue -> post.
- Phases: Handover (must) > The ten o'clock hour > The request hour > After midnight > Sign-off (must). Filler = the show goes on (cue / post alternately, one tea).

## fitness_trainer (7 games, ALL PASS)
- spot T1 (COUNT at the top of each rep, HELP only when the bar stalls), rerack T1 (dumbbell to the peg with its number), wipe T1 (every sweat patch takes two passes),
  calls T2 (tap the next move of the routine once per beat; from level 3 the card shows only the pose), form T2 (tap the member whose stick-figure form is off),
  plan T3 (warm-up + two exercises for the member's goal and knees), coach T3 (the reply that is FOR them).
- Set piece `leadClass` ('class', on the old lead_class task): walk to the studio -> calls -> form.
- Phases: Open the floor (must) > Morning regulars > The noon class > After the class > Close the floor (must).

## Fillers (all eight jobs touched in round 3)
With the lead's new pacing (a stream game step costs minutes + 14) the plain filler repeated many times in a row. Fillers now rotate, mostly short station games (they pace themselves):
station_agent (a departure / a desk question / the stuck ticket), baggage_handler (stragglers on the belt / an unclaimed bag / walk the belt), gate_agent (a lost passenger / pre-check passes /
the board), dock_worker (square up a pallet / a manifest / read the manifest; now also in Tea break and Last boat out), firefighter (walk the bay: bottles / wash + roll the spare hose; the bunk
stays the filler of the small hours), radio_dj, fitness_trainer. courier unchanged (a run is always open).

## Round 3 final test state (2026-11-28, after the last edit, new pacing)
- radio_dj: 8 games ALL PASS; shifts L1-4 ALL PASS (14 steps, about 245-250 s, must 5/5). fitness_trainer: 7 games ALL PASS; shifts L1-4 ALL PASS (18-22 steps, 111-145 s, must 4/4).
- L3 shift re-runs of the earlier six, all PASS, every must ticket: station_agent 22 steps / 172 s (5/5), courier 19 / 79 s (3/3), baggage_handler 23 / 244 s (4/4),
  gate_agent 20 / 203 s (3/3), dock_worker 24 / 183 s (3/3), firefighter 23 / 143 s (4/4).
- Not re-run after the filler edits: the game-level checks and L1 / L2 / L4 shifts of the six earlier jobs (only their shift tables changed).

# NEW JOBS (26-29): the way in + postal_clerk, lifeguard, stagehand, lighthouse_keeper
- Plumbing: one data file per job `src/story/newjobs/_<jobId>.js` (row + stations + cast / arc / lines / texts), the list `src/story/jobs_more.js`, read by `story/jobs_arcs.js`,
  `sim/_jobstory_stations.js` (stations + a plain fallback ticket script) and `tools/jobs_check.mjs` (counts + lighter arc rules). Recipe: docs/wip/new_jobs_howto.md.
- All four rooms existed and had enough fixtures: no room file was touched. Rooms: post_sort, natatorium:pool, concerthall:hall, lighthouse_watch (+ lighthouse_lantern in SPEC.rooms).
- postal_clerk: weigh, sort, stamps, cancel (T1); redirect, box (T2); walks, drawer (T3). Set piece `noonVan` ('van').
- lifeguard: scan, whistle, test (T1); ropes, ring (T2); rota, swimtest (T3). Set piece `familyHour` ('family').
- stagehand: set, spot, strike (T1); fly, change (T2); call, plot (T3). Set piece `concert` ('concert').
- lighthouse_keeper: wind, lamp, ships, guide (T1); fog, flags (T2); storm, oil (T3). Set pieces `lightUp` ('lighting': goes up into the lantern room and back) and `bringIn` ('pilot').
- Checked: jobs_check OK (29 jobs), validate OK, listing + hire + clock-in + pay by eval for all four, every game by the bot, shifts per level (see the report).

# REAL-PLAY QA + polish (2026-11-28/29)
- Tool: `node tools/jobplay_real.mjs <jobId> [--level n] [--max seconds] [--quiet]`: 390x844, hires through `debugStart(.., { story: true })`, then only player inputs (HUD ticket taps,
  station taps, walking at normal speed, games through want() at about 380 ms per input, no debugPlay / G.advance / fast). Report out/realplay/<job>_L<n>.json, shots out/shots/rp_<job>_*.
  Records real seconds, games, walking / playing / idle seconds, misses, toasts, stalls > 8 s, steps it could not reach (stuck > 25 s, then debugStep), sheet covering the player, page errors.
- Engine fixes (lead files, allowed for this task):
  - `_jobs_work.js` pause(): must tickets cleared by a pause can spawn again (the clock-in card paused the stream right after the opening checklist spawned: checklist lost, HUD empty ~53 s).
  - `_jobs_work.js` stepUse: a `run` set piece holds W.paused while it runs (no nav guide / station arrows pointing back at the work room while the player is in another room).
  - `_jobs_work.js` start(): deskRoom jobs clocked in in the hall get a nav pin to the work room.
  - `_jobs_work.js` sync(): a step that became current while the player was out of the room gets its fixture resolved on return (courier scan-in / plan route could not be tapped).
  - `_jobs_work.js` spawn(): must tickets go to the top of the HUD.
  - `src/ui/minigame.js` play(): in portrait, when nothing else owns the camera, the camera is lifted so the player stands above the sheet; released in finish().
- My jobs: every `patience` x2.4 (customers gave up under the +14 pacing); dock forklift d-pad draws arrows; postal clerk starts the shift on the sorting floor with a staff gate
  (the floor is behind a rail); lifeguard lane ropes -> nat_flags; stagehand chairs / piano -> perf.stage; postal dead letters -> postoffice.sacks.
- Frame-audit fixes (docs/wip/frames_audit.md): courier sort / assign names cut at a word; baggage trace second line into the caption, belt gaps shorter; station replat 3-letter codes;
  firefighter kit labels FIRE EXT. / TORCH (take line too), log first entry shortened and counter clamped; stagehand call window -.7..+.6 s; lighthouse wind tolerance wider;
  radio pull sleeves show the artist only (short names), post line wraps to two lines. Re-run: all games of the seven jobs ALL PASS; frames looked at.
- Measured: see the report to the lead (shifts take 4-6.5 real minutes at bot pace).
- Lead note (result strip): `closing(SPEC, BYE)` in _station_agent_kit.js wraps each game's make(): when the game ends its caption becomes a closing line (good / poor, under 80 chars, the cast's
  reaction); a `BYE` table in each of the 12 job files (88 games). The real-play driver sets window.__mgRealResult, reads the result 1.2 s and taps it away.
- Re-measured with the real result (17 shifts): 3.5 to 6.2 real minutes at bot pace; 0 stuck, 0 covered, 0 errors. Table in the report to the lead.

# REAL-PLAY round 2 (2026-11-29, GAME_MIN_STREAM 11)
- All 35 jobs real-played at L2 (+ six at L3). Lane C list: docs/wip/realplay_findings.md.
- Driver: `--hall` (hired beforehand, walks into the deskRoom, the game clocks in, follows the pin); on STUCK it records the player position and whether goTo finds a way.
- Fixed: conservatory gate threw the gardener out of the garden at 19:00 (shift ends 20:00): src/scenes/rooms/conservatory.js lets the gardener on shift through. hair_stylist / florist patience raised.
- `sets` titles on my nine jobs with set pieces. Hall clock-in works: pin "Platforms 1 & 2 -> your post", gate opens with the staff badge.

# LAST tuning round (short shifts + over-played games)
- `quicker(SPEC, GG, { taskId: minutes })` in _station_agent_kit.js: fewer shift-clock minutes per task for one SPEC (lazy getter on SPEC.tasks). Used by conservatory_gardener, hair_stylist,
  arena_usher, florist, barista, hotel_bell, each with one or two new stream tickets of under-used games (pest / wash + mirror / gate count + spill / cooler / pastry + for-here / spare key).
- Fillers of lighthouse_keeper (six in turn), dock_worker (four in turn), gate_agent (four in turn, desk questions less often) rebalanced.
- Re-run: jobgames_check --noshift ALL PASS for the nine; real-play numbers in the report to the lead.

# ROUND 2 (2026-12-10): five quiet jobs, new enterable buildings, hiring requirements
Final list (told to the lead here first). Every building below CANNOT be entered today (checked in the running city: no door or stall poi near it); nothing is moved or redrawn.
| job | building repurposed | requirement kind |
|---|---|---|
| clockmaker (clockmaker's apprentice) | the kiosk at Downtown 240,212 -> a clock repair kiosk | TEST: a bench test at the interview |
| bookbinder | the kiosk at Downtown 212,274 (by Lantern Row) -> a book mender's kiosk | DONE: books owned or finished |
| park_ranger | the kiosk in the park at 168,148 -> the ranger post | CERTIFICATE: a swim badge from the Natatorium (level 2) |
| weather_observer | the Hillcrest water tower 36,12 -> the weather station at its foot | ITEM: your own raincoat or umbrella |
| piano_tuner (tuner's apprentice) | the Hillcrest house at 117,64 -> a piano workshop | REFERENCE: somebody who knows the tuner |
No ferry exists and Old Town has no building left without a door, so no ferry deckhand and the two workshops are downtown kiosks. No city expansion was needed.
- Round 2 state (2026-12-10): all five built. Hiring kinds in src/sim/jobs.js (`row.hire`; docs/wip/new_jobs_howto.md 6-7). Places: src/sim/quiet_places.js; rooms src/scenes/rooms/quiet_rooms.js;
  art src/art/jobs/quiet.js; games on src/sim/jobgames/_quiet_kit.js (choice / picks / order / dial / swing / hold). Tools: tools/hire_check.mjs.
  Tested: jobs_check + validate OK; every game by the bot (5 jobs, 36 games); bot shifts L1 + L3 (all must tickets); hire_check both ways for all five (test: pass and fail path);
  doors in and out; real-play L2 for all five (4.1 to 4.9 min, 0 stuck after the clock wall fix). Real-play found: the clock wall station was behind the benches (fixed: its `use` spot).
  Kiosk signs re-lettered in src/world/_dress.js (CLOCKS / BINDERY / RANGERS). Not done: READY list (the lead's file), JOB_WEAR looks, landscape look at the rooms.

# PHASE 2 (2026-12-10): tutorial + character pass, 22 jobs
- teach on every game, SPEC.firstDay (real phase ids), welcome on tiers 2 and 3: my eleven + lane A's eleven. Content lives in the SPEC files; it was written as data and injected by a script
  (scratchpad only). Lane A teach lines were checked against each file's DESIGN header and hints; four were corrected after that check (barista order / steam / pastry, hair bench, florist orders).
- Characters: every one of the 22 now has 4+ people, 30+ shift lines, 5+ beats. New people: Inez (baggage, tug driver), Dario (lifeguard, plant engineer), Nadia (stagehand, first cello),
  Pilar (lighthouse, harbor radio). Two new beats each for postal_clerk, lifeguard, stagehand, lighthouse_keeper, fishmonger, conservatory_gardener, arena_usher (3 -> 5).
- Driver: `tools/jobplay_real.mjs --teach` sets window.__jobTeach, shoots and clicks the teach cards, records their text in the report (`teachCards`).
- Checked: jobgames_check --noshift --strict --game <one> for all 22 (no tutorial line missing, ALL PASS); jobs_check + validate OK; teach cards + first-day hello seen on screen for lifeguard, barista, courier.

# PHASE 3 (2026-12-10)
- Teach accuracy, lane A's eleven: every game's on-screen rule text, input type and (for the five least trusted) the function body read; 16 cards corrected.
- Relevance swaps (same tier, same file, teach + closing line, tickets / goals / tasks updated, old function removed): gull_cook sardine -> pinbone (picks), dock_worker crabs -> lash (hold),
  conservatory_gardener bloom -> pollinate (swing), firefighter chili -> pump (dial). Bot game checks and one L3 bot shift each: ALL PASS.
- Kiosks: props beside the door from src/sim/quiet_places.js (`props` per place: pedestal clock, trade sign, A-frame; book cart; ranger infoboard, boots); MENU board text via a new `p.menu` in the kiosk art
  (src/art/civic/campus.js, one token) + the dress rules (TIME / MEND / MAPS). Rooms: 11-14 fixtures each (tool wall, work in progress, stools, kettle, armchair, rug, plant, coat hooks).
- Real-play with --teach: my five at L1 and clockmaker at L3 clean after one fix (a work table had blocked the spawn cell in two rooms: nothing could be reached; the bot shift test does not see that).
  Lane C's five: docs/wip/realplay_findings.md.
