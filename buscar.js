// =====================================================================================================
// Memphis · 🔎 BUSCAR EN TODO (desde la caja de Inicio: «🔎 Buscar en todo», «?texto», «/» o Ctrl+Shift+K).
// Biblioteca, diario y agenda, salud, fichas (personas, lugares, temas), proyectos y tareas, cursos y estudiantes,
// movimientos, vencimientos, pagos fijos y bandeja. Respeta el modo Trabajo/Personal y no abre notas 🔒 privadas.
// =====================================================================================================
"use strict";
const GRUPOS_G={b:"📚 Biblioteca",d:"📓 Diario y agenda",s:"🩺 Salud",f:"👤 Fichas",p:"🎯 Proyectos",t:"☑️ Tareas de proyecto",c:"🎓 Cursos",e:"👩‍🎓 Estudiantes",m:"💰 Movimientos",v:"⏰ Vencimientos",r:"🔁 Pagos fijos",x:"📥 Bandeja",h:"🏠 Hogar",i:"🧰 Casa",g:"✈️ Viajes",z:"🩺 Salud · chequeos"};
// familias para el filtro por módulo
const FAM_BUSG=[["fin","💰 Finanzas","mvr"],["dia","📓 Diario","dx"],["sal","🩺 Salud","sz"],["hog","🏠 Hogar y casa","hi"],["proy","🎯 Proyectos","pt"],["cur","🎓 Cursos","ce"],["bib","📚 Biblioteca","b"],["fic","👤 Fichas","f"],["via","✈️ Viajes","g"]];
// texto de un registro sin conocer sus campos: cadenas y listas de cadenas (2 niveles), sin ids, huellas ni fechas técnicas
const NO_TXT_BUSG=new Set(["id","sha","mime","creado","editado","color","ico","movId","grupo","espacio","prod","key","huella","t"]);
function textoDeBusG(o,d){if(o==null)return"";if(typeof o==="string")return o;if(typeof o==="number")return"";if(Array.isArray(o))return d>2?"":o.map(x=>textoDeBusG(x,d+1)).join(" ");
  if(typeof o==="object"){if(d>2)return"";let r="";for(const k in o){if(NO_TXT_BUSG.has(k))continue;const v=o[k];if(k==="adjuntos"&&Array.isArray(v)){r+=" "+v.map(a=>a&&(a.original||a.nombre)||"").join(" ");continue}r+=" "+textoDeBusG(v,d+1)}return r}return""}
const ocultoModo=k=>{const o=(typeof MODO_OCULTA!=="undefined"&&MODO_OCULTA[INI.modo])||[];return(o.includes("fin")&&"mvr".includes(k))||(o.includes("sal")&&"sz".includes(k))||(o.includes("cur")&&"ce".includes(k))||(o.includes("proy")&&"pt".includes(k))||(o.includes("hog")&&"hi".includes(k))||(o.includes("via")&&k==="g")};
function buscarTodo(q,max){const W=normK(q).split(/\s+/).filter(w=>w.length>=2);if(!W.length)return[];const out=[],num=/^\d[\d.,]*$/.test(q.trim())?parseNum(q):null;
  const prueba=(k,key,ico,tit,cuerpo,fecha,sub,extra)=>{if(ocultoModo(k))return;const T=normK(tit),C=normK(cuerpo);let sc=0;for(const w of W){const enT=T.includes(w);if(!enT&&!C.includes(w))return;sc+=enT?3:1}
    if(T.startsWith(W[0]))sc+=2;const r={k,key,ico,tit:tit||"(sin título)",sub,fecha:fecha||"",sc,cuerpo,...extra};out.push(r)};
  const priv=x=>!!(x&&x.priv); // las privadas no se buscan, estén cerradas o abiertas con PIN (antes solo las cerradas)
  for(const x of S.biblio||[])if(!priv(x))prueba("b","b:"+x.id,bIco(x.tipo),x.titulo,[x.texto,x.url,x.doi,x.autores.join(" "),x.revista,x.etiquetas.join(" "),x.coleccion,(x.adjuntos||[]).map(a=>a.original||"").join(" ")].join(" "),diaLocal(x.creado),[x.coleccion&&"📂 "+x.coleccion,x.autores[0]&&x.autores[0].split(",")[0],x.anio].filter(Boolean).join(" · "));

  for(const e of S.diario||[]){if(e.oculto)continue;if(priv(e)){continue}prueba("d","d:"+e.id,e.tipo==="evento"?"📅":"📓",e.titulo||(e.texto||"").split("\n")[0].slice(0,90),[e.texto,(Array.isArray(e.etiquetas)?e.etiquetas.map(t=>"#"+t+" "+t).join(" "):""),e.lugar,(e.enlaces||[]).map(l=>l.url+" "+l.titulo).join(" "),(e.adjuntos||[]).map(a=>a.original||"").join(" ")].join(" "),e.fecha,[e.hora,e.lugar&&"📍 "+e.lugar].filter(Boolean).join(" · "))}
  for(const r of S.salud||[])prueba("s","s:"+r.id,typeof sIco==="function"?sIco(r.tipo):"🩺",r.titulo,[r.texto,(Array.isArray(r.etiquetas)?r.etiquetas.map(t=>"#"+t+" "+t).join(" "):""),r.personas.join(" "),r.sintomas.join(" "),r.lugar,r.medico,r.esp,(r.adjuntos||[]).map(a=>a.original||"").join(" ")].join(" "),r.fecha,r.personas.map(n=>typeof nomPer==="function"?nomPer(n):n).join(", "));
  for(const f of S.fichas||[])prueba("f","f:"+f.id,f.tipo==="persona"?"👤":f.tipo==="lugar"?"📍":"#",f.nombre,[(f.alias||[]).join(" "),f.nota||"",f.datos?[...Object.values(f.datos).filter(v=>typeof v==="string"),...(f.datos.tel||[]),...(f.datos.email||[]),...(f.datos.extra||[]).map(x=>x.k+" "+x.v)].join(" "):""].join(" "),"",f.tipo);
  for(const p of S.proy||[])prueba("p","p:"+p.id,"🎯",p.corto?p.corto+" · "+p.nombre:p.nombre,[p.corto,p.desc,p.objetivo,p.codigo,p.tema,p.area,(p.personas||[]).map(x=>x.n).join(" ")].join(" "),p.inicio,[p.area,p.estado].filter(Boolean).join(" · "));
  for(const t of S.ptar||[]){const p=(S.proy||[]).find(x=>x.id===t.proy);prueba("t","t:"+t.id,typeof PT_TIPOS!=="undefined"?PT_TIPOS[t.tipo][0]:"☑️",t.titulo,[t.desc,t.resp,t.meta].join(" "),t.fin,[p&&(p.corto||p.nombre),t.estado,t.resp].filter(Boolean).join(" · "))}
  if(typeof C!=="undefined"&&C){for(const c of C.cur)prueba("c","c:"+c.id,"🎓",c.nombre,[c.codigo,c.grupo].join(" "),"",(C.sem.find(s=>s.id===c.sem)||{}).nombre||"");
    for(const e of C.est)prueba("e","e:"+e.id,"👩‍🎓",nomEst(e),Object.values(e).filter(v=>typeof v==="string").join(" "),"",[e.doc,e.correo].filter(Boolean).join(" · "));
    for(const s of C.ses){if(!s.tema&&!s.hecho&&!s.plan)continue;const c=C.cur.find(x=>x.id===s.cur);prueba("c","cs:"+s.id,"📓",`${c?c.nombre:"Clase"} · ${s.tema||"bitácora"}`,[s.tema,s.hecho,s.plan].join(" "),s.fecha,s.hora||"")}
    for(const b of C.bit){const e=C.est.find(x=>x.id===b.est);if(e)prueba("e","e:"+e.id,"📝",nomEst(e)+" · bitácora",b.texto,b.fecha,"")}}
  for(const m of S.mov){if(ocultoModo("m"))break;const vNum=num!=null&&Math.round(Math.abs(m.valor))===Math.round(num);if(vNum){out.push({k:"m",key:"m:"+m.id,ico:"💰",tit:m.estab||m.concepto||m.desc||"Movimiento",sub:`${fmt(m.valor)} · ${m.cuenta}`,fecha:m.fecha,sc:5,cuerpo:""});continue}
    prueba("m","m:"+m.id,"💰",m.estab||m.concepto||m.desc||"Movimiento",[m.concepto,m.desc,m.nota,(Array.isArray(m.etiquetas)?m.etiquetas.map(t=>"#"+t+" "+t).join(" "):""),m.categoria,m.cuenta,(m.adjuntos||[]).map(a=>a.original||"").join(" ")].join(" "),m.fecha,`${fmt(m.valor)} · ${m.categoria||m.tipo}`)}
  for(const v of S.venc||[])prueba("v","v:"+v.id,"⏰",v.titulo,[v.comercio,v.nota,v.tipo].join(" "),v.vence,v.tipo);
  for(const r of S.rec||[])prueba("r","r:"+r.id,"🔁",r.nombre,[r.tipo,r.cuenta].join(" "),"",r.tipo);
  // Hogar, Casa, Viajes y chequeos de Salud. Aquí «priv» es «solo para mí» (no lo ve la pareja): es tuyo y sí se busca.
  const gen=(k,pre,L,tit,fecha,sub,ico)=>{for(const o of L||[]){if(!o)continue;let t="";try{t=tit(o)}catch(e){}prueba(k,pre+o.id,typeof ico==="function"?ico(o):ico,t,textoDeBusG(o,0),fecha?fecha(o):"",sub?sub(o):"")}};
  gen("h","ho:",S.hogar,o=>o.titulo||"Actividad",o=>o.fecha||"",o=>[o.amb&&typeof TK_AMB!=="undefined"&&TK_AMB[o.amb]?TK_AMB[o.amb][1]||"":"Hogar",o.lugar&&"📍 "+o.lugar,o.hecho?"hecha":""].filter(Boolean).join(" · "),o=>o.amb?"☑️":"🏠");
  gen("i","in:",S.inventario,o=>o.nombre||"Elemento",null,o=>["Inventario",o.ubic,o.marca].filter(Boolean).join(" · "),"🧰");
  gen("i","doc:",S.documentos,o=>o.nombre||o.titulo||"Documento",o=>o.vence||"",()=>"Documento de la casa","📄");
  gen("i","es:",S.espacios,o=>o.nombre||"Espacio",null,()=>"Espacio",o=>o.ico||"📂");
  gen("i","ei:",S.espItems,o=>o.titulo||o.nombre||"Elemento",o=>o.fecha||"",o=>{const e=(S.espacios||[]).find(x=>x.id===o.espacio);return e?"📂 "+e.nombre:"Espacio"},"🗂️");
  gen("i","bo:",S.bodega,o=>o.nombre||"Producto",null,()=>"Bodega","🍷");
  gen("i","ct:",S.catalogo,o=>o.nombre||"Producto",null,o=>"Catálogo"+(o.categoria?" · "+o.categoria:""),"🏷️");
  gen("g","g:",S.grupos,o=>o.nombre||"Plan",o=>o.desde||"",o=>"Plan"+(o.destino?" · "+o.destino:""),"✈️");
  gen("g","gx:",S.gcomp,o=>o.desc||o.concepto||o.titulo||"Gasto del plan",o=>o.fecha||"",o=>{const g=(S.grupos||[]).find(x=>x.id===o.grupo);return(g?g.nombre+" · ":"")+(o.monto?fmt(o.monto):"")},o=>o.tipo==="pago"?"💸":"🧾");
  gen("z","ch:",S.chequeos,o=>o.titulo||o.nombre||"Chequeo",o=>o.fecha||o.prox||"",()=>"Chequeo","🩺");
  for(const x of S.bandeja||[])prueba("x","x:"+x.id,"📥",x.titulo||(x.texto||"").split("\n")[0].slice(0,90),[x.texto,x.url].join(" "),diaLocal(x.fecha),"Por clasificar");
  out.sort((a,b)=>b.sc-a.sc||String(b.fecha).localeCompare(String(a.fecha)));return max?out.slice(0,max):out}
function resaltar(t,q){let h=esc(t);for(const w of normK(q).split(/\s+/).filter(w=>w.length>=2)){const re=new RegExp("("+w.split("").map(c=>{const m={a:"[aáà]",e:"[eéè]",i:"[iíì]",o:"[oóò]",u:"[uúüù]",n:"[nñ]"}[c];return m||c.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")}).join("")+")","ig");h=h.replace(re,"<mark>$1</mark>")}return h}
function fragmento(cuerpo,q){const c=String(cuerpo||"").replace(/https?:\/\/\S+/g," ").replace(/[*_=`>#\[\]]+/g,"").replace(/\s+/g," "),n=normK(c),w=normK(q).split(/\s+/).find(w=>w.length>=2&&n.includes(w));if(!w)return"";const i=n.indexOf(w),a=Math.max(0,i-50);return(a?"…":"")+c.slice(a,i+110)+(i+110<c.length?"…":"")}
let GB={q:"",todo:false,f:{off:[],per:"",desde:"",hasta:"",adj:false,ab:false}};
// filtro avanzado (solo presentación, en memoria): módulos, fechas y «con archivos»
const OBJ_BUSG={b:"biblio",d:"diario",s:"salud",m:"mov",v:"venc",x:"bandeja",ho:"hogar",in:"inventario",doc:"documentos",ei:"espItems",bo:"bodega",ct:"catalogo",gx:"gcomp",ch:"chequeos",p:"proy",t:"ptar"};
function objDeBusG(key){const i=key.indexOf(":"),col=OBJ_BUSG[key.slice(0,i)];return col?(S[col]||[]).find(o=>o.id===key.slice(i+1)):null}
function rangoBusG(f){const h=hoyISO();if(f.per==="mes")return[h.slice(0,8)+"01",h];if(f.per==="30")return[masDias(h,-30),h];if(f.per==="anio")return[h.slice(0,5)+"01-01",h];if(f.per==="pasado"){const y=+h.slice(0,4)-1;return[y+"-01-01",y+"-12-31"]}if(f.per==="rango")return[f.desde||"0000",f.hasta||"9999"];return null}
function filtraBusG(R){const f=GB.f,off=new Set(f.off.flatMap(id=>((FAM_BUSG.find(x=>x[0]===id)||[])[2]||"").split(""))),rg=rangoBusG(f);
  return R.filter(r=>{if(off.has(r.k))return false;if(rg){const d=String(r.fecha||"").slice(0,10);if(!d||d<rg[0]||d>rg[1])return false}
    if(f.adj){const o=objDeBusG(r.key);if(!o||!(o.adjuntos||[]).length)return false}return true})}
const nFiltrosBusG=()=>{const f=GB.f;return f.off.length+(f.per?1:0)+(f.adj?1:0)};
function barraFiltrosBusG(){const f=GB.f,n=nFiltrosBusG();
  return`<div class="gbF"><button type="button" class="b s" id="gbFt" aria-expanded="${f.ab}">☷ Filtros${n?` (${n})`:""}</button>${n?'<button type="button" class="b s" id="gbFx">Quitar filtros</button>':""}
  ${f.ab?`<div class="gbFp"><div class="small muted">Buscar en:</div><div class="gbCh">${FAM_BUSG.filter(x=>!x[2].split("").every(k=>ocultoModo(k))).map(([id,nom])=>`<button type="button" class="chip${f.off.includes(id)?"":" on"}" data-gbm="${id}" aria-pressed="${!f.off.includes(id)}">${nom}</button>`).join("")}</div>
   <div class="small muted" style="margin-top:6px">Fecha:</div><div class="gbCh">${[["","Cualquiera"],["30","Últimos 30 días"],["mes","Este mes"],["anio","Este año"],["pasado","Año pasado"],["rango","Desde… hasta…"]].map(([v,t])=>`<button type="button" class="chip${f.per===v?" on":""}" data-gbp="${v}">${t}</button>`).join("")}</div>
   ${f.per==="rango"?`<div class="filters" style="margin-top:4px"><label class="small">Desde <input type="date" id="gbD" value="${esc(f.desde)}"></label><label class="small">Hasta <input type="date" id="gbH" value="${esc(f.hasta)}"></label></div>`:""}
   <label class="small" style="display:block;margin-top:6px"><input type="checkbox" id="gbA" ${f.adj?"checked":""}> Solo con archivos adjuntos</label></div>`:""}</div>`}
function bindFiltrosBusG(box,q,box0){const re=()=>pintaBusqueda(q,box0),f=GB.f,$b=s=>box.querySelector(s);
  const t=$b("#gbFt");if(t)t.onclick=()=>{f.ab=!f.ab;re()};const x=$b("#gbFx");if(x)x.onclick=()=>{Object.assign(f,{off:[],per:"",desde:"",hasta:"",adj:false});re()};
  box.querySelectorAll("[data-gbm]").forEach(b=>b.onclick=()=>{const id=b.dataset.gbm;f.off=f.off.includes(id)?f.off.filter(y=>y!==id):[...f.off,id];re()});
  box.querySelectorAll("[data-gbp]").forEach(b=>b.onclick=()=>{f.per=b.dataset.gbp;re()});
  const d=$b("#gbD"),h=$b("#gbH");if(d)d.onchange=()=>{f.desde=d.value;re()};if(h)h.onchange=()=>{f.hasta=h.value;re()};const a=$b("#gbA");if(a)a.onchange=()=>{f.adj=a.checked;re()}}

function pintaBusqueda(q,box0){const box=box0||$("#iqP");if(!box)return;if(q.trim().length<2){box.innerHTML='<span class="small muted">Escribe al menos 2 letras. Busca en todo Memphis (sin tildes ni mayúsculas). Un número busca también movimientos por valor. Enter abre el primero.</span>';return}
  if(typeof C!=="undefined"&&!C&&typeof cargarCursos==="function"&&!GB.cargando&&!ocultoModo("c")){GB.cargando=true;cargarCursos().then(()=>{if(box0&&box0.isConnected){const i=$("#gbQ");if(i)pintaBusqueda(i.value,box0)}else if(INI.busca&&MOD==="ini")pintaBusqueda($("#iq").value)}).catch(()=>{})}
  if(GB.q!==q){GB.q=q;GB.todo=false}const ORD="bdhsfptceigxzvrm",R0=buscarTodo(q),R=filtraBusG(R0).sort((a,b)=>ORD.indexOf(a.k)-ORD.indexOf(b.k)||b.sc-a.sc||String(b.fecha).localeCompare(String(a.fecha))),M=GB.todo?R:recorte(R);if(!R.length){box.innerHTML=barraFiltrosBusG()+(R0.length?`<p class="small muted">Hay ${R0.length} resultado${R0.length>1?"s":""}, pero ninguno cumple los filtros.</p>`:'<p class="small muted">Nada encontrado. Prueba con menos palabras.</p>');bindFiltrosBusG(box,q,box0);return}
  const por=new Map();for(const r of M){const g=r.k==="c"&&r.key.startsWith("cs:")?"c":r.k;if(!por.has(g))por.set(g,[]);por.get(g).push(r)}
  box.innerHTML=barraFiltrosBusG()+`<div class="small muted">${R.length} resultado${R.length>1?"s":""}${R.length<R0.length?` de ${R0.length}`:""}</div><div class="gres">${[...por.entries()].map(([g,L])=>`<div class="gh">${GRUPOS_G[g]||g} · ${L.length}</div>${L.map(r=>`<a href="#" data-gk="${esc(r.key)}"><span>${r.ico}</span><span style="flex:1;min-width:0"><span class="gt">${resaltar(r.tit,q)}</span>${r.sub||r.fecha?`<span class="gs"> · ${esc([r.sub,r.fecha&&fechaCorta(r.fecha)].filter(Boolean).join(" · "))}</span>`:""}${fragmento(r.cuerpo,q)&&!normK(r.tit).includes(normK(q).split(/\s+/)[0])?`<div class="gs">${resaltar(fragmento(r.cuerpo,q),q)}</div>`:""}</span></a>`).join("")}`).join("")}</div>
   ${R.length>M.length?`<button class="b s" id="gTodo">Ver los ${R.length}</button>`:""}`;
  box.querySelectorAll("[data-gk]").forEach(a=>a.onclick=ev=>{ev.preventDefault();abrirResultado(a.dataset.gk)});const gt=box.querySelector("#gTodo");if(gt)gt.onclick=()=>{GB.todo=true;pintaBusqueda(q,box0)};bindFiltrosBusG(box,q,box0)}
const recorte=R=>{const c={},o=[];for(const r of R){c[r.k]=(c[r.k]||0)+1;if(c[r.k]<=8)o.push(r)}return o};
function abrirResultado(key){const [k,id]=[key.slice(0,key.indexOf(":")),key.slice(key.indexOf(":")+1)];
  if(k==="x"){if(typeof verBandeja==="function")verBandeja();return}
  if(k==="e"){CUR.est=id;CUR.estCur="";CUR.vista="estudiante";irModulo("cur");return}if(k==="c"){CUR.curso=id;CUR.vista="curso";CUR.sub="lista";irModulo("cur");return}
  if(k==="cs"){if(typeof editarSesion==="function")editarSesion(id);return}
  const fx={doc:"editarDoc",es:"editarEspacio",ei:"editarEi",ct:"editarCt",ch:"editarCheq"}[k];if(fx&&typeof window[fx]==="function"){window[fx](id);return}
  if(k==="g"){if(typeof VI!=="undefined"){VI.vista="grupo";VI.g=id}irModulo("via");return}
  if(k==="gx"){const x=(S.gcomp||[]).find(y=>y.id===id);if(x&&typeof editarGasto==="function"){if(typeof VI!=="undefined"){VI.vista="grupo";VI.g=x.grupo}irModulo("via");editarGasto(x.grupo,id)}return}
  if(typeof abrirItem==="function")abrirItem(key)}
