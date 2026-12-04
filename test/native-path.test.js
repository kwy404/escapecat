// With a native RegExp.escape, the exported escape must delegate to it.
// Here the native function is wrapped in a bound function (which still
// prints as [native code]) so the calls can be counted.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nativeEscape } from './helpers.js';

const skip = nativeEscape === undefined && 'this engine has no native RegExp.escape';

test('escape delegates to a native RegExp.escape that follows the spec', { skip }, async () => {
  let calls = 0;
  const counted = function (s) {
    calls++;
    return nativeEscape(s);
  }.bind(null);
  RegExp.escape = counted;
  const { escape } = await import('../src/index.js');
  RegExp.escape = nativeEscape;
  calls = 0;
  assert.equal(escape('a.b'), '\\x61\\.b');
  assert.equal(calls, 1);
  // the native error comes through unchanged
  let message;
  try {
    nativeEscape(1);
  } catch (e) {
    message = e.message;
  }
  assert.throws(() => escape(1), { name: 'TypeError', message });
});
