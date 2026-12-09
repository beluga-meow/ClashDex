/* PekkaDex — current season.
   Source order: a local draft (staff preview) → Supabase table site_season →
   assets/data/season.json (offline fallback). The season editor publishes to
   Supabase; the JSON file keeps the site honest when the database is down or
   no row has been written yet.

   Markup contract: any element with data-season renders the card. */
(() => {
  "use strict";
  if (window.__pdxSeason) return;
  window.__pdxSeason = true;

  const DATA_URL = "./assets/data/season.json";
  const STORAGE_KEY = "pdx:season:v1";
  const TABLE = "site_season";
  const MINUTE = 60000;

  let base = null;
  let record = null;
  let source = "none";
  const listeners = new Set();

  const esc = value => String(value == null ? "" : value)
    .replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  function readDraft() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function normalize(value) {
    if (!value || typeof value !== "object") return null;
    // The database uses snake_case; the JSON file and the UI use camelCase.
    const name = String(value.name || "").trim();
    const startsAt = String(value.startsAt || value.starts_at || "").trim();
    const endsAt = String(value.endsAt || value.ends_at || "").trim();
    const note = String(value.note || "").trim();
    if (!name && !startsAt && !endsAt) return null;
    const start = startsAt ? new Date(startsAt) : null;
    const end = endsAt ? new Date(endsAt) : null;
    return {
      name,
      startsAt: start && !Number.isNaN(start.getTime()) ? start.toISOString() : "",
      endsAt: end && !Number.isNaN(end.getTime()) ? end.toISOString() : "",
      note,
      checked: String(value.checked || value.updated_at || "").slice(0, 10),
    };
  }

  function status(record, now = Date.now()) {
    if (!record) return "unset";
    const start = record.startsAt ? Date.parse(record.startsAt) : NaN;
    const end = record.endsAt ? Date.parse(record.endsAt) : NaN;
    if (Number.isNaN(start) && Number.isNaN(end)) return "unset";
    if (!Number.isNaN(start) && now < start) return "upcoming";
    if (!Number.isNaN(end) && now > end) return "ended";
    return "live";
  }

  const STATUS_TEXT = { live: "Season live", upcoming: "Season starts soon", ended: "Season ended", unset: "No season set" };

  function formatDate(iso) {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    try {
      return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
    } catch (_) {
      return iso.slice(0, 10);
    }
  }

  function remaining(record, now = Date.now()) {
    const state = status(record, now);
    const target = state === "upcoming" ? Date.parse(record.startsAt) : Date.parse(record.endsAt);
    if (Number.isNaN(target)) return "";
    const diff = Math.max(0, target - now);
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / MINUTE);
    const parts = [];
    if (days) parts.push(`${days}d`);
    if (days || hours) parts.push(`${hours}h`);
    parts.push(`${minutes}m`);
    return `${state === "upcoming" ? "Starts in" : "Ends in"} ${parts.join(" ")}`;
  }

  function progress(record, now = Date.now()) {
    if (!record || !record.startsAt || !record.endsAt) return null;
    const start = Date.parse(record.startsAt);
    const end = Date.parse(record.endsAt);
    if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
    return Math.min(100, Math.max(0, ((now - start) / (end - start)) * 100));
  }

  function cardHtml(record, now) {
    const state = record ? status(record, now) : "unset";
    if (!record) {
      return `<div class="season-card season-card--unset">
        <p class="season-card__kicker">${STATUS_TEXT[state]}</p>
        <h3 class="season-card__name">No season has been set</h3>
        <p class="season-card__note">Staff can set the current season on the admin page. Until then, this card stays empty on purpose instead of guessing dates.</p>
      </div>`;
    }
    const when = [record.startsAt ? formatDate(record.startsAt) : "", record.endsAt ? formatDate(record.endsAt) : ""].filter(Boolean).join(" → ");
    const countdown = remaining(record, now);
    const pct = progress(record, now);
    return `<div class="season-card">
      <p class="season-card__kicker">${state === "live" ? '<span class="pdx-live-dot" aria-hidden="true"></span>' : ""}${esc(STATUS_TEXT[state])}</p>
      <h3 class="season-card__name">${esc(record.name || "Season dates on file")}</h3>
      ${when ? `<p class="season-card__window">${esc(when)}${countdown ? ` · ${esc(countdown)}` : ""}</p>` : ""}
      ${record.note ? `<p class="season-card__note">${esc(record.note)}</p>` : ""}
      ${pct == null ? "" : `<div class="season-card__bar" role="img" aria-label="Season progress ${Math.round(pct)} percent"><span class="season-card__fill" style="width:${pct.toFixed(1)}%"></span></div>`}
    </div>`;
  }

  function renderAll() {
    const now = Date.now();
    document.querySelectorAll("[data-season]").forEach((slot) => {
      slot.innerHTML = cardHtml(record, now);
    });
    listeners.forEach((fn) => {
      try { fn(record, status(record), source); } catch (_) {}
    });
  }

  function validate(clean) {
    if (!clean) throw new Error("A season needs a name, a start date or an end date.");
    if (clean.startsAt && clean.endsAt && Date.parse(clean.endsAt) <= Date.parse(clean.startsAt)) {
      throw new Error("The end date must be after the start date.");
    }
    return clean;
  }

  /* Local draft: a preview in this browser, never the published value. */
  function save(next) {
    const clean = validate(normalize(next));
    clean.checked = new Date().toISOString().slice(0, 10);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    record = clean;
    source = "draft";
    renderAll();
    return clean;
  }

  function clear() {
    window.localStorage.removeItem(STORAGE_KEY);
    record = base;
    source = base ? sourceOfBase : "none";
    renderAll();
    return record;
  }

  let sourceOfBase = "file";

  function toJSON(next) {
    const value = normalize(next) || record || base;
    if (!value) return "{}";
    return JSON.stringify(value, null, 2);
  }

  function friendlyError(error) {
    const code = error && error.code;
    const message = String((error && error.message) || error || "");
    if (code === "42P01" || /relation .* does not exist/i.test(message)) {
      return "The site_season table is missing. Apply supabase/migrations/20261209000000_site_season.sql first.";
    }
    if (code === "42501" || /row-level security|permission denied/i.test(message)) {
      return "The database refused the write. Confirm this account has app_metadata.role = 'admin' and that the season migration is applied.";
    }
    if (code === "23514") return "The database rejected the dates. The end must be after the start.";
    return message || "The season could not be saved.";
  }

  async function loadFromSupabase() {
    const client = window.supabaseClient;
    if (!client || !client.from) return null;
    try {
      const { data, error } = await client
        .from(TABLE)
        .select("name,starts_at,ends_at,note,updated_at")
        .eq("id", 1)
        .maybeSingle();
      if (error) return null; // Missing table or RLS problem: keep the file data.
      return normalize(data);
    } catch (_) {
      return null;
    }
  }

  /* Publish to everybody. Returns { ok, record?, error? } and never throws. */
  async function publish(next) {
    let clean;
    try {
      clean = validate(normalize(next));
    } catch (error) {
      return { ok: false, error: error.message };
    }
    const client = window.supabaseClient;
    if (!client || !client.from) {
      return { ok: false, error: "The live season is stored in Supabase, but the client is not loaded on this page." };
    }
    let user = null;
    try {
      const { data } = await client.auth.getUser();
      user = data ? data.user : null;
    } catch (_) {
      user = null;
    }
    if (!user) return { ok: false, error: "Sign in with an admin account before publishing." };

    const row = {
      id: 1,
      name: clean.name,
      starts_at: clean.startsAt || null,
      ends_at: clean.endsAt || null,
      note: clean.note || null,
      updated_by: user.id,
    };
    try {
      const { error } = await client.from(TABLE).upsert(row, { onConflict: "id" });
      if (error) return { ok: false, error: friendlyError(error) };
    } catch (error) {
      return { ok: false, error: friendlyError(error) };
    }

    window.localStorage.removeItem(STORAGE_KEY);
    base = normalize({ ...clean, checked: new Date().toISOString().slice(0, 10) });
    record = base;
    source = "supabase";
    sourceOfBase = "supabase";
    renderAll();
    return { ok: true, record: base };
  }

  const api = {
    ready: null,
    get: () => record,
    source: () => source,
    status: () => status(record),
    save,
    clear,
    publish,
    toJSON,
    renderAll,
    reload: async () => {
      const live = await loadFromSupabase();
      if (live) {
        base = live;
        record = live;
        source = "supabase";
        sourceOfBase = "supabase";
      }
      renderAll();
      return record;
    },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    remaining: () => (record ? remaining(record) : ""),
  };
  window.PDXSeason = api;

  api.ready = (async () => {
    // The repository file answers first so the card is never blank.
    let fileData = null;
    try {
      const response = await fetch(DATA_URL, { cache: "no-store" });
      if (response.ok) fileData = await response.json();
    } catch (_) {}
    base = normalize(fileData);
    sourceOfBase = base ? "file" : "none";

    const draft = normalize(readDraft());
    record = draft || base;
    source = draft ? "draft" : sourceOfBase;
    renderAll();

    // Then ask the database; a published row is the real answer.
    const live = await loadFromSupabase();
    if (live) {
      base = live;
      if (!draft) {
        record = live;
        source = "supabase";
      }
      sourceOfBase = "supabase";
      renderAll();
    }

    window.setInterval(renderAll, MINUTE);
    return record;
  })();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderAll, { once: true });
  } else {
    renderAll();
  }
})();
