// Cross check the portable implementation against the engine's own
// RegExp.escape (Node 24 and later ship it). Skipped when it is missing.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nativeEscape, rng, randomString } from './helpers.js';

const skip = nativeEscape === undefined ? 'this engine has no native RegExp.escape' : false;

// Hide the built in before escapecat loads, so the module under test uses
// its portable implementation. helpers.js captured the native one first.
delete RegExp.escape;
const { escape: ponyfill } = await import('../src/index.js');
if (nativeEscape) RegExp.escape = nativeEscape;

/** Compare and keep the first few mismatches for a readable failure. */
function compare(inputs) {
  const bad = [];
  let n = 0;
  for (const s of inputs) {
    n++;
    if (ponyfill(s) !== nativeEscape(s)) {
      bad.push({ input: s, ours: ponyfill(s), native: nativeEscape(s) });
      if (bad.length >= 5) break;
    }
  }
  assert.deepEqual(bad, []);
  return n;
}

function* everyCodePoint(wrap) {
  for (let cp = 0; cp <= 0x10ffff; cp++) yield wrap(String.fromCodePoint(cp));
}

test('every code point 0..0x10FFFF alone (leading position)', { skip }, () => {
  assert.equal(compare(everyCodePoint((s) => s)), 0x110000);
});

test('every code point 0..0x10FFFF after another character', { skip }, () => {
  compare(everyCodePoint((s) => '_' + s));
});

test('every code point next to a lone surrogate', { skip }, () => {
  // A preceding lone leading surrogate must not pair with a non trailing
  // code unit, and a following one must stay lone.
  compare(everyCodePoint((s) => '\ud800' + s + '\udbff'));
});

test('every BMP punctuation, symbol, separator and control character', { skip }, () => {
  const re = /[\p{P}\p{S}\p{Z}\p{Cc}\p{Cf}]/u;
  const picked = [];
  for (let c = 0; c <= 0xffff; c++) {
    const ch = String.fromCharCode(c);
    if (re.test(ch)) picked.push(ch);
  }
  assert.ok(picked.length > 1000);
  compare(picked.flatMap((ch) => [ch, 'a' + ch, ch + ch + '1']));
  // and all of them in one long string
  compare([picked.join(''), '0' + picked.join('')]);
});

test('200000 random strings (seeded)', { skip }, () => {
  const r = rng(0xe5ca9e);
  function* gen() {
    for (let i = 0; i < 200000; i++) yield randomString(r);
  }
  assert.equal(compare(gen()), 200000);
});

test('long random strings (seeded)', { skip }, () => {
  const r = rng(2025);
  function* gen() {
    for (let i = 0; i < 200; i++) yield randomString(r, 5000);
  }
  compare(gen());
});
