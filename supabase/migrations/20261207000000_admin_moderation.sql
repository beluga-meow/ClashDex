-- PekkaDex — secure admin moderation for community submissions and reports
--
-- Admin status is read from the Supabase Auth JWT's app_metadata.role claim.
-- Users cannot set app_metadata themselves; only the service role/dashboard
-- can. Do not use user_metadata for authorization.
--
-- This migration adds:
--   1. public.pdx_is_admin() — a small predicate around auth.jwt().
--   2. Admin-only SELECT, UPDATE and DELETE policies for
--      base_submissions/base_reports.
--   3. Optional reviewer audit columns.
--   4. Re-created insert policies that keep the new reviewer columns null.
--   5. Review-queue indexes already exist from the earlier migration.
--
-- Submissions/reports still enter as pending/open; an admin updates them
-- afterwards. Apply only after reviewing against the live schema.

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

-- The insert policies from 20261206 still require pending/open, but they do
-- not know about the reviewer columns added above. Re-create them so a
-- submitter cannot pre-fill reviewer_id/reviewed_at/reviewer_note either.
drop policy if exists "base_submissions insertable by anyone" on public.base_submissions;
create policy "base_submissions insertable by anyone"
  on public.base_submissions for insert
  to anon, authenticated
  with check (
    (
      (auth.uid() is null and user_id is null)
      or (auth.uid() is not null and user_id = auth.uid())
    )
    and status = 'pending'
    and reviewer_note is null
    and reviewer_id is null
    and reviewed_at is null
  );

drop policy if exists "base_reports insertable by anyone" on public.base_reports;
create policy "base_reports insertable by anyone"
  on public.base_reports for insert
  to anon, authenticated
  with check (
    (
      (auth.uid() is null and user_id is null)
      or (auth.uid() is not null and user_id = auth.uid())
    )
    and status = 'open'
    and reviewer_note is null
    and reviewer_id is null
    and reviewed_at is null
  );

-- Admins can read the whole review queue. The predicate is wrapped in a
-- sub-select so Postgres evaluates it once per statement, not per row.
drop policy if exists "base_submissions readable by admin" on public.base_submissions;
create policy "base_submissions readable by admin"
  on public.base_submissions for select
  to authenticated
  using ((select public.pdx_is_admin()));

drop policy if exists "base_reports readable by admin" on public.base_reports;
create policy "base_reports readable by admin"
  on public.base_reports for select
  to authenticated
  using ((select public.pdx_is_admin()));

-- Admins can update status/reviewer fields. The WITH CHECK repeats the
-- predicate so a non-admin cannot inherit an admin update path, pins
-- reviewer_id to the caller so a session cannot attribute its review to
-- another admin (or ordinary user), and pins reviewed_at to roughly now()
-- so a review cannot be written with a backdated (or future) audit stamp.
-- The admin page sends its own ISO timestamp, so the window allows a few
-- minutes of client clock skew; anything older than that fails the check.
drop policy if exists "base_submissions updatable by admin" on public.base_submissions;
create policy "base_submissions updatable by admin"
  on public.base_submissions for update
  to authenticated
  using ((select public.pdx_is_admin()))
  with check (
    (select public.pdx_is_admin())
    and reviewer_id = auth.uid()
    and reviewed_at between now() - interval '5 minutes' and now() + interval '5 minutes'
  );

drop policy if exists "base_reports updatable by admin" on public.base_reports;
create policy "base_reports updatable by admin"
  on public.base_reports for update
  to authenticated
  using ((select public.pdx_is_admin()))
  with check (
    (select public.pdx_is_admin())
    and reviewer_id = auth.uid()
    and reviewed_at between now() - interval '5 minutes' and now() + interval '5 minutes'
  );

-- Admins can remove spam outright. Ordinary owners keep their own delete
-- policies from 20261205; this adds a separate admin-only delete path.
drop policy if exists "base_submissions deletable by admin" on public.base_submissions;
create policy "base_submissions deletable by admin"
  on public.base_submissions for delete
  to authenticated
  using ((select public.pdx_is_admin()));

drop policy if exists "base_reports deletable by admin" on public.base_reports;
create policy "base_reports deletable by admin"
  on public.base_reports for delete
  to authenticated
  using ((select public.pdx_is_admin()));

-- Keep owner reads/deletes from earlier migrations. No ordinary-user update
-- policy is added here, so submitters still cannot change status or notes.

comment on function public.pdx_is_admin() is
  'True only when the authenticated JWT has app_metadata.role = admin.';
comment on column public.base_submissions.reviewer_id is
  'Admin auth user who last reviewed the submission.';
comment on column public.base_submissions.reviewed_at is
  'When an admin last changed the submission status; the admin UPDATE policy keeps it within 5 minutes of now().';
comment on column public.base_reports.reviewer_id is
  'Admin auth user who last reviewed the report.';
comment on column public.base_reports.reviewed_at is
  'When an admin last changed the report status; the admin UPDATE policy keeps it within 5 minutes of now().';
