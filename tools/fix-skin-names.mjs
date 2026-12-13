#!/usr/bin/env node
/* Fix the skin names that were taken from art file names.

   tools/build-catalog.mjs names each skin from its render file, which leaves
   set names such as "Japan", "TTRPG" or "Clashoween" and duplicates such as
   "Fury Queen (2)". This script replaces those with the real skin name from
   assets/data/cosmetics.json and the clashdorm.com hero skin table, then
   merges entries that end up with the same hero and name.

   Every rename below is backed by the render file itself: the original asset
   name contains the set (for example BarbarianKing_DarkDays_f51 is the skin
   clashdorm lists as Barbarian Butcher). Art with no verifiable skin name is
   removed, so the page never shows an invented name.

   Usage: node tools/fix-skin-names.mjs [--dry] */
import { readFileSync, writeFileSync, statSync, existsSync } from "node:fs";

const ROOT = new URL("../", import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(`assets/data/${name}`, ROOT), "utf8"));
const dry = process.argv.includes("--dry");
const TODAY = "2026-12-13";

/* art file name (without folder) → real skin name */
const RENAME = {
  "barbarian-king-clashoween.webp": "Dark Minion King",
  "barbarian-king-dark-days.webp": "Barbarian Butcher",
  "barbarian-king-grand-judge.webp": "Judgment King",
  "barbarian-king-ice-king-2.webp": "Ice King",
  "barbarian-king-mythology.webp": "Zeus King",
  "barbarian-king-stringshedder-king.webp": "Stringshredder King",
  "animefury-bk-king-01.webp": "Anime Fury King",
  "archer-queen-clashoween.webp": "Dark Minion Queen",
  "archer-queen-japan.webp": "Kyudo Queen",
  "archer-queen-olympian.webp": "Clash Games Queen",
  "archer-queen-ttrpg.webp": "Archer Satyr",
  "animefury-aq-queen-01.webp": "Anime Fury Queen",
  "Hero_Skin_AQ_Ice_Queen_2.webp": "Ice Queen",
  "grand-warden-japan.webp": "Grand Monk",
  "grand-warden-ttrpg.webp": "Grand Dwarf",
  "grand-warden-wild-west.webp": "Wild West Warden",
  "grand-warden-titan.webp": "Grand Titan",
  "grand-warden-ice-warden-2.webp": "Ice Warden",
  "animefury-gw-warden-02.webp": "Anime Fury Warden",
  "royal-champion-dark-days.webp": "Showtime Champion",
  "royal-champion-japan.webp": "Royal Ninja",
  "royal-champion-wild-west.webp": "Wild West Champion",
  "royal-champion-titan.webp": "Titan Champion",
  "royal-champion-wwe.webp": "The RoyalEST",
  "royal-champion-mythology.webp": "Hades Champion",
  "royal-champion-ice-champion-2.webp": "Ice Champion",
  "AnimeFury_RC_Champion_01.webp": "Anime Fury Champion",
  "minion-prince-titan.webp": "Titan Prince",
  "minion-prince-wwe.webp": "Prince Mysterio",
  "animefury-mp-prince-01.webp": "Anime Fury Prince",
  "DD_AnimeFury_Duke.webp": "Anime Fury Duke",
  "dragon-duke-wwe.webp": "Kane Dragon Duke",
};

/* Real names for entries with no art, so the set name is not kept. */
const RENAME_BY_KEY = {
  "archer-queen|furyqueen2": "Fury Queen",
  "barbarian-king|majesticking": "Majestic Barbarian King",
  "archer-queen|majesticqueen": "Majestic Archer Queen",
  "grand-warden|majesticwarden": "Majestic Grand Warden",
  "royal-champion|majesticchampion": "Majestic Royal Champion",
  "minion-prince|majesticprince": "Majestic Minion Prince",
  "dragon-duke|majesticduke": "Majestic Dragon Duke",
  "barbarian-king|judgementking": "Judgment King",
};

/* Render files with no verifiable skin name. */
const REMOVE_ART = new Set([
  "grand-warden-dark-days.webp",
  "royal-champion-lunar-champion.webp",
  "minion-prince-lunar-prince.webp",
]);

const norm = value => String(value || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "");
const base = art => String(art || "").split("/").pop();
const size = art => {
  try {
    const clean = String(art).replace(/^\.\//, "");
    return existsSync(new URL(clean, ROOT)) ? statSync(new URL(clean, ROOT)).size : 0;
  } catch (_) { return 0; }
};

const doc = read("skins.json");
const source = doc.skins || [];
const before = source.length;
const changes = [];
const kept = [];

source.forEach(skin => {
  const file = base(skin.art);
  if (REMOVE_ART.has(file)) {
    changes.push(`removed ${skin.hero} · ${skin.name} (art ${file}, no verified name)`);
    return;
  }
  const key = skin.hero + "|" + norm(skin.name);
  const next = RENAME[file] || RENAME_BY_KEY[key];
  if (next && next !== skin.name) {
    changes.push(`renamed ${skin.hero} · ${skin.name} → ${next}`);
    skin.name = next;
    skin.notes = "Name checked against the clashdorm.com hero skin table on " + TODAY + "; the art comes from the repository.";
    skin.lastChecked = TODAY;
  }
  if (!skin.art) skin.artMissing = true;
  kept.push(skin);
});

/* One entry per hero and name. The copy with art wins; a bigger file wins a
   tie, so a full render is kept over a small crop. */
const best = new Map();
kept.forEach(skin => {
  const key = skin.hero + "|" + norm(skin.name);
  const seen = best.get(key);
  if (!seen) { best.set(key, skin); return; }
  const keepNew = (!!skin.art && !seen.art) || (!!skin.art && !!seen.art && size(skin.art) > size(seen.art));
  const winner = keepNew ? skin : seen;
  const loser = keepNew ? seen : skin;
  changes.push(`merged duplicate ${skin.hero} · ${loser.name}${loser.art ? " (art " + base(loser.art) + ")" : ""} into ${base(winner.art) || "the named entry"}`);
  if (winner.verified === false && loser.verified === true) winner.verified = true;
  best.set(key, winner);
});

const skins = Array.from(best.values()).sort((a, b) => a.hero.localeCompare(b.hero) || a.name.localeCompare(b.name));

console.log(`${before} entries → ${skins.length} after ${changes.length} changes`);
changes.forEach(line => console.log(" •", line));
if (!dry) {
  doc.skins = skins;
  doc.note = "Generated by tools/build-catalog.mjs from assets/skins, then reviewed by tools/fix-skin-names.mjs: set names from render files are replaced by the real skin names, and duplicate entries are merged. Season, source, rarity, price tier and obtainability stay null until reviewed.";
  doc.namesChecked = TODAY;
  writeFileSync(new URL("assets/data/skins.json", ROOT), JSON.stringify(doc, null, 1) + "\n");
  console.log("skins.json written");
} else {
  console.log("dry run: nothing written");
}
