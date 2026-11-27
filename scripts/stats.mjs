// Two cards of numbers: an overview whose figures roll into place beside a
// ring of active days, and the languages as a ring that draws itself.

import { LANGUAGE_TINTS } from './config.mjs';
import { HALF, anim, edgeLight, frame, n, odometer, text } from './kit.mjs';
import { icon } from './icons.mjs';
import { C } from './palette.mjs';

const H = 132;
const fmt = (v) => v.toLocaleString('en-US');
const spin = (name, seconds, reverse = false) => `.${name}{transform-box:fill-box;transform-origin:center;${anim('spin', seconds, `linear infinite${reverse ? ' reverse' : ''}`)}}`;

export function drawOverview(s, { freeze } = {}) {
  const rows = [
    ['star-fill', 'stars', s.stars, C.yellow],
    ['git-commit', 'commits/yr', s.commits, C.green],
    ['git-pull-request', 'pull requests', s.pulls, C.purple],
    ['repo', 'repositories', s.repos, C.blue],
    ['people', 'followers', s.followers, C.cyan],
  ];
  const list = rows.map(([name, label, value, tint], i) => {
    const y = 32 + i * 19;
    return `${icon(name, 12, y + 1, tint, 12)}${text(30, y, label, { fill: C.muted })}${odometer(180, y, fmt(value), { anchor: 'end', delay: i * 0.12 })}`;
  }).join('\n');

  // Of the pull requests opened in public, the share that was merged.
  const cx = 228, cy = 82, r = 28;
  const share = s.pulls / Math.max(s.pullsOpened, 1);
  const round = 2 * Math.PI * r;
  const ring = `<circle class="a orbit" cx="${cx}" cy="${cy}" r="${r + 8}" fill="none" stroke="${C.dim}" stroke-width="1" stroke-dasharray="1.5 6" stroke-linecap="round"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.line}" stroke-width="6"/>
<circle class="a draw" style="--len:${n(share * round)}" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.claude}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${n(share * round)} ${n(round)}" transform="rotate(-90 ${cx} ${cy})" filter="url(#glow)"/>
${text(cx, cy - 7, `${Math.round(share * 100)}%`, { anchor: 'middle' })}
${text(HALF - 12, 11, 'PRs merged', { anchor: 'end', fill: C.muted })}`;

  const css = `${spin('orbit', 24)}
@keyframes spin{to{transform:rotate(360deg)}}`;
  return frame({
    width: HALF,
    height: H,
    head: { icon: icon('pulse', 12, 11, C.claude, 14), text: 'overview' },
    label: `Overview: ${fmt(s.stars)} stars, ${fmt(s.commits)} commits in the last year, ${fmt(s.pulls)} of ${fmt(s.pullsOpened)} pull requests merged, ${fmt(s.repos)} public repositories, ${fmt(s.followers)} followers.`,
    css,
    body: `${list}\n${ring}\n${edgeLight(HALF, H, C.claude, { delay: 0.4 })}`,
    freeze,
  });
}

export function drawLanguages(languages, { freeze } = {}) {
  const cx = 62, cy = 76, r = 29;
  const round = 2 * Math.PI * r;
  let turned = 0;
  const arcs = languages.map((lang, i) => {
    const len = Math.max(lang.share * round - 1.6, 0.6);
    const arc = `<circle class="a draw" style="--len:${n(len)};--d:${n(i * 0.22)}s" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${LANGUAGE_TINTS[i]}" stroke-width="11" stroke-dasharray="${n(len)} ${n(round)}" transform="rotate(${n(turned * 360 - 90)} ${cx} ${cy})"/>`;
    turned += lang.share;
    return arc;
  }).join('');
  const legend = languages.map((lang, i) => {
    const y = 32 + i * 19;
    return `<rect x="118" y="${y + 3}" width="8" height="8" rx="2" fill="${LANGUAGE_TINTS[i]}"/>${text(132, y, lang.name)}${text(HALF - 12, y, `${Math.round(lang.share * 100)}%`, { anchor: 'end', fill: C.muted })}`;
  }).join('\n');

  const css = `${spin('orbit', 30, true)}
@keyframes spin{to{transform:rotate(360deg)}}`;
  return frame({
    width: HALF,
    height: H,
    head: { icon: icon('code', 12, 11, C.blue, 14), text: 'languages' },
    label: `Languages by bytes across public repositories: ${languages.map((lang) => `${lang.name} ${Math.round(lang.share * 100)}%`).join(', ')}.`,
    css,
    body: `<circle class="a orbit" cx="${cx}" cy="${cy}" r="${r + 11}" fill="none" stroke="${C.dim}" stroke-width="1" stroke-dasharray="1.5 6" stroke-linecap="round"/>
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${C.line}" stroke-width="11"/>
${arcs}
${icon('code', cx - 7, cy - 7, C.muted, 14)}
${legend}
${edgeLight(HALF, H, C.blue, { delay: 2.9 })}`,
    freeze,
  });
}
