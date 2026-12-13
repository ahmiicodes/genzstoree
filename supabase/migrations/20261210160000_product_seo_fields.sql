-- Gen Z Storee — per-product SEO fields (Phase 2A, 2026-12-10)
-- DO NOT assume this has been applied to the live Supabase DB.
-- Until it is applied (Supabase Dashboard > SQL Editor, or `supabase db push`),
-- saving a product with the new fields will FAIL at Supabase (unknown columns)
-- and the storefront/prerender will fall back to the templated title/meta
-- (the code reads these columns only when present — see productStore.ts
-- mapRow, which treats a missing/NULL value as "not set").
-- Apply this migration BEFORE publishing the Phase-2A build.
--
-- Ghulam Ali method (§2b/§2f): on-page is ~70% of ranking. Every product
-- page today shares one templated title + meta description; these columns
-- give each product its own meta title/description, FAQ (with FAQPage
-- schema) and image alt text. Values are seeded later from the keyword map
-- (still being built) — this migration is plumbing only, no copy changes.
--
-- All four columns are NULLABLE with no defaults, on purpose: the store
-- already had the exact bug class where an explicit NULL into a NOT NULL
-- column rejected the insert while the UI showed "Product added"
-- (delivery_fee_pkr / cod_fee_pkr, fixed by sanitizeProductWrite() dropping
-- null fee keys). A blank admin SEO field must never break a product save,
-- so these columns accept NULL and the write path stores NULL for blank.

alter table products
  add column if not exists meta_title text,
  add column if not exists meta_description text,
  add column if not exists faq jsonb,
  add column if not exists image_alt text;

-- faq shape: JSON array of {"question": "...", "answer": "..."} objects.
-- Rows that are not an array, or whose entries lack a question/answer, are
-- ignored by the storefront (normalised in productStore.ts mapRow), never
-- rendered as schema. No CHECK constraint here: the admin form is the only
-- writer and it filters empty pairs before saving.
