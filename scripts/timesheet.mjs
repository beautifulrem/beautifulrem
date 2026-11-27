// Draws the timesheet: one row per cut, months across.
//
//   a line    from the day a repository was created to its last push
//   a tick    for every release
//   a ring    for every hackathon build, on the day its repository was created
//   a dot     for every pull request merged into someone else's repository
//
// Pure function, no dependencies, no clock: the same data gives the same SVG.
// Words and numerals come pre-outlined from lettering.json.

import { CUTS } from './config.mjs';
import { MARGIN, W, sheet } from './sheet.mjs';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const n = (v) => Math.round(v * 10) / 10;
const day = (iso) => Date.parse(iso.slice(0, 10) + 'T00:00:00Z');
const monthIndex = (iso) => Number(iso.slice(0, 4)) * 12 + Number(iso.slice(5, 7)) - 1;

// Whole months, from the month of the first fact (twelve months back at most)
// through the month of the last one.
export function windowFor(data) {
  const last = monthIndex(data.through);
  const first = Math.max(monthIndex(data.since), last - 11);
  return { first, months: last - first + 1 };
}

// "March to November 2026", or "November 2025 to October 2026".
export function describeWindow(data) {
  const { first, months } = windowFor(data);
  const last = first + months - 1;
  const name = (m) => LONG[m % 12];
  const year = (m) => Math.floor(m / 12);
  return year(first) === year(last) ? `${name(first)} to ${name(last)} ${year(last)}` : `${name(first)} ${year(first)} to ${name(last)} ${year(last)}`;
}

export function drawTimesheet(t, data, lettering) {
  const { first, months } = windowFor(data);
  const start = Date.UTC(Math.floor(first / 12), first % 12, 1);
  const end = Date.UTC(Math.floor((first + months) / 12), (first + months) % 12, 1);
  const x0 = 150, x1 = W - MARGIN;
  const x = (ms) => n(x0 + ((Math.min(Math.max(ms, start), end) - start) / (end - start)) * (x1 - x0));
  const inWindow = (ms) => ms >= start && ms < end;

  const top = 82, pitch = 30;
  const rowY = (i) => top + 18 + i * pitch + (i >= CUTS.length ? 8 : 0);
  const bottom = rowY(CUTS.length + 1) + 16;
  const H = bottom + 24;

  const word = (text, tx, ty, fill, set = 'label') => `<path transform="translate(${n(tx)} ${ty})" d="${lettering[set][text].d}" fill="${fill}"/>`;

  // Month rulings and labels. January carries the year instead of its name.
  let grid = '';
  for (let i = 0; i <= months; i++) {
    const m = first + i;
    const gx = x(Date.UTC(Math.floor(m / 12), m % 12, 1));
    grid += `<path d="M${gx} ${top}V${bottom}" stroke="${t.faint}" stroke-width="1"/>`;
    if (i === months) break;
    if (m % 12 === 0) {
      let dx = gx + 6;
      for (const digit of String(Math.floor(m / 12))) {
        grid += word(digit, dx, top - 12, t.ink);
        dx += lettering.label[digit].w;
      }
    } else {
      grid += word(MONTHS[m % 12], gx + 6, top - 12, t.soft);
    }
  }

  let marks = '';
  CUTS.forEach((cut, i) => {
    const repo = data.repos[cut.name];
    const y = rowY(i);
    const c = t[cut.pencil];
    marks += word(String(i + 1), MARGIN, y + 8.5, c, 'numeral');
    const from = day(repo.created), to = day(repo.pushed);
    if (to >= start) {
      // Open on the left when the repository is older than the window.
      const a = x(from), b = Math.max(x(to), a + 0.1);
      marks += `<path d="M${a} ${y}H${b}" stroke="${c}" stroke-width="5" stroke-linecap="${from < start ? 'butt' : 'round'}"/>`;
    }
    for (const released of repo.releases) {
      const at = day(released);
      if (inWindow(at)) marks += `<path d="M${x(at)} ${y - 8}V${y + 8}" stroke="${t.ink}" stroke-width="1.75" stroke-linecap="round"/>`;
    }
  });

  const hy = rowY(CUTS.length);
  marks += word('hackathons', MARGIN, hy + 6, t.soft);
  for (const created of data.hackathons) {
    const at = day(created);
    if (inWindow(at)) marks += `<circle cx="${x(at)}" cy="${hy}" r="4" stroke="${t.ink}" stroke-width="1.75"/>`;
  }

  const uy = rowY(CUTS.length + 1);
  marks += word('upstream', MARGIN, uy + 6, t.soft);
  for (const merged of data.merged) {
    const at = day(merged);
    if (inWindow(at)) marks += `<circle cx="${x(at)}" cy="${uy}" r="3.5" fill="${t.ink}"/>`;
  }

  const label = `Timesheet, ${describeWindow(data)}: one line per project from the day it was created to its last push, a tick for each release, a ring for each hackathon build, a dot for each patch merged upstream.`;
  return sheet(t, H, label, `<g fill="none">${grid}</g>\n<g fill="none">${marks}</g>`);
}
