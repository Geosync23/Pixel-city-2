// TRIP PLANNER — Far & Wide Travel, Copper Kettle Court, 423 Market St (rooms farwide_shop / farwide_own). One self-contained NEW JOB file
// (docs/wip/new_jobs_howto.md). The shift: src/sim/jobgames/trip_planner.js. The building and the desk-to-office move: src/sim/meridian.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';
import { MER_STATIONS } from './_accountant.js';

const ID = 'trip_planner', [WR, AN, DT, PE] = who('wren_faraway', 'ansel_rail', 'dotty_visa', 'pemberton');
export const JOB = {
  row: { id: ID, name: 'Trip Planner', venue: 'lobby:29', venueLabel: 'Far & Wide Travel, Market Street', room: 'farwide_shop', boss: 'wren_faraway', listedOn: 'computer',
    blurb: 'Far & Wide Travel send Maple Bay everywhere else. Timetables, visas, brochures, and a man who has been about to go for eleven years.',
    hoursNote: 'Monday to Friday, nine to five. The phones never quite stop.',
    requires: { charisma: 2 }, shifts: { days: [0, 1, 2, 3, 4], start: 9, end: 17 },
    levels: L4(['Junior Agent', 14, { charisma: 2 }], ['Travel Agent', 17, { charisma: 3 }], ['Trip Planner', 22, { charisma: 4, logic: 3 }], ['Senior Planner', 29, { charisma: 6, logic: 5 }]),
    trains: { primary: 'charisma', secondary: 'logic', xpPerHour: { charisma: 11, logic: 8 } },
    uniform: 'none', workDrain: { energy: -1.5, fun: 0.5, social: 2, hygiene: 0 }, tips: null,
    perk: 'Staff fares on the ferry and the coast line, and postcards from two hundred people you sent somewhere.',
    workLoop: { summary: 'Connections that meet, papers in order, a budget that lasts to the last night.', stations: ['desk', 'copier', 'files', 'meet', 'kitchen', 'boss'], targetTasksPerHour: 2.5,
      tasks: [
        T('find_connection', 'Find the Connection', 'desk', 4, 'work', 1, 'The earliest train they can really make.'),
        T('check_papers', 'Check the Papers', 'files', 4, 'work', 1, 'By the rule card. Every time.'),
        T('book_seat', 'Book the Seat', 'desk', 4, 'work', 1, 'Where they asked. They will remember.'),
        T('work_fare', 'Work Out the Fare', 'desk', 4, 'work', 1, 'Adults full, children half.'),
        T('do_budget', 'Do the Budget', 'desk', 6, 'work', 1.5, 'Fares first. Then the nights it buys.', { unlockLevel: 2 }),
        T('plan_route', 'Plan the Route', 'copier', 6, 'work', 1.5, 'Never the same mile twice.', { unlockLevel: 2 }),
        T('rescue_call', 'The Rescue Call', 'desk', 9, 'work', 3, 'Door shut. Do not hang up.', { unlockLevel: 3 }),
        T('family_plan', 'The Family Plan', 'meet', 10, 'work', 3, 'Five opinions, one holiday.', { unlockLevel: 3 }),
        T('stock_brochures', 'Straighten the Brochures', 'files', 4, 'carry', 0.5, 'Islands at the top. Deserts at the bottom.'),
      ],
      flow: 'Brochures out, the morning walk-ins, the timetable changes before lunch, the afternoon rush, timetables shut.', special: 'The first wet Tuesday of spring. Everybody books at once.' },
    texts: { offer: 'Wren Faraway, Far & Wide! You asked where I would go. Nobody asks. Monday, nine, Market Street, the shop with the purple sign. Bring curiosity.',
      firstDay: 'First day! Market Street, the purple sign. Your desk has your name on and a map of everywhere. Start with a connection.',
      goodShift: 'Nobody stranded, nobody at the wrong quay, and a postcard came for you already. Gull Isle. "Wish you were here." That is the job.',
      promotion: ['{level}. Whole trips are yours now. Ansel will check your routes. Let him: it makes his day.', '{level}. Your own office: the room upstairs, over the shop. Your name is on the door. I have put a globe in it.', '{level}. Senior Planner. The hard ones come to you. Send them somewhere they will talk about for thirty years.'],
      warning: 'The Okonkwos reached Kesh without a visa and came straight back. They were very nice about it. That made it worse.',
      lastWarning: 'A second family turned round at a border. I cannot send people to the wrong side of a counter.',
      letGo: 'I am giving your desk to somebody who checks the rule card. Go somewhere yourself, a long way. It teaches what I could not.' } },
  stations: MER_STATIONS,
  story: bundle(ID, {
    cast: { boss: 'wren_faraway', place: 'farwide_shop', people: [
      P('wren_faraway', 'Wren Faraway', 'Wren', 'Owner, Far & Wide Travel', 'Fifty-eight, warm, restless, has been everywhere once and wants everybody else to go. Starts stories with "When I was in".', { look: 'Sun-browned, linen jacket, a scarf from somewhere far, silver bangles, reading glasses on her head.' }),
      P('ansel_rail', 'Ansel Brandt', 'Ansel', 'Timetables', 'Forty, precise, shy, in love with railways. Knows every connection on the coast line and has never left the county.', { look: 'Thin, neat brown waistcoat, a pocket timetable in every pocket, a guard\'s whistle on his key ring.' }),
      P('dotty_visa', 'Dotty Okafor', 'Dotty', 'Visas and paperwork', 'Sixty-three, motherly, unflappable. Calls everybody pet. Has never lost a passport that was not later found in a coat.', { look: 'Round, bright floral blouse, glasses on a beaded chain, a rubber stamp in her cardigan pocket.' }),
      P('pemberton', 'Mr. Cedric Pemberton', 'Mr. Pemberton', 'Customer, eleven years', 'Seventy-four, gentle, widowed. Has planned the same trip to Saint Oda every spring since his wife died and has never booked it.', { look: 'Beige raincoat, flat cap, a worn guidebook with a ribbon in it, a carefully folded map.' }),
    ] },
    arc: { title: 'Saint Oda', premise: 'Mr. Pemberton has planned a trip to Saint Oda every spring for eleven years. It was his wife\'s trip. He has never booked it.', beats: [
      B('trip_first', 'A Map of Everywhere', { shifts: 1 }, 'clockin', [
        WR('Your desk! Your name! That map is yours too: put a pin in it for everyone you send somewhere. I am on my third map.'),
        AN('Ansel. Timetables. If you ever need to know whether the 14:10 meets the 14:25 at Marlow Junction: it does. By four minutes.'),
        DT('I\'m Dotty, pet. Papers. If in doubt, ask me. If not in doubt, ask me anyway.'),
        PE('Good morning. Pemberton. I come in about Saint Oda. Each spring. Do not trouble yourself: I am only looking.'),
        pick('trip_start', o('oda', 'Tell me about Saint Oda, Mr. Pemberton.', [PE('Oh. Well. There is a harbour, and a bakery above it, and my wife circled it in this book in 1989.')], { rel: { pemberton: 2 } }),
          o('pin', 'Where did your first pin go, Wren?', [WR('Gull Isle. A honeymoon. They are still married and they still send a card.')], { rel: { wren_faraway: 2 } })),
      ], { rel: { wren_faraway: 1 }, mood: 'job_belong', text: 'trip_dotty_pet' }),
      B('trip_book', 'The Guidebook', { shifts: 3 }, 'mid', [
        n('Mr. Pemberton\'s guidebook is thirty years old. Half the hotels in it have closed. One page has a ribbon in it and a pencil circle.'),
        PE('We were going to go in the spring. Then it was the next spring. Then there were no more springs with two of us in.'),
        DT('He comes every year, pet. We make him a cup of tea and Ansel checks the trains and he goes home.'),
        AN('The trains still connect. I check them for him every April. I should like, once, for it to matter.'),
        WR('Do not push him. A trip is not a thing you can sell a person. They have to be ready to leave.'),
      ], { rel: { pemberton: 1 }, mood: 'job_tender' }),
      B('trip_route', 'Four Minutes at Marlow Junction', { shifts: 6 }, 'mid', [
        n('You work it out anyway, in a quiet hour: the ferry, two trains, the coast bus.'),
        n('The bakery above the harbour is still there. It lets one room.'),
        pick('trip_route', o('show', 'Mr. Pemberton, I priced it. Only to see. Would you like to look?', [PE('...One room. Above the bakery. She would have laughed. May I keep this paper?'), WR('Gently done. Now leave it with him.')], { rel: { pemberton: 3, wren_faraway: 1 }, flag: 'trip_showed' }),
          o('ansel', 'Ansel, does the 14:10 still meet the 14:25?', [AN('By four minutes. I have stood on that platform to be sure. It is the only journey I have ever made for work.')], { rel: { ansel_rail: 3 } })),
      ], { rel: { ansel_rail: 1 }, mood: 'job_belong', text: 'trip_ansel_four' }),
      B('trip_go', 'A Ticket for One', { promoted: 2, orShifts: 10 }, 'clockin', [
        PE('Good morning. I should like to book it. Please. Before I am sensible again.'),
        DT('Passport, pet? ... Oh, he has had it renewed. Eleven years running. Look at that. Every one unused.'),
        AN('I have written the connections on a card. Large. Marlow Junction: do not stop for a sandwich.'),
        n('You book it. One seat, window, front row. One room above a bakery. Mr. Pemberton holds the ticket in both hands.'),
        WR('Put a pin in your map. Saint Oda. That one counts double.'),
      ], { rel: { pemberton: 2, dotty_visa: 1 }, mood: 'job_proud' }),
      B('trip_door', 'A Globe in the Corner', { promoted: 3, orShifts: 22 }, 'clockin', [
        WR('Upstairs! The room over the shop! I have put a globe in it. Spin it when you are stuck. It always stops on somewhere.'),
        n('Your name on the door. On the desk, a postcard: a harbour, a bakery, a window above it with the shutters open.'),
        PE('I wrote it at her table. The bread comes up through the floor at five in the morning. I am going back in the autumn.'),
        AN('I went too. To Marlow Junction. I watched his train make the connection. Four minutes. I waved.'),
        DT('Now then, pet. When a flight\'s cancelled you shut that door and you stay on the line. That\'s all an office is for.'),
      ], { rel: { wren_faraway: 2, ansel_rail: 1 }, flag: 'trip_arc_done', mood: 'job_proud', text: 'trip_wren_door' }),
    ] },
    lines: [
      L('wren_faraway', 'Somebody is going somewhere today because of us.'), L('wren_faraway', 'When I was in Kesh, the train stopped for a wedding. Three hours. Best delay of my life.'), L('wren_faraway', 'A trip cannot be sold. They have to be ready to leave.'),
      L('wren_faraway', 'Put a pin in the map.'), L('wren_faraway', 'Wet Tuesday. They will all want sunshine by four o\'clock.', 'weather:rain'), L('wren_faraway', 'Snow! Ring the islands people. They will want to hear a warm voice.', 'weather:snow'),
      L('wren_faraway', 'Spin the globe when you are stuck.', 'level:>=3'), L('wren_faraway', 'Saint Oda counts double. I looked at your map.', 'flag:trip_arc_done'),
      L('ansel_rail', 'The 12:10 is the 12:14 this week. Engineering works.'), L('ansel_rail', 'A good route never crosses its own track.'), L('ansel_rail', 'I have never left the county. I know where everything is, though.'),
      L('ansel_rail', 'Four minutes is a connection. Three is a prayer.'), L('ansel_rail', 'The coast line runs on time in fog. Nobody knows why. I have theories.', 'weather:fog'), L('ansel_rail', 'I carry a whistle. I have never blown it. One lives in hope.'),
      L('ansel_rail', 'Your route had no mile in it twice. I checked. Twice.', 'level:>=2'), L('ansel_rail', 'I waved at his train. He did not see. It still counts.', 'flag:trip_arc_done'),
      L('dotty_visa', 'Kettle\'s on, pet.'), L('dotty_visa', 'It is always in the other coat. The passport. Always.'), L('dotty_visa', 'Islands: ID. Abroad: passport. Far abroad: visa. Say it with me.'),
      L('dotty_visa', 'I stamped forty school trips this morning, pet. My wrist has gone.'), L('dotty_visa', 'Never book the last ferry. Book the one before.'), L('dotty_visa', 'A door of your own, pet! Don\'t forget us down here.', 'level:>=3'),
      L('dotty_visa', 'Eleven renewals. I kept every form. Don\'t tell him.', 'flag:trip_arc_done'), L('dotty_visa', 'Sit down and tell Dotty where it hurts. Is it the visa?'),
      L('pemberton', 'I am only looking.'), L('pemberton', 'She circled it in 1989. In pencil. She was never sure of anything in ink.'), L('pemberton', 'Is the bakery still there, do you suppose?'),
      L('pemberton', 'I have renewed my passport. One likes to be ready.'), L('pemberton', 'I shall think about it. I am a great one for thinking about it.'), L('pemberton', 'The bread comes up through the floor at five in the morning.', 'flag:trip_arc_done'),
      L('pemberton', 'I am going back in the autumn. I shall want the same window.', 'flag:trip_arc_done'),
    ],
    texts: {
      trip_dotty_pet: { from: 'dotty_visa', after: 3, text: 'Dotty here, pet. First day and nobody sent to the wrong quay. Wren has put a pin in HER map for you. She only does that for keepers.' },
      trip_ansel_four: { from: 'ansel_rail', after: 6, text: 'Ansel. I rechecked Marlow Junction for Mr. P. Four minutes, platform 2 to platform 3, eleven steps. I have counted the steps. In case.' },
      trip_wren_door: { from: 'wren_faraway', after: 5, text: 'Wren! The globe stopped on Saint Oda when I tried it. I swear. Your door is for the bad days: shut it and stay on the line.' },
      trip_coda: { from: 'wren_faraway', on: 'promoted:4', text: 'Senior Planner. Your map has more pins than mine had at your age. Now take two weeks and GO somewhere. That is an order. - Wren' },
    },
  }),
};
