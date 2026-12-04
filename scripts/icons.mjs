// Renders the glyphfox icons used by the website into site/icons.json, so
// the page inlines plain SVG and makes no runtime icon request.
//
// glyphfox is not a dependency of this package. Install the pinned version
// somewhere and point GLYPHFOX_DIR at it:
//
//   mkdir /tmp/gf && cd /tmp/gf && npm i glyphfox@1.3.1
//   GLYPHFOX_DIR=/tmp/gf node scripts/icons.mjs
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Every {{@icon:name}} in the template, plus icons the build script adds.
const template = readFileSync(new URL('../site/template.html', import.meta.url), 'utf8');
export const ICONS = [...new Set([...template.matchAll(/\{\{@icon:([a-z0-9-]+)\}\}/g)].map((m) => m[1]).concat('check', 'copy', 'globe', 'x'))].sort();

const dir = process.env.GLYPHFOX_DIR;
if (!dir) throw new Error('set GLYPHFOX_DIR to a folder where glyphfox is installed');
const req = createRequire(join(dir, 'package.json'));
const entry = req.resolve('glyphfox');
const version = JSON.parse(readFileSync(join(dir, 'node_modules', 'glyphfox', 'package.json'), 'utf8')).version;
const mod = await import(pathToFileURL(entry).href);
const toSvg = mod.toSvg ?? mod.default.toSvg;

const icons = {};
for (const name of ICONS) {
  icons[name] = toSvg(name, { size: 20 });
}
writeFileSync(new URL('../site/icons.json', import.meta.url), JSON.stringify({ glyphfox: version, icons }, null, 2) + '\n');
console.log(`wrote ${ICONS.length} icons from glyphfox ${version}`);
