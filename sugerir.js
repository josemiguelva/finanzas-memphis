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
// =====================================================================================================
// Ligar una palabra con una persona sin borrarla: se selecciona «Fulano», se toca @ y se elige «Fulano Perengano».
// En el texto queda @[Fulano] y «Fulano» pasa a ser alias de la persona (así la reconoce siempre). Si esa palabra ya es de otra persona,
// se ofrece escribir el nombre completo o dejarla sin ligar. Sin formato nuevo: las menciones siguen siendo @[…].
// =====================================================================================================
const LIGP={el:null};
function ligarPalabra(el,a,b,pal,f,o){o=o||{};const k=claveF(pal);let txt=pal;
  const propio=claveF(f.nombre)===k||(f.alias||[]).some(x=>claveF(x)===k);
  if(!propio){const otra=(S.fichas||[]).find(g=>g!==f&&g.tipo==="persona"&&(claveF(g.nombre)===k||(g.alias||[]).some(x=>claveF(x)===k)));
    if(otra){if(!confirm(`«${pal}» ya es el nombre o alias de ${otra.nombre}, así que no puede quedar también para ${f.nombre}.\n\n¿Escribir el nombre completo «${f.nombre}»?\n(Cancelar deja la palabra sin ligar.)`))return false;txt=f.nombre}
    else if(o.sinAlias||(f.alias||[]).length>=20)txt=f.nombre;
    else{f.alias=[...(f.alias||[]),pal.trim()];f.editado=new Date().toISOString();changed();aviso(`«${pal}» queda como alias de ${f.nombre}`)}}
  const ins="@["+txt+"]";el.value=el.value.slice(0,a)+ins+el.value.slice(b);const c=a+ins.length;el.focus();el.setSelectionRange(c,c);
  el.dispatchEvent(new Event("input",{bubbles:true}));if(typeof pendienteLigar==="function")try{pendienteLigar(el,{key:"f:"+f.id})}catch(e){}return true}
// @ con texto seleccionado: abre el buscador de personas con esa palabra, sin borrarla
function arrobaSel(el){if(!el||typeof el.selectionStart!=="number"||typeof AT==="undefined")return false;const a0=el.selectionStart,b0=el.selectionEnd;if(b0<=a0)return false;
  const raw=el.value.slice(a0,b0),t=raw.trim();if(!t||t.length>40||/[\n@#\[\]]/.test(t))return false;const a=a0+raw.indexOf(t),b=a+t.length;
  LIGP.el=el;LIGP.a=a;LIGP.b=b;LIGP.pal=t;AT.el=el;AT.ini=a;AT.tipo="@";AT.filtro=t;AT.solo="";
  const P=itemsArroba(t,"persona").filter(x=>x.key).map(x=>({...x,lp:true}));
  AT.items=[...P,{g:"Otra",ico:"🔎",t:"Elegir otra persona…",lpTodas:true},{g:"Crear",ico:"＋",t:`Crear persona «${t}»`,lpCrear:true}];AT.sel=0;pintarAt();return true}
function lpTodas(){const P=(S.fichas||[]).filter(f=>f.tipo==="persona").sort((x,y)=>x.nombre.localeCompare(y.nombre,"es")).slice(0,300);
  AT.items=P.map(f=>({g:"Personas",ico:"👤",t:f.nombre,sub:(f.datos&&f.datos.rel)||"",key:"f:"+f.id,lp:true}));AT.sel=0;pintarAt()}
window.addEventListener("load",()=>{
  const eA=window.elegirAt;if(typeof eA==="function")window.elegirAt=function(i){const x=AT.items&&AT.items[i];
    if(x&&LIGP.el&&AT.el===LIGP.el&&(x.lp||x.lpTodas||x.lpCrear)){const el=LIGP.el;
      if(x.lpTodas){lpTodas();return}
      if(x.lpCrear){const ins="@["+LIGP.pal+"]";el.value=el.value.slice(0,LIGP.a)+ins+el.value.slice(LIGP.b);const c=LIGP.a+ins.length;el.focus();el.setSelectionRange(c,c);el.dispatchEvent(new Event("input",{bubbles:true}));LIGP.el=null;cerrarAt();return}
      const f=(S.fichas||[]).find(y=>"f:"+y.id===x.key);const {a,b,pal}=LIGP;LIGP.el=null;cerrarAt();if(f)ligarPalabra(el,a,b,pal,f);return}
    LIGP.el=null;return eA.apply(this,arguments)};
  const cA=window.cerrarAt;if(typeof cA==="function")window.cerrarAt=function(){LIGP.el=null;return cA.apply(this,arguments)};
});
// escribir @ (teclado físico o del celular) con una palabra seleccionada
document.addEventListener("beforeinput",ev=>{const el=ev.target;if(ev.inputType!=="insertText"||ev.data!=="@"||!el||typeof CAMPOS_ESC==="undefined"||!CAMPOS_ESC.includes(el.id))return;if(el.selectionEnd>el.selectionStart&&arrobaSel(el))ev.preventDefault()},true);
// ---- sugerencias de personas también en las notas completas (Agenda y Salud): chips debajo del texto, nada se escribe hasta tocarlos
const LIGPS={x:new Set(),t:0};const LIGP_CAMPOS=["deX","seX","hoNota","hoTit"];
function lpYaMencionada(f,txt){return menciones(txt).some(m=>m.tipo==="persona"&&fichaDe(m.nombre,"persona")===f)}
function sugEd(el){if(!el||!LIGP_CAMPOS.includes(el.id)||typeof perDetect!=="function")return;const txt=el.value;let box=document.getElementById("lpEd_"+el.id);
  const G=perDetect(txt).filter(g=>!LIGPS.x.has(g.k)&&reNombre(g.k).test(txt)&&!g.fichas.some(f=>lpYaMencionada(f,txt))).slice(0,6);
  if(!G.length){if(box)box.remove();return}
  if(!box){box=document.createElement("div");box.id="lpEd_"+el.id;box.className="lp-ed small";el.insertAdjacentElement("afterend",box)}
  box.innerHTML=`<span class="muted">¿Ligar?</span> `+G.map(g=>{const m=txt.match(reNombre(g.k)),w=m?m[2]:g.k;
    return g.fichas.length===1?`<span class="lp-c"><button type="button" class="b s" data-lpg="${esc(g.k)}" data-lpf="${esc(g.fichas[0].id)}" title="Ligar «${esc(w)}» con ${esc(g.fichas[0].nombre)}">👤 ${esc(w)} → ${esc(g.fichas[0].nombre)}</button><button type="button" class="b s" data-lpx="${esc(g.k)}" title="Ignorar aquí">✕</button><button type="button" class="b s" data-lpno="${esc(g.fichas[0].id)}" title="No sugerir más a ${esc(g.fichas[0].nombre)}">🚫</button></span>`
      :`<span class="lp-c">👤 ${esc(w)} → ¿cuál? ${g.fichas.map(f=>`<button type="button" class="b s" data-lpg="${esc(g.k)}" data-lpf="${esc(f.id)}" data-lpamb="1">${esc(f.nombre)}</button>`).join("")}<button type="button" class="b s" data-lpx="${esc(g.k)}" title="Ignorar aquí">✕</button></span>`}).join(" ")}
document.addEventListener("input",ev=>{const el=ev.target;if(!el||!LIGP_CAMPOS.includes(el.id))return;clearTimeout(LIGPS.t);LIGPS.t=setTimeout(()=>sugEd(el),350)});
document.addEventListener("mousedown",ev=>{const b=ev.target.closest&&ev.target.closest(".lp-ed button");if(b)ev.preventDefault()},true);
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest(".lp-ed button");if(!b)return;ev.preventDefault();const box=b.closest(".lp-ed"),el=document.getElementById(box.id.slice(5));if(!el)return;
  if(b.dataset.lpx){LIGPS.x.add(b.dataset.lpx);sugEd(el);return}
  if(b.dataset.lpno){sugPoner(b.dataset.lpno,"no");sugEd(el);return}
  const f=(S.fichas||[]).find(y=>y.id===b.dataset.lpf),m=el.value.match(reNombre(b.dataset.lpg));if(!f||!m){sugEd(el);return}
  const a=m.index+m[1].length;ligarPalabra(el,a,a+m[2].length,m[2],f,{sinAlias:!!b.dataset.lpamb});sugEd(el)});
