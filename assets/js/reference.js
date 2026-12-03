/* PekkaDex — sourced Game Reference.
   Renders spells.json, buildings.json, achievements.json and mechanics.json.
   Every card links to its source and shows the check date. */
(() => {
  "use strict";
  if (window.__pdxReference) return;
  window.__pdxReference = true;

  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value == null ? "" : value)
    .replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const FILES = {
    spells: "./assets/data/spells.json",
    buildings: "./assets/data/buildings.json",
    achievements: "./assets/data/achievements.json",
    mechanics: "./assets/data/mechanics.json",
  };
  const LABELS = { spells: "spells", buildings: "buildings", achievements: "achievements", mechanics: "mechanics" };
  const state = { tab: "spells", query: "", data: null, error: null };

  const dateLabel = value => {
    const date = new Date(String(value || "") + "T00:00:00Z");
    if (Number.isNaN(date.getTime())) return "check date not recorded";
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  };

  function sourceLine(record, label) {
    return `<a href="${esc(record.sourceUrl)}" target="_blank" rel="noopener noreferrer">Wiki source: ${esc(label)} ↗</a>
      <span>Checked ${esc(dateLabel(record.lastChecked))}</span>`;
  }

  function statusLine(record) {
    const verified = record.verified === true;
    const text = verified ? "Verified" : "Wiki-checked · not independently verified";
    return `<span class="ref-status${verified ? " ref-status--verified" : ""}" title="${verified ? "Checked against a current authoritative source." : "Name and explanation checked against the cited wiki page; exact live-game values are not confirmed."}">${esc(text)}</span>`;
  }

  function spellCard(record) {
    return `<article class="ref-card">
      <div class="ref-card__head"><span class="ref-chip">${esc(record.category)}</span>${statusLine(record)}</div>
      <h3>${esc(record.name)}</h3>
      <p>${esc(record.summary)}</p>
      <div class="ref-card__foot">${sourceLine(record, record.name)}</div>
    </article>`;
  }

  function buildingCard(record) {
    return `<article class="ref-card">
      <div class="ref-card__head"><span class="ref-chip">${esc(record.village)} · ${esc(record.category)}</span>${statusLine(record)}</div>
      <h3>${esc(record.name)}</h3>
      <p>${esc(record.summary)}</p>
      <div class="ref-card__foot">${sourceLine(record, record.name)}</div>
    </article>`;
  }

  function achievementCard(record) {
    const tiers = (record.tiers || []).map(tier => `<li>
      <span class="ref-tier-no">Tier ${esc(tier.tier)}</span>
      <span class="ref-tier-req">${esc(tier.requirement)}</span>
      <span class="ref-tier-reward">${esc(tier.experience)} XP · ${esc(tier.gems)} Gems</span>
    </li>`).join("");
    return `<article class="ref-card">
      <div class="ref-card__head"><span class="ref-chip">${esc(record.group)}</span>${statusLine(record)}</div>
      <h3>${esc(record.name)}</h3>
      <ol class="ref-tiers">${tiers}</ol>
      <div class="ref-card__foot">${sourceLine(record, "Achievements")}</div>
    </article>`;
  }

  function mechanicCard(record) {
    const facts = (record.keyFacts || []).map(fact => `<li>${esc(fact)}</li>`).join("");
    return `<article class="ref-card">
      <div class="ref-card__head"><span class="ref-chip">${esc(record.category)}</span>${statusLine(record)}</div>
      <h3>${esc(record.title)}</h3>
      <p>${esc(record.summary)}</p>
      ${facts ? `<ul class="ref-facts">${facts}</ul>` : ""}
      <div class="ref-card__foot">${sourceLine(record, record.title)}</div>
    </article>`;
  }

  const RENDER = {
    spells: spellCard,
    buildings: buildingCard,
    achievements: achievementCard,
    mechanics: mechanicCard,
  };

  function records() {
    if (!state.data) return [];
    return state.data[state.tab] || [];
  }

  function render() {
    const content = $("#refContent");
    const status = $("#refStatus");
    const search = $("#refSearch");
    if (!content || !status) return;

    document.querySelectorAll("[data-ref-tab]").forEach(button => {
      const on = button.dataset.refTab === state.tab;
      button.setAttribute("aria-selected", String(on));
      button.tabIndex = on ? 0 : -1;
    });
    const panel = $("#refPanel");
    if (panel) panel.setAttribute("aria-labelledby", "tab-" + state.tab);
    if (search && search.value !== state.query) search.value = state.query;

    if (state.error) {
      content.innerHTML = `<div class="pdx-empty"><b>The reference could not load</b>
        <p class="pdx-note">${esc(state.error)}</p>
        <button class="pdx-btn" type="button" data-ref-retry>Try again</button></div>`;
      status.textContent = "Data did not load.";
      return;
    }
    if (!state.data) {
      content.innerHTML = `<div class="pdx-skeleton"></div><div class="pdx-skeleton"></div><div class="pdx-skeleton"></div>`;
      status.textContent = "Loading…";
      return;
    }

    const all = records();
    const needle = state.query.trim().toLowerCase();
    const shown = needle
      ? all.filter(record => JSON.stringify(record).toLowerCase().includes(needle))
      : all;
    content.innerHTML = shown.length
      ? shown.map(RENDER[state.tab]).join("")
      : `<div class="pdx-empty"><b>No ${esc(LABELS[state.tab])} match that search</b>
          <p class="pdx-note">Try a shorter word or clear the search box.</p></div>`;
    content.setAttribute("aria-busy", "false");
    status.textContent = shown.length === all.length
      ? `${all.length} ${LABELS[state.tab]} shown.`
      : `${shown.length} of ${all.length} ${LABELS[state.tab]} match.`;
  }

  function stamp() {
    const node = $("#refStamp");
    if (!node || !state.data) return;
    const counts = Object.keys(FILES).map(key => `${state.data[key].length} ${LABELS[key]}`);
    node.textContent = counts.join(" · ") + " · checked 3 December 2026.";
  }

  function setTab(tab, updateHash = true) {
    if (!FILES[tab]) return;
    state.tab = tab;
    state.query = "";
    if (updateHash && location.hash !== "#" + tab) {
      location.hash = tab;
      return;
    }
    render();
  }

  function applyHash() {
    const tab = (location.hash || "").replace(/^#/, "").trim().toLowerCase();
    setTab(FILES[tab] ? tab : "spells", false);
  }

  async function load() {
    state.error = null;
    render();
    try {
      const entries = await Promise.all(Object.entries(FILES).map(async ([key, url]) => {
        const response = await fetch(url, { cache: "no-cache" });
        if (!response.ok) throw new Error(`${url} answered ${response.status}`);
        return [key, await response.json()];
      }));
      const data = {};
      for (const [key, json] of entries) {
        const listKey = key;
        data[key] = Array.isArray(json[listKey]) ? json[listKey] : [];
      }
      state.data = data;
      stamp();
      render();
    } catch (error) {
      state.error = error.message || "The data files did not answer.";
      render();
    }
  }

  function bind() {
    document.addEventListener("click", event => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const tab = target.closest("[data-ref-tab]");
      if (tab) { setTab(tab.dataset.refTab); return; }
      if (target.closest("[data-ref-retry]")) load();
    });
    const search = $("#refSearch");
    if (search) {
      search.addEventListener("input", () => {
        state.query = search.value;
        render();
      });
    }
    document.addEventListener("keydown", event => {
      const tab = event.target instanceof Element ? event.target.closest('[data-ref-tab]') : null;
      if (!tab) return;
      const list = tab.closest('[role="tablist"]');
      if (!list) return;
      const tabs = Array.from(list.querySelectorAll('[data-ref-tab]')).filter(node => !node.disabled);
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
    window.addEventListener("hashchange", applyHash);
  }

  function init() {
    bind();
    applyHash();
    load();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
