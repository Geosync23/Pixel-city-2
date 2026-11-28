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
