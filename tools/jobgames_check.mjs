// jobgames_check.mjs — the test bot for the JOB GAMES (docs/JOBS_OVERHAUL.md section 6). Phone size 390 x 844, real pointer events.
//   node tools/jobgames_check.mjs <jobId> [--game id] [--level n] [--all] [--shots] [--noshift] [--nogames] [--dist] [--slow]
//   default: serves the SOURCE tree (no build needed). --dist: the built dist/index.html.
//   per game, at its tier's level and at level 4 (--all: every level from its tier; --level n: only n):
//     bot  : plays by want() -> must end, score >= .8        idle : nobody touches it (clock x12) -> must end inside 60 game-s, score <= .5        auto : the Auto button -> .6
//   per level 1..4 (or --level): a whole shift, every ticket's game played by the bot -> every phase reached, must tickets done, a pay card, no page errors.
//   --shots: out/shots/jg_<job>_<game>_L<n>.png (the game sheet only, as the game starts). Exit code 1 on any FAIL.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { ROOT } from './artfiles.mjs'; import { genModules } from './modules.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const a = process.argv.slice(2), job = a.find(x => !x.startsWith('--')), has = f => a.includes('--' + f), val = f => { const i = a.indexOf('--' + f); return i >= 0 ? a[i + 1] : null; };
if (!job) { console.log('usage: node tools/jobgames_check.mjs <jobId> [--game id] [--level n] [--all] [--shots] [--noshift] [--nogames] [--dist]'); process.exit(2); }
const dist = has('dist'); if (!dist) genModules();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
const base = dist ? path.join(ROOT, 'dist') : ROOT;
/* source mode: only THIS job's file of src/sim/jobgames/ is loaded, so another worker's half-written job file cannot break your test */
function modulesOnly() { let t = fs.readFileSync(path.join(ROOT, 'src/modules.gen.js'), 'utf8'); const drop = [...t.matchAll(/import \* as (m\d+) from '(\.\/sim\/jobgames\/([^']+)\.js)';\n/g)].filter(m => m[3] !== job);
  for (const m of drop) { t = t.replace(m[0], ''); t = t.replace(`[${m[1]}, '${m[2]}'], `, '').replace(`, [${m[1]}, '${m[2]}']`, ''); } return t; }
const srv = http.createServer((req, res) => { let u = decodeURIComponent(req.url.split('?')[0]); if (u === '/') u = '/index.html'; if (!dist && u === '/src/modules.gen.js') { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(modulesOnly()); } const f = path.join(base, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
let errs = []; pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); }); pg.on('pageerror', e => errs.push(String(e.stack || e.message).slice(0, 400)));
let fails = 0; const FAIL = s => { fails++; console.log('  FAIL ' + s); };
const sleep = ms => pg.waitForTimeout(ms);
async function boot() {
  await pg.goto(`http://localhost:${port}/?scene=city&t=10&jobwip=1`);
  try { await pg.waitForFunction(() => !document.getElementById('load') && window.G && window.G.scene && window.G.jobGames, null, { timeout: 45000 }); }
  catch (e) { console.log('THE GAME DID NOT LOAD. Page errors:\n' + ([...new Set(errs)].slice(0, 6).join('\n') || '(none reported: a syntax error in a module? run: node --check <your file>)')); await br.close(); srv.close(); process.exit(1); }
  await pg.evaluate(() => { try { G.firstTime.setEnabled(false); } catch (e) { } try { G.state.tips.off = 1; } catch (e) { } try { G.dev.set(true); G.dev.freeze && G.dev.freeze(true); } catch (e) { } try { G.firstEvening && G.firstEvening.skip && G.firstEvening.skip(); } catch (e) { } });
  await sleep(300);
}
const snap = () => pg.evaluate(() => { const c = G.minigame.MG.cur; if (!c) return null; const s = c.state(), w = s.want || {}, P = (x, y) => c.toClient(x, y); let bin = null; if (w.type === 'bin' && c.bins && c.bins.children[w.i]) { const r = c.bins.children[w.i].getBoundingClientRect(); bin = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  return { done: s.done, counting: s.counting, t: s.t, w, a: w.x !== undefined ? P(w.x, w.y) : null, b: w.tx !== undefined ? P(w.tx, w.ty) : null, via: (w.via || []).map(v => P(v[0], v[1])), bin }; });
/** drive the open game. mode 'bot' | 'idle' | 'auto'. shot = file name or null. -> { ended, sec } */
async function drive(mode, shot) {
  const t0 = Date.now(); let holding = false, shotDone = !shot, acts = 0; const M = pg.mouse;
  for (let i = 0; i < 400 && !(await pg.evaluate(() => !!G.minigame.MG.cur)); i++) await sleep(25);
  if (!(await pg.evaluate(() => !!G.minigame.MG.cur))) return { ended: false, sec: 0, none: true };
  if (mode === 'auto') { await sleep(1100); await pg.evaluate(() => G.minigame.MG.cur && G.minigame.MG.cur.auto()); }
  if (mode === 'idle') await pg.evaluate(() => { G.minigame.MG.cur.fast = 12; });
  const limit = mode === 'idle' ? 14000 : 120000;
  while (Date.now() - t0 < limit) {
    const s = await snap(); if (!s) { if (holding) await M.up(); return { ended: true, sec: (Date.now() - t0) / 1000, acts }; }
    if (!shotDone && mode === 'bot' && !s.counting && s.t > .25) { shotDone = true; try { await pg.locator('.mg').first().screenshot({ path: shot }); } catch (e) { /* closing */ } }
    if (mode !== 'bot' || s.done || s.counting) { await sleep(60); continue; }
    const w = s.w;
    if (holding && (w.type !== 'hold' || w.release || !w.ready)) { await M.up(); holding = false; acts++; await sleep(30); continue; }
    if (!w.ready) { await sleep(40); continue; }
    if (w.type === 'tap' && s.a) { await M.move(s.a.x, s.a.y); await M.down(); await sleep(20); await M.up(); acts++; await sleep(has('slow') ? 220 : 70); }
    else if (w.type === 'drag' && s.a && s.b) { await M.move(s.a.x, s.a.y); await M.down(); for (const v of s.via) await M.move(v.x, v.y, { steps: 5 }); await M.move(s.b.x, s.b.y, { steps: 6 }); await sleep(20); await M.up(); acts++; await sleep(has('slow') ? 220 : 70); }
    else if (w.type === 'hold' && s.a) { if (!holding) { await M.move(s.a.x, s.a.y); await M.down(); holding = true; } else await sleep(16); }
    else if (w.type === 'bin' && s.bin) { await M.move(s.bin.x, s.bin.y); await M.down(); await M.up(); acts++; await sleep(90); }
    else await sleep(40);
  }
  if (holding) await M.up(); await pg.evaluate(() => G.minigame.MG.cur && G.minigame.MG.cur.quit()); return { ended: false, sec: (Date.now() - t0) / 1000, acts };
}
async function demo(id, lvl, mode, shot) {
  await pg.evaluate(([j, g, l]) => { window.__q = undefined; G.jobGames.demo(j, g, l).then(q => { window.__q = q; }, e => { window.__q = 'ERR ' + e; }); }, [job, id, lvl]);
  const r = await drive(mode, shot); for (let i = 0; i < 80 && (await pg.evaluate(() => window.__q)) === undefined; i++) await sleep(50);
  r.q = await pg.evaluate(() => window.__q); return r;
}

await boot();
const info = await pg.evaluate(j => { const s = G.jobGames.spec(j); if (!s) return null; return { games: Object.keys(s.games).map(k => ({ id: k, tier: s.games[k].tier || 1, title: s.games[k].title, tall: !!s.games[k].tall })), tiers: s.tiers.map(t => t.name), goals: (s.goals || []).length, live: !!G.jobGames.live(j),
  /* ROUND 2 (docs/JOBS_OVERHAUL.md 9.1): the tutorial content */
  noTeach: Object.keys(s.games).filter(k => { const t = s.games[k].teach; return !t || !t.by || !Array.isArray(t.lines) || t.lines.length < 2 || t.lines.length > 4 || t.lines.some(l => l.length > 64); }),
  firstDay: !!(s.firstDay && s.firstDay.by && s.firstDay.hello && s.firstDay.phases), noWelcome: s.tiers.slice(1).filter(t => !t.welcome || !t.welcome.text).map(t => t.name) }; }, job);
if (!info) { console.log(`no SPEC registered for "${job}" (registered: ${await pg.evaluate(() => G.jobGames.list().join(', '))})`); if (errs.length) console.log(errs.slice(0, 5).join('\n')); await br.close(); srv.close(); process.exit(1); }
console.log(`${job}: ${info.games.length} games · tiers ${info.tiers.join(' / ')} · ${info.goals} goals`);
const R2 = [info.noTeach.length ? 'games without a valid teach (by + 2-4 lines of at most 64 characters): ' + info.noTeach.join(', ') : '', info.firstDay ? '' : 'no SPEC.firstDay { by, hello, phases }', info.noWelcome.length ? 'no tier welcome: ' + info.noWelcome.join(', ') : ''].filter(Boolean);
if (R2.length) console.log('  ROUND 2 tutorial content missing: ' + R2.join(' · ') + (process.argv.includes('--strict') ? '' : '   (a warning for now; --strict makes it a failure)'));
if (R2.length && process.argv.includes('--strict')) FAIL('round 2 tutorial content: ' + R2.join(' · '));
{ const t = [1, 2, 3].map(n => info.games.filter(g => g.tier === n).length); if (info.games.length < 6) FAIL(`only ${info.games.length} games (6-8 wanted)`); if (t[0] < 3) FAIL(`tier 1 has ${t[0]} games (3+ wanted)`); if (t[1] < 2) FAIL(`tier 2 adds ${t[1]} games (2+ wanted)`); if (t[2] < 2) FAIL(`tier 3 adds ${t[2]} games (2+ wanted)`); if (info.goals < 5) FAIL(`${info.goals} goals (5+ wanted)`); }
const only = val('game'), L = val('level') ? [+val('level')] : null;
if (!has('nogames')) for (const g of info.games) {
  if (only && g.id !== only) continue; const levels = L || (has('all') ? [1, 2, 3, 4].filter(n => n >= g.tier) : [...new Set([g.tier, 4])]);
  for (const lvl of levels) {
    const e0 = errs.length, shot = has('shots') ? path.join(ROOT, 'out/shots', `jg_${job}_${g.id}_L${lvl}.png`) : null; if (shot) fs.mkdirSync(path.dirname(shot), { recursive: true });
    const b = await demo(g.id, lvl, 'bot', shot), i = lvl === levels[0] ? await demo(g.id, lvl, 'idle') : null, au = lvl === levels[0] ? await demo(g.id, lvl, 'auto') : null;
    const f = v => (typeof v === 'number' ? v.toFixed(2) : String(v));
    console.log(`  ${g.id.padEnd(12)} T${g.tier} L${lvl}  bot ${f(b.q)} in ${b.sec.toFixed(0)}s (${b.acts} inputs)${i ? `  idle ${f(i.q)}` : ''}${au ? `  auto ${f(au.q)}` : ''}`);
    if (b.none) FAIL(`${g.id} L${lvl}: the game did not open`); else { if (!b.ended) FAIL(`${g.id} L${lvl}: the bot run did not end in 120 s (want() stuck?)`); else if (!(b.q >= .8)) FAIL(`${g.id} L${lvl}: bot scored ${f(b.q)} (< .8): want() does not lead to a good result`); if (b.sec > 75) FAIL(`${g.id} L${lvl}: took ${b.sec.toFixed(0)} s (15-40 wanted)`); }
    if (i) { if (!i.ended) FAIL(`${g.id} L${lvl}: untouched, it did not end inside 60 game-seconds`); else if (!(i.q <= .5)) FAIL(`${g.id} L${lvl}: untouched it scored ${f(i.q)} (> .5)`); }
    if (au && !(au.q > .55 && au.q < .65)) FAIL(`${g.id} L${lvl}: Auto gave ${f(au.q)}`);
    if (errs.length > e0) FAIL(`${g.id} L${lvl}: page errors: ${errs.slice(e0, e0 + 3).join(' | ')}`);
  }
}
if (!has('noshift') && !only) for (const lvl of L || [1, 2, 3, 4]) {
  const e0 = errs.length; await boot();
  const ok = await pg.evaluate(async ([j, l]) => { G.jobs.quiet = true; try { const jb = G.jobs.job(j), tod = ((G.state.t % 1440) + 1440) % 1440, d = (((jb.shifts.start * 60 - tod) % 1440) + 1440) % 1440; const fill = () => { for (const nd of ['hunger', 'energy', 'hygiene', 'bladder', 'social', 'fun']) try { G.needs.set(nd, 90); } catch (e) { } }; fill(); for (let left = d > 600 ? 0 : d; left > 0; left -= 120)   /* only forward into the same day: a shift that began before 10:00 is clocked in late instead */ { G.advance(Math.min(120, left)); fill(); } } catch (e) { }   /* clock in at the job's own start hour (night jobs) */ const r = await G.jobs.debugStart(j, l); return !!r && !!G.jobs.onShift(); }, [job, lvl]);
  if (!ok) { FAIL(`shift L${lvl}: could not clock in`); continue; }
  const seen = new Set(), games = {}; let steps = 0, t0 = Date.now(), plan = null;
  while (Date.now() - t0 < 600000) {
    const st = await pg.evaluate(() => { const h = G.jobs.hud(); return h ? { plan: h.plan, left: h.left, n: h.orders.length } : null; }); if (!st) break; if (st.plan) { plan = st.plan; seen.add(st.plan.name); }
    await pg.evaluate(() => { window.__r = undefined; G.jobs.debugPlay().then(r => { window.__r = r || null; }, e => { window.__r = { err: String(e) }; }); });
    let r; for (let i = 0; i < 4000; i++) { r = await pg.evaluate(() => window.__r); if (r !== undefined) break; if (await pg.evaluate(() => !!G.minigame.MG.cur)) await drive('bot', null); else await sleep(30); }
    if (r && r.game) (games[r.game] = games[r.game] || []).push(r.q); if (r) steps++;
    await pg.evaluate(m => { if (G.busy) G.endActivity(true); if (G.jobs.onShift()) G.advance(m); for (const nd of ['hunger', 'energy', 'hygiene', 'bladder', 'social', 'fun']) try { G.needs.set(nd, 90); } catch (e) { } }, r && r.mins ? r.mins + 4 : 5); await sleep(40);   /* the step's own minutes + about 4 for the walk, as in a played shift */
  }
  const sum = await pg.evaluate(() => G.jobs.lastSummary()), names = plan ? plan.names : [];
  const gl = Object.keys(games).map(k => `${k} x${games[k].length} ${(games[k].reduce((x, y) => x + y, 0) / games[k].length).toFixed(2)}`).join(', ');
  console.log(`  shift L${lvl}: ${steps} steps in ${((Date.now() - t0) / 1000).toFixed(0)}s · phases ${[...seen].join(' > ')} · games ${gl || 'none'} · ${sum ? `score ${sum.score}, pay $${sum.pay}, must ${sum.card ? sum.card.mustDone + '/' + sum.card.must : '?'}, goals ${sum.card ? sum.card.goals.map(q => (q.ok ? 'Y' : 'n')).join('') : '?'}` : 'NO SUMMARY'}`);
  if (!plan) FAIL(`shift L${lvl}: no phases (the SPEC is not live)`); else { for (const n of names) if (!seen.has(n)) FAIL(`shift L${lvl}: phase "${n}" was never reached`); if (names.length < 4) FAIL(`shift L${lvl}: ${names.length} phases (4-5 wanted)`); }
  if (!sum || sum.day === undefined) FAIL(`shift L${lvl}: no pay card`); else { if (sum.card && sum.card.mustDone < sum.card.must) FAIL(`shift L${lvl}: only ${sum.card.mustDone} of ${sum.card.must} checklist tickets were done (a must ticket that cannot be reached or a phase too short?)`); if (!Object.keys(games).length) FAIL(`shift L${lvl}: no station game was played`); }
  if (await pg.evaluate(() => G.clockHold > 0)) FAIL(`shift L${lvl}: G.clockHold is still set after the shift`);
  if (errs.length > e0) FAIL(`shift L${lvl}: page errors: ${[...new Set(errs.slice(e0))].slice(0, 4).join(' | ')}`);
}
console.log(fails ? `${fails} FAIL` : 'ALL PASS'); await br.close(); srv.close(); process.exit(fails ? 1 : 0);
