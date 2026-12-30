"use strict";
// =====================================================================================================
// Memphis · 🧹 VISTA LIMPIA (dic 2026). Ordena lo que ya existe para que lo frecuente esté a la vista y lo avanzado quede
// en secciones plegables. No crea ni borra controles, no cambia ids ni datos: solo MUEVE nodos y recuerda (en este equipo)
// qué secciones dejaste abiertas. Se apaga con ?fx=0 (igual que la capa de formularios).
//  · Inicio: «Por atender» primero, luego Hoy; 4 accesos rápidos (el resto en «＋ Más») y los resúmenes en un plegable.
// =====================================================================================================
const VL={pleg:k=>{try{const v=localStorage.getItem("memphisVL_"+k);return v==null?null:v==="1"}catch(e){return null}},
  guarda:(k,abierto)=>{try{localStorage.setItem("memphisVL_"+k,abierto?"1":"0")}catch(e){}},
  activa:()=>typeof FX==="undefined"||FX.activa()};
// details plegable que recuerda su estado; «def» = abierto por defecto
function vlDetalles(clave,titulo,def,cls){const d=document.createElement("details");d.className="vl-det "+(cls||"");const g=VL.pleg(clave);d.open=g==null?def:g;
  d.innerHTML=`<summary><span class="vl-tit">${titulo}</span><span class="vl-chev" aria-hidden="true">▾</span></summary><div class="vl-cuerpo"></div>`;d.addEventListener("toggle",()=>VL.guarda(clave,d.open));return d}

// ---------------------------------------------------------------- 🏠 Inicio
function vlInicio(){const v=$("#view");if(!v||!VL.activa()||v.dataset.vl==="ini")return;const g=v.querySelector(".inig");if(!g)return;v.dataset.vl="ini";
  const cols=[...g.children];const pa=v.querySelector(".inig .card h2")&&[...v.querySelectorAll(".inig .card")].find(c=>/Por atender/.test((c.querySelector("h2")||{}).textContent||""));
  // Dic 2026: primero lo del día (agenda, tareas, clases) y los proyectos; «Por atender» (sobre todo finanzas) va abajo y plegado
  if(pa){const col=pa.parentElement;col.classList.add("vl-pa");const h2=pa.querySelector("h2");const n=pa.querySelectorAll(".vrow").length;
    const d=vlDetalles("iniPA",`Por atender${n?` <span class="small muted">· ${n}</span>`:""}`,false,"card vl-pad");if(h2)h2.remove();const cu=d.querySelector(".vl-cuerpo");[...pa.childNodes].forEach(x=>cu.appendChild(x));pa.replaceWith(d);
    const pj=vlProyectosHoy();if(pj)col.prepend(pj)}
  // accesos: los 4 más usados a la vista, el resto en «＋ Más»
  const acc=v.querySelector(".iacc");if(acc&&!acc.querySelector(".vl-mas")){const pri=new Set(["nota","evento","tarea","gasto"]),otros=[...acc.querySelectorAll("[data-iac]")].filter(b=>!pri.has(b.dataset.iac));
    if(otros.length){const w=document.createElement("span");w.className="vl-otros";w.hidden=VL.pleg("iniAcc")!==true;otros.forEach(b=>w.appendChild(b));
      const m=document.createElement("button");m.type="button";m.className="b s vl-mas";const pinta=()=>{m.textContent=w.hidden?`＋ Más (${otros.length})`:"− Menos";m.setAttribute("aria-expanded",String(!w.hidden))};pinta();
      m.onclick=()=>{w.hidden=!w.hidden;VL.guarda("iniAcc",!w.hidden);pinta()};acc.append(m,w)}}
  // resúmenes por módulo en un plegable (abierto en PC, cerrado en el teléfono, y luego como lo dejes)
  const rcol=cols.find(c=>c.querySelector(".rsm"));if(rcol&&!rcol.querySelector(".vl-det")){const d=vlDetalles("iniRes","Resumen de mis módulos",innerWidth>=1000,"card vl-res");
    const cu=d.querySelector(".vl-cuerpo");[...rcol.childNodes].forEach(n=>cu.appendChild(n));rcol.appendChild(d);const fi=cu.querySelector('[data-imod="fin"]');const fc=fi&&(fi.parentElement===cu?fi:fi.closest(".vl-cuerpo>*"));const chk=cu.querySelector("label:has(#iPort)");if(fc)(chk?chk.before(fc):cu.appendChild(fc))}
  vlAgenda(v);vlModulos(v,g);
  if(!v.querySelector(".vl-pie")){const pie=document.createElement("div");pie.className="vl-pie small muted";pie.innerHTML='<span aria-hidden="true">🛡</span> Datos cifrados en tus equipos · Memphis';g.after(pie)}
  const ac=v.querySelector(".iacc");if(ac)ac.classList.add("vl-tiles");
  // ocultar montos: solo el ícono (el texto queda como ayuda)
  const di=$("#iDisc");if(di&&!di.dataset.vl){di.dataset.vl="1";const t=di.textContent.trim();di.title=t;di.setAttribute("aria-label",t);di.textContent=t.split(" ")[0]}}

// 📅 Mi agenda: la tarjeta «Hoy» con una franja de 7 días (lunes a domingo). Tocar un día muestra su agenda; hoy conserva
// la vista original (agenda, tareas y notas). Plegable y recuerda su estado. Solo lectura: abrir un ítem usa los mismos manejadores.
const VLA={dia:""};
function vlAgenda(v){const a=$("#iVerDia");if(!a)return;const card=a.closest(".card");if(!card||card.dataset.vla)return;card.dataset.vla="1";card.classList.add("vl-agenda");
  const hoy=hoyISO();if(!VLA.dia||VLA.dia<masDias(hoy,-6)||VLA.dia>masDias(hoy,13))VLA.dia=hoy;
  const ih=card.querySelector(".ih"),h2=ih&&ih.querySelector("h2");if(h2)h2.innerHTML=h2.innerHTML.replace(/Hoy\s*$/,"Mi agenda");
  const pleg=VL.pleg("iniAg")===false;const tg=document.createElement("button");tg.type="button";tg.className="vl-agt";tg.setAttribute("aria-expanded",String(!pleg));tg.title="Plegar o desplegar la agenda";
  if(ih)ih.appendChild(tg);const cuerpo=document.createElement("div");cuerpo.className="vl-agc";[...card.childNodes].filter(n=>n!==ih).forEach(n=>cuerpo.appendChild(n));
  const tira=document.createElement("div");tira.className="vl-semana";tira.setAttribute("role","tablist");card.append(tira,cuerpo);
  const otro=document.createElement("div");otro.className="vl-ago";card.appendChild(otro);
  const lun=(()=>{const d=new Date(hoy+"T12:00:00");const k=(d.getDay()+6)%7;return masDias(hoy,-k)})();const DL=["L","M","X","J","V","S","D"];
  const pinta=()=>{const ab=tg.getAttribute("aria-expanded")==="true";tira.hidden=!ab;tg.textContent=(VLA.dia===hoy?"Hoy":fechaCorta(VLA.dia))+(ab?" ▴":" ▾");
    tira.innerHTML=DL.map((l,i)=>{const f=masDias(lun,i),n=itemsDia(f).length;return`<button type="button" role="tab" data-vld="${f}" class="${f===VLA.dia?"on":""}${f===hoy?" hoy":""}" aria-selected="${f===VLA.dia}" title="${esc(fechaLarga(f))}"><span>${l}</span><b>${+f.slice(8)}</b>${n?'<i aria-hidden="true"></i>':""}</button>`}).join("");
    tira.querySelectorAll("[data-vld]").forEach(b=>b.onclick=()=>{VLA.dia=b.dataset.vld;pinta()});
    const esHoy=VLA.dia===hoy;cuerpo.hidden=!ab||!esHoy;otro.hidden=!ab||esHoy;
    if(ab&&!esHoy){const L=itemsDia(VLA.dia);otro.innerHTML=`<div class="small muted" style="margin:6px 0">${esc(fechaLarga(VLA.dia))}</div>`+(L.length?L.map(tarjetaItem).join(""):'<p class="small muted">Nada agendado ese día.</p>')+`<a href="#" class="small" data-vlver>Abrir ese día en el Diario ›</a>`;
      try{bindItems(otro)}catch(e){}const vv=otro.querySelector("[data-vlver]");if(vv)vv.onclick=e=>{e.preventDefault();TD.vista="dia";TD.fecha=VLA.dia;irModulo("dia")}}};
  tg.onclick=()=>{const ab=tg.getAttribute("aria-expanded")!=="true";tg.setAttribute("aria-expanded",String(ab));VL.guarda("iniAg",ab);pinta()};pinta()}
function itemsDia(f){try{return itemsRango(f,f).filter(x=>!(x.k==="d"&&x.e.oculto)&&["d","s","c","cl","pt","ho"].includes(x.k)&&!(x.k==="d"&&x.e.tipo==="nota"))}catch(e){return[]}}
// 🧭 Mis módulos: una tarjeta por módulo con 3 accesos directos a sus pestañas (idea de la propuesta visual).
// Cada acceso abre el módulo y pulsa la pestaña ORIGINAL (mismos manejadores); no hay vistas nuevas ni datos copiados.
const VL_MODS={fin:{nav:"#tabs",at:"t",d:"Movimientos, revisión, recurrentes y análisis.",r:[["mov","Movimientos",()=>""],["rev","Por revisar",()=>{const n=(S.mov||[]).filter(m=>m.revisar).length;return n?String(n):""}],["rec","Recurrentes",()=>{const n=(S.rec||[]).filter(r=>r.activo!==false).length;return n?String(n):""}]]},
  dia:{nav:"#tabsD",at:"tv",d:"Agenda, tareas, personas y lugares.",r:[["dia","Agenda",()=>""],["tareas","Tareas",()=>{try{const n=todasTareas().filter(t=>!t.hecha).length;return n?String(n):""}catch(e){return""}}],["fichas","Personas y lugares",()=>""]]},
  sal:{nav:"#tabsS",at:"ts",d:"Historial, perfiles, síntomas y medicamentos.",r:[["resumen","Resumen",()=>""],["historial","Historial",()=>{const n=(S.salud||[]).length;return n?String(n):""}],["perfiles","Perfiles",()=>""]]},
  bib:{nav:"#tabsB",at:"tb",d:"Notas, libretas, etiquetas y documentos.",r:[["notas","Notas",()=>""],["leer","Por leer",()=>{const n=(S.biblio||[]).filter(b=>b.estado==="por leer").length;return n?String(n):""}],["clasificar","Por clasificar",()=>{try{const n=porClasificar().length;return n?String(n):""}catch(e){return""}}]]},
  hog:{nav:"#tabsH",at:"th",d:"Actividades, compras, inventario y documentos.",r:[["prox","Próximo",()=>""],["compras","Compras",()=>{const n=(S.compras||[]).filter(c=>!c.ok).length;return n?String(n):""}],["casa","Casa",()=>""]]},
  proy:{nav:"#tabsP",at:"tp",d:"Objetivos, tareas, cronograma y archivos.",r:[["lista","Proyectos",()=>{const n=(S.proy||[]).filter(p=>p.estado==="activo").length;return n?n+" activos":""}],["tareas","Mis tareas",()=>{const n=(S.ptar||[]).filter(t=>!["hecho","cancelado"].includes(t.estado)&&t.tipo!=="objetivo").length;return n?String(n):""}],["crono","Cronograma",()=>""]]},
  cur:{nav:"#tabsC",at:"tc",d:"Clases, asistencia y calificaciones.",r:[["cursos","Mis cursos",()=>""],["calendario","Calendario",()=>""],["estudiantes","Estudiantes",()=>""]]},
  via:{nav:"",at:"",d:"Planes, gastos compartidos y recuerdos.",r:[["","Mis planes",()=>{const n=(S.grupos||[]).length;return n?String(n):""}]]}};
function vlIrTab(k,val){irModulo(k);const M=VL_MODS[k];if(!M||!M.nav||!val)return;setTimeout(()=>{const b=document.querySelector(`${M.nav} button[data-${M.at}="${val}"]`);if(b)b.click()},30)}
function vlModulos(v,g){if(v.querySelector(".vl-mods"))return;const nav=$("#mods");if(!nav)return;const B=Object.keys(VL_MODS).map(k=>nav.querySelector(`button[data-mod="${k}"]`)).filter(b=>b&&!b.hidden&&(typeof modoVe!=="function"||modoVe(b.dataset.mod)));
  if(!B.length)return;const d=vlDetalles("iniMods","Mis módulos",innerWidth<1000,"card vl-mods");const gr=document.createElement("div");gr.className="vl-modg";d.querySelector(".vl-cuerpo").appendChild(gr);
  for(const o of B){const k=o.dataset.mod,M=VL_MODS[k];const c=document.createElement("section");c.className="vl-modc";c.dataset.vlmod=k;
    const h=document.createElement("button");h.type="button";h.className="vl-modh";h.title="Abrir "+((o.querySelector(".ml")||o).textContent.trim());
    const ic=o.querySelector(".mi");const i=document.createElement("span");i.className="vl-modi";i.setAttribute("aria-hidden","true");
    if(ic){for(const n of ic.childNodes)i.append(n.cloneNode(true));i.querySelectorAll("[id]").forEach(n=>n.removeAttribute("id"))}else i.textContent=(o.textContent.trim().split(" ")[0]||"");
    const t=document.createElement("b");t.textContent=(o.querySelector(".ml")||o).textContent.trim().replace(/^[^\p{L}]+/u,"");const ch=document.createElement("span");ch.className="vl-chev2";ch.setAttribute("aria-hidden","true");ch.textContent="›";
    h.append(i,t,ch);h.onclick=()=>o.click();c.appendChild(h);
    const L=document.createElement("div");L.className="vl-modr";for(const [val,lab,cnt] of M.r){const r=document.createElement("button");r.type="button";r.className="vl-modrow";let n="";try{n=cnt()}catch(e){}
      r.innerHTML=`<span>${esc(lab)}</span>${n?`<em>${esc(n)}</em>`:""}<span class="vl-chev2" aria-hidden="true">›</span>`;r.onclick=()=>val?vlIrTab(k,val):o.click();L.appendChild(r)}
    c.appendChild(L);const ds=document.createElement("p");ds.className="vl-modd";ds.textContent=M.d;c.appendChild(ds);gr.appendChild(c)}
  const c0=g.firstElementChild;if(c0)c0.appendChild(d);else g.after(d)}

// 🎯 proyectos activos con lo que vence en los próximos 7 días (solo lectura; tocar abre la tarea o el proyecto)
function vlProyectosHoy(){if(typeof modoVe==="function"&&!modoVe("proy"))return null;const hoy=hoyISO(),lim=masDias(hoy,7);
  const T=(S.ptar||[]).filter(t=>t.fin&&t.fin>=hoy&&t.fin<=lim&&!["hecho","cancelado"].includes(t.estado)&&t.tipo!=="objetivo").sort((a,b)=>(a.fin+(a.hora||"")).localeCompare(b.fin+(b.hora||"")));
  const A=(S.proy||[]).filter(p=>p.estado==="activo");if(!T.length&&!A.length)return null;
  const porP=new Map();for(const t of T){if(!porP.has(t.proy))porP.set(t.proy,[]);porP.get(t.proy).push(t)}
  const c=document.createElement("div");c.className="card vl-proy";
  c.innerHTML=`<div class="ih"><h2 style="margin:0">🎯 Proyectos · próximos 7 días</h2><span class="sp"></span><a href="#" class="small" data-vlir="proy">ver todos ›</a></div>
    ${porP.size?[...porP].slice(0,6).map(([pid,L])=>{const p=(S.proy||[]).find(x=>x.id===pid)||{};return`<div class="vl-pj"><a href="#" class="chip" data-vlpr="${esc(pid)}">${esc((typeof nomP==="function"?nomP(p):p.nombre||"").slice(0,30))}</a>${L.slice(0,4).map(t=>`<div class="vrow small click" data-vlpt="${esc(t.id)}"><span style="flex:1">${esc(t.titulo)}</span><span class="muted">${t.fin===hoy?"hoy":esc(fechaCorta(t.fin))}${t.hora?" · "+esc(t.hora):""}</span></div>`).join("")}</div>`}).join("")
      :`<p class="small muted">Nada vence esta semana en tus ${A.length} proyecto${A.length>1?"s":""} activo${A.length>1?"s":""}.</p>`}`;
  c.querySelectorAll("[data-vlpr]").forEach(a=>a.onclick=e=>{e.preventDefault();abrirProyecto(a.dataset.vlpr)});
  c.querySelectorAll("[data-vlpt]").forEach(a=>a.onclick=()=>{if(typeof editarTarea==="function")editarTarea(a.dataset.vlpt)});
  const ir=c.querySelector("[data-vlir]");if(ir)ir.onclick=e=>{e.preventDefault();irModulo("proy")};return c}

// ---------------------------------------------------------------- ✍️ editor de notas y eventos: contexto y privacidad visibles
// Una línea de etiquetas bajo la cabecera refleja los botones existentes (Trabajo/Personal, Compartida, Privada, Fijada,
// Importante). Tocar una etiqueta pulsa el botón original: no hay lógica nueva ni estado propio.
function vlEstadoD(){const B=$("#dlgB"),H=$("#dlgH");if(!B||!H||B.dataset.fx!=="diario"||!VL.activa())return;let w=$("#vlEst");if(!w){w=document.createElement("div");w.id="vlEst";w.className="vl-est";B.prepend(w);
    new MutationObserver(()=>vlPintaEst()).observe(H,{subtree:true,attributes:true,attributeFilter:["class","aria-pressed","data-est"],childList:true,characterData:true})}vlPintaEst();setTimeout(vlPintaEst,250);setTimeout(vlPintaEst,700)}
function vlPintaEst(){const w=$("#vlEst"),H=$("#dlgH");if(!w||!H)return;const it=[];
  const tr=H.querySelector('[data-mkb="trab"]');if(tr)it.push({b:tr,t:tr.classList.contains("on")?"Trabajo":"Personal",c:"ctx",tt:tr.title});
  const co=H.querySelector('[data-mkb="com"]');if(co&&co.classList.contains("on"))it.push({b:co,t:"Compartida",c:"com",tt:co.title});
  for(const b of H.querySelectorAll("#fxHd [data-fx-propio]"))if(b.getAttribute("aria-pressed")==="true"){const l=b.getAttribute("aria-label")||"";it.push({b,t:/rivad/.test(l)?"Privada":/ijad/.test(l)?"Fijada":l,c:"on",tt:l})}
  const hi=$("#hiB");if(hi&&/★/.test(hi.textContent))it.push({b:hi,t:"Importante",c:"on",tt:hi.title});
  w.innerHTML=it.map((x,i)=>`<button type="button" class="vl-chip ${x.c}" data-vle="${i}" title="${esc(x.tt||"")}">${esc(x.t)}</button>`).join("");
  w.querySelectorAll("[data-vle]").forEach(b=>b.onclick=()=>{const x=it[+b.dataset.vle];if(x&&x.b)x.b.click()})}

// ---------------------------------------------------------------- 💸 movimiento: tipo frecuente en un toque
// Cuatro atajos (Gasto · Tarjeta · Ingreso · Transferencia) que solo eligen una opción del selector «Tipo» original
// y disparan su «change»: el selector sigue ahí, con TODOS los tipos, para los casos especiales.
const VL_TIPOS=[["gasto","Gasto","Gasto débito"],["tc","Tarjeta","Compra TC"],["ing","Ingreso","Ingreso otro"],["tr","Transferencia","Transferencia interna"]];
function vlCatTipo(v){const i=typeof tipoInfo==="function"?tipoInfo(v)||{}:{};if(/^Transferencia interna/.test(v))return"tr";if(i.gasto>0&&i.dtc>0)return"tc";if(i.gasto>0)return"gasto";if(i.ingreso>0)return"ing";return""}
function vlTipoF(){const t=$("#eT"),B=$("#dlgB");if(!t||!B||B.dataset.fx!=="fin"||$("#vlTipo")||!VL.activa())return;const c=t.closest(".fx-campo,.grid2>div,.fx-campos>div")||t;
  const w=document.createElement("div");w.id="vlTipo";w.className="fx-seg vl-tipo";w.setAttribute("role","group");w.setAttribute("aria-label","Tipo frecuente");
  w.innerHTML=VL_TIPOS.map(([k,l])=>`<button type="button" data-vlt="${k}">${l}</button>`).join("");c.parentElement.insertBefore(w,c);
  const lab=c.querySelector&&c.querySelector("label");if(lab&&!lab.dataset.vl){lab.dataset.vl="1";lab.textContent="Tipo exacto"}
  const pinta=()=>{const k=vlCatTipo(t.value);w.querySelectorAll("[data-vlt]").forEach(b=>{const on=b.dataset.vlt===k;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))})};
  w.querySelectorAll("[data-vlt]").forEach(b=>b.onclick=()=>{const x=VL_TIPOS.find(y=>y[0]===b.dataset.vlt);if(!x)return;if(vlCatTipo(t.value)===x[0])return;
    if(![...t.options].some(o=>o.value===x[2]))return;t.value=x[2];t.dispatchEvent(new Event("input",{bubbles:true}));t.dispatchEvent(new Event("change",{bubbles:true}));pinta()});
  t.addEventListener("change",pinta);pinta()}

// ---------------------------------------------------------------- 📋 formularios de Salud, Hogar, Biblioteca, Proyectos y Viajes
// Lo esencial queda a la vista; lo demás va en secciones plegables con un resumen de su contenido. Cada sección MUEVE los
// bloques originales (mismos ids, valores y eventos). Una sección se abre sola si tiene datos o si es la principal del tipo
// (p. ej. Medicamentos en un registro de medicamento) y se oculta si todo su contenido está oculto por el tipo elegido.
// Selector con «<»: incluye la etiqueta suelta anterior; con «>»: incluye el texto de ayuda siguiente.
const vlV=id=>{const e=document.getElementById(id);return e?String(e.value||"").trim():""};
const vlN=sel=>{const e=document.querySelector(sel);return e?e.children.length:0};
const vlAdj=()=>{const a=typeof ADJ!=="undefined"&&Array.isArray(ADJ)?ADJ.length:0,e=typeof ENL!=="undefined"&&Array.isArray(ENL)?ENL.length:0;return a+e?[a&&`${a} archivo${a>1?"s":""}`,e&&`${e} enlace${e>1?"s":""}`].filter(Boolean).join(" · "):""};
const vlTipoS=()=>{const b=document.querySelector("#dlgB [data-stp].on");return b?b.dataset.stp:""};
const vlNSubHo=()=>typeof HOE!=="undefined"&&Array.isArray(HOE.subs)?HOE.subs.length:vlN("#hoSubs");
const vlNAdjHo=()=>typeof HOE!=="undefined"&&Array.isArray(HOE.adj)?HOE.adj.length:vlN("#hoAdjL");
const vlNRel=()=>{const b=document.getElementById("relBox");if(!b)return 0;try{if(typeof ligados==="function"&&b.dataset.key)return ligados(b.dataset.key).length}catch(e){}return b.querySelectorAll("[data-desl],.relit,.vit").length};
// Cada grupo: [id, ícono, nombre, selectores, resumen(), abrir-de-entrada(), contador() opcional, llega-tarde opcional].
// contador(): número → insignia con la cantidad; false → sin indicador; sin contador → punto si hay resumen.
// llega-tarde: el bloque se agrega después de abrir el editor (p. ej. «Relacionado con»); se mueve al grupo cuando aparece.
const VL_MAPAS=[
  {ancla:"#seX",clave:"salud",tras:"#seSug",grupos:[
    ["s-medico","personas","Médico y estado",["#seEsp"],()=>[vlV("seEsp"),vlV("seMed")].filter(Boolean).join(" · "),()=>["cita","examen","vacuna","cirugia","hospital"].includes(vlTipoS())],
    ["s-meds","revisar","Medicamentos",["#seMeds"],()=>{const n=vlN("#seMeds");return n?`${n} medicamento${n>1?"s":""}`:""},()=>vlTipoS()==="medicamento"],
    ["s-vac","escudo","Vacunas",["#seVacs"],()=>{const n=vlN("#seVacs");return n?`${n} vacuna${n>1?"s":""}`:""},()=>vlTipoS()==="vacuna"],
    ["s-med","controles","Medidas (talla, peso, presión)",["#seTe"],()=>["seTe","sePe","seTa","sePa"].map(vlV).filter(Boolean).join(" · "),()=>vlTipoS()==="control"],
    ["s-inc","archivo","Incapacidad",["#seId"],()=>vlV("seId")?"Desde "+vlV("seId")+(vlV("seIn")?" · "+vlV("seIn")+" días":""):"",()=>false],
    ["s-lugar","ctx","Lugar",["#seL"],()=>vlV("seL"),()=>false],
    ["s-adj","clip","Fotos, archivos y audio",["#deFo","#adjT","#adjL","#deEnl"],vlAdj,()=>false]]},
  {ancla:"#hoTit",clave:"hogar",tras:"#hoNota",cerrado:true,grupos:[
    ["h-nota","archivo","Nota",["#hoNota"],()=>{const v=vlV("hoNota").trim();return v?v.split("\n")[0].slice(0,90):""},()=>false],
    ["h-lugar","ctx","Ubicación",["#hoLug"],()=>vlV("hoLug"),()=>false],
    ["h-subs","revisar","Subactividades",["#hoSubs<","#hoSubN"],()=>{const n=vlNSubHo();return n?`${n} paso${n>1?"s":""}`:""},()=>false,vlNSubHo],
    ["h-per","personas","Personas",["#qhBox","#hoResp<","#hoPerL","#hoPer","#pfAll"],()=>vlV("hoPer"),()=>false,()=>vlV("hoPer").split(",").filter(x=>x.trim()).length],
    ["h-av","campana","Recordatorio y repetición",["#hoAv","#hoAvP"],()=>{const a=document.getElementById("hoAv");const t=a&&a.selectedIndex>0?a.options[a.selectedIndex].text:"";const r=vlV("hoRepN");return[t,r&&r!=="0"?"se repite":""].filter(Boolean).join(" · ")},()=>false],
    ["h-costo","tarjeta","Costo",["#hoCosto"],()=>vlV("hoCosto")?"$ "+vlV("hoCosto"):"",()=>false],
    ["h-adj","clip","Fotos y archivos",["#hoAdjL<","#hoAdj",".lnkadd"],()=>{const n=vlNAdjHo();return n?`${n} archivo${n>1?"s":""}`:""},()=>false,vlNAdjHo],
    ["h-vin","compartir","Vínculos",["#relBox"],()=>{const n=vlNRel();return n?`${n} relacionado${n>1?"s":""}`:""},()=>vlNRel()>0,vlNRel,true]]},
  {ancla:"#bX",clave:"biblio",tras:"#bSug",cerrado:true,grupos:[
    ["b-org","ctx","Organización y seguimiento",["#bEtq","#bE"],()=>{const c=vlV("bC"),e=document.querySelectorAll("#bEtq .ce-list>*").length,st=vlV("bE");return[c&&"📓 "+c,e&&`${e} etiqueta${e>1?"s":""}`,st].filter(Boolean).join(" · ")},()=>false],
    ["b-adj","clip","Fotos, archivos y audio",["#deFo","#adjT","#adjL","#deEnl"],vlAdj,()=>false]]},
  {ancla:"#pjN",clave:"proyectos",tras:"#pjO",grupos:[
    ["p-equipo","personas","Equipo",["#ps4P<","#pjP>"],()=>{const n=vlV("pjP").split("\n").filter(x=>x.trim()).length;return n?`${n} persona${n>1?"s":""}`:""},()=>false],
    ["p-desc","archivo","Descripción",["#pjD<"],()=>vlV("pjD").slice(0,60),()=>false],
    ["p-mas","controles","Más opciones",["#pjCod","#pjT<","#pjAg","#pjFi"],()=>[vlV("pjCod"),vlV("pjT")&&"#"+vlV("pjT")].filter(Boolean).join(" · "),()=>false]]},
  {ancla:"#cuN",clave:"cursos",tras:"#cuH",cerrado:true,grupos:[
    ["c-doc","personas","Codocentes",["#cuD<"],()=>vlV("cuD"),()=>false,()=>vlV("cuD").split(/[,;]/).filter(x=>x.trim()).length],
    ["c-nota","controles","Calificación",["#cuMx","#cuDe"],()=>vlV("cuMx")?`Sobre ${vlV("cuMx")} · aprueba con ${vlV("cuAp")}`+(+vlV("cuAs")?` · asistencia ${vlV("cuAs")} %`:""):"",()=>false,()=>false],
    ["c-mods","cal","Curso por módulos",["#cuPM","#cuMods"],()=>{const c=document.getElementById("cuPM");if(!c||!c.checked)return"";const n=document.querySelectorAll("#cuMods [data-mn]").length;return n?`${n} módulo${n>1?"s":""}`:"Activado"},()=>false,()=>document.querySelectorAll("#cuMods [data-mn]").length]]},
  {ancla:"#vgN",clave:"viajes",tras:"#vgPn",grupos:[
    ["v-pres","tarjeta","Presupuesto y moneda",["#vgB"],()=>vlV("vgB")?vlV("vgB")+" "+vlV("vgM"):"",()=>false]]}];
function vlHijo(B,sel){const inc=sel.endsWith("<")?"<":sel.endsWith(">")?">":"",q=inc?sel.slice(0,-1):sel;let e=B.querySelector(q);if(!e)return[];while(e&&e.parentElement!==B)e=e.parentElement;if(!e)return[];
  const out=[e];if(inc==="<"){const p=e.previousElementSibling;if(p&&p.tagName==="LABEL"&&!p.querySelector("input,select,textarea,button"))out.unshift(p)}
  if(inc===">"){const n=e.nextElementSibling;if(n&&!n.querySelector("input,select,textarea,button")&&/small|muted/.test(n.className))out.push(n)}return out}
function vlArmarMod(){const B=$("#dlgB");if(!B||!$("#dlg").open||!VL.activa()||B.dataset.vl||B.dataset.fx)return;const M=VL_MAPAS.find(m=>B.querySelector(m.ancla));if(!M)return;
  if(typeof fxHora24==="function")["seH","seHF","hoH"].forEach(i=>fxHora24(document.getElementById(i)));
  {const c=document.getElementById("pjC"),p=c&&c.closest(".g2c")&&c.closest(".g2c").nextElementSibling;if(p&&p.tagName==="P"&&/nombre corto/i.test(p.textContent)){c.title=p.textContent.trim();p.classList.add("fx-oculto")}}
  // Salud: tipo en una fila compacta (deslizable) y «¿De quién?» después de título y fecha, como en los demás formularios
  if(M.clave==="salud"){const tp=B.querySelector(":scope>.seg [data-stp]");const seg=tp&&tp.parentElement;if(seg)seg.classList.add("vl-tipos");
    const ff=$("#seFF"),hs=ff&&ff.previousElementSibling;if(ff&&hs&&!ff.value&&!$("#vlHasta")){const ch=document.createElement("button");ch.type="button";ch.id="vlHasta";ch.className="b s vl-hasta";ch.textContent="＋ Hasta qué día";ch.dataset.para=ff.dataset.para||"";ch.hidden=ff.hidden;
      ff.classList.add("vl-off");hs.classList.add("vl-off");hs.before(ch);ch.onclick=()=>{ff.classList.remove("vl-off");hs.classList.remove("vl-off");ch.remove();ff.focus()}}
    const per=$("#sePer"),lab=per&&per.previousElementSibling,fe=$("#seF")&&vlHijo(B,"#seF")[0];if(per&&fe&&per.parentElement===B){const w=document.createElement("div");w.className="vl-dequien";if(lab&&lab.tagName==="LABEL")w.appendChild(lab);w.appendChild(per);fe.after(w)}}
  const tras=vlHijo(B,M.tras)[0];if(!tras)return;B.dataset.vl=M.clave;$("#dlg").classList.add("fx","vl-mod");
  const cont=document.createElement("div");cont.className="fx-secs vl-secs";tras.after(cont);const secs=[];
  for(const [id,ico,nombre,sels,res,pri,cnt,tarde] of M.grupos){const nodos=[...new Set(sels.flatMap(x=>vlHijo(B,x)))].filter(n=>n!==cont&&!n.contains(cont)&&!n.classList.contains("fx-sec"));if(!nodos.length&&!tarde)continue;
    const sec=FX.seccion({id,ico,nombre});sec.classList.add("vl-msec");cont.appendChild(sec);FX.mover(nodos,sec.querySelector(".fx-cuerpo"));secs.push({sec,nodos,res,pri,cnt,sels:tarde?sels:null})}
  const act=(primera)=>{for(const x of secs){let r="",n;try{r=x.res()||""}catch(e){}try{n=x.cnt?x.cnt():undefined}catch(e){}
      const ind=typeof n==="number"&&n>0?`<span class="fx-cnt" aria-label="${n}">${n}</span>`:n===undefined&&r?'<span class="fx-dot" aria-hidden="true"></span>':"";
      FX.resumen(x.sec,r||"Opcional",ind);
      x.sec.hidden=!x.nodos.length||x.nodos.every(n=>n.hidden||n.tagName==="DATALIST");if(primera||(x.sels&&x.nodos.length&&!x.visto)){if(x.sels&&x.nodos.length)x.visto=true;let p=false;try{p=x.pri()}catch(e){}if((r&&!M.cerrado)||p)x.sec.open=true}}};
  // bloques que llegan después (se buscan como hijos directos del formulario y se mueven a su grupo sin clonarlos)
  const tard=secs.filter(x=>x.sels);if(tard.length)new MutationObserver(()=>{for(const x of tard){const nn=[...new Set(x.sels.flatMap(q=>vlHijo(B,q)))].filter(n=>!n.closest(".vl-secs"));if(!nn.length)continue;
      FX.mover(nn,x.sec.querySelector(".fx-cuerpo"));x.nodos.push(...nn);prog()}}).observe(B,{childList:true});
  let t;function prog(){clearTimeout(t);t=setTimeout(()=>act(false),120)}act(true);B.addEventListener("input",prog);B.addEventListener("change",prog);
  B.querySelectorAll("[data-stp]").forEach(b=>b.addEventListener("click",()=>setTimeout(()=>{act(false);for(const x of secs){let p=false;try{p=x.pri()}catch(e){}if(p&&!x.sec.hidden)x.sec.open=true}},30)));
  new MutationObserver(prog).observe(cont,{subtree:true,childList:true,attributes:true,attributeFilter:["hidden"]});
  B.addEventListener("invalid",e=>{const s=e.target.closest&&e.target.closest("details.fx-sec");if(s)s.open=true},true)}

// ---------------------------------------------------------------- 📎 al adjuntar: ¿qué es y cómo se llama?
// Tras sacar una foto o subir un archivo aparece una tarjeta pequeña (no bloquea): en Finanzas, «¿Qué es?» (Factura,
// Foto del producto, Garantía…) y en todos, renombrar si el nombre es genérico (IMG_1234, captura…). Solo cambia
// a.nombre y a.tipoDoc, campos que ya existen; el archivo cifrado no se toca.
function vlAdjCtx(){try{return typeof ADJCTX==="function"&&ADJCTX?ADJCTX():movDlg()}catch(e){return{}}}
function vlPreguntarAdj(nuevos){const L=$("#adjL");if(!L||!nuevos.length)return;const fin=$("#adjT")&&$("#adjT").tagName==="SELECT";
  const gen=a=>typeof esGenerico==="function"?esGenerico(a.original):/^(img|image|photo|foto|captura|screenshot|scan|dsc|pxl|whatsapp)/i.test(a.original||"");
  const P=nuevos.filter(a=>a.tipo==="archivo"&&(fin||gen(a)));if(!P.length)return;
  let box=$("#vlAdjQ");if(!box){box=document.createElement("div");box.id="vlAdjQ";L.before(box)}
  for(const a of P){const ext=(String(a.nombre).match(/\.[A-Za-z0-9]{1,5}$/)||[""])[0],base=String(a.nombre).slice(0,a.nombre.length-ext.length);
    const tit=($("#deT")&&$("#deT").value.trim())||($("#bT")&&$("#bT").value.trim())||($("#seT")&&$("#seT").value.trim())||"";
    const c=document.createElement("div");c.className="vl-adjq";c.innerHTML=`<div class="vl-adjq-h"><span>${/^image\//.test(a.mime)?"📷":"📎"} ${esc(a.original||"Archivo")}</span><button type="button" class="vl-adjq-x" aria-label="Cerrar" title="Dejarlo así">✕</button></div>
      ${fin?`<div class="small muted">¿Qué es?</div><div class="vl-adjq-t">${DOCT.map(d=>`<button type="button" data-td="${esc(d)}" class="${d===a.tipoDoc?"on":""}">${esc(d)}</button>`).join("")}</div>`:""}
      <label class="small muted">Nombre${gen(a)?" (el de la cámara es genérico)":""}</label><div class="vl-adjq-n"><input value="${esc(gen(a)&&tit?(()=>{const sf=typeof sufijoAdj==="function"?sufijoAdj(tit):tit;return base.includes(sf)?base:base.replace(/^(\d{4}-\d{2}-\d{2}(?:_\d{4})?)-.*$/,"$1-"+sf)})():base)}" placeholder="Describe el archivo" autocomplete="off"><span class="small muted">${esc(ext)}</span><button type="button" class="b s vl-adjq-ok">Listo</button></div>`;
    box.appendChild(c);const inp=c.querySelector("input");let editado=gen(a)&&!!tit;
    inp.oninput=()=>{editado=true};
    const aplicar=()=>{const v=inp.value.trim().replace(/[\\/:*?"<>|]+/g,"-").slice(0,120);if(editado&&v)a.nombre=v+ext;else{try{a.nombre=nombreAdj(vlAdjCtx(),a)}catch(e){}}
      if(typeof unicosAdj==="function")unicosAdj(ADJ);pintaAdj()};
    c.querySelectorAll("[data-td]").forEach(b=>b.onclick=()=>{a.tipoDoc=b.dataset.td;c.querySelectorAll("[data-td]").forEach(x=>x.classList.toggle("on",x===b));
      if(!editado){try{const n=nombreAdj(vlAdjCtx(),a);a.nombre=n;const e2=(n.match(/\.[A-Za-z0-9]{1,5}$/)||[""])[0];inp.value=n.slice(0,n.length-e2.length)}catch(e){}}pintaAdj()});
    c.querySelector(".vl-adjq-ok").onclick=()=>{aplicar();c.remove()};inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();aplicar();c.remove()}};
    c.querySelector(".vl-adjq-x").onclick=()=>c.remove()}
  const tab=box.closest("[data-e5p]");if(tab&&tab.hidden){const b=document.querySelector(`#ed5T [data-e5="${tab.dataset.e5p}"]`);if(b)b.click()}
  const s=box.closest("details");if(s)s.open=true;setTimeout(()=>box.scrollIntoView({block:"nearest"}),50)}

window.addEventListener("load",()=>{
  const aa=window.adjuntarArchivos;if(typeof aa==="function")window.adjuntarArchivos=async function(){const antes=new Set((typeof ADJ!=="undefined"?ADJ:[]).map(a=>a.sha||a.url));const r=await aa.apply(this,arguments);
    try{if(VL.activa())vlPreguntarAdj((ADJ||[]).filter(a=>a.tipo==="archivo"&&!antes.has(a.sha)))}catch(e){console.warn("adjuntos",e)}return r};
  for(const f of ["editarS","editarHo","editarB","editarProyecto","editarGrupo","editarCurso"]){const o=window[f];if(typeof o!=="function")continue;
    window[f]=function(){const r=o.apply(this,arguments);setTimeout(()=>{try{vlArmarMod()}catch(e){console.warn("vista limpia "+f,e)}},260);return r}}
  const ev=window.evolucionS;if(typeof ev==="function")window.evolucionS=function(){const r=ev.apply(this,arguments);try{if(VL.activa()&&typeof fxHora24==="function")fxHora24($("#evH"))}catch(e){}return r};
  const dl=window.dlg;if(typeof dl==="function")window.dlg=function(){const B=$("#dlgB");if(B)delete B.dataset.vl;const d=$("#dlg");if(d)d.classList.remove("vl-mod");return dl.apply(this,arguments)};
  const em=window.editar;if(typeof em==="function")window.editar=function(){const r=em.apply(this,arguments);setTimeout(()=>{try{vlTipoF()}catch(e){console.warn("vista limpia movimiento",e)}},120);return r};
  const ed=window.editarD;if(typeof ed==="function")window.editarD=function(){const r=ed.apply(this,arguments);setTimeout(()=>{try{vlEstadoD()}catch(e){console.warn("vista limpia editor",e)}},160);return r};
  const vi=window.vInicioG;if(typeof vi==="function")window.vInicioG=function(){const r=vi.apply(this,arguments);try{const v=$("#view");if(v)delete v.dataset.vl;vlInicio()}catch(e){console.warn("vista limpia inicio",e)}return r};
});
