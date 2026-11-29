// =====================================================================================================
// Memphis · MARCAS RÁPIDAS 🤝 (compartir con mi pareja) y 💼 (trabajo), sin llenar el formulario.
// Cada nota, actividad, registro de salud o movimiento tiene tres estados en un solo botón:
//   Automático (lo decide Memphis: p. ej. menciona a un niño en común → se comparte) · Sí · No.
// Se ven como íconos: a color = activo; desteñido = no; un puntito • = lo decidió Memphis (automático).
// 💼 Trabajo: en modo «Trabajo» solo se ven las notas de trabajo; en «Personal», solo las demás.
// =====================================================================================================
"use strict";
const GR_TRAB=new Set(["trabajo","universidad"]);
const parActiva=()=>!!(S&&S.pareja&&S.pareja.estado==="activo");
function autoCom(k,x){if(!parActiva()||!x||x.priv)return false;try{const K=clavesComunes();if(k==="d"||k==="s"){const t={...x,com:undefined};return cuentaComo(k,t,K)}if(k==="m"){const C=S.pareja.comp;return(C.ctas||[]).includes(x.cuenta)||(C.cats||[]).includes(x.categoria)}}catch(e){}return false}
const efCom=(k,x)=>x&&x.com==="si"?!x.priv:x&&x.com==="no"?false:autoCom(k,x);
function autoTrab(e){if(!e)return false;if(e.proy)return true;try{for(const m of menciones((e.titulo||"")+" "+(e.texto||"")))if(m.tipo==="persona"){const f=fichaDe(m.nombre,"persona");if(f&&GR_TRAB.has((f.datos&&f.datos.grupo)||""))return true}else if(m.tipo==="tema"&&(S.proy||[]).some(p=>claveF(p.corto||p.nombre)===claveF(m.nombre)))return true}catch(x){}return false}
const efTrab=e=>e&&e.trab===true?true:e&&e.trab===false?false:autoTrab(e);
// ---------------------------------------------------------------- el botón de tres estados
function botonMarca(tipo,valor,efectivo){const ico=tipo==="com"?"🤝":"💼",nom=tipo==="com"?"Compartir con "+((S.pareja&&S.pareja.otro)||"mi pareja"):"Trabajo",est=valor==="si"||valor===true?"sí":valor==="no"||valor===false?"no":"auto";
  return`<button type="button" class="mkb ${efectivo?"on":"off"} ${est==="auto"?"auto":""}" data-mkb="${tipo}" data-est="${est}" title="${esc(nom)}: ${est==="auto"?(efectivo?"sí (automático)":"no (automático)"):est} · toca para cambiar" aria-label="${esc(nom)}: ${est}">${ico}</button>`}
const sigEst=e=>e==="auto"?"si":e==="si"?"no":"auto";
function cicloMarca(b,calc){const e=sigEst(b.dataset.est);b.dataset.est=e;const ef=calc(e);b.classList.toggle("on",ef);b.classList.toggle("off",!ef);b.classList.toggle("auto",e==="auto");
  b.title=b.title.replace(/: [^·]+·/,": "+(e==="auto"?(ef?"sí (automático)":"no (automático)"):e)+" ·");aviso((b.dataset.mkb==="com"?"🤝 Compartir: ":"💼 Trabajo: ")+(e==="auto"?"automático ("+(ef?"sí":"no")+")":e))}
function ponerMarcasEnTitulo(html){const h=$("#dlgH");if(!h)return;let c=$("#mkBar");if(c)c.remove();h.insertAdjacentHTML("beforeend",`<span id="mkBar" class="mkbar">${html}</span>`)}
const MK={com:"auto",trab:"auto"};
window.addEventListener("load",()=>{
  // ---- editor de notas y actividades
  const ed=window.editarD;if(typeof ed==="function")window.editarD=function(id,pre){const r=ed.apply(this,arguments);const e0=id?(S.diario||[]).find(x=>x.id===id):null;
    MK.com=e0&&e0.com?e0.com:"auto";MK.trab=e0&&e0.trab!=null?(e0.trab?"si":"no"):"auto";
    const tmp=()=>({...(e0||{tipo:"nota"}),titulo:($("#deT")||{}).value||"",texto:($("#deX")||{}).value||"",proy:($("#deProy")||{}).value||(e0&&e0.proy)||""});
    const pinta=()=>{const t=tmp(),ec=MK.com==="si"?true:MK.com==="no"?false:autoCom("d",t),et=MK.trab==="si"?true:MK.trab==="no"?false:autoTrab(t);
      ponerMarcasEnTitulo((parActiva()?botonMarca("com",MK.com==="auto"?"":MK.com,ec):"")+botonMarca("trab",MK.trab==="auto"?"":MK.trab,et));
      document.querySelectorAll("#mkBar [data-mkb]").forEach(b=>b.onclick=()=>{const k=b.dataset.mkb;cicloMarca(b,e=>{MK[k]=e;const t2=tmp();return k==="com"?(e==="si"?true:e==="no"?false:autoCom("d",t2)):(e==="si"?true:e==="no"?false:autoTrab(t2))})})};
    pinta();let tt=null;const X=$("#deX");if(X)X.addEventListener("input",()=>{clearTimeout(tt);tt=setTimeout(()=>{if(MK.com==="auto"||MK.trab==="auto")pinta()},700)});const P=$("#deProy");if(P)P.addEventListener("change",pinta);return r};
  const gd=window.guardarD;if(typeof gd==="function")window.guardarD=function(e){if($("#mkBar")){if(MK.com==="auto")delete e.com;else e.com=MK.com;if(MK.trab==="auto")delete e.trab;else e.trab=MK.trab==="si"}return gd.apply(this,arguments)};
  // ---- editor de Salud (solo 🤝)
  const es=window.editarS;if(typeof es==="function")window.editarS=function(id){const r=es.apply(this,arguments);if(String(id||"").startsWith("par_")||!parActiva())return r;const r0=id?(S.salud||[]).find(x=>x.id===id):null;MK.scom=r0&&r0.com?r0.com:"auto";
    ponerMarcasEnTitulo(botonMarca("com",MK.scom==="auto"?"":MK.scom,r0?efCom("s",r0):false));const b=$("#mkBar [data-mkb]");if(b)b.onclick=()=>cicloMarca(b,e=>{MK.scom=e;return e==="si"||(e==="auto"&&!!r0&&autoCom("s",r0))});return r};
  const dl=window.dlg;if(typeof dl==="function")window.dlg=function(){const m=$("#mkBar");if(m)m.remove();return dl.apply(this,arguments)};
  // guardar Salud: el botón vive en el título; aplicamos el valor al registro recién guardado o editado
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#dlgF button.p");if(!b||!$("#mkBar [data-mkb='com']")||$("#deX"))return;const enS=!!$("#seX"),enM=!!$("#eT");if(!enS&&!enM)return;
    const val=enS?MK.scom:MK.mcom,antes=new Set((enS?S.salud:S.mov||[]).map(x=>x.id)),id0=MK.edId;
    let n=0;const go=()=>{const L=enS?S.salud:S.mov,x=id0?L.find(y=>y.id===id0):L.find(y=>!antes.has(y.id));if(!x){if(++n<20)setTimeout(go,100);return}const nuevo=val==="auto"?undefined:val;if(x.com!==nuevo){if(nuevo)x.com=nuevo;else delete x.com;x.editado=new Date().toISOString();changed();render()}};setTimeout(go,60)},true);
  // ---- editor de movimientos (solo 🤝)
  const em=window.editar;if(typeof em==="function")window.editar=function(id){const r=em.apply(this,arguments);if(!parActiva()||!$("#eT"))return r;const m0=id?(S.mov||[]).find(x=>x.id===id):null;MK.mcom=m0&&m0.com?m0.com:"auto";MK.edId=m0?m0.id:"";
    ponerMarcasEnTitulo(botonMarca("com",MK.mcom==="auto"?"":MK.mcom,m0?efCom("m",m0):false));const b=$("#mkBar [data-mkb]");if(b){b.title=b.title.replace("Compartir con","Mostrar en detalle a");b.onclick=()=>cicloMarca(b,e=>{MK.mcom=e;return e==="si"||(e==="auto"&&!!m0&&autoCom("m",m0))})}return r};
  const es2=window.editarS;window.editarS=function(id){MK.edId=id&&!String(id).startsWith("par_")?id:"";return es2.apply(this,arguments)};
  // ---- tarjetas: íconos pequeños solo cuando aplican
  const ti=window.tarjetaItem;if(typeof ti==="function")window.tarjetaItem=function(x){let h=ti.apply(this,arguments);if(x&&x.k==="d"&&x.e&&!x.e._par){const c=parActiva()&&efCom("d",x.e),t=efTrab(x.e);
    if(c||t)h=h.replace(/(<\/div>\s*)$/,`<span class="mkmini">${c?'<span title="Compartida con tu pareja">🤝</span>':""}${t?'<span title="Trabajo">💼</span>':""}</span>$1`)}return h};
  // ---- menú contextual
  const ad=window.accionesD;if(typeof ad==="function")window.accionesD=function(e){const A=ad.apply(this,arguments);const i=Math.max(0,A.findIndex(a=>Array.isArray(a)&&a[1]==="Seleccionar varios"));
    const ext=[];if(parActiva()&&!e.priv){const c=efCom("d",e);ext.push(["🤝",(c?"No compartir":"Compartir")+" con "+(S.pareja.otro||"mi pareja")+(e.com?"":" (ahora: automático)"),()=>{e.com=c?"no":"si";e.editado=new Date().toISOString();changed();render();syncPar(true)}]);if(e.com)ext.push(["↺","Compartir: volver a automático",()=>{delete e.com;e.editado=new Date().toISOString();changed();render()}])}
    const t=efTrab(e);ext.push(["💼",t?"No es de trabajo":"Es de trabajo",()=>{e.trab=!t;e.editado=new Date().toISOString();changed();render()}]);A.splice(i,0,...ext);return A};
  const am=window.accionesM;if(typeof am==="function")window.accionesM=function(m){const A=am.apply(this,arguments);if(parActiva()){const c=efCom("m",m);A.splice(Math.max(0,A.length-2),0,["🤝",c?"No mostrar en detalle a mi pareja":"Mostrar en detalle a mi pareja",()=>{m.com=c?"no":"si";m.editado=new Date().toISOString();changed();render();syncPar(true)}])}return A};
  // ---- modo Trabajo / Personal también separa las notas
  const ir=window.itemsRango;if(typeof ir==="function")window.itemsRango=function(){const L=ir.apply(this,arguments);const mo=typeof INI!=="undefined"?INI.modo:"ambos";if(mo!=="trabajo"&&mo!=="personal")return L;
    return L.filter(x=>x.k!=="d"||!x.e||x.e._par||(mo==="trabajo"?efTrab(x.e):!efTrab(x.e)))};
});
