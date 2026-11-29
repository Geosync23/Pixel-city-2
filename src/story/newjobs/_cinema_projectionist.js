// CINEMA PROJECTIONIST — The Orpheum, Screen 1 (room `cinema:screen1`: the projector at the back of the hall is the booth). One self-contained NEW JOB file
// (docs/wip/new_jobs_howto.md). The shift itself (phases, station games) is src/sim/jobgames/cinema_projectionist.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'cinema_projectionist', [MO, LO, PE] = who('moe', 'lottie', 'penn');
export const JOB = {
  row: { id: ID, name: 'Cinema Projectionist', venue: 'cinema', room: 'cinema:screen1', boss: 'moe', listedOn: 'phone',
    blurb: 'The Orpheum still runs film. Real film, on reels, through a machine older than you are. Moe needs a second pair of hands in the booth.',
    hoursNote: 'Wednesday to Sunday, three in the afternoon till ten.',
    requires: {}, shifts: { days: [2, 3, 4, 5, 6], start: 15, end: 22 },
    levels: L4(['Booth Trainee', 14, {}], ['Projectionist', 17, { logic: 2 }], ['Senior Projectionist', 21, { logic: 4, creativity: 2 }], ['Chief Projectionist', 27, { logic: 5, creativity: 4 }]),
    trains: { primary: 'logic', secondary: 'creativity', xpPerHour: { logic: 9, creativity: 8 } },
    uniform: 'none', workDrain: { energy: -1.5, fun: 0.5, social: 1, hygiene: -0.5 }, tips: null,
    perk: 'Every film free from the best seat in the house (it is a stool), and the popcorn that did not sell.',
    workLoop: { summary: 'Thread it, frame it, dim the house, and nobody in the seats should ever know that you exist.', stations: ['proj_booth', 'proj_curtain', 'proj_sound', 'proj_house', 'proj_doors'], targetTasksPerHour: 2.5,
      tasks: [
        T('thread_film', 'Thread the Projector', 'proj_booth', 6, 'work', 1.25, 'Over, under, through the gate, and leave a loop.'),
        T('frame_picture', 'Frame the Picture', 'proj_booth', 4, 'work', 1, 'No frame line on the screen. No picture on the curtains.'),
        T('house_lights', 'Lights and Curtain', 'proj_curtain', 3, 'work', 1, 'Down with the lights, open with the curtain, on the count.'),
        T('changeover', 'Make the Changeover', 'proj_booth', 5, 'work', 1.5, 'Two dots in the corner. Motor on the first, over on the second.', { unlockLevel: 2 }),
        T('sound_check', 'Check the Sound', 'proj_sound', 4, 'work', 0.75, 'From the back row, with your eyes shut.'),
        T('sweep_house', 'Walk the House', 'proj_house', 4, 'carry', 0.5, 'Popcorn, a scarf, one glove. Always one glove.'),
        T('open_doors', 'Open the Doors', 'proj_doors', 2, 'wave', 0.5, 'Half past. Let them in.'),
      ],
      flow: 'Make up the print in the afternoon, the matinee, the lull, the evening show, and lock the cans away.', special: 'Two-for-Tuesday is not your shift. Premiere night is.' },
    texts: { offer: 'Moe at the Orpheum. You have steady hands on the telephone, which is a good sign. Wednesday, three o\'clock. Come up the little stairs. Mind your head.',
      firstDay: 'First day. Do not touch the lamp house: it is hot. Do not touch the film on the flat: it is not yours. Everything else, touch. Learn it.',
      goodShift: 'In focus, in frame, and on time. Nobody clapped and nobody turned round. That is a perfect night in this trade.',
      promotion: ['{level}. The changeover is yours. Two dots. Do not blink between them.', '{level}. You make up the print now. If reel three comes before reel two, it is your name they shout.', '{level}. You choose what plays. Choose something that the town does not know it wants yet.'],
      warning: 'There was a frame line on the screen for the whole of reel two. Row F counted it. I counted it. What happened up there?',
      lastWarning: 'Twice. A dark screen is the one thing I cannot sell. I need to know that you are with me in that booth.',
      letGo: 'I am going to run the booth alone again. Leave the gloves on the rewind bench. Come and see a film sometimes. On the house.' } },
  stations: { proj_booth: [/cinema\.projector/], proj_curtain: [/perf\.curtain/], proj_sound: [/bar\.speaker/], proj_house: [/cinema\.seats/], proj_doors: [/generic\.exit/] },
  story: bundle(ID, {
    cast: { boss: 'moe', place: 'cinema:screen1', people: [
      P('moe', 'Maurice "Moe" Castellan', 'Moe', 'Owner and projectionist, The Orpheum', 'Sixty-eight, gruff, tender about the machine. Fifty years in the booth. Calls the projector "she" and the audience "the house".', { look: 'Stocky, rolled shirt sleeves, braces, white cotton gloves, half-glasses on his forehead, a pencil torch in the top pocket.' }),
      P('lottie', 'Lottie Marlowe', 'Lottie', 'Usher, concessions, film student', 'Twenty, fast, opinionated. Has seen everything and has a ranking. Tears tickets with one hand.', { look: 'Dark bob, burgundy usher waistcoat, a torch on a wrist loop, a notebook in the back pocket.' }),
      P('penn', 'Archibald Penn', 'Mr. Penn', 'Row F, seat seven, every Thursday since 1971', 'Seventy-nine, courteous, precise. Remembers every film he has seen here, and what was wrong with the print.', { look: 'Thin, long gray overcoat, scarf whatever the weather, a paper bag of mints, hat on his knee.' }),
    ] },
    arc: { title: 'Reel Four', premise: 'For the anniversary the Orpheum will show the first film it ever showed. The print has come with four minutes missing.', beats: [
      B('stairs', 'The Little Stairs', { shifts: 1 }, 'clockin', [
        MO('Mind your head. Everybody hits it once. This is the booth. That is her. She is older than I am and she has better manners.'),
        LO('I\'m Lottie. I do the doors, the popcorn and the opinions. If the picture goes soft I flash my torch at the port twice.'),
        MO('The job is simple. In focus. In frame. On time. If we do it right, the house never thinks of us at all.'),
        PE('Good afternoon. Penn. Row F, seat seven. I only looked in to see who would be up there. I shall be listening for the changeovers.'),
        pick('proj_start', o('invisible', 'So a perfect night is one where nobody notices me.', [MO('Now you have it. It is the only job where applause means you did something wrong.')], { rel: { moe: 2 } }),
          o('penn', 'Mr. Penn. I will try to give you nothing to listen for.', [PE('That is all a man can ask. I shall bring you a mint if you manage it.')], { rel: { penn: 2 } })),
      ], { rel: { moe: 1 }, mood: 'job_belong', text: 'proj_lottie_torch' }),
      B('cans', 'Five Cans', { shifts: 5 }, 'mid', [
        n('Five dented cans. "Harbor Lights", 1931: the first picture the Orpheum ever ran. You wind through reel four on the bench.'),
        MO('It stops. There. See the old splice? Somebody cut four minutes out of her forty years ago and never put them back.'),
        LO('The anniversary is sold out. We can\'t show a film with a hole in it. Can we?'),
        pick('proj_cans', o('show', 'We show what there is. A clean splice, and we tell the house the truth.', [MO('Hm. My father would have said the same. Tape it on the frame line. Make it a good one.'), LO('I\'ll write it on the board in the lobby. In the nice chalk.')], { rel: { moe: 2, lottie: 1 }, flag: 'proj_honest' }),
          o('ask', 'Mr. Penn was here in 1971. Would he remember the scene?', [PE('The dance on the quay. Four minutes. She drops her glove and he does not see it. I have thought about that glove for fifty years.'), MO('Then you had better sit where we can hear you on the night, Archie.')], { rel: { penn: 3, moe: 1 } })),
        PE('A print with a gap is still a print. It is the people who remember it that are in short supply.'),
      ], { rel: { penn: 1 }, mood: 'job_tender', text: 'proj_penn_glove' }),
      B('gap', 'The Dance on the Quay', { promoted: 2, orShifts: 13 }, 'clockin', [
        MO('Tonight. Full house. When you reach the splice in reel four, bring the lights to half and stop her. Trust me.'),
        n('Reel four. The splice goes through the gate. You stop the machine. Three hundred people sit in half light, and nobody says a word.'),
        PE('If I may. There was a dance here, on the quay. She drops her glove. He walks on. The band plays the tune you will hear again at the end.'),
        LO('I am not crying. I work here. It is the dust from the curtain.'),
        MO('Lights down. Roll her. ...That was the best four minutes this house has ever not shown.'),
        PE('In focus, in frame, and on time. I have brought the mint. I believe I owe you two.'),
      ], { rel: { moe: 2, penn: 2 }, flag: 'proj_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('moe', 'In focus. In frame. On time.'), L('moe', 'Mind your head.'), L('moe', 'Gloves. Always gloves. A thumbprint is forever at that size.'),
      L('moe', 'Listen to her. A projector that is happy sounds like rain on a tin roof.'), L('moe', 'Leave a loop above the gate and a loop below. No loop, no picture, and a sound like a zip.'), L('moe', 'Rain. Good. Rain fills a cinema better than any poster.', 'weather:rain'),
      L('moe', 'That was a clean changeover. I only know because I was watching for it.', 'level:>=2'), L('moe', 'Archie has asked for "Harbor Lights" again next year. With the gap.', 'flag:proj_arc_done'),
      L('lottie', 'Two flashes on the port means soft focus. Three means I have run out of popcorn.'), L('lottie', 'I have ranked every film we showed this year. You will not like number one.'), L('lottie', 'Somebody left a glove in row C. It is always one glove.'),
      L('lottie', 'The trailers are the best part. I will fight anyone on this.'), L('lottie', 'Half past. I am opening the doors. Are we threaded? Say yes.'), L('lottie', 'Snow outside. They will all come in smelling of wool.', 'weather:snow'),
      L('lottie', 'I wrote my essay about the four minutes. I got an A. I gave Mr. Penn a credit.', 'flag:proj_arc_done'),
      L('penn', 'Row F, seat seven. The sound meets itself there.'), L('penn', 'The second changeover was a touch late on Thursday. A frame. Perhaps two. I mention it only as a friend.'), L('penn', 'I saw this one here in 1974. The print was greener then.'),
      L('penn', 'A mint? They are for clean changeovers. You have earned it.'), L('penn', 'I keep my hat on my knee. A hat on the next seat is a claim, and I make no claims.'), L('penn', 'Fog on the Row tonight. The marquee looked like something remembered.', 'weather:fog'),
      L('moe', 'She ran forty years before you and she will run forty after. We only keep her company.'), L('lottie', 'If the house laughs in the wrong place, it is the film. If they laugh at a dark screen, it is you.'),
    ],
    texts: {
      proj_lottie_torch: { from: 'lottie', after: 4, text: 'Lottie! No torch flashes tonight. Not one. First time with a trainee in the booth. Moe said "hm" in the good way. You will learn the hms.' },
      proj_penn_glove: { from: 'penn', after: 8, text: 'Penn here. I have written down the dance on the quay, as near as I recall it. Two pages. In case I am not in seat seven on the night.' },
      proj_coda: { from: 'moe', on: 'promoted:4', text: 'Chief Projectionist. The booth key is on the nail by the rewind bench. It was my father\'s. In focus, in frame, on time. She is yours. - Moe' },
    },
  }),
};
