#!/usr/bin/env node
/* Build assets/data/progression.json — the one place the Village Analysis
   reads its item lists, categories, art paths and documented weights from.

   It only copies facts the repo already holds (troops, spells, pets,
   equipment, buildings, hero art). It does not add levels or quantities that
   were never verified: the API supplies each player's max level, and anything
   the API does not send is tracked by the user as a manual entry.

   Run: node tools/build-progression.mjs */
import { readFileSync, writeFileSync } from "node:fs";

const read = name => JSON.parse(readFileSync(new URL(`../assets/data/${name}.json`, import.meta.url), "utf8"));

const troops = read("troops");
const spells = read("spells");
const pets = read("pets");
const equipment = read("equipment");
const heroes = read("heroes");
const buildings = read("buildings");
const petLevels = read("pet-levels");

/* Community classification used only to split the API troop array into the
   Ground and Air cards. A troop that is not listed here is treated as ground. */
const AIR = new Set([
  "Balloon", "Minion", "Dragon", "Baby Dragon", "Dragon Rider", "Lava Hound",
  "Electro Dragon", "Inferno Dragon", "Super Minion", "Super Dragon",
  "Super Inferno Dragon", "Rocket Balloon", "Super Ice Hound", "Ice Hound",
]);
const SIEGE = new Set([
  "Wall Wrecker", "Battle Blimp", "Stone Slammer", "Siege Barracks",
  "Log Launcher", "Flame Flinger", "Battle Drill", "Troop Launcher",
]);

const petMax = id => {
  const item = petLevels.items && petLevels.items[id];
  return item && Number.isInteger(item.maxLevel) ? item.maxLevel : null;
};

const home = {
  heroes: (heroes.heroes || []).map(h => ({ id: h.id, name: h.name, art: h.art || null })),
  troops: (troops.troops || []).map(t => ({
    id: t.id, name: t.name, kind: t.kind || null,
    air: AIR.has(t.name), siege: SIEGE.has(t.name),
  })),
  spells: (spells.spells || []).map(s => ({ id: s.id, name: s.name })),
  pets: (pets.pets || []).map(p => ({ id: p.id, name: p.name, art: p.art || null, maxLevel: petMax(p.id) })),
  equipment: (equipment.equipment || []).map(e => ({
    id: e.id, name: e.name, hero: e.hero || null, art: e.art || null,
    maxLevel: Number.isInteger(e.maxLevel) ? e.maxLevel : null,
  })),
};

const manualCategory = category => {
  if (category === "Defensive") return "Defenses";
  if (category === "Resource") return "Economy";
  if (category === "Army") return "Army";
  return "Facilities";
};

const manual = {
  home: (buildings.buildings || [])
    .filter(b => b.village === "Home Village")
    .map(b => ({
      id: b.id,
      name: b.name,
      category: b.name === "Wall" ? "Walls" : manualCategory(b.category),
    })),
  bb: (buildings.buildings || [])
    .filter(b => b.village === "Builder Base")
    .map(b => ({ id: b.id, name: b.name, category: manualCategory(b.category) })),
};

const doc = {
  schema: 1,
  generated: new Date().toISOString().slice(0, 10),
  note:
    "Item names, categories and art paths copied from the PekkaDex archive. " +
    "Max levels are not stored here for troops, spells or buildings because no verified " +
    "per-item table exists in the repo; the official API sends each player's max level, " +
    "and anything the API does not send is a manual entry. The air/siege split is a " +
    "community classification, not an API field.",
  sources: [
    "https://developer.clashofclans.com/",
    "https://clashofclans.fandom.com/wiki/Clash_of_Clans_Wiki",
  ],
  tiers: [
    { min: 100, label: "Maxed", note: "Every API item is at its Town Hall maximum." },
    { min: 90, label: "Near max", note: "90% or more of the tracked levels are done." },
    { min: 75, label: "Advanced", note: "75% to 89% of the tracked levels are done." },
    { min: 50, label: "Established", note: "50% to 74% of the tracked levels are done." },
    { min: 25, label: "Developing", note: "25% to 49% of the tracked levels are done." },
    { min: 0, label: "Starting", note: "Less than 25% of the tracked levels are done." },
  ],
  weights: {
    heroes: 1.5,
    equipment: 1.3,
    troops: 1.2,
    spells: 1.1,
    pets: 1.0,
    siege: 1.0,
    defenses: 1.2,
    walls: 1.0,
    economy: 0.8,
    army: 0.9,
    other: 0.7,
  },
  home,
  manual,
};

writeFileSync(new URL("../assets/data/progression.json", import.meta.url), JSON.stringify(doc, null, 1) + "\n");
console.log("progression.json:", home.troops.length, "troops,", home.spells.length, "spells,", home.pets.length, "pets,", home.equipment.length, "equipment,", manual.home.length, "home buildings,", manual.bb.length, "builder buildings");
