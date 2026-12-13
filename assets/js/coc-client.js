/* PekkaDex — shared Clash of Clans client for the new tools.

   All game data goes through the existing Supabase Edge Function named "coc",
   which holds the API token on the server. No key ever reaches the browser.
   The function only allows /players/#TAG and /clans/#TAG, so this client asks
   for nothing else. Results are cached for one minute to spare the API. */
(() => {
  "use strict";
  if (window.PDXCoC) return;

  const TAGS = /^#[0289PYLQGRJCUV]{3,15}$/;
  const CACHE_MS = 60000;
  const cache = new Map();

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, c =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function normTag(raw) {
    const text = String(raw || "").trim().toUpperCase().replace(/\s+/g, "");
    if (!text) return "";
    return text.charAt(0) === "#" ? text : "#" + text;
  }

  function validTag(tag) { return TAGS.test(tag); }

  function num(value, fallback = "—") {
    return typeof value === "number" && Number.isFinite(value) ? value.toLocaleString() : fallback;
  }

  function pct(part, whole) {
    const a = Number(part), b = Number(whole);
    if (!Number.isFinite(a) || !Number.isFinite(b) || b <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((a / b) * 100)));
  }

  /* Reads a JSON value from localStorage. Never throws. */
  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (_) { return fallback; }
  }

  /* Writes a JSON value and lets the rest of the page react. sync.js mirrors
     it to the signed-in account when the key is on its allow-list. */
  function writeJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {}
    document.dispatchEvent(new CustomEvent("pdx:store", { detail: { key, value } }));
  }

  function apiError(message, status) {
    const error = new Error(message);
    error.status = status || 0;
    return error;
  }

  async function invoke(path) {
    const client = window.supabaseClient;
    if (!client || !client.functions) {
      throw apiError("The Clash of Clans service is not connected. Check your connection and reload.", 0);
    }
    let res;
    try {
      res = await client.functions.invoke("coc", { body: { path } });
    } catch (_) {
      throw apiError("Could not reach the Clash of Clans service. Try again in a moment.", 0);
    }
    if (res.error) {
      const message = String((res.error && res.error.message) || "");
      if (/too many/i.test(message)) throw apiError("Too many searches. Wait a minute and try again.", 429);
      throw apiError("Could not reach the Clash of Clans service. Try again in a moment.", 0);
    }
    const body = res.data || {};
    if (body.status === 404) throw apiError("No player or clan found with that tag.", 404);
    if (body.status === 403) throw apiError("The Clash of Clans API key is not accepted right now.", 403);
    if (body.status === 429) throw apiError("Too many searches. Wait a minute and try again.", 429);
    if (body.status === 400) throw apiError((body.data && body.data.message) || "That tag is not valid.", 400);
    if (body.status === 503 && body.data && /maintenance/i.test(String(body.data.reason || body.data.message || ""))) {
      throw apiError("The Clash of Clans API is in maintenance. Try again later.", 503);
    }
    if (body.status !== 200 || !body.data) {
      throw apiError("Clash of Clans returned an error (" + (body.status || "?") + ").", body.status || 0);
    }
    return body.data;
  }

  function cached(key, work) {
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_MS) return Promise.resolve(hit.value);
    return work().then(value => {
      cache.set(key, { at: Date.now(), value });
      return value;
    });
  }

  async function player(tag, fresh) {
    const clean = normTag(tag);
    if (!validTag(clean)) throw apiError("Player tags look like #2PP — letters 0289PYLQGRJCUV and numbers only.", 400);
    if (fresh) cache.delete("p:" + clean);
    return cached("p:" + clean, () => invoke("/players/" + encodeURIComponent(clean)));
  }

  async function clan(tag) {
    const clean = normTag(tag);
    if (!validTag(clean)) throw apiError("Clan tags look like #2PP — letters 0289PYLQGRJCUV and numbers only.", 400);
    return cached("c:" + clean, () => invoke("/clans/" + encodeURIComponent(clean)));
  }

  /* A stable, short seed from a tag, for deterministic art choices. */
  function seed(text) {
    let h = 2166136261;
    for (const ch of String(text || "")) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  window.PDXCoC = {
    esc, normTag, validTag, num, pct,
    readJSON, writeJSON, apiError,
    player, clan, invoke, seed,
    $, $$,
  };

  /* ---------------------------------------------------------------- store */
  /* Collection, tracked upgrades, card settings and age evidence live here.
     Signed-in users get them back on a new phone through sync.js. */
  const KEYS = {
    collection: "pdx.collection.v1",
    analysis: "pdx.analysis.v1",
    cards: "pdx.cards.v1",
    age: "pdx.age.v1",
  };

  function emptyCollection() { return { v: 1, skins: [], sceneries: [], goldPasses: 0 }; }

  function collection() {
    const raw = readJSON(KEYS.collection, null);
    if (!raw || typeof raw !== "object") return emptyCollection();
    return {
      v: 1,
      skins: Array.isArray(raw.skins) ? raw.skins.filter(x => typeof x === "string") : [],
      sceneries: Array.isArray(raw.sceneries) ? raw.sceneries.filter(x => typeof x === "string") : [],
      /* Gold Pass seasons the owner says they bought. It is their own count,
         not something any API reports. */
      goldPasses: Number.isInteger(raw.goldPasses) && raw.goldPasses >= 0 && raw.goldPasses <= 500 ? raw.goldPasses : 0,
    };
  }

  function saveCollection(next) {
    writeJSON(KEYS.collection, {
      v: 1,
      skins: Array.from(new Set(next.skins || [])),
      sceneries: Array.from(new Set(next.sceneries || [])),
      goldPasses: Number.isInteger(next.goldPasses) && next.goldPasses >= 0 && next.goldPasses <= 500 ? next.goldPasses : 0,
    });
  }

  function analysis() {
    const raw = readJSON(KEYS.analysis, null);
    return raw && typeof raw === "object" && raw.byTag && typeof raw.byTag === "object"
      ? raw
      : { v: 1, byTag: {} };
  }

  function saveAnalysis(next) { writeJSON(KEYS.analysis, { v: 1, byTag: next.byTag || {} }); }

  window.PDXStore = { KEYS, collection, saveCollection, analysis, saveAnalysis };
})();
