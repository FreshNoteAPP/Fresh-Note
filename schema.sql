-- ============================================================
-- FreshNote — Supabase Schema
-- Jalankan file ini di SQL Editor Supabase kamu
-- ============================================================

-- 1. Tabel profiles (otomatis dibuat saat user register)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  plan        text not null default 'free' check (plan in ('free', 'premium')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 2. Tabel items (catatan bahan per user)
create table if not exists public.items (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  title         text not null,
  category      text not null default 'Lainnya',
  quantity      numeric not null default 1,
  unit          text not null default 'pcs',
  expiry_date   date not null,
  reminder_days integer not null default 3,
  notes         text,
  image_data    text,           -- base64 image (disimpan langsung di DB, tidak perlu storage bucket)
  is_favorite   boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 3. Tabel upgrade_requests (log permintaan upgrade premium)
create table if not exists public.upgrade_requests (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  method      text not null default 'manual',   -- 'manual', 'transfer', 'qris'
  status      text not null default 'pending'   -- 'pending', 'approved', 'rejected'
              check (status in ('pending', 'approved', 'rejected')),
  notes       text,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS) — WAJIB DIAKTIFKAN
-- ============================================================

alter table public.profiles enable row level security;
alter table public.items enable row level security;
alter table public.upgrade_requests enable row level security;

-- Profiles: user hanya bisa lihat & edit profil sendiri
create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id);

-- Items: user hanya bisa akses item milik sendiri
create policy "items: select own" on public.items
  for select using (auth.uid() = user_id);

create policy "items: insert own" on public.items
  for insert with check (auth.uid() = user_id);

create policy "items: update own" on public.items
  for update using (auth.uid() = user_id);

create policy "items: delete own" on public.items
  for delete using (auth.uid() = user_id);

-- Upgrade requests: user bisa buat & lihat milik sendiri
create policy "upgrade: select own" on public.upgrade_requests
  for select using (auth.uid() = user_id);

create policy "upgrade: insert own" on public.upgrade_requests
  for insert with check (auth.uid() = user_id);

-- ============================================================
-- TRIGGER — Auto-create profile saat user baru register
-- ============================================================

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- TRIGGER — Auto-update updated_at
-- ============================================================

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

drop trigger if exists set_items_updated_at on public.items;
create trigger set_items_updated_at
  before update on public.items
  for each row execute procedure public.set_updated_at();

-- ============================================================
-- SELESAI — Cek di Table Editor Supabase:
--   - profiles
--   - items
--   - upgrade_requests
-- Pastikan RLS aktif (centang hijau) di setiap tabel.
-- ============================================================
