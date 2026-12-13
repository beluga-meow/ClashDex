/* PekkaDex — parse the Clash of Clans "Export Village data in JSON format"
   text. Pure functions only: no DOM, no network, no storage.

   The game writes a snapshot like:

     {"tag":"#TAG","timestamp":1792485059,"buildings":[
       {"data":1000019,"lvl":4,"cnt":2,"timer":28511},
       {"data":1000008,"lvl":10,"gear_up":1}]}

   `data` is the game's own item id. PekkaDex holds no verified id-to-name map,
   so this module reports the id and never guesses a name or a max level. A
   missing level is an error, never level 1.

   Loaded by analysis.html before analysis.js. Node tests read it with
   require(). */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PDXImport = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const MAX_TEXT = 2000000;
  const MAX_ROWS = 5000;
  const TAG = /^#[0-9A-Z]{3,12}$/;
  const VERSION = 1;

  const isInt = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
  const fail = error => ({ ok: false, error });

  /* Categories that are village structures. Troops, spells, pets, equipment,
     guardians and siege machines come from the API with their own max levels,
     so they are left out to avoid counting the same item twice. */
  const STRUCTURE_CATEGORIES = new Set(["defense", "wall", "trap", "army", "resource", "research", "other", "town-hall", "builder-hall"]);
  const HALL_ID = { home: 1000001, builder: 1000034 };

  /* Every list the game writes. `counted` sections are village structures;
     they feed the structure progress. The other lists hold troops, heroic
     units and gear whose levels the API already sends. They are read and
     reported, never counted twice. Single-village copies merge both villages
     into the plain keys; then the map decides the village. */
  const SECTIONS = [
    { key: "buildings", label: "Buildings", base: "home", counted: true },
    { key: "traps", label: "Traps", base: "home", counted: true },
    { key: "units", label: "Troops", base: "home" },
    { key: "siege_machines", label: "Siege machines", base: "home" },
    { key: "heroes", label: "Heroes", base: "home" },
    { key: "pets", label: "Pets", base: "home" },
    { key: "spells", label: "Spells", base: "home" },
    { key: "equipment", label: "Hero equipment", base: "home" },
    { key: "guardians", label: "Guardians", base: "home" },
    { key: "helpers", label: "Helpers", base: "home" },
    { key: "buildings2", label: "Builder Base buildings", base: "builder", counted: true },
    { key: "traps2", label: "Builder Base traps", base: "builder", counted: true },
    { key: "units2", label: "Builder Base troops", base: "builder" },
    { key: "heroes2", label: "Builder Base heroes", base: "builder" },
  ];
  const SECTION_BY_KEY = new Map(SECTIONS.map(section => [section.key, section]));

  /* Cosmetic lists have no level, so they are only counted. */
  const COSMETIC_SECTIONS = [
    ["decos", "decorations"], ["obstacles", "obstacles"], ["house_parts", "house parts"],
    ["skins", "skins"], ["sceneries", "sceneries"],
    ["decos2", "Builder Base decorations"], ["obstacles2", "Builder Base obstacles"],
    ["skins2", "Builder Base skins"], ["sceneries2", "Builder Base sceneries"],
  ];

  /* ------------------------------------------------------------ reading
     Returns { ok: true, doc } or { ok: false, error }. `doc.rows` holds only
     rows that passed every check; `doc.problems` names the rows that did not. */
  function parseExport(text) {
    if (typeof text !== "string" || !text.trim()) return fail("Paste the export text first.");
    if (text.length > MAX_TEXT) return fail("This text is too large to be a village export.");
    let raw;
    try {
      raw = JSON.parse(text);
    } catch (_) {
      return fail("This is not valid JSON. Copy the export again in the game and paste all of it.");
    }
    return readExport(raw);
  }

  function readExport(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return fail("The JSON is not a village export. Expected the object from Settings → More Settings → Data Export.");
    }
    const lists = SECTIONS.filter(section => Array.isArray(raw[section.key]));
    if (!lists.some(section => section.counted)) {
      return fail("The JSON has no buildings list, so it is not a village export.");
    }
    const tag = typeof raw.tag === "string" ? "#" + raw.tag.trim().replace(/^#/, "").toUpperCase() : "";
    if (!TAG.test(tag)) {
      return fail("The JSON has no valid player tag.");
    }
    /* Cosmetic lists and any list this page does not know are counted too, so
       no part of the export disappears without a word. The skins and sceneries
       keep their ids, so the page can name what the player owns. */
    const cosmetic = {};
    COSMETIC_SECTIONS.forEach(([key]) => {
      if (Array.isArray(raw[key])) cosmetic[key] = raw[key].length;
    });
    const cosmeticItems = readCosmeticItems(raw);
    const knownKeys = new Set(SECTIONS.map(section => section.key).concat(COSMETIC_SECTIONS.map(([key]) => key)));
    const unknownSections = Object.keys(raw)
      .filter(key => Array.isArray(raw[key]) && !knownKeys.has(key))
      .map(key => ({ key, rows: raw[key].length }));
    const totalRows = lists.reduce((sum, section) => sum + raw[section.key].length, 0) +
      Object.keys(cosmetic).reduce((sum, key) => sum + cosmetic[key], 0) +
      unknownSections.reduce((sum, section) => sum + section.rows, 0);
    if (!totalRows) return fail("The export has no building rows.");
    if (totalRows > MAX_ROWS) return fail("The export has too many rows to check.");

    /* A `2` section is the Builder Base. If one exists, the plain sections are
       the Home Village. Without one, the village of a row is left open. */
    const split = Object.keys(raw).some(key => /2$/.test(key) && Array.isArray(raw[key]));
    const rows = [];
    const problems = [];
    lists.forEach(section => {
      const base = section.base === "builder" ? "builder" : (split ? "home" : null);
      raw[section.key].forEach((entry, i) => {
        const at = section.label + " row " + (i + 1);
        if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
          problems.push(at + " is not an object.");
          return;
        }
        if (!isInt(entry.data, 1, 99999999)) {
          problems.push(at + " has no valid item id.");
          return;
        }
        if (!isInt(entry.lvl, 1, 100)) {
          problems.push(at + " has no level from 1 to 100.");
          return;
        }
        const count = entry.cnt === undefined ? 1 : entry.cnt;
        if (!isInt(count, 1, 500)) {
          problems.push(at + " has a count that is not a whole number from 1 to 500.");
          return;
        }
        if (entry.timer !== undefined && !(typeof entry.timer === "number" && entry.timer >= 0)) {
          problems.push(at + " has a timer that is not a number of seconds.");
          return;
        }
        rows.push({
          id: entry.data,
          level: entry.lvl,
          count,
          timer: typeof entry.timer === "number" ? Math.round(entry.timer) : null,
          gearUp: entry.gear_up === 1,
          base,
          section: section.key,
          counted: !!section.counted,
        });
      });
    });

    if (!rows.length) return fail(problems[0] || "The export has no readable building rows.");

    const timestamp = isInt(raw.timestamp, 1, 99999999999) ? raw.timestamp : null;
    return {
      ok: true,
      doc: {
        tag,
        timestamp,
        exportedAt: timestamp ? new Date(timestamp * 1000).toISOString() : null,
        rows,
        problems,
        totalRows,
        cosmetic,
        cosmeticItems,
        unknownSections,
      },
    };
  }

  /* Cosmetic rows are bare ids in most exports, and objects with `data` in
     others. Both are read. An id that fails the check is left out, never
     replaced by a made-up one. */
  function readCosmeticItems(raw) {
    /* The raw export and a saved record both reach this function; a saved
       record keeps the lists under `cosmeticItems`. */
    const source = raw && raw.cosmeticItems && typeof raw.cosmeticItems === "object" && !Array.isArray(raw.cosmeticItems)
      ? raw.cosmeticItems
      : raw || {};
    raw = source;
    const listOf = value => {
      if (!Array.isArray(value)) return [];
      const out = [];
      value.forEach(entry => {
        const id = typeof entry === "number" ? entry : entry && typeof entry === "object" ? entry.data : null;
        if (isInt(id, 1, 99999999) && !out.includes(id)) out.push(id);
      });
      return out.slice(0, 3000);
    };
    return {
      skins: listOf(raw.skins),
      sceneries: listOf(raw.sceneries),
      skins2: listOf(raw.skins2),
      sceneries2: listOf(raw.sceneries2),
    };
  }

  /* ------------------------------------------------------------ summary
     Groups rows by item id: copies, the levels in use, and running timers. */
  function summarise(doc, map) {
    if (!doc || !Array.isArray(doc.rows)) return null;
    const names = (map && map.items) || {};
    const byId = new Map();
    doc.rows.forEach(row => {
      let group = byId.get(row.id);
      if (!group) {
        const known = names[String(row.id)];
        group = { id: row.id, name: known ? known.name : null, copies: 0, levels: [], timers: [], gearUp: 0 };
        byId.set(row.id, group);
      }
      group.copies += row.count;
      if (!group.levels.includes(row.level)) group.levels.push(row.level);
      if (row.timer !== null) group.timers.push(row.timer);
      if (row.gearUp) group.gearUp += row.count;
    });
    const items = Array.from(byId.values()).map(group => {
      group.levels.sort((a, b) => a - b);
      group.timers.sort((a, b) => a - b);
      group.maxLevel = group.levels[group.levels.length - 1];
      return group;
    }).sort((a, b) => a.id - b.id);
    return {
      tag: doc.tag,
      exportedAt: doc.exportedAt || null,
      items,
      itemCount: items.length,
      copies: items.reduce((sum, item) => sum + item.copies, 0),
      timers: items.reduce((sum, item) => sum + item.timers.length, 0),
      gearUp: items.reduce((sum, item) => sum + item.gearUp, 0),
      problems: doc.problems || [],
    };
  }

  /* The Town Hall (or Builder Hall) level the export itself reports. Falls back
     to the API value when the export has no hall row. */
  function hallLevel(rows, base, fallback) {
    if (!Array.isArray(rows)) return fallback || null;
    const row = rows.find(candidate => candidate.id === HALL_ID[base === "builder" ? "builder" : "home"]);
    if (row && isInt(row.level, 1, 100)) return row.level;
    return isInt(fallback, 1, 100) ? fallback : null;
  }

  /* Structure rows for one village, joined to the map. An id the map does not
     hold is skipped here, so it can be reported as unknown, not as level 0. */
  function structures(rows, map, base) {
    const items = (map && map.items) || {};
    const wantBuilder = base === "builder";
    const out = [];
    (Array.isArray(rows) ? rows : []).forEach(row => {
      if (row.counted === false) return;
      const known = items[String(row.id)];
      if (!known) return;
      if ((known.base === "builder") !== wantBuilder) return;
      if (!STRUCTURE_CATEGORIES.has(known.category)) return;
      out.push({
        id: row.id,
        name: known.name,
        category: known.category,
        level: row.level,
        count: row.count,
        timer: row.timer,
        maxByTh: known.maxByTh || {},
      });
    });
    return out;
  }

  /* Rows the map does not hold, grouped by item id. The export section names
     the village when the game wrote separate sections; a merged export does
     not, so those rows are reported for both villages. No name or max level is
     invented. */
  function unmapped(rows, map, base) {
    const items = (map && map.items) || {};
    const want = base === "builder" ? "builder" : "home";
    const groups = new Map();
    (Array.isArray(rows) ? rows : []).forEach(row => {
      /* Troop, hero, pet and gear rows have their own report, not this one. */
      if (row.counted === false) return;
      if (items[String(row.id)]) return;
      if (row.base && row.base !== want) return;
      let group = groups.get(row.id);
      if (!group) {
        group = { id: row.id, copies: 0, levels: [], village: row.base || null };
        groups.set(row.id, group);
      }
      group.copies += row.count;
      if (!group.levels.includes(row.level)) group.levels.push(row.level);
    });
    return Array.from(groups.values())
      .map(group => ({ ...group, levels: group.levels.sort((a, b) => a - b) }))
      .sort((a, b) => a.id - b.id);
  }

  /* Level rows that are read but never counted: troops, heroes, pets, gear and
     the other lists the game writes. They are grouped by section and keep
     their ids, so nothing is dropped without a word. */
  function notCounted(rows, map, base) {
    const items = (map && map.items) || {};
    const want = base === "builder" ? "builder" : "home";
    const groups = new Map();
    (Array.isArray(rows) ? rows : []).forEach(row => {
      if (row.counted || !row.section || !SECTION_BY_KEY.has(row.section)) return;
      if (row.base && row.base !== want) return;
      let group = groups.get(row.section);
      if (!group) {
        group = { section: row.section, label: SECTION_BY_KEY.get(row.section).label, rows: 0, copies: 0, ids: new Map() };
        groups.set(row.section, group);
      }
      group.rows += 1;
      group.copies += row.count;
      const seen = group.ids.get(row.id);
      if (seen) seen.copies += row.count;
      else {
        const known = items[String(row.id)];
        group.ids.set(row.id, { id: row.id, level: row.level, copies: row.count, name: known ? known.name : null });
      }
    });
    return Array.from(groups.values())
      .map(group => ({ ...group, ids: Array.from(group.ids.values()).sort((a, b) => a.id - b.id) }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }

  /* Completion for one village: current levels × copies over max levels ×
     copies, using the max level that Town Hall or Builder Hall allows. A level
     above the max counts as maxed. Rows without a max are reported, not
     guessed. */
  function progress(rows, map, hall, base) {
    const list = structures(rows, map, base);
    let current = 0;
    let max = 0;
    let counted = 0;
    let noMax = 0;
    list.forEach(item => {
      const limit = Number(item.maxByTh[hall]);
      if (!limit) { noMax += item.count; return; }
      current += Math.min(item.level, limit) * item.count;
      max += limit * item.count;
      counted += item.count;
    });
    const unknownRows = unmapped(rows, map, base);
    const unknown = unknownRows.reduce((sum, row) => sum + row.copies, 0);
    return {
      pct: max ? Math.round(current / max * 100) : 0,
      current,
      max,
      counted,
      unknown,
      unmapped: unknownRows,
      others: notCounted(rows, map, base),
      noMax,
      hall: isInt(hall, 1, 100) ? hall : null,
      items: list,
    };
  }

  /* Troops, spells, pets, siege machines and hero levels from the same export.
     The API sends these levels, so this report only feeds the page when no API
     answer is on screen. A row counts only when the map holds a max level for
     this hall; the rest is listed with its level and counted nowhere. */
  function upgrades(rows, map, hall, base) {
    const items = (map && map.items) || {};
    const want = base === "builder" ? "builder" : "home";
    const groups = new Map();
    (Array.isArray(rows) ? rows : []).forEach(row => {
      if (row.counted) return;
      if (!row.section) return;
      const known = items[String(row.id)];
      if (!known) return;
      const rowBase = known.base === "builder" ? "builder" : "home";
      if (rowBase !== want) return;
      if (row.base && row.base !== want) return;
      const section = SECTION_BY_KEY.get(row.section);
      const label = section ? section.label : row.section;
      const limit = Number(known.maxByTh && known.maxByTh[hall]);
      let group = groups.get(label);
      if (!group) {
        group = { label, rows: [], current: 0, max: 0, counted: 0, noMax: 0 };
        groups.set(label, group);
      }
      const level = limit ? Math.min(row.level, limit) : row.level;
      group.rows.push({ id: row.id, name: known.name || null, level, max: limit || null, copies: row.count });
      if (!limit) { group.noMax += row.count; return; }
      group.current += level * row.count;
      group.max += limit * row.count;
      group.counted += row.count;
    });
    const list = Array.from(groups.values())
      .map(group => Object.assign(group, {
        pct: group.max ? Math.round(group.current / group.max * 100) : 0,
        rows: group.rows.sort((a, b) => String(a.name || a.id).localeCompare(String(b.name || b.id))),
      }))
      .sort((a, b) => a.label.localeCompare(b.label));
    const current = list.reduce((sum, group) => sum + group.current, 0);
    const max = list.reduce((sum, group) => sum + group.max, 0);
    return {
      groups: list,
      current,
      max,
      pct: max ? Math.round(current / max * 100) : 0,
      noMax: list.reduce((sum, group) => sum + group.noMax, 0),
      hall: isInt(hall, 1, 100) ? hall : null,
    };
  }

  /* Saved shape. `importedAt` is when this browser accepted the export. */
  function toSaved(doc, now) {
    return {
      v: VERSION,
      tag: doc.tag,
      source: "game-export",
      exportedAt: doc.exportedAt || null,
      importedAt: (now || new Date()).toISOString(),
      rows: doc.rows.map(row => ({ ...row })),
      cosmetic: { ...(doc.cosmetic || {}) },
      cosmeticItems: {
        skins: (doc.cosmeticItems && doc.cosmeticItems.skins || []).slice(),
        sceneries: (doc.cosmeticItems && doc.cosmeticItems.sceneries || []).slice(),
        skins2: (doc.cosmeticItems && doc.cosmeticItems.skins2 || []).slice(),
        sceneries2: (doc.cosmeticItems && doc.cosmeticItems.sceneries2 || []).slice(),
      },
      unknownSections: (doc.unknownSections || []).map(section => ({ ...section })),
      problems: (doc.problems || []).length,
    };
  }

  /* Re-checks a stored record, so old or edited storage cannot crash the page. */
  function readSaved(record) {
    if (!record || typeof record !== "object") return null;
    if (record.source !== "game-export") return null;
    if (typeof record.tag !== "string" || !TAG.test(record.tag.toUpperCase())) return null;
    const rows = Array.isArray(record.rows) ? record.rows.filter(row =>
      row && isInt(row.id, 1, 99999999) && isInt(row.level, 1, 100) && isInt(row.count, 1, 500) &&
      (row.timer === null || row.timer === undefined || (typeof row.timer === "number" && row.timer >= 0))
    ).map(row => ({
      id: row.id, level: row.level, count: row.count,
      timer: typeof row.timer === "number" ? row.timer : null, gearUp: !!row.gearUp,
      base: row.base === "builder" || row.base === "home" ? row.base : null,
      section: SECTION_BY_KEY.has(row.section) ? row.section : null,
      /* Older records hold only structure rows and no section. They stay
         counted, so they are not pushed into the wrong report. */
      counted: SECTION_BY_KEY.has(row.section) ? !!SECTION_BY_KEY.get(row.section).counted : null,
    })) : [];
    if (!rows.length) return null;
    const counts = value => {
      const out = {};
      if (value && typeof value === "object" && !Array.isArray(value)) {
        Object.keys(value).forEach(key => {
          if (/^[a-z0-9_]+$/i.test(key) && isInt(value[key], 0, MAX_ROWS)) out[key] = value[key];
        });
      }
      return out;
    };
    return {
      v: VERSION,
      tag: record.tag.toUpperCase(),
      source: "game-export",
      exportedAt: typeof record.exportedAt === "string" ? record.exportedAt : null,
      importedAt: typeof record.importedAt === "string" ? record.importedAt : null,
      rows,
      cosmetic: counts(record.cosmetic),
      cosmeticItems: readCosmeticItems(record),
      unknownSections: Array.isArray(record.unknownSections)
        ? record.unknownSections.filter(section => section && typeof section.key === "string" && /^[a-z0-9_]+$/i.test(section.key) && isInt(section.rows, 0, MAX_ROWS)).map(section => ({ key: section.key, rows: section.rows }))
        : [],
      problems: Number.isInteger(record.problems) ? record.problems : 0,
    };
  }

  return {
    parseExport, readExport, summarise, toSaved, readSaved,
    structures, progress, upgrades, hallLevel, unmapped, notCounted,
    SECTIONS, COSMETIC_SECTIONS, STRUCTURE_CATEGORIES, MAX_ROWS, MAX_TEXT, VERSION,
  };
});
