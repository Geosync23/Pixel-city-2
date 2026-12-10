# Worker C progress (jobs overhaul round 1: librarian, nurse, office_analyst)

## librarian — DONE (src/sim/jobgames/librarian.js + shared frame src/sim/jobgames/_librarian_base.js)
- Games (8): T1 shelve (drag book to its gap by call number; data {mode:'read'} = shelf read, tap the misplaced spine), returns (date slip + damage -> bins), stamp (today + loan days, dial the stamp), shush (hold, release eyebrow in the gold band). T2 lookup (catalogue row, then the stack), mend (trace the tear). T3 story (read-aloud rhythm + page turns), order (budget knapsack: the responsibility game, tall).
- Phases: Opening > Morning > After-school rush > Quiet hour > Closing. 8 goals. Tease lines x4 for tiers 1 and 2.
- Tested: jobgames_check librarian: all 8 games bot 1.00 / idle 0.00 / auto .60 at tier level + L4; bot shifts L1-L4 ALL PASS (must 6/6, 7/7, 9/9, 9/9), no page errors. Looked at all 16 shots + shelf-read + shelve mid-round.
- Open: after that run the rush filler was changed from shelf read to the returns slot (less shelving); re-check pending at the end.
- _librarian_base.js (rounds frame, along/pathLen, tick) is imported by nurse.js and office_analyst.js too.

## nurse — DONE (src/sim/jobgames/nurse.js)
- Games (8): T1 triage (tap who is seen next from complaint + one number), vitals (tap along a pulse against a clock, then catch first / last thump on the cuff dial), dress (care plan from the tray in order, then time the dressing onto the sore spot), chart (find the chart line that does not match the notes; L3+ shuffled notes + "all correct"). T2 dose (weight x dose, L3+ mg / strength; drag the syringe plunger), meds (sheet + clock: drag the right cup to the right bed, only what is due now; tall). T3 beds (bed board: patient -> bed by need; tall) and handover (flag what nights must know; tall): both responsibility games.
- Phases: Morning set-up > Morning clinic > The eleven o'clock pile-up > After lunch > Hand-over. 8 goals. Tease x4 for tiers 1, 2.
- Tested: all 8 games bot 1.00 / idle 0.00 / auto .60 at tier level + L4; bot shift L1 pass (6/6 must); L2-L4 see final report. Looked at all 16 shots + vitals pulse / cuff stages, triage L3, dress with data.

## office_analyst — DONE (src/sim/jobgames/office_analyst.js)
- Games (8): T1 sheet (real sums: wrong row total; L2 row or column total; L3+ the wrongly typed cell at the cross), inbox (bins by urgency / junk; T2 adds the owner Gideon; L3+ fake senders), chart (drag every bar to its table value), collate (tap pages in order, leave misprints). T2 forecast (read the pattern, drag the next dot; L3+ accelerating / sawtooth), meeting (pick the slide that answers the question, then the bar). T3 claims (approve / reject / send back against the policy card) and staffing (people -> projects by free hours, L4 a senior-only project; tall): both responsibility games.
- Phases: Morning inbox > Desk work > The board pack > Afternoon slump > Close of business. 9 goals. Tease x4 for tiers 1, 2.
- Tested: all 8 games bot 1.00 / idle 0.00 / auto .60 at tier level + L4; bot shifts L1, L2 pass; L3, L4 see final report. Looked at all 16 shots + meeting step 0.

## Final state (all three jobs complete)
- Shifts with the bot: librarian L1-L4 pass (L2 re-run after the filler change), nurse L1, L2, L4 pass + L3 pass after the fix (first L3 run: 8/9 must, the bed board did not fit the lull; lull checklist tickets are now `par`), office_analyst L1-L3 pass in the full run, L4 pass in a separate run (the full run's L4 hung while files were being edited / the machine was loaded; not reproduced).
- Not re-run after the last small edits: nurse L1 / L2 and office L1-L3 shifts (only lull `par` flags and stream timings changed).
- Requests for lead-owned files: none blocking. Notes: the shared frame lives in _librarian_base.js (rename to a neutral name if wanted); game `hint` is static per game, so shelve's shelf-read mode explains itself through E.cap.

# ROUND 2 (museum_guide, aquarist, observatory_guide)
- Round 1 follow-up: librarian shelf-read step now passes `hint` (lead added the step option).

## museum_guide — games written and passing (src/sim/jobgames/museum_guide.js, order 134)
- Games (7): T1 patrol (pan a long gallery, tap problems before their ring runs out; Marge in the middle), directions (draw the route on the floor plan through open doors), dig (brush sand off a fossil, then name it). T2 tour (set piece: hold to walk backwards, stop on each plaque, wait for the group, choose what to say; once the answer is to say nothing; "as you can see" = a dollar in the jar), level (drag a frame side until the bubble is centered). T3 rota (Latin square: classes x times x rooms) and crowd (send each group to a gallery with room, or hold at the door): both responsibility games.
- Phases: Before the doors > The eleven o'clock tour > Quiet galleries > The afternoon > Closing. 8 goals.
- First shift run timed out in the tool (600 s real) because patrol was 24 s and used as filler: patrol shortened (4 or 5 incidents), fillers are plain steps now.

## aquarist — games written and passing (src/sim/jobgames/aquarist.js, order 135)
- Games (8): T1 count (tap each moving penguin once; "one short" -> follow the wet footprints to the hiding place), diet (pick the food, hold to pour to the gram on the scale), water (slide the test strip to its color, L2+ correction drops, L3+ wait for the strip to turn), pool (tap grabbing hands, leave two-finger hands). T2 feed (set piece: throw fish; Waddles paces and steals, Olive only eats alone), jar (Inky's linked latches). T3 dive (steer the diver, scrub algae, mind the hammerhead, air = timer), health (find the drifting tank on a week of readings, choose the remedy: responsibility).
- Phases: Before opening > Doors open > The 11:30 feed > After the show > The closing count (60% chance one short). 9 goals.

## observatory_guide — games written and passing (src/sim/jobgames/observatory_guide.js, order 136)
- Games (7): T1 torch (drag a red light, visitor follows it round the tripods to a deckchair), hop (pan the star field, follow the clues from the bright star to the target; a shooting star may be tapped), focus (turn the wheel until the blur is sharp). T2 cues (set piece: press each cue on Stella's gold word, never sunrise early), slew (hold left / right to keep the dome slit on a drifting star; L3+ star hidden behind the wall, read the dial). T3 plan (one target per hour while it is up, faint ones after moonset, the starred request: responsibility), estimate (variable star against A and B to a tenth; look to one side).
- Phases: Dusk > First dark > The eight o'clock show > The Great Telescope > Last light. Clear nights: roof tickets (hop / focus); cloud: visitors are seated in the dome and (T2+) a second show. 9 goals.

## Round 2 final state (new shift clock: step cost = real minutes; tool re-run after the last edit)
- Games: all 22 pass bot / idle / auto at tier level and L4 (lowest bot scores: aquarist feed L4 .85, torch L1 .90, dive .92, level L4 .93).
- Shifts: museum_guide L1-L4 pass (must 6/6, 8/8, 10/10, 10/10). aquarist L1, L2 pass in the full run; L3, L4 printed "SPEC is not live" inside that same run but pass when run alone (--level 3, --level 4: 9/9 each). observatory_guide FAILS in the official tool at every level: the tool boots at 10:00 and the observatory shift ends after 2 steps (the venue is a night venue); with a private copy of the tool that boots at 18:00 (scratchpad c_check_t18.mjs, nothing else changed) L1-L4 pass (6/6, 6/6, 8/8, 8/8).
- Round 1 under the new clock: librarian L3 9/9, nurse L3 8/8, office_analyst L3 9/9: no changes needed.
- Requests for the lead: (1) jobgames_check boot time for night jobs (t = shift start); (2) look at why levels 3-4 of a 4-level run can come up "not live" after earlier levels (aquarist).

# ROUND 3 (teacher, reporter)

## teacher — DONE and tested (src/sim/jobgames/teacher.js, order 137)
- Games (8): T1 register (names show for a few seconds, then tap who is called; L2+ one is absent), lesson (set piece: hold Explain, then call on a hand that has not answered yet; Juniper always has her hand up; tap the daydreamer; L2+ a wasp or the fire drill; L3+ the quiet one who knows), mark (real sums and spellings: star or cross on each line; L3+ the rubric stamp; tall), twig (find the twig that breathes). T2 reading (keep a finger under the word being read, at the child's pace), carpet (circle time: "thank you, next" after the full stop). T3 seating (drag-swap children until Mr. Calloway's notes hold; tall) and parents (true good thing, true hard thing, the step that helps, from the record; tall): both responsibility games.
- Phases: The morning bell > Morning lessons > The lesson before lunch > After lunch > Home time. 9 goals. The lost tooth is a once-a-shift plain ticket.
- Tested after the last edit: 8 of 8 games pass (lesson bot .98-.99), shifts L1-L4 pass (must 7/7, 7/7, 9/9, 9/9). Looked at all 16 shots.
- Not done: playground duty (it would be another tap-before-too-late game).

## reporter — games written and passing (src/sim/jobgames/reporter.js, order 138)
- Games (7): T1 interview (pick the open question; hold the pencil only during the quotable sentence; ask them to spell the name), crop (drag the frame: person on a third, clutter out), headline (word tiles into a column of N letters: person + verb, no padding). T2 facts (draft against a trusted source and a hearsay source; tap to fix; tall), pyramid (drag paragraphs into order; tall). T3 cut (tap paragraphs out to fill the hole exactly, never the lede or quote; tall), layout (drag stories onto the front page: what leads; tall; responsibility).
- One story per shift runs through every phase: Morning conference > Out on the story (take the slip, then a `run` set piece at assignment_place = interview + crop, T2 the morgue) > At the desk > The five o'clock deadline > The page goes. 8 goals.
- reporter tested: 7 of 7 games pass (all bot 1.00), shifts L1-L4 pass (must 6/6, 6/6, 8/8, 8/8). After that run the desk stream was changed to mix picture tickets with briefs (headline was 8-9 of 27 steps); re-run follows.
- reporter re-run after the last edit: 7 of 7 games pass, shifts L1-L4 pass (6/6, 6/6, 8/8, 8/8; headline x6, crop x2-4 per shift). Round 3 complete. New jobs not started (waiting for docs/wip/new_jobs_howto.md).

# NEW JOBS (lane C: city_clerk, software_developer, cinema_projectionist)
- Rooms checked: city_clerk works in `cityhall_records` (Permits & Records hall); software_developer in `office` (the only office floor: its desk is the dual-screen cubicle by the server, stations by position); cinema_projectionist in `cinema:screen1` (the live Orpheum hall; it has the projector, curtain, speakers, seats, exit).
- Data files written and passing tools/jobs_check.mjs + src/data/validate.mjs: src/story/newjobs/_city_clerk.js, _software_developer.js, _cinema_projectionist.js (about 11 KB each); three imports + three entries appended to the END of LIST in src/story/jobs_more.js.
- Hiring + clock-in by eval (?jobwip=1): all three listed with the real venue name, right room, onShift true, every station 1 or more fixtures.
- The developer's firm is "Slack Water Software" ("Tidepool" is already a clothing brand).
- city_clerk SPEC written (src/sim/jobgames/city_clerk.js, order 139, 33.7 KB): 8 games (counter, checkform, file, rush | records, minutes | clash, notice), all pass bot / idle / auto; shifts not yet run.
- software_developer SPEC written (src/sim/jobgames/software_developer.js, order 140, 28.6 KB): 7 games (bug, pipe, standup | review, bisect | launch, rootcause), all pass bot / idle / auto; shifts not yet run.
- cinema_projectionist SPEC written (src/sim/jobgames/cinema_projectionist.js, order 141, 29.6 KB): 7 games (thread, frame, house | changeover, splice | sync, week) + the premiere run set piece at tier 3; all games pass bot / idle / auto. Final run of all games + all shift levels for the three new jobs started.
- FINAL (after the last edit, official tool, each shift level in its own process): city_clerk 8/8 games, shifts L1-L4 pass (must 5/5, 7/7, 9/9, 9/9); software_developer 7/7 games, shifts pass (6/6, 7/7, 8/8, 8/8); cinema_projectionist 7/7 games, shifts pass (7/7, 7/7, 9/9, 9/9). All games bot 1.00. tools/jobs_check.mjs and src/data/validate.mjs pass. New jobs complete.

## Frames-audit fixes (lead note, docs/wip/frames_audit.md)

- `_librarian_base.js`: the result banner now sits in the timer strip (top 9 px), so it covers no game line in any of the 11 jobs (`o.by` is ignored).
- Single fixes: nurse dress (5 wide tray tiles, whole names); office_analyst inbox (subject wraps, 3 lines) and sheet (short header); museum_guide tour (plaque name above the frame, notes at the bottom); aquarist feed (two penguins named only); teacher parents (FIRST/THEN/LAST chips) and lesson (desks moved down); reporter headline (one counter line); city_clerk rush (full tool labels, "n WAITING") and notice (counter top right); cinema house ("LIGHTS"/"CURTAIN" in full) and week (shorter film titles).
- After: all 11 jobs `--noshift` ALL PASS; 15 games re-framed and looked at.

## Progression + surfaces QA

- Tool: `tools/jobs_surfaces.mjs` (scenarios board, apply, clockin, promo, paycard, classic, saveload, auto, beat). Findings and coverage: `docs/wip/surfaces_audit.md`.
- Fixed by me outside the job files: pay card (`src/ui/jobs.js` showResults: senior line at level 4, no classic "new:" names on a job-games shift; `src/ui/jobs.css`: right-hand value of a row never wraps); `_cinema_projectionist.js` Lottie's surname (Marlowe, not Vance).

## Round after the surfaces QA (fixes + tuning)

- H1-H10: see `docs/wip/surfaces_audit.md` "Round 2". H7 waits for one line in `src/sim/jobs.js:53`.
- Patience: x2.2 in librarian, aquarist, observatory_guide, city_clerk; museum_guide x2.4 (110 / 130 / 110); nurse x1.5 (180 / 165 / 135: lane B's later measure asked for "+20 %", the lead for x2.2).
- Every last phase of the 11 jobs has a filler ticket (`id: 'endf'`), so the HUD is not empty while the last minutes run out.
- Rebalance (lane B, docs/wip/realplay_findings.md): reporter telephone tickets take turns (picture, brief, fact check) and come more often, the last must is a picture: headline 4 of 15 games at L3 (was 8 to 10); software_developer every second bug ticket is a check or a review: bug 4 of 19 at L2 (was 11 of 23); city_clerk every third window customer asks for a folder: counter 7, file 7, checkform 6 of 25; observatory_guide has late-arrival tickets: 17 games at L2 (was 15) and its shift now passes the check tool.
- Closing lines: `withBye(SPEC, BYE)` in `_librarian_base.js`; every one of the 82 games has a good and a poor line from the cast (under 80 characters), written to the caption when the game is done. Seen in the browser for nurse chart, librarian returns, cinema thread.
- Checks: `--noshift` ALL PASS for the 11 jobs (after the closing lines); bot shifts ALL PASS: nurse L3, librarian L3, teacher L3, city_clerk L3, reporter L2 + L3, software_developer L2, observatory_guide L2.

## ROUND 2 (2026-12-10): the office building + five office jobs

- Building: MERIDIAN TWIN TOWERS (218 5th Ave, downtown, `lobby:7`). Every downtown tower already has a lobby and nothing else (G.lobbies.census: none skipped), so the tower keeps its lobby (directory, reception, security gates, lifts) and its lifts now go somewhere: `meridian_open` (9th floor, the open floor: five small firms share it) and `meridian_top` (21st floor, the corner offices).
- The five jobs (five firms, one floor): `accountant` (Pennywhistle & Daughters), `drafter` (Quoin & Lintel, architects), `claims_adjuster` (Osprey Mutual), `copywriter` (Loud & Clear), `trip_planner` (Far & Wide Travel).
- The move: tiers 1-2 work at YOUR CUBICLE on 9; tier 3 (levels 3-4) at YOUR OFFICE on 21 (name on the door, one thing you choose, kept in the save).

### Owner msg 290: each office job has its own office (this replaces the "one shared floor" plan above)

| job | firm | building (lobby, address, city x,y) | shared room (tiers 1-2) | room of your own (tier 3) | looks like |
|---|---|---|---|---|---|
| claims_adjuster | Osprey Mutual | Meridian Twin Towers, `lobby:7`, 218 5th Ave, (197,163) | `meridian_open` 9th floor | `meridian_top` 21st floor, third door on the left | rows of teal cubicles under department signs, glass meeting room; a corridor of named private offices, the boardroom |
| copywriter | Loud & Clear | Meridian Twin Towers, 14th floor | `meridian_ad` | `loud_own` the corner office | red studio: storyboards on the walls, client sofas, the pitch room behind glass |
| accountant | Penny & Co. | The Gablewright building, `lobby:27`, 421 Park St, (133,207), up the stairs | `penny_office` | `penny_own` the back office | green walls, shelves of ledgers, a row of filing cabinets |
| drafter | Quoin & Lintel | The Net Loft, `lobby:32`, 512 Dock St, (191,319), top of the stairs | `quoin_studio` | `quoin_own` the mezzanine room | brick loft, drawing boards, the model on a plinth |
| trip_planner | Far & Wide Travel | Copper Kettle Court, `lobby:29`, 423 Market St, (133,237), the shop door in the hall | `farwide_shop` | `farwide_own` the room upstairs | purple shop: wall maps, brochure racks, the counter |

- None of the four buildings is changed: each keeps its lobby; the lobby gets ONE more exit (`up` on its spec in `scenes/rooms/lobbies2.js`, built by one line in `scenes/rooms/lobbies.js`).
- `sim/meridian.js` (G.meridian): the table of firms, `workRoom(jobId, level)` (every job's `room` is a getter on it), the name plates, the thing you choose for your office (one, kept in the save), the Meridian lift menu.
- Rooms: `scenes/rooms/meridian.js` (9 rooms; `ownRoom()` builds the four small rooms of your own). Art: `art/venue/meridian_art.js` (`mer.mydesk`, glass fronts, signs, the thing, drawing board, model, wall map, storyboards, ledger shelf).
- Every room has the same six station kinds (`MER_STATIONS` in `story/newjobs/_accountant.js`), so one job data shape works in the shared room and in the room of your own.
- Checks (after the move to five offices): `jobs_check` + `validate` OK; every game by the bot ALL PASS (5 jobs x 7 games); bot shifts L1 + L3 ALL PASS for all five; `node tools/jobs_surfaces.mjs office` (street > lobby > stairs / lift > shared room > own room and back, apply, stations counted in all ten rooms, the chosen thing in the save): no findings; `promo accountant` L1 to L4: no findings, L1-L2 worked in `penny_office`, L3-L4 in `penny_own`.
- Shared lines edited: `scenes/rooms/lobbies.js` (the `exits:` line of `lobbyRoom`: one `.concat(L.up ...)`), `scenes/rooms/lobbies2.js` (an `up: {...}` on the specs of Meridian Twin Towers, The Gablewright Apartments, Copper Kettle Court, The Net Loft), `story/jobs_more.js` (5 imports + 5 LIST entries).
- Wanted from the lead: the five ids in READY (`sim/_jobgames_core.js`); a JOB_WEAR look for each (`sim/_jobstory_wear.js`).

## Phase 2 (2026-12-10)
- Office pace: the five filler tasks take 14 shift minutes (were 3), so fewer fit: bot shifts are 28 steps at L1 and 27 at L3 for all five (were 39-46), ALL PASS.
- Work looks (`sim/_jobstory_wear.js`): accountant, drafter, claims_adjuster, copywriter, trip_planner, clockmaker, bookbinder, park_ranger, weather_observer, piano_tuner, from existing pieces; each looked at on the player.
- Tutorial content for the eleven older jobs: `TEACH` / `FIRST` / `WELCOME` tables at the end of each SPEC file, applied by `withTeach()` in `_librarian_base.js`. `--strict` shows no missing content for all sixteen of my jobs.
- Characters: +9 shift lines for the eight older jobs (31-32 each), aquarist has a fourth person (Mrs. Pell); city_clerk, software_developer, cinema_projectionist: 5 beats, 31-32 lines, the cinema has a fourth person (Gracie, box office).
- Relevance, for the lead to decide (not rebuilt): aquarist `jar` (the keeper solves the octopus's puzzle box: it should be SETTING it), museum_guide `dig` (brushing the fossil is the child's activity; the guide would run the pit) and `level` (hanging a frame is the technician's work), teacher `twig` (finding the class pet is not teaching), office_analyst `meeting` (close to question answering, though on the firm's own slides).

## Phase 3 (2026-12-10)
- Teach cards checked against each game's own solver (`want()`) and buttons, all sixteen jobs: 29 cards corrected (a missing confirm button, a rule: e.g. nurse dress "the dressing slides: tap when it is over the sore", teacher register "Absent", aquarist feed "feed red scarf first").
- Relevance swaps: aquarist `jar` -> `enrich` (SET Inky's puzzle to last as long as the plan says); museum_guide `dig` -> `handling` (the handling table: match the child's find to its card), `level` -> `ropes` (the rope posts for the tour on their floor marks); teacher `twig` -> `board` (the word of the day on the board, letter by letter). Tickets, goals, tier texts, teach and closing lines follow.
- Office jobs after lane B's real play: fillers are 4 minutes again and three of four quiet moments are a real station game (the games take turns); stream tickets a little rarer; a FOURTH tier-1 game in each job (accountant `cheques`, drafter `dims`, claims_adjuster `intake`, copywriter `setline`, trip_planner `fare`). Bot shifts: 29-30 steps at L1 with 25-26 games (most frequent game 7-8), 28-29 at L3 with 24-26 games; ALL PASS.
