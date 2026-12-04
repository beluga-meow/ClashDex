/* PekkaDex — admin moderation (admin.html)
   The page only renders when the authenticated user's app_metadata.role is
   "admin". Supabase RLS is the real authorization boundary; this script never
   uses a service-role key. Every value from the database is escaped. */
(() => {
  "use strict";
  const client = window.supabaseClient;
  const $ = id => document.getElementById(id);
  const gate = $("adminGate");
  const app = $("adminApp");
  if (!gate || !app) return;
  const esc = value => String(value == null ? "" : value)
    .replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  let user = null;

  const SUBMISSION_STATUSES = ["pending", "approved", "rejected"];
  const REPORT_STATUSES = ["open", "reviewed", "resolved", "dismissed"];
  // RLS hides rows instead of erroring, so a 0-row write means the policy
  // (not the network) refused it. Both save and delete report that hint.
  const RLS_HINT = "Confirm 20261207000000_admin_moderation.sql is applied and this account still has app_metadata.role = 'admin'.";

  function gateMessage(message) {
    gate.innerHTML = `<b>Admin access required</b><p class="pdx-note">${esc(message)}</p>
      <p class="pdx-note">Sign in with an account whose <code>app_metadata.role</code> is <code>admin</code>. Ordinary users cannot read the moderation queue because of RLS.</p>
      <a class="pdx-btn" href="./index.html#account">Go to sign in</a>`;
  }

  function table(headers, rows) {
    return `<div class="lib-table-wrap"><table class="lib-table"><thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function statusOptions(list, current) {
    return list.map(status => `<option value="${esc(status)}"${status === current ? " selected" : ""}>${esc(status)}</option>`).join("");
  }

  async function loadSubmissions() {
    const root = $("adminSubmissions");
    const status = $("adminSubmissionStatus");
    if (!root) return;
    root.innerHTML = '<p class="pdx-note">Loading submissions…</p>';
    const { data, error } = await client.from("base_submissions")
      .select("id,name,town_hall,category,copy_link,creator,source_url,status,reviewer_note,created_at")
      .eq("status", "pending")
      .order("created_at", { ascending: true })
      .limit(50);
    if (error) {
      root.innerHTML = `<div class="pdx-empty"><b>Could not load submissions</b><p class="pdx-note">${esc(error.message)}</p></div>`;
      return;
    }
    if (!data || !data.length) {
      root.innerHTML = '<div class="pdx-empty"><b>No pending submissions</b><p class="pdx-note">The queue is clear.</p></div>';
      if (status) status.textContent = "0 pending.";
      return;
    }
    if (status) status.textContent = `${data.length} pending submission${data.length === 1 ? "" : "s"}.`;
    root.innerHTML = table(["Submitted", "Layout", "Category", "Creator / source", "Review"], data.map(row => `
      <tr data-submission="${esc(row.id)}">
        <td>${esc(new Date(row.created_at).toLocaleString())}</td>
        <td><b>${esc(row.name)}</b><small>TH ${esc(row.town_hall)} · ${row.copy_link ? `<a href="${esc(row.copy_link)}" target="_blank" rel="noopener noreferrer">copy link</a>` : "no link"}</small></td>
        <td>${esc(row.category || "—")}</td>
        <td>${esc(row.creator || "—")}<small>${row.source_url ? `<a href="${esc(row.source_url)}" target="_blank" rel="noopener noreferrer">source</a>` : ""}</small></td>
        <td>
          <select class="pdx-select" data-status>${statusOptions(SUBMISSION_STATUSES, row.status)}</select>
          <input class="pdx-input" data-note maxlength="500" value="${esc(row.reviewer_note || "")}" placeholder="Reviewer note">
          <button class="pdx-btn pdx-btn--sm" type="button" data-save-submission="${esc(row.id)}">Save review</button>
          <button class="pdx-btn pdx-btn--danger pdx-btn--sm" type="button" data-delete-submission="${esc(row.id)}" data-label="submission ${esc(row.name)}">Delete</button>
        </td>
      </tr>`).join(""));
  }

  async function loadReports() {
    const root = $("adminReports");
    const status = $("adminReportStatus");
    if (!root) return;
    root.innerHTML = '<p class="pdx-note">Loading reports…</p>';
    const { data, error } = await client.from("base_reports")
      .select("id,base_id,reason,details,status,reviewer_note,created_at")
      .eq("status", "open")
      .order("created_at", { ascending: true })
      .limit(50);
    if (error) {
      root.innerHTML = `<div class="pdx-empty"><b>Could not load reports</b><p class="pdx-note">${esc(error.message)}</p></div>`;
      return;
    }
    if (!data || !data.length) {
      root.innerHTML = '<div class="pdx-empty"><b>No open reports</b><p class="pdx-note">The queue is clear.</p></div>';
      if (status) status.textContent = "0 open.";
      return;
    }
    if (status) status.textContent = `${data.length} open report${data.length === 1 ? "" : "s"}.`;
    root.innerHTML = table(["Reported", "Layout id", "Reason", "Details", "Review"], data.map(row => `
      <tr data-report="${esc(row.id)}">
        <td>${esc(new Date(row.created_at).toLocaleString())}</td>
        <td><b>${esc(row.base_id)}</b></td>
        <td>${esc(row.reason || "—")}</td>
        <td>${esc(row.details || "—")}</td>
        <td>
          <select class="pdx-select" data-status>${statusOptions(REPORT_STATUSES, row.status)}</select>
          <input class="pdx-input" data-note maxlength="500" value="${esc(row.reviewer_note || "")}" placeholder="Reviewer note (optional)">
          <button class="pdx-btn pdx-btn--sm" type="button" data-save-report="${esc(row.id)}">Save review</button>
          <button class="pdx-btn pdx-btn--danger pdx-btn--sm" type="button" data-delete-report="${esc(row.id)}" data-label="report on ${esc(row.base_id)}">Delete</button>
        </td>
      </tr>`).join(""));
  }

  async function save(tableName, id, row, button, statusEl) {
    button.disabled = true;
    statusEl.textContent = "Saving review…";
    const stamp = new Date().toISOString();
    const changes = {
      status: row.status,
      reviewer_note: row.note || null,
      reviewer_id: user.id,
      reviewed_at: stamp
    };
    // base_submissions has an updated_at column but no trigger, so the review
    // is the write that has to advance it.
    if (tableName === "base_submissions") changes.updated_at = stamp;
    const { data, error } = await client.from(tableName)
      .update(changes).eq("id", id).select("id");
    button.disabled = false;
    if (error) {
      statusEl.textContent = "Save failed: " + error.message;
      return;
    }
    if (!data || !data.length) {
      statusEl.textContent = "Save failed: no row was updated. " + RLS_HINT;
      return;
    }
    statusEl.textContent = "Review saved.";
    if (tableName === "base_submissions") loadSubmissions();
    else loadReports();
  }

  async function remove(tableName, id, label, button, statusEl) {
    if (!window.confirm(`Delete ${label} permanently? This cannot be undone.`)) return;
    button.disabled = true;
    statusEl.textContent = "Deleting…";
    const { data, error } = await client.from(tableName)
      .delete().eq("id", id).select("id");
    button.disabled = false;
    if (error) {
      statusEl.textContent = "Delete failed: " + error.message;
      return;
    }
    if (!data || !data.length) {
      statusEl.textContent = "Delete failed: no row was deleted. " + RLS_HINT;
      return;
    }
    statusEl.textContent = "Deleted.";
    if (tableName === "base_submissions") loadSubmissions();
    else loadReports();
  }

  function bind() {
    $("adminRefresh")?.addEventListener("click", () => { loadSubmissions(); loadReports(); });
    document.addEventListener("click", event => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const sub = target.closest("[data-save-submission]");
      if (sub) {
        const row = sub.closest("tr");
        save("base_submissions", sub.dataset.saveSubmission, {
          status: row.querySelector("[data-status]").value,
          note: row.querySelector("[data-note]").value.trim()
        }, sub, $("adminSubmissionStatus"));
        return;
      }
      const rep = target.closest("[data-save-report]");
      if (rep) {
        const row = rep.closest("tr");
        save("base_reports", rep.dataset.saveReport, {
          status: row.querySelector("[data-status]").value,
          note: row.querySelector("[data-note]").value.trim()
        }, rep, $("adminReportStatus"));
        return;
      }
      const delSub = target.closest("[data-delete-submission]");
      if (delSub) {
        remove("base_submissions", delSub.dataset.deleteSubmission, delSub.dataset.label, delSub, $("adminSubmissionStatus"));
        return;
      }
      const delRep = target.closest("[data-delete-report]");
      if (delRep) {
        remove("base_reports", delRep.dataset.deleteReport, delRep.dataset.label, delRep, $("adminReportStatus"));
      }
    });
  }

  async function boot() {
    if (!client || !client.auth) {
      gateMessage("Supabase is not configured on this page.");
      return;
    }
    const { data } = await client.auth.getSession();
    user = data && data.session && data.session.user;
    if (!user) { gateMessage("You are not signed in."); return; }
    const role = user.app_metadata && user.app_metadata.role;
    if (role !== "admin") { gateMessage("This account is signed in but is not an administrator."); return; }
    gate.hidden = true;
    app.hidden = false;
    bind();
    await Promise.all([loadSubmissions(), loadReports()]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
