-- PekkaDex — current season, stored once and readable by everyone
--
-- The season editor on admin.html used to keep its draft in one browser only.
-- This table makes the season public: any visitor can read the single row, and
-- only an account with app_metadata.role = 'admin' can write it. The admin
-- predicate comes from 20261207000000_admin_moderation.sql and must exist.
--
-- Fallback: assets/data/season.json stays in the repository. The site reads the
-- table first and falls back to that file when Supabase is unreachable or no
-- row exists yet.
--
-- Apply only after reviewing against the live schema.

create table if not exists public.site_season (
  id integer primary key default 1 check (id = 1),
  name text not null check (char_length(name) between 1 and 80),
  starts_at timestamptz,
  ends_at timestamptz,
  note text check (note is null or char_length(note) <= 240),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null,
  constraint site_season_window check (ends_at is null or starts_at is null or ends_at > starts_at)
);

comment on table public.site_season is
  'The single season shown on the home page. One row (id = 1) only.';

alter table public.site_season enable row level security;

-- Keep updated_at honest without trusting the client.
create or replace function public.pdx_touch_site_season()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists site_season_touch on public.site_season;
create trigger site_season_touch
  before insert or update on public.site_season
  for each row execute function public.pdx_touch_site_season();

-- Everyone, signed in or not, reads the current season. There is no private
-- data in this row, so a per-row predicate would only cost a function call.
drop policy if exists "site_season readable by anyone" on public.site_season;
create policy "site_season readable by anyone"
  on public.site_season for select
  to anon, authenticated
  using (true);

-- Only admins write it, and an admin can only stamp their own id. With the
-- singleton check above this is one row: insert once, update after that.
drop policy if exists "site_season insertable by admin" on public.site_season;
create policy "site_season insertable by admin"
  on public.site_season for insert
  to authenticated
  with check ((select public.pdx_is_admin()) and updated_by = auth.uid());

drop policy if exists "site_season updatable by admin" on public.site_season;
create policy "site_season updatable by admin"
  on public.site_season for update
  to authenticated
  using ((select public.pdx_is_admin()))
  with check ((select public.pdx_is_admin()) and updated_by = auth.uid());

drop policy if exists "site_season deletable by admin" on public.site_season;
create policy "site_season deletable by admin"
  on public.site_season for delete
  to authenticated
  using ((select public.pdx_is_admin()));

grant select on public.site_season to anon, authenticated;
grant insert, update, delete on public.site_season to authenticated;
