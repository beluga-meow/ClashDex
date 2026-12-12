#!/usr/bin/env node
/* Check the shared design system on every page.

   The rules come from assets/css/tokens.css and the shared chrome:
   - each page loads the tokens and components sheets,
   - each page has a skip link and a #main landmark,
   - each page sets body[data-page] so the header can mark the current tab,
   - each page has one h1,
   - every <img> declares width, height and decoding, so the layout does not
     jump while art loads.

   Usage: node tools/check-design.mjs
   Exit code 1 means at least one page breaks a rule. */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const pages = readdirSync(".").filter(name => name.endsWith(".html")).sort();
const problems = [];

for (const page of pages) {
  const html = readFileSync(join(".", page), "utf8");
  const fail = message => problems.push(`${page}: ${message}`);

  if (!/assets\/css\/tokens\.css/.test(html)) fail("does not load tokens.css");
  if (!/assets\/css\/components\.css/.test(html)) fail("does not load components.css");
  if (!/class="pdx-skip"/.test(html)) fail("has no skip link");
  if (!/id="main"/.test(html)) fail("has no #main landmark");
  if (!/<body[^>]*data-page="[^"]+"/.test(html)) fail("has no body[data-page]");

  const h1 = (html.match(/<h1\b/g) || []).length;
  if (h1 !== 1) fail(`has ${h1} h1 elements`);

  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    /* A preview whose size comes from a user upload has no fixed size; it is
       marked data-fluid and sized by CSS after the file is read. */
    if (/\bdata-fluid\b/.test(tag)) continue;
    const missing = ["width", "height", "decoding"].filter(attr => !new RegExp(`\\b${attr}=`).test(tag));
    if (missing.length) fail(`<img> is missing ${missing.join(", ")}: ${tag.slice(0, 90)}…`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`design check failed: ${problems.length} problem(s) on ${pages.length} pages`);
  process.exit(1);
}
console.log(`design check ok — ${pages.length} pages follow the shared rules`);
