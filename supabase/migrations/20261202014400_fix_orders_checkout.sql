-- Fix: the June 2026 global-checkout migration (20260605201716) was never
-- applied to the live (Lovable Cloud) database, so the order forms sent
-- columns that did not exist and no guest could place an order.
-- Found by a dummy test order on 2026-12-02: "Could not find the 'country'
-- column of 'orders' in the schema cache".
-- Applied directly to the live DB on 2026-12-02 01:45 PKT via Lovable
-- query_database; this file records the change so the repo matches live.
-- The live orders table already had the 9 Pakistan/Markaz columns from
-- 20261201000000_pakistan_fields.sql, and order_items already had its
-- 17 columns (incl. the cost snapshot fields).

ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS customer_email text,
  ADD COLUMN IF NOT EXISTS shipping_address jsonb,
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS currency text DEFAULT 'USD',
  ADD COLUMN IF NOT EXISTS subtotal numeric(12,2),
  ADD COLUMN IF NOT EXISTS shipping_total numeric(12,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total numeric(12,2),
  ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'unpaid',
  ADD COLUMN IF NOT EXISTS fulfillment_status text DEFAULT 'unfulfilled',
  ADD COLUMN IF NOT EXISTS tracking_number text,
  ADD COLUMN IF NOT EXISTS tracking_carrier text,
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS order_number text;

ALTER TABLE public.order_items
  ADD COLUMN IF NOT EXISTS customization jsonb;

-- Auto-generated readable order number (GZ-YYMMDD-XXXXXX)
CREATE OR REPLACE FUNCTION public.gen_order_number()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := 'GZ-' || to_char(now(),'YYMMDD') || '-' || upper(substr(replace(NEW.id::text,'-',''),1,6));
  END IF;
  RETURN NEW;
END$$;

DROP TRIGGER IF EXISTS trg_gen_order_number ON public.orders;
CREATE TRIGGER trg_gen_order_number BEFORE INSERT ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.gen_order_number();

-- Guest checkout: the storefront uses the anon key, so orders and order
-- items must be insertable by anyone. Reads stay admin-only via the
-- existing "Admins can manage orders" policy.
DROP POLICY IF EXISTS "Anyone can place orders" ON public.orders;
CREATE POLICY "Anyone can place orders" ON public.orders
  FOR INSERT TO public WITH CHECK (true);

GRANT INSERT ON public.orders TO anon;

DROP POLICY IF EXISTS "Anyone can insert order items" ON public.order_items;
CREATE POLICY "Anyone can insert order items" ON public.order_items
  FOR INSERT TO public WITH CHECK (true);

GRANT INSERT, SELECT ON public.order_items TO anon;
