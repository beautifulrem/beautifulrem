// Checks that what is committed will render on github.com. No dependencies.
//
//   node scripts/check.mjs
//
// It fails if an SVG could not load through GitHub's image pipeline
// (malformed, scripted, or reaching for an outside resource), if an animation
// would leave a panel blank for someone who has motion turned off, if
// README.md points at a missing or third-party image, or if a text colour is
// too faint on the panel background.

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { C, contrast } from './palette.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const problems = [];
const fail = (message) => problems.push(message);

// ---- SVG files -------------------------------------------------------------

const SVG_BUDGET = 64 * 1024;
const FORBIDDEN = [
  [/<script/i, 'contains a script'],
  [/<foreignObject/i, 'uses foreignObject'],
  [/<image\b/i, 'embeds an image'],
  [/\son\w+\s*=/i, 'has an event handler attribute'],
  [/(?:xlink:)?href\s*=/i, 'has a link or external reference'],
  [/url\(\s*['"]?(?!#)/i, 'has a url() pointing outside the file'],
  [/@import|@font-face/i, 'imports a stylesheet or font'],
  [/animation-play-state:\s*paused/i, 'is a frozen still (rendered with --freeze), not the live panel'],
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
  if (!/viewBox="0 0 \d+ [\d.]+"/.test(svg)) fail(`${file}: has no viewBox`);
  if (!/<title>[^<]+<\/title>/.test(svg)) fail(`${file}: has no <title>`);
  if (!wellFormed(svg)) fail(`${file}: tags are not balanced`);
  for (const [pattern, why] of FORBIDDEN) if (pattern.test(svg)) fail(`${file}: ${why}`);
  // Animation is allowed only behind prefers-reduced-motion, so that the
  // resting state is the complete drawing.
  const css = svg.match(/<style>([\s\S]*?)<\/style>/)?.[1] ?? '';
  const outside = css.replace(/@media \(prefers-reduced-motion:no-preference\)\{[\s\S]*\n\}/, '');
  if (/animation\s*:|@keyframes/.test(outside)) fail(`${file}: animates outside the prefers-reduced-motion guard`);
  const size = statSync(path).size;
  if (size > SVG_BUDGET) fail(`${file}: ${size} bytes is over the ${SVG_BUDGET} byte budget`);
}

// ---- README ----------------------------------------------------------------

const readme = readFileSync(resolve(root, 'README.md'), 'utf8');

const images = [...readme.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g), ...readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)/g)].map((m) => m[1]);
if (images.length === 0) fail('README.md shows no panel');
for (const src of images) {
  if (/^[a-z]+:/i.test(src)) fail(`README.md: image ${src} is loaded from another host`);
  else if (!existsSync(resolve(root, src))) fail(`README.md: image ${src} does not exist`);
}
for (const [tag] of readme.matchAll(/<img\b[^>]*>/g)) if (!/\balt="[^"]+"/.test(tag)) fail(`README.md: an <img> has no alt text (${tag.slice(0, 50)})`);

const opened = (readme.match(/<!-- n:[\w.-]+ -->/g) || []).length;
const closed = (readme.match(/<!-- \/n -->/g) || []).length;
if (opened === 0 || opened !== closed) fail(`README.md: number markers are unbalanced (${opened} opened, ${closed} closed)`);
if (!/<!-- n:date -->\d{4}-\d{2}-\d{2}<!-- \/n -->/.test(readme)) fail('README.md: the sync date is missing or malformed');

for (const [, target] of [...readme.matchAll(/\]\((?!https?:|#)([^)\s]+)\)/g), ...readme.matchAll(/href="(?!https?:|#)([^"]+)"/g)]) {
  if (!existsSync(resolve(root, target))) fail(`README.md: link target ${target} does not exist`);
}

// ---- colour ----------------------------------------------------------------

// Everything used for lettering must reach 4.5:1 on the panel.
for (const key of ['fg', 'muted', 'blue', 'cyan', 'purple', 'green', 'yellow', 'orange', 'claude']) {
  const ratio = contrast(C[key], C.bg);
  if (ratio < 4.5) fail(`${key} is ${ratio.toFixed(2)}:1 on the panel, needs 4.5`);
}

// ----------------------------------------------------------------------------

if (problems.length) {
  for (const problem of problems) console.error('✗', problem);
  process.exit(1);
}
console.log(`ok: ${svgs.length} panels, ${images.length} image references, ${opened} number markers`);
