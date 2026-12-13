/* PekkaDex — Heroes Encyclopedia extras (heroes.html)
   Two lazily-loaded tabs that sit beside Heroes / Equipment / Cosmetics:

     #equipment[/hero-id]  the saved loadout list and the suggested pairs. This
                           block now lives inside the Equipment tab, under the
                           gear cards; heroes.js calls render() for it.
     #pets                 Pet House facts, the pet list, levels and pairings
     #guides[/topic]       supercharge, squads and Blacksmith notes

   heroes.js owns the tab routing and calls window.pdxHeroExtras.render() once
   a tab is open. Each tab fetches its JSON on first use and caches it, so the
   main encyclopedia load is unchanged. Every JSON value is escaped. */
(() => {
  "use strict";

  const esc = value => String(value == null ? "" : value)
    .replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const SPRITE = "./assets/icons/icons.svg";
  const icon = name => `<svg class="pdx-ico" aria-hidden="true" focusable="false"><use href="${SPRITE}#i-${name}"></use></svg>`;

  const cache = new Map();
  async function fetchJSON(path) {
    if (!cache.has(path)) {
      cache.set(path, fetch(path, { cache: "no-cache" }).then(response => {
        if (!response.ok) throw new Error(`${path} answered ${response.status}`);
        return response.json();
      }));
    }
    return cache.get(path);
  }

  const state = {
    tab: null,
    hero: null,
    topic: null,
    pending: {},
    failed: {},
    loadoutEditId: null,
    loadoutMessage: "",
    petsQuery: "",
    petsHero: "all",
    petsFavoritesOnly: false,
    petCosts: null,
    petCostsPending: null,
  };

  const HERO_ORDER = ["barbarian-king", "archer-queen", "grand-warden", "royal-champion", "minion-prince", "dragon-duke"];

  const SAVED_LOADOUTS_KEY = "pdx.loadouts.v1";
  const MAX_SAVED_LOADOUTS = 60;
  function readSavedLoadouts(itemById) {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVED_LOADOUTS_KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      const seen = new Set();
      return raw.map((entry, index) => {
        if (!entry || typeof entry !== "object") return null;
        const id = String(entry.id || "").slice(0, 80) || `loadout-${index}`;
        if (seen.has(id)) return null;
        const hero = String(entry.hero || "");
        const name = String(entry.name || "").trim().slice(0, 60);
        const items = Array.isArray(entry.items) ? entry.items : [];
        if (!name || !HERO_ORDER.includes(hero)) return null;
        const cleanItems = [];
        items.forEach(itemId => {
          const item = itemById.get(String(itemId));
          if (!item || item.hero !== hero || cleanItems.includes(item.id)) return;
          cleanItems.push(item.id);
        });
        if (!cleanItems.length) return null;
        seen.add(id);
        return { id, name, hero, items: cleanItems.slice(0, 2), favorite: Boolean(entry.favorite), createdAt: entry.createdAt || null };
      }).filter(Boolean).slice(0, MAX_SAVED_LOADOUTS);
    } catch (_) { return []; }
  }
  function writeSavedLoadouts(list) {
    try { localStorage.setItem(SAVED_LOADOUTS_KEY, JSON.stringify(list.slice(0, MAX_SAVED_LOADOUTS))); }
    catch (_) { /* storage can be blocked */ }
  }
  function newLoadoutId() {
    return "loadout-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  const PET_FAV_KEY = "pdx.petFavorites";
  function readPetFavorites() {
    try {
      const raw = JSON.parse(localStorage.getItem(PET_FAV_KEY) || "[]");
      return new Set(Array.isArray(raw) ? raw.filter(id => typeof id === "string").slice(0, 100) : []);
    } catch (_) { return new Set(); }
  }
  function writePetFavorites(set) {
    try { localStorage.setItem(PET_FAV_KEY, JSON.stringify([...set])); } catch (_) {}
  }

  function panel(tab) {
    return document.getElementById(`${tab}Content`);
  }

  function skeleton(tab) {
    const node = panel(tab);
    if (!node) return;
    node.innerHTML = `<div class="pdx-grid extras-grid" aria-hidden="true">
      ${Array.from({ length: 3 }, () => '<div class="pdx-skeleton"></div>').join("")}
    </div>`;
  }

  function errorBox(tab, message) {
    const node = panel(tab);
    if (!node) return;
    node.innerHTML = `<div class="pdx-empty"><b>This tab could not load</b>
      <p class="pdx-note">${esc(message)}</p>
      <button class="pdx-btn" type="button" data-extras-retry data-extras-tab="${esc(tab)}">Try again</button></div>`;
  }

  function chip(text, gold) {
    return `<span class="pdx-chip${gold ? " pdx-chip--gold" : ""}">${esc(text)}</span>`;
  }

  /* ------------------------------------------------------------- loadouts */
  async function renderLoadouts(heroId) {
    const node = panel("loadouts");
    if (!node) return;
    if (!cache.has("loadouts:index")) {
      if (state.pending.loadouts) return;
      state.pending.loadouts = true;
      skeleton("loadouts");
      try {
        const [loadouts, heroes, equipment] = await Promise.all([
          fetchJSON("./assets/data/loadouts.json"),
          fetchJSON("./assets/data/heroes.json"),
          fetchJSON("./assets/data/equipment.json"),
        ]);
        cache.set("loadouts:index", { loadouts, heroes, equipment });
      } catch (error) {
        state.failed.loadouts = error;
        errorBox("loadouts", "The loadout data did not answer. Check your connection and retry.");
        return;
      } finally {
        state.pending.loadouts = false;
      }
    }
    const index = cache.get("loadouts:index");
    if (!index) return;
    const { loadouts, heroes, equipment } = index;
    const heroList = (heroes.heroes || []).filter(hero => HERO_ORDER.includes(hero.id) || (heroes.heroes || []).length <= 6);
    const entries = loadouts.loadouts || [];
    const wanted = heroId && entries.some(entry => entry.hero === heroId)
      ? heroId
      : (entries[0] || {}).hero || (heroList[0] || {}).id;
    state.hero = wanted;
    const hero = heroList.find(item => item.id === wanted) || heroList[0] || null;
    const items = new Map((equipment.equipment || []).map(item => [item.id, item]));
    const saved = readSavedLoadouts(items);
    const editing = state.loadoutEditId ? saved.find(entry => entry.id === state.loadoutEditId) : null;
    const draftHero = editing ? editing.hero : wanted;
    const draftItems = editing ? editing.items : [];
    const heroName = id => (heroList.find(item => item.id === id) || {}).name || id;
    const itemName = id => (items.get(id) || {}).name || id;
    const options = (heroIdValue, selected) => `<option value="">Empty slot</option>` +
      (equipment.equipment || []).filter(item => item.hero === heroIdValue)
        .map(item => `<option value="${esc(item.id)}"${item.id === selected ? " selected" : ""}>${esc(item.name)} · ${esc(item.rarity)}</option>`).join("");

    const heroPicks = heroList.map(entry => `
      <button class="loadout-pick${entry.id === wanted ? " is-on" : ""}" type="button" role="tab" aria-selected="${entry.id === wanted}" data-loadout-hero="${esc(entry.id)}">
        <img src="${esc(entry.art)}" alt="" width="56" height="56" loading="lazy" decoding="async">
        <span>${esc(entry.name)}</span>
      </button>`).join("");

    const savedCards = saved.length ? saved.map(entry => {
      const heroEntry = heroList.find(item => item.id === entry.hero);
      return `<article class="pdx-card saved-loadout${entry.favorite ? " is-favorite" : ""}">
        <div class="pdx-card__body">
          <div class="loadout-card__chips">${chip(heroEntry ? heroEntry.name : entry.hero, true)}${entry.favorite ? chip("Favorite") : ""}</div>
          <h3 class="pdx-card__title">${esc(entry.name)}</h3>
          <p class="pdx-note">${entry.items.map(id => esc(itemName(id))).join(" + ")}</p>
          <div class="loadout-card__actions">
            <button class="pdx-btn pdx-btn--sm" type="button" data-loadout-apply="${esc(entry.id)}">Use this loadout</button>
            <button class="pdx-btn pdx-btn--wood pdx-btn--sm" type="button" data-loadout-edit="${esc(entry.id)}">Edit</button>
            <button class="pdx-btn pdx-btn--wood pdx-btn--sm" type="button" data-loadout-duplicate="${esc(entry.id)}">Duplicate</button>
            <button class="pdx-btn pdx-btn--ghost pdx-btn--sm" type="button" data-loadout-favorite="${esc(entry.id)}" aria-pressed="${entry.favorite}">${entry.favorite ? "★ Favorited" : "☆ Favorite"}</button>
            <button class="pdx-btn pdx-btn--ghost pdx-btn--sm" type="button" data-loadout-delete="${esc(entry.id)}">Delete</button>
          </div>
        </div>
      </article>`;
    }).join("") : `<div class="pdx-empty"><b>No saved loadouts yet</b><p class="pdx-note">Build one with the two slots above. Saved loadouts stay in this browser.</p></div>`;

    const suggested = entries.filter(entry => entry.hero === wanted).map(entry => {
      const arts = (entry.items || []).map(id => {
        const item = items.get(id);
        return item
          ? `<figure class="loadout-art">
               <img src="${esc(item.art)}" alt="${esc(item.name)}" width="120" height="120" loading="lazy" decoding="async">
               <figcaption>${esc(item.name)}</figcaption>
             </figure>`
          : "";
      }).join("");
      return `<article class="pdx-card loadout-card">
        <div class="loadout-card__arts">${arts}</div>
        <div class="pdx-card__body">
          <div class="loadout-card__chips">${chip("Suggestion")}${hero ? chip(hero.name, true) : ""}</div>
          <h3 class="pdx-card__title">${esc(entry.name)}</h3>
          <p class="loadout-card__best"><b>Best attack:</b> ${esc(entry.attack || entry.bestFor)}</p>
          <p class="loadout-card__best"><b>Best for:</b> ${esc(entry.bestFor)}</p>
          <p class="pdx-note">${esc(entry.reason)}</p>
          <div class="loadout-card__actions">
            <button class="pdx-btn pdx-btn--sm" type="button" data-loadout-use-suggested="${esc(entry.id)}">Use this loadout</button>
            ${entry.guide ? `<a class="pdx-btn pdx-btn--wood pdx-btn--sm" href="./attack-guides.html#guide-${encodeURIComponent(entry.guide)}">Read the attack guide</a>` : ""}
          </div>
          ${entry.notes ? `<p class="loadout-card__flag"><span class="pdx-note">Community note</span> <span>${esc(entry.notes)}</span></p>` : ""}
        </div>
      </article>`;
    }).join("");

    node.innerHTML = `
      <section class="pdx-panel loadout-manager" aria-labelledby="loadoutManagerTitle">
        <div class="loadout-manager__head">
          <div><p class="eyebrow">MY LOADOUTS</p><h3 id="loadoutManagerTitle">Build and save a two-slot loadout</h3></div>
          <p class="pdx-note">Saved in this browser. It uses the same two slots as the planner above.</p>
        </div>
        <form class="loadout-form" id="pdxLoadoutForm">
          <input type="hidden" id="pdxLoadoutEditId" value="${editing ? esc(editing.id) : ""}">
          <label class="pdx-field"><span>Loadout name</span><input class="pdx-input" id="pdxLoadoutName" maxlength="60" value="${editing ? esc(editing.name) : ""}" placeholder="e.g. Queen Charge War"></label>
          <label class="pdx-field"><span>Hero</span><select class="pdx-select" id="pdxLoadoutHero">${heroList.map(entry => `<option value="${esc(entry.id)}"${entry.id === draftHero ? " selected" : ""}>${esc(entry.name)}</option>`).join("")}</select></label>
          <label class="pdx-field"><span>Slot 1</span><select class="pdx-select" id="pdxLoadoutSlot1">${options(draftHero, draftItems[0])}</select></label>
          <label class="pdx-field"><span>Slot 2</span><select class="pdx-select" id="pdxLoadoutSlot2">${options(draftHero, draftItems[1])}</select></label>
          <div class="loadout-form__actions">
            <button class="pdx-btn" type="submit">${editing ? "Save changes" : "Save loadout"}</button>
            <button class="pdx-btn pdx-btn--wood" type="button" data-loadout-clear>Clear form</button>
          </div>
          <p class="pdx-note" id="pdxLoadoutMessage" role="status" aria-live="polite">${esc(state.loadoutMessage || "")}</p>
        </form>
        <div class="pdx-grid extras-grid extras-grid--loadouts">${savedCards}</div>
      </section>

      <h3 class="extras-subhead">Suggested pairs for ${esc(hero ? hero.name : "this hero")}</h3>
      <p class="pdx-note">Pick a hero to see suggested two-piece pairs. These are opinions about what a pair is good for, not a tier list, and they use only the equipment that has an entry in this archive.</p>
      <div class="loadout-picker" role="tablist" aria-label="Choose a hero">${heroPicks}</div>
      <div class="pdx-grid extras-grid extras-grid--loadouts">${suggested || `<div class="pdx-empty"><b>No suggested loadouts for that hero yet</b><p class="pdx-note">The loadout file has no suggestions for this hero.</p></div>`}</div>
      <p class="pdx-note">${esc(loadouts.note || "")}</p>`;
    state.loadoutMessage = "";
  }

  /* ----------------------------------------------------------------- pets */
  /* Per-level Dark Elixir cost and time lives in its own file. It is fetched
     only when a pet card's cost block is opened, so the first paint of the
     Pets tab stays light on a phone. */
  function loadPetCosts() {
    if (state.petCosts) return Promise.resolve(state.petCosts);
    if (!state.petCostsPending) {
      state.petCostsPending = fetchJSON("./assets/data/pet-levels.json")
        .then(data => { state.petCosts = data; return data; })
        .catch(() => null);
    }
    return state.petCostsPending;
  }

  async function paintPetCosts(box) {
    if (!box || box.dataset.loaded) return;
    box.dataset.loaded = "1";
    const body = box.querySelector("[data-pet-costs-body]");
    if (!body) return;
    const data = await loadPetCosts();
    const petId = box.dataset.petCosts;
    const entry = data && data.items ? data.items[petId] : null;
    if (!entry || !Array.isArray(entry.rows) || !entry.rows.length) {
      box.dataset.loaded = "";
      body.innerHTML = `<p class="pdx-note">The cost table did not load. Check your connection and open this again.</p>`;
      return;
    }
    const rows = entry.rows.map(row => `<tr><td>${esc(row[0])}</td><td>${esc(row[1])}</td><td>${esc(row[2])}</td></tr>`).join("");
    /* The total is the sum of the rows above, not a separate number. */
    const number = value => Number(String(value == null ? "" : value).replace(/[^\d]/g, "")) || 0;
    const hours = value => {
      const text = String(value == null ? "" : value);
      const days = text.match(/(\d+)\s*d/i);
      const rest = text.match(/(\d+)\s*h/i);
      return (days ? Number(days[1]) * 24 : 0) + (rest ? Number(rest[1]) : 0);
    };
    const totalCost = entry.rows.reduce((sum, row) => sum + number(row[1]), 0);
    const totalHours = entry.rows.reduce((sum, row) => sum + hours(row[2]), 0);
    const totalDays = Math.floor(totalHours / 24);
    const totalRest = totalHours % 24;
    const totalTime = totalDays
      ? `${totalDays}d${totalRest ? " " + totalRest + "h" : ""}`
      : `${totalRest}h`;
    body.innerHTML = `<div class="tool-table-wrap">
        <table class="pet-costs__table">
          <thead><tr><th scope="col">Level</th><th scope="col">Dark Elixir</th><th scope="col">Time</th></tr></thead>
          <tbody>${rows}</tbody>
          <tfoot><tr class="pet-costs__total">
            <th scope="row">Total to level ${esc(entry.maxLevel)}</th>
            <td>${esc(totalCost.toLocaleString("en-GB"))}</td>
            <td>${esc(totalTime)}</td>
          </tr></tfoot>
        </table>
      </div>
      <p class="pdx-note">Level 1 unlocks the pet and costs nothing. The total is the sum of the rows above. Community data, not checked in the game.</p>`;
  }

  async function renderPets() {
    const node = panel("pets");
    if (!node) return;
    if (!cache.has("pets:index")) {
      if (state.pending.pets) return;
      state.pending.pets = true;
      skeleton("pets");
      try {
        const [pets, heroes] = await Promise.all([
          fetchJSON("./assets/data/pets.json?v=6d3a1baa"),
          fetchJSON("./assets/data/heroes.json"),
        ]);
        cache.set("pets:index", { pets, heroes });
      } catch (error) {
        state.failed.pets = error;
        errorBox("pets", "The pet data did not answer. Check your connection and retry.");
        return;
      } finally {
        state.pending.pets = false;
      }
    }
    const index = cache.get("pets:index");
    if (!index) return;
    const { pets, heroes } = index;
    const house = pets.petHouse || {};
    const levels = (house.maxLevelByTh || []).map(row => `
      <div><dt>Town Hall ${esc(row.th)}</dt><dd>Pet House level ${esc(row.maxLevel)}</dd></div>`).join("");
    const houseFacts = (house.facts || []).map(fact => `
      <li><b>${esc(fact.label)}</b><span>${esc(fact.text)}</span></li>`).join("");

    const statLine = (label, value) => value
      ? `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`
      : "";
    const heroName = id => {
      const hero = (heroes.heroes || []).find(item => item.id === id);
      return hero ? hero.name : id;
    };

    const allPets = pets.pets || [];
    /* Level caps differ per pet: group them so the page states the rule once. */
    const petCapsLine = () => {
      const groups = new Map();
      allPets.forEach(pet => {
        const cap = pet.levels && pet.levels.max;
        if (!cap) return;
        if (!groups.has(cap)) groups.set(cap, []);
        groups.get(cap).push(pet.name);
      });
      if (!groups.size) return "";
      return "Level caps: " + [...groups.entries()]
        .sort((a, b) => a[0] - b[0])
        .map(([cap, names]) => `level ${cap} for ${names.join(", ")}`)
        .join("; ") + ".";
    };
    const favorites = readPetFavorites();
    const heroFilter = state.petsHero || "all";
    const needle = String(state.petsQuery || "").trim().toLowerCase();
    const filteredPets = allPets.filter(pet => {
      if (state.petsFavoritesOnly && !favorites.has(pet.id)) return false;
      if (heroFilter !== "all" && !(pet.recommendedHeroes || []).includes(heroFilter)) return false;
      if (!needle) return true;
      return [pet.name, pet.description, pet.unlock, pet.specialAbility, pet.preferredTarget, pet.targets, pet.attackType]
        .filter(Boolean).join(" ").toLowerCase().includes(needle);
    });
    const petHeroOptions = (heroes.heroes || []).map(hero => `<option value="${esc(hero.id)}"${hero.id === heroFilter ? " selected" : ""}>${esc(hero.name)}</option>`).join("");
    const petTools = `<div class="pet-tools">
      <label class="pdx-field"><span>Search pets</span><input class="pdx-input" id="petQuery" type="search" maxlength="50" value="${esc(state.petsQuery)}" placeholder="Name, ability, target…" autocomplete="off"></label>
      <label class="pdx-field"><span>Recommended hero</span><select class="pdx-select" id="petHero"><option value="all">Any hero</option>${petHeroOptions}</select></label>
      <label class="pdx-check"><input type="checkbox" id="petFavOnly"${state.petsFavoritesOnly ? " checked" : ""}> Saved only</label>
      <button class="pdx-btn pdx-btn--wood" type="button" id="petClear">Clear filters</button>
    </div>`;

    /* Stacked cards instead of a five-column table: on a 360px phone the
       Details column used to be pushed off the edge of the screen. */
    const cards = filteredPets.map(pet => `
      <article class="pdx-card pet-card">
        ${pet.art
          ? `<span class="pdx-card__media pet-card__art">
               <img src="${esc(pet.art)}" alt="${esc(pet.name)} pet art" width="220" height="220" loading="lazy" decoding="async">
             </span>`
          : `<span class="pdx-card__media pet-card__art pet-card__art--empty" aria-hidden="true">${esc(pet.name.charAt(0))}</span>`}
        <div class="pdx-card__body">
          <p class="pdx-card__meta">Pet ${esc(pet.order)} · ${esc(pet.unlock)}${pet.levels && pet.levels.max ? ` · Max level ${esc(pet.levels.max)}` : ""}</p>
          <h3 class="pdx-card__title">${esc(pet.name)}</h3>
          <p class="pdx-note pet-card__desc">${esc(pet.description || "")}</p>
          <dl class="pdx-facts pet-card__stats">
            ${statLine("Preferred target", pet.preferredTarget)}
            ${statLine("Targets", pet.targets)}
            ${statLine("Attack", pet.attackType)}
            ${statLine("Hitpoints", pet.hitpoints)}
            ${statLine("Damage", pet.damage)}
            ${statLine("Speed", pet.speed)}
            ${statLine("Special", pet.specialAbility)}
          </dl>
          ${pet.levels && pet.levels.max
            ? `<dl class="pdx-facts pet-card__levels">
                 ${statLine("Levels", `1 to ${pet.levels.max}`)}
                 ${statLine("Upgrades to max", String(pet.levels.upgradesToMax))}
                 ${statLine("Upgrades per level", String(pet.levels.upgradesPerLevel || 1))}
                 ${statLine("Upgrade cost", pet.levels.resource)}
                 ${statLine("Needs", pet.levels.gatedBy)}
               </dl>
               <p class="pdx-note">Level data is community data and is not checked against the game. Only one pet can upgrade in the Pet House at a time.</p>`
            : ""}
          ${pet.levels && pet.levels.max
            ? `<details class="pet-costs" data-pet-costs="${esc(pet.id)}">
                 <summary>Dark Elixir cost and time, level 2 to ${esc(pet.levels.max)}</summary>
                 <div class="pet-costs__body" data-pet-costs-body><p class="pdx-note">Loading the cost table…</p></div>
               </details>`
            : ""}
          ${Array.isArray(pet.recommendedHeroes) && pet.recommendedHeroes.length
            ? `<p class="pet-card__rec"><b>Recommended for:</b> ${pet.recommendedHeroes.map(heroName).map(esc).join(", ")}</p>`
            : ""}
          <p class="pet-card__status"><span class="pdx-note">${esc(pet.verification || "community")} · community guide</span></p>
          <button class="pdx-btn pdx-btn--wood pdx-btn--sm" type="button" data-pet-fav="${esc(pet.id)}" aria-pressed="${favorites.has(pet.id)}">${favorites.has(pet.id) ? "★ Saved" : "☆ Save pet"}</button>
        </div>
      </article>`).join("");

    const heroById = new Map((heroes.heroes || []).map(hero => [hero.id, hero]));
    const petById = new Map((pets.pets || []).map(pet => [pet.id, pet]));
    const pairings = (pets.pairings?.items || []).map(pair => {
      const hero = heroById.get(pair.hero);
      const names = (pair.petIds || []).map(id => (petById.get(id) || {}).name || "Unknown pet");
      return `<article class="pdx-card pairing-card">
        <div class="pairing-card__head">
          ${hero ? `<img src="${esc(hero.art)}" alt="" width="64" height="64" loading="lazy" decoding="async">` : ""}
          <div>
            <h3 class="pdx-card__title">${esc(hero ? hero.name : pair.hero)}</h3>
            <p class="pdx-card__meta">${esc(names.join(" · "))}</p>
          </div>
        </div>
        <p class="pdx-note">${esc(pair.reason)}</p>
      </article>`;
    }).join("");

    node.innerHTML = `
      <div class="pets-house pdx-panel">
        <div>
          <h3>How pets work</h3>
          <p class="pdx-note">The Pet House unlocks at ${esc(house.unlock || "Town Hall 14")}. ${esc(pets.note || "")}</p>
        </div>
        <dl class="pdx-facts">${levels}</dl>
        <ul class="pet-facts">${houseFacts}</ul>
      </div>
      ${petTools}
      <h3 class="extras-subhead">Every pet, in unlock order</h3>
      <p class="pdx-note">Stats, special abilities and recommended hero pairings below are compiled from a community pet guide and are marked unverified. L.A.S.S.I's original stat line is owner-supplied. Nothing here is presented as an official game value.</p>
      <div class="pdx-grid pet-grid">${cards || `<div class="pdx-empty"><b>No pet matches those filters</b><p class="pdx-note">Try a shorter search, another hero, or clear the filters.</p></div>`}</div>
      <p class="pdx-note">${esc(petCapsLine())}</p>
      <h3 class="extras-subhead">Which pet for which hero</h3>
      <p class="pdx-note">${esc(pets.pairings?.note || "Suggestions, not a tier list.")}</p>
      <div class="pdx-grid pairing-grid">${pairings}</div>
      <p class="extras-flag"><span class="pdx-note">Community advice</span> <span>Pairing suggestions are opinions, not official game rules.</span></p>`;
  }

  /* --------------------------------------------------------------- guides */
  function guideTable(table) {
    if (!table || !Array.isArray(table.rows)) return "";
    const head = (table.head || []).map(label => `<th scope="col">${esc(label)}</th>`).join("");
    const rows = table.rows.map(row => {
      const cells = Array.isArray(row.cells) ? row.cells : [];
      return `<tr>${cells.map(value => `<td>${value === "" || value === null ? "" : esc(value)}</td>`).join("")}</tr>`;
    }).join("");
    return `<div class="tool-table-wrap">
      <table class="tool-table extras-table">
        ${table.caption ? `<caption>${esc(table.caption)}</caption>` : ""}
        <thead><tr>${head}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
  }

  async function renderGuides(topic) {
    const node = panel("guides");
    if (!node) return;
    if (!cache.has("guides:index")) {
      if (state.pending.guides) return;
      state.pending.guides = true;
      skeleton("guides");
      try {
        const guides = await fetchJSON("./assets/data/guides.json");
        cache.set("guides:index", guides);
      } catch (error) {
        state.failed.guides = error;
        errorBox("guides", "The notes data did not answer. Check your connection and retry.");
        return;
      } finally {
        state.pending.guides = false;
      }
    }
    const guides = cache.get("guides:index");
    if (!guides) return;
    const sections = (guides.sections || []).map(section => `
      <section class="extras-guide paper-panel" id="extras-${esc(section.id)}">
        <div class="extras-guide__head">
          <p class="eyebrow">${esc(section.eyebrow || "NOTES")}</p>
          <h3>${esc(section.name)}</h3>
          <p class="pdx-note">${esc(section.summary || "")}</p>
        </div>
        ${(section.paragraphs || []).map(text => `<p>${esc(text)}</p>`).join("")}
        ${Array.isArray(section.bullets) && section.bullets.length
          ? `<ul class="extras-list">${section.bullets.map(text => `<li>${esc(text)}</li>`).join("")}</ul>`
          : ""}
        ${Array.isArray(section.links) && section.links.length
          ? `<ul class="extras-links">${section.links.map(link => `<li><a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.name)}</a>${link.note ? ` <span class="pdx-note">— ${esc(link.note)}</span>` : ""}</li>`).join("")}</ul>`
          : ""}
        ${guideTable(section.table)}
        ${section.notes ? `<p class="extras-guide__note">${esc(section.notes)}</p>` : ""}
      </section>`).join("");

    node.innerHTML = `
      <p class="pdx-note">${esc(guides.note || "")}</p>
      <div class="extras-jump">
        ${(guides.sections || []).map(section => `<a class="pdx-chip" href="#guides/${esc(section.id)}">${esc(section.name)}</a>`).join("")}
      </div>
      ${sections}`;

    if (topic) {
      const target = document.getElementById(`extras-${topic}`);
      if (target) window.requestAnimationFrame(() => target.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
    }
  }

  /* ---------------------------------------------------------------- router */
  function render(tab, extra) {
    state.tab = tab;
    /* The loadout block now sits inside the Equipment tab, so heroes.js owns
       that page title. Only the tabs this file still shows set their own. */
    const titles = { pets: "Hero Pets — PekkaDex Heroes", guides: "Building Notes — PekkaDex Army Library" };
    if (titles[tab]) document.title = titles[tab];
    if (tab === "loadouts") {
      const hero = extra && extra.hero ? extra.hero : state.hero;
      return renderLoadouts(hero);
    }
    if (tab === "pets") return renderPets();
    if (tab === "guides") return renderGuides(extra && extra.topic ? extra.topic : state.topic);
    return undefined;
  }

  function loadoutIndexData() {
    const index = cache.get("loadouts:index");
    if (!index) return null;
    const items = new Map((index.equipment.equipment || []).map(item => [item.id, item]));
    return { ...index, items, saved: readSavedLoadouts(items) };
  }

  function applyLoadout(heroId, itemIds) {
    if (!window.PDXEquipment || !Array.isArray(itemIds) || !itemIds.length) return;
    window.PDXEquipment.set(heroId, itemIds);
    location.hash = "#equipment/" + encodeURIComponent(heroId);
  }

  function bind() {
    document.addEventListener("submit", event => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.id !== "pdxLoadoutForm") return;
      event.preventDefault();
      const index = loadoutIndexData();
      if (!index) return;
      const name = (document.getElementById("pdxLoadoutName")?.value || "").trim();
      const hero = document.getElementById("pdxLoadoutHero")?.value || "";
      const slot1 = document.getElementById("pdxLoadoutSlot1")?.value || "";
      const slot2 = document.getElementById("pdxLoadoutSlot2")?.value || "";
      const editId = document.getElementById("pdxLoadoutEditId")?.value || "";
      const message = document.getElementById("pdxLoadoutMessage");
      if (!name) { if (message) message.textContent = "Give the loadout a name."; return; }
      if (!HERO_ORDER.includes(hero)) { if (message) message.textContent = "Choose a hero."; return; }
      if (!slot1 || !slot2) { if (message) message.textContent = "Choose equipment for both slots."; return; }
      if (slot1 === slot2) { if (message) message.textContent = "Each slot needs a different piece of equipment."; return; }
      const item1 = index.items.get(slot1);
      const item2 = index.items.get(slot2);
      if (!item1 || !item2 || item1.hero !== hero || item2.hero !== hero) {
        if (message) message.textContent = "That equipment is not compatible with the chosen hero.";
        return;
      }
      const saved = index.saved.slice();
      if (editId) {
        const found = saved.find(entry => entry.id === editId);
        if (!found) { if (message) message.textContent = "That loadout no longer exists."; return; }
        found.name = name.slice(0, 60);
        found.hero = hero;
        found.items = [slot1, slot2];
      } else {
        saved.unshift({ id: newLoadoutId(), name: name.slice(0, 60), hero, items: [slot1, slot2], favorite: false, createdAt: new Date().toISOString() });
      }
      writeSavedLoadouts(saved);
      state.loadoutEditId = null;
      state.loadoutMessage = editId ? "Loadout updated." : "Loadout saved.";
      state.hero = hero;
      renderLoadouts(hero);
    });

    document.addEventListener("change", event => {
      const target = event.target;
      if (!(target instanceof HTMLSelectElement)) return;
      if (target.id === "pdxLoadoutHero") {
        const index = loadoutIndexData();
        if (!index) return;
        const hero = target.value;
        const pieces = (index.equipment.equipment || []).filter(item => item.hero === hero);
        ["pdxLoadoutSlot1", "pdxLoadoutSlot2"].forEach(id => {
          const select = document.getElementById(id);
          if (!select) return;
          select.innerHTML = `<option value="">Empty slot</option>` + pieces.map(item => `<option value="${esc(item.id)}">${esc(item.name)} · ${esc(item.rarity)}</option>`).join("");
        });
        return;
      }
      if (target.id === "pdxLoadoutSlot1" || target.id === "pdxLoadoutSlot2") {
        const otherId = target.id === "pdxLoadoutSlot1" ? "pdxLoadoutSlot2" : "pdxLoadoutSlot1";
        const other = document.getElementById(otherId);
        if (other && target.value && other.value === target.value) {
          other.value = "";
          const message = document.getElementById("pdxLoadoutMessage");
          if (message) message.textContent = "That piece was in the other slot, so it was cleared there.";
        }
        return;
      }
      if (target.id === "petHero") {
        state.petsHero = target.value || "all";
        renderPets();
        return;
      }
      if (target instanceof HTMLInputElement && target.id === "petFavOnly") {
        state.petsFavoritesOnly = target.checked;
        renderPets();
      }
    });

    document.addEventListener("input", event => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || target.id !== "petQuery") return;
      const pos = target.selectionStart;
      state.petsQuery = target.value;
      renderPets();
      const again = document.getElementById("petQuery");
      if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (_) {} }
    });

    document.addEventListener("click", event => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      const retry = target.closest("[data-extras-retry]");
      if (retry) {
        const tab = retry.dataset.extrasTab;
        state.pending[tab] = false;
        state.failed[tab] = null;
        cache.delete(`${tab}:index`);
        if (tab === "loadouts") renderLoadouts(state.hero);
        else if (tab === "pets") renderPets();
        else if (tab === "guides") renderGuides(state.topic);
        return;
      }

      const petFav = target.closest("[data-pet-fav]");
      if (petFav) {
        const favorites = readPetFavorites();
        if (favorites.has(petFav.dataset.petFav)) favorites.delete(petFav.dataset.petFav);
        else favorites.add(petFav.dataset.petFav);
        writePetFavorites(favorites);
        renderPets();
        return;
      }

      if (target.closest("#petClear")) {
        state.petsQuery = "";
        state.petsHero = "all";
        state.petsFavoritesOnly = false;
        renderPets();
        return;
      }

      const heroPick = target.closest("[data-loadout-hero]");
      if (heroPick) {
        state.hero = heroPick.dataset.loadoutHero;
        state.loadoutEditId = null;
        const next = `#equipment/${state.hero}`;
        if (location.hash === next) renderLoadouts(state.hero);
        else location.hash = next;
        return;
      }

      const costSummary = target.closest("[data-pet-costs] summary");
      if (costSummary) {
        /* The details opens after the click, so read its state on the next
           task and fill the table only the first time. */
        const box = costSummary.parentElement;
        if (box) window.setTimeout(() => { if (box.open) paintPetCosts(box); }, 0);
        return;
      }

      const clearForm = target.closest("[data-loadout-clear]");
      if (clearForm) {
        state.loadoutEditId = null;
        state.loadoutMessage = "";
        renderLoadouts(state.hero);
        return;
      }

      const apply = target.closest("[data-loadout-apply]");
      if (apply) {
        const index = loadoutIndexData();
        const entry = index && index.saved.find(item => item.id === apply.dataset.loadoutApply);
        if (entry) applyLoadout(entry.hero, entry.items);
        return;
      }

      const useSuggested = target.closest("[data-loadout-use-suggested]");
      if (useSuggested) {
        const index = loadoutIndexData();
        const entry = index && (index.loadouts.loadouts || []).find(item => item.id === useSuggested.dataset.loadoutUseSuggested);
        if (entry) applyLoadout(entry.hero, entry.items);
        return;
      }

      const edit = target.closest("[data-loadout-edit]");
      if (edit) {
        state.loadoutEditId = edit.dataset.loadoutEdit;
        state.loadoutMessage = "Editing a saved loadout.";
        renderLoadouts(state.hero);
        const form = document.getElementById("pdxLoadoutForm");
        if (form) form.scrollIntoView({ block: "start", behavior: "smooth" });
        return;
      }

      const duplicate = target.closest("[data-loadout-duplicate]");
      if (duplicate) {
        const index = loadoutIndexData();
        if (!index) return;
        const entry = index.saved.find(item => item.id === duplicate.dataset.loadoutDuplicate);
        if (!entry) return;
        const saved = index.saved.slice();
        saved.unshift({ ...entry, id: newLoadoutId(), name: (entry.name + " copy").slice(0, 60), favorite: false, createdAt: new Date().toISOString() });
        writeSavedLoadouts(saved);
        state.loadoutMessage = "Loadout duplicated.";
        renderLoadouts(entry.hero);
        return;
      }

      const favorite = target.closest("[data-loadout-favorite]");
      if (favorite) {
        const index = loadoutIndexData();
        if (!index) return;
        const entry = index.saved.find(item => item.id === favorite.dataset.loadoutFavorite);
        if (!entry) return;
        entry.favorite = !entry.favorite;
        writeSavedLoadouts(index.saved);
        renderLoadouts(entry.hero);
        return;
      }

      const remove = target.closest("[data-loadout-delete]");
      if (remove) {
        const index = loadoutIndexData();
        if (!index) return;
        const entry = index.saved.find(item => item.id === remove.dataset.loadoutDelete);
        if (!entry) return;
        writeSavedLoadouts(index.saved.filter(item => item.id !== entry.id));
        if (state.loadoutEditId === entry.id) state.loadoutEditId = null;
        state.loadoutMessage = "Loadout deleted.";
        renderLoadouts(entry.hero);
        return;
      }

      const jump = target.closest("[data-extras-topic]");
      if (jump) {
        const topic = jump.dataset.extrasTopic;
        state.topic = topic;
        const next = `#guides/${topic}`;
        if (location.hash === next) renderGuides(topic);
        else location.hash = next;
      }
    });
  }

  window.pdxHeroExtras = { render };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
