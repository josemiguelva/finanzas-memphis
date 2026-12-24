"use strict";
// Memphis · 🎨 DISEÑO v4 (capa visual sobre lo existente; no cambia la lógica)
// Fase 1: botones de 44 px y tres jerarquías, tarjetas sin borde con elevación, fichas tonales, foco visible, estados vacíos.
// Fase 2: íconos SVG de trazo (Lucide, ISC) en la navegación y el encabezado; botón ＋ central con captura rápida;
//         movimientos como filas con ícono; monto grande al anotar; una sola barra de formato en el celular.
// Fase 3: en el PC, editar en un panel a la derecha; tablas con encabezado fijo; modo oscuro afinado.
// Todo se apaga en Apariencia › «Diseño nuevo (v4)» y vuelve el anterior al instante.

const UI4_ON=(()=>{try{return localStorage.getItem("memphisUI4")!=="0"}catch(e){return true}})();
if(UI4_ON)document.documentElement.classList.add("ui4h");
// Íconos Lucide (https://lucide.dev, licencia ISC) incluidos aquí: sin servicios externos
const ICO={
  guardar:'<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
  mic:'<path d="M12 19v3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>',
  stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>',
  casa:'<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  billetera:'<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  libro:'<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
  salud:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
  familia:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  biblio:'<path d="m16 6 4 14"/><path d="M12 6v14"/><path d="M8 8v12"/><path d="M4 4v16"/>',
  curso:'<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
  diana:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  mas:'<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  buscar:'<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  candado:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  paleta:'<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  mas2:'<path d="M5 12h14"/><path d="M12 5v14"/>',
  bandeja:'<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>'};
const svgI=(n,c)=>`<svg class="ic${c?" "+c:""}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICO[n]}</svg>`;
const ICO_MOD={ini:"casa",fin:"billetera",dia:"libro",sal:"salud",hog:"familia",bib:"biblio",cur:"curso",proy:"diana"};
const ICO_HD={btnBuscar:"buscar",hdMas:"mas",btnLock:"candado",btnTema:"paleta"};
const EMO_RX=/^(\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*)\s*/u;

function iconosNav(){const m=$("#mods");if(!m)return;for(const b of m.querySelectorAll("button[data-mod]")){const mi=b.querySelector(".mi"),n=ICO_MOD[b.dataset.mod];if(!mi||!n||mi.dataset.v4)continue;mi.dataset.emo=mi.textContent;mi.dataset.v4="1";mi.innerHTML=svgI(n)}
  const mas=$("#modsMas");if(mas){mas.dataset.ico=svgI("mas");const mi=mas.querySelector(".mi");if(mi&&!mi.querySelector("svg")&&!mas.classList.contains("on"))mi.innerHTML=svgI("mas")}}
function iconosHd(){for(const [id,n] of Object.entries(ICO_HD)){const b=$("#"+id);if(!b||b.dataset.v4)continue;b.dataset.v4="1";if(!b.getAttribute("aria-label"))b.setAttribute("aria-label",b.title||b.textContent.trim());b.innerHTML=svgI(n)}
  const nv=$("#btnNuevo");if(nv&&!nv.dataset.v4){nv.dataset.v4="1";nv.insertAdjacentHTML("afterbegin",svgI("mas2","solo-movil"))}}
// emoji inicial de los títulos: más pequeño y apagado (sigue ahí, pero no grita)
function suavizarTitulos(root){for(const h of (root||document).querySelectorAll("#view .card>h2, #view .card>.ih>h2, #view h2.sec")){if(h.dataset.v4)continue;h.dataset.v4="1";const t=h.firstChild;if(!t||t.nodeType!==3)continue;const m=t.nodeValue.match(EMO_RX);if(!m)continue;
  t.nodeValue=t.nodeValue.slice(m[1].length);const s=document.createElement("span");s.className="hemo";s.textContent=m[1];h.insertBefore(s,t)}}
// movimientos en el celular: el emoji de la categoría pasa a un ícono redondo a la izquierda
function filasMov(root){for(const c of (root||document).querySelectorAll("#view .mc")){if(c.dataset.v4)continue;c.dataset.v4="1";const sp=c.querySelector(".t>span:first-child");if(!sp)continue;const t=sp.firstChild;let e="";
  if(t&&t.nodeType===3){const m=t.nodeValue.match(EMO_RX);if(m){e=m[1];t.nodeValue=t.nodeValue.slice(m[0].length)}}c.insertAdjacentHTML("afterbegin",`<span class="mico" aria-hidden="true">${esc(e||"·")}</span>`)}}
// ＋ central con captura rápida
function accionesFab(){const A=[];const ctx=[...document.querySelectorAll("header>.b.p")].find(b=>b.id!=="hdPer"&&b.id!=="btnBandeja"&&!b.hidden);
  if(ctx)A.push(["✨",ctx.textContent.replace(/^\s*\+\s*/,"").trim()||"Nuevo",()=>ctx.click()]);
  A.push(["💸","Gasto",()=>editar(null)],["📝","Nota",()=>editarD(null)],["📅","Actividad",()=>editarD(null,{tipo:"evento"})],["☑️","Tarea",()=>anotarCon("- [ ] ")]);
  if(typeof editarS==="function")A.push(["🩺","Salud",()=>editarS(null)]);if(typeof editarHo==="function")A.push(["🏡","Hogar",()=>{irModulo("hog");editarHo(null)}]);
  if(typeof elegirFotoRecibo==="function")A.push(["📷","Foto de recibo",()=>elegirFotoRecibo()]);return A}
function abrirFab(){let sh=$("#fabSheet");if(sh){sh.remove();return}const A=accionesFab();sh=document.createElement("div");sh.id="fabSheet";
  sh.innerHTML=`<div class="msfondo"></div><div class="mspanel"><form class="fabq" id="fabQ"><input id="fabT" placeholder="¿Qué pasó o qué tienes que hacer?" autocomplete="off" enterkeyhint="send"><button class="b p" type="submit">Anotar</button></form>
    <div class="msgrid">${A.map(([i,t],k)=>`<button type="button" data-fa="${k}"><span class="mi">${i}</span><span class="ml">${esc(t)}</span></button>`).join("")}</div></div>`;
  document.body.appendChild(sh);requestAnimationFrame(()=>sh.classList.add("on"));const cerrarF=()=>{sh.classList.remove("on");setTimeout(()=>sh.remove(),180)};
  sh.querySelector(".msfondo").onclick=cerrarF;sh.querySelectorAll("[data-fa]").forEach(b=>b.onclick=()=>{cerrarF();A[+b.dataset.fa][2]()});
  $("#fabQ").onsubmit=ev=>{ev.preventDefault();const v=$("#fabT").value.trim();cerrarF();if(!v)return;INI.busca=false;if(MOD!=="ini")irModulo("ini");else render();
    setTimeout(()=>{const i=$("#iq");if(!i)return;i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}));guardarI()},120)}}
function ponerFab(){const m=$("#mods");if(!m||innerWidth>=768)return;let f=$("#fabMas");if(!f){m.insertAdjacentHTML("beforeend",`<button type="button" id="fabMas" aria-label="Anotar algo">${svgI("mas2")}</button>`);f=$("#fabMas");f.addEventListener("click",ev=>{ev.stopPropagation();abrirFab()})}
  const V=[...m.querySelectorAll("button[data-mod]")].filter(b=>!b.classList.contains("sec")&&getComputedStyle(b).display!=="none");const ref=V[1];if(ref&&ref.nextElementSibling!==f)ref.after(f)}
function ui4Apariencia(){const box=$("#dlgB .aparien");if(!box||$("#apUI4"))return;box.insertAdjacentHTML("afterbegin",`<label style="margin-top:0"><input type="checkbox" id="apUI4" ${UI4_ON?"checked":""}> Diseño nuevo (v4)</label><p class="small muted" style="margin:0 0 6px">Desmárcalo para volver al diseño anterior en este dispositivo.</p>`);
  $("#apUI4").onchange=ev=>{try{localStorage.setItem("memphisUI4",ev.target.checked?"1":"0")}catch(e){}location.reload()}}

window.addEventListener("load",()=>{
  // la opción de volver atrás siempre está, también con el diseño anterior
  const ap=window.apariencia;if(typeof ap==="function"){window.apariencia=function(){const r=ap.apply(this,arguments);ui4Apariencia();return r};const bt=$("#btnTema");if(bt)bt.onclick=()=>apariencia()}
  if(!UI4_ON)return;document.body.classList.add("ui4");
  const todo=()=>{iconosNav();iconosHd();ponerFab();if(typeof pintarBadgeHd==="function")pintarBadgeHd()};setTimeout(todo,40);
  const m=$("#mods");if(m)(UI4.obsM=new MutationObserver(()=>{clearTimeout(UI4.t);UI4.t=setTimeout(todo,60)})).observe(m,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
  const v=$("#view");if(v)new MutationObserver(()=>{clearTimeout(UI4.v);UI4.v=setTimeout(()=>{suavizarTitulos(v);filasMov(v)},20)}).observe(v,{childList:true,subtree:true});
  addEventListener("resize",()=>{const f=$("#fabMas");if(f)f.hidden=innerWidth>=768;else ponerFab()});
  // monto grande con teclado numérico al anotar un gasto
  const em=window.editar;if(typeof em==="function")window.editar=function(){const r=em.apply(this,arguments);const v=$("#eV");if(v){v.setAttribute("inputmode","decimal");v.classList.add("monto4")}return r};
});
const UI4={t:0,v:0};
