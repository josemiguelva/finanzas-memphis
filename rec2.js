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
    const fijos=new Set((r.cubre||[]).filter(x=>x.mov).map(x=>x.mov));
    for(const f of occ){const monto=vigenteEn(r,f).monto;const cu=cubreEn(r,f);
      // cobro cubierto por un pago conjunto u omitido: sobra cualquier otro pago de este recurrente anotado para ese cobro
      if(cu){const X=S.mov.filter(m=>m.recId===r.id&&!fijos.has(m.id)&&!usados.has(m.id)&&Math.abs(diasEntre(m.fecha,f))<=tol&&esGastoR(m));if(!X.length)continue;
        const P=cu.mov?S.mov.find(m=>m.id===cu.mov):null;const L=[...(P?[P]:[]),...X];const ids=L.map(m=>m.id).sort();if(ok.has(ids.join("|")))continue;X.forEach(m=>usados.add(m.id));out.push({r,f,monto,L,cubierto:cu});continue}
      const L=S.mov.filter(m=>!usados.has(m.id)&&!fijos.has(m.id)&&Math.abs(diasEntre(m.fecha,f))<=tol&&esGastoR(m)&&(m.recId===r.id||(monto>0&&!m.recId&&(Math.abs(m.valor-monto)<=Math.max(1000,monto*0.03)&&coincideTexto(r,m)||Math.abs(m.valor-monto)<=Math.max(50,monto*0.005))))
        &&(!(monto>0)||Math.abs(m.valor-monto)<=Math.max(1000,monto*0.2)));
      if(L.length<2)continue;const ids=L.map(m=>m.id).sort();if(ok.has(ids.join("|")))continue;
      // hay pago en partes que suma el valor: no es duplicado
      if(monto>0&&Math.abs(L.reduce((a,m)=>a+m.valor,0)-monto)<=Math.max(1000,monto*0.03))continue;
      L.forEach(m=>usados.add(m.id));out.push({r,f,monto,L:L.sort((a,b)=>a.fecha.localeCompare(b.fecha))})}}
  return out}
const origenTxt=m=>m.origen==="recurrente"?"anotado solo (recurrente)":/Ya se cobró/.test(m.nota||"")?"«✔ Ya se cobró»":m.nota==="Pago de recurrente"?"«Anotar un pago»":m.origen==="notificacion"?"aviso del banco (SMS)":m.origen==="correo"?"correo":m.origen==="manual"?"anotado a mano":m.origen?String(m.origen):"extracto";
function tarjetaDups(){const D=dupsRec();if(!D.length)return"";
  return`<div class="card alerta" id="dupCard"><h2>⚠️ Posibles cobros duplicados (${D.length})</h2><p class="small">El mismo cobro recurrente aparece pagado más de una vez en el mismo periodo. Borra el que sobra (queda en la Papelera) o marca «No es duplicado».</p>
   ${D.map((g,i)=>`<div class="card" style="margin:6px 0"><b>🔁 ${esc(g.r.nombre)}</b> <span class="small muted">cobro del ${esc(fechaCorta(g.f))}${g.monto?" · esperado "+fmt(g.monto):""}</span>${g.cubierto?`<div class="small warn">${g.cubierto.omit?"Marcaste que este cobro no se hace":"Este cobro ya está cubierto por el pago conjunto"}: lo demás anotado para ese mes sobra.</div>`:""}
     ${g.L.map(m=>`<div class="filters" style="align-items:center;justify-content:space-between;border-top:1px solid var(--line,#ddd);padding-top:4px"><span class="small"><b>${esc(fechaCorta(m.fecha))} ${m.fecha.slice(0,4)}</b> · ${esc(m.estab||m.desc||"")} · ${esc(m.cuenta)} · <b>${fmt(m.valor)}</b><br><span class="muted">${esc(origenTxt(m))}${m.adjuntos&&m.adjuntos.length?" · 📎":""}</span></span>
       <span><button class="b s" data-dupv="${esc(m.id)}">Ver</button> <button class="b s" data-dupb="${esc(m.id)}">🗑 Borrar este</button></span></div>`).join("")}
     <div style="text-align:right"><button class="b s" data-dupok="${i}">No es duplicado</button></div></div>`).join("")}</div>`}
function bindDups(){const D=dupsRec();
  document.querySelectorAll("[data-dupv]").forEach(b=>b.onclick=()=>editar(b.dataset.dupv));
  document.querySelectorAll("[data-dupb]").forEach(b=>b.onclick=()=>{const id=b.dataset.dupb,g=D.find(x=>x.L.some(m=>m.id===id)),otro=g&&g.L.find(m=>m.id!==id);
    // las garantías y vínculos del que se borra pasan al que queda
    if(otro&&typeof pasarLigasMov==="function")pasarLigasMov(id,otro.id);borrarConPapelera("mov",id);render()});
  document.querySelectorAll("[data-dupok]").forEach(b=>b.onclick=()=>{const g=D[+b.dataset.dupok];if(!g)return;(S.dupOk=S.dupOk||[]).push(g.L.map(m=>m.id).sort().join("|"));changed();render()})}
// encabezado de día en la lista de movimientos
function encDia(L,i,cols){const m=L[i],p=L[i-1];if(!m||(p&&p.fecha===m.fecha)||(!F.dia&&!F.sem&&!F.mes))return"";
  const g=L.filter(x=>x.fecha===m.fecha).reduce((a,x)=>a+calc(x).gasto,0),t=`<b>${esc(fechaCorta(m.fecha))}</b>${m.fecha.slice(0,4)!==hoyISO().slice(0,4)?" "+m.fecha.slice(0,4):""}${m.fecha===hoyISO()?" · hoy":""}${g?` · gasto ${fmt(g)}`:""}`;
  return cols?`<tr class="dhead"><td colspan="${cols}" class="small" style="background:var(--bg2,#f3f3f3)">${t}</td></tr>`:`<div class="small dhead" style="padding:6px 4px 2px;opacity:.85">${t}</div>`}
window.addEventListener("load",()=>{const v0=vMov;vMov=function(){v0();try{const h=tarjetaDups();if(h){$("#view").insertAdjacentHTML("afterbegin",h);bindDups()}}catch(e){console.warn(e)}}});

// 💳 Pagué varios juntos: un solo pago para varios cobros (atrasados con intereses, o por adelantado / de una vez). Nunca anota un movimiento por cobro.
function pagoJuntoRec(rid){const r0=(S.rec||[]).find(x=>x.id===rid);if(!r0)return;const r=r0,hoy=hoyISO(),tol=tolRec(r);
  const desde=[r.inicio,restarDias(hoy,1100)].sort()[1],hasta=[r.fin||"9999-12-31",restarDias(hoy,-740)].sort()[0];
  const E=estadoRecDesde(r,desde,hasta).filter(x=>x.est!=="omitido").slice(-80);if(!E.length)return aviso("Este recurrente no tiene cobros en ese rango.");
  const etq=x=>x.pago?(cubreEn(r,x.fecha)?"ya en un pago conjunto":`pagado ${fechaCorta(x.pago.fecha)} · ${fmt(x.pago.valor)}`):ESTR[x.est][0];
  const v=vigenteEn(r,hoy);
  dlg("💳 Pagué varios juntos · "+r.nombre,`<p class="small">Marca los cobros que cubre <b>un solo pago</b>: meses atrasados que pagaste juntos (con intereses o mora) o cobros que pagaste por adelantado o de una vez. Queda un solo movimiento.</p>
   <div class="filters"><button class="b s" type="button" id="rpjPend">Solo los pendientes</button><button class="b s" type="button" id="rpjFut">+ todos los que faltan</button><button class="b s" type="button" id="rpjNada">Ninguno</button></div>
   <div id="rpjL" style="max-height:38vh;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:4px 8px;margin:6px 0">${E.map((x,i)=>`<label style="display:flex;gap:8px;align-items:center;color:var(--ink);padding:3px 0"><input type="checkbox" data-rpj="${i}" ${!x.pago&&x.fecha<=hoy?"checked":""}> <b style="white-space:nowrap">${esc(x.fecha)}</b> <span class="small muted">${x.monto?fmt(x.monto):"variable"} · ${esc(etq(x))}</span></label>`).join("")}</div>
   <div class="grid2"><div><label>Valor total pagado</label><input id="rpjV" inputmode="decimal" style="width:100%"></div><div><label>Fecha del pago</label><input id="rpjF" type="date" value="${hoy}" style="width:100%"></div>
   <div><label>Cuenta</label><input id="rpjC" list="rpjCL" value="${esc(v.cuenta)}" style="width:100%"><datalist id="rpjCL">${S.cuentas.map(c=>`<option>${esc(c)}</option>`).join("")}</datalist></div><div><label>Nota (opcional)</label><input id="rpjN" style="width:100%"></div></div>
   <div id="rpjR" class="small" style="margin-top:6px"></div>`,[["Cancelar","",()=>cerrar()],["Aplicar","p",()=>aplicar()]]);
  let tocado=false;const sel=()=>E.filter((x,i)=>$(`#rpjL [data-rpj="${i}"]`).checked);
  const resumen=()=>{const L=sel(),esp=L.reduce((a,x)=>a+(+x.monto||0),0);if(!tocado)$("#rpjV").value=esp?String(Math.round(esp)):"";const tot=parseNum(String($("#rpjV").value||"").replace(/\.(?=\d{3}(\D|$))/g,""))||0,d=tot-esp;
    $("#rpjR").innerHTML=L.length?`${L.length} cobro${L.length>1?"s":""} · esperado ${fmt(esp)}${tot?` · pagas ${fmt(tot)}`:""}${tot&&esp&&Math.abs(d)>=1?` · <b>${d>0?"+"+fmt(d)+" de intereses o mora":fmt(-d)+" de descuento"}</b>`:""}`:"Marca al menos un cobro."};
  $("#rpjL").addEventListener("change",resumen);$("#rpjV").addEventListener("input",()=>{tocado=true;resumen()});
  $("#rpjPend").onclick=()=>{E.forEach((x,i)=>$(`#rpjL [data-rpj="${i}"]`).checked=!x.pago&&x.fecha<=hoy);resumen()};
  $("#rpjFut").onclick=()=>{E.forEach((x,i)=>{if(!x.pago||x.fecha>hoy)$(`#rpjL [data-rpj="${i}"]`).checked=true});resumen()};
  $("#rpjNada").onclick=()=>{E.forEach((x,i)=>$(`#rpjL [data-rpj="${i}"]`).checked=false);resumen()};resumen();
  async function aplicar(){const L=sel();if(!L.length)return aviso("Marca al menos un cobro.");const tot=parseNum(String($("#rpjV").value||"").replace(/\.(?=\d{3}(\D|$))/g,""))||0;if(!(tot>0))return aviso("Escribe el valor total pagado.");
    const fecha=$("#rpjF").value;if(!/^\d{4}-\d{2}-\d{2}$/.test(fecha))return aviso("Pon la fecha del pago.");const cuenta=$("#rpjC").value.trim()||v.cuenta,nota=$("#rpjN").value.trim(),esp=L.reduce((a,x)=>a+(+x.monto||0),0);
    // ¿ya está anotado (extracto, SMS, a mano)? mismo valor ±3 %, fecha cerca, no usado por otro recurrente
    const ocup=new Set();for(const q of S.rec||[])if(q.id!==r.id)for(const y of estadoRec(q))if(y.pago)(y.pago.partes||[y.pago]).forEach(m=>ocup.add(m.id));
    const C=S.mov.filter(m=>!ocup.has(m.id)&&(!m.recId||m.recId===r.id)&&Math.abs(diasEntre(m.fecha,fecha))<=15&&Math.abs(m.valor-tot)<=Math.max(1000,tot*0.03)&&esGastoR(m)).sort((a,b)=>Math.abs(diasEntre(a.fecha,fecha))-Math.abs(diasEntre(b.fecha,fecha))).slice(0,5);
    let usar=null;if(C.length){usar=await new Promise(res=>{let val=null;dlg("¿Ya está anotado este pago?",`<p>Encontré ${C.length>1?"estos movimientos":"este movimiento"} con ese valor. Si es el mismo pago, lo uso y no se anota otro.</p>${C.map(m=>`<label class="card" style="display:flex;gap:8px;align-items:center;color:var(--ink);margin:4px 0"><input type="radio" name="rpjU" value="${esc(m.id)}"> <span><b>${esc(fechaCorta(m.fecha))} ${m.fecha.slice(0,4)}</b> · ${esc(m.estab||m.desc||m.concepto||"")} · ${esc(m.cuenta)} · <b>${fmt(m.valor)}</b></span></label>`).join("")}`,
        [["No, anotar uno nuevo","",()=>{val="nuevo";cerrar()}],["Usar el marcado","p",()=>{const x=document.querySelector("#dlgB input[name=rpjU]:checked");if(!x)return aviso("Marca uno o toca «anotar uno nuevo».");val=x.value;cerrar()}]]);$("#dlg").addEventListener("close",()=>res(val),{once:true})});if(!usar)return;if(usar==="nuevo")usar=null}
    const ahora=new Date().toISOString();let m;
    if(usar){m=S.mov.find(y=>y.id===usar);m.recId=r.id;if(!m.concepto)m.concepto=r.nombre;m.editado=ahora}
    else{const extra=tot-esp;m={id:uid(),fecha,cuenta,desc:"",estab:r.comercio||r.nombre,concepto:r.nombre,categoria:r.categoria||"",tipo:tipoParaCuenta(cuenta,"Gasto débito"),valor:tot,origen:"manual",conciliacion:"",revisar:"",
      nota:[`Pago de ${L.length} cobros (${L[0].fecha} a ${L[L.length-1].fecha})`,esp&&extra>=1?`incluye ${fmt(extra)} de intereses o mora`:"",nota].filter(Boolean).join(" · "),adjuntos:[],recId:r.id,editado:ahora};S.mov.push(m);if(cuenta&&!S.cuentas.includes(cuenta))S.cuentas.push(cuenta)}
    const fs=new Set(L.map(x=>x.fecha));r.cubre=normCubre([...(r.cubre||[]).filter(c=>!fs.has(c.f)),...L.map(x=>({f:x.fecha,mov:m.id}))]);r.editado=ahora;
    // lo que se anotó aparte para esos cobros (p. ej. cuotas anotadas solas) sobra: se ofrece mandarlo a la Papelera
    const X=S.mov.filter(y=>y.id!==m.id&&y.recId===r.id&&L.some(x=>Math.abs(diasEntre(y.fecha,x.fecha))<=tol)&&esGastoR(y));
    changed();cerrar();
    if(X.length&&confirm(`Ya había ${X.length} pago${X.length>1?"s":""} de «${r.nombre}» anotado${X.length>1?"s":""} para esos cobros (${fmt(X.reduce((a,y)=>a+y.valor,0))}):\n\n${X.slice(0,12).map(y=>`· ${y.fecha} · ${fmt(y.valor)} · ${origenTxt(y)}`).join("\n")}${X.length>12?"\n…":""}\n\nCon el pago conjunto sobran. ¿Mandarlos a la Papelera? (Se pueden recuperar.)`)){X.forEach(y=>borrarConPapelera("mov",y.id))}
    render();aviso(`✓ ${L.length} cobro${L.length>1?"s":""} de ${r.nombre} cubierto${L.length>1?"s":""} con un pago de ${fmt(m.valor)}`);editarR(r.id)}}
