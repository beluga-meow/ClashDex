# PekkaDex Base Library catalog report

Generated from `assets/data/bases.json` and `assets/data/builder-bases.json`.

## Summary

- Home Village base records: 18
- Verified records: 0
- Unverified records: 18
- Records with real screenshots: 0
- Records with creator attribution: 0
- Records with a tested Supercell copy link: 0
- Records with a community source URL: 18

## Verification status

All 18 entries currently have:

- `verified: false`
- `linkVerified: false`
- `creator: null`
- `screenshot: null`
- `dateAdded: null`

Each entry links to its Town Hall listing on clashofclans-layouts.com as a community
source. Copy-base links are present on file but are marked unverified until tested
in game.

## Required before release

- Validate each copy link in game and set `linkVerified: true` only after success.
- Add screenshots only when a permitted preview image is available.
- Add creator attribution only when it can be confirmed.
- Add `dateAdded`/`lastChecked` values for each verified record.
- Re-run `node tools/validate-data.mjs` after data changes.

## Clan Capital

- Status: scaffold only.
- No verified layouts or copy links on file.
- District navigation and honest empty states are provided.