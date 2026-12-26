"""Build dist/assets/themeSettings-DEDK4SeO.js = the compiled chunk + four small changes.
index.html loads it under ?v=… through an import map, because the file name itself never changes."""
import subprocess, sys
from pathlib import Path
B=Path(__file__).resolve().parents[1]; s=open(f"{B}/work/orig/themeSettings.live.js").read()
def swap(old,new,why):
    global s
    assert s.count(old)==1,(why,s.count(old)); s=s.replace(old,new); print("ok",why)
# 1. every node list passes window.__LE_NODES__ (index.html): continent as group, "$CAD" as C$
swap("async function It(e){try{let t=await R(`common:getNodes`,{},o(n(),ee),e);return Object.values(t)}catch(t){if(e?.signal?.aborted)throw t;return await L(`/api/nodes`,s(ee),e)}}",
     "async function It(e){let r=e=>window.__LE_NODES__?window.__LE_NODES__(e):e;try{let t=await R(`common:getNodes`,{},o(n(),ee),e);return r(Object.values(t))}catch(t){if(e?.signal?.aborted)throw t;return r(await L(`/api/nodes`,s(ee),e))}}","node list hook")
# 2. dearest first unless the site settings or the visitor say otherwise
swap("homeSortField:`default`,homeSortDirection:Kr.default","homeSortField:`price`,homeSortDirection:Kr.price","sort default")
swap("function Ti(e,t){let n=qr(e)?e:`default`;","function Ti(e,t){let n=qr(e)?e:`price`;","sort fallback")
# 3. fixed continent order
swap("homeGroupOrder:Vr(e?.homeGroupOrder)","homeGroupOrder:Array.isArray(e?.homeGroupOrder)&&e.homeGroupOrder.length?Vr(e.homeGroupOrder):window.__LE_GEO__?.order??[]","continent order")
# 4. the continent is for filtering, not one more word on every card
swap("showCardGroup:$(e?.showCardGroup)","showCardGroup:e?.showCardGroup===!0","no group on cards")
swap("showCardGroup:!0","showCardGroup:!1","no group on cards, default")
p=f"{B}/theme/dist/assets/themeSettings-DEDK4SeO.js"; open(p,"w").write(s)
import shutil,tempfile,os
t=tempfile.mkdtemp(); shutil.copy(p,t+"/x.mjs"); r=subprocess.call(["node","--check",t+"/x.mjs"]); shutil.rmtree(t); sys.exit(r)
