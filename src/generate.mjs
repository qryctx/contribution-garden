#!/usr/bin/env node
/* Contribution Garden generator — runs inside GitHub Actions.
   Reads the contribution calendar via GraphQL and writes an animated SVG. */
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const require = createRequire(import.meta.url);
const { renderGardenSVG, validatePalette, absoluteLevel } = require('./garden.cjs');

const username = process.env.INPUT_USERNAME || process.env.GITHUB_REPOSITORY_OWNER;
const theme = process.env.INPUT_THEME || 'spring';
const output = process.env.INPUT_OUTPUT || 'garden.svg';
const token = process.env.INPUT_TOKEN || process.env.GITHUB_TOKEN;

if (!username) { console.error('Missing username input.'); process.exit(1); }
if (!token) { console.error('Missing token. Pass `token: ${{ github.token }}` (the default) or a PAT.'); process.exit(1); }

let year = process.env.INPUT_YEAR ? parseInt(process.env.INPUT_YEAR, 10) : null;
if (year !== null && (!Number.isInteger(year) || year < 2008 || year > new Date().getUTCFullYear())) {
  console.warn(`Ignoring invalid year "${process.env.INPUT_YEAR}" (expected 2008..${new Date().getUTCFullYear()}), using last 12 months.`);
  year = null;
}
const range = year ? `(from: "${year}-01-01T00:00:00Z", to: "${year}-12-31T23:59:59Z")` : '';
const query = `
  query($login: String!) {
    user(login: $login) {
      repositories(first: 100, ownerAffiliations: OWNER, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
        nodes { primaryLanguage { name color } }
      }
      contributionsCollection${range} {
        contributionCalendar {
          weeks {
            contributionDays { date contributionCount contributionLevel }
          }
        }
      }
    }
  }`;

// One GraphQL request, retried on transient failures so a flaky morning
// doesn't leave yesterday's garden up.
let res;
for (let attempt = 1; attempt <= 3; attempt++) {
  try {
    res = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'User-Agent': 'contribution-garden',
      },
      body: JSON.stringify({ query, variables: { login: username } }),
      signal: AbortSignal.timeout(15000),
    });
    if (res.ok || res.status < 500) break;
    console.warn(`GitHub GraphQL ${res.status}, retrying (${attempt}/3)…`);
  } catch (e) {
    if (attempt === 3) { console.error(`Network error talking to GitHub: ${e.message}`); process.exit(1); }
    console.warn(`Network hiccup (${e.message}), retrying (${attempt}/3)…`);
  }
  await new Promise(r => setTimeout(r, attempt * 2000));
}

if (!res.ok) {
  console.error(`GitHub GraphQL request failed: ${res.status} ${await res.text()}`);
  process.exit(1);
}
const json = await res.json();
if (json.errors?.length) {
  console.error('GitHub GraphQL errors:', JSON.stringify(json.errors));
  process.exit(1);
}

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
if (!json.data?.user) {
  console.error(`GitHub user "${username}" not found (or token cannot see them).`);
  process.exit(1);
}
const weeks = json.data.user.contributionsCollection.contributionCalendar.weeks;
const days = weeks.flatMap(w => w.contributionDays).map(d => ({
  date: d.date,
  count: d.contributionCount,
  // scale:absolute uses fixed thresholds; quartile follows GitHub coloring.
  // Either way, a truly prolific day (20+) grows into a tree.
  level: process.env.INPUT_SCALE === 'absolute'
    ? absoluteLevel(d.contributionCount)
    : (d.contributionCount >= 20 ? 5 : (LEVEL[d.contributionLevel] ?? 0)),
}));

// Primary language decides the garden's accent flower color.
const langCounts = new Map();
for (const repo of json.data.user.repositories?.nodes ?? []) {
  const lang = repo.primaryLanguage;
  if (lang?.name) {
    const entry = langCounts.get(lang.name) ?? { count: 0, color: lang.color };
    entry.count++; langCounts.set(lang.name, entry);
  }
}
const topLang = [...langCounts.entries()].sort((a, b) => b[1].count - a[1].count)[0];
const options = topLang ? { accent: topLang[1].color || undefined, language: topLang[0] } : {};
options.type = process.env.INPUT_GARDEN_TYPE || 'flower';
options.lang = process.env.INPUT_LANG || 'zh';
if (year) options.period = options.lang === 'en' ? String(year) : `${year} 年`;
if (process.env.INPUT_TIMEZONE) {
  try {
    options.today = new Intl.DateTimeFormat('en-CA', { timeZone: process.env.INPUT_TIMEZONE }).format(new Date());
  } catch { console.warn(`Unknown timezone "${process.env.INPUT_TIMEZONE}", using UTC.`); }
}

// Community themes live in themes/<id>.json (see docs/THEMES.md).
const { THEMES } = require('./garden.cjs');
if (theme !== 'auto' && !THEMES[theme]) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(theme)) {
    console.warn(`Invalid theme id "${theme}", falling back to spring.`);
  } else {
    try {
      const { readFileSync } = await import('node:fs');
      const community = JSON.parse(readFileSync(new URL(`../themes/${theme}.json`, import.meta.url), 'utf8'));
      if (!validatePalette(community.palette)) throw new Error('palette failed color validation');
      options.palette = community.palette;
      console.log(`Using community theme "${community.name}" by ${community.author}`);
    } catch (e) {
      console.warn(`Theme "${theme}" not usable (${e.message}), falling back to spring.`);
    }
  }
}

const svg = renderGardenSVG(days, username, theme, 'GitHub contributions', options);
mkdirSync(dirname(output) || '.', { recursive: true });
writeFileSync(output, svg);
console.log(`🌱 Wrote ${output} for ${username} (${days.length} days, theme=${theme})`);

// Optional dark-mode twin for <picture> READMEs.
const darkOutput = process.env.INPUT_DARK_OUTPUT;
if (darkOutput) {
  const darkOptions = { ...options };
  delete darkOptions.palette;
  const darkSvg = renderGardenSVG(days, username, 'night', 'GitHub contributions', darkOptions);
  mkdirSync(dirname(darkOutput) || '.', { recursive: true });
  writeFileSync(darkOutput, darkSvg);
  console.log(`🌙 Wrote ${darkOutput} (dark twin)`);
}
