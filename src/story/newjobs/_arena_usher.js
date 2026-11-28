// ARENA USHER — the arena concourse (room `arena`). One self-contained NEW JOB file (docs/wip/new_jobs_howto.md): the job row, where its stations are, the cast,
// the ambient lines, the boss texts and a short arc. The shift itself (phases, station games) is src/sim/jobgames/arena_usher.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'arena_usher', [CV, LU, AB, DK] = who('corbin', 'lupe', 'abernathy', 'dmitri');
export const JOB = {
  row: { id: ID, name: 'Arena Usher', venue: 'arena', room: 'arena', boss: 'corbin', listedOn: 'phone',
    blurb: 'The arena needs ushers for event nights. Find the seat, hold the aisle, send nine thousand home smiling. Flat shoes.',
    hoursNote: 'Thursday to Sunday evenings, five till ten.',
    requires: {}, shifts: { days: [3, 4, 5, 6], start: 17, end: 22 },
    levels: L4(['Usher', 12, {}], ['Section Usher', 14, { charisma: 2 }], ['Aisle Captain', 18, { charisma: 3, logic: 2 }], ['House Manager', 24, { charisma: 5, logic: 4 }]),
    trains: { primary: 'charisma', secondary: 'logic', xpPerHour: { charisma: 11, logic: 6 } },
    uniform: 'usher', workDrain: { energy: -2, fun: 1, social: 5, hygiene: -1 }, tips: null,
    perk: 'You see the last five minutes of everything, from the top of an aisle, for nothing.',
    workLoop: { summary: 'Doors, seats, aisles, and then everybody out again, safely.', stations: ['us_gate', 'us_portal', 'us_box', 'us_floor', 'us_statue', 'us_board'], targetTasksPerHour: 4,
      tasks: [
        T('click_gate', 'Count the Turnstile', 'us_gate', 3, 'stand', 0.75, 'One click per person. The fire marshal reads your number.'),
        T('show_seat', 'Show Them to the Seat', 'us_portal', 3, 'talk', 1, 'Section, row, seat. In that order, on the bowl map.'),
        T('lost_child', 'Reunite a Lost Child', 'us_statue', 4, 'talk', 1.25, 'Meet at the otter statue. Find the grown-up from what the child says.'),
        T('hold_aisle', 'Hold the Aisle', 'us_portal', 3, 'stand', 1, 'Nobody walks down during play. Wait for the whistle.', { unlockLevel: 2 }),
        T('spill_round', 'Spill Round', 'us_floor', 4, 'work', 0.75, 'One trip, every spill, before the break ends.', { unlockLevel: 2 }),
        T('post_ushers', 'Post the Ushers', 'us_board', 5, 'read', 1.5, 'The right person at the right door.', { unlockLevel: 3 }),
      ],
      flow: 'Doors, the first half, the break, the second half, the final buzzer and the way out.', special: 'Sold-out nights: every seat has two people who believe it is theirs.' },
    texts: { offer: 'Corbin Vance, front of house at the arena. You are in. First event night is your day, five o\'clock, staff door. Black shoes. Flat ones.',
      firstDay: 'First night. Lupe has the clicker. You have a flashlight and a smile. Use the flashlight less than you think.',
      goodShift: 'Nine thousand in, nine thousand out, and the count matched to the person. Nobody saw you do it. That is the job.',
      promotion: ['{level}. A section of your own. Learn the regulars. They will learn you faster.', '{level}. You hold the aisle and the stairs. When you raise a hand, a whole section waits.', '{level}. The house is yours on the night. I shall be in the top row with a hot dog, watching you work.'],
      warning: 'The count was forty out and an aisle filled during play. That is how people get hurt. Is something the matter?',
      lastWarning: 'Twice. I like you. I like nine thousand people getting home more. Sort it.',
      letGo: 'I am taking you off the roster. Hand in the flashlight. Keep the shoes. They were always yours.' } },
  stations: { us_gate: ['arena_gate'], us_portal: ['arena_portal'], us_box: ['arena_box'], us_floor: [/arena\.bin/], us_statue: ['arena_statue'], us_board: ['arena_board'] },
  story: bundle(ID, {
    cast: { boss: 'corbin', place: 'arena', people: [
      P('corbin', 'Corbin Vance', 'Mr. Vance', 'Front of house manager', 'Fifties, calm, dry, unhurried. Was a stage manager. Believes a crowd is a liquid and treats it with respect.', { look: 'Tall, gray at the temples, black blazer with a gold name bar, a radio on the lapel, very flat black shoes.' }),
      P('lupe', 'Guadalupe "Lupe" Ferreira', 'Lupe', 'Turnstile, eleven seasons', 'Forties, quick, funny, competitive. Has never been more than two out on a count and remembers both.', { look: 'Short, curly dark hair, usher vest covered in old event pins, a silver hand clicker on a cord round her neck.' }),
      P('abernathy', 'Dolores Abernathy', 'Mrs. Abernathy', 'Section 104, row C, seat 7, for thirty-one years', 'Seventies, fierce, loyal, loud at referees and kind to ushers. Brings her own cushion.', { look: 'Small, team scarf, a knitted cushion under one arm, binoculars, lipstick in the team color.' }),
      P('dmitri', 'Dmitri Kask', 'Dmitri', 'New usher, started the week before you', 'Twenty, earnest, anxious. Has memorized the seating chart and still gets lost in the concourse.', { look: 'Thin, usher vest too big, flashlight held in both hands, hair that will not lie down.' }),
    ] },
    arc: { title: 'Row C, Seat 7', premise: 'Mrs. Abernathy has sat in the same seat for thirty-one years. On a sold-out night somebody else is in it, with a ticket that says so.', beats: [
      B('doors', 'Doors', { shifts: 1 }, 'clockin', [
        CV('Evening. In forty minutes there will be nine thousand people in this room. They are not a crowd. They are a liquid.'),
        LU('Lupe. I count them. One click each. Tonight you count beside me and we see who is closer. It will be me.'),
        DK('I am Dmitri. I have learned every section. I cannot find the staff toilets. Please do not tell Mr. Vance.'),
        CV('A ticket says section, row, seat. Somebody hands you one upside down. What do you do?'),
        pick('usher_start', o('walk', 'Walk them there myself.', [CV('Good. A person who is walked to a seat sits in the right one.')], { rel: { corbin: 2 } }), o('map', 'Show them on the bowl map, then point.', [LU('Fine, on a quiet night. On a full one you walk. You will learn the difference by your feet.')], { rel: { lupe: 2 } })),
      ], { rel: { corbin: 1 }, mood: 'job_belong', text: 'usher_lupe_count' }),
      B('seat', 'Somebody Is in Her Seat', { shifts: 5 }, 'mid', [
        n('Sold out. In section 104, row C, seat 7, sits a man with a tray of nachos. Above him stands Mrs. Abernathy, with her cushion.'),
        AB('Young person. I have sat there since before that gentleman was born. I should like you to explain it to him.'),
        DK('His ticket says 104, C, 7. So does hers. The box office printed it twice. What do we DO?'),
        pick('usher_seat', o('ask', '"Sir, would you take two seats on the aisle, with my thanks and a drink voucher?"', [n('He looks at the cushion. He looks at Mrs. Abernathy. He takes the vouchers.'), AB('Diplomacy. Hm. We could have used you against the Gullwings in ninety-four.')], { rel: { abernathy: 3 }, flag: 'usher_diplomat' }),
          o('radio', '(Radio Mr. Vance. This is above a flashlight.)', [CV('On my way. You did right to call. Never argue a ticket. Fix the seat.'), AB('He has found me a box. A BOX. I do not want a box. ...It has a very good view.')], { rel: { corbin: 2, abernathy: 1 } })),
        LU('Count is nine thousand and two, by the way. The two are Mrs. Abernathy. She counts double.'),
      ], { rel: { abernathy: 1 }, mood: 'job_tender', text: 'usher_dmitri_map' }),
      B('buzzer', 'The Final Buzzer', { promoted: 2, orShifts: 12 }, 'clockin', [
        CV('Tonight goes to the last second, and then nine thousand people will stand up at once. You have the north stairs.'),
        n('The buzzer goes. The noise is a wall. And then the wall starts walking toward you.'),
        DK('Stair two is backing up! What do I... you are sending them to four. Oh. Oh, that is clever.'),
        n('Twelve minutes later the bowl is empty except for cups, and one small figure in row C, folding a cushion.'),
        AB('You got them out like water down a sink. I have seen thirty-one years of ushers. You may walk me to the door.'),
        LU('Out count matches the in count. To the person. Do not look so pleased. I taught you that.'),
      ], { rel: { corbin: 2, lupe: 2 }, flag: 'usher_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('corbin', 'A crowd is a liquid. Do not fight it. Give it somewhere to go.'), L('corbin', 'Use the flashlight less than you think.'), L('corbin', 'Never argue a ticket. Fix the seat.'), L('corbin', 'Nobody down the aisle during play. Hand up, smile on, wait for the whistle.'),
      L('corbin', 'Rain. They will all arrive at once, wet, and in the last ten minutes. Open gate two early.', 'weather:rain'), L('corbin', 'I was a stage manager. This is the same job. The cast is larger and has had beer.'),
      L('corbin', 'You read the stairs before I did tonight. I noticed. I am pretending that I did not.', 'level:>=2'),
      L('lupe', 'One click per person. A baby is a person. A foam finger is not.'), L('lupe', 'I was two out in 2019. A school group. They moved. I still think about it.'), L('lupe', 'Eight thousand, nine hundred and... do not talk to me.'),
      L('lupe', 'Snow night. Half the crowd, twice the coats. The coats do not count either.', 'weather:snow'), L('lupe', 'You matched my count. Once. Do not get used to it.', 'flag:usher_arc_done'),
      L('abernathy', 'Row C, seat 7. I can find it in the dark. I have.'), L('abernathy', 'That referee needs your flashlight more than you do.'), L('abernathy', 'I brought a second cushion. For you. You stand too much.', 'flag:usher_diplomat'),
      L('abernathy', 'Thirty-one years. I have outlasted four coaches and one roof.'),
      L('dmitri', 'Section 108 is next to 101. It goes in a CIRCLE. It took me a week.'), L('dmitri', 'A child asked me where the otter lives. I said "in our hearts". Was that wrong?'), L('dmitri', 'I found the staff toilets! They were behind the door that says STAFF.'),
      L('dmitri', 'Fog outside. In here nobody knows. I like that about in here.', 'weather:fog'), L('dmitri', 'I only got lost once tonight. In the car park. That does not count.'),
    ],
    texts: {
      usher_lupe_count: { from: 'lupe', after: 3, text: 'Lupe. Final count tonight: me 8,412, you 8,409. Three out on your first night is not bad. I was six out on mine. Tell nobody.' },
      usher_dmitri_map: { from: 'dmitri', after: 8, text: 'Dmitri here. I drew a map of the concourse on my arm so I stop getting lost. It worked until I washed my hands. I am making a paper one.' },
      usher_coda: { from: 'corbin', on: 'promoted:4', text: 'House Manager. On your nights the building is yours. Give the liquid somewhere to go, and go home last. Top row, hot dog, proud. - C. Vance' },
    },
  }),
};
