#!/usr/bin/env node
/* Build assets/data/export-items.json: the id → name and max-level map for the
   Clash of Clans village export.

   Source: chiefpansancolt/clash-of-clans-data (MIT). That repository adds a
   `dataId` to every entity, which is the same id the in-game Data Export
   writes. Its `levels[]` carry `townHallRequired`, so the maximum level for a
   given Town Hall is the highest level whose requirement is at or below it.

   Usage: node tools/build-export-map.mjs
   The generated file is committed, so the site stays static. */
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, statSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const REPO = "chiefpansancolt/clash-of-clans-data";
const API = `https://api.github.com/repos/${REPO}`;

const getJSON = url => JSON.parse(execFileSync("curl", ["-sL", url], { maxBuffer: 256 * 1024 * 1024 }).toString());

const commit = getJSON(`${API}/commits/main`).sha;
console.log("pinned commit", commit);

const dir = mkdtempSync(join(tmpdir(), "pdx-export-"));
const tarball = join(dir, "repo.tar.gz");
execFileSync("curl", ["-sL", "-o", tarball, `${API}/tarball/${commit}`], { maxBuffer: 256 * 1024 * 1024 });
execFileSync("tar", ["-xzf", tarball, "-C", dir]);
const root = readdirSync(dir).map(name => join(dir, name)).find(path => statSync(path).isDirectory());

const walk = path => {
  const out = [];
  for (const name of readdirSync(path)) {
    const full = join(path, name);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else if (name.endsWith(".json")) out.push(full);
  }
  return out;
};

const files = walk(join(root, "data")).filter(path => !/\/(leagues|achievements|magic|labels|locales)\//.test(path));
const items = {};
const categories = new Set();
const bases = new Set();
let read = 0;

for (const path of files) {
  let doc;
  try { doc = JSON.parse(readFileSync(path, "utf8")); } catch (_) { continue; }
  const list = Array.isArray(doc) ? doc : [doc];
  for (const entity of list) {
    if (!entity || typeof entity.dataId !== "number") continue;
    const levels = Array.isArray(entity.levels) ? entity.levels : [];
    if (!levels.length) continue;
    const maxByTh = {};
    const isTownHall = entity.category === "town-hall" || entity.category === "builder-hall";
    const topLevel = levels.reduce((top, level) => Math.max(top, Number(level.level) || 0), 0);
    for (const level of levels) {
      const lvl = Number(level.level);
      if (!Number.isInteger(lvl)) continue;
      /* Builder Base levels gate on the Builder Hall, the rest on the Town
         Hall. The Town Hall itself has no gate: its max at TH N is N. */
      const gate = Number.isInteger(level.townHallRequired) ? level.townHallRequired : level.builderHallRequired;
      const from = isTownHall ? 1 : Number(gate);
      if (!Number.isInteger(from)) continue;
      for (let t = from; t <= 100; t += 1) {
        if (!maxByTh[t] || maxByTh[t] < lvl) maxByTh[t] = lvl;
      }
    }
    if (isTownHall) for (let t = 1; t <= 100; t += 1) maxByTh[t] = Math.min(t, topLevel);
    /* Heroes gate on the Hero Hall, equipment on the Blacksmith and Builder
       Base troops on the Builder Hall, so their levels have no Town Hall max.
       Their ids still get a name, which is what the reports need; the max
       stays empty so nothing is counted from a guessed limit. */
    if (!Object.keys(maxByTh).length) {
      categories.add(entity.category || "unknown");
      bases.add(entity.base || "unknown");
      items[String(entity.dataId)] = {
        name: String(entity.name || "Item " + entity.dataId),
        base: entity.base === "builder" ? "builder" : "home",
        category: String(entity.category || "unknown"),
        hall: entity.base === "builder" ? "builder" : "town",
        maxByTh: {},
        nameOnly: true,
      };
      read += 1;
      continue;
    }
    /* Fill downward gaps so every Town Hall has a max once the item exists. */
    let carry = null;
    for (let t = 1; t <= 100; t += 1) {
      if (maxByTh[t]) carry = maxByTh[t];
      else if (carry) maxByTh[t] = carry;
    }
    categories.add(entity.category || "unknown");
    bases.add(entity.base || "unknown");
    items[String(entity.dataId)] = {
      name: String(entity.name || "Item " + entity.dataId),
      base: entity.base === "builder" ? "builder" : "home",
      category: String(entity.category || "unknown"),
      hall: entity.base === "builder" ? "builder" : "town",
      maxByTh,
    };
    read += 1;
  }
}

const order = Object.keys(items).sort((a, b) => Number(a) - Number(b));
const sorted = {};
for (const id of order) sorted[id] = items[id];

const doc = {
  schema: 1,
  generated: new Date().toISOString().slice(0, 10),
  source: REPO,
  sourceUrl: `https://github.com/${REPO}`,
  commit,
  license: "MIT",
  note: "dataId is the id the in-game Data Export writes. maxByTh[th] is the highest level whose townHallRequired is at or below th. Only facts are copied; no game art.",
  categories: Array.from(categories).sort(),
  bases: Array.from(bases).sort(),
  items: sorted,
};
writeFileSync(new URL("../assets/data/export-items.json", import.meta.url), JSON.stringify(doc, null, 1) + "\n");
rmSync(dir, { recursive: true, force: true });
console.log(`export-items.json: ${read} items · categories ${Array.from(categories).sort().join(", ")}`);
