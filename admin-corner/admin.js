/**
 * Admin & Moderator portal — Supabase Auth email/password login, a
 * feedback list/triage view, and (for the super_admin account only) a
 * Moderators tab to invite and manage moderator accounts.
 *
 * There's no public sign-up: new accounts only come from redeeming a
 * single-use invite link generated here (see the `invites` table +
 * accept-invite Edge Function), and every new account starts out
 * `pending` — a super_admin has to approve it before it can read
 * anything. The `feedback` table's RLS only grants read/update to a
 * `profiles` row with status = 'approved', and only a super_admin can
 * read/update other people's `profiles` rows or create invites — both
 * enforced server-side, not just by this page hiding the tab.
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
  const PROFILE_STATUS_LABELS = { pending: "Pending approval", approved: "Approved", rejected: "Rejected", revoked: "Revoked" };

  const loginView = document.getElementById("adp-login-view");
  const dashView = document.getElementById("adp-dash-view");
  const loginForm = document.getElementById("adp-login-form");
  const loginError = document.getElementById("adp-login-error");
  const loginSubmit = document.getElementById("adp-login-submit");
  const listEl = document.getElementById("adp-list");
  const filtersEl = document.getElementById("adp-filters");
  const signoutBtn = document.getElementById("adp-signout");

  const recoveryView = document.getElementById("adp-recovery-view");
  const recoveryForm = document.getElementById("adp-recovery-form");
  const recoveryError = document.getElementById("adp-recovery-error");
  const recoverySuccess = document.getElementById("adp-recovery-success");
  const recoverySubmit = document.getElementById("adp-recovery-submit");

  const forgotLink = document.getElementById("adp-forgot-link");
  const backToLoginLink = document.getElementById("adp-back-to-login");
  const forgotForm = document.getElementById("adp-forgot-form");
  const forgotError = document.getElementById("adp-forgot-error");
  const forgotSuccess = document.getElementById("adp-forgot-success");
  const forgotSubmit = document.getElementById("adp-forgot-submit");

  const changePasswordOpenBtn = document.getElementById("adp-change-password-open");
  const changePasswordCloseBtn = document.getElementById("adp-password-close");
  const passwordOverlay = document.getElementById("adp-password-overlay");
  const passwordForm = document.getElementById("adp-password-form");
  const passwordError = document.getElementById("adp-password-error");
  const passwordSuccess = document.getElementById("adp-password-success");
  const passwordSubmit = document.getElementById("adp-password-submit");

  const accountNameEl = document.getElementById("adp-account-name");
  const burgerToggle = document.getElementById("adp-burger-toggle");
  const burgerMenu = document.getElementById("adp-burger-menu");

  const setPasswordOverlay = document.getElementById("adp-set-password-overlay");
  const setPasswordCloseBtn = document.getElementById("adp-set-password-close");
  const setPasswordForm = document.getElementById("adp-set-password-form");
  const setPasswordTargetEl = document.getElementById("adp-set-password-target");
  const setPasswordError = document.getElementById("adp-set-password-error");
  const setPasswordSuccess = document.getElementById("adp-set-password-success");
  const setPasswordSubmit = document.getElementById("adp-set-password-submit");
  let setPasswordTargetId = null;

  const tabsEl = document.getElementById("adp-tabs");
  const tabModeratorsBtn = document.getElementById("adp-tab-moderators");
  const feedbackViewEl = document.getElementById("adp-view-feedback");
  const moderatorsViewEl = document.getElementById("adp-view-moderators");
  const newInviteBtn = document.getElementById("adp-new-invite");
  const inviteResultEl = document.getElementById("adp-invite-result");
  const profilesListEl = document.getElementById("adp-profiles-list");
  const invitesListEl = document.getElementById("adp-invites-list");

  let session = loadSession();
  let activeFilter = "all";
  let items = [];
  let myProfile = null;
  let profiles = [];
  let invites = [];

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
    forgotForm.hidden = true;
    loginForm.hidden = false;
    loginError.hidden = true;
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

  // Fetches the signed-in user's own `profiles` row (RLS lets everyone read
  // their own row regardless of approval status) and shows/hides the
  // Moderators tab based on role. Also catches the "account exists but
  // isn't approved yet" case right after login.
  async function loadMyProfileAndBoot() {
    try {
      const userRes = await apiFetch("/auth/v1/user", { headers: { Accept: "application/json" } });
      if (!userRes.ok) throw new Error();
      const user = await userRes.json();

      const profRes = await apiFetch(`/rest/v1/profiles?select=*&id=eq.${encodeURIComponent(user.id)}`, {
        headers: { Accept: "application/json" },
      });
      if (!profRes.ok) throw new Error();
      const rows = await profRes.json();
      myProfile = rows[0] || null;

      if (!myProfile || myProfile.status !== "approved") {
        await signOut();
        showLogin(
          !myProfile
            ? "Your account isn't set up for this portal yet."
            : myProfile.status === "pending"
            ? "Your account is still pending approval from an admin."
            : "Your access to this portal has been removed."
        );
        return;
      }

      // Any approved staff member (super_admin or moderator) can see the
      // Moderators tab now — what they can actually do inside it differs by
      // role (see renderProfiles below), enforced server-side by RLS, not
      // just by this tab being visible.
      tabModeratorsBtn.hidden = false;
      accountNameEl.textContent = myProfile.name || myProfile.email;
      showDash();
      switchTab("feedback");
      loadFeedback();
    } catch {
      await signOut();
      showLogin("Couldn't verify your account — please sign in again.");
    }
  }

  function switchTab(tab) {
    tabsEl.querySelectorAll(".adp-tab").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === tab));
    feedbackViewEl.hidden = tab !== "feedback";
    moderatorsViewEl.hidden = tab !== "moderators";
    if (tab === "moderators" && myProfile) {
      loadProfiles();
      loadInvites();
    }
  }

  tabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tab]");
    if (!btn || btn.hidden) return;
    switchTab(btn.dataset.tab);
  });

  // ---- Moderators: people (profiles) ----

  async function loadProfiles() {
    profilesListEl.innerHTML = '<p class="adp-loading">Loading…</p>';
    try {
      const res = await apiFetch("/rest/v1/profiles?select=*&order=created_at.asc", {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`Failed to load (${res.status})`);
      profiles = await res.json();
      renderProfiles();
    } catch (err) {
      profilesListEl.innerHTML = `<p class="adp-empty">Couldn't load people: ${escapeHtml(err.message)}</p>`;
    }
  }

  // Moderators can see and act on other moderators' pending requests, but —
  // per how this portal is meant to work — they never see or touch the
  // SuperAdmin's own row at all, and only the SuperAdmin can revoke an
  // already-approved moderator, re-approve a previously rejected/revoked
  // one, or set a moderator's password directly. RLS enforces all of this
  // server-side too; this is just the UI reflecting what each viewer can do.
  function renderProfiles() {
    const isSuperAdminViewer = !!(myProfile && myProfile.role === "super_admin");
    const visible = profiles.filter((p) => p.role !== "super_admin" || isSuperAdminViewer);

    if (!visible.length) {
      profilesListEl.innerHTML = '<p class="adp-empty">No one yet.</p>';
      return;
    }
    profilesListEl.innerHTML = visible
      .map((p) => {
        const isSelf = myProfile && p.id === myProfile.id;
        let actions = "";
        if (p.role !== "super_admin") {
          if (p.status === "pending") {
            actions = `
              <button type="button" class="adp-action-btn" data-approve="${p.id}">Approve</button>
              <button type="button" class="adp-action-btn" data-reject="${p.id}">Reject</button>`;
          } else if (isSuperAdminViewer) {
            if (p.status === "approved") {
              actions = `
                <button type="button" class="adp-action-btn" data-set-password="${p.id}" data-email="${escapeHtml(p.email)}">Set password</button>
                <button type="button" class="adp-action-btn" data-revoke="${p.id}">Revoke access</button>`;
            } else {
              actions = `<button type="button" class="adp-action-btn" data-approve="${p.id}">Re-approve</button>`;
            }
          }
        }
        const displayName = p.name ? `${escapeHtml(p.name)} <span class="adp-person-email-sub">(${escapeHtml(p.email)})</span>` : escapeHtml(p.email);
        return `
        <div class="adp-person">
          <div>
            <div class="adp-person-email">${displayName}${isSelf ? " (you)" : ""}</div>
            <div class="adp-person-role">${p.role === "super_admin" ? "Super Admin" : "Moderator"} &middot; ${PROFILE_STATUS_LABELS[p.status] || p.status}</div>
          </div>
          <div class="adp-person-spacer"></div>
          ${actions}
        </div>`;
      })
      .join("");
  }

  profilesListEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    if (btn.dataset.setPassword) {
      setPasswordTargetId = btn.dataset.setPassword;
      setPasswordTargetEl.textContent = `Setting a new password for ${btn.dataset.email || "this moderator"}.`;
      setPasswordForm.reset();
      setPasswordError.hidden = true;
      setPasswordSuccess.hidden = true;
      setPasswordOverlay.hidden = false;
      return;
    }

    const id = btn.dataset.approve || btn.dataset.reject || btn.dataset.revoke;
    if (!id) return;
    const status = btn.dataset.approve ? "approved" : btn.dataset.reject ? "rejected" : "revoked";

    btn.disabled = true;
    try {
      const body = { status };
      if (status === "approved") {
        body.approved_by = myProfile.id;
        body.approved_at = new Date().toISOString();
      }
      const res = await apiFetch(`/rest/v1/profiles?id=eq.${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error();
      await loadProfiles();
    } catch {
      btn.disabled = false;
    }
  });

  // ---- Moderators: SuperAdmin setting a moderator's password directly ----

  setPasswordCloseBtn.addEventListener("click", () => {
    setPasswordOverlay.hidden = true;
  });
  setPasswordOverlay.addEventListener("click", (e) => {
    if (e.target === setPasswordOverlay) setPasswordOverlay.hidden = true;
  });
  setPasswordForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    setPasswordError.hidden = true;
    setPasswordSuccess.hidden = true;

    const newPassword = document.getElementById("adp-set-new-password").value;
    const confirmPassword = document.getElementById("adp-set-new-password-confirm").value;
    if (newPassword !== confirmPassword) {
      setPasswordError.textContent = "Those passwords don't match.";
      setPasswordError.hidden = false;
      return;
    }
    if (!setPasswordTargetId) {
      setPasswordError.textContent = "No moderator selected.";
      setPasswordError.hidden = false;
      return;
    }

    setPasswordSubmit.disabled = true;
    try {
      const res = await apiFetch("/functions/v1/admin-set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_user_id: setPasswordTargetId, new_password: newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Couldn't update that password.");

      setPasswordSuccess.textContent = "Password updated.";
      setPasswordSuccess.hidden = false;
      setPasswordForm.reset();
      setTimeout(() => {
        setPasswordOverlay.hidden = true;
      }, 1200);
    } catch (err) {
      setPasswordError.textContent = err.message;
      setPasswordError.hidden = false;
    } finally {
      setPasswordSubmit.disabled = false;
    }
  });

  // ---- Moderators: invite links ----

  function inviteStatusLabel(inv) {
    if (inv.used) return "Used";
    if (inv.revoked) return "Revoked";
    if (new Date(inv.expires_at).getTime() < Date.now()) return "Expired";
    return "Active";
  }

  async function loadInvites() {
    invitesListEl.innerHTML = '<p class="adp-loading">Loading…</p>';
    try {
      const res = await apiFetch("/rest/v1/invites?select=*&order=created_at.desc", {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`Failed to load (${res.status})`);
      invites = await res.json();
      renderInvites();
    } catch (err) {
      invitesListEl.innerHTML = `<p class="adp-empty">Couldn't load invite links: ${escapeHtml(err.message)}</p>`;
    }
  }

  function renderInvites() {
    if (!invites.length) {
      invitesListEl.innerHTML = '<p class="adp-empty">No invite links yet.</p>';
      return;
    }
    const isSuperAdminViewer = !!(myProfile && myProfile.role === "super_admin");
    invitesListEl.innerHTML = invites
      .map((inv) => {
        const status = inviteStatusLabel(inv);
        // Revoking is limited to the invite's own creator or the SuperAdmin
        // (matching the server-side policy) — showing the button to anyone
        // else would just fail silently against RLS.
        const canRevoke = status === "Active" && (isSuperAdminViewer || (myProfile && inv.created_by === myProfile.id));
        const canCopy = status === "Active";
        return `
        <div class="adp-person">
          <div>
            <div class="adp-person-email">${formatTime(inv.created_at)}</div>
            <div class="adp-person-role">${status} &middot; expires ${formatTime(inv.expires_at)}</div>
          </div>
          <div class="adp-person-spacer"></div>
          ${canCopy ? `<button type="button" class="adp-action-btn" data-copy-token="${inv.token}">Copy link</button>` : ""}
          ${canRevoke ? `<button type="button" class="adp-action-btn" data-revoke-invite="${inv.token}">Revoke</button>` : ""}
        </div>`;
      })
      .join("");
  }

  function inviteLinkFor(token) {
    return `${location.origin}${location.pathname.replace(/index\.html$/, "")}join.html?token=${token}`;
  }

  async function createInvite() {
    newInviteBtn.disabled = true;
    try {
      const res = await apiFetch("/rest/v1/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json", Prefer: "return=representation" },
        body: JSON.stringify({ created_by: myProfile.id }),
      });
      if (!res.ok) throw new Error();
      const [invite] = await res.json();
      const link = inviteLinkFor(invite.token);
      inviteResultEl.hidden = false;
      inviteResultEl.innerHTML = `
        <p>Share this link — it can be used to create exactly one moderator account, and expires ${formatTime(invite.expires_at)}:</p>
        <div class="adp-invite-link-row">
          <input type="text" readonly value="${escapeHtml(link)}" id="adp-invite-link-input">
          <button type="button" class="adp-copy-btn" id="adp-copy-invite-link">Copy</button>
        </div>`;
      document.getElementById("adp-copy-invite-link").addEventListener("click", () => {
        navigator.clipboard.writeText(link).catch(() => {});
      });
      await loadInvites();
    } catch {
      inviteResultEl.hidden = false;
      inviteResultEl.innerHTML = '<p class="adp-error">Couldn\'t generate an invite link — please try again.</p>';
    } finally {
      newInviteBtn.disabled = false;
    }
  }

  newInviteBtn.addEventListener("click", createInvite);

  invitesListEl.addEventListener("click", async (e) => {
    const copyBtn = e.target.closest("[data-copy-token]");
    if (copyBtn) {
      navigator.clipboard.writeText(inviteLinkFor(copyBtn.dataset.copyToken)).catch(() => {});
      return;
    }
    const revokeBtn = e.target.closest("[data-revoke-invite]");
    if (revokeBtn) {
      revokeBtn.disabled = true;
      try {
        const res = await apiFetch(`/rest/v1/invites?token=eq.${encodeURIComponent(revokeBtn.dataset.revokeInvite)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", Prefer: "return=minimal" },
          body: JSON.stringify({ revoked: true }),
        });
        if (!res.ok) throw new Error();
        await loadInvites();
      } catch {
        revokeBtn.disabled = false;
      }
    }
  });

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
      await loadMyProfileAndBoot();
    } catch (err) {
      loginError.textContent = err.message || "Sign-in failed.";
      loginError.hidden = false;
    } finally {
      loginSubmit.disabled = false;
    }
  });

  signoutBtn.addEventListener("click", signOut);

  // ---- Forgot password (not signed in) ----
  forgotLink.addEventListener("click", () => {
    loginForm.hidden = true;
    forgotForm.hidden = false;
  });
  backToLoginLink.addEventListener("click", () => {
    forgotForm.hidden = true;
    loginForm.hidden = false;
  });
  forgotForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    forgotError.hidden = true;
    forgotSuccess.hidden = true;
    forgotSubmit.disabled = true;
    const email = document.getElementById("adp-forgot-email").value.trim();
    // Redirect straight back to this same page — it detects the recovery
    // token in the URL hash itself (see handleRecoveryHash below), so there's
    // no separate reset-password page to maintain or allow-list.
    const redirectTo = `${location.origin}${location.pathname.replace(/index\.html$/, "")}index.html`;
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_ANON_KEY },
        body: JSON.stringify({ email }),
      });
      // Supabase returns 200 here whether or not the email exists, to avoid
      // leaking which emails have accounts — so we show the same message either way.
      if (!res.ok) throw new Error();
      forgotSuccess.textContent = "If that email has an account here, a reset link is on its way.";
      forgotSuccess.hidden = false;
    } catch {
      forgotError.textContent = "Couldn't send that right now — please try again in a moment.";
      forgotError.hidden = false;
    } finally {
      forgotSubmit.disabled = false;
    }
  });

  // ---- Burger menu (account name + Sign out, Change password, and room
  // for whatever gets added to this menu later) ----
  function closeBurgerMenu() {
    burgerMenu.hidden = true;
    burgerToggle.setAttribute("aria-expanded", "false");
  }
  burgerToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = burgerMenu.hidden;
    burgerMenu.hidden = !willOpen;
    burgerToggle.setAttribute("aria-expanded", String(willOpen));
  });
  burgerMenu.addEventListener("click", (e) => {
    // Let the item's own handler run (change-password / sign-out), then
    // close the menu — except on a disabled/non-actionable click target.
    if (e.target.closest(".adp-burger-item")) closeBurgerMenu();
  });
  document.addEventListener("click", (e) => {
    if (!burgerMenu.hidden && !e.target.closest(".adp-account")) closeBurgerMenu();
  });

  // ---- Change password (signed in) ----
  changePasswordOpenBtn.addEventListener("click", () => {
    passwordForm.reset();
    passwordError.hidden = true;
    passwordSuccess.hidden = true;
    passwordOverlay.hidden = false;
  });
  changePasswordCloseBtn.addEventListener("click", () => {
    passwordOverlay.hidden = true;
  });
  passwordOverlay.addEventListener("click", (e) => {
    if (e.target === passwordOverlay) passwordOverlay.hidden = true;
  });
  passwordForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    passwordError.hidden = true;
    passwordSuccess.hidden = true;

    const newPassword = document.getElementById("adp-new-password").value;
    const confirmPassword = document.getElementById("adp-new-password-confirm").value;
    if (newPassword !== confirmPassword) {
      passwordError.textContent = "Those passwords don't match.";
      passwordError.hidden = false;
      return;
    }

    passwordSubmit.disabled = true;
    try {
      const res = await apiFetch("/auth/v1/user", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: newPassword }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.msg || data.error_description || "Couldn't update your password.");
      }
      passwordSuccess.textContent = "Password updated.";
      passwordSuccess.hidden = false;
      passwordForm.reset();
      setTimeout(() => {
        passwordOverlay.hidden = true;
      }, 1200);
    } catch (err) {
      passwordError.textContent = err.message;
      passwordError.hidden = false;
    } finally {
      passwordSubmit.disabled = false;
    }
  });

  // ---- Recovery link landing (no separate page — this page detects it) ----
  // A password-recovery email link redirects here with the one-time
  // recovery session in the URL hash: #access_token=...&type=recovery&...
  function handleRecoveryHash() {
    const hashParams = new URLSearchParams(location.hash.replace(/^#/, ""));
    const accessToken = hashParams.get("access_token");
    if (hashParams.get("type") !== "recovery" || !accessToken) return false;

    loginView.hidden = true;
    dashView.hidden = true;
    recoveryView.hidden = false;

    recoveryForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      recoveryError.hidden = true;
      recoverySuccess.hidden = true;

      const password = document.getElementById("adp-recovery-password").value;
      const confirm = document.getElementById("adp-recovery-password-confirm").value;
      if (password !== confirm) {
        recoveryError.textContent = "Those passwords don't match.";
        recoveryError.hidden = false;
        return;
      }

      recoverySubmit.disabled = true;
      try {
        const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ password }),
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.msg || data.error_description || "Couldn't set that password.");
        }

        recoveryForm.hidden = true;
        recoverySuccess.innerHTML = 'Password updated. <a href="#" id="adp-recovery-continue">Continue to sign in</a>.';
        recoverySuccess.hidden = false;
        history.replaceState(null, "", location.pathname); // scrub the token from the URL
        document.getElementById("adp-recovery-continue").addEventListener("click", (ev) => {
          ev.preventDefault();
          recoveryView.hidden = true;
          showLogin();
        });
      } catch (err) {
        recoveryError.textContent = err.message;
        recoveryError.hidden = false;
      } finally {
        recoverySubmit.disabled = false;
      }
    });

    return true;
  }

  // Boot: a recovery link takes priority over any stored session; otherwise,
  // if a session is already stored, verify it and the account's approval
  // status before showing the dashboard.
  if (!handleRecoveryHash()) {
    if (session) {
      loadMyProfileAndBoot();
    } else {
      showLogin();
    }
  }
})();
