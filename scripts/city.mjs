// The year as a city: GitHub's contribution calendar drawn as isometric
// blocks, one per day, as tall as the day was busy. Claude's mascot walks the
// street in front with three companions. A scanner runs ahead of it: each week
// sinks just before the mascot arrives and springs back up as it passes.
// The corners carry the year's total, rolling into place, and the last 31 days
// as a line that draws itself. Pure function of the data.

import { BOTS, CLAWD, FULL, anim, edgeLight, frame, n, odometer, sprite, spriteSize, text } from './kit.mjs';
import { icon } from './icons.mjs';
import { C } from './palette.mjs';

const A = 8.2, B = 4.1; // half-width and half-height of a tile
const X0 = 106, Y0 = 66; // top corner of the first tile
const STEPS = [4, 8, 12, 17, 22, 28, 35, 42]; // block heights, shortest to tallest
const PANEL = 356;
const ROOF = { FIRST_QUARTILE: '#6b3f2f', SECOND_QUARTILE: '#a85c41', THIRD_QUARTILE: C.claude, FOURTH_QUARTILE: '#ffb890' };
const LAP = 28; // seconds for one walk down the street, celebration included
const WALK = 0.86; // the share of a lap spent walking

// A colour mixed towards black.
const shade = (hex, k) => `#${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')}`;

export function drawCity(year, { freeze } = {}) {
  const N = year.weeks.length;
  const top = (i, d) => [n(X0 + (i - d) * A), n(Y0 + (i + d) * B)];

  // Height follows the day's count on a log scale, so one huge day does not
  // flatten the rest; colour follows GitHub's own four levels.
  const tall = (count) => STEPS[Math.min(STEPS.length - 1, Math.floor((Math.log1p(count) / Math.log1p(year.best)) * STEPS.length))];
  const used = new Map();
  const block = (day) => {
    const id = `b${Object.keys(ROOF).indexOf(day.level)}x${tall(day.count)}`;
    used.set(id, [ROOF[day.level], tall(day.count)]);
    return id;
  };
  // Each kind of block is drawn once, with its front corner at the origin so
  // it can grow from the ground.
  const blocks = () => [...used].map(([id, [roof, h]]) => {
    return `<g id="${id}"><path d="M0 ${n(-2 * B - h)}L${A} ${n(-B - h)}L0 ${-h}L${-A} ${n(-B - h)}z" fill="${roof}"/><path d="M${-A} ${n(-B - h)}L0 ${-h}V0L${-A} ${-B}z" fill="${shade(roof, 0.66)}"/><path d="M${A} ${n(-B - h)}L0 ${-h}V0L${A} ${-B}z" fill="${shade(roof, 0.44)}"/></g>`;
  }).join('');

  let ground = '';
  let city = '';
  year.weeks.forEach((week, i) => {
    let bars = '';
    for (const day of week) {
      const [x, y] = top(i, day.weekday);
      ground += `M${x} ${y}l${A} ${B}l${-A} ${B}l${-A} ${-B}z`;
      if (day.count > 0) bars += `<g transform="translate(${x} ${n(y + 2 * B)})"><use class="a bar" href="#${block(day)}"/></g>`;
    }
    if (bars) city += `<g style="--d:${n((LAP * WALK * (i + 0.5)) / N)}s">${bars}</g>\n`;
  });

  // ---- the street: scanner, mascot and companions
  const DX = n(N * A), DY = n(N * B);
  const scanner = `<g class="a walk"><path class="a beam" d="M${X0} ${Y0}l${A} ${B}l${-7 * A} ${7 * B}l${-A} ${-B}z" fill="${C.cyan}" fill-opacity="0.16" stroke="${C.cyan}" stroke-width="0.8" opacity="0" filter="url(#glow)"/></g>`;
  const LANE = 10.2;
  const stand = (k) => [X0 + (k - LANE) * A, Y0 + (k + LANE) * B + B];
  const walker = (shape, k, tint, px, i) => {
    const [x, y] = stand(k);
    const size = spriteSize(shape, px);
    return `<g class="a hop${shape === CLAWD ? ' cheer' : ''}" style="--d:${n(-i * 0.11)}s">${sprite(shape, n(x - size.w / 2), n(y - size.h), px, tint)}</g>`;
  };
  const parade = `<g class="a walk" transform="translate(${DX} ${DY})"><g class="a fade">
${walker(BOTS.ears, -8.6, C.cyan, 1.5, 3)}${walker(BOTS.blob, -6, C.blue, 1.5, 2)}${walker(BOTS.box, -3.4, C.purple, 1.5, 1)}${walker(CLAWD, 0.5, C.claude, 2.3, 0)}
</g></g>`;

  // ---- top right: the total, and two facts about the year
  const R = FULL - 20;
  const figures = `${odometer(R, 34, year.total.toLocaleString('en-US'), { scale: 3, anchor: 'end', fill: C.claude })}
${text(R, 82, 'contributions', { anchor: 'end' })}
${text(R, 102, `active days ${String(year.activeDays).padStart(4)}`, { anchor: 'end', fill: C.muted })}
${text(R, 119, `best day ${String(year.best).padStart(7)}`, { anchor: 'end', fill: C.muted })}`;

  // ---- bottom left: the last 31 days
  const cx0 = 22, cw = 196, cy0 = 268, chh = 56;
  const peak = Math.max(...year.recent, 1);
  const pts = year.recent.map((count, k) => [n(cx0 + (k * cw) / (year.recent.length - 1)), n(cy0 + chh - (count / peak) * chh)]);
  const line = pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join('');
  const length = n(pts.slice(1).reduce((sum, [x, y], k) => sum + Math.hypot(x - pts[k][0], y - pts[k][1]), 0));
  const [ex, ey] = pts.at(-1);
  const chart = `${text(cx0, 246, 'last 31 days', { fill: C.muted })}
${text(cx0 + cw, 246, `peak ${peak}`, { anchor: 'end', fill: C.muted })}
<path d="M${cx0} ${cy0 + chh + 0.5}H${cx0 + cw}" stroke="${C.line}"/>
<path d="${line}L${cx0 + cw} ${cy0 + chh}L${cx0} ${cy0 + chh}z" fill="url(#area)"/>
<path class="a draw" style="--len:${length}" d="${line}" fill="none" stroke="${C.claude}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${length} ${length}" filter="url(#glow)"/>
<circle class="a ping" cx="${ex}" cy="${ey}" r="2.4" fill="none" stroke="${C.orange}" opacity="0"/>
<circle cx="${ex}" cy="${ey}" r="2.4" fill="${C.orange}"/>`;

  const defs = `${blocks()}<linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.claude}" stop-opacity="0.34"/><stop offset="1" stop-color="${C.claude}" stop-opacity="0"/></linearGradient>`;
  const pct = (share) => n(share * 100);
  const css = `.bar{${anim('bar', LAP)}}
@keyframes bar{0%{transform:scaleY(0)}1.2%{transform:scaleY(1.24)}2.2%{transform:scaleY(.92)}3%,93%{transform:scaleY(1)}95.5%,100%{transform:scaleY(0)}}
.walk{${anim('walk', LAP, 'linear infinite')}}
@keyframes walk{0%{transform:translate(0,0)}${pct(WALK)}%,100%{transform:translate(${DX}px,${DY}px)}}
.beam{${anim('beam', LAP)}}
@keyframes beam{0%{opacity:0}1%,${pct(WALK) - 1}%{opacity:1}${pct(WALK)}%,100%{opacity:0}}
.fade{${anim('fade', LAP)}}
@keyframes fade{0%{opacity:0}1.2%,96.5%{opacity:1}98.5%,100%{opacity:0}}
.hop{${anim('hop', 0.44, 'steps(1) infinite')}}
@keyframes hop{0%{transform:translateY(0)}50%{transform:translateY(-1.2px)}}
.cheer{animation:hop .44s steps(1) infinite,cheer ${LAP}s ease-out infinite;animation-delay:calc(var(--d,0s) - var(--t,0s)),calc(0s - var(--t,0s))}
@keyframes cheer{0%,${pct(WALK)}%,100%{translate:0 0}${pct(WALK) + 2}%{translate:0 -7px}${pct(WALK) + 4}%{translate:0 0}${pct(WALK) + 6}%{translate:0 -7px}${pct(WALK) + 8}%{translate:0 0}}
.happy{${anim('happy', 5, 'steps(1) infinite')}}
@keyframes happy{0%{opacity:0}62%{opacity:1}96%{opacity:0}}`;

  const count = year.total.toLocaleString('en-US');
  return frame({
    width: FULL,
    height: PANEL,
    head: { icon: icon('calendar', 12, 11, C.claude, 14), text: 'contributions' },
    label: `${count} contributions in ${N} weeks, drawn as a city of blocks, one per day. Active on ${year.activeDays} days; the busiest day had ${year.best}. Claude's mascot walks the street in front, smiling.`,
    css,
    defs,
    body: `<path d="${ground}" fill="#1f2335" stroke="${C.bg}" stroke-width="0.7"/>
${scanner}
${city}${figures}
${chart}
${parade}
${edgeLight(FULL, PANEL, C.claude, { len: 6 })}`,
    freeze,
  });
}

