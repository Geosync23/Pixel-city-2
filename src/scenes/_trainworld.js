// The REAL city outside the train (private helper of trainride.js; owner msg 292: "we should be able to see the world outside of us").
//
// While the cutaway ride plays in scene 'train', this draws the cached city scene (G.sceneCache.get('city')) with a SECOND Renderer, with its camera tied to
// the trainset's true place on the viaduct (G.rail.trainState -> x, y; world.rail.deckZ -> height). It paints straight onto the game's canvas, from the train
// scene's underlay (trainride.js drawBack: after the game has cleared the frame, before the car and the people are drawn), so the interior is drawn over
// the real city: real time of day, weather, lights, traffic, people, other trains. (First version: an off-screen canvas copied over each frame. That one
// copy was the single biggest cost of the ride on a slow phone, 16% of the frame time in tools/perf.mjs; painting in place has no copy.)
//
//   const wv = createWorldView();
//   wv.step(dt, gm)            every scene update: notes the world steps of this frame (they are replayed for the city in frame())
//   wv.frame(o) -> bool        once per frame from the underlay: moves the city camera, lets the city live, paints it onto the game canvas. false = not possible (no city)
//        o: { x, y: the train's place in the city, ax, ay: the point of the TRAIN scene (world units, z 0) that stands on it, dir, train: the trainset ridden }
//   wv.warm(o)                 on entering (under the fade): the ground and the things round the train are painted ahead
//   wv.release()               on leaving the scene
//   wv.stats() -> { ms: average ms per frame for the city (systems + paint), maxSys, maxDraw: the worst frame of each since the last call, items }
//
// How the city stays alive: the systems that move the street only run while G.scene is the city (traffic, crowd, the other trains, planes). For the few
// calls made here the globals they read are switched to the city's (G.scene, G.world, G.cam, G.camTarget, G.env) and switched back in a finally: asCity().
// Nothing else of the game sees that. LIVE lists the systems stepped; the list is short on purpose (no story, no navigator, no transit prompts).
// The city's own underlays / overlays (G.underlays, G.overlays: puddles, water, rain, snow, fog) are drawn with it, so the weather is outside the car.
// Our own trainset is not drawn (the cutaway car stands in its place): its cars are left out of the entity list, as is the player.
// The old parallax backdrop (_trainbg.js) is untouched and still selectable: see the switch in trainride.js.
import { G } from '../core/game.js';
import { Renderer } from '../engine/render.js';
import { BAKE } from '../engine/sprites.js';
import { U } from '../engine/raster.js';
import { ambient } from '../core/clock.js';

export const LIVE = ['traffic', 'crowd', 'rail', 'planes'];
/** height of the car floor above the track bed, in units: the car is drawn bigger than a city car, its floor a little above the deck */
export const FLOOR_Z = .55;
/** the train is several times faster than anything else the camera follows (22 units a second at 1x): while the city is painted for the train the renderer's
 *  bake-ahead looks this much further along the way (px; engine/sprites.js BAKE.lookMax / chunkLookMax are put back right after) */
export const LOOK = { lookMax: 720, chunkLookMax: 1000 };

export function createWorldView() {
  let rd = null, ms = 0, own = null, hooks = null, mxS = 0, mxD = 0, odt = 0, lastT = 0;
  const cam = { x: 0, y: 0, fx: 0, fy: 0, sx: 0, sy: 0 }, focus = { x: 0, y: 0, z: 0 }, ents = [], steps = [];
  const city = () => G.sceneCache.get('city');
  /* run fn with the game's globals pointing at the city (see the header) */
  const asCity = (C, env, fn) => {
    const s0 = G.scene, w0 = G.world, c0 = G.cam, t0 = G.camTarget, e0 = G.env;
    G.scene = C; G.world = C.world; G.cam = cam; G.camTarget = focus; G.env = env;
    try { fn(); } finally { G.scene = s0; G.world = w0; G.cam = c0; G.camTarget = t0; G.env = e0; }
  };
  const mkHooks = C => ({
    under: (ctx, c) => { for (const f of G.underlays) f(ctx, c); },
    lights: (m, c, pool) => { if (C.lights) C.lights(m, c, pool); },
    over: (ctx, c) => { for (const f of G.overlays) f(ctx, c, odt); },   /* (rain, snow, fog and the like: they are drawn outside the car, and animate by the real frame time) */
  });
  return {
    step(dt, gm) { if (steps.length < 16) steps.push(dt, gm); },
    /* the city camera: the train's place in the city falls on the point (ax, ay, 0) of the train scene, wherever the scene's own camera is */
    _aim(o) {
      const C = city(); if (!C || !C.world || !G.renderer) return null; const W = G.W, H = G.H, w = C.world;
      /* the second renderer shares the game's canvas (its own light / glow buffers are sized here by hand: Renderer.resize would clear the canvas) */
      if (!rd || rd.cv !== G.cv) { rd = new Renderer(G.cv); hooks = mkHooks(C); }
      if (rd.W !== W || rd.H !== H) { rd.W = W; rd.H = H; rd.B.width = W; rd.B.height = H; rd.M.width = W; rd.M.height = H; const t = (rd.nl && rd.nl.tile) || 256; rd.F.width = Math.max(W, t); rd.F.height = Math.max(H, t); }
      const z = (w.rail && w.rail.deckZ ? w.rail.deckZ(o.x, o.y) : 6) + FLOOR_Z; focus.x = o.x; focus.y = o.y; focus.z = z;
      cam.x = Math.round((o.x - o.y) * U) - Math.round((o.ax - o.ay) * U) + G.cam.x; cam.y = Math.round((o.x + o.y) * U / 2 - z * U) - Math.round((o.ax + o.ay) * U / 2) + G.cam.y; cam.fx = cam.x + (W - 1) / 2; cam.fy = cam.y + (H - 1) / 2;
      return C;
    },
    /** on entering the ride (under the fade): the ground and the things round the train are painted now, not in the first frames */
    warm(o) { const C = this._aim(o); if (C) rd.warm(C.world, cam); },
    frame(o) {
      const t0 = performance.now(), C = this._aim(o); if (!C) return false; const w = C.world; rd.frameNo = G.renderer.frameNo - 1;   /* one frame count for both renderers: the city's ground chunks are kept by 'drawn longest ago' */ odt = Math.min(.05, Math.max(0, G.time - lastT)); lastT = G.time;
      const env = C.env ? C.env(G.state.t) : ambient(G.state.t, G.state.weather);
      asCity(C, env, () => {
        const ta = performance.now();
        for (let i = 0; i < steps.length; i += 2) for (const s of G.systems) if (s.update && LIVE.includes(s.name)) { try { s.update(steps[i], steps[i + 1]); } catch (e) { if (!s._twErr) { s._twErr = true; console.warn('train view: ' + s.name + ': ' + e.message); } } }
        const tb = performance.now(); if (tb - ta > mxS) mxS = tb - ta;
        steps.length = 0; ents.length = 0; const E = C.ents; own = null;
        for (let i = 0; i < E.length; i++) { const e = E[i]; if (e.isPlayer) continue; if (e.isTrain && e.set && e.set.dir === o.dir && e.set.train === o.train) { own = e.set; continue; } ents.push(e); }
        const l0 = BAKE.lookMax, c0 = BAKE.chunkLookMax; BAKE.lookMax = Math.max(l0, LOOK.lookMax); BAKE.chunkLookMax = Math.max(c0, LOOK.chunkLookMax);
        try { rd.draw(w, cam, ents, env, hooks); } finally { BAKE.lookMax = l0; BAKE.chunkLookMax = c0; }
        const tc = performance.now(); if (tc - tb > mxD) mxD = tc - tb;
      });
      ms += (performance.now() - t0 - ms) * .05; return true;
    },
    release() { steps.length = 0; own = null; ents.length = 0; },
    /** ms: average per frame for the city (its systems + its picture); maxSys / maxDraw: the worst single frame of each since the last call */
    stats: () => { const o = ({ ms: +ms.toFixed(2), maxSys: +mxS.toFixed(1), maxDraw: +mxD.toFixed(1), items: rd ? rd.stats.items : 0, chunkBakes: rd ? rd.stats.chunkBakes : 0, chunkMs: rd ? Math.round(rd.stats.chunkMs) : 0 }); mxS = mxD = 0; return o; },
    get cam() { return cam; }, get renderer() { return rd; },
  };
}
