"use strict";
// =====================================================================================================
// Memphis · 🔁 SUSCRIPCIONES (software, streaming, nube…). Se apoyan en los Recurrentes de tipo «Suscripción», sin campos nuevos:
//  · auto=true → se renueva sola (cobran solos); auto=false → hay que volver a pagar o se pierde el servicio.
//  · Prueba gratis: una entrada del historial con valor 0 y nota «🎁 Prueba gratis» hasta el día antes del primer cobro (inicio).
//  · Cancelada: fin = último día con servicio y la nota «Cancelada el …»; un cobro después de esa fecha se señala.
//  · Al anotar un gasto de software o de un servicio conocido, pregunta «¿Es una suscripción?» y la crea ligada al pago.
//  · Tarjeta «Mis suscripciones» en Recurrentes: costo al mes y al año, próximas renovaciones, subidas de precio, en dólares,
//    canceladas, cobros después de cancelar y posibles suscripciones que no están anotadas.
// =====================================================================================================
const SUSC={no:"memphisSuscNo"};
const SUSC_RX=/netflix|spotify|apple|icloud|itunes|dropbox|google ?one|youtube|disney|prime video|amazon prime|hbo|\bmax\b|microsoft|office ?365|xbox|adobe|chatgpt|openai|anthropic|claude|notion|canva|proton|wemod|playstation|nintendo|deezer|paramount|crunchyroll|duolingo|evernote|1password|bitwarden|nordvpn|expressvpn|zoom|github|patreon|audible|kindle|crunchy/i;
const SUSC_CAT=/software|tecnolog|suscrip|streaming|\bapps?\b|nube|entreten/i;
const esSusc=r=>r&&r.tipo==="Suscripción";
const PRUEBA_RX=/^🎁 Prueba gratis/;
function pruebaDe(r){return(r.historial||[]).find(h=>h&&h.monto===0&&PRUEBA_RX.test(h.nota||""))||null}
function enPrueba(r){const p=pruebaDe(r);return!!(p&&(!p.hasta||p.hasta>=hoyISO())&&r.inicio>=hoyISO())}
const canceladaS=r=>!!(r.fin&&/Cancelada el \d{4}-\d{2}-\d{2}/.test(r.nota||""));
function suscActiva(r){return esSusc(r)&&r.activo!==false&&(!r.fin||r.fin>=hoyISO())}
function mensualDe(r){const m=(vigenteEn(r,hoyISO())||{}).monto||r.monto||0,c=Math.max(1,+r.cada||1);return r.unidad==="anios"?m/(12*c):r.unidad==="semanas"?m*52/12/c:r.unidad==="dias"?m*30/c:m/c}
function proxCobro(r){const L=ocurrencias(r,hoyISO(),masDias(hoyISO(),800));return L[0]||""}
const noSusc=()=>{try{return new Set(JSON.parse(localStorage.getItem(SUSC.no)||"[]"))}catch(e){return new Set()}};
function noSuscAdd(k){const s=noSusc();s.add(k);try{localStorage.setItem(SUSC.no,JSON.stringify([...s].slice(-300)))}catch(e){}}
const claveComS=m=>normTxt(String(m.estab||m.desc||m.concepto||"")).replace(/[^a-zñ ]+/g," ").replace(/\s+/g," ").trim().split(" ").slice(0,3).join(" ");
function yaTieneRec(m){if(m.recId&&(S.rec||[]).some(r=>r.id===m.recId))return true;return(S.rec||[]).some(r=>r.activo!==false&&coincideTexto(r,m))}
function pareceSusc(m){if(!m||yaTieneRec(m)||!(calc(m).gasto>0))return false;return SUSC_CAT.test(m.categoria||"")||SUSC_RX.test([m.estab,m.desc,m.concepto].join(" "))}
// texto de los avisos de una suscripción (notificaciones y Telegram)
function textoAvisoSusc(r,f,n,cuando,v,fechaB){const val=v?" · "+fmt(v):"";
  if(enPrueba(r)&&f===r.inicio)return n?`🎁 Termina la prueba gratis de ${r.nombre} ${cuando} (${fechaB}): si no te convence, cancélala; si no, te cobran${val}`:`🎁 Hoy termina la prueba gratis de ${r.nombre}${val}`;
  if(r.auto)return n?`🔁 ${r.nombre} se renueva sola ${cuando} (${fechaB})${val}. Si ya no la quieres, cancélala antes`:`🔁 Hoy se renueva ${r.nombre}${val}`;
  return n?`💳 ${r.nombre} vence ${cuando} (${fechaB})${val}: paga para no quedarte sin el servicio`:`💳 Hoy vence ${r.nombre}${val}: paga para no quedarte sin el servicio`}
// ---------------------------------------------------------------- crear una suscripción (desde un gasto o de cero)
function suscDlg(m,pre){pre=pre||{};const h=hoyISO(),anual=/anual|año|year/i.test([m&&m.concepto,m&&m.desc,m&&m.nota].join(" "));
  const per0=pre.per||(anual?"anual":"mensual"),f0=m?m.fecha:h,prox0=sumarPeriodo(f0,1,per0==="anual"?"anios":"meses"),nom=pre.nombre||(m&&(m.estab||m.concepto||m.desc))||"";
  dlg("🔁 ¿Es una suscripción?",`<p class="small muted" style="margin-top:0">Así Memphis te avisa antes de que se renueve o se venza${m?" y queda ligada a este pago":""}.</p>
   <label>Nombre</label><input id="suN" value="${esc(nom)}" style="width:100%">
   <label>¿Qué pasa al terminar el periodo?</label><div class="opc" id="suT">
    <button type="button" class="b s ${pre.tipo==="manual"||pre.tipo==="prueba"?"":"on"}" data-t="auto">🔁 Se renueva sola</button><button type="button" class="b s ${pre.tipo==="manual"?"on":""}" data-t="manual">💳 Hay que volver a pagar</button><button type="button" class="b s ${pre.tipo==="prueba"?"on":""}" data-t="prueba">🎁 Es una prueba gratis</button></div>
   <div class="grid2"><div><label>Plan</label><select id="suP" style="width:100%"><option value="mensual" ${per0==="mensual"?"selected":""}>Mensual</option><option value="anual" ${per0==="anual"?"selected":""}>Anual</option><option value="trimestral">Cada 3 meses</option><option value="semestral">Cada 6 meses</option></select></div>
    <div><label>Valor de cada cobro</label><input id="suV" inputmode="decimal" value="${m?Math.round(m.valor):""}" style="width:100%"></div>
    <div id="suPrB" hidden><label>Prueba gratis hasta</label><input id="suPr" type="date" value="${masDias(h,7)}" style="width:100%"></div>
    <div><label id="suFL">Próxima renovación</label><input id="suF" type="date" value="${prox0}" style="width:100%"></div>
    <div><label>Avisarme días antes</label><input id="suA" type="number" min="0" max="60" value="${per0==="anual"?7:3}" style="width:100%"></div>
    <div><label>Cuenta</label><input id="suC" list="suCL" value="${esc((m&&m.cuenta)||S.cuentas[0]||"")}" style="width:100%"><datalist id="suCL">${S.cuentas.map(c=>`<option>${esc(c)}</option>`).join("")}</datalist></div></div>
   ${m&&m.div?`<p class="small muted">💱 Se cobra en ${esc(m.div.mon||"otra moneda")}: el valor en pesos puede cambiar con la tasa.</p>`:""}`,
   [["No es suscripción","",()=>{if(m)noSuscAdd("m:"+m.id);cerrar()}],["Crear","p",()=>crear()]]);
  let tipo=pre.tipo||"auto";const pinta=()=>{document.querySelectorAll("#suT [data-t]").forEach(b=>b.classList.toggle("on",b.dataset.t===tipo));$("#suPrB").hidden=tipo!=="prueba";$("#suFL").textContent=tipo==="prueba"?"Primer cobro":tipo==="manual"?"Vence (hay que pagar)":"Próxima renovación"};
  document.querySelectorAll("#suT [data-t]").forEach(b=>b.onclick=()=>{tipo=b.dataset.t;if(tipo==="prueba"){$("#suF").value=$("#suPr").value;$("#suV").value=$("#suV").value||""}pinta()});
  $("#suPr").onchange=()=>{if(tipo==="prueba")$("#suF").value=$("#suPr").value};
  $("#suP").onchange=()=>{const p=$("#suP").value;if(m&&tipo!=="prueba")$("#suF").value=sumarPeriodo(m.fecha,p==="anual"?12:p==="semestral"?6:p==="trimestral"?3:1,"meses");$("#suA").value=p==="anual"?7:3};pinta();
  function crear(){const nombre=$("#suN").value.trim();if(!nombre)return aviso("Escribe el nombre");const valor=parseNum(String($("#suV").value||"").replace(/\.(?=\d{3}(\D|$))/g,""))||0;
    const p=$("#suP").value,cada=p==="anual"?1:p==="semestral"?6:p==="trimestral"?3:1,unidad=p==="anual"?"anios":"meses",prox=$("#suF").value,ah=new Date().toISOString();if(!/^\d{4}-\d{2}-\d{2}$/.test(prox))return aviso("Pon la fecha");
    let inicio=prox,historial=[];if(tipo==="prueba"){const fp=$("#suPr").value||prox;inicio=fp;historial=[{desde:(m&&m.fecha<fp?m.fecha:h),hasta:masDias(fp,-1),monto:0,cuenta:"",nota:"🎁 Prueba gratis"}]}
    else if(m)inicio=m.fecha; // el pago anotado es el primer cobro; las renovaciones siguen desde ahí
    const r={id:uid(),nombre:nombre.slice(0,120),monto:valor,cada,unidad,inicio,cuenta:$("#suC").value.trim()||S.cuentas[0]||"",auto:tipo!=="manual",activo:true,avisar:Math.max(0,Math.min(60,+$("#suA").value||0)),fin:"",tipo:"Suscripción",
      categoria:(m&&m.categoria)||"",comercio:(m&&m.estab)||nombre,patron:"",nota:tipo==="prueba"?`🎁 Prueba gratis hasta ${$("#suPr").value}`:"",autoRegistro:false,historial,editado:ah};
    if(m&&m.div)r.div=structuredClone(m.div);
    // si se anotó con otra fecha de renovación que no cuadra con el plan, se respeta la fecha elegida
    if(m&&tipo!=="prueba"&&prox!==sumarPeriodo(m.fecha,cada,unidad))r.inicio=prox;
    S.rec.push(r);if(m&&tipo!=="prueba"){const x=S.mov.find(y=>y.id===m.id);if(x){x.recId=r.id;x.editado=ah}}changed();cerrar();render();
    aviso(tipo==="prueba"?`🎁 Te aviso antes de que termine la prueba de ${nombre}`:tipo==="manual"?`💳 Te aviso antes de que venza ${nombre}`:`🔁 Te aviso antes de que se renueve ${nombre}`)}}
// ---------------------------------------------------------------- cancelar sin perder el rastro
function suscCancelar(id){const r=(S.rec||[]).find(x=>x.id===id);if(!r)return;const px=proxCobro(r),hasta=px?masDias(px,-1):hoyISO();
  dlg("Cancelar "+r.nombre,`<p class="small">Desde esa fecha Memphis no espera más cobros${r.auto?" (recuerda cancelarla también en el servicio, si no lo has hecho)":""}. Si igual llega un cobro, te lo señalo.</p>
   <label>¿Hasta cuándo sigue activa?</label><input id="scH" type="date" value="${hasta<hoyISO()?hoyISO():hasta}" style="width:100%">`,[["Volver","",cerrar],["Cancelar suscripción","p",()=>{const f=$("#scH").value;if(!/^\d{4}-\d{2}-\d{2}$/.test(f))return;
    r.fin=f;r.activo=f>=hoyISO();r.nota=[String(r.nota||"").replace(/\s*·?\s*Cancelada el \d{4}-\d{2}-\d{2}[^·]*/g,""),`Cancelada el ${hoyISO()} (activa hasta ${f})`].filter(Boolean).join(" · ");r.editado=new Date().toISOString();changed();cerrar();render();aviso(`Cancelada: sigue activa hasta el ${fechaCorta(f)}`)}]])}
// ---------------------------------------------------------------- análisis para la tarjeta
function cobrosTrasCancelar(){const out=[];for(const r of (S.rec||[]).filter(canceladaS)){for(const m of S.mov){if(m.fecha>r.fin&&m.fecha<=masDias(r.fin,120)&&calc(m).gasto>0&&(m.recId===r.id||coincideTexto(r,m)))out.push({r,m})}}return out}
function subidasPrecio(){const out=[],h=hoyISO();for(const r of (S.rec||[]).filter(suscActiva)){const H=(r.historial||[]).filter(x=>x.monto>0&&!x.hasta).sort((a,b)=>a.desde.localeCompare(b.desde));
    const ult=H[H.length-1];if(ult&&ult.desde>=masDias(h,-120)){const ant=H.length>1?H[H.length-2].monto:null;if(ant&&ult.monto>ant*1.01){out.push({r,de:ant,a:ult.monto});continue}}
    const P=S.mov.filter(m=>m.recId===r.id&&m.fecha>=masDias(h,-60)).sort((a,b)=>b.fecha.localeCompare(a.fecha))[0];if(P&&r.monto>0&&P.valor>r.monto*1.05&&!r.div)out.push({r,de:r.monto,a:P.valor})}return out}
function posiblesSusc(){const h=hoyISO(),desde=masDias(h,-400),G=new Map(),no=noSusc();
  for(const m of S.mov){if(m.fecha<desde||!(calc(m).gasto>0)||m.recId)continue;const k=claveComS(m);if(k.length<3)continue;if(!G.has(k))G.set(k,[]);G.get(k).push(m)}
  const out=[];for(const [k,L] of G){if(no.has("k:"+k))continue;L.sort((a,b)=>a.fecha.localeCompare(b.fecha));const ult=L[L.length-1];if(yaTieneRec(ult))continue;
    const meses=new Set(L.map(m=>m.fecha.slice(0,7)));const vals=L.map(m=>m.valor).sort((a,b)=>a-b),med=vals[Math.floor(vals.length/2)];if(!(med>0))continue;
    const parecido=L.filter(m=>Math.abs(m.valor-med)<=med*0.2).length/L.length;
    const gaps=L.slice(1).map((m,i)=>(new Date(m.fecha)-new Date(L[i].fecha))/864e5),gm=gaps.length?gaps.slice().sort((a,b)=>a-b)[Math.floor(gaps.length/2)]:0;
    const mensual=meses.size>=3&&L.length<=meses.size+1&&gm>=25&&gm<=35,anual=L.length>=2&&gm>=330&&gm<=400;
    if((mensual||anual)&&parecido>=0.8&&ult.fecha>=masDias(h,anual?-400:-45))out.push({k,m:ult,n:L.length,per:anual?"anual":"mensual",val:med})}
  return out.sort((a,b)=>b.val-a.val).slice(0,8)}
// ---------------------------------------------------------------- tarjeta «Mis suscripciones»
function tarjetaSusc(){const h=hoyISO(),A=(S.rec||[]).filter(suscActiva),mes=A.reduce((s,r)=>s+mensualDe(r),0);
  const prox=[];for(const r of A){for(const f of ocurrencias(r,h,masDias(h,30)))prox.push({r,f})}prox.sort((a,b)=>a.f.localeCompare(b.f));
  const ico=(r,f)=>enPrueba(r)&&f===r.inicio?"🎁":r.auto?"🔁":"💳",que=(r,f)=>enPrueba(r)&&f===r.inicio?"termina la prueba":r.auto?"se renueva sola":"vence: hay que pagar";
  const sub=subidasPrecio(),usd=A.filter(r=>r.div),canc=(S.rec||[]).filter(r=>canceladaS(r)&&r.fin>=h),tras=cobrosTrasCancelar(),pos=posiblesSusc();
  if(!A.length&&!pos.length&&!tras.length)return"";
  return`<details class="card" id="suscCard" open><summary><h2 style="display:inline;margin:0">🔁 Mis suscripciones</h2> <span class="small muted">${A.length} activas · ${fmt(Math.round(mes))} al mes · ${fmt(Math.round(mes*12))} al año</span></summary>
   ${tras.length?`<div class="small warn" style="margin:6px 0">⚠️ Cobros después de cancelar: ${tras.map(({r,m})=>`<b>${esc(r.nombre)}</b> ${esc(fechaCorta(m.fecha))} · ${fmt(m.valor)} <a href="#" data-sumov="${esc(m.id)}">ver</a>`).join(" · ")}. Revisa con el servicio o tu banco.</div>`:""}
   <div style="margin-top:6px"><b class="small">Próximos 30 días</b>${prox.length?prox.slice(0,12).map(({r,f})=>{const v=(vigenteEn(r,f)||{}).monto||0;return`<div class="ent small" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span>${ico(r,f)}</span><span><b>${esc(fechaCorta(f))}</b> · ${esc(r.nombre)} · ${esc(que(r,f))}${v?" · "+fmt(v):""}${r.div?` <span class="chip">💱 ${esc(r.div.mon||"USD")}</span>`:""}</span><span class="sp"></span><button class="b s" data-susv="${esc(r.id)}">Ver</button><button class="b s" data-susc="${esc(r.id)}">Cancelar…</button></div>`}).join(""):'<p class="small muted" style="margin:2px 0">Nada se renueva ni se vence en los próximos 30 días.</p>'}</div>
   ${sub.length?`<div class="small" style="margin-top:6px">📈 Subieron de precio: ${sub.map(x=>`<b>${esc(x.r.nombre)}</b> ${fmt(x.de)} → ${fmt(x.a)}`).join(" · ")}</div>`:""}
   ${usd.length?`<div class="small muted" style="margin-top:4px">💱 En dólares u otra moneda (el valor en pesos cambia con la tasa): ${usd.map(r=>esc(r.nombre)).join(", ")}</div>`:""}
   ${canc.length?`<div class="small muted" style="margin-top:4px">🚫 Canceladas, siguen activas hasta: ${canc.map(r=>`${esc(r.nombre)} (${esc(fechaCorta(r.fin))})`).join(", ")}</div>`:""}
   ${pos.length?`<div style="margin-top:8px"><b class="small">¿Son suscripciones? (se repiten en tus gastos y no están anotadas)</b>${pos.map(x=>`<div class="ent small" style="display:flex;gap:6px;align-items:center;flex-wrap:wrap"><span>🔎 <b>${esc(x.m.estab||x.m.desc||x.m.concepto)}</b> · ${x.n} cobros · ~${fmt(Math.round(x.val))} ${x.per==="anual"?"al año":"al mes"}</span><span class="sp"></span><button class="b s p" data-suspos="${esc(x.m.id)}" data-per="${x.per}">Anotar</button><button class="b s" data-susno="${esc(x.k)}">No es</button></div>`).join("")}</div>`:""}
   <div class="filters" style="margin-top:8px"><button class="b s" id="suNueva">＋ Suscripción</button></div></details>`}
window.addEventListener("load",()=>{
  const vr=window.vRec;if(typeof vr==="function")window.vRec=function(){const h=vr.apply(this,arguments);try{const v=$("#view");if(v&&!$("#suscCard")){const t=tarjetaSusc();if(t)v.insertAdjacentHTML("afterbegin",t)}}catch(e){console.warn(e)}return h};
  document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("[data-susv],[data-susc],[data-suspos],[data-susno],[data-sumov],#suNueva");if(!t)return;ev.preventDefault();
    if(t.id==="suNueva")return suscDlg(null,{});
    if(t.dataset.susv)return editarR(t.dataset.susv);if(t.dataset.susc)return suscCancelar(t.dataset.susc);
    if(t.dataset.sumov)return editar(t.dataset.sumov);
    if(t.dataset.susno){noSuscAdd("k:"+t.dataset.susno);render();return}
    if(t.dataset.suspos){const m=S.mov.find(x=>x.id===t.dataset.suspos);if(m)suscDlg(m,{per:t.dataset.per})}});
  // al guardar un gasto nuevo que parece software o un servicio conocido: «¿Es una suscripción?»
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#dlgF button.p");if(!b||!$("#eV")||!$("#eE"))return;const antes=new Set(S.mov.map(m=>m.id));
    setTimeout(()=>{const nuevo=S.mov.find(m=>!antes.has(m.id));if(!nuevo||!pareceSusc(nuevo)||noSusc().has("m:"+nuevo.id))return;ofrecerSusc(nuevo)},500)},true);
});
function ofrecerSusc(m){let t=document.getElementById("suOf");if(t)t.remove();t=document.createElement("div");t.id="suOf";t.className="toast";t.setAttribute("role","status");
  t.style.cssText="position:fixed;left:50%;bottom:calc(76px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9998;display:flex;gap:8px;align-items:center;flex-wrap:wrap;max-width:min(94vw,520px);background:var(--card);color:var(--ink);border:1px solid var(--line);padding:10px 12px;border-radius:12px;box-shadow:0 6px 20px rgba(0,0,0,.2)";
  t.innerHTML=`<span>🔁 ¿<b>${esc(m.estab||m.concepto||"Este gasto")}</b> es una suscripción?</span><button class="b s p" type="button" id="suOfS">Sí</button><button class="b s" type="button" id="suOfN">No</button>`;document.body.appendChild(t);
  const fuera=setTimeout(()=>t.remove(),15000);$("#suOfS").onclick=()=>{clearTimeout(fuera);t.remove();suscDlg(m,{})};$("#suOfN").onclick=()=>{clearTimeout(fuera);t.remove();noSuscAdd("m:"+m.id)}}
