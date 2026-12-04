/**
 * escapecat: a spec exact ponyfill of RegExp.escape.
 *
 * Specification: ECMAScript 2025, section 22.2.5.1 RegExp.escape ( S ) and
 * section 22.2.5.1.1 EncodeForRegExpEscape ( c ).
 * https://tc39.es/ecma262/2025/#sec-regexp.escape
 *
 * @module escapecat
 */

/**
 * Replacement text for every ASCII code unit, or undefined when the code
 * unit is copied to the output unchanged.
 * @type {Array<string | undefined>}
 */
const ASCII = /* @__PURE__ */ buildAsciiTable();

function buildAsciiTable() {
  const table = new Array(128);
  // SyntaxCharacter and U+002F (SOLIDUS) get a plain backslash.
  for (const ch of '^$\\.*+?()[]{}|/') table[ch.charCodeAt(0)] = '\\' + ch;
  // ControlEscape characters (Table 65 in ECMAScript 2025).
  table[9] = '\\t';
  table[10] = '\\n';
  table[11] = '\\v';
  table[12] = '\\f';
  table[13] = '\\r';
  // Other punctuators, plus U+0020 SPACE (WhiteSpace), become \xNN.
  for (const ch of ',-=<>#&!%:;@~\'`" ') table[ch.charCodeAt(0)] = hex2(ch.charCodeAt(0));
  return table;
}

/** @param {number} n a value in 0..0xFF */
function hex2(n) {
  return (n < 16 ? '\\x0' : '\\x') + n.toString(16);
}

/** UnicodeEscape ( C ): four lowercase hex digits. @param {number} cu */
function unicodeEscape(cu) {
  return '\\u' + cu.toString(16).padStart(4, '0');
}

/**
 * WhiteSpace or LineTerminator outside of ASCII: U+00A0, U+FEFF and the
 * Space_Separator (Zs) characters, plus U+2028 and U+2029.
 * @param {number} c a code unit greater than 0x7F
 */
function isNonAsciiSpace(c) {
  return c === 0xa0 || c === 0x1680 || c === 0x3000 || c === 0xfeff ||
    (c >= 0x2000 && (c <= 0x200a || c === 0x2028 || c === 0x2029 || c === 0x202f || c === 0x205f));
}

/** DecimalDigit or AsciiLetter. @param {number} c */
function isAsciiAlnum(c) {
  return (c >= 0x30 && c <= 0x39) || ((c | 0x20) >= 0x61 && (c | 0x20) <= 0x7a);
}

/**
 * The portable implementation of the spec algorithm. Written as a method so
 * that, like the built in, it has no [[Construct]] and is named "escape".
 */
const ponyfill = {
  escape(S) {
    if (typeof S !== 'string') {
      throw new TypeError('RegExp.escape: argument must be a string, got ' + (S === null ? 'null' : typeof S));
    }
    const len = S.length;
    let out = '';
    let last = 0;
    let i = 0;
    if (len > 0 && isAsciiAlnum(S.charCodeAt(0))) {
      out = hex2(S.charCodeAt(0));
      last = i = 1;
    }
    for (; i < len; i++) {
      const c = S.charCodeAt(i);
      let rep;
      if (c < 0x80) {
        rep = ASCII[c];
        if (rep === undefined) continue;
      } else if (c >= 0xd800 && c <= 0xdfff) {
        if (c <= 0xdbff && i + 1 < len) {
          const d = S.charCodeAt(i + 1);
          if (d >= 0xdc00 && d <= 0xdfff) {
            // A well formed surrogate pair is one supplementary code point,
            // which is never escaped.
            i++;
            continue;
          }
        }
        rep = unicodeEscape(c);
      } else if (isNonAsciiSpace(c)) {
        rep = c === 0xa0 ? '\\xa0' : unicodeEscape(c);
      } else {
        continue;
      }
      if (i > last) out += S.slice(last, i);
      out += rep;
      last = i + 1;
    }
    return last === 0 ? S : out + S.slice(last);
  }
}.escape;

/**
 * The engine's own RegExp.escape, used only when it is a real built in and
 * agrees with the spec on a probe string. Early drafts escaped differently,
 * and some engines mishandle code points above U+FFFF (Bun 1.3 escapes
 * U+10020 as a surrogate pair because its low half looks like a space).
 * @type {((S: string) => string) | undefined}
 */
const native = /* @__PURE__ */ detectNative();

function detectNative() {
  const fn = RegExp.escape;
  if (typeof fn !== 'function') return undefined;
  if (!/\{\s*\[native code\]\s*\}\s*$/.test(Function.prototype.toString.call(fn))) return undefined;
  const probe = '1a_,-=<>#&!%:;@~\'`" \t\n\v\f\r\xa0\u2028\ufeff\ud800/^$\\.*+?()[]{}|\ud83d\ude00\ud800\udc20';
  return fn(probe) === ponyfill(probe) ? fn : undefined;
}

/**
 * Escape a string so that it can be used as literal pattern text in a
 * RegExp, with exactly the output of the standard RegExp.escape.
 *
 * Uses the native RegExp.escape when the engine has one, and a portable
 * implementation of the same algorithm otherwise.
 *
 * @param {string} string The text to escape.
 * @returns {string} Pattern text that matches `string` literally.
 * @throws {TypeError} When `string` is not a primitive string. There is no
 *   coercion: numbers, String objects and objects with toString all throw.
 * @example
 * escape('1.5$') // '\\x31\\.5\\$'
 * new RegExp(escape('(c) 2026')).test('(c) 2026') // true
 */
export function escape(string) {
  return native === undefined ? ponyfill(string) : native(string);
}

/**
 * Define RegExp.escape when the engine does not have it. The installed
 * function is non enumerable, writable and configurable, has length 1, is
 * named "escape" and is not a constructor, like the built in.
 *
 * @returns {boolean} true when RegExp.escape was added, false when it
 *   already existed (it is never replaced).
 */
export function install() {
  if (typeof RegExp.escape === 'function') return false;
  Object.defineProperty(RegExp, 'escape', {
    value: ponyfill,
    writable: true,
    enumerable: false,
    configurable: true
  });
  return true;
}
