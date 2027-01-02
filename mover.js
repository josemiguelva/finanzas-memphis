"use strict";
// ================================================================ ↪ MOVER A… y 🏷️ ETIQUETAS EN CONTEXTO (dic 2026)
// «Mover a…» pasa un registro entre módulos (Nota/Evento ↔ Salud ↔ Hogar, y a una actividad de Viaje) sin perder nada:
// lo común (título, texto, fechas, lugar, personas, adjuntos, enlaces, relaciones) pasa tal cual; lo que el destino no
// tiene se escribe como un bloque con nombre dentro del texto. El original va a la papelera (si su módulo la tiene) y
// siempre hay «Deshacer». No crea campos nuevos: usa los registros normales de cada módulo.
// Etiquetas: no hay campo de etiquetas; se escriben como #tema en el texto. La fila «Etiquetas» de Contexto solo
// facilita ponerlas y quitarlas.
const MV_DEST={d:["📝","Nota o evento"],s:["🩺","Salud"],h:["🏠","Hogar"],v:["✈️","Actividad de un viaje"]};
const mvL=(a)=>Array.isArray(a)?a:[];
function mvComun(k,o){const c={titulo:String(o.titulo||"").trim(),texto:"",fecha:o.fecha||hoyISO(),hora:o.hora||"",fechaFin:o.fechaFin||"",horaFin:o.horaFin||"",lugar:o.lugar||"",
    adjuntos:structuredClone(mvL(o.adjuntos)),enlaces:structuredClone(mvL(o.enlaces)),personas:mvL(o.personas).slice(),etiquetas:mvL(o.etiquetas).slice(),extra:[]};
  if(k==="d"){c.texto=o.texto||"";c.tipoD=o.tipo}
  if(k==="s"){c.texto=o.texto||"";const L=[];const t=STIPOS[o.tipo];L.push("Tipo: "+(t?t[1]:o.tipo));
    if(o.esp)L.push("Especialidad: "+o.esp);if(o.medico)L.push("Médico/a: "+o.medico);if(o.estado)L.push("Estado: "+o.estado);
    if(mvL(o.sintomas).length)L.push("Síntomas: "+o.sintomas.join(", "));
    if(mvL(o.meds).length)L.push("Medicamentos: "+o.meds.map(m=>[m.n||m.nombre,m.dosis,m.frec].filter(Boolean).join(" ")).join("; "));
    if(mvL(o.vacunas).length)L.push("Vacunas: "+o.vacunas.map(v=>[v.n||v.nombre,v.dosis].filter(Boolean).join(" ")).join("; "));
    const md=o.medidas||{},mk=Object.keys(md).filter(x=>md[x]!==""&&md[x]!=null);if(mk.length)L.push("Medidas: "+mk.map(x=>x+" "+md[x]).join(", "));
    if(o.inc&&typeof o.inc==="object")L.push("Incapacidad: "+Object.entries(o.inc).filter(([,v])=>v).map(([a,v])=>a+" "+v).join(", "));
    c.extra=L;c.tipoS=o.tipo}
  if(k==="h"){c.texto=o.nota||"";const L=[];if(mvL(o.subs).length)L.push("Subtareas: "+o.subs.map(s=>(s.hecho?"☑ ":"☐ ")+(s.t||"")).join("; "));
    if(o.costo)L.push("Costo: "+o.costo);if(mvL(o.resp).length)L.push("Responsables: "+o.resp.join(", "));if(o.rep)L.push("Se repetía: cada "+(o.rep.n||1)+" "+({d:"día(s)",s:"semana(s)",m:"mes(es)",a:"año(s)"}[o.rep.u]||o.rep.u));
    if(o.hecho)L.push("Estaba hecha"+(o.hechoEn?" ("+o.hechoEn+")":""));c.extra=L}
  return c}
function mvTexto(c,nom){return c.extra.length?[c.texto,`**Datos de ${nom}:**\n`+c.extra.map(x=>"- "+x).join("\n")].filter(Boolean).join("\n\n"):c.texto}
const MV_NOM={d:"la nota",s:"salud",h:"hogar"};
function mvCrear(dest,c,k){const ah=new Date().toISOString(),id=uid(),fut=c.fecha>hoyISO();
  if(dest==="d"){const e={id,tipo:c.hora||fut||k==="s"&&c.tipoS==="cita"?"evento":"nota",titulo:c.titulo,texto:mvTexto(c,MV_NOM[k]),fecha:c.fecha,hora:c.hora,horaFin:c.horaFin,fechaFin:c.fechaFin,todoDia:false,lugar:c.lugar,
      alertas:[],adjuntos:c.adjuntos,enlaces:c.enlaces,creado:ah,editado:"",fijado:false,versiones:[]};
    if(c.personas.length&&!/@\[/.test(e.texto))e.texto=[e.texto,c.personas.map(p=>"@["+p+"]").join(" ")].filter(Boolean).join("\n\n");if(c.etiquetas.length)e.etiquetas=c.etiquetas.slice();(S.diario=S.diario||[]).push(e);return"d:"+id}
  if(dest==="s"){const r={id,tipo:k==="d"&&/cita|m[eé]dic|doctor|odont|pediatr/i.test(c.titulo+" "+c.texto)?"cita":fut?"cita":"nota",titulo:c.titulo,texto:mvTexto(c,MV_NOM[k]),fecha:c.fecha,hora:c.hora,fechaFin:c.fechaFin,horaFin:c.horaFin,
      personas:c.personas,sintomas:[],lugar:c.lugar,medico:"",esp:"",estado:"",meds:[],vacunas:[],medidas:{},inc:null,adjuntos:c.adjuntos,enlaces:c.enlaces,fuentes:[],movs:[],creado:ah,editado:"",versiones:[]};
    if(c.etiquetas.length)r.etiquetas=c.etiquetas.slice();(S.salud=S.salud||[]).push(r);return"s:"+id}
  if(dest==="h"){const o={id,etiquetas:c.etiquetas.slice(),titulo:c.titulo||"Actividad",nota:mvTexto(c,MV_NOM[k]),fecha:c.fecha,hora:c.hora,lugar:c.lugar,personas:c.personas,adjuntos:c.adjuntos,hecho:false,creado:ah};
    (S.hogar=S.hogar||[]).push(typeof normHo==="function"?normHo(o):o);return"h:"+id}
  return""}
const mvCol={d:"diario",s:"salud",h:"hogar"},mvPap={d:"diario",s:"salud"};
function mvBuscar(key){const [k,id]=[key[0],key.slice(2)];return(S[mvCol[k]]||[]).find(x=>x.id===id)}
function mvAbrir(key){const id=key.slice(2);if(key[0]==="d")editarD(id);else if(key[0]==="s")editarS(id);else if(key[0]==="h")editarHo(id)}
function moverA(key,dest){const k=key[0],o=mvBuscar(key);if(!o||k===dest)return;
  if(typeof verPriv==="function"&&k==="d"&&o.priv){aviso("🔒 Las notas privadas no se mueven");return}
  const c=mvComun(k,o);
  if(dest==="v"){mvAViaje(key,c);return}
  const vin0=structuredClone(S.vinculos||[]),nk=mvCrear(dest,c,k);if(!nk)return;
  const ok="dsh".includes(k)?{d:"d",s:"s",h:"ho"}[k]+":"+o.id:key,nkV=(nk[0]==="h"?"ho":nk[0])+nk.slice(1);
  for(const v of S.vinculos||[]){if(v.a===ok)v.a=nkV;if(v.b===ok)v.b=nkV}
  const ah=new Date().toISOString();if(mvPap[k])aPapelera(mvPap[k],o);S[mvCol[k]]=S[mvCol[k]].filter(x=>x!==o);(S.eliminados=S.eliminados||[]).push({id:o.id,fecha:ah});
  changed();render();
  deshacer(`↪ Movido a ${MV_DEST[dest][1]}`,()=>{const n=mvBuscar(nk);if(n){S[mvCol[nk[0]]]=S[mvCol[nk[0]]].filter(x=>x!==n);(S.eliminados=S.eliminados||[]).push({id:n.id,fecha:new Date().toISOString()})}
    o.editado=new Date().toISOString();S[mvCol[k]].push(o);S.eliminados=S.eliminados.filter(e=>e.id!==o.id);S.vinculos=vin0;
    if(mvPap[k]){const i=(S.papelera||[]).map(p=>p.tipo+"|"+(p.obj||{}).id).lastIndexOf(mvPap[k]+"|"+o.id);if(i>=0)S.papelera.splice(i,1)}
    try{cerrar()}catch(e){}changed();render()});
  setTimeout(()=>mvAbrir(nk),60)}
function mvAViaje(key,c){const G=(S.grupos||[]).filter(g=>!g.cerrado);if(!G.length){aviso("Primero crea el viaje en ✈️ Viajes");return}
  const cubre=G.filter(g=>g.desde&&g.desde<=c.fecha&&(g.hasta||g.desde)>=c.fecha),L=[...cubre,...G.filter(g=>!cubre.includes(g))],resto=!!(c.texto.trim()||c.adjuntos.length||c.enlaces.length||c.extra.length);
  dlg("✈️ Mover a un viaje",`<label>Viaje</label><select id="mvG" style="width:100%">${L.map(g=>`<option value="${esc(g.id)}">${esc(g.nombre||"Plan")}</option>`).join("")}</select>
    <p class="small muted">Se crea una actividad del plan con el título, la fecha y la hora.${resto?" Como el plan de viaje no guarda texto ni adjuntos, el original <b>se conserva</b> donde está para no perder nada.":" El original va a la papelera."}</p>`,
    [["Cancelar","",cerrar],["Mover","p",()=>{const g=(S.grupos||[]).find(x=>x.id===$("#mvG").value);if(!g)return;const p={id:uid().slice(0,12),t:(c.titulo||"Actividad").slice(0,300),fecha:c.fecha||"",hora:c.hora||"",hecho:false,tipo:"plan"};
      (g.plan=g.plan||[]).push(p);g.editado=new Date().toISOString();const k=key[0],o=mvBuscar(key);let quitado=false;
      if(!resto&&o){if(mvPap[k])aPapelera(mvPap[k],o);S[mvCol[k]]=S[mvCol[k]].filter(x=>x!==o);(S.eliminados=S.eliminados||[]).push({id:o.id,fecha:new Date().toISOString()});quitado=true}
      changed();cerrar();render();
      deshacer(`✈️ En el plan de «${String(g.nombre||"").slice(0,30)}»`,()=>{g.plan=(g.plan||[]).filter(x=>x.id!==p.id);g.editado=new Date().toISOString();
        if(quitado&&o){o.editado=new Date().toISOString();S[mvCol[k]].push(o);S.eliminados=S.eliminados.filter(e=>e.id!==o.id);if(mvPap[k]){const i=(S.papelera||[]).map(q=>q.tipo+"|"+(q.obj||{}).id).lastIndexOf(mvPap[k]+"|"+o.id);if(i>=0)S.papelera.splice(i,1)}}changed();render()})}]])}
function opcionesMover(key){return Object.entries(MV_DEST).filter(([d])=>d!==key[0]).map(([d,[i,n]])=>[i,"Mover a "+n,()=>moverA(key,d)])}
// en el editor: «↪ Mover a…» guarda primero (con las validaciones de siempre) y luego mueve
// (en el editor de notas va dentro de «⋯ Más opciones»; en Salud y Hogar, que no tienen ese menú, como botón pequeño)
const MV={key:""};
function mvOpcionesEditor(key){return opcionesMover(key).map(a=>[a[0],a[1],()=>{
    const g=[...document.querySelectorAll("#dlgF button,#dlg footer button")].find(x=>/^Guardar/.test(x.textContent.trim()));if(g)g.click();
    setTimeout(()=>{if($("#dlg").open&&g){aviso("Revisa el formulario: no se pudo guardar");return}if(mvBuscar(key))a[2]()},120)}])}
(window.FXMX=window.FXMX||[]).push(()=>{const B=$("#dlgB"),k=MV.key;return k&&k[0]==="d"&&$("#dlg").open&&B&&B.dataset.fx==="diario"&&typeof ED!=="undefined"&&ED&&ED.id===k.slice(2)&&mvBuscar(k)?["—",...mvOpcionesEditor(k)]:[]});
function mvBotonEditor(key){MV.key=key;if(key[0]==="d")return;const H=$("#dlgH");if(!H||H.querySelector(".mvB"))return;
  const b=document.createElement("button");b.type="button";b.className="b s mvB";b.innerHTML='↪<span class="mvT"> Mover a…</span>';b.title="Mover a otro módulo";b.setAttribute("aria-label","Mover a otro módulo");
  b.onclick=ev=>{ev.preventDefault();const r=b.getBoundingClientRect();abrirMenu(mvOpcionesEditor(key),r.left,r.bottom+4,"↪ Mover a…")};
  const amp=$("#dlgAmp");if(amp&&amp.parentElement===H)H.insertBefore(b,amp);else H.appendChild(b)}
// ---------------------------------------------------------------- 🏷️ etiquetas (campo «etiquetas», propuesta aprobada ene 2027)
// Notas/eventos, Salud, Hogar (y tareas) y Movimientos guardan sus etiquetas en el campo «etiquetas» (como la Biblioteca).
// Las #etiquetas escritas en el texto siguen contando (se suman al mostrar y filtrar); nada se borra del texto salvo que
// quites esa etiqueta. Las notas privadas no usan el campo: ahí la etiqueta va dentro del texto, que queda sellado.
const ETQ_FIJAS=["familia","trabajo","hogar","personal"];
const ETQ_COL={d:{col:"diario",txt:["#deT","#deX"]},s:{col:"salud",txt:["#seT","#seX"]},h:{col:"hogar",txt:["#hoNota"]},m:{col:"mov",txt:["#eCo","#eN"]}};
const ETQ={ed:null,k:"",id:"",antes:null,pend:null};
const etqRe=k=>new RegExp("(^|\\s)#(\\["+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\]|"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![\\p{L}\\d_])","giu");
const etqTiene=(t,k)=>etqRe(k).test(t);
function etqDeTexto(t){return typeof temasDeTexto==="function"?temasDeTexto(t):[...String(t||"").matchAll(/#\[([^\]]{1,60})\]|#([\p{L}\d_]{2,40})/gu)].map(m=>(m[1]||m[2]).trim())}
// todas las etiquetas de un registro (campo + #etiquetas del texto)
function etiquetasReg(x){if(!x)return[];const t=[x.titulo,x.texto,x.nota,x.concepto].filter(Boolean).join(" ");const L=[...(Array.isArray(x.etiquetas)?x.etiquetas:[]),...(x.priv&&x.priv.ct?[]:etqDeTexto(t))];
  const out=[],vis=new Set();for(const e of L){const k=claveF(e);if(k&&!vis.has(k)){vis.add(k);out.push(e)}}return out}
const tieneEtq=(x,k)=>etiquetasReg(x).some(e=>claveF(e)===claveF(k));
function etqPrivada(k,id){if(k!=="d")return false;const c=$("#dePriv");if(c&&c.checked)return true;const e=id&&(S.diario||[]).find(x=>x.id===id);return!!(e&&e.priv)}
function etqQuitarDeTexto(k,tag){for(const sel of ETQ_COL[k].txt){const X=$(sel);if(X&&etqTiene(X.value,tag)){X.value=X.value.replace(etqRe(tag),"$1").replace(/[ \t]{2,}/g," ").trim();X.dispatchEvent(new Event("input",{bubbles:true}))}}}
function etqPonerEnTexto(tag){const X=$("#deX");if(!X||etqTiene(X.value,tag))return;const t=/^[\p{L}\d_]+$/u.test(tag)?"#"+tag:"#["+tag+"]";X.value=X.value.replace(/\s+$/,"")+(X.value.trim()?" ":"")+t+" ";X.dispatchEvent(new Event("input",{bubbles:true}))}
function etqFila(k,id){const D=$("#dlg"),B=D&&D.querySelector("#dlgB");if(!B||B.querySelector(".etqRow")||typeof editorEtq!=="function")return;
  const cu=B.querySelector('.fx-sec[data-fx="contexto"] .fx-cuerpo')||B.querySelector("#relBox")&&B.querySelector("#relBox").parentElement||B;
  const d=document.createElement("div");d.className="etqRow";const rec=id&&(S[ETQ_COL[k].col]||[]).find(x=>x.id===id);
  const txt=()=>etqDeTexto(ETQ_COL[k].txt.map(sel=>($(sel)||{}).value||"").join(" "));
  const pinta=()=>{if(etqPrivada(k,id)){ETQ.ed=null;d.innerHTML=`<div class="small muted" style="margin:6px 0 4px">🏷️ Etiquetas · nota privada: escríbelas en el texto (#familia) para que queden selladas</div><div class="chips">${ETQ_FIJAS.map(t=>`<button type="button" class="fchip off" data-etqt="${esc(t)}">#${esc(t)}</button>`).join("")}</div>`;
      d.querySelectorAll("[data-etqt]").forEach(b=>b.onclick=()=>etqPonerEnTexto(b.dataset.etqt));return}
    d.innerHTML=`<div class="small muted" style="margin:6px 0 4px">🏷️ Etiquetas <a href="#" class="etqAdm small" title="Ver todas, ordenarlas y unir las repetidas">· administrar</a></div><div class="etqHost"></div><div class="chips etqRap">${ETQ_FIJAS.map(t=>`<button type="button" class="fchip off" data-etqf="${esc(t)}">＋ #${esc(t)}</button>`).join("")}</div>`;
    const ad=d.querySelector(".etqAdm");if(ad)ad.onclick=ev=>{ev.preventDefault();abrirEtiquetasAdm()};
    const prev=ETQ.ed&&ETQ.k===k&&ETQ.id===(id||"")?ETQ.ed.estado.p.slice():(rec&&Array.isArray(rec.etiquetas)?rec.etiquetas:[]);
    ETQ.ed=editorEtq(d.querySelector(".etqHost"),{propias:prev,quitadas:[],delTexto:txt,onCambio:()=>{const st=ETQ.ed.estado;if(st.q.length){for(const t of st.q.splice(0))etqQuitarDeTexto(k,t);ETQ.ed.refrescaTexto()}rapidas()}});
    const rapidas=()=>d.querySelectorAll("[data-etqf]").forEach(b=>{const on=ETQ.ed.estado.p.some(e=>claveF(e)===claveF(b.dataset.etqf))||txt().some(e=>claveF(e)===claveF(b.dataset.etqf));b.hidden=on});
    d.querySelectorAll("[data-etqf]").forEach(b=>b.onclick=()=>{const inp=d.querySelector(".ce-in"),add=d.querySelector(".ce-add");if(inp&&add){inp.value=b.dataset.etqf;add.click()}rapidas()});rapidas()};
  ETQ.ed=null;ETQ.k=k;ETQ.id=id||"";ETQ.antes=new Set((S[ETQ_COL[k].col]||[]).map(x=>x.id));pinta();cu.prepend(d);
  for(const sel of ETQ_COL[k].txt){const X=$(sel);if(X)X.addEventListener("input",()=>{clearTimeout(d._t);d._t=setTimeout(()=>{if(ETQ.ed)ETQ.ed.refrescaTexto()},350)})}
  const pv=$("#dePriv");if(pv&&k==="d")pv.addEventListener("change",()=>setTimeout(pinta,0))}
function abrirEtiquetasAdm(){try{cerrar()}catch(e){}if(typeof irModulo==="function")irModulo("bib");if(typeof TB!=="undefined")TB.vista="etiquetas";render()}
// al guardar: se aplica la lista al registro guardado (existente o recién creado)
function etqAlGuardar(){if(!ETQ.k||etqPrivada(ETQ.k,ETQ.id))return;const lista=ETQ.ed?ETQ.ed.get().etiquetas:null;if(!lista)return;const k=ETQ.k,id=ETQ.id,antes=ETQ.antes,col=ETQ_COL[k].col;
  const aplicar=()=>{if($("#dlg").open)return false;const L=S[col]||[];const r=id?L.find(x=>x.id===id):L.filter(x=>!antes.has(x.id)).pop();if(!r)return true;
    const nuevo=typeof normEtiquetas==="function"?normEtiquetas(lista):lista;const viejo=Array.isArray(r.etiquetas)?r.etiquetas:[];
    if(JSON.stringify(nuevo)!==JSON.stringify(viejo)){if(nuevo.length)r.etiquetas=nuevo;else delete r.etiquetas;r.editado=new Date().toISOString();changed();try{render()}catch(e){}}return true};
  setTimeout(()=>{if(!aplicar())setTimeout(aplicar,400)},0)}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#dlgF button,#dlg footer button");if(b&&/^Guardar/.test(b.textContent.trim()))etqAlGuardar()},true);
// sugerencias: también las etiquetas usadas en notas, salud, hogar y movimientos, y las habituales
window.addEventListener("load",()=>{const sg=window.etqSugerencias;if(typeof sg==="function")window.etqSugerencias=function(){const M=new Map(sg.apply(this,arguments));
    for(const col of ["diario","salud","hogar","mov"])for(const x of S[col]||[])for(const e of (Array.isArray(x.etiquetas)?x.etiquetas:[]))M.set(e,(M.get(e)||0)+2);
    for(const e of ETQ_FIJAS)if(![...M.keys()].some(k=>claveF(k)===claveF(e)))M.set(e,0);return[...M.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"es"))}});
window.addEventListener("load",()=>{
  const ed=window.editarD;if(typeof ed==="function")window.editarD=function(id){MV.key="";const r=ed.apply(this,arguments);setTimeout(()=>{try{etqFila("d",typeof id==="string"?id:"");if(typeof id==="string"&&mvBuscar("d:"+id))mvBotonEditor("d:"+id)}catch(e){console.warn(e)}},80);return r};
  const es=window.editarS;if(typeof es==="function")window.editarS=function(id){MV.key="";const r=es.apply(this,arguments);setTimeout(()=>{try{etqFila("s",typeof id==="string"?id:"");if(typeof id==="string"&&mvBuscar("s:"+id))mvBotonEditor("s:"+id)}catch(e){}},80);return r};
  const eh=window.editarHo;if(typeof eh==="function")window.editarHo=function(id){MV.key="";const r=eh.apply(this,arguments);setTimeout(()=>{try{etqFila("h",typeof id==="string"?id:"");if(typeof id==="string"&&mvBuscar("h:"+id))mvBotonEditor("h:"+id)}catch(e){}},80);return r};
  const em=window.editar;if(typeof em==="function")window.editar=function(id){ETQ.k="";const r=em.apply(this,arguments);setTimeout(()=>{try{etqFila("m",typeof id==="string"?id:"")}catch(e){}},80);return r};
  // en los menús de clic derecho de cada elemento
  for(const [f,k] of [["accionesD","d"],["accionesS","s"],["accionesHo","h"]]){const o=window[f];if(typeof o!=="function")continue;
    window[f]=function(x){const A=o.apply(this,arguments);try{if(x&&x.id&&!(k==="d"&&x.priv))return[...A,"—",...opcionesMover(k+":"+x.id)]}catch(e){}return A}}});
