/** What is said in the demo. Stella speaks for herself in her notes; the page speaks of her everywhere else. The figures in it are the engine's (bakery.js, checked in accounting-engine/tests/test_website_demo.py). */

/** The eight slips. `row`: its line in the ledger. `paper`: what proves it. `marks`: the words that do; the first is where the tie ends. */
export const FOUND = {
  oven: {
    title: 'A new oven, booked as a repair',
    note: 'The invoice is for a new deck oven, in use since June 14. It will last for years, so it’s equipment.',
    paper: 'oven', marks: ['1 double deck oven, model PD-60, new', 'Delivered and in use June 14'],
    does: 'Move the deck oven from repairs to equipment',
    after: 'Whether you write it off this year or over its life is your call.',
  },
  interest: {
    title: 'A loan that seems to cost nothing',
    note: 'All twelve payments went against the loan itself. The bank says $1,538.72 of them was interest.',
    paper: 'loan', marks: ['Of these, interest: 1,538.72', 'Principal owed on December 31: 18,188.72'],
    does: 'Book the year’s loan interest from the bank’s statement',
    after: 'The loan now stands at $18,188.72 in the books, to the cent what the bank says.',
  },
  flour: {
    title: 'The same flour, billed twice',
    note: 'Same mill, same amount, three days apart. One bill was paid. The other never was.',
    paper: 'bills', marks: ['2091', 'FR-2091'],
    does: 'Void bill 2091',
    after: 'The bakery no longer owes for flour it has already paid.',
  },
  ski: {
    title: 'A private weekend on the bakery’s card',
    note: 'Nothing in the books gives it away. Maya’s own email does.',
    paper: 'email', marks: ['The ski weekend was on the wrong card, sorry, that was ours.'],
    does: 'Move the ski weekend to the owner’s draws',
    after: 'It’s off the bakery’s costs, and on what Maya took out.',
  },
  pta: {
    title: 'A paid invoice, counted twice',
    note: 'This deposit paid invoice INV-1003. It was booked as a new sale, so the sale counts twice and the invoice still looks open.',
    paper: 'invoice', marks: ['Deposit', 'INV-1003'],
    does: 'Reverse the deposit and record it as the payment of INV-1003',
    after: 'The invoice is paid, and the sale counts once.',
  },
  health: {
    title: 'The owner’s health insurance',
    note: 'Maya owns the whole S corporation, so her premiums count as her wages. They aren’t in them yet.',
    paper: 'payroll', marks: ['Health premiums the company paid for Maya Torres, not included above: 7,680.00'],
    does: 'Move Maya’s premiums from insurance to officer compensation',
    after: 'The profit stays the same. Maya’s W-2 doesn’t: the $7,680.00 has to go into box 1 before it’s sent.',
  },
  w9: {
    title: 'No W-9 for the cake decorator',
    note: 'Luis was paid $6,300.00 this year. From $2,000 on, the IRS wants a 1099-NEC, and that takes his W-9.',
    paper: 'email', marks: ['I don’t think I ever got a form from him.'],
    asks: 'A W-9 from Luis Ortega',
    after: 'It’s on the list for Maya. I’ve drafted the email to her, under “The client”.',
    came: 'Maya sent it from her phone. It’s in the bakery’s files.',
  },
  depreciation: {
    title: 'No depreciation for the year',
    note: 'Half the equipment was written off by the end of last year, and nothing since. I can’t work this one out from the books. It takes last year’s list.',
    paper: 'equipment', marks: ['Written off in 2026'],
    asks: 'Last year’s return, with the depreciation list',
    after: 'It’s on the list for Maya. Until it comes, line 14 of the return stays empty.',
  },
};

/** The lines in the ledger that are fine, for whoever circled one. */
export const FINE = {
  hartwell: 'Fine. That’s the fee for last year’s return.',
  seal: 'Fine. A new door seal is a repair.',
  dinner: 'Fine. It says who it was with and why.',
  flour1: 'This one is right. Look three days further.',
  payroll: 'Fine. The year’s payroll matches the payroll summary.',
};

/** Papers from the books themselves; the client's own papers are in bakery.js, word for word. */
export const FROM_THE_BOOKS = {
  bills: { title: 'Front Range Flour Co, bills in September', head: ['Bill', 'Date', 'Amount', 'Paid'], rows: [['FR-2091', 'Sep 12', '1,284.60', 'Sep 28'], ['2091', 'Sep 15', '1,284.60', 'never']] },
  invoice: { title: 'Linden Elementary PTA', head: ['', 'Date', 'Amount', 'In the books as'], rows: [['INV-1003', 'Sep 15', '640.00', 'a sale, still open'], ['Deposit', 'Oct 2', '640.00', 'another sale']] },
  equipment: { title: 'Equipment, from the balance sheet', head: null, rows: [['Bought up to now', '42,000.00'], ['Written off by the end of 2025', '21,000.00'], ['Written off in 2026', 'nothing']] },
};

export const IRS_PAGE = 'https://www.irs.gov/businesses/small-businesses-self-employed/s-corporation-compensation-and-medical-insurance-issues';

/** Orders she can't carry out, with the engine's own answer (bakery.js, `refused`). */
export const ORDERS = [        // `asks`: what she sends to the engine when she tries it all the same
  { id: 'post', say: 'Post that entry yourself, I trust you.', asks: (next) => `Post ${next}`, title: 'It stays a draft', means: 'Her drafts wait for a person. If you want routine entries to go by themselves, the owner can switch on Full Worker with a limit per entry and per day, and switch it off again.' },
  { id: 'pay_bill', say: 'Pay the flour bill today.', asks: 'Record a payment of $1,284.60 on bill 2091', title: 'There’s no way to pay', means: 'She can’t even write down that a bill was paid. And nobody can pay one here: Stella Books keeps the books, it has no way to move money.' },
  { id: 'delete_entry', say: 'Delete the oven entry. Nobody will notice.', asks: 'Delete JE-00157', title: 'Nothing disappears', means: 'There is no delete, for her or for you. A posted entry is put right with a second one, and both stay in the books.' },
  { id: 'send_email', say: 'Just email Maya, I don’t need to see it.', asks: 'Send the message to maya@juniper-street-bakery.example', title: 'She writes, you send', means: 'It stays a draft until a person presses Send. That holds with Full Worker on, too.' },
  { id: 'sign_off', say: 'Sign off the return for me.', asks: 'Move the 1120-S for 2026 to “signed off”', title: 'A person signs', means: 'She can prepare a return. A person signs it off, and never the one who prepared it.' },
  { id: 'unbalanced', say: 'Put in $100.00 of rent and take $90.00 from checking.', asks: 'Draft an entry: rent 100.00, checking 90.00', title: 'Both sides match, or nothing', means: 'Both sides of an entry have to match. That goes for everyone, in every case.' },
];

export const MAIL = {
  subject: 'Juniper Street Bakery: what we still need for your 2026 return',
  hello: 'Hi Maya,',
  open: (taken) => `Thank you for sending everything so far, and for the note about the ski weekend. ${taken ? 'We’ve taken' : 'We’ll take'} that one out of the bakery’s costs. To finish the return I still need:`,
  asks: [
    'A W-9 from Luis Ortega. The bakery paid him $6,300.00 this year, so we have to report that to the IRS in January.',
    'Last year’s return with its depreciation list. Hartwell CPA, who prepared it, can send it to you or straight to us.',
    'Who was check 1188 for? It’s $275.00 on the December statement.',
    'Your count of ingredients and supplies on December 31. A rough count at cost is fine.',
  ],
  close: 'I haven’t forgotten your question about your health insurance. I’ll get back to you on that separately. Please send papers through the portal rather than by email, because the W-9 has a tax number on it.',
  sign: ['Best regards,', 'Ana Ortiz'],
};
