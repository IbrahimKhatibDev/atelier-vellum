# Sun and Moon Scroll-Animated Storefront Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Sun and Moon Next.js App Router luxury stationery ecommerce storefront featuring a silky 24fps WebP `<canvas>` scroll-unboxing hero extracted from the user's Google Flow clip and a working shopping bag.

**Architecture:** Extract the uploaded 1080p MP4 into ~96 `1600px` WebP frames (`public/frames/`) using a native macOS Swift `AVFoundation` script + `cwebp`. Keep scroll math, `object-cover` canvas geometry, and cart state in pure, unit-tested TypeScript modules (`src/lib/`), then compose the sticky `<canvas>` hero and luxury ecommerce sections on top of React state and Tailwind CSS.

**Tech Stack:** Next.js (App Router), React 19, TypeScript, Tailwind CSS v4, Vitest, macOS Swift `AVFoundation`, Homebrew `cwebp`.

**Spec:** `/Users/ggbrhim/.gemini/antigravity/scratch/sun-and-moon/docs/superpowers/specs/2026-12-11-sun-and-moon-storefront-design.md`

## Global Constraints
- Project root: `/Users/ggbrhim/.gemini/antigravity/scratch/sun-and-moon`
- Palette: `#f5f2eb` (linen), `#fbf9f5` (alabaster), `#2c2420` (espresso ink), `#6b5e57` (warm stone), `#9c7a82` (dusty mauve), `#8b7246` (antique brass)
- Typography: `Cormorant Garamond` + `Inter` via `next/font/google`
- Zero heavy scroll/animation libraries (pure React hooks + Canvas + `requestAnimationFrame` + Tailwind CSS)
- Source video: `/Users/ggbrhim/.gemini/antigravity/brain/b73175ef-50cd-4135-9adf-23e7b1e84413/.user_uploaded/media_1797038141540_bbc84270.mp4`
- Frame assets: `public/frames/frame_0001.webp` … `frame_NNNN.webp` (1600px wide, WebP q=82) + `public/frames/manifest.json`
- Respect `prefers-reduced-motion: reduce` by rendering the final settled frame statically

## Review Focus
1. **Zero or negative scroll travel (`sectionHeight <= viewportHeight`):** `computeScrollProgress` must return `0` without returning `NaN` or `Infinity`.
2. **Portrait / ultrawide viewport aspect ratios:** `computeCoverRect` must scale and center the 16:9 frame so no linen gap or distortion ever appears on tall mobile screens or ultrawide monitors.
3. **Rapid scrolling / out-of-order frame loads:** `resolveDrawableFrameIndex` must fall back to the nearest already-loaded frame instead of flashing a blank canvas while later frames are still streaming in.
4. **Cart edge cases (decrementing quantity to 0, duplicate adds, invalid quantity):** `cartReducer` must merge duplicates, remove items when quantity reaches `<= 0`, and never produce negative subtotals or item counts.
5. **Beat visibility boundaries:** `computeBeatOpacity` must smoothly fade in/out within each beat's `[start, end]` range and return `0` outside it so adjacent scroll overlays never collide or linger.

---

### Task 1: Project Scaffold & Video Frame Extraction

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `.gitignore`
- Create: `scripts/extract_frames.swift`
- Create: `public/frames/frame_0001.webp` … `public/frames/frame_NNNN.webp`, `public/frames/manifest.json`
- Create: `public/images/start-frame.jpg`, `public/images/end-frame.jpg`

**Interfaces:**
- Produces: `public/frames/manifest.json` with schema `{ frameCount: number; width: number; height: number; fps: number; pattern: string }`
- Produces: `npm test`, `npm run dev`, `npm run build` scripts

- [ ] **Step 1: Initialize Next.js + Tailwind + Vitest project in `/Users/ggbrhim/.gemini/antigravity/scratch/sun-and-moon`**

Create `package.json` with `next`, `react`, `react-dom`, `tailwindcss`, `@tailwindcss/postcss`, `typescript`, `@types/react`, `@types/node`, `vitest`, and scripts (`dev`, `build`, `start`, `test`). Create `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `.gitignore`. Initialize a git repo and run `npm install`.

- [ ] **Step 2: Write `scripts/extract_frames.swift`**

Use macOS `AVFoundation` (`AVURLAsset` + `AVAssetImageGenerator` with zero tolerances) to sample the source video at `24 fps`, resize each frame to `1600px` width maintaining aspect ratio via `CoreGraphics`, save temporary PNGs, invoke `/opt/homebrew/bin/cwebp -q 82` to write `public/frames/frame_0001.webp` … `frame_NNNN.webp`, remove temporary PNGs, and write `public/frames/manifest.json`.

- [ ] **Step 3: Run frame extraction and copy hero reference stills**

Run:
```bash
swift scripts/extract_frames.swift /Users/ggbrhim/.gemini/antigravity/brain/b73175ef-50cd-4135-9adf-23e7b1e84413/.user_uploaded/media_1797038141540_bbc84270.mp4 public/frames 24 1600
```
Copy `stationery_start_frame.jpg` and `stationery_end_frame.jpg` from the conversation artifact folder into `public/images/` for product cards.

- [ ] **Step 4: Verify extracted frames & manifest**

Verify `public/frames/manifest.json` exists, `frameCount >= 70`, `frame_0001.webp` and the last frame exist, and total directory size is reasonable (~2–8 MB).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "chore: scaffold Next.js storefront and extract WebP scroll frames"
```

---

### Task 2: Scroll Math, Catalog Data & Cart Domain Logic (TDD)

**Files:**
- Create: `src/lib/scrollMath.ts`
- Create: `src/lib/catalog.ts`
- Create: `src/lib/cart.ts`
- Test: `src/lib/__tests__/scrollMath.test.ts`
- Test: `src/lib/__tests__/cart.test.ts`

**Interfaces:**
- Produces in `src/lib/scrollMath.ts`:
  - `computeScrollProgress(scrollTopInSection: number, sectionHeight: number, viewportHeight: number): number`
  - `progressToFrameIndex(progress: number, frameCount: number): number`
  - `resolveDrawableFrameIndex(targetIndex: number, loadedMask: ReadonlyArray<boolean>): number`
  - `computeCoverRect(canvasWidth: number, canvasHeight: number, imageWidth: number, imageHeight: number): { dx: number; dy: number; dWidth: number; dHeight: number }`
  - `computeBeatOpacity(progress: number, start: number, end: number, fadeWidth?: number): number`
- Produces in `src/lib/catalog.ts`:
  - `Product` type (`id`, `name`, `subtitle`, `price`, `badge?`, `description`, `details`, `image`)
  - `SuitePiece` type (`number`, `title`, `spec`, `description`)
  - `HERO_SUITE_PRODUCT: Product`, `COLLECTION_PRODUCTS: Product[]`, `SUITE_PIECES: SuitePiece[]`
- Produces in `src/lib/cart.ts`:
  - `CartItem`, `CartAction`, `cartReducer(state: CartItem[], action: CartAction): CartItem[]`, `getCartCount(items: CartItem[]): number`, `getCartSubtotal(items: CartItem[]): number`

- [ ] **Step 1: Write failing Vitest tests in `src/lib/__tests__/scrollMath.test.ts` and `src/lib/__tests__/cart.test.ts`**

Pin all 5 Review Focus cases:
- `computeScrollProgress`: returns `0` when `sectionHeight <= viewportHeight`; clamps negative values to `0` and values above `maxScroll` to `1`; returns `0.5` at midpoint.
- `progressToFrameIndex`: maps `0` → `0`, `1` → `frameCount - 1`, handles `frameCount <= 1`.
- `resolveDrawableFrameIndex`: returns `targetIndex` if loaded, otherwise nearest loaded neighbor (preferring earlier frame on ties), or `-1` if none loaded.
- `computeCoverRect`: covers `390×844` portrait and `2560×1080` ultrawide viewports with a `1600×900` frame with zero exposed canvas edge (`dx <= 0`, `dy <= 0`, `dx + dWidth >= canvasWidth`, `dy + dHeight >= canvasHeight`) and preserved 16:9 aspect ratio.
- `computeBeatOpacity`: returns `0` outside `[start, end]`, `1` in middle plateau, smooth ramp within `fadeWidth`.
- `cartReducer`: adds new item with quantity `1`, merges duplicate `ADD` calls by incrementing quantity, decrements and removes at `0`, supports `REMOVE` and `CLEAR`, computes exact `getCartCount` and `getCartSubtotal`.

- [ ] **Step 2: Run Vitest to confirm tests fail**

Run: `npm test`
Expected: FAIL (modules not found).

- [ ] **Step 3: Implement `src/lib/scrollMath.ts`, `src/lib/catalog.ts`, and `src/lib/cart.ts`**

Keep every function pure, concise, and strongly typed. Populate `src/lib/catalog.ts` with Sun and Moon's flagship **The Pressed Botanical Suite (\$68)** plus 3 curated pieces (**Heirloom Brass Wax Seal Kit · \$36**, **300gsm Deckle Cotton Letter Set · \$28**, **Hand-Dyed Frayed Silk Ribbon Trio · \$22**).

- [ ] **Step 4: Run Vitest to verify all unit tests pass**

Run: `npm test`
Expected: PASS (all assertions green).

- [ ] **Step 5: Commit**

```bash
git add src/lib && git commit -m "feat: add scroll math, catalog data, and cart state logic with tests"
```

---

### Task 3: Sticky Scroll-Scrubbed Unboxing Hero (`ScrollUnboxingHero.tsx`)

**Files:**
- Create: `src/components/ScrollUnboxingHero.tsx`

**Interfaces:**
- Consumes: `computeScrollProgress`, `progressToFrameIndex`, `resolveDrawableFrameIndex`, `computeCoverRect`, `computeBeatOpacity` from `src/lib/scrollMath.ts`; `HERO_SUITE_PRODUCT` from `src/lib/catalog.ts`; `useCart` from `src/context/CartContext.tsx` (or `onAddSuite: () => void` prop so it stays decoupled and clean)
- Produces: `ScrollUnboxingHero({ frameCount, onAddSuite }: { frameCount: number; onAddSuite: () => void })`

- [ ] **Step 1: Implement `src/components/ScrollUnboxingHero.tsx`**

Implement a `"use client"` component with:
- `400vh` outer section (`id="suites"`) wrapping a `sticky top-0 h-[100svh] w-full overflow-hidden bg-[#f5f2eb]`.
- High-DPI `<canvas>` sized to `clientWidth * devicePixelRatio` × `clientHeight * devicePixelRatio` on mount and `ResizeObserver`.
- Immediate load of `frame_0001.webp` (and last frame if `prefers-reduced-motion: reduce`), followed by progressive batched preload of remaining frames with a subtle hairline bottom loading bar until ready.
- Smooth `requestAnimationFrame` lerp (`currentProgress += (targetProgress - currentProgress) * 0.14`) mapping scroll position → `resolveDrawableFrameIndex` → `computeCoverRect` → `ctx.drawImage`.
- 4 editorial overlay beats driven by `computeBeatOpacity`:
  1. `0.00–0.24`: Top linen header *"Sun & Moon · Autumn Press"* + *"Unseal Something Worth Keeping"* + bottom scroll prompt.
  2. `0.26–0.54`: Soft frosted-linen callout card (*"01 / Handmade Paper — 300gsm Deckle-Edge Cotton"*).
  3. `0.56–0.82`: Soft frosted-linen callout card (*"02 / Tactile Hardware — Solid Brass Seal & Pressed Botanicals"*).
  4. `0.84–1.00`: Compact bottom dock (*"The Pressed Botanical Suite · \$68"* + `"Add to Bag"` button calling `onAddSuite`).

- [ ] **Step 2: Verify TypeScript compilation**

Run: `npx tsc --noEmit`
Expected: zero errors in `ScrollUnboxingHero.tsx` (once Task 4 completes if cross-referencing, or immediately since it accepts `onAddSuite` prop cleanly).

- [ ] **Step 3: Commit**

```bash
git add src/components/ScrollUnboxingHero.tsx && git commit -m "feat: build sticky canvas scroll unboxing hero"
```

---

### Task 4: Storefront UI, Cart Drawer & App Assembly

**Files:**
- Create: `src/context/CartContext.tsx`
- Create: `src/components/Navbar.tsx`
- Create: `src/components/SuiteContents.tsx`
- Create: `src/components/CollectionGrid.tsx`
- Create: `src/components/CartDrawer.tsx`
- Create: `src/components/Footer.tsx`
- Create: `src/components/StorefrontShell.tsx`
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`
- Create: `src/app/page.tsx`

**Interfaces:**
- Consumes: `cartReducer`, `getCartCount`, `getCartSubtotal` (`src/lib/cart.ts`); `HERO_SUITE_PRODUCT`, `COLLECTION_PRODUCTS`, `SUITE_PIECES` (`src/lib/catalog.ts`); `ScrollUnboxingHero` (`src/components/ScrollUnboxingHero.tsx`); `public/frames/manifest.json` (read server-side in `src/app/page.tsx`)
- Produces: Complete Sun and Moon storefront at `/`

- [ ] **Step 1: Implement `src/context/CartContext.tsx` and `src/components/CartDrawer.tsx`**

Provide `CartProvider` + `useCart()` (`items`, `count`, `subtotal`, `isOpen`, `openCart`, `closeCart`, `addItem`, `increment`, `decrement`, `remove`, `clear`). Build a refined cream-linen slide-over drawer with backdrop blur, Escape-key close, quantity steppers, free-shipping progress note, subtotal, and clear demo-checkout feedback state.

- [ ] **Step 2: Implement `Navbar.tsx`, `SuiteContents.tsx`, `CollectionGrid.tsx`, and `Footer.tsx`**

Match the serene tactile luxury aesthetic (`#f5f2eb` linen ground, `#fbf9f5` cards, subtle `#2c2420/10` hairline borders, dusty mauve & antique brass accents, generous whitespace, editorial serif headings, smooth hover states). Wire every `"Add to Bag"` button to `addItem` + `openCart`.

- [ ] **Step 3: Implement `StorefrontShell.tsx`, `src/app/layout.tsx`, `src/app/globals.css`, and `src/app/page.tsx`**

Configure `Cormorant_Garamond` and `Inter` via `next/font/google` in `layout.tsx` with CSS variables (`--font-serif`, `--font-sans`). Read `public/frames/manifest.json` in Server Component `page.tsx` and pass `frameCount` to `StorefrontShell`.

- [ ] **Step 4: Run tests and production build**

Run: `npm test && npm run build`
Expected: All Vitest tests pass and `next build` exits `0` with zero TypeScript or bundle errors.

- [ ] **Step 5: Commit**

```bash
git add src public/images && git commit -m "feat: assemble Sun and Moon storefront UI and interactive cart"
```

---

### Task 5: Live Browser Verification & Visual QA

**Files:**
- None (verification & polish of any visual issue found)

- [ ] **Step 1: Start local Next.js dev server**

Run `npm run dev -- --port 3099` as a background daemon and wait until ready.

- [ ] **Step 2: Visually inspect and scroll-test in the built-in browser**

Delegate to the `browser` subagent to open `http://localhost:3099`, inspect initial render (0% scroll), scroll through ~35%, ~68%, and ~95% of the hero canvas to verify the envelope → full suite scrubbing and synced callouts, scroll to the collection grid, click `"Add to Bag"`, verify the slide-over Cart Drawer opens with item & subtotal, and confirm zero console or 404 errors.

- [ ] **Step 3: Fix any visual or runtime issue found, re-run `npm test && npm run build`, and commit if modified**
