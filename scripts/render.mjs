// Draws the three panels in assets/ and refreshes the numbers in README.md.
// No dependencies; needs Node 20 or newer and a GitHub token.
//
//   GH_TOKEN=$(gh auth token) node scripts/render.mjs    write whatever changed
//   node scripts/render.mjs --dry-run                    print what was read, write nothing
//   node scripts/render.mjs --freeze=5 --out=DIR         stills at second 5, for previews
//
// README.md marks each number like this:
//
//   <!-- n:tower -->615<!-- /n -->       stars of a project
//   <!-- n:date -->2026-11-28<!-- /n -->  the day the numbers last changed
//
// Rules:
//   - Only public facts are read. A private repository is refused.
//   - If any request fails, the script exits non-zero and nothing is written:
//     the last panels and numbers stay in place.
//   - A run with nothing new leaves every file byte-for-byte identical, so
//     nothing is committed.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { drawAgents } from './agents.mjs';
import { CUTS, OWNER } from './config.mjs';
import { drawDeck } from './deck.mjs';
import { drawGrid } from './grid.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=')[1];
const dryRun = process.argv.includes('--dry-run');
const freeze = arg('freeze') == null ? undefined : Number(arg('freeze'));
const outDir = arg('out') ? resolve(arg('out')) : resolve(root, 'assets');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
if (!token) throw new Error('Set GITHUB_TOKEN or GH_TOKEN: the contribution calendar needs the GraphQL API');

async function github(path, init = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'profile-readme-render',
      Authorization: `Bearer ${token}`,
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`${init.method || 'GET'} ${path} returned ${res.status}`);
  return res.json();
}

// ---- read. A failure anywhere here throws before anything is written. ------

const numbers = new Map();
for (const { name } of CUTS) {
  const repo = await github(`/repos/${OWNER}/${name}`);
  if (repo.private) throw new Error(`${name} is private; refusing to publish anything about it`);
  numbers.set(name, repo.stargazers_count.toLocaleString('en-US'));
}

// The calendar as the profile page shows it: one level per day, no counts.
// The range is pinned to whole UTC days so every token sees the same weeks.
const to = new Date(new Date().toISOString().slice(0, 10) + 'T23:59:59Z');
const from = new Date(to.getTime() - 364 * 86_400_000);
from.setUTCHours(0, 0, 0, 0);
const query = `query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){contributionsCollection(from:$from,to:$to){contributionCalendar{totalContributions weeks{contributionDays{weekday contributionLevel}}}}}}`;
const answer = await github('/graphql', { method: 'POST', body: JSON.stringify({ query, variables: { login: OWNER, from: from.toISOString(), to: to.toISOString() } }) });
if (answer.errors || !answer.data?.user) throw new Error(`GraphQL: ${JSON.stringify(answer.errors || 'no such user')}`);
const calendar = answer.data.user.contributionsCollection.contributionCalendar;
const year = {
  total: calendar.totalContributions,
  weeks: calendar.weeks.map((week) => week.contributionDays.map((day) => ({ weekday: day.weekday, level: day.contributionLevel }))),
};

// ---- draw and compare ------------------------------------------------------

const panels = {
  'deck.svg': drawDeck({ freeze }),
  'agents.svg': drawAgents({ freeze }),
  'year.svg': drawGrid(year, { freeze }),
};

const read = (path) => {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
};
const writes = [];
for (const [file, svg] of Object.entries(panels)) {
  const path = resolve(outDir, file);
  if (svg !== read(path)) writes.push([path, svg]);
}

if (freeze === undefined) {
  const readmePath = resolve(root, 'README.md');
  const MARK = /<!-- n:([\w.-]+) -->(.*?)<!-- \/n -->/g;
  const before = readFileSync(readmePath, 'utf8');
  for (const [, name] of before.matchAll(MARK)) if (name !== 'date' && !numbers.has(name)) throw new Error(`README.md marks a number for ${name}, which is not in config.mjs`);
  let after = before.replace(MARK, (whole, name) => (name === 'date' ? whole : `<!-- n:${name} -->${numbers.get(name)}<!-- /n -->`));
  if (after !== before || writes.length) {
    after = after.replace(/<!-- n:date -->.*?<!-- \/n -->/, `<!-- n:date -->${new Date().toISOString().slice(0, 10)}<!-- /n -->`);
    if (after !== before) writes.push([readmePath, after]);
  }
}

// ---- write -----------------------------------------------------------------

for (const [name, value] of numbers) console.log(`${name}: ${value} stars`);
console.log(`year: ${year.total} contributions over ${year.weeks.length} weeks`);
const names = writes.map(([path]) => path.replace(root + '/', '')).join(', ');
if (writes.length === 0) console.log('no change');
else if (dryRun) console.log(`dry run: would write ${names}`);
else {
  mkdirSync(outDir, { recursive: true });
  for (const [path, content] of writes) writeFileSync(path, content);
  console.log(`wrote ${names}`);
}
