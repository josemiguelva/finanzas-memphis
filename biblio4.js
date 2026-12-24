"use strict";
// =====================================================================================================
// Memphis · 📚 BIBLIOTECA 4 (dic 2026). El editor de notas con el mismo formato que Hogar y Bodega.
// Mueve los controles de siempre (mismos ids, sin clonar ni quitar funciones):
//  · Encabezado «📚 Nueva nota / Editar nota» + contexto «Biblioteca · tipo» (cambia con el tipo).
//  · Tipos en una fila compacta que se desliza (antes una cuadrícula de 9 que ocupaba media pantalla).
//  · «Título» con su etiqueta; barra de formato en una sola fila, sin cortes.
//  · Secciones (organización, archivos) cerradas con su resumen; «🔒 Solo para mí» al final.
//  · Barra inferior: 🗑 discreto (con la confirmación de siempre), Cancelar y «Guardar cambios».
//  · Avisa antes de cerrar con cambios sin guardar. No cambia datos.
// =====================================================================================================
const B4={ok:false,snap:""};
function b4Snap(){const B=$("#dlgB");if(!B||!$("#b4m"))return"";const o=[];B.querySelectorAll("input,select,textarea").forEach((i,k)=>{if(i.type==="file")return;o.push((i.id||k)+"="+(i.type==="checkbox"?i.checked:i.value))});
  o.push(($("#dlgB [data-btp].on")||{dataset:{}}).dataset.btp||"");try{o.push(JSON.stringify((ADJ||[]).map(a=>a.sha||a.url)))}catch(e){}return o.join("|")}
const b4Sucio=()=>!!$("#b4m")&&$("#dlg").open&&!B4.ok&&B4.snap&&b4Snap()!==B4.snap;
function b4Armar(id){const B=$("#dlgB");if(!B||!$("#bT")||$("#b4m"))return;const x0=id?(S.biblio||[]).find(y=>y.id===id):null;B4.ok=false;
  B.insertAdjacentHTML("afterbegin",'<i id="b4m" hidden></i>');
  const tipoNom=()=>{const b=$("#dlgB [data-btp].on");return b&&typeof bTipoNom==="function"?bTipoNom(b.dataset.btp):"Nota"};
  // encabezado con contexto (conserva los botones que ya tenga, como ⭐ o ⤢)
  const H=$("#dlgH");if(H){[...H.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());H.insertAdjacentHTML("afterbegin",`<span class="ho6-tt"><span>${x0?"📚 Editar nota":"📚 Nueva nota"}</span><span class="ho6-ctx" id="b4Ctx">Biblioteca · ${esc(tipoNom())}</span></span>`)}
  // tipos: fila compacta con etiqueta
  const seg=B.querySelector(".seg.wrap");if(seg&&seg.querySelector("[data-btp]")){seg.classList.add("b4-tipos");seg.setAttribute("role","radiogroup");seg.setAttribute("aria-label","Tipo");
    if(!B.querySelector(".b4-lab"))seg.insertAdjacentHTML("beforebegin",'<div class="ho6-lab b4-lab">Tipo</div>');
    const marca=()=>{seg.querySelectorAll("[data-btp]").forEach(b=>{const on=b.classList.contains("on");b.setAttribute("role","radio");b.setAttribute("aria-checked",on)});const c=$("#b4Ctx");if(c)c.textContent="Biblioteca · "+tipoNom();const on=seg.querySelector(".on");if(on&&on.scrollIntoView)try{on.scrollIntoView({block:"nearest",inline:"center"})}catch(e){}};
    seg.addEventListener("click",()=>setTimeout(marca,0));marca()}
  // título con etiqueta
  const t=$("#bT");if(t&&!t.closest("label")){const l=document.createElement("label");l.className="b4-tit";l.textContent="Título";t.before(l);l.appendChild(t);t.style.marginTop="2px"}
  // «privada» al final, como «Solo para mí» en los demás módulos
  const pv=[...B.children].find(e=>e!==t&&/privada/i.test(e.textContent||"")&&e.querySelector('input[type="checkbox"]')&&!e.querySelector("textarea"));if(pv){pv.classList.add("b4-priv");B.appendChild(pv)}
  // barra de formato: una sola fila
  const tb=B.querySelector(".tb");if(tb)tb.classList.add("b4-tb");
  // barra inferior
  const F=$("#dlgF");if(F)F.querySelectorAll("button").forEach(b=>{const s=b.textContent.trim();if(s==="Borrar"){b.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M5 7l1 13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/></svg>';b.setAttribute("aria-label","Borrar nota");b.title="Borrar (queda 30 días en la papelera)";b.classList.add("ho6-del")}else if(s==="Guardar"&&x0)b.textContent="Guardar cambios"});
  setTimeout(()=>{if($("#b4m"))B4.snap=b4Snap()},400)}

window.addEventListener("load",()=>{
  const eb=window.editarB;if(typeof eb==="function")window.editarB=function(id){const r=eb.apply(this,arguments);try{b4Armar(id)}catch(x){console.warn("biblio4",x)}return r};
  const F=$("#dlgF");if(F)F.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b||!$("#b4m"))return;if(b.classList.contains("p")||b.classList.contains("ho6-del")){B4.ok=true;setTimeout(()=>{if($("#dlg").open&&$("#b4m"))B4.ok=false},0)}},true);
  // cambios sin guardar: se protege el close() del diálogo (Cancelar, deslizar, tocar fuera) y Esc
  const D=$("#dlg");if(D){const c1=D.close;D.close=function(){if(b4Sucio()&&!confirm("Tienes cambios sin guardar en esta nota. ¿Descartarlos?"))return;return c1.apply(this,arguments)};
    D.addEventListener("cancel",ev=>{if(b4Sucio()&&!confirm("Tienes cambios sin guardar en esta nota. ¿Descartarlos?"))ev.preventDefault()})}
});
