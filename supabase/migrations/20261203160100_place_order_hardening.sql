-- place_order: hardened guest checkout (Dec 2026 security audit, C4/L3).
--
-- The old version trusted every price and status the browser sent:
-- Rs 1 orders, status='confirmed' (bypassing the 12-hour customer
-- confirmation gate at the data level), payment_status='paid', any
-- user_id, unlimited fake orders (each firing a confirmation email to
-- any address supplied). This version:
--
-- * Re-prices server-side from the products table (price + bundle
--   discount + cost/fee floor, exactly the storefront formula) and
--   REJECTS the order when the client's prices/total disagree by more
--   than Rs 1 (price changed, or tampered payload — refresh and retry).
-- * Forces status='pending', payment_status='unpaid',
--   fulfillment_status=NULL, currency='PKR'; ignores client user_id
--   (uses auth.uid() when the caller is signed in, else NULL).
-- * Rejects hidden / missing products; caps items (1-20) and quantity
--   (1-10 per line); truncates notes to 500 chars; rejects
--   customisation JSON over 2 KB.
-- * Validates the customer phone (Pakistani mobile 03XX-XXXXXXX /
--   +92 3XX-XXXXXXX, or an international E.164 number for digital
--   gifts) and the optional email.
-- * Per-phone rate limit: max 5 orders/hour per customer phone.
--
-- The return shape is unchanged ({id, order_number, total}) and the
-- deferred orders_confirmation_email trigger still fires at the end
-- of this transaction, so the confirmation email flow is untouched.

CREATE OR REPLACE FUNCTION public.place_order(order_data jsonb, items jsonb DEFAULT '[]'::jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name text;
  v_phone text;
  v_phone_digits text;
  v_phone_norm text;
  v_email text;
  v_notes text;
  v_product_name text;
  v_recent integer;
  v_item jsonb;
  v_item_count integer;
  v_qty integer;
  v_tier integer;
  v_prod record;
  v_selling numeric;
  v_pct numeric;
  v_discounted numeric;
  v_floor numeric;
  v_unit numeric;
  v_line numeric;
  v_client_unit numeric;
  v_client_line numeric;
  v_client_total numeric;
  v_subtotal numeric := 0;
  v_custom_text text;
  new_order public.orders%ROWTYPE;
BEGIN
  -- ---- Validate the customer fields ----
  v_name := NULLIF(btrim(COALESCE(order_data->>'customer_name', '')), '');
  IF v_name IS NULL OR length(v_name) < 2 THEN
    RAISE EXCEPTION 'Enter your full name';
  END IF;
  v_name := left(v_name, 120);

  v_phone := NULLIF(btrim(COALESCE(order_data->>'customer_phone', '')), '');
  IF v_phone IS NULL THEN
    RAISE EXCEPTION 'Enter a valid phone number';
  END IF;
  -- Normalise: digits only, then Pakistani mobile (03XX / +92 3XX) or an
  -- international number (8-15 digits) for digital-gift customers.
  v_phone_digits := regexp_replace(v_phone, '[^0-9]', '', 'g');
  IF v_phone_digits ~ '^92(3[0-9]{9})$' THEN
    v_phone_norm := v_phone_digits;
  ELSIF v_phone_digits ~ '^0(3[0-9]{9})$' THEN
    v_phone_norm := '92' || substr(v_phone_digits, 2);
  ELSIF length(v_phone_digits) BETWEEN 8 AND 15 THEN
    v_phone_norm := v_phone_digits;
  ELSE
    RAISE EXCEPTION 'Enter a valid phone number, e.g. 03XX-XXXXXXX';
  END IF;

  v_email := NULLIF(btrim(COALESCE(order_data->>'customer_email', '')), '');
  IF v_email IS NOT NULL AND v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
    RAISE EXCEPTION 'Enter a valid email address';
  END IF;

  v_product_name := NULLIF(btrim(COALESCE(order_data->>'product_name', '')), '');
  IF v_product_name IS NULL THEN
    RAISE EXCEPTION 'Invalid order data';
  END IF;

  -- Notes are free text: cap at 500 chars (never reject a real order
  -- for a long note — truncate instead).
  v_notes := left(NULLIF(order_data->>'notes', ''), 500);

  -- ---- Items: 1-20 lines, each a real, visible product ----
  IF items IS NULL OR jsonb_typeof(items) <> 'array' THEN
    RAISE EXCEPTION 'Invalid order data';
  END IF;
  v_item_count := jsonb_array_length(items);
  IF v_item_count < 1 OR v_item_count > 20 THEN
    RAISE EXCEPTION 'Invalid order data';
  END IF;

  -- ---- Per-phone rate limit: 5 orders/hour ----
  SELECT count(*) INTO v_recent
    FROM public.orders o
   WHERE o.created_at >= now() - interval '1 hour'
     AND o.customer_phone IS NOT NULL
     AND CASE
           WHEN regexp_replace(o.customer_phone, '[^0-9]', '', 'g') ~ '^92(3[0-9]{9})$'
             THEN regexp_replace(o.customer_phone, '[^0-9]', '', 'g')
           WHEN regexp_replace(o.customer_phone, '[^0-9]', '', 'g') ~ '^0(3[0-9]{9})$'
             THEN '92' || substr(regexp_replace(o.customer_phone, '[^0-9]', '', 'g'), 2)
           ELSE regexp_replace(o.customer_phone, '[^0-9]', '', 'g')
         END = v_phone_norm;
  IF v_recent >= 5 THEN
    RAISE EXCEPTION 'Too many orders from this phone number — please try again later';
  END IF;

  -- ---- Re-price every line from the catalogue; reject mismatches ----
  FOR v_item IN SELECT * FROM jsonb_array_elements(items) LOOP
    IF v_item->>'product_id' IS NULL THEN
      RAISE EXCEPTION 'Invalid order data';
    END IF;

    SELECT p.* INTO v_prod
      FROM public.products p
     WHERE p.id = (v_item->>'product_id')::uuid;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product not found — please refresh and try again';
    END IF;
    IF v_prod.is_hidden THEN
      RAISE EXCEPTION 'Product is not available — please refresh and try again';
    END IF;

    v_qty := COALESCE((v_item->>'quantity')::integer, 1);
    IF v_qty < 1 OR v_qty > 10 THEN
      RAISE EXCEPTION 'Invalid quantity';
    END IF;
    v_tier := COALESCE((v_item->>'bundle_tier')::integer, 1);
    IF v_tier NOT IN (1, 2, 3) THEN
      RAISE EXCEPTION 'Invalid bundle';
    END IF;

    -- Customisation JSON is capped at 2 KB (it can hold personalisation
    -- text; it must not become an unbounded blob).
    IF v_item ? 'customization' AND v_item->'customization' IS NOT NULL THEN
      v_custom_text := (v_item->'customization')::text;
      IF octet_length(v_custom_text) > 2048 THEN
        RAISE EXCEPTION 'Customisation is too large';
      END IF;
    END IF;

    -- Server-side unit price: catalogue price, bundle discount, and the
    -- margin floor (cost + delivery + COD) — the same formula the
    -- storefront uses, so a legit client always agrees with it.
    v_selling := NULLIF(regexp_replace(COALESCE(v_prod.price, ''), '[^0-9.]', '', 'g'), '')::numeric;
    IF v_selling IS NULL OR v_selling <= 0 THEN
      RAISE EXCEPTION 'Product price is not set — please contact support';
    END IF;
    v_pct := CASE v_tier
      WHEN 2 THEN COALESCE(v_prod.bundle_2_discount_pct, 5)
      WHEN 3 THEN COALESCE(v_prod.bundle_3_discount_pct, 10)
      ELSE 0 END;
    v_discounted := v_selling * (1 - v_pct / 100.0);
    v_floor := CASE WHEN v_prod.markaz_cost_pkr IS NOT NULL
      THEN v_prod.markaz_cost_pkr
         + COALESCE(v_prod.delivery_fee_pkr, 165)
         + COALESCE(v_prod.cod_fee_pkr, 50)
      ELSE NULL END;
    v_unit := ROUND(GREATEST(v_discounted, COALESCE(v_floor, 0)), 2);
    v_line := ROUND(v_unit * v_qty, 2);

    -- Reject a tampered (or stale) client price instead of trusting it.
    v_client_unit := NULLIF((v_item->>'unit_price'), '')::numeric;
    IF v_client_unit IS NOT NULL AND abs(v_client_unit - v_unit) > 1 THEN
      RAISE EXCEPTION 'Price changed for % — please refresh and try again', v_prod.name;
    END IF;
    v_client_line := NULLIF((v_item->>'line_total'), '')::numeric;
    IF v_client_line IS NOT NULL AND abs(v_client_line - v_line) > 1 THEN
      RAISE EXCEPTION 'Price changed for % — please refresh and try again', v_prod.name;
    END IF;

    v_subtotal := v_subtotal + v_line;
  END LOOP;

  -- The client total must match the server total (Rs 1 tolerance for
  -- rounding); otherwise the payload was tampered with or is stale.
  v_client_total := NULLIF((order_data->>'total'), '')::numeric;
  IF v_client_total IS NOT NULL AND abs(v_client_total - v_subtotal) > 1 THEN
    RAISE EXCEPTION 'Order total does not match our prices — please refresh and try again';
  END IF;

  -- ---- Insert the order: status/payment/fulfilment are forced ----
  INSERT INTO public.orders (
    product_id, product_name, product_price,
    customer_name, customer_phone, customer_email,
    country, currency, subtotal, total, shipping_total,
    shipping_address, status, payment_status, fulfillment_status,
    notes, user_id
  ) VALUES (
    CASE WHEN v_item_count = 1
      THEN (items->0->>'product_id')::uuid ELSE NULL END,
    CASE WHEN v_item_count = 1
      THEN (SELECT name FROM public.products WHERE id = (items->0->>'product_id')::uuid)
           || CASE WHEN COALESCE((items->0->>'bundle_tier')::integer, 1) > 1
                   THEN ' — Buy ' || (items->0->>'bundle_tier')::integer ELSE '' END
      ELSE left(v_product_name, 200) END,
    to_char(v_subtotal, 'FM999999990.00'),
    v_name,
    v_phone,
    v_email,
    COALESCE(NULLIF(order_data->>'country', ''), 'Pakistan'),
    'PKR',
    v_subtotal,
    v_subtotal,
    0,
    order_data->'shipping_address',
    'pending',
    'unpaid',
    NULL,
    v_notes,
    auth.uid()
  ) RETURNING * INTO new_order;

  -- ---- Insert the lines with server-computed prices/costs ----
  FOR v_item IN SELECT * FROM jsonb_array_elements(items) LOOP
    SELECT p.* INTO v_prod
      FROM public.products p
     WHERE p.id = (v_item->>'product_id')::uuid;

    v_qty := COALESCE((v_item->>'quantity')::integer, 1);
    v_tier := COALESCE((v_item->>'bundle_tier')::integer, 1);
    v_selling := NULLIF(regexp_replace(COALESCE(v_prod.price, ''), '[^0-9.]', '', 'g'), '')::numeric;
    v_pct := CASE v_tier
      WHEN 2 THEN COALESCE(v_prod.bundle_2_discount_pct, 5)
      WHEN 3 THEN COALESCE(v_prod.bundle_3_discount_pct, 10)
      ELSE 0 END;
    v_discounted := v_selling * (1 - v_pct / 100.0);
    v_floor := CASE WHEN v_prod.markaz_cost_pkr IS NOT NULL
      THEN v_prod.markaz_cost_pkr
         + COALESCE(v_prod.delivery_fee_pkr, 165)
         + COALESCE(v_prod.cod_fee_pkr, 50)
      ELSE NULL END;
    v_unit := ROUND(GREATEST(v_discounted, COALESCE(v_floor, 0)), 2);
    v_line := ROUND(v_unit * v_qty, 2);

    INSERT INTO public.order_items (
      order_id, product_id, product_name, product_image,
      unit_price, quantity, size, line_total, customization,
      markaz_serial, unit_cost_pkr, unit_price_pkr, unit_profit_pkr,
      bundle_tier, delivery_fee_pkr, cod_fee_pkr
    ) VALUES (
      new_order.id,
      v_prod.id,
      v_prod.name,
      v_prod.image,
      v_unit,
      v_qty,
      left(NULLIF(v_item->>'size', ''), 50),
      v_line,
      CASE WHEN v_item ? 'customization' THEN v_item->'customization' ELSE NULL END,
      v_prod.markaz_serial,
      v_prod.markaz_cost_pkr,
      v_unit,
      CASE WHEN v_prod.markaz_cost_pkr IS NOT NULL
        THEN v_unit - v_prod.markaz_cost_pkr
             - COALESCE(v_prod.delivery_fee_pkr, 165)
             - COALESCE(v_prod.cod_fee_pkr, 50)
        ELSE NULL END,
      v_tier,
      COALESCE(v_prod.delivery_fee_pkr, 165),
      COALESCE(v_prod.cod_fee_pkr, 50)
    );
  END LOOP;

  RETURN jsonb_build_object(
    'id', new_order.id,
    'order_number', new_order.order_number,
    'total', new_order.total
  );
END;
$$;

REVOKE ALL ON FUNCTION public.place_order(jsonb, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.place_order(jsonb, jsonb) TO anon, authenticated;
