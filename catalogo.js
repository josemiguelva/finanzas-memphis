"use strict";
// Memphis · 🏪 CATÁLOGO DE COMERCIOS Y CATEGORÍAS, compartido con la pareja.
// Cada comercio tiene su nombre limpio, sus variantes como aparecen en el extracto y su categoría por defecto; cada
// categoría, su grupo. Al importar o anotar un movimiento, el catálogo decide comercio y categoría.
// Se comparte TODO con la pareja (cifrado con la llave de pareja, en /pareja/<pid>/catalogo.json) salvo lo marcado 🔒;
// un comercio cuya categoría es 🔒 (p. ej. Regalos) tampoco se comparte. Nunca viajan montos ni movimientos.
const CT={q:"",vista:"com",n:80};
const RE_CTID=/^[\w-]{3,60}$/;
MIGRAR_EXTRA.push(st=>{st.catalogo=(Array.isArray(st.catalogo)?st.catalogo:[]).filter(x=>x&&typeof x==="object"&&String(x.nombre||"").trim()).map(x=>{
  const o={id:RE_CTID.test(String(x.id||""))?String(x.id):uid(),k:x.k==="cat"?"cat":"com",nombre:String(x.nombre).trim().slice(0,120),creado:/^\d{4}-\d\d-\d\dT/.test(String(x.creado||""))?String(x.creado):new Date().toISOString(),editado:/^\d{4}-\d\d-\d\dT/.test(String(x.editado||""))?String(x.editado):""};
  if(o.k==="com"){o.categoria=String(x.categoria||"").trim().slice(0,80);o.alias=(Array.isArray(x.alias)?x.alias:[]).map(a=>String(a).trim().slice(0,120)).filter(Boolean).slice(0,40)}else o.grupo=String(x.grupo||"").trim().slice(0,80);
  if(x.priv===true)o.priv=true;if(x.por)o.por=String(x.por).slice(0,40);return o}).slice(0,5000)});
const huellaCt=x=>JSON.stringify([x.k,x.nombre,x.categoria||"",(x.alias||[]).join("|"),x.grupo||"",!!x.priv]);
LISTAS_EXTRA.push({k:"catalogo",base:"_baseCt",hf:huellaCt,ord:(a,b)=>a.creado.localeCompare(b.creado)});
// ---------------------------------------------------------------- búsqueda
const palCt=s=>" "+normK(s).replace(/[^a-z0-9ñ]+/g," ").trim()+" ";
let CTIX=null,CTIXv="";
function indiceCt(){const v=(S.catalogo||[]).length+"|"+(S.catalogo||[]).reduce((a,x)=>a+(x.editado||x.creado).length+x.nombre.length+(x.alias||[]).length,0)+"|"+(S.catalogo||[]).map(x=>x.editado||"").sort().pop();if(CTIX&&CTIXv===v)return CTIX;
  const P=[];for(const x of S.catalogo||[]){if(x.k!=="com")continue;for(const a of [x.nombre,...(x.alias||[])]){if(/^\/.+\/$/.test(a)){try{P.push({x,re:new RegExp(a.slice(1,-1),"i"),l:a.length})}catch(e){}}else{const p=palCt(a);if(p.trim().length>=2)P.push({x,p,l:p.length})}}}
  P.sort((a,b)=>b.l-a.l);CTIX=P;CTIXv=v;return P}
function comercioEnTexto(t){if(!t||!(S.catalogo||[]).length)return null;const s=palCt(t),raw=String(t);for(const q of indiceCt()){if(q.re?q.re.test(raw):s.includes(q.p))return q.x}return null}
function comercioPorNombre(n){const k=claveF(n||"");if(!k)return null;return(S.catalogo||[]).find(x=>x.k==="com"&&(claveF(x.nombre)===k||(x.alias||[]).some(a=>claveF(a)===k)))||null}
const catCt=n=>(S.catalogo||[]).find(x=>x.k==="cat"&&claveF(x.nombre)===claveF(n||""));
const ctCompartible=x=>!x.priv&&!(x.k==="com"&&x.categoria&&(catCt(x.categoria)||{}).priv);
function tocaCt(x){x.editado=new Date().toISOString();x.por=(typeof miNombreP==="function"&&S.pareja?miNombreP():"")||"";CTIX=null}
// ---------------------------------------------------------------- UI
function tarjetaCatalogo(){const L=(S.catalogo||[]).filter(x=>x.k===CT.vista),q=normK(CT.q),P=S.pareja&&S.pareja.estado==="activo"?S.pareja:null;
  const F=L.filter(x=>!q||normK(x.nombre+" "+(x.alias||[]).join(" ")+" "+(x.categoria||x.grupo||"")).includes(q)).sort((a,b)=>a.nombre.localeCompare(b.nombre,"es"));
  const nCom=(S.catalogo||[]).filter(x=>x.k==="com").length,nCat=(S.catalogo||[]).filter(x=>x.k==="cat").length,log=(P&&P.cat&&P.cat.log)||[];
  return`<div class="card" id="ctCard"><div class="ih"><h2 style="margin:0">🏪 Comercios y categorías</h2><span class="sp"></span><span class="small muted">${P?`🤝 compartido con ${esc(P.otro||"tu pareja")}`:"solo en este perfil"}</span></div>
   <p class="small muted">Al importar o anotar un movimiento, Memphis reconoce el comercio (también por sus variantes del extracto) y le pone su categoría. ${P?"Se comparte con tu pareja todo menos lo marcado 🔒; una categoría 🔒 (p. ej. Regalos) oculta también sus comercios. Nunca se comparten montos.":"Si emparejas con tu pareja, se comparte con ella (menos lo 🔒)."}</p>
   ${log.length?`<details class="small"><summary>🔔 Novedades de ${esc(P.otro||"tu pareja")} (${log.length})</summary>${log.slice(-15).reverse().map(l=>`<div>${esc(l.t.slice(0,10))} · ${esc(l.txt)}</div>`).join("")}<button class="b s" id="ctLogX">Marcar como vistas</button></details>`:""}
   <div class="filters"><div class="seg"><button data-ctv="com" class="${CT.vista==="com"?"on":""}">🏪 Comercios ${nCom}</button><button data-ctv="cat" class="${CT.vista==="cat"?"on":""}">🏷️ Categorías ${nCat}</button></div><input id="ctQ" placeholder="Buscar…" value="${esc(CT.q)}" style="flex:1;min-width:120px"></div>
   <div class="filters"><button class="b s p" id="ctN">+ ${CT.vista==="com"?"Comercio":"Categoría"}</button><button class="b s" id="ctLl" title="Crear el catálogo con los comercios y categorías que ya usas">✨ Llenar con mis movimientos</button><button class="b s" id="ctImp">📥 Importar</button><button class="b s" id="ctExp">📤 Exportar</button></div>
   <div id="ctL">${F.slice(0,CT.n).map(filaCt).join("")||'<p class="small muted">Nada todavía.</p>'}</div>${F.length>CT.n?`<button class="b s" id="ctMas">Ver más (${F.length-CT.n})</button>`:""}</div>`}
function filaCt(x){const comp=ctCompartible(x),porCat=!x.priv&&!comp;
  return`<div class="vrow ctr"><span style="flex:1;min-width:0"><b>${esc(x.nombre)}</b>${x.k==="com"&&(x.alias||[]).length?` <span class="small muted">· ${x.alias.length} variante${x.alias.length>1?"s":""}</span>`:""}${x.por&&S.pareja&&x.por!==miNombreP()?` <span class="small muted">· ✏️ ${esc(x.por)}</span>`:""}</span>
   ${x.k==="com"?`<span class="chip">${icoCat(x.categoria||"")} ${esc(x.categoria||"sin categoría")}</span>`:`<span class="small muted">${esc(x.grupo||"")}</span>`}
   <button class="b s ctp" data-ctp="${esc(x.id)}" title="${x.priv?"Privado: no se comparte":porCat?"No se comparte porque su categoría es privada":"Se comparte con la pareja"}">${x.priv?"🔒":porCat?"🔒·":"🤝"}</button><button class="b s" data-cte="${esc(x.id)}">✏️</button></div>`}
function pintaCt(){const c=$("#ctCard");if(!c)return;c.outerHTML=tarjetaCatalogo();bindCt()}
function bindCt(){const c=$("#ctCard");if(!c)return;c.querySelectorAll("[data-ctv]").forEach(b=>b.onclick=()=>{CT.vista=b.dataset.ctv;CT.n=80;pintaCt()});
  const q=$("#ctQ");q.oninput=()=>{CT.q=q.value;clearTimeout(q._t);q._t=setTimeout(()=>{const p=q.selectionStart;pintaCt();const n=$("#ctQ");n.focus();try{n.setSelectionRange(p,p)}catch(e){}},250)};
  c.querySelectorAll("[data-ctp]").forEach(b=>b.onclick=()=>{const x=S.catalogo.find(y=>y.id===b.dataset.ctp);if(!x)return;if(x.priv)delete x.priv;else x.priv=true;tocaCt(x);changed();pintaCt()});
  c.querySelectorAll("[data-cte]").forEach(b=>b.onclick=()=>editarCt(b.dataset.cte));
  $("#ctN").onclick=()=>editarCt(null,CT.vista);$("#ctLl").onclick=llenarCt;$("#ctImp").onclick=importarCt;$("#ctExp").onclick=exportarCt;
  const m=$("#ctMas");if(m)m.onclick=()=>{CT.n+=200;pintaCt()};const lx=$("#ctLogX");if(lx)lx.onclick=()=>{S.pareja.cat.log=[];changed();pintaCt()}}
function catsConocidas(){return[...new Set([...(S.catalogo||[]).filter(x=>x.k==="cat").map(x=>x.nombre),...(S.mov||[]).map(m=>m.categoria).filter(Boolean)])].sort((a,b)=>a.localeCompare(b,"es"))}
function editarCt(id,k){const x=id?S.catalogo.find(y=>y.id===id):{k:k||"com",nombre:"",categoria:"",alias:[],grupo:""};if(!x)return;const com=x.k==="com";
  dlg(id?"✏️ "+x.nombre:com?"+ Comercio":"+ Categoría",`<label>Nombre</label><input id="ctNo" value="${esc(x.nombre)}" style="width:100%">
   ${com?`<label>Categoría</label><input id="ctCa" list="ctCaL" value="${esc(x.categoria||"")}" style="width:100%"><datalist id="ctCaL">${catsConocidas().map(c=>`<option>${esc(c)}</option>`).join("")}</datalist>
   <label>Cómo aparece en el extracto o en las facturas <span class="small muted">(una variante por línea; también sirve /expresión/)</span></label><textarea id="ctAl" rows="4" style="width:100%" placeholder="COLOMBIANA DE COMERCIO\nALKOSTO BOG">${esc((x.alias||[]).join("\n"))}</textarea>`
   :`<label>Grupo</label><input id="ctGr" list="ctGrL" value="${esc(x.grupo||"")}" style="width:100%"><datalist id="ctGrL">${[...new Set((S.catalogo||[]).filter(y=>y.k==="cat"&&y.grupo).map(y=>y.grupo))].map(g=>`<option>${esc(g)}</option>`).join("")}</datalist>`}
   <label class="small" style="margin-top:8px"><input type="checkbox" id="ctPr" ${x.priv?"checked":""}> 🔒 Privado: no compartir con mi pareja${com?"":" (tampoco los comercios de esta categoría)"}</label>
   ${id&&com?`<label class="small"><input type="checkbox" id="ctAp" checked> Poner esta categoría en mis movimientos de este comercio que no tengan</label>`:""}`,
   [...(id?[["🗑 Borrar","",()=>{if(!confirm("¿Borrar «"+x.nombre+"» del catálogo?"))return;S.catalogo=S.catalogo.filter(y=>y.id!==id);(S.eliminados=S.eliminados||[]).push({id,fecha:new Date().toISOString()});CTIX=null;changed();cerrar();pintaCt()}]]:[]),["Cancelar","",cerrar],["Guardar","p",()=>{
     const no=$("#ctNo").value.trim();if(!no){aviso("Escribe el nombre");return}const dup=(S.catalogo||[]).find(y=>y.k===x.k&&y.id!==x.id&&claveF(y.nombre)===claveF(no));if(dup&&!confirm("Ya existe «"+dup.nombre+"». ¿Guardar de todas formas?"))return;
     const y=id?x:{id:uid(),k:x.k,creado:new Date().toISOString()};y.nombre=no;if(com){y.categoria=$("#ctCa").value.trim();y.alias=[...new Set($("#ctAl").value.split(/\n/).map(s=>s.trim()).filter(s=>s&&claveF(s)!==claveF(no)))]}else y.grupo=$("#ctGr").value.trim();
     if($("#ctPr").checked)y.priv=true;else delete y.priv;tocaCt(y);if(!id)(S.catalogo=S.catalogo||[]).push(y);
     if(com&&y.categoria&&!catCt(y.categoria)){const c={id:uid(),k:"cat",nombre:y.categoria,grupo:"",creado:new Date().toISOString()};tocaCt(c);S.catalogo.push(c)}
     let n=0;if(com&&y.categoria&&$("#ctAp")&&$("#ctAp").checked){const ah=new Date().toISOString();for(const m of S.mov||[])if(!m.categoria&&calc(m).gasto&&(comercioPorNombre(m.estab)===y||(!m.estab&&comercioEnTexto(m.desc)===y))){m.categoria=y.categoria;if(!m.estab)m.estab=y.nombre;m.editado=ah;n++}}
     changed();cerrar();pintaCt();if(n)aviso(`${n} movimiento${n>1?"s":""} quedaron en ${y.categoria}`)}]])}
function fusionarCt(items,{sobrescribir}={}){let nuevos=0,act=0;const ah=new Date().toISOString();S.catalogo=S.catalogo||[];
  for(const it of items){if(!it||!String(it.nombre||"").trim())continue;const k=it.k==="cat"?"cat":"com",nom=String(it.nombre).trim();const ex=S.catalogo.find(y=>y.k===k&&claveF(y.nombre)===claveF(nom));
    if(ex){let c=false;if(k==="com"){const al=[...new Set([...(ex.alias||[]),...(it.alias||[])].filter(a=>claveF(a)!==claveF(ex.nombre)))];if(al.length!==(ex.alias||[]).length){ex.alias=al;c=true}if(it.categoria&&(sobrescribir||!ex.categoria)&&ex.categoria!==it.categoria){ex.categoria=it.categoria;c=true}}else if(it.grupo&&!ex.grupo){ex.grupo=it.grupo;c=true}
      if(it.priv&&!ex.priv){ex.priv=true;c=true}if(c){tocaCt(ex);act++}continue}
    const y={id:uid(),k,nombre:nom.slice(0,120),creado:ah};if(k==="com"){y.categoria=String(it.categoria||"").trim();y.alias=(it.alias||[]).map(String).filter(a=>a.trim()&&claveF(a)!==claveF(nom))}else y.grupo=String(it.grupo||"");if(it.priv)y.priv=true;tocaCt(y);S.catalogo.push(y);nuevos++}
  for(const x of S.catalogo.filter(x=>x.k==="com"&&x.categoria))if(!catCt(x.categoria)){const c={id:uid(),k:"cat",nombre:x.categoria,grupo:"",creado:ah};tocaCt(c);S.catalogo.push(c);nuevos++}
  CTIX=null;return{nuevos,act}}
function llenarCt(){const C={},R=[];for(const m of S.mov||[]){const e=(m.estab||"").trim();if(!e)continue;const k=claveF(e);C[k]=C[k]||{n:e,c:{}};if(m.categoria)C[k].c[m.categoria]=(C[k].c[m.categoria]||0)+1}
  const it=Object.values(C).map(x=>({k:"com",nombre:x.n,categoria:(Object.entries(x.c).sort((a,b)=>b[1]-a[1])[0]||[""])[0],alias:[]}));
  for(const r of S.reglas||[]){if(!r.estab||!r.patron)continue;const al=/^\/.*\/$/.test(r.patron)?(r.patron.slice(1,-1).split("|").every(a=>/^[\w ñÑáéíóúÁÉÍÓÚ.&'-]+$/.test(a))?r.patron.slice(1,-1).split("|"):[r.patron]):[r.patron];it.push({k:"com",nombre:r.estab,categoria:r.categoria||"",alias:al.map(a=>a.trim()).filter(Boolean)})}
  const r=fusionarCt(it);changed();pintaCt();aviso(`✨ ${r.nuevos} nuevos · ${r.act} actualizados`)}
function importarCt(){const i=document.createElement("input");i.type="file";i.onchange=async()=>{const f=i.files[0];if(!f)return;let items=[];const t=(await f.text()).replace(/^﻿/,"");
    try{if(/^\s*[\[{]/.test(t)){const d=JSON.parse(t);items=Array.isArray(d)?d:d.items||[]}else{const L=t.split(/\r?\n/).filter(l=>l.trim()),sep=(L[0].match(/;/g)||[]).length>(L[0].match(/,/g)||[]).length?";":",",cab=L[0].split(sep).map(normK);
        const ic=cab.findIndex(c=>/comercio|establec|nombre|empresa/.test(c)),ia=cab.findIndex(c=>/categ/.test(c)),iv=cab.findIndex(c=>/variante|alias|extracto/.test(c));
        for(const l of L.slice(1)){const c=l.split(sep).map(s=>s.trim().replace(/^"|"$/g,""));if(!c[ic<0?0:ic])continue;items.push({k:"com",nombre:c[ic<0?0:ic],categoria:ia>=0?c[ia]:"",alias:iv>=0&&c[iv]?c[iv].split("|"):[]})}}}
    catch(e){alert("No pude leer ese archivo: "+e.message);return}
    const sob=items.length&&confirm(`${items.length} elementos. ¿Cuando un comercio ya exista con otra categoría, uso la del archivo?\n\nAceptar = usar la del archivo · Cancelar = dejar la mía`);
    const r=fusionarCt(items,{sobrescribir:sob});changed();pintaCt();aviso(`📥 ${r.nuevos} nuevos · ${r.act} actualizados`)};i.click()}
function exportarCt(){const d={memphisCatalogo:1,items:(S.catalogo||[]).map(({id,creado,editado,por,...x})=>x)};const b=new Blob([JSON.stringify(d,null,1)],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="catalogo-memphis.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
// ---------------------------------------------------------------- sincronización con la pareja
async function ctCifrar(o){const k=await llavePar(),iv=crypto.getRandomValues(new Uint8Array(12));return JSON.stringify({v:1,iv:u8b64(iv),ct:u8b64(new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode(S.pareja.pid+"|catalogo")},k,enc.encode(JSON.stringify(o)))))})}
async function ctDescifrar(t){const o=JSON.parse(t),k=await llavePar();return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b64u8(o.iv),additionalData:enc.encode(S.pareja.pid+"|catalogo")},k,b64u8(o.ct))))}
async function syncCatalogo(){const P=S.pareja;if(!P||P.estado!=="activo")return false;P.cat=P.cat||{vistos:{},log:[]};P.cat.vistos=P.cat.vistos||{};P.cat.log=P.cat.log||[];const ruta=`/pareja/${P.pid}/catalogo.json`,yo=P.yo,mio=miNombreP();let cambio=false;S.catalogo=S.catalogo||[];
  const marca=x=>String(x.editado||x.creado||""),anota=t=>{P.cat.log.push({t:new Date().toISOString(),txt:t});P.cat.log=P.cat.log.slice(-60)};
  for(let intento=0;intento<3;intento++){let R={items:[],borr:[]},rev=null;const meta=await dbxMeta(ruta);if(meta){const d=await dbxDown(ruta);if(d){R=await ctDescifrar(dec.decode(d.bytes));rev=d.rev||meta.rev}}R.items=R.items||[];R.borr=R.borr||[];
    const ahora=new Date().toISOString(),borr=new Map(R.borr.map(b=>[b.id,b]));
    // 1) lo que el otro borró (no lo que solo volvió privado)
    for(const [id,b] of borr){if(b.por===yo||b.ret)continue;const i=S.catalogo.findIndex(x=>x.id===id);if(i>=0&&marca(S.catalogo[i])<=b.t&&!S.catalogo[i].priv){anota(`${b.quien||P.otro||"Tu pareja"} borró ${S.catalogo[i].nombre}`);S.catalogo.splice(i,1);(S.eliminados=S.eliminados||[]).push({id,fecha:ahora});cambio=true}delete P.cat.vistos[id]}
    // 2) lo nuevo o más reciente del otro
    for(const r of R.items){if(borr.has(r.id)&&!borr.get(r.id).ret&&borr.get(r.id).t>=marca(r))continue;let i=S.catalogo.findIndex(x=>x.id===r.id);if(i>=0&&S.catalogo[i].priv)continue;
      if(i<0){const j=S.catalogo.findIndex(x=>x.k===r.k&&claveF(x.nombre)===claveF(r.nombre));
        if(j>=0){const x=S.catalogo[j];if(x.priv)continue;const [gana,pierde]=r.id<x.id?[structuredClone(r),x]:[x,r];if(gana.k==="com")gana.alias=[...new Set([...(gana.alias||[]),...(pierde.alias||[])].filter(a=>claveF(a)!==claveF(gana.nombre)))];
          const nuevo=marca(r)>marca(x)?r:x;if(gana.k==="com"&&nuevo.categoria)gana.categoria=nuevo.categoria;gana.editado=ahora;S.catalogo[j]=gana;if(pierde.id!==gana.id){R.borr.push({id:pierde.id,t:ahora,por:yo});borr.set(pierde.id,{t:ahora,por:yo})}cambio=true;continue}
        if(r.id in P.cat.vistos&&marca(r)<=P.cat.vistos[r.id])continue; // lo borré yo
        S.catalogo.push(structuredClone(r));P.cat.vistos[r.id]=marca(r);cambio=true;anota(`${r.por||P.otro||"Tu pareja"} añadió ${r.k==="com"?"el comercio":"la categoría"} ${r.nombre}${r.k==="com"&&r.categoria?" → "+r.categoria:""}`);continue}
      const x=S.catalogo[i];if(marca(r)>marca(x)){if(r.k==="com"&&(r.categoria||"")!==(x.categoria||""))anota(`${r.por||P.otro||"Tu pareja"} cambió ${r.nombre}: ${x.categoria||"sin categoría"} → ${r.categoria||"sin categoría"}`);else if(r.nombre!==x.nombre)anota(`${r.por||P.otro||"Tu pareja"} renombró ${x.nombre} → ${r.nombre}`);S.catalogo[i]=structuredClone(r);P.cat.vistos[r.id]=marca(r);cambio=true}}
    // 3) lo que yo borré o volví privado
    for(const id of Object.keys(P.cat.vistos)){const x=S.catalogo.find(y=>y.id===id);if(!x){if(!borr.has(id))R.borr.push({id,t:ahora,por:yo,quien:mio});delete P.cat.vistos[id]}}
    // 4) lo que sube
    const out={items:[],borr:R.borr.filter(b=>b.t>new Date(Date.now()-365*864e5).toISOString()).slice(-5000)};
    for(const x of S.catalogo){if(!ctCompartible(x)){if(x.id in P.cat.vistos){out.borr.push({id:x.id,t:ahora,por:yo,ret:true});delete P.cat.vistos[x.id]}continue}const {_par,...lim}=x;out.items.push(lim);P.cat.vistos[x.id]=marca(x)}
    const vivo=new Map(out.items.map(x=>[x.id,marca(x)]));out.borr=out.borr.filter(b=>{const t=vivo.get(b.id);return t==null||t<=b.t});
    const firma=o=>JSON.stringify([o.items.map(x=>x.id+marca(x)+(x.priv?1:0)).sort(),o.borr.length]);if(firma(R)===firma(out)&&meta)break;
    try{await dbxUp(ruta,await ctCifrar(out),rev?{".tag":"update",update:rev}:{".tag":"add"});break}catch(e){if(e.message==="DBX_409"&&intento<2)continue;throw e}}
  if(cambio){CTIX=null;changed();const n=P.cat.log.length;if(n&&!document.querySelector("dialog[open]")){if($("#ctCard"))pintaCt()}}return cambio}
// ---------------------------------------------------------------- enganches
window.addEventListener("load",()=>{
  const rg=window.regla;if(typeof rg==="function")window.regla=function(desc){const o=rg.apply(this,arguments);if(o&&o.tipo&&!/^(Gasto débito|Compra TC)$/.test(o.tipo))return o; // reglas del banco (pagos, intereses, transferencias) mandan
    const c=comercioEnTexto(desc);if(!c)return o;return{id:"ct:"+c.id,patron:"",tipo:(o&&o.tipo)||"Gasto débito",categoria:c.categoria||(o&&o.categoria)||"",estab:c.nombre,propia:true,catalogo:true}};
  const ca=window.catAuto;if(typeof ca==="function")window.catAuto=function(estab,desc){const c=comercioPorNombre(estab)||comercioEnTexto(estab);if(c&&c.categoria)return c.categoria;return ca.apply(this,arguments)};
  const co=window.comercios;if(typeof co==="function")window.comercios=function(){const L=co.apply(this,arguments),k=new Set(L.map(claveF));for(const x of S.catalogo||[])if(x.k==="com"&&!k.has(claveF(x.nombre))){L.push(x.nombre);k.add(claveF(x.nombre))}return L};
  const nc=window.normalizarComercio;if(typeof nc==="function")window.normalizarComercio=function(v){const c=comercioPorNombre(v);if(c)return c.nombre;return nc.apply(this,arguments)};
  const ed=window.editar;if(typeof ed==="function")window.editar=function(){const r=ed.apply(this,arguments);try{const dl=$("#lCa");if(dl){const ya=new Set([...dl.options].map(o=>claveF(o.value)));for(const c of (S.catalogo||[]).filter(x=>x.k==="cat"))if(!ya.has(claveF(c.nombre)))dl.insertAdjacentHTML("beforeend",`<option>${esc(c.nombre)}</option>`)}}catch(e){}return r};
  const vr=window.vReglas;if(typeof vr==="function")window.vReglas=function(){const r=vr.apply(this,arguments);const v=$("#view");if(v&&!$("#ctCard")){v.insertAdjacentHTML("afterbegin",tarjetaCatalogo());bindCt()}return r};
});
if(typeof syncPar==="function"){const _spCt=syncPar;syncPar=async function(forzar){await _spCt(forzar);const P=S&&S.pareja;if(!P||P.estado!=="activo"||PAR.ocupadoCt)return;if(!forzar&&Date.now()-(PAR.ultCt||0)<90e3)return;PAR.ocupadoCt=true;PAR.ultCt=Date.now();try{await syncCatalogo()}catch(e){P.error=String(e.message||e).slice(0,200)}finally{PAR.ocupadoCt=false}}}
// acceso también desde ⚙️ Ajustes › Conexiones
window.addEventListener("load",()=>{const ra=window.reorganizarAjustes;if(typeof ra==="function")window.reorganizarAjustes=function(){const r=ra.apply(this,arguments);const s=$("#ajs-con")||$("#ajs-datos");
  if(s&&S&&!$("#ajCat")){s.insertAdjacentHTML("afterbegin",`<div class="card" id="ajCat"><h2>🏪 Comercios y categorías</h2><p class="small">Catálogo que reconoce comercios y les pone categoría; se comparte con tu pareja (menos lo 🔒). ${(S.catalogo||[]).filter(x=>x.k==="com").length} comercios.</p><div class="filters"><button class="b s p" id="ajCatAbrir">Abrir catálogo</button><button class="b s" id="ajCatImp">📥 Importar catálogo (.json)</button></div></div>`);
    $("#ajCatAbrir").onclick=()=>{if(typeof cerrarSiAbierto==="function")cerrarSiAbierto();irModulo("fin");TAB="reg";document.querySelectorAll("#tabs button").forEach(b=>b.classList.toggle("on",b.dataset.t==="reg"));render();setTimeout(()=>{const c=$("#ctCard");if(c)c.scrollIntoView({block:"start"})},100)};$("#ajCatImp").onclick=importarCt}return r}});
