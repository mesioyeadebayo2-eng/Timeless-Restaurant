-- TIMELESS RESTAURANT — Additive Migration 002: Dynamic Categories, Variations, Notifications & Storage Readiness
-- Run cleanly after 001_timeless_order_tracking.sql when connecting the official Supabase project.

-- 1. Menu Categories Table
create table if not exists public.menu_categories (
  id text primary key,
  slug text not null unique,
  name text not null,
  short_name text not null,
  roman text not null default '',
  description text,
  image text,
  sort_order integer not null default 0,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_menu_categories_sort on public.menu_categories (sort_order asc);

-- 2. Extend Menu Items for Archive Lifecycle
alter table public.menu_items
  add column if not exists archived boolean not null default false;

create index if not exists idx_menu_items_category_archived on public.menu_items (category_id, archived);

-- 3. Menu Variations / Portions Table
create table if not exists public.menu_variations (
  id text not null,
  menu_item_id text not null references public.menu_items(id) on delete cascade,
  name text not null,
  price_naira integer not null check (price_naira >= 0),
  available boolean not null default true,
  is_default boolean not null default false,
  sort_order integer not null default 0,
  primary key (menu_item_id, id)
);

-- 4. Historical Order Item Variation Snapshots & Multi-Pack Takeaway Quantity
alter table public.order_items
  add column if not exists variation_id text,
  add column if not exists variation_name text;

alter table public.orders
  add column if not exists takeaway_quantity integer not null default 0 check (takeaway_quantity >= 0);

-- 5. Expand Reservation Status Constraint & Status History Audit Table
alter table public.reservations
  drop constraint if exists reservations_status_check;

alter table public.reservations
  add constraint reservations_status_check
  check (status in ('PENDING', 'CONFIRMED', 'DECLINED', 'CANCELLED', 'COMPLETED'));

create table if not exists public.reservation_status_history (
  id uuid primary key default gen_random_uuid(),
  reservation_id uuid not null references public.reservations(id) on delete cascade,
  status text not null,
  actor text not null default 'System',
  note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_resv_history_resv_created
  on public.reservation_status_history (reservation_id, created_at asc);

-- 6. Admin Notification Records & Operational Push Subscriptions
create table if not exists public.admin_notifications (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('NEW_ORDER', 'NEW_RESERVATION')),
  target_id uuid not null,
  reference text not null,
  title text not null,
  summary text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_admin_notifications_created
  on public.admin_notifications (created_at desc);

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text,
  auth text,
  device_label text not null default 'Operational Device',
  created_at timestamptz not null default now()
);

-- 7. Update Verified Customer Order Tracking RPC to return variation snapshots cleanly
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
    'variationId', variation_id,
    'variationName', variation_name,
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
    'takeawayQuantity', v_order.takeaway_quantity,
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

-- 8. Row Level Security & Realtime Additions
alter table public.menu_categories enable row level security;
alter table public.menu_variations enable row level security;
alter table public.reservation_status_history enable row level security;
alter table public.admin_notifications enable row level security;
alter table public.push_subscriptions enable row level security;

create policy "Public read menu_categories"
  on public.menu_categories for select
  to anon, authenticated
  using (archived = false);

create policy "Public read menu_variations"
  on public.menu_variations for select
  to anon, authenticated
  using (true);

create policy "Admin full access menu_categories"
  on public.menu_categories for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access menu_variations"
  on public.menu_variations for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access reservation_status_history"
  on public.reservation_status_history for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access admin_notifications"
  on public.admin_notifications for all
  to authenticated
  using (true)
  with check (true);

create policy "Admin full access push_subscriptions"
  on public.push_subscriptions for all
  to authenticated
  using (true)
  with check (true);

-- Supabase Storage note: create bucket 'dish-images' (public read, authenticated admin write) when connecting Supabase.
alter publication supabase_realtime add table public.reservations;
alter publication supabase_realtime add table public.admin_notifications;
