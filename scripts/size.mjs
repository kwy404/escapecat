// Reports the size of the ESM entry: raw, with comments and indentation
// stripped (a conservative stand in for a minifier, no bundler needed), and
// gzipped / brotli compressed. Fails if the stripped code does not parse.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { gzipSync, brotliCompressSync, constants } from 'node:zlib';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const src = readFileSync(new URL('../src/index.js', import.meta.url), 'utf8');

/** Remove block comments, whole line // comments, indentation and blank lines. */
export function strip(code) {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('//'))
    .join('\n');
}

const stripped = strip(src);
const dir = mkdtempSync(join(tmpdir(), 'escapecat-size-'));
try {
  const file = join(dir, 'stripped.mjs');
  writeFileSync(file, stripped);
  const mod = await import(pathToFileURL(file).href);
  if (mod.escape('1.5') !== '\\x31\\.5') throw new Error('stripped build gives wrong output');
} finally {
  rmSync(dir, { recursive: true, force: true });
}

const gz = (s) => gzipSync(s, { level: 9 }).length;
const br = (s) => brotliCompressSync(s, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
const result = {
  raw: Buffer.byteLength(src),
  stripped: Buffer.byteLength(stripped),
  strippedGzip: gz(stripped),
  strippedBrotli: br(stripped)
};
console.log(`src/index.js raw:              ${result.raw} B`);
console.log(`stripped (no comments/indent): ${result.stripped} B`);
console.log(`stripped + gzip -9:            ${result.strippedGzip} B`);
console.log(`stripped + brotli 11:          ${result.strippedBrotli} B`);
writeFileSync(new URL('../bench/size.json', import.meta.url), JSON.stringify(result, null, 2) + '\n');
