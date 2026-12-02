-- PekkaDex — per-user synced local state (upgrade tracker, planner, academy TH, etc.)
-- One row per user per state key, JSON value, RLS locked to the owner.

create table if not exists public.user_state (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null check (char_length(key) between 1 and 120),
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.user_state enable row level security;

drop policy if exists "user_state readable by owner" on public.user_state;
create policy "user_state readable by owner"
  on public.user_state for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "user_state insertable by owner" on public.user_state;
create policy "user_state insertable by owner"
  on public.user_state for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_state updatable by owner" on public.user_state;
create policy "user_state updatable by owner"
  on public.user_state for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "user_state deletable by owner" on public.user_state;
create policy "user_state deletable by owner"
  on public.user_state for delete
  to authenticated
  using ((select auth.uid()) = user_id);
