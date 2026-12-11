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

    /* ---------- encyclopedia ---------- */
    "GAME ENCYCLOPEDIA": "ENSIKLOPEDYA NG LARO",
    "This is the hub for the PekkaDex archive. Each card links to the page that already holds the data, and shows how many records are on file and how they are verified. Nothing here is invented to fill a gap.":
      "Ito ang sentro ng archive ng PekkaDex. Bawat card ay may link sa pahinang may datos, at ipinapakita kung ilang record ang nasa file at paano ito na-verify. Walang inimbento dito para punan ang kulang.",
    "Loading the encyclopedia index…": "Naglo-load ang index ng ensiklopedya…",
    "The encyclopedia index needs JavaScript": "Kailangan ng JavaScript ang index ng ensiklopedya",
    "The raw index is in": "Nasa",
    "Encyclopedia categories": "Mga kategorya ng ensiklopedya",
    "Data and verification status are tracked in": "Nakatala ang datos at kalagayan ng verification sa",
    "Original PekkaDex summaries; see": "Orihinal na buod ng PekkaDex; tingnan ang",
    "for the full dataset list.": "para sa buong listahan ng dataset.",
    "Game Reference": "Sanggunian ng Laro",
    "Clash Heroes Encyclopedia": "Ensiklopedya ng Clash Heroes",
    "PEKKADEX · GAME ENCYCLOPEDIA": "PEKKADEX · ENSIKLOPEDYA NG LARO",
    "Verification": "Verification",
    "Sort": "Ayusin",
    "Search": "Maghanap",
    "All verification levels": "Lahat ng antas ng verification",
    "Most records first": "Pinakamaraming record muna",
    "Title A–Z": "Pamagat A–Z",
    "Verified": "Verified",
    "Verified first": "Verified muna",
    "Wiki-checked": "Wiki-checked",
    "Community summary": "Buod ng komunidad",
    "Owner-supplied": "Bigay ng may-ari",
    "Art only": "Art lang",
    "Unverified": "Hindi verified",
    "Open category ↗": "Buksan ang kategorya ↗",
    "No categories match those filters": "Walang kategoryang tugma sa filter",
    "Clear the search box or choose “All verification levels” to see every category.":
      "Alisin ang laman ng search box o piliin ang “All verification levels” para makita ang lahat ng kategorya.",
    "No encyclopedia categories are on file": "Walang kategorya ng ensiklopedya sa file",
    "The encyclopedia index could not load": "Hindi nag-load ang index ng ensiklopedya",

    /* ---------- search ---------- */
    "ONE SEARCH, EVERY ARCHIVE": "ISANG HANAP, LAHAT NG AKLATAN",
    "Heroes, equipment, pets, troops, bases, armies and guides — all in one place.":
      "Mga hero, kagamitan, alaga, tropa, base, hukbo at gabay — nasa isang lugar.",
    "Loading…": "Naglo-load…",
    "Hero": "Hero",
    "Equipments": "Mga Kagamitan",
    "Pet": "Alaga",
    "Troop": "Tropa",
    "Troops": "Mga Tropa",
    "Squad": "Squad",
    "Squads": "Mga Squad",
    "Base": "Base",
    "Army": "Hukbo",
    "Guide": "Gabay",
    "Guides": "Mga Gabay",
    "Attack Guide": "Gabay sa Atake",
    "HEROES": "MGA HERO",
    "Heros": "Mga Hero",
    "HEROS": "MGA HERO",
    "Armys": "Mga Hukbo",
    "ARMYS": "MGA HUKBO",
    "EQUIPMENTS": "MGA KAGAMITAN",
    "PETS": "MGA ALAGA",
    "TROOPS": "MGA TROPA",
    "SQUADS": "MGA SQUAD",
    "BASES": "MGA BASE",
    "ARMIES": "MGA HUKBO",
    "GUIDES": "MGA GABAY",
    "ATTACK GUIDES": "MGA GABAY SA ATAKE",
    "Nothing matches that search": "Walang tugma sa paghahanap",
    "Try a shorter word or a different spelling.": "Subukan ang mas maikling salita o ibang spelling.",
    "The search index could not load. Check your connection and reload.":
      "Hindi nag-load ang search index. Suriin ang koneksyon at i-reload.",
    "PEKKADEX · SEARCH": "PEKKADEX · PAGHAHANAP",

    /* ---------- troops ---------- */
    "KNOW THE ARMY": "KILALANIN ANG HUKBO",
    "What each troop is for, and which army in the library actually uses it. PekkaDex does not list housing space, levels or damage here — those change with balance updates and are not in the verified data set.":
      "Para saan ang bawat tropa, at aling hukbo sa aklatan ang gumagamit nito. Hindi nakalista dito ang housing space, level o damage — nagbabago ang mga iyon sa balance update at wala sa verified data set.",
    "Loading the troop library…": "Naglo-load ang aklatan ng tropa…",
    "All": "Lahat",
    "Elixir": "Elixir",
    "Dark Elixir": "Dark Elixir",
    "Super Troops": "Mga Super Troop",
    "Search troops": "Maghanap ng tropa",
    "The troop library needs JavaScript": "Kailangan ng JavaScript ang aklatan ng tropa",
    "The data lives in": "Nasa",
    "The Army Library lists every composition in plain HTML.":
      "Nasa Aklatan ng Hukbo ang bawat komposisyon sa plain HTML.",
    "Roles and usage notes are PekkaDex summaries, not game values. Art is used under the":
      "Buod ng PekkaDex ang papel at gamit, hindi value ng laro. Ginagamit ang art sa ilalim ng",
    "Super Troop": "Super Troop",
    "Seen in": "Nakita sa",
    "No composition on file lists this troop yet.": "Wala pang komposisyong nakalista ang tropang ito.",
    "Community summary · not game values": "Buod ng komunidad · hindi value ng laro",
    "Composition:": "Komposisyon:",
    "Unlocks at:": "Naka-unlock sa:",
    "Housing space:": "Housing space:",
    "Ability:": "Kakayahan:",
    "Squad banner and info art from the archive. Stats and rules are compiled from a community guide.":
      "Nasa archive ang banner at info art ng squad. Ang stats at patakaran ay hinango sa gabay ng komunidad.",
    "Try a shorter word, or switch to another tab.": "Subukan ang mas maikling salita, o lumipat ng tab.",
    "The troop library could not load": "Hindi nag-load ang aklatan ng tropa",
    "The data is a static JSON file; reload the page to try again.":
      "Static JSON file ang datos; i-reload ang pahina para subukan muli.",
    "PEKKADEX · TROOP LIBRARY": "PEKKADEX · AKLATAN NG TROPA",
    "Unofficial fan-made reference. Not affiliated with, endorsed, sponsored or specifically approved by Supercell. Roles and usage notes are PekkaDex summaries, not game values. Art is used under the":
      "Hindi opisyal na fan-made na sanggunian. Hindi kaakibat, inendorso, isponsor o partikular na inaprubahan ng Supercell. Buod ng PekkaDex ang papel at gamit, hindi value ng laro. Ginagamit ang art sa ilalim ng",
    "Unofficial fan-made tool. Not affiliated with, endorsed, sponsored or specifically approved by Supercell. All times and costs come from what you type in; PekkaDex stores them in this browser only.":
      "Hindi opisyal na fan-made na tool. Hindi kaakibat, inendorso, isponsor o partikular na inaprubahan ng Supercell. Galing sa iyong tinype ang lahat ng oras at gastos; sa browser na ito lang iniimbak ng PekkaDex ang mga ito.",

    /* ---------- village tools ---------- */
    "PLAN THE GRIND": "PLANUHIN ANG PAGPAPATAGAL",
    "Two tools that work on numbers you type in yourself. PekkaDex does not ship Town Hall cost or time tables, so nothing here is guessed — and nothing leaves your browser: both tools save to this device only.":
      "Dalawang tool na gumagana sa numerong ikaw mismo ang nag-type. Walang Town Hall cost o time table ang PekkaDex, kaya walang hula dito — at walang lumalabas sa browser mo: sa device na ito lang nagsasave ang dalawang tool.",
    "How long to max": "Gaano katagal ma-max",
    "Upgrade Tracker": "Tracker ng Upgrade",
    "CALCULATOR": "CALCULATOR",
    "Your numbers only": "Sarili mong numero lang",
    "Add every upgrade that is left, then set your builders and any boosts. Builder work is shared between builders; the Laboratory and anything in":
      "Ilagay lahat ng natitirang upgrade, tapos itakda ang builder at anumang boost. Hinahati ang trabaho ng builder sa mga builder; ang Laboratory at anumang nasa",
    "run in parallel with the builders, so the finish time is the slowest of the three.":
      "ay tumatakbo kasabay ng mga builder, kaya ang finish time ang pinakamabagal sa tatlo.",
    "Builders (1–6)": "Mga Builder (1–6)",
    "Builder time saved %": "Porsyentong oras na natipid ng builder",
    "Builder cost saved %": "Porsyentong gastos na natipid ng builder",
    "Research time saved %": "Porsyentong oras ng research na natipid",
    "Research cost saved %": "Porsyentong gastos ng research na natipid",
    "Longest single builder upgrade (optional)": "Pinakamahabang upgrade ng isang builder (opsyonal)",
    "Days": "Araw",
    "Hours": "Oras",
    "Minutes": "Minuto",
    "Add upgrade row": "Magdagdag ng upgrade row",
    "Load example numbers": "I-load ang halimbawang numero",
    "Clear": "Alisin",
    "The example button fills clearly labelled sample numbers so you can see how the maths works. Replace them with your own before trusting the result.":
      "Nagdadagdag ang example button ng halimbawang numero na may malinaw na label para makita kung paano gumagana ang math. Palitan ang mga ito ng sarili mong numero bago magtiwala sa resulta.",
    "TRACKER": "TRACKER",
    "Saved on this device": "Naka-save sa device na ito",
    "Add what you have queued or running, and the planner draws one lane per builder plus a laboratory lane. Times are counted from this device's clock, so a phone whose clock is wrong will show wrong countdowns.":
      "Ilagay ang naka-queue o tumatakbo, at gumuguhit ang planner ng isang lane kada builder at isang laboratory lane. Galing sa orasan ng device na ito ang oras, kaya mali ang countdown kung mali ang orasan ng phone.",
    "Upgrade name": "Pangalan ng upgrade",
    "Queue": "Queue",
    "Builder": "Builder",
    "Laboratory": "Laboratory",
    "Status": "Kalagayan",
    "Queued": "Naka-queue",
    "Running now": "Tumatakbo ngayon",
    "Duration": "Tagal",
    "Cost (optional)": "Gastos (opsyonal)",
    "Resource": "Resource",
    "Gold": "Gold",
    "Add to tracker": "Idagdag sa tracker",
    "Builders available": "Mga builder na available",
    "Turn on notifications": "I-on ang notifications",
    "Notifications on": "Naka-on ang notifications",
    "Planner": "Planner",
    "Queued items are placed on the builder lane that frees up first. Nothing is sent to the game — this is a drawing of your own plan.":
      "Inilalagay ang naka-queue na item sa builder lane na unang mabubakante. Walang ipinapadala sa laro — guhit lang ito ng sarili mong plano.",
    "Backup": "Backup",
    "Send queue to the calculator": "Ipadala ang queue sa calculator",
    "Copy backup JSON": "Kopyahin ang backup JSON",
    "Download backup file": "I-download ang backup file",
    "Import backup file": "I-import ang backup file",
    "Restore from backup": "Ibalik mula sa backup",
    "Clear tracker": "Alisin ang tracker",
    "“Running now” starts the countdown immediately, so enter the time that is": "Agad nagsisimula ang “Running now”, kaya ilagay ang oras na",
    "rather than the full upgrade time.": "sa halip na ang buong oras ng upgrade.",
    "Paste a tracker backup": "I-paste ang tracker backup",
    "Restore": "Ibalik",
    "Notification alerts only fire while this page is open in a tab. Nothing runs in the background after you close it.":
      "Tumutunog lang ang notification alert habang bukas ang pahinang ito sa tab. Walang tumatakbo sa background pagkatapos mong isara ito.",
    "All times and costs come from what you type in; PekkaDex stores them in this browser only.":
      "Galing sa iyong tinype ang lahat ng oras at gastos; sa browser na ito lang iniimbak ng PekkaDex ang mga ito.",
    "PEKKADEX · VILLAGE TOOLS": "PEKKADEX · MGA KASANGKAPAN SA NAYON",
    "No rows yet. Add an upgrade row, or load the example numbers to see how the calculator works.":
      "Wala pang row. Magdagdag ng upgrade row, o i-load ang halimbawang numero para makita kung paano gumagana ang calculator.",
    "What if you had a different number of builders?": "Paano kung iba ang bilang ng builder mo?",
    "Builder time": "Oras ng builder",
    "Estimated finish": "Tantyang pagtatapos",
    "Add at least one upgrade time (or a longest single upgrade) and the totals will appear here.":
      "Maglagay ng kahit isang oras ng upgrade (o pinakamahabang upgrade) at lalabas dito ang total.",
    "Estimated time to finish everything": "Tantyang oras para matapos ang lahat",
    "Laboratory (parallel)": "Laboratory (sabay)",
    "Other queue (parallel)": "Iba pang queue (sabay)",
    "Total resources after the discounts you entered": "Kabuuang resource pagkatapos ng discount na inilagay mo",
    "Time per queue": "Oras kada queue",
    "Raw time": "Oras bago ang boost",
    "After boosts": "Pagkatapos ng boost",
    "Other queue": "Iba pang queue",
    "These rows are sample numbers, not real game data. Replace them with your own before trusting the result.":
      "Halimbawang numero ang mga row na ito, hindi totoong datos ng laro. Palitan ng sarili mo bago magtiwala sa resulta.",
    "Cleared. The example button fills clearly labelled sample numbers so you can see how the maths works.":
      "Naalis. Nagdadagdag ang example button ng halimbawang numero na may malinaw na label para makita kung paano gumagana ang math.",
    "Finished — ready to collect.": "Tapos — ready nang kunin.",
    "Collect": "Kunin",
    "Start now": "Simulan ngayon",
    "No free slot yet": "Wala pang libreng slot",
    "Start this upgrade now": "Simulan ang upgrade na ito ngayon",
    "Nothing tracked yet": "Wala pang naka-track",
    "Add an upgrade above. Queued items are drawn on the planner below and can be started once a slot frees up.":
      "Magdagdag ng upgrade sa itaas. Iginuguhit ang naka-queue na item sa planner sa ibaba at masisimulan kapag may lumayang slot.",
    "The planner appears as soon as you add an upgrade.": "Lalabas ang planner sa sandaling magdagdag ka ng upgrade.",
    "now": "ngayon",
    "The Laboratory is busy until the running research finishes.": "Abala ang Laboratory hanggang matapos ang tumatakbong research.",
    "Every builder is busy. Free one up or wait for a lane to finish.":
      "Abala lahat ng builder. Magbakante ng isa o hintayin matapos ang isang lane.",
    "Give the upgrade a name first.": "Bigyan muna ng pangalan ang upgrade.",
    "Add a duration of at least one minute.": "Maglagay ng tagal na kahit isang minuto.",
    "Collected and removed from the tracker.": "Nakuha at naalis sa tracker.",
    "Removed.": "Naalis.",
    "This browser has no notification support. The countdowns still work while the page is open.":
      "Walang suporta sa notification ang browser na ito. Gumagana pa rin ang countdown habang bukas ang pahina.",
    "Notifications off.": "Patay ang notifications.",
    "Notifications on. They only fire while this page is open.": "Naka-on ang notifications. Habang bukas lang ang pahinang ito tumutunog.",
    "Notifications were blocked, so nothing will pop up. The countdowns still work.":
      "Na-block ang notifications, kaya walang lalabas. Gumagana pa rin ang countdown.",
    "Notifications could not be enabled in this browser.": "Hindi ma-on ang notifications sa browser na ito.",
    "Backup JSON copied to the clipboard.": "Nakopya ang backup JSON sa clipboard.",
    "Copying failed. Select the text in Restore from backup to copy it by hand.":
      "Nabigo ang pagkopya. Piliin ang text sa Restore from backup para kopyahin nang manwal.",
    "The backup has no items array, so nothing was restored.": "Walang items array ang backup, kaya walang naibalik.",
    "That file is larger than 512 KB, so it was not read. Tracker backups are tiny JSON files.":
      "Mas malaki sa 512 KB ang file na iyon, kaya hindi ito binasa. Maliit na JSON file lang ang tracker backup.",
    "That file is not valid JSON, so nothing was restored.": "Hindi valid JSON ang file na iyon, kaya walang naibalik.",
    "That is not valid JSON, so nothing was restored.": "Hindi valid JSON iyon, kaya walang naibalik.",
    "Hide restore box": "Itago ang restore box",
    "Tap again to clear everything": "Pindutin muli para alisin lahat",
    "Press the same button again within four seconds to clear the tracker.":
      "Pindutin muli ang parehong button sa loob ng apat na segundo para alisin ang tracker.",
    "Tracker cleared. There is no undo, but you can restore a backup.":
      "Naalis ang tracker. Walang undo, pero puwede mong ibalik ang backup.",
    "The tracker is empty, so there is nothing to send.": "Walang laman ang tracker, kaya walang maipapadala.",
    "Those items are already in the calculator.": "Nasa calculator na ang mga item na iyon.",
    "PekkaDex upgrade finished": "Tapos na ang upgrade sa PekkaDex",

    /* ---------- profile ---------- */
    "Open your profile to see your Clash of Clans stats, your ranked and classic history and your account details.":
      "Buksan ang profile mo para makita ang stats sa Clash of Clans, ang ranked at classic na history at ang detalye ng account.",
    "Open with a game": "Buksan gamit ang laro",
    "Log in with email": "Mag-log in gamit ang email",
    "🎮 Open with a game": "🎮 Buksan gamit ang laro",
    "✉️ Log in with email": "✉️ Mag-log in gamit ang email",
    "OR": "O",
    "Player Tag": "Player Tag",
    "Continue with Player Tag": "Magpatuloy gamit ang Player Tag",
    "A Player Tag saves a profile on this device. Open with a game to link the tag and jump straight to your village in Clash of Clans.":
      "Nagsasave ang Player Tag ng profile sa device na ito. Mag-open gamit ang laro para i-link ang tag at dumiretso sa nayon mo sa Clash of Clans.",
    "CLASH OF CLANS ACCOUNT": "ACCOUNT SA CLASH OF CLANS",
    "Local profile": "Lokal na profile",
    "Refresh stats": "I-refresh ang stats",
    "Heroes archive →": "Archive ng mga hero →",
    "Profile sections": "Mga bahagi ng profile",
    "Overview": "Pangkalahatan",
    "Ranked": "Ranked",
    "Classic": "Classic",
    "Account": "Account",
    "Heroes": "Mga Hero",
    "Equipment owned": "Mga kagamitang pag-aari",
    "Clan": "Clan",
    "Ranked · Legend League": "Ranked · Legend League",
    "Ranked battles you logged": "Mga ranked battle na na-log mo",
    "Classic record": "Classic na record",
    "Classic battles you logged": "Mga classic battle na na-log mo",
    "Change linked Player Tag": "Palitan ang naka-link na Player Tag",
    "New Player Tag": "Bagong Player Tag",
    "Verify and save": "I-verify at i-save",
    "Danger zone": "Delikadong bahagi",
    "Sign out": "Mag-sign out",
    "Signing out removes the saved profile from this device. Tracked battles stay in your browser.":
      "Inaalis ng pag-sign out ang naka-save na profile sa device na ito. Nasa browser mo pa rin ang mga na-track na laban.",
    "Fan-made companion. Not affiliated with, endorsed or sponsored by Supercell. Battle history is tracked by you; Clash of Clans does not publish a full match log.":
      "Fan-made na kasama. Hindi kaakibat, inendorso o isponsor ng Supercell. Ikaw ang nagta-track ng history ng laban; walang buong match log ang Clash of Clans.",
    "PEKKADEX · PLAYER PROFILE": "PEKKADEX · PROFILE NG PLAYER",
    "Live · local profile": "Live · lokal na profile",
    "Live stats": "Live na stats",
    "Email account": "Email account",
    "No player tag": "Walang player tag",
    "Loading live Clash of Clans stats…": "Naglo-load ang live na stats sa Clash of Clans…",
    "Saved on this device — open with a game to verify ownership.":
      "Naka-save sa device na ito — mag-open gamit ang laro para ma-verify ang pagmamay-ari.",
    "Live stats are not loaded yet.": "Wala pang nakaload na live stats.",
    "Use": "Gamitin ang",
    "to try again, or change the tag in the Account tab.": "para subukan muli, o palitan ang tag sa Account tab.",
    "No hero data returned for this player yet.": "Walang hero data na bumalik para sa player na ito.",
    "No equipment data returned for this account.": "Walang equipment data na bumalik para sa account na ito.",
    "This account is not in a clan right now.": "Wala sa clan ang account na ito ngayon.",
    "Stats come from the official Clash of Clans API each time you open or refresh this page.":
      "Galing sa opisyal na Clash of Clans API ang stats tuwing bubuksan o ire-refresh mo ang pahinang ito.",
    "Trophies": "Trophy",
    "Best trophies": "Pinakamataas na trophy",
    "Builder trophies": "Trophy sa Builder Base",
    "War stars": "War star",
    "Attack wins": "Panalo sa atake",
    "Defence wins": "Panalo sa depensa",
    "Experience": "Experience",
    "Donated": "Naibigay",
    "Received": "Natanggap",
    "Clan capital": "Clan capital",
    "This season": "Ngayong season",
    "Previous season": "Nakaraang season",
    "Best season": "Pinakamagandang season",
    "Logged": "Naka-log",
    "Wins": "Panalo",
    "Losses": "Talo",
    "Draws": "Draw",
    "Average stars": "Karaniwang star",
    "Average destruction": "Karaniwang destruction",
    "Win streak": "Sunod-sunod na panalo",
    "Result": "Resulta",
    "Win": "Panalo",
    "Loss": "Talo",
    "Draw": "Draw",
    "Stars": "Star",
    "Destruction %": "Destruction %",
    "Opponent": "Kalaban",
    "(optional)": "(opsyonal)",
    "Add battle": "Magdagdag ng laban",
    "League": "League",
    "Current trophies": "Kasalukuyang trophy",
    "Legend rank": "Legend rank",
    "Season trophies": "Trophy ng season",
    "Unranked": "Walang rank",
    "Legend League season data appears once the account finishes a Legend League season. Classic progress is on the Classic tab.":
      "Lalabas ang datos ng Legend League season kapag natapos ng account ang isang Legend League season. Nasa Classic tab ang classic progress.",
    "Town Hall": "Town Hall",
    "Email sign-in": "Pag-sign in gamit ang email",
    "Player tag": "Player tag",
    "Account type": "Uri ng account",
    "Profile name": "Pangalan sa profile",
    "PekkaDex member since": "Miyembro ng PekkaDex mula",
    "Signed in with Clash of Clans": "Naka-sign in gamit ang Clash of Clans",
    "Signed in": "Naka-sign in",
    "Not signed in with email": "Hindi naka-sign in gamit ang email",
    "Not linked": "Hindi naka-link",
    "Verified Clash of Clans account": "Verified na account sa Clash of Clans",
    "Local profile (saved on this device)": "Lokal na profile (naka-save sa device na ito)",
    "Unknown opponent": "Hindi kilalang kalaban",
    "Delete battle": "Alisin ang laban",
    "Could not load this player.": "Hindi ma-load ang player na ito.",
    "Could not load that player.": "Hindi ma-load ang player na iyon.",
    "Enter a valid player tag, for example #2PP.": "Ilagay ang valid na player tag, halimbawa #2PP.",
    "Enter a valid player tag.": "Ilagay ang valid na player tag.",
    "Couldn't link that tag.": "Hindi mai-link ang tag na iyon.",
    "No player found with that tag.": "Walang player na may tag na iyon.",
    "The Clash of Clans service is not connected on this page.": "Walang koneksyon sa Clash of Clans service sa pahinang ito.",
    "Couldn't reach the Clash of Clans service. Try again in a moment.":
      "Hindi maabot ang Clash of Clans service. Subukan muli mamaya.",
    "The Clash of Clans API key isn't accepted right now.": "Hindi tinatanggap ang Clash of Clans API key ngayon.",
    "You're signed in — add your Player Tag below to load your stats.":
      "Naka-sign in ka — ilagay ang Player Tag sa ibaba para ma-load ang stats mo.",
    "Link a Player Tag in the Account tab to load Clash of Clans stats.":
      "I-link ang Player Tag sa Account tab para ma-load ang stats sa Clash of Clans.",

    /* ---------- memes & emotes ---------- */
    "THE COMMUNITY GALLERY": "ANG GALLERY NG KOMUNIDAD",
    "Fan art and edits already in the PekkaDex archive, plus the hero emotes that ship with the game. Captions are ours. Tap any tile for the full-size picture.":
      "Fan art at edit na nasa archive na ng PekkaDex, kasama ang hero emote na kasama sa laro. Amin ang caption. I-tap ang kahit anong tile para sa buong laki ng larawan.",
    "Loading the gallery…": "Naglo-load ang gallery…",
    "Memes": "Mga Meme",
    "Emotes": "Mga Emote",
    "Search the gallery": "Maghanap sa gallery",
    "The gallery needs JavaScript": "Kailangan ng JavaScript ang gallery",
        "Every picture lives in the repository: meme art at the project root, emotes in":
      "Nasa repository ang bawat larawan: meme art sa root ng project, emotes sa",
    "Fan art and edits collected in the PekkaDex archive; the original artists are not credited because the repository does not record them.\n      Emotes are in-game art used under the":
      "Fan art at edit na nakolekta sa archive ng PekkaDex; hindi nakalagay ang pangalan ng orihinal na artist dahil hindi naitatala ito sa repository. In-game art ang emotes at ginagamit sa ilalim ng",
    ".\n      Unofficial; not affiliated with or endorsed by Supercell.":
      ". Hindi opisyal; hindi kaakibat o inendorso ng Supercell.",
    "PEKKADEX · MEMES & EMOTES": "PEKKADEX · MEMES AT EMOTE",
    "Gallery": "Gallery",
    "Close the picture": "Isara ang larawan",
    "Try a shorter word, or clear the box to see the whole meme wall.":
      "Subukan ang mas maikling salita, o alisin ang nilagay sa box para makita ang buong meme wall.",
    "Try a shorter word, or clear the box to see the whole emote set.":
      "Subukan ang mas maikling salita, o alisin ang nilagay sa box para makita ang buong emote set.",
    "The gallery could not load": "Hindi nag-load ang gallery",
    "The picture index is a static JSON file; reload the page to try again.":
      "Static JSON file ang index ng larawan; i-reload ang pahina para subukan muli.",

    /* ---------- game reference ---------- */
    "SOURCED GAME REFERENCE": "SANGGUNIAN NA MAY PINAGMULAN",
    "Short, sourced entries for the parts of Clash of Clans that are easy to forget. Every card names its wiki source and check date. “Wiki-checked” means the name and explanation were checked against the cited page; it does not mean every live-game value is confirmed.":
      "Maikli at may pinagmulang entry para sa mga bahagi ng Clash of Clans na madaling makalimutan. Isinasaad ng bawat card ang wiki source at petsa ng pagsusuri. Ang “Wiki-checked” ay nangangahulugang sinuri ang pangalan at paliwanag laban sa binanggit na pahina; hindi ito nangangahulugang kumpirmado ang bawat value sa live na laro.",
    "Loading the sourced reference…": "Naglo-load ang sanggunian…",
    "Spells": "Mga Spell",
    "Buildings": "Mga Gusali",
    "Achievements": "Mga Achievement",
    "Mechanics": "Mga Mekanika",
    "Search this section": "Maghanap sa seksyong ito",
    "Verified": "Beripikado",
    "Wiki-checked · not independently verified": "Sinuri sa wiki · hindi nakapag-iisang beripikado",
    "The reference could not load": "Hindi nag-load ang sanggunian",
    "Data did not load.": "Hindi nag-load ang datos.",
    "Try a shorter word or clear the search box.":
      "Subukan ang mas maikling salita o alisin ang nilagay sa search box.",
    "Wiki-derived facts are credited on": "Nakatala ang mga faktang galing sa wiki sa",
    ". Original summaries by PekkaDex.\n      The Clash of Clans Wiki is a Fandom community wiki; its text is licensed":
      ". Orihinal na buod ng PekkaDex. Community wiki ng Fandom ang Clash of Clans Wiki; lisensyado ang text nito sa ilalim ng",
    "Unofficial fan-made reference. Not affiliated with, endorsed, sponsored or specifically approved by Supercell.\n      Existing PekkaDex art remains under its prior terms; no Fandom images are reused here.":
      "Hindi opisyal na fan-made na sanggunian. Hindi kaakibat, inendorso, isponsor o partikular na inaprubahan ng Supercell. Nasa dating tuntunin pa rin ang umiiral na art ng PekkaDex; walang Fandom image ang ginagamit dito.",
    "Troop Library": "Aklatan ng Tropa",
    "PEKKADEX · GAME REFERENCE": "PEKKADEX · SANGGUNIAN NG LARO",

    /* ---------- sources & licenses ---------- */
    "SOURCES & LICENSES": "MGA PINAGMULAN AT LISENSYA",
    "This page records the pages PekkaDex consulted, the license that applies to wiki text, how attribution is given, and which datasets are complete, partial or still waiting for independent verification.":
      "Nakatala sa pahinang ito ang mga pahinang tiningnan ng PekkaDex, ang lisensya para sa wiki text, kung paano ibinibigay ang attribution, at kung aling dataset ang kumpleto, bahagya, o naghihintay pa ng malayang verification.",
    "Loading the source register…": "Naglo-load ang register ng pinagmulan…",
    "The source register needs JavaScript": "Kailangan ng JavaScript ang register ng pinagmulan",
    "The raw register is in": "Nasa",
    "; coverage is in": "; ang coverage ay nasa",
    "External references": "Mga panlabas na sanggunian",
    "These links are for further reading and discovery. PekkaDex does not copy or republish their databases, and no third-party site is presented as officially affiliated with Supercell.":
      "Para sa karagdagang pagbabasa at pagtuklas ang mga link na ito. Hindi kinokopya o inilalathala muli ng PekkaDex ang database nila, at walang third-party site na inilalabas na opisyal na kaakibat ng Supercell.",
    "Game knowledge and data": "Kaalaman at datos ng laro",
    "Player and clan statistics": "Estadistika ng player at clan",
    "Official store": "Opisyal na tindahan",
    "Base layout discovery": "Paghahanap ng layout ng base",
    "Army composition and strategy discovery": "Paghahanap ng komposisyon at estratehiya ng hukbo",
    "— community-maintained mechanics, troops, buildings, heroes, pets and equipment. Not an official Supercell source; cross-check important values.":
      "— mekanika, tropa, gusali, hero, pet at equipment na pinapanatili ng komunidad. Hindi opisyal na pinagmulan ng Supercell; i-cross-check ang mahahalagang value.",
    "— official announcements, updates and balance changes.":
      "— opisyal na anunsyo, update at pagbabago sa balance.",
    "— external player, clan and ranking reference. It is not treated as a public API; respect its access rules and terms.":
      "— panlabas na sanggunian ng player, clan at ranking. Hindi ito itinuturing na public API; igalang ang rules at terms ng access nito.",
    "— official store and offers. PekkaDex does not imitate checkout or claim access to private purchases.":
      "— opisyal na tindahan at offer. Hindi ginagaya ng PekkaDex ang checkout at hindi nito sinasabing may access ito sa pribadong purchase.",
    "— the source used for the per-Town-Hall browse links in the Base Library.":
      "— ang pinagmulang ginamit para sa browse link kada Town Hall sa Aklatan ng Base.",
    "— additional community layout discovery.": "— karagdagang paghahanap ng layout ng komunidad.",
    "— community base finder.": "— base finder ng komunidad.",
    "— community base links.": "— mga link ng base ng komunidad.",
    "— community layouts.": "— mga layout ng komunidad.",
    "— an open repository that may be useful for research; check its license before reusing anything.":
      "— bukas na repository na maaaring makatulong sa research; tingnan ang lisensya bago gamitin ang kahit ano.",
    "— community army compositions and strategy references.":
      "— mga komposisyon ng hukbo at sanggunian sa estratehiya ng komunidad.",
    "— inspiration for the attack-planning workflow; not copied.":
      "— inspirasyon sa workflow ng pagpaplano ng atake; hindi kinopya.",
    "Each community site has its own terms, licenses and attribution requirements. PekkaDex links out rather than importing or scraping their content without permission.":
      "May sariling terms, lisensya at attribution requirement ang bawat community site. Naka-link lang ang PekkaDex sa labas kaysa mag-import o mag-scrape ng content nila nang walang pahintulot.",
    "PekkaDex is an unofficial fan project. Clash of Clans and its trademarks belong to Supercell.\n      The Clash of Clans Wiki is a Fandom community wiki and is not affiliated with PekkaDex.":
      "Hindi opisyal na fan project ang PekkaDex. Pag-aari ng Supercell ang Clash of Clans at ang mga trademark nito. Community wiki ng Fandom ang Clash of Clans Wiki at hindi ito kaakibat ng PekkaDex.",
    "PEKKADEX · SOURCES & LICENSES": "PEKKADEX · MGA PINAGMULAN AT LISENSYA",
    "Attribution": "Pagbibigay ng kredito",
    "Licenses": "Mga Lisensya",
    "Sources consulted": "Mga pinagmulan na tiningnan",
    "Image policy": "Patakaran sa larawan",
    "Dataset coverage": "Saklaw ng dataset",
    "Page and authorship": "Pahina at may-akda",
    "Used for": "Ginamit para sa",
    "License": "Lisensya",
    "Accessed": "Na-access",
    "Read the license ↗": "Basahin ang lisensya ↗",
    "Authors not recorded": "Walang nakatalang may-akda",
    "Datasets": "Mga dataset",
    "Complete coverage": "Kumpletong saklaw",
    "Partial coverage": "Bahagyang saklaw",
    "Independently verified": "Malayang beripikado",
    "Awaiting verification": "Naghihintay ng verification",
    "Dataset": "Dataset",
    "Coverage and gaps": "Saklaw at kulang",
    "Next step": "Susunod na hakbang",

    /* ---------- attack videos ---------- */
    "ATTACK VIDEO LIBRARY": "AKLATAN NG VIDEO NG ATAKE",
    "These videos are linked with creator attribution. PekkaDex does not host or re-upload them. Town Hall filters are provided as labels; verify the current game version before copying an army.":
      "Naka-link ang mga video na ito at may pangalan ng gumawa. Hindi naka-host o naka-upload muli sa PekkaDex ang mga ito. Label lang ang Town Hall filter; i-verify ang kasalukuyang bersyon ng laro bago kopyahin ang isang hukbo.",
    "Watch on YouTube": "Panoorin sa YouTube",
    "Video availability, titles and creator names can change. Links open the original YouTube pages.":
      "Puwedeng magbago ang availability, title at pangalan ng gumawa ng video. Binubuksan ng link ang orihinal na pahina sa YouTube.",

    /* ---------- news ---------- */
    "NEWS AND UPDATES": "BALITA AT UPDATE",
    "PekkaDex does not republish Supercell announcements as its own. Game balance changes, event dates, new troops, heroes, equipment and features come from Supercell. PekkaDex changes are listed separately below.":
      "Hindi inilalathala muli ng PekkaDex ang anunsyo ng Supercell na parang sarili nito. Galing sa Supercell ang pagbabago sa balance, petsa ng event, bagong tropa, hero, equipment at feature. Hiwalay na nakalista sa ibaba ang pagbabago ng PekkaDex.",
    "Official Clash of Clans sources": "Opisyal na pinagmulan ng Clash of Clans",
    "Clash of Clans official site": "Opisyal na site ng Clash of Clans",
    "Supercell Clash of Clans blog": "Blog ng Supercell Clash of Clans",
    "Supercell news": "Balita ng Supercell",
    "Official Clash of Clans YouTube channel": "Opisyal na YouTube channel ng Clash of Clans",
    "Dates, rewards, balance numbers and availability are controlled by Supercell and may change without notice. PekkaDex does not guess them.":
      "Kontrolado ng Supercell ang petsa, reward, numero ng balance at availability at puwedeng magbago nang walang abiso. Hindi hinuhulaan ng PekkaDex ang mga ito.",
    "PekkaDex updates": "Mga update ng PekkaDex",
    "See the homepage news list and CHANGELOG.md for PekkaDex release notes.":
      "Tingnan ang listahan ng balita sa homepage at ang CHANGELOG.md para sa release notes ng PekkaDex.",
    "Open homepage news": "Buksan ang balita sa homepage",

    /* ---------- store ---------- */
    "STORE AND SEASON": "TINDAHAN AT SEASON",
    "PekkaDex does not sell anything and does not collect account credentials. Purchases, rewards, prices and season dates are controlled by Supercell.":
      "Walang ibinebenta ang PekkaDex at hindi ito nangolekta ng account credential. Kontrolado ng Supercell ang purchase, reward, presyo at petsa ng season.",
    "Open the official Supercell Store": "Buksan ang opisyal na Supercell Store",
    "Prices, bundles and availability vary by region and change over time. PekkaDex lists no prices.":
      "Nag-iiba ang presyo, bundle at availability ayon sa rehiyon at sa panahon. Walang presyo sa listahan ng PekkaDex.",
    "Gold Pass and seasons": "Gold Pass at mga season",
    "Gold Pass rewards, season dates and countdowns are only shown when a verified date is on file. None are currently verified in this repository, so no countdown is displayed.":
      "Ipinapakita lang ang reward ng Gold Pass, petsa ng season at countdown kapag may verified na petsa sa file. Wala pang verified sa repository na ito, kaya walang countdown na nakalabas.",

    /* ---------- base intelligence ---------- */
    "BASE INTELLIGENCE": "INTELIHENSYA SA BASE",
    "PekkaDex does not currently identify a base from a screenshot. There is no verified base-image dataset in this repository, and no recognition result is displayed unless a real comparison has been performed.":
      "Wala pang nakikilalang base ang PekkaDex mula sa screenshot. Walang verified na dataset ng larawan ng base sa repository na ito, at walang recognition result na nakalabas maliban kung may tunay na paghahambing.",
    "Try a screenshot locally": "Subukan ang screenshot sa device mo",
    "The image stays in your browser. It is not uploaded unless you choose an external service yourself.":
      "Nasa browser mo lang ang larawan. Hindi ito ina-upload maliban kung ikaw mismo ang pipili ng external service.",
    "Base screenshot": "Screenshot ng base",
    "Remove screenshot": "Alisin ang screenshot",
    "No verified base-image dataset is on file, so no match can be returned yet.":
      "Walang verified na dataset ng larawan ng base sa file, kaya wala pang match na maibabalik.",
    "What you can do instead": "Ano ang puwede mong gawin sa halip",
    "Use the Attack Planner to mark defences you can see and rank armies on file.":
      "Gamitin ang Plano ng Atake para markahan ang depensang nakikita mo at i-rank ang mga hukbo sa file.",
    "Browse the Base Library for verified Copy Base links.":
      "Tingnan ang Aklatan ng Base para sa verified na Copy Base link.",
    "Open the Attack Video Library for verified strategy videos.":
      "Buksan ang Aklatan ng Video ng Atake para sa verified na video ng estratehiya.",
    "Open Attack Planner": "Buksan ang Plano ng Atake",
    "Open Base Library": "Buksan ang Aklatan ng Base",
    "Analyzing uploaded image…": "Sinusuri ang naka-upload na larawan…",
    "No authorized candidates are available.": "Walang available na awtorisadong kandidato.",
    "No authorized preview could be compared.": "Walang awtorisadong preview na maihahambing.",
    "No authorized base preview dataset is on file. Upload and preview still work, but no candidate can be returned.":
      "Walang awtorisadong dataset ng preview ng base sa file. Gumagana pa rin ang upload at preview, pero walang kandidatong maibabalik.",
    "The base preview dataset could not be loaded.": "Hindi nag-load ang dataset ng preview ng base.",
    "View base details": "Tingnan ang detalye ng base",
    "Open copy link": "Buksan ang copy link",
    "Manual confirmation required. This is a visual estimate, not an exact match.":
      "Kailangan ng manwal na kumpirmasyon. Tantya lang ito sa itsura, hindi eksaktong tugma.",
    "not recorded": "hindi naka-record",

    /* ---------- attack guides ---------- */
    "MASTER THE BATTLEFIELD": "PAGKABIHASA SA LABANAN",
    "The Queen Walk in three parts, then short guides for six armies. Troop counts, spells and step-by-step plans are read from the same Army Library data, so a composition is only written once.":
      "Tatlong bahagi ang Queen Walk, tapos maikling gabay para sa anim na hukbo. Galing sa parehong datos ng Aklatan ng Hukbo ang bilang ng tropa, spell at sunod-sunod na plano, kaya isang beses lang isinusulat ang isang komposisyon.",
    "ATTACK ACADEMY": "AKADEMYA SA ATAKE",
    "Learn the attack in six stages": "Alamin ang atake sa anim na yugto",
    "Start here": "Magsimula dito",
    "A short path from reading a base to reviewing the replay. Every stage links to a guide or library that already exists on PekkaDex.":
      "Maikling landas mula sa pagbasa ng base hanggang sa pagtingin muli ng replay. May link ang bawat yugto sa gabay o aklatan na nasa PekkaDex na.",
    "Your Town Hall": "Ang Town Hall mo",
    "The Base Library, Army Library and planner use this level. PekkaDex keeps the choice on this device, and in your account when you sign in.":
      "Ginagamit ng Aklatan ng Base, Aklatan ng Hukbo at planner ang level na ito. Iniingatan ng PekkaDex ang pinili sa device na ito, at sa account mo kapag naka-sign in ka.",
    "Show all levels": "Ipakita lahat ng level",
    "Set your level": "Itakda ang level mo",
    "Done": "Tapos",
    "No Town Hall set": "Walang naka-set na Town Hall",
    "Pick your level and the libraries open filtered.": "Piliin ang level mo at buksan nang may filter ang mga aklatan.",
    "Set Town Hall": "Itakda ang Town Hall",
    "Change": "Palitan",
    "Bases and armies open at this level.": "Nakabukas sa level na ito ang mga base at hukbo.",
    "KNOWLEDGE CENTER": "SENTRO NG KAALAMAN",
    "Find the right guide": "Hanapin ang tamang gabay",
    "Search, filter, save": "Maghanap, mag-filter, mag-save",
    "Search guides": "Maghanap ng gabay",
    "All categories": "Lahat ng kategorya",
    "Beginner Guides": "Mga Gabay para sa Baguhan",
    "Attack Strategies": "Mga Estratehiya sa Atake",
    "Hero Strategies": "Mga Estratehiya sa Hero",
    "Advanced Strategies": "Mga Advanced na Estratehiya",
    "Difficulty": "Hirap",
    "Any difficulty": "Kahit anong hirap",
    "Easy": "Madali",
    "Medium": "Katamtaman",
    "Hard": "Mahirap",
    "Saved only": "Naka-save lang",
    "Clear filters": "Alisin ang filter",
    "Loading guides…": "Naglo-load ang mga gabay…",
    "Unofficial fan-made reference. Not affiliated with, endorsed, sponsored or specifically approved by Supercell.\n      Attack advice is opinion and can fall out of date after a balance change. Art is used under the":
      "Hindi opisyal na fan-made na sanggunian. Hindi kaakibat, inendorso, isponsor o partikular na inaprubahan ng Supercell. Opinyon lang ang payo sa atake at puwede itong maluma kapag nagbago ang balance. Ginagamit ang art sa ilalim ng",
    "PEKKADEX · ATTACK GUIDES": "PEKKADEX · MGA GABAY SA ATAKE",
    "Common mistakes": "Karaniwang pagkakamali",
    "Practice tips": "Payo sa pagsasanay",
    "What matters most": "Ang pinakamahalaga",
    "Related guides:": "Kaugnay na gabay:",
    "Three-part guide": "Tatlong bahaging gabay",
    "Short guide": "Maikling gabay",
    "QUEEN WALK": "QUEEN WALK",
    "ATTACK GUIDE": "GABAY SA ATAKE",
    "☆ Save guide": "☆ I-save ang gabay",
    "★ Saved": "★ Naka-save",
    "No guide matches those filters": "Walang gabay na tugma sa mga filter na iyon",
    "Try a shorter search, a different difficulty, or clear the filters.":
      "Subukan ang mas maikling search, ibang hirap, o alisin ang filter.",
    "The guides could not load": "Hindi nag-load ang mga gabay",
    "The guide data file did not answer. Check your connection and reload, or read the Army Library in the meantime.":
      "Walang sagot ang data file ng gabay. Tingnan ang koneksyon at i-reload, o basahin muna ang Aklatan ng Hukbo.",
    "Open the Army Library": "Buksan ang Aklatan ng Hukbo",
    "The learning path could not load": "Hindi nag-load ang learning path",
    "The guide text below still works; reload to try again.":
      "Gumagana pa rin ang gabay sa ibaba; i-reload para subukan muli.",

    /* ---------- army builder ---------- */
    "CUSTOM ARMIES": "SARILING HUKBO",
    "Save your own army notes in this browser. Housing-space validation is not enabled because verified per-unit housing data is not on file.":
      "I-save ang sarili mong tala sa hukbo sa browser na ito. Wala pang housing-space validation dahil walang verified na housing data kada unit sa file.",
    "Army name": "Pangalan ng hukbo",
    "Min TH": "Min TH",
    "Max TH": "Max TH",
    "Type": "Uri",
    "Army": "Hukbo",
    "Strategy": "Estratehiya",
    "Save army": "I-save ang hukbo",
    "Export all": "I-export lahat",
    "Import": "I-import",
    "No saved armies yet. Build one above and it stays in this browser.":
      "Wala pang naka-save na hukbo. Gumawa sa itaas at mananatili ito sa browser na ito.",
    "No troop list": "Walang listahan ng tropa",
    "Copy": "Kopya",
    "Edit": "I-edit",
    "Duplicate": "Doblehin",
    "Delete": "Alisin",
    "Copied.": "Nakopya.",
    "Copy failed. Select the text and copy it by hand.":
      "Nabigo ang pagkopya. Piliin ang text at kopyahin nang manwal.",
    "Deleted.": "Naalis.",
    "Saved.": "Naka-save.",
    "Saved changes.": "Naka-save ang mga pagbabago.",
    "Check the name and Town Hall range. Min TH must be 1–19 and Max TH must be between Min TH and 19.":
      "Tingnan ang pangalan at ang range ng Town Hall. Kailangang 1–19 ang Min TH at nasa pagitan ng Min TH at 19 ang Max TH.",
    "Import failed: the file is not a valid PekkaDex army export.":
      "Nabigo ang import: hindi valid na export ng hukbo ng PekkaDex ang file.",

    /* ---------- builder base library ---------- */
    "Every layout here is one that is actually on file with a Clash of Clans Copy Base link. Where no genuine link exists yet, the library says so instead of filling the gap with a placeholder.":
      "Bawat layout dito ay may tunay na Copy Base link ng Clash of Clans sa file. Kung wala pang tunay na link, sinasabi ito ng aklatan kaysa punuan ng placeholder.",
    "More community layouts": "Iba pang layout ng komunidad",
    "Submit a base": "Magsumite ng base",
    "Loading layouts…": "Naglo-load ang mga layout…",
    "PekkaDex does not host these layouts and does not claim them as its own. Each Copy Base link is an in-game link: paste it in clan chat on your phone and tap it to import. Community libraries such as":
      "Hindi naka-host sa PekkaDex ang mga layout na ito at hindi nito inaangkin ang mga ito. In-game link ang bawat Copy Base link: i-paste ito sa clan chat sa phone mo at i-tap para i-import. Ang mga community library tulad ng",
    "are separate sites and are not checked by PekkaDex.":
      "ay hiwalay na site at hindi sinusuri ng PekkaDex.",
    "Unofficial fan-made reference. Not affiliated with, endorsed, sponsored or specifically approved by Supercell.\n      Base artwork is used under the":
      "Hindi opisyal na fan-made na sanggunian. Hindi kaakibat, inendorso, isponsor o partikular na inaprubahan ng Supercell. Ginagamit ang art ng base sa ilalim ng",
    "PEKKADEX · BASE LIBRARY": "PEKKADEX · AKLATAN NG BASE",
    "Base details": "Detalye ng base",
    "Back to Builder Base Library": "Bumalik sa Aklatan ng Builder Base",
    "Recently viewed": "Mga huling tiningnan",
    "All": "Lahat",
    "View details": "Tingnan ang detalye",
    "Copy base link": "Kopyahin ang copy link ng base",
    "Copy army list": "Kopyahin ang listahan ng hukbo",
    "Browse source": "Tingnan ang source",
    "♥ Saved": "♥ Naka-save",
    "♡ Save": "♡ I-save",
    "Link supplied with the project · not re-tested":
      "Link na kasama ng project · hindi pa nasubukan muli",
    "Nothing here yet": "Wala pang laman",
    "The library could not load": "Hindi nag-load ang aklatan",
    "Reload": "I-reload",
    "About this layout": "Tungkol sa layout na ito",
    "Layout screenshot": "Screenshot ng layout",
    "Data notes": "Tala sa datos",
    "Hero equipment": "Kagamitan ng hero",
    "Last data check": "Huling pagsuri ng datos",
    "No curated layout is on file for this filter yet, so nothing is shown rather than a placeholder. Browse real layouts for this Town Hall on the community source, or clear the filters:":
      "Wala pang na-curate na layout sa file para sa filter na ito, kaya walang nakalabas kaysa placeholder. Tingnan ang tunay na layout para sa Town Hall na ito sa community source, o alisin ang filter:",
    "No army is on file for this filter yet. Clear a filter, or check the same category at a nearby Town Hall.":
      "Wala pang hukbo sa file para sa filter na ito. Alisin ang isang filter, o tingnan ang parehong kategorya sa malapit na Town Hall.",
    "Saved to favorites.": "Naka-save sa mga paborito.",
    "Removed from favorites.": "Naalis sa mga paborito.",
    "Base link copied — paste it in clan chat and tap it to import.":
      "Nakopya ang link ng base — i-paste sa clan chat at i-tap para i-import.",
    "No copy-base link is on file for this layout.":
      "Walang copy-base link sa file para sa layout na ito.",
    "Couldn't copy automatically. Select the text and copy it by hand.":
      "Hindi makopya nang awtomatiko. Piliin ang text at kopyahin nang manwal.",

    /* ---------- clan capital ---------- */
    "CLAN CAPITAL": "CLAN CAPITAL",
    "Clan Capital layouts are sourced from the community. PekkaDex does not host layouts and does not fabricate them. Verified Supercell copy links will appear here only after they are checked in game. Until then, districts show an honest empty state.":
      "Galing sa komunidad ang mga layout ng Clan Capital. Hindi nagho-host ng layout ang PekkaDex at hindi ito gumagawa ng huwad. Lalabas dito ang verified na copy link ng Supercell kapag nasuri na sa laro. Hanggang noon, walang laman na ang district at sinasabi ito.",
    "Community layouts": "Mga layout ng komunidad",
    "Home Village Library": "Aklatan ng Home Village",
    "Capital Hall": "Capital Hall",
    "Capital Hall levels 1–10 are supported for browsing community layouts. Select a level on the community site, then verify any copy link in game before relying on it.":
      "Suportado ang Capital Hall level 1–10 para sa pagtingin ng layout ng komunidad. Pumili ng level sa community site, tapos i-verify sa laro ang copy link bago umasa dito.",
    "No verified layouts on file yet.": "Wala pang verified na layout sa file.",
    "Browse community sources for this district, then submit a verified layout with a genuine Supercell copy link.":
      "Tingnan ang community source para sa district na ito, tapos magsumite ng verified na layout na may tunay na copy link ng Supercell.",

    /* ---------- heroes: merged Equipment tab ---------- */
    "HERO GEAR": "GAMIT NG HERO",
    "Hero Equipment": "Kagamitan ng Hero",
    "Commons max at level 18 · Epics at 27": "Hanggang level 18 ang Common · level 27 ang Epic",
    "How equipment works": "Paano gumagana ang kagamitan",
    "Each hero has two equipment slots. You can equip two pieces at the same time.":
      "May dalawang slot ng kagamitan ang bawat hero. Puwedeng magsuot ng dalawang piraso nang sabay.",
    "Equipment belongs to one hero. A piece made for the Archer Queen cannot go on the Barbarian King.":
      "Para sa isang hero lang ang bawat kagamitan. Ang piraso para sa Archer Queen ay hindi mailalagay sa Barbarian King.",
    "Most pieces change or add to the hero's special ability. The hero uses the ability in battle as usual.":
      "Karamihan sa mga piraso ay nagbabago o nagdadagdag sa espesyal na kakayahan ng hero. Ginagamit pa rin ng hero ang kakayahan sa laban.",
    "Every piece has levels. Each level makes its effect stronger.":
      "May level ang bawat piraso. Bawat level ay pinapalakas ang epekto.",
    "You upgrade equipment at the Blacksmith with ore. The level cap depends on the rarity of the piece and on your Blacksmith level.":
      "Ina-upgrade ang kagamitan sa Blacksmith gamit ang ore. Ang pinakamataas na level ay depende sa rarity ng piraso at sa level ng Blacksmith mo.",
    "How to use this tab": "Paano gamitin ang tab na ito",
    "Pick a hero": "Pumili ng hero",
    "in the row below. The gear list and the planner change to that hero.":
      "sa hilera sa ibaba. Nagbabago ang listahan ng gamit at ang planner para sa hero na iyon.",
    "Read a piece": "Basahin ang piraso",
    "before you spend ore. Each card shows the effect, the level range and the ore needed to reach max level.":
      "bago gumastos ng ore. Ipinapakita ng bawat card ang epekto, ang saklaw ng level at ang ore na kailangan para umabot sa pinakamataas na level.",
    "Try two pieces": "Subukan ang dalawang piraso",
    "in the planner. Choose slot 1 and slot 2 to see both effects side by side.":
      "sa planner. Piliin ang slot 1 at slot 2 para makita ang dalawang epekto nang magkatabi.",
    "Check the suggested pairs": "Tingnan ang mga mungkahing pares",
    "lower down. Each pair says which attack it suits.":
      "sa ibaba. Sinasabi ng bawat pares kung aling atake ito bagay.",
    "Save a loadout": "I-save ang loadout",
    "with your own name, so you can find the same pair again.":
      "gamit ang sariling pangalan, para mahanap muli ang parehong pares.",
    "Words you will see": "Mga salitang makikita mo",
    "Gear rarity with a lower level cap. Commons reach level 18.":
      "Rarity ng gamit na mas mababa ang level cap. Umaabot sa level 18 ang Common.",
    "Gear rarity with a longer upgrade path. Epics reach level 27.":
      "Rarity ng gamit na mas mahaba ang upgrade. Umaabot sa level 27 ang Epic.",
    "Max level": "Pinakamataas na level",
    "The last level a piece can reach. Upgrades after that stop.":
      "Ang huling level na maaabot ng piraso. Titigil ang upgrade pagkatapos nito.",
    "Loadout": "Loadout",
    "The pair of pieces a hero carries into battle.":
      "Ang pares ng piraso na dala ng hero sa laban.",
    "Ore": "Ore",
    "Shiny Ore and Glowy Ore are the materials for equipment upgrades.":
      "Ang Shiny Ore at Glowy Ore ang materyal para sa upgrade ng kagamitan.",
    "Blacksmith": "Blacksmith",
    "The building where you upgrade equipment. Its own level limits how far a piece can go.":
      "Ang gusali kung saan ina-upgrade ang kagamitan. Ang level nito ang naglilimita kung hanggang saan aabot ang piraso.",
    "The special move a hero uses in battle. Equipment can change it.":
      "Ang espesyal na galaw ng hero sa laban. Puwedeng baguhin ito ng kagamitan.",
    "Level caps and upgrades": "Mga level cap at upgrade",
    "Level 1 to 18 · 17 upgrades": "Level 1 hanggang 18 · 17 upgrade",
    "Level 1 to 27 · 26 upgrades": "Level 1 hanggang 27 · 26 upgrade",
    "One upgrade per level. Cost and time rise with each level.":
      "Isang upgrade kada level. Tumataas ang gastos at oras sa bawat level.",
    "Ore totals in the cards are summed from the wiki level tables in":
      "Ang kabuuang ore sa mga card ay pinagsama mula sa level table ng wiki sa",
    ". They cover level 1 to max and do not include the cost of the first level.":
      ". Saklaw nito ang level 1 hanggang max at hindi kasama ang gastos ng unang level.",
    "All rarities": "Lahat ng rarity",
    "No piece matches that filter": "Walang piraso na tugma sa filter na iyon",
    "Try a shorter search, choose “All rarities”, or pick another hero.":
      "Maghanap ng mas maikling salita, piliin ang “Lahat ng rarity”, o pumili ng ibang hero.",
    "Loadout planner": "Planner ng loadout",
    "Empty slot": "Walang laman",
    "Choose a compatible piece.": "Pumili ng bagay na piraso.",
    "Choose equipment": "Pumili ng kagamitan",
    "Replace": "Palitan",
    "Remove": "Alisin",
    "Nothing picked yet": "Wala pang napili",
    "Add one or two pieces to see their effects listed together.":
      "Magdagdag ng isa o dalawang piraso para makita ang mga epekto nang magkasama.",
    "Both effects belong to the same hero. Effect wording is an archive summary, not a damage formula. Your choice is saved on this device.":
      "Iisang hero ang may-ari ng dalawang epekto. Buod lang ng archive ang salita ng epekto, hindi damage formula. Naka-save sa device na ito ang pinili mo.",
    "Cancel": "Kanselahin",
    "In the loadout": "Nasa loadout",
    "Add to loadout": "Idagdag sa loadout",
    "Levels": "Mga level",
    "Shiny Ore, all upgrades": "Shiny Ore, lahat ng upgrade",
    "Glowy Ore, all upgrades": "Glowy Ore, lahat ng upgrade",
    "Blacksmith level needed": "Kailangang level ng Blacksmith",
    "The per-level table for this piece is not in the wiki extract yet, so only its level range is shown.":
      "Wala pa sa wiki extract ang level table ng pirasong ito, kaya level range lang ang nakalabas.",
    "Source:": "Pinagmulan:",
    "A dash means the level costs no ore of that type.":
      "Ang gitling ay nangangahulugang walang ore ng ganitong uri ang level.",

    /* ---------- heroes: saved loadouts and suggested pairs ---------- */
    "MY LOADOUTS": "AKING MGA LOADOUT",
    "Build and save a two-slot loadout": "Gumawa at mag-save ng loadout na may dalawang slot",
    "Saved in this browser. It uses the same two slots as the planner above.":
      "Naka-save sa browser na ito. Gamit nito ang parehong dalawang slot ng planner sa itaas.",
    "Loadout name": "Pangalan ng loadout",
    "Save loadout": "I-save ang loadout",
    "Save changes": "I-save ang pagbabago",
    "Clear form": "I-clear ang form",
    "No saved loadouts yet": "Wala pang naka-save na loadout",
    "Build one with the two slots above. Saved loadouts stay in this browser.":
      "Gumawa gamit ang dalawang slot sa itaas. Nananatili sa browser na ito ang mga naka-save na loadout.",
    "Favorite": "Paborito",
    "★ Favorited": "★ Paborito",
    "☆ Favorite": "☆ Paborito",
    "Use this loadout": "Gamitin ang loadout na ito",
    "Duplicate": "Kopyahin",
    "Suggestion": "Mungkahi",
    "Best attack:": "Pinakabagay na atake:",
    "Best for:": "Bagay para sa:",
    "Read the attack guide": "Basahin ang gabay sa atake",
    "Community note": "Tala ng komunidad",
    "No suggested loadouts for that hero yet": "Wala pang mungkahing loadout para sa hero na iyon",
    "The loadout file has no suggestions for this hero.":
      "Walang mungkahi sa loadout file para sa hero na ito.",
    "Pick a hero to see suggested two-piece pairs. These are opinions about what a pair is good for, not a tier list, and they use only the equipment that has an entry in this archive.":
      "Pumili ng hero para makita ang mga mungkahing pares. Opinyon lang ang mga ito tungkol sa kung saan bagay ang pares, hindi tier list, at gamit lang nito ang kagamitan na may entry sa archive.",
    "Give the loadout a name.": "Bigyan ng pangalan ang loadout.",
    "Choose a hero.": "Pumili ng hero.",
    "Choose equipment for both slots.": "Pumili ng kagamitan para sa dalawang slot.",
    "Each slot needs a different piece of equipment.":
      "Kailangan ng magkaibang piraso sa bawat slot.",
    "That equipment is not compatible with the chosen hero.":
      "Hindi bagay sa napiling hero ang kagamitang iyon.",
    "That loadout no longer exists.": "Wala na ang loadout na iyon.",
    "Loadout saved.": "Naka-save ang loadout.",
    "Loadout updated.": "Na-update ang loadout.",
    "Editing a saved loadout.": "Ini-edit ang naka-save na loadout.",
    "Loadout deleted.": "Naalis ang loadout.",
    "Loadout duplicated.": "Nakopya ang loadout.",
    "That piece was in the other slot, so it was cleared there.":
      "Nasa kabilang slot ang pirasong iyon, kaya inalis doon.",
    "This tab could not load": "Hindi nag-load ang tab na ito",
    "The loadout data did not answer. Check your connection and retry.":
      "Walang sagot ang datos ng loadout. Tingnan ang koneksyon at subukan muli.",
    "The pet data did not answer. Check your connection and retry.":
      "Walang sagot ang datos ng alaga. Tingnan ang koneksyon at subukan muli.",
    "Try again": "Subukan muli",

    /* ---------- heroes: pet levels ---------- */
    "Upgrades to max": "Upgrade hanggang max",
    "Upgrades per level": "Upgrade kada level",
    "Upgrade cost": "Gastos sa upgrade",
    "Needs": "Kailangan",
    "Pet House level": "level ng Pet House",
    "Level data is community data and is not checked against the game. Only one pet can upgrade in the Pet House at a time.":
      "Datos ng komunidad ang mga level at hindi ito nasuri sa laro. Isang alaga lang ang pwedeng i-upgrade sa Pet House nang sabay.",
    "☆ Save pet": "☆ I-save ang alaga",
    "★ Saved": "★ Naka-save",
    "Time": "Oras",
    "Loading the cost table…": "Naglo-load ang cost table…",
    "The cost table did not load. Check your connection and open this again.":
      "Hindi nag-load ang cost table. Tingnan ang koneksyon at buksan muli.",
    "Level 1 unlocks the pet and costs nothing. The total is the sum of the rows above. Community data, not checked in the game.":
      "Walang gastos ang level 1 dahil ito ang unlock level ng alaga. Ang kabuuan ay pinagsama mula sa mga row sa itaas. Datos ng komunidad, hindi nasuri sa laro.",
    "One at a time": "Isa-isa lang",
    "Instant finish": "Agad na tapos",
    "Speed up": "Pabilisin",
    "Pets added per Town Hall": "Mga alagang idinagdag kada Town Hall",
    "Heroes only": "Para sa hero lang",
    "Stats, special abilities and recommended hero pairings below are compiled from a community pet guide and are marked unverified. L.A.S.S.I's original stat line is owner-supplied. Nothing here is presented as an official game value.":
      "Ang stats, espesyal na kakayahan at mungkahing hero sa ibaba ay pinagsama mula sa gabay ng komunidad at may markang hindi pa nasuri. Ang orihinal na stat line ni L.A.S.S.I ay mula sa may-ari ng site. Walang ipinapakita dito bilang opisyal na halaga ng laro.",

    /* ---------- collection, analysis, card studio, account age ---------- */
    "Collection": "Koleksyon",
    "Village Analysis": "Pagsusuri ng Nayon",
    "Card Studio": "Card Studio",
    "Account Age": "Edad ng Account",
    "Account Age Checker": "Tagasuri ng Edad ng Account",
    "Your progress": "Iyong progreso",
    "Browse the collection": "Tingnan ang koleksyon",
    "Tap a picture to preview it. Tap the button to mark an item owned or missing.":
      "Pindutin ang larawan para sa preview. Pindutin ang button para markahan kung pag-aari mo ito o wala.",
    "Hero skins": "Mga skin ng hero",
    "Sceneries": "Mga scenery",
    "Filter by hero": "Salain ayon sa hero",
    "All heroes": "Lahat ng hero",
    "Show": "Ipakita",
    "Sort": "Ayusin",
    "All items": "Lahat ng item",
    "Owned only": "Pag-aari lang",
    "Missing only": "Kulang lang",
    "Owned first": "Pag-aari muna",
    "Missing first": "Kulang muna",
    "Name A to Z": "Pangalan A hanggang Z",
    "Mark as owned": "Markahan bilang pag-aari",
    "Owned": "Pag-aari",
    "Not marked": "Hindi markado",
    "Skin or hero name": "Skin o pangalan ng hero",
    "Search": "Maghanap",
    "Load a village": "Mag-load ng nayon",
    "Player tag": "Tag ng player",
    "Analyse": "Suriin",
    "Home Village": "Pangunahing Nayon",
    "Builder Base": "Builder Base",
    "Upgrade tracker": "Tracker ng upgrade",
    "Clan statistics": "Stats ng clan",
    "Biggest gaps to max": "Pinakamalaking agwat sa max",
    "How much is at max": "Ilan ang nasa max",
    "Heroes": "Mga Hero",
    "Troops": "Mga Tropa",
    "Spells": "Mga Spell",
    "Siege machines": "Mga Siege Machine",
    "Pets": "Mga Alaga",
    "Equipment": "Kagamitan",
    "Load another clan by tag": "Mag-load ng ibang clan sa tag",
    "Load clan": "I-load ang clan",
    "Card settings": "Mga setting ng card",
    "Card type": "Uri ng card",
    "Layout": "Layout",
    "Background": "Background",
    "Load a player (tag)": "Mag-load ng player (tag)",
    "Load player stats": "I-load ang stats ng player",
    "Load a clan (tag)": "Mag-load ng clan (tag)",
    "Load clan stats": "I-load ang stats ng clan",
    "Featured skin or scenery": "Tampok na skin o scenery",
    "Card title": "Pamagat ng card",
    "Live preview": "Live na preview",
    "Download PNG": "I-download ang PNG",
    "Share": "Ibahagi",
    "Check a tag": "Suriin ang tag",
    "Player": "Player",
    "Clan": "Clan",
    "Check": "Suriin",
    "Add evidence": "Magdagdag ng ebidensya",
    "Result card": "Card ng resulta",
    "How the answer is made": "Paano ginagawa ang sagot",
    "No reliable account age": "Walang mapagkakatiwalaang edad ng account",
    /* ---------- village analysis v2 ---------- */
    "Home Village": "Pangunahing Nayon",
    "Builder Base": "Builder Base",
    "Progress": "Progreso",
    "War & CWL": "Digmaan at CWL",
    "Home Village progression": "Progreso ng Pangunahing Nayon",
    "Each card counts the levels the API reports against the max for this Town Hall.":
      "Bawat card ay nagbibilang ng level mula sa API laban sa max para sa Town Hall na ito.",
    "Buildings, defenses, walls and traps": "Mga gusali, depensa, pader at bitag",
    "The API does not send building levels, so these rows are yours.":
      "Hindi nagpapadala ang API ng level ng gusali, kaya sa iyo ang mga row na ito.",
    "Builder Base tracker": "Tracker ng Builder Base",
    "Your own levels, saved per player tag.": "Sarili mong level, naka-save sa bawat tag ng player.",
    "Overall progress": "Kabuuang progreso",
    "One formula, shown in full below.": "Isang formula, nakalathala sa ibaba.",
    "Upgrade priorities": "Mga prayoridad sa upgrade",
    "Ranked from the real level gaps. The order is a rule, not a guess.":
      "Naka-rank mula sa totoong agwat ng level. Panuntunan ang ayos, hindi hula.",
    "Search items": "Maghanap ng item",
    "All items": "Lahat ng item",
    "Maxed only": "Nasa max lang",
    "Not maxed only": "Hindi pa max lang",
    "Category order": "Ayos ng kategorya",
    "Most levels left": "Pinakamaraming level na natitira",
    "Highest level": "Pinakamataas na level",
    "Add item": "Magdagdag ng item",
    "Level": "Level",
    "Max level": "Pinakamataas na level",
    "Quantity": "Bilang",
    "Category": "Kategorya",
    "War record": "Rekord ng digmaan",
    "Only the totals the API sends. No invented history.":
      "Kabuuan lang na ipinapadala ng API. Walang gawa-gawang kasaysayan.",
    "Clan war totals": "Kabuuan ng digmaan ng clan",
    "Clan War League": "Clan War League",
    "Progress tier": "Antas ng progreso",
    "Levels": "Mga level",
    "Levels left": "Natitirang level",
    "Buildings & facilities": "Mga gusali at pasilidad",
    "Ground Troops": "Mga Troop sa Lupa",
    "Air Troops": "Mga Troop sa Hangin",
    "Siege Machines": "Mga Siege Machine",
    "Hero Equipment": "Kagamitan ng Hero",
    "Defenses": "Mga Depensa",
    "Walls": "Mga Pader",
    "Traps": "Mga Bitag",
    "Economy": "Ekonomiya",
    "Facilities": "Mga Pasilidad",
    "Delete this row": "Burahin ang row na ito",
    "Save": "I-save",
    "Refresh": "I-refresh",
    "Reset my manual rows": "I-reset ang manual kong row",
    "Recalculate from API": "Muling kalkulahin mula sa API",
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
    "Heroes, troops, spells…": "Mga hero, tropa, spell…",
    "e.g. dragon, tank, wall": "hal. dragon, tank, pader",
    "e.g. queen, lavaloon, pet house, squad": "hal. queen, lavaloon, pet house, squad",
    "e.g. queen, war, poster": "hal. queen, war, poster",
    "Name, category or effect": "Pangalan, kategorya o effect",
    "e.g. Archer Queen to level 60": "hal. Archer Queen hanggang level 60",
    "Name or clan": "Pangalan o clan",
    "Queen Walk, LavaLoon, heroes…": "Queen Walk, LavaLoon, hero…",
    "Name, effect or rarity": "Pangalan, epekto o rarity",
    "e.g. Queen Charge War": "hal. Queen Charge War",
  };

  /* Strings that carry a number or a date cannot sit in the dictionary as one
     exact key. These patterns rewrite them and keep the number as it is. */
  const PATTERNS = [
    [/^Browse (.+) layouts on clashofclans-layouts\.com$/, m => `Tingnan ang mga layout ng ${m[1] === "this filter" ? "filter na ito" : m[1]} sa clashofclans-layouts.com`],
    [/^(\d+) layouts$/, m => `${m[1]} layout`],
    [/^BH: high to low$/, () => "BH: mataas hanggang mababa"],
    [/^BH: low to high$/, () => "BH: mababa hanggang mataas"],
    [/^(army|armies) on file for Town Hall (\d+)\.$/, m => `hukbo sa file para sa Town Hall ${m[2]}.`],
    [/^(\d+) (army|armies) on file for Town Hall (\d+)\.$/, m => `${m[1]} hukbo sa file para sa Town Hall ${m[3]}.`],
    [/^No army on file covers Town Hall (\d+) yet\.$/, m => `Wala pang hukbo sa file na sumasaklaw sa Town Hall ${m[1]}.`],
    [/^Mix on file for this Town Hall: (.+)\. Community recommendations, not a tier list\.$/, m => `Halo sa file para sa Town Hall na ito: ${m[1]}. Rekomendasyon ng komunidad, hindi tier list.`],
    [/^(\d+) guides shown( · data checked (.+))?\.$/, m => `${m[1]} gabay ang nakalabas${m[3] ? ` · sinuri ang datos ${m[3]}` : ""}.`],
    [/^(\d+) of (\d+) guides match( the saved filter)?\.$/, m => `${m[1]} sa ${m[2]} gabay ang tugma${m[3] ? " sa naka-save na filter" : ""}.`],
    [/^\. (\d+) linked layouts cover (.+?); no genuine link is on file yet for (.+)\.$/, m => `. ${m[1]} naka-link na layout ang sumasaklaw sa ${m[2]}; wala pang tunay na link sa file para sa ${m[3]}.`],
    [/^(\d+) authorized preview\(s\) on file\. Matching is an estimate and requires manual confirmation\.$/, m => `${m[1]} awtorisadong preview sa file. Tantya lang ang matching at kailangan ng manwal na kumpirmasyon.`],
    [/^(\d+)% visual estimate$/, m => `${m[1]}% tantyang biswal`],
    [/^Source: (.+)$/, m => `Pinagmulan: ${m[1]}`],
    [/^Editing “(.+)”\. Change the fields and save\.$/, m => `Ini-edit ang “${m[1]}”. Palitan ang field at i-save.`],
    [/^Duplicated “(.+)”\.$/, m => `Nadoble ang “${m[1]}”.`],
    [/^Imported (\d+) of (\d+) armies\. Invalid or duplicate records were skipped\.$/, m => `Na-import ang ${m[1]} sa ${m[2]} hukbo. Nilaktawan ang invalid o doble na record.`],
    [/^(\d+) memes · (\d+) emotes in the archive$/, m => `${m[1]} meme · ${m[2]} emote sa archive`],
    [/^(\d+) of (\d+) (memes|emotes) match “(.+)”\.$/, m => `${m[1]} sa ${m[2]} ${m[3] === "memes" ? "meme" : "emote"} ang tugma sa “${m[4]}”.`],
    [/^(\d+) (memes|emotes) shown\.$/, m => `${m[1]} ${m[2] === "memes" ? "meme" : "emote"} ang nakalabas.`],
    [/^(\d+) spells · (\d+) buildings · (\d+) achievements · (\d+) mechanics · checked (.+)$/, m => `${m[1]} spell · ${m[2]} gusali · ${m[3]} achievement · ${m[4]} mekanika · sinuri ${m[5]}`],
    [/^Wiki source: (.+) ↗$/, m => `Pinagmulan sa wiki: ${m[1]} ↗`],
    [/^Checked (.+)$/, m => `Sinuri ${m[1]}`],
    [/^Tier (\d+)$/, m => `Tier ${m[1]}`],
    [/^(\d+) XP · (\d+) Gems$/, m => `${m[1]} XP · ${m[2]} Gems`],
    [/^No (spells|buildings|achievements|mechanics) match that search$/, m => `Walang ${({ spells: "spell", buildings: "gusali", achievements: "achievement", mechanics: "mekanika" })[m[1]]} na tugma sa paghahanap`],
    [/^(\d+) (spells|buildings|achievements|mechanics) shown\.$/, m => `${m[1]} ${({ spells: "spell", buildings: "gusali", achievements: "achievement", mechanics: "mekanika" })[m[2]]} ang nakalabas.`],
    [/^(\d+) of (\d+) (spells|buildings|achievements|mechanics) match\.$/, m => `${m[1]} sa ${m[2]} ${({ spells: "spell", buildings: "gusali", achievements: "achievement", mechanics: "mekanika" })[m[3]]} ang tugma.`],
    [/^Accessed (.+)\. Source links open the exact wiki page used for that dataset\.$/, m => `Na-access ${m[1]}. Binubuksan ng source link ang eksaktong wiki page na ginamit para sa dataset na iyon.`],
    [/^(\d+) datasets tracked · (\d+) source pages · updated (.+)\.$/, m => `${m[1]} dataset ang naka-track · ${m[2]} source page · na-update ${m[3]}.`],
    [/^(.+) · (\d+) records$/, m => `${m[1]} · ${m[2]} record`],
    [/^Creator: (.+) · Town Hall: all levels$/, m => `Tagalikha: ${m[1]} · Town Hall: lahat ng level`],
    [/^Creator: (.+) · Town Hall: (.+)$/, m => `Tagalikha: ${m[1]} · Town Hall: ${m[2]}`],
    [/^(\d+) categories shown\.$/, m => `${m[1]} kategorya ang nakalabas.`],
    [/^(\d+) of (\d+) categories shown\.$/, m => `${m[1]} sa ${m[2]} kategorya ang nakalabas.`],
    [/^(\d+) categories · ([\d,]+) records indexed · checked (.+)\.$/, m => `${m[1]} kategorya · ${m[2]} record ang naka-index · sinuri ${m[3]}.`],
    [/^(\d+) records$/, m => `${m[1]} record`],
    [/^(\d+) troops · (\d+) Super Troops · (\d+) squads on file · checked (.+)$/, m => `${m[1]} tropa · ${m[2]} Super Troop · ${m[3]} squad sa file · sinuri ${m[4]}`],
    [/^(.+) · checked (.+)$/, m => `${m[1]} · sinuri ${m[2]}`],
    [/^(\d+) of (\d+) entries match “(.+)”\.$/, m => `${m[1]} sa ${m[2]} entry ang tugma sa “${m[3]}”.`],
    [/^(\d+) entries indexed\. Type to search\.$/, m => `${m[1]} entry ang naka-index. Mag-type para maghanap.`],
    [/^(\d+) of (\d+) (troops?|squads?) match “(.+)”\.$/, m => `${m[1]} sa ${m[2]} ${m[3].startsWith("troop") ? "tropa" : "squad"} ang tugma sa “${m[4]}”.`],
    [/^(\d+) (troops?|squads?) shown\.$/, m => `${m[1]} ${m[2].startsWith("troop") ? "tropa" : "squad"} ang nakalabas.`],
    [/^Replaces (.+)$/, m => `Pinalitan ang ${m[1]}`],
    [/^Squad Barracks level (\d+)$/, m => `level ${m[1]} ng Squad Barracks`],
    [/^Finish around (.+) — if every upgrade stays queued back to back\.$/, m => `Matatapos sa paligid ng ${m[1]} — kung tuloy-tuloy na naka-queue ang lahat ng upgrade.`],
    [/^Builders · (\d+) at a time$/, m => `Builder · ${m[1]} nang sabay`],
    [/^Builder (\d+)$/, m => `Builder ${m[1]}`],
    [/^plan ends (.+)$/, m => `tatapos ang plano ${m[1]}`],
    [/^Finishes (.+) · (.+) left$/, m => `Matatapos ${m[1]} · ${m[2]} ang natitira`],
    [/^Queued · (.+) · starts when a Laboratory slot is free$/, m => `Naka-queue · ${m[1]} · magsisimula kapag may libreng Laboratory slot`],
    [/^Queued · (.+) · starts when a builder is free$/, m => `Naka-queue · ${m[1]} · magsisimula kapag may libreng builder`],
    [/^(\d+) items? added to the calculator\.$/, m => `${m[1]} item ang naidagdag sa calculator.`],
    [/^Restored (\d+) items? from the backup\.$/, m => `Naibalik ang ${m[1]} item mula sa backup.`],
    [/^Backup file downloaded with (\d+) items?\.$/, m => `Na-download ang backup file na may ${m[1]} item.`],
    [/^No (ranked|classic) battles logged yet\. Add one above and this record fills itself in\.$/, m => `Wala pang naka-log na ${m[1] === "ranked" ? "Ranked" : "Classic"} na laban. Magdagdag sa itaas at mapupuno ang record na ito.`],
    [/^Looking up (.+)…$/, m => `Hinahanap ang ${m[1]}…`],
    [/^Checking (.+)…$/, m => `Sinusuri ang ${m[1]}…`],
    [/^Linked (.+) \((.+)\)\.$/, m => `Naka-link ang ${m[1]} (${m[2]}).`],
    [/^Rank ([\d,]+)$/, m => `Ranggo ${m[1]}`],
    [/^([\d,]+) trophies$/, m => `${m[1]} trophy`],

    /* Equipment tab and pet levels: these lines carry a name or a number. */
    [/^Search (.+) gear$/, m => `Maghanap ng gamit ng ${m[1]}`],
    [/^(\d+) of (\d+) pieces shown\.$/, m => `${m[1]} sa ${m[2]} piraso ang nakalabas.`],
    [/^Choose two pieces for (.+)\. The panel shows both effects together; it does not add their numbers, because the game's exact stacking is not published here\.$/,
      m => `Pumili ng dalawang piraso para sa ${m[1]}. Ipinapakita ng panel ang dalawang epekto nang magkasama; hindi nito pinagsasama ang numero, dahil wala sa archive ang eksaktong stacking sa laro.`],
    [/^(.+) · (\d+) of 2 pieces$/, m => `${m[1]} · ${m[2]} sa 2 piraso`],
    [/^Choose slot (\d+) equipment$/, m => `Pumili ng kagamitan para sa slot ${m[1]}`],
    [/^(Common|Epic) · Lv 1–(\d+)( · in the other slot)?$/, m => `${m[1]} · Lv 1–${m[2]}${m[3] ? " · nasa kabilang slot" : ""}`],
    [/^Lv 1–(\d+) · (.+) · (.+)$/, m => `Lv 1–${m[1]} · ${m[2]} · ${({ "wiki-checked": "sinuri sa wiki", "community": "komunidad", "owner-supplied": "mula sa may-ari" })[m[3]] || m[3]}`],
    [/^1 to (\d+) · (\d+) upgrades$/, m => `1 hanggang ${m[1]} · ${m[2]} upgrade`],
    [/^1 to (\d+)$/, m => `1 hanggang ${m[1]}`],
    [/^up to (\d+)$/, m => `hanggang ${m[1]}`],
    [/^DPS, boosts & ore per level \((\d+) levels\)$/, m => `DPS, boost at ore kada level (${m[1]} level)`],
    [/^Suggested pairs for (.+)$/, m => `Mga mungkahing pares para sa ${m[1]}`],
    [/^Pet (\d+) · (.+) · Max level (\d+)$/, m => `Alaga ${m[1]} · ${m[2]} · Pinakamataas na level ${m[3]}`],
    [/^TH (\d+) bases$/, m => `Mga base ng TH ${m[1]}`],
    [/^TH (\d+) armies$/, m => `Mga hukbo ng TH ${m[1]}`],
    [/^Level caps: level (\d+) for (.+); level (\d+) for (.+)\.$/, m => `Mga level cap: level ${m[1]} para sa ${m[2]}; level ${m[3]} para sa ${m[4]}.`],
    [/^(.+) · community guide$/, m => `${({ "community": "komunidad", "owner-supplied": "mula sa may-ari" })[m[1]] || m[1]} · gabay ng komunidad`],
    [/^Suggestions, not a tier list\. (.+)$/, m => `Mga mungkahi, hindi tier list. ${m[1]}`],
    [/^The Pet House unlocks at (.+)\. (.+)$/, m => `Nag-a-unlock ang Pet House sa ${m[1]}. ${m[2]}`],
    [/^Dark Elixir cost and time, level 2 to (\d+)$/, m => `Dark Elixir na gastos at oras, level 2 hanggang ${m[1]}`],
    [/^Total to level (\d+)$/, m => `Kabuuan hanggang level ${m[1]}`],
  ];

  function fromPattern(key) {
    for (const [re, fn] of PATTERNS) {
      const match = key.match(re);
      if (match) return fn(match);
    }
    return "";
  }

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
    const flat = key.replace(/\s+/g, " ");
    const next = tl ? (DICT[key] || DICT[flat] || fromPattern(key)) : key;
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
