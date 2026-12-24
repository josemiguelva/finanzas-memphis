"use strict";
// =====================================================================================================
// Memphis · 📚 ORGANIZAR LA BIBLIOTECA: selección con Shift/Ctrl, arrastrar para agrupar o mover a una colección,
// 🔗 agrupar varios elementos en uno, 📅 cambiar la fecha, 📓 pasar al Diario y ↩️ deshacer en todas las acciones.
// =====================================================================================================
const BVX={ult:"",F:null,t:0,msg:""};
// Títulos que no dicen nada (nombres de archivo, capturas, códigos)
const tituloVacio=t=>{t=String(t||"").trim();return!t||/^(untitled|sin t[ií]tulo|\(sin t[ií]tulo\)|imagen|image|foto|photo|archivo|file)(\s*\(\d+\))?$/i.test(t)||/^(img|vid|pxl|dsc|wa|screenshot|captura)[\s_-]?[\w-]*$/i.test(t)||/^\d+[\s_-]*(screenshot|captura)/i.test(t)||/^[\w-]{24,}$/.test(t)||/_preview$/i.test(t)||/^[\d\s_.:-]{6,}$/.test(t)};
// ---------------------------------------------------------------- deshacer
function fotoB(){return{b:structuredClone(S.biblio||[]),d:structuredClone(S.diario||[])}}
function restaurarB(F){const ah=new Date().toISOString(),ids={b:new Set((S.biblio||[]).map(x=>x.id)),d:new Set((S.diario||[]).map(x=>x.id))};
  for(const [k,L] of [["b","biblio"],["d","diario"]]){const cur=new Map((S[L]||[]).map(x=>[x.id,x])),fuera=new Set(F[k].map(x=>x.id));
    const out=F[k].map(x=>{const c=cur.get(x.id);if(!c){const y=structuredClone(x);y.id=uid();y.editado=ah;return y} // volvía de borrado: id nuevo (el viejo quedó como eliminado)
      if(JSON.stringify(c)!==JSON.stringify(x)){const y=structuredClone(x);y.editado=ah;return y}return c});
    for(const x of S[L]||[])if(!fuera.has(x.id)){(S.eliminados=S.eliminados||[]).push({id:x.id,fecha:ah})} // lo creado por la acción se quita
    S[L]=out}
  {const vivos=new Set([...(S.biblio||[]),...(S.diario||[])].map(x=>JSON.stringify([x.titulo,x.creado])));S.papelera=(S.papelera||[]).filter(p=>!(p.obj&&(p.tipo==="biblio"||p.tipo==="diario")&&vivos.has(JSON.stringify([p.obj.titulo,p.obj.creado]))&&Date.now()-new Date(p.fecha)<600000))}
  changed();render()}
function conDeshacer(msg,fn){const F=fotoB();const r=fn();if(r===false)return;deshacer(msg,()=>restaurarB(F))}
// Para acciones que terminan en un diálogo (etiquetas, colección, estado): el primer cambio guardado ofrece deshacer
function armarDeshacer(msg){BVX.F=fotoB();BVX.t=Date.now();BVX.msg=msg}
{const ch=changed;changed=function(){const r=ch.apply(this,arguments);if(BVX.F&&Date.now()-BVX.t<180000){const F=BVX.F,m=BVX.msg;BVX.F=null;setTimeout(()=>deshacer(m,()=>restaurarB(F)),60)}return r}}
// ---------------------------------------------------------------- acciones
const fechaDeB=x=>diaLocal(x.creado||new Date().toISOString());
function entradaDiario(o){return{id:uid(),tipo:"nota",titulo:String(o.titulo||"").slice(0,300),texto:o.texto||"",fecha:o.fecha,hora:o.hora||"",horaFin:"",fechaFin:"",todoDia:false,lugar:"",alertas:[],adjuntos:o.adjuntos||[],enlaces:[],creado:o.creado||new Date().toISOString(),editado:"",fijado:false,versiones:[]}}
function unirTextos(X,titulo){const out=[];for(const x of X){const t=String(x.texto||"").trim(),cab=!tituloVacio(x.titulo)&&claveF(x.titulo)!==claveF(titulo)&&!t.includes(x.titulo)?"**"+x.titulo+"**":"";
    const u=x.url&&!t.includes(x.url)?x.url:"";const p=[cab,t,u].filter(Boolean).join("\n");if(p&&!out.includes(p))out.push(p)}return out.join("\n\n")}
function adjUnidos(X){const v=new Set(),o=[];for(const x of X)for(const a of x.adjuntos||[]){const k=a.sha||a.url||a.nombre;if(v.has(k))continue;v.add(k);o.push(a)}return o}
function unirEnUnoB(ids){const X=ids.map(id=>(S.biblio||[]).find(y=>y.id===id)).filter(x=>x&&!bloqB(x)).sort((a,b)=>String(a.creado).localeCompare(String(b.creado)));
  if(X.length<2){aviso("Elige al menos dos elementos");return}
  const ti=(X.find(x=>!tituloVacio(x.titulo))||{}).titulo||"",fotos=X.reduce((n,x)=>n+(x.adjuntos||[]).filter(a=>typeof esImg==="function"&&esImg(a)).length,0);
  const tDef=ti||(fotos?`📷 ${fotos} foto${fotos>1?"s":""}`:"Grupo de "+X.length),f0=fechaDeB(X[0]),f1=fechaDeB(X[X.length-1]);
  dlg("🔗 Agrupar "+X.length+" elementos",`<p class="small">Quedan en <b>una sola entrada</b> con todos sus textos, fotos y archivos. Se puede deshacer.</p>
    <label>Título</label><input id="agT" value="${esc(tDef)}" style="width:100%">
    <label>Fecha</label><input type="date" id="agF" value="${f0}"> ${f0!==f1?`<span class="small muted">(van del ${esc(fechaCorta(f0))} al ${esc(fechaCorta(f1))})</span>`:""}
    <div class="small" style="margin-top:8px"><b>¿Dónde queda?</b></div>
    <label class="small"><input type="radio" name="agD" value="bib" checked> 📚 En la Biblioteca</label>
    <label class="small"><input type="radio" name="agD" value="dia"> 📓 En el Diario, en esa fecha</label>
    <div class="small muted" style="max-height:120px;overflow:auto;margin-top:6px">${X.map(x=>`<div>• ${esc((x.titulo||"(sin título)").slice(0,90))} <span class="muted">${esc(fechaCorta(fechaDeB(x)))}</span></div>`).join("")}</div>`,
    [["Cancelar","",cerrar],["🔗 Agrupar","p",()=>{const titulo=$("#agT").value.trim(),fecha=$("#agF").value||f0,dest=document.querySelector('input[name="agD"]:checked').value;cerrar();
      conDeshacer(`🔗 ${X.length} agrupados`,()=>{const texto=unirTextos(X,titulo),adj=adjUnidos(X),etq=[...new Set(X.flatMap(x=>x.etiquetas||[]))].slice(0,30),ah=new Date().toISOString(),h=new Date(X[0].creado||ah);
        const creado=new Date(fecha+"T"+String(h.getHours()).padStart(2,"0")+":"+String(h.getMinutes()).padStart(2,"0")+":00").toISOString();
        if(dest==="dia"){const tx=texto+(etq.length?(texto?"\n\n":"")+etq.map(t=>"#["+t+"]").join(" "):"");(S.diario=S.diario||[]).push(entradaDiario({titulo,texto:tx,fecha,adjuntos:adj,creado}));for(const x of X)borrarConPapelera("biblio",x.id)}
        else{const base=X[0];Object.assign(base,{titulo:titulo||base.titulo,texto,adjuntos:adj,etiquetas:etq,creado,editado:ah,tipo:adj.length&&!texto?base.tipo:"nota"});if(!base.coleccion)base.coleccion=(X.find(x=>x.coleccion)||{}).coleccion||"";
          for(const x of X.slice(1))borrarConPapelera("biblio",x.id)}
        BV.sel.clear();BV.selOn=false;changed();render()})}]])}
function fechaB(ids){const X=ids.map(id=>(S.biblio||[]).find(y=>y.id===id)).filter(x=>x&&!bloqB(x));if(!X.length)return;
  dlg("📅 Cambiar la fecha",`<p class="small">${X.length} elemento${X.length>1?"s":""}. Es la fecha con la que se ordena y se busca.</p><input type="date" id="cfF" value="${fechaDeB(X[0])}"> <input type="time" id="cfH" value="">
    <p class="small muted">Sin hora, cada uno conserva la suya.</p>`,[["Cancelar","",cerrar],["Cambiar","p",()=>{const f=$("#cfF").value,hh=$("#cfH").value;if(!f)return;cerrar();
      conDeshacer(`📅 Fecha cambiada (${X.length})`,()=>{const ah=new Date().toISOString();for(const x of X){const d=new Date(x.creado||ah),h=hh||String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");x.creado=new Date(f+"T"+h+":00").toISOString();x.editado=ah}changed();render()})}]])}
function alDiarioB(ids){const X=ids.map(id=>(S.biblio||[]).find(y=>y.id===id)).filter(x=>x&&!bloqB(x));if(!X.length)return;
  if(!confirm(`¿Mover ${X.length} elemento${X.length>1?"s":""} al Diario, cada uno en su fecha?\n\nSale${X.length>1?"n":""} de la Biblioteca (queda${X.length>1?"n":""} en la papelera). Si solo quieres relacionarlo${X.length>1?"s":""}, usa «🔗 Vincular».`))return;
  conDeshacer(`📓 ${X.length} al Diario`,()=>{for(const x of X){const t=[x.texto,x.url&&!String(x.texto||"").includes(x.url)?x.url:"",(x.etiquetas||[]).length?x.etiquetas.map(e=>"#["+e+"]").join(" "):""].filter(Boolean).join("\n\n"),d=new Date(x.creado||Date.now());
      (S.diario=S.diario||[]).push(entradaDiario({titulo:tituloVacio(x.titulo)?"":x.titulo,texto:t,fecha:fechaDeB(x),hora:String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"),adjuntos:(x.adjuntos||[]).slice(),creado:x.creado}));borrarConPapelera("biblio",x.id)}
    BV.sel.clear();BV.selOn=false;changed();render()});aviso("📓 Quedaron en el Diario, en su fecha")}
function aColeccionB(ids,col){const X=ids.map(id=>(S.biblio||[]).find(y=>y.id===id)).filter(x=>x&&!bloqB(x));if(!X.length)return;
  conDeshacer(`📂 ${X.length} a «${col}»`,()=>{const ah=new Date().toISOString();for(const x of X){x.coleccion=col;x.editado=ah}changed();render()})}
// ---------------------------------------------------------------- lector al lado: siempre a la vista (debajo del encabezado) y con ancho ajustable
function anchoLector(){try{return+localStorage.getItem("memphisBvLw")||0}catch(e){return 0}}
function medirEncabezado(){const h=document.querySelector("header");if(h)document.documentElement.style.setProperty("--hh",Math.ceil(h.getBoundingClientRect().height)+"px")}
addEventListener("resize",medirEncabezado);addEventListener("load",()=>{medirEncabezado();const h=document.querySelector("header");if(h&&"ResizeObserver" in window)new ResizeObserver(medirEncabezado).observe(h)});
document.addEventListener("pointerdown",ev=>{const sp=ev.target.closest&&ev.target.closest(".bvsp");if(!sp)return;ev.preventDefault();const lay=sp.parentElement;sp.classList.add("on");document.body.classList.add("arrastrando");
  const mover=e=>{const r=lay.getBoundingClientRect(),w=Math.round(Math.max(280,Math.min(r.right-e.clientX-4,r.width-300)));lay.style.setProperty("--lw",w+"px")};
  const soltar=()=>{removeEventListener("pointermove",mover);removeEventListener("pointerup",soltar);sp.classList.remove("on");document.body.classList.remove("arrastrando");const v=parseInt(lay.style.getPropertyValue("--lw"))||0;try{if(v)localStorage.setItem("memphisBvLw",String(v))}catch(e){}};
  addEventListener("pointermove",mover);addEventListener("pointerup",soltar)});
document.addEventListener("dblclick",ev=>{const sp=ev.target.closest&&ev.target.closest(".bvsp");if(!sp)return;sp.parentElement.style.removeProperty("--lw");try{localStorage.removeItem("memphisBvLw")}catch(e){}});
// ---------------------------------------------------------------- barra de selección, menú y gestos
window.addEventListener("load",()=>{
  if(typeof barraSel==="function"){const bs=barraSel;barraSel=function(L){let h=bs.apply(this,arguments);const n=BV.sel.size;if(!n)return h;
      return h.replace('<button class="b s" data-bva="est">',`${n>1?'<button class="b s" data-bva="agr" title="Juntar en una sola entrada">🔗 Agrupar</button>':""}<button class="b s" data-bva="fecha">📅 Fecha</button><button class="b s" data-bva="dia" title="Mover al Diario, cada uno en su fecha (sale de la Biblioteca)">📓 Mover al Diario</button><button class="b s" data-bva="est">`)}}
  const as=window.accionSel;if(typeof as==="function")window.accionSel=function(a){const ids=[...BV.sel];
    if(a==="agr")return unirEnUnoB(ids);if(a==="fecha")return fechaB(ids);if(a==="dia")return alDiarioB(ids);
    if(a==="etq"||a==="col"||a==="est")armarDeshacer({etq:"🏷 Etiquetas aplicadas",col:"📂 Colección cambiada",est:"Estado cambiado"}[a]);
    if(a==="del"){const X=ids.map(id=>(S.biblio||[]).find(y=>y.id===id)).filter(Boolean);if(!X.length||!confirm(`¿Borrar ${X.length} elemento(s)?`))return;conDeshacer(`🗑 ${X.length} borrados`,()=>{for(const x of X)borrarConPapelera("biblio",x.id);BV.sel.clear();render()});return}
    return as.apply(this,arguments)};
  if(typeof accionesB==="function"){const ab=accionesB;accionesB=function(x){const A=ab.apply(this,arguments);
      for(const it of A)if(Array.isArray(it)&&/Mover a colección|Etiquetar/.test(it[1])){const f=it[2];it[2]=()=>{armarDeshacer(/Etiq/.test(it[1])?"🏷 Etiquetas cambiadas":"📂 Colección cambiada");return f()}}
      const i=A.findIndex(it=>it==="—");const extra=[["📅","Cambiar fecha…",()=>fechaB([x.id])],["🔗","Agrupar con otros…",()=>{BV.selOn=true;BV.sel.clear();BV.sel.add(x.id);if(MOD==="bib")render();aviso("Marca los otros y toca «🔗 Agrupar»")}],["📓","Mover al Diario",()=>alDiarioB([x.id])]];
      A.splice(i<0?A.length:i,0,...extra);
      const del=A.find(it=>Array.isArray(it)&&it[1]==="Borrar");if(del)del[2]=()=>{if(!confirm("¿Borrar «"+(x.titulo||"esto")+"»?"))return;conDeshacer("🗑 Borrado",()=>{borrarConPapelera("biblio",x.id);render()})};return A}}
  // Clic derecho sobre cualquier elemento de las vistas de la Biblioteca (lista, tabla, fichas, galería, tablero)
  document.addEventListener("contextmenu",ev=>{const el=ev.target.closest&&ev.target.closest("#view [data-bvo]");if(!el||enEscritura(ev.target)||typeof accionesB!=="function")return;const x=(S.biblio||[]).find(y=>y.id===el.dataset.bvo);if(!x||bloqB(x))return;
    ev.preventDefault();ev.stopPropagation();abrirMenu(accionesB(x),ev.clientX,ev.clientY,x.titulo)},true);
  // PC: Ctrl/⌘ + clic suma a la selección; Shift + clic selecciona el rango
  document.addEventListener("click",ev=>{if(typeof MOD==="undefined"||MOD!=="bib"||!(ev.shiftKey||ev.ctrlKey||ev.metaKey))return;const el=ev.target.closest&&ev.target.closest("#view [data-bvo]");if(!el||ev.target.closest("a,button,input,select"))return;
    ev.preventDefault();ev.stopPropagation();const id=el.dataset.bvo;BV.selOn=true;
    if(ev.shiftKey&&BVX.ult){const L=[...document.querySelectorAll("#view [data-bvo]")].map(e=>e.dataset.bvo),a=L.indexOf(BVX.ult),b=L.indexOf(id);if(a>=0&&b>=0){for(const k of L.slice(Math.min(a,b),Math.max(a,b)+1))BV.sel.add(k)}else selToggle(id)}
    else selToggle(id);BVX.ult=id;render()},true);
  document.addEventListener("click",ev=>{const el=ev.target.closest&&ev.target.closest("#view [data-bvo]");if(el&&BV.selOn)BVX.ult=el.dataset.bvo},false);
  // PC: arrastrar un elemento sobre otro = agrupar; sobre una colección = moverlo
  const bb=window.bindBiblio;if(typeof bb==="function")window.bindBiblio=function(){const r=bb.apply(this,arguments);if(!matchMedia("(pointer:fine)").matches)return r;
    document.querySelectorAll("#view [data-bvo]").forEach(el=>{if(el.dataset.bvk)return;el.draggable=true;
      el.addEventListener("dragstart",ev=>{const id=el.dataset.bvo,ids=BV.sel.has(id)?[...BV.sel]:[id];ev.dataTransfer.setData("text/memphis-bg",JSON.stringify(ids));ev.dataTransfer.effectAllowed="move";el.classList.add("arr")});
      el.addEventListener("dragend",()=>{el.classList.remove("arr");document.querySelectorAll(".over").forEach(o=>o.classList.remove("over"))});
      el.addEventListener("dragover",ev=>{if([...ev.dataTransfer.types].includes("text/memphis-bg")){ev.preventDefault();el.classList.add("over")}});
      el.addEventListener("dragleave",()=>el.classList.remove("over"));
      el.addEventListener("drop",ev=>{const d=ev.dataTransfer.getData("text/memphis-bg");if(!d)return;ev.preventDefault();ev.stopPropagation();el.classList.remove("over");let ids=[];try{ids=JSON.parse(d)}catch(e){return}
        const t=el.dataset.bvo;if(ids.includes(t)&&ids.length<2)return;unirEnUnoB([t,...ids.filter(i=>i!==t)])})});
    document.querySelectorAll("#view [data-bvcol]").forEach(a=>{const col=a.dataset.bvcol;if(!col)return;
      a.addEventListener("dragover",ev=>{if([...ev.dataTransfer.types].includes("text/memphis-bg")){ev.preventDefault();a.classList.add("over")}});a.addEventListener("dragleave",()=>a.classList.remove("over"));
      a.addEventListener("drop",ev=>{const d=ev.dataTransfer.getData("text/memphis-bg");if(!d)return;ev.preventDefault();a.classList.remove("over");try{aColeccionB(JSON.parse(d),col)}catch(e){}})});
    return r};
});
