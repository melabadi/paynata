import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { createMockApi } from '../server/mock-api.js';
import { openShopStore } from '../server/shop-store.js';

async function shop(t) {
  const store = openShopStore(':memory:');
  const api = createMockApi(store);
  const server = createServer((req, res) => api(req, res, error => {
    res.writeHead(500); res.end(error?.message || 'Unexpected route');
  }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    store.close();
  });
  return async (path, { body, cookie } = {}) => {
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/${path}`, {
      method: body === undefined ? 'GET' : 'POST', headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
      body: JSON.stringify(body)
    });
    return { status: response.status, data: await response.json(), cookie: response.headers.get('set-cookie')?.split(';')[0] };
  };
}

const order = { items: [{ id: 'star', quantity: 1 }], paymentMethod: 'demo-visa' };

test('Maxime counter counts quantities across customers, not rejected orders or receipt views', async t => {
  const request = await shop(t);
  assert.deepEqual(await request('maxime-counter'), { status: 200, data: { total: 0 }, cookie: undefined });
  const member = await request('account/register', {
    body: { name: 'Counter Guest', email: 'counter@example.test', password: randomBytes(16).toString('hex') }
  });
  const purchases = await Promise.all([
    request('orders', { body: { ...order, items: [{ id: 'star', quantity: 2 }, { id: 'fiesta', quantity: 3 }] } }),
    request('orders', { body: order, cookie: member.cookie })
  ]);
  assert.ok(purchases.every(purchase => purchase.status === 201));
  assert.equal((await request('orders', { body: { ...order, paymentMethod: 'invalid' } })).status, 400);
  assert.equal((await request('orders', { body: { ...order, items: [{ id: 'star', quantity: 0 }] } })).status, 400);
  for (let i = 0; i < 2; i++) {
    assert.equal((await request(`orders/${purchases[0].data.number}`, { cookie: purchases[0].cookie })).status, 200);
  }
  assert.deepEqual((await request('maxime-counter')).data, { total: 6 });
  assert.deepEqual((await request('maxime-counter', { cookie: member.cookie })).data, { total: 6 });
});

test('Maxime counter excludes pre-activation receipts and persists without double-counting after reopening', () => {
  const directory = mkdtempSync(join(tmpdir(), 'paynata-counter-'));
  const filename = join(directory, 'shop.sqlite');
  let store;
  try {
    const legacy = new DatabaseSync(filename);
    legacy.exec('CREATE TABLE receipts (number TEXT PRIMARY KEY, owner TEXT NOT NULL, details TEXT NOT NULL)');
    legacy.prepare('INSERT INTO receipts VALUES (?, ?, ?)').run('OLD', 'guest:old', JSON.stringify({ items: [{ id: 'star', quantity: 10 }] }));
    legacy.close();
    store = openShopStore(filename);
    assert.equal(store.maximeCounter().total, 0);
    const receipt = { number: 'NEW', items: [{ id: 'star', quantity: 4 }] };
    store.saveReceipt('guest:new', receipt);
    assert.equal(store.maximeCounter().total, 4);
    assert.throws(() => store.saveReceipt('guest:new', receipt), /UNIQUE/);
    assert.equal(store.maximeCounter().total, 4);
    store.close();
    store = undefined;
    store = openShopStore(filename);
    assert.equal(store.maximeCounter().total, 4);
    store.saveReceipt('guest:new', { ...receipt, number: 'NEXT' });
    assert.equal(store.maximeCounter().total, 8);
  } finally {
    store?.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

test('catalog serves twelve distinct, individually addressable piñatas', async t => {
  const request = await shop(t);
  const response = await request('products');
  assert.equal(response.status, 200);
  assert.equal(response.data.length, 12);
  assert.equal(new Set(response.data.map(product => product.id)).size, 12);
  for (const product of response.data) {
    assert.match(product.id, /^[a-z]+$/);
    assert.ok(product.name && product.description && product.size);
  }
  const quote = await request('orders', { body: { items: [{ id: 'rocket', quantity: 2 }], paymentMethod: 'demo-visa' } });
  assert.equal(quote.data.subtotal, 7200);
  assert.equal(quote.data.shipping, 0);
});

test('guest payment needs a demo method and its receipt belongs to the guest browser', async t => {
  const request = await shop(t);
  assert.equal((await request('orders', { body: { items: order.items } })).status, 400);
  assert.equal((await request('orders', { body: { ...order, paymentMethod: 'other' } })).status, 400);
  const paid = await request('orders', { body: order });
  assert.equal(paid.status, 201);
  assert.equal(paid.data.total, 3500);
  assert.deepEqual(paid.data.items, [{ id: 'star', name: 'Lucky Star', price: 3000, quantity: 1 }]);
  const path = `orders/${paid.data.number}`;
  assert.deepEqual((await request(path, { cookie: paid.cookie })).data, paid.data);
  assert.equal((await request(path)).status, 404);
  const other = await request('orders', { body: order });
  assert.equal((await request(path, { cookie: other.cookie })).status, 404);
});

test('members can reopen receipts after a new login, but not after logout or as another account', async t => {
  const request = await shop(t);
  const user = { name: 'Party Guest', email: 'party@example.test', password: randomBytes(16).toString('hex') };
  const member = await request('account/register', { body: user });
  assert.equal(member.status, 201);
  assert.deepEqual(member.data.account, { name: user.name, email: user.email, orders: [] });
  assert.equal((await request('account/register', { body: user })).status, 409);
  const paid = await request('orders', { body: order, cookie: member.cookie });
  assert.equal(paid.status, 201);
  const path = `orders/${paid.data.number}`;
  assert.equal((await request('account/logout', { cookie: member.cookie, body: {} })).status, 200);
  assert.equal((await request(path, { cookie: member.cookie })).status, 404);
  assert.equal((await request('account/login', { body: { ...user, password: 'wrong' } })).status, 401);
  const again = await request('account/login', { body: user });
  assert.equal(again.status, 200);
  assert.notEqual(again.cookie, member.cookie);
  assert.equal(again.data.account.orders[0].number, paid.data.number);
  assert.deepEqual((await request(path, { cookie: again.cookie })).data, paid.data);
  const other = await request('account/register', { body: { ...user, email: 'other@example.test' } });
  assert.equal((await request(path, { cookie: other.cookie })).status, 404);
});
