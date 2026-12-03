-- Accept the vault-stored queue key as an alternative credential for the
-- process-email-queue edge function (applied live 2026-12-03 ~20:05 PKT).
--
-- ROOT CAUSE: pg_cron job 9 fires email_queue_dispatch() every 5s, which
-- POSTs to the edge function with Bearer = vault secret
-- 'email_queue_service_role_key' (a service_role JWT minted Mar 2026,
-- iat 1772807198, exp 2088383198). The Dec 2026 security redeploy made the
-- function verify JWTs via getClaims; the vault key's signature no longer
-- verifies against the current JWT secret, so every dispatch since
-- 2026-12-03 16:57:48 PKT returned 403 {"error":"Forbidden"} (711 in the
-- last hour checked) and the queue never drained. The pre-audit function
-- trusted the unverified JWT payload, which is why the 16:00 PKT test
-- drained fine. This check compares against the stored secret without
-- ever returning it, and does NOT trust an unverified JWT payload.
-- EXECUTE is service_role-only so the function cannot be used as an oracle.

CREATE OR REPLACE FUNCTION public.queue_token_is_valid(p_token text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT p_token IS NOT NULL
    AND p_token <> ''
    AND p_token = (
      SELECT decrypted_secret
      FROM vault.decrypted_secrets
      WHERE name = 'email_queue_service_role_key'
    );
$$;

REVOKE ALL ON FUNCTION public.queue_token_is_valid(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.queue_token_is_valid(text) TO service_role;
