"use strict";
// Memphis · 💊 MEDICACIÓN: cada medicamento con su plan (cada N horas u horas fijas, desde, días o continuo), las
// tomas reales (hora y dosis dadas), atrasos con la opción de correr el horario o mantenerlo, avisos por Telegram,
// y su relación con la persona, la enfermedad o la cita. Vive dentro de los registros de Salud (r.meds).
const MD={ver:""};
const ms2=t=>new Date(t).getTime();
const hhmmD=d=>String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
const cuandoMd=t=>{const d=new Date(t),f=fISO(d),h=hoyISO();return(f===h?"hoy":f===masDias(h,1)?"mañana":f===masDias(h,-1)?"ayer":fechaCorta(f))+" "+hhmmD(d)};
function medsTodos(){const L=[];for(const r of S.salud||[]){if(r._par)continue;(r.meds||[]).forEach((m,i)=>{if(!m.id)m.id=r.id+"_m"+i;L.push({r,m})})}return L}
const medPor=id=>medsTodos().find(x=>x.m.id===id);
const iniMed=(m,r)=>m.desde||r.fecha;
function planMed(m,r,desde,hasta){const out=[],ini=iniMed(m,r),fin=finMed(m,r),tf=Math.min(hasta,ms2(fin+"T23:59:59")),hoy=hoyISO();if(m.susp&&m.susp<=hoy)return out;
  if(m.modo==="fijo"){const H=(m.horas&&m.horas.length?m.horas:[m.hora||"08:00"]).slice().sort();let f=fISO(new Date(Math.max(desde,ms2(ini+"T00:00:00"))));
    for(let n=0;n<400&&f<=fin;n++,f=masDias(f,1)){for(const h of H){const t=ms2(f+"T"+h+":00");if(t>=desde&&t<=tf)out.push(t)}if(ms2(f+"T00:00:00")>tf)break}return out}
  const P=(m.cadaH||24)*3600e3,a=m.ancla?ms2(m.ancla):ms2(ini+"T"+(m.hora||"08:00")+":00");let k=Math.max(0,Math.ceil((desde-a)/P));for(let n=0;n<400;n++,k++){const t=a+k*P;if(t>tf)break;out.push(t)}return out}
const tomaDe=(m,t)=>(m.tomas||[]).find(x=>x.p&&Math.abs(ms2(x.p)-t)<60e3);
function dosisPend(m,r){const ahora=Date.now(),L=planMed(m,r,ahora-24*3600e3,ahora+48*3600e3).filter(t=>!tomaDe(m,t));
  const ult=Math.max((m.tomas||[]).filter(x=>x.p).map(x=>ms2(x.p)).sort((a,b)=>b-a)[0]||0,m.ancla?ms2(m.ancla):0);return L.filter(t=>t>ult)}
function estadoMed(m,r){const P=dosisPend(m,r),ahora=Date.now();return{atras:P.filter(t=>t<ahora-15*60e3),prox:P.find(t=>t>=ahora-15*60e3)||null}}
function planTxt(m){const d=m.dosis?m.dosis+" ":"";if(m.modo==="fijo")return d+"a las "+(m.horas&&m.horas.length?m.horas:[m.hora||"08:00"]).join(", ");return d+(m.cadaH?"cada "+m.cadaH+" h":"una vez al día")+(m.hora?" desde las "+m.hora:"")}
function duraTxt(m,r){if(m.cont)return"continuo (sin fecha de fin)";const ini=iniMed(m,r),fin=finMed(m,r),h=hoyISO();const tot=Math.round((ms2(fin)-ms2(ini))/864e5)+1,dia=Math.min(tot,Math.max(0,Math.round((ms2(h)-ms2(ini))/864e5)+1));
  return`${fechaCorta(ini)} → ${fechaCorta(fin)}${h>=ini&&h<=fin?` · día ${dia} de ${tot}`:""}`}
function adherencia(m,r){const ini=ms2(iniMed(m,r)+"T00:00:00"),P=planMed(m,r,ini,Date.now()-15*60e3);if(!P.length)return"";const ok=P.filter(t=>{const x=tomaDe(m,t);return x&&x.est==="t"}).length;return`${ok}/${P.length} tomas (${Math.round(ok*100/P.length)} %)`}
const asocDe=m=>m.de?(S.salud||[]).find(x=>x.id===m.de):null;
// ---------------------------------------------------------------- registrar una toma
function registrarToma(id,p,real,{dosis,omitir}={}){const x=medPor(id);if(!x)return;const {m,r}=x;m.tomas=m.tomas||[];const prev=tomaDe(m,p);if(prev)m.tomas=m.tomas.filter(t=>t!==prev);
  const t={p:new Date(p).toISOString(),r:omitir?"":new Date(real).toISOString(),d:omitir?"":(dosis||m.dosis||""),est:omitir?"o":"t",nota:""};m.tomas.push(t);r.editado=new Date().toISOString();
  const dif=omitir?0:real-p,P=(m.cadaH||24)*3600e3;changed();
  if(!omitir&&m.modo!=="fijo"&&m.cadaH&&Math.abs(dif)>30*60e3){const corr=real+P,mant=p+P,hasta=mant-real;
    dlg("⏰ ¿Cómo sigue el horario?",`<p>La dosis de <b>${esc(cuandoMd(p))}</b> se dio <b>${esc(cuandoMd(real))}</b> (${dif>0?Math.round(dif/60e3)+" min tarde":Math.round(-dif/60e3)+" min antes"}).</p>
      <div class="filters" style="flex-direction:column;align-items:stretch"><button class="b p" id="mdCor">🔁 Correr el horario: próxima <b>${esc(cuandoMd(corr))}</b> y siguientes cada ${m.cadaH} h</button>
      <button class="b" id="mdMan">⏱ Mantener el horario: próxima <b>${esc(cuandoMd(mant))}</b>${hasta<P/2?` <span class="neg small">(solo ${Math.round(hasta/36e5*10)/10} h después de esta)</span>`:""}</button></div>
      <p class="small muted">Con antibióticos y medicamentos de horario estricto suele preferirse mantener intervalos parejos (correr el horario). Si tienes una indicación médica, síguela.</p>`,[["Decidir luego","",cerrar]]);
    $("#mdCor").onclick=()=>{m.ancla=new Date(real).toISOString();r.editado=new Date().toISOString();changed();cerrar();aviso("🔁 Próxima "+cuandoMd(corr));render()};
    $("#mdMan").onclick=()=>{cerrar();aviso("⏱ Próxima "+cuandoMd(mant));render()}}
  else{aviso(omitir?"⏭ Dosis omitida":"✅ Toma anotada "+hhmmD(new Date(real)));if(!document.querySelector("dialog[open]"))render()}}
function tomaOtraHora(id,p){const x=medPor(id);if(!x)return;const d=new Date(),loc=new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
  dlg("🕐 ¿Cuándo se dio?",`<p class="small">Dosis programada: <b>${esc(cuandoMd(p))}</b></p><label>Hora real</label><input type="datetime-local" id="mdR" value="${loc}" style="width:100%"><label>Dosis dada</label><input id="mdD" value="${esc(x.m.dosis||"")}" style="width:100%">`,
   [["Cancelar","",cerrar],["Anotar","p",()=>{const v=$("#mdR").value;if(!v)return;const real=new Date(v).getTime(),dd=$("#mdD").value.trim();cerrar();registrarToma(id,p,real,{dosis:dd})}]])}
// ---------------------------------------------------------------- editar el plan
function editarMed(id,pre){const x=id?medPor(id):null,m=x?x.m:{n:"",dosis:"",cadaH:8,hora:"08:00",desde:hoyISO(),dias:7},r=x?x.r:null;
  const pers=[...new Set([...(typeof famSalud==="function"?famSalud():[]),...(r?r.personas:[])])],per0=r?r.personas[0]||"":(pre&&pre.per)||TS.per||pers[0]||"";
  const cand=(S.salud||[]).filter(y=>!y._par&&["episodio","cita","accidente","examen"].includes(y.tipo)).sort((a,b)=>b.fecha.localeCompare(a.fecha)).slice(0,80);
  dlg(id?"💊 "+m.n:"💊 Nuevo medicamento",`<label>Medicamento</label><input id="mN" value="${esc(m.n)}" style="width:100%" list="mNL"><datalist id="mNL">${[...new Set(medsTodos().map(z=>z.m.n))].map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
    <div class="g2c"><div><label>Dosis</label><input id="mD" value="${esc(m.dosis||"")}" placeholder="500 mg, 5 ml, 1 tableta…"></div><div><label>Para</label><input id="mP" value="${esc(per0)}" list="mPL"><datalist id="mPL">${pers.map(p=>`<option value="${esc(p)}">`).join("")}</datalist></div></div>
    <div class="seg" id="mMo" style="margin-top:8px"><button type="button" data-mo="int" class="${m.modo!=="fijo"?"on":""}">Cada N horas</button><button type="button" data-mo="fijo" class="${m.modo==="fijo"?"on":""}">Horas fijas</button></div>
    <div id="mInt" ${m.modo==="fijo"?"hidden":""} class="g2c"><div><label>Cada (horas)</label><input id="mC" type="number" min="1" max="168" value="${m.cadaH||8}"></div><div><label>Primera toma</label><input id="mH" type="time" value="${esc(m.hora||"08:00")}"></div></div>
    <div id="mFij" ${m.modo==="fijo"?"":"hidden"}><label>Horas (separadas por coma)</label><input id="mHs" value="${esc((m.horas||[]).join(", ")||"08:00, 20:00")}" style="width:100%"></div>
    <div class="g2c"><div><label>Desde</label><input id="mDe" type="date" value="${esc(m.desde||hoyISO())}"></div><div><label>Días</label><input id="mDi" type="number" min="1" max="3650" value="${m.dias||""}" ${m.cont?"disabled":""}></div></div>
    <label class="small"><input type="checkbox" id="mCo" ${m.cont?"checked":""}> Continuo (sin fecha de fin)</label>
    <label>Por qué (enfermedad, cita…) <span class="small muted">opcional</span></label><select id="mDeR" style="width:100%"><option value="">—</option>${cand.map(y=>`<option value="${esc(y.id)}" ${m.de===y.id||(r&&r.id===y.id)?"selected":""}>${esc(fechaCorta(y.fecha))} ${y.fecha.slice(0,4)} · ${sIco(y.tipo)} ${esc(limpiaMen(y.titulo)||sNom(y.tipo))}${y.personas.length?" · "+esc(y.personas.join(", ")):""}</option>`).join("")}</select>
    <label>Nota <span class="small muted">(indicaciones: con comida, en ayunas…)</span></label><input id="mNo" value="${esc(m.nota||"")}" style="width:100%">
    <label class="small"><input type="checkbox" id="mAv" ${m.aviso!==false?"checked":""}> ⏰ Avisarme por Telegram en cada toma</label>`,
   [...(id?[[m.susp?"▶️ Reanudar":"⏹ Terminar","",()=>{if(m.susp)delete m.susp;else m.susp=hoyISO();r.editado=new Date().toISOString();changed();cerrar();render()}],["🗑","",()=>{if(!confirm("¿Quitar este medicamento (y sus tomas)?"))return;r.meds=r.meds.filter(z=>z!==m);r.editado=new Date().toISOString();changed();cerrar();render()}]]:[]),
    ["Cancelar","",cerrar],["Guardar","p",()=>{const n=$("#mN").value.trim();if(!n){aviso("Escribe el medicamento");return}const fijo=$("#mMo .on").dataset.mo==="fijo",per=$("#mP").value.trim(),deR=$("#mDeR").value,ah=new Date().toISOString();
      const o=x?m:{id:uid()};const cambiaPlan=x&&(String(m.cadaH)!==$("#mC").value||m.hora!==$("#mH").value||m.desde!==$("#mDe").value||(m.modo==="fijo")!==fijo);
      Object.assign(o,{n,dosis:$("#mD").value.trim(),desde:$("#mDe").value||hoyISO(),nota:$("#mNo").value.trim()});if(fijo){o.modo="fijo";o.horas=$("#mHs").value.split(/[,;\s]+/).map(h=>h.match(/^(\d{1,2}):(\d\d)$/)).filter(Boolean).map(a=>a[1].padStart(2,"0")+":"+a[2]);o.hora=o.horas[0]||"08:00";o.cadaH=0}else{delete o.modo;delete o.horas;o.cadaH=Math.max(1,+$("#mC").value||8);o.hora=$("#mH").value||"08:00"}
      if($("#mCo").checked){o.cont=true;o.dias=0}else{delete o.cont;o.dias=Math.max(1,+$("#mDi").value||1)}if($("#mAv").checked)delete o.aviso;else o.aviso=false;if(cambiaPlan)delete o.ancla;
      if(x){if(deR&&deR!==r.id)o.de=deR;else delete o.de;if(per&&!r.personas.includes(per)&&r.tipo==="medicamento")r.personas=[per];r.editado=ah}
      else{const padre=deR?(S.salud||[]).find(y=>y.id===deR):null;if(padre&&padre.personas.includes(per)||padre&&!per){(padre.meds=padre.meds||[]).push(o);padre.editado=ah}
        else{if(deR)o.de=deR;S.salud.push({id:uid(),tipo:"medicamento",titulo:n,texto:"",fecha:o.desde,hora:"",fechaFin:"",horaFin:"",personas:per?[per]:[],sintomas:[],lugar:"",medico:"",esp:"",estado:"",meds:[o],vacunas:[],medidas:{},inc:null,adjuntos:[],enlaces:[],creado:ah,editado:"",versiones:[]})}}
      changed();cerrar();aviso("💊 "+n);render()}]]);
  $("#mMo").querySelectorAll("[data-mo]").forEach(b=>b.onclick=()=>{$("#mMo").querySelectorAll("button").forEach(z=>z.classList.toggle("on",z===b));$("#mInt").hidden=b.dataset.mo==="fijo";$("#mFij").hidden=b.dataset.mo!=="fijo"});
  $("#mCo").onchange=()=>{$("#mDi").disabled=$("#mCo").checked}}
// ---------------------------------------------------------------- la vista
function filaDosis({r,m},t,atras){return`<div class="mdd ${atras?"atr":""}"><div style="flex:1;min-width:0"><b>${atras?"⚠️ ":"⏰ "}${esc(cuandoMd(t))}</b> · ${esc(m.n)} ${esc(m.dosis||"")}<span class="small muted">${r.personas.length?" · "+esc(r.personas.join(", ")):""}</span></div>
   <div class="filters"><button class="b s p" data-mdt="${esc(m.id)}|${t}">✅ Dada</button><button class="b s" data-mdh="${esc(m.id)}|${t}">🕐 A otra hora</button><button class="b s" data-mdo="${esc(m.id)}|${t}">⏭ Omitir</button></div></div>`}
function tarjetaMed({r,m}){const e=estadoMed(m,r),a=asocDe(m)||(r.tipo!=="medicamento"?r:null),act=medActiva(m,r),T=(m.tomas||[]).slice().sort((x,y)=>(y.r||y.p).localeCompare(x.r||x.p));
  return`<div class="card mdc ${act?"":"fin"}"><div class="ih"><h2 style="margin:0">💊 ${esc(m.n)} <span class="small muted">${esc(m.dosis||"")}</span></h2><span class="sp"></span><button class="b s" data-mde="${esc(m.id)}">✏️</button></div>
   <div class="small">${r.personas.length?"👤 "+r.personas.map(esc).join(", ")+" · ":""}${esc(planTxt(m))} · ${esc(duraTxt(m,r))}${m.susp?" · ⏹ terminado "+esc(fechaCorta(m.susp)):""}</div>
   ${a?`<div class="small click" data-s="${esc(a.id)}">🔗 Por: ${sIco(a.tipo)} ${esc(limpiaMen(a.titulo)||sNom(a.tipo))} <span class="muted">${esc(fechaCorta(a.fecha))}</span></div>`:""}${m.nota?`<div class="small muted">📝 ${esc(m.nota)}</div>`:""}
   ${act?`<div class="small">${e.prox?"Próxima: <b>"+esc(cuandoMd(e.prox))+"</b>":"Sin más tomas programadas"}${e.atras.length?` · <span class="neg">${e.atras.length} atrasada${e.atras.length>1?"s":""}</span>`:""}${adherencia(m,r)?" · "+esc(adherencia(m,r)):""}</div>`:""}
   ${T.length?`<details class="small"><summary>Tomas (${T.length})</summary>${T.slice(0,60).map(t=>`<div>${t.est==="o"?"⏭ omitida":"✅ "+esc(t.r?cuandoMd(ms2(t.r)):"")} <span class="muted">· programada ${esc(t.p?cuandoMd(ms2(t.p)):"—")}${t.d&&t.d!==m.dosis?" · dosis "+esc(t.d):""}${t.p&&t.r&&Math.abs(ms2(t.r)-ms2(t.p))>30*60e3?` · ${ms2(t.r)>ms2(t.p)?"+":"−"}${Math.round(Math.abs(ms2(t.r)-ms2(t.p))/60e3)} min`:""}</span></div>`).join("")}</details>`:""}</div>`}
function vMeds(){const L=medsTodos(),A=L.filter(x=>medActiva(x.m,x.r)),F=L.filter(x=>!medActiva(x.m,x.r)).sort((a,b)=>finMed(b.m,b.r).localeCompare(finMed(a.m,a.r))).slice(0,30);
  const D=[];for(const x of A){const e=estadoMed(x.m,x.r);for(const t of e.atras)D.push({x,t,atras:true});const nx=dosisPend(x.m,x.r).filter(t=>t>=Date.now()-15*60e3&&t<=Date.now()+12*3600e3);for(const t of nx)D.push({x,t,atras:false})}D.sort((a,b)=>a.t-b.t);
  return`<div class="card"><div class="ih"><h2 style="margin:0">💊 Medicación</h2><span class="sp"></span><button class="b s p" id="mdN">＋ Medicamento</button></div>
   <p class="small muted">Lo que está en curso, la próxima toma y las atrasadas. Marca cada toma cuando se dé: si fue tarde, decides si corres el horario o lo mantienes.</p>
   ${D.length?D.map(d=>filaDosis(d.x,d.t,d.atras)).join(""):A.length?'<p class="small">No hay tomas en las próximas 12 horas.</p>':'<p class="small muted">No hay medicamentos en curso.</p>'}</div>
   ${A.map(tarjetaMed).join("")}${F.length?`<details class="card"><summary><b>Terminados</b> (${F.length})</summary>${F.map(tarjetaMed).join("")}</details>`:""}`}
function bindMeds(){const v=$("#view");$("#mdN").onclick=()=>editarMed(null);
  v.querySelectorAll("[data-mdt]").forEach(b=>b.onclick=()=>{const [id,t]=b.dataset.mdt.split("|");registrarToma(id,+t,Date.now())});
  v.querySelectorAll("[data-mdh]").forEach(b=>b.onclick=()=>{const [id,t]=b.dataset.mdh.split("|");tomaOtraHora(id,+t)});
  v.querySelectorAll("[data-mdo]").forEach(b=>b.onclick=()=>{const [id,t]=b.dataset.mdo.split("|");registrarToma(id,+t,Date.now(),{omitir:true})});
  v.querySelectorAll("[data-mde]").forEach(b=>b.onclick=()=>editarMed(b.dataset.mde));if(typeof bindItems==="function")bindItems(v)}
if(typeof VISTAS_SX!=="undefined")VISTAS_SX.meds=["💊","Medicación",vMeds,bindMeds];
window.addEventListener("load",()=>{
  // la pestaña junto a las de Salud (salud2 ya las puso: la añadimos si falta)
  const n=$("#tabsS");if(n&&!n.querySelector('[data-ts="meds"]')){const b=document.createElement("button");b.dataset.ts="meds";b.textContent="💊 Medicación";const ref=n.querySelector('[data-ts="historial"]');ref?ref.before(b):n.append(b);b.onclick=()=>{TS.vista="meds";if(typeof syncTabsS==="function")syncTabsS();render()}}
  // Inicio y Salud › Resumen: las tomas que tocan, con botón
  const vi=window.vInicioG;if(typeof vi==="function")window.vInicioG=function(){const r=vi.apply(this,arguments);try{const D=[];for(const x of medsTodos())if(medActiva(x.m,x.r)){const e=estadoMed(x.m,x.r);for(const t of e.atras.slice(-1))D.push({x,t,atras:true});if(e.prox&&e.prox<=Date.now()+3*3600e3)D.push({x,t:e.prox,atras:false})}
    const a=$("#iVerDia"),col=a&&a.closest(".card")&&a.closest(".card").parentElement;if(D.length&&col){const d=document.createElement("div");d.innerHTML=`<div class="card"><div class="ih"><h2 style="margin:0">💊 Medicación</h2><span class="sp"></span><a href="#" class="small" id="mdIr">Ver ›</a></div>${D.sort((a,b)=>a.t-b.t).map(z=>filaDosis(z.x,z.t,z.atras)).join("")}</div>`;const c=d.firstElementChild;col.prepend(c);
      c.querySelectorAll("[data-mdt]").forEach(b=>b.onclick=()=>{const [id,t]=b.dataset.mdt.split("|");registrarToma(id,+t,Date.now())});c.querySelectorAll("[data-mdh]").forEach(b=>b.onclick=()=>{const [id,t]=b.dataset.mdh.split("|");tomaOtraHora(id,+t)});c.querySelectorAll("[data-mdo]").forEach(b=>b.onclick=()=>{const [id,t]=b.dataset.mdo.split("|");registrarToma(id,+t,Date.now(),{omitir:true})});
      $("#mdIr").onclick=ev=>{ev.preventDefault();TS.vista="meds";irModulo("sal")}}}catch(e){console.warn(e)}return r};
  // avisos por Telegram: cada toma programada de los próximos días
  const la=window.listaAvisos;if(typeof la==="function")window.listaAvisos=function(){const out=la.apply(this,arguments);try{const disc=S.avisos&&S.avisos.discreto,hoy=hoyISO(),hasta=ms2(masDias(hoy,7)+"T23:59:59");let n=0;
    for(const {r,m} of medsTodos()){if(m.aviso===false||!medActiva(m,r))continue;for(const t of planMed(m,r,Date.now(),hasta)){if(tomaDe(m,t)||n>=80)continue;const id=("md"+m.id+"_"+t).replace(/[^\w-]/g,"_").slice(0,80);if(out.some(o=>o.id===id))continue;
      out.push({id,t,txt:disc?"💊 Hora de un medicamento.":`💊 ${m.n}${m.dosis?" "+m.dosis:""}${r.personas.length?" · "+r.personas.join(", "):""} — ${hhmmD(new Date(t))}${m.nota?"\n"+m.nota:""}`});n++}}}catch(e){}return out};
  // en la ficha del registro de salud: botón para ir a la medicación
  const vs=window.verS;if(typeof vs==="function")window.verS=function(id){const r=vs.apply(this,arguments);const x=(S.salud||[]).find(y=>y.id===id);if(x&&(x.meds||[]).length&&$("#dlgB")&&!$("#mdVer")){$("#dlgB").insertAdjacentHTML("beforeend",`<div class="filters"><button class="b s" id="mdVer">💊 Ver y anotar tomas</button></div>`);$("#mdVer").onclick=()=>{cerrar();TS.vista="meds";irModulo("sal")}}return r};
});
