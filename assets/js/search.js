(() => {
  "use strict";

  const esc = value => String(value == null ? "" : value)
    .replace(/[&<>\"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const fold = (typeof window.PDXName === "object" && window.PDXName.foldValue)
    ? window.PDXName.foldValue
    : (v => String(v == null ? "" : v).toLowerCase());

  const $ = (selector, root = document) => root.querySelector(selector);

  const TYPES = ["Hero", "Equipment", "Pet", "Troop", "Squad", "Base", "Army", "Guide", "Attack Guide"];

  const state = { items: [], query: "", loading: true };

  async function fetchJSON(path) {
    const response = await fetch(path, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${path} answered ${response.status}`);
    return response.json();
  }

  function push(type, name, desc, url) {
    if (!name) return;
    state.items.push({ type, name: String(name), desc: desc ? String(desc) : "", url: url || "#" });
  }

  async function buildIndex() {
    const [heroes, equipment, pets, troops, bases, armies, guides, attackGuides] = await Promise.all([
      fetchJSON("./assets/data/heroes.json"),
      fetchJSON("./assets/data/equipment.json"),
      fetchJSON("./assets/data/pets.json"),
      fetchJSON("./assets/data/troops.json"),
      fetchJSON("./assets/data/bases.json"),
      fetchJSON("./assets/data/armies.json"),
      fetchJSON("./assets/data/guides.json"),
      fetchJSON("./assets/data/attack-guides.json"),
    ]);

    (heroes.heroes || []).forEach(h => push("Hero", h.name, h.role || h.unlock, "./heroes.html"));
    (equipment.equipment || []).forEach(e => push("Equipment", e.name, [e.rarity, e.hero].filter(Boolean).join(" · "), "./heroes.html#equipment"));
    if (pets.featured) push("Pet", pets.featured.name, pets.featured.description, "./heroes.html#pets");
    (pets.pets || []).forEach(p => push("Pet", p.name, p.description, "./heroes.html#pets"));
    (troops.troops || []).forEach(t => push("Troop", t.name, t.use || t.role, "./troops.html"));
    (troops.squads || []).forEach(s => push("Squad", s.name, s.composition, "./troops.html#squads"));
    (bases.bases || []).forEach(b => push("Base", b.name, (b.categories || []).join(", "), "./bases.html"));
    (armies.armies || []).forEach(a => push("Army", a.name, a.army, "./armies.html"));
    (guides.sections || []).forEach(s => push("Guide", s.name, s.summary, `./armies.html#guides/${encodeURIComponent(s.id)}`));
    (attackGuides.guides || []).forEach(g => push("Attack Guide", g.title, g.lede, `./attack-guides.html#guide-${encodeURIComponent(g.id)}`));
  }

  function matches(item, q) {
    if (!q) return true;
    const needle = fold(q);
    return fold(item.name).includes(needle) || fold(item.desc).includes(needle) || fold(item.type).includes(needle);
  }

  function render() {
    const count = $("#searchCount");
    const results = $("#searchResults");
    if (!results) return;

    const q = state.query.trim();
    const filtered = state.items.filter(item => matches(item, q));

    if (count) {
      count.textContent = q
        ? `${filtered.length} of ${state.items.length} entries match “${q}”.`
        : `${state.items.length} entries indexed. Type to search.`;
    }

    if (!filtered.length) {
      results.innerHTML = q
        ? `<div class="pdx-empty"><b>Nothing matches that search</b><p class="pdx-note">Try a shorter word or a different spelling.</p></div>`
        : "";
      return;
    }

    // Group by type, preserving TYPES order.
    const groups = new Map(TYPES.map(t => [t, []]));
    filtered.forEach(item => {
      if (!groups.has(item.type)) groups.set(item.type, []);
      groups.get(item.type).push(item);
    });

    results.innerHTML = TYPES
      .filter(type => (groups.get(type) || []).length)
      .map(type => {
        const items = groups.get(type);
        return `<section class="extras-guide paper-panel">
          <div class="extras-guide__head">
            <p class="eyebrow">${esc(type.toUpperCase())}S</p>
            <h3>${esc(type)}s <span class="pdx-chip">${items.length}</span></h3>
          </div>
          <ul class="extras-list">
            ${items.map(item => `<li><a href="${esc(item.url)}">${esc(item.name)}</a>${item.desc ? ` <span class="pdx-note">— ${esc(item.desc)}</span>` : ""}</li>`).join("")}
          </ul>
        </section>`;
      }).join("");
  }

  async function init() {
    const input = $("#searchQuery");
    const form = $("#searchForm");

    // Seed query from URL.
    const params = new URLSearchParams(location.search);
    const initial = params.get("q") || "";
    if (input) input.value = initial;
    state.query = initial;

    // Live filter.
    if (input) input.addEventListener("input", () => { state.query = input.value; render(); });

    // Submit updates URL (and keeps history) but does not reload.
    if (form) form.addEventListener("submit", event => {
      event.preventDefault();
      const q = (input ? input.value : "").trim();
      const url = new URL(location.href);
      if (q) url.searchParams.set("q", q); else url.searchParams.delete("q");
      history.replaceState(null, "", url);
      state.query = q;
      render();
    });

    try {
      await buildIndex();
      state.loading = false;
      render();
      if (input && !initial) input.focus();
    } catch (error) {
      console.error("[PekkaDex] search index failed to load:", error);
      const count = $("#searchCount");
      if (count) count.textContent = "The search index could not load. Check your connection and reload.";
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
