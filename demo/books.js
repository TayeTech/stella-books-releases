/** The books: a page of the bakery's ledger. First the visitor circles what looks wrong, then Stella lays the proof beside it. */
import { html, useEffect, useRef } from '../vendor/htm-preact.js';
import B from './bakery.js';
import { SLIPS, amount, count, day, money, profit } from './model.js';
import { FINE, FOUND } from './words.js';
import { circle, go, look, nextOpen, posted, settleAll, settledCount, show, useDemo } from './store.js';
import { Note, Pile, Ring, Sheet, Side, Tick, Tie, glide, useKeepInView, useNarrow } from './parts.js';

/** Biggest effect first; on a phone, where the proof opens between the lines, from the top of the page to the bottom. */
const DOWN_THE_PAGE = [...B.rows.map((r) => r.id).filter((id) => SLIPS.includes(id)), 'depreciation'];
const order = (narrow) => (narrow ? DOWN_THE_PAGE : SLIPS);
const text = (row) => row.text.replace(/^Bill (\S+) - /, 'Bill $1, ').replace(/(\w)'(\w)/g, '$1’$2');
const account = (row) => (row.id === 'payroll' ? 'Payroll, three accounts' : B.accounts[row.account].name);

/** A finding with its proof and Stella's note: beside the ledger on a wide screen, between its lines on a phone. */
function Proof({ id }) {
  const s = useDemo();
  const f = FOUND[id];
  const next = nextOpen(s, id, order(useNarrow()));
  return html`
    <div class="proof" key=${id}><${Sheet} name=${f.paper} marks=${f.marks} /></div>
    <${Note} key=${`note-${id}`} id=${id} onNext=${() => (next ? show(next) : go('return'))} nextLabel=${next ? `Next: ${FOUND[next].title[0].toLowerCase()}${FOUND[next].title.slice(1)}` : 'See the return'} />`;
}

const SCORE = ['None of them yet', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'All seven'];

function Before({ narrow }) {
  const { circled } = useDemo();
  return html`
    <div class="page-top">
      <h3>Which of these would you question?</h3>
      <p>Twelve lines from the bakery’s ${B.entries} entries. Circle what looks wrong to you, or let Stella go first.</p>
    </div>
    <ul class="ledger" aria-label="Lines from the ledger">
      ${B.rows.map((row) => {
        const on = circled.includes(row.id);
        return html`<li key=${row.id}><button type="button" class="row" aria-pressed=${on} onClick=${() => circle(row.id)}>
          <span class="when">${day(row.date)}</span>
          <span class="what">${text(row)}<small>${account(row)}${row.times > 1 ? ', every month' : ''}</small></span>
          <span class="much">${on && html`<${Ring} />`}${amount(row.amount)}</span>
        </button></li>`;
      })}
    </ul>
    <div class="page-foot">
      <button type="button" class="act" onClick=${() => look(order(narrow))}>${circled.length ? 'Compare with Stella' : 'Let Stella look'}</button>
      ${circled.length > 0 && html`<span>${circled.length} circled</span>`}
    </div>`;
}

const DECIDED = { posted: 'Posted', asked: 'On the list for Maya', came: 'Maya has sent it', left: 'Left as it was' };

/** One line of the ledger once Stella has looked: a slip opens its proof, a line that is right only says so when it was circled. */
function Line({ id, row, late, narrow }) {
  const { circled, open, settled } = useDemo();
  const on = open === id;
  const el = useKeepInView(on);
  const ring = circled.includes(id) && html`<${Ring} />`;
  if (!SLIPS.includes(id)) {
    return html`<li class="row fine"><span class="when">${day(row.date)}</span><span class="what">${text(row)}${ring && html`<small class="told">${FINE[id]}</small>`}</span>
      <span class="much">${ring}${amount(row.amount)}</span><span class="by"></span></li>`;
  }
  return html`<li ref=${el} class=${`found ${on ? 'is-open' : ''} ${settled[id] ?? ''}`}>
    <button type="button" class="row" aria-current=${on ? 'true' : undefined} onClick=${() => show(id)}>
      <span class="when">${row ? day(row.date) : 'Dec 31'}</span>
      <span class="what">${row ? text(row) : html`<i>Nothing booked: depreciation for ${B.year}</i>`}<small>${FOUND[id].title}</small></span>
      <span class="much">${ring}${row ? amount(row.amount) : ''}<span class="sr">. ${DECIDED[settled[id]] ?? 'Not decided yet'}</span></span>
      <span class="by" style=${`--late:${late * 90}ms`} data-tie=${on ? 'from' : undefined}><${Tick} /></span>
    </button>
    ${on && narrow && html`<div class="split"><${Proof} id=${id} /></div>`}
  </li>`;
}

function After({ narrow }) {
  const s = useDemo();
  const { circled } = s;
  const caught = circled.filter((id) => SLIPS.includes(id)).length;
  const open = SLIPS.length - settledCount(s);
  const head = useRef(null);
  useEffect(() => {
    head.current.focus({ preventScroll: true });
    if (narrow || head.current.getBoundingClientRect().top < 0) document.querySelector('.desk-anchor').scrollIntoView({ block: 'start', behavior: narrow ? 'instant' : glide() });       // the button stood at the end of the page
  }, []);
  return html`
    <div class="page-top">
      <h3 tabindex="-1" ref=${head}>${!open ? 'All eight are settled' : circled.length ? `${SCORE[caught]}${caught && caught < 7 ? ' of the seven on this page' : ''}. Stella has eight` : 'Eight things, each with its proof'}</h3>
      <p>${open ? 'Plain checks find seven of them, without any AI. The ski weekend took reading Maya’s email.'
        : html`The year’s profit went from ${money(profit())} to <b>${money(profit(posted(s)))}</b>.`}</p>
    </div>
    <ul class="ledger" aria-label="What Stella found in the ledger">
      ${[...B.rows, null].map((row) => {
        const id = row?.id ?? 'depreciation';
        return html`<${Line} key=${id} id=${id} row=${row} late=${Math.max(0, DOWN_THE_PAGE.indexOf(id))} narrow=${narrow} />`;
      })}
    </ul>
    <div class="page-foot">
      ${open
        ? html`<button type="button" class="plain" onClick=${settleAll}>Settle ${open === SLIPS.length ? 'all' : 'the other'} ${count(open)} at once</button>`
        : html`<button type="button" class="act" onClick=${() => go('return')}>See the return</button>`}
    </div>`;
}

export function Books() {
  const { looked, open } = useDemo();
  const narrow = useNarrow();
  return html`
    <div class="page">${looked ? html`<${After} narrow=${narrow} />` : html`<${Before} narrow=${narrow} />`}</div>
    ${(!narrow || !looked) && html`<${Side}>${looked ? html`<${Proof} id=${open} />` : html`<p class="side-say">Five papers came with the books.</p><${Pile} />`}<//>`}
    ${looked && html`<${Tie} id=${`books-${open}`} side=${narrow ? 'right' : 'left'} gap=${narrow ? 12 : 26} />`}`;
}
