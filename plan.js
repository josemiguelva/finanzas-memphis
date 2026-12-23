"use strict";
// Memphis · vista pública de un plan compartido. Todo se descifra aquí, en tu navegador: la llave está después del «#»
// del enlace y nunca se envía a ningún servidor. Las propuestas también salen cifradas y el organizador las aprueba.
const $=s=>document.querySelector(s),esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const B={de:b=>{let s="";const u=new Uint8Array(b);for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")},
  a:t=>{t=String(t).replace(/-/g,"+").replace(/_/g,"/");while(t.length%4)t+="=";const s=atob(t),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u}};
const TIPOS={viaje:"✈️ Viaje",paseo:"🌿 Paseo",salida:"🍽 Salida",evento:"🎉 Evento",otro:"👥 Plan"};
const H={id:"",k:"",w:"",llave:null,p:null,aportes:false};
const hoy=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const fecha=f=>{if(!f)return"";const d=new Date(f+"T12:00:00");return d.toLocaleDateString("es-CO",{weekday:"short",day:"numeric",month:"short"})};
const dinero=v=>H.p&&H.p.moneda&&H.p.moneda!=="COP"?H.p.moneda+" "+(+v).toLocaleString("es-CO",{maximumFractionDigits:2}):"$"+Math.round(+v).toLocaleString("es-CO");
const gente=()=>[{id:"yo",n:H.p.yo||"Organizador"},...(H.p.personas||[])];
const nom=id=>(gente().find(p=>p.id===id)||{}).n||"(alguien)";
const num=t=>{t=String(t||"").replace(/[^\d,.-]/g,"");if(/,\d{1,2}$/.test(t))t=t.replace(/\./g,"").replace(",",".");else t=t.replace(/[.,](?=\d{3}\b)/g,"").replace(",",".");return+t||0};
function aviso(t){const a=$("#av");a.textContent=t;a.style.display="block";clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.style.display="none",4000)}
function error(t){$("#app").innerHTML=`<div class="card"><h2>No se pudo abrir el plan</h2><p>${esc(t)}</p><p class="sm mu">Pide al organizador que te envíe el enlace de nuevo.</p></div>`}
function saldos(){const S={};for(const p of gente())S[p.id]=0;for(const x of H.p.gastos||[]){if(x.tipo==="pago"){S[x.de]=(S[x.de]||0)+x.monto;S[x.a]=(S[x.a]||0)-x.monto;continue}for(const [k,v] of Object.entries(pagosDe(x)))S[k]=(S[k]||0)+v;for(const [k,v] of Object.entries(x.partes||{}))S[k]=(S[k]||0)-v}return S}
const pagosDe=x=>x.pagos&&Object.keys(x.pagos).length>=2?x.pagos:{[x.pago]:x.monto};
const pagar=id=>(H.p.pagar||{})[id]||"";
function transf(S){const D=[],C=[];for(const [k,v] of Object.entries(S)){if(v<-.5)D.push([k,-v]);else if(v>.5)C.push([k,v])}D.sort((a,b)=>b[1]-a[1]);C.sort((a,b)=>b[1]-a[1]);const T=[];let i=0,j=0;
  while(i<D.length&&j<C.length){const m=Math.min(D[i][1],C[j][1]);T.push({de:D[i][0],a:C[j][0],m});D[i][1]-=m;C[j][1]-=m;if(D[i][1]<.5)i++;if(C[j][1]<.5)j++}return T}
const soy=()=>{try{return localStorage.getItem("memphisPlanSoy:"+H.id)||""}catch(e){return""}};
const misProp=()=>{try{return JSON.parse(localStorage.getItem("memphisPlanProp:"+H.id)||"[]")}catch(e){return[]}};
function pintar(){const p=H.p,S=saldos(),T=transf(S),tot=(p.gastos||[]).filter(x=>x.tipo==="gasto").reduce((a,x)=>a+x.monto,0),yo=soy(),mp=misProp();
  const pl=(p.plan||[]).filter(x=>x.tipo==="plan").sort((a,b)=>((a.fecha||"9")+(a.hora||"")).localeCompare((b.fecha||"9")+(b.hora||""))),ll=(p.plan||[]).filter(x=>x.tipo==="llevar");
  $("#app").innerHTML=`<h1>${esc(p.nombre)}</h1><div class="mu sm">${TIPOS[p.tipo]||"Plan"}${p.desde?" · "+fecha(p.desde)+(p.hasta&&p.hasta!==p.desde?" – "+fecha(p.hasta):""):""}${p.lugar?" · 📍 "+esc(p.lugar):""} · ${gente().map(x=>esc(x.n)).join(", ")}</div>
  <div class="kp"><div><span class="mu sm">Total</span><b>${dinero(tot)}</b></div>${yo&&S[yo]!=null?`<div><span class="mu sm">${esc(nom(yo))}</span><b class="${S[yo]>.5?"pos":S[yo]<-.5?"neg":""}">${Math.abs(S[yo])<.5?"a paz y salvo":(S[yo]>0?"te deben ":"debes ")+dinero(Math.abs(S[yo]))}</b></div>`:""}${p.presupuesto?`<div><span class="mu sm">Presupuesto</span><b>${Math.round(tot/p.presupuesto*100)}% de ${dinero(p.presupuesto)}</b></div>`:""}</div>
  <div class="card"><h2>🙋 ¿Quién eres?</h2><select id="soy"><option value="">Elige tu nombre</option>${gente().map(x=>`<option value="${esc(x.id)}" ${yo===x.id?"selected":""}>${esc(x.n)}</option>`).join("")}</select></div>
  ${H.aportes?`<div class="btns"><button class="b p" id="pG">+ Proponer un gasto</button><button class="b" id="pP">🤝 Registrar un pago</button>${p.plan?'<button class="b" id="pI">💡 Sugerir algo</button>':""}</div>`:""}
  ${mp.length?`<div class="card"><h2>📨 Lo que propusiste</h2>${mp.slice(-8).reverse().map(x=>`<div class="row"><span class="sm">${esc(x.txt)}</span><span class="chip">pendiente o aprobado</span></div>`).join("")}<p class="sm mu">El organizador las revisa; cuando las aprueba aparecen abajo.</p></div>`:""}
  <div class="card"><h2>⚖️ Cómo quedan</h2>${gente().map(x=>{const v=S[x.id]||0;return`<div class="row"><span>${esc(x.n)}</span><b class="${v>.5?"pos":v<-.5?"neg":""}">${Math.abs(v)<.5?"a paz y salvo":v>0?"le deben "+dinero(v):"debe "+dinero(-v)}</b></div>`}).join("")}
    <h2 style="margin-top:12px">🤝 Para quedar a paz y salvo</h2>${T.length?T.map(t=>`<div class="row"><span>${esc(nom(t.de))} → ${esc(nom(t.a))}${pagar(t.a)?`<br><span class="sm mu">💳 ${esc(pagar(t.a))}</span>`:""}</span><b>${dinero(t.m)}</b>${pagar(t.a)?`<button class="b" data-cp="${esc(t.a)}" title="Copiar datos de pago">📋</button>`:""}</div>`).join(""):'<p class="pos">Todos a paz y salvo. 👌</p>'}</div>
  <div class="card"><h2>🧾 Gastos</h2>${(p.gastos||[]).length?(p.gastos||[]).map(x=>x.tipo==="pago"?`<div class="row"><span>🤝 ${esc(nom(x.de))} le pagó a ${esc(nom(x.a))} <span class="sm mu">${fecha(x.fecha)}</span></span><b>${dinero(x.monto)}</b></div>`
     :`<div class="row"><span>${esc(x.concepto)} <span class="sm mu">${fecha(x.fecha)} · pagó ${Object.keys(pagosDe(x)).map(k=>esc(nom(k))).join(" y ")} · entre ${Object.keys(x.partes||{}).map(k=>esc(nom(k))+(x.partes[k]?" "+dinero(x.partes[k]):"")).join(", ")}${(x.items||[]).length?`<br>🧾 ${x.items.map(i=>esc(i.t||"Ítem")+" "+dinero(i.v)).join(" · ")}${x.propina?" · propina "+x.propina+" %":""}`:""}</span></span><b>${dinero(x.monto)}</b></div>`).join(""):'<p class="mu">Aún no hay gastos.</p>'}</div>
  ${p.plan?`<div class="card"><h2>🗓 Itinerario</h2>${pl.map(x=>`<div class="row"><span>${x.hecho?"✅":"▫️"} ${x.fecha?`<b class="sm">${fecha(x.fecha)}${x.hora?" "+esc(x.hora):""}</b> `:""}${esc(x.t)}</span></div>`).join("")||'<p class="mu sm">Sin itinerario todavía.</p>'}
    ${ll.length?`<h2 style="margin-top:12px">🎒 Para llevar</h2>${ll.map(x=>`<div class="row"><span>${x.hecho?"✅":"▫️"} ${esc(x.t)}</span></div>`).join("")}`:""}</div>`:""}
  ${(p.fotos||[]).length?`<div class="card"><h2>📷 Álbum</h2><div class="fotos">${p.fotos.map((f,i)=>`<img src="${f.d}" alt="Foto del ${esc(fecha(f.f))}" data-f="${i}" loading="lazy">`).join("")}</div></div>`:""}
  <p class="sm mu">Actualizado ${new Date(p.publicado).toLocaleString("es-CO",{dateStyle:"medium",timeStyle:"short"})}. Esta página no guarda nada en ningún servidor salvo lo que propongas, cifrado.</p>`;
  document.querySelectorAll("[data-cp]").forEach(b=>b.onclick=async()=>{const t=pagar(b.dataset.cp);try{await navigator.clipboard.writeText(t);aviso("📋 Datos de pago copiados")}catch(e){prompt("Copia los datos de pago:",t)}});
  $("#soy").onchange=e=>{try{localStorage.setItem("memphisPlanSoy:"+H.id,e.target.value)}catch(er){}pintar()};
  document.querySelectorAll("[data-f]").forEach(im=>im.onclick=()=>{const v=$("#ver");v.querySelector("img").src=im.src;v.style.display="flex"});$("#ver").onclick=()=>$("#ver").style.display="none";
  const g=$("#pG");if(g)g.onclick=()=>formGasto();const pp=$("#pP");if(pp)pp.onclick=()=>formPago();const pi=$("#pI");if(pi)pi.onclick=()=>formIdea()}
function pedirSoy(){const y=soy();if(!y){aviso("Primero elige quién eres");$("#soy").focus();return""}return y}
function abrir(html,enviar){const d=$("#dl");d.innerHTML=`<form method="dialog">${html}<div class="btns" style="justify-content:flex-end"><button class="b" value="no" type="button" id="dCan">Cancelar</button><button class="b p" id="dOk" type="button">Enviar</button></div><p class="sm mu">Llega cifrada al organizador; no cuenta hasta que la apruebe.</p></form>`;
  d.showModal();$("#dCan").onclick=()=>d.close();$("#dOk").onclick=async()=>{const o=enviar();if(!o)return;$("#dOk").disabled=true;try{await proponer(o.d,o.txt);d.close();aviso("📨 Enviado. El organizador lo revisará.");pintar()}catch(e){aviso(e.message);$("#dOk").disabled=false}}}
function formGasto(){const y=pedirSoy();if(!y)return;abrir(`<h2>🧾 Proponer un gasto</h2><label>Concepto</label><input id="fC" placeholder="Almuerzo, taxi…"><label>Valor${H.p.moneda!=="COP"?" ("+esc(H.p.moneda)+")":""}</label><input id="fV" inputmode="decimal"><label>Fecha</label><input type="date" id="fF" value="${hoy()}">
  <label>¿Quién pagó?</label><select id="fP">${gente().map(x=>`<option value="${esc(x.id)}" ${x.id===y?"selected":""}>${esc(x.n)}</option>`).join("")}</select>
  <label>Se divide en partes iguales entre</label>${gente().map(x=>`<label class="chk"><input type="checkbox" data-e="${esc(x.id)}" checked> ${esc(x.n)}</label>`).join("")}`,()=>{
    const v=num($("#fV").value),ids=[...document.querySelectorAll("[data-e]:checked")].map(c=>c.dataset.e),c=$("#fC").value.trim()||"Gasto";if(!(v>0)){aviso("Escribe el valor");return null}if(!ids.length){aviso("Elige entre quiénes se divide");return null}
    const parte=Math.floor(v/ids.length*100)/100,partes={};let r=Math.round((v-parte*ids.length)*100)/100;for(const k of ids){partes[k]=parte;if(r>0){partes[k]=Math.round((partes[k]+.01)*100)/100;r=Math.round((r-.01)*100)/100}}
    return{d:{tipo:"gasto",quien:y,concepto:c.slice(0,200),monto:v,fecha:$("#fF").value,pago:$("#fP").value,partes},txt:`${c} · ${dinero(v)}`}})}
function formPago(){const y=pedirSoy();if(!y)return;const T=transf(saldos()),t=T.find(x=>x.de===y)||T[0];abrir(`<h2>🤝 Registrar un pago</h2><label>¿Quién pagó?</label><select id="fD">${gente().map(x=>`<option value="${esc(x.id)}" ${(t?t.de:y)===x.id?"selected":""}>${esc(x.n)}</option>`).join("")}</select>
  <label>¿A quién?</label><select id="fA">${gente().map(x=>`<option value="${esc(x.id)}" ${t&&t.a===x.id?"selected":""}>${esc(x.n)}</option>`).join("")}</select><label>Valor</label><input id="fV" inputmode="decimal" value="${t?Math.round(t.m):""}"><label>Fecha</label><input type="date" id="fF" value="${hoy()}">`,()=>{
    const v=num($("#fV").value),de=$("#fD").value,a=$("#fA").value;if(!(v>0)){aviso("Escribe el valor");return null}if(de===a){aviso("Elige dos personas distintas");return null}return{d:{tipo:"pago",quien:y,de,a,monto:v,fecha:$("#fF").value},txt:`${nom(de)} → ${nom(a)} · ${dinero(v)}`}})}
function formIdea(){const y=pedirSoy();if(!y)return;abrir(`<h2>💡 Sugerir algo</h2><label>¿Qué?</label><input id="fT" placeholder="Visitar el mirador, llevar linterna…"><label>¿Dónde va?</label><select id="fL"><option value="plan">Itinerario</option><option value="llevar">Para llevar</option></select><label>Fecha (opcional)</label><input type="date" id="fF"><label>Hora (opcional)</label><input type="time" id="fH">`,()=>{
    const t=$("#fT").value.trim();if(!t){aviso("Escribe la sugerencia");return null}return{d:{tipo:"plan",quien:y,t:t.slice(0,300),lista:$("#fL").value,fecha:$("#fF").value,hora:$("#fH").value},txt:"💡 "+t}})}
async function proponer(d,txt){const iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:"AES-GCM",iv},H.llave,new TextEncoder().encode(JSON.stringify({...d,v:1,enviado:new Date().toISOString()})));
  const r=await fetch(`https://${H.w}/comp/${H.id}/aporte`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({c:B.de(c),iv:B.de(iv)})});if(!r.ok)throw new Error((await r.text()).slice(0,160)||"No se pudo enviar");
  const L=misProp();L.push({txt,t:Date.now()});try{localStorage.setItem("memphisPlanProp:"+H.id,JSON.stringify(L.slice(-30)))}catch(e){}}
async function iniciar(){const m=location.hash.slice(1).match(/^([\w-]{20,40})\.([\w-]{40,50})@([\w.-]+\.workers\.dev)$/);if(!m){error("El enlace está incompleto.");return}
  [,H.id,H.k,H.w]=m;try{H.llave=await crypto.subtle.importKey("raw",B.a(H.k),"AES-GCM",false,["encrypt","decrypt"])}catch(e){error("La llave del enlace no es válida.");return}
  let o;try{const r=await fetch(`https://${H.w}/comp/${H.id}`,{cache:"no-store"});if(!r.ok){error(await r.text());return}o=await r.json()}catch(e){error("Sin conexión con el servidor del organizador.");return}
  try{H.p=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:B.a(o.iv)},H.llave,B.a(o.c))))}catch(e){error("No se pudo descifrar: el enlace no corresponde a este plan.");return}
  H.aportes=!!o.aportes;document.title=H.p.nombre+" · plan compartido";pintar()}
window.addEventListener("hashchange",iniciar);iniciar();
