/* Node tests for assets/js/village-import.js. The module is the only thing
   that touches the game export, so these tests cover the shape checks and the
   "missing level is never level 1" rule. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const I = require("../assets/js/village-import.js");

const sample = {
  tag: "#Q00RPP2J9",
  timestamp: 1792485059,
  buildings: [
    { data: 1000019, lvl: 4, cnt: 2, timer: 28511 },
    { data: 1000008, lvl: 10, gear_up: 1 },
    { data: 1000000, lvl: 6, cnt: 4 },
  ],
};

test("a real export shape parses", () => {
  const result = I.parseExport(JSON.stringify(sample));
  assert.equal(result.ok, true);
  assert.equal(result.doc.tag, "#Q00RPP2J9");
  assert.equal(result.doc.rows.length, 3);
  assert.equal(result.doc.rows[0].count, 2);
  assert.equal(result.doc.rows[1].gearUp, true);
  assert.equal(result.doc.rows[2].timer, null);
  assert.equal(result.doc.exportedAt, new Date(1792485059 * 1000).toISOString());
});

test("a tag without the hash is fixed, not rejected", () => {
  const result = I.parseExport(JSON.stringify({ ...sample, tag: "Q00RPP2J9" }));
  assert.equal(result.ok, true);
  assert.equal(result.doc.tag, "#Q00RPP2J9");
});

test("plain text is not JSON", () => {
  const result = I.parseExport("Village data copied to device clipboard!");
  assert.equal(result.ok, false);
  assert.match(result.error, /not valid JSON/);
});

test("an array is not a village export", () => {
  const result = I.parseExport(JSON.stringify([sample]));
  assert.equal(result.ok, false);
});

test("a document without buildings is rejected", () => {
  const result = I.parseExport(JSON.stringify({ tag: "#Q00RPP2J9" }));
  assert.equal(result.ok, false);
  assert.match(result.error, /buildings/);
});

test("a bad tag is rejected", () => {
  const result = I.parseExport(JSON.stringify({ ...sample, tag: 42 }));
  assert.equal(result.ok, false);
  assert.match(result.error, /player tag/);
});

test("an empty building list is rejected", () => {
  const result = I.parseExport(JSON.stringify({ ...sample, buildings: [] }));
  assert.equal(result.ok, false);
});

test("a row with no level is skipped, never read as level 1", () => {
  const result = I.parseExport(JSON.stringify({ ...sample, buildings: [{ data: 1000001 }, ...sample.buildings] }));
  assert.equal(result.ok, true);
  assert.equal(result.doc.rows.length, 3);
  assert.equal(result.doc.problems.length, 1);
  assert.match(result.doc.problems[0], /no level/);
  assert.ok(result.doc.rows.every(row => row.level >= 1));
});

test("only unreadable rows means a failed import", () => {
  const result = I.parseExport(JSON.stringify({ ...sample, buildings: [{ data: 1000001, lvl: 0 }] }));
  assert.equal(result.ok, false);
});

test("a fractional count or timer is skipped", () => {
  const result = I.parseExport(JSON.stringify({
    ...sample,
    buildings: [{ data: 1000001, lvl: 2, cnt: 1.5 }, { data: 1000002, lvl: 2, timer: "soon" }, { data: 1000003, lvl: 3 }],
  }));
  assert.equal(result.ok, true);
  assert.equal(result.doc.rows.length, 1);
  assert.equal(result.doc.problems.length, 2);
});

test("the summary adds copies, levels and timers per item id", () => {
  const result = I.parseExport(JSON.stringify(sample));
  const summary = I.summarise(result.doc);
  assert.equal(summary.itemCount, 3);
  assert.equal(summary.copies, 7);
  assert.equal(summary.timers, 1);
  const gear = summary.items.find(item => item.id === 1000008);
  assert.equal(gear.maxLevel, 10);
  assert.equal(gear.gearUp, 1);
});

test("a saved record keeps its dates and rows", () => {
  const result = I.parseExport(JSON.stringify(sample));
  const record = I.toSaved(result.doc, new Date("2026-12-12T10:00:00Z"));
  assert.equal(record.importedAt, "2026-12-12T10:00:00.000Z");
  assert.equal(record.source, "game-export");
  const read = I.readSaved(record);
  assert.equal(read.tag, "#Q00RPP2J9");
  assert.equal(read.rows.length, 3);
  assert.equal(read.exportedAt, result.doc.exportedAt);
});

const map = {
  items: {
    "1000001": { name: "Town Hall", base: "home", category: "town-hall", maxByTh: { 10: 10 } },
    "1000008": { name: "Cannon", base: "home", category: "defense", maxByTh: { 10: 15 } },
    "1000010": { name: "Wall", base: "home", category: "wall", maxByTh: { 10: 10 } },
    "28000000": { name: "Barbarian King", base: "home", category: "hero", maxByTh: { 10: 70 } },
    "1000044": { name: "Cannon", base: "builder", category: "defense", maxByTh: { 5: 6 } },
  },
};

const rows = [
  { id: 1000008, level: 10, count: 2, timer: null, gearUp: false },
  { id: 1000010, level: 5, count: 100, timer: null, gearUp: false },
  { id: 1000001, level: 10, count: 1, timer: null, gearUp: false },
  { id: 28000000, level: 50, count: 1, timer: null, gearUp: false },
  { id: 1000044, level: 3, count: 1, timer: null, gearUp: false },
  { id: 99999999, level: 3, count: 1, timer: null, gearUp: false },
];

test("the hall level comes from the export, then the API value", () => {
  assert.equal(I.hallLevel(rows, "home", 15), 10);
  assert.equal(I.hallLevel([], "home", 15), 15);
  assert.equal(I.hallLevel([], "home", null), null);
});

test("structures keep their village and drop non-structures", () => {
  const home = I.structures(rows, map, "home").map(item => item.name).sort();
  assert.deepEqual(home, ["Cannon", "Town Hall", "Wall"]);
  const builder = I.structures(rows, map, "builder").map(item => item.name);
  assert.deepEqual(builder, ["Cannon"]);
});

test("progress counts copies and max levels for the reported hall", () => {
  const result = I.progress(rows, map, 10, "home");
  assert.equal(result.current, 530);
  assert.equal(result.max, 1040);
  assert.equal(result.pct, 51);
  assert.equal(result.counted, 103);
  assert.equal(result.unknown, 1);
  assert.equal(result.noMax, 0);
});

test("Builder Base is counted apart from the Home Village", () => {
  const result = I.progress(rows, map, 5, "builder");
  assert.equal(result.current, 3);
  assert.equal(result.max, 6);
  assert.equal(result.pct, 50);
});

test("a two-village export counts each village at its own hall", () => {
  const twoMap = { items: {
    ...map.items,
    "1000034": { name: "Builder Hall", base: "builder", category: "builder-hall", maxByTh: { 7: 7 } },
    "1000033": { name: "Wall", base: "builder", category: "wall", maxByTh: { 7: 5 } },
  } };
  const twoRows = [
    { id: 1000001, level: 10, count: 1 },
    { id: 1000008, level: 10, count: 2 },
    { id: 1000034, level: 7, count: 1 },
    { id: 1000033, level: 4, count: 10 },
  ].map(row => ({ ...row, timer: null, gearUp: false }));
  assert.equal(I.hallLevel(twoRows, "home", 5), 10);
  assert.equal(I.hallLevel(twoRows, "builder", 5), 7);
  const home = I.progress(twoRows, twoMap, I.hallLevel(twoRows, "home", 5), "home");
  const builder = I.progress(twoRows, twoMap, I.hallLevel(twoRows, "builder", 5), "builder");
  assert.equal(home.counted, 3);
  assert.equal(home.current, 30);
  assert.equal(home.max, 40);
  assert.equal(builder.counted, 11);
  assert.equal(builder.current, 47);
  assert.equal(builder.max, 57);
  assert.equal(builder.pct, 82);
});

test("the real export names the village of each section", () => {
  const result = I.parseExport(JSON.stringify({
    tag: "#Q00RPP2J9", timestamp: 1792485059,
    buildings: [{ data: 1000001, lvl: 16, cnt: 1 }],
    traps: [{ data: 12000000, lvl: 5, cnt: 2 }],
    buildings2: [{ data: 1000034, lvl: 9, cnt: 1 }],
    traps2: [{ data: 12000001, lvl: 4, cnt: 1 }],
  }));
  assert.equal(result.ok, true);
  const bases = Object.fromEntries(result.doc.rows.map(row => [row.id, row.base]));
  assert.deepEqual(bases, { 1000001: "home", 12000000: "home", 1000034: "builder", 12000001: "builder" });
  assert.equal(I.hallLevel(result.doc.rows, "builder", 8), 9);
});

test("a merged export leaves the village open for the map to decide", () => {
  const result = I.parseExport(JSON.stringify({ ...sample, buildings: [{ data: 1000001, lvl: 16, cnt: 1 }] }));
  assert.equal(result.ok, true);
  assert.equal(result.doc.rows[0].base, null);
});

test("an unmapped Builder Base row is reported by id and counted nowhere", () => {
  const splitMap = { items: {
    "1000034": { name: "Builder Hall", base: "builder", category: "builder-hall", maxByTh: { 9: 9 } },
    "1000044": { name: "Cannon", base: "builder", category: "defense", maxByTh: { 9: 9 } },
  } };
  const splitRows = [
    { id: 1000034, level: 9, count: 1, timer: null, base: "builder" },
    { id: 1000044, level: 5, count: 2, timer: null, base: "builder" },
    { id: 1000099, level: 3, count: 3, timer: null, base: "builder" },
    { id: 1000098, level: 2, count: 1, timer: null, base: "home" },
  ];
  const builder = I.progress(splitRows, splitMap, 9, "builder");
  assert.equal(builder.counted, 3);
  assert.equal(builder.current, 19);
  assert.equal(builder.max, 27);
  assert.equal(builder.unknown, 3);
  assert.deepEqual(builder.unmapped.map(row => row.id), [1000099]);
  assert.equal(builder.unmapped[0].village, "builder");
  assert.equal(builder.unmapped[0].copies, 3);
  assert.deepEqual(builder.unmapped[0].levels, [3]);
  const home = I.progress(splitRows, splitMap, 9, "home");
  assert.deepEqual(home.unmapped.map(row => row.id), [1000098]);
  assert.equal(home.unknown, 1);
});

test("a merged unmapped row is listed on both villages and counted on neither", () => {
  const mergedMap = { items: { "1000034": { name: "Builder Hall", base: "builder", category: "builder-hall", maxByTh: { 9: 9 } } } };
  const mergedRows = [
    { id: 1000034, level: 9, count: 1, timer: null, base: null },
    { id: 1000099, level: 3, count: 2, timer: null, base: null },
  ];
  const home = I.progress(mergedRows, mergedMap, 9, "home");
  const builder = I.progress(mergedRows, mergedMap, 9, "builder");
  assert.equal(home.unmapped.length, 1);
  assert.equal(home.unmapped[0].village, null);
  assert.equal(builder.unmapped.length, 1);
  assert.equal(builder.counted, 1);
  assert.equal(builder.unknown, 2);
});

test("a saved record keeps the village of each row", () => {
  const result = I.parseExport(JSON.stringify({ ...sample, buildings2: [{ data: 1000034, lvl: 9 }] }));
  const read = I.readSaved(I.toSaved(result.doc));
  assert.equal(read.rows.find(row => row.id === 1000034).base, "builder");
  assert.equal(read.rows.find(row => row.id === 1000019).base, "home");
});

test("upgrades reads troop, spell and hero levels from the export", () => {
  const labMap = { items: {
    "4000000": { name: "Barbarian", base: "home", category: "troop", maxByTh: { 10: 7 } },
    "26000000": { name: "Lightning Spell", base: "home", category: "spell", maxByTh: { 10: 7 } },
    "28000000": { name: "Barbarian King", base: "home", category: "hero", maxByTh: {} },
  } };
  const labRows = [
    { id: 4000000, level: 5, count: 1, timer: null, section: "units", counted: false, base: "home" },
    { id: 26000000, level: 9, count: 1, timer: null, section: "spells", counted: false, base: "home" },
    { id: 28000000, level: 50, count: 1, timer: null, section: "heroes", counted: false, base: "home" },
  ];
  const lab = I.upgrades(labRows, labMap, 10, "home");
  /* A level above the map max counts as maxed, so 100% is the ceiling. */
  assert.equal(lab.current, 12);
  assert.equal(lab.max, 14);
  assert.equal(lab.pct, 86);
  assert.equal(lab.noMax, 1);
  assert.deepEqual(lab.groups.map(group => group.label), ["Heroes", "Spells", "Troops"]);
});

test("a hall with no max levels counts nothing and says so", () => {
  const result = I.progress(rows, map, 99, "home");
  assert.equal(result.max, 0);
  assert.equal(result.pct, 0);
  assert.equal(result.noMax, 103);
});

test("a level above the map max counts as maxed, never above 100%", () => {
  const result = I.progress([{ id: 1000008, level: 40, count: 1, timer: null, gearUp: false }], map, 10, "home");
  assert.equal(result.pct, 100);
  assert.equal(result.current, 15);
});

test("an export without the map still reports ids", () => {
  const result = I.parseExport(JSON.stringify(sample));
  const summary = I.summarise(result.doc);
  assert.equal(summary.items[0].name, null);
  assert.equal(I.progress(result.doc.rows, null, 10, "home").max, 0);
});

/* A real two-village export also writes troops, siege machines, heroes,
   spells, pets, equipment, helpers, guardians, cosmetics and a few lists the
   page may not know yet. None of them may vanish without a word. */
const full = {
  tag: "#Q00RPP2J9",
  timestamp: 1792485059,
  helpers: [{ data: 93000000, lvl: 2 }],
  buildings: [{ data: 1000001, lvl: 10, cnt: 1 }, { data: 1000008, lvl: 8, cnt: 2 }],
  traps: [{ data: 12000000, lvl: 4, cnt: 1 }],
  decos: [{ data: 18000003, cnt: 1 }],
  obstacles: [{ data: 8000000, cnt: 4 }],
  units: [{ data: 4000000, lvl: 9 }, { data: 4000009, lvl: 7 }],
  siege_machines: [{ data: 4000051, lvl: 3 }],
  heroes: [{ data: 28000000, lvl: 45 }],
  spells: [{ data: 26000000, lvl: 8 }],
  pets: [{ data: 73000000, lvl: 5 }],
  equipment: [{ data: 90000000, lvl: 10 }],
  guardians: [{ data: 95000000, lvl: 2 }],
  house_parts: [82000000, 82000001],
  skins: [52000120],
  sceneries: [],
  buildings2: [{ data: 1000034, lvl: 9, cnt: 1 }],
  traps2: [{ data: 12000001, lvl: 3, cnt: 1 }],
  units2: [{ data: 4000031, lvl: 18 }],
  heroes2: [{ data: 28000003, lvl: 15 }],
  decos2: [],
  obstacles2: [{ data: 8000001, cnt: 2 }],
  skins2: [],
  sceneries2: [],
  boosts: { lab_boost: 2733 },
  mystery_list: [{ data: 1 }],
};

test("troop, hero, pet and gear rows are read, reported and never counted", () => {
  const result = I.parseExport(JSON.stringify(full));
  assert.equal(result.ok, true);
  assert.equal(result.doc.rows.length, 16);
  const home = I.progress(result.doc.rows, map, 10, "home");
  const builder = I.progress(result.doc.rows, map, 9, "builder");
  /* The structure numbers are the same as an export with no other lists. */
  const plain = I.parseExport(JSON.stringify({ ...full, units: [], siege_machines: [], heroes: [], spells: [], pets: [], equipment: [], guardians: [], helpers: [] }));
  const plainHome = I.progress(plain.doc.rows, map, 10, "home");
  assert.equal(home.current, plainHome.current);
  assert.equal(home.max, plainHome.max);
  assert.equal(home.counted, plainHome.counted);
  /* This map has no Builder Base building ids, so only the report grows. */
  assert.equal(builder.counted, 0);
  assert.equal(builder.others.length, 2);
  const homeLabels = home.others.map(section => section.label);
  assert.deepEqual(homeLabels, ["Guardians", "Helpers", "Hero equipment", "Heroes", "Pets", "Siege machines", "Spells", "Troops"]);
  const heroes = home.others.find(section => section.section === "heroes");
  assert.equal(heroes.copies, 1);
  assert.equal(heroes.ids[0].id, 28000000);
  assert.equal(heroes.ids[0].name, "Barbarian King");
  const gear = home.others.find(section => section.section === "equipment");
  assert.equal(gear.ids[0].name, null);
  const builderLabels = builder.others.map(section => section.label);
  assert.deepEqual(builderLabels, ["Builder Base heroes", "Builder Base troops"]);
  assert.equal(builder.others.find(section => section.section === "units2").ids[0].id, 4000031);
});

test("cosmetic rows keep their ids so the page can name what is owned", () => {
  const result = I.parseExport(JSON.stringify(full));
  assert.deepEqual(result.doc.cosmeticItems.skins, [52000120]);
  assert.deepEqual(result.doc.cosmeticItems.sceneries, []);
  assert.deepEqual(result.doc.cosmeticItems.skins2, []);
  const saved = I.readSaved(I.toSaved(result.doc));
  assert.deepEqual(saved.cosmeticItems.skins, [52000120]);
});

test("cosmetic rows may be objects, and bad ids are left out", () => {
  const result = I.parseExport(JSON.stringify({
    ...full,
    skins: [{ data: 52000120 }, { data: 0 }, { data: 52000120 }, { nope: 1 }, 52000121],
    sceneries: [{ data: 60000004 }],
  }));
  assert.equal(result.ok, true);
  assert.deepEqual(result.doc.cosmeticItems.skins, [52000120, 52000121]);
  assert.deepEqual(result.doc.cosmeticItems.sceneries, [60000004]);
});

test("cosmetic and unknown lists are counted and named, not dropped", () => {
  const result = I.parseExport(JSON.stringify(full));
  /* Cosmetic counts are rows, not copies: the game writes one obstacle row
     with cnt 4. */
  assert.equal(result.doc.cosmetic.decos, 1);
  assert.equal(result.doc.cosmetic.obstacles, 1);
  assert.equal(result.doc.cosmetic.house_parts, 2);
  assert.equal(result.doc.cosmetic.obstacles2, 1);
  assert.deepEqual(result.doc.unknownSections, [{ key: "mystery_list", rows: 1 }]);
  assert.equal(result.doc.problems.length, 0);
});

test("a saved record keeps the sections and the extra lists", () => {
  const result = I.parseExport(JSON.stringify(full));
  const read = I.readSaved(I.toSaved(result.doc));
  assert.equal(read.rows.find(row => row.id === 28000000).section, "heroes");
  assert.equal(read.rows.find(row => row.id === 28000000).counted, false);
  assert.equal(read.rows.find(row => row.id === 1000001).counted, true);
  assert.deepEqual(read.cosmetic.decos, 1);
  assert.deepEqual(read.unknownSections, [{ key: "mystery_list", rows: 1 }]);
  const home = I.progress(read.rows, map, 10, "home");
  assert.equal(home.others.length, 8);
});

test("an old saved record without sections still counts its structure rows", () => {
  const read = I.readSaved({ source: "game-export", tag: "#Q00RPP2J9", rows: [{ id: 1000008, level: 5, count: 2 }] });
  assert.equal(read.rows[0].section, null);
  const home = I.progress(read.rows, map, 10, "home");
  assert.equal(home.counted, 2);
  assert.equal(home.others.length, 0);
});

test("a stored record with a bad source or bad rows is refused", () => {
  assert.equal(I.readSaved({ source: "manual", tag: "#Q00RPP2J9", rows: [{ id: 1, level: 1, count: 1 }] }), null);
  assert.equal(I.readSaved({ source: "game-export", tag: "nope", rows: [{ id: 1, level: 1, count: 1 }] }), null);
  assert.equal(I.readSaved({ source: "game-export", tag: "#Q00RPP2J9", rows: [{ id: 1, level: 0, count: 1 }] }), null);
  const mixed = I.readSaved({ source: "game-export", tag: "#Q00RPP2J9", rows: [{ id: 1, level: 0, count: 1 }, { id: 2, level: 3, count: 1 }] });
  assert.equal(mixed.rows.length, 1);
});
