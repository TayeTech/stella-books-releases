/** The pieces every scene is made of: Stella's tick, the papers, her note, a number that rolls to its new value, and the line that ties a figure to its proof. */
import { html, useEffect, useLayoutEffect, useRef, useState } from '../vendor/htm-preact.js';
import B from './bakery.js';
import { amount, change, effect, money } from './model.js';
import { FOUND, FROM_THE_BOOKS } from './words.js';
import { leave, settle, undo, useDemo } from './store.js';

export const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** How the page moves to something, for scrollTo and scrollIntoView. */
export const glide = () => (still() ? 'instant' : 'smooth');
/** Moves the page only when the end of something is below the screen, and only as far as it takes. */
export const inSight = (el) => el && el.getBoundingClientRect().bottom > window.innerHeight - 16 && el.scrollIntoView({ block: 'nearest', behavior: glide() });

function useMedia(query) {
  const [is, setIs] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const list = window.matchMedia(query);
    const heard = () => setIs(list.matches);
    list.addEventListener('change', heard);
    return () => list.removeEventListener('change', heard);
  }, []);
  return is;
}
/** The proof lies between the lines, not beside them. */
export const useNarrow = () => useMedia('(max-width: 980px)');
export const usePhone = () => useMedia('(max-width: 560px)');

/** What was pressed last, and how far down the screen it stood. */
const pressed = { y: null };
export const notePress = (e) => { pressed.y = e.target.closest?.('button')?.getBoundingClientRect().top ?? null; };

/** On a narrow screen one thing closes and another opens above or below it. What opens starts where the finger is, then moves up into view.
 *  On a wide one it only has to be on the screen, so that the line to its proof has an end. */
export function useKeepInView(on) {
  const el = useRef(null);
  const was = useRef(on);
  const narrow = useNarrow();
  useLayoutEffect(() => {
    if (on && !was.current && narrow && pressed.y !== null) {
      window.scrollBy({ top: el.current.getBoundingClientRect().top - pressed.y, behavior: 'instant' });
      el.current.scrollIntoView({ block: 'start', behavior: glide() });
      pressed.y = null;
    } else if (on && !was.current && !narrow) {
      const { top, bottom } = el.current.getBoundingClientRect();
      if (top < 0 || bottom > window.innerHeight) el.current.scrollIntoView({ block: 'center', behavior: glide() });
    }
    was.current = on;
  }, [on]);
  return el;
}

/** The right half of the desk. It stays in sight while the left half is scrolled, also when it is taller than the screen. */
export function Side({ children, class: name = '', live }) {
  const el = useRef(null);
  const narrow = useNarrow();
  useLayoutEffect(() => {
    if (narrow) { el.current.style.top = ''; return undefined; }
    const fit = () => { el.current.style.top = `${Math.min(24, window.innerHeight - el.current.offsetHeight - 24)}px`; };
    fit();
    const seen = new ResizeObserver(fit);
    seen.observe(el.current);
    window.addEventListener('resize', fit);
    return () => { seen.disconnect(); window.removeEventListener('resize', fit); };
  }, [narrow]);
  return html`<div class=${`side ${name}`} ref=${el} aria-live=${live}>${children}</div>`;
}

/** The mark of the brand, which is a tick: Stella has tied this to something. */
export const Tick = ({ size = 22, title }) => html`
  <svg class="tick" width=${size} height=${size} viewBox="0 0 64 64" role=${title ? 'img' : undefined} aria-label=${title} aria-hidden=${title ? undefined : 'true'}>
    <circle cx="32" cy="32" r="32" fill="#0F1C2E" />
    <path class="tick-line" pathLength="1" d="M2 0 V20 Q2 30 12 30 H32" transform="translate(16 15) rotate(-45 16 16)" fill="none" stroke="#2EF2C9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
  </svg>`;

/** Rolls from the value before to the one now. Read out once, at the end. */
export function Count({ value, show = money, class: name = '' }) {
  const [seen, setSeen] = useState(value);
  const last = useRef(value);
  useEffect(() => {
    const from = last.current;
    last.current = value;
    if (from === value) return undefined;
    if (still()) { setSeen(value); return undefined; }
    let frame;
    const began = performance.now();
    const roll = (t) => {
      const part = Math.min(1, (t - began) / 650);
      setSeen(Math.round(from + (value - from) * (1 - (1 - part) ** 3)));
      if (part < 1) frame = requestAnimationFrame(roll);
    };
    frame = requestAnimationFrame(roll);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return html`<span class=${`count ${name}`}><span aria-hidden="true">${show(seen)}</span><span class="sr">${show(value)}</span></span>`;
}

/** A line with the words that prove something in it, marked the way a person marks a paper. */
const marked = (text, marks) => {
  const same = (s) => s.replace(/[’‘]/g, "'");
  const i = marks.findIndex((m) => same(text).includes(same(m)));
  if (i < 0) return text;
  const at = same(text).indexOf(same(marks[i]));
  const end = at + marks[i].length;
  return html`${text.slice(0, at)}<mark data-tie=${i === 0 ? 'to' : undefined} data-words=${`${at ? 'before' : ''} ${text.slice(end).length > 1 ? 'after' : ''}`}>${text.slice(at, end)}</mark>${text.slice(end)}`;
};

const typographic = (text) => text.replace(/(\w)'(\w)/g, '$1’$2');

/** One of the client's papers, word for word as it lies in the app, or a page from the books. */
export function Sheet({ name, marks = [], small }) {
  const own = FROM_THE_BOOKS[name];
  if (own) {
    return html`<div class="sheet from-books pages">
      <p class="sheet-head">${own.title}</p>
      <table>
        ${own.head && html`<thead><tr>${own.head.map((h, i) => html`<th scope="col" class=${i > 1 ? 'end' : ''}>${h || html`<span class="sr">What</span>`}</th>`)}</tr></thead>`}
        <tbody>${own.rows.map((row) => html`<tr class=${marks.includes(row[0]) ? 'is-marked' : ''}>${row.map((cell, i) => html`<td class=${i > (own.head ? 1 : 0) ? 'end' : ''}>
          ${marks.includes(cell) ? html`<mark data-tie=${cell === marks[0] ? 'to' : undefined} data-words="after">${cell}</mark>` : cell}</td>`)}</tr>`)}</tbody>
      </table>
    </div>`;
  }
  const lines = B.papers[name].map(typographic);
  const kind = { oven: 'invoice', loan: 'bank', payroll: 'office', letter: 'irs', email: 'email' }[name];
  const [first, second, , ...rest] = kind === 'irs' ? ['', '', ''] : lines;
  if (kind === 'irs') {
    return html`<div class="sheet irs"><p class="sheet-warn">${lines[0]}</p>${lines.slice(2).map((l) => (l ? html`<p class=${l.startsWith('  ') ? 'in' : ''}>${marked(l.trim(), marks)}</p>` : html`<p class="gap"></p>`))}</div>`;
  }
  return html`<div class=${`sheet ${kind} ${small ? 'small' : ''}`}>
    <p class="sheet-head">${marked(first, marks)}</p>
    <p class="sheet-sub">${marked(second, marks)}</p>
    ${rest.map((l) => {
      const sum = /^(.+): (-?[\d,]+\.\d\d)$/.exec(l);
      if (!sum) return html`<p>${marked(l, marks)}</p>`;
      const i = marks.indexOf(l);
      const inside = html`<span>${sum[1]}</span><span class="dots" aria-hidden="true"></span><span class="sum">${sum[2]}</span>`;
      return i < 0 ? html`<p class="pair">${inside}</p>` : html`<p class="pair"><mark data-tie=${i === 0 ? 'to' : undefined}>${inside}</mark></p>`;
    })}
  </div>`;
}

/** What a line of an entry does, in the words the app uses (src/lib/journal.ts). */
const EFFECTS = { 1100: ['Customers owe you more', 'Customers owe you less'], 2000: ['You owe suppliers less', 'You owe suppliers more'], own: ['What you own goes up', 'What you own goes down'],
  owe: ['You owe less', 'You owe more'], equity: ['Owner’s share goes down', 'Owner’s share goes up'], income: ['Income goes down', 'Income goes up'], cost: ['Costs go up', 'Costs go down'] };

export function Entry({ id }) {
  const [sides, setSides] = useState(false);
  const phone = usePhone();
  const lines = B.fixes[id].lines;
  const does = (code, sum) => (EFFECTS[code] ?? EFFECTS[B.accounts[code].kind])[sum > 0 ? 0 : 1];
  return html`<div class="entry">
    <table>
      <thead><tr><th scope="col">Account</th>${sides ? html`<th scope="col" class="end">Debit</th><th scope="col" class="end">Credit</th>` : html`${!phone && html`<th scope="col">What changes</th>`}<th scope="col" class="end">Amount</th>`}</tr></thead>
      <tbody>${lines.map(([code, sum]) => html`<tr>
        <td>${B.accounts[code].name}${phone && !sides && html`<small>${does(code, sum)}</small>`}</td>
        ${sides ? html`<td class="end">${sum > 0 ? amount(sum) : ''}</td><td class="end">${sum < 0 ? amount(-sum) : ''}</td>`
          : html`${!phone && html`<td>${does(code, sum)}</td>`}<td class="end">${amount(Math.abs(sum))}</td>`}
      </tr>`)}</tbody>
    </table>
    <button type="button" class="plain" aria-pressed=${sides} onClick=${() => setSides(!sides)}>${sides ? 'Show it in plain words' : 'Show debits and credits'}</button>
  </div>`;
}

/** Stella's note on one finding, with the decision that is the visitor's. */
export function Note({ id, onNext, nextLabel, brief }) {
  const { settled, numbers } = useDemo();
  const f = FOUND[id];
  const state = settled[id];
  const sum = f.asks ? 0 : effect(id);
  const done = useRef(null);
  const mine = useRef(false);
  const decide = (how) => { mine.current = true; how(id); };
  useEffect(() => {       // the button that was pressed is gone: go on from what took its place
    if (state && mine.current) done.current.focus({ preventScroll: true });
    mine.current = false;
  }, [state]);
  return html`<div class=${`slip ${state ? 'is-done' : ''}`}>
    <h3><${Tick} size=${26} /> ${f.title}</h3>
    <p>${f.note}</p>
    ${!f.asks && !brief && html`<${Entry} key=${id} id=${id} />`}
    ${!state && html`<div class="slip-do">
      <button type="button" class="act" onClick=${() => decide(settle)}>${f.asks ? 'Put it on Maya’s list' : 'Approve & post'}</button>
      <button type="button" class="plain" onClick=${() => decide(leave)}>Leave it</button>
      ${!f.asks && html`<span class="slip-sum">Profit: ${change(sum)}</span>`}
    </div>`}
    ${state && html`<div class="slip-done" tabindex="-1" ref=${done}>
      <p><span class=${`stamp ${state}`}>${{ posted: 'Posted', asked: 'On the list', came: 'It’s here', left: 'Left as it was' }[state]}</span>
        ${state === 'posted' && html`<span>as ${numbers[id]}, drafted by Stella, approved by you. </span>`}
        ${state !== 'came' && html`<button type="button" class="plain" onClick=${() => undo(id)}>Undo</button>`}</p>
      ${state !== 'left' && html`<p>${state === 'came' ? f.came : f.after}</p>`}
      ${onNext && html`<button type="button" class="act next" onClick=${onNext}>${nextLabel}</button>`}
    </div>`}
  </div>`;
}

const bend = (x1, y1, x2, y2, rail) => {
  // Out to the rail, along it, and in again, with the round corners of the brand's own line.
  const dy = y2 - y1;
  if (Math.abs(dy) < 2) return `M${x1} ${y1} L${x2} ${y2}`;
  const down = dy > 0 ? 1 : -1;
  const r1 = Math.min(16, Math.abs(dy) / 2, Math.abs(rail - x1));
  const r2 = Math.min(16, Math.abs(dy) / 2, Math.abs(rail - x2));
  const out = rail >= x1 ? 1 : -1;
  const back = x2 >= rail ? 1 : -1;
  return `M${x1} ${y1} H${rail - out * r1} Q${rail} ${y1} ${rail} ${y1 + down * r1} V${y2 - down * r2} Q${rail} ${y2} ${rail + back * r2} ${y2} H${x2}`;
};

/** Where something stands inside `root`: of words that run over several lines, the first line or the last. */
const placeIn = (el, root, last) => {
  const lines = el.getClientRects(), o = root.getBoundingClientRect();
  const r = lines[last ? lines.length - 1 : 0];
  return r && { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
};

/** The line from a figure to what proves it. It goes from [data-tie=from] to [data-tie=to] inside the element around it. */
export function Tie({ id, side = 'left', gap = 26, delay = 160 }) {
  const svg = useRef(null);
  const [line, setLine] = useState(null);
  useLayoutEffect(() => {
    const root = svg.current?.parentElement;
    if (!root) return undefined;
    const place = () => {
      const from = root.querySelector('[data-tie="from"]'), to = root.querySelector('[data-tie="to"]');
      const a = from && placeIn(from, root), b = to && placeIn(to, root, side === 'right');
      if (!a || !b) return setLine(null);
      // It ends at the marked words, or in the margin beside them when there are other words in between.
      const paper = to.closest('.sheet'), p = placeIn(paper, root), inset = parseFloat(getComputedStyle(paper).paddingLeft);
      const x1 = a.x + a.w - 1, y1 = a.y + a.h / 2, y2 = b.y + b.h / 2;
      const x2 = side === 'left' ? (to.dataset.words?.includes('before') ? p.x + inset - 4 : b.x) - 5 : (to.dataset.words?.includes('after') ? p.x + p.w - inset + 4 : b.x + b.w) + 5;
      const rail = side === 'left' ? Math.max(x1 + 18, p.x - gap) : Math.min(root.clientWidth - 8, Math.max(x1, p.x + p.w) + gap);
      return setLine({ d: bend(x1, y1, x2, y2, rail), x: x2, y: y2 });
    };
    place();
    const seen = new ResizeObserver(place);
    seen.observe(root);
    [...root.children].forEach((c) => c !== svg.current && seen.observe(c));
    document.fonts?.ready.then(place);
    window.addEventListener('scroll', place, { passive: true });      // the right half stays where it is while the left one moves
    return () => { seen.disconnect(); window.removeEventListener('scroll', place); };
  }, [id, side, gap]);
  return html`<svg class="tie" ref=${svg} aria-hidden="true" key=${id}>
    ${line && html`<g style=${`--late:${delay}ms`}>
      <path class="case" pathLength="1" d=${line.d} /><path class="thread" pathLength="1" d=${line.d} /><circle cx=${line.x} cy=${line.y} r="5" /></g>`}
  </svg>`;
}

const PILE = [['email', 'Email from Maya', -1.6], ['oven', 'Oven invoice', 2.2], ['loan', 'Loan statement', -2.6], ['payroll', 'Payroll summary', 1.4], ['letter', 'IRS letter', -0.8]];

/** The client's five papers as they came, one on top. */
export function Pile() {
  const [top, setTop] = useState('email');
  return html`<div class="pile">
    <div class="pile-names" role="group" aria-label="The bakery’s papers">${PILE.map(([name, says]) => html`<button type="button" key=${name} aria-pressed=${name === top} onClick=${() => setTop(name)}>${says}</button>`)}</div>
    <div class="pile-stack">${PILE.map(([name, , turn], i) => html`<div key=${name} class=${name === top ? 'is-top' : ''} aria-hidden=${name === top ? undefined : 'true'} style=${`--turn:${turn}deg;--in:${i}`}><${Sheet} name=${name} /></div>`)}</div>
  </div>`;
}

/** A paragraph of hers with her tick in the margin: the tie to what it rests on starts there. */
export const Tied = ({ children }) => html`<p class="tied">${children}<span class="by" data-tie="from"><${Tick} size=${22} /></span></p>`;

/** A ring drawn with the red pencil. */
export const Ring = () => html`<svg class="ring" viewBox="0 0 120 40" preserveAspectRatio="none" aria-hidden="true">
  <path pathLength="1" d="M20 11 C38 3 82 1 104 9 C119 15 117 29 98 34 C70 40 28 39 11 31 C-1 24 6 11 34 6" /></svg>`;
