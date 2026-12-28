// =====================================================================================================
// Memphis · ⋯ MENÚ DE TAREAS (Inicio, Agenda, Tareas, Proyectos, Personas)
// Cada fila de tarea tiene un botón «⋯» y el mismo menú con clic derecho (computador) o mantener presionado (celular).
// La casilla solo marca hecho o no hecho; tocar el texto edita. Usa el menú de contexto que ya existe (abrirMenu) y las
// funciones originales: editarTareaU, borrarHo, marcarTarea/guardarVersion, abrirItem, accionesTk. Sin campos nuevos.
// =====================================================================================================
"use strict";
const TM_FILA=".tarea-f,.it.hoag,.it[data-ho]";
// qué tarea es una fila: completa (S.hogar), subtarea o casilla «- [ ]» de una nota
function tmDe(fila){if(!fila)return null;
  if(fila.dataset.ho){const x=(S.hogar||[]).find(y=>y.id===fila.dataset.ho);if(!x)return null;
    // una actividad de Hogar que no es tarea conserva su menú de siempre (accionesHo)
    if(!x.amb)return{t:"ho",x};return{t:"sup",x,cb:fila.querySelector("[data-hok]"),ho:true}}
  const stk=fila.querySelector("[data-stk]"),ssk=fila.querySelector("[data-ssk]"),tk=fila.querySelector("[data-tk]"),stv=fila.querySelector("[data-stv]");
  if(ssk){const [xid,sid]=ssk.dataset.ssk.split("|");const x=(S.hogar||[]).find(y=>y.id===xid);return x?{t:"sub",x,sid,cb:ssk}:null}
  if(stk||stv){const id=(stk&&stk.dataset.stk)||stv.dataset.stv;const x=(S.hogar||[]).find(y=>y.id===id);return x?{t:"sup",x,cb:stk}:null}
  if(tk&&typeof todasTareas==="function"){const k=tk.dataset.tk,l=+tk.dataset.tl;const t=todasTareas().find(y=>y.key===k&&y.linea===l);return t?{t:"tk",tk:t,cb:tk}:null}
  return null}
const tmIso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
// fechas de calendario local: «AAAA-MM-DD» se cuenta en días enteros (Date.UTC solo como contador, sin cambiar de día por zona horaria)
const tmDia=s=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s||""))return NaN;const [y,m,d]=s.split("-").map(Number),n=Date.UTC(y,m-1,d),t=new Date(n);return t.getUTCFullYear()===y&&t.getUTCMonth()===m-1&&t.getUTCDate()===d?n/864e5:NaN};
const tmDeDia=n=>{const t=new Date(n*864e5);return`${t.getUTCFullYear()}-${String(t.getUTCMonth()+1).padStart(2,"0")}-${String(t.getUTCDate()).padStart(2,"0")}`};
const tmValida=s=>Number.isFinite(tmDia(s));
function tmGuardaFecha(x,f,fin){x.fecha=f;if(fin!==undefined)x.fechaFin=fin;if(typeof tocaHo==="function")tocaHo(x);else x.editado=new Date().toISOString();changed();render();
  if(typeof aviso==="function")aviso(f?"📅 "+(typeof fechaCorta==="function"?fechaCorta(f):f)+(fin?" → "+(typeof fechaCorta==="function"?fechaCorta(fin):fin):""):"📅 Sin fecha de inicio")}
// cambiar la fecha sin perder el final de un periodo: si hay fechaFin se confirma antes (mover todo / solo inicio); si el
// resultado quedara con el fin antes del inicio no se guarda (el normalizador periodoHo descartaría ese fin en la próxima carga)
function tmFecha(x,f){if(f&&!tmValida(f)){aviso("Fecha no válida");return}
  const fin=x.fechaFin&&tmValida(x.fechaFin)?x.fechaFin:"";
  if(!f){if(fin){dlg("📅 Quitar la fecha de inicio",`<p>«${esc(x.titulo||"Tarea")}» tiene fin el <b>${esc(fin)}${x.horaFin?" "+esc(x.horaFin):""}</b>.</p><p class="small muted">Si quitas el inicio, la actividad queda sin fecha de inicio y conserva su fin. Para quitar también el fin, usa «Editar».</p>`,
      [["Cancelar","",cerrar],["✏️ Editar","",()=>{cerrar();editarTareaU(x.id)}],["Quitar solo el inicio","p",()=>{cerrar();tmGuardaFecha(x,"")}]]);return}
    return tmGuardaFecha(x,"")}
  if(!fin||!x.fecha||!tmValida(x.fecha)){if(fin&&f>fin)return tmPeriodo(x,f,fin);return tmGuardaFecha(x,f)}
  if(f===x.fecha)return;tmPeriodo(x,f,fin)}
function tmPeriodo(x,f,fin){const ini=x.fecha&&tmValida(x.fecha)?x.fecha:"",dur=ini?tmDia(fin)-tmDia(ini):0,movFin=tmDeDia(tmDia(f)+dur);
  const h=x.hora||"",hf=x.horaFin||"",per=(a,ha,b,hb)=>`<div>Inicio: <b>${esc(a||"sin fecha")}${ha?" "+esc(ha):""}</b></div><div>Fin: <b>${esc(b)}${hb?" "+esc(hb):""}</b></div>`;
  const okSolo=f<fin||(f===fin&&(!h||!hf||h<=hf));
  dlg("📅 Cambiar la fecha de un periodo",`<p class="small">«${esc(x.titulo||"Tarea")}»</p><div class="tmPer"><div class="card"><div class="small muted">Ahora</div>${per(ini,h,fin,hf)}</div><div class="card"><div class="small muted">Nuevo</div><div id="tmNuevo"></div></div></div>
    ${ini?`<label class="tmOp"><input type="radio" name="tmEs" value="mover" checked> <span><b>Mover todo el periodo</b> <span class="small muted">· conserva la duración (${dur} día${dur===1?"":"s"}) y las horas</span></span></label>`:""}
    <label class="tmOp"><input type="radio" name="tmEs" value="solo" ${ini?"":"checked"}> <span><b>Solo el inicio</b> <span class="small muted">· el fin sigue igual</span></span></label>
    <p class="small" id="tmVal" role="status"></p><p class="small muted">Lo demás (estado, responsables, historial, adjuntos, subtareas, repetición) no cambia.</p>`,
    [["Cancelar","",cerrar],["✏️ Editar","",()=>{cerrar();editarTareaU(x.id)}],["Guardar","p",()=>{const es=(document.querySelector("[name=tmEs]:checked")||{}).value;if(es==="solo"&&!okSolo)return;cerrar();if(es==="mover")tmGuardaFecha(x,f,movFin);else tmGuardaFecha(x,f)}]]);
  const pinta=()=>{const es=(document.querySelector("[name=tmEs]:checked")||{}).value,bf=es==="mover"?movFin:fin,ok=es==="mover"||okSolo;$("#tmNuevo").innerHTML=per(f,h,bf,hf);
    $("#tmVal").innerHTML=ok?'<span class="pos">✓ Periodo válido.</span>':'<b class="neg">El fin quedaría antes del inicio: elige «Mover todo el periodo» o corrige el fin con «Editar».</b>';
    const g=[...$("#dlgF").querySelectorAll("button")].find(b=>b.textContent==="Guardar");if(g)g.disabled=!ok};
  document.querySelectorAll("[name=tmEs]").forEach(r=>r.onchange=pinta);pinta()}
function tmElegirFecha(x){dlg("📅 Fecha de la tarea",`<label>Fecha</label><input type="date" id="tmF" value="${esc(x.fecha||"")}">${x.fechaFin?`<p class="small muted">Tiene fin el ${esc(x.fechaFin)}: antes de guardar podrás elegir si mueves todo el periodo.</p>`:""}`,[["Cancelar","",cerrar],["Quitar fecha","",()=>{cerrar();tmFecha(x,"")}],["Guardar","p",()=>{const v=$("#tmF").value;if(!tmValida(v)){aviso("Fecha no válida");return}cerrar();tmFecha(x,v)}]]);setTimeout(()=>{const i=$("#tmF");if(i)i.focus()},30)}
// editar el texto de una casilla «- [ ]» en su misma línea de la nota
function tmEditarTk(t){if(t.o.priv){abrirItem(t.key);return}
  dlg("✏️ Editar tarea",`<label>Tarea</label><input id="tmT" value="${esc(t.texto)}" autocomplete="off"><p class="small muted">La fecha se escribe en el texto, como siempre: «mañana», «el jueves 15:00», «el 30 de enero». Se guarda en su nota.</p>`,
    [["Cancelar","",cerrar],["📝 Abrir la nota","",()=>{cerrar();abrirItem(t.key)}],["Guardar","p",()=>{const v=$("#tmT").value.replace(/\s*\n\s*/g," ").trim();if(!v)return;
      const L=String(t.o.texto).split("\n");if(!RE_TAREA.test(L[t.linea]||"")){cerrar();aviso("La nota cambió: ábrela para editar");return}
      L[t.linea]=L[t.linea].replace(RE_TAREA,(_,a,b,c)=>a+b+c+v);guardarVersion(t.o,t.o.titulo,L.join("\n"));changed();cerrar();render();aviso("✏️ Tarea actualizada")}]]);
  setTimeout(()=>{const i=$("#tmT");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length);i.onkeydown=ev=>{if(ev.key==="Enter"){ev.preventDefault();$("#dlgF .p").click()}}}},30)}
function tmEditorCampo(id,sel){editarTareaU(id);setTimeout(()=>{const f=document.querySelector(sel);if(f){f.scrollIntoView({block:"center"});if(f.focus)f.focus()}},120)}
function accionesTarea(o){if(o.t==="ho")return typeof accionesHo==="function"?accionesHo(o.x):[["✏️","Editar",()=>editarHo(o.x.id)]];
  const h0=hoyISO(),d=new Date(h0+"T12:00:00"),man=new Date(d);man.setDate(d.getDate()+1);const lun=new Date(d);lun.setDate(d.getDate()+((8-d.getDay())%7||7));
  if(o.t==="tk"){const t=o.tk,A=[["✏️","Editar",()=>tmEditarTk(t)],["✔",t.hecha?"Marcar pendiente":"Marcar hecha",()=>o.cb.click()],["📝","Abrir la nota de origen",()=>abrirItem(t.key)]];
    const fila=o.cb.closest(TM_FILA),ad=fila&&fila.querySelector("[data-tad]"),ar=fila&&fila.querySelector("[data-tar]");
    if(ad)A.push(["⏰","Recordar en Any.do",()=>ad.click()]);
    if(typeof accionesTk==="function"){const ex=accionesTk(t,o.cb).filter(a=>Array.isArray(a)&&!/Hecha|pendiente|Abrir donde/.test(a[1]));A.push(...ex)}
    if(ar)A.push("—",["🗄","Archivar (el texto queda en su nota)",()=>ar.click()]);return A}
  const x=o.x;
  if(o.t==="sub"){const s=(x.subs||[]).find(y=>y.id===o.sid)||{};return[["✔",s.ok?"Marcar pendiente":"Marcar hecha",()=>o.cb.click()],["✏️","Editar la tarea «"+(x.titulo||"").slice(0,30)+"»",()=>editarTareaU(x.id)]]}
  const ed=id=>editarTareaU(id);
  const A=[["✏️","Editar",()=>ed(x.id)]];
  if(o.cb)A.push(["✔",x.hecho?"Marcar pendiente":"Marcar hecha",()=>o.cb.click()]);
  else A.push(["✔",x.hecho?"Marcar pendiente":"Marcar hecha",()=>{if(typeof marcarHechoHo==="function")marcarHechoHo(x,!x.hecho);else{x.hecho=!x.hecho;if(typeof tocaHo==="function")tocaHo(x)}changed();render()}]);
  A.push("—",["📅","Hoy",()=>tmFecha(x,h0)],["📅","Mañana",()=>tmFecha(x,tmIso(man))],["📅","Próxima semana (lunes)",()=>tmFecha(x,tmIso(lun))],["📅","Elegir fecha…",()=>tmElegirFecha(x)],
    "—",["⏰","Aviso…",()=>{ed(x.id);setTimeout(()=>{const f=$("#hoAv");if(f){f.scrollIntoView({block:"center"});f.focus()}},120)}],["📁","Mover a un proyecto o a Hogar…",()=>tmEditorCampo(x.id,"#tarAmb")],
    "—",["🗑","Borrar",()=>{if(typeof borrarHo==="function")borrarHo(x.id)}]);
  return A}
const tmTitulo=o=>o.t==="ho"?(o.x.titulo||"Hogar"):o.t==="tk"?"☐ "+o.tk.texto:o.t==="sub"?"↳ "+(((o.x.subs||[]).find(y=>y.id===o.sid)||{}).t||""):"✅ "+(o.x.titulo||"Tarea");
function tmAbrir(fila,x,y){const o=tmDe(fila);if(!o||typeof abrirMenu!=="function")return false;abrirMenu(accionesTarea(o),x,y,tmTitulo(o).slice(0,80));return true}
// «⋯» en cada fila
function tmDecorar(){document.querySelectorAll(TM_FILA).forEach(f=>{if(f.dataset.tm)return;f.dataset.tm="1";if(!tmDe(f))return;
  const b=document.createElement("button");b.type="button";b.className="tmMas";b.textContent="⋯";b.title="Opciones de la tarea";b.setAttribute("aria-label","Opciones de la tarea");b.setAttribute("aria-haspopup","menu");
  b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const r=b.getBoundingClientRect();tmAbrir(f,r.right-4,r.bottom+2)};
  const ih=f.querySelector(":scope>.ih"),tt=f.querySelector(":scope>.tt");if(ih)ih.appendChild(b);else if(tt)tt.after(b);else f.appendChild(b)})}
let tmRAF=0;
window.addEventListener("load",()=>{
  // clic derecho / mantener presionado: el menú de contexto de siempre reconoce también las filas de tarea
  const mp=window.menuPara;if(typeof mp==="function")window.menuPara=function(target,x,y){const f=target&&target.closest&&target.closest(TM_FILA);
    if(f&&!target.closest("input,button,a,[data-vk]")){const o=tmDe(f);if(o&&o.t!=="ho"&&tmAbrir(f,x,y))return true}return mp.apply(this,arguments)};
  // tocar el texto de una casilla «- [ ]» la edita (las tareas completas ya se editan tocando el título)
  document.addEventListener("click",ev=>{const tt=ev.target.closest&&ev.target.closest(".tarea-f .tt");if(!tt||ev.target.closest("a,button,input,[data-stv]"))return;const f=tt.closest(".tarea-f"),o=tmDe(f);
    if(o&&o.t==="tk"){ev.preventDefault();tmEditarTk(o.tk)}});
  new MutationObserver(()=>{if(tmRAF)return;tmRAF=requestAnimationFrame(()=>{tmRAF=0;try{tmDecorar()}catch(e){}})}).observe(document.body,{childList:true,subtree:true});
  try{tmDecorar()}catch(e){}});
