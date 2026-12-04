// The CommonJS build in dist/ must expose the same API with the same output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as esm from '../src/index.js';
import { rng, randomString } from './helpers.js';

const require = createRequire(import.meta.url);
const cjs = require('../dist/index.cjs');

test('CommonJS build exports the same names', () => {
  assert.deepEqual(Object.keys(cjs).sort(), Object.keys(esm).sort());
});

test('CommonJS build gives the same output', () => {
  const r = rng(1);
  for (let i = 0; i < 2000; i++) {
    const s = randomString(r);
    assert.equal(cjs.escape(s), esm.escape(s));
  }
  assert.throws(() => cjs.escape(1), TypeError);
  const missing = typeof RegExp.escape !== 'function';
  assert.equal(cjs.install(), missing);
});

test('package.json exports map points at real files', async () => {
  const pkg = require('../package.json');
  const exp = pkg.exports['.'];
  assert.equal(require.resolve('escapecat'), require.resolve('../' + exp.require.default));
  const viaName = await import('escapecat');
  assert.equal(viaName.escape, esm.escape);
});
