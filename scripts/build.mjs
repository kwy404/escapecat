// Builds dist/index.cjs and dist/index.d.cts from the ESM source.
// The source only uses `export function` declarations, so the CommonJS
// build is a direct text transform with no bundler.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const src = readFileSync(new URL('src/index.js', root), 'utf8');

const names = [];
const body = src.replace(/^export function (\w+)/gm, (_, name) => {
  names.push(name);
  return `function ${name}`;
});
if (/^\s*export\b/m.test(body)) throw new Error('build: unsupported export form in src/index.js');
if (names.length === 0) throw new Error('build: no exports found');

const cjs = `'use strict';\n${body}\n${names.map((n) => `exports.${n} = ${n};`).join('\n')}\n`;

mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/index.cjs', root), cjs);
writeFileSync(new URL('dist/index.d.cts', root), readFileSync(new URL('index.d.ts', root), 'utf8'));
console.log(`built dist/index.cjs (${names.join(', ')})`);
