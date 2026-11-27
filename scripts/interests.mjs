// Research interests as chips, beside a small network with signals running
// through it. Static data.

import { INTERESTS } from './config.mjs';
import { FULL, anim, frame, n, text, textWidth } from './kit.mjs';
import { icon } from './icons.mjs';
import { C } from './palette.mjs';

export function drawInterests({ freeze } = {}) {
  // ---- chips, two to a row
  const chipW = (item) => 8 + 12 + 6 + textWidth(item.text) + 9;
  let chips = '';
  let right = 0;
  [INTERESTS.slice(0, 2), INTERESTS.slice(2)].forEach((row, r) => {
    let x = 14;
    const y = 36 + r * 28;
    row.forEach((item, k) => {
      const w = chipW(item);
      const i = r * 2 + k;
      chips += `<rect x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="21" rx="10.5" fill="${C.bgDark}" stroke="${C.line}"/>
<rect class="a chip" style="--d:${n(-i * 0.9)}s" x="${x + 0.5}" y="${y + 0.5}" width="${w - 1}" height="21" rx="10.5" fill="none" stroke="${item.tint}" stroke-width="1.25" pathLength="100" stroke-dasharray="22 78" stroke-linecap="round" opacity="0" filter="url(#glow)"/>
${icon(item.icon, x + 8, y + 5, item.tint, 12)}${text(x + 26, y + 4, item.text)}`;
      x += w + 8;
    });
    right = Math.max(right, x);
  });

  // ---- a small network: four layers, a signal crossing each edge in turn
  const layers = [3, 4, 4, 2];
  const x0 = Math.max(right + 26, 356), x1 = FULL - 26, top = 30, bottom = 86;
  const node = (l, k) => [n(x0 + (l * (x1 - x0)) / (layers.length - 1)), n(top + ((k + 0.5) * (bottom - top)) / layers[l])];
  let edges = '', signals = '', nodes = '';
  let count = 0;
  layers.forEach((size, l) => {
    for (let k = 0; k < size; k++) {
      const [x, y] = node(l, k);
      nodes += `<circle class="a node" style="--d:${n(-(l * 0.7 + k * 0.31))}s" cx="${x}" cy="${y}" r="3" fill="${C.bg}" stroke="${[C.purple, C.cyan, C.green, C.claude][l]}" stroke-width="1.5"/>`;
      if (l === layers.length - 1) continue;
      for (let m = 0; m < layers[l + 1]; m++) {
        const [nx, ny] = node(l + 1, m);
        edges += `M${x} ${y}L${nx} ${ny}`;
        // every third edge carries a signal
        if (count++ % 3 === 0) signals += `<circle class="a signal" style="--dx:${n(nx - x)}px;--dy:${n(ny - y)}px;--d:${n(-(count * 0.37) % 2.8)}s" cx="${x}" cy="${y}" r="1.6" fill="${C.fg}" opacity="0" filter="url(#glow)"/>`;
      }
    }
  });
  const net = `<path d="${edges}" stroke="${C.line}" stroke-width="0.9" fill="none"/>${signals}${nodes}`;

  const css = `.chip{opacity:1;${anim('chip', 3.6, 'linear infinite')}}
@keyframes chip{to{stroke-dashoffset:-100}}
.signal{${anim('signal', 2.8, 'linear infinite')}}
@keyframes signal{0%{transform:translate(0,0);opacity:0}12%,80%{opacity:1}100%{transform:translate(var(--dx),var(--dy));opacity:0}}
.node{transform-box:fill-box;transform-origin:center;${anim('node', 2.8, 'ease-in-out infinite')}}
@keyframes node{0%,100%{transform:scale(1)}50%{transform:scale(1.35)}}`;

  return frame({
    width: FULL,
    height: 36 + 28 + 21 + 14,
    head: { icon: icon('telescope', 12, 11, C.purple, 14), text: 'research interests' },
    label: `Research interests: ${INTERESTS.map((item) => item.text).join(', ')}.`,
    css,
    body: `${chips}\n${net}`,
    freeze,
  });
}
