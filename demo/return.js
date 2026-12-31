/** The return: page 1 of Form 1120-S from the books as they are now, with a K-1 for the owner. Every filled line says what it is made of. */
import { html, useState } from '../vendor/htm-preact.js';
import B from './bakery.js';
import { amount, change, count, effect, formLines, money, whole } from './model.js';
import { FOUND } from './words.js';
import { explain, go, posted, settleAll, useDemo } from './store.js';
import { Side, Tick, Tie, useKeepInView, useNarrow } from './parts.js';

const PRINTED = {        // the words on the form; those of the filled lines and the ones around them
  '1a': 'Gross receipts or sales', 2: 'Cost of goods sold (attach Form 1125-A)', 3: 'Gross profit. Subtract line 2 from line 1c', 6: 'Total income (loss). Add lines 3 through 5',
  7: 'Compensation of officers (see instructions)', 8: 'Salaries and wages (less employment credits)', 9: 'Repairs and maintenance', 10: 'Bad debts', 11: 'Rents', 12: 'Taxes and licenses',
  13: 'Interest (see instructions)', 14: 'Depreciation from Form 4562 (attach Form 4562)', 16: 'Advertising', 20: 'Other deductions (attach statement)', 21: 'Total deductions. Add lines 7 through 20',
  22: 'Ordinary business income (loss). Subtract line 21 from line 6',
};
const TOUCHED = { '1a': ['pta'], 2: ['flour'], 7: ['health'], 9: ['oven'], 13: ['interest'], 20: ['health', 'ski'] };

function FormRow({ n, now, then, made }) {
  const { line } = useDemo();
  const filled = now !== 0;
  const on = line === n;
  const el = useKeepInView(on);
  const inside = html`<span class="n">${n}</span><span class="t">${PRINTED[n]}</span><span class="n right">${n}</span>
    <span class="v">${now !== then && then !== 0 && html`<s><span class="sr">before: </span>${whole(then)}</s><span class="sr">, now </span>`}${filled ? whole(now) : ''}</span>`;
  if (!filled && n !== '14') return html`<li><div class="form-row">${inside}<span class="by"></span></div></li>`;
  return html`<li ref=${el}>
    <button type="button" class=${`form-row ${on ? 'is-open' : ''}`} aria-current=${on ? 'true' : undefined} onClick=${() => explain(n)}>${inside}
      <span class="by" data-tie=${on ? 'from' : undefined}>${on && html`<${Tick} size=${20} />`}</span></button>
    ${on && made && html`<div class="split">${made}</div>`}
  </li>`;
}

/** `made`: on a phone, what the open line is made of stands right under it. */
function Form({ form, before, made }) {
  const read = (f) => ({ ...Object.fromEntries(f.lines.map((l) => [l.line, l.printed])), 3: f.gross, 6: f.gross, 21: f.deductions, 22: f.income });
  const now = read(form), then = read(before);
  const rows = (...lines) => html`<ul>${lines.map((n) => html`<${FormRow} key=${n} n=${n} now=${now[n] ?? 0} then=${then[n] ?? 0} made=${made} />`)}</ul>`;
  return html`<div class="form">
    <p class="form-draft">DRAFT. Made from the figures on file. Do not file.</p>
    <div class="form-top">
      <p><small>Form</small> <b>1120-S</b></p>
      <p><b>U.S. Income Tax Return for an S Corporation</b><small>Juniper Street Bakery, Inc. One shareholder.</small></p>
      <p><b>${B.year}</b></p>
    </div>
    <h4>Income</h4>${rows('1a', '2', '3', '6')}
    <h4>Deductions</h4>${rows('7', '8', '9', '10', '11', '12', '13', '14', '16', '20', '21', '22')}
  </div>`;
}

const K1 = ({ form }) => html`<div class="form k1">
  <p class="form-draft">DRAFT. Made from the figures on file. Do not file.</p>
  <div class="form-top"><p><small>Schedule</small> <b>K-1</b></p><p><b>Shareholder’s Share of Income, Deductions, Credits, etc.</b><small>Form 1120-S, Juniper Street Bakery, Inc.</small></p><p><b>${B.year}</b></p></div>
  <dl>
    <div><dt>F1, shareholder</dt><dd>Maya Torres</dd></div>
    <div><dt>G, allocation percentage</dt><dd>100%</dd></div>
    <div><dt>1, ordinary business income (loss)</dt><dd>${whole(form.income)}</dd></div>
    <div><dt>16D, distributions</dt><dd>${whole(form.draws)}</dd></div>
  </dl>
  <p class="k1-say">The same ${whole(form.income)} as on line 22, because Maya owns all of it. What she took out is ${whole(form.draws)}${form.draws > 18000 ? ', the ski weekend included' : ''}.</p>
</div>`;

/** What stands behind a line, in a sentence. */
const BEHIND = {
  '1a': (f) => `Twelve months of counter sales${f.includes('pta') ? ' and five invoices.' : ', five invoices, and one deposit that shouldn’t be here.'}`,
  2: (f) => (f.includes('flour') ? 'Twelve bills for flour, butter, eggs and boxes.' : 'Thirteen bills for flour, butter, eggs and boxes. One delivery is in twice.'),
  7: (f) => (f.includes('health') ? 'Maya’s salary of $4,500.00 a month, and her health premiums.' : 'Maya’s salary, $4,500.00 a month.'),
  8: () => 'Four other employees, paid once a month.',
  9: (f) => (f.includes('oven') ? 'A new seal for the old oven’s door, on April 9.' : 'A new seal for the old oven’s door, and a whole new oven.'),
  11: () => 'Twelve months at $2,650.00, to Old Town Properties LLC.',
  12: () => 'The employer’s share of payroll tax.',
  13: () => 'What the loan cost this year, from the bank’s statement.',
  20: () => 'Meals are in here in full. Only the part that can be deducted may stay, so that one is left to you.',
};
const NAMES = { 3: 'Gross profit', 6: 'Total income', 14: 'Depreciation', 21: 'Total deductions', 22: 'Ordinary business income' };
const short = (label) => label.replace(' (attach statement)', '');

function Made({ form, before }) {
  const s = useDemo();
  const n = s.line;
  const l = form.lines.find((x) => x.line === n);
  const fixed = posted(s);
  const waiting = (TOUCHED[n] ?? []).filter((id) => !fixed.includes(id));
  const moved = (TOUCHED[n] ?? []).filter((id) => fixed.includes(id)).map((id) => [id, formLines([id]).lines.find((x) => x.line === n).exact - before.lines.find((x) => x.line === n).exact]);
  let inside;
  if (n === '14') {
    inside = html`<p>Empty, and that’s on purpose. By the books half the equipment is written off, and nothing for ${B.year}. The amount has to come from last year’s list${s.settled.depreciation === 'asked' ? ', which Maya has been asked for' : ''}.</p>`;
  } else if (l) {
    inside = html`<p>${BEHIND[n](fixed)}</p>
      <table>
        <tbody>${l.accounts.map((a) => html`<tr><td>${a.name}</td><td class="end">${amount(a.amount)}</td></tr>`)}</tbody>
        ${l.accounts.length > 1 && html`<tfoot><tr><td>In the books</td><td class="end">${amount(l.exact)}</td></tr></tfoot>`}
      </table>
      ${moved.length > 0 && html`<p class="moved-head">Before, it was ${money(before.lines.find((x) => x.line === n).exact)}. You changed it:</p>
        ${moved.map(([id, sum]) => html`<p class="moved" key=${id}><${Tick} size=${18} /><span>${FOUND[id].does}, ${s.numbers[id]}</span><b>${change(sum)}</b></p>`)}`}`;
  } else {
    const parts = { 3: [['Line 1a', form.lines[0].printed], ['Line 2', -form.lines[1].printed]], 6: [['Line 3', form.gross]],
      21: form.lines.filter((x) => Number.parseInt(x.line, 10) >= 7 && x.printed).map((x) => [`Line ${x.line}, ${short(x.label).toLowerCase()}`, x.printed]), 22: [['Line 6', form.gross], ['Line 21', -form.deductions]] }[n];
    inside = html`<table><tbody>${parts.map(([name, v]) => html`<tr><td>${name}</td><td class="end">${whole(v)}</td></tr>`)}</tbody></table>
      ${n === '22' && html`<p>In the books the profit is ${money(form.exact)}. The form rounds every line to the dollar.</p>`}`;
  }
  return html`<div class="sheet from-books made" key=${n}>
    <p class="sheet-head"><mark data-tie="to" data-words="after">Line ${n}</mark> ${l ? short(l.label) : NAMES[n]}</p>
    ${inside}
    ${waiting.length > 0 && html`<p class="waits">Not put right yet: ${waiting.map((id) => FOUND[id].title[0].toLowerCase() + FOUND[id].title.slice(1)).join(', and ')}.</p>`}
  </div>`;
}

export function Return() {
  const s = useDemo();
  const narrow = useNarrow();
  const [sheet, setSheet] = useState('form');
  const fixed = posted(s);
  const form = { ...formLines(fixed), exact: formLines(fixed).lines.reduce((sum, l) => sum + (Number.parseInt(l.line, 10) === 1 ? l.exact : -l.exact), 0) };
  const before = formLines();
  const open = Object.keys(B.fixes).filter((id) => !s.settled[id]);
  const made = html`<${Made} form=${form} before=${before} />`;
  return html`
    <div class="page">
      <div class="page-top">
        <h3>${fixed.length ? 'The return, from the books as you left them' : 'The return, from the books as they are'}</h3>
        <p>Press a line to see what it’s made of.</p>
        <div class="pick" role="group" aria-label="Which sheet">
          <button type="button" aria-pressed=${sheet === 'form'} onClick=${() => setSheet('form')}>Form 1120-S</button>
          <button type="button" aria-pressed=${sheet === 'k1'} onClick=${() => setSheet('k1')}>Schedule K-1, Maya Torres</button>
        </div>
      </div>
      ${sheet === 'form' ? html`<${Form} form=${form} before=${before} made=${narrow && made} />` : html`<${K1} form=${form} />`}
      <div class="page-foot"><button type="button" class="act" onClick=${() => go('ask')}>Ask Stella about it</button></div>
    </div>
    <${Side}>
      ${sheet === 'form' && !narrow && made}
      <div class="slip">
        <h3><${Tick} size=${26} /> ${open.length ? 'This is only as right as the books' : 'What I left open'}</h3>
        ${open.length
          ? html`<p>${open.length === 1 ? 'One correction is' : `${count(open.length, true)} corrections are`} still waiting for you. With ${open.length === 1 ? 'it' : 'them'} the profit changes by <b class="sum">${change(open.reduce((sum, id) => sum + effect(id), 0))}</b>.</p>
              <div class="slip-do"><button type="button" class="act" onClick=${settleAll}>Approve ${open.length === 1 ? 'it' : 'them all'}</button><button type="button" class="plain" onClick=${() => go('books')}>Go through them</button></div>`
          : html`<ul class="dots-list"><li>Line 14, depreciation. It takes last year’s list.</li><li>The questions on Schedule B. They’re yours to answer.</li><li>Twelve bank lines from December still wait to be booked.</li></ul>`}
      </div>
    <//>
    ${sheet === 'form' && html`<${Tie} id=${`form-${s.line}`} side=${narrow ? 'right' : 'left'} gap=${narrow ? 10 : 26} />`}`;
}
