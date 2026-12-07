"use strict";
// Memphis · 🗑 BORRAR AL TIRO: un botón pequeño en las tarjetas del Diario, Salud, Movimientos y Espacios para borrar sin
// entrar a editar. Siempre con «Deshacer» (y queda en la Papelera / Historial de borrados).
function borrarRapido(tipo,id){
  if(tipo==="espItems"){const x=(S.espItems||[]).find(y=>y.id===id);if(!x)return;const copia=structuredClone(x);S.espItems=S.espItems.filter(y=>y.id!==id);(S.eliminados=S.eliminados||[]).push({id,fecha:new Date().toISOString()});changed();render();
    deshacer(`🗑 Borrado: ${String(copia.titulo||"elemento").slice(0,50)}`,()=>{const y=normEi({...copia,id:uid(),editado:new Date().toISOString()});S.espItems.push(y);changed();render()});return}
  const L=S[tipo]||[],o=L.find(x=>x.id===id);if(!o)return;
  if(tipo==="diario"&&o.gcal&&o.gcal.src){alert("Este evento viene de un calendario conectado: bórralo allá (o usa «ocultar» en el evento).");return}
  borrarConPapelera(tipo,id);render()}
const QDEL=[[".it[data-d]","diario","d"],[".it[data-s][class*=\"t-\"]","salud","s"],[".it.click[data-s]:not(.sal)","salud","s"],["tr.click[data-id]","mov","id"],[".it.fin[data-m]","mov","m"],[".mc[data-id]","mov","id"],[".eiit[data-ei]","espItems","ei"]];
function ponerBorrar(root){root=root||$("#view");if(!root||!S)return;
  for(const [sel,tipo,at] of QDEL)root.querySelectorAll(sel).forEach(el=>{if(el.querySelector(":scope > .qdel, :scope > .ih > .qdel, :scope > td:last-child > .qdel"))return;const id=el.dataset[at];if(!id)return;
    if(tipo==="diario"){const e=(S.diario||[]).find(x=>x.id===id);if(!e||(e.gcal&&e.gcal.src))return}
    const b=document.createElement("button");b.className="qdel";b.type="button";b.title="Borrar (se puede deshacer)";b.textContent="🗑";b.dataset.qt=tipo;b.dataset.qi=id;
    const ih=el.querySelector(":scope > .ih");if(el.tagName==="TR")(el.lastElementChild||el).appendChild(b);else if(ih)ih.appendChild(b);else el.appendChild(b)})}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest(".qdel");if(!b)return;ev.preventDefault();ev.stopPropagation();borrarRapido(b.dataset.qt,b.dataset.qi)},true);
window.addEventListener("load",()=>{const v=$("#view");if(!v)return;let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(()=>ponerBorrar(v),40)}).observe(v,{childList:true,subtree:true})});
