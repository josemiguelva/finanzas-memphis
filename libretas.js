"use strict";
// =====================================================================================================
// Memphis · 🗒️ NOTAS estilo UpNote (vista de Biblioteca). Usa las mismas notas de S.biblio; no cambia cómo se guardan.
//  · PC: 3 columnas (libretas y etiquetas · lista · nota abierta). Celular: lista → nota a pantalla completa.
//  · Se guarda solo mientras escribes (con historial de versiones por sesión de edición).
//  · Libretas = campo «coleccion»; «Trabajo/UNAL» es una sublibreta de «Trabajo». La libreta «Plantillas» da las plantillas.
//  · [[Otra nota]] con sugerencias al escribir; abajo: enlaces de la nota y «Mencionada en».
// =====================================================================================================
const NU_TIPOS=new Set(["nota","idea","cita","clase"]);const NU_PLANT="Plantillas";
const NU={sec:"todas",lib:"",etq:"",q:"",id:null,ses:null,t:null,leer:false,orden:"editado",vis:true,cls:"notas"};
const nuAhora=()=>new Date().toISOString();
const nuFecha=x=>{const t=x.editado||x.creado||"";if(!t)return"";const d=new Date(t);if(isNaN(d))return"";const f=d.toLocaleDateString("sv");return f===hoyISO()?d.toTimeString().slice(0,5):fechaCorta(f)+(f.slice(0,4)!==hoyISO().slice(0,4)?" "+f.slice(2,4):"")};
const nuLibNorm=s=>String(s||"").split("/").map(p=>p.trim()).filter(Boolean).join("/").slice(0,120);
const NU_DIA="📔 Nota diaria",NU_PX=new Map();
// las notas del Diario (Inicio/Agenda) se muestran en Notas como la MISMA nota (un Proxy que solo
// añade la libreta virtual «Nota diaria»); editar aquí cambia la entrada del Diario y al revés.
function pxDia(e){let p=NU_PX.get(e.id);if(p&&p.__t===e)return p;p=new Proxy(e,{get(t,k){if(k==="__dia")return true;if(k==="__t")return t;if(k==="coleccion")return t.coleccion||NU_DIA;if(k==="etiquetas")return t.etiquetas||[];return t[k]},
  set(t,k,v){if(k==="coleccion"){if(!v||v===NU_DIA)delete t.coleccion;else t.coleccion=v}else t[k]=v;return true}});NU_PX.set(e.id,p);return p}
function notasDiaNU(){return(S.diario||[]).filter(e=>e.tipo==="nota"&&!e.oculto&&!e.gcal).map(pxDia)}
function nuObj(id){const b=(S.biblio||[]).find(y=>y.id===id);if(b)return b;const e=(S.diario||[]).find(y=>y.id===id&&y.tipo==="nota");return e?pxDia(e):undefined}
function nuK(id){const x=nuObj(id);return(x&&x.__dia?"d:":"b:")+id}
function tituloNU(x){return x.titulo||(x.__dia&&x.fecha?"📔 "+new Date(x.fecha+"T12:00").toLocaleDateString("es-CO",{weekday:"short",day:"numeric",month:"short",year:"numeric"}):"Sin título")}
function notasU(){return(S.biblio||[]).concat(notasDiaNU())}
// tipo de elemento para el filtro de Notas (videos y redes, web, documentos…)
const NU_RED=/youtu\.?be|facebook\.com|fb\.watch|instagram\.com|tiktok\.com|(^|\/\/)(www\.)?(x|twitter)\.com|threads\.net|vimeo\.com/i;
function clsNU(x){if(x.__dia||NU_TIPOS.has(x.tipo))return"notas";if(x.tipo==="enlace")return NU_RED.test(x.url||"")?"redes":"web";if(x.tipo==="pdf"||x.tipo==="documento")return"doc";if(x.tipo==="referencia")return"ref";if(x.tipo==="libro")return"libro";return"notas"}
const NU_CLS=[["","Todo"],["notas","📝 Notas"],["redes","▶️ Videos y redes"],["web","🔗 Páginas web"],["doc","📄 PDF y documentos"],["ref","🔬 Referencias"],["libro","📕 Libros"]];
function libretasU(){const c={};for(const l of S.colecciones||[]){const P=nuLibNorm(l).split("/");for(let i=1;i<=P.length;i++){const k=P.slice(0,i).join("/");if(k&&!(k in c))c[k]=0}}for(const x of notasU()){if(!x.coleccion)continue;const P=x.coleccion.split("/");for(let i=1;i<=P.length;i++){const k=P.slice(0,i).join("/");c[k]=(c[k]||0)+1}}if(!c[NU_DIA])c[NU_DIA]=0;return Object.keys(c).sort((a,b)=>(b===NU_DIA)-(a===NU_DIA)||a.localeCompare(b,"es")).map(k=>({k,n:c[k],niv:k===NU_DIA?0:k.split("/").length-1,nom:k===NU_DIA?k:k.split("/").pop()}))}
function filtrarNU(){let L=notasU();if(NU.cls)L=L.filter(x=>clsNU(x)===NU.cls);const q=claveF(NU.q||""),dentro=(x,l)=>x.coleccion===l||(x.coleccion||"").startsWith(l+"/");
  if(NU.sec==="fijadas")L=L.filter(x=>x.fijado);else if(NU.sec==="recientes"){const d=masDias(hoyISO(),-14);L=L.filter(x=>(x.editado||x.creado).slice(0,10)>=d)}
  else if(NU.sec==="sinlib")L=L.filter(x=>!x.coleccion);else if(NU.sec==="lib")L=L.filter(x=>dentro(x,NU.lib));else if(NU.sec==="etq")L=L.filter(x=>etiquetasDe(x).some(e=>claveF(e)===claveF(NU.etq)));
  if(NU.sec!=="lib"||!dentro({coleccion:NU.lib},NU_PLANT))L=L.filter(x=>!(x.coleccion===NU_PLANT||(x.coleccion||"").startsWith(NU_PLANT+"/"))||NU.sec==="lib");
  if(q)L=L.filter(x=>!x.priv&&claveF(x.titulo+" "+x.texto).includes(q));
  const cmp=NU.orden==="titulo"?(a,b)=>(a.titulo||"~").localeCompare(b.titulo||"~","es"):NU.orden==="creado"?(a,b)=>b.creado.localeCompare(a.creado):(a,b)=>(b.editado||b.creado).localeCompare(a.editado||a.creado);
  return L.sort((a,b)=>(b.fijado-a.fijado)||cmp(a,b))}
function tituloSec(){return NU.sec==="tareas"?"☑️ Tareas de todas tus notas":NU.sec==="fijadas"?"📌 Fijadas":NU.sec==="recientes"?"🕒 Recientes":NU.sec==="sinlib"?"📄 Sin libreta":NU.sec==="lib"?"📓 "+NU.lib.split("/").join(" › "):NU.sec==="etq"?"🏷️ "+NU.etq:"🗒️ Todas las notas"}
function previaNU(x){if(x.priv)return"🔒 Nota privada";return String(x.texto||"").replace(/\[\[([^\]]+)\]\]/g,"$1").replace(/[#*_>`~=]+|^\s*[-+]\s*\[.\]\s*/gm,"").replace(/\s+/g," ").trim().slice(0,140)}
function filaNU(x){return`<div class="nuR${x.id===NU.id?" on":""}" data-nu="${esc(x.id)}" draggable="true"><div class="nuRt">${x.fijado?"📌 ":""}${x.priv?"🔒 ":""}${!x.__dia&&!NU_TIPOS.has(x.tipo)&&typeof bIco==="function"?bIco(x.tipo)+" ":""}<b>${esc(x.priv?"Nota privada":tituloNU(x))}</b></div>
  <div class="nuRp small muted">${esc(previaNU(x))||"&nbsp;"}</div><div class="nuRf small muted">${esc(nuFecha(x))}${x.coleccion&&NU.sec!=="lib"?` · 📓 ${esc(x.coleccion.split("/").pop())}`:""}${(x.adjuntos||[]).length?` · 📎 ${x.adjuntos.length}`:""}</div></div>`}
function lateralNU(){const L=notasU(),E={};for(const x of L)for(const e of etiquetasDe(x))E[e]=(E[e]||0)+1;const ets=Object.entries(E).sort((a,b)=>b[1]-a[1]),LB=libretasU(),fq=claveF(NU.fq||""),okF=t=>!fq||claveF(t).includes(fq),plg=k=>{try{return localStorage.getItem("memphisNuPleg_"+k)==="1"}catch(e){return false}};
  const it=(sec,ic,l,n,extra="")=>`<button class="nuS1${NU.sec===sec&&(!extra||extra===(sec==="lib"?NU.lib:NU.etq))?" on":""}" data-ns="${sec}" ${extra?`data-nv="${esc(extra)}"`:""}>${ic} <span>${esc(l)}</span><i>${n||""}</i></button>`;
  return`${it("todas","🗒️","Todas",L.filter(x=>!(x.coleccion||"").startsWith(NU_PLANT)).length)}${it("fijadas","📌","Fijadas",L.filter(x=>x.fijado).length)}${it("recientes","🕒","Recientes","")}${it("sinlib","📄","Sin libreta",L.filter(x=>!x.coleccion).length)}${(()=>{const T=tareasNU().filter(t=>!t.hecha),v=T.filter(t=>t.fecha&&t.fecha<=hoyISO()).length;return it("tareas","☑️","Tareas",v?`<b class="nuVen">${v}</b>`:(T.length||""))})()}
   ${LB.length+ets.length>12?`<input id="nuFq" type="search" placeholder="🔎 Filtrar libretas y etiquetas" value="${esc(NU.fq||"")}" autocomplete="off" style="width:100%;margin:6px 0">`:""}
   <div class="nuSh"><button class="nuPl" data-npl="lib" aria-expanded="${!plg("lib")}">${plg("lib")?"▸":"▾"} Libretas <i>${LB.length}</i></button><button class="b s" id="nuLibN" title="Nueva libreta">＋</button></div>${plg("lib")&&!fq?"":LB.filter(l=>okF(l.k)).map(l=>`<div class="nuLi" style="padding-left:${l.niv*14}px">${it("lib",l.k===NU_PLANT?"📋":l.niv?"↳":"📓",l.nom,l.n,l.k)}<button class="nuLe" data-nle="${esc(l.k)}" title="Renombrar o mover">✎</button></div>`).join("")||`<p class="small muted" style="margin:4px 8px">Escribe una libreta en cualquier nota para crearla.</p>`}
   ${ets.length?`<div class="nuSh"><button class="nuPl" data-npl="etq" aria-expanded="${!plg("etq")}">${plg("etq")?"▸":"▾"} Etiquetas <i>${ets.length}</i></button></div>${plg("etq")&&!fq?"":ets.filter(([e])=>okF(e)).map(([e,n])=>`<div class="nuLi">${it("etq","#",e,n,e)}<button class="nuLe" data-nee="${esc(e)}" title="Renombrar o unir con otra">✎</button></div>`).join("")}`:""}
   <div class="nuSh"><span>Más</span></div><button class="nuS1" id="nuBib">📚 <span>Biblioteca completa</span></button><button class="nuS1" id="nuPap">🗑️ <span>Papelera</span></button><button class="nuS1" id="nuWA">💬 <span>Importar chat de WhatsApp</span></button>`}
function selMovilNU(){const ops=[["todas","","🗒️ Todas"],["tareas","","☑️ Tareas"],["fijadas","","📌 Fijadas"],["recientes","","🕒 Recientes"],["sinlib","","📄 Sin libreta"],...libretasU().map(l=>["lib",l.k,"📓 "+l.k.split("/").join(" › ")])];const cur=NU.sec+"|"+(NU.sec==="lib"?NU.lib:NU.sec==="etq"?NU.etq:"");
  return`<select id="nuSel">${ops.map(([s,v,l])=>`<option value="${s}|${esc(v)}" ${cur===s+"|"+v?"selected":""}>${esc(l)}</option>`).join("")}${NU.sec==="etq"?`<option selected value="etq|${esc(NU.etq)}">🏷️ ${esc(NU.etq)}</option>`:""}</select>`}
function tareasNU(){return typeof todasTareas==="function"?todasTareas():[]}
function listaTareasNU(){const T=tareasNU(),hoy=hoyISO(),q=claveF(NU.q||"");const L=T.filter(t=>!q||claveF(t.texto).includes(q));
  const g=[["⚠️ Vencidas",L.filter(t=>!t.hecha&&t.fecha&&t.fecha<hoy)],["📅 Hoy",L.filter(t=>!t.hecha&&t.fecha===hoy)],["🔜 Próximas",L.filter(t=>!t.hecha&&t.fecha>hoy)],["📝 Sin fecha",L.filter(t=>!t.hecha&&!t.fecha)],["✓ Hechas",L.filter(t=>t.hecha).slice(-30).reverse()]];
  const ico=t=>t.k==="d"?"📔":t.k==="s"?"🩺":"🗒️",nom=t=>t.k==="b"?(t.o.titulo||"Nota"):t.k==="d"?(t.o.titulo||"Diario "+fechaCorta(t.o.fecha)):(t.o.titulo||"Salud");
  const fila=t=>`<div class="nuT1${t.hecha?" hecha":""}" data-ntk="${esc(t.key)}" data-ntl="${t.linea}"><input type="checkbox" ${t.hecha?"checked":""} aria-label="Hecha"><div class="nuT1b"><div>${mdInline(t.texto)}</div>
    <div class="small muted">${t.fecha?`<span class="${!t.hecha&&t.fecha<hoy?"neg":""}">${t.fecha===hoy?"hoy":esc(fechaCorta(t.fecha))}${t.hora?" "+esc(t.hora):""}</span>${t.hora&&!t.hecha?" 🔔":""} · `:""}${ico(t)} ${esc(nom(t).slice(0,40))}</div></div></div>`;
  const out=g.filter(([,x])=>x.length).map(([l,x])=>!l.startsWith("✓")||NU.q?`<div class="nuTg">${l} <span class="muted">${x.length}</span></div>${x.slice(0,150).map(fila).join("")}`:`<details class="nuTg2"><summary class="nuTg">${l} <span class="muted">${x.length}</span></summary>${x.map(fila).join("")}</details>`).join("");
  return out||`<p class="small muted" style="padding:12px">No tienes tareas. Escribe en cualquier nota una línea como<br><code>- [ ] Enviar programa mañana 9:00</code><br>(o usa «/» → Tarea). Si tiene hora, te aviso.</p>`}
function bindTareasNU(){document.querySelectorAll("#nuLs [data-ntk]").forEach(r=>{const t=()=>tareasNU().find(x=>x.key===r.dataset.ntk&&x.linea===+r.dataset.ntl);
  r.querySelector("input").onclick=e=>{e.stopPropagation();const x=t();if(!x)return;if(NU.id&&x.key===nuK(NU.id))vaciarNU();marcarTarea(x,e.target.checked);if(NU.id&&x.key===nuK(NU.id)){const X=$("#nuX");if(X)X.value=x.o.texto;pintarTarNU()}setTimeout(refrescarListaNU,250)};
  r.onclick=()=>{const x=t();if(!x)return;if(x.k==="b")abrirNU(x.o.id);else if(typeof abrirItem==="function")abrirItem(x.key)}})}
function listaNU(){if(NU.sec==="tareas")return listaTareasNU();const L=filtrarNU();return L.length?L.slice(0,400).map(filaNU).join(""):`<p class="small muted" style="padding:12px">${NU.q?"Nada coincide con la búsqueda.":"No hay notas aquí todavía. Toca ＋ para escribir una."}</p>`}
function vNotasU(){const plant=notasU().filter(x=>x.coleccion===NU_PLANT);
  $("#view").innerHTML=`<div class="nu" id="nu" data-panel="${NU.id?"ed":"lista"}"><aside class="nuS" id="nuS">${lateralNU()}</aside>
   <section class="nuL"><div class="nuLh"><div class="nuLt"><b id="nuTit">${esc(tituloSec())}</b>${selMovilNU()}</div><div class="nuLb2"><input id="nuQ" type="search" placeholder="🔎 Buscar notas" value="${esc(NU.q)}"><button class="b p" id="nuN" title="Nueva nota">＋ Nota</button>${plant.length?`<button class="b" id="nuNP" title="Nueva desde plantilla">📋</button>`:""}</div></div>${NU.sec==="tareas"?"":`<div class="nuOrd small"><label>Mostrar <select id="nuCls">${NU_CLS.map(([k,l])=>`<option value="${k}" ${NU.cls===k?"selected":""}>${l}</option>`).join("")}</select></label> <label>Ordenar <select id="nuOrd"><option value="editado" ${NU.orden==="editado"?"selected":""}>Editadas recientemente</option><option value="creado" ${NU.orden==="creado"?"selected":""}>Creadas recientemente</option><option value="titulo" ${NU.orden==="titulo"?"selected":""}>Título (A–Z)</option></select></label></div>`}<div class="nuLs" id="nuLs">${listaNU()}</div></section>
   <section class="nuE" id="nuE"></section></div>`;
  bindNU();pintarEdNU()}
function refrescarListaNU(){const ls=$("#nuLs");if(ls)ls.innerHTML=listaNU();const s=$("#nuS");if(s){s.innerHTML=lateralNU();bindLatNU()}const t=$("#nuTit");if(t)t.textContent=tituloSec();bindFilasNU()}
function bindFilasNU(){if(NU.sec==="tareas")bindTareasNU();document.querySelectorAll("#nuLs [data-nu]").forEach(r=>{r.onclick=()=>abrirNU(r.dataset.nu);r.ondragstart=e=>{vaciarNU();e.dataTransfer.setData("text/nu",r.dataset.nu);e.dataTransfer.effectAllowed="move";document.body.classList.add("nuArr")};r.ondragend=()=>document.body.classList.remove("nuArr")})}
function irSecNU(sec,v){vaciarNU();NU.sec=sec;if(sec==="lib")NU.lib=v||"";if(sec==="etq")NU.etq=v||"";NU.id=null;NU.ses=null;vNotasU()}
function moverNU(id,lib){const x=nuObj(id);if(!x)return;lib=nuLibNorm(lib);if((x.coleccion||"")===lib)return;const antes=x.coleccion||"";x.coleccion=lib;x.editado=nuAhora();changed();
  if(NU.id===id&&$("#nuLib"))$("#nuLib").value=lib;refrescarListaNU();deshacer(`📓 «${(x.titulo||"Nota").slice(0,30)}» → ${lib?lib.split("/").join(" › "):"Sin libreta"}`,()=>{x.coleccion=antes;x.editado=nuAhora();changed();if(NU.id===id&&$("#nuLib"))$("#nuLib").value=antes;refrescarListaNU()})}
function elegirLibNU(id){const L=libretasU().filter(l=>l.k!==NU_PLANT&&(l.k!==NU_DIA||(nuObj(id)||{}).__dia));dlg("📓 Mover a libreta",`<div class="nuMasL"><button class="b" data-nmv="">📄 Sin libreta</button>${L.map(l=>`<button class="b" data-nmv="${esc(l.k)}" style="padding-left:${12+l.niv*16}px">${l.niv?"↳":"📓"} ${esc(l.nom)}</button>`).join("")}</div><label>O una nueva</label><input id="nuMvN" placeholder="Ej: Trabajo/UNAL" style="width:100%">`,
  [["Cancelar","",cerrar],["Mover a la nueva","p",()=>{const n=$("#nuMvN").value;if(!nuLibNorm(n))return;cerrar();moverNU(id,n)}]]);document.querySelectorAll("[data-nmv]").forEach(b=>b.onclick=()=>{cerrar();moverNU(id,b.dataset.nmv)})}
function bindLatNU(){document.querySelectorAll("#nuS [data-ns]").forEach(b=>b.onclick=()=>irSecNU(b.dataset.ns,b.dataset.nv));
  document.querySelectorAll('#nuS [data-ns="lib"],#nuS [data-ns="sinlib"]').forEach(b=>{b.ondragover=e=>{if([...e.dataTransfer.types].includes("text/nu")){e.preventDefault();b.classList.add("drop")}};b.ondragleave=()=>b.classList.remove("drop");
    b.ondrop=e=>{e.preventDefault();b.classList.remove("drop");const id=e.dataTransfer.getData("text/nu");if(id)moverNU(id,b.dataset.ns==="lib"?b.dataset.nv:"")}});
  document.querySelectorAll("#nuS [data-npl]").forEach(b=>b.onclick=()=>{const k=b.dataset.npl;try{localStorage.setItem("memphisNuPleg_"+k,b.getAttribute("aria-expanded")==="true"?"1":"0")}catch(e){}const S1=$("#nuS");if(S1)S1.innerHTML=lateralNU();bindLatNU()});
  const fqI=$("#nuFq");if(fqI)fqI.oninput=()=>{NU.fq=fqI.value;clearTimeout(fqI._t);fqI._t=setTimeout(()=>{const S1=$("#nuS");if(!S1)return;S1.innerHTML=lateralNU();bindLatNU();const i=$("#nuFq");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}},200)};
  document.querySelectorAll("#nuS [data-nee]").forEach(b=>b.onclick=e=>{e.stopPropagation();const de=b.dataset.nee;if(typeof pideNombre!=="function"||typeof renombrarEtq!=="function")return;
    const L={};for(const x of notasU())for(const t of etiquetasDe(x))L[t]=1;pideNombre("✏️ Renombrar #"+de+" (si escribes una que ya existe, se unen)",de,Object.keys(L),n=>{renombrarEtq(de,n);if(NU.sec==="etq"&&claveF(NU.etq)===claveF(de))NU.etq=n;vNotasU()})});
  const ln=$("#nuLibN");if(ln)ln.onclick=()=>renombrarLibNU("");document.querySelectorAll("#nuS [data-nle]").forEach(b=>b.onclick=e=>{e.stopPropagation();renombrarLibNU(b.dataset.nle)});
  const bb=$("#nuBib");if(bb)bb.onclick=()=>{vaciarNU();TB.vista="todo";render()};const pp=$("#nuPap");if(pp)pp.onclick=()=>{if(typeof vPapelera==="function"){irModulo("fin");TAB="cfg";render();vPapelera()}}}
function bindNU(){bindLatNU();bindFilasNU();let tq=null;
  $("#nuQ").oninput=e=>{clearTimeout(tq);tq=setTimeout(()=>{NU.q=e.target.value;const ls=$("#nuLs");if(ls){ls.innerHTML=listaNU();bindFilasNU()}},180)};
  $("#nuN").onclick=()=>nuevaNU();if($("#nuNP"))$("#nuNP").onclick=elegirPlantillaNU;
  $("#nuSel").onchange=e=>{const [s,...v]=e.target.value.split("|");irSecNU(s,v.join("|"))};if($("#nuOrd"))$("#nuOrd").onchange=e=>{NU.orden=e.target.value;try{localStorage.setItem("memphisNuOrd",NU.orden)}catch(_){}refrescarListaNU()}}
function nuevaNU(base){vaciarNU();const lib=NU.sec==="lib"&&NU.lib!==NU_PLANT?NU.lib:"";const x={id:uid(),tipo:"nota",titulo:"",texto:"",url:"",doi:"",autores:[],anio:"",revista:"",vol:"",num:"",pags:"",editorial:"",etiquetas:NU.sec==="etq"?[NU.etq]:[],coleccion:lib,estado:"",vence:"",fijado:false,adjuntos:[],creado:nuAhora(),editado:"",versiones:[],...(base||{})};
  NU.id=x.id;NU.ses={id:x.id,obj:x,ver:false};const n=$("#nu");if(n)n.dataset.panel="ed";document.querySelectorAll("#nuLs .nuR.on").forEach(r=>r.classList.remove("on"));pintarEdNU();setTimeout(()=>{const t=base&&base.texto?(NU.vis&&$("#nuVW")&&!$("#nuVW").hidden?$("#nuV"):$("#nuX")):$("#nuT");if(t)t.focus()},30)}
function elegirPlantillaNU(){const P=notasU().filter(x=>x.coleccion===NU_PLANT&&!x.priv).sort((a,b)=>a.titulo.localeCompare(b.titulo));const f=hoyISO();
  dlg("📋 Nueva desde plantilla",`<p class="small muted">Las plantillas son las notas de la libreta «${NU_PLANT}». {{fecha}} se cambia por la de hoy.</p>${P.map(x=>`<button class="b" style="display:block;width:100%;text-align:left;margin:4px 0" data-npl="${esc(x.id)}">📋 ${esc(x.titulo||"Sin título")}</button>`).join("")}`,[["Cancelar","",cerrar]]);
  document.querySelectorAll("[data-npl]").forEach(b=>b.onclick=()=>{const p=P.find(x=>x.id===b.dataset.npl);cerrar();const r=s=>String(s||"").replace(/\{\{\s*fecha\s*\}\}/gi,f);nuevaNU({titulo:r(p.titulo).replace(/^plantilla:?\s*/i,""),texto:r(p.texto),etiquetas:(p.etiquetas||[]).slice()})})}
function abrirNU(id){if(NU.id===id&&$("#nuX")){const n=$("#nu");if(n)n.dataset.panel="ed";return}vaciarNU();const x=nuObj(id);if(!x)return;
  if(x.priv){if(x.__dia)editarD(id);else if(typeof editarB==="function")editarB(id);return}
  NU.id=id;NU.ses={id,obj:null,ver:false};document.querySelectorAll("#nuLs .nuR").forEach(r=>r.classList.toggle("on",r.dataset.nu===id));const n=$("#nu");if(n)n.dataset.panel="ed";pintarEdNU()}
function pintarEdNU(){const E=$("#nuE");if(!E)return;const x=NU.ses&&(nuObj(NU.ses.id)||NU.ses.obj);
  if(!x){E.innerHTML=`<div class="nuVac"><div style="font-size:42px">🗒️</div><p class="muted">Elige una nota o crea una nueva.</p><button class="b p" id="nuN2">＋ Nota</button></div>`;$("#nuN2").onclick=()=>nuevaNU();return}
  const libs=libretasU().map(l=>l.k);
  E.innerHTML=`<div class="nuEh"><button class="b s" id="nuBack">←<span class="nuLb"> Notas</span></button><span id="nuSt" class="small muted">${x.editado?"Guardado "+esc(nuFecha(x)):"Nueva"}</span><span class="sp"></span><button class="b s" id="nuLeer" title="Alternar lectura y edición">${NU.leer?'✎<span class="nuLb"> Editar</span>':'👁<span class="nuLb"> Leer</span>'}</button><button class="b s${x.fijado?" p":""}" id="nuPin" title="Fijar arriba">📌</button><button class="b s" id="nuMas" title="Más opciones">⋯</button></div>
   <input id="nuT" class="nuT" placeholder="Título" value="${esc(x.titulo)}" autocomplete="off">
   <div class="nuMeta"><input id="nuLib" list="nuLibL" placeholder="📓 Libreta (Trabajo/UNAL = sublibreta)" value="${esc(x.coleccion||"")}"><datalist id="nuLibL">${libs.map(l=>`<option value="${esc(l)}">`).join("")}</datalist>
     <input id="nuEt" placeholder="🏷️ Etiquetas, separadas por coma" value="${esc((x.etiquetas||[]).join(", "))}"></div>
   <textarea id="nuX" ${NU.leer?"hidden":""} placeholder="Escribe… #etiqueta · @persona · [[otra nota]] · «/» para títulos, listas y tareas (- [ ] tarea mañana 9:00)">${esc(x.texto||"")}</textarea>
   <div id="nuVW" hidden></div>
   <div id="nuLeerV" class="mdv nuLeerV" ${NU.leer?"":"hidden"}></div><div id="nuTar" class="nuTar"></div>
   <div id="nuAdj" class="nuAdj"></div><div id="nuWkP" class="nuWkP" hidden></div><div id="nuWk" class="nuWk"></div><div id="nuRelW"></div>`;
  if(NU.ses&&!NU.ses.orig)NU.ses.orig=new Set(String(x.texto||"").split("\n"));
  const X=$("#nuX"),cambio=()=>{programarNU();autoAltoNU()};X.addEventListener("blur",fijarFechasNU);X.addEventListener("keyup",e=>{if(e.key==="Enter")fijarFechasNU()});["nuT","nuLib","nuEt"].forEach(i=>$("#"+i).addEventListener("input",programarNU));X.addEventListener("input",()=>{cambio();sugerirWikiNU()});X.addEventListener("click",sugerirWikiNU);X.addEventListener("blur",()=>setTimeout(()=>{const p=$("#nuWkP");if(p)p.hidden=true},200));
  $("#nuLib").addEventListener("change",()=>{guardarNU();refrescarListaNU()});
  $("#nuBack").onclick=()=>{vaciarNU();const n=$("#nu");if(n)n.dataset.panel="lista";refrescarListaNU()};
  $("#nuPin").onclick=()=>{const y=asegurarNU();if(!y)return;y.fijado=!y.fijado;y.editado=nuAhora();changed();$("#nuPin").classList.toggle("p",y.fijado);refrescarListaNU()};
  $("#nuMas").onclick=()=>masNU();$("#nuLeer").onclick=()=>{vaciarNU();NU.leer=!NU.leer;$("#nuLeerV").hidden=!NU.leer;$("#nuLeer").innerHTML=NU.leer?'✎<span class="nuLb"> Editar</span>':'👁<span class="nuLb"> Leer</span>';pintarLeerNU();modoEdNU(true)};
  if($("#nuVis"))$("#nuVis").onclick=()=>{vaciarNU();NU.vis=!NU.vis;try{localStorage.setItem("memphisNuVis",NU.vis?"1":"0")}catch(e){}$("#nuVis").innerHTML=NU.vis?'Aa<span class="nuLb"> Visual</span>':'#<span class="nuLb"> Texto</span>';modoEdNU(true)};
  modoEdNU(false);
  autoAltoNU();pintarWkNU();pintarRelNU();pintarTarNU();pintarLeerNU();pintarAdjNU()}
// «mañana 9:00» en una tarea nueva se fija como fecha (23/12 9:00): así no cambia si editas la nota otro día
const RE_REL_NU=/(^|\s)(pasado\s+ma[ñn]ana|ma[ñn]ana|hoy|(?:el\s+)?(?:pr[oó]ximo\s+)?(?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)|en\s+\d{1,3}\s+(?:d[ií]as?|semanas?|mes(?:es)?))(?=\s|$|[,.;:])/i;
function fijarFechasNU(){const X=$("#nuX");if(!X||!NU.ses||typeof leerCuando!=="function")return;const orig=NU.ses.orig||new Set(),L=X.value.split("\n"),car=X.selectionStart;let pos=0,delta=0,cambio=false;const hoy=hoyISO();
  const lc=(()=>{let n=0,acc=0;for(let i=0;i<L.length;i++){if(car<=acc+L[i].length){n=i;break}acc+=L[i].length+1;n=i}return n})(),foco=document.activeElement===X;
  for(let i=0;i<L.length;i++){const l=L[i],m=l.match(RE_TAREA);const largo=l.length;
    if(m&&!m[2].trim()&&!orig.has(l)&&!(foco&&i===lc)&&!/\b\d{1,2}\/\d{1,2}\b|\b\d{1,2}\s+de\s+(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)/i.test(m[4])){const mm=m[4].match(RE_REL_NU);
      if(mm){const r=leerCuando(m[4],hoy,{modo:"futuro"});if(r&&r.fecha){const [y,mo,d]=r.fecha.split("-"),txt=`${+d}/${+mo}${y!==hoy.slice(0,4)?"/"+y:""}`;const nuevo=m[1]+m[2]+m[3]+m[4].replace(RE_REL_NU,(z,a)=>a+txt);
        if(nuevo!==l){L[i]=nuevo;cambio=true;if(pos+largo<car)delta+=nuevo.length-largo}}}}
    pos+=largo+1}
  if(cambio){X.value=L.join("\n");if(foco)X.setSelectionRange(car+delta,car+delta);programarNU();pintarTarNU()}}
// fotos y archivos de la nota, visibles en el panel
function pintarAdjNU(){const W=$("#nuAdj");if(!W)return;const x=NU.ses&&nuObj(NU.ses.id),A=(x&&x.adjuntos)||[];
  W.innerHTML=`<div class="nuAdjL">${A.map((a,i)=>a.tipo==="enlace"?`<button class="b s nuAdjF" data-nai="${i}">🔗 ${esc(String(a.titulo||a.url).slice(0,40))}</button>`:typeof esImg==="function"&&esImg(a)?`<button class="nuAdjI" data-nai="${i}" title="${esc(a.original||a.nombre||"")}"><img alt="" data-nimg="${i}"></button>`:`<button class="b s nuAdjF" data-nai="${i}">${typeof esAud==="function"&&esAud(a)?"🎙️":"📄"} ${esc(String(a.original||a.nombre||"archivo").slice(0,34))}</button>`).join("")}
    <button class="b s" id="nuAdjAdd" title="Añadir foto, audio, PDF o enlace">📎 ${A.length?"":"Añadir archivo o foto"}</button></div>`;
  W.querySelectorAll("[data-nai]").forEach(b=>b.onclick=()=>{const a=A[+b.dataset.nai];if(a)abrirAdj(a)});
  W.querySelectorAll("[data-nimg]").forEach(async im=>{try{im.src=await urlAdj(A[+im.dataset.nimg])}catch(e){im.replaceWith(document.createTextNode("🖼️"))}});
  $("#nuAdjAdd").onclick=()=>{vaciarNU();const y=asegurarNU();if(!y){aviso("Escribe algo primero");return}editarB(y.id);$("#dlg").addEventListener("close",()=>{if(TB.vista==="notas"&&MOD==="bib"){NU.ses={id:y.id,obj:null,ver:false};vNotasU()}},{once:true});setTimeout(()=>{const z=document.querySelector("#adjF,#adjAdd,#adjU");if(z&&z.scrollIntoView)z.scrollIntoView({block:"center"})},150)}}
// visual / texto / lectura
function modoEdNU(foco){const X=$("#nuX"),W=$("#nuVW");if(!X)return;if(W)W.hidden=true;
  if(NU.leer){X.hidden=true;return}
  X.hidden=false;if(foco){X.focus();autoAltoNU()}}
// lectura: casillas que se marcan con un toque y enlaces activos
function pintarLeerNU(){const V=$("#nuLeerV");if(!V||V.hidden)return;const tx=$("#nuX").value;V.innerHTML=tx.trim()?mdB(tx):'<p class="muted">Nota vacía. Toca «✎ Editar».</p>';
  V.querySelectorAll("[data-tarea]").forEach(c=>c.onchange=()=>{const X=$("#nuX"),L=X.value.split("\n"),i=+c.dataset.tarea;if(!RE_TAREA.test(L[i]||""))return;L[i]=L[i].replace(RE_TAREA,(_,a,b,cc,d)=>a+(c.checked?"x":" ")+cc+d);X.value=L.join("\n");guardarNU();pintarTarNU()});
  V.querySelectorAll("[data-wiki]").forEach(a=>a.onclick=e=>{e.preventDefault();const y=bPorTitulo(a.dataset.wiki);if(y)abrirNU(y.id);else nuevaNU({titulo:a.dataset.wiki})})}
// tareas de esta nota, con su fecha y aviso
function pintarTarNU(){try{if(NU.vis&&!NU.leer&&$("#nuVW")&&!$("#nuVW").hidden)vRefrescarDesdeTexto()}catch(e){}const W=$("#nuTar");if(!W)return;const tx=($("#nuX")||{}).value||"",hoy=hoyISO(),T=[];tx.split("\n").forEach((l,i)=>{const m=l.match(RE_TAREA);if(!m||!m[4].trim())return;const t=m[4].trim(),r=typeof leerCuando==="function"?leerCuando(t,hoy,{modo:"futuro"}):{};
    T.push({i,t,h:m[2]!==" ",f:r.fecha&&/\d|hoy|manana|mañana|lunes|martes|miercoles|miércoles|jueves|viernes|sabado|sábado|domingo|semana|mes|dias|días/i.test(t)?r.fecha:"",hr:r.hora||""})});
  if(!T.length||!NU.leer&&T.length<1){W.innerHTML="";return}const n=T.filter(t=>t.h).length;
  W.innerHTML=`<div class="nuTarH">☑️ Tareas de esta nota <span class="muted">${n}/${T.length}</span></div>${T.map(t=>`<label class="nuTarI${t.h?" hecha":""}"><input type="checkbox" data-nti="${t.i}" ${t.h?"checked":""}><span>${mdInline(t.t)}</span>${t.f?`<span class="chip ${!t.h&&t.f<hoy?"bad":""}">${t.f===hoy?"hoy":esc(fechaCorta(t.f))}${t.hr?" "+esc(t.hr)+" 🔔":""}</span>`:""}</label>`).join("")}`;
  W.querySelectorAll("[data-nti]").forEach(c=>c.onchange=()=>{const X=$("#nuX"),L=X.value.split("\n"),i=+c.dataset.nti;L[i]=L[i].replace(RE_TAREA,(_,a,b,cc,d)=>a+(c.checked?"x":" ")+cc+d);X.value=L.join("\n");guardarNU();pintarTarNU();pintarLeerNU()})}
function autoAltoNU(){const X=$("#nuX");if(!X||innerWidth<800||(typeof CSS!=="undefined"&&CSS.supports&&CSS.supports("field-sizing","content")))return; // donde el navegador crece solo (field-sizing), no se fija altura
  X.style.height="auto";X.style.height=Math.max(260,X.scrollHeight+8)+"px"}
// guardar solo
function programarNU(){clearTimeout(NU.t);const st=$("#nuSt");if(st)st.textContent="Escribiendo…";NU.t=setTimeout(()=>{NU.t=null;guardarNU()},700)}
function vaciarNU(){try{if($("#nuX")&&document.activeElement!==$("#nuX"))fijarFechasNU()}catch(e){}if(NU.t){clearTimeout(NU.t);NU.t=null;guardarNU()}if(NU.ses&&NU.ses.avLim)aviso("⚠️ Lo último que escribiste en esta nota no se guardó porque pasa el límite de caracteres. Vuelve a la nota y acórtala, o copia el texto a otra nota.",9000)}
function asegurarNU(){const s=NU.ses;if(!s)return null;let x=nuObjSes(s);if(!x&&s.obj){x=s.obj;if(x.coleccion===NU_DIA){const e={id:x.id,tipo:"nota",titulo:"",texto:"",fecha:hoyISO(),hora:new Date().toTimeString().slice(0,5),franja:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:nuAhora(),editado:"",fijado:false,versiones:[]};(S.diario=S.diario||[]).push(e);x=pxDia(e)}else(S.biblio=S.biblio||[]).push(x);s.obj=null}return x}
// límites del registro de destino (Diario 300/200 000; Biblioteca 400/300 000): si se pasan, NO se guarda recortado; se avisa
// y el texto sigue en el editor hasta que vuelva al límite. La sesión recuerda de qué lista es la nota (d o b).
const NU_LIM={d:{t:300,x:200000,nom:"del Diario"},b:{t:400,x:300000,nom:"de la Biblioteca"}};
function nuObjSes(s){if(s.k==="d"){const e=(S.diario||[]).find(y=>y.id===s.id&&y.tipo==="nota");return e?pxDia(e):undefined}if(s.k==="b")return(S.biblio||[]).find(y=>y.id===s.id);const x=nuObj(s.id);if(x)s.k=x.__dia?"d":"b";return x}
function nuLimSes(s,x){return NU_LIM[x?(x.__dia?"d":"b"):(s.k||(s.obj&&s.obj.coleccion===NU_DIA?"d":"b"))]}
function guardarNU(){const s=NU.ses;if(!s||!$("#nuT"))return;const t=$("#nuT").value.trim(),tx=$("#nuX").value,lib=nuLibNorm($("#nuLib").value),et=[...new Set($("#nuEt").value.split(",").map(v=>v.replace(/^#/,"").trim()).filter(Boolean))].slice(0,30);
  let x=nuObjSes(s);const L=nuLimSes(s,x),st0=$("#nuSt");
  if(t.length>L.t||tx.length>L.x){const msg=`⚠️ No se guardó: una nota ${L.nom} admite hasta ${L.t} caracteres de título y ${L.x.toLocaleString("es-CO")} de texto (tiene ${t.length} y ${tx.length.toLocaleString("es-CO")}). Acórtala o cópiala a otra nota.`;
    if(st0)st0.textContent="⚠️ Sin guardar: pasa el límite";if(!s.avLim){s.avLim=true;aviso(msg)}return false}
  s.avLim=false;if(!x){if(!t&&!tx.trim())return;x=asegurarNU();if(x)s.k=x.__dia?"d":"b"}
  const igual=x.titulo===t&&x.texto===tx&&(x.coleccion||"")===lib&&JSON.stringify(x.etiquetas||[])===JSON.stringify(et);if(igual&&x.editado)return;
  if(!s.ver&&(x.titulo||x.texto)&&(x.titulo!==t||x.texto!==tx)){(x.versiones=x.versiones||[]).push({t:x.editado||x.creado,titulo:x.titulo,texto:x.texto});x.versiones=x.versiones.slice(-30);s.ver=true}
  Object.assign(x,{titulo:t,texto:tx,coleccion:lib,etiquetas:et,editado:nuAhora()});changed();try{pintarTarNU()}catch(e){}
  const st=$("#nuSt");if(st)st.textContent="Guardado ✓ "+new Date().toTimeString().slice(0,5);
  const r=document.querySelector(`#nuLs [data-nu="${CSS.escape(x.id)}"]`);if(r){r.outerHTML=filaNU(x);bindFilasNU()}else refrescarListaNU();pintarWkNU();if(!$("#nuPer"))pintarRelNU()}
// [[ ]]: sugerencias, enlaces y menciones
function sugerirWikiNU(){const X=$("#nuX"),P=$("#nuWkP");if(!X||!P)return;const a=X.value.slice(0,X.selectionStart),m=a.match(/\[\[([^\]\n]{0,40})$/);if(!m){P.hidden=true;return}
  const q=claveF(m[1]),L=notasU().filter(x=>x.titulo&&!x.priv&&x.id!==NU.id&&(!q||claveF(x.titulo).includes(q))).slice(0,6);
  P.innerHTML=L.map(x=>`<button type="button" data-wk="${esc(x.titulo)}">${bIco(x.tipo)} ${esc(x.titulo)}</button>`).join("")+(m[1].trim()?`<button type="button" data-wk="${esc(m[1].trim())}">＋ Nueva: «${esc(m[1].trim())}»</button>`:"");P.hidden=!P.innerHTML;
  P.querySelectorAll("[data-wk]").forEach(b=>b.onmousedown=e=>{e.preventDefault();const i=X.selectionStart,ini=i-m[1].length;X.value=X.value.slice(0,ini)+b.dataset.wk+"]]"+X.value.slice(i);const c=ini+b.dataset.wk.length+2;X.setSelectionRange(c,c);P.hidden=true;programarNU()})}
function pintarWkNU(){const W=$("#nuWk");if(!W)return;const tx=($("#nuX")||{}).value||"",ti=($("#nuT")||{}).value||"";const links=[...new Set([...tx.matchAll(/\[\[([^\]\n]{1,150})\]\]/g)].map(m=>m[1].trim()))];
  const yo=NU.ses&&(nuObj(NU.ses.id)||NU.ses.obj),M=yo&&ti?menciones2({...yo,titulo:ti}):[];
  W.innerHTML=(links.length?`<div class="small"><b>Enlaces:</b> ${links.map(l=>{const y=bPorTitulo(l);return`<a href="#" data-wko="${esc(l)}" class="wiki ${y?"":"nueva"}">${esc(l)}</a>`}).join(" · ")}</div>`:"")+(M.length?`<div class="small"><b>Mencionada en:</b> ${M.map(y=>`<a href="#" data-nuo="${esc(y.id)}">${esc(y.titulo||"Sin título")}</a>`).join(" · ")}</div>`:"");
  W.querySelectorAll("[data-wko]").forEach(a=>a.onclick=e=>{e.preventDefault();const y=bPorTitulo(a.dataset.wko);if(y)abrirNU(y.id);else nuevaNU({titulo:a.dataset.wko})});
  W.querySelectorAll("[data-nuo]").forEach(a=>a.onclick=e=>{e.preventDefault();abrirNU(a.dataset.nuo)})}
// personas y relacionado (gastos, eventos, otras notas…): los mismos vínculos de toda la app
function pintarRelNU(){const W=$("#nuRelW");if(!W)return;const id=NU.ses&&NU.ses.id,x=id&&nuObj(id);if(!x){W.innerHTML="";return}const key=nuK(x.id);
  const ya=ligados(key).filter(v=>v.key.startsWith("f:")).map(v=>v.key.slice(2));
  W.innerHTML=(typeof filaPersonas==="function"?filaPersonas("nuPer",ya,(fid,on)=>{if(on)ligar(key,"f:"+fid);else desligar(key,"f:"+fid);changed();relPintarNU()},"👥 Personas en esta nota"):"")+`<div id="relBox" class="card relbox nuRelB" data-key="${esc(key)}"></div>`;
  if(typeof pintarPS4==="function")pintarPS4("nuPer");relPintarNU()}
function relPintarNU(){const b=document.querySelector("#nuRelW .nuRelB");if(!b||$("#dlg").open)return;b.id="relBox";try{pintarRel()}catch(e){console.warn(e)}}
// mientras haya una ventana abierta, el panel de la nota cede su id para que la ventana tenga su propio «Relacionado»
new MutationObserver(()=>{const b=document.querySelector("#nuRelW .nuRelB");if(!b)return;if($("#dlg").open){b.id="relBoxN"}else{const o=$("#dlgB #relBox");if(o)o.remove();b.id="relBox";try{pintarRel()}catch(e){}if($("#nuPer")&&typeof pintarPS4==="function"){const x=NU.ses&&nuObj(NU.ses.id);if(x&&PS4.nuPer){PS4.nuPer.sel=new Set(ligados(nuK(x.id)).filter(v=>v.key.startsWith("f:")).map(v=>v.key.slice(2)));pintarPS4("nuPer")}}}}).observe(document.getElementById("dlg")||document.body,{attributes:true,attributeFilter:["open"]});
// ⋯ más opciones
function masNU(){vaciarNU();const x=asegurarNU();if(!x){aviso("Escribe algo primero");return}
  dlg("⋯ "+(x.titulo||"Nota"),`<div class="nuMasL">
    <button class="b" data-nm="ficha">🗂️ Ficha completa (archivos, tipo, fecha de vencimiento…)</button>
    <button class="b" data-nm="hist" ${(x.versiones||[]).length?"":"disabled"}>🕘 Historial de cambios (${(x.versiones||[]).length})</button>
    <button class="b" data-nm="rec">🔔 Recordarme esta nota…</button>
    <button class="b" data-nm="mov">📓 Mover a libreta…</button>
    <button class="b" data-nm="dup">📄 Duplicar</button>
    <button class="b" data-nm="plant">📋 Guardar una copia como plantilla</button>
    ${typeof alDiarioB==="function"?`<button class="b" data-nm="dia">📔 Mover al Diario</button>`:""}
    <button class="b" data-nm="del" style="color:var(--bad)">🗑 Borrar (va a la papelera)</button></div>`,[["Cerrar","",cerrar]]);
  const on=(k,f)=>{const b=document.querySelector(`[data-nm="${k}"]`);if(b)b.onclick=f};
  on("ficha",()=>{cerrar();if(x.__dia)editarD(x.id);else editarB(x.id);$("#dlg").addEventListener("close",()=>{if(TB.vista==="notas"&&MOD==="bib"){NU.ses={id:x.id,obj:null,ver:false};vNotasU()}},{once:true})});
  on("hist",()=>{cerrar();historialB(x)});
  on("mov",()=>{cerrar();elegirLibNU(x.id)});
  on("rec",()=>{cerrar();const m=masDias(hoyISO(),1);dlg("🔔 Recordarme esta nota",`<div class="grid2"><div><label>Día</label><input id="nuRf" type="date" value="${m}" style="width:100%"></div><div><label>Hora (24 h)</label><input id="nuRh" type="time" value="09:00" style="width:100%"></div></div>
      <label>Qué hacer</label><input id="nuRt" value="Revisar esta nota" style="width:100%"><p class="small muted">Se agrega como tarea al final de la nota; te aviso a esa hora (Telegram o notificación) y aparece en ☑️ Tareas.</p>`,
    [["Cancelar","",cerrar],["Guardar","p",()=>{const f=$("#nuRf").value,h=$("#nuRh").value,t=$("#nuRt").value.trim()||"Revisar esta nota";if(!f||!h)return;const [y,mo,d]=f.split("-");cerrar();
      const X=$("#nuX"),lin=`- [ ] 🔔 ${t} ${+d}/${+mo}${y!==hoyISO().slice(0,4)?"/"+y:""} ${h}`;X.value=X.value.replace(/\s*$/,"")+(X.value.trim()?"\n":"")+lin;if(NU.ses)(NU.ses.orig=NU.ses.orig||new Set()).add(lin);guardarNU();pintarTarNU();pintarLeerNU();aviso(`🔔 Te recuerdo esta nota el ${fechaCorta(f)} a las ${h}`)}]])});
  on("dup",()=>{cerrar();nuevaNU({titulo:(x.titulo||"")+" (copia)",texto:x.texto,etiquetas:(x.etiquetas||[]).slice(),coleccion:x.coleccion});setTimeout(()=>guardarNU(),50)});
  on("plant",()=>{const p={...structuredClone(x.__t||x),tipo:"nota",id:uid(),coleccion:NU_PLANT,fijado:false,versiones:[],adjuntos:[],creado:nuAhora(),editado:nuAhora()};delete p.priv;(S.biblio=S.biblio||[]).push(p);changed();cerrar();refrescarListaNU();aviso("📋 Plantilla guardada en la libreta «Plantillas»")});
  on("dia",()=>{cerrar();alDiarioB([x.id])});
  on("del",()=>{cerrar();borrarConPapelera(x.__dia?"diario":"biblio",x.id);NU.id=null;NU.ses=null;vNotasU()})}
function renombrarLibNU(k){if(k===NU_DIA){aviso("📔 «Nota diaria» es automática: reúne las notas del Diario (Inicio y Agenda).");return}const nueva=!k;dlg(nueva?"📓 Nueva libreta":"✎ Libreta «"+k+"»",`<label>Nombre</label><input id="nuLN" value="${esc(k)}" placeholder="Ej: Trabajo/UNAL" style="width:100%"><p class="small muted">Con «/» queda dentro de otra: «Trabajo/UNAL» es una sublibreta de «Trabajo». ${nueva?"Queda creada aunque todavía esté vacía.":"Las notas y sublibretas se mueven con el nuevo nombre. Si escribes el nombre de una libreta que ya existe, las dos se unen (no se duplica ni se pierde nada)."}</p>`,
  [["Cancelar","",cerrar],[nueva?"Crear":"Guardar","p",()=>{const n=nuLibNorm($("#nuLN").value);if(!n)return;cerrar();
    if(nueva){S.colecciones=S.colecciones||[];if(!S.colecciones.some(c=>claveF(c)===claveF(n)))S.colecciones.push(n);changed();NU.sec="lib";NU.lib=n;vNotasU();aviso("📓 Libreta «"+n.split("/").join(" › ")+"» creada");return}
    const ah=nuAhora();let c=0;for(const x of notasU()){if(x.coleccion===k||(x.coleccion||"").startsWith(k+"/")){x.coleccion=n+x.coleccion.slice(k.length);x.editado=ah;c++}}
    if((S.colecciones||[]).some(l=>l===k||l.startsWith(k+"/"))){S.colecciones=[...new Set(S.colecciones.map(l=>l===k||l.startsWith(k+"/")?n+l.slice(k.length):l))];c=c||1}if(c)changed();if(NU.sec==="lib"&&(NU.lib===k||NU.lib.startsWith(k+"/")))NU.lib=n+NU.lib.slice(k.length);vNotasU();aviso(`📓 ${c} nota${c===1?"":"s"} movida${c===1?"":"s"}`)}]]);
  setTimeout(()=>{const i=$("#nuLN");if(i)i.focus()},30)}

// Telegram: «nota: texto» o «nota Trabajo/UNAL: texto» crea una nota (la primera línea es el título si hay varias)
const RX_NOTA_TG=/^\s*(?:nota|n)(?:\s+([^:\n]{1,80}?))?\s*:\s*/i;
function notaDesdeTg(it,lib){const t=String(it.texto||"").trim(),L=t.split("\n"),varias=L.length>1&&L[0].length<=120;
  const x={id:uid(),tipo:"nota",titulo:varias?L[0].trim():"",texto:varias?L.slice(1).join("\n").trim():t,url:"",doi:"",autores:[],anio:"",revista:"",vol:"",num:"",pags:"",editorial:"",etiquetas:[],coleccion:nuLibNorm(lib||""),estado:"",vence:"",fijado:false,adjuntos:(it.adjuntos||[]).slice(),creado:it.fecha&&!isNaN(new Date(it.fecha))?new Date(it.fecha).toISOString():nuAhora(),editado:nuAhora(),versiones:[]};
  if(it.url&&!x.texto.includes(it.url))x.texto+=(x.texto?"\n":"")+it.url;(S.biblio=S.biblio||[]).push(x);changed();return x}
// ---------------------------------------------------------------- enganches
CAMPOS_ESC.push("nuX");
window.addEventListener("load",()=>{
  const nav=$("#tabsB");if(nav&&!nav.querySelector('[data-tb="notas"]'))nav.insertAdjacentHTML("afterbegin",'<button data-tb="notas">🗒️ Notas</button>');
  if(typeof TB!=="undefined"&&TB.vista==="todo")TB.vista="notas";try{NU.orden=localStorage.getItem("memphisNuOrd")||"editado";NU.vis=false}catch(e){}
  const vb=window.vBiblio;if(typeof vb==="function")window.vBiblio=function(){if(TB.vista!=="notas"){vaciarNU();return vb.apply(this,arguments)}syncTabsB();
    // si estás escribiendo, no se redibuja el editor (no pierdes el cursor): solo la lista
    const X=$("#nuX");if(X&&document.activeElement&&$("#nu")&&($("#nu").contains(document.activeElement))){refrescarListaNU();return}vNotasU()};
  const rn=window.render;if(typeof rn==="function")window.render=function(){if(NU.t&&!(typeof MOD!=="undefined"&&MOD==="bib"&&TB.vista==="notas"))vaciarNU();return rn.apply(this,arguments)};
  document.addEventListener("visibilitychange",()=>{if(document.hidden)vaciarNU()});window.addEventListener("pagehide",vaciarNU);
  // «nota: …» escrito en la entrada rápida del Inicio hace lo mismo que por Telegram: una nota en Notas
  const gi=window.guardarI;if(typeof gi==="function")window.guardarI=function(){const q=$("#iq"),v=(q&&q.value)||"";const m=!(typeof INI!=="undefined"&&INI.busca)&&v.match(RX_NOTA_TG);
    if(!m||!v.replace(RX_NOTA_TG,"").trim())return gi.apply(this,arguments);const x=notaDesdeTg({texto:v.replace(RX_NOTA_TG,""),url:"",fecha:new Date().toISOString(),adjuntos:[]},(m[1]||"").trim());
    q.value="";try{previewI()}catch(e){}aviso(`🗒️ Nota guardada en Notas${x&&x.coleccion?" · «"+x.coleccion+"»":""}`);render()};
  // desde la Agenda: «Abrir en Notas» lleva a la misma nota dentro de Notas
  const ed=window.editarD;if(typeof ed==="function")window.editarD=function(id){const r=ed.apply(this,arguments);try{const e=id&&(S.diario||[]).find(x=>x.id===id);const B=$("#dlgB");
    if(e&&e.tipo==="nota"&&!e.priv&&B&&!$("#deNU")){B.insertAdjacentHTML("afterbegin",'<div style="text-align:right;margin:-4px 0 6px"><button class="b s" id="deNU" type="button">🗒️ Abrir en Notas</button></div>');
      $("#deNU").onclick=()=>{cerrar();irModulo("bib");TB.vista="notas";const p=pxDia(e);NU.sec="lib";NU.lib=p.coleccion;render();setTimeout(()=>abrirNU(id),60)}}}catch(x){}return r};
  const ab=window.aBandeja;if(typeof ab==="function")window.aBandeja=async function(o){const m=o&&o.de==="telegram"&&String(o.texto||"").match(RX_NOTA_TG);if(!m)return ab.apply(this,arguments);
    // «nota:» es explícito: no pasa por la Bandeja ni por los que reconocen gastos, compras o familia
    const lib=(m[1]||"").trim(),fecha=o.fecha||new Date().toISOString(),adj=[];for(const f of o.files||[]){try{adj.push(await adjDeArchivo(f,diaLocal(fecha)))}catch(e){aviso(e.message)}}
    const x=notaDesdeTg({texto:String(o.texto).replace(RX_NOTA_TG,""),url:o.url||"",fecha,adjuntos:adj},lib);aviso(`🗒️ Nota de Telegram${x.coleccion?" en «"+x.coleccion+"»":""}`);return{id:x.id,nota:true}};
});

// filtro por tipo en Notas (Todo · Notas · Videos y redes · Páginas web · PDF · Referencias · Libros)
document.addEventListener("change",ev=>{if(ev.target&&ev.target.id==="nuCls"){NU.cls=ev.target.value;refrescarListaNU()}});
// en la ficha de un elemento de la Biblioteca: «🗒️ Abrir en Notas» (la misma nota, en la vista de libretas)
window.addEventListener("load",()=>{const vb=window.verB;if(typeof vb!=="function")return;window.verB=function(id){const r=vb.apply(this,arguments);try{const f=$("#dlgF");
  if(f&&$("#dlg").open&&!f.querySelector("[data-nuab]")&&(S.biblio||[]).some(y=>y.id===id)&&typeof irNotaNU==="function"){const b=document.createElement("button");b.className="b";b.type="button";b.dataset.nuab=id;b.textContent="🗒️ Abrir en Notas";b.onclick=()=>{cerrar();irNotaNU(id)};f.prepend(b)}}catch(e){}return r}});
