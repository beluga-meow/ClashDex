/* PekkaDex — the player-tools strip on the profile page.
   Links the profile to Collection, Village Analysis, Card Studio and Account
   Age, and passes the saved player tag so the tools open on the same village.
   Shows the local collection count without touching the profile's own data. */
(() => {
  "use strict";
  if (window.__pdxProfileTools) return;
  window.__pdxProfileTools = true;

  const $ = sel => document.querySelector(sel);
  const $$ = sel => Array.from(document.querySelectorAll(sel));

  function tag() {
    const identity = window.PDXIdentity ? window.PDXIdentity.read() : null;
    return (identity && identity.tag) || "";
  }

  function collectionLine() {
    let data = null;
    try { data = JSON.parse(localStorage.getItem("pdx.collection.v1") || "null"); } catch (_) {}
    if (!data || typeof data !== "object") return "No items marked yet. Open Collection to start.";
    const skins = Array.isArray(data.skins) ? data.skins.length : 0;
    const sceneries = Array.isArray(data.sceneries) ? data.sceneries.length : 0;
    return `${skins} skins and ${sceneries} sceneries marked owned.`;
  }

  function paint() {
    const saved = tag();
    $$("[data-tool-link]").forEach(link => {
      const base = link.getAttribute("data-tool-link");
      link.href = saved ? base + "?tag=" + encodeURIComponent(saved) : base;
    });
    const note = $("#profileCollectionLine");
    if (note) note.textContent = collectionLine();
    const tagNote = $("#profileToolsTag");
    if (tagNote) {
      tagNote.textContent = saved
        ? "Your tools open on " + saved + "."
        : "No player tag saved yet. Open a tag in Village Analysis, or save one in Account.";
    }
  }

  function start() {
    paint();
    document.addEventListener("pdx:identity", paint);
    document.addEventListener("pdx:synced", paint);
    document.addEventListener("pdx:store", paint);
    /* profile.js paints the identity a moment after load. */
    setTimeout(paint, 800);
    setTimeout(paint, 2000);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
