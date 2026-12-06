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
