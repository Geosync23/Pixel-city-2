// ui/jobteach.js — the TEACH CARD of a station game (jobs round 2, owner msg 289: "We need good tutorials for each job").
// G.jobTeach.show({ kick, title, by, lines, note, button }) -> Promise<void>   resolves when the player taps the button (or Space / Enter).
// The engine (sim/_jobgames_core.js playGame) shows it the first time a game is played in a job, and once more after a poor result. Content: `teach` on each game of a SPEC.
import { el, root } from './kit.js';

const CSS = `.jt-wrap{position:absolute;inset:0;z-index:70;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding:0 8px max(14px,env(safe-area-inset-bottom,0px));background:rgba(42,39,51,.35)}
.jt{width:min(440px,100%);background:#fff4dc;border:2px solid #2a2733;box-shadow:0 4px 0 #2a2733;padding:12px 12px 10px;display:flex;flex-direction:column;gap:8px;animation:jt-in .16s ease-out}
@keyframes jt-in{from{transform:translateY(14px);opacity:0}to{transform:none;opacity:1}}
.jt-kick{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#7a5a1e}
.jt h2{margin:0;font-size:21px;line-height:1.1}
.jt-by{margin:0;font-size:14px;font-style:italic;color:#7a4a12}
.jt ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;counter-reset:jt}
.jt li{display:flex;gap:8px;align-items:flex-start;font-size:16px;line-height:1.25;background:#fffdf4;border:2px solid #2a2733;padding:7px 9px}
.jt li::before{counter-increment:jt;content:counter(jt);flex:none;width:22px;height:22px;display:grid;place-items:center;background:#f2c230;border:2px solid #2a2733;font-weight:700;font-size:13px}
.jt-note{margin:0;font-size:13px;opacity:.75}
.jt-go{min-height:52px;font-size:18px;font-weight:700;background:#f2c230;border:2px solid #2a2733;box-shadow:0 3px 0 #2a2733;cursor:pointer;font-family:inherit;color:#2a2733}
.jt-go:active{transform:translateY(2px);box-shadow:0 1px 0 #2a2733}`;
let cssIn = false;
function show(o = {}) {
  if (!cssIn) { cssIn = true; document.head.append(el('style', { text: CSS })); }
  return new Promise(res => {
    let wrap = null; const t0 = performance.now();
    const done = () => { if (performance.now() - t0 < 350) return; removeEventListener('keydown', key, true); if (wrap) wrap.remove(); res(); };
    const key = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); done(); } };
    wrap = el('div.jt-wrap', { 'data-jt': '1' }, el('div.jt', { role: 'dialog', 'aria-label': o.title || 'How it works' },
      el('div.jt-kick', { text: o.kick || 'New: how it works' }), el('h2', { text: o.title || '' }),
      o.by ? el('p.jt-by', { text: o.by + ' shows you:' }) : null,
      el('ol', null, ...(o.lines || []).map(l => el('li', { text: l }))),
      o.note ? el('p.jt-note', { text: o.note }) : null,
      el('button.jt-go', { 'data-jt-go': '1', onclick: done, text: o.button || 'Show me' })));
    root().append(wrap); addEventListener('keydown', key, true);
  });
}
export const order = 89;
export function init(G) { G.jobTeach = { show }; }
