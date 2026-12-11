# Status — what exists right now (update whenever something lands)
Last updated: Stage 135 (2026-11-24, before the move to a fourth account). The sections below describe systems as they were built; the newest state of each is in its docs/reports/*.md and in docs/HISTORY.md.

## Added on the fourth account (from 2026-11-28): THE JOBS OVERHAUL (owner msg 287), in progress
- JOB GAMES engine (`G.jobGames`, docs/reports/jobgames.md): each job gets a SPEC with 3 tiers, about 8 station mini-games, a 5-phase shift (beginning / middle / end), goals with bonuses and tease lines about the next tier. The old job stays in storage behind a per-job 'classic' switch on the phone's job page.
- ROUND 2 (Stages 141-142, complete; owner msgs 289-290): 45 jobs. Ten more: five QUIET jobs with hiring requirements (`hire` rows: test / item / ref / done / cert) in repurposed buildings (G.quietPlaces) and five OFFICE jobs in five offices (G.meridian: shared desk, then a room of your own at tier 3). TUTORIALS on every job (G.jobTeach: teach card, practice play, training day, tier welcome). The build is packed (gzip + loader).
- TRAIN STATIONS (Stage 144; owner msgs 292, 294): the seven street stations are walked: a staircase per side, turnstiles (tap phone), direction boards, wait for the real train and step in, get off onto the platform; arrow leads to the right side. Upper walking level in the engine (world.addDeck / world.upper). Ride view shows the real city (parallax kept: settings.trainView). G.stations (src/sim/stations.js), art kit src/art/transit/_walkup.js, tools/stations_check.mjs. Central unchanged.
- All 35 jobs are converted (Stage 138): the 25 old ones and TEN NEW JOBS (postal_clerk, lifeguard, stagehand, lighthouse_keeper, fishmonger, conservatory_gardener, arena_usher, city_clerk, software_developer, cinema_projectionist). A new job = src/story/newjobs/_<id>.js (row, stations, cast, 3-beat arc, lines, texts) + src/sim/jobgames/<id>.js (SPEC) + one line in src/story/jobs_more.js; recipe docs/wip/new_jobs_howto.md. New room: commuter_car (the commuter coach of the station agent's boarding).

## Added on the third account (Stages 119-135, 2026-11-18 to 2026-11-21)
- Night lighting: pools hidden behind buildings, smooth wall light, dithered ground (reports pool_occlusion.md, nightlight.md).
- First evening + arrival teaching: to-do arrow, My Day from the To do chip, needs lesson, airport / curb walk-through, talk lesson, counter tip (first_evening.md; src/sim/first_evening.js, shop_hint.js).
- Doors: push the door while steering; tap the door, not the mat (controller.md; src/core/game.js pushDoor / doorDir / pick).
- Shops: a clerk at every selling counter; opening hours lock street doors; 24 h convenience stores (staff_and_hours.md; src/sim/_crowd_rooms.js, src/world/city.js closedNow).
- Family: 'Drop in on' ideas only after their story chapter (myday.md); Pip's and Milo's introduction texts (src/story/rel_small.js `first`).
- Tools: first_evening_check, pushdoor_check, staffed_check, closing_check, railpath_check, title_lib, fe_lib; perf --nightsoak; traffic_check --series; trailer recorder STEP_MS = 32.

## Engine & tools (lead-written) — src/engine, src/core, tools/
- `raster.js` pixel rasteriser (16 px/unit, 2:1 iso, glow/lit light layer, flip mode, patterns, 3x5 font, season helpers); `world.js` (vertex-height terrain, ground types, objects, nav grid 0.5u, pois, decals);
  `ground.js` chunk painter; `sprites.js` LRU cache; `render.js` (depth sort, see-through fade of tall objects in front of the player, flat items drawn first, ambient multiply + light pools + lighten pass);
  `nav.js` A*; `core/game.js` (G: state/save, scenes, loop, interactions, activities, cutscene, sub-pixel smooth camera, zoom limits), `char.js`, `clock.js`, `input.js`.
- `src/scenes/interior.js` room builder (defineRoom, fixtures with use/seats/staff/pose/bed, exits, enterRoom/exitRoom).
- Tools: build, serve, shot (headless screenshots + eval), gallery (art sheets), mapview, modules/artfiles generators.

## Art (procedural, src/art/**) — see docs/reports/*_art.md
- COMPLETE: characters + animals (chars), airport exterior + aircraft (airport), transit/vehicles/rail kit/road furniture (transit), home furniture 88 (home), venue fixtures 205 (venue),
  rail interior + Central Station pieces (rail_interior), airport interior 45 (airport_interior).
- PARTIAL (artists cut off by usage limits; the city uses what exists): downtown, oldtown, residential, civic, harbor buildings; props (nature/street/park); icons (DONE: all 365 items — docs/reports/icons.md);
  terrain/water painter upgrade (ground.js edits by the terrain artist may be partial); audio (src/sim/_audio_*.js exist, src/sim/audio.js missing?); weather (weather.js + fx exist; isWet bug); title/creator (work, unpolished).

## Data — src/data (complete): needs, items (232), activities (68), jobs (10 + gigs), homes (9), venues, economy, calendar, phone. src/story (complete first pass): cast (~32), dialogue, story (18 beats), intro, texts.

## World — src/world: Maple Bay 384x384, 9 districts, roads (37 unique street names), rail loop with 8 stations, 3 bus routes, airport, river + bridges, River Walk, Central Park, Hillcrest terraces. docs/reports/city.md.

## Systems (docs/reports/<name>.md has each API)
- simcore: needs/moodlets/skills, money + weekly bills, inventory + fridge + spoilage, activities by fixture tag, places registry, HUD, shop window.
- phone: shell + 9 apps (Messages/People, Planner, Map, MapleCab, Bank, Jobs, Wellness, ZipEats, Settings), G.messages, G.planner.
- traffic/transit: ambient vehicles with signals, buses on 3 routes (rideable), taxis (call/hail/ride), riders on two-wheelers.
- housing: 9 player homes + 3 story homes, Decorate mode, rent/buy/mortgage, deliveries/unpacking, wardrobe.
- venue rooms: 20 venues (+ cinema hall). crowd: pedestrians/animals/room customers+staff. social: cast on schedules, talk panel, relationships, gifts, invitations.
- story: intro steps (G.intro), story engine (G.story, 18 beats), goals widget (Goals/Opportunities/Appointments), planes landing/taking off, achievements.
- jobs: 10 jobs with work loops, auto-work, promotions, gigs.
- rail: trains on viaduct, cutaway ride scene, Central Station hall, passes. Nothing tall in the train's path (tools/railpath_check.mjs, Stage 123).
- airport interior: plane cabin, concourse, tram, terminal; new opening sequence.
- stalls + welcome glow + VENDORS at the open gelato/grill carts during opening hours (src/sim/stalls.js, Stages 114-117), addresses (src/sim/addresses.js).
- bladder need + bathrooms as own rooms + restrooms everywhere (docs/reports/bladder_bath.md).
- Botanical Conservatory showpiece (docs/reports/conservatory.md).
- all 9 player homes unique (docs/reports/unique_homes.md).
- 46 apartment + office lobbies (docs/reports/lobbies.md).
- unique rooms for all 53 converted places: 26 food & drink + 27 shops/services/groceries (docs/reports/unique_food.md, unique_shops.md), with venue + browsing activities.
- public places: 53 generic enterable venues + 8 walk-up windows converted from existing buildings, 5 extra groceries, 50 new food/gift items; phone map shows street names + addresses.

- showpieces A: mall `deptstore` (10 shops + food court, 83 new items) and SkyDeck (`skydeck_lobby`, `skydeck`) — docs/reports/showpieces_a.md.
- shows: cinema with 4 real short films, Symphony Hall with animated orchestra (3 pieces), Lantern Playhouse (3 shows); shared ticket/audience/show engine G.shows — docs/reports/shows.md.
- guide: 'Wander' guidebook app (272 auto-built entries, What's On, Stamp Book, waypoint + planner links) — docs/reports/guide.md.
- fix pack 1: walkways keep right, deboarding order, plane-shaped cabin, station stairs (partial), flat-fee train tickets, sit anywhere (partial), goal/need waypoints, planner in Goals — docs/reports/fixpack1.md.
- fix pack 2 + navigator: station stairs, train flicker fix, data-driven need->place matching, Maps 'Where to?' navigator with walk/bus/train/cab routes and multi-leg trips (G.nav) — docs/reports/fixpack2.md.
- apps: Appy store with release notifications, Nestly properties browser, Bay Basics tips (G.tips), mini apps (showtime, transit, wallet, closet, friends, weather) — docs/reports/apps.md.
- navigator G.nav, Wander guide G.guide, item icons: see docs/reports/fixpack2.md, guide.md, icons.md.

- navigation arrow everywhere + 'This is your stop' (G.navArrow, docs/reports/navarrow.md); kitchen storage + starter pantry; door tap targets; first-hour tip pacing (lead, Stage 15b-16).

- QA round 1 (docs/reports/qa_wave_a.md): Wave A rooms swept and played; guide shows each place's own blurb / Don't miss / Try this; lobby activities; closed-office glow.

- Museum of Maple Bay showpiece (docs/reports/museum.md).

- Maple Bay Observatory showpiece (docs/reports/observatory.md).

- cooking: 212 recipes, 92 ingredients, cookbooks, tabbed cook menu, recipe learning (G.cooking, docs/reports/recipes.md).

- city-folk lines: 7,400+ written bubbles in no-repeat shuffle bags with player-state reactions and duets (docs/reports/city_lines.md).

- The Grand Maple Hotel showpiece (docs/reports/hotel.md).

- Maple Bay Arena showpiece (docs/reports/arena.md).

- Maple Bay Aquarium showpiece, 53 species (docs/reports/aquarium.md).

- Bay Fish Hall + Gull Point Lighthouse showpieces (docs/reports/fishmarket_lighthouse.md).

- Maple Bay City Hall showpiece + the fountain chain (docs/reports/cityhall.md); park fountains drawn again.

- Maple Bay Natatorium showpiece (docs/reports/natatorium.md). All nine signature showpieces S1-S9 are in.

- clothes / hair / laundry: 1,366 pieces, 95 hairstyles, shops with racks, hamper + laundromat loop, hair services, Closet app (docs/reports/clothes.md).

- traits (42), 21 skills, 26 in-world mini-games, coaches, Me app (docs/reports/traits_skills.md).

## Known issues / debts
generic eateries reuse the pizza counter art (a taqueria shows "PIZZA"): needs a neutral or per-cuisine counter sign; weather setWeather('clear') doesn't clear isWet(); item icons missing; MapleCab shows fare on free first ride; story recipes/discounts/keepsakes not wired into cooking/shop/home; seated player may sort behind flipped sofa;
duplicate "Discovered" toast; bus headways long; terminal has no glass roof; cabin passengers hidden by seat backs; no full human playthrough/QA pass yet; mobile layout only spot-checked.
- FINDABILITY (Stage 48): Wander quick tools, the Systems shelf (G.shelf), first-time windows (G.firstTime, 55), Settings toggle. docs/reports/findability.md.
- CHAPTERS (Stage 49): 15-Chapter main story engine, G.chapters, gold markers, book reader, attic, Dad. docs/reports/chapters.md, docs/story/CHAPTERS.md.

- JOBS (Stage 53): 21 hireable jobs with nine-beat story arcs (G.jobStory), clock-in choice (work / skip), one play per shift, staff door + pass; 4 more jobs wait for rooms (J3). CHAPTERS (Stage 52): all 15 played by taps from natural unlock; nine family moments (G.chapters.moments). See docs/reports/jobs_engine.md, chapters.md.

- RELATIONSHIPS & ROMANCE (Stage 59): G.rel, 12 friend/family arcs + 10 romances (205 scenes), dates on real systems, Porchlight app, move in, wedding. See docs/reports/relationships.md, docs/story/RELATIONSHIPS.md.

- SOUND (Stage 63): outdoor ambience = real recordings only (19 stretches, no-loop mixer, 'City sound' slider); indoors unchanged. PERFORMANCE (Stage 64): sprites/ground baked ahead (Web Worker + queue); tools/perf.mjs. MAILBOXES (Stage 61): lobbies + curb boxes. See docs/reports/ambience.md, performance.md, mailboxes.md.

## Added 2026-11-16 (Stages 94-102; lines prepared by the Opus bundle-2 worker, pasted by the lead)
- CLOTHING STORES (Stage 94): ten new enterable clothing stores in existing buildings (`cs_<key>`: Hollowell & Sons, Nightjar, Juniper & Rye, Second Wind Thrift, Cobble & Sole, Tidepool, Saltline Outfitters, Otterline Boathouse, Brim & Buckle, Little Lantern Atelier), each with its own room, hours, shopkeeper, till, racks, fitting room and lit sign; in-store-only clothes moved to their shops; 85 preset outfits in all 20 clothing shops with "Buy the look"; mannequins dressed in the looks. docs/reports/clothing_stores.md.
- CENTRAL STATION PLATFORMS (Stage 96): room `central_station:platforms` behind the hall's fare gates: two tracks, two platforms, head concourse, departures board, stationmaster's office; trains arrive and leave on the rail timetable; the train job works on the platforms (Information desk first, Opus bundle 1). docs/reports/central_station.md.
- INTRO LUGGAGE (Stage 95): the yellow suitcase with the red maple tag is towed from carousel 2 to the flat (G.luggage), parked by the door as a fourth intro box ("Unpack your moving boxes and suitcase (0/4)"); gives Tee & Jeans + Gym Kit; its unpack mini-game draws the case (zip, lid) since Opus bundle 2. docs/reports/luggage.md.
- WISH-LIST REMINDER (Stage 97): walking past the door of an open shop that stocks a wished in-store-only piece drops one phone banner (once per piece per day, never during scenes / shifts / rides / windows); tap = go in. docs/reports/wishnudge.md.
- REAL BATHROOMS (Stages 98, 101, batch 3 under review): `src/sim/restrooms.js` + rooms in `src/scenes/rooms/restrooms.js`: walk in, use a stall, wash your hands; 3 trial rooms + batch 2 (SkyDeck, Central Station, Galleria, library, museum, gym, Blue Heron, Arena; City Hall floors share the grand washroom) + batch 3 (hotel, four food places, Aquarium, Natatorium, Orpheum, Observatory, Fish Hall, University Commons, five coffee and tea places); the rest still use the old fade-out restroom. docs/reports/bathrooms.md.
- SEATING FOLLOW-UPS (Stage 99): whatever covers a seated player's head and chest fades; city benches no longer float or sink (shared `_benchseat.js`), rail-platform benches have no street Sit spot; Nana's rocking chair; a small hop when sitting down / standing up. docs/reports/seating_followups.md.
- OPUS BUNDLE 1 (Stage 101): the phone part-screen has no Bigger button and reading runs the normal clock; Station Agent starts at the Information desk; kneading and ping-pong have their own pictures; the Fireside Rocking Chair is for sale (Gilded Attic, Bellwether, Timber & Trowel). docs/reports/opus_bundle1.md.
- OPUS BUNDLE 2 (this job): props / trees / street signs off the lanes (`_furnish.js offRoad`, `tools/onroad_check.mjs`), arrow into a Galleria bay from in-store rows and trips, suitcase unpack art, intro hint yields to windows, Library lists the real reading time, navcheck holds noon. docs/reports/opus_bundle2.md.
- NIGHT-LIGHT POOL OCCLUSION (Stage 119): light pools (lamps, windows, headlights) are hidden where a building stands in front of the light; faded (see-through) buildings still show them. src/engine/render.js mainly; kill switch `?nightlight=noocc`; check with tools/poolocc_check.mjs. Report: docs/reports/pool_occlusion.md.
- NO POOLS ON WALLS (Stage 120): buildings ('bld.*') take no ground pool on walls/roofs from any side (strict; `NL.wallOwn` / ?nightlight=wallown keeps a building's own door glow; ?nightlight=nowalls = Stage 119).
- SMOOTH WALL LIGHT (Stage 121, default): light on building walls is a smooth gradient (no dither), as bright as Stage 119; ground pools dithered; lights behind buildings hidden. ?nightlight=strict|dither|noocc for the older looks.
- FIRST EVENING (Stage 122): no My Day HUD button (the To do chip opens the My Day sheet: To do > schedule > Tomorrow > Ideas); `G.todoNav` points the guide arrow at a tapped home to-do; lesson unpack > menu > needs > food > free evening > Nana tomorrow + job (src/sim/first_evening.js, src/story/intro.js FIRST_EVENING); unpack has no mini-game; 'build' dishes one round. Report docs/reports/first_evening.md.
