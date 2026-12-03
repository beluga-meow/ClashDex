(() => {
  "use strict";
  const KEY = "pdx.customArmies";
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (_) { return []; } }
  function save(list) { localStorage.setItem(KEY, JSON.stringify(list)); }
  function render() {
    const list = load();
    const root = $("bList");
    if (!root) return;
    if (!list.length) { root.innerHTML = '<p class="pdx-note">No saved armies yet.</p>'; return; }
    root.innerHTML = list.map((a, i) => `
      <article class="lib-card">
        <div class="lib-card__body">
          <h3 class="lib-card__title">${esc(a.name)}</h3>
          <p class="lib-copy">TH ${a.minTh}–${a.maxTh} · ${esc(a.type)}</p>
          <p class="lib-copy">${esc(a.army || "")}</p>
          <div class="lib-actions">
            <button type="button" class="pdx-btn pdx-btn--wood" data-copy="${i}">Copy</button>
            <button type="button" class="pdx-btn pdx-btn--ghost" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none" data-del="${i}">Delete</button>
          </div>
        </div>
      </article>`).join("");
    root.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", async () => {
      const a = load()[Number(b.dataset.copy)];
      const text = [a.name, "TH " + a.minTh + "-" + a.maxTh, a.type, "Army: " + a.army, "Spells: " + a.spells, "Heroes: " + a.heroes, "Strategy: " + a.strategy].join("\n");
      try { await navigator.clipboard.writeText(text); $("bStatus").textContent = "Copied."; } catch (_) { $("bStatus").textContent = "Copy failed."; }
    }));
    root.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => {
      const list2 = load(); list2.splice(Number(b.dataset.del), 1); save(list2); render();
    }));
  }
  document.addEventListener("DOMContentLoaded", () => {
    $("builderForm")?.addEventListener("submit", e => {
      e.preventDefault();
      const army = {
        name: $("bName").value.trim(),
        minTh: Number($("bMin").value),
        maxTh: Number($("bMax").value),
        type: $("bType").value,
        army: $("bArmy").value.trim(),
        spells: $("bSpells").value.trim(),
        heroes: $("bHeroes").value.trim(),
        strategy: $("bStrategy").value.trim(),
        savedAt: new Date().toISOString()
      };
      const list = load(); list.unshift(army); save(list);
      $("bStatus").textContent = "Saved.";
      e.target.reset();
      render();
    });
    $("bExport")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(load(), null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "pekka-armies.json"; a.click();
      URL.revokeObjectURL(url);
    });
    $("bImport")?.addEventListener("change", e => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const imported = JSON.parse(String(reader.result));
          if (!Array.isArray(imported)) throw new Error("bad");
          save(imported.concat(load()));
          $("bStatus").textContent = "Imported " + imported.length + " armies.";
          render();
        } catch (_) { $("bStatus").textContent = "Import failed: invalid JSON."; }
      };
      reader.readAsText(file);
    });
    render();
  });
})();
