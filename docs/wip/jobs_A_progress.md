# Jobs overhaul, worker A (food and drink): progress

Files: `src/sim/jobgames/barista.js`, `line_cook.js`, `bartender.js`, shared base `src/sim/jobgames/_barista_base.js` (count-down game base, sweep, bigFace).

## barista (done)
- Games: T1 `order` (hear it, mark the cup rows), `pull` (hold the lever, needle in the gold band), `steam` (pitcher depth: stretch then roll, stop in the temp window), `pastry` (drag tongs: box an order / fill the case);
  T2 `art` (pour along the pattern before the milk runs out), `handoff` (cups with wrong names to owners, least patient first); T3 `dial` (grinder: test shots, find the notch), `sheet` (order sheet arithmetic: the responsibility game).
- Phases: Opening (dial T3, test shot, fill case) > First regulars (+ Mr. Lindgren's usual from memory) > The 8:15 (id `rush`) > Mid-morning lull (for-here latte art T2, pastry boxes) > Closing (box leftovers, backflush, order sheet T3). 9 goals.
- Tested: jobgames_check all 8 games bot 0.99-1.00, idle 0.00, auto .6; bot shifts L1, L3, L4 pass (must 4/4, 6/6, 6/6). L2 first run failed must 3/4 (closing too short); fixed (closing share .2, backflush ticket one step), L2 rerun: see final report.
- Looked at shots of all 8 games at 390 px.

## line_cook (done)
- Games: T1 `chop` (tap as the travelling knife crosses each mark), `fry` (hold basket down, lift on the gold color), `plate` (build the stack in ticket order, ring the bell; "NO X" mods), `dishes` (scrub; also the flat top skin);
  T2 `grill` (3-4 slots, flip window, never early), `ticket` (Lorraine's diner calls, pick the meaning); T3 `pass` (send / fix / refire: the responsibility game), `fire` (fire each dish so the table lands at the bell).
- Phases: Mise en place > Lunch rush (`rush`) > Afternoon lull (Mr. Quill's pie, dinner prep, dishes) > Dinner rush (`rush2`, T3 set piece "table of six" = fire then pass via `run`) > Closing (scrape top T2, last rack, staff meal). 9 goals.
- Tested: all 8 games bot 1.00, idle 0.00; shots looked at. Shifts: see final report.

## bartender (done)
- Games: T1 `pour` (right tap, hold, release at the line), `slide` (slingshot the glass to the right stool), `glasses` (inspect: shelf / rewash / toss);
  T2 `mix` (counted pours from the right bottles in order), `shake` (drag up and down to the frost band), `ear` (listen to a story, answer recall questions); T3 `judge` (last call: serve / water / cab per guest: the responsibility game), `special` (sweet / sour / strong to a vague ask, few sips).
- Phases: Setting up > Early doors > The nine o'clock set (`rush`) > Between sets (ear, "the color teal" T3) > Last call (judge T3 + one last round, last rack). 10 goals.
- Tested: all 8 games bot 1.00, idle 0.00; shots looked at (glass picture then doubled in size). Shifts: see final report.

## Final state (all three jobs complete)
- jobgames_check: every game of all three jobs bot >= .99, idle 0.00, auto .60. Bot shifts pass at L1-L4 for all three jobs, zero page errors
  (line_cook must 4/4, 6/6, 8/8, 8/8; barista 4/4, 4/4, 6/6, 6/6; bartender 4/4 at every level).
- Late changes: line_cook "table of six" is now a must ticket of the dinner rush (as a stream ticket it never got a rail slot); a tier 3 closing ticket "Fire the last table"; one-off tickets
  (Lindgren's usual, Quill's pie, ear, teal) retry every ~15 min instead of [999, 999]; more cocktails vs drafts at tier 2+ in the bartender.
- Not rerun after the last small edits: barista L2-L4 and bartender L1, L3, L4 after the "retry" timing change (barista L1 and bartender L2 were rerun and pass).
- Open / for the lead: `as: 'fire'` on a `run` step is recorded as `run` (h.s seems to drop `as`); a line cook shift is long (about 65 steps, ~60 games at tier 2+, bot needs ~8 min).

## ROUND 2 (gull_cook, florist, hair_stylist): all three complete
- gull_cook (order 140): T1 `brunoise` (long straight strokes on guide lines), `walkin` (remember Chef's list, tap tubs, older day first), `plate` (drag elements to match the sketch, wipe rim), `sardine` (lead the moving gull with the gold ring);
  T2 `fire` (set start minutes so start + cook = pass time), `season` (move 3 bars to targets with spoons that move several at once); T3 `check` (spot the faults vs the sketch), `board` (tap tickets in firing order by rules: the responsibility game).
  Phases: Mise en place (walk-in, dice, base T2, the 4:00 sardine) > First tables > A full book (board T3, the gold gull table) > Last tables > Close down.
- florist (order 141): T1 `condition` (tap leaves under the water line, drag snip to the mark), `cooler` (swap buckets, oldest in front), `wrap` (fold 3 corners, ribbon, loop the knot);
  T2 `arrange` (focal that says it + filler color rule + budget), `van` (pack pots: tall in back row, no lily on a wheel); T3 `centerpiece` (copy the sample from memory), `orders` (assign orders to two van runs: the responsibility game).
  Phases: The morning boxes > The shop opens > The ten o'clock van (wedding T3) > A quiet bench (Mr. Babbage) > Second van and close.
- hair_stylist (order 142): T1 `sweep` (push clumps to the door), `shampoo` (two taps to warm, rub rings to foam), `mirror` (find and hold the spot), `till` (add the board, key tens + ones, ring);
  T2 `consult` (fingers / photo / manner vs words), `cut` (guard, then one pass along the guide); T3 `color` (parts from 3 tubes to match the swatch), `bench` (who sits in whose chair: the responsibility game).
  Phases: Opening the shop > Morning regulars > The lunch hour (bench T3, Kit: consult + cut + reveal T2) > Mr. Sethi's hour > Closing.
- Tested after the last edit: all 23 games bot 1.00 / idle 0.00 / auto .60; shifts L1-L4 pass for all three (new shift clock, 21-26 steps). Shots of all 23 games looked at.
- Round 1 after the engine change: patience raised on every customer ticket (barista +70, line_cook +75, bartender +60); L3 shifts of all three rerun and pass (must 6/6, 8/8, 4/4).
- Open: round-1 ticket chains have 3 game steps (barista order+pull+steam, line_cook ticket+cook+plate); under the new clock few are finished per shift. They pass, but should be cut to 2 games.
- CORRECTION: hair_stylist shift L4 FAILS in the tool (reproduced 3 times): the first game (sweep) never ends within the bot's 120 s, 1 step, must 0/2. The same game at L4 alone passes (4 runs). A screenshot of a L4 shift started at 10:00
  shows the "You got woozy ... Bayside Clinic" collapse dialog, so the suspected cause is the needs collapse opening a modal that freezes the game (harness / engine side), not verified further. L1-L3 pass.

## ROUND 3 (retail_associate, hotel_bell) + follow-ups: complete
- hair_stylist L4 reconfirmed after the tool fix: passes (25 steps, must 7/7).
- Round-1 chains cut to two games: barista drink = order + (steam for milk drinks, else pull); handoff is its own tier-2 ticket; for-here = steam + art. line_cook T2+ = ticket + cook, plate plain; T1 = (chop or fry) + plate;
  plating is its own tier-2 ticket "Dot has plates waiting". gull_cook: one table at a time, longer gaps. L3 reruns pass: barista 6/6, line_cook 8/8, gull_cook 9/9 (fire x6, plate x5).
- retail_associate (order 143), 7 games: T1 `fold` (drag fold handles in the garment's own order), `rail` (turn hangers, drag into size order, pick the missing size), `till` (return: find the receipt line, count the refund out);
  T2 `fitting` (count hangers in and out, how many still inside), `suit` (one piece fits three things they said); T3 `tags` (percent off in your head), `window` (theme + budget + a hat for Lord Byron: the responsibility game).
  Phases: Opening the floor > The noon walkers (wave on lap three) > The sale afternoon (tags T3) > A quiet hour (window T3) > Closing. Shifts L1-L4 pass (5/5, 5/5, 7/7, 7/7).
- hotel_bell (order 144), 8 games: T1 `cart` (stack heavy under light, balance two sides), `keys` (lookalike room numbers), `bell` (710: fetch two, answer the third);
  T2 `checkin` (what you notice vs what they say), `where` (real city places), `lost` (booking under another name); T3 `evening` (dinner + show + ride with times that join up), `board` (suite and walk on a full night: the responsibility game).
  Phases: Before check-in > Check-in time > The evening rush (lost T2, board T3) > The brass bell > Night handover. Shifts L1-L4 pass (4/4, 5/5, 7/7, 7/7).
- Bug found by the L4 shift and fixed: `lost` could drop the right booking from the list (scored 0.00); fixed, rerun 3 times + L2 and L4 shifts.
- Not rerun after the `lost` fix: hotel_bell L1 and L3 shifts (L1 has no `lost`).

## NEW JOBS (fishmonger, conservatory_gardener, arena_usher): complete
- No vet / animal clinic room exists in the game, so the third job is arena_usher (room `arena`, the concourse). Data files: src/story/newjobs/_<id>.js (10.6 / 11.0 / 10.8 KB); three entries appended to LIST in src/story/jobs_more.js.
- fishmonger (order 150, room `fishmarket`, 05-12): T1 `slab` (species columns, today in front), `weigh` (subset of pieces to the exact grams), `call` (repeat Nell's order); T2 `fillet` (directional strokes in order), `queue` (three at the counter, serve the most urgent);
  T3 `auction` (falling clock: bid at or under kilos x board price), `stock` (crates per species from the forecast: the responsibility game). Cast: Nell Brannock, Ione, Oskar, Mr. Fry. Shifts L1-L4 pass (5/5, 6/6, 8/8, 8/8).
- conservatory_gardener (order 151, room `conservatory`, 13-20): T1 `valves` (toggle a pipe tree, main last), `prune` (cut above the highest outward bud), `clock` (pin misting hours on a dial); T2 `repot` (pot one size up), `pest` (hand lens, spare the ladybirds);
  T3 `bloom` (tap lit telephones before they reach the cereus), `bed` (plan a 3 x 4 bed by height, no twins, favorite twice: the responsibility game). Cast: Miss Marsh, Bram, Mrs. Quince, Wendell (existing). Shifts L1-L4 pass (5/5, 7/7, 9/9, 9/9).
- arena_usher (order 152, room `arena`, 17-22): T1 `count` (one click per person), `seat` (section on the map, then row and seat; ticket sometimes upside down), `lost` (find the grown-up by hat and number); T2 `aisle` (rope up only on the whistle), `spill` (draw one route through every spill);
  T3 `exit` (route four sections to three stairs: the set piece), `post` (match ushers to posts by skill: the responsibility game). Cast: Mr. Vance, Lupe, Mrs. Abernathy, Dmitri. Shifts L1-L4 pass (4/4, 5/5, 7/7, 7/7).
- Checks after the last edit: jobs_check OK, validate OK, all 21 games bot 1.00 / idle 0.00 (auction idle 0.30) / auto .60, hiring + clock-in by eval for all three (real venue name, right room, every station >= 1).
- Bugs found and fixed on the way: prune could have no outward bud (crashed want()); exit scored 1.00 untouched (now all sections start on one stair).
- Shifts were not rerun after the last layout-only edits to fishmonger `stock` and arena_usher `post` (games were).
- hotel_bell venue names checked against game data: all exist (Bayside Clinic, Maple Bay Public Library, Museum of Maple Bay, Maple Bay Aquarium, Maple Bay Symphony Hall, Maple Bay Observatory, Toy Galaxy, Noodle Lantern, Fishing Pier, Maple Bay Galleria, Otis & Sons Barbershop, The Weathervane); short forms kept, nothing changed.
