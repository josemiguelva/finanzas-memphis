"use strict";
// ================================================================ 💰 FINANZAS EN 5 PESTAÑAS (ene 2027)
// Antes había 10 pestañas. Ahora se ven 6: Inicio · Movimientos · Por revisar · 🔁 Recurrentes · Análisis · Datos
// (Recurrentes sigue a la vista porque así se pidió antes; también está dentro de Movimientos).
// Nada se quitó: las otras 5 vistas siguen igual (mismos nombres internos de TAB, mismas funciones), solo que se abren
// desde una barra segmentada dentro de su grupo:
//   Movimientos → Todos · 🔁 Recurrentes · ⏰ Vencimientos · 🏦 Deudas
//   Análisis    → 📊 Resumen · 📈 Gráficos
//   Datos       → 💾 Datos y respaldo · ⚙️ Reglas
// Los botones originales siguen en el DOM (ocultos), así todo el código que hace TAB="rec" o busca
// #tabs button[data-t="venc"] sigue funcionando.
const FIN_GRUPOS=[
  {t:"mov",sub:[["mov","Todos"],["rec","🔁 Recurrentes"],["venc","⏰ Vencimientos"],["deu","🏦 Deudas"]]},
  {t:"resumen",sub:[["resumen","📊 Resumen"],["graf","📈 Gráficos"]]},
  {t:"cfg",sub:[["cfg","💾 Datos y respaldo"],["reg","⚙️ Reglas"]]}];
// 🔁 Recurrentes sigue siendo una pestaña visible (pedido anterior, protegido por t_fin.py) y además está en la barra de Movimientos
const FIN_VISIBLES=new Set(["rec"]);
const FIN_GRUPO_DE=t=>FIN_GRUPOS.find(g=>g.sub.some(s=>s[0]===t));
// (los botones de la barra llevan también data-t: el código y los atajos que buscan [data-t="venc"] visible siguen funcionando)
function finIr(t){const b=document.querySelector(`#tabs button[data-t="${t}"]`);if(b)b.click();else{TAB=t;render()}}
function finPestanas(){const N=$("#tabs");if(!N||N.dataset.fp5)return;N.dataset.fp5="1";
  for(const g of FIN_GRUPOS)for(const [t] of g.sub)if(t!==g.t&&!FIN_VISIBLES.has(t)){const b=N.querySelector(`button[data-t="${t}"]`);if(b){b.hidden=true;b.dataset.fpOculta="1"}}
  // orden: Inicio · Movimientos · Por revisar · Análisis · Datos (se mueven los botones existentes, no se clonan)
  const an=N.querySelector('button[data-t="resumen"]'),rc=N.querySelector('button[data-t="rec"]'),rv=N.querySelector('button[data-t="rev"]'),ref=rc||rv;if(an&&ref&&ref.nextSibling)N.insertBefore(an,ref.nextSibling)}
function finMarcarGrupo(){const N=$("#tabs");if(!N||typeof MOD==="undefined"||MOD!=="fin")return;const g=FIN_GRUPO_DE(TAB);
  N.querySelectorAll("button[data-t]").forEach(b=>{if(b.hidden)return;const propio=N.querySelector(`button[data-t="${TAB}"]:not([hidden])`),on=b.dataset.t===TAB||(!propio&&g&&b.dataset.t===g.t);b.classList.toggle("on",on);if(on)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")})}
// si la barra superior ya muestra «+ Movimiento» (computador), no se repite dentro de la vista; en el celular sí se ve
function finSinRepetir(){const a=$("#mov5Acc"),b=$("#btnNuevo");if(a)a.hidden=!!(b&&b.offsetParent&&getComputedStyle(b).display!=="none")}
function finBarraSub(){if(typeof MOD==="undefined"||MOD!=="fin")return;const V=$("#view"),g=FIN_GRUPO_DE(TAB);if(!V||!g||V.querySelector(".finSub"))return;
  const et=t=>{const b=document.querySelector(`#tabs button[data-t="${t}"]`),m=b&&b.textContent.match(/\((\d+)\)/);return m?` <span class="finN">${m[1]}</span>`:""};
  const d=document.createElement("div");d.className="finSub seg";d.setAttribute("role","tablist");d.setAttribute("aria-label","Vistas de este grupo");
  d.innerHTML=g.sub.map(([t,l])=>`<button type="button" role="tab" data-fs="${t}" data-t="${t}" class="${t===TAB?"on":""}" aria-selected="${t===TAB}">${esc(l)}${et(t)}</button>`).join("");
  V.prepend(d);d.querySelectorAll("[data-fs]").forEach(b=>b.onclick=()=>{if(b.dataset.fs!==TAB)finIr(b.dataset.fs)})}
const FIN_HASH={"#inicio":"inicio","#movimientos":"mov","#revisar":"rev","#por-revisar":"rev","#analisis":"resumen","#resumen":"resumen","#graficos":"graf","#vencimientos":"venc","#recurrentes":"rec","#deudas":"deu","#reglas":"reg","#datos":"cfg"};
function finDesdeHash(){const t=FIN_HASH[String(location.hash||"").toLowerCase()];if(!t||typeof S==="undefined"||!S)return false;if(typeof irModulo==="function")irModulo("fin");setTimeout(()=>finIr(t),60);return true}
window.addEventListener("hashchange",finDesdeHash);
let FIN_HASH_HECHO=false;
window.addEventListener("load",()=>{finPestanas();
  const r=window.render;if(typeof r==="function")window.render=function(){const x=r.apply(this,arguments);try{if(!FIN_HASH_HECHO&&typeof S!=="undefined"&&S){FIN_HASH_HECHO=true;if(finDesdeHash())return x}finMarcarGrupo();finBarraSub();finSinRepetir()}catch(e){console.warn(e)}return x};
  // una sola acción principal en Finanzas: «+ Movimiento»; «📥 Importar» queda como secundaria
  const n=$("#btnNuevo"),i=$("#btnImp");if(n)n.classList.add("p");if(i){i.classList.remove("p");if(!/📥/.test(i.textContent))i.textContent="📥 Importar";i.title="Extractos, CSV, PDF, mensajes del banco o fotos: todo pasa por una revisión antes de entrar"}});
