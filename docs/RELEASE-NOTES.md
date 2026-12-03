# PekkaDex release notes — 2026-12-03

## Release

- Service worker cache: `pekkadex-v50`
- GitHub Pages compatible: all local assets use relative paths
- No secrets, paid services, deployment settings, or deployment actions were changed by this work

## Data and coverage

- Spells: 19 records
- Buildings: 50 records
- Achievements: 22 records
- Game mechanics: 10 records
- Troops: 42 records, plus 12 squads
- Heroes: 6 records
- Hero equipment: 30 records
- Pets: 12 records
- Skins: 173 records, 70 with artwork
- Sceneries: 73 records, 50 with artwork
- Base layouts: 18 genuine Copy Base links
- Army compositions: 22 records
- Gallery images: 52 records
- Coverage: 11 datasets tracked; 2 complete coverage, 9 partial coverage, 0 independently verified

## Verification status

- Spells, buildings, achievements, and mechanics are wiki-checked.
- Troops, heroes, equipment, bases, armies, skins, sceneries, and pets remain community, owner-supplied, or art-only records unless marked otherwise.
- Exact game stats, costs, timers, levels, prices, and obtainability are intentionally omitted or marked unverified rather than invented.
- Base and army links are labelled as supplied or untested; no Copy Base or CopyArmy links were fabricated.

## Checks run

- `node tools/validate-data.mjs`: passed, 0 warnings
- `node --test tools/test-search.mjs`: 11 passed, 0 failed
- `node tools/stamp-versions.mjs --check`: passed
- JavaScript syntax checks for changed scripts: passed
- Relative HTML asset references: 0 missing
- Service worker precache references: 0 missing

## Known limitations

- Supabase player search and profile live stats depend on deployed Edge Function and SQL migration status.
- No mobile, browser-interaction, accessibility, or Lighthouse audit was performed in these phases.
- Many cosmetic metadata fields remain null because they have not been verified.
- Several Town Halls have no genuine base layout link on file.
- Army compositions are community recommendations, not official data.

## Notes

- Existing assets were preserved; large images were not deleted solely for size.
- Phase 0 was a read-only audit. Phases 1-14 were delivered incrementally, with checks run after major changes.