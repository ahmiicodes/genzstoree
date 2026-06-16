# Plan: Polished Hero Images + CSV Product Import

## 1. Hero Slider — Professional, Non-Zoomed Images

**Problem:** Current `hero-slide-1/2/3.jpg` feel cropped/zoomed-in and the `hero-zoom` CSS animation pushes them further (scale 1.05→1.1), cutting off subjects.

**Fix:**
- Regenerate all 3 hero images at 1920×1080 (16:9), composed wide with safe margins so nothing important sits near edges. Premium quality tier for clean text-free visuals.
  - Slide 1 — Premium Western Fashion: editorial flat-lay / model shot, neutral studio, wide composition, plenty of negative space on the left for headline overlay.
  - Slide 2 — Pet, Beauty & Lifestyle: warm lifestyle scene (pet food bowl + skincare bottles + cozy home accents), shot wide.
  - Slide 3 — Tech & Smart Gadgets: dark modern desk with phone/earbuds/smartwatch, soft rim light, wide layout.
- In `src/components/content/HeroSlider.tsx`: remove the `hero-zoom` inline animation so images render at natural scale; keep `object-cover` but rely on a subtle opacity crossfade only. Keep current overlay gradient strength so headline stays legible.
- Verify on mobile (text overlay sits at bottom; safe area maintained).

## 2. CSV Product Import (Admin)

**Where:** New "Import CSV" button inside `src/components/admin/AdminProducts.tsx`, next to existing add/scrape actions.

**Expected CSV columns (header row required):**
```
name, category, price, original_price, discount_percent, image, images, videos,
description, is_new, sizes, stock
```
- `images`, `videos` → pipe-separated URLs (`url1|url2`)
- `sizes` → JSON or `S:10|M:5|L:0` shorthand
- `is_new` → true/false
- All fields optional except `name`, `category`, `price`, `image`

**Flow:**
1. User clicks Import CSV → file picker (`.csv` only).
2. Parse client-side with `papaparse` (add dep).
3. Validate each row with a zod schema; collect errors per row.
4. Show preview dialog: total rows, valid count, invalid count with row-level errors, and a "Confirm Import" button.
5. On confirm, call existing `addProductsBatch()` from `src/lib/productStore.ts` (already batches in 50s).
6. Toast result: `X products imported, Y skipped`.
7. Refresh product list.

**Helpers:**
- Provide a "Download CSV template" link that exports a one-row example file so users get the format right.

## Technical details

- Files edited:
  - `src/assets/hero-slide-1.jpg`, `hero-slide-2.jpg`, `hero-slide-3.jpg` (regenerated via imagegen premium, 1920×1080)
  - `src/components/content/HeroSlider.tsx` (remove zoom animation)
  - `src/components/admin/AdminProducts.tsx` (Import button + dialog)
- Files added:
  - `src/lib/csvImport.ts` (parse + validate + map to Product shape)
- Dependency: `papaparse` + `@types/papaparse`
- No DB schema changes; reuses existing `products` table and `addProductsBatch`.

## Out of scope
- Updating existing products via CSV (insert-only for v1).
- Uploading images from CSV — URLs only; bulk image upload can come later.
