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
    if (!Array.isArray(raw.buildings)) {
      return fail("The JSON has no buildings list, so it is not a village export.");
    }
    const tag = typeof raw.tag === "string" ? "#" + raw.tag.trim().replace(/^#/, "").toUpperCase() : "";
    if (!TAG.test(tag)) {
      return fail("The JSON has no valid player tag.");
    }
    if (!raw.buildings.length) return fail("The export has no building rows.");
    if (raw.buildings.length > MAX_ROWS) return fail("The export has too many rows to check.");

    const rows = [];
    const problems = [];
    raw.buildings.forEach((entry, i) => {
      const at = "Row " + (i + 1);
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
        totalRows: raw.buildings.length,
      },
    };
  }

  /* ------------------------------------------------------------ summary
     Groups rows by item id: copies, the levels in use, and running timers. */
  function summarise(doc) {
    if (!doc || !Array.isArray(doc.rows)) return null;
    const byId = new Map();
    doc.rows.forEach(row => {
      let group = byId.get(row.id);
      if (!group) {
        group = { id: row.id, copies: 0, levels: [], timers: [], gearUp: 0 };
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

  /* Saved shape. `importedAt` is when this browser accepted the export. */
  function toSaved(doc, now) {
    return {
      v: VERSION,
      tag: doc.tag,
      source: "game-export",
      exportedAt: doc.exportedAt || null,
      importedAt: (now || new Date()).toISOString(),
      rows: doc.rows.map(row => ({ ...row })),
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
    ).map(row => ({ id: row.id, level: row.level, count: row.count, timer: typeof row.timer === "number" ? row.timer : null, gearUp: !!row.gearUp })) : [];
    if (!rows.length) return null;
    return {
      v: VERSION,
      tag: record.tag.toUpperCase(),
      source: "game-export",
      exportedAt: typeof record.exportedAt === "string" ? record.exportedAt : null,
      importedAt: typeof record.importedAt === "string" ? record.importedAt : null,
      rows,
      problems: Number.isInteger(record.problems) ? record.problems : 0,
    };
  }

  return { parseExport, readExport, summarise, toSaved, readSaved, MAX_ROWS, MAX_TEXT, VERSION };
});
