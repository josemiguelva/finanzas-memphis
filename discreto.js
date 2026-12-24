"use strict";
// cambia una clase solo si hace falta: classList.add/remove siempre generan un cambio de atributo, y otros observadores
// (vista-limpia vigila el encabezado) reaccionarían en bucle
const dscCl=(el,c,on)=>{if(el&&el.classList.contains(c)!==!!on)el.classList.toggle(c,!!on)};
// =====================================================================================================
// Memphis · 🕶 DISCRETO (fase 1, dic 2026). Un velo contra miradas ajenas, distinto de «Privada»: no cifra ni pide PIN.
// Una nota o evento del Diario, o una nota de la Biblioteca, marcada 🕶 (campo `disc:true`) se ve borrosa en todas partes
// (Inicio, agenda, listas, Tareas, Revisión, buscador, relaciones). Se lee tocándola (el detalle tiene «Toca para ver»)
// o con el botón 🕶 de la barra de arriba, que revela todo. Al salir de la app o tras 5 min sin usarla, se oculta de nuevo.
// Las vistas no se reescriben: se marcan los elementos por los atributos que ya identifican cada registro.
// =====================================================================================================
const DSC={ver:false,ok:new Set(),raf:0};
function dscObj(k,id){if(!S||!id)return null;if(k==="d")return(S.diario||[]).find(x=>x.id===id)||null;if(k==="b")return(S.biblio||[]).find(x=>x.id===id)||null;return null}
function dscIds(){const D=new Set(),B=new Set();if(!S)return{D,B};for(const e of S.diario||[])if(e.disc)D.add(e.id);for(const b of S.biblio||[])if(b.disc)B.add(b.id);return{D,B}}
function dscHay(){if(!S)return false;return(S.diario||[]).some(e=>e.disc)||(S.biblio||[]).some(b=>b.disc)}
// ¿este elemento de la pantalla muestra un registro discreto? Devuelve "d:id" / "b:id" o ""
function dscDe(el,I){const g=a=>el.getAttribute(a);let v;
  if((v=g("data-d"))&&I.D.has(v))return"d:"+v;
  if((v=g("data-fr"))&&I.D.has(v.split("|")[0]))return"d:"+v.split("|")[0];
  for(const a of["data-b","data-bvo"])if((v=g(a))&&I.B.has(v))return"b:"+v;
  for(const a of["data-nu","data-nuo"])if((v=g(a))){if(I.B.has(v))return"b:"+v;if(I.D.has(v))return"d:"+v}
  for(const a of["data-vk","data-tk","data-ntk","data-rsk","data-rso","data-gk","data-tad","data-tar","data-tres"])if((v=g(a))){const k=v.split("|")[0],i=k.indexOf(":"),p=k.slice(0,i),id=k.slice(i+1);if((p==="d"&&I.D.has(id))||(p==="b"&&I.B.has(id)))return p+":"+id}
  return""}
const TAREA_ATR=["data-tk","data-tad","data-tar","data-tres","data-ntk","data-rsk","data-rso"];
const DSC_SEL="[data-d],[data-fr],[data-b],[data-bvo],[data-nu],[data-nuo],[data-vk],[data-tk],[data-ntk],[data-rsk],[data-rso],[data-gk],[data-tad],[data-tar],[data-tres]";
function dscMarcar(){DSC.raf=0;if(!S){return}const I=dscIds(),hay=I.D.size||I.B.size;
  // sin nada discreto ni restos que limpiar, no hay trabajo (el editor FX cambia el DOM muchas veces por segundo)
  if(!hay&&!document.querySelector(".dsc-v,.dsc-dlg,.dsc-dlgh,#btnDisc")&&!DSC.ver)return;
  if(!document.querySelector("#dlgB .dsc-velo")){dscCl($("#dlgH"),"dsc-dlgh",false);dscCl($("#dlgB"),"dsc-dlg",false)}
  // 1) qué elementos deben llevar velo; 2) solo se cambia lo que difiere (una pasada repetida no toca nada)
  const enEd=!!($("#dlg")&&$("#dlg").open&&($("#deT")||$("#bT"))),meta=new Set();
  if(hay)document.querySelectorAll(DSC_SEL).forEach(el=>{if(el.closest("#dlgH,.dsc-libre"))return;if(enEd&&el.closest("#dlg"))return; // en el editor se ve: abrirlo para editar ya es revelarlo
    if(!dscDe(el,I))return;
    // una tarea lleva sus atributos en partes de la fila (casilla, enlace): el velo va en la fila entera
    meta.add(TAREA_ATR.some(a=>el.hasAttribute(a))?(el.closest(".tarea-f,.rs-it,.ntar,li")||el.parentElement||el):el)});
  // el más externo de cada registro (sin velos dentro de velos)
  for(const t of[...meta])for(let p=t.parentElement;p;p=p.parentElement)if(meta.has(p)){meta.delete(t);break}
  document.querySelectorAll(".dsc-v").forEach(el=>{if(!meta.has(el))dscCl(el,"dsc-v",false)});
  meta.forEach(el=>dscCl(el,"dsc-v",true));
  dscCl(document.body,"dsc-ver",DSC.ver);dscBoton(hay)}
function dscPedir(){if(!DSC.raf)DSC.raf=requestAnimationFrame(dscMarcar)}
function dscBoton(hay){let b=$("#btnDisc");const ref=$("#btnBuscar")||$("#btnSync")||$("#btnBandeja");
  if(!hay){if(b)b.remove();return}
  if(!b&&ref){ref.insertAdjacentHTML("beforebegin",'<button class="b" id="btnDisc" aria-pressed="false">🕶</button>');b=$("#btnDisc");b.onclick=()=>dscVer(!DSC.ver)}
  if(b){const p=DSC.ver?"true":"false",t=DSC.ver?"Volver a ocultar lo discreto":"Mostrar lo discreto (se oculta solo al salir o tras 5 min)";if(b.getAttribute("aria-pressed")!==p)b.setAttribute("aria-pressed",p);if(b.title!==t)b.title=t;dscCl(b,"on",DSC.ver)}}
function dscVer(v){DSC.ver=!!v;if(!v)DSC.ok.clear();document.body.classList.toggle("dsc-ver",DSC.ver);dscMarcar();if(v&&typeof aviso==="function")aviso("🕶 Lo discreto queda visible hasta que salgas de la app o pasen 5 min sin usarla")}
function dscOcultar(){if(DSC.ver||DSC.ok.size){DSC.ver=false;DSC.ok.clear();document.body.classList.remove("dsc-ver");dscMarcar();const v=$("#dlgB .dsc-velo");if(v)v.hidden=false}}
// detalle de un registro discreto: velo con «Toca para ver» (se revela solo ese; al cerrar vuelve a ocultarse)
function dscVelo(k,id){const o=dscObj(k,id),B=$("#dlgB");if(!o||!o.disc||!B||!$("#dlg").open)return;const key=k+":"+id;if(DSC.ver||DSC.ok.has(key))return;
  B.classList.add("dsc-dlg");const H=$("#dlgH");if(H)H.classList.add("dsc-dlgh");if(!B.querySelector(".dsc-velo")){B.insertAdjacentHTML("afterbegin",'<button type="button" class="dsc-velo"><span>🕶</span><b>Contenido discreto</b><small>Toca para ver</small></button>');
    B.querySelector(".dsc-velo").onclick=()=>{DSC.ok.add(key);B.classList.remove("dsc-dlg");if(H)H.classList.remove("dsc-dlgh");B.querySelector(".dsc-velo").remove()}}}
// interruptor 🕶 en los editores (Diario y Biblioteca); se guarda con el registro
const DSCE={on:false,k:""};
function dscEditor(k,o){const H=$("#dlgH");if(!H||$("#dscT"))return;DSCE.k=k;DSCE.on=!!(o&&o.disc);
  H.insertAdjacentHTML("beforeend",'<button type="button" class="b s dsc-tg" id="dscT"></button>');const b=$("#dscT");
  const pinta=()=>{b.textContent=DSCE.on?"🕶 Discreta":"🕶";b.setAttribute("aria-pressed",DSCE.on?"true":"false");b.classList.toggle("on",DSCE.on);
    b.title=DSCE.on?"Discreta: se verá borrosa hasta que la reveles. Toca para quitar":"Marcar como discreta: se verá borrosa hasta que la reveles (no es privada ni cifra)"};
  b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();DSCE.on=!DSCE.on;pinta();try{document.querySelector("#dlgB input,#dlgB textarea")?.dispatchEvent(new Event("input",{bubbles:true}))}catch(e){}};pinta()}
window.addEventListener("load",()=>{
  new MutationObserver(dscPedir).observe(document.body,{childList:true,subtree:true});
  const ch=window.changed;if(typeof ch==="function")window.changed=function(){const r=ch.apply(this,arguments);dscPedir();return r};
  // detalle
  // abrir un detalle siempre parte oculto (lo revelado antes con «Toca para ver» no se arrastra)
  const vD=window.verD;if(typeof vD==="function")window.verD=function(id){if(!DSC.ver)DSC.ok.clear();const r=vD.apply(this,arguments);setTimeout(()=>dscVelo("d",id),0);return r};
  const vB=window.verB;if(typeof vB==="function")window.verB=function(id){if(!DSC.ver)DSC.ok.clear();const r=vB.apply(this,arguments);setTimeout(()=>dscVelo("b",id),0);return r};
  const D=$("#dlg");if(D)D.addEventListener("close",()=>{if(!DSC.ver)DSC.ok.clear();const H=$("#dlgH"),B=$("#dlgB");if(H)H.classList.remove("dsc-dlgh");if(B)B.classList.remove("dsc-dlg")});
  // editores: el interruptor y el guardado
  const eD=window.editarD;if(typeof eD==="function")window.editarD=function(id){const r=eD.apply(this,arguments);setTimeout(()=>{if($("#deT"))dscEditor("d",typeof id==="string"?dscObj("d",id):null)},0);return r};
  const eB=window.editarB;if(typeof eB==="function")window.editarB=function(id){const r=eB.apply(this,arguments);setTimeout(()=>{if($("#bT"))dscEditor("b",typeof id==="string"?dscObj("b",id):null)},0);return r};
  // el editor trabaja sobre una copia que luego se vuelca al registro: la marca se pone en la copia y, tras guardar,
  // se ajusta también en el registro guardado (Object.assign no borra un campo que la copia ya no tiene)
  const conMarca=(k,col,g)=>function(x){const usa=$("#dscT")&&DSCE.k===k&&x&&typeof x==="object",on=DSCE.on,id=x&&x.id;if(usa){if(on)x.disc=true;else delete x.disc}
    const r=g.apply(this,arguments);if(usa&&id){const o=(S[col]||[]).find(y=>y.id===id);if(o&&!!o.disc!==on){if(on)o.disc=true;else delete o.disc;changed()}}return r};
  const gD=window.guardarD;if(typeof gD==="function")window.guardarD=conMarca("d","diario",gD);
  const gB=window.guardarB;if(typeof gB==="function")window.guardarB=conMarca("b","biblio",gB);
  // se oculta solo: al salir de la app o tras 5 min sin usarla
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")dscOcultar()});
  setInterval(()=>{try{if((DSC.ver||DSC.ok.size)&&typeof ultimaAct!=="undefined"&&Date.now()-ultimaAct>5*60000)dscOcultar()}catch(e){}},30000);
});
