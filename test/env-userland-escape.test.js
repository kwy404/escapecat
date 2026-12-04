// RegExp.escape replaced before escapecat loads: here a userland function,
// which must not be used.
// Separate process, so the global changes stay here.
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('a userland RegExp.escape present at load time is ignored', async () => {
  let calls = 0;
  RegExp.escape = (s) => {
    calls++;
    return s;
  };
  const { escape } = await import('../src/index.js');
  assert.equal(escape('a.b'), '\\x61\\.b');
  assert.equal(calls, 0);
});

test('a userland RegExp.escape present at load time is ignored (CommonJS build)', async () => {
  let calls = 0;
  RegExp.escape = (s) => {
    calls++;
    return s;
  };
  const { escape } = await import('../dist/index.cjs');
  assert.equal(escape('a.b'), '\\x61\\.b');
  assert.equal(calls, 0);
});
