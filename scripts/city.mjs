// The year as a city: GitHub's contribution calendar drawn as isometric
// blocks, one per day, as tall as the day was busy. Claude's mascot walks the
// street in front with three companions, and a curtain of light crosses the
// city with it: each week lowers into the ground just before the light arrives
// and is raised again, day by day, as it passes.
// The corners carry the year's total, rolling into place, and the last 31 days
// as a line that draws itself. Pure function of the data.

import { BOTS, CLAWD, FULL, anim, frame, n, odometer, sprite, spriteSize, text } from './kit.mjs';
import { icon } from './icons.mjs';
import { C } from './palette.mjs';

const A = 10.6, B = 2.9; // half-width and half-height of a tile: a low, wide view
const X0 = 152, Y0 = 46; // top corner of the first tile
const STEPS = [3, 6, 9, 13, 17, 22, 27, 33]; // block heights, shortest to tallest
const PANEL = 240;
const ROOF = { FIRST_QUARTILE: '#6b3f2f', SECOND_QUARTILE: '#a85c41', THIRD_QUARTILE: C.claude, FOURTH_QUARTILE: '#ffb890' };
const LAP = 28; // seconds for one walk down the street, celebration included
const WALK = 0.86; // the share of a lap spent walking
const SINK = 0.022; // a block takes this share of a lap to go down...
const RISE = 0.06; // ...and starts back up this far into its own cycle, as the light arrives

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
      if (day.count === 0) continue;
      // The light reaches this week at `arrive`; the days rise one after another along it.
      const arrive = (LAP * WALK * (i + 0.5)) / N + day.weekday * 0.05;
      bars += `<g transform="translate(${x} ${n(y + 2 * B)})" clip-path="url(#above)"><use class="a bar" style="--h:${tall(day.count)}px;--d:${n(arrive - LAP * RISE)}s" href="#${block(day)}"/></g>`;
    }
    city += bars;
  });

  // ---- the street: scanner, mascot and companions
  const DX = n(N * A), DY = n(N * B);
  // The curtain stands on the centre line of a week and fades out upwards.
  const c0 = [n(X0 + A / 2), n(Y0 + B / 2)], c1 = [n(X0 + A / 2 - 7 * A), n(Y0 + B / 2 + 7 * B)];
  const CURTAIN = 46;
  const curtain = `<g class="a walk"><g class="a beam" opacity="0"><path d="M${c0[0]} ${c0[1]}L${c1[0]} ${c1[1]}v${-CURTAIN}L${c0[0]} ${n(c0[1] - CURTAIN)}z" fill="url(#curtain)"/><path d="M${c0[0]} ${c0[1]}L${c1[0]} ${c1[1]}" stroke="${C.cyan}" stroke-width="1.2" stroke-linecap="round"/></g></g>`;
  const LANE = 9.2;
  const stand = (k) => [X0 + (k - LANE) * A, Y0 + (k + LANE) * B + B];
  const walker = (shape, k, tint, px, i) => {
    const [x, y] = stand(k);
    const size = spriteSize(shape, px);
    return `<g class="a hop${shape === CLAWD ? ' cheer' : ''}" style="--d:${n(-i * 0.11)}s">${sprite(shape, n(x - size.w / 2), n(y - size.h), px, tint)}</g>`;
  };
  const parade = `<g class="a walk" transform="translate(${DX} ${DY})"><g class="a fade">
${walker(BOTS.ears, -7.4, C.cyan, 1.25, 3)}${walker(BOTS.blob, -5.3, C.blue, 1.25, 2)}${walker(BOTS.box, -3.2, C.purple, 1.25, 1)}${walker(CLAWD, 0.5, C.claude, 2, 0)}
</g></g>`;

  // ---- top right: the total, and two facts about the year
  const R = FULL - 16;
  const figures = `${odometer(R, 12, year.total.toLocaleString('en-US'), { scale: 3, anchor: 'end', fill: C.claude })}
${text(R, 58, 'contributions', { anchor: 'end' })}
${text(R, 76, `active days ${String(year.activeDays).padStart(4)}`, { anchor: 'end', fill: C.muted })}
${text(R, 92, `best day ${String(year.best).padStart(7)}`, { anchor: 'end', fill: C.muted })}`;

  // ---- bottom left: the last 31 days
  const cx0 = 16, cw = 176, cy0 = 178, chh = 46;
  const peak = Math.max(...year.recent, 1);
  const pts = year.recent.map((count, k) => [n(cx0 + (k * cw) / (year.recent.length - 1)), n(cy0 + chh - (count / peak) * chh)]);
  const line = pts.map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join('');
  const length = n(pts.slice(1).reduce((sum, [x, y], k) => sum + Math.hypot(x - pts[k][0], y - pts[k][1]), 0));
  const [ex, ey] = pts.at(-1);
  const chart = `${text(cx0, 158, 'last 31 days', { fill: C.muted })}
${text(cx0 + cw, 158, `peak ${peak}`, { anchor: 'end', fill: C.muted })}
<path d="M${cx0} ${cy0 + chh + 0.5}H${cx0 + cw}" stroke="${C.line}"/>
<path d="${line}L${cx0 + cw} ${cy0 + chh}L${cx0} ${cy0 + chh}z" fill="url(#area)"/>
<path class="a draw" style="--len:${length}" d="${line}" fill="none" stroke="${C.claude}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${length} ${length}"/>
<circle class="a ping" cx="${ex}" cy="${ey}" r="2.4" fill="none" stroke="${C.orange}" opacity="0"/>
<circle cx="${ex}" cy="${ey}" r="2.4" fill="${C.orange}"/>`;

  const defs = `${blocks()}<clipPath id="above"><path d="M${-A - 0.5} ${-B}L0 0.4L${A + 0.5} ${-B}V-80H${-A - 0.5}z"/></clipPath>
<linearGradient id="curtain" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${C.cyan}" stop-opacity="0.34"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></linearGradient>
<linearGradient id="area" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.claude}" stop-opacity="0.34"/><stop offset="1" stop-color="${C.claude}" stop-opacity="0"/></linearGradient>`;
  const pct = (share) => n(share * 100);
  // A block never changes shape: it is lowered through the ground, which cuts
  // it off (the clip above), and raised again. Down accelerates, up decelerates.
  const css = `.bar{${anim('bar', LAP)}}
@keyframes bar{0%{transform:translateY(0);animation-timing-function:cubic-bezier(.55,0,.85,.35)}${pct(SINK)}%{transform:translateY(var(--h))}${pct(RISE)}%{transform:translateY(var(--h));animation-timing-function:cubic-bezier(.16,1,.3,1)}${pct(RISE + 0.03)}%,100%{transform:translateY(0)}}
.walk{${anim('walk', LAP, 'linear infinite')}}
@keyframes walk{0%{transform:translate(0,0)}${pct(WALK)}%,100%{transform:translate(${DX}px,${DY}px)}}
.beam{${anim('beam', LAP)}}
@keyframes beam{0%{opacity:0}1%,${pct(WALK) - 1}%{opacity:1}${pct(WALK)}%,100%{opacity:0}}
.fade{${anim('fade', LAP)}}
@keyframes fade{0%{opacity:0}1.2%,96.5%{opacity:1}98.5%,100%{opacity:0}}
.hop{${anim('hop', 0.44, 'steps(1) infinite')}}
@keyframes hop{0%{transform:translateY(0)}50%{transform:translateY(-1.2px)}}
.cheer{animation:hop .44s steps(1) infinite,cheer ${LAP}s ease-out infinite;animation-delay:calc(var(--d,0s) - var(--t,0s)),calc(0s - var(--t,0s))}
@keyframes cheer{0%,${pct(WALK)}%,100%{translate:0 0}${pct(WALK) + 2}%{translate:0 -5px}${pct(WALK) + 4}%{translate:0 0}${pct(WALK) + 6}%{translate:0 -5px}${pct(WALK) + 8}%{translate:0 0}}
.happy{${anim('happy', 5, 'steps(1) infinite')}}
@keyframes happy{0%{opacity:0}62%{opacity:1}96%{opacity:0}}`;

  const count = year.total.toLocaleString('en-US');
  return frame({
    width: FULL,
    height: PANEL,
    head: { icon: icon('calendar', 10, 6, C.claude, 13), text: 'contributions' },
    label: `${count} contributions in ${N} weeks, drawn as a city of blocks, one per day. Active on ${year.activeDays} days; the busiest day had ${year.best}. Claude's mascot walks the street in front, smiling.`,
    css,
    defs,
    body: `<path d="${ground}" fill="#1f2335" stroke="${C.bg}" stroke-width="0.7"/>
${city}${curtain}
${figures}
${chart}
${parade}`,
    freeze,
  });
}

