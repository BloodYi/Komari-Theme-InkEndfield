(() => {
  "use strict";

  const STORAGE_KEY = "le:bg-mode";
  const OP_STORAGE_KEY = "le:ef-op-v3";
  const SCENE_STORAGE_KEY = "le:ef-scene";
  const HERO_COLLAPSE_KEY = "le:ef-hero-collapsed";
  const STAGE_MODE_KEY = "le:ef-stage-mode";

  const VALID_MODES = new Set(["light", "eyecare", "endfield"]);
  const VALID_SCENES = new Set(["valley", "wuling", "paper"]);
  const VALID_STAGE_MODES = new Set(["live", "art"]);
  const MAX_PING_TARGETS = Infinity;
  const PING_CACHE_TTL_MS = 55000;
  const PING_REFRESH_INTERVAL_MS = 60000;
  const FETCH_CONCURRENCY = 4;

  const ENDFIELD_OPERATORS = [
    {
      id: "rossi",
      num: "01",
      name: "洛茜",
      alias: "小红帽",
      en: "ROSSI",
      role: "6★ 近卫 · 物理 · 狼群小红帽",
      faction: "ENDFIELD INDUSTRIES // 狼群氏族",
      quote: "“对于精锐来说小菜一碟！塔卫二各节点链路状态就交给我吧！”",
      accent: "#e11d48",
      particles: ["#f43f5e", "#fb7185", "#38bdf8", "#fffa00"],
      splash: "/assets/endfield/rossi-splash.webp",
      icon: "/assets/endfield/rossi-icon.webp",
      idleVideo: "/assets/endfield/live/rossi-idle.mp4",
      enterVideo: "/assets/endfield/live/rossi-enter.mp4",
      liveCrop: { cx: 0.525, yTop: 0.08, yBot: 0.88 },
      artCrop: { cx: 0.51, yTop: 0.23, yBot: 0.83 },
    },
    {
      id: "zhuangfy",
      num: "02",
      name: "庄方宜",
      en: "ZHUANG FANGYI",
      role: "6★ 突击 · 电磁 · 武陵管代天师",
      faction: "HONGSHAN ACADEMY // 武陵科学发展区",
      quote: "“能咬牙坚持下来，就不算输。人还在，那就什么都在。”",
      accent: "#0891b2",
      particles: ["#22d3ee", "#06b6d4", "#a5f3fc", "#fde047"],
      splash: "/assets/endfield/zhuangfy-splash.webp",
      icon: "/assets/endfield/zhuangfy-icon.webp",
      idleVideo: "/assets/endfield/live/zhuangfy-idle.mp4",
      enterVideo: "/assets/endfield/live/zhuangfy-enter.mp4",
      liveCrop: { cx: 0.518, yTop: 0.04, yBot: 0.86 },
      artCrop: { cx: 0.47, yTop: 0.21, yBot: 0.80 },
    },
    {
      id: "jsspsi",
      num: "03",
      name: "祀",
      en: "SI",
      role: "6★ 辅助 · 寒冷 · 巨兽代理人",
      faction: "HONGSHAN ACADEMY // 丹青渡",
      quote: "“哼，惹了麻烦，才想起来找我？再帮你一把，回客栈记得清账。”",
      accent: "#059669",
      particles: ["#10b981", "#34d399", "#facc15", "#0f766e"],
      splash: "/assets/endfield/jsspsi-splash.webp",
      icon: "/assets/endfield/jsspsi-icon.webp",
      idleVideo: "/assets/endfield/live/jsspsi-idle.mp4",
      enterVideo: "/assets/endfield/live/jsspsi-enter.mp4",
      liveCrop: { cx: 0.538, yTop: 0.025, yBot: 0.85 },
      artCrop: { cx: 0.45, yTop: 0.19, yBot: 0.78 },
    },
    {
      id: "perlica",
      num: "04",
      name: "佩丽卡",
      en: "PERLICA",
      role: "5★ 术师 · 电磁 · 终末地监督",
      faction: "ENDFIELD INDUSTRIES",
      quote: "“我们曾这样不断抵抗……期待着你能再一次归来。”",
      accent: "#ca8a04",
      particles: ["#facc15", "#fde047", "#38bdf8", "#141517"],
      splash: "/assets/endfield/perlica-splash.webp",
      icon: "/assets/endfield/perlica-icon.webp",
      idleVideo: "/assets/endfield/live/perlica-idle.mp4",
      liveCrop: { cx: 0.435, yTop: 0.075, yBot: 0.87 },
      artCrop: { cx: 0.52, yTop: 0.13, yBot: 0.74 },
    },
    {
      id: "laevatain",
      num: "05",
      name: "莱万汀",
      en: "LAEVATAIN",
      role: "6★ 突击 · 灼热 · 炽焰核心",
      faction: "RHODES // ENDFIELD",
      quote: "“核心负载监控正常，高能链路全线响应。”",
      accent: "#ea580c",
      particles: ["#f97316", "#ef4444", "#facc15", "#fb923c"],
      splash: "/assets/endfield/laevatain-splash.webp",
      icon: "/assets/endfield/laevatain-icon.webp",
      idleVideo: "/assets/endfield/live/laevatain-idle.mp4",
      liveCrop: { cx: 0.535, yTop: 0.04, yBot: 0.86 },
      artCrop: { cx: 0.49, yTop: 0.14, yBot: 0.74 },
    },
    {
      id: "yvonne",
      num: "06",
      name: "伊冯",
      en: "YVONNE",
      role: "6★ 突击 · 寒冷 · 协议研发",
      faction: "ENDFIELD TECH LAB",
      quote: "“遥测数据流已接入，来看看各节点的实时性能曲线吧~”",
      accent: "#db2777",
      particles: ["#ec4899", "#38bdf8", "#f472b6", "#fffa00"],
      splash: "/assets/endfield/yvonne-splash.webp",
      icon: "/assets/endfield/yvonne-icon.webp",
      idleVideo: "/assets/endfield/live/yvonne-idle.mp4",
      liveCrop: { cx: 0.47, yTop: 0.035, yBot: 0.86 },
      artCrop: { cx: 0.51, yTop: 0.13, yBot: 0.74 },
    },
    {
      id: "chen",
      num: "07",
      name: "陈千语",
      en: "CHEN QIANYU",
      role: "5★ 近卫 · 物理 · 特别行动",
      faction: "ENDFIELD INDUSTRIES",
      quote: "“各节点延迟清零就位，随时可以展开下一阶段部署。”",
      accent: "#2563eb",
      particles: ["#3b82f6", "#60a5fa", "#fffa00", "#141517"],
      splash: "/assets/endfield/chen-splash.webp",
      icon: "/assets/endfield/chen-icon.webp",
      idleVideo: "/assets/endfield/live/chen-idle.mp4",
      liveCrop: { cx: 0.514, yTop: 0.045, yBot: 0.86 },
      artCrop: { cx: 0.50, yTop: 0.14, yBot: 0.76 },
    },
    {
      id: "gilberta",
      num: "08",
      name: "洁尔佩塔",
      en: "GILBERTA",
      role: "6★ 辅助 · 自然 · 信使协议",
      faction: "RHODES // ENDFIELD",
      quote: "“信标信号已校准，跨区链路传输畅通无阻。”",
      accent: "#16a34a",
      particles: ["#22c55e", "#4ade80", "#facc15", "#38bdf8"],
      splash: "/assets/endfield/gilberta-splash.webp",
      icon: "/assets/endfield/gilberta-icon.webp",
      idleVideo: "/assets/endfield/live/gilberta-idle.mp4",
      liveCrop: { cx: 0.495, yTop: 0.08, yBot: 0.88 },
      artCrop: { cx: 0.50, yTop: 0.15, yBot: 0.76 },
    },
    {
      id: "endmin",
      num: "00",
      name: "管理员",
      en: "ENDMINISTRATOR",
      role: "6★ 近卫 · 物理 · 协议总控",
      faction: "PROTOCOL COMMAND",
      quote: "“欢迎归来，管理员。全域协议网络状态已就绪。”",
      accent: "#141517",
      particles: ["#fffa00", "#141517", "#64748b", "#38bdf8"],
      splash: "/assets/endfield/endmin-splash.webp",
      icon: "/assets/endfield/endmin-icon.webp",
      idleVideo: "/assets/endfield/live/endmin-idle.mp4",
      liveCrop: { cx: 0.512, yTop: 0.01, yBot: 0.85 },
      artCrop: { cx: 0.50, yTop: 0.11, yBot: 0.72 },
    },
  ];

  const OP_BY_ID = new Map(ENDFIELD_OPERATORS.map((op) => [op.id, op]));

  const ENDFIELD_SCENES = [
    {
      id: "valley",
      label: "四号谷地",
      beacon: "VALLEY IV // 四号谷地 · 枢纽区协议终端",
      sectorShort: "四号谷地 · 枢纽协议遥测终端",
      stageTag: "四号谷地",
      watermark: "VALLEY IV",
      footerZone: "ENDFIELD INDUSTRIES // VALLEY IV · SECTOR 04-V",
    },
    {
      id: "wuling",
      label: "武陵城",
      beacon: "WULING CITY // 武陵城 · 宏山科学发展区",
      sectorShort: "武陵城 · 宏山协议遥测终端",
      stageTag: "武陵城",
      watermark: "武陵 · WULING",
      footerZone: "HONGSHAN ACADEMY // WULING CITY · 武陵城",
    },
    {
      id: "paper",
      label: "纯净纸底",
      beacon: "TALOS-II // 终末地协议监控终端",
      sectorShort: "塔卫二协议遥测终端",
      stageTag: "INTERACTIVE",
      watermark: "ENDFIELD",
      footerZone: "ENDFIELD INDUSTRIES // TALOS-II TELEMETRY NETWORK",
    },
  ];

  const SCENE_BY_ID = new Map(ENDFIELD_SCENES.map((s) => [s.id, s]));

  function readStorage(key, fallback) {
    try {
      const val = localStorage.getItem(key);
      return val != null ? val : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }

  let currentMode = VALID_MODES.has(readStorage(STORAGE_KEY, "endfield"))
    ? readStorage(STORAGE_KEY, "endfield")
    : "endfield";

  let currentOpId = OP_BY_ID.has(readStorage(OP_STORAGE_KEY, "rossi"))
    ? readStorage(OP_STORAGE_KEY, "rossi")
    : "rossi";

  let currentScene = VALID_SCENES.has(readStorage(SCENE_STORAGE_KEY, "valley"))
    ? readStorage(SCENE_STORAGE_KEY, "valley")
    : "valley";

  let currentStageMode = VALID_STAGE_MODES.has(readStorage(STAGE_MODE_KEY, "live"))
    ? readStorage(STAGE_MODE_KEY, "live")
    : "live";

  let heroCollapsed = readStorage(HERO_COLLAPSE_KEY, "0") === "1";
  let isApplyingAppearance = false;
  let liveStageEngine = null;

  /* ------------------------------------------------------------------------
   * 1. Dual-Engine WebGL Live3D Alpha Video + Live2D Mesh Deformation Stage
   * ------------------------------------------------------------------------ */
  class EndfieldLiveStage {
    constructor(stageEl, heroEl) {
      this.stageEl = stageEl;
      this.heroEl = heroEl;
      this.canvas = stageEl.querySelector(".le-ef-live-canvas");
      this.fxCanvas = stageEl.querySelector(".le-ef-fx-canvas");
      this.fallbackImg = stageEl.querySelector(".le-ef-fallback-img");
      this.fxCtx = this.fxCanvas ? this.fxCanvas.getContext("2d") : null;

      this.op = null;
      this.stageMode = currentStageMode; // "live" | "art"
      this.isPlayingEnter = false;
      this.isLoadingEnter = false;
      this.isLoadingVideo = false;
      this.videoReady = false;
      this.hasVideoFrame = false;
      this.videoFailed = false;
      this.currentVideoUrl = null;
      this.activeVideoKind = "idle"; // "idle" | "enter"
      this.videoTextureOpId = null;
      this.videoFrameW = 0;
      this.videoFrameH = 0;
      // Strictly exclusive single-layer display state (never draws 2D art & Live3D simultaneously)
      this.displayedLayer = "none"; // "none" | "art" | "video"
      this.layerOpacity = 0;
      this.inViewport = true;
      this.rafId = null;
      this.startTime = performance.now();
      this.lastFrameTime = this.startTime;
      this.loadToken = 0;
      this.artLoadToken = 0;

      // Smooth Live2D mouse tracking & click spring impulse
      this.mouseTargetX = 0;
      this.mouseTargetY = 0;
      this.mouseX = 0;
      this.mouseY = 0;
      this.clickPulse = 0;

      // Caches
      this.videoBlobCache = new Map(); // url -> objectUrl
      this.videoBlobPending = new Map(); // url -> Promise<objectUrl>
      this.artImgCache = new Map(); // url -> HTMLImageElement
      this.artTextureReady = false;
      this.artTextureOpId = null;
      this.artNatW = 1440;
      this.artNatH = 1440;

      // Hidden video element fed from Blob URL (bulletproof looping & MIME on all browsers)
      this.video = document.createElement("video");
      this.video.muted = true;
      this.video.playsInline = true;
      this.video.setAttribute("webkit-playsinline", "true");
      this.video.loop = true;
      this.video.preload = "auto";
      this.video.addEventListener("ended", () => this.onVideoEnded());

      // Particles
      this.particles = [];
      this.initParticles();

      // WebGL init
      this.gl = null;
      this.initWebGL();

      // Observers & listeners
      this.bindEvents();
      this.resize();
      this.syncLoopState();
    }

    initWebGL() {
      if (!this.canvas) return;
      const opts = {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        powerPreference: "high-performance",
      };
      const gl = this.canvas.getContext("webgl2", opts) || this.canvas.getContext("webgl", opts);
      if (!gl) {
        this.stageEl.classList.add("is-no-webgl");
        return;
      }
      this.gl = gl;

      // --- Program 1: Official Live3D Side-by-Side Alpha Video Compositor ---
      const videoVS = `
        precision mediump float;
        attribute vec2 aPos;
        varying vec2 vUv;
        void main() {
          gl_Position = vec4(aPos, 0.0, 1.0);
          vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
        }
      `;
      const videoFS = `
        precision mediump float;
        uniform sampler2D uTex;
        uniform vec4 uRect; // x=u0, y=v0, z=uSpan, w=vSpan in half-frame [0..1]
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          vec2 hUv = vec2(uRect.x + vUv.x * uRect.z, uRect.y + vUv.y * uRect.w);
          if (hUv.x < 0.002 || hUv.x > 0.998 || hUv.y < 0.002 || hUv.y > 0.998) {
            gl_FragColor = vec4(0.0);
            return;
          }
          vec2 colorUv = vec2(hUv.x * 0.5, hUv.y);
          vec2 maskUv  = vec2(0.5 + hUv.x * 0.5, hUv.y);
          vec3 rgb = texture2D(uTex, colorUv).rgb;
          vec3 mask = texture2D(uTex, maskUv).rgb;
          float a = dot(mask, vec3(0.299, 0.587, 0.114));
          a = smoothstep(0.035, 0.96, a);
          // Lift faint semi-transparent anti-aliased edges cleanly against bright white backdrop
          vec3 premul = min(rgb * (1.0 + (1.0 - a) * 0.12), vec3(a));
          float finalA = a * uOpacity;
          gl_FragColor = vec4(premul * uOpacity, finalA);
        }
      `;

      // --- Program 2: Live2D Subdivided Grid Vertex-Mesh Deformation for 2D HD Splash Art ---
      const artVS = `
        precision mediump float;
        attribute vec2 aGrid; // [0..1] x [0..1]
        uniform float uTime;
        uniform vec2 uMouse;
        uniform float uPulse;
        varying vec2 vUv;
        void main() {
          vec2 uv = aGrid;
          // Anchor feet/lower body smoothly, animate upper torso / head / flowing cloth
          float upper = smoothstep(1.0, 0.18, uv.y);
          float headW = smoothstep(0.62, 0.12, uv.y);
          float cdx = (uv.x - 0.5) * 2.8;
          float cdy = (uv.y - 0.44) * 3.2;
          float chestW = exp(-(cdx * cdx) - (cdy * cdy));
          float edgeW = smoothstep(0.09, 0.46, abs(uv.x - 0.5)) * smoothstep(0.96, 0.16, uv.y);

          float breathe = sin(uTime * 1.85);
          float sway = sin(uTime * 0.92);

          vec2 pos = vec2(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0);

          // Organic breathing lift + torso expansion
          pos.y += (breathe * 0.011 + uPulse * 0.022) * upper;
          pos.x += (uv.x - 0.5) * (breathe * 0.014 + uPulse * 0.024) * chestW;

          // Subtle Live2D head & shoulder sway
          pos.x += sway * 0.011 * upper;

          // Secondary hair / cape / ribbon / dragon scroll billowing wave
          float waveX = sin(uv.y * 7.2 - uTime * 2.35 + uv.x * 2.4) * 0.014 * edgeW;
          float waveY = cos(uv.y * 5.2 - uTime * 1.90) * 0.009 * edgeW;
          pos.x += waveX;
          pos.y += waveY;

          // Interactive Live2D 2.5D mouse-tracking gaze parallax
          pos.x += uMouse.x * (0.018 + 0.036 * headW);
          pos.y -= uMouse.y * (0.012 + 0.026 * headW);

          gl_Position = vec4(pos, 0.0, 1.0);
          vUv = uv;
        }
      `;
      const artFS = `
        precision mediump float;
        uniform sampler2D uTex;
        uniform vec4 uRect; // x=u0, y=v0, z=uSpan, w=vSpan
        uniform float uOpacity;
        uniform float uPulse;
        varying vec2 vUv;
        void main() {
          vec2 tUv = vec2(uRect.x + vUv.x * uRect.z, uRect.y + vUv.y * uRect.w);
          if (tUv.x < 0.001 || tUv.x > 0.999 || tUv.y < 0.001 || tUv.y > 0.999) {
            gl_FragColor = vec4(0.0);
            return;
          }
          vec4 c = texture2D(uTex, tUv);
          float a = c.a * uOpacity;
          // Subtle luminous gleam on click impulse
          vec3 rgb = c.rgb + vec3(uPulse * 0.12);
          gl_FragColor = vec4(rgb * a, a);
        }
      `;

      this.videoProg = this.createProgram(videoVS, videoFS);
      this.artProg = this.createProgram(artVS, artFS);
      if (!this.videoProg || !this.artProg) {
        this.gl = null;
        this.stageEl.classList.add("is-no-webgl");
        return;
      }

      // Quad buffer for video program
      this.quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );

      // Subdivided 28x28 mesh buffer for Live2D art program
      const cols = 28;
      const rows = 28;
      const verts = [];
      for (let r = 0; r < rows; r++) {
        const y0 = r / rows;
        const y1 = (r + 1) / rows;
        for (let c = 0; c < cols; c++) {
          const x0 = c / cols;
          const x1 = (c + 1) / cols;
          verts.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
        }
      }
      this.meshVertCount = verts.length / 2;
      this.meshBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.meshBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

      // Textures
      this.videoTex = this.createTexture();
      this.artTex = this.createTexture();

      // Uniform & attrib locations
      this.vLoc = {
        aPos: gl.getAttribLocation(this.videoProg, "aPos"),
        uTex: gl.getUniformLocation(this.videoProg, "uTex"),
        uRect: gl.getUniformLocation(this.videoProg, "uRect"),
        uOpacity: gl.getUniformLocation(this.videoProg, "uOpacity"),
      };
      this.aLoc = {
        aGrid: gl.getAttribLocation(this.artProg, "aGrid"),
        uTex: gl.getUniformLocation(this.artProg, "uTex"),
        uRect: gl.getUniformLocation(this.artProg, "uRect"),
        uTime: gl.getUniformLocation(this.artProg, "uTime"),
        uMouse: gl.getUniformLocation(this.artProg, "uMouse"),
        uPulse: gl.getUniformLocation(this.artProg, "uPulse"),
        uOpacity: gl.getUniformLocation(this.artProg, "uOpacity"),
      };

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    createShader(type, src) {
      const gl = this.gl;
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    createProgram(vsSrc, fsSrc) {
      const gl = this.gl;
      const vs = this.createShader(gl.VERTEX_SHADER, vsSrc);
      const fs = this.createShader(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.deleteProgram(p);
        return null;
      }
      return p;
    }

    createTexture() {
      const gl = this.gl;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    }

    initParticles() {
      this.particles = [];
      for (let i = 0; i < 24; i++) {
        this.particles.push(this.spawnParticle(true));
      }
    }

    spawnParticle(randomY = false, burstX = null, burstY = null) {
      const palette = (this.op && this.op.particles) || ["#fffa00", "#141517", "#38bdf8"];
      const isBurst = burstX != null;
      const angle = isBurst ? Math.random() * Math.PI * 2 : -Math.PI * (0.35 + Math.random() * 0.3);
      const speed = isBurst ? 1.4 + Math.random() * 2.6 : 0.22 + Math.random() * 0.45;
      return {
        x: isBurst ? burstX : Math.random(),
        y: isBurst ? burstY : randomY ? Math.random() : 1.05 + Math.random() * 0.12,
        vx: Math.cos(angle) * speed * (isBurst ? 0.008 : 0.0018),
        vy: isBurst ? Math.sin(angle) * speed * 0.012 : -speed * 0.0022,
        size: isBurst ? 2.6 + Math.random() * 3.8 : 2.0 + Math.random() * 3.2,
        alpha: isBurst ? 0.95 : 0.25 + Math.random() * 0.55,
        life: isBurst ? 0.65 + Math.random() * 0.45 : 1,
        isBurst,
        rot: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.04,
        color: palette[Math.floor(Math.random() * palette.length)],
      };
    }

    emitBurst(normX, normY) {
      for (let i = 0; i < 14; i++) {
        this.particles.push(this.spawnParticle(false, normX, normY));
      }
      if (this.particles.length > 68) {
        this.particles.splice(0, this.particles.length - 68);
      }
    }

    bindEvents() {
      this.onPointerMove = (e) => {
        if (!this.heroEl || currentMode !== "endfield" || heroCollapsed) return;
        const rect = this.heroEl.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        this.mouseTargetX = Math.max(-1, Math.min(1, nx));
        this.mouseTargetY = Math.max(-1, Math.min(1, ny));
      };
      this.onPointerLeave = () => {
        this.mouseTargetX = 0;
        this.mouseTargetY = 0;
      };
      this.heroEl.addEventListener("pointermove", this.onPointerMove, { passive: true });
      this.heroEl.addEventListener("pointerleave", this.onPointerLeave, { passive: true });

      this.stageEl.addEventListener("click", (e) => {
        if (e.target.closest(".le-ef-stage-controls")) return;
        const rect = this.stageEl.getBoundingClientRect();
        const nx = rect.width ? (e.clientX - rect.left) / rect.width : 0.5;
        const ny = rect.height ? (e.clientY - rect.top) / rect.height : 0.5;
        this.clickPulse = 1.0;
        this.emitBurst(nx, ny);
        if (this.stageMode === "live" && this.op && this.op.enterVideo && !this.isPlayingEnter) {
          this.playEnterMotion();
        }
      });

      this.resizeObs = new ResizeObserver(() => this.resize());
      this.resizeObs.observe(this.stageEl);

      this.intObs = new IntersectionObserver(
        (entries) => {
          this.inViewport = entries.some((en) => en.isIntersecting);
          this.syncLoopState();
        },
        { threshold: 0.02 }
      );
      this.intObs.observe(this.heroEl);

      document.addEventListener("visibilitychange", () => this.syncLoopState());
    }

    resize() {
      const rect = this.stageEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(2, Math.round(rect.width * dpr));
      const h = Math.max(2, Math.round(rect.height * dpr));
      if (this.canvas && (this.canvas.width !== w || this.canvas.height !== h)) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      if (this.fxCanvas && (this.fxCanvas.width !== w || this.fxCanvas.height !== h)) {
        this.fxCanvas.width = w;
        this.fxCanvas.height = h;
      }
      if (this.gl) {
        this.gl.viewport(0, 0, w, h);
      }
    }

    async fetchVideoBlobUrl(url) {
      if (this.videoBlobCache.has(url)) return this.videoBlobCache.get(url);
      if (this.videoBlobPending.has(url)) return this.videoBlobPending.get(url);

      const promise = fetch(url, { credentials: "same-origin" })
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.arrayBuffer();
        })
        .then((buf) => {
          const blob = new Blob([buf], { type: "video/mp4" });
          const objUrl = URL.createObjectURL(blob);
          this.videoBlobCache.set(url, objUrl);
          this.videoBlobPending.delete(url);
          return objUrl;
        })
        .catch((err) => {
          this.videoBlobPending.delete(url);
          throw err;
        });

      this.videoBlobPending.set(url, promise);
      return promise;
    }

    loadArtImage(url) {
      if (this.artImgCache.has(url)) {
        return Promise.resolve(this.artImgCache.get(url));
      }
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          this.artImgCache.set(url, img);
          resolve(img);
        };
        img.onerror = reject;
        img.src = url;
      });
    }

    clearCanvas() {
      const gl = this.gl;
      if (!gl || !this.canvas) return;
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }

    uploadVideoFrame(opId) {
      const gl = this.gl;
      if (!gl || this.video.readyState < 2 || this.video.videoWidth <= 0 || this.video.videoHeight <= 0) {
        return false;
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.videoTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, this.video);
      this.videoFrameW = this.video.videoWidth;
      this.videoFrameH = this.video.videoHeight;
      this.videoTextureOpId = opId;
      this.hasVideoFrame = true;
      return true;
    }

    waitForVideoFrame(token) {
      return new Promise((resolve) => {
        if (token !== this.loadToken) {
          resolve(false);
          return;
        }
        if (this.video.readyState >= 2 && this.video.videoWidth > 0) {
          resolve(true);
          return;
        }
        let settled = false;
        const finish = (ok) => {
          if (settled) return;
          settled = true;
          this.video.removeEventListener("loadeddata", check);
          this.video.removeEventListener("canplay", check);
          this.video.removeEventListener("playing", check);
          this.video.removeEventListener("timeupdate", check);
          window.clearTimeout(timer);
          resolve(ok);
        };
        const check = () => {
          if (token !== this.loadToken) {
            finish(false);
            return;
          }
          if (this.video.readyState >= 2 && this.video.videoWidth > 0) {
            finish(true);
          }
        };
        const timer = window.setTimeout(() => {
          finish(token === this.loadToken && this.video.readyState >= 2 && this.video.videoWidth > 0);
        }, 4000);
        this.video.addEventListener("loadeddata", check);
        this.video.addEventListener("canplay", check);
        this.video.addEventListener("playing", check);
        this.video.addEventListener("timeupdate", check);
      });
    }

    ensureArtTexture(op) {
      if (!op || !this.gl) return;
      if (this.artTextureReady && this.artTextureOpId === op.id) return;
      const artToken = ++this.artLoadToken;
      const opId = op.id;
      this.loadArtImage(op.splash)
        .then((img) => {
          if (artToken !== this.artLoadToken || !this.gl || !this.op || this.op.id !== opId) {
            return;
          }
          this.artNatW = img.naturalWidth || 1440;
          this.artNatH = img.naturalHeight || 1440;
          const gl = this.gl;
          gl.bindTexture(gl.TEXTURE_2D, this.artTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          this.artTextureOpId = opId;
          this.artTextureReady = true;
        })
        .catch(() => {});
    }

    getDesiredLayer() {
      if (!this.op) return "none";
      const opId = this.op.id;
      const hasArt = this.artTextureReady && this.artTextureOpId === opId;
      const hasVid = this.videoReady && this.hasVideoFrame && this.videoTextureOpId === opId;
      if (this.stageMode === "art") {
        return hasArt ? "art" : "none";
      }
      if (hasVid) return "video";
      if (this.videoFailed || !this.op.idleVideo) {
        return hasArt ? "art" : "none";
      }
      // If switching 2D -> LIVE while idleVideo is still fetching, hold clean 2D art until ready
      // (then fade 2D completely out to 0 before fading Live3D in -> zero overlapping ghosting).
      if (this.displayedLayer === "art" && hasArt) {
        return "art";
      }
      return "none";
    }

    startActiveMediaForCurrentOp() {
      if (!this.op || !this.gl) return;
      if (this.stageMode === "live" && this.op.idleVideo && !this.videoFailed) {
        if (!this.videoReady && !this.isLoadingVideo) {
          const token = ++this.loadToken;
          this.startVideoUrl(this.op.idleVideo, true, token, { kind: "idle" });
        }
      } else {
        if (this.displayedLayer !== "video" && !this.video.paused) {
          this.video.pause();
        }
        this.ensureArtTexture(this.op);
      }
    }

    setOperator(op) {
      if (!op) return;
      const isSame = this.op && this.op.id === op.id;
      this.op = op;
      if (this.fallbackImg) {
        this.fallbackImg.src = op.splash;
        this.fallbackImg.alt = `${op.name} (${op.en})`;
      }
      if (isSame) {
        // Idempotent guard: never reset video playback or re-trigger load for the active operator
        this.syncControlsUI();
        this.syncLoopState();
        return;
      }

      this.loadToken++;
      this.artLoadToken++;
      this.isPlayingEnter = false;
      this.isLoadingEnter = false;
      this.isLoadingVideo = false;
      this.videoReady = false;
      this.hasVideoFrame = false;
      this.videoFailed = false;
      this.currentVideoUrl = null;
      this.activeVideoKind = "idle";
      this.videoTextureOpId = null;
      this.artTextureReady = false;
      this.artTextureOpId = null;
      this.displayedLayer = "none";
      this.layerOpacity = 0;
      this.clickPulse = 0.65;
      this.video.pause();
      this.clearCanvas();
      this.initParticles();
      this.emitBurst(0.55, 0.5);

      if (this.gl && currentMode === "endfield") {
        this.startActiveMediaForCurrentOp();
      }

      this.syncControlsUI();
      this.syncLoopState();
    }

    setStageMode(mode, persist = true) {
      if (!VALID_STAGE_MODES.has(mode)) mode = "live";
      const prevMode = this.stageMode;
      this.stageMode = mode;
      currentStageMode = mode;
      if (persist) writeStorage(STAGE_MODE_KEY, mode);

      if (mode === "art") {
        this.isPlayingEnter = false;
        this.isLoadingEnter = false;
        if (this.op) this.ensureArtTexture(this.op);
      } else if (this.op && this.op.idleVideo && this.gl) {
        this.videoFailed = false;
        if (
          this.videoReady &&
          this.hasVideoFrame &&
          this.videoTextureOpId === this.op.id &&
          this.currentVideoUrl === this.op.idleVideo
        ) {
          if (this.video.paused) this.video.play().catch(() => {});
        } else if (!this.isLoadingVideo || prevMode !== "live") {
          const token = ++this.loadToken;
          this.startVideoUrl(this.op.idleVideo, true, token, { kind: "idle" });
        }
      }

      this.syncControlsUI();
      this.syncLoopState();
    }

    playEnterMotion() {
      if (!this.op || !this.op.enterVideo || !this.gl) return;
      if (this.stageMode !== "live") {
        this.stageMode = "live";
        currentStageMode = "live";
        writeStorage(STAGE_MODE_KEY, "live");
      }
      if (this.isPlayingEnter) {
        // Clicking while playing returns smoothly to idle
        this.isPlayingEnter = false;
        this.isLoadingEnter = false;
        const token = ++this.loadToken;
        this.startVideoUrl(this.op.idleVideo, true, token, { kind: "idle", restart: true });
        this.syncControlsUI();
        return;
      }

      this.isLoadingEnter = true;
      this.syncControlsUI();
      const token = ++this.loadToken;
      this.startVideoUrl(this.op.enterVideo, false, token, {
        kind: "enter",
        restart: true,
        onStarted: () => {
          if (token !== this.loadToken) return;
          this.isLoadingEnter = false;
          this.isPlayingEnter = true;
          this.emitBurst(0.55, 0.48);
          this.syncControlsUI();
        },
      });
    }

    onVideoEnded() {
      if (this.isPlayingEnter && this.op && this.op.idleVideo) {
        this.isPlayingEnter = false;
        this.isLoadingEnter = false;
        const token = ++this.loadToken;
        this.startVideoUrl(this.op.idleVideo, true, token, { kind: "idle", restart: true });
        this.syncControlsUI();
      }
    }

    async startVideoUrl(url, loop, token, opts = {}) {
      const kind = opts.kind || "idle";
      const opId = this.op ? this.op.id : null;
      this.isLoadingVideo = true;
      this.syncControlsUI();
      try {
        const objUrl = await this.fetchVideoBlobUrl(url);
        if (token !== this.loadToken || !this.op || this.op.id !== opId) return;
        this.video.loop = loop;
        const needLoad = this.video.src !== objUrl;
        if (needLoad) {
          this.video.src = objUrl;
          this.video.load();
        } else if (opts.restart) {
          this.video.currentTime = 0;
        }
        await this.video.play();
        if (token !== this.loadToken || !this.op || this.op.id !== opId) return;

        const frameOk = await this.waitForVideoFrame(token);
        if (!frameOk || token !== this.loadToken || !this.op || this.op.id !== opId) return;

        this.uploadVideoFrame(opId);
        this.currentVideoUrl = url;
        this.activeVideoKind = kind;
        this.videoReady = true;
        this.videoFailed = false;
        this.isLoadingVideo = false;
        if (opts.onStarted) opts.onStarted();
        this.syncControlsUI();

        // Warm up 2D splash texture in background only AFTER Live3D is up & running
        if (kind === "idle" && this.op && this.op.id === opId && !this.artTextureReady) {
          const warmOp = this.op;
          window.setTimeout(() => {
            if (this.op && this.op.id === warmOp.id && !this.artTextureReady) {
              this.ensureArtTexture(warmOp);
            }
          }, 300);
        }
      } catch {
        if (token !== this.loadToken || !this.op || this.op.id !== opId) return;
        this.isLoadingVideo = false;
        this.isLoadingEnter = false;
        this.isPlayingEnter = false;
        if (kind === "idle") {
          this.videoFailed = true;
          this.videoReady = false;
          this.ensureArtTexture(this.op);
        } else if (this.op.idleVideo && this.currentVideoUrl !== this.op.idleVideo) {
          const retryToken = ++this.loadToken;
          this.startVideoUrl(this.op.idleVideo, true, retryToken, { kind: "idle" });
        }
        this.syncControlsUI();
      }
    }

    syncControlsUI() {
      const modeBtns = this.stageEl.querySelectorAll(".le-ef-stage-mode-btn");
      modeBtns.forEach((btn) => {
        const active = btn.dataset.stageMode === this.stageMode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      const actionBtn = this.stageEl.querySelector(".le-ef-stage-action-btn");
      if (actionBtn) {
        const hasEnter = Boolean(this.op && this.op.enterVideo);
        actionBtn.classList.toggle("is-hidden", !hasEnter);
        actionBtn.classList.toggle("is-playing", this.isPlayingEnter || this.isLoadingEnter);
        if (this.isLoadingEnter) {
          actionBtn.textContent = "加载演武…";
        } else if (this.isPlayingEnter) {
          actionBtn.textContent = "■ 返回待机";
        } else {
          actionBtn.textContent = "▶ 演武动作";
        }
      }

      const tagText = this.stageEl.querySelector(".le-ef-stage-live-text");
      if (tagText) {
        const sceneMeta = SCENE_BY_ID.get(currentScene);
        const zoneSuffix = sceneMeta ? sceneMeta.stageTag : "INTERACTIVE";
        if (this.stageMode === "art" || this.videoFailed) {
          tagText.textContent =
            currentScene === "paper" ? "LIVE2D // HD ART" : `LIVE2D // ${zoneSuffix}`;
        } else if (this.isPlayingEnter) {
          tagText.textContent = "LIVE 3D // SHOWCASE";
        } else if (!this.videoReady && this.isLoadingVideo) {
          tagText.textContent = "SYNC // LIVE 载入中…";
        } else {
          tagText.textContent = `LIVE // ${zoneSuffix}`;
        }
      }
    }

    shouldRun() {
      return (
        currentMode === "endfield" &&
        !heroCollapsed &&
        isDashboardHomeRoute() &&
        this.inViewport &&
        !document.hidden
      );
    }

    syncLoopState() {
      const active = this.shouldRun();
      if (active) {
        this.startActiveMediaForCurrentOp();
        if (this.displayedLayer === "video" && this.videoReady && this.video.paused) {
          this.video.play().catch(() => {});
        }
        if (!this.rafId) {
          this.lastFrameTime = performance.now();
          this.rafId = requestAnimationFrame((now) => this.tick(now));
        }
      } else {
        if (!this.video.paused) this.video.pause();
        if (this.rafId) {
          cancelAnimationFrame(this.rafId);
          this.rafId = null;
        }
      }
    }

    computeAspectRect(srcW, srcH, crop, parallaxX, parallaxY, zoomBoost) {
      const cw = this.canvas.width || 1;
      const ch = this.canvas.height || 1;
      const canvasAspect = cw / ch;
      const srcAspect = srcW / srcH;

      const baseSpanY = crop.yBot - crop.yTop;
      const spanY = baseSpanY / zoomBoost;
      const spanX = spanY * (canvasAspect / srcAspect);
      const midY = (crop.yTop + crop.yBot) * 0.5;

      const u0 = crop.cx - spanX * 0.5 - parallaxX;
      const v0 = midY - spanY * 0.5 - parallaxY;
      return [u0, v0, spanX, spanY];
    }

    tick(now) {
      this.rafId = null;
      if (!this.shouldRun()) return;

      const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
      this.lastFrameTime = now;
      const elapsed = (now - this.startTime) / 1000;

      // Damped spring mouse tracking
      const smooth = 1 - Math.exp(-dt * 8.5);
      this.mouseX += (this.mouseTargetX - this.mouseX) * smooth;
      this.mouseY += (this.mouseTargetY - this.mouseY) * smooth;
      this.clickPulse = Math.max(0, this.clickPulse - dt * 2.1);

      // Update background geometric parallax CSS vars
      this.stageEl.style.setProperty("--le-px-bg", `${(-this.mouseX * 9).toFixed(2)}px`);
      this.stageEl.style.setProperty("--le-py-bg", `${(-this.mouseY * 6).toFixed(2)}px`);

      // Exclusive single-layer fade-out -> swap -> fade-in (prevents 2D art + Live3D ghost overlap)
      const desiredLayer = this.getDesiredLayer();
      if (this.displayedLayer === desiredLayer) {
        if (desiredLayer !== "none") {
          this.layerOpacity = Math.min(1, this.layerOpacity + dt * 5.6);
        } else {
          this.layerOpacity = 0;
        }
      } else if (this.displayedLayer === "none") {
        this.displayedLayer = desiredLayer;
        this.layerOpacity = desiredLayer === "none" ? 0 : Math.min(1, dt * 5.6);
      } else {
        this.layerOpacity = Math.max(0, this.layerOpacity - dt * 8.5);
        if (this.layerOpacity <= 0.001) {
          const prevLayer = this.displayedLayer;
          this.layerOpacity = 0;
          this.displayedLayer = desiredLayer;
          if (prevLayer === "video" && desiredLayer !== "video" && !this.video.paused) {
            this.video.pause();
          }
        }
      }

      this.renderWebGL(elapsed);
      this.renderParticles(dt);

      this.rafId = requestAnimationFrame((t) => this.tick(t));
    }

    renderWebGL(elapsed) {
      const gl = this.gl;
      if (!gl || !this.op) return;

      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      if (this.layerOpacity <= 0.001 || this.displayedLayer === "none") return;

      const alpha = 1 - Math.pow(1 - this.layerOpacity, 2.2);
      const pulseZoom = 1 + this.clickPulse * 0.032;

      // Strictly exclusive render: ONLY 2D Live2D mesh OR Live3D alpha video, never both in one frame
      if (
        this.displayedLayer === "art" &&
        this.artTextureReady &&
        this.artTextureOpId === this.op.id
      ) {
        const rect = this.computeAspectRect(
          this.artNatW,
          this.artNatH,
          this.op.artCrop,
          this.mouseX * 0.014,
          this.mouseY * 0.01,
          pulseZoom
        );

        gl.useProgram(this.artProg);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.meshBuf);
        gl.enableVertexAttribArray(this.aLoc.aGrid);
        gl.vertexAttribPointer(this.aLoc.aGrid, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.artTex);
        gl.uniform1i(this.aLoc.uTex, 0);
        gl.uniform4f(this.aLoc.uRect, rect[0], rect[1], rect[2], rect[3]);
        gl.uniform1f(this.aLoc.uTime, elapsed);
        gl.uniform2f(this.aLoc.uMouse, this.mouseX, this.mouseY);
        gl.uniform1f(this.aLoc.uPulse, this.clickPulse);
        gl.uniform1f(this.aLoc.uOpacity, alpha);
        gl.drawArrays(gl.TRIANGLES, 0, this.meshVertCount);
      } else if (
        this.displayedLayer === "video" &&
        this.videoReady &&
        this.hasVideoFrame &&
        this.videoTextureOpId === this.op.id
      ) {
        if (this.video.readyState >= 2 && this.video.videoWidth > 0) {
          this.uploadVideoFrame(this.op.id);
        }
        const halfW = this.videoFrameW * 0.5;
        const vidH = this.videoFrameH;
        if (halfW <= 0 || vidH <= 0) return;

        const crop =
          this.activeVideoKind === "enter"
            ? { cx: this.op.liveCrop.cx, yTop: 0.0, yBot: 0.96 }
            : this.op.liveCrop;

        // Subtle organic camera drift + mouse parallax on top of real 3D character animation
        const driftX = Math.sin(elapsed * 0.8) * 0.005 + this.mouseX * 0.022;
        const driftY = Math.cos(elapsed * 1.1) * 0.004 + this.mouseY * 0.015;
        const rect = this.computeAspectRect(halfW, vidH, crop, driftX, driftY, pulseZoom);

        gl.useProgram(this.videoProg);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuf);
        gl.enableVertexAttribArray(this.vLoc.aPos);
        gl.vertexAttribPointer(this.vLoc.aPos, 2, gl.FLOAT, false, 0, 0);

        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, this.videoTex);
        gl.uniform1i(this.vLoc.uTex, 0);
        gl.uniform4f(this.vLoc.uRect, rect[0], rect[1], rect[2], rect[3]);
        gl.uniform1f(this.vLoc.uOpacity, alpha);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    }

    renderParticles(dt) {
      const ctx = this.fxCtx;
      if (!ctx || !this.fxCanvas) return;
      const w = this.fxCanvas.width;
      const h = this.fxCanvas.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      ctx.clearRect(0, 0, w, h);

      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * (dt * 60) + this.mouseX * 0.00045;
        p.y += p.vy * (dt * 60);
        p.rot += p.vRot * (dt * 60);

        if (p.isBurst) {
          p.vx *= 0.96;
          p.vy *= 0.96;
          p.life -= dt * 1.15;
          if (p.life <= 0) {
            this.particles.splice(i, 1);
            continue;
          }
        } else if (p.y < -0.08 || p.x < -0.08 || p.x > 1.08) {
          this.particles[i] = this.spawnParticle(false);
          continue;
        }

        const px = p.x * w;
        const py = p.y * h;
        const sz = p.size * dpr;
        const edgeFade = p.isBurst
          ? Math.max(0, p.life)
          : Math.min(1, p.y * 4, (1 - p.y) * 5);

        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * edgeFade));
        ctx.fillStyle = p.color;

        // Sharp Endfield diamond/shard particle geometry
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.72, 0);
        ctx.lineTo(0, sz);
        ctx.lineTo(-sz * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  /* ------------------------------------------------------------------------
   * 2. Background / Theme Mode Manager (Light / Eye-care Dark / Endfield)
   * ------------------------------------------------------------------------ */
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
    if (meta) {
      meta.content =
        mode === "endfield" ? "#141517" : mode === "eyecare" ? "#15181c" : "#f5f5f7";
    }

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
    syncEndfieldOperatorUI(op);
  }

  function applyScene(sceneId, persist = true) {
    if (!VALID_SCENES.has(sceneId)) sceneId = "valley";
    currentScene = sceneId;
    document.documentElement.dataset.efScene = sceneId;
    if (persist) writeStorage(SCENE_STORAGE_KEY, sceneId);
    document.querySelectorAll(".le-ef-scene-btn").forEach((btn) => {
      const active = btn.dataset.scene === currentScene;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const sceneMeta = SCENE_BY_ID.get(currentScene) || ENDFIELD_SCENES[0];
    const wmEl = document.querySelector(".le-ef-bg-watermark");
    if (wmEl) wmEl.textContent = sceneMeta.watermark;

    const beaconEl = document.querySelector(".le-ef-top-beacon-text");
    if (beaconEl) beaconEl.textContent = sceneMeta.beacon;

    const footerZoneEl = document.querySelector(".le-ef-footer-zone");
    if (footerZoneEl) footerZoneEl.textContent = sceneMeta.footerZone;

    const op = OP_BY_ID.get(currentOpId) || ENDFIELD_OPERATORS[0];
    const codeEl = document.querySelector(".le-ef-code-label");
    if (codeEl && op) {
      codeEl.textContent = `// OP-${op.num} · ${sceneMeta.sectorShort}`;
    }

    if (liveStageEngine) {
      liveStageEngine.syncControlsUI();
    }
  }

  function setHeroCollapsed(collapsed) {
    heroCollapsed = Boolean(collapsed);
    writeStorage(HERO_COLLAPSE_KEY, heroCollapsed ? "1" : "0");
    const hero = document.querySelector(".le-ef-hero");
    const btn = document.querySelector(".le-ef-collapse-btn");
    if (hero) hero.classList.toggle("is-collapsed", heroCollapsed);
    if (btn) btn.textContent = heroCollapsed ? "展开立绘" : "收起看板";
    if (liveStageEngine) liveStageEngine.syncLoopState();
  }

  function updateSwitcherButtons() {
    document.querySelectorAll(".le-bg-switcher .le-bg-btn").forEach((btn) => {
      const active = btn.dataset.mode === currentMode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function mountBgSwitcher() {
    if (document.querySelector(".le-bg-switcher")) {
      updateSwitcherButtons();
      return;
    }

    const nav = document.createElement("div");
    nav.className = "le-bg-switcher";
    nav.setAttribute("role", "group");
    nav.setAttribute("aria-label", "背景与主题切换");

    const modes = [
      {
        id: "light",
        label: "浅色",
        title: "切换为清爽浅色主题",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
      },
      {
        id: "eyecare",
        label: "护眼深色",
        title: "切换为低蓝光护眼深色背景",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
      },
      {
        id: "endfield",
        label: "终末地",
        title: "切换为明日方舟：终末地主题",
        icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 22 12 12 22 2 12 12 2"/><path d="M12 7v10M7 12h10"/></svg>`,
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
   * 3. Arknights: Endfield Bright Shell (Backdrop + Topbar + Operator Hero)
   * ------------------------------------------------------------------------ */
  function syncEndfieldOperatorUI(op) {
    // 1. Update ambient backdrop full-body standee
    const bgChar = document.querySelector(".le-ef-bg-char");
    if (bgChar) {
      bgChar.style.backgroundImage = `url("${op.splash}")`;
    }

    // 2. Update Hero accent color & editorial text
    const heroEl = document.querySelector(".le-ef-hero");
    if (heroEl && op.accent) {
      heroEl.style.setProperty("--le-op-accent", op.accent);
    }

    const codeEl = document.querySelector(".le-ef-code-label");
    const nameEl = document.querySelector(".le-ef-op-name");
    const enEl = document.querySelector(".le-ef-op-en");
    const roleEl = document.querySelector(".le-ef-meta-pill");
    const factionEl = document.querySelector(".le-ef-meta-faction");
    const quoteEl = document.querySelector(".le-ef-op-quote");
    const numEl = document.querySelector(".le-ef-stage-num");
    const badgeEl = document.querySelector(".le-ef-stage-badge");
    const footerOpEl = document.querySelector(".le-ef-footer-op");

    const sceneMeta = SCENE_BY_ID.get(currentScene) || ENDFIELD_SCENES[0];
    if (codeEl) codeEl.textContent = `// OP-${op.num} · ${sceneMeta.sectorShort}`;
    if (nameEl) nameEl.textContent = op.alias ? `${op.name} · ${op.alias}` : op.name;
    if (enEl) enEl.textContent = op.en;
    if (roleEl) roleEl.textContent = op.role;
    if (factionEl) factionEl.textContent = op.faction;
    if (quoteEl) quoteEl.textContent = op.quote;
    if (numEl) numEl.textContent = op.num;
    if (badgeEl) badgeEl.textContent = `OP-${op.num} // ${op.en}`;
    if (footerOpEl) footerOpEl.textContent = `ACTIVE OPERATOR: ${op.name} (${op.en})`;

    // 3. Drive Dual-Engine WebGL Live3D + Live2D Stage
    if (liveStageEngine) {
      liveStageEngine.setOperator(op);
    }

    // 4. Update active roster button state
    document.querySelectorAll(".le-ef-op-chip").forEach((btn) => {
      const active = btn.dataset.op === op.id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function updateClock() {
    const el = document.querySelector(".le-ef-top-clock");
    if (!el) return;
    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    el.textContent = `${now.getFullYear()}.${pad(now.getMonth() + 1)}.${pad(now.getDate())} ${pad(
      now.getHours()
    )}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  }

  function isDashboardHomeRoute() {
    const p = window.location.pathname || "/";
    return p === "/" || p === "" || p === "/index.html";
  }

  function updateRouteVisibility() {
    const wrap = document.querySelector(".le-ef-hero-wrap");
    if (!wrap) return;
    wrap.classList.toggle("is-route-hidden", !isDashboardHomeRoute());
    if (liveStageEngine) liveStageEngine.syncLoopState();
    maybeAutoActivateInstancePingTab();
  }

  // If navigated to /instance/<uuid> via "+N 更多 ›" or #le-ping, auto-open Ping tab
  const PING_TAB_INTENT_KEY = "le:open-ping-tab";
  function maybeAutoActivateInstancePingTab() {
    if (!window.location.pathname.includes("/instance/")) return;
    let wantsPing = window.location.hash === "#le-ping";
    try {
      const intent = sessionStorage.getItem(PING_TAB_INTENT_KEY);
      if (intent && window.location.pathname.includes(encodeURIComponent(intent))) {
        wantsPing = true;
      } else if (intent && window.location.pathname.includes(intent)) {
        wantsPing = true;
      }
    } catch {}
    if (!wantsPing) return;

    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if ((btn.textContent || "").trim() === "Ping") {
        try {
          sessionStorage.removeItem(PING_TAB_INTENT_KEY);
        } catch {}
        btn.click();
        if (window.location.hash === "#le-ping") {
          try {
            history.replaceState(null, "", window.location.pathname + window.location.search);
          } catch {}
        }
        return;
      }
    }
  }

  function mountEndfieldShell() {
    const rootEl = document.getElementById("root");
    if (!rootEl) return;

    let mountedNew = false;

    // 1. Bright layered backdrop (behind #root)
    if (!document.querySelector(".le-ef-backdrop")) {
      mountedNew = true;
      const backdrop = document.createElement("div");
      backdrop.className = "le-ef-backdrop";
      backdrop.setAttribute("aria-hidden", "true");
      backdrop.innerHTML = `
        <div class="le-ef-bg-scene"></div>
        <div class="le-ef-bg-veil"></div>
        <div class="le-ef-bg-topo"></div>
        <div class="le-ef-bg-watermark">ENDFIELD</div>
        <div class="le-ef-bg-char"></div>
      `;
      document.body.insertBefore(backdrop, rootEl);
    }

    // 2. Fixed Industrial Command Topbar
    if (!document.querySelector(".le-ef-topbar")) {
      mountedNew = true;
      const topbar = document.createElement("header");
      topbar.className = "le-ef-topbar";

      const sceneButtonsHtml = ENDFIELD_SCENES.map(
        (s) =>
          `<button type="button" class="le-ef-scene-btn" data-scene="${s.id}" title="切换终末地背景场景：${s.label}">${s.label}</button>`
      ).join("");

      topbar.innerHTML = `
        <div class="le-ef-top-left">
          <a class="le-ef-logo-link" href="/" title="返回监控首页">
            <img class="le-ef-logo-img" src="/assets/endfield/endfield-logo.webp" alt="Arknights: Endfield" />
          </a>
          <span class="le-ef-top-sep"></span>
          <span class="le-ef-top-beacon">
            <span class="le-ef-beacon-dot"></span>
            <span class="le-ef-top-beacon-text">TALOS-II // 终末地协议监控终端</span>
          </span>
        </div>
        <div class="le-ef-top-right">
          <span class="le-ef-top-clock">--.--.-- --:--:--</span>
          <div class="le-ef-scene-group" role="group" aria-label="终末地背景场景切换">
            <span class="le-ef-scene-label">SCENE</span>
            ${sceneButtonsHtml}
          </div>
        </div>
      `;

      topbar.querySelectorAll(".le-ef-scene-btn").forEach((btn) => {
        btn.addEventListener("click", () => applyScene(btn.dataset.scene, true));
      });

      document.body.insertBefore(topbar, rootEl);
    }

    // 3. Operator Showcase Hero (mounted cleanly right BEFORE #root — 100% React-safe!)
    if (!document.querySelector(".le-ef-hero-wrap")) {
      mountedNew = true;
      const heroWrap = document.createElement("section");
      heroWrap.className = "le-ef-hero-wrap";
      heroWrap.setAttribute("aria-label", "终末地干员动态看板");

      const rosterHtml = ENDFIELD_OPERATORS.map((op) => {
        const chipTitle = op.alias ? `${op.name}（${op.alias}）` : op.name;
        return `
          <button type="button" class="le-ef-op-chip" data-op="${op.id}" title="切换看板干员：${chipTitle} (${op.en})">
            <img class="le-ef-op-chip-avatar" src="${op.icon}" alt="${op.name}" loading="lazy" />
            <span class="le-ef-op-chip-name">${op.name}</span>
          </button>
        `;
      }).join("");

      heroWrap.innerHTML = `
        <div class="le-ef-hero-shell">
          <div class="le-ef-hero${heroCollapsed ? " is-collapsed" : ""}">
            <button type="button" class="le-ef-collapse-btn">${heroCollapsed ? "展开立绘" : "收起看板"}</button>
            <div class="le-ef-hero-left">
              <div class="le-ef-hero-eyebrow">
                <span class="le-ef-signal-tag">ENDFIELD PROTOCOL</span>
                <span class="le-ef-code-label">// OP-01 · 塔卫二协议遥测终端</span>
              </div>

              <div class="le-ef-hero-title-row">
                <h2 class="le-ef-op-name">洛茜 · 小红帽</h2>
                <span class="le-ef-op-en">ROSSI</span>
              </div>

              <div class="le-ef-op-meta">
                <span class="le-ef-meta-pill">6★ 近卫 · 物理 · 狼群小红帽</span>
                <span class="le-ef-meta-faction">ENDFIELD INDUSTRIES // 狼群氏族</span>
              </div>

              <p class="le-ef-op-quote">“对于精锐来说小菜一碟！塔卫二各节点链路状态就交给我吧！”</p>

              <div class="le-ef-roster" role="group" aria-label="切换终末地干员">
                <span class="le-ef-roster-label">OPERATOR //</span>
                ${rosterHtml}
              </div>
            </div>

            <div class="le-ef-hero-stage" title="移动鼠标交互视差 · 点击触发干员动态演武">
              <div class="le-ef-stage-geo">
                <div class="le-ef-stage-scene"></div>
                <div class="le-ef-stage-aura"></div>
                <span class="le-ef-stage-num">01</span>
              </div>
              <div class="le-ef-stage-crosshair">
                <span class="le-ef-stage-live-dot"></span>
                <span class="le-ef-stage-live-text">LIVE // INTERACTIVE</span>
              </div>
              <div class="le-ef-stage-viewport">
                <canvas class="le-ef-live-canvas"></canvas>
                <img class="le-ef-fallback-img" alt="" decoding="async" />
              </div>
              <canvas class="le-ef-fx-canvas"></canvas>
              <span class="le-ef-stage-badge">OP-01 // ROSSI</span>
              <div class="le-ef-stage-controls">
                <button type="button" class="le-ef-stage-action-btn" title="播放官方 3D 干员登场演武动作">▶ 演武动作</button>
                <div class="le-ef-stage-mode-group" role="group" aria-label="立绘动态模式切换">
                  <button type="button" class="le-ef-stage-mode-btn" data-stage-mode="live" title="官方实时透明 Live 3D 动画 + 交互视差">LIVE 动态</button>
                  <button type="button" class="le-ef-stage-mode-btn" data-stage-mode="art" title="超清 2D 精致立绘 + Live2D 网格呼吸飘动">2D 立绘</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      heroWrap.querySelectorAll(".le-ef-op-chip").forEach((btn) => {
        btn.addEventListener("click", () => applyOperator(btn.dataset.op, true));
      });

      const collapseBtn = heroWrap.querySelector(".le-ef-collapse-btn");
      if (collapseBtn) {
        collapseBtn.addEventListener("click", () => setHeroCollapsed(!heroCollapsed));
      }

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

      const actionBtn = stageEl.querySelector(".le-ef-stage-action-btn");
      if (actionBtn) {
        actionBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          liveStageEngine.playEnterMotion();
        });
      }
    }

    // 4. Minimal Industrial Footer (mounted cleanly AFTER #root)
    if (!document.querySelector(".le-ef-footer")) {
      mountedNew = true;
      const footer = document.createElement("footer");
      footer.className = "le-ef-footer";
      footer.innerHTML = `
        <div class="le-ef-footer-inner">
          <span class="le-ef-footer-brand">
            <span class="le-ef-footer-pip"></span>
            <span class="le-ef-footer-zone">ENDFIELD INDUSTRIES // TALOS-II TELEMETRY NETWORK</span>
          </span>
          <span class="le-ef-footer-op">ACTIVE OPERATOR: 洛茜 (ROSSI)</span>
        </div>
      `;
      document.body.appendChild(footer);
    }

    if (mountedNew) {
      applyScene(currentScene, false);
      applyOperator(currentOpId, false);
      updateClock();
      updateRouteVisibility();
    }
  }

  /* ------------------------------------------------------------------------
   * 4. Multi-Region TCPPing 1-Hour Average Latency & Packet-Loss Renderer
   *    - Headline latency = 1-hour average latency across valid samples
   *    - Horizontal line elevation = latency (higher line = higher latency)
   *    - Blank gaps = packet loss / timeout (100% loss = completely blank)
   *    - 3-tier thresholds:
   *        Green:  latency < 150ms AND loss < 1%
   *        Yellow: latency >= 150ms (< 200ms) OR loss >= 1% (< 10%)
   *        Red:    latency >= 200ms OR severe loss (>= 10%) OR timeout
   * ------------------------------------------------------------------------ */
  const PING_MAX_SLOTS = 60;
  const PING_THRESHOLD_GREEN = 150;
  const PING_THRESHOLD_YELLOW = 200;
  const PING_LOSS_WARN = 1;
  const PING_LOSS_SEVERE = 10;
  const PING_LOSS_EPS = 1e-6;
  const PING_TIER_RANK = { good: 0, warn: 1, bad: 2 };
  const PING_CHART_W = 300;
  const PING_CHART_H = 30;
  const PING_Y_BOTTOM = 27.5;
  const PING_Y_GREEN = 17.0;
  const PING_Y_YELLOW = 10.0;
  const PING_Y_HIGH = 4.5;
  const PING_Y_TOP = 2.2;

  const pingCache = new Map(); // uuid -> { ts, items, error }
  const inFlight = new Set();
  const pendingQueue = [];
  let activeRequests = 0;

  function worsePingTier(a, b) {
    return (PING_TIER_RANK[b] ?? 0) > (PING_TIER_RANK[a] ?? 0) ? b : a;
  }

  function classifyLatency(ms, isTimeout) {
    if (isTimeout || ms == null || ms < 0) return "bad";
    if (ms < PING_THRESHOLD_GREEN) return "good";
    if (ms < PING_THRESHOLD_YELLOW) return "warn";
    return "bad";
  }

  function latencyToY(ms) {
    if (ms == null || ms <= 0) return PING_Y_BOTTOM;
    if (ms < PING_THRESHOLD_GREEN) {
      return PING_Y_BOTTOM - (ms / PING_THRESHOLD_GREEN) * (PING_Y_BOTTOM - PING_Y_GREEN);
    }
    if (ms < PING_THRESHOLD_YELLOW) {
      return (
        PING_Y_GREEN -
        ((ms - PING_THRESHOLD_GREEN) / (PING_THRESHOLD_YELLOW - PING_THRESHOLD_GREEN)) *
          (PING_Y_GREEN - PING_Y_YELLOW)
      );
    }
    if (ms < 350) {
      return PING_Y_YELLOW - ((ms - PING_THRESHOLD_YELLOW) / 150) * (PING_Y_YELLOW - PING_Y_HIGH);
    }
    const extra = Math.min(1, (ms - 350) / 200);
    return PING_Y_HIGH - extra * (PING_Y_HIGH - PING_Y_TOP);
  }

  function classifyLoss(loss) {
    if (!Number.isFinite(loss) || loss < PING_LOSS_WARN - PING_LOSS_EPS) return "none";
    if (loss >= 99.95) return "full";
    if (loss >= PING_LOSS_SEVERE - PING_LOSS_EPS) return "high";
    return "low";
  }

  function classifyLossTier(loss) {
    if (!Number.isFinite(loss) || loss < PING_LOSS_WARN - PING_LOSS_EPS) return "good";
    if (loss >= PING_LOSS_SEVERE - PING_LOSS_EPS) return "bad";
    return "warn";
  }

  function formatLoss(loss) {
    if (!Number.isFinite(loss) || loss <= 0.05) return "0%";
    if (loss >= 99.95) return "100%";
    if (Math.abs(loss - Math.round(loss)) < 0.05) return `${Math.round(loss)}%`;
    return `${loss.toFixed(1)}%`;
  }

  function formatClockHM(tMs) {
    if (!Number.isFinite(tMs) || tMs < 1e11) return "";
    const d = new Date(tMs);
    if (Number.isNaN(d.getTime())) return "";
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
  }

  function buildHistorySlots(sorted, intervalSec) {
    const len = sorted.length;
    if (len === 0) return [];

    const intervalMs = Math.max(
      5000,
      (Number(intervalSec) > 0 ? Number(intervalSec) : 60) * 1000
    );

    let hasLargeGap = false;
    for (let i = 1; i < len; i++) {
      if (sorted[i].tMs - sorted[i - 1].tMs > intervalMs * 2.5) {
        hasLargeGap = true;
        break;
      }
    }

    // Preserve exact 1-to-1 samples (typical 60 samples/hour) so every drop creates a clean gap
    if (len <= 72 && !hasLargeGap) {
      return sorted.map((rec) => {
        const ok = typeof rec.value === "number" && rec.value > 0;
        return {
          ok,
          ms: ok ? Math.round(rec.value) : null,
          tMs: rec.tMs,
          lostCount: ok ? 0 : 1,
          sampleCount: 1,
          noData: false,
        };
      });
    }

    // High-frequency data or timestamp holes: map onto uniform chronological slots
    const minT = sorted[0].tMs;
    const maxT = sorted[len - 1].tMs;
    const span = Math.max(intervalMs, maxT - minT);
    const slotCount = Math.min(
      PING_MAX_SLOTS,
      Math.max(2, Math.round(span / intervalMs) + 1)
    );
    const slotSpan = span / slotCount;
    const buckets = Array.from({ length: slotCount }, (_, idx) => ({
      validSum: 0,
      validCount: 0,
      lostCount: 0,
      lastTMs: minT + (idx + 0.5) * slotSpan,
      hasRec: false,
    }));

    for (let i = 0; i < len; i++) {
      const rec = sorted[i];
      let idx = Math.floor(((rec.tMs - minT) / span) * slotCount);
      if (idx < 0) idx = 0;
      if (idx >= slotCount) idx = slotCount - 1;
      const b = buckets[idx];
      b.hasRec = true;
      b.lastTMs = rec.tMs;
      if (typeof rec.value === "number" && rec.value > 0) {
        b.validSum += rec.value;
        b.validCount++;
      } else {
        b.lostCount++;
      }
    }

    return buckets.map((b) => {
      const total = b.validCount + b.lostCount;
      if (!b.hasRec || total === 0) {
        return {
          ok: false,
          ms: null,
          tMs: b.lastTMs,
          lostCount: 0,
          sampleCount: 0,
          noData: true,
        };
      }
      // Never hide packet loss inside a bucket where >=50% timed out
      if (b.validCount === 0 || b.lostCount >= b.validCount) {
        return {
          ok: false,
          ms: null,
          tMs: b.lastTMs,
          lostCount: b.lostCount,
          sampleCount: total,
          noData: false,
        };
      }
      return {
        ok: true,
        ms: Math.round(b.validSum / b.validCount),
        tMs: b.lastTMs,
        lostCount: b.lostCount,
        sampleCount: total,
        noData: false,
      };
    });
  }

  function svgNum(v) {
    return String(Math.round(v * 100) / 100);
  }

  function buildPingChartSvg(slots, floorTier = "good") {
    const W = PING_CHART_W;
    const H = PING_CHART_H;
    const guideHtml =
      `<line class="le-ping-guide" x1="0" y1="${PING_Y_YELLOW}" x2="${W}" y2="${PING_Y_YELLOW}" vector-effect="non-scaling-stroke" />` +
      `<line class="le-ping-guide" x1="0" y1="${PING_Y_GREEN}" x2="${W}" y2="${PING_Y_GREEN}" vector-effect="non-scaling-stroke" />`;

    const N = Array.isArray(slots) ? slots.length : 0;
    if (N === 0) {
      return `<svg class="le-ping-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${guideHtml}</svg>`;
    }

    const lineState = {
      good: { cmds: [], lastX: null, lastY: null },
      warn: { cmds: [], lastX: null, lastY: null },
      bad: { cmds: [], lastX: null, lastY: null },
    };
    const areaState = {
      good: { cmds: [], open: null },
      warn: { cmds: [], open: null },
      bad: { cmds: [], open: null },
    };

    function flushArea(tier) {
      const st = areaState[tier];
      if (!st.open) return;
      const pts = st.open.pts;
      if (pts.length >= 2) {
        const firstX = pts[0][0];
        const lastX = pts[pts.length - 1][0];
        const parts = [`M${svgNum(firstX)} ${H}`];
        for (let i = 0; i < pts.length; i++) {
          parts.push(`L${svgNum(pts[i][0])} ${svgNum(pts[i][1])}`);
        }
        parts.push(`L${svgNum(lastX)} ${H} Z`);
        st.cmds.push(parts.join(" "));
      }
      st.open = null;
    }

    function pushSubSeg(tier, xa, ya, xb, yb) {
      const ls = lineState[tier];
      if (
        ls.lastX !== null &&
        Math.abs(ls.lastX - xa) < 0.03 &&
        Math.abs(ls.lastY - ya) < 0.03
      ) {
        ls.cmds.push(`L${svgNum(xb)} ${svgNum(yb)}`);
      } else {
        ls.cmds.push(`M${svgNum(xa)} ${svgNum(ya)} L${svgNum(xb)} ${svgNum(yb)}`);
      }
      ls.lastX = xb;
      ls.lastY = yb;

      const as = areaState[tier];
      if (
        as.open &&
        Math.abs(as.open.lastX - xa) < 0.03 &&
        Math.abs(as.open.lastY - ya) < 0.03
      ) {
        as.open.pts.push([xb, yb]);
        as.open.lastX = xb;
        as.open.lastY = yb;
      } else {
        flushArea(tier);
        as.open = { pts: [[xa, ya], [xb, yb]], lastX: xb, lastY: yb };
      }
    }

    function pushSegmentWithThresholds(x1, ms1, x2, ms2) {
      const stops = [{ x: x1, ms: ms1 }];
      if (ms1 < ms2) {
        if (ms1 < PING_THRESHOLD_GREEN && ms2 > PING_THRESHOLD_GREEN) {
          const t = (PING_THRESHOLD_GREEN - ms1) / (ms2 - ms1);
          stops.push({ x: x1 + (x2 - x1) * t, ms: PING_THRESHOLD_GREEN });
        }
        if (ms1 < PING_THRESHOLD_YELLOW && ms2 > PING_THRESHOLD_YELLOW) {
          const t = (PING_THRESHOLD_YELLOW - ms1) / (ms2 - ms1);
          stops.push({ x: x1 + (x2 - x1) * t, ms: PING_THRESHOLD_YELLOW });
        }
      } else if (ms1 > ms2) {
        if (ms1 > PING_THRESHOLD_YELLOW && ms2 < PING_THRESHOLD_YELLOW) {
          const t = (PING_THRESHOLD_YELLOW - ms1) / (ms2 - ms1);
          stops.push({ x: x1 + (x2 - x1) * t, ms: PING_THRESHOLD_YELLOW });
        }
        if (ms1 > PING_THRESHOLD_GREEN && ms2 < PING_THRESHOLD_GREEN) {
          const t = (PING_THRESHOLD_GREEN - ms1) / (ms2 - ms1);
          stops.push({ x: x1 + (x2 - x1) * t, ms: PING_THRESHOLD_GREEN });
        }
      }
      stops.push({ x: x2, ms: ms2 });

      for (let j = 0; j < stops.length - 1; j++) {
        const a = stops[j];
        const b = stops[j + 1];
        const midMs = (a.ms + b.ms) * 0.5;
        const rawTier =
          midMs < PING_THRESHOLD_GREEN
            ? "good"
            : midMs < PING_THRESHOLD_YELLOW
            ? "warn"
            : "bad";
        const tier = worsePingTier(rawTier, floorTier);
        pushSubSeg(tier, a.x, latencyToY(a.ms), b.x, latencyToY(b.ms));
      }
    }

    const step = W / N;
    let idx = 0;
    while (idx < N) {
      if (!slots[idx].ok) {
        idx++;
        continue;
      }
      const runStart = idx;
      while (idx < N && slots[idx].ok) {
        idx++;
      }
      const runEnd = idx - 1;

      // Flush open areas at gap boundaries so dropped intervals stay 100% blank
      flushArea("good");
      flushArea("warn");
      flushArea("bad");

      if (runStart === runEnd) {
        // Isolated single valid sample surrounded by packet loss -> crisp horizontal dash
        const cx = (runStart + 0.5) * step;
        const half = Math.max(1.2, Math.min(4.2, step * 0.28));
        const xL = Math.max(1.2, cx - half);
        const xR = Math.min(W - 1.2, cx + half);
        const ms = slots[runStart].ms;
        pushSegmentWithThresholds(xL, ms, xR, ms);
      } else {
        const pts = [];
        if (runStart === 0 && 0.5 * step > 1.5) {
          pts.push({ x: 1.2, ms: slots[0].ms });
        }
        for (let k = runStart; k <= runEnd; k++) {
          pts.push({ x: (k + 0.5) * step, ms: slots[k].ms });
        }
        if (runEnd === N - 1 && (N - 0.5) * step < W - 1.5) {
          pts.push({ x: W - 1.2, ms: slots[runEnd].ms });
        }
        for (let p = 0; p < pts.length - 1; p++) {
          pushSegmentWithThresholds(pts[p].x, pts[p].ms, pts[p + 1].x, pts[p + 1].ms);
        }
      }
    }

    flushArea("good");
    flushArea("warn");
    flushArea("bad");

    const tiers = ["good", "warn", "bad"];
    const areaPaths = tiers
      .map((t) =>
        areaState[t].cmds.length > 0
          ? `<path class="le-ping-area le-ping-area--${t}" d="${areaState[t].cmds.join(" ")}" />`
          : ""
      )
      .join("");
    const linePaths = tiers
      .map((t) =>
        lineState[t].cmds.length > 0
          ? `<path class="le-ping-line le-ping-line--${t}" d="${lineState[t].cmds.join(" ")}" vector-effect="non-scaling-stroke" />`
          : ""
      )
      .join("");

    return `<svg class="le-ping-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${guideHtml}${areaPaths}${linePaths}</svg>`;
  }

  function parsePingResponse(json) {
    const data = json && json.data ? json.data : null;
    if (!data || !Array.isArray(data.tasks)) return [];

    const allTasks = data.tasks.slice();
    // Preserve all configured ping tasks in server weight/id order without filtering or caps
    const selectedTasks = allTasks;

    const records = Array.isArray(data.records) ? data.records : [];
    const recordsByTask = new Map();

    for (let i = 0; i < records.length; i++) {
      const rec = records[i];
      if (!rec || rec.task_id == null) continue;
      const parsedTime = Date.parse(rec.time || "");
      const tMs = Number.isFinite(parsedTime) ? parsedTime : i;
      let list = recordsByTask.get(rec.task_id);
      if (!list) {
        list = [];
        recordsByTask.set(rec.task_id, list);
      }
      list.push({ value: rec.value, tMs });
    }

    return selectedTasks.map((task) => {
      const sorted = (recordsByTask.get(task.id) || []).slice().sort((a, b) => a.tMs - b.tMs);
      const totalSamples = sorted.length;
      let lostSamples = 0;
      let validSum = 0;
      let validCount = 0;
      let latestValidRec = null;

      for (let i = 0; i < totalSamples; i++) {
        const rec = sorted[i];
        if (typeof rec.value === "number" && rec.value > 0) {
          validSum += rec.value;
          validCount++;
          latestValidRec = rec;
        } else {
          lostSamples++;
        }
      }

      const latestRec = totalSamples > 0 ? sorted[totalSamples - 1] : null;
      const latestVal = latestRec ? latestRec.value : null;
      const loss =
        typeof task.loss === "number"
          ? task.loss
          : totalSamples > 0
          ? (lostSamples / totalSamples) * 100
          : 0;

      // 1-hour average latency across all valid samples (fallback to API task.avg if records omitted)
      const avgMs =
        validCount > 0
          ? Math.round(validSum / validCount)
          : typeof task.avg === "number" && task.avg > 0
          ? Math.round(task.avg)
          : null;

      // Treat as timed out only when the entire 1-hour window has no valid latency samples
      const isTimeout = loss >= 99.95 || (totalSamples > 0 && avgMs == null);
      const displayMs = isTimeout ? null : avgMs;
      const latestMs =
        typeof latestVal === "number" && latestVal > 0 ? Math.round(latestVal) : null;
      const latestTimedOut =
        latestRec != null && (typeof latestVal !== "number" || latestVal <= 0);

      return {
        id: task.id,
        name: task.name || `节点 ${task.id}`,
        type: (task.type || "tcp").toUpperCase(),
        avgMs: displayMs,
        latestMs,
        latestValidMs: latestValidRec ? Math.round(latestValidRec.value) : null,
        latestTimedOut,
        isTimeout,
        avg: avgMs,
        min: typeof task.min === "number" && task.min > 0 ? Math.round(task.min) : null,
        max: typeof task.max === "number" && task.max > 0 ? Math.round(task.max) : null,
        loss,
        lostSamples,
        totalSamples,
        slots: buildHistorySlots(sorted, task.interval),
      };
    });
  }

  function pumpQueue() {
    while (activeRequests < FETCH_CONCURRENCY && pendingQueue.length > 0) {
      const uuid = pendingQueue.shift();
      if (!uuid || inFlight.has(uuid)) continue;

      const cached = pingCache.get(uuid);
      if (cached && Date.now() - cached.ts < PING_CACHE_TTL_MS) {
        renderCardsForUuid(uuid);
        continue;
      }

      inFlight.add(uuid);
      activeRequests++;

      fetch(`/api/records/ping?uuid=${encodeURIComponent(uuid)}&hours=1`, {
        credentials: "same-origin",
      })
        .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
        .then((json) => {
          const items = parsePingResponse(json);
          pingCache.set(uuid, { ts: Date.now(), items, error: false });
        })
        .catch(() => {
          const prev = pingCache.get(uuid);
          pingCache.set(uuid, {
            ts: Date.now(),
            items: prev ? prev.items : [],
            error: true,
          });
        })
        .finally(() => {
          inFlight.delete(uuid);
          activeRequests--;
          renderCardsForUuid(uuid);
          pumpQueue();
        });
    }
  }

  function requestPingForUuid(uuid, force = false) {
    if (!uuid) return;
    const cached = pingCache.get(uuid);
    if (!force && cached && Date.now() - cached.ts < PING_CACHE_TTL_MS) return;
    if (inFlight.has(uuid)) return;
    if (!pendingQueue.includes(uuid)) {
      pendingQueue.push(uuid);
    }
    pumpQueue();
  }

  function extractCardUuid(card) {
    const link =
      card && card.matches && card.matches('a[href*="/instance/"]')
        ? card
        : card && card.querySelector
        ? card.querySelector('a[href*="/instance/"]')
        : null;
    if (!link) return null;
    const href = link.getAttribute("href") || "";
    const match = href.match(/\/instance\/([^/?#]+)/);
    if (!match) return null;
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildPanelMarkup(entry, uuid) {
    const headerIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`;
    const headerTitleAttr = `title="1小时内平均延迟 · 横线越高延迟越高 · 留空为丢包 · 绿 <150ms且不丢包 / 黄 ≥150ms或丢包≥1% / 红 ≥200ms或严重丢包(≥10%)"`;

    if (!entry) {
      return `
        <div class="le-tcpping-head">
          <span class="le-tcpping-title" ${headerTitleAttr}>${headerIcon}<span>TCPPing 延迟 · 丢包</span></span>
          <span class="le-tcpping-meta">检测中…</span>
        </div>
        <div class="le-tcpping-empty">正在获取各地 TCPPing 延迟与丢包…</div>
      `;
    }

    const allItems = entry.items || [];
    if (allItems.length === 0) {
      return `
        <div class="le-tcpping-head">
          <span class="le-tcpping-title" ${headerTitleAttr}>${headerIcon}<span>TCPPing 延迟 · 丢包</span></span>
          <span class="le-tcpping-meta">${entry.error ? "加载失败" : "暂无任务"}</span>
        </div>
        <div class="le-tcpping-empty">${
          entry.error ? "延迟数据加载失败，稍后自动重试" : "未配置 TCPPing 监测任务"
        }</div>
      `;
    }

    const visibleItems = Number.isFinite(MAX_PING_TARGETS)
      ? allItems.slice(0, MAX_PING_TARGETS)
      : allItems;
    const extraCount = allItems.length - visibleItems.length;

    const itemsHtml = visibleItems
      .map((item) => {
        const displayMs = item.avgMs;
        const rawMsLevel =
          displayMs == null && !item.isTimeout
            ? "muted"
            : classifyLatency(displayMs, item.isTimeout);
        const lossLevel = classifyLoss(item.loss);
        const lossTier = item.isTimeout ? "bad" : classifyLossTier(item.loss);
        const lossText = formatLoss(item.loss);

        const rowLevel =
          rawMsLevel === "muted"
            ? item.loss >= PING_LOSS_WARN - PING_LOSS_EPS
              ? lossTier
              : "muted"
            : worsePingTier(rawMsLevel, lossTier);
        const msLevel = rawMsLevel === "muted" ? "muted" : rowLevel;

        const valueInnerHtml = item.isTimeout
          ? `超时`
          : displayMs != null
          ? `${displayMs}<span class="le-ping-unit">ms</span>`
          : `--`;

        const tooltipParts = [`${item.name} (${item.type})`];
        if (item.isTimeout) {
          tooltipParts.push("1小时均值: 超时");
        } else {
          if (displayMs != null) tooltipParts.push(`1小时均值: ${displayMs}ms`);
          if (item.latestTimedOut) {
            tooltipParts.push("最新: 超时");
          } else if (item.latestMs != null) {
            tooltipParts.push(`最新: ${item.latestMs}ms`);
          }
        }
        if (item.min != null && item.max != null) {
          tooltipParts.push(`范围: ${item.min}~${item.max}ms`);
        }
        const sampleNote =
          item.totalSamples > 0 ? ` (${item.lostSamples}/${item.totalSamples})` : "";
        tooltipParts.push(`丢包率: ${item.loss.toFixed(1)}%${sampleNote}`);

        const chartSvg = buildPingChartSvg(item.slots, lossTier);
        const isAllLost =
          item.loss >= 99.95 ||
          (Array.isArray(item.slots) &&
            item.slots.length > 0 &&
            item.slots.every((s) => !s.ok));

        return `
          <div class="le-ping-row" data-level="${rowLevel}">
            <div class="le-ping-row-top" title="${escapeHtml(tooltipParts.join(" · "))}">
              <div class="le-ping-left">
                <span class="le-ping-dot"></span>
                <span class="le-ping-name">${escapeHtml(item.name)}</span>
              </div>
              <div class="le-ping-metrics">
                <span class="le-ping-ms" data-ms-level="${msLevel}">${valueInnerHtml}</span>
                <span class="le-ping-loss" data-loss-level="${lossLevel}">
                  <span class="le-ping-loss-k">丢包</span>
                  <span class="le-ping-loss-v">${escapeHtml(lossText)}</span>
                </span>
              </div>
            </div>
            <div class="le-ping-chart${isAllLost ? " is-all-lost" : ""}" data-le-uuid="${escapeHtml(
          uuid || ""
        )}" data-task-id="${escapeHtml(item.id)}" role="img" aria-label="${escapeHtml(
          `${item.name} 1小时平均延迟 ${
            item.isTimeout ? "超时" : displayMs != null ? displayMs + "ms" : "--"
          }，丢包 ${lossText}`
        )}">
              ${chartSvg}
            </div>
          </div>
        `;
      })
      .join("");

    const moreLinkHtml =
      extraCount > 0 && uuid
        ? `<a class="le-tcpping-more" data-le-more-uuid="${escapeHtml(
            uuid
          )}" href="/instance/${encodeURIComponent(
            uuid
          )}#le-ping" title="进入详情查看全部 ${allItems.length} 条延迟线路">+${extraCount} 更多 ›</a>`
        : `<span class="le-tcpping-meta">1h 均值</span>`;

    return `
      <div class="le-tcpping-head">
        <span class="le-tcpping-title" ${headerTitleAttr}>${headerIcon}<span>TCPPing 延迟 · 丢包</span></span>
        ${moreLinkHtml}
      </div>
      <div class="le-tcpping-list" data-count="${visibleItems.length}">
        ${itemsHtml}
      </div>
    `;
  }

  // Lightweight delegated hover scrub for desktop inspection (zero extra DOM per chart)
  let pingTooltipEl = null;
  let activeHoverChart = null;

  function hidePingTooltip() {
    if (activeHoverChart) {
      activeHoverChart.classList.remove("is-hovering");
      activeHoverChart = null;
    }
    if (pingTooltipEl) {
      pingTooltipEl.classList.remove("is-visible");
    }
  }

  function ensurePingTooltip() {
    if (pingTooltipEl && document.body.contains(pingTooltipEl)) return pingTooltipEl;
    pingTooltipEl = document.createElement("div");
    pingTooltipEl.id = "le-ping-tooltip";
    pingTooltipEl.className = "le-ping-tooltip";
    pingTooltipEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(pingTooltipEl);
    return pingTooltipEl;
  }

  function bindPingChartHover() {
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const chart = e.target && e.target.closest ? e.target.closest(".le-ping-chart") : null;
      if (!chart) {
        if (activeHoverChart) hidePingTooltip();
        return;
      }

      const uuid = chart.dataset.leUuid;
      const taskId = chart.dataset.taskId;
      const entry = uuid ? pingCache.get(uuid) : null;
      if (!entry || !Array.isArray(entry.items)) {
        hidePingTooltip();
        return;
      }
      const item = entry.items.find((it) => String(it.id) === String(taskId));
      if (!item || !Array.isArray(item.slots) || item.slots.length === 0) {
        hidePingTooltip();
        return;
      }

      const rect = chart.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = Math.max(0, Math.min(0.9999, (e.clientX - rect.left) / rect.width));
      const idx = Math.floor(ratio * item.slots.length);
      const slot = item.slots[idx];
      if (!slot) {
        hidePingTooltip();
        return;
      }

      if (activeHoverChart && activeHoverChart !== chart) {
        activeHoverChart.classList.remove("is-hovering");
      }
      activeHoverChart = chart;
      chart.classList.add("is-hovering");
      chart.style.setProperty("--le-cursor-x", `${((idx + 0.5) / item.slots.length) * 100}%`);

      const tip = ensurePingTooltip();
      const hm = formatClockHM(slot.tMs);
      const timePart = hm ? `<span class="le-ping-tip-time">${hm} ·</span>` : "";
      if (slot.ok) {
        const lossTier = item.isTimeout ? "bad" : classifyLossTier(item.loss);
        const tier = worsePingTier(classifyLatency(slot.ms, false), lossTier);
        tip.dataset.tier = tier;
        tip.innerHTML = `<span class="le-ping-tip-dot"></span>${timePart}<span class="le-ping-tip-val">${slot.ms}ms</span>`;
      } else {
        tip.dataset.tier = "loss";
        const label = slot.noData ? "无数据" : "超时丢包";
        tip.innerHTML = `<span class="le-ping-tip-dot"></span>${timePart}<span class="le-ping-tip-val">${label}</span>`;
      }

      tip.classList.add("is-visible");
      const tipRect = tip.getBoundingClientRect();
      const rawX = e.clientX - tipRect.width * 0.5;
      const clampedX = Math.max(8, Math.min(window.innerWidth - tipRect.width - 8, rawX));
      const topY = Math.max(8, rect.top - tipRect.height - 6);
      tip.style.transform = `translate3d(${Math.round(clampedX)}px, ${Math.round(topY)}px, 0)`;
    });

    window.addEventListener("scroll", hidePingTooltip, { passive: true });
    document.addEventListener("pointerleave", hidePingTooltip);
  }

  function renderCard(card) {
    const uuid = extractCardUuid(card);
    if (!uuid) return;

    card.dataset.leUuid = uuid;
    card.dataset.leTcpping = "ready";

    let panel = card.querySelector(":scope > .le-tcpping-panel");
    if (!panel) {
      panel = document.createElement("div");
      panel.className = "le-tcpping-panel";
      panel.addEventListener("click", (e) => {
        const more = e.target.closest(".le-tcpping-more");
        if (!more) return;
        const targetUuid = more.dataset.leMoreUuid || uuid;
        try {
          sessionStorage.setItem(PING_TAB_INTENT_KEY, targetUuid);
        } catch {}
      });
      // Direct child sibling of .server-card-content -> 100% React-safe
      card.appendChild(panel);
    }

    const entry = pingCache.get(uuid);
    const nextHtml = buildPanelMarkup(entry, uuid);
    if (panel.dataset.lastHash !== nextHtml) {
      panel.innerHTML = nextHtml;
      panel.dataset.lastHash = nextHtml;
    }

    requestPingForUuid(uuid, false);
  }

  const CARD_SELECTOR = "article.server-card, article.compact-node-card";

  function renderCardsForUuid(uuid) {
    const cards = document.querySelectorAll(
      `article.server-card[data-le-uuid="${CSS.escape(uuid)}"], article.compact-node-card[data-le-uuid="${CSS.escape(uuid)}"]`
    );
    cards.forEach((card) => renderCard(card));
  }

  /* ------------------------------------------------------------------------
   * 4.5 Inline CPU / Memory / Disk (used/total) Size Badges
   *     Displayed right beside CPU, 内存, and 磁盘 across all 4 Komari views
   *     (server-card, compact-node-card, mini-node-card, node-list-row).
   * ------------------------------------------------------------------------ */
  const METRICS_POLL_INTERVAL_MS = 3000;
  const METRICS_DOM_SYNC_MS = 1500;
  const NODE_META_TTL_MS = 60000;

  const nodeMetaMap = new Map();
  const nodeStatusMap = new Map();
  const observedMetricRoots = new WeakSet();
  let lastMetaFetchTs = 0;
  let lastStatusFetchTs = 0;
  let metaInFlight = false;
  let statusInFlight = false;
  let isSyncingMetrics = false;
  let metricSyncQueued = false;
  let rpcReqId = 1;

  const metricLiveObserver = new MutationObserver((mutations) => {
    if (isSyncingMetrics) return;
    let relevant = false;
    for (let i = 0; i < mutations.length; i++) {
      const target = mutations[i].target;
      const el = target && target.nodeType === 1 ? target : target && target.parentElement;
      if (el && el.closest && el.closest(".le-metric-size")) continue;
      relevant = true;
      break;
    }
    if (!relevant || metricSyncQueued) return;
    metricSyncQueued = true;
    queueMicrotask(() => {
      metricSyncQueued = false;
      syncAllMetricBadges();
    });
  });

  function watchMetricRoot(el) {
    if (!el || observedMetricRoots.has(el)) return;
    observedMetricRoots.add(el);
    metricLiveObserver.observe(el, {
      characterData: true,
      attributes: true,
      attributeFilter: ["title"],
      subtree: true,
    });
  }

  const BYTE_UNITS_SHORT = ["B", "K", "M", "G", "T", "P"];
  const BYTE_UNITS_FULL = ["B", "KB", "MB", "GB", "TB", "PB"];

  function trimTrailingZeros(str) {
    return str.replace(/\.0+$/, "").replace(/(\.\d*?[1-9])0+$/, "$1");
  }

  function formatBytesShort(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0B";
    let n = bytes;
    let u = 0;
    while (n >= 1024 && u < BYTE_UNITS_SHORT.length - 1) {
      n /= 1024;
      u++;
    }
    if (u === 0) return `${Math.round(n)}B`;
    const num =
      n >= 100 ? String(Math.round(n)) : trimTrailingZeros(n.toFixed(n >= 10 ? 1 : 2));
    return `${num}${BYTE_UNITS_SHORT[u]}`;
  }

  function formatBytesFull(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    let n = bytes;
    let u = 0;
    while (n >= 1024 && u < BYTE_UNITS_FULL.length - 1) {
      n /= 1024;
      u++;
    }
    if (u === 0) return `${Math.round(n)} B`;
    const digits = n >= 100 ? 0 : n >= 10 ? 1 : 2;
    return `${n.toFixed(digits)} ${BYTE_UNITS_FULL[u]}`;
  }

  function formatCpuUsed(usedCores) {
    if (!Number.isFinite(usedCores) || usedCores < 0.005) return "0";
    const raw = usedCores >= 10 ? usedCores.toFixed(1) : usedCores.toFixed(2);
    return trimTrailingZeros(raw);
  }

  function formatCpuPair(cpuPct, cores) {
    if (!Number.isFinite(cores) || cores <= 0) return null;
    const pct = Number.isFinite(cpuPct) ? Math.max(0, cpuPct) : 0;
    const used = (pct / 100) * cores;
    const usedStr = formatCpuUsed(used);
    return {
      text: `(${usedStr}/${cores}核)`,
      title: `CPU ${usedStr} / ${cores} 核 (${pct.toFixed(1)}%)`,
    };
  }

  function compactSingleByteToken(token) {
    const m = String(token || "")
      .trim()
      .match(/^([\d.]+)\s*(PB|TB|GB|MB|KB|B|P|T|G|M|K)$/i);
    if (!m) return null;
    const numVal = Number(m[1]);
    if (!Number.isFinite(numVal)) return null;
    const unitChar = m[2].toUpperCase()[0];
    if (unitChar === "B") return `${Math.round(numVal)}B`;
    const numStr =
      numVal >= 100
        ? String(Math.round(numVal))
        : trimTrailingZeros(numVal.toFixed(numVal >= 10 ? 1 : 2));
    return `${numStr}${unitChar}`;
  }

  function compactDetailBytePair(detailStr, label) {
    if (!detailStr) return null;
    const parts = detailStr.split("/");
    if (parts.length !== 2) return null;
    const left = compactSingleByteToken(parts[0]);
    const right = compactSingleByteToken(parts[1]);
    if (!left || !right || right === "0B") return null;
    return {
      text: `(${left}/${right})`,
      title: `${label} ${parts[0].trim()} / ${parts[1].trim()}`,
    };
  }

  function formatBytesPair(used, total, label) {
    if (!Number.isFinite(total) || total <= 0) return null;
    const safeUsed = Number.isFinite(used) && used > 0 ? used : 0;
    return {
      text: `(${formatBytesShort(safeUsed)}/${formatBytesShort(total)})`,
      title: `${label} ${formatBytesFull(safeUsed)} / ${formatBytesFull(total)}`,
    };
  }

  function parseNumericText(str) {
    const m = String(str || "").match(/-?\d+(?:\.\d+)?/);
    if (!m) return null;
    const n = Number(m[0]);
    return Number.isFinite(n) ? n : null;
  }

  function parseCoresText(str) {
    const m = String(str || "").match(/(\d+)\s*核/);
    if (!m) return null;
    const n = Number(m[1]);
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function detectMetricKind(rawLabel) {
    const s = String(rawLabel || "").trim().toLowerCase();
    if (!s) return null;
    if (s.includes("cpu")) return "cpu";
    if (s.includes("内存") || s.includes("ram") || s.includes("mem")) return "ram";
    if (s.includes("磁盘") || s.includes("硬盘") || s.includes("disk")) return "disk";
    return null;
  }

  function resolveMetricInfo(kind, uuid, domCpuPct, domDetailStr) {
    const meta = uuid ? nodeMetaMap.get(uuid) : null;
    const st = uuid ? nodeStatusMap.get(uuid) : null;
    if (kind === "cpu") {
      const cores = parseCoresText(domDetailStr) || (meta ? meta.cpuCores : 0);
      const pct = domCpuPct != null ? domCpuPct : st ? st.cpu : 0;
      return formatCpuPair(pct, cores);
    }
    if (kind === "ram") {
      const fromDom = compactDetailBytePair(domDetailStr, "内存");
      if (fromDom) return fromDom;
      const total = (st && st.ramTotal > 0 ? st.ramTotal : meta ? meta.memTotal : 0) || 0;
      const used = st && st.online !== false ? st.ram : 0;
      return formatBytesPair(used, total, "内存");
    }
    if (kind === "disk") {
      const fromDom = compactDetailBytePair(domDetailStr, "磁盘");
      if (fromDom) return fromDom;
      const total = (st && st.diskTotal > 0 ? st.diskTotal : meta ? meta.diskTotal : 0) || 0;
      const used = st && st.online !== false ? st.disk : 0;
      return formatBytesPair(used, total, "磁盘");
    }
    return null;
  }

  function upsertMetricBadge(container, info, extraClass) {
    if (!container) return false;
    let badge = container.querySelector(":scope > .le-metric-size");
    if (!info || !info.text) {
      if (badge) badge.remove();
      return false;
    }
    if (!badge) {
      badge = document.createElement("span");
      badge.className = extraClass ? `le-metric-size ${extraClass}` : "le-metric-size";
      container.appendChild(badge);
    }
    if (badge.textContent !== info.text) {
      badge.textContent = info.text;
    }
    if (info.title && badge.title !== info.title) {
      badge.title = info.title;
    }
    return true;
  }

  function syncServerCardMetrics(card) {
    const grid = card.querySelector(".server-metric-grid");
    if (!grid) return;
    watchMetricRoot(grid);
    const uuid = card.dataset.leUuid || extractCardUuid(card);
    if (uuid) card.dataset.leUuid = uuid;
    const items = grid.querySelectorAll(":scope > .metric-item");
    let attached = 0;
    items.forEach((item) => {
      const head = item.firstElementChild;
      if (!head) return;
      const labelWrap = head.firstElementChild;
      const valWrap = head.lastElementChild;
      if (!labelWrap) return;

      let kind = item.dataset.leMetricKind;
      if (!kind) {
        const labelSpan = labelWrap.querySelector(":scope > span:nth-of-type(2)");
        kind = detectMetricKind(labelSpan ? labelSpan.textContent : labelWrap.textContent) || "other";
        item.dataset.leMetricKind = kind;
      }
      if (kind !== "cpu" && kind !== "ram" && kind !== "disk") return;

      const detailEl = item.querySelector(":scope > .metric-detail");
      const domDetail = detailEl ? (detailEl.textContent || "").trim() : "";
      const domPct = kind === "cpu" && valWrap ? parseNumericText(valWrap.textContent) : null;
      const info = resolveMetricInfo(kind, uuid, domPct, domDetail);
      if (upsertMetricBadge(labelWrap, info, "le-metric-size--server")) {
        attached++;
      }
    });
    if (attached > 0 && card.dataset.leMetrics !== "ready") {
      card.dataset.leMetrics = "ready";
    }
  }

  function syncCompactCardMetrics(card) {
    const vitals = card.querySelector(".compact-node-vitals");
    if (!vitals) return;
    watchMetricRoot(vitals);
    const uuid = card.dataset.leUuid || extractCardUuid(card);
    if (uuid) card.dataset.leUuid = uuid;
    const gauges = vitals.querySelectorAll(":scope > .compact-node-gauge");
    let attached = 0;
    gauges.forEach((gauge) => {
      const head = gauge.querySelector(":scope > .compact-node-gauge-head");
      if (!head) return;
      const labelWrap = head.querySelector(":scope > .compact-node-gauge-label");
      const valEl = head.querySelector(":scope > strong");
      if (!labelWrap) return;

      let kind = gauge.dataset.leMetricKind;
      if (!kind) {
        const labelSpan = labelWrap.querySelector(":scope > span:first-of-type");
        kind = detectMetricKind(labelSpan ? labelSpan.textContent : labelWrap.textContent) || "other";
        gauge.dataset.leMetricKind = kind;
      }
      if (kind !== "cpu" && kind !== "ram" && kind !== "disk") return;

      const titleAttr = gauge.getAttribute("title") || "";
      const sepIdx = titleAttr.indexOf("·");
      const domDetail = sepIdx >= 0 ? titleAttr.slice(sepIdx + 1).trim() : "";
      const domPct = kind === "cpu" && valEl ? parseNumericText(valEl.textContent) : null;
      const info = resolveMetricInfo(kind, uuid, domPct, domDetail);
      if (upsertMetricBadge(labelWrap, info, "le-metric-size--compact")) {
        attached++;
      }
    });
    if (attached > 0 && card.dataset.leMetrics !== "ready") {
      card.dataset.leMetrics = "ready";
    }
  }

  function syncMiniCardMetrics(card) {
    const vitals = card.querySelector(".mini-node-vitals");
    if (!vitals) return;
    watchMetricRoot(vitals);
    const uuid = card.dataset.leUuid || extractCardUuid(card);
    if (uuid) card.dataset.leUuid = uuid;
    const items = vitals.querySelectorAll(":scope > .metric-item");
    let attached = 0;
    items.forEach((item) => {
      const head = item.querySelector(":scope > .mini-metric-head");
      if (!head) return;
      const labelWrap = head.querySelector(":scope > .mini-metric-label");
      const valEl = head.querySelector(":scope > .mini-metric-value");
      if (!labelWrap) return;

      let kind = item.dataset.leMetricKind;
      if (!kind) {
        kind = detectMetricKind(labelWrap.textContent) || "other";
        item.dataset.leMetricKind = kind;
      }
      if (kind !== "cpu" && kind !== "ram" && kind !== "disk") return;

      const domPct = kind === "cpu" && valEl ? parseNumericText(valEl.textContent) : null;
      const info = resolveMetricInfo(kind, uuid, domPct, "");
      if (upsertMetricBadge(labelWrap, info, "le-metric-size--mini")) {
        attached++;
      }
    });
    if (attached > 0 && card.dataset.leMetrics !== "ready") {
      card.dataset.leMetrics = "ready";
    }
  }

  function syncListRowMetrics(row) {
    if (row.classList.contains("node-list-head") || row.classList.contains("is-loading")) return;
    watchMetricRoot(row);
    const uuid = row.dataset.leUuid || extractCardUuid(row);
    if (!uuid) return;
    row.dataset.leUuid = uuid;
    const cells = row.querySelectorAll(":scope > .node-list-cell.col-metric");
    const kinds = ["cpu", "ram", "disk"];
    let attached = 0;
    for (let i = 0; i < Math.min(cells.length, kinds.length); i++) {
      const gauge = cells[i].querySelector(".node-list-gauge");
      if (!gauge) continue;
      const kind = kinds[i];
      const valEl = gauge.querySelector(":scope > .node-list-gauge-value");
      const domPct = kind === "cpu" && valEl ? parseNumericText(valEl.textContent) : null;
      const info = resolveMetricInfo(kind, uuid, domPct, "");
      if (upsertMetricBadge(gauge, info, "le-metric-size--list")) {
        attached++;
      }
    }
    if (attached > 0 && row.dataset.leMetrics !== "ready") {
      row.dataset.leMetrics = "ready";
    }
  }

  function syncAllMetricBadges() {
    if (isSyncingMetrics) return;
    isSyncingMetrics = true;
    let hasMiniOrList = false;
    try {
      const serverCards = document.querySelectorAll("article.server-card");
      serverCards.forEach((card) => syncServerCardMetrics(card));

      const compactCards = document.querySelectorAll("article.compact-node-card");
      compactCards.forEach((card) => syncCompactCardMetrics(card));

      const miniCards = document.querySelectorAll("article.mini-node-card");
      miniCards.forEach((card) => syncMiniCardMetrics(card));

      const listRows = document.querySelectorAll("a.node-list-row");
      listRows.forEach((row) => syncListRowMetrics(row));

      hasMiniOrList = miniCards.length > 0 || listRows.length > 0;
    } finally {
      isSyncingMetrics = false;
    }

    if (hasMiniOrList && Date.now() - lastStatusFetchTs >= METRICS_POLL_INTERVAL_MS) {
      fetchNodeMeta(false);
      fetchNodeStatus();
    }
  }

  function fetchNodeMeta(force) {
    if (metaInFlight) return;
    if (!force && lastMetaFetchTs > 0 && Date.now() - lastMetaFetchTs < NODE_META_TTL_MS) return;
    metaInFlight = true;
    fetch("/api/nodes", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((json) => {
        const list = json && Array.isArray(json.data) ? json.data : [];
        list.forEach((n) => {
          if (!n || !n.uuid) return;
          nodeMetaMap.set(n.uuid, {
            cpuCores: Number(n.cpu_cores) || 0,
            memTotal: Number(n.mem_total) || 0,
            diskTotal: Number(n.disk_total) || 0,
          });
        });
        lastMetaFetchTs = Date.now();
        syncAllMetricBadges();
      })
      .catch(() => {})
      .finally(() => {
        metaInFlight = false;
      });
  }

  function fetchNodeStatus() {
    if (statusInFlight) return;
    statusInFlight = true;
    fetch("/api/rpc2", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: ++rpcReqId,
        method: "common:getNodesLatestStatus",
        params: {},
      }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((json) => {
        const res = json && json.result && typeof json.result === "object" ? json.result : null;
        if (!res) return;
        Object.keys(res).forEach((uuid) => {
          const st = res[uuid];
          if (!st || typeof st !== "object") return;
          nodeStatusMap.set(uuid, {
            cpu: Number(st.cpu) || 0,
            ram: Number(st.ram) || 0,
            ramTotal: Number(st.ram_total) || 0,
            disk: Number(st.disk) || 0,
            diskTotal: Number(st.disk_total) || 0,
            online: st.online !== false,
          });
        });
        lastStatusFetchTs = Date.now();
        syncAllMetricBadges();
      })
      .catch(() => {})
      .finally(() => {
        statusInFlight = false;
      });
  }

  function pingTierToCssVar(tier) {
    if (tier === "good") return "var(--le-ping-good)";
    if (tier === "warn") return "var(--le-ping-warn)";
    if (tier === "bad") return "var(--le-ping-bad)";
    return "var(--text-tertiary)";
  }

  function syncNativePingColors() {
    // 1. Instance detail Ping tab cards (.instance-ping-task)
    document.querySelectorAll(".instance-ping-task").forEach((taskEl) => {
      const msEl = taskEl.querySelector(".instance-ping-task-primary");
      const lossEl = taskEl.querySelector(".instance-ping-task-loss");
      const lossVal = lossEl ? parseNumericText(lossEl.textContent) : null;
      const msVal = msEl ? parseNumericText(msEl.textContent) : null;
      const lossTier = lossVal != null ? classifyLossTier(lossVal) : "good";
      if (lossEl && lossVal != null) {
        const lossColor = pingTierToCssVar(lossTier);
        if (lossEl.style.color !== lossColor) lossEl.style.color = lossColor;
      }
      if (msEl && msVal != null) {
        const combinedTier = worsePingTier(classifyLatency(msVal, false), lossTier);
        const msColor = pingTierToCssVar(combinedTier);
        if (msEl.style.color !== msColor) msEl.style.color = msColor;
      }
    });

    // 2. Mini view health block (.mini-node-health)
    document.querySelectorAll(".mini-node-health").forEach((healthEl) => {
      const vals = healthEl.querySelectorAll(".mini-node-health-value");
      if (vals.length < 2) return;
      const msVal = parseNumericText(vals[0].textContent);
      const lossVal = parseNumericText(vals[1].textContent);
      const lossTier = lossVal != null ? classifyLossTier(lossVal) : "good";
      if (lossVal != null) {
        const lc = pingTierToCssVar(lossTier);
        if (vals[1].style.color !== lc) vals[1].style.color = lc;
      }
      if (msVal != null) {
        const mc = pingTierToCssVar(worsePingTier(classifyLatency(msVal, false), lossTier));
        if (vals[0].style.color !== mc) vals[0].style.color = mc;
      }
    });

    // 3. List view latency column (.node-list-latency)
    document.querySelectorAll(".node-list-latency").forEach((latEl) => {
      const valEl = latEl.querySelector(".node-list-latency-value") || latEl;
      const msVal = parseNumericText(valEl.textContent);
      if (msVal == null) return;
      const mc = pingTierToCssVar(classifyLatency(msVal, false));
      if (valEl.style.color !== mc) valEl.style.color = mc;
    });
  }

  function scanCards() {
    const cards = document.querySelectorAll(CARD_SELECTOR);
    cards.forEach((card) => renderCard(card));
    syncAllMetricBadges();
    syncNativePingColors();
  }

  function refreshVisibleCards() {
    const cards = document.querySelectorAll(CARD_SELECTOR);
    cards.forEach((card) => {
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
      mountEndfieldShell();
      updateRouteVisibility();
      scanCards();
      maybeAutoActivateInstancePingTab();
    }, 120);
  }

  function patchHistoryForRouteSync() {
    const origPush = history.pushState;
    const origReplace = history.replaceState;
    history.pushState = function (...args) {
      const ret = origPush.apply(this, args);
      updateRouteVisibility();
      scheduleScan();
      return ret;
    };
    history.replaceState = function (...args) {
      const ret = origReplace.apply(this, args);
      updateRouteVisibility();
      scheduleScan();
      return ret;
    };
    window.addEventListener("popstate", () => {
      updateRouteVisibility();
      scheduleScan();
    });
  }

  function init() {
    applyMode(currentMode, false);
    mountBgSwitcher();
    mountEndfieldShell();
    fetchNodeMeta(false);
    fetchNodeStatus();
    scanCards();
    bindPingChartHover();
    patchHistoryForRouteSync();
    maybeAutoActivateInstancePingTab();

    const rootEl = document.getElementById("root") || document.body;
    const observer = new MutationObserver(() => {
      scheduleScan();
    });
    observer.observe(rootEl, { childList: true, subtree: true });

    const htmlObserver = new MutationObserver(() => {
      if (isApplyingAppearance) return;
      const app = document.documentElement.dataset.appearance;
      if (app === "dark" && currentMode !== "eyecare") {
        currentMode = "eyecare";
        document.documentElement.dataset.leBg = "eyecare";
        writeStorage(STORAGE_KEY, "eyecare");
        updateSwitcherButtons();
        if (liveStageEngine) liveStageEngine.syncLoopState();
      } else if (app === "light" && currentMode === "eyecare") {
        currentMode = "light";
        document.documentElement.dataset.leBg = "light";
        writeStorage(STORAGE_KEY, "light");
        updateSwitcherButtons();
        if (liveStageEngine) liveStageEngine.syncLoopState();
      }
    });
    htmlObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-appearance"],
    });

    window.setInterval(updateClock, 1000);
    window.setInterval(refreshVisibleCards, PING_REFRESH_INTERVAL_MS);
    window.setInterval(() => {
      if (document.hidden) return;
      if (isDashboardHomeRoute()) {
        syncAllMetricBadges();
      }
      syncNativePingColors();
    }, METRICS_DOM_SYNC_MS);
    window.setInterval(() => {
      if (document.hidden || !isDashboardHomeRoute()) return;
      if (
        nodeStatusMap.size === 0 ||
        document.querySelector("article.mini-node-card, a.node-list-row")
      ) {
        fetchNodeStatus();
      }
    }, METRICS_POLL_INTERVAL_MS);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
