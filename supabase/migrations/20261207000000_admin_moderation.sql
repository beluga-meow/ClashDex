-- PekkaDex — secure admin moderation for community submissions and reports
--
-- Admin status is read from the Supabase Auth JWT's app_metadata.role claim.
-- Users cannot set app_metadata themselves; only the service role/dashboard
-- can. Do not use user_metadata for authorization.
--
-- This migration adds:
--   1. public.pdx_is_admin() — a small predicate around auth.jwt().
--   2. Admin-only SELECT and UPDATE policies for base_submissions/base_reports.
--   3. Optional reviewer audit columns.
--   4. Review-queue indexes already exist from the earlier migration.
--
-- Existing user insert policies remain unchanged: rows still enter as
-- pending/open with a null reviewer_note. An admin updates them afterwards.
-- Apply only after reviewing against the live schema.

create or replace function public.pdx_is_admin()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

revoke all on function public.pdx_is_admin() from public;
grant execute on function public.pdx_is_admin() to authenticated;

alter table public.base_submissions
  add column if not exists reviewer_id uuid references auth.users (id) on delete set null,
  add column if not exists reviewed_at timestamptz;

alter table public.base_reports
  add column if not exists reviewer_id uuid references auth.users (id) on delete set null,
  add column if not exists reviewed_at timestamptz,
  add column if not exists reviewer_note text;

-- Admins can read the whole review queue.
drop policy if exists "base_submissions readable by admin" on public.base_submissions;
create policy "base_submissions readable by admin"
  on public.base_submissions for select
  to authenticated
  using (public.pdx_is_admin());

drop policy if exists "base_reports readable by admin" on public.base_reports;
create policy "base_reports readable by admin"
  on public.base_reports for select
  to authenticated
  using (public.pdx_is_admin());

-- Admins can update status/reviewer fields. The WITH CHECK repeats the
-- predicate so a non-admin cannot inherit an admin update path.
drop policy if exists "base_submissions updatable by admin" on public.base_submissions;
create policy "base_submissions updatable by admin"
  on public.base_submissions for update
  to authenticated
  using (public.pdx_is_admin())
  with check (public.pdx_is_admin());

drop policy if exists "base_reports updatable by admin" on public.base_reports;
create policy "base_reports updatable by admin"
  on public.base_reports for update
  to authenticated
  using (public.pdx_is_admin())
  with check (public.pdx_is_admin());

-- Keep owner reads/deletes from earlier migrations. No ordinary-user update
-- policy is added here, so submitters still cannot change status or notes.

comment on function public.pdx_is_admin() is
  'True only when the authenticated JWT has app_metadata.role = admin.';
comment on column public.base_submissions.reviewer_id is
  'Admin auth user who last reviewed the submission.';
comment on column public.base_submissions.reviewed_at is
  'When an admin last changed the submission status.';
comment on column public.base_reports.reviewer_id is
  'Admin auth user who last reviewed the report.';
comment on column public.base_reports.reviewed_at is
  'When an admin last changed the report status.';
