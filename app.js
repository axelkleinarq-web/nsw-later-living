
let BM = null;
const D = window.__D;
const CAT = {"A · Opened 2006–2026":["A","cA","Opened 2006–2026"],"B · Operating before 2006":["B","cB","Before 2006"],"C · Pipeline (approved or proposed)":["C","cC","Pipeline"],"Opening year not recorded":["?","cU","Year not recorded"]};
const CATCOL = {"A":"var(--catA)","B":"var(--catB)","?":"var(--catU)","C":"var(--catC)"};
const REG_ORDER = ["North Shore","Northern Beaches","Eastern Sydney & City","Inner West","Southern Sydney","Hills & Hawkesbury","Western Sydney","South West Sydney","Central Coast","Hunter","Illawarra & South Coast","Southern Highlands & Tablelands","Mid North Coast","Northern Rivers","New England & North West","Central West & Orana","Riverina & Murray","Far West"];
const SYDR = new Set(REG_ORDER.slice(0,8));
const NSW = [[153.55,-28.16],[153.2,-28.26],[152.75,-28.36],[152.4,-28.3],[152.0,-28.6],[151.6,-28.9],[151.25,-28.85],[151.0,-28.75],[150.5,-28.65],[150.0,-28.6],[149.5,-28.6],[149.0,-28.9],[148.95,-29.0],[141.0,-29.0],[141.0,-34.1],[141.6,-34.15],[142.3,-34.3],[142.8,-34.75],[143.4,-35.15],[144.0,-35.6],[144.8,-36.1],[145.5,-35.95],[146.4,-36.0],[147.0,-36.1],[147.9,-36.05],[148.2,-36.8],[149.98,-37.5],[150.0,-37.0],[150.1,-36.4],[150.2,-35.8],[150.5,-35.2],[150.85,-34.7],[150.95,-34.3],[151.25,-33.9],[151.35,-33.5],[151.6,-33.1],[151.85,-32.85],[152.2,-32.7],[152.55,-32.25],[152.75,-31.8],[152.95,-31.3],[153.05,-30.9],[153.15,-30.3],[153.3,-29.75],[153.45,-29.2],[153.6,-28.85],[153.6,-28.5],[153.55,-28.16]];
const VIEWS = {"All NSW":[[-37.6,140.9],[-28.1,153.7]],"Greater Sydney":[[-34.2,150.5],[-33.55,151.35]],"North Shore & Beaches":[[-33.86,151.05],[-33.62,151.33]],"Central Coast & Hunter":[[-33.6,150.95],[-32.55,152.25]],"Illawarra & Highlands":[[-35.0,150.2],[-34.3,151.0]],"North Coast":[[-31.9,152.3],[-28.15,153.7]],"Inland":[[-36.2,141.0],[-29.0,150.2]]};
const PAL = {cat:{"A":"#69be28","B":"#616365","?":"#9a9b9c","C":"#d9efc7"},
  bt:{"Integrated village (ILU + care)":"#69be28","Retirement village (ILU)":"#3f7a16","Residential aged care":"#616365","Multi-purpose service":"#9a9b9c","Serviced apartments":"#a9d982","Small-household care home":"#2e3032","Land lease community (over 55s)":"#c9a227","Community apartment project (over 55s)":"#7a5c99"},
  opt:{"Not-for-profit":"#69be28","For-profit":"#616365","Club-affiliated":"#3f7a16","Government (NSW Health)":"#9a9b9c","Local council":"#2e3032","Government":"#5b7f95","Not recorded":"#d5d6d2"},
  stage:{"Early planning":"#a9d982","Lodged, under assessment":"#69be28","Determined":"#3f7a16","Under construction":"#2e3032","Withdrawn or lapsed":"#9a9b9c","Built site":"#e4e4e1"}};
const STAGES=["Early planning","Lodged, under assessment","Determined","Under construction","Withdrawn or lapsed"];
function txtOn(hex){const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return (0.299*r+0.587*g+0.114*b)>165?"#2e3032":"#ffffff"}
const CATLBL={"A":"Opened 2006–2026","B":"Before 2006","?":"Year not recorded","C":"Pipeline (approximate location)"};
const S = {cby:"cat",inview:false,clus:true,stage:new Set(),path:new Set(),cat:new Set(),bt:new Set(),opt:new Set(),size:new Set(),reg:"",op:"",q:"",club:false,arch:false,am:false,flag:false,sort:"first",dir:-1,limit:200,view:"All NSW",sel:null};
const $ = id=>document.getElementById(id);
const fmt = n=>n==null?"":n.toLocaleString("en-AU");
const esc = s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

function chips(id,key,vals,colors){
  const el=$(id); el.innerHTML="";
  vals.forEach(v=>{const b=document.createElement("button");b.type="button";b.className="chip";b.setAttribute("aria-pressed","false");b.dataset.v=v;
    b.innerHTML=(colors?`<i style="background:${colors[v]}"></i>`:"")+`<span>${esc(key==="cat"?CAT[v][2]:v)}</span><span class="n"></span>`;
    b.onclick=()=>{S[key].has(v)?S[key].delete(v):S[key].add(v);b.setAttribute("aria-pressed",S[key].has(v));S.limit=200;render()};el.appendChild(b)});
}
function uniq(k){return [...new Set(D.map(d=>d[k]).filter(Boolean))]}
function init(){
  const cats=Object.keys(CAT);
  chips("f-cat","cat",cats,Object.fromEntries(cats.map(c=>[c,CATCOL[CAT[c][0]]])));
  chips("f-stage","stage",STAGES,PAL.stage);
  chips("f-path","path",["State significant (SSD)","Council DA","HDA declaration","Trade press"]);
  chips("f-bt","bt",["Integrated village (ILU + care)","Retirement village (ILU)","Residential aged care","Multi-purpose service","Serviced apartments","Small-household care home","Land lease community (over 55s)","Community apartment project (over 55s)"]);
  chips("f-opt","opt",["Not-for-profit","For-profit","Club-affiliated","Government (NSW Health)","Government","Local council","Not recorded"]);
  chips("f-size","size",["Major (20+ NSW sites)","Mid-size (5–19 sites)","Small (1–4 sites)"]);
  const r=$("f-reg");r.innerHTML=`<option value="">All of NSW</option><option value="@syd">Greater Sydney (all)</option><option value="@reg">Regional NSW (all)</option>`+
    `<optgroup label="Greater Sydney">${REG_ORDER.slice(0,8).map(x=>`<option>${x}</option>`).join("")}</optgroup><optgroup label="Regional NSW">${REG_ORDER.slice(8).map(x=>`<option>${x}</option>`).join("")}</optgroup>`;
  r.onchange=()=>{S.reg=r.value;S.limit=200;autoView();render()};
  const ops=Object.entries(D.reduce((a,d)=>(a[d.op]=(a[d.op]||0)+1,a),{})).sort((a,b)=>b[1]-a[1]);
  $("f-op").innerHTML=`<option value="">All operators</option>`+ops.map(([o,n])=>`<option value="${esc(o)}">${esc(o)} (${n})</option>`).join("");
  $("f-op").onchange=e=>{S.op=e.target.value;S.limit=200;render()};
  $("q").oninput=e=>{S.q=e.target.value.trim().toLowerCase();S.limit=200;render()};
  ["club","arch","am","flag"].forEach(k=>$("f-"+k).onchange=e=>{S[k]=e.target.checked;S.limit=200;render()});
  $("reset").onclick=()=>{["cat","bt","opt","size","stage","path"].forEach(k=>S[k].clear());Object.assign(S,{reg:"",op:"",q:"",club:false,arch:false,am:false,flag:false,limit:200});
    document.querySelectorAll(".chip").forEach(c=>c.setAttribute("aria-pressed","false"));$("q").value="";$("f-reg").value="";$("f-op").value="";["club","arch","am","flag"].forEach(k=>$("f-"+k).checked=false);render()};
  $("views").innerHTML=Object.keys(VIEWS).map(v=>`<button type="button" class="chip" data-view="${v}" aria-pressed="${v===S.view}">${v}</button>`).join("");
  $("views").onclick=e=>{const b=e.target.closest("[data-view]");if(!b)return;S.view=b.dataset.view;goView();render()};
  document.querySelectorAll("th[data-k]").forEach(th=>th.onclick=()=>{const k=th.dataset.k;S.dir=(S.sort===k)?-S.dir:(["ilu","beds","first"].includes(k)?-1:1);S.sort=k;render()});
  $("moreb").onclick=()=>{S.limit+=200;render()};
  initMap();
  render();
  goView();
}
function autoView(){const m={"Central Coast":"Central Coast & Hunter","Hunter":"Central Coast & Hunter","Illawarra & South Coast":"Illawarra & Highlands","Southern Highlands & Tablelands":"Illawarra & Highlands","Mid North Coast":"North Coast","Northern Rivers":"North Coast"};
  S.view=SYDR.has(S.reg)||S.reg==="@syd"?"Greater Sydney":(m[S.reg]||(S.reg&&S.reg!=="@reg"?"":"All NSW"));if(!S.view){fitResults()}else goView()}
function pass(d,skip){
  if(skip!=="cat"&&S.cat.size&&!S.cat.has(d.cat))return false;
  if(skip!=="bt"&&S.bt.size&&!S.bt.has(d.bt))return false;
  if(skip!=="stage"&&S.stage.size&&!S.stage.has(d.stage))return false;
  if(skip!=="path"&&S.path.size&&!S.path.has(d.path))return false;
  if(skip!=="opt"&&S.opt.size&&!S.opt.has(d.opt))return false;
  if(skip!=="size"&&S.size.size&&!S.size.has(d.size))return false;
  if(S.reg){if(S.reg==="@syd"){if(d.syd!=="Greater Sydney")return false}else if(S.reg==="@reg"){if(d.syd!=="Regional NSW")return false}else if(d.region!==S.reg)return false}
  if(S.op&&d.op!==S.op)return false;
  if(S.club&&!d.club)return false; if(S.arch&&!(d.arch&&!/^not (confirmed|found|recorded|named)/i.test(d.arch)))return false;
  if(S.am&&!d.am)return false; if(S.flag&&!d.flag)return false;
  if(S.q){const h=[d.name,(d.also||[]).join(" "),d.op,d.sub,d.lga,d.arch,d.club,d.am,d.app,d.addr].join(" ").toLowerCase();if(!h.includes(S.q))return false}
  return true;
}
function counts(id,key){document.querySelectorAll(`#${id} .chip`).forEach(c=>{const v=c.dataset.v;c.querySelector(".n").textContent=D.filter(d=>d[key]===v&&pass(d,key)).length})}
function render(){
  const F0=D.filter(d=>pass(d));
  updateMarkers(F0);
  const F=S.inview&&MAP?F0.filter(d=>d.lat!=null&&MAP.getBounds().contains([d.lat,d.lng])):F0;
  counts("f-cat","cat");counts("f-stage","stage");counts("f-path","path");counts("f-bt","bt");counts("f-opt","opt");counts("f-size","size");
  const built=F0.filter(d=>d.cat[0]!=="C");
  const sIlu=built.reduce((a,d)=>a+(d.ilu||0),0),sBeds=built.reduce((a,d)=>a+(d.beds||0),0);
  const pipe=F0.filter(d=>d.cat[0]==="C"&&d.stage!=="Withdrawn or lapsed");
  $("tbmeta").innerHTML=[["Built sites",built.length],["ILUs",sIlu],["Care beds",sBeds],["Pipeline projects",pipe.length],["Pipeline homes",pipe.reduce((a,d)=>a+(d.ilu||0),0)],["Pipeline beds",pipe.reduce((a,d)=>a+(d.beds||0),0)]].map(([l,v])=>`<div><span>${l}</span><b>${fmt(v)}</b></div>`).join("");
  const k=S.sort,dir=S.dir;
  F.sort((a,b)=>{let x=a[k],y=b[k];if(k==="am"){x=(a.club?"0":"1")+(a.am||"~");y=(b.club?"0":"1")+(b.am||"~")}
    if(x==null||x==="")return 1;if(y==null||y==="")return -1;return (typeof x==="number"?x-y:String(x).localeCompare(String(y)))*dir});
  document.querySelectorAll("th[data-k]").forEach(th=>th.dataset.k===k?th.setAttribute("aria-sort",dir>0?"ascending":"descending"):th.removeAttribute("aria-sort"));
  $("sum").textContent=`${fmt(F.length)} of ${fmt(D.length)} sites`+(S.inview?" in map view":"");
  $("tb").innerHTML=F.slice(0,S.limit).map(d=>{const c=CAT[d.cat];const i=D.indexOf(d);
    const opened=d.first?`<span class="cat ${c[1]}">${c[0]}</span> ${esc(d.yd||d.first)}`:`<span class="cat ${c[1]}">${c[0]}</span> <span class="sm">${d.cat[0]==="C"?esc(d.yr):"–"}</span>`;
    const fac=(d.club?`<span class="pill club">Club: ${esc(d.club.split(":")[0])}</span>`:"")+(d.am?`<span class="sm">${esc(d.am.length>90?d.am.slice(0,88)+"…":d.am)}</span>`:"")+(d.flag?`<span class="pill">${esc(d.flag)}</span>`:"");
    return `<tr class="row${S.sel===i?" sel":""}" data-i="${i}"><td><div class="nm">${esc(d.name)}</div>${d.also?`<div class="sm">${esc(d.also.slice(0,3).join(" · "))}${d.also.length>3?" +"+(d.also.length-3):""}</div>`:""}</td>
      <td>${esc(d.op)}<div class="sm">${esc(d.opt)}</div></td><td>${esc(d.sub)}<div class="sm">${esc(d.lga)} · ${esc(d.region)}</div></td><td>${esc(d.bt)}</td>
      <td style="white-space:nowrap">${opened}</td><td class="num">${d.ilu?fmt(d.ilu):""}</td><td class="num">${d.beds?fmt(d.beds):""}</td><td>${fac}</td>
      <td>${d.arch?esc(d.arch)+(d.conf?` <span class="conf">${esc(d.conf)}</span>`:""):""}</td></tr>`}).join("");
  $("more").hidden=F.length<=S.limit;
  $("tb").onclick=e=>{const tr=e.target.closest("tr.row");if(!tr)return;S.sel=+tr.dataset.i;showDet();markRows();flyTo(S.sel)};
  document.querySelectorAll("#views .chip").forEach(b=>b.setAttribute("aria-pressed",b.dataset.view===S.view));
}
function showDet(){
  const d=D[S.sel];const el=$("det");if(!d){el.hidden=true;return}
  const row=(l,v)=>v?`<dt>${l}</dt><dd>${v}</dd>`:"";
  el.hidden=false;
  el.innerHTML=`<div><h3>${esc(d.name)}</h3><div class="sm" style="color:var(--ink2)">${esc(d.sub)}, ${esc(d.lga)} · ${esc(d.region)}</div>
    <dl style="margin-top:10px">${row("Operator",esc(d.op)+" · "+esc(d.opt)+(d.size&&d.size!=="Pipeline"?" · "+esc(d.size):""))}${row("Type",esc(d.bt)+(d.form?" · "+esc(d.form):""))}
    ${row("Category",esc(CAT[d.cat][2]))}${d.cat[0]==="C"?row("Planning",esc(d.path||"")+" · "+esc(d.stage||"")+(d.pst&&d.pst!==d.stage?" ("+esc(d.pst)+")":"")):row("Opening",esc(d.yr))}
    ${row("Application",appLink(d))}${row("HDA register",esc(d.hda||""))}${d.press?row("Press",`<a href="${esc(d.press)}" target="_blank" rel="noopener">The Weekly Source</a>`):""}${row("Address",esc(d.addr))}${row("Cost",money(d.civ))}${row("Lodged",esc(d.lodged))}${row("Determined",esc(d.detd))}${row("DA types",esc(d.dtypes))}${row("ILUs",d.ilu?fmt(d.ilu)+(d.iluNote?` (research: ${esc(d.iluNote)})`:""):(d.iluNote?esc(d.iluNote):""))}
    ${row("Care beds",d.beds?fmt(d.beds):(d.bedNote?esc(d.bedNote):""))}${row("Govt funding 2024-25",d.fund?"$"+d.fund.toFixed(1)+"m"+(d.beds?" · $"+Math.round(d.fund*1000/d.beds)+"k per bed":""):"")}${row("Also on site",d.also?esc(d.also.join(" · ")):"")}</dl></div>
    <div><dl>${row("Club",esc(d.club))}${row("Facilities",esc(d.am))}${row("Architect",esc(d.arch)+(d.conf?" · confidence "+esc(d.conf):""))}${row("Notes",esc(d.note))}${row("Source",esc(d.src))}${row("Flag",esc(d.flag))}</dl>
    ${!d.arch&&!d.am?`<p style="color:var(--ink2);margin:8px 0 0">Facilities and architect not yet researched for this site.</p>`:""}</div>`;
}
function markRows(){document.querySelectorAll("tr.row").forEach(r=>r.classList.toggle("sel",+r.dataset.i===S.sel))}
let MAP=null,LAYER=null,MK={},BASES={},SIG="",TILEFAIL=0,TILEOK=0;
function colorOf(d){if(S.cby==="stage")return PAL.stage[d.stage||"Built site"];return S.cby==="cat"?PAL.cat[CAT[d.cat][0]]:(PAL[S.cby][d[S.cby]]||"#888")}
function appLink(d){if(!d.app)return "";const t=esc(d.app);return d.url?`<a href="${esc(d.url)}" target="_blank" rel="noopener">${t}</a>`:t}
function money(v){return v?"$"+v.toFixed(1)+"m":""}
function radius(d){return Math.max(5,Math.min(22,3+Math.sqrt((d.ilu||0)+(d.beds||0))*0.55))}
function popupHtml(d,i){const c=CAT[d.cat];const r=(l,v)=>v?`<dt>${l}</dt><dd>${v}</dd>`:"";
  return `<div class="pp"><h4>${esc(d.name)}</h4><div class="sm">${esc(d.sub)}, ${esc(d.lga)}${d.approx?" · approximate location":""}</div><dl>
  ${r("Operator",esc(d.op))}${r("Type",esc(d.bt))}${r("Opened",d.first?esc(d.yd||d.first):esc(c[2]+(d.cat[0]==="C"?": "+d.yr:"")))}
  ${r("Application",appLink(d))}${r("HDA",esc(d.hda?d.hda.split("; ").map(x=>x.replace(/^HDA EOI (\d+) \(([^)]*)\): /,"EOI $1: ")).join("; "):""))}${d.press?r("Press",`<a href="${esc(d.press)}" target="_blank" rel="noopener">The Weekly Source</a>`):""}${r("Cost",money(d.civ))}
  ${r("ILUs",d.ilu?fmt(d.ilu):"")}${r("Care beds",d.beds?fmt(d.beds):"")}${r("Govt funding",d.fund?"$"+d.fund.toFixed(1)+"m (2024-25)":"")}${r("Club",d.club?esc(d.club.split(":")[0]):"")}${r("Architect",esc(d.arch||""))}</dl>
  <button type="button" data-det="${i}">Show full details</button></div>`}
function initMap(){
  if(typeof L==="undefined"){$("map").innerHTML='<p style="padding:20px">The map library did not load. Check your connection and reload.</p>';return}
  MAP=L.map("map",{preferCanvas:false,zoomControl:true,worldCopyJump:false,minZoom:5,maxZoom:18});
  const att={esri:"Tiles © Esri — Esri, HERE, Garmin, FAO, NOAA, USGS, © OpenStreetMap contributors",osm:"© OpenStreetMap contributors"};
  BASES={
    topo:L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:att.esri}),
    otm:L.tileLayer("https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxZoom:17,subdomains:"abc",attribution:"Map data © OpenStreetMap contributors, SRTM · style © OpenTopoMap (CC-BY-SA)"}),
    osm:L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:att.osm}),
    sat:L.layerGroup([L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Imagery © Esri, Maxar, Earthstar Geographics"}),
         L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",{maxZoom:19})]),
    light:L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",{maxZoom:19,subdomains:"abcd",attribution:"© OpenStreetMap contributors © CARTO"})};
  Object.values(BASES).forEach(b=>{const ls=b.eachLayer?[]:[b];if(b.eachLayer)b.eachLayer(l=>ls.push(l));ls.forEach(l=>{l.on("tileerror",()=>{TILEFAIL++;checkTiles()});l.on("tileload",()=>{TILEOK++})})});
  if(BM)BASES.nsw=builtInBase();
  let bm="osm";try{bm=localStorage.getItem("nswll-bm3")||"osm"}catch(e){}
  if(!(bm in BASES)&&bm!=="nsw")bm="osm";$("bm").value=bm;setBase(bm);
  $("bm").onchange=e=>{setBase(e.target.value);try{localStorage.setItem("nswll-bm3",e.target.value)}catch(_){}};
  L.control.scale({imperial:false}).addTo(MAP);
  $("cby").onchange=e=>{S.cby=e.target.value;SIG="";render()};
  $("clus").onchange=e=>{S.clus=e.target.checked;SIG="";render()};
  $("inview").onchange=e=>{S.inview=e.target.checked;S.limit=200;render()};
  $("fit").onclick=fitResults;
  $("fs").onclick=()=>{const p=$("mappanel");if(document.fullscreenElement){document.exitFullscreen()}else if(p.requestFullscreen){p.requestFullscreen().catch(()=>{})}};
  document.addEventListener("fullscreenchange",()=>{$("map").style.height=document.fullscreenElement?"calc(100vh - 150px)":"";setTimeout(()=>MAP.invalidateSize(),100)});
  MAP.on("moveend",()=>{if(S.inview)render()});
  MAP.on("popupopen",e=>{const b=e.popup.getElement().querySelector("[data-det]");if(b)b.onclick=()=>{S.sel=+b.dataset.det;showDet();markRows();$("det").scrollIntoView({behavior:"smooth",block:"nearest"})}});
  MAP.fitBounds(VIEWS["All NSW"]);
}
let CURBASE="nsw";
function setBase(k){if(k==="nsw"&&!BASES.nsw){if(BM){BASES.nsw=builtInBase()}else if(window.loadBM){window.loadBM().then(b=>{BM=b;BASES.nsw=builtInBase();setBase("nsw")});return}}
  Object.values(BASES).forEach(b=>MAP.removeLayer(b));CURBASE=k;TILEFAIL=0;TILEOK=0;$("mapnote").style.display="none";
  $("map").style.background=k==="nsw"?"#cfe0e8":"#ddd";BASES[k].addTo(MAP);if(k==="nsw")BASES.nsw.refresh()}
const WEB="https://axelkleinarq-web.github.io/nsw-later-living/";
function checkTiles(){if(CURBASE!=="nsw"&&TILEFAIL>4&&TILEOK===0){setBase("nsw");$("bm").value="nsw";$("mapnote").innerHTML="Online maps are blocked here, so the built-in NSW map is shown."+(/github\.io$/.test(location.hostname)?" Check the internet connection.":` For live OpenStreetMap tiles, the AR view and My location, open the web version: <a href="${WEB}" target="_blank" rel="noopener">${WEB.replace("https://","")}</a>`);$("mapnote").style.display="block"}}
/* Built-in base map: Natural Earth 1:10m (public domain), clipped to NSW, drawn in the page with no outside requests */
function builtInBase(){
  const R=L.canvas({padding:0.3,pane:"basePane"});
  if(!MAP.getPane("basePane")){MAP.createPane("basePane").style.zIndex=150;MAP.createPane("labelPane").style.zIndex=350;MAP.getPane("labelPane").style.pointerEvents="none"}
  const g=L.layerGroup(),gj=(d,st)=>L.geoJSON(d,{renderer:R,interactive:false,style:st});
  g.addLayer(gj(BM.land,{stroke:false,fillColor:"#f5f3ec",fillOpacity:1}));
  g.addLayer(gj(BM.ranges,{stroke:false,fillColor:"#d9d2b8",fillOpacity:.45}));
  g.addLayer(gj(BM.urban,{stroke:false,fillColor:"#e3dccf",fillOpacity:1}));
  g.addLayer(gj(BM.lakes,{color:"#9fc3d4",weight:.6,fillColor:"#cfe0e8",fillOpacity:1}));
  g.addLayer(gj(BM.rivers2,{color:"#8fb8cc",weight:1}));g.addLayer(gj(BM.rivers,{color:"#8fb8cc",weight:1.3}));
  g.addLayer(gj(BM.coast,{color:"#8fb3c4",weight:1}));
  g.addLayer(gj(BM.states,{color:"#9a9b9c",weight:1.4,dashArray:"6 4"}));
  g.addLayer(gj(BM.roads,f=>f.properties.t==="M"?{color:"#d99a4e",weight:2}:{color:"#c9b79c",weight:1.2}));
  const labs=L.layerGroup();g.addLayer(labs);
  const mk=(lat,lng,html,cls)=>L.marker([lat,lng],{pane:"labelPane",interactive:false,keyboard:false,icon:L.divIcon({className:"bml "+cls,html,iconSize:null})});
  const P=BM.places.map(p=>({p,m:mk(p[1],p[2],'<i></i>'+esc(p[0]),p[3]<=3?"big":"")}));
  const K=BM.peaks.map(p=>({p,m:mk(p[1],p[2],'▲ '+esc(p[0])+(p[3]?" "+p[3]+" m":""),"peak")}));
  const SB={};D.forEach(d=>{if(!d.sub||d.approx)return;const k=d.sub.toUpperCase();(SB[k]=SB[k]||{n:d.sub,a:0,b:0,c:0});SB[k].a+=d.lat;SB[k].b+=d.lng;SB[k].c++});
  const PN=new Set(BM.places.map(p=>p[0].toUpperCase()));
  const SU=Object.values(SB).filter(o=>!PN.has(o.n.toUpperCase())).map(o=>mk(o.a/o.c,o.b/o.c,esc(o.n.replace(/\b\w+/g,w=>w[0].toUpperCase()+w.slice(1).toLowerCase())),"sub"));
  const N=BM.ranges.features.map(f=>{const b=L.geoJSON(f).getBounds().getCenter();return mk(b.lat,b.lng,esc(f.properties.n),"rng")});
  g.refresh=()=>{labs.clearLayers();const z=MAP.getZoom();
    P.forEach(o=>{const r=o.p[3];if(r<=2||(r<=5&&z>=6)||(r<=7&&z>=7)||z>=8)labs.addLayer(o.m)});
    if(z>=7)K.forEach(o=>labs.addLayer(o.m));if(z<=8)N.forEach(m=>labs.addLayer(m));if(z>=11)SU.forEach(m=>labs.addLayer(m))};
  MAP.on("zoomend",()=>{if(CURBASE==="nsw")g.refresh()});
  MAP.attributionControl.addAttribution("Built-in map: Natural Earth");return g}
function clusterIcon(c){const ms=c.getAllChildMarkers();const n=ms.length;const tally={};ms.forEach(m=>{tally[m.options.fillColor]=(tally[m.options.fillColor]||0)+1});
  const col=Object.entries(tally).sort((a,b)=>b[1]-a[1])[0][0];const sz=n<10?30:n<50?38:n<150?46:54;
  return L.divIcon({html:`<div class="clu" style="width:${sz}px;height:${sz}px;background:${col};color:${txtOn(col)}">${n}</div>`,className:"",iconSize:[sz,sz]})}
function updateMarkers(F){
  if(!MAP)return;const sig=S.cby+S.clus+F.length+":"+F.slice(0,40).map(d=>d.name).join("|")+F.slice(-20).map(d=>d.name).join("|");
  if(sig===SIG)return;SIG=sig;
  if(LAYER)MAP.removeLayer(LAYER);MK={};
  LAYER=S.clus?L.markerClusterGroup({iconCreateFunction:clusterIcon,maxClusterRadius:38,disableClusteringAtZoom:13,showCoverageOnHover:false,spiderfyOnMaxZoom:true}):L.featureGroup();
  F.forEach(d=>{if(d.lat==null)return;const i=D.indexOf(d);const col=colorOf(d);
    const m=L.circleMarker([d.lat,d.lng],{radius:radius(d),fillColor:col,color:d.cat[0]==="C"?"#3f7a16":"#ffffff",weight:d.cat[0]==="C"?2.5:1.3,fillOpacity:d.cat[0]==="C"?0.9:0.9,dashArray:d.cat[0]==="C"?"3 2":null});
    m.bindTooltip(esc(d.name),{direction:"top",offset:[0,-4]});m.bindPopup(()=>popupHtml(d,i),{maxWidth:320});
    m.on("click",()=>{S.sel=i;showDet();markRows()});MK[i]=m;LAYER.addLayer(m)});
  LAYER.addTo(MAP);legend();
}
function legend(){const p=S.cby==="cat"?Object.entries(PAL.cat).map(([k,v])=>[CATLBL[k],v]):Object.entries(PAL[S.cby]);
  $("legend").innerHTML=p.map(([l,c])=>`<span><i style="background:${c}${c==="#d9efc7"?";outline:2px dashed #3f7a16;outline-offset:-2px":""}"></i>${esc(l)}</span>`).join("")+`<span>Marker size scales with ILUs plus beds. Numbered circles group nearby sites; click to zoom in.</span>`}
function goView(){if(!MAP||!S.view||!VIEWS[S.view])return;MAP.flyToBounds(VIEWS[S.view],{duration:0.6})}
function fitResults(){if(!MAP)return;const pts=D.filter(d=>pass(d)&&d.lat!=null).map(d=>[d.lat,d.lng]);if(pts.length)MAP.flyToBounds(L.latLngBounds(pts).pad(0.08),{duration:0.6,maxZoom:14});S.view="";render()}
function flyTo(i){const m=MK[i];const d=D[i];if(!m||!MAP){$("det").scrollIntoView({block:"nearest"});return}
  $("mappanel").scrollIntoView({behavior:"smooth",block:"start"});
  const open=()=>m.openPopup();
  if(S.clus&&LAYER.zoomToShowLayer){LAYER.zoomToShowLayer(m,()=>{MAP.setView([d.lat,d.lng],Math.max(MAP.getZoom(),14));setTimeout(open,350)})}
  else{MAP.flyTo([d.lat,d.lng],15,{duration:0.6});setTimeout(open,700)}}
init();


/* ---------- My location on the map, and the AR camera view ----------
   AR method follows AK Racing live view: rear camera behind an SVG overlay, GPS from watchPosition,
   heading from webkitCompassHeading (iPhone) or deviceorientationabsolute (Android), plus magnetic declination.
   Test on a desktop with ?arsim&lat=-34.386&lon=150.902&hdg=0 (drag to turn). */
{
const WEBURL="https://axelkleinarq-web.github.io/nsw-later-living/";
const RAD=Math.PI/180,RE=6371e3;
const dist=(a,b)=>{const p=(b.lat-a.lat)*RAD,l=(b.lon-a.lon)*RAD,h=Math.sin(p/2)**2+Math.cos(a.lat*RAD)*Math.cos(b.lat*RAD)*Math.sin(l/2)**2;return 2*RE*Math.asin(Math.sqrt(h))};
const brg=(a,b)=>{const y=Math.sin((b.lon-a.lon)*RAD)*Math.cos(b.lat*RAD),x=Math.cos(a.lat*RAD)*Math.sin(b.lat*RAD)-Math.sin(a.lat*RAD)*Math.cos(b.lat*RAD)*Math.cos((b.lon-a.lon)*RAD);return (Math.atan2(y,x)/RAD+360)%360};
const adiff=(a,b)=>(a-b+540)%360-180;
const p3=a=>String(Math.round((a%360+360)%360)).padStart(3,"0");
const pt=["N","NE","E","SE","S","SW","W","NW"],card=a=>pt[Math.round(((a%360)+360)%360/45)%8];
const fmtD=m=>m<1000?Math.round(m/10)*10+" m":(m<10000?(m/1000).toFixed(1):Math.round(m/1000))+" km";
const decl=lon=>12.8-(151.2-lon)*0.45; /* magnetic declination across NSW: about 12.8° E at Sydney, 8.5° E at Broken Hill */
const onWeb=/github\.io$/.test(location.hostname);
const AR={on:false,pos:null,acc:null,hdg:null,cacc:null,pitch:0,trim:0,km:10,sel:null,raf:0,watch:null,stream:null,wl:null,sim:/[?&]arsim\b/.test(location.search)};
try{AR.trim=+localStorage.getItem("nswll-artrim")||0;const k=localStorage.getItem("nswll-arkm");if(k!==null)AR.km=+k}catch(e){}
const save=()=>{try{localStorage.setItem("nswll-artrim",AR.trim);localStorage.setItem("nswll-arkm",AR.km)}catch(e){}};
let msgT=0;
function msg(h,ms){const el=$("armsg");el.innerHTML=h;el.hidden=false;clearTimeout(msgT);msgT=setTimeout(()=>el.hidden=true,ms||7000)}
function webHint(){return onWeb?"":` Open the web version to use it: <a href="${WEBURL}" target="_blank" rel="noopener">${WEBURL.replace("https://","")}</a>`}

/* filter summary for the AR header */
function filterText(){const a=[];if(S.op)a.push(S.op);if(S.reg)a.push(S.reg==="@syd"?"Greater Sydney":S.reg==="@reg"?"Regional NSW":S.reg);
  ["cat","stage","path","bt","opt","size"].forEach(k=>S[k].forEach(v=>a.push(k==="cat"?CAT[v][2]:v)));if(S.q)a.push('"'+S.q+'"');
  ["club","arch","am","flag"].forEach(k=>{if(S[k])a.push({club:"Club co-located",arch:"Architect recorded",am:"Facilities recorded",flag:"Flagged"}[k])});
  return a.length?"Filter: "+a.join(" · "):"No filter: all sites"}
const pts=()=>{const o=[];D.forEach((d,i)=>{if(d.lat!=null&&pass(d))o.push([d,i])});return o};

/* ---- open, start, close ---- */
function openAR(){$("ar").hidden=false;document.documentElement.style.overflow="hidden";AR.sel=null;$("arcard").hidden=true;
  $("arkm").value=String(AR.km);const n=pts().length;
  $("arintro").hidden=false;$("arn").textContent=fmt(n)+(n===1?" site":" sites");$("arf").textContent=filterText();
  if(AR.sim)start()}
async function start(){
  $("arintro").hidden=true;AR.on=true;
  if(AR.sim){simInit();loop();return}
  if(!window.isSecureContext||!navigator.mediaDevices||!navigator.geolocation){msg("This browser cannot give the page camera, location and compass access."+webHint(),15000)}
  try{if(typeof DeviceOrientationEvent!=="undefined"&&DeviceOrientationEvent.requestPermission){const r=await DeviceOrientationEvent.requestPermission();if(r!=="granted")msg("Motion access was refused, so there is no compass. On iPhone: Settings → Apps → Safari → Motion & Orientation Access.",12000)}}catch(e){}
  addEventListener("deviceorientation",onO,true);addEventListener("deviceorientationabsolute",onA,true);
  if(navigator.geolocation)AR.watch=navigator.geolocation.watchPosition(onP,e=>msg("No location: "+esc(e.message)+"."+(e.code===1?webHint():""),12000),{enableHighAccuracy:true,maximumAge:2000,timeout:20000});
  try{AR.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"},width:{ideal:1920},height:{ideal:1080}},audio:false});$("arcam").srcObject=AR.stream}
  catch(e){msg("The camera is not available here, so labels show on a dark background."+webHint(),12000)}
  try{if(navigator.wakeLock)AR.wl=await navigator.wakeLock.request("screen")}catch(e){}
  loop()}
function closeAR(){AR.on=false;cancelAnimationFrame(AR.raf);$("ar").hidden=true;document.documentElement.style.overflow="";
  removeEventListener("deviceorientation",onO,true);removeEventListener("deviceorientationabsolute",onA,true);
  if(AR.watch!=null&&navigator.geolocation)navigator.geolocation.clearWatch(AR.watch);AR.watch=null;
  if(AR.stream)AR.stream.getTracks().forEach(t=>t.stop());AR.stream=null;$("arcam").srcObject=null;
  try{if(AR.wl)AR.wl.release()}catch(e){}AR.wl=null}

/* ---- sensors (same handling as AK Racing) ---- */
const sa=()=>(((screen.orientation&&screen.orientation.angle)||window.orientation||0)+360)%360;
const smooth=(a,b,k)=>a==null?b:(a+adiff(b,a)*k+360)%360;
const dc=()=>AR.pos?decl(AR.pos.lon):12.5;
let absSeen=false;
function tilt(e){if(e.beta!=null)AR.pitch=AR.pitch*.8+(e.beta-90)*.2}
function onO(e){tilt(e);if(e.webkitCompassHeading!=null){AR.hdg=smooth(AR.hdg,(e.webkitCompassHeading+sa()+dc()+360)%360,.25);AR.cacc=e.webkitCompassAccuracy}
  else if(!absSeen&&e.absolute&&e.alpha!=null)AR.hdg=smooth(AR.hdg,(360-e.alpha+sa()+dc())%360,.25)}
function onA(e){absSeen=true;tilt(e);if(e.alpha!=null)AR.hdg=smooth(AR.hdg,(360-e.alpha+sa()+dc())%360,.25)}
function onP(p){AR.pos={lat:p.coords.latitude,lon:p.coords.longitude};AR.acc=p.coords.accuracy}
function simInit(){const q=new URLSearchParams(location.search);AR.pos={lat:+(q.get("lat")||-34.386),lon:+(q.get("lon")||150.902)};AR.acc=8;AR.hdg=+(q.get("hdg")||0);AR.pitch=0}

/* ---- drawing ---- */
function fov(W,H){const port=H>=W,lo=port?H:W,sh=port?W:H;let a,b;
  if(lo/sh>=4/3){a=67;b=2*Math.atan(Math.tan(33.5*RAD)*sh/lo)/RAD}else{b=53.1;a=2*Math.atan(Math.tan(26.55*RAD)*lo/sh)/RAD}
  return port?{fh:b,fv:a}:{fh:a,fv:b}}
function loop(){AR.raf=requestAnimationFrame(loop);draw()}
function draw(){
  const W=innerWidth,Hh=innerHeight,svg=$("arov"),P=pts();
  if(!AR.pos||AR.hdg==null){svg.innerHTML=`<text x="${W/2}" y="${Hh/2}" fill="#fff" font-size="18" text-anchor="middle">${AR.pos?"Waiting for the compass…":"Waiting for your location…"}</text>`;$("arstat").textContent=fmt(P.length)+" sites in the filter";return}
  const H=(AR.hdg+AR.trim+360)%360,{fh,fv}=fov(W,Hh),TX=W/2/Math.tan(fh/2*RAD),TY=Hh/2/Math.tan(fv/2*RAD);
  const proj=b=>{const l=adiff(b,H);if(Math.abs(l)>85)return null;return{x:W/2+Math.tan(l*RAD)*TX,y:Hh/2+Math.tan(AR.pitch*RAD)*TY/Math.cos(l*RAD)}};
  const lim=AR.km>0?AR.km*1000:Infinity,near=[];
  for(const [d,i] of P){const t={lat:d.lat,lon:d.lng},m=dist(AR.pos,t);if(m<=lim)near.push({d,i,m,b:brg(AR.pos,t)})}
  near.sort((a,b)=>a.m-b.m);
  $("arstat").textContent=`${fmt(near.length)} of ${fmt(P.length)} filtered sites within ${AR.km>0?AR.km+" km":"NSW"} · facing ${p3(H)}° ${card(H)}`+(AR.acc?` · GPS ±${Math.round(AR.acc)} m`:"");
  let s="";const hz=proj(H);const hy=hz?hz.y:Hh/2;
  s+=`<line x1="0" y1="${hy}" x2="${W}" y2="${hy}" stroke="rgba(255,255,255,.35)" stroke-width="1"/>`;
  for(let a=Math.ceil((H-fh/2)/10)*10;a<=H+fh/2;a+=10){const p=proj(a);if(!p)continue;const big=a%30===0;
    s+=`<line x1="${p.x}" y1="${p.y-(big?9:5)}" x2="${p.x}" y2="${p.y}" stroke="rgba(255,255,255,.6)" stroke-width="1.5"/>`;
    if(big){const h=(a%360+360)%360;s+=`<text x="${p.x}" y="${p.y+18}" fill="rgba(255,255,255,.75)" font-size="12" font-weight="700" text-anchor="middle">${({0:"N",90:"E",180:"S",270:"W"})[h]||p3(h)}</text>`}}
  const rows=[],left=[],right=[],RH=46,top=$("artop").offsetHeight+8;let drawn=0;
  for(const o of near.slice(0,80)){const p=proj(o.b);
    if(!p||p.x<-10||p.x>W+10){(adiff(o.b,H)<0?left:right).push(o);continue}
    if(drawn>=40)continue;
    const sel=AR.sel===o.i,d=o.d,fs=sel?15:13.5;
    const n1=d.name.length>32?d.name.slice(0,31)+"…":d.name;
    const n2=fmtD(o.m)+" · "+[d.ilu?fmt(d.ilu)+" ILUs":"",d.beds?fmt(d.beds)+" beds":"",d.cat[0]==="C"?(d.stage||"Pipeline"):""].filter(Boolean).join(" · ");
    const w=Math.min(W-12,Math.max(n1.length*fs*.56,n2.length*(fs-1.5)*.54)+24);
    const x=Math.max(w/2+6,Math.min(W-w/2-6,p.x));
    let r=0;while(rows[r]&&rows[r].some(q=>Math.abs(q.x-x)<(q.w+w)/2+6))r++;
    const yb=p.y-26-r*(RH+6);if(yb-RH<top)continue;
    (rows[r]=rows[r]||[]).push({x,w});drawn++;
    const col=colorOf(d),c=esc(col);
    s+=`<g data-i="${o.i}" style="cursor:pointer"><line x1="${p.x}" y1="${p.y}" x2="${x}" y2="${yb}" stroke="${sel?"#fff":"rgba(255,255,255,.7)"}" stroke-width="${sel?2.5:1.5}"/>
<circle cx="${p.x}" cy="${p.y}" r="${sel?7:5}" fill="${c}" stroke="#fff" stroke-width="1.5"/>
<rect x="${x-w/2}" y="${yb-RH}" width="${w}" height="${RH}" rx="8" fill="${sel?"rgba(20,24,28,.92)":"rgba(20,24,28,.74)"}" stroke="${sel?"#fff":"none"}"/>
<rect x="${x-w/2}" y="${yb-RH}" width="6" height="${RH}" rx="3" fill="${c}"/>
<text x="${x-w/2+14}" y="${yb-RH+19}" fill="#fff" font-size="${fs}" font-weight="700">${esc(n1)}</text>
<text x="${x-w/2+14}" y="${yb-9}" fill="rgba(255,255,255,.85)" font-size="${fs-1.5}">${esc(n2)}</text></g>`}
  const side=(arr,isR)=>{if(!arr.length)return"";const o=arr[0],cx=isR?W-30:30,cy=Hh*.56;
    return `<g data-i="${o.i}"><circle cx="${cx}" cy="${cy}" r="24" fill="rgba(105,190,40,.92)"/><path d="${isR?`M${cx-7} ${cy-11}L${cx+9} ${cy}L${cx-7} ${cy+11}`:`M${cx+7} ${cy-11}L${cx-9} ${cy}L${cx+7} ${cy+11}`}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
<text x="${cx}" y="${cy+42}" fill="#fff" font-size="13" font-weight="700" text-anchor="${isR?"end":"start"}" transform="translate(${isR?10:-10},0)" style="paint-order:stroke;stroke:rgba(0,0,0,.6);stroke-width:4px">${arr.length} more${arr.length?": nearest "+esc(fmtD(o.m)):""}</text></g>`};
  s+=side(left,false)+side(right,true);
  /* radar: sites in range around you, the wedge is what the camera sees */
  const R=54,rx=14+R,ry=Hh-R-56;
  const wedge=(a0,a1)=>{const p=a=>[rx+Math.sin(a*RAD)*R,ry-Math.cos(a*RAD)*R];const [x0,y0]=p(a0),[x1,y1]=p(a1);return `M${rx} ${ry}L${x0} ${y0}A${R} ${R} 0 0 1 ${x1} ${y1}Z`};
  s+=`<circle cx="${rx}" cy="${ry}" r="${R}" fill="rgba(8,12,16,.6)" stroke="rgba(255,255,255,.45)"/><path d="${wedge(-fh/2,fh/2)}" fill="rgba(105,190,40,.28)"/>`;
  const rmax=AR.km>0?lim:Math.max(1000,near.length?near[Math.min(near.length-1,30)].m:1000);
  near.slice(0,300).forEach(o=>{const a=adiff(o.b,H),k=Math.min(1,o.m/rmax)*R;s+=`<circle cx="${rx+Math.sin(a*RAD)*k}" cy="${ry-Math.cos(a*RAD)*k}" r="${AR.sel===o.i?4:2.6}" fill="${AR.sel===o.i?"#fff":esc(colorOf(o.d))}"/>`});
  const na=adiff(0,H);s+=`<text x="${rx+Math.sin(na*RAD)*(R+9)}" y="${ry-Math.cos(na*RAD)*(R+9)+4}" fill="#fff" font-size="11" font-weight="700" text-anchor="middle">N</text><circle cx="${rx}" cy="${ry}" r="3" fill="#fff"/>`;
  s+=`<path d="M${W/2} ${Hh/2-14}V${Hh/2-4}M${W/2} ${Hh/2+4}V${Hh/2+14}M${W/2-14} ${Hh/2}H${W/2-4}M${W/2+4} ${Hh/2}H${W/2+14}" stroke="rgba(255,255,255,.7)" stroke-width="2"/>`;
  if(AR.trim)s+=`<text x="${W-12}" y="${Hh-130}" fill="#fff" font-size="12" text-anchor="end" opacity=".85">compass trim ${AR.trim>0?"+":""}${AR.trim}°</text>`;
  svg.innerHTML=s;
  if(AR.cacc!=null&&(AR.cacc<0||AR.cacc>25)&&!AR.warned){AR.warned=true;msg("The compass is uncertain. Wave the phone in a figure eight, away from cars and steel, then check a label against a building you know.",9000)}
  if(AR.sel!=null){const o=near.find(q=>q.i===AR.sel);const e=$("ardist");if(e)e.textContent=o?fmtD(o.m)+" · bearing "+p3(o.b)+"° "+card(o.b):"outside the range"}}

/* ---- tap a label for its card ---- */
function showCard(i){AR.sel=i;const d=D[i],c=$("arcard");const r=(l,v)=>v?`<div><span>${l}</span>${v}</div>`:"";
  c.innerHTML=`<h3>${esc(d.name)}</h3><p class="d" id="ardist"></p>
  <div class="g">${r("Operator",esc(d.op))}${r("Type",esc(d.bt))}${r(d.cat[0]==="C"?"Planning":"Opened",esc(d.cat[0]==="C"?(d.stage||"")+(d.pst&&d.pst!==d.stage?" · "+d.pst:""):(d.yd||d.first||CAT[d.cat][2])))}
  ${r("ILUs",d.ilu?fmt(d.ilu):"")}${r("Care beds",d.beds?fmt(d.beds):"")}${r("Architect",esc(d.arch||""))}${r("Location",esc(d.sub)+(d.approx?" (approximate)":""))}</div>
  <div class="b"><button type="button" id="armap">Show on map</button><button type="button" id="arcx">Close</button></div>`;
  c.hidden=false;$("arcx").onclick=()=>{c.hidden=true;AR.sel=null};
  $("armap").onclick=()=>{closeAR();S.sel=i;showDet();markRows();flyTo(i)}}
let down=null;
$("arov").addEventListener("pointerdown",e=>{down={x:e.clientX,y:e.clientY,h:AR.hdg}});
$("arov").addEventListener("pointermove",e=>{if(AR.sim&&down&&AR.hdg!=null){AR.hdg=(down.h-(e.clientX-down.x)*.15+360)%360}});
$("arov").addEventListener("pointerup",e=>{const moved=down&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>8;down=null;if(moved)return;
  const g=e.target.closest&&e.target.closest("[data-i]");if(g)showCard(+g.dataset.i)});

/* ---- controls ---- */
$("arbtn").onclick=openAR;$("arx").onclick=closeAR;$("argo").onclick=start;$("arx2").onclick=closeAR;
$("arkm").onchange=e=>{AR.km=+e.target.value;save()};
$("arL").onclick=()=>{AR.trim-=2;save()};$("arR").onclick=()=>{AR.trim+=2;save()};$("ar0").onclick=()=>{AR.trim=0;save()};
document.addEventListener("visibilitychange",async()=>{if(!document.hidden&&AR.on){try{if(navigator.wakeLock)AR.wl=await navigator.wakeLock.request("screen")}catch(e){}}});
if(AR.sim)openAR();

/* ---- my location on the map ---- */
let ME=null;
$("loc").onclick=()=>{if(!navigator.geolocation||!MAP){mapMsg("This browser cannot share your location.");return}
  $("loc").textContent="Locating…";
  navigator.geolocation.getCurrentPosition(p=>{$("loc").textContent="My location";const ll=[p.coords.latitude,p.coords.longitude];if(ME)MAP.removeLayer(ME);
    ME=L.layerGroup([L.circle(ll,{radius:p.coords.accuracy,color:"#1a73e8",weight:1,fillOpacity:.12,interactive:false}),L.circleMarker(ll,{radius:7,fillColor:"#1a73e8",color:"#fff",weight:2.5,fillOpacity:1}).bindTooltip("You are here")]).addTo(MAP);
    MAP.flyTo(ll,Math.max(MAP.getZoom(),13),{duration:.6})},
   e=>{$("loc").textContent="My location";mapMsg("Location unavailable: "+esc(e.message)+"."+(e.code===1?webHint():""))},{enableHighAccuracy:true,timeout:15000,maximumAge:30000})};
function mapMsg(h){const n=$("mapnote");n.innerHTML=h;n.style.display="block"}
}
