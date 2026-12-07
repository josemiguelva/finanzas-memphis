"use strict";
// =====================================================================================================
// Memphis · 📂 ESPACIOS COMPARTIDOS (dentro de 🏡 Hogar): Colegio de cada hijo, investigación conjunta, o lo que creen.
// Cada espacio tiene su línea de tiempo, documentos, fotos y pendientes (avisos con fecha límite), con
// «👁 visto por» y «📣 ya avisé / ya está compartido». Se sincroniza con la pareja en el mismo archivo cifrado de Hogar.
// =====================================================================================================
const ES={id:"",sub:"linea",q:""};
const ES_TIPOS={colegio:["🏫","Colegio"],inv:["🔬","Investigación"],salud:["🩺","Salud familiar"],viaje:["✈️","Viaje"],otro:["📂","Otro"]};
const ES_CLASES={aviso:["📣","Aviso o circular"],doc:["📄","Documento"],foto:["🖼️","Fotos"],nota:["📝","Nota"],evento:["📅","Evento o reunión"],tarea:["☑️","Tarea o pendiente"],hito:["◆","Hito"]};
const huellaEs=x=>JSON.stringify([x.nombre,x.ico,x.tipo,x.personas,x.color,x.archivado,x.editado]);
const huellaEi=x=>JSON.stringify([x.espacio,x.clase,x.titulo,x.texto,x.fecha,x.hora,x.venc,x.hecho,x.personas,x.etiquetas,x.url,(x.adjuntos||[]).map(a=>a.sha||a.url),x.avisado,x.vistoPor,x.priv,x.editado]);
LISTAS_EXTRA.push({k:"espacios",base:"_baseEs",hf:huellaEs,ord:(a,b)=>String(a.creado).localeCompare(String(b.creado))},{k:"espItems",base:"_baseEi",hf:huellaEi,ord:(a,b)=>String(a.creado).localeCompare(String(b.creado))});
function normEs(x){return{id:txtHo(x.id||uid(),40),nombre:txtHo(x.nombre,80)||"Espacio",ico:txtHo(x.ico,8)||"📂",tipo:ES_TIPOS[x.tipo]?x.tipo:"otro",personas:listaHo(x.personas,20),color:/^#[0-9a-f]{6}$/i.test(x.color||"")?x.color:"",archivado:!!x.archivado,
  priv:!!x.priv,por:txtHo(x.por,4),quien:txtHo(x.quien,40),creado:txtHo(x.creado||new Date().toISOString(),30),editado:txtHo(x.editado,30)}}
function normEi(x){const vp={};if(x.vistoPor&&typeof x.vistoPor==="object")for(const [k,v] of Object.entries(x.vistoPor).slice(0,6))vp[txtHo(k,40)]=txtHo(v,30);
  return{id:txtHo(x.id||uid(),40),espacio:txtHo(x.espacio,40),clase:ES_CLASES[x.clase]?x.clase:"nota",titulo:txtHo(x.titulo,300),texto:txtHo(x.texto,30000),fecha:fISOok(x.fecha),hora:/^\d\d:\d\d$/.test(x.hora||"")?x.hora:"",venc:fISOok(x.venc),
  hecho:!!x.hecho,personas:listaHo(x.personas,30),etiquetas:listaHo(x.etiquetas,20),url:/^https?:\/\//i.test(x.url||"")?txtHo(x.url,2000):"",adjuntos:Array.isArray(x.adjuntos)?x.adjuntos.slice(0,80):[],
  avisado:x.avisado&&typeof x.avisado==="object"&&x.avisado.t?{t:txtHo(x.avisado.t,30),quien:txtHo(x.avisado.quien,40),nota:txtHo(x.avisado.nota,200)}:null,vistoPor:vp,
  priv:!!x.priv,por:txtHo(x.por,4),quien:txtHo(x.quien,40),creado:txtHo(x.creado||new Date().toISOString(),30),editado:txtHo(x.editado,30)}}
MIGRAR_EXTRA.push(st=>{st.espacios=(Array.isArray(st.espacios)?st.espacios:[]).filter(x=>x&&typeof x==="object").map(normEs);st.espItems=(Array.isArray(st.espItems)?st.espItems:[]).filter(x=>x&&typeof x==="object").map(normEi).filter(x=>x.espacio)});
HO_LIS.espacios=normEs;HO_LIS.espItems=normEi;
// ---------------------------------------------------------------- utilidades
const espDe=id=>(S.espacios||[]).find(e=>e.id===id);
const itemsEs=id=>(S.espItems||[]).filter(x=>x.espacio===id);
const icoEi=x=>(ES_CLASES[x.clase]||["📝"])[0];
const nuevoParaMi=x=>x.quien&&x.quien!==yoHo()&&!(x.vistoPor||{})[yoHo()];
const fechaEi=x=>x.fecha||(x.creado||"").slice(0,10);
function marcarVisto(x){if(!x||!nuevoParaMi(x))return;x.vistoPor={...(x.vistoPor||{}),[yoHo()]:new Date().toISOString()};x.editado=new Date().toISOString();changed()}
function crearEspacio(o){const x=normEs({...o,creado:new Date().toISOString(),quien:yoHo()});tocaHo(x);(S.espacios=S.espacios||[]).push(x);changed();return x}
// ---------------------------------------------------------------- vistas
function vEspacios(){const E=(S.espacios||[]).filter(e=>!e.archivado);if(ES.id&&espDe(ES.id))return vEspacio(espDe(ES.id));
  const hijos=(S.fichas||[]).filter(f=>f.tipo==="persona"&&/hij[oa]/i.test(String((f.datos&&f.datos.rel)||""))).map(f=>f.nombre.split(" ")[0]);
  const sug=[...new Set(hijos)].filter(n=>!E.some(e=>e.tipo==="colegio"&&e.personas.some(p=>p.split(" ")[0]===n))).slice(0,4);
  return`<div class="filters hocab"><button class="b p" id="esNuevo">＋ Nuevo espacio</button>${parHo()?`<span class="small muted">🤝 Compartido con ${esc(otroHo())}</span>`:""}</div>
   ${E.length?`<div class="esgrid">${E.map(e=>{const I=itemsEs(e.id),nv=I.filter(nuevoParaMi).length,pe=I.filter(x=>!x.hecho&&x.venc).length;
     return`<div class="card esc click" data-esab="${esc(e.id)}" style="--fc:${e.color||"var(--mod)"}"><div class="ih"><b>${esc(e.ico+" "+e.nombre)}</b>${e.priv?" 🔒":""}<span class="sp"></span>${nv?`<span class="chip nuevo">🆕 ${nv}</span>`:""}</div>
       <div class="small muted">${esc([e.personas.join(", "),I.length+" elemento"+(I.length===1?"":"s"),pe?pe+" pendiente"+(pe>1?"s":""):""].filter(Boolean).join(" · "))}</div></div>`}).join("")}</div>`
   :`<p class="muted">Un espacio reúne lo de un tema que llevan los dos: avisos, documentos, fotos y notas, en orden de fecha.</p>`}
   ${true?`<div class="card"><h3>Sugeridos</h3><div class="filters">${sug.map(n=>`<button class="b" data-essug="colegio|${esc(n)}">🏫 Colegio de ${esc(n)}</button>`).join("")}<button class="b" data-essug="colegio|?">🏫 Colegio de…</button>${E.some(e=>e.tipo==="inv")?"":`<button class="b" data-essug="inv|">🔬 Investigación conjunta</button>`}</div></div>`:""}
   ${(S.espacios||[]).some(e=>e.archivado)?`<p class="small muted">Archivados: ${(S.espacios||[]).filter(e=>e.archivado).map(e=>`<a href="#" data-esab="${esc(e.id)}">${esc(e.nombre)}</a>`).join(" · ")}</p>`:""}`}
function filaEi(x){const venc=!x.hecho&&x.venc&&x.venc<hoyISO(),vis=Object.entries(x.vistoPor||{}).filter(([n])=>n!==x.quien);
  return`<div class="it eiit ${x.hecho?"hecha":""} ${venc?"venc":""} ${nuevoParaMi(x)?"esnuevo":""}" data-ei="${esc(x.id)}"><div class="ih">${x.clase==="aviso"||x.clase==="tarea"?`<input type="checkbox" data-eiok="${esc(x.id)}" ${x.hecho?"checked":""} title="Atendido">`:""}
    <b class="click">${icoEi(x)} ${esc(x.titulo||"(sin título)")}</b>${x.priv?" 🔒":""}${nuevoParaMi(x)?' <span class="chip nuevo">🆕</span>':""}<span class="sp"></span><span class="small muted">${esc(fechaCorta(fechaEi(x)))}</span></div>
   <div class="small muted">${esc([x.venc?"⏳ hasta el "+fechaCorta(x.venc):"",x.personas.join(", "),x.quien&&parHo()?"subió "+x.quien:""].filter(Boolean).join(" · "))}${venc?' · <b class="neg">venció</b>':""}
    ${x.avisado?` · <span title="${esc(x.avisado.nota||"")}">📣 avisado por ${esc(x.avisado.quien)}</span>`:""}${vis.length?` · 👁 ${esc(vis.map(([n])=>n).join(", "))}`:""}</div>
   ${x.texto?`<div class="small">${esc(x.texto.slice(0,260))}${x.texto.length>260?"…":""}</div>`:""}${x.url?`<div class="small"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(x.url.slice(0,70))}</a></div>`:""}${galeria(x,{chico:true})}</div>`}
function vEspacio(e){const I=itemsEs(e.id),q=normK(ES.q),F=I.filter(x=>!q||normK([x.titulo,x.texto,x.personas.join(" "),x.etiquetas.join(" "),(x.adjuntos||[]).map(a=>a.original||a.nombre).join(" ")].join(" ")).includes(q));
  const subs=[["linea","🕒 Línea de tiempo"],["pend","📣 Pendientes"],["docs","📄 Documentos"],["fotos","🖼️ Fotos"]];let h="";
  if(ES.sub==="pend"){const P=F.filter(x=>!x.hecho&&(x.venc||x.clase==="aviso"||x.clase==="tarea")).sort((a,b)=>(a.venc||"9999").localeCompare(b.venc||"9999"));h=P.map(filaEi).join("")||'<p class="muted">Nada pendiente. 🎉</p>'}
  else if(ES.sub==="docs"){const D=F.flatMap(x=>(x.adjuntos||[]).filter(a=>a.tipo!=="enlace"&&!esImg(a)).map(a=>({a,x}))).sort((p,r)=>fechaEi(r.x).localeCompare(fechaEi(p.x)));
    const L=F.filter(x=>x.url).sort((a,b)=>fechaEi(b).localeCompare(fechaEi(a)));
    h=(D.length?D.map(({a,x})=>`<div class="ih esdoc"><span class="click" data-ver="${esc(a.sha)}">📄 <b>${esc(a.original||a.nombre||"archivo")}</b></span><span class="sp"></span><span class="small muted click" data-ei="${esc(x.id)}">${esc(fechaCorta(fechaEi(x)))} · ${esc(x.titulo.slice(0,40))}</span></div>`).join(""):"")
      +(L.length?`<h3>🔗 Enlaces compartidos</h3>${L.map(x=>`<div class="small"><a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.titulo||x.url)}</a> <span class="muted">· ${esc(fechaCorta(fechaEi(x)))}</span></div>`).join("")}`:"")||'<p class="muted">Aún no hay documentos.</p>'}
  else if(ES.sub==="fotos"){const A=F.flatMap(x=>(x.adjuntos||[]).filter(esImg).map(a=>({a,x}))).sort((p,r)=>fechaEi(r.x).localeCompare(fechaEi(p.x)));h=A.length?`<div class="gal esfotos">${A.map(({a})=>`<img data-mini="${esc(a.sha)}" data-ver="${esc(a.sha)}" alt="" loading="lazy">`).join("")}</div>`:'<p class="muted">Aún no hay fotos.</p>'}
  else{let mes="";for(const x of F.slice().sort((a,b)=>fechaEi(b).localeCompare(fechaEi(a))||(b.hora||"").localeCompare(a.hora||""))){const m=fechaEi(x).slice(0,7);if(m!==mes){mes=m;h+=`<h3 class="homes">${esc(HO_MES[+m.slice(5)-1]+" "+m.slice(0,4))}</h3>`}h+=x.clase==="hito"?`<div class="eihito" data-ei="${esc(x.id)}">◆ <b>${esc(x.titulo)}</b> <span class="small muted">${esc(fechaCorta(fechaEi(x)))}</span></div>`:filaEi(x)}
    h=h||'<p class="muted">Todavía está vacío. Toca «＋ Agregar».</p>'}
  return`<div class="filters hocab"><button class="b s" id="esVolver">← Espacios</button><b style="font-size:1.1rem">${esc(e.ico+" "+e.nombre)}</b><span class="sp"></span><button class="b s" id="esEdit" title="Editar espacio">⚙️</button><button class="b p" id="esAdd">＋ Agregar</button></div>
   ${e.personas.length?`<div class="small muted">👤 ${esc(e.personas.join(", "))}</div>`:""}
   <div class="opc essub">${subs.map(([k,t])=>`<button class="fchip ${ES.sub===k?"on":"off"}" data-essub="${k}">${t}${k==="pend"?(n=>n?" ("+n+")":"")(I.filter(x=>!x.hecho&&(x.venc||x.clase==="aviso"||x.clase==="tarea")).length):""}</button>`).join("")}</div>
   <input id="esQ" placeholder="🔎 Buscar en ${esc(e.nombre)}" value="${esc(ES.q)}" style="width:100%;margin:6px 0">${h}`}
// ---------------------------------------------------------------- edición
function editarEspacio(id,pre){const x0=id?espDe(id):null,x=x0?structuredClone(x0):normEs({...(pre||{})});
  dlg(x0?"⚙️ Espacio":"＋ Nuevo espacio",`<div class="grid2"><label>Ícono<input id="esI" value="${esc(x.ico)}" maxlength="4" style="width:70px"></label><label>Nombre<input id="esN" value="${esc(x.nombre==="Espacio"?"":x.nombre)}" placeholder="Colegio de …"></label></div>
   <label>Tipo<select id="esT">${Object.entries(ES_TIPOS).map(([k,[i,t]])=>`<option value="${k}" ${x.tipo===k?"selected":""}>${i} ${t}</option>`).join("")}</select></label>
   <label>Personas <span class="small muted">(separadas por coma)</span><input id="esP" list="hoPerL2" value="${esc(x.personas.join(", "))}"><datalist id="hoPerL2">${nombresHo().map(n=>`<option>${esc(n)}</option>`).join("")}</datalist></label>
   <label>Color<input type="color" id="esC" value="${esc(x.color||"#1f4e78")}"></label>
   ${parHo()?`<label class="small"><input type="checkbox" id="esPriv" ${x.priv?"checked":""}> 🔒 Solo para mí</label>`:""}
   ${x0?`<label class="small"><input type="checkbox" id="esArch" ${x.archivado?"checked":""}> 📦 Archivado (ya terminó: deja de aparecer en la lista)</label>`:""}`,
   [["Cancelar","",cerrar],["Guardar","p",()=>{const n=$("#esN").value.trim();if(!n)return;const o={...x,nombre:n,ico:$("#esI").value.trim()||ES_TIPOS[$("#esT").value][0],tipo:$("#esT").value,personas:$("#esP").value.split(",").map(s=>s.trim()).filter(Boolean),color:$("#esC").value,priv:$("#esPriv")?$("#esPriv").checked:false,archivado:$("#esArch")?$("#esArch").checked:false};
     if(x0){Object.assign(x0,normEs(o));tocaHo(x0);changed()}else{const e=crearEspacio(o);ES.id=e.id;ES.sub="linea";ES.q=""}cerrar();render()}]])}
const EIE={adj:[]};
function editarEi(id,pre){const ah=new Date().toISOString(),x0=id?(S.espItems||[]).find(y=>y.id===id):null;if(id&&!x0)return;if(x0)marcarVisto(x0);
  const x=x0?structuredClone(x0):normEi({espacio:ES.id,fecha:hoyISO(),creado:ah,quien:yoHo(),...(pre||{})}),e=espDe(x.espacio);EIE.adj=(x.adjuntos||[]).slice();ADJ=EIE.adj;
  const pinta=()=>{const c=$("#eiAdjL");if(!c)return;c.innerHTML=galeria({adjuntos:EIE.adj})+(EIE.adj.length?`<div class="small muted">${EIE.adj.length} archivo(s) · <a href="#" id="eiAdjX">quitar todos</a></div>`:"");if(typeof llenarMedia==="function")llenarMedia(c);const q=$("#eiAdjX");if(q)q.onclick=ev=>{ev.preventDefault();EIE.adj=[];pinta()}};
  const vis=Object.entries(x.vistoPor||{});
  dlg(`${e?esc(e.ico)+" ":""}${x0?"Editar":"Agregar"}`,`<div class="opc" id="eiCl">${Object.entries(ES_CLASES).map(([k,[i,t]])=>`<label class="fchip ${x.clase===k?"on":"off"}"><input type="radio" name="eiCl" value="${k}" ${x.clase===k?"checked":""} hidden>${i} ${t}</label>`).join("")}</div>
   <label>Título<input id="eiT" value="${esc(x.titulo)}" placeholder="Circular de la salida pedagógica · Boletín 3er periodo · Protocolo v2"></label>
   <div class="grid2"><label>Fecha<input type="date" id="eiF" value="${esc(x.fecha)}"></label><label>Hora<input type="time" id="eiH" value="${esc(x.hora)}"></label></div>
   <label>Fecha límite <span class="small muted">(para avisos y tareas: pagar, firmar, enviar…)</span><input type="date" id="eiV" value="${esc(x.venc)}"></label>
   <label>Detalle<textarea id="eiX" rows="4">${esc(x.texto)}</textarea></label>
   <label>Enlace <span class="small muted">(Drive, plataforma del colegio, artículo…)</span><input id="eiU" value="${esc(x.url)}" placeholder="https://"></label>
   <label>Archivos y fotos</label><div id="eiAdjL"></div><input type="file" id="eiAdj" multiple>
   <div class="grid2"><label>Personas<input id="eiP" value="${esc(x.personas.join(", "))}" list="hoPerL3"><datalist id="hoPerL3">${nombresHo().map(n=>`<option>${esc(n)}</option>`).join("")}</datalist></label><label>Etiquetas<input id="eiE" value="${esc(x.etiquetas.join(", "))}"></label></div>
   <label class="small"><input type="checkbox" id="eiOk" ${x.hecho?"checked":""}> ✔ Ya está atendido</label>
   <label class="small"><input type="checkbox" id="eiAv" ${x.avisado?"checked":""}> 📣 Ya avisé o ya está compartido <span class="muted">(con el colegio, el grupo, el coautor…)</span></label><input id="eiAvN" value="${esc(x.avisado&&x.avisado.nota||"")}" placeholder="¿Dónde o a quién? (opcional)">
   ${parHo()?`<label class="small"><input type="checkbox" id="eiPriv" ${x.priv?"checked":""}> 🔒 Solo para mí</label>`:""}
   ${x0?`<p class="small muted">${esc([x0.quien?"Subió "+x0.quien:"",x0.avisado?"📣 Avisado por "+x0.avisado.quien+" el "+new Date(x0.avisado.t).toLocaleDateString("es-CO"):"",vis.length?"👁 Visto por "+vis.map(([n,t])=>n+" ("+new Date(t).toLocaleDateString("es-CO")+")").join(", "):""].filter(Boolean).join(" · "))}</p>`:""}`,
   [...(x0?[["🗑 Borrar","",()=>{if(!confirm("¿Borrar"+(parHo()&&!x0.priv?" (también para "+otroHo()+")":"")+"?"))return;const c=structuredClone(x0);S.espItems=S.espItems.filter(y=>y!==x0);(S.eliminados=S.eliminados||[]).push({id:x0.id,fecha:new Date().toISOString()});changed();cerrar();render();deshacer("🗑 Borrado",()=>{S.espItems.push({...c,id:uid(),editado:new Date().toISOString()});changed();render()})}]]:[]),
    ["Cancelar","",cerrar],["Guardar","p",()=>{const cl=(document.querySelector('input[name="eiCl"]:checked')||{}).value||"nota",t=$("#eiT").value.trim();if(!t&&!EIE.adj.length){aviso("Escribe un título o agrega un archivo");return}
      const av=$("#eiAv").checked?(x.avisado||{t:new Date().toISOString(),quien:yoHo()}):null;if(av)av.nota=$("#eiAvN").value.trim();
      const n=normEi({...x,clase:cl,titulo:t||(EIE.adj[0]&&(EIE.adj[0].original||EIE.adj[0].nombre))||"",texto:$("#eiX").value,fecha:$("#eiF").value,hora:$("#eiH").value,venc:$("#eiV").value,url:$("#eiU").value.trim(),adjuntos:EIE.adj,
        personas:$("#eiP").value.split(",").map(s=>s.trim()).filter(Boolean),etiquetas:$("#eiE").value.split(",").map(s=>s.trim()).filter(Boolean),hecho:$("#eiOk").checked,avisado:av,priv:$("#eiPriv")?$("#eiPriv").checked:false});
      tocaHo(n);if(x0)Object.assign(x0,n);else(S.espItems=S.espItems||[]).push(n);changed();cerrar();render();aviso("📂 Guardado")}]]);
  pinta();document.querySelectorAll("#eiCl input").forEach(r=>r.onchange=()=>document.querySelectorAll("#eiCl label").forEach(l=>l.className="fchip "+(l.querySelector("input").checked?"on":"off")));
  $("#eiAdj").onchange=async ev=>{for(const f of ev.target.files){try{EIE.adj.push(await adjDeArchivo(f,$("#eiF").value||hoyISO(),($("#eiT")||{}).value||""))}catch(er){aviso(String(er.message||er))}}ev.target.value="";pinta()}}
function bindEspacios(){const v=$("#view");document.querySelectorAll("#tabsH button").forEach(b=>b.classList.toggle("on",b.dataset.th==="esp"));
  const on=(s,f)=>{const el=$(s);if(el)el.onclick=f};
  on("#esNuevo",()=>editarEspacio(null));on("#esVolver",()=>{ES.id="";ES.q="";render()});on("#esEdit",()=>editarEspacio(ES.id));on("#esAdd",()=>editarEi(null,{clase:ES.sub==="fotos"?"foto":ES.sub==="docs"?"doc":ES.sub==="pend"?"aviso":"nota"}));
  v.querySelectorAll("[data-esab]").forEach(el=>el.onclick=ev=>{ev.preventDefault();ES.id=el.dataset.esab;ES.sub="linea";ES.q="";render()});
  v.querySelectorAll("[data-essug]").forEach(b=>b.onclick=()=>{let [t,n]=b.dataset.essug.split("|");if(n==="?"){n=(prompt("¿De quién es el colegio? (nombre)")||"").trim();if(!n)return}const e=t==="colegio"?crearEspacio({nombre:"Colegio de "+n,ico:"🏫",tipo:"colegio",personas:[n]}):crearEspacio({nombre:"Investigación conjunta",ico:"🔬",tipo:"inv",personas:[yoHo(),otroHo()].filter(Boolean)});ES.id=e.id;ES.sub="linea";ES.q="";render()});
  v.querySelectorAll("[data-essub]").forEach(b=>b.onclick=()=>{ES.sub=b.dataset.essub;render()});
  v.querySelectorAll("[data-ei]").forEach(el=>el.onclick=ev=>{if(ev.target.closest("input,a,img,[data-ver]"))return;editarEi(el.dataset.ei)});
  v.querySelectorAll("[data-eiok]").forEach(c=>c.onchange=()=>{const x=S.espItems.find(y=>y.id===c.dataset.eiok);if(!x)return;x.hecho=c.checked;tocaHo(x);changed();render()});
  const q=$("#esQ");if(q)q.oninput=()=>{ES.q=q.value;clearTimeout(ES.tq);ES.tq=setTimeout(()=>{render();const n=$("#esQ");if(n){n.focus();n.setSelectionRange(n.value.length,n.value.length)}},250)};
  if(typeof llenarMedia==="function")llenarMedia(v);v.querySelectorAll("[data-ver]").forEach(i=>i.onclick=ev=>{ev.stopPropagation();const a=buscaEntradaAdj(i.dataset.ver);if(a&&typeof abrirAdj==="function")abrirAdj(a)})}
// ---------------------------------------------------------------- agenda, avisos, Inicio
window.addEventListener("load",()=>{
  const ir=window.itemsRango;if(typeof ir==="function")window.itemsRango=function(desde,hasta){const L=ir.apply(this,arguments);if(S){for(const x of S.espItems||[]){const e=espDe(x.espacio);if(!e||e.archivado)continue;
      const f=!x.hecho&&x.venc?x.venc:(x.clase==="evento"?x.fecha:"");if(f&&f>=desde&&f<=hasta)L.push({k:"es",fecha:f,hora:x.clase==="evento"?x.hora:"",h:x,e})}L.sort((a,b)=>a.fecha.localeCompare(b.fecha)||(a.hora||"").localeCompare(b.hora||""))}return L};
  const ti=window.tarjetaItem;if(typeof ti==="function")window.tarjetaItem=function(x){if(x&&x.k==="es"){const h=x.h;return`<div class="it hoag ${h.hecho?"hecha":""}" data-esag="${esc(h.id)}"><div class="ih">${x.hora?`<span class="hr2">${esc(x.hora)}</span>`:""}<b class="click">${icoEi(h)} ${esc(h.titulo)}</b><span class="sp"></span><span class="chip">${esc(x.e.ico+" "+x.e.nombre)}</span></div>${h.venc&&!h.hecho?`<div class="small muted">⏳ Fecha límite</div>`:""}</div>`}return ti.apply(this,arguments)};
  const bd=window.bindDiario;if(typeof bd==="function")window.bindDiario=function(){const r=bd.apply(this,arguments);document.querySelectorAll("#view [data-esag]").forEach(el=>el.onclick=ev=>{ev.stopPropagation();const x=(S.espItems||[]).find(y=>y.id===el.dataset.esag);if(x){ES.id=x.espacio;editarEi(x.id)}});return r};
  const la=window.listaAvisos;if(typeof la==="function")window.listaAvisos=function(){const out=la.apply(this,arguments);try{const disc=S.avisos&&S.avisos.discreto,lim=Date.now()+8*864e5;
    for(const x of S.espItems||[]){if(x.hecho)continue;const e=espDe(x.espacio);if(!e||e.archivado)continue;const pon=(t,txt,suf)=>{if(t>=Date.now()-36e5&&t<=lim)out.push({id:("es"+x.id+suf).replace(/[^\w-]/g,"_").slice(0,80),t,txt:disc?"📂 Tienes un pendiente familiar.":txt})};
      if(x.venc){pon(new Date(masDias(x.venc,-1)+"T19:00:00").getTime(),`${e.ico} Mañana vence: ${x.titulo} (${e.nombre})`,"v1");pon(new Date(x.venc+"T07:00:00").getTime(),`${e.ico} Hoy vence: ${x.titulo} (${e.nombre})`,"v0")}
      if(x.clase==="evento"&&x.fecha&&x.hora)pon(new Date(x.fecha+"T"+x.hora+":00").getTime()-3600e3,`${e.ico} En 1 hora: ${x.titulo} (${e.nombre})`,"ev")}}catch(er){}return out};
  const vi=window.vInicio;if(typeof vi==="function")window.vInicio=function(){const r=vi.apply(this,arguments);try{if(!S||$("#esIni"))return r;const N=(S.espItems||[]).filter(x=>nuevoParaMi(x)&&espDe(x.espacio)&&!espDe(x.espacio).archivado),hoy=hoyISO(),P=(S.espItems||[]).filter(x=>!x.hecho&&x.venc&&x.venc<=masDias(hoy,3)&&espDe(x.espacio));
    if(!N.length&&!P.length)return r;const v=$("#view");const d=document.createElement("div");d.innerHTML=`<div class="card rsm" id="esIni"><div class="ih"><b>📂 Espacios compartidos</b><span class="sp"></span>${N.length?`<span class="chip nuevo">🆕 ${N.length}</span>`:""}</div>
      ${P.slice(0,4).map(x=>`<div class="small click" data-esi="${esc(x.id)}">${x.venc<hoy?'<b class="neg">venció</b> ':"⏳ "}${esc(fechaCorta(x.venc))} · ${esc(espDe(x.espacio).ico+" "+x.titulo)}</div>`).join("")}
      ${N.slice(0,4).map(x=>`<div class="small click" data-esi="${esc(x.id)}">🆕 ${esc(espDe(x.espacio).ico+" "+x.titulo)} <span class="muted">· ${esc(x.quien)}</span></div>`).join("")}</div>`;
    const c=d.firstElementChild,ref=v&&v.querySelector(".card.rsm");if(ref)ref.before(c);else if(v)v.appendChild(c);c.querySelectorAll("[data-esi]").forEach(s=>s.onclick=()=>{const x=S.espItems.find(y=>y.id===s.dataset.esi);if(!x)return;HO.vista="esp";ES.id=x.espacio;irModulo("hog");editarEi(x.id)})}catch(er){}return r};
  // compartir desde otras apps / la bandeja hacia un espacio
  if(typeof verBandeja==="function"){const vb=verBandeja;verBandeja=function(){const r=vb.apply(this,arguments);const E=(S.espacios||[]).filter(e=>!e.archivado);if(!E.length)return r;
    document.querySelectorAll(".bait[data-ba]").forEach(el=>{const f=el.querySelector(".filters");if(!f||f.querySelector("[data-baes]"))return;f.insertAdjacentHTML("beforeend",`<select class="b s" data-baes="${esc(el.dataset.ba)}"><option value="">📂 A un espacio…</option>${E.map(e=>`<option value="${esc(e.id)}">${esc(e.ico+" "+e.nombre)}</option>`).join("")}</select>`)});
    document.querySelectorAll("[data-baes]").forEach(s=>s.onchange=()=>{if(!s.value)return;const x=(S.bandeja||[]).find(y=>y.id===s.dataset.baes);if(!x)return;
      const n=normEi({espacio:s.value,clase:(x.adjuntos||[]).some(a=>esImg(a))&&!(x.adjuntos||[]).some(a=>!esImg(a))?"foto":(x.adjuntos||[]).length?"doc":/circular|aviso|reuni[oó]n|matr[ií]cula|pago/i.test(x.titulo+" "+x.texto)?"aviso":"nota",
        titulo:x.titulo||String(x.texto||"").split("\n")[0].slice(0,200),texto:x.texto,url:x.url,adjuntos:x.adjuntos||[],fecha:diaLocal(x.fecha||new Date().toISOString()),creado:new Date().toISOString(),quien:yoHo()});
      tocaHo(n);(S.espItems=S.espItems||[]).push(n);if(typeof quitarBa==="function")quitarBa(x.id);else S.bandeja=S.bandeja.filter(y=>y!==x);changed();if(typeof pintaBadge==="function")pintaBadge();verBandeja();aviso("📂 Guardado en "+espDe(s.value).nombre)});
    return r}}});
