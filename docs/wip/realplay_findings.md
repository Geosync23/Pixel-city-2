# Real-play findings for lane C's jobs (worker B, 2026-11-29)
Measured with `node tools/jobplay_real.mjs <job> --level 2` (390x844, player inputs only, bot at human tap pace, real result strip, GAME_MIN_STREAM 11). Nothing in lane C's files was edited.
Reports: out/realplay/<job>_L<n>.json, shots out/shots/rp_<job>_L<n>_*.png. No unreachable step, no covered sheet, no page error in any of these jobs.

## The common defect: an empty HUD at the end of the shift
The last phase has only must tickets; when they are done nothing is on the HUD until the shift ends. Give the last phase a filler (a `filler: 1` ticket in its `stream`, a short station game) or one more must.
| job | last phase | empty HUD (one stretch) | idle in the whole shift |
|---|---|---|---|
| nurse L2 | Hand-over | 29 s | 30 s |
| reporter L2 / L3 | The page goes | 28 s / 17 s | 30 s / 18 s |
| teacher L2 | Home time | 28 s | 29 s |
| city_clerk L2 | Five to five | 27 s | 28 s |
| observatory_guide L2 | Last light | 20 s | 22 s |
| aquarist L2 | The closing count | 15 s | 16 s |
| librarian L1 / L2 | Closing | 9 s / 12 s | 11 s / 13 s |
| cinema_projectionist L3 | Cans away | 9 s | 10 s (L2: 7 s, no stretch over 8 s) |
| software_developer L2 | (no stretch over 8 s) | - | 5 s |
office_analyst and museum_guide: idle 1 s, nothing to do.

## Customers who give up (patience was tuned before the game-step surcharge)
| job | gave up per shift | patience now | suggested |
|---|---|---|---|
| museum_guide L2 | 5 | 45 / 45 / 55 | x2.4 (about 110 / 110 / 130) |
| city_clerk L2 | 2 | 45 / 50 / 60 | x2.2 |
| observatory_guide L2 | 2 | 50 / 55 / 60 | x2.2 |
| librarian L1 / L2 | 2 / 1 | 42 / 50 / 55 | x2.2 |
| aquarist L2 | 1 | 50 / 55 / 55 | x2 |
| nurse L2 | 1 (was 3) | 90 to 120 | leave, or +20 % |
Worker B's own jobs went from 6 gave up to 0 with x2.4; lane A's sit at 100 to 150 and lose 0 or 1.

## Per job
- reporter: the shortest shift of all 35 (3.5 real minutes, 15 to 17 games at L2 / L3) and one game dominates: `headline` x10 of 15 (L2), x8 of 17 (L3); crop x2, interview / facts / pyramid x1 each.
  Suggest more stream variety (crop, facts in the stream) and more game steps per phase; with a filler in "The page goes" it also loses the 28 s gap.
- teacher: the longest of lane C (6.7 min, 20 games, 300 s playing): fine; only the Home time gap.
- observatory_guide: only 15 games in 4.7 min, 40 s walking; could take two or three more stream tickets.
- software_developer: `bug` x11 of 23 games: a little repetitive; otherwise clean (must 7/7, idle 5 s).
- city_clerk: `counter` x12 of 26.
- cinema_projectionist L3 (premiere): must 9/9, no stall over 9 s, 5.8 min: good.
- aquarist: must 8/8; 51 s walking is fine.
- All: must tickets all done (nurse 7/7, librarian 7/7, aquarist 8/8, museum 8/8, observatory 6/6, teacher 7/7, reporter 6/6 and 8/8, city_clerk 7/7, software_developer 7/7, cinema 7/7 and 9/9, office_analyst 7/7).

## Numbers (L2 unless marked)
| job | real min | games | play s | walk s | idle s | gave up | must |
|---|---|---|---|---|---|---|---|
| office_analyst | 4.8 | 24 | 188 | 37 | 1 | 0 | 7/7 |
| museum_guide | 5.4 | 20 | 211 | 70 | 1 | 5 | 8/8 |
| aquarist | 5.8 | 20 | 237 | 51 | 16 | 1 | 8/8 |
| observatory_guide | 4.7 | 15 | 172 | 40 | 22 | 2 | 6/6 |
| teacher | 6.7 | 20 | 300 | 18 | 29 | 0 | 7/7 |
| reporter | 3.5 | 15 | 97 | 12 | 30 | 0 | 6/6 |
| reporter L3 | 3.5 | 17 | 102 | 15 | 18 | 0 | 8/8 |
| city_clerk | 5.0 | 26 | 184 | 41 | 28 | 2 | 7/7 |
| software_developer | 4.0 | 23 | 168 | 15 | 5 | 0 | 7/7 |
| cinema_projectionist | 5.7 | 22 | 247 | 25 | 7 | 0 | 7/7 |
| cinema_projectionist L3 | 5.8 | 24 | 256 | 26 | 10 | 0 | 9/9 |
| nurse | 5.8 | 23 | 227 | 24 | 30 | 1 | 7/7 |
| librarian | 5.1 | 27 | 222 | 16 | 13 | 1 | 7/7 |
