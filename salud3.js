"use strict";
// =====================================================================================================
// Memphis · ⚙️ AJUSTES DE SALUD: quiénes pueden aparecer en Salud (solo familia o las personas que elijas)
// y qué pestañas se muestran (p. ej. ocultar 🌸 Ciclo). Se aplica en tus dispositivos; no borra nada.
// =====================================================================================================
CONFIG_EXTRA.push("saludCfg");
MIGRAR_EXTRA.push(st=>{const c=st.saludCfg&&typeof st.saludCfg==="object"?st.saludCfg:{};
  st.saludCfg={solo:!!c.solo,personas:(Array.isArray(c.personas)?c.personas:[]).map(x=>String(x).trim().slice(0,80)).filter(Boolean).slice(0,40),ocultas:(Array.isArray(c.ocultas)?c.ocultas:[]).filter(x=>/^[a-z]{2,20}$/.test(x)).slice(0,20)}});
const SC=()=>S.saludCfg||(S.saludCfg={solo:false,personas:[],ocultas:[]});
const PEST_S=[["sintomas","📊 Síntomas"],["meds","💊 Medicación"],["ciclo","🌸 Ciclo"],["intimo","🔒 Íntimo"],["comidas","🍽 Comidas"],["bienestar","🌿 Bienestar"],["perfiles","👤 Perfiles"]];
const esFamiliaF=f=>{const d=f.datos||{},r=String(d.rel||"").toLowerCase();return d.salud||/^yo$|pareja|espos|hij|padre|madre|pap[aá]|mam[aá]|herman|abuel|niet/.test(r)||d.grupo==="familia cercana"||d.grupo==="familia"};
function permitidoS(n){const c=SC();if(!c.solo)return true;const k=claveF(nomPer(n));return c.personas.some(p=>claveF(p)===k)}
function aplicarPestanasS(){const n=$("#tabsS");if(!n)return;const O=new Set(SC().ocultas);n.querySelectorAll("button[data-ts]").forEach(b=>b.hidden=O.has(b.dataset.ts));
  if(!$("#sCfgBtn")){n.insertAdjacentHTML("beforeend",'<button id="sCfgBtn" type="button" title="Ajustes de Salud">⚙️</button>');$("#sCfgBtn").onclick=ev=>{ev.stopPropagation();ajustesSalud()}}
  if(typeof TS!=="undefined"&&O.has(TS.vista)){TS.vista="resumen";if(typeof syncTabsS==="function")syncTabsS()}}
function ajustesSalud(){const c=structuredClone(SC()),F=(S.fichas||[]).filter(f=>f.tipo==="persona"),fam=F.filter(esFamiliaF).map(f=>f.nombre),otros=F.filter(f=>!esFamiliaF(f)).map(f=>f.nombre);
  const enReg=[...new Set((S.salud||[]).flatMap(r=>r.personas.map(nomPer)))].filter(n=>!F.some(f=>claveF(f.nombre)===claveF(n)));
  if(!c.personas.length)c.personas=[...new Set([...fam,...(S.perfilesSalud||[]).map(p=>p.nombre)])];
  const chip=n=>`<label class="fchip ${c.personas.some(p=>claveF(p)===claveF(n))?"on":"off"}"><input type="checkbox" data-scp="${esc(n)}" ${c.personas.some(p=>claveF(p)===claveF(n))?"checked":""} hidden>${esc(n)}</label>`;
  dlg("⚙️ Ajustes de Salud",`<h3>👤 Quiénes aparecen en Salud</h3>
   <label class="small"><input type="checkbox" id="scSolo" ${c.solo?"checked":""}> Mostrar y sugerir <b>solo</b> a las personas marcadas</label>
   <p class="small muted">Las demás no se ofrecen al anotar ni aparecen en perfiles o estadísticas. Sus registros viejos no se borran: se ven en 📋 Historial.</p>
   <div class="small"><b>Familia</b></div><div class="opc" id="scP">${[...new Set([...fam,...(S.perfilesSalud||[]).map(p=>p.nombre)])].map(chip).join("")||'<span class="muted small">Marca a tus familiares en Personas (relación o grupo «Familia»).</span>'}</div>
   ${otros.length||enReg.length?`<details class="small"><summary>Otras personas (${otros.length+enReg.length})</summary><div class="opc">${[...otros,...enReg].map(chip).join("")}</div></details>`:""}
   <div class="filters"><input id="scN" placeholder="Agregar otra persona" style="flex:1"><button class="b s" id="scA">＋</button></div>
   <h3>🗂️ Pestañas de Salud</h3><p class="small muted">Desmarca lo que no uses. Se oculta en todos tus dispositivos; no se borra nada.</p>
   <div class="opc">${PEST_S.map(([k,t])=>`<label class="fchip ${c.ocultas.includes(k)?"off":"on"}"><input type="checkbox" data-sct="${k}" ${c.ocultas.includes(k)?"":"checked"} hidden>${t}</label>`).join("")}</div>`,
   [["Cancelar","",cerrar],["Guardar","p",()=>{const s=SC();s.solo=$("#scSolo").checked;s.personas=[...document.querySelectorAll("[data-scp]:checked")].map(i=>i.dataset.scp);
     s.ocultas=[...document.querySelectorAll("[data-sct]")].filter(i=>!i.checked).map(i=>i.dataset.sct);changed();cerrar();aplicarPestanasS();render();aviso("🩺 Ajustes de Salud guardados")}]]);
  const vivo=()=>document.querySelectorAll("#dlgB .opc input").forEach(i=>i.onchange=()=>{const l=i.closest("label");if(l)l.className="fchip "+(i.checked?"on":"off")});vivo();
  $("#scA").onclick=()=>{const n=$("#scN").value.trim();if(!n)return;$("#scP").insertAdjacentHTML("beforeend",`<label class="fchip on"><input type="checkbox" data-scp="${esc(n)}" checked hidden>${esc(n)}</label>`);$("#scN").value="";vivo()}}
window.addEventListener("load",()=>{
  if(typeof famSalud==="function"){const fs=famSalud;famSalud=function(){const L=fs.apply(this,arguments),c=SC();if(!c.solo)return L;const out=L.filter(permitidoS);for(const p of c.personas)if(!out.some(n=>claveF(n)===claveF(p)))out.push(p);return out}}
  const rn=window.render;if(typeof rn==="function")window.render=function(){const r=rn.apply(this,arguments);try{if(S&&MOD==="sal")aplicarPestanasS()}catch(e){}return r}});
// 🔀 «Es la misma persona que…»: une dos nombres de Salud (p. ej. «Ana» y «Ana Gómez»). El nombre que no queda pasa a ser
// otro nombre (alias) de la ficha que queda: sus registros y su perfil se ven juntos. No se borra ni se renombra nada
// compartido, así lo que escriba tu pareja con el otro nombre sigue llegando al mismo perfil.
const PERF_CAMPOS=["nac","sangre","eps","alergias","condiciones","medico","notas"];
function unirNombresS(K,X){let fK=fichaDe(K,"persona");if(!fK){asegurarFichas("@["+K+"]");fK=fichaDe(K,"persona")}if(!fK)return"No se pudo crear la ficha de "+K;
  const fX=(S.fichas||[]).find(f=>f.tipo==="persona"&&f!==fK&&(claveF(f.nombre)===claveF(X)||(f.alias||[]).some(a=>claveF(a)===claveF(X))));
  if(fX){if(typeof esComunNombre==="function"&&S.pareja&&S.pareja.estado==="activo"&&esComunNombre(fX.nombre))return`«${fX.nombre}» tiene su propia ficha compartida con tu pareja: únela desde 👥 Personas (menú de la ficha › 🔀 Unir), o pídele a ella que use el mismo nombre.`;
    fK.alias=[...new Set([...(fK.alias||[]),fX.nombre,...(fX.alias||[])])].filter(a=>claveF(a)!==claveF(fK.nombre));
    const a=datosP(fX),b=datosP(fK),m={...a,...b};for(const k of ["tel","email"])m[k]=[...new Set([...(a[k]||[]),...(b[k]||[])])];m.extra=[...(b.extra||[]),...(a.extra||[]).filter(x=>!(b.extra||[]).some(y=>y.k===x.k))];fK.datos=normDatosP(m);
    if(fX.nota)fK.nota=[fK.nota,fX.nota].filter(Boolean).join("\n\n");for(const v of S.vinculos||[]){if(v.a==="f:"+fX.id)v.a="f:"+fK.id;if(v.b==="f:"+fX.id)v.b="f:"+fK.id}
    S.fichas=S.fichas.filter(f=>f!==fX);(S.eliminados=S.eliminados||[]).push({id:fX.id,fecha:new Date().toISOString()})}
  else if(claveF(X)!==claveF(fK.nombre)&&!(fK.alias||[]).some(a=>claveF(a)===claveF(X)))fK.alias=[...(fK.alias||[]),X];
  fK.editado=new Date().toISOString();
  const L=(S.perfilesSalud||[]).filter(p=>!p._par),pK=L.find(p=>claveF(p.nombre)===claveF(fK.nombre)),pX=L.find(p=>p!==pK&&claveF(p.nombre)===claveF(X));
  if(pX){if(pK){for(const c of PERF_CAMPOS)if(!pK[c]&&pX[c])pK[c]=pX[c];pK.editado=new Date().toISOString()}
    else S.perfilesSalud.push({...structuredClone(pX),id:uid(),nombre:fK.nombre,creado:new Date().toISOString(),editado:new Date().toISOString()})}
  if(Array.isArray(S.saludFuera))S.saludFuera=S.saludFuera.filter(x=>claveF(x)!==claveF(X));
  changed();return""}
function unirPersonaS(n){const yo=nomPer(n),otros=famSalud().filter(x=>claveF(x)!==claveF(yo));
  for(const f of (S.fichas||[]).filter(f=>f.tipo==="persona"&&esFamiliaF(f)))if(claveF(f.nombre)!==claveF(yo)&&!otros.some(x=>claveF(x)===claveF(f.nombre)))otros.push(f.nombre);
  if(!otros.length){aviso("No hay otra persona en Salud con quien unir");return}
  const pareci=otros.find(x=>claveF(x).split(" ")[0]===claveF(yo).split(" ")[0])||otros[0];
  dlg("🔀 Es la misma persona",`<p class="small">Si una persona aparece dos veces (por ejemplo, con y sin apellido), únelas: sus registros, su perfil y su ficha se ven juntos.</p>
   <label>«${esc(yo)}» es la misma persona que…</label><select id="suO" style="width:100%">${otros.map(x=>`<option ${x===pareci?"selected":""}>${esc(x)}</option>`).join("")}</select>
   <label style="margin-top:10px">Nombre que queda</label><div class="seg wrap" id="suK"><button class="on" data-k="a">${esc(yo)}</button><button data-k="b" id="suKb">${esc(pareci)}</button></div>
   <p class="small muted">El otro nombre queda como «otro nombre» de la ficha: lo que se anote con él (también lo que comparta tu pareja) cae en la misma persona. No se borra ningún registro.</p>`,
   [["Cancelar","",cerrar],["Unir","p",()=>{const o=$("#suO").value,b=$("#suK .on").dataset.k==="b",K=b?o:yo,X=b?yo:o;const e=unirNombresS(K,X);if(e){alert(e);return}cerrar();TS.vista="perfil";TS.perfil=nomPer(K);render();aviso(`🔀 «${X}» ahora es «${nomPer(K)}»`)}]]);
  $("#suO").onchange=()=>{$("#suKb").textContent=$("#suO").value};$("#suK").onclick=e=>{const t=e.target.closest("button");if(!t)return;$("#suK").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===t))}}
