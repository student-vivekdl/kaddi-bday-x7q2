/**
 * ============================================================================
 *  DUMMA'S KAVITE: "ಕಡ್ಡಿಗಾಗಿ ನನ್ನ ಕವಿತೆ 💌"
 *  Parchment glass stanza with line-by-line ink bloom, Kannada/English toggle,
 *  swipeable single-line verse cards, and optional audio recitation.
 * ============================================================================
 */
(function () {
  "use strict";

  function renderTitleWithPreservedEmojis(targetEl, titleText) {
    if (!targetEl) return;
    targetEl.textContent = "";
    const text = String(titleText || "");
    const emojiRegex = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/gu;
    let lastIdx = 0;
    let match;
    while ((match = emojiRegex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        targetEl.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
      }
      const emojiSpan = document.createElement("span");
      emojiSpan.className = "stage-title-emoji";
      emojiSpan.textContent = match[0];
      targetEl.appendChild(emojiSpan);
      lastIdx = emojiRegex.lastIndex;
    }
    if (lastIdx < text.length) {
      targetEl.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
  }

  window.BirthdayApp.stages.kavite = {
    label: "ಕವಿತೆ 💌",

    mount(container, app) {
      const rootCfg = app.config;
      if (rootCfg.kaviteEnabled === false) return false;
      const cfg = rootCfg.kavite;
      if (!cfg) return false;

      const mainLines = Array.isArray(cfg.mainPoem) ? cfg.mainPoem : [];
      const singleVerses = Array.isArray(cfg.verses) ? cfg.verses : [];

      container.innerHTML = `
        <div class="stage-inner kavite-inner">
          <header class="stage-header reveal-up">
            <div class="kavite-diya-top">${app.utils.createDiyaMarkup("kavite-diya")}</div>
            <span class="stage-eyebrow"></span>
            <h2 class="stage-title kavite-title" lang="kn"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="kavite-controls reveal-up">
            <button type="button" class="btn-secondary kavite-lang-toggle" aria-pressed="false"></button>
            <button type="button" class="btn-secondary kavite-audio-btn is-hidden" aria-pressed="false"></button>
          </div>

          <article class="kavite-parchment parchment-glass glass-card reveal-up">
            <div class="kavite-stanza" aria-label="Main Kannada Poem"></div>

            <div class="kavite-gold-divider" aria-hidden="true">
              <span class="kavite-divider-line"></span>
              <span class="kavite-divider-lotus">✦</span>
              <span class="kavite-divider-line"></span>
            </div>

            <div class="kavite-carousel-section">
              <p class="kavite-verses-eyebrow"></p>
              <div class="kavite-carousel-viewport" tabindex="0" aria-roledescription="carousel" aria-label="Single-line Kannada verses">
                <div class="kavite-carousel-track"></div>
              </div>
              <div class="kavite-carousel-controls">
                <button type="button" class="kavite-nav-btn kavite-prev-btn" aria-label="Previous verse">‹</button>
                <div class="kavite-dots" role="tablist" aria-label="Choose verse"></div>
                <button type="button" class="kavite-nav-btn kavite-next-btn" aria-label="Next verse">›</button>
              </div>
            </div>

            <footer class="kavite-signoff">
              <p class="kavite-signoff-kn" lang="kn"></p>
              <p class="kavite-signoff-en"></p>
            </footer>
          </article>
        </div>
      `;

      container.querySelector(".stage-eyebrow").textContent =
        cfg.eyebrow || "Chapter IV · Written From My Heart";
      renderTitleWithPreservedEmojis(
        container.querySelector(".kavite-title"),
        cfg.sectionTitle || "ಕಡ್ಡಿಗಾಗಿ ನನ್ನ ಕವಿತೆ 💌"
      );
      container.querySelector(".stage-subtitle").textContent =
        cfg.sectionSubtitle || "A poem for you, from Dumma";

      const parchmentEl = container.querySelector(".kavite-parchment");
      const stanzaEl = container.querySelector(".kavite-stanza");
      const langToggleBtn = container.querySelector(".kavite-lang-toggle");
      const audioBtn = container.querySelector(".kavite-audio-btn");
      const versesEyebrow = container.querySelector(".kavite-verses-eyebrow");
      const viewportEl = container.querySelector(".kavite-carousel-viewport");
      const trackEl = container.querySelector(".kavite-carousel-track");
      const dotsEl = container.querySelector(".kavite-dots");
      const prevBtn = container.querySelector(".kavite-prev-btn");
      const nextBtn = container.querySelector(".kavite-next-btn");
      const signOffKn = container.querySelector(".kavite-signoff-kn");
      const signOffEn = container.querySelector(".kavite-signoff-en");

      versesEyebrow.textContent = cfg.versesHeading || "One-Line Verses From My Heart";
      signOffKn.textContent = cfg.signOff?.kannada || "- ನಿನ್ನ ಡುಮ್ಮ";
      signOffEn.textContent = cfg.signOff?.english || "Yours, Dumma";

      // 1) Render main poem lines with staggered ink-bloom delays
      mainLines.forEach((line, idx) => {
        const lineWrap = document.createElement("div");
        lineWrap.className = "kavite-stanza-line";
        lineWrap.style.setProperty("--kavite-delay", `${idx * 680}ms`);

        const knEl = document.createElement("p");
        knEl.className = "kavite-kannada";
        knEl.lang = "kn";
        knEl.textContent = line.kannada || "";

        const enEl = document.createElement("p");
        enEl.className = "kavite-english";
        enEl.textContent = line.english || "";

        lineWrap.appendChild(knEl);
        if (line.english) lineWrap.appendChild(enEl);
        stanzaEl.appendChild(lineWrap);
      });

      // Play once on scroll via IntersectionObserver
      if (app.prefersReducedMotion || !("IntersectionObserver" in window)) {
        stanzaEl.classList.add("is-bloom-visible");
      } else {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                stanzaEl.classList.add("is-bloom-visible");
                io.disconnect();
              }
            });
          },
          { threshold: 0.2 }
        );
        io.observe(stanzaEl);
      }

      // 2) Single-line verses swipeable carousel
      let activeIndex = 0;
      const dotButtons = [];

      const updateCarousel = () => {
        if (singleVerses.length === 0) return;
        trackEl.style.transform = `translate3d(-${activeIndex * 100}%, 0, 0)`;
        dotButtons.forEach((dotBtn, i) => {
          const isActive = i === activeIndex;
          dotBtn.classList.toggle("is-active", isActive);
          dotBtn.setAttribute("aria-selected", String(isActive));
        });
      };

      const goTo = (nextIdx) => {
        if (singleVerses.length === 0) return;
        activeIndex = ((nextIdx % singleVerses.length) + singleVerses.length) % singleVerses.length;
        updateCarousel();
      };

      singleVerses.forEach((verse, idx) => {
        const slide = document.createElement("div");
        slide.className = "kavite-verse-slide";

        const card = document.createElement("div");
        card.className = "kavite-verse-card";

        const kn = document.createElement("p");
        kn.className = "kavite-kannada kavite-verse-kn";
        kn.lang = "kn";
        kn.textContent = verse.kannada || "";

        const en = document.createElement("p");
        en.className = "kavite-english kavite-verse-en";
        en.textContent = verse.english || "";

        card.appendChild(kn);
        if (verse.english) card.appendChild(en);
        slide.appendChild(card);
        trackEl.appendChild(slide);

        const dotBtn = document.createElement("button");
        dotBtn.type = "button";
        dotBtn.className = "kavite-dot-btn";
        dotBtn.setAttribute("role", "tab");
        dotBtn.setAttribute("aria-label", `Verse ${idx + 1} of ${singleVerses.length}`);
        dotBtn.innerHTML = `<span class="kavite-dot-pip" aria-hidden="true"></span>`;
        dotBtn.addEventListener("click", () => {
          app.utils.vibrate?.(10);
          goTo(idx);
        });
        dotsEl.appendChild(dotBtn);
        dotButtons.push(dotBtn);
      });

      if (singleVerses.length <= 1) {
        container.querySelector(".kavite-carousel-controls").style.display = "none";
      } else {
        prevBtn.addEventListener("click", () => {
          app.utils.vibrate?.(10);
          goTo(activeIndex - 1);
        });
        nextBtn.addEventListener("click", () => {
          app.utils.vibrate?.(10);
          goTo(activeIndex + 1);
        });

        let touchStartX = 0;
        let touchStartY = 0;
        viewportEl.addEventListener(
          "touchstart",
          (e) => {
            touchStartX = e.changedTouches[0].clientX;
            touchStartY = e.changedTouches[0].clientY;
          },
          { passive: true }
        );
        viewportEl.addEventListener(
          "touchend",
          (e) => {
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
              app.utils.vibrate?.(10);
              goTo(dx < 0 ? activeIndex + 1 : activeIndex - 1);
            }
          },
          { passive: true }
        );

        viewportEl.addEventListener("keydown", (e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            goTo(activeIndex + 1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            goTo(activeIndex - 1);
          }
        });
      }
      updateCarousel();

      // 3) Read in English / Kannada only toggle
      let kannadaOnly = false;
      const syncLangToggle = () => {
        parchmentEl.classList.toggle("is-kannada-only", kannadaOnly);
        langToggleBtn.setAttribute("aria-pressed", String(kannadaOnly));
        langToggleBtn.textContent = kannadaOnly
          ? cfg.toggleShowEnglishLabel || "Read in English"
          : cfg.toggleKannadaOnlyLabel || "Kannada only";
      };
      syncLangToggle();

      langToggleBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        kannadaOnly = !kannadaOnly;
        syncLangToggle();
      });

      // 4) Optional spoken audio recitation (assets/kavite.mp3)
      const audioSrc = typeof cfg.audioSrc === "string" ? cfg.audioSrc.trim() : "";
      if (audioSrc && window.location.protocol !== "file:") {
        fetch(audioSrc, { method: "HEAD" })
          .then((res) => {
            if (!res.ok) return;
            const poemAudio = new Audio(audioSrc);
            poemAudio.preload = "metadata";

            const syncAudioUI = (playing) => {
              audioBtn.setAttribute("aria-pressed", String(playing));
              audioBtn.textContent = playing
                ? cfg.audioPauseLabel || "Pause reading ⏸"
                : cfg.audioPlayLabel || "Listen to Dumma read it ▶";
            };
            syncAudioUI(false);
            audioBtn.classList.remove("is-hidden");

            poemAudio.addEventListener("play", () => {
              syncAudioUI(true);
              app.audio?.duck?.(true);
            });
            poemAudio.addEventListener("pause", () => {
              syncAudioUI(false);
              app.audio?.duck?.(false);
            });
            poemAudio.addEventListener("ended", () => {
              syncAudioUI(false);
              app.audio?.duck?.(false);
            });
            poemAudio.addEventListener("error", () => {
              audioBtn.classList.add("is-hidden");
              app.audio?.duck?.(false);
            });

            audioBtn.addEventListener("click", () => {
              app.utils.vibrate?.(10);
              if (poemAudio.paused) {
                poemAudio.play().catch(() => {});
              } else {
                poemAudio.pause();
              }
            });
          })
          .catch(() => {
            // Optional audio missing — keep hidden silently
          });
      }

      return true;
    }
  };
})();
