/* PekkaDex — Attack Guides (attack-guides.html)
   The guide text lives in assets/data/attack-guides.json; the troop lists,
   spell lists and step plans are merged from assets/data/armies.json so the
   Army Library stays the single source for those facts.

   Every value from JSON is escaped before it is placed in a template string. */
(() => {
  "use strict";

  const app = document.getElementById("guideApp");
  if (!app) return;

  const esc = value => String(value == null ? "" : value)
    .replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const FAV_KEY = "pdx.guideFavorites";
  const state = {
    guides: [],
    armies: new Map(),
    armyTypes: new Set(),
    favorites: new Set(),
    query: "",
    category: "All",
    difficulty: "All",
    favoritesOnly: false,
    verifiedOn: "",
  };

  async function fetchJSON(path) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${path} answered ${response.status}`);
    return response.json();
  }

  function list(items, className) {
    if (!Array.isArray(items) || !items.length) return "";
    return `<ul class="${className}">${items.map(item => `<li>${esc(item)}</li>`).join("")}</ul>`;
  }

  function steps(items) {
    if (!Array.isArray(items) || !items.length) return "";
    return `<ol class="guide-steps">${items.map(item => `<li>${esc(item)}</li>`).join("")}</ol>`;
  }

  function verifiedChip(guide, army) {
    const unverified = [];
    if (guide.verified === false) unverified.push(...(guide.unverified || ["the guide text"]));
    if (army && army.verified === false) unverified.push(...(army.unverified || []));
    if (!unverified.length) return "";
    const unique = [...new Set(unverified)].slice(0, 4);
    return `<p class="guide-unverified"><span class="pdx-note" title="Compiled by the community">ⓘ Community note</span>
      <span>${esc(unique.join(" · "))}</span></p>`;
  }

  function armyFacts(army) {
    const rows = [
      ["Town Hall", `${army.minTh}–${army.maxTh}`],
      ["Troops", army.army],
      ["Spells", army.spells],
      ["Siege machine", army.siege],
      ["Heroes", army.heroes],
    ];
    return `<dl class="pdx-facts">${rows.map(([label, value]) => `
      <div><dt>${esc(label)}</dt><dd>${esc(value || "Not on file")}</dd></div>`).join("")}</dl>`;
  }

  function armyBlock(army) {
    if (!army) {
      return `<div class="pdx-empty"><b>No merged army entry</b>
        <p class="pdx-note">This guide's related army id is not in armies.json, so no composition is shown rather than a guessed one.</p></div>`;
    }
    return `<section class="guide-army" aria-label="Army composition from the Army Library">
      <h3>What the army looks like</h3>
      ${armyFacts(army)}
      <h4>Plan</h4>
      ${steps(army.strategy)}
      <h4>Risks</h4>
      ${list(army.risks, "guide-risks")}
      <a class="pdx-btn pdx-btn--sm guide-army__link" href="./armies.html?army=${encodeURIComponent(army.id)}">Open the full army entry</a>
    </section>`;
  }

  function queenWalk(guide) {
    const parts = (guide.parts || []).map((part, index) => `
      <section class="guide-part" aria-labelledby="guide-part-${index + 1}">
        <span class="guide-part__num" aria-hidden="true">${index + 1}</span>
        <div>
          <h3 id="guide-part-${index + 1}">${esc(part.title)}</h3>
          ${(part.paragraphs || []).map(text => `<p>${esc(text)}</p>`).join("")}
        </div>
      </section>`).join("");
    const setup = [
      ["Healers", guide.healers],
      ["Equipment", guide.equipment],
      ["Spells", guide.spells],
    ].filter(([, value]) => value);
    return `<div class="guide-setup">
        <dl class="pdx-facts">${setup.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>
      </div>
      <div class="guide-parts">${parts}</div>
      <div class="guide-two-col">
        <section><h3>Common mistakes</h3>${list(guide.mistakes, "guide-mistakes")}</section>
        <section><h3>Practice tips</h3>${list(guide.practice, "guide-practice")}</section>
      </div>`;
  }

  function shortGuide(guide, army) {
    return `<div class="guide-two-col guide-two-col--wide">
        <section class="guide-focus">
          <h3>What matters most</h3>
          ${list(guide.focus, "guide-focus__list")}
        </section>
        ${armyBlock(army)}
      </div>`;
  }

  function relatedMarkup(guide) {
    if (!Array.isArray(guide.related) || !guide.related.length) return "";
    const links = guide.related.map(id => {
      const related = state.guides.find(item => item.id === id);
      return related ? `<a class="pdx-chip" href="#guide-${esc(related.id)}">${esc(related.title)}</a>` : "";
    }).filter(Boolean).join("");
    return links ? `<p class="guide-related"><b>Related guides:</b> ${links}</p>` : "";
  }

  function guideCard(guide, armyById) {
    const army = guide.relatedArmy ? armyById.get(guide.relatedArmy) : null;
    const isQueen = Array.isArray(guide.parts);
    const favorite = state.favorites.has(guide.id);
    const chips = [];
    if (guide.category) chips.push(`<span class="pdx-chip">${esc(guide.category)}</span>`);
    if (army) chips.push(`<span class="pdx-chip">TH ${esc(army.minTh)}–${esc(army.maxTh)}</span>`);
    if (army) chips.push(`<span class="pdx-chip">${esc(army.difficulty)}</span>`);
    if (guide.difficulty) chips.push(`<span class="pdx-chip">${esc(guide.difficulty)}</span>`);
    chips.push(`<span class="pdx-chip pdx-chip--gold">${esc(isQueen ? "Three-part guide" : "Short guide")}</span>`);

    return `<article class="guide-card paper-panel" id="guide-${esc(guide.id)}" aria-labelledby="guide-title-${esc(guide.id)}">
      <header class="guide-card__head">
        <p class="eyebrow">${esc(isQueen ? "QUEEN WALK" : "ATTACK GUIDE")}</p>
        <h2 id="guide-title-${esc(guide.id)}">${esc(guide.title)}</h2>
        <p class="guide-card__lede">${esc(guide.lede)}</p>
        <div class="guide-card__chips">${chips.join("")}</div>
        <button class="pdx-btn pdx-btn--wood pdx-btn--sm guide-fav" type="button" data-guide-fav="${esc(guide.id)}" aria-pressed="${favorite}">
          ${favorite ? "★ Saved" : "☆ Save guide"}
        </button>
      </header>
      ${isQueen ? queenWalk(guide) : shortGuide(guide, army)}
      ${verifiedChip(guide, army)}
      ${relatedMarkup(guide)}
      ${guide.notes ? `<p class="pdx-note guide-note">${esc(guide.notes)}</p>` : ""}
    </article>`;
  }

  function paintNav(guides) {
    const nav = document.getElementById("guideNav");
    if (!nav) return;
    nav.textContent = "";
    for (const guide of guides) {
      const link = document.createElement("a");
      link.className = "pdx-tab";
      link.href = `#guide-${guide.id}`;
      link.textContent = guide.title;
      nav.append(link);
    }
  }

  function matches(guide) {
    if (state.category !== "All" && guide.category !== state.category) return false;
    if (state.difficulty !== "All" && guide.difficulty !== state.difficulty) return false;
    if (state.favoritesOnly && !state.favorites.has(guide.id)) return false;
    const needle = state.query.trim().toLowerCase();
    if (!needle) return true;
    const army = guide.relatedArmy ? state.armies.get(guide.relatedArmy) : null;
    return [
      guide.title, guide.lede, guide.notes, guide.category, guide.difficulty,
      (guide.tags || []).join(" "),
      army ? [army.name, army.army, army.spells, army.heroes, army.type, army.difficulty].join(" ") : ""
    ].filter(Boolean).join(" ").toLowerCase().includes(needle);
  }

  function filtered() {
    return state.guides.filter(matches);
  }

  function loadFavorites() {
    try {
      const raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      state.favorites = new Set(Array.isArray(raw) ? raw.filter(id => typeof id === "string").slice(0, 200) : []);
    } catch (_) { state.favorites = new Set(); }
  }

  function saveFavorites() {
    try { localStorage.setItem(FAV_KEY, JSON.stringify([...state.favorites])); } catch (_) {}
  }

  function updateStatus(count) {
    const status = document.getElementById("guideStatus");
    if (!status) return;
    const total = state.guides.length;
    status.textContent = count === total
      ? `${total} guides shown${state.verifiedOn ? ` · data checked ${state.verifiedOn}` : ""}.`
      : `${count} of ${total} guides match${state.favoritesOnly ? " the saved filter" : ""}.`;
  }

  function renderList() {
    const guides = filtered();
    app.innerHTML = guides.length
      ? guides.map(guide => guideCard(guide, state.armies)).join("")
      : `<div class="pdx-empty"><b>No guide matches those filters</b>
          <p class="pdx-note">Try a shorter search, a different difficulty, or clear the filters.</p>
          <button class="pdx-btn" type="button" id="guideEmptyClear">Clear filters</button></div>`;
    app.setAttribute("aria-busy", "false");
    updateStatus(guides.length);
    jumpToHash();
  }

  function clearFilters() {
    state.query = "";
    state.category = "All";
    state.difficulty = "All";
    state.favoritesOnly = false;
    const query = document.getElementById("guideQuery");
    const category = document.getElementById("guideCategory");
    const difficulty = document.getElementById("guideDifficulty");
    const favorites = document.getElementById("guideFavoritesOnly");
    if (query) query.value = "";
    if (category) category.value = "All";
    if (difficulty) difficulty.value = "All";
    if (favorites) favorites.checked = false;
    renderList();
  }

  function jumpToHash() {
    if (!location.hash || !location.hash.startsWith("#guide-")) return;
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView({ block: "start", behavior: "auto" });
  }

  function paintError(error) {
    console.error("[PekkaDex] attack guides failed to load:", error);
    app.textContent = "";
    app.setAttribute("aria-busy", "false");
    const box = document.createElement("div");
    box.className = "pdx-empty";
    const title = document.createElement("b");
    title.textContent = "The guides could not load";
    const note = document.createElement("p");
    note.className = "pdx-note";
    note.textContent = "The guide data file did not answer. Check your connection and reload, or read the Army Library in the meantime.";
    const link = document.createElement("a");
    link.className = "pdx-btn";
    link.href = "./armies.html";
    link.textContent = "Open the Army Library";
    box.append(title, note, link);
    app.append(box);
  }

  function bind() {
    document.addEventListener("input", event => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || target.id !== "guideQuery") return;
      state.query = target.value;
      renderList();
    });
    document.addEventListener("change", event => {
      const target = event.target;
      if (target instanceof HTMLSelectElement && target.id === "guideCategory") {
        state.category = target.value;
        renderList();
        return;
      }
      if (target instanceof HTMLSelectElement && target.id === "guideDifficulty") {
        state.difficulty = target.value;
        renderList();
        return;
      }
      if (target instanceof HTMLInputElement && target.id === "guideFavoritesOnly") {
        state.favoritesOnly = target.checked;
        renderList();
      }
    });
    document.addEventListener("click", event => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("#guideClear") || target.closest("#guideEmptyClear")) { clearFilters(); return; }
      const fav = target.closest("[data-guide-fav]");
      if (fav) {
        const id = fav.dataset.guideFav;
        if (state.favorites.has(id)) state.favorites.delete(id);
        else state.favorites.add(id);
        saveFavorites();
        renderList();
      }
    });
  }

  async function init() {
    try {
      const [guidesDoc, armiesDoc] = await Promise.all([
        fetchJSON("./assets/data/attack-guides.json"),
        fetchJSON("./assets/data/armies.json"),
      ]);
      const armies = Array.isArray(armiesDoc.armies) ? armiesDoc.armies : [];
      state.guides = Array.isArray(guidesDoc.guides) ? guidesDoc.guides : [];
      state.armies = new Map(armies.map(army => [army.id, army]));
      state.verifiedOn = guidesDoc.verifiedOn || guidesDoc.lastChecked || "";
      loadFavorites();
      paintNav(state.guides);
      bind();
      renderList();
      window.requestAnimationFrame(jumpToHash);
      if (document.readyState === "complete") window.setTimeout(jumpToHash, 250);
      else window.addEventListener("load", () => { jumpToHash(); window.setTimeout(jumpToHash, 250); }, { once: true });
    } catch (error) {
      paintError(error);
    }
  }

  init();
})();
