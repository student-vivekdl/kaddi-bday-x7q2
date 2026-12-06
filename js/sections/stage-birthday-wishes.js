/**
 * ============================================================================
 *  FINAL WISHES: "For You, On Your Day"
 *  Calm midnight opening, 6 ink-bloom wish cards with face-safe portraits,
 *  big shimmer + rose-gold fireworks finale, optional voice note, optional
 *  real-life gift line, and a keepsake Ken Burns photo end screen.
 * ============================================================================
 */
(function () {
  "use strict";

  window.BirthdayApp.stages.birthdayWishes = {
    label: "For You 💖",

    mount(container, app) {
      const rootCfg = app.config;
      if (rootCfg.birthdayWishesEnabled === false) return false;
      const cfg = rootCfg.birthdayWishes;
      if (!cfg) return false;

      const wishes = Array.isArray(cfg.wishes) ? cfg.wishes : [];
      if (wishes.length === 0) return false;

      container.classList.add("stage-birthday-wishes");
      container.innerHTML = `
        <canvas class="bw-ambient-canvas" aria-hidden="true"></canvas>
        <div class="bw-dim-curtain" aria-hidden="true"></div>

        <div class="stage-inner bw-inner">
          <header class="stage-header bw-opening reveal-up">
            <div class="bw-diya-wrap">${app.utils.createDiyaMarkup("bw-diya")}</div>
            <span class="stage-eyebrow"></span>
            <h2 class="bw-opening-line"></h2>
          </header>

          <!-- 6 Wish Cards (One at a time) -->
          <div class="bw-wishes-stage">
            <div class="bw-wish-progress" aria-live="polite"></div>

            <article class="bw-wish-card glass-card reveal-up">
              <div class="bw-wish-photo-wrap mysore-photo-wrap">
                <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
                <img class="bw-wish-img" loading="lazy" alt="" />
              </div>

              <div class="bw-wish-body">
                <h3 class="bw-wish-title"></h3>
                <p class="bw-wish-text"></p>
                <div class="bw-wish-actions">
                  <button type="button" class="btn-primary bw-next-btn"></button>
                </div>
              </div>
            </article>

            <div class="bw-kannada-blessing reveal-up">
              <p class="bw-blessing-kn" lang="kn"></p>
              <p class="bw-blessing-en"></p>
            </div>
          </div>

          <!-- Optional fallback candlelit cake (only shown if main finale cake is absent) -->
          <div class="bw-fallback-cake glass-card is-hidden">
            <h3 class="bw-cake-title"></h3>
            <div class="bw-cake-visual" aria-hidden="true">
              <div class="bw-cake-candle"><span class="bw-cake-flame"></span></div>
              <div class="cake-tier-top"></div>
              <div class="cake-tier-bottom"></div>
            </div>
            <button type="button" class="btn-primary bw-cake-btn"></button>
          </div>

          <!-- The Big Moment & End Screen -->
          <div class="bw-finale-wrap is-hidden">
            ${
              app.isEiffelEnabled
                ? `<div class="bw-eiffel-backdrop" aria-hidden="true">
                     ${app.utils.createRealisticEiffelMarkup({
                       extraClass: "bw-realistic-tower",
                       lazy: true,
                       withSweep: true,
                       withSparkles: true,
                       variant: "lit"
                     })}
                   </div>`
                : ""
            }
            <div class="bw-big-moment-box">
              <h2 class="bw-giant-shimmer"></h2>
            </div>

            <!-- Optional Voice Message (hidden silently if assets/voice-note.mp3 missing) -->
            <div class="bw-voice-slot"></div>

            <!-- Optional Real-Life Reveal Line -->
            <div class="bw-real-gift-box glass-card is-hidden" role="status" aria-live="polite">
              <p class="bw-real-gift-line"></p>
            </div>

            <!-- The End Screen -->
            <div class="bw-end-screen glass-card is-hidden">
              <div class="bw-end-slideshow">
                <div class="bw-end-slide is-active">
                  <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
                  <img class="bw-end-img" alt="" />
                </div>
                <div class="bw-end-slide">
                  <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
                  <img class="bw-end-img" alt="" />
                </div>
              </div>

              <div class="bw-end-copy">
                <h3 class="bw-end-title"></h3>
                ${
                  app.isEiffelEnabled
                    ? `<div class="bw-french-signoff">
                         <p class="bw-french-fr" lang="fr"></p>
                         <p class="bw-french-en"></p>
                       </div>`
                    : ""
                }
                <p class="bw-end-sig"></p>
                <div class="bw-end-actions">
                  <button type="button" class="btn-primary bw-replay-btn"></button>
                  <button type="button" class="btn-secondary bw-keep-btn"></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      // Populate config strings
      container.querySelector(".stage-eyebrow").textContent = cfg.eyebrow || "For You, On Your Day";
      container.querySelector(".bw-opening-line").textContent = cfg.openingLine || "One more thing, ಕಡ್ಡಿ...";
      container.querySelector(".bw-blessing-kn").textContent =
        cfg.kannadaBlessing || "ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು, ನನ್ನ ಜೀವವೇ";
      container.querySelector(".bw-blessing-en").textContent =
        cfg.kannadaBlessingEnglish || "Happy birthday, my life";
      container.querySelector(".bw-giant-shimmer").textContent =
        cfg.giantHeadline || "Happy Birthday, Niveditha 💖";
      container.querySelector(".bw-end-title").textContent =
        cfg.endTitle || "Happy Birthday, ಕಡ್ಡಿ 💖 Here's to many more years together.";
      if (app.isEiffelEnabled) {
        const bwFr = container.querySelector(".bw-french-fr");
        const bwEn = container.querySelector(".bw-french-en");
        if (bwFr) bwFr.textContent = rootCfg.eiffel?.finaleFrenchLine || "Toujours toi";
        if (bwEn) bwEn.textContent = rootCfg.eiffel?.finaleEnglishMeaning || "Always you";
      }
      container.querySelector(".bw-end-sig").textContent = cfg.endSignature || "Made with love by Dumma.";

      const wishesStage = container.querySelector(".bw-wishes-stage");
      const progressEl = container.querySelector(".bw-wish-progress");
      const wishCard = container.querySelector(".bw-wish-card");
      const photoWrap = container.querySelector(".bw-wish-photo-wrap");
      const wishImg = container.querySelector(".bw-wish-img");
      const wishTitleEl = container.querySelector(".bw-wish-title");
      const wishTextEl = container.querySelector(".bw-wish-text");
      const nextBtn = container.querySelector(".bw-next-btn");
      const fallbackCakeBox = container.querySelector(".bw-fallback-cake");
      const cakeBtn = container.querySelector(".bw-cake-btn");
      const finaleWrap = container.querySelector(".bw-finale-wrap");
      const voiceSlot = container.querySelector(".bw-voice-slot");
      const realGiftBox = container.querySelector(".bw-real-gift-box");
      const realGiftLine = container.querySelector(".bw-real-gift-line");
      const endScreen = container.querySelector(".bw-end-screen");
      const replayBtn = container.querySelector(".bw-replay-btn");
      const keepBtn = container.querySelector(".bw-keep-btn");

      nextBtn.textContent = cfg.nextButtonLabel || "Next 💖";
      container.querySelector(".bw-cake-title").textContent = cfg.cakeFallbackTitle || "Make a wish ✨";
      cakeBtn.textContent = cfg.cakeFallbackButton || "Blow Out Candle 🕯️";
      replayBtn.textContent = cfg.replayButtonLabel || "Replay our story";
      keepBtn.textContent = cfg.keepForeverLabel || "Keep this forever 💌";

      if (voiceSlot && app.utils.createVoicePlayerCard) {
        const bwVoiceCard = app.utils.createVoicePlayerCard({
          title: cfg.voiceTitle || rootCfg.media?.voicePrompt || "Press play, I recorded this for you 🎧",
          subtitle: cfg.voiceSubtitle || rootCfg.media?.voiceCaption,
          endedLine: rootCfg.media?.voiceEndedLine || "I meant every word 💖"
        });
        bwVoiceCard.classList.add("bw-voice-card-inner");
        voiceSlot.appendChild(bwVoiceCard);
      }

      // Resolve focus values from herGallery if available
      const herFocusMap = new Map();
      (rootCfg.herGallery || []).forEach((item) => {
        if (item?.file) herFocusMap.set(item.file, item.focus || "50% 25%");
      });

      // Ambient drifting stars + rose petals + lanterns + firework bursts canvas
      const fxCtrl = this.startAtmosphereCanvas(
        container.querySelector(".bw-ambient-canvas"),
        app.prefersReducedMotion
      );

      // Render current wish card
      let wishIdx = 0;
      let transitioning = false;

      const renderWish = (idx) => {
        const w = wishes[idx];
        if (!w) return;
        const focus = w.focus || herFocusMap.get(w.photo) || "50% 25%";

        progressEl.textContent = `${idx + 1} / ${wishes.length}`;
        wishCard.classList.remove("is-bloom-in");
        void wishCard.offsetWidth;
        wishCard.classList.add("is-bloom-in");

        wishTitleEl.textContent = w.title || "";
        wishTextEl.textContent = w.text || "";

        photoWrap.classList.remove("is-contain-fallback");
        const src = w.photo || rootCfg.herGallery?.[idx]?.file || rootCfg.intro?.heroPhoto || "";
        wishImg.src = src;
        wishImg.alt = w.title || rootCfg.herNickname || "Niveditha";
        app.utils.attachImageFallback(wishImg, src);
        app.utils.applySmartPhotoFocus(wishImg, focus, {
          wrapEl: photoWrap,
          containIfClipped: true
        });
      };
      renderWish(0);

      // End Screen slideshow using all herGallery photos
      const startEndSlideshow = () => {
        endScreen.classList.remove("is-hidden");
        const herPhotos = Array.isArray(rootCfg.herGallery) && rootCfg.herGallery.length > 0
          ? rootCfg.herGallery.map((p) => ({
              src: p.file,
              focus: p.focus || "50% 25%",
              caption: p.caption || ""
            }))
          : wishes.map((w) => ({
              src: w.photo,
              focus: w.focus || "50% 25%",
              caption: w.title || ""
            }));

        const slides = herPhotos.filter((s) => s.src);
        if (slides.length === 0) return;

        const slideEls = Array.from(endScreen.querySelectorAll(".bw-end-slide"));
        let activeLayer = 1;
        let slideIdx = 0;

        const showSlide = (i) => {
          const item = slides[i];
          const nextLayer = 1 - activeLayer;
          const prevEl = slideEls[activeLayer];
          const nextEl = slideEls[nextLayer];
          const nextImg = nextEl.querySelector(".bw-end-img");

          nextEl.classList.remove("is-contain-fallback");
          nextImg.src = item.src;
          nextImg.alt = item.caption || rootCfg.herNickname || "Niveditha";
          app.utils.attachImageFallback(nextImg, item.src);
          app.utils.applySmartPhotoFocus(nextImg, item.focus, {
            wrapEl: nextEl,
            containIfClipped: true
          });

          nextImg.classList.remove("is-ken-active");
          void nextImg.offsetWidth;
          nextImg.classList.add("is-ken-active");

          prevEl.classList.remove("is-active");
          nextEl.classList.add("is-active");
          activeLayer = nextLayer;
        };

        if (slides.length > 1) {
          const preloadImg = slideEls[0].querySelector(".bw-end-img");
          preloadImg.src = slides[1].src;
        }
        showSlide(0);

        if (slides.length > 1) {
          setInterval(() => {
            slideIdx = (slideIdx + 1) % slides.length;
            showSlide(slideIdx);
          }, app.prefersReducedMotion ? 5200 : 4000);
        }
      };

      // Big Moment reveal sequence
      const revealCelebration = () => {
        finaleWrap.classList.remove("is-hidden");
        app.audio?.swell?.();
        app.utils.fireConfetti?.({
          particleCount: 115,
          spread: 95,
          colors: ["#ebd095", "#fff2c9", "#f4a7bb", "#e66b8c"]
        });
        fxCtrl.launchFireworkWaves(3);

        const giftText = typeof cfg.realGiftLine === "string" ? cfg.realGiftLine.trim() : "";
        setTimeout(() => {
          if (giftText) {
            realGiftLine.textContent = giftText;
            realGiftBox.classList.remove("is-hidden");
            app.utils.fireConfetti?.({
              particleCount: 75,
              spread: 80,
              colors: ["#ebd095", "#fff2c9", "#f4a7bb"]
            });
          }
        }, app.prefersReducedMotion ? 100 : 1200);

        setTimeout(() => {
          startEndSlideshow();
        }, app.prefersReducedMotion ? 150 : 2100);
      };

      const startBigMoment = async () => {
        wishesStage.classList.add("is-hidden");
        const hasExistingCake = Boolean(document.querySelector("#stage-finale .cake-stage"));

        if (!app.prefersReducedMotion) {
          container.classList.add("is-dim-moment");
          await new Promise((r) => setTimeout(r, 2000));
          container.classList.remove("is-dim-moment");
        }

        if (!hasExistingCake) {
          fallbackCakeBox.classList.remove("is-hidden");
          cakeBtn.addEventListener(
            "click",
            () => {
              app.utils.vibrate?.(10);
              fallbackCakeBox.classList.add("is-blown");
              setTimeout(() => {
                fallbackCakeBox.classList.add("is-hidden");
                revealCelebration();
              }, app.prefersReducedMotion ? 50 : 450);
            },
            { once: true }
          );
          return;
        }

        revealCelebration();
      };

      nextBtn.addEventListener("click", () => {
        if (transitioning) return;
        app.utils.vibrate?.(10);
        app.audio?.playSfx?.("chime");

        nextBtn.classList.remove("is-heart-pulse");
        void nextBtn.offsetWidth;
        nextBtn.classList.add("is-heart-pulse");

        if (wishIdx < wishes.length - 1) {
          transitioning = true;
          setTimeout(() => {
            wishIdx += 1;
            renderWish(wishIdx);
            transitioning = false;
          }, app.prefersReducedMotion ? 0 : 220);
        } else {
          transitioning = true;
          startBigMoment();
        }
      });

      replayBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        app.replayFromTop();
      });

      keepBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        const card = document.createElement("div");
        card.className = "letter-modal-card bw-keepsake-modal";
        card.innerHTML = `
          <span class="stage-eyebrow">Saved In Your Heart 💖</span>
          <h3 class="map-memory-title" style="margin-bottom:8px;">Keep This Forever</h3>
          <p style="margin:0 0 18px; color:var(--text-soft); line-height:1.7;">
            Every photo, poem, and birthday wish here belongs to you, ಕಡ್ಡಿ. Bookmark this page or download all 6 birthday wishes as a keepsake note anytime.
          </p>
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:10px;">
            <button type="button" class="btn-primary bw-download-note-btn">Download Wishes (.txt) 💌</button>
            <button type="button" class="btn-secondary bw-modal-done-btn">Done 💖</button>
          </div>
        `;
        card.querySelector(".bw-download-note-btn").addEventListener("click", () => {
          const lines = [
            cfg.giantHeadline || "Happy Birthday, Niveditha 💖",
            "",
            ...wishes.map((w, i) => `${i + 1}. ${w.title}\n   ${w.text}`),
            "",
            `${cfg.kannadaBlessing || "ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು, ನನ್ನ ಜೀವವೇ"} (${cfg.kannadaBlessingEnglish || "Happy birthday, my life"})`,
            cfg.endSignature || "Made with love by Dumma."
          ];
          const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "birthday-wishes-kaddi.txt";
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        });
        card.querySelector(".bw-modal-done-btn").addEventListener("click", () => app.utils.closeModal());
        app.utils.openModal(card);
      });

      return true;
    },

    startAtmosphereCanvas(canvas, reducedMotion) {
      if (!canvas) {
        return { launchFireworkWaves() {} };
      }
      const ctx = canvas.getContext("2d");
      let w = 0;
      let h = 0;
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

      const stars = Array.from({ length: 42 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        vy: 0.00004 + Math.random() * 0.00008
      }));

      const petals = Array.from({ length: 14 }, () => ({
        x: Math.random(),
        y: Math.random(),
        size: 4 + Math.random() * 4,
        vx: (Math.random() - 0.5) * 0.28,
        vy: 0.35 + Math.random() * 0.45,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.025
      }));

      const lanterns = Array.from({ length: 5 }, (_, i) => ({
        x: 0.12 + i * 0.19 + Math.random() * 0.06,
        y: 0.25 + Math.random() * 0.65,
        vy: 0.16 + Math.random() * 0.14,
        sway: Math.random() * Math.PI * 2
      }));

      const sparks = [];
      const spawnBurst = (bx, by) => {
        if (reducedMotion) return;
        const palette = ["#f4a7bb", "#ebd095", "#e66b8c", "#fff2c9"];
        for (let i = 0; i < 36; i++) {
          const ang = (i / 36) * Math.PI * 2 + Math.random() * 0.15;
          const spd = 1.3 + Math.random() * 2.8;
          sparks.push({
            x: bx,
            y: by,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 1,
            decay: 0.013 + Math.random() * 0.008,
            color: palette[i % palette.length],
            size: 1.8 + Math.random() * 1.6
          });
        }
      };

      const launchFireworkWaves = (waves = 3) => {
        if (reducedMotion) return;
        for (let wv = 0; wv < waves; wv++) {
          setTimeout(() => {
            spawnBurst(w * (0.26 + Math.random() * 0.48), h * (0.16 + Math.random() * 0.26));
            spawnBurst(w * (0.2 + Math.random() * 0.6), h * (0.18 + Math.random() * 0.24));
          }, wv * 700);
        }
      };

      let running = true;
      const tick = (now) => {
        if (!running) return;
        ctx.clearRect(0, 0, w, h);

        // Stars
        stars.forEach((s) => {
          if (!reducedMotion) {
            s.y -= s.vy;
            if (s.y < 0) s.y = 1;
          }
          const alpha = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(now * 0.0018 + s.phase));
          ctx.fillStyle = `rgba(255, 244, 224, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Floating sky lanterns
        lanterns.forEach((l) => {
          if (!reducedMotion) {
            l.y -= l.vy / Math.max(400, h);
            if (l.y < -0.1) l.y = 1.08;
          }
          const lx = l.x * w + Math.sin(now * 0.0009 + l.sway) * 14;
          const ly = l.y * h;
          const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, 20);
          glow.addColorStop(0, "rgba(255, 222, 148, 0.42)");
          glow.addColorStop(1, "rgba(255, 175, 92, 0)");
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(lx, ly, 20, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "rgba(244, 175, 96, 0.72)";
          ctx.beginPath();
          ctx.roundRect?.(lx - 5, ly - 7, 10, 14, 3);
          ctx.fill();
        });

        // Rose petals
        if (!reducedMotion) {
          petals.forEach((p) => {
            p.x += p.vx / Math.max(400, w);
            p.y += p.vy / Math.max(500, h);
            p.rot += p.vRot;
            if (p.y > 1.05) {
              p.y = -0.05;
              p.x = Math.random();
            }
            ctx.save();
            ctx.translate(p.x * w, p.y * h);
            ctx.rotate(p.rot);
            ctx.fillStyle = "rgba(244, 167, 187, 0.34)";
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });
        }

        // Fireworks sparks
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.032;
          sp.life -= sp.decay;
          if (sp.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = Math.max(0, sp.life);
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (!reducedMotion) {
          requestAnimationFrame(tick);
        }
      };

      if (reducedMotion) {
        tick(0);
      } else {
        requestAnimationFrame(tick);
      }

      return { launchFireworkWaves };
    }
  };
})();
