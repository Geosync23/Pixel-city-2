// ACCOUNTANT — Penny & Co., Meridian Twin Towers (9th floor: your desk; from tier 3 the 21st floor: your own office). One self-contained NEW JOB file
// (docs/wip/new_jobs_howto.md). The shift: src/sim/jobgames/accountant.js. The building and the desk-to-office move: src/sim/meridian.js.
import { bundle, who, n, o, pick, B, L, P } from '../_jobs_kit.js';
import { L4, T } from './_kit.js';

const ID = 'accountant', [AG, CO, NI, BR] = who('agatha_penny', 'cordelia_penny', 'nils_ledger', 'bruno_baker');
/* the same six station tags in every firm's rooms (the shared room and the room of your own): see scenes/rooms/meridian.js */
export const MER_STATIONS = { desk: [/mer\.mydesk/], copier: [/office\.(copier|printer)/], files: [/office\.filing/], meet: [/office\.meeting|generic\.sofa/], kitchen: [/office\.coffee|generic\.cooler/], boss: [/office\.bossdesk|generic\.picture/] };
export const JOB = {
  row: { id: ID, name: 'Accountant', venue: 'lobby:27', venueLabel: 'Penny & Co., Park Street', room: 'penny_office', boss: 'agatha_penny', listedOn: 'computer',
    blurb: 'Penny & Co. keep the books of half the small shops in town. A desk, an adding machine, and a baker who brings his year in a shoebox.',
    hoursNote: 'Monday to Friday, nine to five. Longer in April.',
    requires: { logic: 2 }, shifts: { days: [0, 1, 2, 3, 4], start: 9, end: 17 },
    levels: L4(['Junior Accountant', 15, { logic: 2 }], ['Bookkeeper', 18, { logic: 3 }], ['Senior Accountant', 23, { logic: 5 }], ['Partner', 30, { logic: 7, charisma: 3 }]),
    trains: { primary: 'logic', secondary: 'charisma', xpPerHour: { logic: 13, charisma: 4 } },
    uniform: 'none', workDrain: { energy: -1.5, fun: -1, social: 0.5, hygiene: 0 }, tips: null,
    perk: 'Your own tax return, done properly for once, and Bruno\'s day-old croissants on Fridays.',
    workLoop: { summary: 'Shoeboxes in, balanced books out. The numbers are other people\'s lives: get them right.', stations: ['desk', 'copier', 'files', 'meet', 'kitchen', 'boss'], targetTasksPerHour: 2.5,
      tasks: [
        T('sort_receipts', 'Sort the Shoebox', 'desk', 5, 'work', 1, 'Every receipt to its column. The robot goes back in the box.'),
        T('add_tape', 'Add the Tape', 'desk', 4, 'work', 1, 'Once. Slowly. Then believe it.'),
        T('count_tin', 'Count the Petty Cash', 'files', 4, 'work', 1, 'The tin and the slip must tell the same story.'),
        T('bank_cheques', 'Bank the Cheques', 'copier', 4, 'work', 1, 'Words and figures must say the same sum.'),
        T('balance_ledger', 'Balance the Ledger', 'files', 6, 'work', 1.5, 'Two sides, one truth.', { unlockLevel: 2 }),
        T('check_invoice', 'Check the Invoice', 'copier', 5, 'work', 1.25, 'Against the order. They always change one number.', { unlockLevel: 2 }),
        T('month_close', 'Close the Month', 'desk', 10, 'work', 3, 'Bank, accruals, trial balance, review, lock.', { unlockLevel: 3 }),
        T('set_reserve', 'Set the Reserve', 'meet', 8, 'work', 2.5, 'What must be put by before anybody spends it.', { unlockLevel: 3 }),
        T('file_papers', 'File the Papers', 'files', 4, 'work', 0.5, 'A paper filed is a paper found.'),
      ],
      flow: 'Coats off and the shoebox, the morning post, the ledger before lunch, the afternoon pile, covers on.', special: 'April. Nobody speaks of April.' },
    texts: { offer: 'Agatha Penny, Penny & Co. Your sums were right and you showed your working. Monday, nine, 421 Park Street, up one flight. There is a desk with your name on it.',
      firstDay: 'First day. The Gablewright building on Park Street: up the stairs, the green door. Your desk is the one with your name on. Start with the shoebox.',
      goodShift: 'Every column right and nothing carried over. Nils looked at your tape and did not sigh. I have known him twenty years.',
      promotion: ['{level}. The ledgers are yours. Nils will stand behind you and breathe, at first.', '{level}. Your own office: the back office, the door with the brass plate. Your name is on the door. Shut it for the close.', '{level}. Partner. The name on the glass stays Penny. The chair at the table is yours.'],
      warning: 'The bakery ledger was out by ninety. Bruno does not have ninety. Slower, please.',
      lastWarning: 'Twice now a wrong total has left this floor with our name on it. I cannot have a third.',
      letGo: 'I am giving your desk to somebody who adds things twice. Leave the adding machine. Come back when you have missed it.' } },
  stations: MER_STATIONS,
  story: bundle(ID, {
    cast: { boss: 'agatha_penny', place: 'penny_office', people: [
      P('agatha_penny', 'Agatha Penny', 'Agatha', 'Founder, Penny & Co.', 'Sixties, exact, dry, kinder than she sounds. Has done the town\'s books for forty years and knows who is in trouble before they do.', { look: 'Silver bob, navy cardigan, half-moon glasses on a chain, a sharpened pencil behind one ear.' }),
      P('cordelia_penny', 'Cordelia Penny', 'Cordelia', 'Bookkeeper, the younger daughter', 'Twenty-eight, fast, funny, impatient with paper. Wants the firm on spreadsheets and loses the argument weekly.', { look: 'Curly dark hair tied up, mustard jumper, headphones round her neck, a mug that says FY.' }),
      P('nils_ledger', 'Nils Aaberg', 'Nils', 'Senior bookkeeper', 'Seventy, Norwegian, unhurried. Trusts an adding machine and a ruler. Sighs at wrong totals as other men pray.', { look: 'Tall, thin, gray waistcoat, sleeve protectors, a green eyeshade he denies owning.' }),
      P('bruno_baker', 'Bruno Castellano', 'Bruno', 'Baker, client, shoebox', 'Fifty, floury, generous, terrified of forms. Pays in croissants when he can.', { look: 'Round, flour on his forearms, white apron under a coat, a shoebox under one arm.' }),
    ] },
    arc: { title: 'The Shoebox', premise: 'Bruno\'s bakery is out by a sum nobody can find, and the bank wants his books by the end of the quarter.', beats: [
      B('acc_first', 'Your Name on a Partition', { shifts: 1 }, 'clockin', [
        AG('This is your desk. Your name is on it, which makes it legally yours until I say otherwise.'),
        CO('I\'m Cordelia. That is Nils. He will sigh at you. It is not personal, it is arithmetic.'),
        NI('I sigh at totals. Never at people. Add slowly and we shall be friends.'),
        BR('Is this the new one? Good, good. I brought the box. It is... a full box, this year.'),
        pick('acc_start', o('box', 'Let me see the shoebox, Bruno.', [BR('You are brave. There is a croissant in there somewhere. Do not file it.')], { rel: { bruno_baker: 2 } }),
          o('slow', 'I add slowly, Nils. I promise.', [NI('Then you are already better than most.')], { rel: { nils_ledger: 2 } })),
      ], { rel: { agatha_penny: 1 }, mood: 'job_belong', text: 'acc_cordelia_hi' }),
      B('acc_out', 'Out by Ninety', { shifts: 3 }, 'mid', [
        n('Bruno\'s ledger is out by ninety. Not a hundred. Not nine. Ninety.'),
        NI('Ninety divides by nine. When it divides by nine, somebody has swapped two digits. Remember that.'),
        CO('Or a spreadsheet would have found it in a second. I am only saying.'),
        AG('A spreadsheet would have found it. It would not have known it was Bruno. Keep looking.'),
        NI('Take the ruler. Line by line. It is in there, and it is patient.'),
      ], { rel: { nils_ledger: 1 }, mood: 'job_tender' }),
      B('acc_bank', 'A Letter from the Bank', { shifts: 6 }, 'mid', [
        BR('The bank wrote. They want "the books". I have a box! Is a box the books?'),
        AG('A box is not the books, Bruno. Sit down. Breathe. We have until the end of the quarter.'),
        pick('acc_bank', o('me', 'Give me the box and the afternoons. I will make it books.', [AG('Hm. Then they are yours. Nils will check them. I will check Nils.'), BR('I will bake you something with your name on it. In icing.')], { rel: { bruno_baker: 2, agatha_penny: 1 }, flag: 'acc_took_box' }),
          o('nils', 'Nils and I could do it together.', [NI('I should like that. You sort. I shall sigh.')], { rel: { nils_ledger: 2 } })),
      ], { rel: { bruno_baker: 1 }, mood: 'job_belong', text: 'acc_bruno_thanks' }),
      B('acc_found', 'Fifty-Four and Forty-Five', { promoted: 2, orShifts: 10 }, 'clockin', [
        n('Line nineteen. Flour, the mill: fifty-four pounds. In the ledger somebody wrote forty-five.'),
        NI('There. Fifty-four and forty-five. Nine apart. It was I who wrote it. Twelve years ago I would not have.'),
        AG('It is found, Nils. That is all a ledger asks.'),
        CO('I am not going to say anything about spreadsheets. I am going to make tea.'),
        BR('So I am not out? I am IN? I am in! Croissants! For the whole floor!'),
      ], { rel: { nils_ledger: 2, bruno_baker: 2 }, mood: 'job_proud' }),
      B('acc_door', 'The Brass Plate', { promoted: 3, orShifts: 22 }, 'clockin', [
        AG('Come through to the back with me. The door with the brass plate. Read the name.'),
        n('It is your name. In brass. The desk is too big and the window has the whole harbour in it.'),
        NI('I have brought you my ruler. I shall want it back in thirty years.'),
        CO('You get a door. I asked for a door for six years. Enjoy your door.'),
        AG('Shut it when you do the close. Open it the rest of the time. That is the whole secret of an office.'),
      ], { rel: { agatha_penny: 2, nils_ledger: 1 }, flag: 'acc_arc_done', mood: 'job_proud', text: 'acc_nils_ruler' }),
    ] },
    lines: [
      L('agatha_penny', 'The kettle, then the books.'), L('agatha_penny', 'Show your working. A right answer with no working is a rumour.'), L('agatha_penny', 'Everybody remembers their accountant at four o\'clock on the last day.'),
      L('agatha_penny', 'I knew the hardware shop was in trouble in March. He found out in June.'), L('agatha_penny', 'Rain. The fishmonger will be in with wet receipts again.', 'weather:rain'), L('agatha_penny', 'A good bookkeeper is a person nobody thinks about. Take it as praise.', 'level:>=2'),
      L('agatha_penny', 'How is the view? Do not answer. I can see it on your face.', 'level:>=3'), L('agatha_penny', 'April is coming. Eat properly.'),
      L('cordelia_penny', 'One day this whole floor will be a spreadsheet and I will be insufferable.'), L('cordelia_penny', 'Mum does long division for fun. On holiday.'), L('cordelia_penny', 'The copier ate an invoice. I consider it a critic.'),
      L('cordelia_penny', 'Bruno paid us in pastry again. I am not complaining.'), L('cordelia_penny', 'Somebody claimed a robot as office equipment. I admire the nerve.'), L('cordelia_penny', 'If Nils sighs twice, check the second column.'),
      L('cordelia_penny', 'Snow day. Half our clients will "lose" their receipts in it.', 'weather:snow'), L('cordelia_penny', 'You have a DOOR now. I am fine. I am completely fine.', 'level:>=3'),
      L('nils_ledger', 'Add it once. Slowly.'), L('nils_ledger', 'Out by a sum that divides by nine: two digits have changed places.'), L('nils_ledger', 'Out by a round hundred: somebody was tired.'),
      L('nils_ledger', 'The machine and I are the same age. It is in better repair.'), L('nils_ledger', 'A ruler under the line you are reading. Always.'), L('nils_ledger', 'I do not own an eyeshade.'),
      L('nils_ledger', 'Fog on the bay. Good ledger weather.', 'weather:fog'), L('nils_ledger', 'Fifty-four and forty-five. I think of it most days.', 'flag:acc_arc_done'),
      L('bruno_baker', 'I brought the box! Also a small second box.'), L('bruno_baker', 'Is bread a business expense if I eat it?'), L('bruno_baker', 'Forms make my hands sweat. Dough never does.'),
      L('bruno_baker', 'The croissants are for the floor. The big one is for the accountant.'), L('bruno_baker', 'I wrote it on a flour bag. Is a flour bag a receipt?'), L('bruno_baker', 'The bank smiled at me. With teeth! Because of you.', 'flag:acc_arc_done'),
      L('bruno_baker', 'Four in the morning I get up. And still the forms win.'),
    ],
    texts: {
      acc_cordelia_hi: { from: 'cordelia_penny', after: 3, text: 'Cordelia. Nils looked at your first tape for a full minute and then put it down without a sound. Nobody here has ever seen that.' },
      acc_bruno_thanks: { from: 'bruno_baker', after: 6, text: 'Bruno! I slept. A whole night. Because my box is with you. Friday there is a loaf with your name on. Do not let Cordelia near it.' },
      acc_nils_ruler: { from: 'nils_ledger', after: 5, text: 'Nils. The ruler is boxwood, 1961. Under the line you are reading. You have a window now: do not look out of it during the close.' },
      acc_coda: { from: 'agatha_penny', on: 'promoted:4', text: 'Partner. The glass still says Penny. The chair at the table says you. April is coming. Eat properly. - Agatha' },
    },
  }),
};
