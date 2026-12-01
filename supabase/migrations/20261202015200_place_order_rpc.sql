-- place_order: guest checkout in ONE atomic call.
-- Why a function: the storefront uses the anon key. Anon may INSERT orders
-- and order_items (policies), but `insert().select()` needs a SELECT policy
-- too, and a blanket anon SELECT on orders would expose every customer's
-- name, phone and address. So the order + its items are created inside this
-- SECURITY DEFINER function, which returns only the new order's id,
-- order_number and total. No customer data is readable by anon.
-- Found by the dummy test on 2026-12-02 (RLS error on the second attempt
-- after the missing-columns fix).

CREATE OR REPLACE FUNCTION public.place_order(order_data jsonb, items jsonb DEFAULT '[]'::jsonb)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_order public.orders%ROWTYPE;
  item jsonb;
BEGIN
  IF order_data IS NULL
     OR NULLIF(order_data->>'customer_name', '') IS NULL
     OR NULLIF(order_data->>'customer_phone', '') IS NULL
     OR NULLIF(order_data->>'product_name', '') IS NULL
     OR (order_data->>'total')::numeric IS NULL
     OR (order_data->>'total')::numeric <= 0 THEN
    RAISE EXCEPTION 'Invalid order data';
  END IF;

  INSERT INTO public.orders (
    product_id, product_name, product_price,
    customer_name, customer_phone, customer_email,
    country, currency, subtotal, total, shipping_total,
    shipping_address, status, payment_status, fulfillment_status,
    notes, user_id
  ) VALUES (
    (order_data->>'product_id')::uuid,
    order_data->>'product_name',
    order_data->>'product_price',
    order_data->>'customer_name',
    order_data->>'customer_phone',
    NULLIF(order_data->>'customer_email', ''),
    order_data->>'country',
    COALESCE(NULLIF(order_data->>'currency', ''), 'PKR'),
    (order_data->>'subtotal')::numeric,
    (order_data->>'total')::numeric,
    COALESCE((order_data->>'shipping_total')::numeric, 0),
    order_data->'shipping_address',
    COALESCE(NULLIF(order_data->>'status', ''), 'pending'),
    COALESCE(NULLIF(order_data->>'payment_status', ''), 'unpaid'),
    order_data->>'fulfillment_status',
    order_data->>'notes',
    (order_data->>'user_id')::uuid
  ) RETURNING * INTO new_order;

  FOR item IN SELECT * FROM jsonb_array_elements(COALESCE(items, '[]'::jsonb)) LOOP
    INSERT INTO public.order_items (
      order_id, product_id, product_name, product_image,
      unit_price, quantity, size, line_total, customization,
      markaz_serial, unit_cost_pkr, unit_price_pkr, unit_profit_pkr,
      bundle_tier, delivery_fee_pkr, cod_fee_pkr
    ) VALUES (
      new_order.id,
      (item->>'product_id')::uuid,
      item->>'product_name',
      item->>'product_image',
      (item->>'unit_price')::numeric,
      COALESCE((item->>'quantity')::integer, 1),
      item->>'size',
      (item->>'line_total')::numeric,
      item->'customization',
      item->>'markaz_serial',
      (item->>'unit_cost_pkr')::numeric,
      (item->>'unit_price_pkr')::numeric,
      (item->>'unit_profit_pkr')::numeric,
      (item->>'bundle_tier')::integer,
      (item->>'delivery_fee_pkr')::numeric,
      (item->>'cod_fee_pkr')::numeric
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
