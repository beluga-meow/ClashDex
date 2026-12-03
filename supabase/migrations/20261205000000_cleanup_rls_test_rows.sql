-- PekkaDex — remove rows inserted during RLS verification + owner delete policies
--
-- Deletes the test rows created while verifying anon/authenticated inserts.
-- Adds delete policies so a signed-in owner can remove their own submissions
-- and reports. Apply with the Supabase Dashboard SQL editor or db push.

delete from public.base_submissions
  where name like 'RLS test%';

delete from public.base_reports
  where base_id = 'test'
    and reason = 'outdated';

alter table public.base_submissions enable row level security;
alter table public.base_reports enable row level security;

drop policy if exists "base_submissions deletable by owner" on public.base_submissions;
create policy "base_submissions deletable by owner"
  on public.base_submissions for delete
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "base_reports deletable by owner" on public.base_reports;
create policy "base_reports deletable by owner"
  on public.base_reports for delete
  to authenticated
  using (user_id = auth.uid());