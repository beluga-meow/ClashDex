/* PekkaDex — Card Studio. Draws shareable 1080×1350 cards on a canvas and
   exports a PNG. The same renderer makes the Account Age result card.

   The card only shows numbers that came from the Clash of Clans API, from the
   local collection, or from text the user typed. It never fills a gap with a
   guess. */
(() => {
  "use strict";
  if (window.PDXCardStudio) return;

  const { esc, num, normTag, validTag } = window.PDXCoC;
  const $ = sel => document.querySelector(sel);

  const W = 1080;
  const H = 1350;

  const BACKGROUNDS = {
    night: { name: "Night sky", top: "#1c4d7d", bottom: "#0a1119", glow: "rgba(90, 170, 255, .35)" },
    gold: { name: "Gold hall", top: "#6b3d07", bottom: "#150d05", glow: "rgba(255, 214, 90, .3)" },
    war: { name: "War red", top: "#6d1f18", bottom: "#140909", glow: "rgba(255, 120, 90, .25)" },
    forest: { name: "Forest", top: "#295f33", bottom: "#08120c", glow: "rgba(140, 235, 140, .22)" },
    frost: { name: "Frost", top: "#2b5a6e", bottom: "#081218", glow: "rgba(180, 240, 255, .25)" },
  };

  /* Town Hall art that exists in this repo. Used when the card has no
     featured skin or scenery, so a player card is never an empty box. */
  const TH_ART = {
    2: "./assets/townhalls/th-2.png", 3: "./assets/townhalls/th-3.png",
    4: "./assets/townhalls/th-4.png", 5: "./assets/townhalls/th-5.png",
    6: "./assets/townhalls/th-6.png", 7: "./assets/townhalls/th-7.png",
    8: "./assets/townhalls/th-8.png", 9: "./assets/townhalls/th-9.png",
    10: "./assets/townhalls/th-10.webp", 11: "./assets/townhalls/th-11.webp",
    12: "./assets/townhalls/th-12.png", 13: "./assets/townhalls/th-13.webp",
    14: "./assets/townhalls/th-14.png", 15: "./assets/townhalls/th-15.png",
    16: "./assets/townhalls/th-16.webp", 17: "./assets/townhalls/th-17.webp",
    18: "./assets/townhalls/th-18.webp", 19: "./assets/townhalls/th-19.webp",
  };
  const thArt = level => TH_ART[Number(level)] || "";

  const TYPES = {
    player: "Player profile",
    progress: "Village progress",
    skins: "Skin collection",
    sceneries: "Scenery collection",
    achievement: "Achievement",
    clan: "Clan profile",
    age: "Account age",
  };

  function roundRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function loadImage(url) {
    return new Promise(resolve => {
      if (!url) { resolve(null); return; }
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      const timer = setTimeout(() => resolve(null), 6000);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); resolve(null); };
      img.src = url;
    });
  }

  function fitText(ctx, text, maxWidth, startSize, family, weight) {
    let size = startSize;
    do {
      ctx.font = `${weight || 400} ${size}px ${family}`;
      if (ctx.measureText(text).width <= maxWidth) break;
      size -= 4;
    } while (size > 22);
    return size;
  }

  function wrap(ctx, text, maxWidth, maxLines) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    for (const word of words) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
        if (lines.length === maxLines - 1) break;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines.slice(0, maxLines);
  }

  function drawCover(ctx, img, x, y, w, h, radius) {
    const ratio = Math.max(w / img.width, h / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    ctx.save();
    roundRect(ctx, x, y, w, h, radius);
    ctx.clip();
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }

  function drawContain(ctx, img, x, y, w, h) {
    const ratio = Math.min(w / img.width, h / img.height);
    const dw = img.width * ratio;
    const dh = img.height * ratio;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function initials(name) {
    return String(name || "?").trim().split(/\s+/).slice(0, 2).map(p => p.charAt(0).toUpperCase()).join("") || "?";
  }

  function brandLine(ctx, y) {
    ctx.save();
    ctx.fillStyle = "rgba(255, 255, 255, .55)";
    ctx.font = "700 22px 'Lilita One', 'Trebuchet MS', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("PEKKADEX", 70, y);
    ctx.textAlign = "right";
    ctx.font = "600 18px system-ui, sans-serif";
    ctx.fillText("UNOFFICIAL FAN CARD · NOT ENDORSED BY SUPERCELL", W - 70, y);
    ctx.restore();
  }

  /* spec: { type, layout, background, kicker, title, subtitle, tag, art, stats,
             note, badge, watermark } */
  async function renderSpec(canvas, spec) {
    const ctx = canvas.getContext("2d");
    const bg = BACKGROUNDS[spec.background] || BACKGROUNDS.night;
    canvas.width = W;
    canvas.height = H;

    try { await document.fonts.ready; } catch (_) {}

    /* background */
    const g = ctx.createLinearGradient(0, 0, W * .35, H);
    g.addColorStop(0, bg.top);
    g.addColorStop(1, bg.bottom);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W * .78, 40, 20, W * .78, 40, W * .95);
    glow.addColorStop(0, bg.glow);
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    /* faint grid dots */
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,.05)";
    for (let x = 40; x < W; x += 48) {
      for (let y = 40; y < H; y += 48) ctx.fillRect(x, y, 2, 2);
    }
    ctx.restore();

    const img = await loadImage(spec.art);
    const layout = spec.layout === "split" || spec.layout === "banner" ? spec.layout : "poster";
    const stats = (spec.stats || [])
      .filter(s => s && s.value != null && s.value !== "")
      .slice(0, layout === "banner" ? 2 : 4);

    let textTop = 210;
    let textLeft = 70;
    let textWidth = W - 140;

    if (layout === "poster") {
      const artY = 140;
      const artH = 440;
      const artX = 70;
      const artW = W - 140;
      ctx.save();
      roundRect(ctx, artX, artY, artW, artH, 40);
      ctx.fillStyle = "rgba(0, 0, 0, .28)";
      ctx.fill();
      ctx.restore();
      if (img) {
        if (spec.artFit === "contain") drawContain(ctx, img, artX + 16, artY + 16, artW - 32, artH - 32);
        else drawCover(ctx, img, artX + 8, artY + 8, artW - 16, artH - 16, 32);
      } else {
        ctx.save();
        ctx.textAlign = "center";
        ctx.fillStyle = "rgba(255, 255, 255, .16)";
        ctx.font = "400 190px 'Lilita One', 'Trebuchet MS', sans-serif";
        ctx.fillText(initials(spec.title), W / 2, artY + artH / 2 + 66);
        ctx.restore();
      }
      textTop = artY + artH + 70;
    } else if (layout === "split") {
      const artX = W / 2 + 20;
      const artY = 170;
      const artW = W / 2 - 90;
      const artH = 760;
      ctx.save();
      roundRect(ctx, artX, artY, artW, artH, 36);
      ctx.fillStyle = "rgba(0, 0, 0, .3)";
      ctx.fill();
      ctx.restore();
      if (img) {
        if (spec.artFit === "contain") drawContain(ctx, img, artX + 12, artY + 12, artW - 24, artH - 24);
        else drawCover(ctx, img, artX + 6, artY + 6, artW - 12, artH - 12, 30);
      }
      textLeft = 70;
      textWidth = W / 2 - 90;
      textTop = 280;
    } else {
      if (img) {
        ctx.save();
        ctx.globalAlpha = .55;
        drawCover(ctx, img, 0, 0, W, H, 0);
        ctx.restore();
        const shade = ctx.createLinearGradient(0, H * .18, 0, H);
        shade.addColorStop(0, "rgba(6, 10, 14, .2)");
        shade.addColorStop(.62, "rgba(6, 10, 14, .85)");
        shade.addColorStop(1, "rgba(6, 10, 14, .97)");
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, W, H);
      }
      textTop = 660;
    }

    /* type pill */
    ctx.save();
    const pillLabel = String(spec.kicker || TYPES[spec.type] || "PekkaDex card").toUpperCase();
    ctx.font = "800 22px system-ui, sans-serif";
    const pillW = ctx.measureText(pillLabel).width + 44;
    roundRect(ctx, 70, 78, pillW, 46, 23);
    ctx.fillStyle = "rgba(255, 236, 168, .16)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 233, 168, .55)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#ffe9a8";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(pillLabel, 70 + pillW / 2, 102);
    ctx.restore();

    /* title and subtitle */
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";

    let titleSize = fitText(ctx, spec.title || "Untitled card", textWidth, layout === "split" ? 74 : 88, "'Lilita One', 'Trebuchet MS', sans-serif", 400);
    ctx.font = `400 ${titleSize}px 'Lilita One', 'Trebuchet MS', sans-serif`;
    const titleLines = wrap(ctx, spec.title || "Untitled card", textWidth, 2);
    let y = textTop;
    titleLines.forEach(lineText => {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,.55)";
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = "#ffe9a8";
      ctx.fillText(lineText, textLeft, y);
      ctx.restore();
      y += titleSize * 1.06;
    });

    if (spec.subtitle) {
      ctx.fillStyle = "rgba(240, 246, 252, .82)";
      const subSize = fitText(ctx, spec.subtitle, textWidth, 34, "system-ui, sans-serif", 600);
      ctx.font = `600 ${subSize}px system-ui, sans-serif`;
      ctx.fillText(spec.subtitle, textLeft, y + 12);
      y += subSize + 30;
    }

    if (spec.tag) {
      ctx.font = "800 27px system-ui, sans-serif";
      const tagLabel = spec.tag;
      const tw = ctx.measureText(tagLabel).width + 36;
      roundRect(ctx, textLeft, y + 4, tw, 44, 22);
      ctx.fillStyle = "rgba(10, 17, 25, .7)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 255, 255, .22)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#e6eef6";
      ctx.textAlign = "center";
      ctx.fillText(tagLabel, textLeft + tw / 2, y + 36);
      ctx.textAlign = "left";
      y += 78;
    }
    ctx.restore();

    /* stats */
    if (stats.length) {
      const cols = layout === "split" || stats.length === 1 ? 1 : 2;
      const gap = layout === "split" ? 12 : 14;
      const tileW = layout === "split" ? textWidth : (W - 140 - gap * (cols - 1)) / cols;
      const tileH = layout === "split" ? 96 : layout === "banner" ? 104 : 112;
      const rows = Math.ceil(stats.length / cols);
      const maxTop = H - 210 - (rows * tileH + (rows - 1) * gap);
      const gridY = Math.min(
        layout === "banner" ? y + 16 : Math.max(y + 20, layout === "poster" ? textTop + 220 : 600),
        maxTop
      );
      stats.forEach((stat, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        const x = 70 + col * (tileW + gap);
        const ty = gridY + row * (tileH + gap);
        ctx.save();
        roundRect(ctx, x, ty, tileW, tileH, 24);
        ctx.fillStyle = "rgba(8, 14, 20, .58)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255, 233, 168, .2)";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#ffe9a8";
        ctx.font = "400 40px 'Lilita One', 'Trebuchet MS', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(stat.value).slice(0, 14), x + tileW / 2, ty + tileH * .52);
        ctx.fillStyle = "rgba(232, 241, 249, .7)";
        ctx.font = "700 20px system-ui, sans-serif";
        ctx.fillText(String(stat.label).toUpperCase().slice(0, 26), x + tileW / 2, ty + tileH * .52 + 30);
        ctx.restore();
      });
    }

    /* note */
    if (spec.note) {
      ctx.save();
      ctx.fillStyle = "rgba(232, 241, 249, .72)";
      const noteSize = fitText(ctx, spec.note, W - 140, 22, "system-ui, sans-serif", 600);
      ctx.font = `600 ${noteSize}px system-ui, sans-serif`;
      const lines = wrap(ctx, spec.note, W - 140, 2);
      let ny = H - 116 - (lines.length - 1) * (noteSize + 8);
      lines.forEach(lineText => { ctx.fillText(lineText, 70, ny); ny += noteSize + 8; });
      ctx.restore();
    }

    /* badge (small gold mark) */
    if (spec.badge) {
      ctx.save();
      ctx.font = "400 34px 'Lilita One', 'Trebuchet MS', sans-serif";
      ctx.textAlign = "right";
      ctx.fillStyle = "#ffe9a8";
      ctx.fillText(String(spec.badge).slice(0, 18), W - 70, H - 190);
      ctx.restore();
    }

    brandLine(ctx, H - 56);
  }

  /* ------------------------------------------------------------ export */
  function fileName(spec) {
    const base = String((spec && (spec.title || spec.type)) || "pekka-card")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "pekka-card";
    return base + "-pekkadex.png";
  }

  function toBlob(canvas) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("The browser could not make the PNG.")), "image/png");
    });
  }

  async function download(canvas, spec) {
    const blob = await toBlob(canvas);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName(spec);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return blob;
  }

  async function share(canvas, spec) {
    const blob = await toBlob(canvas);
    const file = new File([blob], fileName(spec), { type: "image/png" });
    const text = [spec.title, spec.subtitle, spec.tag, "Made with PekkaDex — unofficial fan card."].filter(Boolean).join(" · ");
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: spec.title || "PekkaDex card", text });
      return "shared";
    }
    await download(canvas, spec);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(text); } catch (_) {}
    }
    return "downloaded";
  }

  window.PDXCardStudio = { W, H, BACKGROUNDS, TYPES, TH_ART, renderSpec, download, share, loadImage };

  /* =====================================================================
     Page logic
     ===================================================================== */
  const page = document.getElementById("cardStudio");
  if (!page) return;

  const state = {
    type: "player",
    layout: "poster",
    background: "night",
    player: null,
    clan: null,
    skins: [],
    sceneries: [],
    heroes: {},
  };

  const DEFAULTS = { type: "player", layout: "poster", background: "night" };

  function store() {
    const raw = window.PDXCoC.readJSON("pdx.cards.v1", null);
    return raw && typeof raw === "object" ? raw : null;
  }
  function save() {
    window.PDXCoC.writeJSON("pdx.cards.v1", {
      v: 1,
      type: state.type,
      layout: state.layout,
      background: state.background,
      title: $("#studioTitle").value,
      subtitle: $("#studioSubtitle").value,
      art: $("#studioArt").value,
    });
  }

  function message(text, kind) {
    const node = $("#studioStatus");
    node.textContent = text || "";
    node.className = "hub-status" + (kind ? " is-" + kind : "");
  }

  function heroLabel(id) {
    return state.heroes[id] || String(id || "").replace(/-/g, " ");
  }

  function collectionCounts() {
    const data = window.PDXStore.collection();
    const skins = state.skins.filter(s => data.skins.includes(s.id)).length;
    const sceneries = state.sceneries.filter(s => data.sceneries.includes(s.id)).length;
    return { skins, sceneries, skinTotal: state.skins.length, sceneryTotal: state.sceneries.length, data };
  }

  function artOptions() {
    const { data } = collectionCounts();
    const selected = state.type === "sceneries" ? "scenery" : "skin";
    const items = selected === "scenery"
      ? state.sceneries.filter(s => (s.art || s.thumb))
      : state.skins.filter(s => (s.art || s.thumb));
    const ownedOnly = items.filter(s => (selected === "scenery" ? data.sceneries : data.skins).includes(s.id));
    const pool = ownedOnly.length ? ownedOnly : items;
    return [{ value: "", label: ownedOnly.length ? "No featured art" : "No featured art (nothing marked owned yet)" }]
      .concat(pool.slice(0, 400).map(item => ({
        value: item.art || item.thumb,
        label: (selected === "skin" ? item.name + " — " + heroLabel(item.hero) : item.name),
      })));
  }

  function paintArtOptions() {
    const select = $("#studioArt");
    const previous = select.value;
    select.innerHTML = artOptions().map(o => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join("");
    if (Array.from(select.options).some(o => o.value === previous)) select.value = previous;
  }

  function playerStats() {
    const p = state.player;
    if (!p) return [];
    return [
      { label: "Trophies", value: num(p.trophies, "") },
      { label: "Best trophies", value: num(p.bestTrophies, "") },
      { label: "War stars", value: num(p.warStars, "") },
      { label: "Experience", value: p.expLevel == null ? "" : "Lv " + num(p.expLevel) },
    ];
  }

  function villageStats() {
    const p = state.player;
    if (!p) return [];
    const counts = list => {
      const valid = list.filter(i => typeof i.level === "number" && typeof i.maxLevel === "number");
      return { max: valid.filter(i => i.level >= i.maxLevel).length, total: valid.length };
    };
    const heroes = counts((p.heroes || []).filter(h => !h.village || h.village === "home"));
    const troops = counts(p.troops || []);
    const gear = counts(p.heroEquipment || []);
    const pets = (p.pets || []).length;
    return [
      { label: "Town Hall", value: "TH " + num(p.townHallLevel, "?") },
      { label: "Hero levels at max", value: heroes.total ? heroes.max + " / " + heroes.total : "" },
      { label: "Troops at max", value: troops.total ? troops.max + " / " + troops.total : "" },
      { label: "Pets owned", value: pets ? num(pets) : "0" },
      { label: "Gear at max", value: gear.total ? gear.max + " / " + gear.total : "" },
    ];
  }

  function titleFor() {
    if (state.type === "player" || state.type === "progress") return (state.player && state.player.name) || ($("#studioTitle").value.trim() || "Load a player");
    if (state.type === "clan") return (state.clan && state.clan.name) || ($("#studioTitle").value.trim() || "Load a clan");
    if (state.type === "skins") return $("#studioTitle").value.trim() || "My hero skin collection";
    if (state.type === "sceneries") return $("#studioTitle").value.trim() || "My scenery collection";
    if (state.type === "achievement") return $("#studioTitle").value.trim() || "Achievement";
    return $("#studioTitle").value.trim() || "PekkaDex card";
  }

  function buildSpec() {
    const c = collectionCounts();
    const spec = {
      type: state.type,
      layout: state.layout,
      background: state.background,
      kicker: TYPES[state.type],
      title: titleFor(),
      subtitle: "",
      tag: "",
      art: $("#studioArt").value || "",
      artFit: "cover",
      stats: [],
      note: "",
    };

    if (!spec.art && state.player && (state.type === "player" || state.type === "progress" || state.type === "achievement")) {
      spec.art = thArt(state.player.townHallLevel);
      spec.artFit = "contain";
    }

    if (state.type === "player") {
      if (state.player) {
        spec.subtitle = "Town Hall " + num(state.player.townHallLevel, "?") + (state.player.clan && state.player.clan.name ? " · " + state.player.clan.name : "");
        spec.tag = state.player.tag || "";
        spec.stats = playerStats();
        spec.note = "Stats read from the official Clash of Clans API.";
      } else {
        spec.subtitle = "Load a player to fill this card with real stats.";
        spec.note = "No statistics are shown until a player is loaded.";
      }
    } else if (state.type === "progress") {
      if (state.player) {
        spec.subtitle = "Village progress · " + (state.player.tag || "");
        spec.stats = villageStats();
        spec.note = "Progress counts items that the API reports at their Town Hall max level.";
      } else {
        spec.subtitle = "Load a player to count real upgrades.";
        spec.note = "No progress numbers are shown until a player is loaded.";
      }
    } else if (state.type === "skins") {
      spec.subtitle = c.skins + " of " + c.skinTotal + " hero skins marked owned";
      spec.stats = [
        { label: "Owned", value: c.skins },
        { label: "Missing", value: Math.max(0, c.skinTotal - c.skins) },
        { label: "Completion", value: c.skinTotal ? Math.round(c.skins / c.skinTotal * 100) + "%" : "0%" },
        { label: "Archive total", value: c.skinTotal },
      ];
      spec.note = "Ownership is marked by you on this device or in your PekkaDex account.";
      spec.tag = state.player ? (state.player.tag || "") : "";
    } else if (state.type === "sceneries") {
      spec.subtitle = c.sceneries + " of " + c.sceneryTotal + " sceneries marked owned";
      spec.stats = [
        { label: "Owned", value: c.sceneries },
        { label: "Missing", value: Math.max(0, c.sceneryTotal - c.sceneries) },
        { label: "Completion", value: c.sceneryTotal ? Math.round(c.sceneries / c.sceneryTotal * 100) + "%" : "0%" },
        { label: "Archive total", value: c.sceneryTotal },
      ];
      spec.note = "Ownership is marked by you on this device or in your PekkaDex account.";
    } else if (state.type === "achievement") {
      spec.subtitle = $("#studioSubtitle").value.trim() || "Your own achievement text";
      spec.stats = playerStats().slice(0, 2);
      spec.note = "The title and text are yours. Any stat shown came from the loaded player.";
      spec.tag = state.player ? (state.player.tag || "") : "";
    } else if (state.type === "clan") {
      const clan = state.clan;
      if (clan) {
        spec.subtitle = "Level " + num(clan.clanLevel) + " · " + num(clan.members) + " members" + (clan.warLeague && clan.warLeague.name ? " · " + clan.warLeague.name : "");
        spec.tag = clan.tag || "";
        spec.stats = [
          { label: "War wins", value: num(clan.warWins, "") },
          { label: "War losses", value: num(clan.warLosses, "") },
          { label: "Win streak", value: clan.warWinStreak == null ? "" : num(clan.warWinStreak) },
          { label: "Required TH", value: clan.requiredTownhallLevel == null ? "" : "TH " + num(clan.requiredTownhallLevel) },
        ];
        spec.note = "Clan data read from the official Clash of Clans API.";
      } else {
        spec.subtitle = "Load a clan to fill this card with real stats.";
        spec.note = "No clan numbers are shown until a clan is loaded.";
      }
    }
    return spec;
  }

  let renderToken = 0;
  async function paint() {
    const token = ++renderToken;
    const canvas = $("#cardCanvas");
    const spec = buildSpec();
    $("#canvasCaption").textContent = spec.type === "player" || spec.type === "progress"
      ? (state.player ? "Live player data · " + (state.player.tag || "") : "Waiting for a player")
      : spec.type === "clan"
        ? (state.clan ? "Live clan data · " + (state.clan.tag || "") : "Waiting for a clan")
        : "Saved collection and your text";
    await renderSpec(canvas, spec);
    if (token !== renderToken) return;
    $("#studioDownload").disabled = false;
    $("#studioShare").disabled = false;
  }

  /* ------------------------------------------------------------- loading */
  async function loadData() {
    try {
      const [heroesDoc, skinsDoc, sceneryDoc] = await Promise.all([
        fetch("./assets/data/heroes.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : { heroes: [] }),
        fetch("./assets/data/skins.json?v=cdbdba9c", { cache: "no-cache" }).then(r => r.json()),
        fetch("./assets/data/sceneries.json?v=1fd605dc", { cache: "no-cache" }).then(r => r.json()),
      ]);
      (heroesDoc.heroes || []).forEach(h => { if (h && h.id) state.heroes[h.id] = h.name || h.id; });
      state.skins = (skinsDoc.skins || []).filter(s => s && s.id);
      state.sceneries = (sceneryDoc.sceneries || []).filter(s => s && s.id);
    } catch (error) {
      message("The collection data did not load, so collection cards cannot count items. Player and clan cards still work.", "error");
    }
    paintArtOptions();
  }

  async function loadPlayer(rawTag) {
    const tag = normTag(rawTag);
    if (!validTag(tag)) { message("Enter a player tag like #2PP.", "error"); $("#studioPlayerTag").focus(); return; }
    const btn = $("#studioLoadPlayer");
    btn.disabled = true;
    message("Loading " + tag + " from the official API…");
    try {
      state.player = await window.PDXCoC.player(tag);
      message("Player loaded: " + (state.player.name || tag) + ".", "ok");
      paint();
    } catch (error) {
      message(error.message, "error");
    } finally {
      btn.disabled = false;
    }
  }

  async function loadClan(rawTag) {
    const tag = normTag(rawTag);
    if (!validTag(tag)) { message("Enter a clan tag like #2PP.", "error"); $("#studioClanTag").focus(); return; }
    const btn = $("#studioLoadClan");
    btn.disabled = true;
    message("Loading clan " + tag + "…");
    try {
      state.clan = await window.PDXCoC.clan(tag);
      message("Clan loaded: " + (state.clan.name || tag) + ".", "ok");
      paint();
    } catch (error) {
      message(error.message, "error");
    } finally {
      btn.disabled = false;
    }
  }

  function setType(type) {
    state.type = TYPES[type] ? type : "player";
    $("#cardType").value = state.type;
    const artRow = $("#artRow");
    artRow.hidden = state.type === "achievement";
    const manual = state.type === "skins" || state.type === "sceneries" || state.type === "achievement";
    $("#studioTitleRow").hidden = !manual;
    if (!manual) $("#studioTitle").value = "";
    if (state.type !== "achievement") $("#studioSubtitle").value = "";
    $("#studioSubtitleRow").hidden = state.type !== "achievement";
    paintArtOptions();
    paint();
    save();
  }

  /* -------------------------------------------------------------- wiring */
  function bind() {
    $("#cardType").addEventListener("change", event => setType(event.target.value));
    $("#cardLayout").addEventListener("change", event => { state.layout = event.target.value; paint(); save(); });
    $("#cardBg").addEventListener("change", event => { state.background = event.target.value; paint(); save(); });
    $("#studioArt").addEventListener("change", () => { paint(); save(); });
    $("#studioTitle").addEventListener("input", () => paint());
    $("#studioSubtitle").addEventListener("input", () => paint());

    $("#studioPlayerForm").addEventListener("submit", event => {
      event.preventDefault();
      loadPlayer($("#studioPlayerTag").value);
    });
    $("#studioClanForm").addEventListener("submit", event => {
      event.preventDefault();
      loadClan($("#studioClanTag").value);
    });

    $("#studioDownload").addEventListener("click", async () => {
      try {
        await download($("#cardCanvas"), buildSpec());
        message("PNG saved to your downloads.", "ok");
      } catch (error) {
        message(error.message || "The PNG could not be saved.", "error");
      }
    });

    $("#studioShare").addEventListener("click", async () => {
      try {
        const result = await share($("#cardCanvas"), buildSpec());
        message(result === "shared" ? "Card shared." : "Sharing is not available here, so the PNG was downloaded and the text copied.", "ok");
      } catch (error) {
        if (error && error.name === "AbortError") return;
        message(error.message || "The card could not be shared.", "error");
      }
    });

    document.addEventListener("pdx:synced", () => { paintArtOptions(); paint(); });
  }

  function start() {
    bind();
    const saved = store();
    const initial = saved ? Object.assign({}, DEFAULTS, saved) : DEFAULTS;

    $("#cardBg").innerHTML = Object.keys(BACKGROUNDS)
      .map(id => `<option value="${esc(id)}">${esc(BACKGROUNDS[id].name)}</option>`).join("");
    $("#cardType").innerHTML = Object.keys(TYPES)
      .map(id => `<option value="${esc(id)}">${esc(TYPES[id])}</option>`).join("");

    state.background = BACKGROUNDS[initial.background] ? initial.background : DEFAULTS.background;
    state.layout = ["poster", "split", "banner"].includes(initial.layout) ? initial.layout : DEFAULTS.layout;
    $("#cardBg").value = state.background;
    $("#cardLayout").value = state.layout;

    setType(TYPES[initial.type] ? initial.type : DEFAULTS.type);
    if (initial.title) $("#studioTitle").value = initial.title;
    if (initial.subtitle) $("#studioSubtitle").value = initial.subtitle;

    loadData().then(() => {
      if (initial.art) { paintArtOptions(); $("#studioArt").value = initial.art; }
      const identity = window.PDXIdentity ? window.PDXIdentity.read() : null;
      let tag = "";
      try { tag = new URL(location.href).searchParams.get("tag") || ""; } catch (_) {}
      if (!tag && identity && identity.tag) tag = identity.tag;
      if (tag) {
        $("#studioPlayerTag").value = normTag(tag);
        loadPlayer(tag);
      } else {
        paint();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
