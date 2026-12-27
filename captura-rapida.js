"use strict";
// =====================================================================================================
// Memphis · 🎙 CAPTURA RÁPIDA de audio y foto. La usan la ⚡ Nota rápida (nota.html, sin contraseña ni internet) y Memphis
// (botón ＋, micrófono del Inicio). Graba al instante; lo grabado se guarda cada pocos segundos en este teléfono, cifrado con
// la llave pública de Memphis (igual que la nota rápida). Memphis lo recoge como nota de la Agenda con fecha, hora y lugar,
// y la transcribe cuando hay internet.
// =====================================================================================================
const CAPR={rec:null,partes:[],t0:0,id:"",geo:null,int:null,guardando:false,mime:"",fin:null,pub:null,kid:""};
const capU8b64=u=>{let s="";for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
function capDB(){return new Promise((ok,ko)=>{const r=indexedDB.open("memphisNotas",1);r.onupgradeneeded=()=>r.result.createObjectStore("pend",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
function capPut(rec){return capDB().then(db=>new Promise((ok,ko)=>{const t=db.transaction("pend","readwrite");t.objectStore("pend").put(rec);t.oncomplete=()=>ok();t.onerror=t.onabort=()=>ko(t.error||new Error("No se pudo guardar"))}))}
function capGet(id){return capDB().then(db=>new Promise((ok,ko)=>{const t=db.transaction("pend","readonly"),q=t.objectStore("pend").get(id);q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)}))}
function capDel(id){return capDB().then(db=>new Promise(ok=>{const t=db.transaction("pend","readwrite");t.objectStore("pend").delete(id);t.oncomplete=()=>ok();t.onerror=()=>ok()}))}
async function capLlave(){if(CAPR.pub)return CAPR.pub;try{const j=localStorage.getItem("memphisNotaPub");if(!j)return null;const o=JSON.parse(j);CAPR.kid=o.kid;CAPR.pub=await crypto.subtle.importKey("jwk",o.jwk,{name:"RSA-OAEP",hash:"SHA-256"},false,["encrypt"]);return CAPR.pub}catch(e){return null}}
// cifrado híbrido: una llave AES por registro (envuelta con la pública de Memphis) para los datos y para el archivo
async function capCifrar(obj,bytes){const pub=await capLlave();if(!pub)return{plano:obj,media:bytes?bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength):null};
  const k=await crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt"]),iv=crypto.getRandomValues(new Uint8Array(12)),miv=crypto.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,new TextEncoder().encode(JSON.stringify(obj))));
  const mct=bytes?await crypto.subtle.encrypt({name:"AES-GCM",iv:miv},k,bytes):null;const raw=new Uint8Array(await crypto.subtle.exportKey("raw",k));
  const wk=new Uint8Array(await crypto.subtle.encrypt({name:"RSA-OAEP"},pub,raw));return{kid:CAPR.kid,wk:capU8b64(wk),iv:capU8b64(iv),ct:capU8b64(ct),...(mct?{miv:capU8b64(miv),mct}:{})}}
function capNuevoId(){return"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
// ubicación (sin internet usa el GPS); solo si la persona lo permite
function capGeo(){if(!navigator.geolocation)return;try{navigator.geolocation.getCurrentPosition(p=>{CAPR.geo={lat:Math.round(p.coords.latitude*1e6)/1e6,lon:Math.round(p.coords.longitude*1e6)/1e6,acc:Math.round(p.coords.accuracy||0)};const g=document.getElementById("capGeo");if(g)g.textContent="📍 Ubicación tomada"},
  ()=>{const g=document.getElementById("capGeo");if(g)g.textContent="📍 Sin ubicación"},{enableHighAccuracy:true,timeout:20000,maximumAge:300000})}catch(e){}}
function capDur(s){s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0")}
function capHoraTxt(t){const d=new Date(t),D=["dom","lun","mar","mié","jue","vie","sáb"],M=["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];return`${D[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`}
function capPanel(html){let p=document.getElementById("capPanel");if(!p){p=document.createElement("div");p.id="capPanel";p.setAttribute("role","dialog");p.setAttribute("aria-label","Captura rápida");document.body.appendChild(p)}
  p.style.cssText="position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:var(--card,#fff);color:var(--ink,var(--tx,#1d2330));border-top:1px solid var(--line,#e3e6ec);border-radius:16px 16px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -6px 24px rgba(0,0,0,.18);text-align:center;font:16px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
  p.innerHTML=html;return p}
function capCerrarPanel(){const p=document.getElementById("capPanel");if(p)p.remove()}
const capBtn="border:1px solid var(--line,#e3e6ec);background:var(--card,#fff);color:inherit;border-radius:12px;padding:12px 18px;font:inherit;font-weight:600;min-width:120px";
const capBtnP="border:0;background:var(--pri,var(--mod,#1f4e78));color:#fff;border-radius:12px;padding:12px 18px;font:inherit;font-weight:600;min-width:120px";
async function capGuardarParcial(estado){if(!CAPR.id||!CAPR.partes.length)return;const tipo=(CAPR.mime||"audio/webm").split(";")[0];const bytes=new Uint8Array(await new Blob(CAPR.partes,{type:tipo}).arrayBuffer());
  const obj={tipo:"audio",dest:"diario",t:CAPR.t0,dur:Math.round((Date.now()-CAPR.t0)/1000),mime:tipo,texto:"",...(CAPR.geo?{geo:CAPR.geo}:{})};
  await capPut({id:CAPR.id,estado,t:CAPR.t0,act:Date.now(),...(await capCifrar(obj,bytes))})}
// 🎙 grabar: empieza solo; «Guardar» la deja lista; si se cierra la app, lo grabado queda como borrador y Memphis lo recupera
async function capAudio(opts){opts=opts||{};if(CAPR.rec)return;
  if(!navigator.mediaDevices||typeof MediaRecorder==="undefined"){alert("Este navegador no permite grabar audio.");return}
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){alert("No hay permiso para usar el micrófono.");return}
  const tipos=["audio/webm;codecs=opus","audio/mp4","audio/ogg;codecs=opus","audio/webm"];const mime=tipos.find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||"";
  const rec=new MediaRecorder(st,mime?{mimeType:mime,audioBitsPerSecond:32000}:{audioBitsPerSecond:32000});
  Object.assign(CAPR,{rec,partes:[],t0:Date.now(),id:capNuevoId(),geo:null,mime:rec.mimeType||mime,fin:opts.alTerminar||null});capGeo();
  rec.ondataavailable=e=>{if(e.data&&e.data.size)CAPR.partes.push(e.data)};
  capPanel(`<div style="font-size:.9rem;opacity:.75">🎙 Grabando · ${capHoraTxt(CAPR.t0)}</div><div id="capT" style="font-size:2.4rem;font-weight:600;color:#d92d20;margin:6px 0" aria-live="off">00:00</div>
   <div id="capGeo" style="font-size:.85rem;opacity:.75;margin-bottom:12px">📍 Buscando ubicación…</div>
   <div style="display:flex;gap:10px;justify-content:center"><button type="button" id="capX" style="${capBtn}">✕ Descartar</button><button type="button" id="capOk" style="${capBtnP}">✓ Guardar</button></div>
   <div id="capE" style="font-size:.85rem;opacity:.75;margin-top:10px">Se guarda como nota con fecha, hora y lugar. La transcripción llega sola.</div>`);
  document.getElementById("capX").onclick=()=>capParar(true);document.getElementById("capOk").onclick=()=>capParar(false);
  rec.onstop=async()=>{st.getTracks().forEach(t=>t.stop());clearInterval(CAPR.int);const cancel=CAPR.cancelar;CAPR.rec=null;
    try{if(cancel){await capDel(CAPR.id);capCerrarPanel();return}
      const e=document.getElementById("capE");if(e)e.textContent="Guardando…";if(!CAPR.geo)await new Promise(r=>setTimeout(r,1500));
      await capGuardarParcial("lista");const back=await capGet(CAPR.id);if(!back||back.estado!=="lista")throw new Error("La verificación falló");
      capPanel(`<div style="font-size:1.05rem;font-weight:600">✅ Audio guardado (${capDur((Date.now()-CAPR.t0)/1000)})</div><div style="font-size:.88rem;opacity:.75;margin-top:4px">Queda como nota en la Agenda; la transcripción se hace sola con internet.</div>`);
      setTimeout(capCerrarPanel,2200);if(typeof CAPR.fin==="function")try{CAPR.fin()}catch(x){}}
    catch(x){capPanel(`<div style="color:#b45309">⚠️ No se pudo guardar: ${String(x.message||x).replace(/[<>&]/g,"")}</div><button type="button" style="${capBtn};margin-top:10px" onclick="document.getElementById('capPanel').remove()">Cerrar</button>`)}};
  rec.start(1000);let n=0;
  CAPR.int=setInterval(()=>{const s=(Date.now()-CAPR.t0)/1000,t=document.getElementById("capT");if(t)t.textContent=capDur(s);if(++n%10===0)capGuardarParcial("borrador").catch(()=>{});if(s>=60*60)capParar(false)},500)}
function capParar(cancelar){if(!CAPR.rec)return;CAPR.cancelar=!!cancelar;try{CAPR.rec.stop()}catch(e){}}
// 📷 foto: cámara del teléfono (o galería); queda como nota con la foto
function capFoto(opts){opts=opts||{};const i=document.createElement("input");i.type="file";i.accept="image/*";i.setAttribute("capture","environment");i.style.display="none";document.body.appendChild(i);CAPR.geo=null;capGeo();
  i.onchange=async()=>{const f=i.files&&i.files[0];i.remove();if(!f)return;const t=Date.now();
    try{capPanel(`<div>Guardando la foto…</div>`);if(!CAPR.geo)await new Promise(r=>setTimeout(r,1500));const bytes=new Uint8Array(await f.arrayBuffer());
      const obj={tipo:"foto",dest:"diario",t,mime:/^image\//.test(f.type)?f.type:"image/jpeg",nombre:String(f.name||"foto.jpg").slice(0,120),texto:String(opts.texto||"").slice(0,20000),...(CAPR.geo?{geo:CAPR.geo}:{})};
      const id=capNuevoId();await capPut({id,estado:"lista",t,act:Date.now(),...(await capCifrar(obj,bytes))});const back=await capGet(id);if(!back)throw new Error("La verificación falló");
      capPanel(`<div style="font-size:1.05rem;font-weight:600">✅ Foto guardada</div><div style="font-size:.88rem;opacity:.75;margin-top:4px">Queda como nota en la Agenda.</div>`);setTimeout(capCerrarPanel,1800);if(typeof opts.alTerminar==="function")try{opts.alTerminar()}catch(x){}}
    catch(x){capPanel(`<div style="color:#b45309">⚠️ No se pudo guardar la foto: ${String(x.message||x).replace(/[<>&]/g,"")}</div><button type="button" style="${capBtn};margin-top:10px" onclick="document.getElementById('capPanel').remove()">Cerrar</button>`)}};
  i.click()}
// mientras se graba, Memphis no se lleva el borrador a medias
try{const bc=new BroadcastChannel("memphisNota");bc.addEventListener("message",ev=>{if(ev.data&&ev.data.pregunta&&CAPR.rec)bc.postMessage({abierta:1})})}catch(e){}
window.capAudio=capAudio;window.capFoto=capFoto;
