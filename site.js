/** stellabooks.app: the demo, the tabs, the copy buttons, the bank lines and the picture of where data goes. No tracking, no outside addresses. */
import { start } from './demo/main.js';
import { feed } from './demo/feed.js';
import { places } from './demo/places.js';

start();
feed(document.getElementById('feed'));
places(document.getElementById('places'));

for (const list of document.querySelectorAll('.switch[role="tablist"]')) {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const pick = (tab, focus) => {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    }
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => pick(tab));
    tab.addEventListener('keydown', (e) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      pick(tabs[(to + tabs.length) % tabs.length], true);
    });
  });
}

// A link to something behind another tab opens that tab first.
for (const link of document.querySelectorAll('a[data-tab]')) {
  const open = () => document.getElementById(link.dataset.tab).click();
  link.addEventListener('click', open);
  if (location.hash === link.hash) { open(); document.querySelector(link.hash).scrollIntoView(); }
}

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    const code = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Copied';
    } catch {           // no clipboard here: mark the line, so that Ctrl+C takes it
      getSelection().selectAllChildren(code);
      button.textContent = 'Press Ctrl+C';
    }
    setTimeout(() => { button.textContent = 'Copy'; }, 2500);
  });
}
