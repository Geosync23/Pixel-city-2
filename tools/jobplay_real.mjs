// jobplay_real.mjs — REAL-PLAY driver for a job shift (docs/JOBS_OVERHAUL.md). Phone size 390 x 844, ?jobwip=1, source tree.
//   node tools/jobplay_real.mjs <jobId> [--level n] [--max seconds] [--quiet]
// Hires + clocks in through the game's own flow (G.jobs.debugStart(job, level, { story: true }): the beat, the clock-in card and the pay card as a player sees them),
// then plays the shift ONLY through what a player can do: taps the HUD ticket (the same onclick a finger hits), lets the character WALK at normal speed, plays every
// station game through want() with real pointer events at human pace (no MG.cur.fast, no debugPlay, no G.advance), closes cards, until the pay card.
// Writes out/realplay/<job>_L<n>.json (the report) and out/shots/rp_<job>_L<n>_<k>_<phase>.png at every phase change and at the pay card.
// The report: real seconds, seconds per state (play / walk / task / card / idle = empty HUD / wait), station games, tickets missed, every toast, every stretch
// longer than 8 s in which nothing could be done, steps that could not be started (after 25 s the driver says so and uses debugStep to get past), page errors.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { ROOT } from './artfiles.mjs'; import { genModules } from './modules.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const a = process.argv.slice(2), job = a.find(x => !x.startsWith('--') && isNaN(+x)), val = f => { const i = a.indexOf('--' + f); return i >= 0 ? a[i + 1] : null; }, lvl = +(val('level') || 2), MAX = +(val('max') || 1500), quietLog = a.includes('--quiet');
if (!job) { console.log('usage: node tools/jobplay_real.mjs <jobId> [--level n] [--max seconds]'); process.exit(2); }
genModules();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
const srv = http.createServer((req, res) => { let u = decodeURIComponent(req.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(ROOT, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
await pg.addInitScript(() => { window.__mgRealResult = true; });
const TEACH = process.argv.includes('--teach'); if (TEACH) await pg.addInitScript(() => { window.__jobTeach = true; });   /* --teach: the round-2 tutorial as a player gets it (teach cards, practice play, training day) */   /* the result of a station game as a player gets it (stars in the hint strip, held about 3 s) */
const errs = []; pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 240)); }); pg.on('pageerror', e => errs.push(String(e.stack || e.message).slice(0, 300)));
const sleep = ms => pg.waitForTimeout(ms), log = s => { if (!quietLog) console.log(s); };
const boot = async t => { await pg.goto(`http://localhost:${port}/?scene=city&t=${t}&jobwip=1`); await pg.waitForFunction(() => !document.getElementById('load') && window.G && window.G.scene && window.G.jobGames, null, { timeout: 60000 }); };
await boot(10);
const start = await pg.evaluate(j => { const r = G.jobs.job(j); return r ? r.shifts.start : null; }, job);
if (start === null) { console.log('unknown job ' + job); await br.close(); srv.close(); process.exit(1); }
await boot(start % 24);
await pg.evaluate(() => { try { G.firstTime.setEnabled(false); } catch (e) { } try { G.state.tips.off = 1; } catch (e) { } try { G.firstEvening && G.firstEvening.skip && G.firstEvening.skip(); } catch (e) { }
  window.__toasts = []; const seen = new WeakSet(); setInterval(() => { const b = document.getElementById('toasts'); if (!b) return; for (const c of b.children) if (!seen.has(c)) { seen.add(c); window.__toasts.push([Math.round(performance.now()), c.textContent.slice(0, 160)]); } }, 150); });
fs.mkdirSync(path.join(ROOT, 'out/shots'), { recursive: true }); fs.mkdirSync(path.join(ROOT, 'out/realplay'), { recursive: true });
const tag = `${job}_L${lvl}${a.includes("--hall") ? "_hall" : ""}`; let shotN = 0; const shot = async name => { try { await pg.screenshot({ path: path.join(ROOT, 'out/shots', `rp_${tag}_${shotN++}_${String(name).replace(/[^a-z0-9]+/gi, '_').slice(0, 24)}.png`) }); } catch (e) { /* closing */ } };

const HALL = a.includes('--hall');   /* --hall: hired beforehand, the player walks into the job's deskRoom (the station hall) on a shift day and the game clocks them in itself */
if (HALL) await pg.evaluate(([j, l]) => { const J = G.state.jobs || (G.state.jobs = {}), t = G.state.t, job = G.jobs.job(j); J.job = { id: j, level: l, points: 0, hiredDay: Math.floor(t / 1440) - 1, from: t - 900, shifts: 0, streak: 0, warnings: 0, lastDay: -1, offWeek: -1 }; window.__in = undefined; G.go('int:' + job.deskRoom).then(() => setTimeout(() => { window.__in = G.jobs.onShift(); }, 2500)); }, [job, lvl]);
else await pg.evaluate(([j, l]) => { window.__in = undefined; G.jobs.debugStart(j, l, { story: true }).then(r => { window.__in = !!r; }, e => { window.__in = 'ERR ' + e; }); }, [job, lvl]);
/* what is on screen right now */
const look = () => pg.evaluate(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && getComputedStyle(e).visibility !== 'hidden'; };
  const btns = [...document.querySelectorAll('.modal .win button, .jsc button, .js-choice button, .js-opts button, .dlg button')].filter(vis).map(b => ({ t: (b.textContent || '').trim().slice(0, 60), x: b.getBoundingClientRect().left + b.getBoundingClientRect().width / 2, y: b.getBoundingClientRect().top + b.getBoundingClientRect().height / 2 }));
  const h = G.jobs.onShift() ? G.jobs.hud() : null, c = G.minigame.MG.cur, p = G.player, tk = document.querySelector('.jh-tk'), o = h && h.orders && h.orders[0], cur = o && o.steps.find(s => s.cur);
  let story = false; try { story = !!(G.jobStory && G.jobStory.active && G.jobStory.active()); } catch (e) { story = false; }
  return { on: !!G.jobs.onShift(), game: c ? { title: c.def.title, id: c.def.jobGame || '' } : null, btns, modal: G.modal || 0, story, cut: !!G.cutscene, busy: G.busy ? { label: G.busy.label, job: !!G.busy.jobTask } : null, moving: !!(p.moving || (p.path && p.path.length)), px: +p.x.toFixed(1), py: +p.y.toFixed(1), scene: G.scene && G.scene.id,
    plan: h && h.plan ? h.plan.name : '', n: h ? h.orders.length : 0, title: o ? o.title : '', step: cur ? cur.name : '', color: cur ? cur.color : null, oid: o ? o.id : 0, tk: tk && vis(tk) ? { x: tk.getBoundingClientRect().left + 60, y: tk.getBoundingClientRect().top + 14 } : null, missed: (G.state.jobs.shift || {}).missed || 0, clock: G.now().clock, last: !G.jobs.onShift() && G.jobs.lastSummary ? !!G.jobs.lastSummary() : false, sheet: (() => { const r = G.minigame.sheetRect && G.minigame.sheetRect(); return r ? Math.round(r.top) : null; })(), psy: (() => { try { const q = G.toScreen(p.x, p.y, 1); return Math.round(q.y); } catch (e) { return null; } })() };
});
const snap = () => pg.evaluate(() => { const c = G.minigame.MG.cur; if (!c) return null; const s = c.state(), w = s.want || {}, P = (x, y) => c.toClient(x, y); let bin = null; if (w.type === 'bin' && c.bins && c.bins.children[w.i]) { const r = c.bins.children[w.i].getBoundingClientRect(); bin = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  return { done: s.done, counting: s.counting, w, a: w.x !== undefined ? P(w.x, w.y) : null, b: w.tx !== undefined ? P(w.tx, w.ty) : null, via: (w.via || []).map(v => P(v[0], v[1])), bin }; });
const M = pg.mouse; let holding = false, lastAct = 0, doneAt = 0, resShots = 0;
/* one human-paced input into the open game (called every loop tick while a game is open) */
async function gameTick() {
  const s = await snap(); if (!s) { if (holding) { await M.up(); holding = false; } return; } if (s.done) {   /* the result is up: a player reads it for a moment (1.2 s), then taps it away */
    if (!doneAt) doneAt = Date.now(); else if (doneAt > 0 && Date.now() - doneAt > 1200) { if (resShots++ < 2) await shot('result'); const q = await pg.evaluate(() => { const c = G.minigame.MG.cur; return c ? c.toClient(8, 8) : null; }); if (q) { await M.move(q.x, q.y); await M.down(); await M.up(); } doneAt = -1; }
    return; }
  doneAt = 0; if (s.counting) return; const w = s.w;
  if (holding && (w.type !== 'hold' || w.release || !w.ready)) { await M.up(); holding = false; lastAct = Date.now(); return; }
  if (!w.ready) return; const since = Date.now() - lastAct;
  if (w.type === 'hold' && s.a) { if (!holding && since > 250) { await M.move(s.a.x, s.a.y); await M.down(); holding = true; } return; }
  if (since < 380) return;   /* a person needs a moment between two inputs (timing games tell us the moment through ready) */
  if (w.type === 'tap' && s.a) { await M.move(s.a.x, s.a.y); await M.down(); await sleep(30); await M.up(); }
  else if (w.type === 'drag' && s.a && s.b) { await M.move(s.a.x, s.a.y); await M.down(); for (const v of s.via) await M.move(v.x, v.y, { steps: 6 }); await M.move(s.b.x, s.b.y, { steps: 8 }); await sleep(30); await M.up(); }
  else if (w.type === 'bin' && s.bin) { await M.move(s.bin.x, s.bin.y); await M.down(); await M.up(); } lastAct = Date.now();
}
const R = { job, level: lvl, secs: {}, games: {}, toasts: [], stalls: [], stuck: [], covered: [], cards: [], phases: [], errors: [] }, add = (k, dt) => { R.secs[k] = (R.secs[k] || 0) + dt; };
const t0 = Date.now(); let home = '', away = {}, gameAt = 0, covChecked = true, lastTitle = '', gshot = 0, gshots = 0, prev = Date.now(), phase = '', gameOpen = '', stallAt = 0, stallWhat = '', stepKey = '', stepSince = Date.now(), hallAt = 0, lastTap = 0, taps = 0, ended = false, sawShift = false, cardClicks = 0;
while ((Date.now() - t0) / 1000 < MAX) {
  if (TEACH) { const jt = await pg.$('.jt-go'); if (jt) { R.teach = (R.teach || 0) + 1; (R.teachCards = R.teachCards || []).push(await pg.evaluate(() => (document.querySelector('.jt') || {}).innerText || '')); if (R.teach <= 3) await shot('teach'); await sleep(1200); await jt.click().catch(() => 0); await sleep(300); continue; } }
  const s = await look(), now = Date.now(), dt = (now - prev) / 1000; prev = now; let state = 'wait';
  if (HALL && s.on && !s.game && !s.modal && !s.story && !s.moving && s.scene !== await pg.evaluate(j => G.jobs.roomOf(G.jobs.job(j)), job) && now - hallAt > 4000) {   /* in the hall: note the guide, then take the way the pin shows */
    hallAt = now; const nav = await pg.evaluate(() => { const c = G.navGoals.current && G.navGoals.current(); return c ? { id: c.id, label: c.label, room: c.room } : null; }); (R.hall = R.hall || []).push([Math.round((now - t0) / 1000), s.scene, nav]); if (R.hall.length === 1) await shot('hall');
    await pg.evaluate(() => { const it = (G.scene.interactables || []).find(i => /Platforms/i.test(i.label || '')); if (it) G.useInteractable(it); }); }
  if (s.on && !home) home = s.scene;
  if (s.on) sawShift = true; if (s.on && s.title && s.title !== lastTitle) { lastTitle = s.title; (R.tickets = R.tickets || []).push(s.title); }
  if (s.on && s.plan && s.plan !== phase) { phase = s.plan; R.phases.push([Math.round((now - t0) / 1000), phase, s.clock]); log(`  ${((now - t0) / 1000).toFixed(0)}s  phase: ${phase} (${s.clock})`); await shot(phase); }
  if (gshot && now > gshot) { gshot = 0; await shot('game_' + gameOpen); }
  if (s.game) { state = 'play'; if (gameOpen !== s.game.title) { gameOpen = s.game.title; if (gshots++ < 4 || (home && s.scene !== home && !away[s.game.title])) { gshot = now + 1500; if (home && s.scene !== home) away[s.game.title] = 1; } const id = s.game.id || s.game.title; R.games[id] = (R.games[id] || 0) + 1; gameAt = now; covChecked = false; }
    if (!covChecked && now - gameAt > 1600) { covChecked = true; if (s.sheet !== null && s.psy !== null && s.psy > s.sheet + 6) R.covered.push([s.game.id || s.game.title, 'player at y ' + s.psy + ' under the sheet (top ' + s.sheet + ')']); } await gameTick(); }
  else { gameOpen = ''; if (holding) { await M.up(); holding = false; }
    if (!s.on && sawShift) { await sleep(700); await shot('paycard'); R.payCardButtons = s.btns.map(b => b.t); ended = true; state = 'card'; }
    else if (s.btns.length) { state = 'card'; if (now - lastTap > 900) { const old = s.btns.find(q => q.t === 'Auto'); if (old) R.oldPlay = (R.oldPlay || 0) + 1;   /* the job's old PLAY (the pink ticket, a DOM game the driver cannot play): take its Auto */
        const b = old || s.btns.find(q => /work the shift/i.test(q.t)) || s.btns.find(q => !/^x$|skip|auto|end shift|sure/i.test(q.t)) || s.btns[0]; R.cards.push(b.t); cardClicks++; await M.move(b.x, b.y); await M.down(); await sleep(40); await M.up(); lastTap = Date.now(); if (!s.on && sawShift && s.last) { ended = true; } } }
    else if (s.story || s.cut || s.modal) { state = 'card'; if (now - lastTap > 650) {   /* a story beat: pick the first wide choice button, else tap the dialogue box to go on */
        const c = await pg.evaluate(() => { const au = [...document.querySelectorAll('button')].find(e => e.textContent.trim() === 'Auto' && !e.closest('.mg') && e.getBoundingClientRect().width > 4); if (au) { const r = au.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, t: 'Auto', old: 1 }; }
          const b = [...document.querySelectorAll('button')].map(e => [e, e.getBoundingClientRect()]).filter(q => q[1].width > 180 && q[1].top > 300 && q[1].height > 20 && getComputedStyle(q[0]).visibility !== 'hidden')[0]; return b ? { x: b[1].left + b[1].width / 2, y: b[1].top + b[1].height / 2, t: b[0].textContent.trim().slice(0, 50) } : null; });
        if (c) R.cards.push(c.t); if (c && c.old) R.oldPlay = (R.oldPlay || 0) + 1; await M.move(c ? c.x : 195, c ? c.y : 690); await M.down(); await sleep(30); await M.up(); lastTap = Date.now(); } }
    else if (!s.on) { if (sawShift) { ended = true; } state = 'card'; }
    else if (s.busy) state = s.busy.job ? 'task' : 'wait';
    else if (s.moving) state = 'walk';
    else if (!s.n) state = 'idle';
    else { state = 'wait'; const key = s.oid + '|' + s.step; if (key !== stepKey) { stepKey = key; stepSince = now; }
      if (now - lastTap > 1300) { taps++; lastTap = now;
        /* the HUD ticket, exactly as a finger: a real click on .jh-tk. A colored step (several marked fixtures) is tapped in the room instead. */
        if (s.color) await pg.evaluate(col => { const it = (G.scene.interactables || []).find(i => i._o && i._color === col) || (G.scene.interactables || []).find(i => i._o); if (it) G.useInteractable(it); }, s.color);
        else if (s.tk) { await M.move(s.tk.x, s.tk.y); await M.down(); await sleep(30); await M.up(); }
        else await pg.evaluate(id => G.jobs.goStep(id), s.oid);
        /* the ticket is somewhere else: do what the toast says, the way a player would (the exit mat / the workplace door) */
        await sleep(200); const hint = await pg.evaluate(() => { const t = window.__toasts[window.__toasts.length - 1]; return t && performance.now() - t[0] < 1500 ? t[1] : ''; });
        if (/Head out into the city/i.test(hint)) { await pg.evaluate(() => { const it = (G.scene.interactables || []).find(i => i.exit); if (it) G.useInteractable(it); }); R.exits = (R.exits || 0) + 1; }
        else if (/Back at the workplace/i.test(hint)) { await pg.evaluate(j => { const job = G.jobs.job(j), poi = 'door:' + job.venue, it = (G.scene.interactables || []).find(i => i.poi && (i.poi === poi || i.poi.id === poi)); if (it) G.useInteractable(it); else window.__toasts.push([performance.now(), 'DRIVER: no door interactable for ' + poi]); }, job); R.enters = (R.enters || 0) + 1; } }
      if (now - stepSince > 25000) { R.stuck.push([Math.round((now - t0) / 1000), s.title + ' > ' + s.step, s.scene]); log(`  STUCK ${s.title} > ${s.step} in ${s.scene}`); R.stuck[R.stuck.length - 1].push(await pg.evaluate(() => { const p = G.player, its = (G.scene.interactables || []).filter(i => i._o).map(i => ({ x: i.x, y: i.y, spot: i.spot || null, label: i.label, go: p.goTo(G.world, i.spot ? i.spot.x : i.x, i.spot ? i.spot.y : i.y, { snap: 8 }) })); return { px: p.x, py: p.y, its, n: (G.scene.interactables || []).length }; })); await shot('stuck'); await pg.evaluate(() => { try { G.jobs.debugStep(); } catch (e) { /* gone */ } }); stepSince = now; } } }
  if (state !== 'wait' && state !== 'idle') { stepSince = now; }
  /* a stretch where nothing can be done: empty HUD, or waiting without walking / working / playing */
  const dead = state === 'idle' || (state === 'wait' && !s.moving); if (dead) { if (!stallAt) { stallAt = now; stallWhat = state + (s.n ? ': ' + s.step : ': empty HUD') + ' (' + s.plan + ')'; } } else if (stallAt) { if (now - stallAt > 8000) R.stalls.push([Math.round((stallAt - t0) / 1000), Math.round((now - stallAt) / 1000), stallWhat]); stallAt = 0; }
  add(state, dt); R.missed = s.missed || R.missed || 0;
  if (ended) break; await sleep(state === 'play' ? 45 : 160);
}
await sleep(300);
const fin = await pg.evaluate(() => { const s = G.jobs.lastSummary && G.jobs.lastSummary(); return { toasts: window.__toasts, sum: s ? { score: s.score, pay: s.pay, tasks: s.tasks, card: s.card ? { must: s.card.mustDone + '/' + s.card.must, goals: s.card.goals.map(g => (g.ok ? 'Y ' : 'n ') + g.text), games: s.card.games.map(g => g.id + ' x' + g.n + ' ' + g.avg.toFixed(2)) } : null } : null, on: !!G.jobs.onShift(), hold: G.clockHold || 0 }; });
R.real = Math.round((Date.now() - t0) / 1000); R.ended = ended; R.toasts = fin.toasts.map(t => t[1]); R.summary = fin.sum; R.stillOn = fin.on; R.clockHold = fin.hold; R.errors = [...new Set(errs)].slice(0, 12); for (const k in R.secs) R.secs[k] = Math.round(R.secs[k]);
fs.writeFileSync(path.join(ROOT, 'out/realplay', tag + '.json'), JSON.stringify(R, null, 1));
const ng = Object.values(R.games).reduce((x, y) => x + y, 0);
console.log(`${tag}: ${ended ? 'pay card' : 'NOT FINISHED'} after ${(R.real / 60).toFixed(1)} min · games ${ng} · play ${R.secs.play || 0}s walk ${R.secs.walk || 0}s task ${R.secs.task || 0}s card ${R.secs.card || 0}s idle ${R.secs.idle || 0}s wait ${R.secs.wait || 0}s · missed ${R.missed} · stalls>8s ${R.stalls.length} · stuck ${R.stuck.length} · covered ${R.covered.length} · toasts ${R.toasts.length} · errors ${R.errors.length}${fin.sum ? ` · score ${fin.sum.score} pay $${fin.sum.pay}${fin.sum.card ? ' must ' + fin.sum.card.must : ''}` : ''}`);
await br.close(); srv.close();
