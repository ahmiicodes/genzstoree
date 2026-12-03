-- Apply when database migrations are allowed.
-- Keeps the existing order-confirmation behavior and changes only its sender domain.
DO $fix_sender$
DECLARE
  v_definition text;
BEGIN
  SELECT pg_get_functiondef(p.oid)
    INTO v_definition
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
   WHERE n.nspname = 'public'
     AND p.proname = 'notify_order_confirmation'
     AND pg_get_function_identity_arguments(p.oid) = '';

  IF v_definition IS NULL THEN
    RAISE EXCEPTION 'public.notify_order_confirmation() was not found';
  END IF;

  v_definition := replace(v_definition, 'notify.www.genzstoree.site', 'notify.genzstoree.site');
  EXECUTE v_definition;
END
$fix_sender$;
