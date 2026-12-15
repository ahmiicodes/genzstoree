-- Gen Z Storee — clear fake discounts (run in Lovable Cloud → Database → SQL editor)
-- Approved by Gen, Dec 15, 2026: "fix the code, publish, and clear fake discounts everywhere"
--
-- Background: the admin add-product form used to default discount_percent to 40
-- and auto-invent original_price = round(price / 0.6). Example: fleece jacket
-- Rs 2,599 showed a fake strikethrough "Rs 4,332 / 40% OFF" though no original
-- price was ever entered. The code fix (GitHub) stops new fakes; this SQL
-- removes the stored fake values.
--
-- HOW TO RUN: run Step 1 first and eyeball the classification. Then run
-- Step 2 + Step 3. Step 2 is deliberately conservative — it only clears
-- rows that match the auto-invented signature or that cannot be a real
-- discount at all. Anything ambiguous is left untouched and listed by
-- Step 3 for Gen to decide. Digital Gifts are never touched (their
-- original_price can be a real regional regular price).

-- ============================================================
-- STEP 1 — AUDIT (read-only): every product carrying discount data,
-- classified. Check the 'ambiguous' rows before running Step 2.
-- ============================================================
select
  name,
  slug,
  category,
  price,
  original_price,
  discount_percent,
  case
    when category = 'Digital Gifts'
      then 'digital gift — never touched by this script'
    when discount_percent = 40
     and nullif(regexp_replace(coalesce(original_price,''), '[^0-9.]', '', 'g'), '')::numeric
         between round(nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric / 0.6) - 1
             and round(nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric / 0.6) + 1
      then 'AUTO-INVENTED (default 40% + fabricated original) — Step 2 clears'
    when coalesce(nullif(regexp_replace(coalesce(original_price,''), '[^0-9.]', '', 'g'), '')::numeric, 0)
         <= nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric
      then 'NOT A REAL DISCOUNT (no original above price) — Step 2 clears'
    else 'AMBIGUOUS (original above price, not the auto pattern) — Step 2 leaves; Gen decides'
  end as classification
from public.products
where discount_percent is not null
   or (original_price is not null and original_price <> '')
order by classification, category, name;

-- Counts by classification:
select
  count(*) filter (where discount_percent is not null
                      or (original_price is not null and original_price <> '')) as with_discount_data,
  count(*) filter (where category <> 'Digital Gifts'
                     and discount_percent = 40
                     and nullif(regexp_replace(coalesce(original_price,''), '[^0-9.]', '', 'g'), '')::numeric
                         between round(nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric / 0.6) - 1
                             and round(nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric / 0.6) + 1)
    as auto_invented_40pct,
  count(*) filter (where category <> 'Digital Gifts'
                     and (discount_percent is not null
                          or (original_price is not null and original_price <> ''))
                     and coalesce(nullif(regexp_replace(coalesce(original_price,''), '[^0-9.]', '', 'g'), '')::numeric, 0)
                         <= nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric)
    as not_a_real_discount,
  count(*) as total_products
from public.products;

-- ============================================================
-- STEP 2 — CLEAR (transaction). Only the two unambiguous classes,
-- physical products only. Prices themselves are never changed.
-- ============================================================
begin;

-- 2a. Auto-invented: discount = 40 with original_price ≈ round(price / 0.6),
--     the exact signature of the old admin default + auto-calculation.
update public.products
set original_price = null,
    discount_percent = null
where category <> 'Digital Gifts'
  and discount_percent = 40
  and nullif(regexp_replace(coalesce(original_price,''), '[^0-9.]', '', 'g'), '')::numeric
      between round(nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric / 0.6) - 1
          and round(nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric / 0.6) + 1;

-- 2b. Cannot be a real discount: discount/original data present but no
--     original price above the selling price (badge-only or inverted).
update public.products
set original_price = null,
    discount_percent = null
where category <> 'Digital Gifts'
  and (discount_percent is not null
       or (original_price is not null and original_price <> ''))
  and coalesce(nullif(regexp_replace(coalesce(original_price,''), '[^0-9.]', '', 'g'), '')::numeric, 0)
      <= nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric;

commit;

-- ============================================================
-- STEP 3 — VERIFY: what discount data remains.
-- Expected: zero auto-invented / not-real rows. Anything listed here is
-- either a Digital Gift or an AMBIGUOUS physical product (original above
-- price, not the 40% auto pattern) for Gen to confirm as a real approved
-- discount or clear manually in admin.
-- ============================================================
select
  name,
  slug,
  category,
  price,
  original_price,
  discount_percent
from public.products
where discount_percent is not null
   or (original_price is not null and original_price <> '')
order by category, name;

select
  count(*) as total_products,
  count(*) filter (where category <> 'Digital Gifts'
                     and discount_percent = 40
                     and nullif(regexp_replace(coalesce(original_price,''), '[^0-9.]', '', 'g'), '')::numeric
                         between round(nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric / 0.6) - 1
                             and round(nullif(regexp_replace(price, '[^0-9.]', '', 'g'), '')::numeric / 0.6) + 1)
    as auto_invented_remaining_should_be_0,
  count(*) filter (where category <> 'Digital Gifts'
                     and (discount_percent is not null
                          or (original_price is not null and original_price <> '')))
    as physical_with_discount_data_remaining_review_list
from public.products;
