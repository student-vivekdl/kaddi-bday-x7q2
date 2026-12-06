/**
 * ============================================================================
 *  SURPRISE PACK — PHASE 5: OUR STARS (Generated Star Map + N·V·♥ Constellation)
 * ============================================================================
 */
(function () {
  "use strict";

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function makePrng(seed) {
    let s = seed || 123456789;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  window.BirthdayApp.stages.ourStars = {
    label: "Our Stars",

    mount(container, app) {
      const cfg = app.config.ourStars;
      if (!cfg || cfg.enabled === false) return false;

      const hasMeetDate = Boolean(cfg.meetDate && String(cfg.meetDate).trim());
      const titleText = hasMeetDate
        ? cfg.meetTitle || "The sky on the night we met"
        : cfg.birthdayTitle || "The sky on your birthday";
      const displayDate = hasMeetDate
        ? String(cfg.meetDate).trim()
        : app.config.herBirthdayDisplay || "09 / 12 / 2007";

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow"></span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="starmap-card glass-card reveal-up">
            <div class="starmap-frame">
              <canvas class="starmap-canvas" aria-label="Star constellation forming N, V, and a heart"></canvas>
            </div>
            <p class="starmap-date-badge"></p>
            <p class="starmap-caption"></p>
          </div>
        </div>
      `;

      container.querySelector(".stage-eyebrow").textContent = cfg.eyebrow || "Surprise V · Written In The Sky";
      container.querySelector(".stage-title").textContent = titleText;
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle || "";
      container.querySelector(".starmap-date-badge").textContent =
        `${cfg.dateLabelPrefix || "Celestial Chart ·"} ${displayDate}`;
      container.querySelector(".starmap-caption").textContent = cfg.caption || "These stars are yours.";

      this.startStarMap(
        container.querySelector(".starmap-canvas"),
        container,
        displayDate,
        app.prefersReducedMotion
      );
      return true;
    },

    startStarMap(canvas, sectionEl, seedStr, reducedMotion) {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const rand = makePrng(hashSeed(seedStr));

      // Generate ~220 background stars with realistic spectral tints & magnitudes
      const spectral = [
        [255, 250, 240],
        [218, 232, 255],
        [255, 236, 198],
        [244, 212, 224]
      ];
      const bgStars = Array.from({ length: 220 }, (_, i) => {
        // Place within circular sky disk
        const angle = rand() * Math.PI * 2;
        const dist = Math.sqrt(rand()) * 0.47;
        return {
          nx: 0.5 + Math.cos(angle) * dist,
          ny: 0.5 + Math.sin(angle) * dist,
          r: 0.35 + Math.pow(rand(), 2.2) * 1.9,
          alpha: 0.25 + rand() * 0.72,
          phase: rand() * Math.PI * 2,
          tint: spectral[i % spectral.length]
        };
      });

      // Constellation polylines in normalized [0..1] sky-circle coords: "N", "V", and Heart
      const strokes = [
        // Letter N
        [
          [0.24, 0.58],
          [0.24, 0.34],
          [0.37, 0.58],
          [0.37, 0.34]
        ],
        // Letter V
        [
          [0.45, 0.34],
          [0.525, 0.58],
          [0.6, 0.34]
        ],
        // Small Heart
        [
          [0.74, 0.57],
          [0.67, 0.49],
          [0.675, 0.42],
          [0.71, 0.39],
          [0.74, 0.425],
          [0.77, 0.39],
          [0.805, 0.42],
          [0.81, 0.49],
          [0.74, 0.57]
        ]
      ];

      // Precompute total polyline segments
      const segments = [];
      strokes.forEach((pts) => {
        for (let i = 0; i < pts.length - 1; i++) {
          segments.push({ a: pts[i], b: pts[i + 1] });
        }
      });

      let w = 0;
      let h = 0;
      let visible = false;
      let startedAt = null;
      let raf = null;

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const size = Math.min(460, Math.max(260, canvas.clientWidth || 320));
        w = size;
        h = size;
        canvas.width = size * dpr;
        canvas.height = size * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize, { passive: true });

      const draw = (time) => {
        ctx.clearRect(0, 0, w, h);
        const cx = w * 0.5;
        const cy = h * 0.5;
        const R = w * 0.48;

        // Circular celestial dome clip & subtle Milky Way nebula band
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.clip();

        const skyGrad = ctx.createRadialGradient(cx, cy * 0.85, R * 0.08, cx, cy, R);
        skyGrad.addColorStop(0, "#152048");
        skyGrad.addColorStop(0.65, "#0a1026");
        skyGrad.addColorStop(1, "#040712");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Diagonal Milky Way glow
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.55);
        const band = ctx.createLinearGradient(0, -R * 0.35, 0, R * 0.35);
        band.addColorStop(0, "rgba(180, 198, 255, 0)");
        band.addColorStop(0.5, "rgba(195, 210, 255, 0.08)");
        band.addColorStop(1, "rgba(180, 198, 255, 0)");
        ctx.fillStyle = band;
        ctx.fillRect(-R, -R * 0.35, R * 2, R * 0.7);
        ctx.restore();

        // Subtle astronomical grid circles
        ctx.strokeStyle = "rgba(235, 208, 149, 0.1)";
        ctx.lineWidth = 0.8;
        [0.33, 0.66, 0.96].forEach((f) => {
          ctx.beginPath();
          ctx.arc(cx, cy, R * f, 0, Math.PI * 2);
          ctx.stroke();
        });

        // Background stars
        bgStars.forEach((s) => {
          const tw = reducedMotion ? 0.8 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(time * 0.0014 + s.phase));
          const [r, g, b] = s.tint;
          ctx.beginPath();
          ctx.arc(s.nx * w, s.ny * h, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${(s.alpha * tw).toFixed(3)})`;
          ctx.fill();
        });

        // Draw constellation lines progressively once visible
        let drawProgress = reducedMotion ? 1 : 0;
        if (!reducedMotion && startedAt !== null) {
          drawProgress = Math.min(1, (time - startedAt) / 2600);
        }
        const totalSegs = segments.length;
        const segFloat = drawProgress * totalSegs;

        ctx.lineCap = "round";
        ctx.lineWidth = 1.6;
        segments.forEach((seg, i) => {
          const frac = Math.max(0, Math.min(1, segFloat - i));
          if (frac <= 0) return;
          const x1 = seg.a[0] * w;
          const y1 = seg.a[1] * h;
          const x2 = x1 + (seg.b[0] * w - x1) * frac;
          const y2 = y1 + (seg.b[1] * h - y1) * frac;

          ctx.strokeStyle = "rgba(235, 208, 149, 0.72)";
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        });

        // Draw luminous constellation anchor stars
        strokes.forEach((pts) => {
          pts.forEach(([nx, ny], idx) => {
            const x = nx * w;
            const y = ny * h;
            const pulse = reducedMotion ? 1 : 0.75 + 0.25 * Math.sin(time * 0.0025 + idx);
            ctx.beginPath();
            ctx.arc(x, y, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(235, 208, 149, ${(0.22 * pulse).toFixed(3)})`;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(x, y, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = "#fff7dc";
            ctx.fill();
          });
        });

        ctx.restore();

        // Outer compass gold ring
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(235, 208, 149, 0.45)";
        ctx.lineWidth = 1.6;
        ctx.stroke();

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
            if (visible) {
              if (startedAt === null) startedAt = performance.now();
              if (!raf) {
                resize();
                raf = requestAnimationFrame(draw);
              }
            }
          },
          { threshold: 0.2 }
        );
        io.observe(sectionEl);
      } else {
        visible = true;
        startedAt = performance.now();
        raf = requestAnimationFrame(draw);
      }
    }
  };
})();
