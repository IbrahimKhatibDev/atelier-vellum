# Sun and Moon — Scroll-Animated Ecommerce Storefront Design

**Brand:** Sun and Moon (luxury handmade botanical stationery)
**Location:** `/Users/ggbrhim/.gemini/antigravity/scratch/sun-and-moon`
**Stack:** Next.js (App Router), React, TypeScript, Tailwind CSS, Vitest

## Intent & Goals
Showcase Sun and Moon's flagship **The Pressed Botanical Suite** with an interactive Apple-style scroll-scrubbed unboxing hero powered by the user's 4-second 1080p Google Flow video (`media_1797038141540_bbc84270.mp4`), flowing smoothly into a cohesive ecommerce experience with a live slide-over shopping bag.

## Visual Direction & Constraints
- **Palette:** Warm cream linen `#f5f2eb`, soft alabaster `#fbf9f5`, deep espresso ink `#2c2420`, muted warm stone `#6b5e57`, dusty mauve `#9c7a82`, antique brass `#8b7246`.
- **Typography:** Editorial serif `Cormorant Garamond` (headings, wordmark) paired with `Inter` (UI, body, pricing) via `next/font/google`.
- **Source Video:** `/Users/ggbrhim/.gemini/antigravity/brain/b73175ef-50cd-4135-9adf-23e7b1e84413/.user_uploaded/media_1797038141540_bbc84270.mp4` (~4s, 1080p, 16:9).
- **Frame Pipeline:** Extract at 24fps (~96 frames) via macOS Swift `AVFoundation` + Homebrew `cwebp` (`1600px` wide WebP, quality ~82) into `public/frames/frame_0001.webp` … `frame_NNNN.webp` plus `public/frames/manifest.json` (`{ frameCount, width, height, fps }`).
- **Animation Engine:** Native HTML5 `<canvas>` + React hooks + `requestAnimationFrame` lerp interpolation (zero heavy scroll/animation third-party libraries).

## Approaches Considered
1. **Standalone HTML/CSS/JS** — Fastest portability, but harder to scale into a real ecommerce storefront.
2. **Next.js / React + Tailwind *(Selected)*** — Clean component architecture, `next/font`, ready for future Shopify Storefront API / Stripe integration.
3. **Shopify Liquid Section** — Locked to Shopify themes; premature before storefront stack is live.

## Page Architecture
1. **Sticky Translucent Header (`Navbar`):** `Sun & Moon` serif wordmark, anchor links (`Suites`, `Craft`, `Collection`), and live `Bag (N)` trigger.
2. **400vh Sticky Scroll Unboxing Hero (`ScrollUnboxingHero`):**
   - Full-bleed DPR-scaled `<canvas>` using `object-cover` draw math.
   - Frame 1 paints immediately; remaining frames stream in background; `prefers-reduced-motion` renders the final settled suite frame statically.
   - **4 Synced Scroll Beats:**
     - `0%–22%`: Hero headline (*"Unseal Something Worth Keeping"*) & scroll cue positioned cleanly in open linen.
     - `25%–52%`: *"300gsm Handmade Cotton Paper"* callout as cards & envelopes fan out.
     - `55%–82%`: *"Heirloom Brass & Pressed Florals"* callout as stamp, opener, ribbon & botanicals bloom.
     - `85%–100%`: Frosted-linen quick-buy dock (*"The Pressed Botanical Suite · $68"* + `"Add to Bag"`).
3. **What's Inside the Suite (`SuiteContents`):** 4-piece tactile craftsmanship breakdown (Cotton Cards, Mauve Deckle Envelopes, Solid Brass Hardware, Pressed Botanicals & Silk Ribbon).
4. **Shop the Collection (`CollectionGrid`):** 4 curated Sun & Moon products wired to the cart context.
5. **Slide-Over Shopping Bag (`CartDrawer`):** Add, increment, decrement, remove items, live subtotal, and demo checkout notice.
6. **Editorial Footer (`Footer`):** Sun & Moon brand note and navigation links.
