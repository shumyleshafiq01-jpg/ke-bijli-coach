-- KE Bijli Coach / Unit Fix — Supabase schema
-- Run in Supabase SQL Editor

create extension if not exists "pgcrypto";

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  locale text not null default 'ur-roman' check (locale in ('en', 'ur', 'ur-roman')),
  role text not null default 'user' check (role in ('user', 'admin')),
  subscription_tier text not null default 'free' check (subscription_tier in ('free', 'basic', 'concierge')),
  subscription_until timestamptz,
  ai_scan_credits int not null default 0,
  chat_messages_remaining int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Homes
create table if not exists public.homes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  address text,
  sanctioned_load_kw numeric(5,2) default 5,
  is_protected boolean default true,
  unit_target int default 200 check (unit_target in (200, 300, 500, 0)),
  billing_cycle_start int,
  billing_cycle_end int,
  ke_area_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Appliances in a home
create table if not exists public.home_appliances (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  category_id text not null,
  custom_name text,
  watts numeric(8,2) not null,
  hours_per_day numeric(5,2) not null default 0,
  scan_source text default 'manual' check (scan_source in ('manual', 'catalog', 'barcode', 'ocr', 'ai')),
  is_essential boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Generated schedules
create table if not exists public.schedules (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  unit_target int not null,
  daily_units numeric(8,2),
  monthly_units numeric(8,2),
  recommendations jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- Bill records
create table if not exists public.bills (
  id uuid primary key default gen_random_uuid(),
  home_id uuid not null references public.homes(id) on delete cascade,
  billing_start date,
  billing_end date,
  previous_reading numeric(10,2),
  current_reading numeric(10,2),
  units_consumed numeric(10,2),
  parsed_data jsonb,
  parse_method text default 'local' check (parse_method in ('local', 'manual', 'ai')),
  created_at timestamptz not null default now()
);

-- Payments
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product text not null,
  amount_pkr int not null,
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  gateway_ref text,
  metadata jsonb default '{}',
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

-- Product scan cache (barcode/model → watts)
create table if not exists public.appliance_scan_cache (
  id uuid primary key default gen_random_uuid(),
  barcode text,
  model_query text,
  watts numeric(8,2),
  source_url text,
  raw_data jsonb,
  created_at timestamptz not null default now()
);

create unique index if not exists appliance_scan_cache_barcode_idx on public.appliance_scan_cache(barcode) where barcode is not null;

-- Admin: API providers
create table if not exists public.api_providers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  provider_type text not null check (provider_type in (
    'anthropic', 'openai', 'gemini', 'deepseek', 'openrouter', 'manus', 'cursor', 'custom'
  )),
  api_key_encrypted text not null,
  base_url text,
  default_model text,
  is_enabled boolean default true,
  priority int default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Admin: feature routing
create table if not exists public.api_feature_routing (
  feature text primary key check (feature in ('ai_scan', 'chatbot', 'bill_ocr_cloud', 'concierge')),
  provider_id uuid references public.api_providers(id) on delete set null,
  fallback_provider_id uuid references public.api_providers(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Admin: pricing config
create table if not exists public.pricing_config (
  key text primary key,
  amount_pkr int not null,
  label_en text,
  label_ur text,
  label_ur_roman text,
  updated_at timestamptz not null default now()
);

insert into public.pricing_config (key, amount_pkr, label_en, label_ur, label_ur_roman) values
  ('subscription_monthly', 50, 'Monthly subscription', 'ماہانہ سبسکرپشن', 'Mahana subscription'),
  ('bill_parse_local', 50, 'Bill parse (local)', 'بل پڑھنا (لوکل)', 'Bill parhna (local)'),
  ('ai_scan_pack', 100, 'AI scan pack (3 tries)', 'AI اسکین (3 کوشش)', 'AI scan (3 tries)'),
  ('concierge_setup', 299, 'Full home setup help', 'مکمل گھر سیٹ اپ', 'Poora ghar setup')
on conflict (key) do nothing;

insert into public.api_feature_routing (feature) values
  ('ai_scan'), ('chatbot'), ('bill_ocr_cloud'), ('concierge')
on conflict (feature) do nothing;

-- RLS
alter table public.profiles enable row level security;
alter table public.homes enable row level security;
alter table public.home_appliances enable row level security;
alter table public.schedules enable row level security;
alter table public.bills enable row level security;
alter table public.payments enable row level security;
alter table public.appliance_scan_cache enable row level security;
alter table public.api_providers enable row level security;
alter table public.api_feature_routing enable row level security;
alter table public.pricing_config enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Profiles policies
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Admin read all profiles" on public.profiles for select using (public.is_admin());

-- Homes policies
create policy "Users manage own homes" on public.homes for all using (auth.uid() = user_id);

-- Appliances policies
create policy "Users manage own appliances" on public.home_appliances for all using (
  exists (select 1 from public.homes h where h.id = home_id and h.user_id = auth.uid())
);

-- Schedules policies
create policy "Users manage own schedules" on public.schedules for all using (
  exists (select 1 from public.homes h where h.id = home_id and h.user_id = auth.uid())
);

-- Bills policies
create policy "Users manage own bills" on public.bills for all using (
  exists (select 1 from public.homes h where h.id = home_id and h.user_id = auth.uid())
);

-- Payments policies
create policy "Users read own payments" on public.payments for select using (auth.uid() = user_id);
create policy "Users insert own payments" on public.payments for insert with check (auth.uid() = user_id);
create policy "Admin manage payments" on public.payments for all using (public.is_admin());

-- Scan cache: read all authenticated, insert authenticated
create policy "Auth read scan cache" on public.appliance_scan_cache for select to authenticated using (true);
create policy "Auth insert scan cache" on public.appliance_scan_cache for insert to authenticated with check (true);

-- Admin tables
create policy "Admin manage api_providers" on public.api_providers for all using (public.is_admin());
create policy "Admin manage routing" on public.api_feature_routing for all using (public.is_admin());
create policy "Anyone read pricing" on public.pricing_config for select using (true);
create policy "Admin update pricing" on public.pricing_config for update using (public.is_admin());

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''),
    case when new.email = current_setting('app.admin_email', true) then 'admin' else 'user' end
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
