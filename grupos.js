"use strict";
// Memphis · 👥 GRUPOS Y SUBSECCIONES DE PERSONAS: crea tus propios grupos (p. ej. «🔬 Laboratorio», «🏫 Colegio de los niños»)
// y subsecciones dentro de cada uno (UNAL, profesor, estudiante, tesista, proveedor…). Una persona puede tener varias.
const SUBS_DEF={"familia cercana":["hijos","pareja","padres","hermanos"],familia:["materna","paterna","política"],trabajo:["UNAL","UAN","colega","jefe","proveedor","cliente"],
  universidad:["profesor","estudiante","tesista","monitor","egresado","administrativo","evaluador"],amigos:["colegio","universidad","barrio","deporte"],salud:["médico","odontólogo","terapeuta","EPS","laboratorio"],servicios:["proveedor","técnico","domicilios","conductor"]};
MIGRAR_EXTRA.push(st=>{st.gruposP=(Array.isArray(st.gruposP)?st.gruposP:[]).filter(g=>g&&/^[\p{L}\p{N} _.-]{1,40}$/u.test(String(g.k||""))).map(g=>({k:String(g.k),l:String(g.l||g.k).slice(0,60),subs:(Array.isArray(g.subs)?g.subs:[]).map(x=>String(x).trim().slice(0,40)).filter(Boolean).slice(0,30),...(g.trab===true?{trab:true}:{}),...(g.base===true?{base:true}:{})})).slice(0,60)});
CONFIG_EXTRA.push("gruposP");
const BASE_G=GRUPOS.map(g=>g[0]);
function syncGrupos(){for(let i=GRUPOS.length-1;i>=0;i--)if(GRUPOS[i][2])GRUPOS.splice(i,1);const otros=GRUPOS.findIndex(g=>g[0]==="");
  const C=(S&&S.gruposP||[]).filter(g=>!g.base&&!BASE_G.includes(g.k));GRUPOS.splice(otros<0?GRUPOS.length:otros,0,...C.map(g=>[g.k,g.l,true]));
  if(typeof GR_TRAB!=="undefined")for(const g of S&&S.gruposP||[])if(g.trab)GR_TRAB.add(g.k)}
function subsDe(k){const c=(S.gruposP||[]).find(g=>g.k===k);const usados=(S.fichas||[]).filter(f=>f.tipo==="persona"&&(datosP(f).grupo||"")===k).flatMap(f=>datosP(f).sub||[]);
  return[...new Set([...(c&&c.subs&&c.subs.length?c.subs:SUBS_DEF[k]||[]),...usados])]}
const PSUB={sel:[]};
function pintaSubs(){const el=$("#pSubs");if(!el)return;const g=($("#pGr")||{}).value||"",L=[...new Set([...subsDe(g),...PSUB.sel])];
  el.innerHTML=L.map(s=>`<button type="button" class="ce-s ${PSUB.sel.includes(s)?"on":""}" data-su="${esc(s)}">${PSUB.sel.includes(s)?"✓ ":""}${esc(s)}</button>`).join("")||'<span class="small muted">Este grupo aún no tiene subsecciones: escribe una abajo.</span>';
  el.querySelectorAll("[data-su]").forEach(b=>b.onclick=()=>{const s=b.dataset.su;PSUB.sel=PSUB.sel.includes(s)?PSUB.sel.filter(x=>x!==s):[...PSUB.sel,s];pintaSubs()})}
function adminGrupos(){const filas=()=>GRUPOS.filter(g=>g[0]!=="").map(([k,l,c])=>{const cfg=(S.gruposP||[]).find(g=>g.k===k)||{};const n=(S.fichas||[]).filter(f=>f.tipo==="persona"&&(datosP(f).grupo||"")===k).length;
    return`<div class="card" style="margin:6px 0;padding:8px"><div class="ih"><b>${esc(l)}</b><span class="small muted" style="margin-left:6px">${n} persona${n===1?"":"s"}</span><span class="sp"></span>${c?`<button class="b s" data-gx="${esc(k)}" title="Eliminar grupo">🗑</button>`:""}</div>
      ${c?`<div class="filters"><input data-gl="${esc(k)}" value="${esc(l)}" style="flex:1"><label class="small"><input type="checkbox" data-gt="${esc(k)}" ${cfg.trab?"checked":""}> 💼 es de trabajo</label></div>`:""}
      <label class="small">Subsecciones (separadas por coma)</label><input data-gs="${esc(k)}" value="${esc(subsDe(k).join(", "))}" style="width:100%"></div>`}).join("");
  dlg("👥 Grupos y subsecciones",`<p class="small muted">Las personas se ordenan por grupo y, dentro, por subsección. Una persona puede estar en varias subsecciones (p. ej. «UNAL» y «tesista»).</p><div id="gAdm">${filas()}</div>
    <div class="filters"><input id="gNu" placeholder="Nuevo grupo: 🔬 Laboratorio, 🏫 Colegio…" style="flex:1"><button class="b s" id="gNuB">＋ Crear</button></div>`,
   [["Cancelar","",cerrar],["Guardar","p",()=>{const G=S.gruposP=S.gruposP||[];
     for(const i of document.querySelectorAll("[data-gs]")){const k=i.dataset.gs;let g=G.find(x=>x.k===k);if(!g){g={k,l:(GRUPOS.find(x=>x[0]===k)||[k,k])[1],subs:[],...(BASE_G.includes(k)?{base:true}:{})};G.push(g)}g.subs=[...new Set(i.value.split(/[,;]/).map(x=>x.trim()).filter(Boolean))]}
     for(const i of document.querySelectorAll("[data-gl]")){const g=G.find(x=>x.k===i.dataset.gl);if(g&&i.value.trim())g.l=i.value.trim().slice(0,60)}
     for(const i of document.querySelectorAll("[data-gt]")){const g=G.find(x=>x.k===i.dataset.gt);if(g){if(i.checked)g.trab=true;else delete g.trab}}
     syncGrupos();changed();cerrar();render()}]]);
  $("#gNuB").onclick=()=>{const l=$("#gNu").value.trim();if(!l)return;const k=normK(l.replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u,"")).replace(/[^\p{L}\p{N} _.-]/gu,"").trim().slice(0,40)||"grupo";
    if(GRUPOS.some(g=>g[0]===k)){aviso("Ese grupo ya existe");return}(S.gruposP=S.gruposP||[]).push({k,l:/^\p{Extended_Pictographic}/u.test(l)?l:"👥 "+l,subs:[]});syncGrupos();changed();$("#gAdm").innerHTML=filas();$("#gNu").value="";bindG()};
  const bindG=()=>{document.querySelectorAll("[data-gx]").forEach(b=>b.onclick=()=>{const k=b.dataset.gx;if(!confirm("¿Eliminar el grupo? Sus personas quedan en «Otros» (no se borran)."))return;
    for(const f of S.fichas||[])if(f.tipo==="persona"&&(datosP(f).grupo||"")===k){f.datos=normDatosP({...datosP(f),grupo:""});f.editado=new Date().toISOString()}S.gruposP=(S.gruposP||[]).filter(g=>g.k!==k);syncGrupos();changed();$("#gAdm").innerHTML=filas();bindG()})};bindG()}
window.addEventListener("load",()=>{
  const ep=window.editarPersona;if(typeof ep==="function")window.editarPersona=function(f){const r=ep.apply(this,arguments);PSUB.sel=f?[...(datosP(f).sub||[])]:[];pintaSubs();const g=$("#pGr");if(g)g.addEventListener("change",pintaSubs);
    const add=()=>{const v=$("#pSubN").value.trim();if(!v)return;if(!PSUB.sel.includes(v))PSUB.sel.push(v);$("#pSubN").value="";pintaSubs()};const a=$("#pSubA");if(a)a.onclick=add;const n=$("#pSubN");if(n)n.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();add()}};return r};
  const bl=window.bindListaPersonas;if(typeof bl==="function")window.bindListaPersonas=function(){const r=bl.apply(this,arguments);const b=$("#pGrA");if(b)b.onclick=adminGrupos;return r};
  const lp=window.listaPersonasHtml;if(typeof lp==="function")window.listaPersonasHtml=function(){try{syncGrupos()}catch(e){}return lp.apply(this,arguments)};
  const ep2=window.editarPersona;window.editarPersona=function(){try{syncGrupos()}catch(e){}return ep2.apply(this,arguments)};
});
// también al recibir datos sincronizados
setInterval(()=>{try{if(S&&S.gruposP&&S.gruposP.length&&!GRUPOS.some(g=>g[2])&&S.gruposP.some(g=>!g.base&&!BASE_G.includes(g.k)))syncGrupos()}catch(e){}},3000);
