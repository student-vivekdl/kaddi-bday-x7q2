/**
 * ============================================================================
 *  SURPRISE PACK — PHASE 1: WISH LANTERNS
 * ============================================================================
 */
(function () {
  "use strict";

  function loadWishes(key) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveWishes(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }

  window.BirthdayApp.stages.wishLanterns = {
    label: "Wish Lanterns",

    mount(container, app) {
      const cfg = app.config.wishLanterns;
      if (!cfg || cfg.enabled === false) return false;

      const storageKey = cfg.storageKey || "nv_wish_lanterns_v1";
      let wishes = loadWishes(storageKey);

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow"></span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="lantern-sky-stage glass-card reveal-up">
            <div class="lantern-sky-viewport">
              <canvas class="lantern-sky-canvas" aria-hidden="true"></canvas>
              <div class="lantern-cluster" aria-live="polite"></div>
              <div class="lantern-rising-layer" aria-hidden="true"></div>
              <p class="lantern-empty-note"></p>
            </div>

            <p class="lantern-selected-wish is-hidden" aria-live="polite"></p>

            <form class="lantern-form" novalidate>
              <label for="lantern-wish-input" class="sr-only">Write a wish</label>
              <input
                id="lantern-wish-input"
                class="gate-input lantern-input"
                type="text"
                maxlength="120"
                autocomplete="off"
              />
              <button type="submit" class="btn-primary lantern-release-btn"></button>
            </form>

            <p class="lantern-after-msg is-hidden" role="status" aria-live="polite"></p>
          </div>
        </div>
      `;

      container.querySelector(".stage-eyebrow").textContent = cfg.eyebrow || "Surprise I · Sky Lanterns";
      container.querySelector(".stage-title").textContent = cfg.sectionTitle || "Make a wish, ಕಡ್ಡಿ ✨";
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle || "";

      const inputEl = container.querySelector("#lantern-wish-input");
      const releaseBtn = container.querySelector(".lantern-release-btn");
      const clusterEl = container.querySelector(".lantern-cluster");
      const risingEl = container.querySelector(".lantern-rising-layer");
      const emptyNoteEl = container.querySelector(".lantern-empty-note");
      const selectedWishEl = container.querySelector(".lantern-selected-wish");
      const afterMsgEl = container.querySelector(".lantern-after-msg");
      const formEl = container.querySelector(".lantern-form");

      inputEl.placeholder = cfg.inputPlaceholder || "Type your birthday wish...";
      releaseBtn.textContent = cfg.buttonLabel || "Release 🏮";
      emptyNoteEl.textContent = cfg.emptyNote || "";
      afterMsgEl.textContent = cfg.afterReleaseLine || "I'll try my best to make every one come true 💖";

      const createLanternSvg = () => `
        <svg class="lantern-svg" viewBox="0 0 36 48" width="34" height="44" aria-hidden="true">
          <defs>
            <radialGradient id="lanternGlow-${Math.random().toString(36).slice(2, 7)}" cx="50%" cy="58%" r="55%">
              <stop offset="0%" stop-color="#fff8d6" />
              <stop offset="52%" stop-color="#f7b45c" />
              <stop offset="100%" stop-color="#c95b42" stop-opacity="0.92" />
            </radialGradient>
          </defs>
          <path d="M8 10 Q18 3 28 10 L25 36 Q18 39 11 36 Z" fill="#f5a855" stroke="rgba(255,244,205,0.65)" stroke-width="1" />
          <ellipse cx="18" cy="24" rx="7" ry="11" fill="rgba(255, 245, 200, 0.55)" />
          <ellipse cx="18" cy="36" rx="6" ry="2" fill="rgba(120, 52, 24, 0.85)" />
          <circle cx="18" cy="34" r="2.6" fill="#fff6cc" />
        </svg>
      `;

      const showWishPreview = (wishText) => {
        if (!selectedWishEl) return;
        selectedWishEl.textContent = `“${wishText}” ✨`;
        selectedWishEl.classList.remove("is-hidden");
      };

      const renderCluster = () => {
        clusterEl.innerHTML = "";
        emptyNoteEl.classList.toggle("is-hidden", wishes.length > 0);
        if (wishes.length === 0) return;

        // Show up to the 12 most recent lanterns in a tidy floating cluster
        const visibleWishes = wishes.slice(-12);
        visibleWishes.forEach((w, idx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "lantern-item";
          btn.style.setProperty("--float-delay", `${((idx * 0.45) % 3).toFixed(2)}s`);
          btn.style.setProperty("--lantern-offset", `${((idx % 3) - 1) * 8}px`);
          btn.setAttribute("aria-label", `Saved wish: ${w.text}`);
          btn.innerHTML = `${createLanternSvg()}<span class="lantern-mini-label"></span>`;
          btn.querySelector(".lantern-mini-label").textContent =
            w.text.length > 16 ? `${w.text.slice(0, 15)}…` : w.text;
          btn.addEventListener("click", () => {
            app.utils.vibrate?.(10);
            showWishPreview(w.text);
          });
          clusterEl.appendChild(btn);
        });
      };

      renderCluster();

      formEl.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = (inputEl.value || "").trim();
        if (!text) {
          app.utils.showToast("Write a little wish first ✨");
          inputEl.focus();
          return;
        }

        app.utils.vibrate?.(10);
        app.audio.playSfx?.("chime");

        wishes.push({ text, createdAt: Date.now() });
        saveWishes(storageKey, wishes);
        inputEl.value = "";
        emptyNoteEl.classList.add("is-hidden");

        if (!app.prefersReducedMotion && risingEl) {
          const flyer = document.createElement("div");
          flyer.className = "lantern-rising-flyer";
          flyer.innerHTML = `${createLanternSvg()}<span class="lantern-rising-caption"></span>`;
          flyer.querySelector(".lantern-rising-caption").textContent =
            text.length > 26 ? `${text.slice(0, 25)}…` : text;
          risingEl.appendChild(flyer);
          setTimeout(() => {
            flyer.remove();
            renderCluster();
          }, 1700);
        } else {
          renderCluster();
        }

        showWishPreview(text);
        afterMsgEl.classList.remove("is-hidden");
      });

      this.startSkyStars(container.querySelector(".lantern-sky-canvas"), container, app.prefersReducedMotion);
      return true;
    },

    startSkyStars(canvas, sectionEl, reducedMotion) {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      let w = 0;
      let h = 0;
      let visible = false;
      let raf = null;

      const stars = Array.from({ length: reducedMotion ? 36 : 70 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.5 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        speed: 0.0008 + Math.random() * 0.0014
      }));

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth || 320;
        h = canvas.clientHeight || 260;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize, { passive: true });

      const draw = (t) => {
        ctx.clearRect(0, 0, w, h);
        stars.forEach((s) => {
          const a = reducedMotion ? 0.55 : 0.25 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(255, 242, 214, ${a.toFixed(3)})`;
          ctx.fill();
        });
        if (!reducedMotion && visible) {
          raf = requestAnimationFrame(draw);
        } else {
          raf = null;
        }
      };

      if (reducedMotion) {
        draw(0);
        return;
      }

      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(
          (entries) => {
            visible = entries[0]?.isIntersecting || false;
            if (visible && !raf) {
              resize();
              raf = requestAnimationFrame(draw);
            }
          },
          { threshold: 0.05 }
        );
        io.observe(sectionEl);
      } else {
        visible = true;
        raf = requestAnimationFrame(draw);
      }
    }
  };
})();
