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

  /* The drawer adds only what the main tabs do not already show: Home,
     Players, Bases, Attack and Heroes stay in the header nav and the bottom
     bar, so repeating them here made the menu longer without adding a
     destination. Every href points at a page or section that exists in this
     repo, so the drawer never contains a dead link. */
  const MENU_GROUPS = [
    {
      title: "Attack & planning",
      items: [
        { href: "./attack-guides.html", icon: "spark", label: "Attack Guides", note: "Queen Walk and attack school" },
        { href: "./compare.html", icon: "spark", label: "Compare", note: "Two armies or two heroes side by side" },
      ],
    },
    {
      title: "Archive",
      items: [
        { href: "./search.html", icon: "spark", label: "Search", note: "One search across the whole site" },
        { href: "./encyclopedia.html", icon: "heroes", label: "Game Encyclopedia", note: "All categories and sources" },
        { href: "./heroes.html", icon: "heroes", label: "Clash Heroes Encyclopedia", note: "Heroes, gear, skins, pets" },
        { href: "./heroes.html#equipment", icon: "gear", label: "Equipment", note: "Gear, levels and loadouts" },
        { href: "./troops.html", icon: "attack", label: "Troops", note: "Troops and Super Troops" },
        { href: "./memes.html", icon: "palette", label: "Memes & Emotes", note: "The community gallery" },
        { href: "./reference.html", icon: "spark", label: "Game Reference", note: "Spells, buildings, achievements, mechanics" },
        { href: "./sources.html", icon: "gear", label: "Sources & Licenses", note: "Where the facts come from" },
        { href: "./videos.html", icon: "attack", label: "Attack Videos", note: "Verified strategy videos" },
        { href: "./news.html", icon: "spark", label: "News & Updates", note: "Official sources and release notes" },
        { href: "./store.html", icon: "gear", label: "Store & Season", note: "Official store links" },
        { href: "./base-intelligence.html", icon: "bases", label: "Base Intelligence", note: "Screenshot matching status" },
      ],
    },
    {
      title: "Your village",
      items: [
        { href: "./profile.html", icon: "user", label: "Profile", note: "Your saved player tag" },
        { href: "./analysis.html", icon: "bases", label: "Village Analysis", note: "Live levels, clan stats and your tracker" },
        { href: "./collection.html", icon: "heroes", label: "Collection", note: "Skins and sceneries you own" },
        { href: "./card-studio.html", icon: "palette", label: "Card Studio", note: "Make a shareable card" },
        { href: "./age-checker.html", icon: "spark", label: "Account Age", note: "The evidence that can be proven" },
        { href: "./upgrades.html", icon: "gear", label: "Village Tools", note: "Time to max and tracker" },
      ],
    },
    {
      title: "Help & feedback",
      items: [
        { href: "https://github.com/beluga-meow/ClashDex/issues/new/choose", icon: "spark", label: "Report a problem", note: "Tell us what to fix", external: true },
        { href: "https://github.com/beluga-meow/ClashDex/issues/new/choose", icon: "palette", label: "Suggest an improvement", note: "Ideas for the archive", external: true },
      ],
    },
  ];

  const TABS = [
    { href: "./index.html", icon: "home", label: "Home", page: "home" },
    { href: "./index.html#player-finder", icon: "players", label: "Players", page: "players" },
    { href: "./bases.html", icon: "bases", label: "Bases", page: "bases" },
    { href: "./armies.html", icon: "attack", label: "Attack", page: "attacks" },
    { href: "./heroes.html", icon: "heroes", label: "Heroes", page: "heroes" },
    { href: "./analysis.html", sprite: "analysis", label: "Village Analysis", page: "analysis" },
  ];

  /* The seven header links, and which pages mark them current. */
  const NAV = [
    { href: "./index.html", icon: "nav-home", label: "Home", pages: ["home"] },
    { href: "./index.html#player-finder", icon: "nav-players", label: "Players", pages: ["players"] },
    { href: "./bases.html", icon: "nav-bases", label: "Bases", pages: ["bases"] },
    { href: "./armies.html", icon: "nav-attack", label: "Attack", pages: ["attacks"] },
    { href: "./heroes.html", icon: "nav-heroes", label: "Heroes", pages: ["heroes"] },
    { href: "./analysis.html", sprite: "analysis", label: "Analysis", pages: ["analysis"] },
    { href: "./upgrades.html", sprite: "gear", label: "Tools", pages: ["tools"] },
  ];

  /* Brand subtitle per page — the only part of the header that changes. */
  const SUBTITLES = {
    index: "YOUR KINGDOM COMPANION",
    heroes: "CLASH HEROES ENCYCLOPEDIA",
    encyclopedia: "GAME ENCYCLOPEDIA",
    bases: "BASE LIBRARY",
    armies: "ARMY LIBRARY",
    "attack-guides": "ATTACK GUIDES",
    upgrades: "VILLAGE TOOLS",
    troops: "TROOP LIBRARY",
    memes: "MEMES &amp; EMOTES",
    profile: "YOUR PROFILE",
    reference: "GAME REFERENCE",
    sources: "SOURCES & LICENSES",
    videos: "ATTACK VIDEO LIBRARY",
    news: "NEWS & UPDATES",
    store: "STORE & SEASON",
    "base-intelligence": "BASE INTELLIGENCE",
    "builder-bases": "BUILDER BASE LIBRARY",
    "capital-bases": "CLAN CAPITAL LIBRARY",
    "army-builder": "ARMY BUILDER",
    compare: "COMPARE",
    admin: "MODERATION",
    search: "SEARCH",
    collection: "COLLECTION",
    analysis: "VILLAGE ANALYSIS",
    cards: "CARD STUDIO",
    age: "ACCOUNT AGE",
  };

  /* Brand mark per page, matching the icon each page used before. */
  const BRAND_MARKS = { memes: "palette" };

  /* ------------------------------------------------------------ language
     English is the source text. The Filipino column is the same meaning in
     simple Tagalog. Only the menu and the page headings switch; data values
     such as hero names stay as the game shows them. */
  const TL = {
    "Attack & planning": "Atake at pagpaplano",
    "Attack Guides": "Mga Gabay sa Atake",
    "Queen Walk and attack school": "Queen Walk at paaralan ng atake",
    "Compare": "Paghambing",
    "Two armies or two heroes side by side": "Dalawang hukbo o hero sa tabi-tabi",
    "Archive": "Aklatan",
    "Search": "Maghanap",
    "One search across the whole site": "Isang paghahanap sa buong site",
    "Game Encyclopedia": "Ensiklopedya ng Laro",
    "All categories and sources": "Lahat ng kategorya at pinagmulan",
    "Clash Heroes Encyclopedia": "Ensiklopedya ng Clash Heroes",
    "Village Analysis": "Pagsusuri ng Nayon",
    "Live levels, clan stats and your tracker": "Totoong level, stats ng clan at iyong tracker",
    "Collection": "Koleksyon",
    "Skins and sceneries you own": "Mga skin at scenery na pag-aari mo",
    "Card Studio": "Card Studio",
    "Make a shareable card": "Gumawa ng card na maibabahagi",
    "Account Age": "Edad ng Account",
    "The evidence that can be proven": "Ang ebidensyang mapapatunayan",
    "Heroes, gear, skins, pets": "Heroes, gamit, skin, alaga",
    "Equipment": "Kagamitan",
    "Gear, levels and loadouts": "Gear, antas at loadout",
    "Troops": "Mga Tropa",
    "Troops and Super Troops": "Mga tropa at Super Troop",
    "Memes & Emotes": "Memes at Emote",
    "The community gallery": "Gallery ng komunidad",
    "Game Reference": "Sanggunian ng Laro",
    "Spells, buildings, achievements, mechanics": "Spells, gusali, achievements, mekanika",
    "Sources & Licenses": "Pinagmulan at Lisensya",
    "Where the facts come from": "Saan galing ang mga datos",
    "Attack Videos": "Mga Video ng Atake",
    "Verified strategy videos": "Mga beripikadong video ng estratehiya",
    "News & Updates": "Balita at Update",
    "Official sources and release notes": "Opisyal na pinagmulan at release notes",
    "Store & Season": "Tindahan at Season",
    "Official store links": "Opisyal na link ng tindahan",
    "Base Intelligence": "Kaalaman sa Base",
    "Screenshot matching status": "Kalagayan ng pagtutugma ng screenshot",
    "Your village": "Iyong nayon",
    "Village Tools": "Mga Kasangkapan sa Nayon",
    "Time to max and tracker": "Oras para ma-max at tracker",
    "Profile": "Profile",
    "Your saved player tag": "Iyong naka-save na player tag",
    "Help & feedback": "Tulong at puna",
    "Report a problem": "Iulat ang problema",
    "Tell us what to fix": "Sabihin kung ano ang ayusin",
    "Suggest an improvement": "Magmungkahi ng pagbabago",
    "Ideas for the archive": "Mga ideya para sa aklatan",
    "Language": "Wika",
    "Selected": "Napili",
    "Tap to switch": "Pindutin para lumipat",
    "Home, Players, Bases, Attack, Heroes and Analysis stay in the main tabs. This menu holds the rest of the site.":
      "Nasa pangunahing tab ang Home, Players, Bases, Attack, Heroes at Analysis. Nandito ang iba pang bahagi ng site.",
  };

  const HEADINGS_TL = {
    index: "Ang iyong nayon.",
    armies: "Aklatan ng Hukbo",
    "army-builder": "Tagabuo ng Hukbo",
    "attack-guides": "Mga Gabay sa Atake at Queen Walk",
    "base-intelligence": "Kalagayan ng pagtutugma ng screenshot",
    bases: "Aklatan ng Base",
    "builder-bases": "Aklatan ng Builder Base",
    "capital-bases": "Aklatan ng Base ng Clan Capital",
    compare: "Paghambing",
    encyclopedia: "Lahat ng kategorya, isang tapat na index",
    heroes: "Ensiklopedya ng Clash Heroes",
    memes: "Memes at Emote",
    news: "Opisyal na pinagmulan at mga tala ng PekkaDex",
    profile: "Mag-sign in sa PekkaDex",
    reference: "Spells, gusali, achievements at mekanika",
    search: "Maghanap sa PekkaDex",
    sources: "Saan galing ang mga datos",
    store: "Opisyal na tindahan at impormasyon ng season",
    troops: "Mga Tropa at Super Troop",
    upgrades: "Mga Kasangkapan sa Nayon",
    videos: "Mga beripikadong gabay sa atake",
    "404": "Wala ang pahinang ito sa aklatan",
    admin: "Moderation ng komunidad",
  };

  /* The home heading carries line breaks and a gold span, so it needs HTML. */
  const HEADINGS_TL_HTML = {
    index: "Ang iyong nayon.<br><span>Ang iyong estratehiya.</span><br>Ang iyong pamana.",
  };

  const SUBTITLES_TL = {
    index: "KASAMA SA IYONG KAHARIAN",
    heroes: "ENSIKLOPEDYA NG CLASH HEROES",
    encyclopedia: "ENSIKLOPEDYA NG LARO",
    bases: "AKLATAN NG BASE",
    armies: "AKLATAN NG HUKBO",
    "attack-guides": "MGA GABAY SA ATAKE",
    upgrades: "MGA KASANGKAPAN SA NAYON",
    troops: "AKLATAN NG TROPA",
    memes: "MEMES AT EMOTE",
    profile: "IYONG PROFILE",
    reference: "SANGGUNIAN NG LARO",
    sources: "PINAGMULAN AT LISENSYA",
    videos: "AKLATAN NG VIDEO NG ATAKE",
    news: "BALITA AT UPDATE",
    store: "TINDAHAN AT SEASON",
    "base-intelligence": "KAALAMAN SA BASE",
    "builder-bases": "AKLATAN NG BUILDER BASE",
    "capital-bases": "AKLATAN NG CLAN CAPITAL",
    "army-builder": "TAGABUO NG HUKBO",
    compare: "PAGHAMBING",
    admin: "MODERATION",
    search: "MAGHANAP",
  };

  function currentLang() {
    try { return localStorage.getItem("pdx.lang") === "tl" ? "tl" : "en"; } catch (_) { return "en"; }
  }

  /* Swaps every marked text node, the page h1 and the brand subtitle. */
  function applyLang(lang) {
    const tl = lang === "tl";
    Array.from(document.querySelectorAll("[data-i18n]")).forEach(node => {
      if (!node.dataset.en) node.dataset.en = node.textContent;
      node.textContent = tl ? (TL[node.dataset.en] || node.dataset.en) : node.dataset.en;
    });
    const key = fileKey();
    const h1 = document.querySelector("main h1");
    if (h1) {
      if (!h1.dataset.enHtml) h1.dataset.enHtml = h1.innerHTML;
      if (tl) h1.innerHTML = HEADINGS_TL_HTML[key] || HEADINGS_TL[key] || h1.dataset.enHtml;
      else h1.innerHTML = h1.dataset.enHtml;
    }
    const sub = document.querySelector(".brand small");
    if (sub) {
      if (!sub.dataset.en) sub.dataset.en = sub.textContent;
      sub.textContent = tl ? (SUBTITLES_TL[key] || sub.dataset.en) : sub.dataset.en;
    }
  }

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
      <form class="pdx-search" role="search" action="./search.html" method="get">
        <label class="sr-only" for="globalSearch">Search PekkaDex</label>
        <input id="globalSearch" class="pdx-search__input" type="search" name="q" placeholder="Search…" aria-label="Search PekkaDex" maxlength="80">
      </form>
      <nav class="main-nav" aria-label="Main navigation">${links}</nav>
      <button class="menu-btn" id="pdxMenuBtn" type="button" aria-label="Open the full menu" aria-expanded="false" aria-controls="pdxDrawer">☰</button>
      <div class="header-actions">
        <button class="nav-app" id="thChip" type="button" aria-label="Set your Town Hall level">TH ?</button>
        <button class="nav-app" id="langToggle" type="button" aria-label="Toggle language">EN</button>
        <button class="nav-app" id="installApp" type="button" hidden>
          ${icon("gear", 22)}Install
        </button>
        <a class="nav-app pdx-search-icon" href="./search.html" aria-label="Search PekkaDex" title="Search">
          ${icon("search", 22)}
        </a>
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
        <p class="pdx-drawer__hint" data-i18n="Home, Players, Bases, Attack, Heroes and Analysis stay in the main tabs. This menu holds the rest of the site.">Home, Players, Bases, Attack, Heroes and Analysis stay in the main tabs. This menu holds the rest of the site.</p>
        ${MENU_GROUPS.map(group => `
          <section class="pdx-drawer__group">
            <h3 class="pdx-drawer__group-title" data-i18n="${group.title}">${group.title}</h3>
            <ul class="pdx-drawer__list">
              ${group.items.map(item => `
                <li>
                  <a class="pdx-drawer__link" href="${item.href}"
                     ${item.external ? 'target="_blank" rel="noopener noreferrer"' : ""}
                     ${isCurrent(item.href, page) ? 'aria-current="page"' : ""}>
                    ${icon(item.icon)}
                    <span><span data-i18n="${item.label}">${item.label}</span><small data-i18n="${item.note}">${item.note}</small></span>
                  </a>
                </li>`).join("")}
            </ul>
          </section>`).join("")}
        ${thBlock()}
        ${languageBlock()}
      </div>`;
    document.body.appendChild(drawer);
    return drawer;
  }

  /* The small header chip is hidden on a phone, so the drawer carries a Town
     Hall entry that opens the same picker. */
  function thBlock() {
    let th = "";
    try { th = localStorage.getItem("pdx.th") || ""; } catch (_) { th = ""; }
    if (!/^(1[0-9]|[1-9])$/.test(th)) th = "";
    return `
      <section class="pdx-drawer__group">
        <h3 class="pdx-drawer__group-title" data-i18n="Your Town Hall">Your Town Hall</h3>
        <ul class="pdx-drawer__list">
          <li>
            <button class="pdx-drawer__link" type="button" data-th-open>
              ${icon("gear")}
              <span><span data-i18n="Town Hall">Town Hall</span><small>${th ? "TH " + th : "Set your level"}</small></span>
            </button>
          </li>
        </ul>
      </section>`;
  }

  /* The language choice sits in the drawer too, so it is reachable on a phone
     where the small header chip is hidden. */
  function languageBlock() {
    const lang = window.PDXLang;
    if (!lang) return "";
    const current = lang.get();
    return `
      <section class="pdx-drawer__group">
        <h3 class="pdx-drawer__group-title" data-i18n="Language">Language</h3>
        <ul class="pdx-drawer__list">
          ${lang.list.map(item => `
            <li>
              <button class="pdx-drawer__link pdx-drawer__lang${item.code === current ? " is-on" : ""}"
                      type="button" data-lang="${item.code}" aria-pressed="${item.code === current}">
                <img class="drawer-flag" src="${item.flag}" alt="" width="27" height="18" decoding="async">
                <span><span>${item.label}</span><small data-i18n="${item.code === current ? "Selected" : "Tap to switch"}">${item.code === current ? "Selected" : "Tap to switch"}</small></span>
              </button>
            </li>`).join("")}
        </ul>
      </section>`;
  }

  function isCurrent(href, page) {
    if (page === "home") return href === "./index.html";
    if (page === "bases") return href === "./bases.html";
    if (page === "attacks") return href === "./armies.html";
    if (page === "guides") return href === "./attack-guides.html";
    if (page === "compare") return href === "./compare.html";
    if (page === "heroes") return href === "./heroes.html";
    if (page === "encyclopedia") return href === "./encyclopedia.html";
    if (page === "troops") return href === "./troops.html";
    if (page === "memes") return href === "./memes.html";
    if (page === "tools") return href === "./upgrades.html";
    if (page === "profile") return href === "./profile.html";
    if (page === "reference") return href === "./reference.html";
    if (page === "sources") return href === "./sources.html";
    if (page === "videos") return href === "./videos.html";
    if (page === "news") return href === "./news.html";
    if (page === "store") return href === "./store.html";
    if (page === "base-intelligence") return href === "./base-intelligence.html";
    if (page === "collection") return href === "./collection.html";
    if (page === "analysis") return href === "./analysis.html";
    if (page === "cards") return href === "./card-studio.html";
    if (page === "age") return href === "./age-checker.html";
    return false;
  }

  let drawer = null;
  let opener = null;

  function openDrawer(trigger) {
    drawer = drawer || buildDrawer();
    applyLang(currentLang());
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
    nav.innerHTML = TABS.map(tab => {
      const mark = tab.sprite
        ? icon(tab.sprite, 28).replace('class="pdx-ico"', 'class="pdx-ico tab-ico"')
        : `<img class="tab-ico" src="./assets/icons/nav-${tab.icon}.png" alt="" width="28" height="28" decoding="async">`;
      return `
      <a href="${tab.href}"${tab.page === page ? ' class="on" aria-current="page"' : ""}>
        ${mark}
        <span data-i18n="${tab.label}">${tab.label}</span>
      </a>`;
    }).join("");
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
      const thOpen = target.closest("[data-th-open]");
      if (thOpen) {
        const trigger = thOpen;
        closeDrawer();
        setTimeout(() => { if (window.PDXTh) window.PDXTh.open(trigger); }, 0);
        return;
      }
      if (drawer && !drawer.hidden && target === drawer) { closeDrawer(); return; }
      const lang = target.closest("[data-lang]");
      if (lang && window.PDXLang) {
        window.PDXLang.set(lang.dataset.lang);
        Array.from(document.querySelectorAll("[data-lang]")).forEach(button => {
          const on = button.dataset.lang === lang.dataset.lang;
          button.classList.toggle("is-on", on);
          button.setAttribute("aria-pressed", String(on));
          const note = button.querySelector("small");
          if (note) {
            note.dataset.en = on ? "Selected" : "Tap to switch";
            note.textContent = note.dataset.en;
          }
        });
        applyLang(currentLang());
        closeDrawer();
        return;
      }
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
    document.addEventListener("pdx:lang", event => applyLang(event.detail && event.detail.lang));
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
    navigator.serviceWorker.register("./service-worker.js?v=62").then(r => r.update()).catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!window.__r) { window.__r = 1; location.reload(); }
    });
  }

  function boot() {
    renderHeader();
    const after = () => { buildTabbar(); wire(); applyLang(currentLang()); };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", after, { once: true });
    else after();
    registerServiceWorker();
    loadUpgrade();
  }

  /* Quick Find, the scroll progress bar, the card tilt and the CSS page
     transitions live in their own two files, so a page pays for them once and
     the chrome stays small. */
  function loadUpgrade() {
    if (!document.querySelector("link[data-pdx-upgrade]")) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "./assets/css/upgrade.css";
      link.dataset.pdxUpgrade = "";
      document.head.appendChild(link);
    }
    if (document.querySelector("script[data-pdx-upgrade]")) return;
    const script = document.createElement("script");
    script.src = "./assets/js/upgrade.js";
    script.defer = true;
    script.dataset.pdxUpgrade = "";
    document.body.appendChild(script);
  }

  /* The header stub is directly above this script, so the header renders while
     the page is still parsing and never flashes empty. If an older page loads
     the script in <head>, boot waits for the body. */
  if (document.body) boot();
  else document.addEventListener("DOMContentLoaded", boot, { once: true });
})();

/* ---- appended: install prompt (shared across all pages) ---- */
/* PekkaDex — "Install app" menu entry (index.html).
   There is no Android APK for this site, and this script does not pretend
   there is one. It offers the real install path the site already supports
   (PWA manifest + service worker) and explains the manual steps when the
   browser has not offered its install prompt. */
(() => {
  "use strict";

  const button = document.getElementById("installApp");
  if (!button) return;

  const standalone = () => {
    try {
      return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    } catch (_) {
      return false;
    }
  };

  if (standalone()) {
    button.hidden = true;
    return;
  }

  let deferred = null;
  let sheet = null;

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferred = event;
    button.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferred = null;
    button.hidden = true;
    close();
  });

  function buildSheet() {
    const wrap = document.createElement("div");
    wrap.className = "pdx-sheet";
    wrap.id = "installSheet";
    wrap.hidden = true;

    const scrim = document.createElement("button");
    scrim.className = "pdx-sheet__scrim";
    scrim.type = "button";
    scrim.setAttribute("data-close-install", "");
    scrim.setAttribute("aria-label", "Close install help");

    const panel = document.createElement("div");
    panel.className = "pdx-sheet__panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "installSheetTitle");

    const bar = document.createElement("div");
    bar.className = "pdx-sheet__bar";
    const title = document.createElement("strong");
    title.id = "installSheetTitle";
    title.textContent = "Install PekkaDex";
    const closeButton = document.createElement("button");
    closeButton.className = "pdx-btn pdx-btn--wood pdx-btn--icon";
    closeButton.type = "button";
    closeButton.setAttribute("data-close-install", "");
    closeButton.setAttribute("aria-label", "Close install help");
    closeButton.textContent = "×";
    bar.append(title, closeButton);

    const body = document.createElement("div");
    body.className = "pdx-sheet__body";
    const lead = document.createElement("p");
    lead.textContent = "PekkaDex has no Android APK. Building and signing one is a release step this site cannot do for you, so there is no download button pretending otherwise.";
    const how = document.createElement("p");
    how.className = "pdx-note";
    how.textContent = "What does work: PekkaDex is an installable web app. In Chrome on Android, open the ⋮ menu and choose “Install app” or “Add to Home screen”. On iPhone, use Share → “Add to Home Screen” in Safari.";
    const offline = document.createElement("p");
    offline.className = "pdx-note";
    offline.textContent = "Once added, it opens from your home screen like an app and keeps working when your connection drops, because the service worker caches the pages you have visited.";
    const done = document.createElement("button");
    done.className = "pdx-btn";
    done.type = "button";
    done.setAttribute("data-close-install", "");
    done.textContent = "Got it";
    body.append(lead, how, offline, done);

    panel.append(bar, body);
    wrap.append(scrim, panel);
    document.body.append(wrap);
    return wrap;
  }

  function open() {
    if (!sheet) sheet = buildSheet();
    sheet.hidden = false;
    const focusTarget = sheet.querySelector("[data-close-install]");
    if (focusTarget instanceof HTMLElement) focusTarget.focus({ preventScroll: true });
  }

  function close() {
    if (sheet) sheet.hidden = true;
    button.focus({ preventScroll: true });
  }

  button.addEventListener("click", async () => {
    if (deferred) {
      try {
        deferred.prompt();
        await deferred.userChoice;
      } catch (_) { /* the prompt can only be used once; fall through */ }
      deferred = null;
      return;
    }
    open();
  });

  document.addEventListener("click", event => {
    const target = event.target;
    if (target instanceof Element && target.closest("[data-close-install]")) close();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && sheet && !sheet.hidden) close();
  });
})();

/* ---- My Town Hall chip + first-visit prompt ---- */
(() => {
  "use strict";
  const KEY = "pdx.th";
  const HALLS = Array.from({ length: 19 }, (_, index) => index + 1);

  function getTh() { try { return localStorage.getItem(KEY) || ""; } catch (_) { return ""; } }

  /* An empty value clears the choice, which puts every library back on
     "All levels". A value outside 1–19 is ignored rather than saved. */
  function setTh(value) {
    const n = Number(value);
    const clean = Number.isInteger(n) && n >= 1 && n <= 19 ? String(n) : "";
    try {
      if (clean) localStorage.setItem(KEY, clean);
      else localStorage.removeItem(KEY);
    } catch (_) { /* storage can be blocked */ }
    updateChip();
    paintSheet();
    const label = document.querySelector('#pdxDrawer [data-th-open] small');
    if (label) label.textContent = clean ? "TH " + clean : "Set your level";
    document.dispatchEvent(new CustomEvent("pdx:th", { detail: { th: clean } }));
  }

  function updateChip() {
    const btn = document.getElementById("thChip");
    if (!btn) return;
    const th = getTh();
    btn.textContent = th ? "TH " + th : "Set TH";
    btn.setAttribute("aria-label", th ? `Town Hall ${th}. Change your Town Hall level.` : "Set your Town Hall level");
    btn.classList.toggle("is-set", !!th);
  }

  let sheet = null;
  let opener = null;

  function buildSheet() {
    const wrap = document.createElement("div");
    wrap.className = "pdx-sheet pdx-thsheet";
    wrap.hidden = true;
    wrap.innerHTML = `
      <button class="pdx-sheet__scrim" type="button" data-th-close aria-label="Close the Town Hall picker"></button>
      <div class="pdx-sheet__panel" role="dialog" aria-modal="true" aria-labelledby="thPickerTitle" tabindex="-1">
        <div class="pdx-sheet__bar">
          <strong id="thPickerTitle">Your Town Hall</strong>
          <button class="pdx-btn pdx-btn--wood pdx-btn--icon" type="button" data-th-close aria-label="Close the Town Hall picker">×</button>
        </div>
        <div class="pdx-sheet__body">
          <p class="pdx-note">The Base Library, Army Library and planner use this level. PekkaDex keeps the choice on this device, and in your account when you sign in.</p>
          <div class="pdx-thgrid" role="group" aria-label="Town Hall level">
            ${HALLS.map(n => `<button class="pdx-thgrid__btn" type="button" data-th-pick="${n}" aria-pressed="false" aria-label="Town Hall ${n}"><b>${n}</b><small>TH</small></button>`).join("")}
          </div>
          <div class="pdx-thgrid__foot">
            <button class="pdx-btn pdx-btn--wood" type="button" data-th-clear>Show all levels</button>
            <button class="pdx-btn" type="button" data-th-close>Done</button>
          </div>
        </div>
      </div>`;
    wrap.addEventListener("click", event => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest("[data-th-close]")) { closePicker(); return; }
      if (target.closest("[data-th-clear]")) { setTh(""); return; }
      const pick = target.closest("[data-th-pick]");
      if (pick) setTh(pick.dataset.thPick);
    });
    wrap.addEventListener("keydown", event => {
      if (event.key === "Escape") { closePicker(); return; }
      if (event.key !== "Tab") return;
      const items = Array.from(wrap.querySelectorAll("button")).filter(node => node.offsetParent !== null);
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    document.body.appendChild(wrap);
    return wrap;
  }

  function paintSheet() {
    if (!sheet) return;
    const current = getTh();
    sheet.querySelectorAll("[data-th-pick]").forEach(btn => {
      const on = btn.dataset.thPick === current;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  }

  function openPicker(trigger) {
    sheet = sheet || buildSheet();
    sheet.hidden = false;
    opener = trigger || document.activeElement;
    document.body.style.overflow = "hidden";
    paintSheet();
    const target = sheet.querySelector('[data-th-pick][aria-pressed="true"]') || sheet.querySelector("[data-th-pick]");
    if (target) target.focus({ preventScroll: true });
  }

  function closePicker() {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    document.body.style.overflow = "";
    if (opener && typeof opener.focus === "function") opener.focus({ preventScroll: true });
    opener = null;
  }

  /* The public hook other scripts use to open the picker from their own
     "change Town Hall" button. */
  window.PDXTh = { get: getTh, set: setTh, open: openPicker };

  function boot() {
    updateChip();
    const btn = document.getElementById("thChip");
    if (btn) btn.addEventListener("click", () => openPicker(btn));
    /* Signing in pulls pdx.th from the account; the chip and any open list
       should follow it without a reload. */
    document.addEventListener("pdx:synced", event => {
      const keys = (event.detail && event.detail.keys) || [];
      if (!keys.includes(KEY)) return;
      updateChip();
      document.dispatchEvent(new CustomEvent("pdx:th", { detail: { th: getTh() } }));
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();

/* ---- Floating back-to-top button ---- */
(() => {
  "use strict";
  function boot() {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pdx-backtotop";
    btn.setAttribute("aria-label", "Back to top");
    btn.textContent = "↑";
    btn.hidden = true;
    document.body.appendChild(btn);
    const toggle = () => { btn.hidden = window.scrollY < 400; };
    window.addEventListener("scroll", toggle, { passive: true });
    toggle();
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();

/* ---- Language switch ----
   Two languages, each shown with its flag picture so the choice does not need
   English first. English is the default; Filipino is the second choice. */
(() => {
  "use strict";
  const KEY = "pdx.lang";
  const LANGS = [
    { code: "en", label: "English", htmlLang: "en", flag: "./assets/icons/flag-en.svg" },
    { code: "tl", label: "Filipino", htmlLang: "fil", flag: "./assets/icons/flag-tl.svg" },
  ];
  const byCode = code => LANGS.find(item => item.code === code) || LANGS[0];

  function getLang() { try { return byCode(localStorage.getItem(KEY) || "en").code; } catch (_) { return "en"; } }

  function paintButton(lang) {
    const item = byCode(lang);
    const btn = document.getElementById("langToggle");
    if (!btn) return;
    btn.innerHTML = `<img class="nav-flag" src="${item.flag}" alt="" width="21" height="14" decoding="async"><span>${item.code.toUpperCase()}</span>`;
    btn.setAttribute("aria-label", `Language: ${item.label}. Change language.`);
    btn.setAttribute("title", `Language: ${item.label}`);
  }

  function setLang(lang) {
    const item = byCode(lang);
    try { localStorage.setItem(KEY, item.code); } catch (_) {}
    document.documentElement.lang = item.htmlLang;
    paintButton(item.code);
    document.dispatchEvent(new CustomEvent("pdx:lang", { detail: { lang: item.code } }));
  }

  window.PDXLang = { get: getLang, set: setLang, list: LANGS };

  function boot() {
    setLang(getLang());
    const btn = document.getElementById("langToggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const now = LANGS.findIndex(item => item.code === getLang());
        setLang(LANGS[(now + 1) % LANGS.length].code);
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();

/* ---------------------------------------------------------------- images
   One small loader for every page. It adds native lazy loading to images
   below the first screen, fades them in, and marks a broken image instead of
   leaving a broken icon. Pages that already set loading/decoding keep their
   choice. New nodes (filters, grids) are picked up by the observer. */
(() => {
  if (window.__pdxImageLoader) return;
  window.__pdxImageLoader = true;

  const CSS = `
  img.pdx-img{opacity:0;transition:opacity .3s ease}
  img.pdx-img.pdx-img-in{opacity:1}
  img.pdx-img-broken{opacity:.35}
  @media (prefers-reduced-motion:reduce){img.pdx-img{transition:none;opacity:1}}
  `;

  function style() {
    if (document.getElementById("pdxImageLoaderStyle")) return;
    const tag = document.createElement("style");
    tag.id = "pdxImageLoaderStyle";
    tag.textContent = CSS;
    document.head.appendChild(tag);
  }

  function prep(img, index) {
    if (!img || img.dataset.pdxImg === "1") return;
    img.dataset.pdxImg = "1";
    if (!img.hasAttribute("loading")) img.loading = index < 2 ? "eager" : "lazy";
    if (!img.hasAttribute("decoding")) img.decoding = "async";
    img.classList.add("pdx-img");
    const show = () => img.classList.add("pdx-img-in");
    if (img.complete && img.naturalWidth) show();
    else img.addEventListener("load", show, { once: true });
    img.addEventListener("error", () => {
      img.classList.add("pdx-img-broken", "pdx-img-in");
    }, { once: true });
  }

  function scan() {
    document.querySelectorAll("img").forEach((img, index) => prep(img, index));
  }

  function start() {
    style();
    scan();
    try {
      const observer = new MutationObserver(records => {
        for (const record of records) {
          record.addedNodes.forEach(node => {
            if (node.nodeType !== 1) return;
            if (node.tagName === "IMG") prep(node, 99);
            else node.querySelectorAll && node.querySelectorAll("img").forEach(img => prep(img, 99));
          });
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    } catch (_) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
