---
name: mock-shop-api
description: Conventions for changing Paynata's mock backend, covering API routes, SQLite persistence, accounts, sessions, orders, and receipts. Use when adding or changing endpoints in server/, or when changing how the front end calls /api.
---

# Change the Paynata mock API

The mock backend is plain Node mounted as Vite middleware in `vite.config.js` for both `npm run dev` and `npm run preview`. It is a demo server, not production infrastructure.

## Where things live

- `server/mock-api.js`: `createMockApi(store)` returns a connect-style `(req, res, next)` handler. Requests outside `/api/` must call `next()`.
- `server/shop-store.js`: `openShopStore(path)` wraps `node:sqlite`. It owns accounts (salted `scrypt` hashes compared with `timingSafeEqual`), sessions, guest tokens, and receipt ownership. `ShopError(status, message)` becomes a JSON error response.
- `server/catalog.js`: products and `quoteOrder(items)`.
- `src/shop-api.js`: front-end helpers (`postShop`, `useShopResource`, `money`, `receiptUrl`).

## Rules

1. Read JSON bodies only through `readBody`, which enforces `Content-Type: application/json`, an 8 KB limit, and an object body.
2. Throw `ShopError` with a friendly, customer-facing message for expected failures.
3. Respond through `send(status, data)`, which sets `Cache-Control: no-store`.
4. Never trust client prices, totals, or product details. Look products up by `id` and price orders with `quoteOrder`.
5. Never accept, log, or persist card numbers, expiry dates, or CVCs. Payment stays `paymentMethod: "demo-visa"`.
6. Session and guest cookies stay `HttpOnly; SameSite=Strict; Path=/api`, with `Secure` over TLS. Token values are 64 lowercase hex characters.
7. Anything that returns an order must check ownership by account or guest token, and return 404 for receipts the caller cannot see.
8. Schema changes go in `openShopStore` and must work against an existing on-disk database. Use `CREATE TABLE IF NOT EXISTS` or additive migrations.

## Tests

Add focused cases to `test/checkout.test.js` for HTTP behavior or `test/orders.test.js` for pure pricing. The `shop(t)` helper starts the API on an ephemeral port with `openShopStore(':memory:')`. Cover the success path, the rejection path, and ownership for anything that returns customer data.

Run `npm test`, then `npm run build` to confirm the Vite plugin still loads.

Update the "Mock backend" section of `README.md` when routes or request shapes change.
