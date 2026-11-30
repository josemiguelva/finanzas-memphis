"use strict";
// Memphis · 📥 IMPORTADOR ÚNICO: Diarium, UpNote, Notion, Capacities, Google Keep (Takeout), Apple Notes (Exporter o copia
// de iCloud), Obsidian/Notesnook/Markdown y carpetas sincronizadas (GoodSync, Dropbox…). Detecta el origen solo y deja
// elegir el destino: 📓 Diario (cada nota en su fecha) o 📚 Biblioteca. Adjuntos cifrados; importar dos veces no duplica.
// Todo ocurre en el dispositivo (nada sale a internet).
const IM2={};
const RE_NID=/\s+[0-9a-f]{32}(?=$|\.[a-z0-9]+$)/i;               // id que Notion pega a nombres de archivo y carpetas
const limpiaNotion=s=>String(s).split("/").map(p=>p.replace(RE_NID,"")).join("/");
const IGN=/(^|\/)(\.[^/]*|__MACOSX|_gsdata_|_gstmp|desktop\.ini|thumbs\.db|\.ds_store|archive_browser\.html)(\/|$)/i;
const FUENTES_IMP=[
  ["diarium","📔 Diarium","Exportar › formato <b>JSON</b> › activa <b>Adjuntos</b> › guarda el .zip."],
  ["upnote","🗒 UpNote","En el PC: Configuración › General › <b>Exportar todas las notas</b> › Markdown. Comprime la carpeta en .zip (o elígela con 📁)."],
  ["notion","⬛ Notion","Configuración › <b>Exportar todo el contenido del espacio</b> › formato <b>Markdown y CSV</b>, incluye archivos e imágenes. Te llega un .zip (puede traer otros .zip adentro: no los abras)."],
  ["capacities","🧩 Capacities","Configuración › <b>Exportar</b> (Markdown) › guarda el .zip. Las notas diarias van a su fecha en el Diario."],
  ["keep","💡 Notas de Google (Keep)","En <b>takeout.google.com</b> desmarca todo, marca solo <b>Keep</b> › Exportar › descarga el .zip."],
  ["apple","🍎 Notas de Apple","En Mac usa la app gratuita <b>Exporter</b> (Markdown, con adjuntos). O pide tu copia en <b>privacy.apple.com</b> › «Obtener una copia de tus datos» › iCloud Notas: llega un .zip con .txt y adjuntos."],
  ["carpeta","🔄 Carpetas (GoodSync, Dropbox, Obsidian…)","Elige la carpeta con 📁 (en el celular, comprímela en .zip). Las notas .md, .txt y .html se importan; los PDF, imágenes y documentos sueltos también, si lo marcas."]];
function importarTodo(dest){dlg("📥 Importar notas y diarios",`<p class="small">Trae tus notas a Memphis. Se hace en tu dispositivo y los adjuntos quedan cifrados. Memphis reconoce solo de dónde vienen.</p>
   <details class="small"><summary><b>Cómo exportar desde cada app</b></summary>${FUENTES_IMP.map(([k,n,t])=>`<div style="margin:6px 0"><b>${n}</b><br>${t}</div>`).join("")}</details>
   <div class="filters" style="margin-top:8px"><button class="b p" id="i2Zip">🗜 Elegir .zip</button><button class="b" id="i2Dir">📁 Elegir carpeta</button><button class="b" id="i2Arch">📄 Archivos</button></div><div id="i2Res"></div>`,[["Cerrar","",cerrar]]);
  IM2.dest=dest||"auto";const elegir=op=>{const i=document.createElement("input");i.type="file";i.multiple=true;if(op==="dir")i.webkitdirectory=true;else if(op==="zip")i.accept=".zip,application/zip";i.onchange=()=>analizar2([...i.files]).catch(e=>{$("#i2Res").innerHTML=`<p class="neg small">${esc(e.message)}</p>`});i.click()};
  $("#i2Zip").onclick=()=>elegir("zip");$("#i2Dir").onclick=()=>elegir("dir");$("#i2Arch").onclick=()=>elegir("arch")}
const leerTxt=async e=>{const b=await e.leer();try{return new TextDecoder("utf-8",{fatal:true}).decode(b).replace(/^\uFEFF/,"")}catch(x){return new TextDecoder("windows-1252").decode(b)}};
async function expandir(fs){let E=[];for(const f of fs){if(/\.zip$/i.test(f.name)||f.type==="application/zip"){E.push(...await leerZip(f))}else E.push(...entradasDeArchivos([f]))}
  for(let vuelta=0;vuelta<3;vuelta++){const Z=E.filter(e=>/\.zip$/i.test(e.path));if(!Z.length)break;E=E.filter(e=>!Z.includes(e));
    for(const z of Z){const base=z.path.replace(/[^/]*$/,"");for(const x of await leerZip(new File([await z.leer()],z.path.split("/").pop(),{type:"application/zip"})))E.push(Object.assign(x,{path:base+x.path}))}}
  return E.filter(e=>!IGN.test(e.path))}
const fechaLoc=iso=>{const d=new Date(iso);return isNaN(d)?"":fISO(d)},horaLoc=iso=>{const d=new Date(iso);return isNaN(d)?"":String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")};
const esFechaNombre=p=>{const m=p.split("/").pop().replace(/\.[^.]+$/,"").match(/^(\d{4})[-_.](\d\d)[-_.](\d\d)$/);return m?`${m[1]}-${m[2]}-${m[3]}`:""};
function keepANota(x,path,arch){if(x.isTrashed)return null;const base=path.replace(/[^/]*$/,"");let t="";
  if(x.textContentHtml)t=htmlAMd(String(x.textContentHtml));else if(x.textContent)t=String(x.textContent);
  if(Array.isArray(x.listContent)&&x.listContent.length)t+=(t?"\n\n":"")+x.listContent.map(i=>`- [${i.isChecked?"x":" "}] ${String(i.text||"").trim()}`).join("\n");
  for(const a of x.annotations||[])if(a&&a.url)t+=`\n\n[🔗 ${String(a.title||a.url).trim()}](${a.url})`;
  const refs=[];for(const a of x.attachments||[]){const fp=String(a.filePath||"");if(!fp)continue;const cand=[base+fp,fp,...["jpg","jpeg","png","webp","gif","m4a","3gp","mp4","awb"].map(e=>base+fp.replace(/\.[^.]+$/,"."+e))];const k=cand.find(c=>arch.has(c));if(k)refs.push(k)}
  const us=+x.createdTimestampUsec||+x.userEditedTimestampUsec||0,ed=+x.userEditedTimestampUsec||0;
  return{titulo:String(x.title||"").trim(),texto:t.trim(),creado:us?new Date(us/1000).toISOString():"",editado:ed?new Date(ed/1000).toISOString():"",tags:(x.labels||[]).map(l=>String(l&&l.name||"").trim()).filter(Boolean),libretas:x.isArchived?["Archivadas"]:[],refs,fijado:!!x.isPinned}}
function propsNotion(n){ // líneas «Clave: valor» que Notion pone debajo del título
  const L=n.texto.split("\n");let i=0;const meta={};while(i<L.length&&i<14){const a=L[i].match(/^([^:\n]{2,40}):\s+(.+)$/);if(!a)break;meta[normK(a[1])]=a[2].trim();i++}if(!i)return n;
  const f=meta["created"]||meta["created time"]||meta["fecha de creacion"]||meta["creado"]||meta["date"]||meta["fecha"];const d=f?new Date(f.replace(/\s*\(.*\)$/,"").replace(/ ?(→|->).*$/,"")):null;
  if(d&&!isNaN(d))n.creado=d.toISOString();const tg=meta["tags"]||meta["etiquetas"];if(tg)n.tags=[...n.tags,...tg.split(/,\s*/).filter(Boolean)];
  n.texto=L.slice(i).join("\n").trim();return n}
async function analizar2(fs){if(!fs.length)return;const R=$("#i2Res");R.innerHTML='<p class="small muted">Leyendo… (si es grande, puede tardar un poco)</p>';
  const E=await expandir(fs);const arch=new Map(E.map(e=>[e.path,e]));const notas=[],usados=new Set(),fuentes=new Set();let dia=0;
  // JSON: Diarium y Google Keep
  const jsons=E.filter(e=>/\.json$/i.test(e.path)),keepHtml=new Set();
  for(const j of jsons){let d;try{d=JSON.parse(await leerTxt(j))}catch(x){continue}
    if(Array.isArray(d)&&d.some(x=>x&&x.date&&("html" in x||"heading" in x))){fuentes.add("diarium");const base=j.path.includes("/")?j.path.replace(/[^/]*$/,""):"";
      for(const x of d){const n=typeof diariumANota==="function"?diariumANota(x,true,false):null;if(!n)continue;const refs=(x.attachments||[]).map(r=>{const z=buscaArchD(arch,base,r);return z?z.path:""}).filter(Boolean);refs.forEach(r=>usados.add(r));
        notas.push({titulo:n.titulo,texto:n.texto,creado:/T/.test(String(x.date))?new Date(String(x.date).slice(0,19)).toISOString():"",fecha:n.fecha,hora:n.hora,est:n.est,tags:[],libretas:[],refs,diario:true,src:"diarium"});dia++}}
    else if(d&&typeof d==="object"&&!Array.isArray(d)&&("textContent" in d||"listContent" in d||"textContentHtml" in d)&&("createdTimestampUsec" in d||"userEditedTimestampUsec" in d)){fuentes.add("keep");keepHtml.add(j.path.replace(/\.json$/i,".html"));
      const n=keepANota(d,j.path,arch);if(n&&(n.titulo||n.texto||n.refs.length)){n.refs.forEach(r=>usados.add(r));notas.push(Object.assign(n,{src:"keep"}))}}}
  // Markdown / HTML / texto
  const notion=E.some(e=>RE_NID.test(e.path.split("/").pop())),docs=E.filter(e=>/\.(md|markdown|txt|html?)$/i.test(e.path)&&!keepHtml.has(e.path)&&!/(^|\/)index\.html?$/i.test(e.path)&&!(fuentes.has("keep")&&/\/Keep\/[^/]*\.html$/i.test(e.path)));
  const partes=E.map(n=>n.path.split("/").slice(0,-1));let raiz=0;if(E.length>1)while(partes.length&&partes.every(p=>p.length>raiz&&p[raiz]===partes[0][raiz]))raiz++;
  for(const ent of docs){let txt;try{txt=await leerTxt(ent)}catch(x){continue}const n=notaDe(ent,txt,arch);if(!n||(!n.titulo&&!n.texto&&!n.refs.length))continue;
    const rel=ent.path.split("/").slice(raiz,-1).filter(s=>!/^(files?|media|attachments?|assets|images?|adjuntos)$/i.test(s));
    n.libretas=n.libretas.length?n.libretas:rel.map(s=>notion?s.replace(RE_NID,""):s);
    if(notion){fuentes.add("notion");n.titulo=n.titulo.replace(RE_NID,"");propsNotion(n)}
    const fm=esFechaNombre(ent.path),daily=fm||/daily ?notes?|notas diarias|journal|diario/i.test(rel.join("/"));if(fm){n.fecha=fm;n.diario=true}else if(daily)n.diario=true;
    const fmm=frontMatter(txt).meta,fc=[].concat(fmm.createdat||fmm["created at"]||fmm.creationdate||fmm.created||fmm.date||[])[0];if(fc&&!isNaN(new Date(fc)))n.creado=new Date(fc).toISOString();
    if(/daily/i.test(String(fmm.type||""))){n.diario=true;const fd=String(fmm.date||n.titulo||"").match(/\d{4}-\d\d-\d\d/);if(fd)n.fecha=fd[0]}
    if(/capacities/i.test(ent.path)||/^---[\s\S]{0,400}\b(createdAt|type):/m.test(txt))fuentes.add("capacities");
    if(/upnote/i.test(ent.path))fuentes.add("upnote");if(/icloud notes|apple notes|notas de icloud/i.test(ent.path))fuentes.add("apple");
    n.refs.forEach(r=>usados.add(r));n.src=n.src||"";n.creado=n.creado||new Date(ent.fecha||Date.now()).toISOString();notas.push(n)}
  // archivos sueltos (carpetas sincronizadas)
  const sueltos=E.filter(e=>!usados.has(e.path)&&!/\.(json|md|markdown|txt|html?|csv|zip)$/i.test(e.path)&&!keepHtml.has(e.path));
  if(!notas.length&&!sueltos.length){R.innerHTML='<p class="neg small">No encontré notas ni archivos para importar ahí.</p>';return}
  if(!fuentes.size)fuentes.add(sueltos.length&&!docs.length?"carpeta":"notas");
  const nom={diarium:"Diarium",keep:"Google Keep",notion:"Notion",capacities:"Capacities",upnote:"UpNote",apple:"Notas de Apple",carpeta:"carpeta",notas:"notas"};
  const etq=[...fuentes][0]==="notas"?"importado":[...fuentes].map(f=>({diarium:"diarium",keep:"keep",notion:"notion",capacities:"capacities",upnote:"upnote",apple:"applenotes",carpeta:"importado"})[f]).filter(Boolean)[0]||"importado";
  const nDia=notas.filter(n=>n.diario).length,L=new Map();for(const n of notas.filter(n=>!n.diario)){const k=n.libretas[0]||"(sin libreta)";L.set(k,(L.get(k)||0)+1)}
  Object.assign(IM2,{notas,arch,sueltos,raiz});
  const dflt=IM2.dest==="dia"?"dia":IM2.dest==="bib"?"bib":"auto";
  R.innerHTML=`<div class="card"><p>De <b>${[...fuentes].map(f=>nom[f]).join(", ")}</b>: <b>${notas.length}</b> nota${notas.length===1?"":"s"}${nDia?` (${nDia} de diario)`:""} · <b>${usados.size}</b> adjuntos${sueltos.length?` · ${sueltos.length} archivos sueltos`:""}</p>
    ${L.size?`<div class="small" style="max-height:120px;overflow:auto">${[...L.entries()].sort((a,b)=>b[1]-a[1]).slice(0,40).map(([k,n])=>`<div>📂 ${esc(k)} <span class="muted">${n}</span></div>`).join("")}</div>`:""}
    <div class="small" style="margin-top:6px"><b>¿A dónde van?</b></div>
    <label class="small"><input type="radio" name="i2D" value="auto" ${dflt==="auto"?"checked":""}> Automático: diarios y notas diarias al <b>📓 Diario</b>; lo demás a la <b>📚 Biblioteca</b></label>
    <label class="small"><input type="radio" name="i2D" value="dia" ${dflt==="dia"?"checked":""}> Todo al <b>📓 Diario</b> (cada nota en la fecha en que se escribió)</label>
    <label class="small"><input type="radio" name="i2D" value="bib" ${dflt==="bib"?"checked":""}> Todo a la <b>📚 Biblioteca</b></label>
    <label class="small"><input type="checkbox" id="i2Col" checked> En la Biblioteca, las libretas o carpetas pasan a ser <b>colecciones</b></label>
    <label class="small">Etiqueta para encontrarlas juntas: <input id="i2Etq" value="${esc(etq)}" style="width:9em"> <span class="muted">(vacío = ninguna)</span></label>
    <label class="small"><input type="checkbox" id="i2Adj" checked> Traer imágenes, audios y archivos adjuntos</label>
    ${sueltos.length?`<label class="small"><input type="checkbox" id="i2Sue" ${!notas.length?"checked":""}> Importar también los <b>${sueltos.length}</b> archivos sueltos (PDF, fotos, documentos…), cada uno como elemento</label>`:""}
    <div class="filters" style="margin-top:8px"><button class="b p" id="i2Go">Importar</button></div><div id="i2Pr" class="small"></div></div>`;
  $("#i2Go").onclick=()=>importar2Ya().catch(e=>{$("#i2Go").disabled=false;$("#i2Pr").innerHTML=`<span class="neg">Se detuvo: ${esc(e.message)}</span>`})}
async function importar2Ya(){const {notas,arch,sueltos,raiz}=IM2,dest=(document.querySelector('input[name="i2D"]:checked')||{}).value||"auto",col=$("#i2Col").checked,etq=$("#i2Etq").value.replace(/^#/,"").trim(),conAdj=$("#i2Adj").checked,sue=$("#i2Sue")&&$("#i2Sue").checked,P=$("#i2Pr");$("#i2Go").disabled=true;
  const cDia=e=>e.fecha+"|"+(e.hora||"")+"|"+claveF(e.titulo||"")+"|"+normK(String(e.texto||"").replace(/\*[^*\n]*\*\s*$/,"").slice(0,120)),cBib=x=>claveF(x.titulo)+"|"+normK(String(x.texto||"").slice(0,160));
  const yaD=new Set((S.diario||[]).map(cDia)),yaB=new Set((S.biblio||[]).map(cBib)),nD=[],nB=[],cache=new Map();let dup=0,errA=[];const t0=Date.now();
  const adjDe=async(r,f)=>{if(cache.has(r))return cache.get(r);const e=arch.get(r);if(!e)return null;const nom=r.split("/").pop();const a=await adjDeArchivo(new File([await e.leer()],nom,{type:MIME_EXT[extDe(nom)]||"application/octet-stream"}),f);a.tipoDoc="Importado";cache.set(r,a);return a};
  const ahora=new Date().toISOString();const tot=notas.length+(sue?sueltos.length:0);
  for(let i=0;i<notas.length;i++){const n=notas[i];if(i%5===0){P.textContent=`Importando ${i+1} de ${tot}…`;await new Promise(r=>setTimeout(r,0))}
    const alDia=dest==="dia"||(dest==="auto"&&n.diario);const fecha=n.fecha||fechaLoc(n.creado)||hoyISO(),hora=n.hora!==undefined?n.hora:n.fecha?"":horaLoc(n.creado);
    const adj=[];if(conAdj)for(const r of n.refs){try{const a=await adjDe(r,fecha);if(a)adj.push(a)}catch(e){errA.push(r.split("/").pop())}}
    if(alDia){let texto=n.texto;const extra=[...(n.tags||[]).map(t=>"#["+t.replace(/^#/,"")+"]"),...(etq?["#["+etq+"]"]:[])];if(extra.length&&!extra.every(x=>texto.includes(x)))texto+=(texto?"\n\n":"")+extra.filter(x=>!texto.includes(x)).join(" ");
      const titulo=n.titulo&&n.titulo!==fecha&&!esFechaNombre(n.titulo+".x")?n.titulo:"";const e={id:uid(),tipo:"nota",titulo:titulo.slice(0,300),texto,fecha,hora:/^\d\d:\d\d$/.test(hora||"")?hora:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:adj,enlaces:[],creado:n.creado||ahora,editado:"",fijado:!!n.fijado,versiones:[]};if(n.est)e.est=n.est;
      const k=cDia(e);if(yaD.has(k)){dup++;continue}yaD.add(k);nD.push(e)}
    else{const titulo=n.titulo||n.texto.split("\n")[0].replace(/^#+\s*/,"").slice(0,120)||"(sin título)",x0={titulo,texto:n.texto};if(yaB.has(cBib(x0))){dup++;continue}yaB.add(cBib(x0));
      const url=(n.texto.match(/https?:\/\/[^\s)\]]+/)||[])[0]||"",doi=normDOI(n.texto),tipo=doi?"referencia":url&&n.texto.replace(url,"").trim().length<40?"enlace":"nota",libs=n.libretas||[];
      nB.push({id:uid(),tipo,titulo,texto:n.texto,url,doi,autores:[],anio:"",revista:"",vol:"",num:"",pags:"",editorial:"",etiquetas:[...new Set([...(n.tags||[]).map(t=>t.replace(/^#/,"")),...(col?libs.slice(1):libs),...(etq?[etq]:[])])].slice(0,30),coleccion:col&&libs[0]?String(libs[0]).slice(0,120):"",estado:"",vence:"",fijado:!!n.fijado,adjuntos:adj,creado:n.creado||ahora,editado:n.editado&&n.editado>n.creado?n.editado:"",versiones:[]})}}
  if(sue)for(let i=0;i<sueltos.length;i++){const z=sueltos[i];if(i%3===0){P.textContent=`Importando ${notas.length+i+1} de ${tot}…`;await new Promise(r=>setTimeout(r,0))}
    const nom=z.path.split("/").pop(),fecha=fISO(new Date(z.fecha||Date.now())),carp=z.path.split("/").slice(raiz||0,-1).filter(Boolean).map(c=>c.replace(RE_NID,""));let a;try{a=await adjDe(z.path,fecha)}catch(e){errA.push(nom+" ("+e.message+")");continue}if(!a)continue;
    const titulo=nom.replace(/\.[^.]+$/,"").replace(/[_]+/g," ");
    if(dest==="dia"){const e={id:uid(),tipo:"nota",titulo,texto:etq?"#["+etq+"]":"",fecha,hora:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[a],enlaces:[],creado:new Date(z.fecha||Date.now()).toISOString(),editado:"",fijado:false,versiones:[]};const k=cDia(e);if(yaD.has(k)){dup++;continue}yaD.add(k);nD.push(e)}
    else{const x0={titulo,texto:""};if(yaB.has(cBib(x0))&&(S.biblio||[]).some(b=>(b.adjuntos||[]).some(q=>q.sha===a.sha))){dup++;continue}yaB.add(cBib(x0));
      nB.push({id:uid(),tipo:esImg(a)?"nota":"pdf",titulo,texto:"",url:"",doi:"",autores:[],anio:"",revista:"",vol:"",num:"",pags:"",editorial:"",etiquetas:[...new Set([...(col?carp.slice(1):carp).slice(-3),...(etq?[etq]:[])])].slice(0,30),coleccion:col&&carp[0]?carp[0].slice(0,120):"",estado:"",vence:"",fijado:false,adjuntos:[a],creado:new Date(z.fecha||Date.now()).toISOString(),editado:"",versiones:[]})}}
  (S.diario=S.diario||[]).push(...nD);(S.biblio=S.biblio||[]).push(...nB);asegurarFichas([...nD.map(e=>e.texto),...nB.flatMap(x=>x.etiquetas.map(t=>"#["+t+"]"))].join(" "));changed();
  P.innerHTML=`✅ ${nD.length?`<b>${nD.length}</b> al Diario`:""}${nD.length&&nB.length?" · ":""}${nB.length?`<b>${nB.length}</b> a la Biblioteca`:""}${!nD.length&&!nB.length?"Nada nuevo":""}${cache.size?` · ${cache.size} adjuntos`:""}${dup?` · ${dup} ya estaban (no se duplicaron)`:""}${errA.length?`<br><span class="neg">No se pudieron traer: ${esc(errA.slice(0,5).join(", "))}${errA.length>5?"…":""}</span>`:""} · ${Math.round((Date.now()-t0)/1000)} s`;
  const iD=new Set(nD.map(e=>e.id)),iB=new Set(nB.map(x=>x.id));if(iD.size||iB.size)deshacer(`📥 ${iD.size+iB.size} importadas`,()=>{S.diario=S.diario.filter(e=>!iD.has(e.id));S.biblio=S.biblio.filter(x=>!iB.has(x.id));changed();render()});
  if(iD.size||iB.size)setTimeout(()=>{cerrar();if(iD.size&&(!iB.size||dest==="dia")){TD.fecha=nD.map(e=>e.fecha).sort().pop();TD.vista="dia";if(MOD!=="dia")irModulo("dia");else render()}else{TB.vista="todo";TB.etq=etq||"";TB.col="";if(MOD!=="bib")irModulo("bib");else render()}},1800)}
window.addEventListener("load",()=>{
  window.importarNotasB=()=>importarTodo("bib");window.importarDiarium=()=>importarTodo("dia");
  const vd=window.vDiario;if(typeof vd==="function")window.vDiario=function(){const r=vd.apply(this,arguments);const b=$("#qcDi");if(b){b.textContent="📥 Importar";b.title="Traer notas y diarios de Diarium, UpNote, Notion, Capacities, Google Keep, Notas de Apple o una carpeta";b.onclick=()=>importarTodo("auto")}return r}});
