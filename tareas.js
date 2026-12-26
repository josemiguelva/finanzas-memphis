"use strict";
// =====================================================================================================
// Memphis · ✅ SÚPER TAREAS (parte 2: editor único con ámbitos)
// Una tarea completa es un registro de S.hogar (el modelo más completo que ya existía: fecha, hora, repetición, aviso,
// subtareas, responsables, notas, adjuntos, costo) con un ámbito opcional (amb):
//   sin ámbito = 🏡 Hogar (compartida con la pareja, como siempre) · "per" 👤 Personal · "tra" 💼 Trabajo · "proy:<id>" 🎯 Proyecto.
// Las de ámbito personal, trabajo o proyecto son siempre privadas (lo garantiza normHo).
// El editor es el mismo de Hogar (con sus secciones plegables); esta capa agrega el selector de ámbito arriba y
// oculta lo que solo tiene sentido en Hogar. Las «- [ ]» de las notas siguen siendo tareas simples, como antes.
// =====================================================================================================
const TAR={on:false,id:"",amb:""};
const AMB_T=[["","🏡","Hogar"],["per","👤","Personal"],["tra","💼","Trabajo"]];
function ambInfo(a){a=a||"";if(a.startsWith("proy:")){const p=(S.proy||[]).find(x=>x.id===a.slice(5));return{ico:"🎯",nom:p?p.nombre:"Proyecto"}}const t=AMB_T.find(x=>x[0]===a)||AMB_T[0];return{ico:t[1],nom:t[2]}}
const esTareaSup=x=>!!x&&(!!x.amb||!x.hecho||!!x.rep);
// ámbito sugerido según dónde estás
function ambPorContexto(){if(typeof MOD!=="undefined"){if(MOD==="hog")return"";if(MOD==="proy"&&typeof PR!=="undefined"&&PR.id)return"proy:"+PR.id}
  if(typeof INI!=="undefined"&&INI.modo==="trabajo")return"tra";return"per"}
// ---------- abrir el editor
function editarTareaU(id,o){o=o||{};const x0=id?(S.hogar||[]).find(y=>y.id===id):null;if(id&&!x0)return;
  TAR.on=true;TAR.id=x0?x0.id:uid();TAR.amb=x0?(x0.amb||""):(o.amb!=null?o.amb:ambPorContexto());
  editarHo(x0?x0.id:null,x0?undefined:{id:TAR.id,hecho:false,titulo:o.titulo||"",fecha:o.fecha||hoyISO(),hora:o.hora||"",tipo:"t_otro",...(TAR.amb?{amb:TAR.amb}:{})});
  setTimeout(tarArmar,60)}
function tarArmar(){const B=$("#dlgB");if(!B||!$("#hoTit")||$("#tarAmb"))return;
  const pareja=typeof parHo==="function"&&parHo(),P=(S.proy||[]).filter(p=>!["terminado","archivado","cancelado"].includes(p.estado));
  B.insertAdjacentHTML("afterbegin",`<div id="tarAmb" class="tar-amb" role="radiogroup" aria-label="Ámbito de la tarea">
    ${AMB_T.map(([k,i,n])=>`<button type="button" role="radio" data-tamb="${k}">${i} ${n}</button>`).join("")}
    ${P.length?`<select id="tarProy" aria-label="Proyecto"><option value="">🎯 Proyecto…</option>${P.map(p=>`<option value="${esc(p.id)}">${esc(p.nombre)}</option>`).join("")}</select>`:""}
    <span class="small muted" id="tarAmbN"></span></div>`);
  const pinta=()=>{const a=TAR.amb,hog=!a;B.querySelectorAll("[data-tamb]").forEach(b=>{const on=b.dataset.tamb===a;b.classList.toggle("on",on);b.setAttribute("aria-checked",on)});
    const sp=$("#tarProy");if(sp)sp.value=a.startsWith("proy:")?a.slice(5):"";
    $("#tarAmbN").textContent=hog?(pareja?`Compartida con ${otroHo()}`:"Del hogar"):"🔒 Solo tú la ves";
    // lo que solo aplica en Hogar
    for(const el of [$(".ho6-at"),$("#hoAvP"),$("#hoPriv")&&$("#hoPriv").closest("label")])if(el)el.hidden=!hog;
    const tt=$("#dlgH .ho6-tt > span:first-child");if(tt)tt.textContent=($("#hoTit").dataset.tarNuevo?"✅ Nueva tarea":"✅ Tarea");const cx=$("#ho6Ctx");if(cx){const i=ambInfo(a);cx.textContent=i.ico+" "+i.nom}};
  const x0=(S.hogar||[]).find(y=>y.id===TAR.id);if(!x0)$("#hoTit").dataset.tarNuevo="1";
  $("#hoTit").placeholder="¿Qué hay que hacer? Ej.: limpiar el filtro de la cafetera";
  B.querySelectorAll("[data-tamb]").forEach(b=>b.onclick=()=>{const prev=TAR.amb;TAR.amb=b.dataset.tamb;
    if(!TAR.amb&&prev&&pareja&&!confirm(`Al pasarla a 🏡 Hogar se comparte con ${otroHo()}. ¿Continuar?`)){TAR.amb=prev;return}pinta()});
  const sp=$("#tarProy");if(sp)sp.onchange=()=>{if(sp.value)TAR.amb="proy:"+sp.value;pinta()};
  pinta()}
// al guardar: el ámbito elegido queda en el registro (normHo fuerza la privacidad si tiene ámbito)
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#dlgF button.p");if(!b||!$("#tarAmb")||!TAR.on)return;const id=TAR.id,amb=TAR.amb;
  let n=0;const go=()=>{const x=(S.hogar||[]).find(y=>y.id===id);if(!x){if(++n<20)setTimeout(go,80);return}
    const antes=x.amb||"";if(amb)x.amb=amb;else delete x.amb;if(amb)x.priv=true;else if(antes&&x.priv)x.priv=false;
    if(antes!==amb||amb){x.editado=new Date().toISOString();changed();render()}TAR.on=false};setTimeout(go,60)},true);
// ---------- listas
function supPendientes(modo){const L=(S.hogar||[]).filter(x=>!x.hecho&&esTareaSup(x)&&(x.amb||!ocultoHo(x)));
  if(modo==="trabajo")return L.filter(x=>x.amb==="tra"||String(x.amb||"").startsWith("proy:"));if(modo==="personal")return L.filter(x=>!x.amb||x.amb==="per");return L}
function filaSuper(x){const h0=hoyISO(),venc=x.fecha&&x.fecha<h0,i=ambInfo(x.amb),ns=(x.subs||[]).length,ok=(x.subs||[]).filter(s=>s.ok).length;
  return`<div class="tarea-f sup"><input type="checkbox" data-stk="${esc(x.id)}" aria-label="Marcar hecha"><span class="tt click" data-stv="${esc(x.id)}">${esc(x.titulo||"(sin título)")}</span><span class="tfa">
    <span class="chip" title="${esc(i.nom)}">${i.ico} ${esc(i.nom)}</span>${x.fecha?`<span class="chip ${venc?"bad":x.fecha===h0?"warn":""}">${esc(fechaCorta(x.fecha))}${x.hora?" "+esc(x.hora):""}</span>`:""}
    ${x.rep?`<span class="chip" title="${esc(repTxt(x.rep))}">🔁</span>`:""}${ns?`<span class="chip" title="Subtareas">↳ ${ok}/${ns}</span>`:""}</span></div>`}
document.addEventListener("click",ev=>{const v=ev.target.closest&&ev.target.closest("[data-stv]");if(!v)return;ev.preventDefault();editarTareaU(v.dataset.stv)});
document.addEventListener("change",ev=>{const c=ev.target.closest&&ev.target.closest("[data-stk]");if(!c)return;const x=(S.hogar||[]).find(y=>y.id===c.dataset.stk);if(!x)return;
  marcarHechoHo(x,c.checked);changed();render();if(c.checked)deshacer(`✅ ${String(x.titulo||"Tarea").slice(0,40)}`,()=>{x.hecho=false;x.hechoEn="";if(x.sig){S.hogar=S.hogar.filter(y=>y.id!==x.sig);(S.eliminados=S.eliminados||[]).push({id:x.sig,fecha:new Date().toISOString()});x.sig=""}changed();render()})});
window.addEventListener("load",()=>{
  // Inicio: las que tocan hoy o están vencidas, junto a las demás tareas
  const vi=window.vInicioG;if(typeof vi==="function")window.vInicioG=function(){const r=vi.apply(this,arguments);try{const h0=hoyISO(),L=supPendientes(INI.modo).filter(x=>x.fecha&&x.fecha<=h0).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora));
    if(L.length){let card=[...document.querySelectorAll("#view .card h2")].find(h=>/Tareas de hoy y vencidas/.test(h.textContent));
      if(card)card.parentElement.insertAdjacentHTML("beforeend",L.map(filaSuper).join(""));
      else{const a=$("#iVerDia"),col=a&&a.closest(".card")&&a.closest(".card").parentElement;if(col)a.closest(".card").insertAdjacentHTML("afterend",`<div class="card"><h2>☑️ Tareas de hoy y vencidas <span class="small muted">${L.length}</span></h2>${L.map(filaSuper).join("")}</div>`)}}}catch(e){console.warn(e)}return r};
  // Agenda › Tareas: las tareas completas arriba, agrupadas
  const vt=window.vTareas;if(typeof vt==="function")window.vTareas=function(){const h=vt.apply(this,arguments),h0=hoyISO(),L=supPendientes("ambos").sort((a,b)=>((a.fecha||"9")+a.hora).localeCompare((b.fecha||"9")+b.hora));
    const G=[["⚠️ Vencidas",L.filter(x=>x.fecha&&x.fecha<h0)],["📌 Hoy",L.filter(x=>x.fecha===h0)],["🗓️ Próximas",L.filter(x=>x.fecha>h0)],["📝 Sin fecha",L.filter(x=>!x.fecha)]].filter(([,l])=>l.length);
    return`<div class="card" id="supCard"><div class="ih"><h2 style="margin:0">✅ Tareas completas <span class="small muted">${L.length}</span></h2><span class="sp"></span><button class="b s p" id="supN">＋ Tarea completa</button></div>
      <p class="small muted">Con fecha, aviso, repetición, subtareas y notas. Elige si es de 🏡 Hogar (compartida), 👤 Personal, 💼 Trabajo o de un 🎯 Proyecto.</p>
      ${G.map(([n,l])=>`<div class="small muted" style="margin-top:8px"><b>${n}</b></div>${l.map(filaSuper).join("")}`).join("")||'<p class="small muted">No tienes tareas completas pendientes.</p>'}</div>`+h};
  document.addEventListener("click",ev=>{if(ev.target.closest&&ev.target.closest("#supN")){ev.preventDefault();editarTareaU(null,{})}});
  // Hogar: botón para una tarea del hogar (pendiente) además de anotar actividades
  const vc=window.vCasa;if(typeof vc==="function")window.vCasa=function(){const r=vc.apply(this,arguments);try{const v=$("#view");if(v&&!$("#supHog")){const c=v.querySelector(".card");if(c)c.insertAdjacentHTML("beforebegin",`<div class="filters" id="supHog"><button class="b p" id="supHogB">✅ Nueva tarea del hogar</button><span class="small muted">Con fecha, aviso y repetición; se comparte con tu familia.</span></div>`);const b=$("#supHogB");if(b)b.onclick=()=>editarTareaU(null,{amb:""})}}catch(e){console.warn(e)}return r};
  // Inicio ↗ con el tipo «Tarea»: abre la tarea completa con lo escrito
  const ag=window.abrirGrandeI;if(typeof ag==="function")window.abrirGrandeI=function(){if(typeof INI!=="undefined"&&INI.forzar==="tarea")return editarTareaU(null,{});return ag.apply(this,arguments)}});
