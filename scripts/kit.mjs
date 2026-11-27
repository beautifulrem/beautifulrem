// Shared parts of the three panels: the window frame, monospace text on a
// fixed character grid, pixel art, and the animation plumbing.
// No dependencies.

import { C } from './palette.mjs';

export const W = 640;
export const n = (v) => Math.round(v * 100) / 100;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Monospace text. System fonts differ a little in width, so every run is
// pinned to 0.6 em per character with textLength.
const ADVANCE = 0.6;
export const textWidth = (s, size) => n([...String(s)].length * ADVANCE * size);
export function text(x, y, s, { size = 14, fill = C.fg, anchor = 'start', weight, cls } = {}) {
  const attrs = [`x="${n(x)}"`, `y="${n(y)}"`, `font-size="${size}"`, `fill="${fill}"`, `textLength="${textWidth(s, size)}"`];
  if (anchor !== 'start') attrs.push(`text-anchor="${anchor}"`);
  if (weight) attrs.push(`font-weight="${weight}"`);
  if (cls) attrs.push(`class="${cls}"`);
  return `<text ${attrs.join(' ')}>${esc(s)}</text>`;
}

// Pixel art from rows of characters. `key` picks which character to draw.
export function pixels(rows, x, y, size, fill, key = 'X') {
  let d = '';
  rows.forEach((row, r) => {
    let run = 0;
    for (let c = 0; c <= row.length; c++) {
      if (row[c] === key) run++;
      else if (run) {
        d += `M${n(x + (c - run) * size)} ${n(y + r * size)}h${n(run * size)}v${size}h${n(-run * size)}z`;
        run = 0;
      }
    }
  });
  return d ? `<path d="${d}" fill="${fill}"/>` : '';
}

// Every animation reads its delay as `--d` minus the global `--t`, so a panel
// can be frozen at any moment for a still: render({ freeze: seconds }).
// With reduced motion nothing animates and every element rests in its final,
// fully drawn state.
export function panel({ height, title, right = '', label, css = '', body, freeze }) {
  const frozen = freeze == null ? '' : `svg{--t:${freeze}s}.a,.a *{animation-play-state:paused!important}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}" width="${W}" height="${height}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>
text{font-family:ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,"Liberation Mono","DejaVu Sans Mono",monospace;white-space:pre}
svg{--t:0s}
@media (prefers-reduced-motion:no-preference){
${css}
}
${frozen}
</style>
<rect x="0.5" y="0.5" width="${W - 1}" height="${height - 1}" rx="10" fill="${C.bg}" stroke="${C.line}"/>
<path d="M1 30.5H${W - 1}" stroke="${C.line}"/>
<circle cx="18" cy="15.5" r="4.5" fill="${C.red}"/><circle cx="34" cy="15.5" r="4.5" fill="${C.yellow}"/><circle cx="50" cy="15.5" r="4.5" fill="${C.green}"/>
${text(W / 2, 19.5, title, { size: 12, fill: C.muted, anchor: 'middle' })}
${right ? text(W - 16, 19.5, right, { size: 12, fill: C.muted, anchor: 'end' }) : ''}
${body}
</svg>
`;
}

// Shorthand for an animation declaration with the freezable delay.
export const anim = (name, duration, extra = 'infinite') => `animation:${name} ${duration}s ${extra};animation-delay:calc(var(--d,0s) - var(--t,0s))`;

// ---------------------------------------------------------------- sprites

// Claude's mascot, decoded pixel for pixel from the block characters of the
// Claude Code welcome screen:
//
//    ▐▛███▜▌
//   ▝▜█████▛▘
//     ▘▘ ▝▝
//
// A terminal cell is twice as tall as it is wide, so each quarter-block is a
// tall pixel; every row is doubled here to keep that proportion on a square
// grid. The mascot belongs to Anthropic.
export const CLAWD = {
  body: [
    '..XXXXXXXXXXXXX..',
    '..XXXXXXXXXXXXX..',
    '..XXoXXXXXXXoXX..',
    '..XXoXXXXXXXoXX..',
    'XXXXXXXXXXXXXXXXX',
    'XXXXXXXXXXXXXXXXX',
    '..XXXXXXXXXXXXX..',
    '..XXXXXXXXXXXXX..',
  ],
  legs: [
    ['..X.X.......X.X..', '..X.X.......X.X..'],
    ['...X.X.....X.X...', '...X.X.....X.X...'],
  ],
};

// Three stand-ins for the other engines Tower can run. Original shapes, drawn
// on a coarser grid (`scale`) so they sit at the mascot's size.
export const BOTS = {
  box: { scale: 1.6, body: ['...X..X...', '.XXXXXXXX.', '.XoXXXXoX.', '.XXXXXXXX.', '.XXXXXXXX.'], legs: [['..X....X..'], ['...X..X...']] },
  blob: { scale: 1.6, body: ['..XXXXXX..', '.XXXXXXXX.', 'XXoXXXXoXX', 'XXXXXXXXXX', '.XXXXXXXX.'], legs: [['..X.XX.X..'], ['.X..XX..X.']] },
  ears: { scale: 1.6, body: ['X........X', 'XX......XX', 'XXXXXXXXXX', 'XXoXXXXoXX', '.XXXXXXXX.'], legs: [['..X....X..'], ['...X..X...']] },
};

// Width and height of a sprite at a given pixel size.
export function spriteSize(shape, size) {
  const px = size * (shape.scale ?? 1);
  return { w: n(shape.body[0].length * px), h: n((shape.body.length + shape.legs[0].length) * px) };
}

// A sprite whose feet alternate between two frames.
export function sprite(shape, x, y, size, fill, { eye = C.bgDark } = {}) {
  const px = n(size * (shape.scale ?? 1));
  const ly = y + shape.body.length * px;
  return `${pixels(shape.body, x, y, px, fill)}${pixels(shape.body, x, y, px, eye, 'o')}<g class="a legA">${pixels(shape.legs[0], x, ly, px, fill)}</g><g class="a legB" opacity="0">${pixels(shape.legs[1], x, ly, px, fill)}</g>`;
}

// Two-frame walk cycle shared by every sprite.
export const WALK_CSS = `.legA{${anim('legA', 0.5, 'steps(1) infinite')}}.legB{${anim('legB', 0.5, 'steps(1) infinite')}}
@keyframes legA{0%{opacity:1}50%{opacity:0}}@keyframes legB{0%{opacity:0}50%{opacity:1}}`;
