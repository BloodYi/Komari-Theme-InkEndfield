  /* ------------------------------------------------------------------------
   * 4. Latency & loss, read separately
   *    - Colour answers one question only: how slow.   绿 <150ms · 黄 150–200ms · 红 ≥200ms
   *    - The ridge rises with latency on one fixed linear scale (full height = 300ms), so cards compare directly.
   *    - Loss never tints the latency. A lost minute is left blank with an ink mark under it,
   *      and the loss figure has its own dot.          无 <1% · 黄 1–10% · 红 ≥10%
   * ------------------------------------------------------------------------ */
  const PING_MAX_SLOTS = 60;
  const PING_WARN_MS = 150;
  const PING_BAD_MS = 200;
  const PING_FULL_MS = 300;
  const LOSS_WARN = 1;
  const LOSS_BAD = 10;
  const LOSS_EPS = 1e-6;
  const CHART_W = 300;
  const CHART_H = 24;
  const CHART_BASE = 22;
  const CHART_FOOT = 2; // even a 1ms line stays visible above the ground
  const CHART_TOP = 1.5;
  const PING_LEVELS = ["good", "warn", "bad"];

  const pingCache = new Map(); // uuid -> { ts, items, error }
  const inFlight = new Set();
  const pendingQueue = [];
  let activeRequests = 0;

  function latencyLevel(ms) {
    if (ms == null || !(ms > 0)) return "none";
    if (ms < PING_WARN_MS) return "good";
    return ms < PING_BAD_MS ? "warn" : "bad";
  }

  function lossLevel(loss) {
    if (!Number.isFinite(loss) || loss < LOSS_WARN - LOSS_EPS) return "none";
    return loss < LOSS_BAD - LOSS_EPS ? "warn" : "bad";
  }

  function latencyToY(ms) {
    const share = Math.min(Math.max(ms, 0), PING_FULL_MS) / PING_FULL_MS;
    return CHART_BASE - CHART_FOOT - share * (CHART_BASE - CHART_FOOT - CHART_TOP);
  }
