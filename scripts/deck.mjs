// The header: the name on a dot-matrix display built from Gohu's own bitmaps,
// a light sweeping across it, and a shell that types two commands.
// Static data, no dependencies.

import { MOTTO, PROJECTS } from './config.mjs';
import { CH, CW, FULL, anim, frame, glyph, n, text, textWidth } from './kit.mjs';
import { C } from './palette.mjs';

const NAME = 'BEAUTIFULREMI';

// Small deterministic generator, so the twinkling dots never move between builds.
function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

export function drawDeck({ freeze } = {}) {
  // ---- dot-matrix band: one dot per pixel of the font
  const bitmaps = [...NAME].map(glyph);
  const inked = bitmaps.flatMap((rows) => rows.map((row, r) => (row.includes('X') ? r : -1)).filter((r) => r >= 0));
  const r0 = Math.min(...inked), r1 = Math.max(...inked);
  const P = 5;
  const COLS = NAME.length * CW, ROWS = r1 - r0 + 3;
  const gx = (FULL - COLS * P) / 2, gy = 31;
  const at = (col, row) => [n(gx + (col + 0.5) * P), n(gy + (row + 0.5) * P)];

  const lit = new Set();
  bitmaps.forEach((rows, i) => {
    for (let r = r0; r <= r1; r++) [...rows[r]].forEach((cell, c) => cell === 'X' && lit.add(`${i * CW + c},${r - r0 + 1}`));
  });
  const dots = [...lit].map((key) => {
    const [cx, cy] = at(...key.split(',').map(Number));
    return `<circle cx="${cx}" cy="${cy}" r="1.9"/>`;
  }).join('');

  const random = seeded(11);
  let twinkle = '';
  for (let made = 0; made < 30; ) {
    const col = Math.floor(random() * COLS), row = Math.floor(random() * ROWS);
    if (lit.has(`${col},${row}`)) continue;
    const [cx, cy] = at(col, row);
    twinkle += `<circle class="a tw" style="--d:${n(-random() * 4)}s" cx="${cx}" cy="${cy}" r="1.2" fill="${made % 3 ? C.blue : C.cyan}" opacity="0.45"/>`;
    made++;
  }

  const bandH = ROWS * P;
  const defs = `<pattern id="grid" x="${n(gx)}" y="${gy}" width="${P}" height="${P}" patternUnits="userSpaceOnUse"><circle cx="${P / 2}" cy="${P / 2}" r="0.85" fill="${C.line}"/></pattern>
<linearGradient id="name" gradientUnits="userSpaceOnUse" x1="${n(gx)}" y1="0" x2="${n(FULL - gx)}" y2="0"><stop offset="0" stop-color="${C.claude}"/><stop offset="0.55" stop-color="${C.orange}"/><stop offset="1" stop-color="${C.yellow}"/></linearGradient>
<linearGradient id="shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0.07"/></linearGradient>
<mask id="lit"><g fill="#fff">${dots}</g></mask>`;
  const band = `<rect x="${n(gx)}" y="${gy}" width="${COLS * P}" height="${bandH}" fill="url(#grid)"/>
${twinkle}
<g fill="url(#name)" filter="url(#glow)">${dots}</g>
<g mask="url(#lit)"><rect class="a sweep" x="-90" y="${gy}" width="90" height="${bandH}" fill="url(#shine)" transform="translate(-200 0)"/></g>`;

  // ---- shell
  const X = 22, TX = X + CW * 2, LH = 19;
  const y = (line) => gy + bandH + 12 + line * LH;
  const T = 12;
  const pct = (t) => n((t / T) * 100);
  const cmd1 = 'whoami', cmd2 = 'ls work/';
  const prompt = (line, cls) => text(X, y(line), '>', { fill: C.claude, cls });
  const cover = (line, s, cls) => `<rect class="a ${cls}" x="${TX - 0.5}" y="${y(line)}" width="${textWidth(s) + 1}" height="${CH}" fill="${C.bg}" transform="translate(${textWidth(s) + 1} 0)"/>`;

  let lx = X;
  const listing = [...PROJECTS.map((p) => [p.name, p.tint]), ['....', C.comment]].map(([word, fill]) => {
    const out = text(lx, y(3), word, { fill });
    lx += textWidth(word) + CW * 2;
    return out;
  }).join('');
  if (lx - CW * 2 > FULL - X) throw new Error('The project listing is wider than the shell');

  const shell = `${prompt(0)}
<g class="a s0">${text(TX, y(0), cmd1)}</g>${cover(0, cmd1, 'type1')}
<g class="a s1">${text(X, y(1), MOTTO, { fill: C.yellow })}</g>
${prompt(2, 'a s2')}
<g class="a s2">${text(TX, y(2), cmd2)}</g>${cover(2, cmd2, 'type2')}
<g class="a s3">${listing}</g>
${prompt(4, 'a s4')}
<g class="a cursor" transform="translate(0 ${4 * LH})"><rect class="a blink" x="${TX}" y="${y(0)}" width="${CW}" height="${CH}" fill="${C.claude}"/></g>`;

  const height = y(4) + CH + 12;
  // A faint beam drifting down the screen, as on a tube.
  const scan = `<rect class="a scan" x="1" y="23" width="${FULL - 2}" height="14" fill="url(#beam)" opacity="0"/>`;

  const w1 = textWidth(cmd1) + 1, w2 = textWidth(cmd2) + 1;
  const show = (name, t) => `@keyframes ${name}{0%,${n(pct(t) - 0.01)}%{opacity:0}${pct(t)}%,95%{opacity:1}97%,100%{opacity:0}}`;
  const css = `.sweep{${anim('sweep', 5, 'cubic-bezier(.4,0,.2,1) infinite')}}
@keyframes sweep{0%{transform:translateX(-20px)}50%,100%{transform:translateX(${FULL + 110}px)}}
.tw{${anim('tw', 4, 'ease-in-out infinite')}}
@keyframes tw{0%,100%{opacity:.1}50%{opacity:.95}}
.scan{opacity:1;${anim('scan', 7, 'linear infinite')}}
@keyframes scan{from{transform:translateY(-14px)}to{transform:translateY(${height}px)}}
.blink{${anim('blink', 1.1, 'steps(1) infinite')}}
@keyframes blink{0%{opacity:1}55%{opacity:0}}
.type1{${anim('type1', T)}}
@keyframes type1{0%,${pct(0.6)}%{transform:translateX(0);animation-timing-function:steps(${cmd1.length},end)}${pct(1.5)}%,96%{transform:translateX(${w1}px);animation-timing-function:steps(1,end)}100%{transform:translateX(0)}}
.type2{${anim('type2', T)}}
@keyframes type2{0%,${pct(2.9)}%{transform:translateX(0);animation-timing-function:steps(${cmd2.length},end)}${pct(4.1)}%,96%{transform:translateX(${w2}px);animation-timing-function:steps(1,end)}100%{transform:translateX(0)}}
.s0{${anim('s0', T)}}
@keyframes s0{0%,95%{opacity:1}97%,100%{opacity:0}}
.s1{${anim('s1', T)}}.s2{${anim('s2', T)}}.s3{${anim('s3', T)}}.s4{${anim('s4', T)}}
${show('s1', 1.9)}${show('s2', 2.5)}${show('s3', 4.5)}${show('s4', 5.1)}
.cursor{${anim('cursor', T)}}
@keyframes cursor{0%,${pct(0.6)}%{transform:translate(0,0);animation-timing-function:steps(${cmd1.length},end)}${pct(1.5)}%{transform:translate(${cmd1.length * CW}px,0);animation-timing-function:steps(1,end)}${pct(2.5)}%,${pct(2.9)}%{transform:translate(0,${2 * LH}px);animation-timing-function:steps(${cmd2.length},end)}${pct(4.1)}%{transform:translate(${cmd2.length * CW}px,${2 * LH}px);animation-timing-function:steps(1,end)}${pct(5.1)}%,96%{transform:translate(0,${4 * LH}px);animation-timing-function:steps(1,end)}100%{transform:translate(0,0)}}`;

  return frame({
    width: FULL,
    height,
    title: 'remi@hong-kong: ~',
    label: `beautifulremi. A terminal: whoami prints “${MOTTO}”; ls work/ lists ${PROJECTS.map((p) => p.name).join(', ')} and more.`,
    css,
    defs,
    body: `${band}\n${shell}\n${scan}`,
    freeze,
  });
}
