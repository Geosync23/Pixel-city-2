// LIFEGUARD — the Maple Bay Natatorium, the Competition Pool (room `natatorium:pool`). One self-contained NEW JOB file (docs/wip/new_jobs_howto.md).
// The shift itself (phases, station games) is src/sim/jobgames/lifeguard.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'lifeguard', [RE, ZE, UN] = who('renata', 'zeke', 'una');
export const JOB = {
  row: { id: ID, name: 'Lifeguard', venue: 'natatorium', room: 'natatorium:pool', boss: 'renata', listedOn: 'phone',
    blurb: 'The Natatorium needs eyes on the water. Mostly you watch. Sometimes you blow a whistle. Very rarely, you get wet.',
    hoursNote: 'Tuesday to Thursday and the weekend, ten till five.',
    requires: { fitness: 3 }, shifts: { days: [1, 2, 3, 5, 6], start: 10, end: 17 },
    levels: L4(['Pool Attendant', 14, { fitness: 3 }], ['Lifeguard', 17, { fitness: 4 }], ['Senior Lifeguard', 21, { fitness: 6, charisma: 2 }], ['Head Guard', 27, { fitness: 7, charisma: 4 }]),
    trains: { primary: 'fitness', secondary: 'charisma', xpPerHour: { fitness: 11, charisma: 6 } },
    uniform: 'lifeguard', workDrain: { energy: -1.5, fun: 0, social: 3, hygiene: 1, fitnessPerHour: 0.4 }, tips: null,
    perk: 'Free swims before opening, and the high chair: the best seat in the building.',
    workLoop: { summary: 'Watch the water, keep the rules, keep it clean.', stations: ['guard_chair', 'pool_edge', 'test_kit', 'lane_ropes', 'wet_floor', 'guard_bench'], targetTasksPerHour: 3,
      tasks: [
        T('scan_pool', 'Scan the Pool', 'guard_chair', 5, 'stand', 1, 'Count heads. Find the one that is not having fun.'),
        T('whistle', 'Whistle a Rule', 'pool_edge', 2, 'wave', 0.75, 'No running. No bombing. No, not even a small one.'),
        T('water_test', 'Test the Water', 'test_kit', 4, 'work', 1, 'Drops in the vial, vial to the chart.'),
        T('lane_ropes', 'Set the Lane Ropes', 'lane_ropes', 5, 'carry', 1, 'Ropes in for lane swim, out for family hour.', { unlockLevel: 2 }),
        T('mop_deck', 'Squeegee the Deck', 'wet_floor', 3, 'work', 0.5, 'A dry deck is a slow day for the first-aid box.'),
        T('rota', 'Write the Rota', 'guard_bench', 5, 'read', 1.5, 'Three chairs, six guards, nobody up there too long.', { unlockLevel: 3 }),
      ],
      flow: 'Open the pool, lane swim, family hour (the rush), the quiet afternoon, close.', special: 'The rescue drill with the ring: once a week, with an audience.' },
    texts: { offer: 'Renata Sol, head guard at the Natatorium. You passed the swim test and you looked at the water, not at me. You start on your day, at ten.',
      firstDay: 'First day. Sunscreen is for outdoors, so you have no excuse. Count heads every ten seconds. Zeke will show you the chair.',
      goodShift: 'Nothing happened today. That is the job done perfectly. Nobody claps for nothing happening. I am clapping.',
      promotion: ['{level}. Your own chair, your own whistle. Use the whistle less than you want to.', '{level}. You run the drills now. Make them boring. Boring drills make exciting days short.', '{level}. The rota, the keys, the swim tests. The water is yours.'],
      warning: 'A chair stood empty today. An empty chair is the only thing in this building that frightens me. What happened?',
      lastWarning: 'Twice. The pool cannot open short of a guard, and I had to close a lane. Once more and I must replace you.',
      letGo: 'I am taking your whistle back. You swim well. Come and do lengths. But not from the chair.' } },
  stations: { guard_chair: ['nat_guard'], pool_edge: ['nat_ladder'], test_kit: ['nat_kit'], lane_ropes: ['nat_flags'] /* the backstroke flags on the deck: the buoys float in the water and cannot be walked to */, wet_floor: ['nat_wet'], guard_bench: ['nat_bench'] },
  story: bundle(ID, {
    cast: { boss: 'renata', place: 'natatorium:pool', people: [
      P('renata', 'Renata Sol', 'Renata', 'Head guard', 'Forties, calm, exact. Talks without taking her eyes off the water. Has pulled eleven people out and remembers every name.', { look: 'Tall, red guard jacket, whistle on a braided lanyard, sunglasses pushed up in cropped dark hair.' }),
      P('zeke', 'Zeke Halloran', 'Zeke', 'Junior guard', 'Nineteen, keen, restless. Wants a rescue. Is slowly learning to want no rescue.', { look: 'Wiry, bleached curls, red shorts, a rescue tube he carries everywhere like a guitar.' }),
      P('una', 'Una Pettibone', 'Mrs. Pettibone', 'The slow lane, every morning', 'Eighty-one, serene, unsinkable. Twenty lengths of breaststroke without wetting her hair. Notices everything.', { look: 'Small, flowered swimming cap, navy costume, goggles she never puts on, a towelling robe.' }),
    ] },
    arc: { title: 'Nothing Happened', premise: 'A good day at the pool is one where nothing happens. Learning to be proud of that.', beats: [
      B('chair', 'The High Chair', { shifts: 1 }, 'clockin', [
        RE('Up you come. From here you can see all eight lanes and the bottom. Look at the bottom first. Always.'),
        ZE('Zeke. Two summers. No rescues yet. One nosebleed. I handled it BRILLIANTLY.'),
        RE('Count heads. Every ten seconds. If the number changes, find out why before you breathe out.'),
        UN('Good morning, dear. I am Una. I shall be in lane one, going slowly, for about an hour. Do not be alarmed by it.'),
        pick('guard_start', o('count', 'Every ten seconds. Bottom first.', [RE('Good. You listened. Most people look at the splashing.')], { rel: { renata: 2 } }), o('rescue', 'Have you ever had to go in?', [RE('Eleven times. I hope you never do. Hoping is half the work.'), ZE('ELEVEN.')], { rel: { zeke: 1, renata: 1 } })),
      ], { rel: { renata: 1 }, mood: 'job_belong', text: 'guard_zeke_tube' }),
      B('quiet', 'A Hand on the Rope', { shifts: 5 }, 'mid', [
        n('Family hour. Noise like a train station. And in lane three, a small boy holding the rope, very still, not shouting at all.'),
        ZE('He is fine. He is just hanging on. Look, he is not even splashing.'),
        UN('The quiet ones, dear. It is always the quiet ones. I have been watching him for a length and a half.'),
        pick('guard_boy', o('reach', '(Walk over. Kneel. Hold out the pole.)', [n('He takes the pole in both hands. You walk him to the steps. Nobody else in the pool even notices.'), RE('That. Exactly that. No whistle, no splash, no story. Perfect.')], { rel: { renata: 3 }, flag: 'guard_reached' }),
          o('ask', 'Zeke, cover my lanes. I am going to ask him.', [n('"I got tired," he says. You sit with him on the edge until his dad comes. Zeke counts heads the whole time.'), ZE('I counted forty-one. Twice. Is that... was that a rescue?')], { rel: { zeke: 2, renata: 2 } })),
        RE('Write it in the log. One line. "Assisted swimmer, lane three." That line is worth more than a medal.'),
      ], { rel: { una: 2 }, mood: 'job_tender', text: 'guard_una_card' }),
      B('whistle', 'Your Own Whistle', { promoted: 2, orShifts: 14 }, 'clockin', [
        RE('Lifeguard. Here. It is a real one, not the plastic. It was mine when I had your chair.'),
        ZE('She never gave ME her old whistle. I am fine. I am happy for you. LOOK how happy.'),
        UN('I knitted you a lanyard for it, dear. It is rather long. I measured from memory.'),
        RE('Use it less than you want to. A whistle is for when your voice would not get there in time.'),
        n('The lanyard goes round twice. The whistle is heavier than it looks. From the chair, the water is flat and blue and full of people.'),
        ZE('Forty-one. I counted for you. Welcome to the chair.'),
      ], { rel: { renata: 2, zeke: 1 }, flag: 'guard_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('renata', 'Bottom first. Then the surface. Then the people who are waving at you.'), L('renata', 'Count heads. I am at thirty-eight. What do you have?'), L('renata', 'Walk. I am not asking the children. I am asking you.'),
      L('renata', 'Nothing happened today. Good. Do it again tomorrow.'), L('renata', 'The quiet ones. Watch the quiet ones.'), L('renata', 'Rain on the roof. Full house by eleven. Drink some water yourself.', 'weather:rain'),
      L('renata', 'Chlorine is a little low. I can smell it. Test it and tell me I am right.'), L('renata', 'You held that chair like a guard today.', 'level:>=2'),
      L('zeke', 'If somebody needs rescuing I have dibs. Is dibs allowed? I am calling dibs.'), L('zeke', 'I did the ring throw in four seconds. FOUR. Renata said "again".'), L('zeke', 'A kid asked if I am a real lifeguard. I showed him the tube. He said "hm".'),
      L('zeke', 'Lane ropes are heavier than they look. Everything here is heavier than it looks.'), L('zeke', 'Forty heads. Forty. I count them in my sleep now. In my SLEEP.'), L('zeke', 'Snow outside, thirty degrees in here. Best job in town.', 'weather:snow'),
      L('zeke', 'Somebody left a rubber duck in lane five. I am treating it as a swimmer.'),
      L('una', 'Twenty lengths, dear. I do not hurry. The water is not going anywhere.'), L('una', 'I have never once wet my hair in this pool. It is a matter of principle.'), L('una', 'That young man in lane four kicks like a paddle steamer. Lovely to see.'),
      L('una', 'You have a good watching face. My late husband had one. He was a signalman.'), L('una', 'They changed the water. I can tell. It is a degree warmer. I approve.'), L('una', 'I knitted in the gallery for an hour. Nobody drowned. Well done, dear.'),
      L('una', 'The whistle suits you. Do not blow it at me.', 'flag:guard_arc_done'),
    ],
    texts: {
      guard_zeke_tube: { from: 'zeke', after: 4, text: 'Zeke here. I named my rescue tube. I am not telling you the name. It is Gary. Do not tell Renata.' },
      guard_una_card: { from: 'una', after: 10, text: 'Una Pettibone. I asked the desk for your number, I hope that is all right. The little boy from lane three passed his width today. I thought you should know.' },
      guard_coda: { from: 'renata', on: 'promoted:4', text: 'Head Guard. The rota is yours and so are the keys. Eleven names are mine. I hope your list stays at none. - R.' },
    },
  }),
};
