// Runtime smoke test with no test framework, used for Bun and Deno in CI:
// checks a few spec vectors, the error type and install().
import { escape, install } from '../src/index.js';

const cases = [
  ['', ''],
  ['1.5', '\\x31\\.5'],
  ['_a-b c', '_a\\x2db\\x20c'],
  ['_\n\u2028\ud800\ud83d\ude00', '_\\n\\u2028\\ud800\ud83d\ude00'],
  // U+10020: its low surrogate looks like a space, which some engines escape
  ['_\ud800\udc20', '_\ud800\udc20']
];
let failed = 0;
for (const [input, expected] of cases) {
  const actual = escape(input);
  if (actual !== expected) {
    failed++;
    console.error('FAIL', JSON.stringify(input), JSON.stringify(actual), '!==', JSON.stringify(expected));
  }
}
try {
  escape(1);
  failed++;
  console.error('FAIL no TypeError for a number');
} catch (e) {
  if (!(e instanceof TypeError)) {
    failed++;
    console.error('FAIL wrong error type', e);
  }
}
const hadNative = typeof RegExp.escape === 'function';
if (install() === hadNative) {
  failed++;
  console.error('FAIL install() return value');
}
if (RegExp.escape('a.b') !== '\\x61\\.b') {
  failed++;
  console.error('FAIL RegExp.escape after install()');
}
if (failed) {
  console.error(`${failed} smoke check(s) failed`);
  throw new Error('smoke failed');
}
console.log(`smoke ok (native RegExp.escape: ${hadNative})`);
