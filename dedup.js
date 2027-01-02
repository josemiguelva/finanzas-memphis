"use strict";
// ================================================================ 🧬 DUPLICADOS Y TRIPLICADOS (ene 2027)
// Detecta el mismo cobro anotado varias veces: a mano, por SMS/notificación del banco y en el extracto (PDF/CSV).
// Reglas (deterministas; nada se fusiona sin que lo confirmes):
//  · Misma dirección (entrada/salida), monto dentro de la tolerancia de Ajustes (S.ventana.tolerancia) y fecha dentro
//    de la ventana de la cuenta (banco/tarjeta; SMS: ±1 día).
//  · «Exacta»: ±1 día, mismo monto (±1 peso) y comercio parecido.  «Probable»: dentro de la ventana; si el texto no se
//    parece y hay más de 2 días, queda «dudosa» y por defecto NO se une.
//  · «Recurrente»: mismo comercio y monto pero a ~1 mes (25–35 días) o ~1 año, o ligado a un recurrente: es otro cobro
//    legítimo y se anota como nuevo.
//  · Grupos (triplicados): a cada fila se le une como máximo UN movimiento por origen (manual, SMS, extracto), para no
//    encadenar dos compras reales iguales del mismo día en una sola.
// Sin campos nuevos: el origen se deduce de m.origen (manual/recurrente/notificacion/buzon/importado).
const DUP_PRIO={extracto:3,sms:2,manual:1,recurrente:1};
const DUP_NOM={extracto:"PDF/CSV",sms:"SMS",manual:"Manual",recurrente:"Recurrente"};
const DUP_VACIAS=new Set("compra compras pago pagos pagaste compraste transf transferencia transferiste pse pos debito credito automatico aut ref no nro tarjeta cuenta desde bancolombia nequi davivienda daviplata bbva banco colpatria scotiabank falabella nu lulo con tu en de del la el los las por para a y".split(" "));
function normComercio(m){const t=[m.estab,m.desc,m.concepto].filter(Boolean).join(" ");
  return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9ñ ]+/g," ").split(/\s+/).filter(w=>w&&!DUP_VACIAS.has(w)&&!/^\d{1,4}$/.test(w)).join(" ")}
function fuenteMov(m){if(typeof FILAS_SMS!=="undefined"&&FILAS_SMS.has(m))return"sms";const o=m.origen||"";if(o==="notificacion"||o==="buzon")return"sms";if(o==="importado")return"extracto";if(o==="recurrente")return"recurrente";return"manual"}
function dirMov(m){const t=typeof tipoInfo==="function"?tipoInfo(m.tipo):{};return Math.sign(t.flujo||0)||Math.sign(-(t.dtc||0))||Math.sign((t.ingreso||0)-(t.gasto||0))||0}
function claveCanonMov(m){return[String(m.fecha||"").slice(0,10),dirMov(m)>0?"+":"-",Math.round(+m.valor||0),normComercio(m)].join("|")}
function diasDup(a,b){const d=s=>Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10));return Math.abs(d(a)-d(b))/864e5}
function textoParecidoDup(a,b){const A=normComercio(a),B=normComercio(b);if(!A||!B)return false;if(A===B)return true;if(A.length>=4&&B.length>=4&&(A.includes(B)||B.includes(A)))return true;
  if(typeof txtParecido==="function"&&txtParecido(A,B))return true;const sa=new Set(A.split(" ")),sb=new Set(B.split(" "));let i=0;for(const w of sa)if(sb.has(w))i++;return i/new Set([...sa,...sb]).size>=0.5}
function ventanaDup(a,b){const V=(S&&S.ventana)||{banco:3,tc:5,tolerancia:1};if(fuenteMov(a)==="sms"&&fuenteMov(b)==="sms")return 1;const tc=typeof isTC==="function"&&(isTC(a.cuenta)||isTC(b.cuenta));return Math.max(1,tc?V.tc:V.banco)}
// compara dos movimientos → null | {nivel:"exacta"|"probable"|"recurrente", dd, parecido, dudosa}
function compararMov(a,b){if(!a||!b||a===b||!a.fecha||!b.fecha)return null;const da=dirMov(a),db=dirMov(b);if(da&&db&&da!==db)return null;
  const tol=(((S&&S.ventana)||{}).tolerancia||1)/100,va=+a.valor||0,vb=+b.valor||0,dv=Math.abs(va-vb);const dd=diasDup(a.fecha,b.fecha),par=textoParecidoDup(a,b);
  const mismoMonto=dv<=1,cerca=dv<=Math.max(1,Math.max(va,vb)*tol);if(!cerca)return null;
  if(dd<=1&&mismoMonto&&par)return{nivel:"exacta",dd,parecido:true,dudosa:false};
  const w=fuenteMov(a)==="sms"||fuenteMov(b)==="sms"?1:ventanaDup(a,b);
  if(dd<=w)return{nivel:"probable",dd,parecido:par,dudosa:!(dd<=2||par)};
  const rec=(a.recId&&a.recId===b.recId)||(par&&mismoMonto&&((dd>=25&&dd<=35)||(dd>=6&&dd<=8)||(dd>=13&&dd<=16)||(dd>=350&&dd<=380)));
  return rec?{nivel:"recurrente",dd,parecido:par,dudosa:false}:null}
// para una fila que se va a importar: el mejor candidato por origen (manual, SMS, extracto) entre lo ya anotado
function candidatosDup(m,usados,L){L=L||S.mov||[];const best={};let rec=null;
  for(const x of L){if(usados&&usados.has(x.id)||x.tipo==="Rendimientos")continue;const c=compararMov(m,x);if(!c)continue;
    if(c.nivel==="recurrente"){if(!rec||c.dd<rec.c.dd)rec={x,c};continue}
    const f=fuenteMov(x);
    // dos filas de extracto solo son el mismo cobro si coinciden en día, monto y comercio normalizado (reimportar con otro formato)
    if(f==="extracto"&&fuenteMov(m)==="extracto"&&!(c.nivel==="exacta"&&normComercio(m)===normComercio(x)))continue;
    // un extracto ya unido con su anotación no vuelve a unirse, salvo coincidencia exacta
    if(f==="extracto"&&x.conciliacion==="conciliado"&&c.nivel!=="exacta")continue;
    const sc=(c.nivel==="exacta"?0:100)+c.dd*10+Math.abs((+x.valor||0)-(+m.valor||0))/Math.max(1,+m.valor||1)*100+(c.parecido?0:20);
    if(!best[f]||sc<best[f].sc)best[f]={x,c,sc}}
  const cons=Object.values(best).sort((a,b)=>a.sc-b.sc);
  return{cons,rec,nivel:cons.length?(cons.some(o=>o.c.nivel==="exacta")?"exacta":"probable"):rec?"recurrente":"",dudosa:cons.length?cons[0].c.dudosa:false}}
// posibles duplicados YA anotados (para «Por revisar»): pares manual/SMS/extracto del mismo cobro
function dupNoSon(){try{return new Set(JSON.parse(localStorage.getItem("memphisDupNoSon")||"[]"))}catch(e){return new Set()}}
function duplicadosAnotados(dias){dias=dias||120;const desde=masDias(hoyISO(),-dias),L=(S.mov||[]).filter(m=>m.fecha>=desde&&m.tipo!=="Rendimientos"),no=dupNoSon(),R=[],visto=new Set();
  const porV=new Map();for(const m of L){const k=Math.round(+m.valor||0);if(!porV.has(k))porV.set(k,[]);porV.get(k).push(m)}
  for(const m of L){if(visto.has(m.id))continue;const k=Math.round(+m.valor||0);const cand=[];for(const kk of [k-1,k,k+1])for(const x of porV.get(kk)||[])cand.push(x);
    const grupo=[m];for(const x of cand){if(x===m||visto.has(x.id)||grupo.includes(x))continue;const c=compararMov(m,x);if(!c||c.nivel==="recurrente"||c.dudosa)continue;
      const fx=fuenteMov(x);if(grupo.some(g=>fuenteMov(g)===fx))continue;// un movimiento por origen
      if(fx==="extracto"&&fuenteMov(m)==="extracto")continue;// dos filas de banco = dos cobros reales
      if(!c.parecido&&c.dd>0)continue;grupo.push(x)}
    if(grupo.length<2)continue;const key=grupo.map(g=>g.id).sort().join("|");if(no.has(key))continue;grupo.forEach(g=>visto.add(g.id));
    const exacta=grupo.every((g,i)=>!i||((c=>c&&c.nivel==="exacta")(compararMov(grupo[0],g))));
    R.push({grupo:grupo.sort((a,b)=>(DUP_PRIO[fuenteMov(b)]||0)-(DUP_PRIO[fuenteMov(a)]||0)),nivel:exacta?"exacta":"probable",key})}
  return R.sort((a,b)=>b.grupo[0].fecha.localeCompare(a.grupo[0].fecha))}
// fusiona un grupo: se queda el de mayor prioridad (extracto > SMS > manual) y toma de los demás lo que le falte
function fusionarGrupoMov(G){const [p,...otros]=G;const ah=new Date().toISOString();
  for(const x of otros){for(const k of ["estab","concepto","categoria","hora","recId","filaSheets"])if(!p[k]&&x[k])p[k]=x[k];
    if(x.nota&&!(p.nota||"").includes(x.nota))p.nota=[p.nota,x.nota].filter(Boolean).join(" · ");
    if((x.adjuntos||[]).length)p.adjuntos=[...(p.adjuntos||[]),...x.adjuntos.filter(a=>!(p.adjuntos||[]).some(b=>(b.h||b.id)===(a.h||a.id)))];
    if(x.tipo==="Gasto de otra cuenta")p.tipo=x.tipo;if(typeof pasarLigasMov==="function")pasarLigasMov(x.id,p.id);S.mov=S.mov.filter(y=>y!==x);aPapelera("mov",x)}
  if(fuenteMov(p)==="extracto"&&otros.length)p.conciliacion="conciliado";if(/^📲/.test(p.revisar||"")&&otros.length)p.revisar="";p.editado=ah;return p}
const chipDup=n=>`<span class="chip dupN dup-${n}">${n==="exacta"?"Exacta":n==="probable"?"Probable":"🔁 Recurrente"}</span>`;
const chipsFuente=L=>[...new Set(L.map(fuenteMov))].map(f=>`<span class="chip dupF">${DUP_NOM[f]}</span>`).join("");
// ---------------------------------------------------------------- sección en «Por revisar»
function seccionDuplicados(){const R=duplicadosAnotados();if(!R.length)return"";
  return`<div class="card" id="dupCard"><h2>Posibles duplicados ya anotados (${R.length})</h2><div class="small muted">El mismo cobro anotado a mano, llegado por SMS y/o importado del extracto. Fusionar deja uno solo (el del banco si lo hay) con tu concepto, categoría, notas, adjuntos y relaciones; lo otro va a la papelera.</div>
  ${R.map((o,i)=>`<div class="dupG" data-dg="${i}"><div class="dupCab">${chipDup(o.nivel)}${chipsFuente(o.grupo)}${o.grupo.length>=3?'<span class="chip warn">triplicado</span>':""}<span class="sp"></span><button class="b s p" data-dgf="${i}">🔗 Fusionar</button><button class="b s" data-dgm="${i}">Mantener ambos</button><button class="b s" data-dgd="${i}" title="Borrar los repetidos (a la papelera) y dejar el primero">🗑 Descartar repetidos</button></div>
    ${o.grupo.map(m=>`<div class="dupFila click" data-id="${esc(m.id)}"><span class="small">${esc(m.fecha)}${m.hora?" "+esc(m.hora):""}</span> <b>${esc(m.concepto||m.estab||m.desc)}</b> <span class="small muted">${esc(m.desc||"")} · ${esc(m.cuenta||"")}</span> <span class="chip">${DUP_NOM[fuenteMov(m)]}</span><span class="sp"></span><b>${fmt(m.valor)}</b></div>`).join("")}</div>`).join("")}</div>`}
function bindDuplicados(){const card=$("#dupCard");if(!card)return;const R=duplicadosAnotados();
  card.querySelectorAll(".dupFila[data-id]").forEach(f=>f.onclick=()=>editar(f.dataset.id));
  const hacer=(i,fn,txt)=>{const o=R[i];if(!o)return;const SN={mov:structuredClone(S.mov),vin:structuredClone(S.vinculos||[]),pap:(S.papelera||[]).length,eli:(S.eliminados||[]).length};fn(o);changed();render();
    deshacer(txt,()=>{S.mov=SN.mov;S.vinculos=SN.vin;if(S.papelera)S.papelera=S.papelera.slice(0,SN.pap);if(S.eliminados)S.eliminados=S.eliminados.slice(0,SN.eli);changed();render()})};
  card.querySelectorAll("[data-dgf]").forEach(b=>b.onclick=()=>hacer(+b.dataset.dgf,o=>fusionarGrupoMov(o.grupo),"🔗 Fusionados en un solo movimiento"));
  card.querySelectorAll("[data-dgd]").forEach(b=>b.onclick=()=>hacer(+b.dataset.dgd,o=>{for(const x of o.grupo.slice(1)){if(typeof pasarLigasMov==="function")pasarLigasMov(x.id,o.grupo[0].id);S.mov=S.mov.filter(y=>y!==x);aPapelera("mov",x)}},"🗑 Repetidos a la papelera"));
  card.querySelectorAll("[data-dgm]").forEach(b=>b.onclick=()=>{const o=R[+b.dataset.dgm];if(!o)return;const s=dupNoSon();s.add(o.key);try{localStorage.setItem("memphisDupNoSon",JSON.stringify([...s].slice(-500)))}catch(e){}render();aviso("Listo: no vuelvo a marcarlos como duplicados")})}
window.addEventListener("load",()=>{const v=window.vRev;if(typeof v==="function")window.vRev=function(){const r=v.apply(this,arguments);try{const h=seccionDuplicados();if(h){$("#view").insertAdjacentHTML("afterbegin",h);bindDuplicados()}}catch(e){console.warn(e)}return r}});
