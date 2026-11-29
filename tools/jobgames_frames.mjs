// jobgames_frames.mjs — the LATE-STATE picture audit for the job station games (docs/JOBS_OVERHAUL.md). Phone size 390 x 844, source tree, ?jobwip=1.
//   node tools/jobgames_frames.mjs <jobId> [--game id] [--level n] [--result]   (--result: also save the frames of the result veil as _r1, _r2 ... and print how long it stayed)
// For every game of the job (at its tier's level): the bot plays it at human speed while a frame of the game sheet is kept every ~300 ms. Saved:
//   out/shots/jgf_<job>_<game>_1.png  about 35 % through      _2.png  about 70 %      _3.png  the last state before the result      _4.png  after a deliberately WRONG input
// and contact sheets out/shots/jgf_<job>_sheet<k>.png (4 games per sheet; columns 35 % / 70 % / last / wrong). Needs python3 with PIL for the sheets.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
import { ROOT } from './artfiles.mjs'; import { genModules } from './modules.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const a = process.argv.slice(2), job = a.find(x => !x.startsWith('--')), val = f => { const i = a.indexOf('--' + f); return i >= 0 ? a[i + 1] : null; }, has = f => a.includes('--' + f);
if (!job) { console.log('usage: node tools/jobgames_frames.mjs <jobId> [--game id] [--level n]'); process.exit(2); }
genModules();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
function modulesOnly() { let t = fs.readFileSync(path.join(ROOT, 'src/modules.gen.js'), 'utf8'); const drop = [...t.matchAll(/import \* as (m\d+) from '(\.\/sim\/jobgames\/([^']+)\.js)';\n/g)].filter(m => m[3] !== job);
  for (const m of drop) { t = t.replace(m[0], ''); t = t.replace(`[${m[1]}, '${m[2]}'], `, '').replace(`, [${m[1]}, '${m[2]}']`, ''); } return t; }
const srv = http.createServer((req, res) => { let u = decodeURIComponent(req.url.split('?')[0]); if (u === '/') u = '/index.html'; if (u === '/src/modules.gen.js') { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(modulesOnly()); } const f = path.join(ROOT, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const errs = []; pg.on('pageerror', e => errs.push(String(e.message).slice(0, 200)));
const sleep = ms => pg.waitForTimeout(ms), M = pg.mouse, OUT = path.join(ROOT, 'out/shots'); fs.mkdirSync(OUT, { recursive: true });
await pg.goto(`http://localhost:${port}/?scene=city&t=10&jobwip=1`);
try { await pg.waitForFunction(() => !document.getElementById('load') && window.G && window.G.scene && window.G.jobGames, null, { timeout: 45000 }); } catch (e) { console.log('THE GAME DID NOT LOAD: ' + errs.slice(0, 3).join(' | ')); await br.close(); srv.close(); process.exit(1); }
await pg.evaluate(() => { try { G.firstTime.setEnabled(false); } catch (e) { } try { G.state.tips.off = 1; } catch (e) { } try { G.dev.set(true); G.dev.freeze && G.dev.freeze(true); } catch (e) { } try { G.firstEvening && G.firstEvening.skip && G.firstEvening.skip(); } catch (e) { } });
await sleep(300);
if (has('result')) await pg.evaluate(() => { window.__mgRealResult = true; });   /* the real, long result of a job game (ui/minigame.js jobResult) instead of the short test path */
const info = await pg.evaluate(j => { const s = G.jobGames.spec(j); return s ? Object.keys(s.games).map(k => ({ id: k, tier: s.games[k].tier || 1 })) : null; }, job);
if (!info) { console.log('no SPEC for ' + job); await br.close(); srv.close(); process.exit(1); }
const snap = () => pg.evaluate(() => { const c = G.minigame.MG.cur; if (!c) return null; const s = c.state(), w = s.want || {}, P = (x, y) => c.toClient(x, y), n = c.bins ? c.bins.children.length : 0; let bin = null, bin2 = null; const bc = i => { const r = c.bins.children[i].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  if (w.type === 'bin' && n > w.i) { bin = bc(w.i); if (n > 1) bin2 = bc((w.i + 1) % n); } const r = c.canvas.getBoundingClientRect();
  return { done: s.done, counting: s.counting, t: s.t, w, a: w.x !== undefined ? P(w.x, w.y) : null, b: w.tx !== undefined ? P(w.tx, w.ty) : null, via: (w.via || []).map(v => P(v[0], v[1])), bin, bin2, cv: { x: r.left, y: r.top, w: r.width, h: r.height } }; });
const frame = async () => { try { return await pg.locator('.mg').first().screenshot(); } catch (e) { return null; } };
const open = async (id, lvl) => { await pg.evaluate(([j, g, l]) => { window.__q = undefined; G.jobGames.demo(j, g, l).then(q => { window.__q = q; }, e => { window.__q = 'ERR ' + e; }); }, [job, id, lvl]); for (let i = 0; i < 300 && !(await pg.evaluate(() => !!G.minigame.MG.cur)); i++) await sleep(25); };
const close = async () => { await pg.evaluate(() => G.minigame.MG.cur && G.minigame.MG.cur.quit()); for (let i = 0; i < 60 && (await pg.evaluate(() => !!G.minigame.MG.cur)); i++) await sleep(50); await sleep(250); };
async function act(s, wrong) {
  const w = s.w, cv = s.cv, inside = p => ({ x: Math.max(cv.x + 12, Math.min(cv.x + cv.w - 12, p.x)), y: Math.max(cv.y + 12, Math.min(cv.y + cv.h - 12, p.y)) });
  if (w.type === 'tap' && s.a) { const p = wrong ? inside({ x: s.a.x + (s.a.x > cv.x + cv.w / 2 ? -90 : 90), y: s.a.y }) : s.a; await M.move(p.x, p.y); await M.down(); await sleep(40); await M.up(); }
  else if (w.type === 'drag' && s.a && s.b) { const z = wrong ? inside({ x: s.b.x + (s.b.x > cv.x + cv.w / 2 ? -80 : 80), y: s.b.y + (s.b.y > cv.y + cv.h / 2 ? -30 : 30) }) : s.b; await M.move(s.a.x, s.a.y); await M.down(); if (!wrong) for (const v of s.via) { await M.move(v.x, v.y, { steps: 6 }); await sleep(25); } await M.move(z.x, z.y, { steps: 8 }); await sleep(60); await M.up(); }
  else if (w.type === 'bin' && s.bin) { const p = wrong && s.bin2 ? s.bin2 : s.bin; await M.move(p.x, p.y); await M.down(); await M.up(); }
  else return false; return true;
}
/** play one game at human speed; -> frames [{ png, done }] */
async function play(id, lvl) {
  await open(id, lvl); const fr = []; let holding = false, last = 0, tDone = 0; const t0 = Date.now(); fr.hold = 0;
  while (Date.now() - t0 < 100000) { let png = null; if (Date.now() - last > 300) { png = await frame(); last = Date.now(); } const s = await snap(); if (!s) { if (tDone) fr.hold = Date.now() - tDone; break; } if (s.done && !tDone) { tDone = Date.now(); last = 0; } if (s.done && Date.now() - last > 140) { png = await frame(); last = Date.now(); } if (png && !s.counting) fr.push({ png, done: s.done, at: tDone ? Date.now() - tDone : 0 });
    if (s.done || s.counting) { await sleep(30); continue; } const w = s.w;
    if (holding && (w.type !== 'hold' || w.release || !w.ready)) { await M.up(); holding = false; await sleep(60); continue; } if (!w.ready) { await sleep(50); continue; }
    if (w.type === 'hold' && s.a) { if (!holding) { await M.move(s.a.x, s.a.y); await M.down(); holding = true; } else await sleep(20); continue; } if (await act(s, false)) await sleep(330); else await sleep(50); }
  if (holding) await M.up(); if (await pg.evaluate(() => !!G.minigame.MG.cur)) await close(); else await sleep(250); return fr;
}
/** open the game again, wait for the first ready want, do the wrong thing, frame it */
async function wrong(id, lvl) {
  await open(id, lvl); let png = null; const t0 = Date.now();
  while (Date.now() - t0 < 25000) { const s = await snap(); if (!s) break; if (s.counting || s.done || !s.w.ready) { await sleep(60); continue; }
    if (s.w.type === 'hold' && s.a) { await M.move(s.a.x, s.a.y); await M.down(); await sleep(6500); png = await frame(); await M.up(); break; } if (await act(s, true)) { await sleep(280); png = await frame(); break; } await sleep(60); }
  if (!png) png = await frame(); await close(); return png;
}
const only = val('game'), files = [];
for (const g of info) { if (only && g.id !== only) continue; const lvl = val('level') ? +val('level') : g.tier, fr = await play(g.id, lvl), live = fr.filter(f => !f.done), pick = q => (live.length ? live[Math.min(live.length - 1, Math.floor(live.length * q))].png : null);
  const set = [pick(.35), pick(.7), live.length ? live[live.length - 1].png : null, await wrong(g.id, lvl)], row = [];
  set.forEach((png, i) => { const f = path.join(OUT, `jgf_${job}_${g.id}_${i + 1}.png`); if (png) { fs.writeFileSync(f, png); row.push(f); } else row.push(''); }); files.push(g.id + '|' + row.join('|'));
  const res = fr.filter(f => f.done); if (has('result')) res.forEach((f, i) => fs.writeFileSync(path.join(OUT, `jgf_${job}_${g.id}_r${i + 1}.png`), f.png));
  console.log(`  ${g.id.padEnd(12)} L${lvl}  ${fr.length} frames (${live.length} in play, ${res.length} of the result at ${res.map(f => f.at).join('/')} ms; result shown about ${fr.hold} ms)`); }
if (errs.length) console.log('  page errors: ' + [...new Set(errs)].slice(0, 4).join(' | '));
await br.close(); srv.close();
const py = `
import sys
from PIL import Image, ImageDraw
job=sys.argv[1]; out=sys.argv[2]; rows=[r.split('|') for r in sys.argv[3:]]; S=0.6
for k in range(0,len(rows),4):
    part=rows[k:k+4]; ims=[[Image.open(f) if f else None for f in r[1:]] for r in part]
    hs=[max([im.size[1] for im in r if im] or [100]) for r in ims]; W=int(390*S); sheet=Image.new('RGB',(W*4,int(sum(hs)*S)+14*len(part)),'#777777'); d=ImageDraw.Draw(sheet); y=0
    for r,row,h in zip(part,ims,hs):
        d.text((4,y+1),job+' / '+r[0]+'    35% | 70% | last | wrong input',fill='#ffffff'); y+=14
        for i,im in enumerate(row):
            if im: sheet.paste(im.resize((W,int(im.size[1]*S)),Image.LANCZOS),(i*W,y))
        y+=int(h*S)
    sheet.save(out+'/jgf_'+job+'_sheet'+str(k//4+1)+'.png')
`;
try { execFileSync('python3', ['-c', py, job, OUT, ...files]); console.log(`${job}: sheets in out/shots/jgf_${job}_sheet*.png`); } catch (e) { console.log('contact sheet failed: ' + String(e.message).slice(0, 200)); }
