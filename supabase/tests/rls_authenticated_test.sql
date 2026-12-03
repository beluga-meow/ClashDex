-- PekkaDex — manual authenticated RLS test script
-- Run in the Supabase SQL editor as an authenticated context.
-- Replace 00000000-0000-0000-0000-000000000000 with a real auth.users.id.

begin;

set local role authenticated;
set local request.jwt.claims to '{"sub":"00000000-0000-0000-0000-000000000000","role":"authenticated"}';

-- 1. Authenticated insert (submission) — expected: succeeds, status = pending
insert into public.base_submissions (user_id, name, town_hall, category)
values ('00000000-0000-0000-0000-000000000000'::uuid, 'RLS auth test submission', 14, 'War')
returning id, user_id, status;

-- 2. Authenticated insert (report) — expected: succeeds, status = open
insert into public.base_reports (user_id, base_id, reason)
values ('00000000-0000-0000-0000-000000000000'::uuid, 'test-auth-report', 'outdated-or-broken')
returning id, user_id, status;

-- 3. Owner-only select — expected: returns only this user's rows
select count(*) as submission_count
from public.base_submissions
where user_id = '00000000-0000-0000-0000-000000000000'::uuid;

select count(*) as report_count
from public.base_reports
where user_id = '00000000-0000-0000-0000-000000000000'::uuid;

-- 4. Owner delete — expected: succeeds
delete from public.base_submissions where name = 'RLS auth test submission';
delete from public.base_reports where base_id = 'test-auth-report';

-- 5. Self-approval attempt — expected: RLS violation
-- insert into public.base_submissions (user_id, name, town_hall, status)
-- values ('00000000-0000-0000-0000-000000000000'::uuid, 'bad', 14, 'approved');

-- 6. Cross-user modification — expected: RLS violation (use a different user's row id)
-- update public.base_submissions set name = 'hacked' where id = '<other-users-row-id>';

rollback;
