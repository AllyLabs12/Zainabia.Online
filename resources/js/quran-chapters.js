/**
 * Know Your Qur'an — Qur'an Chapters.
 * Shared rendering logic for all four pages (directory, individual chapter,
 * explore-by-topic, quizzes). Each init function checks for its own page's
 * root element before doing anything, so one file can be included
 * everywhere, same pattern as asma-ul-husna.js.
 *
 * Data comes from quran-chapters-data.js (window.QURAN_CHAPTERS).
 */
(function () {
  const DATA = (typeof QURAN_CHAPTERS !== "undefined") ? QURAN_CHAPTERS : [];
  const REAL = DATA.filter((d) => !d.isStub);

  const TOPIC_LABELS = {
    tawheed: "Tawheed",
    prophets: "Prophets",
    worship: "Worship",
    family: "Family",
    morality: "Morality",
    hereafter: "Hereafter",
    patience: "Patience",
    justice: "Justice"
  };

  function byN(n) {
    return DATA.find((d) => d.n === n);
  }
  function getParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }
  function escapeHTML(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => (
      { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
  }
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function sample(arr, k) {
    return shuffle(arr).slice(0, k);
  }
  function pillClass(classification) {
    return classification === "makki" ? "qc-pill-makki" : "qc-pill-madani";
  }
  function pillLabel(classification) {
    return classification === "makki" ? "Makki" : "Madani";
  }
  function surahLabel(o) {
    return o.translit + " (" + o.en + ")";
  }
  /* Markup for a Surah shown as a tappable option/card: chapter number
     (small), Romanized name (prominent), English name (subtext, no
     brackets) — stacked on three lines. */
  function surahOptionHTML(o) {
    return (
      '<span class="qz-opt-num">Surah ' + o.n + "</span>" +
      '<span class="qz-opt-translit">' + escapeHTML(o.translit) + "</span>" +
      '<span class="qz-opt-en">' + escapeHTML(o.en) + "</span>"
    );
  }

  /* ================================================================== */
  /* Directory page (resources/quran-chapters.html)                      */
  /* ================================================================== */
  function initDirectory() {
    const grid = document.getElementById("qc-grid");
    if (!grid) return;

    const countEl = document.getElementById("qc-count");
    const searchInput = document.getElementById("qc-search");
    const classSelect = document.getElementById("qc-filter-class");
    const themeSelect = document.getElementById("qc-filter-theme");
    const juzSelect = document.getElementById("qc-filter-juz");

    // Populate Juz' 1–30
    for (let j = 1; j <= 30; j++) {
      const opt = document.createElement("option");
      opt.value = String(j);
      opt.textContent = "Juz' " + j;
      juzSelect.appendChild(opt);
    }

    function cardHTML(item) {
      const searchBlob = [
        item.en, item.ar, item.translit,
        (item.keywords || []).join(" "),
        (item.topics || []).join(" ")
      ].join(" ").toLowerCase().replace(/"/g, "&quot;");

      const body = item.isStub
        ? '<p class="qc-stub-note">Full study content for this chapter is being written — name, classification, verse count, and Juz\' are accurate now.</p>'
        : (
          '<p class="qc-overview">' + escapeHTML(item.overview) + "</p>" +
          '<button class="qc-more" type="button" aria-expanded="false">More detail +</button>' +
          '<div class="qc-detail" hidden>' +
            '<ul class="qc-detail-themes">' + (item.themes || []).map((t) => "<li>" + escapeHTML(t) + "</li>").join("") + "</ul>" +
            '<div class="qc-detail-keywords">' + (item.keywords || []).map((k) => '<span class="qc-mini-keyword">' + escapeHTML(k) + "</span>").join("") + "</div>" +
            '<p class="qc-detail-hook">“' + escapeHTML(item.hook) + '”</p>' +
          "</div>"
        );

      return (
        '<div class="qc-card" data-n="' + item.n + '" data-class="' + item.classification +
        '" data-topics="' + (item.topics || []).join(",") + '" data-juz="' + escapeHTML(item.juz) +
        '" data-search="' + searchBlob + '">' +
          '<div class="qc-card-head">' +
            '<span class="qc-badge" aria-label="Surah ' + item.n + '">' + item.n + "</span>" +
            '<span class="qc-ar" lang="ar" dir="rtl">' + item.ar + "</span>" +
          "</div>" +
          '<p class="qc-surah-num">Surah ' + item.n + "</p>" +
          '<p class="qc-translit">' + item.translit + "</p>" +
          '<h3 class="qc-en">' + item.en + "</h3>" +
          '<div class="qc-tag-row">' +
            '<span class="qc-pill ' + pillClass(item.classification) + '">' + pillLabel(item.classification) + "</span>" +
            '<span class="qc-meta-mini">' + item.verses + " verses · Juz' " + item.juz + "</span>" +
          "</div>" +
          body +
          '<div class="qc-card-foot">' +
            '<a class="qc-view-btn" href="quran-chapter.html?n=' + item.n + '">View Details →</a>' +
          "</div>" +
        "</div>"
      );
    }

    grid.innerHTML = DATA.map(cardHTML).join("");
    if (countEl) countEl.textContent = DATA.length;

    function applyFilters() {
      const q = (searchInput.value || "").trim().toLowerCase();
      const cls = classSelect.value;
      const theme = themeSelect.value;
      const juz = juzSelect.value;
      let shown = 0;
      grid.querySelectorAll(".qc-card").forEach((card) => {
        const matchesQ = !q || card.getAttribute("data-search").includes(q);
        const matchesClass = !cls || card.getAttribute("data-class") === cls;
        const topics = (card.getAttribute("data-topics") || "").split(",");
        const matchesTheme = !theme || topics.includes(theme);
        const juzRange = card.getAttribute("data-juz") || "";
        const matchesJuz = !juz || juzRange.split(/[–-]/).map((s) => s.trim()).some((part) => part === juz) ||
          (juzRange.includes("–") && (() => {
            const [lo, hi] = juzRange.split("–").map((s) => parseInt(s, 10));
            const j = parseInt(juz, 10);
            return j >= lo && j <= hi;
          })());
        const match = matchesQ && matchesClass && matchesTheme && matchesJuz;
        card.style.display = match ? "" : "none";
        if (match) shown++;
      });
      if (countEl) countEl.textContent = shown;
    }

    searchInput.addEventListener("input", applyFilters);
    classSelect.addEventListener("change", applyFilters);
    themeSelect.addEventListener("change", applyFilters);
    juzSelect.addEventListener("change", applyFilters);

    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".qc-more");
      if (!btn) return;
      const card = btn.closest(".qc-card");
      const detail = card.querySelector(".qc-detail");
      const open = !detail.hidden;
      detail.hidden = open;
      btn.setAttribute("aria-expanded", String(!open));
      btn.textContent = open ? "More detail +" : "Less detail −";
    });

    // Study Mode: ?mode=study opens every card's detail on load.
    if (getParam("mode") === "study") {
      grid.querySelectorAll(".qc-more").forEach((btn) => {
        const card = btn.closest(".qc-card");
        const detail = card.querySelector(".qc-detail");
        if (detail) {
          detail.hidden = false;
          btn.setAttribute("aria-expanded", "true");
          btn.textContent = "Less detail −";
        }
      });
    }
  }

  /* ================================================================== */
  /* Individual chapter page (resources/quran-chapter.html)               */
  /* ================================================================== */
  function initChapterDetail() {
    const root = document.getElementById("qd-content");
    if (!root) return;

    const n = parseInt(getParam("n") || getParam("surah") || "1", 10);
    const item = byN(n);

    if (!item) {
      root.innerHTML = '<div class="qd-not-found"><h1>Chapter not found</h1><p>That Surah number doesn’t exist. <a href="quran-chapters.html">Return to the Chapter Directory</a>.</p></div>';
      return;
    }

    document.title = item.en + " (" + item.translit + ") — Know Your Qur'an | Zainabia.Online";

    const heroHTML =
      '<section class="qd-hero">' +
        '<p class="qd-kicker">Resources · Know Your Qur’an</p>' +
        '<span class="qd-surah-chip">Surah ' + item.n + " of 114</span>" +
        '<div class="qd-ar" lang="ar" dir="rtl">' + item.ar + "</div>" +
        '<p class="qd-translit">' + item.translit + "</p>" +
        '<h1 class="qd-en">' + item.en + "</h1>" +
        '<div class="qd-meta-row">' +
          '<span class="qd-pill ' + pillClass(item.classification) + '">' + pillLabel(item.classification) + "</span>" +
          '<span class="qd-meta-chip"><b>' + item.verses + "</b> Verses</span>" +
          '<span class="qd-meta-chip">Juz’ <b>' + item.juz + "</b></span>" +
        "</div>" +
        (item.overview ? '<p class="qd-overview">' + escapeHTML(item.overview) + "</p>" : "") +
      "</section>";

    if (item.isStub) {
      root.innerHTML = heroHTML +
        '<div class="qd-stub-card">' +
          "<h2>Full study content is on its way</h2>" +
          "<p>This chapter’s name, classification, verse count, and Juz’ are accurate now. Its summary, themes, memory hook, and keywords are being written up and will appear here in a future update.</p>" +
        "</div>";
      return;
    }

    const relatedHTML = (item.related || []).map((rn) => {
      const r = byN(rn);
      if (!r) return "";
      return '<a href="quran-chapter.html?n=' + rn + '">Surah ' + rn + " — " + r.en + "</a>";
    }).join("");

    root.innerHTML = heroHTML +
      '<div class="qd-block">' +
        "<h2>Summary</h2>" +
        "<p>" + escapeHTML(item.summary) + "</p>" +
      "</div>" +
      '<div class="qd-block">' +
        "<h2>Main Themes</h2>" +
        '<ul class="qd-themes">' + (item.themes || []).map((t) => "<li>" + escapeHTML(t) + "</li>").join("") + "</ul>" +
      "</div>" +
      '<div class="qd-block">' +
        "<h2>Why It Matters</h2>" +
        "<p>" + escapeHTML(item.why) + "</p>" +
      "</div>" +
      '<div class="qd-block">' +
        "<h2>Memory Hook</h2>" +
        '<p class="qd-hook">“' + escapeHTML(item.hook) + '”</p>' +
      "</div>" +
      '<div class="qd-block">' +
        "<h2>Memory Keywords</h2>" +
        '<div class="qd-keywords">' + (item.keywords || []).map((k) => '<span class="qd-keyword">' + escapeHTML(k) + "</span>").join("") + "</div>" +
      "</div>" +
      (relatedHTML ? '<div class="qd-block"><h2>Related Surahs</h2><div class="qd-related">' + relatedHTML + "</div></div>" : "") +
      (item.shiaNote ? '<div class="qd-block"><div class="qd-note"><b>A closer look:</b> ' + escapeHTML(item.shiaNote) + "</div></div>" : "");
  }

  /* ================================================================== */
  /* Explore by Topic page (resources/quran-themes.html)                  */
  /* ================================================================== */
  function initThemes() {
    const tabRow = document.getElementById("qt-topic-row");
    if (!tabRow) return;

    const headEl = document.getElementById("qt-topic-head");
    const gridEl = document.getElementById("qt-grid");
    const topicKeys = Object.keys(TOPIC_LABELS);

    tabRow.innerHTML = topicKeys.map((key) =>
      '<button class="qt-topic-btn" data-topic="' + key + '" type="button">' + TOPIC_LABELS[key] + "</button>"
    ).join("");

    function render(topic) {
      tabRow.querySelectorAll(".qt-topic-btn").forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-topic") === topic);
      });

      const matches = REAL.filter((d) => (d.topics || []).includes(topic));

      headEl.innerHTML = "<h2>" + TOPIC_LABELS[topic] + "</h2><p>Surahs whose main themes speak to " + TOPIC_LABELS[topic].toLowerCase() + ".</p>";

      if (!matches.length) {
        gridEl.innerHTML = '<p class="qt-empty">No chapters are written up for this topic yet — more are added with each content batch. Check back soon, or try another topic.</p>';
        return;
      }

      gridEl.innerHTML = matches.map((item) => (
        '<a class="qt-card" href="quran-chapter.html?n=' + item.n + '">' +
          '<div class="qt-card-head">' +
            '<span class="qt-badge" aria-label="Surah ' + item.n + '">' + item.n + "</span>" +
            '<span class="qt-ar" lang="ar" dir="rtl">' + item.ar + "</span>" +
          "</div>" +
          '<h3 class="qt-en"><b>Surah ' + item.n + "</b> — " + item.en + "</h3>" +
          '<p class="qt-overview">' + escapeHTML(item.overview) + "</p>" +
        "</a>"
      )).join("");
    }

    tabRow.addEventListener("click", (e) => {
      const btn = e.target.closest(".qt-topic-btn");
      if (!btn) return;
      render(btn.getAttribute("data-topic"));
    });

    render(topicKeys[0]);
  }

  /* ================================================================== */
  /* Quizzes page (resources/quran-quizzes.html)                           */
  /* ================================================================== */
  function initQuizzes() {
    const tabs = document.getElementById("qz-tabs");
    if (!tabs) return;

    const coverageNote = document.getElementById("qz-coverage-note");
    if (coverageNote) {
      coverageNote.textContent = REAL.length + " of " + DATA.length + " chapters have full study content so far — quizzes that depend on themes and clues will have more variety as that grows.";
    }

    function switchTo(quiz) {
      tabs.querySelectorAll(".qz-tab").forEach((t) => t.classList.toggle("is-active", t.getAttribute("data-quiz") === quiz));
      document.querySelectorAll(".qz-panel").forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-quiz-panel") === quiz));
    }
    tabs.addEventListener("click", (e) => {
      const btn = e.target.closest(".qz-tab");
      if (!btn) return;
      switchTo(btn.getAttribute("data-quiz"));
    });

    /* ---- Makki or Madani? (works across all 114 names) ---- */
    (function makkiQuiz() {
      const arEl = document.getElementById("qz-makki-ar");
      const enEl = document.getElementById("qz-makki-en");
      const optsEl = document.getElementById("qz-makki-options");
      const feedbackEl = document.getElementById("qz-makki-feedback");
      const scoreEl = document.getElementById("qz-makki-score");
      const totalEl = document.getElementById("qz-makki-total");
      if (!arEl) return;
      let score = 0, total = 0, current = null;

      function next() {
        current = DATA[Math.floor(Math.random() * DATA.length)];
        arEl.textContent = current.ar;
        enEl.textContent = "Surah " + current.n + " — " + surahLabel(current);
        feedbackEl.textContent = "";
        feedbackEl.className = "qz-feedback";
        optsEl.innerHTML = ["makki", "madani"].map((c) =>
          '<button class="qz-opt" data-choice="' + c + '" type="button">' + pillLabel(c) + "</button>"
        ).join("");
      }
      optsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".qz-opt");
        if (!btn || !current) return;
        total++;
        const correct = btn.getAttribute("data-choice") === current.classification;
        if (correct) { score++; feedbackEl.textContent = "Correct!"; feedbackEl.className = "qz-feedback is-correct"; }
        else { feedbackEl.textContent = "Not quite — Surah " + current.n + " — " + surahLabel(current) + " is " + pillLabel(current.classification) + "."; feedbackEl.className = "qz-feedback is-wrong"; }
        scoreEl.textContent = score;
        totalEl.textContent = total;
        setTimeout(next, 3000);
      });
      next();
    })();

    /* ---- Guess the Surah (clue-based; needs written-up chapters) ---- */
    (function guessQuiz() {
      const clueEl = document.getElementById("qz-guess-clue");
      const optsEl = document.getElementById("qz-guess-options");
      const feedbackEl = document.getElementById("qz-guess-feedback");
      const nextClueBtn = document.getElementById("qz-guess-next-clue");
      const skipBtn = document.getElementById("qz-guess-skip");
      const scoreEl = document.getElementById("qz-guess-score");
      const totalEl = document.getElementById("qz-guess-total");
      if (!clueEl) return;

      const pool = REAL.filter((d) => (d.clues || []).length);
      let score = 0, total = 0, current = null, clueIndex = 0;

      function renderOptions() {
        const distractorPool = DATA.filter((d) => d.n !== current.n);
        const distractors = sample(distractorPool, 3);
        const options = shuffle([current].concat(distractors));
        optsEl.innerHTML = options.map((o) =>
          '<button class="qz-opt qz-opt-surah" data-n="' + o.n + '" type="button">' + surahOptionHTML(o) + "</button>"
        ).join("");
      }
      function next() {
        if (!pool.length) {
          clueEl.textContent = "No clue-based chapters are written up yet — check back once more are added.";
          optsEl.innerHTML = "";
          return;
        }
        current = pool[Math.floor(Math.random() * pool.length)];
        clueIndex = 0;
        clueEl.textContent = current.clues[0];
        feedbackEl.textContent = "";
        feedbackEl.className = "qz-feedback";
        renderOptions();
      }
      optsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".qz-opt");
        if (!btn || !current) return;
        total++;
        const correct = parseInt(btn.getAttribute("data-n"), 10) === current.n;
        if (correct) { score++; feedbackEl.textContent = "Correct — it was " + surahLabel(current) + "!"; feedbackEl.className = "qz-feedback is-correct"; }
        else { feedbackEl.textContent = "Not quite — it was " + surahLabel(current) + "."; feedbackEl.className = "qz-feedback is-wrong"; }
        scoreEl.textContent = score;
        totalEl.textContent = total;
        setTimeout(next, 3000);
      });
      nextClueBtn.addEventListener("click", () => {
        if (!current) return;
        clueIndex = Math.min(clueIndex + 1, current.clues.length - 1);
        clueEl.textContent = current.clues[clueIndex];
      });
      skipBtn.addEventListener("click", next);
      next();
    })();

    /* ---- Match the Theme (needs written-up chapters) ---- */
    (function matchQuiz() {
      const themeEl = document.getElementById("qz-match-theme");
      const optsEl = document.getElementById("qz-match-options");
      const feedbackEl = document.getElementById("qz-match-feedback");
      const scoreEl = document.getElementById("qz-match-score");
      const totalEl = document.getElementById("qz-match-total");
      if (!themeEl) return;

      const pool = REAL.filter((d) => (d.themes || []).length);
      let score = 0, total = 0, current = null, currentTheme = null;

      function next() {
        if (pool.length < 2) {
          themeEl.textContent = "Need at least two written-up chapters for this quiz — check back once more are added.";
          optsEl.innerHTML = "";
          return;
        }
        current = pool[Math.floor(Math.random() * pool.length)];
        currentTheme = current.themes[Math.floor(Math.random() * current.themes.length)];
        themeEl.textContent = "“" + currentTheme + "”";
        feedbackEl.textContent = "";
        feedbackEl.className = "qz-feedback";
        const distractors = sample(pool.filter((d) => d.n !== current.n), Math.min(3, pool.length - 1));
        const options = shuffle([current].concat(distractors));
        optsEl.innerHTML = options.map((o) =>
          '<button class="qz-opt qz-opt-surah" data-n="' + o.n + '" type="button">' + surahOptionHTML(o) + "</button>"
        ).join("");
      }
      optsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".qz-opt");
        if (!btn || !current) return;
        total++;
        const correct = parseInt(btn.getAttribute("data-n"), 10) === current.n;
        if (correct) { score++; feedbackEl.textContent = "Correct!"; feedbackEl.className = "qz-feedback is-correct"; }
        else { feedbackEl.textContent = "Not quite — that theme belongs to " + surahLabel(current) + "."; feedbackEl.className = "qz-feedback is-wrong"; }
        scoreEl.textContent = score;
        totalEl.textContent = total;
        setTimeout(next, 3000);
      });
      next();
    })();

    /* ---- Chapter Order Challenge (works across all 114 names) ---- */
    (function orderQuiz() {
      const poolEl = document.getElementById("qz-order-pool");
      const feedbackEl = document.getElementById("qz-order-feedback");
      const newRoundBtn = document.getElementById("qz-order-new");
      if (!poolEl) return;

      let round = [];
      let placedCount = 0;

      function newRound() {
        const start = Math.floor(Math.random() * (DATA.length - 6));
        round = shuffle(DATA.slice(start, start + 6));
        placedCount = 0;
        feedbackEl.textContent = "";
        feedbackEl.className = "qz-feedback";
        poolEl.innerHTML = round.map((item) =>
          '<li class="qz-order-item" data-n="' + item.n + '" tabindex="0">' +
            '<span>' + surahLabel(item) + "</span>" +
            '<span class="qz-order-pos"></span>' +
          "</li>"
        ).join("");
      }

      poolEl.addEventListener("click", (e) => {
        const li = e.target.closest(".qz-order-item");
        if (!li || li.classList.contains("is-placed")) return;
        const remaining = round.filter((item) => !document.querySelector('.qz-order-item[data-n="' + item.n + '"].is-placed'));
        const lowest = remaining.reduce((min, item) => (item.n < min.n ? item : min), remaining[0]);
        const clickedN = parseInt(li.getAttribute("data-n"), 10);
        if (clickedN === lowest.n) {
          placedCount++;
          li.classList.add("is-placed");
          li.querySelector(".qz-order-pos").textContent = placedCount;
          feedbackEl.textContent = "";
          if (placedCount === round.length) {
            feedbackEl.textContent = "Round complete — well done!";
            feedbackEl.className = "qz-feedback is-correct";
            setTimeout(newRound, 3000);
          }
        } else {
          feedbackEl.textContent = "Not yet — find the lowest-numbered Surah remaining first.";
          feedbackEl.className = "qz-feedback is-wrong";
        }
      });
      newRoundBtn.addEventListener("click", newRound);
      newRound();
    })();

    /* ---- Name ↔ Number (works across all 114 names) ---- */
    (function numNameQuiz() {
      const qEl = document.getElementById("qz-numname-question");
      const optsEl = document.getElementById("qz-numname-options");
      const feedbackEl = document.getElementById("qz-numname-feedback");
      const scoreEl = document.getElementById("qz-numname-score");
      const totalEl = document.getElementById("qz-numname-total");
      if (!qEl) return;

      let score = 0, total = 0, current = null, direction = null;

      function next() {
        feedbackEl.textContent = "";
        feedbackEl.className = "qz-feedback";
        current = DATA[Math.floor(Math.random() * DATA.length)];
        direction = Math.random() < 0.5 ? "nameToNumber" : "numberToName";
        const distractors = sample(DATA.filter((d) => d.n !== current.n), 3);

        if (direction === "nameToNumber") {
          qEl.textContent = "Which chapter number is " + surahLabel(current) + "?";
          const options = shuffle([current].concat(distractors));
          optsEl.innerHTML = options.map((o) =>
            '<button class="qz-opt" data-n="' + o.n + '" type="button">' + o.n + "</button>"
          ).join("");
        } else {
          qEl.textContent = "Which Surah is chapter number " + current.n + "?";
          const options = shuffle([current].concat(distractors));
          optsEl.innerHTML = options.map((o) =>
            '<button class="qz-opt qz-opt-surah" data-n="' + o.n + '" type="button">' + surahOptionHTML(o) + "</button>"
          ).join("");
        }
      }
      optsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".qz-opt");
        if (!btn || !current) return;
        total++;
        const correct = parseInt(btn.getAttribute("data-n"), 10) === current.n;
        if (correct) { score++; feedbackEl.textContent = "Correct!"; feedbackEl.className = "qz-feedback is-correct"; }
        else {
          const msg = direction === "nameToNumber"
            ? surahLabel(current) + " is chapter " + current.n + "."
            : "Chapter " + current.n + " is " + surahLabel(current) + ".";
          feedbackEl.textContent = "Not quite — " + msg;
          feedbackEl.className = "qz-feedback is-wrong";
        }
        scoreEl.textContent = score;
        totalEl.textContent = total;
        setTimeout(next, 3000);
      });
      next();
    })();

    /* ---- Match Surah & Hook (needs written-up chapters) ---- */
    (function hookMatchQuiz() {
      const qEl = document.getElementById("qz-hookmatch-question");
      const optsEl = document.getElementById("qz-hookmatch-options");
      const feedbackEl = document.getElementById("qz-hookmatch-feedback");
      const scoreEl = document.getElementById("qz-hookmatch-score");
      const totalEl = document.getElementById("qz-hookmatch-total");
      if (!qEl) return;

      const pool = REAL.filter((d) => d.hook);
      let score = 0, total = 0, current = null, direction = null;

      function next() {
        feedbackEl.textContent = "";
        feedbackEl.className = "qz-feedback";
        if (pool.length < 4) {
          qEl.textContent = "Need at least four written-up chapters for this quiz — check back once more are added.";
          optsEl.innerHTML = "";
          return;
        }
        current = pool[Math.floor(Math.random() * pool.length)];
        direction = Math.random() < 0.5 ? "surahToHook" : "hookToSurah";
        const distractors = sample(pool.filter((d) => d.n !== current.n), 3);
        const options = shuffle([current].concat(distractors));

        if (direction === "surahToHook") {
          qEl.textContent = "Which memory hook belongs to " + surahLabel(current) + "?";
          optsEl.innerHTML = options.map((o) =>
            '<button class="qz-opt" data-n="' + o.n + '" type="button">' + escapeHTML(o.hook) + "</button>"
          ).join("");
        } else {
          qEl.textContent = "Which Surah does this memory hook belong to? " + current.hook;
          optsEl.innerHTML = options.map((o) =>
            '<button class="qz-opt qz-opt-surah" data-n="' + o.n + '" type="button">' + surahOptionHTML(o) + "</button>"
          ).join("");
        }
      }
      optsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".qz-opt");
        if (!btn || !current) return;
        total++;
        const correct = parseInt(btn.getAttribute("data-n"), 10) === current.n;
        if (correct) { score++; feedbackEl.textContent = "Correct!"; feedbackEl.className = "qz-feedback is-correct"; }
        else { feedbackEl.textContent = "Not quite — that hook belongs to " + surahLabel(current) + "."; feedbackEl.className = "qz-feedback is-wrong"; }
        scoreEl.textContent = score;
        totalEl.textContent = total;
        setTimeout(next, 3000);
      });
      next();
    })();

    /* ---- Quick Fire Quiz (mixed question types) ---- */
    (function quickFireQuiz() {
      const qEl = document.getElementById("qz-qf-question");
      const optsEl = document.getElementById("qz-qf-options");
      const feedbackEl = document.getElementById("qz-qf-feedback");
      const scoreEl = document.getElementById("qz-qf-score");
      const totalEl = document.getElementById("qz-qf-total");
      if (!qEl) return;

      const allThemes = REAL.flatMap((d) => d.themes || []);
      let score = 0, total = 0, answerCheck = null;

      const QUESTION_TYPES = ["classification", "verses", "enname"].concat(REAL.length ? ["theme"] : []);

      function next() {
        feedbackEl.textContent = "";
        feedbackEl.className = "qz-feedback";
        const type = QUESTION_TYPES[Math.floor(Math.random() * QUESTION_TYPES.length)];
        const item = (type === "theme" ? REAL : DATA)[Math.floor(Math.random() * (type === "theme" ? REAL.length : DATA.length))];

        if (type === "classification") {
          qEl.textContent = "Is " + surahLabel(item) + " Makki or Madani?";
          const options = ["makki", "madani"];
          renderOptions(options.map((c) => ({ label: pillLabel(c), value: c })), item.classification);
        } else if (type === "verses") {
          qEl.textContent = "How many verses does " + surahLabel(item) + " have?";
          const distractors = sample([item.verses - 3, item.verses + 2, item.verses + 7].filter((v) => v > 0 && v !== item.verses), 3);
          const options = shuffle([item.verses].concat(distractors));
          renderOptions(options.map((v) => ({ label: String(v), value: v })), item.verses);
        } else if (type === "enname") {
          qEl.textContent = "What is the English name of Surah " + item.translit + " (" + item.ar + ")?";
          const distractors = sample(DATA.filter((d) => d.n !== item.n), 3);
          const options = shuffle([item].concat(distractors));
          renderOptions(options.map((o) => ({ label: o.en, value: o.n })), item.n);
        } else if (type === "theme") {
          qEl.textContent = "Which of these is a main theme of " + surahLabel(item) + "?";
          const wrongPool = allThemes.filter((t) => !item.themes.includes(t));
          const distractors = sample(wrongPool.length >= 3 ? wrongPool : allThemes, 3);
          const correctTheme = item.themes[Math.floor(Math.random() * item.themes.length)];
          const options = shuffle([correctTheme].concat(distractors));
          renderOptions(options.map((t) => ({ label: t, value: t })), correctTheme);
        }
      }

      function renderOptions(options, correctValue) {
        answerCheck = correctValue;
        optsEl.innerHTML = options.map((o, i) =>
          '<button class="qz-opt" data-i="' + i + '" type="button">' + escapeHTML(String(o.label)) + "</button>"
        ).join("");
        optsEl._values = options.map((o) => o.value);
      }

      optsEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".qz-opt");
        if (!btn) return;
        total++;
        const chosen = optsEl._values[parseInt(btn.getAttribute("data-i"), 10)];
        const correct = chosen === answerCheck;
        if (correct) { score++; feedbackEl.textContent = "Correct!"; feedbackEl.className = "qz-feedback is-correct"; }
        else { feedbackEl.textContent = "Not quite — try the next one."; feedbackEl.className = "qz-feedback is-wrong"; }
        scoreEl.textContent = score;
        totalEl.textContent = total;
        setTimeout(next, 3000);
      });
      next();
    })();

    switchTo("makki");
  }

  document.addEventListener("DOMContentLoaded", () => {
    initDirectory();
    initChapterDetail();
    initThemes();
    initQuizzes();
  });
})();
