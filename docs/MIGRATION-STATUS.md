# PekkaDex Supabase migration status

Track each migration separately per environment. A migration committed to GitHub is
not the same as a migration applied to Supabase.

## Migration inventory

| Migration | Purpose | Local | Staging | Production |
|---|---|---|---|---|
| `20261203000000_profiles.sql` | profiles table + owner-only RLS | not applied | not applied | not applied |
| `20261204000000_base_submissions_reports.sql` | base_submissions + base_reports tables + insert/select RLS | not applied | not applied | unknown (owner confirms) |
| `20261205000000_cleanup_rls_test_rows.sql` | delete RLS test rows + owner delete policies | not applied | not applied | unknown (owner confirms) |
| `20261206000000_rls_hardening_and_cleanup.sql` | enforce pending/open on insert, broaden cleanup, user_id indexes | not applied | not applied | not applied |
| `20261207000000_admin_moderation.sql` | `pdx_is_admin()`, admin SELECT/UPDATE/DELETE policies, reviewer columns, reviewer-null insert guards | not applied | not applied | not applied |

## Notes

- `20261205` cleanup originally filtered reports by `reason = 'outdated'`; it now deletes all `base_id = 'test'` rows.
- `20261206` hardening adds status/reviewer_note guards to insert policies and indexes on `user_id`.
- Production application requires explicit owner approval. Do not mark complete until execution is confirmed.
- Authenticated RLS testing is pending (no confirmed test account in this environment).
## 2026-12-07 — admin moderation

- File: `supabase/migrations/20261207000000_admin_moderation.sql`
- Adds `pdx_is_admin()` based on `app_metadata.role = 'admin'`.
- Adds admin-only SELECT/UPDATE/DELETE policies for `base_submissions` and
  `base_reports`, plus `reviewer_id`, `reviewed_at` and (for reports)
  `reviewer_note` audit columns. Admin DELETE is a second path beside the
  existing owner delete policies, so spam can be removed rather than only
  marked rejected/dismissed.
- Admin UPDATE pins `reviewer_id` to `auth.uid()` in the policy's check, so a
  review cannot be attributed to another account, and requires `reviewed_at`
  to fall within five minutes of `now()`, so a review cannot be written with a
  backdated (or future) audit timestamp. Five minutes absorbs client clock
  skew; the admin page sends its own ISO timestamp.
- Does not add ordinary-user update permissions.
- Re-creates the `base_submissions`/`base_reports` insert policies so the new
  `reviewer_id`, `reviewed_at` and `reviewer_note` columns must stay null on
  insert.
- Depends on `20261204000000_base_submissions_reports.sql` (tables) and
  `20261206000000_rls_hardening_and_cleanup.sql` (pending/open insert guard).
  Applying it alone fails because the tables/policies must already exist.
- Status: **not applied**. Review and apply through the Supabase Dashboard SQL
  editor or `supabase db push`, then assign at least one admin via
  `app_metadata.role` and test the review queue.
