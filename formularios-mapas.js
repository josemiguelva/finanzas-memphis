"use strict";
// =====================================================================================================
// Memphis Design System · MAPAS de formularios (Fase 2: piloto)
// Organiza los formularios existentes DESPUÉS de toda su cadena de extensiones: mueve los mismos nodos (no clona),
// así conservan ids, eventos, valores, foco y selección. No guarda nada ni llama a changed().
// Desactivar en un dispositivo (solo pruebas): localStorage memphisFxOff=1 o ?fx=0
// =====================================================================================================
const FXD={obs:null,mov:false,t:null};
// --------------------------------------------------------------- utilidades
const fxHoja=el=>{const B=$("#dlgB");let n=el;while(n&&n.parentElement&&n.parentElement!==B&&!n.parentElement.classList.contains("fx-cuerpo")&&!n.parentElement.classList.contains("fx-zona"))n=n.parentElement;return n};
function fxMenuBoton(btn,items,titulo){btn.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const r=btn.getBoundingClientRect();if(typeof abrirMenu==="function")abrirMenu(items().filter(Boolean),r.left,r.bottom+4,titulo)}}
// hora de 24 h como texto: acepta «14:00», «2 pm», «2 de la tarde»; el valor guardado sigue siendo HH:MM
function fxHora24(inp){if(!inp||inp.dataset.fx24)return;inp.dataset.fx24="1";const v=inp.value;inp.type="text";inp.value=v;inp.setAttribute("inputmode","text");inp.setAttribute("autocomplete","off");if(!inp.placeholder)inp.placeholder="14:00";
  inp.addEventListener("change",()=>{const t=inp.value.trim();const c=inp.closest(".fx-campo")||inp.parentElement;if(!t){fxErrCampo(inp,"");return}
    const r=typeof leerFechaHora==="function"?leerFechaHora(t):{hora:/^\d{1,2}:\d\d$/.test(t)?t.padStart(5,"0"):""};if(r&&r.hora&&!r.error){inp.value=r.hora;fxErrCampo(inp,"")}else fxErrCampo(inp,"No entendí la hora. Escribe 14:00 o 2 pm.")})}
function fxHoraValida(inp){const t=(inp&&inp.value||"").trim();if(!t)return true;return /^([01]\d|2[0-3]):[0-5]\d$/.test(t)}
function fxErrCampo(inp,msg){inp.classList.toggle("fx-mal",!!msg);inp.setAttribute("aria-invalid",msg?"true":"false");let m=inp.nextElementSibling&&inp.nextElementSibling.classList&&inp.nextElementSibling.classList.contains("fx-msg")?inp.nextElementSibling:null;
  if(msg){if(!m){m=document.createElement("span");m.className="fx-msg";inp.after(m)}m.textContent=msg}else if(m)m.remove()}

// =============================================================== NOTAS Y EVENTOS (editarD)
const FXD_SEC=[["fecha","cal","Fecha y hora"],["contexto","ctx","Contexto"],["recordatorios","campana","Recordatorios"],["relacionar","rel","Relacionar"],["adjuntos","clip","Adjuntos y multimedia"],["otros","mas","Otros"]];
function fxTipoD(){const b=document.querySelector("#dlgB [data-tp].on");return b?b.dataset.tp:"nota"}
function fxDestinoD(el){const id=el.id||"",has=s=>!!(el.matches&&el.matches(s))||!!el.querySelector(s);
  if(el.classList.contains("fx-zona")||el.classList.contains("fx-secs")||el.classList.contains("fx-pie2"))return null;
  if(has("[data-tp]"))return"tipo";if(id==="deT")return"titulo";
  if(id==="deNU"||has("#deNU"))return"menu";
  if(el.classList.contains("edlbl")||has("#deF"))return"cuando";
  if(id==="deLargaBox")return"fecha";
  if(id==="dePadreBox")return"relacionar";
  if(has("#deProy")||id==="deLw"||id==="ps4D")return"contexto";
  if(el.classList.contains("evo")&&has("[data-al]"))return"alertas";
  if(id==="edRec")return"recordatorios";
  if(el.classList.contains("gdesc"))return"editor";
  if(el.classList.contains("tb")||id==="deX"||id==="deV"||id==="deSug")return"editor";
  if(id==="edRel")return"relacionar";
  if(has("#deFo")||id==="adjT"||id==="adjL"||id==="deEnl"||id==="ocrB")return"adjuntos";
  if(el.classList.contains("tss"))return"seguridad";
  return"otros"}
function fxArmarD(){const B=$("#dlgB");if(!B||!$("#deX")||B.querySelector(":scope>.fx-zona"))return;B.dataset.fx="diario";$("#dlg").classList.add("fx","fx-d");
  // zonas en orden de lectura
  B.insertAdjacentHTML("beforeend",`<div class="fx-zona" data-z="tipo"></div><div class="fx-zona" data-z="titulo"></div><div class="fx-zona" data-z="cuando"></div><div class="fx-zona" data-z="alertas"></div><div class="fx-zona" data-z="editor"></div>
    <div class="fx-secs"></div><div class="fx-zona" data-z="seguridad"></div><div class="fx-zona" data-z="menu" hidden></div>`);
  const S2=B.querySelector(".fx-secs");for(const [k,ico,nom] of FXD_SEC){const s=FX.seccion({id:k,ico,nombre:nom});if(k==="otros")s.hidden=true;S2.appendChild(s)}
  fxColocarD();fxCabeceraD();fxEditorD();fxSeguridadD();fxCuandoD();fxResumenD();
  // campos que llegan tarde (personas, lugar, evento padre, Abrir en Notas…)
  if(FXD.obs)FXD.obs.disconnect();FXD.obs=new MutationObserver(ms=>{if(FXD.mov)return;if(ms.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&n.parentElement===B&&!n.classList.contains("fx-zona")&&!n.classList.contains("fx-secs"))))fxColocarD();clearTimeout(FXD.t);FXD.t=setTimeout(fxResumenD,120)});
  FXD.obs.observe(B,{childList:true,subtree:true});
  $("#dlg").addEventListener("close",()=>{if(FXD.obs){FXD.obs.disconnect();FXD.obs=null}$("#dlg").classList.remove("fx","fx-d");const b=$("#dlgB");if(b)delete b.dataset.fx;const h=$("#fxHd");if(h)h.remove()},{once:true});
  B.addEventListener("input",()=>{clearTimeout(FXD.t);FXD.t=setTimeout(fxResumenD,200)});B.addEventListener("change",()=>{clearTimeout(FXD.t);FXD.t=setTimeout(fxResumenD,50)});
  B.addEventListener("click",ev=>{if(ev.target.closest("[data-tp]"))setTimeout(()=>{fxColocarD();fxResumenD()},0)});
  const w=$("#deW");if(w)w.addEventListener("change",()=>setTimeout(()=>{fxColocarD();fxResumenD()},0));
  // validación previa al guardado: la hora en texto debe ser válida (la validación original sigue igual)
  const G=[...$("#dlgF").querySelectorAll("button")].find(b=>/Guardar/.test(b.textContent));
  if(G)G.addEventListener("click",ev=>{for(const id of ["deH","deHF"]){const i=$("#"+id);if(i&&!fxHoraValida(i)){ev.stopImmediatePropagation();ev.preventDefault();fxErrCampo(i,"No entendí la hora. Escribe 14:00 o 2 pm.");FX.abrirErrores(B,[[i,"No entendí la hora. Escribe 14:00 o 2 pm."]]);return}}},true)}
function fxColocarD(){const B=$("#dlgB");if(!B)return;FXD.mov=true;try{const tipo=fxTipoD();
    const z=k=>B.querySelector(`.fx-zona[data-z="${k}"]`),sec=k=>B.querySelector(`.fx-sec[data-fx="${k}"] .fx-cuerpo`);
    for(const el of [...B.children]){const d=fxDestinoD(el);if(!d)continue;
      let dest=d==="cuando"?(tipo==="evento"?z("cuando"):sec("fecha")):["tipo","titulo","alertas","editor","seguridad","menu"].includes(d)?z(d):sec(d);if(dest)FX.mover([el],dest)}
    // la fila de fecha cambia de lugar según el tipo, sin perder valores
    const cz=z("cuando"),cs=sec("fecha");if(tipo==="evento"){for(const el of [...cs.children])if(fxDestinoD(el)==="cuando")FX.mover([el],cz)}else{for(const el of [...cz.children])FX.mover([el],cs)}
    const o=B.querySelector('.fx-sec[data-fx="otros"]');if(o)o.hidden=!o.querySelector(".fx-cuerpo").children.length;
    const f=B.querySelector('.fx-sec[data-fx="fecha"]');if(f){f.hidden=tipo==="evento"&&!cs.children.length;f.querySelector(".fx-sn").textContent=tipo==="evento"?"Evento de varios días":"Fecha y hora"}
    B.dataset.tipo=tipo}finally{setTimeout(()=>{FXD.mov=false},0)}}
// --------------------------------------------------------------- encabezado: estados claros y menú ⋯
function fxCabeceraD(){const H=$("#dlgH");if(!H||$("#fxHd"))return;const pri=$("#dePriv"),pin=$("#deP");
  const w=document.createElement("span");w.id="fxHd";w.className="fx-hdb";
  const tg=(chk,ico,on,off)=>{if(!chk)return null;const b=document.createElement("button");b.type="button";b.className="fx-ib";b.innerHTML=FX.ico(ico);b.dataset.fxPropio="1";
    const pinta=()=>{b.setAttribute("aria-pressed",chk.checked?"true":"false");b.title=chk.checked?on:off;b.setAttribute("aria-label",chk.checked?on:off)};pinta();
    b.onclick=()=>{chk.checked=!chk.checked;chk.dispatchEvent(new Event("change",{bubbles:true}));pinta()};chk.addEventListener("change",pinta);return b};
  const bp=tg(pri,"candado","Privada: pide tu PIN (toca para quitar)","Hacerla privada (pide PIN)"),bf=tg(pin,"pin","Fijada (toca para quitar)","Fijar");
  const mas=document.createElement("button");mas.type="button";mas.className="fx-ib";mas.innerHTML=FX.ico("mas");mas.title="Más opciones";mas.setAttribute("aria-label","Más opciones");
  fxMenuBoton(mas,()=>{const nu=$("#deNU"),F=$("#dlgF"),bor=F&&[...F.querySelectorAll("button")].find(b=>/^Borrar/.test(b.textContent.trim())),e=ED&&ED.id&&(S.diario||[]).find(x=>x.id===ED.id);
    return[nu?["🗒️","Abrir en Notas",()=>nu.click()]:null,e&&(e.versiones||[]).length&&typeof historialD==="function"?["🕘",`Historial (${e.versiones.length} versiones)`,()=>historialD(e)]:null,bor?"—":null,bor?["🗑","Borrar entrada…",()=>bor.click()]:null]},"Entrada");
  for(const b of [bp,bf,mas])if(b)w.appendChild(b);const amp=$("#dlgAmp");if(amp)H.insertBefore(w,amp);else H.appendChild(w);
  // las casillas originales siguen en el formulario (las leen guardarD y privadas.js), pero ya no se muestran como texto
  for(const c of [pri,pin])if(c){const l=c.closest("label");if(l)l.classList.add("fx-oculto")}
  const F=$("#dlgF"),bor=F&&[...F.querySelectorAll("button")].find(b=>/^Borrar/.test(b.textContent.trim()));if(bor)bor.classList.add("fx-oculto")}
// --------------------------------------------------------------- barra compacta y ayuda bajo demanda
function fxEditorD(){const tb=document.querySelector("#dlgB .tb"),X=$("#deX");if(!tb||!X||tb.dataset.fx)return;tb.dataset.fx="1";
  const vis=new Set(["**","*","- ","- [ ] ","@","#"]);for(const b of tb.querySelectorAll("[data-mk]"))if(!vis.has(b.dataset.mk))b.classList.add("fx-oculto");
  for(const s of ["#dePega","#dePrev","#edRecB","#edAy",".bPl",".bSel"])tb.querySelectorAll(s).forEach(b=>b.classList.add("fx-oculto"));
  tb.querySelectorAll('select[title="Insertar una plantilla"]').forEach(b=>b.classList.add("fx-oculto"));
  // las extensiones que añaden botones a la barra después (📂, 📋) también quedan en el menú
  new MutationObserver(()=>tb.querySelectorAll(".bPl,.bSel").forEach(b=>b.classList.add("fx-oculto"))).observe(tb,{childList:true});
  const sp=tb.querySelector(".sp");const adj=document.createElement("button");adj.type="button";adj.className="b s fx-tbb";adj.innerHTML=FX.ico("clip");adj.title="Adjuntar";adj.setAttribute("aria-label","Adjuntar");
  const mas=document.createElement("button");mas.type="button";mas.className="b s fx-tbb";mas.innerHTML=FX.ico("mas");mas.title="Más herramientas";mas.setAttribute("aria-label","Más herramientas");
  const clic=s=>()=>{const b=tb.querySelector(s)||$(s);if(b){fxAbrirSec(b);b.click()}};
  fxMenuBoton(adj,()=>[["📷","Foto",clic("#deFo")],["🖼","Imágenes",clic("#deIm")],["📎","PDF o archivo",clic("#deFi")],["🎙","Grabar audio",clic("#deAu")],["🔗","Enlace",clic("#deLk")],tb.querySelector(".bSel")?["📂","Desde Dropbox o Google Drive",clic(".bSel")]:null],"Adjuntar");
  fxMenuBoton(mas,()=>{const mk=m=>()=>{const b=tb.querySelector(`[data-mk="${CSS.escape(m)}"]`);if(b)b.click()},pe=$("#dePega"),pv=$("#dePrev");
    return[["H","Título",mk("# ")],["❝","Cita",mk("> ")],["▮","Resaltar",mk("==")],"—",tb.querySelector(".bPl")?["📋","Plantillas",clic(".bPl")]:null,pv?["👁",pv.textContent.trim(),()=>pv.click()]:null,pe?["📋",pe.textContent.trim()+" (toca para cambiar)",()=>pe.click()]:null,"—",$("#edRecB")?["⏰","Recordatorio",clic("#edRecB")]:null,$("#edAy")?["⌨","Atajos de escritura",()=>$("#edAy").click()]:null]},"Herramientas");
  const dict=document.querySelector("#dlgB .btnDictar");if(dict){dict.classList.add("fx-tbb");}
  if(sp){sp.after(adj);if(dict)sp.after(dict);adj.after(mas)}else{tb.append(adj,mas)}
  // texto guía largo → ayuda ⓘ
  const largo=X.placeholder||"";X.placeholder=fxTipoD()==="evento"?"Descripción del evento…":"Escribe tu nota…";
  const ay=document.createElement("button");ay.type="button";ay.className="fx-info";ay.setAttribute("aria-expanded","false");ay.setAttribute("aria-controls","fxAyD");ay.innerHTML=FX.ico("info")+" Atajos: @ persona · # tema · / comandos";
  const pop=document.createElement("div");pop.className="fx-pop";pop.id="fxAyD";pop.hidden=true;pop.textContent=largo;const ref=$("#deSug")||X;ref.after(ay,pop)}
function fxAbrirSec(el){const s=el&&el.closest&&el.closest("details.fx-sec");if(s)s.open=true}
// --------------------------------------------------------------- indicador de seguridad e historial
function fxSeguridadD(){const t=document.querySelector("#dlgB .tss");if(!t||t.dataset.fx)return;t.dataset.fx="1";const z=t.parentElement;
  const e=ED&&ED.id&&(S.diario||[]).find(x=>x.id===ED.id),n=e?(e.versiones||[]).length:0;
  const b=document.createElement("button");b.type="button";b.className="fx-info";b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls","fxSegD");b.innerHTML=FX.ico("escudo")+` Cifrada${n?` · ${n} versi${n===1?"ón":"ones"}`:""}`;
  const pop=document.createElement("div");pop.className="fx-pop";pop.id="fxSegD";pop.hidden=true;z.insertBefore(b,t);z.insertBefore(pop,t);pop.appendChild(t);
  if(n&&typeof historialD==="function"){const h=document.createElement("button");h.type="button";h.className="fx-btn";h.style.marginTop="8px";h.textContent="🕘 Ver historial";h.onclick=()=>historialD(e);pop.appendChild(h)}
  // abrir el aviso si el usuario pide cambiar la fecha de escritura
  const c=$("#edCrE");if(c)c.addEventListener("click",()=>{pop.hidden=false;b.setAttribute("aria-expanded","true")})}
// --------------------------------------------------------------- fecha y hora: 24 h y «varios días»
function fxCuandoD(){fxHora24($("#deH"));fxHora24($("#deHF"));const ff=$("#deFF");if(!ff||ff.dataset.fx)return;ff.dataset.fx="1";
  const lab=[...ff.parentElement.querySelectorAll("span.evo")].find(s=>/hasta el día/.test(s.textContent));
  const chip=document.createElement("button");chip.type="button";chip.className="fx-chip evo";chip.textContent="Varios días";chip.setAttribute("aria-pressed",ff.value?"true":"false");
  const pinta=()=>{const on=chip.getAttribute("aria-pressed")==="true";ff.classList.toggle("fx-oculto",!on);if(lab)lab.classList.toggle("fx-oculto",!on);chip.classList.toggle("on",on)};
  chip.onclick=()=>{const on=chip.getAttribute("aria-pressed")!=="true";chip.setAttribute("aria-pressed",String(on));pinta();if(on)ff.focus()};
  ff.addEventListener("change",()=>{if(ff.value){chip.setAttribute("aria-pressed","true");pinta()}});(lab||ff).before(chip);pinta()}
// --------------------------------------------------------------- resúmenes de las secciones cerradas
function fxResumenD(){const B=$("#dlgB");if(!B||B.dataset.fx!=="diario")return;const sec=k=>B.querySelector(`.fx-sec[data-fx="${k}"]`),val=id=>{const e=$("#"+id);return e?String(e.value||"").trim():""};
  const priv=$("#dePriv")&&$("#dePriv").checked;
  // fecha
  const f=val("deF"),h=val("deH"),tss=B.querySelector(".tss");let tf="";if(f){try{tf=fechaCorta(f)}catch(e){tf=f}}
  const tt=tss?tss.textContent:"",ma=tt.match(/escrita ahora \(([^)]+)\)/i),mb=tt.match(/Escrita ([^·]+)/),esc2=ma?"escrita ahora ("+ma[1]+")":mb?"escrita "+mb[1].trim():"";FX.resumen(sec("fecha"),fxTipoD()==="evento"?"Visibilidad y color":[tf+(h?" "+h:""),esc2].filter(Boolean).join(" · "));
  // contexto
  const pr=$("#deProy"),prn=pr&&pr.value?pr.options[pr.selectedIndex].text:"",lu=val("deL");let per=[];try{const P=PS4&&PS4.ps4D;if(P)per=[...P.sel].map(id=>((S.fichas||[]).find(x=>x.id===id)||{}).nombre).filter(Boolean)}catch(e){}
  const cx=[prn&&"🎯 "+prn,lu&&"📍 "+lu,per.length&&"👤 "+per.slice(0,3).join(", ")+(per.length>3?"…":"")].filter(Boolean);FX.resumen(sec("contexto"),priv?"Privada":cx.join(" · ")||"Proyecto · Lugar · Personas",!priv&&cx.length?`<span class="fx-cnt">${(prn?1:0)+(lu?1:0)+per.length}</span>`:"");
  // recordatorios
  const nr=(typeof ED!=="undefined"&&ED.recs?ED.recs.length:0);FX.resumen(sec("recordatorios"),nr?`${nr} recordatorio${nr===1?"":"s"} por Telegram`:"Sin recordatorios",nr?`<span class="fx-cnt">${nr}</span>`:"");
  // relaciones
  let nl=0;try{nl=(ED.lig?[...ED.lig].filter(k=>!k.startsWith("f:")).length:0)+(ED.id&&typeof ligados==="function"?ligados("d:"+ED.id).filter(k=>!String(k).startsWith("f:")).length:0)}catch(e){}
  const pa=$("#dePadre"),pan=pa&&pa.value?pa.options[pa.selectedIndex].text:"";FX.resumen(sec("relacionar"),priv?"Privada":[nl?`${nl} relaci${nl===1?"ón":"ones"}`:"Sin relaciones",pan&&"parte de "+pan].filter(Boolean).join(" · "),!priv&&nl?`<span class="fx-cnt">${nl}</span>`:"");
  // adjuntos
  const A=(typeof ADJ!=="undefined"?ADJ:[]).filter(a=>a.tipo!=="enlace"),ni=A.filter(a=>/^image\//.test(a.mime||"")).length,na=A.filter(a=>/^audio\//.test(a.mime||"")).length,nf=A.length-ni-na,ne=(typeof ENL!=="undefined"?ENL.length:0);
  const ad=[ni&&`📷 ${ni}`,na&&`🎙 ${na}`,nf&&`📄 ${nf}`,ne&&`🔗 ${ne}`].filter(Boolean),gr=typeof GRAB!=="undefined"&&GRAB;
  FX.resumen(sec("adjuntos"),gr?"● Grabando…":priv?"Privada":ad.join(" · ")||"Foto · Archivo · Audio · Enlace",gr?'<span class="fx-dot err"></span>':!priv&&(A.length+ne)?`<span class="fx-cnt">${A.length+ne}</span>`:"");
  fxGrabandoD(gr)}
// grabación activa visible aunque la sección esté cerrada
function fxGrabandoD(on){const H=$("#fxHd");if(!H)return;let c=$("#fxRec");if(on&&!c){c=document.createElement("button");c.id="fxRec";c.type="button";c.className="fx-chip fx-recchip";c.innerHTML="● Grabando · detener";c.onclick=()=>{const a=$("#deAu");if(a)a.click()};H.prepend(c)}else if(!on&&c)c.remove()}
setInterval(()=>{if(document.querySelector('#dlgB[data-fx="diario"]'))fxGrabandoD(typeof GRAB!=="undefined"&&!!GRAB)},1000);

// --------------------------------------------------------------- enganche: después de TODA la cadena de editarD
function fxLimpiar(){if(FXD.obs){FXD.obs.disconnect();FXD.obs=null}const d=$("#dlg");if(d)d.classList.remove("fx","fx-d","fx-f");const b=$("#dlgB");if(b){delete b.dataset.fx;delete b.dataset.tipo}}
window.addEventListener("load",()=>{const dl=window.dlg;if(typeof dl==="function")window.dlg=function(){fxLimpiar();return dl.apply(this,arguments)};
  const ed=window.editarD;if(typeof ed!=="function")return;
  window.editarD=function(){const r=ed.apply(this,arguments);try{if(FX.activa())setTimeout(()=>{try{fxArmarD()}catch(e){console.warn("fx diario",e)}},30)}catch(e){}return r}});
