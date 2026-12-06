/**
 * ============================================================================
 *  STAGE 7: OPEN WHEN... LETTERS (Sealed Interactive Envelopes)
 * ============================================================================
 */
(function () {
  "use strict";

  window.BirthdayApp.stages.letters = {
    label: "Open When",

    mount(container, app) {
      const cfg = app.config.openWhen;

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow">Chapter VI · Sealed For You</span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="envelopes-grid"></div>
        </div>
      `;

      container.querySelector(".stage-title").textContent = cfg.sectionTitle;
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle;

      const grid = container.querySelector(".envelopes-grid");
      cfg.envelopes.forEach((env) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "envelope-card reveal-up";
        btn.innerHTML = `
          <div class="envelope-flap" aria-hidden="true"></div>
          <div class="envelope-icon" aria-hidden="true"></div>
          <h3 class="envelope-title"></h3>
          <span class="envelope-badge"></span>
        `;
        btn.querySelector(".envelope-icon").textContent = env.icon || "💌";
        btn.querySelector(".envelope-title").textContent = env.title;
        btn.querySelector(".envelope-badge").textContent = env.badge || "Tap to open";

        btn.addEventListener("click", () => {
          app.utils.vibrate?.(10);
          app.audio.playSfx?.("pageTurn");
          btn.classList.add("is-opened");
          btn.querySelector(".envelope-badge").textContent = "Opened 💖";
          setTimeout(() => {
            const modal = document.createElement("div");
            modal.className = "letter-modal-card";
            modal.innerHTML = `
              <span class="stage-eyebrow">Sealed With Love ${env.icon || "💌"}</span>
              <h3 class="map-memory-title" style="margin-bottom: 14px;"></h3>
              <p style="margin: 0; color: var(--text-main); line-height: 1.8; font-size: 1.02rem;"></p>
            `;
            modal.querySelector(".map-memory-title").textContent = env.title;
            modal.querySelector("p").textContent = env.message;
            app.utils.openModal(modal);
          }, 220);
        });

        grid.appendChild(btn);
      });
    }
  };
})();
