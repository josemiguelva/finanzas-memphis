"use strict";
// =====================================================================================================
// Memphis · ⌨️ TECLADO Y EDITORES EN EL CELULAR (dic 2026)
//  · La barra sobre el teclado (#kbBar, la misma en Notas, Diario, Biblioteca e Inicio) solo se ve con el teclado ABIERTO.
//    Antes se quedaba mientras el campo tuviera el foco: al cerrar el teclado con «atrás» tapaba la barra de abajo y el ＋.
//    Mientras se ve, la página deja ese espacio abajo (--kbh) para que no tape botones.
//  · Los editores de texto principales empiezan con ~3 líneas y crecen solos mientras escribes (CSS field-sizing, o este
//    código donde el navegador no lo tenga). La esquina se puede arrastrar: ese tamaño pasa a ser el mínimo y sigue creciendo.
// =====================================================================================================
const TEC={base:0,abierto:false};
const TEC_AREAS="#nuX,#deX,#bX,#seX,.fx textarea";
function tecMedir(){const vv=window.visualViewport;if(!vv)return;const h=vv.height+vv.offsetTop;
  // altura sin teclado: la mayor vista en esta orientación (se reinicia al girar)
  if(!TEC.base||h>TEC.base)TEC.base=h;const ab=TEC.base-vv.height>Math.max(120,TEC.base*.2);
  if(ab!==TEC.abierto){TEC.abierto=ab;document.body.classList.toggle("kb-abierto",ab)}
  const b=document.getElementById("kbBar")||document.getElementById("kbCtx"),hb=ab&&b?b.offsetHeight:0,v=hb+"px";
  if(document.documentElement.style.getPropertyValue("--kbh")!==v)document.documentElement.style.setProperty("--kbh",v)}
// crecer con el texto (respaldo para navegadores sin field-sizing)
const TEC_FS=typeof CSS!=="undefined"&&CSS.supports&&CSS.supports("field-sizing","content");
function tecCrecer(t){if(TEC_FS||!t||!t.matches||!t.matches(TEC_AREAS))return;const y=scrollY;t.style.height="auto";t.style.height=(t.scrollHeight+2)+"px";if(scrollY!==y)scrollTo(0,y)}
// si se arrastra la esquina, la altura elegida queda como mínimo (y el texto puede seguir haciéndolo crecer)
const tecRO=typeof ResizeObserver==="function"?new ResizeObserver(L=>{for(const e of L){const t=e.target;if(t.style.height&&TEC_FS){t.style.minHeight=t.style.height;t.style.height=""}}}):null;
function tecVigilar(t){if(!t||t.dataset.tec)return;t.dataset.tec="1";if(tecRO)tecRO.observe(t);tecCrecer(t)}
window.addEventListener("load",()=>{
  if(window.visualViewport){visualViewport.addEventListener("resize",tecMedir);visualViewport.addEventListener("scroll",tecMedir)}
  addEventListener("orientationchange",()=>{TEC.base=0;setTimeout(tecMedir,400)});
  document.addEventListener("focusin",ev=>{const t=ev.target;if(t&&t.matches&&t.matches(TEC_AREAS))tecVigilar(t);setTimeout(tecMedir,350)});
  document.addEventListener("focusout",()=>setTimeout(tecMedir,350));
  document.addEventListener("input",ev=>{const t=ev.target;if(t&&t.tagName==="TEXTAREA"){if(t.matches(TEC_AREAS))tecVigilar(t);tecCrecer(t)}});
  // arrastrar la esquina empieza con el dedo o el mouse sobre el campo
  document.addEventListener("pointerdown",ev=>{const t=ev.target;if(t&&t.matches&&t.matches(TEC_AREAS))tecVigilar(t)},true);
  tecMedir();
});
