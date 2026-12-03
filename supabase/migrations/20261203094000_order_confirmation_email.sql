-- Order confirmation email (Gen Z Storee).
--
-- A deferred trigger on orders INSERT enqueues a formatted confirmation
-- email into the 'transactional_emails' pgmq queue. The queue is drained
-- every 5 seconds by the process-email-queue cron + edge function — the
-- same path the auth (magic-link) emails already use, so no new
-- infrastructure is needed.
--
-- The trigger is DEFERRABLE INITIALLY DEFERRED: it fires at the end of
-- the place_order transaction, after the order_items rows are visible,
-- so the item list in the email is complete.
--
-- HARD RULE (Gen, 2026-12-03): this email only ASKS for confirmation.
-- Nothing in this migration (or anywhere else) places a Markaz order,
-- confirms an order, or dispatches anything on a timer. The Markaz order
-- is placed only when the customer explicitly confirms (reply 1). If the
-- customer does not reply within 12 hours, no Markaz order is placed —
-- a reminder is sent instead (the admin panel's reminder / last-call
-- flow). An order whose customer never replies stays unconfirmed and is
-- eventually cancelled by the admin with a reason. It is never sent to
-- Markaz — the customer might just be busy.
--
-- The trigger function is SECURITY DEFINER (owner postgres — the same
-- owner as enqueue_email) and swallows its own errors, so an email
-- failure can never break a checkout. If the email fails, the order
-- still lands in the admin panel as unconfirmed and the confirmation
-- message can be sent by hand from WhatsApp.

-- HTML-escape helper for customer / product names inside the HTML body.
CREATE OR REPLACE FUNCTION public.html_escape(v text)
RETURNS text
LANGUAGE sql IMMUTABLE
AS $$
  SELECT replace(replace(replace(replace(COALESCE(v, ''), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'), '"', '&quot;');
$$;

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
      -- No order_items rows (e.g. an order created outside place_order):
      -- fall back to the order's own product name and total.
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

    -- Audit row first (same pattern as the auth hook), then enqueue.
    -- The audit row carries the exact subject + content the customer
    -- receives, so the admin Emails panel can show it (the processor's
    -- sent/failed/dlq rows do not carry the body).
    INSERT INTO public.email_send_log (message_id, template_name, recipient_email, status, subject, body_html, body_text)
    VALUES (v_msg_id, 'order_confirmation', v_email, 'pending', v_subject, v_html, v_text);

    -- idempotency_key is REQUIRED by the Lovable email API for app
    -- emails (purpose=transactional): without it the send fails with
    -- "Missing run_id or idempotency_key". The deterministic message_id
    -- doubles as the key, so a re-fire can never double-send.
    -- reply_to is supported by @lovable.dev/email-js: customer replies
    -- go to the support inbox instead of the noreply sender.
    PERFORM public.enqueue_email('transactional_emails', jsonb_build_object(
      'message_id', v_msg_id,
      'idempotency_key', v_msg_id,
      'to', v_email,
      'from', 'Gen Z Storee <noreply@notify.www.genzstoree.site>',
      'reply_to', 'Supportgenz@gmail.com',
      'sender_domain', 'notify.www.genzstoree.site',
      'subject', v_subject,
      'html', v_html,
      'text', v_text,
      'purpose', 'transactional',
      'label', 'order_confirmation',
      'queued_at', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"')
    ));
  EXCEPTION WHEN OTHERS THEN
    -- An email failure must never break the order. The admin panel still
    -- shows the order as unconfirmed and the confirmation message can be
    -- sent by hand from WhatsApp.
    NULL;
  END;

  RETURN NEW;
END;
$$;

-- Deferred: fires at the end of the place_order transaction, when the
-- order_items rows are already visible.
DROP TRIGGER IF EXISTS orders_confirmation_email ON public.orders;
CREATE CONSTRAINT TRIGGER orders_confirmation_email
  AFTER INSERT ON public.orders
  DEFERRABLE INITIALLY DEFERRED
  FOR EACH ROW EXECUTE FUNCTION public.notify_order_confirmation();
