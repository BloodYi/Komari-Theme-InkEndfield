  /* ------------------------------------------------------------------------
   * 2. Theme Mode Manager (浅色 / 护眼深色 / 水墨)
   *    "endfield" stays the stored id of the ink mode so saved preferences keep working.
   * ------------------------------------------------------------------------ */
  const THEME_COLORS = { light: "#f5f5f7", eyecare: "#15181c", endfield: "#f6f2e9" };

  function applyMode(mode, persist = true) {
    if (!VALID_MODES.has(mode)) mode = "endfield";
    currentMode = mode;

    const root = document.documentElement;
    const appearance = mode === "eyecare" ? "dark" : "light";

    isApplyingAppearance = true;
    root.dataset.leBg = mode;
    root.dataset.efOp = currentOpId;
    root.dataset.efScene = currentScene;
    root.dataset.appearance = appearance;
    root.style.colorScheme = appearance;
    window.setTimeout(() => {
      isApplyingAppearance = false;
    }, 60);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = THEME_COLORS[mode];

    if (persist) {
      writeStorage(STORAGE_KEY, mode);
      writeStorage("appearance", JSON.stringify(appearance));
    }

    updateSwitcherButtons();
    updateRouteVisibility();
    if (liveStageEngine) liveStageEngine.syncLoopState();
  }

  function applyOperator(opId, persist = true) {
    const op = OP_BY_ID.get(opId) || ENDFIELD_OPERATORS[0];
    currentOpId = op.id;
    document.documentElement.dataset.efOp = op.id;
    if (persist) writeStorage(OP_STORAGE_KEY, op.id);
    syncOperatorUI(op);
  }

  function setPressed(buttons, isActive) {
    buttons.forEach((btn) => {
      const active = isActive(btn);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function applyScene(sceneId, persist = true) {
    if (!VALID_SCENES.has(sceneId)) sceneId = "valley";
    currentScene = sceneId;
    document.documentElement.dataset.efScene = sceneId;
    if (persist) writeStorage(SCENE_STORAGE_KEY, sceneId);
    setPressed(document.querySelectorAll(".le-ef-scene-btn"), (b) => b.dataset.scene === currentScene);
  }

  function setHeroCollapsed(collapsed) {
    heroCollapsed = Boolean(collapsed);
    writeStorage(HERO_COLLAPSE_KEY, heroCollapsed ? "1" : "0");
    const hero = document.querySelector(".le-ef-hero");
    const btn = document.querySelector(".le-ef-collapse-btn");
    if (hero) hero.classList.toggle("is-collapsed", heroCollapsed);
    if (btn) {
      btn.textContent = heroCollapsed ? "展开" : "收起";
      btn.setAttribute("aria-expanded", heroCollapsed ? "false" : "true");
    }
    updateRouteVisibility();
  }

  function updateSwitcherButtons() {
    setPressed(document.querySelectorAll(".le-bg-switcher .le-bg-btn"), (b) => b.dataset.mode === currentMode);
  }

  function mountBgSwitcher() {
    if (document.querySelector(".le-bg-switcher")) {
      updateSwitcherButtons();
      return;
    }

    const nav = document.createElement("div");
    nav.className = "le-bg-switcher";
    nav.setAttribute("role", "group");
    nav.setAttribute("aria-label", "主题切换");

    const modes = [
      {
        id: "light",
        label: "浅色",
        title: "清爽浅色",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
      },
      {
        id: "eyecare",
        label: "护眼",
        title: "低蓝光护眼深色",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
      },
      {
        id: "endfield",
        label: "水墨",
        title: "终末地 · 水墨",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4c-5 1-9 4.5-11.5 9M8.5 13c-3 .3-4 2.200-4.300 6.800 4.300-.1 7-1.300 7.200-4.400C11.500 14 10.200 12.900 8.500 13Z"/></svg>`,
      },
    ];

    modes.forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "le-bg-btn";
      btn.dataset.mode = m.id;
      btn.title = m.title;
      btn.innerHTML = `${m.icon}<span>${m.label}</span>`;
      btn.addEventListener("click", () => applyMode(m.id, true));
      nav.appendChild(btn);
    });

    document.body.appendChild(nav);
    updateSwitcherButtons();
  }

  /* ------------------------------------------------------------------------
   * 3. Ink shell: paper backdrop, topbar, operator scroll, closing hills
   * ------------------------------------------------------------------------ */
  function syncOperatorUI(op) {
    const heroEl = document.querySelector(".le-ef-hero");
    if (heroEl) {
      if (op.accent) heroEl.style.setProperty("--le-op-accent", op.accent);
      heroEl.style.setProperty("--le-name-len", String(op.name.length)); // phones hang the seal under the name
    }

    const nameEl = document.querySelector(".le-ef-op-name");
    const sealEl = document.querySelector(".le-ef-op-seal");
    const roleEl = document.querySelector(".le-ef-op-role");
    const quoteEl = document.querySelector(".le-ef-op-quote");
    if (nameEl) nameEl.textContent = op.name;
    if (sealEl) sealEl.textContent = op.seal;
    if (roleEl) roleEl.textContent = op.role.replace(/^\d★\s*/, "");
    if (quoteEl) quoteEl.textContent = op.quote.replace(/[“”]/g, "");

    if (liveStageEngine) liveStageEngine.setOperator(op);

    setPressed(document.querySelectorAll(".le-ef-op-chip"), (b) => b.dataset.op === op.id);
  }

  function isDashboardHomeRoute() {
    const p = window.location.pathname || "/";
    return p === "/" || p === "" || p === "/index.html";
  }

  function updateRouteVisibility() {
    const home = isDashboardHomeRoute();
    // Tells the stylesheet whether the landscape belongs to the hero or to the page backdrop.
    document.documentElement.dataset.leHero = !home ? "none" : heroCollapsed ? "slim" : "open";
    const wrap = document.querySelector(".le-ef-hero-wrap");
    if (wrap) wrap.classList.toggle("is-route-hidden", !home);
    if (liveStageEngine) liveStageEngine.syncLoopState();
    maybeAutoActivateInstancePingTab();
  }
