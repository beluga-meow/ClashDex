#!/usr/bin/env node
/* Tests for assets/js/progression-core.js — the percentage, tier and priority
   maths that Village Analysis uses.

   Run: node --test tools/test-progression-core.mjs
*/
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const P = require("../assets/js/progression-core.js");
const progression = require("../assets/data/progression.json");

test("percent rounds, clamps and rejects unusable input", () => {
  assert.equal(P.percent(1, 3), 33);
  assert.equal(P.percent(2, 3), 67);
  assert.equal(P.percent(0, 0), 0);
  assert.equal(P.percent(5, 0), 0);
  assert.equal(P.percent(5, 2), 100);
  assert.equal(P.percent(-5, 10), 0);
  assert.equal(P.percent("x", 10), 0);
  assert.equal(P.percent(null, 10), 0);
});

test("stats multiplies by quantity and skips items with no level", () => {
  const s = P.stats([
    { level: 5, max: 10, qty: 100 },
    { level: 10, max: 10, qty: 2 },
    { level: null, max: 10, qty: 1 },
    { level: 3, max: 0, qty: 1 },
  ]);
  assert.deepEqual(s, { levels: 520, max: 1020, remaining: 500, pct: 51 });
});

test("stats of an empty list and totals across categories", () => {
  assert.deepEqual(P.stats([]), { levels: 0, max: 0, remaining: 0, pct: 0 });
  const t = P.totals([
    { items: [{ level: 5, max: 10, qty: 100 }] },
    { items: [{ level: 2, max: 4, qty: 1 }] },
    {},
  ]);
  assert.deepEqual(t, { levels: 502, max: 1004, remaining: 502, pct: 50 });
});

test("totals never reports a negative remainder", () => {
  const t = P.totals([{ items: [{ level: 12, max: 10, qty: 1 }] }]);
  assert.equal(t.remaining, 0);
  assert.equal(t.pct, 100);
});

test("tiers follow the shipped data at every boundary", () => {
  const tiers = progression.tiers;
  assert.equal(P.tierFor(100, tiers).label, "Maxed");
  assert.equal(P.tierFor(99, tiers).label, "Near max");
  assert.equal(P.tierFor(90, tiers).label, "Near max");
  assert.equal(P.tierFor(89, tiers).label, "Advanced");
  assert.equal(P.tierFor(75, tiers).label, "Advanced");
  assert.equal(P.tierFor(74, tiers).label, "Established");
  assert.equal(P.tierFor(50, tiers).label, "Established");
  assert.equal(P.tierFor(49, tiers).label, "Developing");
  assert.equal(P.tierFor(25, tiers).label, "Developing");
  assert.equal(P.tierFor(24, tiers).label, "Starting");
  assert.equal(P.tierFor(0, tiers).label, "Starting");
});

test("tiers ignore the order of the data and fall back when empty", () => {
  const shuffled = [
    { min: 0, label: "Starting" },
    { min: 90, label: "Near max" },
    { min: 50, label: "Established" },
  ];
  assert.equal(P.tierFor(95, shuffled).label, "Near max");
  assert.deepEqual(P.tierFor(50, []), { label: "—", note: "" });
});

test("priority score uses gap × weight × (1 + gap ÷ max)", () => {
  assert.equal(P.priorityScore(10, 20, 1.5), 22.5);
  assert.equal(P.priorityScore(5, 10, 1), 7.5);
  assert.equal(P.priorityScore(0, 20, 1.5), 0);
  assert.equal(P.priorityScore(3, 0, 1.5), 0);
});

test("priority bands split at 5 and 2 levels", () => {
  assert.equal(P.priorityBand(10), "High");
  assert.equal(P.priorityBand(5), "High");
  assert.equal(P.priorityBand(4), "Medium");
  assert.equal(P.priorityBand(2), "Medium");
  assert.equal(P.priorityBand(1), "Low");
});

test("weights fall back to 1 for unknown categories", () => {
  assert.equal(P.weightFor({ weight: "heroes" }), 1.5);
  assert.equal(P.weightFor({ weight: "Defenses" }), 1.2);
  assert.equal(P.weightFor({ title: "Facilities" }), 1);
  assert.equal(P.weightFor({ weight: "not-a-category" }), 1);
  assert.equal(P.weightFor({ weight: "heroes" }, { heroes: 2 }), 2);
});

test("priority rows skip maxed items and sort by score", () => {
  const cats = [
    {
      title: "Heroes",
      weight: "heroes",
      items: [
        { name: "Archer Queen", level: 10, max: 20 },
        { name: "Barbarian King", level: 20, max: 20 },
      ],
    },
    {
      title: "Defenses",
      weight: "Defenses",
      items: [{ name: "Cannon", level: 8, max: 10 }],
    },
  ];
  const rows = P.priorities(cats, { reasons: { heroes: "Heroes matter." } });
  assert.equal(rows.length, 2);
  assert.equal(rows[0].item.name, "Archer Queen");
  assert.equal(rows[0].priority, "High");
  assert.equal(rows[0].reason, "Heroes matter.");
  assert.equal(rows[1].item.name, "Cannon");
  assert.equal(rows[1].priority, "Medium");
  assert.equal(rows[1].reason, "This item is below its maximum level.");
  assert.ok(rows[0].score > rows[1].score);
});

test("priority rows match the real category shapes", () => {
  const rows = P.priorities([
    { key: "ground", title: "Ground Troops", weight: "troops", items: [{ name: "Barbarian", level: 3, max: 12 }] },
    { key: "manual-home-walls", title: "Walls", weight: "Walls", manual: true, items: [{ name: "Wall", level: 5, max: 10, qty: 100 }] },
  ]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].gap, 9);
  assert.equal(rows[0].priority, "High");
  assert.equal(rows[1].priority, "High");
  assert.ok(rows[0].score > 0 && rows[1].score > 0);
});
