/* PekkaDex — season editor on admin.html.
   Saves a draft in this browser and prints the JSON to publish. It does not
   write to the repository or to Supabase, and the page says so. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const name = $("seasonName");
  const start = $("seasonStart");
  const end = $("seasonEnd");
  const note = $("seasonNote");
  const status = $("seasonStatus");
  const output = $("seasonOutput");
  const form = $("seasonForm");
  if (!form || !name || !window.PDXSeason) return;

  const season = window.PDXSeason;

  const say = (message, kind) => {
    if (!status) return;
    status.textContent = message;
    status.dataset.kind = kind || "";
  };

  const toLocalInput = (iso) => {
    if (!iso) return "";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    const pad = n => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  };

  const fromLocalInput = (value) => {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
  };

  function fill(record) {
    name.value = record ? record.name || "" : "";
    start.value = record ? toLocalInput(record.startsAt) : "";
    end.value = record ? toLocalInput(record.endsAt) : "";
    note.value = record ? record.note || "" : "";
    if (output) output.value = season.toJSON();
  }

  function payload() {
    return {
      name: name.value.trim(),
      startsAt: fromLocalInput(start.value),
      endsAt: fromLocalInput(end.value),
      note: note.value.trim(),
    };
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      const saved = season.save(payload());
      if (output) output.value = season.toJSON(saved);
      say("Saved in this browser only. Copy the JSON below into assets/data/season.json to publish it.", "ok");
    } catch (error) {
      say(error.message, "error");
    }
  });

  const reset = $("seasonReset");
  if (reset) {
    reset.addEventListener("click", () => {
      const restored = season.clear();
      fill(restored);
      say("Draft removed. The card now shows the published season file.", "ok");
    });
  }

  const copy = $("seasonCopy");
  if (copy) {
    copy.addEventListener("click", async () => {
      if (!output) return;
      try {
        await navigator.clipboard.writeText(output.value);
        say("JSON copied to the clipboard.", "ok");
      } catch (_) {
        output.select();
        say("Clipboard access was blocked. The JSON is selected, so press Ctrl+C (or Cmd+C).", "error");
      }
    });
  }

  season.ready.then(() => fill(season.get()));
})();
