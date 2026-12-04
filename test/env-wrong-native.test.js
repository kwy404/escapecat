// RegExp.escape replaced before escapecat loads: here a native looking
// (bound) function that does not follow the spec, which must not be used.
// Separate process, so the global changes stay here.
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('a native looking RegExp.escape that disagrees with the spec is ignored', async () => {
  const identity = ((s) => s).bind(null);
  assert.match(Function.prototype.toString.call(identity), /\[native code\]/);
  RegExp.escape = identity;
  const { escape } = await import('../src/index.js');
  assert.equal(escape('a.b'), '\\x61\\.b');
});

test('a native looking RegExp.escape that disagrees with the spec is ignored (CommonJS build)', async () => {
  const identity = ((s) => s).bind(null);
  assert.match(Function.prototype.toString.call(identity), /\[native code\]/);
  RegExp.escape = identity;
  const { escape } = await import('../dist/index.cjs');
  assert.equal(escape('a.b'), '\\x61\\.b');
});
