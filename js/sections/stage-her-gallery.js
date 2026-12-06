/**
 * ============================================================================
 *  HER GALLERY: "Just You, ಕಡ್ಡಿ 🌸"
 *  Editorial mixed-size frames with champagne-gold double borders,
 *  glass top-edge highlight, aspect-safe & face-safe framing, staggered
 *  polaroid-develop reveals, pink underline captions, depth atmosphere,
 *  custom pinch-zoom lightbox with dominant-color backdrop & slideshow,
 *  and persistent favorites in localStorage.
 * ============================================================================
 */
(function () {
  "use strict";

  const EDITORIAL_SIZES = ["large", "medium", "small", "small", "medium", "medium", "small", "large", "large"];
  const ALTERNATING_TILTS = [-1.35, 1.15, -1.05, 1.3, -1.2, 1.1, -1.35, 0.95, -1.15];

  function renderTitleWithPreservedEmojis(targetEl, titleText) {
    if (!targetEl) return;
    targetEl.textContent = "";
    const text = String(titleText || "");
    const emojiRegex = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/gu;
    let lastIdx = 0;
    let match;
    while ((match = emojiRegex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        const textSpan = document.createElement("span");
        textSpan.className = "her-title-shimmer-text";
        textSpan.textContent = text.slice(lastIdx, match.index);
        targetEl.appendChild(textSpan);
      }
      const emojiSpan = document.createElement("span");
      emojiSpan.className = "stage-title-emoji";
      emojiSpan.textContent = match[0];
      targetEl.appendChild(emojiSpan);
      lastIdx = emojiRegex.lastIndex;
    }
    if (lastIdx < text.length) {
      const textSpan = document.createElement("span");
      textSpan.className = "her-title-shimmer-text";
      textSpan.textContent = text.slice(lastIdx);
      targetEl.appendChild(textSpan);
    }
  }

  function buildDividerIcon(meta) {
    const mode = String(meta.dividerIcon || "eiffel").toLowerCase();
    if (mode === "heart") {
      return `<svg class="her-divider-icon her-divider-heart" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
        <path d="M12 20.6C11.4 20.1 3.5 13.7 3.5 8.5 3.5 5.4 5.9 3 9 3c1.8 0 3.3.9 4 2.2C13.7 3.9 15.2 3 17 3c3.1 0 5.5 2.4 5.5 5.5 0 5.2-7.9 11.6-8.5 12.1L12 20.6z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
      </svg>`;
    }
    if (document.getElementById("eiffel-outline-sym")) {
      return `<svg class="her-divider-icon her-divider-eiffel" viewBox="0 0 120 220" width="16" height="24" aria-hidden="true">
        <use href="#eiffel-outline-sym"></use>
      </svg>`;
    }
    return `<span class="her-divider-glyph" aria-hidden="true">💖</span>`;
  }

  function sampleDominantTint(imgEl) {
    try {
      if (!imgEl || !imgEl.complete || !imgEl.naturalWidth) return null;
      const canvas = document.createElement("canvas");
      canvas.width = 12;
      canvas.height = 12;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      ctx.drawImage(imgEl, 0, 0, 12, 12);
      const data = ctx.getImageData(0, 0, 12, 12).data;
      let r = 0;
      let g = 0;
      let b = 0;
      let weightSum = 0;
      for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i + 3];
        if (alpha < 128) continue;
        const pr = data[i];
        const pg = data[i + 1];
        const pb = data[i + 2];
        const maxC = Math.max(pr, pg, pb);
        const minC = Math.min(pr, pg, pb);
        // Slightly prefer saturated/warm pixels so backdrop reflects mood instead of grey walls
        const weight = 1 + (maxC - minC) / 90;
        r += pr * weight;
        g += pg * weight;
        b += pb * weight;
        weightSum += weight;
      }
      if (!weightSum) return null;
      const ar = Math.round(r / weightSum);
      const ag = Math.round(g / weightSum);
      const ab = Math.round(b / weightSum);
      // Softly blend toward romantic midnight-rose tones for high readability
      const tr = Math.round(ar * 0.58 + 58 * 0.42);
      const tg = Math.round(ag * 0.58 + 34 * 0.42);
      const tb = Math.round(ab * 0.58 + 64 * 0.42);
      return `${tr}, ${tg}, ${tb}`;
    } catch {
      return null;
    }
  }

  function populateDepthAtmosphere(depthEl, app) {
    if (!depthEl) return;
    const isReduced = Boolean(app.prefersReducedMotion);
    const isLowEnd = Boolean(app.isLowEndDevice);
    if (isReduced || isLowEnd) return;

    const starCount = 10;
    for (let i = 0; i < starCount; i += 1) {
      const star = document.createElement("span");
      star.className = "her-bg-star";
      star.style.left = `${(8 + ((i * 19) % 86)).toFixed(1)}%`;
      star.style.top = `${(6 + ((i * 23) % 88)).toFixed(1)}%`;
      star.style.setProperty("--her-star-delay", `${((i * 0.7) % 4.5).toFixed(2)}s`);
      star.style.setProperty("--her-star-dur", `${(3.2 + (i % 4) * 0.8).toFixed(2)}s`);
      depthEl.appendChild(star);
    }

    const petalCount = 7;
    for (let i = 0; i < petalCount; i += 1) {
      const petal = document.createElement("span");
      petal.className = i % 2 === 0 ? "her-bg-petal is-rose" : "her-bg-petal is-jasmine";
      petal.style.left = `${(6 + ((i * 15) % 88)).toFixed(1)}%`;
      petal.style.setProperty("--her-petal-delay", `${(i * 1.9).toFixed(2)}s`);
      petal.style.setProperty("--her-petal-dur", `${(13 + (i % 4) * 2.5).toFixed(1)}s`);
      petal.style.setProperty("--her-petal-drift", `${i % 2 === 0 ? 28 : -26}px`);
      depthEl.appendChild(petal);
    }
  }

  window.BirthdayApp.stages.herGallery = {
    label: "Just You 🌸",

    mount(container, app) {
      const cfg = app.config;
      if (cfg.herGalleryEnabled === false) return false;

      const rawList = Array.isArray(cfg.herGallery) ? cfg.herGallery : [];
      if (rawList.length === 0) return false;

      const meta = cfg.herGalleryMeta || {};
      const storageKey = meta.favoritesStorageKey || "nv_her_gallery_favorites_v1";
      const milestoneTarget = Math.max(1, Number(meta.openedMilestoneCount) || 5);
      const slideIntervalMs = Math.max(1800, Number(meta.slideshowIntervalMs) || 3600);
      const showMoodPills = meta.showMoodPills !== false;
      const isReducedMotion = Boolean(app.prefersReducedMotion);
      const isLowEnd = Boolean(app.isLowEndDevice);

      container.classList.add("her-gallery-stage");
      container.innerHTML = `
        <div class="her-depth-backdrop" aria-hidden="true">
          <div class="her-bg-blob her-bg-blob--blush"></div>
          <div class="her-bg-blob her-bg-blob--gold"></div>
        </div>

        <div class="stage-inner her-gallery-inner">
          <header class="stage-header her-header">
            <div class="her-header-glow" aria-hidden="true"></div>
            <span class="stage-eyebrow"></span>
            <h2 class="stage-title her-section-title"></h2>
            <div class="her-header-divider" aria-hidden="true">
              <span class="her-divider-line"></span>
              <span class="her-divider-center"></span>
              <span class="her-divider-line"></span>
            </div>
            <p class="stage-subtitle her-section-subtitle"></p>
          </header>

          <div class="her-gallery-toolbar">
            <div class="her-fav-counter" role="status" aria-live="polite"></div>
            <button type="button" class="btn-secondary her-slideshow-btn"></button>
          </div>

          <p class="her-milestone-banner is-hidden" role="status" aria-live="polite"></p>

          <div class="her-gallery-grid" role="list"></div>

          <div class="her-closing-wrap">
            <p class="her-closing-line">
              <span class="her-closing-text"></span>
              <span class="her-closing-heart" aria-hidden="true">💖</span>
            </p>
          </div>
        </div>
      `;

      const depthBackdrop = container.querySelector(".her-depth-backdrop");
      const headerEl = container.querySelector(".her-header");
      const eyebrowEl = container.querySelector(".stage-eyebrow");
      const titleEl = container.querySelector(".her-section-title");
      const dividerCenterEl = container.querySelector(".her-divider-center");
      const subtitleEl = container.querySelector(".her-section-subtitle");
      const favCounterEl = container.querySelector(".her-fav-counter");
      const slideshowBtn = container.querySelector(".her-slideshow-btn");
      const milestoneEl = container.querySelector(".her-milestone-banner");
      const gridEl = container.querySelector(".her-gallery-grid");
      const closingWrapEl = container.querySelector(".her-closing-wrap");
      const closingTextEl = container.querySelector(".her-closing-text");
      const closingHeartEl = container.querySelector(".her-closing-heart");

      populateDepthAtmosphere(depthBackdrop, app);

      eyebrowEl.textContent = meta.eyebrow || "Chapter IV · Just For You";
      renderTitleWithPreservedEmojis(titleEl, meta.sectionTitle || "Just You, ಕಡ್ಡಿ 🌸");
      dividerCenterEl.innerHTML = buildDividerIcon(meta);
      subtitleEl.textContent = meta.sectionSubtitle || "Every photo of you is my favorite.";
      slideshowBtn.textContent = meta.slideshowLabel || "Slideshow ▶";
      milestoneEl.textContent = meta.openedMilestoneMessage || "I could look at you forever";

      const closingRaw = meta.closingLine || "And these are only a few of the reasons I fell for you 💖";
      const closingCleaned = closingRaw.replace(/\s*💖\s*$/u, "").trim();
      closingTextEl.textContent = closingCleaned;
      if (closingCleaned === closingRaw.trim()) {
        closingHeartEl.textContent = "💖";
      }

      // Load saved favorites safely
      let favSet = new Set();
      try {
        const raw = localStorage.getItem(storageKey);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) {
          favSet = new Set(parsed.filter((v) => typeof v === "string"));
        }
      } catch {
        favSet = new Set();
      }

      const saveFavorites = () => {
        try {
          localStorage.setItem(storageKey, JSON.stringify(Array.from(favSet)));
        } catch {
          // Ignore storage quota / privacy errors
        }
      };

      const activeEntries = rawList
        .filter((item) => item && typeof item.file === "string" && item.file.trim())
        .map((item, idx) => ({
          file: item.file.trim(),
          src: item.file.trim(),
          caption: item.caption || "",
          focus: item.focus || "50% 25%",
          mood: item.mood ? String(item.mood).trim() : "",
          size: ["large", "medium", "small"].includes(item.size)
            ? item.size
            : EDITORIAL_SIZES[idx % EDITORIAL_SIZES.length],
          syncCardFav: null
        }));

      if (activeEntries.length === 0) return false;

      const updateFavCounter = () => {
        const validFiles = new Set(activeEntries.map((e) => e.file));
        let count = 0;
        favSet.forEach((f) => {
          if (validFiles.has(f)) count += 1;
        });

        if (count === 0) {
          favCounterEl.textContent = meta.favoriteEmptyText || "You picked 0 favorites 💖";
        } else if (count === 1) {
          favCounterEl.textContent = meta.favoriteOneTemplate || "You picked 1 favorite 💖";
        } else {
          const tpl = meta.favoriteManyTemplate || "You picked {count} favorites 💖";
          favCounterEl.textContent = tpl.replace("{count}", String(count));
        }
      };

      const toggleFavoriteEntry = (entry) => {
        if (!entry || !entry.file) return false;
        app.utils.vibrate?.(10);
        let added = false;
        if (favSet.has(entry.file)) {
          favSet.delete(entry.file);
        } else {
          favSet.add(entry.file);
          added = true;
          app.audio?.playSfx?.("chime");
        }
        saveFavorites();
        entry.syncCardFav?.();
        updateFavCounter();
        return added;
      };

      const openedSet = new Set();
      let milestoneUnlocked = false;
      const trackOpenedPhoto = (item) => {
        if (!item || !item.file) return;
        openedSet.add(item.file);
        if (!milestoneUnlocked && openedSet.size >= Math.min(milestoneTarget, activeEntries.length)) {
          milestoneUnlocked = true;
          milestoneEl.classList.remove("is-hidden");
          milestoneEl.classList.add("is-visible");
          app.utils.fireConfetti?.({ particleCount: 36 });
        }
      };

      const openHerLightbox = (startIndex = 0, startAutoPlay = false) => {
        if (activeEntries.length === 0) return;
        let currentIdx = ((startIndex % activeEntries.length) + activeEntries.length) % activeEntries.length;
        let activeLayer = 0;
        let isPlaying = Boolean(startAutoPlay);
        let timerId = null;

        // Pinch-zoom & gesture state
        let scale = 1;
        let panX = 0;
        let panY = 0;
        let lastTapTime = 0;
        let pinchStartDist = 0;
        let pinchStartScale = 1;
        let swipeStartX = 0;
        let swipeStartY = 0;
        let panStartX = 0;
        let panStartY = 0;
        let isSingleTouchDrag = false;
        let isPinching = false;

        const shell = document.createElement("div");
        shell.className = "her-lightbox-shell";
        shell.innerHTML = `
          <div class="her-lb-backdrop" aria-hidden="true"></div>
          <div class="her-lb-stage">
            <div class="her-lb-zoom-layer">
              <img class="her-lb-img is-active" alt="" draggable="false" />
              <img class="her-lb-img" alt="" draggable="false" />
            </div>
          </div>
          <div class="her-lb-glass-bar">
            <div class="her-lb-caption-row">
              <span class="her-lb-mood is-hidden"></span>
              <p class="her-lb-caption"></p>
            </div>
            <div class="her-lb-controls">
              <button type="button" class="lightbox-nav-btn her-lb-prev" aria-label="Previous photo">‹</button>
              <span class="her-lb-counter"></span>
              <button type="button" class="lightbox-nav-btn her-lb-next" aria-label="Next photo">›</button>
              <button type="button" class="her-lb-fav-btn" aria-label="Mark as favorite" aria-pressed="false">
                <span aria-hidden="true">🤍</span>
              </button>
              <button type="button" class="btn-secondary her-lb-play-btn"></button>
            </div>
          </div>
        `;

        const modalRoot = document.getElementById("modal-root");
        const backdropEl = shell.querySelector(".her-lb-backdrop");
        const stageEl = shell.querySelector(".her-lb-stage");
        const zoomLayer = shell.querySelector(".her-lb-zoom-layer");
        const layers = shell.querySelectorAll(".her-lb-img");
        const moodEl = shell.querySelector(".her-lb-mood");
        const captionEl = shell.querySelector(".her-lb-caption");
        const counterEl = shell.querySelector(".her-lb-counter");
        const prevBtn = shell.querySelector(".her-lb-prev");
        const nextBtn = shell.querySelector(".her-lb-next");
        const lbFavBtn = shell.querySelector(".her-lb-fav-btn");
        const playBtn = shell.querySelector(".her-lb-play-btn");

        const applyZoomTransform = () => {
          zoomLayer.style.transform = `translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          stageEl.classList.toggle("is-zoomed", scale > 1.02);
        };

        const resetZoom = () => {
          scale = 1;
          panX = 0;
          panY = 0;
          applyZoomTransform();
        };

        const updateBackdropColor = (imgNode) => {
          const rgb = sampleDominantTint(imgNode);
          if (rgb) {
            backdropEl.style.background = `radial-gradient(circle at 50% 42%, rgba(${rgb}, 0.72), rgba(10, 12, 26, 0.94) 76%)`;
          } else {
            backdropEl.style.background =
              "radial-gradient(circle at 50% 42%, rgba(72, 38, 62, 0.65), rgba(10, 12, 26, 0.94) 76%)";
          }
        };

        const syncLbFav = () => {
          const item = activeEntries[currentIdx];
          if (!item) return;
          const isFav = favSet.has(item.file);
          lbFavBtn.classList.toggle("is-fav", isFav);
          lbFavBtn.setAttribute("aria-pressed", String(isFav));
          lbFavBtn.setAttribute("aria-label", isFav ? "Remove from favorites" : "Mark as favorite");
          lbFavBtn.querySelector("span").textContent = isFav ? "💖" : "🤍";
        };

        const renderSlide = (idx) => {
          if (activeEntries.length === 0) return;
          currentIdx = ((idx % activeEntries.length) + activeEntries.length) % activeEntries.length;
          const item = activeEntries[currentIdx];
          resetZoom();

          const nextLayer = 1 - activeLayer;
          const incoming = layers[nextLayer];
          const outgoing = layers[activeLayer];

          incoming.onload = () => updateBackdropColor(incoming);
          incoming.src = item.src;
          incoming.alt = item.caption || "Photo of Niveditha";
          if (incoming.complete) updateBackdropColor(incoming);

          incoming.classList.add("is-active");
          outgoing.classList.remove("is-active");
          activeLayer = nextLayer;

          captionEl.textContent = item.caption || "";
          if (showMoodPills && item.mood) {
            moodEl.textContent = item.mood;
            moodEl.classList.remove("is-hidden");
          } else {
            moodEl.classList.add("is-hidden");
          }

          const tpl = meta.lightboxCounterTemplate || "{current} of {total}";
          counterEl.textContent = tpl
            .replace("{current}", String(currentIdx + 1))
            .replace("{total}", String(activeEntries.length));

          syncLbFav();
          trackOpenedPhoto(item);
        };

        const syncPlayLabel = () => {
          playBtn.textContent = isPlaying
            ? meta.lightboxPauseLabel || meta.slideshowPlayingLabel || "Pause slideshow ⏸"
            : meta.lightboxSlideshowLabel || "Play slideshow ▶";
          playBtn.classList.toggle("is-playing", isPlaying);
          slideshowBtn.textContent = isPlaying
            ? meta.slideshowPlayingLabel || "Pause Slideshow ⏸"
            : meta.slideshowLabel || "Slideshow ▶";
        };

        const startAutoPlayTimer = () => {
          window.clearInterval(timerId);
          timerId = window.setInterval(() => {
            if (!document.body.contains(shell)) {
              window.clearInterval(timerId);
              return;
            }
            renderSlide(currentIdx + 1);
          }, slideIntervalMs);
        };

        const stopAutoPlayTimer = () => {
          window.clearInterval(timerId);
          timerId = null;
        };

        const setPlaying = (nextPlaying) => {
          isPlaying = Boolean(nextPlaying);
          if (isPlaying) {
            startAutoPlayTimer();
          } else {
            stopAutoPlayTimer();
          }
          syncPlayLabel();
        };

        // Initialize first photo cleanly on layer 0 without blank transition flash
        const initialItem = activeEntries[currentIdx];
        layers[0].onload = () => updateBackdropColor(layers[0]);
        layers[0].src = initialItem.src;
        layers[0].alt = initialItem.caption || "Photo of Niveditha";
        if (layers[0].complete) updateBackdropColor(layers[0]);
        captionEl.textContent = initialItem.caption || "";
        if (showMoodPills && initialItem.mood) {
          moodEl.textContent = initialItem.mood;
          moodEl.classList.remove("is-hidden");
        }
        const initialTpl = meta.lightboxCounterTemplate || "{current} of {total}";
        counterEl.textContent = initialTpl
          .replace("{current}", String(currentIdx + 1))
          .replace("{total}", String(activeEntries.length));
        syncLbFav();
        trackOpenedPhoto(initialItem);

        prevBtn.addEventListener("click", () => {
          setPlaying(false);
          renderSlide(currentIdx - 1);
        });

        nextBtn.addEventListener("click", () => {
          setPlaying(false);
          renderSlide(currentIdx + 1);
        });

        lbFavBtn.addEventListener("click", () => {
          const item = activeEntries[currentIdx];
          toggleFavoriteEntry(item);
          syncLbFav();
        });

        playBtn.addEventListener("click", () => {
          setPlaying(!isPlaying);
        });

        // Touch pinch-to-zoom, pan when zoomed, double-tap zoom, & swipe navigation
        const getTouchDistance = (t1, t2) => Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

        stageEl.addEventListener(
          "touchstart",
          (e) => {
            if (e.touches.length === 2) {
              isPinching = true;
              isSingleTouchDrag = false;
              pinchStartDist = getTouchDistance(e.touches[0], e.touches[1]);
              pinchStartScale = scale;
            } else if (e.touches.length === 1) {
              isPinching = false;
              isSingleTouchDrag = true;
              swipeStartX = e.touches[0].clientX;
              swipeStartY = e.touches[0].clientY;
              panStartX = panX;
              panStartY = panY;
            }
          },
          { passive: true }
        );

        stageEl.addEventListener(
          "touchmove",
          (e) => {
            if (isPinching && e.touches.length === 2 && pinchStartDist > 0) {
              e.preventDefault();
              const dist = getTouchDistance(e.touches[0], e.touches[1]);
              scale = Math.max(1, Math.min(3.2, pinchStartScale * (dist / pinchStartDist)));
              if (scale <= 1.01) {
                scale = 1;
                panX = 0;
                panY = 0;
              }
              applyZoomTransform();
            } else if (isSingleTouchDrag && e.touches.length === 1 && scale > 1.02) {
              e.preventDefault();
              const dx = e.touches[0].clientX - swipeStartX;
              const dy = e.touches[0].clientY - swipeStartY;
              const maxPan = 140 * (scale - 1);
              panX = Math.max(-maxPan, Math.min(maxPan, panStartX + dx));
              panY = Math.max(-maxPan, Math.min(maxPan, panStartY + dy));
              applyZoomTransform();
            }
          },
          { passive: false }
        );

        stageEl.addEventListener(
          "touchend",
          (e) => {
            if (isPinching && e.touches.length < 2) {
              isPinching = false;
              if (scale <= 1.05) resetZoom();
              return;
            }
            if (!isSingleTouchDrag || e.changedTouches.length !== 1) return;
            isSingleTouchDrag = false;
            const endX = e.changedTouches[0].clientX;
            const endY = e.changedTouches[0].clientY;
            const dx = endX - swipeStartX;
            const dy = endY - swipeStartY;

            // Double-tap toggle zoom when finger barely moved
            if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
              const now = Date.now();
              if (now - lastTapTime < 280) {
                if (scale > 1.1) {
                  resetZoom();
                } else {
                  scale = 2;
                  applyZoomTransform();
                }
                lastTapTime = 0;
              } else {
                lastTapTime = now;
              }
              return;
            }

            if (scale <= 1.05 && Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy) * 1.15) {
              setPlaying(false);
              renderSlide(dx < 0 ? currentIdx + 1 : currentIdx - 1);
            }
          },
          { passive: true }
        );

        stageEl.addEventListener("dblclick", () => {
          if (scale > 1.1) {
            resetZoom();
          } else {
            scale = 2;
            applyZoomTransform();
          }
        });

        stageEl.addEventListener(
          "wheel",
          (e) => {
            if (!e.ctrlKey && scale <= 1.02) return;
            e.preventDefault();
            const delta = -e.deltaY * 0.004;
            scale = Math.max(1, Math.min(3.2, scale + delta));
            if (scale <= 1.02) {
              resetZoom();
            } else {
              applyZoomTransform();
            }
          },
          { passive: false }
        );

        const onKeyDown = (e) => {
          if (!document.body.contains(shell)) return;
          if (e.key === "ArrowRight") {
            e.preventDefault();
            setPlaying(false);
            renderSlide(currentIdx + 1);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            setPlaying(false);
            renderSlide(currentIdx - 1);
          } else if (e.key === " ") {
            e.preventDefault();
            setPlaying(!isPlaying);
          }
        };
        document.addEventListener("keydown", onKeyDown);

        setPlaying(isPlaying);
        app.utils.openModal(shell);

        if (modalRoot) {
          const cleanupObserver = new MutationObserver(() => {
            if (!modalRoot.contains(shell)) {
              stopAutoPlayTimer();
              document.removeEventListener("keydown", onKeyDown);
              slideshowBtn.textContent = meta.slideshowLabel || "Slideshow ▶";
              cleanupObserver.disconnect();
            }
          });
          cleanupObserver.observe(modalRoot, { childList: true });
        }
      };

      slideshowBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        openHerLightbox(0, true);
      });

      // Reveal & center-straighten observers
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
          { threshold: 0.14 }
        );
        revealObserver.observe(headerEl);
        revealObserver.observe(closingWrapEl);

        centerObserver = new IntersectionObserver(
          (obsEntries) => {
            obsEntries.forEach((obsEntry) => {
              obsEntry.target.classList.toggle("is-in-center", obsEntry.isIntersecting);
            });
          },
          { rootMargin: "-26% 0px -26% 0px", threshold: 0.25 }
        );
      }

      // Background-only parallax (never moves photos)
      if (!isReducedMotion && !isLowEnd) {
        let ticking = false;
        const updateParallax = () => {
          ticking = false;
          if (!document.body.contains(container)) return;
          const rect = container.getBoundingClientRect();
          if (rect.bottom < -120 || rect.top > window.innerHeight + 120) return;
          const progress = (window.innerHeight * 0.5 - (rect.top + rect.height * 0.5)) / Math.max(window.innerHeight, 600);
          const offset = Math.max(-28, Math.min(28, progress * 36));
          depthBackdrop.style.setProperty("--her-bg-parallax", `${offset.toFixed(1)}px`);
        };
        window.addEventListener(
          "scroll",
          () => {
            if (!ticking) {
              ticking = true;
              window.requestAnimationFrame(updateParallax);
            }
          },
          { passive: true }
        );
        updateParallax();
      }

      // Build editorial photo cards
      activeEntries.forEach((entry, idx) => {
        const card = document.createElement("article");
        const tiltDeg = ALTERNATING_TILTS[idx % ALTERNATING_TILTS.length];
        card.className = `her-photo-card her-size-${entry.size}`;
        card.setAttribute("role", "listitem");
        card.style.setProperty("--her-stagger", `${idx * 80}ms`);
        card.style.setProperty("--her-tilt", `${tiltDeg}deg`);

        card.innerHTML = `
          <div class="her-frame-outer">
            <button type="button" class="her-photo-trigger" aria-label="View photo fullscreen">
              <div class="her-photo-frame mysore-photo-wrap">
                <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
                <img loading="lazy" decoding="async" alt="" />
                <span class="her-frame-sheen" aria-hidden="true"></span>
                <span class="her-frame-glass-highlight" aria-hidden="true"></span>
              </div>
              <span class="her-corner-heart" aria-hidden="true">💖</span>
            </button>
          </div>
          <div class="her-card-footer">
            <div class="her-meta-row">
              <span class="her-mood-pill is-hidden"></span>
              <button type="button" class="her-fav-btn" aria-label="Mark as favorite" aria-pressed="false">
                <span aria-hidden="true">🤍</span>
              </button>
            </div>
            <div class="her-caption-block">
              <p class="her-photo-caption"></p>
              <svg class="her-caption-underline" viewBox="0 0 180 12" preserveAspectRatio="none" aria-hidden="true">
                <path d="M4 7 Q 60 2, 118 7 T 176 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" pathLength="1" />
              </svg>
            </div>
          </div>
        `;

        const frameWrap = card.querySelector(".her-photo-frame");
        const img = frameWrap.querySelector("img");
        const moodPillEl = card.querySelector(".her-mood-pill");
        const captionEl = card.querySelector(".her-photo-caption");
        const triggerBtn = card.querySelector(".her-photo-trigger");
        const favBtn = card.querySelector(".her-fav-btn");

        if (showMoodPills && entry.mood) {
          moodPillEl.textContent = entry.mood;
          moodPillEl.classList.remove("is-hidden");
        }
        captionEl.textContent = entry.caption || "";
        img.src = entry.src;
        img.alt = entry.caption || "Photo of Niveditha";

        const classifyShapeFromAspect = () => {
          if (!img.naturalWidth || !img.naturalHeight) return;
          const ratio = img.naturalWidth / img.naturalHeight;
          card.classList.remove("is-landscape", "is-square", "is-portrait");
          if (ratio > 1.22) {
            card.classList.add("is-landscape");
          } else if (ratio >= 0.85) {
            card.classList.add("is-square");
          } else {
            card.classList.add("is-portrait");
          }
        };

        if (img.complete && img.naturalWidth > 0) {
          classifyShapeFromAspect();
        } else {
          img.addEventListener("load", classifyShapeFromAspect, { once: true });
        }

        const syncFavButton = () => {
          const isFav = favSet.has(entry.file);
          favBtn.classList.toggle("is-fav", isFav);
          favBtn.setAttribute("aria-pressed", String(isFav));
          favBtn.setAttribute("aria-label", isFav ? "Remove from favorites" : "Mark as favorite");
          favBtn.querySelector("span").textContent = isFav ? "💖" : "🤍";
        };
        entry.syncCardFav = syncFavButton;
        syncFavButton();

        favBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          toggleFavoriteEntry(entry);
        });

        triggerBtn.addEventListener("click", () => {
          app.utils.vibrate?.(10);
          const currentEntryIdx = activeEntries.indexOf(entry);
          if (currentEntryIdx === -1) return;
          openHerLightbox(currentEntryIdx, false);
        });

        img.addEventListener(
          "error",
          () => {
            console.warn(
              `[BirthdayApp] Missing or unreadable photo in Her Gallery: "${entry.file}". Skipping.`
            );
            const removeIdx = activeEntries.indexOf(entry);
            if (removeIdx !== -1) activeEntries.splice(removeIdx, 1);
            card.remove();
            updateFavCounter();

            if (activeEntries.length === 0) {
              container.classList.add("is-hidden");
              document.querySelector('#chapter-nav button[data-target="herGallery"]')?.remove();
            }
          },
          { once: true }
        );

        app.utils.applySmartPhotoFocus(img, entry.focus || "50% 25%", {
          wrapEl: frameWrap,
          containIfClipped: true
        });

        if (isReducedMotion || !revealObserver) {
          card.classList.add("is-revealed");
        } else {
          revealObserver.observe(card);
          centerObserver?.observe(card);
        }

        gridEl.appendChild(card);
      });

      updateFavCounter();
      return true;
    }
  };
})();
