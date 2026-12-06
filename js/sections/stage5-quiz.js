/**
 * ============================================================================
 *  STAGE 5: "HOW WELL DO YOU KNOW US?" MINI GAME
 * ============================================================================
 */
(function () {
  "use strict";

  window.BirthdayApp.stages.quiz = {
    label: "Our Quiz",

    mount(container, app) {
      const cfg = app.config.quiz;

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow">Chapter IV · Mini Game</span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="quiz-shell glass-card reveal-up"></div>
        </div>
      `;

      container.querySelector(".stage-title").textContent = cfg.sectionTitle;
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle;
      const shell = container.querySelector(".quiz-shell");

      let index = 0;
      let score = 0;
      const letters = ["A", "B", "C", "D"];

      const renderQuestion = () => {
        const q = cfg.questions[index];
        const progressPct = Math.round((index / cfg.questions.length) * 100);
        const heartFillPct = Math.round(((index + 1) / cfg.questions.length) * 100);

        shell.innerHTML = `
          <div class="quiz-top">
            <div class="quiz-progress-wrap">
              <span class="quiz-step-label">Question ${index + 1} of ${cfg.questions.length}</span>
              <div class="progress-track"><div class="progress-fill" style="width:${progressPct}%"></div></div>
            </div>
            <div class="quiz-heart-meter" title="Heart meter">
              <svg class="heart-meter-svg" viewBox="0 0 32 30" aria-hidden="true">
                <defs>
                  <linearGradient id="quizHeartGrad" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="${heartFillPct}%" stop-color="#f4a7bb" />
                    <stop offset="${heartFillPct}%" stop-color="rgba(255,255,255,0.12)" />
                  </linearGradient>
                </defs>
                <path
                  d="M16 28s-13-8.1-13-17A7.2 7.2 0 0 1 16 6.2 7.2 7.2 0 0 1 29 11c0 8.9-13 17-13 17z"
                  fill="url(#quizHeartGrad)"
                  stroke="#ebd095"
                  stroke-width="1.4"
                />
              </svg>
            </div>
          </div>

          <h3 class="quiz-question"></h3>
          <div class="quiz-options"></div>
          <div class="quiz-reply is-hidden"></div>
          <div style="margin-top: 16px; text-align: right;">
            <button type="button" class="btn-primary quiz-next-btn is-hidden"></button>
          </div>
        `;

        shell.querySelector(".quiz-question").textContent = q.question;
        const optionsEl = shell.querySelector(".quiz-options");
        const replyEl = shell.querySelector(".quiz-reply");
        const nextBtn = shell.querySelector(".quiz-next-btn");
        nextBtn.textContent = index === cfg.questions.length - 1 ? "See Our Score 💖" : "Next Question →";

        let answered = false;
        q.options.forEach((optText, optIdx) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "quiz-option";
          btn.textContent = `${letters[optIdx]}) ${optText}`;

          btn.addEventListener("click", () => {
            if (answered) return;
            answered = true;
            app.utils.vibrate?.(10);
            const isCorrect = optIdx === q.correctIndex;
            if (isCorrect) {
              score += 1;
              btn.classList.add("is-correct");
              replyEl.textContent = q.correctReply;
            } else {
              btn.classList.add("is-wrong");
              optionsEl.children[q.correctIndex]?.classList.add("is-correct");
              replyEl.textContent = q.wrongReply;
            }
            Array.from(optionsEl.children).forEach((b) => (b.disabled = true));
            replyEl.classList.remove("is-hidden");
            nextBtn.classList.remove("is-hidden");
          });

          optionsEl.appendChild(btn);
        });

        nextBtn.addEventListener("click", () => {
          if (index < cfg.questions.length - 1) {
            index += 1;
            renderQuestion();
          } else {
            renderResult();
          }
        });
      };

      const renderResult = () => {
        let msg = cfg.scoreMessages.playful;
        if (score === cfg.questions.length) {
          msg = cfg.scoreMessages.perfect;
          app.utils.fireConfetti({ particleCount: 95 });
        } else if (score >= 3) {
          msg = cfg.scoreMessages.great;
          app.utils.fireConfetti({ particleCount: 50 });
        }

        shell.innerHTML = `
          <div class="quiz-result">
            <span class="stage-eyebrow">Quiz Complete</span>
            <div class="quiz-score-big">${score} / ${cfg.questions.length}</div>
            <p style="font-size: 1.12rem; color: var(--blush-bright); margin: 0 0 22px;"></p>
            <button type="button" class="btn-secondary quiz-retry-btn">Play Again ↺</button>
          </div>
        `;
        shell.querySelector("p").textContent = msg;
        shell.querySelector(".quiz-retry-btn").addEventListener("click", () => {
          index = 0;
          score = 0;
          renderQuestion();
        });
      };

      renderQuestion();
    }
  };
})();
