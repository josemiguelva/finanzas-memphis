"use strict";
// =====================================================================================================
// Memphis · ✈️ VIAJES · Fase 4: COMPARTIR UN PLAN CON UN ENLACE
//  · Cifrado de punta a punta (AES-GCM 256): la llave va después del «#» del enlace y nunca sale del navegador.
//    Tu intermediario de Cloudflare guarda solo texto cifrado; ni él ni nadie sin el enlace puede leerlo.
//  · Nivel 1 «Solo ver»: gastos, saldos y (si quieres) itinerario y fotos en miniatura (sin datos de ubicación).
//  · Nivel 2 «Proponer»: quien tenga el enlace puede proponer gastos, pagos o ideas para el plan, sin cuenta.
//    Llegan cifradas y NO entran a tus saldos hasta que las apruebes aquí.
//  · Nunca se comparten: tus notas, Finanzas, Diario (salvo las fotos que elijas), Salud ni otros planes.
//  · Lo compartido se actualiza solo cuando cambias ese plan. «Dejar de compartir» borra todo del intermediario.
// =====================================================================================================
const CP={ap:{},ult:0,fotos:new Map(),tPub:{}};
const cpB64={de:b=>{let s="";const u=new Uint8Array(b);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")},
  a:t=>{t=String(t).replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}};
const cpLlave=k=>crypto.subtle.importKey("raw",cpB64.a(k),"AES-GCM",false,["encrypt","decrypt"]);
async function cpCifrar(k,obj){const iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:"AES-GCM",iv},await cpLlave(k),new TextEncoder().encode(JSON.stringify(obj)));return{c:cpB64.de(c),iv:cpB64.de(iv)}}
async function cpDescifrar(k,o){const p=await crypto.subtle.decrypt({name:"AES-GCM",iv:cpB64.a(o.iv)},await cpLlave(k),cpB64.a(o.c));return JSON.parse(new TextDecoder().decode(p))}
const cpX=()=>{const X=S&&S.calext;if(!X||!X.proxy||!X.clave)throw new Error("Para compartir hace falta tu intermediario de Cloudflare (Ajustes › Calendarios externos / Avisos).");return X};
const cpHost=()=>{try{return new URL(cpX().proxy).host}catch(e){return""}};
function cpEnlace(g){const c=g.comp;return new URL("plan.html",location.href.split("#")[0].replace(/[^/]*$/,"")).href+"#"+c.id+"."+c.k+"@"+cpHost()}
async function cpFetch(ruta,op){const X=cpX(),r=await fetch(X.proxy+ruta,{...(op||{}),headers:{"X-Memphis-Clave":X.clave,"Content-Type":"application/json"}});
  if(r.status===404&&/\/comp\//.test(ruta)&&!/aportes/.test(ruta))throw new Error("Tu intermediario es de una versión anterior: pega el código nuevo (versión 12).");if(!r.ok)throw new Error((await r.text()).slice(0,200));return r.json()}
async function miniFoto(a){if(CP.fotos.has(a.sha))return CP.fotos.get(a.sha);const u=await urlAdj(a),img=new Image();img.src=u;await img.decode();const M=900,e=Math.min(1,M/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");
  c.width=Math.round(img.naturalWidth*e);c.height=Math.round(img.naturalHeight*e);c.getContext("2d").drawImage(img,0,0,c.width,c.height);const d=c.toDataURL("image/jpeg",.72);CP.fotos.set(a.sha,d);return d} // el lienzo quita EXIF y GPS
function snapBase(g){const o=g.comp||{};return{v:1,nombre:g.nombre,tipo:g.tipo,desde:g.desde,hasta:g.hasta,lugar:o.lugar?g.lugar:"",moneda:g.moneda,presupuesto:g.presupuesto||0,yo:o.nombre||"Organizador",
  personas:(g.personas||[]).map(p=>({id:p.id,n:p.n})),gastos:gastosDe(g.id).map(x=>({id:x.id,tipo:x.tipo,fecha:x.fecha,concepto:x.concepto,monto:x.monto,pago:x.pago,partes:x.partes,de:x.de,a:x.a,...(x.pagos?{pagos:x.pagos}:{}),...(x.items?{items:x.items.map(i=>({t:i.t,v:i.v,para:i.para})),propina:x.propina||0}:{})})),
  ...(o.pagos?{pagar:viDatosPago(g)}:{}),
  plan:o.plan?(g.plan||[]).map(p=>({t:p.t,fecha:p.fecha,hora:p.hora,hecho:p.hecho,tipo:p.tipo})):null,aportes:!!o.aportes}}
async function cpPublicar(g,silencioso){if(!g.comp)return;const o=snapBase(g);if(g.comp.fotos){o.fotos=[];for(const {a,e} of fotosG(g).slice(0,30)){try{o.fotos.push({d:await miniFoto(a),f:e.fecha})}catch(er){}}}
  o.publicado=new Date().toISOString();const ci=await cpCifrar(g.comp.k,o);await cpFetch("/comp/"+g.comp.id+"/publicar",{method:"POST",body:JSON.stringify({...ci,aportes:!!g.comp.aportes,dias:180})});
  try{localStorage.setItem("memphisCompH:"+g.id,JSON.stringify(snapBase(g))+(g.comp.fotos?fotosG(g).length:""))}catch(e){}CP.tPub[g.id]=Date.now();if(!silencioso)aviso("🔗 Plan compartido actualizado")}
// se vuelve a publicar solo cuando ese plan cambia (máx. una vez por minuto)
function cpRevisarCambios(){if(!S)return;for(const g of S.grupos||[]){if(!g.comp||!S.calext||!S.calext.proxy)continue;let h="";try{h=localStorage.getItem("memphisCompH:"+g.id)||""}catch(e){}
  const n=JSON.stringify(snapBase(g))+(g.comp.fotos?fotosG(g).length:"");if(n===h)continue;const falta=60000-(Date.now()-(CP.tPub[g.id]||0));clearTimeout(CP["t"+g.id]);CP["t"+g.id]=setTimeout(()=>cpPublicar(g,true).catch(e=>console.warn("compartir",e)),Math.max(4000,falta))}}
async function dlgCompartir(g){try{cpX()}catch(e){alert(e.message);return}const c=g.comp,nom=(()=>{try{return localStorage.getItem("memphisCompNombre")||""}catch(e){return""}})();
  dlg("🔗 Compartir «"+g.nombre+"»",`<p class="small">Quien tenga el enlace verá el plan <b>sin iniciar sesión</b>. Va cifrado: la llave está en el enlace y tu intermediario solo guarda texto ilegible.</p>
    <label>Tu nombre en el enlace<input id="cpN" value="${esc(c&&c.nombre||nom)}" placeholder="Organizador"></label>
    <label class="iaP"><input type="checkbox" checked disabled> Gastos y saldos (siempre)</label>
    <label class="iaP"><input type="checkbox" id="cpP" ${!c||c.plan?"checked":""}> Itinerario y lista para llevar</label>
    <label class="iaP"><input type="checkbox" id="cpL" ${c&&c.lugar?"checked":""}> El lugar del plan${g.lugar?" ("+esc(g.lugar)+")":""}</label>
    <label class="iaP"><input type="checkbox" id="cpPg" ${c&&c.pagos?"checked":""}> Datos de pago (Nequi, Bre-B…) para que sepan a dónde transferir${viConPago(g)?"":" · aún no has anotado ninguno"}</label>
    <label class="iaP"><input type="checkbox" id="cpF" ${c&&c.fotos?"checked":""}> Fotos del álbum en miniatura (${fotosG(g).length}; sin ubicación ni datos de la cámara)</label>
    <label class="iaP"><input type="checkbox" id="cpA" ${c&&c.aportes?"checked":""}> <b>Permitir que propongan</b> gastos, pagos e ideas (no entran hasta que los apruebes)</label>
    <p class="small muted">Tus notas, Finanzas, Salud y los demás planes nunca se comparten. Lo compartido se actualiza solo cuando cambias este plan.</p>
    ${c?`<label>Enlace<input id="cpU" readonly value="${esc(cpEnlace(g))}" style="width:100%"></label>${cpWaHtml(g)}`:""}`,
    [...(c?[["Dejar de compartir","",async()=>{if(!confirm("¿Dejar de compartir? El enlace dejará de funcionar y se borran las propuestas pendientes."))return;try{await cpFetch("/comp/"+c.id+"/borrar",{method:"POST",body:"{}"})}catch(e){if(!confirm("No se pudo borrar del intermediario ("+e.message+"). ¿Quitarlo igual de Memphis?"))return}
      delete g.comp;delete CP.ap[g.id];g.editado=new Date().toISOString();changed();cerrar();render();aviso("🔗 Ya no se comparte")}],["📋 Copiar","",()=>cpCopiar(g)]]:[]),["Cancelar","",cerrar],
     [c?"Guardar":"Crear enlace","p",async()=>{const n=$("#cpN").value.trim();try{localStorage.setItem("memphisCompNombre",n)}catch(e){}
      const nuevo=!g.comp;g.comp=Object.assign(g.comp||{id:cpB64.de(crypto.getRandomValues(new Uint8Array(16))),k:cpB64.de(crypto.getRandomValues(new Uint8Array(32))),creado:new Date().toISOString()},{nombre:n,plan:$("#cpP").checked,lugar:$("#cpL").checked,fotos:$("#cpF").checked,aportes:$("#cpA").checked,pagos:!!($("#cpPg")&&$("#cpPg").checked)});
      const b=document.querySelector('#dlg button.p');if(b){b.disabled=true;b.textContent="Publicando…"}
      try{await cpPublicar(g,true)}catch(e){if(nuevo)delete g.comp;alert("No se pudo publicar: "+e.message);if(b){b.disabled=false;b.textContent="Crear enlace"}return}
      g.editado=new Date().toISOString();changed();cerrar();render();cpCopiar(g,true)}]])}
// 💬 enviar el enlace por WhatsApp: abre WhatsApp con el mensaje listo (tú decides si lo envías). Usa el teléfono guardado
// en la persona de tus contactos ligada al plan; también se puede escribir otro número.
function waNum(t){let d=String(t||"").replace(/[^\d+]/g,"");if(d.startsWith("+"))d=d.slice(1);else if(/^3\d{9}$/.test(d))d="57"+d;return/^\d{8,15}$/.test(d)?d:""}
function telDe(p){const f=p&&p.ficha&&(S.fichas||[]).find(x=>x.id===p.ficha)||(S.fichas||[]).find(x=>x.tipo==="persona"&&p&&x.nombre.toLowerCase()===String(p.n||"").toLowerCase());return f&&f.datos&&(f.datos.tel||[])[0]||""}
function cpWa(g,num,nombre){const n=waNum(num);if(!n){alert("Ese número no parece válido. Escríbelo con indicativo, p. ej. +57 300 123 4567");return}
  const t=`Hola${nombre?" "+nombre.split(" ")[0]:""}, aquí está «${g.nombre}» en Memphis (gastos compartidos): ${cpEnlace(g)}`;window.open("https://wa.me/"+n+"?text="+encodeURIComponent(t),"_blank","noopener")}
function cpWaHtml(g){const P=(g.personas||[]).map(p=>({p,t:telDe(p)})).filter(x=>x.t);
  setTimeout(()=>{document.querySelectorAll("[data-cpwa]").forEach(b=>b.onclick=()=>{const x=P[+b.dataset.cpwa];if(x)cpWa(g,x.t,x.p.n)});const o=$("#cpWaO");if(o)o.onclick=()=>cpWa(g,$("#cpWaN").value,"")},0);
  return`<div class="small" style="margin-top:8px"><b>💬 Enviar por WhatsApp</b></div><div class="filters" style="margin:4px 0">${P.map((x,i)=>`<button type="button" class="b s" data-cpwa="${i}" title="${esc(x.t)}">💬 ${esc(x.p.n)}</button>`).join("")}</div>
    <div style="display:flex;gap:6px"><input id="cpWaN" type="tel" inputmode="tel" placeholder="Otro número (+57 300…)" style="flex:1"><button type="button" class="b s" id="cpWaO">💬 Enviar</button></div>
    ${P.length?"":'<p class="small muted">Si guardas el teléfono de una persona del plan (en «Editar plan» › Teléfono o correo), aparecerá aquí.</p>'}`}
async function cpCopiar(g,nuevo){const u=cpEnlace(g),t=`${g.nombre} · gastos compartidos en Memphis`;
  if(nuevo&&navigator.share&&matchMedia("(pointer:coarse)").matches){try{await navigator.share({title:t,url:u});return}catch(e){}}
  try{await navigator.clipboard.writeText(u);aviso("🔗 Enlace copiado. Envíalo a quienes van contigo.")}catch(e){prompt("Copia el enlace:",u)}}
// ---------------------------------------------------------------- propuestas recibidas
async function cpTraerAportes(forzar){if(!S||!S.calext||!S.calext.proxy||!S.calext.clave)return;if(!forzar&&Date.now()-CP.ult<5*60000)return;CP.ult=Date.now();let nuevas=0;
  for(const g of S.grupos||[]){if(!g.comp||!g.comp.aportes)continue;try{const r=await cpFetch("/comp/"+g.comp.id+"/aportes");const L=[];for(const x of r.aportes||[]){try{L.push({id:x.id,t:x.t,d:await cpDescifrar(g.comp.k,x)})}catch(e){L.push({id:x.id,t:x.t,mal:true})}}
    const antes=new Set((CP.ap[g.id]||[]).map(x=>x.id));nuevas+=L.filter(x=>!antes.has(x.id)).length;CP.ap[g.id]=L}catch(e){console.warn("aportes",e)}}
  if(nuevas&&!forzar)aviso(`📨 ${nuevas} ${nuevas===1?"propuesta nueva":"propuestas nuevas"} en ✈️ Viajes`);if(typeof MOD!=="undefined"&&MOD==="via")render()}
function cpDesc(g,d){const n=id=>viNom(g,id);if(!d)return"(no se pudo leer)";const q=d.quien?n(d.quien):"Alguien";
  if(d.tipo==="gasto")return`${esc(q)} propone el gasto <b>${esc(d.concepto||"Gasto")}</b> de ${viM(d.monto,g)} · pagó ${esc(n(d.pago))} · entre ${Object.keys(d.partes||{}).map(k=>esc(n(k))).join(", ")}${d.fecha?" · "+fechaCorta(d.fecha):""}`;
  if(d.tipo==="pago")return`${esc(q)} registra que <b>${esc(n(d.de))} le pagó ${viM(d.monto,g)} a ${esc(n(d.a))}</b>${d.fecha?" · "+fechaCorta(d.fecha):""}`;
  if(d.tipo==="plan")return`${esc(q)} sugiere ${d.lista==="llevar"?"llevar":"en el itinerario"}: <b>${esc(d.t)}</b>${d.fecha?" · "+fechaCorta(d.fecha):""}${d.hora?" "+esc(d.hora):""}`;
  return esc(q)+": "+esc(d.msg||"")}
function cpValida(g,d){const ids=new Set(viGente(g).map(p=>p.id)),num=v=>isFinite(+v)&&+v>0&&+v<1e10,fe=v=>/^\d{4}-\d\d-\d\d$/.test(v||"");
  if(!d)return"No se pudo leer";if(d.tipo==="gasto"){if(!num(d.monto))return"Valor no válido";if(!ids.has(d.pago))return"Quien pagó ya no está en el plan";const k=Object.keys(d.partes||{});if(!k.length||k.some(x=>!ids.has(x)||!(+d.partes[x]>=0)))return"Hay personas que ya no están en el plan";
    const s=k.reduce((a,x)=>a+ +d.partes[x],0);if(Math.abs(s-d.monto)>1)return"Las partes no suman el total";return""}
  if(d.tipo==="pago")return!num(d.monto)?"Valor no válido":!ids.has(d.de)||!ids.has(d.a)||d.de===d.a?"Personas no válidas":"";if(d.tipo==="plan")return String(d.t||"").trim()?"":"Vacío";return""}
async function cpResolver(g,ap,ok){const d=ap.d;if(ok){const err=cpValida(g,d);if(err){alert("No se puede aprobar: "+err);return}const ah=new Date().toISOString(),f=/^\d{4}-\d\d-\d\d$/.test(d.fecha||"")?d.fecha:hoyISO();
    if(d.tipo==="gasto"){const partes={};for(const [k,v] of Object.entries(d.partes))if(+v>0)partes[k]=Math.round(+v*100)/100;(S.gcomp=S.gcomp||[]).push({id:uid(),grupo:g.id,tipo:"gasto",fecha:f,concepto:String(d.concepto||"Gasto").slice(0,200),monto:Math.round(+d.monto*100)/100,pago:d.pago,partes,modo:"montos",de:"",a:"",movId:"",nota:"📨 Propuesto por "+viNom(g,d.quien),creado:ah,editado:""})}
    else if(d.tipo==="pago")(S.gcomp=S.gcomp||[]).push({id:uid(),grupo:g.id,tipo:"pago",fecha:f,concepto:"Liquidación",monto:Math.round(+d.monto*100)/100,pago:d.de,partes:{},de:d.de,a:d.a,movId:"",modo:"igual",nota:"📨 "+viNom(g,d.quien),creado:ah,editado:""});
    else if(d.tipo==="plan")(g.plan=g.plan||[]).push({id:uid().slice(0,12),t:String(d.t).slice(0,300),fecha:/^\d{4}-\d\d-\d\d$/.test(d.fecha||"")?d.fecha:"",hora:/^\d\d:\d\d$/.test(d.hora||"")?d.hora:"",hecho:false,tipo:d.lista==="llevar"?"llevar":"plan"});
    g.editado=ah;changed()}
  try{await cpFetch("/comp/"+g.comp.id+"/aportes/ok",{method:"POST",body:JSON.stringify({ids:[ap.id]})})}catch(e){aviso("⚠️ No se pudo quitar del intermediario: "+e.message)}
  CP.ap[g.id]=(CP.ap[g.id]||[]).filter(x=>x.id!==ap.id);render();aviso(ok?"✅ Propuesta aprobada":"Propuesta descartada")}
function vAportes(g){const L=CP.ap[g.id]||[];if(!L.length)return"";return`<div class="card cpAp"><h2>📨 Propuestas por aprobar (${L.length})</h2>${L.map((a,i)=>`<div class="vrow"><span style="flex:1" class="small">${a.mal?"(No se pudo leer: ¿se cambió la llave?)":cpDesc(g,a.d)}</span>${a.mal?"":`<button class="b s p" data-cpok="${i}">Aprobar</button>`}<button class="b s" data-cpno="${i}">Descartar</button></div>`).join("")}</div>`}
window.addEventListener("load",()=>{
  const vg=window.vGrupo;if(typeof vg==="function")vGrupo=function(g){let h=vg.apply(this,arguments);
    const est=g.comp?`<div class="small cpEst">🔗 Compartido${g.comp.aportes?" · pueden proponer":" · solo ver"} · <a href="#" id="cpVer">opciones</a> · <a href="#" id="cpCop">copiar enlace</a></div>`:"";
    h=h.replace('<button class="b s" id="viE">','<button class="b s" id="cpB" title="Compartir con un enlace">🔗 Compartir</button><button class="b s" id="viE">');
    const i=h.indexOf('<div class="kpis">');return i<0?h:h.slice(0,i)+est+vAportes(g)+h.slice(i)};
  const bg=window.bindGrupo;if(typeof bg==="function")bindGrupo=function(){bg.apply(this,arguments);const g=grupoDe(VI.g);if(!g)return;const b=$("#cpB");if(b)b.onclick=()=>dlgCompartir(g);
    const v=$("#cpVer");if(v)v.onclick=e=>{e.preventDefault();dlgCompartir(g)};const c=$("#cpCop");if(c)c.onclick=e=>{e.preventDefault();cpCopiar(g)};
    document.querySelectorAll("[data-cpok]").forEach(x=>x.onclick=()=>cpResolver(g,CP.ap[g.id][+x.dataset.cpok],true));document.querySelectorAll("[data-cpno]").forEach(x=>x.onclick=()=>cpResolver(g,CP.ap[g.id][+x.dataset.cpno],false))};
  const vv=window.vViajes;if(typeof vv==="function")vViajes=function(){const r=vv.apply(this,arguments);if(VI.vista==="lista")document.querySelectorAll("[data-vg]").forEach(e=>{const g=grupoDe(e.dataset.vg),n=(CP.ap[e.dataset.vg]||[]).length;if(g&&g.comp){const ih=e.querySelector(".ih");if(ih)ih.insertAdjacentHTML("beforeend",`<span class="chip">🔗</span>${n?`<span class="chip cpN">📨 ${n}</span>`:""}`)}});cpTraerAportes(false);return r};
  const ch=window.changed;if(typeof ch==="function")changed=function(){const r=ch.apply(this,arguments);clearTimeout(CP.tc);CP.tc=setTimeout(cpRevisarCambios,1500);return r};
  setTimeout(()=>{if(S&&(S.grupos||[]).some(g=>g.comp&&g.comp.aportes))cpTraerAportes(false)},6000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&S&&(S.grupos||[]).some(g=>g.comp&&g.comp.aportes))cpTraerAportes(false)});
});
