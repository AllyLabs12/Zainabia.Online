/**
 * Redeems a single-use moderator invite link (?token=...) by calling the
 * accept-invite Edge Function, which does the actual account creation with
 * the service-role key. This page never sees that key — it just collects
 * email/password and forwards them with the token.
 */
(function () {
  const SUPABASE_URL = "https://tcieycmxsmfukmzzlryv.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_Ck4UEP5Yr_-D6r0Mwfo6nA_xQ38q_ok";

  const form = document.getElementById("join-form");
  const errorEl = document.getElementById("join-error");
  const successEl = document.getElementById("join-success");
  const submitBtn = document.getElementById("join-submit");

  const token = new URLSearchParams(location.search).get("token");

  if (!token) {
    form.hidden = true;
    errorEl.textContent = "This link is missing its invite token. Ask whoever invited you for a fresh link.";
    errorEl.hidden = false;
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.hidden = true;
    successEl.hidden = true;
    submitBtn.disabled = true;

    const name = document.getElementById("join-name").value.trim();
    const email = document.getElementById("join-email").value.trim();
    const password = document.getElementById("join-password").value;

    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/accept-invite`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ token, name, email, password }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Couldn't create that account.");
      }

      form.hidden = true;
      successEl.innerHTML =
        "Your account has been created. It's now <strong>pending approval</strong> — " +
        "an admin needs to approve you before you can sign in and view feedback. " +
        "You'll be able to sign in at <a href=\"index.html\">the admin portal</a> once approved.";
      successEl.hidden = false;
    } catch (err) {
      errorEl.textContent = err.message || "Something went wrong — please try again.";
      errorEl.hidden = false;
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
