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
function tmFecha(x,f){x.fecha=f;if(typeof tocaHo==="function")tocaHo(x);else x.editado=new Date().toISOString();changed();render();
  if(typeof aviso==="function")aviso(f?"📅 "+(typeof fechaCorta==="function"?fechaCorta(f):f):"📅 Sin fecha")}
function tmElegirFecha(x){dlg("📅 Fecha de la tarea",`<label>Fecha</label><input type="date" id="tmF" value="${esc(x.fecha||"")}">`,[["Cancelar","",cerrar],["Quitar fecha","",()=>{cerrar();tmFecha(x,"")}],["Guardar","p",()=>{const v=$("#tmF").value;if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return;cerrar();tmFecha(x,v)}]]);setTimeout(()=>{const i=$("#tmF");if(i)i.focus()},30)}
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
