/**
 * ============================================================================
 *  STAGE 6: OUR MAP (Stylized SVG Memory Map — No External API)
 * ============================================================================
 */
(function () {
  "use strict";

  window.BirthdayApp.stages.map = {
    label: "Our Map",

    mount(container, app) {
      const cfg = app.config.map;
      const pins = cfg.pins || [];

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow">Chapter V · Places We've Been</span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="map-layout reveal-up">
            <div class="map-board" role="region" aria-label="Interactive memory map">
              <svg class="map-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <defs>
                  <radialGradient id="mapGlow" cx="50%" cy="50%" r="60%">
                    <stop offset="0%" stop-color="rgba(244,167,187,0.12)" />
                    <stop offset="100%" stop-color="rgba(9,13,26,0)" />
                  </radialGradient>
                </defs>
                <rect width="100" height="100" fill="url(#mapGlow)" />
                <circle cx="50" cy="50" r="18" fill="none" stroke="rgba(235,208,149,0.12)" stroke-width="0.35" />
                <circle cx="50" cy="50" r="34" fill="none" stroke="rgba(235,208,149,0.1)" stroke-width="0.35" />
                <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(244,167,187,0.08)" stroke-width="0.35" />
                <path class="map-route-path" fill="none" stroke="rgba(235,208,149,0.55)" stroke-width="0.7" stroke-dasharray="2 1.8" />
              </svg>
              <div class="map-pins-layer"></div>
            </div>

            <article class="map-memory-card glass-card" aria-live="polite">
              <img class="map-memory-photo" alt="" />
              <span class="stage-eyebrow map-memory-date" style="margin-bottom:0;"></span>
              <h3 class="map-memory-title"></h3>
              <p class="map-memory-text" style="margin:0; color:var(--text-soft);"></p>
            </article>
          </div>
        </div>
      `;

      container.querySelector(".stage-title").textContent = cfg.sectionTitle;
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle;

      const pinsLayer = container.querySelector(".map-pins-layer");
      const routePath = container.querySelector(".map-route-path");
      const photoEl = container.querySelector(".map-memory-photo");
      const dateEl = container.querySelector(".map-memory-date");
      const titleEl = container.querySelector(".map-memory-title");
      const textEl = container.querySelector(".map-memory-text");

      if (pins.length > 1) {
        const d = pins.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
        routePath.setAttribute("d", d);
      }

      const selectPin = (idx) => {
        const pin = pins[idx];
        if (!pin) return;
        pinsLayer.querySelectorAll(".map-pin").forEach((el, i) => {
          el.classList.toggle("is-active", i === idx);
        });
        const displayName =
          app.isEiffelEnabled && pin.isFuture
            ? app.config.eiffel?.mapFuturePinTitle || pin.name
            : pin.name;
        const displayMemory =
          app.isEiffelEnabled && pin.isFuture
            ? app.config.eiffel?.mapTeaserLine || pin.memory
            : pin.memory;
        const displayPhoto =
          app.isEiffelEnabled && pin.isFuture && app.isRealisticEiffel && app.config.eiffel?.mapFuturePhoto
            ? app.config.eiffel.mapFuturePhoto
            : pin.photo;
        const displayFocus =
          app.isEiffelEnabled && pin.isFuture && app.isRealisticEiffel && app.config.eiffel?.mapFutureFocus
            ? app.config.eiffel.mapFutureFocus
            : pin.focus || "50% 20%";
        photoEl.src = displayPhoto;
        photoEl.alt = `${displayName} — ${displayMemory}`;
        app.utils.attachImageFallback(photoEl, displayPhoto, [pin.photo]);
        app.utils.applySmartPhotoFocus(photoEl, displayFocus);
        photoEl.style.cursor = "zoom-in";
        photoEl.onclick = () =>
          app.utils.openPhotoLightbox([{ ...pin, src: displayPhoto, photo: displayPhoto, name: displayName, memory: displayMemory }], 0);
        dateEl.textContent = `${pin.date} · ${pin.tag}`;
        titleEl.textContent = displayName;
        textEl.textContent = displayMemory;
      };

      pins.forEach((pin, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `map-pin ${pin.isFuture ? "is-future" : ""}`;
        const pinTitle =
          app.isEiffelEnabled && pin.isFuture
            ? app.config.eiffel?.mapFuturePinTitle || pin.name
            : pin.name;
        btn.setAttribute("aria-label", `Select memory pin: ${pinTitle}`);
        btn.style.left = `${pin.x}%`;
        btn.style.top = `${pin.y}%`;
        const markerHtml =
          app.isEiffelEnabled && pin.isFuture
            ? `<span class="pin-eiffel-icon" aria-hidden="true">${app.utils.createEiffelSvg("lit", "map-pin-eiffel-svg")}</span>`
            : `<span class="pin-dot"></span>`;
        btn.innerHTML = `${markerHtml}<span class="pin-label"></span>`;
        btn.querySelector(".pin-label").textContent = pinTitle;
        btn.addEventListener("click", () => {
          app.utils.vibrate?.(10);
          selectPin(idx);
        });
        pinsLayer.appendChild(btn);
      });

      if (pins.length > 0) selectPin(0);
    }
  };
})();
