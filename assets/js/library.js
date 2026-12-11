/* PekkaDex — Base Library + Army Library.
   One script powers bases.html and armies.html. It reads the page's
   data-library attribute, loads assets/data/<page>.json and renders filters,
   cards and a detail view. Filters are mirrored into the query string so a
   filtered library can be linked, and ?base=<id> / ?army=<id> opens a detail.

   Nothing is invented here: records come from the JSON and every unverified
   field is shown as unverified. */
(() => {
  "use strict";

  const page = document.body.dataset.library;
  const root = document.getElementById("libApp");
  if (!page || !root || window.__pdxLibrary) return;
  window.__pdxLibrary = true;

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const esc = value =>
    String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const TH_EXT = { 2: "png", 3: "png", 4: "png", 5: "png", 6: "png", 7: "png", 8: "png", 9: "png", 10: "webp", 11: "webp", 12: "png", 13: "webp", 14: "png", 15: "png", 16: "webp", 17: "webp", 18: "webp", 19: "webp" };
  const thImage = th => (TH_EXT[th] ? `./assets/townhalls/th-${th}.${TH_EXT[th]}` : "");
  const bhImage = bh => `./assets/builder-halls/bh${bh}_min.jpg`;

  const isBuilder = page === "builderbases";
  const CONFIG = {
    bases: {
      file: "./assets/data/bases.json",
      key: "id",
      param: "base",
      label: "base layout",
      plural: "layouts",
      sorts: [
        ["verified", "Verified links first"],
        ["newest", "TH: high to low"],
        ["oldest", "TH: low to high"],
        ["name", "Name A to Z"]
      ]
    },
    builderbases: {
      file: "./assets/data/builder-bases.json",
      key: "id",
      param: "base",
      label: "base layout",
      plural: "layouts",
      sorts: [
        ["verified", "Verified links first"],
        ["newest", "BH: high to low"],
        ["oldest", "BH: low to high"],
        ["name", "Name A to Z"]
      ]
    },
    armies: {
      file: "./assets/data/armies.json",
      key: "id",
      param: "army",
      label: "army",
      plural: "armies",
      sorts: [
        ["verified", "Verified records first"],
        ["newest", "TH req: high to low"],
        ["oldest", "TH req: low to high"],
        ["name", "Name A to Z"]
      ]
    }
  }[page];

  const state = { th: "", cat: "All", q: "", sort: "newest", savedOnly: false, records: [], cats: [], meta: null, openId: null };
  let lastFocus = null;
  const FAV_KEY = "pdx.favorites";
  function favStore() { try { return JSON.parse(localStorage.getItem(FAV_KEY) || "{}"); } catch (_) { return {}; } }
  function favList() { const s = favStore(); return Array.isArray(s[page]) ? s[page] : []; }
  function isFav(id) { return favList().includes(id); }
  function toggleFav(id) {
    const store = favStore();
    const list = Array.isArray(store[page]) ? store[page] : [];
    const next = list.includes(id) ? list.filter(x => x !== id) : list.concat(id);
    store[page] = next;
    try { localStorage.setItem(FAV_KEY, JSON.stringify(store)); } catch (_) {}
    return next.includes(id);
  }

  const RECENT_KEY = "pdx.recentBases";
  function recentList() { try { const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); return Array.isArray(raw) ? raw : []; } catch (_) { return []; } }
  function pushRecent(id) {
    if (!(page === "bases" || isBuilder)) return;
    try {
      const next = [id].concat(recentList().filter(x => x !== id)).slice(0, 8);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch (_) {}
  }
  async function saveToSupabase(table, row) {
    const sb = (window.supabaseClient && window.supabaseClient.auth) ? window.supabaseClient : null;
    if (!sb) return false;
    try {
      const { data: sessionData } = await sb.auth.getSession();
      const userId = sessionData?.session?.user?.id || null;
      const { error } = await sb.from(table).insert({ user_id: userId, ...row });
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn(`Supabase ${table} insert failed`, err);
      return false;
    }
  }

  function openSubmitModal() {
    const veil = document.createElement("div");
    veil.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px";
    const box = document.createElement("div");
    box.style.cssText = "background:#fff;max-width:480px;width:100%;padding:20px;border-radius:12px;max-height:90vh;overflow:auto";
    box.innerHTML = `<h3 style="margin:0 0 12px">Submit a base layout</h3>
      <p style="font-size:13px;margin:0 0 12px">Submissions are reviewed before publishing. Paste a genuine Supercell copy-base link only.</p>
      <label style="display:block;margin-bottom:8px">Name<input class="pdx-input" id="subName" style="width:100%"></label>
      <label style="display:block;margin-bottom:8px">Town Hall<select class="pdx-select" id="subTh" style="width:100%">${Array.from({length:19},(_,i)=>i+1).map(n=>`<option>${n}</option>`).join("")}</select></label>
      <label style="display:block;margin-bottom:8px">Category<select class="pdx-select" id="subCat" style="width:100%"><option>War</option><option>CWL</option><option>Farming</option><option>Trophy</option><option>Hybrid</option><option>Anti-3 Star</option></select></label>
      <label style="display:block;margin-bottom:8px">Copy-base link (link.clashofclans.com/...)<input class="pdx-input" id="subLink" style="width:100%"></label>
      <label style="display:block;margin-bottom:8px">Creator<input class="pdx-input" id="subCreator" style="width:100%"></label>
      <label style="display:block;margin-bottom:8px">Source URL<input class="pdx-input" id="subSource" style="width:100%"></label>
      <div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="pdx-btn pdx-btn--wood" id="subSend">Open GitHub issue</button><button type="button" class="pdx-btn pdx-btn--ghost" id="subClose" style="color:var(--c-ink)">Cancel</button></div>`;
    veil.appendChild(box);
    document.body.appendChild(veil);
    const close = () => veil.remove();
    box.querySelector("#subClose").addEventListener("click", close);
    veil.addEventListener("click", e => { if (e.target === veil) close(); });
    box.querySelector("#subSend").addEventListener("click", async () => {
      const name = box.querySelector("#subName").value.trim();
      const th = box.querySelector("#subTh").value;
      const cat = box.querySelector("#subCat").value;
      const link = box.querySelector("#subLink").value.trim();
      const creator = box.querySelector("#subCreator").value.trim();
      const source = box.querySelector("#subSource").value.trim();
      if (!name) { toast("Please enter a name."); return; }
      let savedRemote = false;
      savedRemote = await saveToSupabase("base_submissions", {
        name,
        town_hall: Number(th),
        category: cat || null,
        copy_link: link || null,
        creator: creator || null,
        source_url: source || null
      });
      try {
        const list = JSON.parse(localStorage.getItem("pdx.submissions") || "[]");
        list.unshift({ name, th, cat, link, creator, source, date: new Date().toISOString(), remote: savedRemote });
        localStorage.setItem("pdx.submissions", JSON.stringify(list.slice(0, 50)));
      } catch (_) {}
      const body = encodeURIComponent(`Name: ${name}\nTH: ${th}\nCategory: ${cat}\nCopy link: ${link}\nCreator: ${creator}\nSource: ${source}`);
      window.open(`https://github.com/beluga-meow/ClashDex/issues/new?title=${encodeURIComponent("Base submission: " + name)}&body=${body}`, "_blank");
      toast(savedRemote ? "Submission saved to Supabase and GitHub issue opened." : "Submission saved locally and GitHub issue opened.");
      close();
    });
  }
  async function openReportModal(id) {
    const record = (state.records || []).find(r => r.id === id);
    const name = record ? record.name : id;
    const url = `https://github.com/beluga-meow/ClashDex/issues/new?title=${encodeURIComponent("Report layout: " + name)}&body=${encodeURIComponent("Layout id: " + id + "\nReported from PekkaDex Base Library.")}`;
    let savedRemote = false;
    savedRemote = await saveToSupabase("base_reports", {
      base_id: String(id),
      reason: "outdated-or-broken",
      details: `Reported from PekkaDex Base Library (${name})`
    });
    try {
      const list = JSON.parse(localStorage.getItem("pdx.reports") || "[]");
      list.unshift({ id, date: new Date().toISOString(), remote: savedRemote });
      localStorage.setItem("pdx.reports", JSON.stringify(list.slice(0, 50)));
    } catch (_) {}
    window.open(url, "_blank");
    toast(savedRemote ? "Report saved to Supabase and GitHub issue opened." : "Report recorded and GitHub issue opened.");
  }

  function openZoom(src) {
    const veil = document.createElement("div");
    veil.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;z-index:9999;cursor:zoom-out";
    const img = document.createElement("img");
    img.src = src; img.alt = "Base screenshot"; img.style.cssText = "max-width:95vw;max-height:95vh;object-fit:contain";
    veil.appendChild(img);
    veil.addEventListener("click", () => veil.remove());
    document.body.appendChild(veil);
  }

  function renderRecent() {
    const wrap = $("#libRecent");
    if (!wrap || !(page === "bases" || isBuilder)) return;
    const ids = recentList();
    const records = ids.map(id => state.records.find(r => r.id === id)).filter(Boolean);
    if (!records.length) { wrap.innerHTML = ""; return; }
    wrap.innerHTML = `<h3 class="lib-recent__title">Recently viewed</h3><div class="lib-recent__strip">${records.map(r => {
      const key = isBuilder ? "bh" : "th"; const prefix = isBuilder ? "BH" : "TH";
      return `<button type="button" class="lib-recent__chip" data-open="${esc(r.id)}">${prefix} ${r[key]} · ${esc(r.name)}</button>`;
    }).join("")}</div>`;
  }

  /* ------------------------------------------------------------ utilities */
  let toastEl = null;
  let toastTimer = 0;
  function toast(message) {
    const text = String(message || "");
    if (!text) return;
    if (!toastEl) {
      toastEl = document.createElement("p");
      toastEl.className = "lib-toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("on"), 2800);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_) { /* fall through to the legacy path */ }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch (_) {
      return false;
    }
  }

  const norm = value => String(value || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

  /* --------------------------------------------------------------- filters */
  function readUrl() {
    const params = new URLSearchParams(location.search);
    if (/^(1[0-9]|[1-9])$/.test(params.get("th") || "")) state.th = params.get("th");
    else {
      try {
        const saved = localStorage.getItem("pdx.th");
        if (/^(1[0-9]|[1-9])$/.test(saved || "")) state.th = saved;
      } catch (_) { /* ignore */ }
    }
    if (params.get("cat")) state.cat = params.get("cat");
    if (params.get("q")) state.q = params.get("q").slice(0, 60);
    if (params.get("sort") && CONFIG.sorts.some(s => s[0] === params.get("sort"))) state.sort = params.get("sort");
    if (params.get("saved") === "1") state.savedOnly = true;
    return params.get(CONFIG.param);
  }

  function writeUrl() {
    const params = new URLSearchParams();
    if (state.th) params.set("th", state.th);
    if (state.cat !== "All") params.set("cat", state.cat);
    if (state.q) params.set("q", state.q);
    if (state.sort !== "newest") params.set("sort", state.sort);
    if (state.savedOnly) params.set("saved", "1");
    if (state.openId) params.set(CONFIG.param, state.openId);
    const query = params.toString();
    history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
  }

  function categories() {
    /* Every declared category is offered, even an empty one: hiding it would
       suggest the category does not exist rather than that no entry is on file. */
    return ["All"].concat(state.meta.categories || []);
  }

  function matches(record) {
    if (state.th && (page === "bases" || isBuilder) && String(isBuilder ? record.bh : record.th) !== state.th) return false;
    if (state.th && page === "armies") {
      const level = Number(state.th);
      if (level < record.minTh || level > record.maxTh) return false;
    }
    if (state.cat !== "All" && !(record.categories || []).includes(state.cat)) return false;
    if (state.savedOnly && !isFav(record.id)) return false;
    if (state.q) {
      const haystack = norm([record.name, record.army, record.spells, record.note, record.heroes, (record.categories || []).join(" ")].filter(Boolean).join(" "));
      if (!norm(state.q).split(" ").every(word => haystack.includes(word))) return false;
    }
    return true;
  }

  function visible() {
    const list = state.records.filter(matches);
    const byName = (a, b) => a.name.localeCompare(b.name);
    if (state.sort === "name") return list.sort(byName);
    if (state.sort === "verified") {
      if (page === "bases" || isBuilder) { const key = isBuilder ? "bh" : "th"; return list.sort((a, b) => Number(b.linkVerified) - Number(a.linkVerified) || b[key] - a[key] || byName(a, b)); }
      return list.sort((a, b) => Number(b.verified) - Number(a.verified) || b.minTh - a.minTh || byName(a, b));
    }
    if (page === "bases" || isBuilder) {
      const key = isBuilder ? "bh" : "th";
      return list.sort((a, b) => (state.sort === "oldest" ? a[key] - b[key] : b[key] - a[key]) || byName(a, b));
    }
    return list.sort((a, b) => (state.sort === "oldest" ? a.minTh - b.minTh : b.minTh - a.minTh) || byName(a, b));
  }

  /* A filter re-render replaces the buttons, which would drop keyboard focus
     to the page body; put it back on the button that was just pressed. */
  function refocus(scope, attribute, value) {
    const node = $$(`[${attribute}]`, $(scope) || document)
      .find(button => button.getAttribute(attribute) === value);
    if (node) node.focus();
  }

  /* ---------------------------------------------------------------- render */
  function renderThs() {
    const wrap = $("#libThs");
    if (!wrap) return;
    let html = `<button type="button" class="lib-th lib-th--all" data-th="" aria-pressed="${state.th === ""}">
        <b style="font-size:22px;line-height:1">★</b><small>All</small>
      </button>`;
    if (isBuilder) {
      for (let level = 10; level >= 3; level--) {
        const image = bhImage(level);
        html += `<button type="button" class="lib-th" data-th="${level}" aria-pressed="${state.th === String(level)}" aria-label="Builder Hall ${level}">
          ${image ? `<img src="${image}" alt="" width="40" height="40" loading="lazy" decoding="async">` : `<b>BH</b>`}
          <b>${level}</b><small>BH</small>
        </button>`;
      }
    } else {
      for (let level = 19; level >= 1; level--) {
        const image = thImage(level);
        html += `<button type="button" class="lib-th" data-th="${level}" aria-pressed="${state.th === String(level)}" aria-label="Town Hall ${level}">
          ${image ? `<img src="${image}" alt="" width="40" height="40" loading="lazy" decoding="async">` : `<b>TH</b>`}
          <b>${level}</b><small>TH</small>
        </button>`;
      }
    }
    wrap.innerHTML = html;
  }

  function renderCats() {
    const wrap = $("#libCats");
    if (!wrap) return;
    wrap.innerHTML = state.cats
      .map(cat => `<button type="button" class="lib-chip" data-cat="${esc(cat)}" aria-pressed="${state.cat === cat}">${esc(cat)}</button>`)
      .join("");
  }

  function renderSort() {
    const select = $("#libSort");
    if (!select) return;
    select.innerHTML = CONFIG.sorts.map(([value, label]) => `<option value="${value}">${esc(label)}</option>`).join("");
    select.value = state.sort;
  }

  function media(record) {
    if (page === "bases" || isBuilder) {
      const key = isBuilder ? "bh" : "th";
      const prefix = isBuilder ? "BH" : "TH";
      const image = isBuilder ? bhImage(record.bh) : thImage(record.th);
      return `<div class="lib-card__media">
        <div class="lib-card__badges"><span class="pdx-badge">${prefix} ${record[key]}</span></div>
        ${image ? `<img src="${image}" alt="${prefix} ${record[key]}" width="128" height="128" loading="lazy" decoding="async">` : ""}
      </div>`;
    }
    /* No army or layout screenshots exist in the repository, so the card
       shows the real Town Hall artwork for the army's lowest Town Hall. It is
       labelled as Town Hall art, never as a picture of the composition. */
    const image = thImage(record.minTh);
    return `<div class="lib-card__media lib-card__media--army">
      <div class="lib-card__badges"><span class="pdx-badge">TH ${record.minTh}+</span></div>
      ${image ? `<img src="${image}" alt="Town Hall ${record.minTh} artwork" width="128" height="128" loading="lazy" decoding="async">` : ""}
    </div>`;
  }

  function card(record) {
    const pills = (record.categories || []).slice(0, 2).map(cat => `<span class="lib-pill">${esc(cat)}</span>`).join("");
    if (page === "bases" || isBuilder) {
      const key = isBuilder ? "bh" : "th";
      const prefix = isBuilder ? "BH" : "TH";
      return `<article class="lib-card" data-card="${esc(record.id)}">
        ${media(record)}
        <div class="lib-card__body">
          <div class="lib-meta"><span class="lib-pill lib-pill--th">${prefix} ${record[key]}</span>${pills}</div>
          <h3 class="lib-card__title">${esc(record.name)}</h3>
          ${record.note ? `<p class="lib-copy">${esc(record.note)}</p>` : ""}
          <span class="lib-flag">Link supplied with the project · not re-tested</span>
          <div class="lib-card__actions">
            <button type="button" class="pdx-btn pdx-btn--wood" data-open="${esc(record.id)}">View details</button>
            ${record.link ? `<button type="button" class="pdx-btn pdx-btn--ghost" data-copy="${esc(record.id)}" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none">Copy base link</button>` : `<a class="pdx-btn pdx-btn--ghost" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none" href="${esc(record.sourceUrl || (isBuilder ? 'https://clashofclans-layouts.com/builder_hall_bases/' : 'https://clashofclans-layouts.com/plans/th_' + record.th + '/'))}" target="_blank" rel="noopener noreferrer">Browse source</a>`}
            <button type="button" class="pdx-btn pdx-btn--ghost lib-fav-btn" data-fav="${esc(record.id)}" aria-pressed="${isFav(record.id)}" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none">${isFav(record.id) ? "♥ Saved" : "♡ Save"}</button>
          </div>
        </div>
      </article>`;
    }
    return `<article class="lib-card" data-card="${esc(record.id)}">
      ${media(record)}
      <div class="lib-card__body">
        <div class="lib-meta"><span class="lib-pill lib-pill--th">TH ${record.minTh}–${record.maxTh}</span>${pills}</div>
        <h3 class="lib-card__title">${esc(record.name)}</h3>
        <p class="lib-copy">${esc(record.army)}</p>
        <div class="lib-meta"><span class="lib-pill">${esc(record.difficulty)}</span><span class="lib-pill">${esc(record.type)}</span></div>
        <span class="lib-flag">Community recommendation · not re-tested</span>
        <div class="lib-card__actions">
          <button type="button" class="pdx-btn pdx-btn--wood" data-open="${esc(record.id)}">View details</button>
          <button type="button" class="pdx-btn pdx-btn--ghost" data-copy="${esc(record.id)}" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none">Copy army list</button>
        </div>
      </div>
    </article>`;
  }

  function coverage() {
    if (page !== "bases" && !isBuilder) return "";
    const key = isBuilder ? "bh" : "th";
    const maxLevel = isBuilder ? 10 : 19;
    const minLevel = isBuilder ? 3 : 1;
    const halls = new Set(state.records.map(record => record[key]));
    const missing = [];
    for (let level = maxLevel; level >= minLevel; level--) if (!halls.has(level)) missing.push(level);
          const checked = state.meta.lastChecked || state.meta.verifiedOn || "not recorded";
      const prefix = isBuilder ? "BH" : "TH";
      return `Last data check <time datetime="${esc(checked)}">${esc(checked)}</time>. ` +
      `${state.records.length} linked layouts cover ${prefix}${Math.min(...halls)}–${prefix}${Math.max(...halls)}; ` +
      `no genuine link is on file yet for ${missing.length === 1 ? prefix : prefix + " "}${missing.join(", ")}.`;
  }

  function render() {
    const list = visible();
    const grid = $("#libGrid");
    const count = $("#libCount");
    const coverageEl = $("#libCoverage");
    if (coverageEl) coverageEl.textContent = coverage();
    if (count) count.textContent = `${list.length} ${list.length === 1 ? CONFIG.label : CONFIG.plural}`;
    renderRecent();

    if (!list.length) {
      const th = state.th ? `${isBuilder ? "BH" : "TH"}${state.th}` : "this filter";
      const sourceUrl = (page === "bases" || isBuilder) && state.th
        ? (isBuilder ? `https://clashofclans-layouts.com/builder_hall_bases/bh_${state.th}/` : `https://clashofclans-layouts.com/plans/th_${state.th}/`)
        : (isBuilder ? "https://clashofclans-layouts.com/builder_hall_bases/" : "https://clashofclans-layouts.com/");
      const baseEmpty = page === "bases" || isBuilder
        ? `<p class="lib-copy">No curated layout is on file for ${esc(th)} yet, so nothing is shown rather than a placeholder. Browse real layouts for this Town Hall on the community source, or clear the filters:</p>
           <div class="lib-source-links">
             <a class="pdx-btn pdx-btn--wood" href="${esc(sourceUrl)}" target="_blank" rel="noopener noreferrer">Browse ${esc(th)} layouts on clashofclans-layouts.com</a>
             <a class="pdx-btn pdx-btn--wood" href="https://cocbasefinder.com/" target="_blank" rel="noopener noreferrer">CocBaseFinder</a>
           </div>`
        : `<p class="lib-copy">No army is on file for ${esc(th)} yet.${state.cat !== "All" ? ` Nothing in ${esc(state.cat)} matches it.` : ""} Clear a filter, or check the same category at a nearby Town Hall.</p>`;
      grid.innerHTML = `<div class="lib-empty" style="grid-column:1/-1"><b>Nothing here yet</b>${baseEmpty}
        <div class="lib-source-links"><button type="button" class="pdx-btn pdx-btn--wood" id="libClear">Clear filters</button></div></div>`;
    } else {
      grid.innerHTML = list.map(card).join("");
    }
  }

  /* ---------------------------------------------------------------- detail */
  const veil = $("#libDetail");
  const body = $("#libDetailBody");
  const titleEl = $("#libDetailTitle");

  function recordFor(id) {
    return state.records.find(record => record.id === id) || null;
  }

  function detailBody(record) {
    if (page === "bases" || isBuilder) {
      const key = isBuilder ? "bh" : "th";
      const prefix = isBuilder ? "BH" : "TH";
      const img = isBuilder ? bhImage(record.bh) : thImage(record.th);
      return `
        <h2 class="lib-sheet__title" id="libDetailHeading">${esc(record.name)}</h2>
        <div class="lib-meta">
          <span class="lib-pill lib-pill--th">${prefix} ${record[key]}</span>
          ${(record.categories || []).map(cat => `<span class="lib-pill">${esc(cat)}</span>`).join("")}
          ${(record.tags || []).map(tag => `<span class="lib-pill">${esc(tag)}</span>`).join("")}
        </div>
        <div class="lib-sheet__art">
          ${img ? `<img src="${img}" alt="${prefix} ${record[key]} artwork" width="150" height="150" decoding="async">` : ""}
        </div>
        ${record.note ? `<div class="lib-block"><h4>About this layout</h4><p>${esc(record.note)}</p></div>` : ""}
        ${record.screenshot ? `<div class="lib-block"><h4>Layout screenshot</h4><img src="${esc(record.screenshot)}" alt="${esc(record.name)} screenshot" data-zoom-src="${esc(record.screenshot)}" style="max-width:100%;cursor:zoom-in;border-radius:8px" loading="lazy"></div>` : ""}
        <div class="lib-block">
          <h4>Copy Base link (Clash of Clans)</h4>
          ${record.link ? `
          <p>Open this on the phone that has Clash of Clans, or paste it into clan chat and tap it to import the layout. Marked unverified until tested in game.</p>
          <div class="lib-actions">
            <button type="button" class="pdx-btn pdx-btn--wood" data-copy="${esc(record.id)}">Copy base link</button>
            <a class="pdx-btn pdx-btn--ghost" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none" href="${esc(record.link)}" target="_blank" rel="noopener noreferrer">Open link</a>
          </div>` : `
          <p>No Supercell copy-base link is on file for this layout, so nothing is invented. Browse verified community layouts for this Town Hall and copy one from there:</p>
          <div class="lib-actions">
            <a class="pdx-btn pdx-btn--wood" href="${esc(record.sourceUrl || (isBuilder ? 'https://clashofclans-layouts.com/builder_hall_bases/' : 'https://clashofclans-layouts.com/plans/th_' + record.th + '/'))}" target="_blank" rel="noopener noreferrer">Browse ${isBuilder ? 'BH' : 'TH'}${record[isBuilder ? 'bh' : 'th']} layouts on clashofclans-layouts.com</a>
          </div>`}
        </div>
        <div class="lib-block">
          <h4>Verification</h4>
          <p>Level: ${esc(record.verification || "community-summary")}. Record verified: ${record.verified ? "yes" : "no"}. Copy Base link tested in game: ${record.linkVerified ? "yes" : "no"}.</p>
          <p>Last checked: ${esc(record.lastChecked || state.meta.lastChecked || state.meta.verifiedOn || "not recorded")}.</p>
          <p>Creator: ${esc(record.creator || "not recorded")}.</p>
          <p>Source: ${esc(record.source)}${record.sourceUrl ? ` (<a href="${esc(record.sourceUrl)}" target="_blank" rel="noopener noreferrer">source</a>)` : ""}.</p>
          <p>Date added: ${esc(record.dateAdded || "not recorded")}.</p>
          <div class="lib-actions" style="margin-top:8px"><button type="button" class="pdx-btn pdx-btn--ghost" data-report="${esc(record.id)}" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none">Report outdated / broken</button></div>
        </div>
        <details class="lib-block lib-warn">
          <summary>ⓘ Data notes</summary>
          <ul>${(record.unverified || []).map(item => `<li>${esc(item)}</li>`).join("")}</ul>
          <p>Layout screenshots are not on file, so ${prefix} artwork is shown instead. Links are labelled as supplied rather than re-tested.</p>
        </details>`;
    }
    return `
      <h2 class="lib-sheet__title" id="libDetailHeading">${esc(record.name)}</h2>
      <div class="lib-meta">
        <span class="lib-pill lib-pill--th">TH ${record.minTh}–${record.maxTh}</span>
        <span class="lib-pill">${esc(record.type)}</span>
        <span class="lib-pill">${esc(record.difficulty)}</span>
        ${(record.categories || []).map(cat => `<span class="lib-pill">${esc(cat)}</span>`).join("")}
      </div>
      <div class="lib-sheet__art lib-sheet__art--army">
        ${thImage(record.minTh) ? `<img src="${thImage(record.minTh)}" alt="Town Hall ${record.minTh} artwork" width="150" height="150" decoding="async">` : ""}
      </div>
      <p class="lib-art-note">Town Hall ${record.minTh} artwork — no army screenshot is on file.</p>
      <div class="lib-block"><h4>Army</h4><p>${esc(record.army)}</p></div>
      <div class="lib-block"><h4>Spells</h4><p>${esc(record.spells)}</p></div>
      <div class="lib-block"><h4>Siege machine</h4>
        <p>${record.siege ? esc(record.siege) : "Not specified for this army. Pick whichever siege machine your Town Hall has unlocked and that fits the entry point."}</p>
      </div>
      <div class="lib-block"><h4>Heroes and equipment</h4>
        <p>${esc(record.heroes)}</p>
        <p>${record.equipment ? esc(record.equipment) : "Equipment loadout is left open on purpose: it depends on the gear you own. The encyclopedia lists every piece with its levels."}</p>
      </div>
      <div class="lib-block"><h4>Attack plan</h4><ol>${(record.strategy || []).map(step => `<li>${esc(step)}</li>`).join("")}</ol></div>
      <div class="lib-block lib-warn"><h4>Watch out</h4><ul>${(record.risks || []).map(risk => `<li>${esc(risk)}</li>`).join("")}</ul></div>
      <div class="lib-block">
        <h4>Copy army</h4>
        ${record.copyArmy ? `
        <p>A community-supplied CopyArmy link is on file. It has a valid link.clashofclans.com shape, but it has not been tested in game by PekkaDex.</p>
        <div class="lib-actions">
          <button type="button" class="pdx-btn pdx-btn--wood" data-copy="${esc(record.id)}">Copy army link</button>
          <a class="pdx-btn pdx-btn--ghost" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none" href="${esc(record.copyArmy)}" target="_blank" rel="noopener noreferrer">Open link</a>
          <a class="pdx-btn pdx-btn--ghost" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none" href="./heroes.html#equipment">Hero equipment</a>
        </div>` : `
        <p>No verified CopyArmy web link is on file for this army. Copy the composition as text for clan chat instead of inventing a link.</p>
        <div class="lib-actions">
          <button type="button" class="pdx-btn pdx-btn--wood" data-copy="${esc(record.id)}">Copy army list</button>
          <a class="pdx-btn pdx-btn--ghost" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none" href="./heroes.html#equipment">Hero equipment</a>
        </div>`}
      </div>
      <div class="lib-block">
        <h4>Verification</h4>
        <p>Level: ${esc(record.verification || "community-summary")}. Record verified: ${record.verified ? "yes" : "no"}. CopyArmy link available: ${record.copyArmyVerified ? "yes" : "no"}.</p>
        <p>Last checked: ${esc(record.lastChecked || state.meta.lastChecked || state.meta.verifiedOn || "not recorded")}.</p>
        <p>Source: ${esc(record.source)}${record.sourceUrl ? ` (<a href="${esc(record.sourceUrl)}" target="_blank" rel="noopener noreferrer">source</a>)` : ""}.</p>
        <p>Composition and tactics are community recommendations, not official data. Verify against the current balance before a war attack.</p>
      </div>
      <details class="lib-block lib-warn">
        <summary>ⓘ Data notes</summary>
        <ul>${(record.unverified || []).map(item => `<li>${esc(item)}</li>`).join("")}</ul>
      </details>`;
  }

  function openDetail(id, updateUrl = true) {
    const record = recordFor(id);
    if (!record || !veil || !body) return;
    lastFocus = document.activeElement;
    state.openId = id;
    pushRecent(id);
    if (titleEl) titleEl.textContent = (page === "bases" || isBuilder) ? "Base details" : "Army details";
    body.innerHTML = detailBody(record);
    veil.hidden = false;
    document.body.style.overflow = "hidden";
    const closeBtn = $("[data-close-detail]", veil);
    if (closeBtn) closeBtn.focus();
    if (updateUrl) writeUrl();
  }

  /* The page keeps scrolling behind a modal sheet unless Tab is trapped in
     it, so keep focus on the sheet's own controls. */
  function trapDetailFocus(event) {
    if (event.key !== "Tab" || !veil || veil.hidden) return;
    const focusable = $$('a[href], button:not([disabled])', veil).filter(node => node.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function closeDetail() {
    if (!veil || veil.hidden) return;
    veil.hidden = true;
    document.body.style.overflow = "";
    state.openId = null;
    writeUrl();
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  async function copyRecord(record) {
    if (!record) return;
    let text;
    if (page === "bases" || isBuilder) {
      if (!record.link) { toast("No copy-base link is on file for this layout."); return; }
      text = record.link;
    } else if (record.copyArmy) {
      text = record.copyArmy;
    } else {
      text = [
        `${record.name} — TH ${record.minTh}–${record.maxTh} · ${record.type} · ${record.difficulty}`,
        `Army: ${record.army}`,
        `Spells: ${record.spells}`,
        record.siege ? `Siege: ${record.siege}` : "",
        `Heroes: ${record.heroes}`,
        "Plan:",
        ...(record.strategy || []).map((step, index) => `${index + 1}. ${step}`),
        `Watch out: ${(record.risks || []).join(" ")}`,
        "PekkaDex Army Library"
      ].filter(Boolean).join("\n");
    }
    const ok = await copyText(text);
    toast(ok
      ? ((page === "bases" || isBuilder)
        ? "Base link copied — paste it in clan chat and tap it to import."
        : record.copyArmy
          ? "Army link copied — it is community-supplied and has not been tested in game."
          : "Army list copied — paste it in clan chat.")
      : "Couldn't copy automatically. Select the text and copy it by hand.");
  }

  /* ----------------------------------------------------------------- boot */
  async function boot() {
    const summary = $("#libSummary");
    if (summary) summary.innerHTML = `<div class="pdx-skeleton pdx-skeleton--line"></div>`;
    try {
      const response = await fetch(CONFIG.file, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      state.meta = data;
      state.records = data[page] || [];
      state.cats = categories();

      const deepId = readUrl();
      if (!state.cats.includes(state.cat)) state.cat = "All";

      const q = $("#libQuery");
      if (q) q.value = state.q;
      renderThs();
      renderCats();
      renderSort();
      if (summary) summary.remove();
      render();

      /* A Town Hall picked in the header sheet should filter this list at once,
         without a reload. Builder Base stops at 10, so a higher Home Village
         level leaves the Builder Base list showing all of its halls. */
      document.addEventListener("pdx:th", event => {
        const value = String((event.detail && event.detail.th) || "");
        const valid = /^(1[0-9]|[1-9])$/.test(value) && !(isBuilder && Number(value) > 10);
        state.th = valid ? value : "";
        renderThs();
        render();
        writeUrl();
      });

      root.addEventListener("click", event => {
        const th = event.target.closest("[data-th]");
        if (th) {
          state.th = th.getAttribute("data-th");
          renderThs();
          render();
          writeUrl();
          refocus("#libThs", "data-th", state.th);
          return;
        }
        const chip = event.target.closest("[data-cat]");
        if (chip) {
          state.cat = chip.getAttribute("data-cat");
          renderCats();
          render();
          writeUrl();
          refocus("#libCats", "data-cat", state.cat);
          return;
        }
        const clear = event.target.closest("#libClear");
        if (clear) {
          state.th = "";
          state.cat = "All";
          state.q = "";
          const input = $("#libQuery");
          if (input) input.value = "";
          renderThs();
          renderCats();
          render();
          writeUrl();
          return;
        }
        const open = event.target.closest("[data-open]");
        if (open) { openDetail(open.getAttribute("data-open")); return; }
        const zoom = event.target.closest("[data-zoom-src]");
        if (zoom) { openZoom(zoom.getAttribute("data-zoom-src")); return; }
        const submitBtn = event.target.closest("[data-submit-base]");
        if (submitBtn) { openSubmitModal(); return; }
        const reportBtn = event.target.closest("[data-report]");
        if (reportBtn) { openReportModal(reportBtn.getAttribute("data-report")); return; }
        const copy = event.target.closest("[data-copy]");
        if (copy) copyRecord(recordFor(copy.getAttribute("data-copy")));
        const fav = event.target.closest("[data-fav]");
        if (fav) {
          const nowFav = toggleFav(fav.getAttribute("data-fav"));
          fav.textContent = nowFav ? "♥ Saved" : "♡ Save";
          fav.setAttribute("aria-pressed", String(nowFav));
          toast(nowFav ? "Saved to favorites." : "Removed from favorites.");
        }
      });

      $("#libQuery")?.addEventListener("input", event => {
        state.q = event.target.value.trim();
        render();
        writeUrl();
      });
      $("#libQueryForm")?.addEventListener("submit", event => {
        event.preventDefault();
        state.q = ($("#libQuery")?.value || "").trim();
        render();
        writeUrl();
      });
      $("#libSort")?.addEventListener("change", event => {
        state.sort = event.target.value;
        render();
        writeUrl();
      });
      const savedToggle = $("#libSavedOnly");
      if (savedToggle) {
        savedToggle.checked = state.savedOnly;
        savedToggle.addEventListener("change", event => {
          state.savedOnly = event.target.checked;
          render();
          writeUrl();
        });
      }

      veil?.addEventListener("click", event => {
        if (event.target === veil || event.target.closest("[data-close-detail]")) closeDetail();
        const copy = event.target.closest("[data-copy]");
        if (copy) copyRecord(recordFor(copy.getAttribute("data-copy")));
        const fav = event.target.closest("[data-fav]");
        if (fav) {
          const nowFav = toggleFav(fav.getAttribute("data-fav"));
          fav.textContent = nowFav ? "♥ Saved" : "♡ Save";
          fav.setAttribute("aria-pressed", String(nowFav));
          toast(nowFav ? "Saved to favorites." : "Removed from favorites.");
        }
      });
      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && veil && !veil.hidden) { closeDetail(); return; }
        trapDetailFocus(event);
      });

      if (deepId) openDetail(deepId, false);
    } catch (error) {
      if (summary) {
        summary.innerHTML = `<div class="lib-empty"><b>The library could not load</b>
          <p class="lib-copy">${esc(error.message)}. Check your connection and try again.</p>
          <div class="lib-source-links"><button type="button" class="pdx-btn pdx-btn--wood" onclick="location.reload()">Reload</button></div></div>`;
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
