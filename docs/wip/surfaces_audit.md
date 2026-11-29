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

## Findings handed over (not my files)

- **H1. Computer job board: the pay runs off the card.** `src/ui/jobs.js` `jobCard` / `src/ui/jobs.css` `.jb-top`. With a long name + venue ("Glasshouse Gardener  Maple Bay Botanical Conservatory", "Fishmonger  Bay Fish Hall" with "+ tips") the name block does not shrink and `.jb-pay` is pushed past the right edge ("$1" is all that shows). Shots: `surf_board_computer_conservatory_gardener.png`, `surf_board_computer_fishmonger.png`. Suggested fix: `.jb-top > div { min-width: 0; flex: 1 1 auto; } .jb-pay { flex: none; white-space: nowrap; }`.
- **H2. A dev note in a perk text.** `src/story/jobs_new.js`, station_agent `perk`: "Free light rail, always (the existing freeTransit perk)." It shows on the phone's My Job page (`surf_phone_tier_station_agent_L3.png`) and on both boards. Suggested: "Free light rail, always."
- **H3. A boss text banner lies over the top of the pay card.** The phone banner (`#ph-banners`) of the "good shift" / promotion text arrives while the pay card is open and covers its title ("Promoted!" is half hidden) and the star row on a small screen. Shots: `surf_promo_grocery_clerk_L1_pay.png`, `..._pay_small.png`. Suggested: hold phone banners while a `.jobres` window is open, or start the card lower.
- **H4. The pay card lists the goals and then counts them again in the next row.** `src/ui/jobs.js` `showResults`: "✓ goal +$3", "✓ goal +$3", then "Task bonuses + goals $38" (the 38 already contains the 6). The sum is right (wages + that row + tips = paid, checked on every card), but a player adding the visible rows gets $6 too much. Suggested: show "Task bonuses" without the goals when goal rows are shown, or indent the goal rows under it.
- **H5. The wage row's own arithmetic is off by cents.** "Wages: 7 h × $12 × 1.15 = $96.50" (it is 96.60: pay is rounded to quarters). Harmless; a "≈" or dropping the multiplier text would stop a careful player from noticing.
- **H6. A speaker name too long for the dialogue header.** postal_clerk: "Postmaster Fairwea..." is cut in the sheet header (`surf_beat_postal_clerk_04.png`). Lane B data (`src/story/newjobs/_postal_clerk.js`, the short name of `fairweather`): "Mr. Fairweather" would fit.
- **H7. software_developer's listing names the landlord.** The venue is the shared `office`, so the boards and the clock-in card say "Hartwell & Finch" for a job at Slack Water Software. Needs a venue name override on the row (lead's listing code) or a venue of its own.

## Notes (no action asked)

- The old pink PLAY ticket still appears in a job-games shift in story mode and opens the old play game ("Heavy to Light" at the grocery): as the overhaul doc says it should. The QA bot presses its Auto button.
- While a test shift is forced by `debugStart`, the "NEXT" chip and the phone's "Next shift" say "Tomorrow 09:00": a test artifact, not a defect.
- Jumping 20 hours ahead without sleep in a test ends in the clinic (passed out): the tool now walks to the next morning in 2 hour steps with the needs filled.
