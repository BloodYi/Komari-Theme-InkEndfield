/* China-centred ink world map. Drag, wheel, pinch, buttons and arrow keys all move it.
 * Land comes from two layers: a soft ink wash (raster) and crisp coast / border lines (vector), so it stays sharp when zoomed.
 * Nodes sit at the city found in their name, falling back to the centre of their region. */
(() => {
  "use strict";

  const COLLAPSE_KEY = "le:globe-collapsed"; // same key as the old globe, so a folded panel stays folded
  const ASSETS = "/assets/ink/";
  const META_POLL_MS = 60000;
  const STATUS_POLL_MS = 5000;

  /* ---------- Places ---------- */

  // code: lat, lng, name
  const REGIONS = parseTable(
    `CN 35.9 104.2 中国;HK 22.32 114.17 香港;MO 22.2 113.54 澳门;TW 23.7 120.96 台湾;JP 36.2 138.25 日本;KR 36.4 127.8 韩国;KP 40.3 127.5 朝鲜;MN 46.9 103.8 蒙古;SG 1.35 103.82 新加坡;MY 4.2 102 马来西亚;TH 15.9 101 泰国;VN 16 107.8 越南;PH 12.9 121.8 菲律宾;ID -2 113.9 印尼;MM 21.9 96 缅甸;KH 12.6 105 柬埔寨;LA 19.9 102.5 老挝;BN 4.5 114.7 文莱;IN 21 79 印度;BD 23.7 90.4 孟加拉国;PK 30.4 69.3 巴基斯坦;LK 7.9 80.8 斯里兰卡;NP 28.4 84.1 尼泊尔;MV 3.2 73.2 马尔代夫;KZ 48 66.9 哈萨克斯坦;UZ 41.4 64.6 乌兹别克斯坦;KG 41.2 74.8 吉尔吉斯斯坦;TJ 38.9 71.3 塔吉克斯坦;TM 39 59.6 土库曼斯坦;AF 33.9 67.7 阿富汗;AE 23.4 53.8 阿联酋;SA 23.9 45.1 沙特;QA 25.4 51.2 卡塔尔;KW 29.3 47.5 科威特;OM 21.5 56 阿曼;BH 25.9 50.6 巴林;IL 31 34.9 以色列;JO 30.6 36.2 约旦;LB 33.9 35.9 黎巴嫩;IQ 33.2 43.7 伊拉克;IR 32.4 53.7 伊朗;TR 39 35.2 土耳其;CY 35.1 33.4 塞浦路斯;GE 42.3 43.4 格鲁吉亚;AM 40.1 45 亚美尼亚;AZ 40.1 47.6 阿塞拜疆;GB 52.8 -1.6 英国;FR 46.6 2.4 法国;DE 51.2 10.4 德国;NL 52.2 5.3 荷兰;BE 50.6 4.6 比利时;LU 49.8 6.1 卢森堡;CH 46.8 8.2 瑞士;AT 47.6 14.1 奥地利;IE 53.4 -8 爱尔兰;IT 42.8 12.6 意大利;ES 40.3 -3.7 西班牙;PT 39.6 -8 葡萄牙;GR 39.1 22 希腊;SE 62 15 瑞典;NO 61 9 挪威;DK 56 9.5 丹麦;FI 63 26 芬兰;IS 65 -18.6 冰岛;RU 58 60 俄罗斯;UA 48.4 31.2 乌克兰;BY 53.7 28 白俄罗斯;MD 47.2 28.5 摩尔多瓦;PL 52 19.3 波兰;CZ 49.8 15.5 捷克;SK 48.7 19.7 斯洛伐克;HU 47.2 19.4 匈牙利;RO 45.9 25 罗马尼亚;BG 42.7 25.3 保加利亚;HR 45.4 16.4 克罗地亚;SI 46.1 14.8 斯洛文尼亚;RS 44.2 20.9 塞尔维亚;BA 44.2 17.8 波黑;ME 42.8 19.2 黑山;AL 41.1 20 阿尔巴尼亚;MK 41.6 21.7 北马其顿;LT 55.3 23.9 立陶宛;LV 56.9 24.9 拉脱维亚;EE 58.7 25.5 爱沙尼亚;MT 35.9 14.4 马耳他;MC 43.7 7.4 摩纳哥;LI 47.2 9.6 列支敦士登;AD 42.5 1.5 安道尔;US 39.5 -98.4 美国;CA 55 -100 加拿大;MX 23.6 -102.5 墨西哥;GL 72 -41 格陵兰;PR 18.2 -66.5 波多黎各;PA 8.5 -80.1 巴拿马;CR 9.8 -84 哥斯达黎加;BR -11 -52 巴西;AR -36 -64.5 阿根廷;CL -32 -71 智利;CO 4 -73 哥伦比亚;PE -9.5 -75 秘鲁;VE 7 -66 委内瑞拉;EC -1.4 -78.4 厄瓜多尔;UY -32.8 -56 乌拉圭;PY -23.4 -58.4 巴拉圭;BO -16.7 -64.7 玻利维亚;AU -25.5 134.4 澳大利亚;NZ -41.8 172.8 新西兰;GU 13.4 144.8 关岛;FJ -17.8 178 斐济;ZA -29 25 南非;EG 26.6 30 埃及;NG 9.6 8.1 尼日利亚;KE .5 37.9 肯尼亚;MA 31.9 -6.9 摩洛哥;DZ 28.2 2.6 阿尔及利亚;TN 34.1 9.6 突尼斯;ET 8.6 39.6 埃塞俄比亚;GH 7.9 -1.2 加纳;MU -20.3 57.6 毛里求斯;SC -4.7 55.5 塞舌尔`,
    (code, lat, lng, name) => [code, { code, lat: +lat, lng: +lng, name }]
  );

  // region: city lat lng [aliases…]
  const CITIES = `CN:北京 39.9 116.4 beijing pek bjs;上海 31.23 121.47 shanghai sha pvg;广州 23.13 113.26 guangzhou can;深圳 22.54 114.06 shenzhen szx;杭州 30.27 120.16 hangzhou hgh;南京 32.06 118.8 nanjing nkg;苏州 31.3 120.6;无锡 31.57 120.3;常州 31.81 119.97;扬州 32.39 119.42;镇江 32.2 119.45;徐州 34.26 117.19;宿迁 33.96 118.28;成都 30.57 104.07 chengdu ctu;重庆 29.56 106.55 chongqing ckg;武汉 30.59 114.31 wuhan;西安 34.34 108.94;郑州 34.75 113.63;洛阳 34.62 112.45;长沙 28.23 112.94;合肥 31.82 117.23;芜湖 31.35 118.43;济南 36.65 117.12;青岛 36.07 120.38 qingdao;烟台 37.46 121.45;潍坊 36.71 119.16;临沂 35.1 118.36;枣庄 34.81 117.32;天津 39.08 117.2;石家庄 38.04 114.51;张家口 40.77 114.89;太原 37.87 112.55;沈阳 41.8 123.43;大连 38.91 121.61;长春 43.82 125.32;哈尔滨 45.8 126.53;福州 26.07 119.3;厦门 24.48 118.09;泉州 24.87 118.68;宁波 29.87 121.54;温州 28 120.7;金华 29.08 119.65;嘉兴 30.75 120.76;绍兴 30 120.58;台州 28.66 121.42;南昌 28.68 115.86;昆明 24.88 102.83;贵阳 26.65 106.63;南宁 22.82 108.37;海口 20.04 110.2;兰州 36.06 103.83;西宁 36.62 101.78;银川 38.49 106.23;中卫 37.5 105.19;乌鲁木齐 43.83 87.62;呼和浩特 40.84 111.75 huhehaote;乌兰察布 40.99 113.13;拉萨 29.65 91.17;佛山 23.02 113.12;东莞 23.02 113.75;珠海 22.27 113.58;惠州 23.11 114.42;十堰 32.63 110.8;襄阳 32.01 112.12;宜昌 30.69 111.29;香港 22.32 114.17 hongkong hkg;台北 25.03 121.57 taipei
HK:香港 22.32 114.17 hongkong hkg hk
MO:澳门 22.2 113.54 macau
TW:台北 25.03 121.57 taipei tpe;新北 25.01 121.47;桃园 24.99 121.3;新竹 24.81 120.97;台中 24.15 120.67 taichung;彰化 24.08 120.54 changhua;台南 23 120.2;高雄 22.63 120.3 kaohsiung
JP:东京 35.68 139.69 tokyo tyo nrt hnd;大阪 34.69 135.5 osaka osa kix;埼玉 35.86 139.65 saitama;千叶 35.61 140.12;横滨 35.44 139.64;名古屋 35.18 136.91;京都 35.01 135.77;福冈 33.59 130.4;石狩 43.17 141.32;札幌 43.06 141.35;冲绳 26.21 127.68
KR:首尔 37.57 126.98 seoul sel icn;春川 37.88 127.73 chuncheon;仁川 37.46 126.71;釜山 35.18 129.08 busan
SG:新加坡 1.35 103.82 singapore sin sgp
MY:吉隆坡 3.14 101.69 kuala kul;新山 1.49 103.74 johor;赛城 2.92 101.66 cyberjaya
TH:曼谷 13.76 100.5 bangkok bkk
VN:河内 21.03 105.85 hanoi han;胡志明 10.82 106.63 hochiminh saigon sgn;岘港 16.05 108.2
PH:马尼拉 14.6 120.98 manila mnl;宿务 10.32 123.89 cebu
ID:雅加达 -6.21 106.85 jakarta cgk jkt;巴淡 1.05 104.03 batam;泗水 -7.26 112.75
IN:孟买 19.08 72.88 mumbai bom;德里 28.61 77.21 delhi del;班加罗尔 12.97 77.59 bangalore blr;海得拉巴 17.39 78.49 hyderabad;金奈 13.08 80.27 chennai;浦那 18.52 73.86
KZ:阿拉木图 43.24 76.89 almaty;阿斯塔纳 51.17 71.45
AE:迪拜 25.2 55.27 dubai dxb;阿布扎比 24.45 54.38;富查伊拉 25.13 56.33 fujairah
SA:利雅得 24.71 46.68 riyadh;吉达 21.49 39.19 jeddah;达曼 26.42 50.09 dammam
IL:特拉维夫 32.09 34.78 telaviv tlv;耶路撒冷 31.77 35.21
TR:伊斯坦布尔 41.01 28.98 istanbul ist;安卡拉 39.93 32.86
GB:伦敦 51.51 -.13 london lon lhr;考文垂 52.41 -1.51 coventry;曼彻斯特 53.48 -2.24 manchester man;加的夫 51.48 -3.18
FR:巴黎 48.86 2.35 paris par cdg;斯特拉斯堡 48.57 7.75 strasbourg sbg;格拉沃利讷 50.99 2.13 gravelines gra;鲁贝 50.69 3.18 roubaix rbx;马赛 43.3 5.37 marseille mrs
DE:法兰克福 50.11 8.68 frankfurt fra;杜塞尔多夫 51.23 6.78 dusseldorf dus;纽伦堡 49.45 11.08 nuremberg nbg;法尔肯施泰因 50.48 12.37 falkenstein fsn;柏林 52.52 13.4 berlin ber;慕尼黑 48.14 11.58 munich muc;汉堡 53.55 9.99 hamburg
NL:阿姆斯特丹 52.37 4.9 amsterdam ams;鹿特丹 51.92 4.48;埃因霍温 51.44 5.48 eindhoven
BE:布鲁塞尔 50.85 4.35 brussels
LU:卢森堡 49.61 6.13 luxembourg
CH:苏黎世 47.38 8.54 zurich zrh;日内瓦 46.2 6.14 geneva
AT:维也纳 48.21 16.37 vienna vie
IE:都柏林 53.35 -6.26 dublin dub
IT:米兰 45.46 9.19 milan mil mxp;罗马 41.9 12.5 rome;阿雷佐 43.46 11.88 arezzo
ES:马德里 40.42 -3.7 madrid mad;巴塞罗那 41.39 2.17 barcelona;瓦伦西亚 39.47 -.38
PT:里斯本 38.72 -9.14 lisbon lis
SE:斯德哥尔摩 59.33 18.07 stockholm sto arn
NO:奥斯陆 59.91 10.75 oslo;桑讷菲尤尔 59.13 10.22 sandefjord
DK:哥本哈根 55.68 12.57 copenhagen cph
FI:赫尔辛基 60.17 24.94 helsinki hel;哈米纳 60.57 27.2 hamina
RU:莫斯科 55.76 37.62 moscow mow dme;圣彼得堡 59.93 30.34 petersburg led;新西伯利亚 55.03 82.92 novosibirsk;伯力 48.48 135.07 哈巴罗夫斯克 khabarovsk khv;海参崴 43.12 131.89 vladivostok;叶卡捷琳堡 56.84 60.6
UA:基辅 50.45 30.52 kyiv kiev
PL:华沙 52.23 21.01 warsaw waw
CZ:布拉格 50.08 14.44 prague prg
HU:布达佩斯 47.5 19.04 budapest
RO:布加勒斯特 44.43 26.1 bucharest
BG:索非亚 42.7 23.32 sofia
LT:维尔纽斯 54.69 25.28 vilnius
LV:里加 56.95 24.11 riga
EE:塔林 59.44 24.75 tallinn
MD:基希讷乌 47.01 28.86 chisinau
US:洛杉矶 34.05 -118.24 losangeles lax;圣何塞 37.34 -121.89 sanjose sjc;圣克拉拉 37.35 -121.96 santaclara;弗里蒙特 37.55 -121.99 fremont;旧金山 37.77 -122.42 sanfrancisco sfo;圣地亚哥 32.72 -117.16 sandiego;西雅图 47.61 -122.33 seattle sea;波特兰 45.52 -122.68 portland pdx;希尔斯伯勒 45.52 -122.99 hillsboro;俄勒冈 45.84 -119.7 oregon;拉斯维加斯 36.17 -115.14 lasvegas las;凤凰城 33.45 -112.07 phoenix phx;盐湖城 40.76 -111.89 saltlake slc;丹佛 39.74 -104.99 denver den;达拉斯 32.78 -96.8 dallas dal dfw;休斯顿 29.76 -95.37 houston;堪萨斯 39.1 -94.58 kansas mci;芝加哥 41.88 -87.63 chicago chi ord;哥伦布 39.96 -83 columbus cmh;俄亥俄 39.96 -83 ohio;底特律 42.33 -83.05 detroit;布法罗 42.89 -78.88 水牛城 buffalo buf;纽约 40.71 -74.01 newyork nyc jfk ewr;新泽西 40.74 -74.17 newjersey;费城 39.95 -75.17 philadelphia;波士顿 42.36 -71.06 boston;阿什本 39.04 -77.49 ashburn iad;弗吉尼亚 39.04 -77.49 virginia;华盛顿 38.91 -77.04 washington;夏洛特 35.23 -80.84 charlotte;亚特兰大 33.75 -84.39 atlanta atl;迈阿密 25.76 -80.19 miami mia;檀香山 21.31 -157.86 夏威夷 honolulu;爱荷华 41.26 -95.86 iowa;南卡 33.2 -80.01
CA:多伦多 43.65 -79.38 toronto yyz tor;万锦 43.86 -79.34 markham;蒙特利尔 45.5 -73.57 montreal yul;博阿努瓦 45.32 -73.88 beauharnois bhs;温哥华 49.28 -123.12 vancouver yvr;卡尔加里 51.05 -114.07 calgary
MX:墨西哥城 19.43 -99.13 mexicocity;克雷塔罗 20.59 -100.39 queretaro
BR:圣保罗 -23.55 -46.63 saopaulo gru;里约 -22.91 -43.17;福塔莱萨 -3.73 -38.53
CL:圣地亚哥 -33.45 -70.67 santiago scl
AR:布宜诺斯艾利斯 -34.6 -58.38 buenosaires eze
CO:波哥大 4.71 -74.07 bogota
PE:利马 -12.05 -77.04 lima
AU:悉尼 -33.87 151.21 sydney syd;墨尔本 -37.81 144.96 melbourne mel;珀斯 -31.95 115.86 perth;布里斯班 -27.47 153.03 brisbane
NZ:奥克兰 -36.85 174.76 auckland akl
ZA:约翰内斯堡 -26.2 28.05 约堡 johannesburg jnb;开普敦 -33.92 18.42 capetown cpt
EG:开罗 30.04 31.24 cairo
NG:拉各斯 6.52 3.38 lagos
KE:内罗毕 -1.29 36.82 nairobi`
    .split("\n")
    .reduce((all, line) => {
      const code = line.slice(0, 2);
      all[code] = line
        .slice(3)
        .split(";")
        .map((s) => {
          const [name, lat, lng, ...alias] = s.split(" ");
          return { name, lat: +lat, lng: +lng, code, alias };
        });
      return all;
    }, {});

  // What a continent button shows: the lived-in part, widened if a node sits outside it. [west, east, south, north]
  const GEO = window.__LE_GEO__ || { order: [], continentOf: () => "" };
  const CONTINENT_VIEW = {
    亚洲: [88, 146, 6, 48],
    北美: [-126, -66, 18, 54],
    欧洲: [-11, 32, 36, 62],
    非洲: [-18, 52, -35, 36],
    南美: [-82, -34, -55, 12],
    大洋洲: [112, 179, -47, -1],
  };
  const LAND_ORDER = ["CN", "HK", "MO", "TW", "SG", "JP", "US"]; // then by number of nodes, as in the page's filter

  // Where the latency is measured from: read out of the ping task names (安徽电信, 江苏联通 …).
  const PROVINCES = parseTable(
    `北京 39.9 116.4;天津 39.1 117.2;上海 31.2 121.5;重庆 29.6 106.5;河北 38 114.5;山西 37.9 112.5;辽宁 41.8 123.4;吉林 43.8 125.3;黑龙江 45.8 126.5;江苏 32.1 118.8;浙江 30.3 120.2;安徽 31.8 117.2;福建 26.1 119.3;江西 28.7 115.9;山东 36.7 117.1;河南 34.8 113.6;湖北 30.6 114.3;湖南 28.2 112.9;广东 23.1 113.3;广西 22.8 108.4;海南 20 110.2;四川 30.6 104.1;贵州 26.7 106.6;云南 24.9 102.8;陕西 34.3 108.9;甘肃 36.1 103.8;青海 36.6 101.8;宁夏 38.5 106.2;新疆 43.8 87.6;内蒙古 40.8 111.8;西藏 29.7 91.2`,
    (name, lat, lng) => [name, { lat: +lat, lng: +lng }]
  );

  function parseTable(text, make) {
    return Object.fromEntries(text.split(";").map((row) => make(...row.trim().split(" "))));
  }

  function regionCode(raw) {
    const s = String(raw || "").trim();
    const cps = Array.from(s).map((ch) => ch.codePointAt(0) - 0x1f1e6);
    if (cps.length >= 2 && cps[0] >= 0 && cps[0] < 26 && cps[1] >= 0 && cps[1] < 26) {
      return String.fromCharCode(65 + cps[0], 65 + cps[1]);
    }
    if (/^[a-z]{2}$/i.test(s)) return s.toUpperCase() === "UK" ? "GB" : s.toUpperCase();
    const hit = Object.values(REGIONS).find((r) => r.name === s);
    return hit ? hit.code : null;
  }

  // "AWS东京 直连普线/AWS-BGP": the part before the space names the place, so it is tried first.
  function findPlace(node) {
    const code = regionCode(node.region);
    const pool = code && CITIES[code] ? CITIES[code] : code ? [] : Object.values(CITIES).flat();
    const name = String(node.name || "");
    for (const part of [name.split(/\s+/)[0], name]) {
      const flat = part.toLowerCase();
      const words = flat.split(/[^a-z]+/);
      const hit = pool.find((c) => part.includes(c.name) || c.alias.some((a) => (/^[a-z]/.test(a) ? words.includes(a) || (a.length > 4 && flat.replace(/[^a-z]/g, "").includes(a)) : part.includes(a))));
      if (hit) return hit;
    }
    return REGIONS[code] || null;
  }

  /* ---------- Projection & helpers ---------- */

  const RAD = Math.PI / 180;
  const miller = (lat) => (1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * lat * RAD))) / RAD;
  const WASH = { left: -30, width: 360, top: miller(80), bottom: miller(-58), alpha: 0.62 };
  const HOME_Y = 23.4;
  const MAX_SCALE = 64; // px per degree
  const DETAIL_SCALE = 9; // switch to the finer coast from here
  const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
  const near = (lng, ref) => lng + 360 * Math.round((ref - lng) / 360);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }

  function isHome() {
    const p = window.location.pathname;
    return p === "/" || p === "" || p === "/index.html";
  }

  function decodeLine(str, q) {
    const pts = [];
    let i = 0;
    let x = 0;
    let y = 0;
    const next = () => {
      let v = 0;
      let shift = 0;
      let b;
      do {
        b = str.charCodeAt(i++) - 63;
        v |= (b & 31) << shift;
        shift += 5;
      } while (b >= 32);
      return v & 1 ? -((v + 1) >> 1) : v >> 1;
    };
    while (i < str.length) {
      x += next();
      y += next();
      pts.push([x / q, y / q]);
    }
    return pts;
  }

  function tracePath(path, pts, close) {
    pts.forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])));
    if (close) path.closePath();
  }

  function withBox(pts, close) {
    const path = new Path2D();
    tracePath(path, pts, close);
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    return { path, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  }

  // Topology file -> drawable coast lines, border lines and one filled shape per country.
  function buildLand(json) {
    const arcs = json.arcs.map((s) => decodeLine(s, json.q));
    const ringOf = (ids) => ids.flatMap((id) => (id >= 0 ? arcs[id] : arcs[~id].slice().reverse()));
    const shapes = new Map();
    json.c.forEach(([iso, polys]) => {
      const list = polys.map((poly) => {
        const box = withBox(ringOf(poly[0]), true);
        poly.slice(1).forEach((hole) => tracePath(box.path, ringOf(hole), true));
        return box;
      });
      shapes.set(iso, (shapes.get(iso) || []).concat(list));
    });
    const lines = arcs.map((pts, i) => Object.assign(withBox(pts, false), { border: json.kind[i] !== "0" }));
    return { shapes, coast: lines.filter((l) => !l.border), border: lines.filter((l) => l.border) };
  }

  /* ---------- The map ---------- */

  class InkMap {
    constructor() {
      this.collapsed = readStorage(COLLAPSE_KEY) === "1";
      this.nodes = [];
      this.online = new Map();
      this.places = [];
      this.marks = [];
      this.markEls = new Map();
      this.view = { x: 112, y: HOME_Y, k: 0 };
      this.pointers = new Map();
      this.active = false; // wheel zoom only after the map was touched, so page scrolling is never hijacked
      this.openKey = null;
      this.continent = null; // picked continent and country; the page's own filter follows, and the other way round
      this.region = null;
      this.land = null;
      this.fineLand = null;
    }

    mount() {
      const root = document.getElementById("root");
      const wrap = document.createElement("section");
      wrap.className = "le-map-wrap";
      wrap.setAttribute("aria-label", "节点世界地图");
      wrap.innerHTML = `
        <div class="le-map${this.collapsed ? " is-collapsed" : ""}">
          <header class="le-map-head">
            <h2 class="le-map-title">四海</h2>
            <p class="le-map-stat" aria-live="polite"></p>
            <div class="le-map-tabs" role="group" aria-label="按大洲看"></div>
            <button type="button" class="le-map-fold" aria-expanded="${!this.collapsed}">${this.collapsed ? "展开地图" : "收起"}</button>
          </header>
          <div class="le-map-stage" tabindex="0" role="application" aria-label="以中国为中心的世界地图，方向键移动，加减号缩放，0 归位">
            <canvas class="le-map-canvas"></canvas>
            <div class="le-map-marks"></div>
            <div class="le-map-pop" hidden></div>
            <p class="le-map-hint" aria-hidden="true">点一下地图，再滚动就能缩放</p>
            <div class="le-map-zoom" role="group" aria-label="地图控制">
              <button type="button" data-act="in" aria-label="放大">＋</button>
              <button type="button" data-act="out" aria-label="缩小">－</button>
              <button type="button" data-act="home">归位</button>
            </div>
          </div>
          <section class="le-map-side" hidden></section>
        </div>`;
      root.parentNode.insertBefore(wrap, root);
      this.wrap = wrap;
      this.box = wrap.querySelector(".le-map");
      this.stage = wrap.querySelector(".le-map-stage");
      this.canvas = wrap.querySelector(".le-map-canvas");
      this.ctx = this.canvas.getContext("2d");
      this.marksEl = wrap.querySelector(".le-map-marks");
      this.pop = wrap.querySelector(".le-map-pop");
      this.stat = wrap.querySelector(".le-map-stat");
      this.tabs = wrap.querySelector(".le-map-tabs");
      this.side = wrap.querySelector(".le-map-side");
      this.ruler = document.createElement("canvas").getContext("2d");

      this.bind();
      this.readTheme();
      this.syncRoute();
    }

    get running() {
      return !this.collapsed && !document.hidden && isHome();
    }

    async start() {
      if (this.started) return;
      this.started = true;
      this.resize();
      this.refreshNodes();
      const small = Math.max(window.innerWidth, 400) * Math.min(window.devicePixelRatio || 1, 2) < 1100;
      const wash = new Image();
      wash.decoding = "async";
      wash.onload = () => {
        this.washImg = wash;
        this.tintWash();
        this.draw();
      };
      wash.src = `${ASSETS}map-wash${small ? "-s" : ""}.webp?v=4.0`;
      try {
        const json = await (await fetch(`${ASSETS}map-lo.json?v=4.0`)).json();
        this.land = buildLand(json);
        this.lakes = json.lakes.map((s) => withBox(decodeLine(s, json.q), true));
        this.dash = json.dash.map((s) => withBox(decodeLine(s, json.q), false));
        this.isles = json.isles;
        this.draw();
      } catch {
        this.started = false; // next visibility change tries again
      }
    }

    async loadFineLand() {
      if (this.fineAsked) return;
      this.fineAsked = true;
      try {
        this.fineLand = buildLand(await (await fetch(`${ASSETS}map-hi.json?v=4.0`)).json());
        this.draw();
      } catch {
        this.fineAsked = false;
      }
    }

    /* ----- data ----- */

    async refreshNodes() {
      try {
        const json = await (await fetch("/api/nodes", { credentials: "same-origin" })).json();
        this.nodes = (json.data || []).filter((n) => n && n.uuid && !n.hidden);
        this.nodesAt = Date.now();
        this.nodes.forEach((n) => window.__LE_PING__ && window.__LE_PING__.request(n.uuid));
        await this.refreshStatus();
      } catch {}
    }

    async refreshStatus() {
      try {
        const res = await fetch("/api/rpc2", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "common:getNodesLatestStatus", params: {} }),
        });
        const result = (await res.json()).result || {};
        this.online = new Map(Object.entries(result).map(([uuid, st]) => [uuid, Boolean(st && st.online !== false)]));
        this.rebuild();
      } catch {}
    }

    rebuild() {
      const ping = window.__LE_PING__;
      const byPlace = new Map();
      this.nodes.forEach((n) => {
        const place = findPlace(n);
        if (!place) return;
        const key = `${place.code}:${place.name}`;
        if (!byPlace.has(key)) byPlace.set(key, { key, place, x: place.lng, y: miller(place.lat), nodes: [] });
        const sum = ping ? ping.summary(n.uuid) : null;
        byPlace.get(key).nodes.push({ uuid: n.uuid, name: n.name, online: this.online.get(n.uuid) === true, ping: sum });
      });
      this.places = Array.from(byPlace.values());

      const seen = new Set();
      this.nodes.forEach((n) => {
        const sum = ping && ping.summary(n.uuid);
        (sum ? sum.names : []).forEach((t) => Object.keys(PROVINCES).forEach((p) => t.includes(p) && seen.add(p)));
      });
      const from = seen.size ? Array.from(seen, (p) => PROVINCES[p]) : [{ lat: 31.8, lng: 117.2 }];
      this.origin = {
        x: from.reduce((s, p) => s + p.lng, 0) / from.length,
        y: miller(from.reduce((s, p) => s + p.lat, 0) / from.length),
      };

      const total = this.nodes.length;
      const up = this.nodes.filter((n) => this.online.get(n.uuid)).length;
      const regions = new Set(this.nodes.map((n) => regionCode(n.region)).filter(Boolean));
      this.regions = regions;
      const statHtml = `${total} 台节点，${regions.size} 个地区，${up === total ? "全部在线" : `<b>${total - up} 台离线</b>`}`;
      if (total && this.stat.innerHTML !== statHtml) this.stat.innerHTML = statHtml;
      this.renderTabs();
      this.renderSide();
      this.layoutMarks(true);
      this.draw();
    }

    /* ----- theme ----- */

    readTheme() {
      const css = getComputedStyle(document.documentElement);
      const get = (name, fallback) => css.getPropertyValue(name).trim() || fallback;
      this.theme = {
        ink: get("--le-map-ink", "40 38 36"),
        wash: parseFloat(get("--le-map-wash", "1")),
        paper: get("--le-map-paper", "#f8f5ed"),
        good: get("--le-ping-good", "#2f8f6b"),
        warn: get("--le-ping-warn", "#d99c17"),
        bad: get("--le-ping-bad", "#b8321f"),
      };
      this.tintWash();
    }

    // The wash file only stores ink density; here it becomes ink of the current theme's colour.
    tintWash() {
      if (!this.washImg) return;
      const w = this.washImg.naturalWidth;
      const h = this.washImg.naturalHeight;
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(this.washImg, 0, 0);
      const img = g.getImageData(0, 0, w, h);
      const px = img.data;
      const [r, gr, b] = this.theme.ink.split(/\s+/).map(Number);
      const strength = WASH.alpha * this.theme.wash;
      for (let i = 0; i < px.length; i += 4) {
        px[i + 3] = (255 - px[i]) * strength;
        px[i] = r;
        px[i + 1] = gr;
        px[i + 2] = b;
      }
      g.putImageData(img, 0, 0);
      this.washCanvas = c;
    }

    /* ----- view ----- */

    resize() {
      const w = this.stage.clientWidth;
      const h = this.stage.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = w;
      this.h = h;
      this.dpr = dpr;
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      const oldMin = this.minK;
      this.minK = Math.max(w / 372, h / (WASH.top - WASH.bottom - 0.5)); // never show an empty edge
      this.homeView = { x: w < 640 ? 106 : 112, y: HOME_Y, k: this.minK };
      if (!oldMin) this.view = { ...this.homeView };
      else this.view.k *= this.minK / oldMin;
      this.setView(this.view, true);
    }

    setView(v, relayout) {
      const k = clamp(v.k, this.minK, MAX_SCALE);
      const half = this.h / 2 / k;
      const changed = relayout || Math.abs(k - this.view.k) > 1e-6;
      this.view = { x: v.x, y: clamp(v.y, WASH.bottom + half, WASH.top - half), k };
      if (k > DETAIL_SCALE) this.loadFineLand();
      this.stage.classList.toggle("is-near", k > this.minK * 1.12);
      if (changed) this.layoutMarks(true);
      this.draw();
    }

    toScreen(x, y) {
      const v = this.view;
      return [(near(x, v.x) - v.x) * v.k + this.w / 2, this.h / 2 - (y - v.y) * v.k];
    }

    zoomAt(factor, px = this.w / 2, py = this.h / 2, smooth = false) {
      const v = this.view;
      const k = clamp(v.k * factor, this.minK, MAX_SCALE);
      const wx = v.x + (px - this.w / 2) / v.k;
      const wy = v.y - (py - this.h / 2) / v.k;
      const target = { x: wx - (px - this.w / 2) / k, y: wy + (py - this.h / 2) / k, k };
      if (smooth) this.fly(target);
      else this.setView(target);
    }

    fly(target) {
      cancelAnimationFrame(this.flight);
      const from = { ...this.view };
      const to = { x: near(target.x, from.x), y: target.y, k: clamp(target.k, this.minK, MAX_SCALE) };
      if (calm.matches || document.hidden) return this.setView(to);
      const t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - t0) / 420);
        const e = 1 - (1 - t) ** 3;
        // Zoom in log space and tie the pan to it, so the flight reads as one move.
        const k = from.k * (to.k / from.k) ** e;
        const share = Math.abs(to.k - from.k) < 1e-4 ? e : (1 / from.k - 1 / k) / (1 / from.k - 1 / to.k);
        this.setView({ x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share, k });
        if (t < 1) this.flight = requestAnimationFrame(step);
      };
      this.flight = requestAnimationFrame(step);
    }

    // Width on the right that the open country list covers; on phones it sits below the map and covers nothing.
    get covered() {
      if (this.side.hidden || getComputedStyle(this.side).position !== "absolute") return 0;
      return Math.max(0, this.stage.getBoundingClientRect().right - this.side.getBoundingClientRect().left);
    }

    focusRegion(code) {
      const list = this.places.filter((p) => p.place.code === code);
      if (!list.length || this.collapsed) return;
      const ref = list[0].x;
      const xs = list.map((p) => near(p.x, ref));
      const ys = list.map((p) => p.y);
      const spanX = Math.max(...xs) - Math.min(...xs);
      const spanY = Math.max(...ys) - Math.min(...ys);
      const pad = this.covered;
      const k = clamp(Math.min(((this.w - pad) * 0.6) / Math.max(spanX, 14), (this.h * 0.6) / Math.max(spanY, 10)), this.minK, 26);
      this.fly({ x: (Math.max(...xs) + Math.min(...xs)) / 2 + pad / 2 / k, y: (Math.max(...ys) + Math.min(...ys)) / 2, k });
    }

    focusContinent(name) {
      const box = CONTINENT_VIEW[name];
      if (!box || this.collapsed) return;
      const mid = (box[0] + box[1]) / 2;
      const list = this.places.filter((p) => GEO.continentOf(p.place.code) === name);
      const xs = list.map((p) => near(p.x, mid)).concat(box[0], box[1]);
      const ys = list.map((p) => p.y).concat(miller(box[2]), miller(box[3]));
      const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      const pad = this.covered;
      const head = pad ? 48 : 0; // the title line lies over the map wherever the list does
      const k = clamp(Math.min((this.w - pad) / (x1 - x0), (this.h - head) / (y1 - y0)), this.minK, 26);
      this.fly({ x: (x0 + x1) / 2 + pad / 2 / k, y: (y0 + y1) / 2 + head / 2 / k, k });
    }

    focusPicked() {
      if (this.region) this.focusRegion(this.region);
      else if (this.continent) this.focusContinent(this.continent);
      else this.fly(this.homeView);
    }

    /* ----- continents ----- */

    renderTabs() {
      const count = new Map();
      this.nodes.forEach((n) => {
        const name = GEO.continentOf(regionCode(n.region));
        if (name) count.set(name, (count.get(name) || 0) + 1);
      });
      const names = GEO.order.filter((name) => count.has(name));
      const html =
        names.length > 1
          ? [["", "全部", this.nodes.length], ...names.map((name) => [name, name, count.get(name)])]
              .map(([id, text, n]) => `<button type="button" data-continent="${id}">${text}<small>${n}</small></button>`)
              .join("")
          : "";
      if (this.tabs.leHtml !== html) {
        this.tabs.innerHTML = html;
        this.tabs.leHtml = html;
      }
      this.tabs.querySelectorAll("button").forEach((b) => {
        b.setAttribute("aria-pressed", String((b.dataset.continent || null) === this.continent));
      });
    }

    // The picked continent as a list: country, its nodes, what each costs a month and how far away it is.
    renderSide() {
      const { side } = this;
      const name = this.continent;
      const nodes = name ? this.nodes.filter((n) => GEO.continentOf(regionCode(n.region)) === name) : [];
      const open = nodes.length > 0;
      side.hidden = !open;
      this.box.classList.toggle("has-side", open);
      if (!open) return;
      const ping = window.__LE_PING__;
      const cost = window.__LE_COST__;
      const lands = new Map();
      nodes.forEach((n) => {
        const code = regionCode(n.region);
        const p = ping ? ping.summary(n.uuid) : null;
        const c = cost ? cost.of(n.uuid) : { cny: 0, text: "" };
        if (!lands.has(code)) lands.set(code, []);
        lands.get(code).push({ ...n, p, c, online: this.online.get(n.uuid) === true });
      });
      const rank = (code) => (LAND_ORDER.includes(code) ? LAND_ORDER.indexOf(code) : 50 - lands.get(code).length);
      const row = (n) => {
        const [main, ...line] = String(n.name || "").split(" ");
        const ms = !n.online
          ? `<span class="le-map-pop-off">离线</span>`
          : n.p && n.p.avg != null
          ? `<span class="le-ping-ms" data-lv="${n.p.level}"><i></i><b>${n.p.avg}</b><small>ms</small></span>`
          : `<span class="le-map-pop-off">未测</span>`;
        return `<a class="le-map-side-row" href="/instance/${encodeURIComponent(n.uuid)}" title="${esc(n.name)}"><span class="le-map-side-name">${esc(main)}<small>${esc(line.join(" "))}</small></span><span class="le-map-side-cost">${esc(n.c.text)}</span>${ms}</a>`;
      };
      const body = Array.from(lands.keys())
        .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b))
        .map((code) => {
          const list = lands.get(code).sort((a, b) => b.c.cny - a.c.cny || (a.p && a.p.avg != null ? a.p.avg : 1e9) - (b.p && b.p.avg != null ? b.p.avg : 1e9));
          const land = (REGIONS[code] || { name: code }).name;
          return `<div class="le-map-land"><button type="button" data-land="${code}" aria-pressed="${code === this.region}" title="只看${esc(land)}"><img src="/assets/flags/${code}.svg" alt="" width="20" height="14" /><span>${esc(land)}</span><small>${list.length}</small></button><div>${list.map(row).join("")}</div></div>`;
        })
        .join("");
      const shown = this.region && lands.has(this.region) ? lands.get(this.region).length : nodes.length;
      const html = `
        <div class="le-map-side-head"><strong>${esc(name)}</strong><span>月付</span><span>延迟</span></div>
        <div class="le-map-side-list">${body}</div>
        <div class="le-map-side-foot"><button type="button" data-act="cards">看这 ${shown} 台的卡片</button></div>`;
      if (side.leHtml === html) return;
      // Fresh figures must not lose the reader's place.
      const list = side.querySelector(".le-map-side-list");
      const top = list && side.leName === name ? list.scrollTop : 0;
      const held = side.contains(document.activeElement) ? document.activeElement : null;
      const moved = this.region && side.leRegion !== this.region;
      const key = held && (held.getAttribute("href") ? `a[href="${held.getAttribute("href")}"]` : held.dataset.land ? `[data-land="${held.dataset.land}"]` : "[data-act]");
      side.innerHTML = html;
      side.leHtml = html;
      side.leName = name;
      side.setAttribute("aria-label", `${name}的节点`);
      side.leRegion = this.region;
      const fresh = side.querySelector(".le-map-side-list");
      fresh.scrollTop = top;
      const land = moved && fresh.querySelector(`[data-land="${this.region}"]`);
      if (land) {
        // picked in the page's filter: bring that country into the list's window, without moving the page
        const [box, own] = [land.parentElement.getBoundingClientRect(), fresh.getBoundingClientRect()];
        if (box.top < own.top) fresh.scrollTop += box.top - own.top;
        else if (box.bottom > own.bottom) fresh.scrollTop += box.bottom - own.bottom;
      }
      if (key && side.querySelector(key)) side.querySelector(key).focus({ preventScroll: true });
    }

    pickContinent(name) {
      this.continent = name || null;
      this.region = null;
      this.closePop();
      this.renderTabs();
      this.renderSide();
      this.pushToPage();
      this.focusPicked();
    }

    // Make the page's own filter show the same continent. False while the page is not there yet.
    pushToPage() {
      const tab = Array.from(document.querySelectorAll(".home-group-tabs button")).find((b) => (b.dataset.sortItem || null) === this.continent);
      if (!tab) return false;
      this.pushing = true;
      const chip = document.querySelector('.home-region-chip[data-active="true"]');
      if (chip) chip.click();
      if (tab.dataset.active !== "true") tab.click();
      this.pushing = false;
      return true;
    }

    // … and the other way round, after a click in the page's filter.
    pullFromPage() {
      const tab = document.querySelector('.home-group-tabs button[data-active="true"]');
      const chip = document.querySelector('.home-region-chip[data-active="true"]');
      if (tab) this.continent = tab.dataset.sortItem || null;
      this.region = chip ? regionCode(chip.dataset.sortItem) : null;
      this.renderTabs();
      this.renderSide();
      if (!this.collapsed) this.focusPicked();
    }

    // Back from an instance page the filter starts afresh; give it the picked continent again.
    restorePage(tries = 30) {
      clearTimeout(this.restoreTimer);
      if (!this.continent || !isHome()) return;
      this.region = null;
      this.renderSide();
      if (!this.pushToPage() && tries > 0) this.restoreTimer = setTimeout(() => this.restorePage(tries - 1), 120);
    }

    /* ----- drawing ----- */

    draw() {
      if (this.frame || !this.ctx || !this.w) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.paint();
        this.placeMarks();
      });
    }

    paint() {
      const { ctx, view: v, w, h, theme, dpr } = this;
      const ink = (a) => `rgb(${theme.ink} / ${a})`;
      const land = v.k > DETAIL_SCALE && this.fineLand ? this.fineLand : this.land;
      const x0 = v.x - w / 2 / v.k;
      const x1 = v.x + w / 2 / v.k;
      const y0 = v.y - h / 2 / v.k;
      const y1 = v.y + h / 2 / v.k;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (let n = Math.floor((x0 - WASH.left) / 360); n <= Math.floor((x1 - WASH.left) / 360); n++) {
        const shift = 360 * n;
        if (this.washCanvas) {
          const left = (WASH.left + shift - v.x) * v.k + w / 2;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(this.washCanvas, left, h / 2 - (WASH.top - v.y) * v.k, WASH.width * v.k, (WASH.top - WASH.bottom) * v.k);
        }
      }
      if (!land) return;

      // Shapes run from -30 to 349 degrees, so one extra copy on the left can still reach into view.
      for (let n = Math.floor((x0 - 350) / 360); n <= Math.floor((x1 + 31) / 360); n++) {
        const shift = 360 * n;
        const seen = (b) => b.x1 + shift > x0 && b.x0 + shift < x1 && b.y1 > y0 && b.y0 < y1;
        ctx.setTransform(v.k * dpr, 0, 0, -v.k * dpr, ((shift - v.x) * v.k + w / 2) * dpr, (h / 2 + v.y * v.k) * dpr);
        ctx.lineJoin = "round";
        const px = 1 / v.k;

        // Places with nodes carry a little more ink; China the most.
        (this.regions || []).forEach((code) => {
          if (code === "HK" || code === "MO" || code === "TW" || code === "CN") return;
          ctx.fillStyle = ink(0.07);
          (land.shapes.get(code) || []).forEach((s) => seen(s) && ctx.fill(s.path, "evenodd"));
        });
        const china = land.shapes.get("CN") || [];
        ctx.fillStyle = ink(0.15);
        china.forEach((s) => seen(s) && ctx.fill(s.path, "evenodd"));

        ctx.strokeStyle = ink(0.2);
        ctx.lineWidth = 0.6 * px;
        land.border.forEach((l) => seen(l) && ctx.stroke(l.path));
        ctx.strokeStyle = ink(0.42);
        ctx.lineWidth = 0.8 * px;
        land.coast.forEach((l) => seen(l) && ctx.stroke(l.path));
        ctx.strokeStyle = ink(0.3);
        this.lakes.forEach((l) => seen(l) && ctx.stroke(l.path));

        ctx.strokeStyle = ink(0.62);
        ctx.lineWidth = 1.15 * px;
        china.forEach((s) => seen(s) && ctx.stroke(s.path));
        ctx.lineWidth = 1.5 * px;
        this.dash.forEach((l) => seen(l) && ctx.stroke(l.path));
        ctx.fillStyle = ink(0.62);
        this.isles.forEach(([x, y]) => {
          ctx.beginPath();
          ctx.arc(x, y, 0.9 * px, 0, 6.3);
          ctx.fill();
        });
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.paintRoutes();
    }

    // A brush stroke from where latency is measured to every place, thick in the belly and thin at the tip.
    paintRoutes() {
      if (!this.origin) return;
      const { ctx, view: v, w, h, theme } = this;
      const sx = (x) => (x - v.x) * v.k + w / 2;
      const sy = (y) => h / 2 - (y - v.y) * v.k;
      const home = near(this.origin.x, v.x);
      [home - 360, home, home + 360].forEach((ox) => {
        const ax = sx(ox);
        const ay = sy(this.origin.y);
        this.marks.forEach((m) => {
          const bx = sx(near(m.x, ox));
          const by = sy(m.y);
          const len = Math.hypot(bx - ax, by - ay);
          if (len < 34 || Math.max(ax, bx) < 0 || Math.min(ax, bx) > w) return;
          const hot = m.key === this.openKey || m.key === this.hoverKey;
          const cx = (ax + bx) / 2;
          const cy = (ay + by) / 2 - Math.min(len * 0.2, 120);
          const left = [];
          const right = [];
          for (let i = 0; i <= 40; i++) {
            const t = i / 40;
            const x = (1 - t) ** 2 * ax + 2 * t * (1 - t) * cx + t * t * bx;
            const y = (1 - t) ** 2 * ay + 2 * t * (1 - t) * cy + t * t * by;
            const dx = 2 * (1 - t) * (cx - ax) + 2 * t * (bx - cx);
            const dy = 2 * (1 - t) * (cy - ay) + 2 * t * (by - cy);
            const d = Math.hypot(dx, dy) || 1;
            const half = (hot ? 1.5 : 1.05) * (0.28 + Math.sin(Math.PI * Math.min(1, t * 1.15) ** 0.8) * 0.72);
            left.push([x - (dy / d) * half, y + (dx / d) * half]);
            right.unshift([x + (dy / d) * half, y - (dx / d) * half]);
          }
          ctx.beginPath();
          left.concat(right).forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
          ctx.fillStyle = hot && theme[m.level] ? theme[m.level] : `rgb(${theme.ink} / .4)`;
          ctx.fill();
        });
        ctx.beginPath();
        ctx.arc(ax, ay, 2.4, 0, 6.3);
        ctx.fillStyle = `rgb(${theme.ink} / .85)`;
        ctx.fill();
      });
    }

    /* ----- markers ----- */

    // Places closer than a fingertip share one mark; zooming in lets them part again.
    layoutMarks(force) {
      if (!this.w || !force) return;
      const k = this.view.k;
      const groups = [];
      this.places
        .slice()
        .sort((a, b) => b.nodes.length - a.nodes.length || a.key.localeCompare(b.key))
        .forEach((p) => {
          const g = groups.find((o) => Math.hypot((near(p.x, o.x) - o.x) * k, (p.y - o.y) * k) < 17);
          if (g) g.parts.push(p);
          else groups.push({ x: p.x, y: p.y, parts: [p] });
        });

      this.marks = groups.map((g) => {
        const nodes = g.parts.flatMap((p) => p.nodes);
        const live = nodes.filter((n) => n.online && n.ping && n.ping.avg != null);
        const avg = live.length ? Math.round(live.reduce((s, n) => s + n.ping.avg, 0) / live.length) : null;
        const names = g.parts.map((p) => p.place.name);
        const off = nodes.filter((n) => !n.online).length;
        return {
          key: g.parts.map((p) => p.key).sort().join("|"),
          x: g.x,
          y: g.y,
          nodes,
          parts: g.parts,
          off,
          avg,
          level: off === nodes.length ? "off" : window.__LE_PING__ ? window.__LE_PING__.level(avg) : "none",
          title: names.length > 2 ? `${names[0]}等 ${names.length} 地` : names.join("·"),
        };
      });
      if (this.openKey && !this.marks.some((m) => m.key === this.openKey)) this.closePop();
      this.syncMarkEls();
      this.placeLabels();
    }

    syncMarkEls() {
      const alive = new Set(this.marks.map((m) => m.key));
      this.markEls.forEach((el, key) => {
        if (!alive.has(key)) {
          el.remove();
          this.markEls.delete(key);
        }
      });
      this.marks.forEach((m) => {
        let el = this.markEls.get(m.key);
        if (!el) {
          el = document.createElement("button");
          el.type = "button";
          el.className = "le-map-mark";
          el.dataset.key = m.key;
          this.marksEl.appendChild(el);
          this.markEls.set(m.key, el);
        }
        const n = m.nodes.length;
        const value = m.off ? `${m.off} 台离线` : m.avg != null ? `${m.avg}ms` : "";
        const html = `<i>${n > 1 ? n : ""}</i><span>${esc(m.title)}${value ? `<em>${value}</em>` : ""}</span>`;
        if (el.leHtml !== html) {
          el.innerHTML = html;
          el.leHtml = html;
        }
        el.dataset.lv = m.level;
        el.classList.toggle("is-many", n > 1);
        el.classList.toggle("has-off", m.off > 0);
        el.setAttribute("aria-label", `${m.title}，${n} 台节点${value ? `，${value}` : ""}`);
        this.ruler.font = "600 12.5px sans-serif";
        const tw = this.ruler.measureText(m.title).width;
        this.ruler.font = "500 11.5px sans-serif";
        m.labelW = tw + (value ? this.ruler.measureText(value).width + 5 : 0) + 6;
        m.dot = n > 1 ? 10 : 6;
      });
    }

    // Try right, left, above, below; whatever still collides keeps its dot and shows the label on hover.
    placeLabels() {
      const taken = this.marks.map((m) => {
        const [x, y] = this.toScreen(m.x, m.y);
        m.sx = x;
        m.sy = y;
        return [x - m.dot, y - m.dot, x + m.dot, y + m.dot];
      });
      const hits = (r, own) => taken.some((t, i) => i !== own && r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]);
      this.marks
        .map((m, i) => i)
        .sort((a, b) => this.marks[b].off - this.marks[a].off || this.marks[b].nodes.length - this.marks[a].nodes.length)
        .forEach((i) => {
          const m = this.marks[i];
          const g = m.dot + 4;
          const spots = [
            ["right", [m.sx + g, m.sy - 9, m.sx + g + m.labelW, m.sy + 9]],
            ["left", [m.sx - g - m.labelW, m.sy - 9, m.sx - g, m.sy + 9]],
            ["top", [m.sx - m.labelW / 2, m.sy - g - 18, m.sx + m.labelW / 2, m.sy - g]],
            ["bottom", [m.sx - m.labelW / 2, m.sy + g, m.sx + m.labelW / 2, m.sy + g + 18]],
          ];
          const inside = (r) => m.sx < -40 || m.sx > this.w + 40 || (r[0] > 4 && r[2] < this.w - 4);
          const spot = spots.find(([, r]) => inside(r) && !hits(r, i));
          const el = this.markEls.get(m.key);
          el.dataset.side = spot ? spot[0] : "right";
          el.classList.toggle("is-bare", !spot);
          if (spot) taken.push(spot[1]);
        });
    }

    placeMarks() {
      this.marks.forEach((m) => {
        const [x, y] = this.toScreen(m.x, m.y);
        m.sx = x;
        m.sy = y;
        const el = this.markEls.get(m.key);
        el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
        el.classList.toggle("is-out", x < 6 || x > this.w - 6 || y < 6 || y > this.h - 6);
      });
      if (this.openKey) this.placePop();
    }

    openPop(key) {
      const m = this.marks.find((o) => o.key === key);
      if (!m) return;
      this.openKey = key;
      const regions = Array.from(new Set(m.parts.map((p) => p.place.code)));
      const rows = m.nodes
        .slice()
        .sort((a, b) => Number(a.online) - Number(b.online) || (a.ping ? a.ping.avg : 1e9) - (b.ping ? b.ping.avg : 1e9))
        .map((n) => {
          const p = n.ping;
          const state = !n.online
            ? `<span class="le-map-pop-off">离线</span>`
            : p && p.avg != null
            ? `<span class="le-ping-ms" data-lv="${p.level}"><i></i><b>${p.avg}</b><small>ms</small></span><span class="le-ping-loss" data-lv="${p.lossLevel}"><i></i>${esc(p.lossText)}</span>`
            : `<span class="le-map-pop-off">未测</span>`;
          return `<a class="le-map-pop-row" href="/instance/${encodeURIComponent(n.uuid)}#le-ping"><span class="le-ping-name">${esc(n.name)}</span>${state}</a>`;
        })
        .join("");
      const filters = regions
        .map((code) => `<button type="button" data-region="${code}">只看${esc((REGIONS[code] || { name: code }).name)}</button>`)
        .join("");
      this.pop.innerHTML = `
        <div class="le-map-pop-head"><strong>${esc(m.title)}</strong><button type="button" class="le-map-pop-x" aria-label="关闭">×</button></div>
        <div class="le-map-pop-list">${rows}</div>
        <div class="le-map-pop-foot">${filters}</div>`;
      this.pop.hidden = false;
      this.markEls.forEach((el, k) => el.classList.toggle("is-open", k === key));
      this.draw();
    }

    placePop() {
      const m = this.marks.find((o) => o.key === this.openKey);
      if (!m || this.w < 640) {
        this.pop.style.transform = ""; // phones dock it at the bottom of the map
        return;
      }
      const pw = this.pop.offsetWidth;
      const ph = this.pop.offsetHeight;
      const w = this.w - this.covered;
      const right = m.sx + 20 + pw < w - 8;
      const x = clamp(right ? m.sx + 20 : m.sx - 20 - pw, 8, w - pw - 8);
      const y = clamp(m.sy - ph / 2, 8, this.h - ph - 8);
      this.pop.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    }

    closePop() {
      if (!this.openKey) return;
      this.openKey = null;
      this.pop.hidden = true;
      this.markEls.forEach((el) => el.classList.remove("is-open"));
      this.draw();
    }

    /* ----- interaction ----- */

    bind() {
      const { stage } = this;
      const at = (e) => {
        const r = stage.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      };

      stage.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.target.closest("button, a, .le-map-pop")) return;
        this.active = true;
        cancelAnimationFrame(this.flight);
        this.pointers.set(e.pointerId, at(e));
        stage.setPointerCapture(e.pointerId);
        stage.classList.add("is-dragging");
        this.dragged = 0;
      });
      stage.addEventListener("pointermove", (e) => {
        if (!this.pointers.has(e.pointerId)) return;
        const before = Array.from(this.pointers.values());
        this.pointers.set(e.pointerId, at(e));
        const after = Array.from(this.pointers.values());
        const mid = (l) => [l.reduce((s, p) => s + p[0], 0) / l.length, l.reduce((s, p) => s + p[1], 0) / l.length];
        const gap = (l) => (l.length > 1 ? Math.hypot(l[0][0] - l[1][0], l[0][1] - l[1][1]) : 1);
        const [mx0, my0] = mid(before);
        const [mx1, my1] = mid(after);
        this.dragged += Math.hypot(mx1 - mx0, my1 - my0);
        const v = this.view;
        this.setView({ x: v.x - (mx1 - mx0) / v.k, y: v.y + (my1 - my0) / v.k, k: v.k });
        const ratio = gap(after) / Math.max(gap(before), 1);
        if (after.length > 1 && Math.abs(ratio - 1) > 0.001) this.zoomAt(ratio, mx1, my1);
      });
      const release = (e) => {
        if (!this.pointers.delete(e.pointerId)) return;
        if (this.pointers.size) return;
        stage.classList.remove("is-dragging");
        this.placeLabels();
        if (e.type === "pointerup" && this.dragged < 5) this.closePop();
      };
      stage.addEventListener("pointerup", release);
      stage.addEventListener("pointercancel", release);
      stage.addEventListener("mouseleave", () => (this.active = false));

      stage.addEventListener(
        "wheel",
        (e) => {
          if (e.target.closest(".le-map-pop")) return;
          if (!this.active && !e.ctrlKey && !e.metaKey) {
            this.box.classList.add("is-hinting");
            clearTimeout(this.hintTimer);
            this.hintTimer = setTimeout(() => this.box.classList.remove("is-hinting"), 1300);
            return;
          }
          e.preventDefault();
          const unit = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? 240 : 1;
          this.zoomAt(Math.exp(clamp(-e.deltaY * unit * (e.ctrlKey ? 0.01 : 0.0022), -0.6, 0.6)), ...at(e));
        },
        { passive: false }
      );
      stage.addEventListener("dblclick", (e) => {
        if (!e.target.closest("button, a, .le-map-pop")) this.zoomAt(2, ...at(e), true);
      });

      stage.addEventListener("keydown", (e) => {
        if (e.target !== stage) {
          if (e.key === "Escape") this.closePop();
          return;
        }
        const step = 70 / this.view.k;
        const v = this.view;
        const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
        if (moves[e.key]) this.fly({ x: v.x + moves[e.key][0], y: v.y + moves[e.key][1], k: v.k });
        else if (e.key === "+" || e.key === "=") this.zoomAt(1.6, undefined, undefined, true);
        else if (e.key === "-") this.zoomAt(1 / 1.6, undefined, undefined, true);
        else if (e.key === "0") this.fly(this.homeView);
        else if (e.key === "Escape") this.closePop();
        else return;
        e.preventDefault();
      });

      this.wrap.addEventListener("click", (e) => {
        const tab = e.target.closest("[data-continent]");
        if (tab) return this.pickContinent(tab.dataset.continent);
        const land = e.target.closest("[data-land]");
        if (land) return this.pickLand(land.dataset.land);
        const act = e.target.closest("[data-act]");
        if (act) {
          if (act.dataset.act === "cards") this.showCards();
          else if (act.dataset.act === "home") this.fly(this.homeView);
          else this.zoomAt(act.dataset.act === "in" ? 1.7 : 1 / 1.7, undefined, undefined, true);
          return;
        }
        if (e.target.closest(".le-map-fold")) return this.setCollapsed(!this.collapsed);
        if (e.target.closest(".le-map-pop-x")) return this.closePop();
        const region = e.target.closest("[data-region]");
        if (region) return this.filterRegion(region.dataset.region);
        const row = e.target.closest(".le-map-pop-row, .le-map-side-row");
        if (row && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
          e.preventDefault(); // stay inside the single-page app
          history.pushState({}, "", row.getAttribute("href"));
          window.dispatchEvent(new PopStateEvent("popstate", { state: {} }));
          window.scrollTo(0, 0);
          return;
        }
        const mark = e.target.closest(".le-map-mark");
        if (mark) mark.dataset.key === this.openKey ? this.closePop() : this.openPop(mark.dataset.key);
      });
      const hover = (key) => {
        if (this.hoverKey === key) return;
        this.hoverKey = key;
        this.draw();
      };
      this.marksEl.addEventListener("pointerover", (e) => {
        const mark = e.target.closest(".le-map-mark");
        hover(mark ? mark.dataset.key : null);
      });
      this.marksEl.addEventListener("pointerleave", () => hover(null));

      // Picking a continent or country in the page's own filter bar also brings it into view here.
      document.addEventListener("click", (e) => {
        if (this.pushing || !e.target.closest || !e.target.closest(".home-region-chip, .home-group-tabs button")) return;
        setTimeout(() => this.pullFromPage(), 60);
      });
      document.addEventListener("le:cost", () => this.started && this.renderSide());

      new ResizeObserver(() => this.started && this.resize()).observe(stage);
      new MutationObserver(() => {
        this.readTheme();
        this.draw();
      }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-le-bg"] });
      document.addEventListener("le:ping", () => {
        clearTimeout(this.pingTimer);
        this.pingTimer = setTimeout(() => this.rebuild(), 160);
      });
      document.addEventListener("visibilitychange", () => this.syncRoute());
      setInterval(() => {
        if (!this.running || !this.started) return;
        if (Date.now() - (this.nodesAt || 0) > META_POLL_MS) this.refreshNodes();
        else this.refreshStatus();
      }, STATUS_POLL_MS);
    }

    chipOf(code) {
      return Array.from(document.querySelectorAll(".home-region-chip")).find((el) => regionCode(el.dataset.sortItem) === code);
    }

    filterRegion(code) {
      this.closePop();
      // The page only offers countries of the picked continent, so step out of another one first.
      if (this.continent && GEO.continentOf(code) !== this.continent) {
        this.pickContinent(null);
        setTimeout(() => this.filterRegion(code), 80);
        return;
      }
      const chip = this.chipOf(code);
      if (!chip) return this.focusRegion(code);
      if (chip.dataset.active !== "true") chip.click();
      this.showCards();
    }

    // A country in the list: narrow the page to it, or widen it again; the map stays where the reader is.
    pickLand(code) {
      const chip = this.chipOf(code);
      if (chip) chip.click();
      else this.focusRegion(code);
    }

    // Scrolls to the page's filter bar. Cards painted on the way move it, so it is aimed at once more on arrival,
    // unless the reader has started scrolling in the meantime.
    showCards() {
      const bar = document.querySelector(".home-controls-bar") || document.querySelector(".home-region-bar");
      if (!bar) return;
      // Leave the next wheel or touch gesture entirely to the visitor.
      const top = bar.getBoundingClientRect().top - 60;
      if (Math.abs(top) > 2) window.scrollBy({top, behavior: "instant"});
    }

    setCollapsed(next) {
      this.collapsed = next;
      writeStorage(COLLAPSE_KEY, next ? "1" : "0");
      this.box.classList.toggle("is-collapsed", next);
      const fold = this.wrap.querySelector(".le-map-fold");
      fold.textContent = next ? "展开地图" : "收起";
      fold.setAttribute("aria-expanded", String(!next));
      this.closePop();
      this.syncRoute();
      if (!next && (this.continent || this.region)) setTimeout(() => this.w && this.focusPicked(), 80);
    }

    syncRoute() {
      const home = isHome();
      const back = home && this.wrap.classList.contains("is-route-hidden");
      this.wrap.classList.toggle("is-route-hidden", !home);
      if (back) this.restorePage();
      if (this.running) this.start();
    }
  }

  function boot() {
    if (!document.getElementById("root") || document.querySelector(".le-map-wrap")) return;
    const map = new InkMap();
    map.mount();
    window.__LE_MAP__ = map;
    ["pushState", "replaceState"].forEach((name) => {
      const original = history[name];
      history[name] = function (...args) {
        const result = original.apply(this, args);
        map.syncRoute();
        return result;
      };
    });
    window.addEventListener("popstate", () => map.syncRoute());
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
