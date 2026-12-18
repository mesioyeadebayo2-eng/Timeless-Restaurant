-- TIMELESS RESTAURANT — Unified Menu, Ordering, Tracking & Reservations Schema
-- Status: Prepared for future official Supabase activation (do not connect unrelated projects)

create extension if not exists pgcrypto;

-- 1. Menu Items
create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  category_id text not null,
  price_naira integer not null check (price_naira >= 0),
  image text,
  available boolean not null default true,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Store Settings (singleton configuration row id = 'default')
create table if not exists public.store_settings (
  id text primary key default 'default',
  takeaway_fee_enabled boolean not null default false,
  takeaway_fee_naira integer not null default 300 check (takeaway_fee_naira >= 0),
  delivery_fee_naira integer check (delivery_fee_naira is null or delivery_fee_naira >= 0),
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id, takeaway_fee_enabled, takeaway_fee_naira, delivery_fee_naira)
values ('default', false, 300, null)
on conflict (id) do nothing;

-- 3. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  tracking_token text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null default '',
  fulfillment_type text not null check (fulfillment_type in ('pickup', 'delivery')),
  delivery_address text not null default '',
  notes text not null default '',
  subtotal_naira integer not null check (subtotal_naira >= 0),
  takeaway_fee_naira integer not null default 0 check (takeaway_fee_naira >= 0),
  delivery_fee_naira integer check (delivery_fee_naira is null or delivery_fee_naira >= 0),
  total_naira integer not null check (total_naira >= 0),
  payment_status text not null default 'UNPAID' check (payment_status in ('UNPAID', 'PENDING', 'PAID', 'FAILED')),
  payment_reference text,
  order_status text not null default 'PENDING_CONFIRMATION' check (
    order_status in (
      'PENDING_CONFIRMATION',
      'CONFIRMED',
      'PREPARING',
      'READY',
      'OUT_FOR_DELIVERY',
      'DELIVERED',
      'COLLECTED',
      'COMPLETED',
      'CANCELLED',
      'REJECTED'
    )
  ),
  estimated_time_note text,
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_reference on public.orders (reference);
create index if not exists idx_orders_status_created on public.orders (order_status, created_at desc);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- 4. Order Line Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  item_id text not null,
  name text not null,
  unit_price_naira integer not null check (unit_price_naira >= 0),
  quantity integer not null check (quantity > 0),
  line_total_naira integer not null check (line_total_naira >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- 5. Order Status Audit History
create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  actor text not null default 'System',
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_order_history_order_created on public.order_status_history (order_id, created_at asc);

-- 6. Reservations
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique,
  name text not null,
  email text not null,
  phone text not null,
  preferred_date text not null,
  preferred_time text not null,
  guests text not null,
  message text not null default '',
  status text not null default 'PENDING' check (status in ('PENDING', 'CONFIRMED', 'DECLINED')),
  email_sent boolean not null default false,
  decision_reason text,
  decision_email_sent boolean,
  decision_updated_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_reservations_created on public.reservations (created_at desc);

-- 7. Privacy-Safe Aggregate Analytics
create table if not exists public.analytics_counters (
  metric_key text primary key,
  metric_count bigint not null default 0,
  updated_at timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

alter table public.menu_items enable row level security;
alter table public.store_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.reservations enable row level security;
alter table public.analytics_counters enable row level security;

-- Public read access for storefront catalogue & settings
create policy "Public read menu_items"
  on public.menu_items for select
  to anon, authenticated
  using (true);

create policy "Public read store_settings"
  on public.store_settings for select
  to anon, authenticated
  using (true);

-- Authenticated staff/admin access (extend with role claim if customer accounts are added later)
create policy "Admin full access orders"
  on public.orders for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access order_items"
  on public.order_items for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access order_status_history"
  on public.order_status_history for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access reservations"
  on public.reservations for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access menu_items"
  on public.menu_items for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access store_settings"
  on public.store_settings for all
  to authenticated
  using (true)
  with check (true);

-- Verified customer tracking RPC (prevents anonymous table enumeration of orders)
create or replace function public.get_verified_order_tracking(
  p_reference text,
  p_token text default null,
  p_phone text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_items jsonb;
  v_history jsonb;
  v_norm_input text;
  v_norm_stored text;
begin
  select * into v_order
  from public.orders
  where upper(reference) = upper(trim(p_reference))
  limit 1;

  if not found then
    return null;
  end if;

  if p_token is not null and length(trim(p_token)) > 0 then
    if v_order.tracking_token <> trim(p_token) then
      return null;
    end if;
  elsif p_phone is not null and length(trim(p_phone)) > 0 then
    v_norm_input := right(regexp_replace(p_phone, '\D', '', 'g'), 10);
    v_norm_stored := right(regexp_replace(v_order.customer_phone, '\D', '', 'g'), 10);
    if length(v_norm_input) < 7 or v_norm_input <> v_norm_stored then
      return null;
    end if;
  else
    return null;
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'itemId', item_id,
    'name', name,
    'unitPriceNaira', unit_price_naira,
    'quantity', quantity,
    'lineTotalNaira', line_total_naira
  )), '[]'::jsonb)
  into v_items
  from public.order_items
  where order_id = v_order.id;

  select coalesce(jsonb_agg(jsonb_build_object(
    'status', status,
    'timestamp', created_at,
    'actor', actor,
    'note', note
  ) order by created_at asc), '[]'::jsonb)
  into v_history
  from public.order_status_history
  where order_id = v_order.id;

  return jsonb_build_object(
    'reference', v_order.reference,
    'createdAt', v_order.created_at,
    'updatedAt', v_order.updated_at,
    'customerName', v_order.customer_name,
    'fulfillmentType', v_order.fulfillment_type,
    'deliveryAddress', v_order.delivery_address,
    'notes', v_order.notes,
    'items', v_items,
    'subtotalNaira', v_order.subtotal_naira,
    'takeawayFeeNaira', v_order.takeaway_fee_naira,
    'deliveryFeeNaira', v_order.delivery_fee_naira,
    'totalNaira', v_order.total_naira,
    'paymentStatus', v_order.payment_status,
    'paymentReference', v_order.payment_reference,
    'orderStatus', v_order.order_status,
    'estimatedTimeNote', v_order.estimated_time_note,
    'rejectionReason', v_order.rejection_reason,
    'statusHistory', v_history
  );
end;
$$;

grant execute on function public.get_verified_order_tracking(text, text, text) to anon, authenticated;

-- Enable Supabase Realtime on order tables for instant dashboard & tracking subscriptions
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.order_status_history;
