/* PekkaDex — Quick Find and small motion upgrades.

   One script adds four things to every page:
   1. a "Quick Find" button and dialog (Ctrl/Cmd+K or "/"),
   2. a thin scroll progress bar,
   3. a slight 3D tilt on small article cards (desktop, fine pointer only),
   4. nothing else — page transitions are CSS only, in upgrade.css.

   Names come from the shipped JSON files. No game stat is invented here. */
(() => {
  "use strict";
  if (window.__pdxQuickFind) return;
  window.__pdxQuickFind = true;

  const SHORTCUTS = [
    { label: "Find a base", note: "Base Library", href: "./bases.html", icon: "▣" },
    { label: "Pick an army", note: "Army Library", href: "./armies.html", icon: "⚔" },
    { label: "Learn to attack", note: "Attack Guides and Academy", href: "./attack-guides.html", icon: "✦" },
    { label: "Plan upgrades", note: "Village Tools", href: "./upgrades.html", icon: "⚙" },
    { label: "Player lookup", note: "Home page finder", href: "./index.html#player-finder", icon: "◉" },
    { label: "Compare", note: "Two armies or two heroes", href: "./compare.html", icon: "⇄" },
    { label: "Troops", note: "Troop Library", href: "./troops.html", icon: "⚔" },
    { label: "Heroes", note: "Clash Heroes Encyclopedia", href: "./heroes.html", icon: "♛" },
    { label: "Attack planner", note: "Draw the base, read the plan", href: "./planner.html", icon: "✎" },
    { label: "Memes", note: "Memes and Emotes", href: "./memes.html", icon: "☺" },
  ];

  const SOURCES = [
    { url: "./assets/data/troops.json", key: "troops", kind: "Troop", icon: "⚔" },
    { url: "./assets/data/heroes.json", key: "heroes", kind: "Hero", icon: "♛" },
    { url: "./assets/data/equipment.json", key: "equipment", kind: "Equipment", icon: "⚙" },
  ];

  const MAX_RESULTS = 8;
  /* The small article cards across the site: library, home events and picks,
     the video grid. Big panels are left flat. */
  const CARD_SELECTOR = "article.pdx-card, article.lib-card, article.event-card, article.pick-card";
  const isTyping = (el) => {
    if (!el || !(el instanceof Element)) return false;
    const tag = el.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  };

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

  /* ----------------------------------------------------------- quick find */
  function addQuickFind() {
    if (document.querySelector("#pdxQuickFind")) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "pdq-fab";
    button.id = "pdxQuickFindButton";
    button.setAttribute("aria-haspopup", "dialog");
    button.innerHTML = '<span class="pdq-fab__bolt" aria-hidden="true">⚡</span><span>Quick Find</span>';

    const dialog = document.createElement("dialog");
    dialog.className = "pdq";
    dialog.id = "pdxQuickFind";
    dialog.setAttribute("aria-label", "Quick Find");
    dialog.innerHTML = `
      <div class="pdq__head">
        <span class="pdq__bolt" aria-hidden="true">⚡</span>
        <label class="sr-only" for="pdqInput">Search troops, heroes and equipment, or jump to a page</label>
        <input class="pdq__input" id="pdqInput" type="search" autocomplete="off" spellcheck="false"
               placeholder="Search troops, heroes, equipment…">
        <button class="pdq__close" type="button" aria-label="Close Quick Find">✕</button>
      </div>
      <div class="pdq__body">
        <p class="pdq__hint" id="pdqHint">Jump to a tool</p>
        <div class="pdq__list" id="pdqList"></div>
      </div>
      <div class="pdq__foot">
        <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
        <span><kbd>Enter</kbd> open</span>
        <span><kbd>Esc</kbd> close</span>
      </div>`;

    document.body.appendChild(button);
    document.body.appendChild(dialog);

    const input = dialog.querySelector("#pdqInput");
    const list = dialog.querySelector("#pdqList");
    const hint = dialog.querySelector("#pdqHint");
    const close = dialog.querySelector(".pdq__close");

    let index = null;
    let loading = null;
    let active = -1;

    const loadIndex = () => {
      if (index) return Promise.resolve(index);
      if (loading) return loading;
      loading = Promise.all(SOURCES.map((source) =>
        fetch(source.url, { cache: "force-cache" })
          .then((res) => (res.ok ? res.json() : null))
          .then((json) => {
            const rows = json && Array.isArray(json[source.key]) ? json[source.key] : [];
            return rows
              .filter((row) => row && row.name)
              .map((row) => ({
                name: String(row.name),
                kind: source.kind,
                icon: source.icon,
                href: `./search.html?q=${encodeURIComponent(row.name)}`,
              }));
          })
          .catch(() => [])
      )).then((groups) => {
        index = groups.flat();
        return index;
      });
      return loading;
    };

    const item = (row) => `
      <a class="pdq-item" data-pdq-item href="${row.href}">
        <span class="pdq-item__ico" aria-hidden="true">${row.icon}</span>
        <span class="pdq-item__text">
          <span class="pdq-item__name">${escapeHtml(row.name)}</span>
          <span class="pdq-item__meta">${escapeHtml(row.note || row.kind)}</span>
        </span>
        <span class="pdq-item__go" aria-hidden="true">↵</span>
      </a>`;

    const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (ch) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]
    ));

    const paint = (rows, note) => {
      list.innerHTML = rows.map(item).join("");
      hint.textContent = note;
      active = -1;
      const items = Array.from(list.querySelectorAll("[data-pdq-item]"));
      items.forEach((el) => el.classList.remove("is-active"));
    };

    const showShortcuts = () => {
      paint(SHORTCUTS.map((row) => ({ ...row, name: row.label })), "Jump to a tool");
    };

    const showResults = (query) => {
      const q = query.trim().toLowerCase();
      if (!q) { showShortcuts(); return; }
      const rows = (index || [])
        .filter((row) => row.name.toLowerCase().includes(q))
        .sort((a, b) => {
          const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
          const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
          return aStarts - bStarts || a.name.localeCompare(b.name);
        })
        .slice(0, MAX_RESULTS)
        .map((row) => ({ ...row, note: row.kind }));

      const all = {
        name: `Search everything for “${query.trim()}”`,
        note: "One search across the whole site",
        href: `./search.html?q=${encodeURIComponent(query.trim())}`,
        icon: "⌕",
      };
      paint([all, ...rows], rows.length ? `${rows.length} name${rows.length === 1 ? "" : "s"} found` : "No name found — search the whole site");
    };

    const move = (step) => {
      const items = Array.from(list.querySelectorAll("[data-pdq-item]"));
      if (!items.length) return;
      active = (active + step + items.length) % items.length;
      items.forEach((el, i) => el.classList.toggle("is-active", i === active));
      items[active].scrollIntoView({ block: "nearest" });
    };

    const open = () => {
      if (dialog.open) return;
      dialog.showModal();
      input.value = "";
      showShortcuts();
      loadIndex().then(() => { if (input.value.trim()) showResults(input.value); });
      window.setTimeout(() => input.focus(), 20);
    };

    button.addEventListener("click", open);
    close.addEventListener("click", () => dialog.close());

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
      active = -1;
      button.focus({ preventScroll: true });
    });

    input.addEventListener("input", () => {
      if (index) showResults(input.value);
      else {
        hint.textContent = "Loading names…";
        loadIndex().then(() => showResults(input.value));
      }
    });

    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") { event.preventDefault(); move(1); }
      else if (event.key === "ArrowUp") { event.preventDefault(); move(-1); }
      else if (event.key === "Enter") {
        const items = Array.from(list.querySelectorAll("[data-pdq-item]"));
        const target = items[active >= 0 ? active : 0];
        if (target) { event.preventDefault(); target.click(); }
      }
    });

    document.addEventListener("keydown", (event) => {
      const key = event.key;
      const combo = (event.ctrlKey || event.metaKey) && key.toLowerCase() === "k";
      if (combo) { event.preventDefault(); open(); return; }
      if (key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping(event.target)) {
        event.preventDefault();
        open();
      }
    });
  }

  function boot() {
    addProgress();
    addTilt();
    addQuickFind();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
