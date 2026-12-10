// STAGEHAND — Maple Bay Symphony Hall, the auditorium (room `concerthall:hall`). One self-contained NEW JOB file (docs/wip/new_jobs_howto.md).
// The shift itself (phases, station games) is src/sim/jobgames/stagehand.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'stagehand', [HE, KA, TE] = who('hester', 'kasper', 'teodor');
export const JOB = {
  row: { id: ID, name: 'Stagehand', venue: 'concerthall', room: 'concerthall:hall', boss: 'hester', listedOn: 'computer',
    blurb: 'Symphony Hall wants hands in black. Set the stage, run the ropes, be invisible. Evenings. Applause is for other people.',
    hoursNote: 'Wednesday to Sunday, four in the afternoon till eleven.',
    requires: { handiness: 2 }, shifts: { days: [2, 3, 4, 5, 6], start: 16, end: 23 },
    levels: L4(['Runner', 14, { handiness: 2 }], ['Stagehand', 17, { handiness: 3 }], ['Flyman', 21, { handiness: 5, fitness: 3 }], ['Deputy Stage Manager', 28, { handiness: 6, fitness: 3, logic: 4 }]),
    trains: { primary: 'handiness', secondary: 'logic', xpPerHour: { handiness: 11, logic: 6, fitness: 5 } },
    uniform: 'blacks', workDrain: { energy: -2, fun: 0.5, social: 2, hygiene: -1, fitnessPerHour: 0.4 }, tips: null,
    perk: 'You hear every concert from the wings, for nothing, standing next to the harp.',
    workLoop: { summary: 'Set it, cue it, strike it, and never be seen.', stations: ['stage_chairs', 'fly_rail', 'prompt_corner', 'stage_piano', 'podium'], targetTasksPerHour: 3,
      tasks: [
        T('set_stage', 'Set the Stage', 'stage_chairs', 6, 'carry', 1, 'Chairs and stands by section, from the plot.'),
        T('tape_marks', 'Check the Spike Marks', 'podium', 3, 'work', 0.75, 'Every chair leg has a cross of tape. Every cross has a chair.'),
        T('follow_spot', 'Run the Follow Spot', 'prompt_corner', 4, 'work', 1, 'Keep the soloist in the light.'),
        T('fly_cue', 'Run a Fly Cue', 'fly_rail', 4, 'work', 1.25, 'Hand over hand, and stop on the mark.', { unlockLevel: 2 }),
        T('move_piano', 'Move the Piano', 'stage_piano', 5, 'carry', 0.75, 'Three people, two brakes, one direction.'),
        T('call_show', 'Call the Show', 'prompt_corner', 6, 'read', 1.5, 'The book, the headset, and "go".', { unlockLevel: 3 }),
      ],
      flow: 'The get-in and the set, the half-hour call, the concert, the interval change, the strike.', special: 'A soloist who has left their bow in the green room, with ninety seconds to go.' },
    texts: { offer: 'Hester Vane, stage manager, Symphony Hall. You are hired. Wear black. Black shoes, black socks. First call is on your day at four.',
      firstDay: 'First call. Rule one: if the audience can see you, you are in the wrong place or the right place too early. Find Kasper at the rail.',
      goodShift: 'Nobody in row F knows you exist. The set changed in the dark in forty seconds. That is a standing ovation, from me, silently.',
      promotion: ['{level}. You are on the rail with Kasper now. Gloves on. Never let go to wave.', '{level}. The fly floor is yours. Kasper says you are ready. Kasper has said that about two people.', '{level}. You call the show when I am ill. I am never ill. Learn the book anyway.'],
      warning: 'We were a hand short at the half. I moved a harp myself. I do not move harps. What is going on?',
      lastWarning: 'Twice. A concert does not wait for anybody, least of all for us. Once more and I must find another pair of hands.',
      letGo: 'I am taking you off the call sheet. Leave the gloves on the rail. Come and sit in the stalls one evening. It looks different from there.' } },
  /* the chairs and the piano stand ON the stage and cannot be walked to: their stations are the two stage pieces a person can reach from the floor (real-play QA) */
  stations: { stage_chairs: [/perf\.stage/, 15, 6], fly_rail: [/perf\.sidebox/, 2, 6], prompt_corner: [/perf\.panel/, 2, 2], stage_piano: [/perf\.stage/, 15, 6], podium: [/perf\.podium/] },
  story: bundle(ID, {
    cast: { boss: 'hester', place: 'concerthall:hall', people: [
      P('hester', 'Hester Vane', 'Hester', 'Stage manager', 'Fifties, precise, whispering. Calls four hundred cues a night and has never said one of them loudly.', { look: 'Slim, all in black, silver hair in a knot, a headset, a pencil behind each ear, a torch on a cord.' }),
      P('kasper', 'Kasper Bloom', 'Kasper', 'Flyman, thirty years on the ropes', 'Sixties, slow, enormous hands. Can land two tons of scenery on a chalk mark and hear a rope fraying from the stalls.', { look: 'Broad, black overalls, leather gloves tucked in the belt, gray beard, a flat cap he never takes off.' }),
      P('teodor', 'Maestro Teodor Varga', 'The Maestro', 'Principal conductor', 'Seventies, grand, absent-minded. Loses his baton nightly and his temper never.', { look: 'White hair like a wave, tailcoat, white bow tie slightly crooked, reading glasses on a ribbon.' }),
    ] },
    arc: { title: 'In the Dark', premise: 'The best work in the building happens where nobody can see it. One night the Maestro notices.', beats: [
      B('blacks', 'Blacks', { shifts: 1 }, 'clockin', [
        HE('You are in black. Good. From now on you are furniture that moves itself. I mean that kindly.'),
        KA('Kasper. That is the rail. Do not touch the rail. One day you will touch the rail. Not today.'),
        HE('The plot says where every chair goes. The plot is never wrong. If the plot is wrong, I am wrong, and I am never wrong.'),
        TE('Good evening! Has anyone seen a baton? About so long. White. It was in my hand a moment ago.'),
        pick('stage_start', o('baton', 'It is behind your ear, Maestro.', [TE('So it is! Remarkable. You will go far. Who are you?'), HE('That is the new runner. Do not learn the name. You will only lose it.')], { rel: { teodor: 2 } }), o('plot', 'May I see the plot?', [HE('You may. You may also marry it. Forty-one chairs, forty-one stands. Go.')], { rel: { hester: 2 } })),
      ], { rel: { hester: 1 }, mood: 'job_belong', text: 'stage_kasper_knot' }),
      B('bow', 'Ninety Seconds', { shifts: 5 }, 'mid', [
        n('The half-hour call has come and gone. The house lights are going down. And the first cellist is standing in the wings with no bow.'),
        HE('Green room. Second chair from the mirror. You have ninety seconds and you may not run on my stage.'),
        pick('stage_bow', o('fast', '(Walk very, very fast.)', [n('Down the corridor, the bow, back. Fifty seconds. You hand it over in the dark like a relay.'), KA('Did not run. Walked like the building was on fire. Good.')], { rel: { kasper: 2, hester: 2 }, flag: 'stage_walked' }),
          o('spare', 'There is a spare in the case by the harp. Faster.', [n('It is not her bow, but it is A bow. She plays the first movement on it and swaps at the pause.'), HE('You knew where the spare was. I did not tell you where the spare was. Hm.')], { rel: { hester: 3 } })),
        TE('Was there a delay? I did not notice a delay. I was looking for my glasses.'),
        HE('Standby lights. Lights, go. And nobody in row F will ever know. That is the job.'),
      ], { rel: { hester: 1 }, mood: 'job_proud', text: 'stage_hester_note' }),
      B('rail', 'The Rail', { promoted: 2, orShifts: 14 }, 'clockin', [
        KA('Stagehand. Come here. Gloves. Now put your hand on the rail.'),
        n('The rope is thicker than your wrist and warm from thirty years of hands. Somewhere above, two tons of velvet lean on it, politely.'),
        KA('Feel that? She is telling you how heavy she is. Listen with your hands. Do not argue with her.'),
        HE('Kasper has let two people touch that rope in my time here. One of them was me.'),
        TE('Oh, it is you! The baton person! They have given you a rope. Splendid. Do not drop anything on the violas.'),
        KA('On my call. Hand over hand. And when I say stop, you stop like the world ended.'),
      ], { rel: { kasper: 3, hester: 1 }, flag: 'stage_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('hester', 'If they can see you, you are in the wrong place.'), L('hester', 'Standby. That means stop breathing and listen.'), L('hester', 'The plot is never wrong.'),
      L('hester', 'Forty seconds for the interval change. I have a stopwatch. I also have a memory.'), L('hester', 'Black socks. I checked. I always check.'), L('hester', 'Rain. Umbrellas in the foyer, wet cellos in my wings. Towels by the door.', 'weather:rain'),
      L('hester', 'Somebody has moved a chair two inches. I know who. I will say nothing. They will know that I know.'), L('hester', 'That was a clean change. I heard nothing. Thank you.', 'level:>=2'),
      L('kasper', 'Never let go to wave.'), L('kasper', 'A rope tells you things. Mostly it says "not yet".'), L('kasper', 'Thirty years. Dropped nothing. Nearly dropped a swan once. Nearly.'),
      L('kasper', 'Gloves on. Skin is for people who do not fly scenery.'), L('kasper', 'I can hear that pulley. Hear it? No? You will.'), L('kasper', 'Cold night. The ropes go stiff. Give her an extra second.', 'weather:snow'),
      L('kasper', 'The harp weighs less than it looks. The harpist weighs in on everything.'),
      L('teodor', 'Has anyone seen my baton?'), L('teodor', 'The brass were late in bar forty. Or I was early. One of us was magnificent.'), L('teodor', 'I like to stand in the wings before. It smells of rosin and nerves.'),
      L('teodor', 'You people in black. I never see you. And yet the chairs are always there. It is like elves.'), L('teodor', 'My glasses are on the piano. Why are they always on the piano?'), L('teodor', 'Tonight we play it slower. Do not tell the orchestra. Let it be a surprise.'),
      L('teodor', 'Ah! The rope person. Good evening. Still nothing on the violas. Well done.', 'flag:stage_arc_done'),
    ],
    texts: {
      stage_kasper_knot: { from: 'kasper', after: 3, text: 'Kasper. Learn a clove hitch before Friday. Not from a video. From a rope. There is a spare on the rail with your name on it. Well, with "new one" on it.' },
      stage_hester_note: { from: 'hester', after: 8, text: 'Hester. The cellist sent flowers to "the person in the dark". I have put them in the prompt corner where nobody can see them. Appropriately.' },
      stage_coda: { from: 'hester', on: 'promoted:4', text: 'Deputy Stage Manager. You have the book. Four hundred cues, and you will whisper every one. Standby. Go. - H. V.' },
    },
  }),
};
