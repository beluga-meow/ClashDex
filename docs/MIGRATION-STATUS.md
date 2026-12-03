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