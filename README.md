# Paynata

A colorful piñata shop built with React, Vite, and plain CSS. The shop includes original paper-fringe illustrations, category filters, best sellers, favorites, a shopping bag, and a simulated checkout. Fonts and illustrations are served locally.

Use Node.js 22.12 or later. From the project directory:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. To run the built version, use `npm run build` followed by `npm run preview`. Run the order tests with `npm test`.

## Mock backend

Both Vite development and preview servers mount `server/mock-api.js`. `GET /api/products` returns the catalog. `POST /api/orders` accepts an `items` array of `{ id, quantity }` lines, validates quantities, and returns a demo order number and server-calculated totals in USD cents. Shipping is $5 below $60 and free otherwise.

Favorites and bag quantities persist in the current browser. Demo orders are not stored, shipped, or charged. Static hosting of `dist` alone does not include the API; use the preview server for the complete local demo.
