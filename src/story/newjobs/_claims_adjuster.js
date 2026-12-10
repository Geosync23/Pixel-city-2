// CLAIMS ADJUSTER — Osprey Mutual, Meridian Twin Towers (9th floor: your cubicle; from tier 3 the 21st floor: your own office). One self-contained NEW JOB file
// (docs/wip/new_jobs_howto.md). The shift: src/sim/jobgames/claims_adjuster.js. The building and the cubicle-to-office move: src/sim/meridian.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';
import { MER_STATIONS } from './_accountant.js';

const ID = 'claims_adjuster', [DO, PI, FE, GU] = who('dov_marsh', 'pilar_osprey', 'fenwick_file', 'gus_tremblay');
export const JOB = {
  row: { id: ID, name: 'Claims Adjuster', venue: 'lobby:7', venueLabel: 'Osprey Mutual, Meridian Towers', room: 'meridian_open', boss: 'dov_marsh', listedOn: 'computer',
    blurb: 'Osprey Mutual insures half the roofs in Maple Bay. After every storm somebody must read the policies properly. They would like it to be you.',
    hoursNote: 'Monday to Friday, nine to five. After a storm, until it is done.',
    requires: { logic: 2, charisma: 2 }, shifts: { days: [0, 1, 2, 3, 4], start: 9, end: 17 },
    levels: L4(['Claims Assistant', 15, { logic: 2, charisma: 2 }], ['Claims Handler', 18, { logic: 3, charisma: 2 }], ['Adjuster', 23, { logic: 4, charisma: 4 }], ['Senior Adjuster', 30, { logic: 6, charisma: 5 }]),
    trains: { primary: 'logic', secondary: 'charisma', xpPerHour: { logic: 9, charisma: 9 } },
    uniform: 'none', workDrain: { energy: -1.5, fun: -1, social: 1.5, hygiene: 0 }, tips: null,
    perk: 'Your own home insurance at staff rate, and you never again believe a wet-paint sign without checking.',
    workLoop: { summary: 'Read the policy, look at the evidence, pay what is fair. No less. No more.', stations: ['desk', 'copier', 'files', 'meet', 'kitchen', 'boss'], targetTasksPerHour: 2.5,
      tasks: [
        T('read_policy', 'Read the Policy', 'desk', 4, 'work', 1, 'Covered or excluded. The words decide.'),
        T('match_photo', 'Match the Photograph', 'copier', 4, 'work', 1, 'The picture that shows what they say.'),
        T('take_excess', 'Work Out the Payment', 'desk', 5, 'work', 1, 'The bill, less the excess.'),
        T('sort_post', 'Sort the Morning Post', 'files', 4, 'work', 1, 'Motor, property, theft: the right desk first time.'),
        T('site_sketch', 'Draw the Site Sketch', 'desk', 6, 'work', 1.5, 'North at the top. The car where they say it was.', { unlockLevel: 2 }),
        T('test_story', 'Test the Story', 'files', 6, 'work', 1.5, 'A true story matches on every line.', { unlockLevel: 2 }),
        T('make_offer', 'Make the Offer', 'desk', 9, 'work', 3, 'By telephone. Door shut. Fair.', { unlockLevel: 3 }),
        T('big_review', 'The Claims Review', 'meet', 10, 'work', 3, 'The day in the order it happened.', { unlockLevel: 3 }),
        T('file_claims', 'File the Claims', 'files', 4, 'work', 0.5, 'Closed, stamped, away.'),
      ],
      flow: 'The overnight box, the morning calls, the files before lunch, the afternoon rush to pay, files away.', special: 'The first gale of autumn. Four hundred roofs.' },
    texts: { offer: 'Dov Marsh, Osprey Mutual. You read the small print in your own contract before signing. Nobody does that. Monday, nine, Meridian Towers, ninth floor.',
      firstDay: 'First day. Ninth floor, the green sign. Your cubicle has your name on. Start with the overnight box: somebody had a bad night.',
      goodShift: 'Nobody overpaid, nobody shortchanged, and a woman on Birch Lane rang to say thank you. I have pinned the note to the board.',
      promotion: ['{level}. Sketches and statements are yours. Pilar will teach you where stories wobble.', '{level}. Your own office: 21st floor, third door on the left. Your name is on the door. Offers are made with it shut.', '{level}. Senior Adjuster. The big ones come to you now. Be fair when nobody is checking. Especially then.'],
      warning: 'You paid a flood claim on a policy that excludes flood. It is a kind mistake. It is still everybody else\'s premiums.',
      lastWarning: 'Twice we have paid what the policy does not cover. I have to answer for the third.',
      letGo: 'I am moving your files to Pilar. You are too soft for this chair or too quick, and I never worked out which. Go well.' } },
  stations: MER_STATIONS,
  story: bundle(ID, {
    cast: { boss: 'dov_marsh', place: 'meridian_open', people: [
      P('dov_marsh', 'Dov Marsh', 'Dov', 'Claims manager, Osprey Mutual', 'Fifty-five, soft-spoken, tired in a kind way. Thirty years of other people\'s worst weeks and still answers his own phone.', { look: 'Rumpled gray suit, loosened green tie, reading glasses pushed up into thinning hair, a mug of cold tea.' }),
      P('pilar_osprey', 'Pilar Ospina', 'Pilar', 'Special investigations', 'Thirty-five, quick, amused, unfoolable. Likes people and believes almost none of them on the first telling.', { look: 'Sharp black blazer, red lipstick, hair in a tight knot, a magnifying glass she uses unironically.' }),
      P('fenwick_file', 'Fenwick Lowe', 'Fenwick', 'Records and site sketches', 'Sixty-two, slow of speech, never wrong about a street corner. Draws every crossing in town from memory.', { look: 'Cardigan the colour of porridge, bow tie, a propelling pencil on a string round his neck.' }),
      P('gus_tremblay', 'Gus Tremblay', 'Mr. Tremblay', 'Policyholder, monthly', 'Seventy, cheerful, accident-prone in small ways. Claims an umbrella, a hat or a bicycle bell every month and is always telling the truth.', { look: 'Tweed cap, a bandaged thumb, a bicycle clip on one trouser leg, a folder of claim forms under his arm.' }),
    ] },
    arc: { title: 'The Quay Street Claim', premise: 'A warehouse fire on Quay Street: a large claim, a tidy story, and one time on the file that will not sit still.', beats: [
      B('claim_first', 'The Overnight Box', { shifts: 1 }, 'clockin', [
        DO('This is your cubicle. Your name is on it. Every file that lands here is somebody having the worst week of their year.'),
        DO('Remember that and you will be fine.'),
        PI('Pilar. I look for the stories that wobble. Most do not. Do not let me make you suspicious: it is bad for the skin.'),
        FE('Fenwick. I keep... the files. And the corners. I know... every corner.'),
        GU('Good morning! Tremblay. I have lost an umbrella. In a gale. I have the handle, if that helps.'),
        pick('claim_start', o('gus', 'Let me see the handle, Mr. Tremblay.', [GU('A professional! Here. It was my father\'s umbrella. The handle is all the family has left.')], { rel: { gus_tremblay: 2 } }),
          o('week', 'The worst week of their year. I will remember, Dov.', [DO('Then you already know the whole job. The rest is arithmetic.')], { rel: { dov_marsh: 2 } })),
      ], { rel: { dov_marsh: 1 }, mood: 'job_belong', text: 'claim_gus_umbrella' }),
      B('claim_fire', 'Quay Street', { shifts: 3 }, 'mid', [
        n('A warehouse on Quay Street burned on Tuesday night. The claim is larger than everything else in the box together.'),
        DO('Fire is covered. Nobody was hurt. The owner is polite and his paperwork is perfect.'),
        PI('Perfect paperwork. I have never once trusted perfect paperwork.'),
        FE('I know... that corner. The night watchman... drinks his tea... at ten.'),
        DO('Then we do it properly. Policy, photographs, sketch, statement. In that order. No feelings yet.'),
      ], { rel: { pilar_osprey: 1 }, mood: 'job_tender' }),
      B('claim_wobble', 'The Wobble', { shifts: 6 }, 'mid', [
        PI('Look. He says he locked up at nine. The watchman\'s book says the side door was open at half past.'),
        n('One line. Half an hour. Everything else on the file agrees with everything else.'),
        pick('claim_wobble', o('ask', 'Before we decide anything, I will ask him about the door.', [DO('Good. A wobble is a question, not a verdict.'), PI('Fine. Ask nicely. I will listen to how he breathes.')], { rel: { dov_marsh: 2 }, flag: 'claim_asked' }),
          o('fen', 'Fenwick, who else has a key to the side door?', [FE('The bakery... next door. They share... the yard. Since nineteen... eighty-one.')], { rel: { fenwick_file: 3 } })),
      ], { rel: { pilar_osprey: 1 }, mood: 'job_belong', text: 'claim_pilar_door' }),
      B('claim_baker', 'Half Past Nine', { promoted: 2, orShifts: 10 }, 'clockin', [
        n('The baker next door starts at half past nine. He takes flour through the shared yard, by the side door. He has done it for forty years.'),
        FE('I said... they share the yard.'),
        PI('So the door was open because of bread. I am almost disappointed. Almost.'),
        DO('The story holds. He told the truth and his paperwork is perfect because he is a careful man. Pay him.'),
        GU('Is this a bad time? Only I have lost a bicycle bell. I heard it go. Ding. Into the harbour.'),
      ], { rel: { dov_marsh: 2, fenwick_file: 1 }, mood: 'job_proud' }),
      B('claim_door', 'The Door Shut', { promoted: 3, orShifts: 22 }, 'clockin', [
        DO('Come upstairs. Twenty-one. Third door on the left.'),
        n('Your name on the door. A telephone on the desk. A box of tissues, already there, already open.'),
        DO('The tissues are not for you. You make the offers now. Shut the door, say the number plainly, and then be quiet and let them be relieved.'),
        PI('I put the magnifying glass on your desk. A spare. Do not make it weird.'),
        FE('I drew... the view from your window. For the file. It is... a good corner.'),
      ], { rel: { dov_marsh: 2, pilar_osprey: 1 }, flag: 'claim_arc_done', mood: 'job_proud', text: 'claim_dov_door' }),
    ] },
    lines: [
      L('dov_marsh', 'Somebody had a bad night. Let us see who.'), L('dov_marsh', 'The words decide. Not us.'), L('dov_marsh', 'Fair is a narrow band. Feel for it.'),
      L('dov_marsh', 'A wobble is a question, not a verdict.'), L('dov_marsh', 'Gale warning. Ring home. We will be late all week.', 'weather:storm'), L('dov_marsh', 'Rain on the roofs. Tomorrow\'s box will be heavy.', 'weather:rain'),
      L('dov_marsh', 'Say the number plainly. Then be quiet.', 'level:>=3'), L('dov_marsh', 'The Quay Street man sent a card. He reopened in March.', 'flag:claim_arc_done'),
      L('pilar_osprey', 'Perfect paperwork makes me itch.'), L('pilar_osprey', 'Most people are honest. It is very inconvenient for my department.'), L('pilar_osprey', 'A story wobbles in exactly one place. Find the place.'),
      L('pilar_osprey', 'Line two is Mr. Tremblay. It is always Mr. Tremblay.'), L('pilar_osprey', 'I do not own a trench coat. I have looked at them. That is different.'), L('pilar_osprey', 'You believed him and you were right. Do not let it go to your head.', 'level:>=2'),
      L('pilar_osprey', 'Fog. Every statement today will begin "I did not see".', 'weather:fog'), L('pilar_osprey', 'Bread. The side door was open because of bread.', 'flag:claim_arc_done'),
      L('fenwick_file', 'North... is at the top.'), L('fenwick_file', 'I know... that corner.'), L('fenwick_file', 'The crossing at Park Street... has a drain... that floods.'),
      L('fenwick_file', 'A file... put away wrong... is a file... lost.'), L('fenwick_file', 'I walked... every street... in nineteen seventy-nine.'), L('fenwick_file', 'Snow... hides the kerbs. Sketches... will be difficult.', 'weather:snow'),
      L('fenwick_file', 'Your office... has a good corner. I drew it.', 'level:>=3'), L('fenwick_file', 'The tea... is at ten.'),
      L('gus_tremblay', 'I have lost a hat. To a gull. I have a witness, but he is also a gull.'), L('gus_tremblay', 'Is a thumb insured? Asking for a thumb.'), L('gus_tremblay', 'I have brought the form. I keep a stock at home.'),
      L('gus_tremblay', 'It went ding, and then splash. That is my full statement.'), L('gus_tremblay', 'You are the only people who are ever pleased to see me.'), L('gus_tremblay', 'Fifty-one claims, all true. I am very unlucky and very honest.'),
      L('gus_tremblay', 'An office! I shall bring my claims to the twenty-first floor. Monthly.', 'level:>=3'),
    ],
    texts: {
      claim_gus_umbrella: { from: 'gus_tremblay', after: 3, text: 'Tremblay here. The cheque came. I have bought an umbrella with a wrist strap. I expect to see you about the strap in due course.' },
      claim_pilar_door: { from: 'pilar_osprey', after: 6, text: 'Pilar. I timed the walk from his office to the side door. Four minutes. Something about half past nine. Not sure what. It itches.' },
      claim_dov_door: { from: 'dov_marsh', after: 5, text: 'Dov. First offer from your own office. She cried, you said, and then thanked you. That is the right order. Keep the tissues stocked.' },
      claim_coda: { from: 'dov_marsh', on: 'promoted:4', text: 'Senior Adjuster. The big ones are yours. Be fair when nobody is checking. I stopped checking you a year ago. - Dov' },
    },
  }),
};
