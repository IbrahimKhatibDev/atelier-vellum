# Atelier Vellum — Luxury Handmade Botanical Stationery Storefront

**Live Site:** https://atelier-vellum-ten.vercel.app

A scroll-animated Next.js App Router ecommerce storefront for **Atelier Vellum**, built around an Apple-style **24fps HTML5 `<canvas>` unboxing sequence** (96 WebP frames extracted from a Google Flow / Omni 1.2 Flash studio clip) paired with an editorial luxury stationery catalog and accessible slide-over shopping bag.

---

## Table of Contents

- [Overview & Experience](#overview--experience)
- [Tech Stack](#tech-stack)
- [Design System](#design-system)
- [Project Structure](#project-structure)
- [How the Scroll-Scrubbed Canvas Engine Works](#how-the-scroll-scrubbed-canvas-engine-works)
- [Getting Started](#getting-started)
- [Re-Extracting or Replacing the Scroll Video](#re-extracting-or-replacing-the-scroll-video)
- [Customizing Products, Beats & Copy](#customizing-products-beats--copy)
- [Connecting Real Checkout & Persistence](#connecting-real-checkout--persistence)
- [Testing & Verification](#testing--verification)
- [Deployment](#deployment)

---

## Overview & Experience

As visitors scroll down the `400vh` hero section, a single wax-sealed dusty-mauve envelope on cream woven linen smoothly unpacks into the complete 12-piece botanical stationery suite across four synchronized editorial beats:

| Scroll Window | Visual State on Canvas | Editorial Beat / UI |
|---|---|---|
| `0% – 24%` | Single sealed mauve envelope, brass letter opener, blush silk ribbon & 3 petals centered on open linen | Beat 1 — Hero headline (*"Unseal Something Worth Keeping"*) & smooth-scroll `"Scroll to Unseal"` cue |
| `26% – 54%` | Envelopes fan out and 300gsm deckle-edge cotton cards slide into view | Beat 2 — `"01 / Handmade Paper · 300gsm Deckle-Edge Cotton"` frosted callout |
| `56% – 82%` | Brass wax seal stamp settles and pressed yellow/mauve botanicals bloom across center | Beat 3 — `"02 / Tactile Hardware · Solid Brass Seal & Pressed Botanicals"` frosted callout |
| `84% – 100%` | Full 12-piece flat-lay suite settled cleanly | Beat 4 — Floating frosted-linen quick-buy dock (*"The Pressed Botanical Suite · $68"* + `"Add to Bag"`) |

Below the hero, the page flows seamlessly into:
1. **What's Inside the Suite (`#craft`)** — 4-piece material craftsmanship breakdown with editorial serif numerals (`01`–`04`), material specs, and a complete-suite quick-add CTA.
2. **Shop the Collection (`#collection`)** — 4 curated Atelier Vellum products wired directly to the live shopping bag.
3. **Accessible Slide-Over Cart Drawer** — Free-shipping progress indicator ($75 threshold), quantity steppers (`−` / `+`), item removal, clear bag, live subtotal, full keyboard focus trapping (`Tab` / `Shift+Tab`), `Escape` and backdrop dismissal, scroll locking, and a demo checkout summary state.

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, Server Component manifest reading)
- **UI & Styling:** React 19, TypeScript 5, Tailwind CSS v4 (`@tailwindcss/postcss`, `@theme inline`)
- **Typography:** `Cormorant Garamond` (editorial serif) & `Inter` (clean sans) loaded via `next/font/google`
- **Animation Engine:** Pure React hooks + HTML5 `<canvas>` + `requestAnimationFrame` lerp interpolation (zero third-party scroll or animation libraries)
- **Testing:** Vitest 3 (`vitest run`)
- **Asset Pipeline (macOS):** Native Swift `AVFoundation` + `CoreGraphics` + Homebrew `cwebp` (`scripts/extract_frames.swift`)

---

## Design System

### Color Palette

| Token | Hex | Usage |
|---|---|---|
| Cream Linen | `#f5f2eb` | Primary page canvas & header tint |
| Soft Alabaster | `#fbf9f5` | Product cards, frosted overlays, drawer surface |
| Deep Espresso Ink | `#2c2420` | Primary typography, buttons, hairlines (`#2c2420/10`) |
| Warm Stone | `#6b5e57` | Secondary editorial copy & captions |
| Dusty Mauve | `#9c7a82` | Badges, progress bar accent, text selection tint |
| Antique Brass | `#8b7246` | Eyebrows, material specs, micro-labels |

### Typography (`src/app/layout.tsx` & `src/app/globals.css`)

Google Fonts CSS variables (`--font-cormorant`, `--font-inter`) are bound in Tailwind v4's `@theme inline` block so `font-serif` resolves to `Cormorant Garamond, Georgia, serif` and `font-sans` resolves to `Inter, system-ui, sans-serif`.

---

## Project Structure

```text
atelier-vellum/
├── docs/
│   └── superpowers/
│       ├── specs/           # Approved architectural & visual design spec
│       └── plans/           # Task-by-task implementation plan
├── public/
│   ├── frames/
│   │   ├── frame_0001.webp  # 96 sequential 1600×900 WebP frames (24fps)
│   │   ├── ...
│   │   ├── frame_0096.webp
│   │   └── manifest.json    # { frameCount, width, height, fps, pattern }
│   └── images/
│       ├── start-frame.jpg  # Minimalist wax-sealed envelope still
│       └── end-frame.jpg    # Full pressed botanical suite flat-lay still
├── scripts/
│   └── extract_frames.swift # macOS AVFoundation + cwebp 24fps frame extractor
├── src/
│   ├── app/
│   │   ├── globals.css      # Tailwind v4 @theme inline, base linen styles, reduced-motion
│   │   ├── layout.tsx       # Cormorant Garamond + Inter font setup & metadata
│   │   └── page.tsx         # Server Component reading public/frames/manifest.json
│   ├── components/
│   │   ├── CartDrawer.tsx   # Focus-trapped modal bag drawer + free-shipping meter
│   │   ├── CollectionGrid.tsx # 4-SKU luxury ecommerce product grid (#collection)
│   │   ├── Footer.tsx       # Editorial brand footer
│   │   ├── Navbar.tsx       # Fixed translucent header + live Bag (N) trigger
│   │   ├── ScrollUnboxingHero.tsx # 400vh sticky DPR <canvas> hero + 4 beats
│   │   ├── StorefrontShell.tsx    # Client shell wiring CartProvider + page sections
│   │   └── SuiteContents.tsx      # 4-piece craftsmanship strip (#craft)
│   ├── context/
│   │   └── CartContext.tsx  # React CartProvider + useCart() hook
│   └── lib/
│       ├── cart.ts          # Pure cartReducer, getCartCount, getCartSubtotal
│       ├── catalog.ts       # HERO_SUITE_PRODUCT, COLLECTION_PRODUCTS, SUITE_PIECES
│       ├── scrollMath.ts    # Pure scroll clamping, cover-fit math, fallback & beat opacity
│       └── __tests__/
│           ├── cart.test.ts       # Cart reducer & selector unit tests
│           └── scrollMath.test.ts # Scroll geometry, aspect ratio & beat boundary tests
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
└── vitest.config.ts
```

---

## How the Scroll-Scrubbed Canvas Engine Works

Scrubbing an `<video>` element's `currentTime` directly on scroll causes decode jitter and keyframe snapping in browsers. Instead, `ScrollUnboxingHero.tsx` pre-decodes sequential WebP frames onto a full-bleed `<canvas>`:

1. **Server-Side Manifest Discovery (`src/app/page.tsx`):** Reads `public/frames/manifest.json` on the server (`frameCount: 96`, safe fallback to `96`) and passes `frameCount` into `StorefrontShell`.
2. **Instant First Paint + Batched Preloading:**
   - Immediately fetches `frame_0001.webp` (or `frame_0096.webp` if `prefers-reduced-motion: reduce`) and draws it on load.
   - Streams remaining frames in the background with a 6-worker concurrency queue (`PRELOAD_CONCURRENCY = 6`) and displays a hairline bottom loading bar until complete.
3. **Never-Blank Neighbor Fallback (`resolveDrawableFrameIndex`):** If a visitor scrolls rapidly ahead of the preloader, the engine resolves the nearest already-loaded frame (preferring the earlier frame on ties) rather than flashing empty linen.
4. **Silky Inertia Without Layout Thrash:**
   - Scroll events only update `targetProgressRef`.
   - An on-demand `requestAnimationFrame` loop smoothly eases `currentProgress += (targetProgress - currentProgress) * 0.14` and halts automatically once within `SNAP_EPSILON` (`0.0005`), saving CPU/battery when idle.
   - Redraws skip `ctx.drawImage()` whenever neither the resolved frame index nor canvas dimensions changed.
5. **High-DPI & Edge-Safe `object-cover` (`computeCoverRect`):**
   - Scales the backing `<canvas>` buffer by `Math.min(window.devicePixelRatio || 1, 2)` via `ResizeObserver`.
   - Pins the limiting axis and clamps the secondary axis so portrait phones (`390×844`) and ultrawide monitors (`2560×1080`) stay completely edge-to-edge with zero sub-pixel gaps or aspect distortion.
6. **Reconciliation-Safe Overlays & Reduced Motion:**
   - Beat opacities (`computeBeatOpacity`) update DOM nodes imperatively via refs so React state updates never clobber mid-frame transitions.
   - Off-screen interactive buttons automatically toggle `pointer-events`, `tabIndex`, and `aria-hidden` at the `0.15` opacity threshold.
   - When `prefers-reduced-motion: reduce` is enabled (including live OS toggles), the canvas skips preloading 96 frames and displays the settled final flat-lay frame statically.

---

## Getting Started

### Prerequisites

- **Node.js** `20+` (developed on Node `24.x`)
- **npm** `10+`
- *(Only needed to re-extract frames from a new video)* **macOS** with Xcode Command Line Tools (`swift`) and Homebrew `webp` (`brew install webp` for `/opt/homebrew/bin/cwebp`)

### Installation & Local Development

```bash
# Install dependencies
npm install

# Start the development server (default http://localhost:3000)
npm run dev

# Or run on a specific port
npm run dev -- --port 3099
```

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Builds the optimized production bundle (fetches Google Fonts via `next/font/google`) |
| `npm run start` | Serves the production build |
| `npm test` | Runs the Vitest unit test suite (`vitest run`) |
| `npx tsc --noEmit` | Runs strict TypeScript type-checking |

---

## Re-Extracting or Replacing the Scroll Video

If you generate a new Google Flow / Veo / Omni video clip and want to swap the hero animation, run the included macOS Swift extractor:

```bash
swift scripts/extract_frames.swift <input-video.mp4> public/frames 24 1600
```

**Arguments:**
1. `<input-video.mp4>` — Path to your source 16:9 video clip.
2. `public/frames` — Output directory for `frame_0001.webp` … `frame_NNNN.webp` and `manifest.json`.
3. `24` — Target extraction FPS (`15`–`24` recommended).
4. `1600` — Target frame width in pixels (maintains aspect ratio).

> **Tip on payload size:** Textured linen backgrounds carry high-frequency grain, so 96 frames at `1600×900` (`q=82`) total ~22 MB on disk. If you want a lighter mobile download footprint (~6–10 MB), re-run the extractor at `1280` width (`swift scripts/extract_frames.swift clip.mp4 public/frames 20 1280`) and/or lower `-q 82` to `-q 72` in `scripts/extract_frames.swift`. Remove any stale higher-numbered `frame_NNNN.webp` files first if the new clip is shorter.

---

## Customizing Products, Beats & Copy

- **Catalog & Pricing:** Edit `HERO_SUITE_PRODUCT`, `COLLECTION_PRODUCTS`, and `SUITE_PIECES` in `src/lib/catalog.ts`. Current placeholder SKUs:
  - *The Pressed Botanical Suite* (`pressed-botanical-suite`) — **$68**
  - *Heirloom Brass Wax Seal Kit* (`heirloom-brass-wax-seal-kit`) — **$36**
  - *300gsm Deckle Cotton Letter Set* (`deckle-cotton-letter-set`) — **$28**
  - *Hand-Dyed Frayed Silk Ribbon Trio* (`frayed-silk-ribbon-trio`) — **$22**
- **Scroll Beat Timing:** Adjust `BEAT_INTRO`, `BEAT_PAPER`, `BEAT_HARDWARE`, and `BEAT_DOCK` (`start`, `end`, `fade`) at the top of `src/components/ScrollUnboxingHero.tsx`.
- **Complimentary Shipping Threshold:** Update `FREE_SHIPPING_THRESHOLD` (currently `$75`) in `src/components/CartDrawer.tsx`.

---

## Connecting Real Checkout & Persistence

The storefront currently runs with in-memory React cart state (`src/context/CartContext.tsx`) and a demo checkout notice in `CartDrawer.tsx`. To make it production-transactional:

1. **Cart Persistence:** Hydrate and sync `CartProvider` state with `localStorage` (or cookies) inside `src/context/CartContext.tsx`.
2. **Checkout Integration:** Replace `handleCheckout` in `src/components/CartDrawer.tsx` with either:
   - **Stripe Checkout:** `POST` `items` to a Next.js Route Handler (`src/app/api/checkout/route.ts`) that creates a Stripe Checkout Session and redirects to `session.url`.
   - **Shopify Storefront API:** Map each `Product.id` to a Shopify `MerchandiseId` and call the `cartCreate` GraphQL mutation to redirect to `checkoutUrl`.
3. **Currency Formatting:** If introducing fractional prices (cents), format totals using `Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })` across `CartDrawer.tsx` and `CollectionGrid.tsx`.

---

## Testing & Verification

Pure domain logic is covered by 21 Vitest unit tests (`npm test`):

- **`src/lib/__tests__/scrollMath.test.ts` (16 tests):** Zero/negative scroll travel guards, clamping, frame index mapping, nearest-loaded fallback with tie-breaking, `390×844` portrait & `2560×1080` ultrawide `object-cover` coverage guarantees, and beat fade boundaries.
- **`src/lib/__tests__/cart.test.ts` (5 tests):** Adding new items, merging duplicate SKUs, decrementing to zero removal, explicit removal/clear, and count/subtotal selectors.

---

## Deployment

This project deploys out of the box to **Vercel** (recommended for Next.js):

1. Import the GitHub repository (`IbrahimKhatibDev/atelier-vellum`) in Vercel.
2. Leave the default Next.js build settings (`npm run build`, output `.next`).
3. Deploy—`public/frames/*.webp` assets are served statically through the CDN edge cache.
