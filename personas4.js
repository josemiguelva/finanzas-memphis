"use strict";
// Memphis · 👥 PERSONAS Y 📍 LUGAR EN TODOS LOS FORMULARIOS
// Una fila de fichas «¿Con quién?»: primero tu familia; «➕ Otras» muestra el resto; «＋ Nueva» crea la ficha.
// · Diario (nota y actividad) y gastos: la persona queda ligada (igual que con @ o «Ligar»).
// · Proyectos: suma o quita la persona del equipo.
// · Salud: el lugar se ve en todos los registros (antes solo en citas), con «📍 Aquí».
// · Clases: el lugar de cada horario sugiere tus lugares guardados.

const PS4={};
const fichasPer=()=>(S.fichas||[]).filter(f=>f.tipo==="persona"&&!(f.datos&&f.datos.rel==="yo"));
function grupoPer(){const L=fichasPer(),fam=L.filter(f=>typeof esFamP==="function"?esFamP(f):false),otros=L.filter(f=>!fam.includes(f)).sort((a,b)=>a.nombre.localeCompare(b.nombre,"es"));
  if(typeof gradoFam==="function")fam.sort((a,b)=>(gradoFam(a)||9)-(gradoFam(b)||9)||a.nombre.localeCompare(b.nombre,"es"));return{fam,otros}}
// id: identificador del bloque; sel: Set de ids de fichas; cambio(id, on): avisa cada toque
function filaPersonas(id,sel,cambio,titulo){PS4[id]={sel:new Set(sel),cambio,otros:false,titulo:titulo||"👥 ¿Con quién?"};return`<div class="ps4" id="${id}"></div>`}
function pintarPS4(id){const box=$("#"+id),E=PS4[id];if(!box||!E)return;const {fam,otros}=grupoPer(),selOt=otros.filter(f=>E.sel.has(f.id)),resto=otros.filter(f=>!E.sel.has(f.id));
  const chip=f=>`<button type="button" class="fchip ps4c ${E.sel.has(f.id)?"on":""}" data-ps="${esc(f.id)}" aria-pressed="${E.sel.has(f.id)}">${typeof avatarN==="function"?avatarN(f.nombre,18)+" ":""}${esc(f.nombre)}</button>`;
  box.innerHTML=`<div class="ps4t">${E.titulo}${E.sel.size?` <span class="small muted">· ${E.sel.size}</span>`:""}</div><div class="ps4f">${fam.map(chip).join("")}${selOt.map(chip).join("")}${resto.length?`<button type="button" class="fchip ps4m" data-psm>${E.otros?"− Ocultar":"➕ Otras ("+resto.length+")"}</button>`:""}<button type="button" class="fchip ps4m" data-psn>＋ Nueva</button></div>${E.otros&&resto.length?`<div class="ps4f ps4o">${resto.slice(0,60).map(chip).join("")}</div>`:""}`;
  box.querySelectorAll("[data-ps]").forEach(b=>b.onclick=()=>{const fid=b.dataset.ps,on=!E.sel.has(fid);on?E.sel.add(fid):E.sel.delete(fid);try{E.cambio&&E.cambio(fid,on)}catch(e){console.warn(e)}pintarPS4(id)});
  const m=box.querySelector("[data-psm]");if(m)m.onclick=()=>{E.otros=!E.otros;pintarPS4(id)};
  box.querySelector("[data-psn]").onclick=()=>{const n=(prompt("Nombre de la persona")||"").trim();if(!n)return;let f=typeof fichaDe==="function"?fichaDe(n,"persona"):null;
    if(!f){f={id:uid(),nombre:n,tipo:"persona",alias:[],nota:"",creado:new Date().toISOString(),editado:"",datos:normDatosP({})};(S.fichas=S.fichas||[]).push(f);changed()}
    E.sel.add(f.id);try{E.cambio&&E.cambio(f.id,true)}catch(e){}pintarPS4(id)}}
const ligadasPer=key=>key&&typeof ligados==="function"?(ligados(key)||[]).map(x=>String(x.key||"")).filter(k=>k.startsWith("f:")).map(k=>k.slice(2)).filter(id=>(S.fichas||[]).some(f=>f.id===id&&f.tipo==="persona")):[];

// gastos: igual que el lugar, si el movimiento es nuevo se liga al guardar
const PS4M={id:null,antes:null,pend:new Set()};

window.addEventListener("load",()=>{
  // Diario: nota y actividad
  const ed=window.editarD;if(typeof ed==="function")window.editarD=function(){const r=ed.apply(this,arguments);setTimeout(()=>{if($("#ps4D")||!$("#deX"))return;
      const ya=new Set([...ligadasPer(ED.id?"d:"+ED.id:""),...[...ED.lig].filter(k=>k.startsWith("f:")).map(k=>k.slice(2))]);
      const html=filaPersonas("ps4D",ya,(fid,on)=>{const k="f:"+fid;if(on)ED.lig.add(k);else{ED.lig.delete(k);if(ED.id&&typeof desligar==="function")desligar("d:"+ED.id,k)}if(typeof pintaRelEd==="function")try{pintaRelEd()}catch(e){}});
      const ref=$("#deLw")||$("#deX");ref.insertAdjacentHTML(ref.id==="deLw"?"afterend":"beforebegin",html);pintarPS4("ps4D")},10);return r};
  // gastos
  const em=window.editar;if(typeof em==="function")window.editar=function(id){PS4M.id=id||null;PS4M.antes=new Set((S.mov||[]).map(m=>m.id));PS4M.pend=new Set();const r=em.apply(this,arguments);
    setTimeout(()=>{if($("#ps4M")||!$("#eE"))return;const html=filaPersonas("ps4M",ligadasPer(id?"m:"+id:""),(fid,on)=>{const k="f:"+fid;
        if(PS4M.id&&(S.mov||[]).some(m=>m.id===PS4M.id)){on?ligar("m:"+PS4M.id,k):desligar("m:"+PS4M.id,k)}else{on?PS4M.pend.add(fid):PS4M.pend.delete(fid)}},"👥 ¿Para quién o con quién?");
      const ref=$("#lgMov")?$("#lgMov").parentElement:$("#eE");ref.insertAdjacentHTML("afterend",html);pintarPS4("ps4M")},20);return r};
  const ch=window.changed;if(typeof ch==="function")window.changed=function(){const r=ch.apply(this,arguments);if(PS4M.pend.size&&PS4M.antes){const nuevos=(S.mov||[]).filter(m=>!PS4M.antes.has(m.id));
      if(nuevos.length){const L=[...PS4M.pend];PS4M.pend=new Set();for(const fid of L)ligar("m:"+nuevos[0].id,"f:"+fid)}}return r};
  // proyectos: el equipo
  const ep=window.editarProyecto;if(typeof ep==="function")window.editarProyecto=function(){const r=ep.apply(this,arguments);setTimeout(()=>{const ta=$("#pjP");if(!ta||$("#ps4P"))return;
      const lineas=()=>ta.value.split("\n").map(s=>s.trim()).filter(Boolean),nomL=l=>l.split(/\s+[—-]\s+/)[0].trim();
      const sel=new Set(fichasPer().filter(f=>lineas().some(l=>claveF(nomL(l))===claveF(f.nombre))).map(f=>f.id));
      ta.insertAdjacentHTML("beforebegin",filaPersonas("ps4P",sel,(fid,on)=>{const f=(S.fichas||[]).find(x=>x.id===fid);if(!f)return;const L=lineas();
        ta.value=(on?[...L.filter(l=>claveF(nomL(l))!==claveF(f.nombre)),f.nombre]:L.filter(l=>claveF(nomL(l))!==claveF(f.nombre))).join("\n")},"👥 Equipo"));pintarPS4("ps4P")},10);return r};
  // Salud: el lugar en todos los registros
  const es=window.editarS;if(typeof es==="function")window.editarS=function(){const r=es.apply(this,arguments);const i=$("#seL");if(i&&!$("#seLw")){const w=document.createElement("div");w.id="seLw";w.className="filters";w.style.margin="6px 0";
      const bl=i.closest("[data-para]");if(bl)bl.parentNode.insertBefore(w,bl.nextSibling);w.appendChild(i);i.style.flex="1";if(!i.placeholder)i.placeholder="📍 Lugar"}return r};
  // Clases: el lugar de cada horario sugiere tus lugares
  new MutationObserver(()=>{const H=$("#cuH");if(!H)return;if(!$("#lugL4")){const dl=document.createElement("datalist");dl.id="lugL4";dl.innerHTML=(S.fichas||[]).filter(f=>f.tipo==="lugar").map(f=>`<option value="${esc(f.nombre)}">`).join("");document.body.appendChild(dl)}
    H.querySelectorAll("input").forEach(i=>{if(i.hasAttribute("data-hl")&&!i.getAttribute("list"))i.setAttribute("list","lugL4")})}).observe(document.body,{childList:true,subtree:true});
});
