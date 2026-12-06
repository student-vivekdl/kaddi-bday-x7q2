/**
 * ============================================================================
 *  STAGE 8: VOICE NOTE + OPTIONAL VIDEO MESSAGE (Auto-hides missing files)
 * ============================================================================
 */
(function () {
  "use strict";

  window.BirthdayApp.stages.media = {
    label: "Voice & Video",

    mount(container, app) {
      const cfg = app.config.media;
      const audioCfg = app.config.audio;

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow">Chapter VII · My Voice</span>
            <h2 class="stage-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="media-stack">
            <article class="video-card glass-card reveal-up is-hidden">
              <h3 class="polaroid-title video-heading" style="margin-top:0;"></h3>
              <p class="video-caption" style="margin:0; color:var(--text-soft);"></p>
              <div class="video-frame-wrap">
                <video class="video-element" playsinline controls preload="metadata"></video>
                <div class="video-poster-overlay">
                  <button type="button" class="btn-primary video-start-btn">Play Video ▶</button>
                </div>
              </div>
            </article>
          </div>
        </div>
      `;

      container.querySelector(".stage-title").textContent = cfg.sectionTitle;
      container.querySelector(".stage-subtitle").textContent = cfg.sectionSubtitle;
      container.querySelector(".video-heading").textContent = cfg.videoTitle;
      container.querySelector(".video-caption").textContent = cfg.videoCaption;

      const mediaStack = container.querySelector(".media-stack");
      const videoCard = container.querySelector(".video-card");

      // 1) Shared Glowing Voice Note Player (hidden silently if missing)
      let voiceMissing = false;
      let videoMissing = !audioCfg?.videoMessage;
      const checkHideWholeStage = () => {
        if (voiceMissing && videoMissing) {
          container.classList.add("is-hidden");
        }
      };

      const voiceCard = app.utils.createVoicePlayerCard({
        title: cfg.voicePrompt || "Press play, I recorded this for you 🎧",
        subtitle: cfg.voiceCaption,
        endedLine: cfg.voiceEndedLine || "I meant every word 💖",
        onMissing: () => {
          voiceMissing = true;
          checkHideWholeStage();
        }
      });
      mediaStack.insertBefore(voiceCard, videoCard);

      // 2) Optional Video Section (automatically stays hidden if missing)
      const videoEl = container.querySelector(".video-element");
      const posterOverlay = container.querySelector(".video-poster-overlay");
      const startBtn = container.querySelector(".video-start-btn");

      if (audioCfg?.videoMessage) {
        if (window.location.protocol !== "file:") {
          fetch(audioCfg.videoMessage, { method: "HEAD" })
            .then((res) => {
              if (!res.ok) {
                console.warn(
                  `[BirthdayApp] Optional video message missing at "${audioCfg.videoMessage}". Section automatically hidden.`
                );
                videoMissing = true;
                videoCard.classList.add("is-hidden");
                checkHideWholeStage();
                return;
              }
              videoEl.src = audioCfg.videoMessage;
              if (app.config.intro?.heroPhoto) videoEl.poster = app.config.intro.heroPhoto;
              videoCard.classList.remove("is-hidden");
            })
            .catch(() => {
              videoMissing = true;
              videoCard.classList.add("is-hidden");
              checkHideWholeStage();
            });
        } else {
          videoEl.src = audioCfg.videoMessage;
          videoEl.addEventListener("loadedmetadata", () => videoCard.classList.remove("is-hidden"));
          videoEl.addEventListener("error", () => {
            videoMissing = true;
            videoCard.classList.add("is-hidden");
            checkHideWholeStage();
          });
        }

        startBtn.addEventListener("click", () => {
          posterOverlay.classList.add("is-hidden");
          videoEl.play().catch(() => {});
        });

        videoEl.addEventListener("play", () => app.audio.duck(true));
        videoEl.addEventListener("pause", () => app.audio.duck(false));
        videoEl.addEventListener("ended", () => app.audio.duck(false));
      }
    }
  };
})();
