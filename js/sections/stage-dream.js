/**
 * ============================================================================
 *  FUTURE DR. ಕಡ್ಡಿ 🦷
 *  Featured Doctor-ID photo card with lanyard swing & face-safe crop,
 *  typewriter glass-and-gold nameplate, 3-milestone Dream Journey timeline,
 *  interactive Rx birthday prescription pad, Kannada dream promise,
 *  interactive tooth ting & "doctor" stethoscope easter egg.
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

  function playSoftTing(app) {
    if (app.audio?.isMuted) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        app.audio?.playSfx?.("chime");
        return;
      }
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1318.5, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1975.5, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.09, ctx.currentTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.36);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.38);
      window.setTimeout(() => ctx.close?.(), 450);
    } catch {
      // Ignore WebAudio restrictions silently
    }
  }

  function populateToothAtmosphere(backdropEl, app) {
    if (!backdropEl || app.prefersReducedMotion || app.isLowEndDevice) return;
    const placements = [
      { left: "9%", top: "6%", kind: "tooth" },
      { left: "88%", top: "8%", kind: "sparkle" },
      { left: "14%", top: "18%", kind: "sparkle" },
      { left: "84%", top: "17%", kind: "tooth" },
      { left: "6%", top: "48%", kind: "sparkle" },
      { left: "92%", top: "54%", kind: "sparkle" }
    ];

    placements.forEach((pt, idx) => {
      const el = document.createElement("span");
      el.className = pt.kind === "tooth" ? "dr-tooth-glint" : "dr-bg-sparkle";
      el.style.left = pt.left;
      el.style.top = pt.top;
      el.style.setProperty("--dr-float-delay", `${(idx * 0.7).toFixed(2)}s`);
      el.style.setProperty("--dr-float-dur", `${(3.8 + (idx % 3) * 0.9).toFixed(2)}s`);
      if (pt.kind === "tooth") {
        el.innerHTML = `<svg viewBox="0 0 24 26" width="16" height="18" aria-hidden="true">
          <path d="M7.5 3C5 3 3.5 5 3.5 8c0 3.2 1.7 5.8 2.3 9.2.4 2.4.8 5.8 2.4 5.8 1.3 0 1.8-2.4 2.6-4.5.4-1 1-1.5 1.2-1.5s.8.5 1.2 1.5c.8 2.1 1.3 4.5 2.6 4.5 1.6 0 2-3.4 2.4-5.8.6-3.4 2.3-6 2.3-9.2 0-3-1.5-5-4-5-1.7 0-2.9.8-4.5.8S9.2 3 7.5 3z" fill="currentColor"/>
        </svg>`;
      }
      backdropEl.appendChild(el);
    });
  }

  function showDoctorStethoscopeEgg(messageText) {
    document.querySelector(".dr-easter-pill")?.remove();
    const pill = document.createElement("div");
    pill.className = "dr-easter-pill";
    pill.setAttribute("role", "status");
    pill.setAttribute("aria-live", "polite");
    pill.innerHTML = `
      <svg class="dr-stetho-svg" viewBox="0 0 28 28" width="22" height="22" aria-hidden="true">
        <path d="M8 4v6a6 6 0 0 0 12 0V4M8 4H6M20 4h2M14 16v3a4 4 0 0 0 8 0v-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="22" cy="15" r="2.2" fill="currentColor"/>
      </svg>
      <span class="dr-easter-text"></span>
    `;
    pill.querySelector(".dr-easter-text").textContent = messageText || "Dr. Kaddi is on duty 💖";
    document.body.appendChild(pill);
    window.requestAnimationFrame(() => pill.classList.add("is-visible"));
    window.setTimeout(() => {
      pill.classList.remove("is-visible");
      window.setTimeout(() => pill.remove(), 450);
    }, 3800);
  }

  window.BirthdayApp.stages.dream = {
    label: "Future Dr. ಕಡ್ಡಿ 🦷",

    mount(container, app) {
      const cfg = app.config;
      if (cfg.dreamEnabled === false) return false;

      const meta = cfg.dream || {};
      const statusMode = String(meta.dreamStatus || "dreaming").toLowerCase();
      const fullName = meta.herFullName || cfg.herFullName || "Niveditha V Gowda";
      const nameplateText = meta.nameplateText || `Dr. ${fullName}, BDS`;
      const primaryPhoto = typeof meta.dreamPhoto === "string" ? meta.dreamPhoto.trim() : "";
      const fallbackGalleryPhoto = Array.isArray(cfg.herGallery) && cfg.herGallery[0]?.file
        ? String(cfg.herGallery[0].file).trim()
        : "";
      const photoFocus = meta.dreamPhotoFocus || "50% 25%";
      const isReducedMotion = Boolean(app.prefersReducedMotion);

      let badgeHeaderText = meta.idBadgeTopLabel || "Future Dentist 🦷";
      if (!meta.idBadgeTopLabel) {
        if (statusMode === "studying") badgeHeaderText = "Dental Journey · Future BDS 🦷";
        if (statusMode === "future") badgeHeaderText = "Dr. Niveditha V Gowda 🦷";
      }

      const defaultMilestones = [
        { icon: "🎒", title: "Little ಕಡ್ಡಿ", desc: "A girl with big dreams", useThumb: true },
        { icon: "📚", title: "Working hard", desc: "Late nights, long days, never giving up" },
        { icon: "🦷", title: "Dr. ಕಡ್ಡಿ", desc: "Healing smiles, one patient at a time" }
      ];
      const milestones = Array.isArray(meta.journeyMilestones) && meta.journeyMilestones.length > 0
        ? meta.journeyMilestones
        : defaultMilestones;

      const rxLines = Array.isArray(meta.prescriptionLines) && meta.prescriptionLines.length > 0
        ? meta.prescriptionLines
        : [
            "Smile: at least 100 times a day",
            "Hugs: one long hug, twice daily",
            "Laughter: unlimited, no side effects",
            "Dumma: take daily, forever 😄"
          ];

      const thumbSrc =
        meta.journeyThumb ||
        (Array.isArray(cfg.thenNow) && cfg.thenNow[0]?.then) ||
        fallbackGalleryPhoto ||
        "";

      container.classList.add("dr-stage");
      container.innerHTML = `
        <div class="dr-depth-backdrop" aria-hidden="true"></div>

        <div class="stage-inner dr-inner">
          <header class="stage-header dr-header">
            <span class="stage-eyebrow"></span>
            <h2 class="stage-title dr-section-title"></h2>
            <div class="dr-header-divider">
              <span class="dr-divider-line" aria-hidden="true"></span>
              <button type="button" class="dr-tooth-btn" aria-label="Sparkle tooth icon">
                <svg class="dr-tooth-svg" viewBox="0 0 24 26" width="20" height="22" aria-hidden="true">
                  <path d="M7.5 3C5 3 3.5 5 3.5 8c0 3.2 1.7 5.8 2.3 9.2.4 2.4.8 5.8 2.4 5.8 1.3 0 1.8-2.4 2.6-4.5.4-1 1-1.5 1.2-1.5s.8.5 1.2 1.5c.8 2.1 1.3 4.5 2.6 4.5 1.6 0 2-3.4 2.4-5.8.6-3.4 2.3-6 2.3-9.2 0-3-1.5-5-4-5-1.7 0-2.9.8-4.5.8S9.2 3 7.5 3z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
                </svg>
                <span class="dr-tooth-burst" aria-hidden="true">✨</span>
              </button>
              <span class="dr-divider-line" aria-hidden="true"></span>
            </div>
            <p class="stage-subtitle dr-section-subtitle"></p>
          </header>

          <div class="dr-showcase-grid">
            <!-- 1. Featured Doctor ID Card -->
            <div class="dr-id-column">
              <div class="dr-id-swing-wrap">
                <div class="dr-lanyard-clip" aria-hidden="true">
                  <svg class="dr-lanyard-svg" viewBox="0 0 72 42" width="72" height="42">
                    <path d="M26 0 L32 22 L40 22 L46 0" fill="none" stroke="#ebd095" stroke-width="2" opacity="0.72"/>
                    <rect x="27" y="18" width="18" height="10" rx="4" fill="#171f3e" stroke="#ebd095" stroke-width="1.6"/>
                    <circle cx="36" cy="31" r="4.5" fill="none" stroke="#fff1cc" stroke-width="1.6"/>
                    <rect x="33" y="34" width="6" height="8" rx="2" fill="#ebd095"/>
                  </svg>
                </div>

                <article class="dr-id-badge">
                  <div class="dr-id-top-bar">
                    <span class="dr-id-top-label"></span>
                  </div>

                  <div class="dr-id-body">
                    <div class="dr-photo-stage-row">
                      <span class="dr-side-sparkle dr-side-sparkle--l" aria-hidden="true">✦</span>
                      <button type="button" class="dr-photo-trigger" aria-label="View photo fullscreen">
                        <div class="dr-photo-frame mysore-photo-wrap">
                          <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
                          <img loading="lazy" decoding="async" alt="" />
                          <span class="dr-develop-veil" aria-hidden="true"></span>
                        </div>
                      </button>
                      <span class="dr-side-sparkle dr-side-sparkle--r" aria-hidden="true">✦</span>
                    </div>

                    <div class="dr-id-identity">
                      <p class="dr-id-name"></p>
                      <p class="dr-id-code"></p>
                    </div>

                    <svg class="dr-barcode-svg" viewBox="0 0 180 26" width="180" height="26" aria-hidden="true">
                      <rect x="4" y="2" width="3" height="22" fill="currentColor" opacity="0.88"/>
                      <rect x="10" y="2" width="1.5" height="22" fill="currentColor" opacity="0.72"/>
                      <rect x="14" y="2" width="4" height="22" fill="currentColor" opacity="0.92"/>
                      <rect x="21" y="2" width="2" height="22" fill="currentColor" opacity="0.76"/>
                      <rect x="26" y="2" width="1.5" height="22" fill="currentColor" opacity="0.85"/>
                      <rect x="31" y="2" width="3.5" height="22" fill="currentColor" opacity="0.9"/>
                      <rect x="38" y="2" width="1.5" height="22" fill="currentColor" opacity="0.7"/>
                      <rect x="43" y="2" width="2.5" height="22" fill="currentColor" opacity="0.86"/>
                      <rect x="49" y="2" width="4" height="22" fill="currentColor" opacity="0.95"/>
                      <rect x="56" y="2" width="1.5" height="22" fill="currentColor" opacity="0.75"/>
                      <rect x="61" y="2" width="3" height="22" fill="currentColor" opacity="0.88"/>
                      <rect x="67" y="2" width="2" height="22" fill="currentColor" opacity="0.78"/>
                      <rect x="73" y="2" width="4.5" height="22" fill="currentColor" opacity="0.92"/>
                      <rect x="81" y="2" width="1.5" height="22" fill="currentColor" opacity="0.74"/>
                      <rect x="86" y="2" width="2.5" height="22" fill="currentColor" opacity="0.86"/>
                      <rect x="92" y="2" width="3.5" height="22" fill="currentColor" opacity="0.92"/>
                      <rect x="99" y="2" width="1.5" height="22" fill="currentColor" opacity="0.72"/>
                      <rect x="104" y="2" width="4" height="22" fill="currentColor" opacity="0.9"/>
                      <rect x="111" y="2" width="2" height="22" fill="currentColor" opacity="0.78"/>
                      <rect x="116" y="2" width="3" height="22" fill="currentColor" opacity="0.86"/>
                      <rect x="122" y="2" width="1.5" height="22" fill="currentColor" opacity="0.75"/>
                      <rect x="127" y="2" width="4.5" height="22" fill="currentColor" opacity="0.94"/>
                      <rect x="135" y="2" width="2" height="22" fill="currentColor" opacity="0.76"/>
                      <rect x="140" y="2" width="3" height="22" fill="currentColor" opacity="0.88"/>
                      <rect x="146" y="2" width="1.5" height="22" fill="currentColor" opacity="0.72"/>
                      <rect x="151" y="2" width="4" height="22" fill="currentColor" opacity="0.9"/>
                      <rect x="158" y="2" width="2.5" height="22" fill="currentColor" opacity="0.82"/>
                      <rect x="164" y="2" width="1.5" height="22" fill="currentColor" opacity="0.74"/>
                      <rect x="169" y="2" width="3.5" height="22" fill="currentColor" opacity="0.92"/>
                    </svg>
                  </div>
                </article>
              </div>

              <div class="dr-id-caption-block">
                <p class="dr-id-caption"></p>
                <svg class="dr-caption-underline" viewBox="0 0 180 12" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 7 Q 60 2, 118 7 T 176 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
                </svg>
              </div>
            </div>

            <!-- Right / Sequential Column: Nameplate -> Dream Journey -> Prescription -->
            <div class="dr-details-column">
              <!-- 2. The Nameplate -->
              <section class="dr-nameplate-card glass-card" aria-label="Doctor nameplate">
                <div class="dr-nameplate-plate">
                  <span class="dr-nameplate-sheen" aria-hidden="true"></span>
                  <p class="dr-nameplate-title" aria-live="polite"></p>
                </div>
                <p class="dr-nameplate-sub"></p>
              </section>

              <!-- 3. The Dream Journey -->
              <section class="dr-journey-card glass-card" aria-label="Dream journey">
                <div class="dr-journey-timeline">
                  <div class="dr-journey-line-bg" aria-hidden="true">
                    <span class="dr-journey-line-fill"></span>
                  </div>
                </div>
              </section>

              <!-- 4. Birthday Prescription Card -->
              <section class="dr-rx-card" aria-label="Birthday prescription">
                <button type="button" class="dr-rx-header-btn" aria-expanded="false">
                  <span class="dr-rx-header-title"></span>
                  <span class="dr-rx-patient-row">
                    <span class="dr-rx-patient"></span>
                    <span class="dr-rx-hint"></span>
                  </span>
                </button>
                <div class="dr-rx-body is-hidden">
                  <ul class="dr-rx-list"></ul>
                  <p class="dr-rx-signed"></p>
                </div>
              </section>
            </div>
          </div>

          <!-- 5. Closing Promise & Kannada Line -->
          <div class="dr-closing-wrap">
            <p class="dr-closing-line"></p>
            <p class="dr-kannada-line" lang="kn"></p>
            <p class="dr-kannada-meaning"></p>
          </div>
        </div>
      `;

      const backdropEl = container.querySelector(".dr-depth-backdrop");
      const headerEl = container.querySelector(".dr-header");
      const eyebrowEl = container.querySelector(".stage-eyebrow");
      const titleEl = container.querySelector(".dr-section-title");
      const toothBtn = container.querySelector(".dr-tooth-btn");
      const subtitleEl = container.querySelector(".dr-section-subtitle");
      const idColumnEl = container.querySelector(".dr-id-column");
      const idSwingWrapEl = container.querySelector(".dr-id-swing-wrap");
      const idTopLabelEl = container.querySelector(".dr-id-top-label");
      const photoTriggerBtn = container.querySelector(".dr-photo-trigger");
      const photoFrameEl = container.querySelector(".dr-photo-frame");
      const photoImg = photoFrameEl.querySelector("img");
      const developVeilEl = photoFrameEl.querySelector(".dr-develop-veil");
      const idNameEl = container.querySelector(".dr-id-name");
      const idCodeEl = container.querySelector(".dr-id-code");
      const idCaptionEl = container.querySelector(".dr-id-caption");
      const nameplateCardEl = container.querySelector(".dr-nameplate-card");
      const nameplateTitleEl = container.querySelector(".dr-nameplate-title");
      const nameplateSubEl = container.querySelector(".dr-nameplate-sub");
      const journeyCardEl = container.querySelector(".dr-journey-card");
      const journeyTimelineEl = container.querySelector(".dr-journey-timeline");
      const rxCardEl = container.querySelector(".dr-rx-card");
      const rxHeaderBtn = container.querySelector(".dr-rx-header-btn");
      const rxTitleEl = container.querySelector(".dr-rx-header-title");
      const rxPatientEl = container.querySelector(".dr-rx-patient");
      const rxHintEl = container.querySelector(".dr-rx-hint");
      const rxBodyEl = container.querySelector(".dr-rx-body");
      const rxListEl = container.querySelector(".dr-rx-list");
      const rxSignedEl = container.querySelector(".dr-rx-signed");
      const closingWrapEl = container.querySelector(".dr-closing-wrap");
      const closingLineEl = container.querySelector(".dr-closing-line");
      const kannadaLineEl = container.querySelector(".dr-kannada-line");
      const kannadaMeaningEl = container.querySelector(".dr-kannada-meaning");

      populateToothAtmosphere(backdropEl, app);

      eyebrowEl.textContent = meta.eyebrow || "Chapter IV · Her Dream";
      renderTitleWithPreservedEmojis(titleEl, meta.dreamTitle || "Future Dr. ಕಡ್ಡಿ 🦷");
      subtitleEl.textContent =
        meta.dreamSubtitle ||
        "The girl with the brightest smile will make a thousand others smile too.";

      // Tooth icon tap sparkle + soft ting
      toothBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        toothBtn.classList.remove("is-sparkling");
        void toothBtn.offsetWidth;
        toothBtn.classList.add("is-sparkling");
        playSoftTing(app);
      });

      // Populate ID Card
      idTopLabelEl.textContent = badgeHeaderText;
      idNameEl.textContent = nameplateText;
      idCodeEl.textContent = meta.idCodeText || "ID: ಕಡ್ಡಿ-0912";
      const idCaptionText = meta.idCaption || "The smile that will make the whole world smile.";
      idCaptionEl.textContent = idCaptionText;

      let activePhotoSrc = primaryPhoto || fallbackGalleryPhoto;
      let triedFallback = !primaryPhoto;

      const setDevelopVeilPhoto = (src) => {
        if (developVeilEl && src) {
          developVeilEl.style.backgroundImage = `url("${src}")`;
        }
      };

      if (!activePhotoSrc) {
        console.warn("[BirthdayApp] Missing dreamPhoto and herGallery fallback in Future Dr. ಕಡ್ಡಿ. Hiding ID card.");
        idColumnEl.classList.add("is-hidden");
      } else {
        photoImg.src = activePhotoSrc;
        photoImg.alt = idCaptionText;
        setDevelopVeilPhoto(activePhotoSrc);
        app.utils.applySmartPhotoFocus(photoImg, photoFocus, {
          wrapEl: photoFrameEl,
          containIfClipped: true
        });

        photoImg.addEventListener("error", () => {
          if (!triedFallback && fallbackGalleryPhoto && fallbackGalleryPhoto !== activePhotoSrc) {
            triedFallback = true;
            console.warn(
              `[BirthdayApp] Missing dreamPhoto "${activePhotoSrc}". Falling back to first herGallery photo "${fallbackGalleryPhoto}".`
            );
            activePhotoSrc = fallbackGalleryPhoto;
            photoImg.src = activePhotoSrc;
            setDevelopVeilPhoto(activePhotoSrc);
            app.utils.applySmartPhotoFocus(photoImg, cfg.herGallery?.[0]?.focus || photoFocus, {
              wrapEl: photoFrameEl,
              containIfClipped: true
            });
          } else {
            console.warn(
              `[BirthdayApp] Could not load photo "${activePhotoSrc}" for Future Dr. ಕಡ್ಡಿ. Hiding ID card.`
            );
            idColumnEl.classList.add("is-hidden");
          }
        });

        photoTriggerBtn.addEventListener("click", () => {
          app.utils.vibrate?.(10);
          if (!activePhotoSrc) return;
          app.utils.openPhotoLightbox([{ src: activePhotoSrc, caption: idCaptionText }], 0);
        });
      }

      // Populate Nameplate
      nameplateSubEl.textContent = meta.nameplateSubtitle || "Reserved for the future. I'm already so proud.";
      let nameplateTyped = false;
      const runNameplateReveal = () => {
        if (nameplateTyped) return;
        nameplateTyped = true;
        if (isReducedMotion) {
          nameplateTitleEl.textContent = nameplateText;
          nameplateCardEl.classList.add("is-typed");
          return;
        }
        nameplateTitleEl.textContent = "";
        let charIdx = 0;
        const typeTimer = window.setInterval(() => {
          charIdx += 1;
          nameplateTitleEl.textContent = nameplateText.slice(0, charIdx);
          if (charIdx >= nameplateText.length) {
            window.clearInterval(typeTimer);
            nameplateCardEl.classList.add("is-typed");
          }
        }, 42);
      };

      // Populate 3-milestone Dream Journey
      const milestoneEls = [];
      milestones.forEach((step, idx) => {
        const row = document.createElement("div");
        row.className = "dr-journey-step";
        row.style.setProperty("--dr-step-delay", `${idx * 240}ms`);

        const dotContent = step.useThumb && thumbSrc
          ? `<span class="dr-step-dot has-thumb"><img loading="lazy" decoding="async" alt="" /></span>`
          : `<span class="dr-step-dot"><span aria-hidden="true">${step.icon || "✨"}</span></span>`;

        row.innerHTML = `
          ${dotContent}
          <div class="dr-step-copy">
            <h3 class="dr-step-title"></h3>
            <p class="dr-step-desc"></p>
          </div>
        `;
        row.querySelector(".dr-step-title").textContent = `${step.icon && !step.useThumb ? "" : `${step.icon || ""} `}${step.title || ""}`.trim();
        row.querySelector(".dr-step-desc").textContent = step.desc || "";

        if (step.useThumb && thumbSrc) {
          const dotSpan = row.querySelector(".dr-step-dot");
          const thumbImg = dotSpan.querySelector("img");
          thumbImg.src = thumbSrc;
          thumbImg.alt = step.title || "Little ಕಡ್ಡಿ";
          thumbImg.addEventListener(
            "error",
            () => {
              dotSpan.classList.remove("has-thumb");
              dotSpan.innerHTML = `<span aria-hidden="true">${step.icon || "🎒"}</span>`;
            },
            { once: true }
          );
        }

        journeyTimelineEl.appendChild(row);
        milestoneEls.push(row);
      });

      // Populate Rx Prescription Pad
      rxTitleEl.textContent = meta.prescriptionHeader || "Dr. ಕಡ್ಡಿ's Birthday Prescription ℞";
      rxPatientEl.textContent = meta.prescriptionPatient || "Patient: Dumma";
      rxHintEl.textContent = meta.prescriptionTapHint || "Tap to unfold prescription ℞";
      rxSignedEl.textContent = meta.prescriptionSigned || "Prescribed with love by Dumma";

      rxLines.forEach((lineText, idx) => {
        const li = document.createElement("li");
        li.className = "dr-rx-item";
        li.style.setProperty("--dr-rx-delay", `${idx * 120}ms`);
        li.innerHTML = `<span class="dr-rx-symbol" aria-hidden="true">℞</span><span class="dr-rx-text"></span>`;
        li.querySelector(".dr-rx-text").textContent = lineText;
        rxListEl.appendChild(li);
      });

      rxHeaderBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        const opening = rxBodyEl.classList.contains("is-hidden");
        rxBodyEl.classList.toggle("is-hidden", !opening);
        rxCardEl.classList.toggle("is-unfolded", opening);
        rxHeaderBtn.setAttribute("aria-expanded", String(opening));
        if (opening) playSoftTing(app);
      });

      // Closing promise + Kannada line
      closingLineEl.textContent =
        meta.closingLine || "Whatever you become, I'll be your biggest fan, and your first patient 😄.";
      kannadaLineEl.textContent = meta.kannadaLine || "ನಿನ್ನ ಕನಸು ನನ್ನ ಕನಸು";
      kannadaMeaningEl.textContent = `"${meta.kannadaMeaning || "Your dream is my dream"}"`;

      // Reveal & Scroll observers
      if (isReducedMotion || !("IntersectionObserver" in window)) {
        headerEl.classList.add("is-revealed", "is-visible");
        idColumnEl.classList.add("is-revealed");
        idSwingWrapEl.classList.add("is-revealed");
        runNameplateReveal();
        journeyCardEl.classList.add("is-revealed");
        milestoneEls.forEach((el) => el.classList.add("is-lit"));
        rxCardEl.classList.add("is-revealed");
        closingWrapEl.classList.add("is-revealed");
      } else {
        const revObs = new IntersectionObserver(
          (obsEntries) => {
            obsEntries.forEach((obsEntry) => {
              if (!obsEntry.isIntersecting) return;
              const target = obsEntry.target;
              target.classList.add("is-revealed", "is-visible");
              if (target === idColumnEl) {
                idSwingWrapEl.classList.add("is-revealed");
              } else if (target === nameplateCardEl) {
                runNameplateReveal();
              } else if (target === journeyCardEl) {
                milestoneEls.forEach((el) => el.classList.add("is-lit"));
              }
              revObs.unobserve(target);
            });
          },
          { threshold: 0.18 }
        );

        [headerEl, idColumnEl, nameplateCardEl, journeyCardEl, rxCardEl, closingWrapEl].forEach((el) =>
          revObs.observe(el)
        );
      }

      // Easter egg: typing "doctor" floats stethoscope + "Dr. Kaddi is on duty 💖"
      const easterKey = String(meta.easterKeyword || "doctor").trim().toLowerCase();
      if (easterKey) {
        let keyBuf = "";
        window.addEventListener("keydown", (e) => {
          if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
          if (e.key.length === 1) {
            keyBuf = (keyBuf + e.key.toLowerCase()).slice(-easterKey.length);
            if (keyBuf === easterKey) {
              keyBuf = "";
              playSoftTing(app);
              showDoctorStethoscopeEgg(meta.easterToast || "Dr. Kaddi is on duty 💖");
            }
          }
        });
      }

      return true;
    }
  };
})();
