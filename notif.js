"use strict";
// =====================================================================================================
// Memphis · 📲 NOTIFICACIONES DE MEMPHIS EN EL TELÉFONO (Web Push). Usan el mismo intermediario de Cloudflare que los
// avisos por Telegram: él guarda la lista, revisa cada 5 minutos y envía la notificación CIFRADA a este dispositivo.
// La llave para enviarlas se crea en tu Cloudflare y nunca sale de allí. Botones: «✓ Hecha» (marca la tarea en tu nota
// la próxima vez que abras Memphis, en cualquier dispositivo) y «Posponer 1 h».
// =====================================================================================================
const NT={estado:"",ocupado:false,ult:0};
const ntSoporta=()=>"serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const ntListo=()=>!!(S&&S.telegram&&S.telegram.chat&&S.calext&&S.calext.proxy&&S.calext.clave);
function desB64(t){t=String(t).replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";const s=atob(t),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a}
async function ntSub(){if(!ntSoporta())return null;const reg=await navigator.serviceWorker.ready;return reg.pushManager.getSubscription()}
function nombreDisp(){const u=navigator.userAgent;return/Android/.test(u)?(/SM-S92|SM-S93/.test(u)?"Galaxy S24":"Android"):/Windows/.test(u)?"PC Windows":/Linux/.test(u)?"PC Linux":/iPhone|iPad/.test(u)?"iPhone/iPad":/Mac/.test(u)?"Mac":"Este dispositivo"}
async function ntActivar(){if(!ntListo()){aviso("Primero configura Telegram y el intermediario (más arriba).");return}if(!ntSoporta()){aviso("Este navegador no permite notificaciones.");return}
  NT.ocupado=true;pintarNt("Pidiendo permiso…");try{const p=await Notification.requestPermission();if(p!=="granted")throw new Error(p==="denied"?"Las notificaciones están bloqueadas para Memphis: actívalas en los ajustes del navegador (candado junto a la dirección › Notificaciones).":"No diste permiso.");
    const X=S.calext,r=await fetch(X.proxy+"/avisos/vapid",{headers:{"X-Memphis-Clave":X.clave},cache:"no-store"});if(!r.ok)throw new Error(r.status===404?"Tu intermediario es una versión anterior: pega el código nuevo de memphis-worker.js (versión 6) y despliega.":(await r.text()).slice(0,160));
    const {key}=await r.json(),reg=await navigator.serviceWorker.ready;let sub=await reg.pushManager.getSubscription();
    if(sub){const k=sub.options&&sub.options.applicationServerKey;const igual=k&&btoa(String.fromCharCode(...new Uint8Array(k))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")===key;if(!igual){await sub.unsubscribe();sub=null}}
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:desB64(key)});
    pintarNt("Registrando este dispositivo…");const r2=await fetch(X.proxy+"/avisos/push",{method:"POST",headers:{"X-Memphis-Clave":X.clave,"Content-Type":"application/json"},body:JSON.stringify({chat:S.telegram.chat,sub:sub.toJSON(),disp:nombreDisp(),prueba:true})});
    if(!r2.ok)throw new Error((await r2.text()).slice(0,200));try{localStorage.setItem("memphisPush","1")}catch(e){}NT.estado="✓ Activadas. Te llegó una notificación de prueba.";if(typeof subirAvisos==="function")subirAvisos(true)}
  catch(e){NT.estado="❌ "+e.message}finally{NT.ocupado=false;pintarNt()}}
async function ntDesactivar(){NT.ocupado=true;pintarNt("Quitando…");try{const sub=await ntSub();if(sub){const X=S.calext;try{await fetch(X.proxy+"/avisos/push",{method:"POST",headers:{"X-Memphis-Clave":X.clave,"Content-Type":"application/json"},body:JSON.stringify({chat:S.telegram.chat,sub:sub.toJSON(),quitar:true})})}catch(e){}await sub.unsubscribe()}
  try{localStorage.removeItem("memphisPush")}catch(e){}NT.estado="Desactivadas en este dispositivo."}catch(e){NT.estado="❌ "+e.message}finally{NT.ocupado=false;pintarNt()}}
async function pintarNt(msg){const box=$("#ntIn");if(!box)return;const sub=await ntSub().catch(()=>null),perm=("Notification" in window)?Notification.permission:"no",A=S.avisos;
  box.innerHTML=`<p class="small">Además de Telegram, los avisos pueden llegar como <b>notificación de Memphis</b> en este dispositivo, aunque la app esté cerrada. Las tareas traen botones <b>«✓ Hecha»</b> y <b>«Posponer 1 h»</b>. El texto viaja cifrado desde tu intermediario hasta aquí.</p>
   ${!ntSoporta()?'<p class="small warn">Este navegador no permite notificaciones. En el celular, usa Chrome con Memphis instalado.</p>':""}
   <div class="filters">${sub?`<span class="chip ok">✓ Activas en este dispositivo</span><button class="b s" id="ntPr">Enviar prueba</button><button class="b s" id="ntNo">Desactivar aquí</button>`:`<button class="b s p" id="ntSi" ${ntSoporta()&&ntListo()&&!NT.ocupado?"":"disabled"}>📲 Activar en este dispositivo</button>`}
    <label class="small"><input type="checkbox" id="ntTg" ${A.tg!==false?"checked":""}> Enviar también por Telegram</label></div>
   <div class="small" id="ntEs">${esc(msg||NT.estado||(perm==="denied"?"❌ Notificaciones bloqueadas en este navegador.":""))}</div>
   <details class="small"><summary>Si no llegan</summary><ul><li>Tu intermediario debe tener la <b>versión 6</b> de <a href="https://github.com/josemiguelva/finanzas-memphis/blob/main/tools/memphis-worker.js" target="_blank" rel="noopener">memphis-worker.js</a> (pega el código y despliega; no hay que crear nada nuevo).</li>
    <li>En Android: Ajustes › Aplicaciones › Chrome (o Memphis) › Notificaciones: permitidas. Si el ahorro de batería es estricto, pueden llegar con unos minutos de retraso.</li><li>Actívalas en cada dispositivo donde las quieras (celular, PC).</li><li>Las tareas avisan cuando tienen hora: <code>- [ ] Llamar al banco mañana 9:00</code>.</li></ul></details>`;
  const on=(id,f)=>{const b=$("#"+id);if(b)b.onclick=f};on("ntSi",ntActivar);on("ntNo",ntDesactivar);
  on("ntPr",async()=>{const sub=await ntSub();if(!sub)return;pintarNt("Enviando…");try{const X=S.calext,r=await fetch(X.proxy+"/avisos/push",{method:"POST",headers:{"X-Memphis-Clave":X.clave,"Content-Type":"application/json"},body:JSON.stringify({chat:S.telegram.chat,sub:sub.toJSON(),disp:nombreDisp(),prueba:true})});if(!r.ok)throw new Error((await r.text()).slice(0,200));NT.estado="✓ Enviada: debería aparecer en unos segundos."}catch(e){NT.estado="❌ "+e.message}pintarNt()});
  const tg=$("#ntTg");if(tg)tg.onchange=()=>{A.tg=tg.checked;changed();if(typeof subirAvisos==="function")setTimeout(()=>subirAvisos(true),300)}}
// «✓ Hecha» desde la notificación: se aplica a la nota al abrir Memphis (en cualquier dispositivo)
async function recogerAcciones(){if(!ntListo()||NT.ocupado||navigator.onLine===false||Date.now()-NT.ult<20000)return;NT.ult=Date.now();
  try{const X=S.calext,r=await fetch(X.proxy+"/avisos/acciones?chat="+encodeURIComponent(S.telegram.chat),{headers:{"X-Memphis-Clave":X.clave},cache:"no-store"});if(!r.ok)return;const {acciones}=await r.json();if(!acciones||!acciones.length)return;
    let hasta=0,n=0;const hechas=[];for(const a of acciones){hasta=Math.max(hasta,a.t||0);if(a.acc!=="hecha"||!a.tarea)continue;const T=typeof todasTareas==="function"?todasTareas():[];
      const t=T.find(x=>x.key===a.tarea.key&&x.linea===a.tarea.linea&&x.texto===a.tarea.txt)||T.find(x=>x.key===a.tarea.key&&x.texto===a.tarea.txt);
      if(t&&!t.hecha){marcarTarea(t,true);n++;hechas.push(t.texto.slice(0,50))}}
    await fetch(X.proxy+"/avisos/acciones/ok",{method:"POST",headers:{"X-Memphis-Clave":X.clave,"Content-Type":"application/json"},body:JSON.stringify({chat:S.telegram.chat,hasta})});
    if(n){aviso(`✓ Marcaste desde la notificación: ${hechas.join(" · ")}`);if(typeof render==="function")render()}}catch(e){}}
function irTareas(){irModulo("bib");if(typeof TB!=="undefined")TB.vista="notas";if(typeof NU!=="undefined"){NU.sec="tareas";NU.id=null;NU.ses=null}render()}
window.addEventListener("load",()=>{
  const pa=window.pintarAv;if(typeof pa==="function")window.pintarAv=function(){const r=pa.apply(this,arguments);const c=$("#avCard");if(c&&!$("#ntCard")){c.insertAdjacentHTML("afterend",'<div class="card" id="ntCard"><h2>📲 Notificaciones de Memphis</h2><div id="ntIn"></div></div>');pintarNt()}return r};
  if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>{const d=e.data||{};if(d.memphisAccion){NT.ult=0;setTimeout(recogerAcciones,1500)}if(d.memphisIr==="tareas"&&S)irTareas()});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&S)setTimeout(recogerAcciones,2500)});
  const dz=window.desbloqueado;if(typeof dz==="function")window.desbloqueado=function(){const r=dz.apply(this,arguments);setTimeout(recogerAcciones,6000);return r};
  setInterval(()=>{if(S&&!document.hidden)recogerAcciones()},5*60000);
});
