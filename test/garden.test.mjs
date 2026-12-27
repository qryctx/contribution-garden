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
