"use strict";
// Memphis · ✍️ CÓMO SIGUE (evolución): cada anotación de seguimiento es una entrada propia con fecha, hora, texto,
// temperatura y SUS fotos (con la hora en que se tomaron). En el registro se ven como línea de tiempo, como «solo fotos»
// en orden, o dos fotos lado a lado para comparar. Lo anotado antes (texto al final de la nota) queda como estaba.

// hora en que se tomó la foto: EXIF (JPEG) y si no, la fecha del archivo
async function horaFoto(f){if(typeof fechaCaptura==="function"){const t=await fechaCaptura(f);if(t)return t.length>=16?t:t+"T00:00"}const out=d=>{if(!d||isNaN(d))return"";const p=n=>String(n).padStart(2,"0");return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`};
  try{if(/jpe?g/i.test(f.type||"")){const b=new Uint8Array(await f.slice(0,131072).arrayBuffer());let txt="";for(let i=0;i<b.length;i++)txt+=b[i]>=32&&b[i]<127?String.fromCharCode(b[i]):" ";
      const m=txt.match(/((?:19|20)\d\d):([01]\d):([0-3]\d) ([0-2]\d):([0-5]\d):([0-5]\d)/);if(m){const d=new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5]);if(d<=new Date(Date.now()+864e5))return out(d)}}}catch(e){}
  const lm=f.lastModified?new Date(f.lastModified):null;return lm&&lm<=new Date(Date.now()+6e4)&&lm>new Date(Date.now()-5*365*864e5)?out(lm):out(new Date())}
async function fotoEvo(f,r,fecha){const tom=await horaFoto(f);f=await comprimirImagen(f);if(f.size>25*1024*1024){alert(`${f.name} pesa más de 25 MB.`);return null}
  const bytes=new Uint8Array(await f.arrayBuffer()),sha=await sha256(bytes);
  const a={tipo:"archivo",sha,codigo:sha.slice(0,8),mime:/^image\/(jpeg|png|webp|gif|heic|heif)$/.test(f.type)?f.type:"application/octet-stream",tam:f.size,original:f.name,tipoDoc:"Foto",fechaDoc:tom.slice(0,10)||fecha,savedAt:new Date().toISOString(),tom};
  if(a.mime==="application/octet-stream"&&typeof mimeDeNombre==="function"&&mimeDeNombre(f.name))a.mime=mimeDeNombre(f.name);a.nombre=nombreAdj({fecha:a.fechaDoc,titulo:limpiaMen(r.titulo)||"salud"},a);const prev=(S.salud||[]).flatMap(x=>x.adjuntos||[]).find(x=>x.sha===sha);
  if(prev){a.ruta=prev.ruta;a.enCarpeta=prev.enCarpeta}else{a.ruta=rutaAdj({},a);status("Cifrando foto…");await guardarAdj(a,bytes);status("")}return a}
const sigueTxt=r=>r.tipo==="accidente"||/esguince|golpe|fractura|torc|lesi|herida|quemadura/i.test(r.titulo+" "+(r.sintomas||[]).join(" "))?"sigue con molestias":"sigue enfermo/a";
const hmE=t=>t?String(t).slice(11,16):"";

function evolucionS(id,evoId){const r=(S.salud||[]).find(x=>x.id===id);if(!r)return;r.evo=r.evo||[];
  const volver=!!($("#dlg").open&&$("#evoBox,#dlgB .mdv")),e0=evoId?r.evo.find(e=>e.id===evoId):null,eid=e0?e0.id:uid();const fin=()=>{if(volver)verS(r.id);else{cerrar();render()}};
  let F=e0?(r.adjuntos||[]).filter(a=>a.evo===eid).map(a=>({...a})):[],tocoHora=!!e0;
  dlg(e0?"✏️ Editar anotación":"✍️ ¿Cómo sigue?",`<div class="small muted">${esc(limpiaMen(r.titulo)||sNom(r.tipo))} · ${r.personas.map(esc).join(", ")}</div>
    <div class="filters"><input type="date" id="evF" value="${e0?e0.f:hoyISO()}"><input type="time" id="evH" value="${e0?e0.h:ahoraHM()}"><input id="evT" placeholder="🌡 temp." style="width:80px" value="${e0&&e0.temp?e0.temp:""}"><input id="evL" list="evLl" placeholder="📍 Lugar (opcional)" style="flex:1;min-width:140px" value="${esc(e0&&e0.lug||"")}"><datalist id="evLl">${(S.fichas||[]).filter(f=>f.tipo==="lugar").map(f=>`<option value="${esc(f.nombre)}">`).join("")}</datalist></div>
    <textarea id="evX" rows="4" style="width:100%" placeholder="Ej.: menos hinchado; ya apoyo el pie; me puse hielo a las 8">${esc(e0?e0.t:"")}</textarea>
    <div class="filters"><label class="b s" style="cursor:pointer">📷 Tomar foto<input type="file" id="evCam" accept="image/*" capture="environment" hidden></label><label class="b s" style="cursor:pointer">🖼 Elegir fotos<input type="file" id="evGal" accept="image/*" multiple hidden></label></div>
    <div id="evFotos" class="gal"></div><div id="evNota" class="small muted"></div>
    ${e0?"":`<label class="small"><input type="checkbox" id="evS" ${["episodio","accidente"].includes(r.tipo)?"checked":""}> ${sigueTxt(r)} (extiende la fecha final hasta ese día)</label>`}`,
   [...(e0?[["🗑 Borrar","",()=>{if(!confirm("¿Borrar esta anotación y sus fotos del registro?"))return;const antes=structuredClone(r);r.evo=r.evo.filter(e=>e.id!==eid);r.adjuntos=(r.adjuntos||[]).filter(a=>a.evo!==eid);r.editado=new Date().toISOString();changed();fin();
      if(typeof deshacer==="function")deshacer("Anotación borrada",()=>{Object.assign(r,antes);changed();verS(r.id)})}]]:[]),
    ["Cancelar","",cerrar],[e0?"Guardar":"Anotar","p",()=>{const f=$("#evF").value||hoyISO(),h=$("#evH").value,t=$("#evX").value.trim(),tp=parseFloat(String($("#evT").value).replace(",","."));
      if(!t&&!tp&&!F.length){alert("Escribe algo o agrega una foto");return}const ah=new Date().toISOString();
      const e={id:eid,f,h,t,creado:e0?e0.creado:ah};const lg=($("#evL")&&$("#evL").value||"").trim();if(lg)e.lug=lg.slice(0,300);if(tp>=30&&tp<=45)e.temp=tp;if(e0&&e0.sig)e.sig=true;
      if(e0)r.evo[r.evo.indexOf(e0)]=e;else{if($("#evS")&&$("#evS").checked){e.sig=true;if((!r.fechaFin||r.fechaFin<f)&&f>=r.fecha)r.fechaFin=f}r.evo.push(e)}
      r.adjuntos=[...(r.adjuntos||[]).filter(a=>a.evo!==eid),...F.map(a=>({...a,evo:eid}))];
      if(tp>=35&&tp<=43&&(!r.medidas.temp||tp>r.medidas.temp))r.medidas.temp=tp;
      for(const x of leerSalud(t).sintomas)if(!r.sintomas.includes(x))r.sintomas.push(x);asegurarFichas(t);r.editado=ah;changed();fin();aviso(e0?"Anotación guardada":"✍️ Anotado")}]]);
  const pinta=()=>{$("#evFotos").innerHTML=F.map((a,i)=>`<span style="position:relative;display:inline-block"><img data-mini="${a.sha}" alt="foto"><span class="small" style="position:absolute;left:2px;bottom:2px;background:#000a;color:#fff;padding:0 4px;border-radius:4px">${esc(hmE(a.tom)||"")}</span><a href="#" data-evq="${i}" style="position:absolute;right:2px;top:0;background:#000a;color:#fff;border-radius:50%;padding:0 6px;text-decoration:none">✕</a></span>`).join("");
    $("#evFotos").querySelectorAll("[data-evq]").forEach(x=>x.onclick=ev=>{ev.preventDefault();F.splice(+x.dataset.evq,1);pinta()});llenarMedia($("#evFotos"))};
  const agrega=async files=>{for(const f of files){const a=await fotoEvo(f,r,$("#evF").value||hoyISO());if(!a||F.some(x=>x.sha===a.sha))continue;F.push(a);
      if(!tocoHora&&a.tom){$("#evF").value=a.tom.slice(0,10);$("#evH").value=hmE(a.tom);$("#evNota").textContent=`Fecha y hora puestas según la foto (${a.tom.slice(0,10)} ${hmE(a.tom)}); cámbialas si quieres.`;tocoHora=true}}pinta()};
  $("#evCam").onchange=e=>agrega([...e.target.files]);$("#evGal").onchange=e=>agrega([...e.target.files]);
  for(const k of ["#evF","#evH"])$(k).addEventListener("input",()=>{tocoHora=true});pinta();setTimeout(()=>$("#evX").focus(),30)}

// --------------------------------------------------------- línea de tiempo dentro del registro
const fotosR=r=>(r.adjuntos||[]).filter(a=>a.tipo!=="enlace"&&esImg(a)).map(a=>{const e=a.evo&&(r.evo||[]).find(x=>x.id===a.evo);return{a,cuando:a.tom||(e?e.f+"T"+(e.h||"00:00"):(a.fechaDoc||r.fecha)+"T"+(r.hora||"00:00"))}}).sort((x,y)=>x.cuando.localeCompare(y.cuando));
const cuandoEvo=c=>`${fechaCorta(c.slice(0,10))}${c.slice(11,16)&&c.slice(11,16)!=="00:00"?" · "+c.slice(11,16):""}`;
function lineaEvoS(r){const E=[...(r.evo||[])].sort((a,b)=>(a.f+(a.h||"")).localeCompare(b.f+(b.h||"")));if(!E.length)return"";const nf=fotosR(r).length;
  const fila=e=>{const F=(r.adjuntos||[]).filter(a=>a.evo===e.id&&a.tipo!=="enlace");return`<div class="evoit" style="border-left:3px solid var(--acc,#888);padding:2px 0 6px 10px;margin:6px 0">
      <div class="small"><b>${esc(fechaCorta(e.f))}${e.h?" · "+esc(e.h):""}</b>${e.temp?" · 🌡 "+e.temp+" °C":""}${e.lug?" · 📍 "+esc(e.lug):""}${e.sig?" · <span class='muted'>"+esc(sigueTxt(r))+"</span>":""} <a href="#" data-evoe="${esc(e.id)}" title="Editar" style="text-decoration:none">✏️</a></div>
      ${e.t?`<div class="mdv">${mdF(e.t,e.f)}</div>`:""}
      ${F.filter(esImg).length?`<div class="gal">${F.filter(esImg).map(a=>`<span style="position:relative;display:inline-block"><img data-mini="${a.sha}" data-ver="${a.sha}" alt="foto" loading="lazy">${a.tom?`<span class="small" style="position:absolute;left:2px;bottom:2px;background:#000a;color:#fff;padding:0 4px;border-radius:4px">${esc(hmE(a.tom))}</span>`:""}</span>`).join("")}</div>`:""}</div>`};
  return`<div class="card" id="evoBox" style="margin-top:8px"><div class="filters" style="justify-content:space-between;align-items:center"><b>🕒 Cómo ha seguido (${E.length})</b>
     <span class="seg"><button class="on" data-evov="lista">Lista</button>${nf?`<button data-evov="fotos">📷 Solo fotos (${nf})</button>`:""}</span>${nf>1?`<button class="b s" id="evoCmp">↔ Comparar fotos</button>`:""}</div>
   <div id="evoL">${E.map(fila).join("")}</div>
   <div id="evoF" hidden><div class="gal">${fotosR(r).map(x=>`<figure style="display:inline-block;margin:4px;text-align:center"><img data-mini="${x.a.sha}" data-ver="${x.a.sha}" alt="foto" loading="lazy"><figcaption class="small muted">${esc(cuandoEvo(x.cuando))}</figcaption></figure>`).join("")}</div></div>
   <div class="filters" style="margin-top:4px"><button class="b s" data-evon="1">✍️ Anotar cómo sigue</button></div></div>`}
function compararFotosS(r){const L=fotosR(r);if(L.length<2)return;const op=i=>L.map((x,j)=>`<option value="${j}" ${j===i?"selected":""}>${esc(cuandoEvo(x.cuando))}</option>`).join("");
  dlg("↔ Comparar fotos",`<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${[0,L.length-1].map((i,k)=>`<div><select id="cmp${k}" style="width:100%">${op(i)}</select><img id="cmpI${k}" alt="foto" style="width:100%;margin-top:6px;border-radius:8px"></div>`).join("")}</div>`,[["Cerrar","p",cerrar]]);
  $("#dlg").classList.add("ancho");
  const pon=async k=>{const x=L[+$("#cmp"+k).value];try{$("#cmpI"+k).src=await urlAdj(x.a)}catch(e){$("#cmpI"+k).alt="(no disponible en este equipo)"}};
  for(const k of [0,1]){$("#cmp"+k).onchange=()=>pon(k);pon(k)}}
function bindEvoS(r){const B=$("#evoBox");if(!B)return;
  B.querySelectorAll("[data-evov]").forEach(b=>b.onclick=()=>{B.querySelectorAll("[data-evov]").forEach(x=>x.classList.toggle("on",x===b));$("#evoL").hidden=b.dataset.evov!=="lista";$("#evoF").hidden=b.dataset.evov!=="fotos";llenarMedia(B)});
  B.querySelectorAll("[data-evoe]").forEach(a=>a.onclick=ev=>{ev.preventDefault();evolucionS(r.id,a.dataset.evoe)});
  B.querySelectorAll("[data-evon]").forEach(b=>b.onclick=()=>evolucionS(r.id));
  if($("#evoCmp"))$("#evoCmp").onclick=()=>compararFotosS(r)}
window.addEventListener("load",()=>{const v0=verS;verS=function(id){v0(id);const r=(S.salud||[]).find(x=>x.id===id);if(r)bindEvoS(r)}});

// ---------------------------------------------------------------- sincronización: no perder anotaciones de «Cómo sigue»
// Si el mismo registro se editó en dos equipos a la vez, la fusión elegía la versión entera de uno y perdía las
// anotaciones nuevas del otro. Ahora, en ese caso (conflicto real), se unen las anotaciones y sus fotos por id.
window.addEventListener("load",()=>{const fu=window.fusionar;if(typeof fu!=="function")return;
  window.fusionar=function(R){let conf=[];try{const base=S._baseS||{},L=new Map((S.salud||[]).map(x=>[x.id,x])),RM=new Map(((R&&R.salud)||[]).map(x=>[x.id,x]));
      for(const [id,l] of L){const r=RM.get(id);if(!r)continue;const hl=huellaS(l),hr=huellaS(r),b=base[id];if(hl!==hr&&hl!==b&&hr!==b)conf.push({id,l:structuredClone(l),r:structuredClone(r)})}}catch(e){conf=[]}
    const res=fu.apply(this,arguments);
    try{for(const {id,l,r} of conf){const x=(S.salud||[]).find(y=>y.id===id);if(!x)continue;const otro=x.editado===l.editado&&JSON.stringify(x.evo||[])===JSON.stringify(l.evo||[])?r:l;
        const ids=new Set((x.evo||[]).map(e=>e.id));const nuevos=(otro.evo||[]).filter(e=>!ids.has(e.id));if(!nuevos.length)continue;
        x.evo=[...(x.evo||[]),...nuevos].sort((a,b)=>(a.f+(a.h||"")).localeCompare(b.f+(b.h||"")));const nid=new Set(nuevos.map(e=>e.id)),sh=new Set((x.adjuntos||[]).map(a=>a.sha||a.url));
        x.adjuntos=[...(x.adjuntos||[]),...(otro.adjuntos||[]).filter(a=>a.evo&&nid.has(a.evo)&&!sh.has(a.sha||a.url))];if(res&&typeof res==="object")res.cambioLocal=true}}catch(e){console.warn("fusión de seguimiento",e)}
    return res}});

// ---------------------------------------------------------------- editor de Salud: «✍️ Cómo sigue» también al editar
// Antes solo estaba al ver el registro. Guarda lo editado y abre la anotación de seguimiento.
window.addEventListener("load",()=>{const es=window.editarS;if(typeof es!=="function")return;
  window.editarS=function(id){const r=es.apply(this,arguments);if(typeof id==="string"&&(S.salud||[]).some(x=>x.id===id))setTimeout(()=>{const F=$("#dlgF");if(!F||F.querySelector(".sComo"))return;
      const G=[...F.querySelectorAll("button")].find(b=>b.textContent.trim()==="Guardar");if(!G)return;const b=document.createElement("button");b.type="button";b.className="b sComo";b.textContent="✍️ Cómo sigue";b.title="Guarda lo editado y anota cómo sigue";
      b.onclick=()=>{G.click();setTimeout(()=>{if(typeof evolucionS==="function")evolucionS(id)},250)};G.before(b)},0);return r}});
