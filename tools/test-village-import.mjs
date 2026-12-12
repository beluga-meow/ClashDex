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

test("a stored record with a bad source or bad rows is refused", () => {
  assert.equal(I.readSaved({ source: "manual", tag: "#Q00RPP2J9", rows: [{ id: 1, level: 1, count: 1 }] }), null);
  assert.equal(I.readSaved({ source: "game-export", tag: "nope", rows: [{ id: 1, level: 1, count: 1 }] }), null);
  assert.equal(I.readSaved({ source: "game-export", tag: "#Q00RPP2J9", rows: [{ id: 1, level: 0, count: 1 }] }), null);
  const mixed = I.readSaved({ source: "game-export", tag: "#Q00RPP2J9", rows: [{ id: 1, level: 0, count: 1 }, { id: 2, level: 3, count: 1 }] });
  assert.equal(mixed.rows.length, 1);
});
