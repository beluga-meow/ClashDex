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
  const C = window.PDXCosmetics;

  /* The catalog entry is matched to the game record by name and hero. Only an
     exact name match borrows a price, so an unknown entry stays unpriced. */
  function cosmeticFor(item, kind) {
    if (!C || !item) return null;
    return kind === "sceneries" ? C.find("scenery", item.name) : C.find("skin", item.name, item.hero);
  }

  function ownedRows(data) {
    const rows = [];
    state.skins.forEach(item => {
      if (data.skins.includes(item.id)) rows.push({ item, kind: "skins", record: cosmeticFor(item, "skins") });
    });
    state.sceneries.forEach(item => {
      if (data.sceneries.includes(item.id)) rows.push({ item, kind: "sceneries", record: cosmeticFor(item, "sceneries") });
    });
    return rows;
  }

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
        fetch("./assets/data/skins.json?v=cdbdba9c", { cache: "no-cache" }).then(r => toJSON(r)),
        fetch("./assets/data/sceneries.json?v=1fd605dc", { cache: "no-cache" }).then(r => toJSON(r)),
        fetch("./assets/data/thumbs.json?v=0718d5a6", { cache: "no-cache" }).then(r => r.ok ? r.json() : { items: {} }).catch(() => ({ items: {} })),
      ]);
      state.thumbs = (thumbsDoc && thumbsDoc.items) || {};
      /* Prices are optional: if this file fails, the page still counts ticks
         and says no price is on file. */
      await (C ? C.load() : Promise.resolve(null));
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
    paintValue(data);
  }

  /* The store keeps the Gold Pass count the owner typed in. It is their own
     number, not an API field. */
  function saveGoldPasses(count) {
    const data = window.PDXStore.collection();
    data.goldPasses = count;
    window.PDXStore.saveCollection(data);
    paintValue(data);
    const skinsOwned = state.skins.filter(s => data.skins.includes(s.id)).length;
    const sceneriesOwned = state.sceneries.filter(s => data.sceneries.includes(s.id)).length;
    paintReport(data, skinsOwned, sceneriesOwned);
  }

  /* The value panel: shop prices on record, plus the Gold Pass count. Gems are
     turned into dollars at one stated rate (1,200 gems = $9.99), and the note
     says so. A record with no price adds nothing. */
  function paintValue(data) {
    const kpis = $("#collectionValueKpis");
    const note = $("#collectionValueNote");
    const listBox = $("#collectionValueList");
    const passInput = $("#goldPasses");
    if (!kpis || !note || !listBox) return;
    if (passInput) passInput.value = String(data.goldPasses || 0);

    const rows = ownedRows(data);
    const totals = C && C.ready() ? C.totals(rows.map(row => row.record ? row.record.price : null)) : null;
    const passes = data.goldPasses || 0;
    const passValue = C ? passes * C.GOLD_PASS_USD : 0;

    if (!totals) {
      kpis.innerHTML = kpi("\u2014", "Prices did not load");
      note.textContent = "The price file did not load, so this page shows counts only.";
      listBox.innerHTML = "";
      return;
    }

    kpis.innerHTML = [
      kpi(C.money(totals.usdTotal + passValue), "Shop value of your ticks", true),
      kpi(C.money(totals.usd + passValue), "Bought for cash"),
      kpi(num(totals.gems) + " gems", "Bought with gems"),
      kpi(num(totals.earned + totals.unknown), "No money price"),
    ].join("");

    const passNote = passes
      ? ` ${num(passes)} Gold Pass${passes === 1 ? "" : "es"} at ${C.money(C.GOLD_PASS_USD)} each.`
      : " Add the Gold Pass seasons you bought to count them too.";
    const earnedNote = totals.earned
      ? ` ${num(totals.earned)} item${totals.earned === 1 ? " is" : "s are"} earned only and ${totals.earned === 1 ? "adds" : "add"} no money value.`
      : "";
    const unknownNote = totals.unknown
      ? ` ${num(totals.unknown)} owned item${totals.unknown === 1 ? " has" : "s have"} no verified price and ${totals.unknown === 1 ? "is" : "are"} not counted.`
      : "";
    note.textContent = `US shop prices before tax. Gems are converted at 1,200 gems for $9.99.${passNote}${earnedNote}${unknownNote}`.trim();

    const priced = rows.filter(row => row.record && row.record.price && ["usd", "gems", "free"].includes(row.record.price.kind));
    listBox.innerHTML = priced.length
      ? priced.sort((a, b) => String(a.item.name).localeCompare(String(b.item.name))).map(row =>
        `<li><b>${esc(row.item.name)}</b> — ${esc(C.priceText(row.record.price))}${row.record.released ? ` · ${esc(row.record.released)}` : ""} <span class="cosmetic-basis">${esc(row.record.price.basis || "")}</span></li>`).join("")
      : `<li>No owned item has a verified price yet. Mark items owned above; a price appears only when the record states one.</li>`;
  }

  /* Reads every saved village export on this device and ticks the skins and
     sceneries the export lists. A name with no catalog entry is skipped and
     counted in the status line. */
  async function importFromExports(button) {
    const status = $("#collectionImportStatus");
    if (!C || !C.ready()) { status.textContent = "The cosmetics file did not load, so nothing was read."; return; }
    const stored = window.PDXStore.analysis();
    const gameSkins = new Set();
    const gameSceneries = new Set();
    Object.keys(stored.byTag || {}).forEach(tag => {
      const items = stored.byTag[tag] && stored.byTag[tag].import && stored.byTag[tag].import.cosmeticItems;
      if (!items) return;
      ["skins", "skins2"].forEach(key => (items[key] || []).forEach(id => { if (Number.isInteger(id)) gameSkins.add(id); }));
      ["sceneries", "sceneries2"].forEach(key => (items[key] || []).forEach(id => { if (Number.isInteger(id)) gameSceneries.add(id); }));
    });
    if (!gameSkins.size && !gameSceneries.size) {
      status.textContent = "No saved village export with cosmetics is on this device. Import an export on the Village Analysis page first.";
      return;
    }
    if (button) button.disabled = true;
    try {
      const skinByName = new Map();
      state.skins.forEach(item => skinByName.set(C.norm(item.name) + "|" + item.hero, item.id));
      const sceneryByName = new Map();
      state.sceneries.forEach(item => sceneryByName.set(C.norm(item.name), item.id));
      const data = window.PDXStore.collection();
      let skins = 0, sceneries = 0, missed = 0;
      gameSkins.forEach(id => {
        const record = C.byId(id, "skin");
        const catalog = record ? skinByName.get(C.norm(record.name) + "|" + record.hero) : null;
        if (!catalog) { missed += 1; return; }
        if (!data.skins.includes(catalog)) skins += 1;
        data.skins.push(catalog);
      });
      gameSceneries.forEach(id => {
        const record = C.byId(id, "scenery");
        const catalog = record ? sceneryByName.get(C.norm(record.name)) : null;
        if (!catalog) { missed += 1; return; }
        if (!data.sceneries.includes(catalog)) sceneries += 1;
        data.sceneries.push(catalog);
      });
      window.PDXStore.saveCollection(data);
      paintProgress();
      applyFilters();
      status.textContent = `Ticked ${skins} new skin${skins === 1 ? "" : "s"} and ${sceneries} new scener${sceneries === 1 ? "y" : "ies"} from your saved export.${missed ? ` ${missed} item${missed === 1 ? "" : "s"} had no catalog match and ${missed === 1 ? "was" : "were"} left out.` : ""}`;
    } catch (error) {
      status.textContent = "The saved export could not be read: " + (error.message || "unknown error");
    } finally {
      if (button) button.disabled = false;
    }
  }

  /* A short report of what the ticks add up to. */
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
      ["Gold Passes", `${num(data.goldPasses || 0)} marked · ${C ? C.money(C.GOLD_PASS_USD) + " each" : "price not loaded"}`],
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
      const game = cosmeticFor(item, state.tab);
      const price = game ? C.priceText(game.price) : "";
      return `<article class="hub-card${have ? " is-owned" : ""}" data-id="${esc(item.id)}" data-kind="${state.tab}">
        <button class="hub-card__media" type="button" data-preview="${esc(item.id)}" aria-label="Preview ${esc(item.name)}">
          ${art ? `<img src="${esc(art)}" alt=""${size} loading="${eager ? "eager" : "lazy"}"${eager ? ' fetchpriority="high"' : ""} decoding="async" class="pdx-img">` : ""}
          <span class="hub-card__silhouette"${art ? " hidden" : ""} aria-hidden="true">${esc(initial)}</span>
          <span class="hub-card__flag"${have ? "" : " hidden"}>Owned</span>
        </button>
        <div class="hub-card__body">
          <h3 class="hub-card__title">${esc(item.name)}</h3>
          <p class="hub-card__sub">${esc(sub)}</p>
          ${price && price !== "No price on file" ? `<p class="hub-card__price">${esc(price)}</p>` : ""}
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
    const game = cosmeticFor(item, state.tab);
    if (game) {
      facts.push(["Shop price", C.priceText(game.price)]);
      if (game.price && game.price.basis) facts.push(["Price basis", game.price.basis]);
      if (game.released && !item.released) facts.push(["Released", game.released]);
      if (game.id) facts.push(["Game id", game.id]);
    }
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
    const passInput = $("#goldPasses");
    if (passInput) passInput.addEventListener("change", event => {
      const count = Math.max(0, Math.min(500, parseInt(event.target.value, 10) || 0));
      event.target.value = String(count);
      saveGoldPasses(count);
    });
    const importButton = $("#importCosmetics");
    if (importButton) importButton.addEventListener("click", () => importFromExports(importButton));
    document.addEventListener("pdx:collection-change", () => { paintProgress(); applyFilters(); });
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
