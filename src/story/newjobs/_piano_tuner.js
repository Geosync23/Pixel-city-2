// PIANO TUNER'S APPRENTICE — Okonkwo & Daughter, Pianos: the Hillcrest house with a piano in the front room (room `piano_workshop`, src/sim/quiet_places.js). One self-contained
// NEW JOB file (docs/wip/new_jobs_howto.md). The shift is src/sim/jobgames/piano_tuner.js. HIRING: kind 'ref': a reference: Kit Navarro (relationship 35: she plays the
// workshop's old upright at the open mic) or the Concert Hall (flag `stage_arc_done`, the stagehand's story).
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'piano_tuner', [CH, AZ, FO, LU] = who('okonkwo', 'adaeze', 'fontaine', 'lucan');
export const JOB = {
  row: { id: ID, name: 'Piano Tuner\'s Apprentice', venue: 'piano_workshop', room: 'piano_workshop', boss: 'okonkwo', listedOn: 'phone',
    blurb: 'A front room on the hill with four pianos in it and one note sounding, over and over, until it stops wobbling. That is the job.',
    hoursNote: 'Tuesday to Saturday, ten till five.',
    requires: {}, shifts: { days: [1, 2, 3, 4, 5], start: 10, end: 17 },
    hire: [{ kind: 'ref', who: 'kit', rel: 35, flag: 'stage_arc_done', label: 'A word from Kit Navarro, or from the Concert Hall', hint: 'Mr. Okonkwo takes nobody he has not heard of. Get to know Kit (she plays his old upright at the open mic), or make your name backstage at the Concert Hall.' }],
    levels: L4(['Tuner\'s Apprentice', 14, {}], ['Assistant Tuner', 17, { creativity: 2 }], ['Piano Tuner', 21, { creativity: 3, handiness: 3 }], ['Concert Tuner', 28, { creativity: 5, handiness: 4 }]),
    trains: { primary: 'creativity', secondary: 'handiness', xpPerHour: { creativity: 9, handiness: 8 } },
    uniform: 'piano_tuner', workDrain: { energy: -1, fun: 1, social: -1, hygiene: 0 }, tips: null,
    perk: 'You may play any piano in the room after five. And you will never again enjoy an out-of-tune one.',
    workLoop: { summary: 'Mute two strings, tune the third until it stops beating, level the keys, do it eighty-eight times.', stations: ['pno_open', 'pno_shut', 'pno_grand', 'pno_tools', 'pno_parts'], targetTasksPerHour: 3,
      tasks: [
        T('set_mutes', 'Set the Mutes', 'pno_open', 3, 'work', 0.75, 'Three strings to a note. Silence two. Listen to one.'),
        T('tune_unison', 'Tune Out the Beats', 'pno_open', 5, 'work', 1, 'A wobble means two strings disagree. Turn until they stop.'),
        T('level_keys', 'Level the Keys', 'pno_shut', 4, 'work', 1, 'Run a straight edge along. One sits proud. One sulks.'),
        T('tool_roll', 'Lay Out the Tool Roll', 'pno_tools', 2, 'work', 0.5, 'Lever, forks, felt, wedges. Each in its own pocket.'),
        T('voice_hammers', 'Voice the Hammers', 'pno_shut', 5, 'work', 1.25, 'Too bright: needle the felt. Too dull: iron it. Right: hands off.', { unlockLevel: 2 }),
        T('set_letoff', 'Set the Let-off', 'pno_grand', 4, 'work', 1.25, 'The hammer lets go a hair below the string. A hair.', { unlockLevel: 2 }),
        T('temperament', 'Lay the Temperament', 'pno_grand', 6, 'work', 1.5, 'From A, round the fifths. Every other note hangs on these.', { unlockLevel: 3 }),
      ],
      flow: 'The tool roll, the morning unisons, the NOON RUSH (Madame Fontaine and her grand), the quiet regulating, closing the lids.', special: 'Madame Fontaine\'s grand, the day before a recital: mutes, unisons and a level keyboard, while she paces.' },
    texts: { offer: 'Chidi Okonkwo. Somebody whose ear I trust spoke for you. Tuesday, ten. Do not hum in the workshop. I will be listening to something else.',
      firstDay: 'First day. You will hear a wobble in a note. That wobble is the whole trade. Adaeze will show you the mutes. I will show you the silence.',
      goodShift: 'Two pianos went out of here agreeing with themselves. Somebody will play one tonight and not know why it sounds like home.',
      promotion: ['{level}. You may tune a unison without me in the room. I will be in the next room. The walls are thin.', '{level}. You voice hammers now. The needle goes in three times, never four.', '{level}. The temperament is yours. I have laid it twenty thousand times. Lay it as if it were the first.'],
      warning: 'A piano was promised for yesterday and it sat untouched. Madame Fontaine telephoned. Twice. Is something wrong?',
      lastWarning: 'Twice. A tuner who does not come is a room full of wrong notes. I cannot have that under my name.',
      letGo: 'I shall tune alone again. Leave the lever in the roll. You could hear the beats. Most people never do. I am sorry.' } },
  stations: { pno_open: [/quiet\.piano\.upright/, 2.3, 1.9], pno_shut: [/quiet\.piano\.upright/, 4.8, 1.9], pno_grand: [/quiet\.piano\.grand/], pno_tools: [/quiet\.piano\.tools/], pno_parts: [/quiet\.piano\.parts/] },
  story: bundle(ID, {
    cast: { boss: 'okonkwo', place: 'piano_workshop', people: [
      P('okonkwo', 'Chidi Okonkwo', 'Mr. Okonkwo', 'Piano tuner', 'Sixties, gentle, immovable. Tunes with his eyes closed and his head on one side. Speaks softly so that he can keep listening.', { look: 'Broad, close grey beard, navy workshop coat, a tuning lever in the top pocket, reading glasses on his forehead.' }),
      P('adaeze', 'Adaeze Okonkwo', 'Adaeze', 'Regulator, the daughter of the sign', 'Thirties, brisk, exact, dry. Does the actions: ten thousand moving parts and she knows each by name.', { look: 'Tall, short natural hair, denim apron, a headlamp pushed up, a feeler gauge on a string round her neck.' }),
      P('fontaine', 'Madame Celeste Fontaine', 'Madame Fontaine', 'Concert pianist', 'Seventies, grand, dramatic, generous underneath. Has fired tuners on three continents and never Mr. Okonkwo.', { look: 'Silver chignon, long black coat, a silk scarf, rings on every finger, hands held like something expensive.' }),
      P('lucan', 'Lucan Brodie', 'Lucan', 'Piano mover', 'Forties, enormous, tender with instruments. Carries a grand up stairs and apologises to it on the corners.', { look: 'Very big, shaved head, a mover\'s leather harness over a striped shirt, a blanket over one shoulder.' }),
    ] },
    arc: { title: 'Until It Stops Wobbling', premise: 'A note in tune is two strings that have stopped arguing. Learning to hear the argument, and to wait for it to end.', beats: [
      B('wobble', 'The Wobble', { shifts: 1 }, 'clockin', [
        CH('Sit. I shall play one note. Do not tell me if it is high or low. Tell me if it is still.'),
        n('One note. It swells and fades, swells and fades, like something breathing.'),
        AZ('That wobble is two strings a hair apart. He will play it until you hear it. He once played it to a plumber for an hour.'),
        CH('The plumber heard it. Eventually. He tunes his own pipes now.'),
        pick('pno_start', o('hear', 'It is wobbling. About twice a second.', [CH('Twice a second. Yes. You counted. Good. Now you will never not hear it. I apologise for that.')], { rel: { okonkwo: 2 } }), o('fix', 'How do you make it stop?', [AZ('You turn a pin the width of a thought. Then you turn it back half a thought. Welcome.')], { rel: { adaeze: 2 } })),
      ], { rel: { okonkwo: 1 }, mood: 'job_belong', text: 'pno_adaeze_parts' }),
      B('stairs', 'Sorry, Sweetheart', { shifts: 3 }, 'mid', [
        LU('Coming through! Upright, Mrs. Dunmore\'s, third floor, no lift. Mind your toes.'),
        n('He sets it down like a sleeping child, and pats the lid.'),
        LU('Sorry about the landing, sweetheart. That corner comes up on you.'),
        AZ('He apologises to them. All of them. I stopped finding it strange in about 2019.'),
        LU('They have been through a lot. You would want somebody to say sorry, if you had been up those stairs on your side.'),
      ], { rel: { lucan: 2 }, mood: 'job_tender' }),
      B('madame', 'Madame', { shifts: 6 }, 'mid', [
        FO('Chidi! The Steinway is IMPOSSIBLE. The top is glass. The bass is soup. I play on Saturday. I shall die.'),
        CH('Good morning, Celeste. My apprentice will set the mutes. I shall listen.'),
        FO('An APPRENTICE. On MY piano. Chidi, I have fired tuners in Vienna.'),
        pick('pno_madame', o('play', 'Would you play something first, Madame? So I can hear her.', [n('She plays eight bars. The room changes shape. Then one note in the top octave goes sour, and she stops, and looks at you.'), FO('...You heard it. Before I stopped. Hm. You may touch her.')], { rel: { fontaine: 3 }, flag: 'pno_heard_it' }), o('quiet', '(Say nothing. Set the first mute.)', [FO('At least it is a silent apprentice. The last one hummed.'), CH('This one does not hum.')], { rel: { okonkwo: 2, fontaine: 1 } })),
        AZ('She brings pastries on Saturday if it goes well. It always goes well. Pace yourself.'),
      ], { rel: { okonkwo: 1 }, mood: 'job_proud', text: 'pno_fontaine_sat' }),
      B('lever', 'The Lever', { promoted: 2, orShifts: 12 }, 'clockin', [
        CH('Assistant Tuner. There is a lever on the bench with a rosewood handle. Pick it up.'),
        n('The handle is worn pale in two places, where a thumb and a forefinger have rested for forty years.'),
        CH('My first. I had a better one made in 1990. I have never liked it as much. That one is yours.'),
        AZ('He gave ME a feeler gauge. When I was nine. I am not jealous. I measure things. It is different.'),
        LU('Congratulations! I would shake your hand but I am holding a piano.'),
        CH('Turn the width of a thought. Back half a thought. Then leave it alone. Leaving it alone is the hard part.'),
      ], { rel: { okonkwo: 3 }, mood: 'job_proud' }),
      B('first', 'As If It Were the First', { promoted: 3, orShifts: 22 }, 'clockin', [
        n('The grand stands open. On the music desk, a card in careful capitals: A. E. B. F SHARP. C SHARP. And on, round the circle.'),
        CH('Piano Tuner. Lay the temperament. I shall sit in the kitchen. The walls are thin.'),
        AZ('He has never sat in the kitchen for anybody. I laid my first one with him breathing on my neck.'),
        FO('I have come to listen. I shall not speak. ...I shall speak very little.'),
        LU('I am just here for the moment. I do not know what a temperament is. It sounds lovely.'),
        n('You strike the fork on your knee. A. Then you begin.'),
      ], { rel: { okonkwo: 3 }, flag: 'pno_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('okonkwo', 'Do not tell me if it is high or low. Tell me if it is still.'), L('okonkwo', 'The width of a thought. Then back half a thought.'), L('okonkwo', 'Leaving it alone is the hard part.'), L('okonkwo', 'Do not hum. I am listening to something else.'),
      L('okonkwo', 'Damp. Every soundboard in the city is swelling. We shall be busy in a fortnight.', 'weather:rain'), L('okonkwo', 'That unison. Yours? ...It is still. Good.', 'level:>=2'), L('okonkwo', 'A piano goes out of tune the way a garden grows. Nobody is to blame.'),
      L('okonkwo', 'Eighty-eight notes. Two hundred and thirty strings. One at a time.'), L('okonkwo', 'Cold dries the wood. The pins will be tight today. Go gently.', 'weather:snow'), L('okonkwo', 'Somebody will play her tonight and not know why she sounds like home.'),
      L('adaeze', 'Ten thousand moving parts. I know them by name. Some by nickname.'), L('adaeze', 'A hair below the string. A HAIR. Not a whisker. They are different.'), L('adaeze', 'He hears beats. I see gaps. Between us we are one sensible person.'),
      L('adaeze', 'The sign says "& Daughter". I painted the ampersand myself, at eleven. It shows.'), L('adaeze', 'If a key sulks, it is the bushing. It is always the bushing.'), L('adaeze', 'Needle the felt three times. Never four. Four is how you buy a new hammer.'),
      L('adaeze', 'He is in the kitchen "not listening". The kettle has boiled twice.'), L('adaeze', 'You stopped humming. Well done. It took me two years.'),
      L('fontaine', 'The top is glass. The bass is soup. I shall die.'), L('fontaine', 'I have fired tuners in Vienna.'), L('fontaine', 'Chidi is the only man who has ever told me to wait. I waited. I was astonished.'),
      L('fontaine', 'She sings today. You have done something to the middle. Do not tell me what. I prefer magic.'), L('fontaine', 'Saturday. Pastries. If I do not die.'), L('fontaine', 'You heard that note go before I did. I do not forget such things.', 'flag:pno_heard_it'),
      L('fontaine', 'When I was a girl a tuner cried at my playing. I assumed it was the piano.'),
      L('lucan', 'Coming through! Mind your toes.'), L('lucan', 'Sorry, sweetheart. That corner comes up on you.'), L('lucan', 'I carried a harp once. It was like carrying a nervous fence.'), L('lucan', 'Third floor, no lift. They always buy the piano first and look at the stairs second.'),
      L('lucan', 'I do not play. I just like being near them. Like horses.'), L('lucan', 'You tuned Mrs. Dunmore\'s? She played me a waltz while I got my breath. Lovely.', 'level:>=2'), L('lucan', 'Wet steps today. We go slow. She has waited eighty years, she can wait ten minutes.', 'weather:rain'),
    ],
    texts: {
      pno_adaeze_parts: { from: 'adaeze', after: 3, text: 'Adaeze. If you find a small wooden thing on the floor, do NOT sweep it up. It has a name and a home. Put it on my bench.' },
      pno_fontaine_sat: { from: 'fontaine', after: 6, text: 'C. Fontaine. I did not die. The middle sang. There are pastries on the bench. The almond ones are for the silent apprentice.' },
      pno_coda: { from: 'okonkwo', on: 'promoted:4', text: 'Concert Tuner. The Hall has asked for you by name, not mine. I have waited forty years to be this unnecessary. - C.O.' },
    },
  }),
};
