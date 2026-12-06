/**
 * ============================================================================
 *  STAGE 9: THE LOVE LETTER (Wax-Seal Break + Parchment Glass Typewriter)
 * ============================================================================
 */
(function () {
  "use strict";

  window.BirthdayApp.stages.loveLetter = {
    label: "Love Letter",

    mount(container, app) {
      const cfg = app.config.loveLetter;

      container.innerHTML = `
        <canvas class="letter-petals-canvas" aria-hidden="true"></canvas>
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow">Chapter VIII · From Me To You</span>
            <h2 class="stage-title letter-foil-title"></h2>
          </header>

          <div class="love-letter-wrap reveal-up">
            <div class="seal-card glass-card">
              ${app.utils.createTempleCornerMarkup()}
              <div class="letter-diya-row">
                ${app.utils.createDiyaMarkup("letter-diya")}
              </div>
              <p class="polaroid-caption" style="margin:0;">A sealed letter for your 19th birthday</p>
              <button type="button" class="wax-seal-btn" aria-label="Break wax seal and open letter">
                ${app.config.herNickname}
              </button>
              <p class="gate-hint seal-label"></p>
            </div>

            <article class="parchment-glass glass-card is-hidden" aria-live="polite">
              ${app.utils.createTempleCornerMarkup()}
              <div class="letter-diya-row">
                ${app.utils.createDiyaMarkup("letter-diya")}
              </div>
              <div class="letter-salutation-wrap">
                <p class="letter-salutation"></p>
                <svg class="letter-ink-underline" viewBox="0 0 240 12" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M4 7 Q 66 2 126 7 T 236 6" fill="none" stroke="rgba(235, 208, 149, 0.78)" stroke-width="1.9" stroke-linecap="round" />
                </svg>
              </div>
              <div class="letter-body"></div>
              <div class="letter-kannada-block is-hidden">
                <p class="letter-kannada-line" lang="kn"></p>
                <p class="letter-kannada-meaning"></p>
              </div>
              <div class="letter-signoff is-hidden">
                <span class="letter-signoff-prefix" style="color:var(--text-soft);"></span>
                <span class="letter-signoff-name"></span>
                ${
                  app.isEiffelEnabled
                    ? `<p class="letter-french-signoff" lang="fr"></p>
                       <p class="letter-french-meaning"></p>`
                    : ""
                }
              </div>
              ${
                app.isEiffelEnabled
                  ? `<aside class="letter-postcard is-hidden" aria-label="Paris vintage postcard">
                       <div class="postcard-header-row">
                         <span class="postcard-title"></span>
                         <div class="postcard-stamps">
                           <svg class="postcard-postmark" viewBox="0 0 64 64" aria-hidden="true">
                             <circle cx="32" cy="32" r="26" fill="none" stroke="rgba(244,167,187,0.7)" stroke-width="1.2" stroke-dasharray="3 2" />
                             <circle cx="32" cy="32" r="18" fill="none" stroke="rgba(235,208,149,0.5)" stroke-width="0.9" />
                             <path d="M32 40 C31 39 24 34.4 24 29.6 24 27 26 25 28.5 25c1.5 0 2.8.8 3.5 2 .7-1.2 2-2 3.5-2 2.5 0 4.5 2 4.5 4.6 0 4.8-7 9.4-8 10.4z" fill="rgba(244,167,187,0.85)" />
                           </svg>
                           <div class="postcard-stamp-box">
                             ${app.utils.createEiffelSvg("outline", "postcard-eiffel-svg")}
                             <span class="postcard-stamp-city"></span>
                           </div>
                         </div>
                       </div>
                       <div class="postcard-body-grid">
                         <div class="postcard-photo-wrap mysore-photo-wrap is-hidden">
                           <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
                           <img class="postcard-photo" loading="lazy" alt="" />
                         </div>
                         <div class="postcard-note-col">
                           <p class="postcard-message"></p>
                           <p class="postcard-postmark-label"></p>
                         </div>
                       </div>
                     </aside>`
                  : ""
              }
              <div class="letter-controls-row">
                <button type="button" class="btn-secondary faster-type-btn">Tap to read faster ⚡</button>
                <button type="button" class="btn-secondary skip-type-btn">Show full letter</button>
              </div>
            </article>
          </div>
        </div>
      `;

      container.querySelector(".stage-title").textContent = cfg.sectionTitle;
      container.querySelector(".seal-label").textContent = cfg.sealLabel;
      container.querySelector(".letter-salutation").textContent = cfg.salutation;
      container.querySelector(".letter-signoff-prefix").textContent = cfg.signOffPrefix;
      container.querySelector(".letter-signoff-name").textContent = cfg.signOffName;

      const sealCard = container.querySelector(".seal-card");
      const sealBtn = container.querySelector(".wax-seal-btn");
      const parchment = container.querySelector(".parchment-glass");
      const bodyEl = container.querySelector(".letter-body");
      const kannadaBlock = container.querySelector(".letter-kannada-block");
      const kannadaLineEl = container.querySelector(".letter-kannada-line");
      const kannadaMeaningEl = container.querySelector(".letter-kannada-meaning");
      const signoffEl = container.querySelector(".letter-signoff");
      const fasterBtn = container.querySelector(".faster-type-btn");
      const skipBtn = container.querySelector(".skip-type-btn");
      const controlsRow = container.querySelector(".letter-controls-row");

      if (cfg.kannadaLine && kannadaLineEl) {
        kannadaLineEl.textContent = cfg.kannadaLine;
        if (kannadaMeaningEl) kannadaMeaningEl.textContent = cfg.kannadaMeaning || "";
      }

      const postcardEl = container.querySelector(".letter-postcard");
      if (app.isEiffelEnabled) {
        const eCfg = app.config.eiffel || {};
        const frSign = container.querySelector(".letter-french-signoff");
        const frMean = container.querySelector(".letter-french-meaning");
        if (frSign) frSign.textContent = eCfg.loveLetterFrenchSignOff || "Je t'aime, pour toujours";
        if (frMean) frMean.textContent = eCfg.loveLetterFrenchMeaning || "I love you, forever";

        if (postcardEl) {
          postcardEl.querySelector(".postcard-title").textContent = eCfg.postcardTitle || "Carte Postale · Paris";
          postcardEl.querySelector(".postcard-stamp-city").textContent = eCfg.postcardStampText || "PARIS";
          postcardEl.querySelector(".postcard-message").textContent =
            eCfg.postcardLine || "Wish you were here, with me, always.";
          postcardEl.querySelector(".postcard-postmark-label").textContent =
            eCfg.postcardPostmarkText || "MYSORE ♥ PARIS";

          if (eCfg.postcardPhoto) {
            const pcWrap = postcardEl.querySelector(".postcard-photo-wrap");
            const pcImg = postcardEl.querySelector(".postcard-photo");
            pcWrap.classList.remove("is-hidden");
            pcImg.src = eCfg.postcardPhoto;
            pcImg.alt = eCfg.postcardLine || "Paris postcard memory";
            pcImg.addEventListener("error", () => pcWrap.classList.add("is-hidden"), { once: true });
            app.utils.applySmartPhotoFocus(pcImg, eCfg.postcardPhotoFocus || "50% 25%", {
              wrapEl: pcWrap,
              containIfClipped: true
            });
          }
        }
      }

      let cancelledTyping = false;
      let speedMultiplier = 1;

      const revealClosing = () => {
        if (cfg.kannadaLine && kannadaBlock) {
          kannadaBlock.classList.remove("is-hidden");
        }
        signoffEl.classList.remove("is-hidden");
        postcardEl?.classList.remove("is-hidden");
        controlsRow?.classList.add("is-hidden");
      };

      const showFullImmediately = () => {
        cancelledTyping = true;
        bodyEl.innerHTML = "";
        cfg.paragraphs.forEach((txt) => {
          const p = document.createElement("p");
          p.textContent = txt;
          bodyEl.appendChild(p);
        });
        revealClosing();
      };

      fasterBtn?.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        if (speedMultiplier < 2.5) {
          speedMultiplier = 2.8;
          fasterBtn.textContent = "Even faster ⚡⚡";
        } else {
          speedMultiplier = 5.5;
          fasterBtn.textContent = "Reading fast ✨";
          fasterBtn.disabled = true;
        }
      });

      skipBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        showFullImmediately();
      });

      sealBtn.addEventListener("click", async () => {
        sealBtn.disabled = true;
        app.utils.vibrate?.(10);
        app.audio.playSfx?.("pageTurn");
        sealBtn.classList.add("is-breaking");
        await new Promise((r) => setTimeout(r, 600));
        sealCard.classList.add("is-hidden");
        parchment.classList.remove("is-hidden");
        requestAnimationFrame(() => parchment.classList.add("is-letter-open"));

        if (app.prefersReducedMotion) {
          showFullImmediately();
          return;
        }

        const wait = (ms) => new Promise((r) => setTimeout(r, Math.max(16, ms / speedMultiplier)));

        for (const para of cfg.paragraphs) {
          if (cancelledTyping) return;
          const p = document.createElement("p");
          bodyEl.appendChild(p);
          const tokens = para.split(/(\s+)/);
          for (const tok of tokens) {
            if (cancelledTyping) return;
            if (/^\s+$/.test(tok)) {
              p.appendChild(document.createTextNode(tok));
              continue;
            }
            const span = document.createElement("span");
            span.className = "ink-word";
            span.textContent = tok;
            p.appendChild(span);

            // Natural pauses at commas, dashes, and full stops
            let pause = 95;
            if (/[,;—]$/.test(tok)) pause = 290;
            else if (/[.!?]$/.test(tok)) pause = 460;
            await wait(pause);
          }
          await wait(340);
        }

        if (!cancelledTyping) {
          revealClosing();
        }
      });

      this.startRosePetals(container.querySelector(".letter-petals-canvas"), container, app.prefersReducedMotion);
    },

    startRosePetals(canvas, sectionEl, reducedMotion) {
      if (!canvas || reducedMotion) return;
      const ctx = canvas.getContext("2d");
      let w = 0;
      let h = 0;
      let isVisible = false;
      let animId = null;

      const petals = Array.from({ length: 16 }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: 5 + Math.random() * 5,
        vy: 0.00055 + Math.random() * 0.0007,
        vx: (Math.random() - 0.5) * 0.00035,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.018,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.22 + Math.random() * 0.25,
        rose: Math.random() < 0.65
      }));

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.clientWidth || window.innerWidth;
        h = canvas.clientHeight || 600;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize, { passive: true });

      const draw = (t) => {
        if (!isVisible) {
          animId = null;
          return;
        }
        ctx.clearRect(0, 0, w, h);
        petals.forEach((p) => {
          p.y += p.vy;
          p.x += p.vx + Math.sin(t * 0.0012 + p.swayPhase) * 0.00028;
          p.rot += p.vRot;
          if (p.y > 1.06) {
            p.y = -0.06;
            p.x = Math.random();
          }
          if (p.x < -0.05) p.x = 1.05;
          if (p.x > 1.05) p.x = -0.05;

          ctx.save();
          ctx.translate(p.x * w, p.y * h);
          ctx.rotate(p.rot);
          ctx.globalAlpha = p.alpha;
          ctx.fillStyle = p.rose ? "#e66b8c" : "#f4a7bb";
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.bezierCurveTo(p.size * 0.85, -p.size * 0.4, p.size * 0.75, p.size * 0.7, 0, p.size);
          ctx.bezierCurveTo(-p.size * 0.75, p.size * 0.7, -p.size * 0.85, -p.size * 0.4, 0, -p.size);
          ctx.fill();
          ctx.restore();
        });
        animId = requestAnimationFrame(draw);
      };

      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(
          (entries) => {
            isVisible = entries[0]?.isIntersecting || false;
            if (isVisible && !animId) {
              resize();
              animId = requestAnimationFrame(draw);
            }
          },
          { threshold: 0.05 }
        );
        io.observe(sectionEl);
      } else {
        isVisible = true;
        animId = requestAnimationFrame(draw);
      }
    }
  };
})();
