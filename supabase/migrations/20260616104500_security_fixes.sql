-- Security fixes for scan findings (2026-06-16)

-- 1) products: hide hidden products from anonymous/non-admin readers
DROP POLICY IF EXISTS "Anyone can read products" ON public.products;
CREATE POLICY "Anyone can read visible products"
  ON public.products
  FOR SELECT
  TO anon, authenticated
  USING (is_hidden = false OR public.has_role(auth.uid(), 'admin'::public.app_role));

-- 2) profiles: restrict reads to owner + admin (was world-readable)
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role));

-- 3) reviews: require authenticated user to submit reviews
DROP POLICY IF EXISTS "Anyone can insert reviews" ON public.reviews;
CREATE POLICY "Authenticated users can insert reviews"
  ON public.reviews
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- 4) orders: explicit user INSERT + SELECT policies (admin ALL remains)
DO \$\$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'orders' AND column_name = 'user_id'
  ) THEN
    DROP POLICY IF EXISTS "Users can place orders" ON public.orders;
    CREATE POLICY "Users can place orders"
      ON public.orders
      FOR INSERT
      TO anon, authenticated
      WITH CHECK (
        (auth.uid() IS NULL AND user_id IS NULL)
        OR (auth.uid() IS NOT NULL AND auth.uid() = user_id)
      );

    DROP POLICY IF EXISTS "Users can read own orders" ON public.orders;
    CREATE POLICY "Users can read own orders"
      ON public.orders
      FOR SELECT
      TO authenticated
      USING (
        auth.uid() = user_id
        OR public.has_role(auth.uid(), 'admin'::public.app_role)
      );
  END IF;
END \$\$;

-- 5) storage: remove broad list policy on product-media bucket.
--    Public bucket files remain reachable via /object/public/<bucket>/<path>
--    without a storage.objects SELECT policy.
DROP POLICY IF EXISTS "Public read access" ON storage.objects;

-- 6) function search_path hardening + revoke EXECUTE from anon/authenticated
ALTER FUNCTION public.enqueue_email(text, jsonb)               SET search_path = public, pgmq;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb)   SET search_path = public, pgmq;
ALTER FUNCTION public.delete_email(text, bigint)               SET search_path = public, pgmq;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pgmq;

REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb)               FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb)   FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint)               FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM anon, authenticated;

GRANT  EXECUTE ON FUNCTION public.enqueue_email(text, jsonb)               TO service_role;
GRANT  EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb)   TO service_role;
GRANT  EXECUTE ON FUNCTION public.delete_email(text, bigint)               TO service_role;
GRANT  EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) TO service_role;
