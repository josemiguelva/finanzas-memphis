// =====================================================================================================
// Memphis · ⚡ NOTA RÁPIDA — abre al instante, sin contraseña ni internet, y no pierde nada:
// · Cada tecla se guarda (borrador) en la base del teléfono; al cerrar o cambiar de app también.
// · «Guardar» escribe la nota como registro propio y solo dice ✅ cuando el teléfono confirmó la escritura.
// · Todo va cifrado con la llave pública que Memphis dejó en este teléfono: solo Memphis (con tu contraseña) lo abre.
// · Memphis recoge las notas al abrirse y solo las borra de aquí cuando ya quedaron guardadas en tus datos.
// =====================================================================================================
"use strict";
const $=s=>document.querySelector(s);
const enc=new TextEncoder();
const b64=u=>{let s="";for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const NR={db:null,dest:"bandeja",id:null,t:null,pub:null,kid:""};
function abrirDB(){return new Promise((ok,ko)=>{const r=indexedDB.open("memphisNotas",1);r.onupgradeneeded=()=>r.result.createObjectStore("pend",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
function tx(modo,fn){return new Promise((ok,ko)=>{const t=NR.db.transaction("pend",modo),st=t.objectStore("pend");let res;const q=fn(st);if(q)q.onsuccess=()=>res=q.result;t.oncomplete=()=>ok(res);t.onerror=t.onabort=()=>ko(t.error||new Error("No se pudo guardar"))})}
async function llavePublica(){try{const j=localStorage.getItem("memphisNotaPub");if(!j)return null;const o=JSON.parse(j);NR.kid=o.kid;return await crypto.subtle.importKey("jwk",o.jwk,{name:"RSA-OAEP",hash:"SHA-256"},false,["encrypt"])}catch(e){return null}}
// Cifrado híbrido: AES-GCM para el texto, la llave AES envuelta con RSA-OAEP (pública de Memphis)
async function cifrar(obj){const datos=enc.encode(JSON.stringify(obj));if(!NR.pub)return{plano:obj};
  const k=await crypto.subtle.generateKey({name:"AES-GCM",length:256},true,["encrypt"]),iv=crypto.getRandomValues(new Uint8Array(12));
  const ct=new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv},k,datos)),raw=new Uint8Array(await crypto.subtle.exportKey("raw",k));
  const wk=new Uint8Array(await crypto.subtle.encrypt({name:"RSA-OAEP"},NR.pub,raw));return{kid:NR.kid,wk:b64(wk),iv:b64(iv),ct:b64(ct)}}
function est(t,cl){const e=$("#est");e.textContent=t;e.className=cl||""}
async function guardarBorrador(){const texto=$("#t").value;if(!texto.trim()){if(NR.id){const id=NR.id;await tx("readwrite",st=>st.delete(id))}return}
  if(!NR.id)NR.id="n"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const rec={id:NR.id,estado:"borrador",t:NR.t||(NR.t=Date.now()),act:Date.now(),...(await cifrar({texto,dest:NR.dest,t:NR.t}))};
  await tx("readwrite",st=>st.put(rec));est("✓ Borrador guardado en este teléfono")}
let tmr=null;const programar=()=>{clearTimeout(tmr);tmr=setTimeout(()=>guardarBorrador().catch(e=>est("⚠️ "+e.message,"warn")),350)};
async function guardar(){const texto=$("#t").value.trim();if(!texto){$("#t").focus();return}clearTimeout(tmr);
  if(!NR.id)NR.id="n"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
  const rec={id:NR.id,estado:"lista",t:NR.t||Date.now(),act:Date.now(),...(await cifrar({texto,dest:NR.dest,t:NR.t||Date.now()}))};
  try{await tx("readwrite",st=>st.put(rec));const back=await tx("readonly",st=>st.get(rec.id));if(!back||back.estado!=="lista")throw new Error("La verificación falló");
    est("✅ Guardada en este teléfono. Pasa a Memphis la próxima vez que la abras.","ok");$("#t").value="";NR.id=null;NR.t=null;contar()}
  catch(e){est("⚠️ No se pudo guardar: "+e.message+". Tu texto sigue aquí; vuelve a intentar.","warn")}}
async function contar(){try{const L=await tx("readonly",st=>st.getAll());const n=(L||[]).filter(x=>x.estado==="lista").length;$("#pend").textContent=n?`📦 ${n} nota${n>1?"s":""} esperando a Memphis${navigator.onLine?"":" · sin internet (no importa)"}`:""}catch(e){}}
window.addEventListener("load",async()=>{
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
  try{NR.db=await abrirDB()}catch(e){est("⚠️ Este navegador no deja guardar datos (¿modo incógnito?). Copia tu texto antes de salir.","warn");return}
  NR.pub=await llavePublica();if(!NR.pub)est("Abre Memphis una vez en este teléfono para que tus notas queden cifradas. Igual se guardan.","warn");
  // recuperar un borrador que quedó a medias (el texto cifrado no se puede leer aquí: se recupera en Memphis)
  try{const L=await tx("readonly",st=>st.getAll());const b=(L||[]).filter(x=>x.estado==="borrador"&&x.plano).sort((a,c)=>c.act-a.act)[0];if(b){NR.id=b.id;NR.t=b.t;$("#t").value=b.plano.texto||"";NR.dest=b.plano.dest||"bandeja"}
    const nb=(L||[]).filter(x=>x.estado==="borrador"&&!x.plano).length;if(nb)est(`📝 Tienes ${nb} borrador${nb>1?"es":""} guardado${nb>1?"s":""}: aparecerá${nb>1?"n":""} en Memphis, en 📥 Bandeja.`)}catch(e){}
  document.querySelectorAll("#dest button").forEach(b=>{b.classList.toggle("on",b.dataset.d===NR.dest);b.onclick=()=>{NR.dest=b.dataset.d;document.querySelectorAll("#dest button").forEach(x=>x.classList.toggle("on",x===b));programar();$("#t").focus()}});
  $("#t").addEventListener("input",programar);$("#g").onclick=guardar;
  $("#nueva").onclick=async()=>{if($("#t").value.trim())await guardar();$("#t").value="";NR.id=null;NR.t=null;$("#t").focus()};
  $("#t").addEventListener("keydown",ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key==="Enter"){ev.preventDefault();guardar()}});
  const ya=()=>{clearTimeout(tmr);guardarBorrador().catch(()=>{})};document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")ya()});addEventListener("pagehide",ya);
  try{const bc=new BroadcastChannel("memphisNota");bc.onmessage=ev=>{const d=ev.data||{};if(d.pregunta&&document.visibilityState==="visible")bc.postMessage({abierta:1});
    if(Array.isArray(d.recibidas)){if(NR.id&&d.recibidas.includes(NR.id)){NR.id=null;NR.t=null}contar()}}}catch(e){}
  // 🎙 audio y 📷 foto rápidos (captura-rapida.js); ?audio=1 o ?foto=1 desde el atajo del ícono empiezan solos
  const capOk=()=>{contar();est("✅ Guardado en este teléfono. Pasa a Memphis la próxima vez que la abras.","ok")};
  if(typeof capAudio==="function"){$("#capA").onclick=()=>capAudio({alTerminar:capOk});$("#capF").onclick=()=>{const tx=$("#t").value.trim();capFoto({texto:tx,alTerminar:()=>{if(tx){$("#t").value="";if(NR.id){const id=NR.id;NR.id=null;NR.t=null;tx2(id)}}capOk()}})}}
  function tx2(id){tx("readwrite",st=>st.delete(id)).catch(()=>{})}
  const qp=new URLSearchParams(location.search);if(qp.get("audio")&&typeof capAudio==="function")capAudio({alTerminar:capOk});else if(qp.get("foto")&&typeof capFoto==="function")capFoto({alTerminar:capOk});
  addEventListener("online",contar);addEventListener("offline",contar);contar();if(!/[?&](audio|foto)=/.test(location.search))$("#t").focus();
  if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{})});
