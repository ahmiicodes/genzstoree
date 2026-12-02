-- Product colours (multi-colour products, e.g. the tote in 5 colours).
-- The colour choice travels: ProductInfo -> cart item / order URL param ->
-- order_items.customization { color } via place_order (already accepted).
-- Applied live 2026-12-02; this file keeps the repo in sync.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS colors jsonb NOT NULL DEFAULT '[]'::jsonb;
