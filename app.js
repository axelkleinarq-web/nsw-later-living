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
  updateMarkers(document.body.dataset.tab==="site"?siteSet():F0);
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
  $("tb").onclick=e=>{const tr=e.target.closest("tr.row");if(!tr)return;S.sel=+tr.dataset.i;showDet();markRows()};
  uiSync(F0.length);
}
function showDet(){
  const d=D[S.sel];const el=$("det"),box=$("detp");if(!d){box.hidden=true;return}
  const row=(l,v)=>v?`<dt>${l}</dt><dd>${v}</dd>`:"";
  box.hidden=false;box.scrollTop=0;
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
function initMap(){
  if(typeof L==="undefined"){$("map").innerHTML='<p style="padding:20px">The map library did not load. Check your connection and reload.</p>';return}
  MAP=L.map("map",{preferCanvas:false,zoomControl:false,worldCopyJump:false,minZoom:5,maxZoom:18});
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
  L.control.zoom({position:"topright"}).addTo(MAP);L.control.scale({imperial:false,position:"bottomright"}).addTo(MAP);
  $("cby").onchange=e=>{S.cby=e.target.value;SIG="";render()};
  $("clus").onchange=e=>{S.clus=e.target.checked;SIG="";render()};
  $("inview").onchange=e=>{S.inview=e.target.checked;S.limit=200;render()};
  $("fit").onclick=fitResults;
  MAP.on("moveend",()=>{if(S.inview)render()});
  MAP.fitBounds(VIEWS["All NSW"]);
}
let CURBASE="nsw";
function setBase(k){if(k==="nsw"&&!BASES.nsw){if(BM){BASES.nsw=builtInBase()}else if(window.loadBM){window.loadBM().then(b=>{BM=b;BASES.nsw=builtInBase();setBase("nsw")});return}}
  Object.values(BASES).forEach(b=>MAP.removeLayer(b));CURBASE=k;TILEFAIL=0;TILEOK=0;$("mapnote").style.display="none";
  $("map").style.background=k==="nsw"?"#cfe0e8":"#ddd";BASES[k].addTo(MAP);if(k==="nsw")BASES.nsw.refresh()}
const WEB="https://axelkleinarq-web.github.io/nsw-later-living/";
function checkTiles(){if(CURBASE!=="nsw"&&TILEFAIL>4&&TILEOK===0){setBase("nsw");$("bm").value="nsw";mapMsg2(/github\.io$/.test(location.hostname)?"No street map available. Check the internet connection.":`Basic map shown here. <a href="${WEB}" target="_blank" rel="noopener">Open the web version</a> for street maps.`);}}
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
    m.bindTooltip(esc(d.name),{direction:"top",offset:[0,-4]});
    m.on("click",()=>{S.sel=i;showDet();markRows();mark(i)});MK[i]=m;LAYER.addLayer(m)});
  LAYER.addTo(MAP);legend();
}
function legend(){const p=S.cby==="cat"?Object.entries(PAL.cat).map(([k,v])=>[CATLBL[k],v]):Object.entries(PAL[S.cby]);
  $("legend").innerHTML=p.map(([l,c])=>`<span><i style="background:${c}${c==="#d9efc7"?";outline:2px dashed #3f7a16;outline-offset:-2px":""}"></i>${esc(l)}</span>`).join("")+`<span>Marker size scales with ILUs plus beds. Numbered circles group nearby sites.</span>`}
function goView(){if(!MAP||!S.view||!VIEWS[S.view])return;MAP.flyToBounds(VIEWS[S.view],{duration:0.6})}
function fitResults(){if(!MAP)return;const pts=D.filter(d=>pass(d)&&d.lat!=null).map(d=>[d.lat,d.lng]);if(pts.length)MAP.flyToBounds(L.latLngBounds(pts).pad(0.08),{duration:0.6,maxZoom:14});S.view="";render()}
/* ---------- Site analysis: one site, its suburb and LGA, set against NSW ----------
   Everything is worked out in the browser. A pin or typed location is never stored or put in the link. */
const lgaOf=d=>d.lga.replace(/ \(NSW\)$/,"").replace(/^MidCoast$/,"Mid-Coast"); /* the sources spell some councils two ways */
const live=d=>d.stage!=="Withdrawn or lapsed",isPipe=d=>d.cat[0]==="C";
const kmTo=(a,b)=>{const r=Math.PI/180,p=(b.lat-a.lat)*r,l=(b.lng-a.lng)*r,h=Math.sin(p/2)**2+Math.cos(a.lat*r)*Math.cos(b.lat*r)*Math.sin(l/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const fmtKm=k=>k<1?Math.round(k*100)*10+" m":k<10?k.toFixed(1)+" km":Math.round(k)+" km";
const SUBS={};D.forEach(d=>{if(!d.sub)return;const k=d.sub.toUpperCase(),o=SUBS[k]=SUBS[k]||{k,name:"",pts:[],ap:[],lgas:{}};if(!o.name||o.name===o.name.toUpperCase())o.name=d.sub;(d.approx?o.ap:o.pts).push(d);o.lgas[lgaOf(d)]=(o.lgas[lgaOf(d)]||0)+1});
Object.values(SUBS).forEach(o=>{const p=o.pts.length?o.pts:o.ap;o.lat=p.reduce((a,d)=>a+d.lat,0)/p.length;o.lng=p.reduce((a,d)=>a+d.lng,0)/p.length;
  if(o.name===o.name.toUpperCase())o.name=o.name.toLowerCase().replace(/(^|[ -])\w/g,c=>c.toUpperCase())});
const LGAS=[...new Set(D.map(lgaOf))].sort();
const A={at:null,sub:"",lga:"",near:new Set(),scope:"sub",pin:false}; /* the site under study */
let PINM=null;
const inSub=d=>!!d.sub&&(d.sub.toUpperCase()===A.sub||A.near.has(d.sub.toUpperCase())),inLga=d=>lgaOf(d)===A.lga;
function siteSet(){return A.at?D.filter(d=>live(d)&&(A.scope==="sub"?inSub(d):inLga(d))):D.filter(live)}
function analyse(at){ /* at: {lat,lng,name,i?,sub?,lga?,note?} */
  A.at=at;A.near.clear();A.pin=false;document.body.classList.remove("pinning");
  if(!at.sub){let b=null,bk=1e9;for(const d of D){if(!d.sub||d.approx)continue;const k=kmTo(at,d);if(k<bk){bk=k;b=d}}
    at.sub=b.sub.toUpperCase();at.lga=lgaOf(b);at.note=`Suburb and LGA are taken from the nearest register site, ${fmtKm(bk)} away. Check them.`}
  A.sub=at.sub;A.lga=at.lga;A.scope="sub";
  $("sq").value="";$("sres").hidden=true;$("detp").hidden=true;bndReset();
  if(document.body.dataset.tab!=="site")setTab("site");else siteDraw(true);
  $("v-site").scrollTop=0}
function analyseSite(i){const d=D[i];analyse({lat:d.lat,lng:d.lng,name:d.name,i,sub:d.sub?d.sub.toUpperCase():"",lga:lgaOf(d),note:d.approx?"This project's location is approximate, so the distances are too.":""})}
function siteStats(F){const b=F.filter(d=>!isPipe(d)),p=F.filter(d=>isPipe(d)&&live(d)),sum=(a,k)=>a.reduce((t,d)=>t+(d[k]||0),0),avg=(a,k)=>{const x=a.filter(d=>d[k]);return x.length?Math.round(sum(x,k)/x.length):null};
  const dated=b.filter(d=>d.cat[0]!=="?"),pc=(n,t)=>t?Math.round(100*n/t):null;
  return{sites:b.length,ilu:sum(b,"ilu"),beds:sum(b,"beds"),aIlu:avg(b,"ilu"),aBeds:avg(b,"beds"),neu:pc(dated.filter(d=>d.cat[0]==="A").length,dated.length),nfp:pc(b.filter(d=>d.opt==="Not-for-profit").length,b.length),
    pp:p.length,pIlu:sum(p,"ilu"),pBeds:sum(p,"beds"),gIlu:pc(sum(p,"ilu"),sum(b,"ilu")),gBeds:pc(sum(p,"beds"),sum(b,"beds")),blank:p.filter(d=>!d.ilu&&!d.beds).length}}
const NSWST=siteStats(D);
/* where no project in the area has a yield recorded, show a dash and not zero */
const yields=x=>x.pp&&x.blank===x.pp?{...x,pIlu:null,pBeds:null,gIlu:null,gBeds:null}:x;
/* ---------- Ageing population ----------
   People by age: rows are all ages, 65+, 75+, 85+; columns are the years in PY.
   DPHI 2024 NSW Population Projections. sub and aus wait for ABS data; a column shows only once it has figures. */
const PY=[2021,2026,2031,2036,2041];
const POP={"nsw":[[8097062,8680297,9161040,9622205,10070467],[1393673,1596808,1791859,1961306,2114176],[620706,755762,888478,1032139,1155918],[179983,206434,253933,328325,389526]],"lga":{"Albury":[[56067,61504,66736,71771,76623],[10703,12677,14555,16287,17684],[4810,6027,7410,8903,10058],[1368,1520,1923,2606,3202]],"Armidale":[[29332,29491,29696,29864,29990],[5375,5513,5660,5687,5688],[2543,2778,2974,3157,3260],[683,740,863,1024,1121]],"Ballina":[[46196,47447,49055,50359,51381],[12209,13327,14482,15363,16064],[5636,6491,7485,8419,9072],[1779,1861,2123,2680,3130]],"Balranald":[[2208,2213,2229,2238,2242],[439,453,469,461,442],[154,186,227,238,239],[46,52,49,63,78]],"Bathurst":[[43674,45874,48327,50351,52074],[7836,8711,9488,10085,10501],[3473,4008,4631,5295,5754],[1000,1031,1210,1532,1798]],"Bayside":[[176229,188520,201115,215974,233269],[25526,29072,33121,37287,41499],[12281,14744,17055,19764,22798],[3749,4661,5595,7077,8370]],"Bega Valley":[[35770,37032,38132,39225,40448],[10150,11134,11855,12399,12857],[4072,4865,5597,6345,6833],[1084,1175,1410,1857,2188]],"Bellingen":[[13203,13322,13478,13608,13703],[3454,3604,3711,3741,3774],[1407,1529,1693,1846,1918],[381,393,435,522,603]],"Berrigan":[[8615,8963,9300,9631,9943],[2738,2902,2982,3074,3173],[1182,1361,1480,1628,1683],[309,345,382,484,536]],"Blacktown":[[399925,458951,491240,528303,563350],[42885,53064,62843,72525,82264],[16313,22093,27375,33245,39081],[4216,5358,7061,9755,12025]],"Bland":[[5544,5575,5603,5626,5649],[1219,1396,1499,1543,1560],[555,662,764,883,944],[152,190,220,275,322]],"Blayney":[[7511,7579,7654,7720,7772],[1482,1590,1650,1684,1655],[626,682,748,829,864],[162,175,196,232,260]],"Blue Mountains":[[78372,79199,79363,79486,79621],[17248,19889,21794,23297,24485],[6870,9031,10837,12340,13305],[1735,2089,2766,3728,4399]],"Bogan":[[2480,2466,2455,2440,2431],[491,492,511,515,507],[261,283,274,281,296],[62,86,97,109,102]],"Bourke":[[2416,2355,2291,2233,2188],[340,432,491,524,525],[134,188,219,269,296],[25,39,54,74,81]],"Brewarrina":[[1487,1454,1418,1383,1361],[222,275,322,344,336],[66,106,140,178,199],[22,19,26,45,56]],"Broken Hill":[[17662,17693,17722,17748,17772],[3974,4557,4890,5037,5063],[1811,2235,2670,3064,3234],[582,610,718,949,1132]],"Burwood":[[40440,45114,50154,53949,57315],[5984,7086,8462,9885,11224],[3017,3525,4279,5233,6165],[1127,1074,1230,1641,2037]],"Byron":[[36106,37073,38316,39329,40116],[6512,7375,7969,8398,8725],[2132,2867,3560,4046,4289],[570,573,730,1032,1263]],"Cabonne":[[13767,14021,14309,14545,14747],[2859,3036,3169,3202,3225],[1227,1439,1510,1628,1689],[299,355,437,530,542]],"Camden":[[120083,154046,169406,194107,237201],[11551,16918,22137,27841,35189],[4498,6933,9412,12586,16651],[1161,1498,2056,3064,4289]],"Campbelltown":[[177778,191723,203986,214789,223342],[23038,27914,32437,35933,39257],[8466,11709,14940,18148,20770],[1911,2400,3318,4828,6125]],"Canada Bay":[[89685,93395,100331,105749,109314],[14825,16633,19073,21225,22986],[6848,8185,9674,11226,12734],[2172,2426,2925,3797,4471]],"Canterbury-Bankstown":[[372459,387488,409300,429013,444006],[54608,64361,74426,83162,90697],[25404,30568,36905,44428,51139],[8247,9221,10995,14269,17554]],"Carrathool":[[2873,2923,2966,3008,3044],[394,476,541,589,605],[167,177,212,266,309],[48,51,54,62,82]],"Central Coast":[[348493,362745,378393,393547,408388],[75774,82636,89194,94146,98212],[35629,41147,46202,51573,55682],[10420,11168,13236,16379,18571]],"Central Darling":[[1758,1741,1719,1698,1688],[347,395,419,421,416],[117,178,216,234,242],[10,29,48,68,80]],"Cessnock":[[64120,70304,77066,83610,90019],[10566,12986,14950,16656,18051],[4136,5942,7555,9088,10198],[1127,1456,2047,2921,3574]],"Clarence Valley":[[54212,54761,55464,56042,56484],[14483,15366,16117,16538,16863],[6312,7059,7818,8599,9066],[1721,1722,1974,2424,2765]],"Cobar":[[4098,4100,4099,4101,4099],[676,803,869,874,858],[291,353,427,503,533],[73,89,109,138,167]],"Coffs Harbour":[[78781,80291,82238,83814,85052],[17800,19283,20608,21639,22455],[7825,8973,10296,11589,12401],[2289,2386,2718,3434,4033]],"Coolamon":[[4403,4567,4718,4856,4980],[1006,1053,1091,1123,1139],[469,524,571,611,636],[149,154,171,204,226]],"Coonamble":[[3833,3855,3883,3904,3924],[718,809,891,937,946],[319,373,421,480,524],[83,104,120,145,164]],"Cootamundra-Gundagai":[[11390,11482,11573,11657,11728],[3141,3356,3497,3517,3544],[1436,1644,1804,1954,2040],[364,481,543,651,724]],"Cowra":[[12759,12891,13031,13148,13241],[3332,3556,3752,3886,3941],[1502,1890,2128,2299,2417],[403,558,682,896,1006]],"Cumberland":[[237083,260911,273847,285372,295028],[27864,32893,37608,42131,46042],[12003,14771,17680,21086,24359],[3382,4062,4978,6502,8010]],"Dubbo":[[55528,57899,60545,62741,64594],[9313,10647,11726,12522,13052],[4240,4903,5711,6630,7226],[1156,1276,1479,1845,2178]],"Dungog":[[9532,10009,10529,11034,11529],[2035,2353,2625,2770,2898],[817,1013,1204,1392,1545],[176,263,333,420,501]],"Edward River":[[8437,8519,8607,8686,8765],[2062,2304,2465,2559,2624],[953,1103,1287,1472,1576],[296,352,391,492,587]],"Eurobodalla":[[40464,41956,43260,44549,45996],[12973,14354,15619,16601,17366],[5341,6297,7213,8183,8898],[1443,1458,1698,2200,2575]],"Fairfield":[[209066,214254,219023,221522,223639],[34295,40576,46090,50171,53188],[14334,17604,21469,25640,28884],[4342,4930,5749,7528,9315]],"Federation":[[12822,13315,13780,14237,14677],[3815,4334,4737,5024,5227],[1700,2126,2498,2856,3093],[462,563,683,907,1069]],"Forbes":[[9385,9806,10280,10672,11003],[2117,2257,2462,2596,2678],[1015,1142,1266,1394,1523],[275,314,365,443,499]],"Georges River":[[152800,162952,169082,172882,176961],[25905,29138,32325,34951,37296],[12245,13886,15745,17948,20101],[4185,4346,4862,5889,6851]],"Gilgandra":[[4318,4331,4337,4347,4353],[1015,1123,1187,1216,1200],[460,528,600,668,701],[117,149,161,192,222]],"Glen Innes Severn":[[8925,8930,8935,8939,8937],[2468,2757,2938,3042,3095],[1126,1314,1452,1642,1738],[294,342,416,511,571]],"Goulburn Mulwaree":[[32150,33713,35250,36600,37817],[6548,7284,7992,8470,8874],[2871,3519,4156,4726,5157],[823,915,1164,1536,1812]],"Greater Hume":[[11109,12079,13024,13933,14807],[2354,2644,2880,3031,3141],[928,1168,1361,1555,1678],[216,261,337,455,526]],"Griffith":[[27195,28262,29313,30232,31058],[4382,4907,5415,5880,6193],[2070,2236,2600,3020,3356],[669,715,727,861,1046]],"Gunnedah":[[13088,13264,13461,13628,13760],[2396,2567,2660,2694,2707],[1159,1215,1344,1495,1561],[340,360,378,434,495]],"Gwydir":[[4912,4934,4965,4993,5009],[1349,1480,1577,1621,1623],[623,735,806,888,939],[164,184,219,274,301]],"Hawkesbury":[[67605,70641,72308,74668,77169],[10973,13484,15638,17522,19072],[4697,6286,7674,9220,10568],[1179,1645,2227,3005,3619]],"Hay":[[2885,2844,2802,2768,2735],[649,720,772,767,742],[330,336,333,383,421],[86,104,108,113,115]],"Hilltops":[[19223,19467,19719,19950,20165],[4508,4898,5263,5410,5458],[1983,2368,2594,2873,3078],[514,585,709,906,990]],"Hornsby":[[152263,155050,161019,165828,169753],[26933,30210,33635,36861,39930],[12938,15371,17776,20362,22714],[4273,5073,6204,7794,9127]],"Hunters Hill":[[13596,13712,13811,13878,13928],[3180,3370,3580,3804,3971],[1714,1931,2123,2344,2536],[728,689,770,961,1094]],"Inner West":[[183839,195227,203095,214657,226486],[25287,29363,34041,38653,42696],[11278,13790,16445,19505,22739],[3531,3980,4894,6426,7747]],"Inverell":[[17920,18062,18244,18391,18506],[3994,4362,4676,4897,5013],[1851,2183,2446,2722,2915],[456,598,721,894,1009]],"Junee":[[6454,6695,6932,7140,7330],[1201,1334,1389,1420,1443],[501,608,693,779,803],[124,139,179,226,258]],"Kempsey":[[30828,31200,31614,31954,32242],[7836,8721,9283,9465,9520],[3196,4023,4674,5221,5492],[822,951,1190,1586,1829]],"Kiama":[[22970,23530,24074,24613,25149],[6192,6616,6830,6901,7005],[2689,3085,3484,3789,3920],[747,788,977,1174,1334]],"Ku-ring-gai":[[124703,127459,136022,145858,158327],[23703,26476,30185,34251,38324],[12092,14433,16866,19694,22775],[4086,4563,5737,7448,8958]],"Kyogle":[[9346,9422,9526,9602,9671],[2434,2804,3039,3103,3127],[885,1162,1413,1632,1734],[227,271,331,465,558]],"Lachlan":[[6153,6107,6058,6016,5983],[1269,1458,1553,1609,1623],[586,687,798,926,983],[190,201,225,284,338]],"Lake Macquarie":[[214054,224854,236646,248054,259240],[45916,50423,54591,58105,61313],[21369,24640,27972,31568,34331],[6175,6697,8036,9943,11474]],"Lane Cove":[[39608,45415,48985,51111,52596],[5612,6457,7263,8182,9053],[2533,3256,3806,4377,4923],[722,997,1357,1771,2070]],"Leeton":[[11480,11627,11765,11888,11998],[2017,2332,2587,2796,2929],[967,1143,1306,1525,1681],[272,351,414,507,583]],"Lismore":[[44361,44872,45522,46054,46466],[8966,10140,10896,11362,11659],[3573,4448,5319,6073,6462],[1039,1200,1441,1905,2274]],"Lithgow":[[20855,21047,21270,21452,21604],[4957,5610,6087,6280,6366],[2102,2746,3215,3603,3835],[497,615,843,1136,1304]],"Liverpool":[[234505,277388,307275,337186,361688],[26447,35812,44626,52778,60291],[10744,15562,20582,26463,31934],[2839,4192,5829,8258,10648]],"Liverpool Plains":[[7608,7642,7683,7716,7749],[1820,1995,2092,2128,2116],[770,931,1073,1173,1210],[190,222,280,351,399]],"Lockhart":[[3328,3451,3567,3669,3761],[770,847,901,917,909],[356,396,443,497,532],[119,116,124,153,177]],"Maitland":[[90612,101215,112746,123909,134849],[13608,17248,20766,23985,26850],[5630,8018,10416,12829,14937],[1447,1833,2663,3804,4759]],"Mid-Coast":[[96475,98777,101333,103495,105367],[31293,33608,35444,36634,37496],[14005,16329,18093,19862,20931],[3796,4154,4954,6154,6894]],"Mid-Western":[[25714,26652,27701,28573,29304],[5182,5800,6367,6760,6974],[2310,2706,3066,3504,3823],[584,646,811,1008,1153]],"Moree Plains":[[12964,13421,14009,14483,14854],[2080,2543,2939,3191,3326],[859,1147,1398,1699,1913],[182,258,344,484,577]],"Mosman":[[28466,28755,29008,29181,29267],[6123,6969,7638,8213,8646],[3060,3749,4287,4792,5181],[898,1072,1353,1680,1912]],"Murray River":[[12785,13796,14776,15714,16621],[3557,4110,4559,4933,5256],[1566,1931,2282,2660,2925],[385,406,544,717,843]],"Murrumbidgee":[[3564,3651,3736,3814,3890],[754,889,991,1051,1076],[299,371,434,525,586],[87,91,105,142,172]],"Muswellbrook":[[16469,16766,17083,17397,17696],[2384,2830,3290,3573,3737],[970,1311,1603,1844,2078],[239,320,433,582,691]],"Nambucca Valley":[[20382,20721,21157,21510,21786],[6015,6540,6944,7159,7331],[2622,2988,3404,3837,4068],[723,765,902,1139,1327]],"Narrabri":[[12808,12861,12912,12959,12996],[2397,2652,2820,2856,2855],[1067,1189,1298,1478,1577],[298,309,362,436,481]],"Narrandera":[[5733,5685,5640,5608,5574],[1303,1335,1320,1281,1249],[631,658,652,694,698],[201,183,201,227,231]],"Narromine":[[6448,6496,6546,6584,6619],[1352,1459,1540,1543,1550],[620,724,788,853,894],[157,189,249,298,321]],"Newcastle":[[169433,178765,188972,198855,208534],[27890,29884,32592,35231,37699],[13025,13750,15111,17186,19119],[4304,4019,4305,5117,5895]],"North Sydney":[[69471,72073,77029,81235,84145],[11369,12929,14732,16505,18078],[4986,6265,7378,8578,9707],[1187,1534,2099,2764,3237]],"Northern Beaches":[[264567,268827,272002,273962,275847],[47116,54656,62042,68357,73393],[23287,28367,33014,37983,42509],[7152,8740,11041,13853,16032]],"Oberon":[[5567,5627,5700,5755,5810],[1362,1443,1501,1525,1515],[519,660,729,779,806],[103,135,179,235,258]],"Orange":[[43750,45035,46468,47652,48658],[7618,9014,10111,10874,11452],[3468,4680,5601,6425,7003],[1018,1281,1668,2234,2577]],"Parkes":[[14451,14709,15080,15388,15646],[2912,3148,3349,3459,3515],[1395,1512,1692,1896,2020],[417,453,507,595,684]],"Parramatta":[[258527,284153,315593,341022,369515],[31699,36624,42388,47885,54095],[13787,16437,19963,23809,27722],[4022,4609,5735,7449,9200]],"Penrith":[[219239,231023,238992,253336,271515],[27735,33269,37891,42303,46774],[10587,14481,17740,21162,24100],[2609,3359,4609,6473,7816]],"Port Macquarie-Hastings":[[86638,89249,92156,94572,96615],[24765,26711,28719,30266,31398],[11842,13790,15448,17138,18361],[3347,3529,4349,5481,6176]],"Port Stephens":[[75328,78533,82027,85407,88723],[18998,21290,23091,24243,25283],[8192,10407,12059,13481,14451],[1844,2389,3321,4296,4915]],"Queanbeyan-Palerang":[[63404,68590,73113,76767,79205],[8279,10238,12127,13690,14728],[3132,4221,5280,6386,7302],[740,934,1187,1629,1990]],"Randwick":[[135219,148558,150335,152387,154745],[20622,22639,24845,26849,28470],[10111,11394,12728,14210,15667],[3317,3405,3916,4699,5298]],"Richmond Valley":[[23595,23841,24163,24420,24628],[5741,6125,6457,6607,6733],[2515,2908,3277,3597,3778],[717,776,889,1114,1272]],"Ryde":[[129813,140729,155203,166237,175859],[19096,22309,26045,29585,33133],[8818,10838,13336,16108,18814],[3073,3487,4200,5652,7054]],"Shellharbour":[[76492,84909,93170,101349,109469],[13632,15576,17459,19024,20574],[6002,7292,8493,9906,11107],[1659,1907,2289,2971,3502]],"Shoalhaven":[[108550,119622,130566,141407,152168],[29662,35565,40379,44206,47736],[12929,17213,21063,24878,27776],[3372,4454,5924,7992,9640]],"Singleton":[[24725,25591,26529,27433,28320],[3460,4158,4778,5268,5573],[1356,1746,2134,2544,2876],[350,420,560,743,900]],"Snowy Monaro":[[21667,23017,24193,25359,26667],[4158,4859,5400,5841,6167],[1755,2195,2583,3040,3358],[440,537,680,901,1061]],"Snowy Valleys":[[14900,14946,14994,15035,15064],[3385,3626,3691,3633,3591],[1505,1757,1928,2093,2134],[385,443,530,653,717]],"Strathfield":[[45963,52034,56349,59757,60897],[5371,6063,7044,7983,8837],[2477,2569,2986,3602,4300],[801,789,853,1043,1341]],"Sutherland":[[230994,241050,245739,249475,252105],[42552,47990,52903,57259,61335],[20007,23695,27115,31046,34435],[6423,7367,8964,11156,13067]],"Sydney":[[214703,244558,259567,269428,274396],[20243,24889,29780,34122,37538],[7873,10420,13072,15933,18550],[1964,2409,3107,4309,5324]],"Tamworth":[[63670,65342,67213,68759,70067],[12267,13054,13748,14192,14568],[5639,6328,6918,7536,7974],[1532,1773,2076,2468,2740]],"Temora":[[6013,6236,6452,6645,6813],[1597,1634,1681,1676,1687],[754,834,869,916,953],[224,241,268,316,333]],"Tenterfield":[[6800,6860,6945,7008,7062],[2178,2402,2533,2606,2666],[824,1022,1175,1301,1352],[207,224,264,351,402]],"The Hills":[[192660,241274,277803,306389,328638],[27788,34612,41626,48715,56056],[11224,15685,19909,24160,28377],[2751,3916,5579,7849,9794]],"Tweed":[[97216,99605,102682,105173,107123],[25364,29036,32239,34650,36473],[12049,14235,16777,19371,21118],[3793,3995,4738,6045,7148]],"Unincorporated NSW":[[1020,1012,1011,1007,1002],[194,240,268,265,265],[50,96,128,150,158],[4,12,23,41,49]],"Upper Hunter":[[14258,14505,14772,15033,15289],[2908,3231,3467,3602,3721],[1303,1492,1694,1919,2057],[388,417,473,576,660]],"Upper Lachlan":[[8494,8802,9149,9474,9792],[2050,2381,2610,2686,2695],[877,1149,1343,1540,1665],[230,288,363,481,554]],"Uralla":[[5992,6070,6168,6246,6310],[1372,1674,1905,2056,2133],[546,759,957,1126,1229],[132,146,197,292,359]],"Wagga Wagga":[[67891,70030,72110,73932,75568],[10910,12406,13832,14974,15774],[4955,5743,6684,7751,8582],[1524,1612,1837,2306,2719]],"Walcha":[[3019,3016,3016,3019,3015],[862,830,796,744,713],[383,405,412,408,398],[68,103,112,124,128]],"Walgett":[[5588,5505,5407,5327,5261],[1181,1398,1472,1494,1458],[441,606,743,838,858],[80,118,182,246,291]],"Warren":[[2584,2562,2553,2547,2540],[599,626,627,603,572],[308,338,336,354,359],[92,102,111,129,128]],"Warrumbungle":[[9256,9284,9306,9335,9352],[2567,2677,2803,2848,2836],[1159,1306,1401,1480,1549],[316,336,373,449,487]],"Waverley":[[69397,73670,74973,75939,76888],[8796,10042,11254,12527,13589],[4205,5283,5971,6808,7617],[1372,1669,2003,2615,2952]],"Weddin":[[3592,3613,3636,3664,3675],[1049,1124,1215,1249,1264],[481,548,600,659,711],[132,122,145,181,199]],"Wentworth":[[7490,7587,7702,7791,7868],[1530,1683,1784,1802,1811],[596,817,962,1050,1098],[144,196,264,368,422]],"Willoughby":[[76044,79088,81416,81613,81857],[11895,12375,13330,14119,14910],[5518,6306,7014,7622,8257],[1964,2009,2331,2902,3263]],"Wingecarribee":[[52489,55416,58305,61161,63998],[14303,15708,17050,18035,18841],[6698,8096,9080,10065,10875],[1706,2180,2777,3455,3877]],"Wollondilly":[[54196,64781,74217,88629,103807],[8055,10356,12706,15504,18467],[3154,4450,5899,7749,9608],[745,1060,1480,2205,2980]],"Wollongong":[[214700,233524,252070,270442,288672],[38919,43131,47687,51583,55528],[18557,21110,23874,27375,30539],[5630,6112,6993,8578,9917]],"Woollahra":[[53910,57361,57799,58223,58670],[11030,11379,11984,12565,13005],[5510,6076,6276,6648,7084],[1699,1668,1946,2304,2379]],"Yass Valley":[[17240,17915,18800,19755,20824],[3086,3660,4145,4615,4998],[1240,1677,2073,2459,2752],[324,388,510,721,890]]}};
const lgaKey=x=>x.replace(/ (Regional|Shire|City)$/,"");
const per1k=(n,p)=>p?n/p*1000:null;
function ageStats(P,st){if(!P)return null;const a=PY.indexOf(2026),z=PY.length-1,o={all:P[0][a]};
  [65,75,85].forEach((g,i)=>{const r=P[i+1];o["n"+g]=r[a];o["s"+g]=P[0][a]?100*r[a]/P[0][a]:null;o["g"+g]=r[a]?100*(r[z]/r[a]-1):null;o["x"+g]=r[z]-r[a]});
  o.i65=per1k(st.ilu,o.n65);o.i75=per1k(st.ilu,o.n75);o.b75=per1k(st.beds,o.n75);o.b85=per1k(st.beds,o.n85);return o}
/* Census, ABS estimates and boundaries load the first time a site is analysed; until then ageDraw shows the LGA projections */
const ABSF="abs-20270102.js";
function absLoad(){if(window.absDraw)return absDraw();if(absLoad.on)return;absLoad.on=1;const s=document.createElement("script");s.src=ABSF;s.onload=()=>{if(A.at&&document.body.dataset.tab==="site")siteDraw(false)};s.onerror=()=>{absLoad.on=0;$("sagen").textContent+=" The Census and ABS figures didn't load."};document.head.append(s)}
function ageDraw(){
  const cols=[{h:"Suburb",v:null},{h:esc(A.lga)+" LGA",v:ageStats(POP.lga[lgaKey(A.lga)],siteStats(D.filter(inLga)))},{h:"NSW",v:ageStats(POP.nsw,NSWST)},{h:"Australia",v:null}].filter(c=>c.v||/LGA$/.test(c.h));
  const n=v=>fmt(Math.round(v)),p=v=>v.toFixed(1)+"%",g=v=>(v>0?"+":"")+Math.round(v)+"%",x=v=>(v>0?"+":"")+n(v),r=v=>v.toFixed(v<10?1:0);
  const row=(t,k,f)=>`<tr><th scope="row">${t}</th>${cols.map(c=>`<td>${c.v&&c.v[k]!=null?f(c.v[k]):"–"}</td>`).join("")}</tr>`,grp=t=>`<tr class="grp"><th colspan="${cols.length+1}">${t}</th></tr>`;
  $("sage").innerHTML=`<thead><tr><th></th>${cols.map(c=>`<th scope="col">${c.h}</th>`).join("")}</tr></thead><tbody>
    ${grp("People, June 2026")}${row("All ages","all",n)}${row("65 and over","n65",n)}${row("75 and over","n75",n)}${row("85 and over","n85",n)}
    ${grp("Share of population, 2026")}${row("65 and over","s65",p)}${row("75 and over","s75",p)}${row("85 and over","s85",p)}
    ${grp("Growth, 2026 to 2041")}${row("65 and over","g65",g)}${row("75 and over","g75",g)}${row("85 and over","g85",g)}${row("Extra people 75 and over","x75",x)}
    ${grp("Operating supply per 1,000 older residents")}${row("ILUs per 1,000 aged 65+","i65",r)}${row("ILUs per 1,000 aged 75+","i75",r)}${row("Care beds per 1,000 aged 75+","b75",r)}${row("Care beds per 1,000 aged 85+","b85",r)}</tbody>`;
  $("sagen").textContent=(cols[0].v?"":"No projections are published for this area. ")+"NSW Government 2024 projections. The 2026 figures are projected, not counted. Supply leaves out the pipeline."}
function siteDraw(fit){
  const has=!!A.at;$("sempty").hidden=has;$("sout").hidden=!has;
  SIG="";updateMarkers(siteSet());
  if(PINM){MAP.removeLayer(PINM);PINM=null}
  if(!has)return;
  const at=A.at;bndDraw(false);
  if(MAP&&!A.lots.length)PINM=L.marker([at.lat,at.lng],{icon:L.divIcon({className:"",html:'<div class="spin"></div>',iconSize:[26,26],iconAnchor:[13,13]}),interactive:false,zIndexOffset:2000}).addTo(MAP);
  const so=SUBS[A.sub];
  $("sname").textContent=at.name;$("snote").textContent=at.note||"";$("snote").hidden=!at.note;
  $("ssub").value=A.sub;$("slga").value=A.lga;
  const nb=Object.values(SUBS).filter(o=>o.k!==A.sub).map(o=>({o,k:kmTo(at,o)})).filter(x=>x.k<=25).sort((a,b)=>a.k-b.k);
  const show=nb.slice(0,8);nb.slice(8).forEach(x=>{if(A.near.has(x.o.k))show.push(x)});
  $("snear").innerHTML=show.map(x=>`<label class="tog"><input type="checkbox" value="${esc(x.o.k)}"${A.near.has(x.o.k)?" checked":""}> ${esc(x.o.name)} <span class="sm">${fmtKm(x.k)}</span></label>`).join("")||'<p class="sm">No other register suburbs within 25 km.</p>';
  $("snear").onchange=e=>{const v=e.target.value;e.target.checked?A.near.add(v):A.near.delete(v);A.scope="sub";siteDraw(true)};
  const sLab=esc(so?so.name:A.sub)+(A.near.size?" + "+A.near.size:"");
  const s=yields(siteStats(D.filter(inSub))),l=yields(siteStats(D.filter(inLga))),n=NSWST,f=v=>v==null?"–":fmt(v),p=v=>v==null?"–":fmt(v)+"%";
  const row=(t,k,g=f)=>`<tr><th scope="row">${t}</th><td>${g(s[k])}</td><td>${g(l[k])}</td><td>${g(n[k])}</td></tr>`;
  $("sfig").innerHTML=`<thead><tr><th></th><th scope="col">${sLab}</th><th scope="col">${esc(A.lga)} LGA</th><th scope="col">NSW</th></tr></thead><tbody>
    <tr class="grp"><th colspan="4">Operating now</th></tr>${row("Sites","sites")}${row("ILUs","ilu")}${row("Care beds","beds")}${row("Average ILUs per village","aIlu")}${row("Average beds per care home","aBeds")}${row("Opened since 2006","neu",p)}${row("Not-for-profit","nfp",p)}
    <tr class="grp"><th colspan="4">Pipeline</th></tr>${row("Projects","pp")}${row("Homes","pIlu")}${row("Care beds","pBeds")}${row("Homes against existing ILUs","gIlu",p)}${row("Beds against existing beds","gBeds",p)}</tbody>`;
  $("sfn").textContent="Includes the selected site if it is in the register."+(l.blank?` ${l.blank} of the ${l.pp} pipeline projects in the LGA ${l.blank===1?"has":"have"} no homes or beds recorded, so the pipeline is understated. A dash means not recorded.`:"");
  ageDraw();absLoad();
  document.querySelectorAll("#sseg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.s===A.scope));
  $("ssegs").textContent=(so?so.name:A.sub)+(A.near.size?" + "+A.near.size:"");$("ssegl").textContent=A.lga+" LGA";
  const F=siteSet().filter(d=>D[at.i]!==d).map(d=>({d,i:D.indexOf(d),k:kmTo(at,d)})).sort((a,b)=>a.k-b.k);
  $("slist").innerHTML=F.map(({d,i,k})=>`<button type="button" data-i="${i}"><i style="background:${colorOf(d)}"></i><span><b>${esc(d.name)}</b><span class="sm">${esc(d.op)} · ${esc(isPipe(d)?"Pipeline: "+(d.stage||"stage not recorded").toLowerCase():d.bt)}</span><span class="sm">${[d.ilu?fmt(d.ilu)+" ILUs":"",d.beds?fmt(d.beds)+" beds":""].filter(Boolean).join(" · ")||"Homes and beds not recorded"}</span></span><em>${d.approx?"about ":""}${fmtKm(k)}</em></button>`).join("")||`<p>No other register sites in this suburb. Add a nearby suburb or switch to the LGA.</p>`;
  if(fit)siteFit(F)}
function siteFit(F){if(!MAP)return;MAP.invalidateSize();const pts=[[A.at.lat,A.at.lng],...F.filter(x=>x.d.lat!=null).map(x=>[x.d.lat,x.d.lng])];
  MAP.fitBounds(L.latLngBounds(pts).pad(.12),{maxZoom:15,animate:false})}
function siteFind(q){
  const m=q.match(/^\s*(-?\d{1,3}(?:\.\d+)?)\s*[, ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/),el=$("sres");el.hidden=!q.trim();
  if(m){const la=+m[1],lo=+m[2],ok=la>-37.6&&la<-28&&lo>140.9&&lo<153.7;
    el.innerHTML=ok?`<button type="button" data-c="${la},${lo}"><b>Use this location</b><span class="sm">${la}, ${lo}</span></button>`:`<p>That is outside NSW. Use latitude then longitude, such as -33.72, 151.11.</p>`;return}
  const t=q.trim().toLowerCase();if(t.length<2){el.hidden=true;return}
  const sb=Object.values(SUBS).filter(o=>o.name.toLowerCase().startsWith(t)).slice(0,3),si=D.map((d,i)=>({d,i})).filter(({d})=>live(d)&&[d.name,(d.also||[]).join(" "),d.op,d.sub,d.addr].join(" ").toLowerCase().includes(t)).slice(0,12);
  el.innerHTML=sb.map(o=>`<button type="button" data-u="${esc(o.k)}"><b>${esc(o.name)}</b><span class="sm">Suburb</span></button>`).join("")+si.map(({d,i})=>`<button type="button" data-i="${i}"><b>${esc(d.name)}</b><span class="sm">${esc(d.op)} · ${esc(d.sub||"")}${isPipe(d)?" · pipeline":""}</span></button>`).join("")||"<p>No match. Try a suburb, drop a pin or paste coordinates.</p>"}
function siteInit(){
  $("ssub").innerHTML=Object.values(SUBS).sort((a,b)=>a.name.localeCompare(b.name)).map(o=>`<option value="${esc(o.k)}">${esc(o.name)}</option>`).join("");
  $("slga").innerHTML=LGAS.map(x=>`<option>${esc(x)}</option>`).join("");
  $("ssub").onchange=e=>{A.sub=e.target.value;A.near.delete(A.sub);const g=SUBS[A.sub].lgas;if(!g[A.lga])A.lga=Object.entries(g).sort((a,b)=>b[1]-a[1])[0][0];A.at.note="";siteDraw(true)};
  $("slga").onchange=e=>{A.lga=e.target.value;A.at.note="";siteDraw(true)};
  $("sq").oninput=e=>siteFind(e.target.value);
  $("sq").onkeydown=e=>{if(e.key==="Enter"){const b=$("sres").querySelector("button");if(b)b.click()}};
  $("sres").onclick=e=>{const b=e.target.closest("button");if(!b)return;
    if(b.dataset.c){const [lat,lng]=b.dataset.c.split(",").map(Number);analyse({lat,lng,name:"Location "+lat+", "+lng})}
    else if(b.dataset.u){const o=SUBS[b.dataset.u];analyse({lat:o.lat,lng:o.lng,name:o.name,sub:o.k,lga:Object.entries(o.lgas).sort((a,b)=>b[1]-a[1])[0][0],note:"Distances are measured from the middle of this suburb's register sites. Drop a pin for an exact site."})}
    else analyseSite(+b.dataset.i)};
  $("spin").onclick=()=>{A.pin=!A.pin;document.body.classList.toggle("pinning",A.pin);if(MAP)MAP.invalidateSize()};
  if(MAP)MAP.on("click",e=>{if(!A.pin||document.body.dataset.tab!=="site")return;const lat=+e.latlng.lat.toFixed(5),lng=+e.latlng.lng.toFixed(5);analyse({lat,lng,name:"Dropped pin"})});
  $("sseg").onclick=e=>{const b=e.target.closest("button");if(b){A.scope=b.dataset.s;siteDraw(true)}};
  $("slist").onclick=e=>{const b=e.target.closest("button");if(!b)return;S.sel=+b.dataset.i;showDet();mark(S.sel)};
  $("detan").onclick=()=>{const i=S.sel;closeDet();analyseSite(i)}}
/* ---------- Site boundary: address, pin or Lot/DP to lots in the NSW cadastre ----------
   Source: NSW Spatial Services public map services (property addresses, property to lot list, lot shapes). */
const lotFind=(()=>{
const SVC="https://maps.six.nsw.gov.au/arcgis/rest/services/public/";
const qy=async(u,p,ms=20000)=>{const r=await fetch(SVC+u+"/query",{method:"POST",signal:AbortSignal.timeout(ms),body:new URLSearchParams({f:"json",returnGeometry:false,...p})});const j=await r.json();if(j.error)throw Error(j.error.message||"The map service refused the request");return j.features.map(f=>({...f.attributes,g:f.geometry&&f.geometry.rings}))};
const ST={RD:"ROAD",ST:"STREET",STR:"STREET",AVE:"AVENUE",AV:"AVENUE",DR:"DRIVE",DRV:"DRIVE",HWY:"HIGHWAY",PDE:"PARADE",PL:"PLACE",CRES:"CRESCENT",CR:"CRESCENT",CL:"CLOSE",CT:"COURT",CCT:"CIRCUIT",LN:"LANE",TCE:"TERRACE",BVD:"BOULEVARD",BLVD:"BOULEVARD",GR:"GROVE",GV:"GROVE",PKWY:"PARKWAY",ESP:"ESPLANADE",CIR:"CIRCLE",SQ:"SQUARE"};
const TY=new Set([...Object.values(ST),"WAY","WALK","RISE","GARDENS","GLEN","GLADE","VIEW","ROW","MEWS","PATH","RIDGE","LOOP","PASS","POINT","CROSSING","CHASE","BOULEVARDE","ROADWAY","GATEWAY","PARKWAY","PROMENADE","MALL","OUTLOOK","VISTA","RUN","LINK","QUAY","CIRCUIT","CIRCLE","CRESCENT","TRAIL","BEND","RETREAT","HILL","GREEN","CORSO","END","ARCADE","DRIVEWAY","WHARF","PLAZA","APPROACH","PARK"]);
const q=s=>"'"+s.replace(/'/g,"''")+"'",inl=a=>"("+a.map(q).join(",")+")";
/* text to a list of {nums,street,sub} and {lot,sec,plan} */
function parse(text,defSub){
  let t=" "+text.toUpperCase().replace(/\u2013|\u2014/g,"-").replace(/\./g," ")+" ";
  t=t.replace(/\bNEW SOUTH WALES\b|\bNSW\b|\bAUSTRALIA\b/g," ").replace(/\b2\d{3}\s*(?=$|[,;\n])/g," ").replace(/(\d[A-Z]?)\s*(?:-|\bTO\b)\s*(\d)/g,"$1-$2").replace(/&|\bAND\b/g,",");
  const A=[],L=[],subs=[];let pend=[];
  for(let s of t.split(/[,;\n]/)){s=s.replace(/\s+/g," ").trim();if(!s)continue;
    let m=null;m=s.match(/^(?:LOTS?\s*)?(?:(\w+)\s*[\/ ]\s*)?(?:SEC(?:TION)?\s*)?(?:(\w*)\s*[\/ ]\s*)?(?:IN\s+)?(DP|SP)\s*(\d+)$/)||s.match(/^(?:LOT\s*)?(\w+)\/()()(\d{4,})$/);
    if(m){const plan=(m[3]||"DP")+m[4];pend.forEach(n=>L.push([n,"",plan]));pend=[];L.push([m[1]||"",m[2]||"",plan]);continue}
    if(m=s.match(/^(?:LOTS?\s*)?(\d+[A-Z]?(?:-\d+[A-Z]?)?|[A-Z])$/)){pend.push(m[1]);continue}
    if(m=s.match(/^(?:(?:UNIT|SUITE|SHOP)?\s*\w+\s*\/\s*)?(\d+[A-Z]?(?:-\d+[A-Z]?)?)\s+(.+)$/)){const w=m[2].split(" ");let k=-1;
      const strong=new Set(Object.values(ST)),hit=f=>w.findIndex((x,i)=>i>0&&f(ST[x]||x));k=hit(x=>strong.has(x));if(k<0)k=hit(x=>TY.has(x));
      let street,sub="";
      if(k<0&&/^THE /.test(m[2])){street=w.slice(0,2).join(" ");sub=w.slice(2).join(" ")}
      else if(k<0){street=m[2]}
      else{if(["NORTH","SOUTH","EAST","WEST"].includes(w[k+1]))street=[...w.slice(0,k),ST[w[k]]||w[k],w[k+1]].join(" "),sub=w.slice(k+2).join(" ");else street=[...w.slice(0,k),ST[w[k]]||w[k]].join(" "),sub=w.slice(k+1).join(" ")}
      A.push({nums:[...pend,m[1]],street,sub});pend=[];continue}
    subs.push(s)}
  const last=subs[subs.length-1]||"";A.forEach((a,i)=>{a.sub=a.sub||A.slice(i).map(x=>x.sub).find(Boolean)||last||(defSub||"").toUpperCase()});
  return{A,L,none:!A.length&&!L.length}}
/* 10-20 covers every number on that side of the street, with letters and joined numbers such as 12-14 */
function forms(n){const m=n.match(/^(\d+)([A-Z]?)(?:-(\d+)([A-Z]?))?$/),a=+m[1],b=m[3]?+m[3]:a,o=new Set([n]);
  if(!m[3]||b<=a||b-a>150)return[n];const st=(b-a)%2?1:2;
  for(let i=a;i<=b;i+=st){["","A","B","C","D","E"].forEach(x=>o.add(i+x));for(let j=i+1;j<=Math.min(b,i+12);j++)["","A","B"].forEach(x=>o.add(i+"-"+j+x))}return[...o]}
const LAY=[4,3,2,1];
async function props(where,extra={}){for(const l of LAY){const r=await qy("NSW_Property/MapServer/"+l,{where,outFields:"propid,address",returnDistinctValues:!extra.geometry,...extra});if(r.length)return r}return[]}
const areaOf=g=>{const a=g[0][0][1]*Math.PI/180,kx=111320*Math.cos(a)*1.00112,ky=110915;let t=0;g.forEach(r=>{for(let i=0;i<r.length-1;i++)t+=(r[i][0]-g[0][0][0])*kx*(r[i+1][1]-g[0][0][1])*ky-(r[i+1][0]-g[0][0][0])*kx*(r[i][1]-g[0][0][1])*ky});return Math.abs(t/2)};
/* lot shapes: the WFS copy answers in a fraction of a second but also holds superseded lots, so those are dropped.
   The display layer can stall for 20 seconds or more, so it is only the fallback */
async function lotq(p){const f={...p,returnGeometry:true,outSR:4326,geometryPrecision:7};
  try{return(await qy("NSW_Cadastre_WFS/MapServer/0",{...f,outFields:"lotidstring,cadid,enddate"},10000)).filter(x=>!x.enddate||x.enddate>Date.now())}catch(e){return qy("NSW_Cadastre/MapServer/9",{...f,outFields:"lotidstring,cadid"})}}
async function shapes(ids){return ids.length?lotq({where:"lotidstring IN "+inl(ids)}):[]}
async function byProps(P){const ids=[...new Set(P.map(p=>p.propid))];if(!ids.length)return[];
  const pl=await qy("NSW_Property/MapServer/5",{where:"propid IN ("+ids.join()+")",outFields:"propid,cadid,lotnumber,sectionnumber,planlabel,enddate"});
  const live=pl.filter(l=>l.planlabel&&(!l.enddate||l.enddate>Date.now())),key=l=>/^SP/.test(l.planlabel)?"//"+l.planlabel:[l.lotnumber||"",l.sectionnumber||"",l.planlabel].join("/");
  const S=await shapes([...new Set(live.map(key))]);
  return S.map(s=>{const pr=new Set(live.filter(l=>key(l)===s.lotidstring||l.cadid===s.cadid).map(l=>l.propid));
    return{...s,addr:[...new Set(P.filter(p=>pr.has(p.propid)).map(p=>p.address))].filter((a,i,z)=>!/^\w+\//.test(a)||z.every(x=>/^\w+\//.test(x))).slice(0,3)}})}
const out=S=>{const m=new Map();S.forEach(s=>{if(s.g&&!m.has(s.lotidstring))m.set(s.lotidstring,{id:s.lotidstring,name:s.lotidstring.replace(/^(\w*)\/(\w*)\/(.+)$/,(x,a,b,c)=>(a?"Lot "+a+" ":"")+(b?"Section "+b+" ":"")+c.replace(/^(\D+)/,"$1 ")),addr:(s.addr||[]).filter(Boolean),area:Math.round(areaOf(s.g)),rings:s.g})});return[...m.values()]};
async function named(s){if(!s.length)return s;const pl=await qy("NSW_Property/MapServer/5",{where:"cadid IN ("+s.map(x=>x.cadid).join()+")",outFields:"propid,cadid"}),pi=[...new Set(pl.map(x=>x.propid))],P=pi.length?await props("propid IN ("+pi.join()+")"):[];
  s.forEach(x=>{const o=pl.filter(y=>y.cadid===x.cadid).map(y=>y.propid);x.addr=[...new Set(P.filter(y=>o.includes(y.propid)).map(y=>y.address))].filter(y=>!/^\w+\//.test(y)).slice(0,3)});return s}
async function find({text="",lat,lng,sub,one}){
  const miss=[],sugg=[];let S=[];
  const spot={geometry:lng+","+lat,geometryType:"esriGeometryPoint",inSR:4326,spatialRel:"esriSpatialRelIntersects"},lotAt=()=>lotq(spot).then(named);
  if(one)return{lots:out(await lotAt()),miss,sugg};
  if(!text.trim()){ /* every lot of the property the pin stands on */
    const P=await props("1=1",spot);S=await byProps(P.filter(p=>p.address||P.length===1));
    if(!S.length)S=await lotAt();
    return{lots:out(S),miss,sugg}}
  const p=parse(text,sub);if(p.none)return{lots:[],miss:[text.trim()],sugg};
  for(const a of p.A)for(const n of a.nums){const tail=" "+a.street+(a.sub?" "+a.sub:""),one=n+tail;
    let P=a.sub?await props("address="+q(one)):[];
    if(!P.length&&a.sub){const f=forms(n);if(f.length>1)P=await props("address IN "+inl(f.map(x=>x+tail)))}
    const s=await byProps(P);if(s.length){S.push(...s);continue}
    miss.push(one);const g=await props("address LIKE "+q(n+" "+a.street+"%"));[...new Set(g.map(x=>x.address))].slice(0,6).forEach(x=>{if(x!==one)sugg.push(x)})}
  if(p.L.length){const ids=p.L.map(l=>l.join("/")),s=await shapes(ids);ids.forEach(i=>{if(!s.some(x=>x.lotidstring===i))miss.push(i.replace(/^\/\//,"").replace("//"," / "))});
    await named(s);S.push(...s)}
  return{lots:out(S),miss,sugg}}
return Object.assign(find,{parse,forms})})();
const tCase=s=>s.toLowerCase().replace(/(^|[ -])\w/g,c=>c.toUpperCase()).replace(/\d+[a-z]\b/g,c=>c.toUpperCase());
/* middle of a lot by area, so a battle-axe handle doesn't pull the label off the block */
function lotMid(r){const o=r[0];let a=0,x=0,y=0;for(let i=0;i<r.length-1;i++){const p=[r[i][0]-o[0],r[i][1]-o[1]],q=[r[i+1][0]-o[0],r[i+1][1]-o[1]],k=p[0]*q[1]-q[0]*p[1];a+=k;x+=(p[0]+q[0])*k;y+=(p[1]+q[1])*k}return[o[1]+y/(3*a),o[0]+x/(3*a)]}
/* outer edge of a group of lots: edges shared by two lots cancel out */
function lotEdge(lots){const o=lots[0].rings[0][0],kx=111320*Math.cos(o[1]*Math.PI/180),ky=110950,V=[],id=c=>{const x=(c[0]-o[0])*kx,y=(c[1]-o[1])*ky;let i=V.findIndex(v=>Math.abs(v[0]-x)<.15&&Math.abs(v[1]-y)<.15);if(i<0)i=V.push([x,y,c])-1;return i},E=new Map();
  const R=lots.flatMap(l=>l.rings.map(r=>r.map(id)));
  R.forEach(r=>{for(let i=0;i<r.length-1;i++){const a=V[r[i]],b=V[r[i+1]],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);if(L<.01)continue;
    const on=V.map((v,k)=>{const t=((v[0]-a[0])*dx+(v[1]-a[1])*dy)/L;return[k,t,Math.abs((v[0]-a[0])*dy-(v[1]-a[1])*dx)/L]}).filter(q=>q[2]<.15&&q[1]>.1&&q[1]<L-.1).sort((p,q)=>p[1]-q[1]).map(q=>q[0]),c=[r[i],...on,r[i+1]];
    for(let j=0;j<c.length-1;j++){const k=c[j]<c[j+1]?c[j]+"_"+c[j+1]:c[j+1]+"_"+c[j];E.set(k,(E.get(k)||0)+1)}}});
  const keep=[...E].filter(e=>e[1]===1).map(e=>e[0].split("_").map(Number)),par={},f=x=>{while((par[x]??=x)!==x)x=par[x];return x};keep.forEach(([a,b])=>par[f(a)]=f(b));
  return{lines:keep.map(e=>e.map(i=>[V[i][2][1],V[i][2][0]])),parts:new Set(keep.map(e=>f(e[0]))).size}}
/* ---------- Site boundary in the Site analysis tab. Held in this tab only, never saved ---------- */
let BND=null,bndBusy=0;
const bndHome=()=>{if(A.home){A.at.lat=A.home[0];A.at.lng=A.home[1];A.home=null}};
function bndReset(){$("sopn").textContent="";A.lots=[];A.home=null;A.addlot=false;bndBusy++;document.body.classList.remove("lotting");const d=D[A.at.i],t=d&&/^\s*(\d|lot)/i.test(d.addr||"")?d.addr:"";$("sbq").value=t;$("sbn").innerHTML="";$("sbp").innerHTML=""}
function bndDraw(fit){
  if(BND){MAP.removeLayer(BND);BND=null}const Z=A.lots||[],has=Z.length>0;
  $("sbx").hidden=!has;$("sbadd").setAttribute("aria-pressed",String(!!A.addlot));document.body.classList.toggle("lotting",!!A.addlot);
  if(!has){$("sblist").innerHTML="";return}
  const e=lotEdge(Z),ar=Z.reduce((a,l)=>a+l.area,0);
  $("sblist").innerHTML=`<p><b>${Z.length} lot${Z.length===1?"":"s"}, about ${fmt(ar)} m²</b>${ar>=10000?` (${(ar/1e4).toFixed(2)} ha)`:""}${e.parts>1?`. In ${e.parts} separate pieces: check for a missing lot.`:""}</p><ul>${Z.map((l,i)=>`<li><span><b>${esc(l.name)}</b><span class="sm">${esc(l.addr.map(tCase).join(", ")||"No street address")}</span></span><em>${fmt(l.area)} m²</em><button type="button" data-x="${i}" aria-label="Remove ${esc(l.name)}">×</button></li>`).join("")}</ul>`;
  if(!MAP)return;
  BND=L.layerGroup([...Z.map(l=>L.polygon(l.rings.map(r=>r.map(c=>[c[1],c[0]])),{color:"#e8731c",weight:1,fillColor:"#e8731c",fillOpacity:.2,interactive:false})),L.polyline(e.lines,{color:"#c9560a",weight:4,interactive:false})]);
  if(Z.length<=40)Z.forEach(l=>{BND.addLayer(L.marker(lotMid(l.rings[0]),{interactive:false,icon:L.divIcon({className:"lotl",html:`<span>${esc(l.id.replace(/^\/\//,"").replace("//","/"))}</span>`,iconSize:[0,0]})}))});
  BND.addTo(MAP);const z=()=>document.body.classList.toggle("lotz",MAP.getZoom()>=18);MAP.off("zoomend",bndDraw.z);bndDraw.z=z;MAP.on("zoomend",z);z();
  if(fit){MAP.invalidateSize();MAP.fitBounds(L.latLngBounds(Z.flatMap(l=>l.rings[0].map(c=>[c[1],c[0]]))).pad(.25),{maxZoom:18,animate:false})}}
/* distances run from the middle of the boundary once there is one */
function bndSet(Z,fit){A.lots=Z;if(Z.length&&onWeb())setTimeout(()=>siteHeights(A.at.lat,A.at.lng),0);if(!Z.length)bndHome();else{if(!A.home)A.home=[A.at.lat,A.at.lng];const P=Z.flatMap(l=>l.rings[0]),X=P.map(c=>c[0]),Y=P.map(c=>c[1]);A.at.lat=(Math.min(...Y)+Math.max(...Y))/2;A.at.lng=(Math.min(...X)+Math.max(...X))/2}
  siteDraw(false);bndDraw(fit)}
async function bndFind(o,add){const me=++bndBusy;$("sbn").textContent="Looking up the lots…";$("sbp").innerHTML="";
  try{const r=await lotFind(o);if(me!==bndBusy)return;
    const num=l=>(l.addr[0]||"~").replace(/^(\d+)(\S*) (.*)$/,(m,n,x,s)=>s+" "+n.padStart(6,"0")+x);r.lots.sort((a,b)=>num(a)<num(b)?-1:1);
    const Z=add?[...A.lots]:[];r.lots.forEach(l=>{const i=Z.findIndex(z=>z.id===l.id);if(i<0)Z.push(l);else if(o.one)Z.splice(i,1)});
    $("sbn").textContent=r.miss.length?"Not found: "+r.miss.map(x=>/[DS]P\d/.test(x)?x:tCase(x)).join("; ")+(r.sugg.length?". Did you mean:":". Check the spelling and suburb, or add the lot from the map."):r.lots.length?"":"No lot found there.";
    $("sbp").innerHTML=[...new Set(r.sugg)].map(x=>`<button type="button" class="plain">${esc(tCase(x))}</button>`).join("");
    /* a pin only guesses its suburb; a street address states it */
    if(A.at.i==null&&!o.one){const u=Object.keys(SUBS).filter(k=>Z.some(l=>l.addr.some(a=>a.endsWith(" "+k)))).sort((a,b)=>b.length-a.length)[0];if(u&&u!==A.sub){A.sub=u;A.near.delete(u);const g=SUBS[u].lgas;if(!g[A.lga])A.lga=Object.entries(g).sort((a,b)=>b[1]-a[1])[0][0];A.at.note="Suburb taken from the address. Check the LGA."}}
    if(r.lots.length||!add&&!r.miss.length)bndSet(Z,!o.one)}
  catch(e){if(me===bndBusy)$("sbn").innerHTML=/github\.io$/.test(location.hostname)||location.hostname==="localhost"?"The NSW map service didn't answer. Try again in a minute.":"This preview can't reach the NSW map service. Find lots works on the web version."}}
function bndInit(){const go=()=>bndFind({text:$("sbq").value,lat:A.at.lat,lng:A.at.lng,sub:(SUBS[A.sub]||{}).name||""});
  $("sbgo").onclick=go;$("sbq").onkeydown=e=>{if(e.key==="Enter")go()};
  $("sbp").onclick=e=>{const b=e.target.closest("button");if(b)bndFind({text:b.textContent},A.lots.length>0)};
  $("sblist").onclick=e=>{const b=e.target.closest("[data-x]");if(b)bndSet(A.lots.filter((l,i)=>i!==+b.dataset.x),false)};
  $("sbadd").onclick=()=>{A.addlot=!A.addlot;bndDraw(false);$("sbn").textContent=A.addlot?"Tap a lot on the map to add it. Tap it again to take it out.":""};
  $("sbcl").onclick=()=>{A.addlot=false;$("sbn").textContent="";$("sbp").innerHTML="";bndSet([],false)};
  $("sbcp").onclick=async e=>{const t=["Lot\tAddress\tArea m2 (from the cadastre)",...A.lots.map(l=>[l.name,l.addr.map(tCase).join(", "),l.area].join("\t"))].join("\n"),b=e.currentTarget;try{await navigator.clipboard.writeText(t);b.textContent="Copied"}catch(x){b.textContent="Copy blocked"}setTimeout(()=>b.textContent="Copy list",2000)};
  if(MAP)MAP.on("click",e=>{if(!A.addlot||A.pin||document.body.dataset.tab!=="site")return;bndFind({one:true,lat:+e.latlng.lat.toFixed(6),lng:+e.latlng.lng.toFixed(6)},true)})}
/* ---------- Full site analysis: walking routes, catchments, footpaths, gradients, transport and 3D ----------
   Opens site.html over the register. The site is handed over in the page, never in an address. */
window.sitePeople=at=>{if(!window.absLocal)return null;const loc=absLocal([at]),lg=absLga(A.lga);if(!loc||!lg)return null;
  const fp=p=>p&&[0,1,2,3].map(i=>p[i][1]).concat([0,1,2,3].map(i=>p[i][4])),kx=111320*Math.cos(at.lat*Math.PI/180),ky=110950,R=7000,xy=(x,y)=>[Math.round((x-at.lng)*kx),Math.round((at.lat-y)*ky)];
  return{names:loc.names,wide:loc.wide,lga:A.lga,cols:[absCalc(loc.v,loc.pr,siteStats(loc.sites)),absCalc(lg[1],fp(POP.lga[lgaKey(A.lga)]),siteStats(D.filter(inLga))),absCalc(ABS.p.nsw,fp(POP.nsw),NSWST),absCalc(ABS.p.aus)],
    map:absAreas(at,R/kx,R/ky).map(z=>({n:z.n,here:loc.gs.some(g=>g.c===z.c),s:z.v[0]>=200?100*(z.v[2]+z.v[3])/z.v[0]:null,r:z.rings.map(r=>r.map(c=>xy(...c)))})),
    reg:D.filter(d=>d.lat!=null&&!d.approx&&live(d)).map(d=>[...xy(d.lng,d.lat),isPipe(d)?1:0]).filter(p=>Math.abs(p[0])<R&&Math.abs(p[1])<R)}};
window.siteClose=()=>{const f=$("sfull");if(f)f.remove();document.body.style.overflow="";$("sopen").focus()};
/* ground heights take a while, so they are asked for as soon as the site's lots are found, and kept while the register is open */
const HGT={};let ENG=null;const engine=()=>ENG??=new Promise((ok,no)=>{const s=document.createElement("script");s.src="engine.js?v=20270102d";s.onload=ok;s.onerror=()=>{ENG=null;no()};document.head.append(s)});
window.siteHeights=(la,lo)=>{const k=[la,lo].map(v=>Math.round(v/.0005)).join();return HGT[k]??=engine().then(()=>siteAccess.fetchHeights(la,lo,"https://maps.six.nsw.gov.au/arcgis/rest/services/public/NSW_5M_Elevation/ImageServer/exportImage")).catch(()=>null).then(g=>{if(!g)delete HGT[k];return g})};
const onWeb=()=>/github\.io$/.test(location.hostname)||location.hostname==="localhost";
function siteOpen(){if(!onWeb()){$("sopn").textContent="This preview doesn't hold the street map. The full site analysis works on the web version.";return}
  const at=A.at,Z=A.lots||[],adr=[...new Set(Z.flatMap(l=>l.addr.map(tCase)))];
  const wh=Z.length?(adr.length<4?adr.join(", "):$("sbq").value.trim()||adr[0]+" and others"):"",pin=/^Location -?\d/.test(at.name);
  window.SITEQ={lat:at.lat,lng:at.lng,name:pin&&wh?wh:at.name,note:pin?"":wh,lots:Z,lines:Z.length?lotEdge(Z).lines:null,people:sitePeople(at)};
  const f=document.createElement("iframe");f.id="sfull";f.title="Full site analysis";f.src="site.html";document.body.append(f);document.body.style.overflow="hidden"}
/* ---------- tabs, panels and the selected site ---------- */
let RING=null;
function mapMsg2(h){const n=$("mapnote");n.innerHTML=`<span>${h}</span><button type="button" class="x" aria-label="Dismiss">×</button>`;n.style.display="flex";n.querySelector("button").onclick=()=>n.style.display="none"}
function mark(i){if(RING){MAP.removeLayer(RING);RING=null}const d=D[i];if(d&&MAP&&d.lat!=null)RING=L.circleMarker([d.lat,d.lng],{radius:radius(d)+7,color:"#2e3032",weight:3,fill:false,interactive:false}).addTo(MAP)}
function flyTo(i){const d=D[i];setTab("map");if(S.sel!==i){S.sel=i;showDet();markRows()}if(!d||!MAP||d.lat==null)return;mark(i);
  const phone=innerWidth<=800,z=Math.max(MAP.getZoom(),14);
  /* keep the site clear of the panel: above it on a phone, left of it on a computer */
  const p=MAP.project([d.lat,d.lng],z).add(phone?[0,MAP.getSize().y*.27]:[200,0]);
  MAP.setView(MAP.unproject(p,z),z)}
function setTab(t){if(!["map","list","site","about"].includes(t))t="map";const was=document.body.dataset.tab;document.body.dataset.tab=t;if(t!==was)closeDet();
  document.querySelectorAll("nav.tabs button").forEach(b=>b.setAttribute("aria-current",b.dataset.tab===t?"page":"false"));
  if(t==="map"&&MAP)MAP.invalidateSize();
  if(t==="site"){if(MAP)MAP.invalidateSize();siteDraw(true)}
  else if(was==="site"){A.pin=A.addlot=false;document.body.classList.remove("pinning","lotting");if(window.absOff)absOff();if(BND){MAP.removeLayer(BND);BND=null}if(PINM){MAP.removeLayer(PINM);PINM=null}SIG="";render()}
  try{if(location.hash.slice(1)!==t)history.replaceState(null,"","#"+t)}catch(e){}}
function closeDet(){S.sel=null;$("detp").hidden=true;markRows();if(RING){MAP.removeLayer(RING);RING=null}}
function closeSheets(){document.body.classList.remove("filtering");document.querySelectorAll("details.dd[open]").forEach(d=>d.open=false)}
function uiSync(n){
  const many={cat:"f-cat",bt:"f-bt",stage:"f-stage"};
  for(const k in many){const s=$(many[k]).closest("details").querySelector("summary b");s.textContent=S[k].size===0?"All":S[k].size===1?(k==="cat"?CAT[[...S[k]][0]][2]:[...S[k]][0]):S[k].size+" selected"}
  const extra=S.opt.size+S.size.size+S.path.size+["club","arch","am","flag"].filter(k=>S[k]).length+(S.inview?1:0);
  $("moren").textContent=extra?extra+" on":"";
  const main=S.cat.size+S.bt.size+S.stage.size+(S.reg?1:0)+(S.op?1:0);
  $("fn").textContent=main+extra||"";$("fn").hidden=!(main+extra);
  $("reset").hidden=!(main+extra||S.q);
  $("done").textContent="Show "+fmt(n)+(n===1?" site":" sites");
  $("none").hidden=n>0;$("srt").value=S.sort}
function uiInit(){
  document.querySelectorAll("nav.tabs button").forEach(b=>b.onclick=()=>{closeSheets();setTab(b.dataset.tab)});
  $("fbtn").onclick=()=>document.body.classList.toggle("filtering");
  $("done").onclick=$("fx").onclick=$("shade").onclick=closeSheets;
  $("detx").onclick=closeDet;$("detmap").onclick=()=>flyTo(S.sel);
  $("srt").onchange=e=>{S.sort=e.target.value;S.dir=["ilu","beds","first"].includes(S.sort)?-1:1;render()};
  const wide=()=>innerWidth>800,dds=[...document.querySelectorAll("details.dd")];
  dds.forEach(d=>d.addEventListener("toggle",()=>{if(d.open&&wide())dds.forEach(o=>{if(o!==d)o.open=false})}));
  document.addEventListener("pointerdown",e=>{if(wide()&&!e.target.closest("details.dd"))dds.forEach(o=>o.open=false)});
  document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;if(document.querySelector("details.dd[open]")||document.body.classList.contains("filtering"))closeSheets();else if(!$("detp").hidden)closeDet()});
  $("reset").addEventListener("click",()=>{S.inview=false;$("inview").checked=false;S.view="All NSW";goView();render()});
  if(!wide())$("key").open=false;
  addEventListener("hashchange",()=>setTab(location.hash.slice(1)));
  setTab(location.hash.slice(1)||"map")}
init();siteInit();bndInit();$("sopen").onclick=siteOpen;uiInit();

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
$("arbtn").onclick=()=>{closeSheets();openAR()};$("arx").onclick=closeAR;$("argo").onclick=start;$("arx2").onclick=closeAR;
$("arkm").onchange=e=>{AR.km=+e.target.value;save()};
$("arL").onclick=()=>{AR.trim-=2;save()};$("arR").onclick=()=>{AR.trim+=2;save()};$("ar0").onclick=()=>{AR.trim=0;save()};
document.addEventListener("visibilitychange",async()=>{if(!document.hidden&&AR.on){try{if(navigator.wakeLock)AR.wl=await navigator.wakeLock.request("screen")}catch(e){}}});
if(AR.sim)openAR();

/* ---- my location on the map ---- */
let ME=null;
$("loc").onclick=()=>{if(!navigator.geolocation||!MAP){mapMsg("This browser cannot share your location.");return}
  $("loc").classList.add("busy");
  navigator.geolocation.getCurrentPosition(p=>{$("loc").classList.remove("busy");const ll=[p.coords.latitude,p.coords.longitude];if(ME)MAP.removeLayer(ME);
    ME=L.layerGroup([L.circle(ll,{radius:p.coords.accuracy,color:"#1a73e8",weight:1,fillOpacity:.12,interactive:false}),L.circleMarker(ll,{radius:7,fillColor:"#1a73e8",color:"#fff",weight:2.5,fillOpacity:1}).bindTooltip("You are here")]).addTo(MAP);
    MAP.flyTo(ll,Math.max(MAP.getZoom(),13),{duration:.6})},
   e=>{$("loc").classList.remove("busy");mapMsg("Location unavailable: "+esc(e.message)+"."+(e.code===1?webHint():""))},{enableHighAccuracy:true,timeout:15000,maximumAge:30000})};
const mapMsg=mapMsg2;
}
