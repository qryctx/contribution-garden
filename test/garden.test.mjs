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
  assert.ok(svg.includes('(today)'));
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
  assert.ok(svg.includes("octocat's contribution garden"));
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
  const svg = G.renderGardenSVG(G.demoDays('snapshot'), 'snapshot', 'spring', 'sample');
  const hash = createHash('sha256').update(svg).digest('hex');
  // If this fails, rendering changed: eyeball the demo, then update the hash.
  assert.equal(hash, '937e8556a954f5c0855d641215581bfac38b09e81b76c0030e37a5e1ee804bea');
});
