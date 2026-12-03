# PekkaDex data schema

This document describes the JSON files in `assets/data/`. It is a Phase 1
architecture note; individual datasets may still be partial or unverified.

## Common top-level fields

Every dataset should carry these fields where they apply:

- `schema`: integer schema version. Current value is `1`.
- `updated`: ISO date (`YYYY-MM-DD`) used by the older datasets. Retained for
  compatibility.
- `verifiedOn`: ISO date used by hand-maintained datasets. Retained for
  compatibility.
- `lastChecked`: ISO date preferred for new and sourced datasets.
- `source`: short description of where the information comes from.
- `sourceUrl`: link to the primary source, when one primary source exists.
- `license`: license or policy that applies to the source.
- `verification`: one of `verified`, `wiki-checked`, `community-summary`,
  `owner-supplied`, or `art-only`.
- `verified`: boolean. `true` only when a fact has been checked against a
  reliable current source.
- `note`: human-readable scope, limitations, or caveats.

Runtime code should prefer `lastChecked`, then `verifiedOn`, then `updated`
when displaying a check date.

## Verification levels

- `verified`: checked against a current official or otherwise authoritative
  source.
- `wiki-checked`: names and explanations checked against a cited wiki page;
  exact live-game values may not be confirmed.
- `community-summary`: role, usage, or strategy notes written by PekkaDex.
- `owner-supplied`: information supplied by the site owner and not
  independently re-checked.
- `art-only`: metadata derived from files that ship in the repository.

Unknown or unconfirmed values must be `null`, omitted, or listed in
`unverified`/`notes`. They must never be invented.

## Common record fields

Game-data records should use these fields where applicable:

- `id`: stable kebab-case identifier.
- `name`: display name.
- `summary` or `bio`/`use`: short original description.
- `sourceUrl`: source for that record, when it differs from the dataset source.
- `lastChecked`: ISO date for that record.
- `verification`: verification level for that record.
- `verified`: boolean.
- `unverified` or `notes`: list of values that still need checking.
- `art`, `artSvg`, `thumb`: repository-relative image paths, or `null`.

## Image fields

- Image paths are relative to the repository root, for example
  `./assets/heroes/barbarian-king.webp`.
- `null` means the art is not on file; the UI renders a silhouette.
- A path must resolve to an existing file. Remote URLs are allowed only when
  the dataset explicitly documents them as external.
- Original artwork is preserved. Optimized copies are separate files.

## Dataset index

`assets/data/data-manifest.json` lists every dataset, its file, category,
record count, verification level, and last check date.

`assets/data/encyclopedia.json` lists the user-facing encyclopedia categories
and links them to their pages and datasets.

## Validation

Run:

```bash
node tools/validate-data.mjs
```

The validator checks required fields, duplicate ids, category references,
image paths, and unverified records. New datasets should be added to the
validator in the same change that adds them.

## Licensing

- Fandom wiki text is CC BY-SA 3.0; reuse requires attribution and ShareAlike.
- Supercell game facts and art are used under the Supercell Fan Content Policy.
- Research does not automatically grant republishing rights.
- Each dataset and source record should state its source and license.
