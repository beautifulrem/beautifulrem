// Re-reads everything on the profile that is a fact about GitHub, and rewrites
// it in place: the figure lines in README.md and the timesheet in assets/.
// No dependencies; needs Node 20 or newer.
//
//   node scripts/update-figures.mjs            write whatever changed
//   node scripts/update-figures.mjs --dry-run  print what was read, write nothing
//
// README.md marks each figure line like this:
//
//   <!-- figures:tower -->606 stars · 97 forks · no release yet<!-- /figures -->
//   <!-- figures:date -->2026-11-28<!-- /figures -->
//
// Rules:
//   - Only public fields are read, so a personal token and the workflow's
//     GITHUB_TOKEN give the same output. A private repository is refused.
//   - If any request fails, the script exits non-zero and nothing is written:
//     the last facts that were read stay in place.
//   - The date changes only when a fact changes. A run with nothing new leaves
//     every file byte-for-byte identical, so nothing is committed.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CUTS, HACKATHONS, OWNER } from './config.mjs';
import { THEMES } from './palette.mjs';
import { drawTimesheet } from './timesheet.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readmePath = resolve(root, 'README.md');
const dryRun = process.argv.includes('--dry-run');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

async function api(path) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'profile-readme-figures',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) throw new Error(`GET ${path} returned ${res.status}`);
  return res.json();
}

async function repository(name) {
  const repo = await api(`/repos/${OWNER}/${name}`);
  if (repo.private) throw new Error(`${name} is private; refusing to publish anything about it`);
  return repo;
}

// ---- read. A failure anywhere here throws before anything is written. ------

const repos = {};
const figures = new Map();
const count = (value, noun) => `${value.toLocaleString('en-US')} ${noun}${value === 1 ? '' : 's'}`;

for (const { name } of CUTS) {
  const repo = await repository(name);
  const releases = (await api(`/repos/${OWNER}/${name}/releases?per_page=100`))
    .filter((release) => !release.draft && !release.prerelease)
    .sort((a, b) => b.published_at.localeCompare(a.published_at));
  repos[name] = {
    created: repo.created_at.slice(0, 10),
    pushed: repo.pushed_at.slice(0, 10),
    releases: releases.map((release) => release.published_at.slice(0, 10)).sort(),
  };
  const shipped = releases[0] ? `${releases[0].tag_name} on ${releases[0].published_at.slice(0, 10)}` : 'no release yet';
  figures.set(name, [count(repo.stargazers_count, 'star'), count(repo.forks_count, 'fork'), shipped].join(' · '));
}

const hackathons = [];
for (const name of HACKATHONS) {
  const repo = await repository(name);
  hackathons.push({ created: repo.created_at.slice(0, 10), pushed: repo.pushed_at.slice(0, 10) });
}

const query = encodeURIComponent(`author:${OWNER} type:pr is:merged is:public -user:${OWNER}`);
const search = await api(`/search/issues?q=${query}&per_page=100`);
if (search.incomplete_results) throw new Error('the pull request search came back incomplete');
const merged = search.items.map((item) => item.pull_request.merged_at.slice(0, 10)).sort();

// The timesheet runs through the month of the newest fact, not through today,
// so a quiet week redraws nothing.
const through = [...Object.values(repos).map((repo) => repo.pushed), ...hackathons.map((repo) => repo.pushed), ...merged].sort().at(-1);
const data = { through, repos, hackathons, merged };

// ---- compare ---------------------------------------------------------------

const lettering = JSON.parse(readFileSync(resolve(root, 'scripts/lettering.json'), 'utf8'));
const writes = [];
const read = (path) => {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return null;
  }
};

for (const [mode, theme] of Object.entries(THEMES)) {
  const path = resolve(root, `assets/timesheet-${mode}.svg`);
  const svg = drawTimesheet(theme, data, lettering);
  if (svg !== read(path)) writes.push([path, svg]);
}

const MARK = /<!-- figures:([\w.-]+) -->(.*?)<!-- \/figures -->/g;
const before = readFileSync(readmePath, 'utf8');
const marked = [...before.matchAll(MARK)].map((m) => m[1]).filter((name) => name !== 'date');
for (const name of marked) if (!figures.has(name)) throw new Error(`README.md marks figures for ${name}, which is not in config.mjs`);

let after = before.replace(MARK, (whole, name) => (name === 'date' ? whole : `<!-- figures:${name} -->${figures.get(name)}<!-- /figures -->`));
if (after !== before || writes.length) {
  const today = new Date().toISOString().slice(0, 10);
  after = after.replace(/<!-- figures:date -->.*?<!-- \/figures -->/, `<!-- figures:date -->${today}<!-- /figures -->`);
  writes.push([readmePath, after]);
}

// ---- write -----------------------------------------------------------------

for (const [name, value] of figures) console.log(`${name}: ${value}`);
console.log(`timesheet through ${through}: ${hackathons.length} hackathon builds, ${merged.length} merged upstream`);
if (writes.length === 0) {
  console.log('no change');
} else if (dryRun) {
  console.log(`dry run: would write ${writes.map(([path]) => path.slice(root.length + 1)).join(', ')}`);
} else {
  for (const [path, content] of writes) writeFileSync(path, content);
  console.log(`wrote ${writes.map(([path]) => path.slice(root.length + 1)).join(', ')}`);
}
