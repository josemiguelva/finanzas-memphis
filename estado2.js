"use strict";
// =====================================================================================================
// Memphis · 🩺 ESTADO (ampliado): además de lo que ya revisaba (Dropbox, internet, espacio, errores), ahora mira
//  · tu intermediario de Cloudflare: si responde, la clave, su versión frente a la que Memphis necesita, el KV y la IA;
//  · la prueba de respaldo, las notificaciones de ESTE dispositivo, registros dañados y planes compartidos.
// Cada línea dice qué hacer. Lo rojo enciende el punto de Ajustes. No envía nada nuevo: solo pregunta /version a TU intermediario.
// =====================================================================================================
const WORKER_REQ=13,WORKER_POR={13:"títulos de audios y voz Nova-3",12:"compartir planes",11:"enlaces cortos de mapas",10:"buscar por significado",9:"leer recibos",8:"resumir",7:"transcribir"};
const EST2={px:null,pxT:0,integ:null};
async function revisarIntermediario(forzar){const X=S&&S.calext;if(!X||!X.proxy||!X.clave){EST2.px={no:true};return EST2.px}// un fallo de red se guarda solo 5 min (antes 6 h): al abrir la app el teléfono a veces tarda en tener red
  if(!forzar&&EST2.px&&Date.now()-EST2.pxT<(EST2.px.err&&EST2.px.err!=="clave"?5*6e4:6*36e5))return EST2.px;
  const una=async ms=>{const ac=new AbortController(),t=setTimeout(()=>ac.abort(),ms);
    try{const res=await fetch(X.proxy+"/version",{headers:{"X-Memphis-Clave":X.clave},signal:ac.signal,cache:"no-store"});
      if(res.status===403)return{err:"clave"};if(!res.ok)return{err:"http",s:res.status};const j=await res.json();return{v:+j.v||0,kv:!!j.avisos,ai:!!j.ai}}
    catch(e){return{err:navigator.onLine?"red":"offline"}}finally{clearTimeout(t)}};
  let r=await una(7000);
  // si falló por red o por un error pasajero del servidor, espera un poco y prueba otra vez con más paciencia
  if(r.err==="red"||(r.err==="http"&&r.s>=500)){await new Promise(ok=>setTimeout(ok,2500));const r2=await una(15000);r=r2.err?{...r2,rep:1}:r2}
  EST2.fallas=r.err&&r.err!=="clave"&&r.err!=="offline"?(EST2.fallas||0)+1:0;r.fallas=EST2.fallas;
  EST2.px=r;EST2.pxT=Date.now();if(typeof puntoEstado==="function")puntoEstado();return r}
function revisarIntegridad(){if(!S)return{n:0,mal:0};let mal=0,dup=0;const ids=new Set(),fe=/^\d{4}-\d\d-\d\d$/;
  for(const m of S.mov||[]){if(!m||!m.id||!fe.test(m.fecha||"")||!isFinite(+m.valor))mal++;else if(ids.has(m.id))dup++;else ids.add(m.id)}
  for(const k of ["diario","salud","venc"])for(const e of S[k]||[])if(!e||!e.id)mal++;
  for(const x of S.gcomp||[])if(!(S.grupos||[]).some(g=>g.id===x.grupo))mal++;
  return EST2.integ={n:(S.mov||[]).length,mal,dup}}
const usaCompartir=()=>!!(S&&(S.grupos||[]).some(g=>g.comp));
function lineasPx(){const p=EST2.px,ok=s=>`<span class="ok">✅</span> ${s}`,am=s=>`<span class="warn">🟡</span> ${s}`,ro=s=>`<span class="neg">🔴</span> ${s}`,gr=s=>`<span class="muted">○</span> ${s}`;
  if(!p)return[gr("Intermediario de Cloudflare: revisando…")];if(p.no)return[gr("Intermediario de Cloudflare sin configurar (lo necesitan avisos, IA, mapas cortos y compartir)")];
  if(p.err==="clave")return[ro("Intermediario: <b>la clave no coincide</b>. Revisa MEMPHIS_CLAVE en Cloudflare y la clave en Ajustes › Calendarios externos.")];
  if(p.err==="offline")return[gr("Intermediario: sin internet para revisarlo")];
  if(p.err&&p.fallas<2)return[am(`Intermediario: no respondió esta vez${p.s?" ("+p.s+")":""} (suele ser la red del momento). Vuelvo a probar solo en unos minutos, o pulsa «Probar intermediario».`)];
  if(p.err)return[ro(`Intermediario: <b>no responde</b>${p.s?" ("+p.s+")":""}. Abre Cloudflare y revisa que el Worker esté implementado.`)];
  const L=[];if(p.v>=WORKER_REQ)L.push(ok(`Intermediario al día (versión ${p.v})`));
  else{const falta=Object.entries(WORKER_POR).filter(([v])=>+v>p.v).map(([,t])=>t);const f=(usaCompartir()&&p.v<12)?ro:am;
    L.push(f(`Intermediario en versión <b>${p.v||"antigua"}</b>; Memphis necesita la <b>${WORKER_REQ}</b>. Sin ella no funcionan: ${falta.join(", ")}. Pega el código nuevo en Cloudflare y pulsa «Implementar».`))}
  L.push(p.kv?ok("Espacio KV «AVISOS» conectado"):am("Falta el espacio KV «AVISOS» en el Worker: sin él no llegan avisos ni se puede compartir"));
  const iaOnL=!(S.ia&&S.ia.on===false);L.push(p.ai?ok("Workers AI vinculado (IA y transcribir)"):iaOnL?am("Workers AI sin vincular: en Cloudflare › tu Worker › Vinculaciones, añade «AI»"):gr("IA apagada en Memphis"));return L}
// enlaces rotos entre registros: garantías cuya compra ya no está, vínculos a cosas borradas y adjuntos sin archivo
function enlacesRotos(){const G=(S.venc||[]).filter(v=>v.movId&&!S.mov.some(m=>m.id===v.movId));
  const V=(S.vinculos||[]).filter(v=>!v.no&&typeof itemDe==="function"&&(!itemDe(v.a)||!itemDe(v.b)));
  const A=(typeof todosAdj==="function"?todosAdj():[]).filter(([,a])=>a&&a.tipo!=="enlace"&&!a.sha&&!a.ruta&&!a.data);
  return{G,V,A,n:G.length+V.length+A.length}}
function dlgEnlacesRotos(){const E=enlacesRotos(),nomA=([o])=>o.concepto||o.estab||o.titulo||o.nombre||o.desc||fechaCorta(o.fecha||"")||"registro";
  const fila=(t,b)=>`<div class="filters" style="align-items:center;border-bottom:1px solid var(--line);padding:4px 0"><span style="flex:1">${t}</span>${b||""}</div>`;
  dlg("🔗 Enlaces rotos",(E.n?"":'<p>✅ Todo en orden: no hay enlaces rotos.</p>')+
    (E.G.length?`<h3>🛡️ Garantías sin su compra (${E.G.length})</h3><p class="small muted">Su compra se borró o se unió con otra. Al abrirla verás la compra que parece suya para asociarla.</p>`+E.G.map(v=>fila(`${esc(v.titulo||v.tipo)} · ${esc(v.comercio||"")} · vence ${esc(v.vence||"")}`,`<button type="button" class="b s" data-erg="${esc(v.id)}">Abrir</button>`)).join(""):"")+
    (E.V.length?`<h3>🔗 Vínculos a cosas borradas (${E.V.length})</h3><p class="small muted">Uno de los dos extremos ya no existe. Quitarlos no borra nada más.</p>`+E.V.map((v,i)=>{const a=itemDe(v.a),b=itemDe(v.b),x=a||b;return fila(`${x?esc((x.ico||"")+" "+(x.titulo||"")):"?"} ↔ <span class="muted">(borrado)</span>`,`<button type="button" class="b s" data-erv="${i}">Quitar</button>`)}).join("")+`<div style="text-align:right;margin-top:6px"><button type="button" class="b s" id="erVAll">Quitar todos</button></div>`:"")+
    (E.A.length?`<h3>📎 Adjuntos sin archivo (${E.A.length})</h3><p class="small muted">Quedó el nombre pero no el archivo (no se puede recuperar desde aquí). Ábrelo para volver a adjuntarlo o quitarlo.</p>`+E.A.slice(0,100).map(x=>fila(`${esc(x[1].original||x[1].nombre||"archivo")} · <span class="muted">${esc(nomA(x))}</span>`)).join(""):""),
    [["Cerrar","p",cerrar]]);
  const B=$("#dlgB");B.querySelectorAll("[data-erg]").forEach(b=>b.onclick=()=>{cerrar();editarV(b.dataset.erg)});
  const quitar=L=>{for(const v of L)quitarVin(v);changed();aviso(`🔗 ${L.length} vínculo${L.length>1?"s":""} quitado${L.length>1?"s":""}`);dlgEnlacesRotos()};
  B.querySelectorAll("[data-erv]").forEach(b=>b.onclick=()=>quitar([E.V[+b.dataset.erv]]));const all=$("#erVAll");if(all)all.onclick=()=>{if(confirm(`¿Quitar los ${E.V.length} vínculos rotos?`))quitar(E.V)}}
async function lineasExtra(){const ok=s=>`<span class="ok">✅</span> ${s}`,am=s=>`<span class="warn">🟡</span> ${s}`,ro=s=>`<span class="neg">🔴</span> ${s}`,gr=s=>`<span class="muted">○</span> ${s}`,L=[];
  const R=S.respaldo||{},d=R.ult?Math.floor((Date.now()-Date.parse(R.ult))/864e5):null;
  L.push(R.ult?(d>45||!R.ok?am(`Prueba de respaldo hace ${d} días${R.ok?"":" con problemas"}: repítela abajo en «🧪 Prueba de respaldo»`):ok(`Respaldo probado hace ${d} día${d===1?"":"s"}`)):am("Nunca has probado que tu respaldo abra: hazlo abajo en «🧪 Prueba de respaldo»"));
  if(!(typeof conDropbox==="function"&&conDropbox())){const u=S.ultimoRespaldo,dd=u?Math.floor((Date.now()-Date.parse(u+"T12:00:00"))/864e5):null;L.push(u&&dd<=7?ok("Último respaldo diario: "+u):am(u?`Último respaldo hace ${dd} días: guarda el archivo cifrado (.fmx)`:"Sin respaldos guardados fuera del navegador"))}
  try{if("Notification" in window&&"serviceWorker" in navigator){const per=Notification.permission;let sub=null;try{sub=typeof ntSub==="function"?await ntSub():null}catch(e){}
    L.push(per==="denied"?am("Este dispositivo bloqueó las notificaciones de Memphis (actívalas en los permisos del navegador)"):sub?ok("Este dispositivo recibe notificaciones de Memphis"):gr("Este dispositivo no está registrado para notificaciones (Ajustes › Avisos)"))}}catch(e){}
  try{const E=enlacesRotos();L.push(E.n?am(`${E.n} enlace(s) roto(s): ${[E.G.length&&E.G.length+" garantía(s) sin compra",E.V.length&&E.V.length+" vínculo(s) a cosas borradas",E.A.length&&E.A.length+" adjunto(s) sin archivo"].filter(Boolean).join(", ")} <button type="button" class="b s" id="estRot">Revisar y reparar</button>`):ok("Enlaces entre registros: todo en orden"))}catch(e){}
  const I=revisarIntegridad();L.push(I.mal||I.dup?ro(`${I.mal+I.dup} registro(s) dañados o repetidos. Haz un respaldo y luego «Restaurar» desde el más reciente que esté bien, o escríbeme.`):ok(`Datos sanos: ${I.n} movimientos sin registros dañados`));
  if(usaCompartir()){const G=S.grupos.filter(g=>g.comp),n=typeof CP!=="undefined"?G.reduce((a,g)=>a+((CP.ap&&CP.ap[g.id])||[]).length,0):0;
    L.push(n?am(`🔗 ${G.length} plan(es) compartido(s) · <b>${n} propuesta(s) esperan tu aprobación</b> en ✈️ Viajes`):ok(`🔗 ${G.length} plan(es) compartido(s) con enlace · nada por aprobar`))}
  return L}
window.addEventListener("load",()=>{
  const te=window.tarjetaEstado;if(typeof te==="function")tarjetaEstado=async function(){revisarIntermediario(false).then(()=>{const c=$("#ajEstado .est2");if(c)c.innerHTML=lineasPx().map(x=>`<div>${x}</div>`).join("")});
    const [h,ex]=await Promise.all([te.apply(this,arguments),lineasExtra().catch(()=>[])]);
    return h.replace('<div class="small estl">',`<div class="small estl est2">${lineasPx().map(x=>`<div>${x}</div>`).join("")}</div><div class="small estl">${ex.map(x=>`<div>${x}</div>`).join("")}`)
      .replace('<button class="b s" id="estRe">','<button class="b s" id="estPx">🔌 Probar intermediario</button><button class="b s" id="estRe">')};
  const pe=window.problemasEstado;if(typeof pe==="function")problemasEstado=function(){const P=pe.apply(this,arguments);if(!S)return P;const p=EST2.px;
    if(p&&!p.no&&p.err&&p.err!=="offline")P.push("🔌 Intermediario: "+(p.err==="clave"?"la clave no coincide":"no responde"));
    else if(p&&p.v&&p.v<WORKER_REQ&&usaCompartir())P.push(`🔌 Intermediario en versión ${p.v}: Compartir necesita la ${WORKER_REQ}`);
    const I=EST2.integ;if(I&&(I.mal||I.dup))P.push("🧩 Registros dañados");return P};
  document.addEventListener("click",e=>{if(e.target.closest("#estRot"))dlgEnlacesRotos()});
  document.addEventListener("click",async e=>{if(!e.target.closest("#estPx"))return;aviso("Probando tu intermediario…");await revisarIntermediario(true);const c=$("#ajEstado");if(c)c.outerHTML=await tarjetaEstado();
    const p=EST2.px;aviso(p.no?"No está configurado":p.err?"⚠️ No respondió bien":p.v<WORKER_REQ?`🟡 Responde, pero está en versión ${p.v}`:"✅ Intermediario al día")});
  setTimeout(()=>{if(S){revisarIntegridad();revisarIntermediario(false).catch(()=>{})}},9000);
});
