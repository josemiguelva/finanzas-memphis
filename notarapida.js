"use strict";
// =====================================================================================================
// Memphis · recoge las ⚡ notas rápidas (nota.html) y atiende los accesos directos del ícono (?ir=…).
if(/[?&]ir=/.test(location.search))window.IR_INICIAL=location.search;
// La llave privada vive dentro de tus datos cifrados; la pública queda en el teléfono para que nota.html cifre.
// Una nota solo se borra del teléfono cuando ya quedó guardada (persist) en tus datos.
// =====================================================================================================
const NRM={ocupado:false};
CONFIG_EXTRA.push("notaLlave");
MIGRAR_EXTRA.push(st=>{const k=st.notaLlave;st.notaLlave=k&&typeof k==="object"&&typeof k.kid==="string"&&k.priv&&k.pub?{kid:k.kid.slice(0,40),priv:k.priv,pub:k.pub}:null;
  st.notasRecibidas=Array.isArray(st.notasRecibidas)?st.notasRecibidas.filter(x=>typeof x==="string").slice(-800):[]});
const b64aU8=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function asegurarLlaveNota(){if(typeof SUF_P!=="undefined"&&SUF_P)return null;
  if(!S.notaLlave){const kp=await crypto.subtle.generateKey({name:"RSA-OAEP",modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:"SHA-256"},true,["encrypt","decrypt"]);
    S.notaLlave={kid:uid(),priv:await crypto.subtle.exportKey("jwk",kp.privateKey),pub:await crypto.subtle.exportKey("jwk",kp.publicKey)};changed()}
  try{const o=JSON.stringify({kid:S.notaLlave.kid,jwk:S.notaLlave.pub});if(localStorage.getItem("memphisNotaPub")!==o)localStorage.setItem("memphisNotaPub",o)}catch(e){}return S.notaLlave}
function dbNotas(){return new Promise((ok,ko)=>{const r=indexedDB.open("memphisNotas",1);r.onupgradeneeded=()=>r.result.createObjectStore("pend",{keyPath:"id"});r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)})}
const txN=(db,modo,fn)=>new Promise((ok,ko)=>{const t=db.transaction("pend",modo),st=t.objectStore("pend");let res;const q=fn(st);if(q)q.onsuccess=()=>res=q.result;t.oncomplete=()=>ok(res);t.onerror=t.onabort=()=>ko(t.error)});
async function abrirNota(rec,priv){if(rec.plano){const o={...rec.plano};if(rec.media)o.__media=new Uint8Array(rec.media);return o}if(!priv||rec.kid!==S.notaLlave.kid)return null;
  const raw=await crypto.subtle.decrypt({name:"RSA-OAEP"},priv,b64aU8(rec.wk)),k=await crypto.subtle.importKey("raw",raw,{name:"AES-GCM"},false,["decrypt"]);
  const o=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b64aU8(rec.iv)},k,b64aU8(rec.ct))));
  if(rec.mct&&rec.miv)o.__media=new Uint8Array(await crypto.subtle.decrypt({name:"AES-GCM",iv:b64aU8(rec.miv)},k,rec.mct)); // 🎙/📷 de la captura rápida
  return o}
// ¿Hay una nota rápida abierta y visible en este momento? (para no llevarse un borrador a medio escribir)
function notaAbierta(){return new Promise(ok=>{let bc;try{bc=new BroadcastChannel("memphisNota")}catch(e){ok(false);return}const t=setTimeout(()=>{bc.close();ok(false)},350);
  bc.onmessage=ev=>{if(ev.data&&ev.data.abierta){clearTimeout(t);bc.close();ok(true)}};bc.postMessage({pregunta:1})})}
async function recogerNotas(){if(!S||NRM.ocupado||(typeof SUF_P!=="undefined"&&SUF_P))return 0;NRM.ocupado=true;let n=0;
  try{const L=await asegurarLlaveNota();const db=await dbNotas(),R=(await txN(db,"readonly",st=>st.getAll()))||[];if(!R.length)return 0;
    const priv=L?await crypto.subtle.importKey("jwk",L.priv,{name:"RSA-OAEP",hash:"SHA-256"},false,["decrypt"]):null,hechas=[],rec=new Map((S.notasRecibidas||[]).map(x=>{const [i,a]=x.split("|");return[i,+a||0]}));
    const abierta=R.some(r=>r.estado==="borrador")?await notaAbierta():false;
    for(const r of R){if(r.estado==="borrador"&&abierta&&Date.now()-(r.act||0)<120000)continue; // aún se está escribiendo en la nota rápida
      let o;try{o=await abrirNota(r,priv)}catch(e){continue}if(!o)continue;
      if(rec.has(r.id)&&(r.act||0)<=rec.get(r.id)){hechas.push(r.id);continue}const otraVez=rec.has(r.id),idN=otraVez?r.id+"_"+(r.act||Date.now()):r.id;const texto=String(o.texto||"").trim();
      if((o.tipo==="audio"||o.tipo==="foto")&&o.__media){if(typeof notaDeCaptura==="function"&&await notaDeCaptura(o,idN,r.estado==="borrador")){rec.set(r.id,r.act||Date.now());hechas.push(r.id);n++}continue}
      if(!texto){hechas.push(r.id);continue}
      const fecha=new Date(o.t||r.t||Date.now()).toISOString(),bor=r.estado==="borrador"?"📝 (borrador recuperado)\n":"";
      // «recuérdame…/avísame en…» en la nota rápida: queda como nota de hoy con su ⏰ recordatorio (si fuera a la Bandeja, no avisaría)
      const rq=!bor&&(o.dest==="diario"||o.dest==="bandeja"||!o.dest)&&typeof sacarRecordatorio==="function"?sacarRecordatorio(texto):null;
      if(rq&&rq.fecha>=hoyISO()){const d=new Date(o.t||Date.now());(S.diario=S.diario||[]).push({id:idN,tipo:"nota",titulo:"",texto,fecha:diaLocal(fecha),hora:String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"),horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:fecha,editado:"",fijado:false,versiones:[],recs:[{id:"r"+Date.now().toString(36)+n,fecha:rq.fecha,hora:rq.hora||"",txt:rq.txt,hecho:false}]})}
      else if(o.dest==="diario"&&!bor){const d=new Date(o.t||Date.now());(S.diario=S.diario||[]).push({id:idN,tipo:"nota",titulo:"",texto,fecha:diaLocal(fecha),hora:String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"),horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:fecha,editado:"",fijado:false,versiones:[]})}
      else if((o.dest==="hogar"||o.dest==="compras")&&!bor)await aBandeja({de:"rapida",texto:(o.dest==="hogar"?"hogar: ":"🛒 ")+texto,fecha});
      else await aBandeja({id:idN,de:"rapida",titulo:o.dest==="gasto"?"💰 Gasto":"",texto:bor+texto,fecha});
      rec.set(r.id,r.act||Date.now());hechas.push(r.id);n++}
    if(!hechas.length)return 0;S.notasRecibidas=[...rec].map(([i,a])=>i+"|"+a).slice(-800);changed();
    if(typeof CR==='undefined'||!CR.kek)return 0;await persist();dirty=false; // ya está en tus datos cifrados: ahora sí se borra del teléfono
    const actDe=new Map(R.map(r=>[r.id,r.act||0]));await txN(db,"readwrite",st=>{for(const id of hechas){const q=st.get(id);q.onsuccess=()=>{const v=q.result;if(v&&(v.act||0)<=actDe.get(id))st.delete(id)}}}); // si se editó mientras tanto, queda para la próxima
    try{new BroadcastChannel("memphisNota").postMessage({recibidas:hechas})}catch(e){}if(n){aviso(`⚡ ${n} nota${n>1?"s":""} rápida${n>1?"s":""} recibida${n>1?"s":""}`);if(typeof render==="function")render()}return n}
  catch(e){console.warn("notas rápidas",e);return 0}finally{NRM.ocupado=false}}
// ---------------------------------------------------------------- accesos directos (?ir=gasto|compras|hoy|hogar|nota)
function irAcceso(){const q=new URLSearchParams(window.IR_INICIAL||location.search),ir=q.get("ir");window.IR_INICIAL="";if(!ir)return;history.replaceState(history.state,"",location.pathname);
  setTimeout(()=>{try{if(ir==="gasto"){irModulo("fin");const b=$("#btnNuevo");if(b)b.click()}
    else if(ir==="compras"&&typeof HO!=="undefined"){HO.vista="compras";irModulo("hog")}
    else if(ir==="hogar"&&typeof editarHo==="function"){irModulo("hog");editarHo(null)}
    else if(ir==="salud"&&typeof editarS==="function"){irModulo("sal");editarS(null)}
    else if(ir==="tareas"&&typeof irTareas==="function")irTareas();
    else if(ir==="notas"){irModulo("bib");if(typeof TB!=="undefined")TB.vista="notas";render();if(typeof nuevaNU==="function"&&q.get("nueva"))nuevaNU()}
    else if(ir==="hoy"&&typeof TD!=="undefined"){TD.fecha=hoyISO();TD.vista="dia";irModulo("dia")}}catch(e){}},300)}
window.addEventListener("load",()=>{const dz=window.desbloqueado;if(typeof dz==="function")window.desbloqueado=function(){const r=dz.apply(this,arguments);setTimeout(()=>{recogerNotas();irAcceso()},400);return r};
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&S)recogerNotas()});addEventListener("focus",()=>{if(S)recogerNotas()})});
// ⚙️ Ajustes › Conexiones: tarjeta de la nota rápida (abrir, estado, cómo ponerla como ícono en Android e iPhone)
window.addEventListener("load",()=>{const ra=window.reorganizarAjustes;if(typeof ra!=="function")return;window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);try{const s=$("#ajs-con")||$("#ajs-datos");if(!s||!S||$("#ajNota"))return r;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),lista=!!localStorage.getItem("memphisNotaPub");
  s.insertAdjacentHTML("afterbegin",`<div class="card" id="ajNota"><h2>⚡ Nota rápida</h2><p class="small">Abre al instante, sin contraseña y sin internet. Lo que escribes queda cifrado en este equipo y pasa a Memphis al abrirla. ${lista?"✅ Lista en este equipo.":"⚠️ Se activa al abrir Memphis con tu contraseña en este equipo."}</p>
   <div class="filters"><a class="b p" href="nota.html">⚡ Abrir nota rápida</a></div>
   <details class="small"><summary>Ponerla como ícono propio</summary>${ios?`<p><b>iPhone (Safari):</b> toca «Abrir nota rápida», luego <b>Compartir ⬆️ › Agregar a inicio</b>. Queda un ícono «Nota» que abre directo la nota.</p>`:`<p><b>Android (Chrome):</b> mantén presionado el ícono de Memphis y elige <b>Nota rápida</b>. Si no aparece todavía (el teléfono tarda en actualizar el ícono), toca «Abrir nota rápida» y en el menú <b>⋮ › Instalar app</b> o <b>Agregar a pantalla de inicio</b>: queda como ícono aparte.</p>`}
   <p>Con o sin ícono, todo lo que guardes aparece en Memphis la próxima vez que la abras.</p></details></div>`)}catch(e){}return r}});
