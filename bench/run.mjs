// Benchmark escapecat against the native RegExp.escape and popular
// alternatives. The alternatives are not dependencies of this package:
// install them in a scratch directory and point BENCH_DEPS at it.
//
//   mkdir /tmp/escdeps && cd /tmp/escdeps && npm i escape-string-regexp lodash.escaperegexp
//   BENCH_DEPS=/tmp/escdeps node bench/run.mjs
//
// Writes the results to bench/results.json (used by the README and the site).
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import os from 'node:os';

const native = typeof RegExp.escape === 'function' ? RegExp.escape : undefined;

// The portable implementation: load escapecat while RegExp.escape is hidden.
delete RegExp.escape;
const { escape: portable } = await import('../src/index.js');
if (native) RegExp.escape = native;
// The default export path (native when present). A second module instance,
// loaded now that RegExp.escape is back.
const { escape: escapecat } = await import('../src/index.js?default');

const impls = [];
if (native) impls.push(['escapecat (native path)', escapecat], ['RegExp.escape (native)', native]);
impls.push(['escapecat (portable)', portable]);

const deps = process.env.BENCH_DEPS;
const versions = {};
if (deps) {
  const req = createRequire(join(deps, 'package.json'));
  const esrPath = req.resolve('escape-string-regexp');
  const esr = (await import(pathToFileURL(esrPath).href)).default;
  const pkgVersion = (name) => JSON.parse(readFileSync(join(deps, 'node_modules', name, 'package.json'), 'utf8')).version;
  versions['escape-string-regexp'] = pkgVersion('escape-string-regexp');
  const lodash = req('lodash.escaperegexp');
  versions['lodash.escaperegexp'] = pkgVersion('lodash.escaperegexp');
  impls.push(['escape-string-regexp', esr], ['lodash.escaperegexp', lodash]);
} else {
  console.log('BENCH_DEPS not set: only escapecat and native are measured.\n');
}

const inputs = {
  'short plain (12 chars)': ['hello_world_', 'foo_bar_baz_', 'escapecat_ok'],
  'short with syntax (16 chars)': ['price: $9.99 (x)', 'a+b*c?d|e[f]{g}', '/path/to/file.js'],
  'url (60 chars)': ['https://example.com/search?q=cats&page=2#results-and-more-ok'],
  'prose 10 KB': ['The quick brown fox (and a cat) jumps over 12 lazy dogs; who knew? '.repeat(150)],
  'plain 10 KB': ['abcdefghij_'.repeat(930)]
};

function measure(fn, list) {
  // ops per second over a fixed time slice, after a warmup
  let sink = 0;
  for (let i = 0; i < 2000; i++) sink += fn(list[i % list.length]).length;
  const runs = [];
  for (let r = 0; r < 7; r++) {
    let n = 0;
    const start = process.hrtime.bigint();
    let elapsed = 0n;
    while (elapsed < 100_000_000n) {
      for (let i = 0; i < 200; i++) sink += fn(list[(n + i) % list.length]).length;
      n += 200;
      elapsed = process.hrtime.bigint() - start;
    }
    runs.push(n / (Number(elapsed) / 1e9));
  }
  if (sink === -1) console.log(sink);
  runs.sort((a, b) => a - b);
  return runs[3];
}

const results = {};
for (const [label, list] of Object.entries(inputs)) {
  results[label] = {};
  for (const [name, fn] of impls) results[label][name] = Math.round(measure(fn, list));
}

const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(n);
const names = impls.map(([n]) => n);
console.log(`Node ${process.version}, ${os.cpus()[0].model.trim()}, ${os.platform()} ${os.arch()}`);
console.log(`ops/s, median of 7 runs of 100 ms\n`);
console.log(['input', ...names].join(' | '));
for (const [label, row] of Object.entries(results)) {
  console.log([label, ...names.map((n) => fmt(row[n]))].join(' | '));
}

writeFileSync(new URL('./results.json', import.meta.url), JSON.stringify({
  node: process.version,
  cpu: os.cpus()[0].model.trim(),
  platform: `${os.platform()} ${os.arch()}`,
  date: new Date().toISOString().slice(0, 10),
  versions,
  results
}, null, 2) + '\n');
