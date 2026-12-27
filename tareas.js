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
  // en una tarea se llaman «Subtareas»
  B.querySelectorAll("label,summary,b,span,div").forEach(el=>{if(el.childElementCount===0&&/^Subactividades$/.test(el.textContent.trim()))el.textContent="Subtareas"});
  const sn=$("#hoSubN");if(sn)sn.placeholder="Agregar subtarea y Enter";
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
// subtareas con fecha que siguen pendientes (de tareas visibles según el modo)
function subsPendientes(modo){const out=[];for(const x of S.hogar||[]){if(x.amb?false:ocultoHo(x))continue;const a=x.amb||"";if(modo==="trabajo"&&!(a==="tra"||a.startsWith("proy:")))continue;if(modo==="personal"&&!(a===""||a==="per"))continue;
  for(const s of x.subs||[]){const v=(x.subsF||{})[s.id];if(v&&!s.ok)out.push({x,s,v})}}return out.sort((a,b)=>(a.v.f+(a.v.h||"")).localeCompare(b.v.f+(b.v.h||"")))}
function filaSub(o){const h0=hoyISO(),i=ambInfo(o.x.amb),venc=o.v.f<h0;
  return`<div class="tarea-f sup"><input type="checkbox" data-ssk="${esc(o.x.id+"|"+o.s.id)}" aria-label="Marcar subtarea hecha"><span class="tt click" data-stv="${esc(o.x.id)}">↳ ${esc(o.s.t)} <span class="small muted">· de: ${esc(o.x.titulo)}</span></span><span class="tfa"><span class="chip">${i.ico} ${esc(i.nom)}</span><span class="chip ${venc?"bad":o.v.f===h0?"warn":""}">${esc(fechaCorta(o.v.f))}${o.v.h?" "+esc(o.v.h):""}</span></span></div>`}
document.addEventListener("click",ev=>{const v=ev.target.closest&&ev.target.closest("[data-stv]");if(!v)return;ev.preventDefault();editarTareaU(v.dataset.stv)});
document.addEventListener("change",ev=>{const c=ev.target.closest&&ev.target.closest("[data-stk]");if(!c)return;const x=(S.hogar||[]).find(y=>y.id===c.dataset.stk);if(!x)return;
  marcarHechoHo(x,c.checked);changed();render();if(c.checked)deshacer(`✅ ${String(x.titulo||"Tarea").slice(0,40)}`,()=>{x.hecho=false;x.hechoEn="";if(x.sig){S.hogar=S.hogar.filter(y=>y.id!==x.sig);(S.eliminados=S.eliminados||[]).push({id:x.sig,fecha:new Date().toISOString()});x.sig=""}changed();render()})});
window.addEventListener("load",()=>{
  // Inicio: las que tocan hoy o están vencidas, junto a las demás tareas
  const vi=window.vInicioG;if(typeof vi==="function")window.vInicioG=function(){const r=vi.apply(this,arguments);try{const h0=hoyISO(),L=supPendientes(INI.modo).filter(x=>x.fecha&&x.fecha<=h0).sort((a,b)=>(a.fecha+a.hora).localeCompare(b.fecha+b.hora));
    const SB=subsPendientes(INI.modo).filter(o=>o.v.f<=h0);const H=L.map(filaSuper).join("")+SB.map(filaSub).join("");
    if(H){let card=[...document.querySelectorAll("#view .card h2")].find(h=>/Tareas de hoy y vencidas/.test(h.textContent));
      if(card)card.parentElement.insertAdjacentHTML("beforeend",H);
      else{const a=$("#iVerDia"),col=a&&a.closest(".card")&&a.closest(".card").parentElement;if(col)a.closest(".card").insertAdjacentHTML("afterend",`<div class="card"><h2>☑️ Tareas de hoy y vencidas <span class="small muted">${L.length+SB.length}</span></h2>${H}</div>`)}}}catch(e){console.warn(e)}return r};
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
// =====================================================================================================
// Parte 3: subtareas con fecha, hora y aviso (opcionales), y tareas y subtareas en la Agenda y en los avisos
// =====================================================================================================
const SUBF={id:"",map:{}};
const SUB_AV=[["","Sin aviso"],[0,"A la hora"],[15,"15 min antes"],[60,"1 hora antes"],[180,"3 horas antes"],[1440,"1 día antes"]];
window.addEventListener("load",()=>{
  // el editor recuerda las fechas de las subtareas del registro (y da id fijo a los nuevos, para guardarlas al final)
  const eh=window.editarHo;if(typeof eh==="function")window.editarHo=function(id,pre){if(!id){pre={...(pre||{})};if(!pre.id)pre.id=uid();SUBF.id=pre.id;SUBF.map={}}
    else{const x0=(S.hogar||[]).find(y=>y.id===id);SUBF.id=id;SUBF.map=x0&&x0.subsF?structuredClone(x0.subsF):{}}return eh.call(this,id,pre)};
  // cada subtarea: botón 📅 que muestra fecha, hora y aviso
  const ps=window.pintaSubsHo;if(typeof ps==="function")window.pintaSubsHo=function(){const r=ps.apply(this,arguments);try{const c=$("#hoSubs");if(!c)return r;
    c.querySelectorAll(".hosub").forEach((row,i)=>{const s=HOE.subs[i];if(!s||!s.id)return;const v=SUBF.map[s.id]||{};
      row.insertAdjacentHTML("beforeend",`<button type="button" class="b s ${v.f?"on":""}" data-sfb="${esc(s.id)}" title="Fecha y aviso de esta subtarea">${v.f?"📅 "+esc(fechaCorta(v.f)):"📅"}</button>`);
      row.insertAdjacentHTML("afterend",`<div class="sub-f" data-sfw="${esc(s.id)}" ${v.f?"":"hidden"}><input type="date" data-sff="${esc(s.id)}" value="${esc(v.f||"")}" aria-label="Fecha de la subtarea"><input type="time" data-sfh="${esc(s.id)}" value="${esc(v.h||"")}" aria-label="Hora (opcional)"><select data-sfa="${esc(s.id)}" aria-label="Aviso">${SUB_AV.map(([k,t])=>`<option value="${k}" ${String(v.av??"")===String(k)?"selected":""}>${t}</option>`).join("")}</select><button type="button" class="b s" data-sfx="${esc(s.id)}" title="Quitar fecha">✕</button></div>`)});
    const lee=id=>{const f=(c.querySelector(`[data-sff="${id}"]`)||{}).value||"";if(!f){delete SUBF.map[id];return}const h=(c.querySelector(`[data-sfh="${id}"]`)||{}).value||"",a=(c.querySelector(`[data-sfa="${id}"]`)||{}).value;
      SUBF.map[id]={f,...(h?{h}:{}),...(a!==""&&a!=null?{av:+a}:{})};const b=c.querySelector(`[data-sfb="${id}"]`);if(b){b.textContent="📅 "+fechaCorta(f);b.classList.add("on")}};
    c.querySelectorAll("[data-sfb]").forEach(b=>b.onclick=()=>{const w=c.querySelector(`[data-sfw="${b.dataset.sfb}"]`);if(w){w.hidden=!w.hidden;if(!w.hidden){const i=w.querySelector("input[type=date]");if(i&&!i.value)i.value=($("#hoF")||{}).value||hoyISO();lee(b.dataset.sfb);i&&i.focus()}}});
    c.querySelectorAll("[data-sff],[data-sfh],[data-sfa]").forEach(i=>i.onchange=()=>lee(i.dataset.sff||i.dataset.sfh||i.dataset.sfa));
    c.querySelectorAll("[data-sfx]").forEach(b=>b.onclick=()=>{delete SUBF.map[b.dataset.sfx];pintaSubsHo()});
    if(typeof fxHora24==="function")c.querySelectorAll("[data-sfh]").forEach(i=>{try{fxHora24(i)}catch(e){}})}catch(e){console.warn(e)}return r};
  // al guardar, las fechas quedan en subsF (solo las de subtareas que siguen existiendo)
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#dlgF button.p");if(!b||!$("#hoSubs")||!SUBF.id)return;const id=SUBF.id,mapa=structuredClone(SUBF.map);
    let n=0;const go=()=>{const x=(S.hogar||[]).find(y=>y.id===id);if(!x){if(++n<20)setTimeout(go,80);return}const e=extrasHo({subs:x.subs,subsF:mapa}),antes=JSON.stringify(x.subsF||null);
      if(e.subsF)x.subsF=e.subsF;else delete x.subsF;if(antes!==JSON.stringify(x.subsF||null)){x.editado=new Date().toISOString();changed();render()}};setTimeout(go,90)},true);
  // Agenda: tareas con ámbito (Hogar ya las tenía) y subtareas con fecha
  const ir=window.itemsRango;if(typeof ir==="function")window.itemsRango=function(desde,hasta){const L=ir.apply(this,arguments);try{if(!S)return L;const hog=TD.filtros.hogar!==false;
    for(const x of S.hogar||[]){const vis=!x.amb&&!ocultoHo(x);
      if(x.amb&&x.fecha&&x.fecha>=desde&&x.fecha<=hasta)L.push({k:"ho",fecha:x.fecha,hora:x.hora||"",h:x,amb:true});
      // las próximas veces de una tarea que se repite (previstas; se crean de verdad al marcarla hecha)
      if(((vis&&hog)||x.amb)&&x.rep&&!x.hecho&&x.fecha&&!x.sig){let f=sumaRep(x.fecha,x.rep),n=0;while(f<=hasta&&n<400){if(f>=desde)L.push({k:"ho",fecha:f,hora:x.hora||"",h:x,prev:true});f=sumaRep(f,x.rep);n++}}
      if((vis&&hog)||x.amb)for(const s of x.subs||[]){const v=(x.subsF||{})[s.id];if(v&&!s.ok&&v.f>=desde&&v.f<=hasta)L.push({k:"ho",fecha:v.f,hora:v.h||"",h:x,sub:s})}}
    L.sort((a,b)=>a.fecha.localeCompare(b.fecha)||(a.hora||"").localeCompare(b.hora||""))}catch(e){console.warn(e)}return L};
  const ti=window.tarjetaItem;if(typeof ti==="function")window.tarjetaItem=function(x){if(x&&x.k==="ho"&&(x.sub||x.amb||x.prev)){const h=x.h,i=ambInfo(h.amb);
      if(x.prev)return`<div class="it hoag prev" title="Prevista: se crea al marcar hecha la anterior"><div class="ih">${x.hora?`<span class="hr2">${esc(x.hora)}</span>`:""}<b class="click" data-stv="${esc(h.id)}">🔁 ${esc(h.titulo)}</b><span class="sp"></span><span class="chip">${i.ico} ${esc(i.nom)}</span></div><div class="small muted">prevista · ${esc(repTxt(h.rep))}</div></div>`;
      if(x.sub)return`<div class="it hoag sub"><div class="ih">${x.hora?`<span class="hr2">${esc(x.hora)}</span>`:""}<input type="checkbox" data-ssk="${esc(h.id+"|"+x.sub.id)}" aria-label="Marcar subtarea hecha"><b class="click" data-stv="${esc(h.id)}">↳ ${esc(x.sub.t)}</b><span class="sp"></span><span class="chip">${i.ico} ${esc(i.nom)}</span></div><div class="small muted">de: ${esc(h.titulo)}${x.sub.resp?" · 👤 "+esc(x.sub.resp):""}</div></div>`;
      return`<div class="it hoag ${h.hecho?"hecha":""}"><div class="ih">${h.hora?`<span class="hr2">${esc(h.hora)}</span>`:""}<b class="click" data-stv="${esc(h.id)}">✅ ${esc(h.titulo)}</b><span class="sp"></span><span class="chip">${i.ico} ${esc(i.nom)}</span></div></div>`}
    return ti.apply(this,arguments)};
  // avisos (Telegram y notificaciones): tareas con ámbito (solo a ti) y subtareas con aviso
  const la=window.listaAvisos;if(typeof la==="function")window.listaAvisos=function(){const out=la.apply(this,arguments);try{const yo=yoHo(),disc=S.avisos&&S.avisos.discreto,lim=Date.now()+8*864e5,ahora=Date.now();
    const pon=(id,f,h,min,txt)=>{const t=new Date(f+"T"+(h||"08:00")+":00").getTime()-min*60000;if(t<ahora-36e5||t>lim)return;out.push({id:id.replace(/[^\w-]/g,"_").slice(0,80),t,txt})};
    for(const x of S.hogar||[]){if(x.hecho)continue;const vis=!x.amb&&!ocultoHo(x),paraMi=x.amb||!x.avisar.length||x.avisar.includes(yo);if(!paraMi||(!vis&&!x.amb))continue;const i=ambInfo(x.amb);
      if(x.amb&&x.fecha&&x.avisoMin>=0)pon("ta"+x.id,x.fecha,x.hora,x.avisoMin,disc?"✅ Tienes una tarea.":`${i.ico} ${x.titulo}${x.hora?" — "+x.hora:""}`);
      for(const s of x.subs||[]){const v=(x.subsF||{})[s.id];if(!v||s.ok||v.av==null)continue;pon("ts"+x.id+s.id,v.f,v.h||x.hora,v.av,disc?"✅ Tienes una subtarea.":`${i.ico} ↳ ${s.t}${v.h?" — "+v.h:""}\nde: ${x.titulo}`)}}}catch(e){console.warn(e)}return out};
});
// marcar una subtarea desde la Agenda o Inicio
document.addEventListener("change",ev=>{const c=ev.target.closest&&ev.target.closest("[data-ssk]");if(!c)return;const [hid,sid]=c.dataset.ssk.split("|"),x=(S.hogar||[]).find(y=>y.id===hid),s=x&&(x.subs||[]).find(y=>y.id===sid);if(!s)return;
  s.ok=c.checked;tocaHo(x);changed();render();if(c.checked)deshacer(`↳ ${String(s.t).slice(0,40)}`,()=>{s.ok=false;tocaHo(x);changed();render()})});
// =====================================================================================================
// Parte 4: «Lo hice» con historial, «contar desde que la hice» y nota ligada
// =====================================================================================================
const HIST={nota:"",ref:""};
const yoT=()=>typeof yoHo==="function"?yoHo():"Yo";
function difDias(a,b){return Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5)}
window.addEventListener("load",()=>{
  // cada vez que se marca hecha (desde donde sea) queda en el historial; la siguiente repetición lo hereda
  const mh=window.marcarHechoHo;if(typeof mh==="function")window.marcarHechoHo=function(x,ok){const era=!!(x&&x.hecho);
    if(x&&ok&&!era){const h={f:new Date().toISOString(),q:yoT()};if(HIST.nota)h.n=HIST.nota.slice(0,1000);if(HIST.ref)h.ref=HIST.ref;x.hist=[...(x.hist||[]),h].slice(-300)}
    HIST.nota="";HIST.ref="";const sigAntes=x&&x.sig;const r=mh.apply(this,arguments);
    // la siguiente repetición: con «contar desde que la hice» se cuenta desde hoy; sus subtareas (que reciben ids nuevos)
    // conservan sus fechas y avisos, corridos al mismo ritmo que la tarea
    try{if(x&&ok&&!era&&x.rep&&x.sig&&x.sig!==sigAntes){const n=(S.hogar||[]).find(y=>y.id===x.sig);if(n){
      if(x.repDesde==="hecha"){n.fecha=sumaRep(hoyISO(),x.rep);if(typeof aviso==="function")aviso(`🔁 Siguiente: ${fechaCorta(n.fecha)}`)}
      const dd=x.fecha&&n.fecha?difDias(x.fecha,n.fecha):0,F={};(x.subs||[]).forEach((s,i)=>{const v=(x.subsF||{})[s.id],ns=(n.subs||[])[i];if(v&&ns)F[ns.id]={...v,f:masDias(v.f,dd)}});
      if(Object.keys(F).length)n.subsF=F;else delete n.subsF;n.editado=new Date().toISOString()}}}catch(e){console.warn(e)}
    return r};
});
// ---------- en el editor: «Contar desde», «✅ Lo hice» e historial
function tarExtras(){const B=$("#dlgB");if(!B||!$("#hoTit")||$("#tarLoHice"))return;const x0=(S.hogar||[]).find(y=>y.id===SUBF.id);
  // contar desde (junto a «Repetir»)
  const rn=$("#hoRepN");if(rn){const lab=rn.closest("label");if(lab&&!$("#tarDesde"))lab.insertAdjacentHTML("afterend",`<label id="tarDesdeL" ${rn.value?"":"hidden"}>Contar la próxima desde<select id="tarDesde"><option value="">la fecha prevista</option><option value="hecha" ${x0&&x0.repDesde==="hecha"?"selected":""}>el día que la hice</option></select></label>`);
    rn.addEventListener("change",()=>{const l=$("#tarDesdeL");if(l)l.hidden=!rn.value})}
  // historial
  const H=(x0&&x0.hist)||[];
  const tit=$("#hoTit"),lt=tit&&tit.closest("label");
  if(x0&&!x0.hecho&&lt)lt.insertAdjacentHTML("afterend",`<div id="tarLoHice" class="tar-lh"><button type="button" class="b p" id="tarLH">✅ Lo hice</button><span class="small muted">Marca hecha esta vez y deja una nota${x0.rep?"; la siguiente queda programada":""}.</span></div>`);
  else if(lt)lt.insertAdjacentHTML("afterend",'<i id="tarLoHice" hidden></i>');
  if(H.length){B.insertAdjacentHTML("beforeend",`<details class="tar-hist"><summary>🕘 Historial <span class="small muted">${H.length} ${H.length===1?"vez":"veces"}</span></summary>${H.slice().reverse().map(h=>`<div class="small tar-hi"><b>${esc(new Date(h.f).toLocaleString("es-CO",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hour12:false}))}</b>${h.q?" · "+esc(h.q):""}${h.n?`<div>${esc(h.n)}</div>`:""}${h.ref&&(S.diario||[]).some(e=>e.id===h.ref)?`<a href="#" data-thn="${esc(h.ref)}">📝 Ver nota</a>`:""}</div>`).join("")}</details>`)}
  const lh=$("#tarLH");if(lh)lh.onclick=()=>loHice(x0)}
function loHice(x){if(!x)return;dlg(`✅ ${x.titulo}`,`<label>¿Cómo te fue? <span class="small muted">(opcional)</span><textarea id="lhN" rows="3" placeholder="Ej.: cambié el filtro, estaba muy sucio"></textarea></label>
  <p class="small muted">Para fotos, videos o audios usa la nota ligada: queda en tu Agenda y conectada a esta tarea.</p>`,[["Cancelar","",()=>{cerrar();editarTareaU(x.id)}],["📝 Hecho y abrir nota","",()=>hecho(true)],["✅ Hecho","p",()=>hecho(false)]]);
  const hecho=conNota=>{const n=($("#lhN")||{}).value||"";HIST.nota=n.trim();HIST.ref="";let e=null;
    if(conNota){const ah=new Date().toISOString();e={id:uid(),tipo:"nota",fecha:hoyISO(),hora:hmDe(new Date()),titulo:"✅ "+String(x.titulo||"Tarea").slice(0,280),texto:n.trim(),etiquetas:[],adjuntos:[],creado:ah,editado:ah};
      if(x.amb)e.trab=x.amb==="tra";(S.diario=S.diario||[]).push(e);HIST.ref=e.id;if(typeof ligar==="function")ligar("ho:"+x.id,"d:"+e.id)}
    marcarHechoHo(x,true);changed();cerrar();render();aviso("✅ Hecho");if(e&&typeof editarD==="function")setTimeout(()=>editarD(e.id),120)}}
document.addEventListener("click",ev=>{const a=ev.target.closest&&ev.target.closest("[data-thn]");if(!a)return;ev.preventDefault();if(typeof verD==="function"){cerrar();verD(a.dataset.thn)}});
// «contar desde» se guarda con el resto
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#dlgF button.p");if(!b||!$("#tarDesde")||!SUBF.id)return;const id=SUBF.id,v=$("#tarDesde").value,conRep=!!($("#hoRepN")||{}).value;
  let n=0;const go=()=>{const x=(S.hogar||[]).find(y=>y.id===id);if(!x){if(++n<20)setTimeout(go,80);return}const antes=x.repDesde||"";if(v==="hecha"&&conRep)x.repDesde="hecha";else delete x.repDesde;if(antes!==(x.repDesde||"")){x.editado=new Date().toISOString();changed()}};setTimeout(go,100)},true);
window.addEventListener("load",()=>{const eh=window.editarHo;if(typeof eh==="function")window.editarHo=function(){const r=eh.apply(this,arguments);setTimeout(tarExtras,80);return r}});
// =====================================================================================================
// Parte 5: cada módulo muestra sus tareas (Hogar ya las lista en sus pendientes) y filtro por ámbito en Agenda › Tareas
// =====================================================================================================
TAR.filtro="";
function tareasDeProy(id){const k="proy:"+id;return(S.hogar||[]).filter(x=>x.amb===k)}
window.addEventListener("load",()=>{
  // Proyecto abierto: «✅ Tareas del proyecto»
  const vp=window.vProyecto;if(typeof vp==="function")window.vProyecto=function(){const h=vp.apply(this,arguments);try{const p=proyAct();if(!p)return h;const T=tareasDeProy(p.id),P=T.filter(x=>!x.hecho).sort((a,b)=>((a.fecha||"9")+a.hora).localeCompare((b.fecha||"9")+b.hora)),H=T.filter(x=>x.hecho).sort((a,b)=>String(b.hechoEn).localeCompare(String(a.hechoEn))).slice(0,10);
    return h+`<div class="card" id="supProy"><div class="ih"><h2 style="margin:0">✅ Tareas del proyecto <span class="small muted">${P.length}</span></h2><span class="sp"></span><button class="b s p" data-supproy="${esc(p.id)}">＋ Tarea</button></div>
      ${P.map(filaSuper).join("")||'<p class="small muted">Sin tareas pendientes. Las que crees aquí tienen fecha, aviso, repetición, subtareas e historial.</p>'}
      ${H.length?`<details><summary class="small">Hechas recientes (${H.length})</summary>${H.map(x=>`<div class="tarea-f hecha"><span class="tt click" data-stv="${esc(x.id)}">${esc(x.titulo)}</span><span class="tfa"><span class="small muted">${x.hechoEn?esc(fechaCorta(String(x.hechoEn).slice(0,10))):""}</span></span></div>`).join("")}</details>`:""}</div>`}catch(e){console.warn(e);return h}};
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-supproy]");if(!b)return;ev.preventDefault();editarTareaU(null,{amb:"proy:"+b.dataset.supproy})});
  // Agenda › Tareas: filtro por ámbito
  const vt=window.vTareas;if(typeof vt==="function")window.vTareas=function(){const h=vt.apply(this,arguments);const F=[["","Todas"],["hog","🏡 Hogar"],["per","👤 Personal"],["tra","💼 Trabajo"],["proy","🎯 Proyectos"]];
    const bar=`<div class="filters" id="supFil" role="radiogroup" aria-label="Filtrar por ámbito">${F.map(([k,l])=>`<button class="b s ${TAR.filtro===k?"p":""}" data-supf="${k}" role="radio" aria-checked="${TAR.filtro===k}">${l}</button>`).join("")}</div>`;
    return h.replace(/(<div class="card" id="supCard">[\s\S]*?<\/p>)/,"$1"+bar)};
  document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-supf]");if(!b)return;ev.preventDefault();TAR.filtro=b.dataset.supf;render()});
  // el filtro se aplica a la lista de tareas completas
  const sp=supPendientes;supPendientes=function(modo){const L=sp(modo);if(typeof MOD==="undefined"||MOD!=="dia"||!TAR.filtro)return L;const f=TAR.filtro;
    return L.filter(x=>{const a=x.amb||"";return f==="hog"?!a:f==="per"?a==="per":f==="tra"?a==="tra":f==="proy"?a.startsWith("proy:"):true})};
});
// =====================================================================================================
// Personas en las tareas (el editor único de tareas): @ y sugerencias en el título y la nota, y la ficha de cada persona muestra sus tareas
// =====================================================================================================
if(typeof CAMPOS_ESC!=="undefined")for(const k of ["hoTit","hoNota"])if(!CAMPOS_ESC.includes(k))CAMPOS_ESC.push(k);
// al guardar una tarea, las personas nuevas mencionadas con @[…] quedan como fichas (igual que en las notas)
document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("#dlgF button.p");if(!b||!$("#hoSubs")||typeof asegurarFichas!=="function")return;
  try{asegurarFichas((($("#hoTit")||{}).value||"")+" "+(($("#hoNota")||{}).value||""))}catch(e){}},true);
function tareasDePersona(f){const ks=new Set([f.nombre,...(f.alias||[])].map(claveF));const es=n=>ks.has(claveF(n))||(typeof fichaDe==="function"&&fichaDe(n,"persona")===f);
  return(S.hogar||[]).filter(x=>(x.personas||[]).some(es)||(x.resp||[]).some(es)||(x.subs||[]).some(s=>s.resp&&es(s.resp))||menciones((x.titulo||"")+" "+(x.nota||"")).some(m=>m.tipo==="persona"&&es(m.nombre)))}
window.addEventListener("load",()=>{const vf=window.vFichas;if(typeof vf!=="function")return;
  window.vFichas=function(){const h=vf.apply(this,arguments);try{const f=(S.fichas||[]).find(y=>y.id===TD.ficha);if(!f||f.tipo!=="persona")return h;const T=tareasDePersona(f);if(!T.length)return h;
    const P=T.filter(x=>!x.hecho).sort((a,b)=>((a.fecha||"9")+a.hora).localeCompare((b.fecha||"9")+b.hora)),H=T.filter(x=>x.hecho).sort((a,b)=>String(b.hechoEn).localeCompare(String(a.hechoEn))).slice(0,10);
    return h+`<div class="card" id="tarPer"><h2 style="margin:0 0 6px">✅ Tareas con ${esc(f.nombre)} <span class="small muted">${P.length}</span></h2>${P.map(filaSuper).join("")||'<p class="small muted">Sin tareas pendientes.</p>'}
      ${H.length?`<details><summary class="small">Hechas recientes (${H.length})</summary>${H.map(x=>`<div class="tarea-f hecha"><span class="tt click" data-stv="${esc(x.id)}">${esc(x.titulo)}</span><span class="tfa"><span class="small muted">${x.hechoEn?esc(fechaCorta(String(x.hechoEn).slice(0,10))):""}</span></span></div>`).join("")}</details>`:""}</div>`}catch(e){console.warn(e);return h}}});
