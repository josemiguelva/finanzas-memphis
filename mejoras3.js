"use strict";
// Memphis · mejoras 3: tamaño de letra, deslizar entre pestañas, resumen semanal (Inicio y, si quieres, Telegram)
// y topes por categoría en Finanzas. Lo de diseño (ventanas desde abajo, Inicio compacto) está en ui3.css.

// ---------- tamaño de letra (solo este dispositivo) ----------
const LETRA_OP=[["n","Normal"],["g","Grande"],["mg","Muy grande"]];
function aplicarLetra(){let v="n";try{v=localStorage.getItem("memphisLetra")||"n"}catch(e){}if(v==="n")delete document.documentElement.dataset.letra;else document.documentElement.dataset.letra=v}
aplicarLetra();
function deslizaOn(){try{return localStorage.getItem("memphisDesliza")!=="0"}catch(e){return true}}
function extraApariencia(){const box=$("#dlgB .aparien");if(!box||$("#apLetra"))return;let v="n";try{v=localStorage.getItem("memphisLetra")||"n"}catch(e){}
  box.insertAdjacentHTML("beforeend",`<label>Tamaño de letra</label><div class="opc" id="apLetra">${LETRA_OP.map(([k,l])=>`<button class="b ${v===k?"p":""}" data-ap-l="${k}">${l}</button>`).join("")}</div>
    <label><input type="checkbox" id="apDesl" ${deslizaOn()?"checked":""}> Deslizar el dedo a los lados para pasar de una pestaña a otra</label>`);
  box.querySelectorAll("[data-ap-l]").forEach(b=>b.onclick=()=>{try{localStorage.setItem("memphisLetra",b.dataset.apL)}catch(e){}aplicarLetra();box.querySelectorAll("[data-ap-l]").forEach(x=>x.classList.toggle("p",x===b))});
  $("#apDesl").onchange=ev=>{try{localStorage.setItem("memphisDesliza",ev.target.checked?"1":"0")}catch(e){}}}

// ---------- deslizar entre sub-pestañas ----------
const DSZ={},TGD={n:0,t:0};
function navActiva(){return[...document.querySelectorAll("header nav")].find(n=>n.offsetParent&&!n.hidden&&n.querySelector("button.on"))}
function puedeDeslizar(t){if(!t||!t.closest)return false;if(t.closest("input,textarea,select,canvas,video,audio,dialog,.noswipe,[contenteditable=true],#masSheet"))return false;
  for(let e=t;e&&e!==document.body;e=e.parentElement){const cs=getComputedStyle(e);if(/(auto|scroll)/.test(cs.overflowX)&&e.scrollWidth>e.clientWidth+4)return false}return true}
document.addEventListener("touchstart",ev=>{DSZ.ok=false;if(ev.touches.length!==1||!deslizaOn()||document.body.classList.contains("locked")||!puedeDeslizar(ev.target))return;const t=ev.touches[0];DSZ.x=t.clientX;DSZ.y=t.clientY;DSZ.t=Date.now();DSZ.ok=true},{passive:true});
document.addEventListener("touchend",ev=>{if(!DSZ.ok)return;DSZ.ok=false;const t=ev.changedTouches[0],dx=t.clientX-DSZ.x,dy=t.clientY-DSZ.y;
  if(Date.now()-DSZ.t>700||Math.abs(dx)<80||Math.abs(dy)>Math.abs(dx)*.5)return;if(window.getSelection&&String(getSelection()).length)return;
  const n=navActiva();if(!n)return;const B=[...n.querySelectorAll("button")].filter(b=>b.offsetParent&&!b.disabled),i=B.findIndex(b=>b.classList.contains("on")),j=i+(dx<0?1:-1);
  if(i<0||j<0||j>=B.length)return;B[j].click();setTimeout(()=>{const a=navActiva();const on=a&&a.querySelector("button.on");if(on)on.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"})},60)},{passive:true});

// ---------- resumen semanal ----------
MIGRAR_EXTRA.push(st=>{const r=st.resumenSem&&typeof st.resumenSem==="object"?st.resumenSem:{};st.resumenSem={ini:r.ini!==false,tg:r.tg===true,visto:String(r.visto||"").slice(0,10),env:String(r.env||"").slice(0,10)}});
CONFIG_EXTRA.push("resumenSem");
function semanaResumen(){const h=hoyISO(),dw=(new Date(h+"T12:00:00").getDay()+6)%7;// domingo → esta semana; otro día → la semana pasada completa
  const lunes=dw===6?restarDias(h,6):restarDias(h,dw+7);return{lunes,domingo:masDias(lunes,6),hoy:h}}
function datosResumen(){const W=semanaResumen(),L=lineas("todo"),enR=(a,b)=>L.filter(x=>!x.v&&x.fecha>=a&&x.fecha<=b);
  const sem=enR(W.lunes,W.domingo),ant=enR(restarDias(W.lunes,7),restarDias(W.lunes,1)),tot=sem.reduce((s,x)=>s+x.g,0),totA=ant.reduce((s,x)=>s+x.g,0);
  const cats=sumQ(sem.filter(x=>x.g>0),x=>x.cat||"Sin categoría",x=>x.g).sort((a,b)=>b.v-a.v).slice(0,3);
  const d0=masDias(W.domingo,1)>W.hoy?masDias(W.hoy,1):masDias(W.domingo,1),d1=masDias(d0,6),vie=[];
  for(const e of S.diario||[])if(e.tipo==="evento"&&!e.oculto&&e.fecha>=d0&&e.fecha<=d1&&e.titulo)vie.push({f:e.fecha,h:e.todoDia?"":e.hora||"",t:e.titulo});
  for(const p of (S.fichas||[]).filter(p=>p.tipo==="persona"&&p.datos&&p.datos.cumple)){const c=proxCumple(p.datos.cumple,d0);if(c&&c<=d1)vie.push({f:c,h:"",t:"🎂 "+(p.nombre||"Cumpleaños")})}
  vie.sort((a,b)=>(a.f+a.h).localeCompare(b.f+b.h));
  const venc=(S.venc||[]).filter(v=>v.estado!=="cerrado"&&v.vence&&v.vence>=W.hoy&&v.vence<=masDias(W.hoy,14)).sort((a,b)=>a.vence.localeCompare(b.vence));
  let cole=0;try{cole=(S.colDia||[]).filter(x=>x.fecha>=W.lunes&&x.fecha<=W.domingo&&(x.nota||x.novedad||x.texto)).length}catch(e){}
  return{W,tot,totA,n:sem.length,cats,vie,venc,cole}}
const diaCorto=f=>{const d=new Date(f+"T12:00:00");return d.toLocaleDateString("es-CO",{weekday:"short",day:"numeric"}).replace(".","")};
function tarjetaResumen(){const R=datosResumen(),dif=R.totA?Math.round((R.tot-R.totA)/R.totA*100):null;
  return`<div class="card rsem" id="rsemCard"><div class="ih"><h2 style="margin:0">🗓️ Tu semana</h2><span class="sp"></span><button class="b s" id="rsemX" title="Ocultar hasta la próxima semana">✕</button></div>
  <p class="small muted" style="margin:2px 0 8px">${esc(diaCorto(R.W.lunes))} – ${esc(diaCorto(R.W.domingo))}</p>
  ${(typeof modoVe!=="function"||modoVe("fin"))?`<div class="rsfila">💸 <b>${fmt(R.tot)}</b> en gastos (${R.n} mov.)${dif!==null?` · <span class="${dif>0?"neg":"ok"}">${dif>0?"▲":"▼"} ${Math.abs(dif)}% vs. la anterior</span>`:""}</div>
   ${R.cats.length?`<div class="small muted rsfila">Más gasto en: ${R.cats.map(c=>`${esc(c.k)} ${fmt(c.v)}`).join(" · ")}</div>`:""}`:""}
  ${R.vie.length?`<div class="rsfila"><b>Lo que viene</b>${R.vie.slice(0,6).map(x=>`<div class="small">· ${esc(diaCorto(x.f))}${x.h?" "+esc(x.h):""} — ${esc(x.t)}</div>`).join("")}${R.vie.length>6?`<div class="small muted">y ${R.vie.length-6} más</div>`:""}</div>`:'<div class="small muted rsfila">Nada agendado para los próximos 7 días.</div>'}
  ${R.venc.length?`<div class="rsfila"><b>⏰ Vence pronto</b>${R.venc.slice(0,4).map(v=>`<div class="small">· ${esc(diaCorto(v.vence))} — ${esc(v.titulo||"Vencimiento")}</div>`).join("")}</div>`:""}
  ${R.cole?`<div class="small rsfila">🏫 ${R.cole} novedad${R.cole>1?"es":""} del colegio esta semana</div>`:""}</div>`}
function textoResumenTg(){const R=datosResumen(),o=[`🗓️ Tu semana en Memphis (${diaCorto(R.W.lunes)} – ${diaCorto(R.W.domingo)})`];
  if((typeof modoVe!=="function"||modoVe("fin"))){o.push(`💸 Gastos: ${fmt(R.tot)} (${R.n} mov.)`);if(R.cats.length)o.push("Más gasto: "+R.cats.map(c=>`${c.k} ${fmt(c.v)}`).join(", "))}
  if(R.vie.length)o.push("\nLo que viene:\n"+R.vie.slice(0,8).map(x=>`· ${diaCorto(x.f)}${x.h?" "+x.h:""} — ${x.t}`).join("\n"));
  if(R.venc.length)o.push("\n⏰ Vence pronto:\n"+R.venc.slice(0,5).map(v=>`· ${diaCorto(v.vence)} — ${v.titulo||"Vencimiento"}`).join("\n"));
  if(R.cole)o.push(`\n🏫 ${R.cole} novedad(es) del colegio`);return o.join("\n")}
function verResumenHoy(){const R=S&&S.resumenSem;if(!R||!R.ini)return false;const W=semanaResumen(),dw=(new Date(W.hoy+"T12:00:00").getDay()+6)%7;return(dw===6||dw===0)&&R.visto!==W.lunes}
async function enviarResumenTg(forzar){const R=S&&S.resumenSem,T=S&&S.telegram;if(!R||!T||!T.token||!T.chat)return false;const W=semanaResumen(),dw=(new Date(W.hoy+"T12:00:00").getDay()+6)%7;
  if(!forzar&&(!R.tg||R.env===W.lunes||!(dw===6&&new Date().getHours()>=17||dw===0)))return false;
  try{const r=await tgApi(T.token,"sendMessage",{chat_id:T.chat,text:textoResumenTg(),disable_notification:true});if(r&&r.ok===false)throw new Error(r.description||"Telegram no lo aceptó");R.env=W.lunes;changed();return true}catch(e){if(forzar)aviso("No se pudo enviar: "+e.message);return false}}
function tarjetaCfgResumen(){const R=S.resumenSem||{};return`<div class="card" id="rsemCfg"><h2>🗓️ Resumen semanal</h2>
  <p class="small">Los domingos (y el lunes, si no lo viste) aparece en Inicio un resumen: gastos de la semana, lo que viene en los próximos 7 días, vencimientos y novedades del colegio. Nunca incluye Salud, notas del Diario ni el Registro íntimo.</p>
  <label><input type="checkbox" id="rsemI" ${R.ini?"checked":""}> Mostrarlo en Inicio</label><br>
  <label><input type="checkbox" id="rsemT" ${R.tg?"checked":""} ${S.telegram?"":"disabled"}> Enviármelo también por Telegram${S.telegram?"":" (conecta el bot primero)"}</label>
  <p class="small muted">El envío por Telegram sale el domingo desde las 17:00 la primera vez que abras Memphis (la app no corre en un servidor).</p>
  <button class="b s" id="rsemV">👁 Ver el resumen ahora</button> ${S.telegram?'<button class="b s" id="rsemP">📨 Enviar prueba a Telegram</button>':""}</div>`}
function bindCfgResumen(){const R=S.resumenSem;if(!$("#rsemCfg"))return;$("#rsemI").onchange=ev=>{R.ini=ev.target.checked;changed()};const t=$("#rsemT");if(t)t.onchange=ev=>{R.tg=ev.target.checked;changed()};
  $("#rsemV").onclick=()=>dlg("🗓️ Tu semana",tarjetaResumen().replace(/<div class="ih">[\s\S]*?<\/div>/,"").replace('class="card rsem"','class="rsem"'),[["Cerrar","p",cerrar]]);
  const p=$("#rsemP");if(p)p.onclick=async()=>{if(await enviarResumenTg(true))aviso("📨 Resumen enviado a Telegram")}}

// ---------- topes por categoría (Finanzas › Inicio) ----------
MIGRAR_EXTRA.push(st=>{const t=st.topes&&typeof st.topes==="object"?st.topes:{};const m={};for(const[k,v]of Object.entries(t.man||{}))if(+v>0)m[String(k).slice(0,80)]=Math.round(+v);st.topes={auto:t.auto!==false,man:m,calla:Array.isArray(t.calla)?t.calla.map(String).slice(0,60):[]}});
CONFIG_EXTRA.push("topes");
function estadoTopes(){const h=hoyISO(),mes=h.slice(0,7),L=lineas("todo").filter(x=>!x.v&&x.g>0),T=S.topes||{auto:true,man:{},calla:[]};
  const dia=+h.slice(8,10),ult=new Date(+h.slice(0,4),+h.slice(5,7),0).getDate(),frac=dia/ult;
  const meses=[1,2,3].map(i=>{const d=new Date(+h.slice(0,4),+h.slice(5,7)-1-i,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")});
  const act={},prev={};for(const x of L){const c=x.cat||"Sin categoría",m=x.fecha.slice(0,7);if(m===mes)act[c]=(act[c]||0)+x.g;else if(meses.includes(m))prev[c]=(prev[c]||0)+x.g}
  const out=[];for(const c of new Set([...Object.keys(act),...Object.keys(T.man||{})])){if((T.calla||[]).includes(c))continue;const va=act[c]||0,man=(T.man||{})[c],prom=(prev[c]||0)/3;
    if(man){if(va>=man*.85)out.push({c,va,tope:man,tipo:"man",pas:va>man});continue}
    if(T.auto&&prom>=50000&&dia>=8&&va>prom*1.15&&va>prom*frac*1.4)out.push({c,va,tope:Math.round(prom),tipo:"auto",pas:true})}
  return out.sort((a,b)=>b.va/b.tope-a.va/a.tope)}
function tarjetaTopes(){const E=estadoTopes();if(!E.length)return"";return`<div class="card topes" id="topCard"><div class="ih"><h2 style="margin:0">🔔 Categorías para mirar</h2><span class="sp"></span><button class="b s" id="topCfg">Topes</button></div>
  ${E.slice(0,4).map(x=>{const p=Math.min(100,Math.round(x.va/x.tope*100));return`<div class="tfila"><div class="small"><b>${esc(x.c)}</b> · ${fmt(x.va)} ${x.tipo==="man"?`de tu tope ${fmt(x.tope)}`:`· lo normal es ${fmt(x.tope)} al mes`}</div><div class="tbar"><span style="width:${p}%" class="${x.pas?"pas":""}"></span></div></div>`}).join("")}
  <p class="small muted" style="margin:6px 0 0">${E.some(x=>x.tipo==="auto")?"«Lo normal» es tu promedio de los últimos 3 meses. ":""}Es solo un aviso; no bloquea nada.</p></div>`}
function editarTopes(){const h=hoyISO(),L=lineas("todo").filter(x=>!x.v&&x.g>0&&x.fecha>=restarDias(h,92)),T=S.topes;
  const cats=sumQ(L,x=>x.cat||"Sin categoría",x=>x.g).sort((a,b)=>b.v-a.v).map(c=>c.k);for(const k of Object.keys(T.man))if(!cats.includes(k))cats.push(k);
  dlg("🔔 Topes por categoría",`<p class="small">Escribe un tope mensual para las categorías que quieras vigilar. Sin tope, Memphis te avisa solo si una categoría va muy por encima de tu promedio de 3 meses.</p>
    <label><input type="checkbox" id="tpA" ${T.auto?"checked":""}> Avisarme cuando una categoría sin tope va muy por encima de lo normal</label>
    <table class="rstab" style="width:100%;margin-top:8px"><tr><th>Categoría</th><th>Promedio</th><th>Tope al mes</th><th>Avisos</th></tr>${cats.slice(0,40).map(c=>{const prom=L.filter(x=>(x.cat||"Sin categoría")===c).reduce((s,x)=>s+x.g,0)/3;
      return`<tr><td>${esc(c)}</td><td class="small">${fmt(prom)}</td><td><input type="number" inputmode="numeric" min="0" step="10000" data-tp="${esc(c)}" value="${T.man[c]||""}" placeholder="—" style="width:110px"></td><td><input type="checkbox" data-tc="${esc(c)}" ${T.calla.includes(c)?"":"checked"} title="Desmárcalo para no recibir avisos de esta categoría"></td></tr>`}).join("")}</table>`,
    [["Cancelar","",cerrar],["Guardar","p",()=>{T.auto=$("#tpA").checked;const m={};document.querySelectorAll("[data-tp]").forEach(i=>{const v=Math.round(+i.value);if(v>0)m[i.dataset.tp]=v});T.man=m;
      T.calla=[...document.querySelectorAll("[data-tc]")].filter(i=>!i.checked).map(i=>i.dataset.tc);changed();cerrar();render()}]])}

// ---------- Telegram → Diario: las notas sencillas van directo a la agenda del día ----------
MIGRAR_EXTRA.push(st=>{st.tgDiario=st.tgDiario!==false});CONFIG_EXTRA.push("tgDiario");
const RX_DIARIO=/^\s*(diario|d|hoy)\s*:\s*/i;
function aDiarioDesdeBa(it){const vb=window.verBandeja,av=window.aviso;window.verBandeja=()=>{};window.aviso=()=>{};try{enviarBa(it.id,"nota")}finally{window.verBandeja=vb;window.aviso=av}return!(S.bandeja||[]).some(x=>x.id===it.id)}
function tarjetaCfgTg(){return`<div class="card" id="tgdCfg"><h2>✈️ Telegram → Diario</h2>
  <label><input type="checkbox" id="tgdOn" ${S.tgDiario!==false?"checked":""}> Las notas que mande por Telegram van directo al Diario (al día y la hora del mensaje)</label>
  <p class="small muted">Solo las notas sencillas. Lo que parece gasto, cita o síntoma de salud, evento futuro, enlace o PDF sigue llegando a la Bandeja para que elijas a dónde va. Si un mensaje empieza con <b>diario:</b> (o <b>d:</b>), siempre va al Diario. Con <b>nota:</b> va a 🗒️ Notas, y con <b>nota Trabajo/UNAL:</b> a esa libreta (si tiene varias líneas, la primera es el título).</p></div>`}

window.addEventListener("load",()=>{
  // Telegram: notas directo al Diario
  const ab=window.aBandeja;if(typeof ab==="function")window.aBandeja=async function(o){let forzar=false;if(o&&o.de==="telegram"&&RX_DIARIO.test(String(o.texto||""))){o=Object.assign({},o,{texto:String(o.texto).replace(RX_DIARIO,"")});forzar=true}
    const it=await ab.call(this,o);try{if(it&&it.de==="telegram"&&S&&(forzar||(S.tgDiario!==false&&typeof sugerirDestino==="function"&&sugerirDestino(it)==="nota"))&&typeof enviarBa==="function"&&aDiarioDesdeBa(it)){TGD.n++;clearTimeout(TGD.t);TGD.t=setTimeout(()=>{if(TGD.n)aviso(`📓 ${TGD.n} nota${TGD.n>1?"s":""} de Telegram al Diario`);TGD.n=0},1500)}}catch(e){}return it};
  // Apariencia: se envuelve la función y el botón (que guardó la referencia original)
  const ap=window.apariencia;if(typeof ap==="function"){window.apariencia=function(){const r=ap.apply(this,arguments);extraApariencia();return r};const b=$("#btnTema");if(b)b.onclick=()=>apariencia()}
  // Inicio: tarjeta de la semana
  new MutationObserver(()=>{const dz=$("#iDisc");if(dz&&innerWidth<768&&/\s/.test(dz.textContent.trim()))dz.textContent=dz.textContent.trim().split(/\s/)[0];
    if(!S||document.body.dataset.mod!=="ini"||$("#rsemCard")||!verResumenHoy())return;const g=$("#view .inig");if(!g)return;g.insertAdjacentHTML("beforebegin",tarjetaResumen());
    $("#rsemX").onclick=()=>{S.resumenSem.visto=semanaResumen().lunes;changed();const c=$("#rsemCard");if(c)c.remove()}}).observe($("#view"),{childList:true});
  // Finanzas › Inicio: topes
  const vI=window.vInicio;if(typeof vI==="function")window.vInicio=function(){const r=vI.apply(this,arguments);try{const k=$("#view .kpis");if(k&&S&&!$("#topCard")){const h=tarjetaTopes();if(h){k.insertAdjacentHTML("afterend",h);$("#topCfg").onclick=editarTopes}}}catch(e){}return r};
  // Ajustes › Otros: tarjeta de configuración del resumen
  new MutationObserver(()=>{if(!S||$("#rsemCfg"))return;const ancla=[...document.querySelectorAll("#view .card h2")].find(h=>/Vista previa de enlaces/.test(h.textContent));if(!ancla)return;ancla.closest(".card").insertAdjacentHTML("afterend",tarjetaCfgResumen()+tarjetaCfgTg());bindCfgResumen();$("#tgdOn").onchange=ev=>{S.tgDiario=ev.target.checked;changed()}}).observe($("#view"),{childList:true,subtree:true});
  // envío por Telegram al abrir (domingo desde las 17:00 o lunes)
  const db=window.desbloqueado;if(typeof db==="function")window.desbloqueado=function(...a){const r=db.apply(this,a);setTimeout(()=>{enviarResumenTg(false)},4000);return r};
});
