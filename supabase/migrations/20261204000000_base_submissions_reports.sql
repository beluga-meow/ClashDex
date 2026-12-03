-- PekkaDex — base layout submissions and broken/outdated layout reports
--
-- Community-submitted base layouts and reports of outdated or broken layouts.
-- Guests may insert rows (user_id is null); signed-in users insert with their
-- own user_id. Rows are not publicly readable; only the submitter (or service
-- role) can read their own. Apply with:
--   npx supabase db push --project-ref hrloxvshgehvkmpnnbyz

create table if not exists public.base_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  town_hall smallint not null check (town_hall between 1 and 19),
  category text,
  copy_link text,
  creator text,
  source_url text,
  screenshot_url text,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.base_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  base_id text not null check (char_length(base_id) between 1 and 120),
  reason text,
  details text,
  status text not null default 'open' check (status in ('open','reviewed','resolved','dismissed')),
  created_at timestamptz not null default now()
);

alter table public.base_submissions enable row level security;
alter table public.base_reports enable row level security;

-- Submissions: anyone (including anon) may insert; user_id must match auth.uid()
-- when signed in, or be null for guests.
drop policy if exists "base_submissions insertable by anyone" on public.base_submissions;
create policy "base_submissions insertable by anyone"
  on public.base_submissions for insert
  to anon, authenticated
  with check (
    (auth.uid() is null and user_id is null)
    or (auth.uid() is not null and user_id = auth.uid())
  );

-- Submitters can read their own submissions; guests cannot read.
drop policy if exists "base_submissions readable by owner" on public.base_submissions;
create policy "base_submissions readable by owner"
  on public.base_submissions for select
  to authenticated
  using (user_id = auth.uid());

-- Reports: anyone may insert.
drop policy if exists "base_reports insertable by anyone" on public.base_reports;
create policy "base_reports insertable by anyone"
  on public.base_reports for insert
  to anon, authenticated
  with check (
    (auth.uid() is null and user_id is null)
    or (auth.uid() is not null and user_id = auth.uid())
  );

-- Submitters can read their own reports.
drop policy if exists "base_reports readable by owner" on public.base_reports;
create policy "base_reports readable by owner"
  on public.base_reports for select
  to authenticated
  using (user_id = auth.uid());

-- Indexes for review queues.
create index if not exists base_submissions_status_created_idx
  on public.base_submissions (status, created_at desc);
create index if not exists base_reports_status_created_idx
  on public.base_reports (status, created_at desc);