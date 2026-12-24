"use strict";
// =====================================================================================================
// Memphis · 🕶 DISCRETO (dic 2026). Para que el contenido no se lea a simple vista; no es «Privada» (no cifra ni pide PIN).
// Una nota o evento del Diario, o una nota de la Biblioteca, marcada 🕶 (campo `disc:true`):
//  · en listas, Inicio, agenda, Tareas, buscador y relaciones se ve el TÍTULO con la marca 🕶; el contenido (resumen del
//    texto, sus tareas, coincidencias) no aparece;
//  · al abrirla se ve el título y, en lugar del contenido, «🕶 Nota discreta · Toca para ver». Al cerrarla, oculta otra vez.
// Las vistas no se reescriben: se reconocen los elementos por los atributos que ya identifican cada registro, y dentro de
// ellos se ocultan los fragmentos que vienen del texto de la nota (y no del título).
// Toda pasada solo cambia lo que difiere: una pasada repetida no toca la página (así no despierta a otros observadores).
// =====================================================================================================
const dscCl=(el,c,on)=>{if(el&&el.classList.contains(c)!==!!on)el.classList.toggle(c,!!on)};
const DSC={ok:new Set(),raf:0};
const dscN=t=>String(t||"").toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g,"");
function dscObj(k,id){if(!S||!id)return null;if(k==="d")return(S.diario||[]).find(x=>x.id===id)||null;if(k==="b")return(S.biblio||[]).find(x=>x.id===id)||null;return null}
function dscIds(){const D=new Set(),B=new Set();if(!S)return{D,B};for(const e of S.diario||[])if(e.disc)D.add(e.id);for(const b of S.biblio||[])if(b.disc)B.add(b.id);return{D,B}}
const TAREA_ATR=["data-tk","data-tad","data-tar","data-tres","data-ntk","data-rsk","data-rso"];
const DSC_SEL="[data-d],[data-fr],[data-b],[data-bvo],[data-nu],[data-nuo],[data-vk],[data-tk],[data-ntk],[data-rsk],[data-rso],[data-gk],[data-tad],[data-tar],[data-tres]";
// ¿este elemento muestra un registro discreto? → "d:id" / "b:id" o ""
function dscDe(el,I){const g=a=>el.getAttribute(a);let v;
  if((v=g("data-d"))&&I.D.has(v))return"d:"+v;
  if((v=g("data-fr"))&&I.D.has(v.split("|")[0]))return"d:"+v.split("|")[0];
  for(const a of["data-b","data-bvo"])if((v=g(a))&&I.B.has(v))return"b:"+v;
  for(const a of["data-nu","data-nuo"])if((v=g(a))){if(I.B.has(v))return"b:"+v;if(I.D.has(v))return"d:"+v}
  for(const a of["data-vk","data-tk","data-ntk","data-rsk","data-rso","data-gk","data-tad","data-tar","data-tres"])if((v=g(a))){const k=v.split("|")[0],i=k.indexOf(":"),p=k.slice(0,i),id=k.slice(i+1);if((p==="d"&&I.D.has(id))||(p==="b"&&I.B.has(id)))return p+":"+id}
  return""}
// dentro de la fila: qué partes vienen del texto de la nota (no del título) → se ocultan
function dscPartes(row,o,ocultar){const tx=dscN(o.texto),ti=dscN(o.titulo);if(tx.length<4)return; // sin título propio, la primera línea que la app muestra como título también es contenido
  const ver=el=>{for(const c of el.children){const t=dscN(c.textContent);
      if(t.length>=4&&tx.includes(t)&&!ti.includes(t)){ocultar.add(c);continue}   // todo este trozo viene del texto
      if(c.children.length)ver(c)}};
  ver(row)}
function dscMarcar(){DSC.raf=0;if(!S)return;if(DSCE.k&&$("#dlg")&&$("#dlg").open&&($("#deT")||$("#bT"))&&!$("#dscT"))dscBtn();const I=dscIds(),hay=I.D.size||I.B.size;
  if(!hay&&!document.querySelector(".dsc-v,.dsc-x,.dsc-dlg,.dsc-bd"))return;
  if(!document.querySelector("#dlgB .dsc-velo"))dscCl($("#dlgB"),"dsc-dlg",false);
  const enEd=!!($("#dlg")&&$("#dlg").open&&($("#deT")||$("#bT"))),filas=new Map(),ocultar=new Set();
  if(hay)document.querySelectorAll(DSC_SEL).forEach(el=>{if(el.closest("#dlgH"))return;if(enEd&&el.closest("#dlg"))return; // en el editor se ve todo
    const k=dscDe(el,I);if(!k)return;
    // una tarea lleva sus atributos en partes de la fila (casilla, enlace): se trata la fila entera
    const t=TAREA_ATR.some(a=>el.hasAttribute(a))?(el.closest(".tarea-f,.rs-it,.ntar,li")||el.parentElement||el):el;filas.set(t,k)});
  for(const t of[...filas.keys()])for(let p=t.parentElement;p;p=p.parentElement)if(filas.has(p)){filas.delete(t);break}
  filas.forEach((k,row)=>{const i=k.indexOf(":"),o=dscObj(k.slice(0,i),k.slice(i+1));if(o)dscPartes(row,o,ocultar)});
  document.querySelectorAll(".dsc-v").forEach(el=>{if(!filas.has(el))dscCl(el,"dsc-v",false)});
  document.querySelectorAll(".dsc-x").forEach(el=>{if(!ocultar.has(el))dscCl(el,"dsc-x",false)});
  filas.forEach((k,el)=>dscCl(el,"dsc-v",true));ocultar.forEach(el=>dscCl(el,"dsc-x",true));
  // la marca: ícono de gafas junto a la hora o el título (también si la nota no tiene título); solo se agrega o quita si falta o sobra
  document.querySelectorAll(".dsc-bd").forEach(bd=>{const r=bd.closest(".dsc-v");if(!r||!filas.has(r)||dscDonde(r)!==bd.parentElement)bd.remove()});
  filas.forEach((k,row)=>{const d=dscDonde(row);if(d&&!d.querySelector(":scope>.dsc-bd"))d.insertAdjacentHTML("beforeend",dscMarca())})}
const dscIco=()=>{try{const s=typeof icoSvg==="function"?icoSvg("glasses"):"";return s||"🕶"}catch(e){return"🕶"}};
function dscMarca(){return`<span class="dsc-bd" title="Toca para ver" aria-label="Contenido oculto · toca para ver">${dscIco()}</span>`}
// dónde va la marca: en la cabecera de la tarjeta (hora y título) si la hay; si no, en la fila misma
function dscDonde(row){return row.querySelector(":scope>.ih,:scope>.vlink,:scope .ih")||row}
function dscPedir(){if(!DSC.raf)DSC.raf=requestAnimationFrame(dscMarcar)}
// detalle: el título se ve; el contenido, al tocar
function dscVelo(k,id){const o=dscObj(k,id),B=$("#dlgB");if(!o||!o.disc||!B||!$("#dlg").open)return;const key=k+":"+id;if(DSC.ok.has(key))return;
  dscCl(B,"dsc-dlg",true);if(!B.querySelector(".dsc-velo")){B.insertAdjacentHTML("afterbegin",`<button type="button" class="dsc-velo" aria-label="Contenido oculto · toca para ver"><span class="dsc-vi">${dscIco()}</span><b>Toca para ver</b></button>`);
    B.querySelector(".dsc-velo").onclick=()=>{DSC.ok.add(key);B.querySelector(".dsc-velo").remove();dscCl(B,"dsc-dlg",false)}}}
// interruptor 🕶 en los editores (Diario y Biblioteca); se guarda con el registro
const DSCE={on:false,k:""};
// botón 🕶 igual a los de compartir y trabajo (.mkb, apagado/encendido), al lado de ellos
function dscBtn(){const H=$("#dlgH");if(!H||$("#dscT"))return;const bar=$("#mkBar");
  const html='<button type="button" class="mkb off" id="dscT">🕶</button>';
  if(bar)bar.insertAdjacentHTML("beforeend",html);else H.insertAdjacentHTML("beforeend",'<span class="mkbar">'+html+'</span>');
  const b=$("#dscT");b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();DSCE.on=!DSCE.on;dscPintaBtn()};dscPintaBtn()}
function dscPintaBtn(){const b=$("#dscT");if(!b)return;dscCl(b,"on",DSCE.on);dscCl(b,"off",!DSCE.on);b.setAttribute("aria-pressed",DSCE.on?"true":"false");
  const t=DSCE.on?"Discreta: sí · en las listas solo se ve el título; el contenido, al tocarla · toca para cambiar":"Discreta: no · toca para que en las listas solo se vea el título (no es privada ni cifra)";
  if(b.title!==t){b.title=t;b.setAttribute("aria-label",t)}}
function dscEditor(k,o){DSCE.k=k;DSCE.on=!!(o&&o.disc);dscBtn()}
window.addEventListener("load",()=>{
  new MutationObserver(dscPedir).observe(document.body,{childList:true,subtree:true});
  const ch=window.changed;if(typeof ch==="function")window.changed=function(){const r=ch.apply(this,arguments);dscPedir();return r};
  // abrir un detalle siempre parte oculto
  const vD=window.verD;if(typeof vD==="function")window.verD=function(id){DSC.ok.clear();const r=vD.apply(this,arguments);setTimeout(()=>dscVelo("d",id),0);return r};
  const vB=window.verB;if(typeof vB==="function")window.verB=function(id){DSC.ok.clear();const r=vB.apply(this,arguments);setTimeout(()=>dscVelo("b",id),0);return r};
  const D=$("#dlg");if(D)D.addEventListener("close",()=>{DSC.ok.clear();DSCE.k="";dscCl($("#dlgB"),"dsc-dlg",false)});
  const eD=window.editarD;if(typeof eD==="function")window.editarD=function(id){const r=eD.apply(this,arguments);setTimeout(()=>{if($("#deT"))dscEditor("d",typeof id==="string"?dscObj("d",id):null)},0);return r};
  const eB=window.editarB;if(typeof eB==="function")window.editarB=function(id){const r=eB.apply(this,arguments);setTimeout(()=>{if($("#bT"))dscEditor("b",typeof id==="string"?dscObj("b",id):null)},0);return r};
  // el editor trabaja sobre una copia que luego se vuelca al registro: la marca se pone en la copia y se ajusta en el guardado
  const conMarca=(k,col,g)=>function(x){const usa=$("#dscT")&&DSCE.k===k&&x&&typeof x==="object",on=DSCE.on,id=x&&x.id;if(usa){if(on)x.disc=true;else delete x.disc}
    const r=g.apply(this,arguments);if(usa&&id){const o=(S[col]||[]).find(y=>y.id===id);if(o&&!!o.disc!==on){if(on)o.disc=true;else delete o.disc;changed()}}return r};
  const gD=window.guardarD;if(typeof gD==="function")window.guardarD=conMarca("d","diario",gD);
  const gB=window.guardarB;if(typeof gB==="function")window.guardarB=conMarca("b","biblio",gB);
});
