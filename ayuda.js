"use strict";
// ================================================================ ❓ AYUDA SIEMPRE A MANO Y AL DÍA (ene 2027)
// La ayuda «⌨ Atajos y códigos» (barra3.js) se amplía con todas las funciones y se arma EN VIVO cada vez que se abre:
//  · lee los comandos «/» (SLASH), las teclas (ATK), los calendarios (CAL_MODS), las plantillas de seguimiento
//    (SEG_PLANT), los grupos de Finanzas (FIN_GRUPOS) y las pestañas reales de cada módulo (sus barras de navegación);
//    así, cuando algo cambia o se añade, la ayuda cambia sola.
//  · buscador dentro de la ayuda; «🆕 Novedades» de las últimas versiones.
//  · se abre con «?», con «⋯ › ❓ Ayuda, atajos y funciones», con el botón ＋ del celular y escribiendo «/ayuda».
// Para documentar algo nuevo: AYUDA_EXTRA.push({t:"🧩 Título",filas:[["clave","qué hace"]]}) o una entrada en AYUDA_NOVEDADES.
const AYUDA_EXTRA=window.AYUDA_EXTRA||[];window.AYUDA_EXTRA=AYUDA_EXTRA;
const AYUDA_NOVEDADES=[
  ["2027.01.02b","🏷️ Administrar etiquetas de todos los módulos: ordenar A→Z, Z→A o por uso, «Parecen la misma» y unir varias. 📚 Biblioteca: más órdenes (tamaño, archivos, páginas, editado, vence…), botón ↕ para invertir y «Más filtros»."],
  ["2027.01.02","🏷️ Etiquetas propias en notas, eventos, Salud, Hogar, tareas y movimientos (como en la Biblioteca): se buscan en 🔎 Buscar y con #etiqueta en Movimientos."],
  ["2027.01.01","Finanzas reagrupada (Movimientos › Recurrentes/Vencimientos/Deudas; Análisis › Resumen/Gráficos; Datos › Reglas). Duplicados y triplicados al importar y en «Por revisar». Comandos «/», hora en un toque, choques de horario, «Lo pagué» en vencimientos."],
  ["2026.12.30","Clic derecho o mantener presionado un día del calendario para crear. «↪ Mover a…» entre Nota, Salud, Hogar y Viaje. Etiquetas en Contexto. Lugares con su propia ficha y «Fusionar». Repeticiones lejanas ocultas."],
  ["2026.12.29","«📅 Calendario» en cada módulo, calendario familiar, tratamientos y viajes en la Agenda, y «🧵 Seguimientos» en Salud."]];
const ayF=(k,d)=>`<tr><td><code>${k}</code></td><td>${d}</td></tr>`;
const ayT=filas=>`<table class="tabla-c atay">${filas.map(([k,d])=>ayF(k,d)).join("")}</table>`;
const aySec=(t,html,abierto)=>`<details class="aySec" ${abierto?"open":""}><summary><b>${t}</b></summary>${html}</details>`;
const ayTxt=b=>esc(b.textContent.replace(/\(\d+\)/g,"").replace(/\s+/g," ").trim());
function ayudaModulos(){const N={fin:["💰 Finanzas","#tabs"],dia:["📓 Diario","#tabsD"],sal:["🩺 Salud","#tabsS"],hog:["🏠 Hogar","#tabsH"],proy:["🎯 Proyectos","#tabsP"],cur:["🎓 Cursos","#tabsC"]};
  const filas=[];for(const [,[nom,sel]] of Object.entries(N)){const n=$(sel);if(!n)continue;const L=[...n.querySelectorAll("button")].filter(b=>!b.classList.contains("mshLat")&&!b.classList.contains("mshModH")&&!b.classList.contains("mshMod")&&b.textContent.trim()).map(b=>ayTxt(b)+(b.hidden&&b.dataset.fpOculta?" <span class=\"muted\">(en la barra de su grupo)</span>":""));
    if(L.length)filas.push([nom,[...new Set(L)].join(" · ")])}
  return filas}
function ayudaSecciones(){const S_=[];
  if(typeof SLASH!=="undefined"){const inv={};for(const [k,v] of Object.entries(SLASH))(inv[v]=inv[v]||[]).push("/"+k);const nom={gasto:"💸 Gasto",nota:"📓 Nota",evento:"📅 Evento",tarea:"☑️ Tarea",salud:"🩺 Salud",biblio:"📚 Biblioteca",persona:"👤 Nota sobre una persona"};
    S_.push(["⚡ Comandos «/» en la caja rápida",ayT([...Object.entries(inv).map(([t,ks])=>[ks.join(" · "),(nom[t]||t)+(t==="persona"?": <code>/persona Ana llamó</code> crea una nota que la menciona":"")]),["/ayuda","❓ Abre esta ayuda"]])+`<p class="small muted">Escribe «/» solo para ver la lista. Después del comando escribe como hablas: «/pago almuerzo 18 mil».</p>`])}
  S_.push(["🕒 Hora en un toque",ayT([["08:00 · 12:30 · 18:00","Pone esa hora de inicio"],["+1 h","Una hora después (o la próxima hora en punto)"],["30 min · 60 min","Pone la hora de fin según la duración"]])+`<p class="small muted">Aparece bajo la hora en los editores de notas, eventos, salud y más. Siempre en 24 h.</p>`]);
  const cal=[["📅 Calendario","En cada módulo: abre la Agenda solo con lo de ese módulo (Día · Semana · Mes · Año) y recuerda tu vista"],["‹ › · Hoy","Cambiar de día/semana/mes sin deslizar"],["Clic derecho · mantener presionado un día","Crear ahí: en un calendario de módulo crea lo de ese módulo; en la Agenda te pregunta qué crear"],["＋","Crear en la fecha que estás viendo"],["⚠️ choque · 🔥","Dos cosas a la misma hora · día muy cargado (no se oculta nada)"],["Fichas de colores","Prender o apagar fuentes: Notas, Eventos, Salud, 💊 Tratamientos, 🏠 Hogar, ✈️ Viajes, Finanzas…"],["👨‍👩‍👧 Agenda familiar","Calendario de #familia, agenda compartida, colegio, Hogar y cumpleaños (la lista sigue en «☰ Lista»)"]];
  if(typeof CAL_MODS!=="undefined")cal.push(["Calendarios",Object.values(CAL_MODS).map(m=>esc(m.nom)).join(" · ")]);
  S_.push(["📅 Calendario y Agenda",ayT(cal)]);
  const reg=[["↪ Mover a…","Pasa un registro entre Nota/Evento, Salud, Hogar y Viaje sin perder nada (clic derecho, «⋯» del editor de notas o botón ↪ en Salud/Hogar). Siempre con «Deshacer»"],["🏷️ Etiquetas","En notas, eventos, Salud, Hogar, tareas y movimientos: escribe o toca una etiqueta (✕ para quitarla). Las #etiquetas del texto también cuentan. Búscalas con 🔎 Buscar o con #etiqueta en Movimientos; «familia» las lleva al calendario familiar. En notas privadas van dentro del texto (quedan selladas)"],["🧵 Agregar seguimiento","En Salud: crea controles, citas, fisioterapia… como registros aparte ligados, con línea de tiempo"]];
  if(typeof SEG_PLANT!=="undefined")reg.push(["Plantillas de seguimiento",Object.values(SEG_PLANT).map(p=>esc(p.nom)).join(" · ")]);
  reg.push(["✍️ Cómo sigue","En Salud: anota la evolución día a día"],["🔗 Relacionar","Liga cualquier cosa con otra (notas, salud, movimientos, proyectos…)"]);
  S_.push(["🧩 Registros: mover, etiquetar, seguir",ayT(reg)]);
  S_.push(["🏷️ Administrar etiquetas",ayT([["Biblioteca › 🏷️ Etiquetas (o «· administrar» junto a la fila de etiquetas)","Todas las etiquetas de todos los módulos, con cuántas hay en cada uno"],["A → Z · Z → A · Más usadas · Menos usadas","Ordenarlas; en A → Z se ven juntas las escritas casi igual"],["🔎 Parecen la misma","Sugerencias de etiquetas con errores de escritura o singular/plural: «→ #nombre» las une; «No son» deja de sugerirlas"],["☑ + 🔗 Unir en una…","Marca varias y únelas en una sola (con «Deshacer»)"],["✏️ · 🗑","Renombrar en todos lados · quitarla de todo (los textos no cambian)"]])]);
  S_.push(["📚 Biblioteca: ordenar y filtrar",ayT([["Ordenar","Recientes · Guardado · Editado · Título · Autor · Año · Tipo · Libreta · Estado · Tamaño de archivos · Nº de archivos · Páginas · Vence · Revista/editorial · Largo del texto"],["↕ (A → Z / Z → A)","Invierte cualquier orden"],["Más filtros…","Con/sin archivos · PDF · imágenes · audio/video · enlace · sin etiquetas · sin libreta · fijados · con vencimiento · vencidos · grandes (> 5 MB) · con DOI · sin leer · notas largas"],["Vista tabla","Toca el encabezado de una columna para ordenar por ella"]])]);
  S_.push(["📍 Lugares y 👥 Personas",ayT([["← Lugares","La ficha de un lugar vuelve a su propia lista"],["🔀 Fusionar…","Une dos lugares que son el mismo; el otro nombre queda como alias (con «Deshacer»)"],["📍 Parecen el mismo lugar","Aviso en la lista de Lugares; «No son» para no volver a preguntar"],["＋ Nota en este lugar · 🗺️ Abrir en el mapa","Desde la ficha del lugar"]])]);
  const fin=[];if(typeof FIN_GRUPOS!=="undefined")for(const g of FIN_GRUPOS){const b=document.querySelector(`#tabs button[data-t="${g.t}"]`);fin.push([b?ayTxt(b):g.t,g.sub.map(s=>esc(s[1])).join(" · ")])}
  fin.push(["+ Movimiento · 📥 Importar","La acción principal y la importación (extractos, CSV, PDF, mensajes del banco, fotos): todo se revisa antes de entrar"],["Exacta · Probable · 🔁 Recurrente","Al importar: qué tan seguro es que ya lo tenías; chips Manual · SMS · PDF/CSV"],["🔗 Fusionar · ➕ Mantener ambos · 🗑 Descartar","Qué hacer con cada posible duplicado (se queda el del banco, con tu concepto y tus notas)"],["Posibles duplicados ya anotados","En «Por revisar»: el mismo cobro anotado a mano, por SMS y del extracto"],["✅ Lo pagué","En un vencimiento: anota el pago y, si ya estaba, lo liga sin duplicar"],["#deudas · #graficos · #vencimientos…","Enlaces directos a cada vista"]);
  S_.push(["💰 Finanzas",ayT(fin)]);
  const mods=ayudaModulos();if(mods.length)S_.push(["🗂️ Qué hay en cada módulo (al día)",ayT(mods)]);
  for(const x of AYUDA_EXTRA)if(x&&x.t&&Array.isArray(x.filas))S_.push([esc(x.t),ayT(x.filas.map(([k,d])=>[esc(k),esc(d)]))]);
  S_.push(["🆕 Novedades",`<table class="tabla-c atay">${AYUDA_NOVEDADES.map(([v,t])=>`<tr><td><code>${esc(v)}</code></td><td>${esc(t)}</td></tr>`).join("")}</table><p class="small muted">Versión instalada: ${esc(typeof APP_VERSION!=="undefined"?APP_VERSION:"")}</p>`]);
  return S_}
function ayudaAmpliar(){const C=($("#ayAt")&&$("#ayAt").open?$("#ayAt .bd"):null)||($("#dlg")&&$("#dlg").open?$("#dlgB"):null);if(!C||C.querySelector("#ayQ"))return;
  C.insertAdjacentHTML("afterbegin",`<input id="ayQ" type="search" placeholder="🔎 Buscar en la ayuda: duplicado, calendario, /pago, fusionar…" aria-label="Buscar en la ayuda" style="width:100%;margin:0 0 8px">`);
  C.insertAdjacentHTML("beforeend",ayudaSecciones().map(([t,h],i)=>aySec(t,h,i===0)).join(""));
  const q=C.querySelector("#ayQ");q.oninput=()=>{const v=normK(q.value.trim());C.querySelectorAll("details").forEach(d=>{let hay=!v;d.querySelectorAll("tr").forEach(tr=>{const ok=!v||normK(tr.textContent).includes(v);tr.hidden=!ok;if(ok)hay=true});
      if(v&&normK(d.querySelector("summary").textContent).includes(v)){hay=true;d.querySelectorAll("tr").forEach(tr=>tr.hidden=false)}d.hidden=!hay;if(v&&hay)d.open=true})};
  const h=$("#dlgH");if(h&&C.id==="dlgB"&&/Atajos/.test(h.textContent))h.textContent="❓ Ayuda, atajos y funciones";const hd=$("#ayAt .hd");if(hd&&C.closest("#ayAt"))hd.textContent="❓ Ayuda, atajos y funciones";
  setTimeout(()=>{try{q.focus({preventScroll:true})}catch(e){}},60)}
function verAyuda(){if(typeof verTodosAtajos==="function")verTodosAtajos();else dlg("❓ Ayuda, atajos y funciones","",[["Entendido","p",cerrar]]);setTimeout(ayudaAmpliar,30)}
window.addEventListener("load",()=>{
  const v=window.verTodosAtajos;if(typeof v==="function"){window.verTodosAtajos=function(){const r=v.apply(this,arguments);setTimeout(ayudaAmpliar,30);return r};window.ayudaAtajos=window.verTodosAtajos;window.ayudaTeclado=window.verTodosAtajos;const b=$("#btnAtajos");if(b){b.onclick=window.verTodosAtajos;b.title="Ayuda, atajos y funciones (?)"}}
  // en «⋯»: «❓ Ayuda, atajos y funciones»
  if(typeof HD_SEC!=="undefined"){const e=HD_SEC.find(x=>x[0]==="btnAtajos");if(e){e[1]="❓";e[2]="Ayuda, atajos y funciones"}}
  // botón ＋ del celular
  const af=window.accionesFab;if(typeof af==="function")window.accionesFab=function(){const A=af.apply(this,arguments);A.push(["❓","Ayuda y atajos",()=>window.verTodosAtajos?window.verTodosAtajos():verAyuda()]);return A};
  // «/ayuda» en la caja rápida
  document.addEventListener("keydown",ev=>{if(ev.key!=="Enter"||!ev.target||ev.target.id!=="iq"&&ev.target.id!=="fabT")return;if(/^\/(ayuda|help|\?)\s*$/i.test(ev.target.value)){ev.preventDefault();ev.stopImmediatePropagation();ev.target.value="";ev.target.dispatchEvent(new Event("input",{bubbles:true}));(window.verTodosAtajos||verAyuda)()}},true)});
