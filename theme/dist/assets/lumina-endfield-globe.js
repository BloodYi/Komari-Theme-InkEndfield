(() => {
  "use strict";

  /* ==========================================================================
   * InkEndfield Global Beacon 3D Globe Module (v1.0)
   * - Reuses Globe.gl + Three.js (from emerald-globe-pro / GlassmorphismTS)
   *   and Cobe WebGL dot-matrix engine (from GlassmorphismTS)
   * - Displays real-time global probe illumination status by region
   * - Adapted to Arknights: Endfield UI (Valley IV / Wuling / Paper) + Light + Eye-Care Dark
   * ========================================================================== */

  const GLOBE_STYLE_KEY = "le:globe-style";
  const GLOBE_SPIN_KEY = "le:globe-spin";
  const GLOBE_COLLAPSE_KEY = "le:globe-collapsed";

  const VALID_STYLES = new Set(["night", "day", "holo"]);
  const DEFAULT_VIEW = { lat: 32.0, lng: 106.0, altitude: 1.82 };
  const ASSET_BASE = "/assets/globe";
  const NODE_META_POLL_MS = 60000;
  const NODE_STATUS_POLL_MS = 5000;

  // Complete Country/Region Geo Table (ISO2 -> [lat, lng, zhName, continent])
  const COUNTRY_GEO = {
    CN: [35.8617, 104.1954, "中国", "APAC"],
    HK: [22.3193, 114.1694, "香港", "APAC"],
    MO: [22.1987, 113.5439, "澳门", "APAC"],
    TW: [23.6978, 120.9605, "台湾", "APAC"],
    JP: [36.2048, 138.2529, "日本", "APAC"],
    KR: [35.9078, 127.7669, "韩国", "APAC"],
    KP: [40.3399, 127.5101, "朝鲜", "APAC"],
    MN: [46.8625, 103.8467, "蒙古", "APAC"],
    SG: [1.3521, 103.8198, "新加坡", "APAC"],
    MY: [4.2105, 101.9758, "马来西亚", "APAC"],
    TH: [15.87, 100.9925, "泰国", "APAC"],
    VN: [14.0583, 108.2772, "越南", "APAC"],
    PH: [12.8797, 121.774, "菲律宾", "APAC"],
    ID: [-0.7893, 113.9213, "印度尼西亚", "APAC"],
    MM: [21.9162, 95.956, "缅甸", "APAC"],
    KH: [12.5657, 104.991, "柬埔寨", "APAC"],
    LA: [19.8562, 102.4955, "老挝", "APAC"],
    BN: [4.5353, 114.7277, "文莱", "APAC"],
    TL: [-8.8742, 125.7275, "东帝汶", "APAC"],
    IN: [20.5937, 78.9629, "印度", "APAC"],
    BD: [23.685, 90.3563, "孟加拉国", "APAC"],
    PK: [30.3753, 69.3451, "巴基斯坦", "APAC"],
    LK: [7.8731, 80.7718, "斯里兰卡", "APAC"],
    NP: [28.3949, 84.124, "尼泊尔", "APAC"],
    BT: [27.5142, 90.4336, "不丹", "APAC"],
    MV: [3.2028, 73.2207, "马尔代夫", "APAC"],
    KZ: [48.0196, 66.9237, "哈萨克斯坦", "APAC"],
    UZ: [41.3775, 64.5853, "乌兹别克斯坦", "APAC"],
    KG: [41.2044, 74.7661, "吉尔吉斯斯坦", "APAC"],
    TJ: [38.861, 71.2761, "塔吉克斯坦", "APAC"],
    TM: [38.9697, 69.454, "土库曼斯坦", "APAC"],
    AF: [33.9391, 67.7099, "阿富汗", "APAC"],
    AE: [23.4241, 53.8478, "阿联酋", "MEA"],
    SA: [23.8859, 45.0792, "沙特阿拉伯", "MEA"],
    QA: [25.3548, 51.1839, "卡塔尔", "MEA"],
    KW: [29.3117, 47.4818, "科威特", "MEA"],
    OM: [21.4735, 55.9754, "阿曼", "MEA"],
    BH: [25.9304, 50.6378, "巴林", "MEA"],
    IL: [31.0461, 34.8516, "以色列", "MEA"],
    JO: [30.5852, 36.2384, "约旦", "MEA"],
    LB: [33.8547, 35.8623, "黎巴嫩", "MEA"],
    IQ: [33.2232, 43.6793, "伊拉克", "MEA"],
    IR: [32.4279, 53.688, "伊朗", "MEA"],
    TR: [38.9637, 35.2433, "土耳其", "EU"],
    CY: [35.1264, 33.4299, "塞浦路斯", "EU"],
    GE: [42.3154, 43.3569, "格鲁吉亚", "EU"],
    AM: [40.0691, 45.0382, "亚美尼亚", "EU"],
    AZ: [40.1431, 47.5769, "阿塞拜疆", "EU"],
    GB: [55.3781, -3.436, "英国", "EU"],
    FR: [46.2276, 2.2137, "法国", "EU"],
    DE: [51.1657, 10.4515, "德国", "EU"],
    NL: [52.1326, 5.2913, "荷兰", "EU"],
    BE: [50.5039, 4.4699, "比利时", "EU"],
    LU: [49.8153, 6.1296, "卢森堡", "EU"],
    CH: [46.8182, 8.2275, "瑞士", "EU"],
    AT: [47.5162, 14.5501, "奥地利", "EU"],
    IE: [53.4129, -8.2439, "爱尔兰", "EU"],
    IT: [41.8719, 12.5674, "意大利", "EU"],
    ES: [40.4637, -3.7492, "西班牙", "EU"],
    PT: [39.3999, -8.2245, "葡萄牙", "EU"],
    GR: [39.0742, 21.8243, "希腊", "EU"],
    SE: [60.1282, 18.6435, "瑞典", "EU"],
    NO: [60.472, 8.4689, "挪威", "EU"],
    DK: [56.2639, 9.5018, "丹麦", "EU"],
    FI: [61.9241, 25.7482, "芬兰", "EU"],
    IS: [64.9631, -19.0208, "冰岛", "EU"],
    RU: [61.524, 105.3188, "俄罗斯", "EU"],
    UA: [48.3794, 31.1656, "乌克兰", "EU"],
    BY: [53.7098, 27.9534, "白俄罗斯", "EU"],
    MD: [47.4116, 28.3699, "摩尔多瓦", "EU"],
    PL: [51.9194, 19.1451, "波兰", "EU"],
    CZ: [49.8175, 15.473, "捷克", "EU"],
    SK: [48.669, 19.699, "斯洛伐克", "EU"],
    HU: [47.1625, 19.5033, "匈牙利", "EU"],
    RO: [45.9432, 24.9668, "罗马尼亚", "EU"],
    BG: [42.7339, 25.4858, "保加利亚", "EU"],
    HR: [45.1, 15.2, "克罗地亚", "EU"],
    SI: [46.1512, 14.9955, "斯洛文尼亚", "EU"],
    RS: [44.0165, 21.0059, "塞尔维亚", "EU"],
    BA: [43.9159, 17.6791, "波黑", "EU"],
    ME: [42.7087, 19.3744, "黑山", "EU"],
    AL: [41.1533, 20.1683, "阿尔巴尼亚", "EU"],
    MK: [41.6086, 21.7453, "北马其顿", "EU"],
    LT: [55.1694, 23.8813, "立陶宛", "EU"],
    LV: [56.8796, 24.6032, "拉脱维亚", "EU"],
    EE: [58.5953, 25.0136, "爱沙尼亚", "EU"],
    MT: [35.9375, 14.3754, "马耳他", "EU"],
    MC: [43.7384, 7.4246, "摩纳哥", "EU"],
    LI: [47.166, 9.5554, "列支敦士登", "EU"],
    AD: [42.5063, 1.5218, "安道尔", "EU"],
    US: [37.0902, -95.7129, "美国", "NA"],
    CA: [56.1304, -106.3468, "加拿大", "NA"],
    MX: [23.6345, -102.5528, "墨西哥", "NA"],
    GL: [71.7069, -42.6043, "格陵兰", "NA"],
    PR: [18.2208, -66.5901, "波多黎各", "NA"],
    PA: [8.538, -80.7821, "巴拿马", "LATAM"],
    CR: [9.7489, -83.7534, "哥斯达黎加", "LATAM"],
    BR: [-14.235, -51.9253, "巴西", "LATAM"],
    AR: [-38.4161, -63.6167, "阿根廷", "LATAM"],
    CL: [-35.6751, -71.543, "智利", "LATAM"],
    CO: [4.5709, -74.2973, "哥伦比亚", "LATAM"],
    PE: [-9.19, -75.0152, "秘鲁", "LATAM"],
    VE: [6.4238, -66.5897, "委内瑞拉", "LATAM"],
    EC: [-1.8312, -78.1834, "厄瓜多尔", "LATAM"],
    UY: [-32.5228, -55.7658, "乌拉圭", "LATAM"],
    PY: [-23.4425, -58.4438, "巴拉圭", "LATAM"],
    BO: [-16.2902, -63.5887, "玻利维亚", "LATAM"],
    AU: [-25.2744, 133.7751, "澳大利亚", "OCE"],
    NZ: [-40.9006, 174.886, "新西兰", "OCE"],
    GU: [13.4443, 144.7937, "关岛", "OCE"],
    FJ: [-17.7134, 178.065, "斐济", "OCE"],
    ZA: [-30.5595, 22.9375, "南非", "MEA"],
    EG: [26.8206, 30.8025, "埃及", "MEA"],
    NG: [9.082, 8.6753, "尼日利亚", "MEA"],
    KE: [-0.0236, 37.9062, "肯尼亚", "MEA"],
    MA: [31.7917, -7.0926, "摩洛哥", "MEA"],
    DZ: [28.0339, 1.6596, "阿尔及利亚", "MEA"],
    TN: [33.8869, 9.5375, "突尼斯", "MEA"],
    ET: [9.145, 40.4897, "埃塞俄比亚", "MEA"],
    GH: [7.9465, -1.0232, "加纳", "MEA"],
    MU: [-20.3484, 57.5522, "毛里求斯", "MEA"],
    SC: [-4.6796, 55.492, "塞舌尔", "MEA"],
    AQ: [-75.2509, -0.0713, "南极洲", "OCE"],
  };

  const CONTINENT_ZH = {
    APAC: "亚太",
    EU: "欧洲",
    NA: "北美",
    LATAM: "拉美",
    MEA: "中东非",
    OCE: "大洋洲",
  };

  const REGION_ALIAS_TO_CODE = {
    china: "CN", "中国": "CN", prc: "CN",
    "hong kong": "HK", hongkong: "HK", "香港": "HK",
    macau: "MO", macao: "MO", "澳门": "MO",
    taiwan: "TW", "台湾": "TW", "台灣": "TW",
    japan: "JP", "日本": "JP",
    korea: "KR", "south korea": "KR", "韩国": "KR",
    singapore: "SG", "新加坡": "SG",
    malaysia: "MY", "马来西亚": "MY",
    thailand: "TH", "泰国": "TH",
    vietnam: "VN", "越南": "VN",
    philippines: "PH", "菲律宾": "PH",
    indonesia: "ID", "印度尼西亚": "ID", "印尼": "ID",
    india: "IN", "印度": "IN",
    usa: "US", "united states": "US", america: "US", "美国": "US",
    canada: "CA", "加拿大": "CA",
    uk: "GB", "united kingdom": "GB", britain: "GB", "英国": "GB",
    germany: "DE", deutschland: "DE", "德国": "DE",
    france: "FR", "法国": "FR",
    netherlands: "NL", holland: "NL", "荷兰": "NL",
    russia: "RU", "俄罗斯": "RU",
    australia: "AU", "澳大利亚": "AU", "澳洲": "AU",
    switzerland: "CH", "瑞士": "CH",
    sweden: "SE", "瑞典": "SE",
    norway: "NO", "挪威": "NO",
    finland: "FI", "芬兰": "FI",
    poland: "PL", "波兰": "PL",
    italy: "IT", "意大利": "IT",
    spain: "ES", "西班牙": "ES",
    turkey: "TR", "土耳其": "TR",
    brazil: "BR", "巴西": "BR",
    uae: "AE", "阿联酋": "AE",
    luxembourg: "LU", "卢森堡": "LU",
    ireland: "IE", "爱尔兰": "IE",
  };

  function readStorage(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v != null ? v : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch {}
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isDashboardHomeRoute() {
    const p = window.location.pathname || "/";
    return p === "/" || p === "" || p === "/index.html";
  }

  // Convert Regional Indicator Flag Emoji (e.g. 🇨🇳) or ISO2 / alias to 2-letter ISO code
  function parseRegionCode(regionRaw) {
    if (!regionRaw) return null;
    const raw = String(regionRaw).trim();
    if (!raw) return null;

    // Regional Indicator Symbols U+1F1E6..U+1F1FF -> A..Z
    const cps = Array.from(raw).map((ch) => ch.codePointAt(0));
    if (
      cps.length >= 2 &&
      cps[0] >= 0x1f1e6 &&
      cps[0] <= 0x1f1ff &&
      cps[1] >= 0x1f1e6 &&
      cps[1] <= 0x1f1ff
    ) {
      const code =
        String.fromCharCode(65 + (cps[0] - 0x1f1e6)) +
        String.fromCharCode(65 + (cps[1] - 0x1f1e6));
      if (code in COUNTRY_GEO) return code;
      return code;
    }

    const upper = raw.toUpperCase();
    if (/^[A-Z]{2}$/.test(upper)) {
      if (upper === "UK") return "GB";
      return upper;
    }

    const lower = raw.toLowerCase();
    if (lower in REGION_ALIAS_TO_CODE) return REGION_ALIAS_TO_CODE[lower];
    return null;
  }

  function formatSpeed(bytesPerSec) {
    const n = Number(bytesPerSec);
    if (!Number.isFinite(n) || n <= 0) return "0 B/s";
    const units = ["B/s", "KB/s", "MB/s", "GB/s"];
    let val = n;
    let idx = 0;
    while (val >= 1024 && idx < units.length - 1) {
      val /= 1024;
      idx++;
    }
    const fixed = idx === 0 ? Math.round(val) : val >= 100 ? val.toFixed(0) : val >= 10 ? val.toFixed(1) : val.toFixed(2);
    return `${fixed} ${units[idx]}`;
  }

  function formatCoordText(lat, lng) {
    const latDir = lat >= 0 ? "N" : "S";
    const lngDir = lng >= 0 ? "E" : "W";
    return `LAT ${Math.abs(lat).toFixed(2)}°${latDir} · LNG ${Math.abs(lng).toFixed(2)}°${lngDir}`;
  }

  /* --------------------------------------------------------------------------
   * Embedded Cobe WebGL Dot-Matrix Globe Engine (ported from GlassmorphismTS)
   * Zero external dependencies, instant startup, crisp holographic point cloud
   * -------------------------------------------------------------------------- */
  const COBE_LAND_MASK_B64 =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAACAAQAAAADMzoqnAAAECklEQVR42u3VsW4jRRzH8d94gzfF4Q0VQaC4vBLTRTp0mze4ggfAPAE5XQEFsGNAVIjwBrmW7h7gJE+giKjyABTZE4g06LKJETdRJvtD65kdz6yduKABiW+TVfzRf2bXYxtcE/59YJCz6YdbgQF6ACSRrwYKYImmh5PbwOewlV3wlQNbAN6SEExjUOO+BU0aCSnxReHABUlK4YFQeJeUT3da8IIkZ6NGoSnFY5KsMoVzMKfECUnqxgPYRArarmUCndHwzIEaQEpg5xVdBXROl8mpAQx5dUgPiHoYAAkg5w3JABR06byGAVgcRGAz5bznj6phBQNRFwyqgdxebH6gshJAesWoFhgYpApAFoG8BIZ/fEhSox5jDjQXmV0Ar5XJfAIrALi3URVs09gHIL4XJCkLC5LH9JWiArABFCSrQjdgkBzRJ0WJeUOSNyQAfJJwUSWUBRlJQ8oGHATACGlBynnzy2kEYLNjrxouigD8BZcgOeVPqh12RtufaCN5wCPVDpvQ9lsIrqndsJtDcWqBCpf4hWN7OdWHBw58FwIaNOU/n1TpMW2DFaD48cmr4185T8NHkpUFX749pQPVdgRKC/DGoQPVeAEKv+WHvY8OOWNTPRp5kHuwSf8wzXtVBKR7YwEH9H3lQUaypUfSATOALyVNu5vZJW31Bnx98nkLfDUWJaz6ixvm+RIQRdl3kmRxxiaDoGnZW4CpPfkaQadlcPim1xOSvETQo7Lv75enVAXJ3xGUlony4KQBBWUM1NiDc6qhyS8RgQs18OCMMtPDaAUIyg0PZkRWDqs+wnKJBTDI1Js6BolegOsKmUxNDBAAKqQyMQmidhegBlLZ+wwKYdv5M/8x1khkb1cgKqP2H+MKyV5vS+whrE8DQDgAlUAoRBX056EElJCjJVACeJBZgNfVp+iCCm4RBWCgKsRxASSA9KgDhDtCiTuMyfHsKXzhC6wNAIjjWb8LKAOA2ctk3FmCOlgKFy8f1N0JJtgsxinYnVAHt4t3gPzZXSCTyCWCQmBT91QE3B5yarSN40dNHYPka4TlDhTUI8zLvl0JSL3vZn6DsCFZOeB2yROEpR68sECQQA++xIGCR2X7DwlEoLRgUrZrqlUg50S1uy43YqDcN6UFBVkhAjWiCV2Q0jgQPdplMKxvBXodcOfAwJYvgdL+1etA1YJJfBcZlQV7sO1i2gHoNiyxtQ5sBsCgWyoxCHiFFd2L5nUTCqMAqGUgsQ9f5kCcCiZgRYkMgMTd5WsB1rTzj0Em14BE4r+QxN1lCEsVur2PoF5Wbg8RJXR4djgvBgauhLywoEZQrt1KKRdVS4CdlJ8qafyP+9KIj/nE/d7kKwH9jgS72e9DV+kvfTWgct4ZyP8Byb8BPG7MaaIIkAQAAAAASUVORK5CYII=";

  function createCobeEngine(canvas, opts) {
    const ctxOpts = { alpha: true, stencil: false, antialias: true, depth: false, preserveDrawingBuffer: false };
    let gl = canvas.getContext("webgl2", ctxOpts);
    const isWebGL2 = Boolean(gl);
    if (!gl) gl = canvas.getContext("webgl", ctxOpts);
    if (!gl) return null;

    const instExt = isWebGL2 ? null : gl.getExtension("ANGLE_instanced_arrays");
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };
    const link = (vs, fs) => {
      const s1 = compile(gl.VERTEX_SHADER, vs);
      const s2 = compile(gl.FRAGMENT_SHADER, fs);
      if (!s1 || !s2) return null;
      const p = gl.createProgram();
      gl.attachShader(p, s1);
      gl.attachShader(p, s2);
      gl.linkProgram(p);
      gl.deleteShader(s1);
      gl.deleteShader(s2);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.deleteProgram(p);
        return null;
      }
      return p;
    };

    const globeVS = "attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}";
    const globeFS =
      "precision highp float;uniform vec2 t,v,s;uniform vec3 F,w;uniform vec4 n;uniform float k,x,y;uniform sampler2D z;float u;" +
      "mat3 A(float a,float b){float c=cos(a),d=cos(b),e=sin(a),f=sin(b);return mat3(d,f*e,-f*c,0,c,e,f,d*-e,d*c);}" +
      "vec3 B(vec3 c,out float G){c=c.xzy;float q=max(2.,floor(log2(2.236068*k*3.141593*(1.-c.z*c.z))*.72021));" +
      "vec2 g=floor(pow(1.618034,q)/2.236068*vec2(1,1.618034)+.5),d=fract((g+1.)*.618034)*6.283185-3.883222,e=-2.*g," +
      "f=vec2(atan(c.y,c.x),c.z-1.),r=floor(vec2(e.y*f.x-d.y*(f.y*k+1.),-e.x*f.x+d.x*(f.y*k+1.))/(d.x*e.y-e.x*d.y));" +
      "float o=3.141593;vec3 C;for(float h=0.;h<4.;h+=1.){vec2 D=vec2(mod(h,2.),floor(h*.5));float j=dot(g,r+D);if(j>k)continue;" +
      "float a=j,b=0.;a>=16384.?(a-=16384.,b+=.868872):0.,a>=8192.?(a-=8192.,b+=.934436):0.,a>=4096.?(a-=4096.,b+=.467218):0.," +
      "a>=2048.?(a-=2048.,b+=.733609):0.,a>=1024.?(a-=1024.,b+=.866804):0.,a>=512.?(a-=512.,b+=.433402):0.," +
      "a>=256.?(a-=256.,b+=.216701):0.,a>=128.?(a-=128.,b+=.108351):0.,a>=64.?(a-=64.,b+=.554175):0.," +
      "a>=32.?(a-=32.,b+=.777088):0.,a>=16.?(a-=16.,b+=.888544):0.,a>=8.?(a-=8.,b+=.944272):0.," +
      "a>=4.?(a-=4.,b+=.472136):0.,a>=2.?(a-=2.,b+=.236068):0.,a>=1.?(a-=1.,b+=.618034):0.;" +
      "float l=fract(b)*6.283185,i=1.-2.*j*u,m=sqrt(1.-i*i);vec3 p=vec3(cos(l)*m,sin(l)*m,i);float E=length(c-p);if(E<o)o=E,C=p;}G=o;return C.xzy;}" +
      "void main(){u=1./k;vec2 c=1./t,b=(gl_FragCoord.xy*c*2.-1.)/x-v*vec2(1,-1)*c;b.x*=t.x*c.y;float a=dot(b,b),f=0.;vec4 l=vec4(0);" +
      "if(a<=.64){float g;vec4 m=vec4(0);vec3 h=normalize(vec3(b,sqrt(.64-a)));mat3 o=A(s.y,s.x);float i=h.z;vec3 d=B(h*o,g);" +
      "float j=asin(d.y),e=acos(-d.x/cos(j));e=d.z<0.?-e:e;float p=max(texture2D(z,vec2(e*.5/3.141593,-(j/3.141593+.5))).x,y)," +
      "q=p*smoothstep(8e-3,0.,g)*pow(i,n.y)*n.x;m+=vec4(F*(mix((1.-q)*pow(i,.4),q,n.z)+.1)+pow(1.-i,4.)*w,1),l+=m*(1.+n.w)*.5," +
      "f=(1.-a)*(1.-a)*smoothstep(0.,1.,.2/(a-.64));}else{float r=sqrt(.2/(a-.64));f=smoothstep(.5,1.,r/(r+1.));}gl_FragColor=l+vec4(f*w,f);}";

    const markerVS =
      "varying vec2 m;varying vec3 g;varying float h;attribute vec2 n;attribute vec3 p,w;attribute float q,x;uniform vec2 b,r;uniform float i,j,k,s;" +
      "void main(){float c=cos(j),d=sin(j),e=cos(i),f=sin(i);vec3 a=p*(.8+s)," +
      "l=vec3(e*a.x+f*a.z,f*d*a.x+c*a.y-e*d*a.z,-f*c*a.x+d*a.y+e*c*a.z);" +
      "if(l.z<0.&&length(l.xy)<.8){gl_Position=vec4(2,2,0,1);return;}" +
      "float t=b.y/b.x;vec2 y=(l.xy+n*q*2.)*vec2(t,1)*k+r*vec2(1,-1)*k/b;gl_Position=vec4(y,0,1),m=n,g=w,h=x;}";
    const markerFS =
      "precision highp float;varying vec2 m;varying vec3 g;varying float h;uniform vec3 v;" +
      "void main(){float dist=length(m);if(dist>.25)discard;float core=smoothstep(.25,.12,dist);vec3 a=h>.5?g:v;gl_FragColor=vec4(a,core);}";

    const arcVS =
      "varying vec3 i;varying float j,s,t;attribute vec2 k;attribute vec3 l,m,N;attribute float v,w,O;uniform vec2 g,x;uniform float y,z,h,A;" +
      "mat3 B(float a,float b){float c=cos(a),d=cos(b),e=sin(a),f=sin(b);return mat3(d,f*e,-f*c,0,c,e,f,d*-e,d*c);}" +
      "vec3 C(vec3 c,vec3 d,vec3 e,float a){float b=1.-a;return b*b*c+2.*b*a*d+a*a*e;}" +
      "vec3 D(vec3 c,vec3 b,vec3 d,float a){float e=1.-a;return 2.*e*(b-c)+2.*a*(d-b);}" +
      "void main(){mat3 b=B(z,y);float c=.8+A;vec3 d=l*c,e=m*c,f=l+m;float n=length(f);vec3 E=n>1e-3?f/n:vec3(0,1,0),o=E*(.8+v);" +
      "float p=k.x;vec3 F=C(d,o,e,p),q=b*F,G=D(d,o,e,p),H=b*G;vec2 a=H.xy;float r=length(a);vec2 I=r>1e-3?vec2(-a.y,a.x)/r:vec2(1,0);" +
      "float J=g.x/g.y;vec2 K=q.xy*vec2(1./J,1)*h+x*vec2(1,-1)*h/g,P=K+I*w*k.y*h;gl_Position=vec4(P,0,1),i=N,j=O,s=q.z,t=length(q.xy);}";
    const arcFS =
      "precision highp float;varying vec3 i;varying float j,s,t;uniform vec3 M;" +
      "void main(){if(s<0.&&t<.8)discard;vec3 a=j>.5?i:M;gl_FragColor=vec4(a,0.62);}";

    const progGlobe = link(globeVS, globeFS);
    const progMarker = link(markerVS, markerFS);
    const progArc = link(arcVS, arcFS);
    if (!progGlobe) return null;

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const arcSegBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, arcSegBuf);
    const segs = [];
    for (let i = 0; i <= 32; i++) {
      const f = i / 32;
      segs.push(f, -1, f, 1);
    }
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(segs), gl.STATIC_DRAW);

    const markerBuf = gl.createBuffer();
    const arcBuf = gl.createBuffer();

    const uG = {};
    ["t", "s", "k", "x", "v", "F", "w", "n", "y", "z"].forEach((n) => (uG[n] = gl.getUniformLocation(progGlobe, n)));
    const aG = gl.getAttribLocation(progGlobe, "a");

    const uM = {};
    const aM = {};
    if (progMarker) {
      ["i", "j", "b", "k", "r", "v", "s"].forEach((n) => (uM[n] = gl.getUniformLocation(progMarker, n)));
      ["n", "p", "q", "w", "x"].forEach((n) => (aM[n] = gl.getAttribLocation(progMarker, n)));
    }

    const uA = {};
    const aA = {};
    if (progArc) {
      ["y", "z", "g", "h", "x", "M", "A"].forEach((n) => (uA[n] = gl.getUniformLocation(progArc, n)));
      ["k", "l", "m", "v", "w", "N", "O"].forEach((n) => (aA[n] = gl.getAttribLocation(progArc, n)));
    }

    const landTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, landTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

    const img = new Image();
    img.onload = () => {
      if (destroyed) return;
      gl.bindTexture(gl.TEXTURE_2D, landTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      render();
    };
    img.src = COBE_LAND_MASK_B64;

    let destroyed = false;
    let dpr = opts.devicePixelRatio || 1;
    let phi = opts.phi || 0;
    let theta = opts.theta || 0.22;
    let mapSamples = opts.mapSamples || 18000;
    let mapBrightness = opts.mapBrightness || 8.5;
    let mapBaseBrightness = opts.mapBaseBrightness || 0.08;
    let baseColor = opts.baseColor || [0.88, 0.92, 0.96];
    let markerColor = opts.markerColor || [1, 0.98, 0];
    let glowColor = opts.glowColor || [0.22, 0.32, 0.42];
    let arcColor = opts.arcColor || [1, 0.98, 0];
    let arcWidth = opts.arcWidth || 1.1;
    let arcHeight = opts.arcHeight || 0.22;
    let diffuse = opts.diffuse || 0.7;
    let dark = opts.dark != null ? opts.dark : 1;
    let opacity = opts.opacity != null ? opts.opacity : 1;
    let scale = opts.scale || 1.06;
    let markerElevation = opts.markerElevation != null ? opts.markerElevation : 0.025;
    let markers = [];
    let arcs = [];

    function latLngToVec([lat, lng]) {
      const a = (lat * Math.PI) / 180;
      const b = (lng * Math.PI) / 180 - Math.PI;
      const ca = Math.cos(a);
      return [-ca * Math.cos(b), Math.sin(a), ca * Math.sin(b)];
    }

    function setDivisor(loc, div) {
      if (loc < 0) return;
      if (isWebGL2) gl.vertexAttribDivisor(loc, div);
      else if (instExt) instExt.vertexAttribDivisorANGLE(loc, div);
    }

    function bindInstAttrib(loc, size, stride, offset, div) {
      if (loc < 0) return;
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset);
      setDivisor(loc, div);
    }

    function uploadMarkers(list) {
      markers = list || [];
      const arr = new Float32Array(8 * markers.length);
      markers.forEach((m, idx) => {
        arr.set([...latLngToVec(m.location), m.size || 0.055, ...(m.color || [0, 0, 0]), m.color ? 1 : 0], 8 * idx);
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, markerBuf);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
    }

    function uploadArcs(list) {
      arcs = list || [];
      const arr = new Float32Array(12 * arcs.length);
      arcs.forEach((a, idx) => {
        arr.set(
          [...latLngToVec(a.from), ...latLngToVec(a.to), arcHeight + markerElevation, 0.004 * arcWidth, ...(a.color || [0, 0, 0]), a.color ? 1 : 0],
          12 * idx
        );
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, arcBuf);
      gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
    }

    function render() {
      if (destroyed || canvas.width <= 0 || canvas.height <= 0) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      gl.useProgram(progGlobe);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(aG);
      gl.vertexAttribPointer(aG, 2, gl.FLOAT, false, 0, 0);
      setDivisor(aG, 0);
      gl.uniform2f(uG.t, canvas.width, canvas.height);
      gl.uniform2f(uG.s, phi, theta);
      gl.uniform1f(uG.k, mapSamples);
      gl.uniform1f(uG.x, scale);
      gl.uniform2f(uG.v, 0, 0);
      gl.uniform3fv(uG.F, baseColor);
      gl.uniform3fv(uG.w, glowColor);
      gl.uniform4f(uG.n, mapBrightness, diffuse, dark, opacity);
      gl.uniform1f(uG.y, mapBaseBrightness);
      gl.uniform1i(uG.z, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, landTex);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (progArc && arcs.length > 0) {
        gl.useProgram(progArc);
        gl.bindBuffer(gl.ARRAY_BUFFER, arcSegBuf);
        bindInstAttrib(aA.k, 2, 0, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, arcBuf);
        bindInstAttrib(aA.l, 3, 48, 0, 1);
        bindInstAttrib(aA.m, 3, 48, 12, 1);
        bindInstAttrib(aA.v, 1, 48, 24, 1);
        bindInstAttrib(aA.w, 1, 48, 28, 1);
        bindInstAttrib(aA.N, 3, 48, 32, 1);
        bindInstAttrib(aA.O, 1, 48, 44, 1);
        gl.uniform1f(uA.y, phi);
        gl.uniform1f(uA.z, theta);
        gl.uniform2f(uA.g, canvas.width, canvas.height);
        gl.uniform1f(uA.h, scale);
        gl.uniform2f(uA.x, 0, 0);
        gl.uniform3fv(uA.M, arcColor);
        gl.uniform1f(uA.A, markerElevation);
        if (isWebGL2) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 66, arcs.length);
        else if (instExt) instExt.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, 66, arcs.length);
      }

      if (progMarker && markers.length > 0) {
        gl.useProgram(progMarker);
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        bindInstAttrib(aM.n, 2, 0, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, markerBuf);
        bindInstAttrib(aM.p, 3, 32, 0, 1);
        bindInstAttrib(aM.q, 1, 32, 12, 1);
        bindInstAttrib(aM.w, 3, 32, 16, 1);
        bindInstAttrib(aM.x, 1, 32, 28, 1);
        gl.uniform1f(uM.i, phi);
        gl.uniform1f(uM.j, theta);
        gl.uniform2f(uM.b, canvas.width, canvas.height);
        gl.uniform1f(uM.k, scale);
        gl.uniform2f(uM.r, 0, 0);
        gl.uniform3fv(uM.v, markerColor);
        gl.uniform1f(uM.s, markerElevation);
        if (isWebGL2) gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, markers.length);
        else if (instExt) instExt.drawArraysInstancedANGLE(gl.TRIANGLES, 0, 6, markers.length);
      }
    }

    function update(next = {}) {
      if (destroyed) return;
      if (next.phi != null) phi = next.phi;
      if (next.theta != null) theta = next.theta;
      if (next.width && next.height) {
        const w = Math.max(2, Math.round(next.width * dpr));
        const h = Math.max(2, Math.round(next.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
      }
      if (next.baseColor) baseColor = next.baseColor;
      if (next.glowColor) glowColor = next.glowColor;
      if (next.markerColor) markerColor = next.markerColor;
      if (next.arcColor) arcColor = next.arcColor;
      if (next.dark != null) dark = next.dark;
      if (next.mapBrightness != null) mapBrightness = next.mapBrightness;
      if (next.scale != null) scale = next.scale;
      if (next.markers) uploadMarkers(next.markers);
      if (next.arcs) uploadArcs(next.arcs);
      render();
    }

    canvas.width = Math.max(2, Math.round((opts.width || 360) * dpr));
    canvas.height = Math.max(2, Math.round((opts.height || 360) * dpr));
    uploadMarkers(opts.markers || []);
    uploadArcs(opts.arcs || []);
    render();

    return {
      update,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        gl.deleteBuffer(quadBuf);
        gl.deleteBuffer(arcSegBuf);
        gl.deleteBuffer(markerBuf);
        gl.deleteBuffer(arcBuf);
        gl.deleteTexture(landTex);
        gl.deleteProgram(progGlobe);
        if (progMarker) gl.deleteProgram(progMarker);
        if (progArc) gl.deleteProgram(progArc);
      },
    };
  }

  /* --------------------------------------------------------------------------
   * Main Global Beacon Controller
   * -------------------------------------------------------------------------- */
  let globeLibPromise = null;
  function loadGlobeGlLibs() {
    if (!globeLibPromise) {
      globeLibPromise = Promise.all([
        import(`${ASSET_BASE}/globe.gl-Dtje5Wcu.js`),
        import(`${ASSET_BASE}/three.module-CeUF6iFM.js`),
      ])
        .then(([gMod, tMod]) => ({
          Globe: gMod.default,
          THREE: tMod.dv || tMod,
        }))
        .catch((err) => {
          globeLibPromise = null;
          throw err;
        });
    }
    return globeLibPromise;
  }

  class EndfieldGlobalGlobe {
    constructor() {
      const savedStyle = readStorage(GLOBE_STYLE_KEY, "night");
      this.styleMode = VALID_STYLES.has(savedStyle) ? savedStyle : "night";
      this.autoSpin = readStorage(GLOBE_SPIN_KEY, "1") !== "0";
      this.collapsed = readStorage(GLOBE_COLLAPSE_KEY, "0") === "1";

      this.nodesMeta = [];
      this.statusByUuid = new Map();
      this.clusters = [];
      this.selectedCode = null;
      this.focusCoord = { lat: DEFAULT_VIEW.lat, lng: DEFAULT_VIEW.lng };

      this.wrapEl = null;
      this.stageEl = null;
      this.hostEl = null;
      this.inViewport = true;
      this.resizeObs = null;
      this.intObs = null;

      // Realistic Globe.gl state
      this.globeInstance = null;
      this.globeMaterial = null;
      this.waterTex = null;
      this.loadingRealistic = false;

      // Cobe Holo Globe state
      this.cobeEngine = null;
      this.cobeCanvas = null;
      this.cobeOverlay = null;
      this.cobeLabels = new Map();
      this.cobePhi = this.lngToCobePhi(DEFAULT_VIEW.lng);
      this.cobeTargetPhi = this.cobePhi;
      this.cobeTheta = this.latToCobeTheta(DEFAULT_VIEW.lat);
      this.cobeTargetTheta = this.cobeTheta;
      this.cobeDragging = false;
      this.cobeDragX = 0;
      this.cobeDragY = 0;
      this.cobeRaf = null;

      this.rpcReqId = 5000;
      this.metaFetching = false;
      this.statusFetching = false;
      this.lastClusterSig = "";
      this.initToken = 0;
    }

    lngToCobePhi(lng) {
      let r = (-Math.PI / 2 - (lng * Math.PI) / 180) % (Math.PI * 2);
      if (r <= -Math.PI) r += Math.PI * 2;
      if (r > Math.PI) r -= Math.PI * 2;
      return r;
    }

    latToCobeTheta(lat) {
      return Math.max(-0.62, Math.min(0.68, (lat * Math.PI) / 180 * 0.72));
    }

    getThemeContext() {
      const ds = document.documentElement.dataset;
      return {
        bgMode: ds.leBg || "endfield",
        efScene: ds.efScene || "valley",
      };
    }

    getAccentColors() {
      const { bgMode, efScene } = this.getThemeContext();
      if (bgMode === "endfield" && efScene === "wuling") {
        return {
          online: "#10b981",
          onlineRing: "rgba(45, 212, 191, 0.52)",
          partial: "#f59e0b",
          partialRing: "rgba(245, 158, 11, 0.55)",
          offline: "#ef4444",
          offlineRing: "rgba(239, 68, 68, 0.55)",
          arc: ["rgba(45, 212, 191, 0.85)", "rgba(255, 250, 0, 0.45)"],
          atmosphere: "#2dd4bf",
          cobeBase: [0.85, 0.96, 0.94],
          cobeGlow: [0.12, 0.48, 0.46],
          cobeArc: [0.18, 0.83, 0.75],
          cobeMarkerOnline: [0.18, 0.9, 0.75],
          cobeMarkerPartial: [0.96, 0.65, 0.12],
          cobeMarkerOffline: [0.95, 0.3, 0.3],
        };
      }
      if (bgMode === "eyecare") {
        return {
          online: "#5ec288",
          onlineRing: "rgba(94, 194, 136, 0.46)",
          partial: "#e2bc52",
          partialRing: "rgba(226, 188, 82, 0.48)",
          offline: "#e3726f",
          offlineRing: "rgba(227, 114, 111, 0.5)",
          arc: ["rgba(107, 163, 230, 0.75)", "rgba(94, 194, 136, 0.45)"],
          atmosphere: "#6ba3e6",
          cobeBase: [0.82, 0.88, 0.95],
          cobeGlow: [0.22, 0.35, 0.52],
          cobeArc: [0.42, 0.64, 0.9],
          cobeMarkerOnline: [0.37, 0.76, 0.53],
          cobeMarkerPartial: [0.89, 0.74, 0.32],
          cobeMarkerOffline: [0.89, 0.45, 0.44],
        };
      }
      return {
        online: "#10b981",
        onlineRing: "rgba(255, 250, 0, 0.52)",
        partial: "#f59e0b",
        partialRing: "rgba(245, 158, 11, 0.56)",
        offline: "#ef4444",
        offlineRing: "rgba(239, 68, 68, 0.56)",
        arc: ["rgba(255, 250, 0, 0.82)", "rgba(16, 185, 129, 0.55)"],
        atmosphere: "#38bdf8",
        cobeBase: [0.9, 0.92, 0.95],
        cobeGlow: [0.22, 0.3, 0.42],
        cobeArc: [1.0, 0.95, 0.12],
        cobeMarkerOnline: [0.16, 0.88, 0.56],
        cobeMarkerPartial: [0.98, 0.76, 0.14],
        cobeMarkerOffline: [0.95, 0.3, 0.3],
      };
    }

    mount() {
      const rootEl = document.getElementById("root");
      if (!rootEl) return;

      let existing = document.querySelector(".le-globe-wrap");
      if (existing) {
        this.wrapEl = existing;
        this.updateRouteVisibility();
        return;
      }

      const wrap = document.createElement("section");
      wrap.className = "le-globe-wrap";
      wrap.setAttribute("aria-label", "全球探针点亮态势地球");
      wrap.innerHTML = `
        <div class="le-globe-shell">
          <div class="le-globe-card${this.collapsed ? " is-collapsed" : ""}">
            <!-- Collapsed Slim Beacon Bar -->
            <div class="le-globe-collapsed-bar">
              <div class="le-globe-collapsed-left">
                <span class="le-globe-signal-tag">GLOBAL BEACON</span>
                <span class="le-globe-collapsed-summary">正在接入全球探针遥测…</span>
                <div class="le-globe-collapsed-pills"></div>
              </div>
              <button type="button" class="le-globe-toggle-btn" data-action="toggle-collapse">展开地球</button>
            </div>

            <!-- Expanded Dual-Column Tactical Globe Panel -->
            <div class="le-globe-body">
              <div class="le-globe-viewport">
                <div class="le-globe-grid-bg" aria-hidden="true"></div>
                <div class="le-globe-corners" aria-hidden="true">
                  <span class="c-tl"></span><span class="c-tr"></span>
                  <span class="c-bl"></span><span class="c-br"></span>
                </div>

                <div class="le-globe-hud-top">
                  <div class="le-globe-hud-badge">
                    <span class="le-globe-live-dot"></span>
                    <span class="le-globe-hud-title">TALOS-II // 全球探针点亮视图</span>
                  </div>
                  <div class="le-globe-hud-coords">${formatCoordText(DEFAULT_VIEW.lat, DEFAULT_VIEW.lng)}</div>
                </div>

                <div class="le-globe-canvas-host" aria-label="3D 全球探针地球，可拖拽旋转"></div>

                <div class="le-globe-loading" aria-hidden="true">
                  <span class="le-globe-spinner"></span>
                  <span>SYNC // 地球遥测初始化…</span>
                </div>

                <div class="le-globe-hud-bottom">
                  <div class="le-globe-legend">
                    <span class="le-globe-legend-item is-on"><i></i>在线点亮</span>
                    <span class="le-globe-legend-item is-part"><i></i>部分离线</span>
                    <span class="le-globe-legend-item is-off"><i></i>离线</span>
                  </div>
                  <div class="le-globe-controls">
                    <div class="le-globe-style-group" role="group" aria-label="地球渲染风格">
                      <button type="button" class="le-globe-ctrl-btn" data-globe-style="night" title="夜光城市灯火 3D 地球">夜光</button>
                      <button type="button" class="le-globe-ctrl-btn" data-globe-style="day" title="卫星蓝大理石 3D 地球">实景</button>
                      <button type="button" class="le-globe-ctrl-btn" data-globe-style="holo" title="终末地全息点阵 3D 地球">点阵</button>
                    </div>
                    <button type="button" class="le-globe-icon-btn" data-action="toggle-spin" title="切换地球自动旋转"></button>
                    <button type="button" class="le-globe-icon-btn" data-action="reset-view" title="重置默认视角">复位</button>
                  </div>
                </div>
              </div>

              <div class="le-globe-sidebar">
                <div class="le-globe-side-head">
                  <div class="le-globe-side-titles">
                    <span class="le-globe-signal-tag">GLOBAL BEACON</span>
                    <span class="le-globe-side-sub">// 全球节点点亮态势</span>
                  </div>
                  <button type="button" class="le-globe-toggle-btn" data-action="toggle-collapse">收起地球</button>
                </div>

                <div class="le-globe-kpi-row">
                  <div class="le-globe-kpi">
                    <span class="le-globe-kpi-k">已点亮地区</span>
                    <strong class="le-globe-kpi-v" data-kpi="regions">--</strong>
                  </div>
                  <div class="le-globe-kpi">
                    <span class="le-globe-kpi-k">在线点亮率</span>
                    <strong class="le-globe-kpi-v" data-kpi="online">--</strong>
                  </div>
                  <div class="le-globe-kpi">
                    <span class="le-globe-kpi-k">覆盖大洲</span>
                    <strong class="le-globe-kpi-v" data-kpi="continents">--</strong>
                  </div>
                  <div class="le-globe-kpi">
                    <span class="le-globe-kpi-k">全球实时带宽</span>
                    <strong class="le-globe-kpi-v le-globe-kpi-bw" data-kpi="bandwidth">--</strong>
                  </div>
                </div>

                <div class="le-globe-region-grid" role="list" aria-label="全球已点亮地区列表"></div>

                <div class="le-globe-detail-box" data-state="idle">
                  <div class="le-globe-detail-hint">
                    <span>点击左侧地球国旗或上方地区卡，定位该区域探针点亮明细</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      // Insert cleanly BEFORE #root (after .le-ef-hero-wrap if present) -> 100% React-safe
      document.body.insertBefore(wrap, rootEl);
      this.wrapEl = wrap;
      this.stageEl = wrap.querySelector(".le-globe-viewport");
      this.hostEl = wrap.querySelector(".le-globe-canvas-host");

      this.bindUIEvents();
      this.syncControlButtons();
      this.updateRouteVisibility();

      if (!this.collapsed && isDashboardHomeRoute()) {
        this.initActiveRenderer();
      }
    }

    bindUIEvents() {
      if (!this.wrapEl) return;

      this.wrapEl.addEventListener("click", (e) => {
        const styleBtn = e.target.closest("[data-globe-style]");
        if (styleBtn) {
          this.setStyleMode(styleBtn.dataset.globeStyle);
          return;
        }

        const actionBtn = e.target.closest("[data-action]");
        if (actionBtn) {
          const act = actionBtn.dataset.action;
          if (act === "toggle-collapse") this.setCollapsed(!this.collapsed);
          else if (act === "toggle-spin") this.setAutoSpin(!this.autoSpin);
          else if (act === "reset-view") this.resetView();
          else if (act === "clear-select") this.selectRegion(null);
          else if (act === "filter-list") {
            const code = actionBtn.dataset.regionCode;
            this.triggerNativeRegionFilter(code);
          }
          return;
        }

        const regionEl = e.target.closest("[data-region-code]");
        if (regionEl && !regionEl.closest("[data-action]")) {
          const code = regionEl.dataset.regionCode;
          if (this.collapsed) {
            this.setCollapsed(false);
          }
          this.selectRegion(code);
        }
      });

      this.resizeObs = new ResizeObserver(() => this.handleResize());
      if (this.stageEl) this.resizeObs.observe(this.stageEl);

      this.intObs = new IntersectionObserver(
        (entries) => {
          this.inViewport = entries.some((en) => en.isIntersecting);
          this.syncAnimationState();
        },
        { threshold: 0.02 }
      );
      this.intObs.observe(this.wrapEl);

      document.addEventListener("visibilitychange", () => this.syncAnimationState());
    }

    syncControlButtons() {
      if (!this.wrapEl) return;
      this.wrapEl.querySelectorAll("[data-globe-style]").forEach((btn) => {
        const active = btn.dataset.globeStyle === this.styleMode;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      const spinBtn = this.wrapEl.querySelector('[data-action="toggle-spin"]');
      if (spinBtn) {
        spinBtn.textContent = this.autoSpin ? "暂停" : "自转";
        spinBtn.classList.toggle("is-active", this.autoSpin);
      }

      const card = this.wrapEl.querySelector(".le-globe-card");
      if (card) card.classList.toggle("is-collapsed", this.collapsed);
    }

    setCollapsed(next) {
      this.collapsed = Boolean(next);
      writeStorage(GLOBE_COLLAPSE_KEY, this.collapsed ? "1" : "0");
      this.syncControlButtons();
      if (this.collapsed) {
        this.syncAnimationState();
      } else {
        if (!this.globeInstance && !this.cobeEngine && !this.loadingRealistic) {
          this.initActiveRenderer();
        } else {
          window.requestAnimationFrame(() => {
            this.handleResize();
            this.syncAnimationState();
          });
        }
      }
    }

    setAutoSpin(next) {
      this.autoSpin = Boolean(next);
      writeStorage(GLOBE_SPIN_KEY, this.autoSpin ? "1" : "0");
      this.syncControlButtons();
      this.syncAnimationState();
    }

    setStyleMode(mode) {
      if (!VALID_STYLES.has(mode) || mode === this.styleMode) return;
      const prev = this.styleMode;
      this.styleMode = mode;
      writeStorage(GLOBE_STYLE_KEY, mode);
      this.syncControlButtons();

      // Switching between day and night on Globe.gl only swaps textures smoothly without recreating WebGL
      if ((prev === "day" || prev === "night") && (mode === "day" || mode === "night") && this.globeInstance) {
        this.applyRealisticTheme();
        return;
      }

      this.destroyRenderers();
      if (!this.collapsed && isDashboardHomeRoute()) {
        this.initActiveRenderer();
      }
    }

    resetView() {
      this.selectedCode = null;
      this.focusCoord = { lat: DEFAULT_VIEW.lat, lng: DEFAULT_VIEW.lng };
      this.updateCoordsHud(DEFAULT_VIEW.lat, DEFAULT_VIEW.lng);
      this.renderSidebar();

      if (this.globeInstance) {
        this.globeInstance.pointOfView(DEFAULT_VIEW, 650);
      }
      if (this.cobeEngine) {
        this.cobeTargetPhi = this.lngToCobePhi(DEFAULT_VIEW.lng);
        this.cobeTargetTheta = this.latToCobeTheta(DEFAULT_VIEW.lat);
      }
    }

    selectRegion(code) {
      if (!code || code === this.selectedCode) {
        this.selectedCode = null;
        this.renderSidebar();
        this.refreshGlobeData();
        return;
      }
      const cluster = this.clusters.find((c) => c.code === code);
      if (!cluster) return;

      this.selectedCode = code;
      this.focusCoord = { lat: cluster.lat, lng: cluster.lng };
      this.updateCoordsHud(cluster.lat, cluster.lng);
      this.renderSidebar();
      this.refreshGlobeData();

      if (this.globeInstance) {
        this.globeInstance.pointOfView({ lat: cluster.lat, lng: cluster.lng, altitude: 1.62 }, 700);
      }
      if (this.cobeEngine) {
        this.cobeTargetPhi = this.lngToCobePhi(cluster.lng);
        this.cobeTargetTheta = this.latToCobeTheta(cluster.lat);
      }
    }

    triggerNativeRegionFilter(code) {
      if (!code) return;
      const chips = Array.from(document.querySelectorAll(".home-region-chip"));
      const target = chips.find((el) => {
        const txt = (el.textContent || "").trim().toUpperCase();
        return txt.startsWith(code.toUpperCase());
      });
      if (target) {
        target.click();
        const bar = document.querySelector(".home-region-bar");
        if (bar) {
          bar.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }
    }

    updateCoordsHud(lat, lng) {
      const el = this.wrapEl && this.wrapEl.querySelector(".le-globe-hud-coords");
      if (el) el.textContent = formatCoordText(lat, lng);
    }

    updateRouteVisibility() {
      if (!this.wrapEl) return;
      const onHome = isDashboardHomeRoute();
      this.wrapEl.classList.toggle("is-route-hidden", !onHome);
      if (onHome && !this.collapsed && !this.globeInstance && !this.cobeEngine && !this.loadingRealistic) {
        this.initActiveRenderer();
      }
      this.syncAnimationState();
    }

    shouldAnimate() {
      return isDashboardHomeRoute() && !this.collapsed && this.inViewport && !document.hidden;
    }

    syncAnimationState() {
      const active = this.shouldAnimate();

      if (this.globeInstance) {
        try {
          const ctrl = this.globeInstance.controls();
          if (ctrl) {
            ctrl.autoRotate = active && this.autoSpin && !this.selectedCode;
            ctrl.autoRotateSpeed = 0.85;
            ctrl.enableDamping = true;
            ctrl.enableZoom = false;
            ctrl.enablePan = false;
            ctrl.rotateSpeed = 0.55;
          }
          if (active) this.globeInstance.resumeAnimation();
          else this.globeInstance.pauseAnimation();
        } catch {}
      }

      if (this.cobeEngine) {
        if (active && !this.cobeRaf) {
          this.startCobeLoop();
        } else if (!active && this.cobeRaf) {
          cancelAnimationFrame(this.cobeRaf);
          this.cobeRaf = null;
        }
      }
    }

    getHostSize() {
      if (!this.hostEl) return { width: 340, height: 320 };
      const r = this.hostEl.getBoundingClientRect();
      return {
        width: Math.max(240, Math.round(r.width || this.hostEl.clientWidth || 340)),
        height: Math.max(240, Math.round(r.height || this.hostEl.clientHeight || 320)),
      };
    }

    handleResize() {
      if (this.collapsed) return;
      const { width, height } = this.getHostSize();
      if (this.globeInstance) {
        this.globeInstance.width(width).height(height);
      }
      if (this.cobeEngine) {
        this.cobeEngine.update({ width, height });
        this.layoutCobeLabels();
      }
    }

    setLoadingVisible(show) {
      const el = this.wrapEl && this.wrapEl.querySelector(".le-globe-loading");
      if (el) el.classList.toggle("is-visible", Boolean(show));
    }

    destroyRenderers() {
      this.initToken++;
      this.loadingRealistic = false;

      if (this.cobeRaf) {
        cancelAnimationFrame(this.cobeRaf);
        this.cobeRaf = null;
      }
      if (this.cobeEngine) {
        this.cobeEngine.destroy();
        this.cobeEngine = null;
      }
      this.cobeCanvas = null;
      this.cobeOverlay = null;
      this.cobeLabels.clear();

      if (this.globeInstance) {
        try {
          this.globeInstance.pauseAnimation();
          if (typeof this.globeInstance._destructor === "function") {
            this.globeInstance._destructor();
          }
        } catch {}
        this.globeInstance = null;
      }
      this.globeMaterial = null;
      if (this.waterTex) {
        try {
          this.waterTex.dispose();
        } catch {}
        this.waterTex = null;
      }

      if (this.hostEl) {
        this.hostEl.replaceChildren();
      }
    }

    async initActiveRenderer() {
      if (!this.hostEl || this.collapsed || !isDashboardHomeRoute()) return;
      if (this.styleMode === "holo") {
        this.initCobeRenderer();
      } else {
        await this.initRealisticRenderer();
      }
    }

    /* ---------------- Realistic Globe.gl Renderer ---------------- */
    buildArcData() {
      if (this.clusters.length <= 1) return [];
      const hub =
        this.clusters.find((c) => c.code === "CN") ||
        this.clusters.find((c) => c.code === "HK") ||
        this.clusters[0];
      if (!hub) return [];
      return this.clusters
        .filter((c) => c.code !== hub.code)
        .map((c) => ({
          startLat: hub.lat,
          startLng: hub.lng,
          endLat: c.lat,
          endLng: c.lng,
          status: c.status,
        }));
    }

    buildGlobeHtmlMarker(d) {
      const el = document.createElement("button");
      el.type = "button";
      el.className = `le-globe-pin is-${d.status}${d.code === this.selectedCode ? " is-selected" : ""}`;
      el.dataset.regionCode = d.code;
      el.title = `${d.name} (${d.code}) · 在线 ${d.online}/${d.total}`;
      el.innerHTML = `
        <img class="le-globe-pin-flag" src="${ASSET_BASE}/flags/${escapeHtml(d.code)}.svg" alt="${escapeHtml(d.code)}" decoding="async" />
        <span class="le-globe-pin-cnt">${d.online}/${d.total}</span>
      `;
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        this.selectRegion(d.code);
      });
      return el;
    }

    applyRealisticTheme() {
      if (!this.globeInstance) return;
      const isNight = this.styleMode === "night";
      const colors = this.getAccentColors();
      const texUrl = isNight
        ? `${ASSET_BASE}/textures/earth-night.jpg`
        : `${ASSET_BASE}/textures/earth-blue-marble.jpg`;

      this.globeInstance
        .globeImageUrl(texUrl)
        .pointColor((d) =>
          d.status === "online"
            ? colors.online
            : d.status === "partial"
            ? colors.partial
            : colors.offline
        )
        .ringColor((d) =>
          d.status === "online"
            ? colors.onlineRing
            : d.status === "partial"
            ? colors.partialRing
            : colors.offlineRing
        )
        .arcColor(() => colors.arc)
        .atmosphereColor(colors.atmosphere)
        .atmosphereAltitude(isNight ? 0.16 : 0.13);

      if (this.globeMaterial) {
        this.globeMaterial.bumpScale = isNight ? 0.028 : 0.035;
        this.globeMaterial.shininess = isNight ? 12 : 15;
        if (this.globeMaterial.emissive && this.globeMaterial.emissive.set) {
          this.globeMaterial.emissive.set(isNight ? 0x284266 : 0x243b55);
          this.globeMaterial.emissiveIntensity = isNight ? 0.64 : 0.28;
        }
        this.globeMaterial.needsUpdate = true;
      }
    }

    async initRealisticRenderer() {
      if (this.loadingRealistic || this.globeInstance || !this.hostEl) return;
      const myToken = ++this.initToken;
      this.loadingRealistic = true;
      this.setLoadingVisible(true);

      try {
        const { Globe, THREE } = await loadGlobeGlLibs();
        if (myToken !== this.initToken || !this.hostEl || this.collapsed) return;

        this.hostEl.replaceChildren();
        const { width, height } = this.getHostSize();
        const isNight = this.styleMode === "night";
        const colors = this.getAccentColors();

        const globe = new Globe(this.hostEl, {
          rendererConfig: { alpha: true, antialias: true, powerPreference: "high-performance" },
        })
          .width(width)
          .height(height)
          .backgroundColor("rgba(0,0,0,0)")
          .globeImageUrl(
            isNight
              ? `${ASSET_BASE}/textures/earth-night.jpg`
              : `${ASSET_BASE}/textures/earth-blue-marble.jpg`
          )
          .bumpImageUrl(`${ASSET_BASE}/textures/earth-topology.png`)
          .showAtmosphere(true)
          .atmosphereColor(colors.atmosphere)
          .atmosphereAltitude(isNight ? 0.16 : 0.13)
          .pointsData(this.clusters)
          .pointLat("lat")
          .pointLng("lng")
          .pointAltitude((d) => (d.code === this.selectedCode ? 0.07 : 0.022 + Math.min(d.total, 8) * 0.005))
          .pointRadius((d) => (d.code === this.selectedCode ? 0.42 : d.online > 0 ? 0.28 : 0.2))
          .pointColor((d) =>
            d.status === "online"
              ? colors.online
              : d.status === "partial"
              ? colors.partial
              : colors.offline
          )
          .pointsMerge(false)
          .pointsTransitionDuration(450)
          .ringsData(this.clusters)
          .ringLat("lat")
          .ringLng("lng")
          .ringColor((d) =>
            d.status === "online"
              ? colors.onlineRing
              : d.status === "partial"
              ? colors.partialRing
              : colors.offlineRing
          )
          .ringMaxRadius((d) => (d.code === this.selectedCode ? 4.2 : 2.3))
          .ringPropagationSpeed(1.1)
          .ringRepeatPeriod(2000)
          .arcsData(this.buildArcData())
          .arcStartLat("startLat")
          .arcStartLng("startLng")
          .arcEndLat("endLat")
          .arcEndLng("endLng")
          .arcColor(() => colors.arc)
          .arcAltitudeAutoScale(0.32)
          .arcStroke(0.45)
          .arcDashLength(0.42)
          .arcDashGap(0.24)
          .arcDashAnimateTime(2600)
          .htmlElementsData(this.clusters)
          .htmlLat("lat")
          .htmlLng("lng")
          .htmlAltitude(0.03)
          .htmlElement((d) => this.buildGlobeHtmlMarker(d))
          .htmlElementVisibilityModifier((el, isVis) => {
            el.style.opacity = isVis ? "1" : "0";
            el.style.pointerEvents = isVis ? "auto" : "none";
          })
          .htmlTransitionDuration(350);

        const renderer = globe.renderer();
        if (renderer) {
          renderer.setClearColor(0x000000, 0);
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.domElement.style.background = "transparent";
        }

        const mat = globe.globeMaterial();
        if (mat && "shininess" in mat) {
          this.globeMaterial = mat;
          if (THREE && THREE.TextureLoader) {
            this.waterTex = new THREE.TextureLoader().load(
              `${ASSET_BASE}/textures/earth-water.png`,
              () => {
                if (this.globeMaterial) {
                  this.globeMaterial.specularMap = this.waterTex;
                  this.globeMaterial.needsUpdate = true;
                }
              }
            );
            if (THREE.Color) {
              mat.specular = new THREE.Color(0x4b6a8a);
            }
          }
        }

        if (THREE && THREE.AmbientLight && THREE.DirectionalLight) {
          const d1 = new THREE.DirectionalLight(0xffffff, 1.35);
          d1.position.set(1.4, 1.1, 1.5);
          const d2 = new THREE.DirectionalLight(0xdbeafe, 0.72);
          d2.position.set(-1.3, 0.25, 1.1);
          const d3 = new THREE.DirectionalLight(0xe0f2fe, 0.52);
          d3.position.set(-0.9, -0.8, -1.2);
          globe.lights([new THREE.AmbientLight(0xffffff, 2.35), d1, d2, d3]);
        }

        this.globeInstance = globe;
        this.applyRealisticTheme();
        globe.pointOfView(
          this.selectedCode
            ? { lat: this.focusCoord.lat, lng: this.focusCoord.lng, altitude: 1.62 }
            : DEFAULT_VIEW,
          0
        );
        this.syncAnimationState();
      } catch (err) {
        console.warn("[InkEndfield Globe] Falling back to Cobe holographic engine:", err);
        if (myToken === this.initToken) {
          this.styleMode = "holo";
          this.syncControlButtons();
          this.initCobeRenderer();
        }
      } finally {
        this.loadingRealistic = false;
        this.setLoadingVisible(false);
      }
    }

    /* ---------------- Cobe Holographic Dot-Matrix Renderer ---------------- */
    getCobeMarkersAndArcs() {
      const colors = this.getAccentColors();
      const markers = this.clusters.map((c) => ({
        location: [c.lat, c.lng],
        size: c.code === this.selectedCode ? 0.085 : 0.055,
        color:
          c.status === "online"
            ? colors.cobeMarkerOnline
            : c.status === "partial"
            ? colors.cobeMarkerPartial
            : colors.cobeMarkerOffline,
      }));
      const arcs = this.buildArcData().map((a) => ({
        from: [a.startLat, a.startLng],
        to: [a.endLat, a.endLng],
        color: colors.cobeArc,
      }));
      return { markers, arcs, colors };
    }

    initCobeRenderer() {
      if (!this.hostEl || this.cobeEngine) return;
      this.hostEl.replaceChildren();
      this.setLoadingVisible(false);

      const canvas = document.createElement("canvas");
      canvas.className = "le-cobe-canvas";
      const overlay = document.createElement("div");
      overlay.className = "le-cobe-overlay";
      this.hostEl.append(canvas, overlay);

      this.cobeCanvas = canvas;
      this.cobeOverlay = overlay;
      this.cobeLabels.clear();

      if (this.selectedCode && this.focusCoord) {
        this.cobePhi = this.lngToCobePhi(this.focusCoord.lng);
        this.cobeTargetPhi = this.cobePhi;
        this.cobeTheta = this.latToCobeTheta(this.focusCoord.lat);
        this.cobeTargetTheta = this.cobeTheta;
      }

      const { width, height } = this.getHostSize();
      const { markers, arcs, colors } = this.getCobeMarkersAndArcs();

      this.cobeEngine = createCobeEngine(canvas, {
        devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        width,
        height,
        phi: this.cobePhi,
        theta: this.cobeTheta,
        dark: 1,
        diffuse: 0.72,
        mapSamples: 18000,
        mapBrightness: 8.5,
        mapBaseBrightness: 0.07,
        baseColor: colors.cobeBase,
        glowColor: colors.cobeGlow,
        markerColor: colors.cobeMarkerOnline,
        arcColor: colors.cobeArc,
        scale: 1.04,
        markers,
        arcs,
      });

      canvas.addEventListener("pointerdown", (e) => {
        this.cobeDragging = true;
        this.cobeDragX = e.clientX;
        this.cobeDragY = e.clientY;
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!this.cobeDragging) return;
        const dx = e.clientX - this.cobeDragX;
        const dy = e.clientY - this.cobeDragY;
        this.cobeDragX = e.clientX;
        this.cobeDragY = e.clientY;
        this.cobeTargetPhi += dx / 180;
        this.cobeTargetTheta = Math.max(-0.62, Math.min(0.68, this.cobeTargetTheta + dy / 260));
      });
      const stopDrag = (e) => {
        this.cobeDragging = false;
        if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      };
      canvas.addEventListener("pointerup", stopDrag);
      canvas.addEventListener("pointercancel", stopDrag);

      this.rebuildCobeLabels();
      this.layoutCobeLabels();
      this.syncAnimationState();
    }

    rebuildCobeLabels() {
      if (!this.cobeOverlay) return;
      this.cobeOverlay.replaceChildren();
      this.cobeLabels.clear();
      this.clusters.forEach((c) => {
        const el = this.buildGlobeHtmlMarker(c);
        el.classList.add("le-cobe-pin");
        this.cobeOverlay.appendChild(el);
        this.cobeLabels.set(c.code, el);
      });
    }

    layoutCobeLabels() {
      if (!this.cobeOverlay || !this.hostEl) return;
      const { width, height } = this.getHostSize();
      const radius = Math.min(width, height) * 0.5 * 0.84;
      const cx = width * 0.5;
      const cy = height * 0.5;

      this.clusters.forEach((c) => {
        const el = this.cobeLabels.get(c.code);
        if (!el) return;
        const latR = (c.lat * Math.PI) / 180;
        const lngR = (c.lng * Math.PI) / 180;
        const b = lngR + this.cobePhi + Math.PI / 2;
        const sx = Math.cos(latR) * Math.sin(b);
        const sy = Math.sin(latR) * Math.cos(this.cobeTheta) - Math.cos(latR) * Math.cos(b) * Math.sin(this.cobeTheta);
        const sz = Math.sin(latR) * Math.sin(this.cobeTheta) + Math.cos(latR) * Math.cos(b) * Math.cos(this.cobeTheta);
        const vis = sz > -0.06;
        const px = (cx + sx * radius).toFixed(1);
        const py = (cy - sy * radius).toFixed(1);
        el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -108%)`;
        el.style.opacity = vis ? "1" : "0";
        el.style.pointerEvents = vis ? "auto" : "none";
      });
    }

    startCobeLoop() {
      const tick = () => {
        this.cobeRaf = null;
        if (!this.cobeEngine || !this.shouldAnimate()) return;
        if (!this.cobeDragging && this.autoSpin && !this.selectedCode) {
          this.cobeTargetPhi += 0.0024;
        }
        const diffPhi = this.cobeTargetPhi - this.cobePhi;
        const diffTheta = this.cobeTargetTheta - this.cobeTheta;
        this.cobePhi += diffPhi * 0.14;
        this.cobeTheta += diffTheta * 0.14;
        this.cobeEngine.update({ phi: this.cobePhi, theta: this.cobeTheta });
        this.layoutCobeLabels();
        this.cobeRaf = requestAnimationFrame(tick);
      };
      this.cobeRaf = requestAnimationFrame(tick);
    }

    refreshGlobeData() {
      if (this.globeInstance) {
        this.globeInstance
          .pointsData(this.clusters)
          .ringsData(this.clusters)
          .arcsData(this.buildArcData())
          .htmlElementsData(this.clusters);
      }
      if (this.cobeEngine) {
        const { markers, arcs, colors } = this.getCobeMarkersAndArcs();
        this.cobeEngine.update({
          markers,
          arcs,
          baseColor: colors.cobeBase,
          glowColor: colors.cobeGlow,
          markerColor: colors.cobeMarkerOnline,
          arcColor: colors.cobeArc,
        });
        this.rebuildCobeLabels();
        this.layoutCobeLabels();
      }
    }

    onThemeChange() {
      if (this.globeInstance) {
        this.applyRealisticTheme();
      }
      if (this.cobeEngine) {
        this.refreshGlobeData();
      }
    }

    /* ---------------- Data Fetching & Aggregation ---------------- */
    async fetchMeta() {
      if (this.metaFetching) return;
      this.metaFetching = true;
      try {
        const res = await fetch("/api/nodes", { credentials: "same-origin" });
        if (!res.ok) return;
        const json = await res.json();
        const list = Array.isArray(json && json.data) ? json.data : Array.isArray(json) ? json : [];
        this.nodesMeta = list;
        this.recomputeClusters();
      } catch {}
      finally {
        this.metaFetching = false;
      }
    }

    async fetchStatus() {
      if (this.statusFetching) return;
      this.statusFetching = true;
      try {
        const res = await fetch("/api/rpc2", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: ++this.rpcReqId,
            method: "common:getNodesLatestStatus",
            params: {},
          }),
        });
        if (!res.ok) return;
        const json = await res.json();
        const mapObj = json && json.result && typeof json.result === "object" ? json.result : null;
        if (!mapObj) return;
        this.statusByUuid.clear();
        Object.keys(mapObj).forEach((uuid) => {
          const st = mapObj[uuid];
          if (!st || typeof st !== "object") return;
          this.statusByUuid.set(uuid, {
            online: st.online === true,
            cpu: Number(st.cpu) || 0,
            ram: Number(st.ram) || 0,
            ramTotal: Number(st.ram_total) || 0,
            netIn: Number(st.net_in) || 0,
            netOut: Number(st.net_out) || 0,
          });
        });
        this.recomputeClusters();
      } catch {}
      finally {
        this.statusFetching = false;
      }
    }

    recomputeClusters() {
      const byCode = new Map();
      const continents = new Set();
      let totalNodes = 0;
      let onlineNodes = 0;
      let totalUp = 0;
      let totalDown = 0;

      this.nodesMeta.forEach((n) => {
        if (!n || !n.uuid) return;
        totalNodes++;
        const st = this.statusByUuid.get(n.uuid);
        const isOnline = st ? st.online : false;
        if (isOnline) {
          onlineNodes++;
          totalUp += st.netOut;
          totalDown += st.netIn;
        }

        const code = parseRegionCode(n.region);
        if (!code) return;
        const geo = COUNTRY_GEO[code];
        if (!geo) return;

        continents.add(geo[3]);
        let entry = byCode.get(code);
        if (!entry) {
          entry = {
            code,
            lat: geo[0],
            lng: geo[1],
            name: geo[2],
            continent: geo[3],
            total: 0,
            online: 0,
            offline: 0,
            netUp: 0,
            netDown: 0,
            nodes: [],
            status: "offline",
          };
          byCode.set(code, entry);
        }

        entry.total++;
        if (isOnline) {
          entry.online++;
          entry.netUp += st.netOut;
          entry.netDown += st.netIn;
        } else {
          entry.offline++;
        }

        entry.nodes.push({
          uuid: n.uuid,
          name: n.name || n.uuid.slice(0, 8),
          online: isOnline,
          cpu: st ? st.cpu : 0,
          netUp: st ? st.netOut : 0,
          netDown: st ? st.netIn : 0,
        });
      });

      const list = Array.from(byCode.values())
        .map((c) => {
          c.status = c.online === c.total ? "online" : c.online > 0 ? "partial" : "offline";
          c.nodes.sort((a, b) => Number(b.online) - Number(a.online) || a.name.localeCompare(b.name, "zh-CN"));
          return c;
        })
        .sort((a, b) => b.total - a.total || b.online - a.online || a.code.localeCompare(b.code));

      this.clusters = list;
      this.summary = {
        totalNodes,
        onlineNodes,
        regionsCount: list.length,
        continents: Array.from(continents),
        totalUp,
        totalDown,
      };

      this.renderSidebar();

      // Only push geometry/HTML updates to WebGL when cluster topology or status counts changed
      const sig =
        list.map((c) => `${c.code}:${c.online}/${c.total}:${c.status}`).join("|") +
        `#${this.selectedCode || ""}`;
      if (sig !== this.lastClusterSig) {
        this.lastClusterSig = sig;
        this.refreshGlobeData();
      }
    }

    renderSidebar() {
      if (!this.wrapEl || !this.summary) return;
      const s = this.summary;
      const pct = s.totalNodes > 0 ? Math.round((s.onlineNodes / s.totalNodes) * 100) : 0;

      // KPIs
      const kReg = this.wrapEl.querySelector('[data-kpi="regions"]');
      const kOn = this.wrapEl.querySelector('[data-kpi="online"]');
      const kCont = this.wrapEl.querySelector('[data-kpi="continents"]');
      const kBw = this.wrapEl.querySelector('[data-kpi="bandwidth"]');

      if (kReg) kReg.innerHTML = `${s.regionsCount} <small>个国家/地区</small>`;
      if (kOn) {
        const cls = pct === 100 ? "is-good" : pct >= 70 ? "is-warn" : "is-bad";
        kOn.innerHTML = `<span class="${cls}">${s.onlineNodes}/${s.totalNodes}</span> <small>${pct}%</small>`;
      }
      if (kCont) {
        const names = s.continents.map((c) => CONTINENT_ZH[c] || c).join("·") || "--";
        kCont.innerHTML = `${s.continents.length} <small>${escapeHtml(names)}</small>`;
      }
      if (kBw) {
        kBw.innerHTML = `<span class="bw-up">↑${escapeHtml(formatSpeed(s.totalUp))}</span><span class="bw-down">↓${escapeHtml(formatSpeed(s.totalDown))}</span>`;
      }

      // Collapsed strip summary
      const colSum = this.wrapEl.querySelector(".le-globe-collapsed-summary");
      if (colSum) {
        colSum.textContent = `已点亮 ${s.regionsCount} 个地区 · ${s.onlineNodes}/${s.totalNodes} 探针在线 (${pct}%)`;
      }
      const colPills = this.wrapEl.querySelector(".le-globe-collapsed-pills");
      if (colPills) {
        colPills.innerHTML = this.clusters
          .map(
            (c) => `
            <button type="button" class="le-globe-mini-pill is-${c.status}" data-region-code="${escapeHtml(c.code)}" title="${escapeHtml(c.name)}：在线 ${c.online}/${c.total}">
              <img src="${ASSET_BASE}/flags/${escapeHtml(c.code)}.svg" alt="${escapeHtml(c.code)}" />
              <span>${escapeHtml(c.code)}</span>
              <b>${c.online}/${c.total}</b>
            </button>`
          )
          .join("");
      }

      // Region Matrix Grid
      const grid = this.wrapEl.querySelector(".le-globe-region-grid");
      if (grid) {
        if (this.clusters.length === 0) {
          grid.innerHTML = `<div class="le-globe-empty">暂无可定位的地区节点</div>`;
        } else {
          grid.innerHTML = this.clusters
            .map((c) => {
              const active = c.code === this.selectedCode;
              const ratio = c.total > 0 ? Math.round((c.online / c.total) * 100) : 0;
              return `
                <button type="button" role="listitem" class="le-globe-region-item is-${c.status}${active ? " is-active" : ""}" data-region-code="${escapeHtml(c.code)}" title="点击定位至 ${escapeHtml(c.name)} (${c.code}) · 在线 ${c.online}/${c.total}">
                  <div class="le-gr-top">
                    <span class="le-gr-id">
                      <img class="le-gr-flag" src="${ASSET_BASE}/flags/${escapeHtml(c.code)}.svg" alt="${escapeHtml(c.code)}" />
                      <span class="le-gr-name">${escapeHtml(c.name)}</span>
                      <span class="le-gr-iso">${escapeHtml(c.code)}</span>
                    </span>
                    <span class="le-gr-count">
                      <i class="le-gr-dot"></i>
                      <b>${c.online}</b>/${c.total}
                    </span>
                  </div>
                  <div class="le-gr-bar"><span style="width:${ratio}%"></span></div>
                  <div class="le-gr-foot">
                    <span>↑${escapeHtml(formatSpeed(c.netUp))}</span>
                    <span>↓${escapeHtml(formatSpeed(c.netDown))}</span>
                  </div>
                </button>`;
            })
            .join("");
        }
      }

      // Selected Region Detail Drawer
      const detail = this.wrapEl.querySelector(".le-globe-detail-box");
      if (detail) {
        const sel = this.selectedCode ? this.clusters.find((c) => c.code === this.selectedCode) : null;
        if (!sel) {
          detail.dataset.state = "idle";
          detail.innerHTML = `
            <div class="le-globe-detail-hint">
              <span>点击左侧地球国旗或上方地区卡，聚焦该区域探针点亮明细 · 拖拽地球可 360° 巡航</span>
            </div>`;
        } else {
          detail.dataset.state = "open";
          const nodesHtml = sel.nodes
            .map(
              (n) => `
              <a class="le-gd-node is-${n.online ? "online" : "offline"}" href="/instance/${encodeURIComponent(n.uuid)}" title="进入 ${escapeHtml(n.name)} 详情页">
                <i class="le-gd-dot"></i>
                <span class="le-gd-name">${escapeHtml(n.name)}</span>
                <span class="le-gd-meta">${n.online ? `CPU ${n.cpu.toFixed(0)}%` : "离线"}</span>
              </a>`
            )
            .join("");
          detail.innerHTML = `
            <div class="le-gd-head">
              <div class="le-gd-title">
                <img src="${ASSET_BASE}/flags/${escapeHtml(sel.code)}.svg" alt="${escapeHtml(sel.code)}" />
                <strong>${escapeHtml(sel.name)} (${escapeHtml(sel.code)})</strong>
                <span class="le-gd-stat">点亮 ${sel.online}/${sel.total}</span>
              </div>
              <div class="le-gd-actions">
                <button type="button" class="le-gd-btn" data-action="filter-list" data-region-code="${escapeHtml(sel.code)}" title="在下方节点列表筛选此地区">筛选列表 ↘</button>
                <button type="button" class="le-gd-btn is-ghost" data-action="clear-select" title="取消地区聚焦">全部</button>
              </div>
            </div>
            <div class="le-gd-nodes">${nodesHtml}</div>
          `;
        }
      }
    }

    start() {
      this.mount();
      this.fetchMeta();
      this.fetchStatus();

      // Watch theme/scene attribute changes on <html>
      const attrObs = new MutationObserver(() => this.onThemeChange());
      attrObs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-le-bg", "data-ef-scene"],
      });

      // Hook route changes (SPA navigation)
      const syncRoute = () => {
        this.mount();
        this.updateRouteVisibility();
      };
      const origPush = history.pushState;
      const origReplace = history.replaceState;
      history.pushState = function (...args) {
        const ret = origPush.apply(this, args);
        syncRoute();
        return ret;
      };
      history.replaceState = function (...args) {
        const ret = origReplace.apply(this, args);
        syncRoute();
        return ret;
      };
      window.addEventListener("popstate", syncRoute);

      window.setInterval(() => {
        if (!document.hidden && isDashboardHomeRoute()) {
          this.fetchStatus();
        }
      }, NODE_STATUS_POLL_MS);

      window.setInterval(() => {
        if (!document.hidden && isDashboardHomeRoute()) {
          this.fetchMeta();
        }
      }, NODE_META_POLL_MS);
    }
  }

  function boot() {
    if (window.__LE_GLOBAL_GLOBE__) return;
    const ctrl = new EndfieldGlobalGlobe();
    window.__LE_GLOBAL_GLOBE__ = ctrl;
    // Wait a microtask so lumina-endfield.js mounts .le-ef-hero-wrap first, keeping Hero above Globe
    window.setTimeout(() => ctrl.start(), 60);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
