// LIGHTHOUSE KEEPER'S ASSISTANT — Gull Point Lighthouse, the watch room (room `lighthouse_watch`; the lamp is one ladder up in `lighthouse_lantern`).
// One self-contained NEW JOB file (docs/wip/new_jobs_howto.md). The shift itself (phases, station games) is src/sim/jobgames/lighthouse_keeper.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'lighthouse_keeper', [SI, MO, SU] = who('silas', 'mose', 'sunniva');
export const JOB = {
  row: { id: ID, name: 'Keeper\'s Assistant', venue: 'lighthouse', room: 'lighthouse_watch', boss: 'silas', listedOn: 'phone',
    blurb: 'Gull Point Light wants a second pair of hands at dusk. Wind the clockwork, trim the lamp, log the ships. Stairs: many.',
    hoursNote: 'Friday to Sunday, five in the afternoon till midnight.',
    requires: {}, shifts: { days: [4, 5, 6], start: 17, end: 24 },
    levels: L4(['Lamp Trimmer', 15, {}], ['Assistant Keeper', 18, { handiness: 2 }], ['Watch Keeper', 22, { handiness: 4, logic: 3 }], ['Relief Keeper', 28, { handiness: 5, logic: 5 }]),
    trains: { primary: 'handiness', secondary: 'logic', xpPerHour: { handiness: 10, logic: 8 } },
    uniform: 'keeper', workDrain: { energy: -1.5, fun: 0.5, social: 1, hygiene: -0.5, fitnessPerHour: 0.5 }, tips: null,
    perk: 'Four days off a week, and the best view of the bay there is. Silas makes cocoa at ten.',
    workLoop: { summary: 'Keep the light turning and the log true.', stations: ['lh_clockwork', 'lh_lamp', 'lh_scope', 'lh_flags', 'lh_radio', 'lh_board'], targetTasksPerHour: 2,
      tasks: [
        T('wind_clockwork', 'Wind the Clockwork', 'lh_clockwork', 4, 'work', 1, 'Forty turns, and not one more.'),
        T('trim_lamp', 'Trim and Light the Lamp', 'lh_lamp', 5, 'work', 1.25, 'Up the ladder at dusk. A clean wick, a steady flame.'),
        T('log_ships', 'Log a Passing Ship', 'lh_scope', 4, 'read', 1, 'Lights and flags, through the glass, into the book.'),
        T('weather_report', 'Radio the Weather', 'lh_radio', 3, 'talk', 0.75, 'What the sky is doing, to whoever is listening.'),
        T('fog_signal', 'Sound the Fog Signal', 'lh_clockwork', 3, 'work', 1, 'Two long, one short, every minute, until it lifts.', { unlockLevel: 2 }),
        T('answer_flags', 'Answer with Flags', 'lh_flags', 4, 'work', 1.25, 'A ship asks. The mast answers.', { unlockLevel: 2 }),
        T('chalk_board', 'Chalk the Ship Board', 'lh_board', 2, 'work', 0.5, 'Tonight\'s traffic, in a fair hand.'),
      ],
      flow: 'Dusk and the lighting, the evening traffic, the night a boat needs guiding in, the long watch, handing over at midnight.', special: 'Fog: everything by ear.' },
    texts: { offer: 'Marrow, Gull Point. I am told you are steady and do not chatter. The post is yours. First watch on your day, at five. Bring a coat.',
      firstDay: 'First watch. The light has not missed a night since 1889. I do not intend that your first evening be the exception.',
      goodShift: 'Lit on the minute, the log reads true, and the cocoa did not boil over. A good watch.',
      promotion: ['{level}. You may sound the fog signal and run up the flags. Read the code book twice.', '{level}. Your own watch, alone, on Sundays. I shall be downstairs pretending not to listen.', '{level}. When I am ashore, the light is yours. I have been ashore four times in thirty years.'],
      warning: 'I kept the watch alone last evening. I have done so for thirty years and did not expect to again. Are you well?',
      lastWarning: 'Twice. A light cannot be late. Ships do not wait for an explanation. One more and I must manage without you.',
      letGo: 'I shall keep the watch myself, as before. Leave the key on the hook. You were good company, which I do not say lightly.' } },
  stations: { lh_clockwork: ['lh_clock'], lh_lamp: ['lh_ladder'], lh_scope: ['lh_scope'], lh_flags: ['lh_flags'], lh_radio: ['lh_radio'], lh_board: ['lh_ships'] },
  story: bundle(ID, {
    cast: { boss: 'silas', place: 'lighthouse_watch', people: [
      P('silas', 'Silas Marrow', 'Silas', 'Keeper of the Gull Point Light', 'Spare, dry, watchful. Thirty years on the rock. Says little and means all of it.', { existing: 'data/lighthouse.js' }),
      P('mose', 'Mose Arkwright', 'Mose', 'Skipper of the supply boat', 'Sixties, loud, generous. Brings the oil, the post and every piece of news from the harbor, mostly true.', { look: 'Barrel-chested, yellow oilskin, white beard, a woolen cap, a crate under one arm.' }),
      P('sunniva', 'Captain Sunniva Dahl', 'Captain Dahl', 'Pilot boat Kittiwake', 'Forties, brisk, radio-voiced. Brings the big ships in past the point and trusts the light like a colleague.', { look: 'Navy pilot jacket, cropped blond hair, a handheld radio on the lapel, sea boots.' }),
    ] },
    arc: { title: 'Not One Night', premise: 'The light has not missed a night since 1889. Somebody has to be the reason it does not start now.', beats: [
      B('dusk', 'Dusk', { shifts: 1 }, 'clockin', [
        SI('You are punctual. Good. The sun sets at its own convenience and we are there before it.'),
        SI('Forty turns on the clockwork. Then the lamp. Then we watch. That is the whole evening, and it is enough.'),
        MO('Ahoy the light! Mose, supply boat. Oil, post, and a pie from my wife. Who is this? Silas, you have a HUMAN up there!'),
        SI('This is my assistant. Do not shout at my assistant. Shout at the gulls, as is traditional.'),
        pick('light_start', o('turns', 'Forty turns. I will count.', [SI('Aloud, the first week. I shall know if you skip thirty-one. People skip thirty-one.')], { rel: { silas: 2 } }), o('pie', 'Is there really pie?', [MO('There is ALWAYS pie. She makes it for him and he pretends that he does not wait for it.'), SI('I wait for the oil. The pie is incidental.')], { rel: { mose: 2 } })),
      ], { rel: { silas: 1 }, mood: 'job_belong', text: 'light_mose_pie' }),
      B('fog', 'By Ear', { shifts: 4 }, 'mid', [
        n('The fog comes in like a door closing. One minute the harbor lights, the next nothing at all, and the radio crackling.'),
        SU('Gull Point, this is pilot boat Kittiwake. I have a freighter behind me and I cannot see my own bow. Are you lit?'),
        SI('We are lit. Answer her. Plainly. She does not need comfort. She needs a bearing.'),
        pick('light_fog', o('plain', 'Kittiwake, Gull Point. Lit and sounding. Two long, one short. Steer on the sound.', [SU('Two long, one short. I have you. Keep it coming, Gull Point.'), SI('Good. No more words than that. Words are fog too.')], { rel: { sunniva: 3, silas: 2 }, flag: 'light_plain' }),
          o('warm', 'Kittiwake, we are here. We are not going anywhere. Come on in.', [SU('Ha. Understood, Gull Point. Nice to hear a voice. Now give me the signal.'), SI('Unorthodox. She laughed. I have not made her laugh in eleven years.')], { rel: { sunniva: 3 } })),
        n('For forty minutes you sound the horn by the clock. Then two sets of lights slide past the point, close, slow, and safe.'),
        SU('Kittiwake, clear of the point. Thank you, Gull Point. Whoever you are.'),
      ], { rel: { sunniva: 1 }, mood: 'job_proud', text: 'light_dahl_thanks' }),
      B('key', 'The Key', { promoted: 2, orShifts: 12 }, 'clockin', [
        SI('Assistant Keeper. I have something for you. Hold out your hand.'),
        n('A brass key, worn smooth, on a loop of tarred string. It is warm, as if it has been in a pocket all day. It has.'),
        SI('The lantern room. I have carried it since 1994. There was not a second one, so I had one cut. By hand. In town.'),
        MO('He went ASHORE for it! Silas Marrow in a hardware shop! I would have paid money to see it.'),
        SU('Gull Point, Kittiwake. I hear there are two keepers now. About time. The light sounds better with two.'),
        SI('It sounds exactly the same. ...Thank you, Captain. Now. Forty turns. Aloud.'),
      ], { rel: { silas: 3 }, flag: 'light_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('silas', 'Forty turns. Not thirty-nine. The clockwork knows.'), L('silas', 'The light has not missed a night since 1889.'), L('silas', 'A clean wick. Trim it square. A ragged flame is a rumor.'),
      L('silas', 'Log it as you saw it, not as you expected it.'), L('silas', 'Fog by ten, I think. The gulls have gone quiet.', 'weather:fog'), L('silas', 'Cocoa at ten. It is not a reward. It is a procedure.'),
      L('silas', 'Red over white: fishing. White over red: pilot. You will dream of them.'), L('silas', 'A storm is only weather with ambitions. Check the shutters.', 'weather:storm'), L('silas', 'You count well. I have stopped listening for thirty-one.', 'level:>=2'),
      L('mose', 'Ahoy the light! Is he being cheerful? No? Good, then he is well.'), L('mose', 'I brought the post. Three letters from children. He answers every one. Do not tell him I told you.'), L('mose', 'The harbor says rain. The harbor is always wrong. It will be fog.'),
      L('mose', 'Thirty years I have landed oil on this rock and not spilled a drop. Well. A drop.'), L('mose', 'My wife asks if you are eating. I said "pie". She said "good".'), L('mose', 'Tide is making. I will be off before the step is under water. Ahoy!'),
      L('mose', 'Two keepers! I shall need a bigger pie.', 'flag:light_arc_done'),
      L('sunniva', 'Gull Point, Kittiwake. Radio check. ...Loud and clear. As ever.'), L('sunniva', 'I have a tanker at the fairway buoy. He draws nine meters. Keep the light honest.'), L('sunniva', 'Good visibility tonight. I can see your lamp from the bar. A fine thing.'),
      L('sunniva', 'Gull Point, what is your wind? Mine says twelve and I do not believe it.'), L('sunniva', 'Kittiwake, inbound with the mail boat. Nothing for you to do but shine.'), L('sunniva', 'My pilots say the fog signal has a new rhythm. Steadier. That will be you.', 'level:>=2'),
    ],
    texts: {
      light_mose_pie: { from: 'mose', after: 2, text: 'MOSE HERE. Wife says: apple or plum next week. Silas will say "either". He means plum. Say plum. AHOY.' },
      light_dahl_thanks: { from: 'sunniva', after: 6, text: 'Dahl, pilot boat Kittiwake. The freighter master asked who was on the light that night. I said: the new one. He sends oranges. They are on Mose\'s boat.' },
      light_coda: { from: 'silas', on: 'promoted:4', text: 'Relief Keeper. I am going ashore for a week. A whole week. The light is yours. Forty turns. You know the rest. - S. M.' },
    },
  }),
};
