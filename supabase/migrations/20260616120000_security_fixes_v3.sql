-- Security fixes v3: ensure all RLS + function hardening is applied.

-- Products: hidden products invisible to anon/non-admin
DROP POLICY IF EXISTS "Anyone can read products" ON public.products;
DROP POLICY IF EXISTS "Anyone can read visible products" ON public.products;
CREATE POLICY "Anyone can read visible products"
  ON public.products FOR SELECT TO anon, authenticated
  USING (is_hidden = false OR public.has_role(auth.uid(), 'admin'::public.app_role));

-- Profiles: owner + admin only
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role));

-- Reviews: authenticated insert only
DROP POLICY IF EXISTS "Anyone can insert reviews" ON public.reviews;
DROP POLICY IF EXISTS "Authenticated users can insert reviews" ON public.reviews;
CREATE POLICY "Authenticated users can insert reviews"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- Orders: replace blanket WITH CHECK (true) on INSERT
DROP POLICY IF EXISTS "Anyone can place orders" ON public.orders;
DROP POLICY IF EXISTS "Users can place orders" ON public.orders;
CREATE POLICY "Place orders (own or guest)"
  ON public.orders FOR INSERT TO anon, authenticated
  WITH CHECK (
    (auth.uid() IS NULL AND user_id IS NULL)
    OR (auth.uid() IS NOT NULL AND auth.uid() = user_id)
  );

-- Storage: drop broad SELECT policies that allow listing public buckets
DROP POLICY IF EXISTS "Public read access" ON storage.objects;
DROP POLICY IF EXISTS "Email assets are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view product media" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;

-- Functions: set immutable search_path
ALTER FUNCTION public.enqueue_email(text, jsonb)               SET search_path = public, pgmq;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb)   SET search_path = public, pgmq;
ALTER FUNCTION public.delete_email(text, bigint)               SET search_path = public, pgmq;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pgmq;
ALTER FUNCTION public.update_updated_at_column()               SET search_path = public;
ALTER FUNCTION public.has_role(uuid, public.app_role)          SET search_path = public;
ALTER FUNCTION public.handle_new_user()                        SET search_path = public;

-- Revoke EXECUTE on SECURITY DEFINER functions from anon/authenticated
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb)               FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb)   FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint)               FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user()                        FROM anon, authenticated, PUBLIC;

GRANT EXECUTE ON FUNCTION public.enqueue_email(text, jsonb)                TO service_role;
GRANT EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb)    TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_email(text, bigint)                TO service_role;
GRANT EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer)  TO service_role;
GRANT EXECUTE ON FUNCTION public.handle_new_user()                         TO service_role;

-- has_role is used in RLS policies; keep it callable so policies evaluate,
-- but restrict direct API exposure (still callable inside policies as table owner).
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role)          FROM anon, PUBLIC;
GRANT  EXECUTE ON FUNCTION public.has_role(uuid, public.app_role)          TO authenticated, service_role;
