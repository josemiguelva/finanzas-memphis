"use strict";
// =====================================================================================================
// Memphis · 🖼 FOTOS 5 (dic 2026)
//  · Visor dentro de la app: tocar cualquier miniatura (data-ver) abre la foto en grande, con anterior/siguiente (botones,
//    flechas o deslizar), su título y explicación, y «Abrir aparte» (lo de antes). Los archivos que no son foto se abren como siempre.
//  · Hogar: el editor muestra TODAS las fotos (antes 4 y «+2»), cada una con su título debajo; al tocarla puedes escribir
//    un título y una explicación opcionales (adjunto.titulo ≤120, adjunto.desc ≤2000) o quitarla. Se pueden subir varias
//    de una vez sin escribir nada.
//  · Hogar: «＋ Crear actividad nueva…» y «＋ Crear tipo nuevo…» en el propio editor (usa el catálogo de siempre).
// =====================================================================================================
const FV5={L:[],i:0,ed:false,onq:null,u:new Map()};
const fvImg=a=>a&&a.tipo!=="enlace"&&typeof esImg==="function"&&esImg(a);
// busca la lista de fotos a la que pertenece un adjunto (para poder pasar a la siguiente)
function fvGrupo(sha,el){if(el&&el.closest("#hoAdjL")&&typeof HOE!=="undefined")return{L:HOE.adj,ed:true};
  const regs=[...(S.diario||[]),...(S.salud||[]),...(S.mov||[]),...(S.venc||[]),...LISTAS_EXTRA.flatMap(L=>S[L.k]||[])];
  for(const r of regs)if((r.adjuntos||[]).some(a=>a.sha===sha))return{L:r.adjuntos,ed:false};
  const a=typeof buscaEntradaAdj==="function"?buscaEntradaAdj(sha):null;return a?{L:[a],ed:false}:null}
function verFotos(L,i,opt){FV5.L=(L||[]).filter(fvImg);if(!FV5.L.length)return;FV5.i=Math.max(0,Math.min(i||0,FV5.L.length-1));FV5.ed=!!(opt&&opt.editable);FV5.onq=opt&&opt.onQuitar||null;
  let v=$("#fvV");if(!v){document.body.insertAdjacentHTML("beforeend",`<dialog id="fvV" aria-label="Foto"><div class="fvTop"><span id="fvN" class="small"></span><span class="sp"></span><button class="b s" id="fvAb" title="Abrir aparte o descargar">↗ Abrir aparte</button><button class="b s" id="fvX" aria-label="Cerrar">✕</button></div>
    <div class="fvImgW"><button class="fvNav" id="fvP" aria-label="Anterior">‹</button><img id="fvI" alt=""><button class="fvNav" id="fvS" aria-label="Siguiente">›</button></div><div id="fvTx"></div></dialog>`);v=$("#fvV");v.addEventListener("close",()=>{if(typeof pintaAdjHo==="function"&&$("#hoAdjL"))pintaAdjHo()});
    $("#fvX").onclick=cerrarFotos;$("#fvP").onclick=()=>fvIr(-1);$("#fvS").onclick=()=>fvIr(1);$("#fvAb").onclick=()=>{const a=FV5.L[FV5.i];if(a)abrirAdj(a)};
    v.addEventListener("keydown",e=>{if(e.target.matches("input,textarea"))return;if(e.key==="ArrowLeft"&&0){}else if(e.key==="ArrowLeft")fvIr(-1);else if(e.key==="ArrowRight")fvIr(1)});
    let x0=null;const im=$(".fvImgW");im.addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:true});im.addEventListener("touchend",e=>{if(x0==null)return;const d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>50)fvIr(d<0?1:-1)})}
  if(!v.open)v.showModal();fvPinta()}
function cerrarFotos(){const v=$("#fvV");if(v&&v.open)v.close()}
function fvIr(d){const n=FV5.L.length;if(n<2)return;FV5.i=(FV5.i+d+n)%n;fvPinta()}
async function fvPinta(){const a=FV5.L[FV5.i];if(!a)return;$("#fvN").textContent=FV5.L.length>1?`${FV5.i+1} de ${FV5.L.length}`:"";$("#fvP").hidden=$("#fvS").hidden=FV5.L.length<2;
  const im=$("#fvI");im.removeAttribute("src");im.alt=a.titulo||a.original||"Foto";
  $("#fvTx").innerHTML=FV5.ed?`<input id="fvT" maxlength="120" placeholder="Título (opcional)" value="${esc(a.titulo||"")}"><textarea id="fvD" rows="3" maxlength="2000" placeholder="Explicación (opcional): qué se ve, qué se arregló, qué dice…">${esc(a.desc||"")}</textarea>
    <div class="fvBt"><button class="b s" id="fvQ">🗑 Quitar esta foto</button><span class="sp"></span><span class="small muted">Se guarda al tocar «Guardar» en la actividad</span></div>`
    :(a.titulo||a.desc?`${a.titulo?`<b>${esc(a.titulo)}</b>`:""}${a.desc?`<p class="fvDesc">${esc(a.desc)}</p>`:""}`:"");
  if(FV5.ed){const t=$("#fvT"),d=$("#fvD"),set=(k,v)=>{v=v.trim();if(v)a[k]=v;else delete a[k]};t.oninput=()=>set("titulo",t.value.slice(0,120));d.oninput=()=>set("desc",d.value.slice(0,2000));
    $("#fvQ").onclick=()=>{if(!confirm("¿Quitar esta foto de la actividad?"))return;const L=typeof HOE!=="undefined"?HOE.adj:null,k=L?L.indexOf(a):-1;if(k>=0)L.splice(k,1);FV5.L.splice(FV5.i,1);if(!FV5.L.length){cerrarFotos();return}FV5.i=Math.min(FV5.i,FV5.L.length-1);fvPinta()}}
  try{const u=FV5.u.get(a.sha)||await urlAdj(a);FV5.u.set(a.sha,u);if(FV5.L[FV5.i]===a)im.src=u}catch(e){$("#fvTx").insertAdjacentHTML("afterbegin",'<p class="small muted">(Esta foto no está disponible en este equipo)</p>')}}
// ---------------------------------------------------------------- Hogar: todas las fotos, con su título
function pintaAdjHo5(){const c=$("#hoAdjL");if(!c)return;const A=HOE.adj,F=A.filter(fvImg),O=A.filter(a=>!fvImg(a));
  c.innerHTML=(F.length?`<div class="fv5g">${F.map((a,i)=>`<button type="button" class="fv5t" data-fv="${i}" aria-label="Ver foto ${i+1}${a.titulo?": "+esc(a.titulo):""}"><img data-mini="${esc(a.sha)}" alt="" loading="lazy"><span class="fv5c ${a.titulo||a.desc?"":"muted"}">${esc(a.titulo||(a.desc?String(a.desc).split("\n")[0]:"＋ Describir"))}</span></button>`).join("")}</div>`:"")
    +(O.length?`<div class="small">${O.map(a=>`<a href="#" data-fvo="${esc(a.sha||a.url||"")}">${a.tipo==="enlace"?"🔗":"📎"} ${esc(a.titulo||a.nombre||a.original||"archivo")}</a>`).join(" · ")}</div>`:"")
    +(A.length?`<div class="small muted">${A.length} archivo(s)${F.length?" · toca una foto para verla y describirla":""} · <a href="#" id="hoAdjX">quitar todos</a></div>`:"");
  if(typeof llenarMedia==="function")llenarMedia(c);
  c.querySelectorAll("[data-fv]").forEach(b=>b.onclick=()=>verFotos(HOE.adj,+b.dataset.fv,{editable:true}));
  c.querySelectorAll("[data-fvo]").forEach(l=>l.onclick=ev=>{ev.preventDefault();const a=HOE.adj.find(x=>(x.sha||x.url)===l.dataset.fvo);if(a)abrirAdj(a)});
  const x=$("#hoAdjX");if(x)x.onclick=ev=>{ev.preventDefault();if(!confirm("¿Quitar todos los archivos de esta actividad?"))return;HOE.adj.length=0;pintaAdjHo()}}
// ---------------------------------------------------------------- Hogar: crear actividad o tipo desde el editor
function hoCrearCat(esTipo){const sel=esTipo?$("#hoTipo"):$("#hoAct");if(!sel)return;const prev=sel.dataset.prev||"";
  let w=$("#hoNC");if(w)w.remove();sel.closest("label").insertAdjacentHTML("afterend",`<div id="hoNC" class="hoNC"><input id="hoNCi" maxlength="4" value="${esTipo?"🏡":"•"}" aria-label="Ícono" style="width:56px"><input id="hoNCn" maxlength="80" placeholder="${esTipo?"Nombre del tipo nuevo (Ej.: Mascotas)":"Nombre de la actividad nueva (Ej.: Pintar la reja)"}" style="flex:1;min-width:0"><button type="button" class="b p s" id="hoNCok">Crear</button><button type="button" class="b s" id="hoNCx" aria-label="Cancelar">✕</button></div>`);
  sel.value=prev;$("#hoNCn").focus();
  const fin=()=>{const n=$("#hoNCn").value.trim();if(!n){$("#hoNCn").focus();return}const ico=$("#hoNCi").value.trim()||(esTipo?"🏡":"•"),tipo=esTipo?"":($("#hoTipo")||{}).value||"t_otro";
    const x=normHk({id:(esTipo?"t_":"a_")+uid(),tipo,nombre:n,ico,subs:[],rep:null,creado:new Date().toISOString()});if(typeof tocaHo==="function")tocaHo(x);(S.hogarCat=S.hogarCat||[]).push(x);changed();
    const op=new Option(`${ico} ${n}`,x.id,true,true);if(esTipo){const nv=[...sel.options].find(o=>o.value==="__nuevo");sel.insertBefore(op,nv)}else{const T=catHo(tipo),g=[...sel.querySelectorAll("optgroup")].find(o=>T&&o.label===T.ico+" "+T.nombre);
      if(g)g.appendChild(op);else sel.insertBefore(op,[...sel.options].find(o=>o.value==="__nueva"))}
    sel.value=x.id;sel.dataset.prev=x.id;$("#hoNC").remove();aviso(`${esTipo?"Tipo":"Actividad"} «${n}» creada${typeof parHo==="function"&&parHo()?" · la verán los dos":""}`)};
  $("#hoNCok").onclick=fin;$("#hoNCn").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();fin()}else if(e.key==="Escape")$("#hoNC").remove()};$("#hoNCx").onclick=()=>$("#hoNC").remove()}

window.addEventListener("load",()=>{
  // tocar una miniatura abre el visor (en cualquier módulo); captura para adelantarse a los manejadores de cada vista
  document.addEventListener("click",ev=>{const el=ev.target.closest&&ev.target.closest("img[data-ver]");if(!el||el.closest("#fvV"))return;const G=fvGrupo(el.dataset.ver,el);if(!G)return;
    const F=G.L.filter(fvImg),i=F.findIndex(a=>a.sha===el.dataset.ver);if(i<0)return;ev.preventDefault();ev.stopImmediatePropagation();verFotos(F,i,{editable:G.ed})},true);
  if(typeof pintaAdjHo==="function")window.pintaAdjHo=pintaAdjHo5;
  const eh=window.editarHo;if(typeof eh==="function")window.editarHo=function(){const r=eh.apply(this,arguments);try{
      const a=$("#hoAct"),t=$("#hoTipo");if(a&&!a.querySelector('[value="__nueva"]'))a.insertAdjacentHTML("beforeend",'<option value="__nueva">＋ Crear actividad nueva…</option>');
      if(t&&!t.querySelector('[value="__nuevo"]'))t.insertAdjacentHTML("beforeend",'<option value="__nuevo">＋ Crear tipo nuevo…</option>');
      [a,t].forEach(s=>{if(s)s.dataset.prev=s.value});
      // se adelanta al manejador de siempre para que «＋ Crear…» no se tome como una actividad
      const B=$("#dlgB");if(B&&!B.dataset.hoNC){B.dataset.hoNC="1";B.addEventListener("change",e=>{const s=e.target;if(s.id!=="hoAct"&&s.id!=="hoTipo")return;
        if(s.value==="__nueva"||s.value==="__nuevo"){e.stopImmediatePropagation();hoCrearCat(s.value==="__nuevo")}else s.dataset.prev=s.value},true)}
      const f=$("#hoAdj");if(f&&!f.dataset.fv5){f.dataset.fv5="1";f.setAttribute("accept","image/*,application/pdf,*/*");f.title="Puedes elegir varias fotos a la vez"}
    }catch(x){console.warn("fotos5",x)}return r};
});
