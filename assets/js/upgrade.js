/* PekkaDex — small motion upgrades for every page.

   One script adds two things:
   1. a thin scroll progress bar,
   2. a slight 3D tilt on small article cards (desktop, fine pointer only).
   Page transitions are CSS only, in upgrade.css. This file adds no search. */
(() => {
  "use strict";
  if (window.__pdxUpgrade) return;
  window.__pdxUpgrade = true;

  /* The small article cards across the site: library, home events and picks,
     the video grid. Big panels are left flat. */
  const CARD_SELECTOR = "article.pdx-card, article.lib-card, article.event-card, article.pick-card";

  /* ------------------------------------------------------- scroll progress */
  function addProgress() {
    if (document.querySelector(".pdq-progress")) return;
    const bar = document.createElement("div");
    bar.className = "pdq-progress";
    bar.setAttribute("aria-hidden", "true");
    bar.innerHTML = '<div class="pdq-progress__fill"></div>';
    document.body.appendChild(bar);
    const fill = bar.firstElementChild;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      fill.style.transform = `scaleX(${ratio})`;
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(paint); };
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue, { passive: true });
    paint();
  }

  /* ------------------------------------------------------------ card tilt */
  function addTilt() {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const wide = window.matchMedia("(min-width: 900px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => fine.matches && wide.matches && !calm.matches;
    let frame = 0;
    let card = null;
    let px = 0;
    let py = 0;

    const reset = (el) => {
      if (!el) return;
      el.classList.remove("pdq-tilt");
      el.style.removeProperty("--pdq-rx");
      el.style.removeProperty("--pdq-ry");
    };

    document.addEventListener("pointermove", (event) => {
      if (!on()) return;
      const target = event.target instanceof Element ? event.target.closest(CARD_SELECTOR) : null;
      if (!target || target.offsetHeight > 460) {
        if (card) reset(card);
        card = null;
        return;
      }
      card = target;
      px = event.clientX;
      py = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!card) return;
        const box = card.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const dx = (px - box.left) / box.width - 0.5;
        const dy = (py - box.top) / box.height - 0.5;
        card.classList.add("pdq-tilt");
        card.style.setProperty("--pdq-ry", (dx * 6).toFixed(2) + "deg");
        card.style.setProperty("--pdq-rx", (-dy * 6).toFixed(2) + "deg");
      });
    }, { passive: true });

    document.addEventListener("pointerout", (event) => {
      if (!card) return;
      const next = event.relatedTarget;
      if (next instanceof Node && card.contains(next)) return;
      reset(card);
      card = null;
    }, { passive: true });
  }

  function boot() {
    addProgress();
    addTilt();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
