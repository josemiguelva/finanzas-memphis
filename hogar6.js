"use strict";
// =====================================================================================================
// Memphis · 🏡 HOGAR 6 (dic 2026). Formulario de actividad más limpio, con estado y periodo.
//  · Arriba: «Nueva actividad / Editar actividad» + contexto (Hogar · tipo); Descripción; Actividad y Tipo en una fila.
//  · Estado: Pendiente · En curso · Hecho (reemplaza a la vista la casilla «Ya está hecho», que sigue existiendo y manda).
//  · Periodo de ejecución: inicio (fecha y hora opcional; son los campos de siempre, fecha/hora) y fin opcional
//    (fechaFin/horaFin, nuevos y aditivos). Duración calculada; el fin no puede ser antes del inicio; «previsto» mientras
//    está pendiente; la fecha real en que se marcó hecho (hechoEn) se muestra aparte. Cambiar el estado NO toca fechas.
//  · Detalles (Nota con vista previa, Ubicación, Subactividades, Personas, Recordatorio, Costo, Fotos) plegados.
//  · Barra inferior: 🗑 discreto (con confirmación), Cancelar y «Guardar cambios». Avisa antes de cerrar con cambios sin guardar.
//  · Registros viejos: hecho=true → Hecho; si no → Pendiente. No se inventan fechas ni se migra nada.
// =====================================================================================================
const HO6={ok:false,snap:"",id:null,antes:null,fin:{f:"",h:""}};
const HO6SVG=p=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const HO6ICO={pend:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',curso:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  hecho:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  borrar:'<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/>'};
const v6Est=()=>($("#ho6Est [aria-checked=true]")||{dataset:{}}).dataset.est||"pend";
function v6Dur(){const f=$("#hoF").value,h=($("#hoH")||{}).value||"",ff=($("#hoFF")||{}).value||"",hf=($("#hoHF")||{}).value||"",ab=$("#ho6Fin")&&$("#ho6Fin").hidden;
  if(!f)return{t:"Sin fecha de inicio",err:""};if(ab||!ff)return{t:v6Est()==="curso"?"Fin abierto":"Actividad de un solo día",err:""};
  if(ff<f)return{t:"",err:"La fecha de fin no puede ser anterior al inicio."};
  if(ff===f){if(h&&hf){const m=(+hf.slice(0,2)*60+ +hf.slice(3))-(+h.slice(0,2)*60+ +h.slice(3));if(m<0)return{t:"",err:"La hora de fin no puede ser anterior a la de inicio."};return{t:`Duración: ${m>=60?Math.floor(m/60)+" h"+(m%60?" "+(m%60)+" min":""):m+" min"}`,err:""}}return{t:"Actividad del mismo día",err:""}}
  const d=Math.round((new Date(ff+"T12:00:00")-new Date(f+"T12:00:00"))/864e5)+1;return{t:`Duración: ${d} días`,err:""}}
function v6Pinta(){const e=v6Est(),prev=e==="pend",D=v6Dur();
  document.querySelectorAll("#ho6Est [data-est]").forEach(b=>{const on=b.dataset.est===e;b.setAttribute("aria-checked",on);b.classList.toggle("on",on)});
  const ok=$("#hoOk");if(ok)ok.checked=e==="hecho";
  document.querySelectorAll(".ho6-prev").forEach(s=>s.hidden=!prev);
  const r=$("#ho6Dur");if(r)r.textContent=D.t;const er=$("#ho6Err");if(er){er.textContent=D.err;er.hidden=!D.err}
  const hoy=$("#ho6Hoy");if(hoy)hoy.hidden=!(e==="hecho"&&$("#ho6Fin").hidden);
  const hr=$("#ho6Real");if(hr)hr.hidden=e!=="hecho"}
function v6Snap(){const B=$("#dlgB");if(!B)return"";const o=[];B.querySelectorAll("input,select,textarea").forEach((i,k)=>{if(i.type==="file")return;o.push((i.id||k)+"="+(i.type==="checkbox"||i.type==="radio"?i.checked:i.value))});
  try{o.push(JSON.stringify(HOE.subs),JSON.stringify((HOE.adj||[]).map(a=>[a.sha||a.url,a.titulo||"",a.desc||""])))}catch(e){}o.push(v6Est(),$("#ho6Fin")?$("#ho6Fin").hidden:"");return o.join("|")}
const v6Sucio=()=>!!$("#ho6m")&&$("#dlg").open&&!HO6.ok&&HO6.snap&&v6Snap()!==HO6.snap;
function v6Armar(id){const B=$("#dlgB");if(!B||!$("#hoTit")||$("#ho6m"))return;const x0=id?(S.hogar||[]).find(y=>y.id===id):null;HO6.ok=false;HO6.id=x0?x0.id:null;
  B.insertAdjacentHTML("afterbegin",'<i id="ho6m" hidden></i>');
  // encabezado con contexto
  const ctx=()=>{const t=catHo(($("#hoTipo")||{}).value)||{};return"Hogar"+(t.nombre?" · "+t.nombre:"")};
  const H=$("#dlgH");if(H){[...H.childNodes].filter(n=>n.nodeType===3).forEach(n=>n.remove());H.insertAdjacentHTML("afterbegin",`<span class="ho6-tt"><span>${x0?"🏡 Editar actividad":"🏡 Nueva actividad"}</span><span class="ho6-ctx" id="ho6Ctx">${esc(ctx())}</span></span>`)}
  // descripción primero; actividad y tipo en una fila
  const tit=$("#hoTit"),lt=tit.closest("label"),ga=$("#hoAct").closest("#dlgB>*");
  if(lt){const tn=[...lt.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());if(tn)tn.nodeValue="Descripción";tit.placeholder="Ej.: Se destapó el baño · Mercado del mes";if(ga&&ga!==lt)ga.before(lt)}
  if(ga)ga.classList.add("ho6-at");
  // estado
  const okL=$("#hoOk")&&$("#hoOk").closest("label");const e0=x0?(x0.hecho?"hecho":x0.estado==="curso"?"curso":"pend"):($("#hoOk").checked?"hecho":"pend");
  const est=document.createElement("div");est.className="ho6-blq";est.innerHTML=`<div class="ho6-lab" id="ho6EstL">Estado</div><div class="ho6-est" id="ho6Est" role="radiogroup" aria-labelledby="ho6EstL">${[["pend","Pendiente"],["curso","En curso"],["hecho","Hecho"]].map(([k,t])=>`<button type="button" role="radio" data-est="${k}" aria-checked="${k===e0}" class="${k===e0?"on":""}">${HO6SVG(HO6ICO[k])}<span>${t}</span></button>`).join("")}</div>`;
  (ga||lt).after(est);if(okL){okL.hidden=true;okL.classList.add("ho6-oculto")}
  // periodo de ejecución: mueve fecha y hora de siempre; el fin es nuevo
  const f=$("#hoF"),h=$("#hoH"),gf=f.closest("#dlgB>*"),ff=x0&&x0.fechaFin||"",hf=x0&&x0.horaFin||"";
  const per=document.createElement("div");per.className="ho6-per";per.innerHTML=`<div class="ho6-ph">${HO6SVG(HO6ICO.cal)}<b>Periodo de ejecución</b><span class="sp"></span><span class="small muted" id="ho6Dur" aria-live="polite"></span></div>
    <div class="ho6-fila"><span class="ho6-fl">Inicio<small class="ho6-prev">previsto</small></span><span class="ho6-in" id="ho6Ini"></span></div>
    <div class="ho6-fila" id="ho6Fin" ${ff?"":"hidden"}><span class="ho6-fl">Fin<small class="ho6-prev">previsto</small></span><span class="ho6-in"><input type="date" id="hoFF" value="${esc(ff)}" aria-label="Fecha de fin"><input type="time" id="hoHF" value="${esc(hf)}" aria-label="Hora de fin (opcional)"></span><button type="button" class="b s ho6-x" id="ho6FinX" title="Sin fecha de finalización" aria-label="Quitar la fecha de fin">✕</button></div>
    <div class="ho6-acc"><button type="button" class="b s" id="ho6FinA" ${ff?"hidden":""}>＋ Fecha de fin</button><button type="button" class="b s" id="ho6Hoy" hidden>Terminó hoy</button>
      ${x0&&x0.hecho&&x0.hechoEn?`<span class="small muted" id="ho6Real">✓ Marcado como hecho el ${esc(new Date(x0.hechoEn).toLocaleString("es-CO",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit",hour12:false}))}</span>`:""}</div>
    <p class="small neg" id="ho6Err" role="alert" hidden></p>`;
  est.after(per);
  const ini=$("#ho6Ini");f.setAttribute("aria-label","Fecha de inicio");ini.appendChild(f);if(h){h.setAttribute("aria-label","Hora de inicio (opcional)");ini.appendChild(h)}
  if(gf&&!gf.querySelector("input,select,textarea")){gf.hidden=true;gf.classList.add("ho6-oculto")}
  if(typeof fxHora24==="function"){try{fxHora24($("#hoHF"))}catch(e){}}
  // nota: la sección ya se llama «Nota»
  const nl=$("#hoNota")&&$("#hoNota").closest("label");if(nl){const tn=[...nl.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());if(tn)tn.nodeValue=""}
  // eventos
  $("#ho6Est").onclick=ev=>{const b=ev.target.closest("[data-est]");if(!b)return;$("#ho6Est").querySelectorAll("[data-est]").forEach(y=>y.setAttribute("aria-checked",y===b));v6Pinta();$("#hoOk").dispatchEvent(new Event("change",{bubbles:true}))};
  $("#ho6Est").onkeydown=ev=>{if(!/Arrow(Left|Right)/.test(ev.key))return;const L=[...$("#ho6Est").querySelectorAll("[data-est]")],i=L.findIndex(b=>b.getAttribute("aria-checked")==="true"),n=L[(i+(ev.key==="ArrowRight"?1:2))%3];n.focus();n.click()};
  $("#ho6FinA").onclick=()=>{$("#ho6Fin").hidden=false;$("#ho6FinA").hidden=true;if(HO6.fin.f){$("#hoFF").value=HO6.fin.f;$("#hoHF").value=HO6.fin.h}else if(!$("#hoFF").value)$("#hoFF").min=$("#hoF").value||"";v6Pinta();$("#hoFF").focus()};
  $("#ho6FinX").onclick=()=>{HO6.fin={f:$("#hoFF").value,h:$("#hoHF").value};$("#hoFF").value="";$("#hoHF").value="";$("#ho6Fin").hidden=true;$("#ho6FinA").hidden=false;v6Pinta()};
  $("#ho6Hoy").onclick=()=>{$("#ho6Fin").hidden=false;$("#ho6FinA").hidden=true;$("#hoFF").value=hoyISO()<($("#hoF").value||"")?$("#hoF").value:hoyISO();v6Pinta()};
  B.addEventListener("input",ev=>{if(ev.target.closest(".ho6-per"))v6Pinta()});B.addEventListener("change",ev=>{if(ev.target.closest(".ho6-per"))v6Pinta();if(ev.target.id==="hoTipo"||ev.target.id==="hoAct")setTimeout(()=>{const c=$("#ho6Ctx");if(c)c.textContent=ctx()},0)});
  // barra inferior
  const F=$("#dlgF");if(F)F.querySelectorAll("button").forEach(b=>{const t=b.textContent.trim();if(/Borrar/.test(t)){b.innerHTML=HO6SVG(HO6ICO.borrar);b.setAttribute("aria-label","Borrar actividad");b.title="Borrar";b.classList.add("ho6-del")}else if(t==="Guardar"&&x0)b.textContent="Guardar cambios"});
  v6Pinta();setTimeout(()=>{if($("#ho6m"))HO6.snap=v6Snap()},350)}
// datos del periodo y estado, aplicados al registro que acaba de guardar el formulario de siempre
function v6Valores(){return{estado:v6Est()==="curso"?"curso":"",fechaFin:$("#ho6Fin").hidden?"":$("#hoFF").value,horaFin:$("#ho6Fin").hidden?"":$("#hoHF").value}}
function v6Aplicar(rec,v){if(!rec)return;for(const k of ["estado","fechaFin","horaFin"])delete rec[k];Object.assign(rec,periodoHo({...rec,...v}));rec.editado=new Date().toISOString();if(typeof tocaHo==="function")tocaHo(rec)}

window.addEventListener("load",()=>{
  // tarjetas de Hogar en el Inicio u otras vistas: tocarlas abre la actividad (el Diario ya lo hace con su propio manejador)
  document.addEventListener("click",ev=>{const el=ev.target.closest&&ev.target.closest("[data-hoag]");if(!el||ev.defaultPrevented||ev.target.closest("input,a,button:not(.click)"))return;if(typeof editarHo==="function"&&(S.hogar||[]).some(x=>x.id===el.dataset.hoag)){ev.preventDefault();editarHo(el.dataset.hoag)}});
  const eh=window.editarHo;if(typeof eh==="function")window.editarHo=function(id){const r=eh.apply(this,arguments);try{v6Armar(id)}catch(x){console.warn("hogar6",x)}return r};
  // al marcar «hecho» (aquí o en la lista) deja de estar «en curso»
  const mh=window.marcarHechoHo;if(typeof mh==="function")window.marcarHechoHo=function(x,ok){if(ok&&x)delete x.estado;return mh.apply(this,arguments)};
  // en la lista: «En curso» y hasta qué día
  const fh=window.filaHo;if(typeof fh==="function")window.filaHo=function(x){let h=fh.apply(this,arguments);try{const c=(x.estado==="curso"&&!x.hecho?' <span class="chip ho6c">▶ En curso</span>':"")+(x.fechaFin&&x.fechaFin!==x.fecha?` <span class="small muted">→ ${esc(fechaCorta(x.fechaFin))}</span>`:"");
      if(c)h=h.replace("</b>","</b>"+c)}catch(e){}return h};
  // guardar: validar el periodo antes; aplicar estado y fin después del guardado de siempre
  const F=$("#dlgF");if(F){F.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b||!$("#ho6m"))return;
      if(b.classList.contains("ho6-del")){HO6.ok=true;setTimeout(()=>{if($("#dlg").open&&$("#ho6m"))HO6.ok=false},0);return}
      if(!b.classList.contains("p"))return;const D=v6Dur();if(D.err){ev.preventDefault();ev.stopImmediatePropagation();aviso("⚠️ "+D.err);$("#hoFF").focus();return}
      HO6.ok=true;HO6.v=v6Valores();HO6.antes=new Set((S.hogar||[]).map(y=>y.id))},true);
    F.addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b||!b.classList.contains("p")||!HO6.antes)return;const antes=HO6.antes;HO6.antes=null;
      const rec=HO6.id?(S.hogar||[]).find(y=>y.id===HO6.id):(S.hogar||[]).find(y=>!antes.has(y.id));
      if(rec&&(!$("#dlg").open||!$("#ho6m"))){v6Aplicar(rec,HO6.v);changed();if(MOD==="hog")render()}
      setTimeout(()=>{if($("#dlg").open&&$("#ho6m"))HO6.ok=false},0)})}
  // cambios sin guardar: confirmar antes de cerrar (Cancelar, deslizar, Esc)
  // «cerrar» es una constante: se protege el close() del diálogo (lo usan Cancelar, deslizar y tocar fuera)
  const D=$("#dlg");if(D){const c0=HTMLDialogElement.prototype.close;D.close=function(){if(v6Sucio()&&!confirm("Tienes cambios sin guardar en esta actividad. ¿Descartarlos?"))return;return c0.apply(this,arguments)}}
  if(D)D.addEventListener("cancel",ev=>{if(v6Sucio()&&!confirm("Tienes cambios sin guardar en esta actividad. ¿Descartarlos?"))ev.preventDefault()});
});
