/**
 * ============================================================================
 *  STAGE 0: SECRET GATE (Countdown + SHA-256 Password Lock)
 * ============================================================================
 */
(function () {
  "use strict";

  window.BirthdayApp.stages.gate = {
    label: "Secret Gate",

    mount(container, app) {
      const cfg = app.config.gate;
      const targetTime = new Date(app.config.birthdayTargetISO).getTime();

      const eiffelMarkup = app.isEiffelEnabled
        ? `<div class="gate-eiffel-backdrop" aria-hidden="true">
             ${app.utils.createRealisticEiffelMarkup({
               extraClass: "gate-realistic-tower",
               lazy: false,
               withSweep: true,
               withBeacon: true,
               withSparkles: true,
               withMist: true,
               variant: "outline"
             })}
           </div>`
        : "";

      const gateNightMarkup =
        app.isRealisticEiffel && app.config.eiffelNightImage
          ? `<div class="gate-night-bg" aria-hidden="true"></div>`
          : "";

      const gateFrenchMarkup = app.isEiffelEnabled
        ? `<div class="gate-french-whispers">
             <p class="gate-french-line" lang="fr"></p>
             <p class="gate-french-en"></p>
           </div>`
        : "";

      container.innerHTML = `
        ${gateNightMarkup}
        <canvas class="gate-canvas" aria-hidden="true"></canvas>
        <div class="gate-moon" aria-hidden="true">
          <div class="gate-moon-halo"></div>
          <div class="gate-moon-disc"></div>
        </div>
        ${eiffelMarkup}
        <div class="gate-card glass-card">
          ${app.utils.createTempleCornerMarkup()}
          <div class="gate-hero-wrap">
            <div class="gate-photo-frame">
              <img class="gate-hero-photo" alt="${app.config.herNickname}" />
            </div>
            <div class="gate-lock-wrap ${app.isEiffelEnabled ? "has-eiffel-base" : ""}" aria-hidden="true">
              ${app.isEiffelEnabled ? app.utils.createEiffelSvg("outline", "gate-lock-tower-badge") : ""}
              <svg class="lock-svg" viewBox="0 0 36 36">
                <path class="lock-shackle" d="M12 16V11a6 6 0 0 1 12 0v5" />
                <rect x="8" y="16" width="20" height="15" rx="4" />
                <circle cx="18" cy="23.5" r="2" />
              </svg>
            </div>
          </div>
          <h1 class="gate-title"></h1>
          <p class="gate-subtitle"></p>
          ${gateFrenchMarkup}

          <div class="countdown-wrap is-hidden">
            <div class="countdown-grid">
              <div class="countdown-box"><span class="countdown-num" data-unit="days">00</span><span class="countdown-label">Days</span></div>
              <div class="countdown-box"><span class="countdown-num" data-unit="hours">00</span><span class="countdown-label">Hours</span></div>
              <div class="countdown-box"><span class="countdown-num" data-unit="mins">00</span><span class="countdown-label">Mins</span></div>
              <div class="countdown-box"><span class="countdown-num" data-unit="secs">00</span><span class="countdown-label">Secs</span></div>
            </div>
          </div>

          <form class="gate-form is-hidden" novalidate>
            <label for="gate-password-input" class="sr-only">Secret password</label>
            <input
              id="gate-password-input"
              class="gate-input"
              type="password"
              autocomplete="off"
              placeholder="Enter secret word..."
            />
            <button type="submit" class="btn-primary">Unlock Surprise ✨</button>
            <p class="gate-hint"></p>
            <p class="gate-bigger-hint is-hidden"></p>
            <p class="gate-error" role="alert" aria-live="polite"></p>
          </form>
          <div class="gate-diya-row">
            ${app.utils.createDiyaMarkup("gate-diya")}
          </div>
        </div>
      `;

      const titleEl = container.querySelector(".gate-title");
      const subEl = container.querySelector(".gate-subtitle");
      const countdownWrap = container.querySelector(".countdown-wrap");
      const formEl = container.querySelector(".gate-form");
      const inputEl = container.querySelector("#gate-password-input");
      const hintEl = container.querySelector(".gate-hint");
      const biggerHintEl = container.querySelector(".gate-bigger-hint");
      const errorEl = container.querySelector(".gate-error");
      const cardEl = container.querySelector(".gate-card");
      const lockWrapEl = container.querySelector(".gate-lock-wrap");
      const burstEl = document.getElementById("gate-burst");
      const heroPhotoEl = container.querySelector(".gate-hero-photo");
      const frontSrc = cfg.frontPhoto || app.config.intro?.heroPhoto;
      if (heroPhotoEl && frontSrc) {
        heroPhotoEl.src = frontSrc;
        app.utils.attachImageFallback(heroPhotoEl, frontSrc);
        app.utils.applySmartPhotoFocus(heroPhotoEl, cfg.frontFocus || "50% 20%");
      }

      hintEl.textContent = cfg.hint;
      biggerHintEl.textContent = cfg.biggerHint;
      if (app.isEiffelEnabled) {
        const frEl = container.querySelector(".gate-french-line");
        const enEl = container.querySelector(".gate-french-en");
        if (frEl) frEl.textContent = app.config.eiffel?.gateFrenchLine || "Mon amour, entre...";
        if (enEl) enEl.textContent = app.config.eiffel?.gateEnglishLine || "My love, come in";

        const nightBgEl = container.querySelector(".gate-night-bg");
        const nightSrc = app.config.eiffelNightImage;
        if (nightBgEl && app.isRealisticEiffel && nightSrc && window.location.protocol !== "file:") {
          fetch(nightSrc, { method: "HEAD" })
            .then((res) => {
              if (!res.ok) {
                console.warn(`[BirthdayApp] Optional Gate night backdrop missing at "${nightSrc}". Using twilight gradient.`);
                nightBgEl.remove();
                return;
              }
              nightBgEl.style.backgroundImage = `url("${nightSrc}")`;
              nightBgEl.classList.add("is-loaded");
            })
            .catch(() => nightBgEl.remove());
        } else if (nightBgEl && (!app.isRealisticEiffel || !nightSrc)) {
          nightBgEl.remove();
        }

        if (!app.isLowEndDevice && !app.prefersReducedMotion) {
          const gateTower = container.querySelector(".gate-realistic-tower");
          if (gateTower) {
            setInterval(() => {
              gateTower.classList.add("is-hourly-sparkle");
              setTimeout(() => gateTower.classList.remove("is-hourly-sparkle"), 3000);
            }, 10000);
          }
        }
      }

      function showPasswordView() {
        countdownWrap.classList.add("is-hidden");
        formEl.classList.remove("is-hidden");
        titleEl.textContent = cfg.unlockTitle;
        subEl.textContent = cfg.unlockPrompt;
      }

      function showCountdownView(diffMs) {
        countdownWrap.classList.remove("is-hidden");
        formEl.classList.add("is-hidden");
        titleEl.textContent = cfg.countdownTitle;
        subEl.textContent = cfg.countdownSubtitle;

        const totalSec = Math.max(0, Math.floor(diffMs / 1000));
        const days = Math.floor(totalSec / 86400);
        const hours = Math.floor((totalSec % 86400) / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;

        countdownWrap.querySelector('[data-unit="days"]').textContent = String(days).padStart(2, "0");
        countdownWrap.querySelector('[data-unit="hours"]').textContent = String(hours).padStart(2, "0");
        countdownWrap.querySelector('[data-unit="mins"]').textContent = String(mins).padStart(2, "0");
        countdownWrap.querySelector('[data-unit="secs"]').textContent = String(secs).padStart(2, "0");
      }

      let countdownTimer = null;
      if (cfg.testMode || Number.isNaN(targetTime) || Date.now() >= targetTime) {
        showPasswordView();
      } else {
        const tick = () => {
          const diff = targetTime - Date.now();
          if (diff <= 0) {
            clearInterval(countdownTimer);
            showPasswordView();
          } else {
            showCountdownView(diff);
          }
        };
        tick();
        countdownTimer = setInterval(tick, 1000);
      }

      let wrongAttempts = 0;
      let isUnlocking = false;
      formEl.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (isUnlocking) return;

        const rawValue = inputEl.value || "";
        if (!rawValue.trim()) {
          errorEl.textContent = "Type our little secret word first 😉";
          return;
        }

        const enteredHash = await app.utils.sha256Hex(rawValue);
        if (enteredHash === cfg.passwordHash.toLowerCase()) {
          isUnlocking = true;
          app.utils.vibrate?.(10);
          errorEl.textContent = "";
          inputEl.blur();

          // Anchor the golden burst at the lock icon's screen center
          if (burstEl) {
            const rect = lockWrapEl?.getBoundingClientRect();
            const bx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
            const by = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
            burstEl.style.setProperty("--burst-x", `${Math.round(bx)}px`);
            burstEl.style.setProperty("--burst-y", `${Math.round(by)}px`);
          }

          container.classList.add("is-opening");

          const reduced = app.prefersReducedMotion;
          setTimeout(() => {
            if (burstEl) burstEl.classList.add("is-active");
            app.utils.fireConfetti({ particleCount: 55, spread: 85 });
          }, reduced ? 40 : 200);

          setTimeout(() => {
            app.unlockGateToIntro();
            if (burstEl) {
              setTimeout(() => burstEl.classList.add("is-fading"), reduced ? 40 : 90);
              setTimeout(() => {
                burstEl.classList.remove("is-active", "is-fading");
              }, reduced ? 240 : 960);
            }
          }, reduced ? 160 : 860);
        } else {
          wrongAttempts += 1;
          const msgs = cfg.wrongMessages || ["Try again 😘"];
          errorEl.textContent = msgs[(wrongAttempts - 1) % msgs.length];
          cardEl.classList.remove("shake");
          void cardEl.offsetWidth; // trigger reflow for animation restart
          cardEl.classList.add("shake");
          if (wrongAttempts >= (cfg.biggerHintAfter || 3)) {
            biggerHintEl.classList.remove("is-hidden");
          }
          inputEl.select();
        }
      });

      // Slow starry night-sky canvas with twinkling stars and shooting stars
      this.startStarCanvas(container.querySelector(".gate-canvas"), app.prefersReducedMotion);
    },

    startStarCanvas(canvas, reducedMotion) {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      let width = 0;
      let height = 0;

      const starTints = [
        [255, 248, 232], // warm starlight
        [235, 208, 149], // soft champagne gold
        [226, 234, 255], // cool night silver-blue
        [255, 232, 240]  // delicate blush star
      ];

      const stars = Array.from({ length: reducedMotion ? 60 : 125 }, (_, i) => {
        const tint = starTints[i % starTints.length];
        return {
          x: Math.random(),
          y: Math.random(),
          r: 0.55 + Math.random() * 1.55,
          alpha: 0.3 + Math.random() * 0.7,
          vx: (Math.random() - 0.5) * 0.000018,
          vy: -0.000015 - Math.random() * 0.000035,
          twinkleSpeed: 0.0007 + Math.random() * 0.0014,
          phase: Math.random() * Math.PI * 2,
          sparkle: i % 11 === 0,
          tint
        };
      });

      let shootingStar = null;
      let nextShootTime = performance.now() + 2600 + Math.random() * 3400;

      const spawnShootingStar = () => {
        const fromLeft = Math.random() < 0.72;
        const startX = fromLeft ? 0.08 + Math.random() * 0.45 : 0.45 + Math.random() * 0.42;
        const startY = 0.06 + Math.random() * 0.28;
        const angle = fromLeft ? (0.32 + Math.random() * 0.28) : (Math.PI - 0.32 - Math.random() * 0.28);
        const speed = 7.5 + Math.random() * 3.5;
        shootingStar = {
          x: startX * width,
          y: startY * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          len: 75 + Math.random() * 55,
          life: 0,
          maxLife: 48 + Math.random() * 20
        };
      };

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = canvas.clientWidth || window.innerWidth;
        height = canvas.clientHeight || window.innerHeight;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize);

      const draw = (time) => {
        if (canvas.closest(".is-hidden")) {
          window.removeEventListener("resize", resize);
          return;
        }

        ctx.clearRect(0, 0, width, height);

        stars.forEach((s) => {
          if (!reducedMotion) {
            s.x += s.vx;
            s.y += s.vy;
            if (s.y < -0.02) s.y = 1.02;
            if (s.x < -0.02) s.x = 1.02;
            if (s.x > 1.02) s.x = -0.02;
          }

          const twinkle = reducedMotion
            ? s.alpha
            : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * s.twinkleSpeed + s.phase));
          const finalAlpha = s.alpha * twinkle;
          const sx = s.x * width;
          const sy = s.y * height;
          const [r, g, b] = s.tint;

          ctx.beginPath();
          ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${finalAlpha.toFixed(3)})`;
          ctx.fill();

          if (s.sparkle && finalAlpha > 0.55) {
            const arm = s.r * 3.1;
            ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(finalAlpha * 0.45).toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(sx - arm, sy);
            ctx.lineTo(sx + arm, sy);
            ctx.moveTo(sx, sy - arm);
            ctx.lineTo(sx, sy + arm);
            ctx.stroke();
          }
        });

        // Occasional shooting star
        if (!reducedMotion) {
          if (!shootingStar && time >= nextShootTime) {
            spawnShootingStar();
          }
          if (shootingStar) {
            const st = shootingStar;
            st.x += st.vx;
            st.y += st.vy;
            st.life += 1;

            const progress = st.life / st.maxLife;
            const alpha = progress < 0.2 ? progress / 0.2 : Math.max(0, 1 - (progress - 0.2) / 0.8);
            const mag = Math.hypot(st.vx, st.vy) || 1;
            const tailX = st.x - (st.vx / mag) * st.len;
            const tailY = st.y - (st.vy / mag) * st.len;

            const grad = ctx.createLinearGradient(tailX, tailY, st.x, st.y);
            grad.addColorStop(0, "rgba(235, 208, 149, 0)");
            grad.addColorStop(0.65, `rgba(255, 240, 204, ${(alpha * 0.45).toFixed(3)})`);
            grad.addColorStop(1, `rgba(255, 252, 242, ${(alpha * 0.95).toFixed(3)})`);

            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.8;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(tailX, tailY);
            ctx.lineTo(st.x, st.y);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(st.x, st.y, 2.1, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 252, 240, ${alpha.toFixed(3)})`;
            ctx.fill();

            if (st.life >= st.maxLife) {
              shootingStar = null;
              nextShootTime = time + 5000 + Math.random() * 5500;
            }
          }
        }

        if (!reducedMotion) {
          requestAnimationFrame(draw);
        }
      };
      requestAnimationFrame(draw);
    }
  };
})();
