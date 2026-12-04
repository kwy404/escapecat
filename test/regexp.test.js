// Property style checks: whatever the input, the escaped text must match it
// literally, in every RegExp mode and in the contexts the spec designed the
// escaping for (after \0, after a backreference, after \c, inside a class).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { escape } from '../src/index.js';
import { rng, randomString, hasV } from './helpers.js';

const flagSets = hasV ? ['', 'u', 'v'] : ['', 'u'];

for (const [name, fn] of [['escape', escape]]) {
  test(`${name}: escaped text matches the input literally (seeded random)`, () => {
    const r = rng(404);
    for (let i = 0; i < 5000; i++) {
      const s = randomString(r, 16);
      const e = fn(s);
      for (const flags of flagSets) {
        const re = new RegExp('^(?:' + e + ')$', flags);
        assert.ok(re.test(s), `${JSON.stringify(s)} -> ${JSON.stringify(e)} /${flags}`);
      }
    }
  });

  test(`${name}: escaped text is valid inside a character class`, () => {
    const r = rng(7);
    for (let i = 0; i < 3000; i++) {
      const s = randomString(r, 12);
      if (s === '') continue;
      const e = fn(s);
      for (const flags of flagSets) {
        // In non Unicode mode a class works on code units, which is still
        // enough for `+` to cover the whole string.
        assert.ok(new RegExp('^[' + e + ']+$', flags).test(s), `[${e}] /${flags}`);
        const negated = new RegExp('[^' + e + ']', flags);
        assert.ok(!negated.test(s), `[^${e}] /${flags}`);
      }
    }
  });

  test(`${name}: v mode reserved double punctuators are neutralised`, { skip: !hasV && 'no v flag' }, () => {
    for (const p of '&!#$%*+,.:;<=>?@^`~-') {
      const s = p + p;
      assert.ok(new RegExp('^[' + fn(s) + ']+$', 'v').test(s), s);
    }
  });

  test(`${name}: safe after \\0, backreferences and \\c`, () => {
    for (const digit of '0123456789') {
      // without escaping, \0 followed by a digit would become an octal escape
      assert.ok(new RegExp('^\\0' + fn(digit) + '$').test('\0' + digit));
      assert.ok(new RegExp('^\\0' + fn(digit) + '$', 'u').test('\0' + digit));
      // without escaping, \1 followed by a digit would become \10 and so on
      assert.ok(new RegExp('^(a)\\1' + fn(digit) + '$').test('aa' + digit));
      assert.ok(new RegExp('^(a)\\1' + fn(digit) + '$', 'u').test('aa' + digit));
    }
    for (const letter of 'AJZajz') {
      // Annex B: \c not followed by a letter is a literal backslash and c
      assert.ok(new RegExp('^\\c' + fn(letter) + '$').test('\\c' + letter));
    }
  });

  test(`${name}: escaped text can be embedded in a regular expression literal`, () => {
    // Line terminators and / are escaped, so the output is valid literal body.
    const r = rng(99);
    for (let i = 0; i < 500; i++) {
      const s = randomString(r, 10);
      const re = new Function(`return /^(?:${fn(s)})$/u;`)();
      assert.ok(re.test(s));
    }
  });
}
