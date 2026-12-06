/**
 * ============================================================================
 *  STAGE 4: 12 REASONS I LOVE YOU (Tap-to-reveal Flip Hearts + Progress)
 * ============================================================================
 */
(function () {
  "use strict";

  window.BirthdayApp.stages.reasons = {
    label: "12 Reasons",

    mount(container, app) {
      const cfg = app.config.reasons;
      const total = cfg.items.length;
      const discovered = new Set();

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow">Chapter III · Little Truths</span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="reasons-progress reveal-up">
            <div class="reasons-count">0 of ${total} discovered</div>
            <div class="progress-track"><div class="progress-fill"></div></div>
          </div>

          <div class="reasons-grid"></div>
          <div class="reasons-complete-banner glass-card is-hidden"></div>
        </div>
      `;

      container.querySelector(".stage-title").textContent = cfg.sectionTitle;
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle;
      const countEl = container.querySelector(".reasons-count");
      const fillEl = container.querySelector(".progress-fill");
      const completeEl = container.querySelector(".reasons-complete-banner");
      const grid = container.querySelector(".reasons-grid");

      completeEl.textContent = cfg.completionMessage;

      cfg.items.forEach((reason, idx) => {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "reason-card reveal-up";
        card.setAttribute("aria-pressed", "false");
        card.innerHTML = `
          <div class="reason-card-inner">
            <div class="reason-face reason-front">
              <span class="reason-heart-icon" aria-hidden="true">💖</span>
              <span class="reason-num">Reason #${idx + 1}</span>
            </div>
            <div class="reason-face reason-back"></div>
          </div>
        `;
        card.querySelector(".reason-back").textContent = reason;

        card.addEventListener("click", () => {
          const flipped = card.classList.toggle("is-flipped");
          card.setAttribute("aria-pressed", String(flipped));
          app.utils.vibrate?.(10);
          if (flipped) {
            app.audio.playSfx?.("chime");
          }
          if (!discovered.has(idx)) {
            discovered.add(idx);
            const pct = Math.round((discovered.size / total) * 100);
            countEl.textContent = `${discovered.size} of ${total} discovered`;
            fillEl.style.width = `${pct}%`;
            if (discovered.size === total) {
              completeEl.classList.remove("is-hidden");
              app.utils.fireConfetti({ particleCount: 90, spread: 85 });
            }
          }
        });

        grid.appendChild(card);
      });
    }
  };
})();
