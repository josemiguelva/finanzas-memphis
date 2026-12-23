"use strict";
// =====================================================================================================
// Memphis · ✈️ VIAJES 3 (dic 2026). Mejoras SIN cambios de datos: todo se calcula de lo que ya existe
// (planes, gastos compartidos, notas del Diario en las fechas del plan, movimientos de Finanzas) o se guarda
// con campos existentes (notas del Diario, adjuntos de tipo enlace, ítems del plan).
//  · Modo solo: sin personas, «Saldos» se vuelve «Presupuesto» (asignado vs. gastado, promedio diario, aviso).
//  · ⋯ del plan: copiar resumen para WhatsApp, exportar CSV, descargar fotos (.zip), enlace de álbum (Google Fotos,
//    OneDrive…), crear el evento en la agenda.
//  · Saldos: «Por persona y categoría» plegado (la categoría sale del movimiento de Finanzas ligado).
//  · Plan: cada actividad se pasa a tu agenda con un toque; «Para llevar» se envía a tus tareas; lugares del plan
//    (de tus notas y de la ubicación de las fotos) con enlace al mapa y «añadir al itinerario».
//  · Desde un evento del Diario: «Crear plan de gastos» con su nombre, fechas y lugar.
// =====================================================================================================
const V3={};
const v3Solo=g=>!(g.personas||[]).length;
const v3Dias=g=>{const [d,h]=rangoG(g);return Math.max(1,Math.round((new Date(h+"T12:00:00")-new Date(d+"T12:00:00"))/864e5)+1)};
function v3Cat(x){const m=x.movId&&(S.mov||[]).find(y=>y.id===x.movId);return(m&&m.categoria)||"Sin categoría"}
function v3Barras(L,g){const max=Math.max(1,...L.map(x=>x[1]));return L.map(([k,v])=>`<div class="v3b"><span class="v3bl">${esc(k)}</span><span class="v3bb"><i style="width:${Math.round(v/max*100)}%"></i></span><b>${viM(v,g)}</b></div>`).join("")}
// ---------------------------------------------------------------- modo solo: presupuesto
function v3Presupuesto(g){const t=totalGrupo(g.id),dias=v3Dias(g),[d,h]=rangoG(g),hoy=hoyISO(),pas=hoy<d?0:hoy>h?dias:Math.round((new Date(hoy+"T12:00:00")-new Date(d+"T12:00:00"))/864e5)+1,
    p=g.presupuesto||0,pct=p?Math.round(t/p*100):0,rest=p-t,quedan=Math.max(0,dias-pas);
  const cat={};for(const x of gastosDe(g.id))if(x.tipo==="gasto")cat[v3Cat(x)]=(cat[v3Cat(x)]||0)+x.monto;
  return`<div class="card"><h2>📊 Presupuesto del ${esc(VI_TIPOS[g.tipo][1].toLowerCase())}</h2>
    ${p?`<div class="kpis"><div class="kpi"><div class="l">Presupuesto</div><div class="v">${viM(p,g)}</div></div><div class="kpi"><div class="l">Gastado</div><div class="v">${viM(t,g)}</div></div><div class="kpi"><div class="l">${rest>=0?"Te queda":"Te pasaste"}</div><div class="v ${rest<0?"neg":""}">${viM(Math.abs(rest),g)}</div></div></div>
      <div class="barra"><span style="width:${Math.min(100,pct)}%;background:${pct>=100?"var(--bad)":pct>=80?"var(--warn)":"var(--ok)"}"></span></div>
      ${pct>=80?`<p class="small ${pct>=100?"neg":""}" style="margin-top:6px">${pct>=100?"⚠️ Ya superaste el presupuesto.":"⚠️ Vas en el "+pct+" % del presupuesto."}</p>`:""}`
      :`<p class="small muted">Sin presupuesto. Ponlo en ✏️ Editar › Presupuesto y moneda para ver cuánto te queda.</p><div class="kpis"><div class="kpi"><div class="l">Gastado</div><div class="v">${viM(t,g)}</div></div></div>`}
    <div class="small" style="margin-top:8px">${dias} día${dias>1?"s":""} · promedio gastado ${viM(t/Math.max(1,pas||dias),g)}/día${p&&quedan&&rest>0?` · puedes gastar ${viM(rest/quedan,g)}/día los ${quedan} días que faltan`:""}</div></div>
    ${Object.keys(cat).length?`<details class="card v3det"><summary><b>Por categoría</b></summary>${v3Barras(Object.entries(cat).sort((a,b)=>b[1]-a[1]),g)}<p class="small muted">La categoría viene del movimiento de Finanzas ligado al gasto.</p></details>`:""}`}
function v3PorPersona(g){const per={},cat={};for(const x of gastosDe(g.id))if(x.tipo==="gasto"){for(const [k,v] of Object.entries(x.partes||{}))per[k]=(per[k]||0)+v;cat[v3Cat(x)]=(cat[v3Cat(x)]||0)+x.monto}
  if(!Object.keys(per).length)return"";
  return`<details class="card v3det"><summary><b>📊 Por persona y categoría</b></summary><div class="small muted" style="margin:6px 0 2px">Lo que le corresponde a cada uno</div>${v3Barras(Object.entries(per).map(([k,v])=>[viNom(g,k),v]).sort((a,b)=>b[1]-a[1]),g)}
    <div class="small muted" style="margin:10px 0 2px">Por categoría</div>${v3Barras(Object.entries(cat).sort((a,b)=>b[1]-a[1]),g)}</details>`}
// ---------------------------------------------------------------- resumen para WhatsApp y CSV
function v3Resumen(g){const B=saldosGrupo(g.id),T=transferencias(B),t=totalGrupo(g.id),[d,h]=rangoG(g);
  const L=[`*${g.nombre}*`,`${fechaCorta(d)}${h!==d?" – "+fechaCorta(h):""}${g.lugar?" · "+g.lugar:""}`,`Total: ${viM(t,g)}`];
  if(v3Solo(g)){if(g.presupuesto)L.push(`Presupuesto: ${viM(g.presupuesto,g)} · queda ${viM(g.presupuesto-t,g)}`)}
  else{L.push("","*Cómo quedan*");for(const p of viGente(g)){const v=B[p.id]||0;L.push(`• ${p.n}: ${Math.abs(v)<0.5?"a paz y salvo":v>0?"le deben "+viM(v,g):"debe "+viM(-v,g)}`)}
    if(T.length){L.push("","*Pagos sugeridos*");const D=typeof viDatosPago==="function"?viDatosPago(g):{};for(const x of T)L.push(`• ${viNom(g,x.de)} → ${viNom(g,x.a)}: ${viM(x.monto,g)}${D[x.a]?` (💳 ${D[x.a]})`:""}`)}}
  return L.join("\n")}
async function v3CopiarResumen(g){const t=v3Resumen(g);try{await navigator.clipboard.writeText(t);aviso("📋 Resumen copiado: pégalo en WhatsApp")}catch(e){prompt("Copia el resumen:",t)}}
function v3CSV(g){const G=viGente(g),q=v=>`"${String(v==null?"":v).replace(/"/g,'""')}"`;
  const filas=[["Fecha","Tipo","Concepto","Monto","Moneda","Pagó",...G.map(p=>"Parte "+p.n),"En Finanzas","Nota"]];
  for(const x of gastosDe(g.id).slice().reverse())filas.push([x.fecha,x.tipo==="pago"?"Pago":"Gasto",x.tipo==="pago"?`${viNom(g,x.de)} → ${viNom(g,x.a)}`:x.concepto,x.monto,g.moneda||"COP",x.tipo==="pago"?viNom(g,x.de):viPagaron(g,x),...G.map(p=>x.partes&&x.partes[p.id]||""),x.movId?"sí":"",x.nota||""]);
  descargar(new Blob(["\ufeff"+filas.map(r=>r.map(q).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}),`${g.nombre.replace(/[\\/:*?"<>|]+/g,"-")}_gastos.csv`)}
// ---------------------------------------------------------------- fotos del plan en un .zip (sin compresión: las fotos ya vienen comprimidas)
const V3CRC=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function v3Crc(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=V3CRC[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function v3Zip(files){const enc=new TextEncoder(),partes=[],cent=[];let off=0;
  const u16=(v)=>[v&255,(v>>>8)&255],u32=(v)=>[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];
  for(const f of files){const nm=enc.encode(f.name),crc=v3Crc(f.bytes),sz=f.bytes.length;
    const loc=new Uint8Array([...u32(0x04034b50),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(sz),...u32(sz),...u16(nm.length),...u16(0)]);
    partes.push(loc,nm,f.bytes);cent.push(new Uint8Array([...u32(0x02014b50),...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0x21),...u32(crc),...u32(sz),...u32(sz),...u16(nm.length),...u16(0),...u16(0),...u16(0),...u16(0),...u32(0),...u32(off)]),nm);
    off+=loc.length+nm.length+sz}
  const cs=cent.reduce((a,b)=>a+b.length,0);
  return new Blob([...partes,...cent,new Uint8Array([...u32(0x06054b50),...u16(0),...u16(0),...u16(files.length),...u16(files.length),...u32(cs),...u32(off),...u16(0)])],{type:"application/zip"})}
async function v3ZipFotos(g){const F=fotosG(g);if(!F.length){aviso("Este plan aún no tiene fotos en tus notas");return}
  if(!confirm(`¿Descargar las ${F.length} fotos del plan en un .zip? Se guardan descifradas en este equipo.`))return;
  const files=[],usados=new Set();let i=0;for(const {a,e} of F){i++;status(`Preparando fotos ${i}/${F.length}…`);try{const b=await bytesAdj(a,{silencio:true});let n=`${e.fecha}/${a.nombre||("foto-"+i+".jpg")}`;while(usados.has(n))n=n.replace(/(\.[^.]+)?$/,"-"+i+"$1");usados.add(n);files.push({name:n,bytes:b instanceof Uint8Array?b:new Uint8Array(b)})}catch(x){console.warn("foto",x)}}
  status("");if(!files.length){alert("No se pudo leer ninguna foto (¿falta conectar la carpeta de adjuntos?)");return}
  descargar(v3Zip(files),`${g.nombre.replace(/[\\/:*?"<>|]+/g,"-")}_fotos.zip`);aviso(`📦 ${files.length} fotos en el .zip, en carpetas por día`)}
// ---------------------------------------------------------------- enlace de álbum (Google Fotos, OneDrive, iCloud…): una nota del plan con el enlace
function v3Album(g){const [d,h]=rangoG(g),hoy=hoyISO();const u=prompt("Pega el enlace del álbum (Google Fotos, OneDrive, iCloud, Drive…):");if(!u)return;
  if(!/^https?:\/\/\S+$/i.test(u.trim())){alert("Ese enlace no parece válido");return}const url=u.trim(),srv=/photos\.app|photos\.google/i.test(url)?"Google Fotos":/1drv|onedrive|sharepoint/i.test(url)?"OneDrive":/icloud/i.test(url)?"iCloud":/drive\.google/i.test(url)?"Google Drive":"Álbum";
  const ah=new Date().toISOString();(S.diario=S.diario||[]).push({id:uid(),tipo:"nota",titulo:`📸 Álbum: ${g.nombre}`,texto:`Fotos y videos del ${VI_TIPOS[g.tipo][1].toLowerCase()} en ${srv}.`,fecha:hoy>=d&&hoy<=h?hoy:d,hora:"",horaFin:"",fechaFin:"",todoDia:false,lugar:g.lugar||"",alertas:[],
    adjuntos:[{tipo:"enlace",url,nombre:`Álbum ${srv}`,tipoDoc:"Enlace",fechaDoc:d,savedAt:ah}],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[]});changed();render();aviso(`📸 Enlace guardado como nota del plan (${srv})`)}
// ---------------------------------------------------------------- plan → agenda y tareas; lugares del plan
const v3EnAgenda=(p)=>(S.diario||[]).some(e=>e.tipo==="evento"&&e.fecha===p.fecha&&claveF(e.titulo||"")===claveF(p.t));
function v3PasarAgenda(g,p){editarD(null,{tipo:"evento",titulo:p.t,fecha:p.fecha||rangoG(g)[0],hora:p.hora||"",lugar:g.lugar||""})}
function v3EnviarTareas(g){const P=(g.plan||[]).filter(p=>p.tipo==="llevar"&&!p.hecho);if(!P.length){aviso("No hay pendientes sin marcar");return}
  const tit=`🎒 Pendientes: ${g.nombre}`,ya=(S.diario||[]).find(e=>e.tipo==="nota"&&e.titulo===tit);const lin=P.map(p=>`- [ ] ${p.t}`);
  if(ya){const tx=String(ya.texto||""),nuevas=lin.filter(l=>!tx.includes(l.slice(6)));if(!nuevas.length){aviso("Ya estaban en tus tareas");return}guardarVersion(ya,ya.titulo,(tx?tx+"\n":"")+nuevas.join("\n"))}
  else{const ah=new Date().toISOString(),[d]=rangoG(g),hoy=hoyISO();(S.diario=S.diario||[]).push({id:uid(),tipo:"nota",titulo:tit,texto:lin.join("\n"),fecha:hoy<d?hoy:d,hora:"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:[],enlaces:[],creado:ah,editado:"",fijado:false,versiones:[]})}
  changed();aviso(`☑️ ${P.length} pendiente${P.length>1?"s":""} en Diario › Tareas`)}
function v3Lugares(g){const M=new Map(),add=(n,src,geo)=>{n=String(n||"").trim();if(!n)return;const k=claveF(n);const o=M.get(k)||{n,src:new Set(),geo:null};o.src.add(src);if(geo&&!o.geo)o.geo=geo;M.set(k,o)};
  if(g.lugar)add(g.lugar,"plan");for(const e of entradasG(g)){if(e.lugar)add(e.lugar,"nota");for(const a of e.adjuntos||[])if(a.geo&&isFinite(a.geo.lat)){const f=typeof lugarEnPunto==="function"?lugarEnPunto({lat:a.geo.lat,lon:a.geo.lon}):null;add(f&&f.f?f.f.nombre:`Foto ${a.geo.lat.toFixed(4)}, ${a.geo.lon.toFixed(4)}`,"foto",a.geo)}}
  for(const p of g.plan||[])if(/^📍/.test(p.t))add(p.t.replace(/^📍\s*/,""),"visitar");return[...M.values()]}
function v3LugaresHtml(g){const L=v3Lugares(g);return`<details class="card v3det" id="v3Lug" ${L.length&&!V3.lugAb?"":"open"}><summary><b>📍 Lugares</b> <span class="small muted">${L.length||""}</span></summary>
  ${L.map((o,i)=>`<div class="vrow"><span style="flex:1">${esc(o.n)} <span class="small muted">${[...o.src].map(s=>({plan:"del plan",nota:"en tus notas",foto:"de tus fotos",visitar:"por visitar"})[s]).join(" · ")}</span></span><a class="b s" href="${o.geo?`https://www.google.com/maps?q=${o.geo.lat},${o.geo.lon}`:`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.n+(g.lugar&&o.n!==g.lugar?", "+g.lugar:""))}`}" target="_blank" rel="noopener" title="Abrir en el mapa">🗺️</a></div>`).join("")||'<p class="small muted">Aquí aparecen el lugar del plan, los de tus notas en estas fechas y los de la ubicación de tus fotos.</p>'}
  <div class="viAdd"><input id="v3LugT" placeholder="Lugar por visitar (Ej.: Museo del Oro)" style="flex:1;min-width:150px"><button class="b s" id="v3LugB" title="Buscar en el mapa">🔎</button><button class="b p" id="v3LugA">Añadir</button></div></details>`}
// ---------------------------------------------------------------- menú ⋯ del plan
function v3Menu(g){return[["📋","Copiar resumen para WhatsApp",()=>v3CopiarResumen(g)],["📊","Exportar gastos (CSV para Excel)",()=>v3CSV(g)],"—",
  ["📦","Descargar las fotos (.zip)",()=>v3ZipFotos(g)],["📸","Añadir enlace de álbum (Google Fotos, OneDrive…)",()=>v3Album(g)],"—",
  ["📅","Agregar el plan a mi agenda",()=>{const [d,h]=rangoG(g);editarD(null,{tipo:"evento",titulo:`${VI_TIPOS[g.tipo][0]} ${g.nombre}`,fecha:d,fechaFin:h!==d?h:"",todoDia:true,lugar:g.lugar||""})}],
  ...(typeof dlgCompartir==="function"?[["🔗","Compartir / enviar por WhatsApp",()=>dlgCompartir(g)]]:[]),["✏️","Editar el plan",()=>editarGrupo(g.id)]]}

window.addEventListener("load",()=>{
  const vs=window.vSaldos;if(typeof vs==="function")window.vSaldos=function(g,B){return v3Solo(g)?v3Presupuesto(g):vs.apply(this,arguments)+v3PorPersona(g)};
  const vp=window.vPlanG;if(typeof vp==="function")window.vPlanG=function(g){return vp.apply(this,arguments)+v3LugaresHtml(g)};
  const bg=window.bindGrupo;if(typeof bg==="function")window.bindGrupo=function(){const r=bg.apply(this,arguments);try{const g=grupoDe(VI.g);if(!g)return r;const V=$("#view");
      // ⋯ junto a Editar
      const e=$("#viE");if(e&&!$("#v3Mas")){e.insertAdjacentHTML("afterend",'<button class="b s" id="v3Mas" title="Más: resumen, exportar, fotos, agenda" aria-label="Más opciones">⋯</button>');const b=$("#v3Mas");
        if(typeof fxMenuBoton==="function")fxMenuBoton(b,()=>v3Menu(g),g.nombre);else b.onclick=ev=>{const rc=ev.currentTarget.getBoundingClientRect();abrirMenu(v3Menu(g),rc.left,rc.bottom)}}
      // modo solo: la pestaña y el indicador hablan de presupuesto
      if(v3Solo(g)){const t=V.querySelector('[data-vsub="saldos"]');if(t)t.textContent="📊 Presupuesto";const k=[...V.querySelectorAll(".kpis .kpi")].find(x=>/Te deben|Debes/.test(x.textContent));
        if(k){const tt=totalGrupo(g.id);if(g.presupuesto){k.querySelector(".l").textContent=g.presupuesto-tt>=0?"Te queda":"Te pasaste";const v=k.querySelector(".v");v.textContent=viM(Math.abs(g.presupuesto-tt),g);v.className="v "+(g.presupuesto-tt<0?"neg":"")}else k.remove()}
        const tp=[...V.querySelectorAll(".kpis .kpi")].find(x=>/Tu parte/.test(x.textContent));if(tp)tp.remove()}
      // plan: actividades a la agenda, pendientes a tareas, lugares
      V.querySelectorAll("[data-plh]").forEach(c=>{const p=(g.plan||[]).find(x=>x.id===c.dataset.plh);if(!p||p.tipo!=="plan")return;const fila=c.closest(".viPf");if(!fila||fila.querySelector("[data-v3ag]"))return;
        fila.querySelector("[data-pld]").insertAdjacentHTML("beforebegin",v3EnAgenda(p)?'<span class="small muted" title="Ya está en tu agenda">📅✓</span>':`<button class="b s" data-v3ag="${esc(p.id)}" title="Pasar a mi agenda" aria-label="Pasar a mi agenda">📅</button>`)});
      V.querySelectorAll("[data-v3ag]").forEach(b=>b.onclick=()=>{const p=(g.plan||[]).find(x=>x.id===b.dataset.v3ag);if(p)v3PasarAgenda(g,p)});
      const la=$("#llA");if(la&&!$("#v3Tar")&&(g.plan||[]).some(p=>p.tipo==="llevar"&&!p.hecho)){la.insertAdjacentHTML("afterend",'<button class="b s" id="v3Tar" title="Crear una nota con los pendientes como tareas">☑️ A mis tareas</button>');$("#v3Tar").onclick=()=>v3EnviarTareas(g)}
      const dl=$("#v3Lug");if(dl)dl.ontoggle=()=>{V3.lugAb=dl.open};
      const lA=$("#v3LugA");if(lA){const addL=n=>{n=String(n||"").trim();if(!n)return;(g.plan=g.plan||[]).push({id:uid().slice(0,12),t:"📍 "+n,fecha:"",hora:"",hecho:false,tipo:"plan"});g.editado=new Date().toISOString();changed();render()};
        lA.onclick=()=>addL($("#v3LugT").value);$("#v3LugT").onkeydown=ev=>{if(ev.key==="Enter")lA.click()};
        const lb=$("#v3LugB");if(lb)lb.onclick=()=>{if(typeof pegarUbicacion==="function")pegarUbicacion(f=>{if(f&&f.nombre)addL(f.nombre)});else addL($("#v3LugT").value)}}
    }catch(x){console.warn("viajes3",x)}return r};
  // desde un evento del Diario: «Crear plan de gastos» en el menú ⋯ del editor
  (window.FXMX=window.FXMX||[]).push(()=>{const B=$("#dlgB");if(!B||B.dataset.fx!=="diario"||typeof editarGrupo!=="function")return[];
    return[["✈️","Crear plan de gastos con esta actividad",()=>{const t=($("#deT")||{}).value||"",f=($("#deF")||{}).value||hoyISO(),ff=($("#deFF")||{}).value||"",l=($("#deL")||{}).value||"";
      cerrar();irModulo("via");setTimeout(()=>editarGrupo(null,{nombre:t.trim()||"Plan",desde:f,hasta:ff&&ff>=f?ff:f,lugar:l.trim(),tipo:/viaj/i.test(t)?"viaje":/paseo/i.test(t)?"paseo":"salida"}),60)}],"—"]});
});
