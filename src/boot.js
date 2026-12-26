  // Native views (instance page, mini cards, list) follow the same rule: each figure is judged on its own.
  function paintLevel(el, level) {
    const color = level === "none" ? "var(--text-tertiary)" : `var(--le-ping-${level}-text)`;
    if (el.style.color !== color) el.style.color = color;
  }

  function syncNativePingColors() {
    const paintPair = (msEl, lossEl) => {
      const ms = msEl ? parseNumericText(msEl.textContent) : null;
      const loss = lossEl ? parseNumericText(lossEl.textContent) : null;
      if (ms != null) paintLevel(msEl, latencyLevel(ms));
      if (loss != null) paintLevel(lossEl, lossLevel(loss));
    };
    document.querySelectorAll(".instance-ping-task").forEach((el) => {
      paintPair(el.querySelector(".instance-ping-task-primary"), el.querySelector(".instance-ping-task-loss"));
    });
    document.querySelectorAll(".mini-node-health").forEach((el) => {
      const vals = el.querySelectorAll(".mini-node-health-value");
      if (vals.length >= 2) paintPair(vals[0], vals[1]);
    });
    document.querySelectorAll(".node-list-latency").forEach((el) => {
      paintPair(el.querySelector(".node-list-latency-value") || el, null);
    });
    document.querySelectorAll(".node-list-row:not(.node-list-head) .col-life > :last-child").forEach(markDue);
  }

  function scanCards() {
    document.querySelectorAll(CARD_SELECTOR).forEach((card) => renderCard(card));
    mountPingLegend();
    mountBills();
    syncAllMetricBadges();
    syncNativePingColors();
  }

  function refreshVisibleCards() {
    document.querySelectorAll(CARD_SELECTOR).forEach((card) => {
      const uuid = extractCardUuid(card);
      if (uuid) requestPingForUuid(uuid, true);
    });
    fetchNodeMeta(true);
  }

  /* ------------------------------------------------------------------------
   * 5. Boot & Reactive DOM / Route Observers
   * ------------------------------------------------------------------------ */
  let scanTimer = null;
  function scheduleScan() {
    if (scanTimer) return;
    scanTimer = window.setTimeout(() => {
      scanTimer = null;
      mountBgSwitcher();
      mountInkShell();
      updateRouteVisibility();
      scanCards();
    }, 120);
  }
