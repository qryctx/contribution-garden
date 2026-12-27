#!/usr/bin/env node
/* garden.js (web generator) is a copy of src/garden.cjs — keep them in sync. */
import { copyFileSync } from 'node:fs';
copyFileSync(new URL('../src/garden.cjs', import.meta.url), new URL('../garden.js', import.meta.url));
console.log('garden.js synced from src/garden.cjs');
