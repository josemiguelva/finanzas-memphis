"use strict";
// =====================================================================================================
// Memphis · ✍️ EDITOR UNIVERSAL DE NOTAS (fase 1, dic 2026). Capa común sobre los tres editores que ya existen:
// la ventana del Diario (editarD), la de la Biblioteca (editarB, ya con biblio4) y la pantalla de Notas (abrirNU).
// Cada editor declara un ADAPTADOR (colección, título, texto, límites, contexto, clave de relación); la capa aplica lo
// común sin clonar ni reemplazar controles, sin cambiar ids ni datos:
//  · Encabezado con el origen: «📓 Editar nota» + «Diario · Nota» (o «Biblioteca · tipo», como en biblio4).
//  · Contador de caracteres que aparece solo cerca del límite de su colección, y GUARDADO PROTEGIDO: si el título o el
//    texto pasan el límite, no se guarda (antes se guardaba y al recargar se recortaba sin avisar).
//  · «🔗 Relacionado con (n) ＋ Vincular» dentro del editor de una nota que ya existe (el mismo panel de relaciones.js).
//  · En Notas, el origen junto al estado de guardado («Diario · Nota» / «Biblioteca · Nota»).
// Lo que guarda cada editor sigue siendo su propia función (guardarD, guardarB, guardarNU).
// =====================================================================================================
const ED_ADAPT={
  d:{nom:"Diario",ico:"📓",t:"#deT",x:"#deX",lim:{t:300,x:200000},marca:"#deT",
     tipo:()=>{const b=document.querySelector('#dlgB [data-tp].on');return b?b.dataset.tp:"nota"},
     ctx(){return"Diario · "+(this.tipo()==="evento"?"Evento":"Nota")},
     enc(id){const ev=this.tipo()==="evento";return(ev?"📅 ":"📓 ")+(id?(ev?"Editar evento":"Editar nota"):(ev?"Nuevo evento":"Nueva nota"))},rel:id=>"d:"+id},
  b:{nom:"Biblioteca",ico:"📚",t:"#bT",x:"#bX",lim:{t:400,x:300000},marca:"#bT",rel:id=>"b:"+id},
  nu:{nom:"Notas",t:"#nuT",x:"#nuX"}
};
const EDN={k:"",id:null};
const edNum=n=>n.toLocaleString("es-CO");
// contador: solo se ve desde el 80 % del límite; en rojo si se pasa
function edContador(A,cont){const t=$(A.t),x=$(A.x);if(!t||!x||!A.lim)return;let c=cont.querySelector(".edn-cnt");if(!c){c=document.createElement("div");c.className="edn-cnt small";c.setAttribute("aria-live","polite");x.after(c)}
  const pinta=()=>{const lt=t.value.length,lx=x.value.length,ot=lt>A.lim.t,ox=lx>A.lim.x,cerca=lt>A.lim.t*.8||lx>A.lim.x*.8;
    c.hidden=!cerca;c.classList.toggle("mal",ot||ox);
    c.textContent=ot?`⚠️ El título pasa el límite (${edNum(lt)} de ${edNum(A.lim.t)}). Acórtalo para poder guardar.`
      :ox?`⚠️ El texto pasa el límite (${edNum(lx)} de ${edNum(A.lim.x)}). Acórtalo o pásalo a otra nota para poder guardar.`
      :`Texto: ${edNum(lx)} de ${edNum(A.lim.x)} caracteres · título: ${edNum(lt)} de ${edNum(A.lim.t)}`};
  if(!x.dataset.edn){x.dataset.edn="1";x.addEventListener("input",pinta);t.addEventListener("input",pinta)}pinta()}
// ¿cabe? (si no, avisa y devuelve false; nunca recorta)
function edCabe(A){const t=$(A.t),x=$(A.x);if(!t||!x||!A.lim)return true;const lt=t.value.trim().length,lx=x.value.length;
  if(lt<=A.lim.t&&lx<=A.lim.x)return true;
  aviso(`⚠️ No se guardó: en ${A.nom==="Diario"?"el Diario":"la Biblioteca"} una nota admite hasta ${edNum(A.lim.t)} caracteres de título y ${edNum(A.lim.x)} de texto (tiene ${edNum(lt)} y ${edNum(lx)}). Acórtala; no se recortó nada.`);
  try{(lt>A.lim.t?t:x).focus()}catch(e){}return false}
function edEncabezado(A,id){const H=$("#dlgH");if(!H)return;let tt=H.querySelector(".edn-tt");
  if(!tt){[...H.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());H.insertAdjacentHTML("afterbegin",'<span class="ho6-tt edn-tt"><span class="edn-h"></span><span class="ho6-ctx edn-ctx"></span></span>');tt=H.querySelector(".edn-tt")}
  tt.querySelector(".edn-h").textContent=A.enc(id);tt.querySelector(".edn-ctx").textContent=A.ctx()}
function edRelaciones(A,id){if(A.nom==="Diario"){edRelDiario();const b=$("#edRel");if(b&&!b._edn){b._edn=new MutationObserver(()=>{try{if($("#ednm"))edRelDiario()}catch(e){}});b._edn.observe(b,{childList:true})}return}if(!id||typeof ponerRelaciones!=="function"||$("#relBox"))return;const it=typeof itemDe==="function"&&itemDe(A.rel(id));if(!it||it.priv)return;
  const B=$("#dlgB");if(!B)return;ponerRelaciones(A.rel(id));const box=$("#relBox");if(!box)return;box.classList.add("edn-rel");
  // va después del texto y antes de las secciones plegables y de «privada»
  const x=B.querySelector(".edn-cnt")||$(A.x);let z=x;while(z&&z.parentNode!==B)z=z.parentNode;if(z)z.after(box);else B.appendChild(box)}
function edArmar(k,id){const A=ED_ADAPT[k];if(!A||!$("#dlg").open||!$(A.marca))return;EDN.k=k;EDN.id=id||null;
  const B=$("#dlgB"),H=$("#dlgH");if(!B||!H)return;if(!$("#ednm"))H.insertAdjacentHTML("beforeend",'<i id="ednm" hidden></i>'); // marca en el encabezado: FX no lo mueve a «Otros»
  if(A.enc){edEncabezado(A,id);if(!B.dataset.ednTp){B.dataset.ednTp="1";B.addEventListener("click",ev=>{if(ev.target.closest("[data-tp]"))setTimeout(()=>{if($("#ednm"))edEncabezado(A,EDN.id)},0)})}}
  edContador(A,B);edRelaciones(A,id)}
// Diario: su sección «Relacionar» (escritura.js) ya liga al guardar, también en notas nuevas. Se conserva y toma el diseño
// común: «🔗 Relacionado con (n)» y «＋ Vincular», que abre el mismo selector (solo si la nota ya existe).
function edRelDiario(){const box=$("#edRel");if(!box||typeof ED==="undefined")return;const sm=box.querySelector("summary");if(!sm)return;
  const yo=ED.id?"d:"+ED.id:"",n=(yo&&typeof ligados==="function"?ligados(yo).length:0)+(ED.lig?ED.lig.size:0);
  const b=sm.firstChild;if(b&&b.nodeType===3)b.textContent="🔗 Relacionado con ("+n+") ";
  const d=box.querySelector("details");if(!d)return;
  // dentro de la sección plegable «Relacionado con» no hace falta un segundo encabezado: queda abierta
  d.classList.add("edn-enfx");if(!d.dataset.edn){d.dataset.edn="1";d.open=true} // el CSS oculta el encabezado solo dentro de la sección FX
  // lo que ya está vinculado, con «Ver ›» y quitar (antes solo se veía si caía en las sugerencias del día)
  let ya=box.querySelector(".edn-ya");if(!ya){d.querySelector("summary").insertAdjacentHTML("afterend",'<div class="edn-ya"></div>');ya=box.querySelector(".edn-ya")}
  const L=yo&&typeof ligados==="function"?ligados(yo):[];
  ya.innerHTML=(L.length?L.map(x=>`<div class="vrow"><span class="vico">${x.ico}</span><span style="flex:1;min-width:0"><span class="vmod">${esc(typeof relModNom==="function"?relModNom(x.k):"")}</span><b>${esc(x.titulo)}</b></span><button type="button" class="b s" data-ednv="${esc(x.key)}">Ver ›</button><button type="button" class="b s" data-ednq="${esc(x.key)}" title="Quitar vínculo (no borra ninguno de los dos)" aria-label="Quitar vínculo">✕</button></div>`).join(""):"")
    +(yo&&typeof abrirSelVin==="function"?'<div class="edn-vinw"><button type="button" class="b s p edn-vin" title="Buscar y elegir varios registros existentes (no copia ni mueve)">＋ Vincular</button></div>':"");
  ya.querySelectorAll("[data-ednv]").forEach(b=>b.onclick=()=>{if(typeof abrirItem==="function")abrirItem(b.dataset.ednv)});
  ya.querySelectorAll("[data-ednq]").forEach(b=>b.onclick=()=>{const k=b.dataset.ednq;desligar(yo,k);changed();pintaRelEd();if(typeof deshacer==="function")deshacer("Vínculo quitado",()=>{ligar(yo,k);changed();pintaRelEd()})});
  const v=ya.querySelector(".edn-vin");if(v)v.onclick=()=>abrirSelVin(yo)}
// Notas (pantalla completa): origen junto al estado
function edNotas(){const st=$("#nuSt");if(!st||!NU||!NU.ses)return;const x=typeof nuObj==="function"&&nuObj(NU.ses.id);if(!x)return;
  let c=$("#nuCtx");if(!c){st.insertAdjacentHTML("beforebegin",'<span id="nuCtx" class="edn-orig"></span>');c=$("#nuCtx")}
  c.textContent=x.__dia?"📓 Diario · Nota":"📚 Biblioteca · "+(typeof bTipoNom==="function"?bTipoNom(x.tipo||"nota"):"Nota");
  c.title=x.__dia?"Nota original del Diario: se edita aquí mismo, sin copias":"Nota original de la Biblioteca: se edita aquí mismo, sin copias"}

window.addEventListener("load",()=>{
  const pR=window.pintaRelEd;if(typeof pR==="function")window.pintaRelEd=function(){const r=pR.apply(this,arguments);try{if($("#ednm"))edRelDiario()}catch(x){}return r};
  const eD=window.editarD;if(typeof eD==="function")window.editarD=function(id){const r=eD.apply(this,arguments);const k=typeof id==="string"?id:null;setTimeout(()=>{try{edArmar("d",k)}catch(x){console.warn("editor-notas",x)}},0);return r};
  const eB=window.editarB;if(typeof eB==="function")window.editarB=function(id){const r=eB.apply(this,arguments);const k=typeof id==="string"?id:null;setTimeout(()=>{try{edArmar("b",k)}catch(x){console.warn("editor-notas",x)}},0);return r};
  // guardado protegido: no se guarda lo que la carga siguiente recortaría
  const gD=window.guardarD;if(typeof gD==="function")window.guardarD=function(){if($("#ednm")&&EDN.k==="d"&&!edCabe(ED_ADAPT.d))return;return gD.apply(this,arguments)};
  const gB=window.guardarB;if(typeof gB==="function")window.guardarB=function(){if($("#ednm")&&EDN.k==="b"&&!edCabe(ED_ADAPT.b))return;return gB.apply(this,arguments)};
  const aN=window.abrirNU;if(typeof aN==="function")window.abrirNU=function(){const r=aN.apply(this,arguments);try{edNotas()}catch(x){}return r};
});
