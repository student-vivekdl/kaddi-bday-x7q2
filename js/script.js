/**
 * ============================================================================
 *  CORE ORCHESTRATOR & SHARED UTILITIES (js/script.js)
 * ============================================================================
 *  Handles:
 *  - Stage registration & ordering from config.stageOrder
 *  - Preloader (only preloads first-screen hero asset)
 *  - Audio engine (background music fade-in, ducking for voice/video, iOS unlock)
 *  - Graceful image/media fallbacks with clear console warnings
 *  - Modal/Lightbox portal & toast notifications
 *  - Global hidden Easter Eggs (5-tap footer heart, secret keyboard word)
 * ============================================================================
 */

(function () {
  "use strict";

  const CFG = window.BIRTHDAY_CONFIG;
  if (!CFG) {
    console.error("[BirthdayApp] Missing window.BIRTHDAY_CONFIG (js/config.js).");
    return;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isLowEndDevice =
    prefersReducedMotion ||
    (typeof navigator !== "undefined" &&
      ((typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 4) ||
        (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 4) ||
        Boolean(navigator.connection?.saveData)));
  const isEiffelEnabled = CFG.eiffelEnabled !== false;
  const isRealisticEiffel = isEiffelEnabled && CFG.eiffelRealistic !== false;
  const effectiveEiffelIntensity =
    CFG.eiffelIntensity === "rich" && !isLowEndDevice ? "rich" : "subtle";

  // Placeholder SVG used ONLY if an image fails to load
  const FALLBACK_PHOTO_SVG =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1d2342"/>
            <stop offset="100%" stop-color="#3a1e37"/>
          </linearGradient>
        </defs>
        <rect width="600" height="450" fill="url(#g)"/>
        <text x="50%" y="48%" text-anchor="middle" fill="#f4a7bb" font-family="Georgia,serif" font-size="34">💖</text>
        <text x="50%" y="58%" text-anchor="middle" fill="#ebd095" font-family="sans-serif" font-size="16">Memory Photo Missing</text>
      </svg>`
    );

  // --------------------------------------------------------------------------
  // Audio Controller (Background Music + Ducking + Graceful Missing-File Fallback)
  // --------------------------------------------------------------------------
  const audioController = {
    bgm: null,
    sfxCtx: null,
    sfxBuffers: {},
    sfxMissing: {},
    isReady: false,
    isPlaying: false,
    isMissing: false,
    isMuted: false,
    fadeTimer: null,

    init() {
      const src = CFG.audio?.musicFile || CFG.audio?.backgroundMusic;
      if (!src) return;
      const audio = new Audio();
      audio.src = src;
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = 0;

      audio.addEventListener("canplaythrough", () => {
        this.isReady = true;
      });

      audio.addEventListener("error", () => {
        if (!this.isMissing) {
          this.isMissing = true;
          console.warn(
            `[BirthdayApp] Missing background music file at "${src}". Add your MP3 there to enable the soundtrack.`
          );
        }
      });

      this.bgm = audio;
    },

    async unlockAndPlay() {
      const controls = document.getElementById("audio-controls");
      if (controls) controls.classList.remove("is-hidden");

      if (!this.bgm || this.isMissing) {
        this.updateToggleUI(false);
        return;
      }

      try {
        this.bgm.muted = this.isMuted;
        await this.bgm.play();
        this.isPlaying = true;
        this.fadeTo(CFG.audio.targetVolume ?? 0.55, 1600);
        this.updateToggleUI(true);
      } catch (err) {
        console.warn("[BirthdayApp] Audio playback blocked or unavailable:", err.message);
        this.updateToggleUI(false);
      }
    },

    toggle() {
      if (!this.bgm || this.isMissing) {
        const src = CFG.audio?.musicFile || CFG.audio?.backgroundMusic || "assets/kesariya.mp3";
        showToast(`Add ${src} to play your special song 🎵`);
        return;
      }
      if (this.bgm.paused) {
        if (this.isMuted) this.setMuted(false);
        this.bgm
          .play()
          .then(() => {
            this.isPlaying = true;
            this.fadeTo(CFG.audio.targetVolume ?? 0.55, 600);
            this.updateToggleUI(true);
          })
          .catch(() => {});
      } else {
        this.bgm.pause();
        this.isPlaying = false;
        this.updateToggleUI(false);
      }
    },

    setMuted(muted) {
      this.isMuted = Boolean(muted);
      if (this.bgm) {
        this.bgm.muted = this.isMuted;
      }
      const muteBtn = document.getElementById("sfx-mute-toggle");
      if (muteBtn) {
        muteBtn.classList.toggle("is-muted", this.isMuted);
        muteBtn.setAttribute("aria-pressed", String(this.isMuted));
        const icon = muteBtn.querySelector(".mute-icon");
        if (icon) icon.textContent = this.isMuted ? "🔇" : "🔊";
      }
    },

    toggleMute() {
      this.setMuted(!this.isMuted);
    },

    playSfx(kind) {
      if (this.isMuted) return;
      const fileUrl = kind === "pageTurn" ? CFG.audio?.pageTurnSound : CFG.audio?.chimeSound;
      if (fileUrl && !this.sfxMissing[kind]) {
        try {
          if (!this.sfxBuffers[kind]) {
            const sfx = new Audio(fileUrl);
            sfx.volume = 0.35;
            sfx.addEventListener("error", () => {
              this.sfxMissing[kind] = true;
            });
            this.sfxBuffers[kind] = sfx;
          }
          const clip = this.sfxBuffers[kind];
          clip.currentTime = 0;
          clip.play().catch(() => {});
          return;
        } catch {
          this.sfxMissing[kind] = true;
        }
      }

      // Gentle optional Web Audio synthesis fallback (zero network errors if MP3 SFX aren't added)
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!this.sfxCtx) this.sfxCtx = new AudioCtx();
        if (this.sfxCtx.state === "suspended") {
          this.sfxCtx.resume().catch(() => {});
        }
        const ctx = this.sfxCtx;
        const now = ctx.currentTime;

        if (kind === "pageTurn") {
          // Soft filtered airy paper brush
          const dur = 0.14;
          const bufSize = Math.floor(ctx.sampleRate * dur);
          const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
          const data = buf.getChannelData(0);
          for (let i = 0; i < bufSize; i++) {
            data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
          }
          const noise = ctx.createBufferSource();
          noise.buffer = buf;
          const filter = ctx.createBiquadFilter();
          filter.type = "bandpass";
          filter.frequency.setValueAtTime(1600, now);
          filter.Q.value = 1.4;
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
          noise.connect(filter);
          filter.connect(gain);
          gain.connect(ctx.destination);
          noise.start(now);
        } else {
          // Soft warm bell chime
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(880, now);
          osc.frequency.exponentialRampToValueAtTime(1318.5, now + 0.16);
          gain.gain.setValueAtTime(0.045, now);
          gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.44);
        }
      } catch {
        // Skip silently
      }
    },

    duck(shouldDuck) {
      if (!this.bgm || this.bgm.paused) return;
      const target = shouldDuck
        ? CFG.audio.duckedVolume ?? 0.14
        : CFG.audio.targetVolume ?? 0.55;
      this.fadeTo(target, 450);
    },

    swell() {
      if (!this.bgm || this.bgm.paused) return;
      this.fadeTo(Math.min(0.85, (CFG.audio.targetVolume ?? 0.55) + 0.2), 1200);
    },

    fadeTo(targetVol, durationMs) {
      if (!this.bgm) return;
      clearInterval(this.fadeTimer);
      const startVol = this.bgm.volume;
      const steps = Math.max(1, Math.round(durationMs / 40));
      let currentStep = 0;

      this.fadeTimer = setInterval(() => {
        currentStep += 1;
        const progress = Math.min(1, currentStep / steps);
        this.bgm.volume = Math.max(0, Math.min(1, startVol + (targetVol - startVol) * progress));
        if (progress >= 1) clearInterval(this.fadeTimer);
      }, 40);
    },

    updateToggleUI(playing) {
      const btn = document.getElementById("music-toggle");
      if (!btn) return;
      btn.classList.toggle("is-playing", playing);
      btn.setAttribute("aria-pressed", String(playing));
      const label = btn.querySelector(".music-label");
      if (label) {
        const title = CFG.audio?.musicTitle || "Playing";
        label.textContent = this.isMissing ? "No Audio" : playing ? title : "Paused";
      }
    }
  };

  // --------------------------------------------------------------------------
  // Utilities
  // --------------------------------------------------------------------------
  function showToast(message, durationMs = 3600) {
    const toast = document.getElementById("toast-banner");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, durationMs);
  }

  function attachImageFallback(imgEl, expectedPath, fallbackSrcs = []) {
    const queue = Array.isArray(fallbackSrcs) ? [...fallbackSrcs] : [];
    const onError = () => {
      if (queue.length > 0) {
        const nextSrc = queue.shift();
        console.warn(
          `[BirthdayApp] Missing or unreadable photo: "${expectedPath}". Trying closest match "${nextSrc}".`
        );
        imgEl.src = nextSrc;
        return;
      }
      imgEl.removeEventListener("error", onError);
      console.warn(`[BirthdayApp] Missing or unreadable photo: "${expectedPath}". Showing placeholder.`);
      imgEl.src = FALLBACK_PHOTO_SVG;
    };
    imgEl.addEventListener("error", onError);
  }

  /**
   * Aligns cropped cover photos on ALL detected faces using FaceDetector API
   * when supported, falling back to per-photo config `focus`.
   * Optionally switches to `object-fit: contain` + blurred backdrop if any face
   * would still be cropped out of the frame.
   */
  function applySmartPhotoFocus(imgEl, fallbackFocus = "50% 20%", options = {}) {
    if (!imgEl) return;
    const initialPos = fallbackFocus || "50% 20%";
    imgEl.style.objectPosition = initialPos;
    imgEl.style.transformOrigin = initialPos;

    const applyContainBackdrop = () => {
      const wrapEl = options.wrapEl;
      if (!options.containIfClipped || !wrapEl) return;
      wrapEl.classList.add("is-contain-fallback");
      const blurLayer = wrapEl.querySelector(".mysore-photo-blur-bg");
      if (blurLayer) {
        blurLayer.style.backgroundImage = `url("${imgEl.currentSrc || imgEl.src}")`;
      }
    };

    const detectAndCenter = async () => {
      if (!imgEl.naturalWidth || !imgEl.naturalHeight) return;
      const nw = imgEl.naturalWidth;
      const nh = imgEl.naturalHeight;

      // Always protect wide landscape photos inside portrait 4:5 frames even without FaceDetector
      if (options.containIfClipped && nw / nh > 1.35) {
        applyContainBackdrop();
      }

      if (!("FaceDetector" in window) || typeof window.createImageBitmap !== "function") return;
      try {
        const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 10 });
        const bitmap = await window.createImageBitmap(imgEl);
        const faces = await detector.detect(bitmap);
        bitmap.close?.();
        if (!faces || faces.length === 0) return;

        // Union bounding box across ALL detected faces
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        faces.forEach((f) => {
          const b = f.boundingBox;
          minX = Math.min(minX, b.x);
          minY = Math.min(minY, b.y);
          maxX = Math.max(maxX, b.x + b.width);
          maxY = Math.max(maxY, b.y + b.height);
        });

        const unionW = maxX - minX;
        const unionH = maxY - minY;
        const padX = Math.max(unionW * 0.22, nw * 0.04);
        const padTop = Math.max(unionH * 0.28, nh * 0.04);
        const padBot = Math.max(unionH * 0.16, nh * 0.03);

        const padMinX = Math.max(0, minX - padX);
        const padMaxX = Math.min(nw, maxX + padX);
        const padMinY = Math.max(0, minY - padTop);
        const padMaxY = Math.min(nh, maxY + padBot);

        const cx = ((padMinX + padMaxX) * 0.5 / nw) * 100;
        const cy = ((padMinY + padMaxY) * 0.5 / nh) * 100;
        const clampedX = Math.max(10, Math.min(90, Math.round(cx)));
        const clampedY = Math.max(10, Math.min(80, Math.round(cy)));
        const facePos = `${clampedX}% ${clampedY}%`;
        imgEl.style.objectPosition = facePos;
        imgEl.style.transformOrigin = facePos;

        // Safety fallback: if any padded face box would still be clipped by cover crop,
        // switch to object-fit: contain with a blurred copy behind it.
        const wrapEl = options.wrapEl;
        if (options.containIfClipped && wrapEl && wrapEl.clientWidth > 0 && wrapEl.clientHeight > 0) {
          const bw = wrapEl.clientWidth;
          const bh = wrapEl.clientHeight;
          const scale = Math.max(bw / nw, bh / nh);
          const ox = nw * scale - bw;
          const oy = nh * scale - bh;
          const visLeft = (ox * (clampedX / 100)) / scale;
          const visRight = visLeft + bw / scale;
          const visTop = (oy * (clampedY / 100)) / scale;
          const visBot = visTop + bh / scale;

          const clipped =
            padMinX < visLeft - 2 ||
            padMaxX > visRight + 2 ||
            padMinY < visTop - 2 ||
            padMaxY > visBot + 2;

          if (clipped) {
            wrapEl.classList.add("is-contain-fallback");
            const blurLayer = wrapEl.querySelector(".mysore-photo-blur-bg");
            if (blurLayer) {
              blurLayer.style.backgroundImage = `url("${imgEl.currentSrc || imgEl.src}")`;
            }
          }
        }
      } catch {
        // Unsupported or blocked FaceDetector: keep fallback focus silently
      }
    };

    if (imgEl.complete && imgEl.naturalWidth > 0) {
      detectAndCenter();
    } else {
      imgEl.addEventListener("load", detectAndCenter, { once: true });
    }
  }

  function openPhotoLightbox(photos, startIndex = 0, options = {}) {
    if (!Array.isArray(photos) || photos.length === 0) return;
    let current = startIndex;
    const shell = document.createElement("div");
    shell.className = "lightbox-shell";
    shell.innerHTML = `
      <img class="lightbox-img" alt="" />
      <p class="lightbox-tap-hint">Tap photo to view full size ⤢</p>
      <p class="lightbox-caption"></p>
      <div class="lightbox-controls">
        <button type="button" class="lightbox-nav-btn" data-dir="-1" aria-label="Previous photo">‹</button>
        <span class="lightbox-counter" style="font-size:0.86rem; color: var(--gold);"></span>
        <button type="button" class="lightbox-nav-btn" data-dir="1" aria-label="Next photo">›</button>
      </div>
    `;

    const img = shell.querySelector(".lightbox-img");
    const caption = shell.querySelector(".lightbox-caption");
    const counter = shell.querySelector(".lightbox-counter");
    const controls = shell.querySelector(".lightbox-controls");
    if (photos.length <= 1) controls.style.display = "none";

    img.addEventListener("click", () => {
      shell.classList.toggle("is-full-photo");
    });

    const render = () => {
      const item = photos[current];
      const src = item.src || item.photo;
      img.src = src;
      img.alt = item.caption || item.title || "";
      attachImageFallback(img, src, item.fallbackSrcs || []);
      caption.textContent = item.caption || item.title || "";
      counter.textContent = `${current + 1} / ${photos.length}`;
      if (typeof options.onPhotoChange === "function") {
        if (img.complete && img.naturalWidth > 0) {
          options.onPhotoChange(img, item, current);
        } else {
          img.addEventListener("load", () => options.onPhotoChange(img, item, current), { once: true });
        }
      }
    };

    const step = (delta) => {
      current = (current + delta + photos.length) % photos.length;
      render();
    };

    shell.querySelector('[data-dir="-1"]').addEventListener("click", () => step(-1));
    shell.querySelector('[data-dir="1"]').addEventListener("click", () => step(1));

    let startX = 0;
    shell.addEventListener(
      "touchstart",
      (e) => {
        startX = e.changedTouches[0].clientX;
      },
      { passive: true }
    );
    shell.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 45 && photos.length > 1) step(dx < 0 ? 1 : -1);
      },
      { passive: true }
    );

    const onKey = (e) => {
      if (!document.getElementById("modal-root")?.classList.contains("is-open")) {
        window.removeEventListener("keydown", onKey);
        return;
      }
      if (photos.length > 1) {
        if (e.key === "ArrowRight") step(1);
        if (e.key === "ArrowLeft") step(-1);
      }
    };
    window.addEventListener("keydown", onKey);

    render();
    openModal(shell);
  }

  async function sha256Hex(text) {
    const normalized = String(text).trim().toLowerCase();
    const data = new TextEncoder().encode(normalized);
    if (window.crypto?.subtle) {
      const digest = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    // Pure-JS fallback so password check still works over plain http:// LAN IPs (phone testing)
    const K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    const rotr = (n, x) => (x >>> n) | (x << (32 - n));
    const bytes = Array.from(data);
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while ((bytes.length % 64) !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push((bitLen / Math.pow(2, i * 8)) & 0xff);
    const w = new Array(64);
    for (let i = 0; i < bytes.length; i += 64) {
      for (let t = 0; t < 16; t++) {
        w[t] = (bytes[i + t * 4] << 24) | (bytes[i + t * 4 + 1] << 16) | (bytes[i + t * 4 + 2] << 8) | bytes[i + t * 4 + 3];
      }
      for (let t = 16; t < 64; t++) {
        const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
        const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let t = 0; t < 64; t++) {
        const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + K[t] + w[t]) | 0;
        const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) | 0;
        h = g; g = f; f = e; e = (d + temp1) | 0;
        d = c; c = b; b = a; a = (temp1 + temp2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map((v) => (v >>> 0).toString(16).padStart(8, "0")).join("");
  }

  let diyaSeq = 0;
  function createDiyaMarkup(extraClass = "") {
    diyaSeq += 1;
    const fgId = `diya-flame-${diyaSeq}`;
    const bgId = `diya-bowl-${diyaSeq}`;
    return `
      <span class="diya-emblem ${extraClass}" aria-hidden="true">
        <svg class="diya-svg" viewBox="0 0 40 36" width="32" height="29">
          <defs>
            <radialGradient id="${fgId}" cx="50%" cy="65%" r="55%">
              <stop offset="0%" stop-color="#fffdf2" />
              <stop offset="48%" stop-color="#ffd978" />
              <stop offset="100%" stop-color="#f28b30" stop-opacity="0.9" />
            </radialGradient>
            <linearGradient id="${bgId}" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#f6df9f" />
              <stop offset="55%" stop-color="#d4a752" />
              <stop offset="100%" stop-color="#9e7126" />
            </linearGradient>
          </defs>
          <circle class="diya-aura" cx="20" cy="11" r="10" fill="rgba(255, 210, 110, 0.22)" />
          <path class="diya-flame" d="M20 3 C23 7.5 24.5 11.2 22.8 14.5 C21.8 16.4 18.2 16.4 17.2 14.5 C15.5 11.2 17 7.5 20 3 Z" fill="url(#${fgId})" />
          <path d="M7 18 C7 26.5 13 30 20 30 C27 30 33 26.5 33 18 C27 20.5 13 20.5 7 18 Z" fill="url(#${bgId})" stroke="rgba(255, 244, 214, 0.45)" stroke-width="0.8" />
          <ellipse cx="20" cy="18.3" rx="12.5" ry="2.2" fill="rgba(255, 232, 175, 0.35)" />
        </svg>
      </span>
    `;
  }

  function createTempleCornerMarkup() {
    return `
      <svg class="temple-corner temple-corner-tl" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M3 45 L3 14 Q3 3 14 3 L45 3" fill="none" stroke="#ebd095" stroke-width="1.2" />
        <path d="M9 36 L9 17 Q9 9 17 9 L36 9" fill="none" stroke="#ebd095" stroke-width="0.8" stroke-dasharray="2.5 2.5" />
        <circle cx="15" cy="15" r="2.2" fill="#ebd095" />
        <path d="M15 10 Q18 13 15 15 Q12 13 15 10 Z M10 15 Q13 12 15 15 Q13 18 10 15 Z" fill="#ebd095" opacity="0.7" />
      </svg>
      <svg class="temple-corner temple-corner-br" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M45 3 L45 34 Q45 45 34 45 L3 45" fill="none" stroke="#ebd095" stroke-width="1.2" />
        <path d="M39 12 L39 31 Q39 39 31 39 L12 39" fill="none" stroke="#ebd095" stroke-width="0.8" stroke-dasharray="2.5 2.5" />
        <circle cx="33" cy="33" r="2.2" fill="#ebd095" />
        <path d="M33 38 Q30 35 33 33 Q36 35 33 38 Z M38 33 Q35 36 33 33 Q35 30 38 33 Z" fill="#ebd095" opacity="0.7" />
      </svg>
    `;
  }

  let activeVoiceInstance = null;

  function formatVoiceSec(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  }

  function createVoicePlayerCard(options = {}) {
    const title = options.title || CFG.media?.voicePrompt || "Press play, I recorded this for you 🎧";
    const subtitle = options.subtitle || "";
    const endedLine = options.endedLine || CFG.media?.voiceEndedLine || "I meant every word 💖";
    const src =
      options.src || CFG.voiceNoteFile || CFG.audio?.voiceNoteFile || CFG.audio?.voiceNote || "";

    const card = document.createElement("article");
    card.className = "voice-card voice-glow-card glass-card reveal-up is-hidden";

    const waveBars = Array.from({ length: 16 }, (_, i) => {
      const baseH = 0.28 + ((i * 37) % 11) * 0.065;
      const delay = (i * 0.08).toFixed(2);
      return `<span class="voice-wave-bar" style="--bar-h:${baseH.toFixed(2)};--bar-delay:${delay}s;"></span>`;
    }).join("");

    card.innerHTML = `
      <h3 class="polaroid-title voice-heading" style="margin-top:0;"></h3>
      <p class="voice-caption ${subtitle ? "" : "is-hidden"}" style="margin:0; color:var(--text-soft);"></p>
      <div class="voice-controls">
        <button type="button" class="voice-play-btn" aria-label="Play voice note" aria-pressed="false">▶</button>
        <div class="voice-player-stack">
          <div class="voice-waveform" aria-hidden="true">${waveBars}</div>
          <div class="voice-seek-wrap">
            <input type="range" class="voice-range" min="0" max="100" value="0" aria-label="Voice note progress" />
            <div class="voice-times">
              <span class="voice-cur">0:00</span>
              <span class="voice-dur">0:00</span>
            </div>
          </div>
        </div>
      </div>
      <p class="voice-ended-line is-hidden" role="status" aria-live="polite"></p>
    `;

    card.querySelector(".voice-heading").textContent = title;
    if (subtitle) card.querySelector(".voice-caption").textContent = subtitle;
    card.querySelector(".voice-ended-line").textContent = endedLine;

    const btn = card.querySelector(".voice-play-btn");
    const range = card.querySelector(".voice-range");
    const curEl = card.querySelector(".voice-cur");
    const durEl = card.querySelector(".voice-dur");
    const endedEl = card.querySelector(".voice-ended-line");

    if (!src) {
      console.warn("[BirthdayApp] Optional voiceNoteFile is empty. Hiding voice player.");
      options.onMissing?.();
      return card;
    }

    const voiceAudio = new Audio();
    voiceAudio.preload = "metadata";
    let unavailable = false;

    const handleMissing = () => {
      if (unavailable) return;
      unavailable = true;
      card.classList.add("is-hidden");
      card.classList.remove("is-playing");
      console.warn(`[BirthdayApp] Optional voice note missing at "${src}". Player hidden silently.`);
      options.onMissing?.();
    };

    const attachAudioListeners = () => {
      voiceAudio.src = src;
      voiceAudio.addEventListener("loadedmetadata", () => {
        durEl.textContent = formatVoiceSec(voiceAudio.duration);
      });
      voiceAudio.addEventListener("timeupdate", () => {
        if (!Number.isFinite(voiceAudio.duration) || voiceAudio.duration <= 0) return;
        const pct = (voiceAudio.currentTime / voiceAudio.duration) * 100;
        range.value = String(pct);
        range.style.setProperty("--voice-pct", `${pct.toFixed(1)}%`);
        curEl.textContent = formatVoiceSec(voiceAudio.currentTime);
      });
      voiceAudio.addEventListener("play", () => {
        if (activeVoiceInstance && activeVoiceInstance !== voiceAudio && !activeVoiceInstance.paused) {
          activeVoiceInstance.pause();
        }
        activeVoiceInstance = voiceAudio;
        card.classList.add("is-playing");
        btn.textContent = "❚❚";
        btn.setAttribute("aria-pressed", "true");
        btn.setAttribute("aria-label", "Pause voice note");
        audioController.duck(true);
      });
      const resetPlayState = () => {
        card.classList.remove("is-playing");
        btn.textContent = "▶";
        btn.setAttribute("aria-pressed", "false");
        btn.setAttribute("aria-label", "Play voice note");
        audioController.duck(false);
      };
      voiceAudio.addEventListener("pause", resetPlayState);
      voiceAudio.addEventListener("ended", () => {
        resetPlayState();
        endedEl.classList.remove("is-hidden");
      });
      voiceAudio.addEventListener("error", handleMissing);

      // Play only inside explicit user tap for iOS Safari compatibility
      btn.addEventListener("click", () => {
        if (unavailable) return;
        vibrate(10);
        if (voiceAudio.paused) {
          voiceAudio.play().catch((err) => {
            console.warn("[BirthdayApp] Could not play voice note:", err?.message || err);
          });
        } else {
          voiceAudio.pause();
        }
      });

      range.addEventListener("input", () => {
        if (Number.isFinite(voiceAudio.duration) && voiceAudio.duration > 0) {
          voiceAudio.currentTime = (Number(range.value) / 100) * voiceAudio.duration;
        }
      });
    };

    if (window.location.protocol !== "file:") {
      fetch(src, { method: "HEAD" })
        .then((res) => {
          if (!res.ok) {
            handleMissing();
            return;
          }
          attachAudioListeners();
          card.classList.remove("is-hidden");
          options.onDetected?.();
        })
        .catch(handleMissing);
    } else {
      attachAudioListeners();
      card.classList.remove("is-hidden");
    }

    return card;
  }

  function createEiffelSvg(variant = "outline", extraClass = "") {
    const sym = variant === "lit" ? "eiffel-lit-sym" : "eiffel-outline-sym";
    return `<svg class="eiffel-svg eiffel-svg--${variant} ${extraClass}" viewBox="0 0 120 220" aria-hidden="true"><use href="#${sym}" /></svg>`;
  }

  function createRealisticEiffelMarkup(options = {}) {
    const {
      extraClass = "",
      lazy = true,
      withSweep = false,
      withBeacon = false,
      withSparkles = false,
      withMist = false,
      variant = "lit",
      width = 440,
      height = 867
    } = options;

    if (!isRealisticEiffel || !CFG.eiffelImage) {
      return `<div class="eiffel-realistic-wrap is-svg-fallback ${extraClass}">${createEiffelSvg(variant, "eiffel-fallback-svg")}</div>`;
    }

    const pngSrc = CFG.eiffelImage;
    const webpSrc = CFG.eiffelWebpImage || pngSrc.replace(/\.png(\?.*)?$/i, ".webp$1");
    const eCfg = CFG.eiffel || {};

    const sparklesHtml =
      withSparkles && !isLowEndDevice && !prefersReducedMotion
        ? `<div class="eiffel-lattice-sparkles" aria-hidden="true">
            ${(eCfg.sparkleDots || [])
              .map(
                (dot, idx) =>
                  `<span class="eiffel-real-dot d${(idx % 3) + 1}" style="left:${dot.x}%;top:${dot.y}%;"></span>`
              )
              .join("")}
          </div>`
        : "";

    const beaconHtml =
      withBeacon && eCfg.rotatingBeacon !== false && !isLowEndDevice && !prefersReducedMotion
        ? `<div class="eiffel-beacon" aria-hidden="true"><div class="eiffel-beacon-beam"></div></div>`
        : "";

    let resolvedMaskUrl = pngSrc;
    try {
      resolvedMaskUrl = new URL(pngSrc, document.baseURI).href;
    } catch {
      resolvedMaskUrl = pngSrc;
    }
    const sweepHtml = withSweep
      ? `<div class="eiffel-gold-sweep" style="--eiffel-mask-url:url('${resolvedMaskUrl}');" aria-hidden="true"><div class="eiffel-sweep-beam"></div></div>`
      : "";

    const mistHtml =
      withMist && eCfg.groundMist !== false
        ? `<div class="eiffel-ground-mist" aria-hidden="true"></div>
           <div class="eiffel-base-reflection" aria-hidden="true">
             <img src="${pngSrc}" width="${width}" height="${height}" loading="${lazy ? "lazy" : "eager"}" decoding="async" alt="" />
           </div>`
        : "";

    return `
      <div class="eiffel-realistic-wrap ${extraClass}">
        <div class="eiffel-glow-halo" aria-hidden="true"></div>
        <div class="eiffel-visual-box">
          <picture class="eiffel-picture">
            ${webpSrc !== pngSrc ? `<source srcset="${webpSrc}" type="image/webp" />` : ""}
            <img
              class="eiffel-realistic-img"
              src="${pngSrc}"
              width="${width}"
              height="${height}"
              loading="${lazy ? "lazy" : "eager"}"
              decoding="async"
              alt=""
            />
          </picture>
          ${sweepHtml}
          ${beaconHtml}
          ${sparklesHtml}
          <div class="eiffel-fallback-slot" aria-hidden="true">${createEiffelSvg(variant, "eiffel-fallback-svg")}</div>
        </div>
        ${mistHtml}
      </div>
    `;
  }

  function fireConfetti(options = {}) {
    if (prefersReducedMotion) return;
    if (typeof window.confetti === "function") {
      window.confetti({
        particleCount: options.particleCount || 70,
        spread: options.spread || 75,
        origin: options.origin || { y: 0.65 },
        colors: ["#f4a7bb", "#ebd095", "#e66b8c", "#fff5f8"]
      });
    }
  }

  function openModal(contentNode) {
    const root = document.getElementById("modal-root");
    if (!root) return;
    root.innerHTML = "";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "modal-close-btn";
    closeBtn.setAttribute("aria-label", "Close dialog");
    closeBtn.textContent = "✕";
    closeBtn.addEventListener("click", closeModal);

    root.appendChild(closeBtn);
    root.appendChild(contentNode);
    root.classList.add("is-open");
    root.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    const root = document.getElementById("modal-root");
    if (!root) return;
    root.classList.remove("is-open");
    root.setAttribute("aria-hidden", "true");
    root.style.background = "";
    root.innerHTML = "";
    if (!document.body.classList.contains("is-locked")) {
      document.body.style.overflow = "";
    }
  }

  // --------------------------------------------------------------------------
  // Heart Rain Canvas (Secret Keyword Easter Egg)
  // --------------------------------------------------------------------------
  function triggerHeartRain() {
    const canvas = document.getElementById("heart-rain-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);

    const hearts = Array.from({ length: 48 }, () => ({
      x: Math.random() * window.innerWidth,
      y: -20 - Math.random() * 240,
      size: 16 + Math.random() * 18,
      vy: 2.2 + Math.random() * 3.2,
      vx: (Math.random() - 0.5) * 1.4,
      rot: (Math.random() - 0.5) * 0.6
    }));

    let frame = 0;
    function step() {
      frame += 1;
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      hearts.forEach((h) => {
        h.x += h.vx;
        h.y += h.vy;
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.rotate(h.rot);
        ctx.font = `${h.size}px sans-serif`;
        ctx.fillText("💖", 0, 0);
        ctx.restore();
      });

      if (frame < 210) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    }
    requestAnimationFrame(step);
  }

  // --------------------------------------------------------------------------
  // Reveal Observer, Photo Develop, Light-Leak Transitions & Scroll Progress
  // --------------------------------------------------------------------------
  let revealObserver = null;
  let photoDevelopObserver = null;
  let sectionObserver = null;
  let unlockTrackerObserver = null;
  const unlockedStageIds = new Set();

  function loadUnlockedStages() {
    try {
      const key = CFG.surpriseMenu?.storageKey || "nv_unlocked_stages_v1";
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : [];
      if (Array.isArray(parsed)) parsed.forEach((id) => unlockedStageIds.add(id));
    } catch {
      // Ignore storage errors
    }
  }

  function markStageUnlocked(stageId) {
    if (!stageId || unlockedStageIds.has(stageId)) return;
    unlockedStageIds.add(stageId);
    try {
      const key = CFG.surpriseMenu?.storageKey || "nv_unlocked_stages_v1";
      localStorage.setItem(key, JSON.stringify(Array.from(unlockedStageIds)));
    } catch {
      // Ignore storage errors
    }
  }

  function observeReveals(scope = document) {
    const items = scope.querySelectorAll(".reveal-up");
    const photos = scope.querySelectorAll(".polaroid-photo, .mysore-photo-wrap img, .gallery-tile img");
    const sections = scope.querySelectorAll(".stage-section");
    const trackableStages = scope.querySelectorAll("#story-stages > section[data-stage-id]");

    if (!unlockTrackerObserver && "IntersectionObserver" in window) {
      unlockTrackerObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const sid = entry.target.dataset.stageId;
              if (sid) markStageUnlocked(sid);
            }
          });
        },
        { threshold: 0.1 }
      );
    }
    if (unlockTrackerObserver) {
      trackableStages.forEach((sec) => unlockTrackerObserver.observe(sec));
    } else {
      trackableStages.forEach((sec) => markStageUnlocked(sec.dataset.stageId));
    }

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      photos.forEach((img) => img.classList.add("is-developed"));
      sections.forEach((sec) => sec.classList.add("is-stage-visible"));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.14 }
      );
    }
    items.forEach((el) => revealObserver.observe(el));

    if (!photoDevelopObserver) {
      photoDevelopObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const img = entry.target;
            const markDeveloped = () => img.classList.add("is-developed");
            if (img.complete && img.naturalWidth > 0) {
              requestAnimationFrame(markDeveloped);
            } else {
              img.addEventListener("load", markDeveloped, { once: true });
            }
            photoDevelopObserver.unobserve(img);
          });
        },
        { threshold: 0.18 }
      );
    }
    photos.forEach((img) => photoDevelopObserver.observe(img));

    if (!sectionObserver) {
      sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-stage-visible");
              sectionObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.06 }
      );
    }
    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  let scrollEffectsBound = false;
  function initCinematicScrollEffects() {
    if (scrollEffectsBound) return;
    scrollEffectsBound = true;

    const progressWrap = document.getElementById("scroll-progress");
    const progressFill = progressWrap?.querySelector(".scroll-progress-fill");
    const progressHeart = progressWrap?.querySelector(".scroll-progress-heart");

    const climbWrap = document.getElementById("eiffel-scroll-climb");
    const climbMask = climbWrap?.querySelector(".eiffel-climb-mask");
    const climbGold = climbWrap?.querySelector(".eiffel-climb-gold");
    const climbHeart = climbWrap?.querySelector(".eiffel-climb-heart");
    const climbMobileFill = climbWrap?.querySelector(".eiffel-mobile-climb-fill");
    let summitSparkled = false;

    if (isEiffelEnabled && climbWrap) {
      climbWrap.classList.remove("is-hidden");
      progressWrap?.classList.add("is-hidden");
      if (isRealisticEiffel && CFG.eiffelImage) {
        const climbBase = climbWrap.querySelector(".eiffel-climb-base");
        const climbGold = climbWrap.querySelector(".eiffel-climb-gold");
        const pngSrc = CFG.eiffelImage;
        const webpSrc = CFG.eiffelWebpImage || pngSrc.replace(/\.png(\?.*)?$/i, ".webp$1");
        if (climbBase && climbGold) {
          const mkPic = (cls) =>
            `<picture class="${cls}"><source srcset="${webpSrc}" type="image/webp" /><img class="eiffel-realistic-img" src="${pngSrc}" width="44" height="87" loading="lazy" decoding="async" alt="" /></picture>`;
          climbBase.outerHTML = mkPic("eiffel-climb-base eiffel-climb-real-dim");
          climbGold.outerHTML = mkPic("eiffel-climb-gold eiffel-climb-real-lit");
        }
      }
    } else if (progressWrap) {
      progressWrap.classList.remove("is-hidden");
    }

    let ticking = false;
    const updateScroll = () => {
      ticking = false;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      if (isEiffelEnabled && climbWrap) {
        const dropPct = (1 - ratio) * 100;
        const activeMask = climbWrap.querySelector(".eiffel-climb-mask");
        const activeGold = climbWrap.querySelector(".eiffel-climb-gold");
        if (activeMask) activeMask.style.transform = `translate3d(0, ${dropPct.toFixed(2)}%, 0)`;
        if (activeGold) activeGold.style.transform = `translate3d(0, -${dropPct.toFixed(2)}%, 0)`;
        if (climbHeart) {
          const climbY = -(ratio * 76);
          climbHeart.style.transform = `translate3d(-50%, ${climbY.toFixed(1)}px, 0)`;
        }
        if (climbMobileFill) {
          climbMobileFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }
        if (ratio >= 0.985 && !summitSparkled) {
          summitSparkled = true;
          climbWrap.classList.add("is-summit-sparkle");
          setTimeout(() => climbWrap.classList.remove("is-summit-sparkle"), 1400);
        }
      } else {
        if (progressFill) {
          progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
        }
        if (progressHeart) {
          const travelPx = Math.max(0, (window.innerWidth - 18) * ratio);
          progressHeart.style.transform = `translate3d(${travelPx.toFixed(1)}px, -50%, 0)`;
        }
      }

      // Subtle parallax on section backgrounds only (never faces or text)
      if (!prefersReducedMotion) {
        const vh = window.innerHeight || 800;
        document.querySelectorAll(".stage-section").forEach((sec) => {
          const rect = sec.getBoundingClientRect();
          if (rect.bottom > 0 && rect.top < vh) {
            const norm = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
            sec.style.setProperty("--bg-parallax", `${(norm * -26).toFixed(1)}px`);
            sec.style.setProperty("--eiffel-bg-parallax", `${(norm * 18).toFixed(1)}px`);
          }
        });
      }
    };

    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(updateScroll);
      },
      { passive: true }
    );
    window.addEventListener("resize", updateScroll, { passive: true });
    updateScroll();
  }

  function buildChapterNav(renderedSections) {
    const nav = document.getElementById("chapter-nav");
    if (!nav || renderedSections.length === 0) return;
    nav.innerHTML = "";
    renderedSections.forEach(({ id, label, el }) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "chapter-dot";
      dot.title = label;
      dot.setAttribute("aria-label", `Jump to ${label}`);
      dot.addEventListener("click", () => {
        el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
      dot.dataset.target = id;
      nav.appendChild(dot);
    });

    if ("IntersectionObserver" in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const targetId = entry.target.dataset.stageId;
              nav.querySelectorAll(".chapter-dot").forEach((d) => {
                d.classList.toggle("is-active", d.dataset.target === targetId);
              });
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      renderedSections.forEach(({ el }) => spy.observe(el));
    }
  }

  function setupSurpriseMenu(renderedSections) {
    const btn = document.getElementById("surprise-menu-btn");
    if (!btn || CFG.surpriseMenu?.enabled === false) return;

    btn.addEventListener("click", () => {
      vibrate(10);
      // Also mark any stage already at or above current scroll position as unlocked
      renderedSections.forEach(({ id, el }) => {
        if (el.classList.contains("is-hidden")) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.9) {
          markStageUnlocked(id);
        }
      });

      const card = document.createElement("div");
      card.className = "letter-modal-card surprise-menu-card";
      card.innerHTML = `
        <span class="stage-eyebrow">Your Journey</span>
        <h3 class="map-memory-title surprise-menu-title" style="margin-bottom:6px;"></h3>
        <p class="surprise-menu-sub"></p>
        <div class="surprise-menu-list"></div>
      `;
      card.querySelector(".surprise-menu-title").textContent = CFG.surpriseMenu?.title || "Surprise Menu 🎁";
      card.querySelector(".surprise-menu-sub").textContent =
        CFG.surpriseMenu?.subtitle || "Tap any unlocked chapter or surprise below to jump straight there.";

      const listEl = card.querySelector(".surprise-menu-list");
      renderedSections.forEach(({ id, label, el }, idx) => {
        if (el.classList.contains("is-hidden")) return;
        const isUnlocked = unlockedStageIds.has(id);
        const itemBtn = document.createElement("button");
        itemBtn.type = "button";
        itemBtn.className = `surprise-menu-item ${isUnlocked ? "is-unlocked" : "is-locked"}`;
        itemBtn.disabled = !isUnlocked;
        itemBtn.innerHTML = `
          <span class="surprise-menu-num">${String(idx + 1).padStart(2, "0")}</span>
          <span class="surprise-menu-label"></span>
          <span class="surprise-menu-state"></span>
        `;
        itemBtn.querySelector(".surprise-menu-label").textContent = label;
        itemBtn.querySelector(".surprise-menu-state").textContent = isUnlocked
          ? "Jump →"
          : `🔒 ${CFG.surpriseMenu?.lockedHint || "Keep scrolling to unlock"}`;

        if (isUnlocked) {
          itemBtn.addEventListener("click", () => {
            vibrate(10);
            closeModal();
            setTimeout(() => {
              el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
            }, 80);
          });
        }
        listEl.appendChild(itemBtn);
      });

      openModal(card);
    });
  }

  // --------------------------------------------------------------------------
  // Global Easter Eggs & Modal Shortcuts
  // --------------------------------------------------------------------------
  function setupEasterEggs() {
    // 1) Footer 5-tap heart secret
    const footerHeart = document.getElementById("easter-footer-heart");
    let taps = 0;
    let tapResetTimer = null;
    if (footerHeart) {
      footerHeart.addEventListener("click", () => {
        taps += 1;
        clearTimeout(tapResetTimer);
        tapResetTimer = setTimeout(() => {
          taps = 0;
        }, 2500);

        if (taps >= (CFG.easterEggs?.footerTapCount || 5)) {
          taps = 0;
          fireConfetti({ particleCount: 55 });
          const card = document.createElement("div");
          card.className = "letter-modal-card";
          card.innerHTML = `
            <span class="stage-eyebrow">Secret Unlocked 🤫</span>
            <h3 class="map-memory-title">Just Between Us</h3>
            <p style="margin: 12px 0 0; line-height: 1.75;"></p>
          `;
          card.querySelector("p").textContent = CFG.easterEggs.footerSecretMessage;
          openModal(card);
        }
      });
    }

    // 2) Typing secret word on keyboard triggers heart rain
    const keyword = (CFG.easterEggs?.secretKeyword || "kaddi").toLowerCase();
    let buffer = "";
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        return;
      }
      if (e.target && ["INPUT", "TEXTAREA"].includes(e.target.tagName)) return;
      if (e.key.length === 1) {
        buffer = (buffer + e.key.toLowerCase()).slice(-keyword.length);
        if (buffer === keyword) {
          buffer = "";
          triggerHeartRain();
          showToast(CFG.easterEggs.keywordToast || "Heart rain! 💖");
        }
      }
    });

    // Close modal when clicking backdrop
    const modalRoot = document.getElementById("modal-root");
    if (modalRoot) {
      modalRoot.addEventListener("click", (e) => {
        if (e.target === modalRoot) closeModal();
      });
    }
  }

  function vibrate(ms = 10) {
    if (CFG.microDelights?.enableHaptics === false) return;
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate(ms);
      } catch {
        // Ignore unsupported environments
      }
    }
  }

  function initMicroDelights() {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById("micro-fx-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const particles = [];
    let animRunning = false;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const startLoop = () => {
      if (animRunning) return;
      animRunning = true;
      const tick = () => {
        ctx.clearRect(0, 0, w, h);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += p.g;
          p.life -= p.decay;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          if (p.kind === "heart") {
            ctx.font = `${p.size}px sans-serif`;
            ctx.fillStyle = p.color;
            ctx.fillText("♥", p.x - p.size * 0.4, p.y + p.size * 0.35);
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.fill();
          }
          ctx.restore();
        }
        if (particles.length > 0) {
          requestAnimationFrame(tick);
        } else {
          ctx.clearRect(0, 0, w, h);
          animRunning = false;
        }
      };
      requestAnimationFrame(tick);
    };

    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (isFinePointer && CFG.microDelights?.enableCursorTrail !== false) {
      let lastTrail = 0;
      window.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType && e.pointerType !== "mouse") return;
          const now = performance.now();
          if (now - lastTrail < 32) return;
          lastTrail = now;
          if (particles.length > 65) return;
          const isHeart = Math.random() < 0.35;
          particles.push({
            x: e.clientX + (Math.random() - 0.5) * 6,
            y: e.clientY + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -0.5 - Math.random() * 0.6,
            g: 0.008,
            size: isHeart ? 10 + Math.random() * 4 : 1.6 + Math.random() * 1.6,
            kind: isHeart ? "heart" : "spark",
            color: isHeart ? "#f4a7bb" : "#ebd095",
            life: 0.85,
            decay: 0.024
          });
          startLoop();
        },
        { passive: true }
      );
    }

    if (CFG.microDelights?.enableTapHeartBurst !== false) {
      window.addEventListener(
        "pointerup",
        (e) => {
          const isTouch = e.pointerType === "touch" || window.matchMedia("(pointer: coarse)").matches;
          if (!isTouch) return;
          if (
            e.target &&
            e.target.closest(
              "button, a, input, textarea, select, label, .polaroid-photo-wrap, .mysore-photo-wrap, .gallery-photo-wrap, .scratch-frame, .wax-seal-btn, .lightbox-shell, .map-pin, .gate-card"
            )
          ) {
            return;
          }
          for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + Math.random() * 0.4;
            const spd = 1.1 + Math.random() * 1.4;
            particles.push({
              x: e.clientX,
              y: e.clientY,
              vx: Math.cos(angle) * spd,
              vy: Math.sin(angle) * spd - 0.8,
              g: 0.04,
              size: 11 + Math.random() * 4,
              kind: "heart",
              color: i % 2 === 0 ? "#f4a7bb" : "#ebd095",
              life: 1,
              decay: 0.025
            });
          }
          startLoop();
        },
        { passive: true }
      );
    }
  }

  // --------------------------------------------------------------------------
  // App Namespace Exposed to Stage Modules
  // --------------------------------------------------------------------------
  const App = {
    config: CFG,
    prefersReducedMotion,
    isLowEndDevice,
    isEiffelEnabled,
    isRealisticEiffel,
    eiffelIntensity: effectiveEiffelIntensity,
    stages: {},
    audio: audioController,
    utils: {
      showToast,
      attachImageFallback,
      applySmartPhotoFocus,
      openPhotoLightbox,
      sha256Hex,
      fireConfetti,
      openModal,
      closeModal,
      observeReveals,
      triggerHeartRain,
      createDiyaMarkup,
      createTempleCornerMarkup,
      createEiffelSvg,
      createRealisticEiffelMarkup,
      createVoicePlayerCard,
      vibrate,
      FALLBACK_PHOTO_SVG
    },

    unlockGateToIntro() {
      const gateEl = document.getElementById("stage-gate");
      const mainEl = document.getElementById("app-main");
      document.title = CFG.unlockedTitle || "Happy Birthday, Niveditha 💖";
      if (gateEl) {
        gateEl.classList.add("is-unlocking");
        setTimeout(() => gateEl.classList.add("is-hidden"), 850);
      }
      if (mainEl) {
        mainEl.classList.remove("is-hidden");
        window.dispatchEvent(new Event("resize"));
      }
      if (this.stages.intro?.onEnter) {
        this.stages.intro.onEnter();
      }
    },

    unlockStoryScroll() {
      document.body.classList.remove("is-locked");
      document.body.style.overflow = "";
      document.getElementById("story-stages")?.classList.remove("is-locked-scroll");
      document.getElementById("chapter-nav")?.classList.remove("is-hidden");
      document.getElementById("revisit-intro-btn")?.classList.remove("is-hidden");
      if (CFG.surpriseMenu?.enabled !== false) {
        document.getElementById("surprise-menu-btn")?.classList.remove("is-hidden");
      }
      document.getElementById("site-footer")?.classList.remove("is-hidden");
      const firstStageId = document.querySelector("#story-stages > section[data-stage-id]")?.dataset?.stageId;
      if (firstStageId) markStageUnlocked(firstStageId);
      observeReveals(document);
      initCinematicScrollEffects();
    },

    replayFromTop() {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      if (this.stages.intro?.replay) {
        setTimeout(() => this.stages.intro.replay(), 600);
      }
    }
  };

  window.BirthdayApp = App;

  // --------------------------------------------------------------------------
  // Bootstrap on DOMContentLoaded
  // --------------------------------------------------------------------------
  document.addEventListener("DOMContentLoaded", () => {
    if (isEiffelEnabled) {
      document.body.classList.add("eiffel-active");
      if (isRealisticEiffel) document.body.classList.add("eiffel-realistic");
      if (effectiveEiffelIntensity === "rich") {
        document.body.classList.add("eiffel-rich");
      }
    }

    // Graceful global fallback if realistic Eiffel PNG/WebP assets are missing
    document.addEventListener(
      "error",
      (ev) => {
        const target = ev.target;
        if (!(target instanceof HTMLImageElement) || !target.classList.contains("eiffel-realistic-img")) {
          return;
        }
        const wrap = target.closest(".eiffel-realistic-wrap");
        const climbWrapEl = target.closest(".eiffel-climb-tower-wrap");
        const failedSrc = target.currentSrc || target.src;
        if (wrap && !wrap.classList.contains("is-svg-fallback")) {
          console.warn(`[BirthdayApp] Realistic Eiffel image missing at "${failedSrc}". Falling back to SVG tower.`);
          wrap.classList.add("is-svg-fallback");
        } else if (climbWrapEl && !climbWrapEl.classList.contains("is-svg-fallback")) {
          console.warn(`[BirthdayApp] Realistic Eiffel scroll icon missing at "${failedSrc}". Falling back to SVG tower.`);
          climbWrapEl.classList.add("is-svg-fallback");
          climbWrapEl.innerHTML = `
            <svg class="eiffel-climb-base" viewBox="0 0 120 220" width="38" height="70"><use href="#eiffel-outline-sym" /></svg>
            <div class="eiffel-climb-mask"><svg class="eiffel-climb-gold" viewBox="0 0 120 220" width="38" height="70"><use href="#eiffel-lit-sym" /></svg></div>
            <span class="eiffel-climb-summit-glow"></span>
            <svg class="eiffel-climb-heart" viewBox="0 0 20 18" width="12" height="11"><path d="M10 16.5C9.4 16 1.5 10.8 1.5 5.6 1.5 2.7 3.7.7 6.5.7c1.6 0 2.9.8 3.5 2 .6-1.2 1.9-2 3.5-2 2.8 0 5 2 5 4.9 0 5.2-7.9 10.4-8.5 10.9z" fill="#f4a7bb" /></svg>
          `;
        }
      },
      true
    );

    // Fix iOS --vh height unit
    const updateVh = () => {
      document.documentElement.style.setProperty("--vh", `${window.innerHeight * 0.01}px`);
    };
    updateVh();
    window.addEventListener("resize", updateVh);

    audioController.init();
    document.getElementById("music-toggle")?.addEventListener("click", () => audioController.toggle());
    document.getElementById("sfx-mute-toggle")?.addEventListener("click", () => audioController.toggleMute());
    document.getElementById("revisit-intro-btn")?.addEventListener("click", () => {
      vibrate(10);
      App.replayFromTop();
    });
    initMicroDelights();

    const footerSig = document.getElementById("footer-signature");
    if (footerSig && CFG.finale?.footerSignature) {
      footerSig.textContent = CFG.finale.footerSignature;
    }

    // Mount Stage 0 (Gate) & Stage 1 (Intro)
    const gateEl = document.getElementById("stage-gate");
    if (gateEl && App.stages.gate) {
      App.stages.gate.mount(gateEl, App);
    }

    const introEl = document.getElementById("stage-intro");
    if (introEl && App.stages.intro) {
      App.stages.intro.mount(introEl, App);
    }

    // Mount Stage 2-10 dynamically according to CFG.stageOrder
    const storyContainer = document.getElementById("story-stages");
    const renderedSections = [];
    if (storyContainer && Array.isArray(CFG.stageOrder)) {
      CFG.stageOrder.forEach((stageId) => {
        if (stageId === "eiffelWishes" && (!isEiffelEnabled || CFG.eiffelWishesEnabled === false)) {
          return;
        }
        if (stageId === "kavite" && CFG.kaviteEnabled === false) {
          return;
        }
        if (stageId === "herGallery" && CFG.herGalleryEnabled === false) {
          return;
        }
        if (stageId === "birthdayWishes" && CFG.birthdayWishesEnabled === false) {
          return;
        }
        if (CFG[stageId] && CFG[stageId].enabled === false) {
          return;
        }
        const mod = App.stages[stageId];
        if (!mod || typeof mod.mount !== "function") {
          console.warn(`[BirthdayApp] Stage "${stageId}" is listed in stageOrder but not registered.`);
          return;
        }
        const sectionEl = document.createElement("section");
        sectionEl.id = `stage-${stageId}`;
        sectionEl.dataset.stageId = stageId;
        sectionEl.className = stageId === "finale" ? "stage-finale" : "stage-section";
        const mounted = mod.mount(sectionEl, App);
        if (mounted === false) {
          return;
        }
        storyContainer.appendChild(sectionEl);
        renderedSections.push({
          id: stageId,
          label: mod.label || stageId,
          el: sectionEl
        });
      });
    }

    buildChapterNav(renderedSections);
    loadUnlockedStages();
    setupSurpriseMenu(renderedSections);
    setupEasterEggs();

    // Track real asset loading progress & fill the glowing gold heart
    const preloader = document.getElementById("preloader");
    const liquidLevelEl = document.getElementById("preloader-liquid-level");
    let preloaderDismissed = false;

    const hidePreloader = () => {
      if (preloaderDismissed || !preloader) return;
      preloaderDismissed = true;
      preloader.classList.add("is-done");
      setTimeout(() => preloader.remove(), 800);
    };

    const assetUrls = new Set();
    const addAssetUrl = (url) => {
      if (typeof url === "string" && url.trim()) assetUrls.add(url.trim());
    };
    addAssetUrl(CFG.gate?.frontPhoto);
    addAssetUrl(CFG.intro?.heroPhoto);
    CFG.timeline?.entries?.forEach((entry) => addAssetUrl(entry?.photo));
    CFG.timeline?.specialPlace?.photos?.forEach((p) => addAssetUrl(p?.src));
    CFG.gallery?.photos?.forEach((p) => addAssetUrl(p?.src));
    addAssetUrl(CFG.gallery?.scratchCard?.photo);
    CFG.map?.pins?.forEach((pin) => addAssetUrl(pin?.photo));
    addAssetUrl(CFG.easterEggs?.hiddenStarPhoto);

    const hasFontsPromise = Boolean(document.fonts && document.fonts.ready);
    const totalTasks = assetUrls.size + (hasFontsPromise ? 1 : 0) + 1; // +1 for window load
    let completedTasks = 0;
    let targetProgress = 0;
    let displayProgress = 0;
    let forcedDone = false;

    const markTaskDone = () => {
      completedTasks = Math.min(totalTasks, completedTasks + 1);
      targetProgress = Math.max(targetProgress, completedTasks / totalTasks);
    };

    if (hasFontsPromise) {
      document.fonts.ready.then(markTaskDone, markTaskDone);
    }

    if (document.readyState === "complete") {
      markTaskDone();
    } else {
      window.addEventListener("load", markTaskDone, { once: true });
    }

    assetUrls.forEach((src) => {
      const img = new Image();
      let settled = false;
      const onSettle = () => {
        if (settled) return;
        settled = true;
        markTaskDone();
      };
      img.onload = onSettle;
      img.onerror = () => {
        console.warn(`[BirthdayApp] Preload could not load asset "${src}".`);
        onSettle();
      };
      img.src = src;
    });

    // Safety fallback so a stalled network asset never locks the preloader
    const safetyTimer = setTimeout(() => {
      forcedDone = true;
      targetProgress = 1;
    }, 6500);

    const updateLiquidVisual = (progress) => {
      if (liquidLevelEl) {
        const yOffset = 100 - progress * 110;
        liquidLevelEl.setAttribute("transform", `translate(0, ${yOffset.toFixed(2)})`);
      }
      if (preloader) {
        preloader.style.setProperty("--load-progress", progress.toFixed(3));
        preloader.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
      }
    };

    if (!preloader) return;

    let lastTs = performance.now();
    const animateProgress = (now) => {
      const dt = Math.min(0.05, Math.max(0.008, (now - lastTs) / 1000));
      lastTs = now;

      // Cap rise speed slightly so fast-cached loads still show a graceful liquid fill
      const maxStep = dt * 1.45;
      const diff = targetProgress - displayProgress;
      if (diff > 0) {
        displayProgress += Math.min(diff, Math.max(diff * 0.16, 0.004), maxStep);
      }
      if (targetProgress >= 1 && 1 - displayProgress < 0.004) {
        displayProgress = 1;
      }

      updateLiquidVisual(displayProgress);

      if ((targetProgress >= 1 || forcedDone) && displayProgress >= 1) {
        clearTimeout(safetyTimer);
        setTimeout(hidePreloader, 260);
        return;
      }
      requestAnimationFrame(animateProgress);
    };
    requestAnimationFrame(animateProgress);
  });
})();
