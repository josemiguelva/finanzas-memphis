"use strict";
// =====================================================================================================
// Memphis · ✈️ VIAJES 4 (dic 2026). Datos de pago e historial de cambios del plan.
//  · 💳 Datos de pago por persona (Nequi, Bre-B, Daviplata, cuenta…) y los tuyos: se anotan en Saldos, se copian con un toque
//    al liquidar, salen en el resumen para WhatsApp y, si lo eliges al compartir, en el enlace del plan.
//    Campos: persona.pagar y plan.pagarYo (texto, máx. 200; solo se guardan si se escriben).
//  · 🕓 Historial: cada gasto o pago que se crea, edita o borra, cada propuesta aprobada y cada persona que entra o sale
//    queda anotado en plan.hist (máx. 300). Se compara contra una línea base que se renueva al pintar y al sincronizar,
//    así lo que llega de otro dispositivo no se anota como propio.
// =====================================================================================================
const V4={base:null,pgAb:false};
const viDatosPago=g=>{const o={};if(g.pagarYo)o.yo=g.pagarYo;for(const p of g.personas||[])if(p.pagar)o[p.id]=p.pagar;return o};
const viConPago=g=>Object.keys(viDatosPago(g)).length>0;
async function v4Copiar(t,quien){try{await navigator.clipboard.writeText(t);aviso(`📋 Datos de pago de ${quien} copiados`)}catch(e){prompt("Copia los datos de pago:",t)}}
function v4PagosHtml(g){const D=viDatosPago(g),G=viGente(g),otroYo=!g.pagarYo&&((S.grupos||[]).find(x=>x.id!==g.id&&x.pagarYo)||{}).pagarYo;
  return`<details class="card v3det" id="v4Pg" ${V4.pgAb?"open":""}><summary><b>💳 Datos de pago</b> <span class="small muted">${Object.keys(D).length}/${G.length}</span></summary>
  <p class="small muted" style="margin:6px 0">A dónde transferirle a cada uno (Nequi, Bre-B, Daviplata, cuenta…). Se copian con 📋 al liquidar.</p>
  ${G.map(p=>`<div class="vrow"><span style="min-width:70px">${esc(p.n)}</span><input data-v4pg="${esc(p.id)}" value="${esc(D[p.id]||"")}" maxlength="200" placeholder="${p.id==="yo"?"Tus datos: Nequi 300…, llave Bre-B…":"Nequi, Bre-B, cuenta…"}" style="flex:1;min-width:0">${D[p.id]?`<button class="b s" data-v4cp="${esc(p.id)}" title="Copiar" aria-label="Copiar datos de pago de ${esc(p.n)}">📋</button>`:""}</div>`).join("")}
  ${otroYo?`<p class="small"><a href="#" id="v4Usar">Usar tus datos de otro plan: ${esc(otroYo)}</a></p>`:""}</details>`}
// ---------------------------------------------------------------- historial
function v4Res(g,x){return x.tipo==="pago"?`${viNom(g,x.de)} → ${viNom(g,x.a)} · ${viM(x.monto,g)}`:`${x.concepto||"Gasto"} · ${viM(x.monto,g)} · pagó ${viPagaron(g,x)}`}
function v4Foto(){const B=new Map();for(const g of S&&S.grupos||[]){const X=new Map();for(const x of gastosDe(g.id))X.set(x.id,[huellaGc(x),v4Res(g,x),x.tipo]);B.set(g.id,{X,P:new Map((g.personas||[]).map(p=>[p.id,p.n]))})}return B}
function v4Base(){try{V4.base=v4Foto()}catch(e){}}
function v4Anotar(){if(!S||!V4.base){v4Base();return}const ah=new Date().toISOString(),ahora=v4Foto();
  for(const g of S.grupos||[]){const a=V4.base.get(g.id),n=ahora.get(g.id);if(!a||!n)continue;const H=[];
    for(const [id,[hf,r,tipo]] of n.X){const o=a.X.get(id);if(!o){const x=(S.gcomp||[]).find(y=>y.id===id)||{},m=/^📨 (?:Propuesto por )?(.+)$/.exec(x.nota||"");H.push(m?{a:"ok",r:(tipo==="pago"?"Pago: ":"Gasto: ")+r,q:m[1].slice(0,80)}:{a:"+",r:(tipo==="pago"?"Pago: ":"Gasto: ")+r,q:""})}
      else if(o[0]!==hf)H.push({a:"~",r:(tipo==="pago"?"Pago: ":"Gasto: ")+r+(o[1]!==r?` (antes: ${o[1]})`:""),q:""})}
    for(const [id,[,r,tipo]] of a.X)if(!n.X.has(id))H.push({a:"-",r:(tipo==="pago"?"Pago: ":"Gasto: ")+r,q:""});
    for(const [id,nm] of n.P)if(!a.P.has(id))H.push({a:"per",r:`Entró ${nm}`,q:""});for(const [id,nm] of a.P)if(!n.P.has(id))H.push({a:"per",r:`Salió ${nm}`,q:""});
    if(H.length){g.hist=[...(g.hist||[]),...H.map(h=>({t:ah,...h,r:h.r.slice(0,200)}))].slice(-300)}}
  V4.base=v4Foto()}
const V4ICO={"+":"➕","~":"✏️","-":"🗑","ok":"📨","per":"👤"};
function v4Historial(g){const H=(g.hist||[]).slice().reverse();
  dlg("🕓 Historial de «"+g.nombre+"»",H.length?`<div class="v4h">${H.map(h=>{const d=new Date(h.t);return`<div class="vrow"><span class="small muted" style="min-width:92px">${isNaN(d)?"":d.toLocaleDateString("es-CO",{day:"numeric",month:"short"})+" "+d.toLocaleTimeString("es-CO",{hour:"2-digit",minute:"2-digit",hour12:false})}</span><span style="flex:1">${V4ICO[h.a]||"•"} ${esc(h.r)}${h.a==="ok"?` <span class="small muted">· propuesto por ${esc(h.q)}, aprobado por ti</span>`:""}</span></div>`}).join("")}</div>`
    :'<p class="small muted">Aún no hay cambios anotados. Desde ahora queda aquí cada gasto o pago que se cree, edite o borre, las propuestas que apruebes y quién entra o sale del plan.</p>',[["Cerrar","p",cerrar]])}

window.addEventListener("load",()=>{
  const ch=window.changed;if(typeof ch==="function")window.changed=function(){try{v4Anotar()}catch(e){console.warn("historial",e)}return ch.apply(this,arguments)};
  const rd=window.render;if(typeof rd==="function")window.render=function(){const r=rd.apply(this,arguments);v4Base();return r};
  const ds=window.dbxSync;if(typeof ds==="function")window.dbxSync=async function(){try{return await ds.apply(this,arguments)}finally{v4Base()}};
  setTimeout(v4Base,0);
  const vs=window.vSaldos;if(typeof vs==="function")window.vSaldos=function(g){const h=vs.apply(this,arguments);return v3Solo(g)?h:h+v4PagosHtml(g)};
  const mn=window.v3Menu;if(typeof mn==="function")window.v3Menu=function(g){const L=mn.apply(this,arguments),i=L.findIndex(x=>Array.isArray(x)&&/agenda/.test(x[1]));L.splice(i<0?L.length:i,0,["🕓",`Historial de cambios${(g.hist||[]).length?" ("+g.hist.length+")":""}`,()=>v4Historial(g)]);return L};
  const bg=window.bindGrupo;if(typeof bg==="function")window.bindGrupo=function(){const r=bg.apply(this,arguments);try{const g=grupoDe(VI.g),V=$("#view");if(!g)return r;
      const det=$("#v4Pg");if(det)det.ontoggle=()=>{V4.pgAb=det.open};
      V.querySelectorAll("[data-v4pg]").forEach(i=>i.onchange=()=>{const v=i.value.trim().slice(0,200),id=i.dataset.v4pg;if(id==="yo"){if(v)g.pagarYo=v;else delete g.pagarYo}else{const p=(g.personas||[]).find(q=>q.id===id);if(!p)return;if(v)p.pagar=v;else delete p.pagar}
        g.editado=new Date().toISOString();changed();render();aviso("💳 Datos de pago guardados")});
      V.querySelectorAll("[data-v4cp]").forEach(b=>b.onclick=()=>v4Copiar(viDatosPago(g)[b.dataset.v4cp]||"",viNom(g,b.dataset.v4cp)));
      const us=$("#v4Usar");if(us)us.onclick=e=>{e.preventDefault();const v=((S.grupos||[]).find(x=>x.id!==g.id&&x.pagarYo)||{}).pagarYo;if(v){g.pagarYo=v;g.editado=new Date().toISOString();changed();render()}};
      // al liquidar: copiar los datos de quien recibe
      const T=transferencias(saldosGrupo(g.id)),D=viDatosPago(g);V.querySelectorAll("[data-vliq]").forEach(b=>{const t=T[+b.dataset.vliq];if(!t||!D[t.a]||b.previousElementSibling&&b.previousElementSibling.dataset.v4t)return;
        b.insertAdjacentHTML("beforebegin",`<button class="b s" data-v4t="${esc(t.a)}" title="Copiar datos de pago de ${esc(viNom(g,t.a))}: ${esc(D[t.a])}" aria-label="Copiar datos de pago de ${esc(viNom(g,t.a))}">📋</button>`)});
      V.querySelectorAll("[data-v4t]").forEach(b=>b.onclick=()=>v4Copiar(D[b.dataset.v4t]||"",viNom(g,b.dataset.v4t)));
    }catch(x){console.warn("viajes4",x)}return r};
});
