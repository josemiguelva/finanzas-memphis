"use strict";
// Memphis · 🔁 RECURRENTES SIN DUPLICADOS:
// · una ocurrencia que ya tiene su pago (aunque se haya pagado unos días antes) no aparece como pendiente ni se anota sola
// · «✔ Ya se cobró» pregunta si un movimiento parecido ya es ese pago antes de anotar otro
// · «⚠️ Posibles cobros duplicados» en Movimientos: dos pagos del mismo recurrente en el mismo periodo → borrar uno o «no es duplicado»
// · encabezados por día con el gasto del día en Movimientos
CONFIG_EXTRA.push("dupOk");
MIGRAR_EXTRA.push(st=>{st.dupOk=(Array.isArray(st.dupOk)?st.dupOk:[]).map(String).filter(x=>/^[\w-]{3,40}(\|[\w-]{3,40})+$/.test(x)).slice(-300)});
let VREC=0;const MEMO_R=new Map();
window.addEventListener("load",()=>{const c0=changed;changed=function(){VREC++;MEMO_R.clear();return c0.apply(this,arguments)}});
const esGastoR=m=>calc(m).gasto>0||/Gasto/.test(m.tipo||"");
const tolRec=r=>r.unidad==="meses"||r.unidad==="anios"?10:3;
// pago de la ocurrencia f (o null): el mismo criterio de «Pagos de…» en el recurrente
function recPagadoEn(r,f){const k=r.id+"|"+f+"|"+S.mov.length+"|"+VREC;if(MEMO_R.has(k))return MEMO_R.get(k);let p=null;
  try{const tol=tolRec(r),antes=ocurrencias(r,restarDias(f,tol*4+31),restarDias(f,1)).slice(-2);const E=estadoRecDesde(r,antes[0]||f,f);const x=E.find(y=>y.fecha===f);p=x&&x.pago?x.pago:null}catch(e){}
  MEMO_R.set(k,p);return p}
// movimiento parecido aunque el texto no coincida (p. ej. pagado por PSE): mismo valor (±3 %), fecha cerca, sin otro recurrente
function candidatoSuelto(r,f,monto){if(!(monto>0))return null;const tol=tolRec(r);const ocup=new Set();
  for(const q of S.rec||[])if(q.id!==r.id)for(const y of estadoRec(q))if(y.pago)(y.pago.partes||[y.pago]).forEach(m=>ocup.add(m.id));
  return S.mov.filter(m=>!ocup.has(m.id)&&(!m.recId||m.recId===r.id)&&Math.abs(diasEntre(m.fecha,f))<=tol&&Math.abs(m.valor-monto)<=Math.max(1000,monto*0.03)&&esGastoR(m))
    .sort((a,b)=>Math.abs(a.valor-monto)-Math.abs(b.valor-monto)||Math.abs(diasEntre(a.fecha,f))-Math.abs(diasEntre(b.fecha,f)))[0]||null}
// grupos de posibles duplicados: ≥2 movimientos del mismo recurrente en la misma ocurrencia, cada uno ≈ valor esperado
function dupsRec(){const out=[],hoy=hoyISO(),ok=new Set(S.dupOk||[]);
  for(const r of S.rec||[]){const tol=tolRec(r);let occ=[];try{occ=ocurrencias(r,restarDias(hoy,150),restarDias(hoy,-tol))}catch(e){}
    const usados=new Set();
    for(const f of occ){const monto=vigenteEn(r,f).monto;
      const L=S.mov.filter(m=>!usados.has(m.id)&&Math.abs(diasEntre(m.fecha,f))<=tol&&esGastoR(m)&&(m.recId===r.id||(monto>0&&!m.recId&&(Math.abs(m.valor-monto)<=Math.max(1000,monto*0.03)&&coincideTexto(r,m)||Math.abs(m.valor-monto)<=Math.max(50,monto*0.005))))
        &&(!(monto>0)||Math.abs(m.valor-monto)<=Math.max(1000,monto*0.2)));
      if(L.length<2)continue;const ids=L.map(m=>m.id).sort();if(ok.has(ids.join("|")))continue;
      // hay pago en partes que suma el valor: no es duplicado
      if(monto>0&&Math.abs(L.reduce((a,m)=>a+m.valor,0)-monto)<=Math.max(1000,monto*0.03))continue;
      L.forEach(m=>usados.add(m.id));out.push({r,f,monto,L:L.sort((a,b)=>a.fecha.localeCompare(b.fecha))})}}
  return out}
const origenTxt=m=>m.origen==="recurrente"?"anotado solo (recurrente)":/Ya se cobró/.test(m.nota||"")?"«✔ Ya se cobró»":m.nota==="Pago de recurrente"?"«Anotar un pago»":m.origen==="notificacion"?"aviso del banco (SMS)":m.origen==="correo"?"correo":m.origen==="manual"?"anotado a mano":m.origen?String(m.origen):"extracto";
function tarjetaDups(){const D=dupsRec();if(!D.length)return"";
  return`<div class="card alerta" id="dupCard"><h2>⚠️ Posibles cobros duplicados (${D.length})</h2><p class="small">El mismo cobro recurrente aparece pagado más de una vez en el mismo periodo. Borra el que sobra (queda en la Papelera) o marca «No es duplicado».</p>
   ${D.map((g,i)=>`<div class="card" style="margin:6px 0"><b>🔁 ${esc(g.r.nombre)}</b> <span class="small muted">cobro del ${esc(fechaCorta(g.f))}${g.monto?" · esperado "+fmt(g.monto):""}</span>
     ${g.L.map(m=>`<div class="filters" style="align-items:center;justify-content:space-between;border-top:1px solid var(--line,#ddd);padding-top:4px"><span class="small"><b>${esc(fechaCorta(m.fecha))} ${m.fecha.slice(0,4)}</b> · ${esc(m.estab||m.desc||"")} · ${esc(m.cuenta)} · <b>${fmt(m.valor)}</b><br><span class="muted">${esc(origenTxt(m))}${m.adjuntos&&m.adjuntos.length?" · 📎":""}</span></span>
       <span><button class="b s" data-dupv="${esc(m.id)}">Ver</button> <button class="b s" data-dupb="${esc(m.id)}">🗑 Borrar este</button></span></div>`).join("")}
     <div style="text-align:right"><button class="b s" data-dupok="${i}">No es duplicado</button></div></div>`).join("")}</div>`}
function bindDups(){const D=dupsRec();
  document.querySelectorAll("[data-dupv]").forEach(b=>b.onclick=()=>editar(b.dataset.dupv));
  document.querySelectorAll("[data-dupb]").forEach(b=>b.onclick=()=>{borrarConPapelera("mov",b.dataset.dupb);render()});
  document.querySelectorAll("[data-dupok]").forEach(b=>b.onclick=()=>{const g=D[+b.dataset.dupok];if(!g)return;(S.dupOk=S.dupOk||[]).push(g.L.map(m=>m.id).sort().join("|"));changed();render()})}
// encabezado de día en la lista de movimientos
function encDia(L,i,cols){const m=L[i],p=L[i-1];if(!m||(p&&p.fecha===m.fecha)||(!F.dia&&!F.sem&&!F.mes))return"";
  const g=L.filter(x=>x.fecha===m.fecha).reduce((a,x)=>a+calc(x).gasto,0),t=`<b>${esc(fechaCorta(m.fecha))}</b>${m.fecha.slice(0,4)!==hoyISO().slice(0,4)?" "+m.fecha.slice(0,4):""}${m.fecha===hoyISO()?" · hoy":""}${g?` · gasto ${fmt(g)}`:""}`;
  return cols?`<tr class="dhead"><td colspan="${cols}" class="small" style="background:var(--bg2,#f3f3f3)">${t}</td></tr>`:`<div class="small dhead" style="padding:6px 4px 2px;opacity:.85">${t}</div>`}
window.addEventListener("load",()=>{const v0=vMov;vMov=function(){v0();try{const h=tarjetaDups();if(h){$("#view").insertAdjacentHTML("afterbegin",h);bindDups()}}catch(e){console.warn(e)}}});
