"use strict";
// Memphis · 📥 IMPORTAR DIARIUM al Diario: la exportación JSON de Diarium (con «Adjuntos» activado sale un .zip con el
// .json y la carpeta media/). Cada entrada pasa a una nota del Diario con su fecha y hora, título, texto, estrellas,
// etiquetas (#tema), personas (@persona) y fotos, audios y archivos adjuntos (cifrados). El clima, el sol, la luna y el
// lugar quedan como una línea al final. Importar dos veces no duplica. Todo ocurre en el dispositivo.
const DIM={};
function importarDiarium(){dlg("📥 Importar desde Diarium",`<p class="small">En Diarium: <b>Exportar</b> › formato <b>JSON</b> › activa <b>Adjuntos</b> › guardar. Sale un <b>.zip</b>: elígelo aquí. (Un .json solo también sirve, pero sin fotos ni archivos.)</p>
   <p class="small muted">Si tu diario es muy grande, exporta por años: el celular abre más fácil varios .zip pequeños que uno enorme.</p>
   <input type="file" id="diF" accept=".zip,.json,application/zip,application/json" multiple><div id="diRes" class="small" style="margin-top:8px"></div>`,[["Cerrar","",cerrar]]);
  $("#diF").onchange=e=>analizarDiarium([...e.target.files])}
async function analizarDiarium(fs){const R=$("#diRes");R.innerHTML='<span class="muted">Leyendo…</span>';const ents=[],arch=new Map();
  try{for(const f of fs){if(/\.zip$/i.test(f.name)||f.type.includes("zip")){for(const z of await leerZip(f)){const p=z.path.replace(/^\.?\//,"");if(/\.json$/i.test(p))ents.push(z);else arch.set(p,z)}}
      else ents.push({path:f.name,leer:async()=>new Uint8Array(await f.arrayBuffer())})}
    const E=[];for(const j of ents){let d;try{d=JSON.parse(new TextDecoder("utf-8").decode(await j.leer()).replace(/^\uFEFF/,""))}catch(er){continue}
      const L=Array.isArray(d)?d:Array.isArray(d&&d.entries)?d.entries:[];const base=j.path.includes("/")?j.path.replace(/[^/]*$/,""):"";
      for(const x of L)if(x&&typeof x==="object"&&x.date)E.push({x,base})}
    if(!E.length){R.innerHTML='<span class="neg">No encontré entradas de Diarium en ese archivo. Exporta en formato <b>JSON</b>.</span>';return}
    const conA=E.reduce((a,{x})=>a+(Array.isArray(x.attachments)?x.attachments.length:0),0),hay=E.reduce((a,{x,base})=>a+(x.attachments||[]).filter(r=>buscaArchD(arch,base,r)).length,0);
    const fechas=E.map(({x})=>String(x.date).slice(0,10)).sort();
    Object.assign(DIM,{E,arch});
    R.innerHTML=`<p>✔ <b>${E.length}</b> entrada${E.length>1?"s":""} del ${esc(fechas[0])} al ${esc(fechas[fechas.length-1])}${conA?` · ${hay} de ${conA} adjuntos encontrados`:""}.</p>
      ${conA&&!hay?'<p class="neg">El archivo no trae las fotos ni los archivos: exporta otra vez con «Adjuntos» activado.</p>':""}
      <label><input type="checkbox" id="diMeta" checked> Guardar clima, sol, luna y lugar al final de cada nota</label>
      <label><input type="checkbox" id="diEtq" checked> Marcar todo con #diarium</label>
      <button class="b p" id="diGo">Importar al Diario</button> <span id="diPr"></span>`;
    $("#diGo").onclick=importarDiariumYa}catch(e){R.innerHTML=`<span class="neg">${esc(e.message)}</span>`}}
function buscaArchD(arch,base,r){r=String(r||"").replace(/\\/g,"/").replace(/^\.?\//,"");return arch.get(base+r)||arch.get(r)||[...arch.entries()].find(([k])=>k.endsWith("/"+r))?.[1]||null}
const estrellas=n=>n>0?"⭐".repeat(Math.min(5,n)):"";
function diariumANota(x,meta,etq){const m=String(x.date).match(/^(\d{4}-\d\d-\d\d)(?:T(\d\d:\d\d))?/);if(!m)return null;
  let t=x.html?htmlAMd(String(x.html)):String(x.text||x.plainText||"");t=t.replace(/\n{3,}/g,"\n\n").trim();
  const nomb=v=>typeof v==="string"?v:v&&(v.name||v.title||v.value)?String(v.name||v.title||v.value):"";
  const tags=(Array.isArray(x.tags)?x.tags:[]).map(nomb).map(s=>s.replace(/^#/,"").trim()).filter(Boolean),pers=(Array.isArray(x.people)?x.people:[]).map(nomb).map(s=>s.trim()).filter(Boolean);
  const trk=(Array.isArray(x.tracker)?x.tracker:[]).map(v=>typeof v==="string"?v:v&&typeof v==="object"?[v.name||v.tag||v.title,v.value??v.amount??""].filter(z=>z!==""&&z!=null).join(": "):"").filter(Boolean);
  const con=[...pers.map(p=>"@["+p+"]"),...tags.map(e=>"#["+e+"]"),...(etq?["#diarium"]:[])];if(con.length)t+=(t?"\n\n":"")+con.join(" ");
  if(trk.length)t+=(t?"\n\n":"")+"📊 "+trk.join(" · ");
  if(meta){const L=[];const r=+x.rating;if(r>0)L.push(estrellas(r));if(x.weather)L.push("🌤 "+String(x.weather).trim());if(x.sun)L.push(String(x.sun).trim());if(x.lunar)L.push(String(x.lunar).trim());
    const g=Array.isArray(x.location)&&x.location.length>=2&&x.location.every(v=>Number.isFinite(+v))?x.location.map(Number):null;if(g)L.push(`[📍 ver en el mapa](https://www.openstreetmap.org/?mlat=${g[0].toFixed(5)}&mlon=${g[1].toFixed(5)}#map=16/${g[0].toFixed(5)}/${g[1].toFixed(5)})`);
    if(L.length)t+=(t?"\n\n":"")+"*"+L.join(" · ")+"*"}
  return{fecha:m[1],hora:m[2]||"",titulo:String(x.heading||x.title||"").trim().slice(0,300),texto:t,est:[1,2,3,4,5].includes(+x.rating)?+x.rating:0}}
async function importarDiariumYa(){const {E,arch}=DIM,meta=$("#diMeta").checked,etq=$("#diEtq").checked,P=$("#diPr");$("#diGo").disabled=true;
  const clave=e=>e.fecha+"|"+(e.hora||"")+"|"+claveF(e.titulo||"")+"|"+normK(String(e.texto||"").replace(/\*[^*\n]*\*\s*$/,"").slice(0,120));
  const ya=new Set((S.diario||[]).map(clave)),nuevos=[];let dup=0,nAdj=0,errA=[];const t0=Date.now();
  for(let i=0;i<E.length;i++){const {x,base}=E[i];if(i%5===0){P.textContent=`Importando ${i+1} de ${E.length}…`;await new Promise(r=>setTimeout(r,0))}
    const n=diariumANota(x,meta,etq);if(!n||(!n.titulo&&!n.texto&&!(x.attachments||[]).length))continue;const k=clave(n);if(ya.has(k)){dup++;continue}ya.add(k);
    const adj=[];for(const r of Array.isArray(x.attachments)?x.attachments:[]){const z=buscaArchD(arch,base,r);if(!z){if(arch.size)errA.push(String(r).split("/").pop());continue}
      try{const b=await z.leer(),nom=String(r).split("/").pop();{const a=await adjDeArchivo(new File([b],nom,{type:MIME_EXT[extDe(nom)]||"application/octet-stream"}),n.fecha);a.tipoDoc="Diarium";adj.push(a)}nAdj++}catch(e){errA.push(String(r).split("/").pop()+" ("+e.message+")")}}
    const ahora=new Date().toISOString(),cre=/T/.test(String(x.date))?new Date(String(x.date).slice(0,19)).toISOString():ahora;
    const e={id:uid(),tipo:"nota",titulo:n.titulo,texto:n.texto,fecha:n.fecha,hora:n.hora,horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:adj,enlaces:[],creado:cre,editado:"",fijado:false,versiones:[]};if(n.est)e.est=n.est;
    nuevos.push(e)}
  (S.diario=S.diario||[]).push(...nuevos);if(typeof asegurarFichas==="function")asegurarFichas(nuevos.map(e=>e.texto).join(" "));changed();
  P.innerHTML=`✅ <b>${nuevos.length}</b> entradas importadas${nAdj?` · ${nAdj} adjuntos`:""}${dup?` · ${dup} ya estaban (no se duplicaron)`:""}${errA.length?`<br><span class="neg">No se pudieron traer: ${esc(errA.slice(0,5).join(", "))}${errA.length>5?"…":""}</span>`:""} · ${Math.round((Date.now()-t0)/1000)} s`;
  const ids=new Set(nuevos.map(e=>e.id));if(nuevos.length)deshacer(`📥 ${nuevos.length} entradas de Diarium`,()=>{S.diario=S.diario.filter(e=>!ids.has(e.id));changed();render()});
  if(nuevos.length){const f=nuevos.map(e=>e.fecha).sort().pop();setTimeout(()=>{cerrar();TD.fecha=f;TD.vista="dia";if(MOD!=="dia")irModulo("dia");else render()},1600)}}
window.addEventListener("load",()=>{const vd=window.vDiario;if(typeof vd==="function")window.vDiario=function(){const r=vd.apply(this,arguments);const b=$("#qcI");if(b&&!$("#qcDi")){b.insertAdjacentHTML("afterend",'<button class="b s" id="qcDi" title="Traer tu diario de Diarium (exportación JSON con adjuntos)">📥 Importar de Diarium</button>');$("#qcDi").onclick=importarDiarium}return r}});
