# PekkaDex Base & Army Library — Repository Audit and Implementation Plan

## 1. Repository audit

### Existing base library
- `bases.html` + `assets/js/library.js`
- Data: `assets/data/bases.json` (18 verified-link records, TH9–TH18)
- Features already present:
  - Town Hall filter TH1–TH19
  - Category chips
  - Search
  - Sorting by TH or name
  - Detail dialog
  - Copy Base link
  - Favorites in localStorage
  - Verification status and last-checked
  - Source attribution

### Existing army library
- `armies.html` + `assets/js/library.js`
- Data: `assets/data/armies.json` (22 community recommendations)
- Features already present:
  - Town Hall range filter
  - Category chips
  - Search
  - Sorting by TH or name
  - Detail dialog
  - Copy army list
  - Verification status and last-checked
  - Source attribution

### Existing planner
- `planner.html` + `assets/js/planner.js`
- Manual grid and screenshot backdrop only
- No automated base recognition

### Missing for the requested advanced ecosystem
- No authorized base preview image dataset
- No popularity/download/rating data
- No structured troop/spell/housing data
- No custom army persistence or import/export
- No community submission backend
- No reliable screenshot matching dataset

## 2. Independent capabilities that can be implemented now

### Bases
- Keep TH filter, categories, search, sort, details, copy links, favorites.
- Add verified-link-first sorting without inventing popularity.
- Add a "Saved only" filter.
- Add a community submission link to GitHub Issues.
- Add expired/unverified warnings (already present; refine wording).
- Add screenshot upload/preview/removal and client-side feature extraction on `base-intelligence.html`.

### Armies
- Keep TH range, categories, search, sort, details, copy list.
- Add type filter (Air/Ground/Hybrid) and tag filter.
- Add "Saved only" filter.
- Add custom army builder with local save/import/export.
- Add copy/share as text only unless a verified format exists.

## 3. Capabilities that require additional verified data

### Base intelligence
- Reliable screenshot matching needs an authorized base preview dataset.
- PekkaDex currently has no base screenshots, so matching cannot return verified candidates.
- Proposed architecture: build a curated preview dataset with permission, extract perceptual hashes client-side, compare uploaded image hashes, rank candidates, require manual confirmation.

### Army housing validation
- Requires verified housing-space values for troops, spells, heroes, pets, siege machines and Clan Castle troops.
- These values are not currently in the repository.
- Proposed architecture: add `assets/data/housing.json` with source attribution, then validate totals in the builder.

## 4. Phases

### Phase 1 — Audit and plan
- Status: complete (this document).

### Phase 2 — Base library refinements
- Add verified-link-first sort.
- Add saved-only filter.
- Add submission workflow link.
- Refine unverified link warnings.

### Phase 3 — Screenshot matcher foundation
- Implement upload, preview, removal.
- Implement client-side image feature extraction.
- Return no verified match when no preview dataset exists.

### Phase 4 — Army library refinements
- Add type and tag filters.
- Add saved-only filter.
- Refine verification labels.

### Phase 5 — Custom army builder
- Implement local create/edit/save.
- Implement JSON import/export.
- Implement text copy/share.
- Leave housing validation disabled until verified housing data is added.

### Phase 6 — Testing and deployment
- Run existing validation and browser tests.
- Deploy only after explicit approval.

## 5. Data and source policy

- No scraping of protected databases.
- No invented links, counts, ratings, or creator names.
- No bulk copying of third-party images.
- All new data must include source attribution and verification status.
