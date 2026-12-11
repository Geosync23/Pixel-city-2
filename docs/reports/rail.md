# Light rail — notes (headers of src/sim/rail.js, src/scenes/trainride.js, src/scenes/rooms/stations.js)
- `G.rail`: stations(), station(id) (ids hillcrest arts airport maplewood railyard central harbor oldtown; also st_<id>/station:<id>), nextTrains(id), plan(from, to), openStation(id), openTickets(), buyPass('day'|'week'),
  ride(from, to, {free, nowait}) -> Promise<bool>. `G.transit.rideTrain(from, to)` works. Events train:arrive/depart(stationId, info), ride:start/end('train', stationId).
- Scene 'train' = cutaway ride (walk around, sit, talk to passengers; parallax city by district; `G.trainRide.getOff()/skip()`).
- Room `central_station` (28x20, glass vault, kiosks via G.shop.open('stand_coffee'|'cornerstore'|'bakery'), ticket machines, piano, gates -> boarding panel). City door poi `door:central_station`.
- Art: `furn.train.*`, `furn.station.*` (arch, portal, dome, gates, counter, kiosk kind coffee|news|flowers|bakery, info, clock, pillar, planter, piano, medallion, shaft) in src/art/rail_interior/.
- Pattern worth copying for other transit-like rides (e.g. an airport tram): the ride scene in src/scenes/trainride.js + parallax backdrop in src/scenes/_trainbg.js.

## Walk-up stations (Stage 144, 2026-12-11; owner msgs 292 + 294)
- Layout per side (station.walk.sides[0] near = plaza side, [1] far; frame: u along the track toward the stair end `e`, v = distance out from the centre line): platform u -13..pe (v 3..6, z P), landing pe..pe+2 with the gate line pe..pe+.5, stair pe+2..pe+14 (v 3..vo; vo 6 or 5) down to the street height g; portal = the last half unit (walking into it puts the player on the upper level), apron = the street in front.
- Upper level: world.addDeck / world.upper / upBlock / sealDecks / addApron (src/engine/world.js). Char.lv 1 = on it. world.route (sim/stations.js) turns a walk that changes level, or goes to the other side's platform, into: down this stair, over the street, up that stair.
- G.stations: plan, list, inPaid, sideOf(id, dir), platform(id, dir), guide(id, dir) -> stage 'stairs' | 'gate' | 'platform', tap(id, to?, side?), openGate, boarding, board, arrive, tapped, walkTo. State G.state.rail.tap = { station, side, to, dir, t, arrived? }; a tap is spent when you are back in the street more than 4 units from that stair foot.
- The panel at a turnstile shows only that platform's direction (rail.plan(from, to, t, only); openStation opts.gate.dir).
- Art: src/art/transit/_walkup.js; object keys 'stn_<station>_<n|f><piece>' (keys are sprite cache keys: they must be unique per picture). Flaps: two objects per lane, `hidden` swapped by setGate.
- Draw order: thin pieces (rails, balustrades, signs) are objects of their own; nothing may span across the viaduct in one box.
- Checks: tools/stations_check.mjs; tools/railpath_check.mjs skips custom:stn_.
