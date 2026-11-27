// A project card: name, what it is, its field, its stars. A light runs round
// the border in the project's colour.

import { HALF, edgeLight, frame, text, textWidth } from './kit.mjs';
import { icon } from './icons.mjs';
import { C } from './palette.mjs';

export function drawCard({ name, blurb, tag, tint }, stars, index, { freeze } = {}) {
  const H = 78;
  const count = stars.toLocaleString('en-US');
  const sx = HALF - 12 - textWidth(count);
  const body = `${icon('repo', 12, 11, tint, 14)}
${text(32, 11, name, { fill: tint })}
${text(12, 33, blurb, { fill: C.muted })}
<circle class="a ping" style="--d:${-index * 0.6}s" cx="16" cy="61" r="3.2" fill="none" stroke="${tint}" stroke-width="1" opacity="0"/>
<circle cx="16" cy="61" r="3.2" fill="${tint}"/>
${text(26, 54, tag)}
<g class="a twinkle">${icon('star-fill', sx - 16, 55, C.yellow, 12)}</g>
${text(sx, 54, count, { fill: C.fg })}
${edgeLight(HALF, H, tint, { delay: index * 1.25 })}`;
  const css = `.twinkle{transform-box:fill-box;transform-origin:center;animation:twinkle 3.2s ease-in-out infinite;animation-delay:calc(${-index * 0.8}s - var(--t,0s))}
@keyframes twinkle{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.25) rotate(72deg)}}`;
  return frame({ width: HALF, height: H, label: `${name}: ${blurb}. ${tag}. ${count} stars.`, css, body, freeze });
}
