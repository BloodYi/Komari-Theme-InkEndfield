  const PING_HELP = "颜色跟着均值走：绿 <150ms，黄 150–200ms，红 ≥200ms。线越高越慢，满格 300ms。断开、底下有墨线的是丢包。";

  function buildPingRow(item, uuid) {
    const down = item.isTimeout;
    const level = down ? "bad" : latencyLevel(item.avgMs);
    const lossText = formatLoss(item.loss);
    const facts = [item.name];
    facts.push(down ? "近 1 小时全部超时" : item.avgMs != null ? `均值 ${item.avgMs}ms` : "暂无数据");
    if (!down) {
      if (item.latestTimedOut) facts.push("最新一次超时");
      else if (item.latestMs != null) facts.push(`最新 ${item.latestMs}ms`);
      if (item.min != null && item.max != null) facts.push(`最低 ${item.min} 最高 ${item.max}ms`);
    }
    facts.push(`丢包 ${lossText}${item.totalSamples > 0 ? `（${item.lostSamples}/${item.totalSamples}）` : ""}`);

    const ms = down
      ? `<b>不通</b>`
      : item.avgMs != null
      ? `<b>${item.avgMs}</b><small>ms</small>`
      : `<b>—</b>`;

    return `
      <div class="le-ping-row">
        <div class="le-ping-row-top" title="${escapeHtml(facts.join("，"))}">
          <span class="le-ping-name">${escapeHtml(item.name)}</span>
          <span class="le-ping-ms" data-lv="${level}"><i></i>${ms}</span>
          <span class="le-ping-loss" data-lv="${lossLevel(item.loss)}"><i></i>${escapeHtml(lossText)}</span>
        </div>
        <div class="le-ping-chart" data-le-uuid="${escapeHtml(uuid || "")}" data-task-id="${escapeHtml(item.id)}" role="img" aria-label="${escapeHtml(
      facts.join("，")
    )}">${buildPingChartSvg(item.slots, level)}</div>
      </div>`;
  }

  function buildPanelMarkup(entry, uuid) {
    const items = (entry && entry.items) || [];
    if (items.length === 0) {
      const text = !entry ? "正在取延迟…" : entry.error ? "延迟没取到，稍后自动重试" : "未设延迟监测";
      return `<p class="le-tcpping-empty">${text}</p>`;
    }
    return `
      <div class="le-tcpping-head" title="${PING_HELP}">
        <span class="le-tcpping-title">延迟<small>近 1 小时</small></span>
        <span class="le-tcpping-col">均值</span>
        <span class="le-tcpping-col le-tcpping-col--loss">丢包</span>
      </div>
      <div class="le-tcpping-list">${items.map((item) => buildPingRow(item, uuid)).join("")}</div>`;
  }

  // The key to every card, once: next to the sort button. Without continents to pick it ends the region filter instead.
  function mountPingLegend() {
    const tabs = document.querySelector(".home-group-tabs");
    const bar = (tabs && tabs.closest(".home-controls-bar")) || document.querySelector(".home-region-bar");
    if (!bar || bar.querySelector(".le-ping-legend")) return;
    document.querySelectorAll(".le-ping-legend").forEach((old) => old.remove());
    const el = document.createElement("div");
    el.className = "le-ping-legend";
    el.title = PING_HELP;
    el.innerHTML = `
      <span data-lv="good"><i></i>&lt;150ms</span>
      <span data-lv="warn"><i></i>150–200</span>
      <span data-lv="bad"><i></i>≥200</span>
      <span data-lv="lost"><i></i>丢包</span>`;
    bar.appendChild(el);
  }

  let pingTooltipEl = null;
  let activeHoverChart = null;
  let touchTipTimer = null;

  function hidePingTooltip() {
    if (activeHoverChart) {
      activeHoverChart.classList.remove("is-hovering");
      activeHoverChart = null;
    }
    if (pingTooltipEl) pingTooltipEl.classList.remove("is-visible");
  }

  function ensurePingTooltip() {
    if (pingTooltipEl && document.body.contains(pingTooltipEl)) return pingTooltipEl;
    pingTooltipEl = document.createElement("div");
    pingTooltipEl.className = "le-ping-tooltip";
    pingTooltipEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(pingTooltipEl);
    return pingTooltipEl;
  }

  function showPingTooltip(e) {
    const chart = e.target && e.target.closest ? e.target.closest(".le-ping-chart") : null;
    const entry = chart ? pingCache.get(chart.dataset.leUuid) : null;
    const item = entry && entry.items.find((it) => String(it.id) === chart.dataset.taskId);
    const rect = chart ? chart.getBoundingClientRect() : null;
    if (!item || !item.slots.length || !rect.width) {
      hidePingTooltip();
      return;
    }

    const count = item.slots.length;
    const idx = Math.floor(Math.max(0, Math.min(0.9999, (e.clientX - rect.left) / rect.width)) * count);
    const slot = item.slots[idx];

    if (activeHoverChart && activeHoverChart !== chart) activeHoverChart.classList.remove("is-hovering");
    activeHoverChart = chart;
    chart.classList.add("is-hovering");
    chart.style.setProperty("--le-cursor-x", `${((idx + 0.5) / count) * 100}%`);

    const tip = ensurePingTooltip();
    const hm = formatClockHM(slot.tMs);
    tip.dataset.lv = slot.ok ? latencyLevel(slot.ms) : "lost";
    const value = slot.ok ? `${slot.ms}ms` : slot.noData ? "无数据" : "丢包";
    tip.innerHTML = `<i></i>${hm ? `<span>${hm}</span>` : ""}<b>${value}</b>`;
    tip.classList.add("is-visible");
    const tipRect = tip.getBoundingClientRect();
    const x = Math.max(8, Math.min(window.innerWidth - tipRect.width - 8, e.clientX - tipRect.width / 2));
    const y = Math.max(8, rect.top - tipRect.height - 6);
    tip.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }

  function bindPingChartHover() {
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      if (activeHoverChart || (e.target.closest && e.target.closest(".le-ping-chart"))) showPingTooltip(e);
    });
    // Phones have no hover: a tap shows the minute for a moment.
    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "touch" || !e.target.closest || !e.target.closest(".le-ping-chart")) return;
      showPingTooltip(e);
      window.clearTimeout(touchTipTimer);
      touchTipTimer = window.setTimeout(hidePingTooltip, 2200);
    });
    window.addEventListener("scroll", hidePingTooltip, { passive: true });
    // A lifted finger also "leaves" the page; its tip fades on its own timer instead.
    document.addEventListener("pointerleave", (e) => e.pointerType !== "touch" && hidePingTooltip());
  }

  // Facts the stylesheet cannot read by itself.
  function markCard(card) {
    // "商家城市 国内线路/国际线路": exactly one space, so the route can sit on its own quieter line.
    const title = card.querySelector(".server-card-title-link, .compact-node-title");
    if (title) card.dataset.leName = /^\S+ \S+$/.test(title.textContent.trim()) ? "split" : "plain";

    const quota = card.querySelector(".traffic-quota-usage, .compact-node-traffic-value");
    if (quota) card.dataset.leQuota = quota.textContent.includes("∞") ? "open" : "capped";

    // Only an expiry within a week deserves colour.
    const due = card.querySelector('.compact-node-info-tile[aria-label="费用到期"] .compact-node-info-row');
    card.querySelectorAll(".server-card-meta").forEach((el) => {
      if (/^\s*到期/.test(el.textContent)) markDue(el);
    });
    if (due) markDue(due);
  }

  function markDue(el) {
    const text = el.textContent.replace(/^\s*(到期|余)/, "");
    const days = /(\d+)\s*天/.exec(text);
    const soon = days ? Number(days[1]) <= 7 : /过期|今日|今天|小时|分钟/.test(text);
    el.dataset.leDue = soon ? "soon" : "later";
  }

  function renderCard(card) {
    const uuid = extractCardUuid(card);
    if (!uuid) return;

    card.dataset.leUuid = uuid;
    card.dataset.leTcpping = "ready";
    markCard(card);
    markCardBill(card, uuid);

    let panel = card.querySelector(":scope > .le-tcpping-panel");
    if (!panel) {
      panel = document.createElement("div");
      panel.className = "le-tcpping-panel";
      // Direct child sibling of .server-card-content -> React never touches it
      card.appendChild(panel);
    }

    const nextHtml = buildPanelMarkup(pingCache.get(uuid), uuid);
    if (panel.leHtml !== nextHtml) {
      panel.innerHTML = nextHtml;
      panel.leHtml = nextHtml;
    }

    requestPingForUuid(uuid, false);
  }

  const CARD_SELECTOR = "article.server-card, article.compact-node-card";

  function renderCardsForUuid(uuid) {
    const id = CSS.escape(uuid);
    document
      .querySelectorAll(`article.server-card[data-le-uuid="${id}"], article.compact-node-card[data-le-uuid="${id}"]`)
      .forEach((card) => renderCard(card));
    document.dispatchEvent(new CustomEvent("le:ping", { detail: uuid }));
  }

  // Shared with the map so both always tell the same story.
  window.__LE_PING__ = {
    request: (uuid) => requestPingForUuid(uuid, false),
    level: latencyLevel,
    summary(uuid) {
      const entry = pingCache.get(uuid);
      if (!entry || !entry.items.length) return null;
      const up = entry.items.filter((it) => it.avgMs != null);
      const avg = up.length ? Math.round(up.reduce((s, it) => s + it.avgMs, 0) / up.length) : null;
      const loss = entry.items.reduce((s, it) => s + it.loss, 0) / entry.items.length;
      return {
        avg,
        loss,
        lossText: formatLoss(loss),
        level: avg == null ? "bad" : latencyLevel(avg),
        lossLevel: lossLevel(loss),
        names: entry.items.map((it) => it.name),
      };
    },
  };
