"""Build dist/assets/lumina-endfield.js = untouched parts of the live script + src/*.js"""
import re, subprocess, sys
from pathlib import Path
B=Path(__file__).resolve().parents[1]; L=open(f"{B}/work/orig/lumina-endfield.live.js").read().split("\n")
ln=lambda a,b: "\n".join(L[a-1:b])+"\n"
rd=lambda n: open(f"{B}/src/{n}").read()
def find(txt,start=0): 
    for i in range(start,len(L)):
        if L[i].startswith(txt): return i+1
    raise SystemExit("not found: "+txt)
head=ln(1,17).replace("  const MAX_PING_TARGETS = Infinity;\n","")
ops=ln(18,169)
SEAL={"rossi":"狼群","zhuangfy":"武陵","jsspsi":"丹青","perlica":"监督","laevatain":"炽焰","yvonne":"协议","chen":"特行","gilberta":"信使","endmin":"总控"}
for k,v in SEAL.items():
    ops,n=re.subn(r'(      id: "%s",\n)'%k, r'\1      seal: "%s",\n'%v, ops); assert n==1,k
for field in("num","alias","en","faction"):   # only the old shell printed these
    ops=re.sub(r'      %s: "[^"]*",\n'%field,"",ops)
scenes='''
  const ENDFIELD_SCENES = [
    { id: "valley", label: "四号谷地" },
    { id: "wuling", label: "武陵城" },
    { id: "paper", label: "素纸" },
  ];
'''
e0=find("  function readStorage("); e1=find("   * 2. Background / Theme Mode Manager")-2
engine=ln(e0,e1)
a=engine.index('      const tagText = this.stageEl.querySelector(".le-ef-stage-live-text");'); b=engine.index("    shouldRun() {")
engine=engine[:a].rstrip()+"\n    }\n\n"+engine[b:]
tab0=find("  // If navigated to /instance/"); tab1=find("  function mountEndfieldShell")-1
f0=find("  function formatLoss("); f1=find("  function svgNum(")-1
g0=find("  function parsePingResponse("); g1=find("  function buildPanelMarkup(")-1
m0=find("   * 4.5 Inline CPU")-1; m1=find("  function pingTierToCssVar(")-1
metrics=ln(m0,m1)
old="""            diskTotal: Number(n.disk_total) || 0,
          });"""
assert metrics.count(old)==1
metrics=metrics.replace(old,"""            diskTotal: Number(n.disk_total) || 0,
            name: String(n.name || ""),
            price: Number(n.price) || 0,
            cycle: Number(n.billing_cycle) || 0,
            currency: n.currency,
          });""")
old="""        syncAllMetricBadges();
      })
      .catch(() => {})
      .finally(() => {
        metaInFlight = false;"""
assert metrics.count(old)==1
metrics=metrics.replace(old,old.replace("syncAllMetricBadges();","scanCards();\n        document.dispatchEvent(new Event(\"le:cost\"));"))
old="        const list = json && Array.isArray(json.data) ? json.data : [];\n        list.forEach((n) => {\n          if (!n || !n.uuid) return;\n          nodeMetaMap.set("
assert metrics.count(old)==1
metrics=metrics.replace(old,old.replace("const list = json && Array.isArray(json.data) ? json.data : [];","const raw = json && Array.isArray(json.data) ? json.data : [];\n        const list = window.__LE_NODES__ ? window.__LE_NODES__(raw) : raw;"))
h0=find("  function patchHistoryForRouteSync("); tail=ln(h0,len(L)).rstrip("\n")+"\n"
tail=tail.replace("    mountEndfieldShell();\n","    mountInkDefs();\n    mountInkShell();\n").replace("    window.setInterval(updateClock, 1000);\n","")
out=head+ops+scenes+"\n"+engine+rd("shell.js")+"\n"+ln(tab0,tab1)+rd("mount.js")+"\n"+rd("ping-head.js")+"\n"+ln(f0,f1)+rd("ping-chart.js")+"\n"+ln(g0,g1)+rd("ping-panel.js")+"\n"+metrics+rd("bills.js")+"\n"+rd("boot.js")+"\n"+tail
for dead in("SCENE_BY_ID","updateClock","mountEndfieldShell","syncEndfieldOperatorUI","worsePingTier","classifyLatency","PING_THRESHOLD","pingTierToCssVar","MAX_PING_TARGETS"):
    if dead in out: print("still mentions",dead,out.count(dead))
open(f"{B}/theme/dist/assets/lumina-endfield.js","w").write(out)
print(len(L),"->",out.count("\n")+1,"lines"); sys.exit(subprocess.call(["node","--check",f"{B}/theme/dist/assets/lumina-endfield.js"]))
