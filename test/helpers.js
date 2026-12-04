// Shared helpers for the test suite.

/** The engine's RegExp.escape captured before any test touches it. */
export const nativeEscape = typeof RegExp.escape === 'function' ? RegExp.escape : undefined;

/** Small deterministic PRNG (mulberry32) so random tests are reproducible. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PUNCT = '^$\\.*+?()[]{}|/,-=<>#&!%:;@~\'`" _';
const SPACES = [9, 10, 11, 12, 13, 0x20, 0xa0, 0x1680, 0x2000, 0x2005, 0x200a, 0x2028, 0x2029, 0x202f, 0x205f, 0x3000, 0xfeff, 0x180e, 0x200b];

/** Pools of interesting code points for random strings. */
const POOLS = [
  // ASCII, including every punctuator and control character
  () => 0x00,
  (r) => Math.floor(r() * 0x80),
  (r) => Math.floor(r() * 0x80),
  (r) => PUNCT.charCodeAt(Math.floor(r() * PUNCT.length)),
  // Latin 1 and general BMP
  (r) => 0x80 + Math.floor(r() * 0x80),
  (r) => Math.floor(r() * 0x10000),
  // whitespace and line terminators
  (r) => SPACES[Math.floor(r() * SPACES.length)],
  // lone surrogate halves (may pair up by chance, which is also useful)
  (r) => 0xd800 + Math.floor(r() * 0x800),
  // supplementary code points
  (r) => 0x10000 + Math.floor(r() * 0x100000)
];

/** Random string of up to `max` code points drawn from POOLS. */
export function randomString(r, max = 24) {
  const n = Math.floor(r() * (max + 1));
  let s = '';
  for (let i = 0; i < n; i++) s += String.fromCodePoint(POOLS[Math.floor(r() * POOLS.length)](r));
  return s;
}

/** Whether this engine accepts the RegExp `v` flag. */
export const hasV = (() => {
  try {
    new RegExp('', 'v');
    return true;
  } catch {
    return false;
  }
})();
