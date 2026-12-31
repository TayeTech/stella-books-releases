/** The client: Stella's email waits for a person, and Maya answers from her phone. What she sends lands in the firm's own files. */
import { html, useEffect, useRef, useState } from '../vendor/htm-preact.js';
import { MAIL } from './words.js';
import { go, phone, send, useDemo } from './store.js';
import { Side, glide, inSight, useNarrow } from './parts.js';

const NEEDS = ['A W-9 from Luis Ortega', 'Last year’s return, with the depreciation list', 'Your count of ingredients on December 31'];

const W9 = ({ small }) => html`<div class=${`w9 ${small ? 'small' : ''}`} aria-hidden="true"><b>Form W-9</b><span>Luis Ortega</span><i></i><i></i><i class="num"></i><em>Luis Ortega</em></div>`;

function Phone() {
  const { mail } = useDemo();
  const next = useRef(null);
  useEffect(() => { if (mail !== 'draft' && mail !== 'sent') next.current?.focus({ preventScroll: true }); }, [mail]);
  const inside = {
    draft: html`<div class="lock"><p class="clock">3:14</p><p>Maya’s phone</p></div>`,
    sent: html`<div class="lock"><p class="clock">3:14</p><p>Maya’s phone</p>
      <button type="button" class="notice" onClick=${() => phone('opened')}><b>Ortiz CPA</b><span>What we still need for your 2026 return</span><small>Press to open the portal</small></button></div>`,
    opened: html`<div class="portal"><h4 tabindex="-1" ref=${next}>Juniper Street Bakery, Inc.</h4><p class="with">Your portal with Ortiz CPA</p>
      <div class="box"><b>What Ortiz CPA needs from you</b><ul>${NEEDS.map((n, i) => html`<li><span>${n}</span>${i === 0
        ? html`<button type="button" class="up is-next" onClick=${() => phone('camera')}>Upload</button>` : html`<span class="up" aria-hidden="true">Upload</span>`}</li>`)}</ul></div>
      <div class="box"><b>Your tax returns</b><p>1120-S, 2026 <span class="pill">Being prepared</span></p></div></div>`,
    camera: html`<div class="camera"><${W9} /><p>W-9, Luis Ortega</p><button type="button" class="shoot" ref=${next} onClick=${() => phone('arrived')}>Send this photo</button></div>`,
    arrived: html`<div class="portal"><h4 tabindex="-1" ref=${next}>Juniper Street Bakery, Inc.</h4><p class="with">Your portal with Ortiz CPA</p>
      <div class="box"><b>What Ortiz CPA needs from you</b><ul>${NEEDS.slice(1).map((n) => html`<li><span>${n}</span><span class="up" aria-hidden="true">Upload</span></li>`)}</ul><p class="sent">Already sent: ${NEEDS[0]}.</p></div>
      <div class="box"><b>Files you sent</b><p>W-9 Luis Ortega.jpg</p></div></div>`,
  }[mail];
  return html`<div class="phone" role="group" aria-label="Maya’s phone"><div class="screen" key=${mail}>${inside}</div></div>`;
}

function Letter({ folded }) {
  const { mail, settled, skiThen } = useDemo();
  if (folded) return html`<div class="mail folded"><p class="mail-to"><b>${MAIL.subject}</b></p><div class="mail-do"><span class="stamp posted">Sent by you</span></div></div>`;
  return html`<div class="mail">
    <p class="mail-to"><span>To</span> maya@juniper-street-bakery.example</p>
    <p class="mail-to"><span>Subject</span> <b>${MAIL.subject}</b></p>
    <div class="mail-body"><p>${MAIL.hello}</p><p>${MAIL.open(mail === 'draft' ? settled.ski === 'posted' : skiThen)}</p><ol>${MAIL.asks.map((a) => html`<li>${a}</li>`)}</ol><p>${MAIL.close}</p><p>${MAIL.sign[0]}<br />${MAIL.sign[1]}</p></div>
    <div class="mail-do">${mail === 'draft'
      ? html`<button type="button" class="act" onClick=${send}>Send</button><span>Drafted by Stella. Nothing goes out until you press Send.</span>`
      : html`<span class="stamp posted">Sent by you</span>`}</div>
  </div>`;
}

export function Client() {
  const { mail } = useDemo();
  const narrow = useNarrow();
  const desk = useRef(null);
  const [way, setWay] = useState(null);
  const arrived = mail === 'arrived';
  useEffect(() => {       // the whole of Maya's phone is in sight while it is her turn; on a phone the letter folds up first and hers comes up from below
    if (mail === 'draft') return;
    const hers = desk.current.parentElement.querySelector('.phone');
    if (!narrow) inSight(hers);
    else if (mail === 'opened' || mail === 'camera') hers.scrollIntoView({ block: 'end', behavior: glide() });
    else desk.current.scrollIntoView({ block: 'start', behavior: glide() });
  }, [mail]);
  useEffect(() => {
    if (!arrived || !desk.current) return undefined;
    const root = desk.current.parentElement;
    const measure = () => {
      const at = (sel) => { const r = root.querySelector(sel)?.getBoundingClientRect(), o = root.getBoundingClientRect(); return r && { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height }; };
      const from = at('.phone'), to = at('.arrived-file');
      if (!from || !to) return;
      setWay(narrow ? `M${from.x + from.w / 2} ${from.y + 60} C${from.x + from.w + 30} ${from.y - 60} ${to.x + to.w + 40} ${to.y + 120} ${to.x + 60} ${to.y + to.h / 2}`
        : `M${from.x + from.w / 2} ${from.y + 260} C${from.x - 60} ${from.y + 40} ${to.x + to.w + 40} ${to.y - 40} ${to.x + to.w - 30} ${to.y + to.h / 2}`);
    };
    measure();
    return undefined;
  }, [arrived, narrow]);
  return html`
    <div class="page" ref=${desk}>
      <div class="page-top"><h3>${{ draft: 'What’s missing, only Maya can send', sent: 'Now look at Maya’s phone', opened: 'Maya’s side, on her phone', camera: 'Maya’s side, on her phone', arrived: 'It’s in the bakery’s files' }[mail]}</h3>
        <p>${arrived ? 'Straight from her phone to your computer, encrypted on the way and on the disk. The company behind Stella Books never sees it.'
          : 'Stella has written the email. She left out the ski weekend, because Maya has already explained it.'}</p></div>
      ${arrived ? html`<div class="files">
        <p class="files-head">Files and requests</p>
        <ul>
          <li class="arrived-file"><${W9} small /><span><b>W-9 Luis Ortega.jpg</b><small>added just now by Maya Torres</small></span></li>
          ${['Email from Maya about 2026.pdf', 'IRS letter about Form 941.pdf', 'Payroll summary 2026.pdf', 'Oven invoice.pdf', 'Loan statement 2026.pdf'].map((f) => html`<li><span class="page-icon" aria-hidden="true"></span><span>${f}</span></li>`)}
        </ul>
        <p class="files-head">Still to come</p>
        <ul class="todo"><li class="is-done"><i></i> <span>${NEEDS[0]}</span></li><li><i></i> <span>${NEEDS[1]}</span></li><li><i></i> <span>${NEEDS[2]}</span></li></ul>
      </div>` : html`<${Letter} folded=${narrow && mail !== 'draft'} />`}
      <div class="page-foot"><button type="button" class=${arrived ? 'act' : 'plain'} onClick=${() => go('limits')}>${arrived ? 'Now try to get her to misbehave' : 'Skip ahead'}</button></div>
    </div>
    <${Side} class="phone-side"><${Phone} />
      ${mail === 'opened' && html`<p class="aside">The first time, she confirms her email and sets up two-step sign-in.</p>`}
    <//>
    ${way && arrived && html`<div class="courier" aria-hidden="true" style=${`offset-path:path("${way}")`}><${W9} small /></div>`}`;
}
