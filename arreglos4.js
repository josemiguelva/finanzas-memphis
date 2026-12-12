"use strict";
// Memphis · arreglos 4
// · Con el teclado abierto, la ventana sube sobre él y sus botones (Guardar, Borrar…) quedan por encima de la barra de escritura.
// · Biblioteca: botón «⋯» en cada tarjeta con las mismas acciones del menú de mantener presionado (Borrar, Fijar, Mover…).

function altoTeclado(){const vv=window.visualViewport;const k=vv?Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop)):0;document.documentElement.style.setProperty("--kb",(k>80?k:0)+"px")}
if(window.visualViewport){visualViewport.addEventListener("resize",altoTeclado);visualViewport.addEventListener("scroll",altoTeclado)}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-itm]");if(!b)return;ev.preventDefault();ev.stopPropagation();
  if(typeof menuPara!=="function")return;const r=b.getBoundingClientRect();menuPara(b,Math.round(r.right-8),Math.round(r.bottom+4))},true);
function menuFilaB(id,x,y){const o=(S.biblio||[]).find(b=>b.id===id);if(!o||typeof abrirMenu!=="function")return;
  abrirMenu([["✏️","Abrir",()=>{const r=document.querySelector(`[data-bvo="${CSS.escape(id)}"]`);if(r)r.click();else editarB(id)}],["📌",o.fijado?"Quitar de fijados":"Fijar arriba",()=>{o.fijado=!o.fijado;o.editado=new Date().toISOString();changed();render()}],"—",
    ["🗑","Borrar",()=>{if(!confirm("¿Borrar? Queda 30 días en la papelera."))return;borrarConPapelera("biblio",id);render()}]],x,y,o.titulo||"Biblioteca")}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-itmb]");if(!b)return;ev.preventDefault();ev.stopPropagation();const r=b.getBoundingClientRect();menuFilaB(b.dataset.itmb,Math.round(r.right-8),Math.round(r.bottom+4))},true);
window.addEventListener("load",()=>{
  // botón ⋯ en cada elemento de la biblioteca (lista, tarjetas, fichas)
  const ponItm=()=>{for(const r of document.querySelectorAll("#view [data-bvo]")){if(r.tagName==="TR"||r.querySelector(":scope > [data-itmb]"))continue;r.insertAdjacentHTML("beforeend",`<button type="button" class="b s itmas" data-itmb="${esc(r.dataset.bvo)}" aria-label="Más opciones: borrar, fijar…" title="Más opciones">⋯</button>`)}};
  new MutationObserver(()=>{clearTimeout(ARR4.t);ARR4.t=setTimeout(ponItm,30)}).observe($("#view"),{childList:true,subtree:true});
  const tb=window.tarjetaB;if(typeof tb==="function")window.tarjetaB=function(x){const h=tb.apply(this,arguments);if(!x||!/<div class="ih">/.test(h))return h;
    return h.replace('<div class="ih">','<div class="ih"><button type="button" class="b s itmas" data-itm aria-label="Más opciones: borrar, fijar…" title="Más opciones">⋯</button>')};
});

const ARR4={t:0};
