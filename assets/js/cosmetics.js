/* PekkaDex — cosmetics: game ids, names and the prices that are on record.
   Reads assets/data/cosmetics.json, which tools/build-cosmetics.mjs generates
   from clashdorm.com and the azurlul asset list. A price is returned only when
   a source states it. Earned-only cosmetics (League Medals, free rewards)
   have no money value and are reported as earned. Nothing here estimates. */
(() => {
  "use strict";
  if (window.PDXCosmetics) return;

  /* The US gem pack used for the dollar equivalent: 1,200 gems for $9.99.
     It is a stated rate, not a guess, and the UI says which pack it used. */
  const GEM_PACK = { gems: 1200, usd: 9.99 };
  const GOLD_PASS_USD = 6.99;

  const state = { doc: null, loading: null, skins: new Map(), sceneries: new Map() };
  const norm = value => String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "");

  async function load() {
    if (state.loading) return state.loading;
    state.loading = fetch("./assets/data/cosmetics.json?v=0f878c8d", { cache: "no-cache" })
      .then(response => {
        if (!response.ok) throw new Error("cosmetics data answered " + response.status);
        return response.json();
      })
      .then(doc => {
        state.doc = doc || {};
        Object.keys(state.doc.skins || {}).forEach(id => {
          const record = Object.assign({ id, kind: "skin" }, state.doc.skins[id]);
          const key = norm(record.name) + (record.hero ? "|" + record.hero : "");
          if (!state.skins.has(key)) state.skins.set(key, record);
        });
        /* A shared game id cannot name a skin, but its name and price are still
           known, so they fill any name the id map does not hold. */
        Object.keys(state.doc.nameIndex || {}).forEach(key => {
          if (state.skins.has(key)) return;
          const record = Object.assign({ id: null, kind: "skin" }, state.doc.nameIndex[key]);
          state.skins.set(key, record);
        });
        Object.keys(state.doc.sceneries || {}).forEach(id => {
          const record = Object.assign({ id, kind: "scenery" }, state.doc.sceneries[id]);
          const key = norm(record.name);
          if (!state.sceneries.has(key)) state.sceneries.set(key, record);
        });
        return state.doc;
      })
      .catch(error => {
        console.warn("PDX cosmetics:", error);
        state.doc = null;
        return null;
      });
    return state.loading;
  }

  const ready = () => !!state.doc;

  function byId(id, kind) {
    const list = kind === "scenery" ? state.doc && state.doc.sceneries : state.doc && state.doc.skins;
    const record = list && list[String(id)];
    return record ? Object.assign({ id: String(id), kind: kind === "scenery" ? "scenery" : "skin" }, record) : null;
  }

  /* Match a catalog entry (name + hero) to a game record. The name must match
     exactly after normalisation, so a near miss never borrows a price. */
  function find(kind, name, hero) {
    if (!ready()) return null;
    if (kind === "scenery") return state.sceneries.get(norm(name)) || null;
    const key = norm(name) + (hero ? "|" + hero : "");
    return state.skins.get(key) || null;
  }

  const usdFromGems = gems => Number(gems) * GEM_PACK.usd / GEM_PACK.gems;

  /* The dollar figure a price stands for, or null when it is earned only. */
  function usdOf(price) {
    if (!price) return null;
    if (price.kind === "usd") return Number(price.value);
    if (price.kind === "free") return 0;
    if (price.kind === "gems") return usdFromGems(price.value);
    return null;
  }

  function priceText(price) {
    if (!price) return "";
    if (price.kind === "usd") return "$" + Number(price.value).toFixed(2);
    if (price.kind === "free") return "Free";
    if (price.kind === "gems") return Number(price.value).toLocaleString() + " gems";
    if (price.kind === "earned") return "Earned";
    return "No price on file";
  }

  /* Adds up a list of cosmetic records or raw prices. */
  function totals(list) {
    const out = { usd: 0, gems: 0, earned: 0, unknown: 0, free: 0, priced: 0, count: 0 };
    (list || []).forEach(entry => {
      if (!entry) return;
      const price = entry.price || entry;
      out.count += 1;
      if (!price || !price.kind) { out.unknown += 1; return; }
      if (price.kind === "usd") { out.usd += Number(price.value) || 0; out.priced += 1; }
      else if (price.kind === "gems") { out.gems += Number(price.value) || 0; out.priced += 1; }
      else if (price.kind === "free") { out.free += 1; out.priced += 1; }
      else if (price.kind === "earned") out.earned += 1;
      else out.unknown += 1;
    });
    out.usdFromGems = usdFromGems(out.gems);
    out.usdTotal = out.usd + out.usdFromGems;
    return out;
  }

  const money = value => "$" + (Math.round(Number(value || 0) * 100) / 100).toFixed(2);

  window.PDXCosmetics = {
    load, ready, byId, find, usdOf, priceText, totals, money,
    GEM_PACK, GOLD_PASS_USD, norm,
  };
})();
