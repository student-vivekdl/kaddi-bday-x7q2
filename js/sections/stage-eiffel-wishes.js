/**
 * ============================================================================
 *  THE INTERACTIVE TOWER: "Our Tower of Wishes 🗼"
 *  Shows the large realistic Eiffel Tower (or lazy Three.js 3D GLB model if
 *  provided on capable devices), releases floating wish stars on each tap,
 *  and unlocks the Paris promise after 3 taps.
 * ============================================================================
 */
(function () {
  "use strict";

  function renderTitleWithPreservedEmojis(targetEl, titleText) {
    if (!targetEl) return;
    targetEl.textContent = "";
    const text = String(titleText || "");
    const emojiRegex = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/gu;
    let lastIdx = 0;
    let match;
    while ((match = emojiRegex.exec(text)) !== null) {
      if (match.index > lastIdx) {
        targetEl.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
      }
      const span = document.createElement("span");
      span.className = "stage-title-emoji";
      span.textContent = match[0];
      targetEl.appendChild(span);
      lastIdx = emojiRegex.lastIndex;
    }
    if (lastIdx < text.length) {
      targetEl.appendChild(document.createTextNode(text.slice(lastIdx)));
    }
  }

  function supportsWebGL() {
    try {
      const c = document.createElement("canvas");
      return Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      return false;
    }
  }

  window.BirthdayApp.stages.eiffelWishes = {
    label: "Tower of Wishes 🗼",

    mount(container, app) {
      if (!app.isEiffelEnabled || app.config.eiffelWishesEnabled === false) {
        return false;
      }

      const wCfg = app.config.eiffel?.wishesSection || {};
      const unlockAt = Math.max(1, Number(wCfg.unlockAtTaps) || 3);
      const storageKey = wCfg.storageKey || "nv_eiffel_wishes_count_v1";

      container.innerHTML = `
        <div class="stage-inner">
          <header class="stage-header reveal-up">
            <span class="stage-eyebrow"></span>
            <h2 class="stage-title eiffel-wishes-title"></h2>
            <p class="stage-subtitle"></p>
          </header>

          <div class="eiffel-wishes-stage glass-card reveal-up">
            <div class="eiffel-wish-stars-sky" aria-hidden="true"></div>
            <div class="eiffel-wish-flyers" aria-hidden="true"></div>

            <div class="eiffel-wish-visual-slot">
              <div class="eiffel-3d-wrap is-hidden" aria-label="Interactive 3D Eiffel Tower — drag to rotate"></div>
              <button
                type="button"
                class="eiffel-wish-tower-btn"
                aria-label="Tap the Eiffel Tower to send a wish into the night sky"
              >
                ${app.utils.createRealisticEiffelMarkup({
                  extraClass: "wishes-realistic-tower",
                  lazy: true,
                  withSweep: true,
                  withBeacon: true,
                  withSparkles: true,
                  withMist: true,
                  variant: "lit"
                })}
                <span class="eiffel-tap-burst-ring" aria-hidden="true"></span>
              </button>
            </div>

            <p class="eiffel-wish-hint"></p>
            <p class="eiffel-wish-counter" role="status" aria-live="polite"></p>
            <p class="eiffel-wish-promise is-hidden" role="status" aria-live="polite"></p>
          </div>
        </div>
      `;

      container.querySelector(".stage-eyebrow").textContent =
        wCfg.eyebrow || "Parisian Night · Interactive Surprise";
      renderTitleWithPreservedEmojis(
        container.querySelector(".eiffel-wishes-title"),
        wCfg.sectionTitle || "Our Tower of Wishes 🗼"
      );
      container.querySelector(".stage-subtitle").textContent =
        wCfg.sectionSubtitle || "Tap the Eiffel Tower to send a golden wish into the night sky.";
      container.querySelector(".eiffel-wish-hint").textContent =
        wCfg.tapHint || "Tap the tower to light a wish star ✨";

      const skyLayer = container.querySelector(".eiffel-wish-stars-sky");
      const flyersLayer = container.querySelector(".eiffel-wish-flyers");
      const towerBtn = container.querySelector(".eiffel-wish-tower-btn");
      const realWrap = container.querySelector(".wishes-realistic-tower");
      const threeWrap = container.querySelector(".eiffel-3d-wrap");
      const counterEl = container.querySelector(".eiffel-wish-counter");
      const promiseEl = container.querySelector(".eiffel-wish-promise");

      promiseEl.textContent =
        wCfg.promiseLine ||
        "One day, I'll take you to the real one, and I'll hold your hand at the top. Promise. 🗼";

      let wishCount = 0;
      try {
        const saved = Number(localStorage.getItem(storageKey) || "0");
        if (Number.isFinite(saved) && saved > 0) wishCount = Math.floor(saved);
      } catch {
        wishCount = 0;
      }

      const starPositions = [
        [15, 20], [84, 22], [22, 44], [78, 42], [13, 64], [87, 62],
        [30, 16], [70, 17], [26, 56], [74, 54], [19, 32], [81, 33]
      ];

      const addSettledStar = (index) => {
        if (!skyLayer) return;
        const pos = starPositions[index % starPositions.length];
        const star = document.createElement("span");
        star.className = "eiffel-settled-star";
        const jitterX = ((index * 7) % 7) - 3;
        const jitterY = ((index * 5) % 7) - 3;
        star.style.left = `${Math.max(8, Math.min(92, pos[0] + jitterX))}%`;
        star.style.top = `${Math.max(10, Math.min(72, pos[1] + jitterY))}%`;
        star.style.animationDelay = `${((index % 5) * 0.4).toFixed(1)}s`;
        star.textContent = "✦";
        skyLayer.appendChild(star);
      };

      const syncUI = (justUnlocked = false) => {
        const prefix = wCfg.counterPrefix || "Wishes sent to the tower:";
        counterEl.textContent = `${prefix} ${wishCount}`;
        if (wishCount >= unlockAt) {
          promiseEl.classList.remove("is-hidden");
          if (justUnlocked) {
            app.utils.fireConfetti?.({
              particleCount: 60,
              spread: 75,
              colors: ["#ebd095", "#fff2c9", "#f4a7bb"]
            });
          }
        }
      };

      for (let i = 0; i < Math.min(18, wishCount); i++) {
        addSettledStar(i);
      }
      syncUI(false);

      const handleWishTap = () => {
        app.utils.vibrate?.(10);
        app.audio?.playSfx?.("chime");

        const prevCount = wishCount;
        wishCount += 1;
        try {
          localStorage.setItem(storageKey, String(wishCount));
        } catch {
          // Ignore storage restriction
        }

        towerBtn.classList.remove("is-sparkling");
        void towerBtn.offsetWidth;
        towerBtn.classList.add("is-sparkling");
        setTimeout(() => towerBtn.classList.remove("is-sparkling"), 1050);

        if (realWrap) {
          realWrap.classList.add("is-hourly-sparkle");
          setTimeout(() => realWrap.classList.remove("is-hourly-sparkle"), 1400);
        }

        if (!app.prefersReducedMotion && flyersLayer) {
          const orb = document.createElement("span");
          orb.className = "eiffel-wish-orb";
          const drift = (wishCount % 2 === 0 ? 1 : -1) * (18 + (wishCount % 3) * 16);
          orb.style.setProperty("--orb-dx", `${drift}px`);
          flyersLayer.appendChild(orb);
          setTimeout(() => orb.remove(), 1100);
        }

        if (skyLayer.children.length < 18) {
          addSettledStar(wishCount - 1);
        }

        syncUI(prevCount < unlockAt && wishCount >= unlockAt);
      };

      towerBtn.addEventListener("click", handleWishTap);

      // Hourly 10s sparkle (only on capable devices)
      if (realWrap && !app.isLowEndDevice && !app.prefersReducedMotion) {
        setInterval(() => {
          realWrap.classList.add("is-hourly-sparkle");
          setTimeout(() => realWrap.classList.remove("is-hourly-sparkle"), 3000);
        }, 10000);
      }

      // Lazy-load optional 3D GLB model with pinned Three.js CDN when section approaches view
      const modelPath = app.config.eiffelModel;
      if (
        app.isRealisticEiffel &&
        modelPath &&
        !app.isLowEndDevice &&
        !app.prefersReducedMotion &&
        supportsWebGL() &&
        window.location.protocol !== "file:" &&
        "IntersectionObserver" in window
      ) {
        let modelAttempted = false;
        let cleanup3D = null;

        const init3DTower = async () => {
          try {
            const headRes = await fetch(modelPath, { method: "HEAD" });
            if (!headRes.ok) {
              console.warn(`[BirthdayApp] Optional 3D Eiffel model missing at "${modelPath}". Using realistic PNG tower.`);
              return;
            }
            const cdnBase = app.config.eiffel?.threeCdnBase || "https://cdn.jsdelivr.net/npm/three@0.169.0";
            const THREE = await import(`${cdnBase}/build/three.module.min.js`);
            const { GLTFLoader } = await import(`${cdnBase}/examples/jsm/loaders/GLTFLoader.js`);
            const { OrbitControls } = await import(`${cdnBase}/examples/jsm/controls/OrbitControls.js`);

            const width = threeWrap.clientWidth || 260;
            const height = 340;
            const scene = new THREE.Scene();
            const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
            camera.position.set(0, 1.4, 4.8);

            const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
            renderer.setSize(width, height);

            const ambient = new THREE.AmbientLight(0xf6dfba, 1.1);
            const goldLight = new THREE.PointLight(0xebd095, 2.8, 18);
            goldLight.position.set(2.2, 3.2, 2.6);
            const roseLight = new THREE.PointLight(0xf4a7bb, 1.6, 16);
            roseLight.position.set(-2.4, 1.8, -1.5);
            scene.add(ambient, goldLight, roseLight);

            const loader = new GLTFLoader();
            const gltf = await loader.loadAsync(modelPath);
            const modelRoot = gltf.scene;
            const box = new THREE.Box3().setFromObject(modelRoot);
            const size = box.getSize(new THREE.Vector3());
            const scale = 2.8 / Math.max(0.01, size.y);
            modelRoot.scale.setScalar(scale);
            const center = box.getCenter(new THREE.Vector3()).multiplyScalar(scale);
            modelRoot.position.set(-center.x, -center.y + 0.15, -center.z);
            scene.add(modelRoot);

            const controls = new OrbitControls(camera, renderer.domElement);
            controls.enableZoom = false;
            controls.enablePan = false;
            controls.autoRotate = true;
            controls.autoRotateSpeed = 1.1;

            threeWrap.innerHTML = "";
            threeWrap.appendChild(renderer.domElement);
            threeWrap.classList.remove("is-hidden");
            towerBtn.classList.add("is-hidden");

            renderer.domElement.addEventListener("click", handleWishTap);

            let isVisible = true;
            let rafId = 0;
            const renderLoop = () => {
              if (!isVisible) {
                rafId = 0;
                return;
              }
              controls.update();
              renderer.render(scene, camera);
              rafId = requestAnimationFrame(renderLoop);
            };
            rafId = requestAnimationFrame(renderLoop);

            const visObs = new IntersectionObserver(
              (entries) => {
                isVisible = Boolean(entries[0]?.isIntersecting);
                if (isVisible && !rafId) {
                  rafId = requestAnimationFrame(renderLoop);
                }
              },
              { threshold: 0.05 }
            );
            visObs.observe(container);

            cleanup3D = () => {
              isVisible = false;
              cancelAnimationFrame(rafId);
              visObs.disconnect();
              controls.dispose();
              scene.traverse((obj) => {
                obj.geometry?.dispose?.();
                if (Array.isArray(obj.material)) obj.material.forEach((m) => m?.dispose?.());
                else obj.material?.dispose?.();
              });
              renderer.dispose();
            };
            window.addEventListener("pagehide", cleanup3D, { once: true });
          } catch (err) {
            console.warn("[BirthdayApp] Optional 3D Eiffel tower skipped, using realistic PNG:", err?.message || err);
            threeWrap.classList.add("is-hidden");
            towerBtn.classList.remove("is-hidden");
          }
        };

        const lazyObs = new IntersectionObserver(
          (entries) => {
            if (!modelAttempted && entries[0]?.isIntersecting) {
              modelAttempted = true;
              lazyObs.disconnect();
              init3DTower();
            }
          },
          { rootMargin: "320px 0px" }
        );
        lazyObs.observe(container);
      }

      return true;
    }
  };
})();
