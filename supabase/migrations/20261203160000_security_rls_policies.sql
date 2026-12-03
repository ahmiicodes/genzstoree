-- Security fixes — Dec 2026 (audit: files/security-audit-dec-2026.md).
--
-- Implements the June 2026 hardening intent, which never landed on the
-- live database (verified 2026-12-03: the June migration files exist in
-- the repo, but live policies, search_path settings and the reviews
-- user_id column all still show the pre-June state; the `private`
-- schema the comprehensive June file created does not exist live).
-- This migration uses the live `public.has_role` helper (already the
-- policy helper everywhere, SECURITY DEFINER with a pinned search_path)
-- instead of introducing a new schema.
--
-- 1. order_items: RLS on + admin-only access; open INSERT policy gone.
-- 2. orders: open INSERT policy gone (place_order RPC is the only way
--    in); admin policy normalised to has_role; owners can read their own
--    orders (the /account page) and their own order items.
-- 3. profiles: world-readable SELECT replaced with owner-or-admin.
-- 4. products: hidden products unreadable to non-admins; anon can only
--    SELECT storefront columns (cost/serial/stock-qty/fees are no longer
--    retrievable with the publishable key). Authenticated non-admin users
--    can still read cost columns via the API (admin panel needs them) —
--    residual gap, noted in the audit report; new signups are disabled.
-- 5. reviews: is_approved moderation flag (existing 19 genuine reviews
--    stay visible), user_id column (the client already sends it),
--    authenticated-only insert, public reads show approved only.
-- 6. storage.objects: drop the two broad public SELECT policies
--    (public bucket file URLs keep working without them).
-- 7. search_path pinned on the five unpinned SECURITY DEFINER functions.
-- 8. Attempt/usage tables for the edge-function rate limits
--    (verify-admin-pin lockout, chat-support per-user limit).

-- ---- 1. order_items: RLS on, admin-only, no open INSERT ----
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can insert order items" ON public.order_items;

DROP POLICY IF EXISTS "Admins can manage order items" ON public.order_items;
CREATE POLICY "Admins can manage order items"
  ON public.order_items FOR ALL TO public
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Owners can read the lines of their own orders (account page).
DROP POLICY IF EXISTS "Users read own order items" ON public.order_items;
CREATE POLICY "Users read own order items"
  ON public.order_items FOR SELECT TO public
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_items.order_id
        AND (o.user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::public.app_role))
    )
  );

-- ---- 2. orders: no direct INSERT; admin policy normalised ----
DROP POLICY IF EXISTS "Anyone can place orders" ON public.orders;

DROP POLICY IF EXISTS "Admins can manage orders" ON public.orders;
CREATE POLICY "Admins can manage orders"
  ON public.orders FOR ALL TO public
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Users can read own orders" ON public.orders;
CREATE POLICY "Users can read own orders"
  ON public.orders FOR SELECT TO public
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role));

-- ---- 3. profiles: owner-or-admin only ----
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT TO public
  USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'::public.app_role));

-- ---- 4. products: hidden rows invisible; anon column-limited ----
DROP POLICY IF EXISTS "Anyone can read products" ON public.products;
DROP POLICY IF EXISTS "Anyone can read visible products" ON public.products;
CREATE POLICY "Anyone can read visible products"
  ON public.products FOR SELECT TO anon, authenticated
  USING (is_hidden = false OR public.has_role(auth.uid(), 'admin'::public.app_role));

-- Column-level grants: anon may only read storefront columns. Cost,
-- serial, stock-qty and fee columns are no longer retrievable with the
-- publishable key (PostgREST returns 42501 for them). The app selects
-- these columns explicitly (see productStore.ts); the admin panel runs
-- as an authenticated admin and keeps full access.
REVOKE SELECT ON public.products FROM anon;
GRANT SELECT (
  id, name, category, price, original_price, discount_percent,
  image, images, videos, description, is_new, slug,
  bundle_2_discount_pct, bundle_3_discount_pct,
  sizes, colors, stock, regional_prices, demo_url, digital_occasion,
  returnable, return_window_days, is_hidden, created_at, updated_at
) ON public.products TO anon;

-- ---- 5. reviews: moderation flag + authenticated insert ----
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS is_approved boolean NOT NULL DEFAULT false;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS user_id uuid;
-- The 19 existing reviews are genuine Markaz texts — they stay visible.
UPDATE public.reviews SET is_approved = true WHERE is_approved = false;

DROP POLICY IF EXISTS "Anyone can insert reviews" ON public.reviews;
DROP POLICY IF EXISTS "Authenticated users can insert reviews" ON public.reviews;
CREATE POLICY "Authenticated users can insert reviews"
  ON public.reviews FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL AND (user_id IS NULL OR user_id = auth.uid()));

DROP POLICY IF EXISTS "Anyone can read reviews" ON public.reviews;
CREATE POLICY "Anyone can read reviews"
  ON public.reviews FOR SELECT TO public
  USING (is_approved = true);

DROP POLICY IF EXISTS "Admins can read all reviews" ON public.reviews;
CREATE POLICY "Admins can read all reviews"
  ON public.reviews FOR SELECT TO public
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY IF EXISTS "Admins can moderate reviews" ON public.reviews;
CREATE POLICY "Admins can moderate reviews"
  ON public.reviews FOR UPDATE TO public
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- ---- 6. storage: drop broad public listing policies ----
-- Public bucket file URLs keep working without a storage.objects SELECT
-- policy (bucket-level public access). Only the admin upload/update/
-- delete policies remain.
DROP POLICY IF EXISTS "Public read access" ON storage.objects;
DROP POLICY IF EXISTS "Email assets are publicly accessible" ON storage.objects;

-- ---- 7. Pin search_path on SECURITY DEFINER functions ----
-- The queue functions call pgmq.* unqualified, so their search_path
-- must include pgmq; gen_order_number only needs public.
ALTER FUNCTION public.enqueue_email(text, jsonb)               SET search_path = public, pgmq;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb)   SET search_path = public, pgmq;
ALTER FUNCTION public.delete_email(text, bigint)               SET search_path = public, pgmq;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pgmq;
ALTER FUNCTION public.gen_order_number()                       SET search_path = public;

-- ---- 8a. Admin PIN attempt tracking (verify-admin-pin) ----
-- One row per client IP. The edge function (service role) reads/writes
-- it; RLS is on and there is no policy for anon/authenticated, so only
-- the service role can touch it. 5 failures -> 30-minute lockout.
CREATE TABLE IF NOT EXISTS public.admin_login_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip text NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  first_attempt_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (ip)
);
ALTER TABLE public.admin_login_attempts ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS admin_login_attempts_ip_idx ON public.admin_login_attempts (ip);

-- ---- 8b. Chat-support per-user usage (chat-support) ----
CREATE TABLE IF NOT EXISTS public.chat_support_usage (
  user_id uuid NOT NULL,
  window_start timestamptz NOT NULL,
  request_count integer NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, window_start)
);
ALTER TABLE public.chat_support_usage ENABLE ROW LEVEL SECURITY;

-- Atomic per-hour counter: returns true while the caller is within the
-- limit (default 30 calls/hour/user). Called by the chat-support edge
-- function with the service-role client.
CREATE OR REPLACE FUNCTION public.check_chat_rate_limit(p_user_id uuid, p_limit integer DEFAULT 30)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_window timestamptz := date_trunc('hour', now());
  v_count integer;
BEGIN
  INSERT INTO public.chat_support_usage (user_id, window_start, request_count)
  VALUES (p_user_id, v_window, 1)
  ON CONFLICT (user_id, window_start)
  DO UPDATE SET request_count = public.chat_support_usage.request_count + 1
  RETURNING request_count INTO v_count;
  RETURN v_count <= p_limit;
END;
$$;
REVOKE ALL ON FUNCTION public.check_chat_rate_limit(uuid, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.check_chat_rate_limit(uuid, integer) TO service_role;

-- ---- 8c. Order-email trigger failure log (surfaced in Admin > Emails) ----
CREATE TABLE IF NOT EXISTS public.email_trigger_failures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid,
  order_number text,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.email_trigger_failures ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins can read trigger failures" ON public.email_trigger_failures;
CREATE POLICY "Admins can read trigger failures"
  ON public.email_trigger_failures FOR SELECT TO public
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));
