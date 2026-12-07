"use strict";
// Memphis · 📎 ARCHIVOS: fecha y hora de CAPTURA (EXIF de JPG/HEIC, videos MP4/MOV, PDF, nombre tipo Samsung/WhatsApp),
// nombres «2026-12-06_1815-sufijo.ext» (si el archivo ya traía un nombre con sentido, se respeta), y fotos HEIC visibles
// (se guardan originales; para verlas se decodifican en el equipo con libheif, en un worker, sin enviarlas a ningún lado).

const p2=n=>String(n).padStart(2,"0");
const isoLocal=d=>d&&!isNaN(d)?`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`:"";
const fechaSana=d=>d&&!isNaN(d)&&d.getFullYear()>=1990&&d<=new Date(Date.now()+2*864e5);
function fechaDeNombre(n){n=String(n||"");let m=n.match(/(?:^|\D)((?:19|20)\d\d)([01]\d)([0-3]\d)[_\-T ]?([0-2]\d)([0-5]\d)([0-5]\d)?/);
  if(m){const d=new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]);if(fechaSana(d))return isoLocal(d)}
  m=n.match(/((?:19|20)\d\d)-([01]\d)-([0-3]\d)[ _](?:at|a las)?\s?([0-2]\d)[.:h]([0-5]\d)/i);if(m){const d=new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]);if(fechaSana(d))return isoLocal(d)}
  m=n.match(/(?:IMG|VID|AUD|DOC|PTT)-((?:19|20)\d\d)([01]\d)([0-3]\d)-WA/i)||n.match(/(?:^|\D)((?:19|20)\d\d)-([01]\d)-([0-3]\d)(?:\D|$)/);
  if(m){const d=new Date(+m[1],+m[2]-1,+m[3],0,0);if(fechaSana(d))return isoLocal(d).slice(0,10)}return""}
function fechaDeBytes(b){const n=b.length;
  // EXIF (JPG, HEIC, PNG eXIf, TIFF): «AAAA:MM:DD HH:MM:SS»
  let txt="";for(let i=0;i<n;i++){const c=b[i];txt+=c>=32&&c<127?String.fromCharCode(c):" "}
  let m=txt.match(/((?:19|20)\d\d):([01]\d):([0-3]\d) ([0-2]\d):([0-5]\d):([0-5]\d)/);if(m){const d=new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]);if(fechaSana(d))return isoLocal(d)}
  // PDF: /CreationDate (D:AAAAMMDDHHmm
  m=txt.match(/\/CreationDate\s*\(D:((?:19|20)\d\d)([01]\d)([0-3]\d)([0-2]\d)?([0-5]\d)?/);if(m){const d=new Date(+m[1],+m[2]-1,+m[3],+(m[4]||0),+(m[5]||0));if(fechaSana(d))return m[4]?isoLocal(d):isoLocal(d).slice(0,10)}
  // MP4/MOV: caja mvhd (segundos desde 1904, UTC)
  const i=txt.indexOf("mvhd");if(i>=0&&i+20<n){const v=b[i+4];const dv=new DataView(b.buffer,b.byteOffset,n);let s=0;
    try{s=v===1?Number(dv.getBigUint64(i+8)):dv.getUint32(i+8)}catch(e){}if(s>2082844800){const d=new Date((s-2082844800)*1000);if(fechaSana(d))return isoLocal(d)}}
  return""}
async function fechaCaptura(f){try{const T=512*1024,sz=f.size||0;
    const cab=new Uint8Array(await f.slice(0,Math.min(sz,T)).arrayBuffer());let r=fechaDeBytes(cab);
    if(!r&&sz>T){const col=new Uint8Array(await f.slice(Math.max(T,sz-T),sz).arrayBuffer());r=fechaDeBytes(col)}
    if(r)return r;r=fechaDeNombre(f.name);if(r)return r;
    if(f.lastModified){const d=new Date(f.lastModified);if(fechaSana(d))return isoLocal(d)}}catch(e){}return""}
// ¿el nombre original es genérico (de cámara, captura, WhatsApp…)?
const NOM_GEN=/^(?:img|vid|pxl|dsc|dcim|mvimg|pano|burst|photo|foto|image|imagen|video|movie|screenshot|screen[\s_-]?recording|captura(?: de pantalla)?|whatsapp (?:image|video|audio|ptt)|telegram|scan|scanned|camscanner|documento?|file|archivo|untitled|sin t[ií]tulo|download|descarga|recording|grabaci[oó]n|voice|nota[ _]de[ _]voz|ptt|audio|aud)(?=[\s_\-.\d(]|$)|^[\d\s_\-.()]+$|^[0-9a-f-]{16,}$|^(?:img|vid|aud|doc|ptt)-\d{8}-wa\d+|^\d{4}-\d\d-\d\d[_ ]\d{4}-|^\d{4}-\d\d-\d\d_[^_]+_\d+_/i;
const esGenerico=n=>{const b=String(n||"").replace(/\.[A-Za-z0-9]{1,5}$/,"").trim();return!b||NOM_GEN.test(b)};
const sufijoAdj=t=>{let s=String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/^(salud|diario|biblioteca|captura|telegram)-?/i,"").replace(/[^A-Za-z0-9ñÑ ]+/g," ").trim().split(/\s+/).filter(Boolean).slice(0,6).join("-").slice(0,48);return s||"archivo"};
const EXT_MIME={heic:"image/heic",heif:"image/heif",jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",gif:"image/gif",pdf:"application/pdf",mp4:"video/mp4",mov:"video/quicktime",avi:"video/x-msvideo",m4a:"audio/mp4",mp3:"audio/mpeg",ogg:"audio/ogg",opus:"audio/ogg",txt:"text/plain",csv:"text/csv"};
const mimeDeNombre=n=>EXT_MIME[(String(n||"").match(/\.([A-Za-z0-9]{1,5})$/)||["",""])[1].toLowerCase()]||"";
// 2026-12-06_1815-sufijo.ext
function nombreAdj(m,a){m=m||{};const host=a.url?(a.url.match(/^https?:\/\/(?:www\.)?([^/]+)/i)||["",""])[1].split(".")[0]:"";
  const ext=a.tipo==="enlace"?"":((String(a.original||a.nombre||"").match(/\.[A-Za-z0-9]{1,5}$/)||[typeof mimeExt==="function"?mimeExt(a.mime):""])[0]||"").toLowerCase();
  a.fechaDoc=m.fecha||a.fechaDoc||"";
  if(a.tipo!=="enlace"&&a.original&&!esGenerico(a.original))return String(a.original).replace(/[\\/:*?"<>|]+/g,"-").slice(0,120);
  const t=a.tom||a.fechaDoc||m.fecha||hoyISO(),f=t.slice(0,10),hm=t.length>=16?t.slice(11,13)+t.slice(14,16):"";
  const suf=sufijoAdj(m.titulo||m.estab||m.concepto||m.desc||(a.tipoDoc&&a.tipoDoc!=="Documento"?a.tipoDoc:"")||a.original);
  return`${f}${hm?"_"+hm:""}-${suf}${a.tipo==="enlace"?"_enlace-"+(host||"web"):ext}`}
// sin nombres repetidos dentro de un mismo registro (…-2, …-3)
function unicosAdj(L){const vistos=new Map();for(const a of L||[]){if(!a||!a.nombre)continue;const k=a.nombre.toLowerCase();if(!vistos.has(k)){vistos.set(k,1);continue}
  let n=vistos.get(k)+1;const [b,e]=[a.nombre.replace(/(\.[A-Za-z0-9]{1,5})$/,""),(a.nombre.match(/\.[A-Za-z0-9]{1,5}$/)||[""])[0]];while(vistos.has(`${b}-${n}${e}`.toLowerCase()))n++;vistos.set(k,n);a.nombre=`${b}-${n}${e}`;vistos.set(a.nombre.toLowerCase(),1)}return L}

// ------------------------------------------------------------------ HEIC → JPG (solo para ver; el original no se toca)
const esHeic=a=>/^image\/hei[cf]/i.test(a&&a.mime||"")||/\.hei[cf]$/i.test(a&&(a.original||a.nombre)||"");
let HEICW=null,HEICN=0;const HEICP=new Map();
function workerHeic(){if(HEICW)return HEICW;HEICW=new Worker("vendor/heic/heic-worker.js");
  HEICW.onmessage=e=>{const p=HEICP.get(e.data.id);if(!p)return;HEICP.delete(e.data.id);e.data.error?p.no(new Error("No se pudo leer la foto HEIC: "+e.data.error)):p.ok(e.data.imageData)};
  HEICW.onerror=e=>{for(const p of HEICP.values())p.no(new Error("No se pudo cargar el lector de HEIC"));HEICP.clear();HEICW=null};return HEICW}
async function heicAJpeg(bytes,max){const buf=bytes instanceof ArrayBuffer?bytes:(bytes.buffer.byteLength===bytes.byteLength?bytes.buffer:bytes.slice().buffer);
  status("Abriendo foto HEIC…");const id="h"+(++HEICN);
  try{const img=await new Promise((ok,no)=>{HEICP.set(id,{ok,no});workerHeic().postMessage({id,buffer:buf})});
    const c=document.createElement("canvas");c.width=img.width;c.height=img.height;c.getContext("2d").putImageData(img,0,0);let cv=c;
    if(max&&Math.max(c.width,c.height)>max){const k=max/Math.max(c.width,c.height),d=document.createElement("canvas");d.width=Math.round(c.width*k);d.height=Math.round(c.height*k);d.getContext("2d").drawImage(c,0,0,d.width,d.height);cv=d}
    return await new Promise((ok,no)=>cv.toBlob(b=>b?ok(b):no(new Error("No se pudo convertir")),"image/jpeg",0.85))}finally{status("")}}

window.addEventListener("load",()=>{
  // miniaturas y visor: HEIC se muestra como JPG
  const u0=urlAdj;urlAdj=async function(a){if(!esHeic(a))return u0(a);if(MINI.has(a.sha))return MINI.get(a.sha);
    let b=null;try{b=await DB.get("heicv:"+a.sha)}catch(e){}if(!b){b=await heicAJpeg(await bytesAdj(a),2000);try{await DB.set("heicv:"+a.sha,b)}catch(e){}}
    const u=URL.createObjectURL(b);BLOBS.push(u);MINI.set(a.sha,u);return u};
  const ab0=abrirAdj;abrirAdj=async function(a){if(!esHeic(a)||a.tipo==="enlace")return ab0(a);
    try{const u=await urlAdj(a);const w=window.open(u,"_blank");if(!w&&confirm("El navegador no dejó abrir una pestaña. ¿Descargar la foto original (HEIC)?"))descargar(new Blob([await bytesAdj(a)],{type:a.mime}),a.nombre)}catch(x){alert(x.message)}};
  // leer texto (recibos) de una HEIC
  if(typeof leerTextoImagen==="function"){const o0=leerTextoImagen;leerTextoImagen=async function(blob){if(blob&&(/hei[cf]/i.test(blob.type||"")||/\.hei[cf]$/i.test(blob.name||"")))blob=await heicAJpeg(new Uint8Array(await blob.arrayBuffer()),2400);return o0(blob)}}
  // tarjeta en Ajustes › Datos
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);try{const s=$("#ajs-datos");if(s&&!$("#ajNom")){s.insertAdjacentHTML("beforeend",`<div class="card" id="ajNom"><h2>🏷️ Nombres de archivos</h2><p class="small">Los archivos nuevos se nombran con la fecha y hora en que se tomaron: <b>2026-12-06_1815-sufijo.ext</b> (si ya traían un nombre con sentido, se respeta). Las fotos HEIC se guardan originales y se ven como JPG.</p><button class="b" id="ajNomB">Renombrar los archivos antiguos</button> <span class="small muted" id="ajNomE"></span></div>`);$("#ajNomB").onclick=renombrarTodos}}catch(e){}return r}});

// ------------------------------------------------------------------ renombrar lo ya guardado (solo el nombre visible; el archivo no cambia)
function ctxNombre(x){return{fecha:x.fecha||x.inicio||x.vence||hoyISO(),titulo:x.titulo||"",estab:x.estab||x.comercio||x.nombre||"",concepto:x.concepto||"",desc:x.desc||x.t||""}}
async function renombrarTodos(){const L=[];for(const m of S.mov||[])L.push(m);for(const k of ["venc","diario","salud","biblio"])for(const x of S[k]||[])L.push(x);for(const Lx of LISTAS_EXTRA)for(const x of S[Lx.k]||[])L.push(x);
  const items=[...new Set(L)].filter(x=>(x.adjuntos||[]).some(a=>a.tipo!=="enlace"));if(!items.length)return aviso("No hay archivos para renombrar");
  if(!confirm(`Se renombrarán los archivos de ${items.length} registros con la fecha y hora de captura (cuando se pueda leer). Solo cambia el nombre que ves y con el que se descarga. ¿Seguir?`))return;
  let n=0,c=0;const ah=new Date().toISOString(),E=$("#ajNomE");
  for(const x of items){c++;if(E)E.textContent=`${c}/${items.length}…`;let cambio=false;
    for(const a of x.adjuntos){if(a.tipo==="enlace")continue;
      if(!a.tom){let t=fechaDeNombre(a.original);if(!t){try{const raw=await DB.get("adj:"+a.sha);if(raw){const b=await descifrarAdj(raw,a.sha);t=fechaDeBytes(b.subarray(0,512*1024))||(b.length>512*1024?fechaDeBytes(b.subarray(b.length-512*1024)):"")}}catch(e){}}if(t&&t.length>=16)a.tom=t}
      if(!a.mime||a.mime==="application/octet-stream"){const mm=mimeDeNombre(a.original);if(mm)a.mime=mm}
      const nn=nombreAdj(ctxNombre(x),a);if(nn!==a.nombre){a.nombre=nn;cambio=true}}
    const antes=x.adjuntos.map(a=>a.nombre).join("|");unicosAdj(x.adjuntos);if(cambio||antes!==x.adjuntos.map(a=>a.nombre).join("|")){x.editado=ah;n++}}
  if(E)E.textContent="";if(n)changed();aviso(`🏷️ ${n} registro${n===1?"":"s"} con archivos renombrados`)}
// al guardar en el editor, los nombres usan el título y fecha finales
function adjFinales(){const c=typeof ADJCTX==="function"?ADJCTX():{};for(const a of ADJ||[])if(a.tipo!=="enlace"&&a.nombre&&(esGenerico(a.original)||!a.original))a.nombre=nombreAdj(c,a);unicosAdj(ADJ);return(ADJ||[]).slice()}
