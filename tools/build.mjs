// Build a single self-contained HTML file: node tools/build.mjs  -> dist/index.html
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { build } from 'esbuild';
import { ROOT } from './artfiles.mjs'; import { genModules } from './modules.mjs'; import { genManifestModule, audioBlocks } from './audio_pack.mjs';
genModules(); genManifestModule();
const r = await build({ entryPoints: [path.join(ROOT, 'src/main.js')], bundle: true, format: 'iife', minify: !process.argv.includes('--dev'), write: false, target: 'es2020', legalComments: 'none' });
const js = r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
let css = fs.readFileSync(path.join(ROOT, 'src/ui/style.css'), 'utf8');
for (const f of fs.readdirSync(path.join(ROOT, 'src/ui'))) if (f.endsWith('.css') && f !== 'style.css') css += '\n' + fs.readFileSync(path.join(ROOT, 'src/ui', f), 'utf8');
let font = ''; const fp = path.join(ROOT, 'assets/font.woff2'); if (fs.existsSync(fp)) font = `@font-face{font-family:"Pixelify Sans";font-weight:400 700;src:url(data:font/woff2;base64,${fs.readFileSync(fp).toString('base64')}) format("woff2")}`;
/* PACKED BUILD (jobs round 2, 2026-12-10: the single file was about to outgrow the 16 MB publishing limit): the game code rides gzipped as base64 in an inert block and a tiny loader
   inflates it with DecompressionStream and runs it as one inline script. About 10 MB of code becomes about 3 MB. Without --pack the file is as before. */
const PACK = !process.argv.includes('--no-pack');   /* packed by default since 2026-12-10; --no-pack writes the plain script as before */
const LB = (js.match(/\(\?<[=!]/g) || []).length; if (LB) console.log('WARNING: ' + LB + ' regex lookbehind(s) in the bundle: old iOS Safari cannot parse them (owner msg 149). Find them in src and rewrite.');
/* the loader: DecompressionStream where the browser has it (Chrome 80+, Safari 16.4+), otherwise a small inflate in plain JavaScript (old iOS: owner msg 149 keeps iOS 15 alive) */
const LOADER = String.raw`(function(){
function inf(s,n){var o=new Uint8Array(n),op=0,p=0,b=0,c=0,LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13],OR=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];
function bits(k){while(c<k){b|=s[p++]<<c;c+=8}var v=b&((1<<k)-1);b>>>=k;c-=k;return v}
function tree(l){var cn=new Uint16Array(16),of=new Uint16Array(16),sy=new Uint16Array(l.length),i;for(i=0;i<l.length;i++)cn[l[i]]++;cn[0]=0;for(i=1;i<16;i++)of[i]=of[i-1]+cn[i-1];for(i=0;i<l.length;i++)if(l[i])sy[of[l[i]]++]=i;return{c:cn,s:sy}}
function dec(t){var code=0,first=0,idx=0,len,cn;for(len=1;len<16;len++){code|=bits(1);cn=t.c[len];if(code-cn<first)return t.s[idx+(code-first)];idx+=cn;first+=cn;first<<=1;code<<=1}throw new Error("bad data")}
var i,fl=new Uint8Array(288),fd=new Uint8Array(30);for(i=0;i<288;i++)fl[i]=i<144?8:i<256?9:i<280?7:8;for(i=0;i<30;i++)fd[i]=5;var FL=tree(fl),FD=tree(fd);
for(;;){var fin=bits(1),ty=bits(2),lt,dt,sy;
if(ty===0){b=0;c=0;var ln0=s[p]|s[p+1]<<8;p+=4;o.set(s.subarray(p,p+ln0),op);op+=ln0;p+=ln0}
else{if(ty===1){lt=FL;dt=FD}else{var hl=bits(5)+257,hd=bits(5)+1,hc=bits(4)+4,cl=new Uint8Array(19);for(i=0;i<hc;i++)cl[OR[i]]=bits(3);var ct=tree(cl),ls=new Uint8Array(hl+hd);for(i=0;i<hl+hd;){sy=dec(ct);if(sy<16)ls[i++]=sy;else{var pv=0,rp;if(sy===16){pv=ls[i-1];rp=3+bits(2)}else if(sy===17)rp=3+bits(3);else rp=11+bits(7);while(rp--)ls[i++]=pv}}lt=tree(ls.subarray(0,hl));dt=tree(ls.subarray(hl))}
for(;;){sy=dec(lt);if(sy<256)o[op++]=sy;else if(sy===256)break;else{sy-=257;var ln=LB[sy]+bits(LE[sy]),ds=dec(dt),d=DB[ds]+bits(DE[ds]);for(var k=0;k<ln;k++,op++)o[op]=o[op-d]}}}
if(fin)break}return o}
function run(t){var m=document.getElementById("mbz");if(m)m.parentNode.removeChild(m);var e=document.createElement("script");e.textContent=t;document.body.appendChild(e)}
function fail(err){throw err}
var el=document.getElementById("mbz"),b=atob(el.textContent),u=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)u[i]=b.charCodeAt(i);b=null;
function slow(){var n=(u[u.length-4]|u[u.length-3]<<8|u[u.length-2]<<16|u[u.length-1]<<24)>>>0;run(new TextDecoder().decode(inf(u.subarray(10,u.length-8),n)))}
if(typeof DecompressionStream==="function"&&!window.__mbSlowInflate){try{new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text().then(run,function(){slow()})}catch(e){slow()}}else slow();
})();`;
const packed = code => { const gz = zlib.gzipSync(Buffer.from(code, 'utf8'), { level: 9 }); if (gz[3] !== 0) throw new Error('gzip header has flags: the plain-JS loader expects a 10-byte header');
  return `<script type="application/octet-stream" id="mbz">${gz.toString('base64')}</script><script>${LOADER}</script>`; };
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
html = html.replace(/<style>@font-face.*?<\/style>/, '').replace('<link rel="stylesheet" href="src/ui/style.css">', () => `<style>${font}${css}</style>`).replace('<script type="module" src="src/main.js"></script>', () => (PACK ? packed(js) : `<script>${js}</script>`));
/* the ambience recordings ride at the very end of the file as inert base64 blocks (never parsed as script; src/sim/audio.js reads one when it is first needed). --no-audio leaves them out */
const amb = process.argv.includes('--no-audio') ? { html: '', bytes: 0, count: 0 } : audioBlocks(); if (amb.html) html = html.replace('</body>', () => amb.html + '</body>');
fs.mkdirSync(path.join(ROOT, 'dist'), { recursive: true }); fs.writeFileSync(path.join(ROOT, process.argv.includes('--out-pack-test') ? 'dist/pack_test.html' : 'dist/index.html'), html);
console.log('dist/index.html', (html.length / 1024).toFixed(0) + ' KB' + (amb.count ? ' (of which ambience recordings: ' + amb.count + ' stretches, ' + (amb.html.length / 1024).toFixed(0) + ' KB)' : ''));
