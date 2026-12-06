"use strict";
// Memphis · 🔗 SUGERENCIAS PARA RELACIONAR, menos molestas:
// 1) plegadas tras un botón «💡 n sugerencias» (por sección: abierto / solo botón / nunca; en Salud se abren solas si hay gastos de salud o transporte)
// 2) sin lo repetitivo: eventos que se repiten o de todo el día, gastos recurrentes (arriendo, suscripciones, cuotas…)
// 3) solo sugerencias con relación real (hora cercana o palabras en común)   4) en Salud, gastos de salud y transporte de ±2 días
// 5) «🔕» no sugerir más esa serie   6) ajuste por sección en Ajustes › Otros   7) buscar siempre disponible, con la FECHA visible.
CONFIG_EXTRA.push("ligarCfg");
const LIG_DEF={d:"boton",s:"auto",m:"boton"};
MIGRAR_EXTRA.push(st=>{const c=st.ligarCfg&&typeof st.ligarCfg==="object"?st.ligarCfg:{},m=c.modo&&typeof c.modo==="object"?c.modo:{},ok=v=>["abierto","boton","nunca","auto"].includes(v);
  st.ligarCfg={modo:{d:ok(m.d)?m.d:LIG_DEF.d,s:ok(m.s)?m.s:LIG_DEF.s,m:ok(m.m)?m.m:LIG_DEF.m},
    mute:(Array.isArray(c.mute)?c.mute:[]).filter(x=>x&&typeof x==="object"&&/^[dm]:.{1,120}$/.test(String(x.k||""))).map(x=>({k:String(x.k).slice(0,122),t:String(x.t||"").slice(0,80)})).slice(-200)}});
const LC=()=>S.ligarCfg||(S.ligarCfg={modo:{...LIG_DEF},mute:[]});
const seccionLig=key=>{const p=String(key||"").slice(0,1);return p==="s"?"s":p==="m"?"m":"d"};
const modoLig=sec=>(LC().modo||{})[sec]||LIG_DEF[sec]||"boton";

// ---------- ¿es algo que se repite?
let CREC={n:-1,mov:null,ev:null};
const clMov=m=>normK(String(m.estab||m.desc||m.concepto||"")).replace(/[^a-zñ ]/g," ").replace(/\s+/g," ").trim().slice(0,24);
function cacheRec(){const n=(S.mov||[]).length*7+(S.diario||[]).length;if(CREC.n===n)return CREC;
  const mov=new Map(),ev=new Map(),uid=new Map();
  for(const m of S.mov||[]){const k=clMov(m);if(!k)continue;(mov.get(k)||mov.set(k,[]).get(k)).push(m)}
  for(const e of S.diario||[]){if(e.tipo!=="evento")continue;if(e.gcal&&e.gcal.uid)uid.set(e.gcal.uid,(uid.get(e.gcal.uid)||0)+1);const k=claveF(e.titulo||"");if(k)(ev.get(k)||ev.set(k,[]).get(k)).push(e.fecha)}
  return CREC={n,mov,ev,uid}}
function movRecurrente(m){if(!m)return false;if(m.recId||m.origen==="recurrente")return true;
  if(/arriendo|administraci|suscrip|netflix|spotify|disney|youtube premium|icloud|google one|prime video|cuota|seguro|plan (de )?datos|claro|movistar|tigo|etb|codensa|enel|vanti|acueducto|gas natural|internet|gimnasio|pension|colegio/i.test([m.estab,m.desc,m.concepto,m.categoria].join(" ")))return true;
  try{if(typeof recurrentePara==="function"&&recurrentePara(m))return true}catch(e){}
  const L=cacheRec().mov.get(clMov(m))||[];if(L.length<3)return false; // mismo comercio, valor parecido, ~1 vez al mes en ≥3 meses
  const sim=L.filter(x=>x!==m&&Math.abs((+x.valor||0)-(+m.valor||0))<=Math.max(1000,(+m.valor||0)*0.1));const meses=new Set(sim.map(x=>x.fecha.slice(0,7)));
  const dm=f=>+String(f).slice(8,10),cerca=sim.filter(x=>Math.abs(dm(x.fecha)-dm(m.fecha))<=5||Math.abs(dm(x.fecha)-dm(m.fecha))>=25),mc=new Set(cerca.map(x=>x.fecha.slice(0,7)));
  const enMes=L.filter(x=>x.fecha.slice(0,7)===m.fecha.slice(0,7)).length,porMes=L.length/Math.max(1,new Set(L.map(x=>x.fecha.slice(0,7))).size);
  return mc.size>=2&&enMes<=1&&porMes<=1.5} // ~una vez al mes, mismo día del mes ±5, valor ±10 %
function evRecurrente(e){if(!e||e.tipo!=="evento")return false;if(e.todoDia)return true;const C=cacheRec();if(e.gcal&&e.gcal.uid&&(C.uid.get(e.gcal.uid)||0)>=2)return true;
  const F=[...new Set(C.ev.get(claveF(e.titulo||""))||[])];if(F.length<3)return false;const sem=new Set(F.filter(f=>Math.abs(diasS(f,e.fecha))<=120).map(f=>Math.floor(diasS("2000-01-03",f)/7)));return sem.size>=3}
function serieDe(key){const it=typeof itemDe==="function"?itemDe(key):null;if(!it)return key;const o=it.o||{};
  if(key[0]==="m")return"m:"+(o.recId||clMov(o)||key.slice(2));if(key[0]==="d")return"d:"+((o.gcal&&o.gcal.uid)||claveF(o.titulo||"")||key.slice(2));return key}
function esRepetitivo(key){const it=typeof itemDe==="function"?itemDe(key):null;if(!it)return false;return key[0]==="m"?movRecurrente(it.o):key[0]==="d"?evRecurrente(it.o):false}
const silenciado=key=>{const s=serieDe(key);return(LC().mute||[]).some(x=>x.k===s)};
function silenciar(key){const it=itemDe(key),s=serieDe(key);if((LC().mute||[]).some(x=>x.k===s))return;LC().mute.push({k:s,t:it?String(it.titulo||"").slice(0,80):s});changed()}
const relDia=f=>{if(!f)return"";const d=diasS(hoyISO(),String(f).slice(0,10));return d===0?"hoy":d===-1?"ayer":d===1?"mañana":d<0?`hace ${-d} días`:`en ${d} días`};
const fechaLig=f=>f?`${fechaCorta(String(f).slice(0,10))}${String(f).slice(0,4)!==hoyISO().slice(0,4)?" "+String(f).slice(0,4):""} (${relDia(f)})`:"";
function abrirRel(key,sg){const m=modoLig(seccionLig(key));if(m==="abierto")return true;if(m!=="auto")return false;
  return sg.some(x=>x.k==="m"&&(RE_SALUDMOV.test([x.o.estab,x.o.desc,x.o.concepto,x.o.categoria].join(" "))||RE_TRANS.test([x.o.estab,x.o.desc].join(" "))))}

window.addEventListener("load",()=>{
  // panel «🔗 Relacionado»: filtrar repetitivo/silenciado; «nunca» = sin sugerencias (buscar sigue)
  if(typeof sugerirVin==="function"){const s0=sugerirVin;sugerirVin=function(key){if(modoLig(seccionLig(key))==="nunca")return[];return s0(key).filter(x=>!esRepetitivo(x.key)&&!silenciado(x.key))}}
  // diario y captura rápida: lo del mismo día, sin repetitivo y solo con relación real; con la fecha
  if(typeof sugeridosDia==="function"){const s1=sugeridosDia;sugeridosDia=function(fecha,hora,texto,excluir){if(modoLig("d")==="nunca")return[];
    return s1(fecha,hora,texto,excluir).filter(x=>x.sc>=2&&!esRepetitivo(x.key)&&!silenciado(x.key)).map(x=>({...x,f:fecha}))}}
  // ajustes
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);try{const s=$("#ajs-otros");if(s&&!$("#ajLig")){s.hidden=false;s.insertAdjacentHTML("beforeend",tarjetaLig());bindLig()}}catch(e){}return r}});
function tarjetaLig(){const M=LC().modo,sel=(k,ex)=>`<select data-lgm="${k}">${[...(ex?[["auto","Abierto si hay gastos de salud o transporte"]]:[]),["abierto","Abierto"],["boton","Solo botón «💡 sugerencias»"],["nunca","No sugerir (solo buscar)"]].map(([v,l])=>`<option value="${v}" ${M[k]===v?"selected":""}>${l}</option>`).join("")}</select>`;
  const mu=LC().mute||[];
  return`<div class="card" id="ajLig"><h2>🔗 Sugerencias para relacionar</h2><p class="small">Cómo se muestran las sugerencias de «¿van con esto?». Lo que se repite (eventos semanales, de todo el día, cobros recurrentes) no se sugiere. Buscar para relacionar siempre está disponible.</p>
    <div class="filters"><label class="small">📓 Diario y notas ${sel("d")}</label><label class="small">🩺 Salud ${sel("s",true)}</label><label class="small">💰 Gastos ${sel("m")}</label></div>
    ${mu.length?`<details><summary class="small">🔕 No se sugieren (${mu.length})</summary>${mu.map((x,i)=>`<div class="small">${x.k[0]==="m"?"💰":"📅"} ${esc(x.t)} <a href="#" data-lgu="${i}">volver a sugerir</a></div>`).join("")}</details>`:""}</div>`}
function bindLig(){document.querySelectorAll("[data-lgm]").forEach(s=>s.onchange=()=>{LC().modo[s.dataset.lgm]=s.value;changed();aviso("Guardado")});
  document.querySelectorAll("[data-lgu]").forEach(a=>a.onclick=ev=>{ev.preventDefault();LC().mute.splice(+a.dataset.lgu,1);changed();const c=$("#ajLig");if(c){c.outerHTML=tarjetaLig();bindLig()}})}
