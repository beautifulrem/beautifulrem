// Draws the timesheet: the last twelve calendar months, one row per cut.
//
//   a line   from the day a repository was created to its last push
//   a tick   for every release
//   a dot    for every pull request merged into someone else's repository
//
// Pure function, no dependencies, no clock: the same data gives the same SVG.
// Words and numerals come pre-outlined from lettering.json.

import { CUTS } from './config.mjs';

const W = 846;
const DAY = 86_400_000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const n = (v) => Math.round(v * 10) / 10;
const day = (iso) => Date.parse(iso.slice(0, 10) + 'T00:00:00Z');

// The window: twelve whole months ending with the month of `through` (YYYY-MM-DD).
export function windowFor(through) {
  const [y, m] = through.split('-').map(Number);
  return { start: Date.UTC(y, m - 12, 1), end: Date.UTC(y, m, 1) };
}

export function drawTimesheet(t, data, lettering) {
  const { start, end } = windowFor(data.through);
  const x0 = 150, x1 = W - 40;
  const x = (ms) => n(x0 + ((Math.min(Math.max(ms, start), end) - start) / (end - start)) * (x1 - x0));
  const inWindow = (ms) => ms >= start && ms < end;

  const top = 82, pitch = 28;
  const rowY = (i) => top + 14 + i * pitch + (i >= CUTS.length ? 10 : 0);
  const rows = CUTS.length + 2;
  const bottom = rowY(rows - 1) + 14;
  const H = bottom + 26;

  const word = (text, tx, ty, fill, set = 'label') => `<path transform="translate(${n(tx)} ${ty})" d="${lettering[set][text].d}" fill="${fill}"/>`;

  // Month rulings and labels. January carries the year instead of its name.
  let grid = '';
  for (let i = 0; i <= 12; i++) {
    const at = new Date(start);
    at.setUTCMonth(at.getUTCMonth() + i);
    const gx = x(at.getTime());
    grid += `<path d="M${gx} ${top}V${bottom}" stroke="${t.faint}" stroke-width="1"/>`;
    if (i === 12) break;
    if (at.getUTCMonth() === 0) {
      let dx = gx + 6;
      for (const digit of String(at.getUTCFullYear())) {
        grid += word(digit, dx, top - 12, t.ink);
        dx += lettering.label[digit].w;
      }
    } else {
      grid += word(MONTHS[at.getUTCMonth()], gx + 6, top - 12, t.soft);
    }
  }

  // A lifeline. Open on the left when the repository is older than the window.
  const line = (from, to, y, stroke, width, opacity) => {
    if (to < start) return '';
    const open = from < start;
    const a = x(from), b = Math.max(x(to), a + 0.1);
    return `<path d="M${a} ${y}H${b}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="${open ? 'butt' : 'round'}"${opacity ? ` opacity="${opacity}"` : ''}/>`;
  };

  let marks = '';
  CUTS.forEach((cut, i) => {
    const repo = data.repos[cut.name];
    const y = rowY(i);
    const c = t[cut.pencil];
    marks += word(String(i + 1), 40, y + 9, c, 'numeral');
    marks += line(day(repo.created), day(repo.pushed), y, c, 6);
    for (const released of repo.releases) {
      const at = day(released);
      if (inWindow(at)) marks += `<path d="M${x(at)} ${y - 8}V${y + 8}" stroke="${t.ink}" stroke-width="1.75" stroke-linecap="round"/>`;
    }
  });

  const hy = rowY(CUTS.length);
  marks += word('hackathons', 40, hy + 6, t.soft);
  for (const repo of data.hackathons) marks += line(day(repo.created), day(repo.pushed), hy, t.soft, 6, 0.55);

  const uy = rowY(CUTS.length + 1);
  marks += word('upstream', 40, uy + 6, t.soft);
  for (const merged of data.merged) {
    const at = day(merged);
    if (inWindow(at)) marks += `<circle cx="${x(at)}" cy="${uy}" r="3.5" fill="${t.ink}"/>`;
  }

  const label = 'Timesheet of the last twelve months: one line per project from the day it was created to its last push, a tick for each release, a dot for each patch merged upstream.';
  const slot = (cx) => `<rect x="${cx - 17}" y="19" width="34" height="10" rx="5"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${label}">
<title>${label}</title>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="8" fill="${t.paper}" stroke="${t.edge}"/>
<g fill="${t.hole}" stroke="${t.edge}" stroke-width="1">${slot(W / 2 - 168)}<circle cx="${W / 2}" cy="24" r="7"/>${slot(W / 2 + 168)}</g>
<g fill="none">${grid}</g>
<g fill="none">${marks}</g>
</svg>
`;
}
