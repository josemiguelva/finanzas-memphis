"use strict";
// =====================================================================================================
// Memphis · VARIAS GARANTÍAS POR COMPRA + ORDEN POR HORA
//  · En «Soportes y garantías» de un movimiento: lista de garantías / vencimientos de esa compra, cada uno con su fecha,
//    aviso y archivos. «＋ Añadir» y «Guardar y añadir otra» vuelven al movimiento; se pueden reusar archivos de la compra.
//  · Al conciliar un gasto manual con el del banco, sus garantías y vínculos pasan al movimiento que queda.
//  · Movimientos: orden «recientes primero» o «antiguos primero», ambos por fecha y hora.
// =====================================================================================================
const ICO_V6={"Garantía":"🛡️","Seguro":"📑","Alimento / medicamento":"🥫","Documento":"📄","Suscripción":"🔁","Mantenimiento":"🔧","Otro":"⏰"};
const V6={mov:null,desde:false,otra:false};

// gasto manual → movimiento del banco: lo ligado al primero pasa al segundo
function pasarLigasMov(de,a){if(!de||!a||de===a)return;const ah=new Date().toISOString(),k0="m:"+de,k1="m:"+a;
  for(const v of S.vinculos||[]){let c=false;if(v.a===k0){v.a=k1;c=true}if(v.b===k0){v.b=k1;c=true}if(c)v.editado=ah}
  for(const v of S.venc||[])if(v.movId===de){v.movId=a;v.editado=ah}}

// ---------------------------------------------------------------- lista de garantías en el editor del movimiento
function vencDeMov6(movId){return(S.venc||[]).filter(v=>v.movId===movId).sort((a,b)=>(a.estado==="cerrado")-(b.estado==="cerrado")||String(a.vence).localeCompare(String(b.vence)))}
function pintarVencEd6(){const box=$("#eVenc");if(!box||box.dataset.v6)return;box.dataset.v6="1";
  const ids=[...box.querySelectorAll("a[data-ve]")].map(a=>a.dataset.ve),L=ids.map(id=>(S.venc||[]).find(v=>v.id===id)).filter(Boolean);
  [...box.children].forEach(c=>c.hidden=true);
  const lab=box.previousElementSibling;if(lab&&lab.tagName==="LABEL")lab.textContent=`Garantías y vencimientos de esta compra${L.length?` (${L.length})`:""}`;
  const w=document.createElement("div");w.className="v6l";
  w.innerHTML=(L.length?L.map(v=>{const [t,c]=estadoV(v),n=(v.adjuntos||[]).length;return`<div class="v6i" data-v6="${esc(v.id)}"><div class="v6h"><span>${ICO_V6[v.tipo]||"⏰"} <b>${esc(v.titulo||v.tipo)}</b></span><span class="chip ${c}">${esc(t)}</span></div>
     <div class="small muted">${esc(v.tipo)} · vence <b>${esc(fechaCorta(v.vence))} ${esc(String(v.vence).slice(0,4))}</b> · 🔔 ${v.avisar??30} d antes${n?` · 📎 ${n}`:""}${v.nota?` · ${esc(String(v.nota).slice(0,60))}`:""}</div></div>`}).join("")
    :`<p class="small muted" style="margin:2px 0 6px">Sin garantías. Una compra puede tener varias: por ejemplo, la del equipo, la del cargador y un seguro, cada una con su fecha, su aviso y sus archivos.</p>`)+
    `<div class="filters" style="margin-top:6px"><button type="button" class="b s" id="v6Add">＋ Garantía o vencimiento</button></div>`;
  box.appendChild(w);
  w.querySelectorAll("[data-v6]").forEach(d=>d.onclick=()=>{const a=box.querySelector(`a[data-ve="${CSS.escape(d.dataset.v6)}"]`);if(a){V6.desde=true;a.click()}});
  $("#v6Add").onclick=()=>{const b=$("#eVAdd");if(b){V6.desde=true;b.click()}}}

// ---------------------------------------------------------------- editor de la garantía: volver a la compra, «añadir otra», archivos de la compra
function f6EditarV(){const ev=window.editarV;if(typeof ev!=="function")return;window.editarV=function(id,movId){const desde=V6.desde;V6.desde=false;const r=ev.apply(this,arguments);
  try{const v=id?(S.venc||[]).find(x=>x.id===id):null,mid=movId||(v&&v.movId)||"";if(!desde||!mid)return r;V6.mov=mid;
    const F=$("#dlgF"),bt=F?[...F.querySelectorAll("button")]:[],G=bt.find(b=>/^Guardar$/.test(b.textContent.trim()));
    const volver=()=>setTimeout(()=>{if($("#dlg").open)return;const otra=V6.otra;V6.otra=false;if(!S.mov.some(m=>m.id===mid))return;
      if(otra){V6.desde=true;editarV(null,mid)}else{editar(mid);if(typeof tabEd5==="function")tabEd5("sop")}},0);
    bt.forEach(b=>b.addEventListener("click",volver));
    if(G){const o=document.createElement("button");o.className="b";o.type="button";o.textContent="Guardar y añadir otra";o.onclick=()=>{V6.otra=true;G.click();setTimeout(()=>{if($("#dlg").open&&V6.otra&&$("#vTi"))V6.otra=false},0)};G.before(o);o.addEventListener("click",volver)}
    // archivos de la compra para reusar (p. ej., la misma factura en varias garantías)
    const m=S.mov.find(x=>x.id===mid),A=(m&&m.adjuntos)||[],L=$("#adjL");
    if(A.length&&L){const k=a=>a.sha||a.url||a.ruta||a.nombre;const pinta=()=>{const ya=new Set((ADJ||[]).map(k)),Q=A.filter(a=>!ya.has(k(a)));let d=$("#v6Re");if(!Q.length){if(d)d.remove();return}
        if(!d){d=document.createElement("div");d.id="v6Re";d.className="filters small";d.style.margin="4px 0";L.after(d)}
        d.innerHTML=`<span class="muted">De la compra:</span>${Q.map((a,i)=>`<button type="button" class="b s" data-v6a="${A.indexOf(a)}">📎 ${esc(String(a.nombre||a.url||"archivo").slice(0,34))}</button>`).join("")}`;
        d.querySelectorAll("[data-v6a]").forEach(b=>b.onclick=()=>{const a=structuredClone(A[+b.dataset.v6a]);ADJ.push(a);if(typeof pintaAdj==="function")pintaAdj();pinta()})};pinta()}
    const h=$("#dlgH");if(h&&m&&!id)h.textContent=`Nueva garantía · ${(m.estab||m.desc||"compra").slice(0,30)}`;
  }catch(e){console.warn(e)}return r}}

// ---------------------------------------------------------------- Vencimientos: de qué compra viene cada uno
function f6Venc(){const V=$("#view");if(!V||typeof TAB==="undefined"||TAB!=="venc")return;
  V.querySelectorAll("[data-v]").forEach(el=>{if(el.dataset.v6c)return;el.dataset.v6c="1";const v=(S.venc||[]).find(x=>x.id===el.dataset.v);if(!v||!v.movId)return;const m=S.mov.find(x=>x.id===v.movId);if(!m)return;
    const n=vencDeMov6(m.id).length,dst=el.tagName==="TR"?el.children[1]||el.lastElementChild:el;
    if(dst)dst.insertAdjacentHTML("beforeend",`<div class="small muted">🧾 compra: ${esc(m.estab||m.desc||"")} · ${esc(fechaCorta(m.fecha))}${n>1?` · ${n} garantías en esta compra`:""}</div>`)})}

// ---------------------------------------------------------------- orden por hora
const ORD6={rec:["Recientes primero",(a,b)=>b.fecha.localeCompare(a.fecha)||(b.hora||"").localeCompare(a.hora||"")||((+b.orden||0)-(+a.orden||0))],
            ant:["Antiguos primero",(a,b)=>a.fecha.localeCompare(b.fecha)||(a.hora||"99").localeCompare(b.hora||"99")||((+a.orden||0)-(+b.orden||0))]};
function ordenMovVista(){let k="rec";try{k=localStorage.getItem("memphisOrdMov")||"rec"}catch(e){}return(ORD6[k]||ORD6.rec)[1]}
function f6Orden(){const acc=$("#mov5Acc");if(!acc||$("#ord6"))return;let k="rec";try{k=localStorage.getItem("memphisOrdMov")||"rec"}catch(e){}
  acc.insertAdjacentHTML("afterbegin",`<label class="small" style="display:flex;gap:6px;align-items:center;margin:0 auto 0 0">🕒 <select id="ord6">${Object.entries(ORD6).map(([c,[l]])=>`<option value="${c}" ${c===k?"selected":""}>${l}</option>`).join("")}</select></label>`);
  $("#ord6").onchange=e=>{try{localStorage.setItem("memphisOrdMov",e.target.value)}catch(_){}render()}}

window.addEventListener("load",()=>{
  const em=window.editar;if(typeof em==="function")window.editar=function(){const r=em.apply(this,arguments);try{pintarVencEd6()}catch(e){console.warn(e)}return r};
  f6EditarV();
  const rn=window.render;if(typeof rn==="function")window.render=function(){const r=rn.apply(this,arguments);try{if(typeof MOD==="undefined"||MOD==="fin"){f6Venc();f6Orden()}}catch(e){console.warn(e)}return r};
});
