// ARCHITECT'S DRAFTER — Quoin & Lintel, the Net Loft, 512 Dock St (rooms quoin_studio / quoin_own). One self-contained NEW JOB file
// (docs/wip/new_jobs_howto.md). The shift: src/sim/jobgames/drafter.js. The building and the cubicle-to-office move: src/sim/meridian.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';
import { MER_STATIONS } from './_accountant.js';

const ID = 'drafter', [IR, MA, TE, AB] = who('iris_quoin', 'magda_plan', 'teo_lintel', 'winnie_abernathy');
export const JOB = {
  row: { id: ID, name: 'Architect\'s Drafter', venue: 'lobby:32', venueLabel: 'Quoin & Lintel, the Net Loft', room: 'quoin_studio', boss: 'iris_quoin', listedOn: 'computer',
    blurb: 'Quoin & Lintel draw houses for people who saved twenty years. They need a steady hand at a drawing board in a loft by the harbour.',
    hoursNote: 'Monday to Friday, nine to five. Drawings go out at four.',
    requires: { creativity: 2 }, shifts: { days: [0, 1, 2, 3, 4], start: 9, end: 17 },
    levels: L4(['Junior Drafter', 15, { creativity: 2 }], ['Drafter', 18, { creativity: 3 }], ['Project Architect', 24, { creativity: 5, logic: 3 }], ['Associate', 31, { creativity: 7, logic: 5 }]),
    trains: { primary: 'creativity', secondary: 'logic', xpPerHour: { creativity: 12, logic: 7 } },
    uniform: 'none', workDrain: { energy: -1.5, fun: 0, social: 0.5, hygiene: 0 }, tips: null,
    perk: 'You read every building in town like a book, and Teo will build a model of your flat if you ask nicely.',
    workLoop: { summary: 'Walls, stairs and doors on paper, so that nobody finds out the hard way on site.', stations: ['desk', 'copier', 'files', 'meet', 'kitchen', 'boss'], targetTasksPerHour: 2.5,
      tasks: [
        T('draw_wall', 'Draw the Wall', 'desk', 5, 'work', 1, 'To the point the brief gives. Not near it.'),
        T('to_scale', 'Work to Scale', 'desk', 4, 'work', 1, 'Metres on site, millimetres on paper.'),
        T('read_plan', 'Read the Plan', 'copier', 4, 'work', 1, 'Door, window, stair, sink. A builder reads them at a glance.'),
        T('check_dims', 'Close the Dimensions', 'desk', 4, 'work', 1, 'The parts must add up to the whole.'),
        T('fit_stair', 'Fit the Stair', 'desk', 6, 'work', 1.5, 'Enough steps for the knees, no more than the floor can spare.', { unlockLevel: 2 }),
        T('door_swings', 'Check the Door Swings', 'files', 5, 'work', 1.25, 'A door must open into air.', { unlockLevel: 2 }),
        T('review_set', 'Review the Drawings', 'desk', 9, 'work', 2.5, 'Brief against drawing, with the door shut.', { unlockLevel: 3 }),
        T('client_walk', 'The Client Walk-Through', 'meet', 10, 'work', 3, 'Their order, not yours.', { unlockLevel: 3 }),
        T('roll_plans', 'Roll the Plans', 'files', 4, 'carry', 0.5, 'Into the tube, label out.'),
      ],
      flow: 'Sharpen up, the morning on the board, a check before lunch, the afternoon issue at four, pencils down.', special: 'Mrs. Abernathy rings with an idea. She always has an idea.' },
    texts: { offer: 'Iris Quoin, Quoin & Lintel. Straight lines, nothing rubbed out. Monday, nine, the Net Loft on Dock Street, top of the stairs. Bring your own pencils.',
      firstDay: 'First day. The Net Loft, Dock Street: up the stairs to the studio. Your board is the one with your name on the partition. Start with a wall.',
      goodShift: 'Every drawing out at four and nothing came back. Magda initialled your sheet without a word. That is her applause.',
      promotion: ['{level}. Stairs and doors are yours. Magda will check your risers. She checks mine.', '{level}. Your own office: the mezzanine room, up the little stair. Your name is on the door. Reviews happen with it shut.', '{level}. Associate. Your initials go in the title block of everything that leaves this firm.'],
      warning: 'The Abernathy stair came back from site. Nineteen centimetres a step. Her knees are seventy. Slower.',
      lastWarning: 'A second drawing has come back with our name on it. A third and the builder stops ringing us.',
      letGo: 'I am putting somebody else at your board. Leave the scale rule. Walk past a building site sometime and look up.' } },
  stations: MER_STATIONS,
  story: bundle(ID, {
    cast: { boss: 'iris_quoin', place: 'quoin_studio', people: [
      P('iris_quoin', 'Iris Quoin', 'Iris', 'Partner, Quoin & Lintel', 'Fifty, precise, wry. Draws with a clutch pencil she has had since college. Believes a house is a promise.', { look: 'Tall, cropped gray hair, black polo neck, round tortoiseshell glasses, a clutch pencil in her breast pocket.' }),
      P('magda_plan', 'Magda Wozniak', 'Magda', 'Senior drafter', 'Sixty, strict, exact, secretly proud of everybody she trains. Initials a good sheet in silence.', { look: 'Small, steel-gray bun, navy work coat, a scale rule sticking out of the pocket, reading glasses on a cord.' }),
      P('teo_lintel', 'Teo Lintel', 'Teo', 'Model maker, the partner\'s nephew', 'Twenty-six, cheerful, covered in glue. Builds every house in card before anyone pours concrete.', { look: 'Lanky, paint-flecked green apron, a scalpel behind his ear, balsa dust in his curly hair.' }),
      P('winnie_abernathy', 'Mrs. Winifred Abernathy', 'Mrs. Abernathy', 'Client, 14 Hillcrest Rise', 'Seventy-one, widowed, decisive in a different direction every week. Has saved twenty years for this house.', { look: 'Lilac coat, pearl brooch, a handbag full of magazine cuttings, sensible shoes.' }),
    ] },
    arc: { title: 'The House with the Grand Staircase', premise: 'Mrs. Abernathy wants a grand staircase in a house that has room for a ladder.', beats: [
      B('draft_first', 'A Board That Tilts', { shifts: 1 }, 'clockin', [
        IR('This is your board. It tilts. The lamp bends. Your name is on the partition so the cleaners know whose mess it is.'),
        MA('I am Magda. I check every sheet that leaves. If I initial it, it is right. If I say nothing, it is also right.'),
        TE('Teo! I build the models. If your wall is wrong I find out with glue on my hands, so, you know. No pressure.'),
        AB('Is this the young person who will draw my staircase? I want it grand. Like in the films.'),
        pick('draft_start', o('grand', 'Then we will find room for grand, Mrs. Abernathy.', [AB('I knew I liked you. I have cuttings. So many cuttings.')], { rel: { winnie_abernathy: 2 } }),
          o('sums', 'Magda, I will bring you sheets worth your initials.', [MA('We shall see. Sharpen your pencil.')], { rel: { magda_plan: 2 } })),
      ], { rel: { iris_quoin: 1 }, mood: 'job_belong', text: 'draft_teo_model' }),
      B('draft_cuttings', 'Cuttings', { shifts: 3 }, 'mid', [
        n('Mrs. Abernathy empties her handbag on your board. Forty staircases cut out of magazines. Every one of them is in a palace.'),
        AB('That one. Or that one. With the curve. My Harold always said we would have a curve.'),
        MA('The hall is two metres forty wide. A curve wants four. I say this with love.'),
        TE('I could build both in card? Then she can see it.'),
        IR('Build both, Teo. People cannot argue with card.'),
      ], { rel: { winnie_abernathy: 1 }, mood: 'job_tender' }),
      B('draft_riser', 'Nineteen Centimetres', { shifts: 6 }, 'mid', [
        MA('Your stair fits the hall. Count the risers for me. Out loud.'),
        n('Fourteen steps. Nineteen centimetres each. It fits. It also climbs like a ladder.'),
        pick('draft_riser', o('redo', 'Her knees are seventy. I will find two more steps.', [MA('Good. A stair is for the oldest person who will ever climb it.'), IR('Take the cupboard under the landing. She will not miss a cupboard.')], { rel: { magda_plan: 2, iris_quoin: 1 }, flag: 'draft_kind_stair' }),
          o('ask', 'Shall we ask her what she can climb?', [AB('Nobody has asked me that in years, dear. Sixteen centimetres. I measured the library steps.')], { rel: { winnie_abernathy: 3 } })),
      ], { rel: { magda_plan: 1 }, mood: 'job_belong', text: 'draft_abernathy_steps' }),
      B('draft_card', 'In Card', { promoted: 2, orShifts: 10 }, 'clockin', [
        TE('Ta-da. Two halls. One with the palace curve, one with yours. Mind the glue.'),
        n('In card, the palace curve fills the hall and blocks the kitchen door. Yours turns once on a landing, under a window.'),
        AB('Oh. Oh, the little landing. With the window. Harold would have put a chair there.'),
        MA('She chose the one that fits. People do, when they can see it.'),
        IR('Put a chair on the landing in the drawing. Draw it properly. It is the whole house, that chair.'),
      ], { rel: { teo_lintel: 2, winnie_abernathy: 2 }, mood: 'job_proud' }),
      B('draft_door', 'A Door of Your Own', { promoted: 3, orShifts: 22 }, 'clockin', [
        IR('Up the little stair. The mezzanine. Go and read the door.'),
        n('Your name. And inside, on the desk, a card model of a hall with a landing, a window and a very small chair.'),
        TE('I made the chair twice. The first one was too big. Magda measured it.'),
        MA('I have initialled the model. Underneath. Do not look for it.'),
        AB('They pour the foundations on Monday! I have brought a cutting for your wall. It is a staircase. I could not help it.'),
      ], { rel: { iris_quoin: 2, magda_plan: 1 }, flag: 'draft_arc_done', mood: 'job_proud', text: 'draft_iris_door' }),
    ] },
    lines: [
      L('iris_quoin', 'Measure twice. Lunch once.'), L('iris_quoin', 'A house is a promise with a roof on.'), L('iris_quoin', 'Never rub out. Draw it right the second time, next to the first.'),
      L('iris_quoin', 'The drawings go out at four. As they are.'), L('iris_quoin', 'Rain on the site means mud on Monday\'s drawings. Wear the old shoes.', 'weather:rain'), L('iris_quoin', 'You say yes or no to other people\'s lines now. It is harder than drawing.', 'level:>=3'),
      L('iris_quoin', 'I passed the Abernathy house on Sunday. There is a light on the landing.', 'flag:draft_arc_done'), L('iris_quoin', 'A client buys a walk, not a drawing.'),
      L('magda_plan', 'Sharp pencil. Clean hands.'), L('magda_plan', 'A stair is for the oldest person who will ever climb it.'), L('magda_plan', 'A door opens into air or it does not open.'),
      L('magda_plan', 'I have said nothing about your sheet. Understand what that means.'), L('magda_plan', 'One to fifty: a metre is twenty millimetres. Say it in your sleep.'), L('magda_plan', 'Dust is the enemy of a line.'),
      L('magda_plan', 'Fog. I like fog. Buildings look like their own drawings.', 'weather:fog'), L('magda_plan', 'Your risers are kind now. I noticed.', 'level:>=2'),
      L('teo_lintel', 'I have glue on my elbow. I do not know how.'), L('teo_lintel', 'People cannot argue with card.'), L('teo_lintel', 'I built a bungalow this morning. It took forty minutes. Real ones are slower.'),
      L('teo_lintel', 'If the model falls over, the house has a problem. Or I do.'), L('teo_lintel', 'Everybody draws one door into a toilet. Mine was in my first week.'), L('teo_lintel', 'Snow! I am putting cotton wool on every roof in the shop.', 'weather:snow'),
      L('teo_lintel', 'The little chair is still on your desk? I knew it would be.', 'flag:draft_arc_done'), L('teo_lintel', 'Balsa is forgiving. Concrete holds a grudge.'),
      L('winnie_abernathy', 'I have had an idea, dear.'), L('winnie_abernathy', 'Could the kitchen face the morning? I am a morning person now.'), L('winnie_abernathy', 'My Harold drew our first house on an envelope.'),
      L('winnie_abernathy', 'I brought cuttings. Only eleven this time.'), L('winnie_abernathy', 'Sixteen centimetres. I measured the library steps with my umbrella.'), L('winnie_abernathy', 'I sit on the landing every evening. It is the best chair I own.', 'flag:draft_arc_done'),
      L('winnie_abernathy', 'Is a turret very expensive? I only ask.'),
    ],
    texts: {
      draft_teo_model: { from: 'teo_lintel', after: 3, text: 'Teo here! Built your first wall in card. It stood up. That is not nothing, mine fell on Magda. Welcome to the loft.' },
      draft_abernathy_steps: { from: 'winnie_abernathy', after: 6, text: 'Winifred Abernathy. I went up the library steps three times to be sure. Sixteen centimetres is comfortable. Seventeen at a pinch. Thank you for asking, dear.' },
      draft_iris_door: { from: 'iris_quoin', after: 5, text: 'Iris. Shut the door for reviews, open it otherwise. The model stays on your desk: every drawing you sign should deserve that chair.' },
      draft_coda: { from: 'iris_quoin', on: 'promoted:4', text: 'Associate. Your initials go in the title block from Monday. Draw a house you would grow old in. That is the only brief. - Iris' },
    },
  }),
};
