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

// ---------------------------------------------------------------- Capacities: cada objeto trae «type:» y propiedades en el encabezado
const CAP_SKIP=/^(compra|compras|gasto|gastos|aichat|aichats|chat|image|imagen|pdf|file|archivo|audio|video|weblink|webresource|tweet|tag|etiqueta|categoriaspersonas|categoriapersona|query|whiteboard)$/i;
const CAP_SALUD=/salud|cita ?medic|consulta|vacuna|medicament|examen ?medic|control ?medic|odontol|terapia|sintoma/i;
const quitaComillas=v=>String(Array.isArray(v)?v[0]:v||"").replace(/^['"]|['"]$/g,"").trim();
function rangoCap(v){v=quitaComillas(v);if(!v||v==="null")return null;const [a,b]=v.split(/\s*->\s*/);const f=x=>{if(!x)return null;const m=x.match(/^(\d{4}-\d\d-\d\d)(?:T(\d\d:\d\d:\d\d)(?:\.\d+)?Z?)?$/);if(!m)return null;
    if(!m[2]||m[2]==="00:00:00")return{fecha:m[1],hora:""};const d=new Date(x);return isNaN(d)?null:{fecha:fISO(d),hora:String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")}};
  const A=f(a),B=f(b);return A?{fecha:A.fecha,hora:A.hora,fechaFin:B&&B.fecha>A.fecha?B.fecha:"",horaFin:B&&B.hora&&B.fecha===A.fecha?B.hora:""}:null}
const linksCap=v=>[].concat(v||[]).map(x=>String(x).replace(/^['"]|['"]$/g,"")).map(x=>(x.match(/\[\[([^\]|]+)/)||[])[1]||x).map(s=>s.trim()).filter(s=>s&&s!=="null");
function limpiaCap(t,tipoDe){let lugar="";t=String(t||"").replace(/^event::.*$/gm,"").replace(/^Location:\s*(.+)$/gm,(m,l)=>{lugar=lugar||l.trim();return""})
    .replace(/\[\[([^\]|]+)\|[^\]]*- Notas\]\]/g,"").replace(/\[\[Date\/(\d{4}-\d\d-\d\d)(?: (\d\d:\d\d))?\]\]/g,(m,f,h)=>f+(h?" "+h:""))
    .replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g,(m,x,al)=>{const ty=tipoDe(x);return /^persona$/i.test(ty)?"@["+x.trim()+"]":/^(tag|etiqueta|proyecto|project|curso)$/i.test(ty)?"#["+x.trim()+"]":(al||x).trim()})
    .replace(/^### (Contenido|Notas)\s*$/gm,"").replace(/\n{3,}/g,"\n\n").trim().replace(/^(---\s*\n+)+/,"").replace(/(\n+---\s*)+$/,"").trim();return{texto:t,lugar}}
// Capacities: quita los enlaces a fichas .md (no son adjuntos), bloques vacíos y caracteres invisibles
function preCap(t){return String(t).replace(/\u200b/g,"").replace(/```mermaid\s*```/g,"").replace(/\]\](?=[\p{L}\p{N}])/gu,"]] ")
  .replace(/(?<!!)\[([^\]]*)\]\(<?([^)>]*?\.md)>?\)/gi,(m,tx)=>/ - Notas$/.test(tx)?"":tx)
  .replace(/^\s*\[\[[^\]|]+\|[^\]]*- Notas\]\]\s*$/gm,"").replace(/^(\s*---\s*\n){2,}/gm,"---\n")}
// Notas diarias con entradas «- 10:33 **Título**» (lo que llega por Telegram o correo): una entrada por bloque
function bloquesCap(t){const fm=t.match(/^---[\s\S]*?\n---\n?/),cu=(fm?t.slice(fm[0].length):t).replace(/^\s*#\s+[^\n]*\n/,""),L=cu.split("\n"),M=/^(?:- )?(\d{1,2}):(\d\d) \*\*(.+?)\*\*\s*$/;
  const out=[],antes=[];let cur=null;for(const l of L){const m=l.match(M);if(m){cur={hora:m[1].padStart(2,"0")+":"+m[2],titulo:m[3],L:[]};out.push(cur);continue}if(cur)cur.L.push(l.replace(/^ {4}/,""));else antes.push(l)}
  return{bloques:out.map(b=>({hora:b.hora,titulo:b.titulo,cuerpo:b.L.join("\n").trim()})),antes:antes.join("\n").trim()}}
// Fichas de imágenes, PDF y archivos: su archivo real, fecha de creación, título y etiquetas
function mediosCap(TX,arch){const M=new Map();for(const [p,t] of TX){const fm=frontMatter(t).meta,ty=quitaComillas(fm.type).toLowerCase();if(!/^(image|pdf|file|audio|video)$/.test(ty))continue;
    const mm=t.match(/Media:\s*!?\[[^\]]*\]\(<?((?:[^()<>\s]|\([^()\s]*\))+)>?\)/)||t.match(/!?\[[^\]]*\]\(<?(\.\/Media\/(?:[^()<>\s]|\([^()\s]*\))+)>?\)/);if(!mm)continue;const r=normRuta(p,mm[1]);if(!arch.has(r))continue;
    const d=new Date(quitaComillas(fm.createdat));const desc=(t.match(/^\s*- Description:\s*(.+)$/m)||[])[1]||"";
    M.set(r,{ruta:r,md:p,tipo:ty,titulo:quitaComillas(fm.title).replace(/\s+/g," ").trim(),creado:isNaN(d)?"":d.toISOString(),tags:linksCap(fm.tags).filter(x=>!/^\[\]$/.test(x)),desc:desc.trim(),recibo:/receipt/i.test(String(fm.categoria||"")),preview:/_preview$/i.test(quitaComillas(fm.title))})}
  return M}
// Qué objetos enlaza cada nota diaria: su fecha sirve a los que no traen ninguna
function diasCap(TX){const D=new Map();for(const [p,t] of TX){const fm=frontMatter(t).meta;if(!/^dailynote$/i.test(quitaComillas(fm.type)))continue;const f=(rangoCap(fm.date||fm.fecha)||{}).fecha||esFechaNombre(p);if(!f)continue;
    for(const m of t.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)){const k=claveF(m[1]);if(!/^date\//i.test(m[1])&&!D.has(k))D.set(k,f)}
    for(const m of t.matchAll(/\]\(<?([^)>]+?)\.md>?\)/g)){const k=claveF(decodeURIComponent(m[1].split("/").pop()));if(!D.has(k))D.set(k,f)}}return D}
function fechaRespaldoCap(t,titulo,p,DIA){const m=t.match(/\[\[Date\/(\d{4}-\d\d-\d\d)(?: (\d\d:\d\d))?\]\]/);if(m)return{fecha:m[1],hora:m[2]||""};
  const f=DIA.get(claveF(titulo))||DIA.get(claveF(decodeURIComponent(p.split("/").pop().replace(/\.md$/i,""))));if(f)return{fecha:f,hora:""};
  const n=String(titulo||"").match(/^(\d{4})[-_.](\d\d)[-_.](\d\d)/);return n?{fecha:`${n[1]}-${n[2]}-${n[3]}`,hora:""}:null}
// Pie de foto: el título útil de cada imagen y sus etiquetas
function piesCap(n,MED){const pies=[];for(const r of n.refs||[]){const m=MED.get(r);if(!m)continue;if(m.tags.length)n.tags=[...new Set([...(n.tags||[]),...m.tags])];
    const t=typeof tituloVacio==="function"&&tituloVacio(m.titulo)?"":m.titulo;if(t&&!n.texto.includes(t.slice(0,40))&&claveF(t)!==claveF(n.titulo||""))pies.push("🖼 "+t)}
  if(pies.length)n.texto+=(n.texto?"\n\n":"")+pies.join("\n");n.refs=(n.refs||[]).filter(r=>!(MED.get(r)||{}).preview)}
// Fotos y archivos que ninguna nota enlaza: las fotos enviadas juntas (minutos de diferencia) quedan en una sola entrada, en su fecha
function gruposMediosCap(MED,usados){const L=[...MED.values()].filter(m=>!usados.has(m.ruta)),out=[],vacio=t=>typeof tituloVacio==="function"?tituloVacio(t):!t;
  const prev=L.filter(m=>m.preview);if(prev.length)out.push({refs:[],notas:prev.map(m=>m.ruta)});
  for(const m of L){const t=m.titulo.match(/^(\d{4})-(\d\d)-(\d\d)[ _T](\d\d)[.:](\d\d)/);if(t){const d=new Date(`${t[1]}-${t[2]}-${t[3]}T${t[4]}:${t[5]}:00`);if(!isNaN(d))m.creado=d.toISOString()}} // la fecha de la foto, si viene en el nombre
  const img=L.filter(m=>!m.preview&&m.tipo==="image"&&m.creado).sort((a,b)=>a.creado.localeCompare(b.creado)),otros=L.filter(m=>!m.preview&&(m.tipo!=="image"||!m.creado));
  const nota=(G,diario)=>{const c=G[0].creado||new Date().toISOString(),d=new Date(c),tit=G.map(m=>m.titulo).filter(t=>!vacio(t)),tags=[...new Set(G.flatMap(m=>m.tags))];
    const titulo=tit.length?(tit[0].length>110?tit[0].slice(0,107).replace(/\s+\S*$/,"")+"…":tit[0]):(G.length>1?`📷 ${G.length} fotos`:G[0].tipo==="image"?"📷 Foto":G[0].titulo||"Archivo");
    const texto=[...tit.filter((t,i)=>i>0||t.length>110),...G.filter(m=>m.desc&&(m.recibo||vacio(m.titulo))).map(m=>"🧾 "+m.desc)].join("\n\n");
    return{titulo,texto,fecha:fISO(d),hora:String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"),creado:c,refs:G.map(m=>m.ruta),tags,libretas:[G[0].tipo==="image"?"Images":G[0].tipo==="pdf"?"PDFs":"Files"],diario,src:"capacities"}};
  let G=[];for(const m of img){const u=G[G.length-1];if(u&&(new Date(m.creado)-new Date(u.creado)>15*60000||fISO(new Date(m.creado))!==fISO(new Date(u.creado)))){out.push(nota(G,true));G=[]}G.push(m)}if(G.length)out.push(nota(G,true));
  for(const m of otros)out.push(nota([m],false));return out}
function viejosCap(){const toc=o=>!!(o.editado||o.hito||o.fijado||(o.etqNo||[]).length);return{d:(S.diario||[]).filter(e=>/#\[capacities\]/i.test(e.texto||"")),b:(S.biblio||[]).filter(x=>(x.etiquetas||[]).some(t=>/^capacities$/i.test(t))),toc}}
async function analizar2(fs){if(!fs.length)return;const R=$("#i2Res");R.innerHTML='<p class="small muted">Leyendo… (si es grande, puede tardar un poco)</p>';
  const E=await expandir(fs);const arch=new Map(E.map(e=>[e.path,e]));const notas=[],usados=new Set(),fuentes=new Set();let dia=0;
  // JSON: Diarium y Google Keep
  const jsons=E.filter(e=>/\.json$/i.test(e.path)),keepHtml=new Set();
  for(const j of jsons){let d;try{d=JSON.parse(await leerTxt(j))}catch(x){continue}
    if(d&&d.memphisCatalogo&&Array.isArray(d.items)&&typeof fusionarCt==="function"){const r=fusionarCt(d.items);changed();R.innerHTML=`<div class="card"><p>🏪 Catálogo de comercios y categorías: <b>${r.nuevos}</b> nuevos · ${r.act} actualizados.</p><p class="small muted">Lo ves y lo editas en Finanzas › ⚙️ Reglas.</p></div>`;return}
    if(Array.isArray(d)&&d.some(x=>x&&x.date&&("html" in x||"heading" in x))){fuentes.add("diarium");const base=j.path.includes("/")?j.path.replace(/[^/]*$/,""):"";
      for(const x of d){const n=typeof diariumANota==="function"?diariumANota(x,true,false):null;if(!n)continue;const refs=(x.attachments||[]).map(r=>{const z=buscaArchD(arch,base,r);return z?z.path:""}).filter(Boolean);refs.forEach(r=>usados.add(r));
        notas.push({titulo:n.titulo,texto:n.texto,creado:/T/.test(String(x.date))?new Date(String(x.date).slice(0,19)).toISOString():"",fecha:n.fecha,hora:n.hora,est:n.est,tags:[],libretas:[],refs,diario:true,src:"diarium"});dia++}}
    else if(d&&typeof d==="object"&&!Array.isArray(d)&&("textContent" in d||"listContent" in d||"textContentHtml" in d)&&("createdTimestampUsec" in d||"userEditedTimestampUsec" in d)){fuentes.add("keep");keepHtml.add(j.path.replace(/\.json$/i,".html"));
      const n=keepANota(d,j.path,arch);if(n&&(n.titulo||n.texto||n.refs.length)){n.refs.forEach(r=>usados.add(r));notas.push(Object.assign(n,{src:"keep"}))}}}
  // Markdown / HTML / texto
  const notion=E.some(e=>RE_NID.test(e.path.split("/").pop())),docs=E.filter(e=>/\.(md|markdown|txt|html?)$/i.test(e.path)&&!keepHtml.has(e.path)&&!/(^|\/)index\.html?$/i.test(e.path)&&!(fuentes.has("keep")&&/\/Keep\/[^/]*\.html$/i.test(e.path)));
  const partes=E.map(n=>n.path.split("/").slice(0,-1));let raiz=0;if(E.length>1)while(partes.length&&partes.every(p=>p.length>raiz&&p[raiz]===partes[0][raiz]))raiz++;
  const TX=new Map(),TIPOS=new Map();let cap=false;
  for(const ent of docs){if(!/\.(md|markdown)$/i.test(ent.path))continue;let t;try{t=await leerTxt(ent)}catch(x){continue}TX.set(ent.path,t);const m=t.match(/^\uFEFF?---\r?\n[\s\S]*?^type:\s*['"]?([\w ]+?)['"]?\s*$/m);if(m){cap=true;const ti=frontMatter(t).meta.title;TIPOS.set(claveF(quitaComillas(ti||ent.path.split("/").pop().replace(/\.md$/i,""))),m[1]);TIPOS.set(claveF(decodeURIComponent(ent.path.split("/").pop().replace(/\.md$/i,""))),m[1])}}
  if(cap)fuentes.add("capacities");const tipoDe=x=>TIPOS.get(claveF(x))||"";let saltadas=0;const personas=[],saludN=[];
  const MED=cap?mediosCap(TX,arch):new Map(),DIA=cap?diasCap(TX):new Map();
  for(const ent of docs){let txt;try{txt=TX.get(ent.path)??await leerTxt(ent)}catch(x){continue}
    if(cap&&/^\uFEFF?---/.test(txt)){const fm=frontMatter(txt).meta,ty=quitaComillas(fm.type);if(ty){
      if(CAP_SKIP.test(ty.replace(/\s/g,""))){saltadas++;continue}
      txt=preCap(txt);
      if(/^dailynote$/i.test(ty)){const fd=(rangoCap(fm.date||fm.fecha)||{}).fecha||esFechaNombre(ent.path);const B=fd?bloquesCap(txt):null;
        if(B&&B.bloques.length){const vistos=new Set();
          for(const b of B.bloques){const k=claveF(b.titulo)+"|"+normK(b.cuerpo.slice(0,300));if(vistos.has(k))continue;vistos.add(k);const nb=notaDe(ent,b.cuerpo,arch);if(!nb)continue;
            const Lb=limpiaCap(nb.texto,tipoDe);Object.assign(nb,{texto:Lb.texto,titulo:b.titulo.replace(/^\*+|\*+$/g,"").slice(0,300),fecha:fd,hora:b.hora,diario:true,src:"capacities",capTipo:ty,libretas:["DailyNotes"],tags:linksCap(fm.tags)});
            nb.creado=new Date(fd+"T"+(b.hora||"12:00")+":00").toISOString();piesCap(nb,MED);nb.refs.forEach(r2=>usados.add(r2));notas.push(nb)}
          txt=txt.replace(/^(---[\s\S]*?\n---\n?)[\s\S]*$/,"$1")+"\n"+B.antes}}
      const n=notaDe(ent,txt,arch);if(!n)continue;n.texto=n.texto.replace(/^\s*#\s+[^\n]*\n?/,"");const L=limpiaCap(n.texto,tipoDe);n.texto=L.texto;n.titulo=quitaComillas(fm.title)||n.titulo;n.src="capacities";n.capTipo=ty;
      n.tags=[...linksCap(fm.tags),...linksCap(fm.proyectos||fm.proyecto),...linksCap(fm.curso)].filter(x=>x&&!/^\[\]$/.test(x));
      const per=linksCap(fm.personasinvolucradas||fm.personas).filter(Boolean);if(per.length){const ya=new Set((n.texto.match(/@\[([^\]]+)\]/g)||[]).map(z=>claveF(z.slice(2,-1))));const nu=per.filter(p=>!ya.has(claveF(p)));if(nu.length)n.texto+=(n.texto?"\n\n":"")+nu.map(p=>"@["+p+"]").join(" ")}
      if(fm.nombreestudiante&&quitaComillas(fm.nombreestudiante)&&!/^nombre 1/i.test(quitaComillas(fm.nombreestudiante)))n.texto="Estudiante: "+quitaComillas(fm.nombreestudiante).replace(/\u200b/g,"")+(n.texto?"\n\n"+n.texto:"");
      if(fm.createdat){const d=new Date(quitaComillas(fm.createdat));if(!isNaN(d))n.creado=d.toISOString()}
      if(/^persona$/i.test(ty)){const mail=(String(fm.contacto||"").match(/[\w.+-]+@[\w-]+\.[\w.-]+/)||[])[0]||"",tel=String(quitaComillas(fm.telefono)).replace(/[^\d+]/g,"");
        personas.push({nombre:n.titulo,email:mail,tel:tel.length>=7?tel:"",dir:quitaComillas(fm.direccion)==="null"?"":quitaComillas(fm.direccion),cargo:quitaComillas(fm.cargofuncion)==="null"?"":quitaComillas(fm.cargofuncion),rel:linksCap(fm.categorias)[0]||"",nota:n.texto.replace(/^\s*#.*$/m,"").trim(),refs:n.refs});n.refs.forEach(r=>usados.add(r));continue}
      const r=rangoCap(fm.fecha||fm.fechayhora||fm.date||fm.nuevapropiedad||fm.fechahora||fm.dia);
      const hT=String(n.titulo||"").match(/^(\d{1,2}):(\d\d)\s+(.+)$/);if(hT){n.titulo=hT[3];n.horaT=hT[1].padStart(2,"0")+":"+hT[2]}
      if(/^dailynote$/i.test(ty)){const d=r||{fecha:esFechaNombre(ent.path)};if(d.fecha){n.fecha=d.fecha;n.hora="";n.titulo="";n.diario=true}if(!n.texto.trim()&&!n.refs.length)continue}
      else if(r){n.fecha=r.fecha;n.hora=r.hora||n.horaT||"";n.horaFin=r.horaFin;n.fechaFin=r.fechaFin;n.diario=true;n.evento=true;n.lugar=L.lugar}
      else if(!quitaComillas(fm.createdat)){const f=fechaRespaldoCap(txt,n.titulo,ent.path,DIA);if(f){n.creado=new Date(f.fecha+"T"+(f.hora||n.horaT||"12:00")+":00").toISOString()}else if(n.horaT&&n.creado){n.creado=new Date(fISO(new Date(n.creado))+"T"+n.horaT+":00").toISOString()}}
      piesCap(n,MED);
      n.libretas=[ent.path.split("/").slice(-2,-1)[0]||ty];
      if(CAP_SALUD.test(ty)){n.salud=true;saludN.push(n)}
      n.refs.forEach(r2=>usados.add(r2));notas.push(n);continue}}
    const n=notaDe(ent,txt,arch);if(!n||(!n.titulo&&!n.texto&&!n.refs.length))continue;
    const rel=ent.path.split("/").slice(raiz,-1).filter(s=>!/^(files?|media|attachments?|assets|images?|adjuntos)$/i.test(s));
    n.libretas=n.libretas.length?n.libretas:rel.map(s=>notion?s.replace(RE_NID,""):s);
    if(notion){fuentes.add("notion");n.titulo=n.titulo.replace(RE_NID,"");propsNotion(n)}
    const fm=esFechaNombre(ent.path),daily=fm||/daily ?notes?|notas diarias|journal|diario/i.test(rel.join("/"));if(fm){n.fecha=fm;n.diario=true}else if(daily)n.diario=true;
    const fmm=frontMatter(txt).meta,fc=[].concat(fmm.createdat||fmm["created at"]||fmm.creationdate||fmm.created||fmm.date||[])[0];if(fc&&!isNaN(new Date(fc)))n.creado=new Date(fc).toISOString();
    if(/daily/i.test(String(fmm.type||""))){n.diario=true;const fd=String(fmm.date||n.titulo||"").match(/\d{4}-\d\d-\d\d/);if(fd)n.fecha=fd[0]}
    if(/capacities/i.test(ent.path)||/^---[\s\S]{0,400}\b(createdAt|type):/m.test(txt))fuentes.add("capacities");
    if(/upnote/i.test(ent.path))fuentes.add("upnote");if(/icloud notes|apple notes|notas de icloud/i.test(ent.path))fuentes.add("apple");
    n.refs.forEach(r=>usados.add(r));n.src=n.src||"";n.creado=n.creado||new Date(ent.fecha||Date.now()).toISOString();notas.push(n)}
  if(cap)for(const g of gruposMediosCap(MED,usados)){g.refs.forEach(r=>usados.add(r));if(g.notas)g.notas.forEach(r=>usados.add(r));if(!g.refs.length)continue;notas.push(g)}
  // archivos sueltos (carpetas sincronizadas)
  const sueltos=E.filter(e=>!usados.has(e.path)&&!/\.(json|md|markdown|txt|html?|csv|zip)$/i.test(e.path)&&!keepHtml.has(e.path));
  if(!notas.length&&!sueltos.length&&!personas.length){R.innerHTML='<p class="neg small">No encontré notas ni archivos para importar ahí.</p>';return}
  if(!fuentes.size)fuentes.add(sueltos.length&&!docs.length?"carpeta":"notas");
  const nom={diarium:"Diarium",keep:"Google Keep",notion:"Notion",capacities:"Capacities",upnote:"UpNote",apple:"Notas de Apple",carpeta:"carpeta",notas:"notas"};
  const etq=[...fuentes][0]==="notas"?"importado":[...fuentes].map(f=>({diarium:"diarium",keep:"keep",notion:"notion",capacities:"capacities",upnote:"upnote",apple:"applenotes",carpeta:"importado"})[f]).filter(Boolean)[0]||"importado";
  const nDia=notas.filter(n=>n.diario).length,L=new Map();for(const n of notas.filter(n=>!n.diario)){const k=n.libretas[0]||"(sin libreta)";L.set(k,(L.get(k)||0)+1)}
  Object.assign(IM2,{notas,arch,sueltos,raiz,personas,saltadas});
  const dflt=IM2.dest==="dia"?"dia":IM2.dest==="bib"?"bib":"auto";
  R.innerHTML=`<div class="card"><p>De <b>${[...fuentes].map(f=>nom[f]).join(", ")}</b>: <b>${notas.length}</b> nota${notas.length===1?"":"s"}${nDia?` (${nDia} de diario)`:""} · <b>${usados.size}</b> adjuntos${sueltos.length?` · ${sueltos.length} archivos sueltos`:""}${personas.length?` · <b>${personas.length}</b> personas`:""}${notas.filter(n=>n.evento).length?` · ${notas.filter(n=>n.evento).length} eventos`:""}${notas.filter(n=>n.salud).length?` · ${notas.filter(n=>n.salud).length} de salud`:""}${saltadas?` · ${saltadas} se saltan (compras, chats de IA, fichas de imágenes)`:""}</p>
    ${L.size?`<div class="small" style="max-height:120px;overflow:auto">${[...L.entries()].sort((a,b)=>b[1]-a[1]).slice(0,40).map(([k,n])=>`<div>📂 ${esc(k)} <span class="muted">${n}</span></div>`).join("")}</div>`:""}
    <div class="small" style="margin-top:6px"><b>¿A dónde van?</b></div>
    <label class="small"><input type="radio" name="i2D" value="auto" ${dflt==="auto"?"checked":""}> Automático: diarios y notas diarias al <b>📓 Diario</b>; lo demás a la <b>📚 Biblioteca</b></label>
    <label class="small"><input type="radio" name="i2D" value="dia" ${dflt==="dia"?"checked":""}> Todo al <b>📓 Diario</b> (cada nota en la fecha en que se escribió)</label>
    <label class="small"><input type="radio" name="i2D" value="bib" ${dflt==="bib"?"checked":""}> Todo a la <b>📚 Biblioteca</b></label>
    <label class="small"><input type="checkbox" id="i2Col" checked> En la Biblioteca, conservar las <b>libretas y carpetas</b> (con sus sublibretas)</label>
    <label class="small">Etiqueta para encontrarlas juntas: <input id="i2Etq" value="${esc(etq)}" style="width:9em"> <span class="muted">(vacío = ninguna)</span></label>
    <label class="small"><input type="checkbox" id="i2Adj" checked> Traer imágenes, audios y archivos adjuntos</label>
    ${sueltos.length?`<label class="small"><input type="checkbox" id="i2Sue" ${!notas.length?"checked":""}> Importar también los <b>${sueltos.length}</b> archivos sueltos (PDF, fotos, documentos…), cada uno como elemento</label>`:""}
    ${fuentes.has("capacities")?(()=>{const V=viejosCap(),T=[...V.d,...V.b],t=T.filter(V.toc).length;return T.length?`<label class="small" style="display:block;margin-top:6px;padding:6px;border:1px solid var(--line);border-radius:8px"><input type="checkbox" id="i2Re" checked> 🔁 <b>Reemplazar lo que importé antes de Capacities</b>: ${T.length-t} elementos sin tocar se cambian por la versión nueva${t?`; <b>${t}</b> que editaste, marcaste o fijaste se conservan tal cual`:""}. Se puede deshacer.</label>`:""})():""}
    <div class="filters" style="margin-top:8px"><button class="b p" id="i2Go">Importar</button></div><div id="i2Pr" class="small"></div></div>`;
  $("#i2Go").onclick=()=>importar2Ya().catch(e=>{$("#i2Go").disabled=false;$("#i2Pr").innerHTML=`<span class="neg">Se detuvo: ${esc(e.message)}</span>`})}
async function importar2Ya(){const {notas,arch,sueltos,raiz,personas=[]}=IM2,dest=(document.querySelector('input[name="i2D"]:checked')||{}).value||"auto",col=$("#i2Col").checked,etq=$("#i2Etq").value.replace(/^#/,"").trim(),conAdj=$("#i2Adj").checked,sue=$("#i2Sue")&&$("#i2Sue").checked,P=$("#i2Pr");$("#i2Go").disabled=true;
  const Q={d:[],b:[]},cons=new Set();let nCons=0;if($("#i2Re")&&$("#i2Re").checked){const V=viejosCap(),ah0=new Date().toISOString();for(const o of [...V.d,...V.b])if(V.toc(o)&&o.titulo)cons.add(claveF(o.titulo));
    Q.d=V.d.filter(o=>!V.toc(o));Q.b=V.b.filter(o=>!V.toc(o));const qd=new Set(Q.d.map(o=>o.id)),qb=new Set(Q.b.map(o=>o.id));S.diario=S.diario.filter(e=>!qd.has(e.id));S.biblio=S.biblio.filter(x=>!qb.has(x.id));
    (S.eliminados=S.eliminados||[]).push(...[...qd,...qb].map(id=>({id,fecha:ah0})))}
  const cDia=e=>e.fecha+"|"+(e.hora||"")+"|"+claveF(e.titulo||"")+"|"+normK(String(e.texto||"").replace(/\*[^*\n]*\*\s*$/,"").slice(0,120)),cBib=x=>claveF(x.titulo)+"|"+normK(String(x.texto||"").slice(0,160));
  const porDia=new Map();for(const e of S.diario||[])if(e.titulo){const k=e.fecha+"|"+claveF(e.titulo);if(!porDia.has(k))porDia.set(k,e)}const porSal=new Map();for(const r of S.salud||[]){const k=r.fecha+"|"+claveF(r.titulo||"");if(!porSal.has(k))porSal.set(k,r)}let compl=0,nPer=0,cPer=0;const nS=[];
  const yaD=new Set((S.diario||[]).map(cDia)),yaB=new Set((S.biblio||[]).map(cBib)),nD=[],nB=[],cache=new Map();let dup=0,errA=[];const t0=Date.now();
  const adjDe=async(r,f)=>{if(cache.has(r))return cache.get(r);const e=arch.get(r);if(!e)return null;const nom=r.split("/").pop();const a=await adjDeArchivo(new File([await e.leer()],nom,{type:MIME_EXT[extDe(nom)]||"application/octet-stream"}),f);a.tipoDoc="Importado";cache.set(r,a);return a};
  const ahora=new Date().toISOString();const tot=notas.length+(sue?sueltos.length:0);
  for(let i=0;i<notas.length;i++){const n=notas[i];if(i%5===0){P.textContent=`Importando ${i+1} de ${tot}…`;await new Promise(r=>setTimeout(r,0))}
    if(cons.size&&n.titulo&&cons.has(claveF(n.titulo))){nCons++;continue}
    const alDia=dest==="dia"||(dest==="auto"&&n.diario);const fecha=n.fecha||fechaLoc(n.creado)||hoyISO(),hora=n.hora!==undefined?n.hora:n.fecha?"":horaLoc(n.creado);
    const adj=[];if(conAdj)for(const r of n.refs){try{const a=await adjDe(r,fecha);if(a)adj.push(a)}catch(e){errA.push(r.split("/").pop())}}
    if(n.salud&&dest!=="bib"){const fecha2=n.fecha||fecha,k=fecha2+"|"+claveF(n.titulo||"");const ex=porSal.get(k);
      if(ex){let c=false;if(!ex.texto&&n.texto){ex.texto=n.texto;c=true}for(const a of adj)if(!(ex.adjuntos||[]).some(q=>q.sha===a.sha)){(ex.adjuntos=ex.adjuntos||[]).push(a);c=true}if(!ex.hora&&n.hora){ex.hora=n.hora;c=true}if(c){ex.editado=ahora;compl++}else dup++;continue}
      const pers=[...new Set((n.texto.match(/@\[([^\]]+)\]/g)||[]).map(z=>z.slice(2,-1)))];const r={id:uid(),tipo:"cita",titulo:(n.titulo||"Salud").slice(0,300),texto:n.texto,fecha:fecha2,hora:n.hora||"",fechaFin:"",horaFin:n.horaFin||"",personas:pers,sintomas:[],lugar:n.lugar||"",medico:"",esp:"",estado:"",meds:[],vacunas:[],medidas:{},inc:null,adjuntos:adj,enlaces:[],creado:n.creado||ahora,editado:"",versiones:[]};porSal.set(k,r);nS.push(r);continue}
    if(alDia&&n.titulo){const ex=porDia.get((n.fecha||fecha)+"|"+claveF(n.titulo));if(ex){let c=false;if(!String(ex.texto||"").trim()&&n.texto){ex.texto=n.texto;c=true}for(const a of adj)if(!(ex.adjuntos||[]).some(q=>q.sha===a.sha)){(ex.adjuntos=ex.adjuntos||[]).push(a);c=true}if(!ex.lugar&&n.lugar){ex.lugar=n.lugar;c=true}if(!ex.hora&&n.hora){ex.hora=n.hora;c=true}if(c){ex.editado=ahora;compl++}else dup++;continue}}
    if(alDia){let texto=n.texto;const extra=[...(n.tags||[]).map(t=>"#["+t.replace(/^#/,"")+"]"),...(etq?["#["+etq+"]"]:[])];if(extra.length&&!extra.every(x=>texto.includes(x)))texto+=(texto?"\n\n":"")+extra.filter(x=>!texto.includes(x)).join(" ");
      const titulo=n.titulo&&n.titulo!==fecha&&!esFechaNombre(n.titulo+".x")?n.titulo:"";const e={id:uid(),tipo:n.evento?"evento":"nota",titulo:titulo.slice(0,300),texto,fecha,hora:/^\d\d:\d\d$/.test(hora||"")?hora:"",horaFin:n.horaFin||"",fechaFin:n.fechaFin||"",todoDia:!!(n.evento&&!hora),lugar:n.lugar||"",alertas:[],adjuntos:adj,enlaces:[],creado:n.creado||ahora,editado:"",fijado:!!n.fijado,versiones:[]};if(n.est)e.est=n.est;
      const k=cDia(e);if(yaD.has(k)){dup++;continue}yaD.add(k);nD.push(e)}
    else{const titulo=n.titulo||n.texto.split("\n")[0].replace(/^#+\s*/,"").slice(0,120)||"(sin título)",x0={titulo,texto:n.texto};if(yaB.has(cBib(x0))){dup++;continue}yaB.add(cBib(x0));
      const url=(n.texto.match(/https?:\/\/[^\s)\]]+/)||[])[0]||"",doi=normDOI(n.texto),tipo=doi?"referencia":url&&n.texto.replace(url,"").trim().length<40?"enlace":"nota",libs=n.libretas||[];
      nB.push({id:uid(),tipo,titulo,texto:n.texto,url,doi,autores:[],anio:"",revista:"",vol:"",num:"",pags:"",editorial:"",etiquetas:[...new Set([...(n.tags||[]).map(t=>t.replace(/^#/,"")),...(col?[]:libs),...(etq?[etq]:[])])].slice(0,30),coleccion:col&&libs[0]?libs.map(x=>String(x).trim()).filter(Boolean).join("/").slice(0,120):"",estado:"",vence:"",fijado:!!n.fijado,adjuntos:adj,creado:n.creado||ahora,editado:n.editado&&n.editado>n.creado?n.editado:"",versiones:[]})}}
  if(sue)for(let i=0;i<sueltos.length;i++){const z=sueltos[i];if(i%3===0){P.textContent=`Importando ${notas.length+i+1} de ${tot}…`;await new Promise(r=>setTimeout(r,0))}
    const nom=z.path.split("/").pop(),fecha=fISO(new Date(z.fecha||Date.now())),carp=z.path.split("/").slice(raiz||0,-1).filter(Boolean).map(c=>c.replace(RE_NID,""));let a;try{a=await adjDe(z.path,fecha)}catch(e){errA.push(nom+" ("+e.message+")");continue}if(!a)continue;
    const titulo=nom.replace(/\.[^.]+$/,"").replace(/[_]+/g," ");
    if(dest==="dia"){const e={id:uid(),tipo:"nota",titulo,texto:etq?"#["+etq+"]":"",fecha,hora:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[a],enlaces:[],creado:new Date(z.fecha||Date.now()).toISOString(),editado:"",fijado:false,versiones:[]};const k=cDia(e);if(yaD.has(k)){dup++;continue}yaD.add(k);nD.push(e)}
    else{const x0={titulo,texto:""};if(yaB.has(cBib(x0))&&(S.biblio||[]).some(b=>(b.adjuntos||[]).some(q=>q.sha===a.sha))){dup++;continue}yaB.add(cBib(x0));
      nB.push({id:uid(),tipo:esImg(a)?"nota":"pdf",titulo,texto:"",url:"",doi:"",autores:[],anio:"",revista:"",vol:"",num:"",pags:"",editorial:"",etiquetas:[...new Set([...(col?[]:carp).slice(-3),...(etq?[etq]:[])])].slice(0,30),coleccion:col&&carp[0]?carp.map(x=>String(x).trim()).filter(Boolean).join("/").slice(0,120):"",estado:"",vence:"",fijado:false,adjuntos:[a],creado:new Date(z.fecha||Date.now()).toISOString(),editado:"",versiones:[]})}}
  for(const p of personas){S.fichas=S.fichas||[];const k=claveF(p.nombre);let f=S.fichas.find(x=>x.tipo==="persona"&&(claveF(x.nombre)===k||(x.alias||[]).some(a=>claveF(a)===k)));const nueva=!f;
    if(!f){f={id:uid(),nombre:p.nombre.slice(0,120),tipo:"persona",alias:[],nota:"",creado:ahora,editado:"",datos:{}};S.fichas.push(f)}const d=f.datos=f.datos||{};let c=false;
    if(p.tel&&!(d.tel||[]).length){d.tel=[p.tel];c=true}if(p.email&&!(d.email||[]).length){d.email=[p.email];c=true}if(p.dir&&!d.dir){d.dir=p.dir;c=true}if(p.cargo&&!d.cargo){d.cargo=p.cargo;c=true}if(p.rel&&!d.rel){d.rel=p.rel;c=true}
    if(p.nota&&!String(f.nota||"").includes(p.nota.slice(0,60))){f.nota=[f.nota,p.nota].filter(Boolean).join("\n\n").slice(0,20000);c=true}
    if(nueva)nPer++;else if(c){f.editado=ahora;cPer++}}
  if(nS.length)(S.salud=S.salud||[]).push(...nS);
  (S.diario=S.diario||[]).push(...nD);(S.biblio=S.biblio||[]).push(...nB);asegurarFichas([...nD.map(e=>e.texto),...nB.flatMap(x=>x.etiquetas.map(t=>"#["+t+"]"))].join(" "));changed();
  P.innerHTML=`✅ ${nPer||cPer?`👥 ${nPer} personas nuevas${cPer?`, ${cPer} completadas`:""} · `:""}${nS.length?`🩺 ${nS.length} a Salud · `:""}${compl?`✍️ ${compl} completadas sin duplicar · `:""}${nD.length?`<b>${nD.length}</b> al Diario`:""}${nD.length&&nB.length?" · ":""}${nB.length?`<b>${nB.length}</b> a la Biblioteca`:""}${!nD.length&&!nB.length?"Nada nuevo":""}${cache.size?` · ${cache.size} adjuntos`:""}${dup?` · ${dup} ya estaban (no se duplicaron)`:""}${Q.d.length+Q.b.length?` · 🔁 ${Q.d.length+Q.b.length} de la importación anterior reemplazadas`:""}${nCons?` · ${nCons} que habías editado se conservaron`:""}${errA.length?`<br><span class="neg">No se pudieron traer: ${esc(errA.slice(0,5).join(", "))}${errA.length>5?"…":""}</span>`:""} · ${Math.round((Date.now()-t0)/1000)} s`;
  const iD=new Set(nD.map(e=>e.id)),iB=new Set(nB.map(x=>x.id)),iS=new Set(nS.map(x=>x.id));if(iD.size||iB.size||iS.size||Q.d.length||Q.b.length)deshacer(`📥 ${iD.size+iB.size+iS.size} importadas`,()=>{S.diario=S.diario.filter(e=>!iD.has(e.id));S.biblio=S.biblio.filter(x=>!iB.has(x.id));S.salud=(S.salud||[]).filter(x=>!iS.has(x.id));
    const ah=new Date().toISOString();for(const o of Q.d)S.diario.push(Object.assign(structuredClone(o),{id:uid(),editado:ah}));for(const o of Q.b)S.biblio.push(Object.assign(structuredClone(o),{id:uid(),editado:ah}));changed();render()});
  if(iD.size||iB.size)setTimeout(()=>{cerrar();if(iD.size&&(!iB.size||dest==="dia")){TD.fecha=nD.map(e=>e.fecha).sort().pop();TD.vista="dia";if(MOD!=="dia")irModulo("dia");else render()}else{TB.vista="todo";TB.etq=etq||"";TB.col="";if(MOD!=="bib")irModulo("bib");else render()}},1800)}
window.addEventListener("load",()=>{
  window.importarNotasB=()=>importarTodo("bib");window.importarDiarium=()=>importarTodo("dia");
  const vd=window.vDiario;if(typeof vd==="function")window.vDiario=function(){const r=vd.apply(this,arguments);const b=$("#qcDi");if(b){b.textContent="📥 Importar";b.title="Traer notas y diarios de Diarium, UpNote, Notion, Capacities, Google Keep, Notas de Apple o una carpeta";b.onclick=()=>importarTodo("auto")}return r}});
