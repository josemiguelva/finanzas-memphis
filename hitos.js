"use strict";
// Memphis · ⭐ IMPORTANTES (hitos): una marca que sirve en todo (Diario, Salud, Biblioteca, Finanzas).
// Se pone escribiendo «!!» al comienzo del título o del texto (opcional con su emoji: «!!🏆 Premio…»), con /hito,
// o con el botón ⭐ del editor. Nada se copia: la vista ⭐ Importantes reúne lo marcado y lleva al original.
const HITOS=[["x","⭐","Importante"],["logro","🏆","Logro"],["momento","🧒","Momento"],["salud","🩺","Salud mayor"],["casa","🏠","Casa"],["doc","📄","Documento"],["viaje","✈️","Viaje"],["familia","🎉","Familia"]];
const HIT_ICO=k=>(HITOS.find(h=>h[0]===k)||HITOS[0])[1],HIT_NOM=k=>(HITOS.find(h=>h[0]===k)||HITOS[0])[2];
const HIT_EMO=new Map([["🏆","logro"],["🥇","logro"],["🎓","logro"],["🧒","momento"],["👶","momento"],["🦷","momento"],["🩺","salud"],["🏥","salud"],["🏠","casa"],["📄","doc"],["✈️","viaje"],["✈","viaje"],["🎉","familia"],["💔","familia"],["⭐","x"]]);
const RE_BANG=/^\s*!!\s*(\p{Extended_Pictographic}️?)?\s*/u;
const HI={val:"",edId:"",tipo:""};
const LISTAS_HITO=[["diario","d"],["salud","s"],["biblio","b"],["mov","m"]];
// ---------------------------------------------------------------- «!!» en cualquier parte (también Telegram, correo, captura rápida)
function tipoBang(v){const m=String(v||"").match(RE_BANG);if(!m||!/^\s*!!/.test(v))return null;const em=m[1]?m[1].replace(/\uFE0F/g,""):"";const t=em?HIT_EMO.get(em)||HIT_EMO.get(m[1]):"",canon=t&&HITOS.some(h=>h[1].replace(/\uFE0F/g,"")===em);return{t:t||"x",resto:(em&&!canon?m[1]+" ":"")+String(v).slice(m[0].length)}}
function bangHito(x,campos){for(const c of campos){const b=typeof x[c]==="string"?tipoBang(x[c]):null;if(!b)continue;x[c]=b.resto;if(b.t!=="x"||!x.hito)x.hito=b.t;return true}return false}
function revisarBang(){let n=0;for(const [k] of LISTAS_HITO)for(const x of S[k]||[]){if(x._par||x.priv&&k==="biblio")continue;const C=k==="mov"?["concepto","nota"]:["titulo","texto"];
  const pre=[x[C[0]],x[C[1]]].some(v=>typeof v==="string"&&/^\s*!!/.test(v));if(pre&&bangHito(x,C)){x.editado=new Date().toISOString();n++}}return n}
// ---------------------------------------------------------------- lista de importantes
function todosHitos(){const L=[];
  for(const e of S.diario||[])if(e.hito&&!e._par&&!e.priv)L.push({k:"d",id:e.id,x:e,fecha:e.fecha,hora:e.hora||"",titulo:e.titulo||String(e.texto||"").split("\n")[0].slice(0,120),origen:"📓 Diario"});
  for(const r of S.salud||[])if(r.hito&&!r._par)L.push({k:"s",id:r.id,x:r,fecha:r.fecha,hora:r.hora||"",titulo:r.titulo||"Salud",origen:"🩺 Salud",pers:r.personas||[]});
  for(const b of S.biblio||[])if(b.hito&&!(typeof bloqB==="function"&&bloqB(b)))L.push({k:"b",id:b.id,x:b,fecha:String(b.creado||"").slice(0,10),hora:"",titulo:b.titulo||"(sin título)",origen:"📚 Biblioteca"});
  for(const m of S.mov||[])if(m.hito)L.push({k:"m",id:m.id,x:m,fecha:m.fecha,hora:m.hora||"",titulo:(m.concepto||m.estab||m.desc||"Movimiento")+" · "+fmt(Math.abs(m.valor)),origen:"💰 Finanzas"});
  return L.sort((a,b)=>(b.fecha+b.hora).localeCompare(a.fecha+a.hora))}
function personasDeHito(h){const t=(h.x.titulo||"")+" "+(h.x.texto||"")+" "+(h.x.nota||"");return[...new Set([...(h.pers||[]),...menciones(t).filter(m=>m.tipo==="persona").map(m=>m.nombre)])]}
const ATRH={d:"data-d",s:"data-s",b:"data-b",m:"data-m"};
function filaHito(h){const g=typeof galeria==="function"&&(h.x.adjuntos||[]).length?galeria(h.x,{chico:true}):"";
  return`<div class="hitr click" ${ATRH[h.k]}="${esc(h.id)}"><span class="hiti" title="${esc(HIT_NOM(h.x.hito))}">${HIT_ICO(h.x.hito)}</span><div style="flex:1;min-width:0"><div><b>${esc(h.titulo)}</b></div><div class="small muted">${esc(fechaLarga(h.fecha))}${h.hora?" · "+esc(h.hora):""} · ${h.origen}${personasDeHito(h).length?" · "+personasDeHito(h).map(p=>"@"+esc(p)).join(" "):""}</div>${g}</div></div>`}
const HV={tipo:"",per:""};
// ---------------------------------------------------------------- cuánto tiempo se ven en Inicio (ajuste general sincronizado)
// S.hitosIni = {dias: 0 (nunca) | 3 | 7 | 14 | 30, ocultos: ["d:<id>", …]} — no toca los registros; la ⭐ se conserva
CONFIG_EXTRA.push("hitosIni");
MIGRAR_EXTRA.push(st=>{const o=st.hitosIni&&typeof st.hitosIni==="object"?st.hitosIni:null;if(!o){delete st.hitosIni;return}
  st.hitosIni={dias:[0,3,7,14,30].includes(+o.dias)?+o.dias:7,ocultos:(Array.isArray(o.ocultos)?o.ocultos:[]).map(String).filter(x=>/^[dsbm]:[\w-]{3,40}$/.test(x)).slice(-500)}});
const hiCfg=()=>{const o=S&&S.hitosIni||{};return{dias:[0,3,7,14,30].includes(+o.dias)?+o.dias:7,ocultos:o.ocultos||[]}};
const HI_DIAS=[[3,"3 días"],[7,"7 días"],[14,"14 días"],[30,"30 días"],[0,"No mostrar en Inicio"]];
function hitosInicio(){const c=hiCfg();if(!c.dias)return[];const hoy=hoyISO(),d=n=>{const x=new Date(hoy+"T12:00:00");x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
  const desde=d(-c.dias),hasta=d(7),oc=new Set(c.ocultos);
  const T=todosHitos().filter(h=>h.fecha&&h.fecha>=desde&&h.fecha<=hasta&&!oc.has(h.k+":"+h.id));
  const fut=T.filter(h=>h.fecha>hoy).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora)),pas=T.filter(h=>h.fecha<=hoy);return[...fut,...pas].slice(0,5)}
function hiCfgHtml(){const c=hiCfg();return`<label>Mostrar en Inicio los importantes de<select id="hiDias">${HI_DIAS.map(([v,l])=>`<option value="${v}" ${c.dias===v?"selected":""}>${v?"los últimos "+l:l}</option>`).join("")}</select></label>
  <p class="small muted">Los que tienen fecha futura aparecen desde 7 días antes. Con ✕ en una fila lo quitas solo de Inicio; sigue marcado con ⭐ en Biblioteca › Importantes y en la línea de vida de cada persona.${c.ocultos.length?` Quitados de Inicio: ${c.ocultos.length} · <a href="#" id="hiReset">volver a mostrarlos</a>`:""}</p>`}
function hiCfgBind(despues){const s=$("#hiDias");if(s)s.onchange=()=>{S.hitosIni={...hiCfg(),dias:+s.value};changed();aviso("Listo");despues&&despues()};
  const rs=$("#hiReset");if(rs)rs.onclick=ev=>{ev.preventDefault();S.hitosIni={...hiCfg(),ocultos:[]};changed();aviso("Se vuelven a mostrar");despues&&despues()}}
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-hix]");if(!b)return;ev.preventDefault();ev.stopPropagation();const k=b.dataset.hix,c=hiCfg();
  S.hitosIni={...c,ocultos:[...new Set([...c.ocultos,k])]};changed();render();deshacer("Quitado de Inicio (sigue marcado con ⭐)",()=>{const c2=hiCfg();S.hitosIni={...c2,ocultos:c2.ocultos.filter(x=>x!==k)};changed();render()})},true);
function vImportantes(){const T=todosHitos(),pers=[...new Set(T.flatMap(personasDeHito))].sort((a,b)=>a.localeCompare(b,"es"));
  const L=T.filter(h=>(!HV.tipo||h.x.hito===HV.tipo)&&(!HV.per||personasDeHito(h).some(p=>claveF(p)===claveF(HV.per))));const Y=new Map();for(const h of L){const y=h.fecha.slice(0,4);if(!Y.has(y))Y.set(y,[]);Y.get(y).push(h)}
  return`<div class="card"><div class="ih"><h2 style="margin:0">⭐ Importantes <span class="small muted">${T.length}</span></h2></div>
   <p class="small muted">Lo que marcaste como importante en cualquier parte: escribe <b>!!</b> al comienzo (o <b>/hito</b>) o toca ⭐ en el editor. Cada cosa sigue en su lugar; aquí solo se reúnen.</p>
   <div class="chips">${[["","Todos"],...HITOS.map(h=>[h[0],h[1]+" "+h[2]])].map(([k,n])=>`<button class="fchip ${HV.tipo===k?"on":""}" data-hvt="${k}">${n} <span class="muted">${k?T.filter(h=>h.x.hito===k).length:""}</span></button>`).join("")}</div>
   ${pers.length?`<div class="filters" style="margin-top:6px"><select id="hvP"><option value="">👥 Todas las personas</option>${pers.map(p=>`<option ${claveF(p)===claveF(HV.per)?"selected":""}>${esc(p)}</option>`).join("")}</select></div>`:""}</div>
   ${[...Y.entries()].map(([y,H])=>`<div class="card"><h2>${esc(y)} <span class="small muted">${H.length}</span></h2>${H.map(filaHito).join("")}</div>`).join("")||'<div class="card"><p class="muted">Aún no hay nada marcado. Prueba escribiendo una nota que empiece con «!! » o con «/hito».</p></div>'}`}
function bindImportantes(){const v=$("#view");v.querySelectorAll("[data-hvt]").forEach(b=>b.onclick=()=>{HV.tipo=b.dataset.hvt;render()});const p=$("#hvP");if(p)p.onchange=()=>{HV.per=p.value;render()};if(typeof bindItems==="function")bindItems(v)}
// ---------------------------------------------------------------- botón ⭐ en los editores
function botonHito(){return`<button type="button" class="mkb hib ${HI.val?"on":"off"}" id="hiB" title="${HI.val?HIT_NOM(HI.val)+" · toca para cambiar":"Marcar como importante"}">${HI.val?HIT_ICO(HI.val):"☆"}</button>`}
function ponerBotonHito(){const h=$("#dlgH");if(!h)return;let s=$("#hiBar");if(s)s.remove();h.insertAdjacentHTML("beforeend",`<span id="hiBar" class="mkbar">${botonHito()}</span>`);
  $("#hiB").onclick=ev=>{const r=ev.currentTarget.getBoundingClientRect();abrirMenu([...HITOS.map(([k,i,n])=>[i,n+(HI.val===k?" ✓":""),()=>{HI.val=k;ponerBotonHito()}]),...(HI.val?["—",["✕","No es importante",()=>{HI.val="";ponerBotonHito()}]]:[])],r.left,r.bottom+4,"⭐ Importante")}}
function aplicaHitoA(x){if(!x)return;const nuevo=HI.val||undefined;if((x.hito||undefined)!==nuevo){if(nuevo)x.hito=nuevo;else delete x.hito;return true}return false}
window.addEventListener("load",()=>{
  // «!!» se revisa en cada guardado
  const ch=window.changed;if(typeof ch==="function")window.changed=function(){try{if(S)revisarBang()}catch(e){}return ch.apply(this,arguments)};
  // Diario
  const ed=window.editarD;if(typeof ed==="function")window.editarD=function(id){const r=ed.apply(this,arguments);const e0=id?(S.diario||[]).find(x=>x.id===id):null;if(e0&&e0._par)return r;HI.val=(e0&&e0.hito)||"";ponerBotonHito();return r};
  // el editor guarda una copia: «No es importante» también debe quitar la marca del registro guardado
  const gd=window.guardarD;if(typeof gd==="function")window.guardarD=function(e){const conBar=!!$("#hiBar");if(conBar&&e){bangHito(e,["titulo","texto"])&&(HI.val=e.hito);if(HI.val)e.hito=HI.val;else delete e.hito}
    const r=gd.apply(this,arguments);if(conBar&&e&&e.id&&!HI.val){const real=(S.diario||[]).find(x=>x.id===e.id);if(real&&real.hito){delete real.hito;real.editado=new Date().toISOString();changed()}}return r};
  // Biblioteca
  const eb=window.editarB;if(typeof eb==="function")window.editarB=function(id){const r=eb.apply(this,arguments);const x0=id?(S.biblio||[]).find(y=>y.id===id):null;HI.val=(x0&&x0.hito)||"";if($("#bT"))ponerBotonHito();return r};
  const gb=window.guardarB;if(typeof gb==="function")window.guardarB=function(x,x0){if($("#hiBar")&&x){if(HI.val)x.hito=HI.val;else{delete x.hito;if(x0){const real=(S.biblio||[]).find(y=>y.id===x0.id);if(real)delete real.hito}}}return gb.apply(this,arguments)};
  // Salud y movimientos: se aplica al registro guardado
  const es=window.editarS;if(typeof es==="function")window.editarS=function(id){const r=es.apply(this,arguments);if(String(id||"").startsWith("par_"))return r;const r0=id?(S.salud||[]).find(x=>x.id===id):null;HI.val=(r0&&r0.hito)||"";HI.edId=r0?r0.id:"";HI.tipo="s";if($("#seX"))ponerBotonHito();return r};
  const em=window.editar;if(typeof em==="function")window.editar=function(id){const r=em.apply(this,arguments);const m0=id?(S.mov||[]).find(x=>x.id===id):null;HI.val=(m0&&m0.hito)||"";HI.edId=m0?m0.id:"";HI.tipo="m";if($("#eT"))ponerBotonHito();return r};
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#dlgF button.p");if(!b||!$("#hiBar")||$("#deX")||$("#bT"))return;const enS=!!$("#seX"),enM=!!$("#eT");if(!enS&&!enM)return;
    const L0=enS?S.salud||[]:S.mov||[],antes=new Set(L0.map(x=>x.id)),id0=HI.edId;let val=HI.val;for(const i of document.querySelectorAll("#dlgB input,#dlgB textarea")){const b=tipoBang(i.value);if(b){val=b.t;break}}let n=0;
    const go=()=>{const L=enS?S.salud||[]:S.mov||[],x=id0?L.find(y=>y.id===id0):L.find(y=>!antes.has(y.id));if(!x){if(++n<20)setTimeout(go,100);return}const nuevo=val||undefined;if((x.hito||undefined)!==nuevo){if(nuevo)x.hito=nuevo;else delete x.hito;x.editado=new Date().toISOString();changed();render()}};setTimeout(go,60)},true);
  const dl=window.dlg;if(typeof dl==="function")window.dlg=function(){const s=$("#hiBar");if(s)s.remove();return dl.apply(this,arguments)};
  // /hito
  if(typeof CMD!=="undefined")CMD.push(["hito","⭐","Hito / importante","","hito"]);
  const is=window.itemsSlash;if(typeof is==="function")window.itemsSlash=function(q){const r=is.apply(this,arguments);const n=normK(q||"");if(!n||!("hito".startsWith(n)||n.startsWith("hit")||n.startsWith("imp")||HITOS.some(h=>normK(h[2]).startsWith(n))))return r;
    return[...HITOS.map(([k,i,nom])=>({g:"Importante",ico:i,t:nom,sub:"/hito",cmd:["hito",i,nom,"","hito"],hito:k})),...r.filter(x=>!(x.cmd&&x.cmd[4]==="hito"))]};
  const ea=window.elegirAt;if(typeof ea==="function")window.elegirAt=function(i){const x=AT.items[i];if(x&&x.cmd&&x.cmd[4]==="hito"){const el=AT.el;reemplazarToken(el,"");cerrarAt();const k=x.hito||"x";
      if($("#hiBar")&&el&&el.closest&&el.closest("#dlg")){HI.val=k;ponerBotonHito();aviso(HIT_ICO(k)+" "+HIT_NOM(k))}
      else if(el){el.value="!!"+(k==="x"?"":HIT_ICO(k))+" "+el.value.replace(/^\s+/,"");el.dispatchEvent(new Event("input",{bubbles:true}));el.focus()}return}return ea.apply(this,arguments)};
  // menú contextual (clic derecho / mantener presionado)
  for(const [fn,lst] of [["accionesD","diario"],["accionesS","salud"],["accionesB","biblio"],["accionesM","mov"]]){const o=window[fn];if(typeof o!=="function")continue;window[fn]=function(x){const A=o.apply(this,arguments);if(!x||x._par)return A;
    A.splice(Math.min(2,A.length),0,["⭐",x.hito?"Importante: "+HIT_NOM(x.hito)+" (cambiar)":"Marcar como importante",()=>{const r=document.querySelector(".ctxm")||document.body;const b=r.getBoundingClientRect();
      setTimeout(()=>abrirMenu([...HITOS.map(([k,i,n])=>[i,n,()=>{x.hito=k;x.editado=new Date().toISOString();changed();render()}]),...(x.hito?["—",["✕","No es importante",()=>{delete x.hito;x.editado=new Date().toISOString();changed();render()}]]:[])],b.left+20,b.top+20,"⭐ Importante"),30)}]);return A}}
  // tarjetas: el ícono del hito
  const ti=window.tarjetaItem;if(typeof ti==="function")window.tarjetaItem=function(x){let h=ti.apply(this,arguments);const e=x&&(x.e||x.r||x.m);if(e&&e.hito)h=h.replace(/^(<div[^>]*>)/,`$1<span class="hiti" title="${esc(HIT_NOM(e.hito))}">${HIT_ICO(e.hito)}</span> `);return h};
  const tb=window.tarjetaB;if(typeof tb==="function")window.tarjetaB=function(x){let h=tb.apply(this,arguments);if(x&&x.hito)h=h.replace(/(<b[^>]*>)/,`<span class="hiti">${HIT_ICO(x.hito)}</span> $1`);return h};
  const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);try{const s=$("#ajs-otros");if(s&&S&&!$("#hiCfgCard")){s.hidden=false;
    s.insertAdjacentHTML("beforeend",`<div class="card" id="hiCfgCard"><h2>⭐ Importantes en Inicio</h2><div id="hiCfgIn">${hiCfgHtml()}</div></div>`);const re=()=>{const x=$("#hiCfgIn");if(x){x.innerHTML=hiCfgHtml();hiCfgBind(re)}};hiCfgBind(re)}}catch(e){console.error(e)}return r};
  // Biblioteca › ⭐ Importantes
  const nb=$("#tabsB");if(nb&&!nb.querySelector('[data-tb="importantes"]')){const b=document.createElement("button");b.dataset.tb="importantes";b.textContent="⭐ Importantes";const r=nb.querySelector('[data-tb="leer"]');r?r.after(b):nb.append(b)}
  const vb=window.vBiblio;if(typeof vb==="function")window.vBiblio=function(){if(TB.vista==="importantes"){if(typeof syncTabsB==="function")syncTabsB();$("#view").innerHTML=vImportantes();bindImportantes();return}return vb.apply(this,arguments)};
  // Inicio: ⭐ recientes
  const vi=window.vInicioG;if(typeof vi==="function")window.vInicioG=function(){const r=vi.apply(this,arguments);try{const T=hitosInicio(),a=$("#iVerDia"),col=a&&a.closest(".card")&&a.closest(".card").parentElement;
    if(T.length&&col){const d=document.createElement("div");d.innerHTML=`<div class="card hiCard"><div class="ih"><h2 style="margin:0">⭐ Importantes</h2><span class="sp"></span><a href="#" class="small" id="hiAj" title="Cuánto tiempo se ven aquí">⚙</a> <a href="#" class="small" id="hiTodos">Ver todos ›</a></div>${T.map(h=>filaHito(h).replace(/<\/div>$/,`<button type="button" class="b s hix" data-hix="${esc(h.k+":"+h.id)}" title="Quitar de Inicio (sigue marcado con ⭐)" aria-label="Quitar de Inicio">✕</button></div>`)).join("")}</div>`;const c=d.firstElementChild;col.appendChild(c);if(typeof bindItems==="function")bindItems(c);
      $("#hiAj").onclick=ev=>{ev.preventDefault();dlg("⭐ Importantes en Inicio",hiCfgHtml(),[["Listo","p",()=>{cerrar();render()}]]);hiCfgBind(()=>{cerrar();render()})};
      $("#hiTodos").onclick=ev=>{ev.preventDefault();TB.vista="importantes";irModulo("bib")}}}catch(e){console.warn(e)}return r};
  // Ficha de una persona o tema: ⭐ línea de vida
  const vd=window.vDiario;if(typeof vd==="function")window.vDiario=function(){const r=vd.apply(this,arguments);try{if(TD.vista==="fichas"&&TD.ficha){const f=(S.fichas||[]).find(x=>x.id===TD.ficha);if(f){
      const T=todosHitos().filter(h=>f.tipo==="persona"?personasDeHito(h).some(p=>claveF(p)===claveF(f.nombre)):menciones((h.x.titulo||"")+" "+(h.x.texto||"")).some(m=>m.tipo==="tema"&&claveF(m.nombre)===claveF(f.nombre))||(h.x.etiquetas||[]).some(e=>claveF(e)===claveF(f.nombre)));
      if(T.length){const d=document.createElement("div");d.innerHTML=`<div class="card hiCard"><h2>⭐ Línea de vida · ${esc(f.nombre)} <span class="small muted">${T.length}</span></h2>${T.slice().reverse().map(filaHito).join("")}</div>`;const c=d.firstElementChild;const v=$("#view");const ref=v.querySelector(".card:nth-of-type(2)");ref?ref.after(c):v.appendChild(c);if(typeof bindItems==="function")bindItems(c)}}}}catch(e){console.warn(e)}return r};
});
