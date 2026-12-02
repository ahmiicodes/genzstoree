-- Digital Gifts: regional pricing + demo links (Ahmii Codes clone, 2026-12-02).
-- regional_prices holds the EXACT Ahmii prices per region (regular/sale):
--   GBP, USD (US tier), PKR, INR, GULF_USD (separate lower $ tier).
-- USDT is never a displayed price — it is a payment method only.
-- demo_url is the live-preview / free-generator link (NULL where Ahmii has none).
-- digital_occasion is the template occasion (Birthday, Romantic, ...).
-- Applied live 2026-12-02; this file keeps the repo in sync.
ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS regional_prices jsonb,
  ADD COLUMN IF NOT EXISTS demo_url text,
  ADD COLUMN IF NOT EXISTS digital_occasion text;
