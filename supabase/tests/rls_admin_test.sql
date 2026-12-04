-- PekkaDex — manual admin/non-admin moderation RLS test
--
-- Run in the Supabase SQL editor AFTER applying
-- 20261207000000_admin_moderation.sql. Every statement runs inside a
-- transaction that is rolled back, so no test rows persist.
--
-- Replace both placeholder UUIDs with real auth.users.id values:
--   <ADMIN_UUID>  an account whose app_metadata.role = 'admin'
--   <USER_UUID>   an ordinary signed-in account (no admin role)
--
-- The admin claims below mirror what Supabase puts in the JWT. They are only
-- for this local transaction; they do not change the real accounts.

begin;

-- ---------------------------------------------------------------------------
-- Seed: one submission and one report owned by the ordinary user.
-- Insert as that user so the insert policies are exercised too.
-- ---------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to
  '{"sub":"<USER_UUID>","role":"authenticated","app_metadata":{}}';

-- Expected: succeeds, status = pending
insert into public.base_submissions (user_id, name, town_hall, category)
values ('<USER_UUID>'::uuid, 'RLS admin test submission', 15, 'War')
returning id, user_id, status, reviewer_id, reviewed_at;

-- Expected: succeeds, status = open
insert into public.base_reports (user_id, base_id, reason, details)
values ('<USER_UUID>'::uuid, 'test-admin-report', 'outdated-or-broken', 'RLS admin test')
returning id, user_id, status, reviewer_note;

-- Expected: RLS violation (cannot pre-fill reviewer data)
-- insert into public.base_reports (user_id, base_id, status, reviewer_note)
-- values ('<USER_UUID>'::uuid, 'test-admin-report', 'open', 'spoofed');

-- Expected: RLS violation (cannot self-approve)
-- insert into public.base_submissions (user_id, name, town_hall, status)
-- values ('<USER_UUID>'::uuid, 'bad', 15, 'approved');

-- Expected: 0 rows (ordinary user has no moderation visibility)
select count(*) as user_sees_all_submissions from public.base_submissions;
select count(*) as user_sees_all_reports from public.base_reports;

-- Expected: 0 rows updated, no error. This is the silent-RLS case the admin
-- page now reports as a failure.
update public.base_submissions set status = 'approved'
where name = 'RLS admin test submission';

-- ---------------------------------------------------------------------------
-- Admin: the same session context, now carrying app_metadata.role = admin.
-- ---------------------------------------------------------------------------
set local request.jwt.claims to
  '{"sub":"<ADMIN_UUID>","role":"authenticated","app_metadata":{"role":"admin"}}';

-- Expected: sees both rows, including the other user's
select count(*) as admin_sees_all_submissions from public.base_submissions;
select count(*) as admin_sees_all_reports from public.base_reports;

-- Expected: succeeds, 1 row; reviewer_id = <ADMIN_UUID>, reviewed_at set
update public.base_submissions
set status = 'approved',
    reviewer_note = 'RLS admin test approval',
    reviewer_id = '<ADMIN_UUID>'::uuid,
    reviewed_at = now(),
    updated_at = now()
where name = 'RLS admin test submission'
returning id, status, reviewer_note, reviewer_id, reviewed_at, updated_at;

-- Expected: succeeds, 1 row
update public.base_reports
set status = 'reviewed',
    reviewer_note = 'RLS admin test review',
    reviewer_id = '<ADMIN_UUID>'::uuid,
    reviewed_at = now()
where base_id = 'test-admin-report'
returning id, status, reviewer_note, reviewer_id, reviewed_at;

-- Expected: predicate is true only for this admin claim
select public.pdx_is_admin() as admin_predicate;

-- Expected: RLS violation. An admin session must not be able to stamp the
-- audit columns with someone else's id. The DO block catches the error so the
-- rest of the script still runs; a silent success fails the test loudly.
do $$
begin
  update public.base_submissions
  set status = 'approved',
      reviewer_id = '<USER_UUID>'::uuid,
      reviewed_at = now()
  where name = 'RLS admin test submission';
  raise exception 'FAIL: admin wrote another user''s id into reviewer_id';
exception
  when insufficient_privilege then
    raise notice 'blocked as expected: %', sqlerrm;
end $$;

do $$
begin
  update public.base_reports
  set status = 'resolved',
      reviewer_id = '<USER_UUID>'::uuid,
      reviewed_at = now()
  where base_id = 'test-admin-report';
  raise exception 'FAIL: admin wrote another user''s id into reviewer_id';
exception
  when insufficient_privilege then
    raise notice 'blocked as expected: %', sqlerrm;
end $$;

-- Expected: RLS violation. An admin session must not be able to post a
-- backdated review timestamp in reviewed_at. Same DO-block pattern: catching
-- the error keeps the script alive and fails loudly on a silent success.
do $$
begin
  update public.base_submissions
  set status = 'rejected',
      reviewer_id = '<ADMIN_UUID>'::uuid,
      reviewed_at = now() - interval '30 days',
      updated_at = now()
  where name = 'RLS admin test submission';
  raise exception 'FAIL: admin backdated reviewed_at on a submission';
exception
  when insufficient_privilege then
    raise notice 'blocked as expected: %', sqlerrm;
end $$;

do $$
begin
  update public.base_reports
  set status = 'dismissed',
      reviewer_id = '<ADMIN_UUID>'::uuid,
      reviewed_at = now() - interval '30 days'
  where base_id = 'test-admin-report';
  raise exception 'FAIL: admin backdated reviewed_at on a report';
exception
  when insufficient_privilege then
    raise notice 'blocked as expected: %', sqlerrm;
end $$;

-- Expected: the blocked writes changed nothing, and reviewed_at still holds
-- the timestamp from the earlier successful review (not 30 days ago).
select id, status, reviewer_id, reviewed_at from public.base_submissions
where name = 'RLS admin test submission';
select id, status, reviewer_id, reviewed_at from public.base_reports
where base_id = 'test-admin-report';

-- ---------------------------------------------------------------------------
-- Anonymous: no queue visibility, no updates.
-- ---------------------------------------------------------------------------
set local role anon;
set local request.jwt.claims to '{"role":"anon"}';

select count(*) as anon_sees_all_submissions from public.base_submissions;
select count(*) as anon_sees_all_reports from public.base_reports;

-- Expected: permission denied for function / RLS denial
-- select public.pdx_is_admin();

-- Expected: 0 rows deleted (anon has no delete policy on either table)
delete from public.base_submissions where name = 'RLS admin test submission';
delete from public.base_reports where base_id = 'test-admin-report';

-- ---------------------------------------------------------------------------
-- Admin delete: the new permanent-removal path.
-- ---------------------------------------------------------------------------
set local role authenticated;
set local request.jwt.claims to
  '{"sub":"<ADMIN_UUID>","role":"authenticated","app_metadata":{"role":"admin"}}';

-- Expected: 1 row deleted. Run in a transaction, so rollback restores it.
delete from public.base_submissions
where name = 'RLS admin test submission'
returning id, name;

-- Expected: 1 row deleted
delete from public.base_reports
where base_id = 'test-admin-report'
returning id, base_id;

-- Expected: 0 remaining
select count(*) as submissions_left from public.base_submissions;
select count(*) as reports_left from public.base_reports;

rollback;
