-- NOT APPLIED: workspace preferences block database migrations.
-- Addresses only lov_db_rls_tautology_permissive_v1_77e70f908a232e7f.
-- Submit this file verbatim through lov_database.migration when allowed.
ALTER POLICY "Profiles are viewable by everyone" ON public.profiles
TO authenticated
USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

-- This assertion runs atomically when the migration is applied; not run yet.
DO $tests$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles'
      AND policyname = 'Profiles are viewable by everyone'
      AND cmd = 'SELECT'
      AND roles = ARRAY['authenticated']::name[]
      AND qual LIKE '%user_id%'
      AND qual LIKE '%auth.uid()%'
      AND qual LIKE '%has_role%'
      AND qual <> 'true'
  ) THEN
    RAISE EXCEPTION 'Profile owner and admin read protection is missing';
  END IF;
END
$tests$;