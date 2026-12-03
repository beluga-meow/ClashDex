#!/usr/bin/env node
/* Test for the global search index in assets/js/search.js.
   Mirrors the buildIndex logic so future data changes that break the index
   (missing fields, renamed keys) are caught.

   Run: node --test tools/test-global-search.mjs
*/
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function load(p) { return require(p); }

function buildIndex() {
  const heroes = load("../assets/data/heroes.json");
  const equipment = load("../assets/data/equipment.json");
  const pets = load("../assets/data/pets.json");
  const troops = load("../assets/data/troops.json");
  const bases = load("../assets/data/bases.json");
  const armies = load("../assets/data/armies.json");
  const guides = load("../assets/data/guides.json");
  const attackGuides = load("../assets/data/attack-guides.json");

  const items = [];
  const push = (type, name, desc, url) => {
    if (!name) return;
    items.push({ type, name: String(name), desc: desc ? String(desc) : "", url: url || "#" });
  };

  (heroes.heroes || []).forEach(h => push("Hero", h.name, h.role || h.unlock, "./heroes.html"));
  (equipment.equipment || []).forEach(e => push("Equipment", e.name, [e.rarity, e.hero].filter(Boolean).join(" · "), "./heroes.html#equipment"));
  if (pets.featured) push("Pet", pets.featured.name, pets.featured.description, "./heroes.html#pets");
  (pets.pets || []).forEach(p => push("Pet", p.name, p.description, "./heroes.html#pets"));
  (troops.troops || []).forEach(t => push("Troop", t.name, t.use || t.role, "./troops.html"));
  (troops.squads || []).forEach(s => push("Squad", s.name, s.composition, "./troops.html#squads"));
  (bases.bases || []).forEach(b => push("Base", b.name, (b.categories || []).join(", "), "./bases.html"));
  (armies.armies || []).forEach(a => push("Army", a.name, a.army, "./armies.html"));
  (guides.sections || []).forEach(s => push("Guide", s.name, s.summary, `./armies.html#guides/${encodeURIComponent(s.id)}`));
  (attackGuides.guides || []).forEach(g => push("Attack Guide", g.title, g.lede, `./attack-guides.html#guide-${encodeURIComponent(g.id)}`));

  return items;
}

function fold(v) {
  return String(v == null ? "" : v).toLowerCase();
}

function matches(item, q) {
  const needle = fold(q);
  return fold(item.name).includes(needle) || fold(item.desc).includes(needle) || fold(item.type).includes(needle);
}

test("global search index builds and contains expected entry counts", () => {
  const items = buildIndex();
  assert.ok(items.length >= 100, `expected at least 100 entries, got ${items.length}`);
  // every item has the required fields
  for (const item of items) {
    assert.ok(item.type && item.name && item.url, `malformed item: ${JSON.stringify(item)}`);
  }
});

test("query 'queen' returns heroes, equipment and guides with correct links", () => {
  const items = buildIndex();
  const q = "queen";
  const filtered = items.filter(item => matches(item, q));
  const types = new Set(filtered.map(i => i.type));

  assert.ok(types.has("Hero"), "expected a Hero result for 'queen'");
  assert.ok(types.has("Equipment"), "expected an Equipment result for 'queen'");
  assert.ok(types.has("Guide") || types.has("Attack Guide"), "expected a Guide result for 'queen'");

  // Archer Queen hero entry links to heroes.html
  const queenHero = filtered.find(i => i.type === "Hero" && /queen/i.test(i.name));
  assert.ok(queenHero, "Archer Queen hero should be in results");
  assert.equal(queenHero.url, "./heroes.html");

  // Equipment entries link to the equipment anchor
  const queenEquip = filtered.find(i => i.type === "Equipment");
  assert.ok(queenEquip, "at least one equipment result for 'queen'");
  assert.equal(queenEquip.url, "./heroes.html#equipment");

  // Guide entries link to armies.html#guides/...
  const guide = filtered.find(i => i.type === "Guide" || i.type === "Attack Guide");
  assert.ok(guide, "at least one guide result for 'queen'");
  assert.match(guide.url, /^\.\/(armies\.html#guides\/|attack-guides\.html#guide-)/);
});

test("query 'lavaloon' returns an army result", () => {
  const items = buildIndex();
  const filtered = items.filter(item => matches(item, "lavaloon"));
  assert.ok(filtered.some(i => i.type === "Army"), "expected an Army result for 'lavaloon'");
});

test("empty query returns all entries", () => {
  const items = buildIndex();
  const all = items.filter(item => matches(item, ""));
  assert.equal(all.length, items.length);
});
