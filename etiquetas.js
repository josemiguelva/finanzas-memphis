"use strict";
// Memphis · 🏷 ETIQUETAS AMIGABLES — editor de etiquetas en chips (tocar ✕ para quitar, tocar el nombre para corregirlo,
// sugerencias tocables) y listas desplegables propias en el celular (el <datalist> de Chrome Android es poco fiable).
// Las etiquetas que vienen de #hashtags del texto (p. ej. un pie de foto de Instagram o Threads) se pueden ocultar
// sin tocar el texto: quedan en x.etqNo.

function etqSugerencias(){const c={};for(const x of S.biblio||[])for(const e of (typeof etiquetasDe==="function"?etiquetasDe(x):x.etiquetas||[]))c[e]=(c[e]||0)+3;
  for(const f of S.fichas||[])if(f.tipo==="tema")c[f.nombre]=(c[f.nombre]||0)+1;return Object.entries(c).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"es"))}
const limpiaEtq=s=>String(s||"").replace(/^#+/,"").replace(/^\[|\]$/g,"").replace(/\s+/g," ").trim().slice(0,80);

// Componente: host recibe el editor. op = {propias:[], quitadas:[], delTexto:()=>[], cuenta:(e)=>"", onCambio:()=>{}}
function editorEtq(host,op){const K=claveF,st={p:[...new Set((op.propias||[]).map(limpiaEtq).filter(Boolean))],q:[...(op.quitadas||[])]};let txt=op.delTexto?op.delTexto():[];
  host.classList.add("ce-wrap");
  host.innerHTML=`<div class="ce-box"><span class="ce-list"></span><input class="ce-in" placeholder="Añadir etiqueta…" enterkeyhint="done" autocomplete="off" autocapitalize="none" spellcheck="false"><button type="button" class="b s ce-add" title="Añadir">＋</button></div><div class="ce-sug"></div><div class="ce-nota small muted"></div>`;
  const L=host.querySelector(".ce-list"),I=host.querySelector(".ce-in"),SG=host.querySelector(".ce-sug"),N=host.querySelector(".ce-nota");
  const cambio=()=>{pinta();op.onCambio&&op.onCambio()};
  function pinta(){const pk=new Set(st.p.map(K)),qk=new Set(st.q.map(K));const T=txt.filter(e=>!pk.has(K(e)));const ex=e=>op.cuenta?op.cuenta(e):"";
    L.innerHTML=st.p.map((e,i)=>`<span class="ce"><button type="button" class="ce-t" data-ed="${i}" title="Tocar para corregir">#${esc(e)}${ex(e)}</button><button type="button" class="ce-x" data-xp="${i}" aria-label="Quitar ${esc(e)}">✕</button></span>`).join("")+
      T.map(e=>qk.has(K(e))?`<span class="ce off"><button type="button" class="ce-t" data-rs="${esc(e)}" title="Volver a mostrar">↺ #${esc(e)}</button></span>`:`<span class="ce tx"><span class="ce-t">#${esc(e)}${ex(e)}</span><button type="button" class="ce-x" data-xt="${esc(e)}" aria-label="Ocultar ${esc(e)}">✕</button></span>`).join("");
    N.textContent=T.length?"Las punteadas vienen de los #hashtags del texto: ✕ las oculta sin cambiar el texto (↺ las recupera).":"";sug()}
  function sug(){const q=K(limpiaEtq(I.value)),ya=new Set([...st.p,...txt.filter(e=>!st.q.some(z=>K(z)===K(e)))].map(K));
    let S2=etqSugerencias().filter(([e])=>!ya.has(K(e)));if(q)S2=S2.filter(([e])=>K(e).includes(q)).sort((a,b)=>(K(b[0]).startsWith(q))-(K(a[0]).startsWith(q)));
    const nuevo=q&&!S2.some(([e])=>K(e)===q)&&!ya.has(q)?`<button type="button" class="ce-s nuevo" data-sg="${esc(limpiaEtq(I.value))}">＋ crear «${esc(limpiaEtq(I.value))}»</button>`:"";
    SG.innerHTML=nuevo+S2.slice(0,q?14:10).map(([e])=>`<button type="button" class="ce-s" data-sg="${esc(e)}">#${esc(e)}</button>`).join("")}
  function add(v){let n=0;for(const p of String(v).split(",").map(limpiaEtq).filter(Boolean)){const k=K(p);
      if(st.q.some(z=>K(z)===k)){st.q=st.q.filter(z=>K(z)!==k);n++;continue}
      if(st.p.some(z=>K(z)===k)||txt.some(z=>K(z)===k))continue;st.p.push(p);n++}
    if(n)cambio();else sug()}
  L.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;e.preventDefault();
    if(b.dataset.xp!=null){st.p.splice(+b.dataset.xp,1);cambio()}
    else if(b.dataset.xt!=null){st.q.push(b.dataset.xt);cambio()}
    else if(b.dataset.rs!=null){const k=K(b.dataset.rs);st.q=st.q.filter(z=>K(z)!==k);cambio()}
    else if(b.dataset.ed!=null){const v=st.p.splice(+b.dataset.ed,1)[0];if(I.value.trim())add(I.value);I.value=v;cambio();I.focus();try{I.setSelectionRange(v.length,v.length)}catch(_){}}});
  SG.addEventListener("pointerdown",e=>{if(e.target.closest(".ce-s"))e.preventDefault()}); // no cierra el teclado
  SG.addEventListener("click",e=>{const b=e.target.closest(".ce-s");if(!b)return;e.preventDefault();I.value="";add(b.dataset.sg)});
  host.querySelector(".ce-add").onclick=()=>{const v=I.value;I.value="";add(v);I.focus()};
  I.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();e.stopPropagation();const v=I.value;I.value="";add(v)}
    else if(e.key==="Backspace"&&!I.value&&st.p.length){e.preventDefault();const v=st.p.pop();I.value=v;cambio()}});
  I.addEventListener("input",()=>{if(I.value.includes(",")){const P=I.value.split(","),rest=P.pop();I.value=rest.trimStart();add(P.join(","))}else sug()});
  I.addEventListener("blur",()=>{if(I.value.trim()){const v=I.value;I.value="";add(v)}});
  pinta();
  return{get:()=>{const v=limpiaEtq(I.value);if(v){I.value="";add(v)}const tk=new Set(txt.map(K));return{etiquetas:st.p.slice(),etqNo:st.q.filter(z=>tk.has(K(z)))}},
    refrescaTexto(){const n=op.delTexto?op.delTexto():[];if(JSON.stringify(n)!==JSON.stringify(txt)){txt=n;pinta()}},estado:st}}

const temasDeTexto=t=>[...new Set(menciones(t).filter(m=>m.tipo==="tema").map(m=>nomTema(m.nombre)))];
let ETQED=null;

window.addEventListener("load",()=>{
  // Etiquetas ocultadas por el usuario (de hashtags del texto) no cuentan
  const ed=window.etiquetasDe;if(typeof ed==="function")window.etiquetasDe=function(x){const E=ed.apply(this,arguments);if(!x||!x.etqNo||!x.etqNo.length)return E;const n=new Set(x.etqNo.map(claveF));return E.filter(e=>!n.has(claveF(e)))};

  // Editor de la biblioteca: el campo «#etiquetas (separadas por coma)» pasa a chips
  const eb=window.editarB;if(typeof eb==="function")window.editarB=function(id){const r=eb.apply(this,arguments);try{
      const E=$("#bE");ETQED=null;if(!E)return r;const x0=id?(S.biblio||[]).find(y=>y.id===id):null;
      const fila=E.closest(".filters")||E;const host=document.createElement("div");host.id="bEtq";fila.parentNode.insertBefore(host,fila);
      E.hidden=true;E.removeAttribute("list");
      const delT=()=>temasDeTexto(($("#bT")?$("#bT").value:"")+" "+($("#bX")?$("#bX").value:""));
      ETQED=editorEtq(host,{propias:E.value.split(","),quitadas:(x0&&x0.etqNo)||[],delTexto:delT,onCambio:()=>{E.value=ETQED.estado.p.join(", ")}});
      const ref=()=>ETQED&&ETQED.refrescaTexto();["#bT","#bX"].forEach(s=>{const el=$(s);if(el)el.addEventListener("input",()=>{clearTimeout(ref._t);ref._t=setTimeout(ref,350)})});
      const iv=setInterval(()=>{if(!host.isConnected){clearInterval(iv);return}ref()},1200); // la vista previa del enlace llena el texto sin evento
    }catch(e){console.warn(e)}return r};
  const gb=window.guardarB;if(typeof gb==="function")window.guardarB=function(x,x0){if(ETQED&&$("#bEtq")&&$("#bEtq").isConnected){const g=ETQED.get();$("#bE").value=g.etiquetas.join(", ");if(g.etqNo.length)x.etqNo=g.etqNo;else delete x.etqNo;
      if(x0){const real=(S.biblio||[]).find(y=>y.id===x0.id);if(real&&!g.etqNo.length)delete real.etqNo}}return gb.apply(this,arguments)};

  // Selección múltiple › Etiquetas: el mismo editor en vez del cuadro de texto
  const as=window.accionSel;if(typeof as==="function")window.accionSel=async function(a){if(a!=="etq")return as.apply(this,arguments);
    const X=[...BV.sel].map(id=>(S.biblio||[]).find(y=>y.id===id)).filter(x=>x&&!bloqB(x));if(!X.length)return;const K=claveF;
    const cnt=(arr)=>{const c=new Map();for(const x of X)for(const e of new Set(arr(x).map(K)))c.set(e,(c.get(e)||0)+1);return c};
    const own=[...new Map(X.flatMap(x=>x.etiquetas).map(e=>[K(e),e])).values()],deTx=[...new Map(X.flatMap(x=>temasDeTexto(x.titulo+" "+x.texto)).map(e=>[K(e),e])).values()];
    const cO=cnt(x=>x.etiquetas),cT=cnt(x=>temasDeTexto(x.titulo+" "+x.texto)),ocu=[...new Map(X.flatMap(x=>x.etqNo||[]).map(e=>[K(e),e])).values()];
    dlg(`🏷 Etiquetas de ${X.length} elemento${X.length>1?"s":""}`,`<p class="small muted">✕ quita la etiqueta de todos · lo que añadas se pone en todos · (n/${X.length}) = en cuántos está.</p><div id="bEtqM"></div>`,
      [["Cancelar","",cerrar],["Aplicar","p",()=>{const g=ed2.get(),fin=new Set(g.etiquetas.map(K)),ini=new Set(own.map(K)),no=new Set(g.etqNo.map(K)),ah=new Date().toISOString();
        for(const x of X){x.etiquetas=x.etiquetas.filter(e=>fin.has(K(e)));for(const e of g.etiquetas)if(!ini.has(K(e))&&!x.etiquetas.some(z=>K(z)===K(e)))x.etiquetas.push(e);
          const tx=new Set(temasDeTexto(x.titulo+" "+x.texto).map(K));let n=(x.etqNo||[]).filter(e=>!(tx.has(K(e))&&ocu.some(o=>K(o)===K(e))&&!no.has(K(e))));for(const e of g.etqNo)if(tx.has(K(e))&&!n.some(z=>K(z)===K(e)))n.push(e);
          if(n.length)x.etqNo=n;else delete x.etqNo;x.editado=ah}
        g.etiquetas.forEach(p=>asegurarFichas("#["+p+"]"));changed();cerrar();aviso("Etiquetas aplicadas");render()}]]);
    const ed2=editorEtq($("#bEtqM"),{propias:own,quitadas:ocu,delTexto:()=>deTx,cuenta:e=>{const n=(cO.get(claveF(e))||0)||(cT.get(claveF(e))||0);return n&&X.length>1?` <span class="ce-n">${n}/${X.length}</span>`:""}})};
});

// ---- Listas desplegables en el celular: en vez del <datalist> nativo, chips tocables debajo del campo
(()=>{const tactil=()=>matchMedia("(pointer:coarse)").matches;let P=null,IN=null;
  const quitar=()=>{if(P){P.remove();P=null}IN=null};
  function opciones(inp){const d=document.getElementById(inp.dataset.lst||"");return d?[...d.options].map(o=>o.value).filter(Boolean):[]}
  function multi(inp){return inp.dataset.multi!=null||/coma/i.test(inp.placeholder||"")}
  function pinta(){if(!IN||!IN.isConnected)return quitar();const m=multi(IN),partes=IN.value.split(","),ult=m?partes[partes.length-1]:IN.value,q=IN._tec?normK(ult):"",ya=new Set(m?partes.slice(0,-1).map(s=>normK(s)):[normK(IN.value)]);
    let O=[...new Set(opciones(IN))].filter(o=>!ya.has(normK(o)));if(q)O=O.filter(o=>normK(o).includes(q)&&normK(o)!==q).sort((a,b)=>normK(b).startsWith(q)-normK(a).startsWith(q));
    // Dic 2026: listas largas (personas, lugares…) solo sugieren al escribir; sin texto se muestran solo si son cortas
    if(!q&&O.length>8){if(P)P.hidden=true;return}O=O.slice(0,q?8:24);if(!O.length){if(P)P.hidden=true;return}
    if(!P){P=document.createElement("div");P.className="ldd";P.addEventListener("pointerdown",e=>e.preventDefault());
      P.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!IN)return;const v=b.dataset.v;
        if(multi(IN)){const ps=IN.value.split(",");ps[ps.length-1]=(ps.length>1?" ":"")+v;IN.value=ps.join(",")+", "}else IN.value=v;
        IN.dispatchEvent(new Event("input",{bubbles:true}));IN.dispatchEvent(new Event("change",{bubbles:true}));if(!multi(IN)){const i=IN;quitar();i.blur()}else{IN.focus();pinta()}})}
    const pa=IN.parentElement,fila=pa&&getComputedStyle(pa).display.includes("flex")&&getComputedStyle(pa).flexDirection.startsWith("row")?pa:null;const anc=IN.closest(".filters")||fila||IN;if(P.previousElementSibling!==anc)anc.insertAdjacentElement("afterend",P);
    P.hidden=false;P.innerHTML=O.map(o=>`<button type="button" data-v="${esc(o)}">${esc(o)}</button>`).join("")}
  document.addEventListener("focusin",e=>{const t=e.target;if(!(t instanceof HTMLInputElement))return;
    if(t.hasAttribute("list")&&tactil()){t.dataset.lst=t.getAttribute("list");t.removeAttribute("list")}
    if(t.dataset.lst&&tactil()){if(IN!==t)quitar();IN=t;t._tec=false;pinta()}});
  document.addEventListener("input",e=>{if(e.target===IN&&e.isTrusted!==false){IN._tec=true;pinta()}});
  document.addEventListener("focusout",e=>{if(e.target===IN)setTimeout(()=>{if(document.activeElement!==IN)quitar()},150)});
})();

// =====================================================================================================
// 🏷 ADMINISTRAR ETIQUETAS Y COLECCIONES (Biblioteca › 🏷️ Etiquetas y 📓 Libretas): renombrar (o unir si ya
// existe), quitar de todo, ocultar los #hashtags del texto en bloque y crear colecciones vacías. Con Deshacer.
// Una etiqueta es el mismo #tema del Diario: al renombrarla se cambia también en los textos de notas y en su ficha.
// =====================================================================================================
MIGRAR_EXTRA.push(st=>{st.colecciones=(Array.isArray(st.colecciones)?st.colecciones:[]).map(c=>String(c||"").trim().slice(0,120)).filter(Boolean).filter((c,i,a)=>a.findIndex(z=>claveF(z)===claveF(c))===i).slice(0,500)});
CONFIG_EXTRA.push("colecciones");
const ADM={q:"",n:120};
const escRe=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
function usoEtq(){const M=new Map();const add=(e,k)=>{const c=claveF(e);if(!c)return;const o=M.get(c)||{nombre:e,propias:0,texto:0,ocultas:0};o[k]++;M.set(c,o)};
  for(const x of S.biblio||[]){if(typeof bloqB==="function"&&bloqB(x))continue;const own=new Set((x.etiquetas||[]).map(claveF));for(const e of x.etiquetas||[])add(e,"propias");
    const no=new Set((x.etqNo||[]).map(claveF));for(const e of temasDeTexto((x.titulo||"")+" "+(x.texto||"")))if(!own.has(claveF(e)))add(e,no.has(claveF(e))?"ocultas":"texto")}
  return[...M.values()].sort((a,b)=>(b.propias+b.texto)-(a.propias+a.texto)||a.nombre.localeCompare(b.nombre,"es"))}
function usoCol(){const M=new Map();for(const c of S.colecciones||[])M.set(claveF(c),{nombre:c,n:0});for(const x of [...(S.biblio||[]),...(S.diario||[]).filter(e=>e.tipo==="nota")])if(x.coleccion){const k=claveF(x.coleccion);const o=M.get(k)||{nombre:x.coleccion,n:0};o.n++;M.set(k,o)}return[...M.values()].sort((a,b)=>a.nombre.localeCompare(b.nombre,"es"))}
function fotoDeshacer(){return{b:structuredClone(S.biblio||[]),d:structuredClone(S.diario||[]),f:structuredClone(S.fichas||[]),c:structuredClone(S.colecciones||[])}}
function deshacerFoto(F,msg){deshacer(msg,()=>{S.biblio=F.b;S.diario=F.d;S.fichas=F.f;S.colecciones=F.c;changed();render()})}
function cambiaHashtag(t,de,a){if(!t)return t;const rx=new RegExp("#\\["+escRe(de)+"\\]|#"+escRe(de)+"(?![\\p{L}\\p{N}_-])","giu");return t.replace(rx,a?"#["+a+"]":"")}
function renombrarEtq(de,a){a=limpiaEtq(a);if(!a||claveF(a)===claveF(de))return;const F=fotoDeshacer(),ah=new Date().toISOString(),kd=claveF(de);let n=0;
  for(const x of S.biblio||[]){if(typeof bloqB==="function"&&bloqB(x))continue;let c=false;
    if((x.etiquetas||[]).some(e=>claveF(e)===kd)){x.etiquetas=[...new Map(x.etiquetas.map(e=>claveF(e)===kd?a:e).map(e=>[claveF(e),e])).values()];c=true}
    const t2=cambiaHashtag(x.texto,de,a),ti2=cambiaHashtag(x.titulo,de,a);if(t2!==x.texto||ti2!==x.titulo){x.texto=t2;x.titulo=ti2;c=true}
    if((x.etqNo||[]).some(e=>claveF(e)===kd)){x.etqNo=x.etqNo.map(e=>claveF(e)===kd?a:e);c=true}if(c){x.editado=ah;n++}}
  for(const e of S.diario||[]){if(e.priv)continue;const t2=cambiaHashtag(e.texto,de,a),ti2=cambiaHashtag(e.titulo,de,a);if(t2!==e.texto||ti2!==e.titulo){e.texto=t2;e.titulo=ti2;e.editado=ah;n++}}
  const fV=(S.fichas||[]).find(f=>f.tipo==="tema"&&claveF(f.nombre)===kd),fN=(S.fichas||[]).find(f=>f.tipo==="tema"&&claveF(f.nombre)===claveF(a));
  if(fV&&!fN){fV.nombre=a;fV.editado=ah}else if(fV&&fN&&fV!==fN){fN.nota=[fN.nota,fV.nota].filter(Boolean).join("\n\n");S.fichas=S.fichas.filter(f=>f!==fV);(S.eliminados=S.eliminados||[]).push({id:fV.id,fecha:ah});fN.editado=ah}else if(!fV&&!fN)asegurarFichas("#["+a+"]");
  changed();deshacerFoto(F,`#${de} → #${a} en ${n} elemento${n===1?"":"s"}`);render()}
function quitarEtq(de){const F=fotoDeshacer(),ah=new Date().toISOString(),kd=claveF(de);let n=0;
  for(const x of S.biblio||[]){if(typeof bloqB==="function"&&bloqB(x))continue;let c=false;if((x.etiquetas||[]).some(e=>claveF(e)===kd)){x.etiquetas=x.etiquetas.filter(e=>claveF(e)!==kd);c=true}
    if(temasDeTexto((x.titulo||"")+" "+(x.texto||"")).some(e=>claveF(e)===kd)&&!(x.etqNo||[]).some(e=>claveF(e)===kd)){x.etqNo=[...(x.etqNo||[]),de];c=true}if(c){x.editado=ah;n++}}
  changed();deshacerFoto(F,`#${de} quitada de ${n} elemento${n===1?"":"s"} (los textos no cambian)`);render()}
function renombrarCol(de,a){a=String(a||"").trim().slice(0,120);const F=fotoDeshacer(),ah=new Date().toISOString(),kd=claveF(de);let n=0;
  for(const x of [...(S.biblio||[]),...(S.diario||[]).filter(e=>e.tipo==="nota")]){if(!x.coleccion)continue;const k=claveF(x.coleccion);
    if(k===kd){x.coleccion=a;x.editado=ah;n++}else if(k.startsWith(kd+"/")){const r=x.coleccion.slice(de.length);x.coleccion=a?a+r:r.replace(/^\//,"");x.editado=ah;n++}} // sublibretas: «Trabajo/UNAL» sigue a «Trabajo»
  S.colecciones=(S.colecciones||[]).map(c=>{const k=claveF(c);return k===kd?"":k.startsWith(kd+"/")?(a?a+c.slice(de.length):c.slice(de.length+1)):c}).filter(Boolean);if(a&&!S.colecciones.some(c=>claveF(c)===claveF(a)))S.colecciones.push(a);
  changed();deshacerFoto(F,a?`📂 ${de} → ${a} (${n})`:`📂 ${de} eliminada · ${n} elemento${n===1?"":"s"} quedaron sin libreta`);render()}
function pideNombre(tit,val,lista,cb){dlg(tit,`<input id="admN" value="${esc(val||"")}" style="width:100%" autocomplete="off"><div id="admS" class="ce-sug"></div><p class="small muted" id="admM"></p>`,[["Cancelar","",cerrar],["Aceptar","p",()=>{const v=$("#admN").value.trim();if(!v)return;cerrar();cb(v)}]]);
  const I=$("#admN"),pin=()=>{const q=claveF(I.value),ex=lista.find(x=>claveF(x)===q&&claveF(x)!==claveF(val||""));$("#admM").textContent=ex?`«${ex}» ya existe: se van a unir.`:"";
    $("#admS").innerHTML=lista.filter(x=>q&&claveF(x).includes(q)&&claveF(x)!==q).slice(0,10).map(x=>`<button type="button" class="ce-s" data-v="${esc(x)}">${esc(x)}</button>`).join("");$("#admS").querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{I.value=b.dataset.v;pin()})};
  I.oninput=pin;I.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();$("#dlgF button.p").click()}};pin();setTimeout(()=>{I.focus();I.select()},50)}
function vEtqAdm(){const L=usoEtq(),q=claveF(ADM.q),F=L.filter(x=>!q||claveF(x.nombre).includes(q));
  return`<div class="card"><div class="ih"><h2 style="margin:0">🏷️ Etiquetas <span class="small muted">${L.length}</span></h2><span class="sp"></span><input id="admQ" placeholder="Buscar…" value="${esc(ADM.q)}" style="max-width:200px"></div>
   <p class="small muted">Son los mismos #temas del Diario. ✏️ renombra en todos lados (si el nombre ya existe, las une); 🗑 la quita de todos los elementos (las que vienen de #hashtags del texto se ocultan sin cambiar el texto).</p>
   ${F.slice(0,ADM.n).map(x=>`<div class="vrow admr"><a href="#" data-betq="${esc(x.nombre)}" style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">#${esc(x.nombre)}</a><span class="small muted">${x.propias+x.texto}${x.texto?` <span title="vienen del texto">(${x.texto} del texto)</span>`:""}${x.ocultas?` · ${x.ocultas} ocultas`:""}</span>
     <button class="b s" data-aer="${esc(x.nombre)}" title="Renombrar o unir">✏️</button><button class="b s" data-aeq="${esc(x.nombre)}" title="Quitar de todo">🗑</button><a href="#" class="small" data-men="tema|${esc(x.nombre)}" title="Ver el tema completo">↗</a></div>`).join("")||'<p class="small muted">Aún no hay etiquetas.</p>'}
   ${F.length>ADM.n?`<button class="b s" id="admMas">Ver más (${F.length-ADM.n})</button>`:""}</div>`}
function vColAdm(){const L=usoCol();
  return`<div class="card"><div class="ih"><h2 style="margin:0">📓 Libretas <span class="small muted">${L.length}</span></h2><span class="sp"></span><button class="b s p" id="admNC">＋ Nueva libreta</button></div>
   <p class="small muted">Tócala para ver lo que tiene. ✏️ renombra (o une con otra), 🗑 la elimina (los elementos quedan sin libreta, no se borran).</p></div>
   <div class="pcards">${L.map(x=>`<div class="card pcard" style="--c:var(--mod)"><div class="click" data-bcol="${esc(x.nombre)}"><h2>📂 ${esc(x.nombre)}</h2><div class="small muted">${x.n?x.n+" elemento"+(x.n>1?"s":""):"vacía"}</div></div>
     <div class="filters" style="margin-top:6px"><button class="b s" data-acr="${esc(x.nombre)}">✏️</button><button class="b s" data-acq="${esc(x.nombre)}">🗑</button></div></div>`).join("")||'<div class="card"><p class="small muted">Aún no hay libretas.</p></div>'}</div>`}
function bindAdm(){const v=$("#view");if(!v)return;const q=$("#admQ");if(q)q.oninput=()=>{ADM.q=q.value;clearTimeout(q._t);q._t=setTimeout(()=>{const p=q.selectionStart;render();const n=$("#admQ");if(n){n.focus();try{n.setSelectionRange(p,p)}catch(e){}}},250)};
  const m=$("#admMas");if(m)m.onclick=()=>{ADM.n+=300;render()};const etqs=()=>usoEtq().map(x=>x.nombre),cols=()=>usoCol().map(x=>x.nombre);
  v.querySelectorAll("[data-aer]").forEach(b=>b.onclick=()=>pideNombre("✏️ Renombrar #"+b.dataset.aer,b.dataset.aer,etqs(),n=>renombrarEtq(b.dataset.aer,n)));
  v.querySelectorAll("[data-aeq]").forEach(b=>b.onclick=()=>{if(confirm(`¿Quitar #${b.dataset.aeq} de todos los elementos de la Biblioteca?\n(Los textos no cambian; puedes deshacer.)`))quitarEtq(b.dataset.aeq)});
  v.querySelectorAll("[data-acr]").forEach(b=>b.onclick=()=>pideNombre("✏️ Renombrar 📂 "+b.dataset.acr,b.dataset.acr,cols(),n=>renombrarCol(b.dataset.acr,n)));
  v.querySelectorAll("[data-acq]").forEach(b=>b.onclick=()=>{if(confirm(`¿Eliminar la libreta «${b.dataset.acq}»? Sus elementos quedan sin libreta (no se borran).`))renombrarCol(b.dataset.acq,"")});
  const nc=$("#admNC");if(nc)nc.onclick=()=>pideNombre("＋ Nueva libreta","",cols(),n=>{if(!(S.colecciones||[]).some(c=>claveF(c)===claveF(n))&&!usoCol().some(c=>claveF(c.nombre)===claveF(n))){(S.colecciones=S.colecciones||[]).push(n);changed()}aviso("📂 "+n);render()})}
function elegirCol(titulo,cb){const L=usoCol();dlg(titulo,`<input id="ecN" placeholder="Buscar o escribir una nueva…" style="width:100%" autocomplete="off"><div id="ecL" class="ce-sug" style="max-height:50vh;overflow:auto"></div>`,[["Cancelar","",cerrar],["Sin libreta","",()=>{cerrar();cb("")}]]);
  const I=$("#ecN"),pin=()=>{const q=claveF(I.value),F=L.filter(x=>!q||claveF(x.nombre).includes(q));$("#ecL").innerHTML=(q&&!L.some(x=>claveF(x.nombre)===q)?`<button type="button" class="ce-s nuevo" data-v="${esc(I.value.trim())}">＋ Crear «${esc(I.value.trim())}»</button>`:"")+F.map(x=>`<button type="button" class="ce-s" data-v="${esc(x.nombre)}">📂 ${esc(x.nombre)} <span class="small muted">${x.n}</span></button>`).join("");
    $("#ecL").querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{cerrar();cb(b.dataset.v)})};I.oninput=pin;I.onkeydown=e=>{if(e.key==="Enter"&&I.value.trim()){e.preventDefault();cerrar();cb(I.value.trim())}};pin()}
window.addEventListener("load",()=>{
  window.vEtiquetasB=vEtqAdm;window.vColeccionesB=vColAdm;
  const vb=window.vBiblio;if(typeof vb==="function")window.vBiblio=function(){const r=vb.apply(this,arguments);if(TB.vista==="etiquetas"||TB.vista==="colecciones")bindAdm();return r};
  const as=window.accionSel;if(typeof as==="function")window.accionSel=function(a){if(a!=="col")return as.apply(this,arguments);const X=[...BV.sel].map(id=>(S.biblio||[]).find(y=>y.id===id)).filter(x=>x&&!bloqB(x));if(!X.length)return;
    elegirCol(`📂 Libreta para ${X.length} elemento${X.length>1?"s":""}`,c=>{const ah=new Date().toISOString();for(const x of X){x.coleccion=c;x.editado=ah}changed();aviso("📂 "+(c||"sin libreta"));render()})};
  const eb=window.editarB;if(typeof eb==="function")window.editarB=function(){const r=eb.apply(this,arguments);try{const dl=$("#bCL");if(dl){const ya=new Set([...dl.options].map(o=>claveF(o.value)));for(const c of S.colecciones||[])if(!ya.has(claveF(c)))dl.insertAdjacentHTML("beforeend",`<option value="${esc(c)}">`)}}catch(e){}return r};
});
