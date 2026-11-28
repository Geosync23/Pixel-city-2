// CONSERVATORY GARDENER — the Botanical Conservatory glasshouses (room `conservatory`; not the flower room, that is the florist's). One self-contained NEW JOB file
// (docs/wip/new_jobs_howto.md): the job row, stations, cast, ambient lines, boss texts and a short arc. The shift itself is src/sim/jobgames/conservatory_gardener.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'conservatory_gardener', [OM, BR, QU, WE] = who('ottoline', 'bram', 'quince', 'wendell');
export const JOB = {
  row: { id: ID, name: 'Glasshouse Gardener', venue: 'conservatory', room: 'conservatory', boss: 'ottoline', listedOn: 'computer',
    blurb: 'The Conservatory wants hands for the glasshouses. Desert, tropics, orchids. Patience essential. The plants set the pace.',
    hoursNote: 'Sunday to Thursday, one in the afternoon till eight.',
    requires: { gardening: 1 }, shifts: { days: [6, 0, 1, 2, 3], start: 13, end: 20 },
    levels: L4(['Water Hand', 13, { gardening: 1 }], ['Glasshouse Gardener', 16, { gardening: 3 }], ['Propagator', 20, { gardening: 5, logic: 2 }], ['Keeper of the Glass', 26, { gardening: 7, logic: 4 }]),
    trains: { primary: 'gardening', secondary: 'logic', xpPerHour: { gardening: 14, logic: 5 } },
    uniform: 'gardener', workDrain: { energy: -1.5, fun: 1, social: 1, hygiene: -2 }, tips: null,
    perk: 'A cutting of anything that needs pruning anyway; and the glasshouses to yourself for the last hour, when the light goes gold.',
    workLoop: { summary: 'Every house wants something different. Learn what, and give it exactly that.', stations: ['gl_valves', 'gl_tropics', 'gl_desert', 'gl_orchid', 'gl_potting', 'gl_bed'], targetTasksPerHour: 3,
      tasks: [
        T('set_water', 'Set the Water', 'gl_valves', 4, 'work', 1, 'Each house has its own thirst. The desert has almost none.'),
        T('prune', 'Prune to the Bud', 'gl_tropics', 5, 'work', 1, 'Just above a bud that faces out. Dead wood to the base.'),
        T('mist_clock', 'Set the Misting Clock', 'gl_orchid', 3, 'work', 0.75, 'Orchids by the hour. Never the cacti.'),
        T('repot', 'Repot by the Root', 'gl_potting', 5, 'work', 1, 'One size up from the root ball. Not the biggest pot. One size up.', { unlockLevel: 2 }),
        T('pest_patrol', 'Pest Patrol', 'gl_desert', 4, 'read', 1, 'With the hand lens. Ladybirds are staff.', { unlockLevel: 2 }),
        T('plan_bed', 'Plan the Seasonal Bed', 'gl_bed', 6, 'read', 1.5, 'Tall at the back. Nothing beside its twin.', { unlockLevel: 3 }),
      ],
      flow: 'Water and pruning while the visitors are in, the misting clock, the potting bench, then the quiet hour.', special: 'One evening a year the night-blooming cereus opens, and is gone by morning.' },
    texts: { offer: 'Ottoline Marsh, the Conservatory. You may start. First shift on your day, one o\'clock. Clean nails are not required. Dirty ones are assumed.',
      firstDay: 'First afternoon. Bram will show you the valves. Do not water the desert house. Everyone waters the desert house, once.',
      goodShift: 'Every house had what it wanted and none had more. The orchids did not sulk. That is a good day, as days go.',
      promotion: ['{level}. Secateurs of your own. Oil them weekly. I shall check.', '{level}. The potting bench is yours, and the keys to the seed cabinet.', '{level}. The glass is yours to keep. I shall be in the fern house, pretending to be retired.'],
      warning: 'The tropics wilted by four. Plants do not complain. They merely stop. Is something the matter?',
      lastWarning: 'Twice now. I can forgive a dead fern. I cannot forgive a second one.',
      letGo: 'I am handing your trowel to somebody else. I am sorry. The plants cannot wait for you to be ready.' } },
  stations: { gl_valves: ['mist', 17, 6], gl_tropics: [/cons\.banana/, 15, 5], gl_desert: [/cons\.cactus/, 30, 3], gl_orchid: ['cons_orchid'], gl_potting: [/cons\.barrow/], gl_bed: [/cons\.bed/, 17, 10] },
  story: bundle(ID, {
    cast: { boss: 'ottoline', place: 'conservatory', people: [
      P('ottoline', 'Ottoline Marsh', 'Miss Marsh', 'Keeper of the Glass, forty years', 'Seventy, spare, exact, kind in a way that takes a month to notice. Speaks to people as if they were seedlings: firmly, and at their level.', { look: 'Thin, upright, silver bun, green canvas apron with many pockets, gardening gloves tucked in the belt, wire spectacles.' }),
      P('bram', 'Bram Okonkwo', 'Bram', 'Apprentice, second year', 'Nineteen, eager, clumsy, devoted. Has named every cactus and apologizes to them when he waters next door.', { look: 'Tall, round glasses, a green beanie, muddy knees, a watering can he never puts down.' }),
      P('quince', 'Henrietta Quince', 'Mrs. Quince', 'Draws the night bloomer every year', 'Sixties, brisk, funny. Botanical illustrator. Has sat up with the cereus for twenty-six summers and missed it twice.', { look: 'Small, paint-stained smock, a folding stool under one arm, pencils in her gray hair, a thermos.' }),
      P('wendell', 'Wendell', 'Wendell', 'Conservatory docent', 'Gentle, exact, stops at every glasshouse. Guards the flower show like a lifeguard.', { existing: 'sim/conservatory.js' }),
    ] },
    arc: { title: 'One Evening a Year', premise: 'The night-blooming cereus opens for one evening and is finished by dawn. Miss Marsh has never missed it. This year she might.', beats: [
      B('valves', 'Do Not Water the Desert', { shifts: 1 }, 'clockin', [
        OM('Good afternoon. Four houses. Each believes it is the only one. You will let each of them go on believing it.'),
        BR('I am Bram. That is Geoffrey. He is a barrel cactus. I watered him in my first week. He forgave me by spring.'),
        WE('And I am Wendell. I take the tours round. If you prune while I am talking, prune quietly.'),
        OM('The valves are by the mister. Open what is thirsty. Close what is not. What do you do first?'),
        pick('glass_start', o('look', 'Look at the soil before I touch a valve.', [OM('Yes. The plant tells you. The timetable is only a rumor.')], { rel: { ottoline: 2 } }), o('ask', 'Ask Bram which one is Geoffrey, so I never water him.', [BR('The round one! With the face! It is not a face. It is where a spine fell off.')], { rel: { bram: 2 } })),
      ], { rel: { ottoline: 1 }, mood: 'job_belong', text: 'glass_bram_geoffrey' }),
      B('bud', 'A Bud on the Cereus', { shifts: 5 }, 'mid', [
        n('On the ugliest plant in the desert house, a gray snake of a thing on a trellis, there is one fat bud.'),
        QU('There it is! Henrietta Quince. I draw it every year. It will open one evening this month, and close forever by breakfast.'),
        OM('It opens after dark, and only if it is left in peace. No lamps. No flashes. I have sat with it for forty years.'),
        BR('Miss Marsh has a hospital appointment on Thursday evening. She has not told you. I am telling you.'),
        pick('glass_bud', o('watch', '"I can sit up with it. Tell me what it needs."', [OM('...It needs nothing. That is the difficulty. It needs someone to do nothing, correctly.')], { rel: { ottoline: 3 }, flag: 'glass_vigil' }),
          o('draw', '"Mrs. Quince, could you draw it for her, if she misses it?"', [QU('I draw it for myself, dear. But I have twenty-six of them. She may have her pick.')], { rel: { quince: 2, ottoline: 1 } })),
      ], { rel: { quince: 1 }, mood: 'job_tender', text: 'glass_quince_stool' }),
      B('bloom', 'The Evening', { promoted: 2, orShifts: 13 }, 'clockin', [
        BR('It is tonight. It is definitely tonight. The bud has turned up, like a chin.'),
        n('Thursday. Miss Marsh is at the hospital. The lamps are off. Twelve visitors stand in the dark, whispering.'),
        WE('I have asked every one of them to put their telephones away. I asked nicely. Then I asked like a lifeguard.'),
        n('At nine the bud lets go, all at once, white and the size of a dinner plate, and the whole house smells of vanilla.'),
        QU('Twenty-seven. Do not talk to me. I am drawing.'),
        OM('(by telephone, very quietly) Is it open? Hold the receiver near it. ...Yes. I can smell it. Do not be absurd. Of course I can.'),
      ], { rel: { ottoline: 3, bram: 1 }, flag: 'glass_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('ottoline', 'The plant tells you. The timetable is only a rumor.'), L('ottoline', 'Just above the bud. One that faces out. A plant should grow away from its own middle.'), L('ottoline', 'One size up. Not the biggest pot. A root in too much soil sits in a cold bath.'),
      L('ottoline', 'Ladybirds are staff. Do not disturb the staff.'), L('ottoline', 'Rain on the glass. Close the roof vents by a hand. The tropics dislike real weather.', 'weather:rain'), L('ottoline', 'Never the cacti. Say it back to me.'),
      L('ottoline', 'You do nothing very well. I mean that. It is the hardest part of gardening.', 'level:>=2'), L('ottoline', 'I smelled it down a telephone. Twenty miles. Do not let anyone tell you that was the vanilla in my tea.', 'flag:glass_arc_done'),
      L('bram', 'That one is Geoffrey. Next to him is Small Geoffrey.'), L('bram', 'I said sorry to the fern. It did not help the fern, but I felt better.'), L('bram', 'Miss Marsh can hear a dry pot. She taps it. I tap it and it just sounds like a pot.'),
      L('bram', 'Snow on the roof and thirty degrees in here. I love this job. I am never leaving this room.', 'weather:snow'), L('bram', 'I repotted one a size up. ONE size. I measured. Twice.'), L('bram', 'I found greenfly. I named them. Then Miss Marsh made me deal with them. It was hard.'),
      L('quince', 'It is the ugliest plant in the building, and one night a year it is the best thing in Maple Bay.'), L('quince', 'I missed it in 1998. Flat tire. I still do not speak to that car.'), L('quince', 'Do not stand in my light, dear. There is not much of it and I have paid for the stool.'),
      L('quince', 'Twenty-seven drawings. The same flower. Not one of them is the same.', 'flag:glass_arc_done'),
      L('wendell', 'The tour stops at every house. That is not slow. That is thorough.'), L('wendell', 'A gentleman asked if the cacti were real. I invited him to find out.'), L('wendell', 'Fog outside. In here it is always the same Tuesday in a warm country.', 'weather:fog'),
    ],
    texts: {
      glass_bram_geoffrey: { from: 'bram', after: 4, text: 'Bram! Somebody watered Geoffrey. It was not you. It was a VISITOR with a WATER BOTTLE. I have made a sign. The sign has a face on it.' },
      glass_quince_stool: { from: 'quince', after: 8, text: 'H. Quince here. If the bud turns upward like a chin, it is that night. Telephone me. Any hour. I keep the stool by the door from June.' },
      glass_coda: { from: 'ottoline', on: 'promoted:4', text: 'Keeper of the Glass. Forty years I held those keys. They are lighter than they look. Let each house believe it is the only one. - O. Marsh' },
    },
  }),
};
