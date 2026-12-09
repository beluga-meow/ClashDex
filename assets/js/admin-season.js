/* PekkaDex — season editor on admin.html.
   "Publish live" writes the single row in public.site_season, so every visitor
   sees it. "Save draft" keeps a preview in this browser only. The JSON box is
   the offline fallback for assets/data/season.json. */
(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const name = $("seasonName");
  const start = $("seasonStart");
  const end = $("seasonEnd");
  const note = $("seasonNote");
  const status = $("seasonStatus");
  const output = $("seasonOutput");
  const sourceNote = $("seasonSource");
  const form = $("seasonForm");
  if (!form || !name || !window.PDXSeason) return;

  const season = window.PDXSeason;

  const SOURCE_TEXT = {
    supabase: "Published: this card is read from Supabase and shows for every visitor.",
    draft: "Draft: this card is a preview in this browser. Publish live to show it to everyone.",
    file: "Fallback: this card comes from assets/data/season.json because Supabase has no published season yet.",
    none: "No published season and no usable season file. The card stays empty until one of them is set.",
  };

  const say = (message, kind) => {
    if (!status) return;
    status.textContent = message;
    status.dataset.kind = kind || "";
  };

  const showSource = () => {
    if (!sourceNote) return;
    const current = season.source();
    sourceNote.textContent = SOURCE_TEXT[current] || SOURCE_TEXT.none;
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
    showSource();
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
      showSource();
      say("Draft saved in this browser. It is not public yet — use Publish live, or copy the JSON as the offline fallback.", "ok");
    } catch (error) {
      say(error.message, "error");
    }
  });

  const publish = $("seasonPublish");
  if (publish) {
    publish.addEventListener("click", async () => {
      publish.disabled = true;
      const label = publish.textContent;
      publish.textContent = "Publishing…";
      try {
        const result = await season.publish(payload());
        if (!result.ok) {
          say(result.error, "error");
          return;
        }
        fill(result.record);
        say("Published. The home page now reads this season from Supabase for every visitor.", "ok");
      } catch (error) {
        say(error.message || "The season could not be published.", "error");
      } finally {
        publish.disabled = false;
        publish.textContent = label;
        showSource();
      }
    });
  }

  const reset = $("seasonReset");
  if (reset) {
    reset.addEventListener("click", () => {
      const restored = season.clear();
      fill(restored);
      say("Draft removed. The card shows the published season, or the fallback file.", "ok");
    });
  }

  const copy = $("seasonCopy");
  if (copy) {
    copy.addEventListener("click", async () => {
      if (!output) return;
      try {
        await navigator.clipboard.writeText(output.value);
        say("JSON copied. Paste it into assets/data/season.json and commit the file for the offline fallback.", "ok");
      } catch (_) {
        output.select();
        say("Clipboard access was blocked. The JSON is selected, so press Ctrl+C (or Cmd+C).", "error");
      }
    });
  }

  season.onChange(showSource);
  season.ready.then(() => fill(season.get()));
})();
