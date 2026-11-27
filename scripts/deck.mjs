// The header: the name on a dot-matrix display with a light sweeping across
// it, and a shell that types two commands. Static data, no dependencies.

import { CUTS } from './config.mjs';
import { CLAWD, WALK_CSS, W, anim, n, panel, pixels, sprite, spriteSize, text, textWidth } from './kit.mjs';
import { C } from './palette.mjs';

const NAME = 'BEAUTIFULREMI';

// 5 x 7 dot-matrix capitals, only the ones the name needs.
const FONT = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
};

// Small deterministic generator, so the twinkling dots never move between builds.
function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

export function drawDeck({ freeze } = {}) {
  // ---- dot-matrix band
  const P = 7.4;
  const COLS = 79, ROWS = 9;
  const gx = (W - COLS * P) / 2, gy = 40;
  const at = (col, row) => [n(gx + (col + 0.5) * P), n(gy + (row + 0.5) * P)];

  const lit = new Set();
  const startCol = Math.round((COLS - (NAME.length * 6 - 1)) / 2);
  [...NAME].forEach((ch, i) => {
    FONT[ch].forEach((line, r) => {
      [...line].forEach((cell, c) => {
        if (cell === '#') lit.add(`${startCol + i * 6 + c},${r + 1}`);
      });
    });
  });
  const dots = [...lit].map((key) => {
    const [cx, cy] = at(...key.split(',').map(Number));
    return `<circle cx="${cx}" cy="${cy}" r="2.7"/>`;
  }).join('');

  const random = seeded(7);
  let twinkle = '';
  for (let made = 0; made < 26; ) {
    const col = Math.floor(random() * COLS), row = Math.floor(random() * ROWS);
    if (lit.has(`${col},${row}`)) continue;
    const [cx, cy] = at(col, row);
    twinkle += `<circle class="a tw" style="--d:${n(-random() * 4)}s" cx="${cx}" cy="${cy}" r="1.6" fill="${made % 3 ? C.blue : C.cyan}" opacity="0.5"/>`;
    made++;
  }

  const band = `<defs>
<pattern id="grid" x="${n(gx)}" y="${gy}" width="${P}" height="${P}" patternUnits="userSpaceOnUse"><circle cx="${P / 2}" cy="${P / 2}" r="1.2" fill="${C.line}"/></pattern>
<linearGradient id="name" gradientUnits="userSpaceOnUse" x1="${n(gx)}" y1="0" x2="${n(W - gx)}" y2="0"><stop offset="0" stop-color="${C.claude}"/><stop offset="0.55" stop-color="${C.orange}"/><stop offset="1" stop-color="${C.yellow}"/></linearGradient>
<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="lit"><g fill="#fff">${dots}</g></mask>
</defs>
<rect x="${n(gx)}" y="${gy}" width="${n(COLS * P)}" height="${n(ROWS * P)}" fill="url(#grid)"/>
${twinkle}
<g fill="url(#name)">${dots}</g>
<g mask="url(#lit)"><rect class="a sweep" x="-110" y="${gy}" width="110" height="${n(ROWS * P)}" fill="url(#shine)" transform="translate(-200 0)"/></g>`;

  // ---- shell
  const SIZE = 16, LH = 25, X = 28, TX = X + 18;
  const y = (line) => 136 + line * LH;
  const CH = SIZE * 0.6;
  const T = 12;
  const pct = (t) => n((t / T) * 100);
  const cmd1 = 'whoami', cmd2 = 'ls work/';
  const chevron = (line, cls = '') => `<path${cls ? ` class="a ${cls}"` : ''} d="M${X} ${y(line) - 11}l6 5.5l-6 5.5" fill="none" stroke="${C.claude}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  const cover = (line, s, cls) => `<rect class="a ${cls}" x="${TX - 1}" y="${y(line) - 16}" width="${n(textWidth(s, SIZE) + 2)}" height="23" fill="${C.bg}" transform="translate(${n(textWidth(s, SIZE) + 2)} 0)"/>`;

  // The listing uses the four project names, each in a colour of its own.
  const tints = [C.claude, C.purple, C.cyan, C.green];
  let lx = X;
  const listing = CUTS.map((cut, i) => {
    const out = text(lx, y(3), cut.name, { size: SIZE, fill: tints[i] });
    lx += textWidth(cut.name, SIZE) + CH * 2;
    return out;
  }).join('');

  const shell = `${chevron(0)}
<g class="a s0">${text(TX, y(0), cmd1, { size: SIZE })}</g>${cover(0, cmd1, 'type1')}
<g class="a s1">${text(X, y(1), 'Hey, where am I?', { size: SIZE, fill: C.yellow })}</g>
${chevron(2, 's2')}
<g class="a s2">${text(TX, y(2), cmd2, { size: SIZE })}</g>${cover(2, cmd2, 'type2')}
<g class="a s3">${listing}</g>
${chevron(4, 's4')}
<g class="a cursor" transform="translate(0 ${4 * LH})"><rect class="a blink" x="${TX}" y="${y(0) - 14.5}" width="${n(CH)}" height="18.5" fill="${C.claude}"/></g>`;

  // Claude's mascot keeps the shell company: it shuffles its feet and blinks.
  const PX = 5;
  const mx = W - 36 - spriteSize(CLAWD, PX).w, my = y(0) - 21;
  const mascot = `<g class="a idle">${sprite(CLAWD, mx, my, PX, C.claude)}<g class="a wink" opacity="0">${pixels(CLAWD.body, mx, my, PX, C.claude, 'o')}</g></g>`;

  const w1 = n(textWidth(cmd1, SIZE) + 2), w2 = n(textWidth(cmd2, SIZE) + 2);
  const show = (name, t) => `@keyframes ${name}{0%,${n(pct(t) - 0.01)}%{opacity:0}${pct(t)}%,95%{opacity:1}97%,100%{opacity:0}}`;
  const css = `${WALK_CSS}
.idle{${anim('idle', 1, 'steps(1) infinite')}}
@keyframes idle{0%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.wink{${anim('wink', 4.6, 'steps(1) infinite')}}
@keyframes wink{0%,100%{opacity:0}46%{opacity:1}49%{opacity:0}}
.sweep{${anim('sweep', 6, 'cubic-bezier(.4,0,.2,1) infinite')}}
@keyframes sweep{0%{transform:translateX(-20px)}45%,100%{transform:translateX(${W + 130}px)}}
.tw{${anim('tw', 4, 'ease-in-out infinite')}}
@keyframes tw{0%,100%{opacity:.12}50%{opacity:.9}}
.blink{${anim('blink', 1.1, 'steps(1) infinite')}}
@keyframes blink{0%{opacity:1}55%{opacity:0}}
.type1{${anim('type1', T)}}
@keyframes type1{0%,${pct(0.8)}%{transform:translateX(0);animation-timing-function:steps(${cmd1.length},end)}${pct(1.7)}%,96%{transform:translateX(${w1}px);animation-timing-function:steps(1,end)}100%{transform:translateX(0)}}
.type2{${anim('type2', T)}}
@keyframes type2{0%,${pct(3.1)}%{transform:translateX(0);animation-timing-function:steps(${cmd2.length},end)}${pct(4.3)}%,96%{transform:translateX(${w2}px);animation-timing-function:steps(1,end)}100%{transform:translateX(0)}}
.s0{${anim('s0', T)}}
@keyframes s0{0%,95%{opacity:1}97%,100%{opacity:0}}
.s1{${anim('s1', T)}}.s2{${anim('s2', T)}}.s3{${anim('s3', T)}}.s4{${anim('s4', T)}}
${show('s1', 2.1)}${show('s2', 2.7)}${show('s3', 4.7)}${show('s4', 5.3)}
.cursor{${anim('cursor', T)}}
@keyframes cursor{0%,${pct(0.8)}%{transform:translate(0,0);animation-timing-function:steps(${cmd1.length},end)}${pct(1.7)}%{transform:translate(${n(cmd1.length * CH)}px,0);animation-timing-function:steps(1,end)}${pct(2.7)}%,${pct(3.1)}%{transform:translate(0,${2 * LH}px);animation-timing-function:steps(${cmd2.length},end)}${pct(4.3)}%{transform:translate(${n(cmd2.length * CH)}px,${2 * LH}px);animation-timing-function:steps(1,end)}${pct(5.3)}%,96%{transform:translate(0,${4 * LH}px);animation-timing-function:steps(1,end)}100%{transform:translate(0,0)}}`;

  return panel({
    height: y(4) + 20,
    title: 'remi@hong-kong: ~',
    label: `beautifulremi. A terminal: whoami prints “Hey, where am I?”; ls work/ lists ${CUTS.map((cut) => cut.name).join(', ')}.`,
    css,
    body: `${band}\n${shell}\n${mascot}`,
    freeze,
  });
}
