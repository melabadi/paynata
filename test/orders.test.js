import test from 'node:test';
import assert from 'node:assert/strict';
import { quoteOrder } from '../server/catalog.js';

test('prices orders from the catalog and grants free shipping at $60', () => {
  assert.deepEqual(quoteOrder([{ id: 'star', quantity: 1, price: 0 }]), { subtotal: 3000, shipping: 500, total: 3500 });
  assert.deepEqual(quoteOrder([{ id: 'star', quantity: 2 }]), { subtotal: 6000, shipping: 0, total: 6000 });
});

test('rejects unknown, duplicate, empty and invalid lines', () => {
  for (const items of [[], [null], [{ id: 'missing', quantity: 1 }], [1, 1].map(quantity => ({ id: 'star', quantity })), ...[0, -1, 21, 1.5, '2'].map(quantity => [{ id: 'star', quantity }])]) {
    assert.throws(() => quoteOrder(items));
  }
});
