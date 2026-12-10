# Lead playbook — how this project is run

## Roles
- **Owner (George)**: sets direction in bursts of voice-typed messages (typos are normal; read for intent), playtests the artifact, wants autonomy from the lead.
- **Lead (you)**: design decisions, worker briefs, integration, small fixes yourself, testing, publishing, documentation.
- **Workers**: sub-agents launched with the Agent tool (background). Each owns specific files/folders, verifies its own work, and returns a final report.

## The loop
1. Pick the next items of `docs/BACKLOG.md` / the HANDOFF wave plan. Write briefs (template below). Up to 3 Fable 5.2 workers + 1 Opus QA & data worker in parallel on disjoint files. Tell the owner in one or two sentences.
2. While it runs: answer the owner, record feedback in docs, do small fixes yourself that don't touch the worker's files (build + one screenshot max), commit.
3. When the worker reports: write `docs/reports/<system>.md` (condensed API + gotchas), run `node tools/build.mjs`, take 1-2 screenshots of the new thing
   (`node tools/shot.mjs --dist --url "?scene=..." --w 1000 --h 640 --out name`, then Read the PNG), commit, publish the stage, update STATUS/BACKLOG/HISTORY.
4. Pause (pacing), then next item.
If a worker dies on a usage limit: its files are on disk; when the limit resets, `SendMessage` to its agent id to resume ("continue from where you stopped; files X exist; be economical").
After a container restart only the agents listed in the restart notice can be resumed.

## Worker brief template (what has worked)
- Who you are + repo path + the owner's own words for this feature (quote them).
- "Read first": BIBLE, ARCHITECTURE, the relevant `docs/reports/*.md`, the specific source files and data files (say which are essential).
- Usage is generous now (owner msg 62): ask for proper verification (evals + ~10-16 screenshots); still "write files in one pass, don't re-read own files".
- "You own (create): <files>. Do not edit anything else. No git commands."
- Numbered build list with concrete APIs/ids/events to implement and hooks to other systems (defensive calls: `G.x?.y`).
- "Verify": build passes, specific evals returning text, a few screenshots, zero page errors; "if the build breaks in a file that is not yours, wait and retry".
- "Final report (concise)": files, public API, events, state, tuning constants, known gaps.
Conventions that prevent collisions: one owner per file; modules self-register via `export function init(G)` (generated index — nobody edits main.js);
art modules auto-discovered; cross-system calls go through `G.<system>` APIs documented in `docs/INTERFACES.md` + `docs/reports/`.

## Building, testing, publishing
- Build: `node tools/build.mjs` -> `dist/index.html`. Dev server: `node tools/serve.mjs`. Art preview: `node tools/gallery.mjs <filter> --scale 3 --out name [--night] [--flip] [--season n]`.
- Screenshot/drive: `node tools/shot.mjs --dist --url "?scene=city&x=..&y=..&t=<hour>&zoom=2" --eval "<async js using window.G>" --wait ms --out name`. Rooms: `?scene=int:<roomId>`. Intro replay: `?scene=city&intro`. Map preview: `node tools/mapview.mjs`.
- Publish (FOURTH account, current, from 2026-11-28): Artifact tool, `file_path` /home/user/Pixel-city-2/dist/index.html -> https://claude.ai/artifact/KmikakX7qhcjgak1ykGVs7 (same session keeps the URL; a new session passes it as `url` after `action: read`). Branch `claude/jobs-depth-progression-pacrag`.
- Publish (THIRD account, retired): `mcp__claude-artifacts__publish_files`, files [{as:'index.html', path:'/home/user/Pixel-city-2/dist/index.html'}], slug `f7b44435-7681-47c8-9be9-2fa1322d8f44`, base_version from the last publish / `get_artifact` -> https://claude.ai/artifact/Xb5aFwEtTpQU4Hz2rjUXuD. The line below is the previous account's.
- Publish (new account): Artifact tool, publish `/home/user/Pixel-city-2/dist/index.html` -> https://claude.ai/artifact/JQ1cnxuWNmXT8VSrYKowbG (same file path in the same session keeps the URL; from a new session pass `url` after an `action: read`). Short `label` per stage. Then give the owner the link and what changed.
- Git: commit locally after each step with the attribution trailer. `git push -u origin ccr-43e14e98-hxd35t` (this session's branch) works; push after every commit. No PR unless asked.

## Design guard-rails (from the owner; see OWNER_NOTES for the full digest)
- Chunky pixel art world, high-detail characters, zoomed-in camera, modern diverse US city, lots of visible life.
- Free-roam life sim first; story is a constant gentle stream that never dominates. "Opportunities" and "Appointments", never "missions".
- No driving. Walk, bus, light rail, taxi.
- Enterable places are marked by the warm glow at the door, not arrows. Not every building is enterable, but every obvious public place is (or has a walk-up counter).
- Shopping: buy menus for stalls/counters/online; big stores are physical (pick from racks/shelves, pay at counter) AND offer the menu.
- Activities should have small mechanics; progress bars need good animation and a visible result. Always allow "show up and skip" for work shifts (Auto-work).
- Expand and convert; never remove or re-lay-out the city.

- BROWSER FLOOR (since Stage 74, owner msg 149): the game must start in Safari on iOS 15+. No regex lookbehind `(?<=` / `(?<!` anywhere (older Safari cannot even parse it: the whole script dies on the loading screen). Check with `grep -c '(?<[=!]' dist/index.html` (must be 0) before every publish. New JS / CSS features need a fallback. Test layouts at 375 x 812 as well as 390 x 844.
- PACKED BUILD (since 2026-12-10, Stage 141): `node tools/build.mjs` gzips the game code into an inert base64 block and a small loader inflates it (DecompressionStream, or a plain-JS inflate on old iOS) and runs it: 16.3 MB became 11.1 MB, so the 16 MB publishing limit is far away again. `--no-pack` gives the old plain file. The build itself now warns about regex lookbehinds (grep on dist no longer sees the code). Checked in the real artifact viewer (anthropic-skills:artifact-emulator): starts, no errors.
