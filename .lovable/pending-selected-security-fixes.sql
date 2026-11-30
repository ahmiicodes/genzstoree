-- NOT APPLIED: database changes are blocked by workspace tool preferences.
-- Submit this file verbatim through lov_database.migration when allowed.
-- Addresses only the six security findings selected on November 30, 2026.
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = '';
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = '';
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = '';
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = '';

DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Owners and admins can read profiles" ON public.profiles
FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

-- The existing form already submits user_id. Preserve legacy review rows.
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS user_id uuid;
CREATE INDEX IF NOT EXISTS reviews_user_id_idx ON public.reviews (user_id);
DROP POLICY IF EXISTS "Anyone can insert reviews" ON public.reviews;
CREATE POLICY "Customers can insert own valid reviews" ON public.reviews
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

-- Regression assertions run atomically on application; they have NOT run yet.
DO $tests$
DECLARE fn text;
BEGIN
  FOREACH fn IN ARRAY ARRAY[
    'public.move_to_dlq(text,text,bigint,jsonb)',
    'public.read_email_batch(text,integer,integer)',
    'public.enqueue_email(text,jsonb)',
    'public.delete_email(text,bigint)'
  ] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_proc WHERE oid = fn::regprocedure AND 'search_path=""' = ANY(proconfig)) THEN
      RAISE EXCEPTION 'Email function search path is not pinned: %', fn;
    END IF;
  END LOOP;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='profiles'
      AND policyname='Owners and admins can read profiles'
      AND roles=ARRAY['authenticated']::name[]
      AND qual LIKE '%user_id%' AND qual LIKE '%auth.uid()%'
  ) THEN
    RAISE EXCEPTION 'Profile ownership protection missing';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='reviews' AND cmd='INSERT'
      AND roles=ARRAY['authenticated']::name[]
      AND with_check LIKE '%user_id%' AND with_check LIKE '%auth.uid()%'
  ) THEN
    RAISE EXCEPTION 'Review ownership protection missing';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename IN ('profiles','reviews')
      AND (qual='true' OR with_check='true')
  ) THEN
    RAISE EXCEPTION 'Unrestricted profile or review policy remains';
  END IF;
END
$tests$;