---
name: storefront-browser-qa
description: Browser smoke test of the Paynata storefront with Playwright MCP, covering navigation, product pages, accounts, demo checkout, and receipts. Use when asked to test, QA, verify a UI change, or reproduce a storefront bug in a browser.
---

# Paynata browser QA

Use the Playwright MCP tools, such as `browser_navigate`, `browser_snapshot`, `browser_click`, `browser_fill_form`, `browser_resize`, `browser_take_screenshot`, and `browser_console_messages`. Find elements from accessibility snapshots; use screenshots as evidence.

## Start the app

1. Run `npm ci` if `node_modules` is missing.
2. Start `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort` in the background and wait for the `Local:` line.
3. Use `http://127.0.0.1:5173` as the base URL.

Stop the dev server when you finish.

## Core checks

Run all checks at 1280×800, then repeat the navigation checks at 390×844.

| Area | Steps | Expected |
|---|---|---|
| Home | Open `/` | Hero, the piñata lineup, and category filters render with no console errors. |
| Filters | Select each category, then **All piñatas** | The grid updates and the selected filter has `aria-pressed="true"`. |
| Best sellers | Select **Best sellers** | Only best-selling products show. |
| Favorites | Toggle a heart, then open saved piñatas | The product is listed and survives a reload. |
| Product page | Select a card, then open `/products/flutter` directly and reload | Name, price, description, quantity, and related products render. |
| Unknown product | Open `/products/nope` | "That piñata has flown away." with a link back to the shop. |
| Quantity | Select **Increase quantity** twice, then **Add to bag** | The button reads **Added to bag**, and the bag count and total match. |
| Account | Open **Account** and register `qa+<timestamp>@example.com` with an 8+ character password | The panel shows the signed-in profile. |
| Checkout | Open the bag, select **Checkout**, then **Fill test card** and **Pay … · demo** | The browser lands on `/payment-confirmation/<order-number>` with itemized totals. |
| Receipt | Reload the receipt | The same receipt shows with no duplicate order. Signed-in users can reopen it from **Account**. |
| Validation | Submit an expired `MM/YY` or a CVC other than `123` | An inline error shows and no order is created. |
| Mobile navigation | At 390 px, select **Toggle navigation** | The menu opens, links work, and it closes. |

Shipping is $5 below $60 and free from $60. Use only demo card `4242 4242 4242 4242`, a future expiry, and CVC `123`. Never enter real payment details.

## Accessibility spot checks

- Tab through the header, filters, a product card, and the checkout form. Focus must stay visible and in a logical order.
- Press Escape in an open drawer and confirm it closes.
- Confirm icon-only buttons expose accessible names in the snapshot.

## Report

For each failure, record the URL, viewport, steps, expected and actual results, console errors, and a screenshot. Summarize results in a pass/fail table. When asked to file issues, follow the fields in `.github/ISSUE_TEMPLATE/bug-report.yml`.
