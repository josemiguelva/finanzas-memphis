"use strict";
// ================================================================ 📅 SUPERCALENDARIO (dic 2026)
// Un solo calendario (el de la Agenda: Día, Semana, Mes, Año) alimentado por fuentes de cada módulo, con un
// «📅 Calendario» en cada módulo que lo abre filtrado a lo suyo. Solo presentación: lo único que se guarda es en este
// navegador (localStorage) qué fuentes y qué vista prefieres en cada calendario. Nada va a tus datos.
// Fuentes nuevas: Viajes (planes por día) y Medicamentos (los días que dura un tratamiento).
const CAL={mod:null,volver:null,prev:null};
const CAL_SIN_FL={diario:false,eventos:false,google:false,clases:false,proy:false,salud:false,fin:false,venc:false,rec:false,hogar:false,viajes:false,meds:false};
// calendario de cada módulo: qué fuentes (filtros) enciende por defecto, qué clases de elemento deja pasar y qué crea «＋»
const CAL_MODS={
  hog:{nom:"🏠 Calendario de Hogar",mod:"hog",fl:{hogar:true},ks:["ho","es"]},
  sal:{nom:"🩺 Calendario de Salud",mod:"sal",fl:{salud:true,meds:true},ks:["s","md"]},
  fin:{nom:"💰 Calendario de Finanzas",mod:"fin",fl:{fin:true,venc:true,rec:true},ks:["m","v","r"]},
  proy:{nom:"🎯 Calendario de trabajo",mod:"proy",fl:{proy:true,clases:true,hogar:true},ks:["pt","cl","ho"],ho:x=>!!(x.h&&x.h.amb)},
  cur:{nom:"🎓 Calendario de Cursos",mod:"cur",fl:{clases:true},ks:["cl"]},
  bib:{nom:"📚 Calendario de notas y Biblioteca",mod:"bib",fl:{diario:true,venc:true},ks:["d","b"],d:e=>e.tipo==="nota"},
  via:{nom:"✈️ Calendario de Viajes",mod:"via",fl:{viajes:true},ks:["vi"]},
  fam:{nom:"👨‍👩‍👧 Calendario familiar",mod:"hog",fl:{eventos:true,google:true,hogar:true},ks:["d","pa","co","ho","c"],d:e=>esFamCal(e)||!!e._par,ho:x=>!!(x.h&&(!x.h.priv&&!x.h.amb))}};
const esFamCal=e=>/#(familia|\[familia\])(?![\p{L}\d_])/iu.test((e.titulo||"")+" "+(e.texto||""))||(Array.isArray(e.etiquetas)&&e.etiquetas.some(t=>claveF(t)==="familia"));
const calLS=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k)||"null");localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}};

// ---------------------------------------------------------------- abrir / salir
function calAbrir(k){const M=CAL_MODS[k];if(!M)return;if(!CAL.mod)CAL.prev={filtros:Object.assign({},TD.filtros),vista:TD.vista};
  CAL.mod=k;CAL.volver=typeof MOD!=="undefined"&&MOD!=="dia"?MOD:(CAL.volver||M.mod);
  const g=calLS("memphisCal_"+k)||{};TD.filtros=Object.assign({},CAL_SIN_FL,M.fl,g.fl||{});TD.vista=["dia","semana","mes","anio"].includes(g.vista)?g.vista:"semana";
  if(typeof mshCajon==="function")try{mshCajon(false)}catch(e){}
  irModulo("dia")}
function calSalir(){if(!CAL.mod)return;const p=CAL.prev;CAL.mod=null;if(p){TD.filtros=p.filtros;TD.vista=p.vista;try{localStorage.setItem("memphisFiltros",JSON.stringify(TD.filtros))}catch(e){}}CAL.prev=null}
function calGuardarPref(){if(!CAL.mod)return;const M=CAL_MODS[CAL.mod],fl={};for(const k in TD.filtros)if(k in CAL_SIN_FL)fl[k]=!!TD.filtros[k];calLS("memphisCal_"+CAL.mod,{fl,vista:TD.vista})}

// ---------------------------------------------------------------- fuentes nuevas y filtro por módulo
function calViaje(g,f){return{k:"vi",fecha:f,hora:"",g,sigue:f!==g.desde,mini:`<div class="mini vij" data-vij="${esc(g.id)}">✈️ ${esc(String(g.nombre||"Plan").slice(0,34))}</div>`}}
function calMed(r,f){return{k:"md",fecha:f,hora:"",r,mini:`<div class="mini sal" data-s="${esc(r.id)}">💊 ${esc(String(r.titulo||"Medicamento").slice(0,34))}</div>`}}
window.addEventListener("load",()=>{
  const ir=window.itemsRango;if(typeof ir==="function")window.itemsRango=function(desde,hasta){let L=ir.apply(this,arguments);try{if(!S)return L;const f=TD.filtros;
      if(f.viajes)for(const g of S.grupos||[]){if(g.cerrado||!g.desde)continue;const fin=g.hasta||g.desde;if(g.desde>hasta||fin<desde)continue;let d=g.desde<desde?desde:g.desde;let n=0;while(d<=fin&&d<=hasta&&n++<400){L.push(calViaje(g,d));d=masDias(d,1)}}
      if(f.viajes)for(const g of S.grupos||[])for(const p of g.plan||[]){if(p.tipo==="llevar"||!p.fecha||p.fecha<desde||p.fecha>hasta)continue;L.push({k:"vi",fecha:p.fecha,hora:p.hora||"",g,p,mini:`<div class="mini vij" data-vij="${esc(g.id)}">${p.hora?`<span class="hr2">${esc(p.hora)}</span>`:""}${p.hecho?"✅":"📍"} ${esc(String(p.t||"").slice(0,34))}</div>`})}
      if(f.meds!==false&&f.salud!==false)for(const r of S.salud||[]){if(r.tipo!=="medicamento"||!r.fechaFin||r.fechaFin<=r.fecha||r._par)continue;if(r.fecha>hasta||r.fechaFin<desde)continue;
        let d=masDias(r.fecha,1);if(d<desde)d=desde;let n=0;while(d<=r.fechaFin&&d<=hasta&&n++<400){L.push(calMed(r,d));d=masDias(d,1)}}
      const M=CAL.mod&&CAL_MODS[CAL.mod];if(M)L=L.filter(x=>M.ks.includes(x.k)&&(x.k!=="d"||!M.d||M.d(x.e))&&(x.k!=="ho"||!M.ho||M.ho(x)))
      L.sort((a,b)=>a.fecha.localeCompare(b.fecha)||(a.hora||"").localeCompare(b.hora||""))}catch(e){console.warn(e)}return L};
  const ti=window.tarjetaItem;if(typeof ti==="function")window.tarjetaItem=function(x){
    if(x&&x.k==="vi"&&x.p){const g=x.g,p=x.p;return`<div class="it vij click ${p.hecho?"hecha":""}" data-vij="${esc(g.id)}">${p.hora?`<span class="hr">${esc(p.hora)}</span> `:""}${p.hecho?"✅":"📍"} <b>${esc(p.t||"")}</b> <span class="small muted">✈️ ${esc(g.nombre||"Plan")}</span></div>`}
    if(x&&x.k==="vi"){const g=x.g;return`<div class="it vij click" data-vij="${esc(g.id)}">✈️ <b>${esc(g.nombre||"Plan")}</b> <span class="small muted">${esc(fechaCorta(g.desde))}${g.hasta&&g.hasta!==g.desde?" – "+esc(fechaCorta(g.hasta)):""}${x.sigue?" · sigue":""}</span></div>`}
    if(x&&x.k==="md"){const r=x.r;return`<div class="it sal click" data-s="${esc(r.id)}">💊 <b>${esc(r.titulo||"Medicamento")}</b> <span class="small muted">tratamiento hasta ${esc(fechaCorta(r.fechaFin))}${(r.personas||[]).length?" · "+esc(r.personas.join(", ")):""}</span></div>`}
    return ti.apply(this,arguments)};
  // clic en un plan de viaje
  document.addEventListener("click",e=>{const v=e.target.closest("[data-vij]");if(!v||!$("#view").contains(v))return;e.preventDefault();e.stopPropagation();if(typeof VI!=="undefined"){VI.vista="grupo";VI.g=v.dataset.vij}calSalir();irModulo("via")},true);
  // al renderizar: salir si se fue de la Agenda; si no, encabezado del calendario del módulo, chips y colores
  const r=window.render;if(typeof r==="function")window.render=function(){if(CAL.mod&&typeof MOD!=="undefined"&&MOD!=="dia")calSalir();const x=r.apply(this,arguments);try{calDecorar()}catch(e){console.warn(e)}return x};
  setTimeout(calBotones,0)});

// ---------------------------------------------------------------- mes: títulos de lo que no es nota/evento
function calEtq(x){try{if(x.k==="s")return(x.ref?"💉 "+x.ref.v:sIco(x.r.tipo)+" "+x.r.titulo);if(x.k==="ho"||x.k==="es")return(typeof icoHo==="function"&&x.k==="ho"?icoHo(x.h):"🏡")+" "+x.h.titulo;if(x.k==="pt")return"🎯 "+x.t.titulo;
  if(x.k==="cl")return"🎓 "+x.c.nombre;if(x.k==="vi")return(x.p?"📍 "+x.p.t:"✈️ "+(x.g.nombre||"Plan"));if(x.k==="md")return"💊 "+(x.r.titulo||"");if(x.k==="pa")return"🤝 "+(x.e.t||"");if(x.k==="v")return"⏰ "+x.v.titulo;if(x.k==="r")return"🔁 "+x.r.nombre;if(x.k==="c")return"🎂 "+x.p.nombre}catch(e){}return""}
const CAL_CLASE={s:"csal",md:"csal",ho:"chog",es:"chog",pt:"ctra",cl:"ctra",vi:"cvia",pa:"cfam",co:"cfam",v:"cfin",r:"cfin",m:"cfin",c:"cage",b:"cnot"};
function calMesExtra(L,usados){const lib=Math.max(0,3-usados),X=L.filter(x=>x.k!=="d"&&x.k!=="m"&&!(x.k==="vi"&&x.sigue&&lib<2)).slice(0,lib);
  return X.map(x=>`<div class="mt ${CAL_CLASE[x.k]||""}">${x.hora?esc(x.hora)+" ":""}${esc(String(calEtq(x)).slice(0,28))}</div>`).join("")}

// ---------------------------------------------------------------- decorar la Agenda (encabezado, chips, colores)
const CAL_CHIPS=[["hogar","🏠 Hogar",()=>true],["viajes","✈️ Viajes",()=>(S.grupos||[]).length],["meds","💊 Tratamientos",()=>(S.salud||[]).some(r=>r.tipo==="medicamento")]];
function calDecorar(){if(typeof MOD==="undefined"||MOD!=="dia")return;const V=$("#view");if(!V)return;const ch=V.querySelector(".chips");
  if(ch&&!["buscar","fichas","ubi","mapa","galeria","tareas","revision"].includes(TD.vista)){
    // fuentes que faltaban en las fichas (Hogar ya filtraba, pero no tenía ficha)
    for(const [k,l,hay] of CAL_CHIPS){if(ch.querySelector(`[data-fl="${k}"]`)||!hay())continue;const b=document.createElement("button");b.className=`fchip ${TD.filtros[k]!==false&&TD.filtros[k]!==undefined?"on":"off"}`;b.dataset.fl=k;b.textContent=l;
      if(TD.filtros[k]===undefined)TD.filtros[k]=k!=="viajes";b.className=`fchip ${TD.filtros[k]?"on":"off"}`;
      b.onclick=()=>{TD.filtros[k]=!TD.filtros[k];try{if(!CAL.mod)localStorage.setItem("memphisFiltros",JSON.stringify(TD.filtros))}catch(e){}calGuardarPref();render()};ch.appendChild(b)}
    ch.querySelectorAll("[data-fl]").forEach(b=>b.classList.add("src-"+b.dataset.fl))}
  if(TD.vista==="anio")calMarcarAnio(V);
  if(TD.vista==="tareas")calMasAdelanteTareas(V);
  const M=CAL.mod&&CAL_MODS[CAL.mod];document.body.classList.toggle("calMod",!!M);
  if(!M)return;calGuardarPref();
  if(ch){const sirve=new Set(Object.keys(M.fl).concat(CAL.mod==="sal"?["meds"]:[]));ch.querySelectorAll("[data-fl]").forEach(b=>{b.hidden=!sirve.has(b.dataset.fl)});const so=ch.querySelector("#flSolo");if(so)so.hidden=true;
    // los clics en las fichas no deben tocar los filtros personales de la Agenda
    ch.querySelectorAll("[data-fl]").forEach(b=>{if(b.dataset.calb)return;b.dataset.calb="1";b.addEventListener("click",()=>setTimeout(calGuardarPref,0))})}
  if(!V.querySelector(".calBan")){const ban=document.createElement("div");ban.className="calBan";
    const vm=CAL.volver&&document.querySelector(`#mods [data-mod="${CAL.volver}"]`),nomV=vm?vm.textContent.replace(/[\p{Extended_Pictographic}\uFE0F]/gu,"").trim():"";
    ban.innerHTML=`<b>${esc(M.nom)}</b><span class="sp"></span>${CAL.mod==="fam"&&typeof agendaFamiliar==="function"?'<button type="button" class="b s" id="calLista">☰ Lista</button>':""}<button type="button" class="b s" id="calTodo" title="Ver todas las fuentes en la Agenda">Ver todo</button>${nomV?`<button type="button" class="b s" id="calVol">↩ ${esc(nomV)}</button>`:""}`;
    V.prepend(ban);
    $("#calTodo").onclick=()=>{calSalir();render()};const vo=$("#calVol");if(vo)vo.onclick=()=>{const m=CAL.volver;calSalir();irModulo(m)};const li=$("#calLista");if(li)li.onclick=()=>agendaFamiliar()}
  // «＋» crea lo propio del módulo en la fecha que estás viendo
  const nb=$("#dNota");if(nb&&!nb.dataset.calN){nb.dataset.calN="1";nb.addEventListener("click",ev=>{const k=CAL.mod;if(!k)return;if(calNuevo(k,TD.fecha)){ev.stopImmediatePropagation();ev.preventDefault()}},true)}}

// ---------------------------------------------------------------- crear desde el calendario (＋, clic derecho, mantener presionado)
// En el calendario de un módulo se crea directamente lo de ese módulo; en la Agenda general se pregunta qué crear.
function calNuevo(k,f){if(!/^\d{4}-\d\d-\d\d$/.test(f||""))f=hoyISO();
  if(k==="hog"){editarHo(null,{fecha:f,hecho:false});return true}
  if(k==="sal"){editarS(null,{fecha:f,tipo:"cita"});return true}
  if(k==="fam"){editarD(null,{tipo:"evento",fecha:f,texto:"#familia "});return true}
  if(k==="bib"){editarD(null,{tipo:"nota",fecha:f});return true}
  if(k==="via"){calPlanViaje(f);return true}
  if(k==="proy"&&typeof editarTareaU==="function"){editarTareaU(null,{fecha:f,amb:"tra"});return true}
  if(k==="fin"&&typeof editar==="function"){editar(null);setTimeout(()=>{const e=$("#eF");if(e){e.value=f;e.dispatchEvent(new Event("change",{bubbles:true}))}},60);return true}
  return false}
function calOpcionesNuevo(f){const A=[["📝","Nota",()=>editarD(null,{tipo:"nota",fecha:f})],["📅","Evento",()=>editarD(null,{tipo:"evento",fecha:f})],
    ["🩺","Registro de salud",()=>calNuevo("sal",f)],["🏠","Actividad de Hogar",()=>calNuevo("hog",f)]];
  if(typeof editarTareaU==="function")A.push(["☑️","Tarea",()=>editarTareaU(null,{fecha:f})]);
  if(typeof editar==="function")A.push(["💰","Movimiento",()=>calNuevo("fin",f)]);
  if((S.grupos||[]).some(g=>!g.cerrado))A.push(["✈️","Actividad de un viaje",()=>calPlanViaje(f)]);
  let resto=[];try{resto=(typeof accionesDia==="function"?accionesDia(f):[]).filter(a=>!(Array.isArray(a)&&/^Nueva actividad ese día/.test(a[1])))}catch(e){}
  return resto.length?[...A,"—",...resto]:A}
function calPlanViaje(f){const G=(S.grupos||[]).filter(g=>!g.cerrado),cubre=G.filter(g=>g.desde&&g.desde<=f&&(g.hasta||g.desde)>=f);
  if(!G.length){aviso("Primero crea el viaje en ✈️ Viajes");if(typeof irModulo==="function")irModulo("via");return}
  const L=[...cubre,...G.filter(g=>!cubre.includes(g))];
  dlg("✈️ Actividad del viaje",`<label>Viaje</label><select id="cpvG" style="width:100%">${L.map(g=>`<option value="${esc(g.id)}">${esc(g.nombre||"Plan")}${g.desde?" · "+esc(fechaCorta(g.desde))+(g.hasta&&g.hasta!==g.desde?" – "+esc(fechaCorta(g.hasta)):""):""}</option>`).join("")}</select>
    ${cubre.length?"":`<p class="small warn">Ningún viaje cubre el ${esc(fechaCorta(f))}; se añadirá igual al que elijas.</p>`}
    <label>¿Qué harás?</label><input id="cpvT" style="width:100%" placeholder="Visitar el museo, cena, tour…" maxlength="300">
    <div class="row" style="gap:6px;margin-top:6px"><input type="date" id="cpvF" value="${esc(f)}"><input type="time" id="cpvH" step="60"></div>`,
    [["Cancelar","",cerrar],["Añadir al plan","p",()=>{const g=(S.grupos||[]).find(x=>x.id===$("#cpvG").value),t=$("#cpvT").value.trim();if(!g)return;if(!t){aviso("Escribe qué harás");return}
      (g.plan=g.plan||[]).push({id:uid().slice(0,12),t:t.slice(0,300),fecha:$("#cpvF").value||"",hora:$("#cpvH").value||"",hecho:false,tipo:"plan"});g.editado=new Date().toISOString();changed();cerrar();render();aviso("✈️ Añadido al plan de «"+String(g.nombre||"").slice(0,30)+"»")}]]);
  setTimeout(()=>{try{$("#cpvT").focus({preventScroll:true})}catch(e){}},40)}
function calDiaDe(t){if(!t||!t.closest)return"";const md=t.closest(".md[data-ir]");if(md)return md.dataset.ir;const sd=t.closest(".sd");if(sd){const h=sd.querySelector(".sdh[data-ir]");return h?h.dataset.ir:""}return""}
function calMenuDia(target,x,y){if(typeof MOD==="undefined"||MOD!=="dia"||!["semana","mes"].includes(TD.vista))return false;
  let it=null;try{it=typeof itemCtx==="function"?itemCtx(target):null}catch(e){}
  const f=it?(it.k==="dia"?it.id:""):calDiaDe(target);if(!f)return false;
  if(CAL.mod&&calNuevo(CAL.mod,f))return true;
  if(typeof abrirMenu==="function"){abrirMenu(calOpcionesNuevo(f),x,y,"＋ "+(typeof fechaLarga==="function"?fechaLarga(f):f));return true}return false}
window.addEventListener("load",()=>{
  const mp=window.menuPara;if(typeof mp==="function")window.menuPara=function(target,x,y){try{if(calMenuDia(target,x,y))return true}catch(e){console.warn(e)}return mp.apply(this,arguments)};
  // el espacio vacío de una columna de la semana no es un «elemento»: clic derecho y mantener presionado propios
  document.addEventListener("contextmenu",ev=>{const t=ev.target;if(!t.closest||!t.closest("#view .sd")||t.closest(typeof CTX_SEL==="string"?CTX_SEL:"[data-ir]"))return;if(calMenuDia(t,ev.clientX,ev.clientY))ev.preventDefault()});
  let T=null,x0=0,y0=0,ya=0;
  document.addEventListener("touchstart",ev=>{const t=ev.target;clearTimeout(T);if(ev.touches.length!==1||!t.closest||!t.closest("#view .sd")||t.closest(typeof CTX_SEL==="string"?CTX_SEL:"[data-ir]"))return;
    x0=ev.touches[0].clientX;y0=ev.touches[0].clientY;T=setTimeout(()=>{if(calMenuDia(t,x0,y0)){ya=Date.now();try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}}},560)},{passive:true});
  document.addEventListener("touchmove",ev=>{const p=ev.touches[0];if(p&&Math.hypot(p.clientX-x0,p.clientY-y0)>10)clearTimeout(T)},{passive:true});
  document.addEventListener("touchend",()=>clearTimeout(T),{passive:true});
  document.addEventListener("click",ev=>{if(Date.now()-ya<700&&!ev.target.closest("#ctxMenu,#dlg")){ev.preventDefault();ev.stopPropagation()}},true)});

// año: marca los días que tienen algo de cualquier fuente visible (no solo notas)
function calMarcarAnio(V){const y=TD.fecha.slice(0,4);let L=[];try{L=itemsRango(y+"-01-01",y+"-12-31")}catch(e){return}const n={};
  for(const x of L){if(!x.fecha||x.k==="m"||(x.k==="vi"&&x.sigue)||(x.k==="md"))continue;n[x.fecha]=(n[x.fecha]||0)+1}
  V.querySelectorAll(".anio .ad[data-ir]").forEach(a=>{const c=n[a.dataset.ir];if(c&&!a.classList.contains("fuera")){a.classList.add("calHay");a.title=a.title.replace(/ · \d+ en agenda$/,"")+" · "+c+" en agenda"}})}

// ---------------------------------------------------------------- «📅 Calendario» en cada módulo
const CAL_NAV={hog:"#tabsH",sal:"#tabsS",fin:"#tabs",proy:"#tabsP",cur:"#tabsC"};
function calBotones(){for(const [k,sel] of Object.entries(CAL_NAV)){const n=$(sel);if(!n||n.querySelector(".calB"))continue;const b=document.createElement("button");b.type="button";b.className="calB";b.textContent="📅 Calendario";
    b.addEventListener("click",ev=>{ev.stopImmediatePropagation();ev.preventDefault();calAbrir(k)});const md=n.querySelector(".agFamB,.mdOpt,.mshModH");if(md)n.insertBefore(b,md);else n.appendChild(b)}
  // Agenda familiar: ahora abre el calendario familiar (la lista sigue en «☰ Lista»)
  document.querySelectorAll(".agFamB").forEach(b=>{if(b.dataset.calF)return;b.dataset.calF="1";b.addEventListener("click",ev=>{ev.stopImmediatePropagation();ev.preventDefault();calAbrir("fam")},true)});
  // Biblioteca (su lateral propio) y Viajes
  const bn=$("#bmNav .bmNavIn");if(bn&&!bn.querySelector(".calB")){const b=document.createElement("button");b.type="button";b.className="bmI calB";b.textContent="📅 Calendario";b.addEventListener("click",ev=>{ev.stopImmediatePropagation();calAbrir("bib")});const h=bn.querySelector(".mshModH");if(h)bn.insertBefore(b,h);else bn.appendChild(b)}
  const vn=$("#tabsV");if(vn&&typeof MOD!=="undefined"&&MOD==="via"&&!vn.querySelector(".calB")){const b=document.createElement("button");b.type="button";b.className="calB";b.textContent="📅 Calendario";b.addEventListener("click",ev=>{ev.stopImmediatePropagation();ev.preventDefault();calAbrir("via")});const h=vn.querySelector(".mshModH");if(h)vn.insertBefore(b,h);else vn.appendChild(b)}}
window.addEventListener("load",()=>{const r=window.render;if(typeof r==="function")window.render=function(){const x=r.apply(this,arguments);try{calBotones()}catch(e){}return x}});


// ================================================================ 🔁 REPETICIONES FUTURAS: UNA SOLA REGLA PARA TODAS LAS VISTAS
// De cada serie que se repite (Hogar y tareas) se ve solo la PRÓXIMA vez; en las listas, además, solo si cae en los
// próximos HO_HORIZ días. Las vencidas y las de hoy siempre se ven. Las demás quedan en «🔁 Más adelante», plegado.
// No borra nada: solo decide qué se muestra.
const serieHo=x=>x&&(x.act||(x.rep?String(x.titulo||"").trim().toLowerCase():""));
function primeraFuturaHo(hoy){const m=new Map();for(const x of S.hogar||[]){if(x.hecho||!x.fecha||x.fecha<=hoy)continue;const k=serieHo(x);if(!k||!(x.rep||x.act))continue;const p=m.get(k);if(!p||x.fecha<p)m.set(k,x.fecha)}return m}
function esRepLejanaHo(x,hoy,prim,horiz){if(!x||x.hecho||!x.fecha||x.fecha<=hoy)return false;const k=serieHo(x);if(!k||!(x.rep||x.act))return false;
  if(x.fecha>prim.get(k))return true;return horiz?x.fecha>masDias(hoy,horiz):false}
const HZ=()=>typeof HO_HORIZ==="number"?HO_HORIZ:45;
window.addEventListener("load",()=>{
  // listas de tareas (Agenda › Tareas, Inicio)
  const sp=window.supPendientes;if(typeof sp==="function")window.supPendientes=function(){const L=sp.apply(this,arguments);try{const h=hoyISO(),pr=primeraFuturaHo(h),fuera=[],dentro=[];
      for(const x of L)(esRepLejanaHo(x,h,pr,HZ())?fuera:dentro).push(x);window.supLejos=fuera;return dentro}catch(e){console.warn(e);return L}};
  // calendario: las repeticiones (guardadas o «previstas») se ven solo si caen en los próximos HO_HORIZ días;
  // más allá no se muestran (no tiene sentido ver el arbolito de dentro de 2 años). Las vencidas y la de hoy siempre.
  const ir=window.itemsRango;if(typeof ir==="function")window.itemsRango=function(){const L=ir.apply(this,arguments);try{if(!(S.hogar||[]).length)return L;const h=hoyISO(),lim=masDias(h,HZ());
      return L.filter(x=>{if(!((x.k==="ho"||x.k==="es")&&x.h))return true;const rep=!!(x.prev||(x.h.rep||x.h.act)&&serieHo(x.h));return !(rep&&x.fecha>h&&x.fecha>lim)})}catch(e){console.warn(e);return L}}});
function calMasAdelanteTareas(V){const card=V.querySelector("#supCard");if(!card||card.querySelector(".supLejos"))return;const L=(window.supLejos||[]).slice().sort((a,b)=>a.fecha.localeCompare(b.fecha));if(!L.length)return;
  const d=document.createElement("details");d.className="supLejos hoLejos";d.innerHTML=`<summary class="small">🔁 Más adelante <span class="muted">${L.length}</span> · repeticiones que se mostrarán cuando se acerque su fecha</summary>${L.map(x=>typeof filaSuper==="function"?filaSuper(x):`<div>${esc(x.titulo)}</div>`).join("")}`;
  const nt=card.querySelector("input[placeholder^='Nueva tarea']");const ref=nt&&nt.closest("form,div.row,div");if(ref&&ref.parentElement===card)card.insertBefore(d,ref);else card.appendChild(d)}

// ================================================================ 🧵 SEGUIMIENTOS EN SALUD
// Desde una cirugía, hospitalización, accidente, enfermedad o cita: «＋ Agregar seguimiento» crea registros de Salud
// INDEPENDIENTES (se ven solos en Salud y en el calendario) y los liga automáticamente al de origen con un vínculo.
// Plantillas para no escribir todo; tú ajustas o quitas fechas antes de crearlos.
const SEG_PLANT={
  posop:{nom:"Posoperatorio típico",tipo:["cirugia"],L:[["control",8,"Control posoperatorio"],["cita",12,"Retiro de puntos"],["control",30,"Control al mes"],["cita",15,"Fisioterapia (inicio)"]]},
  hosp:{nom:"Después de una hospitalización",tipo:["hospital"],L:[["control",7,"Control tras la salida"],["examen",14,"Exámenes de control"],["cita",30,"Cita con especialista"]]},
  acc:{nom:"Lesión o accidente",tipo:["accidente"],L:[["control",7,"Control de la lesión"],["cita",10,"Fisioterapia (inicio)"],["control",30,"Control al mes"]]},
  enf:{nom:"Enfermedad",tipo:["episodio"],L:[["control",3,"¿Cómo sigue? (revisión)"],["cita",7,"Control médico"]]},
  cita:{nom:"Después de una cita",tipo:["cita","examen"],L:[["examen",7,"Exámenes ordenados"],["cita",30,"Cita de control"]]}};
const SEG_TIPOS=["cita","control","examen","medicamento","cirugia","hospital","nota"];
function seguimientosDe(id){const k="s:"+id;return(S.vinculos||[]).filter(v=>!v.no&&(v.a===k||v.b===k)).map(v=>v.a===k?v.b:v.a).filter(x=>/^s:/.test(x)).map(x=>(S.salud||[]).find(r=>r.id===x.slice(2))).filter(Boolean).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora))}
function lineaSeguimiento(r){const L=seguimientosDe(r.id);const todos=[r,...L].sort((a,b)=>(a.fecha+(a.hora||"")).localeCompare(b.fecha+(b.hora||""))),h=hoyISO();
  return`<div class="segLin" role="list" aria-label="Seguimiento">${todos.map(x=>`<button type="button" role="listitem" class="segP ${x.id===r.id?"madre":""} ${x.fecha<h?"pasado":x.fecha===h?"hoy":""}" data-segs="${esc(x.id)}" title="${esc(sNom(x.tipo))}">${sIco(x.tipo)} <span>${esc(fechaCorta(x.fecha))}</span> ${esc(String(x.titulo||sNom(x.tipo)).slice(0,30))}</button>`).join('<span class="segF" aria-hidden="true">→</span>')}<button type="button" class="segP mas" data-segadd="${esc(r.id)}">＋ Agregar seguimiento</button></div>`}
function nuevoSeguimiento(m,{tipo,titulo,fecha,hora}){const ah=new Date().toISOString(),r=structuredClone(m);
  Object.assign(r,{id:uid(),tipo,titulo:String(titulo||sNom(tipo)).slice(0,300),fecha,hora:hora||"",fechaFin:"",horaFin:"",texto:"",sintomas:[],meds:[],vacunas:[],medidas:{},inc:null,adjuntos:[],enlaces:[],versiones:[],estado:"",fijado:false,creado:ah,editado:""});
  for(const k of ["recs","geo","_par","hito"])delete r[k];
  (S.salud=S.salud||[]).push(r);ligar("s:"+m.id,"s:"+r.id);return r}
function dlgSeguimiento(id){const m=(S.salud||[]).find(r=>r.id===id);if(!m)return;const P=Object.entries(SEG_PLANT).sort((a,b)=>(b[1].tipo.includes(m.tipo)?1:0)-(a[1].tipo.includes(m.tipo)?1:0));
  const fila=(i,t,f,ti)=>`<div class="segRow" data-sr="${i}"><select data-st aria-label="Tipo">${SEG_TIPOS.map(k=>`<option value="${k}" ${k===t?"selected":""}>${sIco(k)} ${esc(sNom(k).split(" /")[0])}</option>`).join("")}</select><input data-sti value="${esc(ti)}" aria-label="Título" placeholder="Título"><input type="date" data-sf value="${esc(f)}" aria-label="Fecha"><input type="time" data-sh aria-label="Hora" step="60"><button type="button" class="b s" data-sx aria-label="Quitar">✕</button></div>`;
  dlg(`🧵 Seguimiento de «${String(m.titulo||sNom(m.tipo)).slice(0,40)}»`,`<p class="small muted" style="margin-top:0">Cada fila se crea como un registro de Salud aparte (lo verás en Salud y en el calendario), ligado a este. Quedan con la misma persona, médico y lugar; luego puedes editar cada uno.</p>
    <div class="small" style="margin:4px 0 6px">Plantillas: ${P.map(([k,p])=>`<button type="button" class="b s" data-segp="${k}">${esc(p.nom)}</button>`).join(" ")}</div>
    <div id="segRows">${fila(0,"control",masDias(m.fecha,8),"Control")}</div><button type="button" class="b s" id="segMas">＋ Otra fila</button>`,
    [["Cancelar","",cerrar],["Crear seguimiento","p",()=>{const R=[...document.querySelectorAll("#segRows .segRow")].map(x=>({tipo:x.querySelector("[data-st]").value,titulo:x.querySelector("[data-sti]").value.trim(),fecha:x.querySelector("[data-sf]").value,hora:x.querySelector("[data-sh]").value}));
      const malas=R.filter(x=>!/^\d{4}-\d{2}-\d{2}$/.test(x.fecha));if(!R.length){aviso("Agrega al menos una fila");return}if(malas.length){aviso("Revisa las fechas: hay filas sin fecha");return}
      const C=R.map(x=>nuevoSeguimiento(m,x));changed();cerrar();render();aviso(`🧵 ${C.length} seguimiento${C.length>1?"s":""} creado${C.length>1?"s":""} y ligado${C.length>1?"s":""}`);if(typeof verS==="function")setTimeout(()=>verS(m.id),50)}]]);
  const box=$("#segRows");let n=1;const bind=()=>box.querySelectorAll("[data-sx]").forEach(b=>b.onclick=()=>b.closest(".segRow").remove());bind();
  $("#segMas").onclick=()=>{box.insertAdjacentHTML("beforeend",fila(n++,"cita",masDias(m.fecha,14),""));bind()};
  document.querySelectorAll("#dlgB [data-segp]").forEach(b=>b.onclick=()=>{const p=SEG_PLANT[b.dataset.segp];box.innerHTML=p.L.slice().sort((a,b)=>a[1]-b[1]).map(([t,d,ti])=>fila(n++,t,masDias(m.fecha,d),ti)).join("");bind()})}
// en «ver» y en «editar» un registro de Salud: la línea de tiempo del seguimiento
window.addEventListener("load",()=>{
  const poner=id=>setTimeout(()=>{const r=(S.salud||[]).find(x=>x.id===id),B=$("#dlgB");if(!r||!B||B.querySelector(".segBox"))return;
      const d=document.createElement("div");d.className="segBox";d.innerHTML=`<div class="small muted" style="margin:6px 0 2px">🧵 Seguimiento</div>${lineaSeguimiento(r)}`;
      const ref=B.querySelector("#relBox");if(ref)ref.before(d);else B.appendChild(d);
      d.querySelectorAll("[data-segs]").forEach(b=>b.onclick=()=>{if(b.dataset.segs===id)return;cerrar();verS(b.dataset.segs)});d.querySelector("[data-segadd]").onclick=()=>dlgSeguimiento(id)},40);
  for(const f of ["verS","editarS"]){const o=window[f];if(typeof o!=="function")continue;window[f]=function(id){const r=o.apply(this,arguments);if(typeof id==="string")poner(id);return r}}});
