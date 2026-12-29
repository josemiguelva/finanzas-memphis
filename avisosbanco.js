"use strict";
// =====================================================================================================
// Memphis · 💳 NOTIFICACIONES DEL BANCO → GASTOS. Un mensaje de texto, correo o notificación del banco que llegue
// por cualquier vía (compartir, Telegram, nota rápida, «Traer correos») se anota solo como movimiento:
// · sin duplicar (el mismo cobro avisado por SMS y por correo queda una vez; el extracto luego se une con él),
// · enlazado al cobro recurrente que corresponda (Netflix, Claro, administración…),
// · con la categoría del catálogo de comercios, y marcado «✅ Por revisar».
// Las facturas por correo (Total $…) se pegan al gasto que coincide, con el PDF.
// =====================================================================================================
const numCO=s=>{let t=String(s||"").replace(/COP|\$|\s/gi,"");if(/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t))t=t.replace(/\./g,"").replace(",",".");else if(/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(t))t=t.replace(/,/g,"");else if(/^\d+,\d{1,2}$/.test(t))t=t.replace(",",".");return Math.round((+t||0)*100)/100};
const BANCOS=/bancolombia|nequi|davivienda|daviplata|bbva|banco de bogot[aá]|bogot[aá]|av villas|colpatria|scotiabank|ita[uú]|falabella|nu ?bank|nu colombia|lulo|rappipay|banco popular|caja social|bancoomeva|occidente|movii|dale!?/i;
const MONTO=String.raw`(?:COP|\$)\s*([\d.,]+)`;
// «20,00» / «1,234.56» / «1.234,56» en moneda extranjera
const numUSD=x=>{x=String(x).trim();if(/,\d{2}$/.test(x))x=x.replace(/\./g,"").replace(",",".");else x=x.replace(/,/g,"");return Math.abs(parseFloat(x))||0};
// Devuelve [{fecha,hora,dig,tc,desc,valor,entra,banco}] o []
function leerNotifBanco(texto,fechaRef){const t=String(texto||"").replace(/\s+/g," ").trim();if(!/(\$|COP|USD|EUR)\s*\d/i.test(t)||t.length>6000)return[];
  if(!BANCOS.test(t)&&!/(compraste|pagaste|transferiste|recibiste|retiraste|enviaste|compra aprobada|transacci[oó]n aprobada|pago aprobado)/i.test(t))return[];
  const out=[],banco=((t.match(BANCOS)||[])[0]||"").replace(/^./,c=>c.toUpperCase());
  const trozos=t.split(/(?<=[.!])\s+(?=(?:Bancolombia|Nequi|Davivienda|Compraste|Pagaste|Transferiste|Recibiste|Retiraste|Enviaste|Compra)\b)/i);
  for(const s0 of trozos){let m,o=null,div=null;let s=s0;
    {const u=s.match(/(?:USD|US\$|U\$S|EUR|€)\s*([\d.,]+)/i);if(u){const mon=/EUR|€/i.test(u[0])?"EUR":"USD",val=numUSD(u[1]),tasa=typeof tasaSync==="function"?tasaSync(mon,fechaRef):0;if(val>0){div={mon,val,fuente:tasa?"trm":undefined,tasa:tasa||undefined};s=s.replace(u[0],"$"+Math.max(1,Math.round(val*(tasa||1))))}}}
    const dig=(s.match(/(?:T\.?\s?Cred(?:ito)?|T\.?\s?Deb(?:ito)?|tarjeta(?: de cr[eé]dito| d[eé]bito)?(?: terminada en)?|producto|cuenta|cta\.?)\s*(?:No\.?\s*)?\*{0,4}\s*(\d{4})\b/i)||s.match(/\*(\d{4})\b/)||[])[1]||"";
    const tc=/T\.?\s?Cred|cr[eé]dito|visa|mastercard|amex/i.test(s);
    const f=(s.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/)||[]);let fecha=fechaRef;if(f.length){const y=f[3].length===2?"20"+f[3]:f[3];fecha=`${y}-${String(f[2]).padStart(2,"0")}-${String(f[1]).padStart(2,"0")}`}
    const h=s.match(/(\d{1,2}):(\d{2})(?::\d{2})?\s*(a\.?\s?m\.?|p\.?\s?m\.?)?/i);let hora="";if(h){let hh=+h[1];if(h[3]&&/p/i.test(h[3])&&hh<12)hh+=12;if(h[3]&&/a/i.test(h[3])&&hh===12)hh=0;if(hh<24)hora=String(hh).padStart(2,"0")+":"+h[2]}
    const fin=String.raw`(?=\s+(?:con|desde|el|a las|en tu|por|\d{1,2}[\/:-])\b|[.,;]|$)`;
    if(m=s.match(new RegExp(String.raw`Compraste\s+`+MONTO+String.raw`\s+en\s+(.+?)`+fin,"i")))o={desc:"COMPRA "+m[2],valor:numCO(m[1])};
    else if(m=s.match(new RegExp(String.raw`Compra(?:\s+aprobada)?\s+(?:por|de)\s+`+MONTO+String.raw`\s+en\s+(.+?)`+fin,"i")))o={desc:"COMPRA "+m[2],valor:numCO(m[1])};
    else if(m=s.match(new RegExp(String.raw`Pagaste\s+`+MONTO+String.raw`\s+(?:(?:por|con|v[ií]a)\s+(?:PSE|QR|Bre-?B|llave|Nequi|transferencia)\s+)?(?:a|en)\s+(.+?)`+fin,"i")))o={desc:"PAGO "+m[2],valor:numCO(m[1])};
    else if(m=s.match(new RegExp(String.raw`Pago(?:\s+aprobado)?\s+(?:por|de)\s+`+MONTO+String.raw`\s+(?:a|en)\s+(.+?)`+fin,"i")))o={desc:"PAGO "+m[2],valor:numCO(m[1])};
    else if(m=s.match(new RegExp(String.raw`(?:Transferiste|Enviaste)\s+`+MONTO+String.raw`(?:.*?\s+a\s+(?:la cuenta\s+)?(.+?)`+fin+")?","i")))o={desc:"TRANSF A "+(m[2]||"").trim(),valor:numCO(m[1])};
    else if(m=s.match(new RegExp(String.raw`Recibiste\s+(?:una transferencia\s+)?(?:por|de)?\s*`+MONTO+String.raw`(?:\s+(?:de|del)\s+(.+?)`+fin+")?","i")))o={desc:"TRANSF DE "+(m[2]||"").trim(),valor:numCO(m[1]),entra:true};
    else if(m=s.match(new RegExp(String.raw`Retir(?:aste|o)\s+(?:por\s+)?`+MONTO+String.raw`(?:\s+en\s+(.+?)`+fin+")?","i")))o={desc:"RETIRO "+(m[2]||"CAJERO"),valor:numCO(m[1])};
    if(o&&div)o.div=div;
    if(o&&o.valor>0&&!/rechazad|no fue aprobad|declinad|fallid/i.test(s))out.push({...o,desc:o.desc.replace(/\s+/g," ").trim().slice(0,120),fecha,hora,dig,tc,entra:!!o.entra,banco})}
  return out}
function cuentaPara(n){const C=[...new Set([...(S.mov||[]).map(m=>m.cuenta),...Object.keys((S.saldos&&S.saldos.cuentas)||{})].filter(Boolean))];
  if(n.dig){const c=C.find(x=>x.includes(n.dig));if(c)return c;return(n.tc?"VISA ":(n.banco||"Bancolombia")+" ")+n.dig}
  if(/nequi/i.test(n.banco)){const c=C.find(x=>/nequi/i.test(x));if(c)return c}return C[0]||n.banco||"Banco"}
// ¿Ya está ese mismo movimiento? (por SMS y correo a la vez, o ya vino en el extracto)
function yaExisteMov(m){const t=normTxt(m.desc).replace(/^(compra|pago|transf (a|de)) /,"").slice(0,12);
  return(S.mov||[]).find(x=>Math.abs(x.valor-m.valor)<1&&Math.abs(diasEntre(x.fecha,m.fecha))<=1&&(x.cuenta===m.cuenta||!x.cuenta||!m.cuenta||x.cuenta.slice(-4)===m.cuenta.slice(-4))
    &&(!t||normTxt(x.desc+" "+x.estab+" "+x.concepto).includes(t.slice(0,6))||x.origen==="notificacion"||(x.hora&&m.hora&&x.hora===m.hora)))||null}
function recurrentePara(m){let best=null,bs=1e9;for(const r of S.rec||[]){if(r.activo===false)continue;const tol=r.unidad==="meses"||r.unidad==="anios"?10:3;let occ=[];try{occ=ocurrencias(r,restarDias(m.fecha,tol),restarDias(m.fecha,-tol))}catch(e){}
    for(const f of occ){const v=vigenteEn(r,f).monto,txt=coincideTexto(r,m);if(!(v>0))continue;const dv=Math.abs(v-m.valor);if(!(dv<=Math.max(500,v*0.01)||(txt&&dv<=v*0.15)))continue;
      const sc=dv/Math.max(1,v)*100+Math.abs(diasEntre(m.fecha,f))+(txt?0:30);if(sc<bs){bs=sc;best=r}}}return best}
const NB={ult:[]};
function anotarNotifs(L,via){const hechos=[],dup=[],dupM=[],ah=new Date().toISOString();
  for(const n of L){const m=nuevo({fecha:n.fecha,cuenta:cuentaPara(n),desc:n.desc,valor:n.valor,entra:n.entra,hora:n.hora,tc:n.tc});if(!m)continue;
    if(n.div){m.div=normDiv({...n.div,fecha:n.fecha});if(!m.div.tasa){m.revisar="💵 Falta la TRM: revisa el valor en pesos"}}
    const ya=yaExisteMov(m);if(ya){dup.push(ya);dupM.push([m,ya,ya.nota]);if(!/📲/.test(ya.nota||"")){ya.nota=((ya.nota||"")+" 📲 confirmado por "+via).trim();ya.editado=ah}continue}
    Object.assign(m,{origen:"notificacion",conciliacion:"pendiente",revisar:"📲 Notificación del banco",nota:("📲 "+via+(n.banco?" · "+n.banco:"")).trim(),editado:ah});
    const r=recurrentePara(m);if(r){m.recId=r.id;if(!m.concepto)m.concepto=r.nombre;if(!m.categoria&&r.categoria)m.categoria=r.categoria;m.nota+=" · 🔁 "+r.nombre}
    S.mov.push(m);hechos.push(m)}
  if(hechos.length||dup.length){changed();NB.ult=hechos.map(m=>m.id);
    const t=hechos.length?`💳 ${hechos.length===1?`Anotado: ${fmt(hechos[0].valor)} · ${hechos[0].concepto||hechos[0].desc}`:hechos.length+" movimientos anotados"}${hechos.some(m=>m.recId)?" (🔁 recurrente)":""} · en ✅ Por revisar`:`💳 Ese cobro ya estaba anotado (no se duplicó)`;
    if(hechos.length)deshacer(t,()=>{const ids=new Set(NB.ult);S.mov=S.mov.filter(m=>!ids.has(m.id));for(const id of ids)(S.eliminados=S.eliminados||[]).push({id,fecha:new Date().toISOString()});changed();render()});
    // si lo tomó como el mismo cobro y no lo es: «Deshacer» lo anota aparte
    else deshacer(`💳 Parece el mismo cobro del ${fechaCorta(dup[0].fecha)} (${fmt(dup[0].valor)}): no se duplicó`,()=>{for(const [m,ya,nota] of dupM){ya.nota=nota;Object.assign(m,{origen:"notificacion",conciliacion:"pendiente",revisar:"📲 Notificación del banco",nota:("📲 "+via).trim(),editado:new Date().toISOString()});S.mov.push(m)}changed();render();aviso("Anotado aparte, en ✅ Por revisar")},"No es el mismo: anotarlo")}
  return{hechos,dup}}
// Facturas y comprobantes por correo: se pegan al gasto que coincide (valor ±1 %, ±3 días)
function leerFactura(texto){const t=String(texto||"").replace(/\s+/g," ");if(!/factura|recibo|comprobante de pago|soporte de pago|pago exitoso|cuenta de cobro/i.test(t))return null;
  const m=t.match(/(?:total(?: a pagar| pagado| factura)?|valor (?:total|pagado)|monto(?: pagado)?)\s*[:=]?\s*(?:COP|\$)?\s*([\d.,]{4,})/i)||t.match(new RegExp(MONTO));if(!m)return null;const v=numCO(m[1]);return v>0?{valor:v}:null}
function pegarFactura(item,f){const fe=diaLocal(item.fecha||new Date().toISOString());let best=null,bs=1e9;
  for(const x of S.mov||[]){const dv=Math.abs(x.valor-f.valor);if(dv>Math.max(1,f.valor*0.01))continue;const dd=Math.abs(diasEntre(x.fecha,fe));if(dd>3)continue;const sc=dv+dd*10;if(sc<bs){bs=sc;best=x}}
  if(!best)return null;const ah=new Date().toISOString();best.adjuntos=[...(best.adjuntos||[]),...(item.adjuntos||[]).filter(a=>!(best.adjuntos||[]).some(b=>b.sha&&b.sha===a.sha))];
  best.nota=((best.nota||"")+" 🧾 "+(item.titulo||"factura").slice(0,80)).trim();if(!best.estab&&item.correo&&item.correo.de)best.estab=item.correo.de.slice(0,60);best.editado=ah;return best}
window.addEventListener("load",()=>{if(typeof aBandeja!=="function")return;const ab=aBandeja;
  aBandeja=async function(o){try{if(S&&o&&o.de!=="rapida-skip"){const txt=[o.titulo,o.texto].filter(Boolean).join("\n"),fr=diaLocal(o.fecha||new Date().toISOString());
      const L=leerNotifBanco(txt,fr);if(L.length){const via=o.de==="correo"?"correo":o.de==="telegram"?"Telegram":o.de==="rapida"?"nota rápida":o.de==="compartido"?"mensaje compartido":"mensaje";
        const r=anotarNotifs(L,via);if(r.hechos.length||r.dup.length)return{id:(r.hechos[0]||r.dup[0]).id,mov:true}}}}catch(e){console.warn("notif banco",e)}
    const it=await ab.apply(this,arguments);
    try{if(it&&it.id&&S.bandeja&&S.bandeja.includes(it)){const f=leerFactura([it.titulo,it.texto].join("\n"));if(f){const m=pegarFactura(it,f);if(m){it.factura={mov:m.id,valor:f.valor};changed();aviso(`🧾 Factura pegada al gasto de ${fmt(m.valor)} (${m.fecha})`)}else it.factura={valor:f.valor}}}}catch(e){}
    return it};
  // Bandeja: avisos del banco que ya estaban → «💳 Anotar»; facturas → «💰 Anotar gasto» o enlazada
  if(typeof verBandeja==="function"){const vb=verBandeja;verBandeja=function(){const r=vb.apply(this,arguments);
    document.querySelectorAll(".bait[data-ba]").forEach(el=>{const x=(S.bandeja||[]).find(y=>y.id===el.dataset.ba),f=el.querySelector(".filters");if(!x||!f||f.querySelector("[data-banot]"))return;
      const L=leerNotifBanco([x.titulo,x.texto].join("\n"),diaLocal(x.fecha||new Date().toISOString()));
      if(L.length)f.insertAdjacentHTML("afterbegin",`<button class="b s p" data-banot="${esc(x.id)}">💳 Anotar ${L.length>1?L.length+" movimientos":fmt(L[0].valor)}</button>`);
      else if(x.factura&&x.factura.mov){const ih=el.querySelector(".ih");if(ih)ih.insertAdjacentHTML("beforeend",` <span class="chip ok">🧾 pegada al gasto</span>`)}
      else if(x.factura)f.insertAdjacentHTML("afterbegin",`<button class="b s" data-bafac="${esc(x.id)}">💰 Anotar gasto ${fmt(x.factura.valor)}</button>`)});
    document.querySelectorAll("[data-banot]").forEach(b=>b.onclick=()=>{const x=S.bandeja.find(y=>y.id===b.dataset.banot);if(!x)return;anotarNotifs(leerNotifBanco([x.titulo,x.texto].join("\n"),diaLocal(x.fecha||new Date().toISOString())),"mensaje");quitarBa(x.id);pintaBadge();verBandeja()});
    document.querySelectorAll("[data-bafac]").forEach(b=>b.onclick=()=>{const x=S.bandeja.find(y=>y.id===b.dataset.bafac);if(!x)return;const m=nuevo({fecha:diaLocal(x.fecha||new Date().toISOString()),cuenta:cuentaPara({}),desc:(x.correo&&x.correo.de)||x.titulo||"Factura",valor:x.factura.valor});if(!m)return;
      Object.assign(m,{origen:"manual",conciliacion:"pendiente",revisar:"🧾 Factura por correo",nota:"🧾 "+(x.titulo||""),adjuntos:(x.adjuntos||[]).slice(),editado:new Date().toISOString()});S.mov.push(m);quitarBa(x.id);changed();pintaBadge();cerrar();editar(m.id)});
    return r}}});
