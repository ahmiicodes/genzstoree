-- The Lovable email API requires an unsubscribe_token on transactional
-- sends (2026-12-03: order confirmations failed with 400
-- missing_unsubscribe, then 409 run_failed on retries with the same
-- idempotency key). One token per recipient, stored in
-- email_unsubscribe_tokens and reused so the same address keeps a stable
-- unsubscribe link. Applied live 2026-12-03 ~20:20 PKT.
CREATE OR REPLACE FUNCTION public.notify_order_confirmation()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pgmq'
AS $function$
DECLARE
  v_email text;
  v_name text;
  v_msg_id text;
  v_unsub_token text;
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

    -- Mint (or reuse) the recipient's unsubscribe token: required by the
    -- email API for transactional sends. A fresh UUID per address; the
    -- ON CONFLICT path reuses the existing token for repeat customers.
    INSERT INTO public.email_unsubscribe_tokens (token, email)
    VALUES (gen_random_uuid()::text, v_email)
    ON CONFLICT (email) DO NOTHING
    RETURNING token INTO v_unsub_token;
    IF v_unsub_token IS NULL THEN
      SELECT token INTO v_unsub_token
        FROM public.email_unsubscribe_tokens
       WHERE email = v_email;
    END IF;

    PERFORM public.enqueue_email('transactional_emails', jsonb_build_object(
      'message_id', v_msg_id,
      'idempotency_key', v_msg_id,
      'unsubscribe_token', v_unsub_token,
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
$function$
