// accountant.js — the ACCOUNTANT at Penny & Co. (421 Park St, first floor; data: story/newjobs/_accountant.js). Worker C, round 2.
//
// DESIGN. The fantasy: other people's shoeboxes become books that balance. Core loop at your desk: the shoebox (every receipt to its column, and the ones that are
// not the client's back in the box) and the tape (add it once, add it right). Tier 2 (Bookkeeper) is the craft: the ledger that will not balance (find the one line
// where debit and credit disagree) and the invoice against the order (the one field somebody changed). Tier 3 (Senior accountant) happens in YOUR OWN OFFICE with the
// door shut: the month-end close, step by step in the only order that works, and the reserve (how much of a good year must be put aside before anybody spends it).
import { pick, dial, order as inOrder, paper, officeShift, officeGoals, K, R, box, INK, GOOD, BAD, GOLD, T } from './_office_kit.js';
import { withBye } from './_librarian_base.js';

const SHOPS = [['HARBOR CABS', 'RIDE TO CLIENT', 'TRAVEL'], ['BAY RAIL', 'RETURN TICKET', 'TRAVEL'], ['SLICE OF HEAVEN', 'LUNCH, CLIENT', 'MEALS'], ['BEAN & GONE', 'COFFEE X 6', 'MEALS'], ['PAPER MOON', 'ENVELOPES', 'OFFICE'], ['NEST & WIRE', 'DESK LAMP', 'OFFICE'],
  ['TOY GALAXY', 'ROBOT, BIRTHDAY', 'NOT OURS'], ['THE BLUE HERON', 'ROUND, FRIDAY', 'NOT OURS'], ['PIXEL HUT', 'PRINTER INK', 'OFFICE'], ['FERRY LINE', 'CAR DECK', 'TRAVEL'], ['SUNNYSIDE CAFE', 'BREAKFAST MTG', 'MEALS'], ['KICKS', 'TRAINERS', 'NOT OURS']];
const COLS = ['TRAVEL', 'MEALS', 'OFFICE', 'NOT OURS'], money = v => '$' + v.toFixed(2);

function receipts(E, ctx) {
  const L = K.shuffle(SHOPS.slice());
  return pick(E, { n: ctx.level >= 3 ? 5 : 4, time: 10, cap: 'Read the receipt. Which column does it belong in?',
    make(i) { const s = L[i % L.length]; return { s, amt: K.irnd(4, 90) + K.pick([0, .5, .25, .95]), opts: COLS.map((c, k) => ({ r: [3 + k * 44, 91, 42, 15], label: c, ok: c === s[2] })) }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#8a6a4a'); paper(g, 46, 14, 88, 70); T(g, r.s[0], 90, 20, INK, { align: 'c' }); R(g, 52, 28, 76, 1, '#b8b0a0'); T(g, r.s[1], 52, 36, '#5a5248'); T(g, 'TOTAL', 52, 62, INK); T(g, money(r.amt), 128, 60, INK, { align: 'r', s: 2 }); for (let x = 46; x < 134; x += 4) R(g, x, 83, 2, 2, '#8a6a4a'); },
    good: r => r.s[2] === 'NOT OURS' ? 'BACK IN THE SHOEBOX' : r.s[2] + '. RIGHT.', bad: r => 'THAT ONE IS ' + r.s[2] });
}

function tape(E, ctx) {
  const n = ctx.level >= 2 ? 4 : 3;
  return pick(E, { n: 3, time: 14, cap: 'Add the tape. Tap the right total.',
    make() { const a = []; for (let k = 0; k < n; k++) a.push(K.irnd(2, 48) * 5 + (ctx.level >= 3 ? K.pick([0, 1, 2]) : 0)); const sum = a.reduce((x, y) => x + y, 0), wrong = K.shuffle([sum + 10, sum - 10, sum + 5, sum + 100]).slice(0, 2), all = K.shuffle([sum].concat(wrong)); return { a, sum, opts: all.map((v, k) => ({ r: [100, 30 + k * 22, 60, 17], label: '$' + v, ok: v === sum })) }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#4a5a6a'); box(g, 16, 76, 70, 26, '#c8c0b0'); R(g, 22, 80, 58, 8, '#2a3a2a'); T(g, '= ?', 76, 81, '#7ae08a', { align: 'r' }); paper(g, 24, 12, 54, 66); r.a.forEach((v, k) => { T(g, '$' + v, 72, 18 + k * 12, INK, { align: 'r' }); if (k) T(g, '+', 28, 18 + k * 12, '#8a8272'); }); R(g, 28, 18 + n * 12 - 3, 46, 1, INK); T(g, 'TOTAL', 100, 18, '#fff'); },
    good: r => '$' + r.sum + '. FIRST TIME.', bad: r => 'IT COMES TO $' + r.sum });
}

function tin(E, ctx) {
  return dial(E, { n: 3, time: 16, cap: 'Count what is in the petty cash tin. Set the total, then write it on the slip.',
    make() { const c = [K.irnd(0, 3), K.irnd(0, 3), K.irnd(1, 6), ctx.level >= 2 ? K.irnd(0, 3) : 0], target = c[0] * 10 + c[1] * 5 + c[2] + c[3] * .5; return { c, target, v: Math.max(0, Math.round(target) + K.pick([-4, -2, 3, 5])), step: ctx.level >= 2 ? .5 : 1, lo: 0, tol: 1, ok: 'SLIP' }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#4a5a6a'); box(g, 6, 14, 168, 56, '#3a4a3a'); R(g, 9, 17, 162, 50, '#2a362a'); let x = 14, y = 21; const put = (w, h, col, lab) => { if (x + w > 166) { x = 14; y += 16; } box(g, x, y, w, h, col); T(g, lab, x + w / 2, y + Math.floor((h - 5) / 2), INK, { align: 'c' }); x += w + 3; };
      for (let k = 0; k < r.c[0]; k++) put(26, 12, '#bfe0b8', '$10'); for (let k = 0; k < r.c[1]; k++) put(22, 12, '#f2d8a8', '$5'); for (let k = 0; k < r.c[2]; k++) put(13, 12, '#e8e4d8', '$1'); for (let k = 0; k < r.c[3]; k++) put(13, 9, '#d8a848', '50');
      T(g, 'IN THE TIN', 8, 76, '#cfd8e8'); T(g, '$' + r.v.toFixed(2), 8, 84, '#fff', { s: 2 }); },
    good: r => '$' + r.target.toFixed(2) + '. TIN AND SLIP AGREE.', bad: r => 'THE TIN HOLDS $' + r.target.toFixed(2) });
}

const NUMW = { 12: 'TWELVE', 15: 'FIFTEEN', 30: 'THIRTY', 40: 'FORTY', 50: 'FIFTY', 60: 'SIXTY', 80: 'EIGHTY', 90: 'NINETY' };
function cheques(E, ctx) {
  return pick(E, { n: 4, time: 11, cap: 'Bank the cheques. One cannot be banked: its words and its figures disagree. Tap it.',
    make() { const v = K.sample(Object.keys(NUMW).map(Number), 3), bad = K.irnd(0, 2), fig = v.map((x, k) => (k === bad ? x + K.pick(x >= 30 ? [10, -10, 5] : [1, 10]) : x)); return { v, fig, bad, opts: v.map((x, k) => ({ r: [8, 16 + k * 30, 164, 27], ok: k === bad })) }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#2f5a4a'); r.opts.forEach((q, k) => { const [x, y] = q.r; box(g, x, y, 164, 27, S.fb > 0 && q.ok ? '#f4c8c0' : '#eef4e8'); T(g, 'PAY PENNY & CO.', x + 4, y + 3, '#8a8272'); T(g, NUMW[r.v[k]] + ' DOLLARS ONLY', x + 4, y + 12, INK); box(g, x + 118, y + 6, 42, 15, '#fff'); T(g, '$' + r.fig[k], x + 139, y + 11, INK, { align: 'c' }); }); },
    good: () => 'CAUGHT. BACK TO THE CLIENT.', bad: r => NUMW[r.v[r.bad]] + ' IS NOT $' + r.fig[r.bad] });
}

function ledger(E, ctx) {
  const AC = ['RENT', 'FLOUR', 'WAGES', 'VAN', 'POSTAGE', 'INSURANCE', 'SALES', 'TILL FLOAT'];
  return pick(E, { n: 3, time: 16, cap: 'The books will not balance. Tap the line where the two sides disagree.',
    make() { const rows = K.sample(AC, ctx.level >= 3 ? 5 : 4).map(a => { const v = K.irnd(4, 95) * 10; return [a, v, v]; }), bad = K.irnd(0, rows.length - 1), d = K.pick(ctx.level >= 3 ? [9, -9, 90] : [100, -100, 50]); rows[bad][2] += d;
      return { rows, bad, opts: rows.map((q, k) => ({ r: [8, 30 + k * 13, 164, 12], ok: k === bad })) }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#2f5a4a'); paper(g, 6, 12, 168, 94, 'LEDGER', '#5a2f3f'); T(g, 'DEBIT', 118, 23, '#8a8272', { align: 'r' }); T(g, 'CREDIT', 168, 23, '#8a8272', { align: 'r' });
      r.rows.forEach((q, k) => { const y = 30 + k * 13; if (k % 2) R(g, 8, y, 164, 12, '#f0ead8'); T(g, q[0], 12, y + 4, INK); T(g, '$' + q[1], 118, y + 4, INK, { align: 'r' }); T(g, '$' + q[2], 168, y + 4, S.fb > 0 && k === r.bad ? BAD : INK, { align: 'r' }); }); },
    good: () => 'THERE IT IS. BALANCED.', bad: r => 'IT WAS ' + r.rows[r.bad][0] });
}

function invoice(E, ctx) {
  const IT = ['FLOUR, 25 KG', 'BOX FILES', 'ROPE, 50 M', 'PAINT, WHITE', 'LAMP OIL', 'NAPKINS'];
  return pick(E, { n: 3, time: 15, cap: 'Order on the left, invoice on the right. Tap the line they changed.',
    make() { const q = K.irnd(2, 12), u = K.irnd(3, 30), f = [['ITEM', K.pick(IT)], ['QTY', q], ['EACH', '$' + u], ['TOTAL', '$' + q * u], ['DUE', K.irnd(10, 28) + ' DAYS']], bad = K.irnd(1, 4), inv = f.map(x => x.slice());
      inv[bad][1] = bad === 1 ? q + K.pick([1, 2]) : bad === 2 ? '$' + (u + K.pick([1, 2, 5])) : bad === 3 ? '$' + (q * u + K.pick([10, u])) : (K.irnd(3, 9)) + ' DAYS';
      return { f, inv, bad, opts: f.map((x, k) => ({ r: [94, 26 + k * 14, 80, 13], ok: k === bad })) }; },
    draw(g, r, S) { R(g, 0, 9, 180, 101, '#8a6a4a'); paper(g, 4, 12, 84, 92, 'ORDER', '#3a4a6a'); paper(g, 92, 12, 84, 92, 'INVOICE', '#c0563a');
      r.f.forEach((x, k) => { const y = 26 + k * 14; T(g, x[0], 8, y, '#8a8272'); T(g, String(x[1]).slice(0, 12), 8, y + 6, INK); T(g, x[0], 96, y, '#8a8272'); T(g, String(r.inv[k][1]).slice(0, 12), 96, y + 6, S.fb > 0 && k === r.bad ? BAD : INK); }); },
    good: () => 'CAUGHT. SEND IT BACK.', bad: r => 'THE ' + r.f[r.bad][0] + ' WAS CHANGED' });
}

const STEPS = ['BANK REC', 'ACCRUALS', 'TRIAL BAL', 'REVIEW', 'LOCK'];
function close(E, ctx) {
  return inOrder(E, { n: 2, time: 20, cap: 'The month-end close: bank, accruals, trial balance, review, lock. In that order.',
    make() { const pos = K.shuffle([[8, 34], [66, 34], [124, 34], [36, 66], [96, 66]]); return { items: STEPS.map((l, k) => ({ r: [pos[k][0], pos[k][1], 50, 17], label: l })), seq: [0, 1, 2, 3, 4] }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#3b2a22'); T(g, 'MONTH-END CLOSE', 90, 14, '#e8c06a', { align: 'c' }); T(g, r.done >= 5 ? 'LOCKED' : 'NEXT: STEP ' + (r.done + 1) + ' OF 5', 90, 22, '#c8a868', { align: 'c' }); K.bar(g, 40, 94, 100, r.done / 5, GOLD); },
    good: () => 'CLOSED. ON THE DAY.', bad: () => 'BANK, ACCRUALS, TRIAL, REVIEW, LOCK' });
}

function reserve(E, ctx) {
  return dial(E, { n: 3, time: 18, cap: 'A good year. Work out the tax on the profit and set that much aside.',
    make() { const profit = K.irnd(8, 40) * 400, rate = K.pick(ctx.level >= 4 ? [15, 25, 35] : [25, 50]), target = profit * rate / 100; return { profit, rate, target, v: Math.max(0, target + K.pick([-300, -200, 200, 400])), step: 100, lo: 0, tol: 100, ok: 'SET' }; },
    draw(g, r) { R(g, 0, 9, 180, 101, '#2f5a4a'); paper(g, 8, 13, 164, 70, 'THE RESERVE', '#5a2f3f'); T(g, 'PROFIT', 14, 28, '#8a8272'); T(g, '$' + r.profit, 166, 26, INK, { align: 'r', s: 2 }); T(g, 'TAX RATE', 14, 44, '#8a8272'); T(g, r.rate + '%', 166, 42, INK, { align: 'r', s: 2 }); R(g, 14, 56, 152, 1, INK); T(g, 'SET ASIDE', 14, 64, '#8a8272'); T(g, '$' + r.v, 166, 62, '#1f6f3a', { align: 'r', s: 2 }); T(g, '$100 A STEP', 8, 96, '#cfe8d8'); },
    good: r => '$' + r.target + ' PUT BY. SAFE.', bad: r => 'IT SHOULD BE $' + r.target });
}

const SPEC = {
  job: 'accountant',
  tiers: [
    { name: 'Junior', does: 'Sort the shoebox receipts into their columns and add the tape',
      tease: [{ who: 'nils_ledger', text: 'One day you will find the line that is wrong by looking at it. It itches.' }, { who: 'cordelia_penny', text: 'Bookkeepers check invoices against orders. People change one number and hope.' },
        { who: 'agatha_penny', text: 'When you can add a tape once and trust it, I will give you a ledger.' }, { who: 'bruno_baker', text: 'Next year you do my whole book, eh? Not only the box.' }] },
    { name: 'Bookkeeper', does: 'Balance the ledger and check invoices against the orders', welcome: { by: 'nils_ledger', text: 'A ledger has two sides and one truth. I will show you where the lies hide.' },
      tease: [{ who: 'agatha_penny', text: 'The month-end close is done behind a door. I have a door in mind for you.' }, { who: 'cordelia_penny', text: 'The back office has a window. And a door. With a name on it.' },
        { who: 'nils_ledger', text: 'A senior decides the reserve. It is the one number a client argues with.' }, { who: 'agatha_penny', text: 'The back office is empty. The brass plate has no name on it. I only mention it.' }] },
    { name: 'Senior accountant', does: 'In your own office: the month-end close and the reserve', welcome: { by: 'agatha_penny', text: 'Your own office: the back office, the door with the brass plate. Shut the door for the close. Everybody does.' } },
  ],
  firstDay: { by: 'agatha_penny', hello: 'This is your desk. Your name is on it, so it is true. Today nobody hurries you.', phases: { open: 'Start with Bruno\'s shoebox. Every receipt has a column.', morning: 'Now the tape. Add it once, slowly, and believe it.', midday: 'Eat something. Numbers swim after one o\'clock.', rush: 'The afternoon pile. Box first, then the tape.', close: 'Last look, then cover the machine. Well done.' }, bye: 'A whole day and nothing lost. Tomorrow we do it again, faster.' },
  tasks: [],
  games: {
    receipts: { title: 'The Shoebox', hint: 'Tap the column the receipt belongs in.', tier: 1, teach: { by: 'cordelia_penny', lines: ['Read who it is from and what it was for.', 'Taxi and train: TRAVEL. Food: MEALS. Things: OFFICE.', 'A toy or a pub round is NOT OURS. Back in the box.'] }, make: receipts },
    tape: { title: 'Add the Tape', hint: 'Add the column. Tap the right total.', tier: 1, teach: { by: 'nils_ledger', lines: ['Add the tape top to bottom, once.', 'Three totals are offered. Only one is yours.', 'Check the last digit first: it rarely lies.'] }, make: tape },
    tin: { title: 'The Petty Cash Tin', hint: 'Count the notes and coins. Set the total.', tier: 1, teach: { by: 'agatha_penny', lines: ['Count the tens, the fives, then the ones.', 'Use - and + until the total is what you counted.', 'Then SLIP. The tin and the slip must agree.'] }, make: tin },
    cheques: { title: 'Bank the Cheques', hint: 'Tap the cheque whose words and figures disagree.', tier: 1, teach: { by: 'cordelia_penny', lines: ['Each cheque says the sum in words and in figures.', 'On two of them the words and the figures agree.', 'Tap the one where they do not. It goes back.'] }, make: cheques },
    ledger: { title: 'The Ledger', hint: 'Tap the line where debit and credit disagree.', tier: 2, teach: { by: 'nils_ledger', lines: ['Every line has a debit and a credit.', 'They must be the same number.', 'Tap the one line where they are not.'] }, make: ledger },
    invoice: { title: 'Invoice Against Order', hint: 'Tap the invoice line that does not match the order.', tier: 2, teach: { by: 'cordelia_penny', lines: ['The order is what we agreed. Left side.', 'The invoice is what they want. Right side.', 'One line was changed. Tap it.'] }, make: invoice },
    close: { title: 'The Month-End Close', hint: 'Bank, accruals, trial balance, review, lock.', tier: 3, teach: { by: 'agatha_penny', lines: ['Shut your door. The close wants quiet.', 'Bank first. Then accruals. Then the trial balance.', 'Review it. Only then lock the month.'] }, make: close },
    reserve: { title: 'The Reserve', hint: 'Profit times the rate. Set that much aside.', tier: 3, teach: { by: 'agatha_penny', lines: ['Take the profit. Take the tax rate.', 'Use - and + until SET ASIDE is the tax.', 'Then SET. The client will thank you in April.'] }, make: reserve },
  },
  shift: (level, h) => officeShift(h, { piece: 'Bruno has brought the other shoebox',
    ph: [['open', 'Coats off', 'Agatha: "Good morning. The kettle, then the books."'], ['morning', 'The morning post', 'Cordelia: "Three envelopes and a shoebox. It is always a shoebox."'], ['midday', 'Before lunch', 'Nils: "A ledger does not balance itself. I have waited."'], ['rush', 'The afternoon pile', 'Agatha: "Everybody remembers their accountant at four o\'clock."'], ['close', 'Covers on', 'Nils: "Cover the machine. It has worked harder than you."']],
    g: { a: { task: 'sort_receipts', game: 'receipts', titles: ['Bruno\'s shoebox', 'A carrier bag of receipts', 'The florist\'s envelope'] }, b: { task: 'add_tape', game: 'tape', titles: ['Add up the petty cash', 'A tape for the fishmonger', 'Tot up the week'] },
      g: { task: 'count_tin', game: 'tin', titles: ['Agatha wants the tin counted', 'Petty cash, before anybody borrows', 'The tin and the slip'] },
      h: { task: 'bank_cheques', game: 'cheques', any: 1, titles: ['Cheques for the bank', 'The morning cheques', 'Bruno has paid. Check it.'] },
      c: { task: 'balance_ledger', game: 'ledger', titles: ['The bakery ledger is out', 'Out by something, somewhere', 'Nils cannot find it either'] }, d: { task: 'check_invoice', game: 'invoice', any: 1, titles: ['An invoice from the mill', 'This invoice looks keen', 'Check it against the order'] },
      e: { task: 'month_close', game: 'close', titles: ['Month-end: shut your door'] }, f: { task: 'set_reserve', game: 'reserve', titles: ['The reserve, before they spend it'] } },
    fill: { task: 'file_papers', titles: ['File the morning', 'Papers to the cabinet', 'A quiet minute with the files'] } }),
  goals: officeGoals({ a: 'receipts', b: 'tape', c: 'ledger', d: 'invoice', e: 'close', f: 'reserve' }, { day: 'A clean day: 3 stars overall', a: 'Every receipt in its right column', b: 'Every tape right first time', lists: 'Coats off to covers on: both lists done', c: 'The ledger balanced', d: 'No changed invoice gets past you', e: 'The month closed in order', f: 'The reserve right to the hundred' }, 'open', 'close'),
  pace: 2.5,
};

const BYE = {
  cheques: ['Cordelia: "Caught. The bank would have bounced it on Friday."', 'Cordelia: "That one was fine. The wrong one is in the bag."'],
  tin: ['Agatha: "Tin and slip agree. That is all I ever ask of a tin."', 'Agatha: "Count it again. Somebody owes that tin a fiver."'],
  receipts: ['Cordelia: "Every one in its column. Bruno will not believe it."', 'Cordelia: "The robot was not a business expense. Nice try, Bruno."'],
  tape: ['Nils: "Added once, and right. That is the whole art."', 'Nils: "Add it again. Slowly. The machine does not mind."'],
  ledger: ['Nils: "There. You felt it itch, did you not?"', 'Nils: "Not that line. Both sides, every row."'],
  invoice: ['Cordelia: "Caught. They always change one number."', 'Cordelia: "That line was fine. The cheeky one got through."'],
  close: ['Agatha: "Closed, in order, on the day. Open your door again."', 'Agatha: "Bank first. Always bank first. Again next month."'],
  reserve: ['Agatha: "Put by to the hundred. They will thank you in April."', 'Agatha: "Profit times the rate. Do it on paper first."'],
};
export const order = 142;
export function init(G) { G.jobGames.register(withBye(SPEC, BYE)); }
