-- PekkaDex — harden community submission/report RLS and broaden cleanup
--
-- 1. Removes any leftover RLS verification rows (all test reports, regardless
--    of the reason text used during testing).
-- 2. Prevents callers from self-approving submissions/reports on insert by
--    forcing the default pending/open status (and a null reviewer note).
-- 3. Adds user_id indexes for owner lookups.
-- Apply with the Supabase Dashboard SQL editor or db push.

delete from public.base_submissions
  where name like 'RLS test%';

delete from public.base_reports
  where base_id = 'test';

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
  );

create index if not exists base_submissions_user_id_idx
  on public.base_submissions (user_id);

create index if not exists base_reports_user_id_idx
  on public.base_reports (user_id);
