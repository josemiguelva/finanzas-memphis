"use strict";
// Memphis · 🗑 BORRAR desde la ventana de detalle (al tocar una nota, actividad o registro de Salud), junto a editar,
// sin tener que entrar al editor. Nunca en las listas, para no borrar sin querer al desplazarse. Siempre con «Deshacer».
function botonBorrarDlg(tipo,id){const F=$("#dlgF");if(!F||F.querySelector(".bdel"))return;const L=S[tipo]||[],o=L.find(x=>x.id===id);if(!o)return;
  if(tipo==="diario"&&o.gcal&&o.gcal.src)return; // viene de un calendario conectado: se borra allá
  const b=document.createElement("button");b.className="b bdel";b.type="button";b.textContent="🗑 Borrar";b.title="Borrar (se puede deshacer)";
  b.onclick=()=>{cerrar();borrarConPapelera(tipo,id);render()};F.insertBefore(b,F.firstChild)}
window.addEventListener("load",()=>{
  const vd=verD;verD=function(id){const r=vd.apply(this,arguments);botonBorrarDlg("diario",id);return r};
  const vs=verS;verS=function(id){const r=vs.apply(this,arguments);botonBorrarDlg("salud",id);return r}});
