// Draws the two sheets used by the profile README, in a light and a dark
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
//   Kiwi Maru  — https://fonts.google.com/specimen/Kiwi+Maru
//   Klee One   — https://fonts.google.com/specimen/Klee+One

import opentype from 'opentype.js';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CUTS } from './config.mjs';
import { CHIPS, THEMES } from './palette.mjs';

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

// opentype.js packs path numbers without separators and can fuse a value with a
// following 0 ("12.8" + "0" -> "12.80"), so path data is written here instead.
const r1 = (v) => Math.round(v * 10) / 10;
function pathData(path) {
  return path.commands
    .map((c) => {
      if (c.type === 'Z') return 'Z';
      const pts = c.type === 'C' ? [c.x1, c.y1, c.x2, c.y2, c.x, c.y] : c.type === 'Q' ? [c.x1, c.y1, c.x, c.y] : [c.x, c.y];
      return c.type + pts.map(r1).join(' ').replaceAll(' -', '-');
    })
    .join('');
}

// Lay text out glyph by glyph (kerning only; no shaping needed for Latin).
function measure(key, text, size) {
  const f = font[key];
  const scale = size / f.unitsPerEm;
  let width = 0;
  let prev = null;
  for (const ch of text) {
    const g = f.charToGlyph(ch);
    if (prev) width += (f.getKerningValue(prev, g) || 0) * scale;
    width += g.advanceWidth * scale;
    prev = g;
  }
  return width;
}

function lettering(key, text, x, y, size, { anchor = 'start', fill, opacity } = {}) {
  const f = font[key];
  const scale = size / f.unitsPerEm;
  if (anchor !== 'start') {
    const w = measure(key, text, size);
    x -= anchor === 'middle' ? w / 2 : w;
  }
  let d = '';
  let prev = null;
  for (const ch of text) {
    const g = f.charToGlyph(ch);
    if (prev) x += (f.getKerningValue(prev, g) || 0) * scale;
    d += pathData(g.getPath(x, y, size));
    x += g.advanceWidth * scale;
    prev = g;
  }
  return `<path d="${d}" fill="${fill}"${opacity ? ` opacity="${opacity}"` : ''}/>`;
}

// ---------------------------------------------------------------- shared parts

const W = 846;
const n = (v) => Math.round(v * 10) / 10;

// Three peg holes on the top edge: slot, round, slot.
function pegHoles(t) {
  const y = 24;
  const slot = (cx) => `<rect x="${cx - 17}" y="${y - 5}" width="34" height="10" rx="5"/>`;
  return `<g fill="${t.hole}" stroke="${t.edge}" stroke-width="1">${slot(W / 2 - 168)}<circle cx="${W / 2}" cy="${y}" r="7"/>${slot(W / 2 + 168)}</g>`;
}

function sheet(t, height, label, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${height}" width="${W}" height="${height}" role="img" aria-label="${label}">
<title>${label}</title>
<rect x="0.5" y="0.5" width="${W - 1}" height="${height - 1}" rx="8" fill="${t.paper}" stroke="${t.edge}"/>
${pegHoles(t)}
${body}
</svg>
`;
}

// ---------------------------------------------------------------- title sheet

function titleSheet(t) {
  const H = 356;
  // 16:9 field with a 10% title-safe area.
  const fx = 40, fy = 52, fw = 512, fh = 288;
  const sx = fx + fw * 0.1, sy = fy + fh * 0.1, sw = fw * 0.8, sh = fh * 0.8;
  const cx = fx + fw / 2;
  const tick = 7;

  const field = [
    `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="none" stroke="${t.guide}" stroke-width="1.5"/>`,
    `<rect x="${n(sx)}" y="${n(sy)}" width="${n(sw)}" height="${n(sh)}" fill="none" stroke="${t.guide}" stroke-width="1.25" stroke-dasharray="2 6" stroke-linecap="round" opacity="0.8"/>`,
    // centre ticks on each edge of the field
    `<path d="M${cx} ${fy - tick}V${fy + tick}M${cx} ${fy + fh - tick}V${fy + fh + tick}M${fx - tick} ${fy + fh / 2}H${fx + tick}M${fx + fw - tick} ${fy + fh / 2}H${fx + fw + tick}" stroke="${t.guide}" stroke-width="1.5" stroke-linecap="round"/>`,
  ].join('\n');

  const nameSize = 62;
  const nameY = fy + fh / 2 + 16;
  const nameW = measure('title', 'beautifulremi', nameSize);
  const name = lettering('title', 'beautifulremi', cx, nameY, nameSize, { anchor: 'middle', fill: t.ink });
  // One pencil stroke under the name.
  const ux = cx - nameW / 2 + 6;
  // It draws itself once when the image loads. The resting state is the full
  // stroke, so a renderer that ignores CSS animation still shows it.
  const dash = Math.ceil(nameW + 24);
  const underline = `<style>@media (prefers-reduced-motion: no-preference){.stroke{animation:draw .9s cubic-bezier(.16,1,.3,1) .25s backwards}}@keyframes draw{from{stroke-dasharray:${dash};stroke-dashoffset:${dash}}to{stroke-dasharray:${dash};stroke-dashoffset:0}}</style>
<path class="stroke" d="M${n(ux)} ${nameY + 26}c${n(nameW * 0.3)} -7 ${n(nameW * 0.62)} -8 ${n(nameW - 12)} -3" fill="none" stroke="${t.sakura}" stroke-width="5" stroke-linecap="round"/>`;

  // Notes column, as on a storyboard: the line spoken, then where we are.
  const nx = 592, nr = W - 40;
  const rule = (y) => `<path d="M${nx} ${y}H${nr}" stroke="${t.faint}" stroke-width="1"/>`;
  const notes = [
    lettering('hand', '“Hey,', nx, 112, 31, { fill: t.ink }),
    lettering('hand', 'where am I?”', nx, 152, 31, { fill: t.ink }),
    rule(184),
    lettering('hand', `Hong Kong, ${t.scene}`, nx, 222, 23, { fill: t.soft }),
    rule(248),
  ].join('\n');

  // Colour chips: one pencil per cut on the strip below.
  const chip = (i, key) => `<rect x="${nx + i * 40 + 0.5}" y="${fy + fh - 27.5}" width="27" height="27" rx="6" fill="${CHIPS[key]}" stroke="${t[key]}"/>`;
  const chips = ['peach', 'lavender', 'coral', 'sakura'].map((key, i) => chip(i, key)).join('');

  return sheet(t, H, `Title sheet: beautifulremi. “Hey, where am I?” Hong Kong, ${t.scene}.`, [field, underline, name, notes, chips].join('\n'));
}

// ---------------------------------------------------------------- storyboard strip

const INK_W = 1.75;

// Each sketch is drawn in a 184 x 104 frame and uses ink plus one pencil.
const SKETCH = {
  // tower: a board of goals. The one that needs you carries the diamond.
  tower(t, c) {
    const row = (y, len, mark) => `${mark}<path d="M34 ${y}H${34 + len}M150 ${y}H168" />`;
    return `<g fill="none" stroke="${t.ink}" stroke-width="${INK_W}" stroke-linecap="round" stroke-linejoin="round">
<path d="M14 18H170" stroke="${t.faint}"/>
${row(36, 78, `<path d="M19 30l6 6l-6 6l-6 -6z" fill="${c}" stroke="${c}"/>`)}
${row(54, 92, `<circle cx="19" cy="54" r="5.5"/><path d="M16.4 54.2l2 2l3.4 -4"/>`)}
${row(72, 64, `<circle cx="19" cy="72" r="5.5"/><path d="M19 66.5a5.5 5.5 0 0 1 0 11z" fill="${t.ink}" stroke="none"/>`)}
${row(90, 84, `<circle cx="19" cy="90" r="5.5"/>`)}
<path d="M34 36H112" stroke="${c}" stroke-width="2.5"/>
</g>`;
  },
  // forge-neo-remi: parameters, a sheet on the canvas, the job queue.
  forge(t, c) {
    return `<g fill="none" stroke="${t.ink}" stroke-width="${INK_W}" stroke-linecap="round" stroke-linejoin="round">
<path d="M14 26H46M14 46H46M14 66H46"/>
<circle cx="24" cy="26" r="3.5" fill="${t.paper}"/><circle cx="38" cy="46" r="3.5" fill="${t.paper}"/><circle cx="29" cy="66" r="3.5" fill="${t.paper}"/>
<rect x="62" y="14" width="62" height="78" rx="3"/>
<path d="M78 21h5M92 21h2M103 21h5" stroke="${t.faint}" stroke-width="2.5"/>
<path d="M72 74c8 -26 16 -30 22 -14s10 8 20 -22" stroke="${c}" stroke-width="3"/>
<rect x="140" y="16" width="30" height="18" rx="3" fill="${c}" stroke="${c}"/>
<rect x="140" y="43" width="30" height="18" rx="3"/>
<rect x="140" y="70" width="30" height="18" rx="3"/>
</g>`;
  },
  // iwara-search: a query, include / include / exclude, results.
  iwara(t, c) {
    const card = (x, y) => `<rect x="${x}" y="${y}" width="34" height="16" rx="3"/>`;
    return `<g fill="none" stroke="${t.ink}" stroke-width="${INK_W}" stroke-linecap="round" stroke-linejoin="round">
<rect x="14" y="12" width="156" height="22" rx="11"/>
<circle cx="29" cy="22" r="4.5"/><path d="M32.5 25.5l4 4"/>
<path d="M46 23H96" stroke="${t.faint}"/>
<rect x="14" y="43" width="30" height="15" rx="7.5"/><path d="M25 50.5h8M29 46.5v8"/>
<rect x="50" y="43" width="30" height="15" rx="7.5"/><path d="M61 50.5h8M65 46.5v8"/>
<rect x="86" y="43" width="30" height="15" rx="7.5" stroke="${c}"/><path d="M97 50.5h8" stroke="${c}" stroke-width="2.5"/>
${card(14, 70)}${card(54.7, 70)}${card(95.3, 70)}${card(136, 70)}
</g>`;
  },
  // pi-sakura-cyberdeck: a terminal with the dot-matrix header and a framed card.
  sakura(t, c) {
    let dots = '';
    for (let r = 0; r < 4; r++) {
      for (let k = 0; k < 22; k++) {
        // a soft wave so the band reads as art, not a grid
        const on = Math.sin(k * 0.55 + r * 0.9) + Math.cos(k * 0.21 - r) > -0.35;
        if (on) dots += `<circle cx="${n(30 + k * 5.9)}" cy="${n(27 + r * 5.6)}" r="1.7" fill="${k < 11 ? c : t.guide}" stroke="none"/>`;
      }
    }
    return `<g fill="none" stroke="${t.ink}" stroke-width="${INK_W}" stroke-linecap="round" stroke-linejoin="round">
<rect x="14" y="10" width="156" height="84" rx="6"/>
<path d="M22 18h0M29 18h0M36 18h0" stroke-width="3.5"/>
${dots}
<path d="M24 56h8M68 56H160V80H24V62" stroke="${c}"/>
<path d="M38 56h22" stroke="${t.faint}"/>
<path d="M34 68H96M34 74H74"/>
<path d="M24 87H60M140 87H160" stroke="${t.faint}"/>
</g>`;
  },
};

function cutsSheet(t) {
  const fw = 184, fh = 104, gap = 18;
  const x0 = (W - (fw * 4 + gap * 3)) / 2;
  const fy = 50;
  const H = fy + fh + 56;
  const frames = CUTS.map((cut, i) => {
    const x = n(x0 + i * (fw + gap));
    const c = t[cut.pencil];
    return [
      `<g transform="translate(${x} ${fy})">`,
      `<rect width="${fw}" height="${fh}" fill="none" stroke="${t.guide}" stroke-width="1.5"/>`,
      SKETCH[cut.sketch](t, c),
      `</g>`,
      lettering('hand', String(i + 1), x + 2, fy + fh + 33, 26, { fill: c }),
      lettering('hand', cut.name, x + 26, fy + fh + 32, 17.5, { fill: t.soft }),
    ].join('\n');
  }).join('\n');
  return sheet(t, H, 'Storyboard strip, four frames: 1 tower, 2 forge-neo-remi, 3 iwara-search, 4 pi-sakura-cyberdeck.', frames);
}

// ---------------------------------------------------------------- lettering for the timesheet

// Each entry is drawn at the origin: translate it into place.
function atOrigin(key, text, size) {
  const f = font[key];
  const scale = size / f.unitsPerEm;
  let x = 0;
  let d = '';
  let prev = null;
  for (const ch of text) {
    const g = f.charToGlyph(ch);
    if (prev) x += (f.getKerningValue(prev, g) || 0) * scale;
    d += pathData(g.getPath(x, 0, size));
    x += g.advanceWidth * scale;
    prev = g;
  }
  return { d, w: n(x) };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const cache = { label: {}, numeral: {} };
for (const word of [...MONTHS, 'hackathons', 'upstream', ...'0123456789']) cache.label[word] = atOrigin('hand', word, 17.5);
for (const digit of '123456789') cache.numeral[digit] = atOrigin('hand', digit, 26);
writeFileSync(resolve(here, 'lettering.json'), JSON.stringify(cache) + '\n');
console.log('lettering.json', (JSON.stringify(cache).length / 1024).toFixed(1) + ' kB');

// ---------------------------------------------------------------- write

mkdirSync(outDir, { recursive: true });
for (const [mode, t] of Object.entries(THEMES)) {
  for (const [name, draw] of [['title', titleSheet], ['cuts', cutsSheet]]) {
    const svg = draw(t);
    const file = resolve(outDir, `${name}-${mode}.svg`);
    writeFileSync(file, svg);
    console.log(`${name}-${mode}.svg`, (svg.length / 1024).toFixed(1) + ' kB');
  }
}
