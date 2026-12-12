/* PekkaDex — progression maths.

   Pure functions with no DOM and no network. Village Analysis loads this file
   as window.PDXProgression; tools/test-progression-core.mjs loads it with
   require() and checks the same rules.

   Completion % = current levels / maximum levels × 100, rounded and clamped.
   Remaining    = maximum − current, never below zero.
   Priority     = gap × weight × (1 + gap ÷ max).
   High         = a gap of 5 or more levels, Medium = 2 to 4, Low = 1. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.PDXProgression = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* Same weights the analysis page has always used. Keys are matched as the
     category carries them, so a manual "Defenses" row and an API "troops"
     category both work. Unknown categories weigh 1. */
  const DEFAULT_WEIGHTS = {
    heroes: 1.5,
    equipment: 1.3,
    troops: 1.2,
    spells: 1.1,
    pets: 1.0,
    siege: 1.0,
    Defenses: 1.2,
    Walls: 1.0,
    Economy: 0.8,
    Army: 0.9,
    Traps: 1.1,
    Other: 0.7,
    Buildings: 1.0,
    Troops: 1.2,
    Heroes: 1.5,
    Facilities: 1.0,
  };

  const HIGH_GAP = 5;
  const MEDIUM_GAP = 2;

  function percent(part, whole) {
    const a = Number(part);
    const b = Number(whole);
    if (!Number.isFinite(a) || !Number.isFinite(b) || b <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((a / b) * 100)));
  }

  /* items: [{level, max, qty}] */
  function stats(items) {
    let levels = 0;
    let max = 0;
    for (const item of items || []) {
      if (!item || item.level == null || item.max == null) continue;
      const level = Number(item.level);
      const top = Number(item.max);
      if (!Number.isFinite(level) || !Number.isFinite(top) || top <= 0) continue;
      const qty = Math.max(1, Number(item.qty) || 1);
      levels += level * qty;
      max += top * qty;
    }
    return { levels, max, remaining: Math.max(0, max - levels), pct: percent(levels, max) };
  }

  /* cats: [{items}] */
  function totals(cats) {
    let levels = 0;
    let max = 0;
    for (const cat of cats || []) {
      const s = stats(cat && cat.items);
      levels += s.levels;
      max += s.max;
    }
    return { levels, max, remaining: Math.max(0, max - levels), pct: percent(levels, max) };
  }

  /* tiers: [{min, label, note}]. Sorted here so the data file order cannot
     change the answer. */
  function tierFor(value, tiers) {
    const pct = Number(value);
    const list = (tiers || []).slice().sort((a, b) => b.min - a.min);
    return list.find(tier => pct >= tier.min) || { label: "—", note: "" };
  }

  function weightFor(cat, weights) {
    const map = weights || DEFAULT_WEIGHTS;
    const key = cat && (cat.weight || cat.title);
    return Number(map[key]) || 1;
  }

  function reasonFor(cat, reasons) {
    const map = reasons || {};
    const key = cat && (cat.weight || cat.title);
    return map[key] || "This item is below its maximum level.";
  }

  function priorityScore(gap, max, weight) {
    const g = Number(gap);
    const top = Number(max);
    const w = Number(weight) || 1;
    if (!Number.isFinite(g) || !Number.isFinite(top) || top <= 0 || g <= 0) return 0;
    return g * w * (1 + g / top);
  }

  function priorityBand(gap) {
    const g = Number(gap) || 0;
    if (g >= HIGH_GAP) return "High";
    if (g >= MEDIUM_GAP) return "Medium";
    return "Low";
  }

  /* Builds the ranked priority rows. Input categories keep their source
     labels; the caller decides which categories to include. */
  function priorities(cats, options) {
    const opts = options || {};
    const out = [];
    for (const cat of cats || []) {
      for (const item of (cat && cat.items) || []) {
        if (!item || item.level == null || item.max == null) continue;
        const gap = Number(item.max) - Number(item.level);
        if (!Number.isFinite(gap) || gap <= 0) continue;
        const weight = weightFor(cat, opts.weights);
        out.push({
          item,
          cat,
          gap,
          score: priorityScore(gap, item.max, weight),
          priority: priorityBand(gap),
          reason: reasonFor(cat, opts.reasons),
        });
      }
    }
    return out.sort((a, b) => b.score - a.score);
  }

  return {
    DEFAULT_WEIGHTS,
    HIGH_GAP,
    MEDIUM_GAP,
    percent,
    stats,
    totals,
    tierFor,
    weightFor,
    reasonFor,
    priorityScore,
    priorityBand,
    priorities,
  };
});
