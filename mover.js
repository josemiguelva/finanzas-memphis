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
    adjuntos:structuredClone(mvL(o.adjuntos)),enlaces:structuredClone(mvL(o.enlaces)),personas:mvL(o.personas).slice(),extra:[]};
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
    if(c.personas.length&&!/@\[/.test(e.texto))e.texto=[e.texto,c.personas.map(p=>"@["+p+"]").join(" ")].filter(Boolean).join("\n\n");(S.diario=S.diario||[]).push(e);return"d:"+id}
  if(dest==="s"){const r={id,tipo:k==="d"&&/cita|m[eé]dic|doctor|odont|pediatr/i.test(c.titulo+" "+c.texto)?"cita":fut?"cita":"nota",titulo:c.titulo,texto:mvTexto(c,MV_NOM[k]),fecha:c.fecha,hora:c.hora,fechaFin:c.fechaFin,horaFin:c.horaFin,
      personas:c.personas,sintomas:[],lugar:c.lugar,medico:"",esp:"",estado:"",meds:[],vacunas:[],medidas:{},inc:null,adjuntos:c.adjuntos,enlaces:c.enlaces,fuentes:[],movs:[],creado:ah,editado:"",versiones:[]};
    (S.salud=S.salud||[]).push(r);return"s:"+id}
  if(dest==="h"){const o={id,titulo:c.titulo||"Actividad",nota:mvTexto(c,MV_NOM[k]),fecha:c.fecha,hora:c.hora,lugar:c.lugar,personas:c.personas,adjuntos:c.adjuntos,hecho:false,creado:ah};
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
// ---------------------------------------------------------------- 🏷️ etiquetas (en el texto, como #tema)
const ETQ_FIJAS=["familia","trabajo","hogar","personal"];
function etqUsadas(){const n=new Map();const re=/#\[([^\]]{1,40})\]|#([\p{L}\d_]{2,30})/gu;for(const e of (S.diario||[]).slice(-1500)){const t=(e.titulo||"")+" "+(e.texto||"");let m;re.lastIndex=0;while((m=re.exec(t))){const k=(m[1]||m[2]).trim();const c=k.toLowerCase();if(/^\d+$/.test(c))continue;const p=n.get(c)||{k,n:0};p.n++;n.set(c,p)}}
  for(const f of S.fichas||[])if(f.tipo==="tema"){const c=f.nombre.toLowerCase();if(!n.has(c))n.set(c,{k:f.nombre,n:0})}
  for(const k of ETQ_FIJAS)if(!n.has(k))n.set(k,{k,n:0});return[...n.values()].sort((a,b)=>b.n-a.n||a.k.localeCompare(b.k,"es")).slice(0,14)}
const etqRe=k=>new RegExp("(^|\\s)#(\\["+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\]|"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")(?![\\p{L}\\d_])","giu");
const etqTiene=(t,k)=>etqRe(k).test(t);
function etqPoner(X,k,on){let v=X.value;if(on){if(etqTiene(v,k))return;const tag=/^[\p{L}\d_]+$/u.test(k)?"#"+k:"#["+k+"]";v=v.replace(/\s+$/,"");v=(v?v+" ":"")+tag+" "}else{v=v.replace(etqRe(k),"$1").replace(/[ \t]{2,}/g," ").replace(/\s+$/,v.endsWith(" ")?" ":"")}
  X.value=v;X.dispatchEvent(new Event("input",{bubbles:true}))}
function etqFila(){const B=$("#dlgB"),X=$("#deX");if(!B||!X)return;const cu=B.querySelector('.fx-sec[data-fx="contexto"] .fx-cuerpo')||B;if(cu.querySelector(".etqRow"))return;
  const d=document.createElement("div");d.className="etqRow";const pinta=()=>{const t=X.value+" "+(($("#deT")||{}).value||"");
    d.innerHTML=`<div class="small muted" style="margin:6px 0 4px">🏷️ Etiquetas <span class="muted">· se guardan en el texto como #tema</span></div><div class="chips">${etqUsadas().map(o=>`<button type="button" class="fchip ${etqTiene(t,o.k)?"on":"off"}" data-etq="${esc(o.k)}">#${esc(o.k)}</button>`).join("")}<button type="button" class="fchip off" data-etqn="1">＋ otra</button></div>`;
    d.querySelectorAll("[data-etq]").forEach(b=>b.onclick=()=>{const k=b.dataset.etq;etqPoner(X,k,!b.classList.contains("on"));const T=$("#deT");if(T&&b.classList.contains("on")&&etqTiene(T.value,k)){T.value=T.value.replace(etqRe(k),"$1").trim();T.dispatchEvent(new Event("input",{bubbles:true}))}pinta()});
    d.querySelector("[data-etqn]").onclick=()=>{const k=(prompt("Nueva etiqueta (sin #):")||"").replace(/^#/,"").trim().slice(0,40);if(k){etqPoner(X,k,true);pinta()}}};
  pinta();cu.prepend(d);X.addEventListener("input",()=>{clearTimeout(d._t);d._t=setTimeout(pinta,400)})}
window.addEventListener("load",()=>{
  const ed=window.editarD;if(typeof ed==="function")window.editarD=function(id){MV.key="";const r=ed.apply(this,arguments);setTimeout(()=>{try{etqFila();if(typeof id==="string"&&mvBuscar("d:"+id))mvBotonEditor("d:"+id)}catch(e){console.warn(e)}},80);return r};
  const es=window.editarS;if(typeof es==="function")window.editarS=function(id){MV.key="";const r=es.apply(this,arguments);setTimeout(()=>{try{if(typeof id==="string"&&mvBuscar("s:"+id))mvBotonEditor("s:"+id)}catch(e){}},80);return r};
  const eh=window.editarHo;if(typeof eh==="function")window.editarHo=function(id){MV.key="";const r=eh.apply(this,arguments);setTimeout(()=>{try{if(typeof id==="string"&&mvBuscar("h:"+id))mvBotonEditor("h:"+id)}catch(e){}},80);return r};
  // en los menús de clic derecho de cada elemento
  for(const [f,k] of [["accionesD","d"],["accionesS","s"],["accionesHo","h"]]){const o=window[f];if(typeof o!=="function")continue;
    window[f]=function(x){const A=o.apply(this,arguments);try{if(x&&x.id&&!(k==="d"&&x.priv))return[...A,"—",...opcionesMover(k+":"+x.id)]}catch(e){}return A}}});
