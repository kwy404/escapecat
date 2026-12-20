<p align="center"><a href="https://github.com/sponsors/kwy404"><img src="https://img.shields.io/badge/Sponsor-kwy404-EA4AAA?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="Sponsor kwy404 on GitHub"></a></p>

**English** | [Portuguese (Brazil)](i18n/README.pt.md) | [Spanish](i18n/README.es.md) | [Japanese](i18n/README.ja.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/banner-dark.svg">
  <img src="assets/banner-light.svg" alt="escapecat: escape any string for a RegExp, exactly like RegExp.escape" width="100%">
</picture>

[![npm version](https://img.shields.io/npm/v/escapecat?color=ff7a45)](https://www.npmjs.com/package/escapecat)
[![bundle size](https://img.shields.io/bundlejs/size/escapecat?color=14b8a6)](https://bundlejs.com/?q=escapecat)
[![CI](https://github.com/kwy404/escapecat/actions/workflows/ci.yml/badge.svg)](https://github.com/kwy404/escapecat/actions/workflows/ci.yml)
[![license](https://img.shields.io/badge/license-MIT-7c5cff)](LICENSE)

**escapecat** escapes any string for use in a JavaScript regular expression, exactly like the new `RegExp.escape`. It is a spec exact `RegExp.escape` polyfill (a ponyfill: nothing global changes unless you ask) for ECMAScript 2025. `escape(string)` returns exactly what the built in returns, character for character, on every engine: Node 18 to 24, Bun, Deno and browsers with or without the native method. When the engine has a conforming `RegExp.escape`, escapecat calls it; otherwise it runs its own implementation of the same algorithm. About 1 KB gzipped, zero dependencies, tested against the native function over all 1,114,112 code points.

[Website and playground](https://kwy404.github.io/escapecat/)

## Install

```sh
npm i escapecat
```

## Quick start

```js
import { escape } from 'escapecat';

escape('1.5$');             // '\\x31\\.5\\$'
escape('(cats) && [dogs]'); // '\\(cats\\)\\x20\\x26\\x26\\x20\\[dogs\\]'

const price = new RegExp(`^${escape('$9.99')}$`);
price.test('$9.99'); // true
price.test('$9x99'); // false
```

CommonJS works too:

```js
const { escape } = require('escapecat');
```

Want the global method on engines that lack it?

```js
import { install } from 'escapecat';

install(); // true when RegExp.escape was added, false when it already existed
RegExp.escape('a.b'); // '\\x61\\.b'
```

## API

### `escape(string: string): string`

Returns pattern text that matches `string` literally. The result can be used anywhere in a pattern: on its own, after `\0`, after a backreference such as `\1`, after `\c`, inside a character class `[...]`, with the `u` and `v` flags, and inside a regular expression literal.

- **Throws** `TypeError` when `string` is not a primitive string. There is no coercion: numbers, `null`, `String` objects and objects with a `toString` method all throw, as with the built in.
- Uses the native `RegExp.escape` when present and conforming (see below), so on that path the error message is the engine's own. The portable path throws `TypeError('RegExp.escape: argument must be a string, got number')` and similar.

### `install(): boolean`

Defines `RegExp.escape` when the engine does not have it and returns `true`. When `RegExp.escape` already exists (native or from another polyfill) it changes nothing and returns `false`. The installed function is non enumerable, writable and configurable, has `length` 1 and `name` `"escape"` and is not a constructor, like the built in.

Importing escapecat never touches globals. Only `install()` does.

## Behavior notes and spec references

escapecat follows [ECMAScript 2025, section 22.2.5.1 RegExp.escape ( S )](https://tc39.es/ecma262/2025/#sec-regexp.escape) and 22.2.5.1.1 EncodeForRegExpEscape. For each code point of the input:

| Input | Output | Why |
| --- | --- | --- |
| first code point is `0-9`, `A-Z` or `a-z` | `\xNN` | step 4.a: the result may follow `\0`, `\1` or `\c`, where a bare digit or letter would extend that escape |
| `^ $ \ . * + ? ( ) [ ] { } \|` and `/` | `\` plus the character | SyntaxCharacter and SOLIDUS |
| tab, line feed, vertical tab, form feed, carriage return | `\t \n \v \f \r` | ControlEscape |
| `, - = < > # & ! % : ; @ ~ ' `` ` `` "` | `\xNN` | other punctuators, reserved inside `v` mode classes or meaningful in other contexts |
| WhiteSpace and LineTerminator: space, U+00A0, U+FEFF, U+1680, U+2000 to U+200A, U+2028, U+2029, U+202F, U+205F, U+3000 | `\xNN` up to U+00FF, `\uNNNN` above | so the result stays readable and survives a future `x` flag |
| lone surrogate (U+D800 to U+DFFF not part of a pair) | `\uNNNN` | well formed pairs are one code point and are kept |
| anything else, including `_` and letters or digits after the first position | unchanged | |

Hex digits are lowercase, as in the spec.

**Native detection.** At load time escapecat checks that `RegExp.escape` is a built in function (its source text reads `[native code]`) and that it returns the spec result on a probe string covering every rule above. If either check fails, the portable implementation is used. This matters in practice: Bun 1.3.14 escapes supplementary code points whose low surrogate looks like a special character (for example U+10020 becomes `\ud800\udc20`), so on Bun escapecat uses its own implementation and gives the spec result.

**No character class helper.** The output of `RegExp.escape` is already valid inside `[...]` in every mode (`-` and the `v` mode double punctuators are escaped), so escapecat ships no separate function for classes. The test suite checks `new RegExp('[' + escape(s) + ']+', flags)` for `''`, `u` and `v`.

## Testing

`npm test` runs 48 tests with `node:test` (two of them are skipped by design depending on whether the running Node has a native `RegExp.escape`). Line coverage is 100 percent for `src/index.js` and `dist/index.cjs` (`npm run coverage`). The suite covers:

- spec vectors for every rule above, every ASCII code unit in leading and other positions, and every lone surrogate;
- `TypeError` for every kind of non string, with no call to `toString` or `valueOf`;
- on Node 24 and later, a comparison with the native `RegExp.escape` over every code point from U+0000 to U+10FFFF in three positions, every BMP punctuation, symbol, separator and control character, 200,000 seeded random strings and long random strings;
- seeded property checks: the escaped text matches the input exactly with no flag, `u` and `v`, inside a character class (and its negation matches nothing), after `\0`, `\1` and `\c`, and inside a regex literal;
- the whole suite again on the portable path, `install()`, native detection and the CommonJS build.

## Benchmarks

Operations per second (higher is better), median of 7 runs of 100 ms, `npm run bench`. Node v24.16.0, AMD Ryzen 7 7800X3D, Windows x64. escape-string-regexp 5.0.0 and lodash.escaperegexp 4.1.2 were installed in a scratch folder, not in this package.

| Input | escapecat (native path) | RegExp.escape (native) | escapecat (portable) | escape-string-regexp | lodash.escaperegexp |
| --- | ---: | ---: | ---: | ---: | ---: |
| short plain (12 chars) | 12.1M | 12.2M | 24.1M | 8.2M | 55.5M |
| short with syntax (16 chars) | 9.1M | 9.3M | 10.1M | 3.3M | 3.6M |
| url (60 chars) | 3.7M | 3.6M | 3.6M | 3.0M | 4.3M |
| prose 10 KB | 24k | 22k | 20k | 48k | 62k |
| plain 10 KB | 93k | 87k | 49k | 1.3M | 2.8M |

Honest reading: on Node 24 the default path costs the same as calling the native method. The portable implementation is faster than V8's native method on short strings. lodash.escaperegexp is fastest on text with nothing to escape, because it tests once and returns the input, and both regex based libraries are faster on long text, partly because they escape far fewer characters (no spaces, no punctuators, no leading character). escapecat does not try to beat them by doing less: its output must equal the standard.

## Size

The ESM entry `src/index.js` is 5.3 KB with comments. With comments and indentation stripped it is 2,390 bytes, **1,026 bytes gzipped** and 934 bytes with brotli (`npm run size`). No dependencies.

## Compatibility

| Runtime | Works | Path used |
| --- | --- | --- |
| Node 24 and later | yes | native `RegExp.escape` |
| Node 18, 20, 22 | yes | portable implementation |
| Bun 1.3 | yes | portable (its built in escapes some code points above U+FFFF, see above) |
| Deno 2 | yes | native when present and conforming, portable otherwise |
| Browsers | yes, any engine with ES2017 | native when present and conforming, portable otherwise |

ESM (`import`) and CommonJS (`require`) entries, TypeScript declarations for both, `sideEffects: false`.

## Why not escape-string-regexp or lodash.escaperegexp?

They are popular and fine for simple search terms, but they are not `RegExp.escape`, and the differences show up exactly where escaping matters. Real output of escape-string-regexp 5.0.0 and lodash.escaperegexp 4.1.2 (`node bench/compare.mjs`):

| Input | RegExp.escape / escapecat | escape-string-regexp | lodash.escaperegexp |
| --- | --- | --- | --- |
| `"1.5"` | `"\\x31\\.5"` | `"1\\.5"` | `"1\\.5"` |
| `"a-z"` | `"\\x61\\x2dz"` | `"a\\x2dz"` | `"a-z"` |
| `"/"` | `"\\/"` | `"/"` | `"/"` |
| `"&&"` | `"\\x26\\x26"` | `"&&"` | `"&&"` |
| `" "` | `"\\x20"` | `" "` | `" "` |
| `"\n"` | `"\\n"` | `"\n"` | `"\n"` |
| `"\u2028"` | `"\\u2028"` | unchanged | unchanged |
| `"\ud800"` | `"\\ud800"` | unchanged | unchanged |
| `123` | throws TypeError | throws TypeError | `"123"` |
| `null` | throws TypeError | throws TypeError | `""` |

What that means in real patterns (all verified):

- `new RegExp('\\0' + e('1')).test('\0' + '1')` is `true` with escapecat and `false` with both: `\01` is read as an octal escape.
- `new RegExp('(a)\\1' + e('0')).test('aa0')` is `true` with escapecat and `false` with both: `\10` is not a backreference followed by `0`.
- `new RegExp('[' + e('a-z') + ']').test('b')` is `true` with lodash.escaperegexp, which leaves the range intact.
- `new RegExp('[' + e('&&') + ']', 'v')` throws a SyntaxError with both.
- A `/` or a line break in the input breaks a generated regex literal with both.

## FAQ

**Why not just use `RegExp.escape`?** Do, if every engine you support has a correct one. escapecat is for the others: Node 18 to 22, older browsers, and runtimes whose built in does not match the spec. On engines with a correct native function, escapecat simply calls it.

**Why is the first letter escaped?** So the result can follow anything. After `\c`, `\0` or a backreference such as `\1`, a bare letter or digit would change the meaning of the escape before it. The spec escapes the first code point for that reason.

**Is it a polyfill?** It is a ponyfill: importing it changes nothing global. Call `install()` if you want `RegExp.escape` defined.

**Can I rely on the exact output?** Yes. It is the output of the specification, which is what native implementations return. It differs from older escapers (see above), so do not compare it byte for byte with their output.

## Website

The [website](https://kwy404.github.io/escapecat/) (English, Portuguese, Spanish and Japanese) is built from `site/` by `npm run site`, which inlines the real `src/index.js` into the playground. It is built with [Monsoon](https://github.com/kwy404/monsoon) for styling, [Voodoo.js](https://github.com/kwy404/Voodoo.js) for the interactive islands and [glyphfox](https://github.com/kwy404/glyphfox) for the icons.

## License

[MIT](LICENSE), copyright 2026 Alexandre Kohler ([GitHub](https://github.com/kwy404)).
