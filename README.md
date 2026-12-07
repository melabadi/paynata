# Paynata

A colorful piñata shop built with React, Vite, and plain CSS. The shop includes twelve piñatas with individual product pages and original paper-fringe illustrations, category filters, best sellers, favorites, a shopping bag, and a simulated checkout. Fonts and illustrations are served locally.

Use Node.js 22.13 or later (the mock server uses built-in SQLite). From the project directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Select any piñata to visit its shareable `/products/<id>` page; those product URLs support direct visits and refreshes. To run the built version, use `npm run build` followed by `npm run preview`. Run the tests with `npm test`.

## Try a purchase

1. Open **Account** to register a demo email and password, or continue as a guest. You can also sign in from checkout without losing your bag.
2. Add a piñata and open **Checkout**. Choose **Fill test card**, or enter a fictional name, card `4242 4242 4242 4242`, a future `MM/YY`, and CVC `123`. Never use real payment information.
3. Select **Pay**. The browser opens `/payment-confirmation/<order-number>` with an itemized receipt. Refreshing the receipt does not submit another payment. Signed-in customers can reopen their recent receipts from **Account**. Guest receipts can be reopened in the same browser while its guest cookie is valid.

## Mock backend

Both Vite development and preview servers mount `server/mock-api.js`. `GET /api/products` returns the catalog. `GET /api/account` returns the current demo profile; register, sign in, and sign out with JSON POSTs to `/api/account/register`, `/api/account/login`, and `/api/account/logout`. Passwords are salted and hashed. Session cookies are HTTP-only and expire after seven days.

`POST /api/orders` accepts an `items` array of `{ id, quantity }` lines and `paymentMethod: "demo-visa"`. Card fields stay in the checkout form; only the demo method identifier is sent. The server prices orders in USD cents ($5 shipping below $60, otherwise free). `GET /api/orders/<number>` returns a receipt only to its account or originating guest session. No real payment provider or fulfillment service is connected.

Accounts and receipts survive restarts in `paynata-demo/shop.sqlite` under the user's local app data directory (`LOCALAPPDATA`, `XDG_DATA_HOME`, or `~/.local/share`), outside the served site. Bags and favorites remain in browser storage. Use the local dev or preview server for the full demo; static hosting of `dist` alone does not include the API.
