-- NOT APPLIED: workspace tool preferences block database migrations.
-- Fixes only the nine security findings selected on 2026-12-02.
-- Submit verbatim through the database migration tool once allowed.
-- Orders are created only through public.place_order (SECURITY DEFINER),
-- so the open insert rules on orders and order_items can go.

ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = '';
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = '';
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = '';
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = '';

DROP POLICY IF EXISTS "Anyone can place orders" ON public.orders;

DROP POLICY IF EXISTS "Anyone can insert order items" ON public.order_items;
REVOKE ALL ON public.order_items FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS order_items_order_id_idx ON public.order_items (order_id);
CREATE POLICY "Admins can manage order items" ON public.order_items
FOR ALL TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'::public.app_role))
WITH CHECK (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'::public.app_role));

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Owners and admins can read profiles" ON public.profiles
FOR SELECT TO authenticated
USING (
  user_id = (SELECT auth.uid())
  OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = (SELECT auth.uid()) AND ur.role = 'admin'::public.app_role)
);

ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS user_id uuid;
CREATE INDEX IF NOT EXISTS reviews_user_id_idx ON public.reviews (user_id);
CREATE INDEX IF NOT EXISTS reviews_product_id_idx ON public.reviews (product_id);
DROP POLICY IF EXISTS "Anyone can insert reviews" ON public.reviews;
CREATE POLICY "Customers can insert own reviews" ON public.reviews
FOR INSERT TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND rating BETWEEN 1 AND 5
  AND EXISTS (SELECT 1 FROM public.products p WHERE p.id = reviews.product_id AND p.is_hidden = false)
);
DROP POLICY IF EXISTS "Anyone can read reviews" ON public.reviews;
CREATE POLICY "Anyone can read visible product reviews" ON public.reviews
FOR SELECT TO anon, authenticated
USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = reviews.product_id AND p.is_hidden = false));
GRANT SELECT ON public.reviews TO anon;
GRANT SELECT, INSERT ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;

-- Assertions run atomically when applied; they have NOT run yet.
DO $tests$
DECLARE fn text;
BEGIN
  FOREACH fn IN ARRAY ARRAY[
    'public.move_to_dlq(text,text,bigint,jsonb)',
    'public.read_email_batch(text,integer,integer)',
    'public.enqueue_email(text,jsonb)',
    'public.delete_email(text,bigint)'
  ] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE oid = fn::regprocedure AND proconfig::text LIKE '%search_path=%') THEN
      RAISE EXCEPTION 'search_path not pinned: %', fn;
    END IF;
  END LOOP;
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.order_items'::regclass) THEN
    RAISE EXCEPTION 'order_items RLS not enabled';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public'
      AND tablename IN ('orders','order_items','profiles','reviews')
      AND (qual = 'true' OR with_check = 'true')
  ) THEN
    RAISE EXCEPTION 'An unrestricted policy remains';
  END IF;
END
$tests$;
