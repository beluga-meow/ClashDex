/* PekkaDex — page text in Filipino.

   chrome.js already switches the menu, the page heading and the brand
   subtitle. This file switches the rest of the visible text on the main
   pages: paragraphs, notes, buttons and labels.

   It matches whole text nodes, so inline links and bold words keep their
   markup. Game names, player tags and numbers are not in the dictionary and
   stay as the game shows them. */
(() => {
  "use strict";

  const DICT = {
    /* ---------- shared ---------- */
    "Skip to content": "Lumaktaw sa nilalaman",
    "Search PekkaDex": "Maghanap sa PekkaDex",
    "Search…": "Maghanap…",
    "Return to PekkaDex": "Bumalik sa PekkaDex",
    "Your profile": "Iyong profile",
    "Army Library": "Aklatan ng Hukbo",
    "Attack Guides": "Mga Gabay sa Atake",
    "Compare two armies or heroes →": "Ihambing ang dalawang hukbo o hero →",
    "Unofficial fan-made reference. Not affiliated with, endorsed, sponsored or specifically approved by Supercell.":
      "Hindi opisyal na fan-made na sanggunian. Hindi kaakibat, inendorso, isponsor o partikular na inaprubahan ng Supercell.",
    "Unofficial fan-made tool. Not affiliated with, endorsed, sponsored or specifically approved by Supercell.":
      "Hindi opisyal na fan-made na tool. Hindi kaakibat, inendorso, isponsor o partikular na inaprubahan ng Supercell.",
    "Prices in the game vary by region and change over time, so this archive lists price tiers and never a buy button.":
      "Nag-iiba ang presyo sa laro ayon sa rehiyon at sa panahon, kaya price tier lang ang nakalista dito, walang buy button.",
    "Fan-made companion concept. Not affiliated with, endorsed, sponsored or specifically approved by Supercell. This material is unofficial and is not endorsed by Supercell. For more information see Supercell's Fan Content Policy:":
      "Fan-made na konsepto. Hindi kaakibat, inendorso, isponsor o partikular na inaprubahan ng Supercell. Hindi opisyal ang materyal na ito at hindi inendorso ng Supercell. Para sa karagdagang impormasyon, tingnan ang Fan Content Policy ng Supercell:",
    "PekkaDex. All game trademarks belong to their respective owners.":
      "PekkaDex. Pag-aari ng kani-kanilang may-ari ang lahat ng trademark ng laro.",
    "Supercell Fan Content Policy": "Fan Content Policy ng Supercell",
    "Visit Clash of Clans ↗": "Bisitahin ang Clash of Clans ↗",
    "Sources & Licenses": "Pinagmulan at Lisensya",
    "Home": "Home",
    "Players": "Mga Player",
    "Bases": "Mga Base",
    "Attack": "Atake",
    "Heroes": "Mga Hero",
    "Tools": "Mga Tool",
    "Set TH": "Itakda ang TH",
    "Install": "I-install",
    "Welcome to PekkaDex — your kingdom companion.": "Maligayang pagdating sa PekkaDex — ang kasama mo sa kaharian.",
    "Search a player →": "Maghanap ng player →",
    "Search a player": "Maghanap ng player",
    "Browse base layouts": "Tingnan ang mga layout ng base",
    "Fan-made & free": "Fan-made at libre",
    "Upgrade tracker": "Tracker ng upgrade",
    "Builders & queues": "Builder at queue",
    "Attack planner": "Plano ng atake",
    "Read the base fit": "Basahin ang fit ng base",
    "Base library": "Aklatan ng base",
    "Copy links": "Mga copy link",
    "Player finder": "Hanapin ang player",
    "Tag or name": "Tag o pangalan",
    "Builder Base Library": "Aklatan ng Builder Base",
    "Clan Capital Library": "Aklatan ng Clan Capital",
    "Army compositions": "Mga komposisyon ng hukbo",
    "Search layouts": "Maghanap ng layout",
    "Search armies": "Maghanap ng hukbo",
    "Sort by": "Ayusin ayon sa",
    "Verified links first": "Verified na link muna",
    "Verified records first": "Verified na record muna",
    "TH: high to low": "TH: mataas hanggang mababa",
    "TH: low to high": "TH: mababa hanggang mataas",
    "TH req: high to low": "TH req: mataas hanggang mababa",
    "TH req: low to high": "TH req: mababa hanggang mataas",
    "Name A to Z": "Pangalan A hanggang Z",
    "Category": "Kategorya",
    "Farming": "Farming",
    "War": "War",
    "Trophy": "Trophy",
    "Hybrid": "Hybrid",
    "Attack Guides & Queen Walk": "Mga Gabay sa Atake at Queen Walk",
    "Building Notes": "Tala sa Gusali",
    "Army Builder": "Tagabuo ng Hukbo",
    "More armies": "Iba pang hukbo",
    "HERO ROSTER": "LISTAHAN NG HERO",
    "THE ROSTER": "ANG LISTAHAN",
    "Hero Encyclopedia": "Ensiklopedya ng Hero",
    "6 heroes": "6 na hero",
    "Every hero page carries the ability, the gear with its per-level table": "Bawat pahina ng hero ay may kakayahan at gamit na may table kada level",
    "Gear pieces": "Mga piraso ng gear",
    "Skins": "Mga skin",
    "DRAW IT, THEN PLAN IT": "IGUHIT, TAPOS PLANUHIN",
    "Tap a token under": "I-tap ang token sa ilalim ng",
    ". It turns gold when it is ready to place. The number shows how many you can still place.":
      ". Nagiging ginto ito kapag ready nang ilagay. Ipinapakita ng numero kung ilan pa ang mailalagay.",

    /* ---------- home ---------- */
    "Look up players and clans, browse base layouts, plan attacks and explore every hero, skin and scenery.":
      "Hanapin ang mga player at clan, tingnan ang mga layout ng base, magplano ng atake at tuklasin ang bawat hero, skin at scenery.",
    "Player intel": "Impormasyon ng player",
    "Search players": "Maghanap ng player",
    "Search clans": "Maghanap ng clan",
    "Favorites": "Mga paborito",
    "Compare": "Paghambing",
    "Add criteria": "Magdagdag ng filter",
    "Search player": "Maghanap ng player",
    "Search clan": "Maghanap ng clan",
    "Type a player name or tag. Add criteria to narrow it down.":
      "I-type ang pangalan o tag ng player. Magdagdag ng filter para paliitin ang resulta.",
    "Find a Player (enter Name or #Tag)": "Hanapin ang Player (ilagay ang Pangalan o #Tag)",
    "Find a Clan (enter Name or #Tag)": "Hanapin ang Clan (ilagay ang Pangalan o #Tag)",
    "Min clan level (optional)": "Pinakamababang clan level (opsyonal)",
    "Min members (optional)": "Pinakamababang miyembro (opsyonal)",
    "Clans I can join with": "Mga clan na pwedeng salihan",
    "Copy tag": "Kopyahin ang tag",
    "Open in game": "Buksan sa laro",
    "View": "Tingnan",
    "Remove": "Alisin",
    "Save": "I-save",
    "Saved": "Naka-save",
    "Clear all": "Alisin lahat",
    "Know your rivals & allies": "Kilalanin ang kalaban at kakampi",
    "Base Library": "Aklatan ng Base",
    "Copy a war base in one tap.": "Kopyahin ang war base sa isang tap.",
    "DESIGNED TO DEFEND": "GINAGAWA PARA SA DEPENSA",
    "The ultimate Clash companion": "Ang kasama mo sa Clash",
    "Fresh from the archive": "Bago mula sa aklatan",
    "One item from the archive, chosen by the date. No sponsorship, no promoted placement.":
      "Isang item mula sa aklatan, pinili ayon sa petsa. Walang sponsorship, walang bayad na puwesto.",
    "Today's pick rotates through the skins, sceneries and pets catalogs. With JavaScript off, open the full archive instead.":
      "Umiikot ang pinili ngayong araw sa mga skin, scenery at alaga. Kung patay ang JavaScript, buksan ang buong aklatan.",
    "Browse seasonal cosmetics": "Tingnan ang seasonal na cosmetics",
    "Seasonal skins and sceneries sit in the archive with their season listed whenever the data has one.":
      "Nasa aklatan ang seasonal na skin at scenery, may nakalistang season kapag may datos.",
    "Seasonal skins & sceneries": "Seasonal na skin at scenery",
    "Browse the archive without an account": "Tingnan ang aklatan nang walang account",
    "Open the Encyclopedia": "Buksan ang Ensiklopedya",
    "Open the Base Library": "Buksan ang Aklatan ng Base",
    "Open the Army Library": "Buksan ang Aklatan ng Hukbo",
    "Open the Attack Planner": "Buksan ang Plano ng Atake",
    "Plan the hit before the first troop lands": "Planuhin ang atake bago bumaba ang unang tropa",
    "The planner is live: mark defences on a 12×12 grid, drop a screenshot of the base behind it, set the enemy Town Hall, and PekkaDex ranks the armies on file that suit the counts.":
      "Gumagana na ang planner: markahan ang depensa sa 12×12 na grid, ilagay ang screenshot ng base sa likod, itakda ang Town Hall ng kalaban, at iraranggo ng PekkaDex ang mga hukbo na bagay sa bilang.",
    "How long to max, and an upgrade tracker": "Gaano katagal ma-max, at tracker ng upgrade",
    "Enter your own times and costs — PekkaDex ships no hidden Town Hall tables. The calculator adds builders, boosts and queues together, and the tracker keeps an eye on what is running.":
      "Ilagay ang sarili mong oras at gastos — walang nakatagong Town Hall table ang PekkaDex. Pinagsasama ng calculator ang builder, boost at queue, at sinusubaybayan ng tracker ang tumatakbo.",
    "What's happening in the kingdom": "Ano ang nangyayari sa kaharian",
    "Clash of Clans news and PekkaDex updates.": "Balita sa Clash of Clans at update ng PekkaDex.",
    "Read announcements straight from Supercell. PekkaDex does not republish them as its own.":
      "Basahin ang anunsyo mula mismo sa Supercell. Hindi ito ipinapalabas muli ng PekkaDex bilang sarili nito.",
    "Recurring in-game events": "Mga paulit-ulit na event sa laro",
    "Supercell can move, shorten or extend any of these events, and PekkaDex cannot see your server's live schedule. Countdowns are a best-effort reminder, not an official timer.":
      "Puwedeng ilipat, paikliin o pahabain ng Supercell ang mga event na ito, at hindi nakikita ng PekkaDex ang live na schedule ng server mo. Ang countdown ay paalala lamang, hindi opisyal na timer.",
    "The countdowns need JavaScript. Every window below is defined in UTC and shown in your own timezone.":
      "Kailangan ng JavaScript ang countdown. Nasa UTC ang bawat window sa ibaba at ipinapakita sa timezone mo.",
    "Six heroes, one archive": "Anim na hero, isang aklatan",
    "Portraits, hero equipment, loadout ideas, pets and cosmetics — with anything we could not confirm clearly labelled instead of guessed.":
      "Mga portrait, kagamitan ng hero, ideya sa loadout, alaga at cosmetics — may malinaw na label ang hindi namin makumpirma, hindi hula.",
    "Heroes · Loadouts · Pets": "Mga Hero · Loadout · Alaga",
    "Every hero, their gear and their pets in one place": "Bawat hero, gamit at alaga nila sa isang lugar",
    "Master the battlefield": "Magaling sa labanan",
    "Compositions, spells and a step-by-step plan covering Town Hall 3 to 19. These are community recommendations, not official Supercell data — every detail view ends with the list of what has not been checked.":
      "Mga komposisyon, spell at hakbang-hakbang na plano mula Town Hall 3 hanggang 19. Rekomendasyon ng komunidad ito, hindi opisyal na datos ng Supercell — may listahan ng hindi pa nasuri sa dulo ng bawat detalye.",
    "Guides & Building Notes": "Mga Gabay at Tala sa Gusali",
    "Strategies are community recommendations and can fall out of date after a balance change.":
      "Rekomendasyon ng komunidad ang mga estratehiya at puwedeng maluma pagkatapos ng balance change.",
    "Compare the ranked compositions and their TH range.": "Ihambing ang mga niranggo na komposisyon at ang TH range nila.",
    "Attack analysis needs JavaScript. The Army Library lists every army composition with its Town Hall range and strategy.":
      "Kailangan ng JavaScript ang pagsusuri ng atake. Nasa Aklatan ng Hukbo ang bawat komposisyon, TH range at estratehiya.",
    "Where a verified or community-supplied CopyArmy link exists, the army entry shows it and labels it as untested. Otherwise “Copy army list” copies the composition and plan as text for clan chat. No army here invents a link.":
      "Kapag may verified o bigay-komunidad na CopyArmy link, ipinapakita ito at may label na hindi pa nasubukan. Kung wala, kinokopya ng “Copy army list” ang komposisyon at plano bilang text para sa clan chat. Walang hukbo dito na gumagawa ng link.",
    "Every layout here is one that is actually on file with a Clash of Clans Copy Base link. Where no genuine link exists yet, the library says so instead of filling the gap with a placeholder.":
      "Bawat layout dito ay may totoong Copy Base link ng Clash of Clans. Kapag wala pang tunay na link, sinasabi ito ng aklatan sa halip na maglagay ng placeholder.",
    "Only bases with a real Copy Base link are listed — TH9 to TH18, with War, Trophy, Hybrid and Farming filters. Town Halls without a link show an honest empty state.":
      "Mga base lang na may tunay na Copy Base link ang nakalista — TH9 hanggang TH18, may War, Trophy, Hybrid at Farming na filter. May tapat na empty state ang Town Hall na walang link.",
    "PekkaDex does not host these layouts and does not claim them as its own. Each Copy Base link is an in-game link: paste it in clan chat on your phone and tap it to import. Community libraries such as":
      "Hindi nagho-host ang PekkaDex ng mga layout na ito at hindi ito inaangkin. Ang bawat Copy Base link ay link sa laro: i-paste ito sa clan chat sa phone at i-tap para i-import. Ang mga community library tulad ng",
    "are separate sites and are not checked by PekkaDex.": "ay hiwalay na site at hindi sinusuri ng PekkaDex.",
    "The filters need JavaScript. Here are the linked layouts on file:": "Kailangan ng JavaScript ang filter. Narito ang mga layout na may link:",
    "The filters need JavaScript. Armies on file:": "Kailangan ng JavaScript ang filter. Mga hukbo na nasa file:",
    "More community layouts": "Iba pang layout ng komunidad",
    "Every layout lives in the Base Library": "Nasa Aklatan ng Base ang bawat layout",
    "Copy links are stored in": "Nakatago ang copy link sa",
    "Base artwork is used under the": "Ginagamit ang artwork ng base sa ilalim ng",

    /* ---------- heroes ---------- */
    "THE GRAND WARDEN'S ARCHIVE": "ANG AKLATAN NG GRAND WARDEN",
    "Every hero, their gear and the cosmetics you can collect. Nothing here is guessed: entries we could not confirm say so, and the date below is when the data was last checked.":
      "Bawat hero, gamit at cosmetics na makokolekta. Walang hula dito: sinasabi ng entry kapag hindi namin ito makumpirma, at ang petsa sa ibaba ay huling pagsuri ng datos.",
    "Last verified": "Huling sinuri",
    "Equipment": "Kagamitan",
    "Cosmetics": "Cosmetics",
    "Loadouts": "Loadout",
    "Pets": "Alaga",
    "Hero Pets": "Alaga ng Hero",
    "How pets work": "Paano gumagana ang alaga",
    "Search pets": "Maghanap ng alaga",
    "Recommended hero": "Inirerekomendang hero",
    "Any hero": "Kahit anong hero",
    "Saved only": "Naka-save lang",
    "Clear filters": "Alisin ang filter",
    "Every pet, in unlock order": "Bawat alaga, ayon sa unlock",
    "Which pet for which hero": "Aling alaga para sa aling hero",
    "Suggestions, not a tier list.": "Mga mungkahi, hindi tier list.",
    "Community advice": "Payo ng komunidad",
    "Pairing suggestions are opinions, not official game rules.": "Opinyon lang ang mungkahi sa pairing, hindi opisyal na patakaran ng laro.",
    "Recommended for:": "Inirerekomenda para sa:",
    "Save pet": "I-save ang alaga",
    "Movement": "Galaw",
    "Preferred target": "Gustong target",
    "Targets": "Mga target",
    "Hitpoints": "Hitpoints",
    "Damage": "Damage",
    "Speed": "Bilis",
    "Jump": "Talunin",
    "Special": "Espesyal",
    "Ground": "Ground",
    "Single target": "Isang target",
    "Moderate": "Katamtaman",
    "High DPS": "Mataas na DPS",
    "High jumper": "Mahusay tumalon",
    "High Jumper (jumps over walls)": "Mahusay tumalon (lumalampas sa pader)",
    "Low": "Mababa",
    "High": "Mataas",
    "Not on file": "Wala sa file",

    /* ---------- compare ---------- */
    "Put two armies or two heroes next to each other and read the difference. The blue column is the left pick, the gold column is the right pick.":
      "Ilagay ang dalawang hukbo o hero sa tabi-tabi at tingnan ang pagkakaiba. Asul ang kaliwang pinili, ginto ang kanang pinili.",
    "Type": "Uri",
    "Left": "Kaliwa",
    "Right": "Kanan",
    "Armies": "Mga Hukbo",
    "Loading the comparison data…": "Naglo-load ang datos ng paghahambing…",
    "The comparison data did not load. Open the Army Library or the Heroes Encyclopedia instead.":
      "Hindi nag-load ang datos ng paghahambing. Buksan na lang ang Aklatan ng Hukbo o Ensiklopedya ng Hero.",
    "Difficulty": "Hirap",
    "Categories": "Mga kategorya",
    "Army": "Hukbo",
    "Spells": "Spells",
    "Siege machine": "Siege machine",
    "Strategy": "Estratehiya",
    "Risks": "Panganib",
    "Role": "Papel",
    "Unlock": "Unlock",
    "Ability": "Kakayahan",
    "Bio": "Tungkol",

    /* ---------- planner ---------- */
    "HOW TO USE THE PLANNER": "PAANO GAMITIN ANG PLANNER",
    "Four steps, about one minute": "Apat na hakbang, mga isang minuto",
    "Set the enemy Town Hall.": "Itakda ang Town Hall ng kalaban.",
    "Pick a defence.": "Pumili ng depensa.",
    "Draw the base.": "Iguhit ang base.",
    "Read the plan.": "Basahin ang plano.",
    "Screenshot upload and analysis": "Pag-upload at pagsusuri ng screenshot",
    "Manual planning": "Manwal na pagpaplano",
    "Enemy Town Hall": "Town Hall ng kalaban",
    "Vision board (optional screenshot)": "Vision board (opsyonal na screenshot)",
    "Screenshot opacity": "Opasidad ng screenshot",
    "Remove screenshot": "Alisin ang screenshot",
    "Reset board": "I-reset ang board",
    "Defences": "Mga depensa",
    "Placed": "Nailagay",
    "What the counts say": "Ano ang sinasabi ng bilang",
    "Armies that fit": "Mga hukbo na bagay",
    "Copy the plan": "Kopyahin ang plano",
    "Share card": "I-share ang card",
    "Pick a defence below, then tap a square to place it. Tap a placed defence to remove it.":
      "Pumili ng depensa sa ibaba, tapos i-tap ang square para ilagay. I-tap ang nailagay na depensa para alisin.",
    "The squares stay finger-sized on a phone, so swipe the board sideways to reach the last columns.":
      "Nanatiling kasya sa daliri ang mga square sa phone, kaya i-swipe ang board sa gilid para maabot ang huling column.",
    "Load a screenshot of the base you are facing, mark the defences you can see on the grid, and read which army on file fits the layout. It is a drawing board with a rough fit score — not image recognition, and not a prediction.":
      "Mag-load ng screenshot ng base na kalaban mo, markahan ang mga depensang nakikita sa grid, at tingnan kung aling hukbo sa file ang bagay sa layout. Drawing board ito na may magaspang na fit score — hindi image recognition at hindi hula.",
    "Saved on this device only · no upload leaves your browser":
      "Naka-save lang sa device na ito · walang upload na lumalabas sa browser mo",
    "Upload a Clash of Clans base screenshot for your own reference. PekkaDex does not perform automatic image recognition in this version: it will not claim to identify a Town Hall or match a layout from a picture.":
      "Mag-upload ng screenshot ng base sa Clash of Clans para sa sariling sanggunian. Walang automatic image recognition ang PekkaDex sa bersyong ito: hindi nito sasabihing nakilala ang Town Hall o naitugma ang layout mula sa larawan.",
    "The fit score counts which of the defences you placed can hit air or ground, then ranks Army Library entries whose Town Hall range covers this base.":
      "Binibilang ng fit score kung alin sa mga nailagay mong depensa ang tumatama sa air o ground, tapos iraranggo ang mga entry sa Aklatan ng Hukbo na saklaw ng TH range ang base na ito.",
    "It does not know levels, walls, the Clan Castle or the defending heroes, and it is not machine vision: the screenshot is only drawn behind the grid.":
      "Hindi nito alam ang level, pader, Clan Castle o depensang hero, at hindi ito machine vision: iginuguhit lang ang screenshot sa likod ng grid.",
    "The score counts which defences can hit air or ground. It does not read the screenshot or know levels, walls or defending heroes.":
      "Binibilang ng score kung aling depensa ang tumatama sa air o ground. Hindi nito binabasa ang screenshot o alam ang level, pader o depensang hero.",
    "See how many defences can hit air or ground.": "Tingnan kung ilang depensa ang tumatama sa air o ground.",
    "Tap a defence, then tap the square it sits on.": "I-tap ang depensa, tapos i-tap ang square kung saan ito nakaupo.",
    "Rate each attack by Town Hall fit, then read the ranked picks.":
      "I-rate ang bawat atake ayon sa Town Hall fit, tapos basahin ang niranggo na pinili.",
    "Your board is stored in this browser's localStorage and is never uploaded.":
      "Nasa localStorage ng browser na ito ang board mo at hindi ito ina-upload.",
    "Optional: add a base screenshot in": "Opsyonal: magdagdag ng screenshot ng base sa",
    "to see it behind the grid. That picture is only drawn, it is never analysed or uploaded.":
      "para makita ito sa likod ng grid. Iginuguhit lang ang larawan, hindi ito sinusuri o ina-upload.",
    "in the toolbar. It filters the armies to the ones that fit your level range.":
      "sa toolbar. Sinasala nito ang mga hukbo sa bagay sa level range mo.",
    "It turns gold when it is ready to place. The number shows how many you can still place.":
      "Nagiging ginto ito kapag ready nang ilagay. Ipinapakita ng numero kung ilan pa ang mailalagay.",
    "shows your air and ground spread.": "ipinapakita ang air at ground spread mo.",
    "ranks army guides by that spread. Then use": "iniraranggo ang mga gabay ng hukbo ayon sa spread. Tapos gamitin ang",
    "Tap each square that holds that defence. Tap a filled square again to remove it. Blue squares are air defences, gold are ground, yellow hit both.":
      "I-tap ang bawat square na may depensang iyon. I-tap muli ang punong square para alisin. Asul ang air defence, ginto ang ground, dilaw ang tumatama sa dalawa.",
    "Place the defences you can see, then read which army on file fits the layout.":
      "Ilagay ang mga depensang nakikita mo, tapos tingnan kung aling hukbo sa file ang bagay sa layout.",
    "Matching results:": "Mga resulta ng pagtutugma:",
    "not available without verified layout data.": "hindi available kung walang verified na datos ng layout.",
    "Related attack videos:": "Kaugnay na video ng atake:",
    "open the Attack Guides and Army Library for verified compositions.":
      "buksan ang Mga Gabay sa Atake at Aklatan ng Hukbo para sa verified na komposisyon.",
    "Army information:": "Impormasyon ng hukbo:",
    "use the ranked armies below after marking defences.":
      "gamitin ang niranggo na hukbo sa ibaba pagkatapos markahan ang depensa.",
    "inspired the upload-preview-analyze workflow; PekkaDex does not copy its code or data.":
      "ang nagbigay ng ideya sa upload-preview-analyze na workflow; hindi kinokopya ng PekkaDex ang code o datos nito.",
  };

  const PLACEHOLDERS = {
    "Search…": "Maghanap…",
    "Name, ability, target…": "Pangalan, kakayahan, target…",
    "Find a Player (enter Name or #Tag)": "Hanapin ang Player (ilagay ang Pangalan o #Tag)",
    "Find a Clan (enter Name or #Tag)": "Hanapin ang Clan (ilagay ang Pangalan o #Tag)",
    "#ABC123": "#ABC123",
    "e.g. anti air, legend, FWA": "hal. anti air, legend, FWA",
    "e.g. lavaloon, farming, root rider": "hal. lavaloon, farming, root rider",
    "Name, role or Town Hall": "Pangalan, papel o Town Hall",
  };

  const SKIP = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "TEXTAREA", "NOSCRIPT"]);
  const originals = new WeakMap();

  function skipNode(node) {
    const el = node.parentElement;
    if (!el || SKIP.has(el.tagName)) return true;
    if (el.closest("[data-no-i18n], [data-i18n], .pdx-drawer, .brand, h1")) return true;
    return false;
  }

  function translateText(node, tl) {
    if (skipNode(node)) return;
    if (!originals.has(node)) originals.set(node, node.nodeValue);
    const en = originals.get(node);
    const key = en.trim();
    if (!key) return;
    const next = tl ? DICT[key] : key;
    if (!next) return;
    const lead = en.match(/^\s*/)[0];
    const trail = en.match(/\s*$/)[0];
    const value = lead + next + trail;
    if (node.nodeValue !== value) node.nodeValue = value;
  }

  let current = "en";

  function apply(lang) {
    current = lang === "tl" ? "tl" : "en";
    const tl = current === "tl";
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => translateText(node, tl));
    Array.from(document.querySelectorAll("input[placeholder]")).forEach(input => {
      const key = input.getAttribute("placeholder");
      if (!input.dataset.enPlaceholder) input.dataset.enPlaceholder = key;
      const en = input.dataset.enPlaceholder;
      input.setAttribute("placeholder", tl ? (PLACEHOLDERS[en] || en) : en);
    });
  }

  window.PDXI18n = { apply, dict: DICT };
  document.addEventListener("pdx:lang", event => apply(event.detail && event.detail.lang));

  /* Pages such as Compare and the player finder draw their text after the
     first pass. Watch for new nodes and translate them while Filipino is on.
     Only childList is watched, so our own text edits do not loop. */
  let scheduled = false;
  const observer = new MutationObserver(() => {
    if (current !== "tl" || scheduled) return;
    scheduled = true;
    window.setTimeout(() => { scheduled = false; apply("tl"); }, 120);
  });
  const watch = () => observer.observe(document.body, { childList: true, subtree: true });
  if (document.body) watch();
  else document.addEventListener("DOMContentLoaded", watch, { once: true });

  const boot = () => {
    let lang = "en";
    try { lang = localStorage.getItem("pdx.lang") === "tl" ? "tl" : "en"; } catch (_) {}
    apply(lang);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
