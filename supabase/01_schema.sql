-- ATRA GEMS: chạy toàn bộ file này trong Supabase > SQL Editor > New query > Run
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;  -- không có policy = không ai đọc được qua API

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
grant execute on function public.is_admin() to anon, authenticated;

create table if not exists public.products (
  id text primary key default gen_random_uuid()::text,
  name text not null,
  category text not null check (category in ('stone','charm','spacer','accessory')),
  image_url text, size_mm numeric not null, size_label text, description text,
  is_visible boolean not null default true, sort_order int not null default 1000,
  width_mm numeric, height_mm numeric, hang_mm numeric, image_aspect numeric,
  shape text, color text, accent text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.cords (
  id text primary key, name text not null, style text not null, image_url text,
  is_visible boolean not null default true, sort_order int not null default 100,
  updated_at timestamptz not null default now()
);
insert into public.cords (id, name, style, image_url, sort_order) values
  ('basic','Dây cơ bản','basic',null,1),
  ('cable','Dây cable','cable','assets/cords/cable-reference.png',2)
on conflict (id) do nothing;

alter table public.products enable row level security;
alter table public.cords enable row level security;
create policy "products_read" on public.products for select using (is_visible or public.is_admin());
create policy "products_write" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "cords_read" on public.cords for select using (is_visible or public.is_admin());
create policy "cords_write" on public.cords for all using (public.is_admin()) with check (public.is_admin());

-- Kho ảnh công khai (ai cũng xem được ảnh, chỉ admin được tải lên/sửa/xoá)
insert into storage.buckets (id, name, public) values ('atra','atra',true) on conflict (id) do nothing;
create policy "atra_read" on storage.objects for select using (bucket_id = 'atra');
create policy "atra_insert" on storage.objects for insert with check (bucket_id = 'atra' and public.is_admin());
create policy "atra_update" on storage.objects for update using (bucket_id = 'atra' and public.is_admin());
create policy "atra_delete" on storage.objects for delete using (bucket_id = 'atra' and public.is_admin());

-- QUAN TRỌNG: chạy riêng dòng dưới, thay bằng email bạn dùng để đăng nhập admin
-- insert into public.admins (email) values ('email-cua-ban@gmail.com');
