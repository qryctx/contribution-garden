import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const G = require('../src/garden.cjs');

test('renders an animated SVG for every theme', () => {
  for (const theme of Object.keys(G.THEMES)) {
    const svg = G.renderGardenSVG(G.demoDays('octocat'), 'octocat', theme, 'sample data');
    assert.ok(svg.startsWith('<svg'), theme);
    assert.ok(svg.includes('@keyframes sway'), theme);
    assert.ok(svg.includes('octocat'), theme);
  }
});

test('empty garden still renders resting soil', () => {
  const days = Array.from({ length: 364 }, (_, i) => ({
    date: new Date(Date.now() - (363 - i) * 864e5).toISOString().slice(0, 10),
    level: 0, count: 0,
  }));
  const svg = G.renderGardenSVG(days, 'quiet', 'spring', 'sample data');
  assert.ok(svg.includes('0'));
});

test('escapes usernames', () => {
  const svg = G.renderGardenSVG(G.demoDays('x'), '<script>', 'spring', 's');
  assert.ok(!svg.includes('<script>'));
});

test('auto theme follows the season', () => {
  assert.equal(G.resolveTheme('auto', new Date('2026-04-01')), 'spring');
  assert.equal(G.resolveTheme('auto', new Date('2026-07-01')), 'summer');
  assert.equal(G.resolveTheme('auto', new Date('2026-10-01')), 'autumn');
  assert.equal(G.resolveTheme('auto', new Date('2026-01-15T12:00:00')), 'winter');
  assert.equal(G.resolveTheme('night'), 'night');
  assert.equal(G.resolveTheme('nope'), 'spring');
});

test('accent color and language label are applied', () => {
  const svg = G.renderGardenSVG(G.demoDays('octocat'), 'octocat', 'spring', 's',
    { accent: '#f1e05a', language: 'JavaScript' });
  assert.ok(svg.includes('#f1e05a'));
  assert.ok(svg.includes('JavaScript'));
});

test('today is marked and long streaks get a badge', () => {
  const days = G.demoDays('octocat').map((d, i, a) =>
    i >= a.length - 10 ? { ...d, level: 3, count: 9 } : d);
  const svg = G.renderGardenSVG(days, 'octocat', 'spring', 's');
  assert.ok(svg.includes('（今天）'));
  assert.ok(svg.includes('阳光正好'));
});

test('community themes render and theme files are valid', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  for (const file of readdirSync(new URL('../themes/', import.meta.url))) {
    const theme = JSON.parse(readFileSync(new URL(`../themes/${file}`, import.meta.url), 'utf8'));
    assert.ok(theme.id && theme.name && theme.author, file);
    const svg = G.renderGardenSVG(G.demoDays('octocat'), 'octocat', theme.id, 's', { palette: theme.palette });
    assert.ok(svg.startsWith('<svg'), file);
  }
  for (const id of ['sakura', 'ocean', 'desert', 'candy', 'ink']) {
    assert.ok(G.THEMES[id], id);
  }
});

test('all garden types render', () => {
  for (const type of ['flower', 'vegetable', 'orchard', 'forest', 'aquarium', 'space']) {
    const svg = G.renderGardenSVG(G.demoDays('octocat'), 'octocat', 'spring', 's', { type });
    assert.ok(svg.startsWith('<svg') && svg.length > 5000, type);
  }
});

test('palette validation rejects injection', () => {
  const good = JSON.parse(JSON.stringify(G.THEMES.spring));
  assert.ok(G.validatePalette(good));
  const evil = JSON.parse(JSON.stringify(G.THEMES.spring));
  evil.ink = 'red"/><script>alert(1)</script>';
  assert.ok(!G.validatePalette(evil));
  const evil2 = JSON.parse(JSON.stringify(G.THEMES.spring));
  evil2.flower = ['url(javascript:alert(1))'];
  assert.ok(!G.validatePalette(evil2));
});

test('english garden and accent does not mutate theme', () => {
  const before = G.THEMES.spring.flower[0];
  const svg = G.renderGardenSVG(G.demoDays('octocat'), 'octocat', 'spring', 'sample', { lang: 'en', accent: '#123456' });
  assert.ok(svg.includes("octocat&#39;s contribution garden"));
  assert.ok(svg.includes('contributions'));
  assert.equal(G.THEMES.spring.flower[0], before);
});

test('holiday auto themes', () => {
  assert.equal(G.resolveTheme('auto', new Date('2026-02-17T12:00:00')), 'lunar');
  assert.equal(G.resolveTheme('auto', new Date('2026-12-25T12:00:00')), 'christmas');
  assert.equal(G.resolveTheme('auto', new Date('2026-10-31T12:00:00')), 'halloween');
  assert.equal(G.resolveTheme('auto', new Date('2026-09-25T12:00:00')), 'midautumn');
  assert.equal(G.resolveTheme('auto', new Date('2026-06-01T12:00:00')), 'summer');
  for (const t of ['christmas','newyear','halloween','valentine','lunar','midautumn']) {
    const svg = G.renderGardenSVG(G.demoDays('octocat'), 'octocat', t, 's');
    assert.ok(svg.startsWith('<svg'), t);
  }
});

test('visual snapshot: demo garden hash is stable', async () => {
  const { createHash } = await import('node:crypto');
  // Fixed calendar, not demoDays(): demo data is anchored to today and the
  // dates land in <title>s, so a today-based snapshot hash breaks overnight.
  const rnd = G.seededRand('snapshot');
  const days = Array.from({ length: 364 }, (_, i) => {
    const level = rnd() < 0.45 ? 0 : 1 + Math.floor(rnd() * 4) + (rnd() > 0.97 ? 1 : 0);
    return {
      date: new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString().slice(0, 10),
      level: Math.min(level, 5),
      count: level === 0 ? 0 : level * 3,
    };
  });
  const svg = G.renderGardenSVG(days, 'snapshot', 'spring', 'sample');
  const hash = createHash('sha256').update(svg).digest('hex');
  // If this fails, rendering changed: eyeball the demo, then update the hash.
  assert.equal(hash, '35519e11799877df4b5602c166da79177249672186a59b5a21fb595b06fd4e56');
});

test('absolute scale thresholds', () => {
  assert.equal(G.absoluteLevel(0), 0);
  assert.equal(G.absoluteLevel(1), 1);
  assert.equal(G.absoluteLevel(2), 1);
  assert.equal(G.absoluteLevel(3), 2);
  assert.equal(G.absoluteLevel(6), 3);
  assert.equal(G.absoluteLevel(10), 4);
  assert.equal(G.absoluteLevel(19), 4);
  assert.equal(G.absoluteLevel(20), 5);
});

test('weekday rows follow the real calendar (Sunday on top)', () => {
  // 2026-01-04 is a Sunday; a lone bloom that day must sit in the top row.
  const days = Array.from({ length: 14 }, (_, i) => ({
    date: new Date(Date.UTC(2026, 0, 4) + i * 864e5).toISOString().slice(0, 10),
    level: i === 0 ? 4 : 0, count: i === 0 ? 12 : 0,
  }));
  const svg = G.renderGardenSVG(days, 'cal', 'spring', 's');
  assert.ok(svg.includes('周日'));
  // Top-row ground line is y=132; the today ring is not on day 0, so check
  // the bloom shadow ellipse sits at the top row instead of row 6.
  assert.ok(/cy="13[0-9]"/.test(svg));
});

test('invalid garden type falls back to flowers, evil accent is dropped', () => {
  const days = G.demoDays('octocat');
  const a = G.renderGardenSVG(days, 'octocat', 'spring', 's', { type: 'nope' });
  const b = G.renderGardenSVG(days, 'octocat', 'spring', 's', { type: 'flower' });
  assert.equal(a, b);
  const evil = G.renderGardenSVG(days, 'octocat', 'spring', 's',
    { accent: 'red"/><script>alert(1)</script>' });
  assert.ok(!evil.includes('<script>'));
});

test('year period label replaces past-year wording', () => {
  const svg = G.renderGardenSVG(G.demoDays('octocat'), 'octocat', 'spring', 's', { period: '2025 年' });
  assert.ok(svg.includes('2025 年'));
  assert.ok(!svg.includes('过去一年'));
});

test('custom title replaces the default heading', () => {
  const svg = G.renderGardenSVG(G.demoDays('alice'), 'alice,bob', 'spring', 's',
    { title: 'alice + bob 的团队花园' });
  assert.ok(svg.includes('alice + bob 的团队花园'));
  assert.ok(!svg.includes('alice,bob 的贡献花园'));
});

test('theme text meets WCAG AA contrast on the sky', () => {
  const lum = hex => {
    const c = hex.replace('#', '');
    const v = [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16) / 255)
      .map(x => x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4));
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  };
  const ratio = (a, b) => {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  for (const [name, t] of Object.entries(G.THEMES)) {
    for (const sky of t.sky) {
      assert.ok(ratio(t.ink, sky) >= 7, `${name} ink ${ratio(t.ink, sky)}`);
      assert.ok(ratio(t.muted, sky) >= 4.5, `${name} muted ${ratio(t.muted, sky)}`);
    }
  }
});

test('install snippets stay consistent and branch-safe', async () => {
  const { readFile } = await import('node:fs/promises');
  for (const file of ['README.md', 'README.zh-CN.md', 'examples/workflow.yml', 'index.html']) {
    const text = await readFile(new URL('../' + file, import.meta.url), 'utf8');
    assert.ok(!text.includes('git pull --rebase origin main'), `${file} assumes main branch`);
    assert.ok(text.includes('github.ref_name'), `${file} rebases onto the real branch`);
    assert.ok(text.includes('concurrency'), `${file} has the concurrency guard`);
    assert.ok(text.includes('dark-output'), `${file} enables the dark twin`);
  }
  const page = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.ok(page.includes("filename:'.github/workflows/garden.yml'"), 'one-click install prefills the workflow file');
  assert.ok(page.includes("username.includes(',')?username"), 'team config carries all usernames');
  assert.ok(page.includes('api.github.com/repos/'), 'one-click install checks the profile repo first');
  assert.ok(page.includes('repo.default_branch'), 'one-click install uses the real default branch, not main');
  assert.ok(page.includes("https://github.com/new?"), 'no profile repo yet routes to the pre-filled create-repo form');
  assert.ok(!page.includes("'/new/main?'"), 'one-click install no longer hard-codes the main branch');
});

test('milestones pick the highest tier per category', () => {
  // 100 active days ending today, 5/day = 500 total, last 30 at level 3,
  // one tree day: streak 100, total 500, trees 1, blooms 30, active 100.
  const days = Array.from({ length: 364 }, (_, i) => {
    const active = i >= 264;
    return {
      date: new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString().slice(0, 10),
      level: !active ? 0 : i === 363 ? 5 : i >= 334 ? 3 : 2,
      count: active ? 5 : 0,
    };
  });
  const ms = G.milestones(days, 'en');
  const labels = ms.map(m => m.label);
  assert.ok(labels.includes('100-day streak'), labels.join());
  assert.ok(labels.includes('500 contributions'), labels.join());
  assert.ok(labels.includes('First tree (20+ in a day)'), labels.join());
  assert.ok(labels.includes('100 active days'), labels.join());
  assert.ok(!labels.some(l => l.includes('blooms')), '30 blooms is below the 50 tier');
  // Exactly on a tier = just reached today.
  assert.ok(ms.find(m => m.label === '100-day streak').justReached);
  assert.ok(ms.find(m => m.label === '500 contributions').justReached);
  const quiet = G.milestones(days.map(d => ({ ...d, level: 0, count: 0 })), 'zh');
  assert.equal(quiet.length, 0);
});

test('share caption leads with the freshest moment, zh and en', () => {
  const days = Array.from({ length: 364 }, (_, i) => ({
    date: new Date(Date.UTC(2026, 0, 1) + i * 864e5).toISOString().slice(0, 10),
    level: i >= 357 ? 3 : 0, count: i >= 357 ? 9 : 0, // exactly a 7-day streak
  }));
  const zh = G.shareCaption(days, 'qryctx', 'zh');
  assert.ok(zh.includes('连续 7 天') && zh.includes('刚刚达成'), zh);
  assert.ok(zh.includes('qryctx.github.io/contribution-garden'), zh);
  const en = G.shareCaption(days, 'qryctx', 'en');
  assert.ok(en.includes('7-day streak') && en.includes('just reached'), en);
});

test('theme gallery lists every theme, community first, no tracking', async () => {
  const { readFileSync } = await import('node:fs');
  const page = readFileSync(new URL('../docs/gallery.html', import.meta.url), 'utf8');
  for (const id of Object.keys(G.THEMES)) {
    assert.ok(page.includes(`['${id}',`), `gallery missing theme ${id}`);
  }
  // Community submissions are seen before built-in seasons/holidays.
  assert.ok(page.indexOf("['sakura',") < page.indexOf("['spring',"));
  assert.ok(page.indexOf("['spring',") < page.indexOf("['lunar',"));
  assert.ok(page.includes('../?theme='), 'cards open the generator pre-set');
  assert.ok(page.includes('IntersectionObserver'), 'previews render lazily');
  assert.ok(!/https:\/\/(?!qryctx\.github\.io|github\.com\/qryctx)/.test(page.replace(/<a [^>]*>/g, '')),
    'no external scripts or trackers');
});

test('org members are validated, deduped and capped', async () => {
  const nodes = [{ login: 'alice' }, { login: 'Alice' }, { login: 'bob-1' },
    { login: '-bad' }, { login: 'bad-' }, { login: 'a b' }, { login: '' }, null, {}];
  assert.deepEqual(G.orgMembers(nodes), ['alice', 'bob-1']);
  const many = Array.from({ length: 80 }, (_, i) => ({ login: 'user' + i }));
  assert.equal(G.orgMembers(many).length, G.ORG_MEMBER_CAP);
  assert.equal(G.ORG_MEMBER_CAP, 50);
  assert.equal(G.orgTitle('acme', 'en'), "acme's org garden");
  assert.equal(G.orgTitle('acme', 'zh'), 'acme 的组织花园');
  // Seam guard: the org option exists in action.yml and reaches generate.mjs.
  const { readFileSync } = await import('node:fs');
  const action = readFileSync(new URL('../action.yml', import.meta.url), 'utf8');
  const gen = readFileSync(new URL('../src/generate.mjs', import.meta.url), 'utf8');
  assert.ok(action.includes('INPUT_ORG: ${{ inputs.org }}'), 'action passes org through');
  assert.ok(gen.includes('membersWithRole'), 'generator fetches org members');
  assert.ok(gen.includes('orgMembers(members.nodes)'), 'generator caps/validates members');
});

test('team usernames dedupe case-insensitively, empty input is empty', () => {
  assert.deepEqual(G.parseUsernames(' Alice,alice, bob ,,BOB '), ['Alice', 'bob']);
  assert.deepEqual(G.parseUsernames(',,,'), []);
  assert.deepEqual(G.parseUsernames(''), []);
  assert.deepEqual(G.parseUsernames(null), []);
});

test('future resting days are trimmed, future contributions kept', () => {
  const days = [
    { date: '2026-12-29', level: 3, count: 9 },
    { date: '2026-12-30', level: 0, count: 0 },
    { date: '2026-12-31', level: 0, count: 0 },
  ];
  assert.deepEqual(G.trimFutureDays(days, '2026-12-29').map(d => d.date), ['2026-12-29']);
  // UTC-dated evening contribution west of UTC survives the trim.
  const west = [...days.slice(0, 1), { date: '2026-12-30', level: 2, count: 4 }];
  assert.equal(G.trimFutureDays(west, '2026-12-29').length, 2);
});

test('past-year garden: no today ring, no streak grace', () => {
  // 2025 garden ending in a resting Dec 31 after 10 active days.
  const days = Array.from({ length: 365 }, (_, i) => ({
    date: new Date(Date.UTC(2025, 0, 1) + i * 864e5).toISOString().slice(0, 10),
    level: i >= 354 && i < 364 ? 3 : 0,
    count: i >= 354 && i < 364 ? 9 : 0,
  }));
  assert.equal(G.gardenStats(days).streak, 10, 'grace forgives a zero today');
  assert.equal(G.gardenStats(days, { streakGrace: false }).streak, 0, 'strict ends at Dec 31');
  const svg = G.renderGardenSVG(days, 'x', 'spring', 's',
    { period: '2025 年', today: null, streakGrace: false });
  assert.ok(!svg.includes('（今天）'), 'Dec 31 of a past year is not today');
  assert.ok(svg.includes('当前连续 0 天'), 'streak reported honestly');
  assert.ok(!G.milestones(days, 'zh', { streakGrace: false })
    .some(m => m.label.includes('连续')), 'no streak milestone from grace');
});

test('generator and Action share the audit fixes (seam guard)', async () => {
  const { readFileSync } = await import('node:fs');
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const gen = readFileSync(new URL('../src/generate.mjs', import.meta.url), 'utf8');
  assert.ok(page.includes('ContributionGarden.parseUsernames'), 'generator dedupes team input');
  assert.ok(page.includes("q.set('year',yearSel)"), 'share link carries the year');
  assert.ok(page.includes('today:currentPeriod?todayStr:null'), 'generator drops today ring for past years');
  assert.ok(gen.includes('parseUsernames(username)'), 'Action dedupes team input');
  assert.ok(gen.includes('trimFutureDays('), 'Action trims future resting days');
  assert.ok(gen.includes('options.today = pastYear ? null : todayStr'), 'Action drops today ring for past years');
});

test('verification round: timeouts, honest 404, org retry (seam guard)', async () => {
  const { readFileSync } = await import('node:fs');
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const gen = readFileSync(new URL('../src/generate.mjs', import.meta.url), 'utf8');
  assert.ok(page.includes("AbortSignal.timeout(15000)"), 'generator data fetch times out');
  assert.ok(page.includes("AbortSignal.timeout(8000)"), 'install repo check times out, no blank tab forever');
  assert.ok(page.includes("'notfound:'+n"), 'unknown user is distinguished from a fetch failure');
  assert.ok(page.includes('Array.isArray(data.contributions)'), 'malformed API payload falls back, labelled');
  assert.ok(page.includes('示例数据（真实数据读取失败）'), 'fallback stays labelled as sample data');
  assert.ok(gen.includes('Network error talking to GitHub (org'), 'org fetch fails friendly, not a stack trace');
  assert.ok(gen.includes('members.totalCount > ORG_MEMBER_CAP'), 'cap warning only when actually capped');
});
