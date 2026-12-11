// stations_check: the walk-up stations (owner msg 292, docs/TRAINS_REVAMP.md).   node tools/stations_check.mjs [--v]
// For each street station: the plan (which end, band start, far rows), no deck over a road, and on the nav grid: street -> tap spot reachable; platforms NOT
// reachable while the gate is shut; both platform spots reachable with the gate open; platform -> street reachable; the walk lengths.
import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, genIndex } from './artfiles.mjs';
genIndex(); const imp = f => import(pathToFileURL(path.join(ROOT, f)));
await imp('src/art/index.js'); const { getCity } = await imp('src/world/_city.js'); const { GT } = await imp('src/engine/world.js'); const { findPath } = await imp('src/engine/nav.js');
const w = getCity(), v = process.argv.includes('--v'); let fails = 0; const ok = (c, s) => { if (!c) fails++; if (!c || v) console.log((c ? '  ok   ' : '  FAIL ') + s); };
const len = p => { let L = 0; for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return L; };
const reach = (a, b) => { const p = findPath(w, a.x, a.y, b.x, b.y, { snap: 1 }); if (!p || !p.length) return null; const e = p[p.length - 1]; return Math.hypot(e[0] - b.x, e[1] - b.y) < .8 ? len(p) : null; };
for (const st of w.rail.stations) { const pl = st.walk; if (!pl) continue;
  console.log(`${st.id}: end ${pl.e > 0 ? '+' : '-'}, band from u ${pl.b}, far rows ${pl.fr}, entry width ${pl.ew}, street ${pl.g.toFixed(2)} -> mezzanine ${pl.M.toFixed(2)} -> platform ${pl.P.toFixed(2)}, platforms from u ${pl.uN} (near) / ${pl.uF} (far)`);
  let road = 0; for (const d of pl.decks) for (let y = d.y0 + .25; y < d.y1; y += .5) for (let x = d.x0 + .25; x < d.x1; x += .5) { const t = w.tileType(x, y); if (t === GT.asphalt || t === GT.tarmac) road++; }
  ok(!road, 'no deck cell over a road' + (road ? ' (' + road + ')' : ''));
  const street = { x: pl.foot.x, y: pl.foot.y }, a = reach(street, pl.tap); ok(a !== null, 'street -> tap spot at the gates' + (a ? ' (' + a.toFixed(1) + ')' : ''));
  for (const side of [1, -1]) ok(reach(street, pl.spot(side)) === null, 'gate shut: ' + (side > 0 ? 'near' : 'far') + ' platform not reachable');
  w.free(pl.gate.x0, pl.gate.y0, pl.gate.x1, pl.gate.y1);
  for (const side of [1, -1]) { const L = reach(street, pl.spot(side)); ok(L !== null, 'gate open: street -> ' + (side > 0 ? 'near' : 'far') + ' platform' + (L ? ' (' + L.toFixed(1) + ' units, ' + (L / 3.76).toFixed(0) + ' s on foot)' : '')); ok(reach(pl.spot(side), street) !== null, 'and back down'); }
  w.block(pl.gate.x0, pl.gate.y0, pl.gate.x1, pl.gate.y1);
  ok(Math.abs(w.heightAt(pl.spot(1).x, pl.spot(1).y) - pl.P) < .01 && Math.abs(w.heightAt(pl.spot(-1).x, pl.spot(-1).y) - pl.P) < .01, 'platform spots stand at platform height');
}
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
