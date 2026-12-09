/* PekkaDex — current season.
   Reads assets/data/season.json, then lets a staff member keep a local draft
   in this browser. The draft never reaches other visitors on its own: the
   admin page prints the JSON to paste into assets/data/season.json.

   Markup contract: any element with data-season renders the card. */
(() => {
  "use strict";
  if (window.__pdxSeason) return;
  window.__pdxSeason = true;

  const DATA_URL = "./assets/data/season.json";
  const STORAGE_KEY = "pdx:season:v1";
  const MINUTE = 60000;

  let base = null;
  let record = null;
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
    const name = String(value.name || "").trim();
    const startsAt = String(value.startsAt || "").trim();
    const endsAt = String(value.endsAt || "").trim();
    const note = String(value.note || "").trim();
    if (!name && !startsAt && !endsAt) return null;
    const start = startsAt ? new Date(startsAt) : null;
    const end = endsAt ? new Date(endsAt) : null;
    return {
      name,
      startsAt: start && !Number.isNaN(start.getTime()) ? start.toISOString() : "",
      endsAt: end && !Number.isNaN(end.getTime()) ? end.toISOString() : "",
      note,
      checked: String(value.checked || "").slice(0, 10),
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
      try { fn(record, status(record)); } catch (_) {}
    });
  }

  function save(next) {
    const clean = normalize(next);
    if (!clean) throw new Error("A season needs a name, a start date or an end date.");
    if (clean.startsAt && clean.endsAt && Date.parse(clean.endsAt) <= Date.parse(clean.startsAt)) {
      throw new Error("The end date must be after the start date.");
    }
    clean.checked = new Date().toISOString().slice(0, 10);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean));
    record = clean;
    renderAll();
    return clean;
  }

  function clear() {
    window.localStorage.removeItem(STORAGE_KEY);
    record = base;
    renderAll();
    return record;
  }

  function toJSON(next) {
    const value = normalize(next) || record || base;
    if (!value) return "{}";
    return JSON.stringify(value, null, 2);
  }

  const api = {
    ready: null,
    get: () => record,
    status: () => status(record),
    save,
    clear,
    toJSON,
    renderAll,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    remaining: () => (record ? remaining(record) : ""),
  };
  window.PDXSeason = api;

  api.ready = fetch(DATA_URL, { cache: "no-store" })
    .then((response) => (response.ok ? response.json() : null))
    .catch(() => null)
    .then((data) => {
      base = normalize(data);
      record = readDraft() ? normalize(readDraft()) : base;
      renderAll();
      window.setInterval(renderAll, MINUTE);
      return record;
    });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderAll, { once: true });
  } else {
    renderAll();
  }
})();
