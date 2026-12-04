// Conformance vectors for RegExp.escape, ECMAScript 2025:
//   22.2.5.1   RegExp.escape ( S )
//   22.2.5.1.1 EncodeForRegExpEscape ( c )
// The cases mirror the areas covered by test262 built-ins/RegExp/escape,
// written out here as plain data.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as current from '../src/index.js';
import { nativeEscape } from './helpers.js';

// In a normal run this is the native path on Node 24 and later; the
// env-no-native test file runs this same suite on the portable path.
const mode = nativeEscape ? 'native path' : 'portable path';
const impls = [[`escape (${mode})`, current.escape]];

const hex = (c) => '\\x' + c.charCodeAt(0).toString(16).padStart(2, '0');

/** @type {Array<[string, string, string]>} [description, input, expected] */
const vectors = [
  // empty input
  ['empty string', '', ''],

  // 22.2.5.1 step 4.a: a leading DecimalDigit or AsciiLetter becomes \xNN
  ['leading digit', '1', '\\x31'],
  ['leading zero', '0abc', '\\x30abc'],
  ['leading lowercase letter', 'abc', '\\x61bc'],
  ['leading uppercase letter', 'Zz', '\\x5az'],
  ['only the first code point is special', 'a1b2', '\\x611b2'],
  ['leading underscore is not escaped', '_abc', '_abc'],
  ['leading dollar is a syntax character', '$1', '\\$1'],
  ['leading non ASCII letter is not escaped', '\u00e9t\u00e9', '\u00e9t\u00e9'],
  ['leading fullwidth digit is not escaped', '\uff11', '\uff11'],

  // EncodeForRegExpEscape step 1: SyntaxCharacter and U+002F
  ['syntax characters', '_^$\\.*+?()[]{}|/', '_\\^\\$\\\\\\.\\*\\+\\?\\(\\)\\[\\]\\{\\}\\|\\/'],
  ['solidus', '_a/b', '_a\\/b'],

  // EncodeForRegExpEscape step 2: ControlEscape (Table 65)
  ['tab', '\t', '\\t'],
  ['line feed', '\n', '\\n'],
  ['vertical tab', '\v', '\\v'],
  ['form feed', '\f', '\\f'],
  ['carriage return', '\r', '\\r'],
  ['control escapes mid string', '_\t\n\v\f\r', '_\\t\\n\\v\\f\\r'],

  // step 3 to 5: other punctuators as \xNN
  ['other punctuators', '_,-=<>#&!%:;@~\'`"', '_' + [...',-=<>#&!%:;@~\'`"'].map(hex).join('')],
  ['comma', ',', '\\x2c'],
  ['hyphen minus', '-', '\\x2d'],
  ['quotation mark', '"', '\\x22'],
  ['apostrophe', '\'', '\\x27'],
  ['grave accent', '`', '\\x60'],

  // step 5: WhiteSpace and LineTerminator
  ['space', ' ', '\\x20'],
  ['no break space', '\u00a0', '\\xa0'],
  ['ogham space mark', '\u1680', '\\u1680'],
  ['en quad to hair space', '\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a',
    '\\u2000\\u2001\\u2002\\u2003\\u2004\\u2005\\u2006\\u2007\\u2008\\u2009\\u200a'],
  ['line separator', '\u2028', '\\u2028'],
  ['paragraph separator', '\u2029', '\\u2029'],
  ['narrow no break space', '\u202f', '\\u202f'],
  ['medium mathematical space', '\u205f', '\\u205f'],
  ['ideographic space', '\u3000', '\\u3000'],
  ['zero width no break space', '\ufeff', '\\ufeff'],
  ['mongolian vowel separator is not WhiteSpace', '\u180e', '\u180e'],
  ['zero width space is not WhiteSpace', '\u200b', '\u200b'],
  ['next line U+0085 is not WhiteSpace', '\u0085', '\u0085'],

  // step 5: lone surrogates as \uNNNN, pairs untouched
  ['lone leading surrogate', '\ud800', '\\ud800'],
  ['lone trailing surrogate', '\udfff', '\\udfff'],
  ['leading surrogate at end', '_\udbff', '_\\udbff'],
  ['reversed pair is two lone surrogates', '\udc00\ud800', '\\udc00\\ud800'],
  ['two leading surrogates then a pair', '\ud800\ud800\udc00', '\\ud800\ud800\udc00'],
  ['astral code point unchanged', '\ud83d\ude00', '\ud83d\ude00'],
  ['astral code point in text', '_\u{1f408}.', '_\u{1f408}\\.'],

  // step 6: everything else is copied
  ['underscore and digits after first', '_0123456789', '_0123456789'],
  ['other ASCII controls are copied', '_\0\x01\x1f\x7f', '_\0\x01\x1f\x7f'],
  ['non ASCII letters and symbols', '_\u00e9\u00df\u4e2d\u00a9\u20ac', '_\u00e9\u00df\u4e2d\u00a9\u20ac'],

  // realistic inputs
  ['price', '$9.99', '\\$9\\.99'],
  ['file name', 'report (final).pdf', '\\x72eport\\x20\\(final\\)\\.pdf'],
  ['url', 'https://example.com/a?b=c&d', '\\x68ttps\\x3a\\/\\/example\\.com\\/a\\?b\\x3dc\\x26d'],
  ['math', '1+1=2', '\\x31\\+1\\x3d2']
];

for (const [name, fn] of impls) {
  test(`${name}: conformance vectors`, () => {
    for (const [desc, input, expected] of vectors) {
      assert.equal(fn(input), expected, desc);
    }
  });

  test(`${name}: every ASCII code unit, leading and not leading`, () => {
    const syntax = '^$\\.*+?()[]{}|/';
    const control = { 9: 't', 10: 'n', 11: 'v', 12: 'f', 13: 'r' };
    const punct = ',-=<>#&!%:;@~\'`" ';
    for (let c = 0; c < 0x80; c++) {
      const ch = String.fromCharCode(c);
      let expected;
      if (syntax.includes(ch)) expected = '\\' + ch;
      else if (control[c]) expected = '\\' + control[c];
      else if (punct.includes(ch)) expected = hex(ch);
      else expected = ch;
      assert.equal(fn('_' + ch), '_' + expected, `not leading U+${c.toString(16)}`);
      const leading = /[0-9A-Za-z]/.test(ch) ? hex(ch) : expected;
      assert.equal(fn(ch), leading, `leading U+${c.toString(16)}`);
    }
  });

  test(`${name}: every lone surrogate code unit`, () => {
    for (let c = 0xd800; c <= 0xdfff; c++) {
      const ch = String.fromCharCode(c);
      assert.equal(fn(ch + '_'), '\\u' + c.toString(16) + '_');
    }
  });

  test(`${name}: returns a primitive string and leaves plain text alone`, () => {
    const plain = '_' + 'x'.repeat(1000);
    assert.equal(fn(plain), plain);
    assert.equal(typeof fn('a'), 'string');
  });

  test(`${name}: TypeError for non strings, with no coercion`, () => {
    let called = false;
    const tricky = { toString() { called = true; return 'x'; }, valueOf() { called = true; return 'x'; } };
    const bad = [undefined, null, 0, 1n, true, Symbol('s'), {}, [], ['a'], new String('a'), tricky, () => 'a'];
    for (const value of bad) {
      assert.throws(() => fn(value), TypeError);
    }
    assert.throws(() => fn(), TypeError);
    assert.equal(called, false, 'toString and valueOf are never called');
  });
}

test('portable implementation: error message names the type', { skip: nativeEscape !== undefined && 'native path in use' }, () => {
  assert.throws(() => current.escape(42), { name: 'TypeError', message: 'RegExp.escape: argument must be a string, got number' });
  assert.throws(() => current.escape(null), { message: 'RegExp.escape: argument must be a string, got null' });
  assert.throws(() => current.escape(undefined), { message: 'RegExp.escape: argument must be a string, got undefined' });
});

test('module shape', () => {
  assert.deepEqual(Object.keys(current).sort(), ['escape', 'install']);
  assert.equal(current.escape.length, 1);
  assert.equal(current.install.length, 0);
});
