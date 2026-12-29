"use strict";
// =====================================================================================================
// Memphis · VARIAS GARANTÍAS POR COMPRA + ORDEN POR HORA
//  · En «Soportes y garantías» de un movimiento: lista de garantías / vencimientos de esa compra, cada uno con su fecha,
//    aviso y archivos. «＋ Añadir» y «Guardar y añadir otra» vuelven al movimiento; se pueden reusar archivos de la compra.
//  · Al conciliar un gasto manual con el del banco, sus garantías y vínculos pasan al movimiento que queda.
//  · Movimientos: orden «recientes primero» o «antiguos primero», ambos por fecha y hora.
// =====================================================================================================
const ICO_V6={"Garantía":"🛡️","Seguro":"📑","Alimento / medicamento":"🥫","Documento":"📄","Suscripción":"🔁","Mantenimiento":"🔧","Otro":"⏰"};
const V6={mov:null,desde:false,otra:false,ed:null};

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
  $("#v6Add").onclick=()=>{const b=$("#eVAdd");if(b){V6.desde=true;b.click()}};
  try{pintarHuerfanas6(box)}catch(e){console.warn(e)}}

// ---------------------------------------------------------------- antes de borrar una compra con garantías o vínculos
// Avisa y, si hay un movimiento gemelo (mismo valor, fecha cercana), ofrece pasarle todo con pasarLigasMov.
window.addEventListener("load",()=>{const bp=window.borrarConPapelera;if(typeof bp!=="function")return;
  window.borrarConPapelera=function(tipo,id){if(tipo==="mov"&&S&&!window.__sinAvisoBorrar){try{const m=S.mov.find(x=>x.id===id);
      const G=(S.venc||[]).filter(v=>v.movId===id),nV=typeof ligados==="function"?ligados("m:"+id).length:0;
      if(m&&(G.length||nV)){const qu=[G.length&&`${G.length} garantía${G.length>1?"s":""} (${G.map(v=>v.titulo||v.tipo).slice(0,3).join(", ")})`,nV&&`${nV} vínculo${nV>1?"s":""}`].filter(Boolean).join(" y ");
        const gem=S.mov.filter(x=>x.id!==id&&Math.abs(+x.valor-(+m.valor))<=Math.max(1,Math.abs(+m.valor)*0.01)&&diasEntre6(x.fecha,m.fecha)<=5).sort((a,b)=>diasEntre6(a.fecha,m.fecha)-diasEntre6(b.fecha,m.fecha))[0];
        if(gem&&confirm(`Este movimiento tiene ${qu}.\n\n¿Las paso a «${gem.fecha} · ${(gem.estab||gem.desc||gem.concepto||"").slice(0,40)} · ${fmt(gem.valor)}» antes de borrarlo?\n\nAceptar = pasarlas y borrar · Cancelar = decidir otra cosa`)){pasarLigasMov(id,gem.id);aviso("🛡️ Garantías y vínculos pasados al otro movimiento")}
        else if(!confirm(`Este movimiento tiene ${qu}. Si lo borras, quedarán sin compra (podrás asociarlas después desde Ajustes › Estado › Enlaces rotos).\n\n¿Borrarlo de todos modos?`))return}}catch(e){console.warn(e)}}
    return bp.apply(this,arguments)}});

// ---------------------------------------------------------------- deshacer una unión (conciliación) en cualquier momento
// Al unir, lo que habías anotado queda en la Papelera. Desde el movimiento unido se puede separar: vuelve lo tuyo (con sus
// garantías y vínculos) y el del banco queda como «Solo en banco».
function unionDe6(m){if(!m||m.conciliacion!=="conciliado"||!m.editado)return null;const t=Date.parse(m.editado);let best=-1,bs=1e9;
  (S.papelera||[]).forEach((p,i)=>{if(p.tipo!=="mov"||!p.obj||p.obj.origen==="importado")return;const dt=Math.abs(Date.parse(p.fecha)-t);if(dt>120000)return;if(Math.abs(+p.obj.valor-(+m.valor))>Math.max(1,+m.valor*0.05))return;if(dt<bs){bs=dt;best=i}});return best>=0?best:null}
function deshacerUnion6(m){const i=unionDe6(m);if(i==null){aviso("No encontré lo que se unió con este movimiento");return false}const x=S.papelera[i].obj;
  if(!confirm(`¿Separar este movimiento del que habías anotado (${x.fecha} · ${(x.concepto||x.estab||x.desc||"").slice(0,40)} · ${fmt(x.valor)})?\n\nVuelve tu anotación con sus garantías y vínculos; el del banco queda como «Solo en banco».`))return false;
  const n0=S.mov.length;restaurarDePapelera(i,true);const y=S.mov[S.mov.length-1];if(S.mov.length===n0||!y)return false;
  y.conciliacion=y.conciliacion==="conciliado"?"":y.conciliacion;if(typeof pasarLigasMov==="function")pasarLigasMov(m.id,y.id);
  const mm=S.mov.find(z=>z.id===m.id);if(mm){Object.assign(mm,{conciliacion:"solo_banco",estab:"",concepto:"",adjuntos:[],nota:String(mm.nota||"").replace(x.nota?x.nota+" · ":"","").replace(x.nota||"\u0000","").trim(),editado:new Date().toISOString()});if(x.recId&&mm.recId===x.recId)delete mm.recId}
  changed();aviso("↩️ Unión deshecha");return true}

// ---------------------------------------------------------------- garantías sin compra
// Una garantía puede quedar apuntando a una compra que ya no existe (se borró un duplicado, se unió con el aviso del
// banco…). Nada se cambia solo: se muestra la compra que parece suya y el usuario la asocia con un toque.
const movDeV6=v=>v&&v.movId?S.mov.find(m=>m.id===v.movId)||null:null;
function diasEntre6(a,b){const x=Date.parse(a),y=Date.parse(b);return isFinite(x)&&isFinite(y)?Math.abs(x-y)/864e5:1e9}
function pareceDe6(v,m){if(!v||!m||!(calc(m).gasto>0))return 0;const d=diasEntre6(v.inicio,m.fecha),k=t=>String(t||"").trim().toLowerCase(),cv=k(v.comercio),cm=k(m.estab);
  const val=+v.valor>0&&Math.abs(+v.valor-(+m.valor))<=Math.max(1,+v.valor*0.01),com=!!cv&&cv===cm;
  return val&&com&&d<=31?3:val&&d<=7?2:com&&d<=7?1:0}
function sugerirCompraV6(v){return S.mov.map(m=>[pareceDe6(v,m),m]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]||diasEntre6(v.inicio,a[1].fecha)-diasEntre6(v.inicio,b[1].fecha)).slice(0,3).map(x=>x[1])}
// garantías sin compra (enlace roto, o sin enlace pero muy parecidas) que podrían ser de este movimiento
function huerfanasDe6(m){return(S.venc||[]).filter(v=>!movDeV6(v)&&(v.movId?pareceDe6(v,m)>=1:pareceDe6(v,m)>=2))}
function pintarHuerfanas6(box){const m=V6.ed&&S.mov.find(x=>x.id===V6.ed);if(!box||!m)return;const H=huerfanasDe6(m);if(!H.length)return;
  const d=document.createElement("div");d.className="card small v6h6";d.style.cssText="margin:8px 0;padding:8px";
  d.innerHTML=`<div>⚠️ ${H.length===1?"Hay una garantía sin compra que parece de esta":"Hay garantías sin compra que parecen de esta"}:</div>${H.map(v=>`<div class="filters" style="margin:4px 0;align-items:center"><span style="flex:1">${ICO_V6[v.tipo]||"⏰"} <b>${esc(v.titulo||v.tipo)}</b> · vence ${esc(fechaCorta(v.vence))} ${esc(String(v.vence).slice(0,4))}${(v.adjuntos||[]).length?` · 📎 ${(v.adjuntos||[]).length}`:""}</span><button type="button" class="b s" data-v6as="${esc(v.id)}">Asociar a esta compra</button></div>`).join("")}`;
  box.appendChild(d);
  d.querySelectorAll("[data-v6as]").forEach(b=>b.onclick=()=>{const v=(S.venc||[]).find(x=>x.id===b.dataset.v6as);if(!v)return;v.movId=m.id;v.editado=new Date().toISOString();changed();
    b.parentElement.innerHTML=`<span style="flex:1">✔ <b>${esc(v.titulo||v.tipo)}</b> quedó asociada a esta compra</span>`;aviso("🛡️ Garantía asociada a esta compra")})}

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
  V.querySelectorAll("[data-v]").forEach(el=>{if(el.dataset.v6c)return;el.dataset.v6c="1";const v=(S.venc||[]).find(x=>x.id===el.dataset.v);if(!v||!v.movId)return;const m=S.mov.find(x=>x.id===v.movId);
    if(!m){const dst=el.tagName==="TR"?el.children[1]||el.lastElementChild:el;if(dst)dst.insertAdjacentHTML("beforeend",`<div class="small" style="color:var(--warn)">⚠️ Su compra ya no está. Ábrela para asociarla de nuevo.</div>`);return}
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
  const em=window.editar;if(typeof em==="function")window.editar=function(){V6.ed=typeof arguments[0]==="string"?arguments[0]:null;const r=em.apply(this,arguments);
    try{const m=V6.ed&&S.mov.find(x=>x.id===V6.ed);if(m&&unionDe6(m)!=null){const F=$("#dlgF");if(F&&!F.querySelector(".v6Sep")){const b=document.createElement("button");b.type="button";b.className="b v6Sep";b.textContent="↩️ Deshacer unión";b.title="Separar del gasto que habías anotado";
      b.onclick=()=>{if(deshacerUnion6(m)){cerrar();render()}};F.insertBefore(b,F.firstChild)}}}catch(e){console.warn(e)}try{pintarVencEd6()}catch(e){console.warn(e)}return r};
  f6EditarV();
  const rn=window.render;if(typeof rn==="function")window.render=function(){const r=rn.apply(this,arguments);try{if(typeof MOD==="undefined"||MOD==="fin"){f6Venc();f6Orden()}}catch(e){console.warn(e)}return r};
});
