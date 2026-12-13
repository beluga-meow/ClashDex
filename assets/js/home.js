/* PekkaDex homepage extras: feature banner, event news, pick of the day and
   scroll-in motion. Everything is progressive: with JavaScript off the page
   keeps its static hero, its first banner slide and the fallback event cards.

   Data comes from assets/data/events.json plus the existing catalogs, so no
   number, date or item is invented in this file. */
(() => {
  "use strict";
  if (window.__pdxHome) return;
  window.__pdxHome = true;

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
  const reduceMotion = () => {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; }
  };
  const fetchJSON = async url => {
    const response = await fetch(url, { cache: "no-cache" });
    if (!response.ok) throw new Error(url + " returned " + response.status);
    return response.json();
  };

  /* ------------------------------------------------------------ banner */
  function setupBanner() {
    const banner = $("[data-banner]");
    if (!banner) return;
    const slides = $$("[data-slide]", banner);
    if (slides.length < 2) return;

    const dotsBox = $("[data-banner-dots]", banner);
    const nav = $("[data-banner-nav]", banner);
    const status = $("[data-banner-status]", banner);
    const labelOf = slide => {
      const heading = $("h2", slide);
      return heading ? heading.textContent.trim() : "Slide";
    };

    let index = 0;
    let timer = 0;
    const dots = slides.map((slide, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "banner__dot";
      dot.setAttribute("aria-label", "Show slide " + (i + 1) + " of " + slides.length + ": " + labelOf(slide));
      dot.setAttribute("aria-current", i === 0 ? "true" : "false");
      dot.addEventListener("click", () => { show(i, true); restart(); });
      dotsBox.append(dot);
      return dot;
    });
    if (nav) nav.hidden = false;

    function show(next, announce) {
      index = (next + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === index;
        slide.hidden = !active;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", active ? "false" : "true");
      });
      dots.forEach((dot, i) => dot.setAttribute("aria-current", i === index ? "true" : "false"));
      if (announce && status) status.textContent = "Slide " + (index + 1) + " of " + slides.length + ": " + labelOf(slides[index]);
    }

    const pauseButton = $("[data-banner-pause]", banner);
    let paused = reduceMotion();
    const stop = () => { if (timer) { clearInterval(timer); timer = 0; } };
    const start = () => {
      if (timer || paused || document.hidden) return;
      timer = window.setInterval(() => show(index + 1), 7000);
    };
    const restart = () => { stop(); start(); };
    function setPaused(value) {
      paused = value;
      if (paused) stop(); else start();
      if (pauseButton) {
        pauseButton.textContent = paused ? "Play" : "Pause";
        pauseButton.setAttribute("aria-pressed", paused ? "true" : "false");
        pauseButton.setAttribute("aria-label", paused ? "Play the highlights" : "Pause the highlights");
      }
    }
    if (pauseButton) pauseButton.addEventListener("click", () => setPaused(!paused));

    banner.addEventListener("pointerenter", stop);
    banner.addEventListener("pointerleave", restart);
    banner.addEventListener("focusin", stop);
    banner.addEventListener("focusout", event => {
      if (!banner.contains(event.relatedTarget)) restart();
    });
    banner.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft") { show(index - 1, true); restart(); }
      else if (event.key === "ArrowRight") { show(index + 1, true); restart(); }
    });
    const prev = $("[data-banner-prev]", banner);
    const next = $("[data-banner-next]", banner);
    if (prev) prev.addEventListener("click", () => { show(index - 1, true); restart(); });
    if (next) next.addEventListener("click", () => { show(index + 1, true); restart(); });
    document.addEventListener("visibilitychange", () => document.hidden ? stop() : start());

    show(0);
    setPaused(paused);
  }

  /* ------------------------------------------------------------- events */
  const EVENT_ICON = { update: "spark", roadmap: "gear", link: "arrow-right" };

  function renderEvents(data) {
    const grid = $("#eventGrid");
    if (!grid || !data || !Array.isArray(data.events)) return;
    const events = data.events
      .filter(event => event && event.title)
      .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    if (!events.length) return;

    grid.innerHTML = events.map(event => {
      const icon = EVENT_ICON[event.kind] || "spark";
      let dateHTML = "";
      if (event.date) {
        const parsed = new Date(event.date + "T00:00:00Z");
        if (!Number.isNaN(parsed.getTime())) {
          const text = parsed.toLocaleDateString(undefined, {
            day: "numeric", month: "short", year: "numeric", timeZone: "UTC"
          });
          dateHTML = ' · <time datetime="' + esc(event.date) + '">' + esc(text) + "</time>";
        }
      }
      const external = event.external ? ' target="_blank" rel="noopener noreferrer"' : "";
      const link = event.link
        ? '<a class="small-action" href="' + esc(event.link) + '"' + external + ">" +
          esc(event.linkLabel || "Read more") + (event.external ? " ↗" : "") + "</a>"
        : "";
      return '<article class="event-card">' +
        '<div class="event-symbol" aria-hidden="true"><svg class="pdx-ico" width="26" height="26" focusable="false">' +
        '<use href="./assets/icons/icons.svg#i-' + icon + '"></use></svg></div>' +
        "<div>" +
        '<span class="event-kicker">' + esc(event.badge || (event.kind === "link" ? "Official" : "Update")) + dateHTML + "</span>" +
        "<h3>" + esc(event.title) + "</h3>" +
        "<p>" + esc(event.body || "") + "</p>" +
        link +
        "</div></article>";
    }).join("");
  }

  function setupEvents() {
    if (!$("#eventGrid")) return;
    fetchJSON("./assets/data/events.json?v=a061746b").then(renderEvents).catch(error => {
      /* The static cards in index.html stay in place; only log for a developer. */
      try { console.warn("[PekkaDex] events.json unavailable:", error.message); } catch (_) {}
    });
  }

  /* ---------------------------------------------------------- daily pick */
  const HERO_NAMES = {
    "barbarian-king": "Barbarian King",
    "archer-queen": "Archer Queen",
    "grand-warden": "Grand Warden",
    "royal-champion": "Royal Champion",
    "minion-prince": "Minion Prince",
    "dragon-duke": "Dragon Duke"
  };

  const dayKey = () => new Date().toISOString().slice(0, 10);
  const dayIndex = (key, length) => {
    let hash = 0;
    for (const ch of key) hash = (hash * 31 + ch.charCodeAt(0)) % 100000;
    return hash % length;
  };

  function pickMarkup(item) {
    const media = $("[data-pick-media]");
    const title = $("[data-pick-title]");
    const text = $("[data-pick-text]");
    const date = $("[data-pick-date]");
    const link = $("[data-pick-link]");
    if (!media || !title) return;

    media.innerHTML = '<img src="' + esc(item.art) + '" alt="' + esc(item.name + " " + item.kindLabel) +
      '" width="360" height="240" loading="lazy" decoding="async">';
    title.textContent = item.name;
    if (date) date.textContent = new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
    if (text) text.textContent = item.kind === "scenery"
      ? "A scenery from the PekkaDex archive, with the in-game screenshot on file. Open the encyclopedia for the full gallery."
      : item.kind === "pet"
        ? "A hero pet from the PekkaDex archive. Open the Pets tab for the full list and pairings."
        : "A " + (HERO_NAMES[item.hero] || "hero") + " skin from the PekkaDex archive. Open the cosmetics tab for the full set.";
    if (link) {
      const target = item.kind === "pet"
        ? { href: "./heroes.html#pets", label: "Open the pets tab" }
        : item.kind === "scenery"
          ? { href: "./heroes.html#cosmetics/sceneries", label: "Open the scenery gallery" }
          : { href: "./heroes.html#cosmetics/skins", label: "Open the skin gallery" };
      link.href = target.href;
      link.textContent = target.label;
    }
  }

  async function setupPick() {
    if (!$("[data-pick]")) return;
    try {
      const [skins, sceneries, pets] = await Promise.all([
        fetchJSON("./assets/data/skins.json?v=cdbdba9c"),
        fetchJSON("./assets/data/sceneries.json?v=1fd605dc"),
        fetchJSON("./assets/data/pets.json?v=6d3a1baa")
      ]);
      const pool = []
        .concat((skins.skins || []).filter(item => item.art).map(item => ({ name: item.name, art: item.art, hero: item.hero, kind: "skin", kindLabel: "skin" })))
        .concat((sceneries.sceneries || []).filter(item => item.art).map(item => ({ name: item.name, art: item.art, kind: "scenery", kindLabel: "scenery" })))
        .concat((pets.pets || []).filter(item => item.art).map(item => ({ name: item.name, art: item.art, kind: "pet", kindLabel: "pet" })));
      if (!pool.length) return;
      pickMarkup(pool[dayIndex(dayKey(), pool.length)]);
    } catch (error) {
      try { console.warn("[PekkaDex] pick of the day unavailable:", error.message); } catch (_) {}
    }
  }

  /* ------------------------------------------------------------- motion */
  function setupReveal() {
    if (reduceMotion() || !("IntersectionObserver" in window)) return;
    const sections = $$("main > section").filter(section =>
      !section.classList.contains("hero") &&
      !section.classList.contains("quick-stats") &&
      !section.classList.contains("banner") &&
      !section.classList.contains("quick-tiles") &&
      !section.classList.contains("pick-section"));
    if (!sections.length) return;
    sections.forEach(section => section.classList.add("reveal"));
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    sections.forEach(section => io.observe(section));
  }

    /* ---------------------------------------------------------- hero showcase */
  async function setupHeroShowcase() {
    const img = $("#heroShowcaseImg");
    const caption = $("#heroShowcaseCaption");
    const showcase = $("#heroShowcase");
    if (!img || !caption || !showcase) return;
    let items = [];
    try {
      const skins = await fetchJSON("./assets/data/skins.json?v=cdbdba9c");
      /* One entry per skin id. A repeated id in the data would otherwise show
         the same skin twice in one cycle. */
      const seen = new Set();
      items = (skins.skins || [])
        .filter(item => {
          if (!item || !item.art || !item.id || seen.has(item.id)) return false;
          seen.add(item.id);
          return true;
        })
        .map(item => ({ id: item.id, name: item.name, art: item.art, hero: HERO_NAMES[item.hero] || "Hero" }));
    } catch (error) {
      try { console.warn("[PekkaDex] hero showcase unavailable:", error.message); } catch (_) {}
    }
    if (!items.length) {
      items = [{ name: "Archer Queen", art: "./assets/heroes/archer-queen.webp", hero: "Archer Queen" }];
    }
    const sameEntry = (a, b) => Boolean(a && b && (a.art === b.art || a.name === b.name));
    let index = 0;
    let timer = 0;
    let paused = reduceMotion();
    let transitioning = false;
    /* Outgoing fade 160ms, then the incoming fade 300ms. */
    const transitionMs = 500;
    /* Short enough that a visitor sees the card move without waiting, long
       enough to read the name. */
    const displayMs = 5500;

    /* A shuffled bag: every entry shows once before the bag refills. The bag
       never holds the entry on screen, so two draws in a row cannot repeat.
       The old refill could hand back the current entry, which is the loop the
       carousel showed. */
    let bag = [];
    const refillBag = () => {
      bag = items.map((_, i) => i).filter(i => i !== index);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
    };
    const pickNext = () => {
      if (items.length < 2) return 0;
      if (!bag.length) refillBag();
      return bag.pop();
    };
    let activeImg = img;
    const nextImg = $("#heroShowcaseImgNext");
    const prev = $("#heroShowcasePrev");
    const next = $("#heroShowcaseNext");
    const pauseButton = null;

    function setTransitioning(value) {
      transitioning = value;
      if (prev) prev.disabled = value;
      if (next) next.disabled = value;
    }

    const show = next => {
      if (!items.length || transitioning) return;
      let target = (next + items.length) % items.length;
      if (items.length > 1 && target !== index && sameEntry(items[target], items[index])) {
        target = (target + 1) % items.length;
      }
      index = target;
      /* A hand-picked entry leaves the bag, so the bag cannot serve it again
         before the next refill. */
      bag = bag.filter(i => i !== index);
      const item = items[index];
      const outgoing = activeImg;
      const incoming = activeImg === img ? nextImg : img;

      setTransitioning(true);
      caption.classList.add("is-changing");

      const preload = new Image();
      preload.onload = () => {
        incoming.src = item.art;
        incoming.alt = item.name + " skin";
        incoming.setAttribute("aria-hidden", "false");
        outgoing.setAttribute("aria-hidden", "true");
        requestAnimationFrame(() => {
          caption.textContent = item.name;
          caption.classList.remove("is-changing");
          /* Hide the old image first: is-leaving drops it to zero at once,
             so the two skins never overlap in the card. */
          outgoing.classList.add("is-leaving");
          outgoing.classList.remove("is-active");
          incoming.classList.remove("is-leaving");
          incoming.classList.add("is-active");
        });
        window.setTimeout(() => {
          activeImg = incoming;
          setTransitioning(false);
          if (!paused && !document.hidden) startTimer();
        }, transitionMs);
      };
      preload.onerror = () => {
        caption.classList.remove("is-changing");
        setTransitioning(false);
        if (items.length <= 1) return;
        items.splice(index, 1);
        /* Indexes in the bag point at the old array now. Drop them and build a
           fresh bag after the failed entry is gone. */
        bag = [];
        if (index >= items.length) index = 0;
        if (items.length) show(index);
      };
      preload.src = item.art;
    };

    function stop() {
      if (timer) {
        clearTimeout(timer);
        timer = 0;
      }
    }
    function startTimer() {
      if (timer || paused || document.hidden || transitioning) return;
      timer = window.setTimeout(() => {
        timer = 0;
        if (!paused && !document.hidden && !transitioning) show(pickNext());
      }, displayMs);
    }
    const setPaused = value => {
      paused = value;
      if (paused) stop();
      else startTimer();
      if (pauseButton) {
        pauseButton.textContent = paused ? "Play" : "Pause";
        pauseButton.setAttribute("aria-pressed", paused ? "true" : "false");
        pauseButton.setAttribute("aria-label", paused ? "Play the highlights" : "Pause the highlights");
      }
    };

    if (items.length) {
      const initial = items[0];
      index = 0;
      img.src = initial.art;
      img.alt = initial.name + " skin";
      img.classList.add("is-active");
      if (nextImg) nextImg.classList.remove("is-active");
      caption.textContent = initial.name;
    }
    setPaused(paused);

    if (prev) prev.addEventListener("click", () => {
      if (transitioning) return;
      show(index - 1);
    });
    if (next) next.addEventListener("click", () => {
      if (transitioning) return;
      show(pickNext());
    });
    /* Touch screens have no reliable pointerleave, and a tapped button keeps
       focus, so pausing on hover only for mouse users avoids a card that
       freezes after the first tap. */
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (canHover) {
      showcase.addEventListener("pointerenter", stop);
      showcase.addEventListener("pointerleave", startTimer);
    }
    showcase.addEventListener("keydown", event => {
      if (event.key === "ArrowLeft") { show(index - 1); }
      else if (event.key === "ArrowRight") { show(index + 1); }
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else startTimer();
    });
  }

  function start() {
    setupBanner();
    setupEvents();
    setupPick();
    setupHeroShowcase();
    setupReveal();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
