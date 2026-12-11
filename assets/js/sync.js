/* PekkaDex — cloud sync of local state (upgrade tracker, planner, academy TH).
   Overrides localStorage.setItem/removeItem for a small allow-list of keys and
   mirrors them to Supabase user_state (RLS owner-only). Pulls remote state on
   sign-in. Degrades silently when signed out or offline. */
(() => {
  "use strict";
  const client = window.supabaseClient;
  if (!client || !client.auth) return;

  const SYNC_KEYS = new Set([
    "pekkadex.village.calc.v1",
    "pekkadex.village.track.v1",
    "pdx.planner.v1",
    "pdx.academy.th",
    "pdx.wishlist",
    /* Loadouts, gear picks, saved guides and pets, and the Town Hall choice.
       Losing these on a new phone was the reason they were added. */
    "pdx.equipment.v1",
    "pdx.loadouts.v1",
    "pdx.guideFavorites",
    "pdx.petFavorites",
    "pdx.th",
    /* Collection ticks, manual upgrade tracking, Card Studio settings and the
       age evidence dates. All private, all owner-only in user_state. */
    "pdx.collection.v1",
    "pdx.analysis.v1",
    "pdx.cards.v1",
    "pdx.age.v1",
  ]);

  const DEBOUNCE_MS = 1500;
  const dirty = new Set();
  let timer = null;
  let pulling = false;

  function isSyncKey(key) { return SYNC_KEYS.has(String(key)); }

  async function currentUser() {
    try {
      const { data } = await client.auth.getSession();
      return (data && data.session && data.session.user) || null;
    } catch (_) { return null; }
  }

  async function pull() {
    if (pulling) return;
    const user = await currentUser();
    if (!user) return;
    pulling = true;
    try {
      const { data, error } = await client
        .from("user_state")
        .select("key,value")
        .eq("user_id", user.id);
      if (error) { console.warn("PDXSync pull:", error.message); return; }
      for (const row of (data || [])) {
        if (!isSyncKey(row.key)) continue;
        try {
          const serialized = (typeof row.value === "string") ? row.value : JSON.stringify(row.value);
          window.localStorage.setItem(row.key, serialized);
        } catch (_) { /* storage can be blocked */ }
      }
      document.dispatchEvent(new CustomEvent("pdx:synced", { detail: { keys: (data || []).map(r => r.key) } }));
    } catch (e) {
      console.warn("PDXSync pull failed:", e && e.message);
    } finally {
      pulling = false;
    }
  }

  async function push(keys) {
    const user = await currentUser();
    if (!user) return;
    const list = Array.from(keys).filter(isSyncKey);
    if (!list.length) return;
    const upserts = [];
    for (const key of list) {
      let raw = null;
      try { raw = window.localStorage.getItem(key); } catch (_) { raw = null; }
      if (raw == null) {
        try { await client.from("user_state").delete().eq("user_id", user.id).eq("key", key); } catch (_) {}
        continue;
      }
      let value;
      try { value = JSON.parse(raw); } catch (_) { value = raw; }
      upserts.push({ user_id: user.id, key, value, updated_at: new Date().toISOString() });
    }
    if (upserts.length) {
      try {
        const { error } = await client.from("user_state").upsert(upserts, { onConflict: "user_id,key" });
        if (error) console.warn("PDXSync push:", error.message);
      } catch (e) {
        console.warn("PDXSync push failed:", e && e.message);
      }
    }
  }

  function schedule(keys) {
    for (const k of keys) if (isSyncKey(k)) dirty.add(k);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      const toPush = new Set(dirty);
      dirty.clear();
      push(toPush);
    }, DEBOUNCE_MS);
  }

  // Override localStorage so existing pages sync without code changes.
  try {
    const origSet = Storage.prototype.setItem;
    const origRemove = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (key, value) {
      const r = origSet.call(this, key, value);
      if (this === window.localStorage && isSyncKey(key) && !pulling) schedule([key]);
      return r;
    };
    Storage.prototype.removeItem = function (key) {
      const r = origRemove.call(this, key);
      if (this === window.localStorage && isSyncKey(key) && !pulling) schedule([key]);
      return r;
    };
  } catch (_) { /* leave localStorage untouched if override fails */ }

  // Auth hooks
  try {
    client.auth.onAuthStateChange((_event, session) => {
      if (session) setTimeout(pull, 400);
    });
    client.auth.getSession().then(r => {
      if (r && r.data && r.data.session) pull();
    }).catch(() => {});
  } catch (_) {}

  window.PDXSync = {
    keys: SYNC_KEYS,
    pull,
    push: (k) => push(Array.isArray(k) ? k : [k]),
    schedule,
  };
})();
