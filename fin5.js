"use strict";
// =====================================================================================================
// Memphis · FINANZAS ORDENADAS (v5). Solo orden y visualización encima de lo que ya existe; no cambia el esquema de datos.
//  · Una sola fila de pestañas (sin grupos), en orden de uso, con 🔁 Recurrentes y ✅ Por revisar siempre a la vista y con contador.
//  · ⇪ Importar: una sola ventana con pestañas (Foto/Recibo · PDF/Extracto · SMS/Mensaje · CSV/Excel · Pegar texto).
//  · Editor de movimiento en 3 pestañas (Esencial · Banco y contabilidad · Soportes y garantías) + «¿Es el pago de un recurrente?».
//  · Recurrentes: «✔ Ya lo pagué» pide el valor real (servicios variables), y el vínculo gasto ↔ recurrente se ve desde los dos lados.
//  · Inicio: el mes en 4 números de un solo cálculo, topes con semáforo honesto, garantías pasan a Vencimientos.
//  · Duplicados por ventana (misma cuenta y valor a ≤2 días) → Por revisar, con acciones en grupo y «crear regla».
// =====================================================================================================
const FIN_ORDEN=["inicio","mov","rev","rec","venc","deu","resumen","graf","reg","cfg"];
let F5V=0;const F5C={k:"",rec:0,rev:0};
function f5Cuentas(){const k=F5V+"|"+((typeof S!=="undefined"&&S&&S.mov)||[]).length+"|"+hoyISO();if(F5C.k===k)return F5C;F5C.k=k;
  try{F5C.rev=S.mov.filter(m=>m.revisar||m.conciliacion==="solo_banco"&&isGastoAnotable(m)&&!m.revisado).length}catch(e){F5C.rev=0}
  try{F5C.rec=alertasRec().filter(x=>x.est==="atrasado"||x.est==="pendiente").length}catch(e){F5C.rec=0}return F5C}
function irTabFin(t){TAB=t;document.querySelectorAll("#tabs button[data-t]").forEach(x=>x.classList.toggle("on",x.dataset.t===t));render()}

// ---------------------------------------------------------------- 1 · navegación en una fila
function prepararGruposFin(){const n=$("#tabs");if(!n||n.dataset.f5)return;n.dataset.f5="1";
  const resto=[...n.querySelectorAll("button[data-t]")].filter(b=>!FIN_ORDEN.includes(b.dataset.t));
  for(const t of FIN_ORDEN){const b=n.querySelector(`button[data-t="${t}"]`);if(b)n.appendChild(b)}for(const b of resto)n.appendChild(b);
  n.addEventListener("click",ev=>{const b=ev.target.closest("button[data-t]");if(b)setTimeout(()=>centrarTabFin(true),0)});
  new MutationObserver(()=>pintarGruposFin()).observe(n,{subtree:true,attributes:true,attributeFilter:["class"]});pintarGruposFin()}
function pintarGruposFin(){const n=$("#tabs");if(!n)return;n.querySelectorAll(".fgOff").forEach(b=>b.classList.remove("fgOff"));if(typeof S==="undefined"||!S)return;const C=f5Cuentas();
  for(const [t,v] of [["rec",C.rec],["rev",C.rev]]){const b=n.querySelector(`button[data-t="${t}"]`);if(!b)continue;const s=v?String(v):"";if(b.dataset.n!==s){if(s)b.dataset.n=s;else delete b.dataset.n}}}
function centrarTabFin(suave){const n=$("#tabs"),b=n&&n.querySelector("button.on");if(!b||n.scrollWidth<=n.clientWidth+2)return;const x=b.offsetLeft-(n.clientWidth-b.offsetWidth)/2;n.scrollTo({left:Math.max(0,x),behavior:suave?"smooth":"auto"})}

// ---------------------------------------------------------------- 2 · ⇪ Importar en una sola ventana
const IMP5=[["foto","📷 Foto / Recibo"],["pdf","📄 PDF / Extracto"],["sms","💬 SMS / Mensaje"],["csv","📊 CSV / Excel"],["txt","📋 Pegar texto"]];
let IMP5T="sms";
function importar(pest){if(pest)IMP5T=pest;
  dlg("⇪ Importar movimientos",`<nav class="tabs5" id="imp5T">${IMP5.map(([k,l])=>`<button type="button" data-ip="${k}">${l}</button>`).join("")}</nav>
   <section data-ipp="foto"><p class="small">Toma o elige la foto de un recibo o factura. Se lee en tu equipo (total, fecha y comercio); si ya hay un gasto igual le pega la foto, si no abre uno nuevo para que lo confirmes.</p><button class="b p" id="ihFoto">📷 Tomar o elegir foto</button></section>
   <section data-ipp="pdf"><p class="small">Memphis no lee el PDF del extracto directamente. Pásalo por tu convertidor de extractos y elige aquí el <b>CSV</b> que genera (<i>movimientos_cuentas.csv</i>, <i>movimientos_tarjetas.csv</i>, <i>resumen_tarjetas.csv</i> o <i>tasas_tarjetas.csv</i>).</p><button class="b p" data-iarch="1">📄 Elegir CSV del extracto…</button><p class="small muted">Para el PDF de una factura de un gasto: ábrelo y adjúntalo en la pestaña «Soportes» del movimiento.</p></section>
   <section data-ipp="sms data-ipp2"><label for="iTx" style="margin-top:0" id="iTxL">Pega uno o varios mensajes del banco</label><textarea id="iTx" style="min-height:130px"></textarea>
    <div class="filters" style="margin:6px 0"><button class="b p" id="iAnal">🔎 Revisar lo pegado</button></div></section>
   <section data-ipp="csv"><p class="small">CSV o Excel del convertidor o de la sucursal virtual de tu banco o billetera. Si no reconozco las columnas, te pregunto cuál es cada una.</p><button class="b p" data-iarch="1">📊 Elegir archivo (CSV o Excel)…</button></section>
   <label>Cuenta por defecto (si no lo dice)</label><input id="iCu" list="lCu2" value="${esc(S.cuentas[0]||"")}"><datalist id="lCu2">${S.cuentas.map(c=>`<option>${esc(c)}</option>`).join("")}</datalist>
   <p class="small muted" style="margin-top:8px">Antes de guardar ves la lista: lo que <b>ya existe</b> o <b>borraste antes</b> llega desmarcado, y lo que se parece mucho a otro movimiento (misma cuenta y valor a ≤2 días) queda en ✅ Por revisar para que decidas.</p>`,
   [["Cancelar","",cerrar]]);
  const pinta=()=>{document.querySelectorAll("#imp5T [data-ip]").forEach(b=>b.classList.toggle("on",b.dataset.ip===IMP5T));
    document.querySelectorAll("#dlgB [data-ipp]").forEach(s=>{const ks=s.dataset.ipp.split(" ");s.hidden=!(ks.includes(IMP5T)||(IMP5T==="txt"&&ks.includes("sms")))});
    const t=$("#iTx");if(t){t.placeholder=IMP5T==="txt"?"Pega una tabla copiada (de Excel, de la web del banco…) o texto con varios movimientos":"«Compraste $50.900 en … con tu T.Cred *1234», «Pagaste…», «Transferiste…», correos de Nequi…";$("#iTxL").textContent=IMP5T==="txt"?"Pega una tabla o texto":"Pega uno o varios mensajes del banco"}
    const iCu=$("#iCu");if(iCu){iCu.hidden=IMP5T==="foto";iCu.previousElementSibling.hidden=IMP5T==="foto"}};
  pinta();$("#imp5T").onclick=e=>{const b=e.target.closest("[data-ip]");if(!b)return;IMP5T=b.dataset.ip;pinta()};
  $("#ihFoto").onclick=()=>{cerrar();if(typeof elegirFotoRecibo==="function")elegirFotoRecibo();else aviso("La lectura de recibos no está disponible")};
  document.querySelectorAll("#dlgB [data-iarch]").forEach(b=>b.onclick=()=>{MODO="mov";$("#fileIn").value="";$("#fileIn").click()});
  $("#iAnal").onclick=()=>{const t=$("#iTx").value;if(!t.trim()){$("#iTx").focus();return}const R=parseTexto(t,$("#iCu").value);if(!R||!R.length)return;previsualizar(R,"texto pegado");
    if(typeof NOENT!=="undefined"&&NOENT.length&&$("#dlgB"))$("#dlgB").insertAdjacentHTML("afterbegin",`<div class="card alerta small"><b>⚠️ ${NOENT.length} mensaje${NOENT.length>1?"s":""} sin entender</b> (no se importa${NOENT.length>1?"n":""}):${NOENT.slice(0,5).map(x=>`<div class="muted" style="margin-top:4px">«${esc(x)}»</div>`).join("")}<div style="margin-top:4px">Anótalo${NOENT.length>1?"s":""} a mano o envíaselo${NOENT.length>1?"s":""} a Claude para que Memphis aprenda ese formato.</div></div>`)}}

// ---------------------------------------------------------------- 3 · editor de movimiento en 3 pestañas
const ED5T=[["esen","Esencial"],["ban","Banco<span class=\"x5\"> y contabilidad</span>"],["sop","Soportes<span class=\"x5\"> y garantías</span>"]];
const ED5={id:null,antes:null,rec:undefined,guardando:false,obs:null,tab:"esen"};
function seccionEd5(el){if(el.id==="ed5T"||el.classList.contains("ed5p"))return null;const ids=[el.id,...[...el.querySelectorAll("[id]")].map(x=>x.id)];
  if(el.tagName==="LABEL"&&!el.querySelector("input,select,textarea")){const nx=el.nextElementSibling;if(nx)ids.push(nx.id,...[...nx.querySelectorAll("[id]")].map(x=>x.id))}
  const has=re=>ids.some(i=>i&&re.test(i));
  if(has(/^(adjL|adjT|adjF|adjC|adjU|adjAdd|eVenc|ocrB)$/)||/fecha_comercio_valor/.test(el.textContent||"")||/Garantías y vencimientos/.test(el.tagName==="LABEL"?el.textContent:""))return"sop";
  if(has(/^(eCo|eD|eN|eR|eRt|eDv)$/)||el.querySelector(".tipoDesc"))return"ban";
  return"esen"}
function armarTabsEd5(){const B=$("#dlgB");if(!B||!$("#eT")||$("#ed5T"))return;
  if(ED5.obs){ED5.obs.disconnect();ED5.obs=null}B.classList.add("ed5");B.insertAdjacentHTML("afterbegin",`<nav class="tabs5 ed5t" id="ed5T">${ED5T.map(([k,l])=>`<button type="button" data-e5="${k}">${l}<i></i></button>`).join("")}</nav>${ED5T.map(([k])=>`<div class="ed5p" data-e5p="${k}"></div>`).join("")}`);
  const mover=()=>{for(const el of [...B.children]){const s=seccionEd5(el),p=s&&B.querySelector(`[data-e5p="${s}"]`);if(p)p.appendChild(el)}};mover();
  ED5.obs=new MutationObserver(()=>{if(!$("#ed5T")){B.classList.remove("ed5");if(ED5.obs){ED5.obs.disconnect();ED5.obs=null}return}mover();puntosEd5()});ED5.obs.observe(B,{childList:true});$("#dlg").addEventListener("close",()=>{if(ED5.obs){ED5.obs.disconnect();ED5.obs=null}},{once:true});
  $("#ed5T").onclick=e=>{const b=e.target.closest("[data-e5]");if(b)tabEd5(b.dataset.e5)};tabEd5("esen");
  B.addEventListener("input",puntosEd5);B.addEventListener("change",puntosEd5);setTimeout(puntosEd5,80)}
function tabEd5(k){ED5.tab=k;document.querySelectorAll("#ed5T [data-e5]").forEach(b=>b.classList.toggle("on",b.dataset.e5===k));document.querySelectorAll("#dlgB [data-e5p]").forEach(p=>p.hidden=p.dataset.e5p!==k);const B=$("#dlgB");if(B)B.scrollTop=0}
function puntosEd5(){const v=id=>{const e=$("#"+id);return e&&String(e.value||"").trim()};
  const ban=!!(v("eCo")||v("eD")||v("eN")||v("eR")||v("eRt")||(v("eMon")&&v("eMon")!=="COP")),sop=!!((typeof ADJ!=="undefined"&&ADJ.length)||($("#eVenc")&&$("#eVenc").textContent.trim().length>20&&$("#eVenc [data-ve]")));
  const rev=!!v("eR");const set=(k,on,c)=>{const i=document.querySelector(`#ed5T [data-e5="${k}"] i`);if(i){i.className=on?(c||"dot"):"";i.title=on?(c==="dotw"?"Tiene algo por revisar":"Tiene datos"):""}};
  set("ban",ban,rev?"dotw":"dot");set("sop",sop)}

// ¿Es el pago de un recurrente?
function puntajeRec5(r,m){let p=0;try{if(coincideTexto(r,m))p+=5}catch(e){}if(r.categoria&&m.categoria&&normK(r.categoria)===normK(m.categoria))p+=2;if(r.comercio&&m.estab&&normK(r.comercio)===normK(m.estab))p+=4;
  const tol=r.unidad==="meses"||r.unidad==="anios"?10:3;let occ=[];try{occ=ocurrencias(r,restarDias(m.fecha,tol),restarDias(m.fecha,-tol))}catch(e){}if(!occ.length)return 0;
  const pend=occ.some(f=>{const pg=typeof recPagadoEn==="function"?recPagadoEn(r,f):null;return!pg||pg.id===m.id});if(!pend)return 0;p+=2;
  const mo=(vigenteEn(r,occ[0])||{}).monto;if(mo>0&&m.valor>0&&Math.abs(m.valor-mo)<=Math.max(1000,mo*0.25))p+=2;return p}
function recSugeridos5(m){return(S.rec||[]).filter(r=>r.activo!==false).map(r=>({r,p:puntajeRec5(r,m)})).filter(x=>x.p>=6).sort((a,b)=>b.p-a.p)}
function leerMovEd5(){const g=id=>($("#"+id)||{}).value||"";return{id:ED5.id||"",fecha:g("eF")||hoyISO(),estab:g("eE"),desc:g("eD"),concepto:g("eCo"),categoria:g("eK"),valor:parseNum(g("eV"))||0}}
function ponerRecEd5(){const esen=document.querySelector('#dlgB [data-e5p="esen"]')||$("#dlgB");if(!esen||$("#eRecW")||!(S.rec||[]).some(r=>r.activo!==false))return;
  const m0=ED5.id?S.mov.find(x=>x.id===ED5.id):null;ED5.rec=m0?m0.recId||"":"";
  const w=document.createElement("div");w.id="eRecW";w.className="card rsm rec5";const g=$("#dlgB .grid2");if(g&&g.parentElement===esen)g.after(w);else esen.prepend(w);pintarRecEd5()}
function pintarRecEd5(){const w=$("#eRecW");if(!w)return;const m=leerMovEd5(),sg=recSugeridos5(m).slice(0,4),act=(S.rec||[]).filter(r=>r.activo!==false).sort((a,b)=>a.nombre.localeCompare(b.nombre)),cur=ED5.rec||"";
  const sel=cur&&(S.rec||[]).find(r=>r.id===cur);const firma=cur+"|"+sg.map(x=>x.r.id).join(",");if(w.dataset.f===firma)return;w.dataset.f=firma;
  w.innerHTML=`<label style="margin:0">🔁 ¿Es el pago de un recurrente?</label><select id="eRec" style="width:100%"><option value="">No</option>${sg.length?`<optgroup label="Sugeridos (pendientes por estas fechas)">${sg.map(x=>`<option value="${esc(x.r.id)}">${esc(x.r.nombre)}</option>`).join("")}</optgroup>`:""}<optgroup label="Todos">${act.map(r=>`<option value="${esc(r.id)}">${esc(r.nombre)}</option>`).join("")}${sel&&sel.activo===false?`<option value="${esc(sel.id)}">${esc(sel.nombre)} (finalizado)</option>`:""}</optgroup></select>
   ${!cur&&sg.length?`<div class="small" style="margin-top:4px">💡 ¿Es <b>${esc(sg[0].r.nombre)}</b>? <button type="button" class="b s p" id="eRecSi">Sí, es ese</button></div>`:cur?`<div class="small muted" style="margin-top:4px">Al guardar queda como pago de <b>${esc(sel?sel.nombre:"")}</b> y el aviso de ese mes desaparece.</div>`:""}`;
  const s=$("#eRec");s.value=cur;s.onchange=()=>elegirRecEd5(s.value);if($("#eRecSi"))$("#eRecSi").onclick=()=>elegirRecEd5(sg[0].r.id)}
function elegirRecEd5(rid){ED5.rec=rid;const r=rid&&(S.rec||[]).find(x=>x.id===rid);
  if(r){const put=(id,val)=>{const e=$("#"+id);if(e&&!e.value.trim()&&val){e.value=val;e.dispatchEvent(new Event("change",{bubbles:true}))}};put("eCo",r.nombre);put("eK",r.categoria);put("eE",r.comercio)}pintarRecEd5();puntosEd5()}
function aplicarRecEd5(){if(ED5.rec===undefined)return;let m=ED5.id?S.mov.find(x=>x.id===ED5.id):null;
  if(!m&&ED5.antes)m=S.mov.find(x=>!ED5.antes.has(x.id));if(!m)return;const v=ED5.rec||undefined;if((m.recId||undefined)===v)return;if(v)m.recId=v;else delete m.recId;m.editado=new Date().toISOString();F5V++;
  if(!ED5.id)ED5.id=m.id}

// ---------------------------------------------------------------- 4 · gasto ↔ recurrente desde los dos lados
function parMR(a,b){const [x,y]=[a,b];if(x[0]==="m"&&y[0]==="r")return[x.slice(2),y.slice(2)];if(x[0]==="r"&&y[0]==="m")return[y.slice(2),x.slice(2)];return null}
function f5Vinculos(){const lig0=window.ligados,ligar0=window.ligar,des0=window.desligar,sug0=window.sugerirVin;if(typeof lig0!=="function")return;
  window.ligados=function(key){const L=lig0.apply(this,arguments);try{const ya=new Set(L.map(x=>x.key));
    if(key[0]==="m"){const m=S.mov.find(x=>x.id===key.slice(2));if(m&&m.recId&&!ya.has("r:"+m.recId)){const it=itemDe("r:"+m.recId);if(it)L.push({...it,vin:{recId:1}})}}
    else if(key[0]==="r"){const id=key.slice(2);S.mov.filter(m=>m.recId===id&&!ya.has("m:"+m.id)).sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,60).forEach(m=>{const it=itemDe("m:"+m.id);if(it)L.push({...it,vin:{recId:1}})});L.sort((a,b)=>(a.fecha||"9").localeCompare(b.fecha||"9"))}}catch(e){}return L};
  window.ligar=function(a,b,no){const p=parMR(a,b);if(p&&!no){const m=S.mov.find(x=>x.id===p[0]);if(m){if(m.recId!==p[1]){m.recId=p[1];m.editado=new Date().toISOString();F5V++;changed()}return}}return ligar0.apply(this,arguments)};
  window.desligar=function(a,b){const p=parMR(a,b);if(p){const m=S.mov.find(x=>x.id===p[0]);if(m&&m.recId===p[1]){delete m.recId;m.editado=new Date().toISOString();F5V++}}return des0.apply(this,arguments)};
  if(typeof sug0==="function")window.sugerirVin=function(key){const L=sug0.apply(this,arguments)||[];try{const ya=new Set([key,...L.map(x=>x.key),...ligados(key).map(x=>x.key)]),extra=[];
    if(key[0]==="m"){const m=S.mov.find(x=>x.id===key.slice(2));if(m&&!m.recId&&gastoDe(m)>0)for(const x of recSugeridos5(m))if(!ya.has("r:"+x.r.id)&&!descartado(key,"r:"+x.r.id))extra.push({...itemDe("r:"+x.r.id),p:x.p+2})}
    else if(key[0]==="r"){const r=(S.rec||[]).find(x=>x.id===key.slice(2));if(r){const desde=restarDias(hoyISO(),120);for(const m of S.mov){if(m.fecha<desde||m.recId||!(gastoDe(m)>0)||ya.has("m:"+m.id))continue;const p=puntajeRec5(r,m);if(p>=7&&!descartado(key,"m:"+m.id))extra.push({...itemDe("m:"+m.id),p})}}}
    return[...extra.filter(x=>x&&x.key),...L].sort((x,y)=>y.p-x.p).slice(0,8)}catch(e){return L}};
}
let F5MIG=false;
function migrarVinRec5(){if(F5MIG||typeof S==="undefined"||!S||!S.mov)return;F5MIG=true; // vínculos gasto↔recurrente hechos a mano antes: pasan a ser el pago del recurrente
  try{let k=0;for(const v of S.vinculos||[]){if(v.no)continue;const p=parMR(v.a,v.b);if(!p)continue;const m=S.mov.find(x=>x.id===p[0]);if(m&&!m.recId&&(S.rec||[]).some(r=>r.id===p[1])){m.recId=p[1];m.editado=new Date().toISOString();k++}}if(k){F5V++;changed()}}catch(e){}}

// ✔ Ya lo pagué: siempre pregunta el valor real (con el estimado escrito), la fecha y la cuenta
function btnYa(x){const ing=!!(x.r.ingreso||/ingreso|sueldo|salario|n[oó]mina/i.test(x.r.nombre+" "+(x.r.tipo||"")));return` <button class="b s yaC" data-yc="${esc(x.r.id)}|${esc(x.fecha)}" title="Anotar este pago con su valor real">✔ ${ing?"Ya llegó":"Ya lo pagué"}</button>`}
async function yaCobro(rid,f){const r=(S.rec||[]).find(x=>x.id===rid);if(!r)return;const v=vigenteEn(r,f)||{};
  {const p=typeof recPagadoEn==="function"?recPagadoEn(r,f):null;if(p){aviso(`✔ ${r.nombre} ya está pagado: ${fechaCorta(p.fecha)} · ${fmt(p.valor)}`);return}}
  const hoy=hoyISO(),est=+v.monto||0;
  const x=await new Promise(ok=>{let res=null;dlg("✔ "+r.nombre,`<p class="small">Cobro del <b>${esc(fechaCorta(f))} ${f.slice(0,4)}</b>${est?` · estimado ${fmt(est)}`:" · valor variable"}.</p>
     <div class="grid2"><div><label>Valor pagado</label><input data-c="monto" inputmode="decimal" class="monto4" value="${est?est:""}" placeholder="${est?"":"Ej: 85.400"}" style="width:100%"></div>
     <div><label>Fecha del pago</label><input data-c="fecha" type="date" value="${f>hoy?hoy:hoy}" style="width:100%"></div>
     <div style="grid-column:1/-1"><label>Cuenta</label><input data-c="cuenta" list="lCuY" value="${esc(v.cuenta||r.cuenta||"")}" style="width:100%"><datalist id="lCuY">${S.cuentas.map(c=>`<option>${esc(c)}</option>`).join("")}</datalist></div></div>
     <p class="small muted">Queda como un gasto ligado a «${esc(r.nombre)}» y el aviso de este cobro desaparece. Si después llega en el extracto, se une solo y no se duplica.</p>`,
    [["Cancelar","",()=>cerrar()],["✔ Guardar","p",()=>{const q=s=>$(`#dlgB [data-c=${s}]`).value;res={monto:q("monto"),fecha:q("fecha"),cuenta:q("cuenta").trim()};cerrar()}]]);
    const i=$("#dlgB [data-c=monto]");if(i){i.focus();i.select()}$("#dlg").addEventListener("close",()=>ok(res),{once:true})});
  if(!x)return;const monto=parseNum(String(x.monto||"").replace(/\.(?=\d{3}(\D|$))/g,""));if(!(monto>0)){aviso("Escribe el valor pagado.");return}
  const fecha=/^\d{4}-\d{2}-\d{2}$/.test(x.fecha)?x.fecha:hoy,cuenta=x.cuenta||v.cuenta||"";
  let c=candidatoYa(r,f,monto);if(!c&&typeof candidatoSuelto==="function")c=candidatoSuelto(r,f,monto);
  if(c){const okk=await new Promise(res=>{let vv=null;dlg("¿Ya está anotado este pago?",`<p>Para <b>${esc(r.nombre)}</b> (${fmt(monto)}) encontré este movimiento:</p><div class="card"><b>${esc(fechaCorta(c.fecha))} ${c.fecha.slice(0,4)}</b> · ${esc(c.estab||c.desc||"")} · ${esc(c.cuenta)} · <b>${fmt(c.valor)}</b><div class="small muted">${esc(c.concepto||"")}</div></div><p class="small">Si es el mismo pago, lo uno al recurrente y no se anota otro.</p>`,[["No, es otro: anotar nuevo","",()=>{vv="nuevo";cerrar()}],["Sí, es ese","p",()=>{vv="ese";cerrar()}]]);$("#dlg").addEventListener("close",()=>res(vv),{once:true})});
    if(!okk)return;if(okk==="ese"){const m=S.mov.find(y=>y.id===c.id);if(!m)return;const antes=m.recId;m.recId=r.id;m.editado=new Date().toISOString();F5V++;changed();render();
      deshacer(`✔ ${r.nombre}: unido al movimiento del ${m.fecha} (${fmt(m.valor)})`,()=>{if(antes)m.recId=antes;else delete m.recId;m.editado=new Date().toISOString();F5V++;changed();render()});return}}
  if(!S.cuentas.includes(cuenta)&&cuenta)S.cuentas.push(cuenta);
  const nm={id:uid(),fecha,cuenta,desc:"",estab:r.comercio||r.nombre,concepto:r.nombre,categoria:r.categoria||"",tipo:tipoParaCuenta(cuenta,"Gasto débito"),valor:monto,origen:"manual",conciliacion:"",revisar:"",nota:"Pago de recurrente (✔ Ya lo pagué)",adjuntos:[],recId:r.id,editado:new Date().toISOString()};
  S.mov.push(nm);F5V++;changed();render();
  deshacer(`✔ ${r.nombre}: ${fmt(monto)} el ${fechaCorta(fecha)}`,()=>{S.mov=S.mov.filter(y=>y.id!==nm.id);(S.eliminados=S.eliminados||[]).push({id:nm.id,fecha:new Date().toISOString()});F5V++;changed();render()})}

// Inicio general: «Pagos próximos» sin los ya pagados, con los atrasados y con ✔
function pagosInicio5(){const hoy=hoyISO(),o=[];for(const r of S.rec||[]){if(r.activo===false)continue;let E=[];try{E=estadoRec(r,masDias(hoy,7))}catch(e){}
    for(const x of E)if(!x.pago&&x.est!=="omitido"&&x.fecha<=masDias(hoy,7)&&diasA(x.fecha)>=-45)o.push({r,...x})}return o.sort((a,b)=>a.fecha.localeCompare(b.fecha))}
function f5PorAtender(){const pa=window.porAtenderHtml;if(typeof pa!=="function")return;window.porAtenderHtml=function(){const h=pa.apply(this,arguments);try{if(!modoVe("fin"))return h;
    const t=document.createElement("template");t.innerHTML=h;const card=t.content.firstElementChild;if(!card)return h;
    const cab=[...card.querySelectorAll("div.small")].find(d=>/Pagos próximos/.test(d.textContent));let ref=null;
    if(cab){let n=cab.nextElementSibling;while(n&&n.classList.contains("vrow")&&!n.dataset.ir2){const s=n.nextElementSibling;n.remove();n=s}ref=n;cab.remove()}
    const P=pagosInicio5();if(P.length){const html=`<div class="small" style="margin:6px 0 2px"><b>💳 Pagos por hacer</b> <span class="muted">(atrasados y próximos 7 días)</span></div>${P.slice(0,8).map(x=>`<div class="vrow small pago5"><span style="flex:1">${esc(x.r.nombre)}</span><span class="${x.fecha<hoyISO()?"neg":""}">${esc(fechaCorta(x.fecha))}</span><b>${x.monto?fmt(x.monto):"variable"}</b>${btnYa(x)}</div>`).join("")}`;
      const tmp=document.createElement("template");tmp.innerHTML=html;if(ref&&ref.parentElement===card)card.insertBefore(tmp.content,ref);else{const h2=card.querySelector("h2");(h2?h2.nextSibling:null)?card.insertBefore(tmp.content,h2.nextSibling):card.appendChild(tmp.content)}
      const vacio=[...card.querySelectorAll("p.small.muted")].find(p=>/Todo al día/.test(p.textContent));if(vacio)vacio.remove()}
    return card.outerHTML}catch(e){return h}}}

// ---------------------------------------------------------------- 5 · Inicio de Finanzas
function proyeccionMes(){const hoy=hoyISO(),mes=hoy.slice(0,8)+"01",d=dDe(hoy),diasMes=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),fin=hoy.slice(0,8)+String(diasMes).padStart(2,"0"),quedan=diasMes-d.getDate();
  const L=lineas("todo"),gast=L.filter(x=>x.fecha>=mes&&x.fecha<=hoy).reduce((s,x)=>s+x.g,0),ing=L.filter(x=>x.fecha>=mes&&x.fecha<=fin).reduce((s,x)=>s+x.i,0);
  let rec=0,atr=0,sinV=0;const recL=[];for(const r of S.rec||[]){if(r.activo===false)continue;if(r.ingreso||/ingreso|sueldo|salario|n[oó]mina/i.test(r.nombre))continue;
    try{for(const y of estadoRec(r,fin))if(y.fecha>=mes&&y.fecha<=fin&&!y.pago&&y.est!=="omitido"){const v=+vigenteEn(r,y.fecha).monto||0;if(!(v>0)){sinV++;recL.push([r.nombre,0,y.fecha,r.id]);continue}rec+=v;if(y.fecha<hoy)atr++;recL.push([r.nombre,v,y.fecha,r.id])}}catch(e){}}
  const ini90=restarDias(hoy,90),varG=L.filter(x=>x.fecha>=ini90&&x.fecha<hoy&&!x.recId).reduce((s,x)=>s+x.g,0)/90;const variable=Math.round(varG*quedan),total=Math.round(gast+rec+variable);
  const prom={},act={};for(const x of L){if(x.g<=0)continue;if(x.fecha>=mes&&x.fecha<=hoy)act[x.cat]=(act[x.cat]||0)+x.g;else if(x.fecha<mes&&x.fecha>=restarDias(mes,92))prom[x.cat]=(prom[x.cat]||0)+x.g/3}
  const alto=Object.keys(act).map(c=>({c,va:act[c],pr:Math.round(act[c]/Math.max(1,d.getDate())*diasMes),prom:Math.round(prom[c]||0)})).filter(o=>o.prom>0&&o.pr>o.prom*1.25&&o.pr-o.prom>50000).sort((a,b)=>(b.pr-b.prom)-(a.pr-a.prom)).slice(0,4);
  return{gast,rec,recL,atr,sinV,variable,total,ing,quedan,alto,disp:ing-gast}}
function tarjetaProyeccion(){const P=proyeccionMes();if(!P.total&&!P.recL.length)return"";const nR=P.recL.length;
  return`<div class="card" id="proyMes"><h2>📈 El mes en números</h2><div class="kpis k5">
    <div class="kpi"><div class="l">Gastado</div><div class="v neg">${fmt(P.gast)}</div><div class="small muted">del 1 a hoy</div></div>
    <div class="kpi click" id="k5Rec"><div class="l">🔁 Recurrentes pendientes</div><div class="v">${fmt(P.rec)}</div><div class="small ${P.atr?"neg":"muted"}">${nR?`${nR} pago${nR>1?"s":""}${P.atr?` · ${P.atr} atrasado${P.atr>1?"s":""}`:""}${P.sinV?` · ${P.sinV} sin valor`:""} →`:"ninguno ✔"}</div></div>
    <div class="kpi"><div class="l">Disponible</div><div class="v ${P.disp>=0?"pos":"neg"}">${P.ing?fmt(P.disp):"—"}</div><div class="small muted">${P.ing?"ingresos del mes − gastado":"sin ingresos del mes"}</div></div>
    <div class="kpi"><div class="l">Cierre proyectado</div><div class="v neg">${fmt(P.total)}</div><div class="small ${P.ing&&P.ing-P.total<0?"neg":"muted"}">${P.ing?(P.ing-P.total<0?"faltarían ":"quedarían ")+fmt(Math.abs(P.ing-P.total)):"gastado + pendientes + día a día"}</div></div></div>
   <details class="small" style="margin-top:6px"><summary>¿Cómo se calcula?</summary>Cierre = gastado (${fmt(P.gast)}) + recurrentes sin pagar de este mes (${fmt(P.rec)}) + gastos del día a día al ritmo de los últimos 3 meses en los ${P.quedan} días que quedan (${fmt(P.variable)}).${P.recL.length?`<div style="margin-top:4px">${P.recL.slice(0,8).map(r=>`${esc(r[0])} · ${esc(fechaCorta(r[2]))} · ${r[1]?fmt(r[1]):"variable"}`).join("<br>")}</div>`:""}</details>
   ${P.alto.length?`<div class="small" style="margin-top:6px"><b>Van más rápido que de costumbre:</b>${P.alto.map(o=>`<div>${esc(o.c)}: llevas ${fmt(o.va)}; al ritmo actual cerraría en ${fmt(o.pr)} (lo normal: ${fmt(o.prom)})</div>`).join("")}</div>`:""}</div>`}
// topes: rojo solo si ya pasaste; amarillo desde el 80 % (o si vas camino a pasarte); lo que va bien no aparece
function estadoTopes(){const h=hoyISO(),mes=h.slice(0,7),L=lineas("todo").filter(x=>!x.v&&x.g>0),T=S.topes||{auto:true,man:{},calla:[]};
  const dia=+h.slice(8,10),ult=new Date(+h.slice(0,4),+h.slice(5,7),0).getDate(),frac=dia/ult;
  const meses=[1,2,3].map(i=>{const d=new Date(+h.slice(0,4),+h.slice(5,7)-1-i,1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")});
  const act={},prev={};for(const x of L){const c=x.cat||"Sin categoría",m=x.fecha.slice(0,7);if(m===mes)act[c]=(act[c]||0)+x.g;else if(meses.includes(m))prev[c]=(prev[c]||0)+x.g}
  const out=[];for(const c of new Set([...Object.keys(act),...Object.keys(T.man||{})])){if((T.calla||[]).includes(c))continue;const va=act[c]||0,man=(T.man||{})[c],prom=(prev[c]||0)/3;
    if(man){if(va>man)out.push({c,va,tope:man,tipo:"man",pas:true,niv:"rojo"});else if(va>=man*.8)out.push({c,va,tope:man,tipo:"man",pas:false,niv:"amar"});continue}
    if(!T.auto||prom<50000||dia<8)continue;const proy=va/Math.max(frac,.01);
    if(va>prom*1.05)out.push({c,va,tope:Math.round(prom),tipo:"auto",pas:true,niv:"rojo",proy});else if(proy>prom*1.3&&va>prom*frac*1.3)out.push({c,va,tope:Math.round(prom),tipo:"auto",pas:false,niv:"amar",proy})}
  return out.sort((a,b)=>(b.niv==="rojo")-(a.niv==="rojo")||b.va/b.tope-a.va/a.tope)}
function tarjetaTopes(){const E=estadoTopes();if(!E.length)return"";return`<div class="card topes" id="topCard"><div class="ih"><h2 style="margin:0">🔔 Categorías para mirar</h2><span class="sp"></span><button class="b s" id="topCfg">Topes</button></div>
  ${E.slice(0,4).map(x=>{const p=Math.min(100,Math.round(x.va/x.tope*100));return`<div class="tfila"><div class="small"><span class="sem ${x.niv}"></span><b>${esc(x.c)}</b> · ${fmt(x.va)} ${x.tipo==="man"?`de tu tope ${fmt(x.tope)} (${Math.round(x.va/x.tope*100)} %)`:x.niv==="rojo"?`· ya pasó lo normal de un mes (${fmt(x.tope)})`:`· va camino a ${fmt(Math.round(x.proy/1000)*1000)}; lo normal es ${fmt(x.tope)}`}</div><div class="tbar"><span style="width:${p}%" class="${x.pas?"pas":""}"></span></div></div>`}).join("")}
  <p class="small muted" style="margin:6px 0 0">🔴 ya se pasó · 🟡 desde el 80 % del tope o va camino a pasarse. ${E.some(x=>x.tipo==="auto")?"«Lo normal» es tu promedio de los últimos 3 meses. ":""}Es solo un aviso.</p></div>`}
function ordenarInicio5(){const V=$("#view");if(!V||TAB!=="inicio"||!$("#iNuevo"))return;
  const b1=$("#iNuevo"),b2=$("#iImp");if(b1)b1.textContent="＋ Movimiento";if(b2){b2.textContent="⇪ Importar";b2.onclick=()=>importar()}const rb=$("#iRecibo");if(rb)rb.hidden=true;
  // el «queda» del KPI del mes pasa a «Disponible» (un solo cálculo)
  V.querySelectorAll(".kpi.ini .small").forEach(d=>{if(/Ingresos del mes/.test(d.textContent))d.remove()});
  // garantías: a Vencimientos (aquí solo una línea si algo vence pronto)
  const cardV=[...V.querySelectorAll(".card")].find(c=>{const h=c.querySelector("h2");return h&&/Garantías y vencimientos próximos/.test(h.textContent)});let nV=0;
  if(cardV){nV=cardV.querySelectorAll("[data-v]").length;cardV.remove()}
  const cardR=[...V.querySelectorAll(".card.alerta")].find(c=>{const h=c.querySelector("h2");return h&&/Cobros recurrentes/.test(h.textContent)});const pm=$("#proyMes");
  if(cardR){cardR.id="recIni";const h=cardR.querySelector("h2");if(h)h.textContent="🔁 Pagos recurrentes por atender";if(pm)pm.after(cardR)}
  const fl=[...V.querySelectorAll(":scope>.filters")].pop();if(fl&&!$("#iRec5")){const C=f5Cuentas();fl.insertAdjacentHTML("afterbegin",`<button class="b" id="iRec5">🔁 Recurrentes${C.rec?` (${C.rec} pendiente${C.rec>1?"s":""})`:""}</button>${nV?`<button class="b" id="iVen5">⏰ Vencimientos (${nV})</button>`:""}`);
    $("#iRec5").onclick=()=>irTabFin("rec");if($("#iVen5"))$("#iVen5").onclick=()=>irTabFin("venc")}
  if($("#k5Rec"))$("#k5Rec").onclick=()=>irTabFin("rec")}

// ---------------------------------------------------------------- 6 · duplicados por ventana y Por revisar en grupo
MIGRAR_EXTRA.push(st=>{st.dupNo=(Array.isArray(st.dupNo)?st.dupNo:[]).map(String).filter(s=>/^[^|]{1,64}\|[^|]{1,64}$/.test(s)).slice(-3000)});CONFIG_EXTRA.push("dupNo");
const DUP5_TXT="⚠️ ¿Duplicado?";const clavePar=(a,b)=>[a,b].sort().join("|");
function signoMov(m){try{const t=tipoInfo(m.tipo||"");return t.ingreso?1:(t.flujo>0?1:-1)}catch(e){return-1}}
function gemeloDe(m,pool){const no=new Set(S.dupNo||[]);for(const x of pool||S.mov){if(x.id===m.id||x.cuenta!==m.cuenta||Math.abs((+x.valor||0)-(+m.valor||0))>0.5||!(m.valor>0))continue;if(Math.abs(diasEntre(x.fecha,m.fecha))>2||signoMov(x)!==signoMov(m))continue;
    if(no.has(clavePar(x.id,m.id)))continue;if(m.recId&&x.recId&&m.recId===x.recId&&x.fecha!==m.fecha)continue;if(m.hora&&x.hora&&m.hora!==x.hora&&x.fecha===m.fecha)continue;return x}return null}
function marcarDup5(m){if(m.revisar)return false;const g=gemeloDe(m);if(!g||(g.revisar||"").startsWith(DUP5_TXT))return false;m.revisar=`${DUP5_TXT} Igual a ${fechaCorta(g.fecha)} · ${g.estab||g.desc||g.concepto||""} · ${fmt(g.valor)}`.slice(0,300);m.editado=new Date().toISOString();return true}
const DUP5={conocidos:null,ocupado:false};
function revisarNuevosDup5(){if(DUP5.ocupado||typeof S==="undefined"||!S||!S.mov)return;if(!DUP5.conocidos){DUP5.conocidos=new Set(S.mov.map(m=>m.id));return}
  const nuevos=S.mov.filter(m=>!DUP5.conocidos.has(m.id));if(!nuevos.length)return;nuevos.forEach(m=>DUP5.conocidos.add(m.id));let k=0;for(const m of nuevos)if(marcarDup5(m))k++;
  if(k){DUP5.ocupado=true;try{F5V++;changed()}finally{DUP5.ocupado=false}aviso(`⚠️ ${k} movimiento${k>1?"s":""} se parece${k>1?"n":""} mucho a otro: quedó en ✅ Por revisar`)}}
function buscarDup5(dias){const desde=restarDias(hoyISO(),dias||90);let k=0;const L=S.mov.filter(m=>m.fecha>=desde).sort((a,b)=>(a.editado||"").localeCompare(b.editado||""));const vistos=new Set();
  for(const m of L.slice().reverse()){if(vistos.has(m.id))continue;const g=gemeloDe(m,L);if(g){vistos.add(g.id);vistos.add(m.id);if(marcarDup5(m))k++}}if(k){F5V++;changed()}return k}
function f5Rev(){const vr=window.vRev;if(typeof vr!=="function")return;window.vRev=function(){const r=vr.apply(this,arguments);try{
  const V=$("#view");V.insertAdjacentHTML("afterbegin",`<div class="card rev5" id="rev5"><div class="ih"><b>Con los marcados</b> <span class="small muted" id="r5n">0</span><span class="sp"></span><button class="b s" id="r5Dup">🔎 Buscar posibles duplicados (90 días)</button></div>
     <div class="filters" style="margin-top:6px"><label class="small" style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="r5All"> todos</label><input id="r5Cat" list="lCa5" placeholder="Categoría…" style="min-width:150px;flex:1"><datalist id="lCa5">${[...new Set(S.mov.map(x=>x.categoria).filter(Boolean))].sort().map(c=>`<option>${esc(c)}</option>`).join("")}</datalist>
     <button class="b s" id="r5Ap">🏷️ Poner categoría</button><button class="b s" id="r5Ok">✓ Ya están bien</button><button class="b s" id="r5Re">📏 Crear regla</button></div></div>`);
  V.querySelectorAll("tr[data-id]").forEach(tr=>{const td=tr.firstElementChild;if(!td)return;td.insertAdjacentHTML("afterbegin",`<input type="checkbox" class="r5c" data-r5="${esc(tr.dataset.id)}" aria-label="Marcar"> `);
    const m=S.mov.find(x=>x.id===tr.dataset.id);if(m&&(m.revisar||"").startsWith(DUP5_TXT)){const g=gemeloDe(m);const cell=tr.children[2];if(cell)cell.insertAdjacentHTML("beforeend",`<div class="filters dup5" style="margin-top:4px">${g?`<button class="b s" data-d5v="${esc(g.id)}">Ver el otro</button>`:""}<button class="b s" data-d5no="${esc(m.id)}|${esc(g?g.id:"")}">No es duplicado</button><button class="b s" data-d5del="${esc(m.id)}">🗑 Borrar este</button></div>`)}});
  V.querySelectorAll("table tr:first-child th:first-child").forEach(th=>th.insertAdjacentHTML("afterbegin","☐ "));
  const sel=()=>[...V.querySelectorAll(".r5c:checked")].map(c=>S.mov.find(m=>m.id===c.dataset.r5)).filter(Boolean),cuenta=()=>{const n=sel().length;$("#r5n").textContent=n+" marcados";$("#rev5").classList.toggle("r5on",n>0)};
  V.querySelectorAll(".r5c").forEach(c=>{c.onclick=e=>{e.stopPropagation();cuenta()}});$("#r5All").onchange=e=>{V.querySelectorAll(".r5c").forEach(c=>c.checked=e.target.checked);cuenta()};
  const ah=()=>new Date().toISOString(),hecho=t=>{F5V++;changed();vRev();aviso(t)};
  $("#r5Ap").onclick=()=>{const L=sel(),c=$("#r5Cat").value.trim();if(!L.length||!c)return aviso("Marca movimientos y escribe la categoría");L.forEach(m=>{m.categoria=c;m.editado=ah()});hecho(`🏷️ ${c} en ${L.length}`)};
  $("#r5Ok").onclick=()=>{const L=sel();if(!L.length)return aviso("Marca algún movimiento");const prev=L.map(m=>({m,r:m.revisar,v:m.revisado}));L.forEach(m=>{m.revisar="";m.revisado=true;m.editado=ah()});hecho(`✓ ${L.length} revisados`);
    deshacer(`✓ ${L.length} revisados`,()=>{prev.forEach(p=>{p.m.revisar=p.r;p.m.revisado=p.v;p.m.editado=ah()});F5V++;changed();vRev()})};
  $("#r5Re").onclick=()=>{const L=sel();if(!L.length)return aviso("Marca al menos un movimiento");reglaDesde5(L,$("#r5Cat").value.trim())};
  $("#r5Dup").onclick=()=>{const k=buscarDup5(90);vRev();aviso(k?`⚠️ ${k} posible${k>1?"s":""} duplicado${k>1?"s":""} marcados arriba`:"No encontré duplicados en 90 días ✔")};
  V.querySelectorAll("[data-d5v]").forEach(b=>b.onclick=e=>{e.stopPropagation();editar(b.dataset.d5v)});
  V.querySelectorAll("[data-d5no]").forEach(b=>b.onclick=e=>{e.stopPropagation();const [a,g]=b.dataset.d5no.split("|");const m=S.mov.find(x=>x.id===a);if(!m)return;if(g)(S.dupNo=S.dupNo||[]).push(clavePar(a,g));m.revisar="";m.editado=ah();hecho("Listo: no es duplicado")});
  V.querySelectorAll("[data-d5del]").forEach(b=>b.onclick=e=>{e.stopPropagation();borrarConPapelera("mov",b.dataset.d5del);F5V++;vRev()});
  }catch(e){console.warn(e)}return r}}
function reglaDesde5(L,cat){const m=L[0],base=(m.desc||m.estab||"").toUpperCase().replace(/[0-9*#]+/g," ").replace(/\s+/g," ").trim().split(" ").filter(w=>w.length>2).slice(0,2).join(" ");
  dlg("📏 Nueva regla",`<p class="small">Cuando la descripción del banco contenga este texto, al importar se clasifica así. También se aplica ya a los ${L.length} marcados.</p>
    <label>Texto que aparece en el banco</label><input id="r5P" value="${esc(base)}" style="width:100%">
    <div class="grid2"><div><label>Tipo</label><select id="r5T" style="width:100%">${S.tipos.map(t=>`<option ${t.tipo===m.tipo?"selected":""}>${esc(t.tipo)}</option>`).join("")}</select></div><div><label>Categoría</label><input id="r5C" list="lCa5" value="${esc(cat||m.categoria||"")}" style="width:100%"></div></div>`,
    [["Cancelar","",cerrar],["Crear regla","p",()=>{const p=$("#r5P").value.trim(),t=$("#r5T").value,c=$("#r5C").value.trim();if(!p)return aviso("Escribe el texto");
      S.reglas.unshift({id:uid(),patron:p,tipo:t,categoria:c,estab:"",propia:true});const ah=new Date().toISOString();L.forEach(x=>{x.tipo=t;if(c)x.categoria=c;x.editado=ah});F5V++;changed();cerrar();vRev();aviso("📏 Regla creada (la ves en ⚙️ Reglas)")}]])}

// ---------------------------------------------------------------- tabla de movimientos: hora visible
function f5Tabla(){const V=$("#view");if(!V||TAB!=="mov")return;
  if(!$("#mov5Acc")){V.insertAdjacentHTML("afterbegin",'<div class="filters" id="mov5Acc" style="justify-content:flex-end;margin:0 0 6px"><button class="b p" id="mov5N">＋ Movimiento</button><button class="b" id="mov5I">⇪ Importar</button></div>');$("#mov5N").onclick=()=>editar(null);$("#mov5I").onclick=()=>importar()}V.querySelectorAll("table.mov tr[data-id]").forEach(tr=>{const td=tr.firstElementChild;if(!td||td.dataset.f5)return;td.dataset.f5="1";const h=td.querySelector(".small.muted");if(h){h.className="hora5";h.textContent="🕒 "+h.textContent}else tr.classList.add("sinh5")})}

// ---------------------------------------------------------------- enganches
window.addEventListener("load",()=>{
  const ch=window.changed;if(typeof ch==="function")window.changed=function(){if(ED5.guardando)try{aplicarRecEd5()}catch(e){}const r=ch.apply(this,arguments);F5V++;try{revisarNuevosDup5()}catch(e){}try{pintarGruposFin()}catch(e){}return r};
  const rn=window.render;if(typeof rn==="function")window.render=function(){const r=rn.apply(this,arguments);try{pintarGruposFin();migrarVinRec5();if(typeof MOD==="undefined"||MOD==="fin"){ordenarInicio5();f5Tabla();centrarTabFin(false)}}catch(e){console.warn(e)}return r};
  const em=window.editar;if(typeof em==="function")window.editar=function(id){ED5.id=id||null;ED5.antes=new Set((S.mov||[]).map(m=>m.id));ED5.rec=undefined;ED5.guardando=false;const r=em.apply(this,arguments);
    try{armarTabsEd5();ponerRecEd5();const f=$("#dlgF");if(f)[...f.querySelectorAll("button")].filter(b=>/Guardar/.test(b.textContent)).forEach(b=>b.addEventListener("click",()=>{ED5.guardando=true;setTimeout(()=>{ED5.guardando=false},0)},true));
      ["eE","eV","eF","eK","eD","eCo"].forEach(i=>{const e=$("#"+i);if(e)e.addEventListener("change",()=>{if(!ED5.rec)pintarRecEd5()})})}catch(e){console.warn(e)}return r};
  f5Vinculos();f5PorAtender();f5Rev();
  setTimeout(()=>{try{if(typeof S!=="undefined"&&S&&S.mov)DUP5.conocidos=new Set(S.mov.map(m=>m.id))}catch(e){}},0);
});
