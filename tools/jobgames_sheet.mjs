// jobgames_sheet.mjs — one contact sheet of a job's game shots: node tools/jobgames_sheet.mjs <jobId> [--level n]  ->  out/shots/jg_<job>_sheet.png  (needs jobgames_check --shots first)
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { ROOT } from './artfiles.mjs';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const job = process.argv[2], li = process.argv.indexOf('--level'), lvl = li > 0 ? process.argv[li + 1] : null, dir = path.join(ROOT, 'out/shots');
const files = fs.readdirSync(dir).filter(f => f.startsWith(`jg_${job}_`) && f.endsWith('.png') && !f.includes('_sheet') && (!lvl || f.endsWith(`_L${lvl}.png`))).sort();
if (!files.length) { console.log('no shots for ' + job); process.exit(1); }
const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1180, height: 800 } });
await pg.setContent(`<body style="margin:0;background:#333;display:flex;flex-wrap:wrap;gap:6px;padding:6px;font:12px sans-serif;color:#fff">${files.map(f => `<div><div>${f.replace(`jg_${job}_`, '').replace('.png', '')}</div><img style="width:286px;display:block" src="data:image/png;base64,${fs.readFileSync(path.join(dir, f)).toString('base64')}"></div>`).join('')}</body>`);
const out = path.join(dir, `jg_${job}_sheet.png`); await pg.screenshot({ path: out, fullPage: true }); console.log(out, files.length + ' shots'); await br.close();
