# How to add a NEW JOB (jobs 26 and up)

Written by lane B with the first four (postal_clerk, lifeguard, stagehand, lighthouse_keeper). A new job is TWO files of your own plus ONE line in a shared list.

## 1. The data file: `src/story/newjobs/_<jobId>.js` (about 10 KB; underscore = the module loader skips it)
Copy `src/story/newjobs/_postal_clerk.js`. It exports one object:
```js
export const JOB = {
  row: { id, name, venue, room, boss, listedOn: 'phone' | 'computer', blurb, hoursNote, requires, shifts: { days, start, end }, levels: L4(...4 rows), trains, uniform, workDrain, tips, perk,
         workLoop: { summary, stations: [...], targetTasksPerHour, tasks: [T(...)], flow, special },
         texts: { offer, firstDay, goodShift, promotion: [3 lines], warning, lastWarning, letGo } },
  stations: { stationTag: selector },      // every tag of workLoop.stations -> a fixture of the room
  story: bundle(id, { cast: { boss, place, people: [P(...)] }, arc: { title, premise, beats: [B(...) x 3] }, lines: [L(...) x 20+], texts: { ... } }),
};
```
- `row` is exactly a `NEW_JOBS` row (see the header of `src/story/jobs_new.js`). `venue` = the venue / showpiece id that the listing names; `room` = the room id where the shift is worked (the clock-in room).
  Level 1 `requires` must equal `row.requires`; pay must rise and stay inside the existing range (12 to about 31); a shift is 3 to 10 hours.
- `stations`: selectors as in `src/sim/_jobstory_stations.js` (`'tag'`, `/assetId regex/`, optional `x, y` = the nearest one, `'@', x, y` = a floor spot). Use fixtures that are ALREADY in the room.
  To see what a room has: `node tools/shot.mjs --url "?scene=int:<room>" --eval "return G.scene.fixtures.map(f => f.asset.id + ' ' + f.tags.join(','))"`.
  Only add furniture to a room file when a station truly has nothing to stand at; never move or remove anything.
- `story`: `cast.place` must be the job's `room` (or venue). At least 3 people; EVERY person must speak in some beat. A person who already exists (a showpiece's named staff, somebody in `story/cast.js`
  or another job's cast) is reused with the SAME id, name and short name plus `{ existing: '...' }`; new ids must be free (the checker reports a clash). New people get a `look` sentence: the game derives their sprite from it.
- The SHORT arc: 3 beats. Beat 1 `{ shifts: 1 }` at `'clockin'`; a middle beat `{ shifts: 4..6 }` at `'mid'`; the promotion beat `{ promoted: 2, orShifts: 12..14 }` at `'clockin'` (a `promoted` trigger
  needs `orShifts`). Each beat: 5 to 16 lines on its longest path, at least one beat with a `pick(...)`, and the LAST beat's closing fx sets a flag ending in `_arc_done`.
- `lines`: 20 or more ambient shift lines from at least 3 voices (conditions like `'weather:rain'`, `'level:>=2'`, `'flag:<x>_arc_done'` are allowed).
- `texts`: at least 3, each one either named by a beat's closing fx (`text: 'id'`) or carrying `on: 'promoted:4'` (the coda, required). 160 characters at most. Say lines: 140 at most.
- No `PLAYS` row and no `JOB_WEAR` look are needed (the player works in their own clothes; ask the lead if the job should get a uniform look).

## 2. The list: `src/story/jobs_more.js`
Add one import and one entry to `LIST`. That is the only shared edit. Everything else reads the list:
- `story/jobs_arcs.js` appends `row` to `NEW_JOBS` (so `sim/jobs.js` lists, hires, clocks in, pays and promotes it) and `story` to the casts, arcs, lines, texts and speakers (so `sim/jobstory.js` plays it).
- `sim/_jobstory_stations.js` takes `stations`, and gives the job a plain fallback ticket script (each task as a one-step ticket) for when its SPEC is not released or the player switches the job to classic.
- `tools/jobs_check.mjs` counts it and applies the lighter arc rules (3 beats, 1 choice, no PLAYS row).

## 3. The shift: `src/sim/jobgames/<jobId>.js` (25-35 KB)
The SPEC, as for every other job (docs/JOBS_OVERHAUL.md): 3 tiers named after the ladder, 6-8 station games, 5 phases, a set piece, goals, teases. Task ids and station tags come from the data file's
`workLoop`; extra tasks go in `SPEC.tasks`. A game opened without a ticket must still work (`ctx.data` null). The job plays its SPEC only once the lead adds it to `READY` in `sim/_jobgames_core.js`;
until then use `?jobwip=1` (the check tool does).

## 4. Check
```
node tools/jobs_check.mjs                 # data: rows, casts, arcs, lines, texts
node src/data/validate.mjs
node tools/jobgames_check.mjs <jobId> --shots --noshift     # every game
node tools/jobgames_check.mjs <jobId> --nogames --level 3   # a shift (one level at a time)
node tools/shot.mjs --w 390 --h 844 --url "?scene=city&t=<start hour>" --eval "G.jobs.quiet = true; const l = G.jobs.listings('phone').concat(G.jobs.listings('computer')).find(x => x.jobId === '<jobId>'); await G.jobs.debugStart('<jobId>', 1); return { listed: !!l, venue: l && l.venueName, room: G.scene.id, onShift: !!G.jobs.onShift(), stations: G.jobStory.debug.stations('<jobId>') }"
```
The last one must show the venue's real name, the right room, `onShift: true` and a count of 1 or more for every station.

## 5. Gotchas met on the way
- The build is close to its size limit: keep the data file near 10 KB (short beats, 20-25 lines).
- Text ids, beat keys and choice ids are global: prefix them with something of the job (`postal_`, `guard_`, `stage_`, `light_`).
- A room that needs several rooms for one shift (the lighthouse lamp is one ladder above the watch room): keep ONE work room in `row.room`, list the others in `SPEC.rooms`, and go there inside a `run` set piece.

## 6. Hiring requirements beyond skills (round 2, worker B): `row.hire`
A job row may carry `hire: [{ kind, label, hint, ... }]` next to `requires`. Code: `src/sim/jobs.js` (`hireMet`, `hires`, `interview`, and three lines in `listing` / `apply`).
The listing gets `hire: [{ kind, label, hint, met, test, have, need }]` and `eligible` is false while one is unmet. The job board (`src/ui/jobs.js`) shows a second row of chips:
a tick (green), a cross (red, with "you: 1 of 3" for counts) or a pencil (yellow) for a test, and under them the `hint` of whatever is not met yet. The phone's Jobs app shows the same as lines.
`apply(jobId)` refuses with the first unmet `hint` as the toast. Use ONLY state the game already keeps.

| kind | fields | met when | example |
|---|---|---|---|
| `test` | `game` (a game id of the job's SPEC), `pass` (0..1, default .5), `data?`, `intro?`, `passed?`, `failed?` (toasts) | always "met" on the listing (it is a pencil chip); `apply()` INSIDE the job's room opens the game as "The interview": score >= pass hires; below it sets `history.reapply = tomorrow` ("Re-apply in 1 day"); closing the game costs nothing. Applied for elsewhere it answers with a toast and a nav pin to the room. `apply()` returns `'test'`. | clockmaker: `beat` at Mr. Halloran's bench |
| `item` | `item`: an id or a list (any one) | `G.inv.has(id)` or `G.wardrobe.owns(id)` | weather_observer: `['outfit_raincoat', 'umbrella']` |
| `ref` | `who` (a cast id of story/cast.js), `rel` (default 30), and / or `flag` | `G.social.rel(who) >= rel` or `G.state.flags[flag]` (a flag another job's story or a chapter sets) | piano_tuner: Kit at 35, or `stage_arc_done` |
| `done` | `count(G) -> number`, `n` | `count(G) >= n`; the chip shows "you: have of n" | bookbinder: 3 different books owned or begun |
| `cert` | `has(G) -> bool`, or `flag` | the function, or the flag | park_ranger: `G.natatorium.level() >= 2` (a swim badge) |

`label` is the chip (short, a noun phrase); `hint` is one or two plain sentences that say HOW to get it and where. A job whose SPEC is not registered skips the test (hired as before).
Check a job both ways: `node tools/hire_check.mjs <jobId> [--meet "js that makes the requirement true"]` (listing before / after, apply before / after, the door in and out; for a test: pass path and fail path).

## 7. A new building for a job (round 2): `src/sim/quiet_places.js`
A building that cannot be entered becomes a workplace without being touched: add a row to `QUIET` (`id` = room = venue id, `job`, `name`, `asset` + `at` = which existing building, district, hours, blurb).
The module registers the venue (`VENUE_BY_ID`), finds a free spot by the building's door side, adds the poi `door:<id>` and the city interactable, and `enterRoom(id, 'door:<id>')` does the rest.
The room is a normal `room({...})` in `src/scenes/rooms/quiet_rooms.js` with `exits: [{ x, y, label: 'Exit', to: 'city' }]`; furniture in `src/art/jobs/quiet.js` (`furn.job.quiet.*`, each with a `use` spot so a station can stand at it).
