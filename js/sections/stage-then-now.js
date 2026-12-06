/**
 * ============================================================================
 *  THEN & NOW: "From little ಕಡ್ಡಿ to my ಕಡ್ಡಿ"
 *  Auto-paired childhood & present photos with 3 configurable transitions
 *  ("slider" | "morph" | "flip"), FaceDetector-safe cropping + contain blur
 *  fallback, growing-up timeline strip with travelling heart, draw-in pink
 *  captions, and sequential THEN/NOW comparison lightbox.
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

  function populatePetals(backdropEl, app) {
    if (!backdropEl || app.prefersReducedMotion || app.isLowEndDevice) return;
    const count = 7;
    for (let i = 0; i < count; i += 1) {
      const petal = document.createElement("span");
      petal.className = i % 2 === 0 ? "tn-petal is-rose" : "tn-petal is-jasmine";
      petal.style.left = `${(7 + ((i * 15) % 86)).toFixed(1)}%`;
      petal.style.setProperty("--tn-petal-delay", `${(i * 1.8).toFixed(2)}s`);
      petal.style.setProperty("--tn-petal-dur", `${(13 + (i % 4) * 2.5).toFixed(1)}s`);
      petal.style.setProperty("--tn-petal-drift", `${i % 2 === 0 ? 28 : -26}px`);
      backdropEl.appendChild(petal);
    }
  }

  function createPhotoLayer(src, altText, className, isVintage) {
    const layer = document.createElement("div");
    layer.className = `tn-media-layer ${className}`;
    layer.innerHTML = `<div class="mysore-photo-blur-bg" aria-hidden="true"></div><img loading="lazy" decoding="async" alt="" />`;
    const img = layer.querySelector("img");
    img.src = src;
    img.alt = altText;
    if (isVintage) {
      img.classList.add("is-vintage");
    }
    return { layer, img };
  }

  window.BirthdayApp.stages.thenNow = {
    label: "Then & Now 🌷",

    mount(container, app) {
      const cfg = app.config;
      if (cfg.thenNowEnabled === false) return false;

      const rawList = Array.isArray(cfg.thenNow) ? cfg.thenNow : [];
      const validRaw = rawList.filter(
        (item) => item && typeof item.then === "string" && item.then.trim().length > 0
      );
      if (validRaw.length === 0) return false;

      const meta = cfg.thenNowMeta || {};
      const rawMode = String(meta.transitionMode || "slider").trim().toLowerCase();
      const transitionMode = ["slider", "morph", "flip"].includes(rawMode) ? rawMode : "slider";
      const vintageThen = Boolean(meta.vintageThen);
      const showAges = Boolean(meta.showAges);
      const nowLabel = meta.nowBadgeLabel || "Now, 19";
      const isReducedMotion = Boolean(app.prefersReducedMotion);

      container.classList.add("tn-stage");
      container.innerHTML = `
        <div class="tn-depth-backdrop" aria-hidden="true"></div>

        <div class="stage-inner tn-inner">
          <header class="stage-header tn-header">
            <span class="stage-eyebrow"></span>
            <h2 class="stage-title tn-section-title"></h2>
            <div class="tn-header-divider" aria-hidden="true">
              <span class="tn-divider-line"></span>
              <svg class="tn-divider-heart" viewBox="0 0 24 24" width="17" height="17">
                <path d="M12 20.6C11.4 20.1 3.5 13.7 3.5 8.5 3.5 5.4 5.9 3 9 3c1.8 0 3.3.9 4 2.2C13.7 3.9 15.2 3 17 3c3.1 0 5.5 2.4 5.5 5.5 0 5.2-7.9 11.6-8.5 12.1L12 20.6z" fill="currentColor"/>
              </svg>
              <span class="tn-divider-line"></span>
            </div>
            <p class="stage-subtitle tn-section-subtitle"></p>
          </header>

          <div class="tn-pairs-grid" role="list"></div>

          <section class="tn-strip-section" aria-label="Growing up timeline">
            <div class="tn-strip-viewport">
              <div class="tn-strip-track">
                <div class="tn-strip-line" aria-hidden="true"></div>
                <span class="tn-strip-heart" aria-hidden="true">💖</span>
              </div>
            </div>
          </section>

          <div class="tn-closing-wrap">
            <p class="tn-closing-line">
              <span class="tn-closing-text"></span>
              <span class="tn-closing-heart" aria-hidden="true">💖</span>
            </p>
            <p class="tn-kannada-line" lang="kn"></p>
            <p class="tn-kannada-meaning"></p>
          </div>
        </div>
      `;

      const backdropEl = container.querySelector(".tn-depth-backdrop");
      const headerEl = container.querySelector(".tn-header");
      const eyebrowEl = container.querySelector(".stage-eyebrow");
      const titleEl = container.querySelector(".tn-section-title");
      const subtitleEl = container.querySelector(".tn-section-subtitle");
      const gridEl = container.querySelector(".tn-pairs-grid");
      const stripViewportEl = container.querySelector(".tn-strip-viewport");
      const stripTrackEl = container.querySelector(".tn-strip-track");
      const stripHeartEl = container.querySelector(".tn-strip-heart");
      const closingWrapEl = container.querySelector(".tn-closing-wrap");
      const closingTextEl = container.querySelector(".tn-closing-text");
      const closingHeartEl = container.querySelector(".tn-closing-heart");
      const kannadaLineEl = container.querySelector(".tn-kannada-line");
      const kannadaMeaningEl = container.querySelector(".tn-kannada-meaning");

      populatePetals(backdropEl, app);

      eyebrowEl.textContent = meta.eyebrow || "Chapter IV · Growing With You";
      renderTitleWithPreservedEmojis(titleEl, meta.sectionTitle || "From little ಕಡ್ಡಿ to my ಕಡ್ಡಿ");
      subtitleEl.textContent =
        meta.sectionSubtitle || "I wish I had known you then. I'm so grateful I know you now.";

      const closingRaw = meta.closingLine || "Every version of you is my favorite. 💖";
      const closingCleaned = closingRaw.replace(/\s*💖\s*$/u, "").trim();
      closingTextEl.textContent = closingCleaned;
      closingHeartEl.textContent = "💖";
      kannadaLineEl.textContent = meta.kannadaLine || "ನೀನು ಹೇಗೆ ಬೆಳೆದರೂ ನನಗೆ ನನ್ನ ಕಡ್ಡಿ";
      kannadaMeaningEl.textContent = `"${meta.kannadaMeaning || "However you grow, you are my Kaddi"}"`;

      const activePairs = [];
      let stripNodes = [];
      let activePairIdx = 0;

      const buildLightboxSlides = () => {
        const slides = [];
        activePairs.forEach((pair) => {
          pair.thenSlideIdx = slides.length;
          slides.push({
            src: pair.thenSrc,
            badge: showAges ? pair.age : "",
            caption: pair.caption,
            alt: showAges ? `${pair.age} — ${pair.caption}` : pair.caption
          });
          if (pair.hasNow && pair.nowSrc) {
            pair.nowSlideIdx = slides.length;
            slides.push({
              src: pair.nowSrc,
              badge: showAges ? nowLabel : "",
              caption: pair.caption,
              alt: showAges ? `${nowLabel} — ${pair.caption}` : pair.caption
            });
          } else {
            pair.nowSlideIdx = pair.thenSlideIdx;
          }
        });
        return slides;
      };

      const openThenNowLightbox = (startSlideIdx = 0) => {
        const slides = buildLightboxSlides();
        if (slides.length === 0) return;

        let currentIdx = ((startSlideIdx % slides.length) + slides.length) % slides.length;

        const shell = document.createElement("div");
        shell.className = "lightbox-shell tn-lightbox-shell";
        shell.innerHTML = `
          <div class="lightbox-stage tn-lb-stage">
            <img class="lightbox-img tn-lb-img" alt="" draggable="false" />
          </div>
          ${showAges ? '<p class="tn-lb-badge-wrap"><span class="tn-age-chip tn-chip-then tn-lb-badge"></span></p>' : ""}
          <p class="lightbox-caption tn-lb-caption"></p>
          <div class="lightbox-controls">
            <button type="button" class="lightbox-nav-btn tn-lb-prev" aria-label="Previous photo">‹</button>
            <span class="lightbox-counter tn-lb-counter"></span>
            <button type="button" class="lightbox-nav-btn tn-lb-next" aria-label="Next photo">›</button>
          </div>
        `;

        const stageEl = shell.querySelector(".tn-lb-stage");
        const imgEl = shell.querySelector(".tn-lb-img");
        const badgeEl = shell.querySelector(".tn-lb-badge");
        const capEl = shell.querySelector(".tn-lb-caption");
        const counterEl = shell.querySelector(".tn-lb-counter");
        const prevBtn = shell.querySelector(".tn-lb-prev");
        const nextBtn = shell.querySelector(".tn-lb-next");

        const renderSlide = (idx) => {
          currentIdx = ((idx % slides.length) + slides.length) % slides.length;
          const item = slides[currentIdx];
          imgEl.src = item.src;
          imgEl.alt = item.alt || "Photo of Niveditha";
          if (badgeEl) badgeEl.textContent = item.badge || "";
          capEl.textContent = item.caption;
          counterEl.textContent = `${currentIdx + 1} of ${slides.length}`;
        };

        renderSlide(currentIdx);

        prevBtn.addEventListener("click", () => renderSlide(currentIdx - 1));
        nextBtn.addEventListener("click", () => renderSlide(currentIdx + 1));

        let touchStartX = 0;
        let touchStartY = 0;
        stageEl.addEventListener(
          "touchstart",
          (e) => {
            if (e.touches.length === 1) {
              touchStartX = e.touches[0].clientX;
              touchStartY = e.touches[0].clientY;
            }
          },
          { passive: true }
        );

        stageEl.addEventListener(
          "touchend",
          (e) => {
            if (e.changedTouches.length !== 1) return;
            const dx = e.changedTouches[0].clientX - touchStartX;
            const dy = e.changedTouches[0].clientY - touchStartY;
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.15) {
              renderSlide(dx < 0 ? currentIdx + 1 : currentIdx - 1);
            }
          },
          { passive: true }
        );

        const onKey = (e) => {
          if (!document.body.contains(shell)) return;
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            renderSlide(currentIdx - 1);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            renderSlide(currentIdx + 1);
          }
        };
        document.addEventListener("keydown", onKey);

        app.utils.openModal(shell);

        const modalRoot = document.getElementById("modal-root");
        if (modalRoot) {
          const obs = new MutationObserver(() => {
            if (!modalRoot.contains(shell)) {
              document.removeEventListener("keydown", onKey);
              obs.disconnect();
            }
          });
          obs.observe(modalRoot, { childList: true });
        }
      };

      const positionHeartOnNode = (nodeEl) => {
        if (!nodeEl || !stripTrackEl || !stripHeartEl) return;
        const centerX = nodeEl.offsetLeft + nodeEl.offsetWidth * 0.5 - 8;
        stripTrackEl.style.setProperty("--tn-heart-x", `${Math.max(8, Math.round(centerX))}px`);
      };

      const highlightStripForPair = (pairIdx) => {
        activePairIdx = pairIdx;
        if (stripNodes.length === 0) return;
        let matched = stripNodes.find((n) => Number(n.dataset.pairIdx) === pairIdx) || stripNodes[0];
        stripNodes.forEach((n) => n.classList.toggle("is-active", n === matched));
        positionHeartOnNode(matched);
      };

      const rebuildStrip = () => {
        stripTrackEl.querySelectorAll(".tn-strip-node, .tn-strip-dot").forEach((n) => n.remove());
        stripNodes = [];

        if (activePairs.length === 0) return;

        const appendDividerDot = () => {
          if (showAges) return;
          const dot = document.createElement("span");
          dot.className = "tn-strip-dot";
          dot.setAttribute("aria-hidden", "true");
          stripTrackEl.appendChild(dot);
        };

        activePairs.forEach((pair, pairIdx) => {
          if (pairIdx > 0) appendDividerDot();

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "tn-strip-node";
          btn.dataset.pairIdx = String(pairIdx);
          btn.setAttribute("aria-label", showAges ? `Jump to ${pair.age}` : pair.caption);
          btn.innerHTML = `
            <span class="tn-strip-thumb-ring"><img loading="lazy" decoding="async" alt="" /></span>
            ${showAges ? '<span class="tn-strip-label"></span>' : ""}
          `;
          const im = btn.querySelector("img");
          im.src = pair.thenSrc;
          im.alt = pair.caption || "";
          im.style.objectPosition = pair.focusThen || "50% 25%";
          if (showAges) {
            btn.querySelector(".tn-strip-label").textContent = pair.age;
          }

          btn.addEventListener("click", () => {
            app.utils.vibrate?.(10);
            highlightStripForPair(pairIdx);
            pair.cardEl.scrollIntoView({
              behavior: isReducedMotion ? "auto" : "smooth",
              block: "center"
            });
          });

          stripTrackEl.appendChild(btn);
          stripNodes.push(btn);
        });

        // End with the newest available NOW photo when at least one pair has NOW
        const newestNowPair = [...activePairs].reverse().find((p) => p.hasNow && p.nowSrc);
        if (newestNowPair) {
          appendDividerDot();
          const targetIdx = activePairs.indexOf(newestNowPair);
          const nowBtn = document.createElement("button");
          nowBtn.type = "button";
          nowBtn.className = "tn-strip-node tn-strip-node-now";
          nowBtn.dataset.pairIdx = String(targetIdx);
          nowBtn.setAttribute("aria-label", showAges ? `Jump to ${nowLabel}` : newestNowPair.caption);
          nowBtn.innerHTML = `
            <span class="tn-strip-thumb-ring"><img loading="lazy" decoding="async" alt="" /></span>
            ${showAges ? '<span class="tn-strip-label"></span>' : ""}
          `;
          const im = nowBtn.querySelector("img");
          im.src = newestNowPair.nowSrc;
          im.alt = newestNowPair.caption || "";
          im.style.objectPosition = newestNowPair.focusNow || "50% 25%";
          if (showAges) {
            nowBtn.querySelector(".tn-strip-label").textContent = nowLabel;
          }

          nowBtn.addEventListener("click", () => {
            app.utils.vibrate?.(10);
            stripNodes.forEach((n) => n.classList.toggle("is-active", n === nowBtn));
            positionHeartOnNode(nowBtn);
            newestNowPair.cardEl.scrollIntoView({
              behavior: isReducedMotion ? "auto" : "smooth",
              block: "center"
            });
          });

          stripTrackEl.appendChild(nowBtn);
          stripNodes.push(nowBtn);
        }

        window.requestAnimationFrame(() => highlightStripForPair(Math.min(activePairIdx, activePairs.length - 1)));
      };

      // Observers for reveal, auto-sweep / auto-morph, and growing-up strip highlight
      let revealObserver = null;
      let centerObserver = null;

      if (isReducedMotion || !("IntersectionObserver" in window)) {
        headerEl.classList.add("is-revealed", "is-visible");
        closingWrapEl.classList.add("is-revealed");
      } else {
        revealObserver = new IntersectionObserver(
          (obsEntries) => {
            obsEntries.forEach((obsEntry) => {
              if (!obsEntry.isIntersecting) return;
              obsEntry.target.classList.add("is-revealed", "is-visible");
              revealObserver.unobserve(obsEntry.target);
            });
          },
          { threshold: 0.16 }
        );
        revealObserver.observe(headerEl);
        revealObserver.observe(closingWrapEl);

        centerObserver = new IntersectionObserver(
          (obsEntries) => {
            obsEntries.forEach((obsEntry) => {
              const pair = activePairs.find((p) => p.cardEl === obsEntry.target);
              if (!pair) return;
              if (obsEntry.isIntersecting) {
                const idx = activePairs.indexOf(pair);
                if (idx !== -1) highlightStripForPair(idx);
                pair.onEnterCenter?.();
              }
            });
          },
          { rootMargin: "-22% 0px -22% 0px", threshold: 0.35 }
        );
      }

      validRaw.forEach((rawItem, rawIdx) => {
        const thenSrc = rawItem.then.trim();
        const nowSrc = typeof rawItem.now === "string" ? rawItem.now.trim() : "";
        const ageText = rawItem.age || `Age ${5 + rawIdx * 4}`;
        const captionText = rawItem.caption || "Every chapter leads right to you.";
        const thenAlt = showAges ? `${ageText} — ${captionText}` : captionText;
        const nowAlt = showAges ? `${nowLabel} — ${captionText}` : captionText;
        const focusThen = rawItem.focusThen || "50% 25%";
        const focusNow = rawItem.focusNow || "50% 25%";

        const cardEl = document.createElement("article");
        cardEl.className = "tn-pair-card";
        cardEl.setAttribute("role", "listitem");
        cardEl.style.setProperty("--tn-stagger", `${rawIdx * 90}ms`);

        const shellEl = document.createElement("div");
        shellEl.className = "tn-polaroid-shell";

        const stageEl = document.createElement("div");
        stageEl.className = "tn-polaroid-stage";

        const matEl = document.createElement("div");
        matEl.className = "tn-polaroid-mat";

        const actionsEl = document.createElement("div");
        actionsEl.className = "tn-mode-actions is-hidden";

        const captionBlockEl = document.createElement("div");
        captionBlockEl.className = "tn-caption-block";
        captionBlockEl.innerHTML = `
          <p class="tn-pair-caption"></p>
          <svg class="tn-caption-underline" viewBox="0 0 180 12" preserveAspectRatio="none" aria-hidden="true">
            <path d="M4 7 Q 60 2, 118 7 T 176 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
          </svg>
        `;
        captionBlockEl.querySelector(".tn-pair-caption").textContent = captionText;

        shellEl.appendChild(stageEl);
        shellEl.appendChild(matEl);
        shellEl.appendChild(actionsEl);
        cardEl.appendChild(shellEl);
        cardEl.appendChild(captionBlockEl);

        const pairState = {
          thenSrc,
          nowSrc,
          hasNow: Boolean(nowSrc),
          age: ageText,
          caption: captionText,
          focusThen,
          focusNow,
          cardEl,
          thenSlideIdx: 0,
          nowSlideIdx: 0,
          onEnterCenter: null
        };

        const renderPairMode = () => {
          stageEl.innerHTML = "";
          matEl.innerHTML = "";
          matEl.classList.toggle("is-hidden", !showAges);
          actionsEl.innerHTML = "";
          actionsEl.classList.add("is-hidden");

          if (showAges) {
            const thenChip = document.createElement("span");
            thenChip.className = "tn-age-chip tn-chip-then";
            thenChip.textContent = ageText;
            matEl.appendChild(thenChip);
          }

          const attachThenErrorGuard = (thenImg) => {
            thenImg.addEventListener(
              "error",
              () => {
                console.warn(
                  `[BirthdayApp] Missing or unreadable photo in Then & Now: "${thenSrc}". Skipping.`
                );
                const removeIdx = activePairs.indexOf(pairState);
                if (removeIdx !== -1) activePairs.splice(removeIdx, 1);
                cardEl.remove();
                rebuildStrip();
                if (activePairs.length === 0) {
                  container.classList.add("is-hidden");
                  document.querySelector('#chapter-nav button[data-target="thenNow"]')?.remove();
                }
              },
              { once: true }
            );
          };

          const attachNowErrorFallback = (nowImg) => {
            nowImg.addEventListener(
              "error",
              () => {
                console.warn(
                  `[BirthdayApp] Missing "now" photo in Then & Now: "${nowSrc}". Showing childhood photo alone.`
                );
                pairState.hasNow = false;
                pairState.nowSrc = "";
                renderPairMode();
                rebuildStrip();
              },
              { once: true }
            );
          };

          // Single childhood photo card (when NOW photo is not set yet)
          if (!pairState.hasNow) {
            const box = document.createElement("div");
            box.className = "tn-frame-box tn-mode-solo";
            box.setAttribute("role", "button");
            box.setAttribute("tabindex", "0");
            box.setAttribute("aria-label", showAges ? `View ${ageText} photo fullscreen` : captionText);

            const { layer: thenLayer, img: thenImg } = createPhotoLayer(
              thenSrc,
              thenAlt,
              "tn-layer-then",
              vintageThen
            );
            attachThenErrorGuard(thenImg);
            box.appendChild(thenLayer);
            stageEl.appendChild(box);

            app.utils.applySmartPhotoFocus(thenImg, focusThen, {
              wrapEl: thenLayer,
              containIfClipped: true
            });

            box.addEventListener("click", () => {
              app.utils.vibrate?.(10);
              buildLightboxSlides();
              openThenNowLightbox(pairState.thenSlideIdx);
            });
            box.addEventListener("keydown", (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                buildLightboxSlides();
                openThenNowLightbox(pairState.thenSlideIdx);
              }
            });
            return;
          }

          // Paired card modes: add NOW chip only when showAges is enabled
          if (showAges) {
            const nowChip = document.createElement("span");
            nowChip.className = "tn-age-chip tn-chip-now";
            nowChip.textContent = nowLabel;
            matEl.appendChild(nowChip);
          }

          if (transitionMode === "flip") {
            const flipWrap = document.createElement("div");
            flipWrap.className = "tn-mode-flip";
            flipWrap.style.width = "100%";
            flipWrap.style.height = "100%";

            const flipInner = document.createElement("div");
            flipInner.className = "tn-flip-inner";
            flipInner.setAttribute("role", "button");
            flipInner.setAttribute("tabindex", "0");
            flipInner.setAttribute("aria-pressed", "false");
            flipInner.setAttribute("aria-label", showAges ? `Flip card between ${ageText} and ${nowLabel}` : `Flip photo: ${captionText}`);

            const frontFace = document.createElement("div");
            frontFace.className = "tn-flip-face tn-flip-front";
            const backFace = document.createElement("div");
            backFace.className = "tn-flip-face tn-flip-back";

            const { layer: thenLayer, img: thenImg } = createPhotoLayer(
              thenSrc,
              thenAlt,
              "tn-layer-then",
              vintageThen
            );
            const { layer: nowLayer, img: nowImg } = createPhotoLayer(
              pairState.nowSrc,
              nowAlt,
              "tn-layer-now",
              false
            );

            attachThenErrorGuard(thenImg);
            attachNowErrorFallback(nowImg);

            frontFace.appendChild(thenLayer);
            backFace.appendChild(nowLayer);
            flipInner.appendChild(frontFace);
            flipInner.appendChild(backFace);
            flipWrap.appendChild(flipInner);
            stageEl.appendChild(flipWrap);

            app.utils.applySmartPhotoFocus(thenImg, focusThen, { wrapEl: thenLayer, containIfClipped: true });
            app.utils.applySmartPhotoFocus(nowImg, focusNow, { wrapEl: nowLayer, containIfClipped: true });

            const toggleFlip = () => {
              app.utils.vibrate?.(10);
              const nextFlipped = !flipWrap.classList.contains("is-flipped");
              flipWrap.classList.toggle("is-flipped", nextFlipped);
              flipInner.setAttribute("aria-pressed", String(nextFlipped));
            };

            flipInner.addEventListener("click", toggleFlip);
            flipInner.addEventListener("keydown", (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                toggleFlip();
              }
            });

            actionsEl.classList.remove("is-hidden");
            const flipBtn = document.createElement("button");
            flipBtn.type = "button";
            flipBtn.className = "tn-action-btn";
            flipBtn.textContent = meta.flipHintLabel || "Tap photo to flip ↻";
            flipBtn.addEventListener("click", toggleFlip);

            const zoomBtn = document.createElement("button");
            zoomBtn.type = "button";
            zoomBtn.className = "tn-action-btn";
            zoomBtn.textContent = meta.viewFullscreenLabel || "Compare fullscreen 🔍";
            zoomBtn.addEventListener("click", () => {
              buildLightboxSlides();
              const isBack = flipWrap.classList.contains("is-flipped");
              openThenNowLightbox(isBack ? pairState.nowSlideIdx : pairState.thenSlideIdx);
            });

            actionsEl.appendChild(flipBtn);
            actionsEl.appendChild(zoomBtn);
            return;
          }

          if (transitionMode === "morph") {
            const morphWrap = document.createElement("div");
            morphWrap.className = "tn-mode-morph";
            morphWrap.style.width = "100%";
            morphWrap.style.height = "100%";
            morphWrap.style.position = "relative";

            const bloom = document.createElement("div");
            bloom.className = "tn-morph-glow";
            bloom.setAttribute("aria-hidden", "true");

            const box = document.createElement("div");
            box.className = "tn-frame-box";
            box.setAttribute("role", "button");
            box.setAttribute("tabindex", "0");
            box.setAttribute("aria-label", showAges ? `Compare ${ageText} and ${nowLabel} fullscreen` : captionText);

            const { layer: thenLayer, img: thenImg } = createPhotoLayer(
              thenSrc,
              thenAlt,
              "tn-layer-then",
              vintageThen
            );
            const { layer: nowLayer, img: nowImg } = createPhotoLayer(
              pairState.nowSrc,
              nowAlt,
              "tn-layer-now",
              false
            );
            attachThenErrorGuard(thenImg);
            attachNowErrorFallback(nowImg);

            box.appendChild(thenLayer);
            box.appendChild(nowLayer);
            morphWrap.appendChild(bloom);
            morphWrap.appendChild(box);
            stageEl.appendChild(morphWrap);

            app.utils.applySmartPhotoFocus(thenImg, focusThen, { wrapEl: thenLayer, containIfClipped: true });
            app.utils.applySmartPhotoFocus(nowImg, focusNow, { wrapEl: nowLayer, containIfClipped: true });

            let morphedOnce = false;
            const runMorph = () => {
              morphWrap.classList.remove("is-morphed", "is-morphing");
              void morphWrap.offsetWidth;
              morphWrap.classList.add("is-morphing");
              window.requestAnimationFrame(() => {
                morphWrap.classList.add("is-morphed");
              });
            };

            if (isReducedMotion) {
              morphWrap.classList.add("is-morphed");
            } else {
              pairState.onEnterCenter = () => {
                if (!morphedOnce) {
                  morphedOnce = true;
                  runMorph();
                }
              };
            }

            box.addEventListener("click", () => {
              buildLightboxSlides();
              openThenNowLightbox(
                morphWrap.classList.contains("is-morphed") ? pairState.nowSlideIdx : pairState.thenSlideIdx
              );
            });
            box.addEventListener("keydown", (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                buildLightboxSlides();
                openThenNowLightbox(pairState.thenSlideIdx);
              }
            });

            actionsEl.classList.remove("is-hidden");
            const replayBtn = document.createElement("button");
            replayBtn.type = "button";
            replayBtn.className = "tn-action-btn";
            replayBtn.textContent = meta.tapToReplayLabel || "Tap to replay ✨";
            replayBtn.addEventListener("click", () => {
              app.utils.vibrate?.(10);
              runMorph();
            });
            actionsEl.appendChild(replayBtn);
            return;
          }

          // Default Mode A: Interactive Before / After Slider
          const sliderBox = document.createElement("div");
          sliderBox.className = "tn-frame-box tn-mode-slider";
          sliderBox.style.setProperty("--tn-split", "50%");

          const { layer: nowLayer, img: nowImg } = createPhotoLayer(
            pairState.nowSrc,
            nowAlt,
            "tn-layer-now",
            false
          );
          const { layer: thenLayer, img: thenImg } = createPhotoLayer(
            thenSrc,
            thenAlt,
            "tn-layer-then",
            vintageThen
          );
          attachThenErrorGuard(thenImg);
          attachNowErrorFallback(nowImg);

          const dividerEl = document.createElement("div");
          dividerEl.className = "tn-slider-divider";
          dividerEl.setAttribute("aria-hidden", "true");

          const handleBtn = document.createElement("button");
          handleBtn.type = "button";
          handleBtn.className = "tn-slider-handle";
          handleBtn.setAttribute("role", "slider");
          handleBtn.setAttribute("aria-valuemin", "0");
          handleBtn.setAttribute("aria-valuemax", "100");
          handleBtn.setAttribute("aria-valuenow", "50");
          handleBtn.setAttribute("aria-label", showAges ? `Slide to compare ${ageText} and ${nowLabel}` : `Slide to compare: ${captionText}`);
          handleBtn.innerHTML = `<span aria-hidden="true">💖</span>`;

          sliderBox.appendChild(nowLayer);
          sliderBox.appendChild(thenLayer);
          sliderBox.appendChild(dividerEl);
          sliderBox.appendChild(handleBtn);
          stageEl.appendChild(sliderBox);

          app.utils.applySmartPhotoFocus(thenImg, focusThen, { wrapEl: thenLayer, containIfClipped: true });
          app.utils.applySmartPhotoFocus(nowImg, focusNow, { wrapEl: nowLayer, containIfClipped: true });

          let currentSplit = 50;
          let autoSweepDone = false;
          let sweepRafId = null;

          const setSplit = (pct) => {
            const clamped = Math.max(4, Math.min(96, pct));
            currentSplit = clamped;
            sliderBox.style.setProperty("--tn-split", `${clamped.toFixed(1)}%`);
            handleBtn.setAttribute("aria-valuenow", String(Math.round(clamped)));
          };

          const cancelAutoSweep = () => {
            if (sweepRafId !== null) {
              window.cancelAnimationFrame(sweepRafId);
              sweepRafId = null;
            }
          };

          const runAutoSweepOnce = () => {
            if (autoSweepDone || isReducedMotion) return;
            autoSweepDone = true;
            const startTs = performance.now();
            const duration = 1550;
            const step = (nowTs) => {
              const t = Math.min(1, (nowTs - startTs) / duration);
              // Smooth sine wave: 50 -> 82 -> 18 -> 50
              const val = 50 + Math.sin(t * Math.PI * 2) * 32;
              setSplit(val);
              if (t < 1) {
                sweepRafId = window.requestAnimationFrame(step);
              } else {
                setSplit(50);
                sweepRafId = null;
              }
            };
            sweepRafId = window.requestAnimationFrame(step);
          };

          pairState.onEnterCenter = runAutoSweepOnce;

          let pointerActive = false;
          let dragging = false;
          let didMove = false;
          let startX = 0;
          let startedOnHandle = false;

          const updateFromClientX = (clientX) => {
            const rect = sliderBox.getBoundingClientRect();
            if (!rect.width) return;
            const pct = ((clientX - rect.left) / rect.width) * 100;
            setSplit(pct);
          };

          sliderBox.addEventListener("pointerdown", (e) => {
            cancelAutoSweep();
            autoSweepDone = true;
            pointerActive = true;
            startX = e.clientX;
            didMove = false;
            startedOnHandle = Boolean(e.target.closest(".tn-slider-handle"));
            if (startedOnHandle) {
              dragging = true;
              sliderBox.setPointerCapture?.(e.pointerId);
              updateFromClientX(e.clientX);
            }
          });

          sliderBox.addEventListener("pointermove", (e) => {
            if (!pointerActive) return;
            if (!dragging && (startedOnHandle || Math.abs(e.clientX - startX) >= 8)) {
              dragging = true;
              sliderBox.setPointerCapture?.(e.pointerId);
            }
            if (!dragging) return;
            didMove = true;
            updateFromClientX(e.clientX);
          });

          const endDrag = (e) => {
            if (!pointerActive) return;
            const wasDragging = didMove;
            const onHandle = startedOnHandle;
            pointerActive = false;
            dragging = false;
            didMove = false;
            startedOnHandle = false;
            if (sliderBox.hasPointerCapture?.(e.pointerId)) {
              sliderBox.releasePointerCapture(e.pointerId);
            }
            if (!wasDragging && !onHandle) {
              app.utils.vibrate?.(10);
              buildLightboxSlides();
              openThenNowLightbox(currentSplit >= 50 ? pairState.thenSlideIdx : pairState.nowSlideIdx);
            }
          };

          sliderBox.addEventListener("pointerup", endDrag);
          sliderBox.addEventListener("pointercancel", () => {
            pointerActive = false;
            dragging = false;
            didMove = false;
            startedOnHandle = false;
          });

          handleBtn.addEventListener("keydown", (e) => {
            const step = e.shiftKey ? 15 : 5;
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              cancelAutoSweep();
              setSplit(currentSplit - step);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              cancelAutoSweep();
              setSplit(currentSplit + step);
            } else if (e.key === "Home") {
              e.preventDefault();
              cancelAutoSweep();
              setSplit(4);
            } else if (e.key === "End") {
              e.preventDefault();
              cancelAutoSweep();
              setSplit(96);
            }
          });
        };

        renderPairMode();
        activePairs.push(pairState);
        gridEl.appendChild(cardEl);

        if (isReducedMotion || !revealObserver) {
          cardEl.classList.add("is-revealed");
        } else {
          revealObserver.observe(cardEl);
          centerObserver?.observe(cardEl);
        }
      });

      rebuildStrip();

      window.addEventListener("resize", () => {
        if (stripNodes.length > 0) {
          const activeNode = stripNodes.find((n) => n.classList.contains("is-active")) || stripNodes[0];
          positionHeartOnNode(activeNode);
        }
      });

      // Keep strip synced when mobile user scrolls horizontally
      if (stripViewportEl && "IntersectionObserver" in window) {
        stripViewportEl.addEventListener("scroll", () => {
          const activeNode = stripNodes.find((n) => n.classList.contains("is-active"));
          if (activeNode) positionHeartOnNode(activeNode);
        }, { passive: true });
      }

      return true;
    }
  };
})();
