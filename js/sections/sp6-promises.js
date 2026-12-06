/**
 * ============================================================================
 *  SURPRISE PACK — PHASE 6: MY PROMISES (19 Promises Tappable Checklist)
 * ============================================================================
 */
(function () {
  "use strict";

  function loadChecked(key) {
    try {
      const raw = localStorage.getItem(key);
      const arr = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(arr) ? arr : []);
    } catch {
      return new Set();
    }
  }

  function saveChecked(key, set) {
    try {
      localStorage.setItem(key, JSON.stringify(Array.from(set)));
    } catch {
      // Ignore storage errors
    }
  }

  window.BirthdayApp.stages.promises = {
    label: "19 Promises",

    mount(container, app) {
      const cfg = app.config.promises;
      if (!cfg || cfg.enabled === false) return false;
      const items = Array.isArray(cfg.items) ? cfg.items : [];
      if (items.length === 0) return false;

      const storageKey = cfg.storageKey || "nv_promises_v1";
      const checked = loadChecked(storageKey);

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow"></span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="promises-card glass-card reveal-up">
            <div class="promises-status-bar">
              <span class="promises-count"></span>
            </div>
            <div class="promises-list"></div>
          </div>
        </div>
      `;

      container.querySelector(".stage-eyebrow").textContent = cfg.eyebrow || "Surprise VI · Signed With Love";
      container.querySelector(".stage-title").textContent =
        cfg.sectionTitle || "19 promises for your 19th year";
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle || "";

      const countEl = container.querySelector(".promises-count");
      const listEl = container.querySelector(".promises-list");

      const updateCount = () => {
        countEl.textContent = `${checked.size} of ${items.length} ${cfg.countSuffix || "promises sealed 💖"}`;
      };
      updateCount();

      items.forEach((text, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "promise-item";
        const isTicked = checked.has(idx);
        btn.classList.toggle("is-checked", isTicked);
        btn.setAttribute("aria-pressed", String(isTicked));
        btn.innerHTML = `
          <span class="promise-box" aria-hidden="true">
            <span class="promise-check">✓</span>
            <span class="promise-heart-pop">💖</span>
          </span>
          <span class="promise-num">${String(idx + 1).padStart(2, "0")}</span>
          <span class="promise-text"></span>
        `;
        btn.querySelector(".promise-text").textContent = text;

        btn.addEventListener("click", () => {
          app.utils.vibrate?.(10);
          const nowChecked = !checked.has(idx);
          if (nowChecked) {
            checked.add(idx);
            app.audio.playSfx?.("chime");
            if (!app.prefersReducedMotion) {
              btn.classList.remove("is-popping");
              void btn.offsetWidth;
              btn.classList.add("is-popping");
            }
          } else {
            checked.delete(idx);
            btn.classList.remove("is-popping");
          }
          btn.classList.toggle("is-checked", nowChecked);
          btn.setAttribute("aria-pressed", String(nowChecked));
          saveChecked(storageKey, checked);
          updateCount();
        });

        listEl.appendChild(btn);
      });

      return true;
    }
  };
})();
