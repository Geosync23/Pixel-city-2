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
