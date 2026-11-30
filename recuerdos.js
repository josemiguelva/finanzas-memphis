"use strict";
// Memphis · 📓 DIARIO+: ✨ «Un día como hoy» (Inicio y Diario), 🖼 Galería del Diario y 📋 Plantillas de escritura.

// ---------------------------------------------------------------- ✨ Un día como hoy
function recuerdosDe(f){const md=f.slice(5),an=+f.slice(0,4),bis=y=>(y%4===0&&y%100!==0)||y%400===0;
  const ok=e=>{if(e.priv||e.oculto||e.fecha.slice(0,4)>=f.slice(0,4))return false;const m=e.fecha.slice(5);return m===md||(md==="02-28"&&!bis(an)&&m==="02-29")};
  return(S.diario||[]).filter(e=>ok(e)&&(e.tipo==="nota"||e.texto||(e.adjuntos||[]).length)&&!(e.gcal&&!e.texto&&!(e.adjuntos||[]).length)).sort((a,b)=>b.fecha.localeCompare(a.fecha)||(!!b.hito-!!a.hito)||(a.hora||"").localeCompare(b.hora||""))}
function resumenRec(e){const t=String(e.texto||"").replace(/[#*_>`~=\[\]]/g,"").replace(/\(https?:[^)]*\)/g,"").replace(/\s+/g," ").trim();return e.titulo?`<b>${esc(e.titulo)}</b>${t?" — "+esc(t.slice(0,140))+(t.length>140?"…":""):""}`:esc(t.slice(0,180))+(t.length>180?"…":"")}
function tarjetaRecuerdos(f,{titulo}={}){const L=recuerdosDe(f);if(!L.length)return"";const an=+f.slice(0,4),G=new Map();for(const e of L){const k=an-+e.fecha.slice(0,4);if(!G.has(k))G.set(k,[]);G.get(k).push(e)}
  return`<div class="card recu"><h2>✨ ${titulo||"Un día como hoy"} <span class="small muted">${L.length}</span></h2>${[...G.entries()].map(([k,E])=>`<div class="recg"><div class="small muted recy" data-dia="${esc(E[0].fecha)}">Hace ${k} año${k>1?"s":""} · ${esc(E[0].fecha.slice(0,4))}</div>
    ${E.slice(0,4).map(e=>`<div class="recit click ${e.hito?"rechi":""}" data-d="${esc(e.id)}"><div class="small">${e.hito&&typeof HIT_ICO==="function"?HIT_ICO(e.hito)+" ":""}${e.hora?`<span class="muted">${esc(e.hora)}</span> `:""}${resumenRec(e)}</div>${typeof galeria==="function"?galeria(e,{chico:true}):""}</div>`).join("")}${E.length>4?`<div class="small muted" data-dia="${esc(E[0].fecha)}">+${E.length-4} más ese día ›</div>`:""}</div>`).join("")}</div>`}
function ponerRecuerdos(cont,f,op){if(!cont)return;const h=tarjetaRecuerdos(f,op);if(!h)return;const d=document.createElement("div");d.innerHTML=h;const c=d.firstElementChild;cont.appendChild(c);if(typeof bindItems==="function")bindItems(c);else if(typeof llenarMedia==="function")llenarMedia(c)}

// ---------------------------------------------------------------- 🖼 Galería del Diario
const GAL={tipo:"foto",n:120};
function adjsDiario(){const o=[];for(const e of S.diario||[]){if(e.priv||e.oculto)continue;for(const a of e.adjuntos||[])if(a&&a.sha&&a.tipo!=="enlace")o.push({e,a})}return o.sort((x,y)=>(y.e.fecha+(y.e.hora||"")).localeCompare(x.e.fecha+(x.e.hora||"")))}
function vGaleria(){const T=adjsDiario(),es={foto:x=>esImg(x.a),audio:x=>esAud(x.a),archivo:x=>!esImg(x.a)&&!esAud(x.a)},L=T.filter(es[GAL.tipo]),N={foto:T.filter(es.foto).length,audio:T.filter(es.audio).length,archivo:T.filter(es.archivo).length};
  let h=`<div class="dnav"><h2 class="dtit">🖼 Galería del Diario</h2><span class="sp"></span><div class="seg">${[["foto","📷 Fotos"],["audio","🎙 Audios"],["archivo","📄 Archivos"]].map(([k,l])=>`<button data-gt="${k}" class="${GAL.tipo===k?"on":""}">${l} <span class="small">${N[k]}</span></button>`).join("")}</div></div>`;
  if(!L.length)return h+`<div class="card"><p class="muted">Todavía no hay ${GAL.tipo==="foto"?"fotos":GAL.tipo==="audio"?"audios":"archivos"} en el Diario.</p></div>`;
  const V=L.slice(0,GAL.n),M=new Map();for(const x of V){const k=x.e.fecha.slice(0,7);if(!M.has(k))M.set(k,[]);M.get(k).push(x)}
  for(const [k,X] of M){const tit=MESL[+k.slice(5)-1]+" "+k.slice(0,4);h+=`<div class="galm"><h3>${esc(tit.charAt(0).toUpperCase()+tit.slice(1))} <span class="small muted">${X.length}</span></h3>`;
    if(GAL.tipo==="foto")h+=`<div class="galg">${X.map(x=>`<button type="button" class="galc" data-d="${esc(x.e.id)}" title="${esc(fechaLarga(x.e.fecha)+(x.e.titulo?" · "+x.e.titulo:""))}"><img data-gmini="${x.a.sha}" alt="${esc(x.a.original||"foto")}"><span>${+x.e.fecha.slice(8)}</span></button>`).join("")}</div>`;
    else h+=X.map(x=>`<div class="vrow click" data-d="${esc(x.e.id)}"><span>${GAL.tipo==="audio"?"🎙":/pdf/.test(x.a.mime||"")?"📄":"📎"}</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.a.original||x.a.nombre||"archivo")}</span><span class="small muted">${esc(fechaCorta(x.e.fecha))}</span><a href="#" class="small" data-abrir="${x.a.sha}">abrir</a></div>`).join("");
    h+=`</div>`}
  if(L.length>GAL.n)h+=`<div style="text-align:center;margin:12px"><button class="b" id="galMas">Ver más (${L.length-GAL.n})</button></div>`;
  return h}
let GALIO=null;
function bindGaleria(){const v=$("#view");v.querySelectorAll("[data-gt]").forEach(b=>b.onclick=()=>{GAL.tipo=b.dataset.gt;GAL.n=120;render()});const m=$("#galMas");if(m)m.onclick=()=>{GAL.n+=240;render()};
  if(GALIO)GALIO.disconnect();const carga=img=>{img.dataset.mini=img.dataset.gmini;img.removeAttribute("data-gmini");llenarMedia(img.parentElement)};
  const I=v.querySelectorAll("img[data-gmini]");if("IntersectionObserver" in window){GALIO=new IntersectionObserver(es=>{for(const x of es)if(x.isIntersecting){GALIO.unobserve(x.target);carga(x.target)}},{rootMargin:"300px"});I.forEach(i=>GALIO.observe(i))}else I.forEach(carga);
  if(typeof bindItems==="function")bindItems(v)}

// ---------------------------------------------------------------- 📋 Plantillas (las de extras.js: S.plantillas) — más de diario,
// menú tocable en vez del <select> nativo, /plantilla muestra cada una, y {fecha} {dia} {hora} se llenan solos.
const PL_DIARIO=[
  {id:"pl_gratitud",nombre:"🙏 Gratitud",para:"diario",texto:"### 🙏 Tres cosas por las que agradezco\n1. \n2. \n3. \n\n### ✨ Lo mejor del día\n\n\n### 🌱 Qué haría distinto\n"},
  {id:"pl_aprendi",nombre:"📚 ¿Qué aprendí hoy?",para:"diario",texto:"### 📚 Qué aprendí hoy\n- \n\n### ❓ Preguntas que me quedan\n- \n\n### 🔗 Dónde lo vi\n- "},
  {id:"pl_manana",nombre:"🌅 Inicio del día",para:"diario",texto:"### 🌅 Intención para hoy ({dia})\n\n\n### 🎯 Tres prioridades\n- [ ] \n- [ ] \n- [ ] \n"},
  {id:"pl_noche",nombre:"🌙 Cierre del día",para:"diario",texto:"### 🌙 ¿Cómo estuvo el día? (1–5): \n\n### Lo que pasó\n\n\n### Mañana quiero\n- "},
  {id:"pl_semana",nombre:"🗓 Revisión semanal",para:"diario",texto:"## Revisión de la semana · {fecha}\n### ✅ Logros\n- \n### 🧱 Obstáculos\n- \n### 💬 Personas con las que hablé\n- @\n### 🎯 Prioridades de la próxima semana\n- [ ] \n"},
  {id:"pl_viaje",nombre:"✈️ Viaje",para:"diario",texto:"## ✈️ Viaje · {fecha}\n**Con:** @\n### Lo que hicimos\n- \n### Comida\n- \n### Momentos para recordar\n\n### Gastos\n- "},
  {id:"pl_ninos",nombre:"🧒 Momentos de los niños",para:"diario",texto:"### 🧒 Momentos de los niños\n- @ \n\n### Frases o anécdotas\n> \n\n### Primera vez que…\n- "}];
if(typeof PLANT_DEF!=="undefined")for(const p of PL_DIARIO)if(!PLANT_DEF.some(x=>x.id===p.id))PLANT_DEF.push(p);
function plJournal(){ // si ya tenías plantillas propias, se suman una sola vez las nuevas de diario
  try{const k="memphisPlJ1";if(localStorage.getItem(k)||!S||!Array.isArray(S.plantillas)||!S.plantillas.length)return;const F=PL_DIARIO.filter(p=>!S.plantillas.some(x=>x.id===p.id));if(F.length){S.plantillas.push(...structuredClone(F));changed()}localStorage.setItem(k,"1")}catch(e){}}
function rellenaPl(t){const h=hoyISO(),d=new Date();return String(t).replace(/\{fecha\}/g,fechaLarga(h)).replace(/\{dia\}/g,DIAS[d.getDay()]).replace(/\{hora\}/g,String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"))}
function insertaPl(el,p){if(!el||!p)return;const t=rellenaPl(p.texto);const v=el.value,a=el.selectionStart??v.length,b=el.selectionEnd??v.length;const pre=v.slice(0,a),sep=pre&&!pre.endsWith("\n")?"\n\n":pre&&!pre.endsWith("\n\n")?"\n":"";
  el.value=pre+sep+t+v.slice(b);const m=t.match(/^(?:#+ [^\n]*\n+)?(?:\d\. |- \[ \] |- |> )?/);const c=pre.length+sep.length+(m?m[0].length:0);
  try{el.setSelectionRange(c,c)}catch(e){}el.dispatchEvent(new Event("input",{bubbles:true}));el.focus()}
const paraDe=el=>el&&el.id==="seX"?"salud":"diario";
function menuPl(el,x,y){plJournal();const L=plantillas().filter(p=>p.para===paraDe(el));const it=L.map(p=>{const m=String(p.nombre).match(/^(\p{Extended_Pictographic}️?)\s*(.*)$/u);return[m?m[1]:"📋",m?m[2]:p.nombre,()=>insertaPl(el,p)]});
  it.push("—",["✏️","Editar plantillas…",()=>editarPlantillas()]);abrirMenu(it,x,y,"Plantillas")}
function botonesPl(){for(const tb of document.querySelectorAll("#dlgB .tb")){const X=tb.parentElement.querySelector("textarea")||$("#deX")||$("#seX")||$("#bX");if(!X)continue;
  const sel=tb.querySelector('select[title="Insertar una plantilla"]');if(sel)sel.remove();if(tb.querySelector(".bPl"))continue;
  tb.insertAdjacentHTML("beforeend",'<button type="button" class="b s bPl" title="Insertar una plantilla">📋</button>');tb.querySelector(".bPl").onclick=()=>{const r=tb.querySelector(".bPl").getBoundingClientRect();menuPl(X,r.left,r.bottom+4)}}}
new MutationObserver(()=>{if(document.querySelector("#dlg[open] #dlgB .tb"))botonesPl()}).observe(document.documentElement,{childList:true,subtree:true});

window.addEventListener("load",()=>{
  // Diario: ✨ en la vista Día y 🖼 Galería como pestaña
  const vd=window.vDiario;if(typeof vd==="function")window.vDiario=function(){if(TD.vista==="galeria"){$("#view").innerHTML=vGaleria();bindGaleria();return}const r=vd.apply(this,arguments);
    try{if(TD.vista==="dia")ponerRecuerdos($("#view"),TD.fecha,{titulo:TD.fecha===hoyISO()?"Un día como hoy":"Este día en otros años"})}catch(e){console.warn(e)}return r};
  const tD=$("#tabsD");if(tD&&!tD.querySelector('[data-tv="galeria"]')){const b=document.createElement("button");b.dataset.tv="galeria";b.textContent="🖼 Galería";const ref=tD.querySelector('[data-tv="fichas"]');ref?ref.before(b):tD.append(b)}
  // Inicio: ✨ debajo de las notas de hoy
  const vi=window.vInicioG;if(typeof vi==="function")window.vInicioG=function(){const r=vi.apply(this,arguments);try{const a=$("#iVerDia");const col=a&&a.closest(".card")&&a.closest(".card").parentElement;if(col)ponerRecuerdos(col,hoyISO())}catch(e){console.warn(e)}return r};
  // /plantilla al escribir
  const is=window.itemsSlash;if(typeof is==="function")window.itemsSlash=function(q){const r=is.apply(this,arguments);const n=normK(q||"");
    if(!n||!(normK("plantilla").startsWith(n)||n.startsWith("plan")||plantillas().some(p=>normK(p.nombre).includes(n))))return r;const para=AT&&AT.el?paraDe(AT.el):"diario";
    const P=plantillas().filter(p=>p.para===para&&(normK("plantilla "+p.nombre).includes(n)||"plantilla".startsWith(n))).map(p=>({g:"Plantillas",ico:"📋",t:p.nombre,sub:"/plantilla",cmd:["plantilla","📋",p.nombre,"","plantilla"],pl:p.id}));
    return[...r.filter(x=>!(x.cmd&&x.cmd[4]==="plantilla")),...P]};
  const ea=window.elegirAt;if(typeof ea==="function")window.elegirAt=function(i){const x=AT.items[i];if(x&&x.cmd&&x.cmd[4]==="plantilla"){const el=AT.el;reemplazarToken(el,"");cerrarAt();plJournal();const p=plantillas().find(z=>z.id===x.pl);if(p)insertaPl(el,p);else{const r=el.getBoundingClientRect();menuPl(el,r.left+10,r.top+30)}return}return ea.apply(this,arguments)};
});
