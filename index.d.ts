/**
 * escapecat: a spec exact ponyfill of RegExp.escape (ECMAScript 2025,
 * section 22.2.5.1).
 */

/**
 * Escape a string so that it can be used as literal pattern text in a
 * RegExp, with exactly the output of the standard `RegExp.escape`.
 *
 * Uses the native `RegExp.escape` when the engine has one, and a portable
 * implementation of the same algorithm otherwise.
 *
 * @param string The text to escape.
 * @returns Pattern text that matches `string` literally, also inside a
 *   character class and with the `u` and `v` flags.
 * @throws {TypeError} When `string` is not a primitive string. There is no
 *   coercion: numbers, String objects and objects with toString all throw.
 *
 * @example
 * escape('1.5$') // '\x31\.5\$'
 * new RegExp(escape('(c) 2026')).test('(c) 2026') // true
 */
export declare function escape(string: string): string;

/**
 * Define `RegExp.escape` when the engine does not have it. The installed
 * function is non enumerable, writable and configurable, has length 1, is
 * named "escape" and is not a constructor, like the built in.
 *
 * @returns `true` when `RegExp.escape` was added, `false` when it already
 *   existed (it is never replaced).
 */
export declare function install(): boolean;
