"use strict";
// =====================================================================================================
// Memphis · 🗒️ NOTAS estilo UpNote (vista de Biblioteca). Usa las mismas notas de S.biblio; no cambia cómo se guardan.
//  · PC: 3 columnas (libretas y etiquetas · lista · nota abierta). Celular: lista → nota a pantalla completa.
//  · Se guarda solo mientras escribes (con historial de versiones por sesión de edición).
//  · Libretas = «colección»; «Trabajo/UNAL» es una sublibreta de «Trabajo». La libreta «Plantillas» da las plantillas.
//  · [[Otra nota]] con sugerencias al escribir; abajo: enlaces de la nota y «Mencionada en».
// =====================================================================================================
const NU_TIPOS=new Set(["nota","idea","cita","clase"]);const NU_PLANT="Plantillas";
const NU={sec:"todas",lib:"",etq:"",q:"",id:null,ses:null,t:null};
const nuAhora=()=>new Date().toISOString();
const nuFecha=x=>{const t=x.editado||x.creado||"";if(!t)return"";const d=new Date(t);if(isNaN(d))return"";const f=d.toLocaleDateString("sv");return f===hoyISO()?d.toTimeString().slice(0,5):fechaCorta(f)+(f.slice(0,4)!==hoyISO().slice(0,4)?" "+f.slice(2,4):"")};
const nuLibNorm=s=>String(s||"").split("/").map(p=>p.trim()).filter(Boolean).join("/").slice(0,120);
function notasU(){return(S.biblio||[]).filter(x=>NU_TIPOS.has(x.tipo))}
function libretasU(){const c={};for(const x of notasU()){if(!x.coleccion)continue;const P=x.coleccion.split("/");for(let i=1;i<=P.length;i++){const k=P.slice(0,i).join("/");c[k]=(c[k]||0)+1}}return Object.keys(c).sort((a,b)=>a.localeCompare(b,"es")).map(k=>({k,n:c[k],niv:k.split("/").length-1,nom:k.split("/").pop()}))}
function filtrarNU(){let L=notasU();const q=claveF(NU.q||""),dentro=(x,l)=>x.coleccion===l||(x.coleccion||"").startsWith(l+"/");
  if(NU.sec==="fijadas")L=L.filter(x=>x.fijado);else if(NU.sec==="recientes"){const d=masDias(hoyISO(),-14);L=L.filter(x=>(x.editado||x.creado).slice(0,10)>=d)}
  else if(NU.sec==="sinlib")L=L.filter(x=>!x.coleccion);else if(NU.sec==="lib")L=L.filter(x=>dentro(x,NU.lib));else if(NU.sec==="etq")L=L.filter(x=>etiquetasDe(x).some(e=>claveF(e)===claveF(NU.etq)));
  if(NU.sec!=="lib"||!dentro({coleccion:NU.lib},NU_PLANT))L=L.filter(x=>!(x.coleccion===NU_PLANT||(x.coleccion||"").startsWith(NU_PLANT+"/"))||NU.sec==="lib");
  if(q)L=L.filter(x=>!x.priv&&claveF(x.titulo+" "+x.texto).includes(q));
  return L.sort((a,b)=>(b.fijado-a.fijado)||(b.editado||b.creado).localeCompare(a.editado||a.creado))}
function tituloSec(){return NU.sec==="fijadas"?"📌 Fijadas":NU.sec==="recientes"?"🕒 Recientes":NU.sec==="sinlib"?"📄 Sin libreta":NU.sec==="lib"?"📓 "+NU.lib.split("/").join(" › "):NU.sec==="etq"?"🏷️ "+NU.etq:"🗒️ Todas las notas"}
function previaNU(x){if(x.priv)return"🔒 Nota privada";return String(x.texto||"").replace(/\[\[([^\]]+)\]\]/g,"$1").replace(/[#*_>`~=]+|^\s*[-+]\s*\[.\]\s*/gm,"").replace(/\s+/g," ").trim().slice(0,140)}
function filaNU(x){return`<div class="nuR${x.id===NU.id?" on":""}" data-nu="${esc(x.id)}" draggable="true"><div class="nuRt">${x.fijado?"📌 ":""}${x.priv?"🔒 ":""}<b>${esc(x.priv?"Nota privada":(x.titulo||"Sin título"))}</b></div>
  <div class="nuRp small muted">${esc(previaNU(x))||"&nbsp;"}</div><div class="nuRf small muted">${esc(nuFecha(x))}${x.coleccion&&NU.sec!=="lib"?` · 📓 ${esc(x.coleccion.split("/").pop())}`:""}${(x.adjuntos||[]).length?` · 📎 ${x.adjuntos.length}`:""}</div></div>`}
function lateralNU(){const L=notasU(),E={};for(const x of L)for(const e of etiquetasDe(x))E[e]=(E[e]||0)+1;const ets=Object.entries(E).sort((a,b)=>b[1]-a[1]).slice(0,25);
  const it=(sec,ic,l,n,extra="")=>`<button class="nuS1${NU.sec===sec&&(!extra||extra===(sec==="lib"?NU.lib:NU.etq))?" on":""}" data-ns="${sec}" ${extra?`data-nv="${esc(extra)}"`:""}>${ic} <span>${esc(l)}</span><i>${n||""}</i></button>`;
  return`${it("todas","🗒️","Todas",L.filter(x=>!(x.coleccion||"").startsWith(NU_PLANT)).length)}${it("fijadas","📌","Fijadas",L.filter(x=>x.fijado).length)}${it("recientes","🕒","Recientes","")}${it("sinlib","📄","Sin libreta",L.filter(x=>!x.coleccion).length)}
   <div class="nuSh"><span>Libretas</span><button class="b s" id="nuLibN" title="Nueva libreta">＋</button></div>${libretasU().map(l=>`<div class="nuLi" style="padding-left:${l.niv*14}px">${it("lib",l.k===NU_PLANT?"📋":l.niv?"↳":"📓",l.nom,l.n,l.k)}<button class="nuLe" data-nle="${esc(l.k)}" title="Renombrar o mover">✎</button></div>`).join("")||`<p class="small muted" style="margin:4px 8px">Escribe una libreta en cualquier nota para crearla.</p>`}
   ${ets.length?`<div class="nuSh"><span>Etiquetas</span></div>${ets.map(([e,n])=>it("etq","#",e,n,e)).join("")}`:""}
   <div class="nuSh"><span>Más</span></div><button class="nuS1" id="nuBib">📚 <span>Biblioteca completa</span></button><button class="nuS1" id="nuPap">🗑️ <span>Papelera</span></button>`}
function selMovilNU(){const ops=[["todas","","🗒️ Todas"],["fijadas","","📌 Fijadas"],["recientes","","🕒 Recientes"],["sinlib","","📄 Sin libreta"],...libretasU().map(l=>["lib",l.k,"📓 "+l.k.split("/").join(" › ")])];const cur=NU.sec+"|"+(NU.sec==="lib"?NU.lib:NU.sec==="etq"?NU.etq:"");
  return`<select id="nuSel">${ops.map(([s,v,l])=>`<option value="${s}|${esc(v)}" ${cur===s+"|"+v?"selected":""}>${esc(l)}</option>`).join("")}${NU.sec==="etq"?`<option selected value="etq|${esc(NU.etq)}">🏷️ ${esc(NU.etq)}</option>`:""}</select>`}
function listaNU(){const L=filtrarNU();return L.length?L.slice(0,400).map(filaNU).join(""):`<p class="small muted" style="padding:12px">${NU.q?"Nada coincide con la búsqueda.":"No hay notas aquí todavía. Toca ＋ para escribir una."}</p>`}
function vNotasU(){const plant=notasU().filter(x=>x.coleccion===NU_PLANT);
  $("#view").innerHTML=`<div class="nu" id="nu" data-panel="${NU.id?"ed":"lista"}"><aside class="nuS" id="nuS">${lateralNU()}</aside>
   <section class="nuL"><div class="nuLh"><div class="nuLt"><b id="nuTit">${esc(tituloSec())}</b>${selMovilNU()}</div><div class="nuLb2"><input id="nuQ" type="search" placeholder="🔎 Buscar notas" value="${esc(NU.q)}"><button class="b p" id="nuN" title="Nueva nota">＋ Nota</button>${plant.length?`<button class="b" id="nuNP" title="Nueva desde plantilla">📋</button>`:""}</div></div><div class="nuLs" id="nuLs">${listaNU()}</div></section>
   <section class="nuE" id="nuE"></section></div>`;
  bindNU();pintarEdNU()}
function refrescarListaNU(){const ls=$("#nuLs");if(ls)ls.innerHTML=listaNU();const s=$("#nuS");if(s){s.innerHTML=lateralNU();bindLatNU()}const t=$("#nuTit");if(t)t.textContent=tituloSec();bindFilasNU()}
function bindFilasNU(){document.querySelectorAll("#nuLs [data-nu]").forEach(r=>{r.onclick=()=>abrirNU(r.dataset.nu);r.ondragstart=e=>{vaciarNU();e.dataTransfer.setData("text/nu",r.dataset.nu);e.dataTransfer.effectAllowed="move";document.body.classList.add("nuArr")};r.ondragend=()=>document.body.classList.remove("nuArr")})}
function irSecNU(sec,v){vaciarNU();NU.sec=sec;if(sec==="lib")NU.lib=v||"";if(sec==="etq")NU.etq=v||"";NU.id=null;NU.ses=null;vNotasU()}
function moverNU(id,lib){const x=(S.biblio||[]).find(y=>y.id===id);if(!x)return;lib=nuLibNorm(lib);if((x.coleccion||"")===lib)return;const antes=x.coleccion||"";x.coleccion=lib;x.editado=nuAhora();changed();
  if(NU.id===id&&$("#nuLib"))$("#nuLib").value=lib;refrescarListaNU();deshacer(`📓 «${(x.titulo||"Nota").slice(0,30)}» → ${lib?lib.split("/").join(" › "):"Sin libreta"}`,()=>{x.coleccion=antes;x.editado=nuAhora();changed();if(NU.id===id&&$("#nuLib"))$("#nuLib").value=antes;refrescarListaNU()})}
function elegirLibNU(id){const L=libretasU().filter(l=>l.k!==NU_PLANT);dlg("📓 Mover a libreta",`<div class="nuMasL"><button class="b" data-nmv="">📄 Sin libreta</button>${L.map(l=>`<button class="b" data-nmv="${esc(l.k)}" style="padding-left:${12+l.niv*16}px">${l.niv?"↳":"📓"} ${esc(l.nom)}</button>`).join("")}</div><label>O una nueva</label><input id="nuMvN" placeholder="Ej: Trabajo/UNAL" style="width:100%">`,
  [["Cancelar","",cerrar],["Mover a la nueva","p",()=>{const n=$("#nuMvN").value;if(!nuLibNorm(n))return;cerrar();moverNU(id,n)}]]);document.querySelectorAll("[data-nmv]").forEach(b=>b.onclick=()=>{cerrar();moverNU(id,b.dataset.nmv)})}
function bindLatNU(){document.querySelectorAll("#nuS [data-ns]").forEach(b=>b.onclick=()=>irSecNU(b.dataset.ns,b.dataset.nv));
  document.querySelectorAll('#nuS [data-ns="lib"],#nuS [data-ns="sinlib"]').forEach(b=>{b.ondragover=e=>{if([...e.dataTransfer.types].includes("text/nu")){e.preventDefault();b.classList.add("drop")}};b.ondragleave=()=>b.classList.remove("drop");
    b.ondrop=e=>{e.preventDefault();b.classList.remove("drop");const id=e.dataTransfer.getData("text/nu");if(id)moverNU(id,b.dataset.ns==="lib"?b.dataset.nv:"")}});
  const ln=$("#nuLibN");if(ln)ln.onclick=()=>renombrarLibNU("");document.querySelectorAll("#nuS [data-nle]").forEach(b=>b.onclick=e=>{e.stopPropagation();renombrarLibNU(b.dataset.nle)});
  const bb=$("#nuBib");if(bb)bb.onclick=()=>{vaciarNU();TB.vista="todo";render()};const pp=$("#nuPap");if(pp)pp.onclick=()=>{if(typeof vPapelera==="function"){irModulo("fin");TAB="cfg";render();vPapelera()}}}
function bindNU(){bindLatNU();bindFilasNU();let tq=null;
  $("#nuQ").oninput=e=>{clearTimeout(tq);tq=setTimeout(()=>{NU.q=e.target.value;const ls=$("#nuLs");if(ls){ls.innerHTML=listaNU();bindFilasNU()}},180)};
  $("#nuN").onclick=()=>nuevaNU();if($("#nuNP"))$("#nuNP").onclick=elegirPlantillaNU;
  $("#nuSel").onchange=e=>{const [s,...v]=e.target.value.split("|");irSecNU(s,v.join("|"))}}
function nuevaNU(base){vaciarNU();const lib=NU.sec==="lib"&&NU.lib!==NU_PLANT?NU.lib:"";const x={id:uid(),tipo:"nota",titulo:"",texto:"",url:"",doi:"",autores:[],anio:"",revista:"",vol:"",num:"",pags:"",editorial:"",etiquetas:NU.sec==="etq"?[NU.etq]:[],coleccion:lib,estado:"",vence:"",fijado:false,adjuntos:[],creado:nuAhora(),editado:"",versiones:[],...(base||{})};
  NU.id=x.id;NU.ses={id:x.id,obj:x,ver:false};const n=$("#nu");if(n)n.dataset.panel="ed";document.querySelectorAll("#nuLs .nuR.on").forEach(r=>r.classList.remove("on"));pintarEdNU();setTimeout(()=>{const t=base&&base.texto?$("#nuX"):$("#nuT");if(t)t.focus()},30)}
function elegirPlantillaNU(){const P=notasU().filter(x=>x.coleccion===NU_PLANT&&!x.priv).sort((a,b)=>a.titulo.localeCompare(b.titulo));const f=hoyISO();
  dlg("📋 Nueva desde plantilla",`<p class="small muted">Las plantillas son las notas de la libreta «${NU_PLANT}». {{fecha}} se cambia por la de hoy.</p>${P.map(x=>`<button class="b" style="display:block;width:100%;text-align:left;margin:4px 0" data-npl="${esc(x.id)}">📋 ${esc(x.titulo||"Sin título")}</button>`).join("")}`,[["Cancelar","",cerrar]]);
  document.querySelectorAll("[data-npl]").forEach(b=>b.onclick=()=>{const p=P.find(x=>x.id===b.dataset.npl);cerrar();const r=s=>String(s||"").replace(/\{\{\s*fecha\s*\}\}/gi,f);nuevaNU({titulo:r(p.titulo).replace(/^plantilla:?\s*/i,""),texto:r(p.texto),etiquetas:(p.etiquetas||[]).slice()})})}
function abrirNU(id){if(NU.id===id&&$("#nuX")){const n=$("#nu");if(n)n.dataset.panel="ed";return}vaciarNU();const x=(S.biblio||[]).find(y=>y.id===id);if(!x)return;
  if(x.priv){if(typeof editarB==="function")editarB(id);return}
  NU.id=id;NU.ses={id,obj:null,ver:false};document.querySelectorAll("#nuLs .nuR").forEach(r=>r.classList.toggle("on",r.dataset.nu===id));const n=$("#nu");if(n)n.dataset.panel="ed";pintarEdNU()}
function pintarEdNU(){const E=$("#nuE");if(!E)return;const x=NU.ses&&((S.biblio||[]).find(y=>y.id===NU.ses.id)||NU.ses.obj);
  if(!x){E.innerHTML=`<div class="nuVac"><div style="font-size:42px">🗒️</div><p class="muted">Elige una nota o crea una nueva.</p><button class="b p" id="nuN2">＋ Nota</button></div>`;$("#nuN2").onclick=()=>nuevaNU();return}
  const libs=libretasU().map(l=>l.k);
  E.innerHTML=`<div class="nuEh"><button class="b s" id="nuBack">← Notas</button><span id="nuSt" class="small muted">${x.editado?"Guardado "+esc(nuFecha(x)):"Nueva"}</span><span class="sp"></span>
     <button class="b s${x.fijado?" p":""}" id="nuPin" title="Fijar arriba">📌</button><button class="b s" id="nuMas" title="Más opciones">⋯</button></div>
   <input id="nuT" class="nuT" placeholder="Título" value="${esc(x.titulo)}" autocomplete="off">
   <div class="nuMeta"><input id="nuLib" list="nuLibL" placeholder="📓 Libreta (Trabajo/UNAL = sublibreta)" value="${esc(x.coleccion||"")}"><datalist id="nuLibL">${libs.map(l=>`<option value="${esc(l)}">`).join("")}</datalist>
     <input id="nuEt" placeholder="🏷️ Etiquetas, separadas por coma" value="${esc((x.etiquetas||[]).join(", "))}"></div>
   <textarea id="nuX" placeholder="Escribe… #etiqueta · @persona · [[otra nota]] · «/» para títulos, listas y tareas">${esc(x.texto||"")}</textarea>
   <div id="nuWkP" class="nuWkP" hidden></div><div id="nuWk" class="nuWk"></div><div id="nuRelW"></div>`;
  const X=$("#nuX"),cambio=()=>{programarNU();autoAltoNU()};["nuT","nuLib","nuEt"].forEach(i=>$("#"+i).addEventListener("input",programarNU));X.addEventListener("input",()=>{cambio();sugerirWikiNU()});X.addEventListener("click",sugerirWikiNU);X.addEventListener("blur",()=>setTimeout(()=>{const p=$("#nuWkP");if(p)p.hidden=true},200));
  $("#nuLib").addEventListener("change",()=>{guardarNU();refrescarListaNU()});
  $("#nuBack").onclick=()=>{vaciarNU();const n=$("#nu");if(n)n.dataset.panel="lista";refrescarListaNU()};
  $("#nuPin").onclick=()=>{const y=asegurarNU();if(!y)return;y.fijado=!y.fijado;y.editado=nuAhora();changed();$("#nuPin").classList.toggle("p",y.fijado);refrescarListaNU()};
  $("#nuMas").onclick=()=>masNU();autoAltoNU();pintarWkNU();pintarRelNU()}
function autoAltoNU(){const X=$("#nuX");if(!X||innerWidth<800)return;X.style.height="auto";X.style.height=Math.max(260,X.scrollHeight+8)+"px"}
// guardar solo
function programarNU(){clearTimeout(NU.t);const st=$("#nuSt");if(st)st.textContent="Escribiendo…";NU.t=setTimeout(()=>{NU.t=null;guardarNU()},700)}
function vaciarNU(){if(NU.t){clearTimeout(NU.t);NU.t=null;guardarNU()}}
function asegurarNU(){const s=NU.ses;if(!s)return null;let x=(S.biblio||[]).find(y=>y.id===s.id);if(!x&&s.obj){x=s.obj;(S.biblio=S.biblio||[]).push(x);s.obj=null}return x}
function guardarNU(){const s=NU.ses;if(!s||!$("#nuT"))return;const t=$("#nuT").value.trim().slice(0,400),tx=$("#nuX").value.slice(0,300000),lib=nuLibNorm($("#nuLib").value),et=[...new Set($("#nuEt").value.split(",").map(v=>v.replace(/^#/,"").trim()).filter(Boolean))].slice(0,30);
  let x=(S.biblio||[]).find(y=>y.id===s.id);if(!x){if(!t&&!tx.trim())return;x=asegurarNU()}
  const igual=x.titulo===t&&x.texto===tx&&(x.coleccion||"")===lib&&JSON.stringify(x.etiquetas||[])===JSON.stringify(et);if(igual&&x.editado)return;
  if(!s.ver&&(x.titulo||x.texto)&&(x.titulo!==t||x.texto!==tx)){(x.versiones=x.versiones||[]).push({t:x.editado||x.creado,titulo:x.titulo,texto:x.texto});x.versiones=x.versiones.slice(-30);s.ver=true}
  Object.assign(x,{titulo:t,texto:tx,coleccion:lib,etiquetas:et,editado:nuAhora()});changed();
  const st=$("#nuSt");if(st)st.textContent="Guardado ✓ "+new Date().toTimeString().slice(0,5);
  const r=document.querySelector(`#nuLs [data-nu="${CSS.escape(x.id)}"]`);if(r){r.outerHTML=filaNU(x);bindFilasNU()}else refrescarListaNU();pintarWkNU();if(!$("#nuPer"))pintarRelNU()}
// [[ ]]: sugerencias, enlaces y menciones
function sugerirWikiNU(){const X=$("#nuX"),P=$("#nuWkP");if(!X||!P)return;const a=X.value.slice(0,X.selectionStart),m=a.match(/\[\[([^\]\n]{0,40})$/);if(!m){P.hidden=true;return}
  const q=claveF(m[1]),L=notasU().filter(x=>x.titulo&&!x.priv&&x.id!==NU.id&&(!q||claveF(x.titulo).includes(q))).slice(0,6);
  P.innerHTML=L.map(x=>`<button type="button" data-wk="${esc(x.titulo)}">${bIco(x.tipo)} ${esc(x.titulo)}</button>`).join("")+(m[1].trim()?`<button type="button" data-wk="${esc(m[1].trim())}">＋ Nueva: «${esc(m[1].trim())}»</button>`:"");P.hidden=!P.innerHTML;
  P.querySelectorAll("[data-wk]").forEach(b=>b.onmousedown=e=>{e.preventDefault();const i=X.selectionStart,ini=i-m[1].length;X.value=X.value.slice(0,ini)+b.dataset.wk+"]]"+X.value.slice(i);const c=ini+b.dataset.wk.length+2;X.setSelectionRange(c,c);P.hidden=true;programarNU()})}
function pintarWkNU(){const W=$("#nuWk");if(!W)return;const tx=($("#nuX")||{}).value||"",ti=($("#nuT")||{}).value||"";const links=[...new Set([...tx.matchAll(/\[\[([^\]\n]{1,150})\]\]/g)].map(m=>m[1].trim()))];
  const yo=NU.ses&&((S.biblio||[]).find(y=>y.id===NU.ses.id)||NU.ses.obj),M=yo&&ti?menciones2({...yo,titulo:ti}):[];
  W.innerHTML=(links.length?`<div class="small"><b>Enlaces:</b> ${links.map(l=>{const y=bPorTitulo(l);return`<a href="#" data-wko="${esc(l)}" class="wiki ${y?"":"nueva"}">${esc(l)}</a>`}).join(" · ")}</div>`:"")+(M.length?`<div class="small"><b>Mencionada en:</b> ${M.map(y=>`<a href="#" data-nuo="${esc(y.id)}">${esc(y.titulo||"Sin título")}</a>`).join(" · ")}</div>`:"");
  W.querySelectorAll("[data-wko]").forEach(a=>a.onclick=e=>{e.preventDefault();const y=bPorTitulo(a.dataset.wko);if(y)abrirNU(y.id);else nuevaNU({titulo:a.dataset.wko})});
  W.querySelectorAll("[data-nuo]").forEach(a=>a.onclick=e=>{e.preventDefault();abrirNU(a.dataset.nuo)})}
// personas y relacionado (gastos, eventos, otras notas…): los mismos vínculos de toda la app
function pintarRelNU(){const W=$("#nuRelW");if(!W)return;const id=NU.ses&&NU.ses.id,x=id&&(S.biblio||[]).find(y=>y.id===id);if(!x){W.innerHTML="";return}const key="b:"+x.id;
  const ya=ligados(key).filter(v=>v.key.startsWith("f:")).map(v=>v.key.slice(2));
  W.innerHTML=(typeof filaPersonas==="function"?filaPersonas("nuPer",ya,(fid,on)=>{if(on)ligar(key,"f:"+fid);else desligar(key,"f:"+fid);changed();relPintarNU()},"👥 Personas en esta nota"):"")+`<div id="relBox" class="card relbox nuRelB" data-key="${esc(key)}"></div>`;
  if(typeof pintarPS4==="function")pintarPS4("nuPer");relPintarNU()}
function relPintarNU(){const b=document.querySelector("#nuRelW .nuRelB");if(!b||$("#dlg").open)return;b.id="relBox";try{pintarRel()}catch(e){console.warn(e)}}
// mientras haya una ventana abierta, el panel de la nota cede su id para que la ventana tenga su propio «Relacionado»
new MutationObserver(()=>{const b=document.querySelector("#nuRelW .nuRelB");if(!b)return;if($("#dlg").open){b.id="relBoxN"}else{const o=$("#dlgB #relBox");if(o)o.remove();b.id="relBox";try{pintarRel()}catch(e){}if($("#nuPer")&&typeof pintarPS4==="function"){const x=NU.ses&&(S.biblio||[]).find(y=>y.id===NU.ses.id);if(x&&PS4.nuPer){PS4.nuPer.sel=new Set(ligados("b:"+x.id).filter(v=>v.key.startsWith("f:")).map(v=>v.key.slice(2)));pintarPS4("nuPer")}}}}).observe(document.getElementById("dlg")||document.body,{attributes:true,attributeFilter:["open"]});
// ⋯ más opciones
function masNU(){vaciarNU();const x=asegurarNU();if(!x){aviso("Escribe algo primero");return}
  dlg("⋯ "+(x.titulo||"Nota"),`<div class="nuMasL">
    <button class="b" data-nm="ficha">🗂️ Ficha completa (archivos, tipo, fecha de vencimiento…)</button>
    <button class="b" data-nm="hist" ${(x.versiones||[]).length?"":"disabled"}>🕘 Historial de cambios (${(x.versiones||[]).length})</button>
    <button class="b" data-nm="mov">📓 Mover a libreta…</button>
    <button class="b" data-nm="dup">📄 Duplicar</button>
    <button class="b" data-nm="plant">📋 Guardar una copia como plantilla</button>
    ${typeof alDiarioB==="function"?`<button class="b" data-nm="dia">📔 Pasar al Diario</button>`:""}
    <button class="b" data-nm="del" style="color:var(--bad)">🗑 Borrar (va a la papelera)</button></div>`,[["Cerrar","",cerrar]]);
  const on=(k,f)=>{const b=document.querySelector(`[data-nm="${k}"]`);if(b)b.onclick=f};
  on("ficha",()=>{cerrar();editarB(x.id);$("#dlg").addEventListener("close",()=>{if(TB.vista==="notas"&&MOD==="bib"){NU.ses={id:x.id,obj:null,ver:false};vNotasU()}},{once:true})});
  on("hist",()=>{cerrar();historialB(x)});
  on("mov",()=>{cerrar();elegirLibNU(x.id)});
  on("dup",()=>{cerrar();nuevaNU({titulo:(x.titulo||"")+" (copia)",texto:x.texto,etiquetas:(x.etiquetas||[]).slice(),coleccion:x.coleccion});setTimeout(()=>guardarNU(),50)});
  on("plant",()=>{const p={...structuredClone(x),id:uid(),coleccion:NU_PLANT,fijado:false,versiones:[],adjuntos:[],creado:nuAhora(),editado:nuAhora()};delete p.priv;(S.biblio=S.biblio||[]).push(p);changed();cerrar();refrescarListaNU();aviso("📋 Plantilla guardada en la libreta «Plantillas»")});
  on("dia",()=>{cerrar();alDiarioB([x.id])});
  on("del",()=>{cerrar();borrarConPapelera("biblio",x.id);NU.id=null;NU.ses=null;vNotasU()})}
function renombrarLibNU(k){const nueva=!k;dlg(nueva?"📓 Nueva libreta":"✎ Libreta «"+k+"»",`<label>Nombre</label><input id="nuLN" value="${esc(k)}" placeholder="Ej: Trabajo/UNAL" style="width:100%"><p class="small muted">Con «/» queda dentro de otra: «Trabajo/UNAL» es una sublibreta de «Trabajo». ${nueva?"Se crea con una primera nota vacía para que aparezca.":"Las notas y sublibretas se mueven con el nuevo nombre."}</p>`,
  [["Cancelar","",cerrar],[nueva?"Crear":"Guardar","p",()=>{const n=nuLibNorm($("#nuLN").value);if(!n)return;cerrar();
    if(nueva){NU.sec="lib";NU.lib=n;vNotasU();nuevaNU();return}
    const ah=nuAhora();let c=0;for(const x of S.biblio||[]){if(x.coleccion===k||(x.coleccion||"").startsWith(k+"/")){x.coleccion=n+x.coleccion.slice(k.length);x.editado=ah;c++}}if(c)changed();if(NU.sec==="lib"&&(NU.lib===k||NU.lib.startsWith(k+"/")))NU.lib=n+NU.lib.slice(k.length);vNotasU();aviso(`📓 ${c} nota${c===1?"":"s"} movida${c===1?"":"s"}`)}]]);
  setTimeout(()=>{const i=$("#nuLN");if(i)i.focus()},30)}

// ---------------------------------------------------------------- enganches
CAMPOS_ESC.push("nuX");
window.addEventListener("load",()=>{
  const nav=$("#tabsB");if(nav&&!nav.querySelector('[data-tb="notas"]'))nav.insertAdjacentHTML("afterbegin",'<button data-tb="notas">🗒️ Notas</button>');
  if(typeof TB!=="undefined"&&TB.vista==="todo")TB.vista="notas";
  const vb=window.vBiblio;if(typeof vb==="function")window.vBiblio=function(){if(TB.vista!=="notas"){vaciarNU();return vb.apply(this,arguments)}syncTabsB();
    // si estás escribiendo, no se redibuja el editor (no pierdes el cursor): solo la lista
    const X=$("#nuX");if(X&&document.activeElement&&$("#nu")&&($("#nu").contains(document.activeElement))){refrescarListaNU();return}vNotasU()};
  const rn=window.render;if(typeof rn==="function")window.render=function(){if(NU.t&&!(typeof MOD!=="undefined"&&MOD==="bib"&&TB.vista==="notas"))vaciarNU();return rn.apply(this,arguments)};
  document.addEventListener("visibilitychange",()=>{if(document.hidden)vaciarNU()});window.addEventListener("pagehide",vaciarNU);
});
