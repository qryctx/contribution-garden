#!/usr/bin/env node
/* Render a preview SVG for a community theme: node scripts/preview-theme.mjs <id> */
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const G = require('../src/garden.cjs');

const id = process.argv[2];
if (!id) { console.error('Usage: node scripts/preview-theme.mjs <theme-id>'); process.exit(1); }

let palette = G.THEMES[id];
if (!palette) {
  const theme = JSON.parse(readFileSync(new URL(`../themes/${id}.json`, import.meta.url), 'utf8'));
  palette = theme.palette;
}
const svg = G.renderGardenSVG(G.demoDays('qryctx'), 'qryctx', id, 'sample data', { palette });
writeFileSync(new URL(`../docs/demo-${id}.svg`, import.meta.url), svg);
console.log(`Wrote docs/demo-${id}.svg`);
