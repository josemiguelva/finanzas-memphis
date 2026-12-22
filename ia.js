"use strict";
// =====================================================================================================
// Memphis · ✨ IA EN TU INTERMEDIARIO (Workers AI de Cloudflare, cuota diaria gratuita; nada se guarda allá).
//  · De una nota (o una nota de voz recién transcrita) a TAREAS, EVENTOS, GASTOS y SALUD: la IA solo separa las frases;
//    las fechas, horas y montos los entiende Memphis igual que en la entrada rápida del Inicio, y tú eliges qué se agrega.
//  · ✨ Resumir una nota larga en viñetas.
// =====================================================================================================
CONFIG_EXTRA.push("ia");
MIGRAR_EXTRA.push(st=>{const a=st.ia&&typeof st.ia==="object"?st.ia:{};st.ia={on:a.on!==false,excl:Array.isArray(a.excl)?a.excl.filter(x=>x==="sal"||x==="fin"):["sal"]}});
const iaOn=()=>!(S&&S.ia&&S.ia.on===false);
const iaExcl=m=>(S&&S.ia&&Array.isArray(S.ia.excl)?S.ia.excl:["sal"]).includes(m);
const NOM_MOD={sal:"Salud",fin:"Finanzas"};
function iaPermite(mod){if(!iaOn()){aviso("✨ La IA está apagada (Ajustes › ✨ IA)");return false}if(mod&&NOM_MOD[mod]&&iaExcl(mod)){aviso(`✨ La IA no se usa en ${NOM_MOD[mod]} (lo elegiste en Ajustes › ✨ IA)`);return false}return true}
// ¿se puede usar la IA aquí sin preguntar? (para caminos que tienen alternativa local, como el recibo)
const iaListaPara=mod=>iaOn()&&!(mod&&iaExcl(mod))&&typeof trListo==="function"&&trListo();
async function leerReciboIA(file){const bm=await createImageBitmap(file),k=Math.min(1,1400/Math.max(bm.width,bm.height)),c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);
  const img=c.toDataURL("image/jpeg",0.85);const X=S.calext,r=await fetch(X.proxy+"/ia",{method:"POST",headers:{"X-Memphis-Clave":X.clave,"Content-Type":"application/json"},body:JSON.stringify({tarea:"recibo",imagen:img,hoy:hoyISO()})});
  if(!r.ok)throw new Error((await r.text()).slice(0,150));const j=await r.json();if(!j.total&&!j.comercio)throw new Error("sin datos");
  let fecha=j.fecha;if(fecha&&(fecha>hoyISO()||fecha<masDias(hoyISO(),-400)))fecha="";return{valor:j.moneda==="USD"?0:Math.round(j.total||0),fecha,comercio:j.comercio||"",categoria:j.categoria&&j.categoria!=="Otros"?j.categoria:"",ia:true}}
const IA_ICO={tarea:"☑️",evento:"📅",gasto:"💸",salud:"🩺",nota:"📝"};
async function iaPedir(tarea,texto){if(!iaOn())throw new Error("La IA está apagada (Ajustes › ✨ IA).");if(typeof trListo!=="function"||!trListo())throw new Error("Hace falta tu intermediario de Cloudflare con Workers AI (Ajustes › Conexiones).");
  const X=S.calext,r=await fetch(X.proxy+"/ia",{method:"POST",headers:{"X-Memphis-Clave":X.clave,"Content-Type":"application/json"},body:JSON.stringify({tarea,texto:String(texto||"").slice(0,12000),hoy:hoyISO()})});
  if(r.status===404)throw new Error("Tu intermediario es de una versión anterior: pega el código nuevo (versión 8).");
  if(r.status===501)throw new Error("Falta la vinculación Workers AI (nombre AI) en tu intermediario.");
  if(!r.ok)throw new Error((await r.text()).slice(0,200)||"La IA no respondió");return r.json()}
const limpioIA=t=>String(t||"").replace(/^>\s?/gm,"").replace(/🎙️|✨/g,"").replace(/\*\*Resumen\*\*/g,"").trim();
// guarda una frase exactamente como si la hubieras escrito en la entrada rápida del Inicio
function guardarFraseI(fr){let tmp=null,q=$("#iq"),prev=null;if(!q){tmp=document.createElement("div");tmp.hidden=true;tmp.innerHTML='<input id="iq"><div id="iqP"></div>';document.body.appendChild(tmp);q=$("#iq")}else prev=q.value;
  const av=window.aviso;let msgs=[];window.aviso=m=>{msgs.push(m)};
  try{q.value=fr;INI.forzar="";INI.proyF="";INI.busca=false;guardarI()}finally{window.aviso=av;if(tmp)tmp.remove();else{const q2=$("#iq");if(q2&&prev!=null){q2.value=prev;try{previewI()}catch(e){}}}}return msgs}
async function proponerDeTexto(texto,{auto}={}){const t=limpioIA(texto);if(t.length<8){if(!auto)aviso("La nota es muy corta");return}
  if(!auto)aviso("✨ Leyendo la nota…");let items=[];try{items=(await iaPedir("extraer",t)).items||[]}catch(e){if(!auto)alert(e.message);return}
  if(!items.length){if(!auto)aviso("No encontré tareas, eventos ni gastos en la nota");return}
  const prev=items.map(x=>{let o=null;try{o=interpretar(x.frase)}catch(e){}const tipo=(o&&o.tipo)||x.tipo;const f=o&&o.fecha?`${o.fecha===hoyISO()?"hoy":fechaCorta(o.fecha)}${o.hora?" "+o.hora:""}`:"";return{...x,tipo,f}});
  const v=await ctxDlg(`✨ Encontré ${items.length===1?"esto":"estas "+items.length+" cosas"} en la nota`,`<p class="small muted" style="margin-top:0">Marca lo que quieres agregar. Puedes corregir el texto; las fechas y montos se leen igual que en el Inicio.</p>
    ${prev.map((x,i)=>`<label class="iaP"><input type="checkbox" id="iaA${i}" checked><span class="iaI" title="${esc(x.tipo)}">${IA_ICO[x.tipo]||"☑️"}</span><input id="iaT${i}" value="${esc(x.frase)}"><span class="small muted iaF">${esc(x.f)}</span></label>`).join("")}`,"Agregar");
  if(!v)return;let n=0;for(let i=0;i<prev.length;i++){if(!v["iaA"+i])continue;const fr=String(v["iaT"+i]||"").trim();if(!fr)continue;try{guardarFraseI(fr);n++}catch(e){aviso(e.message)}}
  if(n){changed();render();aviso(`✨ ${n} ${n===1?"cosa agregada":"cosas agregadas"} (tareas en ☑️ Tareas, eventos en la Agenda, gastos en Finanzas)`)}}
async function resumirObj(o){const k="texto" in o?"texto":"nota";const t=limpioIA(o[k]);if(t.length<200){aviso("La nota es corta; no hace falta resumirla");return}
  aviso("✨ Resumiendo…");let r;try{r=(await iaPedir("resumir",t)).texto||""}catch(e){alert(e.message);return}if(!r.trim()){aviso("La IA no devolvió resumen");return}
  const bloque="> ✨ **Resumen**\n"+r.trim().split("\n").filter(l=>l.trim()).map(l=>"> "+l.trim()).join("\n")+"\n\n";
  o[k]=bloque+String(o[k]||"").replace(/^> ✨ \*\*Resumen\*\*\n(>.*\n)*\n?/,"");o.editado=new Date().toISOString();
  if(typeof NU!=="undefined"&&NU.id===o.id&&$("#nuX"))$("#nuX").value=o[k];changed();render();aviso("✨ Resumen agregado arriba de la nota")}
window.addEventListener("load",()=>{
  const conIA=(A,o)=>{if(!iaOn()||!o||o.priv||!String(o.texto||"").trim())return A;const i=A.findIndex(a=>a==="—");const ex=[["✨","Sacar tareas y eventos (IA)",()=>proponerDeTexto(o.texto)],["✨","Resumir (IA)",()=>resumirObj(o.__t||o)]];if(i<0)A.push("—",...ex);else A.splice(i,0,...ex);return A};
  const aD=window.accionesD;if(typeof aD==="function")window.accionesD=function(e){return conIA(aD.apply(this,arguments),e)};
  const aB=window.accionesB;if(typeof aB==="function")window.accionesB=function(x){return conIA(aB.apply(this,arguments),x)};
  const aN=window.accionesNu;if(typeof aN==="function")window.accionesNu=function(x){return conIA(aN.apply(this,arguments),x)};
  // Ajustes › ✨ IA
  const pa=window.pintarAv;if(typeof pa==="function")window.pintarAv=function(){const r=pa.apply(this,arguments);try{const ref=$("#ntCard")||$("#avCard");if(ref&&!$("#iaCard")){const A=S.ia||{on:true,excl:["sal"]};let auto=false;try{auto=localStorage.getItem("memphisTrAuto")==="1"}catch(e){}
    ref.insertAdjacentHTML("afterend",`<div class="card" id="iaCard"><h2>✨ IA (en tu intermediario de Cloudflare)</h2>
      <p class="small muted">Transcribir notas de voz, sacar tareas, resumir y leer recibos. El texto o el audio viaja cifrado a TU Worker y Cloudflare lo procesa sin guardarlo ni usarlo para entrenar (según sus condiciones). Nada se envía si no tocas un botón.</p>
      <label class="iaP"><input type="checkbox" id="iaOn" ${A.on!==false?"checked":""}> Usar la IA</label>
      <div class="small" style="margin:6px 0 2px">Nunca enviar a la IA nada de:</div>
      <label class="iaP"><input type="checkbox" id="iaXs" ${(A.excl||[]).includes("sal")?"checked":""}> 🩺 Salud</label>
      <label class="iaP"><input type="checkbox" id="iaXf" ${(A.excl||[]).includes("fin")?"checked":""}> 💰 Finanzas <span class="small muted">(si lo marcas, no se leen recibos con IA)</span></label>
      <label class="iaP"><input type="checkbox" id="iaAu" ${auto?"checked":""}> Transcribir sola la nota de voz al terminar de grabar <span class="small muted">(este dispositivo)</span></label>
      <p class="small muted">Las notas privadas 🔒 y el registro íntimo nunca se envían. El dictado (🎙️ Dictar) no pasa por aquí: lo hace el navegador (en Chrome, Google).</p></div>`);
    const g=()=>{S.ia={on:$("#iaOn").checked,excl:[$("#iaXs").checked?"sal":"",$("#iaXf").checked?"fin":""].filter(Boolean)};try{localStorage.setItem("memphisTrAuto",$("#iaAu").checked?"1":"0")}catch(e){}changed();aviso("✨ Listo")};
    ["#iaOn","#iaXs","#iaXf","#iaAu"].forEach(k=>$(k).onchange=g)}}catch(e){}return r};
});
