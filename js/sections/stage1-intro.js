/**
 * ============================================================================
 *  STAGE 1: CINEMATIC INTRO (Tap-to-begin, Audio Unlock, Typewriter & Ken Burns)
 * ============================================================================
 */
(function () {
  "use strict";

  function pickTimeGreeting(cfg) {
    if (!cfg || cfg.enabled === false) return "";
    const hour = new Date().getHours();
    if (hour < 5) return cfg.afterMidnight || "Still awake? Good, I'm here 🌙";
    if (hour < 12) return cfg.morning || "Good morning, birthday girl ☀️";
    if (hour < 17) return cfg.afternoon || "Good afternoon, my sunshine ✨";
    return cfg.evening || "Good evening, gorgeous 💖";
  }

  window.BirthdayApp.stages.intro = {
    label: "Intro",
    _runToken: 0,
    _container: null,
    _app: null,

    mount(container, app) {
      this._container = container;
      this._app = app;
      const cfg = app.config.intro;
      const greetingText = pickTimeGreeting(app.config.timeGreeting);

      container.innerHTML = `
        <div class="intro-ambience-bg" aria-hidden="true"></div>
        <canvas class="intro-canvas" aria-hidden="true"></canvas>
        <div class="intro-top-greeting ${greetingText ? "" : "is-hidden"}" role="status"></div>
        <div class="intro-layout">
          <div class="intro-portrait-card" role="button" tabindex="0" aria-label="View full intro photo">
            <img class="intro-photo-img" alt="${app.config.herNickname}" />
            <div class="intro-portrait-overlay" aria-hidden="true"></div>
            <span class="photo-full-pill">Full ⤢</span>
          </div>

          <div class="intro-content ${app.isEiffelEnabled ? "has-eiffel-backdrop" : ""}">
            ${
              app.isEiffelEnabled
                ? `<div class="intro-eiffel-layer" aria-hidden="true">${app.utils.createRealisticEiffelMarkup({
                    extraClass: "intro-realistic-tower",
                    lazy: true,
                    withSparkles: true,
                    variant: "lit"
                  })}</div>`
                : ""
            }
            <div class="intro-tap-wrap">
              <button type="button" class="btn-primary intro-begin-btn"></button>
              <p class="intro-tap-note">Turn your volume up a little 🎧</p>
            </div>
            <div class="intro-lines is-hidden" aria-live="polite"></div>
            <div class="intro-actions-row">
              <button type="button" class="btn-secondary intro-skip-btn is-hidden">Skip intro →</button>
              <button type="button" class="intro-scroll-cue is-hidden">
                <span></span>
                <span class="scroll-arrow" aria-hidden="true">↓</span>
              </button>
            </div>
          </div>
        </div>
      `;

      const greetingEl = container.querySelector(".intro-top-greeting");
      if (greetingEl && greetingText) {
        greetingEl.textContent = greetingText;
      }

      const ambienceBg = container.querySelector(".intro-ambience-bg");
      const portraitCard = container.querySelector(".intro-portrait-card");
      const photoImg = container.querySelector(".intro-photo-img");
      if (cfg.heroPhoto && photoImg) {
        photoImg.src = cfg.heroPhoto;
        app.utils.attachImageFallback(photoImg, cfg.heroPhoto);
        app.utils.applySmartPhotoFocus(photoImg, cfg.heroFocus || "50% 20%");

        if (ambienceBg) {
          ambienceBg.style.backgroundImage = `url("${cfg.heroPhoto}")`;
        }

        const openFull = () =>
          app.utils.openPhotoLightbox(
            [{ src: cfg.heroPhoto, caption: `${app.config.herNickname} 💖` }],
            0
          );
        portraitCard?.addEventListener("click", openFull);
        portraitCard?.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openFull();
          }
        });
      }

      const beginBtn = container.querySelector(".intro-begin-btn");
      beginBtn.textContent = cfg.buttonLabel;

      const scrollCue = container.querySelector(".intro-scroll-cue");
      scrollCue.querySelector("span").textContent = cfg.continuePrompt;
      scrollCue.addEventListener("click", () => {
        const nextSection = document.querySelector("#story-stages > section");
        if (nextSection) {
          nextSection.scrollIntoView({ behavior: app.prefersReducedMotion ? "auto" : "smooth" });
        }
      });

      const skipBtn = container.querySelector(".intro-skip-btn");
      const finishImmediately = () => {
        this._runToken += 1;
        const linesWrap = container.querySelector(".intro-lines");
        const tapWrap = container.querySelector(".intro-tap-wrap");
        tapWrap?.classList.add("is-hidden");
        linesWrap?.classList.remove("is-hidden");
        if (linesWrap) {
          linesWrap.innerHTML = "";
          cfg.lines.forEach((line) => {
            const p = document.createElement("p");
            p.className = "intro-line is-shown";
            p.textContent = line;
            linesWrap.appendChild(p);
          });
        }
        portraitCard?.classList.add("is-active");
        skipBtn?.classList.add("is-hidden");
        app.unlockStoryScroll();
        scrollCue.classList.remove("is-hidden");
        requestAnimationFrame(() => scrollCue.classList.add("is-shown"));
      };

      skipBtn?.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        finishImmediately();
      });

      let gyroBound = false;
      const initGyroParallax = async () => {
        if (gyroBound || app.prefersReducedMotion || app.config.microDelights?.enableGyroParallax === false) {
          return;
        }
        if (typeof window.DeviceOrientationEvent === "undefined") return;
        try {
          if (typeof window.DeviceOrientationEvent.requestPermission === "function") {
            const state = await window.DeviceOrientationEvent.requestPermission();
            if (state !== "granted") return;
          }
          gyroBound = true;
          window.addEventListener(
            "deviceorientation",
            (e) => {
              if (!portraitCard || e.gamma == null || e.beta == null) return;
              const rx = Math.max(-4, Math.min(4, ((e.beta - 45) / 45) * -3.5));
              const ry = Math.max(-4, Math.min(4, (e.gamma / 45) * 3.5));
              portraitCard.style.setProperty("--gyro-rx", `${rx.toFixed(2)}deg`);
              portraitCard.style.setProperty("--gyro-ry", `${ry.toFixed(2)}deg`);
            },
            { passive: true }
          );
        } catch {
          // Denied or unsupported: fall back silently
        }
      };

      beginBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        app.audio.unlockAndPlay();
        initGyroParallax();
        this.startSequence();
      });

      this.startAmbientCanvas(container.querySelector(".intro-canvas"), app.prefersReducedMotion);

      if (app.isEiffelEnabled && !app.isLowEndDevice && !app.prefersReducedMotion) {
        const eiffelLayer = container.querySelector(".intro-eiffel-layer");
        if (eiffelLayer) {
          const triggerHourlySparkle = () => {
            eiffelLayer.classList.add("is-hourly-sparkle");
            setTimeout(() => eiffelLayer.classList.remove("is-hourly-sparkle"), 3000);
          };
          setInterval(triggerHourlySparkle, 10000);
        }
      }
    },

    onEnter() {
      // Ready for user tap
    },

    replay() {
      this.startSequence();
    },

    async startSequence() {
      const container = this._container;
      const app = this._app;
      const cfg = app.config.intro;
      if (!container) return;

      const token = ++this._runToken;
      const tapWrap = container.querySelector(".intro-tap-wrap");
      const linesWrap = container.querySelector(".intro-lines");
      const portraitCard = container.querySelector(".intro-portrait-card");
      const scrollCue = container.querySelector(".intro-scroll-cue");
      const skipBtn = container.querySelector(".intro-skip-btn");

      tapWrap.classList.add("is-hidden");
      linesWrap.classList.remove("is-hidden");
      linesWrap.innerHTML = "";
      scrollCue.classList.remove("is-shown");
      scrollCue.classList.add("is-hidden");
      if (!app.prefersReducedMotion) skipBtn?.classList.remove("is-hidden");
      portraitCard?.classList.add("is-active");

      const wait = (ms) => new Promise((r) => setTimeout(r, ms));

      for (let i = 0; i < cfg.lines.length; i++) {
        if (token !== this._runToken) return;
        const p = document.createElement("p");
        p.className = "intro-line";
        linesWrap.appendChild(p);
        requestAnimationFrame(() => p.classList.add("is-shown"));

        const line = cfg.lines[i];
        if (app.prefersReducedMotion) {
          p.textContent = line;
          await wait(700);
        } else {
          for (let c = 1; c <= line.length; c++) {
            if (token !== this._runToken) return;
            p.textContent = line.slice(0, c);
            await wait(34);
          }
          await wait(650);
        }
      }

      if (token !== this._runToken) return;
      skipBtn?.classList.add("is-hidden");
      app.unlockStoryScroll();
      scrollCue.classList.remove("is-hidden");
      requestAnimationFrame(() => scrollCue.classList.add("is-shown"));
    },

    startAmbientCanvas(canvas, reducedMotion) {
      if (!canvas || reducedMotion) return;
      const ctx = canvas.getContext("2d");
      let w = 0;
      let h = 0;

      // Floating marigold (soft orange), jasmine (white), hearts, and gold dust
      const types = ["gold", "marigold", "jasmine", "heart"];
      const particles = Array.from({ length: 18 }, (_, i) => ({
        x: Math.random(),
        y: Math.random(),
        r: 2 + Math.random() * 2.5,
        vy: 0.00024 + Math.random() * 0.00032,
        vx: (Math.random() - 0.5) * 0.00022,
        kind: types[i % types.length],
        alpha: 0.28 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.012
      }));

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth || window.innerWidth;
        h = canvas.clientHeight || window.innerHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize);

      const drawPetal = (px, py, size, rot, color, alpha) => {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        for (let k = 0; k < 5; k++) {
          ctx.rotate((Math.PI * 2) / 5);
          ctx.beginPath();
          ctx.ellipse(0, -size * 0.58, size * 0.32, size * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };

      const draw = (t) => {
        ctx.clearRect(0, 0, w, h);
        particles.forEach((p) => {
          p.y -= p.vy;
          p.x += p.vx + Math.sin(t * 0.001 + p.phase) * 0.00018;
          p.rot += p.vRot;
          if (p.y < -0.05) p.y = 1.05;
          if (p.x < -0.05) p.x = 1.05;
          if (p.x > 1.05) p.x = -0.05;

          const glow = 0.55 + 0.45 * Math.sin(t * 0.002 + p.phase);
          const px = p.x * w;
          const py = p.y * h;

          if (p.kind === "marigold") {
            drawPetal(px, py, 5.2, p.rot, "#f7a43b", p.alpha * glow);
          } else if (p.kind === "jasmine") {
            drawPetal(px, py, 4.6, p.rot, "#fffaf0", p.alpha * glow);
          } else if (p.kind === "heart") {
            ctx.save();
            ctx.globalAlpha = p.alpha * glow * 0.85;
            ctx.font = "13px sans-serif";
            ctx.fillText("💖", px, py);
            ctx.restore();
          } else {
            ctx.beginPath();
            ctx.arc(px, py, p.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(235, 208, 149, ${(p.alpha * glow).toFixed(3)})`;
            ctx.fill();
          }
        });
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
  };
})();
