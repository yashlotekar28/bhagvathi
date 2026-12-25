-- =============================================================================
-- BHAGVATHI — Multi-Subadmin Storefront Schema & Strict Row Level Security
-- =============================================================================
-- Run this migration in Supabase SQL Editor.
-- Architecture:
--   • Primary store (/) — orders attributed to subadmin_id = NULL (Main Admin)
--   • Subadmin links (/s/:slug) — same master catalog, attributed to subadmin_id
--   • Main Admin manages ALL products, subadmins, and views ALL sales & customers
--   • Subadmin views ONLY their own orders & their own customers (enforced by RLS)
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. PROFILES (Main Admin & Subadmins linked to auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('main_admin', 'subadmin')) default 'subadmin',
  full_name text not null,
  email text not null unique,
  slug text unique, -- Required for subadmins (URL: /s/<slug>)
  whatsapp_phone text not null default '',
  city text default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint subadmin_slug_format check (
    slug is null or slug ~ '^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$'
  )
);

-- Public-safe view of active subadmin storefront info (no emails / private fields)
create or replace view public.public_subadmins as
select id, full_name, slug, whatsapp_phone, city, is_active
from public.profiles
where role = 'subadmin' and is_active = true and slug is not null;

-- Helper functions for RLS (SECURITY DEFINER avoids recursive RLS evaluation)
create or replace function public.is_main_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'main_admin' and is_active = true
  );
$$;

create or replace function public.is_active_subadmin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'subadmin' and is_active = true
  );
$$;

-- 2. STORE SETTINGS (single row)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  brand_name_en text not null default 'Bhagvathi',
  brand_name_hi text not null default 'भगवथी',
  tagline_en text not null default 'Pure farm-fresh ghee, eggs, haldi & daily essentials.',
  tagline_hi text not null default 'शुद्ध घी, देसी अंडे, हल्दी और रोज़मर्रा के ताज़ा उत्पाद।',
  main_whatsapp text not null default '919876543210',
  contact_email text not null default 'care@bhagvathi.in',
  contact_city_en text not null default 'Pune, Maharashtra',
  contact_city_hi text not null default 'पुणे, महाराष्ट्र',
  free_shipping_threshold numeric(10, 2) not null default 999,
  shipping_fee numeric(10, 2) not null default 60,
  upi_id text not null default 'bhagvathi@upi',
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- 3. CATEGORIES (Bilingual EN/HI)
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_hi text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. PRODUCTS (Master catalog managed ONLY by Main Admin)
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories (id) on delete set null,
  slug text not null unique,
  name_en text not null,
  name_hi text not null,
  short_desc_en text not null default '',
  short_desc_hi text not null default '',
  description_en text not null default '',
  description_hi text not null default '',
  origin_en text not null default '',
  origin_hi text not null default '',
  image_url text not null default '',
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. PRODUCT VARIANTS (Pack sizes / prices)
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label_en text not null,
  label_hi text not null,
  price numeric(10, 2) not null check (price >= 0),
  mrp numeric(10, 2) check (mrp is null or mrp >= price),
  stock_qty integer not null default 100 check (stock_qty >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 6. CUSTOMERS (STRICTLY SCOPED BY subadmin_id)
-- NULL subadmin_id = Main Admin direct customer.
-- Note: Same phone under two different subadmins creates two SEPARATE customer rows
-- so no subadmin can ever see another subadmin's customer data.
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  subadmin_id uuid references public.profiles (id) on delete set null,
  full_name text not null,
  phone text not null,
  address_line text not null default '',
  city text not null default '',
  state text not null default '',
  pin_code text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists customers_scope_phone_uidx
  on public.customers (coalesce(subadmin_id, '00000000-0000-0000-0000-000000000000'::uuid), phone);

-- 7. ORDERS (Attributed to subadmin_id or NULL for Main Admin direct)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  subadmin_id uuid references public.profiles (id) on delete set null,
  customer_id uuid references public.customers (id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  address_line text not null,
  city text not null,
  state text not null,
  pin_code text not null,
  notes text not null default '',
  payment_method text not null check (payment_method in ('cod', 'upi', 'whatsapp')) default 'whatsapp',
  status text not null check (status in ('new', 'confirmed', 'completed', 'cancelled')) default 'new',
  subtotal numeric(10, 2) not null default 0,
  shipping_fee numeric(10, 2) not null default 0,
  total_amount numeric(10, 2) not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. ORDER ITEMS (Immutable snapshot at order time)
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  variant_id uuid references public.product_variants (id) on delete set null,
  product_name_en text not null,
  product_name_hi text not null,
  variant_label_en text not null,
  variant_label_hi text not null,
  unit_price numeric(10, 2) not null,
  quantity integer not null check (quantity > 0),
  line_total numeric(10, 2) not null
);

-- Indexes for fast dashboards
create index if not exists idx_orders_subadmin_created on public.orders (subadmin_id, created_at desc);
create index if not exists idx_customers_subadmin on public.customers (subadmin_id);
create index if not exists idx_order_items_order on public.order_items (order_id);
create index if not exists idx_variants_product on public.product_variants (product_id);

-- Updated-at trigger helper
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists trg_products_updated on public.products;
create trigger trg_products_updated before update on public.products for each row execute function public.touch_updated_at();
drop trigger if exists trg_customers_updated on public.customers;
create trigger trg_customers_updated before update on public.customers for each row execute function public.touch_updated_at();
drop trigger if exists trg_orders_updated on public.orders;
create trigger trg_orders_updated before update on public.orders for each row execute function public.touch_updated_at();

-- =============================================================================
-- ROW LEVEL SECURITY (STRICT ISOLATION)
-- =============================================================================
alter table public.profiles enable row level security;
alter table public.store_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Profiles: Main Admin sees/manages all; Subadmin sees/updates only their own basic row
create policy "profiles_select_self_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_main_admin());
create policy "profiles_admin_all" on public.profiles
  for all using (public.is_main_admin()) with check (public.is_main_admin());

-- Store settings: public read, Main Admin write
create policy "settings_public_read" on public.store_settings for select using (true);
create policy "settings_admin_write" on public.store_settings
  for all using (public.is_main_admin()) with check (public.is_main_admin());

-- Categories: public read, Main Admin write
create policy "categories_public_read" on public.categories for select using (true);
create policy "categories_admin_write" on public.categories
  for all using (public.is_main_admin()) with check (public.is_main_admin());

-- Products: public sees active; Main Admin sees & writes all; Subadmin can read active
create policy "products_read" on public.products
  for select using (is_active = true or public.is_main_admin());
create policy "products_admin_write" on public.products
  for all using (public.is_main_admin()) with check (public.is_main_admin());

-- Variants: public sees active; Main Admin sees & writes all
create policy "variants_read" on public.product_variants
  for select using (is_active = true or public.is_main_admin());
create policy "variants_admin_write" on public.product_variants
  for all using (public.is_main_admin()) with check (public.is_main_admin());

-- Customers: STRICT ISOLATION — Subadmin sees ONLY subadmin_id = auth.uid()
create policy "customers_admin_all" on public.customers
  for all using (public.is_main_admin()) with check (public.is_main_admin());
create policy "customers_subadmin_own" on public.customers
  for select using (public.is_active_subadmin() and subadmin_id = auth.uid());

-- Orders: STRICT ISOLATION — Subadmin sees & updates status ONLY on subadmin_id = auth.uid()
create policy "orders_admin_all" on public.orders
  for all using (public.is_main_admin()) with check (public.is_main_admin());
create policy "orders_subadmin_select_own" on public.orders
  for select using (public.is_active_subadmin() and subadmin_id = auth.uid());
create policy "orders_subadmin_update_own" on public.orders
  for update using (public.is_active_subadmin() and subadmin_id = auth.uid())
  with check (public.is_active_subadmin() and subadmin_id = auth.uid());

-- Order items: readable only if parent order is accessible
create policy "order_items_admin_all" on public.order_items
  for all using (public.is_main_admin()) with check (public.is_main_admin());
create policy "order_items_subadmin_select_own" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and public.is_active_subadmin()
        and o.subadmin_id = auth.uid()
    )
  );

-- Allow anonymous read of active subadmin slug/whatsapp via view
grant select on public.public_subadmins to anon, authenticated;

-- =============================================================================
-- SERVER-SIDE ORDER PLACEMENT RPC (Prices & attribution locked in Postgres)
-- =============================================================================
create or replace function public.place_order(
  p_subadmin_slug text default null,
  p_customer_name text default '',
  p_customer_phone text default '',
  p_address_line text default '',
  p_city text default '',
  p_state text default '',
  p_pin_code text default '',
  p_notes text default '',
  p_payment_method text default 'whatsapp',
  p_items jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_subadmin_id uuid := null;
  v_subadmin_name text := 'Bhagvathi Direct';
  v_target_whatsapp text;
  v_customer_id uuid;
  v_order_id uuid;
  v_order_number text;
  v_subtotal numeric(10, 2) := 0;
  v_shipping_fee numeric(10, 2) := 0;
  v_free_threshold numeric(10, 2) := 999;
  v_total numeric(10, 2) := 0;
  v_item jsonb;
  v_variant record;
  v_qty integer;
  v_clean_phone text;
  v_order_items jsonb := '[]'::jsonb;
  v_scope_id uuid;
begin
  v_clean_phone := regexp_replace(coalesce(p_customer_phone, ''), '\D', '', 'g');
  if length(v_clean_phone) > 10 then
    v_clean_phone := right(v_clean_phone, 10);
  end if;

  if length(trim(coalesce(p_customer_name, ''))) < 2 then
    raise exception 'Valid customer name is required';
  end if;
  if length(v_clean_phone) <> 10 then
    raise exception 'Valid 10-digit mobile number is required';
  end if;
  if jsonb_array_length(coalesce(p_items, '[]'::jsonb)) = 0 then
    raise exception 'Cart is empty';
  end if;

  -- Load store settings
  select main_whatsapp, shipping_fee, free_shipping_threshold
    into v_target_whatsapp, v_shipping_fee, v_free_threshold
  from public.store_settings where id = 1;

  -- Resolve subadmin by slug if provided
  if p_subadmin_slug is not null and trim(p_subadmin_slug) <> '' then
    select id, full_name, whatsapp_phone
      into v_subadmin_id, v_subadmin_name, v_target_whatsapp
    from public.profiles
    where slug = lower(trim(p_subadmin_slug))
      and role = 'subadmin'
      and is_active = true;

    if v_subadmin_id is null then
      raise exception 'Subadmin link is invalid or inactive';
    end if;
  end if;

  -- Upsert customer scoped strictly to (subadmin_id, phone)
  v_scope_id := coalesce(v_subadmin_id, '00000000-0000-0000-0000-000000000000'::uuid);
  select id into v_customer_id
  from public.customers
  where coalesce(subadmin_id, '00000000-0000-0000-0000-000000000000'::uuid) = v_scope_id
    and phone = v_clean_phone;

  if v_customer_id is null then
    insert into public.customers (subadmin_id, full_name, phone, address_line, city, state, pin_code)
    values (v_subadmin_id, trim(p_customer_name), v_clean_phone, trim(p_address_line), trim(p_city), trim(p_state), trim(p_pin_code))
    returning id into v_customer_id;
  else
    update public.customers
    set full_name = trim(p_customer_name),
        address_line = trim(p_address_line),
        city = trim(p_city),
        state = trim(p_state),
        pin_code = trim(p_pin_code)
    where id = v_customer_id;
  end if;

  -- Generate order number (e.g. BG-2026-4812)
  v_order_number := 'BG-' || to_char(now(), 'YYYY') || '-' || lpad((floor(random() * 9000) + 1000)::text, 4, '0');

  insert into public.orders (
    order_number, subadmin_id, customer_id, customer_name, customer_phone,
    address_line, city, state, pin_code, notes, payment_method, status
  ) values (
    v_order_number, v_subadmin_id, v_customer_id, trim(p_customer_name), v_clean_phone,
    trim(p_address_line), trim(p_city), trim(p_state), trim(p_pin_code),
    coalesce(trim(p_notes), ''),
    case when p_payment_method in ('cod', 'upi', 'whatsapp') then p_payment_method else 'whatsapp' end,
    'new'
  ) returning id into v_order_id;

  -- Calculate prices strictly from database
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := greatest(1, least(99, coalesce((v_item->>'quantity')::integer, 1)));
    select v.id as variant_id, v.price, v.label_en, v.label_hi,
           p.id as product_id, p.name_en, p.name_hi
      into v_variant
    from public.product_variants v
    join public.products p on p.id = v.product_id
    where v.id = (v_item->>'variant_id')::uuid
      and v.is_active = true
      and p.is_active = true;

    if v_variant.variant_id is null then
      raise exception 'One of the selected items is no longer available';
    end if;

    v_subtotal := v_subtotal + (v_variant.price * v_qty);

    insert into public.order_items (
      order_id, product_id, variant_id,
      product_name_en, product_name_hi,
      variant_label_en, variant_label_hi,
      unit_price, quantity, line_total
    ) values (
      v_order_id, v_variant.product_id, v_variant.variant_id,
      v_variant.name_en, v_variant.name_hi,
      v_variant.label_en, v_variant.label_hi,
      v_variant.price, v_qty, v_variant.price * v_qty
    );

    v_order_items := v_order_items || jsonb_build_object(
      'product_name_en', v_variant.name_en,
      'product_name_hi', v_variant.name_hi,
      'variant_label_en', v_variant.label_en,
      'variant_label_hi', v_variant.label_hi,
      'unit_price', v_variant.price,
      'quantity', v_qty,
      'line_total', v_variant.price * v_qty
    );
  end loop;

  if v_subtotal >= v_free_threshold then
    v_shipping_fee := 0;
  end if;
  v_total := v_subtotal + v_shipping_fee;

  update public.orders
  set subtotal = v_subtotal,
      shipping_fee = v_shipping_fee,
      total_amount = v_total
  where id = v_order_id;

  return jsonb_build_object(
    'id', v_order_id,
    'order_number', v_order_number,
    'subadmin_id', v_subadmin_id,
    'subadmin_name', v_subadmin_name,
    'target_whatsapp', v_target_whatsapp,
    'customer_name', trim(p_customer_name),
    'customer_phone', v_clean_phone,
    'address_line', trim(p_address_line),
    'city', trim(p_city),
    'state', trim(p_state),
    'pin_code', trim(p_pin_code),
    'notes', coalesce(trim(p_notes), ''),
    'payment_method', p_payment_method,
    'subtotal', v_subtotal,
    'shipping_fee', v_shipping_fee,
    'total_amount', v_total,
    'items', v_order_items
  );
end;
$$;

grant execute on function public.place_order to anon, authenticated;

-- =============================================================================
-- STORAGE BUCKET FOR PRODUCT IMAGES
-- =============================================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "product_images_public_read" on storage.objects
  for select using (bucket_id = 'product-images');
create policy "product_images_admin_write" on storage.objects
  for insert with check (bucket_id = 'product-images' and public.is_main_admin());
create policy "product_images_admin_update" on storage.objects
  for update using (bucket_id = 'product-images' and public.is_main_admin());
create policy "product_images_admin_delete" on storage.objects
  for delete using (bucket_id = 'product-images' and public.is_main_admin());
