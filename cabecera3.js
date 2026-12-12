"use strict";
// Memphis · cabecera 3: la barra superior en tres zonas.
// 1) Identidad: «Memphis» + ficha del perfil activo (nombre de quien usa la app; tocarla deja cambiar de persona).
// 2) Navegación: los módulos ya están en la barra inferior (celular) o lateral (tablet/PC).
// 3) Acciones: un solo botón principal según el módulo (+ Movimiento, + Nota, + Registro…), 🔎 y un menú ⋯ con lo secundario
//    (Importar, Bandeja, Sincronizar, Atajos, Ajustes y, en el celular, Apariencia). En el PC 🎨 y 🔒 quedan aparte a la derecha.
// Saludo de Inicio: por la hora (05–11:59 días, 12–18:59 tardes, 19–04:59 noches) y con el nombre del perfil activo.

function nombreActivo(){if(!S)return"";let n=(S.pareja&&S.pareja.miNombre)||(typeof PAR!=="undefined"&&PAR&&PAR.nombre)||"";
  if(!n){const otro=typeof otroHo==="function"?claveF(otroHo()||""):"";const f=(S.fichas||[]).find(f=>f.tipo==="persona"&&f.datos&&f.datos.rel==="yo"&&!f._par&&(!otro||claveF(f.nombre)!==otro));if(f)n=f.nombre}
  if(!n&&typeof nombrePerfil==="function"&&typeof PERFIL!=="undefined"){const p=nombrePerfil(PERFIL);if(p&&p!=="Principal")n=p}
  return String(n||"").trim()}
const primerNombre=n=>String(n||"").trim().split(/\s+/)[0]||"";
function saludoHora(d){const h=(d||new Date()).getHours();return h>=5&&h<12?"Buenos días":h>=12&&h<19?"Buenas tardes":"Buenas noches"}
const HD_SEC=[["btnImp","⇪","Importar extracto"],["btnSync","⟳","Sincronizar ahora"],["btnAtajos","⌨","Atajos y códigos"],["btnAj","⚙️","Ajustes"],["btnTema","🎨","Apariencia","movil"],["btnLock","🔒","Bloquear Memphis"]];
const visibleBtn=b=>b&&!b.hidden&&!b.classList.contains("hdOff")&&!(b.classList.contains("soloFin")&&document.body.dataset.mod!=="fin");
function itemsMenuHd(){const movil=innerWidth<768;return HD_SEC.filter(([id,,,solo])=>{const b=$("#"+id);return b&&(!solo||movil)&&visibleBtn(b)}).map(([id,i,t])=>{const b=$("#"+id);
  const n=id==="btnBandeja"?((S&&S.bandeja)||[]).length:0;return{id,i,t,n}})}
function pintarBadgeHd(){const m=$("#hdMas");if(m){m.dataset.n="";m.title="Más acciones"}const b=$("#btnBandeja");if(!b)return;const n=((S&&S.bandeja)||[]).length;b.dataset.n=n?String(n):"";b.title=n?`Bandeja · ${n} por clasificar`:"Bandeja";b.setAttribute("aria-label",b.title);b.classList.remove("p");const ic=document.body.classList.contains("ui4")&&typeof svgI==="function"?svgI("bandeja"):"📥";if(b.innerHTML!==ic)b.innerHTML=ic}
function abrirMenuHd(){let d=$("#hdMenu");if(d){d.remove();return}const L=itemsMenuHd();d=document.createElement("div");d.id="hdMenu";d.setAttribute("role","menu");
  d.innerHTML=`<div class="hdfondo"></div><div class="hdpanel">${L.map(x=>`${x.id==="btnLock"?'<hr class="hdhr">':""}<button type="button" role="menuitem" data-hd="${x.id}"><span class="mi">${x.i}</span><span>${esc(x.t)}</span>${x.n?`<span class="hdn">${x.n}</span>`:""}</button>`).join("")}</div>`;
  document.body.appendChild(d);const r=$("#hdMas").getBoundingClientRect();const p=d.querySelector(".hdpanel");if(innerWidth>=768){p.style.top=(r.bottom+6)+"px";p.style.right=Math.max(8,innerWidth-r.right)+"px"}
  requestAnimationFrame(()=>d.classList.add("on"));
  d.onclick=ev=>{const b=ev.target.closest("[data-hd]");d.remove();if(b){const t=$("#"+b.dataset.hd);if(t)t.click()}}}
function chipPerfil(){const n=nombreActivo(),c=$("#hdPer");if(!c)return;const p=primerNombre(n);c.hidden=!p;c.innerHTML=p?`${typeof avatarN==="function"?avatarN(n,20):""}<span>${esc(p)}</span>`:"";c.title=p?`Usando Memphis como ${n} · tocar para cambiar de persona`:""}
function cambiarPersona(){const n=nombreActivo()||"tu perfil";
  dlg("👤 Perfil activo",`<p>Estás usando Memphis como <b>${esc(n)}</b>.</p><p class="small muted">Para entrar como otra persona (por ejemplo, tu pareja con su propio Memphis en este dispositivo), Memphis se bloquea y en la pantalla de entrada eliges «cambiar de perfil».</p>`,
    [["Cancelar","",cerrar],["🔒 Bloquear y cambiar","p",()=>{cerrar();const b=$("#btnLock");if(b)b.click()}]])}
function prepararCabecera(){const h=$("header");if(!h||$("#hdMas"))return;document.body.classList.add("hd3");
  const h1=h.querySelector("h1");if(h1&&!$("#hdPer")){h1.insertAdjacentHTML("afterend",'<button type="button" class="b" id="hdPer" hidden></button>');$("#hdPer").onclick=cambiarPersona}
  // un solo botón principal: «+ Movimiento» (antes «Importar» era el resaltado en Finanzas)
  const nv=$("#btnNuevo"),im=$("#btnImp");if(nv)nv.classList.add("p");if(im)im.classList.remove("p");
  const ref=$("#btnTema")||$("#btnLock");const m=document.createElement("button");m.type="button";m.className="b";m.id="hdMas";m.textContent="⋯";m.setAttribute("aria-label","Más acciones");m.onclick=ev=>{ev.stopPropagation();abrirMenuHd()};h.insertBefore(m,ref);
  if(!$("#hdSep")&&$("#btnTema")){const s=document.createElement("span");s.id="hdSep";h.insertBefore(s,$("#btnTema"))}
  // orden: … principal · 🔎 · ⋯ | 🎨 🔒
  const bus=$("#btnBuscar");if(bus)h.insertBefore(bus,m);const ba=$("#btnBandeja");if(ba){ba.classList.remove("p");h.insertBefore(ba,m)}
  chipPerfil();pintarBadgeHd()}
// ---------- Finanzas: 10 subvistas en 4 grupos ----------
const FIN_GR=[["res","📊 Resumen",["inicio","resumen","graf"]],["reg","🧾 Registro",["mov","rev"]],["com","⏰ Compromisos",["venc","rec","deu"]],["ges","⚙️ Gestión",["reg","cfg","par"]]];
const FIN_ULT={};
const grupoDeTab=t=>(FIN_GR.find(g=>g[2].includes(t))||FIN_GR[3])[0];
function pintarGruposFin(){const n=$("#tabs"),g=$("#tabsG");if(!n||!g)return;const on=n.querySelector("button.on"),t=on?on.dataset.t:"inicio",gr=grupoDeTab(t);FIN_ULT[gr]=t;
  g.querySelectorAll("button").forEach(b=>b.classList.toggle("on",b.dataset.g===gr));n.querySelectorAll("button").forEach(b=>b.classList.toggle("fgOff",grupoDeTab(b.dataset.t)!==gr));
  const imp=$("#tabImp");if(imp)imp.hidden=gr!=="ges";n.dataset.g=gr}
function prepararGruposFin(){const n=$("#tabs");if(!n||$("#tabsG"))return;n.insertAdjacentHTML("beforebegin",`<nav id="tabsG" class="soloFin" aria-label="Grupos de Finanzas">${FIN_GR.map(([k,l])=>`<button type="button" data-g="${k}">${l}</button>`).join("")}</nav>`);
  n.insertAdjacentHTML("beforeend",'<button type="button" id="tabImp" class="tabAcc" hidden>⇪ Importar extracto</button>');
  $("#tabImp").onclick=ev=>{ev.stopPropagation();if(typeof importar==="function")importar()};
  $("#tabsG").onclick=ev=>{const b=ev.target.closest("[data-g]");if(!b)return;const G=FIN_GR.find(x=>x[0]===b.dataset.g);const t=FIN_ULT[G[0]]&&n.querySelector(`[data-t="${FIN_ULT[G[0]]}"]`)?FIN_ULT[G[0]]:G[2].find(x=>n.querySelector(`[data-t="${x}"]`));const tb=t&&n.querySelector(`[data-t="${t}"]`);if(tb)tb.click()};
  new MutationObserver(pintarGruposFin).observe(n,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});pintarGruposFin()}

window.addEventListener("load",()=>{
  setTimeout(prepararGruposFin,0);
  // saludo
  window.saludo=()=>saludoHora();
  const vG=window.vInicioG;if(typeof vG==="function")window.vInicioG=function(){const r=vG.apply(this,arguments);try{const h=$("#view .inih h1");if(h){const n=primerNombre(nombreActivo());h.textContent=saludoHora()+(n?", "+n:"")}}catch(e){}return r};
  setTimeout(prepararCabecera,0);
  const pb=window.pintaBadge;if(typeof pb==="function")window.pintaBadge=function(){const r=pb.apply(this,arguments);pintarBadgeHd();return r};
  // al desbloquear se actualiza el nombre del perfil
  new MutationObserver(()=>{if(!document.body.classList.contains("locked")){chipPerfil();pintarBadgeHd()}else{const d=$("#hdMenu");if(d)d.remove()}}).observe(document.body,{attributes:true,attributeFilter:["class"]});
  addEventListener("resize",()=>{const d=$("#hdMenu");if(d)d.remove()});
});
