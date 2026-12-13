#!/usr/bin/env node
/* Build assets/data/cosmetics.json: the ids the village export writes for hero
   skins (520xxxxx) and sceneries (600xxxxx), with the name, the hero, the
   release month and the price on record.

   Sources, fetched here so the file can be rebuilt:
   - clashdorm.com/wiki/hero-skins — each skin's code, name, hero, grade and
     price, embedded in the page.
   - github.com/azurlul/assets — scenery ids with their release text
     ("6.99$ June 2020") and a fallback list for skin ids.

   Price rules, so no price is guessed:
   - "1,500 Gems" → 1,500 gems. A Gold Pass skin keeps that permanent shop
     price one year after its pass, per the same source.
   - "$x.xx USD" → that US price.
   - League Medals, Cookie Medals, event points, free rewards and chest
     rewards → kind "earned", no money value.
   - A scenery keeps the US price written in its release text. "Free" is 0.
     A missing price stays null. Nothing is estimated.

   Usage: node tools/build-cosmetics.mjs
   The output is committed, so the site stays static. */
import { writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const fetchText = url => execFileSync("curl", ["-skL", "-A", UA, url], { maxBuffer: 64 * 1024 * 1024 }).toString();

const SKIN_PAGE = "https://clashdorm.com/wiki/hero-skins";
const ID_SKINS = "https://raw.githubusercontent.com/azurlul/assets/main/skins/skins.json";
const ID_SCENERIES = "https://raw.githubusercontent.com/azurlul/assets/main/sceneries/vbgs.json";

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const MONTH_NAMES = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/* "June 2019", "Jun 2019" or "6.99$ June 2020" → "2019-06". */
function month(text) {
  const match = String(text || "").match(/\b([A-Za-z]{3,9})\s+(\d{4})\b/);
  if (!match) return null;
  const word = match[1].toLowerCase();
  const at = MONTH_NAMES.indexOf(word);
  const value = at >= 0 ? at + 1 : MONTHS[word.slice(0, 3)];
  return value ? `${match[2]}-${String(value).padStart(2, "0")}` : null;
}

const HEROES = {
  "barbarian king": "barbarian-king",
  "archer queen": "archer-queen",
  "grand warden": "grand-warden",
  "royal champion": "royal-champion",
  "minion prince": "minion-prince",
  "dragon duke": "dragon-duke",
  "battle machine": "battle-machine",
  "battle copter": "battle-copter",
};
const heroId = label => HEROES[String(label || "").trim().toLowerCase()] || null;

function priceFrom(text) {
  const source = String(text || "").trim();
  const usd = source.match(/\$\s*([0-9]+(?:\.[0-9]+)?)/);
  if (usd) return { kind: "usd", value: Number(usd[1]), basis: `Shop price $${usd[1]} USD` };
  const gems = source.match(/([0-9][0-9,]*)\s*gems?/i);
  if (gems) return { kind: "gems", value: Number(gems[1].replace(/,/g, "")), basis: `Shop price ${gems[1]} gems` };
  if (/^free/i.test(source)) return { kind: "free", value: 0, basis: "Free reward" };
  if (/medal|token|points|chest|journey|reward/i.test(source)) {
    return { kind: "earned", value: null, basis: `Earned, not sold for money (${source})` };
  }
  return { kind: "unknown", value: null, basis: source ? `Price text not understood (${source})` : "No price on record" };
}

/* The page writes escaped JSON: \"hero_name\":\"Barbarian King\",... */
function readSkinRecords(html) {
  const records = [];
  const pattern = /\\"hero_name\\":\\"([^"\\]+)\\",\\"skin_name\\":\\"([^"\\]+)\\",\\"TID\\":\\"[^"\\]*\\",\\"code\\":\\"(52\d{6})\\",[\s\S]{0,600}?\\"grade\\":\\"([^"\\]*)\\",\\"price\\":\\"([^"\\]*)\\"/g;
  let match;
  while ((match = pattern.exec(html))) {
    records.push({
      hero: heroId(match[1]),
      name: match[2].trim(),
      code: match[3],
      grade: match[4].trim(),
      priceText: match[5].replace(/\\u0026/g, "&").trim(),
    });
  }
  return records;
}

function sceneryPrice(text) {
  const usd = String(text || "").match(/([0-9]+(?:\.[0-9]+)?)\s*\$/);
  if (usd) return { kind: "usd", value: Number(usd[1]), basis: `Shop price $${usd[1]} USD` };
  if (/^free/i.test(String(text || ""))) return { kind: "free", value: 0, basis: "Free reward" };
  return { kind: "unknown", value: null, basis: "No price on record" };
}

const html = fetchText(SKIN_PAGE);
const records = readSkinRecords(html);
if (records.length < 200) throw new Error(`Only ${records.length} skin records came back; the page layout probably changed.`);

const idSkins = JSON.parse(fetchText(ID_SKINS));
const idSceneries = JSON.parse(fetchText(ID_SCENERIES));

/* Three codes on the source page belong to two different skins. An id that is
   not unique cannot say which skin a player owns, so it is left out of the id
   map and named in `conflicts`. Its name and price stay in `nameIndex`. */
const codeNames = new Map();
records.forEach(record => {
  if (!codeNames.has(record.code)) codeNames.set(record.code, new Set());
  codeNames.get(record.code).add(record.name);
});
const conflicts = [];
const skins = {};
const nameIndex = {};
records.forEach(record => {
  if (!record.hero || !record.name) return;
  const release = month(idSkins[record.code] && idSkins[record.code].rdate);
  const gold = /gold/i.test(record.grade);
  const price = priceFrom(record.priceText);
  const entry = {
    name: record.name,
    hero: record.hero,
    released: release,
    grade: gold ? "gold" : /legend/i.test(record.grade) ? "legendary" : record.grade ? "standard" : null,
    /* A Gold Pass skin returns to the shop for 1,500 gems one year later, so
       that is its permanent price even when the pass was its first source. */
    price: gold && (price.kind === "earned" || price.kind === "unknown")
      ? { kind: "gems", value: 1500, basis: "Gold Pass skin; permanent shop price 1,500 gems one year after its pass" }
      : price,
  };
  nameIndex[record.name.toLowerCase().replace(/[^a-z0-9]+/g, "") + "|" + record.hero] = entry;
  if (codeNames.get(record.code).size > 1) return;
  skins[record.code] = entry;
});
codeNames.forEach((names, code) => {
  if (names.size > 1) conflicts.push({ code, names: Array.from(names) });
});

const sceneries = {};
Object.keys(idSceneries).forEach(code => {
  const entry = idSceneries[code];
  const name = String(entry.name || "").trim();
  if (!name || /\(Default\)$/i.test(name)) return;
  sceneries[code] = { name, released: month(entry.rdate), price: sceneryPrice(entry.rdate) };
});

const countPriced = list => Object.values(list).filter(item => ["usd", "gems", "free"].includes(item.price.kind)).length;
const doc = {
  schema: 1,
  checked: new Date().toISOString().slice(0, 10),
  note: "Ids come from the game data through clashdorm and azurlul. A price is written only where a source states it; earned-only cosmetics have no money value.",
  sources: {
    skins: "https://clashdorm.com/wiki/hero-skins",
    sceneryIds: "https://github.com/azurlul/assets",
  },
  skins,
  nameIndex,
  conflicts,
  sceneries,
  stats: {
    skins: Object.keys(skins).length,
    skinsPriced: countPriced(skins),
    sceneries: Object.keys(sceneries).length,
    sceneriesPriced: countPriced(sceneries),
    confictedIds: conflicts.length,
  },
};
writeFileSync(new URL("../assets/data/cosmetics.json", import.meta.url), JSON.stringify(doc, null, 1) + "\n");
console.log(`cosmetics.json: ${doc.stats.skins} skins (${doc.stats.skinsPriced} priced) · ${doc.stats.sceneries} sceneries (${doc.stats.sceneriesPriced} priced)`);
