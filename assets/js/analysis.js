/* PekkaDex — Village Analysis.

   Real progression from the official Clash of Clans API, through the "coc"
   Edge Function. The API sends levels and max levels for troops, heroes,
   spells, pets and equipment. It does not send building, wall, trap or Builder
   Base item levels, so those are manual rows that the user adds. The two
   sources are always labelled and never mixed silently.

   Completion % = current total levels / maximum possible levels × 100
   Remaining    = maximum possible levels − current total levels
   Levels are multiplied by quantity, so walls and multiple defenses count. */
(() => {
  "use strict";
  if (window.__pdxAnalysis) return;
  window.__pdxAnalysis = true;

  const { esc, num, normTag, validTag, readJSON, writeJSON } = window.PDXCoC;
  const P = window.PDXProgression;
  if (!P) {
    console.error("Village Analysis needs progression-core.js before analysis.js.");
    return;
  }
  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  const state = {
    player: null,
    clan: null,
    tag: "",
    busy: false,
    data: null,
    exportMap: null,
    cosmetics: null,
    tab: "home",
    search: "",
    filter: "all",
    sort: "category",
    priorityFilter: "all",
    manual: { home: [], bb: [] },
    importDoc: null,
    importTag: "",
    expanded: new Set(["ground", "air", "heroes", "equipment", "spells", "pets", "siege", "bb-troops", "bb-heroes"]),
    detail: null,
  };

  const SIEGES = new Set(["Wall Wrecker", "Battle Blimp", "Stone Slammer", "Siege Barracks", "Log Launcher", "Flame Flinger", "Battle Drill", "Troop Launcher"]);
  const isSiege = name => SIEGES.has(String(name || ""));
  const HERO_NAMES = {
    "barbarian-king": "Barbarian King", "archer-queen": "Archer Queen", "grand-warden": "Grand Warden",
    "royal-champion": "Royal Champion", "minion-prince": "Minion Prince", "dragon-duke": "Dragon Duke",
    "battle-machine": "Battle Machine", "battle-copter": "Battle Copter",
  };
  const heroName = id => HERO_NAMES[id] || String(id || "").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  const AIR = new Set(["Balloon", "Minion", "Dragon", "Baby Dragon", "Dragon Rider", "Lava Hound", "Electro Dragon", "Inferno Dragon", "Super Minion", "Super Dragon", "Super Inferno Dragon", "Rocket Balloon", "Super Ice Hound", "Ice Hound"]);
  const isAir = name => AIR.has(String(name || ""));

  const WEIGHTS = P.DEFAULT_WEIGHTS;
  const REASONS = {
    heroes: "Heroes lead every attack, so a level here helps at once.",
    equipment: "Gear adds to the hero ability you already use.",
    troops: "A stronger troop helps every army that uses it.",
    spells: "Spell levels raise damage or duration in every raid.",
    pets: "Pets fight beside your heroes.",
    siege: "Siege machines open the base for the army.",
    Defenses: "Defense levels protect the loot you already have.",
    Walls: "Walls slow the enemy army and protect your core.",
    Traps: "Traps can stop a raid that would otherwise win.",
    Army: "Army buildings unlock stronger troops and spells.",
    Economy: "Resource buildings pay for every other upgrade.",
    Facilities: "This facility supports your village, so its level matters when you plan a Town Hall.",
    Other: "This item is below its maximum level.",
    Buildings: "This building is below its maximum level.",
    Troops: "A stronger Builder Base troop wins more versus battles.",
    Heroes: "The Battle Machine and Battle Copter carry Builder Base attacks.",
  };

  /* ------------------------------------------------------------- helpers */
  const slug = text => String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const initial = name => {
    const ch = String(name || "").replace(/[^\p{L}\p{N}]/gu, "").charAt(0);
    return ch ? ch.toUpperCase() : "?";
  };
  const pct = P.percent;
  const when = () => new Date().toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  const badge = (kind, text) => `<span class="hub-badge${kind ? " hub-badge--" + kind : ""}">${esc(text)}</span>`;
  const kpi = (value, label, gold) => `<div class="hub-kpi${gold ? " hub-kpi--gold" : ""}"><b>${esc(value)}</b><span>${esc(label)}</span></div>`;

  function status(text, kind) {
    const node = $("#analysisStatus");
    node.textContent = text || "";
    node.className = "hub-status" + (kind ? " is-" + kind : "");
  }

  function artFor(name, kind) {
    const key = String(name || "").toLowerCase();
    const map = state.art || {};
    if (kind === "heroes" && map.heroes[key]) return map.heroes[key];
    if (kind === "equipment" && map.equipment[key]) return map.equipment[key];
    if (kind === "pets" && map.pets[key]) return map.pets[key];
    return "";
  }

  function glyphFor(kind) {
    if (kind === "heroes" || kind === "Heroes") return "heroes";
    if (kind === "equipment") return "gear";
    if (kind === "spells") return "spark";
    if (kind === "pets") return "heroes";
    if (kind === "siege") return "bases";
    if (kind === "troops" || kind === "Troops") return "attack";
    return "bases";
  }

  function itemArt(item) {
    if (item.art) {
      return `<img src="${esc(item.art)}" alt="" width="64" height="64" loading="lazy" decoding="async" class="pdx-img">`;
    }
    return `<svg class="item-glyph" aria-hidden="true" focusable="false"><use href="./assets/icons/icons.svg#i-${glyphFor(item.kind)}"></use></svg>`;
  }

  /* ------------------------------------------------------------- storage */
  function manualFor(tag) {
    const all = window.PDXStore.analysis();
    const rec = all.byTag[tag];
    if (!rec || Array.isArray(rec) || !rec.manual) return { home: [], bb: [] };
    return {
      home: Array.isArray(rec.manual.home) ? rec.manual.home.filter(validManual) : [],
      bb: Array.isArray(rec.manual.bb) ? rec.manual.bb.filter(validManual) : [],
    };
  }
  function validManual(row) {
    return row && typeof row.id === "string" && typeof row.name === "string" &&
      Number.isFinite(Number(row.level)) && Number.isFinite(Number(row.max)) && Number(row.max) > 0;
  }
  function saveManual() {
    const all = window.PDXStore.analysis();
    const prev = all.byTag[state.tag] || {};
    /* Keep the saved import: it lives beside the manual rows, not in place of
       them. */
    all.byTag[state.tag] = Object.assign({}, prev, { manual: state.manual, savedAt: new Date().toISOString() });
    window.PDXStore.saveAnalysis(all);
  }

  /* --------------------------------------------------------------- import
     village-import.js reads the game's own JSON export in this browser. The
     result keeps its own tag and dates, sits beside the manual rows and never
     overwrites an API value. */
  const IMPORTER = window.PDXImport;

  function importRecord(tag) {
    if (!IMPORTER || !tag) return null;
    const rec = window.PDXStore.analysis().byTag[tag];
    return rec && rec.import ? IMPORTER.readSaved(rec.import) : null;
  }

  function writeImportRecord(record) {
    const all = window.PDXStore.analysis();
    const prev = all.byTag[record.tag] || {};
    all.byTag[record.tag] = Object.assign({}, prev, { import: record });
    window.PDXStore.saveAnalysis(all);
  }

  function deleteImportRecord(tag) {
    const all = window.PDXStore.analysis();
    const rec = all.byTag[tag];
    if (!rec) return;
    delete rec.import;
    window.PDXStore.saveAnalysis(all);
  }

  /* Every saved export on this device, newest first. The store keeps one
     record per player tag, so a player with two villages or two accounts can
     switch between them without pasting the text again. */
  function savedImports() {
    if (!IMPORTER) return [];
    const all = window.PDXStore.analysis();
    return Object.keys(all.byTag || {})
      .map(tag => {
        const rec = all.byTag[tag] && all.byTag[tag].import;
        return rec ? IMPORTER.readSaved(rec) : null;
      })
      .filter(Boolean)
      .sort((a, b) => String(b.importedAt).localeCompare(String(a.importedAt)));
  }

  function renderSaved() {
    const box = $("#savedImports");
    const meta = $("#savedMeta");
    if (!box || !meta) return;
    const list = savedImports();
    meta.textContent = list.length
      ? `${list.length} saved export${list.length === 1 ? "" : "s"}. Each one keeps its tag and dates, and syncs to your account when you sign in.`
      : "Saved exports stay in this browser and in your account when you sign in.";
    if (!list.length) {
      box.innerHTML = `<div class="hub-empty" style="margin-top:8px"><b>No saved export yet</b><p>Preview an export above, then save it. You can keep one export for each player tag.</p></div>`;
      return;
    }
    box.innerHTML = `<ul class="saved-list">${list.map(rec => {
      const rows = rec.rows.filter(row => row.counted !== false).length;
      return `<li class="saved-row">
        <span class="saved-row__text">
          <b>${esc(rec.tag)}</b>
          <small>Saved ${esc(dateText(rec.importedAt))} · exported ${esc(dateText(rec.exportedAt))} · ${esc(rows)} structure row${rows === 1 ? "" : "s"}</small>
        </span>
        <span class="hub-row">
          <span class="hub-badge hub-badge--manual">Game export</span>
          <button class="pdx-btn pdx-btn--sm" type="button" data-import-open="${esc(rec.tag)}">Open</button>
          <button class="pdx-btn pdx-btn--ghost pdx-btn--sm" type="button" data-import-remove="${esc(rec.tag)}" aria-label="Remove the saved export for ${esc(rec.tag)}">Remove</button>
        </span>
      </li>`;
    }).join("")}</ul>`;
  }

  const dateText = iso => {
    if (!iso) return "no date in this export";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "a date that could not be read";
    return date.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  function importStatus(text, kind) {
    const node = $("#importStatus");
    node.textContent = text || "";
    node.className = "hub-status" + (kind ? " is-" + kind : "");
  }

  function importMarkup(record, tag, saved) {
    const map = state.exportMap;
    const summary = IMPORTER.summarise({
      tag,
      exportedAt: record.exportedAt,
      rows: record.rows,
      problems: [],
    }, map);
    const hall = IMPORTER.hallLevel(record.rows, "home", state.player && state.player.townHallLevel);
    const prog = IMPORTER.progress(record.rows, map, hall, "home");
    const items = summary.items.map(item => {
      const known = map && map.items ? map.items[String(item.id)] : null;
      const label = known ? known.name : "Item " + item.id;
      const max = known && known.maxByTh[hall] ? " · max " + known.maxByTh[hall] : " · no max level on file";
      return `<li>${esc(label)} · ${item.copies} ${item.copies === 1 ? "copy" : "copies"} · level${item.levels.length > 1 ? "s" : ""} ${item.levels.join(", ")}${max}${item.timers.length ? " · " + item.timers.length + " upgrading" : ""}</li>`;
    }).join("");
    const unknownAll = summary.items.reduce((sum, item) => (map && map.items && map.items[String(item.id)]) ? sum : sum + item.copies, 0);
    const skipped = saved ? record.problems : (record.problems || []).length;
    const skippedList = !saved && (record.problems || []).length
      ? `<details><summary style="cursor:pointer;color:#ffe9a8;font-weight:800;font-size:13.5px">Rows that were skipped (${record.problems.length})</summary><ul class="analysis-note-list">${record.problems.map(text => `<li>${esc(text)}</li>`).join("")}</ul></details>`
      : "";
    return `
      <div class="hub-head">
        <div>
          <h3>${saved ? "Saved import for " : "Preview for "}${esc(tag)}</h3>
          <p class="hub-meta">Exported ${esc(dateText(record.exportedAt))}${saved && record.importedAt ? " · saved here " + esc(dateText(record.importedAt)) : ""}${saved ? "" : " · not saved yet"}</p>
        </div>
        <span class="hub-badge hub-badge--manual">Game export</span>
      </div>
      <div class="hub-grid hub-grid--4">
        ${kpi(prog.max ? prog.pct + "%" : "—", "structures at " + (hall == null ? "the reported hall" : "hall " + hall), true)}
        ${kpi(summary.itemCount, "items")}
        ${kpi(summary.copies, "items owned")}
        ${kpi(summary.timers, "running timers")}
        ${kpi(skipped, "rows skipped")}
      </div>
      <p class="hub-note">Names and Town Hall max levels come from the MIT-licensed chiefpansancolt/clash-of-clans-data set, which maps the same game ids. ${unknownAll ? esc(unknownAll) + (unknownAll === 1 ? " imported copy is" : " imported copies are") + " not in that map: " + (unknownAll === 1 ? "it stays" : "they stay") + " listed by id and " + (unknownAll === 1 ? "is" : "are") + " not counted. " : ""}      ${prog.noMax ? esc(prog.noMax) + " items have no max level for this hall and are not counted. " : ""}Only building, trap and wall rows are counted; troop, hero, pet and gear rows are read and listed under “Read but not counted”. Imported rows stay apart from the official API values and are labelled as game data.</p>
      ${cosmeticsMarkup(record)}
      ${otherMarkup(prog.others, record)}
      <details${summary.itemCount <= 20 ? " open" : ""}>
        <summary style="cursor:pointer;color:#ffe9a8;font-weight:800;font-size:13.5px">Items in this export (${summary.itemCount})</summary>
        <ul class="analysis-note-list">${items}</ul>
      </details>
      ${skippedList}`;
  }

  function latestImport() {
    const all = window.PDXStore.analysis();
    let best = null;
    Object.keys(all.byTag).forEach(tag => {
      const record = all.byTag[tag] && all.byTag[tag].import;
      const clean = record ? IMPORTER.readSaved(record) : null;
      if (clean && (!best || String(clean.importedAt) > String(best.importedAt))) best = clean;
    });
    return best;
  }

  function renderImport() {
    const holder = $("#importPreview");
    const saveButton = $("#importSave");
    const clearButton = $("#importClear");
    if (!holder || !IMPORTER) return;
    renderSaved();

    if (state.importDoc) {
      holder.innerHTML = importMarkup(state.importDoc, state.importDoc.tag, false);
      saveButton.disabled = false;
      clearButton.disabled = !importRecord(state.importDoc.tag);
      return;
    }

    const tag = state.importTag || state.tag;
    let saved = importRecord(tag);
    /* With no player loaded, show the newest saved import so a reload does not
       look like the import was lost. */
    if (!saved) saved = latestImport();
    if (saved) {
      state.importTag = saved.tag;
      holder.innerHTML = importMarkup(saved, saved.tag, true);
      saveButton.disabled = true;
      clearButton.disabled = false;
      return;
    }

    holder.innerHTML = `<p class="hub-note">No import is saved on this device yet. Paste an export above to check it.</p>`;
    saveButton.disabled = true;
    clearButton.disabled = true;
  }

  function previewImport() {
    const result = IMPORTER.parseExport($("#importText").value);
    if (!result.ok) {
      state.importDoc = null;
      importStatus(result.error, "error");
      renderImport();
      return;
    }
    state.importDoc = result.doc;
    state.importTag = result.doc.tag;
    importStatus(`Read ${result.doc.rows.length} rows for ${result.doc.tag}. Check the preview, then save.`, "ok");
    renderImport();
  }

  function saveImport() {
    if (!state.importDoc) return;
    const record = IMPORTER.toSaved(state.importDoc);
    writeImportRecord(record);
    state.importDoc = null;
    state.importTag = record.tag;
    importStatus(`Saved the ${record.tag} export on this device. It stays apart from the API values.`, "ok");
    renderImport();
  }

  function clearImport() {
    const tag = state.importTag || state.tag;
    if (!tag || !importRecord(tag)) return;
    if (!window.confirm("Remove the saved import for " + tag + "?")) return;
    deleteImportRecord(tag);
    state.importTag = state.tag;
    importStatus("Saved import removed.", "ok");
    renderImport();
  }

  function readImportFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      $("#importText").value = String(reader.result || "");
      previewImport();
    };
    reader.onerror = () => importStatus("This browser could not read that file. Paste the text instead.", "error");
    reader.readAsText(file);
  }

  /* ---------------------------------------------- one file, whole account
     The first panel takes the JSON file alone. It is saved here, the page is
     painted from it, and the API is asked afterwards only for the parts the
     file does not hold (name, clan, war record). If the API does not answer,
     the file's own figures stay on screen. */
  function villageStatus(text, kind) {
    const node = $("#villageStatus");
    if (!node) return;
    node.textContent = text || "";
    node.className = "hub-status" + (kind ? " is-" + kind : "");
  }

  function renderExportOnly() {
    if (!state.tag || !importRecord(state.tag)) return;
    state.player = null;
    state.clan = null;
    renderAll();
    $("#analysisResult").hidden = false;
    $("#analysisEmpty").hidden = true;
    try {
      const url = new URL(location.href);
      url.searchParams.set("tag", state.tag);
      history.replaceState(null, "", url);
    } catch (_) {}
  }

  function openExportText(text, source) {
    if (!IMPORTER) return false;
    const result = IMPORTER.parseExport(text);
    if (!result.ok) {
      villageStatus((source ? source + ": " : "") + result.error, "error");
      return false;
    }
    const record = IMPORTER.toSaved(result.doc);
    writeImportRecord(record);
    state.importDoc = null;
    state.importTag = record.tag;
    state.tag = record.tag;
    state.manual = manualFor(record.tag);
    const age = ageFor(record.tag);
    if (!age || !age.first) patchAge(record.tag, { first: new Date().toISOString() });
    renderImport();
    renderExportOnly();
    villageStatus(`Read ${record.tag} from your file. The Town Hall, the levels, the skins and the sceneries come from it.`, "ok");
    importStatus(`Saved the ${record.tag} export on this device.`, "ok");
    lookup(record.tag);
    return true;
  }

  function readVillageFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (file.size > IMPORTER.MAX_TEXT) {
      villageStatus("That file is too large to be a village export.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => openExportText(String(reader.result || ""), file.name);
    reader.onerror = () => villageStatus("This browser could not read that file. Paste the text in the import panel below.", "error");
    reader.readAsText(file);
    try { event.target.value = ""; } catch (_) {}
  }

  /* --------------------------------------------------------------- items */
  function apiItem(raw, kind, category) {
    const level = Number(raw.level);
    const max = Number(raw.maxLevel);
    return {
      id: "api-" + slug(category) + "-" + slug(raw.name),
      name: String(raw.name || "Item"),
      kind,
      category,
      level: Number.isFinite(level) ? level : null,
      max: Number.isFinite(max) && max > 0 ? max : null,
      qty: 1,
      art: artFor(raw.name, kind),
      source: "api",
    };
  }

  function apiCategories() {
    const p = state.player || {};
    const isHome = item => !item.village || item.village === "home";
    const heroes = (p.heroes || []).filter(isHome);
    /* Some API versions return pets inside the troop array and leave `pets`
       empty. Split them by the verified pet names instead of counting them as
       ground troops. */
    const petNames = new Set(((state.data && state.data.home && state.data.home.pets) || []).map(pet => pet.name));
    const allTroops = (p.troops || []).filter(isHome);
    const troops = allTroops.filter(t => !petNames.has(t.name));
    const pets = (p.pets && p.pets.length) ? p.pets.filter(isHome) : allTroops.filter(t => petNames.has(t.name));
    const ground = troops.filter(t => !isSiege(t.name) && !isAir(t.name));
    const air = troops.filter(t => !isSiege(t.name) && isAir(t.name));
    const siege = troops.filter(t => isSiege(t.name));
    const gear = (p.heroEquipment || []).filter(isHome);
    const spells = (p.spells || []).filter(isHome);
    return [
      { key: "ground", title: "Ground Troops", kind: "troops", weight: "troops", items: ground.map(t => apiItem(t, "troops", "Ground Troops")) },
      { key: "air", title: "Air Troops", kind: "troops", weight: "troops", items: air.map(t => apiItem(t, "troops", "Air Troops")) },
      { key: "siege", title: "Siege Machines", kind: "siege", weight: "siege", items: siege.map(t => apiItem(t, "siege", "Siege Machines")) },
      { key: "spells", title: "Spells", kind: "spells", weight: "spells", items: spells.map(s => apiItem(s, "spells", "Spells")) },
      { key: "heroes", title: "Heroes", kind: "heroes", weight: "heroes", items: heroes.map(h => apiItem(h, "heroes", "Heroes")) },
      { key: "pets", title: "Pets", kind: "pets", weight: "pets", items: pets.map(pet => apiItem(pet, "pets", "Pets")) },
      { key: "equipment", title: "Hero Equipment", kind: "equipment", weight: "equipment", items: gear.map(g => apiItem(g, "equipment", "Hero Equipment")) },
    ];
  }

  /* Builder Base items the API does send: troops and heroes. Buildings, walls,
     traps and the rest stay manual because the API has no levels for them. */
  function bbApiCategories() {
    const p = state.player || {};
    const isBb = item => item.village === "builderBase";
    const troops = (p.troops || []).filter(isBb);
    const heroes = (p.heroes || []).filter(isBb);
    return [
      { key: "bb-troops", title: "Builder Troops", kind: "troops", weight: "Troops", items: troops.map(t => apiItem(t, "troops", "Builder Troops")) },
      { key: "bb-heroes", title: "Builder Heroes", kind: "heroes", weight: "Heroes", items: heroes.map(h => apiItem(h, "heroes", "Builder Heroes")) },
    ];
  }

  function manualCategories(which) {
    const rows = state.manual[which] || [];
    const order = which === "home"
      ? ["Defenses", "Walls", "Traps", "Army", "Economy", "Facilities"]
      : ["Troops", "Heroes", "Buildings", "Defenses", "Traps", "Walls", "Other"];
    return order.map(cat => ({
      key: "manual-" + which + "-" + slug(cat),
      title: cat,
      kind: cat,
      weight: cat,
      manual: true,
      items: rows.filter(r => r.category === cat).map(r => ({
        id: r.id,
        name: r.name,
        kind: cat,
        category: cat,
        level: Number(r.level),
        max: Number(r.max),
        qty: Math.max(1, Number(r.qty) || 1),
        art: "",
        source: "manual",
      })),
    })).filter(cat => cat.items.length);
  }

  /* Structure rows from the saved game export, grouped the same way as the
     manual rows. Max levels come from the export-items map for the Town Hall
     (or Builder Hall) the export itself reports. */
  const IMPORT_GROUPS = {
    defense: "Defenses", wall: "Walls", trap: "Traps",
    army: "Army", research: "Army", resource: "Economy",
    "town-hall": "Facilities", "builder-hall": "Facilities", other: "Facilities",
  };

  function importedCategories(base) {
    if (!IMPORTER || !state.exportMap || !state.tag) return [];
    const record = importRecord(state.tag);
    if (!record) return [];
    const isBuilder = base === "builder";
    const p = state.player || {};
    const hall = IMPORTER.hallLevel(record.rows, base, isBuilder ? p.builderHallLevel : p.townHallLevel);
    const list = IMPORTER.structures(record.rows, state.exportMap, base);
    return ["Defenses", "Walls", "Traps", "Army", "Economy", "Facilities"].map(title => ({
      key: "import-" + base + "-" + slug(title),
      title,
      kind: title,
      weight: title,
      manual: true,
      imported: true,
      items: list.filter(row => IMPORT_GROUPS[row.category] === title).map(row => {
        const max = Number(row.maxByTh[hall]) || null;
        return {
          id: "imp-" + row.id + "-" + row.level,
          name: row.name,
          kind: title,
          category: title,
          /* A level above the map maximum counts as maxed, so a category can
             never show more current levels than its maximum. */
          level: max ? Math.min(row.level, max) : row.level,
          max,
          qty: row.count,
          art: "",
          source: "import",
        };
      }),
    })).filter(cat => cat.items.length);
  }

  /* The saved import plus the hall and structure progress for one village. The
     export holds both villages, so home and builder are counted apart, each at
     the Town Hall or Builder Hall the export itself reports. */
  function importSummary(base) {
    if (!IMPORTER || !state.tag) return null;
    const record = importRecord(state.tag);
    if (!record) return null;
    const p = state.player || {};
    const hall = IMPORTER.hallLevel(record.rows, base, base === "builder" ? p.builderHallLevel : p.townHallLevel);
    return { record, hall, prog: IMPORTER.progress(record.rows, state.exportMap, hall, base) };
  }

  /* The hall and the troop, spell, pet and gear levels the export itself
     reports. These fill the page when no API answer is on screen, so one JSON
     file shows the whole account. */
  function exportHallFor(base) {
    if (!IMPORTER || !state.tag) return null;
    const record = importRecord(state.tag);
    if (!record) return null;
    const p = state.player || {};
    return IMPORTER.hallLevel(record.rows, base, base === "builder" ? p.builderHallLevel : p.townHallLevel);
  }

  const EXPORT_WEIGHTS = {
    Troops: "Troops", Spells: "spells", Pets: "pets", "Siege machines": "siege",
    Heroes: "Heroes", "Hero equipment": "equipment",
  };

  function exportLabCats(base) {
    if (!IMPORTER || !state.exportMap || !state.tag) return [];
    /* With a live API answer these levels are already counted there, so they
       are not shown twice. */
    if (state.player) return [];
    const record = importRecord(state.tag);
    if (!record) return [];
    const lab = IMPORTER.upgrades(record.rows, state.exportMap, exportHallFor(base), base);
    return lab.groups.map(group => ({
      key: "export-" + base + "-" + slug(group.label),
      title: group.label,
      kind: group.label,
      weight: EXPORT_WEIGHTS[group.label] || group.label,
      manual: true,
      imported: true,
      items: group.rows.map(row => ({
        id: "exp-" + base + "-" + row.id,
        name: row.name || "Item " + row.id,
        kind: group.label,
        category: group.label,
        level: row.level,
        max: row.max,
        qty: row.copies,
        art: "",
        source: "import",
      })),
    })).filter(cat => cat.items.length);
  }

  const copyText = count => esc(count) + (Number(count) === 1 ? " copy" : " copies");

  /* Rows the map does not hold. They are listed by game id and counted
     nowhere; no name or max level is guessed. */
  function unmappedMarkup(list) {
    if (!list || !list.length) return "";
    const rows = list.map(row => {
      const levels = row.levels.join(", ");
      const village = row.village === "builder" ? "Builder Base" : row.village === "home" ? "Home Village" : "village not stated in this export, so it is listed on both tabs";
      return `<li>Item ${esc(row.id)} · ${esc(row.copies)} ${row.copies === 1 ? "copy" : "copies"} · level${row.levels.length > 1 ? "s" : ""} ${esc(levels)} — ${esc(village)}; not counted, because the map has no name or max level for this id.</li>`;
    }).join("");
    return `<details><summary style="cursor:pointer;color:#ffe9a8;font-weight:800;font-size:13.5px">Rows with no map entry (${list.length})</summary><ul class="analysis-note-list">${rows}</ul></details>`;
  }

  /* Sections the game writes that PekkaDex reads but does not count: troops,
     heroes, pets, gear and the rest. They are named, with their ids, so no part
     of the export disappears. Cosmetic lists are summarised in one line. */
  function otherMarkup(sections, record) {
    const cosmetic = (record && record.cosmetic) || {};
    const unknown = (record && record.unknownSections) || [];
    const cosmeticNames = {};
    (IMPORTER.COSMETIC_SECTIONS || []).forEach(([key, label]) => { cosmeticNames[key] = label; });
    const cosmeticParts = Object.keys(cosmetic)
      .filter(key => cosmetic[key] > 0)
      .map(key => esc(cosmetic[key]) + " " + esc(cosmeticNames[key] || key));
    if (!sections.length && !cosmeticParts.length && !unknown.length) return "";
    const lines = [];
    if (sections.length) lines.push("These lists hold troop, hero, pet and gear levels. The API reports those levels, so they are not counted again here.");
    sections.forEach(group => {
      const unnamed = group.ids.filter(item => !item.name).map(item => item.id);
      const named = group.ids.length - unnamed.length;
      const mapNote = !named ? "" : named === group.ids.length ? " The map names all " + named + " ids." : " The map names " + named + " of " + group.ids.length + " ids.";
      const unknownNote = unnamed.length
        ? " No map entry for id" + (unnamed.length === 1 ? " " : "s ") + esc(unnamed.join(", ")) + "; no name or max level is guessed."
        : "";
      lines.push(`<li>${esc(group.label)} · ${esc(group.rows)} row${group.rows === 1 ? "" : "s"} · ${copyText(group.copies)}.${mapNote}${unknownNote}</li>`);
    });
    if (cosmeticParts.length) lines.push(`<li>Also read, not counted: ${cosmeticParts.join(" · ")}.</li>`);
    unknown.forEach(section => {
      lines.push(`<li>The export has a list this page does not read: <b>${esc(section.key)}</b> (${esc(section.rows)} row${section.rows === 1 ? "" : "s"}). It is not counted.</li>`);
    });
    const title = sections.length
      ? `Read but not counted (${sections.length} section${sections.length === 1 ? "" : "s"})`
      : "Read but not counted";
    return `<details><summary style="cursor:pointer;color:#ffe9a8;font-weight:800;font-size:13.5px">${title}</summary><ul class="analysis-note-list">${lines.join("")}</ul></details>`;
  }

  /* ------------------------------------------------------------ cosmetics
     The export names the hero skins and sceneries the village owns by game id.
     Each id is joined to the verified cosmetics file, which carries the price
     only where a source states it. */
  function cosmeticGroups(record) {
    const C = window.PDXCosmetics;
    const items = (record && record.cosmeticItems) || {};
    const pick = (ids, kind, village) => (ids || []).map(id => {
      const known = C && C.ready() ? C.byId(id, kind) : null;
      return {
        id, kind, village,
        name: known ? known.name : "Item " + id,
        hero: (known && known.hero) || null,
        released: (known && known.released) || null,
        price: (known && known.price) || null,
        known: !!known,
      };
    });
    return {
      skins: pick(items.skins, "skin", "home").concat(pick(items.skins2, "skin", "builder")),
      sceneries: pick(items.sceneries, "scenery", "home").concat(pick(items.sceneries2, "scenery", "builder")),
    };
  }

  function cosmeticsMarkup(record) {
    const C = window.PDXCosmetics;
    const groups = cosmeticGroups(record);
    const all = groups.skins.concat(groups.sceneries);
    const counted = (record && record.cosmetic) || {};
    const countedTotal = Object.keys(counted).reduce((sum, key) => sum + (counted[key] || 0), 0);
    if (!all.length) {
      if (!countedTotal) return "";
      return `<h3>Cosmetics in this export</h3><p class="hub-note">This saved export was stored before PekkaDex read cosmetic ids, so it can only count ${esc(countedTotal)} cosmetic row${countedTotal === 1 ? "" : "s"}. Preview the export again to name each skin and scenery.</p>`;
    }
    const totals = C ? C.totals(all) : null;
    const row = item => {
      const meta = [item.hero ? heroName(item.hero) : item.kind === "scenery" ? "Scenery" : "Skin", item.released ? item.released : "", item.known ? (C ? C.priceText(item.price) : "") : "Not in the price file"].filter(Boolean).join(" · ");
      return `<li><b>${esc(item.name)}</b> — ${esc(meta)}${item.price && item.price.basis ? ` <span class="cosmetic-basis">${esc(item.price.basis)}</span>` : ""}</li>`;
    };
    const list = all.slice().sort((a, b) => String(a.name).localeCompare(String(b.name)));
    const valueLine = totals
      ? [
        totals.usd ? `${C.money(totals.usd)} in shop prices` : "",
        totals.gems ? `${num(totals.gems)} gems (≈ ${C.money(totals.usdFromGems)} at 1,200 gems for $9.99)` : "",
        totals.earned ? `${totals.earned} earned only` : "",
        totals.unknown ? `${totals.unknown} with no price on file` : "",
      ].filter(Boolean).join(" · ")
      : "";
    return `<h3>Cosmetics you own</h3>
      <p class="hub-note">${esc(groups.skins.length)} hero skin${groups.skins.length === 1 ? "" : "s"} and ${esc(groups.sceneries.length)} scener${groups.sceneries.length === 1 ? "y" : "ies"} come from the export ids. Game ids come from the export; names and shop prices come from clashdorm.com and are shown only where that source states them, not what you paid.${valueLine ? " " + esc(valueLine) + "." : ""}</p>
      <details${all.length <= 24 ? " open" : ""}><summary style="cursor:pointer;color:#ffe9a8;font-weight:800;font-size:13.5px">Every cosmetic in this export (${all.length})</summary><ul class="analysis-note-list cosmetic-list">${list.map(row).join("")}</ul></details>
      <div class="hub-row" style="margin-top:8px">
        <button class="pdx-btn pdx-btn--sm" type="button" data-cosmetics-add="${esc(record.tag)}">Add these to my Collection</button>
      </div>`;
  }

  /* The Collection stores catalog ids, so each game record is matched by its
     name and hero. A record with no catalog match is reported, not guessed. */
  async function addCosmeticsToCollection(tag, button) {
    const C = window.PDXCosmetics;
    if (!C || !C.ready()) { importStatus("The cosmetics file did not load, so nothing was added.", "error"); return; }
    const record = (state.importDoc && state.importDoc.tag === tag) ? state.importDoc : importRecord(tag);
    if (!record) { importStatus("Save the export first, then add its cosmetics.", "error"); return; }
    if (button) button.disabled = true;
    try {
      const [skinsRes, sceneryRes] = await Promise.all([
        fetch("./assets/data/skins.json?v=cdbdba9c", { cache: "no-cache" }),
        fetch("./assets/data/sceneries.json?v=1fd605dc", { cache: "no-cache" }),
      ]);
      const skinsDoc = skinsRes.ok ? await skinsRes.json() : { skins: [] };
      const sceneryDoc = sceneryRes.ok ? await sceneryRes.json() : { sceneries: [] };
      const skinIds = new Map();
      (skinsDoc.skins || []).forEach(item => skinIds.set(C.norm(item.name) + "|" + item.hero, item.id));
      const sceneryIds = new Map();
      (sceneryDoc.sceneries || []).forEach(item => sceneryIds.set(C.norm(item.name), item.id));
      const groups = cosmeticGroups(record);
      const store = window.PDXStore.collection();
      let addedSkins = 0, addedSceneries = 0, missed = 0;
      groups.skins.forEach(item => {
        if (!item.known) { missed += 1; return; }
        const id = skinIds.get(C.norm(item.name) + "|" + item.hero);
        if (!id) { missed += 1; return; }
        if (!store.skins.includes(id)) addedSkins += 1;
        store.skins.push(id);
      });
      groups.sceneries.forEach(item => {
        if (!item.known) { missed += 1; return; }
        const id = sceneryIds.get(C.norm(item.name));
        if (!id) { missed += 1; return; }
        if (!store.sceneries.includes(id)) addedSceneries += 1;
        store.sceneries.push(id);
      });
      window.PDXStore.saveCollection(store);
      document.dispatchEvent(new CustomEvent("pdx:collection-change"));
      importStatus(`Added ${addedSkins} skin${addedSkins === 1 ? "" : "s"} and ${addedSceneries} scener${addedSceneries === 1 ? "y" : "ies"} to your Collection.${missed ? ` ${missed} item${missed === 1 ? " has" : "s have"} no catalog entry by that name and ${missed === 1 ? "was" : "were"} not added.` : ""}`, missed ? "ok" : "ok");
    } catch (error) {
      importStatus("The Collection could not be updated: " + (error.message || "unknown error"), "error");
    } finally {
      if (button) button.disabled = false;
    }
  }

  const stats = cat => P.stats(cat && cat.items);
  const totals = cats => P.totals(cats);

  function tierFor(percent) {
    return P.tierFor(percent, (state.data && state.data.tiers) || []);
  }

  /* -------------------------------------------------------------- render */
  function renderSummary() {
    const p = state.player || {};
    const live = !!state.player;
    const cats = apiCategories();
    const homeManual = manualCategories("home");
    const imported = importedCategories("home");
    const fromExport = exportLabCats("home");
    const api = totals(cats);
    const combined = totals(cats.concat(homeManual, imported, fromExport));
    const shown = (homeManual.length || imported.length || fromExport.length) ? combined : api;
    const parts = [];
    if (live) parts.push("API");
    if (homeManual.length) parts.push("your rows");
    if (imported.length || fromExport.length) parts.push("game export");
    const tier = tierFor(shown.pct);
    const league = p.leagueTier && p.leagueTier.iconUrls && p.leagueTier.iconUrls.medium;
    const record = state.tag ? importRecord(state.tag) : null;
    const hall = record ? exportHallFor("home") : null;
    const title = live ? (p.name || "Chief") : "Export " + (state.tag || "");
    const meta = live
      ? `${esc(p.tag || "")} · Town Hall ${esc(num(p.townHallLevel))} · Level ${esc(num(p.expLevel))}${p.clan && p.clan.name ? " · " + esc(p.clan.name) : ""}`
      : `Town Hall ${esc(hall == null ? "not stated" : hall)} from your JSON file · exported ${esc(dateText(record && record.exportedAt))}`;

    $("#villageHead").innerHTML = `
      <div class="analysis-avatar" aria-hidden="true">${league ? `<img src="${esc(league)}" alt="" width="76" height="76" loading="eager" decoding="async">` : esc(initial(title))}</div>
      <div class="analysis-summary__main">
        <h2>${esc(title)}</h2>
        <p class="hub-meta">${meta}</p>
        <div class="hub-row" style="margin-top:6px">
          ${live ? badge("api", "Official API") : badge("manual", "Your JSON file")}
          <span class="hub-badge">${live ? "Updated " + esc(when()) : "Read in this browser"}</span>
          <span class="hub-badge">${esc(tier.label)}</span>
        </div>
      </div>
      <div class="analysis-summary__score">
        <b>${shown.pct}%</b>
        <span>${parts.length > 1 ? parts.join(" + ") : "Overall progress"}</span>
      </div>
      <div class="hub-row">
        <button class="pdx-btn pdx-btn--sm" type="button" id="refreshAnalysis">↻ Refresh</button>
      </div>`;
    $("#refreshAnalysis").addEventListener("click", () => lookup(state.tag, true));
  }

  function filteredItems(items) {
    const q = state.search.trim().toLowerCase();
    let list = items.filter(item => {
      if (q && !item.name.toLowerCase().includes(q)) return false;
      if (state.filter === "maxed" && !(item.level != null && item.max != null && item.level >= item.max)) return false;
      if (state.filter === "unmaxed" && item.level != null && item.max != null && item.level >= item.max) return false;
      return true;
    });
    if (state.sort === "remaining") {
      list = list.slice().sort((a, b) => ((b.max || 0) - (b.level || 0)) - ((a.max || 0) - (a.level || 0)));
    } else if (state.sort === "level") {
      list = list.slice().sort((a, b) => (b.level || 0) - (a.level || 0));
    } else if (state.sort === "name") {
      list = list.slice().sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }

  function itemTile(item) {
    const maxed = item.level != null && item.max != null && item.level >= item.max;
    const levelText = item.level == null ? "?" : item.max == null ? String(item.level) : `${item.level}/${item.max}`;
    return `<button class="item-tile${maxed ? " is-maxed" : ""}" type="button" data-item="${esc(item.id)}" data-source="${esc(item.source)}" aria-label="${esc(item.name)} level ${esc(levelText)}${maxed ? ", maxed" : ""}">
      <span class="item-art">${itemArt(item)}<span class="item-lv">${esc(levelText)}</span></span>
      <span class="item-name">${esc(item.name)}</span>
      ${item.qty > 1 ? `<span class="item-qty">×${esc(item.qty)}</span>` : ""}
    </button>`;
  }

  function catCard(cat, ignoreFilters) {
    const s = stats(cat);
    const items = ignoreFilters ? cat.items : filteredItems(cat.items);
    if (!items.length && !ignoreFilters && (state.search || state.filter !== "all")) return "";
    const open = state.expanded.has(cat.key);
    /* A category with no max level on file is listed, not scored, so it never
       shows a false 0%. */
    const listed = cat.items.reduce((sum, item) => sum + (item.level == null ? 0 : Number(item.level)), 0);
    const meta = s.max
      ? `${num(s.levels)} / ${num(s.max)} levels · ${num(s.remaining)} left · ${cat.items.length} item${cat.items.length === 1 ? "" : "s"}`
      : `${num(listed)} level${listed === 1 ? "" : "s"} listed · no max level on file · ${cat.items.length} item${cat.items.length === 1 ? "" : "s"}`;
    return `<article class="cat-card" data-cat="${esc(cat.key)}">
      <button class="cat-head" type="button" data-toggle-cat="${esc(cat.key)}" aria-expanded="${open}" aria-controls="body-${esc(cat.key)}">
        <span class="cat-title">${esc(cat.title)}</span>
        <span class="cat-pct">${s.max ? s.pct + "%" : "—"}</span>
        <span class="cat-meta">${meta}</span>
        <span class="hub-bar" role="progressbar" aria-valuenow="${s.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(cat.title)} completion"><i style="width:${s.pct}%"></i></span>
      </button>
      <div class="cat-body" id="body-${esc(cat.key)}"${open ? "" : " hidden"}>
        ${items.length ? `<div class="item-grid">${items.map(itemTile).join("")}</div>` : `<div class="hub-empty" style="padding:14px"><p>No items in this API response.</p></div>`}
      </div>
    </article>`;
  }

  function renderHome() {
    const live = !!state.player;
    /* The panel says where its numbers come from, so it cannot read as API
       data when the file supplied them. */
    const metaNode = $("#homeProgMeta");
    if (metaNode) metaNode.textContent = live
      ? "Each card counts the levels the API reports against the max for this Town Hall."
      : "Each card counts the levels in your JSON file against the max for the Town Hall it reports.";
    const badgeNode = $("#homeProgBadge");
    if (badgeNode) {
      badgeNode.textContent = live ? "Official API" : "Game export";
      badgeNode.className = "hub-badge " + (live ? "hub-badge--api" : "hub-badge--manual");
    }
    const apiCats = apiCategories();
    /* With no API answer an empty API card would only take space, so the cards
       come from the file alone. */
    const cats = (state.player ? apiCats : apiCats.filter(cat => cat.items.length)).concat(exportLabCats("home"));
    const html = cats.map(catCard).join("");
    $("#homeCats").innerHTML = html || `<div class="hub-empty"><b>No items to show</b><p>Clear the search or choose another filter.</p></div>`;
    const shown = cats.reduce((sum, cat) => sum + filteredItems(cat.items).length, 0);
    $("#itemCount").textContent = `${shown} item${shown === 1 ? "" : "s"} shown across ${cats.length} categories.` +
      (state.player ? "" : " These levels come from your JSON file, not from the live API.");

    const manualCats = manualCategories("home");
    $("#homeManualCats").innerHTML = manualCats.length
      ? manualCats.map(catCard).join("")
      : `<div class="hub-empty" style="margin-top:10px"><b>No manual rows yet</b><p>Add a building, wall or trap above. The API cannot supply these levels.</p></div>`;

    /* Imported structures are shown in their own panel, with their own
       percentage, because they are game data rather than API data. */
    const imported = importedCategories("home");
    const panel = $("#importProgPanel");
    if (panel) {
      const imp = importSummary("home");
      panel.hidden = !imp;
      if (imp) {
        const { record, hall, prog } = imp;
        $("#importProgNote").innerHTML = `Saved ${esc(dateText(record.importedAt))} from the export dated ${esc(dateText(record.exportedAt))}. Calculated at Town Hall ${esc(hall == null ? "?" : hall)}: <b>${prog.max ? prog.pct + "%" : "no max levels on file"}</b> of the structure levels (${num(prog.current)} / ${num(prog.max)}). ${prog.unmapped.length ? esc(prog.unmapped.length) + (prog.unmapped.length === 1 ? " item has" : " items have") + " no map entry (" + copyText(prog.unknown) + ") and are not counted. " : ""}${prog.noMax ? esc(prog.noMax) + (prog.noMax === 1 ? " item has" : " items have") + " no max level for this hall and are not counted." : ""}Only building, trap and wall rows are counted.`;
        $("#importCats").innerHTML = imported.map(catCard).join("");
        const unknownBox = $("#importUnmapped");
        if (unknownBox) unknownBox.innerHTML = unmappedMarkup(prog.unmapped);
        const otherBox = $("#importOther");
        if (otherBox) otherBox.innerHTML = otherMarkup(prog.others, record);
      }
    }
  }

  function renderBuilder() {
    const p = state.player || {};
    const api = bbApiCategories().concat(exportLabCats("builder"));
    const cats = manualCategories("bb");
    const imported = importedCategories("builder");
    const imp = imported.length ? importSummary("builder") : null;
    /* Builder Base only: Builder Base troop and hero levels from the API, your
       own Builder Base rows, and the Builder Base buildings from the export.
       Home Village rows never enter this total. */
    const total = totals(api.concat(cats, imported));
    const parts = [];
    if (state.player) parts.push("API");
    else parts.push("game export");
    if (cats.length) parts.push("your rows");
    if (imported.length && state.player) parts.push("game export");
    /* Without an API answer the export still states the Builder Hall. */
    const builderHall = p.builderHallLevel == null ? exportHallFor("builder") : p.builderHallLevel;
    $("#bbKpis").innerHTML = [
      kpi("BH " + (builderHall == null ? "—" : num(builderHall)), "Builder Hall", true),
      kpi(num(p.builderBaseTrophies), "Builder trophies"),
      kpi(num(p.bestBuilderBaseTrophies), "Best builder trophies"),
      kpi(p.versusBattleWins == null ? "—" : num(p.versusBattleWins), "Versus wins"),
      kpi((p.builderBaseLeague && p.builderBaseLeague.name) || "—", "Builder league"),
      kpi(total.max ? total.pct + "%" : "—", "Builder Base progress", true),
      kpi(num(total.levels) + " / " + num(total.max), "Levels counted"),
      kpi(num(total.remaining), "Levels left"),
    ].join("");
    const progressNote = $("#bbProgressNote");
    if (progressNote) {
      const hallNote = imp && imp.hall != null && p.builderHallLevel != null && imp.hall !== p.builderHallLevel
        ? " The export reports Builder Hall " + imp.hall + "; the API reports " + p.builderHallLevel + "."
        : "";
      progressNote.textContent = "This number adds " + parts.join(" + ") + " for the Builder Base only. Builder Base and Home Village levels are never mixed." + hallNote;
    }
    const panel = $("#bbImportPanel");
    if (panel) {
      panel.hidden = !imp;
      if (imp) {
        const { record, hall, prog } = imp;
        $("#bbImportNote").innerHTML = `Saved ${esc(dateText(record.importedAt))} from the export dated ${esc(dateText(record.exportedAt))}. Calculated at Builder Hall ${esc(hall == null ? "?" : num(hall))}: <b>${prog.max ? prog.pct + "%" : "no max levels on file"}</b> of the Builder Base structure levels (${num(prog.current)} / ${num(prog.max)}). Only building, trap and wall rows are counted. ${prog.unmapped.length ? esc(prog.unmapped.length) + (prog.unmapped.length === 1 ? " Builder Base item has" : " Builder Base items have") + " no map entry (" + copyText(prog.unknown) + ") and are not counted. " : ""}${prog.noMax ? esc(prog.noMax) + (prog.noMax === 1 ? " item has" : " items have") + " no max level for this hall and are not counted. " : ""}Builder Base rows stay apart from the Home Village rows in the same export.`;
        $("#bbImportCats").innerHTML = imported.map(catCard).join("");
        const unknownBox = $("#bbImportUnmapped");
        if (unknownBox) unknownBox.innerHTML = unmappedMarkup(prog.unmapped);
        const otherBox = $("#bbImportOther");
        if (otherBox) otherBox.innerHTML = otherMarkup(prog.others, record);
      }
    }
    const apiCats = api.filter(cat => cat.items.length);
    $("#bbApiCats").innerHTML = apiCats.length
      ? apiCats.map(cat => catCard(cat, true)).join("")
      : `<div class="hub-empty" style="margin-top:10px"><p>The API did not send Builder Base troop or hero levels for this player.</p></div>`;
    $("#bbManualCats").innerHTML = cats.length
      ? cats.map(cat => catCard(cat, true)).join("")
      : `<div class="hub-empty" style="margin-top:10px"><b>No Builder Base rows of your own yet</b><p>Add a Builder Base item above if you want to track it by hand. ${imported.length ? "The Builder Base export above already counts its own rows." : "The API does not send building, trap or wall levels, so PekkaDex does not guess them; the game export can supply them."}</p></div>`;
  }

  function renderProgress() {
    const apiCats = apiCategories();
    const manualCats = manualCategories("home");
    const importCats = importedCategories("home");
    const exportCats = exportLabCats("home");
    const api = totals(apiCats);
    const manual = totals(manualCats);
    const imported = totals(importCats.concat(exportCats));
    const all = totals(apiCats.concat(manualCats, importCats, exportCats));
    const tier = tierFor(all.pct);

    $("#overallKpis").innerHTML = [
      kpi(all.pct + "%", "Overall progress", true),
      kpi(tier.label, "Progress tier"),
      kpi(num(all.levels) + " / " + num(all.max), "Levels"),
      kpi(num(all.remaining), "Levels left"),
      kpi(state.player ? api.pct + "%" : "—", "API items only"),
      kpi(manual.max ? manual.pct + "%" : "—", "Your manual rows"),
      kpi(imported.max ? imported.pct + "%" : "—", "Game export rows"),
      kpi(num(apiCats.reduce((n, c) => n + c.items.length, 0)), "API items counted"),
      kpi(num(manualCats.reduce((n, c) => n + c.items.length, 0)), "Manual rows"),
      kpi(num(importCats.concat(exportCats).reduce((n, c) => n + c.items.length, 0)), "Imported items"),
    ].join("");

    const bars = (state.player ? apiCats : apiCats.filter(cat => cat.items.length)).concat(manualCats, importCats, exportCats).map(cat => {
      const s = stats(cat);
      return `<div class="hub-progress-row">
        <div class="hub-progress-row__top"><b>${esc(cat.title)}${cat.imported ? " (game export)" : cat.manual ? " (your rows)" : ""}</b><span>${s.pct}% · ${num(s.levels)}/${num(s.max)} · ${num(s.remaining)} left</span></div>
        <div class="hub-bar" role="progressbar" aria-valuenow="${s.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(cat.title)} completion"><i style="width:${s.pct}%"></i></div>
      </div>`;
    }).join("");
    $("#progressBars").innerHTML = bars || `<div class="hub-empty"><p>No progress to count yet.</p></div>`;

    const tiers = (state.data && state.data.tiers) || [];
    $("#formulaNote").innerHTML = `
      <p><b>Category:</b> completion % = current total levels ÷ maximum possible levels × 100. Remaining = maximum − current. Quantity multiplies both sides, so 100 walls at level 5 of 10 count as 500 of 1,000.</p>
      <p><b>Overall:</b> the same sum across every category. API items and your manual rows are added only when both exist; the two are also shown apart above.</p>
      <p><b>Tier:</b> ${tiers.map(t => `${esc(t.min)}%+ ${esc(t.label)}`).join(" · ")}.</p>
      <p>Max levels come from the API for this Town Hall. Locked items are not in the API response, so they are not counted as unfinished.</p>
      <p>Building, wall and trap levels from your saved game export use the Town Hall the export reports. Their max levels come from a separate MIT-licensed dataset, so those rows are labelled as game data and stay apart from the API rows.</p>`;

    renderPriorities();
  }

  function priorityCandidates() {
    const cats = apiCategories().concat(manualCategories("home"), importedCategories("home"));
    return P.priorities(cats, { weights: WEIGHTS, reasons: REASONS });
  }

  function priorityGroup(cat) {
    if (cat.imported) {
      if (cat.title === "Defenses") return "defenses";
      if (cat.title === "Walls") return "walls";
      if (cat.title === "Economy") return "economy";
      return "buildings";
    }
    if (cat.manual) {
      if (cat.title === "Defenses") return "defenses";
      if (cat.title === "Walls") return "walls";
      if (cat.title === "Economy") return "economy";
      return "buildings";
    }
    if (cat.key === "heroes") return "heroes";
    if (cat.key === "equipment") return "equipment";
    if (cat.key === "ground" || cat.key === "air" || cat.key === "siege") return "troops";
    return "other";
  }

  function renderPriorities() {
    const filters = [
      ["all", "Highest priority"], ["heroes", "Heroes"], ["troops", "Troops"],
      ["equipment", "Equipment"], ["buildings", "Buildings"], ["defenses", "Defenses"],
      ["economy", "Economy"], ["walls", "Walls"],
    ];
    $("#priorityFilters").innerHTML = filters.map(([key, label]) =>
      `<button class="hub-chip" type="button" data-priority="${key}" aria-pressed="${state.priorityFilter === key}">${esc(label)}</button>`).join("");

    const list = priorityCandidates()
      .filter(row => state.priorityFilter === "all" || priorityGroup(row.cat) === state.priorityFilter)
      .slice(0, 12);

    $("#priorityList").innerHTML = list.length ? list.map(row => {
      const item = row.item;
      return `<div class="priority-row">
        <span class="priority-row__art">${item.art ? `<img src="${esc(item.art)}" alt="" width="46" height="46" loading="lazy" decoding="async" class="pdx-img">` : esc(initial(item.name))}</span>
        <span>
          <b>${esc(item.name)} · Lv ${esc(item.level)} → ${esc(item.level + 1)}</b>
          <small>${esc(row.cat.title)} · max ${esc(item.max)} · ${esc(row.gap)} level${row.gap === 1 ? "" : "s"} left. ${esc(row.reason)}</small>
        </span>
        <span class="priority-row__tag">${esc(row.priority)}</span>
      </div>`;
    }).join("") : `<div class="hub-empty"><b>Nothing to rank</b><p>Every item in this filter is at max, or no manual rows exist for it.</p></div>`;
  }

  function renderWar() {
    const p = state.player;
    const c = state.clan;
    if (!p) {
      /* The export holds no war record, so nothing is guessed here. */
      $("#warPlayer").innerHTML = kpi("—", "No war data in your file");
      $("#warClan").innerHTML = `<div class="hub-empty"><b>The export has no war record</b><p>Your JSON file holds levels, timers and cosmetics. War stars, attack wins and the clan war log come from the official API only. Open a player tag to read them.</p></div>`;
      $("#warChart").innerHTML = "";
      $("#warLeague").innerHTML = "";
      return;
    }
    $("#warPlayer").innerHTML = [
      kpi(num(p.warStars), "War stars", true),
      kpi(num(p.attackWins), "Attack wins"),
      kpi(num(p.defenseWins), "Defence wins"),
      kpi(p.role || "—", "Clan role"),
    ].join("");

    if (!c) {
      $("#warClan").innerHTML = `<div class="hub-empty"><b>No clan loaded</b><p>This player is not in a clan, or the clan lookup did not answer.</p></div>`;
      $("#warChart").innerHTML = "";
      $("#warLeague").innerHTML = "";
      return;
    }

    const hasTotals = [c.warWins, c.warLosses, c.warTies].every(v => typeof v === "number");
    const wins = hasTotals ? c.warWins : 0;
    const losses = hasTotals ? c.warLosses : 0;
    const ties = hasTotals ? c.warTies : 0;
    const total = wins + losses + ties;
    $("#warClan").innerHTML = `<div class="hub-grid hub-grid--4">
      ${kpi(hasTotals ? num(wins) : "—", "War wins", true)}
      ${kpi(hasTotals ? num(losses) : "—", "War losses")}
      ${kpi(hasTotals ? num(ties) : "—", "War ties")}
      ${kpi(c.warWinStreak == null ? "—" : num(c.warWinStreak), "Current win streak")}
    </div>
    <p class="hub-note">${esc(c.name || "Clan")} · ${esc(c.tag || "")} · Level ${esc(num(c.clanLevel))} · ${esc(num(c.members))} members. ${hasTotals ? `These totals add up to ${num(total)} recorded wars, as the API reports them. A private or young war log can make the losses look low.` : "The API did not include war totals. The clan may keep its war log private."}</p>`;

    $("#warChart").innerHTML = total ? `
      <div class="war-bar" role="img" aria-label="${esc(wins)} wins, ${esc(losses)} losses, ${esc(ties)} ties">
        <span class="win" style="width:${(wins / total * 100).toFixed(1)}%"></span>
        <span class="loss" style="width:${(losses / total * 100).toFixed(1)}%"></span>
        <span class="tie" style="width:${(ties / total * 100).toFixed(1)}%"></span>
      </div>
      <div class="war-legend">
        <span><i style="background:#62b52c"></i>Wins ${num(wins)} (${Math.round(wins / total * 100)}%)</span>
        <span><i style="background:#dc3d2e"></i>Losses ${num(losses)} (${Math.round(losses / total * 100)}%)</span>
        <span><i style="background:#b79b4a"></i>Ties ${num(ties)} (${Math.round(ties / total * 100)}%)</span>
      </div>` : `<div class="hub-empty"><p>No war totals in this API response.</p></div>`;

    $("#warLeague").innerHTML = `<div class="hub-grid hub-grid--4">
      ${kpi((c.warLeague && c.warLeague.name) || "—", "War league", true)}
      ${kpi((c.capitalLeague && c.capitalLeague.name) || "—", "Capital league")}
      ${kpi(c.clanCapital ? "Level " + num(c.clanCapital.capitalHallLevel) : "—", "Clan capital")}
      ${kpi((c.location && c.location.name) || "—", "Location")}
    </div>`;
  }

  /* ------------------------------------------------------------- account
     The Account tab combines the cosmetics in the saved game export with the
     Gold Pass count the owner enters. Prices come only from the cosmetics
     file; a figure with no source is left out, never guessed. */
  function ageStore() {
    const raw = readJSON(window.PDXStore.KEYS.age, null);
    return raw && typeof raw === "object" && raw.records && typeof raw.records === "object" ? raw : { v: 1, records: {} };
  }
  function ageFor(tag) { return ageStore().records[tag] || null; }
  function patchAge(tag, patch) {
    const all = ageStore();
    all.records[tag] = Object.assign({}, all.records[tag], patch);
    writeJSON(window.PDXStore.KEYS.age, { v: 1, records: all.records });
    return all.records[tag];
  }
  function ageText(fromText) {
    if (!fromText) return "";
    const monthOnly = fromText.length === 7;
    const from = new Date(monthOnly ? fromText + "-01T00:00:00Z" : fromText);
    if (Number.isNaN(from.getTime())) return "";
    const now = new Date();
    if (from.getTime() > now.getTime()) return "";
    let years = now.getUTCFullYear() - from.getUTCFullYear();
    let months = now.getUTCMonth() - from.getUTCMonth();
    let days = now.getUTCDate() - from.getUTCDate();
    if (days < 0) {
      months -= 1;
      days += new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0)).getUTCDate();
    }
    if (months < 0) { years -= 1; months += 12; }
    const parts = [];
    if (years) parts.push(years + (years === 1 ? " year" : " years"));
    if (months) parts.push(months + (months === 1 ? " month" : " months"));
    if (!monthOnly && days) parts.push(days + (days === 1 ? " day" : " days"));
    return parts.length ? parts.join(" ") : "less than a month";
  }
  function ageDate(value) {
    if (!value) return "Not recorded";
    const date = new Date(value.length === 7 ? value + "-01T00:00:00Z" : value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: value.length === 7 ? undefined : "numeric", timeZone: "UTC" });
  }

  function paintAccount() {
    const C = window.PDXCosmetics;
    const kpis = $("#accountKpis");
    const note = $("#accountValueNote");
    const list = $("#accountCosmetics");
    const passInput = $("#accountPasses");
    if (!kpis || !note || !list) return;

    const collection = window.PDXStore.collection();
    const passes = collection.goldPasses || 0;
    if (passInput) passInput.value = String(passes);
    const record = (state.tag && importRecord(state.tag)) || latestImport();
    const groups = record ? cosmeticGroups(record) : { skins: [], sceneries: [] };
    const all = groups.skins.concat(groups.sceneries);
    const totals = C && C.ready() ? C.totals(all) : null;
    const passValue = C ? passes * C.GOLD_PASS_USD : 0;

    if (!totals) {
      kpis.innerHTML = kpi("—", "Prices did not load");
      note.textContent = "The cosmetics price file did not load, so this tab shows counts only.";
    } else {
      kpis.innerHTML = [
        kpi(C.money(totals.usdTotal + passValue), "Shop value on record", true),
        kpi(num(groups.skins.length), "Hero skins in the file"),
        kpi(num(groups.sceneries.length), "Sceneries in the file"),
        kpi(num(totals.earned + totals.unknown), "Items with no cash price"),
      ].join("");
      const passNote = passes
        ? ` ${num(passes)} Gold Pass${passes === 1 ? "" : "es"} at ${C.money(C.GOLD_PASS_USD)} each.`
        : " The export has no Gold Pass history, so add that count by hand.";
      note.textContent = `US shop prices before tax, from the cosmetics file, plus Gold Passes. Gems are changed at 1,200 for $9.99.${passNote} This is not a sale price: PekkaDex has no verified price list for whole accounts and does not guess one.`;
    }

    const rows = all.slice().sort((a, b) => String(a.name).localeCompare(String(b.name)));
    list.innerHTML = rows.length
      ? rows.map(item => `<li><b>${esc(item.name)}</b> — ${esc([item.hero ? heroName(item.hero) : item.kind === "scenery" ? "Scenery" : "Skin", C ? C.priceText(item.price) : ""].filter(Boolean).join(" · "))}${item.price && item.price.basis ? ` <span class="cosmetic-basis">${esc(item.price.basis)}</span>` : ""}</li>`).join("")
      : `<li>No saved file has skin or scenery ids yet. Open your village JSON, then come back to this tab.</li>`;

    /* Everything the file says about upgrades, in one place, so one import
       shows the whole account. */
    const upKpis = $("#accountUpgradeKpis");
    const upNote = $("#accountUpgradeNote");
    if (upKpis) {
      if (!record || !IMPORTER || !state.exportMap) {
        upKpis.innerHTML = kpi("—", "Open your JSON file");
        if (upNote) upNote.textContent = "Open your village JSON file first. PekkaDex then reads the Town Hall and the levels in it.";
      } else {
        const hall = IMPORTER.hallLevel(record.rows, "home", null);
        const hallBb = IMPORTER.hallLevel(record.rows, "builder", null);
        const home = IMPORTER.progress(record.rows, state.exportMap, hall, "home");
        const bb = IMPORTER.progress(record.rows, state.exportMap, hallBb, "builder");
        const lab = IMPORTER.upgrades(record.rows, state.exportMap, hall, "home");
        const timers = record.rows.filter(row => row.timer !== null).length;
        upKpis.innerHTML = [
          kpi(hall == null ? "—" : "TH " + num(hall), "Town Hall in your file", true),
          kpi(home.max ? home.pct + "%" : "—", "Buildings, walls and traps"),
          kpi(hallBb == null ? "—" : "BH " + num(hallBb), "Builder Hall in your file"),
          kpi(bb.max ? bb.pct + "%" : "—", "Builder Base structures"),
          kpi(lab.max ? lab.pct + "%" : "—", "Troops, spells, pets and siege"),
          kpi(num(timers), "Upgrades running in your file"),
          kpi(num(home.current) + " / " + num(home.max), "Home levels counted"),
          kpi(num(home.unknown), "Rows with no map entry"),
        ].join("");
        if (upNote) {
          upNote.textContent = `Read from the file dated ${dateText(record.exportedAt)}. The percentage counts current levels ÷ the maximum for that hall, then × 100, so walls and every copy count. ` +
            `${home.noMax ? num(home.noMax) + " home rows have no max level on file and are not counted. " : ""}` +
            `${lab.noMax ? num(lab.noMax) + " troop, pet or gear rows have no max level on file; their level is listed, not counted. " : ""}` +
            `Heroes and hero equipment have no max level in the map, so their levels are listed and not counted. Open a player tag for the live API levels.`;
        }
      }
    }

    const ageKpis = $("#accountAgeKpis");
    const ageNote = $("#accountAgeNote");
    const tag = state.tag || (record && record.tag) || "";
    const age = ageFor(tag);
    const first = (age && age.first) || "";
    const manual = (age && age.manual) || "";
    const exported = record && record.exportedAt;
    if (ageKpis) {
      ageKpis.innerHTML = [
        kpi(exported ? dateText(exported) : "No file yet", "Your file is dated", true),
        kpi(first ? ageDate(first) : "Not recorded", "First opened on PekkaDex"),
        kpi("Not in the file", "Account age"),
        kpi(manual ? ageText(manual) : "No join date", manual ? "Your saved start month" : "Confidence"),
      ].join("");
    }
    if (ageNote) {
      ageNote.textContent = "The export has no account creation date. It holds your tag, a timestamp, every level and timer, and your skins and sceneries. Supercell does not put a join date in the file, and PekkaDex will not guess one. " +
        (exported ? `The file proves the account existed on ${dateText(exported)}. ` : "") +
        (first ? `PekkaDex first opened this tag on ${ageDate(first)}; that is not the account age either. ` : "") +
        (manual ? `The start month you saved on the Account Age page (${ageDate(manual)}) is shown, and it is your own figure.` : "If you want the exact age, add your real start month on the Account Age page; it is the only date anyone can know for sure.");
    }
  }

  function renderAll() {
    renderSummary();
    renderHome();
    renderBuilder();
    renderProgress();
    renderWar();
    paintAccount();
  }

  /* -------------------------------------------------------------- detail */
  function findItem(id) {
    const cats = apiCategories().concat(bbApiCategories(), manualCategories("home"), manualCategories("bb"), importedCategories("home"), importedCategories("builder"), exportLabCats("home"), exportLabCats("builder"));
    for (const cat of cats) {
      const item = cat.items.find(x => x.id === id);
      if (item) return { item, cat };
    }
    return null;
  }

  function openDetail(id) {
    const found = findItem(id);
    if (!found) return;
    state.detail = found;
    const { item, cat } = found;
    const remaining = item.level != null && item.max != null ? Math.max(0, item.max - item.level) : null;
    const manual = item.source === "manual";
    const imported = item.source === "import";
    $("#itemViewTitle").textContent = item.name;
    $("#itemViewArt").innerHTML = item.art
      ? `<img src="${esc(item.art)}" alt="${esc(item.name)}" width="320" height="320" decoding="async">`
      : `<div class="hub-empty" style="border:0;background:transparent"><b>${esc(item.name)}</b><p>No icon is on file for this item.</p></div>`;
    $("#itemViewBody").innerHTML = `
      <div class="hub-row">${badge(manual || imported ? "manual" : "api", imported ? "Game export" : manual ? "Your notes" : "Official API")}${badge("", cat.title)}</div>
      <dl class="hub-facts">
        <div><dt>Current level</dt><dd>${esc(item.level == null ? "Not in API response" : item.level)}</dd></div>
        <div><dt>Maximum level</dt><dd>${esc(item.max == null ? "Not in API response" : item.max)}</dd></div>
        <div><dt>Remaining</dt><dd>${esc(remaining == null ? "Unknown" : remaining + (remaining === 1 ? " level" : " levels"))}</dd></div>
        ${item.qty > 1 ? `<div><dt>Quantity</dt><dd>${esc(item.qty)}</dd></div>` : ""}
      </dl>
      ${manual ? `<form class="manual-form" id="detailForm">
        <label class="pdx-field"><span>Level</span><input class="pdx-input" id="detailLevel" type="number" min="0" max="99" value="${esc(item.level)}"></label>
        <label class="pdx-field"><span>Max level</span><input class="pdx-input" id="detailMax" type="number" min="1" max="99" value="${esc(item.max)}"></label>
        <label class="pdx-field"><span>Quantity</span><input class="pdx-input" id="detailQty" type="number" min="1" max="999" value="${esc(item.qty)}"></label>
        <button class="pdx-btn" type="submit">Save</button>
      </form>
      <button class="pdx-btn pdx-btn--danger pdx-btn--sm" type="button" id="detailDelete">Delete this row</button>` : imported ? `<p class="hub-note">This level came from your saved game export. It cannot be edited here; save a new export to change it.</p>` : `<p class="hub-note">This level came from the API. It cannot be edited here; refresh the village to read it again.</p>`}`;
    $("#itemView").hidden = false;
    $("#itemViewClose").focus();

    if (manual) {
      $("#detailForm").addEventListener("submit", event => {
        event.preventDefault();
        const level = Number($("#detailLevel").value);
        const max = Number($("#detailMax").value);
        const qty = Math.max(1, Number($("#detailQty").value) || 1);
        if (!Number.isFinite(level) || !Number.isFinite(max) || max <= 0 || level < 0 || level > max) {
          $("#detailLevel").focus();
          return;
        }
        const which = cat.key.indexOf("manual-bb-") === 0 ? "bb" : "home";
        const row = state.manual[which].find(r => r.id === item.id);
        if (row) { row.level = level; row.max = max; row.qty = qty; }
        saveManual();
        closeDetail();
        renderAll();
      });
      $("#detailDelete").addEventListener("click", () => {
        const which = cat.key.indexOf("manual-bb-") === 0 ? "bb" : "home";
        state.manual[which] = state.manual[which].filter(r => r.id !== item.id);
        saveManual();
        closeDetail();
        renderAll();
      });
    }
  }

  function closeDetail() {
    state.detail = null;
    $("#itemView").hidden = true;
  }

  /* -------------------------------------------------------------- lookup */
  async function loadProgression() {
    try {
      const [res, mapRes] = await Promise.all([
        fetch("./assets/data/progression.json?v=687bd613", { cache: "no-cache" }),
        fetch("./assets/data/export-items.json", { cache: "no-cache" }).catch(() => null),
      ]);
      if (!res.ok) throw new Error("progression data answered " + res.status);
      state.data = await res.json();
      if (mapRes && mapRes.ok) {
        const map = await mapRes.json();
        state.exportMap = map && map.items ? map : null;
      }
      state.cosmetics = window.PDXCosmetics ? await window.PDXCosmetics.load() : null;
      state.art = { heroes: {}, equipment: {}, pets: {} };
      (state.data.home.heroes || []).forEach(h => { if (h.art) state.art.heroes[String(h.name).toLowerCase()] = h.art; });
      (state.data.home.equipment || []).forEach(e => { if (e.art) state.art.equipment[String(e.name).toLowerCase()] = e.art; });
      (state.data.home.pets || []).forEach(p => { if (p.art) state.art.pets[String(p.name).toLowerCase()] = p.art; });
      $("#homeBuildingNames").innerHTML = (state.data.manual.home || []).map(b => `<option value="${esc(b.name)}">${esc(b.category)}</option>`).join("");
      $("#bbBuildingNames").innerHTML = (state.data.manual.bb || []).map(b => `<option value="${esc(b.name)}">${esc(b.category)}</option>`).join("");
    } catch (error) {
      state.data = null;
      console.warn("PDX analysis data:", error);
      status("The progression data did not load. Check your connection and reload.", "error");
    }
  }

  async function lookup(rawTag, fresh) {
    const tag = normTag(rawTag);
    if (!validTag(tag)) {
      status("Enter a player tag like #2PP. Tags use letters 0289PYLQGRJCUV and numbers only.", "error");
      $("#analysisTag").focus();
      return;
    }
    if (state.busy) return;
    if (!state.data) await loadProgression();
    state.busy = true;
    state.tag = tag;
    $("#analysisGo").disabled = true;
    status(`Loading ${tag} from the official API…`);
    $("#analysisEmpty").innerHTML = `<div class="hub-skel" style="min-height:90px"></div>`;
    $("#analysisEmpty").hidden = false;
    $("#analysisResult").hidden = true;
    try {
      state.player = await window.PDXCoC.player(tag, fresh);
      state.clan = null;
      state.manual = manualFor(tag);
      state.importTag = tag;
      /* Record the first date PekkaDex saw this tag, so the Account tab can
         show the same evidence as the Account Age page. An existing date is
         never overwritten. */
      const age = ageFor(tag);
      if (!age || !age.first) patchAge(tag, { first: new Date().toISOString() });
      renderAll();
      if (!state.importDoc) renderImport();
      $("#analysisResult").hidden = false;
      $("#analysisEmpty").hidden = true;
      status("Village loaded from the official API.", "ok");
      try {
        const url = new URL(location.href);
        url.searchParams.set("tag", tag);
        history.replaceState(null, "", url);
      } catch (_) {}
      if (state.player.clan && state.player.clan.tag) loadClan(state.player.clan.tag);
      else { state.clan = null; renderWar(); }
    } catch (error) {
      state.player = null;
      /* A saved file is enough to show the account, so an API failure never
         empties the page. */
      if (importRecord(tag)) {
        renderExportOnly();
        status("The API did not answer (" + error.message + "). Every figure below comes from your JSON file.", "ok");
      } else {
        $("#analysisResult").hidden = true;
        $("#analysisEmpty").innerHTML = `<div class="hub-empty"><b>Could not load that village</b><p>${esc(error.message)}</p></div>`;
        $("#analysisEmpty").hidden = false;
        status(error.message, "error");
      }
    } finally {
      state.busy = false;
      $("#analysisGo").disabled = false;
    }
  }

  async function loadClan(tag) {
    try {
      state.clan = await window.PDXCoC.clan(tag);
    } catch (_) {
      state.clan = null;
    }
    if (state.player) renderWar();
  }

  /* ---------------------------------------------------------------- tabs */
  function setTab(tab) {
    const allowed = ["home", "builder", "progress", "war", "account"];
    state.tab = allowed.includes(tab) ? tab : "home";
    $$("[data-atab]").forEach(btn => {
      const on = btn.dataset.atab === state.tab;
      btn.setAttribute("aria-selected", on ? "true" : "false");
      btn.tabIndex = on ? 0 : -1;
    });
    $("#tabHome").hidden = state.tab !== "home";
    $("#tabBuilder").hidden = state.tab !== "builder";
    $("#tabProgress").hidden = state.tab !== "progress";
    $("#tabWar").hidden = state.tab !== "war";
    $("#tabAccount").hidden = state.tab !== "account";
    if (state.tab === "account") paintAccount();
    try {
      const url = new URL(location.href);
      url.hash = state.tab === "home" ? "" : state.tab;
      history.replaceState(null, "", url);
    } catch (_) {}
  }

  /* -------------------------------------------------------------- manual */
  function addManual(which) {
    if (!state.tag) { status("Load a village before you add a row.", "error"); return; }
    const prefix = which === "home" ? "homeManual" : "bbManual";
    const name = $("#" + prefix + "Name").value.trim();
    const category = $("#" + prefix + "Category").value;
    const level = Number($("#" + prefix + "Level").value);
    const max = Number($("#" + prefix + "Max").value);
    const qty = Math.max(1, Number($("#" + prefix + "Qty").value) || 1);
    const out = $("#" + prefix + "Status");
    out.className = "hub-status is-error";
    if (!name) { out.textContent = "Enter an item name."; $("#" + prefix + "Name").focus(); return; }
    if (!Number.isFinite(level) || !Number.isFinite(max) || max <= 0 || level < 0 || level > max) {
      out.textContent = "The level must be 0 or more, and the max must be at least the level.";
      $("#" + prefix + "Level").focus();
      return;
    }
    state.manual[which].push({
      id: "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name.slice(0, 40), category, level, max, qty,
      at: new Date().toISOString(),
    });
    saveManual();
    out.className = "hub-status is-ok";
    out.textContent = `${name} saved as your row.`;
    $("#" + prefix + "Name").value = "";
    $("#" + prefix + "Level").value = "";
    $("#" + prefix + "Max").value = "";
    $("#" + prefix + "Qty").value = "1";
    renderAll();
  }

  /* -------------------------------------------------------------- wiring */
  function bind() {
    $("#analysisForm").addEventListener("submit", event => {
      event.preventDefault();
      lookup($("#analysisTag").value);
    });

    const villageFile = $("#villageFile");
    if (villageFile) villageFile.addEventListener("change", readVillageFile);
    const villageForm = $("#villageForm");
    if (villageForm) villageForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!villageFile || !villageFile.files || !villageFile.files[0]) {
        villageStatus("Choose your village JSON file first.", "error");
        if (villageFile) villageFile.focus();
        return;
      }
      readVillageFile({ target: villageFile });
    });

    $$("[data-atab]").forEach(btn => {
      btn.addEventListener("click", () => setTab(btn.dataset.atab));
      btn.addEventListener("keydown", event => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const tabs = $$("[data-atab]");
        const at = tabs.indexOf(btn);
        const next = tabs[(at + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        setTab(next.dataset.atab);
      });
    });

    $("#itemSearch").addEventListener("input", event => { state.search = event.target.value; renderHome(); });
    $("#itemFilter").addEventListener("change", event => { state.filter = event.target.value; renderHome(); });
    $("#itemSort").addEventListener("change", event => { state.sort = event.target.value; renderHome(); });

    document.addEventListener("click", event => {
      const toggle = event.target.closest("[data-toggle-cat]");
      if (toggle) {
        const key = toggle.dataset.toggleCat;
        if (state.expanded.has(key)) state.expanded.delete(key); else state.expanded.add(key);
        const body = document.getElementById("body-" + key);
        const open = state.expanded.has(key);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        if (body) body.hidden = !open;
        return;
      }
      const tile = event.target.closest("[data-item]");
      if (tile) { openDetail(tile.dataset.item); return; }
      const chip = event.target.closest("[data-priority]");
      if (chip) { state.priorityFilter = chip.dataset.priority; renderPriorities(); }
    });

    if (IMPORTER) {
      $("#importPreviewBtn").addEventListener("click", previewImport);
      $("#importSave").addEventListener("click", saveImport);
      $("#importClear").addEventListener("click", clearImport);
      $("#importFile").addEventListener("change", readImportFile);
      $("#importPreview").addEventListener("click", event => {
        const add = event.target.closest("[data-cosmetics-add]");
        if (add) addCosmeticsToCollection(add.dataset.cosmeticsAdd, add);
      });
      $("#savedImports").addEventListener("click", event => {
        const open = event.target.closest("[data-import-open]");
        if (open) {
          location.href = "./analysis.html?tag=" + encodeURIComponent(open.dataset.importOpen);
          return;
        }
        const remove = event.target.closest("[data-import-remove]");
        if (!remove) return;
        const tag = remove.dataset.importRemove;
        if (!window.confirm("Remove the saved export for " + tag + "?")) return;
        deleteImportRecord(tag);
        if (state.importTag === tag) state.importTag = state.tag;
        importStatus("Saved export for " + tag + " removed.", "ok");
        renderImport();
        renderAll();
      });
      $("#importText").addEventListener("input", () => {
        state.importDoc = null;
        $("#importSave").disabled = true;
      });
    }

    $("#homeManualForm").addEventListener("submit", event => { event.preventDefault(); addManual("home"); });
    $("#bbManualForm").addEventListener("submit", event => { event.preventDefault(); addManual("bb"); });

    const passInput = $("#accountPasses");
    if (passInput) passInput.addEventListener("change", () => {
      const count = Math.max(0, Math.min(500, parseInt(passInput.value, 10) || 0));
      passInput.value = String(count);
      const data = window.PDXStore.collection();
      data.goldPasses = count;
      window.PDXStore.saveCollection(data);
      $("#accountStatus").className = "hub-status is-ok";
      $("#accountStatus").textContent = count
        ? `${count} Gold Pass season${count === 1 ? "" : "s"} saved on this device.`
        : "Gold Pass count cleared. The export has no purchase history, so this count is yours.";
      paintAccount();
    });

    const ageForm = $("#accountAgeForm");
    if (ageForm) ageForm.addEventListener("submit", event => {
      event.preventDefault();
      const value = $("#accountMonth").value;
      const out = $("#accountAgeStatus");
      if (!value) {
        out.className = "hub-status is-error";
        out.textContent = "Choose your start month first.";
        return;
      }
      if (!state.tag) {
        out.className = "hub-status is-error";
        out.textContent = "Load the village first, so the month is saved to its tag.";
        return;
      }
      patchAge(state.tag, { manual: value });
      out.className = "hub-status is-ok";
      out.textContent = `Your start month is saved for ${state.tag}.`;
      paintAccount();
    });

    const importBtn = $("#accountImportBtn");
    if (importBtn) importBtn.addEventListener("click", () => {
      const panel = $("#villageForm");
      if (!panel) return;
      panel.scrollIntoView({ block: "start", behavior: "smooth" });
      const box = $("#villageFile");
      if (box) box.focus({ preventScroll: true });
    });

    $("#itemViewClose").addEventListener("click", closeDetail);
    $("#itemView").addEventListener("click", event => { if (event.target === $("#itemView")) closeDetail(); });
    document.addEventListener("keydown", event => { if (event.key === "Escape" && !$("#itemView").hidden) closeDetail(); });

    $("#recalculate").addEventListener("click", () => {
      if (!state.tag) return;
      $("#resetStatus").className = "hub-status is-ok";
      $("#resetStatus").textContent = "Recalculated from the API and your saved rows.";
      renderAll();
    });

    $("#resetManual").addEventListener("click", () => {
      if (!state.tag) return;
      if (!window.confirm("Remove every manual row for " + state.tag + "? This cannot be undone.")) return;
      state.manual = { home: [], bb: [] };
      saveManual();
      renderAll();
      $("#resetStatus").className = "hub-status is-ok";
      $("#resetStatus").textContent = "Your manual rows for this village were removed.";
    });

    document.addEventListener("pdx:synced", () => {
      if (!state.tag) return;
      state.manual = manualFor(state.tag);
      if (state.player) renderAll();
      if (!state.importDoc) { state.importTag = state.tag; renderImport(); }
    });
  }

  function start() {
    bind();
    renderImport();
    let tag = "";
    try { tag = new URL(location.href).searchParams.get("tag") || ""; } catch (_) {}
    if (!tag && window.PDXIdentity) {
      const identity = window.PDXIdentity.read();
      if (identity && identity.tag) tag = identity.tag;
    }
    const hash = (location.hash || "").replace("#", "");
    if (["home", "builder", "progress", "war", "account"].includes(hash)) state.tab = hash;
    setTab(state.tab);
    loadProgression().then(() => {
      /* The first render can run before the id map and the cosmetics file
         arrive, so paint the import again now that both are loaded. */
      if (!state.importDoc) renderImport();
      if (tag) {
        $("#analysisTag").value = normTag(tag);
        lookup(tag);
      } else {
        $("#analysisEmpty").innerHTML = `<div class="hub-empty"><b>Open your village file to start</b><p>Choose the JSON file from Data Export above. PekkaDex reads it here and keeps it on this device. A player tag is optional and only adds the live API parts, such as the name and the war record.</p></div>`;
        $("#analysisEmpty").hidden = false;
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
