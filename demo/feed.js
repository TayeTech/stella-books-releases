/** Bank lines of a made-up studio, for people who keep their own books: a suggestion with a reason on each, and the visitor approves. */
import { html, render, useRef, useState } from '../vendor/htm-preact.js';
import { money } from './model.js';
import { Count, Tick } from './parts.js';

const LINES = [
  // The engine's own words (accounting-engine/tests/test_website_demo.py). Only a person books a line that is several things, one at a time.
  { id: 'stripe', day: 'Nov 3', bank: 'STRIPE TRANSFER ST-8812', sum: 347558, fee: 10442, single: true, what: 'Harbor Dental and Juno Yoga paid you',
    why: 'INV-0042 and INV-0043 come to exactly this amount once Stripe has kept its usual 2.9% + $0.30 of each, $104.42 in all.' },
  { id: 'adobe', day: 'Nov 4', bank: 'ADOBE *CREATIVE CLOUD', sum: -5999, what: 'Software and subscriptions', why: 'It comes every month, and last month it went here.' },
  { id: 'delta', day: 'Nov 9', bank: 'DELTA AIR 0062384', sum: -41260, what: 'Travel', why: 'An airline ticket. You put Delta under Travel in October.' },
  { id: 'comcast', day: 'Nov 12', bank: 'COMCAST BUSINESS 8155', sum: -12999, what: 'Phone and internet', why: 'The studio’s internet bill.' },
  { id: 'sq', day: 'Nov 15', bank: 'SQ *JMR LLC', sum: -8600, what: null, why: 'The bank’s words don’t say what this was. Was it for the business?' },
];

function Feed() {
  const [done, setDone] = useState({});
  const list = useRef(null);
  const settle = (id, how) => setDone((d) => ({ ...d, [id]: how }));
  const press = (id, how, at) => {
    settle(id, how);
    requestAnimationFrame(() => [...list.current.querySelectorAll('li button')].find((b) => Number(b.closest('li').dataset.at) >= at)?.focus({ preventScroll: true }));
  };
  const sure = LINES.filter((l) => l.what && !l.single && !done[l.id]);
  const left = LINES.filter((l) => !done[l.id]).length;
  const booked = LINES.filter((l) => done[l.id] === 'Approved');
  const income = booked.reduce((s, l) => s + (l.sum > 0 ? l.sum + (l.fee ?? 0) : 0), 0);
  const costs = booked.reduce((s, l) => s + (l.sum < 0 ? -l.sum : l.fee ?? 0), 0);
  return html`<div class="feed-card">
    <div class="feed-top"><div><h3>Bank lines, Linden Design Studio</h3><p aria-live="polite">${left ? `${left} ${left === 1 ? 'line waits' : 'lines wait'} for you` : 'All sorted. Each one is in the books with your approval.'}</p></div>
      ${sure.length > 0 && html`<button type="button" class="plain" onClick=${() => sure.forEach((l) => settle(l.id, 'Approved'))}>Approve the ${sure.length === 1 ? 'sure one' : `${sure.length} sure ones`}</button>`}</div>
    <ul ref=${list}>${LINES.map((l, i) => html`<li key=${l.id} data-at=${i} class=${done[l.id] ? 'is-done' : l.what ? '' : 'unsure'}>
      <p class="feed-line"><span>${l.day}</span><b>${l.bank}</b><span class=${l.sum < 0 ? 'out' : 'in'}>${money(l.sum)}</span></p>
      <div class="feed-says"><${Tick} size=${20} /><p><b>${l.what ?? 'Not sure'}</b>${l.why}</p>
        ${done[l.id] ? html`<span class="stamp posted">${done[l.id]}</span>`
          : l.what ? html`<button type="button" class="act" aria-label=${`Approve ${l.bank}`} onClick=${() => press(l.id, 'Approved', i + 1)}>Approve</button>`
            : html`<span class="two"><button type="button" class="act" onClick=${() => press(l.id, 'Approved', i + 1)}>Yes, business</button><button type="button" class="act light" onClick=${() => press(l.id, 'Owner’s draw', i + 1)}>Personal</button></span>`}</div>
    </li>`)}</ul>
    <dl><div><dt>Income</dt><dd><${Count} value=${income} /></dd></div><div><dt>Costs</dt><dd><${Count} value=${costs} /></dd></div><div><dt>Profit</dt><dd><${Count} value=${income - costs} /></dd></div></dl>
  </div>`;
}

export const feed = (root) => root && render(html`<${Feed} />`, root);
