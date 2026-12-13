/* PekkaDex — Clash Heroes Encyclopedia (heroes.html)
   Reads assets/data/*.json, renders the hero index and detail views, the
   equipment loadout planner and the cosmetics gallery.

   Routes (hash):
     #heroes                      hero index
     #hero/barbarian-king         hero detail (legacy #barbarian-king works too)
     #hero/barbarian-king/skins   hero detail with a tab open
     #equipment[/hero-id]         equipment, the loadout planner, saved loadouts,
                                  suggested pairs and the level details
     #loadouts[/hero-id]          old link; now opens the equipment tab
     #pets                        Pet House facts and pets (heroes-extras.js)
     #guides[/topic]              supercharge, squads, Blacksmith (heroes-extras.js)
     #cosmetics                   cosmetics (optionally #cosmetics/sceneries)
*/
(() => {
  "use strict";

  const HERO_TABS = ["overview", "abilities", "equipment", "skins"];
  const SPRITE = "./assets/icons/icons.svg";
  const state = {
    status: "loading", // loading | ready | error
    data: { heroes: [], equipment: [], skins: [], sceneries: [] },
    meta: { verifiedOn: "" },
    main: "heroes",
    heroId: null,
    heroTab: "overview",
    eqHero: null,
    extra: null,
    cosmetic: "skins",
    wishlist: new Set(),
    query: "",
    heroQuery: "",
    heroTarget: "all",
    filters: { hero: "all", artOnly: true, favoritesOnly: false },
    loadout: {},
    slotTarget: null,
    eqQuery: "",
    eqRarity: "all",
  };

  const LOADOUT_KEY = "pdx.equipment.v1";
  function readSavedLoadout() {
    try {
      const raw = JSON.parse(localStorage.getItem(LOADOUT_KEY) || "{}");
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
      const next = {};
      Object.keys(raw).forEach(heroId => {
        if (!heroById(heroId) || !Array.isArray(raw[heroId])) return;
        const items = [];
        raw[heroId].forEach(id => {
          const item = equipmentById(id);
          if (!item || item.hero !== heroId || items.includes(id)) return;
          items.push(id);
        });
        if (items.length) next[heroId] = items.slice(0, 2);
      });
      return next;
    } catch (_) { return {}; }
  }
  function saveLoadout() {
    try { localStorage.setItem(LOADOUT_KEY, JSON.stringify(state.loadout)); } catch (_) {}
  }

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = value => String(value == null ? "" : value)
    .replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const icon = (name, cls = "pdx-ico") =>
    `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="${SPRITE}#i-${name}"></use></svg>`;

  /* Art that exists is an <img>; art that does not is a labelled silhouette.
     The catalog sets art to null when tools/rebuild-art-paths.mjs could not
     find the picture, so the page never asks for a 404 it knows about. */
  function artMarkup(src, name, width = 240, height = 240, extra = "") {
    if (!src) {
      return `<span class="art-missing" role="img" aria-label="${esc(name)} — art not on file">
        ${icon("heroes")}</span>`;
    }
    return `<img src="${esc(src)}" alt="${esc(name)}" width="${width}" height="${height}"
      loading="lazy" decoding="async"${extra ? " " + extra : ""}>`;
  }
  /* A chunky 8-bit heart. Filled state is full opacity; the empty state is a
     faint version of the same shape, so the control stays legible on art. */
  function heartMarkup() {
    return `<svg class="skin-wish__ico" viewBox="0 0 16 16" width="18" height="16" aria-hidden="true" focusable="false" shape-rendering="crispEdges">
      <g fill="currentColor">
        <rect x="3" y="2" width="3" height="2"/><rect x="10" y="2" width="3" height="2"/>
        <rect x="2" y="4" width="12" height="3"/>
        <rect x="3" y="7" width="10" height="2"/>
        <rect x="5" y="9" width="6" height="2"/>
        <rect x="7" y="11" width="2" height="2"/>
      </g>
    </svg>`;
  }
  const titleCase = value => String(value).charAt(0).toUpperCase() + String(value).slice(1);
  const plural = (unit, count) => (unit === "scenery"
    ? (count === 1 ? "scenery" : "sceneries")
    : count === 1 ? unit : unit + "s");
  const heroById = id => state.data.heroes.find(hero => hero.id === id) || null;
  const equipmentById = id => state.data.equipment.find(item => item.id === id) || null;

  /* ------------------------------------------------------------- loading */
  async function fetchJSON(path) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${path} answered ${response.status}`);
    return response.json();
  }

  async function loadAll() {
    state.status = "loading";
    render();
    try {
      const [heroes, equipment, skins, sceneries, thumbs] = await Promise.all([
        fetchJSON("./assets/data/heroes.json"),
        fetchJSON("./assets/data/equipment.json"),
        fetchJSON("./assets/data/skins.json?v=cdbdba9c"),
        fetchJSON("./assets/data/sceneries.json?v=1fd605dc"),
        /* Small WebP copies for the card grid. The lightbox keeps the full art. */
        fetch("./assets/data/thumbs.json?v=0718d5a6", { cache: "no-cache" })
          .then(r => r.ok ? r.json() : { items: {} })
          .catch(() => ({ items: {} })),
      ]);
      state.thumbs = (thumbs && thumbs.items) || {};
      state.data = {
        heroes: heroes.heroes || [],
        equipment: equipment.equipment || [],
        skins: skins.skins || [],
        sceneries: sceneries.sceneries || [],
      };
      state.meta.verifiedOn = heroes.lastChecked || heroes.verifiedOn || equipment.lastChecked || equipment.verifiedOn || "";
      state.loadout = readSavedLoadout();
      state.eqHero = state.eqHero || (state.data.heroes[0] || {}).id || null;
      state.status = "ready";
      await loadWishlist();
      paintLastVerified();
      /* The route was parsed while the data was still empty, so resolve any
         deep link again now that the heroes are known. */
      applyRoute();
    } catch (error) {
      state.status = "error";
      console.error("[PekkaDex] hero data failed to load:", error);
      render();
    }
  }

  function paintLastVerified() {
    const node = $("#lastVerified");
    if (!node || !state.meta.verifiedOn) return;
    const date = new Date(state.meta.verifiedOn + "T00:00:00Z");
    if (Number.isNaN(date.getTime())) return;
    const label = date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    node.innerHTML = `Last verified <time datetime="${esc(state.meta.verifiedOn)}">${esc(label)}</time>`;
  }

  /* -------------------------------------------------------------- routing */
  function findHero(key) {
    const slug = String(key || "").toLowerCase().replace(/[\s_]+/g, "-");
    return state.data.heroes.find(hero => hero.id === slug ||
      hero.name.toLowerCase().replace(/[\s_]+/g, "-") === slug) || null;
  }

  function parseRoute() {
    const raw = decodeURIComponent((location.hash || "").replace(/^#/, "")).replace(/^\/+/, "").trim();
    const parts = raw.split("/").filter(Boolean).map(part => part.toLowerCase());
    if (!parts.length) return { main: "heroes" };
    if (parts[0] === "equipment") {
      const hero = parts[1] ? findHero(parts[1]) : null;
      return { main: "equipment", eqHero: hero ? hero.id : null };
    }
    if (parts[0] === "cosmetics") {
      return { main: "cosmetics", cosmetic: parts[1] === "sceneries" ? "sceneries" : "skins" };
    }
    if (parts[0] === "loadouts") {
      /* Loadouts and equipment are one tab now. Keep old links working. */
      const hero = parts[1] ? findHero(parts[1]) : null;
      return { main: "equipment", eqHero: hero ? hero.id : null };
    }
    if (parts[0] === "pets") return { main: "pets" };
    if (parts[0] === "heroes" || parts[0] === "hero") parts.shift();
    if (!parts.length) return { main: "heroes" };
    const hero = findHero(parts[0]);
    if (!hero) return { main: "heroes" };
    return {
      main: "heroes",
      heroId: hero.id,
      heroTab: HERO_TABS.includes(parts[1]) ? parts[1] : "overview",
    };
  }

  function applyRoute() {
    const route = parseRoute();
    state.main = route.main;
    state.heroId = route.heroId || null;
    state.heroTab = route.heroTab || "overview";
    /* A search typed for skins should not silently hide every scenery. */
    if (route.main === "cosmetics" && route.cosmetic && route.cosmetic !== state.cosmetic) state.query = "";
    state.extra = route.extra || null;
    state.cosmetic = route.cosmetic || "skins";
    if (route.main === "equipment" && route.eqHero) state.eqHero = route.eqHero;
    if (state.heroId && state.heroTab === "equipment" && !state.eqHero) state.eqHero = state.heroId;
    render();
  }

  function go(hash, { replace = false } = {}) {
    const target = "#" + hash;
    if (location.hash === target) { applyRoute(); return; }
    if (replace) history.replaceState(null, "", target);
    else location.hash = target;
    if (replace) render();
  }

  /* --------------------------------------------------------------- render */
  function render() {
    syncMainTabs();
    if (state.status === "loading") {
      renderSkeletons();
      return;
    }
    if (state.status === "error") {
      renderError();
      return;
    }
    if (state.main === "heroes") renderHeroes();
    if (state.main === "equipment") renderEquipmentTab();
    if (state.main === "cosmetics") renderCosmetics();
    if (state.main === "pets") {
      /* heroes-extras.js owns the pets panel and fetches its JSON lazily. */
      if (window.pdxHeroExtras) window.pdxHeroExtras.render(state.main, state.extra);
    }
  }

  function syncMainTabs() {
    $$("[data-main]").forEach(tab => {
      const on = tab.dataset.main === state.main;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    const panels = {
      heroes: "#heroArea",
      equipment: "#equipmentArea",
      cosmetics: "#cosmeticsArea",
      pets: "#petsArea",
    };
    Object.keys(panels).forEach(key => {
      const panel = $(panels[key]);
      if (panel) panel.hidden = key !== state.main;
    });
  }

  function skeletonGrid(count, className = "") {
    return `<div class="pdx-grid ${className}" aria-hidden="true">` +
      Array.from({ length: count }, () => '<div class="pdx-skeleton"></div>').join("") + "</div>";
  }

  function renderSkeletons() {
    const content = $("#heroContent");
    if (content) content.innerHTML = skeletonGrid(6, "hero-grid");
    const equipment = $("#equipmentContent");
    if (equipment) equipment.innerHTML = skeletonGrid(6, "eq-grid");
    const cosmetics = $("#cosmeticContent");
    if (cosmetics) {
      cosmetics.innerHTML = skeletonGrid(8, "skin-grid");
      cosmetics.setAttribute("aria-busy", "true");
    }
    const status = $("#cosmeticStatus");
    if (status) status.textContent = "Loading the archive…";
  }

  function renderError() {
    const message = `<div class="pdx-empty"><b>The archive could not load</b>
      <p class="pdx-note">The hero data files did not answer. Check your connection and try again.</p>
      <button class="pdx-btn" type="button" data-retry>Try again</button></div>`;
    ["#heroContent", "#equipmentContent", "#cosmeticContent"].forEach(selector => {
      const node = $(selector);
      if (node) node.innerHTML = message;
    });
    const status = $("#cosmeticStatus");
    if (status) status.textContent = "";
  }

  /* ---------------------------------------------------------- hero index */
  function heroMatches(hero) {
    const targetOk = state.heroTarget === "all" || hero.targets === state.heroTarget;
    const needle = state.heroQuery.trim().toLowerCase();
    if (!needle) return targetOk;
    return targetOk && `${hero.name} ${hero.role} ${hero.targets} ${hero.unlock} ${hero.bio || ""}`
      .toLowerCase().includes(needle);
  }

  function heroCardMarkup(hero) {
    const gear = state.data.equipment.filter(item => item.hero === hero.id).length;
    const skins = state.data.skins.filter(skin => skin.hero === hero.id).length;
    return `<a class="pdx-card hero-card" href="#hero/${esc(hero.id)}" data-hero="${esc(hero.id)}">
      <span class="pdx-card__media">

        ${artMarkup(hero.art, `${hero.name} portrait`, 320, 320)}
      </span>
      <span class="pdx-card__body">
        <span class="pdx-card__title">${esc(hero.name)}</span>
        <span class="pdx-card__meta">${esc(hero.role)} · ${esc(hero.targets)}</span>
        <span class="hero-card__facts">
          <span>${gear} gear</span><span>${skins} skins</span><span>${esc(hero.unlock)}</span>
        </span>
        <span class="hero-card__cta">Open hero ${icon("chevron-right")}</span>
      </span>
    </a>`;
  }

  function heroIndexMarkup() {
    const heroes = state.data.heroes.filter(heroMatches);
    const targets = Array.from(new Set(state.data.heroes.map(hero => hero.targets)));
    const chips = [{ key: "all", label: "All heroes" }].concat(targets.map(target => ({ key: target, label: target })));
    return `
      <section class="hero-hall" aria-labelledby="heroHallTitle">
        <div class="hero-hall__copy">
          <p class="eyebrow">THE ROSTER</p>
          <h2 id="heroHallTitle">Six heroes, one archive</h2>
          <p>Every hero page carries the ability, the gear with its per-level table, and the skins that ship with the site. Portraits are the real hero art, not redraws.</p>
          <dl class="hero-hall__stats">
            <div><dt>Heroes</dt><dd>${state.data.heroes.length}</dd></div>
            <div><dt>Gear pieces</dt><dd>${state.data.equipment.length}</dd></div>
            <div><dt>Skins</dt><dd>${state.data.skins.length}</dd></div>
            <div><dt>Sceneries</dt><dd>${state.data.sceneries.length}</dd></div>
          </dl>
        </div>
        <div class="hero-hall__lineup" aria-hidden="true">
          ${state.data.heroes.map(hero => `<span class="hero-hall__face">${artMarkup(hero.art, "", 120, 120)}</span>`).join("")}
        </div>
      </section>

      <div class="hero-tools">
        <label class="pdx-field hero-tools__search">
          <span>Search heroes</span>
          <input class="pdx-input" id="heroSearch" type="search" value="${esc(state.heroQuery)}"
            placeholder="Name, role or Town Hall" autocomplete="off" maxlength="60">
        </label>
        <div class="hero-chips" role="group" aria-label="Filter by what the hero can hit">
          ${chips.map(chip => `<button class="hero-chip" type="button" data-hero-target="${esc(chip.key)}"
            aria-pressed="${state.heroTarget === chip.key}">${esc(chip.label)}</button>`).join("")}
        </div>
      </div>
      <p class="pdx-status" id="heroStatus" role="status" aria-live="polite">
        ${heroes.length === state.data.heroes.length
          ? `${heroes.length} heroes shown.`
          : `${heroes.length} of ${state.data.heroes.length} heroes match.`}
      </p>
      <div class="pdx-grid hero-grid" id="heroGrid">
        ${heroes.length ? heroes.map(heroCardMarkup).join("") : `<div class="pdx-empty"><b>No hero matches that search</b>
          <p class="pdx-note">Try a shorter word or choose “All heroes”.</p></div>`}
      </div>`;
  }

  function renderHeroIndexOnly() {
    const heroes = state.data.heroes.filter(heroMatches);
    const grid = $("#heroGrid");
    const status = $("#heroStatus");
    if (status) {
      status.textContent = heroes.length === state.data.heroes.length
        ? `${heroes.length} heroes shown.`
        : `${heroes.length} of ${state.data.heroes.length} heroes match.`;
    }
    $$("[data-hero-target]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.heroTarget === state.heroTarget));
    });
    if (!grid) return;
    grid.innerHTML = heroes.length
      ? heroes.map(heroCardMarkup).join("")
      : `<div class="pdx-empty"><b>No hero matches that search</b>
          <p class="pdx-note">Try a shorter word or choose “All heroes”.</p></div>`;
  }

  function renderHeroes() {
    const count = $("#heroCount");
    if (count) count.textContent = `${state.data.heroes.length} heroes`;
    if (state.heroId) {
      const hero = heroById(state.heroId);
      if (hero) { renderHeroDetail(hero); return; }
      state.heroId = null;
    }
    document.title = "Clash Heroes Encyclopedia — PekkaDex";
    $("#heroContent").innerHTML = heroIndexMarkup();
  }

  function heroFacts(hero) {
    return `<ul class="hero-facts">
      <li><b>Unlocks</b><span>${esc(hero.unlock)}</span></li>
      <li><b>Targets</b><span>${esc(hero.targets)}</span></li>
      <li><b>Speed</b><span>${esc(hero.speed)}</span></li>
      <li><b>Equipment</b><span>${state.data.equipment.filter(item => item.hero === hero.id).length}</span></li>
      <li><b>Skins</b><span>${state.data.skins.filter(skin => skin.hero === hero.id).length}</span></li>
      <li><b>Verification</b><span>${esc(hero.verification || "community-summary")}</span></li>
    </ul>`;
  }

  function renderHeroDetail(hero) {
    document.title = `${hero.name} — PekkaDex Heroes`;
    const tabs = HERO_TABS.map(tab => ({ key: tab, label: titleCase(tab) }));
    $("#heroContent").innerHTML = `
      <div class="hero-detail">
        <a class="hero-back" href="#heroes">${icon("back")} All heroes</a>
        <header class="hero-head">
          <span class="hero-head__art">${artMarkup(hero.art, `${hero.name} portrait`, 320, 320)}</span>
          <div class="hero-head__copy">
            <p class="eyebrow">${esc(hero.role)}</p>
            <h2>${esc(hero.name)}</h2>
            <p class="hero-head__bio">${esc(hero.bio)}</p>
            ${heroFacts(hero)}
            ${hero.notes ? `<p class="verify-notes">${esc(hero.notes)}</p>` : ""}
          </div>
        </header>

        <div class="pdx-tabs hero-tablist" role="tablist" aria-label="Sections for ${esc(hero.name)}">
          ${tabs.map(tab => `
            <button class="pdx-tab" type="button" role="tab"
              id="ht-${esc(hero.id)}-${tab.key}"
              aria-controls="hp-${esc(hero.id)}-${tab.key}"
              aria-selected="${state.heroTab === tab.key}"
              tabindex="${state.heroTab === tab.key ? 0 : -1}"
              data-hero-tab="${tab.key}">${tab.label}</button>`).join("")}
        </div>

        ${tabs.map(tab => `
          <div class="hero-panel" role="tabpanel"
            id="hp-${esc(hero.id)}-${tab.key}"
            aria-labelledby="ht-${esc(hero.id)}-${tab.key}"
            tabindex="0" ${state.heroTab === tab.key ? "" : "hidden"}>
            ${heroPanel(hero, tab.key)}
          </div>`).join("")}
      </div>`;

    if (state.heroTab === "equipment") paintLoadout(hero.id);
  }

  function heroPanel(hero, tab) {
    if (tab === "overview") {
      return `
        <div class="ability-card">
          <h3>Hero ability · ${esc(hero.ability.name)}</h3>
          <p>${esc(hero.ability.text)}</p>
        </div>
        <h3 class="section-title">In this entry</h3>
        <p class="pdx-note">Abilities explains what the hero's ability does. Equipment lists every piece with its per-level wiki table and a two-slot planner. Skins shows the art that ships with the site. Anything the archive could not confirm is labelled instead of guessed.</p>
        <p><button class="pdx-btn pdx-btn--wood" type="button" data-hero-tab="skins">${icon("palette")} See ${esc(hero.name)} skins</button></p>`;
    }
    if (tab === "abilities") {
      return `
        <div class="ability-card">
          <h3>${esc(hero.ability.name)}</h3>
          <p>${esc(hero.ability.text)}</p>
        </div>
        <h3 class="section-title">Equipment that changes the ability</h3>
        <p class="pdx-note">Several pieces of gear trigger or replace part of the ability. Open the Equipment tab to read each one and compare two of them side by side.</p>
        <p><button class="pdx-btn" type="button" data-hero-tab="equipment">Open the equipment tab ${icon("arrow-right")}</button></p>`;
    }
    if (tab === "equipment") {
      return `
        ${plannerMarkup(hero)}
        <div class="eq-grid">
          ${equipmentFor(hero.id).map(item => equipmentCard(item, hero)).join("")}
        </div>`;
    }
    return heroSkins(hero);
  }

  function equipmentFor(heroId) {
    return state.data.equipment.filter(item => item.hero === heroId);
  }

  function heroSkins(hero) {
    const skins = state.data.skins.filter(skin => skin.hero === hero.id);
    if (!skins.length) {
      return `<div class="pdx-empty"><b>No skins listed for ${esc(hero.name)} yet</b>
        <p class="pdx-note">Skin art is added to assets/skins and then regenerated into skins.json.</p></div>`;
    }
    return `
      <p class="pdx-note">Tap a skin for its full art and details. Season, source and price tier come from the community archive and may lag behind the latest in-game release.</p>
      <div class="skin-grid">
        ${skins.map(skin => skinCard(skin, hero)).join("")}
      </div>`;
  }

  /* ------------------------------------------------------------ equipment */
  function levelTable(item) {
    const data = (window.PDX_EQ_LEVELS && window.PDX_EQ_LEVELS.items && window.PDX_EQ_LEVELS.items[item.name]) || null;
    if (!data || !data.rows || !data.rows.length) {
      return `<p class="eq-missing">The per-level table for this piece is not in the wiki extract yet, so only its level range is shown.</p>`;
    }
    const head = data.columns.map(column => `<th scope="col">${esc(column)}</th>`).join("");
    const body = data.rows.map(row => `<tr>${row.map(cell => `<td>${esc(cell)}</td>`).join("")}</tr>`).join("");
    return `<details class="eq-levels">
      <summary>DPS, boosts &amp; ore per level (${data.rows.length} levels)</summary>
      <div class="eq-table-scroll"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>
      <p class="eq-missing">Source: <a href="https://clashofclans.fandom.com/wiki/${encodeURIComponent(item.name.replace(/ /g, "_"))}" target="_blank" rel="noopener noreferrer">Clash of Clans Wiki</a>. A dash means the level costs no ore of that type.</p>
    </details>`;
  }

  /* Ore and Blacksmith facts summed from the wiki level extract. They make
     the card useful for planning, and they are read from data only. */
  function levelFacts(item) {
    const data = window.PDX_EQ_LEVELS && window.PDX_EQ_LEVELS.items
      ? window.PDX_EQ_LEVELS.items[item.name]
      : null;
    const rows = data && Array.isArray(data.rows) ? data.rows : [];
    const columns = data && Array.isArray(data.columns) ? data.columns : [];
    if (!rows.length) return "";
    const toNumber = value => {
      const n = Number(String(value == null ? "" : value).replace(/,/g, ""));
      return Number.isFinite(n) ? n : null;
    };
    const total = name => {
      const i = columns.indexOf(name);
      if (i < 0) return null;
      let sum = null;
      rows.forEach(row => { const n = toNumber(row[i]); if (n != null) sum = (sum || 0) + n; });
      return sum;
    };
    const highest = name => {
      const i = columns.indexOf(name);
      if (i < 0) return null;
      let top = null;
      rows.forEach(row => { const n = toNumber(row[i]); if (n != null && (top == null || n > top)) top = n; });
      return top;
    };
    const fmt = n => Number(n).toLocaleString("en-GB");
    const shiny = total("Shiny Ore");
    const glowy = total("Glowy Ore");
    const smith = highest("Blacksmith Level Required");
    const parts = [];
    parts.push(`<div><dt>Levels</dt><dd>1 to ${esc(item.maxLevel)} · ${Number(item.maxLevel) - 1} upgrades</dd></div>`);
    if (shiny != null) parts.push(`<div><dt>Shiny Ore, all upgrades</dt><dd>${fmt(shiny)}</dd></div>`);
    if (glowy != null) parts.push(`<div><dt>Glowy Ore, all upgrades</dt><dd>${fmt(glowy)}</dd></div>`);
    if (smith != null) parts.push(`<div><dt>Blacksmith level needed</dt><dd>up to ${esc(smith)}</dd></div>`);
    return `<dl class="pdx-facts eq-card__levels">${parts.join("")}</dl>`;
  }

  function equipmentCard(item, hero) {
    const picked = (state.loadout[hero.id] || []).includes(item.id);
    const full = (state.loadout[hero.id] || []).length >= 2 && !picked;
    return `<article class="pdx-card eq-card" data-rarity="${esc(item.rarity)}" data-eq-name="${esc(item.name.toLowerCase())}">
      <span class="pdx-card__media eq-card__media">
        ${artMarkup(item.art, `${item.name} icon`, 240, 180)}
      </span>
      <div class="pdx-card__body">
        <span class="pdx-chip pdx-chip--${item.rarity.toLowerCase()}">${esc(item.rarity)}</span>
        <h3 class="pdx-card__title">${esc(item.name)}</h3>
        <p class="pdx-note">${esc(item.effect.text)}</p>
        <p class="pdx-card__meta">Lv 1–${esc(item.maxLevel)} · ${esc(hero.name)} · ${esc(item.verification || "wiki-checked")}</p>
        ${levelFacts(item)}
        ${levelTable(item)}
        <button class="pdx-btn ${picked ? "" : "pdx-btn--wood"}" type="button"
          data-pick="${esc(item.id)}" data-pick-hero="${esc(hero.id)}"
          aria-pressed="${picked}" ${full ? "disabled" : ""}>
          ${picked ? "In the loadout" : "Add to loadout"}</button>
      </div>
    </article>`;
  }

  function plannerMarkup(hero) {
    return `<section class="planner" aria-labelledby="planner-${esc(hero.id)}">
      <h3 id="planner-${esc(hero.id)}">Loadout planner</h3>
      <p class="pdx-note">Choose two pieces for ${esc(hero.name)}. The panel shows both effects together; it does not add their numbers, because the game's exact stacking is not published here.</p>
      <div class="planner__slots" id="plannerSlots-${esc(hero.id)}"></div>
      <div class="planner__picker" id="plannerPicker-${esc(hero.id)}" hidden></div>
      <div class="planner__out" id="plannerOut-${esc(hero.id)}"></div>
    </section>`;
  }

  function paintLoadout(heroId) {
    const slots = document.getElementById("plannerSlots-" + heroId);
    const out = document.getElementById("plannerOut-" + heroId);
    if (!slots || !out) return;
    const hero = heroById(heroId);
    const picked = (state.loadout[heroId] || []).map(equipmentById).filter(Boolean);

    slots.innerHTML = [0, 1].map(index => {
      const item = picked[index];
      if (!item) {
        return `<div class="planner__slot planner__slot--empty">
          <span>Slot ${index + 1}</span>
          <b>Empty slot</b>
          <span>Choose a compatible piece.</span>
          <button class="pdx-btn pdx-btn--wood pdx-btn--sm" type="button" data-eq-slot="${index}" data-pick-hero="${esc(heroId)}">Choose equipment</button>
        </div>`;
      }
      return `<div class="planner__slot">
        <span>Slot ${index + 1}</span>
        <b>${esc(item.name)}</b>
        <span class="pdx-chip pdx-chip--${item.rarity.toLowerCase()}">${esc(item.rarity)}</span>
        <div class="planner__slot-actions">
          <button class="pdx-btn pdx-btn--wood pdx-btn--sm" type="button" data-eq-slot="${index}" data-pick-hero="${esc(heroId)}">Replace</button>
          <button class="pdx-btn pdx-btn--ghost pdx-btn--sm" type="button" data-pick="${esc(item.id)}" data-pick-hero="${esc(heroId)}">Remove</button>
        </div>
      </div>`;
    }).join("");

    if (!picked.length) {
      out.innerHTML = `<b>Nothing picked yet</b><p class="pdx-note">Add one or two pieces to see their effects listed together.</p>`;
    } else {
      out.innerHTML = `<b>${esc(hero ? hero.name : "Loadout")} · ${picked.length} of 2 pieces</b>
        <ul>${picked.map(item => `<li><b>${esc(item.name)}</b> (${esc(item.rarity)}, Lv 1–${esc(item.maxLevel)}) — ${esc(item.effect.text)}</li>`).join("")}</ul>
        <p class="pdx-note">Both effects belong to the same hero. Effect wording is an archive summary, not a damage formula. Your choice is saved on this device.</p>`;
    }

    $$(".eq-card").forEach(card => {
      const button = $("[data-pick]", card);
      if (!button) return;
      const on = (state.loadout[heroId] || []).includes(button.dataset.pick);
      button.setAttribute("aria-pressed", String(on));
      button.textContent = on ? "In the loadout" : "Add to loadout";
      button.classList.toggle("pdx-btn--wood", !on);
      button.disabled = !on && picked.length >= 2 && state.slotTarget == null;
    });

    paintSlotPicker(heroId);
  }

  function paintSlotPicker(heroId) {
    const picker = document.getElementById("plannerPicker-" + heroId);
    if (!picker) return;
    if (state.slotTarget == null) {
      picker.hidden = true;
      picker.innerHTML = "";
      return;
    }
    const selected = state.loadout[heroId] || [];
    const other = selected.filter((_, index) => index !== state.slotTarget);
    const choices = equipmentFor(heroId);
    picker.hidden = false;
    picker.innerHTML = `<div class="planner__picker-head">
        <b>Choose slot ${state.slotTarget + 1} equipment</b>
        <button class="pdx-btn pdx-btn--wood pdx-btn--sm" type="button" data-eq-cancel data-pick-hero="${esc(heroId)}">Cancel</button>
      </div>
      ${choices.length
        ? `<div class="planner__picker-grid">${choices.map(item => {
            const used = other.includes(item.id);
            return `<button class="planner__picker-item${used ? " is-used" : ""}" type="button"
              data-eq-choose="${esc(item.id)}" data-pick-hero="${esc(heroId)}" ${used ? "disabled" : ""}>
              <b>${esc(item.name)}</b>
              <span>${esc(item.rarity)} · Lv 1–${esc(item.maxLevel)}${used ? " · in the other slot" : ""}</span>
            </button>`;
          }).join("")}</div>`
        : `<p class="pdx-note">No compatible equipment is on file for this hero yet.</p>`}`;
  }

  function chooseSlot(itemId, heroId) {
    const item = equipmentById(itemId);
    if (!item || item.hero !== heroId || state.slotTarget == null) return;
    const list = (state.loadout[heroId] || []).slice();
    const other = list.filter((_, index) => index !== state.slotTarget);
    if (other.includes(itemId)) return;
    list[state.slotTarget] = itemId;
    state.loadout[heroId] = list.filter(Boolean).slice(0, 2);
    state.slotTarget = null;
    saveLoadout();
    paintLoadout(heroId);
    if (state.main === "equipment") renderEquipmentTab();
  }

  function togglePick(itemId, heroId) {
    const list = state.loadout[heroId] || (state.loadout[heroId] = []);
    const index = list.indexOf(itemId);
    if (index >= 0) list.splice(index, 1);
    else if (list.length < 2) list.push(itemId);
    else return;
    if (!list.length) delete state.loadout[heroId];
    state.slotTarget = null;
    saveLoadout();
    paintLoadout(heroId);
    if (state.main === "equipment") renderEquipmentTab();
  }

  window.PDXEquipment = {
    get: heroId => (state.loadout[heroId] || []).slice(),
    set: (heroId, items) => {
      const valid = [];
      (Array.isArray(items) ? items : []).forEach(id => {
        const item = equipmentById(id);
        if (!item || item.hero !== heroId || valid.includes(id)) return;
        valid.push(id);
      });
      if (valid.length) state.loadout[heroId] = valid.slice(0, 2);
      else delete state.loadout[heroId];
      state.slotTarget = null;
      saveLoadout();
      paintLoadout(heroId);
      if (state.main === "equipment") renderEquipmentTab();
    },
    clear: heroId => {
      delete state.loadout[heroId];
      state.slotTarget = null;
      saveLoadout();
      paintLoadout(heroId);
      if (state.main === "equipment") renderEquipmentTab();
    },
    reload: () => { state.loadout = readSavedLoadout(); applyRoute(); }
  };

  function eqFilter(list) {
    const needle = state.eqQuery.trim().toLowerCase();
    return list.filter(item => {
      if (state.eqRarity !== "all" && item.rarity !== state.eqRarity) return false;
      if (!needle) return true;
      return `${item.name} ${item.effect.text} ${item.rarity}`.toLowerCase().includes(needle);
    });
  }

  function renderEqGrid(hero) {
    const grid = $("#eqGrid");
    if (!grid) return;
    /* Every piece is listed, with a labelled silhouette when the art is not on
       file yet, so a hero's full gear list is always readable. */
    const gear = equipmentFor(hero.id);
    const shown = eqFilter(gear);
    grid.innerHTML = shown.length
      ? shown.map(item => equipmentCard(item, hero)).join("")
      : `<div class="pdx-empty"><b>No piece matches that filter</b>
          <p class="pdx-note">Try a shorter search, choose “All rarities”, or pick another hero.</p></div>`;
    const count = $("#eqCount");
    if (count) count.textContent = `${shown.length} of ${gear.length} pieces shown.`;
    paintLoadout(hero.id);
  }

  function renderEquipmentTab() {
    document.title = "Hero Equipment — PekkaDex Heroes";
    const hero = heroById(state.eqHero) || state.data.heroes[0];
    if (!hero) return;
    state.eqHero = hero.id;
    const heroGear = equipmentFor(hero.id);
    const rarities = Array.from(new Set(heroGear.map(item => item.rarity))).sort();
    $("#equipmentContent").innerHTML = `
      <div class="hero-picker" role="group" aria-label="Choose a hero">
        ${state.data.heroes.map(entry => `
          <button class="hero-pick" type="button" data-eq-hero="${esc(entry.id)}"
            aria-pressed="${entry.id === hero.id}">
            ${artMarkup(entry.art, "", 52, 52)}
            <span>${esc(entry.name)}</span>
          </button>`).join("")}
      </div>
      ${plannerMarkup(hero)}
      <div class="eq-tools">
        <label class="pdx-field">
          <span>Search ${esc(hero.name)} gear</span>
          <input class="pdx-input" id="eqSearch" type="search" value="${esc(state.eqQuery)}"
            placeholder="Name, effect or rarity" autocomplete="off" maxlength="50">
        </label>
        <div class="eq-rarity" role="group" aria-label="Filter by rarity">
          <button class="hero-chip" type="button" data-eq-rarity="all" aria-pressed="${state.eqRarity === "all"}">All rarities</button>
          ${rarities.map(rarity => `<button class="hero-chip" type="button" data-eq-rarity="${esc(rarity)}" aria-pressed="${state.eqRarity === rarity}">${esc(rarity)}</button>`).join("")}
        </div>
      </div>
      <p class="pdx-status" id="eqCount" role="status" aria-live="polite"></p>
      <div class="eq-grid" id="eqGrid"></div>`;
    renderEqGrid(hero);
    if (window.pdxHeroExtras) window.pdxHeroExtras.render("loadouts", { hero: hero.id });
  }

  /* ------------------------------------------------------------- cosmetics */
  function uniqueValues(list, key) {
    return Array.from(new Set(list.map(item => item[key]).filter(Boolean))).sort();
  }

  function filterOptions(list) {
    return {
      hero: uniqueValues(list, "hero").filter(id => heroById(id)),
      source: uniqueValues(list, "source"),
      season: uniqueValues(list, "season"),
      rarity: uniqueValues(list, "rarity"),
    };
  }

  function selectMarkup(id, label, allLabel, values, formatter) {
    const options = values.length
      ? values.map(value => `<option value="${esc(value)}">${esc(formatter ? formatter(value) : value)}</option>`).join("")
      : "";
    return `<label class="pdx-field"><span>${esc(label)}</span>
      <select class="pdx-select" id="${id}" ${values.length ? "" : "disabled"}>
        <option value="all">${esc(allLabel)}${values.length ? "" : " (untagged)"}</option>
        ${options}
      </select></label>`;
  }

  function renderFilters(list) {
    const root = $("#skinFilters");
    if (!root) return;
    const options = filterOptions(list);
    const withArt = list.filter(item => item.thumb).length;
    const kind = state.cosmetic === "skins" ? "skin" : "scenery";
    const saved = list.filter(item => state.wishlist.has(kind + ":" + item.id)).length;
    root.innerHTML = `
      <div class="filter-bar__row">
        <label class="pdx-field"><span>Search</span>
          <input class="pdx-input" id="filterQuery" type="search" value="${esc(state.query)}"
            placeholder="${state.cosmetic === "skins" ? "Skin name" : "Scenery name"}" autocomplete="off"
            aria-label="Search ${state.cosmetic === "skins" ? "skins" : "sceneries"} by name">
        </label>
        ${state.cosmetic === "skins" ? selectMarkup("filterHero", "Hero", "All", options.hero, id => (heroById(id) || {}).name || id) : ""}
      </div>
      <div class="filter-bar__row">
        <label class="pdx-check"><input type="checkbox" id="filterArtOnly" ${state.filters.artOnly ? "checked" : ""}> Only entries with art</label>
        <button class="pdx-btn ${state.filters.favoritesOnly ? "" : "pdx-btn--wood"} filter-fav" type="button" data-filter-favorites aria-pressed="${state.filters.favoritesOnly}">
          ${heartMarkup()}<span>Favorites ${saved}</span>
        </button>
        <button class="pdx-btn pdx-btn--wood filter-clear" type="button" data-filter-reset>Clear filters</button>
        <p class="gallery-note">${withArt} of ${list.length} have art on file; the rest keep a labelled silhouette. Filters apply as you type.</p>
      </div>`;

    const map = { filterHero: "hero" };
    Object.keys(map).forEach(id => {
      const node = document.getElementById(id);
      if (node && state.filters[map[id]] !== "all") node.value = state.filters[map[id]];
    });
  }

  function matchesQuery(item) {
    if (!state.query) return true;
    const needle = state.query.toLowerCase();
    return item.name.toLowerCase().includes(needle) ||
      String(item.id).toLowerCase().includes(needle) ||
      (state.cosmetic === "skins" && ((heroById(item.hero) || {}).name || "").toLowerCase().includes(needle));
  }

  function filteredSkins() {
    return state.data.skins.filter(skin =>
      (!state.filters.artOnly || Boolean(skin.thumb)) &&
      (!state.filters.favoritesOnly || state.wishlist.has("skin:" + skin.id)) &&
      (state.filters.hero === "all" || skin.hero === state.filters.hero) &&
      matchesQuery(skin));
  }

  function filteredSceneries() {
    return state.data.sceneries.filter(scenery =>
      (!state.filters.artOnly || Boolean(scenery.thumb)) &&
      (!state.filters.favoritesOnly || state.wishlist.has("scenery:" + scenery.id)) &&
      matchesQuery(scenery));
  }

  async function loadWishlist() {
    const client = window.supabaseClient;
    const user = client ? await client.auth.getSession().then(r => r && r.data && r.data.session && r.data.session.user).catch(() => null) : null;
    if (user) {
      try {
        const { data } = await client.from("hero_wishlist").select("kind,item_id,owned").eq("user_id", user.id);
        state.wishlist = new Set((data || []).filter(r => r.owned).map(r => r.kind + ":" + r.item_id));
      } catch (_) { state.wishlist = new Set(); }
    } else {
      try { state.wishlist = new Set(JSON.parse(localStorage.getItem("pdx.wishlist") || "[]")); }
      catch (_) { state.wishlist = new Set(); }
    }
  }

  async function toggleWishlist(kind, id) {
    const key = kind + ":" + id;
    const nowOwned = !state.wishlist.has(key);
    if (nowOwned) state.wishlist.add(key); else state.wishlist.delete(key);
    const client = window.supabaseClient;
    const user = client ? await client.auth.getSession().then(r => r && r.data && r.data.session && r.data.session.user).catch(() => null) : null;
    if (user) {
      try {
        await client.from("hero_wishlist").upsert(
          { user_id: user.id, kind, item_id: id, owned: nowOwned },
          { onConflict: "user_id,kind,item_id" }
        );
      } catch (_) {}
    } else {
      try { localStorage.setItem("pdx.wishlist", JSON.stringify([...state.wishlist])); } catch (_) {}
    }
    renderCosmetics();
  }

  function thumbFor(item) {
    const small = state.thumbs && state.thumbs[item.id];
    return small ? small.thumb : item.thumb;
  }

  function skinCard(skin, hero) {
    const owner = hero || heroById(skin.hero);
    const owned = state.wishlist.has("skin:" + skin.id);
    return `<button class="pdx-card skin-card" type="button" data-skin="${esc(skin.id)}">
      <span class="pdx-card__media">
        ${artMarkup(thumbFor(skin), `${skin.name} skin art`, 320, 400)}
        <span class="skin-wish" role="button" tabindex="0" data-wishlist="skin" data-wishlist-id="${esc(skin.id)}" aria-pressed="${owned}" aria-label="${owned ? "Remove from favorites" : "Save to favorites"}">${heartMarkup()}</span>
      </span>
      <span class="pdx-card__body">
        <span class="pdx-card__title">${esc(skin.name)}</span>
        <span class="pdx-card__meta">${esc(owner ? owner.name : "")}</span>
      </span>
    </button>`;
  }

  function sceneryCard(scenery) {
    /* The card uses the scenery's own artwork; the in-game screenshot is the
       large view in the lightbox. Entries that only have one of the two say so
       instead of promising a view that is not there. */
    const thumbIsArtwork = scenery.thumb && /icon/i.test(scenery.thumb.split("/").pop());
    const meta = !scenery.thumb ? "No art on file"
      : thumbIsArtwork && scenery.art && scenery.art !== scenery.thumb ? "Artwork + in-game view"
        : thumbIsArtwork ? "Artwork"
          : "In-game view";
    const owned = state.wishlist.has("scenery:" + scenery.id);
    return `<button class="pdx-card scenery-card" type="button" data-scenery="${esc(scenery.id)}">
      <span class="pdx-card__media">
        ${artMarkup(thumbFor(scenery), `${scenery.name} scenery`, 480, 360)}
        <span class="skin-wish" role="button" tabindex="0" data-wishlist="scenery" data-wishlist-id="${esc(scenery.id)}" aria-pressed="${owned}" aria-label="${owned ? "Remove from favorites" : "Save to favorites"}">${heartMarkup()}</span>
      </span>
      <span class="pdx-card__body">
        <span class="pdx-card__title">${esc(scenery.name)}</span>
        <span class="pdx-card__meta">${meta}</span>
      </span>
    </button>`;
  }

  function renderCosmetics() {
    document.title = state.cosmetic === "skins" ? "Hero Skins — PekkaDex Heroes" : "Scenery Shop — PekkaDex Heroes";
    if (state.cosmetic !== "skins") {
      state.filters.hero = "all";
      state.filters.rarity = "all";
    }
    $$("[data-cosmetic]").forEach(tab => {
      const on = tab.dataset.cosmetic === state.cosmetic;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });

    const list = state.cosmetic === "skins" ? state.data.skins : state.data.sceneries;
    const heading = $("#cosmeticsArea .panel-heading h2");
    const kicker = $("#cosmeticsArea .panel-heading .eyebrow");
    if (heading) heading.textContent = state.cosmetic === "skins" ? "Hero Skins" : "Scenery Shop";
    if (kicker) kicker.textContent = state.cosmetic === "skins" ? "PICK A SKIN FOR ITS FULL CARD" : "STEP 1 · PICK A SCENERY";
    renderFilters(list);

    const results = state.cosmetic === "skins" ? filteredSkins() : filteredSceneries();
    const content = $("#cosmeticContent");
    const status = $("#cosmeticStatus");
    const count = $("#cosmeticCount");
    const unit = state.cosmetic === "skins" ? "skin" : "scenery";
    const total = list.length;

    if (count) count.textContent = `${total} ${plural(unit, total)} on file`;
    if (status) {
      status.textContent = results.length === total
        ? `${total} ${plural(unit, total)} shown.`
        : `${results.length} of ${total} ${plural(unit, total)} match.`;
    }

    content.setAttribute("aria-busy", "false");
    if (!results.length) {
      const savedMode = state.filters.favoritesOnly;
      content.innerHTML = `<div class="pdx-empty"><b>${savedMode ? `No saved ${unit}s yet` : "Nothing matches those filters"}</b>
        <p class="pdx-note">${savedMode
          ? `Tap the heart on any ${unit} to save it here. Favorites stay on this device until you sign in.`
          : "Try a shorter search or clear the filters. Every entry here comes from the art that ships with the site."}</p>
        <button class="pdx-btn" type="button" data-filter-reset>${savedMode ? "Show all" : "Clear filters"}</button></div>`;
      return;
    }

    // Entries without art: keep them out of the main grid and tucked into a
    // collapsed "More coming soon" list (name only, no silhouette, no badge).
    const comingSoon = state.filters.artOnly
      ? list.filter(item => !item.thumb && matchesQuery(item) &&
          (!state.filters.favoritesOnly || state.wishlist.has((state.cosmetic === "skins" ? "skin:" : "scenery:") + item.id)) &&
          (state.cosmetic === "skins"
            ? (state.filters.hero === "all" || item.hero === state.filters.hero) &&
              (state.filters.source === "all" || item.source === state.filters.source) &&
              (state.filters.season === "all" || item.season === state.filters.season) &&
              (state.filters.rarity === "all" || item.rarity === state.filters.rarity)
            : (state.filters.source === "all" || item.source === state.filters.source) &&
              (state.filters.season === "all" || item.season === state.filters.season)))
      : [];

    const mainGrid = results.length
      ? (state.cosmetic === "skins"
          ? `<div class="skin-grid">${results.map(skin => skinCard(skin)).join("")}</div>`
          : `<div class="scenery-grid">${results.map(sceneryCard).join("")}</div>`)
      : `<div class="pdx-empty"><b>Nothing with art matches those filters</b>
          <p class="pdx-note">Try a shorter search or clear the filters.</p></div>`;

    const comingSoonBlock = comingSoon.length
      ? `<details class="coming-soon">
           <summary>More coming soon (${comingSoon.length})</summary>
           <ul class="coming-soon__list">${comingSoon.map(item => `<li>${esc(item.name)}</li>`).join("")}</ul>
         </details>`
      : "";

    content.innerHTML = mainGrid + comingSoonBlock;
  }

  /* ---------------------------------------------------------- dialogs */
  let lastFocus = null;

  function openDialog(el, focusSelector) {
    lastFocus = document.activeElement;
    el.hidden = false;
    document.body.style.overflow = "hidden";
    const target = el.querySelector(focusSelector);
    if (target) target.focus();
  }

  function closeDialog(el) {
    if (!el || el.hidden) return;
    el.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  }

  function openSkin(skinId) {
    const skin = state.data.skins.find(entry => entry.id === skinId);
    if (!skin) return;
    const hero = heroById(skin.hero);
    $("#skinSheetTitle").textContent = skin.name;
    $("#skinSheetBody").innerHTML = `
      <div class="pdx-sheet__art">${artMarkup(skin.art, `${skin.name} full art`, 480, 360)}</div>
      <dl class="pdx-facts">
        <div><dt>Hero</dt><dd>${esc(hero ? hero.name : "Unknown")}</dd></div>
        <div><dt>Release date</dt><dd>${esc(skin.released || "Not on file yet")}</dd></div>
        <div><dt>Season</dt><dd>${esc(skin.season || "Not listed yet")}</dd></div>
        <div><dt>Price</dt><dd>${esc(skin.priceTier || "Not listed yet")}</dd></div>
        <div><dt>How to get it</dt><dd>${esc(skin.source || skin.obtainable || "Not listed yet")}</dd></div>
        <div><dt>Availability</dt><dd>${esc(skin.obtainable || skin.availability || "Not listed yet — check the in-game shop for current availability")}</dd></div>
        <div><dt>Rarity</dt><dd>${esc(skin.rarity || "Not listed yet")}</dd></div>
        <div><dt>Verification</dt><dd>${esc(skin.verification || "art-only")} · ${skin.verified ? "verified" : "not independently verified"} · checked ${esc(skin.lastChecked || state.meta.verifiedOn || "not recorded")}</dd></div>
      </dl>
      <p class="pdx-note">In-game price varies by region. This archive never links to a purchase: open the game's own shop to see today's offer.</p>
      <button class="pdx-btn pdx-btn--wood" type="button" data-close-sheet style="justify-self:start">Back to skins</button>`;
    openDialog($("#skinSheet"), ".pdx-sheet__bar [data-close-sheet]");
  }

  function openScenery(sceneryId) {
    const scenery = state.data.sceneries.find(entry => entry.id === sceneryId);
    if (!scenery) return;
    $("#sceneryTitle").textContent = scenery.name;
    $("#sceneryArt").innerHTML = artMarkup(scenery.art, `${scenery.name} full preview`, 1200, 800);
    const cardArt = scenery.thumb && scenery.art && scenery.thumb !== scenery.art
      ? `<figure class="scenery-detail__art">
          <img src="${esc(scenery.thumb)}" alt="${esc(scenery.name)} card artwork" width="96" height="96" loading="lazy" decoding="async">
          <figcaption>Card artwork</figcaption>
        </figure>`
      : "";
    $("#sceneryDetails").innerHTML = `
      ${cardArt}
      <p><b>Release date:</b> ${esc(scenery.released || "Not on file yet")} · <b>Season:</b> ${esc(scenery.season || "Not listed yet")}</p>
      <p><b>Price:</b> ${esc(scenery.priceTier || "Not listed yet")} · <b>Source:</b> ${esc(scenery.source || "Not listed yet")}</p>
      <p><b>Verification:</b> ${esc(scenery.verification || "art-only")} · ${scenery.verified ? "verified" : "not independently verified"} · checked ${esc(scenery.lastChecked || state.meta.verifiedOn || "not recorded")}</p>
      <p>In-game price varies by region, and sceneries rotate in and out of the shop.</p>
      <button class="pdx-btn pdx-btn--wood" type="button" data-close-scenery>Back to Scenery Shop</button>`;
    openDialog($("#sceneryView"), "[data-close-scenery]");
  }

  function trapFocus(event) {
    if (event.key !== "Tab") return;
    const dialog = $(".pdx-sheet:not([hidden]) .pdx-sheet__panel, .pdx-lightbox:not([hidden]) .pdx-lightbox__panel");
    if (!dialog) return;
    const focusable = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', dialog)
      .filter(node => !node.disabled && node.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  /* ------------------------------------------------------------- events */
  function bind() {
    document.addEventListener("click", event => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const retry = target.closest("[data-retry]");
      if (retry) { loadAll(); return; }

      const main = target.closest("[data-main]");
      if (main) {
        go(main.dataset.main === "cosmetics" ? "cosmetics/" + state.cosmetic : main.dataset.main);
        refocus("#tab-" + main.dataset.main);
        return;
      }

      const cosmetic = target.closest("[data-cosmetic]");
      if (cosmetic) {
        go("cosmetics/" + cosmetic.dataset.cosmetic);
        refocus("#tab-" + cosmetic.dataset.cosmetic);
        return;
      }

      const heroTab = target.closest("[data-hero-tab]");
      if (heroTab) {
        go(`hero/${state.heroId}/${heroTab.dataset.heroTab}`);
        refocus(`#ht-${state.heroId}-${heroTab.dataset.heroTab}`);
        return;
      }

      const eqHero = target.closest("[data-eq-hero]");
      if (eqHero) { state.slotTarget = null; state.eqQuery = ""; state.eqRarity = "all"; go("equipment/" + eqHero.dataset.eqHero); return; }

      const eqRarity = target.closest("[data-eq-rarity]");
      if (eqRarity) {
        state.eqRarity = eqRarity.dataset.eqRarity;
        $$("[data-eq-rarity]").forEach(button => {
          button.setAttribute("aria-pressed", String(button.dataset.eqRarity === state.eqRarity));
        });
        const hero = heroById(state.eqHero) || state.data.heroes[0];
        if (hero) renderEqGrid(hero);
        return;
      }

      const eqSlot = target.closest("[data-eq-slot]");
      if (eqSlot) {
        const heroId = eqSlot.dataset.pickHero || state.eqHero || state.heroId;
        if (heroId) {
          state.slotTarget = Number(eqSlot.dataset.eqSlot);
          paintLoadout(heroId);
          const picker = document.getElementById("plannerPicker-" + heroId);
          if (picker) picker.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
        return;
      }

      const eqChoose = target.closest("[data-eq-choose]");
      if (eqChoose) {
        const heroId = eqChoose.dataset.pickHero || state.eqHero || state.heroId;
        if (heroId) chooseSlot(eqChoose.dataset.eqChoose, heroId);
        return;
      }

      const eqCancel = target.closest("[data-eq-cancel]");
      if (eqCancel) {
        const heroId = eqCancel.dataset.pickHero || state.eqHero || state.heroId;
        state.slotTarget = null;
        if (heroId) paintLoadout(heroId);
        return;
      }

      const pick = target.closest("[data-pick]");
      if (pick) {
        const heroId = pick.dataset.pickHero || state.eqHero || state.heroId;
        if (heroId) togglePick(pick.dataset.pick, heroId);
        return;
      }

      const wish = target.closest("[data-wishlist]");
      if (wish) { event.stopPropagation(); toggleWishlist(wish.dataset.wishlist, wish.dataset.wishlistId); return; }

      const skin = target.closest("[data-skin]");
      if (skin) { openSkin(skin.dataset.skin); return; }

      const scenery = target.closest("[data-scenery]");
      if (scenery) { openScenery(scenery.dataset.scenery); return; }

      if (target.closest("[data-close-sheet]")) { closeDialog($("#skinSheet")); return; }
      if (target.closest("[data-close-scenery]")) { closeDialog($("#sceneryView")); return; }

      if (target.closest("[data-filter-favorites]")) {
        state.filters.favoritesOnly = !state.filters.favoritesOnly;
        renderCosmetics();
        return;
      }

      if (target.closest("[data-filter-reset]")) {
        state.query = "";
        state.filters = { hero: "all", artOnly: true, favoritesOnly: false };
        renderCosmetics();
        return;
      }

      const heroTarget = target.closest("[data-hero-target]");
      if (heroTarget) {
        state.heroTarget = heroTarget.dataset.heroTarget;
        renderHeroIndexOnly();
        return;
      }
    });

    document.addEventListener("input", event => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement)) return;
      if (input.id === "heroSearch") {
        state.heroQuery = input.value;
        renderHeroIndexOnly();
        return;
      }
      if (input.id === "eqSearch") {
        state.eqQuery = input.value;
        const pos = input.selectionStart;
        const hero = heroById(state.eqHero) || state.data.heroes[0];
        if (hero) renderEqGrid(hero);
        const again = $("#eqSearch");
        if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (_) {} }
        return;
      }
      if (input.id !== "filterQuery") return;
      state.query = input.value.trim();
      const pos = input.selectionStart;
      renderGalleryOnly();
      const again = $("#filterQuery");
      if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (_) { /* search inputs reject the range */ } }
    });

    document.addEventListener("change", event => {
      const select = event.target;
      if (select instanceof HTMLInputElement && select.id === "filterArtOnly") {
        state.filters.artOnly = select.checked;
        renderGalleryOnly();
        return;
      }
      if (!(select instanceof HTMLSelectElement)) return;
      const map = { filterHero: "hero" };
      const key = map[select.id];
      if (!key) return;
      state.filters[key] = select.value;
      renderGalleryOnly();
    });

    document.addEventListener("keydown", event => {
      const wish = event.target instanceof Element ? event.target.closest("[data-wishlist]") : null;
      if (wish && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        event.stopPropagation();
        toggleWishlist(wish.dataset.wishlist, wish.dataset.wishlistId);
        return;
      }
      if (event.key === "Escape") {
        if (!$("#skinSheet").hidden) { closeDialog($("#skinSheet")); return; }
        if (!$("#sceneryView").hidden) { closeDialog($("#sceneryView")); return; }
        /* Escape also leaves a hero detail view, the same as the back link. */
        if (state.heroId) { go("heroes"); return; }
      }
      trapFocus(event);

      const tab = event.target instanceof Element ? event.target.closest('[role="tab"]') : null;
      if (!tab) return;
      const list = tab.closest('[role="tablist"]');
      if (!list) return;
      const tabs = $$('[role="tab"]', list).filter(node => !node.disabled);
      const index = tabs.indexOf(tab);
      if (index < 0) return;
      const keys = ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp", "Home", "End"];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      tabs[next].focus();
      tabs[next].click();
    });

    window.addEventListener("hashchange", () => {
      const before = state.heroId;
      applyRoute();
      if (state.heroId && state.heroId !== before) {
        const panel = $("#heroContent");
        if (panel) panel.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      }
    });
  }

  /* Tabs are re-created on every render, so put the keyboard focus back on the
     tab the user just chose. */
  function refocus(selector) {
    window.requestAnimationFrame(() => {
      const node = document.querySelector(selector);
      if (node) node.focus({ preventScroll: true });
    });
  }

  /* Re-renders only the results grid so the search field keeps focus while typing. */
  function renderGalleryOnly() {
    const list = state.cosmetic === "skins" ? state.data.skins : state.data.sceneries;
    const results = state.cosmetic === "skins" ? filteredSkins() : filteredSceneries();
    const content = $("#cosmeticContent");
    const status = $("#cosmeticStatus");
    const unit = state.cosmetic === "skins" ? "skin" : "scenery";
    if (status) {
      status.textContent = results.length === list.length
        ? `${list.length} ${plural(unit, list.length)} shown.`
        : `${results.length} of ${list.length} ${plural(unit, list.length)} match.`;
    }
    if (!content) return;
    content.innerHTML = results.length
      ? (state.cosmetic === "skins"
        ? `<div class="skin-grid">${results.map(skin => skinCard(skin)).join("")}</div>`
        : `<div class="scenery-grid">${results.map(sceneryCard).join("")}</div>`)
      : `<div class="pdx-empty"><b>${state.filters.favoritesOnly ? `No saved ${unit}s yet` : "Nothing matches those filters"}</b>
          <p class="pdx-note">${state.filters.favoritesOnly ? `Tap the heart on any ${unit} to save it here.` : "Try a shorter search or clear the filters."}</p>
          <button class="pdx-btn" type="button" data-filter-reset>${state.filters.favoritesOnly ? "Show all" : "Clear filters"}</button></div>`;
  }

  function init() {
    bind();
    applyRoute();
    loadAll();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
