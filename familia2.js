"use strict";
// Memphis · 👨‍👩‍👧 FAMILIA: 🏫 colegio (asistencia y novedades por niño, horarios y vacaciones, sin festivos),
// 🚗 salidas y paseos en Hogar, y captura desde Inicio/Telegram con códigos («cole …», «paseo: …», «hogar: …»)
// y franjas del día («ayer en la tarde» = ayer · tarde). Todo usa hora militar (24 h).

// ------------------------------------------------------------------ franjas
const FRANJA_TXT={madrugada:"madrugada",manana:"mañana",mediodia:"mediodía",tarde:"tarde",noche:"noche"};
const FRANJA_H={madrugada:"03:00",manana:"09:00",mediodia:"12:30",tarde:"15:00",noche:"20:00"};
function franjaEn(t){const n=normK(t);if(/\banoche\b|\b(en|por|de) la noche\b|\besta noche\b/.test(n))return"noche";if(/\b(en|por|de) la tarde\b|\besta tarde\b/.test(n))return"tarde";
  if(/\b(al |a )?medio ?dia\b|\bal almuerzo\b/.test(n))return"mediodia";if(/\b(en|por|de) la manana\b|\besta manana\b|\btemprano\b/.test(n))return"manana";if(/\bmadrugada\b/.test(n))return"madrugada";return""}
// ------------------------------------------------------------------ festivos: lo que se repite (clases, eventos semanales) no aplica
function anuladoFestivo(e){if(!e||e.tipo!=="evento"||typeof festivo!=="function"||!festivo(e.fecha))return false;return typeof evRecurrente==="function"?evRecurrente(e):false}

// ------------------------------------------------------------------ 🏫 colegio: datos compartidos con la pareja
const CO_PER={clases:["📚","Clases"],horario:["🕐","Horario especial"],recreativas:["🎨","Vacaciones recreativas"],vacaciones:["🏖️","Vacaciones"]};
const CO_EST={fue:["✅","Fue"],nofue:["❌","No fue"],horario:["🕐","Otro horario"],especial:["⭐","Actividad especial"]};
const CO_MOT={enfermo:"🤒 Enfermo",cita:"🩺 Cita médica",viaje:"✈️ Viaje",sinclases:"🚫 No hubo clases",familiar:"👨‍👩‍👧 Asunto familiar",otro:"Otro"};
const hhOk=h=>/^([01]\d|2[0-3]):[0-5]\d$/.test(h||"")?h:"";
function normCp(x){return{id:txtHo(x.id||uid(),40),espacio:txtHo(x.espacio,40),tipo:CO_PER[x.tipo]?x.tipo:"clases",desde:fISOok(x.desde),hasta:fISOok(x.hasta),dias:(Array.isArray(x.dias)?x.dias:[1,2,3,4,5]).map(Number).filter(d=>d>=0&&d<=6).slice(0,7),
  ini:hhOk(x.ini),fin:hhOk(x.fin),nota:txtHo(x.nota,500),por:txtHo(x.por,4),quien:txtHo(x.quien,40),creado:txtHo(x.creado||new Date().toISOString(),30),editado:txtHo(x.editado,30)}}
function normCd(x){return{id:txtHo(x.id||uid(),40),espacio:txtHo(x.espacio,40),fecha:fISOok(x.fecha),estado:CO_EST[x.estado]?x.estado:"fue",motivo:CO_MOT[x.motivo]?x.motivo:"",ini:hhOk(x.ini),fin:hhOk(x.fin),
  titulo:txtHo(x.titulo,200),nota:txtHo(x.nota,2000),saludId:txtHo(x.saludId,40),por:txtHo(x.por,4),quien:txtHo(x.quien,40),creado:txtHo(x.creado||new Date().toISOString(),30),editado:txtHo(x.editado,30)}}
const huellaCp=x=>JSON.stringify([x.tipo,x.desde,x.hasta,x.dias,x.ini,x.fin,x.nota]),huellaCd=x=>JSON.stringify([x.fecha,x.estado,x.motivo,x.ini,x.fin,x.titulo,x.nota,x.saludId]);
LISTAS_EXTRA.push({k:"colPer",base:"_baseCp",hf:huellaCp,ord:(a,b)=>String(a.creado).localeCompare(String(b.creado))},{k:"colDia",base:"_baseCd",hf:huellaCd,ord:(a,b)=>String(a.creado).localeCompare(String(b.creado))});
MIGRAR_EXTRA.push(st=>{st.colPer=(Array.isArray(st.colPer)?st.colPer:[]).filter(x=>x&&typeof x==="object").map(normCp).filter(x=>x.espacio&&x.desde);st.colDia=(Array.isArray(st.colDia)?st.colDia:[]).filter(x=>x&&typeof x==="object").map(normCd).filter(x=>x.espacio&&x.fecha)});
HO_LIS.colPer=normCp;HO_LIS.colDia=normCd;

const colegios=()=>(S.espacios||[]).filter(e=>e.tipo==="colegio"&&!e.archivado);
const ninoDe=e=>(e.personas&&e.personas[0])||String(e.nombre||"").replace(/^(colegio|jard[ií]n)\s+(de\s+)?/i,"").trim()||e.nombre;
const nomCorto=e=>String(ninoDe(e)).split(" ")[0];
const regDia=(id,f)=>(S.colDia||[]).filter(x=>x.espacio===id&&x.fecha===f).sort((a,b)=>String(b.editado||b.creado).localeCompare(String(a.editado||a.creado)));
function estadoCole(e,f){const P=(S.colPer||[]).filter(p=>p.espacio===e.id&&p.desde<=f&&(!p.hasta||p.hasta>=f)),dw=dDe(f).getDay(),R=regDia(e.id,f),fe=typeof festivo==="function"?festivo(f):"";
  const de=t=>P.filter(p=>p.tipo===t&&(t==="vacaciones"||t==="recreativas"||p.dias.includes(dw))).sort((a,b)=>b.desde.localeCompare(a.desde))[0];
  const vac=de("vacaciones"),hor=de("horario"),rec=de("recreativas"),cl=de("clases");
  let tipo=fe?"festivo":vac?"vacaciones":rec?"recreativas":cl||hor?"clases":(dw===0||dw===6)?"finde":"sin";
  const h=hor||cl||rec;return{tipo,fe,per:vac||rec||hor||cl||null,ini:h&&h.ini||"",fin:h&&h.fin||"",R,asumido:tipo==="clases"&&!R.length}}
function lineaEstado(e,f){const s=estadoCole(e,f),r=s.R.find(x=>x.estado!=="especial"),es=s.R.filter(x=>x.estado==="especial");
  const ex=es.map(x=>`⭐ ${esc(x.titulo||"Actividad")}${x.ini?" "+esc(x.ini):""}`).join(" · ");
  if(!r&&es.length)return lineaBase(s).replace(/ <span class="muted">\(se asume que fue\)<\/span>/,"")+" · "+ex;
  if(r)return ex+(ex?" · ":"")+`${CO_EST[r.estado][0]} <b>${CO_EST[r.estado][1]}</b>${r.motivo?" · "+esc(CO_MOT[r.motivo]):""}${r.ini||r.fin?` · ${esc(r.ini||"?")}–${esc(r.fin||"?")}`:""}${r.titulo?" · "+esc(r.titulo):""}${r.nota?` <span class="muted">· ${esc(r.nota.slice(0,80))}</span>`:""}`;
  return lineaBase(s)}
function lineaBase(s){return s.tipo==="festivo"?`🇨🇴 Festivo (${esc(s.fe)}): no hay clases`:s.tipo==="vacaciones"?"🏖️ Vacaciones":s.tipo==="recreativas"?"🎨 Vacaciones recreativas · ¿fue hoy?":s.tipo==="clases"?`📚 Clases${s.ini?` ${esc(s.ini)}–${esc(s.fin||"?")}`:""} <span class="muted">(se asume que fue)</span>`:s.tipo==="finde"?"Fin de semana":`<span class="muted">Sin calendario escolar: ⚙️ para ponerlo</span>`}
function tarjetaCole(f){const C=colegios();if(!C.length)return"";f=f||hoyISO();
  return`<div class="card rsm" id="coIni"><div class="ih"><b>🏫 ${f===hoyISO()?"Hoy en el colegio":"Colegio · "+esc(fechaCorta(f))}</b><span class="sp"></span><a href="#" class="small" id="coIr">ver todo</a></div>
   ${C.map(e=>{const s=estadoCole(e,f),bt=!["festivo","finde","vacaciones"].includes(s.tipo)||s.R.length;
     return`<div class="coln"><div class="small">${typeof avatarN==="function"?avatarN(ninoDe(e),22):""} <b>${esc(nomCorto(e))}</b> · ${s.R.length?lineaBase(s).replace(/ <span class="muted">\(se asume que fue\)<\/span>/,""):lineaEstado(e,f)}</div>${s.R.map(r=>filaCd(r)).join("")}
       <div class="filters cobt">${bt?Object.entries(CO_EST).map(([k,[i,l]])=>`<button class="b s ${s.R.some(r=>r.estado===k)?"p":""}" data-co="${esc(e.id)}|${f}|${k}">${i} ${l}</button>`).join(""):`<button class="b s" data-co="${esc(e.id)}|${f}|especial">⭐ Anotar algo</button>`}</div></div>`}).join("")}</div>`}
function bindCole(root){bindCd(root);(root||document).querySelectorAll("[data-co]").forEach(b=>b.onclick=ev=>{ev.preventDefault();ev.stopPropagation();const [id,f,k]=b.dataset.co.split("|");marcarCole(id,f,k)});
  const ir=(root||document).querySelector("#coIr");if(ir)ir.onclick=ev=>{ev.preventDefault();HO.vista="cole";irModulo("hog")}}
function guardarCd(x){x=normCd(x);tocaHo(x);S.colDia=S.colDia||[];const i=S.colDia.findIndex(y=>y.id===x.id);if(i>=0)S.colDia[i]=x;else S.colDia.push(x);return x}
function crearSaludCole(e,f,nota,motivo){const n=ninoDe(e),abierto=(S.salud||[]).find(r=>["episodio","accidente"].includes(r.tipo)&&r.personas.some(p=>claveF(p)===claveF(n))&&r.fecha<=f&&(!r.fechaFin||r.fechaFin>=masDias(f,-2))&&diasEntre(r.fecha,f)<=21);
  if(abierto){if(!abierto.fechaFin||abierto.fechaFin<f)abierto.fechaFin=f;abierto.editado=new Date().toISOString();return abierto.id}
  const ah=new Date().toISOString(),r={id:uid(),tipo:motivo==="cita"?"cita":"episodio",titulo:(motivo==="cita"?"Cita médica":nota?nota.slice(0,80):"Enfermo")+" (no fue al colegio)",texto:nota||"",fecha:f,hora:"",fechaFin:"",horaFin:"",personas:[n],sintomas:typeof leerSalud==="function"?leerSalud(nota||"").sintomas:[],lugar:"",medico:"",esp:"",estado:"",meds:[],vacunas:[],medidas:{},inc:null,adjuntos:[],enlaces:[],fuentes:[],movs:[],creado:ah,editado:ah,versiones:[]};
  S.salud=S.salud||[];S.salud.push(r);return r.id}
function marcarCole(id,f,k,x0){const e=espDe(id);if(!e)return;const prev=x0||regDia(id,f).find(r=>r.estado===k)||(k!=="especial"?regDia(id,f).find(r=>r.estado!=="especial"):null),s=estadoCole(e,f);
  if(k==="fue"&&!x0){const x=guardarCd({...(prev||{}),espacio:id,fecha:f,estado:"fue",motivo:"",ini:"",fin:""});changed();render();aviso(`✅ ${nomCorto(e)} fue al colegio`);return x}
  const x=normCd({...(prev||{}),espacio:id,fecha:f,estado:k});
  dlg(`${CO_EST[k][0]} ${esc(nomCorto(e))} · ${esc(fechaCorta(f))}`,`
   ${k==="nofue"?`<label>Motivo</label><div class="opc" id="coM">${Object.entries(CO_MOT).map(([m,l])=>`<button class="fchip ${x.motivo===m?"on":"off"}" data-m="${m}">${l}</button>`).join("")}</div>
     <label class="small" id="coSL" ${["enfermo","cita"].includes(x.motivo)?"":"hidden"}><input type="checkbox" id="coS" ${x.saludId?"checked disabled":"checked"}> Anotar en 🩺 Salud de ${esc(nomCorto(e))} ${x.saludId?"(ya está)":"(o sumarlo a su episodio abierto)"}</label>`:""}
   ${k==="horario"?`<div class="grid2"><label>Entró <input type="time" id="coI" value="${esc(x.ini||s.ini)}"></label><label>Salió <input type="time" id="coF" value="${esc(x.fin||s.fin)}"></label></div>
     <details ${x0?"":""}><summary class="small">Varios días con este horario</summary><div class="grid2"><label>Desde <input type="date" id="coD" value="${f}"></label><label>Hasta <input type="date" id="coH" value=""></label></div><p class="small muted">Se guarda como «horario especial» de lunes a viernes (sin festivos) y no hay que marcarlo cada día.</p></details>`:""}
   ${k==="especial"?`<label>Qué <input id="coT" value="${esc(x.titulo)}" placeholder="Izada de bandera, salida pedagógica, presentación…" style="width:100%"></label><div class="grid2"><label>Desde <input type="time" id="coI" value="${esc(x.ini)}"></label><label>Hasta <input type="time" id="coF" value="${esc(x.fin)}"></label></div>`:""}
   <label>Novedad</label><textarea id="coN" rows="3" style="width:100%" placeholder="${k==="nofue"?"Fiebre desde anoche…":"Algo que contar"}">${esc(x.nota)}</textarea>`,
   [...(x0||prev?[["🗑 Borrar","",()=>{cerrar();borrarCd(x.id)}]]:[]),["Cancelar","",cerrar],["Guardar","p",()=>{
     const n=$("#coN").value.trim(),ah=new Date().toISOString();x.nota=n;
     if(k==="nofue"){const on=$("#coM .on");x.motivo=on?on.dataset.m:"otro";if($("#coS")&&$("#coS").checked&&!x.saludId&&["enfermo","cita"].includes(x.motivo))x.saludId=crearSaludCole(e,f,n,x.motivo)}
     if(k==="horario"){x.ini=$("#coI").value;x.fin=$("#coF").value;const h=$("#coH")&&$("#coH").value,d=$("#coD")&&$("#coD").value||f;
       if(h&&h>d){const p=normCp({espacio:id,tipo:"horario",desde:d,hasta:h,dias:[1,2,3,4,5],ini:x.ini,fin:x.fin,nota:n,creado:ah});tocaHo(p);(S.colPer=S.colPer||[]).push(p);changed();cerrar();render();aviso(`🕐 Horario especial ${d} → ${h}`);return}}
     if(k==="especial"){x.titulo=$("#coT").value.trim();x.ini=$("#coI").value;x.fin=$("#coF").value;if(!x.titulo&&!n){alert("Escribe qué pasó");return}}
     guardarCd(x);changed();cerrar();render();aviso(`${CO_EST[k][0]} ${nomCorto(e)} · ${CO_EST[k][1]}`)}]]);
  if($("#coM"))$("#coM").onclick=ev=>{const b=ev.target.closest("[data-m]");if(!b)return;$("#coM").querySelectorAll("[data-m]").forEach(y=>{y.classList.toggle("on",y===b);y.classList.toggle("off",y!==b)});$("#coSL").hidden=!["enfermo","cita"].includes(b.dataset.m)}}
const rangoCd=r=>r.ini&&r.fin?`${r.ini}–${r.fin}`:r.ini?(r.estado==="horario"?"entró "+r.ini:r.ini):r.fin?(r.estado==="horario"?"salió "+r.fin:"hasta "+r.fin):"";
// resumen corto de un registro (para pasar el mouse y para la celda)
const palabras=(t,n)=>{const w=String(t||"").trim().split(/\s+/).filter(Boolean);return w.slice(0,n).join(" ")+(w.length>n?"…":"")};
function resumenCd(r){return`${CO_EST[r.estado][0]} ${r.estado==="especial"?(r.titulo||"Actividad"):CO_EST[r.estado][1]}${r.motivo?" ("+CO_MOT[r.motivo].replace(/^\S+\s/,"")+")":""}${rangoCd(r)?" "+rangoCd(r):""}${r.nota&&r.nota!==r.titulo?" · "+palabras(r.nota,8):""}`}
function filaCd(r,conFecha,conBorrar){const largo=(r.nota||"").length>160;
  return`<div class="cdrow" data-cdr="${esc(r.id)}"><div class="ih"><span class="small">${conFecha?`<b>${esc(fechaCorta(r.fecha))}</b> · `:""}${CO_EST[r.estado][0]} <b>${esc(r.estado==="especial"?(r.titulo||"Actividad especial"):CO_EST[r.estado][1])}</b>${r.motivo?" · "+esc(CO_MOT[r.motivo]):""}${rangoCd(r)?` · <b>${esc(rangoCd(r))}</b>`:""}${r.saludId?" · 🩺":""}</span><span class="sp"></span>
    <button class="b s" data-cde="${esc(r.id)}" title="Editar">✏️</button>${conBorrar?`<button class="b s" data-cdx="${esc(r.id)}" title="Borrar (se puede deshacer)">🗑 Borrar</button>`:""}</div>
   ${r.nota&&r.nota!==r.titulo?`<div class="small">${largo?`<details><summary>${esc(r.nota.slice(0,160))}…</summary>${esc(r.nota.slice(160))}</details>`:esc(r.nota)}</div>`:""}</div>`}
function bindCd(root){if(!(root&&root.id==="dlgB"))(root||document).querySelectorAll("[data-cdr]").forEach(el=>el.onclick=ev=>{if(ev.target.closest("button,a,summary"))return;const r=(S.colDia||[]).find(x=>x.id===el.dataset.cdr);if(r)diaCole(r.espacio,r.fecha)});(root||document).querySelectorAll("[data-cde]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();const r=(S.colDia||[]).find(x=>x.id===b.dataset.cde);if(r)marcarCole(r.espacio,r.fecha,r.estado,r)});
  (root||document).querySelectorAll("[data-cdx]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();borrarCd(b.dataset.cdx)})}
function borrarCd(id){const r=(S.colDia||[]).find(x=>x.id===id);if(!r)return;const copia=structuredClone(r),e=espDe(r.espacio);
  S.colDia=S.colDia.filter(x=>x.id!==id);(S.eliminados=S.eliminados||[]).push({id,fecha:new Date().toISOString()});changed();if(document.querySelector("dialog[open]"))cerrar();render();
  deshacer(`🗑 Borrado: ${e?nomCorto(e)+" · ":""}${resumenCd(copia).slice(0,60)}`,()=>{S.eliminados=(S.eliminados||[]).filter(x=>x.id!==id);const y=normCd({...copia,id:uid(),editado:new Date().toISOString()});(S.colDia=S.colDia||[]).push(y);changed();render()})}
// panel de un día: lo que pasó + botones, sin clics extra
function diaCole(id,f){const e=espDe(id);if(!e)return;const s=estadoCole(e,f);
  dlg(`🏫 ${esc(nomCorto(e))} · ${esc(fechaCorta(f))} ${f.slice(0,4)}`,`<div class="small">${lineaBase(s)}</div>${s.R.map(r=>filaCd(r,false,true)).join("")||'<p class="small muted">Sin novedades ese día.</p>'}
    <div class="filters" style="margin-top:8px">${Object.entries(CO_EST).map(([k,[i,l]])=>`<button class="b s" data-co="${esc(id)}|${f}|${k}">${i} ${l}</button>`).join("")}</div>`,[["Cerrar","p",cerrar]]);
  bindCd($("#dlgB"));$("#dlgB").querySelectorAll("[data-co]").forEach(b=>b.onclick=ev=>{ev.preventDefault();const [i,ff,k]=b.dataset.co.split("|");cerrar();setTimeout(()=>marcarCole(i,ff,k),60)})}
// calendario escolar del niño
function calendarioCole(id){const e=espDe(id);if(!e)return;const P=()=>(S.colPer||[]).filter(p=>p.espacio===id).sort((a,b)=>b.desde.localeCompare(a.desde));
  const pinta=()=>{$("#coPL").innerHTML=P().map(p=>`<div class="ih" style="border-bottom:1px solid var(--line);padding:4px 0"><span>${CO_PER[p.tipo][0]} <b>${CO_PER[p.tipo][1]}</b> · ${esc(fechaCorta(p.desde))}${p.hasta?" → "+esc(fechaCorta(p.hasta))+" "+p.hasta.slice(0,4):" en adelante"}${p.ini?` · ${esc(p.ini)}–${esc(p.fin||"?")}`:""}${["clases","horario"].includes(p.tipo)?" · "+p.dias.map(d=>"DLMXJVS"[d]).join(""):""}${p.nota?` <span class="muted small">· ${esc(p.nota)}</span>`:""}</span><span class="sp"></span><a href="#" data-cpx="${esc(p.id)}">quitar</a></div>`).join("")||'<p class="muted small">Aún no hay periodos. Agrega cuándo hay clases, vacaciones o vacaciones recreativas.</p>';
    $("#coPL").querySelectorAll("[data-cpx]").forEach(a=>a.onclick=ev=>{ev.preventDefault();S.colPer=S.colPer.filter(p=>p.id!==a.dataset.cpx);(S.eliminados=S.eliminados||[]).push({id:a.dataset.cpx,fecha:new Date().toISOString()});changed();pinta()})};
  dlg(`⚙️ Calendario escolar · ${esc(nomCorto(e))}`,`<p class="small">En los periodos de <b>clases</b> se asume que fue (lunes a viernes, en su horario) y solo marcas lo distinto. Los <b>festivos de Colombia</b> nunca cuentan como día de clase. En <b>vacaciones recreativas</b> no se asume nada: marcas los días que fue.</p>
    <div id="coPL"></div><h3>＋ Agregar periodo</h3>
    <div class="opc" id="coPT">${Object.entries(CO_PER).map(([k,[i,l]],j)=>`<button class="fchip ${j?"off":"on"}" data-t="${k}">${i} ${l}</button>`).join("")}</div>
    <div class="grid2"><label>Desde <input type="date" id="coPD" value="${hoyISO()}"></label><label>Hasta <input type="date" id="coPH"></label></div>
    <div id="coPHr" class="grid2"><label>Entrada <input type="time" id="coPI" value="07:00"></label><label>Salida <input type="time" id="coPF" value="14:00"></label></div>
    <div id="coPDi" class="filters">${[1,2,3,4,5,6,0].map(d=>`<label class="small"><input type="checkbox" data-d="${d}" ${d>=1&&d<=5?"checked":""}> ${["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"][d]}</label>`).join("")}</div>
    <input id="coPN" placeholder="Nota (opcional)" style="width:100%"><button class="b s p" id="coPA" style="margin-top:6px">Agregar</button>`,[["Listo","p",()=>{cerrar();render()}]]);
  const tipoSel=()=>$("#coPT .on").dataset.t,vis=()=>{const t=tipoSel();$("#coPHr").hidden=t==="vacaciones";$("#coPDi").hidden=!["clases","horario"].includes(t)};
  $("#coPT").onclick=ev=>{const b=ev.target.closest("[data-t]");if(!b)return;$("#coPT").querySelectorAll("[data-t]").forEach(y=>{y.classList.toggle("on",y===b);y.classList.toggle("off",y!==b)});vis()};
  $("#coPA").onclick=()=>{const t=tipoSel(),d=$("#coPD").value,h=$("#coPH").value;if(!d){alert("Pon desde cuándo");return}if(h&&h<d){alert("«Hasta» es antes de «desde»");return}
    const p=normCp({espacio:id,tipo:t,desde:d,hasta:h,ini:t==="vacaciones"?"":$("#coPI").value,fin:t==="vacaciones"?"":$("#coPF").value,dias:[...document.querySelectorAll("#coPDi [data-d]:checked")].map(c=>+c.dataset.d),nota:$("#coPN").value.trim(),creado:new Date().toISOString()});
    tocaHo(p);(S.colPer=S.colPer||[]).push(p);changed();$("#coPN").value="";pinta()};vis();pinta()}
// vista: 🏫 Colegio (todos los niños) y resumen
let COV={mes:""};
function vColegio(){const C=colegios(),hoy=hoyISO(),mes=COV.mes||hoy.slice(0,7);
  if(!C.length)return`<div class="card"><h2>🏫 Colegio</h2><p>Crea el espacio «Colegio de…» de cada niño en <a href="#" id="coEsp">📂 Espacios</a> y aquí verás la asistencia.</p></div>`;
  const ini=mes+"-01",dias=[];for(let f=ini;f.slice(0,7)===mes;f=masDias(f,1))dias.push(f);
  return tarjetaCole(hoy)+`<div class="filters" style="margin-top:8px"><button class="b s" id="coMA">◀</button><b>${esc(HO_MES[+mes.slice(5)-1]+" "+mes.slice(0,4))}</b><button class="b s" id="coMS">▶</button></div>`+C.map(e=>{
    const D=dias.filter(f=>f<=hoy).map(f=>({f,s:estadoCole(e,f)})),cl=D.filter(x=>x.s.tipo==="clases"||x.s.tipo==="recreativas"&&x.s.R.length),fal=D.filter(x=>x.s.R.some(r=>r.estado==="nofue")),
      ot=D.filter(x=>x.s.R.some(r=>r.estado==="horario")),es=D.filter(x=>x.s.R.some(r=>r.estado==="especial")),rec=D.filter(x=>x.s.tipo==="recreativas"&&x.s.R.some(r=>r.estado!=="nofue"));
    const fila0=x=>x.s.R.map(r=>`<div class="small click" data-cor="${esc(r.id)}">${esc(fechaCorta(x.f))} · ${CO_EST[r.estado][0]} ${esc(CO_EST[r.estado][1])}${r.motivo?" · "+esc(CO_MOT[r.motivo]):""}${r.ini||r.fin?` · ${esc(r.ini||"?")}–${esc(r.fin||"?")}`:""}${r.titulo?" · "+esc(r.titulo):""}${r.nota?` <span class="muted">· ${esc(r.nota.slice(0,90))}</span>`:""}${r.saludId?" · 🩺":""}</div>`).join("");
    return`<div class="card"><div class="ih"><b>${typeof avatarN==="function"?avatarN(ninoDe(e),28):esc(e.ico)} ${esc(ninoDe(e))}</b><span class="sp"></span><button class="b s" data-cocal="${esc(e.id)}">⚙️ Calendario escolar</button></div>
      <div class="small">${cl.length} día${cl.length===1?"":"s"} de clase hasta hoy · ❌ ${fal.length} falla${fal.length===1?"":"s"} · 🕐 ${ot.length} con otro horario · ⭐ ${es.length} actividad${es.length===1?"":"es"}${rec.length?` · 🎨 fue ${rec.length} día${rec.length===1?"":"s"} a recreativas`:""}</div>
      <div class="cocal">${["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"].map(d=>`<span class="coh">${d}</span>`).join("")}${'<span class="cov"></span>'.repeat((dDe(ini).getDay()+6)%7)}${dias.map(f=>{const s=estadoCole(e,f),r=s.R[0],ic=r?CO_EST[r.estado][0]:s.tipo==="festivo"?"🇨🇴":s.tipo==="vacaciones"?"🏖️":s.tipo==="recreativas"?"🎨":s.tipo==="clases"?(f<=hoy?"·":""):"";const tip=[fechaCorta(f)+" · "+({clases:"clases"+(s.ini?` ${s.ini}–${s.fin||"?"}`:""),festivo:"festivo: "+s.fe,vacaciones:"vacaciones",recreativas:"vacaciones recreativas",finde:"fin de semana",sin:"sin calendario"}[s.tipo]||s.tipo),...s.R.map(resumenCd)].join("\n");
        return`<span class="cod ${f===hoy?"hoy":""} ${s.tipo} ${s.R.length?"con":""}" title="${esc(tip)}" data-cod="${esc(e.id)}|${f}"><b>${+f.slice(8)}</b>${s.R.map(r=>CO_EST[r.estado][0]).join("")||ic}${s.R.length?`<small class="cotx">${esc(palabras(s.R.map(r=>r.estado==="especial"?r.titulo||"Actividad":rangoCd(r)?rangoCd(r):r.motivo?CO_MOT[r.motivo].replace(/^\S+\s/,""):CO_EST[r.estado][1]).join(" · "),4))}</small>`:""}</span>`}).join("")}</div>
      <h3 class="small" style="margin:8px 0 2px">🗒️ Agenda de novedades</h3>${dias.filter(f=>estadoCole(e,f).R.length).reverse().flatMap(f=>estadoCole(e,f).R.map(r=>filaCd(r,true))).join("")||'<p class="small muted">Sin novedades este mes.</p>'}</div>`}).join("")}
function bindColegio(){const v=$("#view");bindCole(v);if($("#coEsp"))$("#coEsp").onclick=ev=>{ev.preventDefault();HO.vista="esp";render()};
  const mv=d=>{const m=COV.mes||hoyISO().slice(0,7),dt=new Date(+m.slice(0,4),+m.slice(5)-1+d,1);COV.mes=`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}`;render()};
  if($("#coMA"))$("#coMA").onclick=()=>mv(-1);if($("#coMS"))$("#coMS").onclick=()=>mv(1);
  v.querySelectorAll("[data-cocal]").forEach(b=>b.onclick=()=>calendarioCole(b.dataset.cocal));
  v.querySelectorAll("[data-cor]").forEach(el=>el.onclick=()=>{const r=(S.colDia||[]).find(x=>x.id===el.dataset.cor);if(r)marcarCole(r.espacio,r.fecha,r.estado,r)});
  v.querySelectorAll("[data-cod]").forEach(el=>el.onclick=()=>{const [id,f]=el.dataset.cod.split("|");diaCole(id,f)});bindCd(v)}

// ------------------------------------------------------------------ 🚗 salidas y paseos
function vSalidas(){const L=(typeof visiblesHo==="function"?visiblesHo():S.hogar||[]).filter(x=>x.tipo==="t_paseo"||/^a_(finde|vacas)/.test(x.act||"")).sort((a,b)=>(b.fecha||"").localeCompare(a.fecha||"")||(b.hora||FRANJA_H[b.franja]||"").localeCompare(a.hora||FRANJA_H[a.franja]||""));
  const hoy=hoyISO(),prox=L.filter(x=>!x.hecho&&x.fecha>=hoy).reverse(),hechas=L.filter(x=>x.hecho||x.fecha<hoy);
  return`<div class="filters hocab"><button class="b p" id="saN">🚗 ＋ Salida o paseo</button><span class="small muted">Desde Inicio o Telegram: <code>paseo: Monserrate con los niños ayer en la tarde</code></span></div>
   ${prox.length?`<h3>📌 Próximas</h3>${prox.map(filaHo).join("")}`:""}<h3>🕒 Salidas y paseos</h3>${hechas.map(filaHo).join("")||'<p class="muted">Todavía no hay salidas anotadas.</p>'}`}

// ------------------------------------------------------------------ captura con códigos (Inicio y Telegram)
function quienCole(t){const C=colegios();if(!C.length)return null;const n=normK(t);return C.find(e=>{const k=[ninoDe(e),...(e.personas||[])].map(x=>normK(String(x).split(" ")[0]));return k.some(x=>x&&new RegExp("\\b"+x+"\\b").test(n))})||(C.length===1?C[0]:null)}
function leerCole(t){const m=String(t||"").match(/^\s*(?:🏫|cole(?:gio)?|jard[ií]n)\s*[:：-]?\s*([\s\S]*)$/i);if(!m)return null;const body=m[1].trim(),n=normK(body),e=quienCole(body);
  const r=leerCuando(body.replace(/\b(desde|hace|porque|por)\b[\s\S]*$/i,"").replace(/\banoche\b/gi," "),hoyISO(),{modo:"pasado"}),fecha=r.fecha&&r.fecha<=hoyISO()?r.fecha:hoyISO();
  const hs=[...body.matchAll(/\b([01]?\d|2[0-3])[:.h]([0-5]\d)\b/g)].map(x=>String(x[1]).padStart(2,"0")+":"+x[2]);
  let estado="fue",motivo="",ini="",fin="",titulo="";
  if(/\b(no fue|no vino|falt[oa]|no asisti|se quedo|no lo lleve|no la lleve|no llevamos)\b/.test(n)){estado="nofue";motivo=/fiebre|enferm|grip|tos|vomit|diarre|dolor|malestar|virus|moco/.test(n)?"enfermo":/cita|medic|odont|pediatr|control/.test(n)?"cita":/viaje|viajamos|paseo/.test(n)?"viaje":/paro|no hubo|sin clase|cancelaron/.test(n)?"sinclases":"otro"}
  else if(/\b(entro|llego|lo deje|la deje|salio|lo recogi|la recogi|lo recogimos|recogi|volvio|horario)\b/.test(n)&&hs.length){estado="horario";
    const mi=body.match(/(?:entr[oó]|lleg[oó]|lo dej[eé]|la dej[eé])[^0-9]{0,12}(\d{1,2}[:.h]\d\d)/i),mf=body.match(/(?:sali[oó]|recog\w*|volvi[oó])[^0-9]{0,12}(\d{1,2}[:.h]\d\d)/i);
    const fx=s=>s?s.replace(/[.h]/,":").padStart(5,"0"):"";ini=fx(mi&&mi[1]);fin=fx(mf&&mf[1]);if(!ini&&!fin){if(hs.length>1){ini=hs[0];fin=hs[1]}else fin=hs[0]}}
  else if(/\b(actividad|izada|salida pedagogica|presentacion|evento|disfraz|reunion|entrega de|bazar|feria|dia de)\b/.test(n)){estado="especial";titulo=body.replace(/^\S+\s*/,"").replace(/\b([01]?\d|2[0-3])[:.h][0-5]\d\b/g,"").replace(/\bactividad\b/i,"").replace(/\s+/g," ").trim().slice(0,120);ini=hs[0]||"";fin=hs[1]||""}
  const nota=body.replace(e?new RegExp("^\\s*"+normK(nomCorto(e)).replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b\\s*","i"):/^$/,"").trim();
  return{e,fecha,estado,motivo,ini,fin,titulo,nota:estado==="especial"||/^(s[ií] )?(fue|asisti[oó])[.!]?$/i.test(nota)?"":nota}}
function capturarCole(t){const c=leerCole(t);if(!c)return null;if(!c.e)return{error:"¿De quién? Crea el espacio «Colegio de…» o escribe el nombre del niño."};
  const x=guardarCd({...((c.estado!=="especial"&&regDia(c.e.id,c.fecha).find(r=>r.estado!=="especial"))||{}),espacio:c.e.id,fecha:c.fecha,estado:c.estado,motivo:c.motivo,ini:c.ini,fin:c.fin,titulo:c.titulo,nota:c.nota});
  if(x.estado==="nofue"&&["enfermo","cita"].includes(x.motivo)&&!x.saludId){x.saludId=crearSaludCole(c.e,c.fecha,c.nota,x.motivo)}changed();
  return{x,e:c.e,msg:`🏫 ${nomCorto(c.e)} · ${CO_EST[x.estado][0]} ${CO_EST[x.estado][1]}${x.motivo?" ("+CO_MOT[x.motivo]+")":""}${x.ini||x.fin?` ${x.ini||"?"}–${x.fin||"?"}`:""} · ${x.fecha===hoyISO()?"hoy":fechaCorta(x.fecha)}${x.saludId?" · 🩺 anotado en Salud":""}`}}
function leerPaseoHogar(t){const m=String(t||"").match(/^\s*(🚗|paseo|salida|salimos|fuimos|hogar|casa|🏡)\s*[:：-]\s*([\s\S]+)$/i);if(!m)return null;const paseo=!/^(hogar|casa|🏡)$/i.test(m[1]),body=m[2].trim();
  const futuro=/\b(vamos a|iremos|el proximo|la proxima|manana|pasado manana)\b/.test(normK(body));const r=leerCuando(body,hoyISO(),{modo:futuro?"futuro":"pasado"});
  const ah=/\bahora\b/i.test(body),fecha=r.fecha||hoyISO(),hora=ah?ahoraHM():r.hora||"",franja=hora?"":franjaEn(body);
  const per=typeof personasEn==="function"?personasEn(body).map(f=>f.nombre):[];let titulo=(r.titulo||body).replace(/\b(ahora|ayer|anteayer|hoy|anoche)\b/gi," ").replace(/\b(en|por) la (tarde|noche|manana|mañana)\b/gi," ").replace(/\s+/g," ").trim();
  return{paseo,titulo:titulo.split("\n")[0].slice(0,200)||body.slice(0,200),nota:body.split("\n").slice(1).join("\n"),fecha,hora,franja,personas:per,hecho:fecha<=hoyISO()}}
function capturarPaseoHogar(t){const p=leerPaseoHogar(t);if(!p)return null;const ah=new Date().toISOString();
  const x=normHo({titulo:p.titulo,nota:p.nota,tipo:p.paseo?"t_paseo":(/destap|arregl|daño|dañ[oó]|pint|técnico|gotera|lavadora|nevera/i.test(t)?"t_arreglos":/limpi|aseo|lav[eaó]/i.test(t)?"t_aseo":/compr|mercado/i.test(t)?"t_compras":"t_otro"),fecha:p.fecha,hora:p.hora,franja:p.franja,personas:p.personas,hecho:p.hecho,creado:ah});
  tocaHo(x);S.hogar.push(x);changed();return{x,msg:`${p.paseo?"🚗":"🏡"} ${x.titulo} · ${x.fecha===hoyISO()?"hoy":fechaCorta(x.fecha)}${x.hora?" "+x.hora:x.franja?" · "+FRANJA_TXT[x.franja]:""}`}}

window.addEventListener("load",()=>{
  // Hogar: pestañas 🏫 Colegio y 🚗 Salidas
  const t=$("#tabsH");if(t&&!t.querySelector('[data-th="cole"]')){const c=t.querySelector('[data-th="compras"]');const h='<button data-th="cole">🏫 Colegio</button><button data-th="salidas">🚗 Salidas</button>';if(c)c.insertAdjacentHTML("afterend",h);else t.insertAdjacentHTML("beforeend",h)}
  const vh=vHogar;vHogar=function(){if(HO.vista==="cole"||HO.vista==="salidas"){const v=$("#view");document.querySelectorAll("#tabsH button").forEach(b=>b.classList.toggle("on",b.dataset.th===HO.vista));
      if(HO.vista==="cole"){v.innerHTML=vColegio();bindColegio()}else{v.innerHTML=vSalidas();bindHogar0(v);$("#saN").onclick=()=>editarHo(null,{tipo:"t_paseo",hecho:true,fecha:hoyISO()})}return}return vh.apply(this,arguments)};
  // espacio «Colegio de…»: atajo al calendario y a la asistencia
  const ve=vEspacio;vEspacio=function(e){let h=ve.apply(this,arguments);if(e&&e.tipo==="colegio")h=h.replace('<input id="esQ"',`<div class="card rsm"><div class="small">${lineaEstado(e,hoyISO())}</div><div class="filters">${Object.entries(CO_EST).map(([k,[i,l]])=>`<button class="b s" data-co="${esc(e.id)}|${hoyISO()}|${k}">${i} ${l}</button>`).join("")}<button class="b s" data-cocal="${esc(e.id)}">⚙️ Calendario escolar</button></div></div><input id="esQ"`);return h};
  const be=bindEspacios;bindEspacios=function(){const r=be.apply(this,arguments);bindCole($("#view"));$("#view").querySelectorAll("[data-cocal]").forEach(b=>b.onclick=()=>calendarioCole(b.dataset.cocal));return r};
  // Inicio: tarjeta «Hoy en el colegio» (solo si hay algo que marcar o anotado)
  const vi=window.vInicio;if(typeof vi==="function")window.vInicio=function(){const r=vi.apply(this,arguments);try{if(!S||$("#coIni"))return r;const C=colegios();if(!C.length)return r;const f=hoyISO();
      if(!C.some(e=>{const s=estadoCole(e,f);return s.R.length||["clases","recreativas"].includes(s.tipo)}))return r;const d=document.createElement("div");d.innerHTML=tarjetaCole(f);const v=$("#view"),ref=v.querySelector(".card");if(ref)ref.after(d.firstElementChild);else v.appendChild(d.firstElementChild);bindCole(v)}catch(e){console.warn(e)}return r};
  // agenda: novedades del colegio; festivos atenúan lo repetitivo
  const ir=window.itemsRango;if(typeof ir==="function")window.itemsRango=function(desde,hasta){const L=ir.apply(this,arguments);if(S)for(const x of S.colDia||[]){if(x.fecha<desde||x.fecha>hasta||x.estado==="fue")continue;const e=espDe(x.espacio);if(e)L.push({k:"co",fecha:x.fecha,hora:x.ini||"",x,e})}return L.sort((a,b)=>a.fecha.localeCompare(b.fecha)||(a.hora||"").localeCompare(b.hora||""))};
  const ti=window.tarjetaItem;if(typeof ti==="function")window.tarjetaItem=function(x){if(x&&x.k==="co"){const r=x.x;return`<div class="it click" data-cor2="${esc(r.id)}"><span class="hr2">${esc(r.ini||"")}</span>🏫 <b>${esc(nomCorto(x.e))}</b> · ${CO_EST[r.estado][0]} ${esc(CO_EST[r.estado][1])}${r.motivo?" · "+esc(CO_MOT[r.motivo]):""}${r.titulo?" · "+esc(r.titulo):""}${r.nota?` <span class="small muted">· ${esc(r.nota.slice(0,70))}</span>`:""}</div>`}
    const h=ti.apply(this,arguments);if(x&&((x.k==="d"&&anuladoFestivo(x.e))||(x.k==="cl"&&typeof festivo==="function"&&festivo(x.fecha))))return h.replace(/class="it /,'class="it festno ').replace(/<\/div>$/,` <span class="small">🇨🇴 festivo: no aplica</span></div>`);return h};
  const bd=window.bindDiario;if(typeof bd==="function")window.bindDiario=function(){const r=bd.apply(this,arguments);document.querySelectorAll("#view [data-cor2]").forEach(el=>el.onclick=ev=>{ev.stopPropagation();const x=(S.colDia||[]).find(y=>y.id===el.dataset.cor2);if(x)marcarCole(x.espacio,x.fecha,x.estado,x)});return r};
  // Inicio: tipos 🏫 Colegio, 🚗 Paseo y 🏡 Hogar en la caja de captura
  if(typeof TIPOS_I==="object"){Object.assign(TIPOS_I,{cole:["🏫","Colegio"],paseo:["🚗","Paseo"],hogar:["🏡","Hogar"]})}
  const it=window.interpretar;if(typeof it==="function")window.interpretar=function(t){const f=INI.forzar;
    if(f==="cole"||(!f&&leerCole(t))){const c=leerCole(/^\s*(🏫|cole|colegio|jard)/i.test(t)?t:"cole "+t)||{};const o=it.call(this,t)||{t,personas:[]};return{...o,t,tipo:"cole",fecha:c.fecha||hoyISO(),hora:c.ini||"",titulo:c.e?`${nomCorto(c.e)} · ${CO_EST[c.estado][0]} ${CO_EST[c.estado][1]}${c.motivo?" ("+CO_MOT[c.motivo]+")":""}${c.ini||c.fin?` ${c.ini||"?"}–${c.fin||"?"}`:""}`:"¿de quién? (escribe el nombre)",personas:o.personas||[],_co:c}}
    if(f==="paseo"||f==="hogar"||(!f&&leerPaseoHogar(t))){const p=leerPaseoHogar(/^\s*(🚗|paseo|salida|salimos|fuimos|hogar|casa|🏡)\s*[:：-]/i.test(t)?t:(f==="hogar"?"hogar: ":"paseo: ")+t)||{};const o=it.call(this,t)||{t,personas:[]};
      return{...o,t,tipo:f||(p.paseo?"paseo":"hogar"),fecha:p.fecha||hoyISO(),hora:p.hora||"",titulo:(p.titulo||t)+(p.franja?` · ${FRANJA_TXT[p.franja]}`:""),personas:o.personas||[],_pa:p}}
    const o=it.apply(this,arguments);if(o&&["nota","evento"].includes(o.tipo)&&!o.hora){const fr=franjaEn(t);if(fr){o.franja=fr;o.titulo=o.titulo}}if(o&&/\bahora\b/i.test(t)&&!o.hora&&o.tipo==="nota"){o.fecha=hoyISO();o.hora=ahoraHM()}return o};
  const pv=window.previewI;if(typeof pv==="function")window.previewI=function(){const o=pv.apply(this,arguments);try{if(o&&o.franja&&!o.hora){const b=$("#iqP");if(b)b.insertAdjacentHTML("beforeend",`<div class="small muted">🕒 ${esc(o.fecha===hoyISO()||!o.fecha?"hoy":fechaCorta(o.fecha))} · ${FRANJA_TXT[o.franja]}</div>`)}}catch(e){}return o};
  const gi=window.guardarI;if(typeof gi==="function")window.guardarI=function(abrir){const q=$("#iq");if(!q||INI.busca)return gi.apply(this,arguments);const o=window.interpretar(q.value);
    const fin=msg=>{q.value="";INI.forzar="";if(typeof previewI==="function")window.previewI();aviso(msg);render()};
    if(o&&o.tipo==="cole"){const r=capturarCole(/^\s*(🏫|cole|colegio|jard)/i.test(o.t)?o.t:"cole "+o.t);if(!r)return;if(r.error){alert(r.error);return}fin(r.msg);return}
    if(o&&(o.tipo==="paseo"||o.tipo==="hogar")){const r=capturarPaseoHogar(/^\s*(🚗|paseo|salida|salimos|fuimos|hogar|casa|🏡)\s*[:：-]/i.test(o.t)?o.t:(o.tipo==="hogar"?"hogar: ":"paseo: ")+o.t);if(r){fin(r.msg);if(abrir)setTimeout(()=>editarHo(r.x.id),120)}return}
    const n0=(S.diario||[]).length,res=gi.apply(this,arguments);const e=(S.diario||[]).length>n0?S.diario[S.diario.length-1]:null;
    if(e&&o&&o.franja&&!o.hora&&!e.todoDia){e.hora="";e.franja=o.franja;changed();render()}return res};
  // Telegram y Bandeja: «cole …», «paseo: …»
  if(typeof aBandeja==="function"){const ab=aBandeja;aBandeja=async function(o){const t=String(o&&o.texto||"").trim();if(S&&t&&!(o.files||[]).length){
      if(leerCole(t)){const r=capturarCole(t);if(r&&!r.error){aviso(r.msg);return{id:r.x.id,hogar:true}}}
      if(/^\s*(🚗|paseo|salida|salimos|fuimos)\s*[:：-]/i.test(t)){const r=capturarPaseoHogar(t);if(r){aviso(r.msg);return{id:r.x.id,hogar:true}}}}
    return ab.apply(this,arguments)}}
});
function bindHogar0(v){bindHox(v);v.querySelectorAll("[data-ho]").forEach(el=>el.onclick=ev=>{if(ev.target.closest("input,button,a,img"))return;editarHo(el.dataset.ho)});
  v.querySelectorAll("[data-hok]").forEach(c=>c.onchange=()=>{const x=S.hogar.find(y=>y.id===c.dataset.hok);if(!x)return;marcarHechoHo(x,c.checked);changed();render()});if(typeof llenarMedia==="function")llenarMedia(v)}

// 🗑 borrar una actividad de Hogar con deshacer inmediato
function bindHox(v){(v||document).querySelectorAll("[data-hox]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();const x=(S.hogar||[]).find(y=>y.id===b.dataset.hox);if(!x)return;const copia=structuredClone(x);
  S.hogar=S.hogar.filter(y=>y.id!==x.id);(S.eliminados=S.eliminados||[]).push({id:x.id,fecha:new Date().toISOString()});changed();render();
  deshacer(`🗑 Borrado: ${String(copia.titulo||"actividad").slice(0,50)}`,()=>{S.eliminados=(S.eliminados||[]).filter(y=>y.id!==copia.id);const y=normHo({...copia,id:uid(),editado:new Date().toISOString()});S.hogar.push(y);changed();render()})})}
window.addEventListener("load",()=>{const bh=bindHogar;bindHogar=function(){const r=bh.apply(this,arguments);bindHox($("#view"));return r}});
