  function svgNum(v) {
    return String(Math.round(v * 100) / 100);
  }

  // One wash gradient per level, shared by every chart on the page.
  function mountInkDefs() {
    if (document.getElementById("le-ink-defs")) return;
    const wrap = document.createElement("div");
    wrap.id = "le-ink-defs";
    wrap.setAttribute("aria-hidden", "true");
    const washes = PING_LEVELS.map(
      (lv) => `<linearGradient id="le-wash-${lv}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${CHART_BASE}">
        <stop offset="0" stop-color="var(--le-ping-${lv})" stop-opacity=".5"/>
        <stop offset="1" stop-color="var(--le-ping-${lv})" stop-opacity=".16"/>
      </linearGradient>`
    ).join("");
    // le-ink-tone re-inks the bundle's coloured canvases without touching the colours it caches.
    wrap.innerHTML = `<svg width="0" height="0"><defs>${washes}
      <filter id="le-ink-tone" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>
        <feComponentTransfer>
          <feFuncR type="table" tableValues=".14 .16 .22 .56 1"/>
          <feFuncG type="table" tableValues=".13 .15 .21 .54 .98"/>
          <feFuncB type="table" tableValues=".13 .15 .20 .50 .94"/>
        </feComponentTransfer>
      </filter></defs></svg>`;
    document.body.appendChild(wrap);
  }

  // One line, one colour: the level of its average, i.e. the figure printed beside it.
  function buildPingChartSvg(slots, level) {
    const N = Array.isArray(slots) ? slots.length : 0;
    const step = CHART_W / Math.max(N, 1);
    let ridge = "";
    let wash = "";
    let lost = "";
    let i = 0;
    while (i < N) {
      const from = i;
      const x0 = svgNum(from * step);
      if (slots[i].ok) {
        const pts = [`${x0} ${svgNum(latencyToY(slots[i].ms))}`];
        for (; i < N && slots[i].ok; i++) pts.push(`${svgNum((i + 0.5) * step)} ${svgNum(latencyToY(slots[i].ms))}`);
        // Each sample owns its whole minute, so a gap is exactly as wide as what was lost.
        pts.push(`${svgNum(i * step)} ${svgNum(latencyToY(slots[i - 1].ms))}`);
        ridge += `M${pts.join("L")}`;
        wash += `M${x0} ${CHART_BASE}L${pts.join("L")}V${CHART_BASE}Z`;
      } else {
        const noData = slots[i].noData;
        while (i < N && !slots[i].ok && slots[i].noData === noData) i++;
        if (!noData) lost += `M${x0} ${CHART_BASE}H${svgNum(i * step)}`;
      }
    }

    const path = (cls, d) => (d ? `<path class="${cls}" d="${d}" vector-effect="non-scaling-stroke"/>` : "");
    return `<svg class="le-ping-svg" data-lv="${level}" viewBox="0 0 ${CHART_W} ${CHART_H}" preserveAspectRatio="none" aria-hidden="true">${path(
      "le-ping-ground",
      `M0 ${CHART_BASE}H${CHART_W}`
    )}${wash ? `<path d="${wash}" fill="url(#le-wash-${level})"/>` : ""}${path("le-ping-ridge", ridge)}${path(
      "le-ping-lost",
      lost
    )}</svg>`;
  }
