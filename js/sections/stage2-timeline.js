/**
 * ============================================================================
 *  STAGE 2: OUR STORY TIMELINE + LIVE TIME TOGETHER COUNTER + MYSORE SPECIAL
 * ============================================================================
 */
(function () {
  "use strict";

  function computeElapsedCalendar(startIso) {
    const start = new Date(startIso);
    const now = new Date();
    if (Number.isNaN(start.getTime()) || now < start) {
      return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    let years = now.getFullYear() - start.getFullYear();
    let months = now.getMonth() - start.getMonth();
    let days = now.getDate() - start.getDate();
    let hours = now.getHours() - start.getHours();
    let minutes = now.getMinutes() - start.getMinutes();
    let seconds = now.getSeconds() - start.getSeconds();

    if (seconds < 0) {
      seconds += 60;
      minutes -= 1;
    }
    if (minutes < 0) {
      minutes += 60;
      hours -= 1;
    }
    if (hours < 0) {
      hours += 24;
      days -= 1;
    }
    if (days < 0) {
      const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
      days += prevMonthDays;
      months -= 1;
    }
    if (months < 0) {
      months += 12;
      years -= 1;
    }

    return { years, months, days, hours, minutes, seconds };
  }

  window.BirthdayApp.stages.timeline = {
    label: "Our Story",

    mount(container, app) {
      const cfg = app.config.timeline;
      const eggs = app.config.easterEggs;

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow">Chapter I · Our Timeline</span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="together-counter-card glass-card reveal-up">
            <div class="together-hearts-layer" aria-hidden="true"></div>
            <p class="together-journey-tagline"></p>
            <h3 class="counter-heading"></h3>
            <div class="together-hero-stat">
              <span class="together-hero-number">2</span>
              <span class="together-hero-label">YEARS TOGETHER</span>
            </div>

            <div class="together-journey-timeline" role="list" aria-label="Our relationship journey">
              <div class="together-journey-track" aria-hidden="true">
                <span class="together-journey-fill"></span>
              </div>

              <div class="journey-step step-school" role="listitem">
                <span class="journey-icon" aria-hidden="true">🎒</span>
                <span class="journey-dot" aria-hidden="true"></span>
                <div class="journey-text-group">
                  <span class="journey-label"></span>
                  <span class="journey-note"></span>
                  <span class="journey-since is-hidden"></span>
                </div>
              </div>

              <div class="journey-step step-couple is-featured" role="listitem">
                <span class="journey-icon" aria-hidden="true">💞</span>
                <span class="journey-dot" aria-hidden="true"></span>
                <div class="journey-text-group">
                  <span class="journey-label"></span>
                  <span class="journey-note"></span>
                </div>
              </div>

              <div class="journey-step step-forever" role="listitem">
                <span class="journey-icon" aria-hidden="true">∞</span>
                <span class="journey-dot" aria-hidden="true"></span>
                <div class="journey-text-group">
                  <span class="journey-label"></span>
                  <span class="journey-note"></span>
                </div>
              </div>
            </div>

            <div class="together-golden-badge"></div>
            <div class="together-grid is-hidden">
              <div class="together-unit"><span class="together-value" data-c="years">0</span><span class="together-label">Years</span></div>
              <div class="together-unit"><span class="together-value" data-c="months">0</span><span class="together-label">Months</span></div>
              <div class="together-unit"><span class="together-value" data-c="days">0</span><span class="together-label">Days</span></div>
              <div class="together-unit"><span class="together-value" data-c="hours">0</span><span class="together-label">Hours</span></div>
              <div class="together-unit"><span class="together-value" data-c="minutes">0</span><span class="together-label">Minutes</span></div>
              <div class="together-unit"><span class="together-value" data-c="seconds">0</span><span class="together-label">Seconds</span></div>
            </div>
          </div>

          <div class="timeline-stage-shell">
            ${
              app.isEiffelEnabled
                ? `<div class="timeline-eiffel-margin" aria-hidden="true">${app.utils.createRealisticEiffelMarkup({
                    extraClass: "timeline-realistic-tower",
                    lazy: true,
                    variant: "outline"
                  })}</div>`
                : ""
            }
            <div class="timeline-track"></div>
          </div>

          <article class="mysore-spotlight glass-card reveal-up">
            ${app.utils.createTempleCornerMarkup()}
            <button type="button" class="hidden-star-egg" aria-label="Hidden twinkling star">✦</button>
            <div class="mysore-grid">
              <div>
                <span class="stage-eyebrow mysore-badge"></span>
                <h3 class="stage-title mysore-title" style="font-size: clamp(1.9rem, 4.5vw, 2.7rem);"></h3>
                ${
                  app.isEiffelEnabled
                    ? `<div class="mysore-to-paris-divider" aria-label="Mysore to Paris">
                         <span class="mtp-city mtp-left"></span>
                         <span class="mtp-track" aria-hidden="true">
                           <svg class="mtp-plane" viewBox="0 0 24 24" width="16" height="16">
                             <path d="M2 12 L21 4 L15 20 L11 13 Z" fill="none" stroke="#ebd095" stroke-width="1.6" stroke-linejoin="round" />
                           </svg>
                         </span>
                         <span class="mtp-city mtp-right"></span>
                       </div>`
                    : ""
                }
                <p class="polaroid-caption mysore-sub" style="margin-bottom: 14px;"></p>
                <p class="mysore-story-text"></p>
              </div>
              <div class="mysore-photos"></div>
            </div>
            <div class="mysore-palace-skyline" aria-hidden="true">
              <svg class="mysore-palace-svg" viewBox="0 0 640 74" preserveAspectRatio="xMidYMax meet">
                <path
                  d="M0 74 L0 64 L34 64 L34 52 L48 44 L62 52 L62 64 L104 64 L104 42 Q122 28 140 42 L140 64 L190 64 L190 48 L206 38 L222 48 L222 64 L268 64 L268 36 L288 36 L288 26 Q320 6 352 26 L352 36 L372 36 L372 64 L418 64 L418 48 L434 38 L450 48 L450 64 L500 64 L500 42 Q518 28 536 42 L536 64 L578 64 L578 52 L592 44 L606 52 L606 64 L640 64 L640 74 Z"
                  fill="rgba(7, 10, 24, 0.72)"
                  stroke="rgba(235, 208, 149, 0.26)"
                  stroke-width="1"
                />
                <!-- Central spire finial -->
                <line x1="320" y1="4" x2="320" y2="14" stroke="#ebd095" stroke-width="1.3" opacity="0.65" />
                <circle cx="320" cy="4" r="2" fill="#ebd095" opacity="0.75" />
                <!-- Twinkling palace lights -->
                <g class="palace-lights-a">
                  <rect x="115" y="48" width="5" height="9" rx="2.5" />
                  <rect x="203" y="51" width="5" height="8" rx="2.5" />
                  <rect x="298" y="44" width="6" height="11" rx="3" />
                  <rect x="336" y="44" width="6" height="11" rx="3" />
                  <rect x="431" y="51" width="5" height="8" rx="2.5" />
                  <rect x="520" y="48" width="5" height="9" rx="2.5" />
                </g>
                <g class="palace-lights-b">
                  <rect x="45" y="54" width="4" height="7" rx="2" />
                  <rect x="125" y="48" width="5" height="9" rx="2.5" />
                  <rect x="317" y="40" width="6" height="13" rx="3" />
                  <rect x="510" y="48" width="5" height="9" rx="2.5" />
                  <rect x="589" y="54" width="4" height="7" rx="2" />
                </g>
                <g class="palace-lights-c">
                  <circle cx="280" cy="52" r="2" />
                  <circle cx="360" cy="52" r="2" />
                  <circle cx="170" cy="61" r="1.7" />
                  <circle cx="245" cy="61" r="1.7" />
                  <circle cx="395" cy="61" r="1.7" />
                  <circle cx="470" cy="61" r="1.7" />
                </g>
              </svg>
            </div>
          </article>
        </div>
      `;

      container.querySelector(".stage-title").textContent = cfg.sectionTitle;
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle;

      const yearsTogether = Number(app.config.yearsTogether ?? 2);
      const birthdayYears = Number(app.config.birthdayYearsAsCouple ?? 1);
      const yearsWord = yearsTogether === 1 ? "year" : "years";
      const bdayWord = birthdayYears === 1 ? "year" : "years";

      container.querySelector(".together-journey-tagline").textContent =
        app.config.journeyTagline || "From school to life long ∞";
      container.querySelector(".counter-heading").textContent = `Together for ${yearsTogether} ${yearsWord} 💞`;
      container.querySelector(".together-hero-number").textContent = String(yearsTogether);
      container.querySelector(".together-hero-label").textContent = `${yearsWord.toUpperCase()} TOGETHER`;
      container.querySelector(".together-golden-badge").textContent =
        `🎂 ${birthdayYears} ${bdayWord} of celebrating your birthday as a couple`;

      // Populate 3-milestone journey timeline
      const coupleStr = `${yearsTogether} ${yearsWord}`;
      const coupleTpl = app.config.coupleLabel || "{years} as a couple";
      const coupleDisplay = coupleTpl.includes("{years}")
        ? coupleTpl.replace("{years}", coupleStr)
        : coupleTpl;

      container.querySelector(".step-school .journey-label").textContent = app.config.schoolLabel || "School";
      container.querySelector(".step-school .journey-note").textContent =
        app.config.schoolNote || "Where our story began";
      container.querySelector(".step-couple .journey-label").textContent = coupleDisplay;
      container.querySelector(".step-couple .journey-note").textContent =
        app.config.coupleNote || "Our journey, day by day";
      container.querySelector(".step-forever .journey-label").textContent = app.config.foreverLabel || "Life long";
      container.querySelector(".step-forever .journey-note").textContent =
        app.config.foreverNote || "This is only the beginning";

      const sinceEl = container.querySelector(".journey-since");
      const rawSince = app.config.knownSinceYear;
      if (rawSince !== null && rawSince !== undefined && rawSince !== "") {
        const sinceYear = Number(rawSince);
        const nowYear = new Date().getFullYear();
        if (Number.isFinite(sinceYear) && sinceYear > 1900 && sinceYear <= nowYear) {
          const spanYears = Math.max(1, nowYear - Math.floor(sinceYear));
          const spanWord = spanYears === 1 ? "year" : "years";
          sinceEl.textContent = `Together since ${Math.floor(sinceYear)} · ${spanYears} ${spanWord} of friendship and love`;
          sinceEl.classList.remove("is-hidden");
        }
      }

      // Optional live counter: only shown when `togetherDate` is configured in js/config.js
      const togetherCard = container.querySelector(".together-counter-card");
      const liveGrid = container.querySelector(".together-grid");
      const rawDate = app.config.togetherDate;
      if (rawDate && !Number.isNaN(new Date(rawDate).getTime())) {
        liveGrid.classList.remove("is-hidden");
        const updateCounter = () => {
          const diff = computeElapsedCalendar(rawDate);
          Object.entries(diff).forEach(([key, val]) => {
            const el = container.querySelector(`[data-c="${key}"]`);
            if (el) el.textContent = String(val);
          });
        };
        updateCounter();
        setInterval(updateCounter, 1000);
      }

      // One-time journey gold fill + floating-hearts animation when the card scrolls into view
      const journeyEl = togetherCard?.querySelector(".together-journey-timeline");
      if (app.prefersReducedMotion) {
        journeyEl?.classList.add("is-journey-lit");
      } else if ("IntersectionObserver" in window && togetherCard) {
        const heartsLayer = togetherCard.querySelector(".together-hearts-layer");
        const heartObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              heartObserver.disconnect(); // once only
              journeyEl?.classList.add("is-journey-lit");
              const glyphs = ["💖", "💞", "💕", "✨"];
              for (let i = 0; i < 12; i++) {
                const span = document.createElement("span");
                span.className = "together-float-heart";
                span.textContent = glyphs[i % glyphs.length];
                span.style.left = `${8 + Math.random() * 84}%`;
                span.style.animationDelay = `${(Math.random() * 0.85).toFixed(2)}s`;
                span.style.fontSize = `${14 + Math.round(Math.random() * 10)}px`;
                heartsLayer?.appendChild(span);
                setTimeout(() => span.remove(), 3200);
              }
            });
          },
          { threshold: 0.35 }
        );
        heartObserver.observe(togetherCard);
      }

      // Render Timeline Entries with Scrapbook touches
      const track = container.querySelector(".timeline-track");
      const getCornerDecoration = (idx) => {
        const mod = idx % 3;
        if (mod === 0) {
          // Washi tape strip across top frame edge (never covers photo face)
          return `
            <svg class="scrapbook-deco scrapbook-washi" viewBox="0 0 96 26" aria-hidden="true">
              <defs>
                <linearGradient id="washi-${idx}" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#f4a7bb" stop-opacity="0.72" />
                  <stop offset="50%" stop-color="#ebd095" stop-opacity="0.62" />
                  <stop offset="100%" stop-color="#f4a7bb" stop-opacity="0.68" />
                </linearGradient>
              </defs>
              <path d="M4 4 L92 3 L89 10 L93 17 L90 23 L5 24 L2 16 L6 10 Z" fill="url(#washi-${idx})" stroke="rgba(255,245,248,0.28)" stroke-width="0.6" />
              <line x1="16" y1="8" x2="80" y2="7.5" stroke="rgba(255,255,255,0.22)" stroke-width="0.7" stroke-dasharray="4 3" />
            </svg>
          `;
        }
        if (mod === 1) {
          // Tiny gold pushpin at top-right corner
          return `
            <svg class="scrapbook-deco scrapbook-pin" viewBox="0 0 28 28" aria-hidden="true">
              <defs>
                <radialGradient id="pin-${idx}" cx="35%" cy="32%" r="65%">
                  <stop offset="0%" stop-color="#fff5d1" />
                  <stop offset="55%" stop-color="#ebd095" />
                  <stop offset="100%" stop-color="#9e7428" />
                </radialGradient>
              </defs>
              <circle cx="14" cy="14" r="7.5" fill="rgba(0,0,0,0.35)" transform="translate(1.5, 2)" />
              <circle cx="14" cy="14" r="7" fill="url(#pin-${idx})" stroke="rgba(255,248,225,0.65)" stroke-width="0.8" />
              <circle cx="11.8" cy="11.8" r="2" fill="rgba(255,255,255,0.65)" />
            </svg>
          `;
        }
        // Subtle pressed blossom / petal in bottom-right frame margin
        return `
          <svg class="scrapbook-deco scrapbook-petal" viewBox="0 0 36 36" aria-hidden="true">
            <g transform="translate(18,18)">
              <ellipse rx="4.2" ry="8.5" transform="rotate(0) translate(0,-6)" fill="rgba(244,167,187,0.72)" />
              <ellipse rx="4.2" ry="8.5" transform="rotate(72) translate(0,-6)" fill="rgba(255,191,209,0.68)" />
              <ellipse rx="4.2" ry="8.5" transform="rotate(144) translate(0,-6)" fill="rgba(244,167,187,0.66)" />
              <ellipse rx="4.2" ry="8.5" transform="rotate(216) translate(0,-6)" fill="rgba(255,191,209,0.7)" />
              <ellipse rx="4.2" ry="8.5" transform="rotate(288) translate(0,-6)" fill="rgba(244,167,187,0.72)" />
              <circle r="3" fill="#ebd095" />
            </g>
          </svg>
        `;
      };

      cfg.entries.forEach((entry, idx) => {
        const tiltDeg = entry.tilt || `${((idx % 2 === 0 ? -1 : 1) * (1.4 + ((idx * 7) % 16) / 10)).toFixed(1)}deg`;
        const item = document.createElement("article");
        item.className = "timeline-item reveal-up";
        item.innerHTML = `
          <span class="timeline-node" aria-hidden="true"></span>
          <div class="polaroid-card ${entry.featured ? "is-featured" : ""}" style="--card-tilt: ${tiltDeg}">
            ${getCornerDecoration(idx)}
            <div class="polaroid-photo-wrap mysore-photo-wrap" role="button" tabindex="0" aria-label="View full photo">
              <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
              <img class="polaroid-photo" loading="lazy" alt="" />
              <span class="photo-full-pill">Full ⤢</span>
            </div>
            <div class="polaroid-meta">
              <span class="polaroid-date"></span>
              ${
                app.isEiffelEnabled && (idx === 1 || idx === 4 || idx === 7)
                  ? `<span class="polaroid-eiffel-stamp" title="Paris memory stamp" aria-hidden="true">${app.utils.createEiffelSvg("outline", "stamp-eiffel-icon")}</span>`
                  : ""
              }
              <span class="polaroid-stamp"></span>
            </div>
            <h3 class="polaroid-title"></h3>
            <div class="polaroid-caption-wrap">
              <p class="polaroid-caption"></p>
              <svg class="caption-underline-svg" viewBox="0 0 220 12" preserveAspectRatio="none" aria-hidden="true">
                <path class="caption-underline-path" d="M4 7 Q 60 2 112 7 T 216 6" fill="none" stroke="rgba(244, 167, 187, 0.72)" stroke-width="2" stroke-linecap="round" />
              </svg>
            </div>
          </div>
        `;
        const wrap = item.querySelector(".polaroid-photo-wrap");
        const img = item.querySelector(".polaroid-photo");
        img.src = entry.photo;
        img.alt = entry.caption ? `${entry.title}: ${entry.caption}` : entry.title;
        app.utils.attachImageFallback(img, entry.photo);
        app.utils.applySmartPhotoFocus(img, entry.focus || "50% 20%", {
          wrapEl: wrap,
          containIfClipped: true
        });

        const openFull = () => app.utils.openPhotoLightbox(cfg.entries, idx);
        wrap.addEventListener("click", openFull);
        wrap.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openFull();
          }
        });

        item.querySelector(".polaroid-date").textContent = entry.date;
        item.querySelector(".polaroid-stamp").textContent = entry.stamp || entry.date;
        item.querySelector(".polaroid-title").textContent = entry.title;
        item.querySelector(".polaroid-caption").textContent = entry.caption;
        track.appendChild(item);
      });

      // Straighten polaroids smoothly when centered in view
      if (!app.prefersReducedMotion && "IntersectionObserver" in window) {
        const viewObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              const card = entry.target.querySelector(".polaroid-card");
              if (card) card.classList.toggle("is-in-view", entry.isIntersecting);
            });
          },
          { threshold: 0.45 }
        );
        track.querySelectorAll(".timeline-item").forEach((el) => viewObserver.observe(el));
      }

      // Mysore Spotlight
      const mysore = cfg.specialPlace;
      container.querySelector(".mysore-badge").textContent = mysore.badge;
      container.querySelector(".mysore-title").textContent = mysore.title;
      if (app.isEiffelEnabled) {
        const leftCity = container.querySelector(".mtp-left");
        const rightCity = container.querySelector(".mtp-right");
        if (leftCity) leftCity.textContent = app.config.eiffel?.mysoreToParisLeft || "Mysore";
        if (rightCity) rightCity.textContent = app.config.eiffel?.mysoreToParisRight || "Paris";
      }
      container.querySelector(".mysore-sub").textContent = mysore.subtitle;
      container.querySelector(".mysore-story-text").textContent = mysore.story;

      const mysorePhotosWrap = container.querySelector(".mysore-photos");
      mysorePhotosWrap.innerHTML = "";
      mysore.photos.forEach((p, idx) => {
        const fig = document.createElement("figure");
        fig.className = "mysore-photo-card";
        fig.innerHTML = `
          <div class="mysore-photo-wrap" role="button" tabindex="0" aria-label="View full Mysore photo">
            <div class="mysore-photo-blur-bg" aria-hidden="true"></div>
            <img loading="lazy" alt="" />
            <span class="photo-full-pill">Full ⤢</span>
          </div>
          <figcaption></figcaption>
        `;
        const wrap = fig.querySelector(".mysore-photo-wrap");
        const img = fig.querySelector("img");
        img.src = p.src;
        img.alt = p.caption;
        app.utils.attachImageFallback(img, p.src, p.fallbackSrcs || []);
        app.utils.applySmartPhotoFocus(img, p.focus || "50% 30%", {
          wrapEl: wrap,
          containIfClipped: true
        });

        const openFull = () => app.utils.openPhotoLightbox(mysore.photos, idx);
        wrap.addEventListener("click", openFull);
        wrap.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openFull();
          }
        });

        fig.querySelector("figcaption").textContent = p.caption;
        mysorePhotosWrap.appendChild(fig);
      });

      // Hidden Star Easter Egg
      container.querySelector(".hidden-star-egg")?.addEventListener("click", () => {
        app.utils.fireConfetti({ particleCount: 45 });
        const modal = document.createElement("div");
        modal.className = "letter-modal-card";
        modal.innerHTML = `
          <span class="stage-eyebrow">Hidden Star Found ⭐</span>
          <h3 class="map-memory-title"></h3>
          <img class="map-memory-photo" alt="Bonus secret memory" style="margin: 12px 0;" />
          <p style="margin: 0; line-height: 1.7;"></p>
        `;
        modal.querySelector(".map-memory-title").textContent = eggs.hiddenStarTitle;
        const starImg = modal.querySelector("img");
        starImg.src = eggs.hiddenStarPhoto;
        app.utils.attachImageFallback(starImg, eggs.hiddenStarPhoto);
        app.utils.applySmartPhotoFocus(starImg, eggs.hiddenStarFocus || "50% 20%");
        modal.querySelector("p").textContent = eggs.hiddenStarMessage;
        app.utils.openModal(modal);
      });
    }
  };
})();
