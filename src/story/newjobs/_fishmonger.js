// FISHMONGER — Bay Fish Hall (room `fishmarket`), the Brannock & Daughter stall. One self-contained NEW JOB file (docs/wip/new_jobs_howto.md): the job row, where its
// stations are, the cast, the ambient lines, the boss texts and a short arc. The shift itself (phases, station games) is src/sim/jobgames/fishmonger.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'fishmonger', [NB, IO, OS, CF] = who('brannock', 'ione', 'oskar', 'cuthbert');
export const JOB = {
  row: { id: ID, name: 'Fishmonger', venue: 'fishmarket', room: 'fishmarket', boss: 'brannock', listedOn: 'phone',
    blurb: 'Bay Fish Hall, Brannock & Daughter. Ice before light, a slab laid out like a shop window, and a voice that carries. Cold hands, warm heart.',
    hoursNote: 'Tuesday to Saturday, five in the morning till noon.',
    requires: {}, shifts: { days: [1, 2, 3, 4, 5], start: 5, end: 12 },
    levels: L4(['Ice Hand', 13, {}], ['Counter Hand', 16, { cooking: 2 }], ['Fishmonger', 20, { cooking: 4, charisma: 2 }], ['Stall Buyer', 27, { cooking: 5, charisma: 4 }]),
    trains: { primary: 'cooking', secondary: 'charisma', xpPerHour: { cooking: 11, charisma: 7 } },
    uniform: 'fishmonger', workDrain: { energy: -2, fun: 0, social: 4, hygiene: -3 }, tips: { perShift: [3, 9] },
    perk: 'Whatever is left on the slab at noon goes home with you, wrapped; and you never again pay full price for a crab.',
    workLoop: { summary: 'Ice, lay out, call, weigh, wrap. Sell it while it still remembers the sea.', stations: ['fm_slab', 'fm_ice', 'fm_scale', 'fm_bench', 'fm_board', 'fm_auction'], targetTasksPerHour: 3,
      tasks: [
        T('lay_slab', 'Lay Out the Slab', 'fm_slab', 5, 'work', 1, 'By species, freshest forward, on clean ice.'),
        T('fetch_ice', 'Shovel the Ice', 'fm_ice', 3, 'carry', 0.5, 'A slab is only as good as what is under it.'),
        T('weigh_wrap', 'Weigh and Wrap', 'fm_scale', 3, 'work', 1, 'To the gram, with the thumb off the scale.'),
        T('fillet_fish', 'Fillet to Order', 'fm_bench', 5, 'work', 1.25, 'Behind the gill, along the bone, lift.', { unlockLevel: 2 }),
        T('call_catch', 'Call the Catch', 'fm_board', 2, 'wave', 0.75, 'What came in, what it costs, loud enough for the back.'),
        T('bid_lot', 'Bid at the Auction', 'fm_auction', 5, 'talk', 1.5, 'Read the lot card against the board. Stop the clock at the right price.', { unlockLevel: 3 }),
      ],
      flow: 'Ice and the slab before the doors, the counter all morning, the Friday queue, wash down at noon.', special: 'Fridays: the whole town wants fish at once.' },
    texts: { offer: 'Nell Brannock, the Fish Hall. You are on. First morning is your day, five sharp. Wear two pairs of socks. I am not joking about the socks.',
      firstDay: 'First morning. Oskar shows you the ice. Ione shows you the slab. I show you nothing: I shout, and you work it out.',
      goodShift: 'Slab sold through and nobody waited. You called the catch like you had lungs. Good. Same again.',
      promotion: ['{level}. You get a knife of your own. Ione chose it. Do not lend it to Oskar.', '{level}. The slab is yours to lay. I will only move one fish, out of habit.', '{level}. You bid for the stall now. My name is on the board. Spend it like it is yours.'],
      warning: 'The ice ran thin by nine and I had to say sorry to a turbot. Is something the matter?',
      lastWarning: 'Twice. Fish does not wait and nor do I. Sort it out, because I would rather not find someone else.',
      letGo: 'I am giving your apron to somebody else. Keep the socks. You earned the socks.' } },
  stations: { fm_slab: ['fish_stall', 19, 3], fm_ice: ['fish_ice'], fm_scale: ['fish_scale'], fm_bench: ['fish_fillet'], fm_board: ['fish_board'], fm_auction: ['fish_block'] },
  story: bundle(ID, {
    cast: { boss: 'brannock', place: 'fishmarket', people: [
      P('brannock', 'Nell Brannock', 'Nell', 'Fishmonger, Brannock & Daughter', 'Fifties, loud, fair, funny. Sells fish the way other people conduct orchestras. Has never once weighed a thumb.', { look: 'Broad, red-cheeked, white rubber apron, striped sleeves rolled up, a pencil behind the ear, yellow boots.' }),
      P('ione', 'Ione Brannock', 'Ione', 'The daughter on the sign', 'Twenty-four, exact, dry. Studies the sea at night school and lays a slab like a museum case.', { look: 'Tall, dark braid under a wool cap, navy apron, clipboard under one arm, blue rubber gloves.' }),
      P('oskar', 'Oskar Lund', 'Oskar', 'Ice boy', 'Seventeen, cheerful, strong, always damp. Believes every fish has a name and is usually wrong about it.', { look: 'Stocky, fair hair plastered flat, orange oilskin bib, an ice shovel as tall as he is.' }),
      P('cuthbert', 'Cuthbert Fry', 'Mr. Fry', 'One kipper, every Friday, since the old hall', 'Eighties, tiny, immaculate. Buys one kipper and inspects forty.', { look: 'Very small, tweed coat, flat cap, string bag, round glasses he polishes before he looks at a fish.' }),
    ] },
    arc: { title: 'Brannock & Daughter', premise: 'The sign says "& Daughter". Nell has never once let the daughter lay the slab her own way. One Friday she has to.', beats: [
      B('socks', 'Two Pairs of Socks', { shifts: 1 }, 'clockin', [
        NB('You are the new one. Good. That is ice, that is the slab, that is the scale. Thumb OFF the scale.'),
        OS('I am Oskar. I do the ice. This cod is called Gerald. Do not tell Nell that I name them.'),
        IO('Ione. Species in columns, freshest forward. Mother lays it by feel. I lay it by rule. Mine sells out first.'),
        NB('It sells out first because I am shouting about it. Now. What do you say to a customer?'),
        pick('fish_start', o('fresh', '"Landed this morning. Look at the eye."', [NB('The eye! Yes! A fish cannot lie with its eye. You will do.')], { rel: { brannock: 2 } }), o('ask', '"What are you cooking tonight?"', [IO('That is the right question. Then you sell them the right fish, not the dear one.')], { rel: { ione: 2 } })),
      ], { rel: { brannock: 1 }, mood: 'job_belong', text: 'fish_oskar_gerald' }),
      B('kipper', 'One Kipper', { shifts: 5 }, 'mid', [
        n('Friday. The queue is out past the stamp board. At the front, very small, is Mr. Fry, polishing his glasses.'),
        CF('One kipper, please. Not that one. Nor that. The one behind. No. I shall know it when I see it.'),
        OS('He does this every Friday. Forty kippers. Nell says he is the best customer we have. He spends two dollars.'),
        pick('fish_fry', o('wait', '(Let him look. Serve around him.)', [CF('This one. Thank you for not hurrying me. Everybody hurries me now.'), NB('See that? He will be back for thirty more years out of spite.')], { rel: { cuthbert: 3 }, flag: 'fish_patient' }),
          o('choose', '"This one, Mr. Fry. Clear eye, firm. I would take it home myself."', [CF('Hm. ...Yes. Very well. You have an eye. The last boy had no eye.'), IO('He has never once let anyone choose for him. Write the date down.')], { rel: { cuthbert: 2, ione: 1 } })),
        NB('Queue is moving again. Voices up! Mackerel, landed at four, cheaper than standing still!'),
      ], { rel: { brannock: 1 }, mood: 'job_tender', text: 'fish_ione_slab' }),
      B('daughter', 'And Daughter', { promoted: 2, orShifts: 13 }, 'clockin', [
        IO('Mother has lost her voice. Completely. On a Friday. She is writing notes on fish paper.'),
        n('Nell holds up a sheet of greaseproof. It says: I AM FINE. LAY IT MY WAY.'),
        IO('No. Today it is laid my way. Columns. Freshest forward. And YOU are calling the catch.'),
        n('The slab sells through by ten. Nell watches from an upturned crate, arms folded, saying nothing, loudly.'),
        NB('(a whisper like a kettle) ...Fine. It is a good slab. Do not look at me like that, either of you.'),
        OS('She wrote "& DAUGHTER" bigger on the price board. In chalk. I saw her do it.'),
      ], { rel: { brannock: 2, ione: 2 }, flag: 'fish_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('brannock', 'Thumb OFF the scale.'), L('brannock', 'Look at the eye. A fish cannot lie with its eye.'), L('brannock', 'Voices up! They cannot buy what they cannot hear!'), L('brannock', 'Wrap it tight. Nobody wants to carry a smell to work.'),
      L('brannock', 'Rain keeps the boats in and the prices up. Smile anyway.', 'weather:rain'), L('brannock', 'If it bends, it is yesterday. If it stands, it is today.'), L('brannock', 'Friday. Breathe in. You will not get another chance till noon.'),
      L('brannock', 'You weigh like Ione now. I mean that as a compliment. Mostly.', 'level:>=2'),
      L('ione', 'Species in columns. Freshest forward. It is not difficult.'), L('ione', 'That is a pollock. Mother calls everything white "cod". Do not learn from her.'), L('ione', 'More ice. No. More than that. There.'),
      L('ione', 'I counted the scales on a mackerel once. For school. Do not ask how many.'), L('ione', 'Fog. The auction will run late and everybody will pretend not to mind.', 'weather:fog'), L('ione', 'The sign is bigger now. I have decided not to mention it to her.', 'flag:fish_arc_done'),
      L('oskar', 'This one is called Gerald. That one is also Gerald. It is a family.'), L('oskar', 'My hands stopped feeling cold in March. I do not think that is a good sign.'), L('oskar', 'I can carry four crates. Three, with dignity.'),
      L('oskar', 'Snow on the quay! The ice machine is having a rest. First time I have ever envied it.', 'weather:snow'), L('oskar', 'Nell says I shovel like a poet. I think that was an insult.'),
      L('cuthbert', 'One kipper. I shall know it when I see it.'), L('cuthbert', 'In the old hall, the kippers were larger. Everything was larger. I was larger.'), L('cuthbert', 'You let me look. Thank you. Nobody lets one look any more.', 'flag:fish_patient'),
    ],
    texts: {
      fish_oskar_gerald: { from: 'oskar', after: 4, text: 'Oskar here. Nell found out about Gerald. She says the next cod is called "four dollars a pound" and nothing else. I am calling it Gerald quietly.' },
      fish_ione_slab: { from: 'ione', after: 8, text: 'Ione. I drew you the slab plan. Columns by species, fresh at the front. Keep it in your apron. Do not let Mother see it. She will "improve" it.' },
      fish_coda: { from: 'brannock', on: 'promoted:4', text: 'Stall Buyer. You bid in my name now. Read the card, watch the clock, stop when your gut says. It is a good name. Do not overpay for it. - Nell' },
    },
  }),
};
