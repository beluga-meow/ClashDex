#!/usr/bin/env node
/* Replaces every local ?v=N cache-buster in the HTML pages with a short hash of
   the file's current content, so a deploy never serves stale CSS or JS.

   Usage: node tools/stamp-versions.mjs            (checks and rewrites)
          node tools/stamp-versions.mjs --check    (exit 1 if anything is stale)
*/
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const ROOT = new URL("../", import.meta.url);
const CHECK_ONLY = process.argv.includes("--check");
const pages = readdirSync(ROOT).filter(name => name.endsWith(".html"));
const stale = [];
let stamped = 0;

const hashOf = relPath => {
  const url = new URL(relPath.replace(/^\.\//, "").split("?")[0], ROOT);
  if (!existsSync(url)) return null;
  return createHash("sha256").update(readFileSync(url)).digest("hex").slice(0, 8);
};

/* Generated data files are cache-first in the service worker too, so old tiers
   or old thumbnails could outlive a deploy. Give the two generated files the
   same ?v=hash as CSS and JS. The scripts that fetch them and the precache
   list get the identical URL. */
const DATA_PATTERN = /(["'])(\.\/(?:assets\/data\/(?:progression|thumbs|skins|sceneries|pets|events|cosmetics)\.json))(?:\?v=[^"']*)?(["'])/g;

function stampData(text, label) {
  return text.replace(DATA_PATTERN, (match, open, path, close) => {
    const hash = hashOf(path.slice(2));
    if (!hash) return match;
    const replacement = `${open}${path}?v=${hash}${close}`;
    if (replacement !== match) {
      stamped++;
      stale.push(`${label}: ${path.slice(2)}`);
    }
    return replacement;
  });
}

/* Stamp the data fetches inside the scripts before any page is hashed, so a
   changed data file also changes the script hash and the page picks it up. */
const jsDir = new URL("assets/js/", ROOT);
if (existsSync(jsDir)) {
  for (const name of readdirSync(jsDir).filter(n => n.endsWith(".js"))) {
    const path = new URL(name, jsDir);
    const original = readFileSync(path, "utf8");
    const next = stampData(original, `assets/js/${name}`);
    if (!CHECK_ONLY && next !== original) writeFileSync(path, next);
  }
}

for (const page of pages) {
  const path = new URL(page, ROOT);
  const original = readFileSync(path, "utf8");
  /* A CSS or JS reference with no ?v= at all used to be invisible to this tool,
     so media.js and four page stylesheets were never cache-busted. Any local
     .css/.js reference now gets a version, present or not. */
  let next = original.replace(
    /((?:href|src)="\.\/[^"?]+?\.(?:css|js))\??(?:v=[^"]*)?"/g,
    (match, before) => {
      const file = before.replace(/^.*="?/, "");
      const hash = hashOf(before.slice(before.indexOf("./")));
      if (!hash) return match;
      const replacement = `${before}?v=${hash}"`;
      if (replacement !== match) { stamped++; stale.push(`${page}: ${file}`); }
      return replacement;
    }
  );

  if (!CHECK_ONLY && next !== original) writeFileSync(path, next);
  if (CHECK_ONLY && next !== original) { /* recorded above */ }
}

/* The service worker precaches CSS and JS. Precache them under the same
   ?v=hash the pages request, or the cache-first handler serves an old
   unversioned copy while the page asks for a new versioned URL. */
const swPath = new URL("service-worker.js", ROOT);
if (existsSync(swPath)) {
  const originalSw = readFileSync(swPath, "utf8");
  const withData = stampData(originalSw, "service-worker.js");
  const nextSw = withData.replace(
    /("\.\/[^"?]+\.(?:css|js))\??(?:v=[^"]*)?(")/g,
    (match, before, quote) => {
      const hash = hashOf(before.slice(1));
      if (!hash) return match;
      const replacement = `${before}?v=${hash}${quote}`;
      if (replacement !== match) {
        stamped++;
        stale.push(`service-worker.js: ${before.slice(1)}`);
      }
      return replacement;
    }
  );
  if (!CHECK_ONLY && nextSw !== originalSw) writeFileSync(swPath, nextSw);
  if (CHECK_ONLY && nextSw !== originalSw) { /* recorded above */ }
}

if (CHECK_ONLY && stale.length) {
  console.error(`${stale.length} stale cache-buster(s):`);
  for (const item of stale) console.error(`  - ${item}`);
  console.error("Run: node tools/stamp-versions.mjs");
  process.exit(1);
}
console.log(CHECK_ONLY ? "cache-busters ok" : `stamped ${stamped} reference(s) across ${pages.length} page(s) and service-worker.js`);
