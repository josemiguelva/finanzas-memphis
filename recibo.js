"use strict";
// =====================================================================================================
// Memphis · 🧾 FOTO DE UN RECIBO → GASTO en un toque. Usa el lector de ocr.js (en el equipo, sin servidores):
// total, fecha y comercio. Si ya hay un gasto igual, le pega la foto; si no, abre uno nuevo para confirmar.
// =====================================================================================================
let RECIBO_ULT="";
async function reducirImagen(f){try{const bm=await createImageBitmap(f),k=Math.min(1,2000/Math.max(bm.width,bm.height));if(k>=1)return f;const c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);
  c.getContext("2d").drawImage(bm,0,0,c.width,c.height);return await new Promise(ok=>c.toBlob(b=>ok(b||f),"image/jpeg",0.9))}catch(e){return f}}
// De un texto de recibo saca {valor, fecha, comercio}
function leerRecibo(t){const D=typeof datosFactura==="function"?datosFactura(String(t||"")):{};const L=String(t||"").split(/\n/).map(s=>s.replace(/\s+/g," ").trim()).filter(Boolean);let valor=0;
  const montos=s=>[...s.matchAll(/\$?\s*(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?|\d{4,7})(?![\d%])/g)].map(m=>numCO(m[1])).filter(v=>v>=100);
  for(const re of [/total\s*(a\s*pagar|pagado|factura|venta)?/i,/valor\s*(a\s*pagar|total|pagado)/i,/^\s*total\b/i,/neto\s*a\s*pagar/i]){const l=L.filter(s=>re.test(s)&&!/sub\s*-?\s*total|iva|impuesto|propina sugerida|cambio|efectivo recibido/i.test(s));for(const s of l){const v=montos(s);if(v.length){valor=Math.max(...v);break}}if(valor)break}
  if(!valor){const v=L.flatMap(montos);if(v.length)valor=Math.max(...v.filter(x=>x<5e7))}
  let fecha="";const f=String(t).match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d{2}|\d{2})\b/)||null,f2=String(t).match(/\b(20\d{2})[\/.-](\d{1,2})[\/.-](\d{1,2})\b/);
  if(f2)fecha=`${f2[1]}-${f2[2].padStart(2,"0")}-${f2[3].padStart(2,"0")}`;else if(f){const y=f[3].length===2?"20"+f[3]:f[3];fecha=`${y}-${f[2].padStart(2,"0")}-${f[1].padStart(2,"0")}`}
  if(fecha&&(isNaN(dDe(fecha))||fecha>hoyISO()||fecha<restarDias(hoyISO(),400)))fecha="";
  const com=(L.slice(0,6).find(s=>/[A-ZÁÉÍÓÚÑ]{3,}/.test(s)&&!/factura|nit|r[eé]gimen|direcci[oó]n|tel|fecha|recibo|caja|cliente|^\d/i.test(s))||"").replace(/[^\wÁÉÍÓÚÑáéíóúñ&.\- ]/g,"").trim().slice(0,60);
  let total=D.total||valor;const sub=(()=>{const l=L.find(x=>/sub\s*-?\s*total/i.test(x));const v=l?montos(l):[];return v.length?Math.max(...v):0})();
  if(sub&&total<sub*0.9)total=sub; // la lectura del total quedó corta (p. ej. «$31.000» leído «1.000»): el total no puede ser menor que el subtotal
  return{valor:total,fecha:fecha||(D.fecha&&D.fecha<=hoyISO()?D.fecha:""),comercio:com||D.comercio||""}}
async function reciboAGasto(file,opc){opc=opc||{};let txt="",R=null;
  // con IA (si está activada y Finanzas no está excluida): más precisa con fotos borrosas; si falla, el lector del equipo
  if(typeof leerReciboIA==="function"&&typeof iaListaPara==="function"&&iaListaPara("fin")){aviso("🧾 Leyendo el recibo con IA…");try{R=await leerReciboIA(file);txt="(leído con IA)"}catch(e){R=null;aviso("La IA no pudo; uso el lector del equipo")}}
  if(!R){aviso("🧾 Leyendo el recibo… (la primera vez descarga el lector)");
    try{txt=await leerTextoImagen(await reducirImagen(file))}catch(e){aviso("No se pudo leer: "+(e.message||e));return null}R=leerRecibo(txt)}
  const fecha=R.fecha||opc.fecha||hoyISO();RECIBO_ULT=txt;let adj=null;try{adj=await adjDeArchivo(file,fecha,(R.estab||R.comercio||"recibo"))}catch(e){}
  if(!R.valor){aviso("No encontré el total en la foto. Te dejo el gasto para completarlo.")}
  // ¿ya está ese gasto (por SMS, correo o extracto)?
  let m=R.valor?(S.mov||[]).filter(x=>Math.abs(x.valor-R.valor)<=Math.max(1,R.valor*0.01)&&Math.abs(diasEntre(x.fecha,fecha))<=3).sort((a,b)=>Math.abs(diasEntre(a.fecha,fecha))-Math.abs(diasEntre(b.fecha,fecha)))[0]:null;const ah=new Date().toISOString();
  if(m){if(adj)m.adjuntos=[...(m.adjuntos||[]),adj];if(!m.estab&&R.comercio)m.estab=R.comercio;m.nota=((m.nota||"")+" 🧾 recibo").trim();m.editado=ah;changed();aviso(`🧾 Recibo pegado al gasto de ${fmt(m.valor)} del ${m.fecha}`)}
  else{m=nuevo({fecha,cuenta:typeof cuentaPara==="function"?cuentaPara({}):((S.mov||[])[0]||{}).cuenta||"",desc:R.comercio||"Recibo",valor:R.valor||1});if(!m)return null;
    Object.assign(m,{origen:"manual",conciliacion:"pendiente",revisar:"🧾 Recibo leído de una foto",...(R.categoria&&!m.categoria?{categoria:R.categoria}:{}),estab:R.comercio||m.estab,nota:"🧾 Leído de la foto"+(R.ia?" con IA":"")+(R.valor?"":" (revisa el valor)"),adjuntos:adj?[adj]:[],editado:ah});S.mov.push(m);changed()}
  if(opc.abrir!==false&&typeof editar==="function"){irModulo("fin");editar(m.id)}return{m,R,txt}}
function elegirFotoRecibo(){const i=document.createElement("input");i.type="file";i.accept="image/*";i.capture="environment";i.onchange=()=>{const f=i.files&&i.files[0];if(f)reciboAGasto(f)};i.click()}
window.addEventListener("load",()=>{
  // Finanzas › Inicio: botón junto a «Añadir movimiento»
  const vi=window.vInicio2;if(typeof vi==="function")window.vInicio2=function(){const r=vi.apply(this,arguments);try{const b=$("#iNuevo");if(b&&!$("#iRecibo")){b.insertAdjacentHTML("afterend",'<button class="b grande" id="iRecibo">📷 Foto de recibo</button>');$("#iRecibo").onclick=elegirFotoRecibo}}catch(e){}return r};
  // Bandeja: fotos compartidas → «🧾 Leer recibo»
  if(typeof verBandeja==="function"){const vb=verBandeja;verBandeja=function(){const r=vb.apply(this,arguments);document.querySelectorAll(".bait[data-ba]").forEach(el=>{const x=(S.bandeja||[]).find(y=>y.id===el.dataset.ba),f=el.querySelector(".filters");
      if(!x||!f||f.querySelector("[data-baocr]")||!(x.adjuntos||[]).some(a=>esImg(a)))return;f.insertAdjacentHTML("beforeend",`<button class="b s" data-baocr="${esc(x.id)}">🧾 Leer recibo</button>`)});
    document.querySelectorAll("[data-baocr]").forEach(b=>b.onclick=async()=>{const x=S.bandeja.find(y=>y.id===b.dataset.baocr);if(!x)return;const a=x.adjuntos.find(esImg);try{const bytes=await bytesAdj(a),f=new File([bytes],a.original||"recibo.jpg",{type:a.mime});cerrar();
        const r=await reciboAGasto(f,{fecha:diaLocal(x.fecha||new Date().toISOString())});if(r){quitarBa(x.id);pintaBadge()}}catch(e){aviso("No se pudo abrir la foto: "+(e.message||e))}});return r}}
  // atajo del ícono: ?ir=recibo
  const ia=window.irAcceso;if(typeof ia==="function")window.irAcceso=function(){if(new URLSearchParams(window.IR_INICIAL||location.search).get("ir")==="recibo"){window.IR_INICIAL="";history.replaceState(history.state,"",location.pathname);setTimeout(elegirFotoRecibo,400);return}return ia.apply(this,arguments)}});
