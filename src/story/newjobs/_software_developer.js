// SOFTWARE DEVELOPER — Slack Water Software, two desks sublet on the fourteenth floor (room `office`, the desks by the server: not the analyst's). One self-contained
// NEW JOB file (docs/wip/new_jobs_howto.md). The shift itself (phases, station games) is src/sim/jobgames/software_developer.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'software_developer', [RA, IN, TO, BR] = who('ravi', 'ingrid', 'tobias', 'brask');
export const JOB = {
  row: { id: ID, name: 'Software Developer', venueLabel: 'Slack Water Software', venue: 'office', room: 'office', boss: 'ravi', listedOn: 'computer',
    blurb: 'Slack Water Software makes Low Water, the app that tells the town when the ferry goes and the tide turns. Hiring a fourth.',
    hoursNote: 'Monday to Friday, ten till six. Nobody ships on a Friday.',
    requires: { logic: 3 }, shifts: { days: [0, 1, 2, 3, 4], start: 10, end: 18 },
    levels: L4(['Junior Developer', 18, { logic: 3 }], ['Developer', 22, { logic: 5 }], ['Senior Developer', 27, { logic: 7, charisma: 2 }], ['Tech Lead', 31, { logic: 9, charisma: 4 }]),
    trains: { primary: 'logic', secondary: 'creativity', xpPerHour: { logic: 15, creativity: 4, charisma: 4 } },
    uniform: 'none', workDrain: { energy: -1, fun: -1, social: 1.5, hygiene: 0 }, tips: null,
    perk: 'The good coffee machine, a duck on your monitor, and Low Water on your phone a week before the town gets it.',
    workLoop: { summary: 'Find the box that sends it the wrong way, fix it, check it, and tell the others in one line.', stations: ['dev_desk', 'dev_board', 'dev_table', 'dev_server', 'dev_coffee'], targetTasksPerHour: 2.5,
      tasks: [
        T('fix_bug', 'Find the Bug', 'dev_desk', 10, 'type', 1.5, 'Send test parcels through the machine. One box is lying.'),
        T('pass_check', 'Make the Check Pass', 'dev_desk', 8, 'type', 1.25, 'Two goes in, nine should come out. Reorder the boxes.'),
        T('standup', 'The Stand-up', 'dev_board', 5, 'talk', 0.75, 'What matters, in one line. Ravi has a bell.'),
        T('review', 'Review a Change', 'dev_table', 8, 'read', 1.5, 'Before and after. Something moved that should not have.', { unlockLevel: 2 }),
        T('server', 'Tend the Server', 'dev_server', 6, 'work', 1, 'It hums. Learn what the hum means.'),
        T('coffee', 'The Good Coffee', 'dev_coffee', 3, 'carry', 0.5, 'Four cups. Ingrid takes hers black and immediately.'),
      ],
      flow: 'Stand-up at ten, bugs in the morning, review after lunch, and on a release day the launch at four.', special: 'A new ferry timetable: the whole app has to be right by the first sailing.' },
    texts: { offer: 'Ravi from Slack Water. We would like you. Monday, ten o\'clock, the two desks by the server on fourteen. Hartwell & Finch own the floor. We own the duck.',
      firstDay: 'First day! Toby has put a duck on your monitor. You explain your bug to the duck before you explain it to me. The duck is faster.',
      goodShift: 'Nothing broke, three things got better, and stand-up took four minutes. If every day were like that we would be a much larger company.',
      promotion: ['{level}. You review other people\'s changes now. Be kind. Be thorough. In that order.', '{level}. You press the launch button, and you decide when to press the other one.', '{level}. The roadmap is yours to argue with. I would like you to argue with it.'],
      warning: 'The check was red when you went home and red when Ingrid came in. We do not leave it red. What happened?',
      lastWarning: 'Second time I have had to write this. Four people is a small boat. I need everybody rowing.',
      letGo: 'I am sorry. I have to let you go. Keep the duck. I mean that. Nobody should debug alone.' } },
  stations: { dev_desk: [/office\.cubicle/, 7.5, 6.8], dev_board: [/office\.whiteboard/], dev_table: ['meeting_room'], dev_server: [/office\.server/], dev_coffee: ['coffee_machine'] },
  story: bundle(ID, {
    cast: { boss: 'ravi', place: 'office', people: [
      P('ravi', 'Ravi Deshmukh', 'Ravi', 'Founder and lead, Slack Water Software', 'Forty, calm, tidy-minded. Says "interesting" when something is on fire. Rings a small bell when stand-up runs long.', { look: 'Slim, soft gray jumper, round glasses, a brass desk bell, a notebook with a ribbon in it.' }),
      P('ingrid', 'Ingrid Solberg', 'Ingrid', 'Tester', 'Fifties, dry, patient. Used to inspect ferries. Can break an app by sitting down in front of it.', { look: 'Short silver hair, navy fisherman\'s jumper, a clipboard, three phones of different ages in a row.' }),
      P('tobias', 'Tobias Finnegan', 'Toby', 'Junior developer, names things after fish', 'Twenty-three, eager, apologetic. Every function he writes is called something like haddock.', { look: 'Curly hair, yellow hoodie, headphones round the neck, a mug with a cartoon cod on it.' }),
      P('brask', 'Aldous Brask', 'Mr. Brask', 'Fisherman, Gull Point. Writes in.', 'Seventy, terse, exact. Has kept his own tide book since he was fourteen. Types with one finger and no greeting.', { look: 'Weathered, oilskin coat, wool cap, a pocket tide book held shut with a rubber band.' }),
    ] },
    arc: { title: 'Four Minutes', premise: 'A fisherman writes in to say that the tide in Low Water is four minutes wrong. He is right, and the reason is older than the app.', beats: [
      B('duck', 'The Duck', { shifts: 1 }, 'clockin', [
        RA('Welcome to Slack Water. That is all of it: two desks and a server that hums. The town opens our app before it opens its curtains.'),
        TO('I\'m Toby! I put a duck on your monitor. You tell the duck what is wrong, out loud, and then you know. It is science.'),
        IN('Ingrid. I test. If I come over holding a phone and say nothing, something of yours is broken. Do not take it personally.'),
        RA('One rule. The check stays green. If you make it red, you make it green again before you go home.'),
        pick('dev_start', o('duck', '(To the duck.) Good morning. I am new.', [TO('See! You are a natural. Mine is called Halibut.')], { rel: { tobias: 2 } }),
          o('green', 'Green before home. Understood.', [IN('Good. I am the one who finds it red at eight in the morning. I remember faces.')], { rel: { ingrid: 2 } })),
      ], { rel: { ravi: 1 }, mood: 'job_belong', text: 'dev_toby_haddock' }),
      B('brask', 'Four Minutes', { shifts: 5 }, 'mid', [
        n('A message in the support box. No greeting. "Your high water at Gull Point is four minutes late. It has been since March. A. Brask."'),
        TO('Four minutes! Who checks the sea to four minutes? Our numbers come straight from the harbor clock.'),
        IN('I checked the sea, on the deck, with a watch. He is right. It is four minutes.'),
        pick('dev_brask', o('clock', 'Then the harbor clock is wrong. Has anyone ever checked the clock?', [RA('Interesting. City Hall has a tram map from 1924 with a note on it: "clock 4 min fast, do NOT tell the public".'), IN('A hundred years of four minutes. And one fisherman noticed.')], { rel: { ravi: 2, ingrid: 1 }, flag: 'dev_clock' }),
          o('write', 'I will write back and ask him how he knows.', [BR('I know because I have a book. Every tide since I was fourteen. Your app is the first thing in sixty years that I have bothered to correct.'), RA('Interesting. Ask him if we may see the book.')], { rel: { brask: 3 } })),
        BR('Fix it or do not. The sea will not wait for your update.'),
      ], { rel: { brask: 1 }, mood: 'job_tender', text: 'dev_ingrid_deck' }),
      B('credit', 'Tide Corrections', { promoted: 2, orShifts: 13 }, 'clockin', [
        RA('Before stand-up. The correction went out last night. Four minutes, every tide, back to March.'),
        n('In the app, at the bottom of the About page, under the three names that were always there, a new line: "Tide corrections: A. Brask."'),
        IN('He has written again. One line. "It is right now."'),
        TO('That is the nicest review we have ever had. Can I put it on the wall? I am putting it on the wall.'),
        BR('I have left the book at your reception. Sixty years. Borrow it. Do not spill on it.'),
        RA('We make a thing that a town looks at before breakfast. Somebody out there is always checking us against the sea. Good.'),
      ], { rel: { ravi: 2, brask: 2 }, flag: 'dev_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('ravi', 'Interesting.'), L('ravi', 'Stand-up is one line each. I have a bell. I am not afraid to use the bell.'), L('ravi', 'Make it work, then make it right. Fast comes free with right, mostly.'),
      L('ravi', 'Nobody ships on a Friday. It is not a rule. It is a scar.'), L('ravi', 'If you cannot explain it to the duck, you do not understand it yet.'), L('ravi', 'Rain. Half the town is checking the ferry. Watch the server.', 'weather:rain'),
      L('ravi', 'Good change. Small, and it does one thing. Do that again.', 'level:>=2'), L('ravi', 'Mr. Brask sent a correction for October. In advance.', 'flag:dev_arc_done'),
      L('ingrid', 'I turned the phone sideways and it fell over. The app, not the phone.'), L('ingrid', 'It works on your machine. Ship your machine, then.'), L('ingrid', 'I inspected ferries for twenty years. This is the same job. Smaller rivets.'),
      L('ingrid', 'I set the date to the 29th of February. Come and look what it does.'), L('ingrid', 'Black coffee. Immediately. Thank you.'), L('ingrid', 'Fog. The ferry will be late and the app will say so. That is us, working.', 'weather:fog'),
      L('ingrid', 'I checked it against his book. To the minute. I checked twice.', 'flag:dev_arc_done'),
      L('tobias', 'I have named it haddock. It haddocks the timetable. You will see.'), L('tobias', 'I broke the check. I am fixing the check. Nobody look at the check.'), L('tobias', 'Is it bad if the comment says "sorry"?'),
      L('tobias', 'The duck and I have found it. It was a three that should have been a two.'), L('tobias', 'Ingrid sat down at my desk and it stopped working. She did not even touch it.'), L('tobias', 'Snow! Does the ferry run in snow? Does the APP know that? I am going to check.', 'weather:snow'),
      L('brask', 'Your low water is right today.'), L('brask', 'I do not have a telephone that does things. My nephew looks at yours for me.'), L('brask', 'Springs on Thursday. Tell your machine.'),
    ],
    texts: {
      dev_toby_haddock: { from: 'tobias', after: 4, text: 'Toby!! You found the bug in haddock before lunch. It took me two days to PUT it there. Ravi said "interesting" in the good voice.' },
      dev_ingrid_deck: { from: 'ingrid', after: 8, text: 'Ingrid. I stood on the ferry deck with a stopwatch at high water. Four minutes, as he said. I have not enjoyed a test so much in years.' },
      dev_coda: { from: 'ravi', on: 'promoted:4', text: 'Tech Lead. The bell is yours on Mondays. Keep the check green, keep the changes small, and listen to whoever is checking us against the sea. - R.' },
    },
  }),
};
