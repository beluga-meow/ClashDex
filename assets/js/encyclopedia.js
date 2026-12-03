/* PekkaDex — Game Encyclopedia hub.
   Renders assets/data/encyclopedia.json as a category index. */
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

  function statusClass(record) {
    if (record.verified === true) return "ref-status--verified";
    return "";
  }

  function card(record) {
    const label = VERIFIED_LABEL[record.verification] || record.verification || "Unverified";
    return `<article class="ref-card">
      <div class="ref-card__head">
        <span class="ref-chip">${esc(record.records)} records</span>
        <span class="ref-status${statusClass(record)}" title="Verification level for the underlying dataset.">${esc(label)}</span>
      </div>
      <h3>${esc(record.title)}</h3>
      <p>${esc(record.description)}</p>
      <div class="ref-card__foot">
        <a href="${esc(record.page)}">Open category ↗</a>
        <span>${esc(record.dataset)} · checked ${esc(record.lastChecked)}</span>
      </div>
    </article>`;
  }

  function render(data) {
    const content = $("#encContent");
    const stamp = $("#encStamp");
    if (!content) return;
    const categories = Array.isArray(data.categories) ? data.categories : [];
    content.innerHTML = categories.length
      ? categories.map(card).join("")
      : `<div class="pdx-empty"><b>No encyclopedia categories are on file</b>
          <p class="pdx-note">The raw index is in <code>assets/data/encyclopedia.json</code>.</p></div>`;
    content.setAttribute("aria-busy", "false");
    if (stamp) {
      const total = categories.reduce((sum, item) => sum + (Number(item.records) || 0), 0);
      stamp.textContent = `${categories.length} categories · ${total} records indexed · checked ${data.lastChecked || "not recorded"}.`;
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
