// Meridian Twin Towers, the working floors (rooms: scenes/rooms/meridian.js). `furn.mer.*`:
//   mer.mydesk   p.kind 'cub' (a cubicle with YOUR name on the partition) | 'office' (the desk of an office of your own, a brass plate on its front); p.name, p.firm
//   mer.glassY / mer.glassX   a glazed office front / side: a solid base, frames up to 2.3 (lines do not hide the room behind); p.w | p.d, p.c, p.t + p.gold (a name plate), p.tx
//   mer.sign     a firm's sign on the back wall (p.t, p.c, p.w)
//   mer.thing    the one thing you chose for your office: p.kind 'plant' | 'lamp' | 'picture' | '' (an empty corner)
import { box, qy, qz, lw, lit, dk, lt, signY, cyl } from '../../engine/raster.js';
import { F, frameY, frameX, table, chair, monitor, plant, lamp, keyboard, cup } from './_lib.js';

const INK = '#2a2733', GOLDC = '#e8c06a';
const up = (s, n) => String(s || '').toUpperCase().replace(/[^A-Z0-9 .&'-]/g, '').slice(0, n || 14).trim();

export default [
  F('mer.mydesk', ['mer_mydesk', 'office', 'desk', 'computer'], [2.4, 2, 1.5], p => {
    const nm = up(p.name, 8) || 'VACANT';
    if (p.kind === 'office') {
      const c = '#6a4028'; chair(1, .1, 1, '#2a2733', { bh: 1.15 });
      box(.15, .75, 0, 2.1, .85, .7, c); qy(.15, 2.25, 1.6, 0, .08, dk(c, .5)); for (let i = 0; i < 3; i++) frameY(.25 + i * .68, .8 + i * .68, 1.6, .16, .6, dk(c, .35)); box(.1, .7, .7, 2.2, .95, .07, lt(c, .12));
      monitor(.5, .85, .77, .55, .38, { scr: '#3a6ea5', seed: 5 }); keyboard(.58, 1.2, .771); cup(1.75, 1.2, .77, '#c0563a'); lamp(1.95, .95, .77, .5, '#3f8f8a');
      signY(nm, .15, 2.25, 1.61, .16, .62, GOLDC, INK);
    } else {
      const c = p.pc || '#3f8f8a', d = '#e8dcc4';
      box(0, 0, 0, .08, 1.6, 1.35, c); box(.08, 0, 0, 2.32, .08, 1.35, c); lw([.08, .08, 1.35], [2.4, .08, 1.35], lt(c, .4));
      signY(nm, .1, 2.3, .085, .86, 1.33, '#ffd84a', INK);
      table(.12, .12, 2.2, .65, .75, d, { leg: '#8a9098', inset: .04 }); monitor(.75, .18, .75, .5, .36, { scr: '#3a6ea5', seed: 2 }); keyboard(.8, .48, .751); cup(.35, .42, .75, '#c0563a'); plant(1.85, .3, .75, .45);
      chair(.8, .95, 3, '#3a4a6a');
    }
  }, { use: p => (p.kind === 'office' ? { x: 1.2, y: 1.9 } : { x: 1.05, y: 1.75 }) }),

  F('mer.glassY', ['mer', 'partition'], p => [p.w || 2, .12, 2.4], p => {
    const w = p.w || 2, c = p.c || '#8a9ab0'; box(0, 0, 0, w, .12, p.h || .85, c, { t: lt(c, .25) });
    frameY(0, w, .06, p.h || .85, 2.3, '#5a6272'); for (let x = 1; x < w - .1; x += 1) lw([x, .06, p.h || .85], [x, .06, 2.3], '#5a6272'); lw([.1, .06, 1.7], [w - .1, .06, 1.9], '#e4f0f8'); lw([.1, .06, 1.3], [Math.min(w - .1, .9), .06, 1.45], '#e4f0f8');
    if (p.t) { const a = p.tx === undefined ? Math.max(0, w - 2.3) : p.tx, b = Math.min(w, a + 2.2); signY(up(p.t, Math.floor((b - a) * 4)), a, b, .13, 1.12, 1.6, p.gold ? GOLDC : '#f8f4ea', INK); lw([a, .13, 1.12], [b, .13, 1.12], INK); }
  }, {}),

  F('mer.glassX', ['mer', 'partition'], p => [.12, p.d || 2, 2.4], p => {
    const d = p.d || 2, c = p.c || '#8a9ab0'; box(0, 0, 0, .12, d, p.h || .85, c, { t: lt(c, .25) });
    frameX(.06, 0, d, p.h || .85, 2.3, '#5a6272'); for (let y = 1; y < d - .1; y += 1) lw([.06, y, p.h || .85], [.06, y, 2.3], '#5a6272'); lw([.06, .15, 1.9], [.06, Math.min(d - .1, 1.1), 1.7], '#e4f0f8');
  }, {}),

  F('mer.sign', ['mer', 'sign', 'decor'], p => [p.w || 2.6, .1, .45], p => { const w = p.w || 2.6, c = p.c || '#3a4a6a'; signY(up(p.t), 0, w, .05, 0, .42, c, p.ink || '#f8f4ea'); lw([0, .05, 0], [w, .05, 0], dk(c, .4)); },
    { wall: true, mount: 2.05, solid: false }),

  F('mer.thing', ['mer_thing', 'decor'], [.7, .7, 1.7], p => {
    const k = p.kind;
    if (k === 'plant') plant(.35, .35, 0, 1.5, { pot: '#f1ede4' });
    else if (k === 'lamp') { cyl(.35, .35, 0, .16, .04, '#3a3f4c', { ol: false }); lw([.35, .35, .04], [.35, .35, 1.35], '#8a6a3a'); box(.15, .15, 1.3, .4, .4, .32, '#f6e08a', { t: '#fff6c8' }); lit(() => qz(.1, .6, .1, .6, .005, '#fff6c822')); }
    else if (k === 'picture') { lw([.12, .5, 0], [.3, .3, 1.45], '#8a6a3a'); lw([.58, .5, 0], [.4, .3, 1.45], '#8a6a3a'); lw([.35, .12, 0], [.35, .28, 1.3], '#8a6a3a'); box(.08, .3, .55, .54, .05, .72, '#6a4028'); qy(.13, .57, .36, .6, 1.22, '#9fd4ee'); qy(.13, .57, .36, .6, .82, '#3f8f8a'); qy(.3, .42, .36, .82, 1.05, '#e8843a'); }
    else { lw([.1, .1, 0], [.6, .1, 0], '#8a8478'); lw([.6, .1, 0], [.6, .6, 0], '#8a8478'); lw([.6, .6, 0], [.1, .6, 0], '#8a8478'); lw([.1, .6, 0], [.1, .1, 0], '#8a8478'); }
  }, { solid: false, use: { x: .35, y: .95 } }),
];
