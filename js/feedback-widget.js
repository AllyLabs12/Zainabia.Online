/**
 * Feedback / Report Issue widget.
 *
 * - Adds a "Feedback / Report Issue" link to the desktop nav and the mobile
 *   side menu on every page (generic — just records which page it was sent
 *   from, no section).
 * - Auto-scans every top-level <section> inside <main id="main"> and adds a
 *   small "Feedback on this section" trigger at the end of each one — these
 *   record the section's id/title too, so submissions are self-locating with
 *   no per-page wiring required.
 * - Submits straight to Supabase (PostgREST) with the public anon key. RLS on
 *   the `feedback` table only allows INSERT for anon — nothing can be read
 *   back with this key, so the key being public in this file is safe.
 *
 * Runs as plain top-level code (not wrapped in DOMContentLoaded): this script
 * is loaded at the end of <body>, after the header/nav/main/footer markup,
 * so everything it needs already exists in the DOM. Running synchronously
 * (rather than waiting for DOMContentLoaded) means the injected nav links
 * are in place before main.js's own DOMContentLoaded handler wires up the
 * mobile-nav auto-close behaviour, so that still applies to them too.
 */
(function () {
  const SUPABASE_URL = "https://tcieycmxsmfukmzzlryv.supabase.co";
  // Publishable key — safe to ship in client code. RLS on the `feedback`
  // table only grants INSERT to this (anon) role, so nothing can be read
  // back with it even though it's visible in this file's source.
  const SUPABASE_ANON_KEY = "sb_publishable_Ck4UEP5Yr_-D6r0Mwfo6nA_xQ38q_ok";

  const CATEGORIES = [
    { value: "report_error", label: "Report Error" },
    { value: "suggest_enhancement", label: "Suggest Enhancement" },
    { value: "feature_request", label: "New Feature Request" },
    { value: "idea", label: "Idea" },
  ];

  let modalEl = null;
  let currentSource = { type: "menu" };

  function buildModal() {
    const overlay = document.createElement("div");
    overlay.className = "fb-overlay";
    overlay.id = "fb-overlay";
    overlay.hidden = true;

    const optionsHtml = CATEGORIES.map(
      (c, i) => `
      <label class="fb-option">
        <input type="radio" name="fb-category" value="${c.value}" ${i === 0 ? "checked" : ""}>
        <span>${c.label}</span>
      </label>`
    ).join("");

    overlay.innerHTML = `
      <div class="fb-modal" role="dialog" aria-modal="true" aria-labelledby="fb-modal-title">
        <div class="fb-modal-head">
          <h3 id="fb-modal-title">Feedback &amp; Report</h3>
          <button type="button" class="fb-modal-close" id="fb-modal-close" aria-label="Close">✕</button>
        </div>
        <p id="fb-modal-context" class="fb-modal-context"></p>
        <form id="fb-form">
          <div class="fb-field">
            <span class="fb-label">What's this about?</span>
            <div class="fb-option-grid">${optionsHtml}</div>
          </div>
          <div class="fb-field">
            <label class="fb-label" for="fb-message">Your feedback</label>
            <textarea class="fb-textarea" id="fb-message" required placeholder="Tell us what you noticed, or what you'd like to see..."></textarea>
          </div>
          <div class="fb-anon-row">
            <label><input type="radio" name="fb-anon" value="named" checked> Share my details</label>
            <label><input type="radio" name="fb-anon" value="anon"> Stay anonymous</label>
          </div>
          <div class="fb-contact-row">
            <div class="fb-field">
              <label class="fb-label" for="fb-name">Name</label>
              <input class="fb-text-input" type="text" id="fb-name" placeholder="Your name">
            </div>
            <div class="fb-field">
              <label class="fb-label" for="fb-whatsapp">WhatsApp number</label>
              <input class="fb-text-input" type="tel" id="fb-whatsapp" placeholder="e.g. +971 5X XXX XXXX">
            </div>
          </div>
          <button type="submit" class="fb-submit" id="fb-submit">Submit Feedback</button>
          <p id="fb-status" class="fb-status" role="status"></p>
        </form>
      </div>`;

    document.body.appendChild(overlay);
    modalEl = overlay;

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
    overlay.querySelector("#fb-modal-close").addEventListener("click", closeModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !overlay.hidden) closeModal();
    });

    const anonRadios = overlay.querySelectorAll('input[name="fb-anon"]');
    const nameInput = overlay.querySelector("#fb-name");
    const waInput = overlay.querySelector("#fb-whatsapp");
    anonRadios.forEach((r) =>
      r.addEventListener("change", () => {
        const isAnon = overlay.querySelector('input[name="fb-anon"]:checked').value === "anon";
        nameInput.disabled = isAnon;
        waInput.disabled = isAnon;
        if (isAnon) {
          nameInput.value = "";
          waInput.value = "";
        }
      })
    );

    overlay.querySelector("#fb-form").addEventListener("submit", onSubmit);
  }

  function sectionLabel(source) {
    if (source.type === "section") return `This feedback will be tagged to the <strong>${escapeHtml(source.title)}</strong> section of this page.`;
    return "This feedback will be tagged to this page (general).";
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  function openModal(source) {
    if (!modalEl) buildModal();
    currentSource = source;
    modalEl.querySelector("#fb-modal-context").innerHTML = sectionLabel(source);
    const status = modalEl.querySelector("#fb-status");
    status.textContent = "";
    status.className = "fb-status";
    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
    modalEl.querySelector("#fb-message").focus();
  }

  function closeModal() {
    if (!modalEl) return;
    modalEl.hidden = true;
    document.body.style.overflow = "";
  }

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector("#fb-submit");
    const status = form.querySelector("#fb-status");
    const isAnon = form.querySelector('input[name="fb-anon"]:checked').value === "anon";
    const message = form.querySelector("#fb-message").value.trim();

    if (!message) return;

    const payload = {
      category: form.querySelector('input[name="fb-category"]:checked').value,
      message: message,
      is_anonymous: isAnon,
      name: isAnon ? null : form.querySelector("#fb-name").value.trim() || null,
      whatsapp: isAnon ? null : form.querySelector("#fb-whatsapp").value.trim() || null,
      source_type: currentSource.type,
      page_path: location.pathname,
      page_title: document.title,
      section_id: currentSource.type === "section" ? currentSource.id : null,
      section_title: currentSource.type === "section" ? currentSource.title : null,
      user_agent: navigator.userAgent,
    };

    submitBtn.disabled = true;
    status.textContent = "Sending...";
    status.className = "fb-status";

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/feedback`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`Request failed (${res.status})`);

      status.textContent = "Thank you — your feedback has been sent.";
      status.className = "fb-status is-ok";
      form.reset();
      setTimeout(closeModal, 1400);
    } catch (err) {
      status.textContent = "Couldn't send that just now — please try again in a moment.";
      status.className = "fb-status is-error";
    } finally {
      submitBtn.disabled = false;
    }
  }

  function navLinkHtml() {
    return `<span class="fb-nav-icon" aria-hidden="true">💬</span>Feedback / Report`;
  }

  function injectNavLinks() {
    const desktopNav = document.querySelector(".main-nav");
    if (desktopNav && !desktopNav.querySelector("[data-fb-nav]")) {
      const a = document.createElement("a");
      a.href = "#";
      a.className = "fb-nav-link";
      a.setAttribute("data-fb-nav", "1");
      a.innerHTML = navLinkHtml();
      a.addEventListener("click", (e) => {
        e.preventDefault();
        openModal({ type: "menu" });
      });
      desktopNav.appendChild(a);
    }

    const mobileNav = document.getElementById("main-nav-mobile");
    if (mobileNav && !mobileNav.querySelector("[data-fb-nav]")) {
      const a = document.createElement("a");
      a.href = "#";
      a.className = "fb-nav-link";
      a.setAttribute("data-fb-nav", "1");
      a.innerHTML = navLinkHtml();
      a.addEventListener("click", (e) => {
        e.preventDefault();
        openModal({ type: "menu" });
      });
      // Insert before the theme switcher so it reads as part of the nav list.
      const themeBlock = mobileNav.querySelector(".mobile-theme");
      if (themeBlock) mobileNav.insertBefore(a, themeBlock);
      else mobileNav.appendChild(a);
    }
  }

  function slugify(str) {
    return (str || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }

  function injectSectionTriggers() {
    // Match any top-level <main>'s direct <section> children, rather than
    // requiring main#main specifically — resources/tajweed.html uses
    // <main id="cover">, and a selector tied to #main silently found zero
    // sections there, so every submission from that page fell back to the
    // generic "(general)" tag no matter which lesson the visitor was on.
    const sections = document.querySelectorAll("main > section");
    sections.forEach((section, i) => {
      if (section.querySelector(":scope > .fb-section-trigger")) return;

      const heading = section.querySelector("h1, h2, h3");
      const title = heading ? heading.textContent.trim() : document.title;
      const id = section.id || slugify(title) || `section-${i + 1}`;

      const wrap = document.createElement("div");
      wrap.className = "fb-section-trigger";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "fb-trigger-btn";
      btn.innerHTML = `<span class="fb-trigger-icon" aria-hidden="true">💬</span>Feedback on this section`;
      btn.addEventListener("click", () => openModal({ type: "section", id, title }));
      wrap.appendChild(btn);

      // Append inside the section's inner content wrapper when there is one,
      // so the trigger lines up with the rest of the section's content.
      const innerWrap = section.querySelector(":scope > div");
      (innerWrap || section).appendChild(wrap);
    });
  }

  injectNavLinks();
  injectSectionTriggers();
})();
