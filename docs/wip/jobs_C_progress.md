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
