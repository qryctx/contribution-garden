#!/usr/bin/env node
/* Contribution Garden generator — runs inside GitHub Actions.
   Reads the contribution calendar via GraphQL and writes an animated SVG. */
import { createRequire } from 'node:module';
import { writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const require = createRequire(import.meta.url);
const { renderGardenSVG, validatePalette, absoluteLevel, milestones, shareCaption, orgMembers, orgTitle, ORG_MEMBER_CAP, parseUsernames, trimFutureDays, gardenStats } = require('./garden.cjs');

const username = process.env.INPUT_USERNAME || process.env.GITHUB_REPOSITORY_OWNER;
let usernames = parseUsernames(username);
const org = (process.env.INPUT_ORG || '').trim();
const theme = (process.env.INPUT_THEME || 'spring').trim().toLowerCase() || 'spring';
const output = process.env.INPUT_OUTPUT || 'garden.svg';
const token = process.env.INPUT_TOKEN || process.env.GITHUB_TOKEN;

if (!org && !usernames.length) { console.error('Missing username input (or set org: for an org garden).'); process.exit(1); }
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

// One GraphQL request per gardener, retried on transient failures so a
// flaky morning doesn't leave yesterday's garden up.
async function fetchUser(login) {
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
        body: JSON.stringify({ query, variables: { login } }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok || res.status < 500) break;
      console.warn(`GitHub GraphQL ${res.status} for ${login}, retrying (${attempt}/3)…`);
    } catch (e) {
      if (attempt === 3) { console.error(`Network error talking to GitHub: ${e.message}`); process.exit(1); }
      console.warn(`Network hiccup (${e.message}), retrying (${attempt}/3)…`);
    }
    await new Promise(r => setTimeout(r, attempt * 2000));
  }
  if (!res.ok) {
    console.error(`GitHub GraphQL request failed for ${login}: ${res.status} ${await res.text()}`);
    process.exit(1);
  }
  const json = await res.json();
  if (json.errors?.length) {
    console.error('GitHub GraphQL errors:', JSON.stringify(json.errors));
    process.exit(1);
  }
  if (!json.data?.user) {
    console.error(`GitHub user "${login}" not found (or token cannot see them).`);
    process.exit(1);
  }
  return json.data.user;
}

// Org garden: one plot for a whole organization. Members come from
// GraphQL (public members for the default token; a PAT with read:org
// sees private members too), capped so API cost stays bounded.
if (org) {
  let res;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      res = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'contribution-garden' },
        body: JSON.stringify({
          query: 'query($login:String!){ organization(login:$login){ membersWithRole(first:100){ totalCount nodes{ login } } } }',
          variables: { login: org },
        }),
        signal: AbortSignal.timeout(15000),
      });
      if (res.ok || res.status < 500) break;
      console.warn(`GitHub GraphQL ${res.status} for org ${org}, retrying (${attempt}/3)…`);
    } catch (e) {
      if (attempt === 3) { console.error(`Network error talking to GitHub (org ${org}): ${e.message}`); process.exit(1); }
      console.warn(`Network hiccup (${e.message}), retrying (${attempt}/3)…`);
    }
    await new Promise(r => setTimeout(r, attempt * 2000));
  }
  if (!res.ok) { console.error(`GitHub GraphQL request failed for org ${org}: ${res.status} ${await res.text()}`); process.exit(1); }
  const orgJson = await res.json();
  const members = orgJson.data?.organization?.membersWithRole;
  if (!members) {
    const why = orgJson.errors?.map(e => e.message).join('; ');
    console.error(`GitHub organization "${org}" not found (or token cannot see its members).${why ? ' GraphQL: ' + why : ''}`);
    process.exit(1);
  }
  usernames = orgMembers(members.nodes);
  if (!usernames.length) { console.error(`Organization "${org}" has no visible members to plant.`); process.exit(1); }
  if (members.totalCount > ORG_MEMBER_CAP && usernames.length >= ORG_MEMBER_CAP) {
    console.warn(`Org garden capped at ${ORG_MEMBER_CAP} members (${members.totalCount} total); planting the first ${usernames.length}.`);
  }
  console.log(`🏢 Org garden for ${org}: ${usernames.length} gardeners`);
}

const users = [];
for (const login of usernames) users.push(await fetchUser(login));
const json = { data: { user: users[0] } };

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
// Merge every gardener's calendar by date. A team garden levels by fixed
// thresholds on count / sqrt(members), so bigger teams bloom more without
// every day becoming a tree.
const byDate = new Map();
for (const user of users) {
  for (const week of user.contributionsCollection.contributionCalendar.weeks) {
    for (const d of week.contributionDays) {
      const entry = byDate.get(d.date) ?? { date: d.date, count: 0, level: 0 };
      entry.count += d.contributionCount;
      entry.level = Math.max(entry.level, LEVEL[d.contributionLevel] ?? 0);
      byDate.set(d.date, entry);
    }
  }
}
const scale = (process.env.INPUT_SCALE || 'quartile').trim().toLowerCase();
if (scale !== 'quartile' && scale !== 'absolute') console.warn(`Unknown scale "${process.env.INPUT_SCALE}", using quartile.`);
const teamFactor = Math.sqrt(users.length);
// "Today" in the gardener's timezone (UTC by default): future calendar
// days are trimmed, the today ring and auto theme follow this date.
let todayStr = new Date().toISOString().slice(0, 10);
if (process.env.INPUT_TIMEZONE) {
  try {
    todayStr = new Intl.DateTimeFormat('en-CA', { timeZone: process.env.INPUT_TIMEZONE }).format(new Date());
  } catch { console.warn(`Unknown timezone "${process.env.INPUT_TIMEZONE}", using UTC.`); }
}
const pastYear = year !== null && year < Number(todayStr.slice(0, 4));
const days = trimFutureDays([...byDate.values()].sort((a, b) => a.date < b.date ? -1 : 1), todayStr).map(d => ({
  date: d.date,
  count: d.count,
  // scale:absolute (and any team garden) uses fixed thresholds; a solo
  // quartile garden follows GitHub coloring. 20+ solo grows a tree.
  level: (scale === 'absolute' || users.length > 1)
    ? absoluteLevel(Math.round(d.count / teamFactor))
    : (d.count >= 20 ? 5 : d.level),
}));

// Primary language decides the garden's accent flower color.
const langCounts = new Map();
for (const repo of users.flatMap(u => u.repositories?.nodes ?? [])) {
  const lang = repo.primaryLanguage;
  if (lang?.name) {
    const entry = langCounts.get(lang.name) ?? { count: 0, color: lang.color };
    entry.count++; langCounts.set(lang.name, entry);
  }
}
const topLang = [...langCounts.entries()].sort((a, b) => b[1].count - a[1].count)[0];
const options = topLang ? { accent: topLang[1].color || undefined, language: topLang[0] } : {};
const GARDEN_TYPES = ['flower', 'vegetable', 'orchard', 'forest', 'aquarium', 'space'];
options.type = (process.env.INPUT_GARDEN_TYPE || 'flower').trim().toLowerCase();
if (!GARDEN_TYPES.includes(options.type)) { console.warn(`Unknown garden-type "${process.env.INPUT_GARDEN_TYPE}", using flower.`); options.type = 'flower'; }
options.lang = (process.env.INPUT_LANG || 'zh').trim().toLowerCase();
if (options.lang !== 'zh' && options.lang !== 'en') { console.warn(`Unknown lang "${process.env.INPUT_LANG}", using zh.`); options.lang = 'zh'; }
if (process.env.INPUT_TITLE) options.title = process.env.INPUT_TITLE;
else if (org) options.title = orgTitle(org, options.lang);
else if (users.length > 1) options.title = usernames.join(' + ') + (options.lang === 'en' ? "'s team garden" : ' 的团队花园');
if (year) options.period = options.lang === 'en' ? String(year) : `${year} 年`;
options.today = pastYear ? null : todayStr; // no "today" ring on a past year
options.streakGrace = !pastYear;
options.now = new Date(todayStr + 'T12:00:00'); // auto theme follows gardener's date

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

const svg = renderGardenSVG(days, org || usernames.join(','), theme, 'GitHub contributions', options);
mkdirSync(dirname(output) || '.', { recursive: true });
writeFileSync(output, svg);
console.log(`🌱 Wrote ${output} for ${org || usernames.join(',')} (${days.length} days, theme=${theme})`);

// Optional dark-mode twin for <picture> READMEs.
const darkOutput = process.env.INPUT_DARK_OUTPUT;
if (darkOutput) {
  const darkOptions = { ...options };
  delete darkOptions.palette;
  const darkSvg = renderGardenSVG(days, org || usernames.join(','), 'night', 'GitHub contributions', darkOptions);
  mkdirSync(dirname(darkOutput) || '.', { recursive: true });
  writeFileSync(darkOutput, darkSvg);
  console.log(`🌙 Wrote ${darkOutput} (dark twin)`);
}

// Action outputs + a friendly run summary, so workflows can react to the
// garden (e.g. only commit on bloom days) and humans see stats at a glance.
const stats = gardenStats(days, options);
const { total, active, blooms, streak } = stats;
const moments = milestones(days, options.lang, options);
if (process.env.GITHUB_OUTPUT) {
  appendFileSync(process.env.GITHUB_OUTPUT,
    `total=${total}\nactive-days=${active}\nblooms=${blooms}\nstreak=${streak}\n` +
    `milestones=${moments.map(m => m.label).join(' / ')}\n`);
}
if (process.env.GITHUB_STEP_SUMMARY) {
  const en = options.lang === 'en';
  const momentLine = moments.length
    ? `\n${en ? '🏅 Milestones' : '🏅 里程碑'}: ` +
      moments.map(m => `${m.emoji} ${m.label}${m.justReached ? (en ? ' 🎉 just reached!' : ' 🎉 刚刚达成！') : ''}`).join(' · ') + '\n'
    : '';
  appendFileSync(process.env.GITHUB_STEP_SUMMARY,
    `## 🌱 Contribution Garden\n\n` +
    (en
      ? `| Contributions | Active days | Blooms | Streak |\n|---|---|---|---|\n| ${total} | ${active} | ${blooms} | ${streak} days |\n`
      : `| 贡献 | 活跃天数 | 开花 | 连续 |\n|---|---|---|---|\n| ${total} | ${active} | ${blooms} | ${streak} 天 |\n`) +
    momentLine +
    `\n${en ? 'Share caption (copy & post)' : '分享文案（复制即可发）'}:\n\n` +
    '```\n' + shareCaption(days, org || usernames.join(' + '), options.lang, options) + '\n```\n\n' +
    `Theme: \`${theme}\` · Type: \`${options.type}\` · Gardeners: ${org ? org + ' (' + usernames.length + ' members)' : usernames.join(', ')}\n`);
}
