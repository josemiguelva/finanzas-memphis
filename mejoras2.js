"use strict";
// =====================================================================================================
// Memphis · 🩺 estado de la app · 📈 proyección del mes · ⏳ correos que esperan respuesta · 📬 resumen semanal
// =====================================================================================================
const ESTM={err:[],sync:{ok:0,fallo:0,msg:""}};
// ---------------------------------------------------------------- errores recientes (solo en este equipo, sin datos)
addEventListener("error",e=>{const m=String(e.message||"").slice(0,160);if(!m||/ResizeObserver|Script error/.test(m))return;ESTM.err.push({t:Date.now(),m:m+(e.filename?" ("+String(e.filename).split("/").pop()+":"+e.lineno+")":"")});ESTM.err=ESTM.err.slice(-15);puntoEstado()});
addEventListener("unhandledrejection",e=>{const m=String(e.reason&&e.reason.message||e.reason||"").slice(0,160);if(!m||/AbortError|Failed to fetch/i.test(m)&&navigator.onLine===false)return;ESTM.err.push({t:Date.now(),m});ESTM.err=ESTM.err.slice(-15);puntoEstado()});
function problemasEstado(){const P=[];if(!S)return P;
  if(typeof conDropbox==="function"&&conDropbox()){if(ESTM.sync.fallo>ESTM.sync.ok&&Date.now()-ESTM.sync.fallo<6*36e5)P.push("☁️ Dropbox: "+(ESTM.sync.msg||"no se pudo sincronizar"));if(S.dbx&&S.dbx.sucio&&navigator.onLine&&ESTM.sync.ok&&Date.now()-ESTM.sync.ok>36e5)P.push("☁️ Hay cambios sin subir hace más de 1 hora")}
  else P.push("☁️ Sin Dropbox: tus datos solo están en este equipo");
  if(typeof PAR!=="undefined"&&PAR.errs)for(const [k,v] of Object.entries(PAR.errs))P.push("🤝 Pareja ("+k+"): "+v.m);
  if(ESTM.err.some(x=>Date.now()-x.t<36e5))P.push("⚠️ Errores recientes en la app");return P}
function puntoEstado(){const b=$("#btnAj");if(!b)return;const n=problemasEstado().length;b.classList.toggle("conaviso",n>0);b.title=n?"Ajustes · "+n+" aviso(s) en 🩺 Estado":"Ajustes"}
async function tarjetaEstado(){const ok=s=>`<span class="ok">✅</span> ${s}`,no=s=>`<span class="neg">⚠️</span> ${s}`,hace=t=>{if(!t)return"nunca";const m=Math.round((Date.now()-t)/60000);return m<1?"hace un momento":m<60?"hace "+m+" min":m<1440?"hace "+Math.round(m/60)+" h":"hace "+Math.round(m/1440)+" días"};
  const L=[];L.push(ok("Versión "+(typeof APP_VERSION!=="undefined"?APP_VERSION:"?")+(navigator.serviceWorker&&navigator.serviceWorker.controller?" · funciona sin internet":"")));
  L.push(navigator.onLine?ok("Con internet"):no("Sin internet: todo se guarda y se sube al volver la conexión"));
  if(typeof conDropbox==="function"&&conDropbox())L.push((ESTM.sync.fallo>ESTM.sync.ok?no:ok)(`Dropbox: última sincronización ${hace(ESTM.sync.ok)}${S.dbx&&S.dbx.sucio?" · hay cambios por subir":""}${ESTM.sync.fallo>ESTM.sync.ok?" · último error: "+esc(ESTM.sync.msg):""} · respaldo diario ${esc(S.ultimoRespaldo||"—")}`));else L.push(no("Dropbox no está conectado"));
  if(S.pareja&&S.pareja.estado==="activo"){const E=Object.entries((typeof PAR!=="undefined"&&PAR.errs)||{});L.push(E.length?no("Pareja: "+E.map(([k,v])=>esc(k)+": "+esc(v.m)).join(" · ")):ok("Pareja: sincronizando con "+esc(S.pareja.otro||"tu pareja")))}
  L.push(S.telegram&&(S.telegram.token||S.telegram.chat)?ok("Telegram configurado"):`<span class="muted">○</span> Telegram sin configurar`);
  L.push(S.gmail&&S.gmail.clientId?ok("Gmail: ID de Google listo"+(S.gmailIn&&S.gmailIn.ult?" · últimos correos traídos "+hace(Date.parse(S.gmailIn.ult)):"")):`<span class="muted">○</span> Gmail sin ID de Google`);
  try{const db=await dbNotas(),R=(await txN(db,"readonly",st=>st.getAll()))||[];L.push(R.length?no(R.length+" nota(s) rápida(s) esperando: se recogen solas"):ok("Notas rápidas: nada pendiente"))}catch(e){}
  try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate(),p=e.quota?e.usage/e.quota:0;L.push((p>0.8?no:ok)(`Espacio en este equipo: ${(e.usage/1048576).toFixed(0)} MB usados${e.quota?" de "+(e.quota/1073741824).toFixed(1)+" GB":""}`))}
    if(navigator.storage&&navigator.storage.persisted)L.push((await navigator.storage.persisted())?ok("El navegador no borrará estos datos por falta de espacio"):`<span class="muted">○</span> El navegador podría limpiar datos si falta espacio (Dropbox los protege)`)}catch(e){}
  const E=ESTM.err.slice(-5).reverse();
  return`<div class="card" id="ajEstado"><h2>🩺 Estado de Memphis</h2><div class="small estl">${L.map(x=>`<div>${x}</div>`).join("")}</div>
   ${E.length?`<details class="small"><summary>Errores recientes (${ESTM.err.length})</summary>${E.map(x=>`<div class="muted">${esc(new Date(x.t).toLocaleTimeString("es-CO"))} · ${esc(x.m)}</div>`).join("")}</details>`:""}
   <div class="filters"><button class="b s" id="estSync">⟳ Sincronizar ahora</button><button class="b s" id="estRe">Actualizar</button></div></div>`}
// ---------------------------------------------------------------- 📈 proyección del mes (Finanzas › Inicio)
function proyeccionMes(){const hoy=hoyISO(),mes=hoy.slice(0,8)+"01",d=dDe(hoy),diasMes=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),fin=hoy.slice(0,8)+String(diasMes).padStart(2,"0"),quedan=diasMes-d.getDate();
  const L=lineas("todo"),gast=L.filter(x=>x.fecha>=mes&&x.fecha<=hoy).reduce((s,x)=>s+x.g,0),ing=L.filter(x=>x.fecha>=mes&&x.fecha<=fin).reduce((s,x)=>s+x.i,0);
  let rec=0;const recL=[];for(const r of S.rec||[]){if(r.activo===false)continue;try{for(const y of estadoRec(r,fin))if(y.fecha>hoy&&y.fecha<=fin&&!y.pago&&y.est!=="omitido"){const v=vigenteEn(r,y.fecha).monto;if(v>0&&!r.ingreso&&!/ingreso|sueldo|salario|n[oó]mina/i.test(r.nombre)){rec+=v;recL.push([r.nombre,v,y.fecha])}}}catch(e){}}
  const ini90=restarDias(hoy,90),varG=L.filter(x=>x.fecha>=ini90&&x.fecha<hoy&&!x.recId).reduce((s,x)=>s+x.g,0)/90;const variable=Math.round(varG*quedan),total=Math.round(gast+rec+variable);
  // categorías que van más rápido que su promedio de los últimos 3 meses
  const prom={},act={};for(const x of L){if(x.g<=0)continue;if(x.fecha>=mes&&x.fecha<=hoy)act[x.cat]=(act[x.cat]||0)+x.g;else if(x.fecha<mes&&x.fecha>=restarDias(mes,92))prom[x.cat]=(prom[x.cat]||0)+x.g/3}
  const alto=Object.keys(act).map(c=>({c,va:act[c],pr:Math.round(act[c]/Math.max(1,d.getDate())*diasMes),prom:Math.round(prom[c]||0)})).filter(o=>o.prom>0&&o.pr>o.prom*1.25&&o.pr-o.prom>50000).sort((a,b)=>(b.pr-b.prom)-(a.pr-a.prom)).slice(0,4);
  return{gast,rec,recL,variable,total,ing,quedan,alto}}
function tarjetaProyeccion(){const P=proyeccionMes();if(!P.total)return"";
  return`<div class="card" id="proyMes"><h2>📈 Cómo va el mes</h2><div class="small">Llevas <b>${fmt(P.gast)}</b>. Faltan <b>${fmt(P.rec)}</b> de recurrentes${P.recL.length?` (${P.recL.slice(0,3).map(r=>esc(r[0])).join(", ")}${P.recL.length>3?"…":""})`:""} y, al ritmo de los últimos 3 meses, unos <b>${fmt(P.variable)}</b> de gastos del día a día en los ${P.quedan} días que quedan.</div>
   <div class="kpis" style="margin-top:6px"><div class="kpi"><div class="l">Cerrarías el mes en</div><div class="v neg">${fmt(P.total)}</div></div>${P.ing?`<div class="kpi"><div class="l">Ingresos del mes</div><div class="v">${fmt(P.ing)}</div><div class="small ${P.ing-P.total<0?"neg":"ok"}">${P.ing-P.total<0?"faltarían ":"quedarían "}${fmt(Math.abs(P.ing-P.total))}</div></div>`:""}</div>
   ${P.alto.length?`<div class="small" style="margin-top:6px"><b>⚠️ Van más rápido que de costumbre:</b>${P.alto.map(o=>`<div>${esc(o.c)}: llevas ${fmt(o.va)}; al ritmo actual cerraría en ${fmt(o.pr)} (lo normal: ${fmt(o.prom)})</div>`).join("")}</div>`:""}</div>`}
// ---------------------------------------------------------------- ⏳ correos que esperan respuesta (Biblioteca)
if(typeof BESTADOS!=="undefined"&&!BESTADOS.includes("esperando respuesta"))BESTADOS.push("esperando respuesta");
function esperarRespuesta(x){dlg("⏳ Espero respuesta",`<p class="small">«${esc(x.titulo)}». Te aviso por Telegram si para esa fecha no ha llegado respuesta. Si llega un correo con el mismo asunto, se marca solo como respondido.</p>
   <div class="filters">${[3,7,15,30].map(n=>`<button class="b s" data-espn="${n}">${n} días</button>`).join("")}</div><label>O una fecha<input type="date" id="espF" value="${masDias(hoyISO(),7)}"></label>`,
   [["Cancelar","",cerrar],["Guardar","p",()=>poner($("#espF").value)]]);const poner=f=>{if(!f)return;x.estado="esperando respuesta";x.vence=f;x.editado=new Date().toISOString();changed();cerrar();render();aviso("⏳ Te aviso el "+fechaCorta(f))};
  document.querySelectorAll("[data-espn]").forEach(b=>b.onclick=()=>poner(masDias(hoyISO(),+b.dataset.espn)))}
const asuntoBase=t=>normK(String(t||"").replace(/^\s*(!!\S*\s*)?((re|rv|fw|fwd|reenv|respuesta)\s*:\s*)+/i,"").trim());
// ---------------------------------------------------------------- enganches
window.addEventListener("load",()=>{
  if(typeof dbxSync==="function"){const ds=dbxSync;dbxSync=async function(){try{const r=await ds.apply(this,arguments);if(DBX&&DBX.error){ESTM.sync.fallo=Date.now();ESTM.sync.msg=String(DBX.error).slice(0,120)}else ESTM.sync.ok=Date.now();puntoEstado();return r}catch(e){ESTM.sync.fallo=Date.now();ESTM.sync.msg=String(e.message||e).slice(0,120);puntoEstado();throw e}}}
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);(async()=>{try{if(!S||$("#ajEstado"))return;const v=$("#view"),h=await tarjetaEstado();if($("#ajEstado")||!v||MOD!=="aj")return;
      const s=v.querySelector(".ajsec,.card");if(s)s.insertAdjacentHTML("beforebegin",h);else v.insertAdjacentHTML("afterbegin",h);
      $("#estSync").onclick=async()=>{aviso("Sincronizando…");try{await dbxSync("manual");aviso("✅ Al día")}catch(e){aviso("⚠️ "+e.message)}const c=$("#ajEstado");if(c)c.outerHTML=await tarjetaEstado()};$("#estRe").onclick=async()=>{const c=$("#ajEstado");if(c)c.outerHTML=await tarjetaEstado()}}catch(e){}})();return r};
  setInterval(puntoEstado,60000);addEventListener("online",puntoEstado);addEventListener("offline",puntoEstado);
  const vi=window.vInicio2;if(typeof vi==="function")window.vInicio2=function(){const r=vi.apply(this,arguments);try{if(S&&!$("#proyMes")){const k=document.querySelector("#view .kpis");if(k)k.insertAdjacentHTML("afterend",tarjetaProyeccion())}}catch(e){}return r};
  if(typeof accionesB==="function"){const ab=accionesB;accionesB=function(x){const A=ab.apply(this,arguments);const i=A.findIndex(it=>it==="—");
      A.splice(i<0?A.length:i,0,x.estado==="esperando respuesta"?["✅","Ya respondieron",()=>{x.estado="";x.vence="";x.editado=new Date().toISOString();changed();render()}]:["⏳","Espero respuesta…",()=>esperarRespuesta(x)]);return A}}
  if(typeof aBandeja==="function"){const ab=aBandeja;aBandeja=async function(o){const it=await ab.apply(this,arguments);try{if(it&&it.correo){const k=asuntoBase(it.titulo);
        for(const x of S.biblio||[])if(x.estado==="esperando respuesta"&&k&&asuntoBase(x.titulo)===k){x.estado="";x.vence="";x.texto=(x.texto||"")+`\n\n✅ Respondido el ${fechaCorta(diaLocal(it.fecha||new Date().toISOString()))}${it.correo.de?" por "+it.correo.de:""}`;x.editado=new Date().toISOString();changed();aviso("✅ Llegó respuesta: "+x.titulo.slice(0,60))}}}catch(e){}return it}}
  // avisos: correos sin respuesta y resumen del domingo
  const la=window.listaAvisos;if(typeof la==="function")window.listaAvisos=function(){const out=la.apply(this,arguments);try{const disc=S.avisos&&S.avisos.discreto;
    for(const x of S.biblio||[])if(x.estado==="esperando respuesta"&&x.vence){const t=new Date(x.vence+"T08:30:00").getTime();if(t>=Date.now()-36e5&&t<=Date.now()+8*864e5)out.push({id:("esp"+x.id).replace(/[^\w-]/g,"_").slice(0,80),t,txt:disc?"⏳ Tienes un correo sin respuesta.":"⏳ Aún sin respuesta: "+x.titulo.slice(0,120)})}
    if(!(S.avisos&&S.avisos.resumen===false)){const d=new Date(),dom=new Date(d.getFullYear(),d.getMonth(),d.getDate()+((7-d.getDay())%7),20,0,0);if(dom.getTime()<Date.now())dom.setDate(dom.getDate()+7);
      out.push({id:"resumen_"+fISO(dom),t:dom.getTime(),txt:disc?"📬 Tu resumen semanal está listo en Memphis.":resumenSemanal(fISO(dom))})}}catch(e){}return out}});
function resumenSemanal(dom){const ini=masDias(dom,-6),sig=masDias(dom,7),L=lineas("todo").filter(x=>x.fecha>=ini&&x.fecha<=dom),g=L.reduce((s,x)=>s+x.g,0),cats={};for(const x of L)if(x.g>0)cats[x.cat]=(cats[x.cat]||0)+x.g;
  const top=Object.entries(cats).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([c,v])=>`${c} ${fmt(v)}`).join(", "),out=[`📬 Resumen de la semana (${fechaCorta(ini)} – ${fechaCorta(dom)})`,`💰 Gastos: ${fmt(g)}${top?" · "+top:""}`];
  try{const P=proyeccionMes();out.push(`📈 El mes cerraría en ${fmt(P.total)}`)}catch(e){}
  try{const R=(alertasRec()||[]).filter(x=>x.fecha<=sig).slice(0,5);if(R.length)out.push("🔁 Cobros que vienen: "+R.map(x=>x.r.nombre+" "+fechaCorta(x.fecha)).join(", "))}catch(e){}
  try{const H=(typeof visiblesHo==="function"?visiblesHo():[]).filter(x=>!x.hecho&&x.fecha&&x.fecha<=sig);if(H.length)out.push("🏡 Casa: "+H.slice(0,5).map(x=>x.titulo).join(", "))}catch(e){}
  try{const E=(S.espItems||[]).filter(x=>!x.hecho&&x.venc&&x.venc<=sig);if(E.length)out.push("📂 Pendientes: "+E.slice(0,5).map(x=>x.titulo+" ("+fechaCorta(x.venc)+")").join(", "))}catch(e){}
  try{const D=(S.documentos||[]).filter(x=>x.vence&&x.vence<=masDias(dom,30));if(D.length)out.push("📄 Por vencer: "+D.map(x=>(x.nombre||x.tipo)+" "+x.vence).join(", "))}catch(e){}
  try{const C=(S.salud||[]).filter(r=>r.fecha>dom&&r.fecha<=sig&&/cita|control|examen/i.test(r.tipo+" "+r.titulo));if(C.length)out.push("🩺 Salud: "+C.slice(0,4).map(r=>r.titulo+" "+fechaCorta(r.fecha)).join(", "))}catch(e){}
  try{const M=typeof medsTodos==="function"?medsTodos().filter(m=>medActiva(m.m||m,m.r||{})).length:0;if(M)out.push("💊 Medicamentos activos: "+M)}catch(e){}
  return out.join("\n")}
