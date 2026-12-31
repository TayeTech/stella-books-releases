/** The sums behind the demo: what the bakery's books, its return and its months look like once some of the slips are put right. Whole cents, no rounding
 *  but where the form itself rounds. */
import B from './bakery.js';

export const SLIPS = ['oven', 'interest', 'flour', 'ski', 'pta', 'health', 'w9', 'depreciation'];

const LEFT_SIDE = new Set(['cost', 'own']);        // a debit makes these more, and the others less

/** Every account's balance with these slips put right. */
export function amounts(fixed = []) {
  const now = Object.fromEntries(Object.entries(B.accounts).map(([code, a]) => [code, a.amount]));
  for (const id of fixed) for (const [code, debit] of B.fixes[id]?.lines ?? []) now[code] += LEFT_SIDE.has(B.accounts[code].kind) ? debit : -debit;
  return now;
}

const total = (now, kind) => Object.entries(B.accounts).reduce((sum, [code, a]) => sum + (a.kind === kind ? now[code] : 0), 0);

export function profit(fixed = []) {
  const now = amounts(fixed);
  return total(now, 'income') - total(now, 'cost');
}

/** What one correction does to the year's profit. */
export const effect = (id) => profit([id]) - profit();

const dollars = (cents) => Math.round(cents / 100);

/** Form 1120-S, page 1: each line with its accounts, the exact amount and the whole dollars that are printed. */
export function formLines(fixed = []) {
  const now = amounts(fixed);
  const lines = B.form.map(([line, label, codes]) => {
    const exact = codes.reduce((sum, code) => sum + now[code], 0);
    return { line, label, exact, printed: dollars(exact), accounts: codes.map((code) => ({ code, name: B.accounts[code].name, amount: now[code] })).filter((a) => a.amount) };
  });
  const printed = (n) => lines.find((l) => l.line === n)?.printed ?? 0;
  const gross = printed('1a') - printed('2');
  const deductions = lines.filter((l) => Number.parseInt(l.line, 10) >= 7).reduce((sum, l) => sum + l.printed, 0);
  return { lines, gross, deductions, income: gross - deductions, draws: dollars(-now['3100']) };
}

/** The result of each month. */
export function months(fixed = []) {
  const moved = {};
  for (const id of fixed) for (const [code, debit] of B.fixes[id]?.lines ?? [])
    if (['income', 'cost'].includes(B.accounts[code].kind)) moved[B.fixes[id].month] = (moved[B.fixes[id].month] ?? 0) - debit;
  return B.months.map(([month, income, costs], i) => ({ month, result: income - costs + (moved[i + 1] ?? 0) }));
}

const plain = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const amount = (cents) => plain.format(cents / 100);
export const money = (cents) => `${cents < 0 ? '\u2212' : ''}$${amount(Math.abs(cents))}`;
export const change = (cents) => (cents === 0 ? 'no change' : `${cents < 0 ? '\u2212' : '+'}$${amount(Math.abs(cents))}`);
export const whole = (n) => (n < 0 ? `(${(-n).toLocaleString('en-US')})` : n.toLocaleString('en-US'));
const NUMBERS = ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
/** Small numbers in words, as they stand in a sentence. */
export const count = (n, first) => (first ? NUMBERS[n][0].toUpperCase() + NUMBERS[n].slice(1) : NUMBERS[n]);
const NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const day = (iso) => `${NAMES[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`;
export const monthName = (iso) => NAMES[Number(iso.slice(5, 7)) - 1];
