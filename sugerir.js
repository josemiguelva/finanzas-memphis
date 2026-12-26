"use strict";
// =====================================================================================================
// Memphis · 👤 QUIÉN SE SUGIERE AL ESCRIBIR SIN @
// Ajuste general sincronizado S.sugP = {modo, si:[ids], no:[ids]} (CONFIG_EXTRA, validado en MIGRAR_EXTRA).
//  modo "cercanos" (inicial): familia cercana, familia y amigos — y también quienes están en el núcleo familiar
//  compartido, tienen perfil de salud o una relación familiar escrita (hijo, esposa, mamá…), para no perder a nadie de la casa.
//  modo "todas": como antes. modo "marcadas": solo las de la lista «si».
//  Por persona: «si» (siempre) y «no» (solo con @). Con @ se puede nombrar siempre a cualquiera.
// No cambia la estructura de las fichas.
// =====================================================================================================
CONFIG_EXTRA.push("sugP");
MIGRAR_EXTRA.push(st=>{const o=st.sugP&&typeof st.sugP==="object"?st.sugP:null;if(!o){delete st.sugP;return}
  const ids=L=>(Array.isArray(L)?L:[]).map(String).filter(x=>/^[\w-]{3,40}$/.test(x)).slice(-500);
  st.sugP={modo:["cercanos","todas","marcadas"].includes(o.modo)?o.modo:"cercanos",si:ids(o.si),no:ids(o.no)}});
const SUG_GR=new Set(["familia cercana","familia","amigos"]);
const SUG_REL=/\b(hij[oa]s?|espos[oa]|mam[aá]|pap[aá]|madre|padre|herman[oa]|abuel[oa]|ti[oa]|prim[oa]|sobrin[oa]|suegr[oa]|cuñad[oa]|nuer[oa]|yerno|novi[oa]|pareja|mascota|perr[oa]|gat[oa]|bebe|beb[eé])\b/i;
const sugCfg=()=>{const o=S&&S.sugP||{};return{modo:o.modo||"cercanos",si:o.si||[],no:o.no||[]}};
function sugCercano(f){const d=typeof datosP==="function"?datosP(f):(f.datos||{});if(SUG_GR.has(d.grupo||""))return true;if(d.rel&&SUG_REL.test(d.rel))return true;
  try{if(typeof esComunNombre==="function"&&S.pareja&&S.pareja.estado==="activo"&&esComunNombre(f.nombre))return true}catch(e){}
  const ks=[f.nombre,...(f.alias||[])].map(claveF);return(S.perfilesSalud||[]).some(p=>ks.includes(claveF(p.nombre||"")))}
function sugerible(f){if(!f)return false;const c=sugCfg();if(c.no.includes(f.id))return false;if(c.si.includes(f.id))return true;
  return c.modo==="todas"?true:c.modo==="marcadas"?false:sugCercano(f)}
// ¿la nombraron con @ o @[…]? entonces cuenta aunque no se sugiera sola
function sugExplicita(f,txt){const n=normK(txt);return[f.nombre,f.nombre.split(" ")[0],...(f.alias||[])].map(claveF).filter(k=>k.length>=3).some(k=>n.includes("@"+k)||n.includes("@["+k)||n.includes("["+k))}
function sugPoner(id,que){const c=sugCfg(),si=new Set(c.si),no=new Set(c.no);si.delete(id);no.delete(id);if(que==="si")si.add(id);if(que==="no")no.add(id);S.sugP={modo:c.modo,si:[...si],no:[...no]};changed()}
// ---------- filtro sobre la detección de la caja de Inicio (inicio.js) y de los paseos (familia2.js)
if(typeof perDetect==="function"){const pd=perDetect;perDetect=function(txt){return pd(txt).map(g=>({...g,fichas:g.fichas.filter(f=>sugerible(f)||sugExplicita(f,txt))})).filter(g=>g.fichas.length)}}
if(typeof personasEn==="function"){const pe=personasEn;personasEn=function(txt){return pe(txt).filter(f=>sugerible(f)||sugExplicita(f,txt))}}
// ---------- tarjeta en Ajustes (área «Ayudas automáticas»)
function tarjetaSugP(){const c=sugCfg(),P=(S.fichas||[]).filter(f=>f.tipo==="persona"),si=P.filter(sugerible);
  return`<div class="card" id="sugPCard"><h2>👤 Personas que se sugieren al escribir</h2>
   <p class="small">Al anotar sin @, Memphis reconoce solo a estas personas. Con <b>@</b> puedes nombrar siempre a cualquiera.</p>
   <label>Sugerir solas a<select id="sugPM"><option value="cercanos" ${c.modo==="cercanos"?"selected":""}>Familia y amigos (recomendado)</option><option value="todas" ${c.modo==="todas"?"selected":""}>Todas las personas</option><option value="marcadas" ${c.modo==="marcadas"?"selected":""}>Solo las que marque como «Siempre»</option></select></label>
   <p class="small muted">«Familia y amigos» incluye los grupos Familia cercana, Familia y Amigos, y también a quien está en el núcleo familiar compartido, tiene perfil de salud o tiene una relación familiar escrita (hijo, esposa…). Cada persona se puede cambiar en su ficha («Sugerir al escribir») o con 🚫 en la etiqueta al anotar.</p>
   <details><summary class="small">Se sugieren solas: ${si.length} de ${P.length}</summary><p class="small">${si.map(f=>esc(f.nombre)).sort((a,b)=>a.localeCompare(b,"es")).join(", ")||"nadie"}</p></details></div>`}
// ---------- en la ficha de la persona
function sugFicha(f){if(!f||!f.id||$("#sugPF"))return;const c=$("#pCum")||$("#dlgB input");if(!c)return;const lab=c.closest("label")||c;const v=sugCfg().si.includes(f.id)?"si":sugCfg().no.includes(f.id)?"no":"";
  lab.insertAdjacentHTML("afterend",`<label class="small">👤 Sugerir al escribir<select id="sugPF"><option value="" ${v===""?"selected":""}>Automático (${sugCercano(f)?"sí: familia o amigos":"no"} con el ajuste actual)</option><option value="si" ${v==="si"?"selected":""}>Siempre</option><option value="no" ${v==="no"?"selected":""}>Solo cuando escriba @</option></select></label>`);
  $("#sugPF").onchange=ev=>{sugPoner(f.id,ev.target.value);aviso(ev.target.value==="no"?"Solo con @":ev.target.value==="si"?"Se sugerirá siempre":"Automático")}}
window.addEventListener("load",()=>{
  const eP=window.editarPersona;if(typeof eP==="function")window.editarPersona=function(f){const r=eP.apply(this,arguments);setTimeout(()=>sugFicha(f),0);return r};
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);try{const s=$("#ajs-otros");if(s&&S&&!$("#sugPCard")){s.hidden=false;s.insertAdjacentHTML("beforeend",tarjetaSugP());sugBind()}}catch(e){console.error(e)}return r}});
function sugBind(){const m=$("#sugPM");if(!m)return;m.onchange=()=>{const c=sugCfg();S.sugP={...c,modo:m.value};changed();const cd=$("#sugPCard");if(cd){const t=document.createElement("div");t.innerHTML=tarjetaSugP();const nu=t.firstElementChild;nu.dataset.aj2o=cd.dataset.aj2o||"";cd.replaceWith(nu);sugBind()}aviso("Listo")}}
// ---------- 🚫 en las etiquetas de la caja de Inicio: «no sugerir más a esta persona»
document.addEventListener("click",ev=>{const a=ev.target.closest&&ev.target.closest("[data-pern]");if(!a)return;ev.preventDefault();ev.stopPropagation();
  for(const id of a.dataset.pern.split(","))sugPoner(id,"no");aviso("Ya no se sugerirá sola (con @ sigue disponible)");if(typeof previewI==="function")previewI()},true);
