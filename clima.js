"use strict";
// =====================================================================================================
// Memphis · 🌤 CLIMA EN INICIO (dic 2026). Un resumen pequeño bajo la fecha: ahora, máx./mín., lluvia y la próxima hora
// con lluvia probable. El detalle por hora y por semana se abre en Yr (MET Noruega), un servicio externo.
// Privacidad: se envían SOLO coordenadas redondeadas a 2 decimales (~1 km) a api.open-meteo.com (sin cuenta ni clave).
// El lugar elegido se guarda solo en ESTE equipo (localStorage), no entra en tus datos cifrados ni se sincroniza.
// Se puede apagar. El pronóstico se guarda 30 min en memoria del equipo para no repetir consultas.
// =====================================================================================================
const CLI_K="memphisClima",CLI_C="memphisClimaCache";
const CLI_COD={0:["☀️","Despejado"],1:["🌤","Mayormente despejado"],2:["⛅","Parcialmente nublado"],3:["☁️","Nublado"],45:["🌫","Niebla"],48:["🌫","Niebla"],
  51:["🌦","Llovizna débil"],53:["🌦","Llovizna"],55:["🌧","Llovizna intensa"],56:["🌧","Llovizna helada"],57:["🌧","Llovizna helada"],61:["🌦","Lluvia débil"],63:["🌧","Lluvia"],65:["🌧","Lluvia fuerte"],
  66:["🌧","Lluvia helada"],67:["🌧","Lluvia helada"],71:["🌨","Nieve débil"],73:["🌨","Nieve"],75:["❄️","Nieve fuerte"],77:["🌨","Granizo fino"],80:["🌦","Chubascos"],81:["🌧","Chubascos"],82:["⛈","Chubascos fuertes"],
  85:["🌨","Chubascos de nieve"],86:["🌨","Chubascos de nieve"],95:["⛈","Tormenta"],96:["⛈","Tormenta con granizo"],99:["⛈","Tormenta con granizo"]};
const cliLee=k=>{try{return JSON.parse(localStorage.getItem(k)||"null")}catch(e){return null}};
const cliPon=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const cliR=n=>Math.round(+n*100)/100;
function cliLugar(){const l=cliLee(CLI_K);return l&&l.on!==false&&isFinite(l.lat)&&isFinite(l.lon)&&Math.abs(l.lat)<=90&&Math.abs(l.lon)<=180?l:null}
function cliYr(l,tipo){return`https://www.yr.no/en/forecast/${tipo==="dia"?"daily-table":"hourly-table"}/${cliR(l.lat)},${cliR(l.lon)}`}
async function cliDatos(l,forzar){const c=cliLee(CLI_C),clave=cliR(l.lat)+","+cliR(l.lon);
  if(!forzar&&c&&c.clave===clave&&Date.now()-c.t<30*60000)return c.d;
  if(!navigator.onLine)return c&&c.clave===clave?c.d:null;
  const u=`https://api.open-meteo.com/v1/forecast?latitude=${cliR(l.lat)}&longitude=${cliR(l.lon)}&current=temperature_2m,apparent_temperature,weather_code,is_day&hourly=precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=2`;
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),8000);
  try{const r=await fetch(u,{signal:ctl.signal,credentials:"omit",referrerPolicy:"no-referrer"});if(!r.ok)throw new Error(r.status);const j=await r.json();
    const d={t:Math.round(+j.current.temperature_2m),st:Math.round(+j.current.apparent_temperature),cod:+j.current.weather_code|0,max:Math.round(+j.daily.temperature_2m_max[0]),min:Math.round(+j.daily.temperature_2m_min[0]),
      ll:Math.round(+j.daily.precipitation_probability_max[0]||0),ahora:String(j.current.time||""),h:(j.hourly.time||[]).map((t,i)=>[String(t).slice(0,16),+j.hourly.precipitation_probability[i]||0]).slice(0,48)};
    if(!isFinite(d.t))throw new Error("datos");cliPon(CLI_C,{clave,t:Date.now(),d});return d}
  catch(e){return c&&c.clave===clave?c.d:null}finally{clearTimeout(to)}}
// próxima hora (en las próximas 12) con lluvia probable (≥ 50 %)
function cliProxLluvia(d){const a=(d.ahora||"").slice(0,13);const H=d.h.filter(([t])=>t.slice(0,13)>=a).slice(0,12);const x=H.find(([,p])=>p>=50);return x?{hora:x[0].slice(11,16),p:x[1]}:null}
function cliHtml(l,d){const [ic,txt]=CLI_COD[d.cod]||["🌡",""],pl=cliProxLluvia(d);
  return`<button type="button" class="cli-chip" id="cliAbre" aria-haspopup="true" title="Clima en ${esc(l.nom)} · toca para el pronóstico por hora y por semana">
    <span class="cli-ic" aria-hidden="true">${ic}</span><b>${d.t}°</b><span class="cli-tx"><span class="cli-cond">${esc(txt)} · </span>${d.max}°/${d.min}°${d.ll?` · 💧 ${d.ll} %`:""}${pl?` · lluvia ~${esc(pl.hora)}`:""}</span><span class="cli-lu">${esc(l.nom)}</span></button>`}
async function cliPintar(forzar){const box=$("#cliBox");if(!box)return;const l=cliLugar(),cfg=cliLee(CLI_K);
  if(cfg&&cfg.on===false){box.innerHTML="";return}
  if(!l){box.innerHTML=`<button type="button" class="cli-chip cli-vacio" id="cliCfg">🌤 Ver el clima aquí · elegir lugar</button>`;box.querySelector("#cliCfg").onclick=cliConfig;return}
  const d=await cliDatos(l,forzar),b2=$("#cliBox");if(!b2)return; // Inicio pudo redibujarse mientras llegaba el pronóstico
  b2.innerHTML=d?cliHtml(l,d):`<button type="button" class="cli-chip" id="cliAbre">🌤 Clima en ${esc(l.nom)} · sin conexión</button>`;
  const a=b2.querySelector("#cliAbre");if(a)a.onclick=()=>cliMenu(l,d)}
function cliMenu(l,d){const [ic,txt]=d?(CLI_COD[d.cod]||["🌡",""]):["🌤",""];
  dlg(`🌤 Clima · ${l.nom}`,`${d?`<p style="margin:0 0 8px"><b style="font-size:1.6em">${ic} ${d.t}°</b> ${esc(txt)} · se siente como ${d.st}°<br><span class="muted">Hoy: máx. ${d.max}° · mín. ${d.min}°${d.ll?` · lluvia ${d.ll} %`:""}</span></p>`:'<p class="muted">Sin datos por ahora (sin conexión).</p>'}
    <div class="cli-links"><a class="b p" href="${cliYr(l,"hora")}" target="_blank" rel="noopener noreferrer">🕐 Por hora ↗</a><a class="b p" href="${cliYr(l,"dia")}" target="_blank" rel="noopener noreferrer">📅 Próximos 10 días ↗</a></div>
    <p class="small muted" style="margin-top:10px">El detalle se abre en Yr (Instituto Meteorológico de Noruega), en inglés. El resumen viene de Open-Meteo; solo se envían coordenadas aproximadas (~1 km).</p>`,
    [["Cambiar lugar","",()=>{cerrar();cliConfig()}],["Actualizar","",()=>{cerrar();cliPintar(true)}],["Cerrar","p",cerrar]])}
function cliConfig(){const l=cliLee(CLI_K)||{};
  dlg("🌤 Clima en Inicio",`<p class="small muted" style="margin-top:0">El lugar se guarda solo en este equipo. Solo se envían coordenadas aproximadas (~1 km) a Open-Meteo para el pronóstico.</p>
    <label class="small" for="cliQ">Buscar lugar</label><div class="caprow"><input id="cliQ" placeholder="Ej.: Teusaquillo, Bogotá" value="${esc(l.nom||"")}" autocomplete="off"><button class="b" id="cliB">Buscar</button></div>
    <div id="cliR" class="small" style="margin:6px 0"></div>
    <button class="b" id="cliGps">📍 Usar mi ubicación</button>
    <label class="small" style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" id="cliOn" ${l.on===false?"":"checked"}> Mostrar el clima en Inicio</label>`,
    [["Cancelar","",cerrar],["Guardar","p",()=>{const x=cliLee(CLI_K)||{};x.on=$("#cliOn").checked;cliPon(CLI_K,x);cerrar();cliPintar(true)}]]);
  const elegir=(nom,lat,lon)=>{cliPon(CLI_K,{nom:String(nom).slice(0,60),lat:cliR(lat),lon:cliR(lon),on:$("#cliOn")?$("#cliOn").checked:true});cliPon(CLI_C,null);cerrar();cliPintar(true);aviso("🌤 Clima: "+String(nom).slice(0,60))};
  const buscar=async()=>{const q=$("#cliQ").value.trim();if(!q)return;$("#cliR").textContent="Buscando…";
    try{const r=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=es&q=${encodeURIComponent(q)}`,{credentials:"omit",referrerPolicy:"no-referrer"});const L=await r.json();
      $("#cliR").innerHTML=L.length?L.map((x,i)=>`<button type="button" class="b s cli-op" data-i="${i}" style="display:block;width:100%;text-align:left;margin:3px 0">${esc(String(x.display_name).slice(0,110))}</button>`).join(""):"No encontré ese lugar.";
      $("#cliR").querySelectorAll(".cli-op").forEach(b=>b.onclick=()=>{const x=L[+b.dataset.i];elegir(String(x.name||x.display_name).split(",")[0],+x.lat,+x.lon)})}
    catch(e){$("#cliR").textContent="No se pudo buscar (¿sin conexión?)."}};
  $("#cliB").onclick=buscar;$("#cliQ").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();buscar()}};
  $("#cliGps").onclick=()=>{if(!navigator.geolocation){aviso("Este equipo no da la ubicación");return}$("#cliR").textContent="Buscando tu ubicación…";
    navigator.geolocation.getCurrentPosition(p=>elegir("Mi ubicación",p.coords.latitude,p.coords.longitude),()=>{$("#cliR").textContent="No se pudo obtener la ubicación (permiso denegado o sin señal)."},{enableHighAccuracy:false,timeout:10000,maximumAge:3600000})}}
window.addEventListener("load",()=>{const o=window.vInicioG;if(typeof o!=="function")return;
  window.vInicioG=function(){const r=o.apply(this,arguments);try{const h=document.querySelector("#view .inih>div");if(h&&!$("#cliBox")){h.insertAdjacentHTML("beforeend",'<div id="cliBox" class="cli-box"></div>');cliPintar(false)}}catch(e){}return r}});
