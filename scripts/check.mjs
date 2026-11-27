// Checks that what is committed will render on github.com. No dependencies.
//
//   node scripts/check.mjs
//
// It fails if an SVG could not load through GitHub's image pipeline
// (malformed, scripted, or reaching for an outside resource), if README.md
// points at a missing or third-party image, or if a sheet colour is too faint
// to read on its paper.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { THEMES, contrast } from './palette.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const fail = (message) => problems.push(message);

// ---- SVG files -------------------------------------------------------------

const SVG_BUDGET = 80 * 1024; // outlined lettering is most of it; it compresses about 3x in transit
const FORBIDDEN = [
  [/<script/i, 'contains a script'],
  [/<foreignObject/i, 'uses foreignObject'],
  [/<image\b/i, 'embeds an image'],
  [/\son\w+\s*=/i, 'has an event handler attribute'],
  [/(?:xlink:)?href\s*=/i, 'has a link or external reference'],
  [/url\(\s*['"]?(?!#)/i, 'has a url() pointing outside the file'],
  [/@import|@font-face/i, 'imports a stylesheet or font'],
  [/<style|<animate|@keyframes/i, 'is animated or styled: the first frame must be the finished frame'],
];

// Every tag that opens must close, in order. Enough to catch a broken build.
function wellFormed(svg) {
  const stack = [];
  for (const [, closing, name, selfClosing] of svg.matchAll(/<(\/?)([A-Za-z][\w:-]*)(?:\s[^<>]*?)?(\/?)>/g)) {
    if (selfClosing) continue;
    if (!closing) stack.push(name);
    else if (stack.pop() !== name) return false;
  }
  return stack.length === 0;
}

const assetDir = resolve(root, 'assets');
const svgs = readdirSync(assetDir).filter((file) => file.endsWith('.svg'));
if (svgs.length === 0) fail('assets/ has no SVG files');
for (const file of svgs) {
  const path = resolve(assetDir, file);
  const svg = readFileSync(path, 'utf8');
  if (!svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')) fail(`${file}: does not start with an <svg> element in the SVG namespace`);
  if (!/viewBox="0 0 \d+ \d+"/.test(svg)) fail(`${file}: has no viewBox`);
  if (!/<title>[^<]+<\/title>/.test(svg)) fail(`${file}: has no <title>`);
  if (!wellFormed(svg)) fail(`${file}: tags are not balanced`);
  for (const [pattern, why] of FORBIDDEN) if (pattern.test(svg)) fail(`${file}: ${why}`);
  const size = statSync(path).size;
  if (size > SVG_BUDGET) fail(`${file}: ${size} bytes is over the ${SVG_BUDGET} byte budget`);
}

// ---- README ----------------------------------------------------------------

const readme = readFileSync(resolve(root, 'README.md'), 'utf8');

const images = [...readme.matchAll(/(?:src|srcset)="([^"]+)"/g), ...readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1]);
for (const src of images) {
  if (/^[a-z]+:/i.test(src)) fail(`README.md: image ${src} is loaded from another host`);
  else if (!existsSync(resolve(root, src))) fail(`README.md: image ${src} does not exist`);
}
for (const [, alt] of readme.matchAll(/<img\b(?![^>]*\balt="[^"]+")([^>]*)>/g)) fail(`README.md: an <img> has no alt text (${alt.trim().slice(0, 40)})`);
for (const [, sources] of readme.matchAll(/<picture>([\s\S]*?)<\/picture>/g)) {
  if (!/prefers-color-scheme: dark/.test(sources) || !/<img\b/.test(sources)) fail('README.md: a <picture> lacks a dark source or a fallback <img>');
}

const opened = (readme.match(/<!-- figures:[\w.-]+ -->/g) || []).length;
const closed = (readme.match(/<!-- \/figures -->/g) || []).length;
if (opened === 0 || opened !== closed) fail(`README.md: figure markers are unbalanced (${opened} opened, ${closed} closed)`);
if (!/<!-- figures:date -->\d{4}-\d{2}-\d{2}<!-- \/figures -->/.test(readme)) fail('README.md: the figures date is missing or malformed');

for (const [, target] of readme.matchAll(/\]\((?!https?:|#)([^)\s]+)\)/g)) {
  if (!existsSync(resolve(root, target))) fail(`README.md: link target ${target} does not exist`);
}

// ---- colour ----------------------------------------------------------------

// Lettering must reach 4.5:1 on its sheet; pencil lines and large numerals 3:1.
// The printed frame is a guide and carries no information, so it is not tested.
const TEXT = ['ink', 'soft'];
const LINE = ['peach', 'lavender', 'mint', 'sakura'];
for (const [mode, t] of Object.entries(THEMES)) {
  for (const key of TEXT) if (contrast(t[key], t.paper) < 4.5) fail(`${mode} sheet: ${key} is ${contrast(t[key], t.paper).toFixed(2)}:1 on paper, needs 4.5`);
  for (const key of LINE) if (contrast(t[key], t.paper) < 3) fail(`${mode} sheet: ${key} is ${contrast(t[key], t.paper).toFixed(2)}:1 on paper, needs 3`);
}

// ----------------------------------------------------------------------------

if (problems.length) {
  for (const problem of problems) console.error('✗', problem);
  process.exit(1);
}
console.log(`ok: ${svgs.length} SVG files, ${images.length} image references, ${opened} figure markers`);
