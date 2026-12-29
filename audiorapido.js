"use strict";
// =====================================================================================================
// Memphis · 🎙 AUDIO y 📷 FOTO RÁPIDOS dentro de Memphis (la captura vive en captura-rapida.js, compartida con la ⚡ Nota rápida).
//  · Entradas: atajo «Audio rápido» del ícono (nota.html?audio=1), botón ＋ (Audio rápido / Foto rápida; mantener presionado
//    el ＋ graba de una), y mantener presionado el micrófono de la nota rápida del Inicio (tocarlo sigue siendo dictar).
//  · Cada captura queda como NOTA de la Agenda con fecha, hora, lugar (si el teléfono lo da) y el audio o la foto adjuntos.
//  · Los audios rápidos se transcriben SOLOS cuando hay internet (excepción aprobada por el dueño a la regla «IA a pedido»;
//    se apaga en Ajustes › Conexiones › ⚡ Nota rápida). Al transcribir, la IA pone un título y, si es largo, un resumen.
//    La cola de pendientes vive en este dispositivo (localStorage) y se reintenta al volver internet o al abrir Memphis.
// =====================================================================================================
const TRP_LS="memphisTrPend",TR_PEND="> 🎙️ _Transcripción pendiente_",TRP={on:false,aviso:0,lp:null,lpHecho:false};
function trRapidaOn(){try{return localStorage.getItem("memphisTrRapida")!=="0"}catch(e){return true}}
function trpLeer(){try{const L=JSON.parse(localStorage.getItem(TRP_LS)||"[]");return Array.isArray(L)?L.filter(x=>x&&typeof x.d==="string"&&typeof x.sha==="string"):[]}catch(e){return[]}}
function trpGuardar(L){try{localStorage.setItem(TRP_LS,JSON.stringify(L.slice(-200)))}catch(e){}}
function distM(a,b){const R=6371000,r=x=>x*Math.PI/180,dl=r(b.lat-a.lat),dn=r(b.lon-a.lon),h=Math.sin(dl/2)**2+Math.cos(r(a.lat))*Math.cos(r(b.lat))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))}
function lugarCercano(g){if(!g||!isFinite(g.lat)||!isFinite(g.lon))return null;let best=null,bd=1e12;
  for(const f of S.fichas||[]){const p=f.tipo==="lugar"&&f.datos&&f.datos.geo;if(!p||!isFinite(p.lat)||!isFinite(p.lon))continue;const d=distM(g,p);if(d<bd){bd=d;best=f}}
  return bd<=Math.max(150,Math.min(400,g.acc||0))?best:null}
const hm2=d=>String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
// la llama notarapida.js al recoger una captura de audio o foto: crea la nota de la Agenda
async function notaDeCaptura(o,id,borrador){if(!S||!(o.__media instanceof Uint8Array)||!o.__media.length)return false;if((S.diario||[]).some(x=>x.id===id))return true;
  const t=+o.t||Date.now(),d=new Date(t),fecha=d.toISOString(),dia=diaLocal(fecha),hora=hm2(d),esA=o.tipo==="audio";
  const mime=/^(audio|image)\/[\w.+-]+$/.test(o.mime||"")?o.mime:(esA?"audio/webm":"image/jpeg"),ext=esA?(mime.includes("mp4")?"m4a":mime.includes("ogg")?"ogg":"webm"):(mime.includes("png")?"png":"jpg");
  const nombre=esA?`audio_${dia}_${hora.replace(":","")}.${ext}`:String(o.nombre||`foto_${dia}_${hora.replace(":","")}.${ext}`).slice(0,120);
  const a=await adjDeArchivo(new File([o.__media],nombre,{type:mime}),dia,esA?"Audio rápido":"Foto rápida");if(esA&&+o.dur>0)a.dur=Math.round(+o.dur);
  const g=o.geo&&isFinite(o.geo.lat)&&isFinite(o.geo.lon)?{lat:+o.geo.lat,lon:+o.geo.lon,acc:+o.geo.acc||0}:null,lug=lugarCercano(g);if(g)a.geo={lat:+g.lat.toFixed(6),lon:+g.lon.toFixed(6)};
  const L=[];if(String(o.texto||"").trim())L.push(String(o.texto).trim());if(borrador)L.push("📝 _Grabación recuperada: la app se cerró antes de guardar._");
  if(esA)L.push(trRapidaOn()?TR_PEND:"> 🎙️ _Sin transcribir (toca «📝 Transcribir» en el audio)_");
  if(g&&!lug)L.push(`📍 [Ubicación](https://www.openstreetmap.org/?mlat=${g.lat}&mlon=${g.lon}#map=18/${g.lat}/${g.lon})`);
  (S.diario=S.diario||[]).push({id,tipo:"nota",titulo:"",texto:L.join("\n\n"),fecha:dia,hora,horaFin:"",fechaFin:"",todoDia:false,lugar:lug?lug.nombre:"",alertas:[],adjuntos:[a],enlaces:[],creado:fecha,editado:"",fijado:false,versiones:[]});
  if(esA&&trRapidaOn()){const Q=trpLeer();if(!Q.some(x=>x.d===id))Q.push({d:id,sha:a.sha,n:0});trpGuardar(Q)}return true}
// título corto: lo propone la IA (intermediario versión 13); si no está, las primeras palabras de lo dicho
async function tituloAudio(txt){try{const r=await iaPedir("titulo",txt);const t=String(r.texto||"").split("\n")[0].replace(/^[\s"«“'*#-]+|[\s"»”'*.]+$/g,"").trim();if(t&&t.length<=90)return t}catch(e){}
  const P=txt.replace(/^[\s,.;:¡!¿?]+/,"").split(/\s+/),w=P.slice(0,8).join(" ").replace(/[,.;:]+$/,"");return w?(w.charAt(0).toUpperCase()+w.slice(1)+(P.length>8?"…":"")).slice(0,90):"Audio"}
async function procesarTrPend(){if(TRP.on||!S||!navigator.onLine||!trRapidaOn())return 0;if(typeof trListo!=="function"||!trListo()||(typeof iaOn==="function"&&!iaOn()))return 0;
  let Q=trpLeer();if(!Q.length)return 0;TRP.on=true;let hechos=0;
  try{for(const p of Q.slice()){const e=(S.diario||[]).find(x=>x.id===p.d),a=e&&(e.adjuntos||[]).find(y=>y.sha===p.sha);
      if(!e||!a||a.trans||e.priv){Q=Q.filter(x=>x!==p);continue}
      let txt="";try{txt=await transcribirBytes(await bytesAdj(a,{silencio:true}),a.mime)}
      catch(err){p.n=(p.n||0)+1;if(p.n>=20)Q=Q.filter(x=>x!==p);if(Date.now()-TRP.aviso>600000){TRP.aviso=Date.now();aviso("🎙️ La transcripción quedó para después: "+String(err&&err.message||err).slice(0,90))}continue}
      const bloque=txt?"> 🎙️ "+txt.replace(/\s*\n+\s*/g," "):"> 🎙️ _No se entendió nada en el audio._",t0=String(e.texto||"");
      e.texto=t0.includes(TR_PEND)?t0.replace(TR_PEND,bloque):(t0.replace(/\s*$/,"")+(t0.trim()?"\n\n":"")+bloque);a.trans=1;
      if(txt){if(!e.titulo)e.titulo=await tituloAudio(txt);
        // «recuérdame…/avísame en…» dicho en el audio: ⏰ recordatorio en la nota
        try{const rq=typeof sacarRecordatorio==="function"?sacarRecordatorio(txt):null;if(rq&&(rq.fecha>hoyISO()||rq.fecha===hoyISO()&&(!rq.hora||rq.hora>ahoraHM())))e.recs=[...(e.recs||[]),{id:"r"+Date.now().toString(36),fecha:rq.fecha,hora:rq.hora||"",txt:rq.txt,hecho:false}]}catch(x){}
        if(txt.length>600)try{const r=String((await iaPedir("resumir",txt)).texto||"").trim();if(r)e.texto="> ✨ **Resumen**\n"+r.split("\n").filter(l=>l.trim()).map(l=>"> "+l.trim()).join("\n")+"\n\n"+e.texto}catch(x){}}
      e.editado=new Date().toISOString();Q=Q.filter(x=>x!==p);hechos++}}
  finally{trpGuardar(Q);TRP.on=false;if(hechos){changed();if(typeof render==="function")render();aviso(`📝 ${hechos} audio${hechos>1?"s":""} transcrito${hechos>1?"s":""}`)}}return hechos}
const capListo=()=>{if(typeof recogerNotas==="function")recogerNotas()};
window.audioRapido=()=>capAudio({alTerminar:capListo});window.fotoRapida=()=>capFoto({alTerminar:capListo});
window.addEventListener("load",()=>{
  // después de recoger las notas rápidas, transcribir lo pendiente
  const rn=window.recogerNotas;if(typeof rn==="function")window.recogerNotas=async function(){const n=await rn.apply(this,arguments);setTimeout(()=>procesarTrPend().catch(()=>{}),600);return n};
  addEventListener("online",()=>setTimeout(()=>procesarTrPend().catch(()=>{}),2000));setInterval(()=>{if(S&&document.visibilityState==="visible")procesarTrPend().catch(()=>{})},5*60000);
  // botón ＋: Audio rápido y Foto rápida primero
  const af=window.accionesFab;if(typeof af==="function")window.accionesFab=function(){const A=af.apply(this,arguments);if(typeof capAudio==="function")A.unshift(["🎙","Audio rápido",()=>audioRapido()],["📷","Foto rápida",()=>fotoRapida()]);return A};
});
// mantener presionado el ＋ (graba) o el micrófono de la nota rápida del Inicio (tocar sigue siendo dictar)
function lpBlanco(t){const b=t&&t.closest&&t.closest("#fabMas,.btnDictar");if(!b)return null;if(b.id==="fabMas")return b;const q=document.getElementById("iq");return q&&b.parentElement&&b.parentElement.contains(q)?b:null}
document.addEventListener("pointerdown",ev=>{const b=lpBlanco(ev.target);if(!b||typeof capAudio!=="function")return;clearTimeout(TRP.lp);TRP.lpHecho=false;
  TRP.lp=setTimeout(()=>{TRP.lpHecho=true;if(navigator.vibrate)try{navigator.vibrate(30)}catch(e){}audioRapido()},550)},true);
for(const t of ["pointerup","pointercancel","pointerleave"])document.addEventListener(t,()=>clearTimeout(TRP.lp),true);
document.addEventListener("click",ev=>{if(TRP.lpHecho&&lpBlanco(ev.target)){TRP.lpHecho=false;ev.preventDefault();ev.stopImmediatePropagation()}},true);
document.addEventListener("contextmenu",ev=>{if(lpBlanco(ev.target))ev.preventDefault()},true);
// ⚙️ en la tarjeta de la Nota rápida (Ajustes › Conexiones): transcripción automática y modelo de voz
window.addEventListener("load",()=>{const ra=window.reorganizarAjustes;if(typeof ra!=="function")return;window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);try{const c=$("#ajNota");if(!c||$("#ajTrR"))return r;
  const mod=(()=>{try{return localStorage.getItem("memphisTrModelo")||"nova3"}catch(e){return"nova3"}})(),n=trpLeer().length;
  c.insertAdjacentHTML("beforeend",`<div id="ajTrR" style="margin-top:8px"><b>🎙 Audio y 📷 foto rápidos</b><p class="small muted" style="margin:2px 0 6px">Quedan como notas de la Agenda con fecha, hora y lugar. Para grabar: mantén presionado el ícono de Memphis y elige «Audio rápido», el botón ＋ (o mantenlo presionado), o mantén presionado el micrófono de la nota rápida del Inicio.</p>
   <label class="small"><input type="checkbox" id="ajTrRon" ${trRapidaOn()?"checked":""}> Transcribir solos los audios rápidos cuando haya internet (con título y, si es largo, resumen). Usa tu intermediario de Cloudflare.</label>
   <label class="small" style="display:block;margin-top:6px">Modelo de voz <select id="ajTrMod"><option value="nova3" ${mod==="nova3"?"selected":""}>Deepgram Nova-3 (más preciso; si falla, Whisper)</option><option value="whisper" ${mod==="whisper"?"selected":""}>Whisper large v3 turbo (más barato)</option></select></label>
   ${n?`<p class="small muted" style="margin:6px 0 0">${n} audio${n>1?"s":""} esperando transcripción en este equipo. <a href="#" id="ajTrYa">Transcribir ahora</a></p>`:""}</div>`);
  $("#ajTrRon").onchange=e=>{try{localStorage.setItem("memphisTrRapida",e.target.checked?"1":"0")}catch(x){}aviso(e.target.checked?"🎙 Los audios rápidos se transcribirán solos":"🎙 Los audios rápidos quedan sin transcribir hasta que lo pidas")};
  $("#ajTrMod").onchange=e=>{try{localStorage.setItem("memphisTrModelo",e.target.value)}catch(x){}aviso("Modelo de voz guardado en este equipo")};
  const y=$("#ajTrYa");if(y)y.onclick=async ev=>{ev.preventDefault();const k=await procesarTrPend();if(!k)aviso("No se pudo transcribir ahora (¿internet o intermediario?)")}}catch(e){console.warn(e)}return r}});
