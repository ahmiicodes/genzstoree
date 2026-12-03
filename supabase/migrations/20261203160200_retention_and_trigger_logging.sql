-- Retention, anonymisation and order-email failure logging (Dec 2026).
--
-- Retention periods (Gen's standing rules, published in the Privacy
-- Policy 2026-12-03): orders 2 years (financial records stay, personal
-- details are wiped), email bodies 90 days (message_id + status stay
-- for audit), profiles until the customer asks for deletion.
-- There is no pg_cron schedule on this project, so the purge is a
-- function the admin runs by hand from Admin > Settings until a
-- schedule exists (see the scheduling gap note in the audit report).
--
-- The order-confirmation trigger used to swallow every error silently
-- (EXCEPTION ... NULL). It now writes a 'failed' row to email_send_log
-- (visible in Admin > Emails) and a detail row to
-- email_trigger_failures, and raises a WARNING for the logs — while
-- still never breaking the order itself.

-- ---- Retention purge (admin-run) ----
CREATE OR REPLACE FUNCTION public.purge_expired_data()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email_bodies integer := 0;
  v_orders integer := 0;
  v_returns integer := 0;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Admin only';
  END IF;

  -- Email bodies older than 90 days: wipe the content, keep the audit
  -- trail (message_id, template, recipient, status, error, date).
  UPDATE public.email_send_log
     SET body_html = NULL, body_text = NULL
   WHERE created_at < now() - interval '90 days'
     AND (body_html IS NOT NULL OR body_text IS NOT NULL);
  GET DIAGNOSTICS v_email_bodies = ROW_COUNT;

  -- Orders older than 2 years: wipe the personal details, keep the
  -- financial record (totals, status, payout) for the books.
  UPDATE public.orders
     SET customer_name = '(deleted)',
         customer_phone = NULL,
         customer_email = NULL,
         shipping_address = NULL,
         notes = NULL
   WHERE created_at < now() - interval '2 years'
     AND (customer_phone IS NOT NULL OR customer_email IS NOT NULL
          OR shipping_address IS NOT NULL OR notes IS NOT NULL
          OR customer_name <> '(deleted)');
  GET DIAGNOSTICS v_orders = ROW_COUNT;

  -- Return requests older than 2 years: wipe the customer's words.
  UPDATE public.order_returns
     SET customer_name = '(deleted)',
         customer_phone = NULL,
         message_text = NULL
   WHERE created_at < now() - interval '2 years'
     AND (customer_phone IS NOT NULL OR message_text IS NOT NULL);
  GET DIAGNOSTICS v_returns = ROW_COUNT;

  RETURN jsonb_build_object(
    'email_bodies_wiped', v_email_bodies,
    'orders_anonymised', v_orders,
    'returns_anonymised', v_returns,
    'run_at', now()
  );
END;
$$;
REVOKE ALL ON FUNCTION public.purge_expired_data() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.purge_expired_data() TO authenticated, service_role;

-- ---- Anonymise one customer (admin action, by phone or email) ----
CREATE OR REPLACE FUNCTION public.anonymise_customer(p_phone text DEFAULT NULL, p_email text DEFAULT NULL)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_phone_norm text := NULL;
  v_email_norm text := NULL;
  v_order_ids uuid[];
  v_orders integer := 0;
  v_returns integer := 0;
  v_profiles integer := 0;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Admin only';
  END IF;
  IF (p_phone IS NULL OR btrim(p_phone) = '') AND (p_email IS NULL OR btrim(p_email) = '') THEN
    RAISE EXCEPTION 'Give a phone number or an email address';
  END IF;

  IF p_phone IS NOT NULL AND btrim(p_phone) <> '' THEN
    v_phone_norm := regexp_replace(btrim(p_phone), '[^0-9]', '', 'g');
    IF v_phone_norm ~ '^0(3[0-9]{9})$' THEN
      v_phone_norm := '92' || substr(v_phone_norm, 2);
    END IF;
  END IF;
  IF p_email IS NOT NULL AND btrim(p_email) <> '' THEN
    v_email_norm := lower(btrim(p_email));
  END IF;

  SELECT array_agg(id) INTO v_order_ids
    FROM public.orders o
   WHERE (v_phone_norm IS NOT NULL
            AND o.customer_phone IS NOT NULL
            AND CASE
                  WHEN regexp_replace(o.customer_phone, '[^0-9]', '', 'g') ~ '^0(3[0-9]{9})$'
                    THEN '92' || substr(regexp_replace(o.customer_phone, '[^0-9]', '', 'g'), 2)
                  ELSE regexp_replace(o.customer_phone, '[^0-9]', '', 'g')
                END = v_phone_norm)
      OR (v_email_norm IS NOT NULL
            AND o.customer_email IS NOT NULL
            AND lower(btrim(o.customer_email)) = v_email_norm);

  IF v_order_ids IS NOT NULL THEN
    UPDATE public.orders
       SET customer_name = '(deleted)',
           customer_phone = NULL,
           customer_email = NULL,
           shipping_address = NULL,
           notes = NULL
     WHERE id = ANY (v_order_ids);
    GET DIAGNOSTICS v_orders = ROW_COUNT;

    UPDATE public.order_returns
       SET customer_name = '(deleted)',
           customer_phone = NULL,
           message_text = NULL
     WHERE order_id = ANY (v_order_ids)
        OR (v_phone_norm IS NOT NULL
              AND customer_phone IS NOT NULL
              AND CASE
                    WHEN regexp_replace(customer_phone, '[^0-9]', '', 'g') ~ '^0(3[0-9]{9})$'
                      THEN '92' || substr(regexp_replace(customer_phone, '[^0-9]', '', 'g'), 2)
                    ELSE regexp_replace(customer_phone, '[^0-9]', '', 'g')
                  END = v_phone_norm);
    GET DIAGNOSTICS v_returns = ROW_COUNT;

    UPDATE public.profiles
       SET full_name = '(deleted)',
           phone = NULL,
           address = NULL,
           city = NULL
     WHERE user_id IN (SELECT user_id FROM public.orders WHERE id = ANY (v_order_ids) AND user_id IS NOT NULL);
    GET DIAGNOSTICS v_profiles = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object(
    'orders_anonymised', v_orders,
    'returns_anonymised', v_returns,
    'profiles_anonymised', v_profiles
  );
END;
$$;
REVOKE ALL ON FUNCTION public.anonymise_customer(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.anonymise_customer(text, text) TO authenticated, service_role;

-- ---- Order-confirmation trigger: log failures instead of swallowing ----
-- Same body as 20261203094000_order_confirmation_email.sql, except the
-- EXCEPTION block now records the failure (Admin > Emails shows it as a
-- 'failed' order_confirmation row; email_trigger_failures keeps the
-- detail) and raises a WARNING — the order itself still never breaks.
CREATE OR REPLACE FUNCTION public.notify_order_confirmation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pgmq
AS $$
DECLARE
  v_email text;
  v_name text;
  v_msg_id text;
  v_subject text;
  v_html text;
  v_text text;
  v_items_html text := '';
  v_items_text text := '';
  v_has_items boolean := false;
  r record;
  v_money text;
BEGIN
  v_email := NULLIF(btrim(COALESCE(NEW.customer_email, '')), '');
  IF v_email IS NULL THEN
    RETURN NEW; -- email is optional at checkout; nothing to send to
  END IF;
  IF NEW.order_number IS NULL THEN
    RETURN NEW;
  END IF;

  v_name := NULLIF(btrim(COALESCE(NEW.customer_name, '')), '');
  v_msg_id := 'order-confirm-' || NEW.order_number;
  v_subject := 'Please confirm your Gen Z Storee order ' || NEW.order_number;

  BEGIN
    FOR r IN
      SELECT product_name, quantity,
             COALESCE(line_total, unit_price * quantity, 0) AS line_total
        FROM public.order_items
       WHERE order_id = NEW.id
       ORDER BY created_at ASC
    LOOP
      v_has_items := true;
      v_items_html := v_items_html ||
        '<tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;">' ||
        public.html_escape(r.product_name) || '</td>' ||
        '<td style="padding:8px 0;border-bottom:1px solid #eeeeee;text-align:center;">x ' || r.quantity || '</td>' ||
        '<td style="padding:8px 0;border-bottom:1px solid #eeeeee;text-align:right;">Rs ' || to_char(r.line_total, 'FM999,999,999') || '</td></tr>';
      v_items_text := v_items_text ||
        '- ' || r.product_name || ' x ' || r.quantity || ' - Rs ' || to_char(r.line_total, 'FM999,999,999') || E'\n';
    END LOOP;

    IF NOT v_has_items THEN
      v_items_html := '<tr><td style="padding:8px 0;border-bottom:1px solid #eeeeee;">' ||
        public.html_escape(NEW.product_name) || '</td>' ||
        '<td style="padding:8px 0;border-bottom:1px solid #eeeeee;text-align:center;">x 1</td>' ||
        '<td style="padding:8px 0;border-bottom:1px solid #eeeeee;text-align:right;">Rs ' || to_char(COALESCE(NEW.total, 0), 'FM999,999,999') || '</td></tr>';
      v_items_text := '- ' || NEW.product_name || ' - Rs ' || to_char(COALESCE(NEW.total, 0), 'FM999,999,999') || E'\n';
    END IF;

    v_money := 'Rs ' || to_char(COALESCE(NEW.total, 0), 'FM999,999,999');

    v_text := 'Assalam-o-Alaikum ' || COALESCE(v_name, 'customer') || ',' || E'\n\n' ||
      'Thank you - your order ' || NEW.order_number || ' is received. Here is what you ordered:' || E'\n\n' ||
      v_items_text ||
      E'\nTotal: ' || v_money || ' - Cash on Delivery' || E'\n' ||
      'Delivery across Pakistan in 3-5 days.' || E'\n\n' ||
      'Please reply to this email, or WhatsApp us on 03263820112:' || E'\n' ||
      '1 - to CONFIRM your order' || E'\n' ||
      '2 - to CHANGE the delivery address' || E'\n' ||
      '3 - to CANCEL your order' || E'\n\n' ||
      'We only place your order with our supplier after you confirm - nothing is dispatched before that. ' ||
      'Please confirm within 12 hours - if we do not hear from you, we will NOT dispatch your order; we will send you a reminder, and your order is only placed once you confirm.' || E'\n\n' ||
      'Changed your mind? Message us on WhatsApp 03263820112 or email Supportgenz@gmail.com with your order number. ' ||
      'Changes and cancellations are free before you confirm your order. After confirmation but before dispatch, message us and we will try to stop or change it. ' ||
      'After dispatch, our 7-day return policy applies - see the Return Policy on genzstoree.site.' || E'\n\n' ||
      'Thank you for shopping with Gen Z Storee.' || E'\n' ||
      'genzstoree.site - Supportgenz@gmail.com - WhatsApp 03263820112';

    v_html := '<div style="font-family:Arial,sans-serif;color:#222222;max-width:560px;margin:0 auto;">' ||
      '<div style="background:#1DB9A6;color:#ffffff;padding:16px 20px;border-radius:8px 8px 0 0;"><strong style="font-size:18px;">Gen Z Storee</strong></div>' ||
      '<div style="border:1px solid #eeeeee;border-top:none;padding:20px;border-radius:0 0 8px 8px;">' ||
      '<p>Assalam-o-Alaikum ' || public.html_escape(COALESCE(v_name, 'customer')) || ',</p>' ||
      '<p>Thank you - your order <strong>' || public.html_escape(NEW.order_number) || '</strong> is received. Here is what you ordered:</p>' ||
      '<table style="width:100%;border-collapse:collapse;font-size:14px;">' || v_items_html || '</table>' ||
      '<p><strong>Total: ' || v_money || ' - Cash on Delivery</strong><br/>Delivery across Pakistan in 3-5 days.</p>' ||
      '<div style="background:#f4fbf9;border:1px solid #bfe8e0;border-radius:8px;padding:14px 16px;margin:16px 0;">' ||
      '<p style="margin:0 0 8px;"><strong>Please reply to this email, or WhatsApp us on 03263820112:</strong></p>' ||
      '<p style="margin:0;"><strong>1</strong> - to CONFIRM your order<br/><strong>2</strong> - to CHANGE the delivery address<br/><strong>3</strong> - to CANCEL your order</p></div>' ||
      '<p>We only place your order with our supplier after you confirm - nothing is dispatched before that. Please confirm within 12 hours - if we do not hear from you, we will NOT dispatch your order; we will send you a reminder, and your order is only placed once you confirm.</p>' ||
      '<p>Changed your mind? Message us on WhatsApp 03263820112 or email Supportgenz@gmail.com with your order number. Changes and cancellations are free before you confirm your order. After confirmation but before dispatch, message us and we will try to stop or change it. After dispatch, our 7-day return policy applies - see the Return Policy on genzstoree.site.</p>' ||
      '<p style="color:#888888;font-size:12px;">Thank you for shopping with Gen Z Storee.<br/>genzstoree.site - Supportgenz@gmail.com - WhatsApp 03263820112</p>' ||
      '</div></div>';

    INSERT INTO public.email_send_log (message_id, template_name, recipient_email, status, subject, body_html, body_text)
    VALUES (v_msg_id, 'order_confirmation', v_email, 'pending', v_subject, v_html, v_text);

    PERFORM public.enqueue_email('transactional_emails', jsonb_build_object(
      'message_id', v_msg_id,
      'idempotency_key', v_msg_id,
      'to', v_email,
      'from', 'Gen Z Storee <noreply@notify.genzstoree.site>',
      'reply_to', 'Supportgenz@gmail.com',
      'sender_domain', 'notify.genzstoree.site',
      'subject', v_subject,
      'html', v_html,
      'text', v_text,
      'purpose', 'transactional',
      'label', 'order_confirmation',
      'queued_at', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
    ));
  EXCEPTION WHEN OTHERS THEN
    -- An email failure must never break the order — but it must no
    -- longer disappear silently. Record it where the admin can see it
    -- (Admin > Emails shows the 'failed' row) and in the failures
    -- table, and warn in the logs. This block itself is guarded so a
    -- logging failure still cannot break the order.
    BEGIN
      RAISE WARNING 'order confirmation email failed for order % (%): %', NEW.order_number, v_email, SQLERRM;
      INSERT INTO public.email_send_log (message_id, template_name, recipient_email, status, error_message)
      VALUES (v_msg_id, 'order_confirmation', v_email, 'failed',
              left('Confirmation email failed before sending: ' || SQLERRM, 1000));
      INSERT INTO public.email_trigger_failures (order_id, order_number, error_message)
      VALUES (NEW.id, NEW.order_number, left(SQLERRM, 1000));
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END;

  RETURN NEW;
END;
$$;
