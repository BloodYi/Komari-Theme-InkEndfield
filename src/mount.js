  function mountInkShell() {
    const rootEl = document.getElementById("root");
    if (!rootEl) return;

    let mountedNew = false;

    if (!document.querySelector(".le-ef-backdrop")) {
      mountedNew = true;
      const backdrop = document.createElement("div");
      backdrop.className = "le-ef-backdrop";
      backdrop.setAttribute("aria-hidden", "true");
      backdrop.innerHTML = `<div class="le-ef-bg-scene"></div>`;
      document.body.insertBefore(backdrop, rootEl);
    }

    if (!document.querySelector(".le-ef-topbar")) {
      mountedNew = true;
      const topbar = document.createElement("header");
      topbar.className = "le-ef-topbar";
      topbar.innerHTML = `
        <a class="le-ef-logo-link" href="/" title="返回首页">
          <img class="le-ef-logo-img" src="/assets/ink/logo.webp?v=4.0" alt="明日方舟：终末地" />
        </a>
      `;
      document.body.insertBefore(topbar, rootEl);
    }

    // Mounted right before #root so React never has to know about it.
    if (!document.querySelector(".le-ef-hero-wrap")) {
      mountedNew = true;
      const heroWrap = document.createElement("section");
      heroWrap.className = "le-ef-hero-wrap";
      heroWrap.setAttribute("aria-label", "终末地干员");

      const rosterHtml = ENDFIELD_OPERATORS.map(
        (op) => `
          <button type="button" class="le-ef-op-chip" data-op="${op.id}" title="${op.name}">
            <img class="le-ef-op-chip-avatar" src="${op.icon}" alt="" loading="lazy" />
            <span class="le-ef-op-chip-name">${op.name}</span>
          </button>`
      ).join("");
      const sceneHtml = ENDFIELD_SCENES.map(
        (s) => `<button type="button" class="le-ef-scene-btn" data-scene="${s.id}">${s.label}</button>`
      ).join("");

      heroWrap.innerHTML = `
        <div class="le-ef-hero${heroCollapsed ? " is-collapsed" : ""}">
          <div class="le-ef-hero-stage" title="点击看演武">
            <div class="le-ef-stage-geo">
              <div class="le-ef-stage-scene"></div>
              <div class="le-ef-stage-enso"></div>
            </div>
            <div class="le-ef-stage-viewport">
              <canvas class="le-ef-live-canvas"></canvas>
              <img class="le-ef-fallback-img" alt="" decoding="async" />
            </div>
            <canvas class="le-ef-fx-canvas"></canvas>
            <div class="le-ef-stage-controls">
              <button type="button" class="le-ef-stage-action-btn" title="播放干员登场动作">▶ 演武动作</button>
              <div class="le-ef-stage-mode-group" role="group" aria-label="立绘模式">
                <button type="button" class="le-ef-stage-mode-btn" data-stage-mode="live" title="官方 3D 动态">动态</button>
                <button type="button" class="le-ef-stage-mode-btn" data-stage-mode="art" title="2D 立绘">立绘</button>
              </div>
            </div>
          </div>

          <div class="le-ef-inscription">
            <h2 class="le-ef-op-name"></h2>
            <p class="le-ef-op-quote"></p>
            <p class="le-ef-op-role"></p>
            <span class="le-ef-op-seal" aria-hidden="true"></span>
          </div>

          <div class="le-ef-roster" role="group" aria-label="切换干员">${rosterHtml}</div>

          <div class="le-ef-hero-tools">
            <div class="le-ef-scene-group" role="group" aria-label="切换场景">${sceneHtml}</div>
            <button type="button" class="le-ef-collapse-btn" aria-expanded="${heroCollapsed ? "false" : "true"}">${
        heroCollapsed ? "展开" : "收起"
      }</button>
          </div>
        </div>
      `;

      heroWrap.querySelectorAll(".le-ef-op-chip").forEach((btn) => {
        btn.addEventListener("click", () => applyOperator(btn.dataset.op, true));
      });
      heroWrap.querySelectorAll(".le-ef-scene-btn").forEach((btn) => {
        btn.addEventListener("click", () => applyScene(btn.dataset.scene, true));
      });
      heroWrap
        .querySelector(".le-ef-collapse-btn")
        .addEventListener("click", () => setHeroCollapsed(!heroCollapsed));

      const heroEl = heroWrap.querySelector(".le-ef-hero");
      const stageEl = heroWrap.querySelector(".le-ef-hero-stage");
      document.body.insertBefore(heroWrap, rootEl);

      liveStageEngine = new EndfieldLiveStage(stageEl, heroEl);

      stageEl.querySelectorAll(".le-ef-stage-mode-btn").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          liveStageEngine.setStageMode(btn.dataset.stageMode, true);
        });
      });
      stageEl.querySelector(".le-ef-stage-action-btn").addEventListener("click", (e) => {
        e.stopPropagation();
        liveStageEngine.playEnterMotion();
      });
    }

    if (!document.querySelector(".le-ef-footer")) {
      mountedNew = true;
      const footer = document.createElement("footer");
      footer.className = "le-ef-footer";
      footer.setAttribute("aria-hidden", "true");
      document.body.appendChild(footer);
    }

    if (mountedNew) {
      // The topbar is bare over the painting and gets a paper ground once content slides under it.
      const markScrolled = () => document.documentElement.toggleAttribute("data-le-scrolled", window.scrollY > 8);
      window.addEventListener("scroll", markScrolled, { passive: true });
      markScrolled();
      applyScene(currentScene, false);
      applyOperator(currentOpId, false);
      updateRouteVisibility();
    }
  }
