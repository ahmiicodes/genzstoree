-- Security hardening: address scanner findings

-- 1. PRODUCTS: hide is_hidden=true rows from public reads
DROP POLICY IF EXISTS "Anyone can read products" ON public.products;
CREATE POLICY "Public can read visible products" ON public.products
  FOR SELECT TO anon, authenticated USING (is_hidden = false);
CREATE POLICY "Admins can read all products" ON public.products
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 2. ORDERS: tighten guest INSERT
DROP POLICY IF EXISTS "Anyone can place orders" ON public.orders;
CREATE POLICY "Customers can place orders" ON public.orders
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    (auth.uid() IS NULL AND user_id IS NULL)
    OR (auth.uid() IS NOT NULL AND user_id = auth.uid())
  );

-- 3. ORDER_ITEMS: tighten INSERT
DROP POLICY IF EXISTS "Anyone can insert order items" ON public.order_items;
CREATE POLICY "Customers can insert items on their order" ON public.order_items
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND (
          (auth.uid() IS NULL AND o.user_id IS NULL)
          OR (auth.uid() IS NOT NULL AND o.user_id = auth.uid())
          OR public.has_role(auth.uid(), 'admin')
        )
    )
  );

-- 4. REVIEWS: require auth + attribute to user_id
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS user_id uuid;

DROP POLICY IF EXISTS "Anyone can insert reviews" ON public.reviews;
CREATE POLICY "Authenticated users can insert their own reviews" ON public.reviews
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete their own reviews" ON public.reviews
  FOR DELETE TO authenticated USING (user_id = auth.uid());

REVOKE INSERT ON public.reviews FROM anon;

-- 5. Fix mutable search_path on gen_order_number
CREATE OR REPLACE FUNCTION public.gen_order_number()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := 'GZ-' || to_char(now(),'YYMMDD') || '-' || upper(substr(replace(NEW.id::text,'-',''),1,6));
  END IF;
  RETURN NEW;
END$$;

-- 6. Revoke EXECUTE on SECURITY DEFINER functions from public roles
REVOKE EXECUTE ON FUNCTION public.handle_new_user()                        FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.gen_order_number()                       FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb)               FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint)               FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb)   FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role)                 FROM anon;

-- 7. Storage: drop broad listing policies on public buckets
DO $$
DECLARE
  pol RECORD;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND cmd = 'SELECT'
      AND (policyname ILIKE '%public%access%' OR policyname ILIKE '%anyone%list%')
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
  END LOOP;
END$$;
