/* PekkaDex — Game Encyclopedia hub.
   Renders assets/data/encyclopedia.json as a searchable category index. */
(() => {
  "use strict";
  if (window.__pdxEncyclopedia) return;
  window.__pdxEncyclopedia = true;

  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value == null ? "" : value)
    .replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const VERIFIED_LABEL = {
    verified: "Verified",
    "wiki-checked": "Wiki-checked",
    "community-summary": "Community summary",
    "owner-supplied": "Owner-supplied",
    "art-only": "Art only",
  };

  const state = { categories: [], query: "", verify: "all", sort: "records", lastChecked: "" };

  function statusClass(record) {
    if (record.verified === true) return "ref-status--verified";
    return "";
  }

  function label(record) {
    return VERIFIED_LABEL[record.verification] || record.verification || "Unverified";
  }

  function card(record) {
    return `<article class="ref-card">
      <div class="ref-card__head">
        <span class="ref-chip">${esc(record.records)} records</span>
        <span class="ref-status${statusClass(record)}" title="Verification level for the underlying dataset.">${esc(label(record))}</span>
      </div>
      <h3>${esc(record.title)}</h3>
      <p>${esc(record.description)}</p>
      <div class="ref-card__foot">
        <a href="${esc(record.page)}">Open category ↗</a>
        <span>${esc(record.dataset)} · checked ${esc(record.lastChecked)}</span>
      </div>
    </article>`;
  }

  function visible() {
    const query = state.query.trim().toLowerCase();
    let rows = state.categories.filter((record) => {
      if (state.verify !== "all" && label(record) !== state.verify) return false;
      if (!query) return true;
      const haystack = [record.title, record.description, record.dataset, record.page, label(record)]
        .join(" ").toLowerCase();
      return haystack.includes(query);
    });
    rows = rows.slice().sort((a, b) => {
      if (state.sort === "title") return String(a.title).localeCompare(String(b.title));
      if (state.sort === "status") {
        const rank = r => (r.verified === true ? 0 : 1);
        return rank(a) - rank(b) || String(a.title).localeCompare(String(b.title));
      }
      return (Number(b.records) || 0) - (Number(a.records) || 0);
    });
    return rows;
  }

  function paint() {
    const content = $("#encContent");
    const count = $("#encCount");
    if (!content) return;
    const rows = visible();
    content.innerHTML = rows.length
      ? rows.map(card).join("")
      : `<div class="pdx-empty"><b>No categories match those filters</b>
          <p class="pdx-note">Clear the search box or choose “All verification levels” to see every category.</p></div>`;
    if (count) {
      const total = state.categories.length;
      count.textContent = rows.length === total
        ? `${total} categories shown.`
        : `${rows.length} of ${total} categories shown.`;
    }
  }

  function buildControls() {
    const host = $("#encTools");
    if (!host || host.dataset.ready === "1") return;
    host.dataset.ready = "1";
    const levels = [...new Set(state.categories.map(label))].sort((a, b) => a.localeCompare(b));
    host.innerHTML = `<div class="enc-controls">
      <label class="enc-field">Search
        <input id="encSearch" type="search" placeholder="Heroes, troops, spells…" maxlength="60" autocomplete="off">
      </label>
      <label class="enc-field">Verification
        <select id="encVerify">
          <option value="all">All verification levels</option>
          ${levels.map(level => `<option value="${esc(level)}">${esc(level)}</option>`).join("")}
        </select>
      </label>
      <label class="enc-field">Sort
        <select id="encSort">
          <option value="records">Most records first</option>
          <option value="title">Title A–Z</option>
          <option value="status">Verified first</option>
        </select>
      </label>
    </div>`;
    const search = $("#encSearch");
    const verify = $("#encVerify");
    const sort = $("#encSort");
    let timer = 0;
    search.addEventListener("input", () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        state.query = search.value;
        paint();
      }, 120);
    });
    verify.addEventListener("change", () => {
      state.verify = verify.value;
      paint();
    });
    sort.addEventListener("change", () => {
      state.sort = sort.value;
      paint();
    });
  }

  function render(data) {
    const content = $("#encContent");
    const stamp = $("#encStamp");
    if (!content) return;
    state.categories = Array.isArray(data.categories) ? data.categories : [];
    state.lastChecked = data.lastChecked || "";
    buildControls();
    content.setAttribute("aria-busy", "false");
    if (!state.categories.length) {
      content.innerHTML = `<div class="pdx-empty"><b>No encyclopedia categories are on file</b>
        <p class="pdx-note">The raw index is in <code>assets/data/encyclopedia.json</code>.</p></div>`;
    } else {
      paint();
    }
    if (stamp) {
      const total = state.categories.reduce((sum, item) => sum + (Number(item.records) || 0), 0);
      stamp.textContent = `${state.categories.length} categories · ${total} records indexed · checked ${data.lastChecked || "not recorded"}.`;
    }
  }

  async function init() {
    const content = $("#encContent");
    try {
      const response = await fetch("./assets/data/encyclopedia.json", { cache: "no-cache" });
      if (!response.ok) throw new Error(`encyclopedia.json answered ${response.status}`);
      render(await response.json());
    } catch (error) {
      if (content) {
        content.innerHTML = `<div class="pdx-empty"><b>The encyclopedia index could not load</b>
          <p class="pdx-note">${esc(error.message)}</p></div>`;
        content.setAttribute("aria-busy", "false");
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
