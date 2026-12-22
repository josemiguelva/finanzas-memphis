"use strict";
// =====================================================================================================
// Memphis · 💬 IMPORTAR UN CHAT DE WHATSAPP (WhatsApp › chat › ⋮ › Más › Exportar chat).
// Se comparte a Memphis (Android) o se elige el .zip/.txt en Notas › Importar chat de WhatsApp. Queda como notas en la
// libreta «WhatsApp», una por mes, con los mensajes por día; fotos, documentos y notas de voz como adjuntos, y las
// notas de voz se pueden transcribir de una vez. Todo se procesa aquí, en el dispositivo.
// =====================================================================================================
const WA_RE=[/^\u200e?\[(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]\.?\s?m\.?)?\]\s+([\s\S]*)$/i, // iPhone: [22/12/26, 10:15:32] Ana: hola
  /^\u200e?(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4}),?\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap]\.?\s?m\.?)?\s*[-–]\s+([\s\S]*)$/i]; // Android: 22/12/26, 10:15 - Ana: hola
const WA_ADJ=[/^\u200e?<(?:adjunto|attached|anexo):\s*([^>]+)>$/i,/^\u200e?(.+?\.[a-z0-9]{2,5})\s+\((?:archivo adjunto|file attached|arquivo anexado)\)$/i];
const WA_OMIT=/^\u200e?<?(multimedia omitido|media omitted|mídia oculta|imagen omitida|audio omitido|video omitido|sticker omitido|documento omitido)>?$/i;
const WA_MIME={jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",gif:"image/gif",opus:"audio/ogg",ogg:"audio/ogg",m4a:"audio/mp4",mp3:"audio/mpeg",aac:"audio/aac",mp4:"video/mp4",pdf:"application/pdf",vcf:"text/vcard",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"};
const waMime=n=>WA_MIME[(String(n).split(".").pop()||"").toLowerCase()]||"application/octet-stream";
function parseWA(txt){const L=String(txt||"").replace(/\r/g,"").split("\n");const crudos=[];let cur=null;
  for(const l of L){let m=null;for(const r of WA_RE){m=l.match(r);if(m)break}
    if(m){cur={a:+m[1],b:+m[2],y:+m[3],H:+m[4],M:+m[5],ap:(m[6]||"").toLowerCase().replace(/[.\s]/g,""),resto:m[7]};crudos.push(cur)}else if(cur)cur.resto+="\n"+l}
  if(crudos.length<2)return null;
  const mdFirst=crudos.some(c=>c.b>12)&&!crudos.some(c=>c.a>12); // 12/22/26 → mes/día (exportes en inglés de EE. UU.)
  return crudos.map(c=>{const d=mdFirst?c.b:c.a,mo=mdFirst?c.a:c.b,y=c.y<100?2000+c.y:c.y;let H=c.H;if(c.ap==="pm"&&H<12)H+=12;if(c.ap==="am"&&H===12)H=0;
    let autor="",tx=c.resto.replace(/\u200e/g,"");const k=tx.indexOf(": ");if(k>0&&k<60&&!/\n/.test(tx.slice(0,k))){autor=tx.slice(0,k).trim();tx=tx.slice(k+2)}
    const adj=[];const lineas=tx.split("\n").filter(li=>{for(const r of WA_ADJ){const a=li.trim().match(r);if(a){adj.push(a[1].trim());return false}}return true});
    tx=lineas.join("\n").trim();const omit=WA_OMIT.test(tx);if(omit)tx="";
    return{f:`${y}-${String(mo).padStart(2,"0")}-${String(d).padStart(2,"0")}`,h:`${String(H).padStart(2,"0")}:${String(c.M).padStart(2,"0")}`,autor,tx,adj,omit,sis:!autor}}).filter(m=>/^\d{4}-\d\d-\d\d$/.test(m.f))}
// archivos que llegan: .zip del exporte, o el .txt más los adjuntos sueltos (así lo comparte Android)
async function leerExporteWA(files){let txt=null,nombreTxt="";const media=new Map();
  for(const f of files){if(/\.zip$/i.test(f.name)){for(const e of await leerZip(f)){const n=e.path.split("/").pop();if(/\.txt$/i.test(n)&&!txt){const b=await e.leer();txt=new TextDecoder().decode(b);nombreTxt=n}else media.set(n,{leer:e.leer})}}
    else if(/\.txt$/i.test(f.name)||f.type==="text/plain"){if(!txt){txt=await f.text();nombreTxt=f.name}}else media.set(f.name,{file:f})}
  if(!txt)return null;const msgs=parseWA(txt);if(!msgs)return null;
  const con=(nombreTxt.match(/(?:chat de whatsapp con|whatsapp chat with|conversa do whatsapp com)\s+(.+?)\.txt$/i)||[])[1]||"";
  return{msgs,media,con:con.trim()}}
const esExporteWA=async files=>{try{const t=files.find(f=>/\.txt$/i.test(f.name)||f.type==="text/plain");if(t){const s=(await t.slice(0,4000).text());return!!parseWA(s)}const z=files.find(f=>/\.zip$/i.test(f.name));if(z){const E=await leerZip(z);return E.some(e=>/(^|\/)(_chat|chat de whatsapp con .*|whatsapp chat with .*)\.txt$/i.test(e.path))}}catch(e){}return false};
const MES_WA=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
function diaWA(f){return new Date(f+"T12:00").toLocaleDateString("es-CO",{weekday:"short",day:"numeric",month:"short",year:"numeric"})}
async function importarWA(files){let ex;try{ex=await leerExporteWA(files)}catch(e){alert(e.message);return}
  if(!ex){alert("No encontré el chat. En WhatsApp: abre el chat › ⋮ › Más › Exportar chat, y comparte el resultado con Memphis (o elige el .zip / .txt).");return}
  const M=ex.msgs,autores=[...new Set(M.map(m=>m.autor).filter(Boolean))],f0=M[0].f,f1=M[M.length-1].f,nAud=[...ex.media.keys()].filter(n=>/\.(opus|ogg|m4a|aac|mp3)$/i.test(n)).length;
  const con=ex.con||autores.filter(a=>!/^(tú|yo|you)$/i.test(a)).slice(0,2).join(" y ")||"chat";const desde0=masDias(f1,-30)>f0?masDias(f1,-30):f0;
  const v=await ctxDlg("💬 Importar chat de WhatsApp",`<p class="small" style="margin-top:0"><b>${M.length}</b> mensajes de <b>${esc(autores.slice(0,4).join(", ")||"—")}</b>${autores.length>4?" y otros":""}, del ${esc(diaWA(f0))} al ${esc(diaWA(f1))}. ${ex.media.size?`${ex.media.size} archivo${ex.media.size>1?"s":""} adjunto${ex.media.size>1?"s":""}${nAud?`, ${nAud} nota${nAud>1?"s":""} de voz`:""}.`:"Sin archivos (se exportó sin multimedia)."}</p>
    <label>Nombre del chat<input id="waN" value="${esc(con)}" style="width:100%"></label>
    <div class="grid2"><label>Desde<input id="waD" type="date" value="${desde0}" min="${f0}" max="${f1}"></label><label>Hasta<input id="waH" type="date" value="${f1}" min="${f0}" max="${f1}"></label></div>
    <label>Libreta<input id="waL" value="WhatsApp" style="width:100%"></label>
    ${ex.media.size?`<label class="iaP"><input type="checkbox" id="waM" checked> Guardar fotos, documentos y audios como adjuntos</label>`:""}
    ${nAud&&typeof trListo==="function"&&trListo()&&(typeof iaOn!=="function"||iaOn())?`<label class="iaP"><input type="checkbox" id="waT"> Transcribir las notas de voz (usa la cuota de tu intermediario)</label>`:""}
    <p class="small muted">Queda una nota por mes en la libreta elegida. Si vuelves a importar el mismo chat, las notas de esos meses se actualizan (no se duplican).</p>`,"Importar");
  if(!v)return;const d=v.waD||f0,h=v.waH||f1,lib=nuLibNorm(v.waL||"WhatsApp"),nom=(v.waN||con).trim().slice(0,80)||"chat";
  const sel=M.filter(m=>m.f>=d&&m.f<=h);if(!sel.length){aviso("No hay mensajes en ese rango");return}
  const meses=new Map();for(const m of sel){const k=m.f.slice(0,7);(meses.get(k)||meses.set(k,[]).get(k)).push(m)}
  let nAdj=0,nTr=0,nNotas=0;const totalMedia=v.waM?sel.reduce((a,m)=>a+m.adj.filter(n=>ex.media.has(n)).length,0):0;let hechos=0;
  for(const [k,L] of meses){const [y,mo]=k.split("-"),titulo=`💬 ${nom} · ${MES_WA[+mo-1]} ${y}`;
    let x=(S.biblio||[]).find(b=>b.titulo===titulo&&b.coleccion===lib);const nueva=!x;
    if(!x){x={id:uid(),tipo:"nota",titulo,texto:"",url:"",doi:"",autores:[],anio:"",revista:"",vol:"",num:"",pags:"",editorial:"",etiquetas:["whatsapp"],coleccion:lib,estado:"",vence:"",fijado:false,adjuntos:[],creado:new Date(L[0].f+"T"+L[0].h).toISOString(),editado:"",versiones:[]}}
    const yaSha=new Set((x.adjuntos||[]).map(a=>a.original||a.nombre));let out=[],dia="";
    for(const m of L){if(m.f!==dia){dia=m.f;out.push("",`### ${diaWA(dia)}`)}
      if(m.sis){if(m.tx)out.push(`*${m.h} · ${m.tx.replace(/\n/g," ")}*`);continue}
      let lin=`**${m.autor}** ${m.h} · ${m.tx?m.tx.replace(/\n/g,"  \n"):m.omit?"*(multimedia no incluida en el exporte)*":""}`.trimEnd();
      for(const n of m.adj){const md=ex.media.get(n);const ico=/^image\//.test(waMime(n))?"🖼":/^audio\//.test(waMime(n))?"🎙":/^video\//.test(waMime(n))?"🎬":"📎";lin+=` ${ico} ${n}`;
        if(md&&v.waM){try{hechos++;if(hechos%5===1)aviso(`💬 Guardando archivos ${hechos}/${totalMedia}…`);if(!yaSha.has(n)){const f=md.file||new File([await md.leer()],n,{type:waMime(n)});
            const a=await adjDeArchivo(f,m.f);x.adjuntos.push(a);yaSha.add(n);nAdj++;
            if(v.waT&&/^audio\//.test(waMime(n))){try{const t=await transcribirBytes(await bytesAdj(a),a.mime);if(t){lin+=`\n> 🎙️ ${t}`;nTr++}}catch(e){aviso(e.message.slice(0,100))}}}}catch(e){aviso(`${n}: ${e.message}`.slice(0,120))}}}
      out.push(lin)}
    x.texto=out.join("\n").replace(/^\n+/,"").slice(0,290000);x.editado=new Date().toISOString();if(nueva)(S.biblio=S.biblio||[]).push(x);nNotas++}
  changed();if(MOD!=="bib")irModulo("bib");if(typeof TB!=="undefined")TB.vista="notas";if(typeof NU!=="undefined"){NU.sec="lib";NU.lib=lib}render();
  aviso(`💬 ${sel.length} mensajes en ${nNotas} nota${nNotas>1?"s":""} de «${lib}»${nAdj?` · ${nAdj} archivos`:""}${nTr?` · ${nTr} notas de voz transcritas`:""}`)}
function elegirExporteWA(){const i=document.createElement("input");i.type="file";i.multiple=true;i.accept=".zip,.txt,text/plain,application/zip,image/*,audio/*,video/*,application/pdf";i.onchange=()=>{if(i.files.length)importarWA([...i.files])};i.click()}
window.addEventListener("load",()=>{
  document.addEventListener("click",ev=>{if(ev.target.closest&&ev.target.closest("#nuWA")){ev.preventDefault();elegirExporteWA()}});
  // compartido desde WhatsApp («Exportar chat» → Memphis): va directo al importador, no a la Bandeja
  const ab=window.aBandeja;if(typeof ab==="function")window.aBandeja=async function(o){const fs=(o&&o.files)||[];if(fs.length&&await esExporteWA(fs)){setTimeout(()=>importarWA(fs),200);return{id:"",wa:true}}return ab.apply(this,arguments)};
});
