// The desk: four agents at work, the way Tower sees them. Each row loops
// through running -> "says: done" -> re-running checks -> verified. The agent's
// own word is never shown in green; only the re-run is. One row ends held.
// Static data, no dependencies.

import { BOTS, CLAWD, WALK_CSS, W, anim, n, panel, sprite, spriteSize, text } from './kit.mjs';
import { C } from './palette.mjs';

const ROWS = [
  { name: 'claude-code', shape: CLAWD, tint: C.claude, held: false },
  { name: 'codex', shape: BOTS.box, tint: C.purple, held: false },
  { name: 'gemini', shape: BOTS.blob, tint: C.blue, held: false },
  { name: 'pi', shape: BOTS.ears, tint: C.cyan, held: true },
];

const T = 12; // seconds per loop
const PIXEL = 2.4;

export function drawAgents({ freeze } = {}) {
  const top = 42, pitch = 48;
  const BAR = { x: 218, w: 132 };
  const SX = 368, IX = W - 30;

  const rows = ROWS.map((row, i) => {
    const y = top + i * pitch;
    const mid = y + pitch / 2;
    const size = spriteSize(row.shape, PIXEL);
    const bar = (cls, fill, scale, on) => `<rect class="a ${cls}" x="${BAR.x}" y="${mid - 3}" width="${BAR.w}" height="6" rx="3" fill="${fill}" opacity="${on ? 1 : 0}"${scale == null ? '' : ` transform="translate(${BAR.x} 0) scale(${scale} 1) translate(${-BAR.x} 0)"`}/>`;
    const status = (cls, s, fill, on) => `<g class="a ${cls}" opacity="${on ? 1 : 0}">${text(SX, mid + 5, s, { size: 14.5, fill })}</g>`;
    const spinner = (cls, stroke) => `<g class="a ${cls}" opacity="0"><circle class="a spin" cx="${IX}" cy="${mid}" r="5.5" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-dasharray="20 14.6"/></g>`;
    const last = row.held
      ? `${bar('pD', C.claude, 0.62, true)}${status('pD', 'needs you', C.claude, true)}<path class="a pD" d="M${IX} ${mid - 6.5}l6.5 6.5l-6.5 6.5l-6.5 -6.5z" fill="${C.claude}"/>`
      : `${bar('pD', C.green, null, true)}${status('pD', 'verified', C.green, true)}<path class="a pD" d="M${IX - 5.5} ${mid + 0.5}l3.6 3.6l7 -8" fill="none" stroke="${C.green}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<g style="--d:${-i * 3}s">
${i ? `<path d="M16 ${y}H${W - 16}" stroke="${C.line}" opacity="0.6"/>` : ''}
<g class="a bob">${sprite(row.shape, n(42 - size.w / 2), n(mid - size.h / 2), PIXEL, row.tint)}</g>
${text(76, mid + 5.5, row.name, { size: 15.5 })}
<rect x="${BAR.x}" y="${mid - 3}" width="${BAR.w}" height="6" rx="3" fill="${C.line}"/>
${bar('bA', C.blue, null, false)}${bar('pB', C.yellow, null, false)}${bar('bC', C.purple, null, false)}
${status('pA', 'running', C.blue, false)}${status('pB', 'says: done', C.yellow, false)}${status('pC', 're-running checks', C.purple, false)}
${spinner('pA', C.blue)}<circle class="a pB" cx="${IX}" cy="${mid}" r="4" fill="${C.yellow}" opacity="0"/>${spinner('pC', C.purple)}
${last}
</g>`;
  }).join('\n');

  const on = (name, a, b) => `@keyframes ${name}{0%,${n(a - 0.01)}%{opacity:0}${a}%,${n(b - 0.01)}%{opacity:1}${b}%,100%{opacity:0}}`;
  const grow = (name, a, b, to) => `@keyframes ${name}{0%,${n(a - 0.01)}%{opacity:0;transform:scaleX(.02)}${a}%{opacity:1;transform:scaleX(.02);animation-timing-function:cubic-bezier(.3,.6,.4,1)}${n(b - 0.01)}%{opacity:1;transform:scaleX(${to})}${b}%,100%{opacity:0;transform:scaleX(${to})}}`;
  const css = `${WALK_CSS}
.pA{${anim('pA', T)}}.pB{${anim('pB', T)}}.pC{${anim('pC', T)}}.pD{${anim('pD', T)}}
@keyframes pA{0%,37.99%{opacity:1}38%,100%{opacity:0}}
${on('pB', 38, 50)}${on('pC', 50, 80)}
@keyframes pD{0%,79.99%{opacity:0}80%,100%{opacity:1}}
.bA,.bC{transform-box:fill-box;transform-origin:left center}
.bA{${anim('bA', T)}}.bC{${anim('bC', T)}}
@keyframes bA{0%{opacity:1;transform:scaleX(.02);animation-timing-function:cubic-bezier(.3,.6,.4,1)}37.99%{opacity:1;transform:scaleX(.74)}38%,100%{opacity:0;transform:scaleX(.74)}}
${grow('bC', 50, 80, 1)}
.spin{transform-box:fill-box;transform-origin:center;animation:spin .9s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
.bob{${anim('bob', 1, 'steps(1) infinite')}}
@keyframes bob{0%{transform:translateY(0)}50%{transform:translateY(-1.5px)}}`;

  return panel({
    height: top + ROWS.length * pitch + 6,
    title: 'tower',
    right: `${ROWS.length} agents`,
    label: `Four coding agents under supervision: ${ROWS.map((row) => row.name).join(', ')}. Each loops through running, says done, re-running checks, verified. One is held: needs you.`,
    css,
    body: rows,
    freeze,
  });
}
