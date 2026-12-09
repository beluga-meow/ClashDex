/* PekkaDex — shared motion behaviour.
   Adds the class that turns motion on, reveals blocks as they scroll in, and
   compacts the header once the page moves. No content depends on this file:
   without it, every block is simply visible. */
(() => {
  "use strict";
  if (window.__pdxMotion) return;
  window.__pdxMotion = true;

  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("js-motion");

  /* ---------- header state ---------- */
  const header = document.querySelector(".site-header");
  let ticking = false;
  const syncHeader = () => {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
    ticking = false;
  };
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(syncHeader);
  }, { passive: true });
  syncHeader();

  if (reduce) return;

  /* ---------- reveal on scroll ---------- */
  const SELECTOR = [
    "main > section",
    "main .pdx-panel",
    "main .paper-panel",
    ".ref-card",
    ".quick-tile",
    ".event-card",
    ".lib-card",
    ".hero-card",
    ".compare-panel",
  ].join(",");

  const seen = new WeakSet();
  /* Blocks waiting for their turn. A jump scroll (an anchor link, End, or a
     fast flick) can carry a block past the viewport without the observer ever
     seeing it, so the scroll handler also releases anything above the fold. */
  const pending = new Set();

  function releasePending() {
    if (!pending.size) return;
    const limit = window.innerHeight;
    pending.forEach((node) => {
      if (!node.isConnected) {
        pending.delete(node);
        return;
      }
      const box = node.getBoundingClientRect();
      if (box.top < limit) {
        node.classList.add("is-revealed");
        pending.delete(node);
        if (observer) observer.unobserve(node);
      }
    });
  }
  window.addEventListener("scroll", releasePending, { passive: true });
  window.addEventListener("hashchange", releasePending);
  const observer = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          pending.delete(entry.target);
          observer.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 })
    : null;

  function register(scope) {
    const nodes = scope.querySelectorAll(SELECTOR);
    nodes.forEach((node, index) => {
      if (seen.has(node)) return;
      // Never hide a block that already holds focus or sits in the header.
      if (node.closest(".site-header")) return;
      seen.add(node);
      node.setAttribute("data-reveal", "");
      // Small stagger inside a grid so cards do not pop at the same moment.
      const siblings = node.parentElement ? node.parentElement.children.length : 0;
      node.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 45}ms`);
      if (!observer) {
        node.classList.add("is-revealed");
        return;
      }
      // Anything above the fold shows at once; only lower blocks wait.
      const box = node.getBoundingClientRect();
      if (box.top < window.innerHeight * 0.95) {
        node.classList.add("is-revealed");
      } else {
        pending.add(node);
        observer.observe(node);
      }
      if (!siblings) node.classList.add("is-revealed");
    });
  }

  function start() {
    register(document);
    // Cards rendered by page scripts (galleries, queues) join as they appear.
    if (!("MutationObserver" in window)) return;
    let queued = false;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(() => {
        queued = false;
        register(document);
      });
    });
    const main = document.querySelector("main");
    if (main) mo.observe(main, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
