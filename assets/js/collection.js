/* PekkaDex — Collection. Marks the hero skins and sceneries you own, counts
   progress and previews the art. Ownership is saved on this device and, when
   signed in, in the owner-only user_state row through sync.js. Nothing here
   invents a release date: unverified fields say so. */
(() => {
  "use strict";
  if (window.__pdxCollection) return;
  window.__pdxCollection = true;

  const { esc, num, readJSON } = window.PDXCoC;
  const $ = sel => document.querySelector(sel);

  const state = {
    tab: "skins",
    query: "",
    hero: "all",
    owned: "all",       // all | owned | missing
    sort: "name",       // name | hero | owned | missing
    skins: [],
    sceneries: [],
    heroes: {},
    artSkins: 0,
    artSceneries: 0,
    thumbs: {},
    ready: false,
  };

  const KEY = "pdx.collection.v1";
  function ownedSet(kind) {
    const data = window.PDXStore.collection();
    return new Set(kind === "skins" ? data.skins : data.sceneries);
  }
  function toggleOwned(kind, id) {
    const data = window.PDXStore.collection();
    const list = kind === "skins" ? data.skins : data.sceneries;
    const at = list.indexOf(id);
    if (at === -1) list.push(id); else list.splice(at, 1);
    window.PDXStore.saveCollection(data);
    paintProgress();
    paintCount();
    const card = document.querySelector(`[data-id="${CSS.escape(id)}"][data-kind="${kind}"]`);
    if (card) {
      const now = list.includes(id);
      card.classList.toggle("is-owned", now);
      const btn = card.querySelector(".hub-card__toggle");
      if (btn) {
        btn.setAttribute("aria-pressed", now ? "true" : "false");
        btn.textContent = now ? "✓ Owned" : "Mark as owned";
      }
      const flag = card.querySelector(".hub-card__flag");
      if (flag) flag.hidden = !now;
    }
    if (lightboxOpen && lightboxId === id) paintLightbox();
    if (state.owned !== "all") applyFilters();
  }

  /* ------------------------------------------------------------- load */
  function heroLabel(id) {
    return state.heroes[id] || String(id || "").replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  }

  async function load() {
    const cards = $("#collectionCards");
    cards.setAttribute("aria-busy", "true");
    cards.innerHTML = Array.from({ length: 8 }, () => '<div class="hub-skel hub-skel--card"></div>').join("");
    try {
      const [heroesDoc, skinsDoc, sceneryDoc, thumbsDoc] = await Promise.all([
        fetch("./assets/data/heroes.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : { heroes: [] }),
        fetch("./assets/data/skins.json", { cache: "no-cache" }).then(r => toJSON(r)),
        fetch("./assets/data/sceneries.json", { cache: "no-cache" }).then(r => toJSON(r)),
        fetch("./assets/data/thumbs.json?v=0718d5a6", { cache: "no-cache" }).then(r => r.ok ? r.json() : { items: {} }).catch(() => ({ items: {} })),
      ]);
      state.thumbs = (thumbsDoc && thumbsDoc.items) || {};
      (heroesDoc.heroes || []).forEach(h => { if (h && h.id) state.heroes[h.id] = h.name || h.id; });
      state.skins = (skinsDoc.skins || []).filter(s => s && s.id && s.name);
      state.sceneries = (sceneryDoc.sceneries || []).filter(s => s && s.id && s.name);
      state.artSkins = state.skins.filter(s => s.art || s.thumb).length;
      state.artSceneries = state.sceneries.filter(s => s.art || s.thumb).length;
      state.ready = true;
      paintHeroChips();
      applyFilters();
      paintProgress();
      $("#collectionMeta").textContent =
        `${num(state.skins.length)} skins · ${num(state.sceneries.length)} sceneries in the archive`;
      $("#collectionStat").textContent =
        `Art available for ${num(state.artSkins)} skins and ${num(state.artSceneries)} sceneries. Entries without art show a letter tile, not a stand-in image.`;
    } catch (error) {
      cards.innerHTML = `<div class="hub-empty" style="grid-column:1/-1"><b>The collection did not load</b><p>Check your connection and reload the page.</p></div>`;
      $("#collectionMeta").textContent = "Data failed to load.";
      console.warn("PDX collection:", error);
    } finally {
      cards.removeAttribute("aria-busy");
    }
  }

  async function toJSON(response) {
    if (!response.ok) throw new Error("data answered " + response.status);
    return response.json();
  }

  /* ------------------------------------------------------------ paint */
  function paintHeroChips() {
    const wrap = $("#heroChips");
    const ids = Object.keys(state.heroes).filter(id => state.skins.some(s => s.hero === id));
    wrap.innerHTML = [`<button class="hub-chip" type="button" data-hero="all" aria-pressed="${state.hero === "all"}">All heroes</button>`]
      .concat(ids.map(id => {
        const total = state.skins.filter(s => s.hero === id).length;
        return `<button class="hub-chip" type="button" data-hero="${esc(id)}" aria-pressed="${state.hero === id}">${esc(heroLabel(id))} <span style="opacity:.7">${total}</span></button>`;
      })).join("");
  }

  function paintProgress() {
    const data = window.PDXStore.collection();
    const skinsOwned = state.skins.filter(s => data.skins.includes(s.id)).length;
    const sceneriesOwned = state.sceneries.filter(s => data.sceneries.includes(s.id)).length;
    const skinPct = state.skins.length ? Math.round((skinsOwned / state.skins.length) * 100) : 0;
    const sceneryPct = state.sceneries.length ? Math.round((sceneriesOwned / state.sceneries.length) * 100) : 0;

    $("#skinProgress").innerHTML = barRow("Hero skins", skinsOwned, state.skins.length, skinPct);
    $("#sceneryProgress").innerHTML = barRow("Sceneries", sceneriesOwned, state.sceneries.length, sceneryPct);

    const perHero = Object.keys(state.heroes)
      .filter(id => state.skins.some(s => s.hero === id))
      .map(id => {
        const all = state.skins.filter(s => s.hero === id);
        const have = all.filter(s => data.skins.includes(s.id)).length;
        return `<div class="hub-progress-row">
          <div class="hub-progress-row__top"><b>${esc(heroLabel(id))}</b><span>${have} / ${all.length}</span></div>
          <div class="hub-bar" role="progressbar" aria-valuenow="${have}" aria-valuemin="0" aria-valuemax="${all.length}" aria-label="${esc(heroLabel(id))} skins owned"><i style="width:${all.length ? Math.round(have / all.length * 100) : 0}%"></i></div>
        </div>`;
      }).join("");
    $("#heroProgress").innerHTML = perHero;

    $("#collectionKpis").innerHTML = [
      kpi(`${skinsOwned + sceneriesOwned}`, "Items owned", true),
      kpi(`${skinPct}%`, "Skin completion"),
      kpi(`${sceneryPct}%`, "Scenery completion"),
      kpi(`${num(state.skins.length + state.sceneries.length)}`, "Items in the archive"),
    ].join("");
    $("#progressSummary").textContent =
      `${skinsOwned + sceneriesOwned} of ${state.skins.length + state.sceneries.length} items marked. Ticks are yours; the archive does not know your account.`;

    paintReport(data, skinsOwned, sceneriesOwned);
  }

  /* A short report of what the ticks add up to. It never turns the collection
     into a gem or coin value: no verified price list is on file, and a guessed
     number would be worse than none. */
  function paintReport(data, skinsOwned, sceneriesOwned) {
    const box = $("#collectionReport");
    if (!box) return;
    const heroIds = Object.keys(state.heroes).filter(id => state.skins.some(s => s.hero === id));
    const totals = heroIds.map(id => {
      const all = state.skins.filter(s => s.hero === id);
      const have = all.filter(s => data.skins.includes(s.id)).length;
      return { id, all: all.length, have, pct: all.length ? Math.round(have / all.length * 100) : 0 };
    });
    const complete = totals.filter(row => row.have === row.all).length;
    const missingSkins = state.skins.length - skinsOwned;
    const missingSceneries = state.sceneries.length - sceneriesOwned;
    const closest = totals
      .filter(row => row.have < row.all)
      .sort((a, b) => b.pct - a.pct)[0];
    const facts = [
      ["Skins missing", num(missingSkins)],
      ["Sceneries missing", num(missingSceneries)],
      ["Heroes fully collected", heroIds.length ? `${complete} of ${heroIds.length}` : "No hero list on file"],
      ["Closest hero", closest ? `${heroLabel(closest.id)} · ${closest.have} / ${closest.all}` : heroIds.length ? "Every hero is complete" : "No hero list on file"],
      ["Gem or coin value", "Not shown. PekkaDex has no verified price list for skins or sceneries, so it reports counts instead of a guessed value."],
    ];
    box.innerHTML = facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
  }

  function barRow(label, have, total, percent) {
    return `<div class="hub-progress-row">
      <div class="hub-progress-row__top"><b>${esc(label)}</b><span>${have} / ${total} · ${percent}%</span></div>
      <div class="hub-bar" role="progressbar" aria-valuenow="${have}" aria-valuemin="0" aria-valuemax="${total}" aria-label="${esc(label)} owned"><i style="width:${percent}%"></i></div>
    </div>`;
  }

  const kpi = (value, label, gold) =>
    `<div class="hub-kpi${gold ? " hub-kpi--gold" : ""}"><b>${esc(value)}</b><span>${esc(label)}</span></div>`;

  function paintCount() {
    const list = currentList();
    $("#collectionCount").textContent = list.length === 1 ? "1 item shown." : `${num(list.length)} items shown.`;
  }

  function currentList() {
    const source = state.tab === "skins" ? state.skins : state.sceneries;
    const owned = ownedSet(state.tab);
    const q = state.query.trim().toLowerCase();
    let list = source.filter(item => {
      if (q && !String(item.name).toLowerCase().includes(q) && !heroLabel(item.hero).toLowerCase().includes(q)) return false;
      if (state.tab === "skins" && state.hero !== "all" && item.hero !== state.hero) return false;
      if (state.owned === "owned" && !owned.has(item.id)) return false;
      if (state.owned === "missing" && owned.has(item.id)) return false;
      return true;
    });
    if (state.sort === "name") list.sort((a, b) => String(a.name).localeCompare(String(b.name), undefined, { sensitivity: "base" }));
    if (state.sort === "hero") list.sort((a, b) => heroLabel(a.hero).localeCompare(heroLabel(b.hero)) || String(a.name).localeCompare(String(b.name)));
    if (state.sort === "owned") list.sort((a, b) => (owned.has(b.id) ? 1 : 0) - (owned.has(a.id) ? 1 : 0) || String(a.name).localeCompare(String(b.name)));
    if (state.sort === "missing") list.sort((a, b) => (owned.has(a.id) ? 1 : 0) - (owned.has(b.id) ? 1 : 0) || String(a.name).localeCompare(String(b.name)));
    return list;
  }

  function applyFilters() {
    if (!state.ready) return;
    const list = currentList();
    const owned = ownedSet(state.tab);
    const wrap = $("#collectionCards");
    $("#heroFilterWrap").hidden = state.tab !== "skins";

    if (!list.length) {
      const hasFilters = state.query || state.owned !== "all" || state.hero !== "all";
      wrap.innerHTML = `<div class="hub-empty" style="grid-column:1/-1">
        <b>${hasFilters ? "Nothing matches these filters" : "This list is empty"}</b>
        <p>${hasFilters ? "Clear the search or choose another filter." : "The archive did not return any entries."}</p>
      </div>`;
      paintCount();
      return;
    }

    wrap.innerHTML = list.map((item, index) => {
      const have = owned.has(item.id);
      const thumb = state.thumbs[item.id];
      const art = (thumb && thumb.thumb) || item.thumb || item.art || "";
      const initial = String(item.name).trim().charAt(0).toUpperCase() || "?";
      const sub = state.tab === "skins" ? heroLabel(item.hero) : "Home Village scenery";
      const eager = index < 6;
      const size = thumb ? ` width="${thumb.w}" height="${thumb.h}"` : "";
      return `<article class="hub-card${have ? " is-owned" : ""}" data-id="${esc(item.id)}" data-kind="${state.tab}">
        <button class="hub-card__media" type="button" data-preview="${esc(item.id)}" aria-label="Preview ${esc(item.name)}">
          ${art ? `<img src="${esc(art)}" alt=""${size} loading="${eager ? "eager" : "lazy"}"${eager ? ' fetchpriority="high"' : ""} decoding="async" class="pdx-img">` : ""}
          <span class="hub-card__silhouette"${art ? " hidden" : ""} aria-hidden="true">${esc(initial)}</span>
          <span class="hub-card__flag"${have ? "" : " hidden"}>Owned</span>
        </button>
        <div class="hub-card__body">
          <h3 class="hub-card__title">${esc(item.name)}</h3>
          <p class="hub-card__sub">${esc(sub)}</p>
          <button class="hub-card__toggle" type="button" data-toggle="${esc(item.id)}" aria-pressed="${have ? "true" : "false"}">${have ? "✓ Owned" : "Mark as owned"}</button>
        </div>
      </article>`;
    }).join("");

    wrap.querySelectorAll("img").forEach(img => {
      const show = () => img.classList.add("pdx-img-in");
      if (img.complete && img.naturalWidth) show();
      else img.addEventListener("load", show, { once: true });
      img.addEventListener("error", () => {
        img.remove();
        const silhouette = img.parentElement && img.parentElement.querySelector(".hub-card__silhouette");
        if (silhouette) silhouette.hidden = false;
      }, { once: true });
    });
    paintCount();
  }

  /* ---------------------------------------------------------- lightbox */
  let lightboxOpen = false;
  let lightboxId = "";

  function openPreview(id) {
    lightboxId = id;
    lightboxOpen = true;
    paintLightbox();
    $("#itemView").hidden = false;
    $("#itemViewClose").focus();
  }

  function paintLightbox() {
    const item = (state.tab === "skins" ? state.skins : state.sceneries).find(x => x.id === lightboxId);
    if (!item) return;
    const owned = ownedSet(state.tab).has(item.id);
    const art = item.art || item.thumb || "";
    const facts = [];
    if (state.tab === "skins") facts.push(["Hero", heroLabel(item.hero)]);
    if (item.season) facts.push(["Season", item.season]);
    if (item.released) facts.push(["Released", item.released]);
    if (item.source) facts.push(["Source", item.source]);
    if (item.priceTier) facts.push(["Price tier", item.priceTier]);
    const verifiedNote = facts.length
      ? "Only the fields above are on file. Empty fields are not guessed."
      : "Release details are not verified for this entry. The name and art are the only facts on file.";

    $("#itemViewTitle").textContent = item.name;
    $("#itemViewArt").innerHTML = art
      ? `<img src="${esc(art)}" alt="${esc(item.name)} preview">`
      : `<div class="hub-empty" style="border:0;background:transparent"><b>${esc(item.name)}</b><p>No art is on file for this entry, so there is nothing to preview.</p></div>`;
    $("#itemViewBody").innerHTML = `
      <div class="hub-row">
        <span class="hub-badge">${state.tab === "skins" ? "Hero skin" : "Scenery"}</span>
        <span class="hub-badge ${owned ? "hub-badge--api" : "hub-badge--warn"}">${owned ? "Marked owned" : "Not marked"}</span>
      </div>
      <dl class="hub-facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
      <p class="hub-note">${esc(verifiedNote)}</p>
      <button class="pdx-btn" type="button" data-toggle="${esc(item.id)}" aria-pressed="${owned ? "true" : "false"}">${owned ? "✓ Owned — untick to remove" : "Mark as owned"}</button>
      ${item.sourceUrl ? `<p class="hub-note"><a href="${esc(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">Source for this entry ↗</a></p>` : ""}`;
  }

  function closePreview() {
    lightboxOpen = false;
    $("#itemView").hidden = true;
  }

  /* ----------------------------------------------------------- wiring */
  function setTab(tab) {
    state.tab = tab === "sceneries" ? "sceneries" : "skins";
    document.querySelectorAll("[data-tab]").forEach(btn => {
      btn.setAttribute("aria-selected", btn.dataset.tab === state.tab ? "true" : "false");
      btn.tabIndex = btn.dataset.tab === state.tab ? 0 : -1;
    });
    state.hero = "all";
    state.sort = "name";
    $("#sort").value = "name";
    paintHeroChips();
    applyFilters();
  }

  function bind() {
    document.querySelectorAll("[data-tab]").forEach(btn => {
      btn.addEventListener("click", () => setTab(btn.dataset.tab));
      btn.addEventListener("keydown", event => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const tabs = Array.from(document.querySelectorAll("[data-tab]"));
        const at = tabs.indexOf(btn);
        const next = tabs[(at + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        setTab(next.dataset.tab);
      });
    });

    $("#heroChips").addEventListener("click", event => {
      const btn = event.target.closest("[data-hero]");
      if (!btn) return;
      state.hero = btn.dataset.hero;
      paintHeroChips();
      applyFilters();
    });

    $("#collectionSearch").addEventListener("input", event => {
      state.query = event.target.value;
      applyFilters();
    });
    $("#ownedFilter").addEventListener("change", event => { state.owned = event.target.value; applyFilters(); });
    $("#sort").addEventListener("change", event => { state.sort = event.target.value; applyFilters(); });

    $("#collectionCards").addEventListener("click", event => {
      const preview = event.target.closest("[data-preview]");
      if (preview) { openPreview(preview.dataset.preview); return; }
      const toggle = event.target.closest("[data-toggle]");
      if (toggle) { toggleOwned(state.tab, toggle.dataset.toggle); }
    });

    $("#itemViewClose").addEventListener("click", closePreview);
    $("#itemView").addEventListener("click", event => {
      if (event.target === $("#itemView")) closePreview();
      const toggle = event.target.closest("[data-toggle]");
      if (toggle) toggleOwned(state.tab, toggle.dataset.toggle);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && lightboxOpen) closePreview();
    });

    document.addEventListener("pdx:synced", () => {
      paintProgress();
      applyFilters();
    });
  }

  function start() {
    bind();
    load();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
