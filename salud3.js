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
function fichaExacta(n){const k=claveF(n);return(S.fichas||[]).find(f=>f.tipo==="persona"&&(claveF(f.nombre)===k||(f.alias||[]).some(a=>claveF(a)===k)))}
const compartidaF=f=>!!f&&typeof esComunNombre==="function"&&S.pareja&&S.pareja.estado==="activo"&&esComunNombre(f.nombre);
function unirNombresS(K,X){let fA=fichaExacta(K),fB=fichaExacta(X),f,nota="";const ah=new Date().toISOString();
  if(fA&&fB&&fA!==fB){const cA=compartidaF(fA),cB=compartidaF(fB);if(cA&&cB&&!confirm(`«${fA.nombre}» y «${fB.nombre}» están compartidas con ${(S.pareja&&S.pareja.otro)||"tu pareja"}, así que se unen también en su app: queda «${fA.nombre}» y «${fB.nombre}» pasa a ser otro nombre de esa ficha. Sus registros de salud no se borran ni cambian. ¿Unirlas?`))return"";
    const [g,x]=cB&&!cA?[fB,fA]:[fA,fB];f=g; // se queda la compartida (no se borra nada de tu pareja)
    g.alias=[...new Set([...(g.alias||[]),x.nombre,...(x.alias||[])])].filter(a=>claveF(a)!==claveF(g.nombre));
    const a=datosP(x),b=datosP(g),m={...a,...b};for(const k of ["tel","email"])m[k]=[...new Set([...(a[k]||[]),...(b[k]||[])])];m.extra=[...(b.extra||[]),...(a.extra||[]).filter(y=>!(b.extra||[]).some(z=>z.k===y.k))];g.datos=normDatosP(m);
    if(x.nota)g.nota=[g.nota,x.nota].filter(Boolean).join("\n\n");for(const v of S.vinculos||[]){if(v.a==="f:"+x.id)v.a="f:"+g.id;if(v.b==="f:"+x.id)v.b="f:"+g.id}
    S.fichas=S.fichas.filter(y=>y!==x);(S.eliminados=S.eliminados||[]).push({id:x.id,fecha:ah})}
  else if(fA||fB){f=fA||fB;const otro=fA?X:K;if(claveF(otro)!==claveF(f.nombre)&&!(f.alias||[]).some(a=>claveF(a)===claveF(otro)))f.alias=[...(f.alias||[]),otro]}
  else{asegurarFichas("@["+K+"]");f=fichaExacta(K);if(!f)return"No se pudo crear la ficha de "+K;f.alias=[...(f.alias||[]),X]}
  // nombre que queda: si la ficha es compartida no se renombra (se cambiaría también para tu pareja)
  if(claveF(f.nombre)!==claveF(K)){if(compartidaF(f))nota=`Quedó como «${f.nombre}» porque esa ficha es compartida con tu pareja; «${K}» queda como otro nombre.`;
    else{f.alias=[...new Set([...(f.alias||[]),f.nombre])].filter(a=>claveF(a)!==claveF(K));f.nombre=K}}
  f.editado=ah;
  const L=(S.perfilesSalud||[]).filter(p=>!p._par),pK=L.find(p=>claveF(p.nombre)===claveF(f.nombre)),otrosP=L.filter(p=>p!==pK&&[X,K,...(f.alias||[])].some(n=>claveF(n)===claveF(p.nombre)));
  if(otrosP.length){let t=pK;if(!t){t={...structuredClone(otrosP[0]),id:uid(),nombre:f.nombre,creado:ah};S.perfilesSalud.push(t)}
    for(const p of otrosP)for(const c of PERF_CAMPOS)if(!t[c]&&p[c])t[c]=p[c];t.editado=ah}
  if(Array.isArray(S.saludFuera))S.saludFuera=S.saludFuera.filter(x=>claveF(x)!==claveF(X)&&claveF(x)!==claveF(K));
  changed();return{nota,nombre:f.nombre}}
function unirPersonaS(n){const yo=nomPer(n),otros=famSalud().filter(x=>claveF(x)!==claveF(yo));
  for(const f of (S.fichas||[]).filter(f=>f.tipo==="persona"&&esFamiliaF(f)))if(claveF(f.nombre)!==claveF(yo)&&!otros.some(x=>claveF(x)===claveF(f.nombre)))otros.push(f.nombre);
  if(!otros.length){aviso("No hay otra persona en Salud con quien unir");return}
  const pareci=otros.find(x=>claveF(x).split(" ")[0]===claveF(yo).split(" ")[0])||otros[0];
  dlg("🔀 Es la misma persona",`<p class="small">Si una persona aparece dos veces (por ejemplo, con y sin apellido), únelas: sus registros, su perfil y su ficha se ven juntos.</p>
   <label>«${esc(yo)}» es la misma persona que…</label><select id="suO" style="width:100%">${otros.map(x=>`<option ${x===pareci?"selected":""}>${esc(x)}</option>`).join("")}</select>
   <label style="margin-top:10px">Nombre que queda</label><div class="seg wrap" id="suK"><button class="${fichaExacta(yo)||!fichaExacta(pareci)?"on":""}" data-k="a">${esc(yo)}</button><button data-k="b" id="suKb" class="${!fichaExacta(yo)&&fichaExacta(pareci)?"on":""}">${esc(pareci)}</button></div>
   <p class="small muted">El otro nombre queda como «otro nombre» de la ficha: lo que se anote con él (también lo que comparta tu pareja) cae en la misma persona. No se borra ningún registro.</p>`,
   [["Cancelar","",cerrar],["Unir","p",()=>{const o=$("#suO").value,b=$("#suK .on").dataset.k==="b",K=b?o:yo,X=b?yo:o;const e=unirNombresS(K,X);if(typeof e==="string"){if(e)alert(e);return}cerrar();TS.vista="perfil";TS.perfil=e.nombre;render();aviso(`🔀 Unidas en «${e.nombre}»`);if(e.nota)setTimeout(()=>alert(e.nota),300)}]]);
  $("#suO").onchange=()=>{$("#suKb").textContent=$("#suO").value};$("#suK").onclick=e=>{const t=e.target.closest("button");if(!t)return;$("#suK").querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===t))}}
