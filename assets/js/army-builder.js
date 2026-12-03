(() => {
  "use strict";
  const KEY = "pdx.customArmies";
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const TYPES = ["Air", "Ground", "Hybrid"];
  const LIMITS = { name: 60, army: 1200, spells: 600, heroes: 600, strategy: 4000 };
  let editingIndex = null;

  const clean = (value, max) => String(value == null ? "" : value).replace(/\s+/g, " ").trim().slice(0, max);
  const newId = () => "custom-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);

  function normalizeArmy(raw, index) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    const name = clean(raw.name, LIMITS.name);
    const minTh = Number(raw.minTh);
    const maxTh = Number(raw.maxTh);
    if (!name) return null;
    if (!Number.isInteger(minTh) || minTh < 1 || minTh > 19) return null;
    if (!Number.isInteger(maxTh) || maxTh < minTh || maxTh > 19) return null;
    const type = TYPES.includes(raw.type) ? raw.type : "Hybrid";
    const id = typeof raw.id === "string" && /^[a-z0-9-]{1,64}$/i.test(raw.id)
      ? raw.id
      : `custom-import-${index}-${Date.now().toString(36)}`;
    return {
      id,
      name,
      minTh,
      maxTh,
      type,
      army: clean(raw.army, LIMITS.army),
      spells: clean(raw.spells, LIMITS.spells),
      heroes: clean(raw.heroes, LIMITS.heroes),
      strategy: clean(raw.strategy, LIMITS.strategy),
      savedAt: typeof raw.savedAt === "string" ? raw.savedAt.slice(0, 40) : new Date().toISOString()
    };
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (!Array.isArray(raw)) return [];
      const seen = new Set();
      return raw.map(normalizeArmy).filter(Boolean).filter(army => {
        if (seen.has(army.id)) return false;
        seen.add(army.id);
        return true;
      }).slice(0, 100);
    } catch (_) { return []; }
  }

  function save(list) {
    const cleanList = (Array.isArray(list) ? list : []).map(normalizeArmy).filter(Boolean).slice(0, 100);
    try { localStorage.setItem(KEY, JSON.stringify(cleanList)); } catch (_) {}
    return cleanList;
  }

  function armyText(a) {
    return [
      a.name,
      `TH ${a.minTh}-${a.maxTh} · ${a.type}`,
      a.army ? `Army: ${a.army}` : "",
      a.spells ? `Spells: ${a.spells}` : "",
      a.heroes ? `Heroes: ${a.heroes}` : "",
      a.strategy ? `Strategy: ${a.strategy}` : "",
      "PekkaDex custom army"
    ].filter(Boolean).join("\n");
  }

  function render() {
    const list = load();
    const root = $("bList");
    if (!root) return;
    if (!list.length) { root.innerHTML = '<p class="pdx-note">No saved armies yet. Build one above and it stays in this browser.</p>'; return; }
    root.innerHTML = list.map((a, i) => `
      <article class="lib-card">
        <div class="lib-card__body">
          <h3 class="lib-card__title">${esc(a.name)}</h3>
          <p class="lib-copy">TH ${esc(a.minTh)}–${esc(a.maxTh)} · ${esc(a.type)}</p>
          <p class="lib-copy">${esc(a.army || "No troop list")}</p>
          ${a.spells ? `<p class="lib-copy">Spells: ${esc(a.spells)}</p>` : ""}
          ${a.heroes ? `<p class="lib-copy">Heroes: ${esc(a.heroes)}</p>` : ""}
          <div class="lib-actions">
            <button type="button" class="pdx-btn pdx-btn--wood" data-copy="${i}">Copy</button>
            <button type="button" class="pdx-btn pdx-btn--wood" data-edit="${i}">Edit</button>
            <button type="button" class="pdx-btn pdx-btn--wood" data-duplicate="${i}">Duplicate</button>
            <button type="button" class="pdx-btn pdx-btn--ghost" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none" data-del="${i}">Delete</button>
          </div>
        </div>
      </article>`).join("");

    root.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", async () => {
      const a = load()[Number(b.dataset.copy)];
      if (!a) return;
      try { await navigator.clipboard.writeText(armyText(a)); $("bStatus").textContent = "Copied."; }
      catch (_) { $("bStatus").textContent = "Copy failed. Select the text and copy it by hand."; }
    }));
    root.querySelectorAll("[data-edit]").forEach(b => b.addEventListener("click", () => {
      const a = load()[Number(b.dataset.edit)];
      if (!a) return;
      editingIndex = Number(b.dataset.edit);
      $("bName").value = a.name;
      $("bMin").value = a.minTh;
      $("bMax").value = a.maxTh;
      $("bType").value = a.type;
      $("bArmy").value = a.army;
      $("bSpells").value = a.spells;
      $("bHeroes").value = a.heroes;
      $("bStrategy").value = a.strategy;
      $("bStatus").textContent = "Editing “" + a.name + "”. Change the fields and save.";
      $("builderForm").scrollIntoView({ block: "start", behavior: "smooth" });
    }));
    root.querySelectorAll("[data-duplicate]").forEach(b => b.addEventListener("click", () => {
      const list2 = load();
      const a = list2[Number(b.dataset.duplicate)];
      if (!a) return;
      const copy = { ...a, id: newId(), name: (a.name + " copy").slice(0, LIMITS.name), savedAt: new Date().toISOString() };
      list2.splice(Number(b.dataset.duplicate) + 1, 0, copy);
      save(list2);
      $("bStatus").textContent = "Duplicated “" + a.name + "”.";
      render();
    }));
    root.querySelectorAll("[data-del]").forEach(b => b.addEventListener("click", () => {
      const list2 = load();
      list2.splice(Number(b.dataset.del), 1);
      save(list2);
      if (editingIndex === Number(b.dataset.del)) editingIndex = null;
      $("bStatus").textContent = "Deleted.";
      render();
    }));
  }

  document.addEventListener("DOMContentLoaded", () => {
    const form = $("builderForm");
    form?.addEventListener("submit", e => {
      e.preventDefault();
      const raw = {
        id: editingIndex == null ? newId() : (load()[editingIndex] || {}).id,
        name: $("bName").value,
        minTh: Number($("bMin").value),
        maxTh: Number($("bMax").value),
        type: $("bType").value,
        army: $("bArmy").value,
        spells: $("bSpells").value,
        heroes: $("bHeroes").value,
        strategy: $("bStrategy").value,
        savedAt: new Date().toISOString()
      };
      const army = normalizeArmy(raw, 0);
      if (!army) { $("bStatus").textContent = "Check the name and Town Hall range. Min TH must be 1–19 and Max TH must be between Min TH and 19."; return; }
      const list = load();
      if (editingIndex != null && list[editingIndex]) list[editingIndex] = army;
      else list.unshift(army);
      save(list);
      $("bStatus").textContent = editingIndex != null ? "Saved changes." : "Saved.";
      editingIndex = null;
      form.reset();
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
          if (!Array.isArray(imported)) throw new Error("not an array");
          const valid = imported.map(normalizeArmy).filter(Boolean);
          if (!valid.length) throw new Error("no valid armies");
          const existing = load();
          const ids = new Set(existing.map(a => a.id));
          const names = new Set(existing.map(a => a.name.toLowerCase()));
          const added = valid.filter(a => !ids.has(a.id) && !names.has(a.name.toLowerCase()));
          save(added.concat(existing));
          $("bStatus").textContent = `Imported ${added.length} of ${imported.length} armies. Invalid or duplicate records were skipped.`;
          render();
        } catch (_) { $("bStatus").textContent = "Import failed: the file is not a valid PekkaDex army export."; }
        e.target.value = "";
      };
      reader.readAsText(file);
    });
    render();
  });
})();
