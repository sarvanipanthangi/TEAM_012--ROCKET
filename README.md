# NEXORA

A front-end demonstration storefront for a premium electronics brand.

**Nothing here is a real shop.** No payments are taken, nothing ships, and all prices, specifications,
policies, reviews and contact details are samples.

## Run it

**No install:** open `preview/nexora.html` in a browser.

**From source:** Requires Node.js 18 or newer.

```bash
npm install
npm run dev            # http://localhost:5173  (rebuilds on reload)
npm run build          # static site in dist/
npm run build:single   # one self-contained file: dist-single/nexora.html
npm test               # pricing, promo code and PC compatibility checks
```

`dist/` can be hosted on any static host. Routing is hash-based, so no server rewrites are needed.

## Stack, and where it differs from the brief

Built with **React 19, plain CSS and esbuild**. Package installation was unavailable while building, so:

| Brief suggested | Used instead | Where |
|---|---|---|
| Vite | esbuild build and dev server (no hot module reload) | `scripts/build.mjs` |
| React Router | small hash router | `src/lib/router.jsx` |
| GSAP + ScrollTrigger | shared scroll/rAF hooks, CSS sticky pinning | `src/lib/hooks.js` |
| Lenis | native scrolling | |
| Lucide | hand-drawn line icons | `src/components/Icon.jsx` |
| Tailwind | custom CSS | `src/styles/` |
| Three.js | CSS 3D transforms for the hero orbit | `src/sections/Hero.jsx` |
| Product photography | six department photos (Wikimedia Commons, credit required); renders for individual products | `src/data/photos.js`, `render/` |

## Structure

```
index.html
scripts/        build.mjs, test-logic.mjs
render/         source of the product renders (optional; needs g++ and Pillow)
src/
  main.jsx  App.jsx           entry and routing table
  config.js                   offer code and expiry, shipping, placeholder contacts
  data/                       products.js (catalogue), pcParts.js, images.js
  store/store.jsx             cart, favourites, orders, localStorage
  lib/                        router, hooks, pricing, search, newsletter
  components/                 navbar, footer, cursor, cards, overlays, icons
  sections/                   home page sections, one file each
  pages/                      shop, product, PC builder, checkout, account, help...
  styles/                     base.css, home.css, pages.css
  assets/                     products/*.webp, fonts/*.woff
```

## Common edits

- **Products, prices, stock, badges:** `src/data/products.js`. `stock: 0` marks an item sold out.
- **The Edit tabs:** the `TABS` list in `src/sections/Edit.jsx`.
- **Offer code, percentage, expiry:** `src/config.js`. The countdown targets a fixed date.
- **Real photography:** add files to `src/assets/products/`, register them in `src/data/images.js`.
  Use images you are licensed to use. Transparent backgrounds suit the layout best.

## Demonstration versus real

| Feature | Now | Needed for production |
|---|---|---|
| Cart, favourites | browser localStorage | server-side cart and accounts |
| Promo code | checked in the browser; one use per browser | server validation |
| Countdown | visitor's clock | server time |
| Checkout | form validation only; details discarded | payment gateway, order system, tax, invoicing |
| Account | local name and email, no sign-in | authentication |
| Order tracking | finds local demo orders | carrier integration |
| Newsletter | validates only (`src/lib/newsletter.js`) | email service with consent records |
| Stock, prices | static dataset | inventory system |
| PC compatibility | socket, RAM type, case fit, GPU, power | verified component database |

Before any public launch: confirm brand and reseller permissions (the partner list is illustrative),
replace the sample reviews with real consented ones, remove the demo "verified purchase" badge,
verify every specification and price, and have the legal pages written properly.

## Accessibility and motion

Keyboard operable (arrow keys rotate the hero orbit; the Shop menu opens with Enter or the arrow keys), focus-trapped dialogs, skip link, alt text.
With `prefers-reduced-motion` the custom cursor, auto-rotation, marquees and scroll pinning are off.
The custom cursor is also off on touch devices.

## Fonts

Inter, Anton and Crimson Text (italic), all under the SIL Open Font License (see `src/assets/fonts/OFL.txt` for the licence text).
