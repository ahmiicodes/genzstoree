-- Gen Z Storee admin control room (2026-12-02)
-- Order workflow timeline, returns log, confirmation tracking,
-- Markaz stock verification and per-product return terms.
-- Reseller model: Markaz holds stock, ships and collects COD cash.
-- Nothing here touches the storefront or any live product data.

-- ------------------------------------------------------------------
-- orders: workflow bookkeeping columns
-- ------------------------------------------------------------------
alter table public.orders
  add column if not exists expected_delivery_date date,
  add column if not exists delivered_at timestamptz,
  add column if not exists cancel_reason text,
  add column if not exists confirmation_sent_at timestamptz,
  add column if not exists confirmation_reminder_at timestamptz,
  add column if not exists confirmation_last_call_at timestamptz;

comment on column public.orders.expected_delivery_date is
  'Date Markaz is expected to deliver (set when the Markaz order is placed / shipped).';
comment on column public.orders.delivered_at is
  'When the parcel was delivered — the 7-day Markaz return window runs from this date.';
comment on column public.orders.cancel_reason is
  'Reason for cancellation / refusal, recorded at the time it happens.';

-- ------------------------------------------------------------------
-- products: Markaz stock verification + return terms (from the listing)
-- ------------------------------------------------------------------
alter table public.products
  add column if not exists markaz_stock_status text not null default 'unknown',
  add column if not exists markaz_stock_checked_at timestamptz,
  add column if not exists markaz_stock_qty integer,
  add column if not exists returnable boolean not null default true,
  add column if not exists return_window_days integer not null default 7;

comment on column public.products.markaz_stock_status is
  'Last verified Markaz availability: unknown | in_stock | low | out_of_stock | unavailable. Updated by hand in the admin panel after checking the Markaz listing — never guessed.';
comment on column public.products.return_window_days is
  'Return window in days from delivery, exactly as the Markaz listing promises (7 for all live products).';

-- ------------------------------------------------------------------
-- order_events: the full timeline for one order
-- event_type values: placed, confirmation_prepared, confirmation_sent,
-- confirmation_reminder, confirmation_last_call, customer_confirmed,
-- address_changed, markaz_placed, shipped, delivered, cod_collected,
-- payout_received, closed, cancelled, refused, returned, note
-- ------------------------------------------------------------------
create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  event_type text not null,
  note text,
  created_at timestamptz not null default now()
);

create index if not exists order_events_order_id_idx
  on public.order_events (order_id, created_at desc);

alter table public.order_events enable row level security;

drop policy if exists "Admins can manage order events" on public.order_events;
create policy "Admins can manage order events" on public.order_events
  for all
  using (has_role(auth.uid(), 'admin'::app_role))
  with check (has_role(auth.uid(), 'admin'::app_role));

-- ------------------------------------------------------------------
-- order_returns: the return log (one row per return request)
-- ------------------------------------------------------------------
create table if not exists public.order_returns (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  customer_name text,
  customer_phone text,
  product_name text,
  reason text,
  -- The customer's own message, exactly as it arrived.
  message_at timestamptz,
  message_text text,
  markaz_return_status text not null default 'not_filed',
  markaz_return_reference text,
  pickup_status text not null default 'not_arranged',
  pickup_date date,
  outcome text,
  return_delivery_cost_pkr numeric,
  return_delivery_paid_by text,
  profit_reversed_pkr numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists order_returns_order_id_idx
  on public.order_returns (order_id, created_at desc);

alter table public.order_returns enable row level security;

drop policy if exists "Admins can manage order returns" on public.order_returns;
create policy "Admins can manage order returns" on public.order_returns
  for all
  using (has_role(auth.uid(), 'admin'::app_role))
  with check (has_role(auth.uid(), 'admin'::app_role));
