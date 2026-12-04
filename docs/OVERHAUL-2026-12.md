# PekkaDex Overhaul — December 2026

This document describes the implementation shipped on the
`complete-overhaul-2026-12` branch. It is a companion to the existing
`SUPABASE-AUTH-SETUP.md`, `MIGRATION-STATUS.md` and `DATA-SCHEMA.md`.

## Architecture

PekkaDex is a static, GitHub Pages-compatible site:

- HTML pages at the repository root.
- Shared scripts in `assets/js/`.
- Design tokens and components in `assets/css/`.
- JSON game/reference data in `assets/data/`.
- Supabase (Postgres + Auth + Edge Function `coc`) for accounts, community
  submissions/reports, `profiles`, `user_state` and `hero_wishlist`.
- A service worker for install/offline behaviour.

There is no Node server in production. All dynamic game-stat lookups go through
the Supabase Edge Function so the official Clash of Clans API token never appears
in frontend code.

## What changed in this overhaul

### Hero equipment and loadouts

- The two Equipment slots are now real controls. Each slot has **Choose**,
  **Replace** and **Remove** actions.
- Slots show a compatible-equipment picker. Equipment is filtered by hero and
  duplicate picks are rejected.
- Selections are validated against `equipment.json` and saved in
  `localStorage` under `pdx.equipment.v1`.
- The Loadouts tab now has a real manager:
  - Create, name, edit, duplicate, delete, favourite and apply loadouts.
  - Both slots are required and must be different compatible pieces.
  - Saved loadouts use `pdx.loadouts.v1` and the same
    `window.PDXEquipment` selection API as the Equipment tab.
  - Corrupt or incompatible saved data is ignored rather than breaking the page.
- Corrupt selections are dropped on load instead of rendering invalid gear.

### Army Builder

- Added strict record validation for name, Town Hall range, type and text
  length.
- Added edit and duplicate actions.
- Import now validates each record, drops invalid/duplicate armies and reports
  how many were accepted.
- Export writes only normalised records.
- All rendered text is escaped.

### Army links

- Army entries support a `copyArmy` field only when it is a structurally valid
  `link.clashofclans.com/...?action=CopyArmy&army=...` URL.
- A link is labelled community-supplied and untested unless separately verified.
- When no link exists, the UI copies the composition as text rather than
  inventing a link.

### Guides

- Added a searchable knowledge-centre toolbar with category, difficulty and
  saved-guide filters.
- Added saved guides (`pdx.guideFavorites`).
- Added related-guide links and clearer verification labels.
- Existing guide text and army data remain the single source of truth.

### Pets

- Added pet search, recommended-hero filter and saved-pet filter.
- Saved pets use `pdx.petFavorites`.
- Existing pet facts and pairing notes remain labelled as community-sourced.

### Attack Planner

- Added the newer defences already present in `planner-limits.json`:
  Firespitter, Revenge Tower and Super Wizard Tower.
- Their target profiles and footprints are explicitly treated as unverified
  planner estimates, consistent with the rest of the board.
- Existing undo/reset, copy and share behaviour is preserved.

### PWA and auth cache

- Service worker cache bumped to `pekkadex-v64`.
- `auth.js` and `supabase-config.js` are now network-first, so a deploy cannot
  leave an old OTP implementation pinned in cache.
- Auth UI redirect logic continues to use
  `https://beluga-meow.github.io/ClashDex/` in production and localhost only
  during local development.

### Supabase moderation

New migration: `supabase/migrations/20261207000000_admin_moderation.sql`.

- Adds `public.pdx_is_admin()` which reads `app_metadata.role = 'admin'` from
  the Supabase JWT. User metadata is not trusted for authorization.
- Adds admin-only SELECT/UPDATE/DELETE policies on `base_submissions` and
  `base_reports`. Admins can permanently delete spam instead of only marking
  it rejected or dismissed.
- Adds `reviewer_id`, `reviewed_at` and (for reports) `reviewer_note` audit
  columns. The admin UPDATE check requires `reviewer_id = auth.uid()` so a
  session cannot record another account as the reviewer, and keeps `reviewed_at`
  within five minutes of `now()` so a review cannot carry a backdated (or
  future) timestamp. The five-minute window covers ordinary client clock skew;
  the admin page sends its own ISO timestamp.
- Does not add an ordinary-user UPDATE policy, so submitters still cannot change
  status or reviewer notes.
- Re-creates the anonymous/authenticated insert policies so the new reviewer
  columns must be null on insert.
- Existing owner read/delete policies are kept. It must run after the
  base_submissions/base_reports and RLS-hardening migrations.
- The moderation page writes `updated_at` itself for submissions, because that
  column has no trigger.

A matching secure moderation page is at `admin.html` (deliberately excluded
from navigation and marked `noindex`). It shows the queue only when the signed-in
account's `app_metadata.role` is `admin`; RLS still enforces every read/write.
Each row has a Delete button (with a confirmation prompt) that removes the row
permanently and reloads the queue; a zero-row delete is reported as a failure,
the same silent-RLS case as a blocked update.

Apply manually after reviewing against the live schema:

```bash
npx supabase db push --project-ref hrloxvshgehvkmpnnbyz
```

or paste the migration into the Supabase Dashboard SQL editor.

To create an admin, set `app_metadata.role = 'admin'` through the Supabase
Dashboard or a trusted service-role script. Never put that value in a public
client or let users set it themselves.

## External resources

`sources.html` now lists:

- Clash of Clans Wiki (Fandom) — community reference.
- Supercell Clash of Clans blog and Supercell Store — official links.
- Clash of Stats — external stats reference, not treated as a public API.
- Clash of Clans Layouts, ClashChamps, CocBaseFinder, Clash Base Links,
  CoC Bases Layouts, CoC Base Library, Base Layout Hub, CoC Prime and the
  `nschmeller/clash-bases` GitHub repository — discovery references only.
- Clash Armies and BurntBase — army/strategy references.

PekkaDex links out instead of scraping or republishing these sites. Each site
has its own terms and attribution requirements.

## Local development

```bash
python3 -m http.server 3000
```

Open `http://localhost:3000/`. The auth diagnostics panel appears only on
`localhost`, `127.0.0.1` or `::1`.

## Validation

```bash
node tools/validate-data.mjs
node --check assets/js/heroes.js
node --check assets/js/heroes-extras.js
node --check assets/js/library.js
node --check assets/js/army-builder.js
node --check assets/js/attack-guides.js
node --check assets/js/planner.js
node --check service-worker.js
```

## Known limitations

- Supabase Auth email delivery and dashboard URL/template settings still require
  manual configuration. See `SUPABASE-AUTH-SETUP.md`.
- No verified public CopyArmy encoder/link dataset is on file. The UI only
  displays links that are present in data and structurally valid.
- Live player name search is limited by the official API and the project Edge
  Function index; exact player-tag lookup remains the reliable path.
- The planner screenshot is a background image only; it is not analysed.
- Building levels, footprints and upgrade costs remain labelled unverified
  where the project does not have a verified dataset.
