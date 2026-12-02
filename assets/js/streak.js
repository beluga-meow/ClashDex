(() => {
  "use strict";
  const KEY = "pdx.streak";
  const DATE = "pdx.streak.date";
  function today() { return new Date().toISOString().slice(0,10); }
  function boot() {
    let streak = 0;
    try {
      const last = localStorage.getItem(DATE);
      const t = today();
      if (last === t) {
        streak = Number(localStorage.getItem(KEY) || 0);
      } else {
        const y = new Date(); y.setDate(y.getDate()-1);
        const yesterday = y.toISOString().slice(0,10);
        streak = last === yesterday ? Number(localStorage.getItem(KEY) || 0) + 1 : 1;
        localStorage.setItem(KEY, String(streak));
        localStorage.setItem(DATE, t);
      }
    } catch (_) {}
    const host = document.querySelector(".header-actions");
    if (host) {
      const b = document.createElement("span");
      b.className = "nav-app";
      b.textContent = "🔥 " + streak;
      b.title = streak + " day streak";
      host.prepend(b);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();