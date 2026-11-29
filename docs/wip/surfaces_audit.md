# Jobs: progression + surfaces audit (worker C)

Tool: `node tools/jobs_surfaces.mjs <scenario> [job] [level]` (390 x 844, `?jobwip=1`, real clicks; shots in `out/shots/surf_*.png`; findings print as lines starting with `!!`).
Scenarios: `board`, `apply`, `clockin`, `promo`, `paycard`, `classic`, `saveload`, `auto`, `beat`. The bot plays station games by `want()` as `tools/jobgames_check.mjs` does, and auto-finishes the old pink play ticket.

## What was covered (pictures looked at)

| # | surface | how | result |
|---|---|---|---|
| 1 | Phone Jobs app, Board tab | 35 cards, scrolls (8319 px in a 702 px body); one shot per new job | all ten new jobs are there with venue, pay, days, hours, blurb, hours note, "Needs"; nothing cut |
| 1 | Computer job board | 35 cards, scrolls; one shot per new job | all ten there; TWO cards push the pay off the card (finding H1) |
| 1 | Apply (all ten new jobs) | `G.jobs.apply` after raising skills; offer banner + Messages thread shot | hired every time; offer text arrives from the boss, no unfilled token; first-day text arrives at the first clock-in |
| 2 | Clock-in card | grocery_clerk L1, barista L2, station_agent L3, librarian L4, city_clerk L2, lifeguard L1 | title, venue, hours, pay, "Tier n of 3: name", the five phase names, two goals with their bonus; fits the screen |
| 2 | Phone "What the job is" + classic switch | same six | three tiers, the open ones ticked, the current one marked, locked ones dimmed with "(later, with a promotion)"; the switch button is there |
| 3 | Promotion ladder L1 > L2 > L3 > L4 | grocery_clerk, barista (lane A), lifeguard (lane B, new job), librarian (lane C); real bot-played shifts, promotion earned at the real shift end | see "Promotion" below |
| 4 | Pay card | every shift end of the ladders + one extra (grocery L1); also at 360 x 640 | rows add up every time; the card scrolls on the small screen and Clock out is reachable |
| 5 | Classic switch | grocery_clerk: phone button on, a classic shift (8 steps), button off, `'*'` on, save, reload through the title's Continue, `'*'` off | all as it should be: no phases and no station game in the classic shift, no job-games card in its summary, the new shift is back after switching back, `'*'` survives save + Continue |
| 6 | Save + load | barista L2: save with a station game open, reload, Start > Continue; `G.save(); G.load()` in place with a game open; save at the pay card, reload | nothing stuck: not on shift, `G.clockHold` 0, `G.modal` 0, no HUD, no game sheet; the interrupted shift is paid for the time worked ($28, reason `load`); the pay card's money is kept |
| 7 | Auto-work | nurse L2: clock-in card > "Skip to the end" | runs to the end, pay card says "100% auto-worked", no goal pays, no game sheet appeared, clean after Clock out |
| 8 | Beat 1 of the ten new arcs | `debugStart(job, 1, { story: true })` at each job's start hour; every bubble shot and measured | all ten play: 6 or 7 bubbles, the cast's people speak with a face, the choice shows two options and works, no text cut, then the clock-in card |

## Promotion (the owner's main ask)

How: `node tools/jobs_surfaces.mjs promo <job>`. A level 1 worker is clocked in through the story (clock-in card, "Work the shift"), the bot plays the whole shift (every station game by its `want()`), the promotion points are set to the level's need during the shift, and the promotion then comes from the game's own shift end. After the pay card the phone's My Job page is shot, the clock goes to the next morning and the next level's shift starts. Shots per level: `surf_promo_<job>_L<n>_{card,hud,pay,phone_after}.png` (+ `_pay_small` at L1). All looked at as montages.

| job (lane) | L1 > L2 | L2 > L3 | L3 > L4 | L4 shift |
|---|---|---|---|---|
| grocery_clerk | Cashier $14; box names tier "Cashier" + what it does; L2 shift played scan, bag, change | Department Lead $17; L3 shift played order (refund not drawn that day) | Store Manager $22; senior line | card "Tier 3 of 3: Department Lead", tier 3 games, no tease |
| barista (A) | Barista $15; tier "Bar"; L2 played art (handoff not drawn) | Head Barista $18; tier "Shift lead"; L3 played dial, sheet | Cafe Manager $23; senior line | "Tier 3 of 3: Shift lead", no tease |
| lifeguard (B, new job) | Lifeguard $17; L2 played ropes (ring not drawn) | Senior Lifeguard $21; L3 played rota, swimtest | Head Guard $27 | "Tier 3 of 3: Senior Lifeguard", no tease |
| librarian (C) | Library Assistant $16; L2 played lookup, mend | Librarian $20; L3 played story, order | Head Librarian $26; senior line | "Tier 3 of 3: Librarian", no tease |

Checked at every step, all true: the clock-in card says "Tier n of 3: <name>" with the new title and the new hourly pay; the pay card's title is "Promoted!", its gold box says "You are now <title>!", the new pay, the bonus, and "New responsibilities (<tier>): <what the tier does>."; no game of a higher tier is ever played; the phone's tier list moves its tick and its marker; exactly ONE tease toast in a tier 1 and a tier 2 shift, it is about the next tier, and none at tier 3 or level 4; the boss's promotion text arrives; "Promotion to <next>: 0 / <need>" bar is there.

FIXED by me in the pay card (`src/ui/jobs.js` `showResults`, `src/ui/jobs.css`), all three seen in the pictures after the fix:
- **Promotion to level 4 said nothing about the level** (only title, pay, bonus; `promoted.tier` is empty above level 3). The box now adds "Senior level: the work you know, on harder days, at the best pay." on a job-games shift.
- **"new: Ring Up Customer" / "new: Recommend a Book" in the gold box** were CLASSIC task names (from `workLoop.tasks[].unlockLevel`), next to the tier line that names the real new games; some jobs had one and some had none. On a job-games shift the "new:" part is now left out (classic shifts keep it).
- **"not today" broke into two lines** next to a long goal text; the right-hand value of a pay card row no longer wraps.

## Findings handed over (not my files)

- **H1. Computer job board: the pay runs off the card.** `src/ui/jobs.js` `jobCard` / `src/ui/jobs.css` `.jb-top`. With a long name + venue ("Glasshouse Gardener  Maple Bay Botanical Conservatory", "Fishmonger  Bay Fish Hall" with "+ tips") the name block does not shrink and `.jb-pay` is pushed past the right edge ("$1" is all that shows). Shots: `surf_board_computer_conservatory_gardener.png`, `surf_board_computer_fishmonger.png`. Suggested fix: `.jb-top > div { min-width: 0; flex: 1 1 auto; } .jb-pay { flex: none; white-space: nowrap; }`.
- **H2. A dev note in a perk text.** `src/story/jobs_new.js`, station_agent `perk`: "Free light rail, always (the existing freeTransit perk)." It shows on the phone's My Job page (`surf_phone_tier_station_agent_L3.png`) and on both boards. Suggested: "Free light rail, always."
- **H3. A boss text banner lies over the top of the pay card.** The phone banner (`#ph-banners`) of the "good shift" / promotion text arrives while the pay card is open and covers its title ("Promoted!" is half hidden) and the star row on a small screen. Shots: `surf_promo_grocery_clerk_L1_pay.png`, `..._pay_small.png`. Suggested: hold phone banners while a `.jobres` window is open, or start the card lower.
- **H4. The pay card lists the goals and then counts them again in the next row.** `src/ui/jobs.js` `showResults`: "✓ goal +$3", "✓ goal +$3", then "Task bonuses + goals $38" (the 38 already contains the 6). The sum is right (wages + that row + tips = paid, checked on every card), but a player adding the visible rows gets $6 too much. Suggested: show "Task bonuses" without the goals when goal rows are shown, or indent the goal rows under it.
- **H5. The wage row's own arithmetic is off by cents.** "Wages: 7 h × $12 × 1.15 = $96.50" (it is 96.60: pay is rounded to quarters). Harmless; a "≈" or dropping the multiplier text would stop a careful player from noticing.
- **H6. A speaker name too long for the dialogue header.** postal_clerk: "Postmaster Fairwea..." is cut in the sheet header (`surf_beat_postal_clerk_04.png`). Lane B data (`src/story/newjobs/_postal_clerk.js`, the short name of `fairweather`): "Mr. Fairweather" would fit.
- **H7. software_developer's listing names the landlord.** The venue is the shared `office`, so the boards and the clock-in card say "Hartwell & Finch" for a job at Slack Water Software. Needs a venue name override on the row (lead's listing code) or a venue of its own.

- **H8. The clock-in card at level 4 does not say "senior".** `src/sim/jobstory.js` card: "Tier 3 of 3: Librarian" under the title "Head Librarian". Correct, but nothing tells the player this is the top level with harder days. Suggested: at level 4 write "Tier 3 of 3: Librarian · senior".
- **H9. A station game can open on top of a story dialogue (seen with the bot only).** `G.jobs.debugPlay()` started a ticket's game in the same moment the mid-shift beat began: the game sheet covers the dialogue, the game waits at its countdown with an empty board, and nothing moves until the game is closed (`surf_slow_12.png`). The beat only starts in a lull, so a player would have to tap a ticket in the instant the beat begins. Suggested guard: do not open a station game while the story is running (`jobstory` `running`), or let the dialogue sit above the game sheet.
- **H10. The last station game's result sheet lies OVER the pay card for a moment.** When the shift ends on a station game (the closing task), the pay card opens while the game sheet ("Perfect!") is still fading out above it; for about a second it covers the promotion box and Clock out (`surf_promo_barista_L3_pay.png`, also grocery L2/L3). Suggested: open the pay card after the game sheet has closed, or give `.jobres` a higher z-index than `.mg`.

## Notes (no action asked)

- Standing in the workplace when the real shift hour comes clocks the player in (as designed). The ladder tool ends that shift first ("Shift ended early" card, closed) and then starts its test shift.
- The pay card is shot about a second after the shift ends; the last station game's sheet is still fading behind it in several pictures. It is gone a moment later.

- The old pink PLAY ticket still appears in a job-games shift in story mode and opens the old play game ("Heavy to Light" at the grocery): as the overhaul doc says it should. The QA bot presses its Auto button.
- While a test shift is forced by `debugStart`, the "NEXT" chip and the phone's "Next shift" say "Tomorrow 09:00": a test artifact, not a defect.
- Jumping 20 hours ahead without sleep in a test ends in the clinic (passed out): the tool now walks to the next morning in 2 hour steps with the needs filled.
