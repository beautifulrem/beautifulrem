// Turns GohuFont uni14 into scripts/gohu.json: one 8 x 14 bitmap per glyph.
// The panels draw text from these bitmaps, so visitors see Gohu whether or not
// they have it installed (an SVG shown as an image cannot load a font).
//
// Run only when more characters are needed. It is not part of the build:
//
//   npm install --no-save opentype.js
//   node scripts/dev/build-font.mjs ~/Library/Fonts/GohuFontuni14NerdFontMono-Regular.ttf
//
// GohuFont is by Hugo Chargois, WTFPL. https://font.gohu.org/

import opentype from 'opentype.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = process.argv[2];
if (!file) throw new Error('Pass the path to GohuFontuni14NerdFontMono-Regular.ttf');
const buf = readFileSync(file);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));

const W = 8, H = 14;
const px = font.unitsPerEm / H;

// Printable ASCII plus a few marks the panels use.
const chars = [...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)), '·', '×', '→', '…'];

// Rows above the baseline, measured from the ink itself. The font's own
// ascender value (11.83 rows) rounds to 12 and would cut the bottom row off
// g, j, p, q and y: the cell is 11 rows up and 3 down.
const extent = chars.map((ch) => font.charToGlyph(ch).getBoundingBox()).filter((box) => box.y2 > box.y1);
const ascent = Math.round(Math.max(...extent.map((box) => box.y2)) / px);
const descent = Math.round(-Math.min(...extent.map((box) => box.y1)) / px);
if (ascent + descent !== H) throw new Error(`Ink spans ${ascent} + ${descent} rows, not ${H}`);

// Even-odd point test against the glyph's contours (all straight segments).
function inside(contours, x, y) {
  let hit = false;
  for (const pts of contours) {
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
  }
  return hit;
}

const glyphs = {};
for (const ch of chars) {
  const glyph = font.charToGlyph(ch);
  if (!glyph || glyph.index === 0) throw new Error(`The font has no glyph for ${JSON.stringify(ch)}`);
  const contours = [];
  let current = null;
  for (const c of glyph.getPath(0, 0, font.unitsPerEm).commands) {
    if (c.type === 'M') contours.push((current = [[c.x, c.y]]));
    else if (c.type === 'L') current.push([c.x, c.y]);
    else if (c.type !== 'Z') throw new Error(`${JSON.stringify(ch)} has curves; this is not the bitmap font`);
  }
  const rows = [];
  for (let r = 0; r < H; r++) {
    let row = '';
    for (let col = 0; col < W; col++) row += inside(contours, (col + 0.5) * px, (r - ascent + 0.5) * px) ? 'X' : '.';
    rows.push(row);
  }
  glyphs[ch] = rows;
}

const out = resolve(dirname(fileURLToPath(import.meta.url)), '../gohu.json');
writeFileSync(out, JSON.stringify({ font: 'GohuFont uni14', license: 'WTFPL', cell: { w: W, h: H }, glyphs }) + '\n');
console.log(`${chars.length} glyphs, upm ${font.unitsPerEm}, ${ascent} rows above the baseline, ${descent} below`);
for (const ch of 'gy') console.log(glyphs[ch].join('\n') + '\n');
