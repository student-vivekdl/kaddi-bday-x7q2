/**
 * ============================================================================
 *  SURPRISE PACK — PHASE 9: BIRTHDAY SELFIE BOOTH (Browser-Only, Private)
 * ============================================================================
 */
(function () {
  "use strict";

  window.BirthdayApp.stages.selfieBooth = {
    label: "Selfie Booth",

    mount(container, app) {
      const cfg = app.config.selfieBooth;
      if (!cfg || cfg.enabled === false) return false;
      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
        return false;
      }

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow"></span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="booth-card glass-card reveal-up">
            <div class="booth-stage-wrap">
              <video class="booth-video is-hidden" playsinline autoplay muted></video>
              <div class="booth-preview-slot is-hidden"></div>

              <div class="booth-overlay-frame" aria-hidden="true">
                <svg class="booth-crown-svg" viewBox="0 0 120 60" width="92" height="46">
                  <path d="M14 48 L8 18 L34 32 L60 8 L86 32 L112 18 L106 48 Z" fill="rgba(235,208,149,0.9)" stroke="#fff6d6" stroke-width="2" stroke-linejoin="round" />
                  <circle cx="60" cy="8" r="4" fill="#f4a7bb" />
                  <circle cx="8" cy="18" r="3.5" fill="#f4a7bb" />
                  <circle cx="112" cy="18" r="3.5" fill="#f4a7bb" />
                </svg>
                <span class="booth-sparkle s1">✨</span>
                <span class="booth-sparkle s2">✨</span>
                <span class="booth-sparkle s3">💖</span>
                <span class="booth-frame-caption"></span>
              </div>

              <div class="booth-placeholder">
                <p class="booth-privacy-note">Camera runs strictly in your browser — nothing is ever uploaded.</p>
                <button type="button" class="btn-primary booth-start-btn"></button>
              </div>
            </div>

            <div class="booth-controls is-hidden">
              <button type="button" class="btn-primary booth-snap-btn"></button>
              <button type="button" class="btn-secondary booth-retake-btn is-hidden"></button>
              <a class="btn-primary booth-download-btn is-hidden" download="birthday-selfie.png"></a>
            </div>
          </div>
        </div>
      `;

      container.querySelector(".stage-eyebrow").textContent = cfg.eyebrow || "Surprise IX · Birthday Queen";
      container.querySelector(".stage-title").textContent = cfg.sectionTitle || "Birthday Selfie Booth 📸";
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle || "";
      container.querySelector(".booth-frame-caption").textContent = cfg.frameCaption || "Birthday Queen 👑";

      const startBtn = container.querySelector(".booth-start-btn");
      const snapBtn = container.querySelector(".booth-snap-btn");
      const retakeBtn = container.querySelector(".booth-retake-btn");
      const downloadBtn = container.querySelector(".booth-download-btn");
      const placeholder = container.querySelector(".booth-placeholder");
      const videoEl = container.querySelector(".booth-video");
      const previewSlot = container.querySelector(".booth-preview-slot");
      const controlsEl = container.querySelector(".booth-controls");
      const overlayFrame = container.querySelector(".booth-overlay-frame");

      startBtn.textContent = cfg.openCameraLabel || "Turn On Camera 📸";
      snapBtn.textContent = cfg.snapLabel || "Take Selfie ✨";
      retakeBtn.textContent = cfg.retakeLabel || "Retake ↺";
      downloadBtn.textContent = cfg.downloadLabel || "Save Photo 📥";
      downloadBtn.setAttribute("download", cfg.downloadFilename || "birthday-selfie-kaddi.png");

      let stream = null;
      const stopStream = () => {
        if (stream) {
          stream.getTracks().forEach((t) => t.stop());
          stream = null;
        }
      };

      const hideBoothGracefully = () => {
        stopStream();
        container.classList.add("is-hidden");
        document.querySelector('#chapter-nav .chapter-dot[data-target="selfieBooth"]')?.classList.add("is-hidden");
      };

      startBtn.addEventListener("click", async () => {
        app.utils.vibrate?.(10);
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "user" },
            audio: false
          });
          videoEl.srcObject = stream;
          await videoEl.play().catch(() => {});
          placeholder.classList.add("is-hidden");
          videoEl.classList.remove("is-hidden");
          controlsEl.classList.remove("is-hidden");
        } catch {
          // Camera denied or unavailable -> hide booth silently
          hideBoothGracefully();
        }
      });

      snapBtn.addEventListener("click", () => {
        if (!videoEl.videoWidth || !videoEl.videoHeight) return;
        app.utils.vibrate?.(10);
        app.audio.playSfx?.("chime");

        const cw = 720;
        const ch = 900;
        const off = document.createElement("canvas");
        off.width = cw;
        off.height = ch;
        const ctx = off.getContext("2d");

        // Cover-crop mirrored webcam feed into 4:5 portrait frame
        const vw = videoEl.videoWidth;
        const vh = videoEl.videoHeight;
        const scale = Math.max(cw / vw, ch / vh);
        const dw = vw * scale;
        const dh = vh * scale;
        const dx = (cw - dw) * 0.5;
        const dy = (ch - dh) * 0.5;

        ctx.save();
        ctx.translate(cw, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(videoEl, dx, dy, dw, dh);
        ctx.restore();

        // Rose-gold gradient frame border
        const grad = ctx.createLinearGradient(0, 0, cw, ch);
        grad.addColorStop(0, "#f4a7bb");
        grad.addColorStop(0.5, "#ebd095");
        grad.addColorStop(1, "#e66b8c");
        ctx.lineWidth = 22;
        ctx.strokeStyle = grad;
        ctx.strokeRect(11, 11, cw - 22, ch - 22);

        // Crown overlay near top center
        ctx.save();
        ctx.translate(cw / 2 - 72, 34);
        ctx.scale(1.2, 1.2);
        ctx.fillStyle = "rgba(235, 208, 149, 0.94)";
        ctx.strokeStyle = "#fff6d6";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(14, 48);
        ctx.lineTo(8, 18);
        ctx.lineTo(34, 32);
        ctx.lineTo(60, 8);
        ctx.lineTo(86, 32);
        ctx.lineTo(112, 18);
        ctx.lineTo(106, 48);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Sparkles & caption footer
        ctx.font = "36px sans-serif";
        ctx.fillText("✨", 48, 110);
        ctx.fillText("✨", cw - 88, 128);
        ctx.fillText("💖", 54, ch - 82);

        ctx.fillStyle = "rgba(9, 13, 26, 0.72)";
        ctx.fillRect(22, ch - 76, cw - 44, 54);
        ctx.fillStyle = "#ebd095";
        ctx.font = '600 28px Georgia, serif';
        ctx.textAlign = "center";
        ctx.fillText(cfg.frameCaption || "Birthday Queen 👑", cw / 2, ch - 39);

        const dataUrl = off.toDataURL("image/png");
        previewSlot.innerHTML = `<img class="booth-preview-img" alt="Your birthday selfie" />`;
        previewSlot.querySelector("img").src = dataUrl;
        downloadBtn.href = dataUrl;

        videoEl.classList.add("is-hidden");
        overlayFrame.classList.add("is-hidden");
        previewSlot.classList.remove("is-hidden");
        snapBtn.classList.add("is-hidden");
        retakeBtn.classList.remove("is-hidden");
        downloadBtn.classList.remove("is-hidden");
        app.utils.fireConfetti({ particleCount: 65, spread: 70 });
      });

      retakeBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        previewSlot.classList.add("is-hidden");
        previewSlot.innerHTML = "";
        videoEl.classList.remove("is-hidden");
        overlayFrame.classList.remove("is-hidden");
        snapBtn.classList.remove("is-hidden");
        retakeBtn.classList.add("is-hidden");
        downloadBtn.classList.add("is-hidden");
      });

      window.addEventListener("pagehide", stopStream, { passive: true });
      return true;
    }
  };
})();
