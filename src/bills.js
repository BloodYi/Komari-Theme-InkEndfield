  /* ------------------------------------------------------------------------
   * 4.6 月付: every recurring cost as CNY per month
   *     Node prices come from Komari; the rate source and the month rule (30 天 = 1, 365 天 = 12)
   *     are the ones the theme's own 资产概览 uses, so the two never disagree.
   * ------------------------------------------------------------------------ */
  const AI_PLANS = [];
  const RATE_URL = "https://api.frankfurter.dev/v2/rates?base=USD"; // daily reference rates, no key, CORS open
  const RATE_KEY = "le:fx";
  const RATE_TTL_MS = 3600 * 1000;
  const RATE_RETRY_MS = 60 * 1000;
  const CURRENCY_SIGNS = {
    $: "USD", "¥": "CNY", "￥": "CNY", 元: "CNY", RMB: "CNY", "€": "EUR", "£": "GBP", HK$: "HKD",
    NT$: "TWD", S$: "SGD", A$: "AUD", C$: "CAD", CA$: "CAD", US$: "USD", "JP¥": "JPY", 円: "JPY",
  };

  let fx = null; // { rates: { USD: 1, CNY: … }, date: "2026-12-25", time }
  let fxAskedAt = 0;

  function currencyCode(raw) {
    const s = String(raw || "").trim().toUpperCase().replace(/\s+/g, "").replace("＄", "$");
    if (!s) return "CNY";
    const iso = /[A-Z]{3}/.exec(s); // also "$CAD"
    return CURRENCY_SIGNS[s] || (iso ? iso[0] : null);
  }

  function monthsOf(days) {
    if (!(days > 0)) return days === -1 ? Infinity : 12; // bought outright / no cycle set means yearly, as in the bundle
    if (days === 360 || days % 365 === 0) return Math.max(1, Math.round(days / 365)) * 12;
    return days / 30;
  }

  // null = cannot be converted yet, 0 = free
  function monthlyCny({ price, currency, cycle }) {
    if (!(price > 0)) return 0;
    const code = currencyCode(currency);
    const rates = fx && fx.rates;
    if (code !== "CNY" && !(rates && rates[code] > 0 && rates.CNY > 0)) return null;
    const cny = code === "CNY" ? price : (price / rates[code]) * rates.CNY;
    return cny / monthsOf(cycle);
  }

  const money = new Intl.NumberFormat("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const plain = new Intl.NumberFormat("zh-CN", { maximumFractionDigits: 2 });
  const cnyText = (v) => (v == null ? "—" : `¥ ${money.format(v)}`);

  function priceText({ price, currency, cycle }) {
    const months = monthsOf(cycle);
    const unit = months === 1 ? "月" : months === 12 ? "年" : months === Infinity ? "买断" : months % 12 === 0 ? `${months / 12}年` : `${cycle}天`;
    const sign = String(currency || "¥").trim();
    return `${sign}${/[A-Z]$/i.test(sign) ? " " : ""}${plain.format(price)}/${unit}`;
  }

  // The map's continent list shows, and sorts by, the same figures.
  window.__LE_COST__ = {
    of(uuid) {
      const bill = nodeMetaMap.get(uuid);
      if (!bill) return { cny: 0, text: "" };
      if (!(bill.price > 0)) return { cny: 0, text: "免费" };
      const cny = monthlyCny(bill);
      return { cny: cny || 0, text: cny == null ? "—" : cny === 0 ? "买断" : `¥${money.format(cny)}` };
    },
  };

  function loadRates() {
    const now = Date.now();
    if (!fx) {
      try {
        fx = JSON.parse(readStorage(RATE_KEY) || "null");
      } catch {}
    }
    if ((fx && now - fx.time < RATE_TTL_MS) || now - fxAskedAt < RATE_RETRY_MS) return;
    fxAskedAt = now;
    fetch(RATE_URL)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((list) => {
        const rates = { USD: 1 };
        let date = "";
        list.forEach((it) => {
          if (!(it.rate > 0)) return;
          rates[it.quote] = it.rate;
          if (it.quote === "CNY") date = it.date || "";
        });
        if (!rates.CNY) throw new Error("no CNY rate");
        fx = { rates, date, time: Date.now() };
        writeStorage(RATE_KEY, JSON.stringify(fx));
        scanCards();
        document.dispatchEvent(new Event("le:cost"));
      })
      .catch(() => {}); // the last known rates stay in use; the next scan tries again
  }

  function rateNote() {
    if (!fx) return { text: "正在取汇率…", title: "" };
    const r = fx.rates;
    const codes = Array.from(nodeMetaMap.values()).concat(AI_PLANS).filter((b) => b.price > 0).map((b) => currencyCode(b.currency));
    const lines = Array.from(new Set(codes))
      .filter((c) => c && c !== "CNY" && r[c])
      .map((c) => `1 ${c} = ${(r.CNY / r[c]).toFixed(r.CNY / r[c] < 0.1 ? 4 : 3)} 元`);
    return { text: `按 ${fx.date ? fx.date.slice(5) : "最近"} 汇率折算`, title: lines.join("\n") };
  }

  function buildBillsMarkup() {
    const servers = Array.from(nodeMetaMap.values());
    if (!servers.length) return "";
    const priced = servers
      .filter((s) => s.price > 0 && monthsOf(s.cycle) !== Infinity)
      .map((s) => ({ ...s, cny: monthlyCny(s) }))
      .sort((a, b) => (b.cny || 0) - (a.cny || 0));
    const free = servers.filter((s) => !(s.price > 0));
    const plans = AI_PLANS.map((p) => ({ ...p, cny: monthlyCny(p) }));
    const sum = (list) => (list.some((b) => b.cny == null) ? null : list.reduce((t, b) => t + b.cny, 0));
    // 商家城市 is enough, unless two nodes share it
    const place = (s) => s.name.split(" ")[0];
    const twin = (s) => servers.filter((o) => place(o) === place(s)).length > 1;
    const rate = rateNote();

    const cell = (label, value, note, extra = "") =>
      `<div class="le-bill${extra}"><span class="le-bill-label">${escapeHtml(label)}</span><strong class="le-bill-value">${value}</strong>${note}</div>`;
    const rows = priced
      .map(
        (s) =>
          `<li title="${escapeHtml(s.name)}"><span>${escapeHtml(twin(s) ? s.name : place(s))}</span><small>${escapeHtml(priceText(s))}</small><b>${cnyText(s.cny)}</b></li>`
      )
      .join("");

    return `
      ${cell("月付", cnyText(sum(priced.concat(plans))), `<span class="le-bill-note" title="${escapeHtml(rate.title)}">${rate.text}</span>`, " le-bill--sum")}
      ${cell(
        "服务器",
        cnyText(sum(priced)),
        `<button type="button" class="le-bill-more" aria-controls="le-bills-detail">${priced.length} 台付费，明细</button>`
      )}
      ${plans.map((p) => cell(p.name, cnyText(p.cny), `<span class="le-bill-note">${escapeHtml(priceText(p))}</span>`)).join("")}
      <div class="le-bills-detail" id="le-bills-detail">
        <ul>${rows}</ul>
        ${free.length ? `<p>免费 ${free.length} 台：${escapeHtml(free.map(place).join("、"))}</p>` : ""}
      </div>`;
  }

  function syncBillsToggle(el) {
    const more = el.querySelector(".le-bill-more");
    if (more) more.setAttribute("aria-expanded", String(el.classList.contains("is-open")));
  }

  // Sits right after the native overview; React never looks at foreign siblings.
  function mountBills() {
    const overview = document.querySelector(".home-overview");
    if (!overview) return;
    loadRates();
    const html = buildBillsMarkup();
    if (!html) return;
    let el = document.querySelector(".le-bills");
    if (!el) {
      el = document.createElement("section");
      el.className = "le-bills";
      el.setAttribute("aria-label", "月付");
      el.addEventListener("click", (e) => {
        if (!e.target.closest(".le-bill-more")) return;
        el.classList.toggle("is-open");
        syncBillsToggle(el);
      });
    }
    if (overview.nextElementSibling !== el) overview.after(el);
    if (el.leHtml !== html) {
      el.innerHTML = html;
      el.leHtml = html;
      syncBillsToggle(el);
    }
  }

  // On a card the CNY figure follows the original price; pointless when that already is CNY per month.
  function markCardBill(card, uuid) {
    const row = card.querySelector(".dstatus-tags-row:not(.dstatus-tags-measure)");
    const bill = nodeMetaMap.get(uuid);
    if (!row || !bill) return;
    const cny = monthlyCny(bill);
    const same = currencyCode(bill.currency) === "CNY" && monthsOf(bill.cycle) === 1;
    if (cny > 0 && !same) row.dataset.leMonth = `≈¥${money.format(cny)}/月`;
    else delete row.dataset.leMonth;
  }
