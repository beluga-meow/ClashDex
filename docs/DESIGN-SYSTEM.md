# PekkaDex design system

This page records the rules every page follows. Code is the source of truth;
this file only says where to find it and what a page must load.

## Files

| File | Owns |
| --- | --- |
| `assets/css/tokens.css` | Type scale, palette, 8-point spacing, radii, shadows, focus ring, tap size. |
| `assets/css/components.css` | Shared controls: `.pdx-btn`, `.pdx-input`, `.pdx-field`, sheets, lightbox, bottom tab bar. |
| `assets/css/chrome.css` | Sticky header, full menu drawer, search box, install sheet, back-to-top. |
| `assets/css/hub.css` | Dark dashboard family: Village Analysis, Collection, Card Studio, Account Age. |
| Page CSS (`home.css`, `heroes.css`, `library.css`, `tools.css`, `profile.css`) | Only what is unique to that page family. |

Pages load tokens, then components, then chrome, then their own sheet. The
header and bottom bar come from `assets/js/chrome.js`, so no page writes them
by hand.

## Page rules

- `<a class="pdx-skip" href="#main">` is the first element in `<body>`.
- `<main id="main">` holds the page content.
- `<body data-page="…">` matches the header's current-tab map.
- One `<h1>` per page. Sections use `h2`, then `h3`.
- Buttons and inputs use the `pdx-` classes, not one-off styles.
- Every `<img>` declares `width`, `height` and `decoding="async"`; below-the-fold
  art also sets `loading="lazy"`. A preview whose size comes from a user upload
  is marked `data-fluid` and is sized by CSS.
- Motion respects `prefers-reduced-motion`; focus uses the shared gold ring.

## Mobile

- The header and the fixed bottom bar add `env(safe-area-inset-*)` to their
  padding, so the notch, rounded corners and home indicator never cover a
  control.
- Hub pages reserve `96px + safe-area-inset-bottom` below their content for the
  tab bar.
- Tap targets are at least `--tap` (44px).

## Images

- Art is served from `assets/` at 1400px or less on the long edge. Larger files
  are re-encoded by `tools/optimize-images.py`, which keeps the file name and
  only rewrites a file when the result is at least 15% smaller.
- Cards use the sizes in `assets/data/thumbs.json` so the browser reserves the
  space before the picture arrives.

## Checks

```bash
node tools/check-design.mjs
node tools/validate-data.mjs
node tools/stamp-versions.mjs --check
```

`check-design.mjs` fails on a missing sheet, skip link, `#main`, `data-page`
or single `h1`, and on an `<img>` without dimensions.
