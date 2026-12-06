/**
 * Admin & Moderator portal — Supabase Auth email/password login, then a
 * feedback list/triage view.
 *
 * There's no "create account" flow here on purpose: admin/moderator
 * accounts are created directly in the Supabase dashboard
 * (Authentication → Users → Add user). Anyone who can sign in with a
 * valid account can read and update feedback status — the `feedback`
 * table's RLS grants that to any `authenticated` user. If you need
 * finer-grained roles (e.g. moderators who can't do something admins
 * can), that's a follow-up — right now "has an account" is the only
 * distinction.
 */
(function () {
  const SUPABASE_URL = "https://tcieycmxsmfukmzzlryv.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_Ck4UEP5Yr_-D6r0Mwfo6nA_xQ38q_ok";
  const SESSION_KEY = "zainabia-admin-session";

  const CATEGORY_LABELS = {
    report_error: "Report Error",
    suggest_enhancement: "Suggest Enhancement",
    feature_request: "New Feature Request",
    idea: "Idea",
  };
  const STATUS_LABELS = { new: "New", in_review: "In Review", resolved: "Resolved" };
  const STATUS_ORDER = ["new", "in_review", "resolved"];

  const loginView = document.getElementById("adp-login-view");
  const dashView = document.getElementById("adp-dash-view");
  const loginForm = document.getElementById("adp-login-form");
  const loginError = document.getElementById("adp-login-error");
  const loginSubmit = document.getElementById("adp-login-submit");
  const listEl = document.getElementById("adp-list");
  const filtersEl = document.getElementById("adp-filters");
  const signoutBtn = document.getElementById("adp-signout");

  let session = loadSession();
  let activeFilter = "all";
  let items = [];

  function loadSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    } catch {
      return null;
    }
  }
  function saveSession(s) {
    session = s;
    localStorage.setItem(SESSION_KEY, JSON.stringify(s));
  }
  function clearSession() {
    session = null;
    localStorage.removeItem(SESSION_KEY);
  }

  function showLogin(message) {
    dashView.hidden = true;
    loginView.hidden = false;
    if (message) {
      loginError.textContent = message;
      loginError.hidden = false;
    }
  }
  function showDash() {
    loginView.hidden = true;
    dashView.hidden = false;
  }

  async function signIn(email, password) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error_description || data.msg || "Sign-in failed");
    saveSession({ access_token: data.access_token, refresh_token: data.refresh_token });
  }

  async function refreshSession() {
    if (!session || !session.refresh_token) return false;
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    saveSession({ access_token: data.access_token, refresh_token: data.refresh_token });
    return true;
  }

  async function signOut() {
    if (session && session.access_token) {
      try {
        await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
          method: "POST",
          headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${session.access_token}` },
        });
      } catch {
        /* best effort */
      }
    }
    clearSession();
    showLogin();
  }

  // Wraps fetch() to the PostgREST API with the admin's access token, and
  // retries once after a silent token refresh if the call comes back 401.
  async function apiFetch(path, options, _retried) {
    if (!session) throw new Error("not signed in");
    const res = await fetch(`${SUPABASE_URL}${path}`, {
      ...options,
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${session.access_token}`,
        ...(options && options.headers),
      },
    });
    if (res.status === 401 && !_retried) {
      const ok = await refreshSession();
      if (ok) return apiFetch(path, options, true);
    }
    return res;
  }

  async function loadFeedback() {
    listEl.innerHTML = '<p class="adp-loading">Loading…</p>';
    try {
      const res = await apiFetch("/rest/v1/feedback?select=*&order=created_at.desc&limit=300", {
        headers: { Accept: "application/json" },
      });
      if (res.status === 401) {
        showLogin("Your session has expired — please sign in again.");
        return;
      }
      if (!res.ok) throw new Error(`Failed to load (${res.status})`);
      items = await res.json();
      render();
    } catch (err) {
      listEl.innerHTML = `<p class="adp-empty">Couldn't load feedback: ${escapeHtml(err.message)}</p>`;
    }
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
  }

  function formatTime(iso) {
    try {
      return new Date(iso).toLocaleString(undefined, {
        year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
      });
    } catch {
      return iso;
    }
  }

  function sourceLine(item) {
    const page = item.page_title || item.page_path || "Unknown page";
    if (item.source_type === "section" && item.section_title) {
      return `Sent from the <strong>${escapeHtml(item.section_title)}</strong> section of <strong>${escapeHtml(page)}</strong>`;
    }
    return `Sent from <strong>${escapeHtml(page)}</strong> (general — via menu)`;
  }

  function contactLine(item) {
    if (item.is_anonymous) return "Anonymous";
    const parts = [];
    if (item.name) parts.push(escapeHtml(item.name));
    if (item.whatsapp) parts.push(`WhatsApp: ${escapeHtml(item.whatsapp)}`);
    return parts.length ? parts.join(" &middot; ") : "Shared details, but left name/WhatsApp blank";
  }

  function render() {
    const filtered = activeFilter === "all" ? items : items.filter((i) => i.status === activeFilter);

    if (!filtered.length) {
      listEl.innerHTML = '<p class="adp-empty">No feedback here yet.</p>';
      return;
    }

    listEl.innerHTML = filtered
      .map((item) => {
        const statusButtons = STATUS_ORDER.map(
          (s) => `<button type="button" class="adp-action-btn ${s === item.status ? "is-current" : ""}" data-set-status="${s}" data-id="${item.id}">${STATUS_LABELS[s]}</button>`
        ).join("");

        return `
        <article class="adp-item" data-item-id="${item.id}">
          <div class="adp-item-head">
            <span class="adp-badge adp-badge-category">${CATEGORY_LABELS[item.category] || item.category}</span>
            <span class="adp-badge adp-badge-status-${item.status}">${STATUS_LABELS[item.status] || item.status}</span>
            <span class="adp-time">${formatTime(item.created_at)}</span>
          </div>
          <p class="adp-message">${escapeHtml(item.message)}</p>
          <p class="adp-meta">
            ${sourceLine(item)}<br>
            Submitted by: ${contactLine(item)}
          </p>
          <div class="adp-actions">${statusButtons}</div>
        </article>`;
      })
      .join("");
  }

  listEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("[data-set-status]");
    if (!btn) return;
    const id = btn.getAttribute("data-id");
    const status = btn.getAttribute("data-set-status");
    const item = items.find((i) => String(i.id) === String(id));
    if (!item || item.status === status) return;

    const prev = item.status;
    item.status = status;
    render();

    try {
      const res = await apiFetch(`/rest/v1/feedback?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
    } catch {
      item.status = prev; // revert on failure
      render();
    }
  });

  filtersEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    activeFilter = btn.getAttribute("data-filter");
    filtersEl.querySelectorAll(".adp-filter").forEach((b) => b.classList.toggle("is-active", b === btn));
    render();
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.hidden = true;
    loginSubmit.disabled = true;
    try {
      await signIn(
        document.getElementById("adp-email").value.trim(),
        document.getElementById("adp-password").value
      );
      showDash();
      loadFeedback();
    } catch (err) {
      loginError.textContent = err.message || "Sign-in failed.";
      loginError.hidden = false;
    } finally {
      loginSubmit.disabled = false;
    }
  });

  signoutBtn.addEventListener("click", signOut);

  // Boot: if a session is already stored, go straight to the dashboard
  // (apiFetch will bounce back to login if it turns out to be invalid).
  if (session) {
    showDash();
    loadFeedback();
  } else {
    showLogin();
  }
})();
