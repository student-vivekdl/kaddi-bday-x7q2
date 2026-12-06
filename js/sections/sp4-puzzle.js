/**
 * ============================================================================
 *  SURPRISE PACK — PHASE 4: PHOTO PUZZLE (3x3 Solvable Sliding Puzzle)
 * ============================================================================
 */
(function () {
  "use strict";

  function parseFocus(focusStr) {
    const parts = String(focusStr || "50% 30%").trim().split(/\s+/);
    const px = parseFloat(parts[0]) || 50;
    const py = parseFloat(parts[1] ?? parts[0]) || 30;
    return {
      fx: Math.max(0, Math.min(1, px / 100)),
      fy: Math.max(0, Math.min(1, py / 100))
    };
  }

  function renderCroppedBoardUrl(img, focusStr) {
    try {
      const bw = 480;
      const bh = 600;
      const canvas = document.createElement("canvas");
      canvas.width = bw;
      canvas.height = bh;
      const ctx = canvas.getContext("2d");
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      if (!nw || !nh) return img.src;

      const scale = Math.max(bw / nw, bh / nh);
      const dw = nw * scale;
      const dh = nh * scale;
      const { fx, fy } = parseFocus(focusStr);
      const dx = (bw - dw) * fx;
      const dy = (bh - dh) * fy;
      ctx.drawImage(img, dx, dy, dw, dh);
      return canvas.toDataURL("image/jpeg", 0.9);
    } catch {
      return img.src;
    }
  }

  window.BirthdayApp.stages.photoPuzzle = {
    label: "Photo Puzzle",

    mount(container, app) {
      const cfg = app.config.photoPuzzle;
      if (!cfg || cfg.enabled === false) return false;
      const photoSrc = cfg.photo || app.config.timeline?.specialPlace?.photos?.[0]?.src;
      if (!photoSrc) return false;

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow"></span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="puzzle-card glass-card reveal-up">
            <div class="puzzle-board" role="group" aria-label="3 by 3 sliding photo puzzle"></div>

            <div class="puzzle-solved-wrap is-hidden">
              <div class="puzzle-full-frame">
                <img class="puzzle-full-img" alt="" />
              </div>
              <p class="puzzle-complete-msg" role="status" aria-live="polite"></p>
            </div>

            <div class="puzzle-controls">
              <span class="puzzle-moves-label">Moves: 0</span>
              <button type="button" class="btn-secondary puzzle-shuffle-btn"></button>
              <button type="button" class="btn-secondary puzzle-skip-btn is-hidden"></button>
            </div>
            <p class="puzzle-skip-hint"></p>
          </div>
        </div>
      `;

      container.querySelector(".stage-eyebrow").textContent = cfg.eyebrow || "Surprise IV · Memory Puzzle";
      container.querySelector(".stage-title").textContent = cfg.sectionTitle || "Piece Us Together 🧩";
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle || "";

      const boardEl = container.querySelector(".puzzle-board");
      const solvedWrap = container.querySelector(".puzzle-solved-wrap");
      const fullImg = container.querySelector(".puzzle-full-img");
      const completeMsgEl = container.querySelector(".puzzle-complete-msg");
      const movesEl = container.querySelector(".puzzle-moves-label");
      const shuffleBtn = container.querySelector(".puzzle-shuffle-btn");
      const skipBtn = container.querySelector(".puzzle-skip-btn");
      const skipHintEl = container.querySelector(".puzzle-skip-hint");
      const controlsEl = container.querySelector(".puzzle-controls");

      shuffleBtn.textContent = cfg.shuffleButtonLabel || "Shuffle ↺";
      skipBtn.textContent = cfg.skipButtonLabel || "Skip Puzzle →";
      completeMsgEl.textContent = cfg.completeMessage || "Every piece of my life fits with you 🧩";

      fullImg.src = photoSrc;
      fullImg.alt = cfg.completeMessage || "Mysore memory photo";
      app.utils.attachImageFallback(fullImg, photoSrc);
      app.utils.applySmartPhotoFocus(fullImg, cfg.focus || "50% 30%");

      let boardImageUrl = photoSrc;
      let tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      let moves = 0;
      let solved = false;
      let skipTimerStarted = false;
      let skipCountdown = null;

      const isAdjacent = (idxA, idxB) => {
        const rA = Math.floor(idxA / 3);
        const cA = idxA % 3;
        const rB = Math.floor(idxB / 3);
        const cB = idxB % 3;
        return Math.abs(rA - rB) + Math.abs(cA - cB) === 1;
      };

      const isSolvedState = () => tiles.every((val, idx) => val === idx);

      const shuffleSolvable = () => {
        tiles = [0, 1, 2, 3, 4, 5, 6, 7, 8];
        let emptyIdx = 8;
        let prevIdx = -1;
        for (let step = 0; step < 36; step++) {
          const neighbors = [];
          for (let i = 0; i < 9; i++) {
            if (i !== prevIdx && isAdjacent(i, emptyIdx)) neighbors.push(i);
          }
          const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
          tiles[emptyIdx] = tiles[pick];
          tiles[pick] = 8;
          prevIdx = emptyIdx;
          emptyIdx = pick;
        }
        if (isSolvedState()) {
          // Ensure it isn't trivially already solved
          tiles[7] = 8;
          tiles[8] = 7;
        }
        moves = 0;
        movesEl.textContent = "Moves: 0";
      };

      const finishPuzzle = (fromSkip = false) => {
        if (solved) return;
        solved = true;
        clearInterval(skipCountdown);
        boardEl.classList.add("is-hidden");
        controlsEl.classList.add("is-hidden");
        skipHintEl.classList.add("is-hidden");
        solvedWrap.classList.remove("is-hidden");
        if (!fromSkip) {
          app.utils.vibrate?.(10);
          app.audio.playSfx?.("chime");
          app.utils.fireConfetti({ particleCount: 75, spread: 75 });
        }
      };

      const startSkipTimer = () => {
        if (skipTimerStarted || solved) return;
        skipTimerStarted = true;
        let remaining = Number(cfg.skipDelaySeconds ?? 60);
        if (remaining <= 0) {
          skipBtn.classList.remove("is-hidden");
          skipHintEl.textContent = "";
          return;
        }
        skipHintEl.textContent = `Skip unlocks in ${remaining}s`;
        skipCountdown = setInterval(() => {
          remaining -= 1;
          if (remaining <= 0 || solved) {
            clearInterval(skipCountdown);
            if (!solved) {
              skipBtn.classList.remove("is-hidden");
              skipHintEl.textContent = "";
            }
          } else {
            skipHintEl.textContent = `Skip unlocks in ${remaining}s`;
          }
        }, 1000);
      };

      const renderBoard = () => {
        boardEl.innerHTML = "";
        const emptyIdx = tiles.indexOf(8);
        tiles.forEach((pieceVal, slotIdx) => {
          if (pieceVal === 8) {
            const hole = document.createElement("div");
            hole.className = "puzzle-slot-empty";
            hole.setAttribute("aria-hidden", "true");
            boardEl.appendChild(hole);
            return;
          }
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "puzzle-tile";
          const movable = isAdjacent(slotIdx, emptyIdx);
          btn.classList.toggle("is-movable", movable);
          btn.setAttribute("aria-label", `Puzzle piece ${pieceVal + 1}`);

          const row = Math.floor(pieceVal / 3);
          const col = pieceVal % 3;
          btn.style.backgroundImage = `url("${boardImageUrl}")`;
          btn.style.backgroundSize = "300% 300%";
          btn.style.backgroundPosition = `${col * 50}% ${row * 50}%`;

          btn.addEventListener("click", () => {
            if (solved) return;
            const curEmpty = tiles.indexOf(8);
            if (!isAdjacent(slotIdx, curEmpty)) return;
            startSkipTimer();
            app.utils.vibrate?.(10);
            tiles[curEmpty] = pieceVal;
            tiles[slotIdx] = 8;
            moves += 1;
            movesEl.textContent = `Moves: ${moves}`;
            renderBoard();
            if (isSolvedState()) {
              finishPuzzle(false);
            }
          });
          boardEl.appendChild(btn);
        });
      };

      shuffleBtn.addEventListener("click", () => {
        if (solved) return;
        app.utils.vibrate?.(10);
        shuffleSolvable();
        renderBoard();
      });

      skipBtn.addEventListener("click", () => {
        app.utils.vibrate?.(10);
        finishPuzzle(true);
      });

      // Start 60s skip timer once section scrolls into view
      if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(
          (entries) => {
            if (entries[0]?.isIntersecting) {
              startSkipTimer();
              io.disconnect();
            }
          },
          { threshold: 0.25 }
        );
        io.observe(container);
      }

      const prepImg = new Image();
      prepImg.onload = () => {
        boardImageUrl = renderCroppedBoardUrl(prepImg, cfg.focus || "50% 30%");
        renderBoard();
      };
      prepImg.onerror = () => {
        renderBoard();
      };
      prepImg.src = photoSrc;

      shuffleSolvable();
      renderBoard();
      return true;
    }
  };
})();
