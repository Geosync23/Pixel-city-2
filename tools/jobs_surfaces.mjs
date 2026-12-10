// jobs_surfaces.mjs — PROGRESSION + SURFACES QA for the jobs (worker C). Phone size 390 x 844, ?jobwip=1, real clicks where a player would click.
//   node tools/jobs_surfaces.mjs <scenario> [args]        shots: out/shots/surf_<name>.png        findings are printed as lines starting with "!!"
//   board                     phone Jobs app Board + computer board: the ten new jobs listed with venue / pay / hours / needs; overflow check; one shot per new job
//   apply                     apply for each of the ten new jobs on the phone: hired, offer text delivered; first clock-in: first-day text
//   clockin <job> [level]     the clock-in card (tier, phases, goals) + the phone's "What the job is" card
//   promo <job>               level 1 -> 2 -> 3 -> 4 through real shift ends: pay card at every promotion, the next shift's games, the tease toast
//   paycard <job> [level]     a bot-played shift (every game by want()), the pay card, the arithmetic of the rows
//   classic <job>             classic switch on / off / '*', a classic shift, save + reload
//   saveload <job>            save + reload in the middle of a job-games shift and at the pay card
//   auto <job>                auto-work a job-games shift
//   beat <job>                clock in for shift 1 with the story on: every bubble of beat 1 shot and measured
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { ROOT } from './artfiles.mjs'; import { genModules } from './modules.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const a = process.argv.slice(2), sc = a[0], A1 = a[1], A2 = a[2];
export const NEW10 = ['postal_clerk', 'lifeguard', 'stagehand', 'lighthouse_keeper', 'fishmonger', 'conservatory_gardener', 'arena_usher', 'city_clerk', 'software_developer', 'cinema_projectionist'];
genModules();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json' };
const srv = http.createServer((req, res) => { let u = decodeURIComponent(req.url.split('?')[0]); if (u === '/') u = '/index.html'; const f = path.join(ROOT, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
const errs = []; pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 240)); }); pg.on('pageerror', e => errs.push(String(e.stack || e.message).slice(0, 300)));
let finds = 0; const BAD = s => { finds++; console.log('!! ' + s); }, OK = s => console.log('   ' + s), sleep = ms => pg.waitForTimeout(ms), ev = (fn, arg) => pg.evaluate(fn, arg);
const dir = path.join(ROOT, 'out/shots'); fs.mkdirSync(dir, { recursive: true });
const shot = async (name, loc) => { const f = path.join(dir, 'surf_' + name + '.png'); try { if (loc) await loc.screenshot({ path: f }); else await pg.screenshot({ path: f }); } catch (e) { await pg.screenshot({ path: f }); } return f; };
async function boot(t = 10, fresh = true) {
  if (fresh) { await pg.goto(`http://localhost:${port}/?scene=city&t=${t}&jobwip=1`); await ev(() => { try { localStorage.clear(); } catch (e) { } }); }
  await pg.goto(`http://localhost:${port}/?scene=city&t=${t}&jobwip=1`);
  await pg.waitForFunction(() => !document.getElementById('load') && window.G && window.G.scene && window.G.jobGames, null, { timeout: 60000 });
  await ev(() => { try { G.firstTime.setEnabled(false); } catch (e) { } try { G.state.tips.off = 1; } catch (e) { } try { G.dev.set(true); G.dev.freeze && G.dev.freeze(true); } catch (e) { } try { G.firstEvening && G.firstEvening.skip && G.firstEvening.skip(); } catch (e) { } });
  await sleep(300);
}
const skillsUp = () => ev(() => { for (const k of ['logic', 'charisma', 'fitness', 'writing', 'swimming', 'creativity', 'cooking', 'gardening', 'music', 'style', 'handiness']) try { G.skills.addXp(k, 1e6, true); } catch (e) { } });
/** elements whose text is cut off or pushed outside the phone screen, inside root selector */
const overflow = sel => ev(s => { const out = [], R = document.querySelector(s); if (!R) return ['no ' + s]; for (const e of R.querySelectorAll('*')) { if (!e.offsetParent || !e.textContent.trim() || e.children.length) continue; const r = e.getBoundingClientRect(); if (r.width < 2) continue; if (r.right > innerWidth + 1 || r.left < -1) out.push('off screen: "' + e.textContent.trim().slice(0, 50) + '"'); else if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') out.push('clipped: "' + e.textContent.trim().slice(0, 50) + '"'); } return out.slice(0, 12); }, sel);
/** play the open station game by want() (as tools/jobgames_check.mjs does) */
async function driveGame() {
  const M = pg.mouse; let holding = false; const t0 = Date.now();
  while (Date.now() - t0 < 90000) {
    const s = await ev(() => { const c = G.minigame.MG.cur; if (!c) return null; const s = c.state(), w = s.want || {}, P = (x, y) => c.toClient(x, y); let bin = null; if (w.type === 'bin' && c.bins && c.bins.children[w.i]) { const r = c.bins.children[w.i].getBoundingClientRect(); bin = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; } return { done: s.done, counting: s.counting, w, a: w.x !== undefined ? P(w.x, w.y) : null, b: w.tx !== undefined ? P(w.tx, w.ty) : null, via: (w.via || []).map(v => P(v[0], v[1])), bin }; });
    if (!s) { if (holding) await M.up(); return true; } if (s.done || s.counting) { await sleep(60); continue; } const w = s.w;
    if (holding && (w.type !== 'hold' || w.release || !w.ready)) { await M.up(); holding = false; await sleep(30); continue; } if (!w.ready) { await sleep(40); continue; }
    if (w.type === 'tap' && s.a) { await M.move(s.a.x, s.a.y); await M.down(); await sleep(20); await M.up(); await sleep(70); }
    else if (w.type === 'drag' && s.a && s.b) { await M.move(s.a.x, s.a.y); await M.down(); for (const v of s.via) await M.move(v.x, v.y, { steps: 5 }); await M.move(s.b.x, s.b.y, { steps: 6 }); await sleep(20); await M.up(); await sleep(70); }
    else if (w.type === 'hold' && s.a) { if (!holding) { await M.move(s.a.x, s.a.y); await M.down(); holding = true; } else await sleep(16); }
    else if (w.type === 'bin' && s.bin) { await M.move(s.bin.x, s.bin.y); await M.down(); await M.up(); await sleep(90); } else await sleep(40);
  }
  if (holding) await M.up(); return false;
}
/** work the running shift with the bot until it ends (or maxSteps); -> { steps, games, toasts } */
async function workShift(maxSteps = 80, onStep) {
  const games = {}; let steps = 0; const t0 = Date.now();
  while (Date.now() - t0 < 500000 && steps < maxSteps) {
    if (!(await ev(() => !!G.jobs.onShift()))) break;
    await sleep(350); if (await ev(() => !!document.querySelector('.chd-wrap'))) { if (!workShift.midShot) { workShift.midShot = 1; await sleep(500); await shot('mid_beat'); } await talk(null); await sleep(300); }   /* a mid-shift story beat: read it before the next ticket, as a player has to */
    await ev(() => { window.__r = undefined; G.jobs.debugPlay().then(r => { window.__r = r || null; }, e => { window.__r = { err: String(e) }; }); });
    let r; const ts = Date.now(); let diag = 0; for (let i = 0; i < 1500; i++) { r = await ev(() => window.__r); if (r !== undefined) break; if (Date.now() - ts > 45000 && !diag) { diag = 1; const d = await ev(() => ({ modal: G.modal, mg: !!G.minigame.MG.cur, mgs: G.minigame.MG.cur ? JSON.stringify(G.minigame.MG.cur.state()).slice(0, 300) : null, busy: G.busy && (G.busy.label || true), scene: G.scene.id, top: [...document.querySelectorAll('#ui > *')].map(e => e.className || e.id).join(',').slice(0, 300), sh: (() => { const sh = G.jobs.shift && G.jobs.shift(); return sh ? JSON.stringify({ ph: sh.phase, task: sh.task && sh.task.id }).slice(0, 200) : null; })() })); console.log('   (slow step ' + steps + ': ' + JSON.stringify(d) + ')'); await shot('slow_' + steps); } if (Date.now() - ts > 150000) break; if (await ev(() => !!G.minigame.MG.cur)) await driveGame(); else if (await ev(() => !!document.querySelector('.jp-wrap'))) { if (!workShift.playShot) { workShift.playShot = 1; await sleep(600); await shot('play_ticket'); } await pg.locator('.jp-wrap button', { hasText: 'Auto' }).first().click().catch(() => { }); await sleep(400); } else await sleep(30); }
    if (r === undefined) { const d = await ev(() => ({ on: !!G.jobs.onShift(), modal: G.modal, busy: G.busy && (G.busy.label || true), chd: !!document.querySelector('.chd-wrap'), scene: G.scene.id })); console.log('   (a step did not finish: ' + JSON.stringify(d) + ')'); await shot('stuck_' + steps); if (d.chd) await talk(null); else { console.log('   stuck: ' + await ev(() => [...document.querySelectorAll('#ui > *')].map(e => (e.className || e.id) + (e.innerText ? ':' + e.innerText.slice(0, 40).replace(/\n/g, ' ') : '')).join(' || '))); break; } }
    if (r && r.game) (games[r.game] = games[r.game] || []).push(r.q); if (r) steps++; if (onStep) await onStep(steps, r);
    await ev(m => { if (G.busy) G.endActivity(true); if (G.jobs.onShift()) G.advance(m); for (const nd of ['hunger', 'energy', 'hygiene', 'bladder', 'social', 'fun']) try { G.needs.set(nd, 90); } catch (e) { } }, r && r.mins ? r.mins + 4 : 5); await sleep(40);
  }
  return { steps, games };
}
const toastsOn = () => ev(() => { window.__toasts = []; if (window.__tIv) clearInterval(window.__tIv); const seen = window.__tSeen = window.__tSeen || new WeakSet(); const grab = () => { for (const e of document.querySelectorAll('.toast, [class*="toast"]')) { if (seen.has(e) || !e.textContent.trim()) continue; seen.add(e); window.__toasts.push(e.textContent.trim()); } }; window.__tIv = setInterval(grab, 150); });
const toasts = () => ev(() => window.__toasts || []);
const modalText = () => ev(() => { const m = [...document.querySelectorAll('.jobres, .jobwin, .jsc')].pop(); return m ? m.innerText : null; });
export { pg, ev, boot, shot, sleep, BAD, OK, overflow, skillsUp, driveGame, workShift, toastsOn, toasts, modalText, errs };

const S = {};
/* ------------------------------------------------------------------ 1. the boards */
S.board = async () => {
  await boot(10); const info = await ev(N => { const L = G.jobs.listings('computer'), P = G.jobs.listings('phone'); return { nc: L.length, np: P.length, rows: N.map(id => { const l = L.find(x => x.jobId === id) || P.find(x => x.jobId === id); return l ? { id, name: l.name, venue: l.venueName, hourly: l.hourly, days: l.days, hours: l.hours, reqs: l.reqs.length, title: l.title, on: (P.find(x => x.jobId === id) ? 'phone ' : '') + (L.find(x => x.jobId === id) ? 'computer' : '') } : { id, missing: true }; }) }; }, NEW10);
  OK(`listings: computer ${info.nc}, phone ${info.np}`); for (const r of info.rows) { if (r.missing) BAD(`board: ${r.id} is not in any listing`); else { OK(`${r.id}: "${r.name}" at ${r.venue}, $${r.hourly}/h, ${r.days} ${r.hours}, starts as ${r.title}, ${r.reqs} reqs, on ${r.on}`); if (!r.venue || /undefined|^\w+_\w+$/.test(r.venue)) BAD(`board: ${r.id} venue name looks wrong: "${r.venue}"`); } }
  await ev(() => { try { G.phone.unlock && G.phone.unlock('jobs'); } catch (e) { } G.phone.open('jobs'); }); await sleep(700);
  await pg.getByText('Board', { exact: true }).first().click(); await sleep(500); await shot('board_phone_top');
  const cards = await ev(N => { const names = N.map(id => G.jobs.job(id).name), out = {}; const all = [...document.querySelectorAll('.ph-card, [class*="card"]')].filter(c => c.querySelector('b')); for (const n of names) { const c = all.find(x => x.querySelector('b') && x.querySelector('b').textContent.trim() === n); out[n] = c ? c.innerText.replace(/\n+/g, ' | ').slice(0, 400) : null; if (c) c.setAttribute('data-surf', n); } const sc = [...document.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(e).overflowY) && e.querySelector('[data-surf]')); return { out, count: all.length, scroll: sc ? [sc.scrollHeight, sc.clientHeight, sc.className] : null }; }, NEW10);
  OK(`phone board: ${cards.count} cards; scroller ${JSON.stringify(cards.scroll)}`); if (!cards.scroll) BAD('phone board: no scrolling container found around the job cards');
  let i = 0; for (const n in cards.out) { if (!cards.out[n]) { BAD(`phone board: no card for "${n}"`); continue; } const c = pg.locator(`xpath=//*[@id="ui" or self::body]//b[normalize-space(text())="${n.replace(/"/g, '')}"]/ancestor::*[contains(@class,"card")][1]`).first(); try { await c.scrollIntoViewIfNeeded({ timeout: 4000 }); } catch (e) { BAD('phone board: cannot scroll to ' + n); } await sleep(120); await shot('board_phone_' + NEW10[i], c); const t = cards.out[n]; if (!/\$\d/.test(t)) BAD(`phone card ${n}: no pay`); if (!/\d\d:\d\d/.test(t)) BAD(`phone card ${n}: no hours`); if (!/Needs:/.test(t)) BAD(`phone card ${n}: no requirements line`); i++; }
  for (const o of await overflow('#ui')) BAD('phone board ' + o);
  await ev(() => G.phone.close()); await sleep(300); await ev(() => { G.jobs.openBoard(); }); await sleep(600); await shot('board_computer_top');
  const cc = await ev(N => { const names = N.map(id => G.jobs.job(id).name), out = {}; for (const c of document.querySelectorAll('.jb-card')) { const n = c.querySelector('.jb-name'); if (n && names.includes(n.textContent)) { out[n.textContent] = c.innerText.replace(/\n+/g, ' | ').slice(0, 300); c.setAttribute('data-surf', 'c' + n.textContent); } } const b = document.querySelector('.jobwin'), sc = b && [...b.querySelectorAll('*'), b].find(e => e.scrollHeight > e.clientHeight + 200); return { out, n: document.querySelectorAll('.jb-card').length, scroll: sc ? [sc.scrollHeight, sc.clientHeight] : null }; }, NEW10);
  OK(`computer board: ${cc.n} cards; scroller ${JSON.stringify(cc.scroll)}`); i = 0; for (const id of NEW10) { const n = await ev(j => G.jobs.job(j).name, id); if (!cc.out[n]) BAD(`computer board: no card for "${n}"`); else { const c = pg.locator('.jb-card', { has: pg.locator('.jb-name', { hasText: new RegExp('^' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$') }) }).first(); try { await c.scrollIntoViewIfNeeded({ timeout: 4000 }); } catch (e) { BAD('computer board: cannot scroll to ' + n); } await sleep(100); await shot('board_computer_' + id, c); } i++; }
  for (const o of await overflow('.jobwin')) BAD('computer board ' + o);
};
/* ------------------------------------------------------------------ 1b. apply: offer + first-day texts */
S.apply = async () => {
  for (const id of (A1 ? [A1] : NEW10)) {
    await boot(10); await skillsUp(); const r = await ev(j => { const before = G.messages.threads ? JSON.stringify(G.messages.threads()).length : 0; const res = G.jobs.apply(j); const cur = G.jobs.current(); const job = G.jobs.job(j); const th = G.messages.threads(); const flat = JSON.stringify(th); return { res, cur: cur && { title: cur.title, venue: cur.venueName, level: cur.level, hourly: cur.hourly }, grew: flat.length - before, hasOffer: flat.includes((job.texts && job.texts.offer || '').slice(0, 30)) || null, flat: flat.slice(0, 0) }; }, id);
    if (!r.res || !r.cur) { BAD(`apply ${id}: not hired (${JSON.stringify(r.res)})`); continue; } OK(`apply ${id}: hired as ${r.cur.title} at ${r.cur.venue}, $${r.cur.hourly}/h`);
    const last = await ev(() => { const T = G.messages.threads(); let best = null; for (const t of T) { const m = (t.msgs || t.messages || []).slice(-1)[0]; if (m && (!best || (m.t || 0) >= (best.t || 0))) best = Object.assign({ name: t.name || t.id }, m); } return best; });
    if (!last || !last.text) BAD(`apply ${id}: no offer text arrived`); else { OK(`   offer from ${last.name}: "${last.text.slice(0, 90)}..." (${last.text.length} chars)`); if (/\{|\}|undefined/.test(last.text)) BAD(`apply ${id}: offer text has an unfilled token: ${last.text}`); }
    await sleep(900); await shot('apply_' + id);
    await ev(async j => { G.jobs.quiet = true; await G.jobs.debugStart(j, 1); }, id); await sleep(400);
    const fd = await ev(() => { const T = G.messages.threads(); const all = []; for (const t of T) for (const m of (t.msgs || t.messages || [])) all.push(m.text); return all.slice(-3); }); const first = fd[fd.length - 1] || '';
    OK(`   after first clock-in, last text: "${String(first).slice(0, 90)}..."`); if (/\{|\}|undefined/.test(first)) BAD(`apply ${id}: first-day text has an unfilled token`);
    await ev(() => { try { G.phone.unlock && G.phone.unlock('messages'); G.phone.open('messages'); } catch (e) { } }); await sleep(700); await shot('apply_msgs_' + id); await ev(() => G.phone.close());
  }
};
/* ------------------------------------------------------------------ 2. clock-in card + phone tier card */
S.clockin = async () => {
  const id = A1, lvl = +(A2 || 1); await boot(10); await skillsUp();
  await ev(async ([j, l]) => { try { G.jobStory.debug.setShifts(j, 3); } catch (e) { } G.jobs.debugStart(j, l, { story: true }); }, [id, lvl]);
  { const q = await toCard(null); if (!q.card) BAD(`clockin ${id}: the clock-in card never came`); } await sleep(300);
  const t = await ev(() => { const c = document.querySelector('.jsc'); return c ? { text: c.innerText, h: c.getBoundingClientRect().height, top: c.getBoundingClientRect().top, bottom: c.getBoundingClientRect().bottom, sh: c.scrollHeight, ch: c.clientHeight } : null; });
  if (t) { OK(`clock-in card ${id} L${lvl}: ${t.text.replace(/\n+/g, ' | ').slice(0, 420)}`); if (!/Tier \d of 3/.test(t.text)) BAD(`clockin ${id}: no tier line on the card`); if (!/Goal:/.test(t.text)) BAD(`clockin ${id}: no goals on the card`); if (t.bottom > 846 || t.top < -2) BAD(`clockin ${id}: card runs off the screen (top ${Math.round(t.top)}, bottom ${Math.round(t.bottom)})`); if (t.sh > t.ch + 4) OK(`   card scrolls inside itself (${t.sh} > ${t.ch})`); }
  for (const o of await overflow('.jsc')) BAD(`clockin ${id} ${o}`); await shot(`clockin_${id}_L${lvl}`);
  await pg.locator('.jsc-b[data-js="work"]').click().catch(() => { }); await sleep(900); await shot(`hud_${id}_L${lvl}`);
  await ev(() => { try { G.phone.unlock && G.phone.unlock('jobs'); } catch (e) { } G.phone.open('jobs'); }); await sleep(700); await pg.getByText('My Job', { exact: true }).first().click().catch(() => { }); await sleep(400);
  const card = pg.getByText('What the job is').first(); if (await card.count()) { await card.scrollIntoViewIfNeeded(); await sleep(200); await shot(`phone_tier_${id}_L${lvl}`); const tx = await ev(() => { const b = [...document.querySelectorAll('b')].find(x => x.textContent === 'What the job is'); return b ? b.parentElement.innerText : ''; }); OK('   phone tier card: ' + tx.replace(/\n+/g, ' | ').slice(0, 500)); if ((tx.match(/Tier \d/g) || []).length !== 3) BAD(`phone ${id}: tier card does not list 3 tiers`); } else BAD(`phone ${id}: no "What the job is" card`);
  for (const o of await overflow('#ui')) BAD(`phone My Job ${id} ${o}`);
};


/* ------------------------------------------------------------------ helpers for the story sheet, the clock-in card and the pay card */
/** click through the dialogue sheet; with a name every bubble is shot and measured. -> [{ who, text, opts }] */
async function talk(name, max = 60) {
  const out = []; let idle = 0;
  for (let i = 0; i < max; i++) {
    let s = null, prev = '';
    for (let k = 0; k < 40; k++) { s = await ev(() => { const w = document.querySelector('.chd-wrap'); if (!w) return null; const t = w.querySelector('.chd-text'), n = w.querySelector('.chd-name'), f = w.querySelector('.chd-face'), r = w.getBoundingClientRect(), tr = t ? t.getBoundingClientRect() : null; return { who: n ? n.textContent : '', text: t ? t.textContent : '', opts: [...w.querySelectorAll('.chd-opt')].map(o => o.innerText.trim()), face: !!(f && (f.querySelector('canvas, img') || f.children.length)), clip: t ? t.scrollHeight > t.clientHeight + 2 : false, bottom: Math.round(r.bottom), top: Math.round(r.top), tb: tr ? Math.round(tr.bottom) : 0, optOff: [...w.querySelectorAll('.chd-opt')].some(o => o.getBoundingClientRect().bottom > innerHeight + 1 || o.scrollWidth > o.clientWidth + 2) }; }); if (!s) break; if (s.text && s.text === prev) break; prev = s.text; await sleep(120); }
    if (!s) { if (++idle > 8) break; await sleep(250); continue; } idle = 0; out.push(s);
    if (name) { await shot(`${name}_${String(out.length).padStart(2, '0')}`, pg.locator('.chd-wrap')); if (s.clip) BAD(`${name}: text of bubble ${out.length} is cut off: "${s.text.slice(0, 60)}"`); if (s.bottom > 846) BAD(`${name}: bubble ${out.length} runs below the screen`); if (s.optOff) BAD(`${name}: a choice of bubble ${out.length} is cut off`); if (!s.face && s.who && s.who !== 'You') BAD(`${name}: no face for ${s.who}`); }
    if (s.opts.length) await pg.locator('.chd-opt').first().click().catch(() => { }); else await pg.locator('.chd-text').click().catch(() => { }); await sleep(260);
    if (await ev(() => !!document.querySelector('.jsc') && !document.querySelector('.chd-wrap'))) break;
  }
  return out;
}
/** from a story clock-in to the clock-in card: -> the card's text, or null */
async function toCard(beatName) { let lines = []; for (let i = 0; i < 80; i++) { const s = await ev(() => ({ jsc: !!document.querySelector('.jsc'), chd: !!document.querySelector('.chd-wrap') })); if (s.jsc) break; if (s.chd) lines = lines.concat(await talk(beatName)); else await sleep(300); } const t = await ev(() => { const c = document.querySelector('.jsc'); return c ? c.innerText : null; }); return { card: t, lines }; }
const money = t => { const m = /\$([\d,]+(?:\.\d+)?)/.exec(t || ''); return m ? +m[1].replace(/,/g, '') : null; };
/** read the open pay card: rows, sums, overflow. -> info | null */
async function payCard(tag) {
  for (let i = 0; i < 120; i++) { const s = await ev(() => ({ res: !!document.querySelector('.jobres'), chd: !!document.querySelector('.chd-wrap') })); if (s.res) break; if (s.chd) await talk(null); else await sleep(250); }
  const c = await ev(() => { const m = document.querySelector('.jobres'); if (!m) return null; const rows = [...m.querySelectorAll('.jr-row')].map(r => [r.children[0].textContent, r.children[1].textContent, r.className]); const b = m.querySelector('.jr-promo'), body = [...m.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)); const r = m.getBoundingClientRect(); return { title: (m.querySelector('h2, .m-title, [class*="title"]') || {}).textContent || '', rows, head: (m.querySelector('.jr-head') || {}).innerText || '', games: [...m.querySelectorAll('.jr-games span')].map(x => x.textContent.trim()), promo: b ? b.innerText : '', prog: (m.querySelector('.jr-prog') || {}).innerText || '', text: m.innerText, top: Math.round(r.top), bottom: Math.round(r.bottom), scroll: body ? [body.scrollHeight, body.clientHeight] : null, sum: G.jobs.lastSummary() }; });
  if (!c) { const d = await ev(() => ({ on: !!G.jobs.onShift(), quiet: G.jobs.quiet, modal: G.modal, busy: !!G.busy, last: G.jobs.lastSummary() && { reason: G.jobs.lastSummary().reason, pay: G.jobs.lastSummary().pay, day: G.jobs.lastSummary().day }, wins: [...document.querySelectorAll('#ui > *')].map(e => e.className || e.id).join(','), scene: G.scene.id })); await shot(tag + '_nopay'); BAD(`${tag}: no pay card. ${JSON.stringify(d)}`); return null; }
  const get = re => { const r = c.rows.find(x => re.test(x[0])); return r ? money(r[1]) : 0; }, wages = get(/^Wages/), bonus = get(/^Task bonuses/), tips = get(/^Tips/), paid = get(/^Paid/), goals = c.rows.filter(x => /goal/.test(x[2]) && /^\+/.test(x[1])).reduce((a2, x) => a2 + money(x[1]), 0);
  OK(`${tag} pay card "${c.title}": ${c.head.replace(/\n+/g, ' | ')}`); OK(`   rows: ${c.rows.map(r => r[0] + ' = ' + r[1]).join(' ; ')}`); if (c.games.length) OK('   stations: ' + c.games.join(' , '));
  if (Math.abs(wages + bonus + goals + tips - paid) > .011) BAD(`${tag}: the visible rows do not add up: wages ${wages} + task bonuses ${bonus} + goals ${goals} + tips ${tips} != paid ${paid}`); else OK(`   sum ok: ${wages} + ${bonus} + goals ${goals} + ${tips} = ${paid}`);
  if (goals > bonus + .011) BAD(`${tag}: goal bonuses (${goals}) are larger than the "Task bonuses + goals" row (${bonus})`);
  if (c.sum && Math.abs(c.sum.pay - paid) > .011) BAD(`${tag}: card says paid ${paid}, the summary has ${c.sum.pay}`);
  if (c.bottom > 846 || c.top < -2) BAD(`${tag}: the pay card is taller than the screen and its window does not fit (top ${c.top}, bottom ${c.bottom})`);
  for (const o of await overflow('.jobres')) BAD(`${tag} pay card ${o}`);
  return Object.assign(c, { wages, bonus, tips, paid, goals });
}
/** reload the page as a player would and pick Continue on the title screen */
async function resume() { await pg.goto(`http://localhost:${port}/?jobwip=1`); await pg.waitForFunction(() => !document.getElementById('load') && window.G && window.G.scene, null, { timeout: 60000 }).catch(() => BAD('the game did not come back after the reload')); await sleep(1500); await pg.getByText('Start', { exact: true }).first().click().catch(() => { }); await sleep(900); const c = pg.getByText('Continue', { exact: true }).first(); if (!(await c.count())) { BAD('no Continue button on the title after a reload with a save'); return false; } await c.click(); await sleep(3500); return true; }
const closePay = async () => { await pg.locator('.jobres .jb-apply').last().click().catch(() => { }); await sleep(400); };
const spec = id => ev(j => { const s = G.jobGames.spec(j); return s ? { tiers: s.tiers.map(t => ({ name: t.name, does: t.does, tease: (t.tease || []).map(x => x.text) })), games: Object.keys(s.games).map(k => ({ id: k, tier: s.games[k].tier || 1, title: s.games[k].title })) } : null; }, id);

/* ------------------------------------------------------------------ 3 + 4. promotion, level by level; the pay card each time */
S.promo = async () => {
  const id = A1, NEED = [0, 450, 1100, 2000];
  await boot(10); const SP = await spec(id); if (!SP) return BAD('no SPEC for ' + id); await skillsUp(); await sleep(1500); await ev(() => { document.querySelectorAll('#toasts > *').forEach(e => e.remove()); });
  for (let lvl = 1; lvl <= 4; lvl++) {
    await toastsOn(); const tag = `promo_${id}_L${lvl}`;
    await ev(([j, l]) => { G.jobs.debugStart(j, l, { story: true }); }, [id, lvl]); await sleep(700); if (await ev(() => !!document.querySelector('.jobres'))) { OK(`   (${tag}: the game had clocked the player in for the real shift; that shift was ended first)`); await closePay(); }
    const { card } = await toCard(null); if (!card) { BAD(`${tag}: no clock-in card`); return; }
    const tierN = Math.min(3, lvl), tn = SP.tiers[tierN - 1].name; OK(`${tag} clock-in card: ${card.replace(/\n+/g, ' | ').slice(0, 300)}`); if (!card.includes(`Tier ${tierN} of 3: ${tn}`)) BAD(`${tag}: the card does not say "Tier ${tierN} of 3: ${tn}"`);
    const lv = await ev(() => { const c = G.jobs.current(); return { title: c.title, hourly: c.hourly, level: c.level }; }); if (!card.includes(lv.title)) BAD(`${tag}: the card does not show the title ${lv.title}`);
    await shot(tag + '_card'); await pg.locator('.jsc-b[data-js="work"]').click(); await sleep(800); OK(`   ${tag} works in ${await ev(() => G.scene.roomId || G.scene.id)}`);
    if (lvl === 4) { const r = await workShift(8); OK(`${tag}: senior shift started, games in 8 steps: ${Object.keys(r.games).join(', ')}`); await shot(tag + '_hud'); const tz = (await toasts()).filter(t => SP.tiers.some(x => x.tease.some(q => t.includes(q.slice(0, 30))))); if (tz.length) BAD(`${tag}: a tease about a next tier at the top level: ${tz[0]}`); break; }
    let shotHud = false; const r = await workShift(90, async (n) => { if (!shotHud && n >= 3) { shotHud = true; await shot(tag + '_hud'); } if (n === 6) await ev(([l, need]) => { G.state.jobs.job.points = need; }, [lvl, NEED[lvl]]); });
    const played = Object.keys(r.games), newG = SP.games.filter(g => g.tier === tierN).map(g => g.id), above = SP.games.filter(g => g.tier > tierN).map(g => g.id);
    OK(`${tag}: ${r.steps} steps; games ${played.map(k => k + ' x' + r.games[k].length).join(', ')}`);
    if (lvl >= 2 && !newG.some(g => played.includes(g))) BAD(`${tag}: none of this tier's new games was played (${newG.join(', ')})`); else if (lvl >= 2) OK(`   new at this tier and played: ${newG.filter(g => played.includes(g)).join(', ')}` + (newG.some(g => !played.includes(g)) ? `; not seen: ${newG.filter(g => !played.includes(g)).join(', ')}` : ''));
    if (above.some(g => played.includes(g))) BAD(`${tag}: a game of a higher tier was played: ${above.filter(g => played.includes(g)).join(', ')}`);
    const T = await toasts(), mine = SP.tiers[tierN - 1].tease, tz = T.filter(t => mine.some(q => t.includes(q.slice(0, 30)))), wrong = T.filter(t => SP.tiers.some((x, k) => k !== tierN - 1 && x.tease.some(q => t.includes(q.slice(0, 30)))));
    if (lvl < 3) { if (!tz.length) BAD(`${tag}: no tease toast about tier ${tierN + 1} during the shift`); else OK(`   tease (${tz.length}x): ${tz[0].slice(0, 120)}`); if (tz.length > 1) BAD(`${tag}: ${tz.length} tease toasts in one shift`); } else if (tz.length || wrong.length) BAD(`${tag}: a tease at tier 3: ${(tz[0] || wrong[0])}`);
    if (wrong.length && lvl < 3) BAD(`${tag}: a tease that belongs to another tier: ${wrong[0]}`);
    const c = await payCard(tag); if (!c) return; await shot(tag + '_pay');
    const now = await ev(() => { const c2 = G.jobs.current(); return { title: c2.title, hourly: c2.hourly, level: c2.level }; });
    if (now.level !== lvl + 1) BAD(`${tag}: not promoted (level ${now.level}, points ${c.sum && c.sum.points}/${c.sum && c.sum.need}, score ${c.sum && c.sum.score})`);
    else { OK(`   PROMOTED to ${now.title}, $${now.hourly}/h. Promo box: ${c.promo.replace(/\n+/g, ' | ')}`); if (!/Promoted/.test(c.text)) BAD(`${tag}: the card title does not say Promoted`); if (!c.promo.includes(now.title)) BAD(`${tag}: the promo box does not name the new title`); if (!c.promo.includes('$' + now.hourly)) BAD(`${tag}: the promo box does not show the new pay $${now.hourly}`);
      if (lvl + 1 <= 3) { const nt = SP.tiers[lvl]; if (!c.promo.includes(nt.name)) BAD(`${tag}: the promo box does not name the new tier "${nt.name}"`); if (!c.promo.includes(nt.does.slice(0, 25))) BAD(`${tag}: the promo box does not say what the new tier does`); } else if (!/Senior level|responsib|tier/.test(c.promo)) BAD(`${tag}: promotion to level 4: the box says nothing about what level 4 is (tier 3 again, harder, best pay): "${c.promo.replace(/\n+/g, ' | ')}"`); }
    if (lvl === 1) { await pg.setViewportSize({ width: 360, height: 640 }); await sleep(400); const sm = await ev(() => { const m = document.querySelector('.jobres'), b = m && m.querySelector('.jb-apply'); if (!m) return null; b.scrollIntoView(); const r = b.getBoundingClientRect(), mr = m.getBoundingClientRect(); return { btnVisible: r.top >= 0 && r.bottom <= innerHeight, top: Math.round(mr.top), bottom: Math.round(mr.bottom) }; }); await shot(tag + '_pay_small'); if (!sm || !sm.btnVisible) BAD(`${tag}: at 360 x 640 the Clock out button cannot be reached (${JSON.stringify(sm)})`); else OK(`   at 360 x 640 the card scrolls and Clock out is reachable (${JSON.stringify(sm)})`); await pg.setViewportSize({ width: 390, height: 844 }); await sleep(300); }
    await closePay();
    const msg = await ev(() => { const all = []; for (const t of G.messages.threads()) for (const m of (t.msgs || t.messages || [])) all.push(m.text); return all.slice(-2); }); OK(`   last texts: ${msg.map(m => '"' + String(m).slice(0, 110) + '"').join(' / ')}`);
    await ev(() => { try { G.phone.unlock && G.phone.unlock('jobs'); } catch (e) { } G.phone.open('jobs'); }); await sleep(600); await pg.getByText('My Job', { exact: true }).first().click().catch(() => { }); await sleep(300); const tc = pg.getByText('What the job is').first(); if (await tc.count()) { await tc.scrollIntoViewIfNeeded(); await sleep(150); } await shot(tag + '_phone_after'); const ptx = await ev(() => { const b = [...document.querySelectorAll('b')].find(x => x.textContent === 'What the job is'); return b ? b.parentElement.innerText.replace(/\n+/g, ' | ') : ''; }); OK('   phone after: ' + ptx.slice(0, 260)); await ev(() => G.phone.close()); await sleep(300);
    await ev(() => { const fill = () => { for (const nd of ['hunger', 'energy', 'hygiene', 'bladder', 'social', 'fun']) try { G.needs.set(nd, 90); } catch (e) { } }; fill(); for (let k = 0; k < 9 && !G.jobs.onShift(); k++) { G.advance(120); fill(); } if (G.jobs.onShift()) { G.jobs.quiet = true; G.jobs.leaveEarly(); } }); await sleep(300); await closePay().catch(() => { });  /* standing in the workplace at the real shift hour clocks the player in: end that shift quietly */   /* to the next morning, fed and rested (a 20 hour jump without sleep ends in the clinic) */
  }
};
/* ------------------------------------------------------------------ 4. one bot shift and its pay card */
S.paycard = async () => {
  const id = A1, lvl = +(A2 || 1); await boot(10); await skillsUp(); await sleep(1200); await ev(([j, l]) => { G.jobs.debugStart(j, l, { story: true }); }, [id, lvl]); const { card } = await toCard(null); if (!card) return BAD('no clock-in card'); await pg.locator('.jsc-b[data-js="work"]').click(); await sleep(600);
  const r = await workShift(90); OK(`paycard ${id} L${lvl}: ${r.steps} steps`); const c = await payCard(`paycard_${id}_L${lvl}`); if (c) { await shot(`paycard_${id}_L${lvl}`); await closePay(); }
  const st = await ev(() => ({ modal: G.modal, hold: G.clockHold || 0, hud: !!document.getElementById('jobhud'), on: !!G.jobs.onShift() })); if (st.modal || st.hold || st.hud || st.on) BAD(`paycard ${id}: after Clock out something is left: ${JSON.stringify(st)}`);
};
/* ------------------------------------------------------------------ 4b. promotion pace: real bot shifts, skills only at each level's requirement, points untouched */
S.pace = async () => {
  const id = A1, n = +(A2 || 2); await boot(10);
  for (let lvl = 1; lvl <= 3; lvl++) {
    await ev(([j, l]) => { const job = G.jobs.job(j), req = job.levels[l - 1].requires, X = [0, 100, 250, 450, 700, 1000, 1400, 1900, 2500, 3200]; for (const k in req) { const have = G.skills.xp(k), need = X[req[k] - 1]; if (have < need) G.skills.addXp(k, need - have, true); } }, [id, lvl]);
    for (let k = 0; k < n; k++) {
      const x0 = await ev(j => { const t = G.jobs.job(j).trains.xpPerHour, o = {}; for (const q in t) o[q] = G.skills.xp(q); o.charisma = G.skills.xp('charisma'); return o; }, id);
      await ev(([j, l]) => { G.jobs.debugStart(j, l); }, [id, lvl]); await sleep(500); const r = await workShift(90);
      for (let i = 0; i < 40 && await ev(() => !!G.jobs.onShift()); i++) await sleep(250);
      const o = await ev(j => { const L = G.jobs.lastSummary(), t = G.jobs.job(j).trains.xpPerHour, x = {}; for (const q in t) x[q] = G.skills.xp(q); x.charisma = G.skills.xp('charisma'); return { score: L.score, hours: L.hours, tasks: L.tasks, missed: L.missed, pay: L.pay, mood: G.needs.mood ? (typeof G.needs.mood === 'function' ? G.needs.mood() : G.needs.mood) : null, x }; }, id);
      const dx = {}; for (const q in o.x) dx[q] = Math.round(o.x[q] - x0[q]);
      OK(`pace ${id} L${lvl} shift ${k + 1}: score ${o.score}, ${o.hours} h, ${o.tasks} tasks (${o.missed} missed), ${r.steps} steps, pay ${o.pay}, xp gained ${JSON.stringify(dx)}, mood ${JSON.stringify(o.mood)}`);
      await closePay().catch(() => { }); await ev(() => { const fill = () => { for (const nd of ['hunger', 'energy', 'hygiene', 'bladder', 'social', 'fun']) try { G.needs.set(nd, 90); } catch (e) { } }; fill(); for (let q = 0; q < 9 && !G.jobs.onShift(); q++) { G.advance(120); fill(); } if (G.jobs.onShift()) { G.jobs.quiet = true; G.jobs.leaveEarly(); } }); await sleep(300);
    }
  }
};
/* ------------------------------------------------------------------ 4c. the office building: lift both ways, listings, the cubicle and the office */
S.office = async () => {
  const JOBS = ['accountant', 'drafter', 'claims_adjuster', 'copywriter', 'trip_planner']; await boot(10); await skillsUp(); await ev(() => { G.state.player.name = 'Robin'; });
  const L = await ev(J => J.map(id => { const l = G.jobs.listings('computer').concat(G.jobs.listings('phone')).find(x => x.jobId === id); return l ? `${id}: ${l.name} at ${l.venueName}, $${l.hourly}/h, ${l.hours}` : id + ': NOT LISTED'; }), JOBS); for (const l of L) (/NOT LISTED/.test(l) ? BAD : OK)(l);
  const menu = async label => { await sleep(500); const b = pg.locator('.opt', { hasText: label }).first(); if (!(await b.count())) { BAD('lift menu: no "' + label + '"'); return; } await b.click(); await sleep(1500); };
  const use = async re => { const ok = await ev(src => { const r = new RegExp(src), i = G.scene.interactables.find(q => r.test(q.label || '')); if (!i) return false; i.use(); return true; }, re.source); if (!ok) BAD('no interactable ' + re + ' in ' + await ev(() => G.scene.roomId)); return ok; };
  const at = async want => { const r = await ev(() => G.scene.roomId || G.scene.id); (r === want ? OK : BAD)(`   now in ${r}` + (r === want ? '' : ' (wanted ' + want + ')')); };
  await ev(() => G.go('int:lobby:7', { poi: 'door:lobby:7' })); await sleep(1500); await at('lobby:7'); await shot('office_lobby');
  if (await use(/^Lifts/)) { await sleep(400); await shot('office_liftmenu'); await menu('9 '); await at('meridian_open'); }
  if (await use(/^Lift$/)) { await menu('14 '); await at('meridian_ad'); } if (await use(/^Lift$/)) { await menu('21 '); await at('meridian_top'); }
  if (await use(/^Lift$/)) { await menu('G '); await at('lobby:7'); } if (await use(/^Exit/)) { await sleep(1500); OK('   out on the street: ' + await ev(() => G.scene.id)); }
  const F = await ev(() => G.meridian.firms);
  for (const id of JOBS) { const f = F[id], r = await ev(j => { G.state.jobs.job = null; const ok = G.jobs.apply(j), c = G.jobs.current(); return { ok, venue: c && c.venueName, room: G.jobs.job(j).room, st: null }; }, id); (r.ok && r.room === f.open ? OK : BAD)(`apply ${id}: ${JSON.stringify(r)}`);
    /* in from the street: the lobby, its stairs / lift, the shared room with your name on the desk */
    await ev(l => G.go('int:' + l, { poi: 'door:' + l }), f.lobby); await sleep(1300); await at(f.lobby); if (f.lobby === 'lobby:7') { if (await use(/^Lifts/)) await menu(f.open === 'meridian_open' ? '9 ' : '14 '); } else { await shot('office_lobby_' + id); if (await use(/Stairs up|shop door/)) await sleep(1500); } await at(f.open);
    OK(`   ${id} shared room: ` + await ev(() => G.scene.interactables.map(i => i.label).filter(l => /desk|office|corner/i.test(l || '')).join(' | ')) + ' · stations ' + JSON.stringify(await ev(j => { try { return G.jobStory.debug.stations(j); } catch (e) { return String(e); } }, id))); await shot('office_' + id + '_open');
    await ev(() => { G.state.jobs.job.level = 3; }); const wr = await ev(j => G.jobs.job(j).room, id); (wr === f.own ? OK : BAD)(`   level 3 work room: ${wr}`);
    if (f.lobby === 'lobby:7' && f.own === 'meridian_top') { if (await use(/^Lift$/)) await menu('21 '); } else if (await use(/back office|mezzanine|Upstairs|corner office/)) await sleep(1500); await at(f.own);
    if (await use(/corner/)) { await sleep(400); await menu(id === 'accountant' ? 'A tall plant' : id === 'drafter' ? 'A warm lamp' : 'A picture'); } await sleep(500);
    OK(`   ${id} own room: ` + await ev(() => G.scene.interactables.map(i => i.label).filter(l => /desk|office|corner/i.test(l || '')).join(' | ')) + ' · thing ' + await ev(() => G.meridian.thing()) + ' · stations ' + JSON.stringify(await ev(j => { try { return G.jobStory.debug.stations(j); } catch (e) { return String(e); } }, id))); await shot('office_' + id + '_own');
    if (await use(/Back to|Down to|^Lift$/)) { if (f.own === 'meridian_top') await menu('9 '); else await sleep(1400); } OK('   and back: ' + await ev(() => G.scene.roomId)); await shot('office_' + id + '_open_senior'); }
  await ev(() => { G.save(); }); const kept = await ev(() => (localStorage.getItem('maplebay.save.v1') || '').includes('"meridian":{"thing":"')); (kept ? OK : BAD)('   the chosen thing is in the save: ' + kept);
};
/* ------------------------------------------------------------------ 5. the classic switch */
S.classic = async () => {
  const id = A1 || 'grocery_clerk'; await boot(10); await skillsUp(); await sleep(1000);
  await ev(j => { G.jobs.apply(j); try { G.phone.unlock && G.phone.unlock('jobs'); } catch (e) { } G.phone.open('jobs'); }, id); await sleep(600); await pg.getByText('My Job', { exact: true }).first().click().catch(() => { }); await sleep(300);
  const b1 = pg.getByText('Use classic shifts', { exact: false }).first(); if (!(await b1.count())) return BAD('classic: no switch button on the phone'); await b1.scrollIntoViewIfNeeded(); await shot('classic_1_before'); await b1.click(); await sleep(400); await shot('classic_2_on');
  let s = await ev(j => ({ classic: G.jobGames.isClassic(j), live: !!G.jobGames.live(j), btn: ([...document.querySelectorAll('button')].find(b => /Classic shifts: ON/.test(b.textContent)) || {}).textContent || '' }), id); if (!s.classic || s.live) BAD('classic: the phone button did not switch the job to classic ' + JSON.stringify(s)); else OK('classic ON by the phone button: ' + s.btn);
  await ev(() => G.phone.close()); await ev(async j => { G.jobs.quiet = true; await G.jobs.debugStart(j, 1); }, id); await sleep(500);
  s = await ev(() => { const h = G.jobs.hud(); return { plan: h && h.plan ? h.plan.name : null, orders: h ? h.orders.length : -1 }; }); if (s.plan) BAD('classic: a classic shift still shows phases: ' + s.plan); else OK('classic shift: no phases, ' + s.orders + ' tickets'); await shot('classic_3_shift');
  const r = await workShift(8); OK(`classic shift: ${r.steps} steps, station games: ${Object.keys(r.games).join(', ') || 'none'}`); if (Object.keys(r.games).length) BAD('classic: a station game opened in a classic shift');
  const sum = await ev(() => { G.jobs.quiet = true; const x = G.jobs.debugFinish(); return x ? { pay: x.pay, card: !!x.card, score: x.score } : null; }); OK('classic shift ended: ' + JSON.stringify(sum)); if (sum && sum.card) BAD('classic: the summary of a classic shift carries a job-games card');
  await ev(() => { G.phone.open('jobs'); }); await sleep(600); await pg.getByText('My Job', { exact: true }).first().click().catch(() => { }); const b2 = pg.getByText('Classic shifts: ON', { exact: false }).first(); if (await b2.count()) { await b2.scrollIntoViewIfNeeded(); await b2.click(); await sleep(300); } else BAD('classic: no "Classic shifts: ON" button to switch back'); await ev(() => G.phone.close());
  await ev(async j => { G.jobs.quiet = true; await G.jobs.debugStart(j, 1); }, id); await sleep(400); s = await ev(() => { const h = G.jobs.hud(); return h && h.plan ? h.plan.name : null; }); if (!s) BAD('classic: after switching back the new shift has no phases'); else OK('switched back: the shift is the job game again, phase "' + s + '"'); await ev(() => { G.jobs.debugFinish(); });
  await ev(() => { G.jobGames.setClassic('*', true); }); s = await ev(() => G.jobGames.list().filter(j => G.jobGames.live(j)).length); if (s) BAD(`classic '*': ${s} jobs are still live`); else OK("classic '*': no job is live");
  await ev(() => { G.save(); }); await resume();
  s = await ev(j => ({ loaded: !!(G.state.jobs && G.state.jobs.job), star: G.jobGames.isClassic(j), live: G.jobGames.list().filter(x => G.jobGames.live(x)).length, job: G.state.jobs.job && G.state.jobs.job.id }), id); OK('after save + reload: ' + JSON.stringify(s)); if (!s.loaded) BAD('classic: the save was not loaded'); else if (!s.star) BAD("classic '*' did not survive save + reload");
  await ev(() => { G.jobGames.setClassic('*', false); }); s = await ev(() => G.jobGames.list().filter(j => G.jobGames.live(j)).length); if (!s) BAD("classic '*' off: no job is live again"); else OK(`classic '*' off: ${s} jobs live again`);
};
/* ------------------------------------------------------------------ 6. save + load in the middle */
S.saveload = async () => {
  const id = A1 || 'barista'; await boot(10); await skillsUp(); await sleep(1000); await ev(async j => { G.jobs.quiet = true; await G.jobs.debugStart(j, 2); }, id); const r = await workShift(4); OK(`saveload ${id}: worked ${r.steps} steps`);
  await ev(() => { G.jobs.debugPlay(); }); for (let i = 0; i < 100 && !(await ev(() => !!G.minigame.MG.cur)); i++) await sleep(50); const inGame = await ev(() => ({ game: !!G.minigame.MG.cur, hold: G.clockHold || 0 })); OK('a station game is open: ' + JSON.stringify(inGame)); await shot('saveload_1_ingame');
  await ev(() => { G.save(); }); const key = await ev(() => Object.keys(localStorage).join(',')); OK('saved; localStorage keys: ' + key);
  const m0 = await ev(() => G.money.get()); await resume(); await shot('saveload_2_after_reload'); OK('money before the reload ' + m0 + ', toasts after: ' + await ev(() => [...document.querySelectorAll('#toasts > *')].map(e => e.textContent).join(' / ')));
  let s = await ev(() => ({ scene: G.scene && G.scene.id, job: G.state.jobs && G.state.jobs.job && G.state.jobs.job.id, on: !!G.jobs.onShift(), hold: G.clockHold || 0, modal: G.modal, hud: !!document.getElementById('jobhud'), mg: !!document.querySelector('.mg'), money: G.money.get(), level: G.state.jobs && G.state.jobs.job && G.state.jobs.job.level, last: G.jobs.lastSummary() && { pay: G.jobs.lastSummary().pay, reason: G.jobs.lastSummary().reason } })); OK('after reload mid-game: ' + JSON.stringify(s));
  if (!s.job) BAD('saveload: the job is gone after save + Continue'); if (s.on) BAD('saveload: still on shift after a reload'); if (s.hold) BAD('saveload: G.clockHold is ' + s.hold + ' after a reload'); if (s.hud) BAD('saveload: the shift HUD is still there after a reload'); if (s.mg) BAD('saveload: a game sheet is open after a reload');
  /* same page: G.load() while a game is open */
  await boot(10); await skillsUp(); await sleep(800); await ev(async j => { G.jobs.quiet = true; await G.jobs.debugStart(j, 2); }, id); await workShift(2); await ev(() => { G.jobs.debugPlay(); }); for (let i = 0; i < 100 && !(await ev(() => !!G.minigame.MG.cur)); i++) await sleep(50);
  await ev(() => { G.save(); G.load(); }); await sleep(1500); s = await ev(() => ({ on: !!G.jobs.onShift(), hold: G.clockHold || 0, modal: G.modal, hud: !!document.getElementById('jobhud'), mg: !!document.querySelector('.mg') })); OK('after G.save + G.load with a game open (same page): ' + JSON.stringify(s)); await shot('saveload_3_load_in_place');
  if (s.on) BAD('load in place: still on shift'); if (s.hold) BAD('load in place: G.clockHold is ' + s.hold); if (s.hud) BAD('load in place: the HUD is still there'); if (s.mg) BAD('load in place: the game sheet is still open');
  /* reload at the pay card */
  await boot(10); await skillsUp(); await sleep(800); await ev(async j => { G.jobs.quiet = false; await G.jobs.debugStart(j, 2); G.jobs.quiet = false; }, id); await workShift(3); await ev(() => { G.jobs.quiet = false; G.jobs.debugFinish(); }); const c = await payCard('saveload_paycard'); await shot('saveload_4_paycard'); await ev(() => { G.save(); });
  const m1 = await ev(() => G.money.get()); await resume(); await shot('saveload_5_after_paycard_reload'); OK('money at the pay card before the reload: ' + m1);
  s = await ev(() => ({ on: !!G.jobs.onShift(), hold: G.clockHold || 0, modal: G.modal, hud: !!document.getElementById('jobhud'), res: !!document.querySelector('.jobres'), money: G.money && G.money.get && G.money.get() })); OK('after a reload at the pay card: ' + JSON.stringify(s)); if (s.on || s.hold || s.hud) BAD('reload at the pay card left something on: ' + JSON.stringify(s)); if (s.modal > 0 && !s.res) BAD('reload at the pay card: G.modal is ' + s.modal + ' with no window open');
};
/* ------------------------------------------------------------------ 7. auto-work */
S.auto = async () => {
  const id = A1 || 'nurse', lvl = +(A2 || 2); await boot(10); await skillsUp(); await sleep(1000); await ev(() => { window.__mg = 0; setInterval(() => { if (document.querySelector('.mg')) window.__mg++; }, 100); });
  await ev(([j, l]) => { G.jobs.debugStart(j, l, { story: true }); }, [id, lvl]); const { card } = await toCard(null); if (!card) return BAD('auto: no clock-in card'); await shot(`auto_${id}_card`); await pg.locator('.jsc-b[data-js="skip"]').click(); await sleep(1500); await shot(`auto_${id}_running`);
  const c = await payCard(`auto_${id}`); if (!c) return; await shot(`auto_${id}_pay`); const mg = await ev(() => window.__mg); if (mg) BAD(`auto ${id}: a game sheet popped up during auto-work (${mg} samples)`); else OK('   no game sheet during auto-work');
  if (!(c.paid > 0)) BAD(`auto ${id}: paid ${c.paid}`); if (!/auto-worked/.test(c.head)) BAD(`auto ${id}: the card does not say that the shift was auto-worked`); if (c.rows.some(r => /goal/.test(r[2]) && /^\+/.test(r[1]))) BAD(`auto ${id}: a goal paid out on an auto-worked shift`);
  await closePay(); const st = await ev(() => ({ modal: G.modal, hold: G.clockHold || 0, hud: !!document.getElementById('jobhud'), on: !!G.jobs.onShift() })); if (st.modal || st.hold || st.hud || st.on) BAD(`auto ${id}: after Clock out something is left: ${JSON.stringify(st)}`); else OK('   clean after Clock out');
};
/* ------------------------------------------------------------------ 8. beat 1 of a story arc */
S.beat = async () => {
  for (const id of (A1 ? [A1] : NEW10)) {
    const st = await (async () => { await boot(10); return ev(j => G.jobs.job(j).shifts.start, id); })(); await boot(st); await ev(j => { G.jobs.debugStart(j, 1, { story: true }); }, id);
    const { card, lines } = await toCard('beat_' + id); const cast = await ev(j => { try { const c = G.jobStory.cast ? G.jobStory.cast(j) : null; return c ? c.people.map(p => p.short || p.name) : null; } catch (e) { return null; } }, id);
    OK(`beat ${id}: ${lines.length} bubbles, speakers: ${[...new Set(lines.map(l => l.who))].join(', ')}` + (cast ? ` (cast: ${cast.join(', ')})` : '')); for (const l of lines) OK(`   ${l.who || '(narrator)'}: ${l.text.slice(0, 150)}${l.opts.length ? '  [' + l.opts.join(' / ') + ']' : ''}`);
    if (!lines.length) BAD(`beat ${id}: no beat played at the first clock-in`); if (!lines.some(l => l.opts.length)) BAD(`beat ${id}: beat 1 showed no choice`); if (!card) BAD(`beat ${id}: no clock-in card after the beat`); else await shot('beat_' + id + '_card');
  }
};
export { S, A1, A2, br, srv, finds };
const MAIN = /jobs_surfaces\.mjs$/.test(process.argv[1] || '');
if (!MAIN) { /* imported by another script: it drives the page itself */ }
else if (!S[sc]) { console.log('scenarios: ' + Object.keys(S).join(', ')); await br.close(); srv.close(); }
else { try { await S[sc](); } catch (e) { BAD('scenario crashed: ' + (e.stack || e.message).slice(0, 400)); } if (errs.length) BAD('page errors: ' + [...new Set(errs)].slice(0, 5).join(' | ')); console.log(finds ? finds + ' finding(s)' : 'no findings'); await br.close(); srv.close(); }
