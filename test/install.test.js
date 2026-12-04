import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nativeEscape } from './helpers.js';
import { install } from '../src/index.js';

/** Run `fn` with RegExp.escape removed, then put the original back. */
function withoutEscape(fn) {
  const saved = Object.getOwnPropertyDescriptor(RegExp, 'escape');
  delete RegExp.escape;
  try {
    fn();
  } finally {
    delete RegExp.escape;
    if (saved) Object.defineProperty(RegExp, 'escape', saved);
  }
}

test('install() adds a spec shaped RegExp.escape when it is missing', () => {
  withoutEscape(() => {
    assert.equal(install(), true);
    const desc = Object.getOwnPropertyDescriptor(RegExp, 'escape');
    assert.equal(desc.writable, true);
    assert.equal(desc.enumerable, false);
    assert.equal(desc.configurable, true);
    const fn = RegExp.escape;
    assert.equal(typeof fn, 'function');
    assert.equal(fn.length, 1);
    assert.equal(fn.name, 'escape');
    assert.equal(Object.prototype.hasOwnProperty.call(fn, 'prototype'), false);
    assert.throws(() => new fn('a'), TypeError);
    assert.equal(fn('1.5'), '\\x31\\.5');
    assert.equal(fn.call(undefined, 'a'), '\\x61', 'does not depend on this');
    assert.throws(() => fn(1), TypeError);
    // a second call does nothing
    assert.equal(install(), false);
    assert.equal(RegExp.escape, fn);
  });
});

test('install() never replaces an existing RegExp.escape', () => {
  withoutEscape(() => {
    const mine = () => 'mine';
    Object.defineProperty(RegExp, 'escape', { value: mine, writable: true, configurable: true });
    assert.equal(install(), false);
    assert.equal(RegExp.escape, mine);
  });
});

test('install() returns false on an engine with a native RegExp.escape', { skip: !nativeEscape && 'no native RegExp.escape' }, () => {
  assert.equal(install(), false);
  assert.equal(RegExp.escape, nativeEscape);
});
