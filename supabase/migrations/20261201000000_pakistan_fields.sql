-- Gen Z Storee — Pakistan-first fields (phase 2, 2026-12-01)
-- DO NOT assume this has been applied to the live Supabase DB.
-- Until it is applied (Supabase Dashboard > SQL Editor, or `supabase db push`),
-- saving a product with the new fields will FAIL at Supabase (unknown columns),
-- the Markaz / COD / payout editors in Orders write to columns that do not
-- exist yet, and Checkout / OrderForm order_items snapshot inserts will fail.
-- Apply this migration BEFORE publishing the phase-2 build from Lovable.
--
-- Built-in free delivery model (locked in 2026-12-01):
--   Free delivery across Pakistan — delivery and COD charges included in the
--   listed price. No separate delivery charge at checkout. COD only.
--   Profit = selling price − Markaz base cost − delivery fee − COD fee.
--   Provisional defaults: delivery Rs 165 + COD Rs 50 = Rs 215 per order
--   (Markaz example, July 2026). The live Markaz fee varies per product/city
--   and MUST be checked in the Markaz app before confirming each order —
--   do not treat 165/50 as a fixed rate card.

-- ── products ──────────────────────────────────────────────────────────────
alter table products
  add column if not exists slug text,
  add column if not exists markaz_serial text,
  add column if not exists markaz_cost_pkr numeric,
  add column if not exists bundle_2_discount_pct integer,
  add column if not exists bundle_3_discount_pct integer,
  add column if not exists delivery_fee_pkr numeric not null default 165,
  add column if not exists cod_fee_pkr numeric not null default 50;

create unique index if not exists products_slug_key on products (slug);

-- Backfill slugs for existing products (name + "-pakistan", lowercased,
-- non-alphanumerics to "-"). Run once; new products get a slug on create.
-- update products set slug = lower(regexp_replace(name, '[^a-z0-9]+', '-', 'g')) || '-pakistan'
--   where slug is null and name is not null;
-- (Left commented: run manually after checking for slug collisions.)

-- ── orders ────────────────────────────────────────────────────────────────
alter table orders
  add column if not exists markaz_order_id text,
  add column if not exists markaz_status text,
  add column if not exists cod_status text,
  add column if not exists cod_collected_at timestamptz,
  add column if not exists payout_status text,
  add column if not exists payout_method text,
  add column if not exists payout_received_at timestamptz,
  add column if not exists payout_reference text,
  add column if not exists return_status text;

-- ── order_items (create only if missing) ──────────────────────────────────
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references orders (id) on delete cascade,
  product_id uuid references products (id),
  product_name text not null,
  product_image text,
  size text,
  unit_price numeric not null default 0,
  quantity integer not null default 1,
  line_total numeric not null default 0,
  -- Cost snapshot taken at order time, so profit never depends on a
  -- price/cost that later changes.
  markaz_serial text,
  unit_cost_pkr numeric,
  unit_price_pkr numeric,
  unit_profit_pkr numeric,
  bundle_tier integer,
  delivery_fee_pkr numeric not null default 165,
  cod_fee_pkr numeric not null default 50,
  created_at timestamptz default now()
);

-- If order_items already exists (from an earlier partial migration), add the
-- snapshot columns it may be missing:
alter table order_items
  add column if not exists markaz_serial text,
  add column if not exists unit_cost_pkr numeric,
  add column if not exists unit_price_pkr numeric,
  add column if not exists unit_profit_pkr numeric,
  add column if not exists bundle_tier integer,
  add column if not exists delivery_fee_pkr numeric not null default 165,
  add column if not exists cod_fee_pkr numeric not null default 50;

-- After applying: backfill Markaz costs for past orders where known.
-- Profit stays "unknown" for past orders with no known cost — never invent it.
