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
    O=O.slice(0,24);if(!O.length){if(P)P.hidden=true;return}
    if(!P){P=document.createElement("div");P.className="ldd";P.addEventListener("pointerdown",e=>e.preventDefault());
      P.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||!IN)return;const v=b.dataset.v;
        if(multi(IN)){const ps=IN.value.split(",");ps[ps.length-1]=(ps.length>1?" ":"")+v;IN.value=ps.join(",")+", "}else IN.value=v;
        IN.dispatchEvent(new Event("input",{bubbles:true}));IN.dispatchEvent(new Event("change",{bubbles:true}));if(!multi(IN)){const i=IN;quitar();i.blur()}else{IN.focus();pinta()}})}
    const anc=IN.closest(".filters")||IN;if(P.previousElementSibling!==anc)anc.insertAdjacentElement("afterend",P);
    P.hidden=false;P.innerHTML=O.map(o=>`<button type="button" data-v="${esc(o)}">${esc(o)}</button>`).join("")}
  document.addEventListener("focusin",e=>{const t=e.target;if(!(t instanceof HTMLInputElement))return;
    if(t.hasAttribute("list")&&tactil()){t.dataset.lst=t.getAttribute("list");t.removeAttribute("list")}
    if(t.dataset.lst&&tactil()){if(IN!==t)quitar();IN=t;t._tec=false;pinta()}});
  document.addEventListener("input",e=>{if(e.target===IN&&e.isTrusted!==false){IN._tec=true;pinta()}});
  document.addEventListener("focusout",e=>{if(e.target===IN)setTimeout(()=>{if(document.activeElement!==IN)quitar()},150)});
})();
