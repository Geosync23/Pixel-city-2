// planedoor_check: leaving the plane (owner msg 293): hold-and-steer into the cabin door, and a tap on the door, each from several spots in the aisle.   node tools/planedoor_check.mjs [--dist]
import { boot } from './fe_lib.mjs';
const B = await boot({ w: 390, h: 844 }); const { pg, ev } = B; let fails = 0;
const ok = (c, name, d = '') => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + name + (d ? '  [' + d + ']' : '')); };
await B.newGame(); await ev(() => { G.firstEvening.skip(); G.firstTime.setEnabled(false); }); await pg.waitForTimeout(600);
const st = () => ev(() => ({ sc: G.scene.id, x: +G.player.x.toFixed(2), y: +G.player.y.toFixed(2) }));
const scr = (x, y, z = 0) => ev(([x, y, z]) => { const r = G.cv.getBoundingClientRect(), p = G.toScreen(x, y, z); return [Math.max(12, Math.min(378, p.x + r.left)), Math.max(150, Math.min(760, p.y + r.top))]; }, [x, y, z]);   /* a thumb stays on the screen */
const enter = async (x, y) => { await ev(([x, y]) => G.go('int:airport:plane', { x, y, dir: 2 }), [x, y]); await pg.waitForTimeout(700); await ev(() => { G.cutscene = null; }); };
await enter(12, 3.5);
const door = await ev(() => { const it = G.interactables().find(i => /Leave the plane/.test(i.label || '')); return it && { x: it.x, y: it.y, spot: it.spot || null, h: it.h, range: it.range, hit: it.hit }; });
console.log('door', JSON.stringify(door), 'npcs', JSON.stringify(await ev(() => G.scene.ents.filter(e => e !== G.player && e.x > 20).map(e => ({ k: e.key || e.label, x: +e.x.toFixed(1), y: +e.y.toFixed(1), solid: !!e.solid })))));
for (const [sx, sy, name] of [[20.6, 2.6, 'from beside the attendant'], [20, 3.6, 'from the aisle below the door'], [22, 3.5, 'from the aisle past the door'], [21.5, 3.0, 'straight below the door']]) {
  await enter(sx, sy); const p0 = await st();
  // hold: a thumb aims AT the door picture (its middle, about 1 above the floor) and keeps holding
  const c = await scr(door.x, door.y - .6, 1); await pg.mouse.move(c[0], c[1]); await pg.mouse.down(); const t0 = Date.now(); let out = false;
  while (Date.now() - t0 < 7000) { await pg.waitForTimeout(150); if ((await st()).sc !== 'int:airport:plane') { out = true; break; } const p = await st(); const c2 = await scr(door.x, door.y - .6, 1); await pg.mouse.move(c2[0], c2[1]); }
  await pg.mouse.up(); const p1 = await st(); ok(out, 'HOLD on the door ' + name, 'start ' + p0.x + ',' + p0.y + ' end ' + p1.sc + ' ' + p1.x + ',' + p1.y + ' ' + (Date.now() - t0) + ' ms'); await pg.waitForTimeout(400);
  await enter(sx, sy); const c3 = await scr(door.x, door.y - .6, 1); await pg.mouse.click(c3[0], c3[1]); let o2 = false; const t1 = Date.now();
  while (Date.now() - t1 < 9000) { await pg.waitForTimeout(200); if ((await st()).sc !== 'int:airport:plane') { o2 = true; break; } }
  const p2 = await st(); ok(o2, 'TAP on the door ' + name, 'end ' + p2.sc + ' ' + p2.x + ',' + p2.y + ' ' + (Date.now() - t1) + ' ms'); await pg.waitForTimeout(400);
}
if (process.argv.includes('--shot')) { await enter(21, 3.4); await pg.screenshot({ path: 'out/shots/planedoor.png' }); }
console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await B.close(); process.exit(fails ? 1 : 0);
