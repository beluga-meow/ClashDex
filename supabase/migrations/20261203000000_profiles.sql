-- PekkaDex — per-user profile rows for email-authenticated accounts
--
-- Stores the display name linked to a Supabase Auth user. RLS is locked to the
-- owner, so a signed-in user can only read or update their own profile.
--
-- This migration is provided for review. It has NOT been applied automatically.
-- Apply only after reviewing it, with:
--   npx supabase db push --project-ref hrloxvshgehvkmpnnbyz
-- or through the Supabase Dashboard SQL editor.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  player_tag text,
  player_name text,
  player_tag_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles are readable by their owner" on public.profiles;
create policy "profiles are readable by their owner"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles are insertable by their owner" on public.profiles;
create policy "profiles are insertable by their owner"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles are updatable by their owner" on public.profiles;
create policy "profiles are updatable by their owner"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Guests have no policy and are denied by RLS.
