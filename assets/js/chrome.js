/* PekkaDex — shared page chrome.

   One script owns the whole chrome: the sticky header (.site-header), the one
   full-screen menu drawer, the one bottom tab bar and the service-worker
   registration. Pages carry only `<header class="site-header"
   data-chrome-header></header>`; the brand, the six main-nav links and the
   profile button are rendered here, once, so no page can drift from another.

   No data is fetched here. */
(() => {
  "use strict";
  if (window.__pdxChrome) return;
  window.__pdxChrome = true;

  const SPRITE = "./assets/icons/icons.svg";

  /* The full 13-destination menu, grouped so the drawer reads as three short
     lists instead of one 13-item wall. Every href points at a page or section
     that exists in this repo, so the drawer never contains a dead link. */
  const MENU_GROUPS = [
    {
      title: "Play",
      items: [
        { href: "./index.html", icon: "home", label: "Home", note: "The kingdom overview" },
        { href: "./index.html#player-finder", icon: "search", label: "Players", note: "Find a player or clan" },
        { href: "./bases.html", icon: "bases", label: "Base Library", note: "Layouts with copy links" },
        { href: "./armies.html", icon: "attack", label: "Attack Academy", note: "Armies and attack plans" },
        { href: "./attack-guides.html", icon: "spark", label: "Attack Guides", note: "Queen Walk and attack school" },
        { href: "./planner.html", icon: "bases", label: "Attack Planner", note: "Draw the base, read the plan" },
      ],
    },
    {
      title: "Archive",
      items: [
        { href: "./heroes.html", icon: "heroes", label: "Encyclopedia", note: "Heroes, gear, skins, pets" },
        { href: "./heroes.html#heroes", icon: "heroes", label: "Heroes", note: "The six-hero roster" },
        { href: "./heroes.html#equipment", icon: "gear", label: "Equipment", note: "Gear, levels and loadouts" },
        { href: "./troops.html", icon: "attack", label: "Troops", note: "Troops and Super Troops" },
        { href: "./memes.html", icon: "palette", label: "Memes & Emotes", note: "The community gallery" },
      ],
    },
    {
      title: "Your village",
      items: [
        { href: "./upgrades.html", icon: "gear", label: "Village Tools", note: "Time to max and tracker" },
        { href: "./profile.html", icon: "user", label: "Profile", note: "Your saved player tag" },
      ],
    },
  ];

  const TABS = [
    { href: "./index.html", icon: "home", label: "Home", page: "home" },
    { href: "./index.html#player-finder", icon: "players", label: "Players", page: "players" },
    { href: "./bases.html", icon: "bases", label: "Bases", page: "bases" },
    { href: "./armies.html", icon: "attack", label: "Attack", page: "attacks" },
    { href: "./heroes.html", icon: "heroes", label: "Heroes", page: "heroes" },
  ];

  /* The six header links, and which pages mark them current. */
  const NAV = [
    { href: "./index.html", icon: "nav-home", label: "Home", pages: ["home"] },
    { href: "./index.html#player-finder", icon: "nav-players", label: "Players", pages: [] },
    { href: "./bases.html", icon: "nav-bases", label: "Bases", pages: ["bases"] },
    { href: "./armies.html", icon: "nav-attack", label: "Attack", pages: ["attacks"] },
    { href: "./heroes.html", icon: "nav-heroes", label: "Heroes", pages: ["heroes"] },
    { href: "./upgrades.html", sprite: "gear", label: "Tools", pages: ["tools"] },
  ];

  /* Brand subtitle per page — the only part of the header that changes. */
  const SUBTITLES = {
    index: "YOUR KINGDOM COMPANION",
    heroes: "CLASH HEROES ENCYCLOPEDIA",
    bases: "BASE LIBRARY",
    armies: "ARMY LIBRARY",
    "attack-guides": "ATTACK GUIDES",
    planner: "ATTACK PLANNER",
    upgrades: "VILLAGE TOOLS",
    troops: "TROOP LIBRARY",
    memes: "MEMES &amp; EMOTES",
    profile: "YOUR PROFILE",
  };

  /* Brand mark per page, matching the icon each page used before. */
  const BRAND_MARKS = { planner: "bases", memes: "palette" };

  const $ = (selector, root = document) => root.querySelector(selector);
  const icon = (name, size) => `<svg class="pdx-ico"${size ? ` width="${size}" height="${size}"` : ""} aria-hidden="true" focusable="false"><use href="${SPRITE}#i-${name}"></use></svg>`;

  /* The page's file name without .html — "index", "bases", "attack-guides". */
  function fileKey() {
    return (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
  }

  /* Which tab is "on": the page's own data-page wins, otherwise the file name. */
  function currentPage() {
    if (document.body.dataset.page) return document.body.dataset.page;
    const file = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "");
    if (file === "bases") return "bases";
    if (file === "armies") return "attacks";
    if (file === "attack-guides") return "guides";
    if (file === "heroes") return "heroes";
    if (file === "upgrades") return "tools";
    return file === "index" ? "home" : file;
  }

  /* ------------------------------------------------------------- header */
  function renderHeader() {
    const host = $("[data-chrome-header]");
    if (!host) return;
    const page = currentPage();
    const key = fileKey();
    const subtitle = SUBTITLES[key] || SUBTITLES.index;
    const links = NAV.map(item => {
      const current = item.pages.includes(page) ? ' aria-current="page"' : "";
      const mark = item.sprite
        ? icon(item.sprite, 22)
        : `<img class="nav-ico" src="./assets/icons/${item.icon}.png" alt="" width="24" height="24" decoding="async">`;
      return `<a href="${item.href}"${current}>${mark}${item.label}</a>`;
    }).join("");
    host.innerHTML = `
      <a class="brand" href="./index.html" aria-label="PekkaDex home">
        <span class="brand-mark" aria-hidden="true">${icon(BRAND_MARKS[key] || "attack", 22)}</span>
        <span>PEKKA<span class="brand-accent">DEX</span><small>${subtitle}</small></span>
      </a>
      <nav class="main-nav" aria-label="Main navigation">${links}</nav>
      <button class="menu-btn" id="pdxMenuBtn" type="button" aria-label="Open the full menu" aria-expanded="false" aria-controls="pdxDrawer">☰</button>
      <div class="header-actions">
        <button class="nav-app" id="installApp" type="button" hidden>
          ${icon("gear", 22)}Install
        </button>
        <a class="header-cta" href="./profile.html" data-profile-link aria-label="Open your profile" title="Your profile">
          ${icon("user", 22)}
        </a>
      </div>`;
  }

  /* ------------------------------------------------------------- drawer */
  function buildDrawer() {
    const page = currentPage();
    const drawer = document.createElement("div");
    drawer.className = "pdx-drawer";
    drawer.id = "pdxDrawer";
    drawer.hidden = true;
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-labelledby", "pdxDrawerTitle");
    drawer.innerHTML = `
      <div class="pdx-drawer__bar">
        <h2 class="pdx-drawer__title" id="pdxDrawerTitle">MENU</h2>
        <button class="pdx-btn pdx-btn--wood pdx-btn--icon" type="button" data-drawer-close aria-label="Close menu">
          ${icon("close")}
        </button>
      </div>
      <div class="pdx-drawer__scroll">
        ${MENU_GROUPS.map(group => `
          <section class="pdx-drawer__group">
            <h3 class="pdx-drawer__group-title">${group.title}</h3>
            <ul class="pdx-drawer__list">
              ${group.items.map(item => `
                <li>
                  <a class="pdx-drawer__link" href="${item.href}"
                     ${isCurrent(item.href, page) ? 'aria-current="page"' : ""}>
                    ${icon(item.icon)}
                    <span>${item.label}<small>${item.note}</small></span>
                  </a>
                </li>`).join("")}
            </ul>
          </section>`).join("")}
      </div>`;
    document.body.appendChild(drawer);
    return drawer;
  }

  function isCurrent(href, page) {
    if (page === "home") return href === "./index.html";
    if (page === "bases") return href === "./bases.html";
    if (page === "attacks") return href === "./armies.html";
    if (page === "guides") return href === "./attack-guides.html";
    if (page === "planner") return href === "./planner.html";
    if (page === "heroes") return href === "./heroes.html";
    if (page === "troops") return href === "./troops.html";
    if (page === "memes") return href === "./memes.html";
    if (page === "tools") return href === "./upgrades.html";
    if (page === "profile") return href === "./profile.html";
    return false;
  }

  let drawer = null;
  let opener = null;

  function openDrawer(trigger) {
    drawer = drawer || buildDrawer();
    opener = trigger || document.activeElement;
    drawer.hidden = false;
    document.body.style.overflow = "hidden";
    const menuButton = $("#pdxMenuBtn");
    if (menuButton) menuButton.setAttribute("aria-expanded", "true");
    const button = $("[data-drawer-close]", drawer);
    if (button) button.focus();
  }

  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    document.body.style.overflow = "";
    const menuButton = $("#pdxMenuBtn");
    if (menuButton) menuButton.setAttribute("aria-expanded", "false");
    if (opener && typeof opener.focus === "function") opener.focus({ preventScroll: true });
    opener = null;
  }

  function trapFocus(event) {
    if (event.key !== "Tab" || !drawer || drawer.hidden) return;
    const focusable = Array.from(drawer.querySelectorAll('a[href], button:not([disabled])'))
      .filter(node => node.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  /* ------------------------------------------------------------ tab bar */
  function buildTabbar() {
    if ($(".cx-tabbar")) return;
    const page = currentPage();
    const nav = document.createElement("nav");
    nav.className = "cx-tabbar";
    nav.setAttribute("aria-label", "Quick navigation");
    nav.innerHTML = TABS.map(tab => `
      <a href="${tab.href}"${tab.page === page ? ' class="on" aria-current="page"' : ""}>
        <img class="tab-ico" src="./assets/icons/nav-${tab.icon}.png" alt="" width="28" height="28" decoding="async">
        <span>${tab.label}</span>
      </a>`).join("") +
      `<button type="button" data-drawer-open aria-label="Open the full menu">
         <span class="more-ico" aria-hidden="true">☰</span><span>More</span>
       </button>`;
    document.body.appendChild(nav);
  }

  /* --------------------------------------------------------------- wire */
  function wire() {
    const menuButton = $("#pdxMenuBtn");
    if (menuButton) {
      menuButton.addEventListener("click", () => {
        if (drawer && !drawer.hidden) closeDrawer();
        else openDrawer(menuButton);
      });
    }
    document.addEventListener("click", event => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-drawer-open]")) { openDrawer(target.closest("[data-drawer-open]")); return; }
      if (target.closest("[data-drawer-close]")) { closeDrawer(); return; }
      if (drawer && !drawer.hidden && target === drawer) { closeDrawer(); return; }
      const link = target.closest(".pdx-drawer__link");
      if (link) closeDrawer();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && drawer && !drawer.hidden) { closeDrawer(); return; }
      trapFocus(event);
    });
    /* A hash click on the same page should close the drawer too, without
       waiting for a hashchange that never fires. */
    window.addEventListener("hashchange", closeDrawer);
    /* Mark the tab that matches the current page, including on home where the
       URL has no hash. */
    const page = currentPage();
    Array.from(document.querySelectorAll(".cx-tabbar a")).forEach(link => {
      const label = (link.textContent || "").trim().toLowerCase();
      const match = TABS.find(tab => tab.page === page && label === tab.label.toLowerCase());
      if (match) { link.classList.add("on"); link.setAttribute("aria-current", "page"); }
    });
  }

  /* ------------------------------------------------- service worker */
  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("./service-worker.js?v=21").then(r => r.update()).catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!window.__r) { window.__r = 1; location.reload(); }
    });
  }

  function boot() {
    renderHeader();
    const after = () => { buildTabbar(); wire(); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", after, { once: true });
    else after();
    registerServiceWorker();
  }

  /* The header stub is directly above this script, so the header renders while
     the page is still parsing and never flashes empty. If an older page loads
     the script in <head>, boot waits for the body. */
  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot, { once: true });
})();
