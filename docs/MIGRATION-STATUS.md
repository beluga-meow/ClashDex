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

## Notes

- `20261205` cleanup originally filtered reports by `reason = 'outdated'`; it now deletes all `base_id = 'test'` rows.
- `20261206` hardening adds status/reviewer_note guards to insert policies and indexes on `user_id`.
- Production application requires explicit owner approval. Do not mark complete until execution is confirmed.
- Authenticated RLS testing is pending (no confirmed test account in this environment).
## 2026-12-07 — admin moderation

- File: `supabase/migrations/20261207000000_admin_moderation.sql`
- Adds `pdx_is_admin()` based on `app_metadata.role = 'admin'`.
- Adds admin-only SELECT/UPDATE policies for `base_submissions` and
  `base_reports`, plus `reviewer_id`, `reviewed_at` and (for reports)
  `reviewer_note` audit columns.
- Does not add ordinary-user update permissions.
- Status: **not applied**. Review and apply through the Supabase Dashboard SQL
  editor or `supabase db push`, then assign at least one admin via
  `app_metadata.role` and test the review queue.
