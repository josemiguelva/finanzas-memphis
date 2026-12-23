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
    return[...fxOpcionesVista(),nu?["🗒️","Abrir en Notas",()=>nu.click()]:null,e&&(e.versiones||[]).length&&typeof historialD==="function"?["🕘",`Historial (${e.versiones.length} versiones)`,()=>historialD(e)]:null,bor?"—":null,bor?["🗑","Borrar entrada…",()=>bor.click()]:null]},"Entrada");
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
  X.title=largo; // la guía completa de atajos sigue en ⋯ › «Atajos de escritura» y al pasar el puntero
}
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
  const nr=(typeof ED!=="undefined"&&ED.recs?ED.recs.length:0);FX.resumen(sec("recordatorios"),nr?`${nr} recordatorio${nr===1?"":"s"}`:"Sin recordatorios",nr?`<span class="fx-cnt">${nr}</span>`:"");
  // relaciones
  let nl=0;try{nl=(ED.lig?[...ED.lig].filter(k=>!k.startsWith("f:")).length:0)+(ED.id&&typeof ligados==="function"?ligados("d:"+ED.id).filter(k=>!String(k).startsWith("f:")).length:0)}catch(e){}
  const pa=$("#dePadre"),pan=pa&&pa.value?pa.options[pa.selectedIndex].text:"";FX.resumen(sec("relacionar"),priv?"Privada":[nl?`${nl} relaci${nl===1?"ón":"ones"}`:"Sin relaciones",pan&&"parte de "+pan].filter(Boolean).join(" · "),!priv&&nl?`<span class="fx-cnt">${nl}</span>`:"");
  // adjuntos
  const A=(typeof ADJ!=="undefined"?ADJ:[]).filter(a=>a.tipo!=="enlace"),ni=A.filter(a=>/^image\//.test(a.mime||"")).length,na=A.filter(a=>/^audio\//.test(a.mime||"")).length,nf=A.length-ni-na,ne=(typeof ENL!=="undefined"?ENL.length:0);
  const ad=[ni&&`📷 ${ni}`,na&&`🎙 ${na}`,nf&&`📄 ${nf}`,ne&&`🔗 ${ne}`].filter(Boolean),gr=typeof GRAB!=="undefined"&&GRAB;
  const tot=A.length+ne,sa=sec("adjuntos");if(sa){if(B.dataset.fxAdj!=null&&tot>+B.dataset.fxAdj)sa.open=true;if(gr)sa.open=true;B.dataset.fxAdj=tot}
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

// =============================================================== FINANZAS (editar · pestañas de fin5.js)
// Mapa EXPLÍCITO de pestañas: cada campo conocido declara la suya. Lo no declarado sigue la regla anterior de fin5.js
// (respaldo) y la prueba t_fxfin.py avisa si aparece un id que no está aquí.
const FXF_MAPA={esen:["eF","eH","eHo","eV","eC","lCu","eP","eT","eE","lEs","eK","lCa","eTC","eQn","eQm","eQi","eQa","eQo","eDv","eMon","eMonO","eMonV","eMonX","eTasa","eTasaI","eMonR","lgMovB","lgMovP","lgMov","eN","ps4M","eRecW","eRec","eRecSi","relBox","vMas","vPick","vQ","vRes"],
  ban:["eCo","eD","eRt","eR"],sop:["adjL","adjT","adjF","adjC","adjU","adjAdd","ocrB","eVenc","eVAdd","v6Add"]};
const FXF_TAB={};for(const [t,L] of Object.entries(FXF_MAPA))for(const i of L)FXF_TAB[i]=t;
const FXF={obs:null,t:null};
function fxCampoF(id){const e=$("#"+id);if(!e)return null;const g=e.closest("#dlgB .grid2>div");return g||e}
function fxArmarF(){const B=$("#dlgB");if(!B||!$("#eT")||!$("#ed5T")||B.querySelector(".fx-valor"))return;B.dataset.fx="fin";$("#dlg").classList.add("fx","fx-f");
  const P=k=>B.querySelector(`[data-e5p="${k}"]`),esen=P("esen"),ban=P("ban"),sop=P("sop");if(!esen||!ban||!sop)return;
  // ---- Movimiento: valor protagonista con la moneda al lado
  const v=$("#eV"),mon=$("#eMon"),dv=$("#eDv");const val=document.createElement("div");val.className="fx-valor";esen.prepend(val);
  const vl=v&&v.closest(".grid2>div");if(v){v.setAttribute("aria-label","Valor en pesos (positivo)");FX.mover([v],val)}if(vl)vl.classList.add("fx-oculto");
  if(mon){mon.setAttribute("aria-label","Moneda del cobro");FX.mover([mon],val)}
  if(dv){dv.classList.add("fx-dv");val.after(dv);const lab=dv.querySelector("label");if(lab&&/Moneda del cobro/.test(lab.textContent))lab.classList.add("fx-oculto")}
  // ---- esenciales en el orden de la propuesta
  const g=document.createElement("div");g.className="fx-campos dos fx-esen";(dv||val).after(g);
  for(const id of ["eT","eC","eE","eK","eF","eH"]){const c=fxCampoF(id);if(c)g.appendChild(c)}
  // ---- secciones
  // ---- 💬 nota en la primera pestaña (dic 2026): admite @persona, @lugar y #tema; al elegirlos se ligan al movimiento
  const nI=$("#eN");let wNota=null;if(nI){const l=nI.previousElementSibling&&nI.previousElementSibling.tagName==="LABEL"?nI.previousElementSibling:null;wNota=document.createElement("div");wNota.className="fx-campo fx-nota";
    if(l){l.textContent="💬 Nota";l.setAttribute("for","eN");wNota.appendChild(l)}wNota.appendChild(nI);nI.placeholder="Ej.: regalo para @Ana, comprado en @[CC Olimpiada] · factura 123";nI.setAttribute("autocomplete","off");g.after(wNota);
    if($("#adjC")){const r=document.createElement("div");r.className="fx-nacc";r.innerHTML=`<button type="button" class="b s" id="fxNFoto" title="Foto del producto o de la factura (queda en Soportes)">📷 Foto</button><button type="button" class="b s" id="fxNLink" title="Enlace del producto, manual o garantía (en Soportes)">🔗 Enlace</button>`;wNota.appendChild(r);
      $("#fxNFoto").onclick=()=>$("#adjC").click();$("#fxNLink").onclick=()=>{const t=$('#ed5T [data-e5="sop"]');if(t)t.click();setTimeout(()=>{const u=$("#adjU");if(u){u.scrollIntoView({block:"center"});u.focus()}},60)}}}
  const secs=document.createElement("div");secs.className="fx-secs";(wNota||g).after(secs);
  const mk=(id,ico,nom)=>{const s=FX.seccion({id,ico,nombre:nom});secs.appendChild(s);return s.querySelector(".fx-cuerpo")};
  const cTC=mk("financiacion","tarjeta","Financiación"),cPer=mk("personas","personas","Personas y titularidad"),cUb=mk("ubicacion","ctx","Ubicación"),cRec=mk("recurrente","repetir","Pago recurrente"),cRel=mk("relacionado","rel","Relacionado");
  fxColocarF();
  const grid=esen.querySelector(":scope>.grid2");if(grid&&!grid.querySelector("input,select"))grid.classList.add("fx-oculto");
  // ---- Banco
  const par=id=>{const i=$("#"+id);if(!i)return null;const l=i.previousElementSibling&&i.previousElementSibling.tagName==="LABEL"?i.previousElementSibling:null;const w=document.createElement("div");w.className="fx-campo";i.before(w);if(l)w.appendChild(l);w.appendChild(i);return w};
  const wCo=par("eCo"),wD=par("eD"),wRt=par("eRt"),wR=par("eR");const bs=document.createElement("div");bs.className="fx-secs";(wD||wCo||ban.lastElementChild).after(bs);
  const sTr=wRt?FX.seccion({id:"tributaria",ico:"banco",nombre:"Información tributaria"}):null,sRv=FX.seccion({id:"revision",ico:"revisar",nombre:"Revisión"});if(sTr)bs.append(sTr);bs.append(sRv);
  if(wRt)FX.mover([wRt],sTr.querySelector(".fx-cuerpo"));if(wR)FX.mover([wR],sRv.querySelector(".fx-cuerpo"));
  const org=ban.querySelector(".small.muted");if(org){org.classList.add("fx-origen");ban.appendChild(org)}
  // ---- Soportes: dos grupos
  const ss=document.createElement("div");ss.className="fx-secs fx-secs0";sop.prepend(ss);
  const sDoc=FX.seccion({id:"documentos",ico:"archivo",nombre:"Facturas y documentos",abierta:true}),sGar=FX.seccion({id:"garantias",ico:"garantia",nombre:"Garantías y vencimientos",abierta:true});ss.append(sDoc,sGar);
  const cDoc=sDoc.querySelector(".fx-cuerpo"),cGar=sGar.querySelector(".fx-cuerpo");
  for(const el of [...sop.children]){if(el===ss)continue;const t=(el.textContent||"").trim();
    if(el.tagName==="LABEL"&&/Garant/.test(t)){el.classList.add("fx-oculto");FX.mover([el],cGar)}else if(el.id==="eVenc"||el.querySelector("#eVenc"))FX.mover([el],cGar);
    else if(el.tagName==="LABEL"&&/Facturas/.test(t)){el.classList.add("fx-oculto");FX.mover([el],cDoc)}
    else if(el.classList.contains("small")&&/cifrados|codificado/.test(t)){const b=document.createElement("button");b.type="button";b.className="fx-info";b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls","fxCifF");b.innerHTML=FX.ico("info")+" Cifrado y archivos repetidos";el.id="fxCifF";el.hidden=true;el.classList.add("fx-pop");cDoc.append(b,el)}
    else FX.mover([el],cDoc)}
  // ---- encabezado: Eliminar y Compartir en el menú ⋯
  fxCabeceraF();fxRotulosF();fxResumenF();
  if(FXF.obs)FXF.obs.disconnect();FXF.obs=new MutationObserver(()=>{clearTimeout(FXF.t);FXF.t=setTimeout(()=>{fxColocarF();fxResumenF()},80)});FXF.obs.observe(B,{childList:true,subtree:true});
  $("#dlg").addEventListener("close",()=>{if(FXF.obs){FXF.obs.disconnect();FXF.obs=null}},{once:true});
  B.addEventListener("input",()=>{clearTimeout(FXF.t);FXF.t=setTimeout(fxResumenF,200)});B.addEventListener("change",()=>{clearTimeout(FXF.t);FXF.t=setTimeout(()=>{fxRotulosF();fxResumenF()},50)})}
// campos que llegan después (lugar, personas, recurrente, relaciones): a su sección
function fxColocarF(){const B=$("#dlgB");if(!B||B.dataset.fx!=="fin")return;const c=k=>B.querySelector(`.fx-sec[data-fx="${k}"] .fx-cuerpo`);
  const mov=(el,k)=>{if(el&&c(k)&&!c(k).contains(el))FX.mover([el],c(k))};
  mov($("#eTC"),"financiacion");mov(fxCampoF("eP"),"personas");const ps=$("#ps4M");mov(ps&&(ps.closest(".grid2>div")===ps.parentElement?ps:ps),"personas");
  const lg=$("#lgMovB");mov(lg&&lg.closest(".filters"),"ubicacion");mov($("#eRecW"),"recurrente");mov($("#relBox"),"relacionado");
  const tc=$("#eTC"),sf=B.querySelector('.fx-sec[data-fx="financiacion"]');if(sf)sf.hidden=!tc||tc.style.display==="none";
  const sr=B.querySelector('.fx-sec[data-fx="recurrente"]');if(sr){sr.hidden=!$("#eRecW");if($("#eRecSi")&&!sr.dataset.fxAuto){sr.open=true;sr.dataset.fxAuto="1"}}
  const sl=B.querySelector('.fx-sec[data-fx="relacionado"]');if(sl)sl.hidden=!$("#relBox")}
function fxCabeceraF(){const H=$("#dlgH"),F=$("#dlgF");if(!H||$("#fxHdF"))return;const el=F&&[...F.querySelectorAll("button")].find(b=>/^Eliminar/.test(b.textContent.trim()));if(el)el.classList.add("fx-oculto");
  const w=document.createElement("span");w.id="fxHdF";w.className="fx-hdb";const mas=document.createElement("button");mas.type="button";mas.className="fx-ib";mas.innerHTML=FX.ico("mas");mas.title="Más opciones";mas.setAttribute("aria-label","Más opciones");w.appendChild(mas);
  const amp=$("#dlgAmp");if(amp)H.insertBefore(w,amp);else H.appendChild(w);
  fxMenuBoton(mas,()=>{const id=typeof ED5!=="undefined"&&ED5.id,m=id&&(S.mov||[]).find(x=>x.id===id);return[...fxOpcionesVista(),m&&typeof compartirMov==="function"?["👥","Compartir este gasto…",()=>compartirMov(m)]:null,el?"—":null,el?["🗑","Eliminar movimiento…",()=>el.click()]:null]},"Movimiento")}
// rótulos según el tipo (solo texto; la lógica no cambia)
function fxRotulosF(){const t=$("#eT"),e=$("#eE");if(!t||!e)return;const lab=e.closest(".grid2>div,.fx-campos>div");const l=lab&&lab.querySelector("label");if(!l)return;
  if(!l.dataset.fxOrig)l.dataset.fxOrig=l.textContent;const inf=typeof tipoInfo==="function"?tipoInfo(t.value):{};l.textContent=inf.ingreso>0?"De quién viene":l.dataset.fxOrig;
  const ti=t.closest("div"),tl=ti&&ti.querySelector("label");if(tl&&!tl.querySelector(".fx-info")){const b=document.createElement("button");b.type="button";b.className="fx-info";b.style.padding="0 0 0 6px";b.innerHTML=FX.ico("info");b.title="Qué significa este tipo";b.setAttribute("aria-label","Qué significa este tipo");b.onclick=()=>aviso((typeof tipoInfo==="function"&&tipoInfo(t.value).desc)||t.value);tl.appendChild(b)}}
function fxResumenF(){const B=$("#dlgB");if(!B||B.dataset.fx!=="fin")return;fxRotulosF();const s=k=>B.querySelector(`.fx-sec[data-fx="${k}"]`),val=id=>{const e=$("#"+id);return e?String(e.value||"").trim():""};
  const p=$("#eP"),pt=p&&p.value?p.options[p.selectedIndex].text:"Según la cuenta";let per=[];try{const X=PS4&&PS4.ps4M;if(X)per=[...X.sel].map(id=>((S.fichas||[]).find(x=>x.id===id)||{}).nombre).filter(Boolean)}catch(e){}
  FX.resumen(s("personas"),[pt,per.length&&"con "+per.slice(0,3).join(", ")].filter(Boolean).join(" · "),per.length?`<span class="fx-cnt">${per.length}</span>`:"");
  const lg=$("#lgMov");FX.resumen(s("ubicacion"),(lg&&lg.textContent.trim())||"Añadir lugar");
  const n=+val("eQn")||1,m=$("#eQm");FX.resumen(s("financiacion"),n>1?`${n} cuotas · ${m?m.options[m.selectedIndex].text.toLowerCase():""}`:"1 cuota");
  const rw=$("#eRecW");if(rw)FX.resumen(s("recurrente"),(typeof ED5!=="undefined"&&ED5.rec)?"Vinculado a un recurrente":"No es un recurrente");
  const rb=$("#relBox");if(rb){const k=rb.querySelectorAll("[data-desl],.relit,.vit").length;FX.resumen(s("relacionado"),k?`${k} relacionado${k===1?"":"s"}`:"Nada aún",k?`<span class="fx-cnt">${k}</span>`:"")}
  const rt=$("#eRt");if(rt&&s("tributaria"))FX.resumen(s("tributaria"),rt&&rt.value?"Soporte: "+rt.options[rt.selectedIndex].text.replace(/\s*\(sugerido\)/,""):"Sin clasificación");
  const rv=val("eR");FX.resumen(s("revision"),rv||"Sin observaciones",rv?'<span class="fx-dot rev"></span>':"");
  const A=(typeof ADJ!=="undefined"?ADJ:[]);FX.resumen(s("documentos"),A.length?`${A.length} documento${A.length===1?"":"s"}`:"Sin documentos",A.length?`<span class="fx-cnt">${A.length}</span>`:"");
  const nv=$("#eVenc")?$("#eVenc").querySelectorAll("[data-v6],[data-ve]").length:0;FX.resumen(s("garantias"),nv?`${nv} registrada${nv===1?"":"s"}`:"Ninguna",nv?`<span class="fx-cnt">${nv}</span>`:"")}
window.addEventListener("load",()=>{
  // fin5: la pestaña de cada campo sale del mapa explícito; lo demás, de su regla anterior
  const sec=window.seccionEd5;if(typeof sec==="function")window.seccionEd5=function(el){if(el&&(el.id==="ed5T"||(el.classList&&el.classList.contains("ed5p"))))return null;const ids=[el.id,...[...(el.querySelectorAll?el.querySelectorAll("[id]"):[])].map(x=>x.id)].filter(Boolean);
    for(const i of ids)if(FXF_TAB[i])return FXF_TAB[i];if(el.tagName==="LABEL"&&!el.querySelector("input,select,textarea")){const nx=el.nextElementSibling;if(nx&&FXF_TAB[nx.id])return FXF_TAB[nx.id]}return sec.apply(this,arguments)};
  if(typeof ED5T!=="undefined"&&ED5T[0]){ED5T[0][1]="Movimiento";ED5T[1][1]="Banco";ED5T[2][1]="Soportes"}
  const em=window.editar;if(typeof em==="function")window.editar=function(){const r=em.apply(this,arguments);try{if(FX.activa())setTimeout(()=>{try{fxArmarF()}catch(e){console.warn("fx finanzas",e)}},30)}catch(e){}return r}});

// =============================================================== EXTENSIÓN VISUAL COMÚN
// Mapa conservador: solo bloques opcionales completos y contiguos.
// No cambia atributos de validación, lógica de guardado ni visibilidad de tipos.
function fxOpcionesVista(raiz=document.querySelector("#dlgB")){
  const secs=()=>[...raiz.querySelectorAll("details.fx-sec")].filter(s=>!s.hidden&&!s.closest("[data-e5p][hidden]"));
  return [["＋","Expandir secciones",()=>secs().forEach(s=>s.open=true)],
    ["−","Plegar secciones opcionales",()=>secs().forEach(s=>{if(!s.contains(document.activeElement)&&!s.querySelector('[aria-invalid="true"],:invalid')&&!(typeof GRAB!=="undefined"&&GRAB&&s.querySelector("#deAu")))s.open=false})],
    ["ⓘ","Cómo usar este formulario",()=>aviso("Pulsa el nombre de una sección para desplegar sus opciones. Los datos no se borran al plegarla. Puedes expandir todo desde este menú.")],"—"];
}
(()=> {
  const q=(r,s)=>r.querySelector(s);
  // Cada grupo incluye su etiqueta y todos sus botones auxiliares originales.
  const MAP=[
    {anchor:"#bX",key:"biblioteca",groups:[
      ["organizacion","ctx","Organización y seguimiento",["#bE"],false,()=>{const e=q(document,"#bE"),c=q(document,"#bC");return [c?.value,e?.value&&"Etiquetas: "+e.value].filter(Boolean).join(" · ")||"Colección · etiquetas · estado"}],
      ["adjuntos","clip","Adjuntos y multimedia",["#deFo","#adjT","#adjL","#deEnl"],true,()=>fxCuentaAdj()]]},
    {anchor:"#seX",key:"salud",groups:[
      ["adjuntos","clip","Adjuntos y multimedia",["#deFo","#adjT","#adjL","#deEnl"],true,()=>fxCuentaAdj()]]},
    {anchor:"#hoTit",key:"hogar",groups:[
      ["ubicacion","ctx","Ubicación",["#hoLugW"],false,()=>q(document,"#hoLug")?.value||"Añadir lugar"],
      ["subactividades","revisar","Subactividades",["#hoSubs","#hoSubN"],true,()=> "Añadir o revisar pasos"],
      ["recordatorios","campana","Recordatorio y repetición",["#hoAv","#hoAvP"],true,()=>{const el=q(document,"#hoAv");return el?.selectedOptions[0]?.textContent||"Sin aviso"}],
      ["adjuntos","clip","Fotos y archivos",["#hoAdjL","#hoAdj"],true,()=> "Añadir o consultar archivos"]]},
    {anchor:"#pjN",key:"proyectos",groups:[
      ["tema","ctx","Tema para las notas",["#pjT"],false,()=>q(document,"#pjT")?.value||"Vincula las notas con el proyecto"]]},
    {anchor:"#cuN",key:"cursos",groups:[
      ["codocentes","personas","Codocentes",["#cuD"],false,()=>q(document,"#cuD")?.value?"Con codocentes":"Opcional"]]},
    {anchor:"#vgN",key:"viajes",groups:[
      ["presupuesto","tarjeta","Presupuesto y moneda",["#vgB"],false,()=>q(document,"#vgB")?.value?"Presupuesto indicado":"Opcional"]]}
  ];
  function fxCuentaAdj(){const a=typeof ADJ!=="undefined"?ADJ.length:0,e=typeof ENL!=="undefined"?ENL.length:0;return typeof GRAB!=="undefined"&&GRAB?"Grabando…":a+e? a+" archivo(s) · "+e+" enlace(s)":"Foto · archivo · audio"}
  function direct(root,el){while(el&&el.parentElement!==root)el=el.parentElement;return el}
  function group(root,g){
    const [id,ico,nombre,sels,abierta,resumen]=g;
    const nodes=[...new Set(sels.map(sel=>direct(root,q(root,sel))).filter(Boolean))];
    if(nodes.length!==sels.length||nodes.some(n=>n.matches("details, .fx-sec")||n.querySelector("[required]")))return;
    // Adjuntar una etiqueta suelta anterior, únicamente si no contiene controles.
    const label=nodes[0].previousElementSibling;
    if(label?.matches("label")&&!label.querySelector("input,select,textarea,button"))nodes.unshift(label);
    if(nodes.some((n,i)=>i&&nodes[i-1].nextElementSibling!==n))return;
    const sec=FX.seccion({id,ico,nombre,abierta,resumen:resumen()});sec.dataset.fxIntegrado="1";
    nodes[0].before(sec);FX.mover(nodes,q(sec,".fx-cuerpo"));
    // Si se está editando un campo, no ocultar el foco.
    if(sec.contains(document.activeElement))sec.open=true;
    sec.fxActualizar=()=>{const r=q(sec,".fx-sr"),v=resumen();if(r.textContent!==v)r.textContent=v;if(sec.querySelector("#deAu")&&typeof GRAB!=="undefined"&&GRAB)sec.open=true};
  }
  function actualizar(){
    const dlg=q(document,"#dlg"),root=q(document,"#dlgB");
    if(!dlg?.open||!root)return;
    const map=MAP.find(m=>q(root,m.anchor));
    if(!map||!FX.activa()){root.classList.remove("fx","fx-integrado");return}
    if(!root.querySelector("[data-fx-integrado]")){
      root.classList.add("fx","fx-integrado");
      for(const g of map.groups)group(root,g);
      const h=q(document,"#dlgH");
      if(root.querySelector("[data-fx-integrado]")&&!q(h,".fx-vista")){
        const b=document.createElement("button");b.type="button";b.className="b s fx-vista";b.textContent="Vista";b.title="Opciones de visualización y ayuda";b.setAttribute("aria-label","Vista y ayuda");
        fxMenuBoton(b,()=>fxOpcionesVista(root),"Vista");h.append(b);
      }
    }
    root.querySelectorAll("[data-fx-integrado]").forEach(s=>s.fxActualizar?.());
  }
  window.addEventListener("load",()=>{
    const root=q(document,"#dlgB"),dlg=q(document,"#dlg");let timer;
    const schedule=()=>{clearTimeout(timer);timer=setTimeout(actualizar,60)};
    new MutationObserver(schedule).observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
    new MutationObserver(schedule).observe(dlg,{attributes:true,attributeFilter:["open"]});
    root.addEventListener("input",schedule);root.addEventListener("change",schedule);
    root.addEventListener("invalid",e=>fxAbrirSec(e.target),true);
  });
})();
