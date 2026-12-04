// Shows, with real output, where popular escapers differ from the standard
// RegExp.escape. Used to write the "Why not X" section of the README.
//
//   BENCH_DEPS=/path/with/escape-string-regexp/and/lodash.escaperegexp node bench/compare.mjs
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { escape } from '../src/index.js';

const deps = process.env.BENCH_DEPS;
if (!deps) throw new Error('set BENCH_DEPS to a folder where the alternatives are installed');
const req = createRequire(join(deps, 'package.json'));
const esr = (await import(pathToFileURL(req.resolve('escape-string-regexp')).href)).default;
const lodash = req('lodash.escaperegexp');

const show = (fn, input) => {
  try {
    return JSON.stringify(fn(input));
  } catch (e) {
    return `throws ${e.constructor.name}`;
  }
};

const inputs = ['1.5', 'a-z', '/', ',', '=', '&&', ' ', '\n', '\u2028', '\ud800', 'cat'];
console.log('| input | RegExp.escape / escapecat | escape-string-regexp | lodash.escaperegexp |');
console.log('| --- | --- | --- | --- |');
for (const s of inputs) {
  console.log(`| \`${JSON.stringify(s)}\` | \`${show(escape, s)}\` | \`${show(esr, s)}\` | \`${show(lodash, s)}\` |`);
}
for (const v of [123, null]) {
  console.log(`| \`${v}\` | ${show(escape, v)} | ${show(esr, v)} | \`${show(lodash, v)}\` |`);
}

const check = (label, fn) => {
  let result;
  try {
    result = fn();
  } catch (e) {
    result = `throws ${e.constructor.name}`;
  }
  console.log(`${label}: ${result}`);
};

console.log('\nConsequences:');
for (const [name, fn] of [['escapecat', escape], ['escape-string-regexp', esr], ['lodash.escaperegexp', lodash]]) {
  check(`${name}: new RegExp('[' + e('a-z') + ']').test('b')`, () => new RegExp('[' + fn('a-z') + ']').test('b'));
  check(`${name}: new RegExp('[' + e('&&') + ']', 'v')`, () => String(new RegExp('[' + fn('&&') + ']', 'v')));
  check(`${name}: new RegExp('\\\\0' + e('1')).test('\\0' + '1')`, () => new RegExp('\\0' + fn('1')).test('\0' + '1'));
  check(`${name}: new RegExp('(a)\\\\1' + e('0')).test('aa0')`, () => new RegExp('(a)\\1' + fn('0')).test('aa0'));
  check(`${name}: new RegExp('\\\\c' + e('J')).test('\\\\cJ')`, () => new RegExp('\\c' + fn('J')).test('\\cJ'));
  check(`${name}: eval('/' + e('a/b') + '/').test('a/b')`, () => new Function(`return /${fn('a/b')}/`)().test('a/b'));
  check(`${name}: eval('/' + e('a\\nb') + '/')`, () => String(new Function(`return /${fn('a\nb')}/`)()));
}
