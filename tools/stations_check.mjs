// stations_check: the walk-up stations (owner msg 292, docs/TRAINS_REVAMP.md).   node tools/stations_check.mjs [--v]
// For each street station: the plan (which end, band start), the stair foot on the ground, and on the UPPER level's nav grid: street -> tap spot reachable; platforms NOT
// reachable while the gate is shut; both platform spots reachable with the gate open; platform -> street reachable; the walk lengths.
import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, genIndex } from './artfiles.mjs';
genIndex(); const imp = f => import(pathToFileURL(path.join(ROOT, f)));
await imp('src/art/index.js'); const { getCity } = await imp('src/world/_city.js'); const { GT } = await imp('src/engine/world.js'); const { findPath } = await imp('src/engine/nav.js');
const w = getCity(), v = process.argv.includes('--v'); let fails = 0; const ok = (c, s) => { if (!c) fails++; if (!c || v) console.log((c ? '  ok   ' : '  FAIL ') + s); };
const len = p => { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; };
const U = w.upper, reach = (a, b, W = U) => { const p = findPath(W, a.x, a.y, b.x, b.y, { snap: 1 }); if (!p || !p.length) return null; const e = p[p.length - 1]; return Math.hypot(e[0] - b.x, e[1] - b.y) < .8 ? len(p) : null; };
for (const st of w.rail.stations) { const pl = st.walk; if (!pl) continue;
  for (const sd of pl.sides) { const nm = sd.side > 0 ? 'near' : 'far ';
    console.log(`${st.id} ${nm}: end ${sd.e > 0 ? '+' : '-'}, platform to u ${sd.pe}, stair ${sd.vo - 3} wide, street ${sd.g.toFixed(2)} -> platform ${pl.P.toFixed(2)}${sd.forced ? '  FORCED (no free ground found)' : ''}`);
    ok(!sd.forced, 'a free strip of ground for the stair'); ok(!w.isBlocked(sd.in.x, sd.in.y) && !w.isBlocked(sd.out.x, sd.out.y), 'on the ground: the stair foot is free');
    const a = reach(sd.out, sd.tap); ok(a !== null, 'street -> tap spot at the turnstiles' + (a ? ' (' + a.toFixed(1) + ' units, ' + (a / 3.76).toFixed(0) + ' s)' : ''));
    ok(reach(sd.out, sd.spot) === null, 'gate shut: platform not reachable'); w.upBlock(sd.gate, 0); const L = reach(sd.out, sd.spot); ok(L !== null, 'gate open: street -> platform' + (L ? ' (' + L.toFixed(1) + ' units)' : '')); ok(reach(sd.spot, sd.out) !== null, 'platform -> street');
    ok(reach(sd.spot, pl.side(-sd.side).spot) === null, 'no way across upstairs'); w.upBlock(sd.gate, 1);
    ok(Math.abs(U.heightAt(sd.spot.x, sd.spot.y) - pl.P) < .01, 'platform spot stands at platform height'); }
  const X = reach(pl.sides[0].out, pl.sides[1].out, w); ok(X !== null, 'on the street: near stair foot -> far stair foot' + (X ? ' (' + X.toFixed(1) + ' units, ' + (X / 3.76).toFixed(0) + ' s)' : ''));
}
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
