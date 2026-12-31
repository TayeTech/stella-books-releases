/** Where data is and where it can go (the words are in index.html, from docs/where-your-data-goes.md): draws the ways out, and the one switch that keeps the books from any AI elsewhere. */
const NS = 'http://www.w3.org/2000/svg';

/** From the edge of the computer to each place: straight across on a wide screen, down along the side on a phone. */
function way(to, home, box, stacked) {
  const y2 = to.top - box.top + (stacked ? 13 : 26);
  if (stacked) return `M14 ${home.bottom - box.top - 1} V${y2 - 10} Q14 ${y2} 24 ${y2} H${to.left - box.left - 5}`;
  const x1 = home.right - box.left - 1, x2 = to.left - box.left - 8, mid = (x1 + x2) / 2;
  const y1 = Math.min(home.bottom - box.top - 24, Math.max(home.top - box.top + 24, y2));
  const d = y2 - y1, k = Math.min(16, Math.abs(d) / 2) * Math.sign(d);
  return Math.abs(d) < 2 ? `M${x1} ${y1} H${x2}` : `M${x1} ${y1} H${mid - Math.abs(k)} Q${mid} ${y1} ${mid} ${y1 + k} V${y2 - k} Q${mid} ${y2} ${mid + Math.abs(k)} ${y2} H${x2}`;
}

export function places(root) {
  if (!root) return;
  const home = root.querySelector('.home'), toAI = root.querySelector('#to-ai');
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'ways');
  svg.setAttribute('aria-hidden', 'true');
  const ways = [...root.querySelectorAll('.away li:not(.never)')].map((li) => {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('pathLength', '1');
    svg.append(path);
    return [li, path];
  });
  root.prepend(svg);
  const draw = () => {
    const box = root.getBoundingClientRect(), h = home.getBoundingClientRect();
    const stacked = h.bottom < root.querySelector('.away').getBoundingClientRect().top + 4;
    for (const [li, path] of ways) path.setAttribute('d', way(li.getBoundingClientRect(), h, box, stacked));
  };
  new ResizeObserver(draw).observe(root);
  document.fonts?.ready.then(draw);
  root.querySelector('.toggle input').addEventListener('change', (e) => {
    const on = e.currentTarget.checked;
    for (const el of root.querySelectorAll('[data-on]')) el.textContent = on ? el.dataset.on : el.dataset.off;
    toAI.classList.toggle('is-cut', on);
    ways.find(([li]) => li === toAI)[1].classList.toggle('is-cut', on);
  });
}
