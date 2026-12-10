// jobs_more.js — THE NEW JOBS, 26 and up (owner: 25 -> 35 jobs). PURE DATA aggregator: no engine imports, no init().
// One self-contained file per job in src/story/newjobs/_<jobId>.js (underscore: the module loader skips it) exporting
//   JOB = { row (a NEW_JOBS-shaped job row with boss texts), stations ({ stationTag: selector } for sim/_jobstory_stations.js), story (bundle(): cast, arc, lines, texts) }
// To add a job: write its file, then add ONE import and ONE entry to LIST below. Nothing else in the shared code changes. Recipe: docs/wip/new_jobs_howto.md.
// Who reads this: story/jobs_arcs.js (appends rows to NEW_JOBS and stories to the casts / arcs / lines / texts), sim/_jobstory_stations.js (stations + a fallback
// ticket script for the classic loop), tools/jobs_check.mjs (counts, and the lighter arc rules for these jobs). The shift itself is the job's SPEC in src/sim/jobgames/<jobId>.js.
import { JOB as postal_clerk } from './newjobs/_postal_clerk.js';
import { JOB as lifeguard } from './newjobs/_lifeguard.js';
import { JOB as stagehand } from './newjobs/_stagehand.js';
import { JOB as lighthouse_keeper } from './newjobs/_lighthouse_keeper.js';
import { JOB as fishmonger } from './newjobs/_fishmonger.js';
import { JOB as conservatory_gardener } from './newjobs/_conservatory_gardener.js';
import { JOB as arena_usher } from './newjobs/_arena_usher.js';
import { JOB as city_clerk } from './newjobs/_city_clerk.js';
import { JOB as software_developer } from './newjobs/_software_developer.js';
import { JOB as cinema_projectionist } from './newjobs/_cinema_projectionist.js';
import { JOB as accountant } from './newjobs/_accountant.js';
import { JOB as drafter } from './newjobs/_drafter.js';
import { JOB as claims_adjuster } from './newjobs/_claims_adjuster.js';
import { JOB as copywriter } from './newjobs/_copywriter.js';
import { JOB as trip_planner } from './newjobs/_trip_planner.js';
import { JOB as clockmaker } from './newjobs/_clockmaker.js';
import { JOB as bookbinder } from './newjobs/_bookbinder.js';
import { JOB as park_ranger } from './newjobs/_park_ranger.js';
import { JOB as weather_observer } from './newjobs/_weather_observer.js';
import { JOB as piano_tuner } from './newjobs/_piano_tuner.js';

const LIST = [postal_clerk, lifeguard, stagehand, lighthouse_keeper, fishmonger, conservatory_gardener, arena_usher, city_clerk, software_developer, cinema_projectionist, accountant, clockmaker, bookbinder, park_ranger, weather_observer, piano_tuner, drafter, claims_adjuster, copywriter, trip_planner];

export const MORE_JOBS = LIST.map(j => j.row);
export const MORE_GROUP = LIST.map(j => j.story);
export const MORE_IDS = MORE_JOBS.map(r => r.id);
export const MORE_STATIONS = Object.fromEntries(LIST.map(j => [j.row.id, j.stations || {}]));
