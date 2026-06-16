-- Security fixes round 2: address remaining Supabase linter findings.

-- 1) RLS policies: ensure non-SELECT policies don't use blanket true.
--    Re-apply round-1 fixes idempotently in case they didn't take effect.
DROP POLICY IF EXISTS "Anyone can insert reviews" ON public.reviews;
CREATE POLICY "Authenticated users can insert reviews"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "Anyone can read products" ON public.products;
CREATE POLICY "Anyone can read visible products"
  ON public.products FOR SELECT TO anon, authenticated
  USING (is_hidden = false OR public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role));

-- 2) Storage: drop broad SELECT policies that let anon list ALL files in
--    public buckets. Public file URLs (/object/public/<bucket>/<key>) keep
--    working without a storage.objects SELECT policy.
DROP POLICY IF EXISTS "Public read access" ON storage.objects;
DROP POLICY IF EXISTS "Email assets are publicly accessible" ON storage.objects;

-- 3) Function search_path hardening on every SECURITY DEFINER function in public.
ALTER FUNCTION public.enqueue_email(text, jsonb)               SET search_path = public, pgmq;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb)   SET search_path = public, pgmq;
ALTER FUNCTION public.delete_email(text, bigint)               SET search_path = public, pgmq;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pgmq;

-- 4) Revoke EXECUTE from anon/authenticated on SECURITY DEFINER functions.
--    RLS policies that reference has_role still work (policies run as table
--    owner, not as the calling role).
REVOKE EXECUTE ON FUNCTION public.enqueue_email(text, jsonb)               FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb)   FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.delete_email(text, bigint)               FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role)          FROM anon, authenticated, PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user()                        FROM anon, authenticated, PUBLIC;

GRANT  EXECUTE ON FUNCTION public.enqueue_email(text, jsonb)               TO service_role;
GRANT  EXECUTE ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb)   TO service_role;
GRANT  EXECUTE ON FUNCTION public.delete_email(text, bigint)               TO service_role;
GRANT  EXECUTE ON FUNCTION public.read_email_batch(text, integer, integer) TO service_role;
GRANT  EXECUTE ON FUNCTION public.has_role(uuid, public.app_role)          TO service_role;
