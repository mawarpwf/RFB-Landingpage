-- Romeo Foodbake: run this in Supabase SQL Editor after creating a project.
create extension if not exists pgcrypto;
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Lainnya',
  description text not null default '',
  price_label text not null default 'Hubungi untuk harga',
  image_url text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.site_settings (
  id integer primary key default 1 check (id=1),
  whatsapp_url text not null default 'https://wa.link/2c9u1z',
  instagram_url text not null default '',
  facebook_url text not null default '',
  tiktok_url text not null default '',
  updated_at timestamptz not null default now()
);
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  review text not null,
  rating integer not null default 5 check (rating between 1 and 5),
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  order_date date not null,
  cake_type text not null,
  budget text not null,
  shape text not null,
  design_preference text not null,
  greeting text not null default '',
  special_request text not null default '',
  status text not null default 'Baru' check (status in ('Baru','Diproses','Selesai','Dibatalkan')),
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
alter table public.products enable row level security;
alter table public.site_settings enable row level security;
alter table public.testimonials enable row level security;
alter table public.orders enable row level security;
create or replace function public.is_romeo_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.admins where user_id=auth.uid()); $$;
-- Public visitors can read active catalog, public settings and published testimonials.
drop policy if exists "Public read active products" on public.products;
create policy "Public read active products" on public.products for select using (is_active or public.is_romeo_admin());
drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products" on public.products for all using (public.is_romeo_admin()) with check (public.is_romeo_admin());
drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings" on public.site_settings for select using (true);
drop policy if exists "Admins manage settings" on public.site_settings;
create policy "Admins manage settings" on public.site_settings for all using (public.is_romeo_admin()) with check (public.is_romeo_admin());
drop policy if exists "Public read published testimonials" on public.testimonials;
create policy "Public read published testimonials" on public.testimonials for select using (is_published or public.is_romeo_admin());
drop policy if exists "Admins manage testimonials" on public.testimonials;
create policy "Admins manage testimonials" on public.testimonials for all using (public.is_romeo_admin()) with check (public.is_romeo_admin());
drop policy if exists "Admins manage orders" on public.orders;
create policy "Admins manage orders" on public.orders for all using (public.is_romeo_admin()) with check (public.is_romeo_admin());
insert into public.site_settings(id,whatsapp_url) values(1,'https://wa.link/2c9u1z') on conflict(id) do nothing;
-- IMPORTANT: after creating the first admin user in Supabase Authentication > Users,
-- copy that user's UUID and run this once:
-- insert into public.admins(user_id) values ('PASTE-ADMIN-USER-UUID-HERE');
