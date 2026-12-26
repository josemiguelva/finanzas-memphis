"use strict";
// =====================================================================================================
// Memphis · ⚙️ AJUSTES ORDENADOS (capa de presentación)
// Reúne las tarjetas que crean los demás módulos en áreas plegables con índice y buscador.
// - MUEVE las tarjetas existentes (no las clona ni cambia sus ids: conservan sus eventos).
// - Las secciones antiguas (#ajs-disp, #ajs-otros…) siguen existiendo ocultas: los módulos que agregan tarjetas
//   tarde (p. ej. la huella) las ponen ahí y esta capa las trae a su área.
// - Junta lo repetido: un solo lugar para Papelera e historial, Telegram en un bloque, Apariencia en su área.
// - Listas largas de chips (personas, cuentas, categorías): primero lo marcado, «Ver todas» y filtro.
// Estado de áreas abiertas: solo en este dispositivo (localStorage memphisAjAbiertas).
// =====================================================================================================
const AJ2_SEC=[
  ["estado","🩺 Estado de Memphis","Resumen de conexiones, respaldos y datos"],
  ["disp","📱 Este dispositivo","Al abrir, modo, montos, vistas, módulos, notificaciones"],
  ["apar","🎨 Apariencia","Tema, ambientes, colores, nombre e ícono, celebraciones"],
  ["seg","🔐 Seguridad y acceso","Huella, bloqueo, clave, notas privadas, dispositivos"],
  ["datos","☁️ Datos y respaldos","Dropbox, respaldos, papelera, exportar, importar"],
  ["con","🔌 Conexiones","Intermediario, calendarios, Telegram, correo, archivos"],
  ["comp","👫 Compartir","Pareja y app «Mis gastos» para la familia"],
  ["fin","💰 Finanzas","Familia, saldos, cruce automático, comercios y categorías"],
  ["ayu","✨ Ayudas automáticas","IA, sugerencias, resumen semanal, lugares"],
  ["mas","🧩 Más","Otros ajustes"]];
// orden dentro de cada área: ids de tarjeta o, si no tiene id, una expresión sobre su título
const AJ2_MAPA={
  estado:["ajEstado"],
  disp:["ajDisp","ajPerfil","ajNota","ntCard"],
  apar:["ajApar"],
  seg:[/^seguridad$/,"ajHu","recCard","dispCard","pvCard"],
  datos:[/^dropbox$/,/donde estan/,"rsCard",/respaldos.*papelera/,"ajHis","ajMudC",/exportar/,"ajImp",/importar paquete/,"ajNom"],
  con:["cxCard","ajPrev","capCard","avCard","tgdCfg","gmCard","gmInCard","ajEnl"],
  comp:["ajPareja","bzCard"],
  fin:[/^familia$/,/saldos iniciales/,/cruce automatico/,"ajCat",/categor|cuentas|reglas|tipos/],
  ayu:["iaCard","sugPCard","hiCfgCard","ajLig","rsemCfg","lugCfg"]};
const AJ2={obs:null,armando:false};
const aj2Movil=()=>innerWidth<760;
function aj2Abiertas(){try{return new Set(JSON.parse(localStorage.getItem("memphisAjAbiertas")||"[]"))}catch(e){return new Set()}}
function aj2Guardar(S2){try{localStorage.setItem("memphisAjAbiertas",JSON.stringify([...S2]))}catch(e){}}
function aj2Titulo(c){return normK(((c.querySelector("h2,h3,summary")||{}).textContent||"").replace(/[^\p{L}\p{N} ]/gu," ")).replace(/\s+/g," ").trim()}
function aj2Destino(c){const id=c.id||"",t=aj2Titulo(c);
  for(const [k,L] of Object.entries(AJ2_MAPA))for(let i=0;i<L.length;i++){const r=L[i];if(typeof r==="string"?r===id:(!id||!Object.values(AJ2_MAPA).flat().includes(id))&&r.test(t))return[k,i]}
  return["mas",99]}
function aj2Abrir(k,abrir,guardar){const s=$("#aj2-"+k);if(!s)return;const b=s.querySelector(".aj2h");s.classList.toggle("ab",abrir);if(b)b.setAttribute("aria-expanded",abrir?"true":"false");
  if(guardar!==false){const A=aj2Abiertas();if(abrir)A.add(k);else A.delete(k);aj2Guardar(A)}}
// ---------- construir
function aj2Armar(){const v=$("#view"),viejo=$("#ajCont");if(!v||!viejo)return;
  if(!$("#aj2")){const A=aj2Abiertas();
    viejo.hidden=true;const nav=v.querySelector(".ajnav");if(nav)nav.hidden=true;const q0=$("#ajQ");if(q0)q0.hidden=true;
    const h=v.querySelector(".ajh");(h||v.firstChild).insertAdjacentHTML(h?"afterend":"beforebegin",`<div id="aj2">
      <input id="aj2Q" type="search" placeholder="🔎 Buscar un ajuste (p. ej. huella, Telegram, respaldo)…">
      <nav class="aj2nav">${AJ2_SEC.filter(([k])=>k!=="mas").map(([k,l])=>`<a href="#" data-aj2="${k}">${l}</a>`).join("")}</nav>
      ${AJ2_SEC.map(([k,l,d])=>`<section class="aj2s ${A.has(k)?"ab":""}" id="aj2-${k}" hidden><button type="button" class="aj2h" aria-expanded="${A.has(k)}"><span class="aj2t">${l}</span><span class="aj2d">${d}</span><span class="aj2c">▾</span></button><div class="aj2b"></div></section>`).join("")}</div>`);
    // tarjeta de Apariencia (abre el panel) y de mudanza de Dropbox (lleva el botón que estaba en Perfil)
    $("#aj2-apar .aj2b").insertAdjacentHTML("beforeend",`<div class="card" id="ajApar"><h2>🎨 Apariencia</h2><p class="small">Tema claro u oscuro, ambientes, tus colores, color de fondo de cada módulo, nombre e ícono de la app y celebraciones.</p><button class="b p" id="ajAparB">Abrir Apariencia</button></div>`);
    $("#ajAparB").onclick=()=>apariencia();
    v.querySelectorAll(".aj2h").forEach(b=>b.onclick=()=>{const s=b.closest(".aj2s");aj2Abrir(s.id.slice(4),!s.classList.contains("ab"))});
    v.querySelectorAll("[data-aj2]").forEach(a=>a.onclick=ev=>{ev.preventDefault();const k=a.dataset.aj2;$("#aj2Q").value="";aj2Buscar();aj2Abrir(k,true);const s=$("#aj2-"+k);if(s)s.scrollIntoView({behavior:"smooth",block:"start"})});
    $("#aj2Q").oninput=aj2Buscar}
  aj2Mover();
  // los que llegan tarde a las secciones antiguas
  // cambios hechos por otros módulos: se reacomoda en el siguiente instante (aj2Mover no mueve lo que ya está en su sitio)
  if(AJ2.obs)AJ2.obs.disconnect();AJ2.obs=new MutationObserver(()=>{if(AJ2.t)return;AJ2.t=setTimeout(()=>{AJ2.t=0;aj2Mover();if(AJ2.obs)AJ2.obs.takeRecords()},30)});AJ2.obs.observe(viejo,{childList:true,subtree:true});
  document.querySelectorAll("#aj2 .aj2b").forEach(b=>AJ2.obs.observe(b,{childList:true}));
  // irAjustes("seg") y similares abren su área
  if(typeof AJ_SEC!=="undefined"&&AJ_SEC){const k={otros:"ayu"}[AJ_SEC]||AJ_SEC;AJ_SEC="";setTimeout(()=>{aj2Abrir(k,true);const s=$("#aj2-"+k);if(s)s.scrollIntoView({block:"start"})},40)}}
function aj2Mover(){const viejo=$("#ajCont");if(!viejo||!$("#aj2"))return;
  try{// tarjetas en las secciones antiguas y también las que otro módulo insertó junto a una tarjeta ya movida
    const cards=[...viejo.querySelectorAll(".card"),...document.querySelectorAll("#aj2 .aj2b > .card")].filter(c=>!c.parentElement.closest(".card"));
    for(const c of cards){if(c.id==="ajMudC"||c.id==="ajApar")continue;const [k,i]=aj2Destino(c);const box=$("#aj2-"+k+" .aj2b");if(!box)continue;
      if(c.parentElement===box&&c.dataset.aj2o===String(i))continue;c.dataset.aj2o=i;
      const sig=[...box.children].find(x=>x.classList.contains("card")&&+(x.dataset.aj2o||0)>i);box.insertBefore(c,sig||null)}
    aj2Unir();aj2Listas();
    // si el estado tiene algo en rojo, su área se abre sola (es a donde lleva el punto rojo de ⚙️)
    const es=$("#ajEstado"),se=$("#aj2-estado");if(es&&se&&!se.classList.contains("ab")&&/🔴/.test(es.textContent)&&!AJ2.estAbierto){AJ2.estAbierto=1;aj2Abrir("estado",true,false)}
    for(const [k] of AJ2_SEC){const s=$("#aj2-"+k);if(!s)continue;const h=!s.querySelector(".aj2b > .card:not([data-aj2oc])");if(s.hidden!==h)s.hidden=h}}
  catch(e){console.error(e)}}
// ---------- juntar repetidos (moviendo botones existentes; nada se borra)
function aj2Unir(){const tarj=re=>[...document.querySelectorAll("#aj2 .card")].find(c=>re.test(aj2Titulo(c)));
  // 1) Historial de borrados + Respaldos y papelera → una sola tarjeta
  const his=$("#ajHis"),rp=tarj(/respaldos.*papelera/);
  if(his&&rp&&!his.dataset.aj2oc){const fil=rp.querySelector(".filters")||rp;[...his.querySelectorAll("button")].forEach(b=>{if(/papelera/i.test(b.textContent))b.hidden=true;else fil.appendChild(b)});his.dataset.aj2oc="1";his.hidden=true;
    const h=rp.querySelector("h2");if(h&&!/historial/i.test(h.textContent))h.textContent="🗑 Respaldos, papelera e historial de borrados"}
  // 2) «Mudarme a otro Dropbox» sale de Perfil hacia Datos
  const mud=$("#ajMud");if(mud&&!$("#ajMudC")){const box=$("#aj2-datos .aj2b");if(box){box.insertAdjacentHTML("beforeend",`<div class="card" id="ajMudC" data-aj2o="5"><h2>🔁 Mudarme a otro Dropbox</h2><p class="small">Lleva todos tus datos y adjuntos a otra cuenta de Dropbox.</p><div class="filters"></div></div>`);$("#ajMudC .filters").appendChild(mud);
    const sig=[...box.children].find(x=>x.classList.contains("card")&&x.id!=="ajMudC"&&+(x.dataset.aj2o||0)>5);if(sig)box.insertBefore($("#ajMudC"),sig)}}
  // 3) el botón de Apariencia de «Este dispositivo» ya tiene su área
  const at=$("#ajTema");if(at)at.hidden=true;
  // 4) Telegram en un bloque
  const cap=$("#capCard");if(cap&&!$("#aj2Tg")){cap.insertAdjacentHTML("beforebegin",`<h3 class="aj2sub" id="aj2Tg">✈️ Telegram, capturas y avisos</h3>`)}
  const cx=$("#cxCard");if(cx&&!$("#aj2Px")){cx.insertAdjacentHTML("beforebegin",`<h3 class="aj2sub" id="aj2Px">🔌 Intermediario de Cloudflare y calendarios</h3>`)}
  const gm=$("#gmCard");if(gm&&!$("#aj2Gm")){gm.insertAdjacentHTML("beforebegin",`<h3 class="aj2sub" id="aj2Gm">✉️ Correo y archivos</h3>`)}
  const pv=$("#ajPrev");if(pv&&!pv.dataset.aj2t){pv.dataset.aj2t="1";const p=pv.querySelector("p.small");if(p)p.insertAdjacentHTML("beforeend",` <span class="muted">Es un Worker aparte del intermediario (opcional).</span>`)}}
// ---------- listas largas de chips: primero lo marcado, «Ver todas (n)» y filtro
function aj2Listas(){document.querySelectorAll("#aj2 .opc").forEach(o=>{const ch=[...o.querySelectorAll(":scope > label.fchip")];if(ch.length<=12||o.dataset.aj2l)return;o.dataset.aj2l="1";o.classList.add("aj2-largo");
  o.insertAdjacentHTML("afterend",`<div class="aj2-lt"><button type="button" class="b s">Ver todas (${ch.length})</button><input type="search" placeholder="Filtrar…"></div>`);
  const bar=o.nextElementSibling,bt=bar.querySelector("button"),fi=bar.querySelector("input");
  bt.onclick=()=>{const v=o.classList.toggle("ver");bt.textContent=v?"Ver solo lo marcado":`Ver todas (${ch.length})`};
  fi.oninput=()=>{const q=normK(fi.value);o.classList.toggle("filtra",!!q);ch.forEach(c=>c.classList.toggle("aj2-si",!!q&&normK(c.textContent).includes(q)))}})}
// ---------- buscador
function aj2Buscar(){const q=normK(($("#aj2Q")||{}).value||"").trim();const A=aj2Abiertas();
  for(const [k] of AJ2_SEC){const s=$("#aj2-"+k);if(!s)continue;let hay=false;
    s.querySelectorAll(".aj2b > .card, .aj2b > .aj2sub").forEach(c=>{if(c.dataset.aj2oc)return;const ok=!q||normK(c.textContent).includes(q);c.classList.toggle("aj2-no",!ok);if(ok&&c.classList.contains("card"))hay=true});
    const vacia=!s.querySelector(".aj2b > .card:not([data-aj2oc])");s.hidden=vacia||(!!q&&!hay);aj2Abrir(k,q?hay:A.has(k),false)}
  const nav=document.querySelector(".aj2nav");if(nav)nav.hidden=!!q}
window.addEventListener("load",()=>{const ra=window.reorganizarAjustes;if(typeof ra!=="function")return;
  window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);try{aj2Armar()}catch(e){console.error(e)}return r}});
