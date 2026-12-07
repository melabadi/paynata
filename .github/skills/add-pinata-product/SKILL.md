---
name: add-pinata-product
description: Adds a new piñata to the Paynata catalog end to end, including catalog data, original SVG artwork, tests, and route verification. Use when asked to add, rename, reprice, or retire a piñata product.
---

# Add a Paynata piñata

Every product is defined once in `server/catalog.js` and drawn by `src/Art.jsx`. The product `id` is the catalog key, the `/products/<id>` URL slug, and the artwork key. Never change an existing `id`; doing so breaks shared links, saved bags, and favorites.

## 1. Add the catalog entry

Append an object to `products` in `server/catalog.js`:

```js
{ id: 'unicorn', name: 'Sparkle Hoof', category: 'Animals', price: 3700, color: '#f3e0f7', badge: 'New', best: false, size: '18 in tall', description: 'One or two cheerful sentences in the Paynata voice.' }
```

- `id`: lowercase letters only (`/^[a-z]+$/`) and unique.
- `category`: reuse `Animals`, `Florals`, `Food & fun`, or `Stars`. A new category automatically adds a filter button, so confirm that is intended.
- `price`: integer cents, typically 3000–3800.
- `color`: a light pastel tile background. Dark text (`#392a43`) must stay readable on it.
- `badge`: `'New'`, `'Bestseller'`, or `''`. `best: true` adds the product to Best sellers.
- `size` and `description`: short, playful, and accurate to the artwork.

## 2. Draw original artwork

`ProductArt` in `src/Art.jsx` renders a `0 0 320 285` SVG. An unknown `id` falls back to the yellow star, so a missing art step is easy to miss.

1. Add a body silhouette for the `id` to the `shape` selection: one SVG path centered near `160,150`.
2. Add a three-color fringe palette to `palettes`.
3. Add an `{id === '<id>' && <>…</>}` block for faces, trims, and details. Reuse `Fringe`, `fill('paper')`, and `fill('shade')` so it matches the paper-fringe style.
4. Keep the art original. Do not trace or copy third-party characters, mascots, or logos.

## 3. Update tests

`test/checkout.test.js` asserts the catalog size. Update the expected count and keep the uniqueness and `id` format checks. Add a pricing assertion only if the product changes pricing behavior.

## 4. Verify

1. Run `npm test` and `npm run build`.
2. Start `npm run dev`, open `/products/<id>` directly, and reload it.
3. Confirm the card appears under **All piñatas**, its category filter, and Best sellers when `best: true`.
4. Add it to the bag from the product page and confirm the bag total.
5. Check the artwork at about 390 px and 1280 px wide.

Update the product count in `README.md` when it changes.
