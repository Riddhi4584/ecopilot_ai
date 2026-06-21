-- EcoPilot AI — Supabase Database Schema
-- Migration: 001_schema.sql
-- Run this in Supabase SQL Editor or via supabase db push

-- ============================================================
-- EXTENSIONS
-- ============================================================
create extension if not exists "uuid-ossp";

-- ============================================================
-- PROFILES
-- ============================================================
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text,
  avatar_url    text,
  onboarded_at  timestamptz,
  preferences   jsonb default '{}'::jsonb,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- ============================================================
-- LIFESTYLE INPUTS
-- ============================================================
create table if not exists public.lifestyle_inputs (
  id             uuid primary key default uuid_generate_v4(),
  user_id        uuid not null references auth.users(id) on delete cascade,
  transport      jsonb not null default '{}'::jsonb,
  electricity    jsonb not null default '{}'::jsonb,
  food           jsonb not null default '{}'::jsonb,
  shopping       jsonb not null default '{}'::jsonb,
  waste          jsonb not null default '{}'::jsonb,
  created_at     timestamptz default now()
);

create index if not exists lifestyle_inputs_user_id_idx on public.lifestyle_inputs(user_id, created_at desc);

-- ============================================================
-- CARBON RECORDS
-- ============================================================
create table if not exists public.carbon_records (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid not null references auth.users(id) on delete cascade,
  period_start     date not null,
  period_end       date not null,
  transport_kg     numeric(10,2) not null default 0,
  electricity_kg   numeric(10,2) not null default 0,
  food_kg          numeric(10,2) not null default 0,
  shopping_kg      numeric(10,2) not null default 0,
  waste_kg         numeric(10,2) not null default 0,
  total_kg         numeric(10,2) not null default 0,
  created_at       timestamptz default now()
);

create index if not exists carbon_records_user_id_idx on public.carbon_records(user_id, period_start desc);

-- ============================================================
-- SCORE HISTORY
-- ============================================================
create table if not exists public.score_history (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  score        numeric(5,1) not null,
  tier         text not null check (tier in ('Bronze', 'Silver', 'Gold', 'Platinum')),
  computed_at  timestamptz default now()
);

create index if not exists score_history_user_id_idx on public.score_history(user_id, computed_at desc);

-- ============================================================
-- GOALS
-- ============================================================
create table if not exists public.goals (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  title           text not null,
  type            text not null default 'reduction',
  target_value    numeric(10,2) not null,
  current_value   numeric(10,2) not null default 0,
  baseline_value  numeric(10,2) not null,
  deadline        date not null,
  status          text not null default 'active' check (status in ('active', 'completed', 'paused', 'archived')),
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

create index if not exists goals_user_id_idx on public.goals(user_id, created_at desc);

-- ============================================================
-- AI INSIGHTS
-- ============================================================
create table if not exists public.ai_insights (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  kind        text not null default 'lifestyle_analysis',
  payload     jsonb not null default '{}'::jsonb,
  created_at  timestamptz default now()
);

create index if not exists ai_insights_user_id_idx on public.ai_insights(user_id, created_at desc);

-- ============================================================
-- SIMULATIONS
-- ============================================================
create table if not exists public.simulations (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  params      jsonb not null default '{}'::jsonb,
  result      jsonb not null default '{}'::jsonb,
  created_at  timestamptz default now()
);

create index if not exists simulations_user_id_idx on public.simulations(user_id, created_at desc);

-- ============================================================
-- ACTIVITY LOG
-- ============================================================
create table if not exists public.activity_log (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  action      text not null,
  metadata    jsonb default '{}'::jsonb,
  created_at  timestamptz default now()
);

create index if not exists activity_log_user_id_idx on public.activity_log(user_id, created_at desc);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Enable RLS on all tables
alter table public.profiles        enable row level security;
alter table public.lifestyle_inputs enable row level security;
alter table public.carbon_records  enable row level security;
alter table public.score_history   enable row level security;
alter table public.goals           enable row level security;
alter table public.ai_insights     enable row level security;
alter table public.simulations     enable row level security;
alter table public.activity_log    enable row level security;

-- profiles: user can read/update only their own row
create policy "profiles_select" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);
create policy "profiles_delete" on public.profiles for delete using (auth.uid() = id);

-- Generic RLS helper macro for user_id-scoped tables
-- lifestyle_inputs
create policy "lifestyle_inputs_select" on public.lifestyle_inputs for select using (auth.uid() = user_id);
create policy "lifestyle_inputs_insert" on public.lifestyle_inputs for insert with check (auth.uid() = user_id);
create policy "lifestyle_inputs_update" on public.lifestyle_inputs for update using (auth.uid() = user_id);
create policy "lifestyle_inputs_delete" on public.lifestyle_inputs for delete using (auth.uid() = user_id);

-- carbon_records
create policy "carbon_records_select" on public.carbon_records for select using (auth.uid() = user_id);
create policy "carbon_records_insert" on public.carbon_records for insert with check (auth.uid() = user_id);
create policy "carbon_records_update" on public.carbon_records for update using (auth.uid() = user_id);
create policy "carbon_records_delete" on public.carbon_records for delete using (auth.uid() = user_id);

-- score_history
create policy "score_history_select" on public.score_history for select using (auth.uid() = user_id);
create policy "score_history_insert" on public.score_history for insert with check (auth.uid() = user_id);
create policy "score_history_update" on public.score_history for update using (auth.uid() = user_id);
create policy "score_history_delete" on public.score_history for delete using (auth.uid() = user_id);

-- goals
create policy "goals_select" on public.goals for select using (auth.uid() = user_id);
create policy "goals_insert" on public.goals for insert with check (auth.uid() = user_id);
create policy "goals_update" on public.goals for update using (auth.uid() = user_id);
create policy "goals_delete" on public.goals for delete using (auth.uid() = user_id);

-- ai_insights
create policy "ai_insights_select" on public.ai_insights for select using (auth.uid() = user_id);
create policy "ai_insights_insert" on public.ai_insights for insert with check (auth.uid() = user_id);
create policy "ai_insights_update" on public.ai_insights for update using (auth.uid() = user_id);
create policy "ai_insights_delete" on public.ai_insights for delete using (auth.uid() = user_id);

-- simulations
create policy "simulations_select" on public.simulations for select using (auth.uid() = user_id);
create policy "simulations_insert" on public.simulations for insert with check (auth.uid() = user_id);
create policy "simulations_update" on public.simulations for update using (auth.uid() = user_id);
create policy "simulations_delete" on public.simulations for delete using (auth.uid() = user_id);

-- activity_log
create policy "activity_log_select" on public.activity_log for select using (auth.uid() = user_id);
create policy "activity_log_insert" on public.activity_log for insert with check (auth.uid() = user_id);
create policy "activity_log_update" on public.activity_log for update using (auth.uid() = user_id);
create policy "activity_log_delete" on public.activity_log for delete using (auth.uid() = user_id);

-- ============================================================
-- TRIGGER: auto-create profile on sign-up
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- GRANTS (service_role gets full access for server functions)
-- ============================================================
grant usage on schema public to authenticated, service_role;
grant all on all tables in schema public to service_role;
grant select, insert, update, delete on all tables in schema public to authenticated;
