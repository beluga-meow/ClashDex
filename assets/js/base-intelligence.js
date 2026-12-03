(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const input = $("baseImageInput");
  const preview = $("baseImagePreview");
  const img = $("baseImageImg");
  const info = $("baseImageInfo");
  const clear = $("baseImageClear");
  const status = $("baseImageStatus");
  const results = $("baseMatchResults");
  if (!input || !preview || !img || !clear || !status || !results) return;

  let uploadHash = "";
  let previews = [];
  let basesById = {};

  async function loadJson(url) {
    const response = await fetch(url, { cache: "no-cache" });
    if (!response.ok) throw new Error(url + " returned " + response.status);
    return response.json();
  }

  function averageHash(image) {
    const size = 8;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(image, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;
    const gray = [];
    let sum = 0;
    for (let i = 0; i < data.length; i += 4) {
      const value = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
      gray.push(value);
      sum += value;
    }
    const avg = sum / gray.length;
    return gray.map(value => (value >= avg ? "1" : "0")).join("");
  }

  function hamming(a, b) {
    let distance = 0;
    const length = Math.min(a.length, b.length);
    for (let i = 0; i < length; i++) if (a[i] !== b[i]) distance++;
    distance += Math.abs(a.length - b.length);
    return distance;
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Image could not be loaded: " + url));
      image.src = url;
    });
  }

  async function loadDataset() {
    try {
      const [previewData, baseData] = await Promise.all([
        loadJson("./assets/data/base-previews.json"),
        loadJson("./assets/data/bases.json")
      ]);
      previews = Array.isArray(previewData.previews) ? previewData.previews : [];
      const bases = Array.isArray(baseData.bases) ? baseData.bases : [];
      basesById = {};
      bases.forEach(base => { basesById[base.id] = base; });
      if (!previews.length) {
        status.textContent = "No authorized base preview dataset is on file. Upload and preview still work, but no candidate can be returned.";
      } else {
        status.textContent = previews.length + " authorized preview(s) on file. Matching is an estimate and requires manual confirmation.";
      }
    } catch (error) {
      status.textContent = "The base preview dataset could not be loaded.";
      previews = [];
    }
  }

  function candidateCard(candidate) {
    const base = basesById[candidate.baseId] || {};
    const similarity = Math.round(candidate.similarity * 100);
    return `
      <article class="lib-card">
        <div class="lib-card__body">
          <div class="lib-meta">
            <span class="lib-pill lib-pill--th">TH ${esc(base.th || "?")}</span>
            <span class="lib-pill">${esc((base.categories || []).join(", ") || "Base")}</span>
            <span class="lib-pill">${similarity}% visual estimate</span>
          </div>
          <h3 class="lib-card__title">${esc(base.name || candidate.baseId)}</h3>
          <p class="lib-copy">${esc(candidate.explanation)}</p>
          <p class="lib-copy">Source: ${esc(base.source || "not recorded")}</p>
          <div class="lib-card__actions">
            <a class="pdx-btn pdx-btn--wood" href="./bases.html?base=${encodeURIComponent(candidate.baseId)}">View base details</a>
            ${base.link ? `<a class="pdx-btn pdx-btn--ghost" style="color:var(--c-ink);border-color:var(--c-wood-500);text-shadow:none" href="${esc(base.link)}" target="_blank" rel="noopener noreferrer">Open copy link</a>` : ""}
          </div>
          <p class="pdx-note">Manual confirmation required. This is a visual estimate, not an exact match.</p>
        </div>
      </article>`;
  }

  async function runMatching() {
    results.innerHTML = "";
    if (!uploadHash) return;
    if (!previews.length) {
      results.innerHTML = '<p class="pdx-note">No authorized candidates are available.</p>';
      return;
    }
    const ranked = [];
    for (const previewEntry of previews) {
      if (!previewEntry.imageUrl || !previewEntry.baseId) continue;
      try {
        const image = await loadImage(previewEntry.imageUrl);
        const hash = averageHash(image);
        const distance = hamming(uploadHash, hash);
        const similarity = Math.max(0, 1 - distance / 64);
        ranked.push({
          baseId: previewEntry.baseId,
          similarity,
          explanation: "Compared an 8x8 grayscale perceptual hash. Lower hash distance means more similar overall shape and brightness."
        });
      } catch (_) {
        // Skip previews that cannot be loaded.
      }
    }
    ranked.sort((a, b) => b.similarity - a.similarity);
    if (!ranked.length) {
      results.innerHTML = '<p class="pdx-note">No authorized preview could be compared.</p>';
      return;
    }
    results.innerHTML = ranked.map(candidateCard).join("");
  }

  if (input) {
    input.addEventListener("change", async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      img.onload = async () => {
        info.textContent = file.name + " — " + img.naturalWidth + " x " + img.naturalHeight + " px";
        uploadHash = averageHash(img);
        URL.revokeObjectURL(url);
        await runMatching();
      };
      img.src = url;
      preview.hidden = false;
      results.innerHTML = '<p class="pdx-note">Analyzing uploaded image…</p>';
    });
  }

  if (clear) {
    clear.addEventListener("click", () => {
      input.value = "";
      img.removeAttribute("src");
      preview.hidden = true;
      info.textContent = "";
      uploadHash = "";
      results.innerHTML = "";
    });
  }

  loadDataset();
})();
