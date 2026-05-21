-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────
-- PROFILES (extends auth.users)
-- ─────────────────────────────────────────
create table public.profiles (
  id                  uuid references auth.users(id) on delete cascade primary key,
  full_name           text,
  display_name        text,
  slug                text unique,
  avatar_url          text,
  bio                 text,
  instagram           text,
  styles              text[] default '{}',
  deposit_amount      numeric default 50,
  booking_buffer_hours numeric default 1,
  stripe_acct_id      text,
  stripe_cust_id      text,
  plan                text default 'free' check (plan in ('free', 'solo_pro', 'studio')),
  onboarding_complete boolean default false,
  created_at          timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Public profiles are readable for booking pages
create policy "Public profiles readable by slug"
  on public.profiles for select
  using (true);

-- ─────────────────────────────────────────
-- CLIENTS
-- ─────────────────────────────────────────
create table public.clients (
  id            uuid primary key default gen_random_uuid(),
  artist_id     uuid references public.profiles(id) on delete cascade not null,
  full_name     text not null,
  email         text,
  phone         text,
  instagram     text,
  allergies     text,
  skin_notes    text,
  session_count int default 0,
  total_spent   numeric default 0,
  created_at    timestamptz default now()
);

alter table public.clients enable row level security;

create policy "Artists can manage own clients"
  on public.clients for all
  using (auth.uid() = artist_id)
  with check (auth.uid() = artist_id);

-- ─────────────────────────────────────────
-- APPOINTMENTS
-- ─────────────────────────────────────────
create table public.appointments (
  id              uuid primary key default gen_random_uuid(),
  artist_id       uuid references public.profiles(id) on delete cascade not null,
  client_id       uuid references public.clients(id) on delete set null,
  start_time      timestamptz not null,
  end_time        timestamptz not null,
  status          text default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled', 'no_show')),
  deposit_amount  numeric,
  total_price     numeric,
  description     text,
  placement       text,
  size            text,
  reference_urls  text[] default '{}',
  payment_intent  text,
  reminder_sent   boolean default false,
  notes           text,
  created_at      timestamptz default now()
);

alter table public.appointments enable row level security;

create policy "Artists can manage own appointments"
  on public.appointments for all
  using (auth.uid() = artist_id)
  with check (auth.uid() = artist_id);

-- Service role can update appointments (for webhooks)
create policy "Service role full access to appointments"
  on public.appointments for all
  using (auth.role() = 'service_role');

-- ─────────────────────────────────────────
-- PORTFOLIO ITEMS
-- ─────────────────────────────────────────
create table public.portfolio_items (
  id          uuid primary key default gen_random_uuid(),
  artist_id   uuid references public.profiles(id) on delete cascade not null,
  image_url   text not null,
  style_tags  text[] default '{}',
  is_featured boolean default false,
  is_flash    boolean default false,
  flash_price numeric,
  created_at  timestamptz default now()
);

alter table public.portfolio_items enable row level security;

create policy "Artists can manage own portfolio"
  on public.portfolio_items for all
  using (auth.uid() = artist_id)
  with check (auth.uid() = artist_id);

create policy "Portfolio publicly readable"
  on public.portfolio_items for select
  using (true);

-- ─────────────────────────────────────────
-- TRIGGER: auto-create profile on signup
-- ─────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────
-- INDEXES
-- ─────────────────────────────────────────
create index idx_appointments_artist_id on public.appointments(artist_id);
create index idx_appointments_start_time on public.appointments(start_time);
create index idx_appointments_status on public.appointments(status);
create index idx_clients_artist_id on public.clients(artist_id);
create index idx_portfolio_artist_id on public.portfolio_items(artist_id);
create unique index idx_profiles_slug on public.profiles(slug) where slug is not null;
