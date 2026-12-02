(() => {
  "use strict";
  const $ = s => document.querySelector(s);
  let data = { armies: [], heroes: [] };
  async function load() {
    try {
      const a = await fetch("./assets/data/armies.json", { cache: "no-store" }).then(r=>r.json());
      data.armies = a.armies || [];
    } catch(_){}
    try {
      const h = await fetch("./assets/data/heroes.json", { cache: "no-store" }).then(r=>r.json());
      data.heroes = h.heroes || [];
    } catch(_){}
    populate();
  }
  function populate() {
    const type = $("#cmpType").value;
    const list = type === "armies" ? data.armies : data.heroes;
    const opts = list.map(x => `<option value="${x.id}">${x.name}</option>`).join("");
    $("#cmpA").innerHTML = opts;
    $("#cmpB").innerHTML = opts;
    render();
  }
  function render() {
    const type = $("#cmpType").value;
    const list = type === "armies" ? data.armies : data.heroes;
    const a = list.find(x=>x.id===$("#cmpA").value);
    const b = list.find(x=>x.id===$("#cmpB").value);
    const card = x => x ? `<div class="pdx-panel"><h3>${x.name}</h3><pre style="white-space:pre-wrap">${JSON.stringify(x,null,2).slice(0,1200)}</pre></div>` : "";
    $("#cmpResult").innerHTML = card(a)+card(b);
  }
  document.addEventListener("DOMContentLoaded", () => {
    $("#cmpType").addEventListener("change", populate);
    $("#cmpA").addEventListener("change", render);
    $("#cmpB").addEventListener("change", render);
    load();
  });
})();