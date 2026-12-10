// hire_check.mjs — the HIRING REQUIREMENTS of one job, both ways (round 2, docs/wip/new_jobs_howto.md "Hiring requirements"), and its DOOR both ways.
//   node tools/hire_check.mjs <jobId> [--meet "js that makes the requirement true"]
// Prints: the listing's hire rows before / after, what apply() returns before (must be false, or 'test' for an interview) and after (hired), door in / out.
// For a 'test' job it applies inside the room, plays the interview with the game's own want() hints and expects to be hired; then (fresh page) lets it time out and expects "come back tomorrow".
import { spawn } from 'node:child_process';
const a = process.argv.slice(2), job = a[0], mi = a.indexOf('--meet'), meet = mi >= 0 ? a[mi + 1] : '';
const run = (ev, wait = 800) => new Promise(res => { const p = spawn('node', ['tools/shot.mjs', '--url', '?scene=city&t=10&jobwip=1', '--w', '390', '--h', '844', '--out', 'hire_' + job, '--wait', String(wait), '--eval', ev]); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('close', () => res(o.split('\n').filter(l => /eval|error/i.test(l)).join('\n').slice(0, 1800))); });
const PLAY = `const sleep = ms => new Promise(r => setTimeout(r, ms)); const play = async (good) => { for (let i = 0; i < 400; i++) { const c = G.minigame.MG.cur; if (!c) return i; if (good) { const s = c.state(), w = s.want || {}; if (!s.done && !s.counting && w.ready && w.x !== undefined) { const q = c.toClient(w.x, w.y), o = { clientX: q.x, clientY: q.y, bubbles: true, pointerId: 1 }; c.canvas.dispatchEvent(new PointerEvent('pointerdown', o)); await sleep(40); c.canvas.dispatchEvent(new PointerEvent('pointerup', o)); } } await sleep(260); } return -1; };
const L = () => { const l = G.jobs.listings().find(x => x.id === '${job}'); return l ? { eligible: l.eligible, note: l.note, hire: l.hire.map(h => (h.test ? 'TEST ' : h.met ? 'OK ' : 'NO ') + h.label + (h.need ? ' ' + h.have + '/' + h.need : '')) } : null; };
try { G.firstTime.setEnabled(false); } catch (e) {} const J = G.jobs.job('${job}'), out = { before: L() };`;
const test = await run(`${PLAY} out.kind = (J.hire || []).map(h => h.kind).join(',');
out.applyBefore = G.jobs.apply('${job}'); await sleep(300); out.gameOpenOutside = !!G.minigame.MG.cur; out.jobBefore = (G.jobs.current() || {}).id || null;
const door = G.quietPlaces && G.quietPlaces.list().find(q => q.job === '${job}'); if (door) { out.door = door.door ? [door.door.x, door.door.y] : null; G.quietPlaces.enter(door.id); await sleep(1800); out.inside = G.scene.id; }
${meet ? `await (async () => { ${meet} })(); out.afterMeet = L();` : ''}
const r = G.jobs.apply('${job}'); out.applyAfter = typeof r === 'object' ? 'hired' : r; await sleep(1200); if (G.minigame.MG.cur) { out.interview = G.minigame.MG.cur.def.title; out.ticks = await play(true); await sleep(4500); }
out.jobAfter = (G.jobs.current() || {}).id || null;
if (door) { const ex = (G.scene.interactables || []).find(i => i.exit || /Exit/.test(i.label || '')); if (ex) { G.useInteractable(ex); await sleep(3500); out.outside = G.scene.id; out.at = [Math.round(G.player.x), Math.round(G.player.y)]; } }
return out;`, 1500);
console.log(job, test);
if (/"kind":"[^"]*test/.test(test)) {
  const fail = await run(`${PLAY} const door = G.quietPlaces.list().find(q => q.job === '${job}'); G.quietPlaces.enter(door.id); await sleep(1800); out.apply = G.jobs.apply('${job}'); await sleep(1200); out.interview = G.minigame.MG.cur ? G.minigame.MG.cur.def.title : null; out.ticks = await play(false); await sleep(4500); out.job = (G.jobs.current() || {}).id || null; out.after = L(); out.applyAgain = G.jobs.apply('${job}'); return out;`, 1500);
  console.log(job, 'FAIL PATH', fail);
}
