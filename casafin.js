"use strict";
// Memphis · 🔗 CASA ↔ FINANZAS: los equipos de 🧰 Casa con garantía y los documentos con vencimiento quedan ligados a
// Finanzas › Vencimientos. Un solo registro por cosa: lo que cambies en un lado (fecha, tienda, valor, compra) se ve en el otro,
// y los avisos salen una sola vez. Lo de Finanzas no se comparte con la pareja; lo de Casa sí.
const vencLigado=(campo,id)=>(S.venc||[]).find(v=>v[campo]===id&&v.estado!=="cerrado")||null;
const palR=t=>normK(String(t||"")).replace(/[^a-z0-9ñ ]/g," ").split(/\s+/).filter(w=>w.length>=3&&!/^(garantia|garantias|del|las|los|para|con|seguro|poliza|documento)$/.test(w));
const parecidoR=(a,b)=>{const A=palR(a),B=palR(b);return A.some(w=>B.includes(w))};
const tipoVDoc=t=>/poliza|soat/.test(t)?"Seguro":"Documento";
const nomDoc=d=>[d.nombre||String(DOC_TIPOS[d.tipo]||"").replace(/^\S+\s/,""),d.titular?"de "+d.titular:""].filter(Boolean).join(" ");
const masNuevo=(a,b)=>String(a||"")>String(b||"");
let RELCF=false;
function relCasaFin(){if(!S||RELCF)return 0;RELCF=true;let n=0;const ah=new Date().toISOString();S.venc=S.venc||[];
  try{
    const par=(campo,x,fecha,tipoV,titulo,campos)=>{let v=S.venc.find(y=>y[campo]===x.id);
      if(!v&&fecha){v=S.venc.find(y=>!y.invId&&!y.docId&&y.tipo===tipoV&&y.vence===fecha&&parecidoR(y.titulo+" "+y.comercio,titulo));if(v){v[campo]=x.id;n++}}
      if(!v&&fecha&&!S.venc.some(y=>!y.invId&&!y.docId&&y.tipo===tipoV&&parecidoR(y.titulo+" "+y.comercio,titulo))){ // nuevo en Finanzas
        v={id:uid(),tipo:tipoV,titulo,comercio:"",valor:0,inicio:"",meses:0,vence:fecha,avisar:30,movId:"",nota:"",estado:"activo",adjuntos:[],editado:ah};v[campo]=x.id;S.venc.push(v);n++;campos(v,x,"aV");return}
      if(!v)return;const xNueva=masNuevo(x.editado||x.creado,v.editado);
      if(campos(v,x,xNueva?"aV":"aX"))n++};
    for(const x of S.inventario||[]){if(!x.garantia&&!S.venc.some(v=>v.invId===x.id))continue;
      par("invId",x,x.garantia,"Garantía",x.nombre,(v,x,dir)=>{let c=false;const set=(o,k,val)=>{if(val!==undefined&&o[k]!==val){o[k]=val;c=true}};
        if(dir==="aV"){set(v,"vence",x.garantia||v.vence);if(x.nombre&&(!v.titulo||!parecidoR(v.titulo,x.nombre)))set(v,"titulo",x.nombre);if(x.tienda)set(v,"comercio",x.tienda);if(x.compra)set(v,"inicio",x.compra);if(x.valor)set(v,"valor",x.valor);if(x.baja)set(v,"estado","cerrado");if(c)v.editado=ah}
        else{set(x,"garantia",v.vence);if(v.comercio)set(x,"tienda",v.comercio);if(v.inicio)set(x,"compra",v.inicio);if(v.valor)set(x,"valor",v.valor);if(c){x.editado=ah;if(typeof tocaHo==="function")tocaHo(x)}}return c})}
    for(const d of S.documentos||[]){if(!d.vence&&!S.venc.some(v=>v.docId===d.id))continue;
      par("docId",d,d.vence,tipoVDoc(d.tipo),nomDoc(d),(v,x,dir)=>{let c=false;const set=(o,k,val)=>{if(val!==undefined&&o[k]!==val){o[k]=val;c=true}};
        if(dir==="aV"){set(v,"vence",x.vence||v.vence);set(v,"titulo",nomDoc(x));if(x.ref&&!v.nota)set(v,"nota","Ref. "+x.ref);if(c)v.editado=ah}else{set(x,"vence",v.vence);if(c){x.editado=ah;if(typeof tocaHo==="function")tocaHo(x)}}return c})}
    // si se borró en Casa, el vencimiento queda en Finanzas pero sin liga
    for(const v of S.venc){if(v.invId&&!(S.inventario||[]).some(x=>x.id===v.invId)){delete v.invId;v.editado=ah;n++}if(v.docId&&!(S.documentos||[]).some(x=>x.id===v.docId)){delete v.docId;v.editado=ah;n++}}
  }finally{RELCF=false}return n}
// parejas parecidas sin ligar (para confirmar a mano)
function sugerenciasCasaFin(){const out=[],no=new Set(S.noRelCF||[]);
  for(const x of S.inventario||[])if(x.garantia&&!S.venc.some(v=>v.invId===x.id))for(const v of S.venc)if(!v.invId&&!v.docId&&v.tipo==="Garantía"&&parecidoR(v.titulo+" "+v.comercio,x.nombre)&&!no.has(v.id+"|"+x.id))out.push({v,x,campo:"invId",nom:x.nombre});
  for(const d of S.documentos||[])if(d.vence&&!S.venc.some(v=>v.docId===d.id))for(const v of S.venc)if(!v.invId&&!v.docId&&["Documento","Seguro"].includes(v.tipo)&&parecidoR(v.titulo,nomDoc(d))&&!no.has(v.id+"|"+d.id))out.push({v,x:d,campo:"docId",nom:nomDoc(d)});return out.slice(0,15)}
CONFIG_EXTRA.push("noRelCF");MIGRAR_EXTRA.push(st=>{st.noRelCF=(Array.isArray(st.noRelCF)?st.noRelCF:[]).map(String).filter(x=>/^[\w-]{3,40}\|[\w-]{3,40}$/.test(x)).slice(-200)});
function chipCasaFin(campo,id){const v=(S.venc||[]).find(y=>y[campo]===id);if(!v)return"";const m=v.movId&&(S.mov||[]).find(y=>y.id===v.movId);
  return` <a href="#" class="chip" data-cfv="${esc(v.id)}" title="Ver en Finanzas › Vencimientos">🛡️ En Finanzas</a>${m?` <a href="#" class="chip" data-cfm="${esc(m.id)}" title="Ver la compra">💰 ${esc(fmt(m.valor))}</a>`:""}`}
function chipFinCasa(v){if(v.invId&&(S.inventario||[]).some(x=>x.id===v.invId))return`<div><a href="#" class="chip" data-cfi="${esc(v.invId)}" title="Ver en Hogar › Casa">🧰 En Casa</a></div>`;
  if(v.docId&&(S.documentos||[]).some(x=>x.id===v.docId))return`<div><a href="#" class="chip" data-cfd="${esc(v.docId)}" title="Ver en Hogar › Casa">📄 En Casa</a></div>`;return""}
document.addEventListener("click",ev=>{const t=ev.target.closest&&ev.target.closest("[data-cfv],[data-cfm],[data-cfi],[data-cfd],[data-cfu],[data-cfn]");if(!t)return;ev.preventDefault();ev.stopPropagation();
  if(t.dataset.cfv)editarV(t.dataset.cfv);else if(t.dataset.cfm)editar(t.dataset.cfm);else if(t.dataset.cfi)editarInv(t.dataset.cfi);else if(t.dataset.cfd)editarDoc(t.dataset.cfd);
  else if(t.dataset.cfu){const [vid,xid,campo]=t.dataset.cfu.split("|"),v=S.venc.find(y=>y.id===vid);if(v){v[campo]=xid;v.editado="1970-01-01T00:00:00.000Z";relCasaFin();v.editado=new Date().toISOString();changed();render();aviso("🔗 Ligados")}}
  else if(t.dataset.cfn){(S.noRelCF=S.noRelCF||[]).push(t.dataset.cfn);changed();render()}},true);
window.addEventListener("load",()=>{
  const ch=changed;changed=function(){try{relCasaFin()}catch(e){console.warn(e)}return ch.apply(this,arguments)};
  // Finanzas › Vencimientos: sugerencias para ligar
  const vv=vVenc;vVenc=function(){const r=vv.apply(this,arguments);try{const L=sugerenciasCasaFin();if(L.length)$("#view").insertAdjacentHTML("afterbegin",`<div class="card" id="cfSug"><h2>🔗 ¿Es lo mismo que en 🧰 Casa? (${L.length})</h2><p class="small">Si es lo mismo, lígalos: quedará un solo registro, con la fecha, tienda y valor sincronizados, y un solo aviso.</p>
      ${L.map(({v,x,campo,nom})=>`<div class="filters" style="align-items:center;border-top:1px solid var(--line,#ddd);padding-top:4px"><span class="small">🛡️ <b>${esc(v.titulo)}</b> (vence ${esc(v.vence)}) ↔ ${campo==="invId"?"🔌":"📄"} <b>${esc(nom)}</b> (${esc(campo==="invId"?x.garantia:x.vence)})</span><span class="sp"></span><button class="b s p" data-cfu="${esc(v.id)}|${esc(x.id)}|${campo}">Ligar</button><button class="b s" data-cfn="${esc(v.id)}|${esc(x.id)}">No</button></div>`).join("")}</div>`)}catch(e){console.warn(e)}return r};
  // editor de un vencimiento: «🧰 Agregar a Casa» para garantías y documentos sin liga
  const ev0=editarV;editarV=function(id){const r=ev0.apply(this,arguments);try{const v=id&&S.venc.find(y=>y.id===id);const F=$("#dlgF");if(v&&F&&!v.invId&&!v.docId&&["Garantía","Documento","Seguro"].includes(v.tipo)&&typeof normIn==="function"){
      const b=document.createElement("button");b.className="b";b.type="button";b.textContent=v.tipo==="Garantía"?"🧰 Agregar a Casa":"📄 Agregar a Casa";b.title="Queda también en Hogar › Casa (compartido con tu pareja) y ligado a este vencimiento";
      b.onclick=()=>{let x;if(v.tipo==="Garantía"){x=normIn({nombre:v.titulo,compra:v.inicio,valor:v.valor,garantia:v.vence,tienda:v.comercio,quien:yoHo(),creado:new Date().toISOString()});tocaHo(x);(S.inventario=S.inventario||[]).push(x);v.invId=x.id}
        else{x=normDo({tipo:v.tipo==="Seguro"?"poliza":"otro",nombre:v.titulo,vence:v.vence,aviso:v.avisar||30,quien:yoHo(),creado:new Date().toISOString()});tocaHo(x);(S.documentos=S.documentos||[]).push(x);v.docId=x.id}
        v.editado=new Date().toISOString();changed();cerrar();render();aviso("🧰 Agregado a Hogar › Casa y ligado")};F.insertBefore(b,F.firstChild)}}catch(e){console.warn(e)}return r};
  setTimeout(()=>{try{if(S&&relCasaFin())changed()}catch(e){}},3000)});
