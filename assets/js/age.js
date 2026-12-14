/* PekkaDex — Account Age Checker.

   Supercell's API does not publish a player account creation date, and the clan
   object has no founding date. This tool therefore shows only evidence it can
   prove: the first date PekkaDex saw the tag, and a date the user types in
   themselves, which is labelled as self-reported and not verified. */
(() => {
  "use strict";
  if (window.__pdxAge) return;
  window.__pdxAge = true;

  const { esc, num, normTag, validTag, readJSON, writeJSON } = window.PDXCoC;
  const $ = sel => document.querySelector(sel);

  const KEY = "pdx.age.v1";
  const state = { mode: "player", player: null, clan: null, tag: "", busy: false, picked: false };

  function records() {
    const raw = readJSON(KEY, null);
    return raw && typeof raw === "object" && raw.records && typeof raw.records === "object"
      ? raw
      : { v: 1, records: {} };
  }
  function recordFor(tag) {
    const all = records();
    return all.records[tag] || null;
  }
  function patchRecord(tag, patch) {
    const all = records();
    const current = all.records[tag] || {};
    all.records[tag] = Object.assign({}, current, patch);
    writeJSON(KEY, { v: 1, records: all.records });
    return all.records[tag];
  }

  /* ---------------------------------------------------- saved exports
     Village Analysis keeps every export it reads in this browser as a record,
     not as text. A player check starts from the newest record, so the same
     village does not have to be pasted twice. The paste box stays for an
     export this device has not seen. */
  function dateText(iso) {
    if (!iso) return "no date in this export";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "a date that could not be read";
    return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  function savedExports() {
    if (!window.PDXStore || !window.PDXImport) return [];
    const all = window.PDXStore.analysis();
    return Object.keys(all.byTag || {})
      .map(tag => {
        const rec = all.byTag[tag] && all.byTag[tag].import;
        const doc = rec ? window.PDXImport.readSaved(rec) : null;
        if (!doc) return null;
        return {
          tag: doc.tag,
          importedAt: doc.importedAt,
          hall: window.PDXImport.hallLevel(doc.rows, "home", null),
        };
      })
      .filter(Boolean)
      .sort((a, b) => String(b.importedAt).localeCompare(String(a.importedAt)));
  }

  function renderSaved() {
    const wrap = $("#ageSavedWrap");
    const box = $("#ageSaved");
    if (!wrap || !box) return [];
    const list = savedExports();
    wrap.hidden = !list.length;
    const pasteLabel = $("#agePasteLabel");
    if (pasteLabel) pasteLabel.textContent = list.length ? "Or paste a new export" : "Your village data export";
    box.innerHTML = list.length
      ? `<ul class="saved-list">${list.map((rec, i) => `
        <li class="saved-row">
          <span class="saved-row__text">
            <b>${esc(rec.tag)}</b>
            <small>${i === 0 ? "Newest · " : ""}saved ${esc(dateText(rec.importedAt))}${rec.hall ? " · Town Hall " + esc(rec.hall) : ""}</small>
          </span>
          <span class="hub-row">
            <button class="pdx-btn pdx-btn--sm" type="button" data-age-saved="${esc(rec.tag)}">Check this export</button>
          </span>
        </li>`).join("")}</ul>`
      : "";
    return list;
  }

  /* "2 years 3 months" from an ISO date, or "2 years 3 months 4 days" from a
     full timestamp. A month alone has no day, so it never prints one: a made-up
     day count would look more exact than the evidence is. */
  function elapsed(fromText) {
    if (!fromText) return "";
    const monthOnly = fromText.length === 7;
    const from = new Date(monthOnly ? fromText + "-01T00:00:00Z" : fromText);
    if (Number.isNaN(from.getTime())) return "";
    const now = new Date();
    if (from.getTime() > now.getTime()) return "";
    let years = now.getUTCFullYear() - from.getUTCFullYear();
    let months = now.getUTCMonth() - from.getUTCMonth();
    let days = now.getUTCDate() - from.getUTCDate();
    if (days < 0) {
      months -= 1;
      days += new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 0)).getUTCDate();
    }
    if (months < 0) { years -= 1; months += 12; }
    const parts = [];
    if (years) parts.push(years + (years === 1 ? " year" : " years"));
    if (months) parts.push(months + (months === 1 ? " month" : " months"));
    if (!monthOnly && days) parts.push(days + (days === 1 ? " day" : " days"));
    if (!parts.length) return "less than a month";
    return parts.join(" ");
  }

  function dateLabel(value) {
    if (!value) return "";
    const date = new Date(value.length === 7 ? value + "-01T00:00:00Z" : value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(undefined, { year: "numeric", month: "long", day: value.length === 7 ? undefined : "numeric", timeZone: "UTC" });
  }

  function badge(kind, text) {
    const cls = kind === "api" ? "hub-badge--api" : kind === "manual" ? "hub-badge--manual" : "hub-badge--warn";
    return `<span class="hub-badge ${cls}">${esc(text)}</span>`;
  }

  function status(text, kind) {
    const node = $("#ageStatus");
    node.textContent = text || "";
    node.className = "hub-status" + (kind ? " is-" + kind : "");
  }

  function kpi(value, label, gold) {
    return `<div class="hub-kpi${gold ? " hub-kpi--gold" : ""}"><b>${esc(value)}</b><span>${esc(label)}</span></div>`;
  }

  /* ------------------------------------------------------------ rendering
     The page starts with one clear choice: player or clan. The tag form only
     appears after that, so the two lookups never share a half-filled state. */
  function showPick() {
    state.picked = false;
    $("#agePick").hidden = false;
    $("#ageFormWrap").hidden = true;
    $("#ageResult").hidden = true;
    $("#ageTitle").textContent = "What do you want to check?";
    const chosen = document.querySelector(`[data-age-mode="${state.mode}"]`);
    if (chosen) chosen.focus();
  }

  function setMode(mode) {
    state.mode = mode === "clan" ? "clan" : "player";
    state.picked = true;
    document.querySelectorAll("[data-age-mode]").forEach(btn => {
      btn.setAttribute("aria-pressed", btn.dataset.ageMode === state.mode ? "true" : "false");
    });
    const isPlayer = state.mode === "player";
    $("#agePick").hidden = true;
    $("#ageFormWrap").hidden = false;
    $("#ageTitle").textContent = isPlayer ? "Check a player account" : "Check a clan";
    $("#ageModeBadge").textContent = isPlayer ? "Player account" : "Clan";
    /* A player check starts from the Data Export text. A clan has no export,
       so that mode keeps the tag field. */
    $("#ageExportWrap").hidden = !isPlayer;
    $("#ageTagWrap").hidden = isPlayer;
    $("#ageGo").textContent = isPlayer ? "Check my account" : "Check clan";
    $("#ageExport").value = "";
    $("#ageTag").value = "";
    $("#ageResult").hidden = true;
    $("#ageEmpty").hidden = false;
    $("#ageEmpty").innerHTML = emptyCopy();
    if (!isPlayer) {
      $("#ageTag").focus();
      return;
    }
    /* A saved export means no paste is needed: the newest one is checked at
       once. The box below still takes a new export. */
    const saved = renderSaved();
    if (saved.length) checkSaved(saved[0].tag);
    else $("#ageExport").focus();
  }

  function emptyCopy() {
    if (state.mode === "player") {
      const saved = savedExports().length > 0;
      return `<div class="hub-empty">
        <b>Check a player account</b>
        <p>${saved
          ? "PekkaDex starts from the export already saved on this device. Paste a new export in the box above to check another village."
          : "Paste your data export. PekkaDex reads your player tag from the text, then shows the village and the age evidence it can prove."}
        Supercell does not publish a creation date, so this tool never prints a made-up one.</p>
      </div>`;
    }
    return `<div class="hub-empty">
      <b>Check a clan</b>
      <p>Enter a clan tag. PekkaDex shows the clan and the age evidence it can prove.
      Supercell does not publish a founding date, so this tool never prints a made-up one.</p>
    </div>`;
  }

  function paint() {
    const isPlayer = state.mode === "player";
    const data = isPlayer ? state.player : state.clan;
    const tag = (data && data.tag) || state.tag;
    if (!data) return;

    $("#ageEmpty").hidden = true;
    $("#ageResult").hidden = false;

    const fromExport = !!(isPlayer && data.fromExport);
    const missing = "Not in your export";
    const name = data.name || (isPlayer ? (fromExport ? "Your village" : "Chief") : "Clan");
    const rec = recordFor(tag) || {};
    const first = rec.first || "";
    const manual = isPlayer ? rec.manual : rec.founded;

    const facts = isPlayer
      ? [
        ["Player", fromExport ? missing : name],
        ["Tag", tag],
        ["Town Hall", num(data.townHallLevel)],
        ["Experience", fromExport ? missing : "Level " + num(data.expLevel)],
        ["Trophies", fromExport ? missing : num(data.trophies)],
        ["War stars", fromExport ? missing : num(data.warStars)],
        ["Clan", fromExport ? missing : (data.clan && data.clan.name ? data.clan.name + " · " + (data.clan.tag || "") : "Not in a clan")],
      ]
      : [
        ["Clan", name],
        ["Tag", tag],
        ["Level", num(data.clanLevel)],
        ["Members", num(data.members)],
        ["War wins", num(data.warWins)],
        ["War league", (data.warLeague && data.warLeague.name) || "Not in API response"],
        ["Location", (data.location && data.location.name) || "Not in API response"],
      ];

    $("#ageHead").innerHTML = `
      <div style="flex:1 1 240px;min-width:0">
        <h2 style="margin:0">${esc(name)}</h2>
        <p class="hub-meta">${esc(tag)} · ${isPlayer ? "Town Hall " + esc(num(data.townHallLevel)) : "Level " + esc(num(data.clanLevel))}</p>
        <div class="hub-row" style="margin-top:6px">${fromExport ? '<span class="hub-badge">From your export</span>' : badge("api", "Official API")}<span class="hub-badge">Read ${esc(new Date().toLocaleDateString())}</span></div>
      </div>`;

    $("#ageFacts").innerHTML = `<dl class="hub-facts">${facts.map(([k, v]) =>
      `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;

    const firstAge = first ? elapsed(first) : "";
    const manualAge = manual ? elapsed(manual) : "";

    /* The honest answer. */
    let headline = "No reliable account age";
    let detail = "Supercell does not publish the date the account was made. Nothing on this page guesses it.";
    let confidence = "No evidence";
    if (manualAge) {
      headline = manualAge;
      detail = `From the ${isPlayer ? "start month" : "founding month"} you entered (${dateLabel(manual)}). This is your own date, not a value from Supercell.`;
      confidence = "Self-reported";
    } else if (firstAge) {
      headline = firstAge === "less than a month" ? "Tracked for less than a month" : "Tracked for " + firstAge;
      detail = `PekkaDex first saw ${tag} on ${dateLabel(first)}. This is how long this site has tracked the tag, not how old the account is. The account can be years older. Type your real start month in Add evidence to show your own date.`;
      confidence = "First seen here";
    }
    if (manualAge && firstAge) {
      const seen = firstAge === "less than a month" ? "under a month" : firstAge;
      detail += ` For the record, PekkaDex has seen this tag for ${seen}, so the account is at least that old whatever start date you enter.`;
    }
    $("#ageAnswer").innerHTML = `
      <b>${esc(headline)}</b>
      <span>${esc(detail)}</span>
      <div class="hub-row" style="margin-top:8px">${badge(manualAge ? "manual" : firstAge ? "api" : "warn", confidence)}</div>`;

    $("#ageEvidence").innerHTML = `
      <h3 style="margin-top:0">Add evidence</h3>
      <p class="hub-note">Only two kinds of evidence exist here: the date PekkaDex first saw the tag, and a date you type in. Both are shown for what they are.</p>
      <form class="hub-form hub-form--stack" id="ageManualForm">
        <label class="pdx-field">
          <span>${isPlayer ? "Account start month (you remember it)" : "Clan founding month (you know it)"}</span>
          <input class="pdx-input" type="month" id="ageManual" value="${esc(manual || "")}" max="2026-12">
        </label>
        <div class="hub-row">
          <button class="pdx-btn" type="submit">Save my date</button>
          <button class="pdx-btn pdx-btn--ghost" type="button" id="ageClear">Clear my date</button>
        </div>
      </form>
      <dl class="hub-facts" style="margin-top:8px">
        <div><dt>First seen</dt><dd>${first ? dateLabel(first) + (firstAge ? " · " + firstAge + " ago" : "") : "Not recorded"}</dd></div>
        <div><dt>API creation date</dt><dd>Not published by Supercell</dd></div>
        <div><dt>Method</dt><dd>The number counts from the date above. It is not estimated from Town Hall, experience or trophies, so it is exact for the evidence used.</dd></div>
      </dl>`;

    const monthInput = $("#ageManual");
    if (monthInput) {
      monthInput.min = "2012-08";
      monthInput.max = new Date().toISOString().slice(0, 7);
    }

    $("#ageManualForm").addEventListener("submit", event => {
      event.preventDefault();
      const value = $("#ageManual").value;
      if (!value) { status("Choose a month first.", "error"); return; }
      const [year, month] = value.split("-").map(Number);
      const now = new Date();
      if (!year || !month || year < 2012 || (year === 2012 && month < 8)) {
        status("Clash of Clans launched in August 2012, so an earlier month cannot be right.", "error");
        return;
      }
      if (year > now.getUTCFullYear() || (year === now.getUTCFullYear() && month > now.getUTCMonth() + 1)) {
        status("That month is in the future. Check the date.", "error");
        return;
      }
      const patch = isPlayer ? { manual: value } : { founded: value };
      patchRecord(tag, patch);
      status("Your date is saved. It is marked as self-reported, not verified.", "ok");
      paint();
    });
    $("#ageClear").addEventListener("click", () => {
      const patch = isPlayer ? { manual: "" } : { founded: "" };
      patchRecord(tag, patch);
      status("Your date was removed.", "ok");
      paint();
    });

    $("#ageDownload").disabled = false;
    $("#ageShare").disabled = false;
    state.answer = { headline, detail, confidence };
  }

  function spec() {
    const isPlayer = state.mode === "player";
    const data = isPlayer ? state.player : state.clan;
    const rec = recordFor(state.tag) || {};
    const manual = isPlayer ? rec.manual : rec.founded;
    const first = rec.first || "";
    const answer = state.answer || { headline: "No reliable account age", detail: "", confidence: "No evidence" };
    const seen = first ? elapsed(first) : "";
    const ageText = manual
      ? elapsed(manual)
      : seen
        ? (seen === "less than a month" ? "Under a month" : seen)
        : "Not published";
    return {
      type: "age",
      layout: "poster",
      background: "night",
      kicker: isPlayer ? "Account age check" : "Clan age check",
      title: (data && data.name) || "PekkaDex",
      subtitle: isPlayer ? "Town Hall " + num(data.townHallLevel, "?") : "Level " + num(data.clanLevel, "?"),
      tag: state.tag,
      art: isPlayer ? (window.PDXCardStudio.TH_ART ? window.PDXCardStudio.TH_ART[Number(data.townHallLevel)] || "" : "") : "",
      artFit: "contain",
      stats: [
        { label: "Time tracked", value: ageText },
        { label: "Confidence", value: answer.confidence },
      ],
      note: isPlayer
        ? `Supercell does not publish an account creation date. "Time tracked" starts when PekkaDex first saw this tag${first ? " (" + dateLabel(first) + ")" : ""}, not when the account was made. The account can be much older.`
        : `Supercell does not publish a clan founding date. "Time tracked" starts when PekkaDex first saw this tag${first ? " (" + dateLabel(first) + ")" : ""}, not when the clan was made.`,
      badge: answer.confidence,
    };
  }

  /* ----------------------------------------------------------- export
     A player check starts from the Data Export text, the same text that the
     Village Analysis page takes. The reader is the one shared module, so both
     pages accept and refuse the same text. The tag comes out of the JSON, so
     nobody types a tag. */
  function readExport(text) {
    if (!text) return { error: "Paste your data export first." };
    const importer = window.PDXImport;
    if (!importer) return { error: "The export reader did not load. Reload the page and try again." };
    const result = importer.parseExport(text);
    if (!result || !result.ok) return { error: (result && result.error) || "This text is not a village export." };
    const doc = result.doc;
    /* The home Town Hall gives its level even when the API does not answer. */
    const hall = importer.hallLevel(doc.rows, "home", null);
    return { tag: doc.tag, hall };
  }

  /* The first date PekkaDex saw a tag is the one piece of real evidence here.
     Returns true when the date was recorded just now. */
  function noteFirstSeen(tag) {
    const rec = recordFor(tag);
    if (rec && rec.first) return false;
    patchRecord(tag, { first: new Date().toISOString() });
    return true;
  }

  /* One check, two ways in: a saved export on this device, or text just pasted.
     Both give the same facts, so the rest of the check is shared. */
  async function runCheck(facts, source) {
    if (state.busy) return;
    state.tag = facts.tag;
    state.clan = null;
    /* The export already proves the village exists, so its facts show first.
       The API call adds the name, experience and clan when it answers. */
    state.player = { tag: facts.tag, townHallLevel: facts.hall, fromExport: true };
    const fresh = noteFirstSeen(facts.tag);
    paint();
    state.busy = true;
    $("#ageGo").disabled = true;
    const start = source === "saved"
      ? "Using the export saved on this device for " + facts.tag + "."
      : "Read " + facts.tag + " from your export.";
    status(start + (fresh ? " This is the first time PekkaDex has seen this tag, so that date is now recorded as evidence." : " Asking the official API for the live village…"), "ok");
    try {
      const player = await window.PDXCoC.player(facts.tag);
      if (state.tag !== facts.tag) return;
      state.player = player;
      paint();
      status(fresh ? "Loaded. This is the first time PekkaDex has seen this tag, so that date is now recorded as evidence." : "Loaded from the official API.", "ok");
    } catch (error) {
      status((source === "saved" ? "The export saved on this device is shown below." : "Your export is shown below.") + " The live lookup did not answer: " + error.message, "error");
    } finally {
      state.busy = false;
      $("#ageGo").disabled = false;
    }
  }

  function checkExport() {
    const box = $("#ageExport");
    if (state.busy) return;
    const result = readExport(box.value.trim());
    if (result.error) {
      status(result.error, "error");
      box.focus();
      return;
    }
    runCheck(result, "paste");
  }

  function checkSaved(tag) {
    const rec = savedExports().find(item => item.tag === tag);
    if (!rec) {
      status("That saved export is no longer on this device. Paste a new export in the box above.", "error");
      renderSaved();
      return;
    }
    runCheck(rec, "saved");
  }

  /* -------------------------------------------------------------- lookup */
  async function lookup(rawTag) {
    const tag = normTag(rawTag);
    if (!validTag(tag)) {
      status("Enter a tag like #2PP. Tags use letters 0289PYLQGRJCUV and numbers only.", "error");
      $("#ageTag").focus();
      return;
    }
    if (state.busy) return;
    state.busy = true;
    state.tag = tag;
    $("#ageGo").disabled = true;
    status("Checking " + tag + " on the official API…");
    try {
      if (state.mode === "player") {
        state.player = await window.PDXCoC.player(tag);
        state.clan = null;
      } else {
        state.clan = await window.PDXCoC.clan(tag);
        state.player = null;
      }
      const rec = recordFor(tag);
      if (!rec || !rec.first) {
        patchRecord(tag, { first: new Date().toISOString() });
        status("Loaded. This is the first time PekkaDex has seen this tag, so that date is now recorded as evidence.", "ok");
      } else {
        status("Loaded from the official API.", "ok");
      }
      paint();
    } catch (error) {
      $("#ageResult").hidden = true;
      $("#ageEmpty").hidden = false;
      $("#ageEmpty").innerHTML = `<div class="hub-empty"><b>Could not load that tag</b><p>${esc(error.message)}</p></div>`;
      status(error.message, "error");
    } finally {
      state.busy = false;
      $("#ageGo").disabled = false;
    }
  }

  function bind() {
    document.querySelectorAll("[data-age-mode]").forEach(btn => {
      btn.addEventListener("click", () => setMode(btn.dataset.ageMode));
    });
    $("#ageModeChange").addEventListener("click", showPick);
    const savedBox = $("#ageSaved");
    if (savedBox) {
      savedBox.addEventListener("click", event => {
        const btn = event.target.closest("[data-age-saved]");
        if (!btn || state.busy) return;
        checkSaved(btn.dataset.ageSaved);
      });
    }
    $("#ageForm").addEventListener("submit", event => {
      event.preventDefault();
      if (state.mode === "player") checkExport();
      else lookup($("#ageTag").value);
    });
    $("#ageDownload").addEventListener("click", async () => {
      try {
        await window.PDXCardStudio.download($("#ageCanvas"), spec());
        status("Result card saved as a PNG.", "ok");
      } catch (error) { status(error.message || "The PNG could not be saved.", "error"); }
    });
    $("#ageShare").addEventListener("click", async () => {
      try {
        const result = await window.PDXCardStudio.share($("#ageCanvas"), spec());
        status(result === "shared" ? "Result card shared." : "Sharing is not available here, so the PNG was downloaded.", "ok");
      } catch (error) {
        if (error && error.name === "AbortError") return;
        status(error.message || "The card could not be shared.", "error");
      }
    });
  }

  async function paintCanvas() {
    if (!state.answer) return;
    await window.PDXCardStudio.renderSpec($("#ageCanvas"), spec());
  }

  const originalPaint = paint;
  paint = function () { originalPaint(); paintCanvas(); };

  function start() {
    bind();
    $("#ageDownload").disabled = true;
    $("#ageShare").disabled = true;
    showPick();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
