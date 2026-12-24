// =====================================================================================================
// 🔗 Relaciones · editor universal (fase 2). Rediseña el panel «Relacionado» que ya aparece en todas las ventanas
// y en Notas: «Relacionado con (n)  ＋ Vincular», cada relación con su módulo y «Ver ›», y un selector propio
// («Vincular esta nota») con buscador, filtro por módulo, selección múltiple, Aplicar y Cancelar.
// Solo usa los tipos de vínculo que ya existen (RE_VK) y las funciones de siempre: ligar(), desligar(), ligados(),
// itemDe(), abrirItem(). No copia contenido: un vínculo guarda solo sus dos extremos. Las notas privadas no se listan.
// =====================================================================================================
"use strict";
const REL_MOD={d:["📓","Diario"],b:["📚","Biblioteca"],p:["🎯","Proyectos"],t:["☑️","Tareas"],m:["💳","Finanzas"],r:["🔁","Pagos fijos"],v:["📄","Vencimientos"],s:["🩺","Salud"],f:["👥","Personas y temas"],ho:["🏠","Hogar"],in:["🧰","Inventario"],bo:["🍷","Bodega"],bu:["🍾","Bodega · unidades"]};
const REL_ORD=["d","b","p","t","ho","in","bo","bu","m","r","v","s","f"];
const RSEL={key:"",pend:null,ini:null};
function relModNom(k){return(REL_MOD[k]||["",""])[1]}
// candidatos: registros existentes que se pueden vincular (sin privadas ni entradas ocultas)
function candRel(key,q0,mod){const q=normK(q0||""),it=itemDe(key),f0=it&&it.fecha||hoyISO(),ok=t=>!q||normK(t||"").includes(q);
  const cerca=f=>f?Math.abs((new Date(f)-new Date(f0))/864e5):9999,res=[],pon=(k,id,d,txt)=>{if((!mod||mod===k)&&ok(txt))res.push({key:k+":"+id,d})};
  for(const e of S.diario||[]){if(e.priv||e.oculto)continue;if(q||cerca(e.fecha)<=7)pon("d",e.id,cerca(e.fecha),[e.titulo,e.texto,e.lugar].join(" "))}
  for(const b of S.biblio||[]){if(b.priv)continue;if(q||mod==="b")pon("b",b.id,6000-(+new Date(b.creado||0)/1e13),[b.titulo,b.texto,(b.etiquetas||[]).join(" "),b.coleccion].join(" "))}
  for(const p of S.proy||[])pon("p",p.id,q?0:5000,[p.nombre,p.corto,p.area,p.desc].join(" "));
  for(const t of S.ptar||[])if(q||mod==="t")pon("t",t.id,cerca(t.fin||t.inicio),[t.titulo,t.desc].join(" "));
  for(const m of S.mov||[])if(q||(mod==="m"&&cerca(m.fecha)<=15)||cerca(m.fecha)<=2)pon("m",m.id,cerca(m.fecha),[m.estab,m.desc,m.concepto,m.categoria].join(" "));
  for(const r of S.rec||[])if(q||mod==="r")pon("r",r.id,5000,r.nombre);
  for(const v of S.venc||[])if(q||mod==="v")pon("v",v.id,cerca(v.vence),[v.titulo,v.comercio,v.tipo].join(" "));
  for(const r of S.salud||[])if(q||(mod==="s"&&cerca(r.fecha)<=30))pon("s",r.id,cerca(r.fecha),[r.titulo,r.texto,(r.personas||[]).join(" "),r.lugar].join(" "));
  for(const f of S.fichas||[])if(q||mod==="f")pon("f",f.id,-1,[f.nombre,...(f.alias||[])].join(" "));
  for(const h of S.hogar||[]){if(h.priv)continue;if(q||mod==="ho"||cerca(h.fecha)<=7)pon("ho",h.id,cerca(h.fecha),[h.titulo,h.nota].join(" "))}
  for(const x of S.inventario||[]){if(x.priv)continue;if(q||mod==="in")pon("in",x.id,4000,[x.nombre,x.marca,x.modelo,x.ubic].join(" "))}
  for(const p of S.bodega||[]){if(p.priv)continue;if(q||mod==="bo")pon("bo",p.id,4500,[p.nombre,p.cat,p.notas].join(" "))}
  for(const u of S.bodegaU||[]){const P=typeof boProd==="function"?boProd(u.prod):null;if(u.priv||!P||P.priv)continue;if(q||mod==="bu")pon("bu",u.id,4600,[P.nombre,u.estado,u.ubic].join(" "))}
  const vistos=new Set();return res.filter(x=>x.key!==key&&!vistos.has(x.key)&&vistos.add(x.key)).sort((a,b)=>a.d-b.d).slice(0,80).map(x=>itemDe(x.key)).filter(x=>x&&!x.priv)}
function dlgSelVin(){let d=$("#vSel");if(d)return d;d=document.createElement("dialog");d.id="vSel";d.className="vsel";d.setAttribute("aria-labelledby","vSelH");
  d.innerHTML=`<header><h3 id="vSelH">Vincular esta nota</h3><button class="b s" id="vSelX" aria-label="Cerrar">✕</button></header>
   <div class="vsel-b"><label class="small" for="vSelQ">Buscar registro existente</label><input id="vSelQ" type="search" placeholder="🔎 Nota, evento, proyecto, tarea, gasto, persona…" autocomplete="off">
   <div class="vsel-mods" id="vSelM" role="radiogroup" aria-label="Módulo"></div><div id="vSelR" class="vsel-r"></div></div>
   <footer><small id="vSelN"></small><span class="sp"></span><button class="b" id="vSelC">Cancelar</button><button class="b p" id="vSelA">Aplicar vínculos</button></footer>`;
  document.body.appendChild(d);
  const cerrarSel=()=>{d.close()};$("#vSelX").onclick=$("#vSelC").onclick=cerrarSel;d.addEventListener("cancel",ev=>{ev.preventDefault();cerrarSel()});
  $("#vSelQ").oninput=()=>pintarSelVin();$("#vSelA").onclick=aplicarSelVin;return d}
// abre el selector para un elemento; mod opcional preselecciona un módulo
function abrirSelVin(key,mod){if(!itemDe(key))return;const d=dlgSelVin();RSEL.key=key;RSEL.mod=mod||"";
  RSEL.ini=new Set(ligados(key).map(x=>x.key).filter(k=>RE_VK.test(k)));RSEL.pend=new Set(RSEL.ini);
  const it=itemDe(key);$("#vSelH").textContent="Vincular "+(it.k==="d"&&it.o.tipo==="evento"?"este evento":it.k==="d"||it.k==="b"?"esta nota":"este elemento");
  $("#vSelQ").value="";pintarSelVin();if(!d.open)d.showModal();setTimeout(()=>{try{$("#vSelQ").focus()}catch(e){}},30)}
function pintarSelVin(){const key=RSEL.key,q=$("#vSelQ").value,mod=RSEL.mod;
  const mods=REL_ORD.filter(k=>({d:S.diario,b:S.biblio,p:S.proy,t:S.ptar,m:S.mov,r:S.rec,v:S.venc,s:S.salud,f:S.fichas,ho:S.hogar,in:S.inventario,bo:S.bodega,bu:S.bodegaU}[k]||[]).length);
  $("#vSelM").innerHTML=[["","Todos"],...mods.map(k=>[k,REL_MOD[k][0]+" "+REL_MOD[k][1]])].map(([k,n])=>`<button type="button" class="chip vsel-m" role="radio" aria-checked="${k===mod}" data-vsm="${k}">${esc(n)}</button>`).join("");
  $("#vSelM").querySelectorAll("[data-vsm]").forEach(b=>b.onclick=()=>{RSEL.mod=b.dataset.vsm;pintarSelVin()});
  // lo ya vinculado aparece primero y marcado (también si no coincide con la búsqueda, para poder quitarlo)
  const ya=[...RSEL.ini].map(itemDe).filter(x=>x&&!x.priv&&(!mod||x.k===mod)&&(!q||normK(x.titulo+" "+(x.sub||"")).includes(normK(q))));
  const L=[...ya,...candRel(key,q,mod).filter(x=>!RSEL.ini.has(x.key))],grupos={};
  for(const x of L)(grupos[x.k]=grupos[x.k]||[]).push(x);
  $("#vSelR").innerHTML=L.length?REL_ORD.filter(k=>grupos[k]).map(k=>`<div class="vsel-g"><h4>${REL_MOD[k][0]} ${esc(REL_MOD[k][1])}</h4>${grupos[k].map(x=>`<label class="vsel-o"><input type="checkbox" data-vsk="${esc(x.key)}" ${RSEL.pend.has(x.key)?"checked":""}><span><b>${esc(x.titulo)}</b><small class="muted">${esc([x.fecha?(typeof fechaLig==="function"?fechaLig(x.fecha):x.fecha):"",x.sub||"",RSEL.ini.has(x.key)?"ya vinculado":""].filter(Boolean).join(" · "))}</small></span></label>`).join("")}</div>`).join("")
    :`<p class="small muted">${q?"No se encontraron registros con esas palabras.":"Escribe para buscar en todos los módulos; sin texto muestro lo de fechas cercanas."}</p>`;
  $("#vSelR").querySelectorAll("[data-vsk]").forEach(c=>c.onchange=()=>{c.checked?RSEL.pend.add(c.dataset.vsk):RSEL.pend.delete(c.dataset.vsk);contarSelVin()});contarSelVin()}
function difSelVin(){const nu=[...RSEL.pend].filter(k=>!RSEL.ini.has(k)),qu=[...RSEL.ini].filter(k=>!RSEL.pend.has(k));return{nu,qu}}
function contarSelVin(){const{nu,qu}=difSelVin();$("#vSelN").textContent=`${RSEL.pend.size} vínculo${RSEL.pend.size===1?"":"s"} seleccionado${RSEL.pend.size===1?"":"s"}`+(nu.length||qu.length?` · ${nu.length?"+"+nu.length:""}${nu.length&&qu.length?" ":""}${qu.length?"−"+qu.length:""}`:"");$("#vSelA").disabled=!nu.length&&!qu.length}
function aplicarSelVin(){const key=RSEL.key,{nu,qu}=difSelVin();if(!nu.length&&!qu.length){$("#vSel").close();return}
  for(const k of nu)ligar(key,k);for(const k of qu)desligar(key,k);changed();$("#vSel").close();
  try{if($("#relBox")&&$("#relBox").dataset.key===key)pintarRel()}catch(e){}try{if($("#edRel")&&typeof pintaRelEd==="function")pintaRelEd()}catch(e){}
  if(typeof deshacer==="function")deshacer(`🔗 ${nu.length?nu.length+" vinculado"+(nu.length>1?"s":""):""}${nu.length&&qu.length?" · ":""}${qu.length?qu.length+" quitado"+(qu.length>1?"s":""):""}`,()=>{for(const k of nu)desligar(key,k);for(const k of qu)ligar(key,k);changed();try{if($("#relBox")&&$("#relBox").dataset.key===key)pintarRel()}catch(e){}})}
// el panel de siempre, con el encabezado y las filas del diseño nuevo (los ids vMas, vPick, vQ y vRes se conservan)
(function(){const o=window.pintarRel;if(typeof o!=="function")return;
  window.pintarRel=function(){const r=o.apply(this,arguments),box=$("#relBox");if(!box)return r;const key=box.dataset.key,n=ligados(key).length;
    const ih=box.querySelector(".ih");if(ih){const b=ih.querySelector("b");if(b)b.textContent=`🔗 Relacionado con (${n})`;const s=ih.querySelector(".small.muted");if(s)s.textContent=n?"":"nada aún";
      const m=$("#vMas");if(m){m.textContent="＋ Vincular";m.classList.add("p");m.title="Vincular registros existentes (no copia ni mueve)";m.onclick=()=>abrirSelVin(key)}}
    box.classList.add("rel2");
    box.querySelectorAll(":scope>.vrow").forEach(row=>{const a=row.querySelector("a.vlink[data-vk]");if(!a||row.querySelector(".vmod"))return;const k=a.dataset.vk.slice(0,a.dataset.vk.indexOf(":")),sp=a.querySelector("span:not(.vico)");
      if(sp&&REL_MOD[k])sp.insertAdjacentHTML("afterbegin",`<span class="vmod">${esc(REL_MOD[k][1])}</span>`);
      const q=row.querySelector("[data-vq]");if(q&&!row.querySelector(".vver")){q.insertAdjacentHTML("beforebegin",`<button class="b s vver" type="button" title="Abrir el registro">Ver ›</button>`);row.querySelector(".vver").onclick=()=>a.click()}
      if(q){q.title="Quitar vínculo (no borra ninguno de los dos)";q.setAttribute("aria-label","Quitar vínculo")}});
    return r}})();
