// Re-reads the figures shown in README.md from the GitHub API and rewrites
// them in place. No dependencies; needs Node 20 or newer.
//
//   node scripts/update-figures.mjs            rewrite README.md if a figure changed
//   node scripts/update-figures.mjs --dry-run  print the figures, write nothing
//
// The README marks each figure line like this:
//
//   <!-- figures:tower -->606 stars · 97 forks · no release yet<!-- /figures -->
//   <!-- figures:date -->2026-11-28<!-- /figures -->
//
// Rules:
//   - Only public repository fields are read, so a personal token and the
//     workflow's GITHUB_TOKEN produce the same output. A private repository
//     is refused.
//   - If any request fails, the script exits non-zero and README.md is not
//     touched: the last figures that were read stay in place.
//   - The date changes only when a figure changes, so a run with nothing new
//     leaves the file byte-for-byte identical and nothing is committed.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OWNER = 'beautifulrem';
const readmePath = resolve(dirname(fileURLToPath(import.meta.url)), '../README.md');
const dryRun = process.argv.includes('--dry-run');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;

async function api(path, { allow404 = false } = {}) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'profile-readme-figures',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(20_000),
  });
  if (allow404 && res.status === 404) return null;
  if (!res.ok) throw new Error(`GET ${path} returned ${res.status}`);
  return res.json();
}

const count = (value, word) => `${value.toLocaleString('en-US')} ${word}${value === 1 ? '' : 's'}`;

async function figuresFor(name) {
  const repo = await api(`/repos/${OWNER}/${name}`);
  if (repo.private) throw new Error(`${name} is private; refusing to publish its figures`);
  const release = await api(`/repos/${OWNER}/${name}/releases/latest`, { allow404: true });
  const shipped = release ? `${release.tag_name} on ${release.published_at.slice(0, 10)}` : 'no release yet';
  return [count(repo.stargazers_count, 'star'), count(repo.forks_count, 'fork'), shipped].join(' · ');
}

const MARK = /<!-- figures:([\w.-]+) -->(.*?)<!-- \/figures -->/g;

const before = readFileSync(readmePath, 'utf8');
const names = [...before.matchAll(MARK)].map((m) => m[1]).filter((name) => name !== 'date');
if (names.length === 0) throw new Error('README.md has no figure markers');

// Read everything first. A failure here throws before anything is written.
const fresh = new Map();
for (const name of names) fresh.set(name, await figuresFor(name));

let changed = false;
let after = before.replace(MARK, (whole, name, old) => {
  if (name === 'date') return whole;
  const value = fresh.get(name);
  if (value !== old) changed = true;
  return `<!-- figures:${name} -->${value}<!-- /figures -->`;
});
if (changed) {
  const today = new Date().toISOString().slice(0, 10);
  after = after.replace(/<!-- figures:date -->.*?<!-- \/figures -->/, `<!-- figures:date -->${today}<!-- /figures -->`);
}

for (const [name, value] of fresh) console.log(`${name}: ${value}`);
if (dryRun) {
  console.log(changed ? 'dry run: README.md would change' : 'dry run: no change');
} else if (changed) {
  writeFileSync(readmePath, after);
  console.log('README.md updated');
} else {
  console.log('no change');
}
