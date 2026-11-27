// Draws the two hand-made sheets of the profile README, in a day and a night
// variant each:
//
//   assets/title-{light,dark}.svg   the title sheet
//   assets/cuts-{light,dark}.svg    the storyboard strip, one frame per project
//
// and scripts/lettering.json, the outlined words and numerals that
// update-figures.mjs needs to draw the timesheet without a font.
//
// Run by hand when the art changes:  npm install && npm run build:assets
// CI never runs this. The output is committed.
//
// Lettering is converted to outlines so it looks the same on every device and
// the SVGs need no font. The two typefaces are fetched from Google Fonts into
// scripts/.fonts (git-ignored) on first run. Both are SIL Open Font License 1.1:
//   Kiwi Maru  — https://fonts.google.com/specimen/Kiwi+Maru   (name, numerals)
//   Klee One   — https://fonts.google.com/specimen/Klee+One    (notes, labels)

import opentype from 'opentype.js';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CUTS } from './config.mjs';
import { CHIPS, THEMES } from './palette.mjs';
import { MARGIN, W, sheet } from './sheet.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fontDir = resolve(here, '.fonts');
const outDir = resolve(here, '../assets');

// ---------------------------------------------------------------- fonts

const FONTS = {
  title: { file: 'KiwiMaru-Medium.ttf', query: 'Kiwi+Maru:wght@500' },
  hand: { file: 'KleeOne-SemiBold.ttf', query: 'Klee+One:wght@600' },
};

async function loadFont({ file, query }) {
  const path = resolve(fontDir, file);
  if (!existsSync(path)) {
    mkdirSync(fontDir, { recursive: true });
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${query}`, { headers: { 'User-Agent': 'curl/8' } })).text();
    const url = css.match(/https:\/\/fonts\.gstatic\.com[^)]+/)?.[0];
    if (!url) throw new Error(`No font URL for ${query}`);
    writeFileSync(path, Buffer.from(await (await fetch(url)).arrayBuffer()));
    console.log('fetched', file);
  }
  const buf = readFileSync(path);
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
}

const font = {};
for (const [key, spec] of Object.entries(FONTS)) font[key] = await loadFont(spec);

const n = (v) => Math.round(v * 10) / 10;

// opentype.js packs path numbers without separators and can fuse a value with a
// following 0 ("12.8" + "0" -> "12.80"), so path data is written here instead.
function pathData(path) {
  return path.commands
    .map((c) => {
      if (c.type === 'Z') return 'Z';
      const pts = c.type === 'C' ? [c.x1, c.y1, c.x2, c.y2, c.x, c.y] : c.type === 'Q' ? [c.x1, c.y1, c.x, c.y] : [c.x, c.y];
      return c.type + pts.map(n).join(' ').replaceAll(' -', '-');
    })
    .join('');
}

// Lay text out glyph by glyph (kerning only; no shaping needed for Latin).
function outline(key, text, x, y, size) {
  const f = font[key];
  const scale = size / f.unitsPerEm;
  const x0 = x;
  let d = '';
  let prev = null;
  for (const ch of text) {
    const g = f.charToGlyph(ch);
    if (prev) x += (f.getKerningValue(prev, g) || 0) * scale;
    d += pathData(g.getPath(x, y, size));
    x += g.advanceWidth * scale;
    prev = g;
  }
  return { d, w: n(x - x0) };
}

const measure = (key, text, size) => outline(key, text, 0, 0, size).w;

function lettering(key, text, x, y, size, { anchor = 'start', fill } = {}) {
  if (anchor === 'middle') x -= measure(key, text, size) / 2;
  return `<path d="${outline(key, text, x, y, size).d}" fill="${fill}"/>`;
}

// One ink weight for drawing, one for printed guides, one for pencil.
const INK = 1.75;
const GUIDE = 1.25;
const PENCIL = 3;

// ---------------------------------------------------------------- title sheet

function titleSheet(t) {
  // A 2.39:1 field with a 10% title-safe area. The name sits inside it.
  const fx = MARGIN, fy = 52, fw = 512, fh = 214;
  const H = fy + fh + 24;
  const sx = fx + fw * 0.1, sy = fy + fh * 0.1, sw = fw * 0.8, sh = fh * 0.8;
  const cx = fx + fw / 2, cy = fy + fh / 2;

  const nameSize = 54;
  const nameW = measure('title', 'beautifulremi', nameSize);
  if (nameW > sw - 16) throw new Error(`The name (${nameW}) does not fit the title-safe area (${sw})`);
  const nameY = cy + 14;

  const field = [
    `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="none" stroke="${t.frame}" stroke-width="${GUIDE}"/>`,
    `<rect x="${n(sx)}" y="${n(sy)}" width="${n(sw)}" height="${n(sh)}" fill="none" stroke="${t.frame}" stroke-width="${GUIDE}" stroke-dasharray="1 6" stroke-linecap="round"/>`,
    `<path d="M${fx - 7} ${cy}H${fx + 7}M${fx + fw - 7} ${cy}H${fx + fw + 7}" stroke="${t.frame}" stroke-width="${GUIDE}" stroke-linecap="round"/>`,
  ].join('\n');

  const name = lettering('title', 'beautifulremi', cx, nameY, nameSize, { anchor: 'middle', fill: t.ink });
  // One pencil stroke under the name.
  const ux = cx - nameW / 2 + 4;
  const underline = `<path d="M${n(ux)} ${nameY + 23}c${n(nameW * 0.3)} -6 ${n(nameW * 0.62)} -7 ${n(nameW - 8)} -2.5" fill="none" stroke="${t.sakura}" stroke-width="4.5" stroke-linecap="round"/>`;

  // Notes column, as on a storyboard: the line spoken, then where we are.
  // The opening quote mark hangs in the margin so the two lines align.
  const nx = 592, nr = W - MARGIN;
  const quoteSize = 33;
  const hang = measure('hand', '“', quoteSize);
  for (const line of ['“Hey,', 'where am I?”']) {
    if (measure('hand', line, quoteSize) - hang > nr - nx) throw new Error(`"${line}" is wider than the notes column`);
  }
  const rule = (y) => `<path d="M${nx} ${y}H${nr}" stroke="${t.faint}" stroke-width="1"/>`;
  const notes = [
    lettering('hand', '“Hey,', nx - hang, fy + 40, quoteSize, { fill: t.ink }),
    lettering('hand', 'where am I?”', nx, fy + 82, quoteSize, { fill: t.ink }),
    rule(fy + 108),
    lettering('hand', `Hong Kong, ${t.scene}`, nx, fy + 144, 25, { fill: t.soft }),
    rule(fy + 164),
  ].join('\n');

  // The four pencils used on the strip below.
  const chips = CUTS.map(({ pencil }, i) => `<rect x="${nx + i * 38 + 0.5}" y="${fy + fh - 25.5}" width="25" height="25" rx="5" fill="${CHIPS[pencil]}" stroke="${t[pencil]}"/>`).join('');

  return sheet(t, H, `Title sheet: beautifulremi. “Hey, where am I?” Hong Kong, ${t.scene}.`, [field, underline, name, notes, chips].join('\n'));
}

// ---------------------------------------------------------------- storyboard strip

const FW = 178, FH = 100;
const group = (t, body) => `<g fill="none" stroke="${t.ink}" stroke-width="${INK}" stroke-linecap="round" stroke-linejoin="round">\n${body}\n</g>`;

// Each sketch is drawn in a 178 x 100 frame with a 14 unit inset, in ink plus
// one pencil. They say what the project does, not what it looks like.
const SKETCH = {
  // tower: three agents run towards a gate. Two pass and are checked on the
  // far side. The third is held: it needs you.
  tower(t, c) {
    const agent = (y) => `<circle cx="18.5" cy="${y}" r="4.5"/>`;
    const passed = (y) => `<path d="M27 ${y}H104M124 ${y}H142"/><circle cx="154" cy="${y}" r="6.5"/><path d="M151 ${y + 0.3}l2.2 2.2l3.8 -4.4"/>`;
    return group(t, `${agent(28)}${agent(50)}${agent(72)}
${passed(28)}${passed(72)}
<path d="M27 50H86" stroke="${c}" stroke-width="${PENCIL}"/>
<path d="M98 43l7 7l-7 7l-7 -7z" fill="${c}" stroke="${c}"/>
<path d="M112 14V86M116 14V86"/>`);
  },
  // forge-neo-remi: parameters, a sheet on the canvas, the job queue.
  forge(t, c) {
    return group(t, `<path d="M14 28H44M14 50H44M14 72H44"/>
<circle cx="23" cy="28" r="3.5" fill="${t.paper}"/><circle cx="36" cy="50" r="3.5" fill="${t.paper}"/><circle cx="28" cy="72" r="3.5" fill="${t.paper}"/>
<rect x="58" y="14" width="62" height="72" rx="2"/>
<path d="M73 21.5h6M88 21.5h2M99 21.5h6" stroke="${t.faint}" stroke-width="2.5"/>
<path d="M68 70c8 -24 15 -28 21 -13s10 8 21 -21" stroke="${c}" stroke-width="${PENCIL}"/>
<rect x="134" y="14" width="30" height="18" rx="3" fill="${c}" stroke="${c}"/>
<rect x="134" y="41" width="30" height="18" rx="3"/>
<rect x="134" y="68" width="30" height="18" rx="3"/>`);
  },
  // iwara-search: a query, two terms required, one excluded, results.
  iwara(t, c) {
    const need = (x) => `<rect x="${x}" y="45" width="30" height="16" rx="8" stroke="${c}"/><path d="M${x + 11} 53h8M${x + 15} 49v8" stroke="${c}" stroke-width="2.25"/>`;
    const card = (x) => `<rect x="${x}" y="72" width="33" height="14" rx="3"/>`;
    return group(t, `<rect x="14" y="14" width="150" height="22" rx="11"/>
<circle cx="29" cy="24" r="4.5"/><path d="M32.5 27.5l4 4"/>
<path d="M46 25H96" stroke="${t.faint}"/>
${need(14)}${need(50)}
<rect x="86" y="45" width="30" height="16" rx="8"/><path d="M97 53h8"/>
${card(14)}${card(53)}${card(92)}${card(131)}`);
  },
  // pi-sakura-cyberdeck: the dot-matrix header, a framed tool card, the footer.
  sakura(t, c) {
    let dots = '';
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 25; k++) {
        // a soft wave, so the band reads as art and not as a grid
        if (Math.sin(k * 0.5 + r * 0.9) + Math.cos(k * 0.19 - r) > -0.3) dots += `<circle cx="${n(17 + k * 6)}" cy="${n(17 + r * 6)}" r="1.9"/>`;
      }
    }
    return group(t, `<g fill="${c}" stroke="none">${dots}</g>
<path d="M14 50h8M46 50H164V74H14V56" stroke="${c}"/>
<path d="M28 50h12" stroke="${t.faint}"/>
<path d="M24 60H92M24 66H66"/>
<path d="M14 86H52M138 86H164" stroke="${t.faint}"/>`);
  },
};

function cutsSheet(t) {
  const gap = (W - 2 * MARGIN - FW * CUTS.length) / (CUTS.length - 1);
  const fy = 50;
  const H = fy + FH + 50;
  const frames = CUTS.map((cut, i) => {
    const x = n(MARGIN + i * (FW + gap));
    const c = t[cut.pencil];
    const numeral = String(i + 1);
    const nameX = x + measure('title', numeral, 24) + 9;
    if (nameX + measure('hand', cut.name, 16) > x + FW) throw new Error(`"${cut.name}" is wider than its frame`);
    return [
      `<g transform="translate(${x} ${fy})">`,
      `<rect width="${FW}" height="${FH}" fill="none" stroke="${t.frame}" stroke-width="${GUIDE}"/>`,
      SKETCH[cut.sketch](t, c),
      `</g>`,
      lettering('title', numeral, x, fy + FH + 31, 24, { fill: c }),
      lettering('hand', cut.name, nameX, fy + FH + 30, 16, { fill: t.soft }),
    ].join('\n');
  }).join('\n');
  return sheet(t, H, `Storyboard strip, four frames: ${CUTS.map((cut, i) => `${i + 1} ${cut.name}`).join(', ')}.`, frames);
}

// ---------------------------------------------------------------- lettering for the timesheet

// Each entry is drawn at the origin: translate it into place.
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const cache = { label: {}, numeral: {} };
for (const word of [...MONTHS, 'hackathons', 'upstream', ...'0123456789']) cache.label[word] = outline('hand', word, 0, 0, 19);
for (const digit of '123456789') cache.numeral[digit] = outline('title', digit, 0, 0, 24);

// ---------------------------------------------------------------- write

mkdirSync(outDir, { recursive: true });
const kB = (text) => (text.length / 1024).toFixed(1) + ' kB';
writeFileSync(resolve(here, 'lettering.json'), JSON.stringify(cache) + '\n');
console.log('lettering.json', kB(JSON.stringify(cache)));
for (const [mode, t] of Object.entries(THEMES)) {
  for (const [name, draw] of [['title', titleSheet], ['cuts', cutsSheet]]) {
    const svg = draw(t);
    writeFileSync(resolve(outDir, `${name}-${mode}.svg`), svg);
    console.log(`${name}-${mode}.svg`, kB(svg));
  }
}
