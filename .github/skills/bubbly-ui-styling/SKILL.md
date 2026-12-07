---
name: bubbly-ui-styling
description: Paynata's bubbly visual language and accessibility rules for React and CSS changes. Use when creating or restyling pages, components, buttons, drawers, or product tiles in the Paynata storefront.
---

# Paynata bubbly styling

All styles live in `src/styles.css`. There is no CSS framework or CSS-in-JS; keep it that way.

## Design tokens

Defined on `:root`:

| Token | Value | Use |
|---|---|---|
| `--paper` | `#fffcf7` | Page background |
| `--ink` | `#392a43` | Body text |
| `--plum` | `#55316e` | Strong text and secondary actions |
| `--purple` | `#7543ad` | Links, hover, and current navigation |
| `--display` | Fredoka | Headings and brand |

Body text uses DM Sans. Fonts are self-hosted through `@fontsource` imports in `src/main.jsx`; do not add font CDNs.

Accent pastels already in use include butter `#ffe9a7`, peach `#f19e85`, lilac `#aa81cd`, and the per-product tile colors in `server/catalog.js`. Reuse these before introducing new colors.

## Shape and motion

- Prefer pill buttons and generous rounding. Icon buttons use the `.round` class.
- Use soft shadows and small hover lifts of a few pixels. Keep transitions around 160 ms.
- Make sure the existing `@media (prefers-reduced-motion: reduce)` block disables any new animation.
- Lay out with the `.wrap` container and reuse the existing breakpoints: 900, 680, 440, and 350 px.

## Accessibility requirements

- Keep the global `:focus-visible` outline. Never remove an outline without an equally visible replacement.
- Meet WCAG AA contrast: 4.5:1 for body text, 3:1 for large text and UI boundaries. Check pastel backgrounds against `--ink`.
- Icon-only buttons need an `aria-label`. Toggles use `aria-pressed`; disclosure buttons use `aria-expanded`.
- Decorative SVGs use `aria-hidden="true"`; meaningful art uses `role="img"` with an `aria-label`.
- Keep touch targets at least 36 px.
- Drawers and modals use the native `<dialog>` in `ShopDialog` (`src/main.jsx`), which provides Escape handling and focus containment. Reuse it instead of building new overlays.

## Verify

Run `npm run build`, then view the change at about 390 px and 1280 px wide. Tab through the changed area to confirm focus order and visible focus.
