// A project card, two lines: name and stars, then its field and what it is.

import { HALF, frame, text, textWidth } from './kit.mjs';
import { icon } from './icons.mjs';
import { C } from './palette.mjs';

export function drawCard({ name, blurb, tag, tint }, stars, index, { freeze } = {}) {
  const H = 48;
  const R = HALF - 10;
  const count = stars.toLocaleString('en-US');
  const sx = R - textWidth(count);
  if (24 + textWidth(tag) + 16 > R - textWidth(blurb)) throw new Error(`${name}: the tag and the blurb do not fit on one line`);
  const body = `${icon('repo', 10, 8, tint, 13)}
${text(28, 8, name, { fill: tint })}
${icon('star-fill', sx - 15, 9, C.yellow, 11)}
${text(sx, 8, count)}
<circle class="a ping" style="--d:${-index}s" cx="16" cy="33" r="3" fill="none" stroke="${tint}" opacity="0"/>
<circle cx="16" cy="33" r="3" fill="${tint}"/>
${text(26, 26, tag)}
${text(R, 26, blurb, { anchor: 'end', fill: C.muted })}`;
  return frame({ width: HALF, height: H, label: `${name}: ${blurb}. ${tag}. ${count} stars.`, body, freeze });
}
