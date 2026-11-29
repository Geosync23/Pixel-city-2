// POSTAL CLERK — General Post Office, the Sorting Room (room `post_sort`). One self-contained NEW JOB file (docs/wip/new_jobs_howto.md): the job row, where its
// stations are, the cast, the ambient lines, the boss texts and a short arc. The shift itself (phases, station games) is src/sim/jobgames/postal_clerk.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'postal_clerk', [FW, PE, BE, MA] = who('fairweather', 'petra', 'benno', 'mabel');
export const JOB = {
  row: { id: ID, name: 'Postal Clerk', venue: 'post_main', room: 'post_sort', boss: 'fairweather', listedOn: 'phone',
    blurb: 'General Post Office, the sorting room. Weigh it, price it, pigeonhole it. Every letter is somebody waiting.',
    hoursNote: 'Monday to Friday, eight in the morning till three.',
    requires: {}, shifts: { days: [0, 1, 2, 3, 4], start: 8, end: 15 },
    levels: L4(['Counter Assistant', 14, {}], ['Postal Clerk', 16, { logic: 2 }], ['Senior Clerk', 20, { logic: 3, charisma: 2 }], ['Deputy Postmaster', 26, { logic: 5, charisma: 4 }]),
    trains: { primary: 'logic', secondary: 'charisma', xpPerHour: { logic: 11, charisma: 6 } },
    uniform: 'postal', workDrain: { energy: -1.5, fun: -1, social: 3, hygiene: -0.5 }, tips: null,
    perk: 'Stamps at cost, and first sight of every postcard that comes through town (you do not read them. You glance).',
    workLoop: { summary: 'Weigh, price, sort, and send it on its way.', stations: ['post_scale', 'post_pigeon', 'post_counter', 'post_dead', 'post_bins', 'post_dock'], targetTasksPerHour: 3,
      tasks: [
        T('weigh_parcel', 'Weigh and Price a Parcel', 'post_scale', 4, 'work', 1, 'On the scale, against the rate card.'),
        T('sort_mail', 'Sort to the Pigeonholes', 'post_pigeon', 5, 'work', 1, 'By street and zone, into the wall.'),
        T('stamp_window', 'Serve the Stamp Window', 'post_counter', 3, 'talk', 0.75, 'The right stamps, the right change.'),
        T('dead_letters', 'Redirect the Undeliverable', 'post_dead', 4, 'read', 1, 'A bad address is a puzzle, not a refusal.', { unlockLevel: 2 }),
        T('bag_mail', 'Bag the Outgoing Mail', 'post_bins', 3, 'carry', 0.5, 'Tie the sack, tag the sack.'),
        T('load_van', 'Load the Noon Van', 'post_dock', 4, 'carry', 0.5, 'Sacks to the dock before the van goes.'),
      ],
      flow: 'Morning sort, the counter, the noon van, the afternoon redirects.', special: 'The week of last posting day: cards by the sackful.' },
    texts: { offer: 'Fairweather, General Post Office. The position is yours. First shift on your day, eight sharp. We do not say "snail". We say "considered".',
      firstDay: 'First morning. Petra will show you the wall. Learn the streets by their pigeonholes and you will never be lost in this town.',
      goodShift: 'Not one letter in the wrong hole and the noon van left at noon. I have nothing to add, which is my highest praise.',
      promotion: ['{level}. You may now be trusted with the dead letters. They are not dead. They are resting.', '{level}. Your own window, and the key to the stamp drawer. Guard the commemoratives.', '{level}. When I am at lunch, you are the Post Office. Stand up straight.'],
      warning: 'The wall ran a hand short today. The mail does not sort itself, whatever Benno believes. Is something the matter?',
      lastWarning: 'Twice now. The Post Office has delivered through floods. It expects its clerks to manage a Tuesday.',
      letGo: 'I must give your window to another. Return the date stamp. You may keep the pencil.' } },
  stations: { post_scale: [/postoffice\.conveyor/], post_pigeon: [/postoffice\.pigeon/], post_counter: [/postoffice\.trolley/], post_dead: [/postoffice\.sacks/, 14, 2] /* the dead-letter cabinet itself stands out in the visitors' gallery */, post_bins: ['post_bin'], post_dock: [/postoffice\.dock/] },
  story: bundle(ID, {
    cast: { boss: 'fairweather', place: 'post_sort', people: [
      P('fairweather', 'Postmaster Ambrose Fairweather', 'Postmaster Fairweather', 'Postmaster, General Post Office', 'Sixties, formal, dry. Speaks of the mail as a relay race that began before he was born.', { look: 'Tall, thin, gray waistcoat, sleeve garters, half-moon glasses, a brass date stamp in the pocket.' }),
      P('petra', 'Petra Voss', 'Petra', 'Sorter, twenty-two years on the wall', 'Fifties, quick hands, quicker tongue. Can tell a street from the handwriting.', { look: 'Short gray hair, blue work apron, rubber thimbles on two fingers, reading glasses pushed up.' }),
      P('benno', 'Benno Achterberg', 'Benno', 'Trainee postman', 'Nineteen, cheerful, always nearly late. Knows every dog on route four by name.', { look: 'Lanky, red postal jacket a size too big, cap on backwards, a mail bag worn across the chest.' }),
      P('mabel', 'Mabel Thackeray', 'Mrs. Thackeray', 'Posts one letter a day', 'Seventies, bright, exact. Writes to her sister in Port Ansel every single day and has since 1987.', { look: 'Small, lilac coat, a hat with a pin, white gloves, one envelope held in both hands.' }),
    ] },
    arc: { title: 'Every Day Since 1987', premise: 'One letter a day to a sister in Port Ansel, and the day one comes back.', beats: [
      B('wall', 'The Wall', { shifts: 1 }, 'clockin', [
        FW('Good morning. This is the wall. Four hundred pigeonholes. Each one is a street, and each street is people.'),
        PE('Petra. Do not look at the names. Look at the street. Names move house. Streets stay put.'),
        BE('I am Benno! Route four. If a bag is light it is because I forgot something. Tell me before the van does.'),
        FW('A letter is somebody waiting. We do not keep people waiting. That is the whole job.'),
        pick('postal_start', o('streets', 'Streets, not names. Understood.', [PE('Good. You will last. Benno took a month.')], { rel: { petra: 2 } }), o('people', 'Somebody waiting. I will remember that.', [FW('See that you do. It is the part that the scale cannot weigh.')], { rel: { fairweather: 2 } })),
      ], { rel: { fairweather: 1 }, mood: 'job_belong', text: 'postal_petra_wall' }),
      B('returned', 'Return to Sender', { shifts: 5 }, 'mid', [
        n('A lilac envelope comes down the conveyor the wrong way. RETURN TO SENDER, in a hand you do not know.'),
        PE('That is one of Mabel\'s. To the sister. Twenty years they have gone out and not one has come back.'),
        MA('Good morning. One for Port Ansel, please. Is something the matter? You are both looking at me.'),
        pick('postal_mabel', o('tell', 'This one came back, Mrs. Thackeray. I am sorry.', [MA('Oh. Oh, she has moved. She said she might. She never tells me things in the right order.'), PE('Then we find the new street. That is what the wall is for.')], { rel: { mabel: 3 }, flag: 'postal_told' }),
          o('find', '(Say nothing yet. Find the forwarding address first.)', [n('Ten minutes in the redirect ledger. Port Ansel, Quay Lane, number nine. You write it on in pencil.'), MA('You have changed the address. How did you... never mind. Post it, dear.')], { rel: { mabel: 2, petra: 1 } })),
        BE('I would have just put it back in the box. This is why I am not allowed near the ledger.'),
      ], { rel: { mabel: 1 }, mood: 'job_tender', text: 'postal_benno_goose' }),
      B('reply', 'A Reply', { promoted: 2, orShifts: 14 }, 'clockin', [
        FW('Clerk. Before you start. Something came in the Port Ansel bag with your name on it. Care of this office.'),
        n('A postcard of a harbor you have never seen. The handwriting slopes the other way from Mabel\'s.'),
        MA('She wrote to you! She says thank you for finding her. She says I am a nuisance. She is quite right.'),
        PE('First postcard addressed to the wall in twenty-two years. I am pinning it up. Do not argue.'),
        BE('Does that mean I can have my dog photographs up as well? No? Fine.'),
        FW('It stays up. Regulation permits one personal item per clerk. I have just written that regulation.'),
      ], { rel: { fairweather: 2, mabel: 2 }, flag: 'postal_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('fairweather', 'A letter is somebody waiting.'), L('fairweather', 'We do not say "snail". We say "considered".'), L('fairweather', 'The noon van leaves at noon. It has done so since before the clock was electric.'),
      L('fairweather', 'Square the stamp to the corner. A crooked stamp is a shrug.'), L('fairweather', 'Rain. Double-bag the sacks. Ink runs faster than postmen.', 'weather:rain'), L('fairweather', 'I have weighed that parcel in my head. Forty grams over. Check me.'),
      L('fairweather', 'There is a commemorative out on Thursday. Lighthouses. Try to contain yourself.'), L('fairweather', 'Good. Again tomorrow, exactly like that.', 'level:>=2'),
      L('petra', 'Streets, not names. Names move house.'), L('petra', 'Lantern Row is the top left. It has always been the top left. Do not ask why.'), L('petra', 'I can smell a birthday card. Do not laugh. It is the glitter.'),
      L('petra', 'Somebody has addressed this to "the house with the blue door". That is three houses. I know which.'), L('petra', 'My thimbles have been on this wall longer than Benno has been alive.'), L('petra', 'Christmas is coming. I can feel it in my wrists.', 'season:winter'),
      L('petra', 'That handwriting is a doctor. Hillcrest, then. They all live up the hill.'),
      L('benno', 'Route four! Nine dogs, two cats, one goose. The goose is the problem.'), L('benno', 'Is the bag meant to be this heavy? That is a real question.'), L('benno', 'I was not late. The clock was early.'),
      L('benno', 'Mr. Pike on Birch Lane gave me a biscuit. For me, not the dog. I checked.'), L('benno', 'Snow! I get the sled. Nobody else wants the sled. I LOVE the sled.', 'weather:snow'), L('benno', 'I have learned the wall up to the letter M. After M it is mostly guessing.'),
      L('mabel', 'One for Port Ansel, please. The usual.'), L('mabel', 'I told her about the weather. There is always weather to tell.'), L('mabel', 'She wrote back! Number nine, Quay Lane. I shall never forget it now.', 'flag:postal_arc_done'),
    ],
    texts: {
      postal_petra_wall: { from: 'petra', after: 3, text: 'Petra, from the wall. You put Sycamore Lane in Sycamore Court today. I moved it. Nobody saw. That is what the wall is for.' },
      postal_benno_goose: { from: 'benno', after: 9, text: 'Benno!! The goose on route four let me past today. I think it is because of the new bag. Or it was asleep. Either way: PROGRESS.' },
      postal_coda: { from: 'fairweather', on: 'promoted:4', text: 'Deputy Postmaster. You hold the keys when I do not. The mail was moving before us and will be after. In between, it is yours. - A. F.' },
    },
  }),
};
