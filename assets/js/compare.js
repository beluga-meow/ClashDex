/* PekkaDex — Compare page.
   Puts two armies or two heroes side by side as readable rows, never as raw
   JSON. Missing fields show "Not on file" so an empty value is not mistaken
   for a confirmed zero. */
(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  const data = { armies: [], heroes: [] };
  const esc = v => String(v == null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const ARMY_ROWS = [
    ["Town Hall", x => `${x.minTh ?? "?"}–${x.maxTh ?? "?"}`],
    ["Type", x => x.type],
    ["Difficulty", x => x.difficulty],
    ["Categories", x => Array.isArray(x.categories) ? x.categories.join(", ") : x.categories],
    ["Army", x => x.army],
    ["Spells", x => x.spells],
    ["Siege machine", x => x.siege],
    ["Heroes", x => x.heroes],
    ["Strategy", x => Array.isArray(x.strategy) ? x.strategy : null, true],
    ["Risks", x => Array.isArray(x.risks) ? x.risks : null, true],
  ];

  const HERO_ROWS = [
    ["Role", x => x.role],
    ["Unlock", x => x.unlock],
    ["Targets", x => x.targets],
    ["Speed", x => x.speed],
    ["Ability", x => x.ability ? `${x.ability.name ? x.ability.name + " — " : ""}${x.ability.text || ""}` : null],
    ["Bio", x => x.bio],
  ];

  function cell(value, isList) {
    if (Array.isArray(value)) {
      if (!value.length) return `<p class="pdx-note">Not on file</p>`;
      return `<ul class="pdx-note" style="margin:0;padding-left:18px">${value.map(v => `<li>${esc(v)}</li>`).join("")}</ul>`;
    }
    if (value == null || value === "") return `<p class="pdx-note">Not on file</p>`;
    return `<p class="pdx-note" style="margin:0">${esc(value)}</p>`;
  }

  function table(a, b, rows) {
    const body = rows.map(([label, get, isList]) => `
      <tr>
        <th scope="row">${esc(label)}</th>
        <td>${a ? cell(get(a), isList) : ""}</td>
        <td>${b ? cell(get(b), isList) : ""}</td>
      </tr>`).join("");
    const head = `<tr><td></td><th scope="col">${a ? esc(a.name) : ""}</th><th scope="col">${b ? esc(b.name) : ""}</th></tr>`;
    return `<div class="cmp-panel"><div class="cmp-scroll"><table class="cmp-table"><thead>${head}</thead><tbody>${body}</tbody></table></div></div>`;
  }

  function populate() {
    const type = $("#cmpType").value;
    const list = type === "armies" ? data.armies : data.heroes;
    const opts = list.map(x => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("");
    $("#cmpA").innerHTML = opts;
    $("#cmpB").innerHTML = opts;
    if (list.length > 1) $("#cmpB").selectedIndex = 1;
    render();
  }

  function render() {
    const type = $("#cmpType").value;
    const list = type === "armies" ? data.armies : data.heroes;
    const rows = type === "armies" ? ARMY_ROWS : HERO_ROWS;
    const a = list.find(x => x.id === $("#cmpA").value);
    const b = list.find(x => x.id === $("#cmpB").value);
    if (!a || !b) {
      $("#cmpResult").innerHTML = `<p class="pdx-note">The comparison data did not load. Open the Army Library or the Heroes Encyclopedia instead.</p>`;
      return;
    }
    $("#cmpResult").innerHTML = table(a, b, rows);
  }

  async function load() {
    const [armies, heroes] = await Promise.all([
      fetch("./assets/data/armies.json", { cache: "no-store" }).then(r => r.json()).catch(() => ({})),
      fetch("./assets/data/heroes.json", { cache: "no-store" }).then(r => r.json()).catch(() => ({})),
    ]);
    data.armies = armies.armies || [];
    data.heroes = heroes.heroes || [];
    populate();
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("#cmpType").addEventListener("change", populate);
    $("#cmpA").addEventListener("change", render);
    $("#cmpB").addEventListener("change", render);
    load();
  });
})();
