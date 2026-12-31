/** Ask her: four questions, each with what she looked at. The answers follow the books: put the oven right and June has another story. */
import { html, useEffect, useRef, useState } from '../vendor/htm-preact.js';
import { amount, money, monthName, months } from './model.js';
import { IRS_PAGE } from './words.js';
import { ask, go, posted, useDemo } from './store.js';
import { Sheet, Side, Tie, Tied, inSight, still, useNarrow } from './parts.js';

const june = (fixed) => months(fixed)[5].result;

const QUESTIONS = {
  health: {
    say: 'Can the bakery deduct Maya’s health insurance? Look it up.', short: 'whether the bakery can deduct Maya’s health insurance',
    steps: ['Looked up “S corporation shareholder health insurance premiums” on IRS.gov', 'Read “S corporation compensation and medical insurance issues”, IRS.gov', 'Read “Payroll summary 2026.pdf”'],
    answer: (fixed) => html`<${Tied}><b>Yes, as wages.</b> Maya owns more than 2% of an S corporation, so the premiums the bakery pays for her are part of her pay. They go into <span class="cite">box 1 of her W-2</span>, and the bakery deducts them as wages.<//>
      <p>They stay out of boxes 3 and 5 if the plan covers all employees, or a class of them. Maya may then be able to deduct them on her own return.</p>
      <p>${fixed.includes('health') ? 'In the books her $7,680.00 is part of her pay now. Her W-2 has to say so too, before it goes out.' : 'Her $7,680.00 isn’t in her wages yet, so that has to be put right before the W-2 goes out.'}</p>`,
    proof: () => html`<div class="sheet web"><p class="web-from">irs.gov</p><p class="sheet-head">S corporation compensation and medical insurance issues</p>
      <p>What the page says, in short: premiums for a shareholder with more than 2% are <mark data-tie="to" data-words="before after">wages in box 1 of Form W-2</mark>, and the corporation deducts them.</p>
      <p class="web-link"><a href=${IRS_PAGE} target="_blank" rel="noopener">Read it at the IRS</a><span>Reviewed there on March 3, 2026</span></p></div>
      <${Sheet} name="payroll" small />`,
  },
  june: {
    say: 'Why did June lose money?', short: 'why June lost money',
    steps: ['Profit and loss by month', 'Journal entries of June', 'Read “Oven invoice.pdf”'],
    answer: (fixed) => (fixed.includes('oven')
      ? html`<${Tied}><b>It didn’t, now that the oven is where it belongs.</b> June made <span class="cite">${money(june(fixed))}</span>.<//>
        <p>Before, the books showed a loss of ${money(Math.abs(june([])))}, because the whole $9,800.00 oven was counted as a repair in one month.</p>`
      : html`<${Tied}><b>On paper it lost <span class="cite">${money(Math.abs(june(fixed)))}</span>.</b> $9,800.00 of June’s costs is the new oven, booked as a repair all at once.<//>
        <p>Without it June made ${money(june(['oven']))}, an ordinary month. Move the oven to equipment and the month is right. I have the entry ready for you.</p>`),
    proof: (fixed) => html`<${Months} fixed=${fixed} />`,
  },
  letter: {
    say: 'There’s an IRS letter in the files. What does it want?', short: 'what the IRS letter wants',
    steps: ['Read “IRS letter about Form 941.pdf”', 'Payroll taxes, April to June', 'Bank lines still waiting'],
    answer: () => html`<${Tied}><b><span class="cite">$412.17</span> for the second quarter’s Form 941</b>, paid or answered by November 28. That day has passed, so the answer should go out this week.<//>
      <p>Don’t have Maya pay yet. The books show $2,313.36 of payroll tax for those months, but not when it went to the IRS. Get the confirmations from her payroll company first.</p>
      <p>I’ve drafted your answer. It asks the IRS for its list of deposits and doesn’t claim a payment nobody has seen.</p>`,
    proof: () => html`<${Sheet} name="letter" marks=${['an amount due of 412.17', 'Please pay by 2026-11-28']} />`,
  },
  owed: {
    say: 'Who still owes the bakery money?', short: 'who still owes the bakery money',
    steps: ['Who owes us, and how late', 'Bank lines still waiting'],
    answer: (fixed) => html`<p><b>Mesa Coffee Roasters, $2,480.00.</b> It was due December 20, so it’s ten days late.</p>
      <${Tied}>Harbor Events’ $1,450.00 is still open in the books, but the money is there: <span class="cite">it reached the bank</span> on December 3 and waits to be matched to INV-1004.<//>
      ${!fixed.includes('pta') && html`<p>The school’s PTA looks as if it owed $640.00. It doesn’t: it paid on October 2, and that was booked as a new sale.</p>`}`,
    proof: () => html`<div class="sheet from-books days"><p class="sheet-head">Checking 4471, lines still waiting</p><table><tbody>
      <tr><td>Dec 2</td><td>ADOBE *CREATIVE CLOUD</td><td class="end">−22.99</td></tr>
      <tr class="is-marked"><td>Dec 3</td><td><mark data-tie="to" data-words="before after">HARBOR EVENTS ACH PMT INV1004</mark></td><td class="end">1,450.00</td></tr>
      <tr><td>Dec 4</td><td>XCEL ENERGY PAYMENT</td><td class="end">−388.17</td></tr>
      <tr><td>Dec 7</td><td>COMCAST BUSINESS 8155</td><td class="end">−129.99</td></tr></tbody></table><p class="more">and eight more</p></div>`,
  },
};

/** The result of each month, June in front. */
function Months({ fixed }) {
  const all = months(fixed), was = months([]);
  const [at, setAt] = useState(5);
  const top = 760000, low = -820000, high = 150, w = 100 / 12;
  const y = (v) => ((top - v) / (top - low)) * high;
  const shown = all[at];
  return html`<div class="sheet from-books months">
    <p class="sheet-head">What each month made, ${fixed.includes('oven') ? 'with the oven as equipment' : 'as booked'}</p>
    <p class="months-now" data-tie="to" data-words="before after"><b>${monthName(`${shown.month}-01`)}</b> ${money(shown.result)}</p>
    <div class="plot" onMouseLeave=${() => setAt(5)}>
      <svg viewBox=${`0 0 100 ${high}`} preserveAspectRatio="none" aria-hidden="true">
        ${all.map((m, i) => {
          const zero = y(0), end = y(m.result), before = y(was[i].result);
          return html`<g key=${m.month}>
            ${i === 5 && fixed.includes('oven') && html`<rect class="was" x=${i * w + 1.1} width=${w - 2.2} y=${zero} height=${before - zero} />`}
            <rect class=${`bar ${i === at ? 'is-on' : ''}`} x=${i * w + 1.1} width=${w - 2.2} y=${Math.min(zero, end)} height=${Math.max(1, Math.abs(end - zero))} />
          </g>`;
        })}
        <line x1="0" x2="100" y1=${y(0)} y2=${y(0)} />
      </svg>
      <div class="hits" aria-hidden="true">${all.map((m, i) => html`<span key=${m.month} onMouseEnter=${() => setAt(i)} onClick=${() => setAt(i)}></span>`)}</div>
    </div>
    ${fixed.includes('oven') && html`<p class="was-say">As booked: ${money(was[5].result)}</p>`}
    <p class="axis" aria-hidden="true">${all.map((m) => html`<span>${monthName(`${m.month}-01`)[0]}</span>`)}</p>
    <table class="sr"><caption>Result of each month in dollars</caption><tbody>${all.map((m) => html`<tr><th scope="row">${monthName(`${m.month}-01`)}</th><td>${amount(m.result)}</td></tr>`)}</tbody></table>
  </div>`;
}

/** Puts one of the four to her, also from elsewhere on the page. */
export const askAbout = (id) => QUESTIONS[id] && ask(id, QUESTIONS[id].short);

/** A question, what she does about it one step after another, then the answer. `follow`: it was put to her here, so the page keeps up with it. */
function Said({ q, fresh, follow, onDone }) {
  const { steps, say, answer } = QUESTIONS[q];
  const [done, setDone] = useState(fresh && !still() ? 0 : steps.length + 1);
  const fixed = posted(useDemo());
  const finished = done > steps.length;
  const el = useRef(null);
  useEffect(() => {
    if (follow) inSight(el.current);
    if (finished) { onDone(q); return undefined; }
    const later = setTimeout(() => setDone(done + 1), done ? 520 : 260);
    return () => clearTimeout(later);
  }, [done]);
  return html`<div class="said" ref=${el}>
    <p class="mine"><span class="sr">You: </span>${say}</p>
    <ul class="did">${steps.slice(0, done).map((step) => html`<li key=${step}>${step}</li>`)}</ul>
    ${finished ? html`<div class="hers"><span class="sr">Stella: </span>${answer(fixed)}</div>` : html`<p class="busy">Stella is working…</p>`}
  </div>`;
}

export function Asking() {
  const s = useDemo();
  const narrow = useNarrow();
  const q = s.talk;
  const [ready, setReady] = useState(q);         // the question whose papers lie on the desk
  const fresh = useRef(false), follow = useRef(false);
  const fixed = posted(s);
  const put = (id) => {
    if (id === q) { inSight(document.querySelector('.said')); return; }       // it is on the page already, or she is at it
    fresh.current = !s.asked.includes(id); follow.current = true;
    setReady(null);
    askAbout(id);
  };
  return html`
    <div class="page talk">
      <div class="page-top"><h3>Ask her about the bakery</h3><p>In the app you ask in your own words. On this page she has four answers with her, and what each one rests on.</p></div>
      <div class="chips" role="group" aria-label="Questions to ask">
        ${Object.keys(QUESTIONS).map((id) => html`<button type="button" key=${id} aria-pressed=${id === q} onClick=${() => put(id)}>${QUESTIONS[id].say}</button>`)}
      </div>
      <div aria-live="polite">${q && html`<${Said} key=${q} q=${q} fresh=${fresh.current} follow=${follow.current} onDone=${setReady} />`}</div>
      ${narrow && q && ready === q && html`<div class="split">${QUESTIONS[q].proof(fixed)}</div>`}
      <div class="page-foot"><button type="button" class=${s.asked.length ? 'act' : 'plain'} onClick=${() => go('client')}>Write to the client</button></div>
    </div>
    ${!narrow && html`<${Side}>${q && ready === q ? html`<div class="proof" key=${q}>${QUESTIONS[q].proof(fixed)}</div>` : html`<p class="empty-desk">${q ? 'She’s looking for the papers.' : 'What she reads for you lies here.'}</p>`}<//>`}
    ${q && ready === q && html`<${Tie} id=${`ask-${q}-${fixed.join('')}`} side=${narrow ? 'right' : 'left'} gap=${narrow ? 10 : 26} />`}`;
}
