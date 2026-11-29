# Frames audit: the middle and the end of every station game (worker A)

Tool: `node tools/jobgames_frames.mjs <jobId>` (source tree, `?jobwip=1`, 390 x 844). The bot plays each game at human speed; frames are kept every ~300 ms.
Saved per game: `out/shots/jgf_<job>_<game>_1.png` (about 35 %), `_2.png` (about 70 %), `_3.png` (last state before the result), `_4.png` (after a deliberately wrong input).
Contact sheets: `out/shots/jgf_<job>_sheet<k>.png` (4 games per sheet, columns 35 % / 70 % / last / wrong).
Limits of the tool: the "wrong" frame is one generic wrong input (a tap 90 px beside the right spot, a drag dropped off target, the next bin, or a hold never released), so it does not
always land on something that the game treats as an error; a frame whose state did not change is not a defect. The result veil (stars) is the kit's and looks the same everywhere.

## Uniforms

How it works today (read, not changed):
- `src/sim/jobs.js` line 41-42: every `NEW_JOBS` row (which includes the ten jobs of `story/jobs_more.js`) is registered with `uniform: null, wear: JOB_WEAR[row.id] || null`. So the `uniform:` string in a
  new job's data row is IGNORED. At clock-in (line 122) the game calls `G.wardrobe.wearTemp(job.wear !== undefined ? job.wear : job.uniform)`.
- `JOB_WEAR` and the looks live in `src/sim/_jobstory_wear.js`: `UNI` (look objects made of clothes-system pieces, merged into the wardrobe's `LOOKS`) and `JOB_WEAR` (jobId -> look key).
- None of the ten new jobs has a `JOB_WEAR` entry, so `wear` is `null` and the player works in their own clothes. The ids `fishmonger`, `gardener`, `usher`, `postal`, `lifeguard`, `keeper`, `blacks` resolve to nothing.

To give all ten a work look from EXISTING pieces (every shape id below is already used by a look in `wardrobe.js`, `clothing_outfits.js` or `_jobstory_wear.js`; nothing new is drawn),
add these rows to `UNI` in `src/sim/_jobstory_wear.js` (W, INK, NAVY, GREY, GOLD are that file's constants):
```js
  job_fishmonger: { bag: null, top: 'job_apron', topColor: W, topColor2: '#3b5a9a', bottom: 'cargo', bottomColor: '#4a4a58', shoes: '#f2c230', shoeType: 'rainboot', gloves: '#4f7df0', hat: 'beanie', hatColor: NAVY, scarf: null },
  job_conservatory_gardener: { bag: null, top: 'job_apron', topColor: '#5a7a4a', topColor2: '#3f5a34', bottom: 'cargo', bottomColor: '#7a5238', shoes: '#6a4428', shoeType: 'boot', gloves: '#c8a070', hat: null, scarf: null },
  job_arena_usher: { bag: null, top: 'polo', topColor: INK, outer: 'blazer', outerColor: '#2b2d42', neck: 'lanyard', neckColor: GOLD, bottom: 'slacks', bottomColor: INK, shoes: '#2f2c3a', shoeType: 'oxford', hat: null, scarf: null },
  job_postal_clerk: { bag: null, top: 'shirt', topColor: '#9fb8d8', neck: 'tie', neckColor: NAVY, bottom: 'slacks', bottomColor: NAVY, shoes: '#2f2c3a', shoeType: 'oxford', hat: null, scarf: null },
  job_lifeguard: { bag: null, top: 'tee', topColor: '#d8342e', neck: 'job_whistle', neckColor: '#d5dbe0', bottom: 'shorts', bottomColor: '#d8342e', shoes: W, shoeType: 'sneaker', hat: 'visor', hatColor: W, scarf: null },
  job_stagehand: { bag: null, top: 'tee', topColor: INK, neck: 'neckphones', neckColor: INK, bottom: 'cargo', bottomColor: INK, shoes: '#2f2c3a', shoeType: 'boot', gloves: '#4a4a58', hat: null, scarf: null },
  job_lighthouse_keeper: { bag: null, top: 'sweater', topColor: '#e8e2d4', outer: 'fieldjacket', outerColor: '#f2c230', bottom: 'cargo', bottomColor: NAVY, shoes: '#33303f', shoeType: 'rainboot', hat: 'beanie', hatColor: NAVY, scarf: null },
  job_city_clerk: { bag: null, top: 'cardigan', topColor: '#6a7a8a', innerColor: W, neck: 'lanyard', neckColor: NAVY, bottom: 'slacks', bottomColor: '#4a4a58', shoes: '#2f2c3a', shoeType: 'loafer', hat: null, scarf: null },
  job_software_developer: { top: 'hoodie', topColor: '#4a4a58', neck: 'neckphones', neckColor: INK },
  job_cinema_projectionist: { bag: null, top: 'shirt', topColor: W, outer: 'blazer', outerColor: '#7a2e3a', neck: 'bowtie', neckColor: INK, bottom: 'slacks', bottomColor: INK, shoes: '#2f2c3a', shoeType: 'oxford', hat: null, scarf: null },
```
and these entries to `JOB_WEAR` in the same file:
```js
  fishmonger: 'job_fishmonger', conservatory_gardener: 'job_conservatory_gardener', arena_usher: 'job_arena_usher', postal_clerk: 'job_postal_clerk', lifeguard: 'job_lifeguard',
  stagehand: 'job_stagehand', lighthouse_keeper: 'job_lighthouse_keeper', city_clerk: 'job_city_clerk', software_developer: 'job_software_developer', cinema_projectionist: 'job_cinema_projectionist',
```
Not tested: none of these rows was run (the file is the lead's). Check each look once in the clean build; the software developer row is a light one on purpose (own clothes plus hoodie and headphones, like the radio DJ).

## Findings for other lanes' files
(game, frame file, what is wrong, suggested fix)
Sheets looked at: all 35 jobs (2 sheets each, 70 sheets). Jobs with nothing to report: courier (only the two notes below), librarian, gate_agent, dock_worker, fitness_trainer, lifeguard, postal_clerk (one question), grocery_clerk.

One pattern covers most of lane C's and several of lane B's findings: the green / red RESULT BANNER is drawn at a fixed place near the top (or bottom) of the stage and lands on the line the player most wants to
read at that moment (the title, the question bubble, the header of the card). Suggested fix once, in the shared helper of those lanes: draw the banner in a free strip (reserve 9 px for it), or put the text in `E.cap()`.

### courier (lane B)
- `sort`: jgf_courier_sort_1.png. The drop list clips its second line ("OLD TOWN BOOK", "MERIDIAN TOWE", "LANTERN ROW 1"). Fix: narrower names, or wrap to the bag column.
- `assign`: jgf_courier_assign_2.png. Placed job chips clip their text ("ORPHEUM STA", "HILLCREST F", "MERIDIAN TO", "HARBOR BAKE"). Fix: two short lines, or abbreviations made on purpose.

### baggage_handler (lane B)
- `trace`: jgf_baggage_handler_trace_1.png. The two instruction lines at the bottom ("TAP THE FIRST LINE THAT IS WRONG" / "EVERYTHING AFTER IT FOLLOWS THE MISTAKE") sit on top of each other. Fix: 7 px between them or drop the second into `E.cap`.
- `belt`: jgf_baggage_handler_belt_2.png and _3. Mid-game frames show an empty belt and no gold frame for long stretches: check that there is always a bag on screen within a second.

### station_agent (lane B)
- `replat`: jgf_station_agent_replat_1.png and _4. Train blocks clip their names ("AIRPO", "HIL", "LAK", "CED") and in the clash state two labels run into each other ("LAK NORTH"). Fix: 3-letter codes on purpose plus a legend, or wider blocks.

### firefighter (lane B)
- `kit`: jgf_firefighter_kit_1.png. The tile label "EXTINGUISH" is cut (EXTINGUISHER). Fix: "EXTINGUISHER" on two lines or "FIRE EXT."
- `log`: jgf_firefighter_log_1.png. Long entries are cut at the right edge ("1. THE BELL: A CANDLE AND A CURTAIN, LA"). And jgf_firefighter_log_3.png shows "ENTRY 8 OF 7" at the end. Fix: wrap to two lines / shorter entries; clamp the counter.

### stagehand (lane B)
- `call`: jgf_stagehand_call_1.png to _3. With the bot playing by `want()` at human speed (about 3 inputs a second) the caption already says "LX 13 never went": a cue is missed although the right input was given as soon as it was asked for. The window looks too short for a thumb. Fix: widen the GO window or slow the cue line at tier level.
- `strike`: jgf_stagehand_strike_1.png. "TIMPANI" touches the tile edge. Minor.

### lighthouse_keeper (lane B)
- `wind`: jgf_lighthouse_keeper_wind_3.png. The same human-speed bot lets go on 39, not 40 ("39. People skip thirty-one."). If the counter is hidden after 13 and the release must be exact, check that the release is judged with a tolerance of one tick, or that `want()` asks for the release one tick early.

### radio_dj (lane B)
- `pull`: jgf_radio_dj_pull_1.png. Record sleeves in the crate clip both lines ("MISS OPA / GULL POI", "L. MARRO / THE LAST", "DOCKSIDE / A CELLO"). Fix: artist only on the sleeve, title in `E.cap` when tapped.
- `post`: jgf_radio_dj_post_1.png. The line to read runs off the right edge ("HATTIE SAYS HELLO. SHE DID NOT. HERE IS A R"). Fix: wrap to two lines (30 characters a row).

### postal_clerk (lane B): a question, not a defect
- `drawer`: jgf_postal_clerk_drawer_1.png. "DUE $2.40" is printed under "IN THE DRAWER $2.40" while the choice is still open. If DUE is the answer to the sum, it gives the game away; if it is meant, ignore this.

### nurse (lane C)
- `dress`: jgf_nurse_dress_1.png. The tray labels are cut to four letters ("TWEE", "PLAS", "GAUZ", "GLOV", "LOLL"). Fix: icons only with the name of the tapped one in `E.cap`, or two rows of wider tiles.
- `chart`: jgf_nurse_chart_3.png. The banner ("GOOD CATCH") covers the "THE CHART / YOUR NOTES" headers. `meds`: jgf_nurse_meds_2.png: the banner covers the medicine names. `handover`: jgf_nurse_handover_2.png: the banner covers row B7.

### office_analyst (lane C)
- `inbox`: jgf_office_analyst_inbox_1.png to _3. The big subject line is cut by the card edge ("A BUSINESS PROPOS", "THOUGHTS FOR NEXT", "LUNCH SOMETIME NEXT"). Fix: scale 1 text wrapped, or 2 lines of 14 characters at scale 2.
- `sheet`: jgf_office_analyst_sheet_1.png. The sheet title runs into the first column header ("FERRY TICKETSJAN"). Fix: title on its own line.
- `chart`: jgf_office_analyst_chart_3.png. The banner ("A CLEAN CHART") lies across the table and the bars.

### museum_guide (lane C)
- `tour`: jgf_museum_guide_tour_1.png to _4. Plaque names are hidden behind the group ("THE VISIT..."), under the banner ("DIG F...") and under the red message ("YOU WALKED RIGHT PAST CANNERY PHOTOS" on top of "CANNERY PHOTOS"). Fix: plaque name above the frame, messages in `E.cap`.
- `dig`: jgf_museum_guide_dig_1.png. The banner covers "WHAT IS IT?". `directions`: jgf_museum_guide_directions_3.png: the banner covers the question bubble.

### aquarist (lane C)
- `feed`: jgf_aquarist_feed_1.png to _4. Penguin names print over each other when the birds stand close ("WADDLEMER", "PIPADMIRAL") and over the "... GULPS IT DOWN" line. Fix: name only the one under the finger / the thief, or stagger the labels.
- `water`: jgf_aquarist_water_2.png: the banner covers the tank name and the test name. `health`: jgf_aquarist_health_3.png: the banner covers the heading.

### observatory_guide (lane C)
- `focus`: jgf_observatory_guide_focus_3.png. The banner covers the object's name. `estimate`: jgf_observatory_guide_estimate_3.png: the banner covers "THE LOG". `hop`: jgf_observatory_guide_hop_2.png: the banner covers "DRAG TO PAN".

### teacher (lane C)
- `parents`: jgf_teacher_parents_1.png to _3. The three chosen chips clip ("THREE WO", "KIND, AN", "TEN MINU") and the banner covers the record header. Fix: number chips 1 2 3 and mark the rows (it already numbers the rows).
- `carpet`: jgf_teacher_carpet_3.png. The banner covers the child's sentence ("WE GOT A D..."), which is the thing being judged.
- `lesson`: jgf_teacher_lesson_3.png. '"WHO CAN SHOW ME?"' is printed on the back row of desks.

### reporter (lane C)
- `headline`: jgf_reporter_headline_2.png. The headline runs under the letter counter ("... OF THE LIGHT" under "32/32"). Fix: counter on the line above the field.
- `crop`: jgf_reporter_crop_1.png. The banner covers Lev's verdict line. `interview`: jgf_reporter_interview_3.png: covers the speaker's name. `facts`: jgf_reporter_facts_1.png: covers "YOUR DRAFT".

### city_clerk (lane C)
- `rush`: jgf_city_clerk_rush_1.png. Tool labels are cut ("RECEI"); the banner covers "IN THE QUEUE". `notice`: jgf_city_clerk_notice_1.png and _4: the tray labels run into the "N OF 5 UP" counter ("DOG" / "TREE").
- `checkform`, `records`, `clash`, `minutes`: jgf_city_clerk_checkform_1.png, _records_1.png, _clash_1.png, _minutes_3.png: the banner covers the form title / the clue bubble / the street and date / the motion.

### software_developer (lane C)
- `bisect`, `standup`, `launch`, `bug`: jgf_software_developer_bisect_3.png, _standup_3.png, _launch_3.png, _bug_3.png: the banner covers the bug report line / "STAND-UP: YOUR TURN" / the "TOO MANY ERRORS" label / "TESTS".

### cinema_projectionist (lane C)
- `house`: jgf_cinema_projectionist_house_1.png. The two slider labels are cut ("LIGH", "CURT"). Fix: "LIGHTS" / "CURTAIN" above the sliders, or L and C.
- `week`: jgf_cinema_projectionist_week_1.png. A film title is cut ("FOG ON DOCK STR").
- `changeover`, `splice`: jgf_cinema_projectionist_changeover_3.png, _splice_3.png: the banner covers "PROJECTOR 2" / "THE BENCH".

## Fixed in worker A's own files (after looking at the sheets)
- barista `dial`: the test log printed over the portafilter; now one "LAST n: s" line under the grinder.
- line_cook `fry`: the lifted basket covered the batch name; it now rests lower.
- bartender `special`: the taste words ran off the right edge; now under each row.
- gull_cook `check`: the labels of found faults piled on top of each other and hid the plate; now rings only, the reason goes to the caption.
- florist `van`: tall plants stuck out of the slots and the dock over the rule line; plants are shorter and sit lower. `wrap`: ribbon names had 5 letters ("PURPL"); now 6.
- hair_stylist: nothing needed.
- retail_associate `fitting`: the instruction lines ran over the customer's face; moved.
- hotel_bell `evening`: each option's second line was under the next button; taller buttons.
- fishmonger `auction`: the result line sat under the timer and the clock hand crossed the price; result moved between clock and button, the hand is now a rim marker. `queue`: "MACKEREL" touched the button edge.
- conservatory_gardener `repot`: "ONE SIZE UP" lay across the potted plants; replaced by "POT = ROOT + 1" at the top left.
- arena_usher `aisle`: "HELD" sat on the waiting crowd; moved to the side as "ROPE UP / ROPE DOWN".
- grocery_clerk (the lead's): looked at, nothing found.
- After the fixes: all games of the ten edited jobs rerun with jobgames_check (150 bot runs, ALL PASS), and the fixed games re-framed and looked at once more. The fishmonger auction result now goes to the caption line.
- Not rerun after these layout edits: the bot shifts.

## Uniforms: done (2026-11-29)
The ten `UNI` rows and `JOB_WEAR` entries above are now in `src/sim/_jobstory_wear.js`, unchanged. Each was looked at on the player at phone size, front and back, on shift with `?jobwip=1`:
fishmonger (white apron, navy beanie, yellow boots), gardener (green apron, brown trousers), usher (dark blazer, gold lanyard), postal clerk (pale blue shirt, navy tie), lifeguard (red tee and shorts, white visor, whistle),
stagehand (all black, headphones), lighthouse keeper (yellow jacket, navy beanie), city clerk (gray cardigan, lanyard), software developer (hoodie, headphones, own trousers), projectionist (maroon blazer, bow tie). No piece needed changing.
`G.wardrobe.restore()` (called by the shift end in sim/jobs.js line 161) puts the player's own look back: only the spec version counter differs. The unused `uniform:` strings in the data rows are harmless
(jobs.js sets `uniform: null` for these rows). `node tools/jobs_check.mjs` and `node src/data/validate.mjs` pass.
Not checked: a full played shift ending by the clock (only restore() itself), and the looks on other body types / genders than the test player's.

## Level 4 frames: worker A's 11 jobs + grocery_clerk
All 24 sheets looked at (`node tools/jobgames_frames.mjs <job> --level 4`; the jgf_ files of these 12 jobs are now the level 4 ones). Fixed:
- barista `sheet`: with two notes the fourth line sat on the note's border and "SUKI HAS A DEADLINE" was cut; tighter lines, shorter note.
- bartender `slide`: "PULL BACK TO" ran into the timer bar; now a short "< PULL" beside the notches.
- gull_cook `board`: the order badge covered the word TABLE; the label itself now reads "FIRE 1", "FIRE 2".
- florist `van` (6 pots): TALL / LILY printed over the plants; one-letter tags plus a legend. `cooler` (6 buckets): "5 DAYS" touched the bucket edges; "5 D" plus a legend.
- hotel_bell `lost` (6 bookings): the sixth row was under the timer bar; closer rows.
- conservatory_gardener `clock`: the result word sat on the timer bar; moved above the button, the right hours go to the caption.
- arena_usher `post`: the posted usher's name was green on green; now ink on white.
- grocery_clerk `order` (the lead's, a content bug, not layout): the same item could appear twice in the list ("BREAD" and "BREAD" with different numbers) because the sample pool listed bread twice; pool de-duplicated.
Nothing found at level 4 in line_cook, hair_stylist, retail_associate, fishmonger.
After the fixes: all games of the eight edited jobs rerun with jobgames_check (122 bot runs, ALL PASS); the fixed games re-framed at level 4 and looked at. Bot shifts not rerun.
Seen and left: gull_cook `check` at level 4 can put its four faults close together so the rings overlap; bartender `pour` shows "HOLD HERE" across the empty glass.

## The result veil (the kit's: src/ui/minigame.js end(), not edited)
Framed with `--result` on ten games (barista pull, line_cook plate, bartender glasses, gull_cook season, florist arrange, hair_stylist consult, retail window, hotel board, grocery change, dock_worker crane): frames at about 80 / 320 / 550 / 790 ms after the game ends.
What it is: a dark veil over the stage with three stars (28 px, popping one after another over about 0.5 s) and one verdict word ("Perfect!" and so on), held for 800 ms in job games, then the whole sheet closes.
- Nothing is cut: stars and verdict fit at 390 px in every frame, for the 110 and the 160 high stage.
- Too fast: the hold measured 744 to 854 ms. The third star finishes popping at about 540 ms, so the complete result is on screen for about a quarter of a second. One game of the ten (grocery_clerk `change`) was gone after 386 ms and I got
  only two frames of it; I did not find out why (worth a look: possibly the game sets `done` a few hundred ms before the kit notices).
- The pay-off LINE is lost: every job game writes its cast line to the caption under the stage at the same moment ("Marlow: Nice pour. Do not let it go to your wrist."). Those are 40 to 110 characters and get the same 0.8 s. Nobody can read them.
- The veil hides the answer: stars and verdict sit in the middle of the stage, exactly over the final state (the built plate, the dial, the board with what was right marked in green). Games that show the correct answer at the end show it under the veil.
What I would change in minigame.js:
1. Hold longer and let a tap dismiss: `def.resultMs || 950` -> about 1500 ms, plus 25 ms per caption character up to about 3 s, and close at once on any tap of the sheet. A fast player loses nothing; a reader gets the line.
2. Do not dim the stage for job games: put the stars and the verdict in a strip at the top of the stage (or in the header row next to the title) with only a light band behind them, so the final picture stays readable.
3. Move the caption line into the result: show `cap.textContent` under the verdict in the veil (or keep the caption fully lit and above the veil), since it is the pay-off.
4. Keep the star pop but start the hold timer when the last star has landed (about 540 ms in), not when the first one starts.

## The result moment for job games: BUILT (src/ui/minigame.js, `jobResult`, only when `def.jobGame` is set)
- No veil. The stars (22 px) and the verdict replace the hint line above the stage (the hint keeps its height, so nothing jumps); the stage and the caption under it stay fully lit.
- Hold = last star landed (0 to 540 ms) + 1500 ms + 25 ms per caption character, the reading part capped at 3000 ms; never less than `def.resultMs`. Measured on ten games: 1.6 s with no caption, 2.8 to 3.6 s with one.
- Any tap on the sheet, or Space / Enter / Esc, closes it at once after the first 250 ms.
- Tests keep the old short path (`def.resultMs || 950`): when `MG.cur.fast` is set, and in any automated browser (`navigator.webdriver`) unless `window.__mgRealResult` is true. `tools/jobgames_frames.mjs --result` sets that flag
  to see the real thing. So jobgames_check and jobplay_real time exactly as before. Say if the webdriver rule is unwanted: without it every bot-played game costs 1 to 2.5 s more.
- Other mini-games: the old veil code path, unchanged (the two lines only got a shared `verdict` / `out`).
- The grocery_clerk `change` "386 ms" was my tool's measuring error, not the game: that game ends on the very frame of the last tap, and the tool was asleep for 330 ms after its own tap. Nothing to fix in grocery_clerk.
- Seen in the frames, for the lanes: some games leave an INSTRUCTION in the caption at the end (teacher `parents`, nurse `chart`), which now stays up for 3 s as if it were the pay-off. A closing line there would use the new moment.
- The two leftovers: gull_cook `check` faults are now at least 19 px apart; bartender `pour` says "HOLD TO POUR" on the bar front instead of across the glass.

## Closing the result moment (last round)
- Tested in the page with `window.__mgRealResult = true`: a NON-job custom game still gets the old veil (stars in the veil, hint untouched) and closes after 951 ms; a tap on it does nothing, as before.
  A job game: no veil, stars + verdict in the strip, caption kept; a tap at 100 ms does not close it, a tap at 400 ms closes it at once (406 ms); Space the same (ignored at 100 ms, closes at 420 ms); untouched it held 3042 ms with a 40-character caption.
- Space / Enter / Esc during the result are now swallowed (also inside the first 250 ms), so they cannot reach the world behind the sheet.
- The strip clips the first star's pop (`overflow: hidden`).
- Closing lines in worker A's 11 jobs: every game already closed on a cast line when it was finished; the gap was a game that RUNS OUT OF TIME (the last instruction or error stayed up). `_barista_base.js` now closes such a
  game with the job's own line (`g.late`, one per job, in the boss's voice) unless the game set a line itself. Also added: gardener `prune` (two lines for a less than perfect prune) and usher `count` (no click at all).
  Checked by running all 83 games untouched and reading the caption at the end: every one ends on a line, the longest 78 characters; four older lines over 80 were shortened.
- Reruns after all of this: jobgames_check --noshift on all 11 jobs (ALL PASS), L3 shifts of barista (6/6), florist (8/8), fishmonger (8/8), arena_usher (7/7).
