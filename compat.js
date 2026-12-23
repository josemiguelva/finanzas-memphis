"use strict";
// =====================================================================================================
// Memphis · COMPATIBILIDAD DE DATOS ENTRE VERSIONES
// 1) Conservar lo desconocido: migrar() reconstruye cada registro solo con los campos que esta versión conoce
//    (es la defensa contra inyección de HTML y se mantiene). Aquí, los campos que el normalizador NI SIQUIERA LEYÓ
//    —los que añadió una versión más nueva— se devuelven al registro, limpios: solo texto, números, sí/no, null,
//    listas y objetos simples, con límites de tamaño y profundidad. No se muestran en ningún lado: solo se guardan,
//    para que una versión vieja no le borre datos a una nueva.
// 2) Aviso de versión: si los datos vienen de una versión con formato mayor, Memphis avisa y no sincroniza con
//    Dropbox hasta actualizarse (los cambios siguen guardándose en este dispositivo).
// No cambia el formato ni migra datos. Cargar justo después de app.js.
// =====================================================================================================
const COMPAT={ver:1,nuevo:null,avisado:false,stats:{conservados:0}};
const COMPAT_KEY=/^[A-Za-z_$][\w$-]{0,40}$/,COMPAT_MAL=new Set(["__proto__","constructor","prototype"]);
function compatLimpio(v,d=0){if(v===null||typeof v==="boolean")return v;if(typeof v==="number")return Number.isFinite(v)?v:undefined;if(typeof v==="string")return v.slice(0,20000);
  if(d>=4)return undefined;if(Array.isArray(v))return v.slice(0,200).map(x=>compatLimpio(x,d+1)).filter(x=>x!==undefined);
  if(typeof v==="object"&&Object.getPrototypeOf(v)===Object.prototype){const o={};let n=0;for(const k of Object.keys(v)){if(n>=50)break;if(!COMPAT_KEY.test(k)||COMPAT_MAL.has(k))continue;const x=compatLimpio(v[k],d+1);if(x!==undefined){o[k]=x;n++}}return o}
  return undefined}
(function(){const m0=window.migrar;if(typeof m0!=="function")return;COMPAT.base=m0;
  window.migrar=function(st){if(!st||typeof st!=="object"||Array.isArray(st))return m0.apply(this,arguments);
    // ---- 2) ¿datos de una versión más nueva?
    const fIn=+st.formato||0,cIn=+st.compatVer||0;if(fIn>FORMATO||cIn>COMPAT.ver){COMPAT.nuevo={formato:fIn,compat:cIn};compatAviso()}
    // ---- 1) registrar qué campos lee cada normalizador
    const TODO=Symbol("todo"),leidos=new WeakMap(),crudos={},sP=Object.assign({},st);
    for(const k of Object.keys(st)){const L=st[k];if(!Array.isArray(L)||!L.length||k==="papelera"||k==="papelera2")continue;
      if(!L.some(x=>x&&typeof x==="object"&&!Array.isArray(x)&&x.id!=null))continue;const M=new Map();crudos[k]=M;
      sP[k]=L.map(x=>{if(!x||typeof x!=="object"||Array.isArray(x)||x.id==null)return x;M.set(String(x.id),x);const S0=new Set();
        const p=new Proxy(x,{get(t,key,r){if(typeof key==="string")S0.add(key);return Reflect.get(t,key,r)},has(t,key){if(typeof key==="string")S0.add(key);return Reflect.has(t,key)},
          ownKeys(t){S0.add(TODO);return Reflect.ownKeys(t)},getOwnPropertyDescriptor(t,key){if(typeof key==="string")S0.add(key);return Reflect.getOwnPropertyDescriptor(t,key)}});
        leidos.set(x,S0);return p})}
    let r;try{r=m0.call(this,sP)}catch(e){console.warn("compat: se carga sin conservar campos nuevos",e);return m0.call(this,st)}
    // ---- devolver los campos que nadie leyó (los de una versión más nueva)
    try{for(const [k,M] of Object.entries(crudos)){const L=r&&r[k];if(!Array.isArray(L))continue;
        for(const o of L){if(!o||typeof o!=="object"||o.id==null)continue;const x=M.get(String(o.id));if(!x)continue;const S0=leidos.get(x);if(!S0||S0.has(TODO))continue;
          const extra={};let tam=0;for(const key of Object.keys(x)){if(S0.has(key)||key in o||!COMPAT_KEY.test(key)||COMPAT_MAL.has(key))continue;const v=compatLimpio(x[key]);if(v===undefined)continue;
            const t=JSON.stringify(v).length;if(tam+t>20000)continue;tam+=t;extra[key]=v}
          for(const [key,v] of Object.entries(extra)){o[key]=v;COMPAT.stats.conservados++}}}
      if(r&&typeof r==="object")r.compatVer=Math.max(cIn,COMPAT.ver)}catch(e){console.warn("compat",e)}
    return r}})();
function compatAviso(){if(COMPAT.avisado)return;COMPAT.avisado=true;setTimeout(()=>{try{aviso("⚠️ Tus datos vienen de una versión más nueva de Memphis. Actualiza la app (ciérrala y ábrela de nuevo) antes de editar. Mientras tanto no se sincroniza con Dropbox; lo que hagas queda guardado aquí.")}catch(e){}},1500)}
window.addEventListener("load",()=>{
  // no subir a Dropbox con una versión más vieja que los datos
  const ds=window.dbxSync;if(typeof ds==="function")window.dbxSync=async function(motivo){if(COMPAT.nuevo){try{status("⚠️ Datos de una versión más nueva: actualiza Memphis para sincronizar")}catch(e){}if(motivo==="manual")compatAviso();return}return ds.apply(this,arguments)};
  // aparece en 🩺 Estado como problema (punto rojo en Ajustes)
  const pe=window.problemasEstado;if(typeof pe==="function")window.problemasEstado=function(){const P=pe.apply(this,arguments);if(COMPAT.nuevo)P.push("🧬 Datos de una versión más nueva: actualiza Memphis");return P}});
