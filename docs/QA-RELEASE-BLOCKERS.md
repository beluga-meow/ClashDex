# PekkaDex QA report — release blockers

Do not call PekkaDex fully complete or production-ready while any of these remain
unresolved.

## Open blockers

1. Supabase migration application
   - Migrations committed but not confirmed applied in production.
   - See `docs/MIGRATION-STATUS.md`.

2. Production database migration confirmation
   - Owner must confirm successful execution and verification.

3. Authenticated RLS verification
   - Pending; no confirmed test account or service-role access in this environment.
   - Manual script: `supabase/tests/rls_authenticated_test.sql`.

4. Real verified Base Library content
   - 18 records exist, all unverified.
   - See `docs/BASE-LIBRARY-CATALOG-REPORT.md`.

5. Working Supercell copy links
   - Links on file are unverified; must be tested in game.

6. Clan Capital data and functionality
   - Scaffold only; no verified layouts.

## Notes

- No service-role key or confirmed authenticated test account is available here.
- Static SQL review and manual scripts have been prepared.
- Verification fields are left null rather than invented.