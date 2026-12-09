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

The bottom of every page displays a collective "Une piñata pour Maxime" counter. `GET /api/maxime-counter` publicly returns only `{ "total": 0 }` (with the current total), without customer or receipt data. Each piñata in a newly saved demo order adds one symbolic piñata for Maxime; nothing is actually shipped. A SQLite trigger updates the persistent counter atomically with receipt insertion. It starts at zero when first enabled, excludes existing receipts, and survives server restarts. Pages refresh it every 15 seconds and when the window regains focus; reloading a receipt does not increment it. The total is shared by visitors using the same server database, not across separate installations.

## Copilot and GitHub

The repository includes GitHub Copilot customizations for working on the shop:

| Path | Purpose |
|---|---|
| `.github/copilot-instructions.md` | Repository-wide commands, layout, and checkout invariants. |
| `.github/skills/add-pinata-product` | Adds a product with catalog data, original SVG artwork, tests, and route checks. |
| `.github/skills/bubbly-ui-styling` | Design tokens, shapes, motion, and accessibility rules for UI changes. |
| `.github/skills/mock-shop-api` | Conventions for changing routes, persistence, sessions, and receipts in `server/`. |
| `.github/skills/storefront-browser-qa` | Playwright MCP smoke test of browsing, accounts, checkout, and receipts. |
| `.github/agents/pinata-designer.agent.md` | Builds a new piñata from an idea or a **New piñata request** issue. |
| `.github/agents/storefront-qa.agent.md` | Tests the running shop in a browser and reports or files bugs without changing code. |
| `.github/agents/checkout-guardian.agent.md` | Read-only review of payment, account, and receipt privacy invariants. |

To add a product with Copilot cloud agent, open a **New piñata request** issue, assign it to Copilot, and choose the `pinata-designer` agent. In Copilot CLI or the Copilot app, select an agent with `/agent` or mention it by name, for example "use checkout-guardian to review this branch".

### Spec Kit

The repository includes [Spec Kit](https://github.com/github/spec-kit) 0.16.4 with the Copilot skills integration, shared templates, and Python scripts under `.specify/`. Using Spec Kit requires Python 3.11 or later; normal shop development does not. To install the matching CLI with [uv](https://docs.astral.sh/uv/), if it is not already installed:

```sh
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v0.16.4
```

In Copilot chat, start with `/speckit-constitution` to establish project principles from `.github/copilot-instructions.md`, then use `/speckit-specify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-implement`, and `/speckit-converge` for a feature. Review each result before continuing. These are Copilot skills, not terminal commands. The constitution is initially a template; no existing shop behavior has been retroactively specified. Spec Kit's optional Git extension is not installed, so manage branches using the normal project workflow.

The generated Python scripts have a local JSON encoding fix for Windows. After upgrading Spec Kit, check that this fix is preserved; run `python -m unittest discover -s .specify/tests` to verify it.

GitHub workflows run `npm test` and `npm run build` on pushes to `main` and pull requests (`.github/workflows/ci.yml`), and prepare Node.js and dependencies for Copilot cloud agent (`.github/workflows/copilot-setup-steps.yml`). Issue forms for bugs and new piñatas are in `.github/ISSUE_TEMPLATE`. `.github/github-app.yml` adds install, run, test, and build scripts to the GitHub Copilot app after you review and accept it.
