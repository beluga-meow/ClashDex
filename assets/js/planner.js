/* PekkaDex — Attack Planner (planner.html)
   A manual drawing board: pick a defence, tap a grid square, then read which
   Army Library composition fits the counts. The optional screenshot is only
   drawn behind the grid; this script never analyses it.

   Everything is stored in localStorage. Nothing is sent anywhere. */
(() => {
  "use strict";

  /* Real Clash of Clans villages are 44×44 at high Town Halls (40×40 at
     lower levels). Kept dynamic so saved plans validate against the board. */
  let COLS = 44;
  let ROWS = 44;
  function boardSize(th) { return (th <= 9) ? 40 : 44; }
  function applyBoardSize(th) { const s = boardSize(th); COLS = s; ROWS = s; }
  const STORE = "pdx.planner.v2";

  /* Defence tokens only say what the building can hit. Levels, ranges and
     damage are deliberately absent — they are not verified data here.
     unlockTh / mergedAway are sourced from the Clash of Clans wiki Town Hall
     unlock tables (community reference) and are marked unverified. */
  /* Footprints (w×h in grid cells) are approximate Clash of Clans building
     sizes; marked unverified. Most defences are 3×3. */
  const DEFENCES = [
    { id: "cannon", name: "Cannon", short: "CA", target: "ground", unlockTh: 1, w: 3, h: 3 },
    { id: "archer-tower", name: "Archer Tower", short: "AT", target: "both", unlockTh: 2, w: 3, h: 3 },
    { id: "mortar", name: "Mortar", short: "MO", target: "ground", unlockTh: 3, w: 3, h: 3 },
    { id: "air-defence", name: "Air Defence", short: "AD", target: "air", unlockTh: 4, w: 3, h: 3 },
    { id: "wizard-tower", name: "Wizard Tower", short: "WT", target: "both", unlockTh: 5, w: 3, h: 3 },
    { id: "air-sweeper", name: "Air Sweeper", short: "AS", target: "air", unlockTh: 6, w: 2, h: 2 },
    { id: "hidden-tesla", name: "Hidden Tesla", short: "HT", target: "both", unlockTh: 7, w: 2, h: 2 },
    { id: "bomb-tower", name: "Bomb Tower", short: "BT", target: "ground", unlockTh: 8, w: 3, h: 3 },
    { id: "x-bow", name: "X-Bow", short: "XB", target: "both", unlockTh: 9, w: 3, h: 3 },
    { id: "inferno", name: "Inferno Tower", short: "IN", target: "both", unlockTh: 10, w: 2, h: 2 },
    { id: "eagle", name: "Eagle Artillery", short: "EA", target: "both", unlockTh: 11, mergedAway: 17, w: 4, h: 4 },
    { id: "scattershot", name: "Scattershot", short: "SC", target: "both", unlockTh: 13, w: 3, h: 3 },
    { id: "spell-tower", name: "Spell Tower", short: "ST", target: "both", unlockTh: 14, w: 2, h: 2 },
    { id: "monolith", name: "Monolith", short: "MN", target: "both", unlockTh: 15, w: 3, h: 3 },
    { id: "rico", name: "Ricochet Cannon", short: "RC", target: "ground", unlockTh: 16, w: 3, h: 3 },
    { id: "multi-archer", name: "Multi-Archer Tower", short: "MA", target: "both", unlockTh: 16, w: 3, h: 3 },
    { id: "multi-gear", name: "Multi-Gear Tower", short: "MG", target: "both", unlockTh: 17, w: 3, h: 3 },
    { id: "spiky", name: "Spiky Tower", short: "SP", target: "both", unlockTh: 19, w: 3, h: 3 },
    { id: "firecracker", name: "Firecracker Tower", short: "FC", target: "both", unlockTh: 19, w: 3, h: 3 },
    /* Newer defences present in planner-limits.json. Their target profile and
       footprint are kept as unverified planner estimates, the same as the rest
       of this drawing board. */
    { id: "firespitter", name: "Firespitter", short: "FS", target: "both", unlockTh: 17, w: 3, h: 3 },
    { id: "revenge", name: "Revenge Tower", short: "RV", target: "both", unlockTh: 18, w: 3, h: 3 },
    { id: "super-wizard", name: "Super Wizard Tower", short: "SW", target: "both", unlockTh: 18, w: 3, h: 3 },
  ];

  function availableDefences(th) {
    return DEFENCES.filter(d => d.unlockTh <= th && !(d.mergedAway && th >= d.mergedAway));
  }

  const TRAPS = [
    { id: "bomb", name: "Bomb", short: "BO", target: "ground", unlockTh: 3, w: 1, h: 1 },
    { id: "spring-trap", name: "Spring Trap", short: "SP", target: "ground", unlockTh: 4, w: 1, h: 1 },
    { id: "air-bomb", name: "Air Bomb", short: "AB", target: "air", unlockTh: 5, w: 1, h: 1 },
    { id: "giant-bomb", name: "Giant Bomb", short: "GB", target: "ground", unlockTh: 6, w: 2, h: 2 },
    { id: "seeking-air-mine", name: "Seeking Air Mine", short: "SA", target: "air", unlockTh: 7, w: 1, h: 1 },
    { id: "skeleton-trap", name: "Skeleton Trap", short: "SK", target: "both", unlockTh: 8, w: 1, h: 1 },
    { id: "tornado-trap", name: "Tornado Trap", short: "TO", target: "both", unlockTh: 11, w: 1, h: 1 },
    { id: "giga-bomb", name: "Giga Bomb", short: "GI", target: "ground", unlockTh: 17, w: 2, h: 2 },
  ];

  function availableTraps(th) {
    return TRAPS.filter(t => t.unlockTh <= th);
  }

  /* Limits loaded from assets/data/planner-limits.json (unverified). */
  const limits = { defenses: {}, traps: {}, walls: [] };

  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value == null ? "" : value)
    .replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const state = {
    th: 15,
    selected: "air-defence",
    cells: [], // { d: defence id, r, c }
    armies: [],
    shotUrl: null,
    shotName: "",
  };

  const defenceById = id => DEFENCES.find(entry => entry.id === id) || TRAPS.find(entry => entry.id === id) || null;
  const sizeOf = item => ({ w: (item && item.w) || 1, h: (item && item.h) || 1 });
  const toTh = value => {
    const n = Number(value);
    return Number.isInteger(n) && n >= 1 && n <= 19 ? n : null;
  };
  const cellKey = (r, c) => `${r}-${c}`;
  /* All grid cells (keys) a placed building occupies. */
  const footprintKeys = cell => {
    const item = defenceById(cell.d);
    if (!item) return [];
    const { w, h } = sizeOf(item);
    const keys = [];
    for (let dr = 0; dr < h; dr += 1)
      for (let dc = 0; dc < w; dc += 1)
        keys.push(cellKey(cell.r + dr, cell.c + dc));
    return keys;
  };
  const buildingAt = (r, c) => state.cells.find(cell => footprintKeys(cell).includes(cellKey(r, c))) || null;
  const occupiedKeys = (list = state.cells) => {
    const set = new Set();
    list.forEach(cell => footprintKeys(cell).forEach(key => set.add(key)));
    return set;
  };
  const inBounds = cell => {
    const item = defenceById(cell.d);
    if (!item) return false;
    const { w, h } = sizeOf(item);
    return Number.isInteger(cell.r) && Number.isInteger(cell.c) &&
      cell.r >= 0 && cell.c >= 0 && cell.r + h <= ROWS && cell.c + w <= COLS;
  };
  const sanitizeBuildings = list => {
    const kept = [];
    const occ = new Set();
    list.forEach(cell => {
      if (!cell || !defenceById(cell.d)) return;
      if (!inBounds(cell)) return;
      const keys = footprintKeys(cell);
      if (keys.some(key => occ.has(key))) return;
      kept.push(cell);
      keys.forEach(key => occ.add(key));
    });
    return kept;
  };

  /* Placing a defence repaints the whole board, which removed the square
     the visitor had tabbed to and dropped focus onto the page body. Put focus
     back on the same square (or token) after the repaint. */
  function refocus(container, attribute, value) {
    if (!container || !value) return;
    const node = container.querySelector(`[${attribute}="${value}"]`);
    if (node) node.focus();
  }

  /* --------------------------------------------------------------- storage */
  function save() {
    try {
      window.localStorage.setItem(STORE, JSON.stringify({ th: state.th, cells: state.cells }));
    } catch (_) { /* storage can be blocked */ }
  }

  function restore() {
    try {
          const savedTh = window.localStorage.getItem("pdx.th");
      if (savedTh && !window.localStorage.getItem(STORE)) {
        const n = toTh(savedTh);
        if (n) state.th = n;
      }
      const raw = window.localStorage.getItem(STORE);
      const parsed = raw ? JSON.parse(raw) : {};
      const parsedTh = toTh(parsed.th);
      if (parsedTh) state.th = parsedTh;
      else {
        const legacyTh = toTh(savedTh);
        if (legacyTh) state.th = legacyTh;
      }
      applyBoardSize(state.th);
      if (Array.isArray(parsed.cells)) state.cells = sanitizeBuildings(parsed.cells);
    } catch (_) { /* a corrupt save should not stop the page */ }
    applyBoardSize(state.th);
  }

  /* ----------------------------------------------------------------- board */
  function paintBoard() {
    const board = $("#plannerBoard");
    if (!board) return;
    board.style.gridTemplateColumns = `repeat(${COLS}, 18px)`;
    board.style.width = `${COLS * 20}px`;
    let html = "";
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        const building = buildingAt(r, c);
        const isOrigin = building && building.r === r && building.c === c;
        const defence = building ? defenceById(building.d) : null;
        const occupied = !!building && !isOrigin;
        html += `<button class="planner-cell${building ? " planner-cell--filled" : ""}${defence ? " planner-cell--" + defence.target : ""}${occupied ? " planner-cell--occupied" : ""}"
          type="button" data-cell="${cellKey(r, c)}"
          aria-label="Row ${r + 1}, column ${c + 1}: ${defence ? defence.name + (occupied ? " (occupied)" : "") : "empty"}"
          ${defence ? `title="${esc(defence.name)}"` : ""}>${isOrigin && defence ? `<span aria-hidden="true">${esc(defence.short)}</span>` : ""}</button>`;
      }
    }
    board.innerHTML = html;
  }

  function countPlaced(id) { return state.cells.filter(c => c.d === id).length; }
  function limitFor(kind, id, th) {
    const table = kind === "trap" ? limits.traps : limits.defenses;
    const arr = table && table[id];
    if (!Array.isArray(arr)) return 0;
    return Number(arr[th - 1]) || 0;
  }

  function paintPalette() {
    const palette = $("#plannerPalette");
    if (!palette) return;
    const defs = availableDefences(state.th);
    const traps = availableTraps(state.th);
    if (![...defs, ...traps].some(d => d.id === state.selected)) state.selected = (defs[0] && defs[0].id) || (traps[0] && traps[0].id) || null;
    const renderToken = (item, kind) => {
      const limit = limitFor(kind, item.id, state.th);
      const placed = countPlaced(item.id);
      const atLimit = limit > 0 && placed >= limit;
      return `<button class="planner-token planner-token--${item.target}${atLimit ? " planner-token--full" : ""}" type="button"
        data-defence="${item.id}" data-kind="${kind}" aria-pressed="${state.selected === item.id}">
        <span class="planner-token__short" aria-hidden="true">${esc(item.short)}</span>
        <span class="planner-token__name">${esc(item.name)}</span>
        <span class="planner-token__target">${item.target === "both" ? "Air &amp; ground" : item.target === "air" ? "Air only" : "Ground only"} · TH ${item.unlockTh}+${limit ? " · " + placed + "/" + limit : ""}</span>
      </button>`;
    };
    let html = "";
    if (defs.length) {
      html += '<p class="planner-palette__head">Defences</p>' + defs.map(d => renderToken(d, "defense")).join("");
    }
    if (traps.length) {
      html += '<p class="planner-palette__head">Traps</p>' + traps.map(t => renderToken(t, "trap")).join("");
    }
    if (!html) html = '<p class="pdx-note">Nothing available at this Town Hall.</p>';
    palette.innerHTML = html;
  }

  function paintPlaced() {
    const placed = $("#plannerPlaced");
    const count = $("#plannerCount");
    if (!placed) return;
    if (count) count.textContent = String(state.cells.length);
    if (!state.cells.length) {
      placed.innerHTML = `<p class="pdx-note">Nothing placed yet.</p>`;
      return;
    }
    const counts = {};
    state.cells.forEach(cell => { counts[cell.d] = (counts[cell.d] || 0) + 1; });
    placed.innerHTML = `<ul class="planner-placed__list">
      ${Object.entries(counts).map(([id, amount]) => {
        const defence = defenceById(id);
        return `<li><span class="planner-dot planner-dot--${defence.target}" aria-hidden="true">${esc(defence.short)}</span>
          ${esc(defence.name)} <b>×${amount}</b></li>`;
      }).join("")}
    </ul>`;
  }

  function tail(th, army) {
    return Number(army.minTh) <= th && Number(army.maxTh) >= th;
  }

  function score(army, airThreat, groundThreat, airOnly, groundOnly) {
    const popularity = Number(army.popularity) || 0;
    let value;
    if (army.type === "Air") value = 48 - airThreat * 5 + groundOnly * 4;
    else if (army.type === "Ground") value = 48 - groundThreat * 4 + airOnly * 5;
    else value = 52 - (airThreat + groundThreat) * 2 + Math.min(airOnly, groundOnly) * 2;
    value += popularity / 12;
    return Math.max(5, Math.min(97, Math.round(value)));
  }

  function paintAnalysis() {
    const balance = $("#plannerBalance");
    const picks = $("#plannerPicks");
    if (!balance || !picks) return;

    const placed = state.cells.map(cell => defenceById(cell.d)).filter(Boolean);
    const airThreat = placed.filter(item => item.target === "air" || item.target === "both").length;
    const groundThreat = placed.filter(item => item.target === "ground" || item.target === "both").length;
    const airOnly = placed.filter(item => item.target === "air").length;
    const groundOnly = placed.filter(item => item.target === "ground").length;
    const total = placed.length || 1;

    const limitRows = [...availableDefences(state.th), ...availableTraps(state.th)].map(item => {
      const kind = TRAPS.some(t => t.id === item.id) ? "trap" : "defense";
      const limit = limitFor(kind, item.id, state.th);
      const placed = countPlaced(item.id);
      return `<li>${esc(item.name)}: ${placed}/${limit || "—"}${limit && placed >= limit ? " (full)" : ""}</li>`;
    }).join("");
    const wallCount = limits.walls && limits.walls[state.th - 1];
    balance.innerHTML = `
      <div class="planner-meter">
        <span class="planner-meter__label">Can hit air</span>
        <span class="planner-meter__bar"><i style="width:${Math.round(airThreat / total * 100)}%"></i></span>
        <b>${airThreat}</b>
      </div>
      <div class="planner-meter">
        <span class="planner-meter__label">Can hit ground</span>
        <span class="planner-meter__bar planner-meter__bar--ground"><i style="width:${Math.round(groundThreat / total * 100)}%"></i></span>
        <b>${groundThreat}</b>
      </div>
      <p class="pdx-note">${placed.length
        ? `${airOnly} defence${airOnly === 1 ? "" : "s"} are air-only and ${groundOnly} ground-only; the rest hit both.`
        : "Place a few defences and this panel starts counting."}</p>
      <details class="planner-limits"><summary>Limits for TH ${state.th} (unverified)</summary>
        <ul class="planner-limits__list">${limitRows}</ul>
        ${wallCount ? `<p class="pdx-note">Walls available: ${wallCount} (not placed on this board).</p>` : ""}
      </details>`;

    if (!placed.length) {
      picks.innerHTML = `<p class="pdx-note">No defences placed yet, so there is nothing to rank. Add the Air Defences and the Eagle first — they decide most plans.</p>`;
      return;
    }

    const ranked = state.armies
      .filter(army => tail(state.th, army))
      .map(army => ({ army, score: score(army, airThreat, groundThreat, airOnly, groundOnly) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    const lead = airThreat > groundThreat + 2
      ? "This board has more answers to air than to ground."
      : groundThreat > airThreat + 2
        ? "This board has more answers to ground than to air."
        : "The board is close to balanced between air and ground.";

    picks.innerHTML = `
      <p class="planner-lead"><b>${esc(lead)}</b> Ranked from the ${ranked.length} arm${ranked.length === 1 ? "y" : "ies"} on file for Town Hall ${state.th}.</p>
      ${ranked.length ? ranked.map(({ army, score: points }) => `
        <a class="planner-pick" href="./armies.html?army=${encodeURIComponent(army.id)}">
          <span class="planner-pick__score" aria-hidden="true">${points}</span>
          <span class="planner-pick__body">
            <strong>${esc(army.name)}</strong>
            <span class="planner-pick__meta">${esc(army.type)} · ${esc(army.difficulty)} · TH ${esc(army.minTh)}–${esc(army.maxTh)}</span>
            <span class="planner-pick__army">${esc(army.army)}</span>
          </span>
        </a>`).join("")
        : `<p class="pdx-note">No Army Library entry covers Town Hall ${state.th}. Try the Attack Guides instead.</p>`}`;
  }

  function paintAll() {
    paintBoard();
    paintPalette();
    paintPlaced();
    paintAnalysis();
    const select = $("#plannerTh");
    if (select) select.value = String(state.th);
    save();
  }

  /* ------------------------------------------------------------ vision board */
  function applyShot(file) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatus("That file is not an image, so nothing was loaded.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setStatus("That screenshot is over 8 MB. Try a smaller one.");
      return;
    }
    if (state.shotUrl) URL.revokeObjectURL(state.shotUrl);
    state.shotUrl = URL.createObjectURL(file);
    state.shotName = file.name;
    paintShot();
    setStatus(`Showing ${file.name} behind the grid. It is not saved and never uploaded.`);
  }

  function paintShot() {
    const layer = $("#plannerShotLayer");
    if (!layer) return;
    const opacity = Number($("#plannerOpacity")?.value || 45) / 100;
    if (!state.shotUrl) {
      layer.style.backgroundImage = "none";
      layer.removeAttribute("data-on");
      return;
    }
    layer.style.backgroundImage = `url("${state.shotUrl}")`;
    layer.style.opacity = String(opacity);
    layer.setAttribute("data-on", "1");
  }

  function clearShot() {
    if (state.shotUrl) URL.revokeObjectURL(state.shotUrl);
    state.shotUrl = null;
    state.shotName = "";
    const input = $("#plannerShot");
    if (input) input.value = "";
    paintShot();
  }

  function setStatus(message) {
    const node = $("#plannerStatus");
    if (node) node.textContent = message;
  }

  /* ------------------------------------------------------------------ plan */
  function planText() {
    const placed = state.cells.map(cell => defenceById(cell.d)).filter(Boolean);
    const counts = {};
    placed.forEach(item => { counts[item.name] = (counts[item.name] || 0) + 1; });
    const lines = [
      `PekkaDex attack plan — Town Hall ${state.th}`,
      "",
      "Defences marked:",
      ...(Object.keys(counts).length
        ? Object.entries(counts).map(([name, amount]) => `- ${name} ×${amount}`)
        : ["- none"]),
      "",
      "Ranked armies:",
      ...state.armies
        .filter(army => tail(state.th, army))
        .map(army => ({ army, score: score(army,
          placed.filter(item => item.target === "air" || item.target === "both").length,
          placed.filter(item => item.target === "ground" || item.target === "both").length,
          placed.filter(item => item.target === "air").length,
          placed.filter(item => item.target === "ground").length) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map(({ army, score: points }) => `- ${army.name} (${points}/100) — ${army.army}`),
    ];
    return lines.join("\n");
  }

  /* ------------------------------------------------------------------ wire */
  function wire() {
    const board = $("#plannerBoard");
    if (board) {
      board.addEventListener("click", event => {
        const cell = event.target.closest("[data-cell]");
        if (!cell) return;
        if (!state.selected) { setStatus("Select a defence or trap first."); return; }
        const key = cell.dataset.cell;
        const [r, c] = key.split("-").map(Number);
        const existing = buildingAt(r, c);
        if (existing) {
          state.cells = state.cells.filter(item => !(item.r === existing.r && item.c === existing.c));
        } else {
          const item = defenceById(state.selected);
          if (!item) { setStatus("Select a defence or trap first."); return; }
          const kind = TRAPS.some(t => t.id === state.selected) ? "trap" : "defense";
          const limit = limitFor(kind, state.selected, state.th);
          const placed = countPlaced(state.selected);
          if (limit > 0 && placed >= limit) {
            setStatus(`${item.name} limit reached (${placed}/${limit}) for Town Hall ${state.th}.`);
            return;
          }
          const { w, h } = sizeOf(item);
          if (r + h > ROWS || c + w > COLS) {
            setStatus(`${item.name} does not fit at this position.`);
            return;
          }
          const occ = occupiedKeys();
          const overlaps = Array.from({ length: h }, (_, dr) =>
            Array.from({ length: w }, (_, dc) => occ.has(cellKey(r + dr, c + dc)))
          ).some(row => row.some(Boolean));
          if (overlaps) {
            setStatus(`${item.name} overlaps another building.`);
            return;
          }
          state.cells.push({ d: state.selected, r, c });
        }
        paintAll();
        refocus(board, "data-cell", key);
        const defence = defenceById(existing ? existing.d : state.selected);
        const where = `row ${r + 1}, column ${c + 1}`;
        const total = state.cells.length;
        setStatus(existing
          ? `${defence.name} removed from ${where}. ${total} defence${total === 1 ? "" : "s"} on the board.`
          : `${defence.name} placed at ${where}. ${total} defence${total === 1 ? "" : "s"} on the board.`);
      });
    }

    const palette = $("#plannerPalette");
    if (palette) {
      palette.addEventListener("click", event => {
        const token = event.target.closest("[data-defence]");
        if (!token) return;
        const chosen = token.dataset.defence;
        state.selected = chosen;
        paintPalette();
        refocus(palette, "data-defence", chosen);
        const defence = defenceById(state.selected);
        const hint = $("#plannerHint");
        if (hint && defence) hint.textContent = `${defence.name} selected. Tap an empty square to place it, or tap a placed defence to remove it.`;
      });
    }

    $("#plannerTh")?.addEventListener("change", event => {
      const next = toTh(event.target.value);
      if (!next) return;
      state.th = next;
      applyBoardSize(state.th);
      state.cells = sanitizeBuildings(state.cells);
      paintAll();
    });

    $("#plannerReset")?.addEventListener("click", () => {
      if (!state.cells.length) { setStatus("The board is already empty."); return; }
      state.cells = [];
      paintAll();
      setStatus("Board cleared. Your Town Hall choice is unchanged.");
    });

    $("#plannerShot")?.addEventListener("change", event => {
      applyShot(event.target.files && event.target.files[0]);
    });
    $("#plannerOpacity")?.addEventListener("input", paintShot);
    $("#plannerClearShot")?.addEventListener("click", () => {
      clearShot();
      setStatus("Screenshot removed from the board.");
    });

    $("#plannerShare")?.addEventListener("click", () => {
      const card = window.PDXShareCard.makeCard("My attack plan", [
        "Town Hall " + state.th,
        state.cells.length + " defences placed",
        "PekkaDex attack planner"
      ]);
      window.PDXShareCard.download(card, "pekka-attack-plan.png");
    });
    $("#plannerCopy")?.addEventListener("click", async () => {
      const text = planText();
      let ok = false;
      try {
        if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); ok = true; }
      } catch (_) { ok = false; }
      if (!ok) {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
        document.body.append(area);
        area.select();
        try { ok = document.execCommand("copy"); } catch (_) { ok = false; }
        area.remove();
      }
      setStatus(ok ? "Plan copied to the clipboard." : "Copying was blocked by the browser.");
    });
  }

  async function loadArmies() {
    try {
      const response = await fetch("./assets/data/armies.json", { cache: "no-cache" });
      if (!response.ok) throw new Error(`armies.json answered ${response.status}`);
      const data = await response.json();
      state.armies = data.armies || [];
    } catch (error) {
      console.error("[PekkaDex] planner could not load armies:", error);
      setStatus("The Army Library data could not load, so the ranking is unavailable.");
    }
    paintAnalysis();
  }

  async function loadLimits() {
    try {
      const response = await fetch("./assets/data/planner-limits.json", { cache: "no-cache" });
      if (!response.ok) throw new Error(`planner-limits.json answered ${response.status}`);
      const data = await response.json();
      if (data.defenses) limits.defenses = data.defenses;
      if (data.traps) limits.traps = data.traps;
      if (Array.isArray(data.walls)) limits.walls = data.walls;
    } catch (error) {
      console.error("[PekkaDex] planner could not load limits:", error);
    }
    paintPalette();
  }

  function start() {
    restore();
    wire();
    paintAll();
    loadArmies();
    loadLimits();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();

document.addEventListener("pdx:synced", (event) => {
  const keys = (event.detail && event.detail.keys) || [];
  if (keys.includes("pdx.planner.v2")) window.location.reload();
});
