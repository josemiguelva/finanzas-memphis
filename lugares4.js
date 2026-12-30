"use strict";
// ================================================================ 📍 LUGARES, SEPARADOS DE PERSONAS (dic 2026)
// Los lugares siguen guardándose como siempre (fichas de tipo «lugar»: no cambia el modelo de datos), pero ya no se
// navegan como si fueran personas: la ficha de un lugar vuelve a «← Lugares», tiene sus propias acciones (nota en este
// lugar, abrir en el mapa, fusionar) y la lista de Lugares avisa de lugares que parecen el mismo.
const LG4={};
const claveLg=n=>normK(String(n||"")).replace(/[^a-z0-9]+/g," ").trim();
const geoLg=f=>{const g=(f&&f.datos||{}).geo;return g&&isFinite(g.lat)&&isFinite(g.lon)?g:null};
function lgNoSon(){try{return JSON.parse(localStorage.getItem("memphisLugNoSon")||"[]")}catch(e){return[]}}
function lgParecidos(){const L=(S.fichas||[]).filter(f=>f.tipo==="lugar"),no=new Set(lgNoSon()),R=[];
  for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],k=[a.id,b.id].sort().join("|");if(no.has(k))continue;
    const ca=claveLg(a.nombre),cb=claveLg(b.nombre),ga=geoLg(a),gb=geoLg(b);let por="";
    const pa=ca.split(" ")[0],pb=cb.split(" ")[0];
    if(ca&&cb&&(ca===cb||(pa.length>=4&&pa===pb&&(ca.startsWith(cb)||cb.startsWith(ca)))))por="nombre";
    else if(ga&&gb&&typeof distM==="function"&&distM(ga,gb)<150)por="ubicación";
    if(por)R.push({a,b,por,k})}
  return R.slice(0,12)}
function usosLg(f){const n=new Set([f.nombre,...(f.alias||[])].map(claveLg)),es=x=>x&&n.has(claveLg(x));
  return{d:(S.diario||[]).filter(e=>es(e.lugar)).length,s:(S.salud||[]).filter(r=>es(r.lugar)).length,h:(S.hogar||[]).filter(x=>es(x.lugar)).length,
    v:(S.vinculos||[]).filter(v=>!v.no&&(v.a==="f:"+f.id||v.b==="f:"+f.id)).length}}
const txtUsos=u=>[u.d&&u.d+" nota"+(u.d>1?"s":""),u.s&&u.s+" de salud",u.h&&u.h+" de hogar",u.v&&u.v+" relaci"+(u.v>1?"ones":"ón")].filter(Boolean).join(", ")||"sin usos";

// ---------------------------------------------------------------- fusionar dos lugares
function fusionarLugares(g,f){// g se queda, f se absorbe. Devuelve una función para deshacer.
  const ah=new Date().toISOString(),antes={g:structuredClone(g),f:structuredClone(f),vin:structuredClone(S.vinculos||[]),cambios:[],eli:(S.eliminados||[]).length};
  g.alias=[...new Set([...(g.alias||[]),f.nombre,...(f.alias||[])])].filter(a=>claveF(a)!==claveF(g.nombre));
  const a=datosP(f),b=datosP(g),m={...a,...b};m.extra=[...(b.extra||[]),...(a.extra||[]).filter(x=>!(b.extra||[]).some(y=>y.k===x.k))];
  if(LG4.geoDe==="f"&&a.geo)m.geo=a.geo;g.datos=normDatosP(m);
  if(f.nota)g.nota=[g.nota,f.nota].filter(Boolean).join("\n\n");
  for(const v of S.vinculos||[]){if(v.a==="f:"+f.id)v.a="f:"+g.id;if(v.b==="f:"+f.id)v.b="f:"+g.id}
  const nf=new Set([f.nombre,...(f.alias||[])].map(claveF));
  for(const [col,L] of [["diario",S.diario],["salud",S.salud],["hogar",S.hogar]])for(const x of L||[])if(x.lugar&&nf.has(claveF(x.lugar))){antes.cambios.push([col,x.id,x.lugar]);x.lugar=g.nombre;x.editado=ah}
  S.fichas=S.fichas.filter(x=>x!==f);(S.eliminados=S.eliminados||[]).push({id:f.id,fecha:ah});g.editado=ah;if(TD.ficha===f.id)TD.ficha=g.id;
  return()=>{Object.assign(g,antes.g);g.editado=new Date().toISOString();const f2=antes.f;f2.editado=new Date().toISOString();S.fichas.push(f2);S.vinculos=antes.vin;
    S.eliminados=(S.eliminados||[]).filter(e=>e.id!==f2.id);
    for(const [col,id,l] of antes.cambios){const x=(S[col]||[]).find(y=>y.id===id);if(x){x.lugar=l;x.editado=new Date().toISOString()}}}}
function dlgFusionarLugar(f,otro){const L=(S.fichas||[]).filter(x=>x.tipo==="lugar"&&x!==f).sort((a,b)=>a.nombre.localeCompare(b.nombre,"es"));if(!L.length){aviso("No hay otro lugar con el cual fusionar");return}
  const sel=otro||L[0];
  const caja=(x,id)=>{const u=usosLg(x),gg=geoLg(x);return`<div class="lgFx" id="${id}"><b>📍 ${esc(x.nombre)}</b><div class="small muted">${esc(txtUsos(u))}${(x.alias||[]).length?" · también: "+esc(x.alias.join(", ")):""}</div><div class="small">${gg?"🧭 "+esc(gg.lat.toFixed(5)+", "+gg.lon.toFixed(5)):"sin ubicación"}</div></div>`};
  dlg("🔀 Fusionar lugares",`<p class="small muted" style="margin-top:0">Quedan como un solo lugar. El nombre que se va pasa a ser «otro nombre» del que se queda, así que si lo vuelves a escribir cae en el lugar correcto. Notas, salud, hogar y relaciones pasan al que se queda.</p>
    <label>Fusionar «${esc(f.nombre)}» con</label><select id="lgOtro" style="width:100%">${L.map(x=>`<option value="${esc(x.id)}" ${x===sel?"selected":""}>${esc(x.nombre)}</option>`).join("")}</select>
    <div class="lgFxPar">${caja(f,"lgA")}${caja(sel,"lgB")}</div>
    <label>¿Qué nombre se queda?</label><div class="seg" id="lgQueda"><button type="button" data-lq="a" class="on">${esc(f.nombre)}</button><button type="button" data-lq="b">${esc(sel.nombre)}</button></div>
    <div id="lgGeoQ"></div>`,
    [["Cancelar","",cerrar],["Fusionar","p",()=>{const o=S.fichas.find(x=>x.id===$("#lgOtro").value);if(!o)return;const quedaA=$("#lgQueda .on").dataset.lq==="a",g=quedaA?f:o,ab=quedaA?o:f;
      const gq=document.querySelector("#lgGeoQ .on");LG4.geoDe=gq&&gq.dataset.lg==="ab"?"f":"g";const und=fusionarLugares(g,ab);changed();cerrar();TD.vista="fichas";TD.ficha=g.id;render();
      deshacer(`🔀 «${String(ab.nombre).slice(0,30)}» quedó en «${String(g.nombre).slice(0,30)}»`,()=>{und();TD.ficha=f.id;changed();render()})}]]);
  const pinta=()=>{const o=S.fichas.find(x=>x.id===$("#lgOtro").value);if(!o)return;$("#lgB").outerHTML=caja(o,"lgB");const bs=$("#lgQueda").querySelectorAll("button");bs[1].textContent=o.nombre;
    const quedaA=$("#lgQueda .on").dataset.lq==="a",g=quedaA?f:o,ab=quedaA?o:f,ga=geoLg(g),gb=geoLg(ab);
    $("#lgGeoQ").innerHTML=ga&&gb&&(ga.lat!==gb.lat||ga.lon!==gb.lon)?`<label>¿Qué ubicación se queda?</label><div class="seg"><button type="button" data-lg="g" class="on">La de «${esc(g.nombre)}»</button><button type="button" data-lg="ab">La de «${esc(ab.nombre)}»</button></div>`:"";
    $("#lgGeoQ").querySelectorAll("[data-lg]").forEach(b=>b.onclick=()=>{$("#lgGeoQ").querySelectorAll("[data-lg]").forEach(x=>x.classList.toggle("on",x===b))})};
  $("#lgOtro").onchange=pinta;$("#lgQueda").querySelectorAll("[data-lq]").forEach(b=>b.onclick=()=>{$("#lgQueda").querySelectorAll("[data-lq]").forEach(x=>x.classList.toggle("on",x===b));pinta()});pinta()}

// ---------------------------------------------------------------- la ficha y la lista de Lugares
function lgDecorar(){if(typeof MOD==="undefined"||MOD!=="dia"||TD.vista!=="fichas")return;const V=$("#view");if(!V)return;
  const f=TD.ficha&&(S.fichas||[]).find(x=>x.id===TD.ficha);
  if(f&&f.tipo!=="lugar"){const b=$("#fVol");if(b&&!b.dataset.lg4){b.dataset.lg4="1";b.addEventListener("click",()=>{TP.v="per"},true)}return}
  if(f){const b=$("#fVol");if(b&&!b.dataset.lg4){b.dataset.lg4="1";b.textContent="← Lugares";b.onclick=()=>{TP.v="lug";TP.q="";try{localStorage.setItem("memphisVistaP","lug")}catch(e){}TD.ficha="";render()}}
    const n=$("#fNota");if(n&&!n.dataset.lg4){n.dataset.lg4="1";n.textContent="＋ Nota en este lugar";n.onclick=ev=>{ev.preventDefault();editarD(null,{lugar:f.nombre})}}
    const e=$("#fEd");if(e&&!e.dataset.lg4&&typeof editarLugar==="function"){e.dataset.lg4="1";e.onclick=ev=>{ev.preventDefault();editarLugar(f)}}
    const ih=V.querySelector(".card .ih");if(ih&&!ih.querySelector("#lgFus")){const g=geoLg(f);
      ih.insertAdjacentHTML("beforeend",`${g&&typeof accionesGeo==="function"?'<button class="b s" id="lgMapa">🗺️ Abrir en el mapa</button>':""}<button class="b s" id="lgFus">🔀 Fusionar…</button>`);
      $("#lgFus").onclick=()=>dlgFusionarLugar(f);const m=$("#lgMapa");if(m)m.onclick=ev=>{const r=m.getBoundingClientRect();abrirMenu(accionesGeo({...g,nombre:f.nombre}).filter(a=>a!=="—"),r.left,r.bottom+4,f.nombre)}}
    const k=V.querySelector(".kpis .kpi .l");if(k&&/Entradas/.test(k.textContent))k.textContent="📓 Notas de este lugar";
    return}
  // lista de Lugares: posibles repetidos
  if(TP.v!=="lug"||V.querySelector("#lgRep"))return;const R=lgParecidos();if(!R.length)return;
  const box=document.createElement("div");box.className="card alerta rep-mini";box.id="lgRep";
  box.innerHTML=`<b>📍 Parecen el mismo lugar (${R.length})</b><p class="small" style="margin:2px 0 4px">Revisa y fusiona si es el mismo; si no, márcalo y no vuelvo a preguntar.</p>${R.map(o=>`<div class="filters" style="align-items:center"><b>${esc(o.a.nombre)}</b> ↔ <b>${esc(o.b.nombre)}</b> <span class="small muted">(${o.por})</span><span class="sp"></span><button class="b s p" data-lgf="${esc(o.a.id)}|${esc(o.b.id)}">Fusionar…</button><button class="b s" data-lgno="${esc(o.k)}">No son</button></div>`).join("")}`;
  const ref=V.querySelector(".card");if(ref)ref.before(box);else V.prepend(box);
  box.querySelectorAll("[data-lgf]").forEach(b=>b.onclick=()=>{const [x,y]=b.dataset.lgf.split("|").map(id=>S.fichas.find(f=>f.id===id));if(x&&y)dlgFusionarLugar(x,y)});
  box.querySelectorAll("[data-lgno]").forEach(b=>b.onclick=()=>{const L=lgNoSon();L.push(b.dataset.lgno);try{localStorage.setItem("memphisLugNoSon",JSON.stringify(L.slice(-300)))}catch(e){}render()})}
window.addEventListener("load",()=>{const r=window.render;if(typeof r==="function")window.render=function(){const x=r.apply(this,arguments);try{lgDecorar()}catch(e){console.warn(e)}return x}});
