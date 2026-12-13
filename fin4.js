"use strict";
// Memphis · fin4
// 1) Hogar: 📍 lugar en las actividades (salidas, paseos, arreglos).
// 2) Finanzas › Movimientos: filtro por comercio (agrupando variantes: «JUAN VALDEZ CAFE 123» = «Juan Valdez») y por
//    categorías (varias a la vez), con el total del filtro: suma, compras, promedio por compra y por mes, y gráfica de 12 meses.
// 3) Vistas guardadas: un filtro con nombre que aparece en Finanzas › Inicio con su total del mes (y tope opcional).
// 4) Ventanas: en el PC el panel lateral se ensancha arrastrando su borde; «⤢» la amplía (también en el celular, a voluntad).

// ---------- comercios agrupados ----------
MIGRAR_EXTRA.push(st=>{const a=st.comAlias&&typeof st.comAlias==="object"?st.comAlias:{};const o={};for(const[k,v]of Object.entries(a))if(k&&v&&k!==v)o[String(k).slice(0,80)]=String(v).slice(0,80);st.comAlias=o;
  st.vistasFin=(Array.isArray(st.vistasFin)?st.vistasFin:[]).filter(v=>v&&v.id&&v.nombre).slice(0,40).map(v=>({id:String(v.id).slice(0,40),nombre:String(v.nombre).slice(0,60),q:String(v.q||"").slice(0,120),
    com:(Array.isArray(v.com)?v.com:[]).map(String).slice(0,40),cats:(Array.isArray(v.cats)?v.cats:[]).map(String).slice(0,40),tope:Math.max(0,Math.round(+v.tope||0))}))});
CONFIG_EXTRA.push("comAlias","vistasFin");
const COM_RUIDO=/\b(BOG|BOGOTA|BOGOTÁ|COL|COLOMBIA|SAS|S A S|LTDA|SA|S A|CIA|INC|SUC|SUCURSAL|CRA|CALLE|CL|KR|AV|AVENIDA|CC|C C|CENTRO COMERCIAL|MEDELLIN|CALI|COMPRA|PAGO|PSE|WWW|COM|CO)\b/g;
function claveCom(s){let t=String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toUpperCase().replace(/[*#_.\/\\-]/g," ").replace(/[^A-Z0-9 ]+/g," ").replace(/\b\d+\b/g," ").replace(COM_RUIDO," ").replace(/\s+/g," ").trim();
  if(!t)return"";const w=t.split(" ").filter(x=>x.length>1||/\d/.test(x));const k=(w.length>=2?w.slice(0,2):w).join("");return k.slice(0,40)}
const nomMov=m=>String(m.estab||m.desc||m.concepto||"").trim();
function grupoCom(m){let k=claveCom(nomMov(m));const A=(S&&S.comAlias)||{};for(let i=0;i<3&&A[k];i++)k=A[k];return k}
// lista de comercios: clave, nombre visible (el más usado), compras y total del último año
function gruposCom(){const h=hoyISO(),desde=restarDias(h,365),G=new Map();for(const m of S.mov||[]){const k=grupoCom(m);if(!k)continue;let g=G.get(k);if(!g){g={k,nombres:new Map(),n:0,tot:0};G.set(k,g)}
    const nm=nomMov(m);g.nombres.set(nm,(g.nombres.get(nm)||0)+1);if(m.fecha>=desde){const c=calc(m);if(c.gasto>0){g.n++;g.tot+=c.gasto}}}
  for(const g of G.values())g.nombre=[...g.nombres.entries()].sort((a,b)=>b[1]-a[1])[0][0];return[...G.values()].sort((a,b)=>b.tot-a.tot||a.nombre.localeCompare(b.nombre,"es"))}
const nombreGrupo=k=>{const g=gruposCom().find(x=>x.k===k);return g?g.nombre:k};
function categoriasMov(){const T=new Map();for(const m of S.mov||[]){const c=m.categoria||"Sin categoría";T.set(c,(T.get(c)||0)+Math.max(0,calc(m).gasto))}return[...T.entries()].sort((a,b)=>b[1]-a[1])}
const filtroExtraOn=()=>!!((F.com&&F.com.size)||(F.cats&&F.cats.size));
function pasaExtra(m){return(!F.com||!F.com.size||F.com.has(grupoCom(m)))&&(!F.cats||!F.cats.size||F.cats.has(m.categoria||"Sin categoría"))}

function elegirComercios(){const L=gruposCom(),sel=new Set(F.com||[]);
  dlg("🏪 Comercios",`<input id="ecQ" placeholder="Buscar: valdez, éxito, rappi…" style="width:100%" autocomplete="off"><p class="small muted" style="margin:6px 0">Se agrupan las variantes del mismo nombre. Marca uno o varios. Para juntar dos que deberían ser uno, márcalos y toca «🔗 Unir».</p><div id="ecL" class="eclista"></div>`,
    [["Limpiar","",()=>{F.com=new Set();cerrar();render()}],["🔗 Unir","",()=>{const K=[...sel];if(K.length<2){aviso("Marca al menos dos comercios para unirlos");return}const base=K[0];for(const k of K.slice(1))S.comAlias[k]=base;F.com=new Set([base]);changed();aviso(`🔗 Unidos como «${nombreGrupo(base)}»`);elegirComercios()}],
     ["Ver","p",()=>{F.com=new Set(sel);cerrar();render()}]]);
  const pinta=()=>{const q=normTxt($("#ecQ").value);$("#ecL").innerHTML=L.filter(g=>!q||normTxt(g.nombre).includes(q)||[...g.nombres.keys()].some(n=>normTxt(n).includes(q))).slice(0,150).map(g=>`<label class="ecit"><input type="checkbox" value="${esc(g.k)}" ${sel.has(g.k)?"checked":""}><span class="ecn">${esc(g.nombre)}${g.nombres.size>1?` <span class="small muted">+${g.nombres.size-1} variante${g.nombres.size>2?"s":""}</span>`:""}</span><span class="small muted ecv">${g.n} · ${fmt(g.tot)}</span></label>`).join("")||'<p class="small muted">Nada con ese nombre.</p>';
    $("#ecL").querySelectorAll("input").forEach(i=>i.onchange=()=>{i.checked?sel.add(i.value):sel.delete(i.value)})};
  $("#ecQ").oninput=pinta;pinta();setTimeout(()=>{const q=$("#ecQ");if(q&&innerWidth>=768)q.focus()},60)}
function elegirCategorias(){const L=categoriasMov(),sel=new Set(F.cats||[]);
  dlg("🏷️ Categorías",`<p class="small muted" style="margin:0 0 6px">Marca una o varias (por ejemplo Comida + Café).</p><div class="eclista">${L.map(([c,v])=>`<label class="ecit"><input type="checkbox" value="${esc(c)}" ${sel.has(c)?"checked":""}><span class="ecn">${icoCat(c)} ${esc(c)}</span><span class="small muted ecv">${fmt(v)}</span></label>`).join("")}</div>`,
    [["Limpiar","",()=>{F.cats=new Set();cerrar();render()}],["Ver","p",()=>{F.cats=new Set([...document.querySelectorAll("#dlgB .ecit input:checked")].map(i=>i.value));cerrar();render()}]])}
// gráfica de barras de los últimos 12 meses (SVG propio)
function barras12(L){const h=hoyISO(),M=[];for(let i=11;i>=0;i--){const d=new Date(+h.slice(0,4),+h.slice(5,7)-1-i,1);M.push(d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"))}
  const v=M.map(k=>L.filter(m=>m.fecha.startsWith(k)).reduce((a,m)=>a+Math.max(0,calc(m).gasto),0)),mx=Math.max(1,...v),W=12*22;
  return`<svg class="b12" viewBox="0 0 ${W} 60" preserveAspectRatio="none" role="img" aria-label="Gasto por mes, últimos 12 meses">${v.map((x,i)=>`<rect x="${i*22+3}" y="${52-Math.round(x/mx*48)}" width="16" height="${Math.max(1,Math.round(x/mx*48))}" rx="3"><title>${M[i]}: ${fmt(x)}</title></rect>`).join("")}</svg><div class="b12m small muted"><span>${M[0].slice(5)}/${M[0].slice(2,4)}</span><span>${M[11].slice(5)}/${M[11].slice(2,4)}</span></div>`}
function tarjetaFiltro(L){const g=L.filter(m=>calc(m).gasto>0),tot=g.reduce((a,m)=>a+calc(m).gasto,0),meses=new Set(g.map(m=>m.fecha.slice(0,7))).size||1;
  const sinPer=(S.mov||[]).filter(m=>pasaExtra(m)&&(!F.q||(m.desc+" "+m.estab+" "+m.concepto+" "+m.categoria+" "+m.nota).toLowerCase().includes(F.q.toLowerCase())));
  const tit=[...(F.com||[])].map(nombreGrupo).concat([...(F.cats||[])]).concat(F.q?[`«${F.q}»`]:[]).join(" · ")||"Filtro";
  return`<div class="card ftot"><div class="ih"><b>${esc(tit)}</b><span class="sp"></span><button class="b s" id="ftG">⭐ Guardar vista</button><button class="b s" id="ftX">✕ Limpiar</button></div>
    <div class="ftk"><div><span class="small muted">Total</span><b class="n">${fmt(tot)}</b></div><div><span class="small muted">Compras</span><b class="n">${g.length}</b></div><div><span class="small muted">Por compra</span><b class="n">${fmt(g.length?Math.round(tot/g.length):0)}</b></div><div><span class="small muted">Por mes</span><b class="n">${fmt(Math.round(tot/meses))}</b></div></div>
    ${barras12(sinPer)}</div>`}
function guardarVista(){const n=(prompt("Nombre de la vista (por ejemplo: ☕ Café, Comidas fuera)",[...(F.com||[])].map(nombreGrupo).concat([...(F.cats||[])]).join(" + ")||F.q||"")||"").trim();if(!n)return;
  (S.vistasFin=S.vistasFin||[]).push({id:uid(),nombre:n.slice(0,60),q:F.q||"",com:[...(F.com||[])],cats:[...(F.cats||[])],tope:0});changed();aviso(`⭐ «${n}» guardada: la ves en Finanzas › Inicio`);render()}
function movsVista(v){const q=String(v.q||"").toLowerCase(),C=new Set(v.com||[]),K=new Set(v.cats||[]);return(S.mov||[]).filter(m=>(!C.size||C.has(grupoCom(m)))&&(!K.size||K.has(m.categoria||"Sin categoría"))&&(!q||(m.desc+" "+m.estab+" "+m.concepto+" "+m.categoria+" "+m.nota).toLowerCase().includes(q)))}
function abrirVista(v){F.q=v.q||"";F.com=new Set(v.com||[]);F.cats=new Set(v.cats||[]);F.mes=hoyISO().slice(0,7);F.dia="";F.sem="";F.cuenta="";F.tipo="";F.est="";const b=document.querySelector('#tabs [data-t="mov"]');if(b)b.click();else render()}
function tarjetaVistas(){const V=S.vistasFin||[];if(!V.length)return"";const h=hoyISO(),mes=h.slice(0,7),prev=[1,2,3].map(i=>{const d=new Date(+h.slice(0,4),+h.slice(5,7)-1-i,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")});
  const fila=v=>{const L=movsVista(v),g=m=>Math.max(0,calc(m).gasto),act=L.filter(m=>m.fecha.startsWith(mes)).reduce((a,m)=>a+g(m),0),prom=L.filter(m=>prev.includes(m.fecha.slice(0,7))).reduce((a,m)=>a+g(m),0)/3,d=prom?Math.round((act-prom)/prom*100):null;
    return`<button type="button" class="vfila" data-vf="${esc(v.id)}"><span class="vn">${esc(v.nombre)}</span><span class="n vv">${fmt(act)}</span><span class="small ${d>0?"neg":"muted"}">${d===null?"":(d>0?"▲ ":"▼ ")+Math.abs(d)+" % vs. promedio"}</span>${v.tope?`<span class="vbar"><span style="width:${Math.min(100,Math.round(act/v.tope*100))}%" class="${act>v.tope?"pas":""}"></span></span>`:""}</button>`};
  return`<div class="card vistas"><div class="ih"><h2 style="margin:0">⭐ Mis vistas</h2><span class="sp"></span><button class="b s" id="vfE">Editar</button></div><div class="vlista">${V.map(fila).join("")}</div></div>`}
function editarVistas(){const V=S.vistasFin||[];dlg("⭐ Mis vistas",V.map((v,i)=>`<div class="filters vedit"><input data-vn="${i}" value="${esc(v.nombre)}" style="flex:1"><label class="small">Tope <input data-vt="${i}" type="number" inputmode="numeric" step="10000" min="0" value="${v.tope||""}" placeholder="—" style="width:110px"></label><button class="b s" data-vx="${i}">🗑</button></div>`).join("")||'<p class="small muted">Sin vistas.</p>',
  [["Cancelar","",cerrar],["Guardar","p",()=>{document.querySelectorAll("#dlgB [data-vn]").forEach(i=>{const v=V[+i.dataset.vn];if(v)v.nombre=i.value.trim()||v.nombre});document.querySelectorAll("#dlgB [data-vt]").forEach(i=>{const v=V[+i.dataset.vt];if(v)v.tope=Math.max(0,Math.round(+i.value||0))});changed();cerrar();render()}]]);
  document.querySelectorAll("#dlgB [data-vx]").forEach(b=>b.onclick=()=>{const i=+b.dataset.vx;if(!confirm(`¿Borrar la vista «${V[i].nombre}»?`))return;V.splice(i,1);changed();editarVistas()})}

// ---------- ventanas: ancho a voluntad ----------
const PANW_K="memphisPanW",AMPL_K="memphisAmpl";
function aplicarPanW(){let w=0;try{w=+localStorage.getItem(PANW_K)||0}catch(e){}if(w>=380)document.documentElement.style.setProperty("--panw",w+"px");else document.documentElement.style.removeProperty("--panw")}
function prepararVentana(){const d=$("#dlg");if(!d||!d.open)return;const hd=d.querySelector(".hd");if(hd&&!hd.querySelector("#dlgAmp")){hd.insertAdjacentHTML("beforeend",'<button type="button" class="b s" id="dlgAmp" title="Ampliar o reducir la ventana" aria-label="Ampliar la ventana">⤢</button>');
    $("#dlgAmp").onclick=()=>{const on=!d.classList.contains("ampl");d.classList.toggle("ampl",on);try{localStorage.setItem(AMPL_K,on?"1":"0")}catch(e){}}}
  let on=false;try{on=localStorage.getItem(AMPL_K)==="1"}catch(e){}d.classList.toggle("ampl",on);
  if(!d.querySelector(".panAsa")){const a=document.createElement("div");a.className="panAsa";a.title="Arrastra para cambiar el ancho";d.appendChild(a);
    a.addEventListener("pointerdown",ev=>{if(innerWidth<1100)return;ev.preventDefault();a.setPointerCapture(ev.pointerId);d.classList.remove("ampl");const mv=e=>{const w=Math.max(380,Math.min(innerWidth-120,innerWidth-e.clientX));document.documentElement.style.setProperty("--panw",w+"px")};
      const up=e=>{a.releasePointerCapture(ev.pointerId);a.removeEventListener("pointermove",mv);a.removeEventListener("pointerup",up);const w=parseInt(getComputedStyle(document.documentElement).getPropertyValue("--panw"))||0;try{if(w)localStorage.setItem(PANW_K,String(w))}catch(e2){}};
      a.addEventListener("pointermove",mv);a.addEventListener("pointerup",up)})}}

window.addEventListener("load",()=>{
  aplicarPanW();const d=$("#dlg");if(d)new MutationObserver(()=>{if(d.open)prepararVentana()}).observe(d,{attributes:true,attributeFilter:["open"]});
  // Movimientos: filtros y total
  const fi=window.filtrar;if(typeof fi==="function")window.filtrar=function(list){const L=fi.apply(this,arguments);return filtroExtraOn()?L.filter(pasaExtra):L};
  const vm=window.vMov;if(typeof vm==="function")window.vMov=function(){const r=vm.apply(this,arguments);try{const fl=$("#view .filters");if(fl&&!$("#fCom")){const nc=(F.com&&F.com.size)||0,nk=(F.cats&&F.cats.size)||0;
      fl.insertAdjacentHTML("beforeend",`<button type="button" class="b ${nc?"p":""}" id="fCom">🏪 ${nc?esc(nc===1?nombreGrupo([...F.com][0]):nc+" comercios"):"Comercio"}</button><button type="button" class="b ${nk?"p":""}" id="fCat">🏷️ ${nk?esc(nk===1?[...F.cats][0]:nk+" categorías"):"Categorías"}</button>`);
      $("#fCom").onclick=elegirComercios;$("#fCat").onclick=elegirCategorias;
      if(filtroExtraOn()||F.q){const L=filtrar(S.mov);fl.insertAdjacentHTML("afterend",tarjetaFiltro(L));$("#ftG").onclick=guardarVista;$("#ftX").onclick=()=>{F.com=new Set();F.cats=new Set();F.q="";render()}}}}catch(e){console.warn(e)}return r};
  // Finanzas › Inicio: vistas guardadas
  const vi=window.vInicio;if(typeof vi==="function")window.vInicio=function(){const r=vi.apply(this,arguments);try{const k=$("#view .kpis");if(k&&!$("#view .vistas")){const h=tarjetaVistas();if(h){const ref=$("#topCard")||k;ref.insertAdjacentHTML("afterend",h);
      document.querySelectorAll("#view [data-vf]").forEach(b=>b.onclick=()=>{const v=(S.vistasFin||[]).find(x=>x.id===b.dataset.vf);if(v)abrirVista(v)});$("#vfE").onclick=editarVistas}}}catch(e){console.warn(e)}return r};
  // Hogar: 📍 Aquí junto al lugar
  const eh=window.editarHo;if(typeof eh==="function")window.editarHo=function(){const r=eh.apply(this,arguments);try{if(typeof ponerBotonAqui==="function")ponerBotonAqui("#hoLug","lgAqH")}catch(e){}return r};
});
