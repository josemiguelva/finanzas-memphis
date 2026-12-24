"use strict";
// =====================================================================================================
// Memphis · ✈️ VIAJES Y SALIDAS (módulo opcional: Ajustes › Perfil › Módulos que usas)
// Un «plan» puede ser un viaje largo, un paseo, una salida a comer o un evento. Fase 3: GASTOS COMPARTIDOS.
//  · Cada gasto: quién pagó y entre quiénes se divide (partes iguales, montos o porcentajes).
//  · Saldos claros y la forma más corta de quedar a paz y salvo; «Liquidar» registra el pago.
//  · Finanzas: lo que TÚ pagas va como gasto (completo, como siempre); cuando te devuelven tu plata queda como
//    «Reembolso de gasto compartido» (reduce tu gasto) y cuando tú pagas tu parte a otro, como gasto. Así, al final,
//    en Finanzas solo cuenta tu parte.
//  · Desde cualquier movimiento: «👥 Compartir este gasto…».
// =====================================================================================================
const VI_TIPOS={viaje:["✈️","Viaje"],paseo:["🌿","Paseo"],salida:["🍽","Salida"],evento:["🎉","Evento"],otro:["👥","Otro"]};
const huellaGr=g=>JSON.stringify([g.nombre,g.tipo,g.desde,g.hasta,g.personas,g.presupuesto,g.moneda,g.cerrado,g.nota,g.lugar,g.plan,g.comp,g.editado])+(g.pagarYo||g.hist?JSON.stringify([g.pagarYo||"",g.hist||[]]):"");
const huellaGc=x=>JSON.stringify([x.tipo,x.fecha,x.concepto,x.monto,x.pago,x.partes,x.de,x.a,x.movId,x.nota,x.editado])+(x.pagos||x.unid||x.items?JSON.stringify([x.pagos||null,x.unid||null,x.items||null,x.propina||0]):"");
LISTAS_EXTRA.push({k:"grupos",base:"_baseGr",hf:huellaGr,ord:(a,b)=>String(a.creado).localeCompare(String(b.creado))},{k:"gcomp",base:"_baseGc",hf:huellaGc,ord:(a,b)=>String(a.creado).localeCompare(String(b.creado))});
MIGRAR_EXTRA.push(st=>{const s=(v,n)=>String(v==null?"":v).slice(0,n),f=v=>/^\d{4}-\d\d-\d\d$/.test(v||"")?v:"",num=v=>isFinite(+v)?Math.round(+v*100)/100:0,idv=v=>/^[\w-]{1,40}$/.test(String(v||""));
  st.grupos=(Array.isArray(st.grupos)?st.grupos:[]).filter(g=>g&&idv(g.id)).map(g=>({id:String(g.id),nombre:s(g.nombre||"Plan",120),tipo:VI_TIPOS[g.tipo]?g.tipo:"otro",desde:f(g.desde),hasta:f(g.hasta),lugar:s(g.lugar,160),
    personas:(Array.isArray(g.personas)?g.personas:[]).filter(p=>p&&idv(p.id)&&p.id!=="yo").map(p=>({id:String(p.id),n:s(p.n,80),ficha:idv(p.ficha)?String(p.ficha):"",...(p.pagar?{pagar:s(p.pagar,200)}:{})})).slice(0,40),
    moneda:/^[A-Z]{3}$/.test(g.moneda||"")?g.moneda:"COP",presupuesto:num(g.presupuesto),nota:s(g.nota,4000),cerrado:g.cerrado===true,...(g.comp&&/^[\w-]{20,40}$/.test(g.comp.id||"")&&/^[\w-]{40,50}$/.test(g.comp.k||"")?{comp:{id:g.comp.id,k:g.comp.k,nombre:s(g.comp.nombre,60),plan:g.comp.plan!==false,lugar:g.comp.lugar===true,fotos:g.comp.fotos===true,aportes:g.comp.aportes===true,...(g.comp.pagos===true?{pagos:true}:{}),creado:s(g.comp.creado,40)}}:{}),plan:(Array.isArray(g.plan)?g.plan:[]).filter(x=>x&&idv(x.id)).map(x=>({id:String(x.id),t:s(x.t,300),fecha:f(x.fecha),hora:/^\d\d:\d\d$/.test(x.hora||"")?x.hora:"",hecho:x.hecho===true,tipo:x.tipo==="llevar"?"llevar":"plan"})).slice(0,300),...(g.pagarYo?{pagarYo:s(g.pagarYo,200)}:{}),...(Array.isArray(g.hist)&&g.hist.length?{hist:g.hist.filter(h=>h&&typeof h==="object").slice(-300).map(h=>({t:s(h.t,40),a:["+","~","-","ok","per"].includes(h.a)?h.a:"~",r:s(h.r,200),q:s(h.q,80)}))}:{}),creado:s(g.creado,40)||new Date().toISOString(),editado:s(g.editado,40)}));
  st.gcomp=(Array.isArray(st.gcomp)?st.gcomp:[]).filter(x=>x&&idv(x.id)&&idv(x.grupo)).map(x=>{const partes={};if(x.partes&&typeof x.partes==="object")for(const [k,v] of Object.entries(x.partes))if(idv(k)&&isFinite(+v)&&+v>0)partes[k]=num(v);
    return{id:String(x.id),grupo:String(x.grupo),tipo:x.tipo==="pago"?"pago":"gasto",fecha:f(x.fecha)||new Date().toISOString().slice(0,10),concepto:s(x.concepto,200),monto:Math.abs(num(x.monto)),pago:idv(x.pago)?String(x.pago):"yo",partes,
      de:idv(x.de)?String(x.de):"",a:idv(x.a)?String(x.a):"",movId:idv(x.movId)?String(x.movId):"",modo:["igual","montos","pct","partes","items"].includes(x.modo)?x.modo:"igual",nota:s(x.nota,2000),creado:s(x.creado,40)||new Date().toISOString(),editado:s(x.editado,40),...viExtrasGc(x,idv,num,s)}})});
// campos opcionales de un gasto (solo se guardan si se usan): pagos {persona: valor} cuando pagaron varios; unid {persona: partes};
// items [{t, v, para:[personas]}] y propina (%) cuando se divide por ítems de la factura.
function viExtrasGc(x,idv,num,s){const P0=x.pagos,U0=x.unid,I0=x.items,R0=x.propina;const o={},mapa=(m,max)=>{const r={};if(m&&typeof m==="object"&&!Array.isArray(m))for(const [k,v] of Object.entries(m))if(idv(k)&&isFinite(+v)&&+v>0&&+v<max)r[k]=num(v);return r};
  const pg=mapa(P0,1e12);if(Object.keys(pg).length>=2)o.pagos=pg;
  if(x.modo==="partes"){const u=mapa(U0,1e4);if(Object.keys(u).length)o.unid=u}
  if(x.modo==="items"&&Array.isArray(I0)){const it=I0.filter(i=>i&&isFinite(+i.v)&&+i.v>0).slice(0,80).map(i=>({t:s(i.t,80),v:num(i.v),para:(Array.isArray(i.para)?i.para:[]).filter(idv).map(String).slice(0,40)}));if(it.length)o.items=it;const pr=+R0;if(isFinite(pr)&&pr>0&&pr<=100)o.propina=num(pr)}
  return o}
const VI={vista:"lista",g:null,sub:"gastos"};
const grupoDe=id=>(S.grupos||[]).find(g=>g.id===id);
const gastosDe=gid=>(S.gcomp||[]).filter(x=>x.grupo===gid).sort((a,b)=>(b.fecha+b.creado).localeCompare(a.fecha+a.creado));
const viNom=(g,id)=>id==="yo"?"Tú":((g.personas||[]).find(p=>p.id===id)||{}).n||"(alguien)";
const viGente=g=>[{id:"yo",n:"Tú"},...(g.personas||[])];
const viPagos=x=>x.pagos&&Object.keys(x.pagos).length>=2?x.pagos:{[x.pago]:x.monto};
const viPagaron=(g,x)=>Object.keys(viPagos(x)).map(k=>viNom(g,k)).join(" y ");
const viM=(v,g)=>g&&g.moneda&&g.moneda!=="COP"?`${g.moneda} ${(+v).toLocaleString("es-CO",{maximumFractionDigits:2})}`:fmt(v);
// saldo de cada persona: lo que pagó − lo que le tocaba (+ pagos de liquidación)
function saldosGrupo(gid){const B={};const g=grupoDe(gid);for(const p of viGente(g))B[p.id]=0;
  for(const x of gastosDe(gid)){if(x.tipo==="pago"){B[x.de]=(B[x.de]||0)+x.monto;B[x.a]=(B[x.a]||0)-x.monto;continue}for(const [k,v] of Object.entries(viPagos(x)))B[k]=(B[k]||0)+v;for(const [k,v] of Object.entries(x.partes))B[k]=(B[k]||0)-v}
  for(const k in B)B[k]=Math.round(B[k]*100)/100;return B}
// la forma más corta de quedar a paz y salvo
function transferencias(B){const D=[],C=[];for(const [k,v] of Object.entries(B)){if(v<-0.5)D.push([k,-v]);else if(v>0.5)C.push([k,v])}D.sort((a,b)=>b[1]-a[1]);C.sort((a,b)=>b[1]-a[1]);const T=[];let i=0,j=0;
  while(i<D.length&&j<C.length){const m=Math.min(D[i][1],C[j][1]);T.push({de:D[i][0],a:C[j][0],monto:Math.round(m*100)/100});D[i][1]-=m;C[j][1]-=m;if(D[i][1]<0.5)i++;if(C[j][1]<0.5)j++}return T}
function totalGrupo(gid){return gastosDe(gid).filter(x=>x.tipo==="gasto").reduce((a,x)=>a+x.monto,0)}
function miParte(gid){return gastosDe(gid).filter(x=>x.tipo==="gasto").reduce((a,x)=>a+(x.partes.yo||0),0)}
function resumenDeudas(){let meDeben=0,debo=0;for(const g of S.grupos||[]){if(g.cerrado)continue;const b=saldosGrupo(g.id).yo||0;if(b>0.5)meDeben+=b;else if(b<-0.5)debo+=-b}return{meDeben,debo}}
// ---------------------------------------------------------------- vistas
function vViajes(){const V=$("#view");if(VI.vista==="grupo"&&grupoDe(VI.g)){V.innerHTML=vGrupo(grupoDe(VI.g));bindGrupo();return}VI.vista="lista";
  const G=(S.grupos||[]).slice().sort((a,b)=>(a.cerrado-b.cerrado)||String(b.desde||b.creado).localeCompare(String(a.desde||a.creado))),R=resumenDeudas();
  V.innerHTML=`<div class="dnav"><h2 class="dtit">✈️ Viajes y salidas</h2><span class="sp"></span><button class="b p" id="viN">+ Nuevo plan</button></div>
  ${R.meDeben||R.debo?`<div class="kpis"><div class="kpi"><div class="l">👥 Te deben</div><div class="v pos">${fmt(R.meDeben)}</div></div><div class="kpi"><div class="l">👥 Debes</div><div class="v neg">${fmt(R.debo)}</div></div></div>`:""}
  ${G.length?G.map(g=>{const b=saldosGrupo(g.id).yo||0,t=totalGrupo(g.id),[ico,tl]=VI_TIPOS[g.tipo];return`<div class="it viG click" data-vg="${g.id}"><div class="ih"><span>${ico}</span><b>${esc(g.nombre)}</b>${g.cerrado?'<span class="chip">cerrado</span>':""}</div>
    <div class="small muted">${tl}${g.desde?` · ${fechaCorta(g.desde)}${g.hasta&&g.hasta!==g.desde?" – "+fechaCorta(g.hasta):""}`:""}${g.personas.length?` · con ${esc(g.personas.map(p=>p.n).join(", "))}`:""}</div>
    <div class="small">Total ${viM(t,g)}${Math.abs(b)>0.5?` · <b class="${b>0?"pos":"neg"}">${b>0?"te deben "+viM(b,g):"debes "+viM(-b,g)}</b>`:t?" · <span class='pos'>a paz y salvo</span>":""}</div></div>`}).join(""):`<div class="card"><p>Crea un plan para un viaje, un paseo, una salida a comer o un evento, y anota los gastos compartidos: Memphis calcula quién le debe a quién.</p></div>`}`;
  $("#viN").onclick=()=>editarGrupo(null);V.querySelectorAll("[data-vg]").forEach(e=>e.onclick=()=>{VI.vista="grupo";VI.g=e.dataset.vg;VI.sub="gastos";render()})}
function vGrupo(g){const t=totalGrupo(g.id),yo=miParte(g.id),B=saldosGrupo(g.id),[ico,tl]=VI_TIPOS[g.tipo];const pres=g.presupuesto?Math.min(100,Math.round(t/g.presupuesto*100)):0;
  const L=gastosDe(g.id);return`<div class="dnav"><button class="b s" id="viV" aria-label="Volver">◀</button><h2 class="dtit">${ico} ${esc(g.nombre)}</h2><span class="sp"></span><button class="b s" id="viMap" title="Ver el plan en el mapa">🗺️ Mapa</button><button class="b s" id="viE">✏️ Editar</button></div>
  <div class="small muted" style="margin:-4px 0 8px">${tl}${g.desde?` · ${fechaCorta(g.desde)}${g.hasta&&g.hasta!==g.desde?" – "+fechaCorta(g.hasta):""}`:""}${g.lugar?" · 📍 "+esc(g.lugar):""} · ${viGente(g).map(p=>esc(p.n)).join(", ")}</div>
  <div class="kpis"><div class="kpi"><div class="l">Total del plan</div><div class="v">${viM(t,g)}</div></div><div class="kpi"><div class="l">Tu parte</div><div class="v">${viM(yo,g)}</div></div>
    <div class="kpi"><div class="l">${(B.yo||0)>=0?"Te deben":"Debes"}</div><div class="v ${(B.yo||0)>0.5?"pos":(B.yo||0)<-0.5?"neg":""}">${viM(Math.abs(B.yo||0),g)}</div></div></div>
  ${g.presupuesto?`<div class="card"><div class="small">Presupuesto ${viM(g.presupuesto,g)} · usado ${pres}%</div><div class="barra"><span style="width:${pres}%;background:${pres>=100?"var(--bad)":pres>=80?"var(--warn)":"var(--ok)"}"></span></div></div>`:""}
  <div class="seg" style="margin:8px 0">${[["gastos","🧾 Gastos"],["saldos","⚖️ Saldos"],["crono","🕓 Cronología"],["plan","🗓 Plan"]].map(([k,tt])=>`<button data-vsub="${k}" class="${VI.sub===k?"on":""}">${tt}</button>`).join("")}</div>
  ${VI.sub==="saldos"?vSaldos(g,B):VI.sub==="crono"?vCrono(g):VI.sub==="plan"?vPlanG(g):`<div style="display:flex;gap:6px;margin-bottom:8px"><button class="b p" id="viG">+ Gasto</button>${!g.personas.length?'<span class="small muted">Agrega personas en ✏️ Editar para dividir gastos.</span>':""}</div>
    ${L.length?L.map(x=>x.tipo==="pago"?`<div class="it viP" data-vx="${x.id}"><div class="ih"><span>🤝</span><b>${esc(viNom(g,x.de))} le pagó a ${esc(viNom(g,x.a))}</b><span class="chip">${viM(x.monto,g)}</span></div><div class="small muted">${fechaCorta(x.fecha)}${x.movId?" · en Finanzas":""}</div></div>`
      :`<div class="it fin viX click" data-vx="${x.id}"><span class="hr2">${fechaCorta(x.fecha)}</span>🧾 <b>${esc(x.concepto||"Gasto")}</b> <span class="small muted">pagó ${esc(viPagaron(g,x))}${x.partes.yo?` · tu parte ${viM(x.partes.yo,g)}`:" · no participas"}${x.movId?" · en Finanzas":""}</span><span style="float:right">${viM(x.monto,g)}</span></div>`).join(""):'<p class="small muted">Aún no hay gastos en este plan.</p>'}`}`}
function vSaldos(g,B){const T=transferencias(B);return`<div class="card"><h2>⚖️ Cómo quedan</h2>${viGente(g).map(p=>{const v=B[p.id]||0;return`<div class="vrow"><span style="flex:1">${esc(p.n)}</span><b class="${v>0.5?"pos":v<-0.5?"neg":""}">${Math.abs(v)<0.5?"a paz y salvo":p.id==="yo"?(v>0?"te deben ":"debes ")+viM(Math.abs(v),g):v>0?"le deben "+viM(v,g):"debe "+viM(-v,g)}</b></div>`}).join("")}</div>
  <div class="card"><h2>🤝 Para quedar a paz y salvo</h2>${T.length?T.map((t,i)=>`<div class="vrow"><span style="flex:1">${esc(viNom(g,t.de))} → ${esc(viNom(g,t.a))}</span><b>${viM(t.monto,g)}</b><button class="b s" data-vliq="${i}">Liquidar</button></div>`).join(""):'<p class="small pos">Todos a paz y salvo. 👌</p>'}</div>`}
function bindGrupo(){const g=grupoDe(VI.g),V=$("#view");$("#viV").onclick=()=>{VI.vista="lista";render()};$("#viE").onclick=()=>editarGrupo(g.id);$("#viMap").onclick=()=>verPlanEnMapa(g,"todo");bindExtra(g);
  V.querySelectorAll("[data-vsub]").forEach(b=>b.onclick=()=>{VI.sub=b.dataset.vsub;render()});const bg=$("#viG");if(bg)bg.onclick=()=>editarGasto(g.id,null);
  V.querySelectorAll(".viX[data-vx]").forEach(e=>e.onclick=()=>editarGasto(g.id,e.dataset.vx));
  const T=transferencias(saldosGrupo(g.id));V.querySelectorAll("[data-vliq]").forEach(b=>b.onclick=()=>liquidar(g,T[+b.dataset.vliq]))}
// ---------------------------------------------------------------- plan (grupo)
function editarGrupo(id,pre){const g=id?grupoDe(id):null,x=g||{nombre:"",tipo:"salida",desde:hoyISO(),hasta:"",lugar:"",personas:[],moneda:"COP",presupuesto:0,nota:"",...(pre||{})};
  const fich=(S.fichas||[]).filter(f=>f.tipo==="persona"||!f.tipo).map(f=>f.nombre).slice(0,400);
  dlg(g?"✏️ Editar plan":"✈️ Nuevo plan",`<label>Nombre<input id="vgN" value="${esc(x.nombre)}" placeholder="Almuerzo de fin de año, Viaje a Villa de Leyva…" style="width:100%"></label>
    <div class="opc" style="margin:8px 0">${Object.entries(VI_TIPOS).map(([k,[i,t]])=>`<label class="fchip ${x.tipo===k?"on":""}"><input type="radio" name="vgT" value="${k}" ${x.tipo===k?"checked":""} hidden>${i} ${t}</label>`).join("")}</div>
    <div class="grid2"><label>Desde<input type="date" id="vgD" value="${x.desde}"></label><label>Hasta<input type="date" id="vgH" value="${x.hasta}"></label></div>
    <label>Lugar<input id="vgL" value="${esc(x.lugar)}" placeholder="Opcional"></label>
    <label>Personas (además de ti)</label><div id="vgP" class="viPers">${x.personas.map(p=>`<span class="chip" data-pid="${p.id}">${esc(p.n)} <button type="button" aria-label="Quitar" data-qp>✕</button></span>`).join("")}</div>
    <div style="display:flex;gap:6px"><input id="vgPn" list="vgPl" placeholder="Nombre y Enter (de tus personas o nuevo)" style="flex:1"><button class="b s" type="button" id="vgPa">Añadir</button></div>
    <div id="vgPx" class="small" style="margin:4px 0 2px"><a href="#" id="vgPxA">＋ Teléfono o correo (opcional)</a></div><div id="vgPc" hidden><input id="vgTel" type="tel" inputmode="tel" placeholder="📞 Teléfono" style="flex:1;min-width:130px"><input id="vgMail" type="email" placeholder="✉️ Correo" style="flex:1;min-width:160px"></div><datalist id="vgPl">${fich.map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
    <div class="grid2"><label>Presupuesto (opcional)<input id="vgB" inputmode="decimal" value="${x.presupuesto||""}"></label><label>Moneda<input id="vgM" value="${esc(x.moneda)}" maxlength="3" style="text-transform:uppercase"></label></div>
    <label>Nota<textarea id="vgX" rows="2">${esc(x.nota)}</textarea></label>${g?`<label class="iaP"><input type="checkbox" id="vgC" ${g.cerrado?"checked":""}> Plan cerrado (ya terminó y todos quedaron a paz y salvo)</label>`:""}`,
    [...(g?[["🗑 Borrar","",()=>{if(!confirm("¿Borrar este plan y sus gastos compartidos? Los movimientos de Finanzas no se borran."))return;S.gcomp=(S.gcomp||[]).filter(y=>y.grupo!==g.id);S.grupos=S.grupos.filter(y=>y.id!==g.id);changed();cerrar();VI.vista="lista";render()}]]:[]),["Cancelar","",cerrar],
     ["Guardar","p",()=>{const nombre=$("#vgN").value.trim();if(!nombre){alert("Ponle un nombre al plan");return}const pers=[...$("#vgP").querySelectorAll("[data-pid]")].map(c=>{const ant=((g&&g.personas)||[]).find(q=>q.id===c.dataset.pid);return{id:c.dataset.pid,n:c.firstChild.nodeValue.trim(),ficha:c.dataset.f||"",...(ant&&ant.pagar?{pagar:ant.pagar}:{})}});
      const o={nombre,tipo:(document.querySelector('input[name="vgT"]:checked')||{}).value||"otro",desde:$("#vgD").value,hasta:$("#vgH").value,lugar:$("#vgL").value.trim(),personas:pers,presupuesto:parseNum($("#vgB").value)||0,moneda:($("#vgM").value||"COP").toUpperCase().slice(0,3),nota:$("#vgX").value,editado:new Date().toISOString()};
      if(g){Object.assign(g,o,{cerrado:!!($("#vgC")&&$("#vgC").checked)})}else{const n={id:uid(),...o,cerrado:false,creado:new Date().toISOString()};(S.grupos=S.grupos||[]).push(n);VI.g=n.id;VI.vista="grupo"}changed();cerrar();if(MOD!=="via")irModulo("via");else render();if(pre&&pre._luego)setTimeout(()=>pre._luego(VI.g),150)}]]);
  const P=$("#vgP"),add=()=>{const n=$("#vgPn").value.trim();if(!n)return;if([...P.querySelectorAll("[data-pid]")].some(c=>c.firstChild.nodeValue.trim().toLowerCase()===n.toLowerCase())){$("#vgPn").value="";return}
    let f=(S.fichas||[]).find(y=>y.tipo==="persona"&&(y.nombre.toLowerCase()===n.toLowerCase()||(y.alias||[]).some(a=>a.toLowerCase()===n.toLowerCase())))||(S.fichas||[]).find(y=>y.nombre.toLowerCase()===n.toLowerCase());
    // teléfono / correo opcionales: crean la persona en tus contactos (o completan la existente) para que quede ligada
    const tel=($("#vgTel")||{}).value?$("#vgTel").value.trim().slice(0,40):"",mail=($("#vgMail")||{}).value?$("#vgMail").value.trim().slice(0,120):"";
    if(tel||mail){if(!f){f={id:uid(),nombre:n,tipo:"persona",alias:[],nota:"",creado:new Date().toISOString(),editado:"",datos:normDatosP({tel:tel?[tel]:[],email:mail?[mail]:[]})};(S.fichas=S.fichas||[]).push(f)}
      else{const d=f.datos=normDatosP(Object.assign({},f.datos||{}));if(tel&&!(d.tel||[]).includes(tel))d.tel=[...(d.tel||[]),tel];if(mail&&!(d.email||[]).includes(mail))d.email=[...(d.email||[]),mail];f.datos=normDatosP(d);f.editado=new Date().toISOString()}
      changed();$("#vgTel").value="";$("#vgMail").value="";$("#vgPc").hidden=true;
      if(tel&&g&&g.comp&&typeof cpWa==="function"&&confirm(`¿Enviarle a ${n} el enlace del plan por WhatsApp?`))cpWa(g,tel,n)}
    P.insertAdjacentHTML("beforeend",`<span class="chip" data-pid="${uid().slice(0,10)}" data-f="${f?f.id:""}">${esc(n)} <button type="button" aria-label="Quitar" data-qp>✕</button></span>`);$("#vgPn").value="";$("#vgPn").focus()};
  $("#vgPxA").onclick=e=>{e.preventDefault();$("#vgPc").hidden=!$("#vgPc").hidden;if(!$("#vgPc").hidden)$("#vgTel").focus()};
  $("#vgPa").onclick=add;$("#vgPn").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();add()}};P.onclick=e=>{if(e.target.closest("[data-qp]"))e.target.closest("[data-pid]").remove()};
  document.querySelectorAll('input[name="vgT"]').forEach(r=>r.onchange=()=>document.querySelectorAll('input[name="vgT"]').forEach(y=>y.parentElement.classList.toggle("on",y.checked)))}
// ---------------------------------------------------------------- gasto compartido
function repartir(total,ids,modo,vals){const P={};if(!ids.length)return P;if(modo==="montos"){for(const k of ids)P[k]=Math.round((+vals[k]||0)*100)/100;return P}
  if(modo==="pct"){for(const k of ids)P[k]=Math.round(total*(+vals[k]||0))/100;return P}const c=Math.floor(total/ids.length*100)/100;let r=Math.round((total-c*ids.length)*100)/100;for(const k of ids){P[k]=c;if(r>0){const d=Math.min(r,0.01);P[k]=Math.round((P[k]+d)*100)/100;r=Math.round((r-d)*100)/100}}return P}
// partes por unidades (Ej.: 2 noches y 3 noches) e ítems de factura (cada ítem entre quienes lo consumieron; la propina se reparte en proporción)
function repartirUnid(total,U){const ids=Object.keys(U).filter(k=>+U[k]>0),n=ids.reduce((a,k)=>a+ +U[k],0),P={};if(!n)return P;let acum=0;ids.forEach((k,i)=>{P[k]=i===ids.length-1?Math.round((total-acum)*100)/100:Math.round(total*U[k]/n*100)/100;acum+=P[k]});return P}
function repartirItems(items,propina){const sub={};for(const it of items){const q=it.para.length?it.para:[];if(!q.length)continue;const c=it.v/q.length;for(const k of q)sub[k]=(sub[k]||0)+c}
  const f=1+(+propina||0)/100,P={};for(const [k,v] of Object.entries(sub))P[k]=Math.round(v*f*100)/100;return P}
const itemsTotal=(items,propina)=>Math.round(items.filter(i=>i.para.length).reduce((a,i)=>a+i.v,0)*(1+(+propina||0)/100)*100)/100;
function editarGasto(gid,xid,pre){const g=grupoDe(gid),x0=xid?(S.gcomp||[]).find(y=>y.id===xid):null,G=viGente(g);
  const x=x0||{fecha:hoyISO(),concepto:"",monto:0,pago:"yo",partes:Object.fromEntries(G.map(p=>[p.id,0])),modo:"igual",movId:"",nota:"",...(pre||{})};const sel=x0?Object.keys(x.partes):G.map(p=>p.id);
  const cuentas=S.cuentas||[],mov=x.movId&&(S.mov||[]).find(m=>m.id===x.movId),varios=!!(x.pagos&&Object.keys(x.pagos).length>=2),its=(x.items||[]).map(i=>({...i,para:[...i.para]}));
  const filaIt=(it,i)=>`<div class="viIt" data-it="${i}"><input class="viItT" placeholder="Ítem (Ej.: pizza)" value="${esc(it.t||"")}"><input class="viItV" inputmode="decimal" placeholder="$" value="${it.v||""}"><button type="button" class="b s" data-itq aria-label="Quitar ítem">✕</button>
    <div class="viItP">${G.map(p=>`<label class="fchip ${it.para.includes(p.id)?"on":""}"><input type="checkbox" data-itp="${p.id}" ${it.para.includes(p.id)?"checked":""} hidden>${esc(p.n)}</label>`).join("")}</div></div>`;
  dlg(x0?"✏️ Gasto compartido":"🧾 Nuevo gasto compartido",`<label>Concepto<input id="vxC" value="${esc(x.concepto)}" placeholder="Almuerzo, gasolina, hotel…" style="width:100%"></label>
    <div class="grid2"><label>Valor${g.moneda!=="COP"?" ("+g.moneda+")":""}<input id="vxV" inputmode="decimal" value="${x.monto||""}"></label><label>Fecha<input type="date" id="vxF" value="${x.fecha}"></label></div>
    <label>¿Quién pagó?<select id="vxP">${G.map(p=>`<option value="${p.id}" ${!varios&&x.pago===p.id?"selected":""}>${esc(p.n)}</option>`).join("")}${G.length>1?`<option value="_varios" ${varios?"selected":""}>Pagaron varios…</option>`:""}</select></label>
    <div id="vxPV" ${varios?"":"hidden"}>${G.map(p=>`<div class="vrow"><span style="flex:1">${esc(p.n)}</span><input data-pg="${p.id}" inputmode="decimal" placeholder="$ pagó" value="${varios&&x.pagos[p.id]||""}" style="width:110px"></div>`).join("")}<p class="small" id="vxPS"></p></div>
    <label style="margin-top:8px">Se divide entre</label><div class="seg" id="vxM">${[["igual","Iguales"],["partes","Partes"],["montos","Montos"],["pct","%"],["items","Ítems"]].map(([k,t])=>`<button type="button" data-m="${k}" class="${x.modo===k?"on":""}">${t}</button>`).join("")}</div>
    <div id="vxL">${G.map(p=>`<div class="vrow viRep"><label class="iaP" style="flex:1;margin:0"><input type="checkbox" data-pp="${p.id}" ${sel.includes(p.id)?"checked":""}> ${esc(p.n)}</label><input class="viV" data-pv="${p.id}" inputmode="decimal" value="${x.modo==="montos"?(x.partes[p.id]||""):x.modo==="partes"?((x.unid||{})[p.id]||""):""}" style="width:110px"><span class="small muted viCalc" data-pc="${p.id}"></span></div>`).join("")}</div>
    <div id="vxI" hidden><p class="small muted" style="margin:4px 0">Cada ítem se divide entre quienes lo consumieron. Toca los nombres.</p><div id="vxIL">${its.map(filaIt).join("")}</div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><button type="button" class="b s" id="vxIA">＋ Ítem</button><label style="display:flex;gap:6px;align-items:center;margin:0">Propina/impuesto %<input id="vxIP" inputmode="decimal" value="${x.propina||""}" style="width:64px"></label></div></div>
    <p class="small" id="vxS"></p>
    <div id="vxFin"></div><label>Nota<textarea id="vxN" rows="2">${esc(x.nota)}</textarea></label>`,
    [...(x0?[["🗑 Borrar","",()=>{if(!confirm("¿Borrar este gasto compartido? El movimiento de Finanzas (si lo hay) no se borra."))return;S.gcomp=S.gcomp.filter(y=>y.id!==x0.id);changed();cerrar();render()}]]:[]),["Cancelar","",cerrar],["Guardar","p",()=>guardarGasto(g,x0,x)]]);
  const modo=()=>($("#vxM .on")||{}).dataset.m||"igual";
  const leerItems=()=>[...document.querySelectorAll("#vxIL [data-it]")].map(r=>({t:r.querySelector(".viItT").value.trim(),v:parseNum(r.querySelector(".viItV").value)||0,para:[...r.querySelectorAll("[data-itp]:checked")].map(c=>c.dataset.itp)})).filter(i=>i.v>0||i.t);
  const calc=()=>{const m=modo();let tot=parseNum($("#vxV").value)||0;const vals={};document.querySelectorAll("[data-pv]").forEach(i=>vals[i.dataset.pv]=parseNum(i.value)||0);
    $("#vxL").hidden=m==="items";$("#vxI").hidden=m!=="items";let ids,P;
    if(m==="items"){const I=leerItems().filter(i=>i.v>0);tot=itemsTotal(I,parseNum($("#vxIP").value));if(I.length)$("#vxV").value=tot||"";P=repartirItems(I,parseNum($("#vxIP").value));ids=Object.keys(P);
      document.querySelectorAll("#vxIL [data-it]").forEach(r=>r.querySelectorAll("[data-itp]").forEach(c=>c.parentElement.classList.toggle("on",c.checked)))}
    else{ids=[...document.querySelectorAll("[data-pp]:checked")].map(c=>c.dataset.pp);
      if(m==="partes"){const U={};for(const k of ids)U[k]=vals[k]>0?vals[k]:1;P=repartirUnid(tot,U)}else P=repartir(tot,ids,m,vals)}
    document.querySelectorAll("[data-pv]").forEach(i=>{i.hidden=m==="igual"||!ids.includes(i.dataset.pv);i.placeholder=m==="pct"?"%":m==="partes"?"1":"$"});
    document.querySelectorAll("[data-pc]").forEach(s=>{const k=s.dataset.pc;s.textContent=ids.includes(k)?viM(P[k]||0,g):""});const suma=Object.values(P).reduce((a,v)=>a+v,0);
    const vr=$("#vxP").value==="_varios";$("#vxPV").hidden=!vr;let pagos=null;if(vr){pagos={};document.querySelectorAll("[data-pg]").forEach(i=>{const v=parseNum(i.value)||0;if(v>0)pagos[i.dataset.pg]=v});const sp=Object.values(pagos).reduce((a,v)=>a+v,0);
      $("#vxPS").innerHTML=Math.abs(sp-tot)>0.5?`<span class="neg">Entre todos pagaron ${viM(sp,g)} de ${viM(tot,g)}.</span>`:'<span class="muted">✓ Lo pagado cuadra con el total.</span>'}
    $("#vxS").innerHTML=m==="items"&&!ids.length?'<span class="muted">Agrega ítems y toca quiénes los consumieron.</span>':!ids.length?'<span class="neg">Elige al menos una persona.</span>':Math.abs(suma-tot)>0.5?`<span class="neg">Las partes suman ${viM(suma,g)} y el gasto es ${viM(tot,g)}.</span>`:`<span class="muted">Tu parte: <b>${viM(P.yo||0,g)}</b></span>`;
    const yoPaga=vr?!!(pagos&&pagos.yo):$("#vxP").value==="yo";const fin=$("#vxFin");if(yoPaga){if(!fin.dataset.on){fin.dataset.on="1";fin.innerHTML=mov?`<p class="small">💰 Ligado al movimiento de Finanzas: ${esc(mov.estab||mov.concepto||"")} ${fmt(mov.valor)} (${fechaCorta(mov.fecha)})</p>`:`<label class="iaP"><input type="checkbox" id="vxR" checked> Registrar en Finanzas lo que pagaste</label><label>Cuenta<select id="vxCu">${cuentas.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label>`}}else{fin.dataset.on="";fin.innerHTML=""}
    return{tot,ids,m,P,pagos}};
  editarGasto.calc=calc;editarGasto.items=leerItems;
  $("#vxM").onclick=e=>{const b=e.target.closest("[data-m]");if(!b)return;$("#vxM").querySelectorAll("button").forEach(y=>y.classList.toggle("on",y===b));if(b.dataset.m==="items"&&!$("#vxIL").children.length)$("#vxIA").click();calc()};
  $("#vxIA").onclick=()=>{$("#vxIL").insertAdjacentHTML("beforeend",filaIt({t:"",v:0,para:[]},$("#vxIL").children.length));$("#vxIL").lastElementChild.querySelector(".viItT").focus();calc()};
  $("#vxIL").onclick=e=>{if(e.target.closest("[data-itq]")){e.target.closest("[data-it]").remove();calc()}};
  $("#dlgB").addEventListener("input",calc);$("#dlgB").addEventListener("change",calc);calc();if(!x0)$("#vxC").focus()}
function guardarGasto(g,x0,x){const r=editarGasto.calc(),tot=r.tot;if(!tot){alert(r.m==="items"?"Agrega ítems con valor y quiénes los consumieron":"Escribe el valor del gasto");return}if(!r.ids.length){alert("Elige entre quiénes se divide");return}
  const P=r.P,m=r.m,suma=Object.values(P).reduce((a,v)=>a+v,0);
  if(Math.abs(suma-tot)>0.5&&!confirm(`Las partes suman ${viM(suma,g)} y el gasto es ${viM(tot,g)}. ¿Guardar igual?`))return;
  let pagos=null,pago=$("#vxP").value;if(pago==="_varios"){pagos=r.pagos||{};const ks=Object.keys(pagos);if(!ks.length){alert("Escribe cuánto pagó cada uno");return}const sp=Object.values(pagos).reduce((a,v)=>a+v,0);
    if(Math.abs(sp-tot)>0.5&&!confirm(`Entre todos pagaron ${viM(sp,g)} y el gasto es ${viM(tot,g)}. ¿Guardar igual?`))return;pago=ks.sort((a,b)=>pagos[b]-pagos[a])[0];if(ks.length<2)pagos=null}
  const o={concepto:$("#vxC").value.trim()||"Gasto",monto:tot,fecha:$("#vxF").value||hoyISO(),pago,partes:P,modo:m,nota:$("#vxN").value,editado:new Date().toISOString()};
  const target=x0||{};for(const k of ["pagos","unid","items","propina"])delete target[k];if(pagos)o.pagos=pagos;
  if(m==="partes"){const U={};document.querySelectorAll("[data-pv]").forEach(i=>{if(r.ids.includes(i.dataset.pv))U[i.dataset.pv]=parseNum(i.value)>0?parseNum(i.value):1});o.unid=U}
  if(m==="items"){o.items=editarGasto.items().filter(i=>i.v>0);const pr=parseNum($("#vxIP").value);if(pr>0)o.propina=pr}
  const miPago=pagos?(pagos.yo||0):(o.pago==="yo"?tot:0);
  let movId=x.movId||"";if(miPago&&!movId&&$("#vxR")&&$("#vxR").checked){if(g.moneda!=="COP"&&!confirm(`El plan está en ${g.moneda}. ¿Registrar en Finanzas ${fmt(miPago)} pesos? (Edítalo luego si fue otra cifra)`))return;
    const cu=$("#vxCu").value||"Efectivo",mv={id:uid(),fecha:o.fecha,cuenta:cu,desc:"",estab:o.concepto,concepto:o.concepto,categoria:"",valor:miPago,origen:"manual",conciliacion:"",revisar:"👥 Gasto compartido: revisa la categoría",nota:`👥 ${g.nombre} · tu parte ${fmt(P.yo||0)}`,adjuntos:[],editado:o.editado};mv.tipo=tipoParaCuenta(cu,"Gasto débito");S.mov.push(mv);movId=mv.id}
  if(x0)Object.assign(x0,o,{movId});else(S.gcomp=S.gcomp||[]).push({id:uid(),grupo:g.id,tipo:"gasto",...o,movId,creado:new Date().toISOString()});
  changed();cerrar();if(MOD==="via")render();aviso(`🧾 Gasto compartido guardado${miPago&&movId?" · también en Finanzas":""}`)}
// ---------------------------------------------------------------- fase 2: cronología, diario del plan, plan/lista, mapa
const rangoG=g=>{const d=g.desde||String(g.creado).slice(0,10);return[d,g.hasta&&g.hasta>=d?g.hasta:d]};
function entradasG(g){const [d,h]=rangoG(g);return(S.diario||[]).filter(e=>!e.priv&&!e.oculto&&e.fecha>=d&&e.fecha<=h).sort((a,b)=>(a.fecha+(a.hora||"")).localeCompare(b.fecha+(b.hora||"")))}
function fotosG(g){const F=[];for(const e of entradasG(g))for(const a of e.adjuntos||[])if(/^image\//.test(a.mime||""))F.push({a,e});return F}
function vCrono(g){const [d,h]=rangoG(g),dias={},add=(f,o)=>(dias[f]=dias[f]||[]).push(o);
  for(const e of entradasG(g))add(e.fecha,{h:e.todoDia?"":e.hora||"",html:`<div class="it click viD" data-vd="${e.id}"><span class="hr2">${esc(e.hora||"")}</span>${e.tipo==="evento"?"📅":"📔"} <b>${esc(e.titulo||resumenTexto(e.texto||"",60)||"Nota")}</b>${e.lugar?` <span class="small muted">📍 ${esc(e.lugar)}</span>`:""}${(e.adjuntos||[]).some(a=>/^image\//.test(a.mime||""))?` <span class="small muted">📷 ${(e.adjuntos||[]).filter(a=>/^image\//.test(a.mime||"")).length}</span>`:""}</div>`});
  for(const x of gastosDe(g.id))if(x.tipo==="gasto")add(x.fecha,{h:"",html:`<div class="it fin viX click" data-vx="${x.id}">🧾 ${esc(x.concepto)} <span class="small muted">pagó ${esc(viPagaron(g,x))}</span><span style="float:right">${viM(x.monto,g)}</span></div>`});
  for(const p of g.plan||[])if(p.fecha&&p.tipo==="plan")add(p.fecha,{h:p.hora||"",html:`<div class="it viPl"><span class="hr2">${esc(p.hora||"")}</span>${p.hecho?"✅":"🗓"} ${esc(p.t)}</div>`});
  const K=Object.keys(dias).sort();
  return`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="b p" id="viNota">+ Nota del ${VI_TIPOS[g.tipo][1].toLowerCase()}</button><button class="b s" id="viAlb">📷 Álbum en el mapa</button><button class="b s" id="viDia">📔 Diario en el mapa</button></div>
    <p class="small muted">Aquí aparecen tus notas y eventos del ${fechaCorta(d)}${h!==d?" al "+fechaCorta(h):""}, los gastos y lo planeado. Las notas privadas 🔒 no se muestran.</p>
    ${K.length?K.map(f=>`<h3 class="viDia">${fechaCorta(f)}</h3>${dias[f].sort((a,b)=>String(a.h).localeCompare(String(b.h))).map(o=>o.html).join("")}`).join(""):'<p class="small muted">Todavía no hay nada en estas fechas.</p>'}`}
function vPlanG(g){const P=g.plan||[],pl=P.filter(p=>p.tipo==="plan").sort((a,b)=>((a.fecha||"9")+(a.hora||"")).localeCompare((b.fecha||"9")+(b.hora||""))),ll=P.filter(p=>p.tipo==="llevar");
  const fila=p=>`<div class="vrow viPf"><label class="iaP" style="flex:1;margin:0"><input type="checkbox" data-plh="${p.id}" ${p.hecho?"checked":""}> <span class="${p.hecho?"muted":""}">${p.fecha?`<b class="small">${fechaCorta(p.fecha)}${p.hora?" "+esc(p.hora):""}</b> `:""}${esc(p.t)}</span></label><button class="b s" data-pld="${p.id}" aria-label="Quitar">✕</button></div>`;
  return`<div class="card"><h2>🗓 Itinerario</h2>${pl.map(fila).join("")||'<p class="small muted">Qué harán y cuándo: reservas, horarios, sitios por visitar.</p>'}
    <div class="viAdd"><input id="plT" placeholder="Ej.: Check-in del hotel" style="flex:1;min-width:150px"><input type="date" id="plF" value="${rangoG(g)[0]}"><input type="time" id="plH"><button class="b p" id="plA">Añadir</button></div></div>
  <div class="card"><h2>🎒 Para llevar / pendientes</h2>${ll.map(fila).join("")||'<p class="small muted">Lista de cosas por empacar, comprar o reservar.</p>'}
    <div class="viAdd"><input id="llT" placeholder="Ej.: Bloqueador, cargador, reservar mesa…" style="flex:1"><button class="b p" id="llA">Añadir</button></div></div>`}
function bindExtra(g){const V=$("#view"),toca=()=>{g.editado=new Date().toISOString();changed();render()};
  V.querySelectorAll("[data-vd]").forEach(e=>e.onclick=()=>editarD(e.dataset.vd));
  const n=$("#viNota");if(n)n.onclick=()=>{const [d,h]=rangoG(g),hoy=hoyISO();editarD(null,{tipo:"nota",titulo:"",texto:"",fecha:hoy>=d&&hoy<=h?hoy:d,lugar:g.lugar||""})};
  const a=$("#viAlb");if(a)a.onclick=()=>verPlanEnMapa(g,"album");const dd=$("#viDia");if(dd)dd.onclick=()=>verPlanEnMapa(g,"diario");
  const addP=(tipo,t,fecha,hora)=>{t=t.trim();if(!t)return;(g.plan=g.plan||[]).push({id:uid().slice(0,12),t,fecha:fecha||"",hora:hora||"",hecho:false,tipo});toca()};
  const pa=$("#plA");if(pa){pa.onclick=()=>addP("plan",$("#plT").value,$("#plF").value,$("#plH").value);$("#plT").onkeydown=e=>{if(e.key==="Enter")pa.click()}}
  const la=$("#llA");if(la){la.onclick=()=>addP("llevar",$("#llT").value);$("#llT").onkeydown=e=>{if(e.key==="Enter")la.click()}}
  V.querySelectorAll("[data-plh]").forEach(c=>c.onchange=()=>{const p=(g.plan||[]).find(x=>x.id===c.dataset.plh);if(p){p.hecho=c.checked;toca()}});
  V.querySelectorAll("[data-pld]").forEach(b=>b.onclick=()=>{g.plan=(g.plan||[]).filter(x=>x.id!==b.dataset.pld);toca()})}
function verPlanEnMapa(g,modo){if(typeof MAPA==="undefined"){alert("El mapa no está disponible");return}const [d,h]=rangoG(g);MAPA.desde=d;MAPA.hasta=h;MAPA.modo=modo||"todo";MAPA.ruta=true;TD.vista="mapa";irModulo("dia")}
// ---------------------------------------------------------------- liquidar
async function liquidar(g,t){const conYo=t.de==="yo"||t.a==="yo",cuentas=S.cuentas||[];
  const v=await ctxDlg("🤝 Liquidar",`<p>${esc(viNom(g,t.de))} le paga a ${esc(viNom(g,t.a))}:</p><label>Valor<input id="lqV" inputmode="decimal" value="${t.monto}"></label><label>Fecha<input type="date" id="lqF" value="${hoyISO()}"></label>
    ${conYo?`<label class="iaP"><input type="checkbox" id="lqR" checked> Registrar en Finanzas (${t.a==="yo"?"te devuelven: reduce tu gasto":"pagas tu parte: cuenta como gasto"})</label><label>Cuenta<select id="lqC">${cuentas.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label>`:""}`,"Liquidar");
  if(!v)return;const monto=parseNum(v.lqV)||0;if(!monto)return;const f=v.lqF||hoyISO();let movId="";
  if(conYo&&v.lqR){const cu=v.lqC||"Efectivo",otro=viNom(g,t.de==="yo"?t.a:t.de),mv={id:uid(),fecha:f,cuenta:cu,desc:"",estab:otro,concepto:t.a==="yo"?"Reembolso "+g.nombre:"Mi parte "+g.nombre,categoria:"",valor:monto,origen:"manual",conciliacion:"",revisar:"",nota:`👥 ${g.nombre}`,adjuntos:[],editado:new Date().toISOString()};
    mv.tipo=t.a==="yo"?"Reembolso de gasto compartido":"Transferencia a terceros";S.mov.push(mv);movId=mv.id}
  (S.gcomp=S.gcomp||[]).push({id:uid(),grupo:g.id,tipo:"pago",fecha:f,concepto:"Liquidación",monto,pago:t.de,partes:{},de:t.de,a:t.a,movId,modo:"igual",nota:"",creado:new Date().toISOString(),editado:""});
  changed();render();aviso("🤝 Liquidado"+(movId?" · en Finanzas":""))}
// desde un movimiento: compartirlo en un plan
async function compartirMov(m){const G=(S.grupos||[]).filter(g=>!g.cerrado);const pre={concepto:m.estab||m.concepto||m.desc||"",monto:Math.abs(m.valor||0),fecha:m.fecha,pago:"yo",movId:m.id};
  if(!G.length){editarGrupo(null,{nombre:pre.concepto||"Salida",desde:m.fecha,_luego:gid=>editarGasto(gid,null,pre)});return}
  const v=await ctxDlg("👥 Compartir este gasto",`<label>¿En qué plan?<select id="cmG">${G.map(g=>`<option value="${g.id}">${esc(VI_TIPOS[g.tipo][0]+" "+g.nombre)}</option>`).join("")}<option value="__n">+ Nuevo plan…</option></select></label>`,"Seguir");if(!v)return;
  if(v.cmG==="__n")editarGrupo(null,{nombre:pre.concepto||"Salida",desde:m.fecha,_luego:gid=>editarGasto(gid,null,pre)});else{VI.vista="grupo";VI.g=v.cmG;editarGasto(v.cmG,null,pre)}}
window.addEventListener("load",()=>{
  if(typeof MODS_OPC!=="undefined"&&!MODS_OPC.some(m=>m[0]==="via"))MODS_OPC.push(["via","✈️ Viajes y salidas"]);if(typeof MODK!=="undefined"&&!MODK.includes("via"))MODK.push("via");
  if(typeof ICO_MOD==="object")ICO_MOD.via="avion";if(typeof ICO==="object"&&!ICO.avion)ICO.avion='<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>';
  if(typeof ICO_MODC==="object")ICO_MODC.avion="plane";
  const mods=$("#mods");if(mods&&!mods.querySelector('[data-mod="via"]')){const b=mods.querySelector('[data-mod="hog"]')||mods.querySelector('[data-mod="bib"]');const h='<button data-mod="via">✈️ Viajes</button>';if(b)b.insertAdjacentHTML("afterend",h);else mods.insertAdjacentHTML("beforeend",h);if(typeof iconizarMods==="function")iconizarMods();if(typeof iconosNav==="function")iconosNav()}
  const rn=window.render;render=function(){if(typeof MOD!=="undefined"&&MOD==="via"&&S){document.body.dataset.mod="via";["tabs","tabsD","tabsS","tabsB","tabsC","tabsP","tabsH"].forEach(k=>{const n=$("#"+k);if(n)n.hidden=true});vViajes();return}return rn.apply(this,arguments)};
  try{if(localStorage.getItem("memphisMod")==="via")MOD="via"}catch(e){}
  const aM=window.accionesM;if(typeof aM==="function")window.accionesM=function(m){const A=aM.apply(this,arguments);try{A.splice(Math.min(3,A.length),0,["👥","Compartir este gasto…",()=>compartirMov(m)])}catch(e){}return A};
});
