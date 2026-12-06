/**
 * Landing page for a Supabase password-recovery email link. Supabase
 * redirects here with the recovery session in the URL hash
 * (#access_token=...&type=recovery&...) rather than a query string.
 * We use that access_token directly (it's a short-lived, single-purpose
 * recovery token) to call PUT /auth/v1/user and set the new password —
 * no separate sign-in needed.
 */
(function () {
  const SUPABASE_URL = "https://tcieycmxsmfukmzzlryv.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_Ck4UEP5Yr_-D6r0Mwfo6nA_xQ38q_ok";

  const form = document.getElementById("reset-form");
  const errorEl = document.getElementById("reset-error");
  const successEl = document.getElementById("reset-success");
  const submitBtn = document.getElementById("reset-submit");

  const hashParams = new URLSearchParams(location.hash.replace(/^#/, ""));
  const accessToken = hashParams.get("access_token");
  const type = hashParams.get("type");

  if (!accessToken || type !== "recovery") {
    form.hidden = true;
    errorEl.textContent = "This reset link is invalid or has expired. Request a new one from the sign-in page.";
    errorEl.hidden = false;
    return;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorEl.hidden = true;
    successEl.hidden = true;

    const password = document.getElementById("reset-password").value;
    const confirm = document.getElementById("reset-password-confirm").value;
    if (password !== confirm) {
      errorEl.textContent = "Those passwords don't match.";
      errorEl.hidden = false;
      return;
    }

    submitBtn.disabled = true;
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

      form.hidden = true;
      successEl.innerHTML = 'Password updated — you can <a href="index.html">sign in</a> now.';
      successEl.hidden = false;
      history.replaceState(null, "", location.pathname); // scrub the token from the URL/hash
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.hidden = false;
    } finally {
      submitBtn.disabled = false;
    }
  });
})();
