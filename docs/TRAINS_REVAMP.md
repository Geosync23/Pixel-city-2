# Train station revamp (owner msg 292, 2026-12-11)

Team: this session (lead) + ONE Fable worker. Central Station is NOT touched ("that's perfect"). The seven street stations are: hillcrest, arts, airport,
maplewood, railyard, harbor, oldtown (src/world/_rail.js STATIONS).

## 1. What the owner decided (do not re-open)
- Entrances redone: easy to find, obvious, good-looking. You WALK UP the stairs yourself.
- TURNSTILES: you tap your phone to pay (a small cute moment, the money leaves the account, the same ticket / destination panel as today), the gate opens,
  and you are NOT put on the train: you walk to the platform, wait, watch the train roll in and board it.
- You must be on the correct side. Platforms are LABELLED by direction (eastbound / westbound / northbound / southbound + the next stops + the line colour).
  The ARROW GUIDANCE leads to the correct PLATFORM, not just to the station. No bridges over the tracks.
- A level UNDER the platforms (mezzanine) reached by one stair from the street, from which you reach both sides. Variety between stations; a small ticket
  booth, nice tile; no ticket machines needed.
- On the train you see the REAL city outside while riding (as in the cab), the interior stays visible, you get off at your stop yourself, and there is a
  "skip to your stop" option (also on the bus, if it is missing). The old parallax backdrop code is KEPT behind a switch for a possible revert.
- Left to the lead: real simulated trains, or a time skip on the platform. Answer: section 2.

## 2. The inquiry: can the train run for real? (numbers of 2026-12-11, measured in the game, tools: scratch probe through G.rail / G.nav)
Facts of the build: one real second = 0.85 game minutes at 1x. Walking = 3.76 units a real second = 4.4 units a game minute. The loop is 79.6 game minutes
long. Trains ALREADY run for real all day (src/sim/rail.js): 9 trainsets each way, cruising 26 units a game minute (about 5.9x walking), 4 game minutes at
each station. Only the WAIT was hidden: the old "Wait on platform" button ran the clock fast behind a hidden player.

Headway by number of trainsets each way (loop 79.6 min):
| trainsets | a train every | average wait | worst wait | worst wait in real seconds at 1x |
|---|---|---|---|---|
| 4 | 19.9 min | 10.0 min | 19.9 min | 23 s |
| 6 | 13.3 min | 6.6 min | 13.3 min | 16 s |
| **9 (today)** | **8.8 min** | **4.4 min** | **8.8 min** | **10 s** |
| 12 | 6.6 min | 3.3 min | 6.6 min | 8 s |
And the train stands 4 game minutes (4.7 real seconds) with its doors open, so about a third of the time a train is already at the platform.

Station to station (56 pairs): 1 stop = 6 min by train / 31 on foot / 18 by cab (incl. its 6 min pick-up); 2 stops = 16 / 55 / 24; 3 stops = 26 / 78 / 31;
4 stops = 35 / 80 / 32.

Door to door between 397 random pairs of the 169 venues (navigator quotes, game minutes):
| straight distance | on foot | bus | train | cab | train = walk to station + platform wait + ride + walk from station |
|---|---|---|---|---|---|
| under 80 | 9 | 30 | 42 | 11 | 16 + 4 + 6 + 16 |
| 80-160 | 23 | 32 | 41 | 17 | 15 + 4 + 7 + 15 |
| 160-260 | 38 | 37 | 45 | 22 | 14 + 4 + 12 + 15 |
| over 260 | 60 | 43 | 50 | 30 | 14 + 4 + 19 + 13 |
On trips over 160 the train beats walking in 134 of 244 cases and the bus in 55. The cab is the fastest almost always, at $20-30 against $2.50.

**Decision: trains run for real, no time skip.** The platform wait is 8% of a train trip (4 game minutes, about 5 real seconds; 10 seconds at worst, less at
2x / 4x). Skipping it would save nothing worth a black screen, and the train rolling in is the point of the revamp. What makes the train lose is the WALK to
and from the stations (about 28 of 45-50 minutes): the loop runs round the edge of the city. That is a question of where stations are, not of how trains
run. It is NOT part of this project (it would mean new stations or a cross-town line: owner's call; noted for him).
Fallback kept in mind (owner's wording): if real waiting ever feels bad, fade to black on the platform and let the train roll in.

## 3. Design
### 3.1 An upper level over the street (engine)
First attempt (dropped the same day): "decks" that replaced the ground height, with the ground beneath retired. It worked, but it cut the pavements under the far
platforms, three bus stops stand exactly there (Harborside, Airport, Old Town), and removing the old stair buildings shifted the random street furniture of the
whole city. So:
- The ground (heights, nav) is NOT touched. Decks are an UPPER LEVEL with its own nav grid (`world.up.nav`, blocked everywhere except on decks and aprons) and its
  own standing height: `world.addDeck / addApron / upBlock / sealDecks / deckAt / deckZ`, and `world.upper` = a view of the world whose nav / heightAt / isBlocked
  are the upper level's (src/engine/world.js).
- An entity with `lv` 1 walks on it: core/char.js (goTo, move) hands its movement `world.upper`; core/game.js uses it for the player's z while busy and for taps.
  Only the PLAYER goes up for now.
- Levels change at a station's stair foot: the first half step of the entry stair is the PORTAL (ground walker -> lv 1), the plaza in front of it the APRON
  (upper walker -> lv 0). sim/stations.js `levels()`; `world.route` (set by stations.js) stages a walk that changes level: first to the stair foot, then on.
  `G.state.rail.up` saves the level.
- City generation: the old station pieces are still built in rail.build (so every later step sees the same city and draws the same random numbers) and the LAST
  build step rail.decks() removes them and builds the walk-up stations. Checked: the object list of the city differs only inside the stations (4 small props under
  the new entry stairs are gone).
### 3.2 Station layout (all seven, parametric: side, end; local coords al = along the track, ac = across)
- ENTRY STAIR on the plaza side, beside the near platform, foot at the pavement with a tall pylon sign + canopy, rising along the track to the
- MEZZANINE BAND: a flat level across the station end, under the tracks (about 2.4-2.9 above the street, 3.2 below the platforms): ticket booth, tiled
  floor, the TURNSTILE line. Beyond the gates the band reaches both sides, and from each side a
- PLATFORM STAIR rises back along the track up to that side's platform. Platforms keep their canopies, benches, name signs; new direction signs.
- Old 'bld.rail.stairs' / 'bld.rail.elevator' / ticket machine placements at street stations are replaced by this (their art stays in the registry).
### 3.3 Flow (src/sim/rail.js + new src/sim/stations.js)
- Turnstile: "Tap phone" -> the station panel (destination, fare, which platform) -> pay (ticket / pass) -> tap animation + beep, gate opens
  (`G.state.rail.tap = { station, to, dir, t }`). Gates are open when you have tapped here or are already inside (arrived by train).
- Platform: departures sign per platform; when your train stands at the platform: "Board" at the platform edge -> the ride scene, as today.
- Alighting at a street station puts you on the platform of your direction; you walk down and out.
- Navigator / arrow: the train leg's boarding target is the gate, then the correct platform; `G.rail.platformSpot(station, dir)`.
- `G.rail.ride(from, to, opts)` stays for programmatic callers (story, tools: `nowait`), Central unchanged.
### 3.4 Ride view (worker lane R)
Scene 'train' keeps the cutaway interior; the backdrop becomes the REAL city seen from the moving train (camera on the trainset's world position on the
viaduct), old parallax (src/scenes/_trainbg.js) kept and selectable (`G.state.settings.trainView = 'world' | 'parallax'`, `?trainbg=parallax`).
Skip-to-your-stop on the train (exists: G.trainRide.skip) checked, and on the bus (transit.js skipBus) surfaced if not already.

## 4. Lanes
- LEAD: engine decks, station geometry (src/world/_rail.js), flow (src/sim/rail.js, src/sim/stations.js), navigator / navarrow hooks, station art (first pass), docs.
- WORKER R (Fable): ride view (src/scenes/trainride.js, src/scenes/_trainbg.js, new src/scenes/_trainworld.js), bus skip button (src/sim/transit.js bus part only).
  Then, when the geometry is in: station art variety (themes per station, booth, tile, pylons) in src/art/... files the lead names.
- Workers do no git and no build; notes in docs/wip/trains_R_progress.md.

## 5. Status log
- 2026-12-11: plan written; inquiry done (real trains); worker R started on the ride view; lead on decks + geometry.
- 2026-12-11 (later): engine upper level + geometry of all seven stations + flow are IN and work end to end in a scripted run on the source (Harborside: street -> tap spot, gate shut before the tap, $2.50 taken, far platform, board the standing train, ride, step off on the Old Town platform, walk down to the street). tools/stations_check.mjs ALL PASS (7 stations). Structures are grey first-pass boxes. NOT done yet: navigator / arrow to the platform, art (stairs, mezzanine, turnstiles, booth, pylon, direction signs), the tap moment's look, real-pointer play, save/load on a platform, the hint texts, old `bld.rail.stairs` interactables (gone with the objects), docs/reports/rail.md.

- 2026-12-11 (later): OWNER MSG 294 changed section 3.2: the mezzanine band under the tracks is DROPPED. Each side has its own straight stair in line with its platform (12 units long; 3 wide on a plaza, 2 wide where only a sidewalk is free: far sides of Hillcrest, Arts, Railyard, Harborside), a 2-unit tiled landing with the turnstiles, then the platform. No way across upstairs. Built, tested and published as Stage 144 (1796983309-81b8); files and open points: docs/HANDOFF.md 'Now'. Worker R's ride view is in the same stage.
