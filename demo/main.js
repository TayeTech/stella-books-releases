/** Puts the demo together: the desk with its folder tabs, and the piece of it that stands at the top of the page. */
import { html, render, useEffect, useRef } from '../vendor/htm-preact.js';
import { SLIPS, change, effect, formLines, money, profit, whole } from './model.js';
import { go, now, posted, settle, settledCount, useDemo } from './store.js';
import { Count, Sheet, Tick, Tie, glide, inSight, notePress, useNarrow } from './parts.js';
import { Books } from './books.js';
import { Return } from './return.js';
import { Asking, askAbout } from './asking.js';
import { Client } from './client.js';
import { Limits, Record } from './limits.js';

const TABS = [['books', 'The books', Books], ['return', 'The return', Return], ['ask', 'Ask her', Asking], ['client', 'The client', Client], ['limits', 'Her limits', Limits], ['record', 'The record', Record]];

/** The profit, and which of the eight are settled. It rolls whenever the visitor posts something. */
function Tally() {
  const s = useDemo();
  const sum = profit(posted(s)), moved = sum - profit();
  if (useNarrow()) {
    return html`<div class="tally-bar"><p>Profit for 2026<small>${settledCount(s)} of 8 settled</small></p><p class="tally-sum" aria-live="polite"><${Count} value=${sum} /></p></div>`;
  }
  return html`<div class="tally">
    <p>The bakery’s profit for 2026</p>
    <p class="tally-sum" aria-live="polite"><${Count} value=${sum} /></p>
    <p class="tally-eight"><span class="eight" aria-hidden="true">${SLIPS.map((id) => html`<i class=${s.settled[id] ? 'is-done' : ''}></i>`)}</span>
      <span>${settledCount(s)} of 8 settled${moved ? `, ${change(moved)}` : ''}</span></p>
  </div>`;
}

let byLink = false;       // an address opened the scene, and scrolls there itself (toDesk)

function Demo() {
  const s = useDemo();
  const { chapter } = s;
  const narrow = useNarrow();
  const tabs = useRef(null);
  const desk = useRef(null);
  const first = useRef(true);
  const pressed = useRef(false), was = useRef(chapter);
  const Scene = TABS.find(([id]) => id === chapter)[2];
  useEffect(() => {
    const open = tabs.current.querySelector('[aria-selected="true"]');
    tabs.current.scrollTo({ left: open.offsetLeft - 24, behavior: glide() });
    if (first.current) { first.current = false; return; }
    if (byLink) { byLink = false; return; }
    history.replaceState(null, '', `#demo-${chapter}`);
    const top = desk.current.getBoundingClientRect().top;       // on a phone the button at the end of a scene is far below the next one's start
    if (top < 0 || top > window.innerHeight * 0.6) desk.current.scrollIntoView({ block: 'start', behavior: glide() });
  }, [chapter]);
  useEffect(() => {       // what was pressed can be gone now: go on from the heading of what came instead, not from the top of the page
    const moved = was.current !== chapter;
    was.current = chapter;
    if (!pressed.current || document.activeElement !== document.body) return;
    const head = (!moved && document.querySelector('#desk .slip h3')) || document.querySelector('#desk .page h3');
    if (!head) return;
    head.tabIndex = -1;
    head.focus({ preventScroll: true });
  }, [s]);
  const keys = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const at = TABS.findIndex(([id]) => id === chapter);
    go(TABS[(at + step + TABS.length) % TABS.length][0]);
    requestAnimationFrame(() => tabs.current.querySelector('[aria-selected="true"]')?.focus());
  };
  return html`
    <div class="demo-head">
      <div><h2 id="demo-title">Take the accountant’s chair</h2>
        <p class="demo-lede">Juniper Street Bakery is made up, and it comes with the app: a year of books, five papers, a return due March 15, and eight things that are wrong. Stella has looked. You decide.</p></div>
      ${!narrow && html`<${Tally} />`}
    </div>
    <div class="desk-anchor" ref=${desk}>
      ${narrow && html`<${Tally} />`}
      <div class="tabs" role="tablist" aria-label="The bakery" ref=${tabs} onKeyDown=${keys}>
        ${TABS.map(([id, name]) => html`<button type="button" role="tab" key=${id} id=${`tab-${id}`} aria-controls="desk" aria-selected=${chapter === id} tabindex=${chapter === id ? 0 : -1} onClick=${() => go(id)}>${name}</button>`)}
      </div>
      <div class=${`desk scene-${chapter}`} id="desk" role="tabpanel" aria-labelledby=${`tab-${chapter}`} key=${chapter} onClickCapture=${(e) => { pressed.current = true; notePress(e); }}><${Scene} /></div>
    </div>`;
}

/** At the top of the page: one line of the return, the paper behind it, and the first decision. */
function Hero() {
  const s = useDemo();
  const narrow = useNarrow();
  const done = s.settled.oven === 'posted';
  const on = useRef(null), pressed = useRef(false);
  useEffect(() => { if (done && pressed.current) on.current.focus({ preventScroll: true }); }, [done]);       // the button that was pressed is gone
  const f = formLines(posted(s)), was = formLines();
  const read = (form, n) => (n === '22' ? form.income : form.lines.find((l) => l.line === n).printed);
  const row = (n, words) => {
    const a = read(f, n), b = read(was, n);
    return html`<li class=${n === '9' ? 'is-open' : ''}><span class="n">${n}</span><span class="t">${words}</span><span class="v">${a !== b && html`<s><span class="sr">before: </span>${whole(b)}</s><span class="sr">, now </span>`}<${Count} value=${a} show=${whole} /></span>
      <span class="by" data-tie=${n === '9' ? 'from' : undefined}>${n === '9' && html`<${Tick} size=${22} />`}</span></li>`;
  };
  return html`<div class="hero-set">
    <div class="hero-form"><p><b>Form 1120-S</b><span>U.S. Income Tax Return for an S Corporation</span></p>
      <ul>${row('7', 'Compensation of officers')}${row('8', 'Salaries and wages')}${row('9', 'Repairs and maintenance')}${row('11', 'Rents')}${row('22', 'Ordinary business income')}</ul></div>
    <div class="hero-paper"><${Sheet} name="oven" marks=${['1 double deck oven, model PD-60, new', 'Delivered and in use June 14']} /></div>
    <div class="slip hero-slip">
      ${done
        ? html`<h2><${Tick} size=${26} /> Posted</h2><p>Line 9 is ${whole(read(f, "9"))} now, and the year’s profit ${money(profit(posted(s)))}. ${settledCount(s) < 8 ? `That leaves ${8 - settledCount(s)} to look at.` : 'All eight are settled.'}</p>
            <div class="slip-do"><a class="act" href="#demo" ref=${on}>Go on with the bakery</a></div>`
        : html`<h2><${Tick} size=${26} /> That’s an oven, not a repair</h2><p>It will last for years, so it belongs with the equipment.</p>
            <div class="slip-do"><button type="button" class="act" onClick=${() => { pressed.current = true; settle('oven'); }}>Move it</button></div>`}
    </div>
    <${Tie} id="hero" side="right" gap=${narrow ? 10 : 24} delay=${500} />
  </div>`;
}

/** An address such as #demo-return or #demo-ask-letter opens that scene. Says where it led. */
function open() {
  const [, id, question] = /^#demo-([a-z]+)(?:-([a-z]+))?$/.exec(location.hash) ?? [];
  if (!TABS.some(([t]) => t === id)) return null;
  if (question) askAbout(question);
  if (now().chapter !== id) { byLink = true; go(id); }
  return { question };
}
/** To the desk, and on to her answer where that is below the screen, once they are drawn. */
const toDesk = (led) => led && setTimeout(() => {
  document.querySelector('.desk-anchor').scrollIntoView({ block: 'start', behavior: 'instant' });
  if (led.question) inSight(document.querySelector('.said'));
}, 50);

export function start() {
  const root = document.getElementById('demo-root');
  const led = open();
  byLink = false;       // nothing is drawn yet: the first drawing is of this scene
  root.replaceChildren();
  render(html`<${Demo} />`, root);
  render(html`<${Hero} />`, document.getElementById('hero-desk'));
  window.addEventListener('hashchange', () => toDesk(open()));
  toDesk(led);
}
