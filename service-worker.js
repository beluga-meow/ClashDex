/* Network-first navigations, cache-first static assets, full offline fallback.
   Cache versioning preserved: bump CACHE on every deploy. */
const CACHE = "pekkadex-v89";
const PRECACHE = [
  "./armies.html",
  "./compare.html",
  "./assets/builder-halls/bh10_min.jpg",
  "./assets/builder-halls/bh3_min.jpg",
  "./assets/builder-halls/bh4_min.jpg",
  "./assets/builder-halls/bh5_min.jpg",
  "./assets/builder-halls/bh6_min.jpg",
  "./assets/builder-halls/bh7_min.jpg",
  "./assets/builder-halls/bh8_min.jpg",
  "./assets/builder-halls/bh9_min.jpg",
  "./assets/coc/README.md",
  "./assets/coc/community/README.md",
  "./assets/coc/community/emotes/AQ_emote.webp",
  "./assets/coc/community/emotes/Archer_emote.webp",
  "./assets/coc/community/emotes/BK_emote.webp",
  "./assets/coc/community/emotes/Barb_emote.webp",
  "./assets/coc/community/emotes/Barb_emote_set_1.webp",
  "./assets/coc/community/emotes/Barb_emote_set_2.webp",
  "./assets/coc/community/emotes/Barb_emote_set_3.webp",
  "./assets/coc/community/emotes/Barb_emote_set_4.webp",
  "./assets/coc/community/emotes/Barb_emote_set_5.webp",
  "./assets/coc/community/emotes/Drag_emote.webp",
  "./assets/coc/community/emotes/Duke_emote.webp",
  "./assets/coc/community/emotes/Edrag_emote.webp",
  "./assets/coc/community/emotes/README.md",
  "./assets/coc/community/emotes/Skeleton_emote.webp",
  "./assets/coc/community/emotes/SuperDrag_emote.webp",
  "./assets/coc/community/emotes/Valkyrie_emote.webp",
  "./assets/coc/community/emotes/Witch_emote.webp",
  "./assets/coc/community/emotes/Witch_emote_2.webp",
  "./assets/coc/community/emotes/Wizard_emote.webp",
  "./assets/coc/community/emotes/golem_emote.webp",
  "./assets/coc/community/emotes/pekka_emote.webp",
  "./assets/coc/community/emotes/titan_emote.webp",
  "./assets/coc/hero-equipment/hg-dd-fire-heart.webp",
  "./assets/coc/hero-equipment/HG_DD_Flame_Blower.webp",
  "./assets/coc/hero-equipment/HG_DD_Rocket_BackPack.webp",
  "./assets/coc/hero-equipment/HG_DD_StunBlast.webp",
  "./assets/coc/hero-equipment/HeroEquipment_MP_IronPants.webp",
  "./assets/coc/hero-equipment/HeroGear_BK_StickFireHorse.webp",
  "./assets/coc/hero-equipment/HeroGear_MP_DarkCrown_2k.webp",
  "./assets/coc/hero-equipment/HeroGear_RoyalChampion_RocketSpear_Equipment_02.webp",
  "./assets/coc/hero-equipment/HeroGear_RoyalChampion_RocketSpear_Equipment_03.webp",
  "./assets/coc/hero-equipment/Hero_Equipement_DD_Electro_Fangs.webp",
  "./assets/coc/hero-equipment/Hero_Equipement_LavaloonPuppet.webp",
  "./assets/coc/hero-equipment/Hero_Equipement_portal_pendant.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_BK_Barbarian_Puppet.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_BK_Earthquake_Boots.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_BK_Rage_Vial.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_BK_SnakeBracelet.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_BK_Vampstache.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_BQ_Giant_Gauntlet.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_DD_reverse_card.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_GW_Eternal_Tome.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_GW_Fireball.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_GW_Healing_Tome.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_GW_Life_Gem.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_GW_Rage_Gem.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_MP_DarkOrb.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_MP_Henchman.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_MP_PowerPump.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_RC_ElectroBoots.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_RC_Haste_Vial.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_RC_Hog_Rider_Doll.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_RC_Royal_Gem.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_RC_Seeking_Shield.webp",
  "./assets/coc/hero-equipment/Hero_Equipment_rc_frost_flake.webp",
  "./assets/coc/hero-equipment/README.md",
  "./assets/coc/hero-equipment/icon_gear_GW_LavaloonPuppet.webp",
  "./assets/css/academy.css",
  "./assets/css/chrome.css",
  "./assets/css/components.css",
  "./assets/css/guides.css",
  "./assets/css/heroes-extras.css",
  "./assets/css/heroes.css",
  "./assets/css/home.css",
  "./assets/css/hub.css",
  "./assets/css/library.css",
  "./assets/css/memes.css",
  "./assets/css/planner.css",
  "./assets/css/profile.css",
  "./assets/css/reference.css",
  "./assets/css/tokens.css",
  "./assets/css/tools.css",
  "./assets/css/troops.css",
  "./assets/css/upgrade.css",
  "./assets/css/villager.css",
  "./assets/data/academy.json",
  "./assets/data/armies.json",
  "./assets/data/art-manifest.json",
  "./assets/data/attack-guides.json",
  "./assets/data/bases.json",
  "./assets/data/build-manifest.json",
  "./assets/data/equipment-levels.json",
  "./assets/data/equipment.json",
  "./assets/data/events.json",
  "./assets/data/guides.json",
  "./assets/data/heroes.json",
  "./assets/data/loadouts.json",
  "./assets/data/memes.json",
  "./assets/data/pets.json",
  "./assets/data/progression.json",
  "./assets/data/thumbs.json",
  "./assets/data/coverage.json",
  "./assets/data/data-manifest.json",
  "./assets/data/encyclopedia.json",
  "./assets/data/achievements.json",
  "./assets/data/buildings.json",
  "./assets/data/mechanics.json",
  "./assets/data/sceneries.json",
  "./assets/data/sources.json",
  "./assets/data/spells.json",
  "./assets/data/season.json",
  "./assets/data/skins.json",
  "./assets/data/troops.json",
  "./assets/heroes/archer-queen.svg",
  "./assets/heroes/archer-queen.webp",
  "./assets/heroes/barbarian-king.svg",
  "./assets/heroes/barbarian-king.webp",
  "./assets/heroes/dragon-duke.svg",
  "./assets/heroes/dragon-duke.webp",
  "./assets/heroes/encyclopedia-banner.webp",
  "./assets/heroes/grand-warden.svg",
  "./assets/heroes/grand-warden.webp",
  "./assets/heroes/heroes.svg",
  "./assets/heroes/minion-prince.svg",
  "./assets/heroes/minion-prince.webp",
  "./assets/heroes/royal-champion.svg",
  "./assets/heroes/royal-champion.webp",
  "./assets/icons/favicon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-192.svg",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-attack.png",
  "./assets/icons/icon-base.png",
  "./assets/icons/icon-encyclopedia.png",
  "./assets/icons/icon-home.png",
  "./assets/icons/icon-maskable-512.png",
  "./assets/icons/icon-player-finder.png",
  "./assets/icons/icon-profile.png",
  "./assets/icons/icons.svg",
  "./assets/icons/nav-account.png",
  "./assets/icons/nav-attack.png",
  "./assets/icons/nav-bases.png",
  "./assets/icons/nav-heroes.png",
  "./assets/icons/nav-home.png",
  "./assets/icons/nav-players.png",
  "./assets/js/academy.js",
  "./assets/js/app.js",
  "./assets/js/art-data.js",
  "./assets/js/attack-guides.js",
  "./assets/js/attacks.js",
  "./assets/js/auth.js",
  "./assets/js/chrome.js",
  "./assets/js/coc-client.js",
  "./assets/js/collection.js",
  "./assets/js/analysis.js",
  "./assets/js/card-studio.js",
  "./assets/js/age.js",
  "./assets/js/profile-tools.js",
  "./assets/js/compare.js",
  "./assets/js/share-card.js",
  "./assets/js/streak.js",
  "./assets/js/sync.js",
  "./assets/js/equipment-levels.js",
  "./assets/js/heroes-extras.js",
  "./assets/js/heroes.js",
  "./assets/js/home.js",
  "./assets/js/install.js",
  "./assets/js/library.js",
  "./assets/js/media.js",
  "./assets/js/memes.js",
  "./assets/js/name-fold.js",
  "./assets/js/planner.js",
  "./assets/js/player-search.js",
  "./assets/js/profile-nav.js",
  "./assets/js/encyclopedia.js",
  "./assets/js/profile.js",
  "./assets/js/reference.js",
  "./assets/js/sources.js",
  "./assets/js/supabase-config.js",
  "./assets/js/timers.js",
  "./assets/js/troops.js",
  "./assets/js/upgrade.js",
  "./assets/js/upgrades.js",
  "./assets/js/villager.js",
  "./assets/townhalls/th-10.webp",
  "./assets/townhalls/th-11.webp",
  "./assets/townhalls/th-12.png",
  "./assets/townhalls/th-13.webp",
  "./assets/townhalls/th-14.png",
  "./assets/townhalls/th-15.png",
  "./assets/townhalls/th-16.webp",
  "./assets/townhalls/th-17.webp",
  "./assets/townhalls/th-18.webp",
  "./assets/townhalls/th-19.webp",
  "./assets/townhalls/th-2.png",
  "./assets/townhalls/th-3.png",
  "./assets/townhalls/th-4.png",
  "./assets/townhalls/th-5.png",
  "./assets/townhalls/th-6.png",
  "./assets/townhalls/th-7.png",
  "./assets/townhalls/th-8.png",
  "./assets/townhalls/th-9.png",
  "./assets/villager/Villager_Crying.webp",
  "./assets/villager/Villager_Mad.webp",
  "./assets/villager/Villager_Scared.webp",
  "./assets/villager/Villager_Shocked.webp",
  "./assets/villager/Villager_info.webp",
  "./assets/villager/Villager_pleading.webp",
  "./attack-guides.html",
  "./analysis.html",
  "./age-checker.html",
  "./bases.html",
  "./card-studio.html",
  "./collection.html",
  "./capital-bases.html",
  "./encyclopedia.html",
  "./heroes.html",
  "./index.html",
  "./manifest.webmanifest",
  "./memes.html",
  "./planner.html",
  "./profile.html",
  "./reference.html",
  "./sources.html",
  "./troops.html",
  "./upgrades.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll(PRECACHE.map((u) => new Request(u, { cache: "reload" })))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

function isNavigation(request) {
  return request.mode === "navigate";
}

/* Auth code must never be pinned behind an old cache after a deploy. */
function isAuthAsset(request) {
  try {
    const path = new URL(request.url).pathname;
    return /\/assets\/js\/(auth|supabase-config)\.js$/.test(path);
  } catch (_) { return false; }
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (isNavigation(req)) {
    event.respondWith(
      fetch(req, { cache: "no-cache" })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(req).then((m) => m || caches.match("./index.html"))
        )
    );
    return;
  }

  // Network-first for auth files so a new OTP build is not hidden by cache.
  if (isAuthAsset(req)) {
    event.respondWith(
      fetch(req, { cache: "no-cache" })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
    return;
  }

  // Cache-first for static assets, updating in the background.
  event.respondWith(
    caches.match(req).then((cached) => {
      const fetchPromise = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
