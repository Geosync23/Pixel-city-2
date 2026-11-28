// newjobs/_kit.js — two row builders for the NEW JOB files in this folder (src/story/newjobs/_<jobId>.js). How to add a job: docs/wip/new_jobs_howto.md.
/** a 4-level ladder: L4(['Title', hourly, { skill: n }], ...) */
export const L4 = (...rows) => rows.map((r, i) => ({ level: i + 1, title: r[0], hourly: r[1], requires: r[2] || {} }));
/** a workLoop task: T(id, name, station, minutes, anim, bonus, desc, { unlockLevel? }) */
export const T = (id, name, station, minutes, anim, bonus, desc, x) => Object.assign({ id, name, station, minutes, anim, bonus, desc }, x);
