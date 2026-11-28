# Frames audit: the middle and the end of every station game (worker A)

Tool: `node tools/jobgames_frames.mjs <jobId>` (source tree, `?jobwip=1`, 390 x 844). The bot plays each game at human speed; frames are kept every ~300 ms.
Saved per game: `out/shots/jgf_<job>_<game>_1.png` (about 35 %), `_2.png` (about 70 %), `_3.png` (last state before the result), `_4.png` (after a deliberately wrong input).
Contact sheets: `out/shots/jgf_<job>_sheet<k>.png` (4 games per sheet, columns 35 % / 70 % / last / wrong).
Limits of the tool: the "wrong" frame is one generic wrong input (a tap 90 px beside the right spot, a drag dropped off target, the next bin, or a hold never released), so it does not
always land on something that the game treats as an error; a frame whose state did not change is not a defect. The result veil (stars) is the kit's and looks the same everywhere.

## Uniforms

How it works today (read, not changed):
- `src/sim/jobs.js` line 41-42: every `NEW_JOBS` row (which includes the ten jobs of `story/jobs_more.js`) is registered with `uniform: null, wear: JOB_WEAR[row.id] || null`. So the `uniform:` string in a
  new job's data row is IGNORED. At clock-in (line 122) the game calls `G.wardrobe.wearTemp(job.wear !== undefined ? job.wear : job.uniform)`.
- `JOB_WEAR` and the looks live in `src/sim/_jobstory_wear.js`: `UNI` (look objects made of clothes-system pieces, merged into the wardrobe's `LOOKS`) and `JOB_WEAR` (jobId -> look key).
- None of the ten new jobs has a `JOB_WEAR` entry, so `wear` is `null` and the player works in their own clothes. The ids `fishmonger`, `gardener`, `usher`, `postal`, `lifeguard`, `keeper`, `blacks` resolve to nothing.

To give all ten a work look from EXISTING pieces (every shape id below is already used by a look in `wardrobe.js`, `clothing_outfits.js` or `_jobstory_wear.js`; nothing new is drawn),
add these rows to `UNI` in `src/sim/_jobstory_wear.js` (W, INK, NAVY, GREY, GOLD are that file's constants):
```js
  job_fishmonger: { bag: null, top: 'job_apron', topColor: W, topColor2: '#3b5a9a', bottom: 'cargo', bottomColor: '#4a4a58', shoes: '#f2c230', shoeType: 'rainboot', gloves: '#4f7df0', hat: 'beanie', hatColor: NAVY, scarf: null },
  job_conservatory_gardener: { bag: null, top: 'job_apron', topColor: '#5a7a4a', topColor2: '#3f5a34', bottom: 'cargo', bottomColor: '#7a5238', shoes: '#6a4428', shoeType: 'boot', gloves: '#c8a070', hat: null, scarf: null },
  job_arena_usher: { bag: null, top: 'polo', topColor: INK, outer: 'blazer', outerColor: '#2b2d42', neck: 'lanyard', neckColor: GOLD, bottom: 'slacks', bottomColor: INK, shoes: '#2f2c3a', shoeType: 'oxford', hat: null, scarf: null },
  job_postal_clerk: { bag: null, top: 'shirt', topColor: '#9fb8d8', neck: 'tie', neckColor: NAVY, bottom: 'slacks', bottomColor: NAVY, shoes: '#2f2c3a', shoeType: 'oxford', hat: null, scarf: null },
  job_lifeguard: { bag: null, top: 'tee', topColor: '#d8342e', neck: 'job_whistle', neckColor: '#d5dbe0', bottom: 'shorts', bottomColor: '#d8342e', shoes: W, shoeType: 'sneaker', hat: 'visor', hatColor: W, scarf: null },
  job_stagehand: { bag: null, top: 'tee', topColor: INK, neck: 'neckphones', neckColor: INK, bottom: 'cargo', bottomColor: INK, shoes: '#2f2c3a', shoeType: 'boot', gloves: '#4a4a58', hat: null, scarf: null },
  job_lighthouse_keeper: { bag: null, top: 'sweater', topColor: '#e8e2d4', outer: 'fieldjacket', outerColor: '#f2c230', bottom: 'cargo', bottomColor: NAVY, shoes: '#33303f', shoeType: 'rainboot', hat: 'beanie', hatColor: NAVY, scarf: null },
  job_city_clerk: { bag: null, top: 'cardigan', topColor: '#6a7a8a', innerColor: W, neck: 'lanyard', neckColor: NAVY, bottom: 'slacks', bottomColor: '#4a4a58', shoes: '#2f2c3a', shoeType: 'loafer', hat: null, scarf: null },
  job_software_developer: { top: 'hoodie', topColor: '#4a4a58', neck: 'neckphones', neckColor: INK },
  job_cinema_projectionist: { bag: null, top: 'shirt', topColor: W, outer: 'blazer', outerColor: '#7a2e3a', neck: 'bowtie', neckColor: INK, bottom: 'slacks', bottomColor: INK, shoes: '#2f2c3a', shoeType: 'oxford', hat: null, scarf: null },
```
and these entries to `JOB_WEAR` in the same file:
```js
  fishmonger: 'job_fishmonger', conservatory_gardener: 'job_conservatory_gardener', arena_usher: 'job_arena_usher', postal_clerk: 'job_postal_clerk', lifeguard: 'job_lifeguard',
  stagehand: 'job_stagehand', lighthouse_keeper: 'job_lighthouse_keeper', city_clerk: 'job_city_clerk', software_developer: 'job_software_developer', cinema_projectionist: 'job_cinema_projectionist',
```
Not tested: none of these rows was run (the file is the lead's). Check each look once in the clean build; the software developer row is a light one on purpose (own clothes plus hoodie and headphones, like the radio DJ).

## Findings for other lanes' files
(game, frame file, what is wrong, suggested fix)
