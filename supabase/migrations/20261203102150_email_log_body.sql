-- Email log content + admin read access (Gen Z Storee).
--
-- The admin Emails panel shows what each customer received. The log
-- previously stored no subject/body, so the panel could only show that
-- an email was attempted — not what it said. These columns let the
-- audit ('pending') row carry the exact content the customer received.
-- The send processor's sent/failed/dlq rows do not carry the body; the
-- panel groups rows by message_id and reads the body from the audit row.
-- No backfill: rows written before this migration show "content not stored".

ALTER TABLE public.email_send_log
  ADD COLUMN IF NOT EXISTS subject text,
  ADD COLUMN IF NOT EXISTS body_html text,
  ADD COLUMN IF NOT EXISTS body_text text;

-- Admins (not the public) can read the send log. Service-role policies
-- already cover the edge functions; this mirrors the has_role pattern
-- used by order_events / order_returns.
DROP POLICY IF EXISTS "Admins can read send log" ON public.email_send_log;
CREATE POLICY "Admins can read send log"
  ON public.email_send_log FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Queue counts for the admin Emails panel. The pgmq queue tables have
-- no RLS policy for the anon/authenticated roles, so the panel reads
-- the counts through this SECURITY DEFINER function (admin-only).
CREATE OR REPLACE FUNCTION public.admin_email_queue_counts()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pgmq
AS $$
BEGIN
  IF NOT has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  RETURN jsonb_build_object(
    'transactional', (SELECT count(*) FROM pgmq.q_transactional_emails),
    'auth', (SELECT count(*) FROM pgmq.q_auth_emails),
    'transactional_dlq', (SELECT count(*) FROM pgmq.q_transactional_emails_dlq),
    'auth_dlq', (SELECT count(*) FROM pgmq.q_auth_emails_dlq)
  );
END;
$$;
