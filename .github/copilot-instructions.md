# Paynata Copilot instructions

Paynata is a demo piñata shop: React 19 + Vite + plain CSS on the front end, with a mock Node backend mounted into the Vite dev and preview servers. No real payment provider or fulfillment service exists.

## Commands

- Node.js 22.13 or later is required (the mock store uses built-in `node:sqlite`; the experimental warning is expected).
- `npm ci` installs dependencies.
- `npm run dev` starts the shop with the mock API. `npm run build` then `npm run preview` serves the production build with the same API.
- `npm test` runs the `node:test` suites in `test/`. Tests use an in-memory SQLite store.

## Layout

- `server/catalog.js` is the single source of truth for products and server-side order pricing (`quoteOrder`).
- `server/mock-api.js` handles `/api/*` routes; `server/shop-store.js` owns SQLite persistence, password hashing, sessions, and receipt ownership.
- `src/main.jsx` holds routing, filters, bag and favorites storage, and drawers. `src/ProductPage.jsx` renders `/products/<id>`. `src/ConfirmationPage.jsx` renders `/payment-confirmation/<order-number>`.
- `src/Art.jsx` draws every piñata as inline SVG keyed by product `id`. `src/styles.css` holds all styling.

## Invariants

- Prices are integer USD cents. The client never decides totals; the server re-prices every order from the catalog.
- Card fields never leave `src/PaymentForm.jsx`. Orders send only line items and `paymentMethod: "demo-visa"`.
- Product `id`s are lowercase letters only and double as the product URL slug and the SVG art key.
- Receipts are visible only to their account or originating guest cookie. Session cookies stay `HttpOnly; SameSite=Strict; Path=/api`.
- Keep the bubbly look: Fredoka display type, DM Sans body type, pastel product tiles, rounded shapes, and visible `:focus-visible` outlines. Respect `prefers-reduced-motion`.
- Do not add runtime dependencies for things the platform already provides (SQLite, crypto, test runner, fetch).

## Skills and agents

Repository skills live in `.github/skills/` and custom agents in `.github/agents/`. Use them for product additions, styling, mock API changes, checkout reviews, and browser QA.
