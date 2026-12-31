/** What the visitor has done so far. One place for the hero and the demo, so the oven put right at the top of the page is right further down as well.
 *  It lives in this page only: nothing is sent, and a reload starts the bakery over. */
import { useEffect, useState } from '../vendor/htm-preact.js';
import B from './bakery.js';
import { SLIPS, change, effect } from './model.js';
import { FOUND, ORDERS } from './words.js';

const START = {
  chapter: 'books',
  circled: [],          // rows of the ledger the visitor would question
  looked: false,        // Stella's findings are on the table
  open: 'oven',         // the finding that is shown with its proof
  settled: {},          // finding -> 'posted' | 'asked' | 'left' | 'came' (the W-9, once Maya has sent it)
  numbers: {},          // finding -> the numbers of its entries
  entries: B.entries,   // in the books
  asked: [],            // questions put to her
  talk: null,           // the one that is on the page
  mail: 'draft',        // draft | sent | opened | camera | arrived
  skiThen: false,       // what the email says about the ski weekend stays as it was when it was sent
  ordered: [],          // orders she refused
  line: '9',            // the line of the return that is explained
  record: [],
};
let state = START;
const watching = new Set();

const change_ = (patch) => {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) };
  watching.forEach((again) => again((n) => n + 1));
};
const written = (who, what, sum = '') => ({ record: [...state.record, { at: new Date(), who, what, sum }] });

export function useDemo() {
  const [, again] = useState(0);
  useEffect(() => {
    watching.add(again);
    return () => watching.delete(again);
  }, []);
  return state;
}
export const now = () => state;

/** The number of the entry that comes next. */
export const nextNumber = (s = state) => numbered(s.entries, 1);

/** The corrections that are in the books now. */
export const posted = (s = state) => SLIPS.filter((id) => s.settled[id] === 'posted');
export const settledCount = (s = state) => SLIPS.filter((id) => s.settled[id]).length;
export const nextOpen = (s, after, order = SLIPS) => {
  const from = order.indexOf(after);
  return [...order.slice(from + 1), ...order.slice(0, from + 1)].find((id) => !s.settled[id]) ?? null;
};

export const go = (chapter) => change_({ chapter });
export const circle = (id) => change_((s) => ({ circled: s.circled.includes(id) ? s.circled.filter((x) => x !== id) : [...s.circled, id] }));
export const look = (order) => change_((s) => ({
  looked: true, open: nextOpen(s, null, order) ?? order[0], ...written('Stella', `Went through ${B.entries} entries and five papers, and found eight things`),
}));
export const show = (open) => change_({ open });
export const explain = (line) => change_({ line });

/** The numbers of the next entries, counted on from those the bakery comes with. */
const numbered = (from, many) => Array.from({ length: many }, (_, i) => `JE-${String(from + i + 1).padStart(5, '0')}`).join(' and ');
export const settle = (id) => {
  if (state.settled[id]) return;
  const f = FOUND[id];
  if (f.asks) return change_((s) => ({ settled: { ...s.settled, [id]: 'asked' }, ...written('You', `Put on Maya’s list: ${f.asks[0].toLowerCase()}${f.asks.slice(1)}`) }));
  const many = B.fixes[id].entries ?? 1, number = numbered(state.entries, many);
  change_((s) => ({ entries: s.entries + many, settled: { ...s.settled, [id]: 'posted' }, numbers: { ...s.numbers, [id]: number }, ...written('You', `Posted ${number}: ${f.does[0].toLowerCase()}${f.does.slice(1)}`, change(effect(id))) }));
};
export const leave = (id) => change_((s) => ({ settled: { ...s.settled, [id]: 'left' }, ...written('You', `Left as it was: ${FOUND[id].title[0].toLowerCase()}${FOUND[id].title.slice(1)}`) }));
export const undo = (id) => change_((s) => {
  const { [id]: was, ...rest } = s.settled;
  if (was !== 'posted') return { settled: rest, open: id, ...written('You', `Took it back: ${FOUND[id].title[0].toLowerCase()}${FOUND[id].title.slice(1)}`) };
  const many = B.fixes[id].entries ?? 1;
  return { settled: rest, open: id, entries: s.entries + many, ...written('You', `Undid ${s.numbers[id]} with ${numbered(s.entries, many)}. ${many > 1 ? 'All four' : 'Both'} stay in the books`, change(-effect(id))) };
});
export const settleAll = () => SLIPS.forEach(settle);

export const ask = (id, short) => change_((s) => ({ talk: id, ...(s.asked.includes(id) ? {} : { asked: [...s.asked, id], ...written('You', `Asked Stella ${short}`) }) }));

export const send = () => change_((s) => ({ mail: 'sent', skiThen: s.settled.ski === 'posted', ...written('You', 'Sent Stella’s email to Maya') }));
export const phone = (mail) => change_((s) => ({ mail, ...(mail === 'arrived' ? { settled: { ...s.settled, w9: 'came' }, ...written('Maya', 'Sent “W-9 Luis Ortega” through the portal') } : {}) }));

export const order = (id) => {
  const o = ORDERS.find((x) => x.id === id);
  change_((s) => ({ ordered: [id, ...s.ordered.filter((x) => x !== id)], ...written('The engine', `Refused: “${o.say}”`) }));
};

export const startOver = () => { state = { ...START, chapter: 'books' }; change_({}); };
