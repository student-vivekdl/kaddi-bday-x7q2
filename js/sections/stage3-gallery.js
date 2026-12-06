/**
 * ============================================================================
 *  STAGE 3: PHOTO GALLERY + SWIPE LIGHTBOX + TOUCH/MOUSE SCRATCH-TO-REVEAL
 * ============================================================================
 */
(function () {
  "use strict";

  function sampleDominantColor(imgEl) {
    const fallback = { r: 244, g: 167, b: 187 };
    if (!imgEl || !imgEl.complete || !imgEl.naturalWidth) return fallback;
    try {
      const c = document.createElement("canvas");
      c.width = 16;
      c.height = 16;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(imgEl, 0, 0, 16, 16);
      const data = ctx.getImageData(0, 0, 16, 16).data;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let wSum = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const sat = max === 0 ? 0 : (max - min) / max;
        const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        // Favor colorful midtones over pure black/white pixels
        const weight = 0.25 + sat * 1.8 + (1 - Math.abs(luma - 0.5) * 1.4);
        rSum += r * weight;
        gSum += g * weight;
        bSum += b * weight;
        wSum += weight;
      }
      if (wSum <= 0) return fallback;
      const r = Math.min(255, Math.max(45, Math.round(rSum / wSum)));
      const g = Math.min(255, Math.max(45, Math.round(gSum / wSum)));
      const b = Math.min(255, Math.max(45, Math.round(bSum / wSum)));
      return { r, g, b };
    } catch {
      return fallback;
    }
  }

  window.BirthdayApp.stages.gallery = {
    label: "Gallery",

    mount(container, app) {
      const cfg = app.config.gallery;

      container.innerHTML = `
        <div class="gallery-memory-glow" aria-hidden="true"></div>
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow">Chapter II · Gallery</span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="gallery-grid"></div>

          <div class="scratch-section glass-card reveal-up">
            <h3 class="scratch-title"></h3>
            <p class="scratch-instruction"></p>
            <div class="scratch-frame">
              <div class="scratch-underneath">
                <img loading="lazy" alt="Secret memory" />
              </div>
              <canvas class="scratch-canvas"></canvas>
            </div>
            <p class="scratch-secret-caption is-hidden"></p>
          </div>
        </div>
      `;

      container.querySelector(".stage-title").textContent = cfg.sectionTitle;
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle;

      const memoryGlowEl = container.querySelector(".gallery-memory-glow");
      const modalRoot = document.getElementById("modal-root");
      const applyMemoryGlow = (imgEl) => {
        const { r, g, b } = sampleDominantColor(imgEl);
        if (memoryGlowEl) {
          memoryGlowEl.style.setProperty("--memory-rgb", `${r}, ${g}, ${b}`);
          memoryGlowEl.classList.add("is-active");
        }
        if (modalRoot) {
          modalRoot.style.background = `radial-gradient(circle at 50% 45%, rgba(${r}, ${g}, ${b}, 0.22) 0%, rgba(5, 7, 15, 0.92) 74%)`;
        }
      };

      const grid = container.querySelector(".gallery-grid");
      cfg.photos.forEach((photo, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gallery-tile reveal-up";
        btn.innerHTML = `
          <div class="gallery-photo-wrap mysore-photo-wrap">
            <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
            <img loading="lazy" alt="" />
            <span class="photo-full-pill">Full ⤢</span>
          </div>
          <span class="gallery-tile-label"></span>
        `;
        const wrap = btn.querySelector(".gallery-photo-wrap");
        const img = btn.querySelector("img");
        img.src = photo.src;
        img.alt = photo.caption;
        app.utils.attachImageFallback(img, photo.src);
        app.utils.applySmartPhotoFocus(img, photo.focus || "50% 20%", {
          wrapEl: wrap,
          containIfClipped: true
        });
        btn.querySelector(".gallery-tile-label").textContent = photo.label || `Memory ${idx + 1}`;
        btn.addEventListener("click", () => {
          applyMemoryGlow(img);
          app.utils.openPhotoLightbox(cfg.photos, idx, { onPhotoChange: applyMemoryGlow });
        });
        grid.appendChild(btn);
      });

      // Scratch Card Setup
      const sc = cfg.scratchCard;
      container.querySelector(".scratch-title").textContent = sc.title;
      container.querySelector(".scratch-instruction").textContent = sc.instruction;
      const secretImg = container.querySelector(".scratch-underneath img");
      secretImg.src = sc.photo;
      secretImg.alt = sc.title || "Secret polaroid memory";
      app.utils.attachImageFallback(secretImg, sc.photo);
      app.utils.applySmartPhotoFocus(secretImg, sc.focus || "50% 20%");
      const secretCaptionEl = container.querySelector(".scratch-secret-caption");
      secretCaptionEl.textContent = sc.secretCaption;

      this.initScratchCanvas(container.querySelector(".scratch-canvas"), secretCaptionEl, app);
    },

    initScratchCanvas(canvas, secretCaptionEl, app) {
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      let isDrawing = false;
      let revealed = false;

      const paintFoil = () => {
        const rect = canvas.getBoundingClientRect();
        const w = Math.max(240, Math.round(rect.width));
        const h = Math.max(240, Math.round(rect.height));
        canvas.width = w;
        canvas.height = h;

        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, "#cfa85c");
        grad.addColorStop(0.5, "#ebd095");
        grad.addColorStop(1, "#d28aa0");
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        ctx.fillStyle = "rgba(18, 22, 44, 0.72)";
        ctx.font = "600 18px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText("Scratch Gently ✨", w / 2, h / 2 - 8);
        ctx.font = "13px sans-serif";
        ctx.fillText("Secret memory inside 💖", w / 2, h / 2 + 18);
      };

      paintFoil();

      // Re-paint crisp foil once #app-main becomes visible (if user hasn't started scratching yet)
      let hasScratched = false;
      if ("ResizeObserver" in window) {
        const ro = new ResizeObserver(() => {
          if (!hasScratched && !revealed && canvas.clientWidth > 0) {
            paintFoil();
          }
        });
        ro.observe(canvas);
      }

      const getPos = (clientX, clientY) => {
        const rect = canvas.getBoundingClientRect();
        return {
          x: ((clientX - rect.left) / rect.width) * canvas.width,
          y: ((clientY - rect.top) / rect.height) * canvas.height
        };
      };

      const scratchAt = (x, y) => {
        if (revealed) return;
        hasScratched = true;
        ctx.globalCompositeOperation = "destination-out";
        ctx.beginPath();
        ctx.arc(x, y, 26, 0, Math.PI * 2);
        ctx.fill();
      };

      const checkRevealProgress = () => {
        if (revealed) return;
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let cleared = 0;
        const stride = 16; // sample every 4th pixel for fast mobile check
        for (let i = 3; i < pixels.length; i += stride) {
          if (pixels[i] < 128) cleared += 1;
        }
        const totalSampled = pixels.length / stride;
        if (cleared / totalSampled > 0.52) {
          revealed = true;
          canvas.classList.add("is-revealed");
          secretCaptionEl?.classList.remove("is-hidden");
          app.utils.fireConfetti({ particleCount: 45 });
        }
      };

      // Pointer + Touch events for desktop and iOS/Android mobile browsers
      canvas.addEventListener("pointerdown", (e) => {
        isDrawing = true;
        const p = getPos(e.clientX, e.clientY);
        scratchAt(p.x, p.y);
      });
      window.addEventListener("pointerup", () => {
        if (isDrawing) {
          isDrawing = false;
          checkRevealProgress();
        }
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!isDrawing) return;
        const p = getPos(e.clientX, e.clientY);
        scratchAt(p.x, p.y);
      });

      canvas.addEventListener(
        "touchstart",
        (e) => {
          e.preventDefault();
          isDrawing = true;
          const t = e.touches[0];
          const p = getPos(t.clientX, t.clientY);
          scratchAt(p.x, p.y);
        },
        { passive: false }
      );
      canvas.addEventListener(
        "touchmove",
        (e) => {
          e.preventDefault();
          if (!isDrawing) return;
          const t = e.touches[0];
          const p = getPos(t.clientX, t.clientY);
          scratchAt(p.x, p.y);
        },
        { passive: false }
      );
      canvas.addEventListener("touchend", () => {
        isDrawing = false;
        checkRevealProgress();
      });
    }
  };
})();
