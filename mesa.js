// =====================================================================================================
// Memphis · 📚 BIBLIOTECA UNIFICADA + 🗂 MESA DE TRABAJO (solo presentación)
// Una navegación lateral común para toda la Biblioteca y dos modos de trabajo sobre el MISMO estado:
//  · Biblioteca: consulta amplia; el lector o el editor se abren al lado cuando eliges algo.
//  · Mesa de trabajo: lista + lector/editor siempre a la vista.
// No crea datos, campos ni colecciones. Reubica y llama a lo que ya existe: las pestañas originales de #tabsB
// (se pulsan por código, así corren sus mismos manejadores), vNotasU/irSecNU/abrirNU/nuevaNU, vTodoB/lectorB/
// verB/editarB, moverNU/aColeccionB… Preferencias solo locales (localStorage): modo, secciones plegadas y
// «vista clásica» para volver a la presentación anterior.
// =====================================================================================================
"use strict";
const BM={modo:(()=>{try{return localStorage.getItem("memphisBibModo")==="mesa"?"mesa":"bib"}catch(e){return"bib"}})(),
  on:(()=>{try{return localStorage.getItem("memphisBibShell")!=="0"}catch(e){return true}})(),lect:""};
const bmLS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
const bmPleg=k=>bmLS("memphisBmPleg_"+k)==="1";
function bmActiva(){return BM.on&&typeof MOD!=="undefined"&&MOD==="bib"&&typeof S!=="undefined"&&!!S&&typeof TB!=="undefined"}
const BM_PRIM=[["todo","📚","Todo"],["notas","🗒️","Notas"],["ref","🔬","Referencias"],["leer","📖","Por leer"],["colecciones","📓","Libretas"],["boveda","🗂️","Bóveda"],["tareas","☑️","Tareas"]];
const BM_TABS_PROPIOS=new Set(["todo","notas","leer","colecciones","boveda","etiquetas"]);
// sección activa, deducida del estado que ya existe (TB y NU); no hay un estado nuevo de navegación
function bmSec(){if(TB.vista==="notas"&&typeof NU!=="undefined"){if(NU.sec==="tareas")return"tareas";if(NU.sec==="lib")return NU.lib===NU_PLANT?"plantillas":"lib:"+NU.lib;if(NU.sec==="etq")return"etq:"+NU.etq;
    if(["fijadas","recientes","sinlib"].includes(NU.sec))return NU.sec;return"notas"}
  if(TB.vista==="todo"&&TB.tipo==="referencia")return"ref";return TB.vista}
function bmTitulo(){const s=bmSec();const p=BM_PRIM.find(x=>x[0]===s);if(p)return p[2];
  if(s.startsWith("lib:"))return"📓 "+s.slice(4).split("/").join(" › ");if(s.startsWith("etq:"))return"#"+s.slice(4);
  const m={fijadas:"Fijadas",recientes:"Recientes",sinlib:"Sin libreta",plantillas:"Plantillas",etiquetas:"Etiquetas"};if(m[s])return m[s];
  const b=document.querySelector(`#tabsB [data-tb="${CSS.escape(s)}"]`);return b?b.textContent.trim():"Biblioteca"}
const bmBloq=x=>!!(x&&(x.priv||(typeof bloqB==="function"&&bloqB(x))));
// ---------------------------------------------------------------- navegación lateral común
function bmNavHtml(){const s=bmSec(),B=S.biblio||[],N=typeof notasU==="function"?notasU():B;
  const it=(k,ic,l,n,extra="")=>`<button type="button" class="bmI${s===k?" on":""}" data-bm="${esc(k)}"${s===k?' aria-current="page"':""} ${extra}><span class="bmIc" aria-hidden="true">${ic}</span><span class="bmL">${esc(l)}</span>${n?`<i>${n}</i>`:""}</button>`;
  const cnt={todo:B.length,notas:N.filter(x=>clsNU(x)==="notas"&&!(x.coleccion||"").startsWith(NU_PLANT)).length,ref:B.filter(x=>x.tipo==="referencia").length,leer:B.filter(x=>x.estado==="por leer").length,
    boveda:B.filter(x=>x.tipo==="documento").length,tareas:(()=>{try{return tareasNU().filter(t=>!t.hecha).length}catch(e){return 0}})()};
  const LB=typeof libretasU==="function"?libretasU():[];cnt.colecciones=LB.filter(l=>!l.niv).length;
  const E={};for(const x of N){if(bmBloq(x))continue;for(const e of etiquetasDe(x))E[e]=(E[e]||0)+1}const ets=Object.entries(E).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"es"));
  const grupo=(k,tit,n,cuerpo,extra="")=>{const pl=bmPleg(k);return`<div class="bmG"><div class="bmGh"><button type="button" class="bmPl" data-bmpl="${k}" aria-expanded="${!pl}">${pl?"▸":"▾"} ${tit}${n?` <i>${n}</i>`:""}</button>${extra}</div>${pl?"":`<div class="bmGc">${cuerpo}</div>`}</div>`};
  const libs=LB.map(l=>`<div class="bmLi" style="--niv:${l.niv||0}">${it("lib:"+l.k,l.k===NU_PLANT?"📋":l.niv?"↳":"📓",l.nom,l.n,`data-bmlib="${esc(l.k)}"`)}<button type="button" class="bmE" data-bmle="${esc(l.k)}" title="Renombrar o mover «${esc(l.k)}»" aria-label="Renombrar o mover ${esc(l.k)}">✎</button></div>`).join("")||`<p class="small muted bmVac">Escribe una libreta en cualquier nota para crearla.</p>`;
  const etq=ets.slice(0,60).map(([e,n])=>`<div class="bmLi">${it("etq:"+e,"#",e,n)}<button type="button" class="bmE" data-bmee="${esc(e)}" title="Renombrar o unir #${esc(e)}" aria-label="Renombrar o unir ${esc(e)}">✎</button></div>`).join("")
    +`${ets.length>60?`<p class="small muted bmVac">… y ${ets.length-60} más</p>`:""}${it("etiquetas","🏷️","Administrar etiquetas","")}`;
  const extra=[...document.querySelectorAll("#tabsB button[data-tb]")].filter(b=>!BM_TABS_PROPIOS.has(b.dataset.tb)).map(b=>it(b.dataset.tb,({clasificar:"📥",importantes:"⭐"})[b.dataset.tb]||"•",b.textContent.trim().replace(/\s*\d+$/,""),(b.querySelector(".chip")||{}).textContent||""));
  const inf=$("#infBtnB")?it("_informe","📑","Informe de actividades",""):"";
  const plant=N.some(x=>x.coleccion===NU_PLANT);
  const mas=it("fijadas","📌","Fijadas",N.filter(x=>x.fijado).length)+it("recientes","🕒","Recientes","")+it("sinlib","📄","Sin libreta",N.filter(x=>!x.coleccion&&clsNU(x)==="notas").length,'data-bmlib=""')
    +(plant?it("plantillas","📋","Plantillas",N.filter(x=>x.coleccion===NU_PLANT).length):"")+extra.join("")+inf
    +it("_papelera","🗑️","Papelera","")+(typeof elegirExporteWA==="function"?it("_wa","💬","Importar chat de WhatsApp",""):"")+it("_clasica","↩️","Vista clásica de la Biblioteca","");
  // en Notas, la sub-navegación es el lateral ORIGINAL de Notas (#nuS), que se coloca aquí: mismos botones, arrastre y edición
  const enNotas=TB.vista==="notas"&&!!$("#nuS");
  const prim=`<div class="bmPrim">${BM_PRIM.filter(([k])=>!(enNotas&&k==="tareas")).map(([k,ic,l])=>it(k,ic,l,cnt[k]||"")).join("")}</div>`;
  const modo=`<div class="bmModoN"><div class="bmGh"><span class="bmPl">Ver como</span></div>${[["bib","📚","Biblioteca"],["mesa","🗂️","Mesa de trabajo"]].map(([k,ic,l])=>`<button type="button" class="bmI${BM.modo===k?" on":""}" data-bmmodo="${k}" aria-pressed="${BM.modo===k}"><span class="bmIc" aria-hidden="true">${ic}</span><span class="bmL">${l}</span></button>`).join("")}</div>`;
  if(enNotas)return prim+modo+`<div class="bmSubN"><div class="bmGh"><span class="bmPl">En Notas</span></div><div id="bmSlotN"></div></div>`+`<div class="bmG"><div class="bmGc">${it("colecciones","📓","Libretas (tarjetas)","")}${extra.join("")}${inf}${it("_clasica","↩️","Vista clásica de la Biblioteca","")}</div></div>`;
  return`${prim}${modo}
   ${grupo("lib","Libretas",LB.length,libs,`<button type="button" class="b s bmMasL" id="bmLibN" title="Nueva libreta" aria-label="Nueva libreta">＋</button>`)}
   ${grupo("etq","Etiquetas",ets.length,etq)}
   ${grupo("mas","Más","",mas)}`}
function bmBindNav(nav){
  nav.querySelectorAll("[data-bm]").forEach(b=>b.onclick=()=>{const k=b.dataset.bm,i=k.indexOf(":");if(i>0)bmIr(k.slice(0,i),k.slice(i+1));else bmIr(k)});
  nav.querySelectorAll("[data-bmmodo]").forEach(b=>b.onclick=()=>{bmModo(b.dataset.bmmodo);document.body.classList.remove("bmNavAb")});
  nav.querySelectorAll("[data-bmpl]").forEach(b=>b.onclick=()=>{const k=b.dataset.bmpl;bmLS("memphisBmPleg_"+k,b.getAttribute("aria-expanded")==="true"?"1":"0");bmNav()});
  const ln=nav.querySelector("#bmLibN");if(ln)ln.onclick=()=>{if(typeof renombrarLibNU==="function")renombrarLibNU("")};
  nav.querySelectorAll("[data-bmle]").forEach(b=>b.onclick=e=>{e.stopPropagation();if(typeof renombrarLibNU==="function")renombrarLibNU(b.dataset.bmle)});
  nav.querySelectorAll("[data-bmee]").forEach(b=>b.onclick=e=>{e.stopPropagation();const de=b.dataset.bmee;if(typeof pideNombre!=="function"||typeof renombrarEtq!=="function")return;
    const L={};for(const x of notasU())for(const t of etiquetasDe(x))L[t]=1;pideNombre("✏️ Renombrar #"+de+" (si escribes una que ya existe, se unen)",de,Object.keys(L),n=>{renombrarEtq(de,n);if(NU.sec==="etq"&&claveF(NU.etq)===claveF(de))NU.etq=n;render()})});
  // soltar notas (Notas) o elementos (Biblioteca) sobre una libreta = moverlos ahí, con las funciones de siempre
  nav.querySelectorAll("[data-bmlib]").forEach(b=>{const lib=b.dataset.bmlib;const ok=t=>t.includes("text/nu")||t.includes("text/memphis-bg");
    b.addEventListener("dragover",e=>{if(ok([...e.dataTransfer.types])){e.preventDefault();b.classList.add("drop")}});b.addEventListener("dragleave",()=>b.classList.remove("drop"));
    b.addEventListener("drop",e=>{b.classList.remove("drop");const n=e.dataTransfer.getData("text/nu"),g=e.dataTransfer.getData("text/memphis-bg");if(!n&&!g)return;e.preventDefault();e.stopPropagation();
      if(n&&typeof moverNU==="function")moverNU(n,lib);else if(g&&typeof aColeccionB==="function"){try{aColeccionB(JSON.parse(g),lib)}catch(_){}}setTimeout(bmNav,30)})})}
function bmNav(){const nav=$("#bmNav");if(!nav)return;const sc=(nav.querySelector(".bmNavIn")||{}).scrollTop||0;const nuS=$("#nuS");if(nuS&&nav.contains(nuS))$("#view").appendChild(nuS);nav.innerHTML=`<div class="bmNavIn">${bmNavHtml()}</div>`;try{mshModsCajon(nav.querySelector(".bmNavIn"))}catch(e){}const slot=nav.querySelector("#bmSlotN");if(slot&&nuS)slot.appendChild(nuS);bmBindNav(nav);const n=nav.querySelector(".bmNavIn");if(n)n.scrollTop=sc}
// ir a una sección: siempre con los mecanismos originales
function bmIr(sec,v){try{if(TB.vista==="notas"&&typeof vaciarNU==="function")vaciarNU()}catch(e){}document.body.classList.remove("bmNavAb");BM.lect="";if(bmSec()==="ref"&&sec!=="ref")TB.tipo="";
  const tab=k=>{const b=document.querySelector(`#tabsB [data-tb="${CSS.escape(k)}"]`);if(b)b.click();else{TB.vista=k;render()}};
  const aNotas=(s,val,cls)=>{NU.cls=cls;if(TB.vista!=="notas"||MOD!=="bib"){NU.sec=s;if(s==="lib")NU.lib=val||"";if(s==="etq")NU.etq=val||"";NU.id=null;NU.ses=null;tab("notas")}else irSecNU(s,val)};
  if(sec==="todo"){TB.tipo="";tab("todo")}else if(sec==="ref"){TB.tipo="referencia";tab("todo")}
  else if(sec==="notas")aNotas("todas","","notas");else if(sec==="tareas")aNotas("tareas","","notas");
  else if(sec==="lib")aNotas("lib",v,"");else if(sec==="etq")aNotas("etq",v,"");else if(sec==="plantillas")aNotas("lib",NU_PLANT,"");
  else if(sec==="fijadas")aNotas("fijadas","","");else if(sec==="recientes"||sec==="sinlib")aNotas(sec,"","notas");
  else if(sec==="_papelera"){if(typeof vPapelera==="function"){irModulo("fin");TAB="cfg";render();vPapelera()}}
  else if(sec==="_wa"){if(typeof elegirExporteWA==="function")elegirExporteWA()}
  else if(sec==="_informe"){const b=$("#infBtnB");if(b)b.click()}
  else if(sec==="_clasica"){bmClasica(false)}
  else tab(sec);
  if(sec!=="_wa"&&sec!=="_informe")setTimeout(()=>{const h=$("#bmHead");if(h&&h.getBoundingClientRect().top<0)h.scrollIntoView({block:"start"})},0)}
function bmClasica(on){BM.on=on;bmLS("memphisBibShell",on?"1":"0");if(!on){["bm","bmMesa","bmBib","bmNavAb","bmCapAb"].forEach(c=>document.body.classList.remove(c));
  ["#bmNav","#bmHead"].forEach(s=>{const n=$(s);if(n)n.remove()});if(typeof aviso==="function")aviso("Vista clásica. Para volver: menú ⋯ de la Biblioteca › «Biblioteca unificada».")}render()}
// ---------------------------------------------------------------- cabecera: título, modo, Captura y Nuevo
function bmHeadHtml(){const m=BM.modo,nf=["todo","leer"].includes(TB.vista)?[TB.tipo&&!(TB.tipo==="referencia"&&bmSec()==="ref")?TB.tipo:"",TB.etq,TB.col,TB.vista==="leer"?"":TB.estado].filter(Boolean):[];
  return`<button type="button" class="b s bmMenu" id="bmMenu" aria-controls="bmNav" aria-expanded="${document.body.classList.contains("bmNavAb")}" title="Secciones" aria-label="Abrir secciones de la Biblioteca">☰</button>
   <div class="bmTit"><span class="small muted">Biblioteca</span><h2 id="bmH">${esc(bmTitulo())}</h2></div>
   <span class="sp"></span><button type="button" class="b s" id="bmCap" title="Pegar un enlace, DOI o idea">⚡<span class="bmML"> Captura</span></button><button type="button" class="b p" id="bmNuevo">＋ Nuevo</button>
   ${nf.length?`<div class="bmFil small"><span class="muted">Filtros activos:</span> ${nf.map(f=>`<span class="chip">${esc(f)}</span>`).join(" ")} <button type="button" class="b s" id="bmLimpia">✕ Limpiar filtros</button></div>`:""}`}
function bmBindHead(h){h.querySelectorAll("[data-bmmodo]").forEach(b=>b.onclick=()=>bmModo(b.dataset.bmmodo));
  h.querySelector("#bmMenu").onclick=()=>bmCajon(!document.body.classList.contains("bmNavAb"));
  h.querySelector("#bmNuevo").onclick=bmNuevo;h.querySelector("#bmCap").onclick=bmCaptura;
  const l=h.querySelector("#bmLimpia");if(l)l.onclick=()=>{if(bmSec()!=="ref")TB.tipo="";TB.etq="";TB.col="";TB.estado=TB.vista==="leer"?"por leer":"";render()}}
function bmCajon(ab){document.body.classList.toggle("bmNavAb",ab);const m=$("#bmMenu");if(m)m.setAttribute("aria-expanded",String(ab));if(ab){const n=document.querySelector("#bmNav .bmI.on")||document.querySelector("#bmNav .bmI");if(n)n.focus()}else if(m)m.focus()}
// cambiar de modo NO redibuja: mismo DOM, misma búsqueda, filtros, selección, cursor y scroll
function bmModo(m){BM.modo=m==="mesa"?"mesa":"bib";bmLS("memphisBibModo",BM.modo);document.body.classList.toggle("bmMesa",BM.modo==="mesa");document.body.classList.toggle("bmBib",BM.modo!=="mesa");
  document.querySelectorAll("[data-bmmodo]").forEach(b=>{const on=b.dataset.bmmodo===BM.modo;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))});bmMesaLector()}
const BM_NUEVO=[["Escritura",["nota","idea","cita"]],["Conocimiento y recursos",["enlace","referencia","pdf","libro","clase"]],["Documentación",["documento"]]];
function bmNuevo(){const usados=new Set(BM_NUEVO.flatMap(g=>g[1])),otros=Object.keys(BTIPOS).filter(k=>!usados.has(k));const G=BM_NUEVO.map(([t,L])=>[t,L.filter(k=>BTIPOS[k])]);if(otros.length)G[1][1].push(...otros);
  const plant=typeof notasU==="function"&&notasU().some(x=>x.coleccion===NU_PLANT&&!x.priv);
  dlg("¿Qué quieres guardar?",G.map(([t,L])=>`<div class="bmNg"><div class="small muted">${t}</div><div class="bmNb">${L.map(k=>`<button type="button" class="b" data-bmn="${k}">${BTIPOS[k][0]} ${esc(BTIPOS[k][1])}</button>`).join("")}</div></div>`).join("")
    +`<div class="bmNg"><div class="small muted">Atajos</div><div class="bmNb"><button type="button" class="b" data-bmn="_cap">⚡ Captura: pegar enlace, DOI, PMID o idea</button>${plant?`<button type="button" class="b" data-bmn="_pl">📋 Nota desde plantilla</button>`:""}</div></div>`,[["Cancelar","",cerrar]]);
  document.querySelectorAll("[data-bmn]").forEach(b=>b.onclick=()=>{const k=b.dataset.bmn;cerrar();
    if(k==="_cap")return bmCaptura();
    if(k==="_pl"){if(TB.vista!=="notas")bmIr("notas");if(typeof elegirPlantillaNU==="function")elegirPlantillaNU();return}
    if(k==="nota"&&TB.vista==="notas"&&typeof nuevaNU==="function"){const n=$("#nu");if(n)n.dataset.panel="ed";nuevaNU();return}
    editarB(null,{tipo:k})});const p=document.querySelector("[data-bmn]");if(p)p.focus()}
function bmCaptura(){if(!$("#bq0"))bmIr("todo");document.body.classList.add("bmCapAb");const i=$("#bq0");if(i){i.scrollIntoView({block:"center"});i.focus()}}
// ---------------------------------------------------------------- Mesa: lector siempre a la vista (Todo, Por leer…)
function bmMesaLector(){const lay=document.querySelector("#view .bvlay");if(!lay)return;const ph=lay.querySelector("#bvL[data-bmph]");
  const quiere=BM.modo==="mesa"&&typeof conLector==="function"&&conLector()&&typeof modoB==="function"&&["lista","tabla","fichas"].includes(modoB());
  if(quiere&&!$("#bvL")){lay.classList.add("lado");lay.insertAdjacentHTML("beforeend",`<div class="bvsp" data-bmph="1" title="Arrastra para cambiar el ancho · doble clic: ancho normal" aria-hidden="true"></div><div class="bvlect card" id="bvL" data-bmph="1"><div class="bmVacL"><div style="font-size:34px" aria-hidden="true">📖</div><b>Selecciona un elemento</b><p class="small muted">Su contenido aparece aquí sin salir de la lista.</p></div></div>`);
    try{const w=typeof anchoLector==="function"&&anchoLector();if(w)lay.style.setProperty("--lw",w+"px")}catch(e){}}
  else if(!quiere&&ph){lay.querySelectorAll("[data-bmph]").forEach(n=>n.remove());lay.classList.remove("lado")}}
// ---------------------------------------------------------------- Notas: referencias, enlaces, PDF… se abren en su lector, no como nota
function bmLectorNU(id){const x=nuObj(id),E=$("#nuE");if(!x||!E)return;try{vaciarNU()}catch(e){}NU.id=null;NU.ses=null;BM.lect=id;
  document.querySelectorAll("#nuLs .nuR").forEach(r=>r.classList.toggle("on",r.dataset.nu===id));const n=$("#nu");if(n)n.dataset.panel="ed";
  E.innerHTML=`<div class="bmLect"><div class="filters bmLectB"><button type="button" class="b s" data-bmlx>←<span class="nuLb"> Volver</span></button><span class="sp"></span><button type="button" class="b s" data-bmcomo title="Abrir en el editor de notas">🗒️ Abrir como nota</button></div>${lectorB(x)}</div>`;
  try{bindItems(E)}catch(e){}if(typeof bindWiki==="function")bindWiki(E);
  const cierra=()=>{BM.lect="";const nu=$("#nu");if(nu)nu.dataset.panel="lista";document.querySelectorAll("#nuLs .nuR.on").forEach(r=>r.classList.remove("on"));pintarEdNU()};
  E.querySelectorAll("[data-bmlx],[data-bvcerr]").forEach(b=>b.onclick=cierra);
  E.querySelectorAll("[data-bmcomo]").forEach(b=>b.onclick=()=>{BM.lect="";abrirNU(id)});
  E.querySelectorAll("[data-bvsh]").forEach(b=>b.onclick=()=>compartirB([b.dataset.bvsh]));
  E.querySelectorAll("[data-bvver],[data-bvab]").forEach(b=>b.onclick=()=>verB(b.dataset.bvver||b.dataset.bvab));
  E.querySelectorAll("[data-bved]").forEach(b=>b.onclick=()=>{editarB(b.dataset.bved);$("#dlg").addEventListener("close",()=>{if(TB.vista==="notas"&&MOD==="bib"){refrescarListaNU();if(nuObj(id))bmLectorNU(id);else cierra()}},{once:true})});
  E.querySelectorAll("[data-tarea]").forEach(c=>c.onchange=()=>{const T=x.texto.split("\n"),i=+c.dataset.tarea;T[i]=T[i].replace(/\[( |x|X)\]/,c.checked?"[x]":"[ ]");guardarVersion(x,x.titulo,T.join("\n"));changed()})}
const bmEsNotaNU=x=>!!x&&(x.__dia||x.priv||(typeof NU_TIPOS!=="undefined"&&NU_TIPOS.has(x.tipo)));
// ---------------------------------------------------------------- decorar (después de cada render o vNotasU)
function bmDecorar(){const b=document.body,act=bmActiva();b.classList.toggle("bm",act);b.classList.toggle("bmMesa",act&&BM.modo==="mesa");b.classList.toggle("bmBib",act&&BM.modo!=="mesa");
  if(!act){b.classList.remove("bmNavAb","bmCapAb");["#bmNav","#bmHead"].forEach(s=>{const n=$(s);if(n&&!(MOD==="bib"&&BM.on))n.remove()});return}
  const v=$("#view");if(!v)return;
  let nav=$("#bmNav");if(!nav||nav.parentElement!==v){if(nav)nav.remove();nav=document.createElement("nav");nav.id="bmNav";nav.setAttribute("aria-label","Secciones de la Biblioteca");v.prepend(nav)}bmNav();
  let h=$("#bmHead");if(!h||h.parentElement!==v){if(h)h.remove();h=document.createElement("div");h.id="bmHead";h.className="bmHead";nav.after(h)}h.innerHTML=bmHeadHtml();bmBindHead(h);
  if(!$("#bmVelo")){const ve=document.createElement("div");ve.id="bmVelo";ve.onclick=()=>bmCajon(false);document.body.appendChild(ve)}
  if(!$("#bq0"))b.classList.remove("bmCapAb");
  bmMesaLector();
  // en Biblioteca, «← Notas» también cierra el editor (Mesa lo deja a la vista)
  const bk=$("#nuBack");if(bk&&!bk.dataset.bm){bk.dataset.bm="1";bk.addEventListener("click",()=>{if(BM.modo!=="mesa"&&innerWidth>800){NU.id=null;NU.ses=null}})}}
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&document.body.classList.contains("bmNavAb")){ev.preventDefault();bmCajon(false)}});
addEventListener("resize",()=>{if(bmActiva()){bmMesaLector();if(innerWidth>=900)document.body.classList.remove("bmNavAb")}});
window.addEventListener("load",()=>{
  const r=window.render;if(typeof r==="function")window.render=function(){const o=r.apply(this,arguments);try{bmDecorar()}catch(e){console.error(e)}return o};
  const vn=window.vNotasU;if(typeof vn==="function")window.vNotasU=function(){const o=vn.apply(this,arguments);try{bmDecorar();if(BM.lect&&!NU.id&&bmActiva()){const x=nuObj(BM.lect);if(x)bmLectorNU(BM.lect);else BM.lect=""}}catch(e){console.error(e)}return o};
  const rl=window.refrescarListaNU;if(typeof rl==="function")window.refrescarListaNU=function(){const o=rl.apply(this,arguments);try{if(bmActiva())bmNav()}catch(e){}return o};
  const bf=window.bindFilasNU;if(typeof bf==="function")window.bindFilasNU=function(){const o=bf.apply(this,arguments);if(bmActiva())document.querySelectorAll("#nuLs [data-nu]").forEach(r=>{const id=r.dataset.nu;
      r.onclick=()=>{const x=nuObj(id);if(x&&!bmEsNotaNU(x))bmLectorNU(id);else{BM.lect="";abrirNU(id)}}});return o};
  // menú ⋯ de la Biblioteca (vista clásica): volver a la unificada
  const tb=$("#tabsB");if(tb&&!$("#bmVolver")){const bt=document.createElement("button");bt.id="bmVolver";bt.type="button";bt.textContent="🧭 Biblioteca unificada";bt.title="Volver a la Biblioteca unificada con Mesa de trabajo";bt.onclick=ev=>{ev.stopPropagation();bmClasica(true)};tb.appendChild(bt)}
  try{bmDecorar()}catch(e){}});
// =====================================================================================================
// Sistema común de los demás módulos (Finanzas, Diario, Salud, Hogar, Proyectos, Cursos): en computador, la barra de
// pestañas ORIGINAL de cada módulo se presenta como lateral vertical, igual que la Biblioteca. Es solo CSS sobre el mismo
// elemento (no se mueve, no se clona, conserva ids, data-* y manejadores); en celular queda la barra de siempre.
// Preferencia local para volver a la barra horizontal: memphisShellMods="0".
// =====================================================================================================
const MSH_NAV={fin:"#tabs",dia:"#tabsD",sal:"#tabsS",hog:"#tabsH",proy:"#tabsP",cur:"#tabsC"};
const MSH={on:bmLS("memphisShellMods")!=="0",iniSec:""};
function mshNav(){if(typeof MOD==="undefined")return null;if(MSH_VIRT[MOD])return mshVirtual();return MSH_NAV[MOD]?$(MSH_NAV[MOD]):null}
function mshPos(){const n=document.querySelector(".mshNav"),v=$("#view");if(!n||!v)return;const h=document.querySelector("header"),r=v.getBoundingClientRect();
  const top=Math.max(8,h?h.getBoundingClientRect().bottom+8:8);document.documentElement.style.setProperty("--mshT",top+"px");document.documentElement.style.setProperty("--mshL",Math.round(r.left)+"px")}
function mshDecorar(){const b=document.body;{const tv=$("#tabsV");if(tv&&!(MSH.on&&typeof MOD!=="undefined"&&MSH_VIRT[MOD]))tv.hidden=true}document.querySelectorAll(".mshNav").forEach(n=>{if(n!==mshNav())n.classList.remove("mshNav")});
  const n=MSH.on&&typeof S!=="undefined"&&S?mshNav():null,act=!!(n&&!n.hidden);b.classList.toggle("msh",act);
  if(!act){b.classList.remove("mshAb");const x=$("#mshBar");if(x)x.remove();return}n.classList.add("mshNav");n.setAttribute("aria-label",n.getAttribute("aria-label")||"Secciones del módulo");
  if(!n.querySelector(".mshVolver")){const bt=document.createElement("button");bt.type="button";bt.className="mshVolver";bt.textContent="↔️ Barra horizontal";bt.title="Ver las pestañas en una barra arriba, como antes";
    bt.onclick=ev=>{ev.stopPropagation();mshModo(false)};n.appendChild(bt)}
  // celular: una barra «☰ Sección» arriba; la misma barra de pestañas se abre como cajón (como en la Biblioteca)
  const v=$("#view");if(v){let bar=$("#mshBar");if(!bar){bar=document.createElement("div");bar.id="mshBar";bar.className="mshBar"}
    const on=n.querySelector("button.on:not(.mshVolver):not(.mshLat):not(.mshMod):not(.mdOpt)"),tit=MOD==="ini"?mshModNombre():on?(on.dataset.mshl||on.textContent).replace(/\s*\(\d+\)\s*$/,"").replace(/^[◀‹]\s*/,"").trim():"Secciones",mod=mshModNombre();
    bar.innerHTML=`<button type="button" class="b s" id="mshMenu" aria-controls="${esc(n.id)}" aria-expanded="${b.classList.contains("mshAb")}" aria-label="Abrir módulos y secciones">☰</button><button type="button" class="mshTit" id="mshTit">${mod&&mod!==tit?`<span class="mshMd">${esc(mod)}</span> `:""}${esc(tit)} <span aria-hidden="true">▾</span></button>`;
    if(v.firstChild!==bar)v.prepend(bar);bar.querySelector("#mshMenu").onclick=bar.querySelector("#mshTit").onclick=()=>mshCajon(!b.classList.contains("mshAb"))}
  n.querySelectorAll("button").forEach(x=>{if(!x.dataset.mshl&&x.textContent.replace(/[\p{Extended_Pictographic}\uFE0F\s]/gu,"").length<2){const l=x.title||x.getAttribute("aria-label")||(x.dataset.ts==="cfg"||/cfg|ajust/.test(Object.values(x.dataset).join(" "))?"Ajustes":"");if(l)x.dataset.mshl=l}});
  if(!n.dataset.mshc){n.dataset.mshc="1";n.addEventListener("click",ev=>{if(ev.target.closest("button")&&document.body.classList.contains("mshAb"))setTimeout(()=>mshCajon(false),0)})}
  mshModsCajon(n);
  if(!$("#mshVelo")){const ve=document.createElement("div");ve.id="mshVelo";ve.onclick=()=>mshCajon(false);(n.parentElement||document.body).appendChild(ve)}
  requestAnimationFrame(mshPos)}
function mshCajon(ab){document.body.classList.toggle("mshAb",ab);const m=$("#mshMenu");if(m)m.setAttribute("aria-expanded",String(ab));const n=mshNav();if(ab&&n){const f=n.querySelector("button.on")||n.querySelector("button");if(f)f.focus()}else if(!ab&&m&&document.activeElement&&n&&n.contains(document.activeElement))m.focus()}
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&document.body.classList.contains("mshAb")){ev.preventDefault();mshCajon(false)}});
function mshModo(on){MSH.on=on;bmLS("memphisShellMods",on?"1":"0");if(!on){document.body.classList.remove("msh");document.querySelectorAll(".mshNav").forEach(n=>n.classList.remove("mshNav"))}
  if(typeof aviso==="function"&&!on)aviso("Pestañas arriba. Para volver al lateral: Ajustes › Apariencia… o el botón «Lateral» al final de la barra.");render()}
// ---------------------------------------------------------------- 7.4 · Inicio y Viajes con lateral/cajón (sin pestañas propias)
// Un <nav> de presentación (#tabsV) con atajos a lo que ya existe: en Inicio salta a cada tarjeta (y abre la plegada);
// en Viajes lista los planes o, dentro de un plan, pulsa sus botones ORIGINALES (Gastos, Saldos, Cronología, Plan, ◀).
// No guarda nada ni cambia datos; se rehace en cada render.
const MSH_VIRT={
  ini:()=>{const v=$("#view");if(!v)return[];const L=[];const iq=v.querySelector(".iqbox");if(iq)L.push({t:"✍️ Anotar o buscar",el:iq});
    v.querySelectorAll(".inig .card, .inig details.vl-det").forEach(e=>{if(e.closest(".rsm")||e.parentElement.closest(".inig details.vl-det, .inig .card"))return;const h=e.querySelector(":scope>summary,:scope h2");if(!h)return;
      const t=h.textContent.replace(/[▾▴]/g,"").replace(/\s+/g," ").replace(/ver agenda ›.*$/,"").trim();if(t&&t.length<60)L.push({t,el:e})});
    const sel=L.findIndex(x=>x.t===MSH.iniSec);L.forEach((x,i)=>x.on=i===(sel<0?0:sel));return L},
  via:()=>{const v=$("#view");if(!v||typeof VI==="undefined")return[];
    if(VI.vista==="grupo"){const L=[];const vv=$("#viV");if(vv)L.push({t:"◀ Todos los planes",btn:vv});
      v.querySelectorAll(".seg [data-vsub]").forEach(b=>{L.push({t:b.textContent.trim(),btn:b,on:b.classList.contains("on")})});return L}
    const L=[{t:"🗂️ Todos los planes",on:true,el:v.firstElementChild}];
    (S.grupos||[]).filter(g=>!g.cerrado).slice(0,15).forEach(g=>{const e=v.querySelector(`[data-vg="${CSS.escape(g.id)}"]`);if(e)L.push({t:`${(VI_TIPOS[g.tipo]||["✈️"])[0]} ${g.nombre}`,btn:e})});return L}};
function mshVirtual(){let n=$("#tabsV");if(!n){const ref=$("#tabsI")||$("#tabsP")||$("#tabs");if(!ref)return null;n=document.createElement("nav");n.id="tabsV";n.setAttribute("aria-label","Secciones del módulo");ref.after(n)}
  const L=MSH_VIRT[MOD]();n.hidden=!L.length;n.innerHTML=L.map((x,i)=>`<button type="button" data-mshv="${i}" class="${x.on?"on":""}"${x.on?' aria-current="true"':""}>${esc(x.t)}</button>`).join("");
  n.querySelectorAll("[data-mshv]").forEach(b=>b.onclick=()=>{const x=L[+b.dataset.mshv];if(!x)return;
    if(x.btn){x.btn.click();return}
    if(MOD==="ini")MSH.iniSec=x.t;n.querySelectorAll("[data-mshv]").forEach(y=>{y.classList.toggle("on",y===b);y.toggleAttribute("aria-current",y===b)});
    if(MOD!=="ini"){const t=$("#mshTit");if(t)t.innerHTML=`<span class="mshMd">${esc(mshModNombre())}</span> ${esc(x.t)} <span aria-hidden="true">▾</span>`}
    if(x.el){if(x.el.tagName==="DETAILS")x.el.open=true;x.el.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",block:"start"})}});
  mshModsCajon(n);return n}
function mshModNombre(){const b=typeof MOD!=="undefined"&&document.querySelector(`#mods [data-mod="${MOD}"]`);return b?b.textContent.replace(/[\p{Extended_Pictographic}\uFE0F]/gu,"").trim():""}
// cajón del celular: además de las secciones, todos los módulos (cada botón pulsa el botón ORIGINAL de #mods)
function mshModsCajon(n){if(!n)return;n.querySelectorAll(".mshModH,.mshMod").forEach(x=>x.remove());const M=[...document.querySelectorAll("#mods button[data-mod]")].filter(b=>b.dataset.mod===MOD||!b.hidden&&!b.classList.contains("fgOff")&&(typeof modoVe!=="function"||modoVe(b.dataset.mod)));
  if(!M.length)return;const h=document.createElement("div");h.className="mshModH";h.textContent="Módulos";n.appendChild(h);
  for(const o of M){const bt=document.createElement("button");bt.type="button";bt.className="mshMod"+(o.dataset.mod===MOD?" on":"");bt.textContent=o.textContent.trim();if(o.dataset.mod===MOD)bt.setAttribute("aria-current","page");
    if(n.classList.contains("bmNavIn"))bt.classList.add("bmI");
    bt.addEventListener("click",ev=>{ev.stopImmediatePropagation();ev.preventDefault();mshCajon(false);if(typeof bmCajon==="function")bmCajon(false);if(o.dataset.mod!==MOD)o.click()});n.appendChild(bt)}}
let mshRAF=0;const mshProg=()=>{if(mshRAF)return;mshRAF=requestAnimationFrame(()=>{mshRAF=0;if(document.body.classList.contains("msh"))mshPos()})};
addEventListener("scroll",mshProg,{passive:true});addEventListener("resize",mshProg);
window.addEventListener("load",()=>{const r=window.render;if(typeof r==="function")window.render=function(){const o=r.apply(this,arguments);try{mshDecorar()}catch(e){console.error(e)}return o};
  // en la barra horizontal (modo anterior), un botón al final para volver al lateral
  for(const sel of Object.values(MSH_NAV)){const n=$(sel);if(n&&!n.querySelector(".mshLat")){const bt=document.createElement("button");bt.type="button";bt.className="mshLat";bt.textContent="⇤ Lateral";bt.title="Ver las pestañas en un lateral (computador)";bt.onclick=ev=>{ev.stopPropagation();mshModo(true)};n.appendChild(bt)}}
  try{mshDecorar()}catch(e){}});
// =====================================================================================================
// Modos por módulo (solo presentación, no se guarda: al entrar se empieza por el resumen; las opciones están en el menú ☰ y en el lateral, bajo «Ver como»):
//  · Diario: 🗓️ Agenda | ✍️ Mesa de escritura → las notas del diario en lista + editor (el mismo editor de Notas sobre
//    las mismas entradas de S.diario, libreta virtual «📔 Nota diaria»).
//  · Hogar: 🏠 Resumen | 🗂️ Tablero → las mismas actividades (filaHo, filtrosHo) en columnas Vencido/Pendiente/En curso/Hecho;
//    el estado solo cambia con la casilla original (marcarHechoHo).
//  · Salud: 🩺 Resumen | 📋 Mesa de historial → la ficha original (verS) se abre acoplada al lado, sin tapar la lista.
// «Ver como» solo aparece donde el modo hace algo.
// =====================================================================================================
const MODOS={
  dia:{secs:()=>["dia","semana","mes","anio"].includes(TD.vista),op:[["agenda","🗓️","Agenda"],["mesa","✍️","Mesa de escritura"]]},
  hog:{secs:()=>["linea","prox"].includes(HO.vista),op:[["resumen","🏠","Resumen"],["tablero","🗂️","Tablero"]]},
  sal:{secs:()=>["resumen","historial","perfiles","perfil"].includes(TS.vista),op:[["resumen","🩺","Resumen"],["mesa","📋","Mesa de historial"]]}};
// el modo no se guarda: al entrar a un módulo se empieza siempre por su resumen (Agenda/Resumen); el resto está en el menú ☰
const MODO_SES={};let MODO_MOD="";
const modoDe=m=>{const M=MODOS[m];if(!M)return"";const v=MODO_SES[m];return M.op.some(o=>o[0]===v)?v:M.op[0][0]};
function mdElegir(m,k){MODO_SES[m]=k;document.body.classList.remove("mshAb");render();window.scrollTo(0,0)}
function modoActivo(m){try{return typeof MOD!=="undefined"&&MOD===m&&!!S&&MODOS[m].secs()&&modoDe(m)}catch(e){return""}}
// opciones de modo dentro del lateral/cajón del módulo (no ocupan espacio en la página)
function mdPoner(m){const n=mshNav();if(!n)return;n.querySelectorAll(".mdOpt").forEach(x=>x.remove());const M=MODOS[m],cur=modoDe(m);
  const h=document.createElement("div");h.className="mdOpt mdOptH";h.textContent="Ver como";const ref=n.querySelector(".mshVolver,.mshLat");n.insertBefore(h,ref);
  for(const [k,ic,l] of M.op){const b=document.createElement("button");b.type="button";b.className="mdOpt"+(cur===k?" mdOn":"");b.dataset.mdmodo=k;b.setAttribute("aria-pressed",String(cur===k));b.textContent=ic+" "+l;
    b.onclick=ev=>{ev.stopPropagation();mdElegir(m,k)};n.insertBefore(b,ref)}}
function mdQuitar(){document.querySelectorAll(".mdOpt").forEach(x=>x.remove())}
// ---- Diario · Mesa de escritura
const DMESA={prev:null};
function dMesaEntrar(){if(!DMESA.prev)DMESA.prev={sec:NU.sec,lib:NU.lib,cls:NU.cls,id:NU.id,ses:NU.ses};if(NU.sec!=="lib"||NU.lib!==NU_DIA){NU.id=null;NU.ses=null}NU.sec="lib";NU.lib=NU_DIA;NU.cls="notas"}
function dMesaSalir(){if(!DMESA.prev)return;try{vaciarNU()}catch(e){}const p=DMESA.prev;DMESA.prev=null;NU.sec=p.sec;NU.lib=p.lib;NU.cls=p.cls;NU.id=null;NU.ses=null}
// ---- Hogar · Tablero
// rango visual de la columna «Hecho» (no borra ni archiva nada; solo cuánto se muestra). Por sesión.
const HOTAB={rango:"30",fil:false};
// Pendientes lejanos y repeticiones: lo programado a más de 45 días y las copias futuras de una misma actividad que se
// repite (p. ej. «Armar el arbolito» 2027, 2028…) no se muestran como pendientes de hoy; quedan en «Más adelante».
const HO_HORIZ=45;
function separarLejosHo(P,hoy){const lim=masDias(hoy,HO_HORIZ),serie=x=>x.act||(x.rep?String(x.titulo||"").trim().toLowerCase():""),cerca=[],lejos=[],vista=new Set();
  const ord=[...P].sort((a,b)=>(a.fecha||"9999").localeCompare(b.fecha||"9999"));
  for(const x of ord){const k=serie(x);if(x.fecha&&x.fecha>lim){lejos.push(x);continue}if(k&&x.rep&&vista.has(k)&&x.fecha&&x.fecha>hoy){lejos.push(x);continue}if(k)vista.add(k);cerca.push(x)}
  return{cerca:P.filter(x=>cerca.includes(x)),lejos}}
function masAdelanteHo(L,fila){if(!L.length)return"";return`<details class="hoLejos"><summary class="small">🔁 Más adelante <span class="muted">${L.length}</span> · se mostrarán cuando falten ${HO_HORIZ} días</summary>${L.sort((a,b)=>(a.fecha||"").localeCompare(b.fecha||"")).map(fila).join("")}</details>`}
function tableroHo(){const hoy=hoyISO(),L=filtrosHo(visiblesHo()),hace=HOTAB.rango==="todo"?"":masDias(hoy,-(+HOTAB.rango||30));
  const col={venc:[],pend:[],curso:[],hecho:[]};
  for(const x of L){if(x.hecho){if(!hace||(x.hechoEn||x.fecha||"").slice(0,10)>=hace)col.hecho.push(x)}else if(x.estado==="curso")col.curso.push(x);else if(x.fecha&&x.fecha<hoy)col.venc.push(x);else col.pend.push(x)}
  const ord=(a,b)=>(a.fecha||"9999").localeCompare(b.fecha||"9999")||(a.hora||"").localeCompare(b.hora||"");col.venc.sort(ord);col.pend.sort(ord);col.curso.sort(ord);col.hecho.sort((a,b)=>-ord(a,b));
  const sp=separarLejosHo(col.pend,hoy);col.pend=sp.cerca;
  const C=[["venc","⚠️ Vencido"],["pend","📌 Pendiente"],["curso","⏳ En curso"],["hecho","✔ Hecho"]];
  return`<div class="hoTab">${C.map(([k,t])=>`<section class="hoCol hoCol-${k}" aria-label="${t}"><h3>${t} <span class="muted">${col[k].length}</span></h3>${col[k].map(filaHo).join("")||(k==="pend"&&sp.lejos.length?"":`<p class="small muted">Nada aquí.</p>`)}${k==="pend"?masAdelanteHo(sp.lejos,filaHo):""}</section>`).join("")}</div>`}
// Tablero de Hogar: SOLO se reemplaza la lista de resultados. Quedan intactos la barra de búsqueda y persona (.hofil), los
// filtros por tipo (.hotip) y las tarjetas de la vista (🔁 «Ya toca» con Programar/Hecho hoy, «Un día como hoy»).
// «En curso» manda sobre la fecha (criterio actual: una actividad en curso vencida sigue en «En curso» y su fila dice «vencido»).
function hoTableroPoner(){const v=$("#view"),f=v&&v.querySelector(".hofil"),tp=v&&v.querySelector(".hotip");if(!f)return;const ancla=tp||f;
  let n=ancla.nextSibling;const fuera=[];while(n){const sig=n.nextSibling;if(!(n.nodeType===1&&n.classList.contains("card")))fuera.push(n);n=sig}fuera.forEach(x=>x.remove());
  const nf=(HO.tipo?1:0)+(HO.per?1:0)+(HO.q?1:0),T=typeof tiposHo==="function"?tiposHo():[],tn=HO.tipo?((T.find(t=>t.id===HO.tipo)||{}).nombre||HO.tipo):"";
  const chips=[tn&&"tipo: "+tn,HO.per&&"persona: "+HO.per,HO.q&&"«"+HO.q+"»"].filter(Boolean);
  f.insertAdjacentHTML("beforebegin",`<div class="filters hoTabBar"><button type="button" class="b s" id="hoTabFil" aria-expanded="${HOTAB.fil}" aria-controls="hoTipos">☷ Filtros${nf?` (${nf})`:""}</button>${chips.map(c=>`<span class="chip">${esc(c)}</span>`).join("")}${nf?`<button type="button" class="b s" id="hoTabLimpia">✕ Limpiar</button>`:""}<span class="sp"></span><label class="small">Hechos: <select id="hoTabRango" aria-label="Hechos que se muestran"><option value="30" ${HOTAB.rango==="30"?"selected":""}>30 días</option><option value="90" ${HOTAB.rango==="90"?"selected":""}>90 días</option><option value="todo" ${HOTAB.rango==="todo"?"selected":""}>todos</option></select></label></div>`);
  if(tp){tp.id=tp.id||"hoTipos";tp.classList.toggle("hoPleg",!HOTAB.fil)}
  const ult=[...v.querySelectorAll(":scope>.card")].filter(c=>c.compareDocumentPosition(ancla)&Node.DOCUMENT_POSITION_PRECEDING).pop();(ult||ancla).insertAdjacentHTML("afterend",tableroHo());
  $("#hoTabFil").onclick=()=>{HOTAB.fil=!HOTAB.fil;render()};const lp=$("#hoTabLimpia");if(lp)lp.onclick=()=>{HO.tipo="";HO.per="";HO.q="";render()};
  $("#hoTabRango").onchange=e=>{HOTAB.rango=e.target.value;render()};
  bindHogar()}
// ---- Salud · Mesa de historial: ficha acoplada
const DOCK={req:false};
const dockPuede=()=>innerWidth>=1000;
function dockCerrar(){const d=$("#dlg");if(d&&d.open&&d.classList.contains("dock"))d.close()}
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"){const d=$("#dlg");if(d&&d.open&&d.classList.contains("dock")&&!document.querySelector("dialog[open]:not(#dlg)")){ev.preventDefault();d.close()}}});
window.addEventListener("load",()=>{
  const d=$("#dlg");if(d&&!d.dataset.dock){d.dataset.dock="1";const sm=d.showModal.bind(d);
    d.showModal=function(){if(DOCK.req&&dockPuede()){this.classList.add("dock");document.body.classList.add("dlgDock");return this.show()}return sm()};
    d.addEventListener("close",()=>{d.classList.remove("dock");document.body.classList.remove("dlgDock")})}
  // un diálogo que no es la ficha acoplada (editar, borrar…) se abre como siempre, en primer plano
  const od=window.dlg;if(typeof od==="function")window.dlg=function(){const x=$("#dlg");if(x&&x.open&&x.classList.contains("dock")&&!DOCK.req)x.close();return od.apply(this,arguments)};
  // Mesa de escritura: todas las notas del diario (tengan o no libreta); lo nuevo sigue naciendo como entrada del diario
  const of=window.filtrarNU;if(typeof of==="function")window.filtrarNU=function(){if(DMESA.prev&&typeof MOD!=="undefined"&&MOD==="dia"){const s=NU.sec;NU.sec="todas";try{return of.apply(this,arguments).filter(x=>x.__dia)}finally{NU.sec=s}}return of.apply(this,arguments)};
  const ov=window.verS;if(typeof ov==="function")window.verS=function(){DOCK.req=modoActivo("sal")==="mesa";try{return ov.apply(this,arguments)}finally{DOCK.req=false}};
  const r=window.render;if(typeof r==="function")window.render=function(){
    if(typeof MOD!=="undefined"&&MOD!==MODO_MOD){if(MODO_MOD&&MODOS[MOD])delete MODO_SES[MOD];MODO_MOD=MOD}
    const dm=modoActivo("dia")==="mesa";if(!dm)dMesaSalir();
    if(!(typeof MOD!=="undefined"&&MOD==="sal"&&modoDe("sal")==="mesa"))dockCerrar();
    const o=r.apply(this,arguments);
    try{document.body.classList.toggle("dmesa",dm);mdQuitar();
      if(dm){dMesaEntrar();vNotasU();mdPoner("dia");const n=$("#nu");if(n&&!NU.id)n.dataset.panel="lista"}
      else if(modoActivo("hog")){if(modoDe("hog")==="tablero")hoTableroPoner();mdPoner("hog")}
      else if(modoActivo("sal"))mdPoner("sal");
      else if(modoActivo("dia"))mdPoner("dia");
      mshDecorar()}catch(e){console.error(e)}
    return o};
  try{render()}catch(e){}});
