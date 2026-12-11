# Trains revamp, worker R: the ride view (notes, 2026-12-11)

Lane: docs/TRAINS_REVAMP.md 3.4. Files touched: `src/scenes/trainride.js`, new `src/scenes/_trainworld.js`, this file. `src/scenes/_trainbg.js` and
`src/sim/transit.js` are NOT changed (see "Skip to your stop"). No engine file was touched.

## What was built
- In scene 'train' the cutaway car plays as before (walk, sit, talk, route map, get off yourself, HUD), and outside it is now the REAL city, seen from the
  trainset's true place on the viaduct: time of day, night lights, weather, traffic, people on the pavements and platforms, the other trains.
- How (`_trainworld.js`): a second `Renderer` that shares the game's canvas paints the cached city scene (`G.sceneCache.get('city')`) from the train
  scene's underlay (`scene.drawBack`), after the game has cleared the frame and before the car is drawn. Its camera is tied to
  `G.rail.trainState(dir, train)` (x, y) and `world.rail.deckZ` (+ `FLOOR_Z` .55): the middle of the car stands on the train's place in the city, wherever
  the player walks in the car. Our own trainset is left out of the picture (the cutaway car stands in its place); so is the player.
- The city stays alive: each frame the systems `traffic`, `crowd`, `rail`, `planes` are stepped with the game's globals pointed at the city for the length
  of the call (`asCity`: G.scene, G.world, G.cam, G.camTarget, G.env; put back in a finally). The city's own underlays / overlays are drawn with it, so
  rain and snow fall outside the car, not in it. No other system is stepped (no story, navigator, prompts).
- The car always lies along the real track. The loop has legs along x and along y, and the car art lies along x, so there are now TWO copies of the car
  world: the usual one and its transposed copy (x <-> y, every piece placed with `flip`). At a corner the car swaps for the other copy (`setTr`), people and
  player keep their places (positions, facing, paths are transposed), under a 170 ms dim of the screen so it reads as the train swinging round. The 6-unit
  jog north of the Airport is ridden through without a swap. All logic is still written in the first car's coordinates (helpers setXY / cx / cy / D / walk / at).
- World view only: the ride is shown one zoom step further out (`G.zmin`), so the city has room round the car on a phone; the player's zoom comes back
  on leaving (unless they changed it during the ride). `WORLD_ZOOM` in trainride.js switches that off.
- HUD: "Skip ahead" is now labelled "Skip to my stop" (same function, `G.trainRide.skip`).
- Small fix found on the way (it was there before): tapping a seat walked you to it and stood you straight up again (the player still counted as
  'moving' in the frame of arrival). Tap-to-sit works now.

## The switch (old parallax kept)
- Default = the real city. The old painted parallax (`_trainbg.js`, untouched) is one setting away:
  - `G.state.settings.trainView = 'parallax'` (or `'world'`); saved with the game, read when a ride starts;
  - URL `?trainbg=parallax` (or `=world`): wins over the setting;
  - during a ride: `G.trainRide.setView('parallax' | 'world')` (also writes the setting).
- In parallax mode nothing of the new code runs: the car never transposes, no zoom change, no city systems.
- `G.trainRide` additions: `view()`, `setView(v)`, `orient()` (0 = car along x, 1 = transposed), `worldView` (`stats()` -> ms per frame for the city).
- There is no button for it in the phone's Settings yet (not my files): one toggle calling `G.trainRide.setView` / writing `G.state.settings.trainView`.

## Skip to your stop
- Train: `G.trainRide.skip()` (HUD button "Skip to my stop") works with the new view: tested Harborside -> Maplewood, the screen fades, the clock jumps
  to the arrival, you get off at your stop and stand in the city; the zoom is back.
- Bus: the button EXISTS already: the bus ride strip has "Get off at ...", "Choose stop", "Skip ride" (`skipBus`, owner msg 134). Seen in
  out/shots/R_bus_hud.png. Nothing to add; label left as "Skip ride" (tools/traffic_check.mjs and the pad look for that text).

## Notes for the lead (hooks / things outside my files)
1. `ui/navarrow.js` trainGuide reads `G.trainRide.doors()` as (d.cx vs the player's x, arrow at (d.cx, d.y + .45)): that is the untransposed car. To keep
   it working without touching navarrow.js, `doors()` returns, in the transposed car, ONE ready-made entry in those terms (the nearest door). It works
   (red arrow on the right door on y-legs, seen in the pictures). If you touch trainGuide anyway, a cleaner call would be a `G.trainRide.doorPoint()`.
2. Doors are on the car's FAR wall, always (the near wall is the cut-away one). Where the real platform of a direction is on the near side, people still
   leave through the far wall. Only a second car art (doors on the near side) would fix that; not done.
3. `trainState().g` (the path segment: dx, dy, len) is used to know which way the track runs. Please keep it in rail.js.
4. The `rail` system is stepped a second time per frame for the city view (so the other trainsets' cars are placed); the normal tick (scene is not the
   city) takes them out again and the view puts them back. Harmless, but if rail.js gets a cleaner "which scene shows trains" hook, use it.
5. Lightning: the weather overlay is called for the city view and for the car scene, so its thunder timers run twice as fast during a ride. Cosmetic.
6. A Settings toggle for the train view (see above).

## Tested (looked at every picture named here; out/shots/)
- Leaving / standing at a station: R_w1_port (Harbor), R_v2_land (Airport, landscape), R_w4_night_land (Railyard, night).
- Mid-run on all four sides and both corners' worth of swaps, direction A: R_t0p_topmid, _jog, _topright_a/_b, _rightmid, _botright_a/_b, _botmid,
  _botleft_a/_b, _leftmid, _topleft_a (portrait). The car lies along the track on every side; no second copy of our train under it.
  Direction B, landscape: R_t1l_central, _botleft, _leftmid, _topmid, _topright, _rightmid.
- A corner frame by frame: R_corner_c0..c6 (the dim, then the swapped car).
- Night: R_w4_night_port, R_v2_port (dusk). Rain: R_walk_tr (rain outside the car only; also the tap-to-sit test in the transposed car).
- Full rides at real pace with frame timing, then getting off: Harborside -> Old Town (portrait, 1x), Railyard -> Hillcrest (landscape, 4x; passes
  Central, Harbor, Old Town and two corners); again after the last change: Harborside -> Old Town (1x) and Maplewood -> Central (night, 4x).
  All end at the station, no console errors, `G.transit.ride` cleared, camera target cleared.
- Skip: R_skip_end. Sitting through a corner swap: R_sit_tr. Parallax mode: R_par_port, R_par_mid against the baseline R_base_port (same look).
- Alive: during a ride 5 of 6 moving vehicles and 44 of 48 citizens changed place in 1.5 s; another trainset's 3 cars drawn, our own 3 left out.
- `node --check` on both files.

## Not tested
- A real phone (only headless Chromium; the throttled numbers below are the nearest thing).
- Boarding from Central's platform room (arriving INTO it was ridden: Maplewood -> Central at night, 4x, ends in `int:central_station:platforms`);
  saving / loading during a ride; the pad; snow and fog; the phone open during a ride.
- The lead's new stations (decks, turnstiles): the view only reads trainState and deckZ.

## Performance
Unthrottled headless Chromium (this machine), 390x844 and 844x390, measured during full rides: 60 fps at 1x and at 4x (frame time avg 16.6-18 ms);
the city part (its systems + its picture) averages 2-6 ms a frame, worst single frames 10-60 ms when new scenery has to be painted.

tools/perf.mjs, scene `train` (Old Town -> Central), CPU 4x slower, dpr 2, 390x844, cold caches (a first visit), 3 runs each, median (min-max):

| what | fps | 1% low | frames over 50 ms per 10 s | JS ms p50 / p95 |
|---|---|---|---|---|
| world view, as delivered (zoomed out one step) | 40 (38.8-40.5) | 8.3 | 11.3 | 12.1 / 29.7 |
| world view without the zoom-out (`?trainzoom=0`) | 49.1 (49-51.4) | 11.9 | 4.3 | 10.1 / 22.8 |
| old parallax (`?trainbg=parallax`) | 59.2 (58.9-59.5) | 26.2 | 0.2 | 6.9 / 12 |
| cab ride, for scale (same build) | 58.1 | 22.5 | 1.2 | 6.1 / 13 |

So on a slow phone the real city costs about a third of the frame rate on a first ride, and it hitches. The steady cost is small (about 3-5 ms of the
throttled frame); the rest is painting scenery for the first time at train speed: the train covers 22 units a second at 1x, about five times a cab, so
buildings, trees, ground chunks (the tree layers of the outskirts on the west leg are the dearest) and people have to be painted five times as fast.
Results of 2026-12-11: out/perf/R_perf_cmp2.json, R_perf_cmp3.json. What was done about it: the city is painted straight onto the game canvas (the first
version copied an off-screen canvas each frame: that copy alone was 16% of the frame time; JS p50 went 16.4 -> 11.6 ms), the bake-ahead looks further
along the track while the train view is painted (`LOOK` in _trainworld.js), the first frame is warmed under the fade.
Levers left, none taken: no zoom-out (`WORLD_ZOOM = false`: +9 fps, less city in view); stepping the crowd only near stations; an automatic drop to
parallax when the frame rate is poor; a slower train is not an option (the timetable is real).
