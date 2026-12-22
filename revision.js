"use strict";
// =====================================================================================================
// Memphis · 🗓️ REVISIÓN SEMANAL: en 5 minutos dejas todo al día. Tareas vencidas (hecha / mover / abrir), lo que viene
// en 7 días (eventos, pagos, vencimientos), la semana en plata (contra la anterior y los topes) y lo que falta ordenar
// (movimientos por revisar, notas sin libreta, Bandeja). En el Inicio aparece una tarjeta el domingo y el lunes.
// =====================================================================================================
const RS={k:"memphisRevSem"};
const rsUlt=()=>{try{return localStorage.getItem(RS.k)||""}catch(e){return""}};
const rsToca=()=>{const d=new Date(hoyISO()+"T12:00").getDay(),u=rsUlt();return(d===0||d===1)&&(!u||u<masDias(hoyISO(),-5))};
function rsGasto(d0,d1){let g=0;try{for(const x of lineas("todo"))if(!x.v&&x.g>0&&x.fecha>=d0&&x.fecha<=d1)g+=x.g}catch(e){}return g}
function rsDatos(){const hoy=hoyISO(),en7=masDias(hoy,7);
  const T=(typeof todasTareas==="function"?todasTareas():[]).filter(t=>!t.hecha);
  const venc=T.filter(t=>t.fecha&&t.fecha<hoy).sort((a,b)=>a.fecha.localeCompare(b.fecha)),prox=T.filter(t=>t.fecha&&t.fecha>=hoy&&t.fecha<=en7).sort((a,b)=>(a.fecha+(a.hora||"")).localeCompare(b.fecha+(b.hora||"")));
  const ev=(S.diario||[]).filter(e=>e.tipo==="evento"&&!e.oculto&&e.fecha>=hoy&&e.fecha<=en7&&!(e.gcal&&e.gcal.fuera)).sort((a,b)=>(a.fecha+(a.hora||"")).localeCompare(b.fecha+(b.hora||"")));
  let pagos=[];try{pagos=typeof pagosInicio5==="function"?pagosInicio5():[]}catch(e){}
  const vence=(S.venc||[]).filter(v=>v.vence>=hoy&&v.vence<=masDias(hoy,30)&&v.estado!=="cerrado").sort((a,b)=>a.vence.localeCompare(b.vence));
  const lun=masDias(hoy,-((new Date(hoy+"T12:00").getDay()+6)%7)),gs=rsGasto(lun,hoy),gp=rsGasto(masDias(lun,-7),masDias(hoy,-7));
  let topes=[];try{topes=typeof estadoTopes==="function"?estadoTopes():[]}catch(e){}
  const rev=(S.mov||[]).filter(m=>m.revisar).length,sinlib=(S.biblio||[]).filter(x=>["nota","idea","cita","clase"].includes(x.tipo)&&!x.coleccion).length,band=(S.bandeja||[]).length;
  return{venc,prox,ev,pagos,vence,gs,gp,topes,rev,sinlib,band}}
const rsFila=(ico,tx,meta,acc)=>`<div class="it rsF"><div class="ih"><span>${ico}</span><span class="rsT">${tx}</span>${meta?`<span class="small muted">${meta}</span>`:""}</div>${acc?`<div class="rsA">${acc}</div>`:""}</div>`;
function revisionSemanal(){const D=rsDatos(),hoy=hoyISO(),fc=f=>f===hoy?"hoy":fechaCorta(f);
  const tk=t=>`data-rsk="${esc(t.key)}" data-rsl="${t.linea}"`;
  const sec=(t,n,h)=>`<details class="rsS" ${n?"open":""}><summary><b>${t}</b> <span class="chip ${n?"":"ok"}">${n||"✓"}</span></summary>${h||'<p class="small muted">Nada aquí. 👌</p>'}</details>`;
  const dif=D.gp?Math.round((D.gs-D.gp)/D.gp*100):0;
  dlg("🗓️ Revisión semanal",`<p class="small muted" style="margin-top:0">${rsUlt()?"Última revisión: "+esc(fechaCorta(rsUlt()))+". ":""}Recorre cada bloque; lo que resuelves desaparece.</p>
    ${sec("⏰ Tareas vencidas",D.venc.length,D.venc.map(t=>rsFila("☐",mdInline(t.texto),esc(fc(t.fecha)),`<button class="b s" data-rsh ${tk(t)}>✔ Hecha</button><button class="b s" data-rsm ${tk(t)}>📅 Mover…</button><button class="b s" data-rso="${esc(t.key)}">👁 Abrir</button>`)).join(""))}
    ${sec("📆 Próximos 7 días",D.prox.length+D.ev.length+D.pagos.length+D.vence.length,[
      ...D.ev.map(e=>rsFila("📅",esc(e.titulo||resumenTexto(e.texto,60)),esc(fc(e.fecha)+(e.hora?" "+e.hora:"")),"")),
      ...D.prox.map(t=>rsFila("☐",mdInline(t.texto),esc(fc(t.fecha)+(t.hora?" "+t.hora:"")),`<button class="b s" data-rsh ${tk(t)}>✔ Hecha</button>`)),
      ...D.pagos.map(p=>rsFila("🔁",esc(p.r.nombre||"Pago"),esc(fc(p.fecha))+" · "+fmt(p.monto||p.r.monto||0),typeof yaCobro==="function"?`<button class="b s" data-rsp="${esc(p.r.id)}" data-rspf="${esc(p.fecha)}">✅ Ya lo pagué</button>`:"")),
      ...D.vence.map(v=>rsFila("⏳",esc(v.titulo||"Vencimiento"),"vence "+esc(fc(v.vence)),`<button class="b s" data-rsv="${esc(v.id)}">✏️ Ver</button>`))].join(""))}
    ${sec("💰 La semana en plata",D.topes.filter(t=>t.niv==="rojo").length,`<div class="rsN"><div><span class="small muted">Esta semana</span><b>${fmt(D.gs)}</b></div><div><span class="small muted">Semana pasada (mismos días)</span><b>${fmt(D.gp)}</b></div>${D.gp?`<div><span class="small muted">Diferencia</span><b class="${dif>0?"neg":"pos"}">${dif>0?"+":""}${dif}%</b></div>`:""}</div>
      ${D.topes.map(t=>rsFila(t.niv==="rojo"?"🔴":"🟡",esc(t.c),`${fmt(t.va)} de ${fmt(t.tope)}`,"")).join("")}`)}
    ${sec("🧹 Por ordenar",(D.rev?1:0)+(D.sinlib?1:0)+(D.band?1:0),[D.rev?rsFila("✅",`${D.rev} movimiento${D.rev>1?"s":""} por revisar`,"",`<button class="b s" data-rsir="rev">Revisar</button>`):"",D.sinlib?rsFila("📄",`${D.sinlib} nota${D.sinlib>1?"s":""} sin libreta`,"",`<button class="b s" data-rsir="sinlib">Ordenar</button>`):"",D.band?rsFila("📥",`${D.band} cosa${D.band>1?"s":""} en la Bandeja`,"",`<button class="b s" data-rsir="band">Abrir</button>`):""].join(""))}`,
    [["Cerrar","",cerrar],["✓ Terminé la revisión","p",()=>{try{localStorage.setItem(RS.k,hoyISO())}catch(e){}cerrar();aviso("🗓️ Revisión hecha. ¡Buena semana!");render()}]]);
  $("#dlg").classList.add("ancho");
  const B=$("#dlgB"),tarea=b=>(todasTareas()||[]).find(t=>t.key===b.dataset.rsk&&t.linea===+b.dataset.rsl);
  B.querySelectorAll("[data-rsh]").forEach(b=>b.onclick=()=>{const t=tarea(b);if(t){marcarTarea(t,true);changed();b.closest(".rsF").remove();aviso("✔ Hecha")}});
  B.querySelectorAll("[data-rsm]").forEach(b=>b.onclick=async()=>{const t=tarea(b);if(!t)return;const v=await ctxDlg("📅 Mover la tarea a…",`<input type="date" id="rsD" value="${masDias(hoyISO(),1)}" style="width:100%">`,"Mover");if(!v||!v.rsD)return;
    if(moverTareaA(t,v.rsD)){changed();b.closest(".rsF").remove();aviso("📅 Movida al "+fechaCorta(v.rsD))}else aviso("No pude cambiar la fecha; ábrela y edítala")});
  B.querySelectorAll("[data-rso]").forEach(b=>b.onclick=()=>{cerrar();abrirItem(b.dataset.rso)});
  B.querySelectorAll("[data-rsp]").forEach(b=>b.onclick=()=>{cerrar();yaCobro(b.dataset.rsp,b.dataset.rspf)});
  B.querySelectorAll("[data-rsv]").forEach(b=>b.onclick=()=>{cerrar();editarV(b.dataset.rsv)});
  B.querySelectorAll("[data-rsir]").forEach(b=>b.onclick=()=>{cerrar();const k=b.dataset.rsir;
    if(k==="rev"){irModulo("fin");setTimeout(()=>{const x=[...document.querySelectorAll('[data-t="rev"]')].find(e=>e.offsetParent);if(x)x.click()},80)}
    else if(k==="sinlib"){irModulo("bib");TB.vista="notas";NU.sec="sinlib";render()}else if(k==="band"){const x=$("#btnBandeja");if(x)x.click()}})}
// cambia la fecha escrita en la línea de la tarea (o le agrega una) por d/m
function moverTareaA(t,f){const obj=t.o;const k=obj&&("texto" in obj?"texto":"nota" in obj?"nota":null);if(!k)return false;
  const L=String(obj[k]).split("\n"),l=L[t.linea];if(l==null||!RE_TAREA.test(l))return false;const [y,mo,d]=f.split("-"),nf=`${+d}/${+mo}${y!==hoyISO().slice(0,4)?"/"+y:""}`;
  let n=l.replace(/\b\d{1,2}\/\d{1,2}(\/\d{2,4})?\b/,nf);if(n===l)n=l.replace(/\s(hoy|mañana|pasado mañana|el (lunes|martes|miércoles|miercoles|jueves|viernes|sábado|sabado|domingo)|el \d{1,2} de [a-záéíóú]+)\b/i," "+nf);if(n===l)n=l.replace(/\s*$/," "+nf);
  L[t.linea]=n;obj[k]=L.join("\n");obj.editado=new Date().toISOString();return true}
window.addEventListener("load",()=>{
  const rn=window.render;if(typeof rn==="function")window.render=function(){const r=rn.apply(this,arguments);try{if(MOD==="ini"&&!$("#rsCard")){const ref=document.querySelector("#view .iqbox");if(ref&&!rsToca()&&!$("#rsLink")){ref.insertAdjacentHTML("afterend",'<div class="small rsLink"><a href="#" id="rsLink">🗓️ Revisión semanal</a></div>');$("#rsLink").onclick=ev=>{ev.preventDefault();revisionSemanal()}}if(ref&&rsToca()){const D=rsDatos(),n=D.venc.length;
      ref.insertAdjacentHTML("afterend",`<div class="card rsCard" id="rsCard"><div><b>🗓️ Es buen momento para tu revisión semanal</b><div class="small muted">${n?`${n} tarea${n>1?"s":""} vencida${n>1?"s":""} · `:""}${D.ev.length+D.prox.length} cosas en los próximos 7 días · 5 minutos</div></div><button class="b p" id="rsGo">Empezar</button></div>`);$("#rsGo").onclick=revisionSemanal}}}catch(e){}return r};
});
