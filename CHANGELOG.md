# Changelog

## 2026-12-14 — The Age Checker reuses your saved export

- **No second paste.** A player check now starts from the village export that
  Village Analysis already saved in this browser. The newest saved export is
  checked at once, with the same "From your export" facts and the same API
  follow-up.
- **More than one village.** Each saved export gets its own "Check this
  export" button, so a second account is one tap away.
- **The paste box still works.** It is labelled "Or paste a new export" when a
  saved export exists, so a new export can be checked at any time.
- Cache bumped to `pekkadex-v111`.

## 2026-12-14 — Account Age reads your data export, not a typed tag

- **Paste the export in the Age Checker.** A player check now starts from the
  same Data Export text that Village Analysis takes. PekkaDex reads the player
  tag from the JSON, so you do not type a tag.
- **Export first, API after.** The Town Hall from the export and the age
  evidence show at once, marked "From your export". The official API then fills
  in the name, experience, trophies and clan. If the API does not answer, the
  export facts stay on screen and the page says so.
- **Same reader, same rules.** The Age Checker loads the shared export module,
  so a text that is not an export is refused with the same words on both pages.
  A clan check keeps the clan tag field, because a clan has no export.
- Cache bumped to `pekkadex-v110`.

## 2026-12-14 — Paste the export, no file picker

- **One import control, and it is a text box.** The "Choose File" button and
  "Read this file" are gone. Village Analysis now has one box that takes the
  copied JSON text and one "Read this text" button. The fold-out paste box and
  the saved-exports panel below stay as they were.
- **Clear steps.** The panel says to copy the text in Data Export, paste it in
  the box and tap Read this text. The hero, the optional player tag note and the
  empty state use the same words.
- Cache bumped to `pekkadex-v109`.

## 2026-12-14 — Village Analysis and Collection wear the Home page style

- **Both pages now look like the Home page.** The sky-blue background, the wood
  signboard, the parchment panels with thick wood borders, the gold buttons and
  the red label pill are the same colours and shapes the Home page uses. The old
  dark night-blue surface is gone.
- **The layout did not move.** Panel order, grids, tab bar, the one import path
  and every card size are unchanged. The new skin only changes colours, borders
  and shadows, and it applies to Village Analysis and Collection only. Card
  Studio and Account Age keep the older surface.
- **Readable on the parchment.** Titles, notes, prices, progress bars, item
  tiles, cards, the preview window and the foot now use the dark ink and the
  wood tones, so nothing stays light-on-light. The pale link button on the
  Collection hero now has a dark label again.
- **Two small layout fixes.** A panel title with a note beside it no longer
  wraps into a two-word column on a phone, and the progress bars show their
  track, so a short fill is easy to see.
- Cache bumped to `pekkadex-v108`.

## 2026-12-13 — One import path, and a cleaner file panel on desktop

- **One way to add a village.** The page had a file picker at the top and a
  second file picker with a paste box at the bottom. The paste box now sits in
  the same top panel as the file, under "No saved file? Paste the export text".
  Both read, save and paint the export the same way.
- **The bottom panel is a saved list, not a second import.** It is now "Saved
  exports on this device": open or remove a stored tag, and see its last saved
  preview. The duplicate file input, the Preview / Save / Remove buttons and
  the repeated steps are gone.
- **Layout fixes.** The file label no longer touches the paragraph above it,
  the browser's grey file button is now the site's gold button, an empty status
  line no longer leaves a gap, the panel badge stays on the header line, and
  the long dates in the Account age cards wrap inside their card instead of
  overflowing. On a phone the file name gets the whole row, with the button
  under it.
- **Each cosmetic shows its price once.** The name line no longer repeats
  "1,500 gems" next to "Shop price 1,500 gems".
- Cache bumped to `pekkadex-v107`.

## 2026-12-13 — One village JSON file shows the whole account

- **The village JSON file is now the first input.** The top of Village Analysis
  asks for the file, not a player tag. One file paints the Town Hall, the
  structures, the Builder Base, the troops, spells, pets and siege machines,
  the running timers, every skin, every scenery and the account value. A
  player tag is optional and sits in a fold-out, because the file has no player
  name, clan or war record.
- **The page stays when the API does not answer.** A saved file is enough to
  render the account, so a failed tag lookup now shows the file's figures with
  a plain note instead of an empty page.
- **Troop, spell, pet and siege levels are counted from the file.** A new
  `upgrades` function in `village-import.js` joins those rows to the export map
  and counts them against the Town Hall maximum. Rows with no max level on
  file, such as heroes and hero equipment, are listed by level and not counted.
- **Account age no longer asks for a start month.** The export carries the tag,
  a timestamp, levels and cosmetics, and no account creation date; Supercell
  does not put one in the file. The tab now says that, shows the date the file
  proves, and links to the Account Age page for anyone who knows the month.
- **New "Upgrades from your file" panel** in the Account tab: Town Hall,
  Builder Hall, structure percentages, troop percentage and running timers.
- Cache bumped to `pekkadex-v106`.

## 2026-12-13 — Account tab in Village Analysis, and a shorter Collection

- **New Account tab in Village Analysis.** It reads the saved game export for
  the loaded tag and shows the hero skins and sceneries it lists, their shop
  prices on record, and the Gold Pass count you enter. The tab also holds the
  account age check: the first date PekkaDex saw the tag, plus your own start
  month. Loading a village now records that first-seen date, so the age works
  without opening the separate Account Age page.
- **The value is a shop value, not a sale price.** It adds the prices on record
  for the owned cosmetics and the Gold Pass count at $6.99 each. PekkaDex has
  no verified price list for whole accounts, so it does not guess a sale price.
- **Collection cards are smaller.** On a phone the grid is three columns and
  each card is about 96 × 188px, so the skins list is about half as long. The
  desktop grid fits eight cards per row.
- **The Analysis tab row fits five tabs** instead of leaving Account alone on
  a second row.
- Cache bumped to `pekkadex-v105`.

## 2026-12-13 — One skin on the card, and a tracked-age label that cannot mislead

- **The home hero card no longer shows two skins at once.** The card used a
  one-second cross-fade, so the old skin stayed visible on top of the new one.
  The old image now leaves in 160ms and the new one fades in after it, so the
  two never share the card.
- **"At least 1 day" is now "Tracked for 1 day".** The account-age page counts
  from the date PekkaDex first saw the tag. A new player record can be one day
  old there even when the account is years old. The answer now says that in
  plain words and points to the start-month field. The result card label is
  "Time tracked", and its note gives the first-seen date.
- Cache bumped to `pekkadex-v104`.

## 2026-12-13 — Village Analysis in the tab bar and catalog data that cannot go stale

- **Village Analysis is now one tap away.** The bottom tab bar shows a sixth
  tab, "Village Analysis", next to Home, Players, Bases, Attack and Heroes. The
  desktop header nav keeps Players and adds Analysis as an extra seventh link,
  with tighter spacing so the bar fits, and the menu hint names it. The tab
  uses a new bar-chart icon so it is not confused with the Bases tab. Below
  1180px the header search box becomes the search icon, and below 1240px the
  install button hides, so the brand keeps its full width next to seven links.
- **The analysis comes before the import form.** A loaded village now shows its
  summary, the four section tabs and the category cards first. The game-export
  panel sits below them, so it no longer pushes the result off the first screen.
- **Catalog data follows the deploy.** `stamp-versions.mjs` now adds a content
  hash to the skin, scenery, pet, event and cosmetics JSON URLs, like it
  already did for progression and thumbs. A page that loads after a deploy
  therefore asks for the new file, even if an older service worker still holds
  the old one. The removed name "Clashoween" can no longer come back from an
  old cache.
- Cache bumped to `pekkadex-v103`.

## 2026-12-13 — Real skin names, honest shared ids and a styled date field

- **Every catalog skin now carries its real name.** `tools/fix-skin-names.mjs`
  replaces the names that came from render files ("Japan", "TTRPG",
  "Clashoween", "Mythology", "Fury Queen (2)") with the name the cosmetics
  table states: Kyudo Queen, Archer Satyr, Dark Minion Queen, Zeus King,
  Anime Fury Queen and the rest. Duplicates that appeared after the rename
  (Judgment King, Zeus King, Hades Champion) are merged into the copy that has
  art, so the catalog holds one entry per hero and name. Three render files
  with no verifiable skin name are removed instead of keeping an invented
  name. 203 entries became 197; no duplicate name is left.
- **A game id that names two skins is no longer trusted.** The source lists the
  same code for Hades Champion and Terror Champion, and for two other pairs.
  Those ids stay out of the id map and are named in `conflicts`; their names
  and prices live in `nameIndex`, so the Collection can still price them while
  the import never guesses which skin you own. `validate-data.mjs` now checks
  for duplicate hero and name pairs, conflict ids and the name index.
- **The typed start month is a real form field.** It had no `pdx-input` class,
  so it drew a white native box in the dark panel. It now uses the shared field
  style and a dark colour scheme for its picker icon.
- **The Gold Pass count updates the whole panel.** Saving the count refreshed
  the KPI row but not the Collection report, so the report still said 0.
- Cache bumped to `pekkadex-v101`.

## 2026-12-13 — Real cosmetic values, named village items and accurate ages

- **The Collection now shows what the ticks are worth.** Every skin and scenery
  is joined to a game record and to the shop price a source states. The new
  "What it is worth" panel adds them up in US dollars, converts gems at one
  stated rate (1,200 gems for $9.99), and includes the Gold Pass seasons you
  enter at $6.99 each. Earned-only items (League Medals, free rewards) and
  items with no verified price are named and left out of the total, never
  guessed. Basis and release month appear in the item preview.
- **`assets/data/cosmetics.json` is new.** `tools/build-cosmetics.mjs` builds
  it from the game ids and the clashdorm price table: 275 skins, 82 sceneries,
  262 skins priced. `validate-data.mjs` checks every id, price kind and date.
- **Village Tracker names every troop, hero, pet and gear row.** The export map
  now includes heroes (28000000…), hero equipment (90000000…), Builder Base
  troops and Builder Base heroes, which were reported as unmapped ids before.
  Cosmetics keep their game ids in the saved export, so the import preview can
  name each skin and scenery you own, show its price, and add it to the
  Collection with one button.
- **Months of age are exact for the evidence used.** The Age Checker prints
  years, months and days for a full timestamp (months only for a typed month),
  rejects future months and any month before the August 2012 launch, and shows
  the first-seen minimum beside a self-reported date.
- **The double image is gone.** A card silhouette carried `hidden` but a CSS
  rule set `display:grid`, so the big letter painted on top of the skin art.
  A global `[hidden]{display:none!important}` rule fixes that and every other
  element that relies on the attribute.
- Cache bumped to `pekkadex-v100`.

## 2026-12-12 — Design-system check and smaller art files

- **Every page now follows one checked set of rules.** `tools/check-design.mjs`
  checks the shared sheets, the skip link, `#main`, `body[data-page]`, one `h1`
  per page, and image dimensions. All 27 pages pass. The rules are written down
  in `docs/DESIGN-SYSTEM.md`.
- **Two real defects fixed by that check.** The home page skip link pointed at
  `#home` while `main` had no `#main` id, so the skip link missed the landmark.
  The profile page had two `h1` elements; the player name is now an `h2` with
  the same look.
- **Large art is re-encoded.** `tools/optimize-images.py` caps the long edge at
  1400 px and rewrites WebP at quality 80 only when the file gets at least 15%
  smaller. The first run took `assets/` from 292 MB to about 110 MB with the
  same file names, so no markup changed. PNG files are left alone.
- **Two preview defects fixed.** A wide scenery was squeezed into a 64 px box
  because `media.js` filled a placeholder size before the file loaded; the real
  size now replaces it on load, and the lightbox keeps the picture's ratio. The
  Collection lightbox also sat under the sticky header; it now paints above it.
- Cache bumped to `pekkadex-v99`.

## 2026-12-12 — Saved exports, a clear age start screen and a collection report

- **Saved exports are listed by tag.** The Import panel on Village Analysis now
  shows every saved export on the device, newest first, with its tag, saved
  date, export date and structure row count. Each row has Open and Remove. A
  player with more than one tag can switch without pasting the text again. The
  list is the same `pdx.analysis.v1` record that already syncs to
  `user_state` when signed in.
- **Account Age Checker starts with two clear choices.** Player account and
  Clan are full-width cards. The tag form appears only after a choice, with a
  Change button to go back. No lookup state is shared between the two.
- **Collection report.** The Collection page reports skins and sceneries
  missing, heroes fully collected, the closest hero and an explicit note that
  no gem or coin value is shown, because no verified price list is on file.
- **Mobile safe areas.** The header, bottom tab bar and hub pages now respect
  `safe-area-inset-*`, so the notch and the home indicator do not cover the
  menu button or the last row of a page.
- Cache bumped to `pekkadex-v98`.

## 2026-12-12 — Every export section is read and reported

- **The export parser now reads every list the game writes.** A real export also
  sends `units`, `siege_machines`, `heroes`, `spells`, `pets`, `equipment`,
  `guardians`, `helpers`, `units2` and `heroes2`, plus cosmetic lists and a
  `boosts` object. These rows were read by nobody before. Now each list is
  grouped in a "Read but not counted" list under both imported-village panels,
  with its row count, copies and game ids. Troops, heroes, pets and gear are
  not counted in the structure percentage, because the API already sends their
  levels. Cosmetic lists (decorations, obstacles, house parts, skins, sceneries)
  are summed into one line. An array list the page does not know yet is named by
  its key and row count, so it can never vanish without a word. The `boosts`
  object holds boost timers, not items, so it is not read.
- **No name or max level is guessed.** The map has no entry for hero id
  `28000000` or equipment id `90000000`, so those lists say the map has no name
  for those ids. The ids stay visible.
- Structure percentages are unchanged; tests compare an export with and without
  the other lists and assert the same current, max and counted values.
- Cache bumped to `pekkadex-v97`. `tools/test-village-import.mjs` adds four
  tests for the new sections, cosmetic counts, unknown lists and the saved shape.

## 2026-12-12 — Unmapped export rows are reported, not dropped

- **A row the map does not hold is now listed by game id and counted nowhere.**
  Both imported-village panels, including the Builder Base export panel, show a
  "Rows with no map entry" list with the id, copies and levels. No name or max
  level is guessed, and the row does not change any percentage.
- **The export now reads the Builder Base sections.** The game writes the Home
  Village in `buildings` and `traps`, and the Builder Base in `buildings2` and
  `traps2`. The parser reads all four, and each row keeps the village its
  section names. That is how an unmapped Builder Base row is still reported as
  Builder Base. A merged export without a `2` section leaves the village open,
  and such rows are listed on both tabs until the map can name them.
- Cache bumped to `pekkadex-v96`. `tools/test-village-import.mjs` adds four
  tests for the sections, the per-village unmapped list and its saved shape.

## 2026-12-12 — Builder Base counts its own export rows

- **The Builder Base tab now counts your exported Builder Base rows.** A saved
  export holds both villages, so the Builder Base tab reads only the rows the
  map marks as Builder Base. Its progress number adds those rows to the Builder
  Base troops and heroes from the API and to your own Builder Base rows. Home
  Village rows never enter that total.
- **The Builder Hall comes from the export.** Max levels use the Builder Hall
  (id 1000034) that the export reports, with the API value as fallback. A new
  "Builder Base export" panel shows the percentage, the hall and any rows with
  no max level for that hall.
- Imported rows opened in the item view are labelled "Game export" and stay
  read-only. Cache bumped to `pekkadex-v95`.
- `tools/test-village-import.mjs` adds a two-village test: each village picks
  its own hall and gets its own current, max and percentage.

## 2026-12-12 — Imported village counts toward progress

- **Export item ids now have names and max levels.** The game export writes
  numeric item ids. `tools/build-export-map.mjs` builds
  `assets/data/export-items.json` from
  [chiefpansancolt/clash-of-clans-data](https://github.com/chiefpansancolt/clash-of-clans-data)
  (MIT, pinned commit, source and licence kept in the file). That set carries the
  same `dataId` and a `townHallRequired` for each level, so the maximum for a
  Town Hall is the highest level it allows. Names, categories, village and max
  levels are copied; no game art is.
- **Imported buildings, walls and traps now count.** The Village Analysis
  percentage adds a fourth labelled group, "game export", next to the API rows
  and the manual rows. The Home Village tab shows an Imported village panel with
  category percentages, and upgrade priorities include those rows. The Town
  Hall (or Builder Hall) comes from the export itself, falling back to the API.
  Builder Base and Home Village are never mixed.
- **Unknown ids stay honest.** An id the map does not hold is still listed by
  id, reported as uncounted, and never guessed or read as level 0. A level above
  the map maximum counts as maxed, so a category cannot pass 100%.
- Cache bumped to `pekkadex-v94`. `tools/test-village-import.mjs` now covers the
  village split, the hall level, copy multiplication and the unknown-id count.

## 2026-12-12 — Village JSON import (first part)

- **Village Analysis can read the game's own village export.** Clash of Clans
  copies a JSON snapshot from Settings → More Settings → Data Export. The new
  `assets/js/village-import.js` checks that shape, drops rows it cannot read,
  and never treats a missing level as level 1. The page parses the text or an
  opened file in the browser; nothing is uploaded. A preview shows the item ids,
  copies, levels and running timers, and the user then saves it. The saved
  snapshot keeps its own tag, export date and import date, sits beside the
  manual rows and never replaces an API value.
- **Known gap.** The export uses numeric item ids and PekkaDex has no verified
  id-to-name or max-level map, so imported rows are labelled as game data and do
  not change the percentage yet. `tools/test-village-import.mjs` covers the
  validation rules.
- **Simplified the carousel fix.** The pre-shuffle of the skin list was
  redundant because the bag already shuffles; it is removed.

## 2026-12-12 — Attack Planner removed, hero carousel fixed

- **The Attack Planner is gone.** `planner.html`, `assets/js/planner.js`,
  `assets/css/planner.css` and `assets/data/planner-limits.json` are deleted.
  The home page tile and section, the drawer item, the 404 link, the Base
  Intelligence button, the events card and the Academy practice link no longer
  point at it. The Village Analysis page takes its place in the home quick tiles
  and the 404 page. The loadout planner on the heroes page and the builder-lane
  planner in Village Tools are different tools and stay.
- **Hero skin carousel no longer repeats a skin.** The shuffled bag could refill
  with the skin already on screen, so one skin showed twice in a row. The bag
  now never holds the current skin, manual moves take that skin out of the
  bag, a failed image rebuilds the bag, and the source list drops a repeated
  skin id. Cache bumped to `pekkadex-v92`.

## 2026-12-12 — Versioned generated data

- **`progression.json` and `thumbs.json` are cache-busted too.** The service
  worker serves data files cache-first, so new tiers or new thumbnails could
  stay old after a deploy. `tools/stamp-versions.mjs` now puts `?v=hash` on
  these two files inside the scripts that fetch them, in the service-worker
  precache and therefore in the pages that load those scripts. CSS and JS are
  stamped as before. Cache bumped to `pekkadex-v91`. Run the stamp tool after
  `tools/build-progression.mjs` or `tools/build-thumbnails.py`.

## 2026-12-12 — Cache-safe scripts and tested progression maths

- **Progression maths has its own module.** Percentage, totals, tier choice,
  priority score and priority bands now live in
  `assets/js/progression-core.js`, with no DOM and no network. Village Analysis
  loads it as `window.PDXProgression`, so the page and the tests use the same
  rules.
- **New Node test.** `node --test tools/test-progression-core.mjs` covers
  rounding and clamping, quantity totals, every tier boundary in
  `progression.json`, the score formula, the 5/2-level priority bands, weight
  fallbacks and row sorting.
- **Versioned service-worker precache.** `tools/stamp-versions.mjs` now also
  writes `?v=hash` onto every CSS and JS entry in `service-worker.js`. The
  cache-first handler and the page ask for the same URL, so an old precached
  copy cannot answer a new page. Cache bumped to `pekkadex-v90`.

## 2026-12-11 — Village Analysis v2 and fast images

- **Four sections.** Home Village, Builder Base, Progress and War & CWL now sit
  in a sticky tab bar under a player summary: avatar, name, tag, Town Hall,
  last-updated date, overall percentage and a documented progress tier.
- **Category breakdowns with item grids.** Ground Troops, Air Troops, Siege
  Machines, Spells, Heroes, Pets and Hero Equipment are counted from the API
  against each item's Town Hall max. Every card shows the percentage, current
  and maximum levels, levels left and a collapsible icon grid with level
  badges, maxed marks and a detail view. Search, maxed filtering and sorting
  work across the grids.
- **Buildings, defenses, walls and traps are manual rows.** The API does not
  send their levels, so PekkaDex asks for level, max and quantity instead of
  inventing them. Quantity multiplies both sides, so walls count correctly.
  The API's Builder Base troop and hero levels are counted too; the rest of
  Builder Base is manual. The two villages are never mixed.
- **One documented formula.** Completion = current total levels ÷ maximum
  possible levels × 100; remaining = maximum − current. The Progress tab shows
  the formula, the tier bands, API-only and manual totals apart, a rule-based
  priority list with explanations, recalculate and reset.
- **War & CWL uses only what the API sends.** War stars, attack and defence
  wins, clan war totals, win streak, war league and capital league are real.
  The war log, attack log and CWL history are named as unavailable.
- **Fast images.** 177 skin and scenery thumbnails were generated (2.9 MB
  total instead of 274 MB). The collection and the heroes gallery now load the
  small WebP files and keep the full art for the preview. A shared loader adds
  native lazy loading, async decoding, fade-in and a broken-image mark to every
  page, including new grids.
- `assets/data/progression.json` and `assets/data/thumbs.json` are generated
  from existing archive data by `tools/build-progression.mjs` and
  `tools/build-thumbnails.py`.
- Service worker cache is `pekkadex-v89`.

## 2026-12-11 — Collection, Village Analysis, Card Studio and Account Age

- **Collection (`collection.html`).** Every hero skin and Home Village scenery
  in the archive can be marked owned. Progress is counted for all items and per
  hero, with search, hero filters, owned/missing filters and four sort orders.
  A preview shows the art and only the facts on file. Items without art use a
  letter tile, never a stand-in picture.
- **Village Analysis (`analysis.html`).** A player tag loads live API data:
  Town Hall, experience, trophies, heroes, troops, spells, siege machines,
  pets, equipment, levels against each item's max, the biggest gaps, Builder
  Base fields and clan statistics. API blocks and your own notes carry
  different badges. Manual upgrade tracking counts what you mark done.
- **Card Studio (`card-studio.html`).** Six card types, three layouts and five
  backgrounds at 1080 × 1350. Live player and clan stats, collection counts and
  featured skin or scenery art; PNG download and the phone share sheet when
  available. Missing data stays empty.
- **Account Age Checker (`age-checker.html`).** Player and clan lookup. The
  page states that Supercell publishes no creation or founding date, records
  the first date PekkaDex saw a tag as a proven lower bound, and accepts a
  self-reported month that is labelled as such. Result cards download or share.
- The four tools are linked from the menu, the profile page and each other.
  Collection ticks, upgrade notes, card settings and age dates sync through the
  existing owner-only `user_state` table; no new table or policy is needed.
- Filipino text covers the new headings, filters and buttons.
- Service worker cache is `pekkadex-v88`.

## 2026-12-11 — A real Town Hall picker, and saved loadouts on your account

- **The Town Hall chip opens a picker.** The old `window.prompt` was replaced by
  a sheet with all 19 levels. The choice is saved in `pdx.th`, the chip shows
  `TH 13`, and "Show all levels" clears it. The picker is keyboard-usable, closes
  with Escape, and the first-visit prompt is gone. The header chip is hidden
  on a phone, so the menu gets a "Your Town Hall" entry that opens the same
  picker.
- **The choice filters the site.** The Base Library, the Army Library and the
  Builder Base Library read `pdx.th` when they load (they already did) and now
  also react at once to a new pick, without a reload. The home page attack picks
  and the planner start on the saved level instead of TH15.
- The Village Tools page shows "Town Hall 13" with links to the bases and armies
  for that level and a Change button. The tools still use your own numbers; the
  Town Hall only labels the plan and links the libraries.
- **Loadouts, gear picks, saved guides, saved pets and the Town Hall choice now
  sync.** They were missing from the `user_state` allow-list in
  `assets/js/sync.js`, so a new phone lost them even when signed in. The chip
  also updates when the account state arrives.
- Filipino text covers the picker, the tools line and the new link labels.
- Service worker cache is `pekkadex-v87`.
- Data unchanged.

## 2026-12-10 — Pet cost table total row

- **The pet cost table now ends with a total.** A last row, "Total to level 15"
  (or 10), adds up the Dark Elixir and the upgrade time of every row above it,
  so the full cost to reach max level is one line. It is worked out from the
  same `pet-levels.json` rows, not stored as a separate number.
- The note under the table says the total is the sum of the rows and that the
  data is community data, not checked in the game.
- Filipino text covers the total row and the note.
- Service worker cache is `pekkadex-v86`.
- Data unchanged.

## 2026-12-10 — Pet upgrade cost and time per level

- **Pet cards now show what each level costs.** Every pet has a closed line,
  "Dark Elixir cost and time, level 2 to 15" (10 for the pets that stop there).
  Opening it shows a table with the level, the Dark Elixir cost and the upgrade
  time.
- The numbers come from `assets/data/pet-levels.json`, built by the new
  `tools/fetch-pet-levels.py` from the community pet pages on cocwiki.com. They
  are marked as community data, like the pet levels above them, and are not
  checked in the game.
- The table is fetched only when a pet's line is opened, and only that card is
  drawn. The Pets tab still paints 12 short cards on a phone, with no extra
  request and no extra table until you ask for one.
- Filipino text covers the line, the table headings and both notes.
- Service worker cache is `pekkadex-v85`.
- Data: new `pet-levels.json` (12 pets, 148 level rows), listed in
  `data-manifest.json`.

## 2026-12-10 — Filipino text for the Equipment tab and the pet levels

- **The new Equipment and Pets text stayed English with the Filipino switch on.**
  `assets/js/i18n.js` now covers the four guide blocks (how equipment works,
  the five steps, the word list and the level caps), the tab labels, the search
  and rarity buttons, the planner, the saved loadouts and the suggested pairs.
- Numbered lines are translated with patterns, so the numbers stay as they are:
  "6 of 6 pieces shown", "Lv 1–18 · Barbarian King · wiki-checked",
  "1 to 18 · 17 upgrades", "up to 7", "DPS, boosts & ore per level (18 levels)".
- Pet cards now translate the level labels and values ("Mga level", "Upgrade
  hanggang max", "Upgrade kada level", "Gastos sa upgrade", "level ng Pet
  House"), the "Max level" line in the card meta and the level-cap sentence
  under the grid.
- Game names, item names, hero names and the advice sentences that come from
  the JSON files stay in English, the same as the rest of the data text.
- Service worker cache is `pekkadex-v84`.
- Data unchanged.

## 2026-12-10 — Quick Find removed; equipment and loadouts are one tab; pet levels

- **Quick Find is gone.** The button, the dialog, the `/` and Ctrl/Cmd+K keys and
  all their CSS were removed. `assets/js/upgrade.js` now holds only the scroll
  progress bar and the card tilt. Page transitions stay in `upgrade.css`.
- **The Loadouts tab is gone too.** Equipment and loadouts were the same
  subject, so the hero page now has one Equipment tab. It holds the how-to
  guide, the hero gear, the two-slot planner, your saved loadouts and the
  suggested pairs. Old `#loadouts/<hero>` links open the Equipment tab.
- The Equipment tab now opens with four guide blocks: how equipment works, a
  five-step how-to, a word list (Common, Epic, max level, loadout, ore,
  Blacksmith, ability) and the level caps: Common 1–18 (17 upgrades), Epic
  1–27 (26 upgrades), one upgrade per level.
- Every gear card has more detail. Below the effect it now lists the number of
  levels and upgrades, the total Shiny Ore and Glowy Ore for all upgrades, and
  the highest Blacksmith level the piece needs. These totals are summed from
  the wiki tables in `equipment-levels.js`; the full per-level table is still
  one tap away.
- The gear list has a search box and rarity buttons, with a live count, so a
  hero with many pieces is quicker to read.
- Each suggested pair now says which attack it suits, e.g. "Queen Walk" or
  "Hog Rider Raid: fast dive into one compartment". The attack line comes from
  `assets/data/loadouts.json` and is advice, not a measured result.
- **Pets have levels.** Each pet card shows its level range, how many upgrades
  it takes to reach max, that each level is one upgrade, that upgrades cost Dark
  Elixir, and that the Pet House level gates them. A line under the grid groups
  the pets by cap: level 15 for the first seven pets and the Angry Jelly, level
  10 for Phoenix, Spirit Fox, Sneezy and the Greedy Raven. This level data is
  community data and is labelled unverified.
- Service worker cache is `pekkadex-v83`.

## 2026-12-10 — Quick Find, scroll progress, card tilt and page transitions

- **The site had no fast way to jump to a tool.** A new `assets/js/upgrade.js`
  adds a "⚡ Quick Find" button at the bottom left, above the bottom tabs. It
  opens a dialog with Ctrl/Cmd+K or `/` (not while typing).
- The dialog lists ten shortcuts: find a base, pick an army, learn to attack,
  plan upgrades, player lookup, compare, troops, heroes, attack planner and
  memes. Typing searches the names in `troops.json`, `heroes.json` and
  `equipment.json`. Every result opens `search.html?q=NAME`, and a "Search
  everything" row is always first. Arrow keys and Enter work.
- The panel is dark navy `#120c2e` with violet `#8b5cf6` and cyan `#7ef0ff`
  glow. The wood and gold pages are not repainted.
- `assets/css/upgrade.css` adds a thin scroll progress bar, a slight 3D tilt on
  the small article cards (`pdx-card`, `lib-card`, `event-card`, `pick-card`,
  desktop and fine pointer only) and CSS `@view-transition` page transitions.
  All motion stops when the user prefers reduced motion.
- Live check fixed two things: the ten shortcut rows showed the word
  "undefined" instead of their label, and the tilt only matched the video grid.
  The dialog list now has a violet scrollbar too.
- `assets/js/chrome.js` loads both files once, after the page is ready.
- `assets/js/supabase-config.js` now guards `createClient`, so a page no longer
  throws when the Supabase CDN fails to load.
- Service worker cache is `pekkadex-v82` and precaches the two new files.
- Data unchanged.

## 2026-12-10 — Store, base intelligence, guides, army builder and base libraries in Filipino

- **Six pages did not load the Filipino script.** `assets/js/i18n.js` now loads
  on store, base-intelligence, attack-guides, army-builder, builder-bases and
  capital-bases.
- Static text, filters, buttons, empty states and the card labels drawn by the
  library, academy and army builder scripts have Filipino text.
- Guide titles, guide steps, army names, base names, district names and file
  paths stay as they are.
- Service worker cache is `pekkadex-v79`.
- Data unchanged.

## 2026-12-10 — Memes, reference, sources, videos and news in Filipino

- **The Filipino switch stopped before the extra pages.** `assets/js/i18n.js`
  now loads on memes, reference, sources, videos and news too.
- Static text, labels, tabs, table headings, empty states and footer links have
  Filipino text. Counts and dates such as "12 memes · 30 emotes in the archive"
  or "5 datasets tracked · 6 source pages" use small patterns.
- Brand names, wiki page titles, YouTube video titles, creator names and file
  paths stay as they are.
- Service worker cache is `pekkadex-v77`.
- Data unchanged.

## 2026-12-10 — Encyclopedia, search, troops, tools and profile in Filipino

- **The Filipino switch stopped at the main tabs.** `assets/js/i18n.js` now
  loads on encyclopedia, search, troops, upgrades and profile too.
- Static text, labels, buttons, empty states and footer links have Filipino
  text. Counts and dates such as "18 categories shown" or "15 of 42 troops
  match “dragon”" use small patterns, so the number stays and the words change.
- Data stays as the game shows it: hero, troop, pet and base names,
  descriptions and player tags are not translated.
- Service worker cache is `pekkadex-v73`.
- Data unchanged.

## 2026-12-10 — Page text switches to Filipino

- **Only the menu and headings changed language.** A new `assets/js/i18n.js`
  now swaps the visible text on the main pages: home, bases, armies, heroes,
  compare and planner.
- It matches whole text nodes, so links and bold words keep their markup. It
  also watches for text that pages draw later, such as the Compare table.
- Game names, player tags and numbers are not in the dictionary, so they stay
  as the game shows them.
- Service worker cache is `pekkadex-v72`.
- Data unchanged.

## 2026-12-10 — Language switch changes the words

- **The switch only changed the flag and the code.** It now translates the
  menu drawer and the page heading. The brand subtitle changes too.
- The menu groups, every menu label and note, the drawer hint and the language
  notes have Filipino text. The page `h1` and the header subtitle have a
  Filipino line for every page.
- The home heading keeps its line breaks and gold span when it switches.
- Data values stay as the game shows them: hero names, player tags and numbers
  are not translated.
- Service worker cache is `pekkadex-v70`.
- Data unchanged.

## 2026-12-10 — Compare, planner help, pets and language

- **Compare page had no styles.** It loaded no page stylesheet, so the heading
  fell back to a serif font and the table was clipped at the right edge. It now
  loads `heroes.css` plus a new `compare.css`: display font, a green result
  panel, a blue column for the left pick and a gold column for the right pick,
  and no sideways page scroll.
- **Compare is in the menu drawer.** It sits under Attack & planning, next to
  the Attack Planner.
- **The Attack Planner now explains itself.** A "How to use the planner" panel
  gives four numbered steps before the board. The air and ground summary and
  the army picks now have coloured backgrounds instead of plain paper.
- **Pets tab:** the repeated "ON FILE" label is gone, and the phone layout pins
  the art and the text to their own grid cells so the picture can no longer
  cover the text.
- **Language has pictures and reaches every screen.** The header chip shows a
  flag and stays visible on a phone. The menu drawer has a Language group with
  English and Filipino, each with its flag. The page `lang` also changes.
- Service worker cache is `pekkadex-v69`.
- Data unchanged.

## 2026-12-09 — Player View opens again

- **Every "View" button failed with "Something went wrong".** The player card
  asked `favHas(...)` to label the Save button, but that helper was defined
  inside the finder setup. The card code ran outside it, so each click threw a
  `ReferenceError` before any stats were drawn.
- The favorites helpers (`FAV_KEY`, `favLoad`, `favSave`, `favHas`, `favAdd`,
  `favRemove`) now sit in the shared scope, so the card renders and Save works.
- Verified with the player `#QJLQJ0P00`: stats, six heroes, Save, and the
  Favorites tab all work, with no console errors.
- Service worker cache is `pekkadex-v68`.
- Data unchanged.

## 2026-12-09 — Hero showcase shuffles by itself

- **The hero card on the home page felt manual.** It waited 12 seconds and
  moved in a fixed order, and on a phone the first tap could pause it for good
  because a touch screen has no reliable pointer-leave and the tapped button
  kept focus.
- It now changes every 5.5 seconds from a shuffled bag: every skin shows once
  before the bag refills, and the same skin never repeats back to back. The
  arrows still work, and the Left/Right keys do too.
- Hover pause is kept for mouse users only. The card still stops when the tab
  is hidden, and it does not auto-play when the reader asks for reduced motion.
- Service worker cache is `pekkadex-v67`.
- Data unchanged.

## 2026-12-09 — Readable button labels and useful search errors

- **Brown buttons showed a second, blurry copy of their label.** Page rules
  such as `body.home-page a { color: inherit }` outranked `.button`/`.pdx-btn`,
  so a link that was a button inherited the ink colour, and its 2px hard text
  shadow made the word look doubled. Link-buttons now keep a white label, and
  the hard 2px shadow on small buttons, tabs and chips is a 1px soft shadow on
  `home.css`, `components.css` and `profile.css`.
- **Every search failure said "Something went wrong".** The finder now names
  the cause: no answer from the service, a timeout, a rate limit, a refused
  request or a server fault each get their own sentence, and unexpected errors
  are logged to the console for a bug report.
- Service worker cache is `pekkadex-v66`.
- Data unchanged.

## 2026-12-09 — Season published through Supabase

- **The season editor only reached one browser.** It now offers **Publish
  live**, which writes the single `public.site_season` row through the existing
  `pdx_is_admin()` policies, so every visitor sees the same season.
- The home page reads that row first, then falls back to
  `assets/data/season.json` when the table is missing, empty or unreachable.
  The editor still has **Save draft** for a private preview, and the JSON box
  now exists for the offline fallback rather than as the only publish path.
- Publishing names the caller (`updated_by = auth.uid()` is required by the
  policy), and the database sets `updated_at` itself.
- New migration `supabase/migrations/20261209000000_site_season.sql`, not
  applied yet; the admin page names it in the error until it is.
- Service worker cache is unchanged at `pekkadex-v65`; the season script is
  re-stamped.

## 2026-12-09 — Motion, season control and encyclopedia filters

- **The header search label showed as plain text on every page.** Its
  `.sr-only` class was never defined, so "Search PekkaDex" sat beside the box.
  The class now exists in `components.css`.
- **Motion layer added.** `motion.css` and `motion.js` give every page a short
  page enter, scroll reveals with a small stagger, card hover lifts, a compact
  header once the page moves, and an anchor offset so a linked section is not
  covered by the sticky header. Everything is off with JavaScript disabled and
  with `prefers-reduced-motion: reduce`.
- **Season control on the admin page.** Staff can set the season name, start,
  end and note. The draft is stored in that browser and the page prints the
  JSON to paste into `assets/data/season.json`; the home page then shows a
  season card with a live status and progress bar. No season is published by
  default, so the card says so instead of guessing dates.
- **Encyclopedia index got search, verification filter and sort**, with a live
  "x of y categories shown" count and an honest empty state.
- **Compare page was printing raw JSON.** It now renders one aligned table of
  the fields both records share, and says "Not on file" for empty values.
- **New 404 page**, plus `robots.txt` and `sitemap.xml`.
- Sharing tags and canonical URLs added to the pages that had none.
- Service worker cache is `pekkadex-v65`.
- Data unchanged: 6 heroes, 30 equipment, 203 skins, 73 sceneries, 18 bases,
  22 armies, 52 gallery images, 42 troops, 0 warnings.

## 2026-12-02 — Phase 12: Player Profile

- **The profile tabs ignored the arrow keys.** The hero, troop, meme and
  Village Tools tab strips move with Arrow Left/Right, Home and End; the
  profile strip only answered clicks and Enter, so a keyboard user had to Tab
  through every tab. It now matches the others, with proper `tabindex`
  roving and `aria-controls` on each tab.
- Focus-visible outline added to the profile tabs (they previously had none),
  and the battle delete button is raised to the 44px tap target.
- Service worker cache is `pekkadex-v40`.
- Data unchanged.

## 2026-12-02 — Phase 11: Memes & Emotes

- **The meme tabs ignored the arrow keys.** The hero, troop and Village Tools
  tab strips move with Arrow Left/Right, Home and End; the meme strip only
  answered clicks and Enter, so a keyboard user had to Tab through every tab.
  It now matches the others.
- **The viewer let focus escape to the gallery behind it.** Tabbing past the
  close button dropped onto the page behind the scrim. Focus is now trapped
  inside the dialog, and Tab keeps the close button as the only stop; Escape
  still closes and returns focus to the tile that opened it.
- The grid's loading state is cleared on a load failure instead of staying
  `aria-busy` forever, and the scrim is removed from the tab order so it no
  longer takes a stop of its own.
- Service worker cache is `pekkadex-v39`.
- Data unchanged: 31 memes, 21 emotes, 0 warnings.

## 2026-12-02 — Phase 10: Attack Planner

- **Keyboard focus was lost on every tap of the board.** Placing a defence
  repainted all 144 squares, which removed the square that had focus and
  dropped it onto the page body — one placement per trip to the top of the
  page. Focus now returns to the same square, and choosing a defence in the
  palette keeps focus on that token.
- **Nothing was announced when something was placed.** The ranking panel was a
  live region that re-read four armies on every tap, and the status line stayed
  empty. The ranking is no longer live; the status line now says what was
  placed or removed and where, e.g. "X-Bow placed at row 2, column 4. 2
  defences on the board."
- **The squares were 21px on a phone.** The board now keeps ~40px squares and
  scrolls inside its frame below 560px, with a one-line swipe hint that only
  appears at that width. The optional screenshot is stacked in the same grid
  cell as the board so it stays aligned while the frame scrolls.
- Planner pick links open the army they name (`?army=<id>`) instead of the bare
  library, and the small buttons and opacity slider are 44px tall.
- Service worker cache is `pekkadex-v38`.
- Data unchanged: 22 armies, 0 warnings.

## 2026-12-02 — Phase 9: Attack Guides

- **Every jump link landed under the header.** The guide cards had a 16px
  `scroll-margin-top` while the sticky header is 64–72px tall, so tapping
  LavaLoon put its heading behind the header. The cards now clear 84px, the
  offset the hero edition already uses.
- **Deep links landed in the wrong place.** `#guide-…` links scrolled before
  the Attack Academy panel above finished loading; when that panel grew, the
  card was pushed back out of view. The jump now re-runs once the page has
  settled, instantly rather than animating into the wrong spot (which also
  respects `prefers-reduced-motion`).
- **The whole guide area was a live region.** `#guideApp` announced all six
  guides on every load. It is a plain container with `aria-busy` around the
  loading state now.
- **Academy picks open the army they name.** They all pointed at the bare Army
  Library; each now uses the existing `?army=<id>` deep link.
- Guide jump tabs are 44px tall instead of 42px, and a missing siege machine
  reads "Not on file" like every other missing fact.
- Service worker cache is `pekkadex-v37`.
- Data unchanged: 6 guides, 22 armies, 0 warnings.

## 2026-12-02 — Phase 8: Troop Library and the cache-busting gap

- **Five shared files were never cache-busted.** `tools/stamp-versions.mjs`
  only rewrote a reference that already had `?v=`, so anything added without
  one stayed unversioned forever. `media.js` (loaded by all ten pages),
  `academy.css`, `memes.css`, `planner.css` and `troops.css` were in that state:
  after a deploy a returning visitor could keep the old file until a hard
  reload. The tool now versions any local `.css`/`.js` reference whether or
  not it already has a query string; 15 references were stamped across the
  ten pages.
- **The troop tabs ignored the arrow keys.** The hero and Village Tools tab
  strips move with Arrow Left/Right, Home and End; the troop strip only
  answered clicks and Enter, so a keyboard user had to Tab through every tab.
  It now matches the other two.
- The results line said "1 troops shown"; it now says "1 troop shown".
- Service worker cache is `pekkadex-v36`.
- Data unchanged: 42 troops (17 elixir, 9 dark, 16 Super), 12 squads, 0
  warnings.

## 2026-12-02 — Phase 7: Village Tools

- **The guide greeted planners with the army page's line.** `upgrades.html`
  borrowed `data-guide="armies"`, so Village Tools said "Ready for battle,
  Chief?" with the Mad portrait. It now has its own `plan` mood ("Let's plan
  the grind, Chief!") using the info portrait. Home, Army Library, Attack
  Guides and Profile keep the lines they had.
- **The countdown tick stole keyboard focus.** The tracker list is redrawn every
  five seconds; tabbing to a Start, Collect or Remove button and waiting meant
  the button was replaced and focus dropped to the page. Focus now returns to
  the same action on the rebuilt card.
- **Two lists announced themselves on every repaint.** `#calcRows` was a live
  region, so typing in one field re-announced every row, and `#trackList`
  re-announced the whole queue every five seconds. Both are plain containers
  now; `#calcSummary` and `#trackStatus` still announce results and changes.
- **Tap targets.** Calculator and tracker inputs were 38–42px and the tracker's
  Start / Collect / Remove buttons 38px; all are 44px on a phone now.
- **The address bar named the wrong tool.** Switching back to the calculator
  kept `#tracker` in the URL, so a reload opened the tracker. The hash now
  always matches the panel on screen, and `#tracker` still deep-links.
- Service worker cache is `pekkadex-v35`; cache-busters restamped.
- Data unchanged: 22 armies, 18 layouts, 0 warnings.

## 2026-12-02 — Phase 6: army library detail

- **The army detail sheet opened with an empty panel.** It reserved a 130px
  brown artwork block and filled it with nothing, which reads as broken
  artwork. It now shows the Town Hall badge for the army's lowest Town Hall
  with a caption below it saying that is what it is — no army screenshot exists
  on file.
- **That panel was clipping artwork.** Its height was pinned to `min-height`
  and it ignored the image inside, so the 150px badge lost its bottom edge on
  both libraries. It now has a definite 168px height and the image scales to
  fit, which fixes the base detail sheet too.
- **Every army detail now lists what is not verified.** The JSON already
  records it per army (composition against the current balance, CopyArmy link,
  last-updated date); the sheet shows those three lines instead of only a
  generic sentence, matching the base sheet.
- Army cards carry the same honesty line as base cards: community
  recommendation, not re-tested.
- `armies.html` no longer claims "Town Hall 1 to 19" in its meta description or
  "a plan for every Town Hall" in the intro: the library starts at TH3.
- The base library's Phase 5 fixes are shared code, so the detail sheet stacking
  (900, under the drawer, above header and tab bar), the Tab trap, Escape, focus
  return and filter focus restore were re-checked on `armies.html`.
- Service worker cache is `pekkadex-v34`; cache-busters restamped.
- Data unchanged: 18 base layouts, 22 armies, 0 warnings.

## 2026-12-02 — Phase 5: base library polish + readable More menu

- **The More menu lost its duplicates.** Home, Players, Bases, Attack and
  Heroes already sit in the header nav and the bottom bar, so the drawer no
  longer repeats them. It now holds the eight destinations that had no tab:
  Attack Guides, Attack Planner, Encyclopedia, Equipment, Troops, Memes &
  Emotes, Village Tools and Profile, with a one-line note saying where the main
  tabs are.
- **The drawer is readable on a phone.** At 360px it was two 150px columns with
  cream label text on cream cards and an oversized faint icon behind each one.
  Labels, notes and icons now keep the dark ink colour at every width, icons
  are a fixed 26px, and the list is one column below 560px.
- **The base detail sheet opened underneath the chrome.** It sat at `z-index:
  90` while the sticky header is 600 and the bottom bar 500, so the header and
  tab bar covered the top and bottom of the sheet. It is now 900, under the
  menu drawer only, and the copy toast (940) no longer hides behind the tab bar.
- **Keyboard.** Tab is trapped inside the open detail sheet and returns to the
  card button on close. Changing a Town Hall or category filter re-renders the
  chip rows, so focus is put back on the chip that was pressed instead of
  dropping to the page.
- **Mobile sheet bar.** At 360px the title, "Back to Base Library" and the close
  button now wrap instead of squeezing the title; card action buttons stretch
  rather than overflow.
- `bases.html` no longer advertises "Town Hall 1 to 19" in its meta description:
  the library holds TH9–18 layouts, which is what the page body already says.
  The results grid is no longer an `aria-live` region (the count already is), so
  a filter change no longer re-announces every card.
- Service worker cache is `pekkadex-v33`; cache-busters restamped.
- Data validation unchanged: 18 base layouts, 22 armies; 0 warnings.

## 2026-12-01 — Phase 4: catalog polish (heroes, equipment, cosmetics)

- **Catalog accessibility and honesty pass.** Tap targets for the hero target chips and equipment level tables now meet the 44px minimum. Smooth scrolling (hero detail entry, guide jump links) respects `prefers-reduced-motion`. Page titles update when switching encyclopedia tabs so history and screen readers reflect the view.
- **Keyboard.** Escape now leaves a hero detail view the same way the “All heroes” link does, matching the dialog Escape behaviour.
- **Icon consistency.** The pet card fallback for missing art uses the shared SVG icon sprite instead of an emoji, so the page no longer mixes emoji into the icon system.
- **Cache.** Service worker cache is `pekkadex-v32`; cache-busters restamped.
- Data validation unchanged: 6 heroes, 30 equipment, 173 skins, 73 sceneries; 0 warnings.

## 2026-11-29 — Phase 3: skins and sceneries

- **Scenery cards now show the scenery.** `tools/rebuild-art-paths.mjs` asked
  for an icon thumbnail but still applied its default penalty against files
  named "icon", so the icon never won and every card showed the 4:3 in-game
  screenshot — the one where the diamond village grid takes up the middle.
  The penalty is off for the card lookup, 31 sceneries gained their own
  artwork, and a uniqueness guard stops one icon standing in for two entries
  (Magic and Epic Magic); the screenshot stays as the fallback there.
- **The lightbox keeps the large original.** The card is the artwork, the
  full-screen view is still `Scenery_Ingame_*`, and a small "Card artwork"
  thumbnail in the details shows the two are a pair. No `art` path changed and
  no image file was modified or deleted.
- Camera-style cropping no longer cuts portrait artwork: scenery card media
  letterboxes instead of `object-fit: cover`, and the 16:10 card does not
  stretch the portrait icons.
- Cards say what they have — "Artwork + in-game view", "Artwork", "In-game
  view" or "No art on file" — instead of always promising "View scenery".
- The gallery states its art coverage (70 of 173 skins, 50 of 73 sceneries) and
  adds an **Only entries with art** filter for both tabs, so the 103 skin
  placeholders do not have to fill the grid. Nothing was removed: with the
  filter off, every entry is still listed.
- The scenery grid drops to two columns on phones instead of one oversized
  card per row.
- Service-worker cache is `pekkadex-v31`.

## 2026-11-29 — Phase 2: homepage and menu pass

- **Hero.** The three decorative avatar bubbles behind "Made for Chiefs" are
  gone: they looked like fabricated user proof. The line now states something
  true (fan-made, no account needed to browse) and the hero copy no longer
  calls every base link "real" when no base link is link-verified in the data.
- **Feature banner.** Dots are plain buttons with `aria-current` instead of
  fake tabs with no tab panels, and the carousel has a visible Pause/Play
  control, so it can be stopped without hovering. Pausing still survives
  hovering, keyboard focus and tab switches; `prefers-reduced-motion` starts it
  paused.
- **Pick of the day.** The section no longer claims a "verified archive" (the
  skin data has no verified records). The card button now names its real
  destination — skin gallery, scenery gallery or pets tab — instead of always
  saying "Open the Encyclopedia".
- **Quick tiles and copy.** The Base Library badge reads "TH9–18 · 18 layouts"
  and its copy says Town Hall 9 to 18; the data holds 18 links across those
  ten Town Halls, not 1–19. "Real in-game Copy Base link" became "Copy Base
  link on file". Tile captions are shorter, so at 360 px "Copy Base links"
  and "Builders, boosts & queues" no longer wrap to three lines.
- **Drawer labels.** On the homepage, `body.home-page a { color: inherit }`
  overrode the drawer link colour, so every menu label was pale gold on cream.
  The drawer link rule now has the specificity to win.
- **Attack section.** The "AI attack analysis" label is removed from the
  homepage and from `attacks.js`: the score is a deterministic fit formula, and
  the dial now reads "FIT SCORE". The README no longer describes the academy
  as AI.
- **Event news.** `events.json` no longer says the Attack Planner is "on the
  way"; it now announces the live planner and links to `planner.html`. The
  no-JavaScript seasonal card no longer contains filler about "PekkaDex
  developers" and links to seasonal cosmetics.
- **Menu.** The 13 destinations are grouped into Play, Archive and Your
  village, and the ☰ button is now present at every width, so desktop visitors
  can finally reach the Attack Planner, Troops, Memes, Profile and the rest.
  The header "Attack" link now goes to the Army Library (`armies.html`), the
  same destination as the bottom "Attack" tab, instead of `attack-guides.html`.
- Service-worker cache is `pekkadex-v30`; stylesheet/script cache-busters were
  restamped.

## 2026-11-29 — Phase 1: one header, visible focus, chrome cache-busting

- The header is no longer copied into ten HTML files. Each page keeps an empty
  `<header class="site-header" data-chrome-header>` and `chrome.js` renders the
  brand, the six main-nav links and the profile button from one table, choosing
  the subtitle and brand mark from the page name. The script now sits directly
  under that shell, so the bar is drawn while the page parses and never flashes
  empty. A `<noscript>` list keeps the main destinations reachable with
  JavaScript off.
- Keyboard focus is visible again on the cream paper panels: the ring is a 3px
  gold outline with a 2px ink edge outside it, which reads on the wood chrome,
  the sky-blue page and the paper panels alike. The old single white ring
  disappeared on paper. Text fields keep their dark ring.
- `chrome.css` is cache-busted with the same content hash as every other
  stylesheet (`node tools/stamp-versions.mjs`).
- The service worker now registers from `chrome.js`, so it is registered on all
  ten pages instead of the homepage only. Cache is `pekkadex-v29`.
- `heroes.html` asked for the Lilita One stylesheet twice (a `preload` plus a
  `stylesheet`); the redundant preload is gone.
- The homepage quick tile for the Attack Planner no longer says "Soon": the
  planner is live and the tile has always linked to it. Its unused
  `.quick-tile__soon` rule is removed.

## 2026-11-28 — Troop usage accuracy and dead code removal

- `troops.js` no longer substring-matches the whole army record. "Seen in"
  now splits the composition field into segments and credits only the longest
  troop name in each, so strategy prose, hero names (Minion Prince, Dragon
  Duke) and other troops' names (Sneaky Goblins, Super Barbarians) can no
  longer credit the base troop.
- Removed the dead `buildTabbar()` path in `app.js` (the site chrome owns the
  bottom bar) plus the empty `buildHeroes()` stub, and deleted the unused
  `assets/js/heroes-encyclopedia.js`.

## 2026-11-28 — Seven-phase rebuild: one chrome, gallery, troops, academy, planner

### Phase 1 — foundations
- One sticky header on all seven pages, owned by `chrome.css`; the duplicate
  block in `home.css` is gone. `.cx-tabbar` is built once by `chrome.js`.
- `media.js` swaps a broken image for a labelled silhouette everywhere.
- Art matcher rewritten (`tools/rebuild-art-paths.mjs`): word splitting,
  hero-marker guard, render-suffix trim, alias table, URL-encoding. Skins
  66 → 70, sceneries 40 → 50, equipment 15 → 20, pets 10; 0 missing paths.
- Attack cards merged into one ranked list; Village Tools rows are responsive;
  pet cards, filter labels, focus states and skeleton loaders fixed.

### Phase 2 — homepage
- Rotating feature banner (3 real hero portraits), PekkaDex-only `events.json`
  news, a deterministic pick of the day, four quick tiles, a planner teaser and
  an IntersectionObserver reveal that respects `prefers-reduced-motion`.

### Phase 3 — navigation, gallery, encyclopedia
- Drawer now lists **13 destinations**; each one exists and marks the current
  page with `aria-current`. The menu button carries `aria-expanded`.
- New `memes.html`: 31 memes plus 21 emotes, search, hash-routed tabs and a
  full-screen viewer. `assets/data/memes.json` only points at art already in
  the repository; no picture is generated or hotlinked.
- `heroes.html` index redesigned into a hero hall (roster totals, portraits,
  target filter, search) with gear/skin counts on every card.

### Phase 4 — troops
- New `troops.html` and `troops.json`: 42 troops, 16 Super Troops with their
  real repository icons, and 12 squads with banner and info art. "Seen in" is
  derived from `armies.json`; housing space, levels and damage are deliberately
  absent because they are not verified data.

### Phase 5 — attack academy
- `attack-guides.html` opens with a six-stage Academy path (`academy.json`) and
  a Town Hall picker that ranks only armies whose TH range covers that base.

### Phase 6 — attack planner
- New `planner.html`: a 12×12 board, 12 defence tokens (air / ground / both),
  an optional screenshot drawn behind the grid (never analysed, never
  uploaded), a live air-vs-ground count, a rough fit score for the armies on
  file, copyable plan text and a `localStorage` save.
- The homepage planner teaser now links the live tool and says what the score
  does and does not know.

### Phase 7 — Village Tools backup
- The tracker can download its backup as a dated JSON file and import one,
  alongside the existing copy/paste restore. Notification alerts and the
  builder-lane planner are unchanged.

### Checks
- `node --check` on every script, every JSON parsed, `validate-data.mjs` now
  also validates the gallery, troop and academy files (52 gallery images,
  42 troops, 0 warnings), and every local `src`/`href` on the touched pages
  resolves.

## 2026-11-28 — Player Finder pipeline, exact matching, PWA installability

### Player Finder
- Root cause of "janjan is not found": the live shared index held about 465
  players and did not contain that name. The pipeline only indexed players
  when a clan's Members list was opened; **opening a player profile by tag
  never saved that player**, and the repository had no base schema migration.
- The `coc` Edge Function now indexes the profile returned by
  `/players/#TAG`, keeps `search_name` correct, honours the "exact name"
  filter (it was ignored before), adds `offset`/`next_offset` pagination and
  reports `index_total` + `newest_update`.
- New `supabase/migrations/20261124000000_player_index_base.sql` creates the
  four tables, the rate-limit function and indexes that only existed by hand;
  `20261128090000_player_search_sync_fix.sql` makes the trigger the final word
  on `search_name` and repairs rows missing it.
- UI: debounced suggestions from real index rows, ranked exact → prefix →
  contains and drawn from both a prefix request and a wider one, so a short
  prefix like "red" shows the Reds instead of six high-trophy names that merely
  contain it; coverage/freshness line,
  per-row match quality (Exact / Starts with / Contains / Similar), index
  freshness, distinct invalid / no-match / not-indexed / rate-limit / server
  states with Retry, and "Search a clan to index its members". After Members
  indexing, a "Search … again" button retries the failed name.
- `assets/js/player-search.js` holds the tested ranking, freshness and
  empty-state wording; `tools/test-player-search.mjs` (14 tests) and
  `tools/probe-live-search.mjs` cover it. Duplicate names stay separate by tag.

### PWA / install
- Manifest now has a stable `id`, `scope`, language, categories, 192/512 PNG
  icons and a maskable 512 icon (generated nav/gold shield artwork, not game
  art), plus an `apple-touch-icon` and a matching navy `theme-color`.
- Service worker cache bumped to `pekkadex-v26`; the offline fallback now only
  serves `index.html` for navigations, not for missing images or JSON.
- No APK exists in the repository and none is linked; the Install app entry
  keeps offering the real PWA install flow and says so.

## 2026-11-28 — Village Tools, Attack Guides, encyclopedia extras, art upscale

### Home page
- The heroes section is now a `.pdx-panel` with a new
  `assets/heroes/encyclopedia-banner.webp` (1320×480, built by
  `tools/make-banner.py` from the six portraits already in the repo), a short
  description and a centred gold “Open the Encyclopedia” button.
- New **Recurring In-Game Events** panel powered by `assets/js/timers.js`:
  Raid Weekend (Fri 07:00 → Mon 07:00 UTC), Clan Games (22nd 08:00 → 28th
  08:00 UTC), weekly League Reset (Mon 05:00 UTC) and Season End / CWL /
  Trader Refresh (1st, 08:00 UTC). Windows are computed in UTC, shown in the
  visitor's timezone, refreshed every 15 seconds, and the panel says Supercell
  can move events.
- New **Village Tools** section linking `upgrades.html`, and the Attack Academy
  heading now links **Attack Guides & Queen Walk** as well as the Army Library.

### Village Tools (`upgrades.html`, `assets/js/upgrades.js`, `assets/css/tools.css`)
- **How long to max** calculator with builders, builder/research time and cost
  boosts, an optional longest single upgrade, and add/remove rows
  (Builders | Laboratory | Other queue, d/h/m, gold, elixir, dark elixir).
  Builder work = max(total builder time × (1 − saved) ÷ builders, longest × (1 − saved));
  the lab and "Other" queues run in parallel and the finish is the slowest of
  the three. Outputs total time, finish date, per-queue times, discounted
  resources and a what-if table for 1–6 builders. “Load example numbers” is
  clearly labelled sample data; Clear resets it.
- **Upgrade Tracker** with queued/running items, progress bars, Collect,
  Start now, Remove, a greedy builder-lane planner with a timeline (one lane
  per builder plus the Laboratory), optional in-page notifications, send queue
  to the calculator, copy/restore backup JSON and a two-step Clear.
- Everything persists in `localStorage` behind try/catch. There are **no**
  built-in Town Hall costs or timers.

### Attack Guides (`attack-guides.html`, `assets/js/attack-guides.js`, `assets/data/attack-guides.json`)
- Three-part Queen Walk guide (basics, setup, running the attack) plus common
  mistakes and practice tips.
- Short guides for LavaLoon, Hog Rider Raid, Queen Charge Hybrid, Fireball
  Warden Walk and Mass Dragons. Their ids match `armies.json`; troop lists,
  spells and step plans are merged from that file so there is one source.
- Linked from `armies.html` and from the home page Attack Academy.

### Heroes Encyclopedia (`heroes.html`, `assets/js/heroes-extras.js`)
- Three new tabs routed by hash: `#loadouts/archer-queen`, `#pets`,
  `#guides/squads`. Each loads its JSON lazily.
- **Loadouts** (`loadouts.json`): 18 suggested two-piece pairs over the six
  heroes, with real `equipment.json` art and ids, a hero picker and links to
  the matching attack guide. Every card is marked as a suggestion
  (`verified: false`).
- **Pets** (`pets.json`): Pet House facts, max level by Town Hall, the full
  L.A.S.S.I stat line, the other eleven pets by name and unlock order only,
  and "which pet for which hero" suggestions. Unconfirmed records show an
  **Unverified** chip.
- **Guides** (`guides.json`): supercharge levels, squads (levels 2–5 on file,
  unknown levels left blank) and the Blacksmith / hero equipment unlock table.

### Art, tooling and housekeeping
- `tools/upscale-art.py` added. It only ships an upscale where the page really
  shows the art large: the **skin sheet** (560px, quality 82) and the
  **full-screen scenery previews** in `assets/sceneries/alternates` (800px,
  quality 86). Both use alpha bleed, light denoise, Lanczos, two unsharp
  passes and a re-thresholded alpha edge.
  Equipment cards, scenery thumbnails and hero portraits render at 140–280px,
  so those groups were reverted to their original files — upscaling them
  tripled the payload for no visible gain. The script still knows all five
  groups; its default run is the two large-display groups, and `--only all`
  remains available for a deliberate run.
  Result: `assets/` is 12 MB instead of 20 MB (the originals were 4.7 MB).
  It is idempotent and cannot add detail that the source does not have.
- `tools/make-banner.py` builds the encyclopedia banner.
- `tools/validate-data.mjs` now also checks `attack-guides.json`,
  `loadouts.json`, `pets.json` and `guides.json` (including that loadout item
  ids and guide army ids exist).
- Army Library cards now show the Town Hall artwork for the army's lowest
  Town Hall. There are still no layout screenshots in the repository, so no
  card pretends to show one.
- The home menu has an **Install app** entry (`assets/js/install.js`). There is
  no Android APK, and the sheet says so honestly; it offers the real PWA
  install route instead.
- Service worker cache bumped to `pekkadex-v25`; all new CSS/JS tags are
  cache-busted by `tools/stamp-versions.mjs`.

## 2026-11-27 — Home page and profile on the design system

### Removed the guessed coc-prime URLs
- Deleted `BASE_SOURCES` and the Town Hall browse pattern
  (`coc-prime.com/base-library/browse/hv/th{th}`) that came in from `main`. The
  pattern was never checked, so no card or empty state builds a coc-prime URL
  any more.
- The Base Library empty state and the `bases.html` note now name only
  CocBaseFinder, and say plainly that PekkaDex does not check it.

### Home page
- Deleted the injected sample base/army library from `app.js` (the fabricated
  `LAYOUTS` list, `loadLayoutsFile`, `buildLibrary` and its copy-link sheet).
  The `#bases` section is now a single panel that links to the real
  `bases.html` and `armies.html`, so nothing on the home page duplicates them.
- Rebuilt `index.html` on `tokens.css` + `components.css` with a new
  `assets/css/home.css`: wood header, sky hero, parchment panels, the account
  panel, the player/clan finder, the Attack Academy and the footer all use the
  shared tokens. The `html.cx` runtime theme and its ~420-line injected
  stylesheet are gone, as is the pre-paint spinner gate that hid the page
  until JavaScript ran.
- The Attack Academy styling moved out of `attacks.js` into `home.css`; no
  page injects CSS from JavaScript now.

### Profile page
- `profile.html` loads `tokens.css` + `components.css` and uses the shared
  `pdx-btn`, `pdx-field` and `pdx-input` components.
- `profile.css` is on the tokens. It previously referenced `--hx-title`, which
  was never defined anywhere, so every profile heading fell back to 16px body
  text; it now uses `--font-display`.

### Cleanup
- **Deleted** `assets/css/style.css` (2759 lines) and `assets/css/pekka.css`.
  No page or script references them.
- Added `pdx-btn--sky`, `pdx-btn--danger` and `pdx-btn--sm` to
  `components.css`; service worker cache bumped to `v24`.

## 2026-11-26 — Base Library, Army Library, Lady Villager guide, Scenery Shop

### Base Library (`bases.html`)
- **Added** a dedicated page with Town Hall 1–19 filter tiles, the eight requested categories (War, Farming, Trophy, Hybrid, Anti-3-Star, Anti-Air, Anti-Ground, Progress Base), search and three sort orders.
- **Added** a detail view per layout with the Copy Base link, an Open link button, the source and an explicit “what is not verified” block. Filters live in the query string; `?base=<id>` opens one layout.
- **Added** `assets/data/bases.json` and `tools/build-bases.mjs`. Only the 18 home-village rows in `layouts.json` that already carried a genuine `link.clashofclans.com` Copy Base link were imported. TH1–TH8 and TH19 have no link on file, so they show an honest empty state with links to coc-prime and CocBaseFinder instead of invented layouts.
- Each card labels its link “supplied with the project · not re-tested”; the pass did not open the game, so nothing claims to be re-verified.

### Army Library (`armies.html`)
- **Added** a page with Town Hall range filtering (1–19), all ten requested categories, search and sorting, plus a detail view listing army, spells, siege machine, heroes/equipment, the attack plan, risks and source.
- **Added** `assets/data/armies.json` and `tools/build-armies.mjs`: 17 records ported from the Attack Academy data and five classic farming archetypes (BARCH, Goblin Knife, Sneaky Goblins, Mass Miners, Super Barbarians) — 22 armies total.
- No fake CopyArmy links: the game has no public per-army web link, so “Copy army list” copies the composition and plan as text. Siege machine and equipment stay open where no recommendation is confirmed.
- Event and Challenge armies are a filter category with an honest empty state — no verified composition is on file yet.

### Lady Villager guide
- **Added** `assets/js/villager.js` and `assets/css/villager.css`: one stationary portrait with one page-aware line — greeting on the home page, “Ready for battle, Chief?” on `armies.html`, “Whoa! Look at those stats!” on `profile.html`, and the pleading farewell when sign-out is clicked (the real sign-out is never blocked or delayed).
- The guide floats above the mobile tab bar, fades in once, can be dismissed, and remembers the dismissal for the session. It never covers the header or the tab bar.
- The six `Villager_*.webp` expressions were uploaded to the repository root during this work and are now in `assets/villager/`. The guide uses `info` for the welcome, `Mad` for the Army Library, `Shocked` for the profile and `pleading` for the farewell. It deliberately does not cycle expressions every few seconds: the brief asks for a stationary guide, so the only motion is the one-time fade-in. The medallion remains as a fallback if a file goes missing.

### Home page encyclopedia cleanup
- The Clash Heroes Encyclopedia section now contains exactly a title and one “Open the Encyclopedia” button. The injected archive card, hero chips and shortcut cards are gone from `app.js`; every page and all cosmetics remain available on `heroes.html`.
- Base and Attack sections link out to the new full libraries (`bases.html`, `armies.html`) while keeping their existing teaser content.

### Skins and Scenery Shop
- Skin details now list release date and availability alongside hero, season, price tier and rarity, each saying “Not on file yet” when unknown, and include a Back to skins button. Every skin card was already clickable; the count is 173.
- The sceneries tab is presented as a Scenery Shop: “STEP 1 · PICK A SCENERY”, one card per scenery (73), a full-screen matching preview with release date and price only when known, and a Back to Scenery Shop button.
- `released` is now part of the skin/scenery schema (`null` until reviewed).

### Checks and data
- `validate-data.mjs` now also validates `bases.json` and `armies.json`: Town Hall ranges, category references, unique ids/links, real Copy Base link format, non-empty strategies, and that `copyArmy` stays null.
- New build scripts: `tools/build-bases.mjs`, `tools/build-armies.mjs`.

## 2026-11-25 — design system, data layer, heroes encyclopedia, search groundwork

### Phase 1 — design system cleanup
- **Added** `assets/css/tokens.css`: colours, an 8-point spacing scale (`--s-1` … `--s-8`), radii, shadows, rarity colours, one display font (Lilita One) and one body font (system stack). `--tap: 44px` is the minimum tap target.
- **Added** `assets/css/components.css`: one card (fixed `aspect-ratio`, lazy image, consistent frame), chip, button, tab, bottom sheet, lightbox, skeleton, field, empty state, status text and the shared `.cx-tabbar` mobile bar.
- **Added** `assets/icons/icons.svg`: a 16-symbol stroke icon sprite. No UI emoji remain on the heroes page; the brand, header buttons, stat icons, auth emblems, event symbols, modal icon and proof avatars on the home page now use the sprite. The nav PNG icons from the last change are untouched.
- **Rewrote** `assets/css/heroes.css` on top of the tokens and components. No `!important`, no second copy of the theme.
- **Earlier in the day:** removed `assets/js/clashvault.js` and `assets/js/pekka.js` — nothing referenced them (grep clean, no script tags).
- The old dark-green `style.css` theme is still loaded on `index.html` and `profile.html`. It is now layered *under* the tokens/components rather than being replaced; see “Unfinished”.

### Phase 2 — data layer
- **Added** `assets/data/heroes.json`, `equipment.json`, `skins.json`, `sceneries.json` with a schema version, `verifiedOn` date and a `verified` flag on every record.
  - 6 heroes, 30 equipment pieces (rarity, max level, owner), 173 skins, 73 sceneries.
  - Skins and sceneries are generated from the art that ships in the repo, so names and art are real; season, source, rarity, price tier and obtainability are `null` and the record is `verified: false`.
  - Hero/equipment metadata the site could not confirm (Royal Champion targets, Minion Prince unlock, Dragon Duke as a whole) is marked `verified: false` with a `notes` explanation.
- **Added** `tools/build-catalog.mjs` — regenerates `skins.json` and `sceneries.json` from `assets/skins` and `assets/sceneries` (skips alternate crops and duplicate exports).
- **Added** `tools/validate-data.mjs` — fails on a missing field, a missing image, a duplicate id or an unknown hero reference. Current run: `data ok — 6 heroes, 30 equipment, 173 skins, 73 sceneries, 0 warning(s)`.
- Prices are price tiers only (`priceTier`), never exact money.

### Phase 3 — heroes encyclopedia (`heroes.html`)
- Hero index is a uniform grid of real portraits; each card opens a detail view instead of one long page.
- Detail view: hero art, role, unlock, targets, speed, counts, an honest verified/unverified chip, and four proper tabs — Overview, Abilities, Equipment, Skins (`aria-controls`, `aria-labelledby`, roving `tabindex`, Arrow/Home/End keys, `hidden` panels).
- Deep links: `heroes.html#hero/barbarian-king`, `#hero/barbarian-king/skins`, plus legacy `#barbarian-king`. The chosen tab lives in the hash.
- Equipment cards show the rarity border, level range and a collapsed per-level wiki table (the existing `equipment-levels.js` data).
- **Loadout planner**: pick two pieces per hero, see both effects listed together. It deliberately does not add numbers — the game's stacking is not published in the archive.
- Skeletons while loading, an error state with retry, a `<noscript>` message and a static six-hero fallback list so the page is never blank.

### Phase 4 — skins and sceneries
- Uniform gallery with search, hero/source/season/rarity filters (a filter only appears when the data has values for it, and the page says so), live result count, empty state and skeletons.
- Skin tap opens a bottom sheet: large art, hero, season, how to get it, price tier, “In-game price varies by region”, no buy button, focus trap, Escape to close, focus returned to the card.
- Scenery tap opens a full-screen preview: image, title, X button, details line. No fake base overlay and no buy button.
- `supabase/migrations/20261125091000_hero_wishlist.sql` creates the per-user wishlist table with RLS policies (owner-only select/insert/update/delete). The UI is not wired to it yet.

### Phase 5 — player finder groundwork
- **Added** `supabase/migrations/20261125090000_player_name_search.sql`: `pg_trgm`, `name_raw`, `name_folded`, `name_skeleton`, `name_codepoints`, a sync trigger, GIN trigram + prefix + Town Hall indexes, and `search_players()` ranked exact → prefix → substring → fuzzy with a 3-character minimum.
- **Added** `assets/js/name-fold.js` (shared fold/skeleton/codepoint/ranking) and `tools/test-search.mjs` (11 tests, all passing). `app.js` now uses the shared folder with its old inline version as a fallback.
- **Fixed** the stale “Show all” state: every new player or clan search resets the pending page and bumps a token, so a slow “Show all” pass can never paint over a newer search.
- The new Edge Function code is still **not deployed** — see “Unfinished”.

### Phase 6 — quality
- Pinned `@supabase/supabase-js` to `2.119.2` with a verified `sha384` integrity hash on `heroes.html`.
- **Added** `tools/stamp-versions.mjs`: replaces manual `?v=N` with a content hash, `--check` mode for CI.
- Heroes page: meta description, canonical URL, Open Graph/Twitter tags, JSON-LD `WebPage`, manifest link, skip link, visible Fan Content Policy disclaimer, reduced-motion support, 44px controls.
- **Added** `docs/QA-CHECKLIST.md`.

## Unfinished / next
- Supabase Edge Function deploy, the SQL migrations and the new search columns are not applied to the project yet.
- Wishlist/collection tracker UI and the share card are not built (table + RLS only).
- `index.html` and `profile.html` still carry the older `style.css` theme; the tokens are available but those pages were not rebuilt.
- Decorative illustration emoji on the home page (castle, loot tags, army icons) are still emoji; only UI chrome was converted.
- Scenery preview has no “sample base” overlay — the reference screenshots show one, but compositing game art without a verified source was out of scope.
- Empty `assets/data/equipment-levels.json` and `season.json` were left as they were.
- `assets/js/heroes-encyclopedia.js` is still unreferenced (it was already dead before this change; it was not in the deletion list).

## 2026-12-03 — Phase 14: Final polish and release notes

- Added `docs/RELEASE-NOTES.md` with the 2026-12-03 release summary, dataset counts, verification status, checks run, and known limitations.
- Service worker cache remains `pekkadex-v50`.
- Final automated checks passed: data validation, search tests, version stamp check, JavaScript syntax checks, and relative asset/precache reference checks.
- No additional UI, data, or deployment changes were made in this phase.
