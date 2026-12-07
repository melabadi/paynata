import assert from 'node:assert/strict';
import test from 'node:test';
import { panelUrl } from '../src/panel-url.js';

test('dismissing a deep-linked panel removes only the panel query', () => {
  for (const panel of ['account', 'bag']) {
    assert.equal(
      panelUrl(`https://paynata.example/?view=saved&panel=${panel}&category=Stars#shop`, null),
      '/?view=saved&category=Stars#shop'
    );
    assert.equal(panelUrl(`https://paynata.example/?panel=${panel}`, null), '/');
  }
});

test('opening a deep-linkable panel replaces any existing panel query', () => {
  assert.equal(panelUrl('https://paynata.example/?view=saved&panel=bag#shop', 'account'), '/?view=saved&panel=account#shop');
  assert.equal(panelUrl('https://paynata.example/?panel=account&panel=bag#shop', 'bag'), '/?panel=bag#shop');
});

test('returning to checkout removes the account query without losing other URL parts', () => {
  assert.equal(panelUrl('https://paynata.example/?category=Stars&panel=account#shop', 'checkout'), '/?category=Stars#shop');
});
