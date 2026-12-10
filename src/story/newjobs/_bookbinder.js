// BOOKBINDER — The Mended Page, the kiosk at the top of Lantern Row (room `bindery`, src/sim/quiet_places.js). One self-contained NEW JOB file (docs/wip/new_jobs_howto.md).
// The shift is src/sim/jobgames/bookbinder.js. HIRING: kind 'done': you must be a reader: three different books owned or begun (the bag's books + G.state.inv.books).
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'bookbinder', [OD, TE, WH, NA] = who('odalys', 'tbrask', 'ewhitlow', 'nan');
const books = G => { const ids = new Set(); try { for (const s of G.inv.items()) if (/^(book_|novel_|cookbook_|poetry_|comic_)/.test(s.id)) ids.add(s.id); } catch (e) { /* no bag yet */ } try { for (const k in (G.state.inv.books || {})) ids.add(k); } catch (e) { /* none begun */ } return ids.size; };
export const JOB = {
  row: { id: ID, name: 'Bookbinder\'s Hand', venue: 'bindery', room: 'bindery', boss: 'odalys', listedOn: 'phone',
    blurb: 'A kiosk that smells of paste. Loved-to-death books come in; you sew them, press them and send them home for another fifty years.',
    hoursNote: 'Monday to Friday, ten till five.',
    requires: {}, shifts: { days: [0, 1, 2, 3, 4], start: 10, end: 17 },
    hire: [{ kind: 'done', count: books, n: 3, label: 'A reader: 3 books owned or begun', hint: 'Ms. Finch only takes on people who read. Buy or begin three different books (the bookstore, the library shelf at home).' }],
    levels: L4(['Bindery Hand', 13, {}], ['Sewer and Forwarder', 16, { handiness: 2 }], ['Finisher', 20, { handiness: 4, creativity: 2 }], ['Bookbinder', 26, { handiness: 5, creativity: 4 }]),
    trains: { primary: 'handiness', secondary: 'creativity', xpPerHour: { handiness: 10, creativity: 7 } },
    uniform: 'bookbinder', workDrain: { energy: -1, fun: 0, social: -1, hygiene: -0.5 }, tips: null,
    perk: 'Any book of your own, rebound in the offcuts. And first look at whatever comes in.',
    workLoop: { summary: 'Collate it, sew it, press it; mend what is torn; cover it and put its name on.', stations: ['bind_bench', 'bind_press', 'bind_shelf', 'bind_paper', 'bind_counter'], targetTasksPerHour: 3,
      tasks: [
        T('collate', 'Collate the Signatures', 'bind_bench', 4, 'work', 1, 'A to the end, in order. A book sewn out of order is a puzzle.'),
        T('sew_book', 'Sew on the Frame', 'bind_bench', 5, 'work', 1, 'Round each tape, snug, never tight.'),
        T('press_book', 'The Nipping Press', 'bind_press', 3, 'work', 0.75, 'Down until it sighs. Not until it squeaks.'),
        T('shelve_done', 'Shelve the Finished', 'bind_shelf', 2, 'work', 0.5, 'Spines out, tickets in, by the day they are promised.'),
        T('mend_page', 'Mend the Tears', 'bind_bench', 5, 'work', 1.25, 'Tissue and wheat paste. Foxing is not a tear. Leave the foxing.', { unlockLevel: 2 }),
        T('cut_leather', 'Cut the Cover', 'bind_paper', 4, 'work', 1.25, 'Twice the board, the spine, and the turn-ins. Measure twice.', { unlockLevel: 2 }),
        T('gold_title', 'Tool the Title', 'bind_press', 5, 'work', 1.5, 'Hot brass, gold leaf, one breath per letter.', { unlockLevel: 3 }),
      ],
      flow: 'The morning collation, sewing, the noon rush (a child and a picture book), the quiet finishing, the closing shelf.', special: 'Nan\'s picture book: collate, sew and press it while she sits on the stool and watches.' },
    texts: { offer: 'Odalys Finch, The Mended Page. You read. It shows in how you held the book. Monday, ten. Short nails, please.',
      firstDay: 'First day. Wash your hands, then wash them as if you meant it. Teodor will show you the frame. I will show you the press.',
      goodShift: 'Five books went home able to be opened again. That is not a small thing. Somebody will read one of them tonight.',
      promotion: ['{level}. You may sew without me counting your tapes. I will still count them.', '{level}. The gold is yours. One breath per letter. I have seen people faint.', '{level}. Your ticket goes in the back of every book you finish. Small. Lower left.'],
      warning: 'The glue pot went cold yesterday and nobody was here to mind it. It took me an hour. Is all well with you?',
      lastWarning: 'Twice now. Paste does not wait and neither do people who love their books. Once more and I manage alone.',
      letGo: 'I shall sew alone again. Leave the bone folder on the bench. You were gentle with them. I will remember that.' } },
  stations: { bind_bench: [/quiet\.bind\.bench/], bind_press: [/quiet\.bind\.press/], bind_shelf: [/quiet\.bind\.shelf/], bind_paper: [/quiet\.bind\.paper/], bind_counter: [/quiet\.clock\.counter/] },
  story: bundle(ID, {
    cast: { boss: 'odalys', place: 'bindery', people: [
      P('odalys', 'Odalys Finch', 'Ms. Finch', 'Bookbinder', 'Fifties, soft-voiced, exact. Speaks to books as to nervous animals. Notices dirty hands from across the street.', { look: 'Grey braid over one shoulder, linen apron with a bone folder in the pocket, half-moon glasses on a cord.' }),
      P('tbrask', 'Teodor Brask', 'Teodor', 'Paper marbler, two days a week', 'Thirties, cheerful, permanently speckled. Makes the endpapers. Cannot keep paint off anything, including the cat.', { look: 'Curly red hair, shirt sleeves rolled, forearms speckled blue and gold, a comb in his back pocket.' }),
      P('ewhitlow', 'Edmund Whitlow', 'Mr. Whitlow', 'A collector, most Thursdays', 'Seventies, courtly, fussy. Brings books worth a car and worries about them like a parent.', { look: 'Tweed three-piece, white gloves in his breast pocket, a flat leather case held to his chest.' }),
      P('nan', 'Nan Okoro', 'Nan', 'Eight, with a picture book', 'Solemn, direct, loyal. The book has been read four hundred times and has lost its spine. She will not leave it overnight.', { look: 'Small, two puffs of hair, yellow raincoat, a picture book hugged in both arms.' }),
    ] },
    arc: { title: 'Another Fifty Years', premise: 'A book is mended so that somebody can go on loving it. Learning that the somebody matters more than the book.', beats: [
      B('hands', 'Clean Hands', { shifts: 1 }, 'clockin', [
        OD('Hands. Show me. ...Again, with soap, and mean it this time.'),
        TE('Do not look at MY hands. I am a special case. I am Teodor. The blue is permanent. The gold is from Tuesday.'),
        OD('This is a sewing frame. These are the tapes. You go round each one. Snug. Never tight.'),
        pick('bind_start', o('snug', 'Snug, never tight. Why not tight?', [OD('Because the book has to open. Everything here is so that the book can open.')], { rel: { odalys: 2 } }), o('cat', 'There is a cat? With paint on it?', [TE('Vermilion. She walked through a tray. She is called Vermilion now. It was not always her name.')], { rel: { tbrask: 2 } })),
        OD('Begin with the collation. A to the end. I will count your tapes afterwards.'),
      ], { rel: { odalys: 1 }, mood: 'job_belong', text: 'bind_teodor_cat' }),
      B('nan', 'She Will Not Leave It', { shifts: 3 }, 'mid', [
        NA('It is called The Bear Who Stayed. The back came off. I can wait.'),
        OD('It will take an hour, Nan, and the press must sit a while. You may leave it with us.'),
        NA('No, thank you. I will sit on the stool. I can wait a long time. I waited for a tooth.'),
        n('She sits. She watches every stitch. When the needle goes in she breathes in; when it comes out she breathes out.'),
        TE('I have marbled paper for popes. Well. For one bishop. I have never been this nervous.'),
      ], { rel: { nan: 2 }, mood: 'job_tender' }),
      B('gloves', 'White Gloves', { shifts: 6 }, 'mid', [
        WH('Ms. Finch. I have brought the Blackwood. Do not let anybody breathe on it.'),
        OD('Mr. Whitlow, my assistant will hold the boards. They have the hands for it.'),
        WH('Assistant? Ms. Finch, this is 1794. This assistant was not born in 1794.'),
        pick('bind_whitlow', o('gloves', 'Would you like me to wear the gloves?', [WH('...No. No, gloves are clumsy. Clean dry hands. You were testing me. Good. I pass. So do you.')], { rel: { ewhitlow: 3 } }), o('read', 'Have you read it, Mr. Whitlow?', [WH('Read it? I... no. One does not READ the Blackwood. ...Perhaps one should.'), OD('Hm.')], { rel: { ewhitlow: 1, odalys: 2 }, flag: 'bind_whitlow_reads' })),
        n('The boards are lighter than they look. Two hundred years of hands have worn the corners round.'),
      ], { rel: { odalys: 1 }, mood: 'job_proud', text: 'bind_whitlow_note' }),
      B('folder', 'The Bone Folder', { promoted: 2, orShifts: 12 }, 'clockin', [
        OD('Sewer and Forwarder. Hold out your hand. No, the clean one.'),
        n('A bone folder, yellow as old piano keys, worn to the shape of a thumb that is not yours.'),
        OD('It was my teacher\'s. She had it from hers. It will fit your thumb in about ten years.'),
        TE('She gave ME a comb. For marbling. It was new. I am not bitter. I named the comb.'),
        NA('I came to show you. The Bear Who Stayed. It opens flat now. I read it to my brother.'),
        OD('That is what the folder is for, child. That exactly.'),
      ], { rel: { odalys: 3, nan: 1 }, mood: 'job_proud' }),
      B('ticket', 'Lower Left', { promoted: 3, orShifts: 22 }, 'clockin', [
        n('On the bench there is a sheet of tiny printed tickets. BOUND AT THE MENDED PAGE BY, and then your name.'),
        TE('I set the type. I spelled it right. I checked nine times. Ask me how I know it is nine.'),
        OD('A finisher signs the work. Inside the back board, lower left, where only another binder will look.'),
        WH('In two hundred years some fussy old man will turn to the back and find you there. I rather envy that.'),
        NA('Can you put one in my bear book? Even though you did it before? ...Lower left. I know where.'),
        OD('Paste it in for her. Snug. Never tight.'),
      ], { rel: { odalys: 3 }, flag: 'bind_arc_done', mood: 'job_proud' }),
    ] },
    lines: [
      L('odalys', 'Hands. Again. With soap.'), L('odalys', 'Snug. Never tight. The book has to open.'), L('odalys', 'Down until it sighs. Not until it squeaks.'), L('odalys', 'Foxing is not a tear. Leave the foxing. It has earned it.'),
      L('odalys', 'Measure twice. Leather does not forgive, and it is not cheap.'), L('odalys', 'Damp today. The paste will be slow. So shall we.', 'weather:rain'), L('odalys', 'That one will outlast both of us. Good.', 'level:>=2'),
      L('odalys', 'Somebody turned down a corner in 1920. I leave those. That was somebody\'s place.'), L('odalys', 'Read on your break. I insist. It keeps the hands honest.'), L('odalys', 'One breath per letter. Breathe out before, not during.'),
      L('tbrask', 'Blue is permanent. Gold is from Tuesday.'), L('tbrask', 'I marbled forty sheets and one cat. The cat is the best one.'), L('tbrask', 'She said "hm". Was that the good hm? You have been here longer than my shirt has been clean.'),
      L('tbrask', 'Every sheet is different. That is either art or a lack of control. Do not ask her which.'), L('tbrask', 'Vermilion sat on the endpapers. They are now unique.'), L('tbrask', 'Snow light is the best light for seeing color. I will be insufferable all day.', 'weather:snow'),
      L('tbrask', 'You have paste in your hair. No, leave it. It suits the trade.'), L('tbrask', 'I can smell the glue pot from the tram stop. It smells like work. I like it.'),
      L('ewhitlow', 'Do not let anybody breathe on it.'), L('ewhitlow', 'I have insured it for more than my house. I prefer it to my house.'), L('ewhitlow', 'Ms. Finch tells me you have the hands. I shall form my own view. ...You have the hands.'),
      L('ewhitlow', 'I began reading the Blackwood. Do you know, it is rather funny?', 'flag:bind_whitlow_reads'), L('ewhitlow', 'A book that is never opened is a brick with ideas.'), L('ewhitlow', 'Thursday. I always come on Thursday. Wednesday feels premature.'),
      L('ewhitlow', 'My late wife wrote in the margins. I could not bear it then. I look for them now.'),
      L('nan', 'I can wait a long time. I waited for a tooth.'), L('nan', 'It opens flat now. I read it to my brother.'), L('nan', 'When the needle goes in, does it hurt the book?'), L('nan', 'I brought another one. It is only a bit broken. I will sit on the stool.'),
      L('nan', 'You smell like the library but warmer.'), L('nan', 'My name is in the back of my bear book now. Lower left. I showed everybody.', 'flag:bind_arc_done'),
    ],
    texts: {
      bind_teodor_cat: { from: 'tbrask', after: 3, text: 'Teodor. Vermilion walked across the Whitlow order. One perfect paw print in gold. I am telling Ms. Finch it is a watermark. Say nothing.' },
      bind_whitlow_note: { from: 'ewhitlow', after: 6, text: 'E. Whitlow. The Blackwood opens like a hymn book. Please convey my regards to the assistant. I may have been short with them.' },
      bind_coda: { from: 'odalys', on: 'promoted:4', text: 'Bookbinder. The shop ticket will read Finch and your name. I have ordered the type. Short nails, as ever. - O.F.' },
    },
  }),
};
