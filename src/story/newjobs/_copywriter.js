// ADVERTISING COPYWRITER — Loud & Clear, Meridian Twin Towers (14th floor: rooms meridian_ad / loud_own). One self-contained NEW JOB file
// (docs/wip/new_jobs_howto.md). The shift: src/sim/jobgames/copywriter.js. The building and the cubicle-to-office move: src/sim/meridian.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';
import { MER_STATIONS } from './_accountant.js';

const ID = 'copywriter', [CL, OT, PM, DU] = who('cleo_loud', 'otis_clear', 'pim_account', 'dunmore');
export const JOB = {
  row: { id: ID, name: 'Advertising Copywriter', venue: 'lobby:7', venueLabel: 'Loud & Clear, Meridian Towers', room: 'meridian_ad', boss: 'cleo_loud', listedOn: 'computer',
    blurb: 'Loud & Clear write the words on half the buses in Maple Bay. They need somebody who can say it in nine. Mustard experience welcome.',
    hoursNote: 'Monday to Friday, nine to five. The printer wants it at six.',
    requires: { writing: 2 }, shifts: { days: [0, 1, 2, 3, 4], start: 9, end: 17 },
    levels: L4(['Junior Copywriter', 15, { writing: 2 }], ['Copywriter', 18, { writing: 3 }], ['Senior Copywriter', 23, { writing: 5, creativity: 3 }], ['Creative Director', 30, { writing: 7, creativity: 5 }]),
    trains: { primary: 'writing', secondary: 'creativity', xpPerHour: { writing: 12, creativity: 7 } },
    uniform: 'none', workDrain: { energy: -1.5, fun: 0.5, social: 1, hygiene: 0 }, tips: null,
    perk: 'Your words on the side of the number 2 bus, and a lifetime supply of Dunmore mustard you did not ask for.',
    workLoop: { summary: 'Nine words that fit the box, in the client\'s voice, spelled right, by six.', stations: ['desk', 'copier', 'files', 'meet', 'kitchen', 'boss'], targetTasksPerHour: 2.5,
      tasks: [
        T('write_headline', 'Write the Headline', 'desk', 5, 'work', 1, 'It names the thing. It fits the box.'),
        T('proof_line', 'Proof the Line', 'copier', 4, 'work', 1, 'Letter by letter. Ten thousand copies.'),
        T('find_voice', 'Find the Voice', 'desk', 4, 'work', 1, 'A bank does not giggle.'),
        T('set_line', 'Set the Line', 'desk', 4, 'work', 1, 'In the box. Square.'),
        T('bigger_logo', 'Make the Logo Bigger', 'meet', 6, 'work', 1.5, 'By exactly what he asked.', { unlockLevel: 2 }),
        T('radio_spot', 'Cut the Radio Spot', 'desk', 6, 'work', 1.5, 'Thirty seconds. Not thirty-one.', { unlockLevel: 2 }),
        T('rewrite_line', 'Rewrite with Punch', 'desk', 8, 'work', 2.5, 'Shorter, and the fact still in it.', { unlockLevel: 3 }),
        T('the_pitch', 'The Pitch', 'meet', 10, 'work', 3, 'The pause is everything.', { unlockLevel: 3 }),
        T('file_proofs', 'File the Proofs', 'files', 4, 'work', 0.5, 'Every ad we ever ran, in order.'),
      ],
      flow: 'Coffee and briefs, first drafts, the client before lunch, the printer\'s deadline, pens down.', special: 'Pitch day. Cleo wears the red jacket.' },
    texts: { offer: 'CLEO LOUD. LOUD & CLEAR. YOUR APPLICATION WAS ONE SENTENCE LONG AND I REMEMBER IT. MONDAY. NINE. MERIDIAN TOWERS, FOURTEENTH FLOOR. BRING A PENCIL.',
      firstDay: 'FIRST DAY. FOURTEENTH FLOOR, THE RED WALL. YOUR NAME IS ON YOUR CUBICLE. OTIS HAS DRAWN YOU A BOX. FILL IT.',
      goodShift: 'EVERY LINE FIT, NOTHING MISSPELLED, AND OTIS SMILED AT A HEADLINE. HE DENIES IT. I HAVE A WITNESS.',
      promotion: ['{level}. YOU MEET CLIENTS NOW. MR. DUNMORE WILL SAY FIVE WORDS. YOU KNOW THE FIVE.', '{level}. YOUR OWN OFFICE: THE CORNER OFFICE AT THE END OF THE STUDIO. YOUR NAME IS ON THE DOOR. SHUT IT TO WRITE.', '{level}. CREATIVE DIRECTOR. I AM KEEPING THE RED JACKET. EVERYTHING ELSE IS YOURS TO RUIN.'],
      warning: 'THE WORD "DELIVRY" IS ON FOUR HUNDRED BUS SHELTERS. I HAVE COUNTED THEM. I DROVE.',
      lastWarning: 'TWICE NOW A CLIENT HAS RUNG ME ABOUT SPELLING. I DO NOT ENJOY THOSE CALLS.',
      letGo: 'I AM GIVING YOUR BOX TO SOMEBODY ELSE. YOU HAVE GOOD IDEAS AND NO BRAKES. COME BACK WHEN YOU HAVE BRAKES.' } },
  stations: MER_STATIONS,
  story: bundle(ID, {
    cast: { boss: 'cleo_loud', place: 'meridian_ad', people: [
      P('cleo_loud', 'Cleo Loud', 'Cleo', 'Creative director, Loud & Clear', 'Fifty, enormous voice, enormous heart, speaks only in capitals. Has sold mustard, ferries and a mayor.', { look: 'Red blazer, huge red glasses, cropped silver hair, bangles to the elbow, a marker pen in each hand.' }),
      P('otis_clear', 'Otis Clear', 'Otis', 'Art director, the quiet half of the name', 'Forty-five, soft-spoken, draws while he listens. Crosses out bad lines so gently that it takes a moment to notice.', { look: 'Black turtleneck, round wire glasses, ink on his cuffs, a sketchbook under one arm.' }),
      P('pim_account', 'Pim Halloway', 'Pim', 'Account manager', 'Thirty, anxious, devoted, lives between the client and a deadline. Apologises to furniture.', { look: 'Neat side parting, pale blue shirt, lanyard, a phone in each hand and a third ringing somewhere.' }),
      P('dunmore', 'Mr. Horace Dunmore', 'Mr. Dunmore', 'Dunmore\'s Mustard, the client', 'Sixty-eight, third generation of mustard. Knows one piece of marketing wisdom and repeats it with total sincerity.', { look: 'Mustard-yellow waistcoat, pocket watch, white moustache, a jar in his coat pocket at all times.' }),
    ] },
    arc: { title: 'It Bites Back', premise: 'Dunmore\'s Mustard is ninety years old next spring. Mr. Dunmore wants a new campaign and the same logo, only bigger.', beats: [
      B('copy_first', 'A Box to Fill', { shifts: 1 }, 'clockin', [
        CL('THIS IS YOUR CUBICLE. YOUR NAME IS ON IT. I CHOSE THE FONT. DO NOT THANK ME.'),
        OT('I\'m Otis. I draw the boxes. You fill them. If the line is too long I will not say anything. I will just look at the box.'),
        PM('Pim! Accounts! Sorry. I talk to the clients so you do not have to. Yet. Sorry.'),
        DU('Dunmore. Mustard. I shall be brief: the logo should be bigger. Good day.'),
        pick('copy_start', o('nine', 'Give me the box, Otis. I will say it in nine words.', [OT('Seven would be better. But nine is honest.')], { rel: { otis_clear: 2 } }),
          o('mustard', 'Mr. Dunmore, what does your mustard do that others do not?', [DU('It bites back, young person. It has bitten back since 1931.'), CL('WRITE THAT DOWN. SOMEBODY WRITE THAT DOWN.')], { rel: { dunmore: 2, cleo_loud: 1 }, flag: 'copy_heard_line' })),
      ], { rel: { cleo_loud: 1 }, mood: 'job_belong', text: 'copy_pim_sorry' }),
      B('copy_ninety', 'Ninety Years of Mustard', { shifts: 3 }, 'mid', [
        CL('DUNMORE\'S IS NINETY NEXT SPRING. HE WANTS A CAMPAIGN. HE HAS A BUDGET. HE HAS ONE NOTE.'),
        PM('The note is "bigger". He sent it by post. On headed paper.'),
        OT('I have made the logo bigger eleven times. It is now most of the page. The mustard is a rumour.'),
        n('On Otis\'s board: a jar, a moustache, a great deal of yellow, and no words at all.'),
        CL('WE NEED A LINE. A LINE SO GOOD HE FORGETS THE LOGO. NOBODY HAS EVER MANAGED IT.'),
      ], { rel: { otis_clear: 1 }, mood: 'job_tender' }),
      B('copy_line', 'Four Words', { shifts: 6 }, 'mid', [
        n('Half past five. The box on Otis\'s board is small: twenty-eight letters. You have crossed out forty lines.'),
        pick('copy_line', o('bites', '"Dunmore mustard bites back."', [OT('...That fits. I am not going to say anything else. It fits.'), CL('IT BITES BACK. IT. BITES. BACK. WHO SAID THAT FIRST?'), PM('He did. Mr. Dunmore did. On the first day. Oh, that is clever. That is his own voice.')], { rel: { otis_clear: 2, cleo_loud: 2 }, flag: 'copy_his_voice' }),
          o('ask', 'Pim, what does he say about it when he is not being a client?', [PM('That it bites back. He says it to everyone. I stopped hearing it years ago. Sorry.'), OT('Then that is the line. We only have to give it back to him.')], { rel: { pim_account: 3 } })),
      ], { rel: { cleo_loud: 1 }, mood: 'job_belong', text: 'copy_otis_box' }),
      B('copy_room', 'The Pitch Room', { promoted: 2, orShifts: 10 }, 'clockin', [
        CL('HE IS IN THE PITCH ROOM. I WILL DO THE PAUSE. WATCH THE PAUSE.'),
        n('Cleo holds up the board. She says nothing for a very long time. Mr. Dunmore leans forward. So does his moustache.'),
        CL('DUNMORE MUSTARD. ... BITES BACK.'),
        DU('...That is what I say. That is what my grandfather said. How did you... Well. Well!'),
        DU('And the logo?'), OT('The same size, Mr. Dunmore.'), DU('Hm. Yes. Leave it. One does not shout over one\'s grandfather.'),
      ], { rel: { dunmore: 2, cleo_loud: 2 }, mood: 'job_proud' }),
      B('copy_door', 'Shut It to Write', { promoted: 3, orShifts: 22 }, 'clockin', [
        CL('THE CORNER OFFICE. END OF THE STUDIO. GO. LOOK. I WILL WAIT. I WILL NOT WAIT QUIETLY.'),
        n('Your name on the door, in a font she chose. On the desk: one jar of mustard with a bow on it, and a very small empty box drawn on a card.'),
        OT('The box is for the next one. Take your time. A day, perhaps.'),
        PM('You get a door! You can shut it! I am so happy for you. Sorry. Am I shouting? Cleo is contagious.'),
        DU('I saw it on the number 2 bus. I stood at the stop until it came round again.'),
      ], { rel: { cleo_loud: 2, otis_clear: 1 }, flag: 'copy_arc_done', mood: 'job_proud', text: 'copy_cleo_door' }),
    ] },
    lines: [
      L('cleo_loud', 'WHO HAS AN IDEA. ANYBODY. ANYTHING.'), L('cleo_loud', 'NINE WORDS. FEWER IS BRAVER.'), L('cleo_loud', 'NEVER WRITE "SOLUTIONS". I WILL KNOW.'),
      L('cleo_loud', 'THE PAUSE IS EVERYTHING.'), L('cleo_loud', 'RAIN! EVERYBODY ON A BUS READS THE ADS IN RAIN!', 'weather:rain'), L('cleo_loud', 'I AM WHISPERING. THIS IS ME WHISPERING.'),
      L('cleo_loud', 'YOUR DOOR IS SHUT. GOOD. I WILL SHOUT THROUGH IT.', 'level:>=3'), L('cleo_loud', 'IT BITES BACK IS ON A BLIMP NOW. I DID NOT ORDER A BLIMP.', 'flag:copy_arc_done'),
      L('otis_clear', 'The box does not stretch.'), L('otis_clear', 'I crossed it out. Gently. You may not have noticed.'), L('otis_clear', 'White space is not empty. It is the part that is polite.'),
      L('otis_clear', 'I have made the logo bigger. Again.'), L('otis_clear', 'A good line draws its own picture. Then I am out of work, happily.'), L('otis_clear', 'Fog. The whole bay is set in gray type today.', 'weather:fog'),
      L('otis_clear', 'Seven words. I knew you had seven in you.', 'level:>=2'), L('otis_clear', 'I kept the forty lines you crossed out. For the archive.', 'flag:copy_arc_done'),
      L('pim_account', 'Sorry. Was that your chair? Sorry.'), L('pim_account', 'The client rang. Then he rang to check I got the first call.'), L('pim_account', 'Thirty seconds. Not thirty-one. The station charges for the one.'),
      L('pim_account', 'I have three phones. Two are ringing. I do not know where the third is.'), L('pim_account', 'It goes to the printer at six. It is five to. I am fine.'), L('pim_account', 'Snow means the printer\'s van is late. I have rung him four times.', 'weather:snow'),
      L('pim_account', 'You get to shut a door. I dream about doors.', 'level:>=3'), L('pim_account', 'Mr. Dunmore sent a thank-you jar. He sent me one too. I cried.', 'flag:copy_arc_done'),
      L('dunmore', 'The logo should be bigger.'), L('dunmore', 'It bites back. It has always bitten back.'), L('dunmore', 'My grandfather ground the first batch with a coffee mill.'),
      L('dunmore', 'I carry a jar. One never knows.'), L('dunmore', 'In three strengths. And one you will regret.'), L('dunmore', 'I am told people read buses now. Remarkable.'),
      L('dunmore', 'The same size. Yes. Leave it. I find I mean that.', 'flag:copy_arc_done'),
    ],
    texts: {
      copy_pim_sorry: { from: 'pim_account', after: 3, text: 'Pim here! Sorry to text. Cleo read your first headline out loud to the whole floor. That is good. I think that is good. It was very loud.' },
      copy_otis_box: { from: 'otis_clear', after: 6, text: 'Otis. I did not redraw the box. First time in eleven years I did not have to. I thought you should know.' },
      copy_cleo_door: { from: 'cleo_loud', after: 5, text: 'CLEO. YOUR DOOR HAS A NAME ON IT AND A WRITER BEHIND IT. THE NEXT BOX IS ON YOUR DESK. FILL IT.' },
      copy_coda: { from: 'cleo_loud', on: 'promoted:4', text: 'CREATIVE DIRECTOR. I AM KEEPING THE JACKET. THE PAUSE IS YOURS NOW. HOLD IT ONE BEAT LONGER THAN IS COMFORTABLE. - CLEO' },
    },
  }),
};
