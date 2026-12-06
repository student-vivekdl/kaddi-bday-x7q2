/**
 * ============================================================================
 *  STAGE 10: FINAL SURPRISE (Star-Field Heart, Fireworks, Cake Blowout & Keepsake)
 * ============================================================================
 */
(function () {
  "use strict";

  window.BirthdayApp.stages.finale = {
    label: "Final Surprise",

    mount(container, app) {
      const cfg = app.config.finale;

      container.innerHTML = `
        ${
          app.isEiffelEnabled
            ? `<div class="finale-eiffel-backdrop" aria-hidden="true">
                 ${app.utils.createRealisticEiffelMarkup({
                   extraClass: "finale-realistic-tower",
                   lazy: true,
                   withSweep: true,
                   withBeacon: true,
                   withSparkles: true,
                   variant: "outline"
                 })}
               </div>`
            : ""
        }
        <canvas class="finale-canvas" aria-hidden="true"></canvas>
        <div class="finale-inner">
          <div class="finale-intro-box">
            <span class="stage-eyebrow">The Grand Finale</span>
            <p class="finale-star-prompt"></p>
            <button type="button" class="btn-primary open-gift-btn"></button>
          </div>

          <div class="finale-countdown is-hidden" aria-live="polite"></div>

          <div class="finale-celebration is-hidden">
            <h2 class="finale-headline"></h2>
            <p class="stage-subtitle finale-subhead"></p>
            <p class="finale-doctor-line is-hidden"></p>

            <div class="cake-stage glass-card">
              <div class="cake-svg-wrap">
                <div class="candles-row">
                  <button type="button" class="candle-btn" aria-label="Candle 1"><span class="candle-flame"></span></button>
                  <button type="button" class="candle-btn" aria-label="Candle 2"><span class="candle-flame"></span></button>
                  <button type="button" class="candle-btn" aria-label="Candle 3"><span class="candle-flame"></span></button>
                </div>
                <div class="cake-tier-top"></div>
                <div class="cake-tier-bottom"></div>
              </div>
              <p class="cake-hint" style="margin: 18px 0 12px; font-size:0.9rem; color:var(--text-soft);"></p>
              <button type="button" class="btn-secondary mic-blow-btn" style="min-height:44px; padding:8px 18px; font-size:0.85rem;">
                Blow with Microphone 🎤
              </button>
              <p class="mic-status" style="margin: 8px 0 0; font-size:0.82rem; color:var(--gold);"></p>
            </div>

            <div class="wish-reveal glass-card is-hidden">
              <h3 class="map-memory-title wish-title" style="margin-bottom:6px;"></h3>
              <p class="wish-sub" style="margin:0; color:var(--text-soft);"></p>
            </div>

            <div class="real-reveal-box glass-card is-hidden">
              <span class="stage-eyebrow">One Last Thing...</span>
              <p class="real-reveal-line"></p>
            </div>

            <div class="slideshow-card glass-card is-hidden">
              <span class="stage-eyebrow">Memories In Motion</span>
              <h3 class="polaroid-title slideshow-heading" style="margin-top:0;"></h3>
              <div class="slideshow-stage">
                <div class="slideshow-slide is-active">
                  <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
                  <img class="slideshow-img" alt="" />
                </div>
                <div class="slideshow-slide">
                  <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
                  <img class="slideshow-img" alt="" />
                </div>
              </div>
              <p class="polaroid-caption slideshow-caption"></p>
            </div>

            <div class="keepsake-box glass-card is-hidden">
              <h3 class="finale-end-message keepsake-title"></h3>
              <p class="keepsake-sub" style="color:var(--text-soft); margin:0 auto 18px; max-width: var(--measure-prose);"></p>
              <button type="button" class="btn-primary replay-btn"></button>
            </div>
          </div>
        </div>
      `;

      container.querySelector(".finale-star-prompt").textContent = cfg.starPrompt;
      const openGiftBtn = container.querySelector(".open-gift-btn");
      openGiftBtn.textContent = cfg.giftButtonLabel;
      container.querySelector(".finale-headline").textContent = cfg.birthdayHeadline;
      container.querySelector(".finale-subhead").textContent = cfg.birthdaySubhead;
      const docLineEl = container.querySelector(".finale-doctor-line");
      if (docLineEl && cfg.doctorBirthdayLine && app.config.dreamEnabled !== false) {
        docLineEl.textContent = cfg.doctorBirthdayLine;
        docLineEl.classList.remove("is-hidden");
      }
      container.querySelector(".cake-hint").textContent = cfg.cakeHint;
      container.querySelector(".wish-title").textContent = cfg.wishMessage;
      container.querySelector(".wish-sub").textContent = cfg.wishSubtext;
      container.querySelector(".real-reveal-line").textContent = cfg.realLifeReveal;
      container.querySelector(".keepsake-title").textContent = cfg.keepsakeTitle;
      container.querySelector(".keepsake-sub").textContent = cfg.keepsakeSubtitle;
      const replayBtn = container.querySelector(".replay-btn");
      replayBtn.textContent = cfg.replayLabel;

      const canvas = container.querySelector(".finale-canvas");
      const starCtrl = this.startStarHeartAndFireworks(canvas, app.prefersReducedMotion);

      const introBox = container.querySelector(".finale-intro-box");
      const countdownEl = container.querySelector(".finale-countdown");
      const celebBox = container.querySelector(".finale-celebration");
      const candleBtns = Array.from(container.querySelectorAll(".candle-btn"));
      const micBtn = container.querySelector(".mic-blow-btn");
      const micStatus = container.querySelector(".mic-status");
      const wishBox = container.querySelector(".wish-reveal");
      const realRevealBox = container.querySelector(".real-reveal-box");
      const slideshowCard = container.querySelector(".slideshow-card");
      const keepsakeBox = container.querySelector(".keepsake-box");
      const slideshowHeading = container.querySelector(".slideshow-heading");
      if (slideshowHeading) {
        slideshowHeading.textContent = cfg.slideshowTitle || "Us, Through Every Frame ✨";
      }

      // Collect unique photos with their configured focus & caption for the final slideshow
      const collectSlides = () => {
        const seen = new Set();
        const slides = [];
        const add = (src, focus, caption) => {
          if (!src || seen.has(src)) return;
          seen.add(src);
          slides.push({ src, focus: focus || "50% 25%", caption: caption || "" });
        };
        add(app.config.intro?.heroPhoto, app.config.intro?.heroFocus, `${app.config.herNickname} 💖`);
        app.config.timeline?.entries?.forEach((e) => add(e.photo, e.focus, e.title || e.caption));
        app.config.timeline?.specialPlace?.photos?.forEach((p) => add(p.src, p.focus, p.caption));
        app.config.gallery?.photos?.forEach((p) => add(p.src, p.focus, p.caption));
        app.config.map?.pins?.forEach((p) => add(p.photo, p.focus, p.name));
        return slides;
      };

      let slideshowTimer = null;
      const startSlideshow = () => {
        const slides = collectSlides();
        if (!slideshowCard || slides.length === 0) return;
        slideshowCard.classList.remove("is-hidden");

        const slideEls = Array.from(slideshowCard.querySelectorAll(".slideshow-slide"));
        const captionEl = slideshowCard.querySelector(".slideshow-caption");
        let activeLayer = 0;
        let idx = 0;

        const showSlide = (slideIdx) => {
          const item = slides[slideIdx];
          const nextLayer = 1 - activeLayer;
          const nextWrap = slideEls[nextLayer];
          const prevWrap = slideEls[activeLayer];
          const nextImg = nextWrap.querySelector(".slideshow-img");

          nextWrap.classList.remove("is-contain-fallback");
          nextImg.src = item.src;
          nextImg.alt = item.caption || app.config.herNickname;
          app.utils.attachImageFallback(nextImg, item.src);
          app.utils.applySmartPhotoFocus(nextImg, item.focus, {
            wrapEl: nextWrap,
            containIfClipped: true
          });

          // Retrigger Ken Burns smoothly
          nextImg.classList.remove("is-ken-active");
          void nextImg.offsetWidth;
          nextImg.classList.add("is-ken-active");

          prevWrap.classList.remove("is-active");
          nextWrap.classList.add("is-active");
          activeLayer = nextLayer;
          if (captionEl) captionEl.textContent = item.caption;
        };

        // Prime both layers immediately so no empty <img> exists before the first transition
        if (slides.length > 1) {
          const preloadWrap = slideEls[1];
          const preloadImg = preloadWrap.querySelector(".slideshow-img");
          preloadImg.src = slides[1].src;
          preloadImg.alt = slides[1].caption || app.config.herNickname;
          app.utils.attachImageFallback(preloadImg, slides[1].src);
          app.utils.applySmartPhotoFocus(preloadImg, slides[1].focus, {
            wrapEl: preloadWrap,
            containIfClipped: true
          });
        } else {
          slideEls[1]?.remove();
        }
        activeLayer = 1;
        showSlide(0);

        if (slides.length > 1) {
          clearInterval(slideshowTimer);
          slideshowTimer = setInterval(() => {
            idx = (idx + 1) % slides.length;
            showSlide(idx);
          }, app.prefersReducedMotion ? 5000 : 3800);
        }
      };

      let micStream = null;
      let audioCtx = null;
      let wishTriggered = false;

      const cleanupMic = () => {
        if (micStream) {
          micStream.getTracks().forEach((t) => t.stop());
          micStream = null;
        }
        if (audioCtx && audioCtx.state !== "closed") {
          audioCtx.close().catch(() => {});
          audioCtx = null;
        }
      };

      const checkAllBlown = () => {
        if (wishTriggered) return;
        const allOut = candleBtns.every((b) => b.classList.contains("is-blown"));
        if (!allOut) return;
        wishTriggered = true;
        cleanupMic();
        micBtn.classList.add("is-hidden");
        micStatus.textContent = "";
        wishBox.classList.remove("is-hidden");
        app.utils.fireConfetti({ particleCount: 110, spread: 95 });
        starCtrl.launchWaves(2);

        setTimeout(() => {
          realRevealBox.classList.remove("is-hidden");
        }, 900);
        setTimeout(() => {
          startSlideshow();
        }, 1600);
        setTimeout(() => {
          keepsakeBox.classList.remove("is-hidden");
        }, 2300);
      };

      const blowAllCandles = () => {
        candleBtns.forEach((b, i) => {
          setTimeout(() => {
            b.classList.add("is-blown");
            checkAllBlown();
          }, i * 160);
        });
      };

      candleBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          app.utils.vibrate?.(10);
          btn.classList.add("is-blown");
          checkAllBlown();
        });
      });

      micBtn.addEventListener("click", async () => {
        if (!navigator.mediaDevices?.getUserMedia) {
          micStatus.textContent = "Microphone unsupported here — just tap the candle flames ✨";
          return;
        }
        try {
          micStatus.textContent = "Listening... blow gently toward your mic 🌬️";
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          audioCtx = new AudioContextClass();
          const source = audioCtx.createMediaStreamSource(micStream);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);

          const buf = new Uint8Array(analyser.frequencyBinCount);
          const detectBlow = () => {
            if (wishTriggered || !micStream) return;
            analyser.getByteFrequencyData(buf);
            let sum = 0;
            for (let i = 0; i < buf.length; i++) sum += buf[i];
            const avg = sum / buf.length;
            if (avg > 44) {
              blowAllCandles();
              return;
            }
            requestAnimationFrame(detectBlow);
          };
          requestAnimationFrame(detectBlow);
        } catch (err) {
          console.warn("[BirthdayApp] Microphone permission denied or unavailable:", err.message);
          micStatus.textContent = "Mic denied — no worries, tap the candle flames to blow them out ✨";
          cleanupMic();
        }
      });

      let giftOpened = false;
      openGiftBtn.addEventListener("click", async () => {
        if (giftOpened) return;
        giftOpened = true;
        app.utils.vibrate?.(10);
        introBox.classList.add("is-hidden");

        if (!app.prefersReducedMotion) {
          const wait = (ms) => new Promise((r) => setTimeout(r, ms));
          container.classList.add("is-calm-dark");

          // 1) 3 seconds of calm darkness with a single twinkling star + Eiffel outline
          container.classList.add("is-eiffel-outline");
          starCtrl.setPhase("singleStar");
          await wait(3000);

          // 2) Tower lights up bottom-to-top while stars form a heart
          container.classList.add("is-eiffel-lit");
          starCtrl.setPhase("formingHeart");
          await wait(1900);

          // 3) Countdown "3... 2... 1..." in script font
          if (countdownEl) {
            countdownEl.classList.remove("is-hidden");
            for (const beat of ["3...", "2...", "1..."]) {
              countdownEl.textContent = beat;
              countdownEl.classList.remove("is-pop");
              void countdownEl.offsetWidth;
              countdownEl.classList.add("is-pop");
              await wait(900);
            }
            countdownEl.classList.add("is-hidden");
          }
          container.classList.remove("is-calm-dark");
        } else {
          container.classList.add("is-eiffel-outline", "is-eiffel-lit");
        }

        container.classList.add("is-eiffel-sparkling");
        starCtrl.setPhase("celebrate");
        celebBox.classList.remove("is-hidden");
        app.audio.swell();
        app.utils.fireConfetti({ particleCount: 120, spread: 100 });
        starCtrl.launchWaves(3);
      });

      replayBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        app.replayFromTop();
      });
    },

    startStarHeartAndFireworks(canvas, reducedMotion) {
      const ctx = canvas.getContext("2d");
      let w = 0;
      let h = 0;
      let phase = reducedMotion ? "celebrate" : "idle"; // idle | singleStar | formingHeart | celebrate
      let formStart = 0;
      const bursts = [];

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

      // Generate star points forming a heart silhouette + initial scattered offsets
      const heartStars = Array.from({ length: 64 }, (_, i) => {
        const t = (i / 64) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        return {
          hx,
          hy,
          sx: (Math.random() - 0.5) * 2.2,
          sy: (Math.random() - 0.5) * 1.6,
          phase: Math.random() * Math.PI * 2,
          r: 1.4 + Math.random() * 1.5
        };
      });

      const bgStars = Array.from({ length: 70 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2
      }));

      // Rose-gold, champagne, and saffron firework palette
      const spawnBurst = (xFrac, yFrac) => {
        const cx = (xFrac ?? (0.18 + Math.random() * 0.64)) * w;
        const cy = (yFrac ?? (0.16 + Math.random() * 0.38)) * h;
        const palette = ["#f4a7bb", "#ebd095", "#f4a246", "#ffcf96", "#ffe9be"];
        const color = palette[Math.floor(Math.random() * palette.length)];
        for (let i = 0; i < 30; i++) {
          const angle = (i / 30) * Math.PI * 2 + Math.random() * 0.12;
          const speed = 1.5 + Math.random() * 3.3;
          bursts.push({
            x: cx,
            y: cy,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            alpha: 1,
            r: 1.8 + Math.random() * 1.4,
            color
          });
        }
      };

      const launchWaves = (waveCount = 3) => {
        if (reducedMotion) return;
        for (let wave = 0; wave < waveCount; wave++) {
          const baseDelay = wave * 1450;
          setTimeout(() => spawnBurst(0.28, 0.28), baseDelay);
          setTimeout(() => spawnBurst(0.72, 0.25), baseDelay + 240);
          setTimeout(() => spawnBurst(0.5, 0.2), baseDelay + 500);
        }
      };

      const draw = (time) => {
        ctx.clearRect(0, 0, w, h);

        if (phase === "singleStar") {
          const cx = w * 0.5;
          const cy = h * 0.42;
          const glow = 0.65 + 0.35 * Math.sin(time * 0.004);
          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 26);
          grad.addColorStop(0, `rgba(255, 250, 228, ${glow})`);
          grad.addColorStop(0.35, `rgba(235, 208, 149, ${(glow * 0.45).toFixed(3)})`);
          grad.addColorStop(1, "rgba(235, 208, 149, 0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, 26, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = `rgba(255, 248, 224, ${glow})`;
          ctx.lineWidth = 1.2;
          const arm = 12 * glow;
          ctx.beginPath();
          ctx.moveTo(cx - arm, cy);
          ctx.lineTo(cx + arm, cy);
          ctx.moveTo(cx, cy - arm);
          ctx.lineTo(cx, cy + arm);
          ctx.stroke();
        } else {
          bgStars.forEach((s) => {
            const a = reducedMotion ? 0.5 : 0.3 + 0.55 * Math.sin(time * 0.002 + s.phase);
            ctx.beginPath();
            ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 240, 246, ${a})`;
            ctx.fill();
          });

          const scale = Math.min(w, h) * 0.012;
          const cx = w * 0.5;
          const cy = h * 0.34;
          const formProgress =
            phase === "formingHeart"
              ? Math.min(1, Math.max(0, (time - formStart) / 1800))
              : 1;
          const ease = 1 - Math.pow(1 - formProgress, 3);

          heartStars.forEach((hs) => {
            const pulse = reducedMotion ? 0.8 : 0.5 + 0.5 * Math.sin(time * 0.0025 + hs.phase);
            const targetX = cx + hs.hx * scale;
            const targetY = cy + hs.hy * scale;
            const px = cx + hs.sx * w * 0.4 * (1 - ease) + (targetX - cx) * ease;
            const py = cy + hs.sy * h * 0.35 * (1 - ease) + (targetY - cy) * ease;
            ctx.beginPath();
            ctx.arc(px, py, hs.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(244, 167, 187, ${(0.35 + pulse * 0.55) * (0.3 + 0.7 * ease)})`;
            ctx.fill();
          });
        }

        if (bursts.length > 0 && !reducedMotion) {
          for (let i = bursts.length - 1; i >= 0; i--) {
            const p = bursts[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.035;
            p.alpha -= 0.014;
            if (p.alpha <= 0) {
              bursts.splice(i, 1);
              continue;
            }
            ctx.globalAlpha = p.alpha;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
            ctx.globalAlpha = 1;
          }
        }

        if (!reducedMotion) requestAnimationFrame(draw);
      };

      requestAnimationFrame(draw);

      return {
        setPhase(nextPhase) {
          phase = nextPhase;
          if (nextPhase === "formingHeart") {
            formStart = performance.now();
          }
        },
        launchWaves
      };
    }
  };
})();
