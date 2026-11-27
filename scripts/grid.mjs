// The year: GitHub's contribution calendar, with Claude's mascot walking the
// track underneath. Each week hops as it passes. Pure function of the data.

import { CLAWD, WALK_CSS, W, anim, n, panel, sprite, spriteSize } from './kit.mjs';
import { C } from './palette.mjs';

// Lightness carries the ramp; the hue is the mascot's.
const RAMP = { NONE: '#24283b', FIRST_QUARTILE: '#5a3829', SECOND_QUARTILE: '#99543b', THIRD_QUARTILE: C.claude, FOURTH_QUARTILE: '#ffb890' };
const LAP = 26; // seconds for one walk across

export function drawGrid({ total, weeks }, { freeze } = {}) {
  const X0 = 22, top = 44;
  const pitch = (W - 2 * X0) / weeks.length;
  const cell = n(pitch - 2.8);
  const columns = weeks.map((week, i) => {
    const cells = week.map((d) => `<rect x="${n(X0 + i * pitch + 1.4)}" y="${n(top + d.weekday * pitch + 1.4)}" width="${cell}" height="${cell}" rx="2" fill="${RAMP[d.level]}"/>`).join('');
    return `<g class="a hop" style="--d:${n(((i + 0.5) / weeks.length) * LAP)}s">${cells}</g>`;
  }).join('\n');

  const PIXEL = 2.4;
  const { w: sw, h: sh } = spriteSize(CLAWD, PIXEL);
  const trackY = n(top + 7 * pitch + sh + 8);
  const mascot = `<path d="M${X0} ${trackY + 0.5}H${W - X0}" stroke="${C.dim}" stroke-dasharray="1 5" stroke-linecap="round"/>
<g class="a walk" transform="translate(${n(W - 2 * X0 - sw / 2)} 0)">${sprite(CLAWD, n(X0 - sw / 2), n(trackY - sh - 1), PIXEL, C.claude)}</g>`;

  const css = `${WALK_CSS}
.hop{${anim('hop', LAP)}}
@keyframes hop{0%,5%,100%{transform:translateY(0)}1.6%{transform:translateY(-3.5px)}}
.walk{${anim('walk', LAP, 'linear infinite')}}
@keyframes walk{from{transform:translateX(0)}to{transform:translateX(${n(W - 2 * X0)}px)}}`;

  const count = total.toLocaleString('en-US');
  return panel({
    height: trackY + 14,
    title: 'contributions',
    right: `${weeks.length} weeks`,
    label: `${count} contributions in the last year, as a calendar of ${weeks.length} weeks. Claude's mascot walks along underneath.`,
    css,
    body: `${columns}\n${mascot}`,
    freeze,
  });
}
