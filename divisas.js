"use strict";
// Memphis · 💵 MONEDA EXTRANJERA en gastos y recurrentes. USD con la TRM oficial (la que usa Bancolombia: Visa → TRM del día
// de la compra; Mastercard/Amex → TRM del día en que pagas la tarjeta), consultada en datos.gov.co (Superfinanciera).
// Otras monedas (EUR…) con tasa manual. Los recurrentes en USD actualizan su valor en pesos con la TRM más reciente.
const TRM_K="memphisTRM";
const trmCache=()=>{try{return JSON.parse(localStorage.getItem(TRM_K)||"{}")}catch(e){return{}}};
function trmGuardar(f,v){try{const c=trmCache();c[f]=v;const k=Object.keys(c).sort();while(k.length>400)delete c[k.shift()];localStorage.setItem(TRM_K,JSON.stringify(c))}catch(e){}}
// TRM conocida para una fecha (o la más reciente anterior) sin esperar la red
function tasaSync(mon,f){if(mon!=="USD"){const m=(S&&S.tasasMan||{})[mon];return m&&m.v>0?m.v:0}f=f||hoyISO();const c=trmCache();if(c[f])return c[f];
  const k=Object.keys(c).filter(x=>x<=f).sort().pop()||Object.keys(c).sort().pop();return k?c[k]:0}
const TRM_PROM=new Map();
async function trmEn(f){f=f||hoyISO();const c=trmCache();if(c[f])return c[f];if(TRM_PROM.has(f))return TRM_PROM.get(f);
  const p=(async()=>{const T=f+"T00:00:00.000";const u="https://www.datos.gov.co/resource/32sa-8pi3.json?$select=valor,vigenciadesde,vigenciahasta&$where="+encodeURIComponent(`vigenciadesde<='${T}' AND vigenciahasta>='${T}'`)+"&$limit=1";
    let r=await fetch(u,{cache:"no-store"});let j=r.ok?await r.json():[];
    if(!j.length){r=await fetch("https://www.datos.gov.co/resource/32sa-8pi3.json?$select=valor,vigenciadesde&$where="+encodeURIComponent(`vigenciadesde<='${T}'`)+"&$order=vigenciadesde%20DESC&$limit=1",{cache:"no-store"});j=r.ok?await r.json():[]}
    const v=j[0]?Math.round(parseFloat(j[0].valor)*100)/100:0;if(v>0)trmGuardar(f,v);return v})().catch(()=>0).finally(()=>TRM_PROM.delete(f));
  TRM_PROM.set(f,p);return p}
const fmtT=v=>v?v.toLocaleString("es-CO",{minimumFractionDigits:2,maximumFractionDigits:2}):"—";
const MONEDAS=[["COP","🇨🇴 Pesos (COP)"],["USD","🇺🇸 Dólares (USD)"],["EUR","🇪🇺 Euros (EUR)"],["OTRA","Otra"]];
CONFIG_EXTRA.push("tasasMan");
MIGRAR_EXTRA.push(st=>{const t=st.tasasMan&&typeof st.tasasMan==="object"?st.tasasMan:{},o={};for(const [k,x] of Object.entries(t))if(/^[A-Z]{3}$/.test(k)&&x&&+x.v>0)o[k]={v:Math.round(+x.v*100)/100,f:/^\d{4}-\d\d-\d\d$/.test(String(x.f||""))?x.f:""};st.tasasMan=o});

// fila «Moneda» que se agrega a un editor (gasto o recurrente). destino: input del valor en pesos; fechaSel: input de fecha
function filaMoneda(div,pref){const mon=div?div.mon:"COP",esOtra=div&&!["USD","EUR"].includes(div.mon);
  return`<div class="card rsm divrow" id="${pref}Dv"><div class="grid2"><div><label>Moneda del cobro</label><select id="${pref}Mon">${MONEDAS.map(([k,l])=>`<option value="${k}" ${(esOtra?"OTRA":mon)===k?"selected":""}>${l}</option>`).join("")}</select><input id="${pref}MonO" placeholder="Código (GBP, MXN…)" maxlength="3" value="${esOtra?esc(div.mon):""}" ${esOtra?"":"hidden"} style="margin-top:4px"></div>
   <div id="${pref}MonV" ${mon==="COP"&&!esOtra?"hidden":""}><label>Valor en esa moneda</label><input id="${pref}MonX" inputmode="decimal" value="${div?div.val:""}" placeholder="20"><div class="small" style="margin-top:4px">Tasa <input id="${pref}Tasa" inputmode="decimal" style="width:7.5em" value="${div&&div.tasa?div.tasa:""}"> <span class="muted" id="${pref}TasaI"></span></div></div></div>
   <div class="small muted" id="${pref}MonR"></div></div>`}
function bindMoneda(pref,destino,fechaSel,esRec){const sel=$("#"+pref+"Mon"),x=$("#"+pref+"MonX"),t=$("#"+pref+"Tasa"),inf=$("#"+pref+"TasaI"),res=$("#"+pref+"MonR"),otra=$("#"+pref+"MonO");let manual=!!t.value;
  const mon=()=>sel.value==="OTRA"?String(otra.value||"").toUpperCase().slice(0,3):sel.value;
  const calc=()=>{const m=mon(),v=parseNum(x.value)||0,ta=parseNum(t.value)||0;$("#"+pref+"MonV").hidden=m==="COP";otra.hidden=sel.value!=="OTRA";
    if(m==="COP"){res.textContent="";return}
    if(v>0&&ta>0){const cop=Math.round(v*ta);destino.value=String(cop);destino.dispatchEvent(new Event("input"));res.innerHTML=`= <b>${fmt(cop)}</b> (${v.toLocaleString("es-CO")} ${esc(m)} × ${fmtT(ta)})${esRec?" · se actualiza solo con la TRM de cada día":""}`}
    else res.textContent=m==="USD"?"Buscando la TRM…":"Escribe la tasa (pesos por 1 "+m+")"};
  const traer=async()=>{const m=mon();if(m!=="USD"||manual){if(m!=="USD"&&!t.value){const tm=tasaSync(m);if(tm)t.value=tm}calc();return}
    const f=(fechaSel&&fechaSel.value)||hoyISO();inf.textContent="TRM…";const v=await trmEn(f)||tasaSync("USD",f);if(!manual){t.value=v||"";inf.textContent=v?`TRM ${esRec?"de hoy":"del "+fechaCorta(f)}`:"sin conexión: escribe la tasa"}calc()};
  sel.onchange=()=>{manual=false;t.value="";traer()};otra.oninput=()=>{t.value="";calc()};x.oninput=calc;t.oninput=()=>{manual=true;inf.textContent="tasa escrita a mano";calc()};
  if(fechaSel)fechaSel.addEventListener("change",()=>{if(!manual)traer()});traer();
  return()=>{const m=mon(),v=parseNum(x.value)||0,ta=parseNum(t.value)||0;if(m==="COP"||!v)return null;if(m!=="USD"&&ta>0){S.tasasMan=S.tasasMan||{};S.tasasMan[m]={v:ta,f:hoyISO()}}
    return normDiv({mon:m,val:v,tasa:ta,fecha:(fechaSel&&fechaSel.value)||hoyISO(),fuente:m==="USD"&&!manual?"trm":"manual"})}}
// aplicar la moneda al guardar (el editor guarda por su cuenta; aquí se completa el registro guardado)
let DIVP=null;
window.addEventListener("load",()=>{
  const ch=changed;changed=function(){if(DIVP){try{const d=DIVP.leer(),L=S[DIVP.col]||[];const o=DIVP.id?L.find(x=>x.id===DIVP.id):L.find(x=>!DIVP.antes.has(x.id));
      if(o){if(d)o.div=d;else delete o.div;if(DIVP.col==="rec"&&d&&d.tasa)o.monto=Math.round(d.val*d.tasa)}}catch(e){console.warn(e)}}return ch.apply(this,arguments)};
  const en=editar;editar=function(id){const r=en.apply(this,arguments);try{const v=$("#eV");if(v&&!$("#eDv")){const m=id?S.mov.find(x=>x.id===id):null;
      (v.closest(".grid2")||v.parentElement).insertAdjacentHTML("afterend",filaMoneda(m&&m.div,"e"));DIVP={col:"mov",id,antes:new Set(S.mov.map(x=>x.id)),leer:bindMoneda("e",v,$("#eF"),false)};
      $("#dlg").addEventListener("close",()=>{DIVP=null},{once:true})}}catch(e){console.warn(e)}return r};
  const er=editarR;editarR=function(id){const r=er.apply(this,arguments);try{const v=$("#rMo");if(v&&!$("#rDv")){const x=id?S.rec.find(y=>y.id===id):null;
      v.parentElement.insertAdjacentHTML("afterend",`<div style="grid-column:1/-1">${filaMoneda(x&&x.div,"r")}</div>`);DIVP={col:"rec",id,antes:new Set(S.rec.map(y=>y.id)),leer:bindMoneda("r",v,null,true)};
      $("#dlg").addEventListener("close",()=>{DIVP=null},{once:true})}}catch(e){console.warn(e)}return r};
  if(typeof anotarNotifs==="function"){const an=anotarNotifs;anotarNotifs=function(){const r=an.apply(this,arguments);try{if(r&&(r.hechos||[]).some(m=>m.div&&!m.div.tasa))setTimeout(actualizarRecDivisa,100)}catch(e){}return r}}
  setTimeout(actualizarRecDivisa,2500)});
// recurrentes en USD: valor en pesos con la TRM de hoy (una vez al día) + movimientos creados desde ellos quedan con su moneda
async function actualizarRecDivisa(){if(!S||!((S.rec||[]).some(r=>r.div)||(S.mov||[]).some(m=>m.div&&!m.div.tasa)))return;const hoy=hoyISO();let trm=0;
  if((S.rec||[]).some(r=>r.div&&r.div.mon==="USD"))trm=await trmEn(hoy);let n=0;
  for(const r of S.rec||[]){if(!r.div||!r.activo)continue;const t=r.div.mon==="USD"?trm:tasaSync(r.div.mon);if(!(t>0))continue;const cop=Math.round(r.div.val*t);
    if(Math.abs(cop-(r.monto||0))>=1||r.div.tasa!==t){r.monto=cop;r.div={...r.div,tasa:t,fecha:hoy,fuente:r.div.mon==="USD"?"trm":"manual"};r.editado=new Date().toISOString();n++}}
  for(const m of S.mov||[]){if(!m.div||m.div.tasa)continue;const t=m.div.mon==="USD"?await trmEn(m.fecha):tasaSync(m.div.mon);if(!(t>0))continue; // avisos del banco en dólares sin TRM todavía
    m.div={...m.div,tasa:t,fuente:m.div.mon==="USD"?"trm":"manual"};m.valor=Math.round(m.div.val*t);if(/Falta la TRM/.test(m.revisar||""))m.revisar="📲 Notificación del banco";m.editado=new Date().toISOString();n++}
  for(const m of S.mov||[]){if(m.div||!m.recId)continue;const r=(S.rec||[]).find(x=>x.id===m.recId);if(!r||!r.div)continue;if(diasEntre(m.fecha,hoy)>45)continue;
    const t=r.div.mon==="USD"?(await trmEn(m.fecha)||tasaSync("USD",m.fecha)):tasaSync(r.div.mon);m.div=normDiv({mon:r.div.mon,val:r.div.val,tasa:t,fecha:m.fecha,fuente:"trm"});
    if(t>0&&(m.origen==="recurrente"||/Ya se cobró|Pago de recurrente/.test(m.nota||"")))m.valor=Math.round(r.div.val*t);m.editado=new Date().toISOString();n++}
  if(n)changed()}
setInterval(()=>{try{if(S&&document.visibilityState==="visible")actualizarRecDivisa()}catch(e){}},6*3600*1000);
