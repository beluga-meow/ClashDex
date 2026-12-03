/* PekkaDex — Sources & Licenses page.
   Reads sources.json and coverage.json. No source text is fetched at runtime. */
(() => {
  "use strict";
  if (window.__pdxSources) return;
  window.__pdxSources = true;

  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = value => String(value == null ? "" : value)
    .replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const dateLabel = value => {
    const date = new Date(String(value || "") + "T00:00:00Z");
    if (Number.isNaN(date.getTime())) return "not recorded";
    return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  };
  const statusLabel = status => ({ complete: "Complete coverage", partial: "Partial coverage", "awaiting-verification": "Awaiting verification" }[status] || status);
  const statusClass = status => status === "complete" ? "src-status--complete" : status === "partial" ? "src-status--partial" : "src-status--awaiting";

  function licenseCard(license) {
    return `<article class="src-license">
      <b>${esc(license.shortName || license.name)}</b>
      <small>${esc(license.name)}</small>
      <ul>${(license.requirements || []).map(item => `<li>${esc(item)}</li>`).join("")}</ul>
      <p style="margin-top:8px"><a href="${esc(license.url)}" target="_blank" rel="noopener noreferrer">Read the license ↗</a></p>
    </article>`;
  }

  function sourceRow(source, licenses) {
    const license = licenses.find(item => item.id === source.license);
    return `<tr>
      <td><a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer">${esc(source.title)} ↗</a>
        <small>${esc(source.authors || "Authors not recorded")}</small></td>
      <td>${esc(source.usedFor)}</td>
      <td>${esc(license ? license.shortName : source.license)}</td>
      <td>${esc(dateLabel(source.accessed))}</td>
    </tr>`;
  }

  function coverageRow(dataset) {
    return `<tr>
      <td><b>${esc(dataset.name)}</b><small>${esc(dataset.file)} · ${esc(dataset.count)} records</small></td>
      <td><span class="src-status ${statusClass(dataset.status)}">${esc(statusLabel(dataset.status))}</span></td>
      <td>${esc(dataset.coverage)}<small>${esc(dataset.missing)}</small></td>
      <td>${esc(dataset.nextStep)}</td>
    </tr>`;
  }

  function render(sources, coverage) {
    const app = $("#sourcesApp");
    if (!app) return;
    const licenses = sources.licenses || [];
    const sourceList = sources.sources || [];
    const datasets = coverage.datasets || [];
    const summary = coverage.summary || {};
    const summaryRows = [
      ["Datasets", summary.datasets],
      ["Complete coverage", summary.completeCoverage],
      ["Partial coverage", summary.partialCoverage],
      ["Independently verified", summary.independentlyVerified],
      ["Awaiting verification", summary.awaitingVerification],
    ].filter(row => row[1] !== undefined);

    app.innerHTML = `
      <section class="src-block">
        <h2>Attribution</h2>
        <p>${esc(sources.attribution)}</p>
        <p class="src-note">${esc(sources.attributionExample || "")}</p>
        <p>Accessed ${esc(dateLabel(sources.lastChecked))}. Source links open the exact wiki page used for that dataset.</p>
      </section>

      <section class="src-block">
        <h2>Licenses</h2>
        <div class="src-license-grid">${licenses.map(licenseCard).join("")}</div>
      </section>

      <section class="src-block">
        <h2>Sources consulted</h2>
        <div class="src-table-wrap">
          <table class="src-table">
            <thead><tr><th>Page and authorship</th><th>Used for</th><th>License</th><th>Accessed</th></tr></thead>
            <tbody>${sourceList.map(source => sourceRow(source, licenses)).join("")}</tbody>
          </table>
        </div>
      </section>

      <section class="src-block">
        <h2>Image policy</h2>
        <p>${esc(sources.images.policy)}</p>
        <p class="src-note">${esc(sources.images.note)}</p>
        <p>${esc(sources.images.existingArt)}</p>
      </section>

      <section class="src-block">
        <h2>Dataset coverage</h2>
        <p>${esc(coverage.summaryNote || "Coverage is reported per dataset. Complete means the planned fields are present; partial means the dataset is intentionally smaller than the full game; awaiting verification means the facts have not been independently confirmed against the live game.")}</p>
        ${summaryRows.length ? `<dl class="src-summary">${summaryRows.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>` : ""}
        <div class="src-table-wrap" style="margin-top:12px">
          <table class="src-table">
            <thead><tr><th>Dataset</th><th>Status</th><th>Coverage and gaps</th><th>Next step</th></tr></thead>
            <tbody>${datasets.map(coverageRow).join("")}</tbody>
          </table>
        </div>
      </section>`;
    app.setAttribute("aria-busy", "false");
    const stamp = $("#sourcesStamp");
    if (stamp) stamp.textContent = `${datasets.length} datasets tracked · ${sourceList.length} source pages · updated ${dateLabel(coverage.updated)}.`;
  }

  async function init() {
    const app = $("#sourcesApp");
    try {
      const [sourcesResponse, coverageResponse] = await Promise.all([
        fetch("./assets/data/sources.json", { cache: "no-cache" }),
        fetch("./assets/data/coverage.json", { cache: "no-cache" }),
      ]);
      if (!sourcesResponse.ok || !coverageResponse.ok) throw new Error("The source register did not answer.");
      render(await sourcesResponse.json(), await coverageResponse.json());
    } catch (error) {
      if (app) {
        app.innerHTML = `<div class="pdx-empty"><b>The source register could not load</b>
          <p class="pdx-note">${esc(error.message)}</p></div>`;
        app.setAttribute("aria-busy", "false");
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
