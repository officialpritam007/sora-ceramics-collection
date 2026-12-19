# Sora Ceramics — Winter Collection

A shop / product page for **Sora Ceramics**, a small-batch stoneware studio in Indiranagar, Bengaluru. The page presents the studio's winter firing ("Batch № 14"): eight handmade pieces with honest stock notes, a working basket, and the story of the kiln behind them.

> **Original concept note:** Sora Ceramics is an original brand concept created for this project — the studio name, products, copy, prices and illustrations were written and drawn from scratch for this page. Product visuals are hand-coded inline SVG vessel illustrations (no stock photos, no external images). The layout takes general inspiration from current bento-grid web design trends, but the design, content and code are entirely original.

## Who it's for

- The studio, to sell a limited seasonal collection directly without a heavyweight e-commerce platform.
- Customers who want to browse the firing, check dimensions/glazes/stock, and order in a few taps on mobile or desktop.

## Stack

- **Vite + TypeScript (vanilla)** — no UI framework, no runtime dependencies
- Semantic HTML5, modern CSS (custom properties as design tokens, CSS grid bento layout)
- Inline SVG illustrations generated from product data
- Native `<dialog>` for the product quick view

## Features

- **Asymmetric bento hero** — story tile, featured piece of the firing, kiln statistics, glaze palette, and a note from the founder, in varied tile sizes
- **Collection grid** of 8 products (mugs, bowls, vases, plates) rendered from typed data in `src/data.ts`, with glaze, dimensions, INR price, SKU and stock notes ("Only 3 left")
- **Filter by category** and **sort** by price or name, with a live result count
- **Product quick view** — accessible modal dialog with full details, specs and add-to-basket
- **Working cart drawer** — quantity +/− (capped at real stock), remove, subtotal, flat ₹149 shipping, **free-shipping progress bar over ₹2,500**, and a checkout button that moves to an order-placed confirmation state
- **Care, shipping & returns** section and a **newsletter ("kiln letter") form** with inline validation
- **Accessibility** — skip link, labelled controls, `aria-pressed` filter chips, `aria-live` cart announcements, focus-visible styles, dialog focus handling, Escape/backdrop to close, `prefers-reduced-motion` support, strong contrast
- **Responsive** — bento and product grids reflow from desktop to mobile, with a collapsible mobile menu
- **SEO** — title, description, Open Graph meta and theme colour in `index.html`

## Project structure

```
index.html        Page markup, SEO/OG meta
src/data.ts       Typed product catalogue, pricing helpers
src/main.ts       Rendering, filters, cart, quick view, form logic
src/style.css     Design tokens and all styling
```

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # type-check + production build into dist/
npm run preview  # preview the production build
```

Requires Node.js 18+.
- **Motion** — scroll-reveal sections, staggered product cards, gentle pointer tilt, floating featured piece, sheen buttons, animated cart drawer/quick view; all disabled under `prefers-reduced-motion`.
