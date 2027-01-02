"use strict";
// ================================================================ 📚 BIBLIOTECA: MÁS FORMAS DE ORDENAR Y FILTRAR (ene 2027)
// Solo presentación (se recuerda en este navegador, como el resto de la vista). Se suman a las que ya había
// (Recientes, Guardado, Título, Autor, Año, Tipo, Libreta, Estado):
//   orden: Editado · Tamaño de archivos · Nº de archivos · Páginas · Vence · Revista/editorial · Largo del texto,
//          y un botón ↕ para invertir cualquier orden (A→Z / Z→A, más nuevo / más viejo, más grande / más pequeño).
//   filtros: con archivos · sin archivos · PDF · imágenes · audio/video · enlaces · sin etiquetas · sin libreta ·
//            fijados · con vencimiento · vencidos · archivos grandes (> 5 MB) · con DOI · sin leer · con notas largas.
const tamB=x=>(x.adjuntos||[]).reduce((t,a)=>t+(+a.tam||0),0);
const nArchB=x=>(x.adjuntos||[]).filter(a=>a.tipo!=="enlace").length;
const pagsB=x=>{const m=String(x.pags||"").match(/(\d+)\s*[-–]\s*(\d+)/);return m?Math.max(0,+m[2]-+m[1]+1):(parseInt(x.pags)||0)};
const kbB=n=>n>=1048576?(n/1048576).toFixed(n>=10485760?0:1)+" MB":n>=1024?Math.round(n/1024)+" KB":n?n+" B":"";
const BV_ORD_EXTRA={editado:["Editado",(a,b)=>(b.editado||b.creado||"").localeCompare(a.editado||a.creado||"")],
  tam:["Tamaño de archivos",(a,b)=>tamB(b)-tamB(a)],narch:["Nº de archivos",(a,b)=>nArchB(b)-nArchB(a)],pags:["Páginas",(a,b)=>pagsB(b)-pagsB(a)],
  vence:["Vence",(a,b)=>(a.vence||"9999").localeCompare(b.vence||"9999")],revista:["Revista / editorial",(a,b)=>String(a.revista||a.editorial||"~").localeCompare(String(b.revista||b.editorial||"~"),"es")],
  largo:["Largo del texto",(a,b)=>String(b.texto||"").length-String(a.texto||"").length]};
const mimeB=(x,re)=>(x.adjuntos||[]).some(a=>re.test(a.mime||"")||re.test(a.nombre||""));
const BV_FIL_EXTRA={arch:["📎 Con archivos",x=>nArchB(x)>0],sinarch:["Sin archivos",x=>!nArchB(x)],pdf:["📄 Con PDF",x=>mimeB(x,/pdf/i)],img:["🖼️ Con imágenes",x=>mimeB(x,/^image\/|\.(jpe?g|png|webp|heic|gif)$/i)],
  av:["🎧 Audio o video",x=>mimeB(x,/^(audio|video)\/|\.(mp3|m4a|ogg|wav|mp4|mov|webm)$/i)],enl:["🔗 Con enlace",x=>!!x.url||(x.adjuntos||[]).some(a=>a.tipo==="enlace")],
  sinetq:["Sin etiquetas",x=>!(typeof etiquetasDe==="function"?etiquetasDe(x):x.etiquetas||[]).length],sincol:["Sin libreta",x=>!x.coleccion],fij:["📌 Fijados",x=>!!x.fijado],
  vence:["⏰ Con vencimiento",x=>!!x.vence],vencido:["⚠️ Vencidos",x=>!!x.vence&&x.vence<hoyISO()],grande:["🐘 Archivos grandes (> 5 MB)",x=>tamB(x)>5*1048576],
  doi:["🔬 Con DOI/PMID",x=>!!(x.doi||/pmid|pubmed/i.test(x.url||""))],sinleer:["Sin leer",x=>/^(por leer|pendiente|)$/i.test(String(x.estado||""))],
  largo:["📝 Notas largas (> 1.500 letras)",x=>String(x.texto||"").length>1500]};
window.addEventListener("load",()=>{
  const ob=window.ordenarB;if(typeof ob==="function")window.ordenarB=function(L){const o=BV_ORD_EXTRA[BV.orden];if(!o)return ob.apply(this,arguments);const d=BV.desc?-1:1;return L.slice().sort((a,b)=>(b.fijado-a.fijado)||d*o[1](a,b))};
  const fb=window.filtrarB;if(typeof fb==="function")window.filtrarB=function(){const L=fb.apply(this,arguments);const f=BV_FIL_EXTRA[TB.mas||""];if(!f)return L;return L.filter(x=>!(typeof bloqB==="function"&&bloqB(x))&&f[1](x))};
  const r=window.render;if(typeof r==="function")window.render=function(){const x=r.apply(this,arguments);try{bvOrdenUI()}catch(e){console.warn(e)}return x}});
function bvOrdenUI(){if(typeof MOD==="undefined"||MOD!=="bib")return;const O=$("#bvO");if(!O||O.dataset.bo2)return;O.dataset.bo2="1";
  for(const [k,[l]] of Object.entries(BV_ORD_EXTRA)){const op=document.createElement("option");op.value=k;op.textContent=l;if(BV.orden===k)op.selected=true;O.appendChild(op)}
  // invertir cualquier orden
  const dir=document.createElement("button");dir.type="button";dir.className="b s";dir.id="bvDir";const az=["titulo","autor","tipo","coleccion","revista"].includes(BV.orden);
  dir.textContent=az?(BV.desc?"Z → A":"A → Z"):(BV.desc?"↑ al revés":"↓");dir.title="Invertir el orden";dir.setAttribute("aria-label","Invertir el orden");
  dir.onclick=()=>{BV.desc=!BV.desc;try{bvGuarda()}catch(e){}render()};O.insertAdjacentElement("afterend",dir);
  // más filtros
  const ref=$("#bFs");if(ref&&!$("#bFx")){const s=document.createElement("select");s.id="bFx";s.title="Más filtros";s.innerHTML=`<option value="">Más filtros…</option>`+Object.entries(BV_FIL_EXTRA).map(([k,[l]])=>`<option value="${k}" ${TB.mas===k?"selected":""}>${esc(l)}</option>`).join("");
    if(TB.mas)s.classList.add("on");s.onchange=()=>{TB.mas=s.value;render()};ref.insertAdjacentElement("afterend",s)}
  // al ordenar por tamaño/archivos/páginas, se ve el dato en cada fila
  const ver={tam:x=>kbB(tamB(x)),narch:x=>{const n=nArchB(x);return n?n+" archivo"+(n>1?"s":""):""},pags:x=>pagsB(x)?pagsB(x)+" págs.":"",largo:x=>{const n=String(x.texto||"").length;return n?n.toLocaleString("es-CO")+" letras":""},editado:x=>x.editado?fechaCorta(String(x.editado).slice(0,10)):"",vence:x=>x.vence?"vence "+fechaCorta(x.vence):""}[BV.orden];
  if(ver)document.querySelectorAll("#view [data-bvo]").forEach(el=>{if(el.querySelector(".bvDato"))return;const x=(S.biblio||[]).find(y=>y.id===el.dataset.bvo);if(!x||(typeof bloqB==="function"&&bloqB(x)))return;const t=ver(x);if(!t)return;
    const c=el.querySelector(".bvtc,.bvtt,h3,b")||el;c.insertAdjacentHTML("beforeend",` <span class="chip bvDato">${esc(t)}</span>`)})}
